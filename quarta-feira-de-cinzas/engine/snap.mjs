// node snap.mjs <page.html> <out.png> [w] [h] [scale]
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright'); import http from 'http'; import fs from 'fs'; import path from 'path';
const [,, page, out, w = '3000', h = '1100', sc = '1'] = process.argv;
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), 'web');
const types = { js: 'text/javascript', html: 'text/html', ttf: 'font/ttf', png: 'image/png', jpg: 'image/jpeg', css: 'text/css', json: 'application/json' };
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': types[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +sc });
pg.on('pageerror', (e) => console.log('ERR', e.message)); pg.on('console', (m) => console.log('PAGE', m.text()));
await pg.goto(`http://localhost:${srv.address().port}/${page}`); await pg.waitForFunction(() => window.ready, null, { timeout: 60000 });
await pg.screenshot({ path: out, fullPage: true }); await b.close(); srv.close(); console.log('saved', out);
