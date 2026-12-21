// Ep. 7 "Garoa" — linha do tempo: planos, falas, SFX e música (lida pelo story.js e pelo montar_ep07.py)
import { DUR, TXT, QUEM } from './dados.mjs';
export const FPS = 30;
// cada plano: id, d (duração fixa) ou L (falas em sequência) com pre/gap/post; sfx: [nome, em, ganho]; mus: [faixa, ganho]
// "em" pode ser número (s desde o início do plano) ou 'b01+0.5' (depois da fala) / 'b01-0.3' (antes) / 'b01@0.5' (0,5 s depois que a fala começa) / 'fim-1'
export const SEQ = [
  // 1 — SÃO PAULO (Marginal Tietê, 20h50)
  { id: 'rio', d: 5.8, mus: ['jair', 0.55], sfx: [['motos', 0, 0.75], ['garoa', 0, 0.5], ['moto_passa', 1.4, 0.5], ['moto_passa', 3.6, 0.6]] },
  { id: 'bemvindo', L: ['ja01', 't01'], pre: 0.6, gap: 0.7, post: 0.9, mus: ['jair', 0.5], sfx: [['motos', 0, 0.5], ['garoa', 0, 0.35], ['moto_passa', 0.1, 0.6], ['notif', 't01-0.5', 0.5]] },
  // 2 — TÍTULO
  { id: 'oito', d: 1.8, mus: ['nada', 0], sfx: [['tique', 0, 0.8], ['whoosh', 0.0, 0.6]] },
  { id: 'titulo', d: 4.2, mus: ['tensao', 0.7], sfx: [['titulo', 0.0, 0.9], ['vento', 0, 0.3]] },
  // 3 — O SEQUESTRO (Santuário de Aparecida, 12h30, 39 °C)
  { id: 'invade', d: 5.0, mus: ['tensao', 0.6], sfx: [['motores', 0, 0.9], ['pneus', 1.6, 0.6], ['pneus', 3.0, 0.5], ['buzina_carro', 2.2, 0.4], ['multidao', 0, 0.4]] },
  { id: 'pix', L: ['s01'], pre: 1.2, post: 1.4, mus: ['tensao', 0.45], sfx: [['megafone', 1.0, 0.6], ['multidao', 0, 0.45], ['motores', 0, 0.35], ['notif', 'fim-1.5', 0.4], ['notif', 'fim-1.2', 0.4], ['notif', 'fim-0.9', 0.4]] },
  { id: 'ombro', L: ['br01', 'h01'], pre: 3.0, gap: 0.5, post: 0.7, mus: ['tensao', 0.35], sfx: [['multidao', 0, 0.25], ['passo_pesado', 1.3, 0.7], ['passo_pesado', 2.0, 0.8], ['mao_ombro', 2.75, 0.8], ['agarra', 'br01+0.25', 0.9], ['prancheta_cai', 'br01+0.7', 0.7]] },
  { id: 'corre', d: 4.0, mus: ['acao', 0.6], sfx: [['heli', 0, 0.75], ['passos_corre', 0, 0.8], ['respira', 1.0, 0.5], ['porta_heli', 2.6, 0.6]] },
  { id: 'megafone', L: ['v01'], pre: 0.5, post: 0.2, mus: ['valdo', 0.45], sfx: [['heli', 0, 0.5], ['megafone', 0.1, 0.6]] },
  { id: 'grito', L: ['t02', 'v02', 'h02'], pre: 0.25, gap: [0.3, 0.35], post: 2.4, mus: ['triste', 0.55], sfx: [['heli', 0, 0.5], ['porta_heli', 'h02+0.05', 0.9], ['joelho', 'h02+0.6', 0.6]] },
  { id: 'cliente', L: ['b01', 't03'], pre: 0.7, gap: 0.6, post: 0.9, mus: ['triste', 0.35], sfx: [['vento', 0, 0.4], ['no_lenco', 't03-0.7', 0.7], ['tensao_boom', 'fim-1.0', 0.6]] },
  // 4 — O CORREDOR (Dutra, 15h → 18h30)
  { id: 'estrada', d: 5.6, mus: ['estrada', 0.65], sfx: [['diesel', 0, 0.45], ['caminhao_passa', 0.3, 0.7], ['caminhao_passa', 2.6, 0.7], ['trovao', 4.4, 0.6], ['vento', 3.6, 0.5]] },
  { id: 'frente', L: ['m01', 'b02', 't04'], pre: 0.4, gap: [0.3, 0.3], post: 0.3, mus: ['estrada', 0.3], sfx: [['cabine', 0, 0.4], ['trovao', 'b02+0.0', 0.3]] },
  { id: 'zap', L: ['k01'], pre: 0.3, post: 0.7, mus: ['estrada', 0.3], sfx: [['cabine', 0, 0.35], ['live_on', 0.05, 0.6], ['notif', 'k01+0.1', 0.5], ['notif', 'k01+0.3', 0.5], ['notif', 'k01+0.5', 0.6], ['chamando', 'fim-0.5', 0.6]] },
  { id: 'chamada', L: ['ja02', 't05', 'ja03'], pre: 0.5, gap: [0.3, 0.35], post: 0.4, mus: ['jair', 0.35], sfx: [['atende', 0.05, 0.6], ['garagem_amb', 0, 0.4], ['garagem_riso', 'ja02+0.0', 0.4], ['desliga', 'fim-0.3', 0.5]] },
  { id: 'bia', L: ['bi01', 'm02', 'bi02', 'm03', 'bi03'], pre: 1.9, gap: [0.4, 0.35, 0.7, 0.35], post: 1.0, mus: ['piano', 0.55], sfx: [['cabine', 0, 0.22], ['chamando', 0.2, 0.6], ['atende', 1.7, 0.6], ['papel', 'bi02-0.2', 0.5], ['desliga', 'fim-0.5', 0.5]] },
  { id: 'seta', L: ['m04'], pre: 4.4, post: 1.7, mus: ['piano', 0.45], sfx: [['cabine', 0, 0.35], ['caminhao_passa', 1.6, 0.5], ['pisca', 0.4, 0.0], ['trovao', 'fim-1.4', 0.35]] },
  { id: 'viaduto', d: 6.8, mus: ['jair', 0.7], sfx: [['diesel', 0, 0.5], ['freio_ar', 0.6, 0.6], ['clique_farol', 1.9, 0.7], ['clique_farol', 2.1, 0.6], ['clique_farol', 2.3, 0.6], ['clique_farol', 2.6, 0.5], ['motos', 2.4, 0.9], ['buzinaco', 3.4, 0.8]] },
  { id: 'carretas', L: ['m05'], pre: 2.0, post: 1.6, mus: ['jair', 0.4], sfx: [['engate', 0.5, 0.9], ['ar_solta', 1.1, 0.8], ['buzinaco', 'm05+0.2', 0.5], ['motor_esforco', 'm05+0.3', 0.7]] },
  { id: 'cg', L: ['ja04', 't06', 'ja05'], pre: 1.4, gap: [0.4, 0.4], post: 2.8, mus: ['esperanca', 0.55], sfx: [['motos', 0, 0.16], ['roda_catraca', 0.1, 0.6], ['chave', 'ja04+0.2', 0.6], ['tapa', 'ja05-0.2', 0.5]] },
  // 5 — A PONTE (21h00, garoa, 13 °C)
  { id: 'ponte', d: 6.0, mus: ['ponte', 0.6], sfx: [['garoa', 0, 0.6], ['moto_so', 1.0, 0.6], ['bip', 0.4, 0.3], ['freada', 5.6, 0.25]] },
  { id: 'pontual', L: ['v03', 't07', 'v04'], pre: 0.3, gap: [0.45, 0.4], post: 0.3, mus: ['ponte', 0.4], sfx: [['garoa', 0, 0.5]] },
  { id: 'confere', L: ['v05'], pre: 3.0, post: 0.3, mus: ['ponte', 0.4], sfx: [['garoa', 0, 0.45], ['passo_pesado', 0.3, 0.6], ['passo_pesado', 0.9, 0.6], ['ziper', 1.5, 0.7], ['gelo_mexe', 2.3, 0.6]] },
  { id: 'mente', L: ['h03'], pre: 5.6, post: 1.4, mus: ['suspense', 0.6], sfx: [['garoa', 0, 0.35], ['coracao', 0.6, 0.8], ['respira', 3.4, 0.6]] },
  { id: 'trato', L: ['v06', 't08', 'v07'], pre: 0.3, gap: [0.4, 0.3], post: 0.5, mus: ['ponte', 0.4], sfx: [['garoa', 0, 0.45], ['agarra', 'v06@2.2', 0.5]] },
  { id: 'recusar', L: ['t09'], pre: 3.6, post: 0.8, mus: ['suspense', 0.4], sfx: [['garoa', 0, 0.4], ['notif', 0.8, 0.8], ['botao', 2.9, 1.0], ['recusado', 3.05, 0.8]] },
  { id: 'assobio', d: 7.6, mus: ['jair', 0.85], sfx: [['garoa', 0, 0.35], ['assobio', 0.5, 0.9], ['clique_farol', 2.0, 0.8], ['clique_farol', 2.15, 0.7], ['clique_farol', 2.3, 0.7], ['moto_liga', 2.0, 0.8], ['motos', 2.6, 1.0], ['buzinaco', 3.4, 0.7], ['moto_passa', 5.4, 0.8], ['moto_passa', 6.1, 0.8], ['moto_passa', 6.9, 0.8]] },
  { id: 'caos', d: 6.8, mus: ['jair', 0.8], sfx: [['motos', 0, 0.7], ['horda', 0, 0.8], ['gritos_z', 0.4, 0.6], ['moto_passa', 3.0, 0.7], ['moto_passa', 4.2, 0.7], ['soco', 4.9, 0.5], ['agarra', 3.9, 0.7], ['moto_passa', 6.3, 0.7]] },
  { id: 'estilete', L: ['ja06'], pre: 2.9, post: 1.6, mus: ['jair', 0.7], sfx: [['motos', 0, 0.5], ['freada', 0.7, 0.4], ['estilete', 1.7, 0.9], ['abraca', 2.0, 0.9], ['moto_liga', 'ja06+0.0', 0.6], ['moto_passa', 'ja06+0.5', 0.9]] },
  { id: 'tchibum', L: ['k02', 'b03'], pre: 2.8, gap: 1.2, post: 1.9, mus: ['acao', 0.6], sfx: [['horda', 0, 0.5], ['motos', 0, 0.3], ['rosnado', 1.6, 0.9], ['escorrega', 2.7, 0.7], ['tchibum', 'k02+0.05', 1.0], ['whoosh', 'b03+0.0', 0.7], ['tchibum', 'b03+0.85', 1.0]] },
  { id: 'margem', L: ['k03', 'b04'], pre: 2.8, gap: 0.6, post: 2.2, mus: ['esperanca', 0.5], sfx: [['agua', 0, 0.5], ['horda_longe', 0, 0.5], ['agua_sai', 1.9, 0.8], ['tosse', 'k03-0.6', 0.5], ['pano', 'b04+0.1', 0.7]] },
  { id: 'anil', L: ['v08'], pre: 1.1, post: 1.0, mus: ['valdo', 0.4], sfx: [['suv_dentro', 0, 0.5], ['garoa', 0, 0.2], ['tampa_tubo', 0.7, 0.6], ['fareja', 1.1, 0.5], ['tensao_boom', 'v08+0.05', 0.9], ['suv_acelera', 'v08+0.3', 0.45]] },
  // 6 — A ÚLTIMA VIAGEM (Av. Vital Brasil, 21h18)
  { id: 'chegada', d: 5.4, mus: ['tensao', 0.5], sfx: [['garoa', 0, 0.5], ['motos', 0, 0.7], ['horda', 1.6, 0.8], ['freada', 3.4, 0.28], ['freada', 3.8, 0.22]] },
  { id: 'desliga', L: ['ja07'], pre: 0.35, post: 3.6, mus: ['nada', 0], sfx: [['motos', 0, 0.4], ['motos_apagam', 'ja07+0.15', 0.9], ['garoa', 0, 0.7], ['horda_longe', 1.8, 0.55]] },
  { id: 'barulho', L: ['h04', 't10'], pre: 0.4, gap: 0.6, post: 0.9, mus: ['nada', 0], sfx: [['garoa', 0, 0.6], ['horda_longe', 0, 0.55]] },
  { id: 'bone', L: ['m06', 'b05', 'm07'], pre: 5.6, gap: [0.7, 0.5], post: 1.5, mus: ['mari', 0.5], sfx: [['garoa', 0, 0.35], ['cabine', 0, 0.2], ['pano', 1.4, 0.5], ['bone_painel', 3.5, 0.6]] },
  { id: 'audio', L: ['m08', 't11'], pre: 3.8, gap: 0.7, post: 1.5, mus: ['mari', 0.5], sfx: [['garoa', 0, 0.45], ['grava', 0.7, 0.6], ['grava_fim', 3.1, 0.6]] },
  { id: 'cambio', L: ['m09'], pre: 1.8, post: 2.2, mus: ['mari', 0.35], sfx: [['garoa', 0, 0.35], ['px', 0.9, 0.6], ['px_fim', 'm09+0.1', 0.6], ['respira', 'm09+0.3', 0.5], ['engata', 'fim-1.1', 0.8], ['motor_esforco', 'fim-0.9', 0.8]] },
  { id: 'buzina', d: 8.6, mus: ['nada', 0], sfx: [['buzina_longa', 0.6, 1.0], ['garoa', 0, 0.4], ['horda', 1.6, 0.7], ['gritos_z', 2.2, 0.6], ['motor_esforco', 0.2, 0.7], ['motor_esforco', 5.4, 0.6]] },
  { id: 'teamo', L: ['m10'], pre: 2.2, post: 2.8, mus: ['nada', 0], sfx: [['buzina_cont', 0, 0.5], ['garoa', 0, 0.3], ['horda_abaf', 0, 0.7], ['maos_vidro', 0.4, 0.55], ['maos_vidro', 2.0, 0.3], ['maos_vidro', 5.2, 0.22], ['maos_vidro', 8.0, 0.25], ['vidro_racha', 'm10+0.5', 0.9], ['vidro_racha', 'm10+1.7', 1.0]] },
  { id: 'para', d: 7.6, mus: ['nada', 0], sfx: [['buzina_fim', 0, 0.8], ['horda_abaf', 0, 0.5], ['vidro_racha', 0.7, 0.9], ['mao_sangue', 1.3, 0.8], ['garoa', 0, 0.55]] },
  { id: 'luto', L: ['n01'], pre: 2.6, post: 3.8, mus: ['luto', 0.5], sfx: [['garoa', 0, 0.55]] },
  // 7 — O BUEIRO
  { id: 'vai', L: ['b06'], pre: 0.5, post: 2.0, mus: ['final', 0.6], sfx: [['garoa', 0, 0.5], ['chave', 'b06+0.35', 0.8], ['moto_liga', 'b06+0.55', 1.0]] },
  { id: 'portao', L: ['j01'], pre: 4.6, post: 1.2, mus: ['final', 0.75], sfx: [['garoa', 0, 0.4], ['moto_so', 0, 0.8], ['portao_abre', 2.7, 0.8], ['moto_passa', 0.6, 0.6]] },
  { id: 'farois', L: ['h05'], pre: 1.5, post: 0.5, mus: ['final', 0.6], sfx: [['moto_so', 0, 0.6], ['suv_acelera', 0.2, 0.30], ['buzina_carro', 'h05-0.1', 0.0]] },
  { id: 'batida', d: 5.4, mus: ['nada', 0], sfx: [['batida', 0, 1.0], ['zumbido', 0.6, 0.6], ['coracao_lento', 1.4, 0.8]] },
  { id: 'tubo', d: 9.6, mus: ['fim_mus', 0.6], sfx: [['garoa', 0, 0.35], ['tubo', 0.5, 1.0], ['enxurrada', 1.5, 0.6], ['respira', 5.0, 0.5], ['trinca', 8.0, 1.0]] },
  { id: 'fim', L: ['n02'], pre: 1.4, post: 4.4, mus: ['fim_mus', 0.7], sfx: [['titulo', 0.0, 0.5], ['titulo', 'n02+0.15', 0.7]] },
];

