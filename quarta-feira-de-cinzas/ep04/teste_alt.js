// teste: altura do rosto de cada personagem (marcas a cada 20 cm, de 1,0 m a 2,2 m)
import * as SETS from '/ep04/sets.js';
import { LUZ } from '/ep04/luz.js';
export const TOTAL = 2, FPS = 30;
export async function init(E) { E.CAST.kaique3b = { ...E.CAST.kaique3, hat: 'bike', hatCol: '#7ed957' }; SETS.shopping(E); }
export function frame(f, E) { const cs = ['valdo3', 'helena3', 'toninho3', 'mari3', 'zefa3', 'kaique3b', 'baltazar3', 'brutus', 'jonas', 'vip1'];
  const st = { t: 0, set: 'shop', light: LUZ.atrio, cam: { pos: [0, 1.6, 9], look: [0, 1.6, 0], fov: 40, near: 0.05 }, dof: { focus: 9, cinf: 0.2 }, actors: [], fx: [], lights: [], hud: () => {} };
  cs.forEach((c, i) => { const x = -5.4 + i * 1.2; st.actors.push({ c, v3: true, x, z: 0, o: { expr: 'neutral', pose: f ? 'sit' : undefined }, y: f ? 0.45 : 0 }); });
  for (let h = 1.0; h <= 2.21; h += 0.2) for (let x = -6; x <= 6; x += 0.6) st.fx.push({ p: [x, h, 0.3], s: 0.06, cel: 5, col: h > 1.5 && h < 1.7 ? '#ff2020' : '#20ff20', a: 1, add: true });
  return st; }
