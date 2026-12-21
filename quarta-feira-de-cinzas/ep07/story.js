// QUARTA-FEIRA DE CINZAS — Ep. 7 "Garoa": o episódio inteiro, quadro a quadro, no motor v4 (engine3d/v4/main4.js)
// tempos: beats.mjs (durações reais das falas); boca: abertura/largura/bico de cada fala (dados.mjs)
import { init as initBase, limpa, fechaMult, falaEm, shotAt, TOTAL, FPS, SH, LUZ } from './base.js';
import { badge, legenda } from './hud.js'; import { CA } from './cenas_a.js'; import { CB } from './cenas_b.js'; import { cl } from './util.js';
export { TOTAL, FPS }; const SC = { ...CA, ...CB };
export async function init(E) { await initBase(E); for (const id in SH) if (!SC[id]) console.log('falta cena', id); }
const SEMB = ['oito', 'titulo', 'chamada', 'zap', 'tubo', 'fim', 'batida', 'luto', 'para', 'teamo'];
export function frame(f, E) {
  const t = f / FPS, sh = shotAt(t), lt = t - sh.t0; limpa();
  const st = { t, sh, lt, set: 'tiete', light: LUZ.marginal, cam: null, dof: { focus: 6, cinf: 2 }, ink: 1.5, grain: 0.012, bonecos: [], actors: [], fx: [], lights: [], hud: [], ini: Math.ceil(sh.t0 * FPS - 1e-6), fala: falaEm(t), y0: 0, molh: 0, refl: null, chuva: null, adia: [] };
  if (SC[sh.id]) SC[sh.id](st, lt, sh.d, t, sh); else { st.cam = { pos: [0, 20, 60], look: [0, 0, 0], fov: 40 }; }
  st.adia.forEach((f) => f()); fechaMult(); if (st.pos) st.pos(); if (st.cam.foc) st.dof = { focus: st.cam.foc, cinf: st.cam.cinf ?? 3 };
  if (st.sat !== undefined) st.light = { ...st.light, sat: st.sat };
  const huds = st.hud, fade = st.fade || 0; const sb = SEMB.includes(sh.id) || st.semBadge;
  st.hud = (g) => { if (fade > 0) { g.fillStyle = st.fadeCor || `rgba(3,2,8,${cl(fade)})`; g.fillRect(0, 0, 1280, 720); } huds.forEach((h) => h(g)); if (!sb) badge(g, t); legenda(g, t); };
  return st; }
