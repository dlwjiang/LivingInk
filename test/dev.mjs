// Exercise the same request handler without opening a socket or a browser.
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { readFile } from 'node:fs/promises';
import { devHandler, options } from '../dev.mjs';

assert.deepEqual(options([], {}), { port: 5190, open: true });
assert.deepEqual(options(['--port', '5432', '--no-open'], { PORT: '1234' }), { port: 5432, open: false });
assert.deepEqual(options([], { PORT: '0', CI: 'true' }), { port: 0, open: false });
for (const port of ['65536', 'nan', '1234abc']) assert.throws(() => options(['--port=' + port]));

const clients = new Set();
const handle = devHandler(clients);
async function request(url, method = 'GET') {
  const response = Object.assign(new EventEmitter(), {
    headers: {},
    setHeader(key, value) { this.headers[key] = value; },
    writeHead(status, headers) { this.status = status; Object.assign(this.headers, headers); return this; },
    end(body) { this.body = body; },
    write(data) { this.body = data; },
  });
  await handle({ method, url }, response);
  return response;
}

const page = await request('/');
assert.equal(page.status, 200);
assert.match(page.headers['Content-Type'], /^text\/html/);
assert.match(page.body, /<body class="in-gallery">/);
assert.match(page.body, /new EventSource\("\/__reload"\)/);
assert.ok(page.body.includes((await readFile(new URL('../demo.html', import.meta.url), 'utf8')).split('</body>')[0]));
assert.ok((await request('/demo.html?species=fox')).body === page.body);
assert.equal((await request('/audit/', 'HEAD')).status, 200);
assert.equal((await request('/src/catalog/fauna/fox.js')).status, 200);
assert.equal((await request('/dist/living-ink.esm.js')).status, 200);
assert.equal((await request('/', 'POST')).status, 405);
for (const path of ['/package.json', '/.git/config', '/src/catalog/fauna/../foo.js', '/%2e%2e/dev.mjs']) {
  assert.equal((await request(path)).status, 404);
}
const subscription = await request('/__reload');
assert.equal(subscription.headers['Content-Type'], 'text/event-stream');
assert.ok(clients.has(subscription));
subscription.emit('close');
assert.equal(clients.size, 0);
console.log('Development entry OK · gallery, audit, source links and reload stream');
