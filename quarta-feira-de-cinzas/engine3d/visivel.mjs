// node engine3d/visivel.mjs <story.js> <f0> <f1> <x> <y> <z> [raio] — lista os quadros em que um ponto do cenário aparece na câmera
import { createRequire } from 'node:module'; import { servir } from './snap.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [story, f0, f1, x, y, z, raio = 1.5] = process.argv.slice(2); const srv = await servir();
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage();
await pg.goto(`http://localhost:${srv.address().port}/engine3d/index.html?story=${story}`); await pg.waitForFunction('window.ready === true', null, { timeout: 180000 });
const fs = await pg.evaluate(async ([story, f0, f1, x, y, z, raio]) => {
  const s = await import(story); const { E } = await import('/engine3d/main.js'); const T = E.THREE; const cam = new T.PerspectiveCamera(50, 16 / 9, 0.05, 2000); const out = [];
  for (let f = f0; f <= f1; f++) { const st = s.frame(f, E); const C = st.cam; cam.position.set(...C.pos); cam.lookAt(...C.look); cam.fov = C.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const p = new T.Vector3(x, y, z); const d = p.distanceTo(cam.position); const q = p.clone().project(cam); const m = (raio / d) * 2.5;
    if (q.z < 1 && Math.abs(q.x) < 1 + m && Math.abs(q.y) < 1 + m && d < 160) out.push(f); }
  return out; }, [story, +f0, +f1, +x, +y, +z, +raio]);
const faixas = []; for (const f of fs) { const u = faixas[faixas.length - 1]; if (u && f === u[1] + 1) u[1] = f; else faixas.push([f, f]); }
console.log(JSON.stringify(faixas)); await b.close(); srv.close();
