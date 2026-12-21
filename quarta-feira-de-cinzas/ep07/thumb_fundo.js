// fundo da thumbnail do Ep. 7: a Mari na cabine da Saudade, com a horda no vidro (quadro do episódio, sem legenda/HUD e com a câmera reenquadrada)
import * as S from './story.js';
export const TOTAL = S.TOTAL, FPS = S.FPS; export const init = S.init;
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams(), q = (k, d) => +(Q.get(k) ?? d);
export function frame(f, E) { const st = S.frame(f, E); st.hud = () => {}; st.flash = 0; st.fade = 0; st.dof = undefined; st.sat = 1.12;
  const p = st.cam.pos, l = st.cam.look, dx = l[0] - p[0], dy = l[1] - p[1], dz = l[2] - p[2], a = q('gy', 0), c = Math.cos(a), s = Math.sin(a), r = q('rec', 0);
  const v = [dx * c + dz * s, dy + q('gp', 0), -dx * s + dz * c]; st.cam = { ...st.cam, pos: [p[0] - v[0] * r, p[1] - v[1] * r + q('dy', 0), p[2] - v[2] * r], fov: q('fov', st.cam.fov) }; st.cam.look = [st.cam.pos[0] + v[0], st.cam.pos[1] + v[1], st.cam.pos[2] + v[2]]; return st; }
