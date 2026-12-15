// Ep. 3 "A Rainha da Dutra" — linha do tempo: planos, falas, SFX e música (lida pelo story.js e pelo montar_ep03.py)
import { DUR, TXT, QUEM } from './dados.mjs';
export const FPS = 30;
// cada plano: id, d (duração fixa) ou L (falas em sequência) com pre/gap/post; sfx: [nome, em, ganho]; mus: [faixa, ganho]
// "em" pode ser número (s desde o início do plano) ou 'm01+0.5' / 'm01-0.3' / 'fim-1'
export const SEQ = [
  // 1 — A BUZINA (Dutra, km 20, 21h40)
  { id: 'abre', d: 6.2, mus: ['tensao', 0.5], sfx: [['grilos', 0, 0.35], ['zumbi_baixo', 0.6, 0.5], ['vidro_bate', 1.8, 0.55], ['vidro_bate', 3.9, 0.45], ['pisca', 0, 0.35]] },
  { id: 'buzina', d: 3.8, mus: ['tensao', 0.0], sfx: [['buzina', 0.25, 1.0], ['cabecas', 1.7, 0.8], ['pisca', 0, 0.25]] },
  { id: 'empurra', d: 4.6, mus: ['acao', 0.75], sfx: [['motor_grande', 0, 0.9], ['metal', 0.9, 0.8], ['metal', 1.8, 0.6], ['metal', 2.6, 0.7], ['melancias_pulam', 0.5, 0.5], ['freio_ar', 3.9, 0.9]] },
  { id: 'mari', L: ['m01'], pre: 1.3, post: 0.4, mus: ['tensao', 0.35], sfx: [['vidro_desce', 0.15, 0.7], ['px', 'm01-0.25', 0.6], ['diesel', 0, 0.45], ['px', 'm01+0.05', 0.5]] },
  { id: 'isopor', L: ['t01', 'm02'], pre: 0.35, gap: 0.7, post: 0.9, mus: ['tensao', 0.3], sfx: [['diesel', 0, 0.45], ['zumbi', 'm02+0.3', 0.5]] },
  // 2 — TÍTULO
  { id: 'titulo', d: 4.8, mus: ['bat', 0.75], sfx: [['titulo', 0.1, 0.9], ['buzina', 0.05, 0.35]] },
  // 3 — A CABINE
  { id: 'cabine1', L: ['b01', 't02', 'b02'], pre: 0.9, gap: [0.35, 0.3], post: 0.7, mus: ['estrada', 0.3], sfx: [['diesel', 0, 0.5], ['bolsa', 0.3, 0.6], ['esguicho', 'b01-1.0', 0.6]] },
  { id: 'live', L: ['k01', 'm03'], pre: 0.35, gap: 0.6, post: 0.7, mus: ['estrada', 0.3], sfx: [['diesel', 0, 0.5], ['live_on', 0.1, 0.5]] },
  { id: 'jaula', L: ['n01'], pre: 0.7, post: 1.0, mus: ['triste', 0.6], sfx: [['diesel', 0, 0.35], ['vidro_bate', 1.2, 0.6], ['vidro_bate', 3.4, 0.5], ['vidro_bate', 6.4, 0.55], ['zumbi_baixo', 2.0, 0.4]] },
  { id: 'radio', L: ['ti01', 'm04'], pre: 0.8, gap: 0.45, post: 0.6, mus: ['estrada', 0.22], sfx: [['diesel', 0, 0.45], ['px', 0.5, 0.7], ['px', 'ti01+0.05', 0.5], ['px', 'm04+0.05', 0.4]] },
  { id: 'termo', L: ['h01', 't03', 'h02'], pre: 0.5, gap: [0.3, 0.35], post: 0.7, mus: ['tensao', 0.35], sfx: [['diesel', 0, 0.4]] },
  { id: 'gelo', L: ['m05', 'ti02'], pre: 0.35, gap: 0.55, post: 0.9, mus: ['estrada', 0.35], sfx: [['diesel', 0, 0.45], ['px', 'm05-0.2', 0.5], ['px', 'ti02-0.2', 0.55]] },
  // 4 — O GELO DO TIÃO (pedágio, km 44)
  { id: 'pedagio', d: 4.6, mus: ['estrada', 0.45], sfx: [['freio_ar', 2.4, 0.9], ['motor_frio', 0, 0.45], ['diesel', 0, 0.45], ['grilos', 0, 0.3]] },
  { id: 'tiao1', L: ['ti03', 't04', 'ti04'], pre: 1.5, gap: [0.3, 0.3], post: 0.6, mus: ['estrada', 0.3], sfx: [['porta_bau', 0.3, 0.9], ['vapor', 0.5, 0.5], ['motor_frio', 0, 0.55], ['gelo_saco', 'ti03+0.2', 0.7]] },
  { id: 'gelo2', L: ['h03', 'ti05'], pre: 0.6, gap: 0.45, post: 0.7, mus: ['triste', 0.35], sfx: [['motor_frio', 0, 0.55], ['gelo_saco', 0.6, 0.6], ['gelo_saco', 'ti05+0.2', 0.6], ['gelo_cai', 3.0, 0.5]] },
  { id: 'van', d: 5.0, mus: ['tensao', 0.55], sfx: [['motor_frio', 0, 0.7], ['macaneta', 1.0, 0.8], ['macaneta', 1.6, 0.8], ['porta_van', 2.3, 1.0], ['zumbi', 2.6, 0.8], ['zumbi', 3.3, 0.7]] },
  { id: 'sobe', L: ['m06'], pre: 0.2, post: 0.6, mus: ['acao', 0.8], sfx: [['passos_corre', 0, 0.6], ['zumbi', 0.6, 0.7]] },
  { id: 'ataque', d: 6.6, mus: ['acao', 0.85], sfx: [['mordida', 1.3, 0.9], ['grito', 1.4, 0.55], ['mordida', 2.1, 0.8], ['gelo_cai', 2.5, 0.9], ['mordida', 3.0, 0.7], ['zumbi', 1.0, 0.9], ['zumbi', 3.4, 0.8], ['porta', 5.3, 1.0], ['clique', 5.7, 0.8]] },
  { id: 'radio2', L: ['ti06', 'm07', 'ti07'], pre: 1.1, gap: [0.5, 0.6], post: 0.4, mus: ['triste', 0.5], sfx: [['px', 0.6, 0.8], ['px', 'm07+0.05', 0.5], ['vidro_bate', 'ti07+0.6', 0.4]] },
  { id: 'helena', L: ['h04'], pre: 0.35, post: 0.7, mus: ['triste', 0.55] },
  { id: 'adeus', L: ['m08', 'ti08', 'ti09'], pre: 0.35, gap: [0.45, 1.0], post: 0.6, mus: ['triste', 0.7], sfx: [['px', 'ti09+0.15', 0.9]] },
  { id: 'fone', d: 4.2, mus: ['triste', 0.45], sfx: [['chiado', 0.0, 0.45], ['pingo', 0.9, 0.7], ['pingo', 2.1, 0.6], ['pingo', 3.3, 0.6]] },
  { id: 'cancela', d: 3.4, mus: ['acao', 0.6], sfx: [['marcha', 0.25, 0.8], ['motor_grande', 0.6, 0.9], ['metal', 2.0, 1.0], ['madeira', 2.05, 0.8]] },
  { id: 'k02', L: ['k02'], pre: 0.6, post: 1.4, mus: ['triste', 0.55], sfx: [['diesel', 0, 0.4]] },
  // 5 — A SERRA
  { id: 'serra1', d: 5.0, mus: ['tensao', 0.5], sfx: [['motor_esforco', 0, 0.8], ['grilos', 0, 0.25], ['vapor', 3.2, 0.5]] },
  { id: 'ferve', L: ['m09', 'z01', 'm10', 'z02'], pre: 0.4, gap: [0.35, 0.3, 0.3], post: 0.6, mus: ['tensao', 0.3], sfx: [['motor_esforco', 0, 0.55], ['vapor', 0.2, 0.6], ['alarme', 0.3, 0.35]] },
  { id: 'suco', L: ['b03', 't05'], pre: 1.4, gap: 0.3, post: 0.7, mus: ['marchinha', 0.4], sfx: [['splat', 0.4, 0.9], ['splat', 1.0, 0.8], ['suco', 0.8, 0.7], ['vapor', 'fim-1.2', 0.5], ['motor_esforco', 0, 0.45]] },
  { id: 'horda', d: 4.2, mus: ['acao', 0.75], sfx: [['zumbi', 0.4, 0.9], ['passos_corre', 0, 0.7], ['zumbi', 2.0, 0.8], ['motor_esforco', 0, 0.5]] },
  { id: 'segura', L: ['m11'], pre: 0.3, post: 0.3, mus: ['acao', 0.85], sfx: [['alavanca', 'm11+0.1', 1.0]] },
  { id: 'avalanche', d: 6.2, mus: ['acao', 0.9], sfx: [['tampa', 0.0, 1.0], ['avalanche', 0.3, 1.0], ['splat', 1.4, 0.8], ['splat', 1.9, 0.8], ['splat', 2.5, 0.9], ['splat', 3.2, 0.7], ['boliche', 2.2, 0.8], ['zumbi', 1.8, 0.6]] },
  { id: 'k03', L: ['k03'], pre: 0.2, post: 0.9, mus: ['marchinha', 0.55], sfx: [['avalanche', 0, 0.4]] },
  { id: 'cruz', d: 5.2, mus: ['viola', 0.75], sfx: [['diesel', 0, 0.3], ['grilos', 0, 0.35], ['farol', 2.3, 0.6], ['farol', 2.9, 0.6]] },
  { id: 'pai', L: ['m12', 'm13', 'm14'], pre: 0.6, gap: [0.8, 1.3], post: 2.4, mus: ['viola', 0.75], sfx: [['diesel', 0, 0.25]] },
  // 6 — POSTO RAINHA DA SERRA (km 110)
  { id: 'posto', d: 5.2, mus: ['estrada', 0.4], sfx: [['gerador', 0, 0.5], ['pneus', 1.2, 0.8], ['freio_ar', 3.8, 0.8], ['grilos', 0, 0.3]] },
  { id: 'brinde', L: ['c01'], pre: 3.2, post: 1.8, mus: ['nada', 0], sfx: [['gerador', 0, 0.25], ['chapa', 0, 0.35], ['copos', 'c01+0.3', 0.5]] },
  { id: 'milhao', L: ['k04'], pre: 0.6, post: 0.6, mus: ['estrada', 0.25], sfx: [['notificacao', 0.4, 0.7], ['plim2', 1.4, 0.4]] },
  { id: 'tv', L: ['h05', 't06'], pre: 0.6, gap: 0.45, post: 0.7, mus: ['estrada', 0.25], sfx: [['tv', 0, 0.35], ['chapa', 0, 0.25]] },
  { id: 'farinha', L: ['z03', 'z04'], pre: 0.7, gap: 0.9, post: 0.6, mus: ['estrada', 0.3], sfx: [['chapa', 0, 0.55], ['espatula', 0.4, 0.6], ['vidrinho', 'z04-0.4', 0.7]] },
  { id: 'anil', d: 5.6, mus: ['triste', 0.45], sfx: [['ronco', 1.2, 0.3], ['chapa', 0, 0.2]] },
  { id: 'segredo', L: ['k05', 'z05', 'z06', 'k06'], pre: 0.9, gap: [0.3, 0.4, 1.3], post: 1.0, mus: ['triste', 0.6], sfx: [['freezer', 0, 0.4]] },
  // 7 — O PRODUTO (Resende)
  { id: 'valdo', L: ['v01', 'v02'], pre: 4.2, gap: 1.3, post: 1.3, mus: ['eletro', 0.8], sfx: [['zoom', 'v01-0.6', 0.6], ['relogio', 1.0, 0.4]] },
  { id: 'fim', L: ['n02'], pre: 0.6, post: 4.2, mus: ['bat', 0.7], sfx: [['titulo', 0.0, 0.7], ['buzina', 'fim-1.6', 0.4]] },
];

