// Cenários 3D do Ep. 4 "Zona Segura VIP": painel de LED na Dutra, Shopping Resende por fora (fachada, estacionamento com
// holofotes, barricada de carrinhos, heliponto com o helicóptero do Valdo, a cidade apagada e a horda) e por dentro (átrio de dois
// andares, escadas rolantes, palco "Valdo Summit", banca ZUMBI ZERO, farmácia, autopeças, Quarentena VIP, praça de alimentação).
// Reaproveita do Ep. 3: a Saudade, a Dutra, o Posto Rainha da Serra (flashback) e o escritório do Valdo.
import * as THREE from 'three';
import * as L3 from '/engine3d/lib3d.js';
import * as V3 from '/engine3d/lib3d_v3.js';
import { barra, halos, facho, carroN } from '/ep03/sets.js';
export { saudade, dutraN, posto, valdo, halos, facho, barra, fotoTex } from '/ep03/sets.js';
const { add, box, cyl, sph, rbox, toon, glowM, texM, placa, placaTex, arvore, fio, T, P } = L3;
const { grp, dyn, adesivo, TX, M, vidroT } = V3;
const PI = Math.PI, rng = P.rng;

// ---------------- utilidades ----------------
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const memo = new Map(); const uma = (k, fn) => (memo.has(k) ? memo.get(k) : (memo.set(k, fn()), memo.get(k)));
const tex = (c, clamp = true) => { const t = P.tex(c); if (clamp) t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const txt = (g, s, x, y, size, fill, { font = 'Lilita', stroke = null, lw = 0, align = 'center', peso = '' } = {}) => { g.font = `${peso} ${size}px ${font}, sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
  if (lw) { g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const ajusta = (g, s, max, size, font = 'Lilita') => { g.font = `${size}px ${font}, sans-serif`; const w = g.measureText(s).width; return w > max ? Math.floor(size * max / w) : size; };
const basic = (map, extra = {}) => new THREE.MeshBasicMaterial({ map, fog: true, ...extra });
const tela = (parent, map, w, h, x, y, z, ry = 0, extra = {}) => { const m = add(parent, new THREE.PlaneGeometry(w, h), basic(map, extra), x, y, z, { cast: false }); m.rotation.y = ry; m.userData.noink = true; return m; };
const ouro = () => toon('#e8b23a'), roxoLed = () => glowM('#b04aff');
const ledGrade = (g, W, H, p = 6, a = 0.32) => { g.fillStyle = `rgba(0,0,0,${a})`; for (let x = 0; x < W; x += p) g.fillRect(x, 0, 1.4, H); for (let y = 0; y < H; y += p) g.fillRect(0, y, W, 1.4); };

// ---------------- texturas ----------------
// painel de LED da estrada: a cara do Valdo + a oferta
const painelTex = (E) => uma('painelLED', () => { const [c, g] = cv(1024, 512); const gr = g.createRadialGradient(300, 260, 40, 420, 260, 700); gr.addColorStop(0, '#7a2fd0'); gr.addColorStop(0.6, '#3a0e6a'); gr.addColorStop(1, '#12041f'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  for (let k = 0; k < 18; k++) { g.save(); g.translate(250, 300); g.rotate(k / 18 * PI * 2); g.fillStyle = k % 2 ? 'rgba(245,198,58,0.10)' : 'rgba(176,74,255,0.12)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(700, -60); g.lineTo(700, 60); g.fill(); g.restore(); }
  g.save(); g.translate(250, 800); g.scale(0.98, 0.98); E.drawChar3(g, E.CAST.valdo3, { expr: 'smugsmile', R: 'up', L: 'hip' }); g.restore();
  txt(g, 'ZONA SEGURA', 720, 70, 78, '#f5c63a', { stroke: '#3a0a10', lw: 10 }); txt(g, 'VIP', 720, 168, 150, '#ffffff', { stroke: '#5a1a8a', lw: 14 });
  txt(g, 'SHOPPING RESENDE · KM 140', 720, 262, 40, '#ffe9a8', { font: 'Nunito', peso: '900' });
  ['GELO', 'COMIDA', 'AR-CONDICIONADO', 'FARMÁCIA'].forEach((s, i) => txt(g, '✔ ' + s, 560 + (i % 2) * 230, 318 + Math.floor(i / 2) * 44, 30, '#ffffff', { font: 'Nunito', peso: '900', align: 'left' }));
  g.fillStyle = '#f5c63a'; rr(g, 548, 410, 360, 70, 35); g.fill(); txt(g, 'R$ 9.999 NO PIX', 728, 447, 44, '#2a0a4a');
  ledGrade(g, 1024, 512, 5, 0.28); return tex(c); });
const letreiroTex = () => uma('letreiroShop', () => { const [c, g] = cv(2048, 300); g.clearRect(0, 0, 2048, 300); g.shadowColor = '#fff6e0'; g.shadowBlur = 30;
  txt(g, 'SHOPPING RESENDE', 1024, 160, 220, '#fffaf0', { stroke: '#2a2a3a', lw: 8 }); return tex(c); });
const faixaVipTex = () => uma('faixaVip', () => { const [c, g] = cv(2048, 200); g.fillStyle = '#1a0630'; g.fillRect(0, 0, 2048, 200);
  txt(g, '★ ZONA SEGURA VIP ★  GELO · COMIDA · AR-CONDICIONADO · FARMÁCIA  ★  R$ 9.999 NO PIX ★', 1024, 104, 92, '#f5c63a', { stroke: '#b04aff', lw: 6 }); ledGrade(g, 2048, 200, 6, 0.3); return tex(c); });
const fachadaTex = () => uma('fachadaShop', () => { const [c, g] = cv(512, 512); g.fillStyle = '#d9d2c4'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(70,60,50,0.35)'; g.lineWidth = 3;
  for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, 512); g.moveTo(0, k * 128); g.lineTo(512, k * 128); g.stroke(); }
  const r = rng(12); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '60,50,40' : '255,255,255'},${0.05 + r() * 0.08})`; g.fillRect(r() * 512, r() * 512, 3, 3); } return c; });
const pisoTex = () => uma('pisoShop', () => { const [c, g] = cv(512, 512); const r = rng(77); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = 228 - ((x + y) % 2) * 14 + Math.floor(r() * 8); g.fillStyle = `rgb(${v},${v - 6},${v - 18})`; g.fillRect(x * 128, y * 128, 128, 128);
    g.strokeStyle = 'rgba(160,140,110,0.25)'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); let px = x * 128 + r() * 128, py = y * 128; g.moveTo(px, py); for (let s = 0; s < 6; s++) { px += (r() - 0.5) * 40; py += 22; g.lineTo(px, py); } g.stroke(); } }
  g.strokeStyle = 'rgba(120,100,80,0.5)'; g.lineWidth = 3; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, 512); g.moveTo(0, k * 128); g.lineTo(512, k * 128); g.stroke(); } return c; });
const tapeteTex = () => uma('tapeteRoxo', () => { const [c, g] = cv(128, 512); g.fillStyle = '#4a1a7a'; g.fillRect(0, 0, 128, 512); g.fillStyle = '#e8b23a'; g.fillRect(0, 0, 10, 512); g.fillRect(118, 0, 10, 512); for (let y = 20; y < 512; y += 64) { g.beginPath(); g.moveTo(64, y); g.lineTo(84, y + 20); g.lineTo(64, y + 40); g.lineTo(44, y + 20); g.fill(); } return c; });
const lojaTex = (l1, l2, bg, fg, sim = '') => uma('lj' + l1, () => { const [c, g] = cv(1024, 200); const gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, bg); gr.addColorStop(1, '#00000033'); g.fillStyle = bg; g.fillRect(0, 0, 1024, 200); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, 160, 1024, 40);
  if (sim === 'cruz') { g.fillStyle = fg; g.fillRect(60, 60, 80, 24); g.fillRect(88, 32, 24, 80); } if (sim === 'pneu') { g.strokeStyle = fg; g.lineWidth = 16; g.beginPath(); g.arc(100, 85, 46, 0, 7); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(100, 85, 20, 0, 7); g.stroke(); }
  if (sim === 'v') txt(g, 'V', 100, 90, 130, '#f5c63a', { stroke: '#2a0a4a', lw: 8 });
  txt(g, l1, sim ? 580 : 512, 78, ajusta(g, l1, sim ? 760 : 940, 96), fg, { stroke: 'rgba(0,0,0,0.35)', lw: 6 }); if (l2) txt(g, l2, sim ? 580 : 512, 152, 40, fg, { font: 'Nunito', peso: '900' }); return tex(c); });
