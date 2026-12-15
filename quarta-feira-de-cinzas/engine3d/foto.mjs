// node engine3d/foto.mjs <url relativa> <saida.png> [largura] [altura] — captura uma página do projeto (espera window.ready)
import { createRequire } from 'node:module'; import { servir } from './snap.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, saida, w = 1280, h = 720] = process.argv.slice(2); const srv = await servir(); const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: +w, height: +h } }); pg.on('pageerror', (e) => console.log('[err]', e.message));
await pg.goto(`http://localhost:${srv.address().port}${url}`); await pg.waitForFunction('window.ready === true', null, { timeout: 60000 });
await pg.waitForLoadState('networkidle'); await pg.screenshot({ path: saida }); await b.close(); srv.close(); console.log('ok', saida);
