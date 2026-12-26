// Development only. The standalone demo stays offline and contains no reload code.
import { spawn, spawnSync } from 'node:child_process';
import { watch } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const root = new URL('./', import.meta.url);
const host = '127.0.0.1';
const reload = '<script>new EventSource("/__reload").onmessage = () => location.reload()</script>';

export function options(args, env = process.env) {
  const { values } = parseArgs({ args, options: {
    port: { type: 'string', short: 'p' }, 'no-open': { type: 'boolean' },
  } });
  const port = values.port ?? env.PORT ?? '5190';
  if (!/^\d+$/.test(port) || +port > 65535) throw Error('Use --port with a number from 0 to 65535.');
  return { port: +port, open: !values['no-open'] && !env.CI };
}

export function devHandler(clients, directory = root) {
  return async (req, res) => {
    const path = req.url.split('?')[0];
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    if (path === '/__reload' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream' });
      res.write(': connected\n\n');
      clients.add(res);
      res.on('close', () => clients.delete(res));
      return;
    }

    // The audit embeds its images, but links back to the studio and drawing source.
    let file;
    if (path === '/' || path === '/demo.html') file = 'demo.html';
    else if (['/audit', '/audit/', '/audit/index.html'].includes(path)) file = 'audit/index.html';
    else if (path === '/dist/living-ink.esm.js' || /^\/src\/catalog\/(fauna|flora)\/[a-z0-9-]+\.js$/.test(path)) file = path.slice(1);
    else return res.writeHead(404).end('Not found');

    try {
      let body = await readFile(new URL(file, directory));
      if (file === 'demo.html') body = body.toString().replace('</body>', reload + '</body>');
      const type = file.endsWith('.html') ? 'text/html' : 'text/javascript';
      res.writeHead(200, { 'Content-Type': type + '; charset=utf-8' });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch (error) {
      if (error.code === 'ENOENT') return res.writeHead(404).end('Not found');
      console.error(error);
      res.writeHead(500).end('Unable to read the file.');
    }
  };
}

function build() {
  return spawnSync(process.execPath, ['build.mjs'], { cwd: root, stdio: 'inherit' }).status === 0;
}

function start({ port, open }) {
  if (!build()) throw Error('Studio build failed. For a fresh checkout, run npm ci --ignore-scripts first.');
  const clients = new Set();
  const server = createServer(devHandler(clients));
  server.on('error', error => {
    console.error(error.code === 'EADDRINUSE' ? 'Port in use. Run npm run dev -- --port 0 to choose a free port.' : error);
    process.exitCode = 1;
  });
  server.listen(port, host, () => {
    const url = 'http://' + host + ':' + server.address().port + '/';
    console.log('\nLiving Ink Studio  ' + url + '\nFidelity review    ' + url + 'audit/\nWatching src and references. Press Ctrl+C to stop.\n');
    if (open && process.platform === 'darwin') {
      spawn('open', [url]).on('error', () => console.warn('Open ' + url + ' in your browser.'));
    }
    let timer;
    function scheduleBuild() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (build()) for (const client of clients) client.write('data: reload\n\n');
      }, 100);
    }
    watch(new URL('src/', root), { recursive: true }, scheduleBuild);
    watch(new URL('references/', root), scheduleBuild);
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  start(options(process.argv.slice(2)));
}
