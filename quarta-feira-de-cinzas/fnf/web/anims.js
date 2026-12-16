// ============ ANIMAÇÕES DO MOD (24 fps) — usado pelo exportador de sprite sheets e pela versão web ============
// Cada personagem: { obj, escala, quadro:[w,h], origem:[x,y], anims: { nome: { n: nº de quadros, loop, f: (i) => pose } } }
// pose = { o (overrides do personagem), op (opts do drawFNF), dy (pulo), rot, sq (squash), tint, extra(g) }
import { CAST } from './chars_fnf.js';
import { EXP } from './anims_exp.js';

const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const back = (t, s = 2.2) => { t = Math.min(1, Math.max(0, t)); const u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; }; // passa do ponto e volta
const mola = (i, amp, dec = 3, freq = 1.1) => amp * Math.exp(-i / dec) * Math.cos(i * freq); // tremidinha que assenta
const lerp = (a, b, t) => a + (b - a) * t;
// como no FNF original: desenhado "em dois" (cada desenho fica 2 quadros); pose entra completa no quadro 0
const D2 = (i) => Math.floor(i / 2);
const IMPACTO = (i) => (D2(i) === 0 ? 1.12 : D2(i) === 1 ? 1.03 : 1); // estica um pouco no impacto e assenta
const TREME = (i) => { const d = D2(i); return d < 2 ? 0 : ((d * 7919) % 5 - 2) * 0.6; }; // tremidinho de linha (boil), bem leve

const arm = (a, b, t) => ({ a, b, t }); // interpola braço entre poses nomeadas (t > 1 = passa do ponto)
const armA = (p, q, t) => ({ sa: lerp(p.sa, q.sa, t), ea: lerp(p.ea, q.ea, t) });

// ---------------- BOYFRIEND (jogador) ----------------
const BF_PERNAS = (abre = 0, dobra = 0) => ({ legs: [[-46 - abre, -6, -60 - abre - dobra * 20, 10 + dobra * 30], [46 + abre, -6, 60 + abre + dobra * 20, 10 + dobra * 30]] });
const MIC_BOCA = { sa: 62, ea: 140 }, MIC_FORA = { sa: 96, ea: 30 }, MIC_ALTO = { sa: 150, ea: 20 }, MIC_BAIXO = { sa: 40, ea: 110 };
const bfBase = (i, extra = {}) => ({ o: { strap: Math.sin(i * 0.9) * 0.5 }, ...extra });

const singBF = (dir) => (i) => {
  const k = IMPACTO(i), j = TREME(i), talk = D2(i) < 5 ? 1 : 0.6;
  const P = {
    LEFT: { rot: -0.09 * k + j * 0.002, dx: -10 * k + j, sq: D2(i) === 0 ? 0.03 : 0, op: { expr: 'determined', talk, mic: { lado: 1, arm: MIC_BOCA }, L: arm('hip', 'point', k), headTilt: -5 * k, ...BF_PERNAS(10, 0.2) } },
    DOWN: { sq: 0.13 * k, rot: j * 0.002, dx: j, op: { expr: 'effort', talk, mic: { lado: 1, arm: MIC_BAIXO }, L: 'hang', headTilt: 4, ...BF_PERNAS(20, 1) } },
    UP: { sq: -0.06 * k, dy: -10 * k, rot: j * 0.002, dx: j, op: { expr: 'beam', talk, mic: { lado: 1, arm: armA(MIC_BOCA, MIC_ALTO, 0.35) }, L: { sa: 122 + 6 * k, ea: 26, front: true, name: 'open' }, sobre: [-1], headTilt: -4, ...BF_PERNAS(-4, 0) } },
    RIGHT: { rot: 0.09 * k + j * 0.002, dx: 10 * k + j, sq: D2(i) === 0 ? 0.03 : 0, op: { expr: 'smirk', talk, mic: { lado: 1, arm: MIC_FORA, rot: 0.55 }, L: arm('hip', 'cross', 1), headTilt: 5 * k, ...BF_PERNAS(10, 0.2) } },
  }[dir];
  return { o: { strap: (dir === 'LEFT' ? 1 : dir === 'RIGHT' ? -1 : 0.3) * (D2(i) < 2 ? 1 : 0.6) }, ...P };
};
const missBF = (dir) => (i) => { const kk = { LEFT: -1, DOWN: 0, UP: 0, RIGHT: 1 }[dir];
  if (D2(i) === 0) return singBF(dir)(0); // 1º desenho: a pose normal; depois a pose roxa assustada
  const j = D2(i) < 4 ? (D2(i) % 2 ? 3 : -3) : 0;
  return { tint: true, rot: -kk * 0.06, sq: (dir === 'DOWN' ? 0.08 : dir === 'UP' ? -0.04 : 0.02), dx: -kk * 8 + j,
    op: { expr: 'nervous', mic: { lado: 1, arm: MIC_BAIXO }, L: arm('hip', dir === 'UP' ? 'up' : 'hang', 0.8), headTilt: kk * 7, ...BF_PERNAS(4, 0.4) }, o: { strap: -0.5 } }; };
