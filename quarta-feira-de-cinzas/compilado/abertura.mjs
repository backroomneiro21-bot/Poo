// node compilado/abertura.mjs — 150 quadros (5 s) da abertura do compilado
import { createRequire } from 'node:module'; import { servir } from '../engine3d/snap.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'); const srv = await servir(); const b = await chromium.launch();
await Promise.all([0, 1, 2].map(async (k) => { const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); await pg.goto(`http://localhost:${srv.address().port}/compilado/abertura.html`); await pg.waitForFunction('window.ready === true'); await pg.waitForLoadState('networkidle');
  for (let f = k; f < 150; f += 3) { await pg.evaluate((x) => window.quadro(x), f); await pg.screenshot({ path: `compilado/quadros/a${String(f).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 95 }); } }));
await b.close(); srv.close(); console.log('ok');
