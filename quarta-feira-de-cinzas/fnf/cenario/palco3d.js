// cenário do mod FNF renderizado com o motor 3D da série: a Rua da Folia vista de frente (lado do palco)
export const TOTAL = 8, FPS = 30;
const TARDE = { sky: '#cfe6ff', ground: '#6a6a70', hemi: 1.25, sun: '#fff1d8', sunI: 2.1, az: 210, el: 38, fog: '#cfe2f5', fogNear: 60, fogFar: 420,
  skyTop: '#3d8fe0', skyHor: '#bfe0ff', skyLow: '#9ab8d8', sunDisc: '#fff6d8', sunSize: 0.01, glow: '#ffe2b0', sat: 1.12, gain: '#fffaf0', lift: '#05060a', vig: 0.18, shadowExt: 30, tint: '#fffaf2' };
const ROXO = { sky: '#c8a0e8', ground: '#3a2448', hemi: 1.1, sun: '#ff8a7a', sunI: 1.4, az: 190, el: 4, fog: '#8a5a9a', fogNear: 40, fogFar: 400,
  skyTop: '#2a1a5e', skyHor: '#ff7a8a', skyLow: '#6a3a7a', sunDisc: '#ffb090', sunSize: 0.015, glow: '#ff5a7a', sat: 1.15, gain: '#fff0f8', lift: '#0a0414', vig: 0.32, shadowExt: 30, tint: '#f4e8ff' };
export async function init(E) { const rua = await E.loadGLB('/engine3d/sets/rua.glb'); E.set('rua').add(rua); }
const VISTAS = [
  { pos: [0, 2.2, 9], look: [0, 2.6, -7] }, { pos: [8, 2.2, 9], look: [8, 2.6, -7] }, { pos: [-8, 2.2, 9], look: [-8, 2.6, -7] }, { pos: [16, 2.2, 9], look: [16, 2.6, -7] },
  { pos: [0, 2.2, -9], look: [0, 2.6, 7] }, { pos: [8, 2.2, -9], look: [8, 2.6, 7] }, { pos: [-8, 2.2, -9], look: [-8, 2.6, 7] }, { pos: [16, 2.2, -9], look: [16, 2.6, 7] },
];
export function frame(f, E) {
  const v = (globalThis.VISTA_FNF ?? VISTAS[f % VISTAS.length]), roxo = globalThis.ROXO_FNF;
  return { set: 'rua', light: roxo ? ROXO : TARDE, cam: { pos: v.pos, look: v.look, fov: v.fov ?? 40, roll: 0 }, dof: { focus: 12, cinf: 0 }, actors: [], fx: [], grain: 0.004 };
}
