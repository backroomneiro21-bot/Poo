// node engine3d/pagina.mjs <pagina?query> <saida.png> [escala=2] [w=1920] [h=1080] — captura uma página HTML servida da raiz do projeto (espera window.ready)
import { createRequire } from 'node:module'; import { servir } from './snap.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [pagina, saida, esc = '2', w = '1920', h = '1080'] = process.argv.slice(2);
const srv = await servir(); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +esc });
pg.on('pageerror', (e) => console.log('[err]', e.message)); pg.on('console', (m) => console.log('[pg]', m.text().slice(0, 200)));
await pg.goto(`http://localhost:${srv.address().port}/${pagina}`); await pg.waitForFunction('window.ready === true', null, { timeout: 180000 });
await pg.waitForTimeout(300); await pg.screenshot({ path: saida }); console.log('ok', saida); await b.close(); srv.close();
