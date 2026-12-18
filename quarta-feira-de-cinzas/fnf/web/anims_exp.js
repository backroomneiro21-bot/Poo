// ============ EXPANSÃO "PELA DUTRA": animações dos oponentes novos (24 fps, um desenho por quadro) ============
// Cada personagem tem um jeito próprio de se mexer: pernas e braços animados por quadros-chave.
// Pose (antes de converter): dx, dy, rot, sq, ht (inclina a cabeça), L/R {sa, ea} (ombro/cotovelo em graus),
// pe [[pé x, levanta o pé, joelho x, levanta o joelho] esq, dir] em relação ao chão (os pés ficam no chão mesmo agachando),
// expr, talk, propL, Lf (braço na frente), sobre, segura, o (overrides do personagem)
import { CAST } from './chars_fnf.js';

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // entra e sai suave
const saida = (t) => 1 - Math.pow(1 - t, 3); // começa rápido (impacto)
const linear = (t) => t;
const passa = (t) => { const s = 2.4, u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; }; // passa do ponto e volta
const degrau = (t) => (t < 1 ? 0 : 1); // trava: muda de uma vez (Baltazar)
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => {
  if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, t);
  if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => mix(x, b[i], t));
  if (a && b && typeof a === 'object' && typeof b === 'object') { const o = { ...(t < 0.5 ? a : b) }; for (const k in a) if (k in b) o[k] = mix(a[k], b[k], t); return o; }
  return t < 0.5 ? a : b;
};
// quadros-chave: [[quadro, pose, curva até ela], ...]; cada chave herda o que não muda da anterior
const KF = (keys) => { const full = []; let acc = {}; for (const [f, p, ez] of keys) { acc = { ...acc, ...p }; full.push([f, acc, ez]); }
  return (i) => { let k = 0; while (k < full.length - 1 && full[k + 1][0] <= i) k++; if (k >= full.length - 1) return full[full.length - 1][1];
    const [f0, a] = full[k], [f1, b, ez] = full[k + 1]; return mix(a, b, (ez || ease)((i - f0) / (f1 - f0))); }; };
const tremor = (i, amp, f = 1.9) => amp * Math.sin(i * f) * Math.exp(-i / 6);

// pose -> formato do desenha.js
const PE0 = [[-2, 0, -4, 0], [2, 0, 4, 0]];
const converte = (ch, p) => { const A = ch.amp || 1, dy = (p.dy || 0) * A, sq = p.sq || 0, pe = (p.pe || PE0).map(([fx, l, kx, ku]) => [fx * A, l * A, kx * A, (ku || 0) * A]);
  const legs = pe.map(([fx, lift, kx, kup]) => { const fyL = (-6 - lift - dy) / (1 - sq); return [fx, fyL, kx, fyL / 2 - (kup || 0)]; });
  const mic = p.semMic ? undefined : { lado: 1, arm: { ...(p.R || { sa: 62, ea: 140 }) }, ...(ch.mic ? { tipo: ch.mic } : {}), rot: p.micRot };
  return { dx: (p.dx || 0) * A, dy, rot: (p.rot || 0) * A, sq, o: p.o,
    op: { expr: p.expr, talk: p.talk, blink: p.blink, mic, R: p.semMic ? { ...p.R, front: p.Rf } : undefined, propR: p.propR, L: { ...(p.L || { sa: 10, ea: -6 }), front: !!p.Lf, name: p.Ln }, propL: p.propL,
      segura: p.segura, sobre: p.sobre, headTilt: p.ht || 0, legs, dano: p.dano } }; };
// movimento secundário: depois do impacto o corpo continua vivo (mola que assenta), nenhum quadro fica parado
const vida = (ch, i, p) => { const v = ch.vida ?? 1, m = (amp, fr, fase = 0) => v * amp * Math.sin(i * fr + fase) * Math.exp(-i / 7);
  const sa = (a, d) => (a && a.sa != null ? { ...a, sa: a.sa + d } : a);
  return { dy: (p.dy || 0) + m(5, 1.3), ht: (p.ht || 0) + m(4, 1.1, 1), L: sa(p.L, m(7, 1.5, 0.5)), R: sa(p.R, m(4, 1.2, 2)), sq: (p.sq || 0) + m(0.015, 1.7) }; };
