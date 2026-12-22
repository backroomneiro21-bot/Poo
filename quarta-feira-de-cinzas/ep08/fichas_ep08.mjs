// node ep08/fichas_ep08.mjs [ids]  -> ep08/fichas/ficha_ep08_<id>.jpg (1920x1080 em 2x reduzido para 1,5)
import { createRequire } from 'node:module'; import { servir } from '../engine3d/snap.mjs'; import { E8 } from './fichas_ep08.js';
const { chromium } = createRequire(import.meta.url)('playwright'); const srv = await servir(), b = await chromium.launch(); const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(E8);
const pg = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1.5 }); pg.on('pageerror', (e) => console.log('[err]', e.message));
for (const id of ids) { await pg.goto(`http://localhost:${srv.address().port}/ep08/ficha_ep08.html?id=${id}`); await pg.waitForFunction('window.ready === true', null, { timeout: 60000 }); await pg.screenshot({ path: `ep08/fichas/ficha_ep08_${id}.jpg`, type: "jpeg", quality: 93 }); console.log(id, await pg.evaluate('window.fsFinal'), (await pg.evaluate('window.quebradas')).join(' ')); }
await b.close(); srv.close();
