// node engine3d/snap.mjs <pagina.html> <saida.png> [funcao] [args-json] — abre a página servida da raiz do projeto e salva o dataURL que window[funcao](args) devolve
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.ttf': 'font/ttf', '.json': 'application/json', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream' };
export const servir = async () => { const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise((ok) => srv.listen(0, ok)); return srv; };
if (process.argv[1].endsWith('snap.mjs')) {
  const [pagina, saida, fn = 'render', args = '{}'] = process.argv.slice(2);
  const srv = await servir(); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage();
  pg.on('console', (m) => console.log('[pg]', m.text().slice(0, 300))); pg.on('pageerror', (e) => console.log('[err]', e.message));
  await pg.goto(`http://localhost:${srv.address().port}/${pagina}`); await pg.waitForFunction('window.ready === true', null, { timeout: 120000 });
  const d = await pg.evaluate(([fn, a]) => window[fn](JSON.parse(a)), [fn, args]); fs.writeFileSync(saida, Buffer.from(d.split(',')[1], 'base64')); console.log('ok', saida);
  await b.close(); srv.close(); }
