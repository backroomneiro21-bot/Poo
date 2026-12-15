// Vitrine dos cenários do Ep. 3 (um quadro por vista) — só para conferir modelagem e luz.
import * as SETS from '/ep03/sets.js';
import { LUZ } from '/ep03/luz.js';
let D, SAU, PE, SE, PO, VA;
export async function init(E) { SAU = SETS.saudade(E); D = SETS.dutraN(E); PE = SETS.pedagio(E); SE = SETS.serra(E); PO = SETS.posto(E); VA = SETS.valdo(E);
  const g = VA.telas.g0; g.fillStyle = '#223'; g.fillRect(0, 0, 1024, 576); g.fillStyle = '#e3302a'; g.fillRect(30, 30, 200, 60); g.fillStyle = '#fff'; g.font = '40px Lilita'; g.fillText('AO VIVO', 50, 75); VA.telas.t0.needsUpdate = true;
  const g1 = VA.telas.g1; g1.fillStyle = '#334'; g1.fillRect(0, 0, 1024, 576); E.drawChar3(g1, E.CAST.toninho3, { expr: 'nervous', propR: 'isopor' }); VA.telas.t1.needsUpdate = true; }
const cab = (x, z) => (lx, ly, lz) => [x + lx, ly, z + lz];
export function frame(f, E) {
  const lights = [], actors = []; let set = ['dutraN', 'saudade'], light = LUZ.dutraN, cam;
  const X0 = -8, Z0 = 7.5; SAU.pos(X0, 0, Z0, 0); D.empurra(X0 + 3.4); D.pisca(0.1); const c = cab(X0, Z0);
  if (f === 0) cam = { pos: [70, 26, 14], look: [-60, 0, 2], fov: 42 };
  if (f === 1) { light = LUZ.dutraLua; cam = { pos: [26, 3, 18], look: [-80, 8, 4], fov: 40 }; }
  if (f === 2) cam = { pos: [-2, 2.4, 0.5], look: [-9, 2.6, 6], fov: 38 };
  if (f === 3) { SAU.vidroMari(1); cam = { pos: c(2.6, 3.4, -4.2), look: c(1.8, 3.0, -0.6), fov: 34 };
    actors.push({ c: 'mari3', v3: true, x: c(1.75, 0, -0.62)[0], y: 1.89, z: Z0 - 0.62, s: 1, o: { pose: 'sit', expr: 'smirk', look: 1 } }); }
  if (f >= 4) { light = LUZ.cabineN; lights.push({ p: c(1.8, 3.6, 0), c: '#3d7bff', i: 2.2, d: 4 }, { p: c(2.5, 2.6, -0.5), c: '#6a8cff', i: 0.8, d: 2 }); }
  if (f === 4) { cam = { pos: c(0.95, 2.75, 0.75), look: c(2.6, 2.4, -0.6), fov: 62, near: 0.05 };
    actors.push({ c: 'mari3', v3: true, x: c(1.75, 0, 0)[0], y: 1.89, z: Z0 - 0.6, s: 1, o: { pose: 'sit', expr: 'neutral', propR: 'fonePx' } }, { c: 'toninho3', v3: true, x: c(1.75, 0, 0)[0], y: 1.89, z: Z0 + 0.6, s: 1, o: { pose: 'sit', expr: 'nervous', propL: 'isopor' } }); }
  if (f === 5) cam = { pos: c(2.2, 2.75, 0.1), look: c(2.85, 2.5, -0.2), fov: 55, near: 0.03 };
  if (f === 6) { SAU.temp(0.9); cam = { pos: c(2.0, 2.5, -0.58), look: c(2.45, 2.26, -0.58), fov: 40, near: 0.03 }; }
  if (f === 7) cam = { pos: c(2.6, 2.9, 0.3), look: c(0.8, 2.3, 0), fov: 70, near: 0.05 };
  if (f === 9) cam = { pos: c(1.6, 3.0, 0.2), look: c(2.5, 3.62, 0.3), fov: 60, near: 0.03 };
  if (f === 10) cam = { pos: c(2.45, 2.62, -0.2), look: c(2.85, 2.55, -0.25), fov: 45, near: 0.02 };
  if (f === 4) cam.pos = c(1.0, 2.75, 0.2);
  if (f >= 11 && f <= 14) { set = ['pedagio', 'saudade']; light = LUZ.pedagio; SAU.pos(-0.8, 0, PE.zSau, 0); PE.van.userData.abrir(0.6); PE.gelo.userData.abrir(1); PE.mao(1); PE.sangue(f === 14 ? 1 : 0); PE.cubos.visible = f === 14;
    PE.sacosPos([[-8.2, 0.1, 10.6, 0, 0.4, 0], [-8.8, 0.1, 11.4, 0, 1.2, 0], [-7.6, 0.1, 11.8, 0, 2, 0.2]]); lights.push({ p: [-4, 5.8, 11], c: '#ffb24a', i: 4, d: 18 });
    if (f === 11) cam = { pos: [-34, 9, -8], look: [0, 2, 14], fov: 42 };
    if (f === 12) cam = { pos: [-14, 2.2, 10.8], look: [-6, 1.6, 10.8], fov: 46 };
    if (f === 13) { cam = { pos: [-1.05, 2.45, 8.35], look: [-0.62, 2.1, 10.2], fov: 62, near: 0.03 }; PE.tiao.balanca(1.2); }
    if (f === 14) cam = { pos: [-11.5, 1.8, 10.8], look: [-8.4, 0.2, 10.6], fov: 50 }; }
  if (f >= 15 && f <= 17) { set = ['serra', 'saudade']; light = f === 17 ? LUZ.serraCruz : LUZ.serra; const u = f === 17 ? 0.9 : 0.55; SAU.seguir(SE.curve, u); const p = SE.ponto(u, 0, 0);
    lights.push({ p: SE.ponto(u + 0.02, 0, 2).toArray(), c: '#fff2cc', i: 5, d: 30 });
    if (f === 15) { const q = SE.ponto(u + 0.035, 3.5, 4.5); cam = { pos: q.toArray(), look: [p.x, p.y + 1, p.z], fov: 45 }; }
    if (f === 16) { SE.avalanche(1.4, u - 0.03); const q = SE.ponto(u - 0.09, -3, 3); cam = { pos: q.toArray(), look: SE.ponto(u - 0.04, 0, 1).toArray(), fov: 50 }; }
    if (f === 17) { cam = { pos: [SE.cruzP.x + 3, SE.cruzP.y + 1.5, SE.cruzP.z - 2], look: [SE.cruzP.x, SE.cruzP.y + 0.6, SE.cruzP.z], fov: 45 }; } }
  if (f >= 18 && f <= 20) { set = 'posto'; light = f === 18 ? LUZ.posto : LUZ.conveniencia; PO.portao(f === 18 ? 0.5 : 1);
    if (f === 18) cam = { pos: [-30, 9, -24], look: [0, 3, 20], fov: 48 };
    if (f === 19) { cam = { pos: [-4, 2.3, 32], look: [-12, 1.4, 40], fov: 55 }; lights.push({ p: [-8, 3.6, 37], c: '#fff4e0', i: 3, d: 14 }); }
    if (f === 20) { cam = { pos: [6, 1.6, 33.5], look: [13.6, 0.8, 41.5], fov: 50 }; lights.push({ p: [8, 3.6, 38], c: '#fff4e0', i: 3, d: 14 }); } }
  if (f >= 21) { set = 'valdo'; light = LUZ.valdo; lights.push({ p: [0, 3, 0], c: '#b04aff', i: 3, d: 10 }, { p: [1.9, 1.7, 0.4], c: '#ffffff', i: 2, d: 5 });
    if (f === 21) cam = { pos: [0.5, 1.7, 4.4], look: [0, 1.6, -3.9], fov: 55 };
    if (f === 22) cam = { pos: [3.5, 1.5, 2.5], look: [-5.8, 2.4, 0.4], fov: 50 }; }
  if (f === 8) { set = ['dutraN']; cam = { pos: [-40, 4, 13.5], look: [-60, 0.8, 11.2], fov: 40 }; }
  return { set, light, cam, dof: { focus: 10, cinf: 0 }, actors, lights, ink: 2 };
}