export const BF = { obj: CAST.bf, escala: 0.7, quadro: [640, 700], origem: [320, 656], nome: 'bf-qfc', cor: [49, 176, 209],
  anims: {
    idle: { n: 14, f: (i) => { const d = D2(i), b = [0.07, 0.035, 0.005, -0.01, 0, 0, 0][d]; return { sq: b, dy: d === 3 ? -3 : 0, o: { strap: [0.9, 0.6, 0.2, -0.2, -0.1, 0, 0][d] },
      op: { expr: 'grin', mic: { lado: 1, arm: MIC_BOCA }, L: 'hip', headTilt: [3, 2, 1, 0, 0, 0, 0][d], ...BF_PERNAS(0, b * 5) } }; } },
    singLEFT: { n: 15, f: singBF('LEFT') }, singDOWN: { n: 15, f: singBF('DOWN') }, singUP: { n: 15, f: singBF('UP') }, singRIGHT: { n: 15, f: singBF('RIGHT') },
    singLEFTmiss: { n: 12, f: missBF('LEFT') }, singDOWNmiss: { n: 12, f: missBF('DOWN') }, singUPmiss: { n: 12, f: missBF('UP') }, singRIGHTmiss: { n: 12, f: missBF('RIGHT') },
    hey: { n: 20, f: (i) => { const d = D2(i), up = [0.4, 1, 0.8, 0.3, 0, 0, 0, 0, 0, 0][d], land = [0, 0, 0, 0, 1, 0.5, 0.2, 0, 0, 0][d];
      return { dy: -30 * up, sq: -0.05 * up + 0.08 * land, o: { strap: up - land },
        op: { expr: 'laugh', mic: { lado: 1, arm: MIC_ALTO }, L: { sa: 122, ea: 26, name: 'open' }, sobre: [-1], ...BF_PERNAS(up * 14, land) } }; } },
  } };

// ---------------- GIRLFRIEND (na pilha de caixas de som) ----------------
const gfDance = (lado) => (i0) => { const i = D2(i0) * 2, t = i / 14, b = mola(i, 1, 3, 0.8), sw = lado * Math.cos(Math.min(1, t * 1.2) * Math.PI) * -1;
  return { sq: 0.07 * b, dy: -10 * Math.sin(Math.min(1, i / 7) * Math.PI) * (i > 0 ? 1 : 0), o: { swing: sw * 0.9 }, pulse: Math.exp(-i / 2),
    op: { expr: lado < 0 ? 'smugsmile' : 'grin', pose: 'sit', L: { sa: 30 + 14 * b, ea: 60 }, R: { sa: 30 - 14 * b, ea: 60 }, headTilt: 7 * lado * Math.sin(t * Math.PI), blink: (lado > 0 && (i === 9 || i === 10)) ? 1 : 0 } }; };
export const GF = { obj: CAST.gf, escala: 0.62, quadro: [980, 780], origem: [490, 760], nome: 'gf-qfc', cor: [168, 53, 42], caixas: true,
  anims: {
    danceLeft: { n: 15, f: gfDance(-1) }, danceRight: { n: 15, f: gfDance(1) },
    cheer: { n: 20, loop: false, f: (i) => { const u = back(i / 4); return { dy: -16 * Math.sin(Math.min(1, i / 8) * Math.PI), pulse: i < 3 ? 1 : 0, o: { swing: Math.sin(i * 0.8) },
      op: { expr: 'laugh', pose: 'sit', L: arm('hang', 'up', u), R: arm('hang', 'wave', u), headTilt: -6 } }; } },
    sad: { n: 12, loop: true, f: (i) => ({ sq: 0.03 * Math.sin(i / 12 * Math.PI * 2), o: { swing: 0.1 * Math.sin(i / 2) }, op: { expr: 'cry', pose: 'sit', L: { sa: 20, ea: 40 }, R: { sa: 20, ea: 40 }, headTilt: 8 } }) },
    hairBlow: { n: 12, loop: true, f: (i) => ({ o: { swing: -0.6 + 0.2 * Math.sin(i), vento: 0.85 + 0.15 * Math.sin(i * 1.3) }, op: { expr: 'shock', pose: 'sit', L: { sa: 30, ea: 60 }, R: { sa: 30, ea: 60 } } }) },
    hairFall: { n: 12, f: (i) => { const v = Math.max(0, 1 - ease(i / 8)); return { o: { swing: -0.6 * v + mola(i, 0.3, 3), vento: v }, op: { expr: 'smugsmile', pose: 'sit', L: { sa: 30, ea: 60 }, R: { sa: 30, ea: 60 } } }; } },
  } };

