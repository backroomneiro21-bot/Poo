import * as SETS from './sets.js';
export const TOTAL = 10, FPS = 30;
export const LUZ = {
  crepusculo: { sky: '#ffc9a8', ground: '#5a3c52', hemi: 1.15, sun: '#ffb070', sunI: 2.3, az: 200, el: 9, fog: '#d9879a', fogNear: 30, fogFar: 260, skyTop: '#3b3f8f', skyHor: '#ff9a6a', skyLow: '#c76a7a', sunDisc: '#ffd9a0', sunSize: 0.02, glow: '#ff7a4a', sat: 1.12, gain: '#fff4ea', lift: '#0a0410', vig: 0.3, shadowExt: 26, tint: '#fff3ea' },
  horaAzul: { sky: '#8fa6e8', ground: '#3a2c48', hemi: 1.25, sun: '#ff9a5a', sunI: 1.6, az: 160, el: 6, fog: '#6b6aa8', fogNear: 40, fogFar: 320, skyTop: '#1d2560', skyHor: '#e8846a', skyLow: '#5a4a7a', sunDisc: '#ffb070', sunSize: 0.012, glow: '#ff6a4a', sat: 1.1, gain: '#f2f0ff', lift: '#06061a', vig: 0.32, shadowExt: 40, tint: '#f4f0ff', stars: 0.3 },
};
LUZ.noite = { sky: '#5a6aa8', ground: '#20182a', hemi: 0.9, sun: '#9fb0ff', sunI: 0.9, az: 60, el: 40, fog: '#1d2244', fogNear: 30, fogFar: 300, skyTop: '#070a1e', skyHor: '#2a2f5e', skyLow: '#141428', sat: 1.05, gain: '#e8ecff', lift: '#04040c', vig: 0.38, shadowExt: 40, tint: '#e6e8ff', stars: 0.8 };
LUZ.garagem = { sky: '#c8d8e8', ground: '#40404a', hemi: 1.0, sun: '#e8f4ff', sunI: 0.8, az: 90, el: 70, fog: '#20242c', fogNear: 20, fogFar: 120, skyTop: '#070a1e', skyHor: '#2a2f5e', sat: 0.95, gain: '#eef4ff', lift: '#05070c', vig: 0.4, shadowExt: 20, tint: '#eef2ff' };
LUZ.roxo = { sky: '#c8a0e8', ground: '#3a2448', hemi: 1.1, sun: '#ff8a7a', sunI: 1.4, az: 190, el: 4, fog: '#8a5a9a', fogNear: 40, fogFar: 400, skyTop: '#2a1a5e', skyHor: '#ff7a8a', skyLow: '#6a3a7a', sunDisc: '#ffb090', sunSize: 0.015, glow: '#ff5a7a', sat: 1.15, gain: '#fff0f8', lift: '#0a0414', vig: 0.32, shadowExt: 40, tint: '#fff0fa', stars: 0.4 };
let X = {};
export async function init(E) { X.rua = await SETS.rua(E); X.av = SETS.avenida(E); X.q = SETS.quartel(E); X.d = SETS.dutra(E); X.d.caminhao.position.set(10, 0, 7.55); X.d.caminhao.rotation.y = Math.PI; X.d.bitrem.position.set(-40, 0, 7.55); X.d.bitrem.rotation.y = 0; }
const V = [
  ['rua', 'crepusculo', [-3, 1.4, 6.5], [6, 0.6, 1.6], 45],
  ['avenida', 'horaAzul', [-30, 5, 20], [10, 3, -10], 50],
  ['avenida', 'horaAzul', [30, 2.6, 9], [80, 6, 21.5], 45],
  ['avenida', 'horaAzul', [-20, 1.2, 9], [4, 3, 12.6], 40],
  ['quartel', 'noite', [8, 3, 30], [0, 4, 8], 45],
  ['quartel', 'garagem', [-6, 1.6, 4], [-10, 1.8, -10], 55],
  ['dutra', 'noite', [-10, 3, 18], [40, 2, 0], 45],
  ['dutra', 'roxo', [-380, 2, 26], [-400, 1, 40], 50],
];
export function frame(f, E) { const [set, luz, pos, look, fov] = V[f % V.length];
  if (set === 'avenida') { X.av.ovo.position.set(88, X.av.ladeira.h, 32); X.av.ovo.rotation.y = Math.PI; }
  const A = []; for (let i = 0; i < 30; i++) A.push({ c: ['z_abada', 'z_abada2', 'z_abada3', 'z_fada', 'z_gari', 'z_pirata'][i % 6], x: -10 + (i % 10) * 2.2, z: -8 + Math.floor(i / 10) * 2.5, o: { expr: 'zumbiQuieto', dance: (i * 0.17) % 1, L: { sa: 40, ea: 20 }, R: { sa: 50, ea: 10 } } });
  return { set, light: LUZ[luz], cam: { pos, look, fov }, dof: { focus: 12, cinf: 2 }, actors: set === 'avenida' ? A : [], lights: set === 'quartel' ? [{ p: [-10, 7, -4], c: '#e8f4ff', i: 8, d: 30 }, { p: [8, 7, 2], c: '#e8f4ff', i: 8, d: 30 }] : [] }; }
