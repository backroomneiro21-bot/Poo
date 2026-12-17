// teste de cenários do Ep. 4: quadro f = câmera nº f da lista (mundo). ?cams=[[pos,look,fov,set,luz],...]
import * as SETS from '/ep04/sets.js';
import { LUZ } from '/ep04/luz.js';
export const TOTAL = 100, FPS = 30;
let SH, SAU, PA;
export async function init(E) { SH = SETS.shopping(E); SAU = SETS.saudade(E); SETS.dutraN(E); PA = SETS.painelLED(E); }
const Q = new URLSearchParams(location.search); const CAMS = JSON.parse(decodeURIComponent(Q.get('cams') || '[]'));
export function frame(f, E) { const c = CAMS[f] || CAMS[0]; const st = { t: f / 30, set: c[3] || 'shop', light: LUZ[c[4] || 'shopExt'], cam: { pos: c[0], look: c[1], fov: c[2], near: 0.05 }, dof: { focus: 20, cinf: 0.5 }, actors: [], fx: [], lights: [], hud: () => {} };
  if (c[5] === 'live') SH.live.visible = true; else SH.live.visible = false; SH.horda(f, c[6] ?? 0, c[6] !== undefined); SH.racha(c[7] ?? 0); SH.heli.rotor(f); SAU.pos(-24, 0, 20, 0.2); PA.liga(1); PA.g.position.set(40, 0, 24);
  const add = (c, x, z, o = {}) => st.actors.push({ c, v3: true, x, z, o: { expr: 'neutral', ...o } });
  add('valdo3', 0.5, 2, { expr: 'smugsmile', R: 'up', L: 'up' }); add('brutus', -1.5, 9.2, { expr: 'stern', R: 'hold', propR: 'maquininha' }); add('mari3', 1, 12, {}); add('toninho3', 2, 12.4, { L: 'hold', propL: 'isopor' });
  add('z_roupao', 21, -9, { expr: 'zumbi' }); add('z_polo', 20, -11, { expr: 'zumbiAtento' }); add('jonas', 3, -4, { R: 'hold', propR: 'selfie' });
  return st; }
