// fundo da thumbnail do Ep. 4: um quadro do episódio sem HUD e sem o elenco (o Valdo é desenhado por cima, grande, na página da thumbnail)
import * as S from './story.js';
export const TOTAL = S.TOTAL, FPS = S.FPS; export const init = S.init;
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
export function frame(f, E) { const st = S.frame(f, E); st.actors = st.actors.filter((a) => a.c.startsWith('z')); st.hud = () => {};
  st.cam = { pos: [+(Q.get('cx') ?? 12.4), +(Q.get('cy') ?? 1.5), +(Q.get('cz') ?? -6.0)], look: [+(Q.get('lx') ?? 15.6), +(Q.get('ly') ?? 1.75), +(Q.get('lz') ?? -8.2)], fov: +(Q.get('fov') ?? 50) }; st.dof = { focus: 3.4, cinf: 2.5 }; return st; }
