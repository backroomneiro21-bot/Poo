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
  ['kaique-qfc', 'laugh', 'shock', { frac: 0.56, op: { propL: null, propR: null, sobre: [], Lf: false, L: { sa: 10, ea: -6 } } }], ['baltazar-qfc', 'stern', 'shock', { op: { propL: null, propR: null, sobre: [], Lf: false, L: { sa: 10, ea: -6 } } }], ['mari-qfc', 'smugsmile', 'shock', { op: { propL: null, propR: null, sobre: [], Lf: false, L: { sa: 10, ea: -6 } } }],
  ['zefa-qfc', 'grin', 'shock', { op: { propL: null, propR: null, sobre: [], Lf: false, L: { sa: 10, ea: -6 } } }], ['helena-qfc', 'smirk', 'shock', { op: { propL: null, propR: null, sobre: [], Lf: false, L: { sa: 10, ea: -6 } } }], ['valdo-qfc', 'smugsmile', 'scared', { op: { propL: null, propR: null, sobre: [], Lf: false, L: { sa: 10, ea: -6 } } }],
  // Triple Trouble (música secreta): a turma .exe e o BF nervoso (perdendo = boca aberta)
  ['kaique-exe', 'grin', 'grin', { frac: 0.46, op2: { talk: 1 } }], ['zefa-exe', 'grin', 'grin', { frac: 0.42, topo: 0.0, op2: { talk: 1 } }], ['valdo-exe', 'grin', 'grin', { op2: { talk: 1 } }],
  ['toninho-exe', 'grin', 'grin', { frac: 0.33, op2: { talk: 1 } }], ['bf-nervoso', 'grin', 'worried', { frac: 0.52 }],
];
// node tools/exporta_extras.mjs nome1,nome2 → só esses ícones
const SO = process.argv[2] ? process.argv[2].split(',') : null;
for (const [n, e1, e2, o] of ICONES.filter(([n]) => !SO || SO.includes(n))) { const o2 = { ...o, op: { ...(o.op || {}), ...(o.op2 || {}) } };
  salva(`icon_${n}_0.png`, await p.evaluate(([n, e, o]) => window.icone(n, e, o), [n, e1, o])); salva(`icon_${n}_1.png`, await p.evaluate(([n, e, o]) => window.icone(n, e, o), [n, e2, o2])); }
if (SO) { console.log('ok (só ícones)'); await b.close(); process.exit(0); }
(await p.evaluate(() => window.logo())).forEach((u, i) => salva(`logo_${String(i).padStart(2, '0')}.png`, u));
const en = await p.evaluate(() => window.enter()); for (const k of Object.keys(en)) en[k].forEach((u, i) => salva(`enter_${k}_${String(i).padStart(2, '0')}.png`, u));
salva('semana.png', await p.evaluate(() => window.semana('QUARTA-FEIRA|DE CINZAS')));
console.log('ok'); await b.close();
