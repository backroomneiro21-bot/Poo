// Biblioteca 3D da série: materiais toon, texturas pintadas, geometria, veículos, placas e props (tudo 3D, com tinta no pós).
import * as THREE from 'three';
import * as P from './paint.js';

export const rx = (a) => a * Math.PI / 180;
const grad = (() => { const d = new Uint8Array([120, 120, 120, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const cache = new Map();
export const toon = (color, extra = {}) => { const k = color + JSON.stringify(Object.keys(extra)); if (!Object.keys(extra).length && cache.has(k)) return cache.get(k);
  const m = new THREE.MeshToonMaterial({ gradientMap: grad, color, ...extra }); if (!Object.keys(extra).length) cache.set(k, m); return m; };
export const glowM = (color) => new THREE.MeshBasicMaterial({ color, fog: true });
export const texM = (canvas, rxp = 1, ryp = 1, color = '#ffffff', extra = {}) => toon(color, { map: P.tex(canvas, rxp, ryp), ...extra });
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// ---------- texturas pintadas novas ----------
export const T = {
  asfalto(seed = 3) { const [c, g] = cv(512, 512), r = P.rng(seed); g.fillStyle = '#4b4d55'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,30,36' : '120,120,128'},${0.15 + r() * 0.3})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3); }
    for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(25,25,30,0.55)'; g.lineWidth = 2; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
    for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(30,30,36,0.35)'; g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 40, 20 + r() * 30, r() * 3, 0, 7); g.fill(); } return c; },
  concreto(seed = 4, base = '#b9b4aa') { const [c, g] = cv(256, 256), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,86,80' : '230,226,218'},${0.12 + r() * 0.2})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3); }
    g.strokeStyle = 'rgba(70,66,60,0.6)'; g.lineWidth = 2; g.strokeRect(1, 1, 254, 254);
    for (let k = 0; k < 2; k++) { g.fillStyle = 'rgba(80,70,60,0.18)'; g.fillRect(r() * 200, 0, 8 + r() * 20, 256); } return c; },
  tijolo(seed = 5) { const [c, g] = cv(256, 256), r = P.rng(seed); g.fillStyle = '#b8a596'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 9; x++) { const ox = (y % 2) * 16; g.fillStyle = `hsl(${12 + r() * 10},${45 + r() * 15}%,${40 + r() * 12}%)`; g.fillRect(x * 32 - ox + 1, y * 16 + 1, 30, 14); }
    return c; },
  reboco(seed = 6, h = 40, s = 60, l = 62) { const [c, g] = cv(256, 256), r = P.rng(seed); g.fillStyle = `hsl(${h},${s}%,${l}%)`; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 700; i++) { g.fillStyle = `hsla(${h},${s}%,${l + (r() - 0.5) * 22}%,0.35)`; g.fillRect(r() * 256, r() * 256, 2 + r() * 5, 2 + r() * 5); }
    for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(60,40,30,0.18)'; g.beginPath(); g.ellipse(r() * 256, 200 + r() * 56, 40 + r() * 40, 20, 0, 0, 7); g.fill(); }
    if (r() < 0.6) { const x = r() * 200, y = r() * 200; g.fillStyle = '#b8a596'; g.fillRect(x, y, 30 + r() * 30, 20 + r() * 20); g.strokeStyle = 'rgba(90,60,50,.6)'; g.strokeRect(x, y, 40, 26); } return c; },
  calcadao(seed = 7) { const [c, g] = cv(512, 512); g.fillStyle = '#f2eee6'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#1d1c22';
    for (let k = -1; k < 5; k++) { g.beginPath(); for (let x = 0; x <= 512; x += 8) g.lineTo(x, k * 128 + 40 + 34 * Math.sin(x / 512 * Math.PI * 4)); for (let x = 512; x >= 0; x -= 8) g.lineTo(x, k * 128 + 84 + 34 * Math.sin(x / 512 * Math.PI * 4)); g.fill(); }
    return c; },
  grama(seed = 8) { const [c, g] = cv(256, 256), r = P.rng(seed); g.fillStyle = '#6d9a3f'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1400; i++) { g.strokeStyle = `hsla(${80 + r() * 30},${40 + r() * 20}%,${30 + r() * 25}%,0.7)`; g.lineWidth = 1.5; g.beginPath(); const x = r() * 256, y = r() * 256; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 4 - r() * 6); g.stroke(); } return c; },
  telhado(seed = 9) { return P.roof(seed); },
};

// ---------- geometria ----------
export const add = (parent, geo, mat, x = 0, y = 0, z = 0, opts = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = opts.recv ?? true; if (opts.noink) m.userData.noink = true; parent.add(m); return m; };
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const tbox = (w, h, d, t = 2) => { const g = box(w, h, d), uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); } return g; };
export const cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
export const sph = (r, a = 12, b = 8) => new THREE.SphereGeometry(r, a, b);
export const rbox = (w, h, d, r = 0.08) => { // caixa com cantos chanfrados (carros, ônibus)
  const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 3 }); g.translate(0, 0, -d / 2); return g; };

