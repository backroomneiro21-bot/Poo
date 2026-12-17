// fundo da thumbnail do Ep. 5: um quadro do Corredor C (horda chegando, luz do amanhecer) sem HUD e sem o elenco (a Vó é desenhada por cima, grande, na página da thumbnail)
import * as S from './story.js';
export const TOTAL = S.TOTAL, FPS = S.FPS; export const init = S.init;
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
export function frame(f, E) { const st = S.frame(f, E); st.actors = st.actors.filter((a) => a.c.startsWith('z') && !a.c.startsWith('zefa')); st.hud = () => {}; st.flash = 0;
  st.cam = { pos: [+(Q.get('cx') ?? 1.6), +(Q.get('cy') ?? 1.25), +(Q.get('cz') ?? -27.5)], look: [+(Q.get('lx') ?? -0.6), +(Q.get('ly') ?? 1.7), +(Q.get('lz') ?? -12)], fov: +(Q.get('fov') ?? 52) }; st.dof = { focus: 9, cinf: 1.2 }; return st; }
