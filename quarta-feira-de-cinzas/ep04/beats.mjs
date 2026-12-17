// Ep. 4 "Zona Segura VIP" — linha do tempo: planos, falas, SFX e música (lida pelo story.js e pelo montar_ep04.py)
import { DUR, TXT, QUEM } from './dados.mjs';
export const FPS = 30;
// cada plano: id, d (duração fixa) ou L (falas em sequência) com pre/gap/post; sfx: [nome, em, ganho]; mus: [faixa, ganho]
// "em" pode ser número (s desde o início do plano) ou 'v01+0.5' / 'v01-0.3' / 'fim-1'
// o jingle do Valdo não é fala (toca nas caixas de som): entra como efeito 'jingle'
export const SEQ = [
  // 1 — O ANÚNCIO (Dutra, entrada de Resende, km 138, 00h50)
  { id: 'abre', d: 6.4, mus: ['tensao', 0.35], sfx: [['grilos', 0, 0.35], ['diesel', 0, 0.45], ['led', 3.1, 0.8], ['px', 4.6, 0.6]] },
  { id: 'painel', L: ['v01'], pre: 0.7, post: 0.5, mus: ['brega', 0.32], sfx: [['diesel', 0, 0.4], ['px', 'v01-0.2', 0.6], ['px', 'v01+0.05', 0.5]] },
  { id: 'mari', L: ['m01', 'm02'], pre: 0.35, gap: 0.55, post: 0.4, mus: ['estrada', 0.25], sfx: [['diesel', 0, 0.45], ['alarme', 'm02-0.4', 0.25]] },
  { id: 'kaique', L: ['k01'], pre: 1.2, post: 1.1, mus: ['triste', 0.45], sfx: [['diesel', 0, 0.35]] },
  // 2 — TÍTULO
  { id: 'titulo', d: 4.8, mus: ['bat', 0.75], sfx: [['titulo', 0.1, 0.9], ['helice', 0, 0.25]] },
  // 3 — HERÓI NÃO PAGA (Shopping Resende, km 140)
  { id: 'chegada', d: 6.2, mus: ['tensao', 0.4], sfx: [['holofote', 0.3, 0.6], ['carrinhos', 1.6, 0.8], ['freio_ar', 4.6, 0.8], ['diesel', 0, 0.5], ['helice', 0, 0.18]] },
  { id: 'brutus', L: ['br01', 'b01'], pre: 1.2, gap: 0.6, post: 0.6, mus: ['tensao', 0.3], sfx: [['passos', 0.2, 0.5], ['maquininha', 'br01-0.4', 0.6]] },
  { id: 'escada', L: ['v02'], pre: 2.8, post: 0.5, mus: ['brega', 0.7], sfx: [['porta_vidro', 0.1, 0.9], ['escada', 0.4, 0.5], ['ar_cond', 0, 0.3]] },
  { id: 'helena1', L: ['h01', 'v03'], pre: 0.35, gap: 0.45, post: 0.5, mus: ['brega', 0.35], sfx: [['ar_cond', 0, 0.3]] },
  { id: 'tour', L: ['v04', 'h02', 'v05'], pre: 2.4, gap: [0.6, 0.35], post: 0.6, mus: ['muzak', 0.5], sfx: [['ar_cond', 0, 0.3], ['spray', 'v04+0.05', 0.8], ['fungada', 'h02-0.5', 0.6]] },
  { id: 'vidro', L: ['k02', 'v06'], pre: 1.7, gap: 0.45, post: 0.6, mus: ['tensao', 0.3], sfx: [['ar_cond', 0, 0.3], ['vidro_bate', 0.3, 0.6], ['vidro_bate', 1.4, 0.5], ['zumbi_baixo', 0.6, 0.45], ['vidro_bate', 'v06+0.3', 0.5]] },
  { id: 'zefa1', L: ['z01', 't01', 'z02'], pre: 0.4, gap: [0.45, 0.35], post: 0.5, mus: ['muzak', 0.25], sfx: [['ar_cond', 0, 0.3]] },
  { id: 'bolso', d: 3.0, mus: ['tensao', 0.35], sfx: [['ar_cond', 0, 0.3], ['bolsa', 1.2, 0.6]] },
  // 4 — A OFERTA (escritório do Valdo, 01h40)
  { id: 'oferta', L: ['v07', 'h03', 'v08'], pre: 1.9, gap: [0.6, 0.5], post: 0.5, mus: ['brega', 0.28], sfx: [['relogio', 0.3, 0.35], ['ar_cond', 0, 0.2]] },
  { id: 'helena2', L: ['h04', 'h05'], pre: 0.6, gap: 1.0, post: 1.6, mus: ['triste', 0.45], sfx: [['cadeira', 0.2, 0.6], ['passos', 'h05+0.4', 0.5], ['porta', 'fim-0.4', 0.6]] },
  { id: 'farmacia', d: 5.6, mus: ['violino', 0.5], sfx: [['ar_cond', 0, 0.25], ['caixa_balcao', 0.8, 0.6], ['maquininha', 3.0, 0.7], ['plim', 3.6, 0.5]] },
  { id: 'remedio', L: ['k03', 'z03', 'k04', 'z04', 'z05'], pre: 0.8, gap: [0.4, 0.45, 0.8, 0.8], post: 1.0, mus: ['violino', 0.65], sfx: [['ar_cond', 0, 0.2], ['caixa_balcao', 0.3, 0.4], ['comprimido', 'z04-0.6', 0.5]] },
  { id: 'mangueira', L: ['m03'], pre: 1.5, post: 0.7, mus: ['muzak', 0.35], sfx: [['ar_cond', 0, 0.25], ['borracha', 0.5, 0.6]] },
  { id: 'filha', L: ['t02', 'br02', 'br03'], pre: 1.8, gap: [0.45, 1.1], post: 0.9, mus: ['triste', 0.5], sfx: [['notificacao', 0.5, 0.5], ['grilos', 0, 0.2]] },
  { id: 'dormem', d: 5.0, mus: ['triste', 0.3], sfx: [['ar_cond', 0, 0.25], ['ronco', 1.0, 0.35], ['relogio', 0, 0.2]] },
  // 5 — A CURA DO VALDO (03h00 → 04h00)
  { id: 'mao', d: 6.4, mus: ['tensao', 0.4], sfx: [['ar_cond', 0, 0.2], ['ronco', 0, 0.3], ['isopor_sobe', 1.5, 0.5]] },
  { id: 'live', L: ['v09', 'v10'], pre: 3.2, gap: 1.8, post: 0.4, mus: ['brega', 0.65], sfx: [['fumaca', 0.2, 0.6], ['live_on', 0.3, 0.6], ['tampa_isopor', 'v10-1.4', 0.7], ['tensao_sting', 'v10-0.3', 0.5]] },
  { id: 'spray', d: 7.2, mus: ['acao', 0.8], sfx: [['porta_vidro', 0.4, 0.7], ['spray', 1.4, 0.9], ['zumbi', 2.3, 0.8], ['mordida', 3.1, 1.0], ['grito', 3.15, 0.7], ['splat', 3.3, 0.8], ['vidro_bate', 4.2, 0.7], ['porta_bate', 5.6, 1.0], ['zumbi', 4.4, 0.6]] },
  { id: 'corta', L: ['v11'], pre: 0.2, post: 0.7, mus: ['acao', 0.4], sfx: [['live_off', 'v11+0.2', 0.7], ['vidro_bate', 0.3, 0.5]] },
  { id: 'falsa', L: ['h06'], pre: 1.6, post: 0.9, mus: ['tensao', 0.4], sfx: [['passos_corre', 0, 0.6], ['vidro_bate', 0.6, 0.35]] },
  { id: 'olham', d: 3.2, mus: ['nada', 0], sfx: [['bolsa', 2.0, 0.6]] },
  { id: 'flash', d: 7.2, mus: ['triste', 0.5], sfx: [['flashback', 0, 0.8], ['vidrinho', 1.8, 0.6], ['torneira', 2.6, 0.5], ['vidrinho', 4.2, 0.6], ['gelo_saco', 5.8, 0.6], ['flashback', 'fim-0.5', 0.6]] },
  { id: 'farinha', L: ['t03', 'z06', 'h07', 't04'], pre: 0.35, gap: [0.35, 0.35, 0.4], post: 0.6, mus: ['marchinha', 0.35] },
  { id: 'dez', L: ['j01', 'h08'], pre: 0.9, gap: 1.6, post: 1.8, mus: ['triste', 0.6], sfx: [['coracao', 0, 0.5]] },
  // 6 — O SOM (palco do Valdo Summit)
  { id: 'palco', L: ['v12'], pre: 1.8, post: 0.4, mus: ['percussao', 0.5], sfx: [['passos', 0.3, 0.6], ['microfonia', 'v12+0.1', 0.5]] },
  { id: 'faders', d: 3.6, mus: ['nada', 0], sfx: [['fader', 0.3, 0.8], ['jingle', 1.0, 1.0], ['grave', 1.0, 0.9]] },
  { id: 'cabecas', d: 5.6, mus: ['nada', 0], sfx: [['jingle_eco', 0, 0.9], ['cabecas', 1.2, 0.9], ['horda', 1.6, 0.8]] },
  { id: 'heli', L: ['v13', 'vip01', 'v14'], pre: 0.4, gap: [0.45, 0.3], post: 0.7, mus: ['percussao', 0.55], sfx: [['jingle_eco', 0, 0.45], ['helice', 0.3, 0.4], ['passos_corre', 'v14+0.1', 0.6]] },
  { id: 'brutus2', d: 3.4, mus: ['triste', 0.45], sfx: [['jingle_eco', 0, 0.3], ['helice', 0, 0.45]] },
  { id: 'junto', L: ['t05', 'b02'], pre: 0.3, gap: 0.4, post: 0.4, mus: ['acao', 0.75], sfx: [['jingle_eco', 0, 0.3], ['mesa', 0.1, 0.6], ['horda', 0, 0.4]] },
  { id: 'saudade', L: ['m04', 'z07'], pre: 0.35, gap: 1.0, post: 1.2, mus: ['triste', 0.6], sfx: [['jingle_eco', 0, 0.25], ['vidro_bate', 0.4, 0.4], ['vidro_bate', 2.2, 0.4]] },
  // 7 — A PORTA
  { id: 'decola', d: 6.4, mus: ['percussao', 0.85], sfx: [['helice', 0, 1.0], ['jingle_eco', 0, 0.5], ['horda', 0.5, 0.9]] },
  { id: 'racha', d: 4.2, mus: ['percussao', 0.7], sfx: [['vidro_racha', 0.5, 0.9], ['vidro_racha', 2.1, 0.8], ['vidro_bate', 0.2, 0.8], ['vidro_bate', 1.3, 0.8], ['horda', 0, 0.6]] },
  { id: 'jonasZ', d: 4.6, mus: ['nada', 0], sfx: [['coracao', 0, 0.6], ['zumbi_baixo', 3.2, 0.7], ['vidro_racha', 1.2, 0.4]] },
  { id: 'kraack', d: 1.6, mus: ['nada', 0], sfx: [['vidro_quebra', 0.05, 1.0], ['impacto', 0.05, 0.9]] },
  { id: 'fim', L: ['n01'], pre: 1.3, post: 4.2, mus: ['bat', 0.7], sfx: [['titulo', 0.0, 0.7]] },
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
