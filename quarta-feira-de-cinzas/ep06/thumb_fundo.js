// fundo da thumbnail do Ep. 6: a Passarela da Fé com a névoa da cura, o arco-íris e a Basílica, sem HUD e sem o elenco
// (o Baltazar é desenhado por cima, grande, na página da thumbnail)
import * as S from './story.js';
export const TOTAL = S.TOTAL, FPS = S.FPS; export const init = S.init;
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
export function frame(f, E) { const st = S.frame(f, E); st.actors = st.actors.filter((a) => a.c.startsWith('z_')); st.hud = () => {}; st.flash = 0;
  st.cam = { pos: [+(Q.get('cx') ?? 12), +(Q.get('cy') ?? 7), +(Q.get('cz') ?? 66)], look: [+(Q.get('lx') ?? -22), +(Q.get('ly') ?? 9), +(Q.get('lz') ?? 36)], fov: +(Q.get('fov') ?? 50) }; st.dof = { focus: 40, cinf: 0.4 }; return st; }
