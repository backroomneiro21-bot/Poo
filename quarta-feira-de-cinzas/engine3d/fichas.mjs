// node engine3d/fichas.mjs <pasta_saida> id1,id2,...  — captura as fichas do Ep. 2 (engine3d/ficha2.html) em PNG 1920x1080
import { createRequire } from 'node:module'; import path from 'node:path'; import { servir } from './snap.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [saida, ids] = process.argv.slice(2); const srv = await servir(); const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } }); pg.on('pageerror', (e) => console.log('[err]', e.message));
for (const id of ids.split(',')) {
  await pg.goto(`http://localhost:${srv.address().port}/engine3d/ficha2.html?id=${id}`); await pg.waitForFunction('window.ready === true', null, { timeout: 60000 });
  await pg.waitForLoadState('networkidle'); await pg.screenshot({ path: path.join(saida, `ficha_${id}_ep02.png`) }); console.log('ok', id);
}
await b.close(); srv.close();