const anim = (ch, nome, n, keys, extra) => { const f = KF(keys), sing = nome.startsWith('sing');
  return { n, f: (i) => { let p = f(i); if (extra) p = { ...p, ...extra(i, p) }; if (sing && i >= 1) p = { ...p, ...vida(ch, i, p) }; return converte(ch, p); } }; };
const pers = (obj, nome, cor, escala, mic, defs, cfg = {}) => { const ch = { obj, escala, quadro: [820, 820], origem: [410, 750], nome, cor, mic, anims: {}, ...cfg };
  for (const [k, v] of Object.entries(defs)) ch.anims[k] = anim(ch, k, v.n, v.keys, v.extra); return ch; };

// ------------------------------------------------------------------------------------------------
// KAÍQUE — 12 anos, gamer: elástico, pula o tempo todo, sempre filmando com o celular (mão esquerda)
// ------------------------------------------------------------------------------------------------
const KQ_CEL = { propL: 'selfie' };
export const KAIQUE = pers(CAST.kaique3, 'kaique-qfc', [108, 79, 214], 0.82, null, {
  idle: { n: 14, keys: [
    [0, { ...KQ_CEL, expr: 'grin', dy: 8, sq: 0.06, L: { sa: 145, ea: -25 }, ht: 4, pe: [[-8, 0, -22, 0], [8, 0, 22, 0]] }],
    [4, { dy: -16, sq: -0.05, L: { sa: 158, ea: -40 }, ht: -3, pe: [[-4, 14, -10, 10], [6, 4, 10, 4]] }, saida],
    [8, { dy: 6, sq: 0.05, L: { sa: 148, ea: -28 }, ht: 2, pe: [[-8, 0, -20, 0], [8, 0, 20, 0]] }, ease],
    [13, { dy: 0, sq: 0, L: { sa: 145, ea: -25 }, ht: 0, pe: [[-4, 0, -8, 0], [4, 0, 8, 0]] }]] },
  singLEFT: { n: 15, keys: [
    [0, { ...KQ_CEL, expr: 'determined', talk: 1, dx: -20, rot: -0.12, sq: 0.04, L: { sa: 96, ea: -8 }, ht: -8, pe: [[-56, 0, -64, 8], [12, 0, 26, 16]] }],
    [2, { dx: -28, rot: -0.16, L: { sa: 100, ea: -14 } }, saida],
    [6, { dx: -18, rot: -0.11, sq: 0.02, L: { sa: 94, ea: -4 } }],
    [14, { dx: -20, rot: -0.12, sq: 0, talk: 0.55 }]] },
  singDOWN: { n: 15, keys: [
    [0, { ...KQ_CEL, expr: 'effort', talk: 1, dy: 44, sq: 0.1, L: { sa: 130, ea: 95 }, Lf: true, ht: 8, pe: [[-44, 0, -76, 0], [44, 0, 76, 0]] }],
    [2, { dy: 54, sq: 0.15 }, saida],
    [7, { dy: 40, sq: 0.09 }],
    [14, { dy: 44, sq: 0.1, talk: 0.55 }]] },
  singUP: { n: 15, keys: [
    [0, { ...KQ_CEL, expr: 'laugh', talk: 1, dy: -40, sq: -0.08, L: { sa: 162, ea: 8 }, sobre: [-1], ht: -6, pe: [[-14, 46, -34, 40], [14, 46, 34, 40]] }],
    [3, { dy: -54 }, saida],
    [8, { dy: -26, pe: [[-10, 20, -24, 14], [10, 20, 24, 14]] }],
    [11, { dy: 4, sq: 0.06, pe: [[-10, 0, -24, 0], [10, 0, 24, 0]] }, ease],
    [14, { dy: 0, sq: 0, talk: 0.55, pe: [[-6, 0, -12, 0], [6, 0, 12, 0]] }]] },
  singRIGHT: { n: 15, keys: [
    [0, { ...KQ_CEL, expr: 'beam', talk: 1, dx: 18, rot: 0.13, L: { sa: 34, ea: -150 }, Lf: true, R: { sa: 96, ea: 30 }, ht: 7, pe: [[-6, 0, -12, 0], [46, 34, 48, 26]] }],
    [2, { dx: 26, rot: 0.17 }, saida],
    [7, { dx: 16, rot: 0.11, pe: [[-6, 0, -12, 0], [40, 18, 44, 12]] }],
    [14, { dx: 18, rot: 0.12, talk: 0.55 }]] },
  gg: { n: 20, keys: [
    [0, { ...KQ_CEL, expr: 'wink', dy: 0, L: { sa: 92, ea: 88 }, pe: [[-6, 0, -12, 0], [6, 0, 12, 0]] }],
    [3, { dy: -26, sq: -0.06, pe: [[-6, 20, -14, 16], [6, 20, 14, 16]] }, saida],
    [6, { dy: 4, sq: 0.06, pe: [[-8, 0, -18, 0], [8, 0, 18, 0]] }],
    [9, { dy: -22, sq: -0.05, pe: [[-6, 18, -14, 14], [6, 18, 14, 14]] }, saida],
    [12, { dy: 4, sq: 0.06, expr: 'laugh', pe: [[-8, 0, -18, 0], [8, 0, 18, 0]] }],
    [19, { dy: 0, sq: 0 }]] },
}, { amp: 1.7, vida: 1.4 });

