// node cards.mjs <specs.json> <outdir>   specs: [{name, id, opts, flip, lean, over}]
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright'); import http from 'http'; import fs from 'fs'; import path from 'path';
const [,, specFile, outdir] = process.argv; fs.mkdirSync(outdir, { recursive: true });
const specs = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), 'web');
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch(); const pg = await b.newPage(); pg.on('pageerror', (e) => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/cards.html`); await pg.waitForFunction(() => window.ready);
for (const s of specs) { const d = await pg.evaluate((s) => window.makeCard(s), s); fs.writeFileSync(path.join(outdir, s.name + '.png'), Buffer.from(d.split(',')[1], 'base64')); }
console.log('cards', specs.length); await b.close(); srv.close();
