// renderiza as camadas de web/cenario_umagota.html (sol e cura) para cenario/umagota/<camada>_<luz>.png (3300x1500 cada)
// precisa do servidor: (cd quarta-feira-de-cinzas && python3 -m http.server 8765)
import { createRequire } from 'node:module'; import fs from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
const D = new URL('../cenario/umagota/', import.meta.url); fs.mkdirSync(D, { recursive: true });
const pares = [];
for (const luz of ['sol', 'cura']) for (const cam of ['ceu', 'basilica', 'esplanada', 'passarela', 'tudo']) pares.push([cam, luz]);
pares.push(['nevoa', 'sol'], ['arco', 'sol']);   // (a névoa e o arco-íris são iguais nas duas luzes)
for (const [cam, luz] of pares) {
  await p.goto(`http://localhost:8765/fnf/web/cenario_umagota.html?camada=${cam}&luz=${luz}`); await p.waitForFunction(() => window.pronto);
  const u = await p.evaluate(() => window.png()); fs.writeFileSync(new URL(`${cam}_${luz}.png`, D), Buffer.from(u.split(',')[1], 'base64')); console.log('ok', cam, luz);
}
await b.close();