// ------------------------------------------------------------------------------------------------
// SGT. BALTAZAR — protocolo: movimentos retos e travados, marcha no lugar, machado na mão esquerda
// ------------------------------------------------------------------------------------------------
const BZ_MACHADO = { propL: 'axe', L: { sa: 14, ea: 150 } };
export const BALTAZAR = pers(CAST.baltazar3, 'baltazar-qfc', [192, 57, 43], 0.7, null, {
  idle: { n: 14, keys: [ // marcha no lugar: joelho sobe reto, bate o pé
    [0, { ...BZ_MACHADO, expr: 'stern', pe: [[-6, 74, -34, 70], [2, 0, 4, 0]] }],
    [4, { pe: [[-6, 74, -34, 70], [2, 0, 4, 0]] }, linear],
    [6, { pe: [[-2, 0, -4, 0], [2, 0, 4, 0]], sq: 0.04 }, saida],
    [8, { sq: 0 }],
    [13, {}]] },
  singLEFT: { n: 15, keys: [ // "PARE!": braço reto pro lado, base firme
    [0, { ...BZ_MACHADO, expr: 'stern', talk: 1, dx: -8, L: { sa: 102, ea: 0 }, propL: null, Ln: 'open', pe: [[-44, 0, -52, 0], [30, 0, 36, 0]] }],
    [2, { dx: -14, L: { sa: 90, ea: 0 } }, degrau],
    [4, { dx: -12 }, degrau],
    [14, { talk: 0.55 }]] , extra: (i) => ({ dx: -12 + (i < 6 ? (i % 2 ? 2 : -2) : 0) }) },
  singDOWN: { n: 15, keys: [ // continência + pisada
    [0, { ...BZ_MACHADO, expr: 'effort', talk: 1, L: { sa: 128, ea: 128 }, propL: null, ht: 6, pe: [[-2, 0, -4, 0], [6, 60, 20, 50]] }],
    [3, { dy: 16, sq: 0.1, pe: [[-26, 0, -40, 0], [26, 0, 40, 0]] }, saida],
    [6, { dy: 12, sq: 0.07 }],
    [14, { talk: 0.55 }]] },
  singUP: { n: 15, keys: [ // apito pro alto, na ponta do pé
    [0, { ...BZ_MACHADO, expr: 'angry', talk: 1, dy: -16, sq: -0.05, L: { sa: 160, ea: 4 }, propL: null, sobre: [-1], pe: [[-4, 0, -6, 0], [4, 0, 6, 0]] }],
    [2, { dy: -22 }, degrau],
    [5, { dy: -18 }, degrau],
    [14, { talk: 0.55 }]] },
  singRIGHT: { n: 15, keys: [ // aponta a saída com o microfone, avança a perna direita
    [0, { ...BZ_MACHADO, expr: 'determined', talk: 1, dx: 14, R: { sa: 96, ea: -6 }, pe: [[-30, 0, -30, 0], [62, 0, 72, 10]] }],
    [2, { dx: 20, R: { sa: 92, ea: -2 } }, degrau],
    [4, { dx: 18 }, degrau],
    [14, { talk: 0.55 }]] },
  relatorio: { n: 22, keys: [ // "isso vai pro relatório": escreve rápido, vira a página, marcha no lugar
    [0, { expr: 'bored', semMic: true, propL: 'clipboard', L: { sa: 40, ea: -120 }, Lf: true, R: { sa: 28, ea: -100 }, Rf: true, pe: [[-2, 0, -4, 0], [2, 0, 4, 0]] }],
    [12, { R: { sa: 30, ea: -100 } }],
    [14, { expr: 'stern', R: { sa: 110, ea: -60 }, L: { sa: 70, ea: -110 } }, degrau],
    [17, { R: { sa: 60, ea: -90 }, L: { sa: 40, ea: -120 } }, degrau],
    [21, {}]], extra: (i) => ({ ...(i < 12 ? { R: { sa: 28 + 10 * Math.sin(i * 1.6), ea: -100 + 20 * Math.sin(i * 2.3) } } : {}),
      pe: (i % 8 < 4) ? [[-6, 64, -30, 60], [2, 0, 4, 0]] : [[-2, 0, -4, 0], [6, 64, 30, 60]], sq: i % 4 === 0 ? 0.04 : 0 }) },
}, { amp: 1.3, vida: 0.7 });