const precoTex = (s, bg = '#f5c63a', fg = '#c0242a') => uma('pr' + s + bg, () => { const [c, g] = cv(256, 128); g.fillStyle = bg; rr(g, 4, 4, 248, 120, 18); g.fill(); g.strokeStyle = '#1a1620'; g.lineWidth = 5; g.stroke(); txt(g, s, 128, 68, ajusta(g, s, 220, 64), fg); return tex(c); });
const zzTex = () => uma('zumbiZero', () => { const [c, g] = cv(1024, 320); const gr = g.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, '#5a1a9a'); gr.addColorStop(1, '#2a0a4a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 320);
  for (let i = 0; i < 160; i++) { g.fillStyle = ['#f5c63a', '#ff7ae0', '#ffffff'][i % 3]; g.globalAlpha = 0.6; g.fillRect((i * 97) % 1024, (i * 53) % 320, 5, 5); } g.globalAlpha = 1;
  txt(g, 'ZUMBI ZERO', 512, 110, 150, '#f5c63a', { stroke: '#1a0630', lw: 14 }); txt(g, 'BORRIFOU, PROTEGEU! · R$ 999', 512, 240, 64, '#ffffff', { font: 'Nunito', peso: '900' }); return tex(c); });
const quarTex = () => uma('quarentena', () => { const [c, g] = cv(1024, 200); g.fillStyle = '#f2efe6'; g.fillRect(0, 0, 1024, 200); g.fillStyle = '#c0242a'; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 174, 1024, 26);
  txt(g, 'QUARENTENA VIP', 512, 86, 100, '#2a0a4a'); txt(g, 'CLIENTES EM OBSERVAÇÃO · NÃO BATA NO VIDRO', 512, 148, 36, '#c0242a', { font: 'Nunito', peso: '900' }); return tex(c); });
const summitTex = () => uma('summit', () => { const [c, g] = cv(1024, 460); const gr = g.createRadialGradient(512, 230, 30, 512, 230, 600); gr.addColorStop(0, '#8a3ae0'); gr.addColorStop(0.5, '#3a0e6a'); gr.addColorStop(1, '#0c0418'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 460);
  for (let k = 0; k < 24; k++) { g.save(); g.translate(512, 230); g.rotate(k / 24 * PI * 2); g.fillStyle = k % 2 ? 'rgba(245,198,58,0.13)' : 'rgba(255,255,255,0.05)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(800, -50); g.lineTo(800, 50); g.fill(); g.restore(); }
  txt(g, 'VALDO', 512, 150, 190, '#f5c63a', { stroke: '#2a0a4a', lw: 14 }); txt(g, 'SUMMIT', 512, 290, 120, '#ffffff', { stroke: '#2a0a4a', lw: 10 }); txt(g, 'MENTALIDADE DE CURA · 2026', 512, 395, 44, '#ffe9a8', { font: 'Nunito', peso: '900' }); ledGrade(g, 1024, 460, 6, 0.3); return tex(c); });
const comidaTex = (s, bg) => lojaTex(s, null, bg, '#ffffff');
const prateleiraTex = (seed, cores) => uma('prat' + seed, () => { const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 5; row++) { g.fillStyle = '#c9ced6'; g.fillRect(0, row * 102 + 92, 512, 10); for (let k = 0; k < 12; k++) { const w = 26 + r() * 10, h = 40 + r() * 40; g.fillStyle = cores[Math.floor(r() * cores.length)]; g.fillRect(k * 42 + 6, row * 102 + 92 - h, w, h); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(k * 42 + 10, row * 102 + 98 - h, w - 8, 8); } } return tex(c); });
const hTex = () => uma('heliH', () => { const [c, g] = cv(512, 512); g.fillStyle = '#2a2a32'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#f5c63a'; g.lineWidth = 22; g.beginPath(); g.arc(256, 256, 220, 0, 7); g.stroke();
  txt(g, 'H', 256, 268, 300, '#ffffff'); g.strokeStyle = '#b04aff'; g.lineWidth = 8; g.beginPath(); g.arc(256, 256, 244, 0, 7); g.stroke(); return tex(c); });
