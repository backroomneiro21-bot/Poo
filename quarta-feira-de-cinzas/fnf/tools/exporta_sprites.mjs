// exporta todas as sprite sheets (PNG + XML Sparrow) — node exporta_sprites.mjs [nome...]
// nome:esp = versão com o texto das etiquetas invertido (pra personagem que o jogo vira), salva como nome-esp.png/.xml
import { createRequire } from 'node:module'; import fs from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = new URL('../build/sprites/', import.meta.url); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto('http://localhost:8765/fnf/web/sprites.html'); await p.waitForFunction(() => window.pronto);
const nomes = process.argv.slice(2).length ? process.argv.slice(2) : await p.evaluate(() => window.lista());
const meta = fs.existsSync(new URL('meta.json', OUT)) ? JSON.parse(fs.readFileSync(new URL('meta.json', OUT))) : {};
for (const arg of nomes) { const [base, esp] = arg.split(':'); const n = esp ? base + '-esp' : base;
  const r = await p.evaluate(([b, e]) => window.exporta(b, e), [base, !!esp]);
  fs.writeFileSync(new URL(n + '.png', OUT), Buffer.from(r.png.split(',')[1], 'base64')); fs.writeFileSync(new URL(n + '.xml', OUT), r.xml);
  meta[n] = { w: r.w, h: r.h, n: r.n, anims: r.anims }; console.log(n, r.w + 'x' + r.h, r.n, 'quadros', r.cortados.length ? 'CORTADOS: ' + r.cortados.length + ' ' + r.cortados[0] : ''); }
fs.writeFileSync(new URL('meta.json', OUT), JSON.stringify(meta, null, 1)); await b.close();