// ------------------------------------------------------------------------------------------------
// MARI — rainha da estrada: gestos largos, peso de um lado, rádio PX na mão esquerda
// ------------------------------------------------------------------------------------------------
const MR_PX = { propL: 'px' };
export const MARI = pers(CAST.mari3, 'mari-qfc', [31, 111, 74], 0.7, null, {
  idle: { n: 14, keys: [ // ginga de quadril, peso numa perna, rádio balançando
    [0, { ...MR_PX, expr: 'smugsmile', dx: -6, rot: -0.035, L: { sa: 40, ea: -112 }, Lf: true, ht: -4, pe: [[-12, 0, -16, 0], [22, 0, 40, 14]] }],
    [7, { dx: 6, rot: 0.03, L: { sa: 46, ea: -104 }, ht: 4, pe: [[-20, 0, -38, 14], [12, 0, 16, 0]] }],
    [13, { dx: -5, rot: -0.03, L: { sa: 40, ea: -112 }, ht: -3, pe: [[-12, 0, -16, 0], [22, 0, 40, 14]] }]] },
  singLEFT: { n: 15, keys: [ // puxa o cordão da buzina
    [0, { ...MR_PX, propL: null, Ln: 'open', expr: 'determined', talk: 1, dx: -8, rot: -0.08, L: { sa: 160, ea: 8 }, sobre: [-1], pe: [[-40, 0, -50, 0], [24, 0, 30, 0]] }],
    [4, { dy: 18, sq: 0.08, rot: -0.12, L: { sa: 110, ea: -40 }, sobre: [], pe: [[-44, 0, -64, 0], [28, 0, 46, 0]] }, saida],
    [8, { dy: 12, sq: 0.05, L: { sa: 96, ea: -30 } }],
    [14, { talk: 0.55 }]] },
  singDOWN: { n: 15, keys: [ // volante numa curva: agacha de caminhoneira e gira
    [0, { ...MR_PX, propL: null, expr: 'effort', talk: 1, dy: 34, sq: 0.08, rot: -0.06, L: { sa: 58, ea: -104 }, Lf: true, pe: [[-52, 0, -80, 0], [52, 0, 80, 0]] }],
    [5, { rot: 0.06, L: { sa: 82, ea: -96 } }],
    [10, { rot: -0.04, L: { sa: 60, ea: -104 } }],
    [14, { rot: 0, talk: 0.55 }]] },
  singUP: { n: 15, keys: [ // rádio no alto: "Câmbio!", joelho de roqueira
    [0, { ...MR_PX, expr: 'laugh', talk: 1, dy: -10, L: { sa: 158, ea: -10 }, sobre: [-1], ht: -5, pe: [[-4, 0, -6, 0], [14, 66, 36, 58]] }],
    [3, { dy: -16 }, saida],
    [9, { dy: -8, pe: [[-4, 0, -6, 0], [14, 50, 34, 44]] }],
    [14, { talk: 0.55 }]] },
  singRIGHT: { n: 15, keys: [ // joinha de caminhoneira com chute pro lado
    [0, { ...MR_PX, expr: 'grin', talk: 1, dx: 16, rot: 0.12, R: { sa: 96, ea: 30 }, L: { sa: 70, ea: 70 }, ht: 6, pe: [[-14, 0, -20, 0], [58, 28, 56, 20]] }],
    [2, { dx: 22, rot: 0.15 }, saida],
    [7, { dx: 15, rot: 0.11, pe: [[-14, 0, -20, 0], [50, 8, 50, 6]] }],
    [14, { talk: 0.55 }]] },
  buzinaco: { n: 20, keys: [ // o corpo todo treme com a buzina
    [0, { ...MR_PX, propL: null, expr: 'scream', dy: 0, L: { sa: 150, ea: 24 }, R: { sa: 150, ea: 24 }, sobre: [-1, 1], pe: [[-40, 0, -50, 0], [40, 0, 50, 0]] }],
    [19, {}]], extra: (i) => ({ dx: (i % 2 ? 7 : -7) * (1 - i / 22), rot: (i % 2 ? 0.02 : -0.02) }) },
}, { amp: 1.5, vida: 1.1 });

