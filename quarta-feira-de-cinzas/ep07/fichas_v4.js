// estúdio das fichas do Ep. 7: ?c=toninhoCap&modo=vistas (frente, 3/4, perfil, costas) | modo=rostos (5 expressões) | modo=grupo (elenco)
import { add, toon } from '/engine3d/lib3d.js'; import * as P4 from '/engine3d/v4/poses.js'; import { MARCAS } from './base.js';
const P = P4.P, Q = new URLSearchParams(location.search); export const FPS = 30, TOTAL = 60;
const L = { sky: '#ffffff', ground: '#cfc4bc', hemi: 1.25, sun: '#fff4e4', sunI: 1.5, az: 55, el: 48, fog: '#ffffff', fogNear: 200, fogFar: 400, skyTop: '#' + (Q.get('bg') || 'f4ecdf'), skyHor: '#' + (Q.get('bg') || 'f4ecdf'), stars: 0, sat: 1.08, gain: '#ffffff', lift: '#000000', vig: 0, shadowExt: 6, inkFar: 200, rim: '#ffffff', rimK: 0.25 };
export const D = {
  toninhoCap: { v: { ...P.celularD }, seg: { D: 'celular' }, face: 'decidido', r: ['decidido', 'susto', 'preocupado', 'choro', 'gritoBravo'] },
  mari: { v: { ...P.quadril }, face: 'sorriso', r: ['decidido', 'sorriso', 'segura', 'choro', 'sorrisoTriste'] },
  baltazar: { v: { ...P.firme }, face: 'decidido', r: ['decidido', 'gritoBravo', 'medo', 'choro', 'alivio'] },
  helena: { v: { ...P.maosPresas }, seg: { E: 'abracadeira' }, face: 'preocupado', r: ['preocupado', 'medo', 'decidido', 'grito', 'alivio'] },
  kaique: { v: { ...P.joinhaD }, face: 'feliz', r: ['feliz', 'riso', 'susto', 'nojo', 'pranto'] },
  valdo: { v: { ...P.bracosAbertos }, face: 'ironia', r: ['ironia', 'riso', 'surpresa', 'furia', 'gritoBravo'] },
  brutus: { v: { ...P.cruzados }, face: 'triste', r: ['neutro', 'triste', 'preocupado', 'surpresa', 'alivio'] },
  jairzao: { v: { ...P.joinhaD }, face: 'riso', r: ['decidido', 'riso', 'gritoBravo', 'triste', 'choro'] },
  bia: { v: { ...P.seguraFrente, mE: [0.13, 0.86, 0.28], mD: [-0.13, 0.86, 0.28], dE: [-0.2, 0.9, 0.3], dD: [0.2, 0.9, 0.3], nE: [0, 0, -1], nD: [0, 0, -1], maoE: 'pinca', maoD: 'pinca' }, seg: { E: 'desenho' }, face: 'sorriso', r: ['feliz', 'riso', 'surpresa', 'preocupado', 'sorriso'] },
  socorro: { v: { ...P.quadril }, face: 'bravo', r: ['bravo', 'gritoBravo', 'preocupado', 'sorrisoTriste', 'decidido'] },
  kenji: { v: { ...P.parado }, face: 'sorriso', r: ['neutro', 'sorriso', 'alivio', 'susto', 'preocupado'] },
};
export const init = async (E) => { const g = E.set('f'); const p = add(g, new E.THREE.CircleGeometry(30, 48), new E.THREE.ShadowMaterial({ opacity: 0.16, color: '#2b1f1c' }), 0, 0, 0); p.rotation.x = -Math.PI / 2; p.receiveShadow = true; p.userData.dyn = true; p.userData.noink = true; void toon; };
export const frame = (f) => { const t = f / 30, c = Q.get('c') || 'toninhoCap', d = D[c] || D.toninhoCap, modo = Q.get('modo') || 'vistas', st = { t, set: 'f', light: L, ink: 1.4, actors: [], fx: [], lights: [{ p: [0, 2.2, 4], c: '#fff6ea', i: 5, d: 12 }], dof: { focus: 9, cinf: 0 }, ini: 0, bonecos: [] };
  const h = +(Q.get('h') || 1.75);
  if (modo === 'vistas') { const larg = +(Q.get('sx') || 0.95); const v = Math.max(h * 0.60, 1.10), cy = h * 1.13 - v; st.cam = { pos: [0, cy, 12.4], look: [0, cy, 0], fov: 2 * Math.atan(v / 12.4) * 57.3 }; [0, 0.72, Math.PI / 2, Math.PI].forEach((y, i) => st.bonecos.push({ c, id: 'v' + i, x: (i - 1.5) * larg, y: 0, z: 0, yaw: y, t: 1, pose: { ...d.v, bal: 0 }, face: d.face, seg: d.seg, semPisca: true, parado: true, bolsa: c === 'toninhoCap' })); }
  else if (modo === 'rostos') { const k = h * 0.80; st.cam = { pos: [0, k, 9], look: [0, k, 0], fov: +(Q.get('fov') || 13.5) }; d.r.forEach((e, i) => st.bonecos.push({ c: Q.get('c2') && i >= 3 ? Q.get('c2') : c, id: 'r' + i, x: (i - 2) * 0.76, y: 0, z: 0, yaw: -(i - 2) * 0.08 + 0.22, t: 1, pose: { ...P.parado, bal: 0 }, face: e, semPisca: true, parado: true, bolsa: false, marcas: Q.get('lodo') && i >= 2 ? MARCAS.lodo : Q.get('ral') && i === 4 ? MARCAS.ralado : undefined })); }
  else { const G = ['kenji', 'socorro', 'brutus', 'valdo', 'helena', 'toninhoCap', 'mari', 'bia', 'baltazar', 'kaique', 'jairzao']; st.cam = { pos: [0, 1.35, 13], look: [0, 1.02, 0], fov: 20.5 }; G.forEach((q, i) => st.bonecos.push({ c: q, id: 'g' + i, x: (i - 5) * 0.74, y: 0, z: i % 2 ? 0.25 : -0.25, yaw: -(i - 5) * 0.05, t: 1, pose: { ...(q === 'socorro' ? P.quadril : D[q].v), bal: 0 }, face: D[q].face, seg: q === 'socorro' ? undefined : D[q].seg, semPisca: true, parado: true })); }
  return st; };
