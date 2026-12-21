// node engine3d/v4/render.mjs <story.js> <pasta_saida> <f0> <f1> [passo]  — renderiza quadros JPEG numerados
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { servir } from '../snap.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [story, outDir, a0, a1, passo = '1'] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
const srv = await servir(); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage(); pg.on('pageerror', (e) => console.log('[err]', e.message)); pg.on('console', (m) => { const t = m.text(); if (!t.includes('GPU stall')) console.log('[pg]', t.slice(0, 200)); });
await pg.goto(`http://localhost:${srv.address().port}/engine3d/v4/index.html?story=${story}&${process.env.Q4||''}`); await pg.waitForFunction('window.ready === true', null, { timeout: 180000 });
const f1 = Math.min(+a1, await pg.evaluate('window.TOTAL') - 1); const t0 = Date.now(); let n = 0;
for (let f = +a0; f <= f1; f += +passo) {
  const p = path.join(outDir, `f${String(f).padStart(5, '0')}.jpg`); if (fs.existsSync(p)) continue;
  const d = await pg.evaluate((f) => window.renderFrame(f, 'jpeg'), f); fs.writeFileSync(p, Buffer.from(d.split(',')[1], 'base64')); n++;
  if (n % 50 === 0) console.log(`${f}/${f1}  ${((Date.now() - t0) / n).toFixed(0)} ms/quadro`);
}
console.log('fim', n, 'quadros', ((Date.now() - t0) / Math.max(1, n)).toFixed(0), 'ms/quadro'); await b.close(); srv.close();