// ------------------------------------------------------------------------------------------------
// VÓ ZEFA — baixinha: devagar no xote e de repente muito rápida na frigideirada
// ------------------------------------------------------------------------------------------------
const ZF_PAN = { propL: 'pan' };
export const ZEFA = pers(CAST.zefa3, 'zefa-qfc', [47, 143, 208], 0.74, null, {
  idle: { n: 14, keys: [ // passinho de xote (dois pra lá, dois pra cá), frigideira no ombro
    [0, { ...ZF_PAN, expr: 'smile', rot: -0.04, L: { sa: 124, ea: 104 }, ht: -4, pe: [[-26, 0, -30, 0], [2, 0, 4, 0]] }],
    [3, { rot: -0.01, pe: [[-14, 10, -18, 8], [6, 0, 8, 0]] }],
    [7, { rot: 0.04, L: { sa: 120, ea: 100 }, ht: 4, pe: [[-2, 0, -4, 0], [26, 0, 30, 0]] }],
    [10, { rot: 0.01, pe: [[-6, 0, -8, 0], [14, 10, 18, 8]] }],
    [13, { rot: -0.04, L: { sa: 124, ea: 104 }, ht: -4, pe: [[-26, 0, -30, 0], [2, 0, 4, 0]] }]] },
  singLEFT: { n: 15, keys: [ // frigideirada pra esquerda: arma atrás, gira, acompanha
    [0, { ...ZF_PAN, expr: 'determined', talk: 1, rot: 0.06, L: { sa: 168, ea: 40 }, sobre: [-1], pe: [[-20, 0, -24, 0], [20, 0, 24, 0]] }],
    [2, { rot: -0.2, dx: -16, L: { sa: 88, ea: -6 }, sobre: [], pe: [[-50, 0, -58, 0], [14, 6, 20, 4]] }, saida],
    [5, { rot: -0.14, dx: -12, L: { sa: 60, ea: -20 } }],
    [9, { rot: -0.12, dx: -12, L: { sa: 80, ea: -10 } }],
    [14, { talk: 0.55 }]] },
  singDOWN: { n: 15, keys: [ // pisada de zabumba
    [0, { ...ZF_PAN, expr: 'effort', talk: 1, L: { sa: 30, ea: -30 }, pe: [[-26, 0, -34, 0], [20, 56, 36, 48]] }],
    [3, { dy: 14, sq: 0.13, pe: [[-30, 0, -46, 0], [30, 0, 46, 0]] }, saida],
    [6, { dy: 8, sq: 0.08 }],
    [14, { talk: 0.55 }]] },
  singUP: { n: 15, keys: [ // frigideira de troféu, pulinho num pé só
    [0, { ...ZF_PAN, expr: 'laugh', talk: 1, dy: -18, L: { sa: 162, ea: -4 }, sobre: [-1], ht: -5, pe: [[-4, 0, -6, 0], [12, 40, 30, 34]] }],
    [3, { dy: -26 }, saida],
    [8, { dy: -4, pe: [[-4, 0, -6, 0], [12, 30, 28, 24]] }],
    [14, { dy: 0, talk: 0.55 }]] },
  singRIGHT: { n: 15, keys: [ // dedo de vó: "ô menino!"
    [0, { ...ZF_PAN, expr: 'stern', talk: 1, dx: 12, rot: 0.1, R: { sa: 94, ea: 14 }, L: { sa: 30, ea: -100 }, ht: 6, pe: [[-14, 0, -18, 0], [40, 0, 50, 0]] }],
    [14, { talk: 0.55 }]], extra: (i) => ({ R: { sa: 94, ea: 14 + 22 * Math.sin(i * 1.4) } }) },
  pa: { n: 22, keys: [ // "PÁ!": arma bem devagar e solta de uma vez
    [0, { ...ZF_PAN, expr: 'angry', rot: 0, L: { sa: 120, ea: 100 }, pe: [[-14, 0, -18, 0], [14, 0, 18, 0]] }],
    [7, { rot: 0.14, dy: 10, sq: 0.06, L: { sa: 176, ea: 50 }, sobre: [-1], pe: [[-30, 0, -44, 0], [24, 0, 40, 0]] }, ease],
    [9, { rot: -0.26, dx: -18, dy: 6, L: { sa: 70, ea: -30 }, sobre: [], pe: [[-56, 0, -66, 0], [20, 10, 26, 6]] }, saida],
    [14, { rot: -0.18, dx: -14, dy: 2, expr: 'laugh' }],
    [21, { rot: 0, dx: 0, dy: 0, sq: 0, L: { sa: 120, ea: 100 }, pe: [[-14, 0, -18, 0], [14, 0, 18, 0]] }]], extra: (i) => (i >= 9 && i < 14 ? { dx: -18 + (i % 2 ? 5 : -5) } : {}) },
}, { amp: 1.5, vida: 1.0 });

