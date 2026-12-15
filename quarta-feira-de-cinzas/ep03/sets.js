// Cenários 3D do Ep. 3 "A Rainha da Dutra": Dutra à noite (km 20), a Saudade (por fora e por dentro), pedágio km 44,
// Serra das Araras, Posto Rainha da Serra (km 110) e o escritório do Valdo. Tudo geometria 3D com tinta no pós.
import * as THREE from 'three';
import * as L3 from '/engine3d/lib3d.js';
import * as V3 from '/engine3d/lib3d_v3.js';
const { add, box, cyl, sph, rbox, toon, glowM, texM, placa, placaTex, poste, arvore, fio, T, P } = L3;
const { grp, dyn, adesivo, TX, M, vidroT, perfil } = V3;
const PI = Math.PI, rng = P.rng;

// ---------------- utilidades ----------------
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const memo = new Map(); const uma = (k, fn) => (memo.has(k) ? memo.get(k) : (memo.set(k, fn()), memo.get(k)));
const tex = (c, clamp = true) => { const t = P.tex(c); if (clamp) t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const ndskip = (m) => { m.userData.ndSkip = true; return m; };
const _up = new THREE.Vector3(0, 1, 0);
export const barra = (parent, mat, a, b, r, n = 8) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const m = add(parent, cyl(r, r, d.length(), n), mat, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(_up, d.normalize()); return m; };
const txt = (g, s, x, y, size, fill, { font = 'Lilita', stroke = null, lw = 0, align = 'center' } = {}) => { g.font = `${size}px ${font}, sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
  if (lw) { g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
// lâmina plana entre dois pontos do perfil (x,y), largura em z
const lamina = (parent, a, b, wz, mat, z = 0) => { const gg = grp(parent, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); gg.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const m = add(gg, new THREE.PlaneGeometry(Math.hypot(b[0] - a[0], b[1] - a[1]), wz), mat, 0, 0, 0, { cast: false }); m.rotation.x = -PI / 2; return m; };

// halos de farol (pontos que sempre olham para a câmera, somados na luz)
const haloTex = () => uma('halo', () => { const [c, g] = cv(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [k, a] of [[0, 1], [0.1, 0.92], [0.3, 0.3], [0.6, 0.07], [1, 0]]) gr.addColorStop(k, `rgba(255,255,255,${a})`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; });
export const halos = (parent, pts, cor = '#fff2cc', size = 1.2, op = 1) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3));
  const m = new THREE.PointsMaterial({ color: cor, size, map: haloTex(), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false });
  const p = new THREE.Points(geo, m); p.userData.ndSkip = true; p.userData.dyn = true; p.frustumCulled = false; p.renderOrder = 5; parent.add(p); return p; };
// facho de luz (cone aditivo) — farol na neblina, poste, cobertura
export const facho = (parent, r, h, cor = '#fff2cc', op = 0.12) => { const m = add(parent, new THREE.ConeGeometry(r, h, 20, 1, true), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: true }), 0, 0, 0, { cast: false });
  m.userData.ndSkip = true; m.userData.dyn = true; m.renderOrder = 4; return m; };

// ---------------- carro de passeio v3 (vidro com silhueta dos foliões presos, ou vidro transparente para ver dentro) ----------------
const vidroSil = (k) => uma('vsil' + k, () => { const [c, g] = cv(256, 128), r = rng(k * 7 + 3); const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#41546e'); gr.addColorStop(1, '#121722'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
  const n = k % 4; for (let i = 0; i < n; i++) { const x = 46 + i * 64 + r() * 18, y = 70 + r() * 10; g.fillStyle = 'rgba(6,6,12,0.92)'; g.beginPath(); g.ellipse(x, y, 19, 23, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + 58, 40, 38, 0, 0, 7); g.fill();
    if (r() < 0.6) { g.save(); g.translate(x + 18, y - 4); g.rotate(-0.3 + r() * 0.6); g.fillRect(-6, -44, 12, 46); g.beginPath(); g.ellipse(0, -48, 11, 12, 0, 0, 7); g.fill(); g.restore(); } } // mão batendo no vidro
  if (k % 3 === 1) { g.fillStyle = 'rgba(245,198,58,0.35)'; for (let i = 0; i < 18; i++) g.fillRect(r() * 256, r() * 128, 4, 4); } // confete grudado
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.moveTo(30, 0); g.lineTo(84, 0); g.lineTo(44, 128); g.lineTo(-10, 128); g.fill(); return tex(c); });
const vidroSilM = (k) => uma('vsilm' + k, () => toon('#ffffff', { map: vidroSil(k), side: THREE.DoubleSide }));
const PLACAS = ['RIO2E19', 'KXT4F21', 'LQA9B03', 'FOL1A27', 'BLC7D88', 'SPC3G45'];
export const carroN = (parent, cor, { x = 0, z = 0, ry = 0, tipo = 'sedan', vid = 1, porta = 0, seed = 1, bagagem = false } = {}) => {
  const g = grp(parent, x, 0, z, ry), c = toon(cor), W = 1.78;
  const L = tipo === 'hatch' ? 3.85 : tipo === 'suv' ? 4.6 : 4.45, hb = tipo === 'suv' ? 0.78 : 0.6, yb = tipo === 'suv' ? 0.36 : 0.3, y0 = yb + hb, gh = tipo === 'suv' ? 0.6 : 0.5;
  add(g, rbox(L, hb, W, 0.17), c, 0, yb + hb / 2, 0);
  const xf = L / 2 - (tipo === 'suv' ? 1.2 : 1.35), xr = tipo === 'sedan' ? -L / 2 + 0.85 : -L / 2 + 0.18, tf = xf - (tipo === 'suv' ? 0.5 : 0.62), tr = xr + (tipo === 'sedan' ? 0.5 : 0.1), zz = W / 2 - 0.13;
  add(g, rbox(tf - tr + 0.08, 0.07, W - 0.22, 0.03), c, (tf + tr) / 2, y0 + gh + 0.02, 0); // teto
  const xb = (xf + xr) / 2 - 0.05, tb = (tf + tr) / 2 - 0.05;
  for (const s of [-1, 1]) { barra(g, c, [xf, y0, s * zz], [tf, y0 + gh, s * zz], 0.045, 6); barra(g, c, [xr, y0, s * zz], [tr, y0 + gh, s * zz], tipo === 'sedan' ? 0.05 : 0.08, 6); barra(g, c, [xb, y0, s * zz], [tb, y0 + gh, s * zz], 0.04, 6); }
  const vm = vid === 't' ? vidroT() : vidroSilM(vid); const vs = [];
  const sh = new THREE.Shape([new THREE.Vector2(xr, y0), new THREE.Vector2(xf, y0), new THREE.Vector2(tf, y0 + gh), new THREE.Vector2(tr, y0 + gh)]);
  for (const s of [-1, 1]) vs.push(add(g, new THREE.ShapeGeometry(sh), vm, 0, 0, s * zz, { cast: false }));
  vs.push(lamina(g, [xf, y0], [tf, y0 + gh], 2 * zz, vm), lamina(g, [tr, y0 + gh], [xr, y0], 2 * zz, vm));
  if (vid === 't') { vs.forEach(ndskip); const esc = toon('#1c1c22'); // por dentro: bancos e painel
    for (const s of [-1, 1]) { add(g, box(0.5, 0.12, 0.5), esc, xf - 0.75, y0 - 0.2, s * 0.42); const e = add(g, box(0.1, 0.62, 0.48), esc, xf - 1.0, y0 + 0.08, s * 0.42); e.rotation.z = 0.2; }
    add(g, box(0.5, 0.12, 1.4), esc, xr + 0.35, y0 - 0.2, 0); add(g, box(0.45, 0.2, W - 0.3), esc, xf + 0.15, y0 - 0.05, 0); }
  for (const s of [-1, 1]) { add(g, box(0.06, 0.13, 0.36), M.farol, L / 2 - 0.02, yb + hb * 0.62, s * 0.58, { cast: false }); add(g, box(0.06, 0.12, 0.34), M.lanterna, -L / 2 + 0.02, yb + hb * 0.68, s * 0.6, { cast: false }); }
  add(g, box(0.06, hb * 0.3, 0.8), M.preto, L / 2 - 0.005, yb + hb * 0.42, 0, { cast: false });
  add(g, box(0.12, 0.16, W + 0.04), M.preto, L / 2 - 0.03, yb + 0.06, 0); add(g, box(0.12, 0.16, W + 0.04), M.preto, -L / 2 + 0.03, yb + 0.06, 0);
  adesivo(g, TX.mercosul(PLACAS[seed % PLACAS.length]), 0.4, 0.13, -L / 2 - 0.006, yb + 0.3, 0, -PI / 2);
  for (const s of [-1, 1]) { add(g, box(0.16, 0.1, 0.1), c, xf + 0.04, y0 + 0.06, s * (W / 2 + 0.05)); add(g, box(L * 0.5, 0.02, 0.01), M.escuro, 0.05, y0 - 0.14, s * (W / 2 + 0.002), { cast: false }); }
  for (const [dx, s] of [[L * 0.31, -1], [L * 0.31, 1], [-L * 0.3, -1], [-L * 0.3, 1]]) L3.roda(g, dx, 0.33, s * (W / 2 - 0.06), 0.33, 0.22);
  if (bagagem) { add(g, box(1.1, 0.06, 1.1), M.escuro, (tf + tr) / 2, y0 + gh + 0.1, 0); add(g, box(0.8, 0.38, 0.7), toon(['#2f6fd0', '#c0392b', '#f5d23a'][seed % 3]), (tf + tr) / 2, y0 + gh + 0.32, 0); }
  if (porta) { const pg = grp(g, xf - 0.05, 0, -W / 2); const d = add(pg, box(1.05, 0.85, 0.06), c, -0.52, yb + hb * 0.55 + 0.15, 0); pg.rotation.y = porta; }
  g.userData = { L, y0, xf, xr, vidros: vs }; return g; };

// ---------------- foto polaroid (desenha um personagem v3 no papel) ----------------
export const fotoTex = (E, c3, { bg = '#9fc6e8', legenda = '', expr = 'beam', w = 256, h = 300 } = {}) => uma('foto' + legenda + expr, () => { const [c, g] = cv(w, h);
  g.fillStyle = '#f7f3ea'; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(14, 14, w - 28, w - 28);
  g.save(); g.beginPath(); g.rect(14, 14, w - 28, w - 28); g.clip(); const k = (w - 28) / (c3.kid ? 330 : 420); g.translate(w / 2, 14 + (w - 28)); g.scale(k, k); g.translate(0, c3.kid ? 150 : 260); E.drawChar3(g, c3, { expr }); g.restore();
  g.fillStyle = 'rgba(255,240,200,0.12)'; g.fillRect(14, 14, w - 28, w - 28); txt(g, legenda, w / 2, w + 10, 30, '#2b2b3a', { font: 'Nunito' }); return tex(c); });

// ---------------- a SAUDADE: bitrem com cabine oca e mobiliada (grupo próprio, entra em qualquer cenário) ----------------
const capitone = (cor = '#7a1f2e') => uma('capi' + cor, () => { const [c, g] = cv(256, 256); g.fillStyle = cor; g.fillRect(0, 0, 256, 256);
  for (let y = -1; y < 5; y++) for (let x = -1; x < 5; x++) { const cx = x * 64 + (y % 2 ? 32 : 0), cy = y * 64; const gr = g.createRadialGradient(cx, cy, 2, cx, cy, 40); gr.addColorStop(0, 'rgba(0,0,0,0.45)'); gr.addColorStop(0.25, 'rgba(0,0,0,0.05)'); gr.addColorStop(1, 'rgba(255,255,255,0.12)'); g.fillStyle = gr; g.fillRect(cx - 40, cy - 40, 80, 80); g.fillStyle = '#e2c27a'; g.beginPath(); g.arc(cx, cy, 3.5, 0, 7); g.fill(); }
  const t = P.tex(c); t.repeat.set(3, 3); return t; });
const painelTex = () => uma('painelSau', () => { const [c, g] = cv(512, 256); g.fillStyle = '#121218'; rr(g, 0, 0, 512, 256, 40); g.fill();
  const dial = (x, y, r, max, lab, red) => { g.fillStyle = '#1d1e26'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#d8dce4'; g.lineWidth = 4; g.stroke();
    for (let i = 0; i <= 10; i++) { const a = PI * 0.75 + i / 10 * PI * 1.5; g.strokeStyle = red && i >= 8 ? '#ff3b30' : '#e8f0ff'; g.lineWidth = i % 2 ? 2 : 4; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); g.lineTo(x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94); g.stroke();
      if (!(i % 2) && max) txt(g, String(i / 10 * max), x + Math.cos(a) * r * 0.64, y + Math.sin(a) * r * 0.64, r * 0.17, '#cfe0ff', { font: 'Nunito' }); }
    txt(g, lab, x, y + r * 0.45, r * 0.16, '#8fb0ff', { font: 'Nunito' }); };
  dial(120, 128, 96, 120, 'km/h'); dial(392, 128, 96, 30, 'rpm x100'); dial(256, 74, 52, 0, 'TEMP', true);
  txt(g, 'C', 214, 104, 16, '#8fb0ff', { font: 'Nunito' }); txt(g, 'H', 298, 104, 16, '#ff6a60', { font: 'Nunito' });
  for (const [x, col] of [[200, '#ffb020'], [236, '#3ad06a'], [276, '#2f7bff'], [312, '#ff3b30']]) { g.fillStyle = col; g.globalAlpha = 0.85; g.beginPath(); g.arc(x, 200, 8, 0, 7); g.fill(); } g.globalAlpha = 1;
  g.fillStyle = '#0e2a1a'; g.fillRect(206, 222, 100, 24); txt(g, '402.118 km', 256, 234, 16, '#6aff9a', { font: 'Nunito' }); return tex(c); });
const radioTex = () => uma('radioPX', () => { const [c, g] = cv(512, 160); g.fillStyle = '#1a1a20'; g.fillRect(0, 0, 512, 160); g.strokeStyle = '#3a3a44'; g.lineWidth = 6; g.strokeRect(3, 3, 506, 154);
  g.fillStyle = '#ffb347'; g.fillRect(150, 40, 200, 70); g.fillStyle = 'rgba(0,0,0,0.75)'; g.font = '56px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CH 19', 250, 78);
  for (const x of [60, 420, 470]) { g.fillStyle = '#2a2a32'; g.beginPath(); g.arc(x, 80, 30, 0, 7); g.fill(); g.strokeStyle = '#9ba2ad'; g.lineWidth = 4; g.stroke(); g.beginPath(); g.moveTo(x, 80); g.lineTo(x + 18, 60); g.stroke(); }
  for (let k = 0; k < 6; k++) { g.fillStyle = k < 4 ? '#3ad06a' : '#ff3b30'; g.fillRect(160 + k * 30, 122, 22, 10); } txt(g, 'PX · 40 CANAIS', 250, 24, 18, '#9ba2ad', { font: 'Nunito' }); return tex(c); });
const santinhaTex = () => uma('santinha', () => { const [c, g] = cv(256, 320); g.clearRect(0, 0, 256, 320); g.fillStyle = '#f5c63a';
  for (let k = 0; k < 24; k++) { const a = k / 24 * PI * 2; g.save(); g.translate(128, 150); g.rotate(a); g.fillRect(-3, -150, 6, 40); g.restore(); }
  g.fillStyle = '#1f4fae'; g.beginPath(); g.moveTo(128, 70); g.quadraticCurveTo(70, 180, 60, 290); g.lineTo(196, 290); g.quadraticCurveTo(186, 180, 128, 70); g.fill(); g.strokeStyle = '#f5c63a'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#5a3a2a'; g.beginPath(); g.ellipse(128, 100, 22, 26, 0, 0, 7); g.fill(); g.fillStyle = '#f5c63a'; g.beginPath(); g.moveTo(104, 78); g.lineTo(110, 50); g.lineTo(120, 66); g.lineTo(128, 44); g.lineTo(136, 66); g.lineTo(146, 50); g.lineTo(152, 78); g.fill();
  g.fillStyle = '#f7f3ea'; g.beginPath(); g.moveTo(128, 130); g.lineTo(112, 220); g.lineTo(144, 220); g.fill(); return tex(c); });

export function saudade(E) {
  const S = E.set('saudade'); const root = grp(S, 0, 0, 0); dyn(root);
  const bit = V3.bitremSaudade(root, { carga: 1 }); bit.parent.remove(bit);
  // reconstrói com cabine oca: troca o cavalo maciço por um oco (mesmo visual por fora)
  const cav0 = bit.userData.cavalo; bit.remove(cav0);
  const cav = V3.cabineFrontal(bit, { cor: '#23478c', porta: TX.portaMari(), visor: 'SAUDADE', lameiroTxt: 'DEUS É FIEL', oca: true });
  root.add(bit); const { c1, c2 } = bit.userData; const engate = bit.children.find((o) => o.isMesh && Math.abs(o.position.x + 10.0) < 0.01);
  if (engate) { c2.add(engate); engate.position.set(0.05, 1.2, 0); }
  const W = 2.45, I = grp(cav, 0, 0, 0); // interior
  const tec = toon('#2a2b33'), plast = toon('#34353f'), cromo = M.cromo, escuro = M.escuro;
  // painel (perfil) + friso cromado + acabamento madeira
  add(I, perfil([[2.42, 2.02], [2.94, 1.9], [2.96, 2.43], [2.62, 2.47], ['q', 2.42, 2.44, 2.42, 2.3]], W - 0.18, 0.02), plast, 0, 0, 0);
  add(I, box(0.04, 0.035, W - 0.25), cromo, 2.62, 2.48, 0); add(I, box(0.3, 0.02, W - 0.3), toon('#6b4226'), 2.78, 2.452, 0);
  const cl = grp(I, 2.375, 2.25, -0.58); cl.rotation.y = -PI / 2; cl.rotation.order = 'YXZ'; cl.rotation.x = -0.28; // quadro de instrumentos virado pro motorista
  adesivo(cl, painelTex(), 0.62, 0.31, 0, 0, 0.005, 0); const agP = grp(cl, 0, (128 - 74) / 256 * 0.31, 0.012); // ponteiro da temperatura
  add(agP, box(0.006, 0.075, 0.004), glowM('#ff5a3a'), 0, 0.034, 0, { cast: false }); add(agP, cyl(0.009, 0.009, 0.006, 10), cromo, 0, 0, 0).rotation.x = PI / 2;
  const agV = grp(cl, -(256 - 120) / 512 * 0.62, 0, 0.012); add(agV, box(0.007, 0.13, 0.004), glowM('#ffb020'), 0, 0.06, 0, { cast: false }); // velocímetro
  const lumi = add(cl, new THREE.PlaneGeometry(0.66, 0.34), new THREE.MeshBasicMaterial({ color: '#2f6bff', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, 0.02, { cast: false }); ndskip(lumi);
  // volante (eixo inclinado para cima e para trás) + coluna
  const vol = grp(I, 2.26, 2.22, -0.58); vol.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-0.62, 0.78, 0).normalize());
  add(vol, new THREE.TorusGeometry(0.25, 0.028, 8, 30), toon('#1b1b20'), 0, 0, 0); for (let k = 0; k < 3; k++) { const sp = add(vol, box(0.03, 0.22, 0.02), escuro, 0, 0, 0); sp.rotation.z = k * PI * 2 / 3 + PI; sp.position.set(Math.sin(-(k * PI * 2 / 3 + PI)) * 0.11, Math.cos(k * PI * 2 / 3 + PI) * 0.11, 0); }
  add(vol, cyl(0.07, 0.07, 0.04, 16), toon('#f5c63a'), 0, 0, 0.01).rotation.x = PI / 2; barra(I, escuro, [2.26, 2.22, -0.58], [2.62, 1.75, -0.58], 0.04);
  // câmbio, pedais
  barra(I, escuro, [2.2, 1.55, -0.12], [2.05, 2.0, -0.12], 0.018); add(I, sph(0.045, 10, 8), toon('#1b1b20'), 2.05, 2.02, -0.12);
  for (const dz of [-0.75, -0.55, -0.38]) { const p = add(I, box(0.04, 0.16, 0.1), escuro, 2.62, 1.52, dz); p.rotation.z = 0.4; }
  // bancos (assento + encosto alto + cabeceira) — tecido com faixa vinho
  const banco = (z) => { add(I, box(0.36, 0.44, 0.36), escuro, 1.78, 1.53, z); add(I, rbox(0.56, 0.14, 0.54, 0.05), tec, 1.78, 1.82, z); const e = grp(I, 1.5, 1.88, z); e.rotation.z = 0.12;
    add(e, rbox(0.14, 0.82, 0.52, 0.05), tec, 0, 0.41, 0); add(e, box(0.02, 0.6, 0.2), toon('#7a1f2e'), 0.075, 0.42, 0, { cast: false }); add(e, rbox(0.12, 0.24, 0.32, 0.05), tec, -0.02, 0.98, 0); return e; };
  const encostos = [banco(-0.58), banco(0.58)];
  // túnel do motor + console + garrafa térmica + isopor
  add(I, rbox(1.1, 0.36, 0.5, 0.06), plast, 2.15, 1.48, 0); add(I, cyl(0.06, 0.06, 0.3, 14), toon('#c8322b'), 2.0, 1.81, 0.05); add(I, cyl(0.035, 0.035, 0.05, 10), toon('#ececec'), 2.0, 1.98, 0.05);
  // leito com capitonê, colchão, travesseiro, cobertor, cortina vinho com franja
  const capi = toon('#ffffff', { map: capitone() }); add(I, box(0.02, 2.4, W - 0.2), capi, 0.66, 2.55, 0, { cast: false });
  for (const s of [-1, 1]) add(I, box(0.6, 1.2, 0.02), capi, 0.95, 2.6, s * (W / 2 - 0.08), { cast: false });
  add(I, box(0.7, 0.5, W - 0.2), plast, 1.0, 1.56, 0); add(I, rbox(0.72, 0.18, W - 0.22, 0.06), toon('#3d4a7a'), 1.0, 1.9, 0);
  add(I, rbox(0.32, 0.12, 0.5, 0.05), toon('#f2efe6'), 0.85, 2.04, -0.75); const cob = add(I, rbox(0.6, 0.06, 0.9, 0.03), toon('#c0392b'), 1.0, 2.0, 0.5); cob.rotation.y = 0.12;
  const ursinho = grp(I, 0.82, 2.0, 0.9); add(ursinho, sph(0.09, 12, 10), toon('#b07a4a'), 0, 0.09, 0); add(ursinho, sph(0.065, 12, 10), toon('#b07a4a'), 0, 0.22, 0); for (const s of [-1, 1]) add(ursinho, sph(0.025, 8, 6), toon('#b07a4a'), 0, 0.28, s * 0.05); add(ursinho, sph(0.025, 8, 6), toon('#2a1a14'), 0.06, 0.22, 0); // urso da Bia
  const cortina = (zc, wd, ab) => { const geo = new THREE.PlaneGeometry(wd, 2.0, 16, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) / wd * PI * 7) * 0.04); geo.computeVertexNormals();
    const m = add(I, geo, toon('#8a1f2c', { side: THREE.DoubleSide }), 1.28, 2.78, zc); m.rotation.y = PI / 2; add(I, box(0.02, 0.05, wd), toon('#e2c27a'), 1.28, 1.8, zc, { cast: false }); return m; };
  cortina(-0.98, 0.32); cortina(0.98, 0.32); add(I, cyl(0.012, 0.012, W - 0.2, 6), cromo, 1.28, 3.78, 0).rotation.x = PI / 2;
  // forro do teto + LED azul + console de teto com rádio PX
  add(I, box(2.3, 0.02, W - 0.16), toon('#4a4b58'), 1.75, 3.8, 0, { cast: false });
  const ledM = glowM('#3d7bff'), leds = []; for (const s of [-1, 1]) leds.push(add(I, box(2.1, 0.02, 0.025), ledM, 1.75, 3.77, s * (W / 2 - 0.1), { cast: false })); leds.push(add(I, box(0.02, 0.02, W - 0.4), ledM, 2.45, 2.0, 0, { cast: false }));
  add(I, rbox(0.42, 0.24, W - 0.32, 0.06), toon('#4a4b58'), 2.66, 3.66, 0); adesivo(I, radioTex(), 0.5, 0.155, 2.445, 3.64, 0.32, -PI / 2);
  for (const dz of [-0.55, -0.3]) add(I, box(0.02, 0.12, 0.2), escuro, 2.447, 3.64, dz - 0.25, { cast: false });
  const fone = grp(I, 2.43, 3.48, 0.72); add(fone, rbox(0.05, 0.13, 0.06, 0.02), toon('#1b1b20'), 0, -0.07, 0); add(fone, box(0.01, 0.05, 0.03), M.aco, 0.03, -0.04, 0); // fone do PX no gancho
  const mola = []; for (let i = 0; i <= 60; i++) { const t = i / 60; mola.push(new THREE.Vector3(2.43 + Math.cos(t * PI * 22) * 0.018, 3.48 - 0.14 - t * 0.12 + Math.sin(t * PI) * -0.05, 0.72 - t * 0.3 + Math.sin(t * PI * 22) * 0.018)); }
  const cabo = add(I, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mola), 120, 0.006, 4), toon('#1b1b20'), 0, 0, 0, { cast: false });
  // Nossa Senhora no painel (estatueta + adesivo), fotos da Bia e do pai, terço pendurado
  const ns = grp(I, 2.78, 2.47, 0.08); add(ns, new THREE.ConeGeometry(0.045, 0.16, 14), toon('#1f4fae'), 0, 0.08, 0); add(ns, sph(0.022, 10, 8), toon('#5a3a2a'), 0, 0.17, 0); add(ns, cyl(0.018, 0.024, 0.025, 8), toon('#f5c63a'), 0, 0.2, 0); add(ns, cyl(0.04, 0.05, 0.015, 12), toon('#f2efe6'), 0, 0.005, 0);
  adesivo(I, santinhaTex(), 0.16, 0.2, 2.93, 2.62, 0.62, -PI / 2 - 0.25);
  const fotos = grp(I, 2.83, 2.47, -0.25);
  const fBia = adesivo(fotos, fotoTex(E, E.CAST.bia, { bg: '#ffd1e8', legenda: 'Bia ♥', expr: 'beam' }), 0.12, 0.14, 0, 0.07, -0.08, -PI / 2, { duplo: true }); fBia.rotation.order = 'YXZ'; fBia.rotation.x = -0.25; fBia.rotation.z = 0.08;
  const pai = { name: 'Jorge', outfit: 'tee', top: '#2f6fd0', pants: '#3b3f52', hair: '#2a1a14', moustache: '#2a1a14', nuca: '#2a1a14' };
  const fPai = adesivo(fotos, fotoTex(E, pai, { bg: '#cfe6b8', legenda: 'Pai · 1998', expr: 'smile' }), 0.12, 0.14, -0.02, 0.07, 0.07, -PI / 2, { duplo: true }); fPai.rotation.order = 'YXZ'; fPai.rotation.x = -0.25; fPai.rotation.z = -0.06;
  const terco = grp(I, 2.62, 3.52, -0.05); { const pts = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * PI; pts.push([Math.sin(a) * 0.05, -Math.sin(a / 2) * 0.22 - 0.02, Math.cos(a) * 0.05]); } pts.forEach(([x, y, z]) => add(terco, sph(0.009, 6, 5), toon('#f2efe6'), x, y, z, { cast: false }));
    add(terco, box(0.008, 0.05, 0.008), toon('#c9a050'), 0.0, -0.27, 0, { cast: false }); add(terco, box(0.03, 0.008, 0.008), toon('#c9a050'), 0.0, -0.26, 0, { cast: false });
    for (const [dz, col] of [[0.02, '#e3302a'], [0.04, '#2f6fd0'], [0.06, '#f5c63a']]) add(terco, box(0.012, 0.18, 0.004), toon(col), 0.01, -0.1, dz, { cast: false }); } // fitinhas do Bonfim
  // forro das portas (alto-falante + maçaneta)
  for (const s of [-1, 1]) { add(I, box(1.3, 0.9, 0.02), toon('#2e2f39'), 2.2, 1.9, s * (W / 2 - 0.08), { cast: false }); add(I, cyl(0.09, 0.09, 0.02, 16), escuro, 2.5, 1.65, s * (W / 2 - 0.095)).rotation.x = PI / 2; add(I, box(0.18, 0.04, 0.04), cromo, 1.85, 2.2, s * (W / 2 - 0.1)); }
  // luzes por fora: faróis, milha, viseira — halos que acendem em etapas (2, 4, viseira)
  const H1 = halos(cav, [[3.36, 1.02, -0.95], [3.36, 1.02, 0.95]], '#fff4d6', 2.4), H2 = halos(cav, [[3.36, 1.02, -0.52], [3.36, 1.02, 0.52]], '#fff4d6', 1.8);
  const H3 = halos(cav, [0, 1, 2, 3].map((k) => [2.84, 4.1, -0.75 + k * 0.5]), '#fff8e0', 1.3);
  const visLed = add(cav, box(0.05, 0.05, W - 0.1), glowM('#ffe9a8'), 3.0, 3.92 - 0.3, 0, { cast: false }); const H4 = halos(cav, [-0.9, -0.3, 0.3, 0.9].map((z) => [3.05, 3.62, z]), '#ffe9a8', 0.7);
  const fachoF = grp(cav, 6, 1.0, 0); const fc = facho(fachoF, 3.2, 14, '#fff2cc', 0.05); fc.rotation.z = PI / 2; fc.position.x = 4;
  const pisca = [[-0.95, 0.82, 1], [0.95, 0.82, 1]].map(([z]) => add(cav, box(0.07, 0.1, 0.16), glowM('#ffa526'), 3.36, 0.82, z, { cast: false }));
  // tampa lateral da carreta 2 (+z) solta numa dobradiça para a avalanche
  const tampa = grp(c2, 0, 1.57, 2.55 / 2); for (const o of [...c2.children]) { if (!o.isMesh) continue; if (o.position.z > 2.55 / 2 - 0.1 && o.position.y > 1.6) { tampa.attach(o); } }
  const melC2 = c2.userData.melancias, melC1 = c1.userData.melancias, nMel2 = melC2.count;
  const X = { S, root, bit, cav, c1, c2, I, agP, agV, fone, cabo, leds, fotos, terco, tampa, H: [H1, H2, H3, H4], visLed, facho: fc, pisca, vidros: cav.userData.vidros, buzinas: cav.userData.buzinas };
  X.luzes = (k) => { H1.visible = k > 0; H2.visible = k > 1; H3.visible = k > 2; H4.visible = visLed.visible = k > 3; };
  X.temp = (k) => { agP.rotation.z = 1.1 - k * 2.2; }; X.vel = (k) => { agV.rotation.z = 2.3 - k * 3.4; };
  X.encostos = (b) => encostos.forEach((e) => { e.visible = b; }); X.foneNaMao = (b) => { fone.visible = !b; cabo.visible = !b; };
  X.abreTampa = (k) => { tampa.rotation.x = k * 1.75; melC2.count = Math.max(0, Math.round(nMel2 * (1 - Math.min(1, k * 1.3)))); };
  X.pos = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.set(0, ry, 0); c1.position.set(-0.75, 0, 0); c1.rotation.set(0, 0, 0); c2.position.set(-10.05, 0, 0); c2.rotation.set(0, 0, 0); };
  X.pula = (t, a = 1) => { melC1.position.y = Math.abs(Math.sin(t * 13)) * 0.06 * a; melC2.position.y = Math.abs(Math.sin(t * 11 + 1)) * 0.07 * a; cav.position.y = Math.sin(t * 17) * 0.015 * a; };
  // segue uma curva 3D articulando as duas carretas (pino-rei no cavalo e no fim da carreta 1)
  const _p = new THREE.Vector3(), _q = new THREE.Vector3();
  X.seguir = (curve, s, len = curve.getLength()) => { const u = (d) => Math.min(1, Math.max(0, s - d / len));
    const at = (d) => curve.getPointAt(u(d)); const p0 = at(0), p1 = at(4.5); const yaw = Math.atan2(-(p0.z - p1.z), p0.x - p1.x), pitch = Math.atan2(p0.y - p1.y, Math.hypot(p0.x - p1.x, p0.z - p1.z));
    root.position.copy(p0).addScaledVector(_q.set(Math.cos(yaw), 0, -Math.sin(yaw)), -1.5); root.rotation.set(0, yaw, 0); root.rotation.order = 'YZX'; root.rotation.z = pitch;
    const k1 = at(1.85 + 1.5), r1 = at(1.85 + 1.5 + 7.6), y1 = Math.atan2(-(k1.z - r1.z), k1.x - r1.x); c1.rotation.set(0, y1 - yaw, 0);
    c1.position.set(-1.85, 0, 0).add(_p.set(1.1, 0, 0).applyAxisAngle(_up, y1 - yaw)); // pino-rei do c1 fica sobre a quinta-roda
    const k2 = at(1.85 + 1.5 + 8.3), r2 = at(1.85 + 1.5 + 8.3 + 7.8), y2 = Math.atan2(-(k2.z - r2.z), k2.x - r2.x); c2.rotation.set(0, y2 - yaw, 0);
    const pin2 = _q.set(-8.3, 0, 0).applyAxisAngle(_up, y1 - yaw).add(new THREE.Vector3(-1.85, 0, 0)); c2.position.copy(pin2).add(_p.set(0.0, 0, 0)); return { yaw, pitch }; };
  X.interior = (on) => { for (const s of [-1, 1]) X.vidros.lados[s].visible = true; X.vidros.pb.visible = true; };
  X.vidroMari = (k) => { const v = X.vidros.lados[-1]; v.visible = k < 0.98; v.scale.y = 1 - k; v.position.y = (2.55 + 3.9 - 0.45) / 2 - k * 0.45; };
  X.luzes(4); fc.visible = false; X.temp(0.15); X.vel(0); X.foneNaMao(false); X.pos(0, 0, 0, 0);
  return X;
}

// ---------------- Dutra à noite, km 20: 40 km de carros parados (contrafluxo nas duas pistas, tudo para SP = +X) ----------------
export function dutraN(E) {
  const S = E.set('dutraN'), st = new THREE.Group(), X = {}, r = rng(303);
  const asf = texM(T.asfalto(41), 70, 4, '#9a9aa2'), conc = toon('#a9a49a'), grama = texM(T.grama(42), 300, 300, '#3e5a34');
  add(st, box(4000, 0.2, 4000), grama, 0, -0.35, 0, { cast: false });
  for (const s of [-1, 1]) add(st, box(1600, 0.2, 14), asf, -300, -0.1, s * 8.6, { cast: false });
  for (const s of [-1, 1]) { for (const z of [5.65, 9.35]) for (let x = -1100; x < 500; x += 9) add(st, box(4, 0.02, 0.13), toon('#e8e4d6'), x, 0.005, s * z, { cast: false });
    for (const z of [1.85, 13.05]) add(st, box(1600, 0.02, 0.15), toon(z > 2 ? '#e8e4d6' : '#f5c63a'), -300, 0.006, s * z, { cast: false }); }
  add(st, box(1600, 0.9, 0.5), conc, -300, 0.45, 0); add(st, box(1600, 0.2, 0.8), conc, -300, 0.1, 0); // New Jersey
  for (const s of [-1, 1]) { add(st, box(1600, 0.32, 0.1), toon('#c9cdd2'), -300, 0.65, s * 16.2); for (let x = -1100; x < 500; x += 4) add(st, box(0.12, 0.7, 0.12), toon('#7a7f89'), x, 0.35, s * 16.3, { cast: false }); }
  // morros escuros, mata e uma cidade (Nova Iguaçu) com luzinhas
  for (let k = 0; k < 60; k++) { const s = k % 2 ? 1 : -1, x = -1100 + k * 27 + r() * 20; const h = add(st, sph(1, 16, 9), toon(['#28402a', '#2f4a2e', '#243a26'][k % 3]), x, -6, s * (80 + r() * 70), { cast: false }); h.scale.set(40 + r() * 40, 16 + r() * 22, 30 + r() * 20); }
  for (let k = 0; k < 140; k++) { const s = k % 2 ? 1 : -1; arvore(st, -1000 + r() * 1450, s * (21 + r() * 34), 5 + r() * 5, r() < 0.25 ? 'palmeira' : 'copa'); }
  const cidade = []; for (let k = 0; k < 500; k++) { const s = r() < 0.7 ? -1 : 1; cidade.push([-900 + r() * 1300, 1 + r() * 14, s * (130 + r() * 260)]); } X.cidade = halos(S, cidade, '#ffd9a0', 2.2, 0.7);
  // postes no canteiro (sódio), metade apagada
  X.postes = []; for (let x = -1000; x < 480; x += 42) { const on = r() < 0.55; const g = grp(st, x, 0, 0); add(g, cyl(0.12, 0.16, 12, 8), toon('#6a6f78'), 0, 6, 0);
    for (const s of [-1, 1]) { barra(g, toon('#6a6f78'), [0, 11.8, 0], [0, 12.2, s * 2.4], 0.06); add(g, box(0.4, 0.14, 0.7), toon('#2b2f38'), 0, 12.15, s * 2.6); add(g, box(0.3, 0.03, 0.55), on ? glowM('#ffb347') : toon('#3a3d46'), 0, 12.07, s * 2.6, { cast: false }); if (on) X.postes.push([x, 11.9, s * 2.6]); } }
  X.halosPostes = halos(S, X.postes, '#ffb347', 3.2, 0.8);
  // pórticos verdes, marco de km, outdoor
  for (const x of [-520, 70]) { const g = grp(st, x, 0, 0); for (const s of [-1, 1]) add(g, cyl(0.25, 0.3, 8), toon('#7a7f89'), 0, 4, s * 16.8); add(g, box(0.5, 0.6, 34), toon('#7a7f89'), 0, 7.8, 0);
    placa(g, ['BR-116 VIA DUTRA', 'SÃO PAULO 382'], 9, 3, { bg: '#1f6a34', borda: '#ffffff' }, -0.3, 6.2, 8.5, -PI / 2); placa(g, ['NOVA IGUAÇU', 'QUEIMADOS'], 7, 2.4, { bg: '#1f6a34' }, -0.3, 6.4, -8.5, -PI / 2); }
  for (const [x, n] of [[-300, 'KM 19'], [8, 'KM 20']]) { const g = grp(st, x, 0, 17.2); add(g, cyl(0.06, 0.06, 1.4), toon('#d9dde2'), 0, 0.7, 0); placa(g, n, 0.9, 0.5, { bg: '#f2efe4', fg: '#2b2f3d', borda: '#2b2f3d' }, 0, 1.55, 0, -PI / 2); }
  { const g = grp(st, -160, 0, 26); for (const dz of [-3, 3]) add(g, cyl(0.2, 0.2, 9), toon('#5a5f68'), 0, 4.5, dz); const ad = placaTex(['CARNAVAL 2027', 'O BRASIL É UM BLOCO SÓ'], { w: 1024, h: 384, bg: '#5b2a86', fg: '#f5c63a', borda: '#f5c63a' });
    add(g, box(0.3, 4, 10), [toon('#fff', { map: ad }), toon('#2b2b33'), toon('#2b2b33'), toon('#2b2b33'), toon('#2b2b33'), toon('#2b2b33')], 0, 9, 0).rotation.y = PI / 2 + 0.5; }
  // o engarrafamento: carros perto (3D), longe (caixas instanciadas) e faróis até o horizonte
  const cores = ['#c0392b', '#2f6fd0', '#e8e4da', '#2b2f3d', '#58a845', '#f5d23a', '#8a8f99', '#f07a1e', '#d9d4cc', '#7a5434', '#1d1b20', '#b0b4bc'];
  const lanes = [-11.2, -7.5, -3.8, 3.8, 7.5, 11.2], farois = [], lanternas = [], longe = [];
  X.carros = []; X.empurrados = [];
  for (const z of lanes) { let x = 130; while (x > -1500) { const tipo = ['sedan', 'hatch', 'suv', 'sedan'][Math.floor(r() * 4)], L = tipo === 'hatch' ? 3.85 : tipo === 'suv' ? 4.6 : 4.45; const jz = (r() - 0.5) * 0.6, jy = (r() - 0.5) * 0.12;
      const livre = z === 7.5 && x < 6 && x > -150; // faixa do meio atrás do ABT-12: só uns carros, que a Saudade empurra
      if (z === 7.5 && x < 6 && x > -6) { x -= 9; continue; }
      if (x > -260) { if (livre) { if (r() < 0.32) { const c = carroN(S, cores[Math.floor(r() * cores.length)], { x, z: z + jz, ry: jy, tipo, vid: 1 + (X.empurrados.length % 4), seed: X.empurrados.length }); dyn(c); X.empurrados.push({ g: c, x0: x, z0: z + jz, ry0: jy, lado: r() < 0.5 ? -1 : 1, k: 0 }); } }
        else { const heroi = Math.abs(z - 11.2) < 0.1 && x > -120 && x < 40 && X.carros.length % 2 === 0; const c = carroN(heroi ? S : st, cores[Math.floor(r() * cores.length)], { x, z: z + jz, ry: jy, tipo, vid: heroi ? 't' : 1 + Math.floor(r() * 7), seed: Math.floor(r() * 6), bagagem: r() < 0.18, porta: r() < 0.06 ? -0.9 : 0 });
          X.carros.push({ x, z: z + jz, ry: jy, tipo, heroi, L, y0: c.userData.y0, xf: c.userData.xf }); if (heroi) dyn(c); } }
      else longe.push([x, z + jz, jy, L]);
      if (!livre || x < -150) { farois.push([x + L / 2 + 0.1, 0.62, z + jz - 0.58], [x + L / 2 + 0.1, 0.62, z + jz + 0.58]); lanternas.push([x - L / 2 - 0.05, 0.7, z + jz - 0.6], [x - L / 2 - 0.05, 0.7, z + jz + 0.6]); }
      x -= L + 1.1 + r() * 1.8; } }
  { const im = new THREE.InstancedMesh(box(1, 1, 1), toon('#22242c'), longe.length), o = new THREE.Object3D(); longe.forEach(([x, z, ry, L], i) => { o.position.set(x, 0.75, z); o.rotation.set(0, ry, 0); o.scale.set(L, 1.1, 1.75); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.userData.dyn = true; im.castShadow = false; S.add(im); X.filaLonge = im; }
  X.farois = halos(S, farois, '#fff1c8', 1.3, 0.95); X.lanternas = halos(S, lanternas, '#ff3a2a', 0.9, 0.9);
  // ABT-12 parado no meio da faixa do meio, pisca-alerta ligado
  X.abt = dyn(L3.caminhaoBombeiro(S)); X.abt.position.set(0, 0, 7.5); X.abt.userData.giroflex.forEach((m) => (m.material = toon('#3a2020')));
  X.abtPisca = [[4.22, 1.25, -1.0], [4.22, 1.25, 1.0], [-4.1, 1.1, -1.0], [-4.1, 1.1, 1.0]].map(([x, y, z]) => add(X.abt, box(0.1, 0.16, 0.22), glowM('#ffa526'), x, y, z, { cast: false }));
  X.abtHalo = halos(X.abt, [[4.3, 1.25, -1.0], [4.3, 1.25, 1.0], [-4.2, 1.1, -1.0], [-4.2, 1.1, 1.0]], '#ffa526', 1.6);
  X.pisca = (t) => { const on = (t * 1.6) % 1 < 0.55; X.abtPisca.forEach((m) => (m.visible = on)); X.abtHalo.visible = on; return on; };
  // lixo de carnaval no asfalto: latas, abadás, confete, uma alegoria caída
  const lixo = new THREE.Group(); st.add(lixo); for (let k = 0; k < 220; k++) { const x = -250 + r() * 380, z = (r() < 0.5 ? -1 : 1) * (2 + r() * 13);
    if (k % 3 === 0) add(lixo, cyl(0.035, 0.035, 0.12, 8), toon(['#d8dce4', '#c0392b', '#f5c63a'][k % 3]), x, 0.04, z, { cast: false }).rotation.set(PI / 2, r() * 3, 0);
    else if (k % 3 === 1) add(lixo, box(0.5, 0.01, 0.6), toon(['#f5c63a', '#58a845', '#2f6fd0', '#ff8ac0', '#ffffff'][k % 5]), x, 0.012, z, { cast: false }).rotation.y = r() * 3;
    else add(lixo, box(0.08, 0.005, 0.08), toon(['#f5c63a', '#e3302a', '#3d8fd6', '#58a845'][k % 4]), x, 0.01, z, { cast: false }).rotation.y = r() * 3; }
  { const g = grp(st, -40, 0, 14.6, 0.3); add(g, sph(0.9, 14, 10), toon('#f5c63a'), 0, 0.5, 0).scale.set(1, 0.7, 1); add(g, new THREE.ConeGeometry(0.5, 1.2, 10), toon('#e3302a'), 0.9, 0.5, 0).rotation.z = -PI / 2; } // alegoria (peixe dourado) caída
  // empurrar carros: a frente da Saudade em xF varre a faixa do meio
  X.empurra = (xF) => { for (const e of X.empurrados) { const d = xF - (e.x0 - 2.2); const k = Math.min(1, Math.max(0, d / 6)); const kk = 1 - (1 - k) * (1 - k);
      e.g.position.set(e.x0 + kk * 2.5, Math.sin(k * PI) * 0.25, e.z0 + e.lado * kk * 2.6); e.g.rotation.set(Math.sin(k * PI) * 0.06 * e.lado, e.ry0 + e.lado * kk * 0.75, Math.sin(k * PI) * 0.1); } };
  // assentos dos carros-herói (para pôr foliões lá dentro)
  X.herois = X.carros.filter((c) => c.heroi);
  S.add(E.mergeStatic(st));
  return X;
}

// ---------------- cabine do caminhão do gelo (Tião): oca, banco inteiro, rádio PX e o fone que fica pendurado ----------------
const maoEscorre = () => uma('maoEsc', () => { const [c, g] = cv(256, 384), r = rng(44); g.clearRect(0, 0, 256, 384); g.fillStyle = 'rgba(128,14,24,0.92)';
  g.beginPath(); g.ellipse(128, 150, 50, 58, 0, 0, 7); g.fill(); for (const [dx, a, l] of [[-46, -0.5, 60], [-22, -0.15, 78], [4, 0, 84], [28, 0.15, 76], [56, 0.6, 52]]) { g.save(); g.translate(128 + dx, 112); g.rotate(a); g.beginPath(); g.ellipse(0, -l / 2, 11, l / 2, 0, 0, 7); g.fill(); g.restore(); }
  for (let k = 0; k < 7; k++) { const x = 90 + r() * 80, w = 4 + r() * 6, l = 60 + r() * 150; g.fillRect(x, 190, w, l); g.beginPath(); g.ellipse(x + w / 2, 190 + l, w * 0.8, w, 0, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(r() * 256, r() * 300, 2 + r() * 5, 0, 7); g.fill(); } return tex(c); });
export const cabineTiao = (gelo) => { const I = grp(gelo, 0, 0, 0), W = 2.2, esc = M.escuro;
  add(I, rbox(0.5, 0.14, W - 0.3, 0.05), toon('#5a3a2a'), 0.55, 1.72, 0); const enc = grp(I, 0.26, 1.78, 0); enc.rotation.z = 0.12; add(enc, rbox(0.12, 0.72, W - 0.3, 0.05), toon('#5a3a2a'), 0, 0.36, 0);
  add(I, box(0.5, 0.48, W - 0.3), esc, 0.55, 1.42, 0);
  add(I, perfil([[1.2, 1.85], [1.6, 1.7], [1.62, 2.05], [1.35, 2.1], ['q', 1.2, 2.08, 1.2, 1.98]], W - 0.16, 0.02), toon('#3a3a44'), 0, 0, 0);
  const vol = grp(I, 1.05, 2.02, -0.5); vol.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-0.55, 0.83, 0).normalize()); add(vol, new THREE.TorusGeometry(0.22, 0.026, 8, 26), toon('#e8e4da'), 0, 0, 0); add(vol, cyl(0.05, 0.05, 0.03, 12), toon('#c0392b'), 0, 0, 0.01).rotation.x = PI / 2;
  barra(I, esc, [1.05, 2.02, -0.5], [1.35, 1.7, -0.5], 0.035);
  const rad = add(I, box(0.22, 0.07, 0.3), toon('#1a1a20'), 1.28, 1.78, 0.25); adesivo(I, radioTex(), 0.28, 0.07, 1.165, 1.78, 0.25, -PI / 2);
  const fone = grp(I, 1.16, 1.74, 0.36); const cordao = add(fone, cyl(0.006, 0.006, 0.5, 4), toon('#1b1b20'), 0, -0.25, 0, { cast: false });
  const fn = add(fone, rbox(0.05, 0.13, 0.06, 0.02), toon('#1b1b20'), 0, -0.56, 0); add(fone, sph(0.02, 8, 6), toon('#8a1420'), 0.02, -0.6, 0.02, { cast: false }); // fone pendurado, sujo de sangue
  const santo = adesivo(I, santinhaTex(), 0.12, 0.15, 1.55, 2.18, 0.5, -PI / 2 - 0.3); const flam = add(I, box(0.02, 0.12, 0.2), toon('#2f9a3a'), 1.5, 2.2, -0.1, { cast: false }); add(I, box(0.021, 0.06, 0.1), toon('#f5c63a'), 1.5, 2.2, -0.1, { cast: false }); // bandeirinha do Brasil
  const sangueBanco = adesivo(I, TX.sangue(8), 0.5, 0.5, 0.55, 1.795, 0.3, 0, { rx: -PI / 2 });
  const mao = adesivo(gelo, maoEscorre(), 0.34, 0.5, 0.95, 2.42, W / 2 + 0.03, 0); mao.material.alphaTest = 0.3;
  return { I, fone, mao, sangueBanco, balanca: (t, amp = 1) => { fone.rotation.x = Math.sin(t * 3.1) * 0.5 * amp; fone.rotation.z = Math.cos(t * 2.3) * 0.25 * amp; } }; };

// ---------------- pedágio km 44: cobertura, cabines, cancelas, luz de sódio ----------------
const listrada = () => uma('listra', () => { const [c, g] = cv(256, 32); for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#f2efe6' : '#d8302a'; g.fillRect(k * 32, 0, 32, 32); } return tex(c); });
const zebra = () => uma('zebra', () => { const [c, g] = cv(128, 128); g.fillStyle = '#f5c63a'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#16161a'; for (let k = -2; k < 4; k++) { g.beginPath(); g.moveTo(k * 48, 0); g.lineTo(k * 48 + 24, 0); g.lineTo(k * 48 + 24 + 128, 128); g.lineTo(k * 48 + 128, 128); g.fill(); } return tex(c, false); });
const sinalTex = (ok) => uma('sinal' + ok, () => { const [c, g] = cv(128, 128); g.fillStyle = '#0c0c10'; g.fillRect(0, 0, 128, 128); g.strokeStyle = ok ? '#3aff7a' : '#ff3b30'; g.lineWidth = 16; g.lineCap = 'round';
  if (ok) { g.beginPath(); g.moveTo(64, 100); g.lineTo(64, 30); g.moveTo(36, 56); g.lineTo(64, 28); g.lineTo(92, 56); g.stroke(); } else { g.beginPath(); g.moveTo(32, 32); g.lineTo(96, 96); g.moveTo(96, 32); g.lineTo(32, 96); g.stroke(); } return tex(c); });
const sacoTex = () => uma('saco', () => { const [c, g] = cv(256, 128); g.fillStyle = '#eef6fb'; g.fillRect(0, 0, 256, 128); g.fillStyle = 'rgba(150,200,230,0.5)'; for (let k = 0; k < 30; k++) g.fillRect(Math.random() * 256, Math.random() * 128, 10, 8);
  txt(g, 'GELO POLAR', 128, 50, 40, '#1f4f9a'); txt(g, '5 kg · em cubos', 128, 92, 24, '#1f4f9a', { font: 'Nunito' }); return tex(c); });
export function pedagio(E) {
  const S = E.set('pedagio'), st = new THREE.Group(), X = {}, r = rng(444);
  const asf = texM(T.asfalto(51), 40, 6, '#8c8c96'), concM = texM(T.concreto(52, '#a8a49c'), 20, 18), grama = texM(T.grama(53), 300, 300, '#3a5232');
  add(st, box(3000, 0.2, 3000), grama, 0, -0.35, 0, { cast: false }); add(st, box(260, 0.2, 38), asf, -40, -0.1, 14.4, { cast: false }); add(st, box(44, 0.21, 38), concM, 0, -0.095, 14.4, { cast: false });
  for (const z of [-4.5, 33.3]) { add(st, box(260, 0.32, 0.1), toon('#c9cdd2'), -40, 0.65, z); for (let x = -170; x < 90; x += 4) add(st, box(0.12, 0.7, 0.12), toon('#7a7f89'), x, 0.35, z, { cast: false }); }
  for (let i = 0; i <= 8; i++) { const z = 3.6 * i; for (let x = -100; x < -12; x += 8) add(st, box(4, 0.02, 0.13), toon('#e8e4d6'), x, 0.005, z, { cast: false }); }
  const lanes = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => 1.8 + 3.6 * i); X.lanes = lanes;
  // ilhas, cabines e cancelas
  X.cancelas = []; X.cabines = [];
  for (let i = 0; i <= 8; i++) { const z = 3.6 * i, ilha = grp(st, 0, 0, z); add(ilha, box(13, 0.24, 1.3), toon('#d8d4cc'), 0, 0.12, 0); for (const s of [-1, 1]) add(ilha, box(13, 0.06, 0.04), toon('#f5c63a'), 0, 0.22, s * 0.66, { cast: false });
    add(ilha, box(1.0, 0.9, 1.3), toon('#ffffff', { map: zebra() }), -6.9, 0.45, 0); if (i !== 2 && i !== 3) for (let k = 0; k < 3; k++) add(ilha, cyl(0.38, 0.38, 0.9, 14), toon('#f5c63a'), -8.2 - k * 0.8, 0.45, 0);
    else for (let k = 0; k < 2; k++) { const b = add(ilha, cyl(0.38, 0.38, 0.9, 14), toon('#f5c63a'), -9.5 - k * 2.2, 0.38, (k ? -1 : 1) * 1.6); b.rotation.set(PI / 2, 0.6 + k, 0); }
    if (i > 0 && i < 8) { const cb = grp(ilha, 0.6, 0.24, 0); add(cb, box(2.4, 2.4, 1.1), toon('#e8e4da'), 0, 1.2, 0); add(cb, box(2.6, 0.18, 1.3), toon('#3a7cc4'), 0, 2.48, 0);
      for (const s of [-1, 1]) { add(cb, box(1.8, 1.0, 0.03), V3.vidro(), 0, 1.6, s * 0.56, { cast: false }); add(cb, box(0.6, 0.12, 0.25), toon('#9ba2ad'), -0.2, 1.1, s * 0.66); }
      add(cb, box(0.03, 1.9, 0.7), toon('#b8b4aa'), 1.21, 0.95, 0); placa(cb, String(i), 0.5, 0.5, { bg: '#1f4f9a' }, -1.21, 2.0, 0, -PI / 2); X.cabines.push(cb); }
    if (i < 8) { const p = grp(ilha, 4.2, 0.24, 0.66); add(p, box(0.35, 1.1, 0.35), toon('#e8e4da'), 0, 0.55, 0); add(p, box(0.36, 0.2, 0.36), toon('#f5c63a'), 0, 1.0, 0);
      const braco = grp(p, 0, 0.95, 0.15); const b = add(braco, box(0.08, 0.1, 3.0), toon('#ffffff', { map: listrada() }), 0, 0, 1.5); X.cancelas.push({ p, braco, z: z + 0.66 }); } }
  // cobertura com faixa, sinais por pista e luz de sódio
  const cob = grp(st, 0, 0, 14.4); add(cob, box(16, 0.8, 34), toon('#e8e4da'), 0, 6.6, 0); add(cob, box(16.2, 0.6, 34.2), toon('#3a7cc4'), 0, 7.2, 0);
  const faixa = placaTex(['PRAÇA DE PEDÁGIO · KM 44'], { w: 2048, h: 128, bg: '#1f4f9a', fg: '#ffffff', borda: '#f5c63a' }); for (const s of [-1, 1]) add(cob, box(0.05, 0.6, 30), toon('#ffffff', { map: faixa }), s * 8.13, 7.2, 0, { cast: false });
  for (let i = 0; i <= 8; i++) for (const x of [-4.8, 4.8]) add(cob, cyl(0.22, 0.26, 6.2, 12), toon('#c9c4ba'), x, 3.1, 3.6 * i - 14.4);
  X.sinais = lanes.map((z, i) => { const ok = i === 2 || i === 3 ? false : r() < 0.4; const m = add(cob, box(0.05, 0.5, 0.5), toon('#ffffff', { map: sinalTex(ok) }), -8.05, 5.8, z - 14.4, { cast: false }); m.material = new THREE.MeshBasicMaterial({ map: sinalTex(ok), fog: true }); return m; });
  const sodio = []; for (let i = 0; i < 8; i++) for (const x of [-5.5, -2, 2, 5.5]) { add(cob, box(1.4, 0.06, 0.4), glowM('#ffb24a'), x, 6.18, lanes[i] - 14.4, { cast: false }); sodio.push([x, 6.05, lanes[i]]); }
  X.halosSodio = halos(S, sodio, '#ffb24a', 2.4, 0.5);
  // placa de tarifa, prédio da administração, postes, morros
  placa(st, ['TARIFA', 'CAT. 9 · R$ 98,40'], 3.2, 1.6, { bg: '#1f4f9a', borda: '#ffffff' }, -18, 4.2, -3.2, -PI / 2); add(st, cyl(0.1, 0.1, 4), toon('#7a7f89'), -18, 2, -3.2);
  { const g = grp(st, 14, 0, 42); add(g, box(16, 4, 8), toon('#e8e4da'), 0, 2, 0); add(g, box(16.4, 0.4, 8.4), toon('#3a7cc4'), 0, 4.1, 0); for (let k = 0; k < 6; k++) add(g, box(1.6, 1.2, 0.03), glowM(k % 3 ? '#ffe2a8' : '#30343c'), -6 + k * 2.4, 2.4, -4.02, { cast: false });
    placa(g, 'ADMINISTRAÇÃO', 6, 0.8, { bg: '#1f4f9a' }, 0, 3.4, -4.06, PI); }
  for (let x = -160; x < 90; x += 30) if (Math.abs(x) > 12) { const p = poste(st, x, -5.5, 11, PI / 2); }
  for (let k = 0; k < 30; k++) { const s = k % 2 ? 1 : -1, x = -300 + k * 22; const h = add(st, sph(1, 16, 9), toon(['#28402a', '#2f4a2e', '#243a26'][k % 3]), x, -5, 14 + s * (70 + r() * 50), { cast: false }); h.scale.set(36 + r() * 30, 14 + r() * 18, 26 + r() * 14); }
  for (let k = 0; k < 90; k++) { const s = k % 2 ? 1 : -1; arvore(st, -200 + r() * 300, 14.4 + s * (24 + r() * 30), 5 + r() * 5, r() < 0.2 ? 'palmeira' : 'copa'); }
  // carros presos nas outras pistas (alguns com foliões dentro), um ônibus e um baú
  const cores = ['#c0392b', '#2f6fd0', '#e8e4da', '#2b2f3d', '#58a845', '#f5d23a', '#8a8f99', '#d9d4cc'];
  for (const i of [0, 4, 5, 6, 7]) { let x = -6 + r() * 2; for (let k = 0; k < 6; k++) { const tipo = ['sedan', 'hatch', 'suv'][Math.floor(r() * 3)]; carroN(st, cores[Math.floor(r() * cores.length)], { x, z: lanes[i] + (r() - 0.5) * 0.4, ry: (r() - 0.5) * 0.1, tipo, vid: 1 + Math.floor(r() * 7), seed: k + i, porta: r() < 0.3 ? -0.9 : 0 }); x -= 6 + r() * 3; } }
  { const t = grp(st, -16, 0, lanes[6]); V3.cabineFrontal(t, { cor: '#c0392b', visor: 'REI DA ESTRADA', visorBg: '#2a1010', porta: null, lameiroTxt: 'SÓ DEUS' }); const c = V3.carreta(t, { L: 12, tipo: 'bau', tex: TX.bau('TRANSPORTES SÃO JORGE', 'RIO · SP · MG'), seed: 9 }); c.position.x = -0.75; }
  // nossos três: van do bloco, caminhão do gelo (oco), e as pistas da Saudade (z = 12.6)
  X.zVan = lanes[1]; X.zGelo = lanes[2]; X.zSau = lanes[3];
  X.van = V3.vanExcursao(S, { porta: 0 }); X.van.position.set(-7.5, 0, X.zVan); dyn(X.van);
  X.gelo = V3.caminhaoGelo(S, { oca: true, abertas: 0 }); X.gelo.position.set(-1.6, 0, X.zGelo); dyn(X.gelo); X.tiao = cabineTiao(X.gelo); dyn(X.tiao.I);
  X.gelo.userData.blocos.visible = true; X.geloM = X.gelo.userData.gelos;
  X.frio = halos(X.gelo, [[-7.0, 2.0, 0]], '#bfe8ff', 4, 0.0); // brilho frio quando abre
  // sacos de gelo: pilha no baú + jogados no chão; cubos espalhados; sangue no asfalto
  const sacoM = toon('#ffffff', { map: sacoTex() }); X.sacoM = sacoM; const sacoGeo = rbox(0.52, 0.16, 0.34, 0.06);
  X.sacos = []; for (let k = 0; k < 10; k++) { const m = add(S, sacoGeo, sacoM, 0, -5, 0); m.userData.dyn = true; X.sacos.push(m); }
  const cuboGeo = box(0.045, 0.045, 0.045); X.cuboM = toon('#e8f6ff', { emissive: '#3d7fa8', emissiveIntensity: 0.15 }); X.cubos = new THREE.InstancedMesh(cuboGeo, X.cuboM, 260); X.cubos.userData.dyn = true; X.cubos.frustumCulled = false; S.add(X.cubos);
  { const o = new THREE.Object3D(); for (let k = 0; k < 260; k++) { const a = r() * PI * 2, d = Math.sqrt(r()) * 2.4; o.position.set(-8.6 + Math.cos(a) * d * 1.3, 0.03, X.zGelo + 1.9 + Math.sin(a) * d * 0.7); o.rotation.set(r() * 3, r() * 3, r() * 3); o.updateMatrix(); X.cubos.setMatrixAt(k, o.matrix); } X.cubos.visible = false; }
  X.poças = [[-8.4, 10.9, 2.6, 3], [-7.4, 11.6, 1.6, 4], [-9.6, 10.2, 1.8, 5], [-3.0, 11.4, 1.2, 6], [-1.2, 11.0, 0.9, 1]].map(([x, z, s, sd]) => { const m = adesivo(S, TX.sangue(sd), s, s, x, 0.02 + sd * 0.001, z, 0, { rx: -PI / 2 }); m.userData.dyn = true; m.visible = false; return m; });
  X.sangue = (k) => { X.poças.forEach((m, i) => { m.visible = k > i * 0.18; m.scale.setScalar(Math.min(1, Math.max(0.05, (k - i * 0.18) * 3))); }); X.cuboM.color.set('#e8f6ff').lerp(new THREE.Color('#d42a3c'), Math.min(1, k * 1.2)); X.cuboM.emissiveIntensity = 0.15 * (1 - k); };
  X.sacosPos = (lista) => X.sacos.forEach((m, i) => { const p = lista[i]; if (!p) { m.position.y = -5; return; } m.position.set(p[0], p[1], p[2]); m.rotation.set(p[3] || 0, p[4] || 0, p[5] || 0); });
  X.cancela = (k) => { const c = X.cancelas[3]; c.braco.rotation.x = -k * 1.2; c.braco.position.x = k * 0.8; c.braco.rotation.y = k * 0.9; c.braco.visible = k < 0.95; };
  X.mao = (k) => { X.tiao.mao.visible = k > 0.02; X.tiao.mao.scale.set(1, Math.min(1, 0.4 + k), 1); X.tiao.mao.position.y = 2.42 + (1 - Math.min(1, 0.4 + k)) * 0.15; };
  X.mao(0); X.sangue(0); X.sacosPos([]);
  S.add(E.mergeStatic(st));
  return X;
}

// ---------------- Serra das Araras: estrada em curvas subindo, paredão, ribanceira, mata, neblina, a cruz do Jorge ----------------
const rochaTex = () => uma('rocha', () => { const [c, g] = cv(256, 256), r = rng(71); g.fillStyle = '#5a5650'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,28,26' : '140,134,124'},${0.2 + r() * 0.3})`; g.beginPath(); const x = r() * 256, y = r() * 256; g.moveTo(x, y); for (let i = 0; i < 5; i++) g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 40); g.fill(); }
  g.strokeStyle = 'rgba(20,18,16,0.6)'; g.lineWidth = 2; for (let k = 0; k < 12; k++) { g.beginPath(); let x = r() * 256, y = 0; g.moveTo(x, y); while (y < 256) { x += (r() - 0.5) * 20; y += 10 + r() * 20; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = 'rgba(60,90,50,0.5)'; for (let k = 0; k < 40; k++) g.fillRect(r() * 256, r() * 256, 6 + r() * 14, 3 + r() * 6); return c; });