const gradeCarrinho = () => uma('gradeCar', () => { const [c, g] = cv(128, 128); g.clearRect(0, 0, 128, 128); g.strokeStyle = '#c9ced6'; g.lineWidth = 5; for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(k * 16, 0); g.lineTo(k * 16, 128); g.moveTo(0, k * 16); g.lineTo(128, k * 16); g.stroke(); } return tex(c, false); });
const degrauTex = () => uma('degrau', () => { const [c, g] = cv(64, 64); g.fillStyle = '#3a3c44'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#5a5d68'; for (let k = 0; k < 8; k++) g.fillRect(k * 8, 0, 3, 64); g.fillStyle = '#f5c63a'; g.fillRect(0, 0, 64, 4); const t = P.tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
const sangueTex = () => uma('sangueRing', () => { const [c, g] = cv(256, 256), r = rng(9); g.clearRect(0, 0, 256, 256); g.fillStyle = 'rgba(150,10,24,0.95)';
  for (let k = 0; k < 26; k++) { const x = 60 + r() * 140, y = 50 + r() * 140, s = 4 + r() * 20; g.beginPath(); g.ellipse(x, y, s, s * (0.6 + r()), r() * 3, 0, 7); g.fill(); if (r() < 0.5) g.fillRect(x - 2, y, 4, 20 + r() * 50); } return tex(c); });

// ---------------- painel de LED na beira da Dutra ----------------
export function painelLED(E) {
  const S = E.set('dutraN'); const g = grp(S, 0, 0, 24); dyn(g); const aco = toon('#5a5d68');
  for (const s of [-1, 1]) add(g, cyl(0.35, 0.42, 9, 12), aco, s * 4, 4.5, 0);
  add(g, box(12.6, 6.6, 0.5), toon('#16141c'), 0, 11.8, -0.1); for (const s of [-1, 1]) add(g, box(12.6, 0.2, 0.9), aco, 0, 11.8 + s * 3.35, 0.1);
  add(g, box(10, 0.15, 1.2), aco, 0, 8.4, 0.4); // passarela de manutenção
  const mat = basic(painelTex(E), { fog: false }); const face = add(g, new THREE.PlaneGeometry(12, 6), mat, 0, 11.8, 0.16, { cast: false }); face.userData.noink = true;
  const brilho = halos(g, [[0, 11.8, 1.5]], '#b04aff', 26, 0.0);
  g.rotation.y = -1.95; const X = { g, liga: (k) => { mat.color.setScalar(0.05 + 0.95 * k); brilho.material.opacity = 0.55 * k; } }; X.liga(0); return X;
}

// ---------------- carrinho de supermercado ----------------
const carrinho = (p, x, y, z, ry = 0, tomb = 0) => { const g = grp(p, x, y, z, ry); g.rotation.z = tomb; const ac = M.aco, gm = toon('#ffffff', { map: gradeCarrinho(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide });
  const cesto = add(g, box(0.92, 0.48, 0.56), gm, 0, 0.78, 0, { cast: false }); cesto.userData.noink = true; add(g, box(0.95, 0.04, 0.58), ac, 0, 1.03, 0); add(g, box(0.7, 0.03, 0.5), ac, 0.05, 0.3, 0);
  for (const [a, b] of [[-0.42, -0.24], [-0.42, 0.24], [0.4, -0.24], [0.4, 0.24]]) { barra(g, ac, [a, 0.12, b], [a * 0.95, 0.55, b], 0.015, 5); add(g, cyl(0.06, 0.06, 0.04, 10), M.preto, a, 0.06, b).rotation.x = PI / 2; }
  add(g, cyl(0.025, 0.025, 0.6, 8), toon('#c0242a'), -0.52, 1.1, 0).rotation.x = PI / 2; barra(g, ac, [-0.46, 1.02, -0.26], [-0.52, 1.1, -0.28], 0.015, 5); barra(g, ac, [-0.46, 1.02, 0.26], [-0.52, 1.1, 0.28], 0.015, 5); return g; };

// ---------------- SHOPPING RESENDE (por fora e por dentro, um cenário só) ----------------
// planta (metros): fachada em z = 8 olhando para +z (estacionamento); prédio x ∈ [-26, 26], z ∈ [-24, 8]; mezanino y = 5; teto y = 10.4
// vão do átrio x ∈ [-11, 11], z ∈ [-15, 3]; escadas rolantes do mezanino direito (x = 11, y = 5) até x = 0.5 no térreo
export const ESC = { x0: 0.5, x1: 11, y1: 5, zs: [-10.2, -8.6] };
export const escY = (x) => Math.max(0, Math.min(ESC.y1, (x - ESC.x0) / (ESC.x1 - ESC.x0) * ESC.y1));
export function shopping(E) {
  const S = E.set('shop'), st = new THREE.Group(), X = {}, r = rng(404);
  const parede = toon('#efe9de'), madeira = toon('#8a5a36'), escuro = toon('#2a2830'), cromo = M.cromo, roxo = roxoLed(), dour = ouro();
  const NC = { cast: false };
  // --- chão: estacionamento de asfalto lá fora, mármore dentro
  add(st, box(420, 0.1, 360), texM(T.asfalto(44), 60, 50, '#8a8a92'), 0, -0.09, 120, NC);
  add(st, box(52, 0.1, 32), texM(pisoTex(), 10, 6), 0, -0.04, -8, NC);
  add(st, box(3.2, 0.012, 20), toon('#ffffff', { map: P.tex(tapeteTex(), 1, 6) }), 0, 0.02, -1, NC); // tapete roxo da porta até a escada
  for (let x = -52; x <= 52; x += 3.2) for (const z of [36, 48.6, 61.2, 73.8]) { add(st, box(0.12, 0.012, 5), toon('#e8e4d6'), x, 0.005, z, NC); }
  add(st, box(120, 0.012, 0.15), toon('#f5c63a'), 0, 0.006, 42.3, NC); add(st, box(120, 0.012, 0.15), toon('#f5c63a'), 0, 0.006, 67.5, NC);
  add(st, box(70, 0.25, 3.5), toon('#bdb6a8'), 0, 0.1, 9.9, NC); // calçada da entrada
  // --- paredes externas e fachada (com o vão da porta de vidro x ∈ [-4, 4], y < 4.6)
  const fach = texM(fachadaTex(), 8, 3);
  add(st, box(22, 11, 0.4), fach, -15, 5.5, 8.2, NC); add(st, box(22, 11, 0.4), fach, 15, 5.5, 8.2, NC); add(st, box(8, 6.4, 0.4), fach, 0, 7.8, 8.2, NC);
  add(st, box(0.4, 11, 32.4), fach, -26.2, 5.5, -8, NC); add(st, box(0.4, 11, 32.4), fach, 26.2, 5.5, -8, NC); add(st, box(52.8, 11, 0.4), fach, 0, 5.5, -24.2, NC);
  for (const x of [-26.4, 26.4]) add(st, box(0.05, 11, 32.4), toon('#cfc7b6'), x, 5.5, -8, NC);
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) add(st, box(4.2, 2.6, 0.06), V3.vidro(true), s * (7 + k * 4.8), 7.4, 8.43, NC); // janelas do 2º andar
  add(st, box(53, 0.5, 0.6), toon('#4a1a7a'), 0, 10.2, 8.5, NC); add(st, box(53, 0.08, 0.66), roxo, 0, 9.92, 8.5, NC); add(st, box(53, 0.08, 0.66), roxo, 0, 10.48, 8.5, NC);
  const lt = add(st, new THREE.PlaneGeometry(15, 2.2), basic(letreiroTex(), { transparent: true, alphaTest: 0.05, fog: false }), 0, 6.0, 8.45, NC); lt.userData.noink = true;
  tela(st, faixaVipTex(), 20, 1.95, -13, 3.2, 8.44); tela(st, faixaVipTex(), 20, 1.95, 13, 3.2, 8.44);
  // marquise com spots e pilares
  add(st, box(12, 0.45, 4.4), toon('#3a3640'), 0, 4.95, 10.3, NC); for (const z of [8.1, 12.52]) add(st, box(12.1, 0.1, 0.06), roxo, 0, 4.74, z, NC);
  for (const s of [-1, 1]) add(st, cyl(0.2, 0.2, 4.7, 12), cromo, s * 5.6, 2.35, 12.2);
  const spots = []; for (let i = 0; i < 4; i++) for (const z of [9.4, 11.4]) { add(st, cyl(0.16, 0.16, 0.04, 12), glowM('#fff4dc'), -4.2 + i * 2.8, 4.7, z, NC); spots.push([-4.2 + i * 2.8, 4.6, z]); }
  X.halosMarquise = halos(S, spots, '#fff4dc', 1.4, 0.5);
  // --- porta de vidro dupla (corre para os lados) + rachaduras pintadas (dinâmicas)
  add(st, box(8.4, 0.3, 0.5), cromo, 0, 4.6, 8.2, NC); for (const x of [-4.05, 4.05]) add(st, box(0.3, 4.6, 0.5), cromo, x, 2.3, 8.2, NC);
  const [rc, rg] = cv(1024, 512); const rtx = new THREE.CanvasTexture(rc); rtx.colorSpace = THREE.SRGBColorSpace; const rmat = new THREE.MeshBasicMaterial({ map: rtx, transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide });
  X.portas = []; for (const s of [-1, 1]) { const pg = grp(S, s * 2, 0, 8.2); dyn(pg); add(pg, box(3.95, 4.4, 0.06), vidroT(), 0, 2.25, 0, NC).userData.ndSkip = true;
    for (const y of [0.08, 4.42]) add(pg, box(3.95, 0.12, 0.1), cromo, 0, y, 0); add(pg, box(0.1, 4.4, 0.1), cromo, s * 1.95, 2.25, 0); add(pg, box(0.05, 1.2, 0.12), cromo, -s * 1.7, 1.4, 0.06);
    const vip = adesivo(pg, TX.vip(false), 1.6, 0.56, 0, 2.6, 0.04, 0); X.portas.push(pg); }
  const crk = add(S, new THREE.PlaneGeometry(8, 4.4), rmat, 0, 2.25, 8.28, NC); crk.userData.dyn = true; crk.userData.noink = true; crk.userData.ndSkip = true; crk.renderOrder = 6; crk.visible = false;
  const crk2 = crk.clone(); crk2.position.z = 8.12; S.add(crk2); crk2.userData.dyn = true; crk2.visible = false;
  const SEG = []; { const rr2 = rng(31); const ramo = (x, y, a, n, w) => { for (let i = 0; i < n; i++) { const l = 18 + rr2() * 34; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; SEG.push([x, y, x2, y2, w, SEG.length]); x = x2; y = y2; a += (rr2() - 0.5) * 0.7; if (rr2() < 0.16 && w > 1.2) ramo(x, y, a + (rr2() < 0.5 ? 1 : -1) * (0.5 + rr2() * 0.6), Math.floor(n * 0.5), w * 0.7); } };
    for (const [cx, cy] of [[420, 260], [620, 300], [520, 180]]) for (let k = 0; k < 9; k++) ramo(cx, cy, k / 9 * PI * 2 + rr2() * 0.4, 6 + Math.floor(rr2() * 8), 3.2);
    SEG.forEach((s) => (s[5] = Math.hypot(s[0] - 520, s[1] - 260) + rr2() * 60)); SEG.sort((a, b) => a[5] - b[5]); }
  let rk = -1; X.racha = (k) => { crk.visible = crk2.visible = k > 0.001; if (Math.abs(k - rk) < 0.004) return; rk = k; rg.clearRect(0, 0, 1024, 512); const n = Math.floor(SEG.length * Math.min(1, k));
    for (const pass of [0, 1]) { rg.strokeStyle = pass ? 'rgba(255,255,255,0.9)' : 'rgba(20,24,34,0.85)'; for (let i = 0; i < n; i++) { const s = SEG[i]; rg.lineWidth = pass ? s[4] * 0.6 : s[4] + 1.6; rg.beginPath(); rg.moveTo(s[0], s[1]); rg.lineTo(s[2], s[3]); rg.stroke(); } }
    if (k > 0.05) for (const [cx, cy] of [[420, 260], [620, 300], [520, 180]]) { rg.fillStyle = 'rgba(230,240,255,0.5)'; rg.beginPath(); rg.arc(cx, cy, 10 + k * 14, 0, 7); rg.fill(); } rtx.needsUpdate = true; };
  X.abre = (k) => X.portas.forEach((p, i) => (p.position.x = (i ? 1 : -1) * (2 + k * 3.7)));
  X.abre(0); X.racha(0);
  // --- teto (laje do telhado) com claraboia sobre o vão do átrio
  const forro = toon('#e4ded2');
  add(st, box(52, 0.4, 5), forro, 0, 10.6, 5.5, NC); add(st, box(52, 0.4, 9), forro, 0, 10.6, -19.5, NC); add(st, box(15, 0.4, 18), forro, -18.5, 10.6, -6, NC); add(st, box(15, 0.4, 18), forro, 18.5, 10.6, -6, NC);
  add(st, box(22, 0.06, 18), new THREE.MeshBasicMaterial({ color: '#0a0e22', fog: true }), 0, 11.6, -6, NC);
  for (let x = -11; x <= 11; x += 2.75) add(st, box(0.18, 0.5, 18), toon('#d8d2c6'), x, 11.3, -6, NC); for (let z = -15; z <= 3; z += 3) add(st, box(22, 0.5, 0.18), toon('#d8d2c6'), 0, 11.3, z, NC);
  for (const [a, b] of [[[-11, 10.8, -15], [-11, 10.8, 3]], [[11, 10.8, -15], [11, 10.8, 3]], [[-11, 10.8, 3], [11, 10.8, 3]], [[-11, 10.8, -15], [11, 10.8, -15]]]) barra(st, roxo, a, b, 0.05, 6);
  // --- mezanino (anel em volta do vão), faixa de LED roxa, guarda-corpo de vidro
  add(st, box(52, 0.4, 5), parede, 0, 4.8, 5.5, NC); add(st, box(52, 0.4, 9), parede, 0, 4.8, -19.5, NC); add(st, box(15, 0.4, 18), parede, -18.5, 4.8, -6, NC); add(st, box(15, 0.4, 18), parede, 18.5, 4.8, -6, NC);
  for (const [w, d, x, z] of [[52, 5, 0, 5.5], [52, 9, 0, -19.5], [15, 18, -18.5, -6], [15, 18, 18.5, -6]]) add(st, box(w, 0.04, d), texM(pisoTex(), w / 5, d / 5), x, 5.02, z, NC);
  const borda = [[[-11, 3], [11, 3]], [[-11, -15], [11, -15]], [[-11, -15], [-11, 3]], [[11, -15], [11, -11.2]], [[11, -7.6], [11, 3]]];
  for (const [[x0, z0], [x1, z1]] of borda) { const L = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ry = Math.atan2(x1 - x0, z1 - z0) + PI / 2;
    const fa = add(st, box(L, 0.42, 0.06), toon('#d8d0c0'), cx, 4.8, cz, NC); fa.rotation.y = ry; const ld = add(st, box(L, 0.07, 0.08), roxo, cx, 4.62, cz, NC); ld.rotation.y = ry;
    const vg = add(st, box(L, 1.05, 0.04), vidroT(), cx, 5.55, cz, NC); vg.rotation.y = ry; vg.userData.ndSkip = true; const cr = add(st, box(L, 0.06, 0.08), cromo, cx, 6.1, cz, NC); cr.rotation.y = ry; }
  // luzes embaixo do mezanino e pilares
  const dl = []; for (let x = -24; x <= 24; x += 4) for (const z of [5.5, -19.5]) { add(st, cyl(0.22, 0.22, 0.03, 12), glowM('#fff6e4'), x, 4.58, z, NC); dl.push([x, 4.5, z]); }
  for (let z = -13; z <= 1; z += 4) for (const x of [-18.5, 18.5]) { add(st, cyl(0.22, 0.22, 0.03, 12), glowM('#fff6e4'), x, 4.58, z, NC); dl.push([x, 4.5, z]); }
  X.halosTeto = halos(S, dl, '#fff2dc', 1.2, 0.35);
  for (const [x, z] of [[-11, -15], [11, -15], [-11, 3], [11, 3], [-11, -6]]) { add(st, cyl(0.42, 0.42, 10.4, 16), toon('#f4efe6'), x, 5.2, z, NC); add(st, cyl(0.46, 0.46, 0.3, 16), dour, x, 0.15, z, NC); add(st, cyl(0.46, 0.46, 0.2, 16), dour, x, 4.5, z, NC); }
  // --- escadas rolantes (duas pistas): corpo inclinado, degraus que andam, corrimão preto, balaustrada de vidro
  const Lh = ESC.x1 - ESC.x0, ang = Math.atan2(ESC.y1, Lh), Li = Math.hypot(Lh, ESC.y1); X.degraus = [];
  for (const zc of ESC.zs) { const g = grp(st, (ESC.x0 + ESC.x1) / 2, ESC.y1 / 2, zc); g.rotation.z = ang;
    add(g, box(Li + 1.6, 0.7, 1.3), toon('#c9ced6'), 0, -0.5, 0); for (const s of [-1, 1]) { const vb = add(g, box(Li + 1.2, 0.95, 0.04), vidroT(), 0, 0.55, s * 0.62, NC); vb.userData.ndSkip = true; add(g, box(Li + 1.3, 0.1, 0.12), toon('#16161a'), 0, 1.05, s * 0.62); add(g, box(Li + 1.4, 0.16, 0.14), cromo, 0, -0.08, s * 0.64); } }
  for (const zc of ESC.zs) { const dm = new THREE.MeshToonMaterial({ map: degrauTex().clone(), color: '#ffffff' }); dm.map.needsUpdate = true; dm.map.repeat.set(Li * 2.5, 1);
    const d = add(S, box(Li, 0.08, 1.15), dm, (ESC.x0 + ESC.x1) / 2, ESC.y1 / 2 - 0.02, zc, NC); d.rotation.z = ang; d.userData.dyn = true; X.degraus.push(dm); }
  for (const zc of ESC.zs) { add(st, box(1.6, 0.05, 1.3), cromo, ESC.x0 - 0.8, 0.02, zc, NC); add(st, box(1.6, 0.05, 1.3), cromo, ESC.x1 + 0.8, ESC.y1 + 0.03, zc, NC); }
  X.escada = (t) => X.degraus.forEach((m, i) => (m.map.offset.x = (i ? -1 : 1) * t * 0.9));
  // --- lojas do térreo (fachadas de vidro com letreiro) — esquerda: farmácia e autopeças; direita: quarentena e Valdo Store
  const vitrine = (x, z0, z1, lado, l1, l2, bg, fg, sim) => { const zc = (z0 + z1) / 2, L = z1 - z0, ry = lado > 0 ? PI / 2 : -PI / 2;
    add(st, box(0.3, 4.6, 0.3), toon('#3a3640'), x, 2.3, z0, NC); add(st, box(0.3, 4.6, 0.3), toon('#3a3640'), x, 2.3, z1, NC); add(st, box(0.3, 0.9, L), toon('#3a3640'), x, 4.15, zc, NC);
    tela(st, lojaTex(l1, l2, bg, fg, sim), L - 0.6, 0.78, x + lado * 0.17, 4.15, zc, ry, { fog: false }); };
  // farmácia (x ∈ [-26, -17], z ∈ [-14, -5])
  vitrine(-17, -14, -5, 1, 'DROGARIA VIP', 'TUDO R$ 999 · ABERTO 24H', '#1f8a4a', '#ffffff', 'cruz');
  add(st, box(0.08, 3.6, 5.6), vidroT(), -17, 1.8, -11.1, NC).userData.ndSkip = true; add(st, box(9, 4.6, 0.2), parede, -21.5, 2.3, -14, NC); add(st, box(9, 4.6, 0.2), parede, -21.5, 2.3, -5, NC);
  for (let k = 0; k < 3; k++) add(st, box(0.5, 2.6, 8.4), toon('#ffffff', { map: prateleiraTex(50 + k, ['#2a6fd0', '#ffffff', '#c0242a', '#58a845', '#f5c63a']) }), -25.6 + k * 0.01, 1.3, -9.5, k ? { cast: false } : {});
  for (const z of [-12.4, -10.2, -8.0]) { add(st, box(2.6, 1.8, 0.5), toon('#ffffff', { map: prateleiraTex(60 + z | 0, ['#2a6fd0', '#e8e4da', '#c0242a', '#7a3ad0']) }), -22.6, 0.9, z); tela(st, precoTex('R$ 999'), 0.6, 0.3, -22.6, 1.95, z + 0.26, 0); }
  { const bal = grp(st, -19.0, 0, -7.0); add(bal, box(1.0, 1.05, 3.4), toon('#ffffff'), 0, 0.52, 0); add(bal, box(1.1, 0.06, 3.5), toon('#1f8a4a'), 0, 1.08, 0); add(bal, box(0.25, 0.3, 0.35), escuro, 0, 1.25, 0.9); X.balcaoFarm = [-19.0, 1.1, -7.0]; }
  add(st, box(8.6, 0.05, 8.6), glowM('#f6fbff'), -21.5, 4.55, -9.5, NC);
  // autopeças (x ∈ [-26, -17], z ∈ [-4, 3])
  vitrine(-17, -4, 3, 1, 'AUTOPEÇAS RESENDE', 'PEÇA PRA CAMINHÃO · R$ 9.999', '#2b2f3d', '#f5c63a', 'pneu');
  add(st, box(9, 4.6, 0.2), parede, -21.5, 2.3, -4, NC); add(st, box(9, 4.6, 0.2), parede, -21.5, 2.3, 3, NC); add(st, box(8.6, 0.05, 6.6), glowM('#fff4dc'), -21.5, 4.55, -0.5, NC);
  const pneuGeo = new THREE.TorusGeometry(0.5, 0.2, 8, 18); for (let k = 0; k < 10; k++) { const p = add(st, pneuGeo, toon('#1d1d22'), -25.3, 0.7 + (k % 5) * 0.42, -3 + Math.floor(k / 5) * 1.3); p.rotation.y = PI / 2; p.rotation.x = PI / 2; }
  for (let k = 0; k < 6; k++) { const m = add(st, new THREE.TorusGeometry(0.28, 0.045, 8, 20, PI * 1.4), toon('#1b1b20'), -25.5, 2.6, -2.6 + k * 0.85); m.rotation.y = PI / 2; tela(st, precoTex('R$ 9.999'), 0.42, 0.21, -25.4, 2.12, -2.6 + k * 0.85, PI / 2); }
  { const bal = grp(st, -19.4, 0, 0.8); add(bal, box(1.0, 1.05, 2.6), toon('#3a3d46'), 0, 0.52, 0); add(bal, box(1.1, 0.06, 2.7), toon('#f5c63a'), 0, 1.08, 0); }
  for (let k = 0; k < 4; k++) add(st, box(0.6, 0.5, 0.6), toon(['#c0242a', '#2f6fd0', '#f5c63a', '#58a845'][k]), -23.8 + (k % 2) * 0.7, 0.25 + Math.floor(k / 2) * 0.5, 2.0);
  // quarentena VIP (x ∈ [17, 26], z ∈ [-14, -5]): sala de vidro, porta de vidro que abre uma fresta
  vitrine(17, -14, -5, -1, 'QUARENTENA VIP', 'EM OBSERVAÇÃO', '#f2efe6', '#2a0a4a');
  tela(st, quarTex(), 5, 0.98, 16.82, 4.15, -9.5, -PI / 2, { fog: false });
  add(st, box(9, 4.6, 0.2), parede, 21.5, 2.3, -14, NC); add(st, box(9, 4.6, 0.2), parede, 21.5, 2.3, -5, NC); add(st, box(8.6, 0.05, 8.6), glowM('#eaf6ff'), 21.5, 4.55, -9.5, NC);
  for (const [z0, z1] of [[-14, -11.4], [-9.2, -5]]) { const v = add(st, box(0.08, 3.9, z1 - z0), vidroT(), 17, 1.95, (z0 + z1) / 2, NC); v.userData.ndSkip = true; add(st, box(0.14, 0.12, z1 - z0), cromo, 17, 3.94, (z0 + z1) / 2, NC); }
  for (let z = -13.6; z < -5; z += 2.0) add(st, box(0.02, 0.08, 0.6), toon('#c0242a'), 16.94, 1.5, z, NC); // fita "não bata no vidro"
  for (let k = 0; k < 3; k++) { add(st, box(2.0, 0.5, 0.9), toon('#f4f4f0'), 24.6, 0.25, -12.8 + k * 3.2); add(st, box(2.0, 0.12, 0.9), toon('#b8d8f0'), 24.6, 0.56, -12.8 + k * 3.2); } // macas
  { const pq = grp(S, 17, 0, -11.4); dyn(pq); const v = add(pq, box(0.06, 3.9, 2.2), vidroT(), 0, 1.95, 1.1, NC); v.userData.ndSkip = true; add(pq, box(0.1, 3.9, 0.08), cromo, 0, 1.95, 2.18); add(pq, box(0.12, 0.6, 0.06), cromo, -0.05, 1.3, 2.0);
    adesivo(pq, TX.vip(false), 1.2, 0.42, -0.05, 2.6, 1.1, -PI / 2); X.portaQ = (k) => (pq.rotation.y = -k * 1.25); X.portaQ(0); X.quarentena = { x: 21.5, z: -9.5, porta: [17, -10.3] }; }
  // Valdo Store (x ∈ [17, 26], z ∈ [-4, 3])
  vitrine(17, -4, 3, -1, 'VALDO STORE', 'MENTALIDADE · BONÉS · SPRAY', '#4a1a7a', '#f5c63a', 'v'); add(st, box(9, 4.6, 0.2), parede, 21.5, 2.3, -4, NC); add(st, box(9, 4.6, 0.2), parede, 21.5, 2.3, 3, NC);
  add(st, box(0.08, 3.6, 6.2), vidroT(), 17, 1.8, -0.5, NC).userData.ndSkip = true; add(st, box(8.6, 0.05, 6.6), glowM('#f4e8ff'), 21.5, 4.55, -0.5, NC);
  for (let k = 0; k < 5; k++) { const b = grp(st, 23 + (k % 2) * 1.4, 0, -2.6 + k * 1.1); add(b, cyl(0.05, 0.05, 1.6, 8), dour, 0, 0.8, 0); add(b, sph(0.2, 12, 8), toon('#4a1a7a'), 0, 1.7, 0); }
  // 2º andar: lojas no fundo (cinema, academia) vistas pelo vão
  for (const [x, l1, l2, bg, fg] of [[-16, 'CINE RESENDE', 'SALAS 1 · 2 · 3', '#1a1a2a', '#ffd23a'], [0, 'VALDO FIT', 'ACADEMIA DO VENCEDOR', '#4a1a7a', '#ffffff'], [16, 'PRAÇA DE EVENTOS', '2º PISO', '#2b2f3d', '#7ae0ff']]) {
    add(st, box(10, 3.6, 0.3), toon('#3a3640'), x, 7.0, -23.6, NC); tela(st, lojaTex(l1, l2, bg, fg), 8.4, 0.9, x, 8.2, -23.42, 0, { fog: false }); add(st, box(8.6, 2.4, 0.05), V3.vidro(true), x, 6.3, -23.43, NC); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const z = -13 + k * 5.5; add(st, box(0.3, 3.6, 4.6), toon('#3a3640'), s * 25.6, 7.0, z, NC); add(st, box(0.05, 2.4, 4.0), V3.vidro(true), s * 25.43, 6.3, z, NC); }
  // --- praça de alimentação (fundo, z ∈ [-24, -15]): balcões com letreiro + mesas
  const comidas = [['PASTELARIA DO LEE', '#c0242a'], ['AÇAÍ DA SERRA', '#5b2a86'], ['GRELHADOS DO ZÉ', '#8a4a1a'], ['TAPIOCA BRASIL', '#1f8a4a'], ['SUCOS & CIA', '#e07a1a']];
  comidas.forEach(([n, c], i) => { const x = -20 + i * 10; add(st, box(8.6, 1.1, 1.2), toon(c), x, 0.55, -22.2); add(st, box(8.8, 0.06, 1.3), toon('#e8e4da'), x, 1.12, -22.2); add(st, box(8.6, 3.3, 0.3), toon('#2a2830'), x, 2.75, -23.8, NC);
    tela(st, comidaTex(n, c), 7.4, 1.0, x, 3.9, -23.6, 0, { fog: false }); add(st, box(7.6, 1.4, 0.05), toon('#ffffff', { map: prateleiraTex(90 + i, [c, '#f5c63a', '#ffffff']) }), x, 2.2, -23.6, NC); });
  const MESA = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const x = -20 + i * 8, z = -19.6 + j * 3.0; const m = grp(st, x, 0, z); add(m, cyl(0.55, 0.55, 0.05, 18), toon('#f2efe6'), 0, 0.76, 0); add(m, cyl(0.06, 0.06, 0.74, 8), cromo, 0, 0.37, 0);
    for (let k = 0; k < 4; k++) { const a = k * PI / 2 + 0.4, ch = grp(m, Math.cos(a) * 0.85, 0, Math.sin(a) * 0.85); ch.rotation.y = -a + PI / 2; add(ch, box(0.44, 0.05, 0.44), toon('#4a1a7a'), 0, 0.46, 0); add(ch, box(0.44, 0.5, 0.05), toon('#4a1a7a'), 0, 0.72, -0.2); add(ch, cyl(0.03, 0.03, 0.45, 6), cromo, 0, 0.22, 0); }
    MESA.push([x, z]); } X.mesas = MESA;
  // --- palco "VALDO SUMMIT" (fundo-esquerda do vão): plataforma, telão de LED, caixas do tamanho de geladeira, treliça, mesa de som
  { const P0 = [-5.5, -12.6]; add(st, box(10, 0.9, 4.4), toon('#16141c'), P0[0], 0.45, P0[1]); add(st, box(10.1, 0.06, 4.5), toon('#2a2632'), P0[0], 0.92, P0[1]); add(st, box(10.1, 0.08, 0.06), roxo, P0[0], 0.86, P0[1] + 2.22, NC);
    for (let k = 0; k < 3; k++) add(st, box(2.4, 0.3, 0.5), toon('#2a2632'), P0[0] + 2.6, 0.15 + k * 0.3, P0[1] + 2.45 + (2 - k) * 0.45 - 0.9); // escadinha
    add(st, box(9.4, 4.0, 0.3), toon('#0c0a12'), P0[0], 2.9, -14.75); tela(st, summitTex(), 9.0, 3.6, P0[0], 2.9, -14.58, 0, { fog: false });
    for (const x of [-10.4, -0.6]) for (const y of [0.92, 2.64]) { const cx = grp(st, x, y, P0[1] + 0.4); add(cx, box(1.2, 1.7, 1.0), toon('#16161a'), 0, 0.85, 0); adesivo(cx, TX.caixasSom(), 1.16, 1.66, 0, 0.85, 0.51, 0); }
    for (const x of [-10.9, -0.1]) add(st, box(0.25, 5.8, 0.25), toon('#9ba2ad'), x, 2.9, P0[1] + 1.8, NC); add(st, box(11.2, 0.3, 0.3), toon('#9ba2ad'), P0[0], 5.8, P0[1] + 1.8, NC);
    const sp = []; for (let k = 0; k < 6; k++) { const x = -10 + k * 1.8; add(st, cyl(0.16, 0.22, 0.4, 10), escuro, x, 5.5, P0[1] + 1.8); sp.push([x, 5.3, P0[1] + 1.8]); } X.halosPalco = halos(S, sp, '#e6c8ff', 1.8, 0.45);
    // mesa de som (no canto direito do palco): 12 canais com faders que sobem
    const ms = grp(st, -2.1, 0.92, -11.4); add(ms, box(0.6, 0.9, 1.6), toon('#1a1a20'), 0, 0.45, 0); const tp = grp(ms, 0.05, 0.92, 0); tp.rotation.z = 0.25; add(tp, box(0.75, 0.06, 1.7), toon('#26262e'), 0, 0, 0);
    X.mesaSom = [-2.1, 1.9, -11.4]; const fd = grp(S, -2.1, 0.92, -11.4); dyn(fd); const fz = grp(fd, 0.05, 0.92, 0); fz.rotation.z = 0.25; X.faders = [];
    for (let k = 0; k < 12; k++) { const z = -0.7 + k * 0.127; add(fz, box(0.42, 0.012, 0.012), toon('#0a0a0e'), 0.02, 0.035, z); const kn = add(fz, box(0.05, 0.04, 0.07), toon(k % 4 === 3 ? '#e0242a' : '#e9edf2'), 0.2, 0.06, z); X.faders.push(kn);
      for (let j = 0; j < 4; j++) add(fz, sph(0.014, 6, 4), glowM(['#3aff7a', '#3aff7a', '#ffd23a', '#ff3a3a'][j]), -0.26 + j * 0.03, 0.04, z); }
    X.fader = (k) => X.faders.forEach((kn, i) => (kn.position.x = 0.2 - Math.min(1, Math.max(0, k * 1.15 - i * 0.012)) * 0.36));
    X.fader(0); X.palco = P0; }
  // --- banca ZUMBI ZERO (no meio do átrio)
  { const B = grp(st, 5.2, 0, -1.6); add(B, box(3.2, 1.05, 1.6), toon('#4a1a7a'), 0, 0.52, 0); add(B, box(3.3, 0.06, 1.7), dour, 0, 1.07, 0); for (const s of [-1, 1]) add(B, cyl(0.06, 0.06, 2.2, 8), dour, s * 1.5, 2.1, 0);
    const pl = add(B, new THREE.PlaneGeometry(3.2, 1.0), basic(zzTex(), { side: THREE.DoubleSide, fog: false }), 0, 3.0, 0, NC); pl.userData.noink = true;
    for (let k = 0; k < 14; k++) { const x = -1.35 + (k % 7) * 0.42, z = -0.35 + Math.floor(k / 7) * 0.7; add(B, cyl(0.07, 0.07, 0.28, 10), toon('#7a3ad0'), x, 1.24, z); add(B, cyl(0.04, 0.04, 0.06, 8), dour, x, 1.41, z); }
    tela(B, precoTex('R$ 999', '#f5c63a', '#4a1a7a'), 0.9, 0.45, 0, 0.62, 0.81, 0, { fog: false }); X.banca = [5.2, -1.6]; }
  // palmeiras em vasos, bancos, um coqueiro de água de coco
  for (const [x, z] of [[-8.5, 1.5], [8.5, 1.5], [-8.5, -6], [9.2, -13.5]]) { add(st, cyl(0.7, 0.55, 0.8, 16), toon('#e8e2d6'), x, 0.4, z); add(st, cyl(0.72, 0.72, 0.05, 16), dour, x, 0.8, z); arvore(st, x, z, 4.4, 'palmeira', 0.75); }
  for (const [x, z, ry] of [[-6, 0.4, 0], [-3.2, -6.5, PI / 2], [8.0, -6.5, PI / 2]]) { const b = grp(st, x, 0, z, ry); add(b, box(2.2, 0.12, 0.6), madeira, 0, 0.45, 0); for (const s of [-1, 1]) add(b, box(0.1, 0.45, 0.5), cromo, s * 0.95, 0.22, 0); }
  // --- telhado: parapeito + heliponto + helicóptero
  add(st, box(52.8, 0.8, 0.4), toon('#cfc7b6'), 0, 11.2, 8.2, NC); add(st, box(52.8, 0.8, 0.4), toon('#cfc7b6'), 0, 11.2, -24.2, NC); for (const x of [-26.2, 26.2]) add(st, box(0.4, 0.8, 32.4), toon('#cfc7b6'), x, 11.2, -8, NC);
  for (const [x, z] of [[-18, -18], [-18, 0], [-6, -20], [20, 2]]) { add(st, box(2.4, 1.4, 2.0), toon('#9ba2ad'), x, 11.5, z); add(st, cyl(0.5, 0.5, 0.2, 14), escuro, x, 12.3, z); } // condensadoras do ar
  { const hp = grp(st, 16, 10.8, -12); add(hp, cyl(6, 6, 0.3, 40), toon('#2a2a32'), 0, 0.15, 0); const h = add(hp, new THREE.CircleGeometry(5.6, 40), toon('#ffffff', { map: hTex() }), 0, 0.31, 0, NC); h.rotation.x = -PI / 2;
    const lp = []; for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; add(hp, sph(0.1, 8, 6), glowM(k % 2 ? '#f5c63a' : '#b04aff'), Math.cos(a) * 5.9, 0.35, Math.sin(a) * 5.9, NC); lp.push([16 + Math.cos(a) * 5.9, 11.2, -12 + Math.sin(a) * 5.9]); } X.halosHeli = halos(S, lp, '#e6c8ff', 0.9, 0.7); }
  X.heliPad = [16, 11.1, -12];
  const hg = grp(S, 16, 11.1, -12); dyn(hg); const heli = V3.helicopteroValdo(hg); dyn(heli); X.heli = { g: hg, h: heli, pos: (x, y, z, ry = 0, roll = 0, pitch = 0) => { hg.position.set(x, y, z); hg.rotation.set(roll, ry, pitch); }, rotor: (a) => { heli.userData.rotor.rotation.y = a; heli.userData.rotorCauda.rotation.z = a * 3; } };
  // --- estacionamento: holofotes (postes altos com 4 refletores + facho), carros, barricada de carrinhos com portão
  const holo = []; X.fachos = [];
  for (const [x, z] of [[-24, 20], [24, 20], [-40, 44], [40, 44], [-14, 58], [14, 58], [-40, 76], [40, 76]]) { add(st, cyl(0.18, 0.28, 12, 10), toon('#6a6d76'), x, 6, z); add(st, box(2.0, 0.2, 0.3), toon('#6a6d76'), x, 12, z);
    for (const dx of [-0.8, -0.27, 0.27, 0.8]) { const h = add(st, box(0.45, 0.35, 0.25), toon('#2a2a32'), x + dx, 12.25, z + 0.1); add(st, box(0.38, 0.28, 0.02), glowM('#fff6dc'), x + dx, 12.25, z + 0.23, NC); holo.push([x + dx, 12.2, z + 0.3]); }
    const f = facho(S, 5.5, 12, '#fff2cc', 0.03); f.position.set(x, 6, z + 1.2); X.fachos.push(f); }
  X.halosHolo = halos(S, holo, '#fff6dc', 3.2, 0.9);
  const coresC = ['#c0392b', '#2f6fd0', '#f2efe6', '#2b2f3d', '#8a8f99', '#f5c63a', '#1f6f4a', '#7a3ad0', '#e9edf2', '#16161a'];
  let nc = 0; for (const z of [36, 48.6, 61.2, 73.8]) for (let x = -46.4; x <= 46.4; x += 3.2) { if (r() < 0.4 || Math.abs(x) < 6) continue; carroN(st, coresC[nc % coresC.length], { x, z: z + (r() - 0.5) * 0.3, ry: PI / 2 + (r() < 0.5 ? PI : 0) + (r() - 0.5) * 0.1, tipo: ['sedan', 'hatch', 'suv'][nc % 3], vid: 4 * (nc % 3), seed: nc }); nc++; }
  { const suv = V3.suvVip(st); suv.position.set(-9, 0, 14.5); suv.rotation.y = 0.1; const suv2 = V3.suvVip(st); suv2.position.set(9.5, 0, 15); suv2.rotation.y = PI - 0.15; }
  const ZB = 30; for (let x = -60; x <= 60; x += 1.05) { if (Math.abs(x) < 5.2) continue; const ry = (r() - 0.5) * 0.5; carrinho(st, x, 0, ZB + (r() - 0.5) * 0.4, ry); if (r() < 0.55) carrinho(st, x + (r() - 0.5) * 0.3, 1.0, ZB + (r() - 0.5) * 0.4, ry + (r() - 0.5) * 0.6, (r() - 0.5) * 0.5); if (r() < 0.2) carrinho(st, x, 2.0, ZB, r() * 3, 0.4); }
  for (const z of [ZB - 1.0, ZB + 1.0]) for (let x = -60; x <= 60; x += 6) add(st, box(0.15, 1.2, 0.15), toon('#f5c63a'), x, 0.6, z); add(st, box(120, 0.1, 0.1), toon('#f5c63a'), 0, 1.15, ZB - 1.0, NC);
  const gate = grp(S, 0, 0, ZB); dyn(gate); for (let x = -4.8; x <= 4.8; x += 1.05) { carrinho(gate, x, 0, 0, (r() - 0.5) * 0.3); if (r() < 0.6) carrinho(gate, x, 1.0, 0, (r() - 0.5) * 0.6, (r() - 0.5) * 0.4); }
  X.portao = (k) => (gate.position.x = k * 10.5); X.portao(0); X.ZB = ZB;
  // --- além da barricada: avenida, Resende apagada (casas, morros, um incêndio), postes apagados
  add(st, box(400, 0.12, 14), texM(T.asfalto(45), 50, 2, '#7a7a82'), 0, -0.04, 96, NC); for (let x = -190; x < 200; x += 8) add(st, box(4, 0.02, 0.15), toon('#e8e4d6'), x, 0.03, 96, NC);
  const janelas = []; for (let k = 0; k < 120; k++) { const x = -190 + r() * 380, z = 110 + r() * 160, w = 6 + r() * 10, h = 4 + r() * 10 * (r() < 0.15 ? 3 : 1), d = 6 + r() * 8;
    add(st, box(w, h, d), toon(['#3a3a48', '#40404e', '#34343f', '#4a4038'][k % 4]), x, h / 2, z, NC); add(st, box(w + 0.4, 0.4, d + 0.4), toon('#2a2a33'), x, h + 0.2, z, NC); if (r() < 0.25) janelas.push([x + (r() - 0.5) * w * 0.6, h * (0.3 + r() * 0.5), z - d / 2 - 0.1]); }
  for (let k = 0; k < 40; k++) { const s = k % 2 ? 1 : -1, x = -300 + k * 16 + r() * 10; const h = add(st, sph(1, 14, 8), toon(['#1e2a22', '#222e26', '#1a241e'][k % 3]), x, -8, 300 + r() * 120, NC); h.scale.set(40 + r() * 40, 30 + r() * 30, 30); }
  for (let k = 0; k < 6; k++) arvore(st, -70 + k * 28, 18 + r() * 6, 6 + r() * 3, 'palmeira');
  for (let x = -140; x <= 140; x += 28) { add(st, cyl(0.12, 0.16, 8, 8), toon('#4a4d56'), x, 4, 88.5); add(st, box(1.6, 0.12, 0.3), toon('#4a4d56'), x + 0.7, 8, 88.5); }
  X.janelas = halos(S, janelas, '#ffcf8a', 2.4, 0.6); X.fogo = [[-120, 6, 190], [70, 4, 230]];
  // --- a horda: milhares de foliões (instanciados) que vêm da cidade em direção à música
  { const N = 2600, body = new THREE.CylinderGeometry(0.2, 0.26, 1.15, 6); body.translate(0, 0.62, 0); const head = new THREE.SphereGeometry(0.16, 6, 5); head.translate(0, 1.4, 0);
    const mb = toon('#ffffff'), mh = toon('#c9a68a'); const IB = new THREE.InstancedMesh(body, mb, N), IH = new THREE.InstancedMesh(head, mh, N); IB.frustumCulled = IH.frustumCulled = false;
    const cores = ['#e0413a', '#f5d23a', '#3d8fd6', '#58a845', '#c05bd6', '#f2efe6', '#ff8a3d', '#1d1a22', '#f08ac0', '#7ae0ff']; const c = new THREE.Color(), pele = ['#c9a68a', '#8a5a3a', '#e0c0a0', '#6a4a32', '#b07a5a'];
    const H = []; for (let i = 0; i < N; i++) { const rr3 = rng(i * 13 + 5); const lado = rr3();
      const sx = lado < 0.55 ? -170 + rr3() * 340 : (lado < 0.8 ? -170 + rr3() * 340 : (rr3() < 0.5 ? -1 : 1) * (60 + rr3() * 90)), sz = lado < 0.55 ? 88 + rr3() * 120 : lado < 0.8 ? 100 + rr3() * 12 : 10 + rr3() * 80;
      const ang = rr3() * PI * 2, rad = Math.sqrt(rr3()); const tx = Math.cos(ang) * rad * 58, tz = 11 + Math.abs(Math.sin(ang)) * rad * 56 + (i % 7 === 0 ? 0 : 3);
      H.push({ sx, sz, tx, tz, ph: rr3(), sp: 0.7 + rr3() * 0.6, d0: rr3() * 0.35 }); IB.setColorAt(i, c.set(cores[i % cores.length])); IH.setColorAt(i, c.set(pele[i % pele.length])); }
    IB.instanceColor.needsUpdate = IH.instanceColor.needsUpdate = true; S.add(IB); S.add(IH); dyn(IB); dyn(IH); const o = new THREE.Object3D();
    X.horda = (t, k, ativo = true) => { IB.visible = IH.visible = ativo; if (!ativo) return; H.forEach((h, i) => { const kk = Math.min(1, Math.max(0, (k - h.d0) / (1 - h.d0))); const e = kk * kk * (3 - 2 * kk);
        let x = h.sx + (h.tx - h.sx) * e, z = h.sz + (h.tz - h.sz) * e; if (e < 1 && e > 0 && h.sz > ZB + 2 && z < ZB + 1.5 && Math.abs(x) > 5) z = ZB + 1.5 + (i % 5) * 0.5; // a barricada segura (por enquanto)
        const ph = t * 2.2 * h.sp + h.ph * 6.3; o.position.set(x + Math.sin(ph * 0.5) * 0.2, Math.abs(Math.sin(ph)) * 0.08 * (e > 0 && e < 1 ? 1 : 0.3), z); o.rotation.set(Math.sin(ph) * 0.12, Math.atan2(h.tx - h.sx, h.tz - h.sz), 0.15 * Math.sin(ph * 0.5)); o.updateMatrix(); IB.setMatrixAt(i, o.matrix); IH.setMatrixAt(i, o.matrix); });
      IB.instanceMatrix.needsUpdate = IH.instanceMatrix.needsUpdate = true; }; X.horda(0, 0, false); }
  // --- extras da live (pedestal do isopor, ring light, máquina de fumaça, tripés) — aparecem só às 04h00
  { const LV = grp(S, 0, 0, 0); dyn(LV); const P1 = [13.0, -4.6]; add(LV, cyl(0.35, 0.45, 1.1, 18), toon('#f4efe6'), P1[0], 0.55, P1[1]); add(LV, cyl(0.42, 0.42, 0.06, 18), dour, P1[0], 1.12, P1[1]); add(LV, cyl(0.48, 0.48, 0.06, 18), dour, P1[0], 0.03, P1[1]);
    const iso = grp(LV, P1[0], 1.15, P1[1]); add(iso, box(0.46, 0.32, 0.34), toon('#f6f4ee'), 0, 0.16, 0); const tampa = grp(iso, 0, 0.32, -0.17); add(tampa, box(0.48, 0.05, 0.36), toon('#5b2a86'), 0, 0.02, 0.17); add(iso, box(0.22, 0.09, 0.005), toon('#f5c63a'), 0, 0.17, 0.172); X.isoPed = iso; X.tampaPed = (k) => (tampa.rotation.x = -k * 1.6);
    const RL = [15.4, -7.8]; const rl = grp(LV, RL[0], 0, RL[1]); add(rl, cyl(0.025, 0.025, 1.7, 6), escuro, 0, 0.85, 0); for (let k = 0; k < 3; k++) { const a = k / 3 * PI * 2; barra(rl, escuro, [0, 0.35, 0], [Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], 0.014, 4); }
    const anel = grp(rl, 0, 1.85, 0); anel.rotation.y = -0.62; add(anel, new THREE.TorusGeometry(0.46, 0.045, 10, 40), glowM('#fbf6ff'), 0, 0, 0, NC); const sg = add(anel, new THREE.PlaneGeometry(1.1, 1.1), toon('#ffffff', { map: sangueTex(), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }), 0, 0, 0.05, NC); sg.userData.noink = true; sg.visible = false;
    X.ring = { pos: [RL[0], 1.85, RL[1]], sangue: (v) => (sg.visible = v) }; X.ringHalo = halos(LV, [[RL[0], 1.85, RL[1]]], '#fbf6ff', 1.6, 0.4);
    const fm = grp(LV, 11.6, 0, -3.0); add(fm, box(0.6, 0.35, 0.35), toon('#1b1b20'), 0, 0.18, 0); add(fm, cyl(0.06, 0.06, 0.2, 8), escuro, 0.32, 0.22, 0).rotation.z = PI / 2; X.fumaca = [11.95, 0.22, -3.0];
    for (const [x, z] of [[11.6, -8.2], [15.2, -2.6]]) { const tr = grp(LV, x, 0, z); add(tr, cyl(0.02, 0.02, 2.2, 6), escuro, 0, 1.1, 0); add(tr, box(0.5, 0.4, 0.3), escuro, 0, 2.3, 0); add(tr, box(0.42, 0.32, 0.02), glowM('#b04aff'), 0, 2.3, 0.16, NC); }
    X.live = LV; X.pedestal = P1; LV.visible = false; }
  S.add(E.mergeStatic(st));
  return X;
}
