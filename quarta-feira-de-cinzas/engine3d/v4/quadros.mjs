// node engine3d/v4/quadros.mjs <story.js> <pasta_saida> f1,f2,f3...  — renderiza só os quadros pedidos (para folhas de contato)
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { servir } from '../snap.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [story, outDir, lista] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
const srv = await servir(); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage(); pg.on('pageerror', (e) => { console.log('[err]', e.message); process.exit(3); }); pg.on('console', (m) => { const t = m.text(); if (!t.includes('GPU stall')) console.log('[pg]', t.slice(0, 300)); });
await pg.goto(`http://localhost:${srv.address().port}/engine3d/v4/index.html?story=${story}&${process.env.Q4||''}`); await pg.waitForFunction('window.ready === true', null, { timeout: 180000 });
for (const f of lista.split(',').map(Number)) {
  try { const d = await pg.evaluate((f) => window.renderFrame(f, 'jpeg'), f); fs.writeFileSync(path.join(outDir, `f${String(f).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
  catch (e) { console.log('[falhou]', f, e.message.slice(0, 300)); }
}
await b.close(); srv.close();