const chevronTex = () => uma('chevron', () => { const [c, g] = cv(128, 160); g.fillStyle = '#f5c63a'; g.fillRect(0, 0, 128, 160); g.strokeStyle = '#16161a'; g.lineWidth = 8; g.strokeRect(4, 4, 120, 152);
  g.fillStyle = '#16161a'; g.beginPath(); g.moveTo(40, 30); g.lineTo(90, 80); g.lineTo(40, 130); g.lineTo(60, 130); g.lineTo(110, 80); g.lineTo(60, 30); g.fill(); return tex(c); });
const cruzTex = () => uma('cruzPlaca', () => { const [c, g] = cv(512, 256); g.fillStyle = '#f2efe6'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#2b2b33'; g.lineWidth = 6; g.strokeRect(8, 8, 496, 240);
  txt(g, 'JORGE LOPES', 256, 88, 70, '#2b2b33'); txt(g, '✝ 1971 – 2005', 256, 160, 44, '#2b2b33', { font: 'Nunito' }); txt(g, 'saudade eterna', 256, 214, 30, '#5a5a66', { font: 'Nunito' }); return tex(c); });
export function serra(E) {
  const S = E.set('serra'), st = new THREE.Group(), X = {}, r = rng(555);
  const pts = [[-210, -8, 130], [-150, -2, 86], [-100, 4, 72], [-50, 8, 92], [-4, 12, 72], [12, 16, 26], [-10, 20, -20], [-52, 24, -44], [-94, 28, -38], [-114, 32, -4], [-98, 36, 32], [-60, 40, 50], [-20, 44, 40]];
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.5); const LEN = curve.getLength(); X.curve = curve; X.LEN = LEN;
  const N = 420, P0 = [], R0 = [];
  for (let i = 0; i <= N; i++) { const u = i / N, p = curve.getPointAt(u), t = curve.getTangentAt(u); const rr = new THREE.Vector3(-t.z, 0, t.x).normalize(); P0.push(p); R0.push(rr); }
  X.ponto = (u, off = 0, h = 0) => { const p = curve.getPointAt(Math.min(1, Math.max(0, u))), t = curve.getTangentAt(Math.min(1, Math.max(0, u))); return new THREE.Vector3(p.x - t.z * off / Math.hypot(t.x, t.z), p.y + h, p.z + t.x * off / Math.hypot(t.x, t.z)); };
  X.yaw = (u) => { const t = curve.getTangentAt(Math.min(1, Math.max(0, u))); return Math.atan2(-t.z, t.x); };
  // faixas (offset lateral, altura relativa); esquerda = paredão, direita = ribanceira
  const perfilS = [[-34, 30], [-14, 11], [-10.5, 8.5], [-7.2, 6.4], [-6.0, 0.05], [-5.4, -0.18], [-4.8, 0], [4.8, 0], [6.4, -0.12], [7.6, -0.7], [18, -9], [40, -26], [80, -52]];
  const mats = [texM(T.grama(61), 6, 6, '#2f4a2c'), texM(T.grama(62), 4, 4, '#3a5a32'), texM(rochaTex(), 2, 2, '#9a948a'), texM(rochaTex(), 3, 1, '#a49e94'), toon('#8a8780'), toon('#9a978f'), texM(T.asfalto(63), 1, 1, '#8a8a94'), texM(T.grama(64), 2, 2, '#4a6a3a'), texM(T.grama(65), 3, 3, '#3a5a30'), texM(T.grama(66), 6, 6, '#2c4628'), texM(T.grama(67), 8, 8, '#24381f'), texM(T.grama(68), 8, 8, '#1f321c')];
  for (let b = 0; b < perfilS.length - 1; b++) { const pos = [], uv = [], idx = []; const [o0, h0] = perfilS[b], [o1, h1] = perfilS[b + 1]; const asfB = b === 6;
    for (let i = 0; i <= N; i++) { const p = P0[i], rr = R0[i], vv = i / N * LEN / (asfB ? 9.6 : 8);
      pos.push(p.x + rr.x * o0, p.y + h0, p.z + rr.z * o0, p.x + rr.x * o1, p.y + h1, p.z + rr.z * o1); uv.push(0, vv, asfB ? 1 : Math.hypot(o1 - o0, h1 - h0) / 8, vv);
      if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = add(st, geo, mats[Math.min(b, mats.length - 1)], 0, 0, 0, { cast: b === 2 || b === 3 }); m.material.side = THREE.DoubleSide; }
  if (mats[6].map) { mats[6].map.wrapS = mats[6].map.wrapT = THREE.RepeatWrapping; }
  // pintura: borda esquerda amarela, direita branca, divisória tracejada
  const fita = (off, w, cor, trac = 0) => { const pos = [], idx = []; let n = 0; for (let i = 0; i < N; i++) { const s = i / N * LEN; if (trac && (s % trac) > trac * 0.45) continue; const p = P0[i], q = P0[i + 1], ra = R0[i], rb = R0[i + 1];
      for (const [pp, rv] of [[p, ra], [q, rb]]) pos.push(pp.x + rv.x * (off - w / 2), pp.y + 0.02, pp.z + rv.z * (off - w / 2), pp.x + rv.x * (off + w / 2), pp.y + 0.02, pp.z + rv.z * (off + w / 2)); idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); n += 4; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); add(st, geo, toon(cor, { side: THREE.DoubleSide }), 0, 0, 0, { cast: false }); };
  fita(-4.45, 0.14, '#f5c63a'); fita(4.45, 0.14, '#f2efe6'); fita(0, 0.14, '#f2efe6', 9);
  // guard-rail na ribanceira + tachões; chevrons amarelos nas curvas; árvores
  { const pos = [], idx = []; for (let i = 0; i <= N; i++) { const p = P0[i], rr = R0[i]; for (const [off, y] of [[5.3, 0.45], [5.3, 0.6], [5.38, 0.66], [5.3, 0.72], [5.3, 0.82]]) pos.push(p.x + rr.x * off, p.y + y, p.z + rr.z * off);
      if (i < N) for (let k = 0; k < 4; k++) { const a = i * 5 + k; idx.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); } if (i % 2 === 0) add(st, box(0.14, 0.82, 0.14), toon('#6a6f79'), p.x + rr.x * 5.42, p.y + 0.41, p.z + rr.z * 5.42, { cast: false }); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); add(st, geo, toon('#c9cdd2', { side: THREE.DoubleSide }), 0, 0, 0); }
  const tang = (i) => { const t = curve.getTangentAt(i / N); return Math.atan2(-t.z, t.x); };
  for (let i = 4; i < N; i += 7) { const p = P0[i], rr = R0[i]; const curv = R0[Math.min(N, i + 6)].clone().sub(R0[Math.max(0, i - 6)]).length(); if (curv < 0.12) continue;
    const g = grp(st, p.x + rr.x * 6.1, p.y, p.z + rr.z * 6.1, tang(i)); add(g, box(0.08, 1.2, 0.08), toon('#7a7f89'), 0, 0.6, 0); add(g, box(0.03, 0.8, 0.64), [toon('#16161a'), toon('#ffffff', { map: chevronTex() }), toon('#16161a'), toon('#16161a'), toon('#16161a'), toon('#16161a')], 0, 1.5, 0); }
  for (let k = 0; k < 520; k++) { const i = Math.floor(r() * N), p = P0[i], rr = R0[i], lado = r() < 0.45 ? -1 : 1; const off = lado < 0 ? -(14 + r() * 18) : 9 + r() * 60;
    const prof = lado < 0 ? 11 + (Math.abs(off) - 14) * 0.95 : off < 18 ? -0.7 - (off - 7.6) * 0.8 : off < 40 ? -9 - (off - 18) * 0.77 : -26 - (off - 40) * 0.65; arvore(st, p.x + rr.x * off, p.z + rr.z * off, 6 + r() * 7, r() < 0.12 ? 'palmeira' : 'copa', p.y + prof - 0.2); }
  // placas de serra
  const placaEm = (u, off, linhas, w, h, cor = { bg: '#f5c63a', fg: '#16161a', borda: '#16161a' }) => { const i = Math.round(u * N), p = P0[i], rr = R0[i]; const g = grp(st, p.x + rr.x * off, p.y, p.z + rr.z * off, tang(i) + PI / 2 * Math.sign(off) * 0); add(g, cyl(0.06, 0.06, 2.6), toon('#7a7f89'), 0, 1.3, 0); placa(g, linhas, w, h, cor, 0, 2.6 + h / 2 - 0.4, 0, -PI / 2); return g; };
  placaEm(0.04, 6.4, ['SERRA DAS ARARAS'], 3.6, 1.0, { bg: '#7a4a22', fg: '#ffffff', borda: '#ffffff' }); placaEm(0.12, 6.4, ['TRECHO DE SERRA', 'USE FREIO MOTOR'], 2.8, 1.2); placaEm(0.33, -6.6, ['CURVA', 'PERIGOSA'], 1.8, 1.0); placaEm(0.5, 6.4, 'KM 64', 1.0, 0.5, { bg: '#f2efe4', fg: '#2b2f3d', borda: '#2b2f3d' }); placaEm(0.7, 6.4, ['PROIBIDO', 'ULTRAPASSAR'], 2.0, 1.0, { bg: '#ffffff', fg: '#c0392b', borda: '#c0392b' });
  // a cruz do Jorge Lopes (perto do alto), flores de plástico desbotadas, vela
  X.uCruz = 0.885; { const i = Math.round(X.uCruz * N), p = P0[i], rr = R0[i]; const g = grp(st, p.x + rr.x * 5.95, p.y - 0.05, p.z + rr.z * 5.95, tang(i)); X.cruzP = new THREE.Vector3(p.x + rr.x * 5.95, p.y, p.z + rr.z * 5.95);
    add(g, box(0.09, 1.25, 0.09), toon('#f2efe6'), 0, 0.62, 0); add(g, box(0.09, 0.09, 0.62), toon('#f2efe6'), 0, 0.98, 0); const pl = add(g, box(0.02, 0.2, 0.4), toon('#ffffff', { map: cruzTex() }), -0.06, 0.62, 0, { cast: false });
    const flores = ['#e88aa8', '#d8c070', '#a0b8e0', '#e8e0d0', '#c890c8']; for (let k = 0; k < 16; k++) { const a = k / 16 * PI * 2, d = 0.12 + (k % 3) * 0.06; const f = grp(g, Math.cos(a) * d - 0.15, 0, Math.sin(a) * d * 1.6); add(f, cyl(0.006, 0.006, 0.3 + (k % 4) * 0.06, 4), toon('#5a7a4a'), 0, 0.17, 0, { cast: false });
      add(f, sph(0.035, 6, 5), toon(flores[k % 5]), 0, 0.33 + (k % 4) * 0.06, 0, { cast: false }); }
    add(g, cyl(0.04, 0.04, 0.09, 10), toon('#d82a2a'), -0.3, 0.045, 0.18); add(g, box(0.4, 0.06, 0.6), toon('#8a8780'), -0.12, 0.03, 0); }
  // luzes de Paracambi lá embaixo (atravessam a neblina)
  const vila = []; for (let k = 0; k < 400; k++) vila.push([-60 + (r() - 0.5) * 500, -70 - r() * 20, 260 + r() * 220]); X.vila = halos(S, vila, '#ffd9a0', 3, 0.55);
  // avalanche de melancias (instanciada) e pedaços vermelhos
  const melGeo = new THREE.SphereGeometry(0.2, 12, 9); melGeo.scale(1.35, 1, 1); X.melM = toon('#ffffff', { map: TX.melancia() });
  X.ava = new THREE.InstancedMesh(melGeo, X.melM, 420); X.ava.userData.dyn = true; X.ava.frustumCulled = false; X.ava.castShadow = true; S.add(X.ava);
  X.pedGeo = new THREE.SphereGeometry(0.2, 10, 6, 0, PI * 2, 0, PI / 2); X.pedacos = new THREE.InstancedMesh(X.pedGeo, toon('#e0344a'), 240); X.pedacos.userData.dyn = true; X.pedacos.frustumCulled = false; S.add(X.pedacos);
  X.avaSeed = Array.from({ length: 420 }, (_, i) => { let kk = 0; const q = () => { const x = Math.sin((i + 1) * 12.9898 + (++kk) * 78.233) * 43758.5453; return x - Math.floor(x); }; return { t0: q() * 1.6, off: (q() - 0.5) * 8.2, v: 7 + q() * 7, ph: q() * 6, b: 0.3 + q() * 0.9, roll: q() * 6 }; });
  const _o = new THREE.Object3D();
  // t: segundos desde que a tampa abriu; uGate: posição da carreta 2 na curva. Melancias saem pela lateral e rolam curva abaixo.
  X.avalanche = (t, uGate) => { let n = 0; for (const m of X.avaSeed) { const tt = t - m.t0; if (tt < 0) { _o.position.set(0, -50, 0); _o.scale.setScalar(0.001); _o.updateMatrix(); X.ava.setMatrixAt(n++, _o.matrix); continue; }
      const d = m.v * tt + 2.2 * tt * tt, u = uGate - d / LEN; const side = Math.min(1, tt * 2.2); const off = 1.3 + (m.off - 1.3) * side; const bounce = Math.abs(Math.sin(tt * (5 + m.b * 3) + m.ph)) * m.b * Math.exp(-tt * 0.6) * 1.2;
      const p = X.ponto(u, off, 0.2 + bounce + Math.max(0, 1.6 - tt * 4)); _o.position.copy(p); _o.rotation.set(0, X.yaw(u) + m.roll, -(d / 0.2) * 0.5); _o.scale.setScalar(1); _o.updateMatrix(); X.ava.setMatrixAt(n++, _o.matrix); }
    X.ava.instanceMatrix.needsUpdate = true; X.ava.visible = t > 0;
    let k = 0; for (let i = 0; i < 240; i++) { const m = X.avaSeed[i], tt = t - m.t0 - 0.8; if (tt < 0 || i % 2) { _o.position.set(0, -50, 0); _o.scale.setScalar(0.001); } else { const u = uGate - (m.v * 0.8 + 6 + m.ph * 3) / LEN; _o.position.copy(X.ponto(u, m.off * 1.1, 0.02)); _o.rotation.set(m.ph, m.roll, 0); _o.scale.set(1, 0.4, 1); } _o.updateMatrix(); X.pedacos.setMatrixAt(k++, _o.matrix); }
    X.pedacos.instanceMatrix.needsUpdate = true; X.pedacos.visible = t > 0.8; };
  X.avalanche(-1, 0.5);
  S.add(E.mergeStatic(st));
  return X;
}

