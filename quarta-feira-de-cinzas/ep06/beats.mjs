// Ep. 6 "Aparecida" — linha do tempo: planos, falas, SFX e música (lida pelo story.js e pelo montar_ep06.py)
import { DUR, TXT, QUEM } from './dados.mjs';
export const FPS = 30;
// cada plano: id, d (duração fixa) ou L (falas em sequência) com pre/gap/post; sfx: [nome, em, ganho]; mus: [faixa, ganho]
// "em" pode ser número (s desde o início do plano) ou 'b01+0.5' / 'b01-0.3' / 'fim-1'
export const SEQ = [
  // 1 — 09:12 (cabine da Saudade, Dutra, 05h52)
  { id: 'abre', d: 7.0, mus: ['amanhecer', 0.45], sfx: [['diesel', 0, 0.5], ['passaros', 0.3, 0.35], ['vento', 0, 0.3]] },
  { id: 'relogio', d: 4.2, mus: ['amanhecer', 0.3], sfx: [['diesel', 0, 0.3], ['tique', 0, 0.7], ['respira', 0.8, 0.5]] },
  { id: 'capacete', L: ['b01', 'b02'], pre: 2.6, gap: 0.9, post: 1.0, mus: ['amanhecer', 0.35], sfx: [['diesel', 0, 0.35], ['tique', 0, 0.25], ['velcro', 0.6, 0.6], ['capacete_pega', 1.7, 0.6]] },
  { id: 'frigideira', d: 4.0, mus: ['triste', 0.4], sfx: [['diesel', 0, 0.35], ['tique', 0, 0.2]] },
  // 2 — TÍTULO
  { id: 'titulo', d: 4.4, mus: ['tensao', 0.7], sfx: [['titulo', 0.0, 0.9]] },
  // 3 — UMA GOTA
  { id: 'tubo', L: ['h01', 'b03', 't01', 't02'], pre: 0.7, gap: [0.5, 0.6, 0.8], post: 0.6, mus: ['triste', 0.35], sfx: [['diesel', 0, 0.3], ['tique', 0, 0.2]] },
  { id: 'ideia', L: ['h02'], pre: 0.3, post: 0.4, mus: ['tensao', 0.35], sfx: [['diesel', 0, 0.3], ['tique', 0, 0.25]] },
  { id: 'gota', d: 6.4, mus: ['nada', 0], sfx: [['garrafa_abre', 0.2, 0.7], ['respira', 0.8, 0.4], ['gota', 2.6, 1.0], ['ploc', 3.25, 0.8], ['chacoalha', 4.3, 0.7]] },
  { id: 'borrifador', L: ['k01', 'h03'], pre: 1.1, gap: 2.6, post: 0.9, mus: ['nada', 0], sfx: [['diesel', 0, 0.25], ['despeja', 'k01+0.3', 0.6], ['gole', 'k01+1.4', 0.6], ['spray', 'h03-0.5', 0.9], ['spray', 'h03-0.25', 0.9], ['grito_b', 'h03-0.15', 0.4]] },
  { id: 'contagem', d: 9.0, mus: ['nada', 0], sfx: [['diesel', 0, 0.15], ['coracao', 0, 0.8], ['bip', 0.6, 0.8], ['bip', 1.6, 0.8], ['bip', 2.6, 0.8], ['bip_longo', 3.6, 1.0], ['rosnado', 4.2, 0.9], ['freio', 4.5, 0.8], ['corda', 4.7, 0.7], ['respira', 6.6, 0.5]] },
  { id: 'melancia', L: ['b04'], pre: 0.7, post: 1.6, mus: ['nada', 0], sfx: [['diesel', 0, 0.2], ['risada', 'b04+0.3', 0.7], ['choro_riso', 'b04+0.6', 0.5]] },
  { id: 'ainda', L: ['h04', 'n01'], pre: 0.3, gap: 0.5, post: 1.4, mus: ['esperanca', 0.5], sfx: [['diesel', 0, 0.2], ['carimbo', 'n01+0.0', 0.9], ['ding', 'fim-1.0', 0.7]] },
  { id: 'multiplicar', L: ['t03', 'h05'], pre: 0.3, gap: 0.5, post: 0.8, mus: ['esperanca', 0.35], sfx: [['diesel', 0, 0.25]] },
  // 4 — A CASA DA MÃE (Santuário, 07h30)
  { id: 'basilica', d: 7.6, mus: ['santuario', 0.65], sfx: [['diesel', 0, 0.4], ['sinos_longe', 1.2, 0.5], ['multidao', 0, 0.5], ['passaros', 0, 0.3]] },
  { id: 'portao', L: ['s01', 't04', 's02', 'b05', 's03'], pre: 1.0, gap: [1.4, 0.4, 0.4, 0.6], post: 0.6, mus: ['santuario', 0.3], sfx: [['multidao', 0, 0.4], ['megafone', 0.1, 0.5], ['caneta', 's03+0.1', 0.6]] },
  { id: 'vozefa', L: ['k02', 's04'], pre: 0.4, gap: 0.7, post: 2.2, mus: ['sanfona', 0.4], sfx: [['multidao', 0, 0.3]] },
  { id: 'iodo', L: ['h06', 'h07', 'k03'], pre: 3.2, gap: [0.9, 0.6], post: 0.8, mus: ['tensao', 0.35], sfx: [['multidao', 0, 0.2], ['tritura', 0.4, 0.7], ['tritura', 1.0, 0.7], ['gota', 2.0, 0.6], ['chiado', 2.3, 0.5]] },
  { id: 'velas', L: ['k04', 't05', 't06'], pre: 2.8, gap: [0.8, 0.8], post: 2.8, mus: ['triste', 0.45], sfx: [['passos_corre', 0, 0.6], ['soco_parede', 1.9, 0.9], ['soco_parede', 2.4, 0.8], ['velas', 0, 0.4]] },
  // 5 — A NUVEM (11h00, 39 °C)
  { id: 'calor', d: 7.0, mus: ['acao', 0.7], sfx: [['horda', 0, 0.8], ['gritos', 0.6, 0.7], ['passos_corre', 0.4, 0.6], ['onibus_tomba', 2.4, 1.0], ['vidro_quebra', 2.6, 0.6], ['gritos_z', 3.0, 0.7]] },
  { id: 'plano', L: ['h08', 'b06', 'h09', 't07', 's05'], pre: 0.5, gap: [0.4, 0.4, 0.3, 0.5], post: 0.7, mus: ['acao', 0.4], sfx: [['horda', 0, 0.5], ['gritos', 0, 0.3], ['ziper', 'b06-0.4', 0.6]] },
  { id: 'sinos', d: 6.6, mus: ['acao', 0.35], sfx: [['sino', 0.2, 1.0], ['sino', 1.5, 1.0], ['sino', 2.8, 1.0], ['sino', 4.1, 0.9], ['sino', 5.4, 0.8], ['horda', 0, 0.7], ['passos_z', 2.0, 0.7]] },
  { id: 'passarela', L: ['b07'], pre: 4.4, post: 3.2, mus: ['sanfona_maior', 0.75], sfx: [['passos_metal', 0.2, 0.7], ['sino', 0.6, 0.5], ['sino', 2.2, 0.45], ['esguicho', 'b07-1.4', 1.0], ['nevoa', 'b07-1.0', 0.8], ['horda', 0, 0.5]] },
  { id: 'domino', d: 6.4, mus: ['sanfona_maior', 0.6], sfx: [['nevoa', 0, 0.6], ['cai', 1.0, 0.6], ['cai', 1.6, 0.6], ['cai', 2.1, 0.6], ['cai', 2.6, 0.6], ['cai', 3.1, 0.5], ['cai', 3.5, 0.5]] },
  { id: 'silencio', d: 6.0, mus: ['nada', 0], sfx: [['vento', 0, 0.35], ['passaros', 1.0, 0.4], ['tosse', 3.2, 0.5], ['gemido', 4.4, 0.4]] },
  { id: 'pirata', L: ['p01'], pre: 1.4, post: 1.8, mus: ['esperanca', 0.35], sfx: [['vento', 0, 0.3], ['risada', 'fim-1.2', 0.4]] },
  // 6 — ELE LEU
  { id: 'reencontro', d: 7.0, mus: ['esperanca', 0.6], sfx: [['multidao', 0, 0.3], ['mae', 0.8, 0.5]] },
  { id: 'live', L: ['k05', 'k06'], pre: 2.4, gap: 1.0, post: 1.2, mus: ['esperanca', 0.45], sfx: [['live_on', 0.3, 0.7], ['notif', 1.2, 0.4], ['notif', 1.8, 0.4], ['notif', 'k06-0.4', 0.5], ['notif', 'k06+1.0', 0.5], ['notif', 'k06+2.2', 0.5]] },
  { id: 'telefone', L: ['j01', 'h10', 'j02'], pre: 2.6, gap: [0.6, 1.3], post: 0.3, mus: ['nada', 0], sfx: [['chamando', 0.2, 0.6], ['chamando', 1.4, 0.6], ['atende', 2.4, 0.6]] },
  { id: 'chora', L: ['h11'], pre: 1.8, post: 1.4, mus: ['coracao_mus', 0.55], sfx: [['soluco', 0.4, 0.5]] },
  { id: 'vela', d: 7.2, mus: ['sanfona', 0.55], sfx: [['fosforo', 1.2, 0.8], ['velas', 0, 0.4]] },
  // 7 — UM MILHÃO NO PIX
  { id: 'heli', L: ['v01'], pre: 3.4, post: 0.8, mus: ['valdo', 0.6], sfx: [['rotor_dentro', 0, 0.7], ['zoom', 2.0, 0.6]] },
  { id: 'pix', L: ['v02', 'v03'], pre: 1.2, gap: 0.9, post: 1.0, mus: ['valdo', 0.75], sfx: [['rotor_dentro', 0, 0.45], ['grava', 0.4, 0.6], ['pix', 'v02+0.1', 0.7]] },
  { id: 'comboio', d: 6.2, mus: ['valdo', 0.8], sfx: [['rotor', 0, 0.8], ['motores', 0, 0.8], ['buzina', 3.0, 0.4]] },
  { id: 'rotor', d: 4.4, mus: ['tensao', 0.5], sfx: [['rotor_longe', 0, 0.8], ['multidao', 0, 0.3]] },
  { id: 'fim', L: ['n02'], pre: 2.2, post: 5.4, mus: ['tensao', 0.55], sfx: [['rotor_longe', 0, 0.4], ['titulo', 'n02+0.2', 0.6]] },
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