// ------------------------------------------------------------------------------------------------
// DRA. HELENA — precisa e contida: sem exagero, para exatamente no ponto (sem passar do ponto)
// ------------------------------------------------------------------------------------------------
const HL_TUBO = { propL: 'tuboGotas' };
export const HELENA = pers(CAST.helena3, 'helena-qfc', [199, 107, 143], 0.7, null, {
  idle: { n: 14, keys: [ // balança o tubo como pêndulo, troca o peso de perna e bate o pé de impaciência
    [0, { ...HL_TUBO, expr: 'stern', dx: -4, rot: -0.03, sq: 0.03, L: { sa: 70, ea: 80 }, ht: -4, pe: [[-14, 0, -18, 0], [16, 0, 30, 10]] }],
    [4, { dx: 2, rot: 0.01, sq: -0.01, L: { sa: 84, ea: 60 }, ht: 2, pe: [[-14, 0, -18, 0], [20, 22, 30, 18]] }, saida],
    [6, { sq: 0.04, pe: [[-14, 0, -18, 0], [16, 0, 30, 10]] }, saida],
    [10, { dx: 4, rot: 0.03, sq: 0.01, L: { sa: 64, ea: 92 }, ht: 4, pe: [[-18, 0, -30, 10], [14, 0, 18, 0]] }],
    [13, { dx: -4, rot: -0.03, sq: 0.03, L: { sa: 70, ea: 80 }, ht: -4, pe: [[-14, 0, -18, 0], [16, 0, 30, 10]] }]], extra: (i) => ({ blink: i === 11 ? 1 : 0 }) },
  singLEFT: { n: 15, keys: [ // dá um passo atrás e ergue o tubo contra a luz, examinando
    [0, { ...HL_TUBO, expr: 'think', talk: 1, dx: -14, rot: -0.07, L: { sa: 118, ea: 30 }, ht: -10, pe: [[-46, 0, -54, 0], [18, 0, 34, 14]] }],
    [2, { dx: -22, rot: -0.1, L: { sa: 132, ea: 16 } }, saida],
    [6, { dx: -16, rot: -0.08, L: { sa: 124, ea: 24 } }],
    [14, { dx: -18, talk: 0.55 }]] },
  singDOWN: { n: 15, keys: [ // agacha firme pra examinar o chão, mão ajeitando os óculos
    [0, { ...HL_TUBO, propL: null, expr: 'stern', talk: 1, dy: 30, sq: 0.07, L: { sa: 30, ea: 150 }, ht: 8, pe: [[-36, 0, -60, 0], [36, 0, 60, 0]] }],
    [2, { dy: 38, sq: 0.1 }, saida],
    [6, { dy: 30, sq: 0.07 }],
    [14, { talk: 0.55 }]] },
  singUP: { n: 15, keys: [ // borrifa a névoa pra cima, na ponta do pé, perna de trás levantada
    [0, { propL: 'spray', expr: 'determined', talk: 1, dy: -20, sq: -0.05, L: { sa: 158, ea: 0 }, sobre: [-1], ht: -6, pe: [[-6, 0, -8, 0], [22, 40, 30, 20]] }],
    [2, { dy: -28 }, saida],
    [6, { dy: -20 }],
    [14, { talk: 0.55 }]] , extra: (i) => (i >= 2 && i < 10 ? { L: { sa: 158 + (i % 2 ? 4 : -4), ea: 0 } } : {}) },
  singRIGHT: { n: 15, keys: [ // avança com a prancheta e aponta com o microfone
    [0, { propL: 'clipboard', expr: 'smirk', talk: 1, dx: 16, rot: 0.08, L: { sa: 40, ea: -136 }, Lf: true, R: { sa: 96, ea: 0 }, ht: 6, pe: [[-24, 0, -18, 0], [46, 0, 60, 12]] }],
    [2, { dx: 24, rot: 0.11 }, saida],
    [6, { dx: 18, rot: 0.08 }],
    [14, { talk: 0.55 }]] },
  gota: { n: 24, keys: [ // "uma gota": abaixa, sobe o tubo em câmera lenta até a ponta do pé
    [0, { ...HL_TUBO, expr: 'stern', dy: 14, sq: 0.04, L: { sa: 24, ea: 70 }, pe: [[-20, 0, -34, 0], [20, 0, 34, 0]] }],
    [16, { expr: 'gentle', dy: -18, sq: -0.03, L: { sa: 150, ea: 10 }, sobre: [-1], ht: -8, pe: [[-6, 0, -8, 0], [10, 20, 18, 12]] }, ease],
    [23, { dy: -14, ht: -6 }]] },
}, { amp: 1.5, vida: 0.8 });