// ---------------- Posto Rainha da Serra, km 110: cobertura, bombas, conveniência com chapa e TV, barricada de pneus, 30 caminhões ----------------
const coroa = (g, x, y, s, cor = '#f5c63a') => { g.fillStyle = cor; g.beginPath(); g.moveTo(x - s, y + s * 0.5); g.lineTo(x - s, y - s * 0.3); g.lineTo(x - s * 0.5, y + s * 0.1); g.lineTo(x, y - s * 0.6); g.lineTo(x + s * 0.5, y + s * 0.1); g.lineTo(x + s, y - s * 0.3); g.lineTo(x + s, y + s * 0.5); g.fill();
  for (const dx of [-1, 0, 1]) { g.beginPath(); g.arc(x + dx * s * (dx ? 1 : 0), y - (dx ? s * 0.38 : s * 0.68), s * 0.12, 0, 7); g.fill(); } };
const fasciaTex = () => uma('fascia', () => { const [c, g] = cv(2048, 160); const gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, '#c8202a'); gr.addColorStop(1, '#8a1018'); g.fillStyle = gr; g.fillRect(0, 0, 2048, 160);
  g.fillStyle = '#f5c63a'; g.fillRect(0, 126, 2048, 14); for (const x of [240, 1808]) coroa(g, x, 70, 46); txt(g, 'POSTO RAINHA DA SERRA', 1024, 72, 104, '#ffffff', { stroke: '#5a0a10', lw: 10 }); return tex(c); });