// ---------- calcula tempos absolutos ----------
export const SHOTS = []; export const LINES = [];
let t = 0;
for (const s of SEQ) {
  const sh = { ...s, t0: t, lines: [] };
  if (s.L) { let c = s.pre ?? 0.3; s.L.forEach((id, i) => { if (i) c += (Array.isArray(s.gap) ? s.gap[i - 1] : s.gap ?? 0.4); const ln = { id, t0: t + c, t1: t + c + DUR[id], txt: TXT[id], quem: QUEM[id], shot: s.id }; sh.lines.push(ln); LINES.push(ln); c += DUR[id]; }); sh.d = c + (s.post ?? 0.4); }
  sh.t1 = t + sh.d; t = sh.t1; SHOTS.push(sh);
}
export const TOTAL_S = t; export const TOTAL = Math.ceil(t * FPS);
export const shotAt = (tt) => { let lo = 0, hi = SHOTS.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SHOTS[m].t0 <= tt) lo = m; else hi = m - 1; } return SHOTS[lo]; };
export const resolve = (at, sh) => { if (typeof at === 'number') return sh.t0 + at; const m = /^(\w+)([+-][\d.]+)?$/.exec(at); const off = m[2] ? +m[2] : 0;
  if (m[1] === 'fim') return sh.t1 + off; const ln = sh.lines.find((l) => l.id === m[1]); return (off < 0 || !m[2] ? ln.t0 : ln.t1) + off; };
