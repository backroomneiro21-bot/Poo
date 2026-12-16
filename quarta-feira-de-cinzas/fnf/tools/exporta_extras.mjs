// exporta os extras desenhados em web/extras.html para build/extras/ (PNGs soltos; o monta_mod.py empacota)
import { createRequire } from 'node:module'; import fs from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = new URL('../build/extras/', import.meta.url); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto('http://localhost:8765/fnf/web/extras.html'); await p.waitForFunction(() => window.pronto);
const salva = (nome, url) => fs.writeFileSync(new URL(nome, OUT), Buffer.from(url.split(',')[1], 'base64'));
const ICONES = [
  ['bf-qfc', 'grin', 'worried', { frac: 0.52 }], ['toninho-qfc', 'grin', 'shock', {}], ['gf-qfc', 'smile', 'worried', { frac: 0.5 }],
  ['zefa', 'grin', 'shock', {}], ['kaique', 'laugh', 'shock', {}], ['rose', 'smile', 'shock', {}],
  ['baltazar', 'grin', 'shock', {}], ['jussara', 'smile', 'shock', {}], ['helena', 'smile', 'shock', {}],
  // oponentes da expansão "Pela Dutra"
  ['kaique-qfc', 'laugh', 'shock', {}], ['baltazar-qfc', 'stern', 'shock', {}], ['mari-qfc', 'smugsmile', 'shock', {}],
  ['zefa-qfc', 'grin', 'shock', {}], ['helena-qfc', 'smirk', 'shock', {}], ['valdo-qfc', 'smugsmile', 'scared', {}],
];
for (const [n, e1, e2, o] of ICONES) { salva(`icon_${n}_0.png`, await p.evaluate(([n, e, o]) => window.icone(n, e, o), [n, e1, o])); salva(`icon_${n}_1.png`, await p.evaluate(([n, e, o]) => window.icone(n, e, o), [n, e2, o])); }
(await p.evaluate(() => window.logo())).forEach((u, i) => salva(`logo_${String(i).padStart(2, '0')}.png`, u));
const en = await p.evaluate(() => window.enter()); for (const k of Object.keys(en)) en[k].forEach((u, i) => salva(`enter_${k}_${String(i).padStart(2, '0')}.png`, u));
salva('semana.png', await p.evaluate(() => window.semana('QUARTA-FEIRA|DE CINZAS')));
console.log('ok'); await b.close();
