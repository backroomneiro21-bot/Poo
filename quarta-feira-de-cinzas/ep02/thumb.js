// fundo 3D da thumbnail do Ep. 2 (Trevo das Margaridas, Dona Rose dançando) — node engine3d/quadros.mjs /ep02/thumb.js <saida> 0,1,2,3
import * as S from './story.js';
export const TOTAL = 4, FPS = 30;
export const init = (E) => S.init(E);
const V = [ // [pos, look, fov]
  [[-391.6, 1.55, 12.0], [-388.8, 1.8, 16.0], 40],
  [[-391.9, 1.3, 11.4], [-389.3, 1.9, 16.0], 44],
  [[-391.3, 1.7, 12.6], [-389.6, 1.65, 16.0], 38],
  [[-392.3, 1.4, 11.0], [-389.0, 2.0, 16.0], 48],
];
export function frame(f, E) {
  const st = S.frame(6897, E); const v = V[f];
  st.cam = { pos: v[0], look: v[1], fov: v[2], roll: 0 }; st.dof = { focus: 4.3, cinf: 2.5 }; st.hud = null; st.fade = 0;
  return st;
}
