// Cenários 3D do Ep. 5 "Frigideira de Ferro": os fundos do Shopping Resende ao amanhecer, num cenário só ('fundos'):
// Corredor C (lojas com vitrines quebradas, claraboia com a luz rosa e dourada), supermercado "Bom Preço" (caixas, gôndolas,
// sacos de farinha, porta corta-fogo), doca de carga (portas de enrolar, paletes, luz dourada rasante), o pátio dos caminhões
// com o frigorífico "BOI BOM" encostado (baú por dentro: carne pendurada, gelo, luz azul) e o nascer do sol atrás do muro.
// Reaproveita do Ep. 4 o shopping (átrio em caos) e do Ep. 3 a Saudade.
import * as THREE from 'three';
import * as L3 from '/engine3d/lib3d.js';
import * as V3 from '/engine3d/lib3d_v3.js';
import { barra, halos } from '/ep03/sets.js';
export { saudade, halos } from '/ep03/sets.js';
export { shopping, ESC, escY } from '/ep04/sets.js';
const { add, box, cyl, sph, toon, glowM, texM, arvore, T, P } = L3;
const { grp, dyn, M, vidroT } = V3;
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
const NC = { cast: false };

// ---------------- texturas ----------------
const pisoTex = () => uma('piso5', () => { const [c, g] = cv(512, 512); const r = rng(77); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = 226 - ((x + y) % 2) * 16 + Math.floor(r() * 8); g.fillStyle = `rgb(${v},${v - 8},${v - 16})`; g.fillRect(x * 128, y * 128, 128, 128);
    g.strokeStyle = 'rgba(160,140,110,0.25)'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); let px = x * 128 + r() * 128, py = y * 128; g.moveTo(px, py); for (let s = 0; s < 6; s++) { px += (r() - 0.5) * 40; py += 22; g.lineTo(px, py); } g.stroke(); } }
  g.strokeStyle = 'rgba(120,100,80,0.5)'; g.lineWidth = 3; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, 512); g.moveTo(0, k * 128); g.lineTo(512, k * 128); g.stroke(); } return c; });
const pisoMercado = () => uma('pisoMerc', () => { const [c, g] = cv(256, 256); const r = rng(5); g.fillStyle = '#e4e0d4'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,80,70' : '255,255,255'},${0.05 + r() * 0.1})`; g.fillRect(r() * 256, r() * 256, 3, 3); }
  g.strokeStyle = 'rgba(110,100,90,0.35)'; g.lineWidth = 2; for (let k = 0; k <= 2; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, 256); g.moveTo(0, k * 128); g.lineTo(256, k * 128); g.stroke(); } return c; });
const lojaTex = (l1, l2, bg, fg) => uma('lj5' + l1, () => { const [c, g] = cv(1024, 200); g.fillStyle = bg; g.fillRect(0, 0, 1024, 200); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, 160, 1024, 40);
  txt(g, l1, 512, 78, ajusta(g, l1, 940, 96), fg, { stroke: 'rgba(0,0,0,0.35)', lw: 6 }); if (l2) txt(g, l2, 512, 152, 40, fg, { font: 'Nunito', peso: '900' }); return tex(c); });
const placaTx = (l1, l2, bg, fg, w = 1024, h = 256) => uma('pl5' + l1 + (l2 || ''), () => { const [c, g] = cv(w, h); g.fillStyle = bg; rr(g, 6, 6, w - 12, h - 12, 26); g.fill(); g.lineWidth = 10; g.strokeStyle = fg; g.stroke();
  txt(g, l1, w / 2, l2 ? h * 0.38 : h / 2, ajusta(g, l1, w - 80, Math.floor(h * (l2 ? 0.42 : 0.6))), fg); if (l2) txt(g, l2, w / 2, h * 0.75, ajusta(g, l2, w - 80, Math.floor(h * 0.2), 'Nunito'), fg, { font: 'Nunito', peso: '900' }); return tex(c); });
const mercadoTex = () => uma('bomPreco', () => { const [c, g] = cv(2048, 320); const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#e2242a'); gr.addColorStop(1, '#a8141a'); g.fillStyle = gr; g.fillRect(0, 0, 2048, 320);
  g.fillStyle = '#f5c63a'; g.fillRect(0, 270, 2048, 50); txt(g, 'SUPERMERCADO BOM PREÇO', 1024, 140, 150, '#ffffff', { stroke: '#5a0a0e', lw: 14 }); txt(g, 'HORTIFRÚTI · AÇOUGUE · PADARIA · 24 HORAS', 1024, 296, 40, '#5a0a0e', { font: 'Nunito', peso: '900' }); return tex(c); });
const prateleiraTex = (seed, cores, tipo = 'pote') => uma('prat5' + seed + tipo, () => { const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = '#f2f1ec'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 5; row++) { g.fillStyle = '#b9bfc8'; g.fillRect(0, row * 102 + 92, 512, 10); g.fillStyle = '#e8303a'; g.fillRect(0, row * 102 + 92, 512, 3);
    if (r() < 0.18) continue; // prateleira saqueada
    for (let k = 0; k < 12; k++) { if (r() < 0.22) continue; const w = tipo === 'garrafa' ? 22 : 26 + r() * 10, h = tipo === 'garrafa' ? 64 + r() * 14 : 40 + r() * 40; const x = k * 42 + 6, y = row * 102 + 92 - h; g.fillStyle = cores[Math.floor(r() * cores.length)];
      if (tipo === 'garrafa') { g.fillRect(x + 4, y + 18, w, h - 18); g.fillRect(x + 11, y, 8, 20); } else g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(x + 4, y + 22, w - 8, 8); } } return tex(c); });
const farinhaTex = () => uma('farinhaSaco', () => { const [c, g] = cv(256, 256); g.fillStyle = '#f4efe2'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e8303a'; g.fillRect(0, 0, 256, 40); g.fillStyle = '#2a5fd0'; g.fillRect(0, 216, 256, 40);
  txt(g, 'FARINHA', 128, 104, 52, '#c0242a'); txt(g, 'DE TRIGO · 25 kg', 128, 160, 26, '#2a2a34', { font: 'Nunito', peso: '900' }); g.strokeStyle = 'rgba(120,100,70,0.35)'; g.lineWidth = 3; g.strokeRect(10, 10, 236, 236); return tex(c); });