// texto pintado numa placa (canvas)
export const placaTex = (linhas, { w = 1024, h = 256, bg = '#1f7a3a', fg = '#ffffff', borda = '#ffffff', font = 'Lilita', size = 0, align = 'center' } = {}) => {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); if (borda) { g.strokeStyle = borda; g.lineWidth = Math.max(6, h * 0.04); g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1); }
  const L = Array.isArray(linhas) ? linhas : [linhas], fs = size || Math.min(h * 0.8 / L.length, w * 1.6 / Math.max(...L.map((s) => s.length)));
  g.fillStyle = fg; g.textAlign = align; g.textBaseline = 'middle'; g.font = `${fs}px ${font}, sans-serif`;
  L.forEach((s, i) => g.fillText(s, align === 'center' ? w / 2 : h * 0.15, h / 2 + (i - (L.length - 1) / 2) * fs * 1.08)); const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
export const placa = (parent, linhas, w, h, opts = {}, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  const tx = placaTex(linhas, { w: 1024, h: Math.round(1024 * h / w), ...opts }); const mats = [toon('#2b2f3d'), toon('#2b2f3d'), toon('#2b2f3d'), toon('#2b2f3d'), toon('#ffffff', { map: tx }), toon('#2b2f3d')];
  add(g, box(w, h, 0.08), mats); return g; };

// ---------- veículos (3D de verdade, inkados no pós) ----------
const vidro = toon('#2c4a66'), pneu = toon('#1b1b20'), aro = toon('#c9ced6'), farol = glowM('#fff6c8'), lanterna = glowM('#e0302a'), preto = toon('#26262c');
export const roda = (parent, x, y, z, r = 0.34, w = 0.24) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const p = add(g, cyl(r, r, w, 16), pneu); p.rotation.x = Math.PI / 2; const a = add(g, cyl(r * 0.55, r * 0.55, w + 0.02, 10), aro); a.rotation.x = Math.PI / 2; return g; };
export const carro = (parent, cor = '#c0392b', { x = 0, z = 0, ry = 0, tipo = 'sedan', portaAberta = false } = {}) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); const c = toon(cor);
  const L = tipo === 'hatch' ? 3.7 : tipo === 'suv' ? 4.5 : 4.3, W = 1.75;
  add(g, rbox(L, 0.62, W, 0.18), c, 0, 0.62, 0);
  const cab = add(g, rbox(tipo === 'hatch' ? 2.2 : 2.3, 0.56, W - 0.12, 0.2), c, tipo === 'hatch' ? -0.3 : -0.1, 1.18, 0);
  for (const s of [-1, 1]) { add(g, box(1.9, 0.38, 0.02), vidro, cab.position.x, 1.2, s * (W / 2 - 0.05), { cast: false }); }
  add(g, box(0.02, 0.4, W - 0.3), vidro, cab.position.x + 1.16, 1.18, 0, { cast: false }); add(g, box(0.02, 0.4, W - 0.3), vidro, cab.position.x - 1.16, 1.18, 0, { cast: false });
  for (const s of [-1, 1]) { add(g, box(0.06, 0.14, 0.3), farol, L / 2, 0.72, s * 0.6, { cast: false }); add(g, box(0.06, 0.14, 0.3), lanterna, -L / 2, 0.74, s * 0.6, { cast: false }); }
  add(g, box(0.1, 0.16, W + 0.04), preto, L / 2 - 0.02, 0.42, 0); add(g, box(0.1, 0.16, W + 0.04), preto, -L / 2 + 0.02, 0.42, 0);
  for (const [dx, s] of [[L * 0.3, -1], [L * 0.3, 1], [-L * 0.3, -1], [-L * 0.3, 1]]) roda(g, dx, 0.34, s * (W / 2 - 0.05));
  if (portaAberta) { const pg = new THREE.Group(); pg.position.set(0.4, 0, W / 2); g.add(pg); const d = add(pg, box(1.1, 0.9, 0.06), c, -0.55, 0.9, 0); pg.rotation.y = -0.9; }
  return g; };
