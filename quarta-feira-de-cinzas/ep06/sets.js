// Cenários 3D do Ep. 6 "Aparecida".
// 'santuario': o Santuário Nacional transformado em abrigo. Tem a Basílica de tijolo (planta em cruz, tambor com janelas, cúpula,
// lanterna e cruz), a torre com os sinos, a esplanada com milhares de barracas e gente, o muro de ônibus de romaria, a Passarela
// da Fé (passarela elevada em arcos) e, ao longe, a Basílica Velha no morro. Lá dentro ficam a barraca da enfermaria, a Sala das
// Promessas (velas e fotos) e o escritório da Irmã Socorro, este numa salinha à parte.
// 'dutra6': a Dutra no Vale do Paraíba (nascer do sol / meio-dia), com eucaliptos, morros, placas, o comboio VIP de SUVs pretos e
// o helicóptero do Valdo (por fora e a cabine por dentro).
import * as THREE from 'three';
import * as L3 from '/engine3d/lib3d.js';
import * as V3 from '/engine3d/lib3d_v3.js';
import { barra, halos, fotoTex } from '/ep03/sets.js';
export { saudade, halos } from '/ep03/sets.js';
const { add, box, cyl, sph, toon, glowM, texM, arvore, T, P } = L3;
const { grp, dyn, M, perfil } = V3;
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
const placaTx = (l1, l2, bg, fg, w = 1024, h = 256) => uma('pl6' + l1 + (l2 || '') + bg, () => { const [c, g] = cv(w, h); g.fillStyle = bg; rr(g, 6, 6, w - 12, h - 12, 26); g.fill(); g.lineWidth = 10; g.strokeStyle = fg; g.stroke();
  txt(g, l1, w / 2, l2 ? h * 0.38 : h / 2, ajusta(g, l1, w - 80, Math.floor(h * (l2 ? 0.42 : 0.6))), fg); if (l2) txt(g, l2, w / 2, h * 0.75, ajusta(g, l2, w - 80, Math.floor(h * 0.2), 'Nunito'), fg, { font: 'Nunito', peso: '900' }); return tex(c); });

// ---------------- texturas ----------------
const tijolos = (g, w, h, r, esc = 1) => { g.fillStyle = '#e6d2bc'; g.fillRect(0, 0, w, h); const bh = 16 * esc, bw = 44 * esc;
  for (let y = 0; y < h / bh; y++) for (let x = -1; x < w / bw + 1; x++) { const ox = (y % 2) * bw / 2; const l = 40 + r() * 10, s = 55 + r() * 15, hh = 12 + r() * 8; g.fillStyle = `hsl(${hh},${s}%,${l}%)`; g.fillRect(x * bw + ox + 1.5, y * bh + 1.5, bw - 3, bh - 3);
    if (r() < 0.08) { g.fillStyle = 'rgba(40,20,10,0.25)'; g.fillRect(x * bw + ox + 1.5, y * bh + 1.5, bw - 3, bh - 3); } } };
const tijoloTex = () => uma('tij6', () => { const [c, g] = cv(512, 256); tijolos(g, 512, 256, rng(61)); return c; });
// fachada: tijolo + faixas de pedra clara + uma janela em arco por vão (512 x 1024 = 11 m x 22 m)
const fachadaTex = () => uma('fach6', () => { const [c, g] = cv(512, 1024); const r = rng(62); tijolos(g, 512, 1024, r);
  const pedra = '#efe6d4'; g.fillStyle = pedra; for (const y of [70, 420, 560, 990]) g.fillRect(0, y, 512, y === 990 ? 34 : 22);
  const jan = (x, y, w, h) => { g.fillStyle = pedra; g.beginPath(); g.moveTo(x - 14, y + h); g.lineTo(x - 14, y); g.arc(x + w / 2, y, w / 2 + 14, PI, 0); g.lineTo(x + w + 14, y + h); g.fill();
    const gr = g.createLinearGradient(0, y - w / 2, 0, y + h); gr.addColorStop(0, '#9fc0d8'); gr.addColorStop(0.5, '#3a5a7a'); gr.addColorStop(1, '#1e2c3e'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y); g.arc(x + w / 2, y, w / 2, PI, 0); g.lineTo(x + w, y + h); g.fill();
    g.strokeStyle = 'rgba(230,220,200,0.8)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + w / 2, y - w / 2); g.lineTo(x + w / 2, y + h); for (let k = 1; k < 5; k++) { g.moveTo(x, y + k * h / 5); g.lineTo(x + w, y + k * h / 5); } g.stroke(); };
  jan(186, 170, 140, 230); jan(206, 650, 100, 300); return c; });
const tamborTex = () => uma('tamb6', () => { const [c, g] = cv(512, 256); tijolos(g, 512, 256, rng(63)); g.fillStyle = '#efe6d4'; g.fillRect(0, 0, 512, 14); g.fillRect(0, 238, 512, 18);
  for (let k = 0; k < 2; k++) { const x = 70 + k * 256, w = 116, y = 90, h = 130; g.fillStyle = '#efe6d4'; g.beginPath(); g.moveTo(x - 10, y + h); g.lineTo(x - 10, y); g.arc(x + w / 2, y, w / 2 + 10, PI, 0); g.lineTo(x + w + 10, y + h); g.fill();
    g.fillStyle = '#2a3e56'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y); g.arc(x + w / 2, y, w / 2, PI, 0); g.lineTo(x + w, y + h); g.fill(); } return c; });
const cupulaTex = () => uma('cup6', () => { const [c, g] = cv(512, 256); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#9fb4bc'); gr.addColorStop(1, '#5f7884'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 16; k++) { g.fillStyle = 'rgba(240,236,226,0.9)'; g.fillRect(k * 32, 0, 5, 256); g.fillStyle = 'rgba(30,44,56,0.25)'; g.fillRect(k * 32 + 5, 0, 10, 256); } return c; });
const rosaTex = () => uma('rosa6', () => { const [c, g] = cv(256, 256); g.fillStyle = '#efe6d4'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); const cols = ['#2a6fd0', '#e8303a', '#f5c63a', '#58a845'];
  for (let k = 0; k < 16; k++) { const a = k / 16 * PI * 2; g.fillStyle = cols[k % 4]; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 112, a + 0.03, a + PI / 8 - 0.03); g.fill(); }
  g.fillStyle = '#efe6d4'; g.beginPath(); g.arc(128, 128, 40, 0, 7); g.fill(); g.fillStyle = '#2a4a8a'; g.beginPath(); g.arc(128, 128, 30, 0, 7); g.fill(); g.strokeStyle = '#efe6d4'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 76, 0, 7); g.stroke(); return tex(c); });
const portalTex = () => uma('portal6', () => { const [c, g] = cv(512, 768); g.clearRect(0, 0, 512, 768); g.fillStyle = '#efe6d4'; g.beginPath(); g.moveTo(0, 768); g.lineTo(0, 256); g.arc(256, 256, 256, PI, 0); g.lineTo(512, 768); g.fill();
  const gr = g.createLinearGradient(0, 40, 0, 768); gr.addColorStop(0, '#3a2a22'); gr.addColorStop(1, '#1a120e'); g.fillStyle = gr; g.beginPath(); g.moveTo(40, 768); g.lineTo(40, 256); g.arc(256, 256, 216, PI, 0); g.lineTo(472, 768); g.fill();
  g.fillStyle = '#6a4a2a'; g.fillRect(70, 360, 180, 408); g.fillRect(262, 360, 180, 408); g.strokeStyle = '#3a2614'; g.lineWidth = 6; for (const x of [70, 262]) for (let k = 0; k < 4; k++) g.strokeRect(x + 16, 380 + k * 96, 148, 80);
  g.fillStyle = '#f2c14e'; g.fillRect(250, 360, 12, 408); return tex(c); });
const relogioTex = () => uma('relog6', () => { const [c, g] = cv(256, 256); g.fillStyle = '#f7f2e6'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#2a2420'; g.stroke();
  for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; g.fillStyle = '#2a2420'; g.fillRect(128 + Math.cos(a) * 96 - 5, 128 + Math.sin(a) * 96 - 5, 10, 10); }
  g.lineCap = 'round'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 62); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(186, 150); g.stroke(); return tex(c); });