const precoTex = () => uma('preco', () => { const [c, g] = cv(512, 900); g.fillStyle = '#c8202a'; g.fillRect(0, 0, 512, 900); g.fillStyle = '#f5c63a'; g.fillRect(0, 330, 512, 12); coroa(g, 256, 110, 90); txt(g, 'RAINHA', 256, 230, 96, '#ffffff', { stroke: '#5a0a10', lw: 8 }); txt(g, 'DA SERRA', 256, 300, 64, '#ffffff');
  [['DIESEL S10', '6,19'], ['DIESEL S500', '5,98'], ['GASOLINA', '6,49'], ['ETANOL', '4,39']].forEach(([n, p], i) => { const y = 400 + i * 120; g.fillStyle = '#16161a'; g.fillRect(24, y, 464, 100); txt(g, n, 140, y + 50, 34, '#ffffff', { font: 'Nunito' }); txt(g, p, 380, y + 52, 70, '#ffb020'); }); return tex(c); });
const lojaTex = () => uma('loja', () => { const [c, g] = cv(2048, 200); g.fillStyle = '#f5c63a'; g.fillRect(0, 0, 2048, 200); coroa(g, 130, 100, 60, '#c8202a'); txt(g, 'CONVENIÊNCIA · LANCHONETE · 24H', 1080, 104, 110, '#c8202a'); return tex(c); });
const pisoTex = () => uma('piso', () => { const [c, g] = cv(256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#e8dcc4' : '#d4c4a4'; g.fillRect(x * 64, y * 64, 64, 64); } g.strokeStyle = 'rgba(80,60,40,0.3)'; g.lineWidth = 2; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, 256); g.moveTo(0, k * 64); g.lineTo(256, k * 64); g.stroke(); } return c; });
const bombaTex = (n) => uma('bomba' + n, () => { const [c, g] = cv(256, 384); g.fillStyle = '#f2efe6'; g.fillRect(0, 0, 256, 384); g.fillStyle = '#c8202a'; g.fillRect(0, 0, 256, 60); txt(g, n, 128, 32, 34, '#ffffff');
  g.fillStyle = '#0c1a10'; g.fillRect(28, 84, 200, 120); txt(g, '000,00', 128, 118, 44, '#6aff9a', { font: 'Nunito' }); txt(g, '00,000 L', 128, 172, 34, '#6aff9a', { font: 'Nunito' }); for (let k = 0; k < 12; k++) { g.fillStyle = '#9ba2ad'; g.fillRect(40 + (k % 4) * 46, 230 + Math.floor(k / 4) * 40, 36, 30); } return tex(c); });
const lataTex = () => uma('latas', () => { const [c, g] = cv(512, 256), r = rng(81); g.fillStyle = '#e8e4da'; g.fillRect(0, 0, 512, 256); for (let row = 0; row < 4; row++) for (let k = 0; k < 16; k++) { g.fillStyle = ['#c0392b', '#f5c63a', '#2f6fd0', '#58a845', '#ff8a3d', '#8a4ad0', '#ffffff'][Math.floor(r() * 7)]; g.fillRect(k * 32 + 3, row * 64 + 8, 26, 52); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(k * 32 + 3, row * 64 + 48, 26, 12); }
  for (let row = 0; row < 4; row++) { g.fillStyle = '#9ba2ad'; g.fillRect(0, row * 64 + 60, 512, 4); } return tex(c, false); });
const geladeiraTex = () => uma('geladeira', () => { const [c, g] = cv(512, 512), r = rng(82); g.fillStyle = '#dff2ff'; g.fillRect(0, 0, 512, 512); for (let row = 0; row < 5; row++) for (let k = 0; k < 10; k++) { g.fillStyle = ['#c0392b', '#2f6fd0', '#58a845', '#f5c63a', '#1d1b20', '#ff8a3d'][Math.floor(r() * 6)]; g.fillRect(k * 51 + 8, row * 102 + 20, 32, 72); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(k * 51 + 12, row * 102 + 24, 6, 60); }
  for (let row = 0; row < 5; row++) { g.fillStyle = '#9ba2ad'; g.fillRect(0, row * 102 + 94, 512, 6); } return tex(c); });
export function posto(E) {
  const S = E.set('posto'), st = new THREE.Group(), X = {}, r = rng(666);
  const asf = texM(T.asfalto(71), 60, 4, '#8a8a94'), concM = texM(T.concreto(72, '#a9a59c'), 30, 18), grama = texM(T.grama(73), 300, 300, '#344a2e');
  add(st, box(3000, 0.2, 3000), grama, 0, -0.35, 0, { cast: false }); add(st, box(800, 0.2, 22), asf, 0, -0.1, -14, { cast: false }); add(st, box(800, 0.5, 0.5), toon('#a9a49a'), 0, 0.25, -14);
  for (const z of [-9.4, -18.6]) for (let x = -400; x < 400; x += 9) add(st, box(4, 0.02, 0.13), toon('#e8e4d6'), x, 0.005, z, { cast: false });
  add(st, box(130, 0.2, 76), concM, 0, -0.09, 36, { cast: false });
  // cobertura das bombas (faixa vermelha e coroa), luzes por baixo
  const cob = grp(st, 0, 0, 15); add(cob, box(30, 0.5, 15), toon('#f2efe6'), 0, 5.9, 0); const fx = toon('#ffffff', { map: fasciaTex() }); add(cob, box(30.4, 1.1, 15.4), [toon('#c8202a'), toon('#c8202a'), toon('#f2efe6'), toon('#f2efe6'), fx, fx], 0, 6.5, 0);
  for (const x of [-11, 11]) for (const z of [-4.5, 4.5]) add(cob, box(0.6, 5.7, 0.6), toon('#c8202a'), x, 2.85, z);
  const luzCob = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { add(cob, box(2.2, 0.05, 0.9), glowM('#f4f8ff'), -12.5 + i * 5, 5.62, -4.5 + j * 4.5, { cast: false }); luzCob.push([-12.5 + i * 5, 5.4, 15 - 4.5 + j * 4.5]); }
  X.halosCob = halos(S, luzCob, '#eef4ff', 3.5, 0.45);
  for (const z of [-3.6, 0, 3.6]) { add(cob, box(19, 0.25, 1.2), toon('#d8d4cc'), 0, 0.12, z); for (const x of [-5.5, 5.5]) { const b = grp(cob, x, 0.25, z); add(b, box(0.9, 1.9, 0.6), [toon('#c8202a'), toon('#c8202a'), toon('#c8202a'), toon('#c8202a'), toon('#ffffff', { map: bombaTex(z > 1 ? 'DIESEL S10' : 'GASOLINA') }), toon('#ffffff', { map: bombaTex(z > 1 ? 'DIESEL S500' : 'ETANOL') })], 0, 0.95, 0);
      add(b, box(1.0, 0.3, 0.7), toon('#f5c63a'), 0, 2.05, 0); for (const s of [-1, 1]) { barra(b, toon('#1b1b20'), [s * 0.3, 1.6, 0.32], [s * 0.6, 0.4, 0.7], 0.025, 5); add(b, box(0.08, 0.2, 0.1), toon('#1b1b20'), s * 0.36, 1.25, 0.33); } } }
  // placa alta de preços
  { const g = grp(st, 30, 0, 2.5); for (const dz of [-1.2, 1.2]) add(g, box(0.4, 12, 0.4), toon('#7a7f89'), 0, 6, dz); const pm = new THREE.MeshBasicMaterial({ map: precoTex(), fog: true });
    add(g, box(0.6, 5.2, 3.0), [pm, pm, toon('#c8202a'), toon('#c8202a'), toon('#c8202a'), toon('#c8202a')], 0, 13.2, 0); X.placaPreco = g; }
  // loja de conveniência (oca: vitrine na frente, por dentro tudo)
  const L0 = -16, L1 = 16, Z0 = 30, Z1 = 44, Hh = 4.2, parede = toon('#f2e6c4'), faixaV = toon('#c8202a');
  const loja = grp(st, 0, 0, 0); add(loja, box(L1 - L0, 0.12, Z1 - Z0), texM(pisoTex(), 8, 4), 0, 0.06, (Z0 + Z1) / 2, { cast: false });
  add(loja, box(0.3, Hh, Z1 - Z0), parede, L0, Hh / 2, (Z0 + Z1) / 2); add(loja, box(0.3, Hh, Z1 - Z0), parede, L1, Hh / 2, (Z0 + Z1) / 2); add(loja, box(L1 - L0, Hh, 0.3), parede, 0, Hh / 2, Z1);
  for (const x of [L0 + 0.16, L1 - 0.16]) add(loja, box(0.02, 0.3, Z1 - Z0), faixaV, x + (x < 0 ? 0.01 : -0.01), 1.1, (Z0 + Z1) / 2, { cast: false }); add(loja, box(L1 - L0, 0.3, 0.02), faixaV, 0, 1.1, Z1 - 0.16, { cast: false });
  add(loja, box(L1 - L0 + 0.6, 0.3, Z1 - Z0 + 0.6), toon('#e8e4da'), 0, Hh + 0.15, (Z0 + Z1) / 2); add(loja, box(L1 - L0, 0.04, Z1 - Z0), toon('#f4f2ec'), 0, Hh - 0.02, (Z0 + Z1) / 2, { cast: false });
  add(loja, box(L1 - L0 + 0.6, 1.0, 0.3), toon('#ffffff', { map: lojaTex() }), 0, Hh + 0.5, Z0 - 0.3); add(loja, box(L1 - L0, 0.9, 0.2), parede, 0, 0.45, Z0);
  for (let k = 0; k < 8; k++) { const x = L0 + 2 + k * 4; add(loja, box(0.18, Hh - 0.9, 0.22), toon('#3a3d46'), L0 + k * 4, 0.9 + (Hh - 0.9) / 2, Z0); if (k !== 4) ndskip(add(loja, box(3.8, Hh - 0.95, 0.03), vidroT(), x, 0.9 + (Hh - 0.9) / 2, Z0, { cast: false })); }
  add(loja, box(0.18, Hh - 0.9, 0.22), toon('#3a3d46'), L1, 0.9 + (Hh - 0.9) / 2, Z0);
  const tubos = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { add(loja, box(2.2, 0.06, 0.2), glowM('#fbfff4'), -12 + i * 8, Hh - 0.08, Z0 + 2.5 + j * 4.5, { cast: false }); tubos.push([-12 + i * 8, Hh - 0.2, Z0 + 2.5 + j * 4.5]); }
  X.halosLoja = halos(S, tubos, '#fbfff4', 2.2, 0.3);
  // balcão + caixa + garrafas térmicas; chapa com tapiocas e coifa; prateleiras; geladeira; freezer; mesas
  const inox = toon('#c9ced6'), mad = toon('#8a5a36'); add(loja, box(12, 1.05, 0.8), mad, -8, 0.52, 39.6); add(loja, box(12.2, 0.06, 0.95), toon('#e8e4da'), -8, 1.08, 39.6);
  add(loja, box(0.5, 0.35, 0.4), toon('#2b2b33'), -3.2, 1.28, 39.5); for (const [x, cor] of [[-11.5, '#c0392b'], [-11.0, '#2f6fd0'], [-10.5, '#c0392b']]) { add(loja, cyl(0.1, 0.1, 0.38, 14), toon(cor), x, 1.3, 39.5); add(loja, cyl(0.06, 0.06, 0.08, 10), toon('#1b1b20'), x, 1.53, 39.5); }
  for (let k = 0; k < 14; k++) add(loja, cyl(0.04, 0.03, 0.09, 10), toon('#f6f4ee'), -9.6 + (k % 7) * 0.12, 1.16 + Math.floor(k / 7) * 0.09, 39.3 + Math.floor(k / 7) * 0.02);
  const chapa = grp(loja, -9.5, 0, 42.6); add(chapa, box(2.2, 0.9, 0.9), inox, 0, 0.45, 0); add(chapa, box(1.8, 0.06, 0.7), toon('#1b1b20'), 0, 0.93, 0); add(chapa, box(2.4, 0.7, 1.2), inox, 0, 2.8, 0.1); add(chapa, box(0.5, 1.2, 0.5), inox, 0, 3.6, 0.3);
  X.tapiocas = []; for (let k = 0; k < 4; k++) { const tp = add(chapa, cyl(0.17, 0.17, 0.015, 18), toon('#f8f2e2'), -0.6 + k * 0.4, 0.97, -0.05, { cast: false }); tp.userData.dyn = true; X.tapiocas.push(tp); }
  add(chapa, cyl(0.22, 0.18, 0.2, 16), toon('#f2efe6'), 1.3, 1.18, 0); add(chapa, cyl(0.2, 0.2, 0.02, 16), toon('#ececec'), 1.3, 1.29, 0); X.chapa = chapa;
  for (let k = 0; k < 4; k++) { const z = 33 + (k % 2) * 3.2, x = 3.5 + Math.floor(k / 2) * 5.5; add(loja, box(4.2, 1.7, 0.9), toon('#ffffff', { map: lataTex() }), x, 0.85, z); add(loja, box(4.3, 0.06, 1.0), toon('#9ba2ad'), x, 1.72, z); }
  { const gm = new THREE.MeshBasicMaterial({ map: geladeiraTex(), fog: true }); add(loja, box(6, 2.4, 0.8), [toon('#e8e4da'), toon('#e8e4da'), toon('#e8e4da'), toon('#e8e4da'), toon('#e8e4da'), gm], 6, 1.2, 43.4); }
  const frz = grp(loja, 13.6, 0, 41.5); add(frz, box(2.0, 0.9, 1.0), toon('#f4f2ec'), 0, 0.45, 0); add(frz, box(2.0, 0.04, 1.0), vidroT(), 0, 0.92, 0, { cast: false }); add(frz, box(1.9, 0.3, 0.02), toon('#ffffff', { map: placaTex('SORVETES', { w: 512, h: 96, bg: '#2f6fd0', fg: '#ffffff', borda: null }) }), 0, 0.6, -0.51, { cast: false }); X.freezer = frz;
  X.mesas = []; for (let k = 0; k < 4; k++) { const x = -12 + (k % 2) * 5, z = 32.4 + Math.floor(k / 2) * 3.4; const m = grp(loja, x, 0, z); add(m, box(1.6, 0.05, 0.9), toon('#e8e4da'), 0, 0.76, 0); add(m, cyl(0.06, 0.06, 0.74, 8), toon('#9ba2ad'), 0, 0.37, 0);
    for (const s of [-1, 1]) { const ch = grp(m, 0, 0, s * 0.75); add(ch, box(0.45, 0.05, 0.45), toon('#c8202a'), 0, 0.46, 0); add(ch, box(0.45, 0.5, 0.05), toon('#c8202a'), 0, 0.72, s * 0.22); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) add(ch, cyl(0.015, 0.015, 0.45, 5), toon('#9ba2ad'), a, 0.22, b); }
    for (let c = 0; c < 3; c++) add(m, cyl(0.04, 0.03, 0.09, 10), toon('#f6f4ee'), -0.5 + c * 0.5, 0.83, (c % 2 - 0.5) * 0.3); X.mesas.push([x, z]); }
  // jaleco da Helena na cadeira, com 3 tubinhos vazios no bolso
  { const [x, z] = X.mesas[0]; const j = grp(loja, x + 0.2, 0, z - 0.95); add(j, box(0.5, 0.75, 0.06), toon('#f6f6f2'), 0, 0.85, 0).rotation.x = 0.1; for (const s of [-1, 1]) add(j, box(0.12, 0.55, 0.06), toon('#ecece6'), s * 0.3, 0.75, 0.02);
    add(j, box(0.16, 0.12, 0.02), toon('#e2e2dc'), 0.12, 0.92, -0.04); for (let k = 0; k < 3; k++) { const t = add(j, cyl(0.012, 0.012, 0.1, 8), toon('#dff2ff'), 0.07 + k * 0.045, 0.99, -0.05); add(j, cyl(0.014, 0.014, 0.02, 8), toon(['#c0392b', '#7a3ad0', '#f5c63a'][k]), 0.07 + k * 0.045, 1.05, -0.05); } X.jaleco = j; }
  // TV na parede (tela viva)
  const [tc, tg] = cv(1024, 576); const tvTex = new THREE.CanvasTexture(tc); tvTex.colorSpace = THREE.SRGBColorSpace; X.tv = { c: tc, g: tg, tex: tvTex };
  { const g = grp(loja, L0 + 0.2, 0, 34.5); add(g, box(0.12, 1.0, 1.7), toon('#16161a'), 0, 2.75, 0); const m = add(g, new THREE.PlaneGeometry(1.56, 0.88), new THREE.MeshBasicMaterial({ map: tvTex, fog: false }), 0.065, 2.75, 0, { cast: false }); m.rotation.y = PI / 2; m.userData.dyn = true; S.add(m); m.position.set(L0 + 0.27, 2.75, 34.5); X.tvMesh = m; }
  // barricada de pneus + portão de pneus que corre; gerador; caminhões estacionados
  const pneus = []; const pilha = (x, z, n) => { for (let k = 0; k < n; k++) pneus.push([x + (r() - 0.5) * 0.08, 0.17 + k * 0.32, z + (r() - 0.5) * 0.08, r() * 0.2]); };
  for (let x = -60; x <= 60; x += 1.25) if (Math.abs(x) > 6.5) pilha(x, 2 + (r() - 0.5) * 0.3, 3 + Math.floor(r() * 3)); for (let z = 2; z < 70; z += 1.25) for (const x of [-62, 62]) pilha(x, z, 3 + Math.floor(r() * 2));
  const pneuGeo = new THREE.TorusGeometry(0.42, 0.17, 8, 16); pneuGeo.rotateX(PI / 2); const pneuM = toon('#1d1d22');
  { const im = new THREE.InstancedMesh(pneuGeo, pneuM, pneus.length), o = new THREE.Object3D(); pneus.forEach(([x, y, z, a], i) => { o.position.set(x, y, z); o.rotation.set(a * 0.3, a * 9, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.userData.dyn = true; S.add(im); }
  const portao = grp(S, 0, 0, 2.2); dyn(portao); add(portao, box(12.6, 0.3, 1.6), toon('#6a4a32'), 0, 0.3, 0); for (let x = -5.6; x <= 5.6; x += 1.25) for (let k = 0; k < 4; k++) { const p = add(portao, pneuGeo, pneuM, x, 0.62 + k * 0.32, 0); p.rotation.y = k; }
  add(portao, box(12.6, 0.1, 0.1), toon('#c9a050'), 0, 2.0, 0.8); X.portao = (k) => { portao.position.x = -k * 12.5; };
  { const g = grp(st, 20, 0, 26); add(g, box(2.4, 1.6, 1.2), toon('#f5c63a'), 0, 0.8, 0); add(g, cyl(0.07, 0.07, 1.2, 8), toon('#3a3d46'), 0.8, 2.0, 0.3); placa(g, 'GERADOR', 1.6, 0.4, { bg: '#16161a', fg: '#f5c63a' }, 0, 1.2, 0.61, 0); fio(st, [20, 1.6, 26], [11, 5.6, 21], 1.2, '#16161a', 0.03); }
  X.gerador = [20, 1.6, 26];
  const visores = ['REI DA ESTRADA', 'FILHO DE DEUS', 'SÓ VOU', 'ESTRADEIRO', 'PAPA-LÉGUAS', 'MÃE RAINHA', 'GUERREIRO', 'SERTANEJO', 'BOIADEIRO', 'TOURO'];
  const baus = [['TRANSPORTES SÃO JORGE', 'RIO · SP · MG'], ['FRIGORÍFICO DA SERRA', 'CARNES SELECIONADAS'], ['MUDANÇAS IRMÃOS ROCHA', 'CONFIANÇA DESDE 1988'], ['BEBIDAS DO VALE', 'GELADA NA HORA'], ['GRANJA BOA VISTA', 'OVOS · FRANGOS']];
  const coresCam = ['#c0392b', '#2f6fd0', '#f2efe6', '#58a845', '#f5c63a', '#2b2f3d', '#ff8a3d', '#7a3ad0', '#8a8f99', '#1f6f4a'];
  X.caminhoes = []; for (let k = 0; k < 10; k++) { const lado = k < 6, x = lado ? -42 + k * 14 + (k > 2 ? 12 : 0) : (k % 2 ? -36 : 36), z = lado ? 50 : 18 + (k - 6) * 5, ry = lado ? PI / 2 : (x < 0 ? -0.15 : PI + 0.15);
    const t = grp(st, x, 0, z, ry); V3.cabineFrontal(t, { cor: coresCam[k], visor: visores[k], visorBg: '#1b1b22', porta: null, lameiroTxt: ['SÓ DEUS', 'FÉ', 'PAZ'][k % 3], emblema: ['★', '♦', '✚'][k % 3] });
    const [a, b] = baus[k % 5]; const c = V3.carreta(t, { L: 12, tipo: 'bau', tex: TX.bau(a, b, ['#e3302a', '#1f4f9a', '#2b2f3d', '#1f6f4a', '#7a3ad0'][k % 5]), seed: 20 + k }); c.position.x = -0.75; X.caminhoes.push([x, z, ry]); }
  // postes do pátio
  for (const [x, z] of [[-40, 25], [40, 25], [-30, 52], [30, 52]]) { const p = poste(st, x, z, 9, 0); }
  X.halosPatio = halos(S, [[-38.55, 8.7, 25], [41.45, 8.7, 25], [-28.55, 8.7, 52], [31.45, 8.7, 52]], '#ffe7a0', 4, 0.6);
  X.portao(0);
  S.add(E.mergeStatic(st));
  return X;
}

// ---------------- escritório do Coach Valdo (Resende): LED roxo, letreiro dourado, parede de telas, ring light ----------------
const valdoTex = () => uma('valdoLetras', () => { const [c, g] = cv(1024, 300); g.clearRect(0, 0, 1024, 300); const gr = g.createLinearGradient(0, 40, 0, 260); gr.addColorStop(0, '#fff3b0'); gr.addColorStop(0.45, '#f5c63a'); gr.addColorStop(0.55, '#c9902a'); gr.addColorStop(1, '#ffe27a');
  g.font = '230px Lilita, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#f5c63a'; g.shadowBlur = 40; g.fillStyle = gr; g.fillText('VALDO', 512, 160); g.shadowBlur = 0; g.lineWidth = 4; g.strokeStyle = '#7a5a14'; g.strokeText('VALDO', 512, 160); return tex(c); });
const posterTex = (l1, l2) => uma('poster' + l1, () => { const [c, g] = cv(512, 720); const gr = g.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, '#2a0a4a'); gr.addColorStop(1, '#0a0412'); g.fillStyle = gr; g.fillRect(0, 0, 512, 720);
  g.strokeStyle = '#f5c63a'; g.lineWidth = 12; g.strokeRect(10, 10, 492, 700); txt(g, l1, 256, 120, 64, '#f5c63a'); txt(g, l2, 256, 200, 40, '#ffffff', { font: 'Nunito' }); g.fillStyle = '#b04aff'; g.beginPath(); g.arc(256, 450, 150, 0, 7); g.fill(); txt(g, 'V', 256, 460, 220, '#f5c63a'); return tex(c); });
export function valdo(E) {
  const S = E.set('valdo'), st = new THREE.Group(), X = {};
  const parede = toon('#1d1628'), chao = toon('#120e18'), roxo = glowM('#b04aff'), ouro = toon('#e8b23a');
  add(st, box(12, 0.1, 10), chao, 0, -0.05, 0, { cast: false }); add(st, new THREE.CircleGeometry(2.6, 40), toon('#3a1a5a'), 0, 0.01, 1.0, { cast: false }).rotation.x = -PI / 2;
  add(st, box(12, 3.6, 0.2), parede, 0, 1.8, -4.1); add(st, box(0.2, 3.6, 10), parede, -6, 1.8, 0); add(st, box(0.2, 3.6, 10), parede, 6, 1.8, 0); add(st, box(12, 3.6, 0.2), parede, 0, 1.8, 5); add(st, box(12, 0.1, 10), toon('#14101c'), 0, 3.6, 0, { cast: false });
  for (const [a, b] of [[[-5.85, 3.5, -3.95], [5.85, 3.5, -3.95]], [[-5.85, 3.5, -3.95], [-5.85, 3.5, 4.85]], [[5.85, 3.5, -3.95], [5.85, 3.5, 4.85]], [[-5.85, 0.08, -3.95], [5.85, 0.08, -3.95]]]) barra(st, roxo, a, b, 0.025, 6);
  for (const x of [-5.8, 5.8]) for (let k = 0; k < 5; k++) add(st, box(0.04, 3.2, 0.05), roxo, x, 1.8, -3 + k * 1.9, { cast: false });
  // parede de telas 3x3 (as 8 de fora com a live parada; a do meio é a que dá zoom)
  const [c0, g0] = cv(1024, 576), [c1, g1] = cv(1024, 576); const t0 = new THREE.CanvasTexture(c0), t1 = new THREE.CanvasTexture(c1); t0.colorSpace = t1.colorSpace = THREE.SRGBColorSpace;
  X.telas = { c0, g0, t0, c1, g1, t1 }; X.telaMeshes = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = -1.7 + i * 1.7, y = 0.95 + j * 1.0; add(st, box(1.62, 0.95, 0.08), toon('#0a0a0e'), x, y, -3.95);
    const m = add(S, new THREE.PlaneGeometry(1.52, 0.86), new THREE.MeshBasicMaterial({ map: i === 1 && j === 1 ? t1 : t0, fog: false }), x, y, -3.905, { cast: false }); m.userData.dyn = true; X.telaMeshes.push(m); }
  barra(st, roxo, [-2.6, 0.42, -3.88], [2.6, 0.42, -3.88], 0.02, 6); barra(st, roxo, [-2.6, 3.48, -3.88], [2.6, 3.48, -3.88], 0.02, 6);
  // letreiro VALDO dourado (parede esquerda) + quadros
  const lt = add(st, new THREE.PlaneGeometry(3.4, 1.0), new THREE.MeshBasicMaterial({ map: valdoTex(), transparent: true, alphaTest: 0.05, fog: false }), -5.88, 2.5, 0.4, { cast: false }); lt.rotation.y = PI / 2;
  for (const [z, a, b] of [[-2.4, 'MINDSET', 'MILIONÁRIO'], [3.0, 'SEJA O', 'PRODUTO']]) { const q = add(st, box(0.05, 1.4, 1.0), [toon('#ffffff', { map: posterTex(a, b) }), toon('#c9a050'), toon('#c9a050'), toon('#c9a050'), toon('#c9a050'), toon('#c9a050')], -5.86, 1.9, z); }
  // prateleira de troféus (parede direita)
  add(st, box(0.35, 0.05, 3.2), toon('#2a2030'), 5.8, 1.3, 1.5); add(st, box(0.35, 0.05, 3.2), toon('#2a2030'), 5.8, 2.1, 1.5);
  for (let k = 0; k < 5; k++) for (const y of [1.33, 2.13]) { const tr = grp(st, 5.75, y, 0.3 + k * 0.6); add(tr, cyl(0.06, 0.08, 0.05, 10), ouro, 0, 0.03, 0); add(tr, cyl(0.02, 0.02, 0.14, 6), ouro, 0, 0.12, 0); add(tr, cyl(0.1, 0.04, 0.16, 12), ouro, 0, 0.27, 0); }
  // mesa de vidro com pés dourados, notebook, celular; cadeira de couro alta; ring light
  add(st, box(2.2, 0.04, 0.9), vidroT(), 0, 0.78, -0.4, { cast: false }); for (const [x, z] of [[-1.0, -0.8], [1.0, -0.8], [-1.0, 0.0], [1.0, 0.0]]) add(st, cyl(0.025, 0.025, 0.76, 8), ouro, x, 0.38, z);
  const nb = grp(st, -0.4, 0.8, -0.5); add(nb, box(0.5, 0.02, 0.34), toon('#c9ced6'), 0, 0.01, 0); const tl = add(nb, box(0.5, 0.32, 0.015), toon('#c9ced6'), 0, 0.17, -0.17); tl.rotation.x = -0.25;
  add(st, box(0.08, 0.01, 0.15), toon('#16161a'), 0.5, 0.805, -0.3);
  const cad = grp(S, 0, 0, 0.9); dyn(cad); const couro = toon('#ffffff', { map: capitone('#3a1458') });
  add(cad, rbox(0.62, 0.14, 0.6, 0.06), couro, 0, 0.55, 0); const enc = grp(cad, 0, 0.6, 0.28); enc.rotation.x = 0.12; add(enc, rbox(0.66, 1.15, 0.16, 0.08), couro, 0, 0.6, 0); add(enc, rbox(0.4, 0.22, 0.14, 0.06), couro, 0, 1.25, 0.02);
  for (const s of [-1, 1]) { add(cad, rbox(0.08, 0.06, 0.5, 0.03), toon('#1b1b20'), s * 0.34, 0.78, 0); add(cad, box(0.04, 0.2, 0.04), toon('#1b1b20'), s * 0.34, 0.67, 0.1); }
  add(cad, cyl(0.04, 0.04, 0.36, 8), ouro, 0, 0.32, 0); for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; barra(cad, ouro, [0, 0.12, 0], [Math.cos(a) * 0.32, 0.06, Math.sin(a) * 0.32], 0.025, 5); add(cad, sph(0.04, 8, 6), toon('#1b1b20'), Math.cos(a) * 0.32, 0.04, Math.sin(a) * 0.32); }
  X.cadeira = cad;
  const rl = grp(st, 1.9, 0, 0.2); add(rl, cyl(0.02, 0.02, 1.5, 6), toon('#1b1b20'), 0, 0.75, 0); for (let k = 0; k < 3; k++) { const a = k / 3 * PI * 2; barra(rl, toon('#1b1b20'), [0, 0.3, 0], [Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4], 0.012, 4); }
  const anel = add(rl, new THREE.TorusGeometry(0.42, 0.04, 10, 40), glowM('#fbf6ff'), 0, 1.65, 0, { cast: false }); anel.rotation.y = -0.9; X.ringHalo = halos(S, [[1.9, 1.85, 0.2]], '#fbf6ff', 1.2, 0.25);
  // planta, abajur roxo
  { const p = grp(st, -4.6, 0, 3.6); add(p, cyl(0.25, 0.2, 0.5, 12), toon('#1b1b20'), 0, 0.25, 0); for (let k = 0; k < 9; k++) { const f = add(p, new THREE.ConeGeometry(0.12, 1.0, 5), toon('#2f6a3a'), Math.cos(k) * 0.15, 0.9, Math.sin(k) * 0.15); f.rotation.set(Math.sin(k * 2) * 0.5, 0, Math.cos(k * 3) * 0.5); } }
  S.add(E.mergeStatic(st));
  return X;
}
