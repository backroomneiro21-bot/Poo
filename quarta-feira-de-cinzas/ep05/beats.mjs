// Ep. 5 "Frigideira de Ferro" — linha do tempo: planos, falas, SFX e música (lida pelo story.js e pelo montar_ep05.py)
import { DUR, TXT, QUEM } from './dados.mjs';
export const FPS = 30;
// cada plano: id, d (duração fixa) ou L (falas em sequência) com pre/gap/post; sfx: [nome, em, ganho]; mus: [faixa, ganho]
// "em" pode ser número (s desde o início do plano) ou 'z01+0.5' / 'z01-0.3' / 'fim-1'
// os golpes da frigideira ('pa', 'pa2'…) caem no fim de cada ditado; a marchinha da caixinha de som é efeito ('marchinha_cx')
export const SEQ = [
  // 1 — BOM DIA (Corredor C, 05h00)
  { id: 'abre', d: 7.2, mus: ['tensao', 0.3], sfx: [['ambiente_shop', 0, 0.5], ['horda_longe', 0.5, 0.5], ['passaros', 0.2, 0.25]] },
  { id: 'lenco', d: 4.6, mus: ['tensao', 0.42], sfx: [['ambiente_shop', 0, 0.4], ['pano', 0.4, 0.8], ['pano', 1.5, 0.6], ['manga', 2.5, 0.6], ['gira', 3.5, 0.8]] },
  { id: 'bomdia', L: ['z01', 'z02'], pre: 1.6, gap: 0.8, post: 0.35, mus: ['tensao', 0.38], sfx: [['horda', 0, 0.6], ['zumbi_baixo', 0.9, 0.6], ['passos_z', 0, 0.5]] },
  { id: 'pa', d: 1.1, mus: ['nada', 0], sfx: [['pa', 0.08, 1.0], ['impacto', 0.08, 0.8]] },
  // 2 — TÍTULO
  { id: 'titulo', d: 4.6, mus: ['forro', 0.8], sfx: [['titulo', 0.0, 0.9]] },
  // 3 — QUARENTA MINUTOS ANTES (átrio, 04h20)
  { id: 'antes', d: 6.6, mus: ['acao', 0.55], sfx: [['alarme', 0, 0.45], ['gritos', 0.3, 0.7], ['horda', 0, 0.7], ['vidro_quebra', 0.9, 0.5], ['passos_corre', 1.2, 0.6]] },
  { id: 'quiosque', L: ['b01', 'm01', 'h01'], pre: 0.6, gap: [0.45, 0.4], post: 0.5, mus: ['tensao', 0.42], sfx: [['alarme', 0, 0.25], ['horda', 0, 0.45], ['zumbi_baixo', 2.2, 0.5]] },
  { id: 'praca', d: 4.2, mus: ['tensao', 0.5], sfx: [['alarme', 0, 0.25], ['horda', 0, 0.8], ['escada_parada', 0.2, 0.4], ['passos_z', 0.4, 0.7]] },
  { id: 'zefa', L: ['z03', 'k01', 'z04'], pre: 0.5, gap: [0.35, 0.35], post: 0.6, mus: ['triste', 0.42], sfx: [['horda_longe', 0, 0.45]] },
  { id: 'promete', L: ['t01', 'z05'], pre: 0.4, gap: 0.6, post: 2.2, mus: ['triste', 0.55], sfx: [['horda_longe', 0, 0.4], ['beijo', 'fim-1.5', 0.5]] },
  { id: 'separam', d: 4.4, mus: ['tensao', 0.55], sfx: [['passos_corre', 0.2, 0.7], ['horda', 1.0, 0.7], ['pano', 3.0, 0.5]] },
  // 4 — A FRIGIDEIRA (forró, um ditado por golpe)
  { id: 'luta1', L: ['z06'], pre: 1.1, post: 1.0, mus: ['forro', 0.75], sfx: [['horda', 0, 0.5], ['gira', 'z06-0.45', 0.7], ['pa', 'z06+0.0', 1.0], ['ossos', 'z06+0.05', 0.5], ['cai', 'z06+0.5', 0.6]] },
  { id: 'luta2', L: ['z07'], pre: 0.6, post: 0.9, mus: ['forro', 0.75], sfx: [['horda', 0, 0.45], ['rasteira', 2.9, 0.7], ['cai', 3.3, 0.9], ['pa2', 'z07+0.35', 0.9]] },
  { id: 'live1', L: ['k02'], pre: 0.7, post: 0.6, mus: ['forro', 0.55], sfx: [['passos_corre', 0, 0.6], ['carrinho', 1.2, 0.5], ['notif', 0.5, 0.4], ['notif', 2.4, 0.4], ['notif', 4.1, 0.4]] },
  { id: 'luta3', L: ['z08'], pre: 0.5, post: 1.2, mus: ['forro', 0.75], sfx: [['horda', 0, 0.45], ['pa3', 1.1, 0.8], ['pa3', 2.0, 0.8], ['pa3', 2.9, 0.85], ['pa', 'z08+0.05', 1.0], ['capacete', 'z08+0.1', 0.6], ['cai', 'z08+0.6', 0.7]] },
  { id: 'luta4', L: ['z09'], pre: 1.0, post: 0.9, mus: ['forro', 0.75], sfx: [['horda', 0, 0.45], ['corrente', 0.3, 0.5], ['pa2', 'z09+0.0', 1.0], ['corrente', 'z09+0.1', 0.7], ['cai', 'z09+0.45', 0.7]] },
  { id: 'luta5', L: ['z10'], pre: 1.2, post: 1.1, mus: ['forro', 0.75], sfx: [['horda', 0, 0.45], ['clique', 0.4, 0.6], ['flash_cam', 0.55, 0.6], ['pa', 'z10+0.05', 1.0], ['vara', 'z10+0.15', 0.6], ['cai', 'z10+0.55', 0.7]] },
  { id: 'live2', d: 4.4, mus: ['forro', 0.6], sfx: [['passos_corre', 0, 0.6], ['notif', 0.6, 0.5], ['notif', 1.5, 0.5], ['notif', 2.3, 0.5], ['notif', 3.1, 0.5], ['notif', 3.7, 0.5]] },
  { id: 'cansa', L: ['z11'], pre: 2.4, post: 1.6, mus: ['coracao_mus', 0.55], sfx: [['coracao', 0, 0.75], ['horda_longe', 0, 0.5], ['respira', 0.4, 0.6], ['vidro_bate', 1.0, 0.25]] },
  // 5 — O FRIGORÍFICO (doca de carga)
  { id: 'doca1', L: ['h02', 't02', 'b02'], pre: 2.2, gap: [0.35, 0.5], post: 0.5, mus: ['tensao', 0.45], sfx: [['frio', 0, 0.75], ['horda', 0, 0.55], ['passos_z', 0.3, 0.5]] },
  { id: 'caixinha', L: ['t03'], pre: 0.4, post: 1.8, mus: ['tensao', 0.3], sfx: [['frio', 0, 0.6], ['bluetooth', 'fim-1.1', 0.8], ['marchinha_cx', 'fim-0.6', 0.9]] },
  { id: 'joga', d: 5.6, mus: ['nada', 0], sfx: [['marchinha_cx', 0, 0.9], ['frio', 0, 0.5], ['arremesso', 0.5, 0.7], ['caixinha_cai', 1.25, 0.6], ['passos_z', 1.5, 0.8], ['zumbi_baixo', 2.0, 0.6]] },
  { id: 'congela', d: 6.2, mus: ['nada', 0], sfx: [['marchinha_bau', 0, 0.9], ['frio', 0, 0.9], ['gelo_estala', 1.6, 0.7], ['gelo_estala', 3.4, 0.7], ['gelo_estala', 4.6, 0.6]] },
  { id: 'fecha', L: ['b03'], pre: 1.0, post: 0.8, mus: ['nada', 0], sfx: [['marchinha_bau', 0, 0.5], ['porta_bau', 0.55, 1.0], ['trava', 0.95, 0.8], ['frio', 0, 0.5]] },
  { id: 'bom', L: ['m02'], pre: 2.4, post: 0.6, mus: ['heroi', 0.6], sfx: [['re_bip', 0, 0.6], ['diesel', 0, 0.7], ['bom', 1.6, 1.0], ['freio_ar', 1.75, 0.8]] },
  { id: 'cade', L: ['t04'], pre: 0.7, post: 1.0, mus: ['nada', 0], sfx: [['diesel', 0, 0.35], ['frio', 0, 0.3]] },
  { id: 'vidro', L: ['k03'], pre: 0.5, post: 0.7, mus: ['acao', 0.6], sfx: [['diesel', 0, 0.3], ['horda', 0.5, 0.7], ['passos_corre', 0.3, 0.5]] },
  { id: 'corre', d: 5.4, mus: ['acao', 0.8], sfx: [['passos_corre', 0, 0.7], ['horda', 0, 0.9], ['farinha', 1.2, 0.9], ['farinha', 2.4, 0.9], ['farinha', 3.6, 0.8], ['prateleira', 2.9, 0.6]] },
  { id: 'porta', L: ['z12'], pre: 0.9, post: 1.4, mus: ['acao', 0.6], sfx: [['porta_cf', 0.2, 1.0], ['porta_bate', 'z12+0.1', 1.0], ['trinco', 'z12+0.5', 0.8], ['porta_bate', 'z12+1.0', 0.9], ['horda', 0, 0.7]] },
  // 6 — O CORAÇÃO
  { id: 'escorrega', L: ['b04'], pre: 4.6, post: 1.2, mus: ['nada', 0], sfx: [['porta_bate', 0.3, 0.9], ['porta_bate', 1.15, 0.85], ['porta_bate', 2.0, 0.9], ['escorrega', 1.6, 0.6], ['porta_bate', 2.9, 0.85], ['porta_bate', 3.8, 0.9], ['ombro', 'b04-0.2', 0.8], ['porta_bate', 'b04+0.6', 0.8]] },
  { id: 'chao', L: ['k04'], pre: 1.4, post: 0.8, mus: ['nada', 0], sfx: [['porta_coracao', 0, 0.7], ['passos_corre', 0.0, 0.5]] },
  { id: 'pulso', d: 4.6, mus: ['nada', 0], sfx: [['porta_coracao', 0, 0.75]] },
  { id: 'culpa', L: ['z13', 'z14'], pre: 0.8, gap: 1.0, post: 1.2, mus: ['sanfona', 0.5], sfx: [['porta_coracao', 0, 0.45]] },
  { id: 'desliga', L: ['z15', 'k05'], pre: 0.6, gap: 1.8, post: 0.5, mus: ['sanfona', 0.42], sfx: [['porta_coracao', 0, 0.4]] },
  { id: 'encerrada', d: 2.8, mus: ['nada', 0], sfx: [['live_off', 0.05, 0.7]] },
  { id: 'tapioca', L: ['z16', 't05', 'z17', 'z18'], pre: 0.8, gap: [0.9, 0.7, 0.9], post: 1.0, mus: ['sanfona', 0.58], sfx: [['porta_coracao', 0, 0.35]] },
  { id: 'solta', d: 6.4, mus: ['nada', 0], sfx: [['clang', 1.2, 0.9], ['porta_bate', 2.6, 0.55], ['porta_bate', 4.1, 0.55], ['porta_bate', 5.5, 0.5]] },
  { id: 'lenco2', L: ['n01'], pre: 2.4, post: 2.4, mus: ['sanfona', 0.62], sfx: [['pano', 0.8, 0.6], ['pano', 6.4, 0.5], ['no', 11.2, 0.6], ['porta_bate', 4.0, 0.35], ['porta_bate', 9.0, 0.35]] },
  // 7 — DEZ MINUTOS
  { id: 'vamos', L: ['m03'], pre: 2.4, post: 0.6, mus: ['acao', 0.55], sfx: [['porta_bate', 0.4, 0.8], ['porta_bate', 1.3, 0.85], ['diesel', 0, 0.5]] },
  { id: 'tres', L: ['b05'], pre: 0.4, post: 0.25, mus: ['acao', 0.7], sfx: [['porta_bate', 0.2, 0.9], ['porta_bate', 'b05-0.1', 0.9], ['diesel', 0, 0.5]] },
  { id: 'explode', d: 3.0, mus: ['acao', 0.85], sfx: [['porta_explode', 0.1, 1.0], ['horda', 0.15, 1.0], ['gritos_z', 0.3, 0.8], ['passos_corre', 0.6, 0.7]] },
  { id: 'mordida', d: 4.6, mus: ['acao', 0.8], sfx: [['salto', 0.25, 0.7], ['agarra', 0.9, 0.8], ['mordida', 1.35, 1.0], ['grito_b', 1.4, 0.8], ['soco', 2.3, 0.9], ['puxa', 3.1, 0.7], ['horda', 0, 0.8]] },
  { id: 'sai', d: 6.6, mus: ['nada', 0], sfx: [['diesel_sai', 0, 1.0], ['buzina', 1.6, 0.5], ['horda', 0, 0.6], ['passaros', 3.0, 0.4]] },
  { id: 'cabine', L: ['b06'], pre: 6.4, post: 1.6, mus: ['nada', 0], sfx: [['diesel', 0, 0.55], ['relogio_tira', 2.6, 0.6], ['bip', 5.5, 0.8], ['bip', 5.75, 0.8], ['tique', 6.2, 0.6]] },
  { id: 'fim', d: 8.0, mus: ['nada', 0], sfx: [['diesel', 0, 0.45], ['tique', 0, 0.5]] },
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