const lonaTex = (cor, cor2) => uma('lona' + cor + cor2, () => { const [c, g] = cv(128, 128); g.fillStyle = cor; g.fillRect(0, 0, 128, 128); if (cor2) { g.fillStyle = cor2; for (let k = 0; k < 4; k++) g.fillRect(k * 32, 0, 16, 128); } return P.tex(c); });
const fotosTex = () => uma('fotos6', () => { const [c, g] = cv(1024, 512); const r = rng(66); g.fillStyle = '#efe4cc'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 230; i++) { const x = r() * 1024, y = r() * 512, w = 34 + r() * 30, h = w * (1.1 + r() * 0.3); g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.5); g.fillStyle = '#fbf8f0'; g.fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle = `hsl(${r() * 360},${20 + r() * 30}%,${45 + r() * 25}%)`; g.fillRect(-w / 2 + 3, -h / 2 + 3, w - 6, w - 6); g.fillStyle = `hsl(${20 + r() * 20},40%,${50 + r() * 25}%)`; g.beginPath(); g.arc(0, -h / 2 + 3 + (w - 6) * 0.45, w * 0.18, 0, 7); g.fill(); g.fillRect(-w * 0.22, -h / 2 + 3 + (w - 6) * 0.62, w * 0.44, w * 0.3); g.restore(); }
  for (let i = 0; i < 40; i++) { g.save(); g.translate(r() * 1024, r() * 512); g.rotate((r() - 0.5) * 0.4); g.fillStyle = ['#d9a8a0', '#f4f0e6', '#cfd8e8'][i % 3]; g.fillRect(-22, -30, 44, 60); g.strokeStyle = '#8a6a5a'; g.lineWidth = 2;
    for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(-16, -20 + k * 10); g.lineTo(16, -20 + k * 10); g.stroke(); } g.restore(); } return c; });
const promessasTex = () => uma('promTx', () => { const [c, g] = cv(1024, 180); g.fillStyle = '#2f5f9e'; rr(g, 4, 4, 1016, 172, 20); g.fill(); g.lineWidth = 8; g.strokeStyle = '#f2c14e'; g.stroke(); txt(g, 'SALA DAS PROMESSAS', 512, 92, 100, '#ffffff', { stroke: '#1a2a4a', lw: 8 }); return tex(c); });
const onibusTx = (l1, cor, faixa, seed) => uma('bus6' + l1 + seed, () => { const [c, g] = cv(1024, 256); const r = rng(seed); g.fillStyle = cor; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = faixa; g.beginPath(); g.moveTo(0, 190); g.bezierCurveTo(300, 120, 600, 250, 1024, 150); g.lineTo(1024, 200); g.bezierCurveTo(600, 290, 300, 170, 0, 236); g.fill();
  const gr = g.createLinearGradient(0, 22, 0, 112); gr.addColorStop(0, '#5a7896'); gr.addColorStop(1, '#1f3248'); g.fillStyle = gr; g.fillRect(20, 22, 984, 90); g.fillStyle = 'rgba(255,255,255,0.15)'; for (let x = 60; x < 1000; x += 150) { g.beginPath(); g.moveTo(x, 22); g.lineTo(x + 30, 22); g.lineTo(x - 10, 112); g.lineTo(x - 40, 112); g.fill(); }
  g.fillStyle = cor; for (let x = 140; x < 1000; x += 120) g.fillRect(x, 22, 8, 90);
  txt(g, l1, 512, 150, ajusta(g, l1, 860, 52), '#ffffff', { stroke: 'rgba(0,0,0,0.5)', lw: 8 }); if (r() < 0.5) { g.fillStyle = 'rgba(70,50,40,0.25)'; g.fillRect(0, 228, 1024, 28); } return tex(c); });
const ceuJanTex = () => uma('ceuJan6', () => { const [c, g] = cv(512, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#7ab4e8'); gr.addColorStop(0.6, '#cfe6f4'); gr.addColorStop(1, '#f4ead4'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  // a Basílica vista da janela do escritório (cúpula + torre)
  g.fillStyle = '#b5553a'; g.fillRect(90, 300, 330, 212); g.fillStyle = '#9fb4bc'; g.beginPath(); g.ellipse(255, 300, 92, 100, 0, PI, 0); g.fill(); g.fillStyle = '#b5553a'; g.fillRect(150, 280, 210, 30);
  g.fillStyle = '#efe6d4'; g.fillRect(246, 170, 18, 40); g.fillRect(238, 186, 34, 6); g.fillStyle = '#b5553a'; g.fillRect(410, 150, 52, 362); g.fillStyle = '#5a5f66'; g.beginPath(); g.moveTo(400, 150); g.lineTo(472, 150); g.lineTo(436, 80); g.fill();
  for (let k = 0; k < 6; k++) { g.fillStyle = '#2a3e56'; g.fillRect(120 + k * 50, 360, 22, 50); } g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, 0, 512, 512); return tex(c); });
const nsTex = () => uma('nsTx', () => { const [c, g] = cv(256, 384); g.clearRect(0, 0, 256, 384); // imagem de Nossa Senhora (manto azul, coroa dourada)
  g.fillStyle = '#2a4aa8'; g.beginPath(); g.moveTo(128, 70); g.quadraticCurveTo(40, 160, 50, 370); g.lineTo(206, 370); g.quadraticCurveTo(216, 160, 128, 70); g.fill(); g.strokeStyle = '#f2c14e'; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#5a3a2a'; g.beginPath(); g.ellipse(128, 104, 24, 30, 0, 0, 7); g.fill(); g.fillStyle = '#f2c14e'; g.beginPath(); g.moveTo(96, 80); g.lineTo(104, 46); g.lineTo(116, 66); g.lineTo(128, 36); g.lineTo(140, 66); g.lineTo(152, 46); g.lineTo(160, 80); g.fill();
  g.fillStyle = '#efe6d4'; g.beginPath(); g.moveTo(108, 150); g.lineTo(148, 150); g.lineTo(140, 230); g.lineTo(116, 230); g.fill(); return tex(c); });
const nuvemTex = () => uma('nuvem6', () => { const [c, g] = cv(256, 256); const gr = g.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return tex(c); });
const arcoTex = () => uma('arco6', () => { const [c, g] = cv(64, 256); const cols = ['#ff3a3a', '#ff9a2a', '#ffe83a', '#4ad04a', '#3a9aff', '#5a4aff', '#a84aff']; g.clearRect(0, 0, 64, 256);
  for (let i = 0; i < 7; i++) { g.fillStyle = cols[i]; g.fillRect(0, 40 + i * 25, 64, 26); } const gx = g.createLinearGradient(0, 0, 0, 256); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.2, 'rgba(0,0,0,0)'); gx.addColorStop(0.8, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, 64, 256); return tex(c); });
const verdePlaca = (l1, l2) => placaTx(l1, l2, '#1f7a3a', '#ffffff', 1024, 400);
const outdoorTx = () => uma('outd6', () => { const [c, g] = cv(1024, 384); const gr = g.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, '#4a1a7a'); gr.addColorStop(1, '#6b2fa8'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 384);
  txt(g, 'ZONA SEGURA VIP', 560, 130, 104, '#f2c14e', { stroke: '#1d0a2e', lw: 10 }); txt(g, 'COACH VALDO · VAGAS LIMITADAS · PIX', 560, 250, 44, '#ffffff', { font: 'Nunito', peso: '900' }); g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(140, 192, 110, 0, 7); g.fill();
  txt(g, 'V', 140, 196, 150, '#4a1a7a'); return tex(c); });

// ---------------- peças ----------------
const sinoGeo = () => uma('sinoGeo', () => new THREE.LatheGeometry([[0, 0.02], [0.55, 0], [0.62, 0.08], [0.5, 0.3], [0.38, 0.7], [0.32, 1.0], [0.24, 1.12], [0, 1.15]].map(([a, b]) => new THREE.Vector2(a, b)), 18));
const gazebo = (p, x, z, s, cor, cor2, ry = 0) => { const g = grp(p, x, 0, z, ry); const m = toon('#ffffff', { map: lonaTex(cor, cor2) }); const h = 2.3 * s, w = 3 * s;
  for (const a of [-1, 1]) for (const b of [-1, 1]) add(g, cyl(0.04, 0.04, h, 5), M.aco, a * w / 2, h / 2, b * w / 2, NC);
  const tp = add(g, new THREE.ConeGeometry(w * 0.72, 0.9 * s, 4), m, 0, h + 0.45 * s, 0); tp.rotation.y = PI / 4; add(g, box(w + 0.1, 0.25, w + 0.1), m, 0, h - 0.1, 0, NC); return g; };