// ---------------- TONINHO (oponente) ----------------
// poses próprias, mais simples que as do BF: o microfone fica na mão direita e a mão esquerda mexe nas coisas de entregador
// LEFT  = estica o isopor de açaí pro lado ("açaí passando!")
// DOWN  = abaixa e abraça o isopor no peito (protegendo a entrega)
// UP    = levanta o isopor acima da cabeça, como troféu
// RIGHT = mostra o celular com o pedido do app Rapidinho
const ISO_ALCA = { lado: -1, tipo: 'isoporAlca', esc: 1.25 };
const singTN = (dir) => (i) => { const d = D2(i), k = IMPACTO(i), j = TREME(i), talk = d < 4 ? 1 : 0.55, e = [1, 0.45, 0.15, 0, 0, 0, 0, 0][d];
  return {
    LEFT: { dx: -5 * k, rot: -0.03 * k, op: { expr: 'beam', talk, mic: { lado: 1, arm: MIC_BOCA }, L: { sa: 92 + 6 * e, ea: -26 - 6 * e }, segura: { lado: -1, tipo: 'isopor', esc: 1.5, rot: -0.04 * e, dx: 6, dedos: false }, headTilt: -4 } },
    DOWN: { sq: 0.07 * k, dy: 2 * e, op: { expr: 'effort', talk, mic: { lado: 1, arm: MIC_BAIXO }, L: { a: 'hold', b: 'hold', t: 0, front: true }, segura: { lado: -1, tipo: 'isopor', esc: 1.4, dx: 62, dy: 52 + 4 * e, dedos: false }, headTilt: 4 + 2 * e, legs: [[-24, -4, -40, 18], [24, -4, 40, 18]] } },
    UP: { dy: -5 * k, sq: -0.03 * k, op: { expr: 'laugh', talk, mic: { lado: 1, arm: MIC_BOCA }, L: { sa: 160 - 4 * e, ea: 8, name: 'open' }, sobre: [-1], segura: { lado: -1, tipo: 'isopor', esc: 1.5, rot: 0.05 * e, dy: -4, dedos: false }, headTilt: -3 } },
    RIGHT: { dx: 5 * k, rot: 0.025 * k, op: { expr: 'smirk', talk, mic: { lado: 1, arm: MIC_FORA, rot: 0.5 }, L: { sa: 28 + 4 * e, ea: -150, front: true }, segura: { lado: -1, tipo: 'celularApp', esc: 1.5, rot: 0.18 - 0.06 * e }, headTilt: 3 } },
  }[dir]; };
export const TONINHO = { obj: CAST.toninho3, escala: 0.72, quadro: [600, 700], origem: [300, 680], nome: 'toninho-qfc', cor: [242, 168, 29],
  anims: {
    // idle: isopor pendurado pela alça, balança de leve com a batida
    idle: { n: 14, f: (i) => { const d = D2(i), b = [0.05, 0.025, 0.005, -0.006, 0, 0, 0][d], w = [0.1, 0.06, 0.02, -0.02, -0.03, -0.02, 0][d];
      return { sq: b, op: { expr: 'grin', mic: { lado: 1, arm: MIC_BOCA }, L: { sa: 12, ea: -6 }, segura: { ...ISO_ALCA, rot: w }, headTilt: [3, 2, 1, 0, 0, 0, 0][d] } }; } },
    singLEFT: { n: 15, f: singTN('LEFT') }, singDOWN: { n: 15, f: singTN('DOWN') }, singUP: { n: 15, f: singTN('UP') }, singRIGHT: { n: 15, f: singTN('RIGHT') },
    // hey: "entregue!" — mostra o celular e pisca
    hey: { n: 20, f: (i) => { const d = D2(i), up = [0.5, 1, 0.6, 0, 0, 0, 0, 0, 0, 0][d]; return { dy: -14 * up, sq: d === 3 ? 0.05 : 0,
      op: { expr: 'wink', mic: { lado: 1, arm: MIC_BOCA }, L: { sa: 140, ea: 20 }, sobre: [-1], segura: { lado: -1, tipo: 'celularApp', esc: 1.4 } } }; } },
  } };

