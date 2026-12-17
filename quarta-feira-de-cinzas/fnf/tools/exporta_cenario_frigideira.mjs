// renderiza as camadas de web/cenario_frigideira.html (frio e quente) para cenario/frigideira/<camada>_<luz>.png (3300x1500 cada)
// precisa do servidor: (cd quarta-feira-de-cinzas && python3 -m http.server 8765)
import { createRequire } from 'node:module'; import fs from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
const D = new URL('../cenario/frigideira/', import.meta.url); fs.mkdirSync(D, { recursive: true });
for (const luz of ['frio', 'quente']) for (const cam of ['fora', 'bau', 'carnes', 'nevoa', 'tudo']) {
  await p.goto(`http://localhost:8765/fnf/web/cenario_frigideira.html?camada=${cam}&luz=${luz}`); await p.waitForFunction(() => window.pronto);
  const u = await p.evaluate(() => window.png()); fs.writeFileSync(new URL(`${cam}_${luz}.png`, D), Buffer.from(u.split(',')[1], 'base64')); console.log('ok', cam, luz);
}
await b.close();
