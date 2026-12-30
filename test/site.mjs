// Verify the Vercel production bundle in ./site/ without starting a server.
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import vm from 'node:vm';
import * as library from '../dist/living-ink.esm.js';

const at = name => new URL('../' + name, import.meta.url);
const read = name => readFile(at(name), 'utf8');
const exists = async name => { await access(at(name)); };

const requiredRoot = [
  'index.html',
  'manifest.webmanifest',
  'sw.js',
  'robots.txt',
  'sitemap.xml',
  'llms.txt',
  'llms-full.txt',
  'favicon.svg',
  'favicon.ico',
  'favicon-32x32.png',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'og-image.png',
  'living-ink.esm.js',
  'demo.html',
];
for (const file of requiredRoot) await exists('site/' + file);

// 1. Validate index.html SEO, AEO, PWA tags, JSON-LD, and asset references
const html = await read('site/index.html');
assert.ok(Buffer.byteLength(html) < 100 * 1024, 'index.html should stay lightweight for fast FCP and crawlers');
for (const leftover of ['/*STYLE*/', '/*SCRIPT*/', '<!--WEB_HEAD-->', '<!--WEB_NOSCRIPT-->']) {
  assert.ok(!html.includes(leftover), 'Unreplaced template token: ' + leftover);
}
assert.match(html, /<meta name="viewport" content="[^"]*viewport-fit=cover"/);
assert.match(html, /<meta name="theme-color" content="#f5f1e8">/);
assert.match(html, /<meta name="description" content="[^"]{60,}"/);
assert.match(html, /<link rel="manifest" href="\/manifest\.webmanifest">/);
assert.match(html, /<link rel="icon" href="\/favicon\.svg" type="image\/svg\+xml">/);
assert.match(html, /<link rel="apple-touch-icon" sizes="180x180" href="\/apple-touch-icon\.png">/);
assert.match(html, /<meta property="og:image" content="[^"]*\/og-image\.png">/);
assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
assert.match(html, /<noscript>[\s\S]*Living Ink Studio[\s\S]*<\/noscript>/);
assert.match(html, /navigator\.serviceWorker\.register\('\/sw\.js'/);

const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
assert.ok(ldMatch, 'Missing JSON-LD structured data');
const jsonLd = JSON.parse(ldMatch[1]);
const types = jsonLd['@graph'].map(n => n['@type']);
assert.deepEqual(types, ['WebApplication', 'ItemList', 'FAQPage']);
const subjects = library.LivingInk.listSubjects();
const habitats = library.Habitats.PRESETS;
assert.equal(jsonLd['@graph'][1].numberOfItems, subjects.length);
assert.equal(jsonLd['@graph'][1].itemListElement.length, subjects.length);
assert.ok(jsonLd['@graph'][2].mainEntity.length >= 3);

// 2. Validate hashed external CSS, JS, and lazy-loaded reference PNGs
const cssMatch = html.match(/<link rel="stylesheet" href="(\/assets\/studio\.[a-f0-9]{8}\.css)">/);
const jsMatch = html.match(/<script defer src="(\/assets\/studio\.[a-f0-9]{8}\.js)"><\/script>/);
assert.ok(cssMatch && jsMatch, 'Missing hashed external CSS/JS references');
const analyticsSrc = '/_vercel/insights/script.js';
const analyticsTag = `<script defer src="${analyticsSrc}"></script>`;
assert.equal(html.split(analyticsSrc).length - 1, 1, 'Expected exactly one analytics script');
assert.ok(html.indexOf(analyticsTag) > jsMatch.index, 'Analytics must defer until after the studio');
const bootstrap = html.slice(0, html.indexOf(analyticsTag)).match(/<script>(window\.va\s*=[^<]+)<\/script>/);
assert.ok(bootstrap, 'Missing Web Analytics queue before the script');
const window = {};
vm.runInNewContext(bootstrap[1], { window });
window.va('event', { name: 'test' });
assert.deepEqual(Array.from(window.vaq[0]), ['event', { name: 'test' }]);
for (const file of ['demo.html', 'dragon.html', 'living-ink.esm.js', 'dragon.esm.js']) {
  assert.doesNotMatch(await read('site/' + file), /\/_vercel\/insights\/|window\.va\b/, file);
}
await exists('site' + cssMatch[1]);
const jsCode = await read('site' + jsMatch[1]);
new vm.Script(jsCode, { filename: jsMatch[1] });
assert.ok(!jsCode.includes('data:image/png;base64,'), 'Web bundle should externalize reference PNGs');

const assetsMatch = jsCode.match(/const ASSETS=(\{[^}]+\});/);
assert.ok(assetsMatch, 'Missing ASSETS map in web bundle');
const assetMap = JSON.parse(assetsMatch[1]);
assert.equal(Object.keys(assetMap).length, 6);
for (const assetPath of Object.values(assetMap)) {
  assert.match(assetPath, /^\/assets\/ref-[a-z]+\.[a-f0-9]{8}\.png$/);
  const buf = await readFile(at('site' + assetPath));
  assert.equal(buf.toString('hex', 0, 8), '89504e470d0a1a0a');
}