const emDois = (ch) => { for (const A of Object.values(ch.anims)) { const f = A.f; A.f = (i) => f(D2(i) * 2); } return ch; };
// ---------------- PLATEIA (elenco da série reagindo) ----------------
// cada um: danceLeft/danceRight (12 quadros, um por batida), hey (16), medo (14)
const plateia = (obj, cfg) => emDois({ obj: { ...obj, ...(cfg.o || {}) }, escala: cfg.escala ?? 0.5, quadro: cfg.quadro ?? [360, 500], origem: cfg.origem ?? [180, 485], nome: cfg.nome,
  anims: {
    danceLeft: { n: 12, f: (i) => { const s = mola(i, 1, 2.8, 0.8); return { sq: 0.07 * s, rot: -0.03 * Math.sin(i / 11 * Math.PI), op: { ...cfg.base, ...cfg.danca(-1, i), headTilt: -5 * Math.sin(i / 11 * Math.PI), blink: i === 8 ? 1 : 0 } }; } },
    danceRight: { n: 12, f: (i) => { const s = mola(i, 1, 2.8, 0.8); return { sq: 0.07 * s, rot: 0.03 * Math.sin(i / 11 * Math.PI), op: { ...cfg.base, ...cfg.danca(1, i), headTilt: 5 * Math.sin(i / 11 * Math.PI) } }; } },
    hey: { n: 16, f: (i) => { const u = back(i / 4); return { dy: -34 * Math.sin(Math.min(1, i / 9) * Math.PI), sq: i >= 9 ? 0.1 * mola(i - 9, 1, 2.5) : -0.05 * u, op: { ...cfg.base, ...cfg.hey(u, i) } }; } },
    medo: { n: 14, f: (i) => { const u = back(i / 3), s = mola(i, 1, 2, 2.2); return { rot: 0.04 * s, sq: -0.06 * u, dx: 4 * s, op: { ...cfg.base, ...cfg.medo(u, i) } }; } },
  } });
export const PLATEIA = [
  plateia(CAST.zefa3, { nome: 'zefa', base: { R: 'holdUp', propR: 'pan' }, danca: (l, i) => ({ expr: 'smile', L: arm('hip', 'wave', l < 0 ? 0.6 : 0.2) }),
    hey: (u) => ({ expr: 'laugh', R: arm('holdUp', 'up', u), L: arm('hip', 'up', u) }), medo: (u) => ({ expr: 'angry', R: arm('holdUp', 'up', u), L: 'hip' }) }),
  plateia(CAST.kaique3 || CAST.kaique2, { nome: 'kaique', escala: 0.5, base: { R: 'holdUp', propR: 'selfie' }, danca: (l) => ({ expr: 'grin', L: arm('hang', 'wave', l > 0 ? 0.7 : 0.1) }),
    hey: (u) => ({ expr: 'laugh', L: arm('hang', 'up', u), R: arm('holdUp', 'up', u * 0.6) }), medo: (u) => ({ expr: 'nervous', L: arm('hang', 'mouth', u) }) }),
  plateia(CAST.rose3, { nome: 'rose', base: {}, danca: (l, i) => ({ expr: 'grin', L: arm('hip', 'up', l < 0 ? 0.8 : 0), R: arm('hip', 'up', l > 0 ? 0.8 : 0), dance: (i / 12 + (l > 0 ? 0.5 : 0)) }),
    hey: (u) => ({ expr: 'laugh', L: arm('hip', 'up', u), R: arm('hip', 'up', u) }), medo: (u) => ({ expr: 'shock', L: arm('hip', 'mouth', u), R: 'hip' }) }),
  plateia(CAST.baltazar3, { nome: 'baltazar', base: {}, danca: (l) => ({ expr: 'smile', L: 'cross', R: 'cross' }),
    hey: (u) => ({ expr: 'grin', L: 'cross', R: arm('cross', 'thumb', u) }), medo: (u) => ({ expr: 'stern', L: arm('cross', 'point', u), R: 'hip' }) }),
  plateia(CAST.jussara3, { nome: 'jussara', base: {}, danca: (l) => ({ expr: 'grin', L: 'hip', R: arm('hip', 'wave', l > 0 ? 0.8 : 0.2) }),
    hey: (u) => ({ expr: 'laugh', L: arm('hip', 'up', u), R: arm('hip', 'thumb', u) }), medo: (u) => ({ expr: 'worried', L: 'hip', R: arm('hip', 'chin', u) }) }),
  // Toninho na calçada: aparece quando não é ele quem está cantando (músicas da expansão)
  plateia(CAST.toninho3, { nome: 'toninho', base: { segura: ISO_ALCA }, danca: (l) => ({ expr: 'grin', L: 'hang', R: arm('hang', 'wave', l > 0 ? 0.8 : 0.2) }),
    hey: (u) => ({ expr: 'laugh', L: 'hang', R: arm('hang', 'thumb', u) }), medo: (u) => ({ expr: 'shock', L: 'hang', R: arm('hang', 'mouth', u) }) }),
  plateia(CAST.helena3, { nome: 'helena', base: {}, danca: (l) => ({ expr: 'bored', L: 'cross', R: arm('cross', 'chin', l < 0 ? 0.3 : 0) }),
    hey: (u) => ({ expr: 'smirk', L: 'cross', R: arm('cross', 'thumb', u) }), medo: (u) => ({ expr: 'worried', L: 'cross', R: arm('cross', 'mouth', u) }) }),
];