export const onibus = (parent, { x = 0, z = 0, ry = 0, cor = '#e8e4da', faixa = '#1f6fd0', linha = '397 CAMPO GRANDE' } = {}) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); const L = 12, W = 2.5, H = 2.9;
  add(g, rbox(L, H, W, 0.25), toon(cor), 0, 0.45 + H / 2, 0);
  for (const s of [-1, 1]) { add(g, box(L - 1.4, 0.9, 0.03), vidro, 0.2, 2.35, s * (W / 2 + 0.005), { cast: false }); add(g, box(L, 0.28, 0.03), toon(faixa), 0, 1.35, s * (W / 2 + 0.01), { cast: false }); }
  add(g, box(0.03, 1.4, W - 0.3), vidro, L / 2 + 0.005, 2.2, 0, { cast: false });
  const lt = placaTex(linha, { w: 1024, h: 128, bg: '#14141a', fg: '#ffb020', borda: null }); add(g, box(0.04, 0.3, W - 0.5), toon('#fff', { map: lt }), L / 2 + 0.02, 3.05, 0, { cast: false });
  for (const dx of [-L * 0.32, L * 0.3]) for (const s of [-1, 1]) roda(g, dx, 0.5, s * (W / 2 - 0.1), 0.5, 0.3);
  return g; };
export const carroDoOvo = (parent) => { // Fiorino branca com alto-falante no teto e placa "OVO"
  const g = new THREE.Group(); parent.add(g); const b = toon('#f4f2ec');
  add(g, rbox(4.1, 0.7, 1.7, 0.16), b, 0, 0.66, 0); add(g, rbox(1.3, 0.6, 1.6, 0.2), b, 1.15, 1.25, 0); add(g, rbox(2.5, 1.15, 1.7, 0.12), b, -0.75, 1.5, 0);
  for (const s of [-1, 1]) add(g, box(1.0, 0.36, 0.02), vidro, 1.2, 1.3, s * 0.81, { cast: false }); add(g, box(0.02, 0.4, 1.4), vidro, 1.82, 1.3, 0, { cast: false });
  for (const s of [-1, 1]) { add(g, box(0.06, 0.14, 0.3), farol, 2.05, 0.75, s * 0.6, { cast: false }); add(g, box(0.06, 0.14, 0.3), lanterna, -2.05, 0.8, s * 0.6, { cast: false }); }
  for (const [dx, s] of [[1.3, -1], [1.3, 1], [-1.3, -1], [-1.3, 1]]) roda(g, dx, 0.34, s * 0.8);
  const sp = new THREE.Group(); sp.position.set(-0.2, 2.2, 0); g.add(sp); add(sp, cyl(0.05, 0.05, 0.3), preto, 0, -0.1, 0);
  for (const s of [-1, 1]) { const corneta = add(sp, new THREE.CylinderGeometry(0.34, 0.08, 0.7, 14, 1, true), toon('#d8d4c8', { side: THREE.DoubleSide }), s * 0.42, 0.12, 0); corneta.rotation.z = s * Math.PI / 2; }
  const pl = placaTex(['OVO', '30 POR R$10'], { w: 1024, h: 512, bg: '#f5d23a', fg: '#c0392b', borda: '#c0392b' });
  for (const s of [-1, 1]) add(g, box(2.2, 0.9, 0.03), toon('#fff', { map: pl }), -0.75, 1.55, s * 0.87, { cast: false });
  g.userData.falante = sp; return g; };