const farinhaPrat = () => uma('farinhaPrat', () => { const [c, g] = cv(512, 512); g.fillStyle = '#f2f1ec'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 5; row++) { g.fillStyle = '#b9bfc8'; g.fillRect(0, row * 102 + 92, 512, 10); for (let k = 0; k < 8; k++) { const x = k * 64 + 4, y = row * 102 + 24; g.fillStyle = '#f4efe2'; rr(g, x, y, 56, 68, 8); g.fill(); g.fillStyle = k % 2 ? '#e8303a' : '#2a5fd0'; g.fillRect(x, y + 10, 56, 14); g.fillStyle = '#c0242a'; g.fillRect(x + 10, y + 34, 36, 6); } } return tex(c); });
const carneTex = () => uma('carne', () => { const [c, g] = cv(256, 512); const r = rng(8); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#9a2030'); gr.addColorStop(0.5, '#d04a52'); gr.addColorStop(1, '#9a2030'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(250,236,222,${0.5 + r() * 0.4})`; g.lineWidth = 6 + r() * 12; g.beginPath(); const y = r() * 512; g.moveTo(0, y); g.bezierCurveTo(80, y + (r() - 0.5) * 80, 170, y + (r() - 0.5) * 80, 256, y + (r() - 0.5) * 60); g.stroke(); }
  g.fillStyle = 'rgba(230,245,255,0.35)'; for (let i = 0; i < 160; i++) g.fillRect(r() * 256, r() * 512, 3, 3); return c; });
const geloTex = () => uma('geloParede', () => { const [c, g] = cv(512, 512); const r = rng(13); g.fillStyle = '#cfe4f2'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(255,255,255,${0.3 + r() * 0.5})`; g.lineWidth = 1 + r() * 3; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.6})`; g.fillRect(r() * 512, r() * 512, 2, 2); } return c; });
const docaTex = (n) => uma('doca' + n, () => { const [c, g] = cv(512, 256); g.fillStyle = '#f5c63a'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#1a1a20'; for (let k = -2; k < 12; k++) { g.beginPath(); g.moveTo(k * 56, 256); g.lineTo(k * 56 + 28, 256); g.lineTo(k * 56 + 108, 196); g.lineTo(k * 56 + 80, 196); g.fill(); }
  g.fillStyle = '#1a1a20'; g.fillRect(0, 0, 512, 190); txt(g, 'DOCA ' + n, 256, 98, 130, '#f5c63a'); return tex(c); });
const enrolarTex = (rx, ry) => P.tex(uma('enrolar', () => { const [c, g] = cv(256, 256); g.fillStyle = '#a7adb6'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 16) { g.fillStyle = '#8a9099'; g.fillRect(0, y + 11, 256, 5); g.fillStyle = '#c3c8cf'; g.fillRect(0, y, 256, 3); }
  return c; }), rx, ry);
