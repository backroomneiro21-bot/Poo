// cenário do mod FNF renderizado com o motor 3D da série: a Rua da Folia vista de frente (lado do Açaí do Bigode)
// parâmetros na URL: &luz=tarde|roxo &az=<graus> &x=<posição na rua> &fov=<graus>
export const TOTAL = 4, FPS = 30;
const Q = new URLSearchParams(location.search);
const TARDE = { sky: '#cfe6ff', ground: '#6a6a70', hemi: 1.3, sun: '#fff1d8', sunI: 2.0, az: +(Q.get('az') ?? 20), el: 42, fog: '#cfe2f5', fogNear: 60, fogFar: 420,
  skyTop: '#3d8fe0', skyHor: '#bfe0ff', skyLow: '#9ab8d8', sunDisc: '#fff6d8', sunSize: 0.01, glow: '#ffe2b0', sat: 1.12, gain: '#fffaf0', lift: '#05060a', vig: 0.12, shadowExt: 30, tint: '#fffaf2' };
const ROXO = { sky: '#c8a0e8', ground: '#3a2448', hemi: 1.15, sun: '#ff8a7a', sunI: 1.5, az: +(Q.get('az') ?? 20), el: 8, fog: '#8a5a9a', fogNear: 40, fogFar: 400,
  skyTop: '#2a1a5e', skyHor: '#ff7a8a', skyLow: '#6a3a7a', sunDisc: '#ffb090', sunSize: 0.015, glow: '#ff5a7a', sat: 1.15, gain: '#fff0f8', lift: '#0a0414', vig: 0.25, shadowExt: 30, tint: '#f4e8ff' };
export async function init(E) { const rua = await E.loadGLB('/engine3d/sets/rua.glb'); E.set('rua').add(rua); }
export function frame(f, E) {
  const x = +(Q.get('x') ?? -6), az = [20, 60, 330, 0][f % 4];
  const L = { ...(Q.get('luz') === 'roxo' ? ROXO : TARDE) }; if (!Q.get('az')) L.az = az;
  return { set: 'rua', light: L, cam: { pos: [x, 2.2, 5.8], look: [x, 3.3, -7], fov: +(Q.get('fov') ?? 52), roll: 0 }, dof: { focus: 12, cinf: 0 }, actors: [], fx: [], grain: 0.003 };
}
