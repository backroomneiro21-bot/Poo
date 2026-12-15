// teste do motor 3D: rua do bloco no crepúsculo, com elenco e horda
export const TOTAL = 90, FPS = 30;
const LUZ = { sky: '#ffc9a8', ground: '#5a3c52', hemi: 1.15, sun: '#ffb070', sunI: 2.3, az: 200, el: 9, fog: '#d9879a', fogNear: 30, fogFar: 260,
  skyTop: '#3b3f8f', skyHor: '#ff9a6a', skyLow: '#c76a7a', sunDisc: '#ffd9a0', sunSize: 0.02, glow: '#ff7a4a', sat: 1.12, gain: '#fff4ea', lift: '#0a0410', vig: 0.3, shadowExt: 26, tint: '#fff3ea' };
export async function init(E) {
  const rua = await E.loadGLB('/engine3d/sets/rua.glb'); E.set('rua').add(rua);
}
export function frame(f, E) {
  const t = f / 30, A = [];
  const P = (c, x, z, o = {}, extra = {}) => A.push({ c, x, z, o, ...extra });
  P('toninho', 2.0, 1.0, { expr: 'worried', run: (t * 1.6) % 1, dir: 1, R: { sa: 30 + 25 * Math.sin(t * 10), ea: -100 }, L: { sa: 30 - 25 * Math.sin(t * 10), ea: -100 } });
  P('helena', 0.8, 0.2, { expr: 'determined', L: 'hold', R: 'hang' });
  P('zefa', -0.4, 1.2, { expr: 'determined', R: { sa: 150, ea: 20, name: 'free' }, propR: 'pan' });
  P('baltazar', 3.2, -0.6, { expr: 'serious', R: 'point', L: 'hang' });
  P('kaique', 1.4, 1.9, { expr: 'holdtears', R: 'holdUp', propR: 'celular' }, { tears: 0.4 });
  const Z = ['z_abada', 'z_abada2', 'z_abada3', 'z_abada4', 'z_fada', 'z_pirata', 'z_gari', 'z_marinheiro', 'rose', 'jussara'];
  for (let i = 0; i < 22; i++) P(Z[i % Z.length], 14 + (i % 6) * 2.1 + Math.sin(i * 3.1) * 0.8, -3 + Math.floor(i / 6) * 1.9 + Math.cos(i) * 0.5, { expr: i % 3 ? 'zumbiDanca' : 'zumbi', dance: (t * 1.2 + i * 0.13) % 1, L: 'up', R: { sa: 110 + 30 * Math.sin(t * 6 + i), ea: 30 } });
  const fx = [];
  for (let k = 0; k < 40; k++) { const u = ((t * 0.25 + k / 40) % 1); fx.push({ p: [22 + Math.sin(k) * 1.5 + u * 3, 2 + u * 14, -8 + Math.cos(k * 2) * 1.2], s: 2 + u * 5, cel: 1, col: '#4a3a4a', a: 0.5 * (1 - u), rot: k }); }
  for (let k = 0; k < 14; k++) { const u = ((t * 1.4 + k / 14) % 1); fx.push({ p: [22 + Math.sin(k * 5) * 0.8, 0.5 + u * 2.2, -8 + Math.cos(k * 3) * 0.5], s: 1.6 * (1 - u * 0.6), cel: 8, col: '#ffffff', a: 1 - u, add: true }); }
  for (let k = 0; k < 80; k++) { const u = ((t * 0.2 + k / 80) % 1); fx.push({ p: [-2 + (k * 7.3) % 30, 6 - u * 6, -3 + (k * 3.7) % 7], s: 0.12, cel: 3, col: ['#e0413a', '#f5d23a', '#3d8fd6', '#58a845', '#c05bd6'][k % 5], rot: t * 3 + k }); }
  return { set: 'rua', light: LUZ, cam: { pos: [-4.5 + t * 0.4, 1.55, 4.2], look: [4, 1.3, -0.4], fov: 42, roll: -1.5 }, dof: { focus: 6.5, cinf: 5 },
    lights: [{ p: [22, 1.5, -8], c: '#ff8a3a', i: 6, d: 18 }], actors: A, fx,
    hud: (g) => { g.font = '42px Lilita'; g.lineWidth = 9; g.strokeStyle = '#000'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.strokeText('TESTE DO MOTOR 3D', 640, 660); g.fillText('TESTE DO MOTOR 3D', 640, 660); } };
}