// foliões da frente (multidão). versão normal e versão zumbi (na virada da música o vírus chega: regra 4, eles continuam dançando)
const folia = (obj, nome, zumbi) => emDois({ obj: { ...obj, zombie: zumbi }, escala: 0.62, quadro: [420, 560], origem: [210, 545], nome,
  anims: {
    danceLeft: { n: 12, f: (i) => { const s = mola(i, 1, 2.8, 0.8); return { sq: 0.08 * s, rot: -0.06 * Math.sin(i / 11 * Math.PI), op: { expr: zumbi ? 'zumbiDanca' : 'laugh', L: arm('hang', 'up', 0.9), R: arm('hang', 'wave', 0.3 + 0.2 * s), dance: i / 24 } }; } },
    danceRight: { n: 12, f: (i) => { const s = mola(i, 1, 2.8, 0.8); return { sq: 0.08 * s, rot: 0.06 * Math.sin(i / 11 * Math.PI), op: { expr: zumbi ? 'zumbiDanca' : 'grin', R: arm('hang', 'up', 0.9), L: arm('hang', 'wave', 0.3 + 0.2 * s), dance: 0.5 + i / 24 } }; } },
  } });
export const FOLIA = [
  folia({ ...CAST.z_abada, name: 'Folião' }, 'foliao_abada', false), folia({ ...CAST.z_pirata, name: 'Pirata' }, 'foliao_pirata', false), folia({ ...CAST.z_marinheiro, name: 'Marinheiro' }, 'foliao_marinheiro', false),
  folia({ ...CAST.z_abada, name: 'Folião' }, 'zumbi_abada', true), folia({ ...CAST.z_pirata, name: 'Pirata' }, 'zumbi_pirata', true), folia({ ...CAST.z_marinheiro, name: 'Marinheiro' }, 'zumbi_marinheiro', true),
];

// cameos: aparecem grandes no canto da tela (como na referência)
const cameo = (obj, nome, op) => emDois({ obj, escala: 1.25, quadro: [720, 720], origem: [360, 1260], nome,
  anims: { acena: { n: 16, loop: true, f: (i) => { const w = Math.sin(i / 16 * Math.PI * 2); return { rot: 0.04 * w, op: { ...op, L: arm('hang', 'wave', 0.7 + 0.3 * w), headTilt: 6 * w, blink: i === 12 ? 1 : 0 } }; } } } });
export const CAMEOS = [cameo(CAST.kaique3 || CAST.kaique2, 'cameo_kaique', { expr: 'laugh', R: 'holdUp', propR: 'selfie' }), cameo(CAST.zefa3, 'cameo_zefa', { expr: 'grin', R: 'holdUp', propR: 'pan' })];

export const TODOS = [BF, GF, TONINHO, ...PLATEIA, ...FOLIA, ...CAMEOS, ...EXP];
