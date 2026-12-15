// Ep. 2 "Entrega Expressa" — linha do tempo: planos, falas, SFX e música (lida pelo story.js e pelo montar_ep02.py)
import { DUR, TXT, QUEM } from './dados.mjs';
export const FPS = 30;
// cada plano: id, d (duração fixa) ou L (falas em sequência) com pre/gap/post; sfx: [nome, em, ganho]; mus: [faixa, ganho]
// "em" pode ser número (s desde o início do plano) ou 'k01+0.5' / 'k01-0.3' / 'fim-1'
export const SEQ = [
  // 1 — A LIVE (sério)
  { id: 'abre', d: 5.4, mus: ['triste', 0.0], sfx: [['vento', 0, 0.5], ['heli', 0.2, 0.55], ['batucada_longe', 0, 0.25]] },
  { id: 'live1', L: ['k01'], pre: 1.3, post: 0.6, mus: ['triste', 0.55], sfx: [['live_on', 0.3, 0.6]] },
  { id: 'ligacao', d: 4.6, mus: ['triste', 0.45], sfx: [['toque', 0.15, 0.5], ['chamada', 0.4, 0.6], ['chamada', 1.9, 0.6], ['caixa', 3.3, 0.6]] },
  { id: 'live2', L: ['k02'], pre: 0.4, post: 0.9, mus: ['triste', 0.6] },
  { id: 'live3', L: ['k03'], pre: 0.4, post: 0.9, mus: ['triste', 0.6], sfx: [['vento', 0.5, 0.5]] },
  { id: 'cidade', L: ['n01'], pre: 0.6, post: 1.2, mus: ['triste', 0.8], sfx: [['heli', 0, 0.45], ['zumbi', 4.0, 0.5], ['batucada_longe', 4.5, 0.4]] },
  // 2 — TÍTULO
  { id: 'titulo', d: 5.2, mus: ['bat', 0.75], sfx: [['titulo', 0.1, 0.9]] },
  // 3 — O GRUPO
  { id: 'giz', L: ['b01'], pre: 1.1, post: 0.4, mus: ['tensao', 0.35], sfx: [['giz', 0.2, 0.7], ['giz', 2.6, 0.6]] },
  { id: 'app', L: ['t01'], pre: 0.3, post: 0.2, mus: ['tensao', 0.35] },
  { id: 'appnao', d: 3.3, mus: ['tensao', 0.35], sfx: [['toque', 1.4, 0.8], ['plim2', 1.6, 0.5]] },
  { id: 'porta', d: 2.8, mus: ['tensao', 0.3], sfx: [['porta', 0.25, 1.0], ['passos', 0.6, 0.6]] },
  { id: 'kchega', L: ['k04'], pre: 0.1, post: 0.4, mus: ['tensao', 0.3], sfx: [['passos', 0, 0.5]] },
  { id: 'discussao', L: ['h01', 'k05', 'z01', 'h02', 'k06'], pre: 0.3, gap: 0.4, post: 0.9, mus: ['triste', 0.45] },
  { id: 'saida', d: 3.6, mus: ['bat', 0.5], sfx: [['passos', 0, 0.4], ['heli', 0, 0.4]] },
  // 4 — 41 GRAUS
  { id: 'av41', d: 4.4, mus: ['tensao', 0.55], sfx: [['zumbi', 0.5, 0.6], ['calor', 0, 0.5]] },
  { id: 'calor', L: ['h03', 'b02'], pre: 0.3, gap: 0.5, post: 0.5, mus: ['tensao', 0.5], sfx: [['zumbi', 1.0, 0.4]] },
  { id: 'plim', d: 3.4, mus: ['tensao', 0.0], sfx: [['notificacao', 0.25, 1.0], ['cabecas', 0.75, 0.9]] },
  { id: 'desculpa', L: ['t02'], pre: 0.1, post: 0.2, mus: ['tensao', 0.0], sfx: [['zumbi', 'fim-1.0', 0.8]] },
  { id: 'corre', L: ['b03'], pre: 0.0, post: 0.4, mus: ['acao', 0.85], sfx: [['grito', 0.6, 0.6], ['passos_corre', 0, 0.8]] },
  { id: 'fuga', d: 3.2, mus: ['acao', 0.85], sfx: [['passos_corre', 0, 0.8], ['zumbi', 0.2, 0.7], ['whoosh', 1.4, 0.7]] },
  { id: 'frigideira', L: ['z02'], pre: 0.4, post: 1.3, mus: ['acao', 0.8], sfx: [['pa', 'z02+0.1', 1.0], ['whoosh', 'z02-0.3', 0.6]] },
  { id: 'onibus', d: 2.6, mus: ['acao', 0.8], sfx: [['whoosh', 0.25, 0.6], ['derrapa', 0.35, 0.8], ['grito', 0.4, 0.35], ['pa', 1.3, 0.45], ['passos_corre', 0, 0.6]] },
  { id: 'regra2', L: ['t03'], pre: 0.2, post: 0.3, mus: ['acao', 0.6], sfx: [['passos_corre', 0, 0.5]] },
  // 5 — OLHA O OVO
  { id: 'ovo1', d: 3.6, mus: ['acao', 0.6], sfx: [['botao', 1.0, 0.8], ['freio', 2.3, 0.8]] },
  { id: 'ovo2', L: ['o01'], pre: 0.2, post: 1.4, mus: ['marchinha', 0.75], sfx: [['ovos', 1.5, 0.8], ['ovos', 4.2, 0.7], ['zumbi', 2.0, 0.8], ['passos_corre', 1.0, 0.6]] },
  { id: 'promo', L: ['z03', 'b04'], pre: 0.4, gap: 1.2, post: 0.9, mus: ['marchinha', 0.35], sfx: [['whoosh', 'b04-0.8', 0.5], ['splat', 'b04-0.3', 0.9]] },
  // 6 — O QUARTEL (sério)
  { id: 'quartel', d: 4.4, mus: ['triste', 0.35], sfx: [['portao', 0.8, 0.8], ['grilos', 0, 0.4]] },
  { id: 'luzes', d: 3.2, mus: ['triste', 0.35], sfx: [['lampada', 0.3, 0.6], ['lampada', 0.9, 0.5], ['lampada', 1.4, 0.6]] },
  { id: 'capacetes', L: ['b05'], pre: 1.1, post: 1.0, mus: ['triste', 0.6] },
  { id: 'jussara', d: 4.4, mus: ['triste', 0.3], sfx: [['armario', 0.4, 0.8], ['zumbi_baixo', 1.6, 0.6], ['passos', 1.2, 0.25]] },
  { id: 'turno', L: ['b06'], pre: 0.4, post: 0.9, mus: ['triste', 0.6] },
  { id: 'tranca', d: 4.2, mus: ['triste', 0.6], sfx: [['porta_vidro', 2.6, 0.8], ['clique', 3.15, 0.7], ['armario', 3.45, 0.35], ['passos', 0, 0.3]] },
  { id: 'volto', L: ['b07'], pre: 0.4, post: 1.6, mus: ['triste', 0.75] },
  // 7 — SIRENE (comédia)
  { id: 'cinto', L: ['b08', 'z04', 'b09'], pre: 0.8, gap: 0.35, post: 0.5, mus: ['bat', 0.3], sfx: [['portao', 0, 0.4], ['motor', 0, 0.5], ['cinto', 'b08+0.4', 0.7], ['cinto', 'b09+0.1', 0.8]] },
  { id: 'sirene', d: 2.0, mus: ['bat', 0.0], sfx: [['clique', 0.3, 0.8], ['sirene', 0.45, 0.9], ['motor', 0, 0.4]] },
  { id: 'nao', L: ['t04'], pre: 0.0, post: 1.0, mus: ['bat', 0.0], sfx: [['zumbi', 0.9, 1.0], ['cabecas', 2.1, 0.8], ['motor', 0, 0.4]] },
  { id: 'habito', L: ['b10'], pre: 0.7, post: 1.0, mus: ['bat', 0.0], sfx: [['motor', 0, 0.4]] },
  // 8 — A BAIANA (coração)
  { id: 'trevo', d: 5.4, mus: ['radio', 0.75], sfx: [['motor', 0, 0.3], ['freio', 1.8, 0.3], ['grilos', 0, 0.3]] },
  { id: 'mae', L: ['k07'], pre: 1.7, post: 1.4, mus: ['radio', 0.45] },
  { id: 'helena', L: ['h04'], pre: 0.3, post: 0.7, mus: ['triste', 0.6] },
  { id: 'promessa', L: ['t05', 'k08'], pre: 0.3, gap: 0.7, post: 0.9, mus: ['triste', 0.7] },
  { id: 'silencio', L: ['n02'], pre: 0.7, post: 1.8, mus: ['triste', 0.85] },
  // 9 — A BUZINA
  { id: 'km20', L: ['b11'], pre: 1.7, post: 0.7, mus: ['tensao', 0.3], sfx: [['grilos', 0, 0.4], ['zumbi_baixo', 0.5, 0.4]] },
  { id: 'buzina', d: 4.4, mus: ['tensao', 0.0], sfx: [['buzina', 0.2, 1.0], ['cabecas', 1.6, 0.9]] },
  { id: 'convite', L: ['t06'], pre: 0.2, post: 0.8, mus: ['tensao', 0.5], sfx: [['zumbi', 0.6, 0.8]] },
  { id: 'saudade', d: 3.8, mus: ['acao', 0.8], sfx: [['motor_grande', 0, 0.8], ['titulo', 2.6, 0.6]] },
  { id: 'fim', L: ['n03'], pre: 0.6, post: 4.2, mus: ['bat', 0.7], sfx: [['titulo', 0.0, 0.7]] },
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
