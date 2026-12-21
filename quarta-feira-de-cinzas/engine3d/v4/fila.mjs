// node engine3d/v4/fila.mjs <story.js> <beats.mjs> <saida> [planos|all] [n]  — fila de planos em n navegadores (retomável: pula quadros prontos)
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { servir } from '../snap.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [story, beats, out, quais = 'all', nw = '4'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const { SHOTS, TOTAL } = await import(path.resolve(beats)); const FPS = 30, fim = TOTAL; // TOTAL já é em quadros (TOTAL_S é em segundos)
const ini = (s) => Math.ceil(s.t0 * FPS - 1e-6); const L = SHOTS.map((s, i) => ({ id: s.id, a: ini(s), b: (SHOTS[i + 1] ? ini(SHOTS[i + 1]) : fim) - 1 }));
const q = []; for (const s of quais === 'all' ? L : quais.split(',').map((x) => L.find((y) => y.id === x))) for (let a = s.a; a <= s.b; a += 240) q.push({ id: s.id, a, b: Math.min(s.b, a + 239) });
const arq = (f) => path.join(out, `f${String(f).padStart(5, '0')}.jpg`); const srv = await servir(); const t0 = Date.now(); let n = 0;
const worker = async (k) => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage(); pg.on('pageerror', (e) => console.log('[err]', e.message)); await pg.goto(`http://localhost:${srv.address().port}/engine3d/v4/index.html?story=${story}&${process.env.Q4 || ''}`); await pg.waitForFunction('window.ready === true', null, { timeout: 240000 });
  for (let j; (j = q.shift());) { const t1 = Date.now(); let m = 0; for (let f = j.a; f <= j.b; f++) { if (fs.existsSync(arq(f))) continue; const d = await pg.evaluate((x) => window.renderFrame(x, 'jpeg'), f); fs.writeFileSync(arq(f), Buffer.from(d.split(',')[1], 'base64')); m++; n++; } if (m) console.log(`w${k} ${j.id} ${j.a}-${j.b} ${((Date.now() - t1) / m).toFixed(0)} ms/q · total ${n} em ${((Date.now() - t0) / 60000).toFixed(1)} min`); } await b.close(); };
await Promise.all(Array.from({ length: +nw }, (_, k) => new Promise((r) => setTimeout(r, k * 1500)).then(() => worker(k)))); console.log('FIM_FILA', n); srv.close();
