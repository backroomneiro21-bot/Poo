// Vitrine dos veículos v3 (estúdio) — teste e turntable.
import * as THREE from 'three';
import * as V3 from '/engine3d/lib3d_v3.js';
export const TOTAL = 8, FPS = 30;
const LUZ = { estudio: { sky: '#f4ecdc', ground: '#6a5a50', hemi: 1.35, sun: '#fff2dc', sunI: 2.1, az: 210, el: 38, fog: '#e8dcc6', fogNear: 60, fogFar: 260, skyTop: '#c8d8ee', skyHor: '#f4e6cc', skyLow: '#d8c8b0', sat: 1.08, gain: '#fffaf2', lift: '#0a0808', vig: 0.28, shadowExt: 18, tint: '#ffffff' } };
let X = {};
export async function init(E) { const S = E.set('estudio'); const { add, box, toon } = E.L3;
  add(S, new THREE.CircleGeometry(200, 48), toon('#d9cdb8'), 0, 0, 0, { cast: false }).rotation.x = -Math.PI / 2;
  X.bit = V3.bitremSaudade(S); X.bit.position.set(0, 0, 0);
  X.gelo = V3.caminhaoGelo(S, { abertas: 0.85, sangue: true }); X.gelo.position.set(0, 0, 14);
  X.heli = V3.helicopteroValdo(S); X.heli.position.set(0, 0, 28);
  X.suv = V3.suvVip(S, { portaAberta: true }); X.suv.position.set(0, 0, 38);
  X.boi = V3.caminhaoBoiBom(S, { abertas: 0.6 }); X.boi.position.set(0, 0, 50);
  X.moto = V3.motoCG(S, { bau: 'REI DO', bauSub: 'CORREDOR', bauCor: '#1a1a20', bauFg: '#f5c63a', cor: '#1a1a20' }); X.moto.position.set(0, 0, 62);
  X.moto2 = V3.motoCG(S, { bau: 'RAPIDINHO', bauSub: 'entregas', cor: '#c8322b' }); X.moto2.position.set(0, 0, 64);
  X.trio = V3.trioEletrico(S); X.trio.position.set(0, 0, 78);
}
const C = [ // [pos, look, fov]
  [[12, 4.5, 10], [-6, 2.2, 0], 42], [[-20, 5, 10], [-10, 2.2, 0], 40],
  [[9, 3.5, 22], [-1.2, 1.9, 14], 40], [[-12, 3.2, 20], [-3, 1.8, 14], 40],
  [[8, 4, 35], [-1.5, 2.2, 28], 40], [[7, 2.6, 43], [0, 1.1, 38], 40],
  [[10, 4.5, 56], [-5, 2.3, 50], 44], [[3.2, 1.5, 66], [0, 0.8, 63], 38],
];
export function frame(f, E) { const [pos, look, fov] = C[f % C.length]; if (f === 8) {}
  return { set: 'estudio', light: LUZ.estudio, cam: { pos, look, fov }, dof: { focus: 12, cinf: 0 }, actors: [] }; }
