// renderiza as camadas e as peças de web/cenario_zonavip.html para cenario/zonavip/<nome>.png
// camadas 3300x1500 (fora, vidro, grade, palco, frente); peças no tamanho delas (caixa, mesa, fader, trinca1-3, heli, rotor, feixe, nota, celular, caco, luz, faisca)
// precisa do servidor: (cd quarta-feira-de-cinzas && python3 -m http.server 8765)
import { createRequire } from 'node:module'; import fs from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
const D = new URL('../cenario/zonavip/', import.meta.url); fs.mkdirSync(D, { recursive: true });
const itens = [...['fora', 'vidro', 'grade', 'palco', 'frente', 'tudo'].map((k) => ['camada', k]), ['camada', 'vidro&quebrado=1', 'vidro_quebrado'],
  ...['caixa', 'mesa', 'fader', 'trinca1', 'trinca2', 'trinca3', 'heli', 'rotor', 'feixe', 'nota', 'celular', 'caco', 'luz', 'faisca'].map((k) => ['peca', k])];
for (const [q, k, nome = k] of itens) {
  await p.goto(`http://localhost:8765/fnf/web/cenario_zonavip.html?${q}=${k}`); await p.waitForFunction(() => window.pronto);
  const u = await p.evaluate(() => window.png()); fs.writeFileSync(new URL(`${nome}.png`, D), Buffer.from(u.split(',')[1], 'base64')); console.log('ok', nome);
}
await b.close();
