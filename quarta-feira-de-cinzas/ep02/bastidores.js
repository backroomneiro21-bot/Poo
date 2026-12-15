// Bastidores do Ep. 2 (para o making-of): usa a história de verdade (story.js), mas troca a câmera por órbitas
// em volta dos cenários e desliga camadas do motor para mostrar como cada quadro é montado:
//   wire  = só a malha (wireframe)        clay  = massinha cinza com luz e sombra
//   cor   = cores e texturas, sem contorno tinta = + contorno de tinta (o "traço" de desenho)
//   atores = + personagens (cartões 2D)   fx = + efeitos (ovos, fumaça, confete)
//   final = + foco, granulado, legenda e HUD (o quadro que vai pro vídeo)
// node engine3d/render.mjs /ep02/bastidores.js <pasta> 0 99999
import * as B from './story.js';
export const FPS = 30;
const J = [];
const liso = (u) => u * u * (3 - 2 * u);
const orbita = (base, modo, [cx, cy, cz], R, h, a0, a1, n, fov = 40, extra = {}) => {
  for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * liso(i / (n - 1));
    J.push({ base, modo, cam: { pos: [cx + R * Math.cos(a), cy + h, cz + R * Math.sin(a)], look: [cx, cy, cz], fov }, ...extra }); } };
const giro = (base, modo, pos, [cx, cy, cz], r, a0, a1, n, fov = 50) => {
  for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * liso(i / (n - 1)); J.push({ base, modo, cam: { pos, look: [cx + r * Math.cos(a), cy, cz + r * Math.sin(a)], fov } }); } };
const trilho = (base, modo, p0, p1, l0, l1, n, fov = 45) => {  // câmera num trilho (de p0 a p1), mirando de l0 a l1
  const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  for (let i = 0; i < n; i++) { const u = liso(i / (n - 1)); J.push({ base, modo, cam: { pos: mix(p0, p1, u), look: mix(l0, l1, u), fov }, semhud: true }); } };
const R = Math.PI / 180;
// 1) Avenida Brasil, a mesma órbita 4 vezes (wire, clay, cor, final): o making-of passa uma cortina entre elas
export const SECOES = {};
for (const m of ['wire', 'clay', 'cor', 'final']) { SECOES['orbita_' + m] = J.length; orbita(4480, m, [38, 2, 14], 78, 34, 200 * R, 330 * R, 180, 42, { semhud: true }); }
// 2) os outros cenários (finais, com personagens)
SECOES.rua = J.length; trilho(1918, 'final', [-24, 22, 12], [-6, 10, 7], [10, 2, -5], [6, 1.5, -2], 90, 42);
SECOES.quartel = J.length; trilho(5524, 'final', [-9.5, 2.6, 2.2], [-6.5, 2.1, 0.8], [-3, 1.4, -4], [0.5, 1.4, -6.4], 90, 48);
SECOES.dutra = J.length; orbita(7088, 'final', [-390, 1.3, 12], 26, 8, 60 * R, 130 * R, 90, 45, { semhud: true });
// 3) camada por camada, em quadros reais do episódio
SECOES.camadas_ovo = J.length; for (const m of ['wire', 'clay', 'cor', 'tinta', 'atores', 'fx', 'final']) J.push({ base: 4480, modo: m });
SECOES.camadas_choro = J.length; for (const m of ['wire', 'clay', 'cor', 'tinta', 'atores', 'fx', 'final']) J.push({ base: 7088, modo: m });
export const TOTAL = J.length;

let WIRE, CLAY;
export async function init(E) {
  await B.init(E); const T = E.THREE;
  WIRE = new T.MeshBasicMaterial({ color: '#58d0ff', wireframe: true });
  CLAY = new T.MeshLambertMaterial({ color: '#efe9df', emissive: '#2b2733' });
}
export function frame(f, E) {
  const j = J[f]; const S = B.frame(j.base, E); const m = j.modo;
  E.scene.overrideMaterial = null; E.sky.visible = true; E.scene.background = null;
  if (j.cam) { S.cam = { ...j.cam, roll: 0 }; S.blur = [0, 0]; }
  if (m === 'wire' || m === 'clay') { E.scene.overrideMaterial = m === 'wire' ? WIRE : CLAY; E.sky.visible = false; E.scene.background = new E.THREE.Color(m === 'wire' ? '#0a0f1e' : '#4a4556'); }
  if (['wire', 'clay', 'cor'].includes(m)) S.ink = 0;
  if (['wire', 'clay', 'cor', 'tinta'].includes(m)) S.actors = [];
  if (m !== 'fx' && m !== 'final') S.fx = [];
  if (m !== 'final' || j.semhud) { S.hud = null; S.dof = { focus: 10, cinf: 0 }; S.flash = 0; }
  if (m === 'wire' || m === 'clay') S.grain = 0;
  return S;
}
