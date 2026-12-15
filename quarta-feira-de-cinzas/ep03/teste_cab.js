// teste de câmeras da cabine: quadro f = câmera nº f da lista (coordenadas locais da cabine)
import * as S from '/ep03/story.js';
export const TOTAL = 100, FPS = 30;
export const init = (E) => S.init(E);
const L = new URLSearchParams(location.search).get('cams');
const CAMS = L ? JSON.parse(decodeURIComponent(L)) : [];
const BASE = +(new URLSearchParams(location.search).get('base') || 1100);
export function frame(f, E) {
  const st = S.frame(BASE, E); const c = CAMS[f]; if (!c) return st;
  st.cam = c[5] === 'w' ? { pos: c[0], look: c[1], fov: c[2], near: 0.03 } : { pos: S.cw(...c[0]), look: S.cw(...c[1]), fov: c[2], near: 0.03 }; st.dof = { focus: c[3] ?? 1.5, cinf: 3 }; if (c[4]) st.actors = st.actors.filter((a) => !c[4].includes(a.c)); return st;
}