export const caminhaoBombeiro = (parent) => { // ABT-12 do 2º GBM: cabine, tanque, escada, giroflex
  const g = new THREE.Group(); parent.add(g); const v = toon('#c8322b'), cromo = toon('#d9dde2'), amarelo = toon('#f5d23a');
  add(g, rbox(2.4, 2.1, 2.5, 0.2), v, 3.0, 1.75, 0); add(g, rbox(5.6, 2.3, 2.5, 0.12), v, -1.2, 1.85, 0);
  for (const s of [-1, 1]) { add(g, box(1.5, 0.8, 0.03), vidro, 3.2, 2.25, s * 1.26, { cast: false }); add(g, box(7.9, 0.16, 0.03), amarelo, 0.2, 1.15, s * 1.27, { cast: false });
    for (let k = 0; k < 4; k++) add(g, box(1.2, 1.4, 0.04), cromo, -3.3 + k * 1.4, 1.95, s * 1.27); }
  add(g, box(0.03, 0.9, 2.2), vidro, 4.21, 2.3, 0, { cast: false });
  const esc = new THREE.Group(); esc.position.set(-1, 3.15, 0); g.add(esc); for (const s of [-1, 1]) add(esc, box(6.4, 0.1, 0.1), cromo, 0, 0, s * 0.45); for (let k = 0; k < 13; k++) add(esc, box(0.06, 0.06, 0.9), cromo, -3 + k * 0.5, 0, 0);
  const gir = new THREE.Group(); gir.position.set(3.0, 2.95, 0); g.add(gir); add(gir, box(0.4, 0.14, 2.0), preto, 0, -0.08, 0);
  const lr = add(gir, box(0.36, 0.16, 0.8), glowM('#ff2a2a'), 0, 0.05, -0.5, { cast: false }), lb = add(gir, box(0.36, 0.16, 0.8), glowM('#2a6bff'), 0, 0.05, 0.5, { cast: false });
  const tx = placaTex(['BOMBEIROS', '193'], { w: 1024, h: 384, bg: '#c8322b', fg: '#ffffff', borda: '#f5d23a' }); for (const s of [-1, 1]) add(g, box(2.6, 0.9, 0.03), toon('#fff', { map: tx }), -1.4, 2.45, s * 1.28, { cast: false });
  add(g, box(0.03, 0.5, 2.0), toon('#fff', { map: placaTex('ABT-12', { w: 512, h: 128, bg: '#c8322b', fg: '#fff', borda: null }) }), 4.22, 1.4, 0, { cast: false });
  for (const s of [-1, 1]) { add(g, box(0.06, 0.2, 0.36), farol, 4.22, 1.0, s * 0.85, { cast: false }); }
  for (const [dx, s] of [[2.9, -1], [2.9, 1], [-2.3, -1], [-2.3, 1], [-3.4, -1], [-3.4, 1]]) roda(g, dx, 0.52, s * 1.12, 0.52, 0.34);
  g.userData.giroflex = [lr, lb]; return g; };