const iglu = (p, x, z, s, cor, ry = 0) => { const g = grp(p, x, 0, z, ry); const m = add(g, sph(1.1 * s, 10, 6, 0, PI * 2, 0, PI / 2), toon(cor), 0, 0, 0); m.scale.set(1.2, 0.85, 0.9); add(g, new THREE.CircleGeometry(0.4 * s, 10, 0, PI), toon('#2a2a30'), 0, 0.02, 0.99 * s, NC); return g; };
// pessoa de longe (silhueta simples; os personagens de perto são os 2D)
const PELE = ['#f1c9a5', '#d9a479', '#b07a52', '#8a5a3a', '#e8b890'], ROUPA = ['#e8303a', '#2a6fd0', '#f5c63a', '#58a845', '#f2efe6', '#7a3ad0', '#e07a1a', '#2b2f3d', '#ff8ac0', '#1f6f4a'];
const gente = (p, x, z, r, sentado = false) => { const g = grp(p, x, 0, z, r() * 6); const h = sentado ? 0.55 : 1.0 + r() * 0.25, c = ROUPA[Math.floor(r() * ROUPA.length)];
  add(g, cyl(0.2, 0.24, h, 6), toon(c), 0, h / 2 + (sentado ? 0 : 0.35), 0, NC); if (!sentado) add(g, cyl(0.1, 0.1, 0.4, 5), toon('#2b3346'), 0, 0.2, 0, NC);
  add(g, sph(0.16, 8, 6), toon(PELE[Math.floor(r() * PELE.length)]), 0, h + (sentado ? 0.15 : 0.5), 0, NC); return g; };
const onibus = (p, x, z, ry, seed, cor, faixa, l1) => { const g = grp(p, x, 0, z, ry); const L = 12.2, W = 2.55, H = 3.3; const t = onibusTx(l1, cor, faixa, seed);
  add(g, L3.rbox(L, H, W, 0.22), toon(cor), 0, 0.5 + H / 2, 0); for (const s of [-1, 1]) { const m = add(g, new THREE.PlaneGeometry(L - 0.6, H * 0.8), toon('#ffffff', { map: t }), 0, 0.5 + H * 0.52, s * (W / 2 + 0.012), NC); m.rotation.y = s > 0 ? 0 : PI; m.userData.noink = true; }
  add(g, box(0.03, 1.5, W - 0.3), V3.vidro(false), L / 2 + 0.01, 2.6, 0, NC); add(g, box(0.03, 1.2, W - 0.3), V3.vidro(true), -L / 2 - 0.01, 2.7, 0, NC); add(g, box(0.2, 0.35, W - 0.1), M.preto, L / 2, 0.75, 0, NC);
  for (const dx of [-L * 0.32, L * 0.3]) for (const s of [-1, 1]) { const w = add(g, cyl(0.52, 0.52, 0.32, 12), M.borracha, dx, 0.52, s * (W / 2 - 0.1)); w.rotation.x = PI / 2; } return g; };
const vela = (p, x, y, z, h, chamas) => { add(p, cyl(0.03, 0.03, h, 6), toon('#fbf6e8'), x, y + h / 2, z, NC).userData.noink = true; add(p, new THREE.ConeGeometry(0.026, 0.09, 5), glowM('#ffd27a'), x, y + h + 0.05, z, NC).userData.noink = true; chamas.push([x, y + h + 0.06, z]); };
// SUV simples para o comboio visto de cima (o detalhado é V3.suvVip)
const suvSimples = (p, x, z, r, pick) => { const g = grp(p, x, 0, z, PI / 2); const pr = toon('#17171c');
  add(g, box(4.8, 0.8, 1.95), pr, 0, 0.75, 0, NC); add(g, box(pick ? 1.8 : 3.2, 0.75, 1.85), pr, pick ? 0.9 : -0.3, 1.5, 0, NC); add(g, box(pick ? 1.6 : 3.0, 0.5, 1.88), V3.vidro(true), pick ? 0.9 : -0.3, 1.5, 0, NC);
  if (pick) add(g, box(2.4, 0.3, 1.8), toon('#2b2b33'), -1.3, 1.2, 0, NC); for (const s of [-1, 1]) for (const dx of [-1.5, 1.5]) { const w = add(g, cyl(0.42, 0.42, 0.3, 8), M.borracha, dx, 0.42, s * 0.92, NC); w.rotation.x = PI / 2; }
  add(g, cyl(0.02, 0.02, 1.2, 4), M.aco, -1.6, 2.3, 0.7, NC); const fl = add(g, new THREE.PlaneGeometry(0.7, 0.4), toon('#8a3ad0', { side: THREE.DoubleSide }), -1.95, 2.7, 0.7, NC); fl.userData.noink = true;
  for (const s of [-1, 1]) add(g, box(0.05, 0.12, 0.3), glowM('#fff4cc'), 2.42, 0.95, s * 0.7, NC); return g; };