// 3. Validate PWA manifest & icon files
const manifest = JSON.parse(await read('site/manifest.webmanifest'));
assert.equal(manifest.display, 'standalone');
assert.equal(manifest.start_url, '/');
assert.equal(manifest.theme_color, '#f5f1e8');
assert.ok(manifest.icons.some(i => i.purpose === 'any'));
assert.ok(manifest.icons.some(i => i.purpose === 'maskable'));
for (const icon of manifest.icons) await exists('site' + icon.src);

// 4. Validate Service Worker syntax & precache list
const sw = await read('site/sw.js');
new vm.Script(sw, { filename: 'sw.js' });
const precacheMatch = sw.match(/const PRECACHE = (\[[^\]]+\]);/);
assert.ok(precacheMatch, 'Missing PRECACHE list in sw.js');
const precache = JSON.parse(precacheMatch[1]);
assert.ok(precache.includes(cssMatch[1]) && precache.includes(jsMatch[1]), 'sw.js should precache current hashed CSS/JS');
assert.ok(!precache.includes(analyticsSrc));
assert.ok(precache.includes('/dragon.html'));
assert.match(html,/href="https:\/\/github\.com\/dlwjiang\/LivingInk"/);
assert.ok(html.includes('npm install github:dlwjiang/LivingInk'));
const handlers = {};
const origin = 'https://studio.example';
vm.runInNewContext(sw, { URL, self: {
  location: { origin },
  addEventListener(type, fn) { handlers[type] = fn; },
} });
handlers.fetch({
  request: { method: 'GET', url: origin + analyticsSrc },
  respondWith: () => assert.fail('The worker must leave Vercel Analytics to the network'),
});
for (const url of precache) {
  await exists('site' + (url === '/' ? '/index.html' : url));
}

// 5. Validate robots.txt, sitemap.xml, llms.txt, llms-full.txt
const robots = await read('site/robots.txt');
assert.match(robots, /User-agent: \*\nAllow: \//);
assert.match(robots, /Sitemap: https?:\/\/.+\/sitemap\.xml/);

const sitemap = await read('site/sitemap.xml');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)];
assert.equal(locs.length, 2 + subjects.length + habitats.length);
assert.ok(locs.some(([,url])=>url.endsWith('/dragon')));

const llms = await read('site/llms.txt');
const llmsFull = await read('site/llms-full.txt');
assert.match(llms, /^# Living Ink Studio/m);
for (const s of subjects) assert.ok(llmsFull.includes('`' + s.id + '`'), 'Missing subject in llms-full.txt: ' + s.id);
for (const h of habitats) assert.ok(llmsFull.includes('`' + h.id + '`'), 'Missing habitat in llms-full.txt: ' + h.id);

// 6. Validate vercel.json & .vercelignore
const vercel = JSON.parse(await read('vercel.json'));
assert.equal(vercel.framework, null);
assert.equal(vercel.outputDirectory, 'site');
assert.equal(vercel.buildCommand, 'npm run build');
assert.ok(vercel.headers.some(h => h.source === '/assets/(.*)'));
assert.ok(vercel.headers.some(h => h.source === '/sw.js'));
assert.ok(vercel.headers.some(h => h.source === '/llms.txt'));
assert.ok(vercel.headers.some(h => h.source === '/llms-full.txt'));
assert.ok(vercel.headers.some(h => h.source === '/robots.txt'));

const vercelIgnore = (await read('.vercelignore')).split(/\r?\n/).map(s => s.trim());
assert.ok(!vercelIgnore.includes('site/') && !vercelIgnore.includes('site'), '.vercelignore must not ignore outputDirectory site/');

console.log(
  `Vercel site OK · index.html ${(Buffer.byteLength(html) / 1024).toFixed(1)} KiB · ` +
  `${locs.length} sitemap URLs · PWA manifest & SW · JSON-LD & llms.txt`
);
