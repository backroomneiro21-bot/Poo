// teste de cenários do Ep. 6: quadro f = câmera nº f da lista abaixo (ou ?cams=[[pos,look,fov,set,luz],...])
import * as SETS from '/ep06/sets.js';
import { LUZ } from '/ep06/luz.js';
export const TOTAL = 100, FPS = 30;
let S, D, SAU;
const PI = Math.PI;
export async function init(E) { S = SETS.santuario(E); D = SETS.dutra6(E); SAU = SETS.saudade(E); }
const PADRAO = [
  [[0, 2.2, 95], [0, 22, -95], 55, 'santuario', 'manha'],
  [[60, 30, 120], [0, 8, -20], 55, 'santuario', 'manha'],
  [[-20, 10, 46], [20, 9.5, 40], 60, 'santuario', 'pino'],
  [[52, 66, -52], [52, 66, -64], 60, 'santuario', 'pino'],
  [[13, 1.6, 7.5], [17.5, 1.0, 6.8], 55, 'santuario', 'enfermaria'],
  [[-55, 1.6, -38], [-64, 1.2, -38], 62, 'santuario', 'velas'],
  [[400.5, 1.5, 402.2], [400.2, 1.2, 399.5], 60, 'santuario', 'escritorio'],
  [[12, 3, -20], [4.5, 1.6, -60], 50, 'dutra6', 'amanhecer'],
  [[40, 120, -700], [5, 0, -880], 50, 'dutra6', 'ceu'],
  [[1.2, 501.0, 0.2], [-1.0, 500.9, 0], 70, 'dutra6', 'heli'],
  [[0, 40, 160], [-40, 6, 40], 50, 'santuario', 'lavado'],
];
const Q = new URLSearchParams(location.search); const CAMS = Q.get('cams') ? JSON.parse(decodeURIComponent(Q.get('cams'))) : PADRAO;
export function frame(f, E) { const c = CAMS[f] || CAMS[0]; const st = { t: f / 30, set: [c[3] || 'santuario', 'saudade'], light: LUZ[c[4] || 'manha'], cam: { pos: c[0], look: c[1], fov: c[2], near: 0.05 }, dof: { focus: 8, cinf: 0.4 }, actors: [], fx: [], lights: [], hud: () => {} };
  S.badala(f, 1); S.arco(f === 10 ? 1 : 0); S.iodo(f === 4 ? 1 : 0); D.heli.pos(10, 110, -760, 0.3); D.heli.rotor(f); D.cabHeliPos(0, 500, 0);
  if (c[3] === 'dutra6') SAU.pos(4.5, 0, -60, PI / 2); else SAU.pos(0, 0, 84, -PI / 2);
  const add = (cc, x, z, o = {}, ex = {}) => st.actors.push({ c: cc, v3: true, x, z, o: { expr: 'neutral', ...o }, ...ex });
  if (f === 0) { add('socorro', -3.5, 66, { expr: 'stern' }); add('toninho3', 1.5, 74, { expr: 'sad' }); }
  if (f === 4) { add('helena3', 16.6, 6.2, { expr: 'stern' }); add('kaique3', 17.2, 8.0, { expr: 'sad' }); }
  if (f === 5) { add('kaique3', -59, -38, { expr: 'crying' }); add('socorro', -61, -36, { expr: 'sad' }); }
  if (f === 6) { add('helena3', 400.5, 399.2, { expr: 'sad' }); }
  if (f === 9) { add('valdo3', -0.85, 0, { pose: 'sit', expr: 'smugsmile' }, { y: 500.6, ground: 500.6 }); }
  return st; }