const rachaTex = () => uma('rachaVit', () => { const [c, g] = cv(512, 512); const r = rng(21); g.clearRect(0, 0, 512, 512);
  const ramo = (x, y, a, n, w) => { for (let i = 0; i < n; i++) { const l = 20 + r() * 40; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.lineWidth = w + 1.5; g.strokeStyle = 'rgba(20,24,34,0.7)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    g.lineWidth = w * 0.6; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.stroke(); x = x2; y = y2; a += (r() - 0.5) * 0.7; if (r() < 0.15 && w > 1.2) ramo(x, y, a + (r() < 0.5 ? 1 : -1) * 0.7, Math.floor(n * 0.5), w * 0.7); } };
  for (const [cx, cy] of [[200, 260], [330, 190]]) for (let k = 0; k < 9; k++) ramo(cx, cy, k / 9 * PI * 2 + r() * 0.4, 5 + Math.floor(r() * 6), 3);
  g.fillStyle = 'rgba(255,255,255,0.0)'; return tex(c); });
const feixeTex = () => uma('feixe', () => { const [c, g] = cv(64, 256); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,214,170,0.9)'); gr.addColorStop(0.6, 'rgba(255,190,150,0.35)'); gr.addColorStop(1, 'rgba(255,170,140,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, 64, 256); return tex(c); });
const emergTex = () => uma('emerg', () => { const [c, g] = cv(512, 160); g.fillStyle = '#1f9a4a'; g.fillRect(0, 0, 512, 160); txt(g, 'SAÍDA', 330, 80, 96, '#ffffff'); g.fillStyle = '#fff';
  g.beginPath(); g.arc(90, 40, 16, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.beginPath(); g.moveTo(90, 62); g.lineTo(80, 100); g.lineTo(108, 128); g.moveTo(80, 100); g.lineTo(54, 132); g.moveTo(86, 76); g.lineTo(120, 86); g.moveTo(86, 76); g.lineTo(58, 70); g.stroke(); return tex(c); });
const cfTex = () => uma('cortaFogo', () => { const [c, g] = cv(512, 256); g.fillStyle = '#f2efe6'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#c0242a'; g.fillRect(0, 0, 512, 54);
  txt(g, 'PORTA CORTA-FOGO', 256, 28, 40, '#fff'); txt(g, 'MANTENHA FECHADA', 256, 120, 56, '#1a1620'); txt(g, 'NÃO OBSTRUA', 256, 196, 40, '#c0242a', { font: 'Nunito', peso: '900' }); return tex(c); });

const chapaTex = (rx, ry) => P.tex(uma('chapa', () => { const [c, g] = cv(128, 128); g.fillStyle = '#d6d2c8'; g.fillRect(0, 0, 128, 128); for (let x = 0; x < 128; x += 16) { g.fillStyle = '#b8b3a8'; g.fillRect(x + 10, 0, 6, 128); g.fillStyle = '#eceae2'; g.fillRect(x, 0, 3, 128); } return c; }), rx, ry);
const geladeiraTex = (L, lat) => uma('gel' + L + lat, () => { const w = Math.round(L * 64), [c, g] = cv(w, 128), r = rng(Math.round(L * 10) + (lat ? 1 : 0)); const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#f4fbff'); gr.addColorStop(1, '#bcd8ec'); g.fillStyle = gr; g.fillRect(0, 0, w, 128);
  for (let row = 0; row < 4; row++) { g.fillStyle = '#9ab2c4'; g.fillRect(0, row * 32 + 28, w, 3); for (let x = 2; x < w - 8; x += 9 + Math.floor(r() * 4)) { if (r() < 0.25) continue; const h = 10 + r() * 14; g.fillStyle = lat ? ['#ffffff', '#f5c63a', '#2a6fd0', '#7ae0ff'][Math.floor(r() * 4)] : ['#c8222c', '#e8707a', '#f2d0c8', '#a01a24'][Math.floor(r() * 4)]; g.fillRect(x, row * 32 + 28 - h, 7, h); } }
  g.fillStyle = 'rgba(255,255,255,0.25)'; for (let x = 0; x < w; x += 58) { g.beginPath(); g.moveTo(x + 10, 0); g.lineTo(x + 22, 0); g.lineTo(x + 2, 128); g.lineTo(x - 10, 128); g.fill(); } return tex(c); });
const N2c = (g, s, x, y, size, fill) => txt(g, s, x, y, size, fill, { font: 'Nunito', peso: '900' });
const chitaTex = () => uma('chita', () => { const [c, g] = cv(256, 256), r = rng(31); g.fillStyle = '#d8322a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) { const x = r() * 256, y = r() * 256, rr0 = 10 + r() * 14; const cor = ['#f5c63a', '#2a6fd0', '#ffffff', '#f08ac0'][i % 4];
    for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; g.fillStyle = cor; g.beginPath(); g.ellipse(x + Math.cos(a) * rr0 * 0.6, y + Math.sin(a) * rr0 * 0.6, rr0 * 0.5, rr0 * 0.32, a, 0, 7); g.fill(); }
    g.fillStyle = '#1a1620'; g.beginPath(); g.arc(x, y, rr0 * 0.22, 0, 7); g.fill(); g.strokeStyle = '#2f8a3a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + rr0, y); g.quadraticCurveTo(x + rr0 * 1.6, y + rr0, x + rr0 * 2.2, y + rr0 * 0.4); g.stroke(); }
  return c; });
// ---------------- peças ----------------
const palete = (p, x, y, z, ry = 0) => { const g = grp(p, x, y, z, ry); const m = toon('#b8875a'); for (const s of [-0.45, 0, 0.45]) add(g, box(1.2, 0.1, 0.16), m, 0, 0.05, s); for (let k = 0; k < 5; k++) add(g, box(0.12, 0.03, 1.0), m, -0.54 + k * 0.27, 0.115, 0); return g; };
const caixasPalete = (p, x, z, ry, seed, alt = 3) => { const r = rng(seed); const g = palete(p, x, 0, z, ry); const cores = ['#c9a77a', '#b99560', '#d6b98c'];
  for (let l = 0; l < alt; l++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { if (r() < 0.12 && l === alt - 1) continue; add(g, box(0.56, 0.42, 0.48), toon(cores[Math.floor(r() * 3)]), -0.29 + i * 0.58, 0.34 + l * 0.43, -0.25 + j * 0.5).rotation.y = (r() - 0.5) * 0.08; }
  return g; };
const sacos = (p, x, z, ry, seed, alt = 4) => { const r = rng(seed); const g = palete(p, x, 0, z, ry); const m = toon('#ffffff', { map: farinhaTex() }); const geo = new THREE.BoxGeometry(0.52, 0.17, 0.36);
  for (let l = 0; l < alt; l++) for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { if (l === alt - 1 && r() < 0.25) continue; const s = add(g, geo, m, -0.28 + i * 0.56 + (r() - 0.5) * 0.04, 0.22 + l * 0.18, -0.38 + j * 0.38); s.rotation.y = (l % 2 ? PI / 2 : 0) * 0 + (r() - 0.5) * 0.1; s.scale.y = 0.9 + r() * 0.2; }
  return g; };
const gondola = (p, x, z0, z1, mapA, mapB, h = 2.1) => { const L = z0 - z1, zc = (z0 + z1) / 2; const g = grp(p, x, 0, zc); add(g, box(1.0, 0.18, L), toon('#d8dce2'), 0, 0.09, 0); add(g, box(0.08, h, L), toon('#c9ced6'), 0, h / 2, 0);
  for (const [s, map] of [[-1, mapA], [1, mapB]]) { const m = add(g, new THREE.PlaneGeometry(L, h - 0.25), toon('#ffffff', { map }), s * 0.47, (h + 0.05) / 2 + 0.05, 0, NC); m.rotation.y = s > 0 ? PI / 2 : -PI / 2; m.userData.noink = true;
    for (let k = 0; k < 5; k++) add(g, box(0.46, 0.03, L), toon('#e6e8ec'), s * 0.25, 0.4 + k * 0.38, 0, NC); }
  add(g, box(1.1, 0.12, L + 0.1), toon('#e2242a'), 0, h + 0.06, 0, NC); return g; };
const vitrineLoja = (st, x, z0, z1, lado, l1, l2, bg, fg, quebrada, seed) => { const zc = (z0 + z1) / 2, L = z0 - z1, ry = lado > 0 ? -PI / 2 : PI / 2; const escuro = toon('#3a3640');
  add(st, box(0.35, 6, 0.35), toon('#efe9de'), x, 3, z0, NC); add(st, box(0.3, 1.0, L), escuro, x, 4.1, zc, NC);
  tela(st, lojaTex(l1, l2, bg, fg), L - 0.7, 0.8, x - lado * 0.16, 4.1, zc, ry, { fog: true });
  const v = add(st, box(0.05, 3.6, L - 0.4), vidroT(), x, 1.8, zc, NC); v.userData.ndSkip = true; if (quebrada) v.visible = quebrada < 2;
  if (quebrada) { const rc = add(st, new THREE.PlaneGeometry(L - 0.4, 3.6), new THREE.MeshBasicMaterial({ map: rachaTex(), transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide }), x - lado * 0.03, 1.8, zc, NC); rc.rotation.y = ry; rc.userData.noink = true; rc.userData.ndSkip = true;
    const r = rng(seed); for (let k = 0; k < 14; k++) { const c = add(st, new THREE.CircleGeometry(0.05 + r() * 0.09, 3), toon('#dfeef8'), x - lado * (0.3 + r() * 1.6), 0.01, zc + (r() - 0.5) * L, NC); c.rotation.x = -PI / 2; c.rotation.z = r() * 6; } }
  // dentro da loja: fundo, balcão e uma luz fraca
  const fx = x + lado * 6; add(st, box(0.2, 4.5, L), toon(bg), fx, 2.25, zc, NC); add(st, box(6, 0.2, L), toon('#2a2830'), x + lado * 3, 4.6, zc, NC);
  add(st, box(1.6, 1.0, 0.6), toon('#efe9de'), x + lado * 3.6, 0.5, zc - L * 0.25); const r = rng(seed + 3);
  for (let k = 0; k < 3; k++) add(st, box(0.5, 1.6, 1.2), toon(['#c9a77a', '#7a8a9a', '#e8e4da'][k]), fx - lado * 0.35, 0.8 + (r() < 0.3 ? -0.4 : 0), zc + (k - 1) * 1.6).rotation.z = r() < 0.3 ? lado * 0.9 : 0; };

// ---------------- os fundos do shopping ----------------
// planta (metros): Corredor C x ∈ [-4, 4], z de +6 (praça de alimentação) a -36 (entrada do supermercado); supermercado x ∈ [-18, 18], z ∈ [-36, -64];
// parede com a porta corta-fogo em z = -64 (x = 0); doca z ∈ [-64, -80], portas de enrolar em z = -80 (x = -7 e x = 7); pátio dos caminhões z < -80, um degrau abaixo (y = -1.35)
export const YP = -1.35, ZDOCA = -80, ZCF = -64;
export function fundos(E) {
  const S = E.set('fundos'), st = new THREE.Group(), X = {}, r = rng(505);
  const parede = toon('#efe9de'), concreto = texM(T.concreto(6, '#b0aba2'), 6, 4), escuro = toon('#2a2830'), cromo = M.cromo, amarelo = toon('#f5c63a');
  // ===== CORREDOR C =====
  add(st, box(8.4, 0.1, 44), texM(pisoTex(), 2, 11), 0, -0.05, -15, NC);
  // teto com a claraboia (abertura x ∈ [-2.2, 2.2]) e as vigas
  for (const s of [-1, 1]) { add(st, box(1.9, 0.4, 44), toon('#e4ded2'), s * 3.15, 6.0, -15, NC); add(st, box(0.3, 1.2, 44), toon('#d8d2c6'), s * 2.25, 6.6, -15, NC); }
  for (let z = 6; z >= -36; z -= 3) add(st, box(4.6, 0.25, 0.22), toon('#cfc8ba'), 0, 7.2, z, NC);
  for (let z = 6; z >= -36; z -= 3) for (const s of [-1, 1]) barra(st, toon('#cfc8ba'), [s * 2.25, 7.2, z], [s * 2.25, 6.6, z], 0.06, 6);
  add(st, box(4.5, 0.03, 44), new THREE.MeshBasicMaterial({ color: '#ffd9c0', transparent: true, opacity: 0.1, depthWrite: false, fog: false }), 0, 7.32, -15, NC).userData.noink = true;
  // lojas dos dois lados (vitrines quebradas)
  const lojas = [['ÓTICA VISÃO', 'ÓCULOS · LENTES', '#2a6fd0', '#ffffff'], ['BRINQUEDOS DO TIO', 'PELÚCIA · BONECAS', '#f5c63a', '#c0242a'], ['PASSO CERTO', 'CALÇADOS', '#2b2f3d', '#f5c63a'], ['CASA DO CELULAR', 'CAPINHAS · CARREGADOR', '#58a845', '#ffffff'],
    ['PERFUMARIA FLOR', 'COSMÉTICOS', '#d86aa8', '#ffffff'], ['LOTÉRICA SORTE GRANDE', 'MEGA · QUINA', '#1f6f4a', '#f5c63a'], ['MODA PRAIA RESENDE', 'BIQUÍNI · SUNGA', '#e07a1a', '#ffffff'], ['LIVRARIA DA SERRA', 'LIVROS · PAPELARIA', '#5b2a86', '#ffffff']];
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const k = i * 2 + (s > 0 ? 1 : 0); const z0 = 6 - i * 10.5, z1 = z0 - 10.5; vitrineLoja(st, s * 4, z0, z1, s, ...lojas[k], (i + (s > 0)) % 3 === 0 ? 2 : 1, 40 + k); }
  for (const s of [-1, 1]) add(st, box(0.35, 6, 0.35), toon('#efe9de'), s * 4, 3, -36, NC);
  // placas penduradas
  for (const [z, l1, l2] of [[-2, 'CORREDOR C', 'SUPERMERCADO · DOCA ↓'], [-22, 'CORREDOR C', '← PRAÇA DE ALIMENTAÇÃO']]) { const pg = grp(st, 0, 5.1, z); for (const s of [-1, 1]) add(pg, cyl(0.015, 0.015, 0.9, 5), cromo, s * 1.1, 0.75, 0);
    add(pg, box(2.6, 0.7, 0.08), escuro, 0, 0, 0); for (const s of [-1, 1]) tela(pg, placaTx(l1, l2, '#2a2830', '#f5c63a', 1024, 280), 2.5, 0.66, 0, 0, s * 0.045, s > 0 ? 0 : PI); }
  // bancos, vasos com palmeira, lixeira derrubada, um carrinho de bebê abandonado, o quiosque de pipoca
  for (const [x, z, ry] of [[-2.6, -6, 0], [2.6, -16, PI], [-2.6, -27, 0]]) { const b = grp(st, x, 0, z, PI / 2 + ry); add(b, box(2.2, 0.12, 0.6), toon('#8a5a36'), 0, 0.45, 0); for (const s of [-1, 1]) add(b, box(0.1, 0.45, 0.5), cromo, s * 0.95, 0.22, 0); }
  for (const [x, z] of [[2.9, -3], [-2.9, -12], [2.9, -24], [-2.9, -33]]) { add(st, cyl(0.55, 0.45, 0.7, 14), toon('#e8e2d6'), x, 0.35, z); arvore(st, x, z, 3.6, 'palmeira', 0.7); }
  { const lx = add(st, cyl(0.25, 0.22, 0.8, 12), toon('#4a4d56'), 1.6, 0.25, -9); lx.rotation.z = PI / 2; for (let k = 0; k < 6; k++) add(st, box(0.2, 0.02, 0.15), toon(['#f2efe6', '#e8303a', '#2a6fd0'][k % 3]), 2.2 + r() * 1.2, 0.01, -9.5 + r() * 1.2, NC); }
  { const pp = grp(st, -1.4, 0, -19, 0.4); add(pp, box(1.0, 1.0, 0.7), toon('#e8303a'), 0, 0.6, 0); add(pp, box(0.9, 0.7, 0.6), V3.vidro(false), 0, 1.45, 0); add(pp, box(1.1, 0.1, 0.8), toon('#f5c63a'), 0, 1.85, 0); for (const s of [-1, 1]) add(pp, cyl(0.2, 0.2, 0.06, 12), M.borracha, s * 0.4, 0.15, 0.38).rotation.x = PI / 2; }
  // luzes de emergência (caixinhas na parede)
  const em = []; for (let z = 2; z >= -34; z -= 8) for (const s of [-1, 1]) { add(st, box(0.12, 0.18, 0.5), toon('#f2f0ea'), s * 3.85, 3.4, z); add(st, box(0.02, 0.08, 0.36), glowM('#fff6dc'), s * 3.78, 3.4, z, NC); em.push([s * 3.7, 3.4, z]); }
  X.halosEmerg = halos(S, em, '#fff2d0', 0.9, 0.5);
  // fundo do corredor (praça de alimentação, no escuro)
  add(st, box(8.4, 6, 0.3), escuro, 0, 3, 14, NC); tela(st, lojaTex('PRAÇA DE ALIMENTAÇÃO', '2º PISO · ESCADA ROLANTE', '#4a1a7a', '#f5c63a'), 6, 1.1, 0, 4.3, 13.8, PI);
  for (const s of [-1, 1]) add(st, box(0.3, 6, 8), parede, s * 4.15, 3, 10, NC); add(st, box(8.4, 0.3, 8), toon('#e4ded2'), 0, 6, 10, NC); add(st, box(8.4, 0.1, 8), texM(pisoTex(), 2, 2), 0, -0.05, 10, NC);
  // feixes de luz da claraboia (luz do amanhecer vindo do -z, descendo para +z)
  const fm = new THREE.MeshBasicMaterial({ map: feixeTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, opacity: 0.32 });
  const FX = new THREE.Group(); S.add(FX); dyn(FX); const tilt = -0.85, comp = 7.2 / Math.cos(tilt);
  for (let k = 0; k < 16; k++) { const zt = 2 - k * 2.6 + r() * 0.8, x = (r() - 0.5) * 3.4, w = 0.3 + r() * 0.7; const fg = grp(FX, x, 3.6, zt - Math.tan(tilt) * 3.6); fg.rotation.x = tilt;
    for (const rot of [0, PI / 2]) { const m = add(fg, new THREE.PlaneGeometry(w, comp), fm, 0, 0, 0, NC); m.rotation.y = rot; m.userData.noink = true; } }
  X.feixes = (k) => { FX.visible = k > 0.01; fm.opacity = 0.32 * k; };
  // ===== SUPERMERCADO =====
  for (const s of [-1, 1]) add(st, box(14, 6, 0.4), parede, s * 11, 3, -36.2, NC); // frente (vão x ∈ [-4, 4])
  add(st, box(8.4, 2.0, 0.4), parede, 0, 5.0, -36.2, NC); tela(st, mercadoTex(), 13, 2.0, 0, 5.1, -35.95, 0, { fog: true });
  { const gate = add(st, box(8.0, 1.5, 0.12), toon('#ffffff', { map: enrolarTex(4, 1.2) }), 0, 3.25, -36.35, NC); gate.rotation.x = 0.06; add(st, box(8.2, 0.4, 0.5), toon('#8a9099'), 0, 4.15, -36.3, NC); }
  add(st, box(36, 0.1, 28.4), texM(pisoMercado(), 12, 9), 0, -0.04, -50, NC); add(st, box(36, 0.3, 28.4), toon('#dcd8ce'), 0, 6.1, -50, NC);
  for (const s of [-1, 1]) add(st, box(0.4, 6, 28.4), parede, s * 18.2, 3, -50, NC);
  // luminárias (algumas apagadas) e luz de emergência
  const fl = []; for (let x = -13; x <= 13; x += 6.5) for (let z = -40; z >= -61; z -= 5) { const on = r() < 0.55; add(st, box(0.3, 0.06, 2.6), on ? glowM('#f2fbff') : toon('#9aa0a8'), x, 5.9, z, NC); if (on) fl.push([x, 5.8, z]); }
  X.halosMercado = halos(S, fl, '#e6f4ff', 1.6, 0.42);
  // caixas (checkouts) logo na entrada
  for (const x of [-14, -10, -6, 6, 10, 14]) { const c = grp(st, x, 0, -40); add(c, box(0.9, 0.9, 3.2), toon('#e8e4da'), 0, 0.45, 0); add(c, box(0.6, 0.04, 2.8), toon('#1d1d22'), 0, 0.92, 0.1); add(c, box(0.5, 0.4, 0.4), escuro, -0.1, 1.1, -1.3);
    add(c, cyl(0.03, 0.03, 1.4, 6), cromo, 0.35, 1.6, -1.5); add(c, box(0.3, 0.3, 0.05), glowM(x % 4 ? '#e8303a' : '#58a845'), 0.35, 2.4, -1.5, NC); }
  // gôndolas: corredor central x ∈ [-2.65, 2.65]; a da farinha fica do lado direito do corredor central
  const cores = [['#e8303a', '#f5c63a', '#2a6fd0', '#58a845'], ['#7a3ad0', '#f2efe6', '#e07a1a'], ['#1f6f4a', '#c0242a', '#f5c63a', '#2a2a34'], ['#2a6fd0', '#e8e4da', '#ff8ac0']];
  for (const [i, x] of [-13, -8, -3.2, 3.2, 8, 13].entries()) { const mA = x === 3.2 ? farinhaPrat() : prateleiraTex(100 + i, cores[i % 4], i % 2 ? 'garrafa' : 'pote'); gondola(st, x, -44, -59.5, mA, prateleiraTex(120 + i, cores[(i + 1) % 4], i % 3 ? 'pote' : 'garrafa')); }
  for (const [x, l] of [[-10.5, 'BEBIDAS'], [-5.6, 'LIMPEZA'], [0, 'FARINHAS · MASSAS'], [5.6, 'MERCEARIA'], [10.5, 'BISCOITOS']]) { const pg = grp(st, x, 4.4, -44.5); for (const s of [-1, 1]) add(pg, cyl(0.012, 0.012, 1.5, 5), cromo, s * 0.9, 0.9, 0);
    add(pg, box(2.2, 0.5, 0.05), toon('#e2242a'), 0, 0, 0); for (const s of [-1, 1]) tela(pg, placaTx(l, null, '#e2242a', '#ffffff', 1024, 230), 2.1, 0.47, 0, 0, s * 0.03, s > 0 ? 0 : PI); }
  // paletes de farinha no corredor central (explodem quando a Vó passa) + saco caído
  X.paletesFarinha = [[1.6, -49.5], [-1.7, -54.0], [1.5, -58.2]]; X.paletesFarinha.forEach(([x, z], i) => sacos(st, x, z, 0.1 * (i - 1), 60 + i, 4));
  for (let k = 0; k < 4; k++) caixasPalete(st, -15.5 + (k % 2) * 1.4, -62.5 + Math.floor(k / 2) * 0.1, 0, 70 + k, 2 + (k % 2));
  // geladeiras (laticínios / açougue) na parede dos fundos, dos dois lados da porta, e a faixa pintada com as seções
  for (const [a, b, l] of [[-17.6, -2.2, 'AÇOUGUE · FRIOS'], [2.2, 17.6, 'LATICÍNIOS · PADARIA']]) { const L = b - a, xc = (a + b) / 2; const gg = grp(st, xc, 0, ZCF + 0.75);
    add(gg, box(L, 2.3, 1.1), toon('#e8e6e0'), 0, 1.15, 0); add(gg, new THREE.PlaneGeometry(L - 0.2, 1.75), new THREE.MeshBasicMaterial({ map: geladeiraTex(L, xc > 0), fog: true }), 0, 1.25, 0.56, NC).userData.noink = true;
    for (let x = -L / 2 + 0.9; x < L / 2 - 0.2; x += 0.9) add(gg, box(0.04, 1.8, 0.04), cromo, x, 1.25, 0.58, NC);
    add(gg, box(L, 0.4, 1.2), toon(xc > 0 ? '#2a6fd0' : '#c8222c'), 0, 2.5, 0.05); tela(st, placaTx(l, null, xc > 0 ? '#2a6fd0' : '#c8222c', '#ffffff', 1024, 120), Math.min(8, L - 1), 0.36, xc, 2.5, ZCF + 1.37, 0); }
  add(st, box(36, 0.9, 0.06), toon('#f5c63a'), 0, 4.4, ZCF + 0.23, NC);
  // parede dos fundos (z = -64) com a porta corta-fogo
  add(st, box(17.4, 6.5, 0.4), parede, -9.35, 3.25, ZCF, NC); add(st, box(17.4, 6.5, 0.4), parede, 9.35, 3.25, ZCF, NC); add(st, box(1.3, 4.2, 0.4), parede, 0, 4.4, ZCF, NC);
  for (const s of [1, -1]) { const zz = ZCF + s * 0.22; tela(st, emergTex(), 0.9, 0.28, 0, 2.62, zz, s > 0 ? 0 : PI); tela(st, cfTex(), 0.8, 0.4, -1.3, 1.6, zz, s > 0 ? 0 : PI); add(st, box(1.5, 0.12, 0.08), toon('#8a1018'), 0, 2.33, zz, NC); for (const x of [-0.7, 0.7]) add(st, box(0.1, 2.35, 0.08), toon('#8a1018'), x, 1.17, zz, NC); }
  { const pd = grp(S, -0.62, 0, ZCF); dyn(pd); const folha = grp(pd, 0.62, 0, 0); const aco = toon('#c03a30');
    // folha com o vão da janelinha (x -0.05..0.35, y 1.37..1.87) de verdade, para filmar através do vidro aramado
    add(folha, box(0.56, 2.26, 0.07), aco, -0.33, 1.14, 0); add(folha, box(0.26, 2.26, 0.07), aco, 0.48, 1.14, 0); add(folha, box(0.4, 1.36, 0.07), aco, 0.15, 0.69, 0); add(folha, box(0.4, 0.4, 0.07), aco, 0.15, 2.07, 0);
    const vj = add(folha, box(0.4, 0.5, 0.01), vidroT(), 0.15, 1.62, 0, NC); vj.userData.ndSkip = true; const moldura = toon('#1d1d22'); for (const s of [1, -1]) { add(folha, box(0.46, 0.04, 0.09), moldura, 0.15, 1.62 + s * 0.27, 0, NC); add(folha, box(0.04, 0.58, 0.09), moldura, 0.15 + s * 0.22, 1.62, 0, NC); }
    for (const s of [1, -1]) { add(folha, box(0.9, 0.06, 0.06), cromo, 0.05, 1.02, s * 0.07); for (const x of [-0.42, 0.52]) add(folha, box(0.05, 0.06, 0.12), cromo, x, 1.02, s * 0.05); }
    add(folha, box(0.03, 0.42, 0.075), toon('#f2efe6'), 0.15, 1.62, 0, NC).visible = false;
    X.cf = { g: pd, folha, abre: (k, tremor = 0, t = 0) => { pd.rotation.y = -k * 1.5 + Math.sin(t * 37) * 0.012 * tremor; folha.position.z = Math.sin(t * 29) * 0.012 * tremor; }, janela: [0.15, 1.62, ZCF] }; X.cf.abre(0); }
  // ===== DOCA =====
  add(st, box(36, 0.1, 16), texM(T.concreto(9, '#a9a59c'), 8, 4), 0, -0.04, -72, NC); add(st, box(36, 0.3, 16.4), toon('#c9c4ba'), 0, 6.6, -72, NC);
  for (const s of [-1, 1]) add(st, box(0.4, 6.6, 16.4), concreto, s * 18.2, 3.3, -72, NC);
  for (const z of [-65.4, -78.6]) add(st, box(34, 0.012, 0.16), amarelo, 0, 0.005, z, NC); for (const x of [-7, 7]) for (const s of [-1, 1]) add(st, box(0.16, 0.012, 13), amarelo, x + s * 2.2, 0.005, -72, NC);
  for (let x = -16; x <= 16; x += 4) add(st, box(0.25, 0.6, 16), toon('#8a9099'), x, 6.2, -72, NC); // treliça
  const dl = []; for (let x = -12; x <= 12; x += 8) for (const z of [-68, -75]) { add(st, cyl(0.35, 0.5, 0.3, 12), escuro, x, 5.9, z); add(st, cyl(0.42, 0.42, 0.02, 12), toon('#9aa0a8'), x, 5.74, z, NC); dl.push([x, 5.7, z]); }
  // parede das portas (z = -80): vãos em x = -7 e x = 7 (3.6 x 4.0); a porta do meio fechada
  const ws = [[-18, -8.8], [-5.2, 5.2], [8.8, 18]]; ws.forEach(([a, b]) => add(st, box(b - a, 6.6, 0.4), concreto, (a + b) / 2, 3.3, ZDOCA, NC));
  for (const x of [-7, 7]) { add(st, box(3.6, 2.6, 0.4), concreto, x, 5.3, ZDOCA, NC); const rolo = add(st, cyl(0.32, 0.32, 3.8, 14), toon('#8a9099'), x, 4.3, ZDOCA + 0.25); rolo.rotation.z = PI / 2;
    for (const s of [-1, 1]) { add(st, box(0.12, 4.0, 0.12), toon('#6a6d76'), x + s * 1.86, 2.0, ZDOCA + 0.2); add(st, box(0.2, 0.5, 0.35), M.borracha, x + s * 1.6, 0.0, ZDOCA - 0.35); }
    const nivel = add(st, box(3.0, 0.06, 1.0), toon('#ffffff', { map: docaTex(x < 0 ? 1 : 2) }), x, 0.0, ZDOCA - 0.3, NC); nivel.material.map.repeat.set(1, 1);
    tela(st, docaTex(x < 0 ? 1 : 2), 1.6, 0.8, x, 5.1, ZDOCA + 0.22, 0); }
  { const pm = add(st, box(3.6, 3.4, 0.1), toon('#ffffff', { map: enrolarTex(2, 2) }), 0, 2.4, ZDOCA + 0.24, NC); add(st, cyl(0.32, 0.32, 3.8, 14), toon('#8a9099'), 0, 4.3, ZDOCA + 0.25).rotation.z = PI / 2; tela(st, docaTex(3), 1.6, 0.8, 0, 5.1, ZDOCA + 0.32, 0); }
  // paletes, gaiolas, uma paleteira, extintor, lixo de papelão
  for (const [x, z, ry, a] of [[-15, -67, 0.1, 3], [-13.4, -67.2, -0.05, 2], [-15.2, -70.2, 0.2, 3], [13.6, -66.8, 0, 3], [15.2, -67, 0.1, 2], [14.4, -70.6, -0.1, 1], [-2.6, -77.4, 0.3, 1]]) caixasPalete(st, x, z, ry, Math.round(x * 7 + z), a);
  for (const [x, z] of [[11.0, -66.2], [-11.4, -66.0]]) { const g = grp(st, x, 0, z, 0.2);     for (let k = 0; k < 6; k++) add(g, box(1.0, 0.03, 0.03), M.aco, 0, 0.2 + k * 0.32, 0.4, NC); for (const s of [-1, 1]) add(g, box(0.03, 1.8, 0.03), M.aco, s * 0.5, 0.9, 0.4, NC); add(g, box(0.9, 0.7, 0.7), toon('#c9a77a'), 0, 0.5, 0); }
  { const pj = grp(st, 3.4, 0, -74, 0.6); add(pj, box(0.55, 0.08, 1.2), toon('#e8303a'), 0, 0.1, 0); add(pj, box(0.5, 0.3, 0.2), toon('#e8303a'), 0, 0.25, 0.65); barra(pj, toon('#1d1d22'), [0, 0.3, 0.7], [0, 1.15, 0.95], 0.025, 6); add(pj, box(0.35, 0.05, 0.05), toon('#1d1d22'), 0, 1.15, 0.95); }
  { add(st, cyl(0.1, 0.1, 0.55, 10), toon('#e0242a'), -17.7, 1.0, -66); add(st, box(0.5, 0.6, 0.02), toon('#e0242a'), -17.95, 1.9, -66, NC); }
  for (let k = 0; k < 10; k++) { const c = add(st, box(0.5 + r() * 0.4, 0.02, 0.4 + r() * 0.3), toon('#c9a77a'), -8 + r() * 16, 0.01, -66 - r() * 12, NC); c.rotation.y = r() * 3; }
  // ===== PÁTIO DOS CAMINHÕES (um degrau abaixo) =====
  add(st, box(36.4, 1.35, 0.4), concreto, 0, YP / 2, ZDOCA - 0.2, NC); add(st, box(600, 0.1, 560), texM(T.asfalto(46), 70, 66, '#e0dce0'), 0, YP - 0.05, -120, NC);
  add(st, box(37.2, -YP, 98), toon('#8a847c'), 0, YP / 2, -31.6, NC); // base do prédio (o piso de dentro fica 1,35 m acima do pátio)
  // fachada dos fundos vista do pátio: platibanda, faixa de metal ondulado e o letreiro do recebimento
  add(st, box(37.2, 2.4, 0.5), toon('#ffffff', { map: chapaTex(12, 1) }), 0, 7.8, ZDOCA - 0.05, NC); add(st, box(37.4, 0.3, 0.7), toon('#c8222c'), 0, 9.05, ZDOCA - 0.1, NC);
  tela(st, placaTx('SHOPPING RESENDE', 'RECEBIMENTO · DOCAS 1 · 2 · 3', '#1d2a44', '#f5c63a', 1024, 256), 9, 2.2, -2, 7.8, ZDOCA - 0.32, PI);
  for (const s of [-1, 1]) add(st, box(0.5, 2.4, 98), toon('#ffffff', { map: chapaTex(30, 1) }), s * 18.4, 7.8, -31.6, NC);
  for (const x of [-12, 0, 12]) { add(st, box(0.7, 0.3, 0.7), toon('#3a3d46'), x, 6.3, ZDOCA - 0.55); add(st, box(0.5, 0.06, 0.5), glowM('#ffe8b8'), x, 6.14, ZDOCA - 0.55, NC); }
  for (const x of [-7, 7]) for (const s of [-1, 1]) add(st, box(0.15, 0.012, 18), amarelo, x + s * 1.6, YP + 0.006, ZDOCA - 9, NC);
  // muro, portão, guarita, postes, árvores, outras carretas paradas, morros e a cidade de manhã
  for (const [a, b] of [[-100, 0], [14, 60]]) { add(st, box(b - a, 2.6, 0.4), concreto, (a + b) / 2, YP + 1.3, -150, NC); add(st, box(b - a, 0.03, 0.03), M.aco, (a + b) / 2, YP + 3.1, -150, NC); for (let x = a + 2; x < b; x += 4) add(st, cyl(0.02, 0.02, 0.6, 4), M.aco, x, YP + 2.9, -150, NC); }
  for (const x of [0, 14]) { add(st, box(0.6, 3.4, 0.6), toon('#c8222c'), x, YP + 1.7, -150, NC); } // portão de saída (aberto)
  for (let z = -152; z > -400; z -= 6) add(st, box(0.2, 0.012, 3), toon('#f2efe6'), 7, YP + 0.006, z, NC); // faixa da estrada
  { const gu = grp(st, 66, YP, -146); add(gu, box(3, 2.8, 3), toon('#efe9de'), 0, 1.4, 0); add(gu, box(3.4, 0.2, 3.4), toon('#3a3640'), 0, 2.9, 0); add(gu, box(1.4, 1.0, 0.05), V3.vidro(false), 0, 1.6, -1.53); }
  for (const [x, z] of [[-30, -100], [30, -100], [-30, -130], [30, -130], [0, -140]]) { add(st, cyl(0.12, 0.18, 9, 8), toon('#6a6d76'), x, YP + 4.5, z); add(st, box(1.4, 0.15, 0.4), toon('#6a6d76'), x + 0.5, YP + 9, z); }
  for (let k = 0; k < 14; k++) arvore(st, -110 + k * 16 + r() * 6, -156 - r() * 10, 6 + r() * 4, k % 3 ? 'copa' : 'palmeira', YP);
  for (const [x, z, ry, c] of [[-26, -112, 0.05, '#2c3550'], [-34, -118, -0.04, '#8a2a20'], [28, -122, PI + 0.1, '#1f6f4a']]) { const cg = new THREE.Group(); st.add(cg); cg.position.set(x, YP, z); cg.rotation.y = ry; V3.carreta(cg, { L: 12, tipo: 'bau', cor: '#3a3d46', seed: Math.abs(Math.round(x)), h: 2.6 }); }
  for (let k = 0; k < 36; k++) { const h = add(st, sph(1, 14, 8), toon(['#3a5a48', '#41604c', '#36523f', '#4a6a50'][k % 4]), -320 + k * 18 + r() * 10, YP - 10, -330 - r() * 140, NC); h.scale.set(38 + r() * 40, 26 + r() * 34, 30); }
  for (let k = 0; k < 70; k++) { const x = -260 + r() * 480, z = -190 - r() * 90, w = 6 + r() * 9, h = 4 + r() * 9, d = 6 + r() * 6; if (Math.abs(x - 7) < 16) continue; add(st, box(w, h, d), toon(['#d8cfc0', '#cfc2ae', '#e0d6c4', '#bfb4a2'][k % 4]), x, YP + h / 2, z, NC); add(st, box(w + 0.4, 0.5, d + 0.4), toon('#a04a32'), x, YP + h + 0.25, z, NC); }
  X.fumacas = [[-120, 6, -260], [80, 4, -300]];
  // ===== CAMINHÃO FRIGORÍFICO "BOI BOM" encostado na doca 1 (de ré) =====
  { const bb = V3.caminhaoBoiBom(S, { abertas: 0 }); bb.position.set(-7, YP, ZDOCA - 0.3 - 13.15); bb.rotation.y = PI / 2; dyn(bb); const bau = bb.userData.bau; X.bb = bb;
    // interior do baú (coordenadas locais da carreta: x ∈ [-12.4, 0], piso y = 1.57, teto y = 4.22, z ∈ [-1.2, 1.2])
    const I = grp(bau, 0, 0, 0); const gm = toon('#ffffff', { map: P.tex(geloTex(), 3, 1) });
    for (const s of [-1, 1]) add(I, box(12.2, 2.6, 0.02), gm, -6.2, 2.88, s * 1.18, NC); add(I, box(12.2, 0.02, 2.36), gm, -6.2, 4.12, 0, NC); add(I, box(12.2, 0.03, 2.36), toon('#a9c4d6'), -6.2, 1.6, 0, NC); add(I, box(0.02, 2.6, 2.36), gm, -0.1, 2.88, 0, NC);
    for (const s of [-1, 1]) barra(I, M.aco, [-0.5, 4.0, s * 0.55], [-12.0, 4.0, s * 0.55], 0.03, 6);
    const cm = toon('#ffffff', { map: P.tex(carneTex()) }); const geo = new THREE.LatheGeometry([[0, -0.78], [0.1, -0.72], [0.2, -0.5], [0.27, -0.2], [0.26, 0.08], [0.2, 0.36], [0.12, 0.58], [0.06, 0.74], [0, 0.8]].map(([a, b]) => new THREE.Vector2(a, b)), 12);
    for (let k = 0; k < 9; k++) for (const s of [-1, 1]) { if ((k + (s > 0)) % 4 === 3) continue; const x = -1.6 - k * 1.2 + s * 0.3; const c = add(I, geo, cm, x, 3.05, s * 0.55); c.scale.set(1.0, 0.95, 0.62); c.rotation.y = (r() - 0.5) * 0.8;
      add(I, cyl(0.008, 0.008, 0.25, 4), M.aco, x, 3.88, s * 0.55, NC); add(I, new THREE.TorusGeometry(0.05, 0.01, 5, 10, PI * 1.4), M.aco, x, 3.98, s * 0.55, NC); }
    for (let k = 0; k < 18; k++) { const sp = add(I, new THREE.ConeGeometry(0.03 + r() * 0.03, 0.12 + r() * 0.22, 5), toon('#e8f6ff'), -0.8 - r() * 11, 4.05, (r() < 0.5 ? -1 : 1) * (0.8 + r() * 0.3), NC); sp.rotation.x = PI; }
    // unidade de frio: luz azul de dentro
    X.bauLuz = () => { bb.updateWorldMatrix(true, true); return bau.localToWorld(new THREE.Vector3(-6, 3.6, 0)).toArray(); };
    X.bauPonto = (lx, ly, lz) => { bb.updateWorldMatrix(true, true); return bau.localToWorld(new THREE.Vector3(lx, ly, lz)).toArray(); };
    X.abreBau = (k) => bau.userData.abrir(k); X.abreBau(0); }
  // ===== caixinha de som (dinâmica) =====
  { const cx = new THREE.Group(); S.add(cx); dyn(cx); add(cx, cyl(0.07, 0.07, 0.2, 14), toon('#1b1b20'), 0, 0.07, 0).rotation.z = PI / 2; for (const s of [-1, 1]) add(cx, cyl(0.072, 0.072, 0.02, 14), toon('#3ad0ff'), s * 0.1, 0.07, 0, NC).rotation.z = PI / 2;
    add(cx, box(0.14, 0.02, 0.06), toon('#e8303a'), 0, 0.145, 0, NC); X.caixinha = cx; cx.visible = false; }
  // termômetro digital do baú (na doca 1) — o Baltazar lê "menos dois"
  { const c = cv(256, 128); const [cc, g] = c; g.fillStyle = '#14161c'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#2a2d36'; g.fillRect(0, 0, 256, 30); N2c(g, 'TEMP. BAÚ', 128, 16, 20, '#c8d0dc'); N2c(g, '-2,0 °C', 128, 80, 58, '#ff4a3a');
    const tt = tex(cc); add(st, box(0.62, 0.34, 0.06), toon('#3a3d46'), -9.25, 2.0, ZDOCA + 0.23, NC); tela(st, tt, 0.56, 0.28, -9.25, 2.0, ZDOCA + 0.27, 0); X.termo = [-9.25, 2.0, ZDOCA + 0.27]; }
  // a frigideira de ferro (3D, quando cai da mão da Vó) e o xale de chita que cobre a Vó
  { const pn = new THREE.Group(); S.add(pn); dyn(pn); const ferro = toon('#26262c'); add(pn, cyl(0.15, 0.12, 0.05, 20), ferro, 0, 0.025, 0); add(pn, cyl(0.13, 0.13, 0.008, 20), toon('#3a3a42'), 0, 0.048, 0, NC);
    add(pn, box(0.28, 0.03, 0.04), ferro, 0.28, 0.04, 0).rotation.z = 0.12; pn.visible = false; X.panela = pn; }
  { const mt = new THREE.Group(); S.add(mt); dyn(mt); const ch = toon('#ffffff', { map: P.tex(chitaTex(), 2, 2) });
    const corpo = add(mt, new THREE.LatheGeometry([[0, 0.0], [0.34, 0.02], [0.4, 0.2], [0.34, 0.5], [0.26, 0.72], [0.2, 0.86], [0.16, 0.98], [0.09, 1.04], [0, 1.06]].map(([a, b]) => new THREE.Vector2(a, b)), 14), ch, 0, 0, 0);
    corpo.scale.set(1, 1, 0.8); corpo.rotation.x = -0.12; const pe = add(mt, new THREE.CapsuleGeometry(0.17, 0.5, 4, 10), ch, 0, 0.14, 0.36); pe.rotation.x = PI / 2; pe.scale.set(1.4, 1, 0.7); mt.visible = false; X.manto = mt; }
  X.halosDoca = halos(S, dl, '#fff2dc', 1.4, 0.3);
  S.add(E.mergeStatic(st));
  return X;
}

// ---------------- quiosque de capinhas (átrio do Ep. 4, para o caos das 04h20) ----------------
export function quiosque(E, x, z, ry = 0) { const S = E.set('shop'); const g = grp(S, x, 0, z, ry); const roxo = toon('#58a845');
  add(g, box(2.6, 1.05, 1.3), toon('#f2efe6'), 0, 0.52, 0); add(g, box(2.7, 0.06, 1.4), roxo, 0, 1.08, 0); for (const sx of [-1.2, 1.2]) for (const sz of [-0.55, 0.55]) add(g, cyl(0.04, 0.04, 1.4, 6), M.cromo, sx, 1.8, sz);
  add(g, box(2.8, 0.35, 1.5), roxo, 0, 2.55, 0); for (const s of [-1, 1]) tela(g, lojaTex('CAPINHA & CIA', 'CAPINHAS · PELÍCULAS', '#58a845', '#ffffff'), 2.6, 0.32, 0, 2.55, s * 0.76, s > 0 ? 0 : PI);
  const r = rng(77); for (let k = 0; k < 40; k++) { const c = add(g, box(0.11, 0.2, 0.02), toon(['#ff8ac0', '#7ae0ff', '#f5c63a', '#e8303a', '#1d1d22', '#9aff8a'][k % 6]), -1.15 + (k % 20) * 0.12, 1.3 + Math.floor(k / 20) * 0.28, 0.6 * (k % 2 ? 1 : -1), NC); c.rotation.y = (r() - 0.5) * 0.3; }
  return g; }