// ---------- calcula tempos absolutos ----------
export const SHOTS = []; export const LINES = [];
let t = 0;
for (const s of SEQ) {
  const sh = { ...s, t0: t, lines: [] };
  if (s.L) { let c = s.pre ?? 0.3; s.L.forEach((id, i) => { if (i) c += (Array.isArray(s.gap) ? s.gap[i - 1] : s.gap ?? 0.4); const ln = { id, t0: t + c, t1: t + c + DUR[id], txt: TXT[id], quem: QUEM[id], shot: s.id }; sh.lines.push(ln); LINES.push(ln); c += DUR[id]; }); sh.d = c + (s.post ?? 0.4); }
  sh.d = Math.round(sh.d * FPS) / FPS; sh.t1 = t + sh.d; t = sh.t1; SHOTS.push(sh);
}
export const TOTAL_S = t; export const TOTAL = Math.round(t * FPS);
export const shotAt = (tt) => { let lo = 0, hi = SHOTS.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SHOTS[m].t0 <= tt + 1e-6) lo = m; else hi = m - 1; } return SHOTS[lo]; };
export const resolve = (at, sh) => { if (typeof at === 'number') return sh.t0 + at; const m = /^(\w+?)([+@-])([\d.]+)$/.exec(at); const v = +m[3];
  if (m[1] === 'fim') return sh.t1 - v; const ln = sh.lines.find((l) => l.id === m[1]); return m[2] === '+' ? ln.t1 + v : m[2] === '@' ? ln.t0 + v : ln.t0 - v; };