export const bitrem = (parent) => { // cavalo mecânico enorme com "SAUDADE" no para-choque
  const g = new THREE.Group(); parent.add(g); const c = toon('#d8d2c4'), azul = toon('#2f5fa8'), cromo = toon('#e2e6ea');
  add(g, rbox(3.0, 3.2, 2.6, 0.2), azul, 0, 2.5, 0); add(g, box(0.4, 1.4, 2.7), cromo, 1.6, 1.3, 0);
  for (let k = 0; k < 7; k++) add(g, box(0.06, 1.1, 2.4), preto, 1.82, 1.3 + 0, -1.05 + k * 0.35);
  add(g, box(0.03, 1.1, 2.2), vidro, 1.52, 3.25, 0, { cast: false });
  const far = []; for (const s of [-1, 1]) for (const k of [0, 1]) far.push(add(g, box(0.1, 0.3, 0.42), glowM('#fffbe0'), 1.82, 1.0, s * (0.75 + k * 0.42), { cast: false }));
  for (const s of [-1, 1]) far.push(add(g, box(0.1, 0.2, 0.3), glowM('#fff3a8'), 1.55, 4.25, s * 0.5, { cast: false }));
  add(g, box(0.03, 0.4, 2.2), toon('#fff', { map: placaTex('SAUDADE', { w: 1024, h: 160, bg: '#1d2a44', fg: '#f5d23a', borda: '#f5d23a' }) }), 1.86, 0.45, 0, { cast: false });
  for (const s of [-1, 1]) { add(g, cyl(0.09, 0.09, 2.4), cromo, -1.0, 4.4, s * 1.1); }
  add(g, box(13, 3.6, 2.6), c, -8.5, 2.6, 0); add(g, box(13, 0.3, 2.62), azul, -8.5, 1.0, 0);
  for (const dx of [0.8, -1.4, -10, -11.2, -13]) for (const s of [-1, 1]) roda(g, dx, 0.55, s * 1.15, 0.55, 0.36);
  g.userData.farois = far; return g; };

// ---------- props urbanos ----------
export const poste = (parent, x, z, h = 7, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  add(g, cyl(0.09, 0.13, h), toon('#8b8f96'), 0, h / 2, 0); const br = add(g, cyl(0.05, 0.05, 1.6), toon('#8b8f96'), 0.7, h - 0.1, 0); br.rotation.z = Math.PI / 2;
  const lamp = add(g, box(0.55, 0.14, 0.28), toon('#3b3f48'), 1.45, h - 0.18, 0); const luz = add(g, box(0.46, 0.04, 0.22), glowM('#ffe7a0'), 1.45, h - 0.27, 0, { cast: false }); g.userData.luz = luz; return g; };
export const caixaDagua = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); add(g, cyl(0.55, 0.48, 0.9, 14), toon('#3a7fd0'), 0, 0.45, 0); add(g, cyl(0.6, 0.6, 0.12, 14), toon('#2f6bb8'), 0, 0.96, 0); return g; };
export const arvore = (parent, x, z, h = 6, tipo = 'copa', y = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const tr = toon('#6a4a32');
  if (tipo === 'palmeira') { const t = add(g, cyl(0.12, 0.2, h, 8), tr, 0, h / 2, 0); t.rotation.z = 0.06; for (let k = 0; k < 7; k++) { const f = add(g, new THREE.ConeGeometry(0.35, 2.6, 4), toon(k % 2 ? '#3f8a3a' : '#4f9e44'), 0, h, 0); f.rotation.set(1.25, k * 0.9, 0); f.translateY(1.2); } }
  else { add(g, cyl(0.14, 0.22, h * 0.55, 8), tr, 0, h * 0.27, 0); for (let k = 0; k < 4; k++) add(g, sph(h * (0.24 + 0.05 * (k % 2)), 10, 8), toon(['#4f8f3a', '#5c9e44', '#467f34', '#63a84a'][k]), Math.cos(k * 1.7) * h * 0.14, h * (0.62 + 0.08 * (k % 2)), Math.sin(k * 1.7) * h * 0.14); }
  return g; };
export const fio = (parent, a, b, sag = 0.8, cor = '#1d1b20', r = 0.018) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t)); }
  const m = add(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, r, 4), toon(cor), 0, 0, 0, { cast: false }); m.userData.noink = true; return m; };
export const bandeirinhas = (parent, a, b, n = 16, sag = 0.6) => { const cols = ['#e0413a', '#f5d23a', '#3d8fd6', '#58a845', '#c05bd6', '#ff8a3d', '#ffffff']; fio(parent, a, b, sag, '#e8e2d4', 0.012); const out = [];
  for (let i = 1; i < n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), z = a[2] + (b[2] - a[2]) * t;
    const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.16, 0, 0, 0.16, 0, 0, 0, -0.36, 0], 3)); tri.computeVertexNormals();
    const m = add(parent, tri, toon(cols[i % cols.length], { side: THREE.DoubleSide }), x, y, z, { cast: false }); m.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]) + Math.PI / 2; m.userData.flag = i; out.push(m); } return out; };
export { P };
