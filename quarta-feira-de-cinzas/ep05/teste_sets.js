// teste de cenários do Ep. 5: quadro f = câmera nº f da lista abaixo (ou ?cams=[[pos,look,fov,set,luz],...])
import * as SETS from '/ep05/sets.js';
import { LUZ } from '/ep05/luz.js';
export const TOTAL = 100, FPS = 30;
let F, SH, SAU;
const YP = SETS.YP;
export async function init(E) { F = SETS.fundos(E); SH = SETS.shopping(E); SETS.quiosque(E, -3, -3, 0.3); SAU = SETS.saudade(E); }
const PADRAO = [
  [[0.6, 1.3, -30], [0, 1.6, -16], 48, 'fundos', 'corredor'],
  [[0, 3.0, 5], [0, 1.6, -26], 55, 'fundos', 'corredor'],
  [[0, 1.7, -37.5], [0, 1.2, -56], 58, 'fundos', 'mercado'],
  [[2.2, 1.6, -57], [0, 1.4, -64], 52, 'fundos', 'mercado'],
  [[9, 2.6, -65.5], [-5, 1.4, -80], 62, 'fundos', 'doca'],
  [[8, 1.4, -112], [-3, 1.2, -82], 55, 'fundos', 'patio'],
  [[-7, 1.75, -80.6], [-7, 1.6, -90], 64, 'fundos', 'bau'],
  [[4, 1.8, -71], [7, 1.0, -92], 56, 'fundos', 'doca'],
  [[1, 1.6, -9], [-3, 1.2, -1], 55, 'shop', 'caos'],
];
const Q = new URLSearchParams(location.search); const CAMS = Q.get('cams') ? JSON.parse(decodeURIComponent(Q.get('cams'))) : PADRAO;
export function frame(f, E) { const c = CAMS[f] || CAMS[0]; const st = { t: f / 30, set: [c[3] || 'fundos', 'saudade'], light: LUZ[c[4] || 'corredor'], cam: { pos: c[0], look: c[1], fov: c[2], near: 0.05 }, dof: { focus: 8, cinf: 0.4 }, actors: [], fx: [], lights: [], hud: () => {} };
  F.abreBau(1); F.feixes(1); SAU.pos(7, YP, -99.6, Math.PI / 2); F.cf.abre(0); F.caixinha.visible = true; F.caixinha.position.set(-7, 0.24 + 0.02, -84);
  const add = (cc, x, z, o = {}) => st.actors.push({ c: cc, v3: true, x, z, o: { expr: 'neutral', ...o } });
  if (f <= 1) { add('zefa3', 0, -24, { f: 0, expr: 'determined', R: 'hold', propR: 'pan' }); for (let k = 0; k < 8; k++) add('z_roupao', (k % 3 - 1) * 1.3, -10 + k * 1.1, { f: PI, expr: 'zumbi', dano: { sangue: [{ onde: 'peito', k: 1 }] } }); }
  if (f === 2 || f === 3) { add('zefa3', 0.6, -50, { f: PI, expr: 'effort', R: 'hold', propR: 'pan', dano: { farinha: 1 } }); }
  if (f === 4) { add('toninho3', -6, -72, { f: PI, expr: 'worried' }); add('helena3', -4.5, -71, { f: PI, expr: 'stern' }); add('baltazar3', -7.5, -76, { f: PI, expr: 'stern' }); add('kaique3', -3, -69, { f: PI, expr: 'nervous', R: 'hold', propR: 'selfie' }); }
  if (f === 6) { for (let k = 0; k < 3; k++) add('z_roupao', -7 + (k - 1) * 0.6, -84 - k * 1.2, { f: 0, y: 0.22, expr: 'zumbiQuieto', dano: { gelo: 1 } }); }
  return st; }
const PI = Math.PI;
