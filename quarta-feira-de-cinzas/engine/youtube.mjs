import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.ttf': 'font/ttf', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise((ok) => srv.listen(0, ok));
const b = await chromium.launch(); const pg = await b.newPage(); pg.on('console', (m) => console.log('[pg]', m.text())); pg.on('pageerror', (e) => console.log('[err]', e.message));
await pg.goto(`http://localhost:${srv.address().port}/engine/web/youtube.html`); await pg.waitForFunction('window.ready');
for (const [fn, out] of [['thumb', 'thumbnail_ep01.png'], ['banner', 'banner_canal.png'], ['avatar', 'foto_perfil_canal.png']]) {
  const d = await pg.evaluate(`window.${fn}()`); fs.writeFileSync(path.join(RAIZ, 'youtube', out), Buffer.from(d.split(',')[1], 'base64')); console.log('ok', out); }
await b.close(); srv.close();
