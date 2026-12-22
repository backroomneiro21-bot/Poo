// QUARTA-FEIRA DE CINZAS — Ep. 8 "Quarta-Feira de Cinzas" (FINAL): o episódio inteiro, quadro a quadro, no motor v4
// tempos: beats.mjs (durações reais das falas); boca: abertura/largura/bico de cada fala (dados.mjs)
import { init as initBase, limpa, fechaMult, falaEm, shotAt, TOTAL, FPS, SH, LUZ } from './base.js'; import { badge, legenda } from './hud.js'; import { cl } from './util.js'; const SC = {};
export { TOTAL, FPS }; const PARTES = ['a', 'b', 'c', 'd', 'e'];
export async function init(E) { for (const p of PARTES) { try { const m = await import(`./cenas_${p}.js`); Object.assign(SC, m.CENAS); } catch (e) { console.log('cenas_' + p + ': ' + e.message); } } await initBase(E); const f = Object.keys(SH).filter((id) => !SC[id]); if (f.length) console.log('faltam cenas: ' + f.join(' ')); }
const SEMB = ['titulo', 'dez', 'veneno', 'live1', 'live2', 'live3', 'live4', 'live5', 'guarulhos', 'acordada', 'boneverde', 'play', 'abraca', 'volta', 'cruzes', 'friga', 'estrelas', 'farol', 'creditos', 'voltara'];
export function frame(f, E) {
  const t = f / FPS, sh = shotAt(t), lt = t - sh.t0; limpa();
  const st = { t, sh, lt, set: 'butantan', light: LUZ.sarjeta, cam: null, dof: { focus: 6, cinf: 2 }, ink: 1.5, grain: 0.012, bonecos: [], actors: [], fx: [], lights: [], hud: [], ini: Math.ceil(sh.t0 * FPS - 1e-6), fala: falaEm(t), y0: 0, molh: 0, refl: null, chuva: null, adia: [] };
  if (SC[sh.id]) SC[sh.id](st, lt, sh.d, t, sh); else { st.cam = { pos: [0, 20, 60], look: [0, 0, 0], fov: 40 }; }
  st.adia.forEach((q) => q()); fechaMult(); if (st.pos) st.pos(); if (st.cam.foc) st.dof = { focus: st.cam.foc, cinf: st.cam.cinf ?? 3 };
  if (st.sat !== undefined) st.light = { ...st.light, sat: st.sat };
  const huds = st.hud, fade = st.fade || 0; const sb = SEMB.includes(sh.id) || st.semBadge;
  st.hud = (g) => { if (fade > 0) { g.fillStyle = `rgba(3,2,8,${cl(fade)})`; g.fillRect(0, 0, 1280, 720); } if (!sb) badge(g, t); huds.forEach((h) => h(g)); if (!st.semLeg) legenda(g, t); };
  return st; }
