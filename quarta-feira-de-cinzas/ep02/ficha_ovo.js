// vistas do Carro do Ovo para a ficha (motor 3D): node engine3d/quadros.mjs /ep02/ficha_ovo.js <saida> 0,1,2,3
import * as SETS from './sets.js';
export const TOTAL = 5, FPS = 30; let AV;
const LUZ = { sky: '#8fa6e8', ground: '#3a2c48', hemi: 1.3, sun: '#ffb070', sunI: 1.8, az: 150, el: 14, fog: '#6b6aa8', fogNear: 40, fogFar: 320, skyTop: '#1d2560', skyHor: '#e8846a', skyLow: '#5a4a7a', sunDisc: '#ffb070', sunSize: 0.012, glow: '#ff6a4a', sat: 1.1, gain: '#f2f0ff', lift: '#06061a', vig: 0.3, shadowExt: 14, tint: '#f4f0ff', stars: 0.2 };
export async function init(E) { AV = SETS.avenida(E); AV.relogio.draw('41 °C'); }
export function frame(f) {
  AV.ovo.position.set(90, 7, 21.5); AV.ovo.rotation.set(0, Math.PI, 0);
  const V = [[[85.6, 8.7, 26.2], [90, 8.1, 21.5], 34], [[90, 8.3, 28.5], [90, 8.0, 21.5], 34], [[95.5, 9.0, 24.2], [90, 8.1, 21.5], 34], [[86.5, 12.5, 23.5], [90, 8.2, 21.5], 34], [[84.2, 8.9, 29.0], [90, 8.3, 21.5], 40]][f];
  return { set: 'avenida', light: LUZ, cam: { pos: V[0], look: V[1], fov: V[2], roll: 0 }, dof: { focus: 6, cinf: 0 }, actors: [], fx: [], lights: [{ p: [88, 10, 25], c: '#fff0e0', i: 5, d: 14 }] };
}