// ================= O SANTUÁRIO =================
// planta (metros): Basílica no centro em (0, -95) com a fachada para +z (porta em z = -59); esplanada de z = -55 a +68, x de -80 a +80;
// torre em (52, -64); Passarela da Fé em z = +40, piso a y = 9, de x = -150 a +64 (escada em x = +64); muro de ônibus em x = ±82 e z = +70,
// com o portão no meio (x de -8 a +8); enfermaria em (18, 6); Sala das Promessas em (-60, -40) (aberta para +x); escritório em (400, 400)
export const FOTO_L = [-3.4, 2.6];
export const PASS = { z: 40, y: 9.0, x0: -150, x1: 64 }, TORRE = [52, -64], SINOS_Y = 64, ENF = [18, 6], SALA = [-60, -40], ESC = [400, 400], PORTAO = [0, 70];
export function santuario(E) {
  const S = E.set('santuario'), st = new THREE.Group(), X = {}, r = rng(606);
  const tij = toon('#ffffff', { map: P.tex(tijoloTex(), 4, 4) }), pedra = toon('#efe6d4'), telh = toon('#5a5f66'), branco = toon('#f2efe6'), concreto = texM(T.concreto(6, '#d2ccc0'), 6, 4);
  // chão: esplanada de placas + gramado em volta + morros
  add(st, box(170, 0.1, 140), texM(T.concreto(11, '#d8d2c6'), 34, 28), 0, -0.05, 6, NC);
  add(st, box(900, 0.1, 900), texM(T.grama(12), 90, 90), 0, -0.12, 0, NC).userData.noink = true;
  for (let k = 0; k < 40; k++) { const a = k / 40 * PI * 2, d = 330 + r() * 120; const h = add(st, sph(1, 14, 8), toon(['#4f7a48', '#5a8450', '#47704a', '#62885a'][k % 4]), Math.cos(a) * d, -14, Math.sin(a) * d, NC); h.scale.set(60 + r() * 50, 30 + r() * 40, 50 + r() * 30); }
  // a cidade em volta (casinhas e prédios baixos)
  for (let k = 0; k < 120; k++) { const a = r() * PI * 2, d = 140 + r() * 160; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(z - PASS.z) < 14 && x < -90) continue; const w = 6 + r() * 8, h = 4 + r() * (r() < 0.2 ? 22 : 8), dd = 6 + r() * 7; if (Math.abs(x) < 55 && z > 60) continue; // livra a estrada de chegada
    add(st, box(w, h, dd), toon(['#efe6d4', '#f4d9b0', '#d8e6ec', '#f2c9b8', '#e6e2d8'][k % 5]), x, h / 2, z, NC); add(st, box(w + 0.4, 0.6, dd + 0.4), toon('#b0583a'), x, h + 0.3, z, NC); }
  // ===== BASÍLICA =====
  const B = grp(st, 0, 0, -95); const H = 24;
  const braco = (cx, cz, w, d) => add(B, box(w, H, d), toon('#ffffff', { map: P.tex(fachadaTex(), Math.round(Math.max(w, d) / 11), 1) }), cx, H / 2, cz, NC);
  braco(0, 0, 32, 32); braco(0, 27, 28, 22); braco(0, -27, 28, 22); braco(27, 0, 22, 28); braco(-27, 0, 22, 28);
  // telhados de duas águas dos braços + frontões
  for (const [cx, cz, rot] of [[0, 27, 0], [0, -27, 0], [27, 0, PI / 2], [-27, 0, PI / 2]]) { const rg = grp(B, cx, H, cz, rot); add(rg, perfil([[-15, 0], [15, 0], [0, 7.5]], 22.4, 0.2), telh, 0, 0, 0);
    for (const s of [-1, 1]) add(rg, perfil([[-14, 0], [14, 0], [0, 7]], 0.6, 0.1), tij, 0, 0, s * 11.1); }
  add(B, box(32.4, 1.2, 32.4), pedra, 0, H + 0.6, 0, NC);
  // tambor, cúpula, lanterna e cruz
  { const tm = toon('#ffffff', { map: P.tex(tamborTex(), 6, 1) }); add(B, cyl(14, 14, 11, 36), tm, 0, H + 6.7, 0, NC); add(B, cyl(14.8, 14.8, 1.2, 36), pedra, 0, H + 12.6, 0, NC);
    const cu = add(B, new THREE.SphereGeometry(14, 36, 14, 0, PI * 2, 0, PI / 2), toon('#ffffff', { map: P.tex(cupulaTex(), 3, 1) }), 0, H + 13.2, 0); cu.scale.y = 1.15;
    add(B, cyl(2.6, 2.8, 5, 12), pedra, 0, H + 31.5, 0); add(B, sph(2.9, 14, 8, 0, PI * 2, 0, PI / 2), toon('#9fb4bc'), 0, H + 34, 0); const ouro = toon('#f2c14e');
    add(B, box(0.5, 6, 0.5), ouro, 0, H + 39.5, 0); add(B, box(3, 0.5, 0.5), ouro, 0, H + 40.6, 0); }
  // fachada principal (+z): escadaria, portal, rosácea e letreiro
  { const zf = 38.05; for (let k = 0; k < 6; k++) add(B, box(30 - k * 0.6, 0.3, 4 - k * 0.55), pedra, 0, 0.15 + k * 0.3, zf + 2 - k * 0.27, NC);
    tela(B, portalTex(), 9, 13.5, 0, 6.9 + 1.8, zf + 0.02, 0, { transparent: true }); tela(B, rosaTex(), 7, 7, 0, 18.4, zf + 0.03, 0, { transparent: true });
    for (const s of [-1, 1]) { add(B, box(1.4, H, 1.4), pedra, s * 14.3, H / 2, zf - 0.4, NC); add(B, box(1.2, 4, 1.2), pedra, s * 14.3, H + 2, zf - 0.4, NC); } }
  // ===== TORRE (com os sinos) =====
  { const Tg = grp(st, TORRE[0], 0, TORRE[1]); const tw = 11;
    add(Tg, box(tw, 58, tw), tij, 0, 29, 0, NC); for (const y of [20, 40, 58]) add(Tg, box(tw + 0.8, 1.0, tw + 0.8), pedra, 0, y, 0, NC);
    for (const [s, ry] of [[1, 0], [-1, PI]]) { tela(Tg, relogioTex(), 5, 5, 0, 50, s * (tw / 2 + 0.05), ry, { transparent: true }); } for (const [s, ry] of [[1, PI / 2], [-1, -PI / 2]]) tela(Tg, relogioTex(), 5, 5, s * (tw / 2 + 0.05), 50, 0, ry, { transparent: true });
    // campanário aberto (y 58..72): pilares + arcos
    for (const a of [-1, 1]) for (const b of [-1, 1]) add(Tg, box(2.2, 14, 2.2), tij, a * 4.4, 65, b * 4.4, NC);
    for (const [rx, rz, ry] of [[0, 4.4, 0], [0, -4.4, 0], [4.4, 0, PI / 2], [-4.4, 0, PI / 2]]) { const ar = add(Tg, new THREE.TorusGeometry(3.3, 0.55, 6, 14, PI), pedra, rx, 69, rz, NC); ar.rotation.y = ry; add(Tg, box(ry ? 1.2 : 8.8, 1.6, ry ? 8.8 : 1.2), tij, rx, 71.6, rz, NC); }
    add(Tg, box(tw + 1.0, 1.2, tw + 1.0), pedra, 0, 72.8, 0, NC); const tp = add(Tg, new THREE.ConeGeometry(8.4, 15, 4), telh, 0, 80.9, 0); tp.rotation.y = PI / 4;
    add(Tg, box(0.4, 5, 0.4), toon('#f2c14e'), 0, 90.5, 0); add(Tg, box(2.4, 0.4, 0.4), toon('#f2c14e'), 0, 91.4, 0);
    // vigas e sinos (dinâmicos)
    add(Tg, box(9.2, 0.5, 0.5), toon('#4a3020'), 0, 69.2, 0, NC); const SG = new THREE.Group(); SG.position.set(TORRE[0], 0, TORRE[1]); S.add(SG); dyn(SG); const bronze = toon('#b8862e');
    X.sinos = [[-2.6, 0.9], [0, 1.25], [2.6, 0.9]].map(([x, s]) => { const pv = grp(SG, x, 69.0, 0); const b = add(pv, sinoGeo(), bronze, 0, -1.25 * s, 0); b.scale.setScalar(s); add(pv, sph(0.18 * s, 8, 6), toon('#3a2a1a'), 0, -1.35 * s, 0, NC); return pv; });
    X.badala = (t, k) => X.sinos.forEach((pv, i) => { pv.rotation.z = Math.sin(t * 2.6 + i * 1.3) * 0.75 * k; }); X.badala(0, 0); }
  // ===== PASSARELA DA FÉ (arcos de concreto, piso a y = 9) =====
  { const { z, y, x0, x1 } = PASS; const L = x1 - x0, xc = (x0 + x1) / 2; add(st, box(L, 0.8, 4.6), branco, xc, y - 0.4, z, NC); add(st, box(L, 0.04, 4.0), texM(T.concreto(14, '#c8c2b6'), L / 4, 1), xc, y + 0.02, z, NC);
    for (const s of [-1, 1]) { add(st, box(L, 1.1, 0.25), branco, xc, y + 0.55, z + s * 2.2, NC); add(st, box(L, 0.08, 0.12), M.aco, xc, y + 1.25, z + s * 2.2, NC); }
    for (let x = x0 + 7; x < x1 - 3; x += 14) { add(st, box(1.6, y - 0.6, 3.2), branco, x, (y - 0.6) / 2, z, NC); if (x + 14 < x1) { const ar = add(st, new THREE.TorusGeometry(6.2, 0.6, 6, 16, PI), branco, x + 7, 2.2, z, NC); ar.scale.z = 4.2; }
      add(st, cyl(0.07, 0.07, 2.4, 6), M.aco, x, y + 1.2, z + 2.0, NC); add(st, box(0.5, 0.3, 0.3), toon('#3a3d46'), x, y + 2.4, z + 1.8, NC); }
    // escada / torre de acesso no fim (x1)
    const eg = grp(st, x1 + 4, 0, z); add(eg, box(8, y + 1.2, 8), branco, 0, (y + 1.2) / 2, 0, NC); for (let k = 0; k < 14; k++) add(eg, box(2.2, 0.32, 1.2), toon('#c8c2b6'), -5.2, 0.32 + k * 0.62, 3.6 - k * 0.55, NC);
    tela(st, placaTx('PASSARELA DA FÉ', null, '#2f5f9e', '#ffffff', 1024, 200), 7, 1.3, x1 - 6, y + 2.4, z + 2.35, 0); }
  // ===== MURO DE ÔNIBUS DE ROMARIA =====
  const NOMES = ['ROMARIA DE MINAS', 'EXCURSÃO FÉ VIVA', 'ROMEIROS DE GOIÁS', 'TURISMO NOSSA SENHORA', 'CARAVANA DO SUL', 'VIAÇÃO ESPERANÇA', 'ROMARIA DO NORDESTE', 'FÉ & ESTRADA TUR'];
  const CORES = [['#f2efe6', '#2a6fd0'], ['#2a6fd0', '#f5c63a'], ['#f2efe6', '#e8303a'], ['#1f6f4a', '#f2efe6'], ['#f5c63a', '#2b2f3d'], ['#e8303a', '#f2efe6'], ['#f2efe6', '#58a845'], ['#7a3ad0', '#f2efe6']];
  let bi = 0; const bus = (p, x, z, ry) => { const c = CORES[bi % 8]; const g = onibus(p, x, z, ry + (r() - 0.5) * 0.04, 70 + bi, c[0], c[1], NOMES[bi % 8]); bi++; return g; };
  for (let z = -50; z <= 62; z += 12.6) { bus(st, -82, z, PI / 2); if (z < -55 || z > -48) bus(st, 82, z, -PI / 2); }
  X.barricada = []; for (let x = -76; x <= 76; x += 12.6) { if (Math.abs(x) < 9) continue; if (x > -70 && x < -45) { const dg = new THREE.Group(); S.add(dg); dyn(dg); const b = bus(dg, 0, 0, 0); dg.position.set(x, 0, 70); X.barricada.push({ g: dg, x }); } else bus(st, x, 70, 0); }
  X.cede = (k) => X.barricada.forEach(({ g, x }, i) => { const kk = Math.min(1, Math.max(0, k * 1.4 - i * 0.3)); g.position.set(x + kk * (i ? 3 : -2), 0, 70 - kk * 3.2); g.rotation.set(i ? -kk * 1.45 : 0, i ? 0 : kk * 0.5, 0); g.position.y = i ? kk * 1.2 : 0; });
  X.cede(0);
  // portão de entrada (x = 0, z = 70) + mesa da Irmã Socorro
  { const pg = grp(st, PORTAO[0], 0, PORTAO[1]); for (const s of [-1, 1]) add(pg, box(0.8, 6, 0.8), toon('#efe6d4'), s * 7.6, 3, 0); add(pg, box(16, 1.6, 0.4), toon('#2f5f9e'), 0, 6.4, 0);
    for (const s of [1, -1]) tela(pg, placaTx('SANTUÁRIO · ABRIGO', 'ACOLHIDA 24 h · TODOS SÃO BEM-VINDOS', '#2f5f9e', '#ffffff', 1024, 200), 15, 1.5, 0, 6.4, s * 0.21, s > 0 ? 0 : PI);
    const mesa = grp(st, -4.2, 0, 66.5, 0.1); add(mesa, box(1.8, 0.06, 0.8), toon('#e8e4da'), 0, 0.78, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) add(mesa, cyl(0.025, 0.025, 0.78, 5), M.aco, a * 0.8, 0.39, b * 0.32, NC);
    add(mesa, box(0.4, 0.3, 0.3), toon('#2a6fd0'), 0.6, 0.95, 0); add(mesa, box(0.3, 0.02, 0.4), toon('#f7f2e4'), -0.3, 0.82, 0.05); add(mesa, cyl(0.05, 0.15, 0.4, 10), toon('#e8e4da'), -0.7, 0.95, 0).rotation.z = 1.2;
    for (const [x, z] of [[-6, 62], [6, 63], [-9.5, 58]]) { for (let k = 0; k < 4; k++) add(st, box(0.6, 0.4, 0.4), toon('#c9a77a'), x + (k % 2) * 0.65, 0.2 + Math.floor(k / 2) * 0.4, z, NC); } }
  // ===== BARRACAS, GENTE, VARAIS =====
  const ocupado = (x, z) => Math.abs(x) < 7.5 || (Math.abs(x - ENF[0]) < 9 && Math.abs(z - ENF[1]) < 8) || (x > 40 && z < -50) || (x < -48 && z < -26) || z > 22 || z < -54 || Math.abs(x) > 76;
  const lonas = [['#f2efe6', '#2a6fd0'], ['#2a6fd0', null], ['#f5c63a', null], ['#e8303a', '#f2efe6'], ['#58a845', null], ['#f2efe6', null], ['#ff8a3d', null], ['#7ae0ff', null]];
  for (let z = -52; z <= 21; z += 6.2) for (let x = -74; x <= 74; x += 6.4) { const jx = x + (r() - 0.5) * 1.6, jz = z + (r() - 0.5) * 1.6; if (ocupado(jx, jz)) continue; const q = r();
    if (q < 0.45) { const [a, b] = lonas[Math.floor(r() * lonas.length)]; gazebo(st, jx, jz, 0.9 + r() * 0.3, a, b, (r() - 0.5) * 0.3); for (let k = 0; k < 2 + Math.floor(r() * 3); k++) gente(st, jx + (r() - 0.5) * 2.4, jz + (r() - 0.5) * 2.4, r, r() < 0.6); }
    else if (q < 0.85) { iglu(st, jx, jz, 0.9 + r() * 0.5, ROUPA[Math.floor(r() * ROUPA.length)], r() * 6); if (r() < 0.7) gente(st, jx + 1.6, jz + (r() - 0.5) * 2, r, r() < 0.4); }
    else { for (let k = 0; k < 3 + Math.floor(r() * 4); k++) gente(st, jx + (r() - 0.5) * 4, jz + (r() - 0.5) * 4, r); add(st, box(1.8, 0.12, 0.9), toon(['#2a6fd0', '#e8303a', '#f5c63a'][Math.floor(r() * 3)]), jx, 0.06, jz, NC); } }
  // gente andando no corredor central e perto do portão (silhuetas de longe)
  for (let k = 0; k < 60; k++) { const z = -50 + r() * 110, x = (r() < 0.5 ? -1 : 1) * (2.5 + r() * 4.5); if (z > 50 && Math.abs(x) < 10) continue; gente(st, x, z, r); }
  for (let k = 0; k < 10; k++) { const x0 = -70 + r() * 140, z0 = -50 + r() * 70; if (ocupado(x0, z0)) continue; L3.fio(st, [x0, 2.0, z0], [x0 + 5, 2.0, z0 + 1], 0.3, '#e8e2d4', 0.012); for (let j = 0; j < 5; j++) add(st, box(0.5, 0.6, 0.02), toon(ROUPA[Math.floor(r() * ROUPA.length)]), x0 + 0.6 + j * 0.9, 1.6, z0 + 0.12 + j * 0.18, NC); }
  // bandeirinhas e caixas d'água / tambores de água
  for (const [a, b] of [[[-7, 4.2, -50], [-7, 4.2, 20]], [[7, 4.2, -50], [7, 4.2, 20]]]) L3.bandeirinhas(st, a, b, 40, 0.8);
  for (let k = 0; k < 8; k++) { const x = -6.5 + (k % 2) * 13, z = -40 + k * 8; add(st, cyl(0.06, 0.08, 4.4, 6), M.aco, x, 2.2, z, NC); }
  // ===== ENFERMARIA (barraca branca, aberta para -x) =====
  { const eg = grp(st, ENF[0], 0, ENF[1]); const lona = toon('#f7f6f0'); const W = 10, D = 7, Hh = 3.0;
    add(eg, box(W, 0.06, D), toon('#d8e0e6'), 0, 0.03, 0, NC); add(eg, box(0.1, Hh, D), lona, W / 2, Hh / 2, 0, NC); for (const s of [-1, 1]) add(eg, box(W, Hh, 0.1), lona, 0, Hh / 2, s * D / 2, NC);
    const tp = add(eg, perfil([[-D / 2 - 0.3, 0], [D / 2 + 0.3, 0], [0, 1.6]], W + 0.4, 0.05), lona, 0, Hh, 0); tp.rotation.y = PI / 2;
    for (const s of [-1, 1]) for (const x of [-W / 2, 0, W / 2]) add(eg, cyl(0.05, 0.05, Hh, 6), M.aco, x, Hh / 2, s * D / 2, NC);
    const cruz = (pp, x, y, z, ry, s = 1) => { const g = grp(pp, x, y, z, ry); add(g, box(0.02, 0.9 * s, 0.3 * s), toon('#e0242a'), 0, 0, 0, NC); add(g, box(0.02, 0.3 * s, 0.9 * s), toon('#e0242a'), 0, 0, 0, NC); };
    cruz(eg, W / 2 + 0.07, 1.9, 0, 0, 1.4); for (const s of [-1, 1]) { const g = grp(eg, 0, 2.0, s * (D / 2 + 0.07), s > 0 ? 0 : PI); add(g, box(1.2, 0.4, 0.02), toon('#e0242a'), 0, 0, 0, NC); add(g, box(0.4, 1.2, 0.02), toon('#e0242a'), 0, 0, 0, NC); }
    tela(eg, placaTx('ENFERMARIA', 'POSTO DE SAÚDE · SANTUÁRIO', '#ffffff', '#e0242a', 1024, 220), 5, 1.07, -W / 2 - 0.05, Hh + 0.35, 0, -PI / 2);
    // dentro: mesa (o teste do iodo), macas, soro, caixas
    const mesa = grp(eg, -1.6, 0, 0.8); add(mesa, box(1.0, 0.05, 2.0), toon('#e8e4da'), 0, 0.82, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) add(mesa, cyl(0.025, 0.025, 0.82, 5), M.aco, a * 0.44, 0.41, b * 0.92, NC);
    add(mesa, box(0.45, 0.25, 0.32), toon('#f7f6f0'), 0.1, 0.97, -0.6); add(mesa, box(0.02, 0.12, 0.04), toon('#e0242a'), -0.13, 1.0, -0.6, NC); add(mesa, box(0.02, 0.04, 0.12), toon('#e0242a'), -0.13, 1.0, -0.6, NC);
    X.mesa = [ENF[0] - 1.6, 0.85, ENF[1] + 0.8];
    for (const z of [-2.2, 2.4]) { const m = grp(eg, 2.2, 0, z); add(m, box(2.0, 0.12, 0.75), toon('#3a8ad0'), 0, 0.55, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) add(m, cyl(0.02, 0.02, 0.55, 5), M.aco, a * 0.9, 0.27, b * 0.33, NC); add(m, box(0.5, 0.12, 0.6), toon('#f7f6f0'), -0.7, 0.66, 0); }
    add(eg, cyl(0.02, 0.02, 1.9, 5), M.aco, 3.4, 0.95, -1.2, NC); add(eg, box(0.18, 0.28, 0.06), toon('#dff2ff'), 3.4, 1.8, -1.2, NC); for (let k = 0; k < 6; k++) add(eg, box(0.6, 0.45, 0.45), toon(k % 2 ? '#c9a77a' : '#f7f6f0'), 4.3, 0.23 + (k % 3) * 0.46, 2.6 - Math.floor(k / 3) * 0.5, NC);
    X.enfLuz = [ENF[0] + 1, 2.6, ENF[1]]; }
  // objetos do teste do iodo (dinâmicos): caixa do "remédio", pires com o pó, frasco de iodo
  { const tg = new THREE.Group(); S.add(tg); dyn(tg); const [mx, my, mz] = X.mesa; tg.position.set(mx, my, mz);
    const cx = (() => { const [c, g] = cv(256, 128); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#2a6fd0'; g.fillRect(0, 0, 256, 34); txt(g, 'CARDIO+', 128, 18, 26, '#fff'); txt(g, 'Remédio para o coração', 128, 66, 20, '#2a2a34', { font: 'Nunito', peso: '900' }); txt(g, '30 comprimidos', 128, 100, 18, '#c0242a', { font: 'Nunito', peso: '900' }); return tex(c); })();
    const caixa = add(tg, box(0.16, 0.07, 0.1), [M.branco, M.branco, M.branco, M.branco, toon('#ffffff', { map: cx }), M.branco], 0.05, 0.035, 0.3); caixa.rotation.y = -0.5;
    add(tg, cyl(0.09, 0.07, 0.015, 18), toon('#f7f6f0'), 0, 0.008, 0); const po = add(tg, cyl(0.05, 0.06, 0.012, 14), toon('#f4f2ea'), 0, 0.02, 0, NC); X.po = po;
    const fr = grp(tg, -0.16, 0, -0.08); add(fr, cyl(0.03, 0.035, 0.1, 10), toon('#6a2a12'), 0, 0.05, 0); add(fr, cyl(0.012, 0.02, 0.05, 8), toon('#f2efe6'), 0, 0.125, 0); X.frascoIodo = fr;
    X.iodo = (k) => { po.material = toon(k < 0.5 ? '#f4f2ea' : k < 0.8 ? '#6a5a8a' : '#1e1a36'); }; X.testeG = tg; }
  // ===== SALA DAS PROMESSAS (aberta para +x): fotos, ex-votos, velas =====
  { const sg = grp(st, SALA[0], 0, SALA[1]); const W = 9, D = 14, Hh = 5;
    add(sg, box(W, 0.1, D), toon('#d8cfc0'), 0, 0.0, 0, NC); add(sg, box(0.4, Hh, D), tij, -W / 2, Hh / 2, 0, NC); for (const s of [-1, 1]) add(sg, box(W, Hh, 0.4), tij, 0, Hh / 2, s * D / 2, NC); add(sg, box(W + 0.6, 0.4, D + 0.6), pedra, 0, Hh + 0.2, 0, NC);
    tela(sg, P.tex(fotosTex()), D - 1, 3.4, -W / 2 + 0.22, 2.3, 0, PI / 2); for (const s of [-1, 1]) tela(sg, P.tex(fotosTex()), W - 1.2, 2.6, 0.3, 2.7, s * (D / 2 - 0.22), s > 0 ? PI : 0);
    tela(sg, promessasTex(), 6, 1.05, W / 2 + 0.17, Hh - 0.4, 0, PI / 2); add(sg, box(0.3, 1.2, D), pedra, W / 2, Hh - 0.4, 0, NC);
    // estantes de velas (3 degraus) ao longo das paredes laterais
    const chamas = []; const ferro = toon('#2b2b33');
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const z = s * (D / 2 - 0.5 - (2 - k) * 0.32), y = 0.85 + k * 0.28; add(sg, box(W - 2, 0.05, 0.3), ferro, 0.2, y, z, NC); for (let x = -W / 2 + 1.5; x < W / 2 - 1.2; x += 0.16 + r() * 0.08) vela(sg, x, y + 0.03, z + (r() - 0.5) * 0.12, 0.12 + r() * 0.2, chamas); }
    // estante grande no meio da parede do fundo
    for (let k = 0; k < 4; k++) { const y = 0.7 + k * 0.3, x = -W / 2 + 0.6 + (3 - k) * 0.3; add(sg, box(0.3, 0.05, 5.2), ferro, x, y, -1.6, NC); for (let z = -4.1; z < 0.9; z += 0.15 + r() * 0.06) vela(sg, x, y + 0.03, z, 0.1 + r() * 0.25, chamas); }
    X.chamas = chamas.map(([x, y, z]) => [x + SALA[0], y, z + SALA[1]]);
    // o canto da foto da Vó (mesinha com toalha de renda)
    const mf = grp(sg, FOTO_L[0], 0, FOTO_L[1]); add(mf, box(0.9, 0.8, 0.6), toon('#8a5a36'), 0, 0.4, 0); add(mf, box(0.95, 0.02, 0.65), toon('#f7f4ea'), 0, 0.81, 0); }
  { const fg = new THREE.Group(); S.add(fg); dyn(fg); const c3 = { ...E.CAST.zefa3, propR: 'pan', R: 'up' }; const ft = fotoTex(E, c3, { bg: '#7ab8e8', legenda: 'A VÓ MAIS BRABA DO BRASIL', expr: 'determined', w: 512, h: 600 });
    const fm = add(fg, new THREE.PlaneGeometry(0.38, 0.445), basic(ft), 0, 0.23, 0, NC); fm.userData.noink = true; add(fg, box(0.42, 0.49, 0.02), toon('#6a4426'), 0, 0.23, -0.012, NC); fg.position.set(SALA[0] + FOTO_L[0] + 0.1, 0.82, SALA[1] + FOTO_L[1] - 0.12); fg.rotation.y = PI / 2 + 0.2; fg.rotation.x = -0.1;
    // vela nova (acesa pela Irmã Socorro)
    const vp = [SALA[0] + FOTO_L[0] + 0.05, 0.82, SALA[1] + FOTO_L[1] + 0.2]; const vn = grp(S, ...vp); dyn(vn); add(vn, cyl(0.035, 0.035, 0.26, 8), toon('#f7f2e4'), 0, 0.13, 0); const ch = add(vn, new THREE.ConeGeometry(0.025, 0.08, 6), glowM('#ffd27a'), 0, 0.31, 0, NC); X.velaNova = { g: vn, chama: ch, p: [vp[0], vp[1] + 0.31, vp[2]] }; X.foto = fg; }
  // ===== ESCRITÓRIO DA IRMÃ SOCORRO (sala à parte, em ESC) =====
  { const og = grp(st, ESC[0], 0, ESC[1]); const W = 6, D = 5, Hh = 3.2; const azul = toon('#a8c8e0'), cal = toon('#f4f0e6');
    add(og, box(W, 0.1, D), toon('#b98a5a'), 0, 0, 0, NC); add(og, box(W, 0.1, D), cal, 0, Hh, 0, NC);
    for (const [x, z, w, d] of [[0, -D / 2, W, 0.2], [-W / 2, 0, 0.2, D], [W / 2, 0, 0.2, D]]) { add(og, box(w, 1.2, d), azul, x, 0.6, z, NC); add(og, box(w, Hh - 1.2, d), cal, x, 1.2 + (Hh - 1.2) / 2, z, NC); }
    // parede da frente (com porta), pra não ver o céu atrás da Helena
    for (const [x, w] of [[-2.65, 0.7], [0.85, 4.3]]) { add(og, box(w, 1.2, 0.2), azul, x, 0.6, D / 2, NC); add(og, box(w, Hh - 1.2, 0.2), cal, x, 1.2 + (Hh - 1.2) / 2, D / 2, NC); }
    add(og, box(1.0, Hh - 2.15, 0.2), cal, -1.8, 2.15 + (Hh - 2.15) / 2, D / 2, NC); add(og, box(0.94, 2.1, 0.06), toon('#7a4a2a'), -1.8, 1.05, D / 2 - 0.02, NC); add(og, cyl(0.03, 0.03, 0.1, 6), toon('#e2c27a'), -1.42, 1.0, D / 2 - 0.08, NC);
    for (const [x, y, w, h] of [[-2.3, 1.08, 0.08, 2.16], [-1.3, 1.08, 0.08, 2.16], [-1.8, 2.16, 1.08, 0.08]]) add(og, box(w, h, 0.26), toon('#f2efe6'), x, y, D / 2, NC);
    // mural de cortiça com avisos, calendário e relógio na parede da frente
    add(og, box(1.6, 1.0, 0.04), toon('#b5895a'), 0.6, 1.75, D / 2 - 0.12, NC); for (let k = 0; k < 9; k++) add(og, box(0.26, 0.3, 0.01), toon(['#f7f2e4', '#fff3a8', '#ffd1e8', '#cfe6b8', '#f7f2e4', '#bfe0ff'][k % 6]), 0.0 + (k % 4) * 0.38 + ((k * 37) % 7) * 0.008, 1.5 + Math.floor(k / 4) * 0.34 + ((k * 53) % 5) * 0.008, D / 2 - 0.145, NC);
    add(og, box(0.5, 0.62, 0.02), toon('#f7f2e4'), 2.0, 1.75, D / 2 - 0.12, NC); add(og, box(0.5, 0.16, 0.025), toon('#e8303a'), 2.0, 1.98, D / 2 - 0.125, NC);
    { const rl = add(og, cyl(0.22, 0.22, 0.05, 20), toon('#f7f2e4'), -0.6, 2.55, D / 2 - 0.12, NC); rl.rotation.x = PI / 2; const ar = add(og, cyl(0.24, 0.24, 0.04, 20), toon('#2b2b3a'), -0.6, 2.55, D / 2 - 0.1, NC); ar.rotation.x = PI / 2; add(og, box(0.02, 0.15, 0.02), toon('#2b2b3a'), -0.6, 2.6, D / 2 - 0.16, NC); add(og, box(0.11, 0.02, 0.02), toon('#2b2b3a'), -0.55, 2.55, D / 2 - 0.16, NC); }
    // janela na parede do fundo com a Basílica lá fora
    tela(og, ceuJanTex(), 2.2, 1.6, 1.2, 1.9, -D / 2 + 0.12, 0); for (const [x, y, w, h] of [[1.2, 2.72, 2.4, 0.1], [1.2, 1.08, 2.4, 0.1], [0.02, 1.9, 0.1, 1.7], [2.38, 1.9, 0.1, 1.7], [1.2, 1.9, 0.06, 1.6]]) add(og, box(w, h, 0.12), toon('#f2efe6'), x, y, -D / 2 + 0.14, NC);
    // mesa, cadeira, arquivo, estante, crucifixo e a imagem de Nossa Senhora
    const ms = grp(og, 0.2, 0, -0.6); add(ms, box(1.8, 0.06, 0.9), toon('#7a4a2a'), 0, 0.78, 0); add(ms, box(1.7, 0.72, 0.05), toon('#6a3e22'), 0, 0.4, -0.4); for (const s of [-1, 1]) add(ms, box(0.05, 0.75, 0.85), toon('#6a3e22'), s * 0.85, 0.38, 0);
    add(ms, box(0.6, 0.02, 0.45), toon('#f7f2e4'), -0.4, 0.82, 0.1); for (let k = 0; k < 5; k++) add(ms, box(0.32, 0.03, 0.24), toon(['#2a6fd0', '#e8303a', '#f5c63a', '#58a845', '#f7f2e4'][k]), 0.55, 0.83 + k * 0.03, -0.2, NC);
    X.mesaEsc = [ESC[0] + 0.2, 0.81, ESC[1] - 0.6];
    add(og, box(0.5, 1.3, 0.6), toon('#8a9099'), -2.6, 0.65, -1.9); add(og, box(0.04, 1.2, 1.8), toon('#7a4a2a'), -2.85, 1.5, 0.6, NC); for (let k = 0; k < 3; k++) { add(og, box(0.3, 0.03, 1.8), toon('#7a4a2a'), -2.75, 0.8 + k * 0.5, 0.6, NC); for (let j = 0; j < 8; j++) add(og, box(0.22, 0.34, 0.08), toon(ROUPA[(j + k) % 10]), -2.75, 0.99 + k * 0.5, -0.2 + j * 0.2, NC); }
    const cr = grp(og, -0.9, 2.3, -D / 2 + 0.14); add(cr, box(0.06, 0.5, 0.03), toon('#6a3e22'), 0, 0, 0, NC); add(cr, box(0.3, 0.06, 0.03), toon('#6a3e22'), 0, 0.1, 0, NC);
    const ns = add(og, new THREE.PlaneGeometry(0.4, 0.6), toon('#ffffff', { map: nsTex(), transparent: true, alphaTest: 0.3 }), -2.5, 1.65, -1.9, NC); ns.userData.noink = true; ns.rotation.y = 0.4;
    add(og, box(0.12, 0.08, 0.08), glowM('#ff6a3a'), -2.45, 1.38, -1.85, NC); }
  // telefone via satélite (dinâmico, na mesa ou na mão)
  { const tg = new THREE.Group(); S.add(tg); dyn(tg); add(tg, box(0.08, 0.18, 0.04), toon('#2b2b33'), 0, 0.09, 0); add(tg, cyl(0.012, 0.012, 0.16, 6), toon('#1b1b20'), 0.025, 0.25, 0); add(tg, box(0.06, 0.05, 0.005), glowM('#9aff8a'), 0, 0.13, 0.022, NC);
    tg.position.set(X.mesaEsc[0] + 0.3, X.mesaEsc[1], X.mesaEsc[2] + 0.1); X.satfone = tg; }
  // ===== BASÍLICA VELHA no morro, no fim da Passarela =====
  { const bg = grp(st, -240, 0, PASS.z + 10); const mo = add(bg, sph(1, 18, 10), toon('#5a8450'), 0, -20, 0, NC); mo.scale.set(70, 42, 60); const h = 20;
    add(bg, box(18, 12, 14), toon('#f4ead4'), 0, h + 6, 0, NC); for (const s of [-1, 1]) { add(bg, box(4.4, 22, 4.4), toon('#f4ead4'), 9, h + 11, s * 5, NC); add(bg, new THREE.ConeGeometry(3.2, 5, 4), toon('#4a6a8a'), 9, h + 24.5, s * 5).rotation.y = PI / 4; }
    const tp = add(bg, perfil([[-7.4, 0], [7.4, 0], [0, 4.4]], 18.4, 0.1), toon('#b0583a'), 0, h + 12, 0); tp.rotation.y = PI / 2; }
  // ===== ARCO-ÍRIS e a NUVEM (névoa) =====
  { const am = new THREE.MeshBasicMaterial({ map: arcoTex(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    const ag = new THREE.Group(); S.add(ag); dyn(ag); const geo = new THREE.RingGeometry(26, 32, 64, 1, 0, PI); const uv = geo.attributes.uv, pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) { const rr0 = Math.hypot(pos.getX(i), pos.getY(i)); uv.setXY(i, 0.5, (rr0 - 26) / 6); }
    const arc = add(ag, geo, am, 0, 0, 0, NC); arc.userData.noink = true; arc.userData.ndSkip = true; ag.position.set(-30, 2, PASS.z - 6); X.arco = (k, x = -30) => { am.opacity = 0.55 * k; ag.visible = k > 0.01; ag.position.x = x; }; X.arco(0); }
  X.nuvemTex = nuvemTex();
  X.halosVelas = halos(S, X.chamas, '#ffb347', 0.9, 1.0);
  // estrada de chegada (fora do portão, para +z) com faixa e acostamento
  add(st, box(11, 0.1, 340), texM(T.asfalto(32), 3, 85), 0, -0.04, 246, NC); for (let z = 80; z < 410; z += 12) add(st, box(0.15, 0.012, 4), toon('#f5c63a'), 0, 0.02, z, NC);
  for (const s of [-1, 1]) add(st, box(0.15, 0.012, 340), toon('#f2efe6'), s * 5.2, 0.02, 246, NC);
  // o helicóptero do Valdo passando alto sobre o Santuário (no último plano)
  { const hg = new THREE.Group(); S.add(hg); dyn(hg); const heli = V3.helicopteroValdo(hg); dyn(heli); X.heli = { g: hg, pos: (x, y, z, ry = 0, roll = 0) => { hg.position.set(x, y, z); hg.rotation.set(roll, ry, 0); }, rotor: (a) => { heli.userData.rotor.rotation.y = a; heli.userData.rotorCauda.rotation.z = a * 3; } }; X.heli.pos(0, -300, 0); }
  S.add(E.mergeStatic(st));
  return X;
}

// ================= A DUTRA (Vale do Paraíba) =================
// estrada ao longo de z (sentido Aparecida = -z); pistas: sentido SP x ∈ [1, 9] (a Saudade vai em x = 4.5), sentido Rio x ∈ [-9, -1]
export const DUT = { x: 4.5 };
export function dutra6(E) {
  const S = E.set('dutra6'), st = new THREE.Group(), X = {}, r = rng(707);
  const Z0 = 400, Z1 = -3200, L = Z0 - Z1, zc = (Z0 + Z1) / 2;
  // peças muito compridas: sem contorno (o contorno de malha gigante risca a tela quando passa atrás da câmera) ou em trechos de 100 m
  const nk = (m) => { m.userData.noink = true; return m; };
  // (uma malha só, mas subdividida a cada 100 m: triângulo de 3 km atrás da câmera vira risco na tela)
  const trecho = (w, h, x, y, mat, seg = 100, z0 = Z0, z1 = Z1) => add(st, new THREE.BoxGeometry(w, h, z0 - z1, 1, 1, Math.ceil((z0 - z1) / seg)), mat, x, y, (z0 + z1) / 2, NC);
  trecho(1600, 0.1, 0, -0.14, texM(T.grama(21), 160, 400), 100, Z0 + 600, Z1 - 600);
  for (const s of [-1, 1]) { trecho(8.4, 0.1, s * 5, -0.04, texM(T.asfalto(31), 2, L / 8)); trecho(0.15, 0.012, s * 8.8, 0.012, toon('#f2efe6')); trecho(0.15, 0.012, s * 1.2, 0.012, toon('#f5c63a')); }
  for (let z = Z0; z > Z1; z -= 12) for (const s of [-1, 1]) add(st, box(0.15, 0.012, 4), toon('#f2efe6'), s * 5, 0.012, z, NC);
  trecho(1.6, 0.04, 0, 0.0, toon('#5d8a3c')); trecho(0.1, 0.35, 0, 0.55, M.aco); for (let z = Z0; z > Z1; z -= 4) add(st, box(0.1, 0.55, 0.1), M.aco, 0, 0.28, z, NC);
  for (const s of [-1, 1]) { trecho(0.1, 0.35, s * 10.4, 0.55, M.aco); for (let z = Z0; z > Z1; z -= 4) add(st, box(0.1, 0.55, 0.1), M.aco, s * 10.4, 0.28, z, NC); }
  // eucaliptos em fileiras, morros (Mantiqueira de um lado, Serra do Mar do outro), pastos com cerca
  const euc = (x, z, h) => { add(st, cyl(0.12, 0.2, h, 6), toon('#d8d2c4'), x, h / 2, z, NC); const c = add(st, sph(1, 8, 6), toon(['#5f7f52', '#6a8a5a', '#56744a'][Math.floor(r() * 3)]), x, h * 0.78, z, NC); c.scale.set(1.6, h * 0.28, 1.6); };
  for (let z = Z0; z > Z1; z -= 7 + r() * 6) { if (r() < 0.55) for (let k = 0; k < 3; k++) euc(-24 - k * 6 - r() * 3, z + r() * 3, 14 + r() * 8); if (r() < 0.35) euc(22 + r() * 30, z, 12 + r() * 8); if (r() < 0.25) arvore(st, 16 + r() * 40, z, 5 + r() * 3, 'copa'); }
  for (let k = 0; k < 70; k++) { const s = k % 2 ? -1 : 1; const h = add(st, sph(1, 14, 8), toon(s < 0 ? ['#4a6a7a', '#56788a', '#5f8292'][k % 3] : ['#6a8a5a', '#5f7f52', '#7a9a62'][k % 3]), s * (260 + r() * 300), -10, Z0 - k * 55 - r() * 30, NC);
    h.scale.set(130 + r() * 120, s < 0 ? 140 + r() * 120 : 50 + r() * 50, 90 + r() * 60); }
  for (let z = Z0; z > Z1; z -= 3) add(st, box(0.08, 1.1, 0.08), toon('#8a6a4a'), 14, 0.55, z, NC); trecho(0.04, 0.04, 14, 0.9, toon('#8a6a4a'));
  for (let k = 0; k < 40; k++) { const g = grp(st, 30 + r() * 120, 0, Z0 - r() * L, r() * 6); add(g, box(1.6, 0.9, 0.6), toon(['#f2efe6', '#2b2b33', '#c9a77a'][k % 3]), 0, 0.9, 0); add(g, box(0.5, 0.5, 0.45), toon('#f2efe6'), 0.95, 1.2, 0); } // vacas
  // placas e o outdoor do Valdo
  for (const [z, l1, l2] of [[-120, 'APARECIDA 95 km', 'SÃO PAULO 255 km'], [-1150, 'APARECIDA 60 km', 'GUARATINGUETÁ 45 km'], [-2300, 'APARECIDA 25 km', 'SANTUÁRIO NACIONAL']]) { const g = grp(st, 11.5, 0, z); for (const s of [-1, 1]) add(g, cyl(0.12, 0.12, 6.5, 8), M.aco, 0, 3.25, s * 1.6); const pl = tela(g, verdePlaca(l1, l2), 5.2, 2.0, -0.08, 5.6, 0, -PI / 2); }
  { const g = grp(st, -16, 0, -600); for (const s of [-1, 1]) add(g, cyl(0.25, 0.25, 9, 8), M.aco, 0, 4.5, s * 4); tela(g, outdoorTx(), 14, 5.2, 0.15, 10, 0, PI / 2); }
  // carros abandonados no acostamento
  for (let k = 0; k < 30; k++) { const s = r() < 0.6 ? 1 : -1; const z = Z0 - 60 - r() * (L - 200); const c = L3.carro(st, ['#c0392b', '#2a6fd0', '#e8e4da', '#2b2f3d', '#f5c63a', '#58a845'][k % 6], { x: s * (9.6 + r() * 0.6), z, ry: PI / 2 + (r() - 0.5) * 0.5, tipo: r() < 0.5 ? 'sedan' : 'hatch' }); }
  // ===== COMBOIO VIP (dinâmico): 200 SUVs/caminhonetes pretas com bandeirinha roxa =====
  { const cg = new THREE.Group(); const rr0 = rng(9); let n = 0; for (let row = 0; row < 100; row++) for (const x of [2.8, 6.6]) { suvSimples(cg, x + (rr0() - 0.5) * 0.4, -row * 9.5 + (rr0() - 0.5) * 2, rr0, rr0() < 0.3); n++; }
    const mg = E.mergeStatic(cg); const dg = new THREE.Group(); dg.add(mg); S.add(dg); dyn(dg); X.comboio = dg; X.comboioN = n; X.comboio.position.set(0, 0, -800);
    const sv = V3.suvVip(S); dyn(sv); X.suvLider = sv; sv.visible = false; }
  // ===== HELICÓPTERO DO VALDO (por fora) =====
  { const hg = new THREE.Group(); S.add(hg); dyn(hg); const heli = V3.helicopteroValdo(hg); dyn(heli); X.heli = { g: hg, h: heli, pos: (x, y, z, ry = 0, roll = 0, pitch = 0) => { hg.position.set(x, y, z); hg.rotation.set(roll, ry, pitch); }, rotor: (a) => { heli.userData.rotor.rotation.y = a; heli.userData.rotorCauda.rotation.z = a * 3; } }; X.heli.pos(0, -300, 0); }
  // ===== CABINE DO HELICÓPTERO (por dentro, num grupo à parte) =====
  { const cg = new THREE.Group(); S.add(cg); dyn(cg); const couro = toon('#efe2c8'), roxo = toon('#6b2fa8'), pr = toon('#cfc4b0');
    add(cg, box(2.6, 0.08, 2.0), toon('#2b2832'), 0, 0, 0); add(cg, box(2.6, 0.08, 2.0), pr, 0, 1.75, 0);
    add(cg, box(0.1, 1.75, 2.0), pr, -1.3, 0.875, 0); for (const s of [-1, 1]) { add(cg, box(2.6, 0.55, 0.08), pr, 0, 0.27, s * 1.0); add(cg, box(2.6, 0.3, 0.08), pr, 0, 1.6, s * 1.0); for (const x of [-1.25, 0.05, 1.25]) add(cg, box(0.12, 1.1, 0.1), pr, x, 1.0, s * 1.0); add(cg, box(2.5, 0.06, 0.04), roxo, 0, 0.58, s * 0.96, NC); }
    // banco de trás (couro claro, faixa roxa) e o banco do piloto de costas
    add(cg, box(0.55, 0.45, 1.9), couro, -0.95, 0.42, 0); add(cg, box(0.18, 0.75, 1.9), couro, -1.18, 0.95, 0); add(cg, box(0.2, 0.08, 1.9), roxo, -1.12, 1.33, 0, NC);
    for (const s of [-1, 1]) { add(cg, box(0.5, 0.4, 0.62), toon('#2b2b33'), 0.95, 0.4, s * 0.45); add(cg, box(0.12, 0.85, 0.62), toon('#2b2b33'), 0.72, 0.95, s * 0.45); }
    add(cg, box(0.3, 0.25, 1.6), pr, 1.35, 0.9, 0); add(cg, box(0.02, 0.18, 0.6), glowM('#3ad0ff'), 1.2, 1.02, 0.2, NC); add(cg, box(0.02, 0.12, 0.3), glowM('#9aff8a'), 1.2, 1.0, -0.4, NC);
    add(cg, box(0.08, 0.06, 0.4), toon('#f2c14e'), -0.6, 0.65, 0.92, NC); // porta-copos dourado
    X.cabHeli = cg; cg.position.set(0, -500, 0); X.cabHeliPos = (x, y, z, ry = 0, roll = 0) => { cg.position.set(x, y, z); cg.rotation.set(roll, ry, 0); }; }
  S.add(E.mergeStatic(st));
  return X;
}
