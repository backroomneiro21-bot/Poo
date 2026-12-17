// ============ SEMANA FINAL "ZONA SEGURA VIP": sprites novos (24 fps) ============
// - a turma machucada na plateia (depois de toda a estrada): dança mais cansada, comemora sem pular (segura o braço
//   machucado), leva susto MAIS forte quando a porta trinca, se agacha no apagão e levanta de novo (Corte 3)
// - a horda do lado de fora: bate no vidro, corre (entra no fim atrás do BF), fica parada balançando
// - os clientes VIP de roupão (gente, não zumbi): relaxam com o drink, entram em pânico e correm
// - Brutus, o segurança do Valdo: parado de braços cruzados, anda com o saco de dinheiro
// - "valdo_cenas": as poses do Valdo só das cutscenes (uhul, faders, pega o isopor, tonto da frigideirada, medo)
// - gf-vip: a GF cansada (suada e suja), mesmas danças
import { CAST } from './chars_fnf.js';
import { GF } from './anims.js';

const D2 = (i) => Math.floor(i / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = Math.min(1, Math.max(0, t)); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const back = (t, s = 2.2) => { t = Math.min(1, Math.max(0, t)); const u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const mola = (i, amp, dec = 3, freq = 1.1) => amp * Math.exp(-i / dec) * Math.cos(i * freq);
const arm = (a, b, t) => ({ a, b, t });
const emDois = (ch) => { for (const A of Object.values(ch.anims)) { const f = A.f; A.f = (i) => f(D2(i) * 2); } return ch; };
// pernas agachando: o corpo desce `dy` e os pés continuam no chão (joelhos pra fora)
const pernas = (dy, abre = 30) => [[-abre, -6 - dy, -abre - 10 - dy * 0.45, -dy * 0.55], [abre, -6 - dy, abre + 10 + dy * 0.45, -dy * 0.55]];

// ---------------- a turma machucada (plateia) ----------------
export const MACHUCADO = {
  toninho: { curativo: ['testa'], ralado: ['bracoE'], sujo: 0.8 },
  kaique: { ralado: ['bracoE'], sujo: 0.6 },
  baltazar: { curativo: ['bracoE'], curado: true, rasgado: ['ombroD'], sujo: 1, fuligem: 0.6 },
  zefa: { curativo: ['bochecha'], farinha: 0.7, sujo: 0.5 },
  mari: { sangue: [{ onde: 'testa' }], ralado: ['bracoD'], sujo: 1 },
  helena: { ralado: ['bracoD', 'rosto'], rasgado: ['barriga'], sujo: 0.9 },
};
const ferido = (obj, id, cfg) => emDois({ obj: { ...obj, dano: MACHUCADO[id], ...(cfg.o || {}) }, escala: 0.5, quadro: [380, 520], origem: [190, 505], nome: id + '_ferido',
  anims: {
    // dança cansada: balança pouco, sem pular
    danceLeft: { n: 12, f: (i) => { const s = mola(i, 1, 2.8, 0.8); return { sq: 0.04 * s, rot: -0.015 * Math.sin(i / 11 * Math.PI), op: { ...cfg.base, ...cfg.danca(-1, i), headTilt: -3 * Math.sin(i / 11 * Math.PI), blink: i === 8 ? 1 : 0 } }; } },
    danceRight: { n: 12, f: (i) => { const s = mola(i, 1, 2.8, 0.8); return { sq: 0.04 * s, rot: 0.015 * Math.sin(i / 11 * Math.PI), op: { ...cfg.base, ...cfg.danca(1, i), headTilt: 3 * Math.sin(i / 11 * Math.PI) } }; } },
    // comemora sem pular: um braço só pra cima (o outro segura o machucado)
    hey: { n: 16, f: (i) => { const u = back(i / 4); return { dy: -6 * Math.sin(Math.min(1, i / 9) * Math.PI), sq: -0.03 * u + (i >= 9 ? 0.04 * mola(i - 9, 1, 2.5) : 0), op: { ...cfg.base, ...cfg.hey(u, i) } }; } },
    // susto forte: pula pra trás e treme
    medo: { n: 14, f: (i) => { const u = back(i / 3), s = mola(i, 1, 3, 2.4); return { rot: 0.09 * s, sq: -0.09 * u, dx: 10 * s - 6 * u, dy: -14 * Math.sin(Math.min(1, i / 5) * Math.PI), op: { ...cfg.base, ...cfg.medo(u, i) } }; } },
    // apagão: agachado, protegendo a cabeça, tremendo
    agacha: { n: 12, loop: true, f: (i) => ({ dy: 78, dx: 2 * Math.sin(i * 2.1), op: { ...cfg.base, expr: 'scared', L: arm('mouth', 'up', 0.35), R: arm('mouth', 'up', 0.35), legs: pernas(78), headTilt: 8, segura: undefined, propL: null, propR: null } }) },
    // levanta de novo, decidido (Corte 3)
    levanta: { n: 18, f: (i) => { const k = ease(i / 12), dy = 78 * (1 - k); return { dy: dy - 8 * Math.sin(Math.min(1, i / 14) * Math.PI) * k, sq: 0.03 * mola(Math.max(0, i - 12), 1, 2),
      op: { ...cfg.base, expr: i < 6 ? 'effort' : 'determined', ...cfg.firme(k, i), legs: pernas(dy), headTilt: 8 * (1 - k) } }; } },
    ...(cfg.extra ? cfg.extra() : {}),
  } });
export const FERIDOS = [
  ferido(CAST.toninho3, 'toninho', { base: { segura: { lado: -1, tipo: 'isoporAlca', esc: 1.25 } },
    danca: (l) => ({ expr: 'smile', L: 'hang', R: arm('hang', 'wave', l > 0 ? 0.45 : 0.1) }),
    hey: (u) => ({ expr: 'grin', L: 'hang', R: arm('hang', 'thumb', u) }),
    medo: (u) => ({ expr: 'scream', L: 'hang', R: arm('hang', 'mouth', u) }),
    firme: (k) => ({ L: 'hang', R: arm('mouth', 'hip', k) }),
    extra: () => ({ grita: { n: 16, f: (i) => ({ dx: -3 * Math.sin(i), op: { segura: { lado: -1, tipo: 'isoporAlca', esc: 1.25 }, expr: 'scream', talk: i % 4 < 2 ? 1 : 0.4, L: 'hang', R: arm('hang', 'mouth', 1) } }) } }) }),
  ferido(CAST.kaique3, 'kaique', { base: { R: 'holdUp', propR: 'selfie' },
    danca: (l) => ({ expr: 'grin', L: arm('hang', 'wave', l > 0 ? 0.6 : 0.1) }),
    hey: (u) => ({ expr: 'laugh', L: arm('hang', 'up', u), R: arm('holdUp', 'up', u * 0.5) }),
    medo: (u) => ({ expr: 'scream', L: arm('hang', 'mouth', u) }),
    firme: (k) => ({ L: arm('mouth', 'hip', k), R: 'holdUp', propR: 'selfie' }),
    extra: () => ({ filma: { n: 16, loop: true, f: (i) => ({ dy: -2 * Math.sin(i / 16 * Math.PI * 2), op: { expr: i < 8 ? 'shock' : 'laugh', talk: i % 6 < 3 ? 1 : 0, R: arm('holdUp', 'up', 0.75), propR: 'selfie', L: arm('hang', 'mouth', 0.8) } }) } }) }),
  ferido(CAST.baltazar3, 'baltazar', { base: {},
    danca: () => ({ expr: 'stern', L: 'cross', R: 'cross' }),
    hey: (u) => ({ expr: 'smile', L: 'cross', R: arm('cross', 'thumb', u) }),
    medo: (u) => ({ expr: 'shock', L: arm('cross', 'point', u), R: arm('cross', 'up', u * 0.6) }),
    firme: (k) => ({ L: arm('mouth', 'cross', k), R: arm('mouth', 'cross', k) }) }),
  ferido(CAST.zefa3, 'zefa', { base: { R: 'holdUp', propR: 'pan' },
    danca: (l) => ({ expr: 'sadsmile', L: arm('hip', 'wave', l < 0 ? 0.4 : 0.1) }),
    hey: (u) => ({ expr: 'smile', R: arm('holdUp', 'up', u), L: 'hip' }),
    medo: (u) => ({ expr: 'angry', R: arm('holdUp', 'up', u), L: arm('hip', 'mouth', u * 0.6) }),
    firme: (k) => ({ R: arm('mouth', 'holdUp', k), propR: 'pan', L: 'hip' }),
    // PÁ!: a frigideira vem de trás da cabeça e desce com tudo
    extra: () => ({ pa: { n: 16, f: (i) => { const k = i < 5 ? 0 : ease((i - 5) / 3); return { dx: 14 * k, rot: 0.1 * k - 0.05 * (1 - k), sq: i >= 8 && i < 11 ? 0.06 : 0,
      op: { expr: i < 5 ? 'angry' : 'effort', talk: i >= 6 && i < 12 ? 1 : 0, R: i < 5 ? { sa: 170, ea: 40 } : { sa: lerp(170, 70, k), ea: lerp(40, -20, k) }, propR: 'pan', L: 'hip' } }; } } }) }),
  ferido(CAST.mari3, 'mari', { base: {},
    danca: (l) => ({ expr: 'determined', L: 'hip', R: arm('hip', 'wave', l > 0 ? 0.4 : 0.1) }),
    hey: (u) => ({ expr: 'laugh', L: 'hip', R: arm('hip', 'up', u) }),
    medo: (u) => ({ expr: 'shock', L: arm('hip', 'mouth', u), R: arm('hip', 'up', u * 0.5) }),
    firme: (k) => ({ L: 'hip', R: arm('mouth', 'up', k) }),
    extra: () => ({ segura: { n: 16, f: (i) => { const u = back(i / 4); return { dy: -8 * Math.sin(Math.min(1, i / 8) * Math.PI), op: { expr: 'angry', talk: i < 10 ? 1 : 0.3, L: 'hip', R: arm('hip', 'up', u), headTilt: -6 } }; } } }) }),
  ferido(CAST.helena3, 'helena', { base: {},
    danca: (l) => ({ expr: 'worried', L: 'cross', R: arm('cross', 'chin', l < 0 ? 0.3 : 0) }),
    hey: (u) => ({ expr: 'smirk', L: 'cross', R: arm('cross', 'thumb', u) }),
    medo: (u) => ({ expr: 'scream', L: arm('cross', 'mouth', u), R: arm('cross', 'up', u * 0.7) }),
    firme: (k) => ({ L: arm('mouth', 'cross', k), R: arm('mouth', 'cross', k) }) }),
];

// ---------------- a horda lá fora ----------------
const horda = (obj, nome) => emDois({ obj: { ...obj, zombie: true }, escala: 0.62, quadro: [440, 580], origem: [220, 560], nome,
  anims: {
    // batendo no vidro: as duas mãos lá em cima, uma de cada vez, boca aberta
    bate: { n: 12, loop: true, f: (i) => { const a = i < 6, k = Math.sin((i % 6) / 6 * Math.PI);
      return { sq: 0.03 * k, dy: -4 * k, rot: (a ? -1 : 1) * 0.03 * k, op: { expr: 'zumbiAtento', talk: k > 0.5 ? 1 : 0.4, headTilt: (a ? -1 : 1) * 6,
        L: { sa: a ? lerp(140, 165, k) : 140, ea: a ? lerp(30, -10, k) : 30, name: 'open' }, R: { sa: !a ? lerp(140, 165, k) : 140, ea: !a ? lerp(30, -10, k) : 30, name: 'open' }, sobre: [-1, 1] } }; } },
    // correndo (de três-quartos, pra direita), braços esticados pra frente
    corre: { n: 12, loop: true, f: (i) => { const ph = i / 12; return { dy: -10 * Math.abs(Math.sin(ph * Math.PI * 2)), rot: 0.08,
      op: { view: 'perfil', run: ph, dir: 1, expr: 'zumbiAtento', talk: 1, L: { sa: 84 + 6 * Math.sin(ph * Math.PI * 2), ea: -4 }, R: { sa: 92 - 6 * Math.sin(ph * Math.PI * 2), ea: -8 }, headTilt: 6 } }; } },
    // parado, balançando (esperando atrás do vidro)
    idle: { n: 16, loop: true, f: (i) => { const w = Math.sin(i / 16 * Math.PI * 2); return { rot: 0.04 * w, dx: 3 * w, op: { expr: 'zumbiQuieto', L: arm('hang', 'point', 0.3 + 0.1 * w), R: arm('hang', 'point', 0.3 - 0.1 * w), headTilt: 8 * w } }; } },
  } });
export const HORDA = [
  horda({ ...CAST.z_roupao }, 'horda_roupao'), horda({ ...CAST.z_polo }, 'horda_polo'),
  horda({ ...CAST.z_abada }, 'horda_abada'), horda({ ...CAST.z_turista }, 'horda_turista'),
];

// ---------------- clientes VIP (gente de roupão: ainda não são zumbis) ----------------
const cliente = (obj, nome) => emDois({ obj: { ...obj, zombie: false }, escala: 0.62, quadro: [440, 580], origem: [220, 560], nome,
  anims: {
    relaxa: { n: 16, loop: true, f: (i) => { const w = Math.sin(i / 16 * Math.PI * 2); return { rot: 0.02 * w, op: { expr: i > 10 ? 'smugsmile' : 'smile', L: 'hip', R: 'holdUp', propR: 'copo', headTilt: 4 * w, blink: i === 6 ? 1 : 0 } }; } },
    medo: { n: 12, loop: true, f: (i) => { const s = Math.sin(i * 2.2); return { dx: 4 * s, rot: 0.03 * s, dy: -6 * Math.abs(Math.sin(i / 12 * Math.PI * 2)), op: { expr: 'scream', talk: 1, L: arm('up', 'wave', 0.5 + 0.5 * s), R: arm('up', 'wave', 0.5 - 0.5 * s), sobre: [-1, 1] } }; } },
    corre: { n: 12, loop: true, f: (i) => { const ph = i / 12, s = Math.sin(ph * Math.PI * 2); return { dy: -12 * Math.abs(s), rot: 0.1,
      op: { view: 'tres', run: ph, dir: 1, expr: 'scream', talk: 1, L: { sa: 150 + 15 * s, ea: 20 }, R: { sa: 150 - 15 * s, ea: 20 }, sobre: [-1, 1], headTilt: 8 } }; } },
  } });
export const CLIENTES = [cliente({ ...CAST.z_roupao, name: 'Cliente VIP' }, 'vip_roupao'), cliente({ ...CAST.z_polo, name: 'Cliente VIP' }, 'vip_polo')];

// ---------------- Brutus (o segurança) ----------------
export const BRUTUS = emDois({ obj: CAST.brutus, escala: 0.62, quadro: [520, 640], origem: [260, 620], nome: 'brutus',
  anims: {
    parado: { n: 16, loop: true, f: (i) => { const w = Math.sin(i / 16 * Math.PI * 2); return { sq: 0.015 * w, op: { expr: 'stern', L: 'cross', R: 'cross', headTilt: 2 * w } }; } },
    anda: { n: 16, loop: true, f: (i) => { const ph = i / 16; return { dy: -4 * Math.abs(Math.sin(ph * Math.PI * 2)),
      op: { view: 'tres', walk: ph, dir: 1, expr: 'stern', L: 'holdUp', propL: 'bolsa', R: arm('hang', 'hip', 0.3 + 0.3 * Math.sin(ph * Math.PI * 2)) } }; } },
    fala: { n: 12, loop: true, f: (i) => ({ op: { expr: 'stern', talk: i % 4 < 2 ? 1 : 0, L: 'cross', R: arm('cross', 'chin', 0.9) } }) },
  } });

// ---------------- Valdo: as poses só das cutscenes (mesmo quadro e mesmo pé do valdo-qfc) ----------------
const MIC = (arm_) => ({ lado: 1, tipo: 'micCoach', arm: arm_ });
export const VALDO_CENAS = emDois({ obj: CAST.valdo3, escala: 0.7, quadro: [820, 820], origem: [410, 750], nome: 'valdo_cenas',
  anims: {
    // "Uhuuul! Hoje é o meu dia!": pula com os braços pra cima
    uhul: { n: 20, f: (i) => { const up = Math.sin(Math.min(1, i / 10) * Math.PI); return { dy: -40 * up, sq: -0.05 * up + (i > 10 && i < 14 ? 0.05 : 0),
      op: { expr: 'laugh', talk: i < 14 ? 1 : 0.5, mic: MIC({ sa: 160, ea: 10 }), L: { sa: 160, ea: 10, name: 'open' }, sobre: [-1, 1], headTilt: -6 } }; } },
    // os faders: as duas mãos na mesa de som, empurrando tudo pra cima
    faders: { n: 20, f: (i) => { const k = ease(i / 14); return { dy: 18 * (1 - k), sq: 0.04 * (1 - k),
      op: { expr: i < 8 ? 'sly' : 'laugh', talk: i > 12 ? 1 : 0, mic: MIC({ sa: lerp(40, 150, k), ea: lerp(-70, 10, k) }), L: { sa: lerp(40, 150, k), ea: lerp(-70, 10, k), front: k < 0.5 }, sobre: k > 0.5 ? [-1, 1] : [], headTilt: 6 * (1 - k) } }; } },
    // estica a mão pro isopor (ganancioso)
    pega: { n: 16, loop: true, f: (i) => { const w = Math.sin(i / 16 * Math.PI * 2); return { dx: -26 + 4 * w, rot: -0.12,
      op: { expr: 'sly', talk: i % 8 < 4 ? 1 : 0.3, mic: MIC({ sa: 40, ea: 60 }), L: { sa: 98 + 4 * w, ea: -8, name: 'open' }, headTilt: -8 } }; } },
    // tonto depois da frigideirada (gira e cambaleia)
    tonto: { n: 24, loop: true, f: (i) => { const w = Math.sin(i / 24 * Math.PI * 2); return { rot: 0.14 * w, dx: 14 * w, dy: 6 * Math.abs(w),
      op: { expr: 'shock', mic: MIC({ sa: 30, ea: 20 }), L: { sa: 40 + 30 * w, ea: 30 }, headTilt: 18 * w } }; } },
    // medo (a horda entrando)
    medo: { n: 12, loop: true, f: (i) => { const s = Math.sin(i * 2.3); return { dx: 6 * s, rot: 0.04 * s, dy: -8 * Math.abs(Math.sin(i / 12 * Math.PI * 2)),
      op: { expr: 'scream', talk: 1, mic: MIC({ sa: 150, ea: 20 }), L: { sa: 150, ea: 20, name: 'open' }, sobre: [-1, 1] } }; } },
  } });

// ---------------- GF cansada ----------------
export const GF_VIP = { ...GF, obj: { ...GF.obj, dano: { suor: 0.9, sujo: 0.35 } }, nome: 'gf-vip' };

export const VIP = [...FERIDOS, ...HORDA, ...CLIENTES, BRUTUS, VALDO_CENAS, GF_VIP];