// ------------------------------------------------------------------------------------------------
// COACH VALDO — apresentador de TV: exagerado e escorregadio, pernas de palco, risada falsa
// ------------------------------------------------------------------------------------------------
export const VALDO = pers(CAST.valdo3, 'valdo-qfc', [201, 162, 58], 0.7, 'micCoach', {
  idle: { n: 14, keys: [ // gingado de palco: ombros, pé da frente batendo, mão de vendedor
    [0, { expr: 'smugsmile', dx: -4, ht: -5, sq: 0.03, L: { sa: 58, ea: 40 }, Ln: 'open', pe: [[-14, 0, -18, 0], [26, 10, 30, 6]] }],
    [4, { dx: 4, ht: 5, sq: -0.01, L: { sa: 70, ea: 64 }, pe: [[-14, 0, -18, 0], [26, 0, 30, 0]] }, saida],
    [8, { dx: -3, ht: -4, sq: 0.03, L: { sa: 60, ea: 44 }, pe: [[-14, 0, -18, 0], [26, 12, 30, 8]] }],
    [13, { dx: -4, ht: -5, sq: 0.03, L: { sa: 58, ea: 40 }, pe: [[-14, 0, -18, 0], [26, 10, 30, 6]] }]] },
  singLEFT: { n: 15, keys: [ // "OFERTA!": abre os braços e dá uma descidinha
    [0, { expr: 'grin', talk: 1, dx: -10, rot: -0.1, L: { sa: 112, ea: 12 }, Ln: 'open', R: { sa: 104, ea: 18 }, dy: 18, sq: 0.05, pe: [[-36, 0, -52, 0], [30, 0, 46, 0]] }],
    [3, { dy: -6, sq: -0.03, rot: -0.13 }, saida],
    [8, { dy: 4, sq: 0.01 }],
    [14, { dy: 0, rot: -0.11, talk: 0.55 }]] },
  singDOWN: { n: 15, keys: [ // escorrega num espacate e puxa a maquininha
    [0, { propL: 'maquininha', expr: 'sly', talk: 1, dy: 56, sq: 0.06, L: { sa: 54, ea: -24 }, pe: [[-96, 0, -86, 0], [96, 0, 86, 0]] }],
    [2, { dy: 66 }, saida],
    [7, { dy: 54 }],
    [14, { dy: 56, talk: 0.55 }]] },
  singUP: { n: 15, keys: [ // capa de livro: dedo pro céu, numa perna só
    [0, { expr: 'laugh', talk: 1, dy: -10, sq: -0.04, L: { sa: 146, ea: 10 }, sobre: [-1], ht: -6, pe: [[-4, 0, -6, 0], [26, 52, 24, 20]] }],
    [3, { dy: -18 }, saida],
    [9, { dy: -10 }],
    [14, { talk: 0.55 }]] },
  singRIGHT: { n: 15, keys: [ // "VOCÊ!": avança apontando
    [0, { expr: 'smirk', talk: 1, dx: 22, rot: 0.12, R: { sa: 98, ea: -4 }, L: { sa: 30, ea: -110 }, ht: 6, pe: [[-56, 0, -40, 0], [52, 0, 68, 14]] }],
    [2, { dx: 32, rot: 0.16 }, saida],
    [7, { dx: 22, rot: 0.11 }],
    [14, { talk: 0.55 }]] },
  spray: { n: 20, keys: [ // ZUMBI ZERO: borrifa rebolando e ri de mentira
    [0, { propL: 'spray', expr: 'sly', L: { sa: 100, ea: 10 }, pe: [[-20, 0, -26, 0], [20, 0, 26, 0]] }],
    [10, { expr: 'laugh', L: { sa: 106, ea: 16 } }],
    [19, { expr: 'smugsmile' }]], extra: (i) => ({ dx: 8 * Math.sin(i * 0.9), rot: 0.04 * Math.sin(i * 0.9), L: { sa: 100 + 6 * (i % 4 < 2 ? 1 : 0), ea: 10 } }) },
}, { amp: 1.6, vida: 1.3 });

export const EXP = [KAIQUE, BALTAZAR, MARI, ZEFA, HELENA, VALDO];
export const ESPECIAL = { 'kaique-qfc': 'gg', 'baltazar-qfc': 'relatorio', 'mari-qfc': 'buzinaco', 'zefa-qfc': 'pa', 'helena-qfc': 'gota', 'valdo-qfc': 'spray' };
export { pers, KF, ease, saida, linear, passa, degrau };
