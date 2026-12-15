// Biblioteca 3D v3 (Temporada 1, Eps. 3–8): veículos detalhados, adesivos pintados e peças reutilizáveis.
// Convenção: frente do veículo para +X, chão em y = 0, metros. Tudo toon + tinta no pós (main.js).
import * as THREE from 'three';
import * as L3 from './lib3d.js';
const { add, box, cyl, sph, rbox, toon, glowM, P } = L3;
const PI = Math.PI;

// ---------- utilidades ----------
export const grp = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
export const dyn = (o) => { o.userData.dyn = true; o.traverse((c) => (c.userData.dyn = true)); return o; };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const texDe = (c, clamp = true) => { const t = P.tex(c); if (clamp) t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const memo = new Map(); const uma = (k, fn) => (memo.has(k) ? memo.get(k) : (memo.set(k, fn()), memo.get(k)));
// perfil lateral (x,y) extrudado na largura (z). Pontos: [x,y] ou ['q', cx, cy, x, y]
export const perfil = (pts, w, b = 0.05) => { const s = new THREE.Shape(); pts.forEach((p, i) => { if (p[0] === 'q') s.quadraticCurveTo(p[1], p[2], p[3], p[4]); else if (i === 0) s.moveTo(p[0], p[1]); else s.lineTo(p[0], p[1]); });
  const d = Math.max(0.01, w - 2 * b); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -d / 2); return g; };
// adesivo (plano) — ry 0 olha para +z; PI para -z; PI/2 para +x; -PI/2 para -x
export const adesivo = (parent, tex, w, h, x, y, z, ry = 0, opts = {}) => { const m = add(parent, new THREE.PlaneGeometry(w, h), toon(opts.cor || '#ffffff', { map: tex, transparent: true, alphaTest: 0.4, side: opts.duplo ? THREE.DoubleSide : THREE.FrontSide }), x, y, z, { cast: false });
  m.rotation.set(opts.rx || 0, ry, opts.rz || 0); if (opts.noink !== false) m.userData.noink = true; return m; };
const tubo = (parent, pts, r, mat, seg = 24) => add(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 8), mat, 0, 0, 0);
const barraX = (parent, mat, x0, x1, y, z, r) => { const m = add(parent, cyl(r, r, Math.abs(x1 - x0), 10), mat, (x0 + x1) / 2, y, z); m.rotation.z = PI / 2; return m; };
const barraZ = (parent, mat, z0, z1, y, x, r) => { const m = add(parent, cyl(r, r, Math.abs(z1 - z0), 10), mat, x, y, (z0 + z1) / 2); m.rotation.x = PI / 2; return m; };

// ---------- materiais ----------
export const M = {
  borracha: toon('#1f1f25'), cromo: toon('#e9edf2'), aco: toon('#9ba2ad'), escuro: toon('#2b2b33'), preto: toon('#151519'), branco: toon('#f2f0ea'),
  farol: glowM('#fff4cc'), lanterna: glowM('#e3302a'), pisca: glowM('#ffa526'), re: glowM('#f4f4f4'),
};
const vidroTex = (escuro = false) => uma('vidro' + escuro, () => { const [c, g] = cv(256, 256); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, escuro ? '#2a2f3e' : '#5a7896'); gr.addColorStop(1, escuro ? '#0e1018' : '#1f3248'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.moveTo(40, 0); g.lineTo(110, 0); g.lineTo(30, 256); g.lineTo(-40, 256); g.fill(); g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.moveTo(140, 0); g.lineTo(165, 0); g.lineTo(85, 256); g.lineTo(60, 256); g.fill(); return texDe(c); });
export const vidro = (escuro = false) => uma('vm' + escuro, () => toon('#ffffff', { map: vidroTex(escuro) }));
// vidro transparente (cabines ocas): reflexo em faixas, sem tinta
export const vidroT = () => uma('vidroT', () => { const [c, g] = cv(256, 256); g.fillStyle = 'rgba(110,150,190,0.16)'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.moveTo(50, 0); g.lineTo(110, 0); g.lineTo(40, 256); g.lineTo(-20, 256); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.05)'; g.beginPath(); g.moveTo(150, 0); g.lineTo(170, 0); g.lineTo(100, 256); g.lineTo(80, 256); g.fill(); return new THREE.MeshBasicMaterial({ map: texDe(c), transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide }); });
// perfil com furos (janelas) — casca fina
export const perfilFuros = (pts, furos, esp) => { const s = new THREE.Shape(); pts.forEach((p, i) => { if (p[0] === 'q') s.quadraticCurveTo(p[1], p[2], p[3], p[4]); else if (i === 0) s.moveTo(p[0], p[1]); else s.lineTo(p[0], p[1]); });
  for (const [x0, y0, x1, y1] of furos) { const h = new THREE.Path(); h.moveTo(x0, y0); h.lineTo(x0, y1); h.lineTo(x1, y1); h.lineTo(x1, y0); h.lineTo(x0, y0); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -esp / 2); return g; };

// ---------- texturas pintadas (adesivos, letreiros, cargas) ----------
const txt = (g, s, x, y, size, fill, stroke, lw = 0, font = 'Lilita') => { g.font = `${size}px ${font}, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (lw) { g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); };
const ajusta = (g, s, maxW, size, font = 'Lilita') => { g.font = `${size}px ${font}, sans-serif`; const w = g.measureText(s).width; return w > maxW ? size * maxW / w : size; };
export const TX = {
  viseira: (s, bg = '#1b2a4a', fg = '#f5c63a') => uma('vis' + s + bg, () => { const [c, g] = cv(1024, 160); g.fillStyle = bg; g.fillRect(0, 0, 1024, 160); g.strokeStyle = '#e9edf2'; g.lineWidth = 10; g.strokeRect(5, 5, 1014, 150);
    const sz = ajusta(g, s, 900, 118); txt(g, s, 512, 84, sz, fg, '#5a1010', 12); for (const x of [40, 984]) { g.fillStyle = '#e3302a'; g.beginPath(); g.arc(x, 80, 18, 0, 7); g.fill(); } return texDe(c); }),
  grade: (cor = '#e9edf2', n = 7, emblema = '★') => uma('grade' + cor + n + emblema, () => { const [c, g] = cv(512, 256); g.fillStyle = '#121216'; g.fillRect(0, 0, 512, 256); for (let k = 0; k < n; k++) { const y = 14 + k * (228 / n); const gr = g.createLinearGradient(0, y, 0, y + 228 / n * 0.62); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, cor === '#e9edf2' ? '#8f97a3' : cor); g.fillStyle = gr; g.fillRect(10, y, 492, 228 / n * 0.62); }
    if (emblema) { g.fillStyle = '#f5c63a'; g.beginPath(); g.arc(256, 128, 40, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#121216'; g.stroke(); txt(g, emblema, 256, 132, 52, '#121216'); } return texDe(c); }),
  gradeV: () => uma('gradeV', () => { const [c, g] = cv(512, 256); g.fillStyle = '#121216'; g.fillRect(0, 0, 512, 256); for (let k = 0; k < 16; k++) { const x = 12 + k * 31; const gr = g.createLinearGradient(x, 0, x + 18, 0); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#8f97a3'); g.fillStyle = gr; g.fillRect(x, 8, 18, 240); } return texDe(c); }),
  portaMari: () => uma('portaMari', () => { const [c, g] = cv(1024, 420); g.clearRect(0, 0, 1024, 420);
    g.lineCap = 'round'; for (const [col, dy, lw] of [['#e3302a', 0, 22], ['#f5c63a', 30, 14], ['#ffffff', 52, 6]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(10, 330 + dy); g.bezierCurveTo(300, 250 + dy, 650, 420 + dy, 1014, 300 + dy); g.stroke(); }
    // coroa
    g.fillStyle = '#f5c63a'; g.strokeStyle = '#5a1010'; g.lineWidth = 8; g.beginPath(); g.moveTo(420, 120); g.lineTo(450, 40); g.lineTo(486, 100); g.lineTo(512, 24); g.lineTo(538, 100); g.lineTo(574, 40); g.lineTo(604, 120); g.closePath(); g.fill(); g.stroke();
    txt(g, 'Rainha da Dutra', 512, 196, 112, '#f5c63a', '#3a0c0c', 18); txt(g, 'MARI · BARRA MANSA–GUARULHOS', 512, 270, 40, '#ffffff', '#1b2a4a', 8, 'Nunito'); return texDe(c); }),
  faixa: (cores = ['#e3302a', '#f5c63a', '#ffffff']) => uma('faixa' + cores, () => { const [c, g] = cv(1024, 128); g.clearRect(0, 0, 1024, 128); cores.forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 20 + i * 34); g.lineTo(1024, 6 + i * 34); g.lineTo(1024, 30 + i * 34); g.lineTo(0, 44 + i * 34); g.fill(); }); return texDe(c); }),
  lameiro: (s, fg = '#e9edf2') => uma('lam' + s, () => { const [c, g] = cv(256, 320); g.fillStyle = '#18181c'; g.fillRect(0, 0, 256, 320); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(14, 14, 228, 292);
    const ws = s.split(' '); ws.forEach((w, i) => txt(g, w, 128, 160 + (i - (ws.length - 1) / 2) * 70, ajusta(g, w, 200, 64), fg)); return texDe(c); }),
  refletiva: () => uma('refl', () => { const [c, g] = cv(256, 32); for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#f4f4f4' : '#d8202a'; g.fillRect(k * 32, 0, 32, 32); } const t = P.tex(c); t.wrapT = THREE.ClampToEdgeWrapping; return t; }),
  longo: () => uma('longo', () => { const [c, g] = cv(512, 160); g.fillStyle = '#f5c63a'; g.fillRect(0, 0, 512, 160); g.strokeStyle = '#d8202a'; g.lineWidth = 16; g.strokeRect(8, 8, 496, 144); txt(g, 'CUIDADO', 256, 52, 50, '#111'); txt(g, 'VEÍCULO LONGO', 256, 110, 54, '#111'); return texDe(c); }),
  mercosul: (s) => uma('placa' + s, () => { const [c, g] = cv(400, 130); g.fillStyle = '#f6f6f2'; g.fillRect(0, 0, 400, 130); g.fillStyle = '#1f4fa8'; g.fillRect(0, 0, 400, 30); txt(g, 'BRASIL', 200, 16, 22, '#ffffff', 0, 0, 'Nunito');
    g.strokeStyle = '#222'; g.lineWidth = 6; g.strokeRect(3, 3, 394, 124); txt(g, s, 200, 84, 72, '#151515', 0, 0, 'Nunito'); return texDe(c); }),
  melancia: () => uma('melancia', () => { const [c, g] = cv(256, 128), r = P.rng(41); g.fillStyle = '#4f9a3a'; g.fillRect(0, 0, 256, 128); for (let k = 0; k < 10; k++) { const x0 = k * 25.6 + r() * 6; g.fillStyle = '#245c22'; g.beginPath(); g.moveTo(x0, 0); for (let y = 0; y <= 128; y += 8) g.lineTo(x0 + Math.sin(y * 0.2 + k) * 4 + (r() - 0.5) * 3, y); for (let y = 128; y >= 0; y -= 8) g.lineTo(x0 + 9 + Math.sin(y * 0.2 + k) * 4, y); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, 20, 256, 18); return P.tex(c); }),
  sangue: (seed = 1) => uma('sangue' + seed, () => { const [c, g] = cv(256, 256), r = P.rng(seed * 13 + 5); g.clearRect(0, 0, 256, 256);
    const blob = (x, y, rr, col) => { g.fillStyle = col; g.beginPath(); for (let k = 0; k <= 16; k++) { const a = k / 16 * PI * 2, q = rr * (0.7 + r() * 0.5); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
    blob(128, 128, 70, '#7a1018'); blob(118, 120, 52, '#9c1a24'); for (let k = 0; k < 14; k++) { const a = r() * PI * 2, d = 70 + r() * 50; blob(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 4 + r() * 10, '#8a1620'); }
    g.fillStyle = 'rgba(255,190,190,0.35)'; g.beginPath(); g.ellipse(100, 100, 16, 8, -0.6, 0, 7); g.fill(); return texDe(c); }),
  mao: () => uma('mao', () => { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256); g.fillStyle = 'rgba(138,22,32,0.9)'; g.beginPath(); g.ellipse(128, 160, 52, 60, 0, 0, 7); g.fill();
    for (const [x, y, a] of [[70, 80, -0.5], [104, 52, -0.15], [140, 48, 0.1], [174, 64, 0.35], [196, 140, 1.1]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 14, 40, 0, 0, 7); g.fill(); g.restore(); }
    for (let k = 0; k < 4; k++) { g.fillRect(96 + k * 20, 200, 6, 30 + k * 12); } return texDe(c); }),
  geloPolar: () => uma('geloPolar', () => { const [c, g] = cv(1024, 460); const gr = g.createLinearGradient(0, 0, 0, 460); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#bfe2f5'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 460);
    g.fillStyle = '#1f4f9a'; g.fillRect(0, 392, 1024, 68); g.fillStyle = '#e3302a'; g.fillRect(0, 380, 1024, 12);
    for (const [x, y, s, a] of [[90, 130, 70, 0.2], [170, 220, 54, -0.3], [70, 280, 44, 0.5], [930, 140, 66, -0.2], [880, 250, 50, 0.4]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(170,220,245,0.95)'; g.fillRect(-s / 2, -s / 2, s, s); g.strokeStyle = '#1f4f9a'; g.lineWidth = 6; g.strokeRect(-s / 2, -s / 2, s, s); g.fillStyle = '#ffffff'; g.fillRect(-s / 2 + 8, -s / 2 + 8, s * 0.25, s * 0.12); g.restore(); }
    // pinguim
    g.save(); g.translate(810, 200); g.fillStyle = '#1a1a22'; g.beginPath(); g.ellipse(0, 20, 52, 74, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 34, 34, 56, 0, 0, 7); g.fill(); g.beginPath(); g.arc(-14, -24, 9, 0, 7); g.arc(14, -24, 9, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(-12, -22, 4, 0, 7); g.arc(16, -22, 4, 0, 7); g.fill();
    g.fillStyle = '#f5a524'; g.beginPath(); g.moveTo(-10, -10); g.lineTo(10, -10); g.lineTo(0, 6); g.fill(); g.fillStyle = '#e3302a'; g.fillRect(-36, -2, 72, 14); g.restore();
    txt(g, 'GELO POLAR', 470, 150, 150, '#1f4f9a', '#ffffff', 22); txt(g, 'PÉ-DE-CHUMBO', 470, 272, 74, '#e3302a', '#ffffff', 14); txt(g, 'GELO EM CUBO · EM BARRA · 40 ANOS DE DUTRA', 512, 426, 34, '#ffffff', 0, 0, 'Nunito'); return texDe(c); }),
  boiBom: () => uma('boiBom', () => { const [c, g] = cv(1024, 400); g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, 1024, 400); g.fillStyle = '#c8222c'; g.fillRect(0, 300, 1024, 64); g.fillStyle = '#1a1a1e'; g.fillRect(0, 364, 1024, 10);
    g.save(); g.translate(170, 160); g.fillStyle = '#fff'; g.strokeStyle = '#1a1a1e'; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 110, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#c8222c'; g.beginPath(); g.arc(0, 0, 96, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 10, 50, 58, 0, 0, 7); g.fill(); g.fillStyle = '#f2b8b8'; g.beginPath(); g.ellipse(0, 46, 38, 22, 0, 0, 7); g.fill(); g.fillStyle = '#1a1a1e'; g.beginPath(); g.arc(-14, 44, 5, 0, 7); g.arc(14, 44, 5, 0, 7); g.arc(-20, -4, 7, 0, 7); g.arc(20, -4, 7, 0, 7); g.fill();
    g.fillStyle = '#f5e6c8'; g.beginPath(); g.moveTo(-44, -30); g.quadraticCurveTo(-90, -44, -84, -84); g.quadraticCurveTo(-70, -50, -36, -44); g.fill(); g.beginPath(); g.moveTo(44, -30); g.quadraticCurveTo(90, -44, 84, -84); g.quadraticCurveTo(70, -50, 36, -44); g.fill(); g.restore();
    txt(g, 'BOI BOM', 630, 130, 168, '#c8222c', '#ffffff', 16); txt(g, 'CARNES SELECIONADAS · RESENDE-RJ', 630, 240, 44, '#1a1a1e', 0, 0, 'Nunito'); txt(g, 'TRANSPORTE REFRIGERADO −18 °C', 512, 332, 40, '#ffffff', 0, 0, 'Nunito'); return texDe(c); }),
  vip: (fundo = true) => uma('vip' + fundo, () => { const [c, g] = cv(1024, 360); if (fundo) { g.fillStyle = '#4a1f7a'; g.fillRect(0, 0, 1024, 360); } else g.clearRect(0, 0, 1024, 360);
    g.save(); g.translate(150, 180); g.fillStyle = '#f2c14e'; g.strokeStyle = '#2a0f45'; g.lineWidth = 10; g.beginPath(); g.moveTo(0, -120); g.lineTo(100, -80); g.lineTo(90, 40); g.quadraticCurveTo(60, 110, 0, 140); g.quadraticCurveTo(-60, 110, -90, 40); g.lineTo(-100, -80); g.closePath(); g.fill(); g.stroke(); txt(g, 'V', 0, 10, 150, '#4a1f7a'); g.restore();
    txt(g, 'ZONA SEGURA', 610, 130, 118, '#f2c14e', '#2a0f45', 14); txt(g, 'V I P', 610, 250, 120, '#ffffff', '#2a0f45', 14); return texDe(c); }),
  caixasSom: () => uma('caixas', () => { const [c, g] = cv(512, 512); g.fillStyle = '#1a1a20'; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = 64 + x * 128, cy = 64 + y * 128; g.fillStyle = '#26262e'; g.fillRect(cx - 60, cy - 60, 120, 120); g.strokeStyle = '#0c0c10'; g.lineWidth = 4; g.strokeRect(cx - 60, cy - 60, 120, 120);
      const gr = g.createRadialGradient(cx - 10, cy - 12, 4, cx, cy, 48); gr.addColorStop(0, '#6a6a78'); gr.addColorStop(0.5, '#2c2c34'); gr.addColorStop(1, '#101014'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 48, 0, 7); g.fill(); g.fillStyle = '#4a4a56'; g.beginPath(); g.arc(cx, cy, 14, 0, 7); g.fill(); g.strokeStyle = '#8a8a98'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 48, 0, 7); g.stroke(); }
    return P.tex(c); }),
  led: (s, cor = '#ffd23a', bg = '#0c0a14') => uma('led' + s + cor, () => { const [c, g] = cv(2048, 256); g.fillStyle = bg; g.fillRect(0, 0, 2048, 256); const sz = ajusta(g, s, 1900, 190); txt(g, s, 1024, 134, sz, cor, '#ff3a7a', 10);
    g.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = 0; y < 256; y += 8) g.fillRect(0, y, 2048, 3); for (let x = 0; x < 2048; x += 8) g.fillRect(x, 0, 3, 256); return texDe(c); }),
  confete: (bg = '#5b2a86') => uma('conf' + bg, () => { const [c, g] = cv(512, 512), r = P.rng(9); g.fillStyle = bg; g.fillRect(0, 0, 512, 512); const cols = ['#f5c63a', '#e3302a', '#3d8fd6', '#58a845', '#ff8ac0', '#ffffff'];
    for (let k = 0; k < 220; k++) { g.fillStyle = cols[k % cols.length]; g.save(); g.translate(r() * 512, r() * 512); g.rotate(r() * 3); g.fillRect(-7, -3, 14, 6); g.restore(); } return P.tex(c); }),
  bau: (s, sub = '', bg = '#e3302a', fg = '#ffffff') => uma('bau' + s + sub + bg, () => { const [c, g] = cv(512, 512); g.fillStyle = bg; g.fillRect(0, 0, 512, 512); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(20, 20, 472, 472);
    txt(g, s, 256, sub ? 220 : 256, ajusta(g, s, 430, 150), fg, '#00000055', 10); if (sub) txt(g, sub, 256, 340, ajusta(g, sub, 420, 56, 'Nunito'), fg, 0, 0, 'Nunito'); return texDe(c); }),
  sujeira: () => uma('sujeira', () => { const [c, g] = cv(256, 256), r = P.rng(17); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(90,70,50,0)'); gr.addColorStop(0.55, 'rgba(90,70,50,0.05)'); gr.addColorStop(1, 'rgba(70,52,36,0.6)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 300; k++) { const y = 256 - Math.pow(r(), 2) * 160; g.fillStyle = `rgba(70,52,36,${0.2 + r() * 0.4})`; g.fillRect(r() * 256, y, 1 + r() * 3, 1 + r() * 3); } return texDe(c); }),
};

// ---------- peças ----------
// roda de caminhão/carro: pneu com ombro arredondado, aro rebaixado, cubo e porcas (ambos os lados)
export const rodaV3 = (parent, x, y, z, r = 0.52, w = 0.32, { aro = M.cromo, porcas = 8, raios = 0, aroK = 0.6, garras = r > 0.4 } = {}) => {
  const g = grp(parent, x, y, z); const pn = add(g, cyl(r, r, w * 0.78, 28), M.borracha); pn.rotation.x = PI / 2;
  for (const s of [-1, 1]) { add(g, new THREE.TorusGeometry(r - w * 0.12, w * 0.12, 6, 28), M.borracha, 0, 0, s * w * 0.38);
    const a = add(g, cyl(r * aroK, r * aroK, 0.02, 24), aro, 0, 0, s * w * 0.42); a.rotation.x = PI / 2;
    const cb = add(g, cyl(r * 0.2, r * 0.24, 0.08, 12), M.aco, 0, 0, s * w * 0.46); cb.rotation.x = PI / 2;
    for (let k = 0; k < porcas; k++) { const t = k / porcas * PI * 2; const p = add(g, cyl(0.025, 0.025, 0.05, 6), M.escuro, Math.cos(t) * r * 0.32, Math.sin(t) * r * 0.32, s * w * 0.46, { cast: false }); p.rotation.x = PI / 2; }
    for (let k = 0; k < raios; k++) { const t = k / raios * PI * 2; const sp = add(g, box(r * aroK * 0.9, 0.05, 0.03), aro, Math.cos(t) * r * aroK * 0.45, Math.sin(t) * r * aroK * 0.45, s * w * 0.43); sp.rotation.z = t; } }
  if (garras) for (let k = 0; k < 20; k++) { const t = k / 20 * PI * 2; const b = add(g, box(0.07, 0.04, w * 0.7), M.borracha, Math.cos(t) * (r + 0.005), Math.sin(t) * (r + 0.005), 0, { cast: false }); b.rotation.z = t; } // garras
  return g; };
const paralama = (parent, x, y, z, r, w, mat = M.preto) => { const m = add(parent, new THREE.CylinderGeometry(r, r, w, 20, 1, true, PI / 2, PI), mat, x, y, z); m.rotation.x = PI / 2; m.material = toon(mat.color.getStyle(), { side: THREE.DoubleSide }); return m; };
const farolRet = (parent, x, y, z, w, h, mat = M.farol) => { add(parent, box(0.06, h + 0.06, w + 0.06), M.cromo, x, y, z); add(parent, box(0.03, h, w), mat, x + 0.025, y, z, { cast: false }); };
const farolRedondo = (parent, x, y, z, r, mat = M.farol) => { const a = add(parent, cyl(r * 1.15, r * 1.25, 0.14, 18), M.cromo, x, y, z); a.rotation.z = PI / 2; const b = add(parent, cyl(r, r, 0.04, 18), mat, x + 0.07, y, z, { cast: false }); b.rotation.z = PI / 2; };
const espelho = (parent, x, y, z, s, h = 0.6) => { barraZ(parent, M.escuro, z, z + s * 0.32, y + h * 0.35, x - 0.05, 0.022); barraZ(parent, M.escuro, z, z + s * 0.32, y - h * 0.35, x - 0.05, 0.022);
  add(parent, rbox(0.08, h, 0.24, 0.04), M.escuro, x, y, z + s * 0.36); add(parent, box(0.01, h * 0.9, 0.2), vidro(), x + 0.045, y, z + s * 0.36, { cast: false }); };
const placaTraseira = (parent, x, y, z, s, ry = -PI / 2) => { adesivo(parent, TX.mercosul(s), 0.4, 0.13, x, y, z, ry); };
const lameiro = (parent, x, y, z, s, frente = false) => { const t = TX.lameiro(s); add(parent, box(0.02, 0.62, 0.56), [M.preto, toon('#fff', { map: t }), M.preto, M.preto, M.preto, M.preto], x, y, z, { cast: false }); };
const chassi = (parent, x0, x1, y = 0.95, larg = 0.9) => { for (const s of [-1, 1]) add(parent, box(x1 - x0, 0.26, 0.12), M.escuro, (x0 + x1) / 2, y, s * larg / 2); for (let x = x0 + 0.3; x < x1; x += 1.2) add(parent, box(0.1, 0.18, larg), M.escuro, x, y, 0); };

// ---------- cabine frontal (cara-chata) genérica: Saudade, Boi Bom, trio ----------
export const cabineFrontal = (parent, { cor = '#23478c', cor2 = '#f5c63a', visor = 'SAUDADE', visorBg = '#1b2a4a', visorFg = '#f5c63a', porta = null, buzinas = true, defletor = true, alt = 3.9, lameiroTxt = 'DEUS É FIEL', emblema = '★', oca = false } = {}) => {
  const g = new THREE.Group(); parent.add(g); const c = toon(cor), c2 = toon(cor2), W = 2.45;
  const h = alt;
  const pf = [[0.55, 1.25], [3.0, 1.25], [3.06, 1.55], [3.08, 2.45], [2.98, h - 0.4], ['q', 2.95, h - 0.05, 2.62, h - 0.02], [0.8, h], ['q', 0.55, h, 0.55, h - 0.2]];
  const vid = { lados: {}, leito: {} }; const VD = oca ? vidroT : vidro;
  if (!oca) add(g, perfil(pf, W, 0.06), c, 0, 0, 0);
  else { // casca oca: laterais com furo das janelas + teto/fundo + frente + testeira + piso (dá pra ver dentro e de dentro pra fora)
    for (const s of [-1, 1]) add(g, perfilFuros(pf, [[1.86, 2.56, 2.84, 3.44], [0.76, 2.91, 1.24, 3.39]], 0.07), c, 0, 0, s * (W / 2 - 0.035));
    add(g, perfil([[0.55, 1.25], [0.63, 1.25], [0.63, h - 0.2], ['q', 0.63, h - 0.07, 0.8, h - 0.07], [2.62, h - 0.09], [2.62, h - 0.02], [0.8, h], ['q', 0.55, h, 0.55, h - 0.2]], W - 0.12, 0), c, 0, 0, 0);
    add(g, perfil([[2.92, 1.25], [3.0, 1.25], [3.06, 1.55], [3.08, 2.45], [2.92, 2.45]], W - 0.12, 0), c, 0, 0, 0);
    add(g, perfil([[2.5, h - 0.44], [2.98, h - 0.4], ['q', 2.95, h - 0.05, 2.62, h - 0.02], [2.5, h - 0.03]], W - 0.12, 0), c, 0, 0, 0);
    add(g, box(2.4, 0.06, W - 0.12), M.preto, 1.78, 1.28, 0); }
  // vidros
  const pb = add(g, box(0.04, h - 2.85 - 0.05, W - 0.25), VD(), 3.1, (2.45 + h - 0.4) / 2 + 0.02, 0, { cast: false }); pb.rotation.z = Math.atan2(0.1, h - 0.4 - 2.45);
  add(g, box(0.05, h - 2.85, 0.07), c, 3.12, (2.45 + h - 0.4) / 2, 0); // coluna central
  vid.pb = pb; if (oca) pb.userData.ndSkip = true;
  for (const s of [-1, 1]) { vid.lados[s] = add(g, box(1.0, h - 3.0, 0.02), VD(), 2.35, (2.55 + h - 0.45) / 2, s * (W / 2 + 0.01), { cast: false }); vid.leito[s] = add(g, box(0.5, 0.5, 0.02), oca ? VD() : vidro(true), 1.0, h - 0.75, s * (W / 2 + 0.01), { cast: false }); if (oca) vid.lados[s].userData.ndSkip = vid.leito[s].userData.ndSkip = true;
    // vinco da porta + maçaneta + degraus
    for (const [w, hh, x, y] of [[1.42, 0.03, 2.22, 1.32], [1.42, 0.03, 2.22, h - 0.32], [0.03, h - 1.62, 1.52, (1.32 + h - 0.32) / 2], [0.03, h - 1.62, 2.93, (1.32 + h - 0.32) / 2]]) add(g, box(w, hh, 0.02), M.escuro, x, y, s * (W / 2 + 0.012), { cast: false });
    add(g, box(0.2, 0.05, 0.04), M.cromo, 1.72, 2.35, s * (W / 2 + 0.03));
    for (const [y, dx] of [[0.62, 0], [0.98, 0.04]]) { add(g, box(0.62, 0.05, 0.3), M.aco, 2.2 + dx, y, s * (W / 2 - 0.08)); add(g, box(0.62, 0.1, 0.03), M.escuro, 2.2 + dx, y - 0.04, s * (W / 2 + 0.06)); }
    adesivo(g, TX.faixa(), 2.6, 0.32, 1.8, 1.55, s * (W / 2 + 0.011), s > 0 ? 0 : PI);
    if (porta) adesivo(g, porta, 1.3, 0.54, 2.2, 2.0, s * (W / 2 + 0.013), s > 0 ? 0 : PI);
    espelho(g, 3.2, h - 1.0, s * (W / 2), s); }
  // frente: grade, para-choque, faróis, viseira
  adesivo(g, TX.grade('#e9edf2', 7, emblema), 1.9, 0.82, 3.16, 1.98, 0, PI / 2);
  add(g, box(0.38, 0.42, W + 0.16), M.aco, 3.14, 1.04, 0); add(g, box(0.06, 0.12, W + 0.18), M.cromo, 3.34, 1.2, 0); add(g, box(0.3, 0.16, W - 0.2), M.preto, 3.05, 0.74, 0);
  for (const s of [-1, 1]) { farolRet(g, 3.33, 1.02, s * 0.95, 0.42, 0.16); farolRet(g, 3.33, 1.02, s * 0.52, 0.28, 0.16, M.pisca); }
  const vis = add(g, box(0.55, 0.3, W + 0.2), [toon('#ffffff', { map: TX.viseira(visor, visorBg, visorFg) }), c, c, c, c, c], 3.12, h - 0.12, 0); vis.rotation.z = -0.32;
  // teto: luzes de milha + buzinas a ar + defletor
  add(g, box(0.12, 0.12, 1.9), M.cromo, 2.75, h + 0.08, 0); for (let k = 0; k < 4; k++) farolRedondo(g, 2.82, h + 0.2, -0.75 + k * 0.5, 0.08);
  const buz = []; if (buzinas) for (const s of [-1, 1]) { const b = add(g, new THREE.CylinderGeometry(0.035, 0.14, 0.9, 16, 1, true), toon('#e9edf2', { side: THREE.DoubleSide }), 2.1, h + 0.16, s * 0.32); b.rotation.z = PI / 2; buz.push(b); barraX(g, M.cromo, 1.55, 1.7, h + 0.16, s * 0.32, 0.05); }
  if (defletor) { add(g, perfil([[0.6, h - 0.02], [2.3, h - 0.02], ['q', 1.4, h + 0.25, 0.62, h + 0.78]], W - 0.1, 0.04), c, 0, 0, 0); adesivo(g, TX.faixa([cor2, '#ffffff']), 1.4, 0.3, 1.0, h + 0.3, (W - 0.1) / 2 + 0.045, 0); adesivo(g, TX.faixa([cor2, '#ffffff']), 1.4, 0.3, 1.0, h + 0.3, -(W - 0.1) / 2 - 0.045, PI); }
  // chassi, tanques, escapes, quinta roda, rodas
  chassi(g, -3.7, 3.0); for (const s of [-1, 1]) { const t = add(g, cyl(0.34, 0.34, 0.95, 20), M.cromo, -0.22, 0.85, s * 1.02); t.rotation.z = PI / 2; for (const dx of [-0.32, 0.32]) { const cinta = add(g, cyl(0.36, 0.36, 0.06, 20), M.preto, -0.22 + dx, 0.85, s * 1.02); cinta.rotation.z = PI / 2; }
    add(g, cyl(0.085, 0.085, h + 0.7 - 1.25, 12), M.cromo, 0.38, (1.25 + h + 0.7) / 2, s * 1.1); add(g, box(0.24, 1.1, 0.04), M.aco, 0.38, h - 0.6, s * 1.19); add(g, cyl(0.09, 0.085, 0.16, 12), M.cromo, 0.36, h + 0.75, s * 1.1).rotation.z = 0.5; }
  add(g, cyl(0.62, 0.62, 0.1, 24), M.escuro, -1.85, 1.24, 0);
  const rodas = [rodaV3(g, 2.3, 0.53, 1.07), rodaV3(g, 2.3, 0.53, -1.07)]; paralama(g, 2.3, 0.55, 1.07, 0.66, 0.42); paralama(g, 2.3, 0.55, -1.07, 0.66, 0.42);
  for (const x of [-1.25, -2.55]) for (const s of [-1, 1]) { rodas.push(rodaV3(g, x, 0.53, s * 0.82, 0.53, 0.3), rodaV3(g, x, 0.53, s * 1.14, 0.53, 0.3)); }
  for (const s of [-1, 1]) { add(g, box(2.4, 0.05, 0.7), M.preto, -1.9, 1.2, s * 0.98); lameiro(g, -3.2, 0.62, s * 0.98, lameiroTxt); add(g, box(0.06, 0.1, 0.28), M.lanterna, -3.72, 0.95, s * 0.75, { cast: false }); }
  g.userData.buzinas = buz; g.userData.rodas = rodas; g.userData.vidros = vid; return g; };

// ---------- carreta (semirreboque) ----------
// tipo: 'melancia' (grade de madeira + carga), 'bau' (fechado, tex nos lados), 'palco' (trio). Frente em x=0, vai até -L.
const refl = (n) => { const t = TX.refletiva().clone(); t.repeat.set(n, 1); t.needsUpdate = true; return t; };
export const carreta = (parent, { L = 9.2, tipo = 'melancia', tex = null, cor = '#3a3d46', seed = 1, longo = false, eixos = 3, h = 2.7, carga = 1, traseira = true } = {}) => {
  const g = new THREE.Group(); parent.add(g); const r = P.rng(seed * 31 + 7); const W = 2.55, base = toon(cor);
  add(g, box(L, 0.24, W), base, -L / 2, 1.45, 0); chassi(g, -L, 0, 1.18, 1.0);
  for (const s of [-1, 1]) { adesivo(g, refl(Math.round(L / 2)), L - 0.2, 0.08, -L / 2, 1.42, s * (W / 2 + 0.005), s > 0 ? 0 : PI); add(g, box(0.1, 0.55, 0.1), M.escuro, -2.0, 0.85, s * 0.6); add(g, box(0.3, 0.04, 0.3), M.escuro, -2.0, 0.56, s * 0.6); }
  const xs = []; for (let k = 0; k < eixos; k++) xs.push(-L + 0.95 + k * 1.3); const rodas = [];
  for (const x of xs) for (const s of [-1, 1]) { rodas.push(rodaV3(g, x, 0.53, s * 0.82, 0.53, 0.3), rodaV3(g, x, 0.53, s * 1.14, 0.53, 0.3)); add(g, box(1.2, 0.04, 0.72), M.preto, x, 1.18, s * 0.98); }
  for (const s of [-1, 1]) { lameiro(g, xs[0] - 0.62, 0.62, s * 0.98, 'FÉ EM DEUS'); }
  // para-choque traseiro listrado + lanternas
  if (traseira) { add(g, box(0.12, 0.2, W - 0.3), M.escuro, -L - 0.05, 0.72, 0); adesivo(g, refl(4), W - 0.4, 0.14, -L - 0.115, 0.72, 0, -PI / 2);
  for (const s of [-1, 1]) { add(g, box(0.06, 0.14, 0.34), M.lanterna, -L - 0.02, 1.3, s * 0.95, { cast: false }); add(g, box(0.06, 0.1, 0.16), M.pisca, -L - 0.02, 1.3, s * 0.65, { cast: false }); }
  if (longo) adesivo(g, TX.longo(), 1.0, 0.31, -L - 0.03, 1.05, 0, -PI / 2);
  placaTraseira(g, -L - 0.12, 0.98, 0.7, 'SDD7E26'); }
  if (tipo === 'melancia') {
    const madeira = toon('#ffffff', { map: P.tex(P.planks(seed + 3), L / 3, 1) }); const hh = 1.15;
    for (const s of [-1, 1]) { add(g, box(L, hh, 0.07), madeira, -L / 2, 1.57 + hh / 2, s * (W / 2 - 0.04)); for (let x = -0.15; x > -L; x -= 1.15) add(g, box(0.1, hh + 0.2, 0.12), M.escuro, x, 1.57 + hh / 2 + 0.05, s * (W / 2 + 0.02)); add(g, box(L, 0.07, 0.12), M.escuro, -L / 2, 1.57 + hh + 0.06, s * (W / 2 + 0.02)); }
    add(g, box(0.08, hh + 0.5, W), madeira, -0.04, 1.57 + (hh + 0.5) / 2, 0); add(g, box(0.07, hh, W - 0.1), madeira, -L + 0.04, 1.57 + hh / 2, 0);
    for (let k = 0; k < 5; k++) add(g, box(0.1, hh + 0.55, 0.08), M.escuro, -0.1, 1.57 + (hh + 0.55) / 2, -1.1 + k * 0.55);
    // melancias (instanciadas): monte mais alto no meio
    const geo = new THREE.SphereGeometry(0.2, 14, 10); geo.scale(1.35, 1, 1); const mat = toon('#ffffff', { map: TX.melancia() });
    const lst = []; const nx = Math.floor((L - 0.4) / 0.5), nz = 5;
    for (let l = 0; l < 6; l++) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const fx = i / (nx - 1), fz = j / (nz - 1); const alto = Math.sin(fx * PI) * 0.6 + Math.sin(fz * PI) * 0.6; if (l > 1.4 + alto * 2.4 * carga || (l > 0 && carga < 0.3)) continue;
      lst.push([-0.35 - i * 0.5 - (l % 2) * 0.25 + (r() - 0.5) * 0.1, 1.79 + l * 0.34 + (r() - 0.5) * 0.04, -1.0 + j * 0.5 + (l % 2) * 0.12 + (r() - 0.5) * 0.1, r() * PI, (r() - 0.5) * 0.5]); }
    const im = new THREE.InstancedMesh(geo, mat, lst.length); const o = new THREE.Object3D(); lst.forEach(([x, y, z, a, b], i) => { o.position.set(x, y, z); o.rotation.set(b, a, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow = im.receiveShadow = true; dyn(im); g.add(im); g.userData.melancias = im;
  } else if (tipo === 'bau') {
    const W2 = W, corpo = []; // baú: painéis (oco por dentro para ver a carga)
    const pinta = toon('#f4f2ec'); const lado = tex ? toon('#ffffff', { map: tex }) : pinta;
    for (const s of [-1, 1]) corpo.push(add(g, box(L, h, 0.06), [pinta, pinta, pinta, pinta, s > 0 ? lado : pinta, s > 0 ? pinta : lado], -L / 2, 1.57 + h / 2, s * (W2 / 2 - 0.03)));
    add(g, box(L, 0.08, W2), pinta, -L / 2, 1.57 + h, 0); add(g, box(0.06, h, W2), pinta, -0.03, 1.57 + h / 2, 0);
    for (let x = -0.4; x > -L; x -= 0.9) for (const s of [-1, 1]) add(g, box(0.05, h, 0.03), toon('#d8d6cf'), x, 1.57 + h / 2, s * (W2 / 2 + 0.005), { cast: false });
    for (const s of [-1, 1]) add(g, box(L, 0.08, 0.06), M.aco, -L / 2, 1.57 + h, s * (W2 / 2)); add(g, box(0.08, 0.1, W2), M.aco, -0.02, 1.57 + h, 0);
    // portas traseiras
    const portas = []; for (const s of [-1, 1]) { const p = grp(g, -L, 1.57, s * W2 / 2); const f = add(p, box(0.06, h, W2 / 2), pinta, -0.03, h / 2, -s * W2 / 4); for (const dz of [0.35, 0.85]) add(p, cyl(0.025, 0.025, h - 0.1, 8), M.cromo, -0.08, h / 2, -s * dz); add(p, box(0.02, h - 0.2, W2 / 2 - 0.2), toon('#e4e2dc'), -0.065, h / 2, -s * W2 / 4); portas.push(p); dyn(p); }
    g.userData.portas = portas; g.userData.abrir = (t) => portas.forEach((p, i) => (p.rotation.y = (i ? 1 : -1) * t * PI * 0.92));
  }
  g.userData.rodas = rodas; return g; };

// ---------- o bitrem SAUDADE (cavalo + 2 carretas de melancia, 9 eixos) ----------
export const bitremSaudade = (parent, { acoplado = true, carga = 1 } = {}) => {
  const g = new THREE.Group(); parent.add(g);
  const cav = cabineFrontal(g, { cor: '#23478c', porta: TX.portaMari(), visor: 'SAUDADE', lameiroTxt: 'DEUS É FIEL' });
  const c1 = carreta(g, { L: 9.0, seed: 1, cor: '#2c3550', carga, traseira: false }); c1.position.x = -0.75;
  c1.traverse(() => {}); add(g, box(0.7, 0.18, 0.3), M.escuro, -10.0, 1.2, 0); // engate entre as carretas
  const c2 = carreta(g, { L: 9.0, seed: 2, cor: '#2c3550', longo: true, carga }); c2.position.x = -10.05; c2.position.y = 0;
  if (!acoplado) { c1.visible = c2.visible = false; }
  g.userData = { cavalo: cav, c1, c2, buzinas: cav.userData.buzinas, dyn: false }; return g; };

// ---------- caminhão de gelo do Tião (bicudo, baú térmico) ----------
export const caminhaoGelo = (parent, { abertas = 0, sangue = false, gelo = 1, oca = false } = {}) => {
  const g = new THREE.Group(); parent.add(g); const az = toon('#3b7cc4'), br = toon('#f4f2ec'), W = 2.2;
  chassi(g, -5.5, 3.9, 0.85, 0.9);
  // cabine arredondada
  const pf = [[0.0, 1.15], [1.65, 1.15], [1.66, 2.0], [1.52, 2.9], ['q', 1.45, 3.15, 1.2, 3.15], [0.2, 3.15], ['q', 0.0, 3.15, 0.0, 2.9]]; const VD = oca ? vidroT : vidro; const vid = { lados: {} };
  if (!oca) add(g, perfil(pf, W, 0.07), az, 0, 0, 0);
  else { for (const s of [-1, 1]) add(g, perfilFuros(pf, [[0.53, 2.16, 1.37, 2.8]], 0.07), az, 0, 0, s * (W / 2 - 0.035));
    add(g, box(0.07, 1.75, W - 0.12), az, 0.035, 2.025, 0); add(g, perfil([[1.58, 1.15], [1.65, 1.15], [1.66, 2.0], [1.58, 2.0]], W - 0.12, 0), az, 0, 0, 0);
    add(g, box(1.6, 0.05, W - 0.12), M.preto, 0.82, 1.18, 0); }
  add(g, perfil([[0.05, 2.95], [1.4, 2.95], ['q', 1.45, 3.17, 1.2, 3.18], [0.2, 3.18], ['q', 0.05, 3.18, 0.05, 2.95]], W + 0.02, 0.07), br, 0, 0.02, 0); // teto branco
  for (const s of [-1, 1]) { add(g, box(1.0, 0.07, 0.02), br, 0.9, 2.02, s * (W / 2 + 0.01), { cast: false }); const jv = add(g, box(0.85, 0.65, 0.02), VD(), 0.95, 2.48, s * (W / 2 + 0.008), { cast: false }); vid.lados[s] = jv; if (oca) jv.userData.ndSkip = true;
    for (const [w, hh, x, y] of [[1.25, 0.03, 0.85, 1.22], [0.03, 1.75, 0.25, 2.08], [0.03, 1.75, 1.47, 2.08]]) add(g, box(w, hh, 0.02), M.escuro, x, y, s * (W / 2 + 0.011), { cast: false });
    add(g, box(0.16, 0.05, 0.04), M.cromo, 0.4, 1.95, s * (W / 2 + 0.03)); espelho(g, 1.72, 2.4, s * (W / 2), s, 0.42);
    add(g, box(0.5, 0.06, 0.32), M.aco, 0.9, 0.82, s * (W / 2 - 0.02)); }
  for (const s of [-1, 1]) { const pb = add(g, box(0.04, 0.72, W / 2 - 0.18), VD(), 1.67, 2.5, s * (W / 4 + 0.02), { cast: false }); pb.rotation.z = 0.15; (vid.pb = vid.pb || []).push(pb); if (oca) pb.userData.ndSkip = true; }
  const tst = add(g, box(0.34, 0.22, 1.8), [toon('#ffffff', { map: TX.viseira('PÉ-DE-CHUMBO', '#f4f2ec', '#1f4f9a') }), br, br, br, br, br], 1.52, 3.12, 0); tst.rotation.z = -0.25;
  // capô bicudo + paralamas
  add(g, perfil([[1.6, 1.35], [3.75, 1.35], [3.82, 1.55], ['q', 3.86, 2.0, 3.55, 2.05], ['q', 2.6, 2.12, 1.6, 2.15]], 1.25, 0.08), az, 0, 0, 0);
  add(g, box(2.0, 0.04, 0.05), M.cromo, 2.6, 2.13, 0); // friso
  for (const s of [-1, 1]) { add(g, perfil([[2.15, 0.95], [2.35, 0.95], ['q', 2.42, 1.3, 2.98, 1.32], ['q', 3.6, 1.3, 3.72, 0.95], [3.92, 0.95], ['q', 3.85, 1.55, 2.98, 1.56], ['q', 2.15, 1.55, 2.15, 0.95]], 0.5, 0.04), az, 0, 0, s * 0.86);
    farolRedondo(g, 3.5, 1.7, s * 0.86, 0.15); add(g, box(1.2, 0.05, 0.4), M.preto, 1.3, 0.98, s * 0.9); for (let k = 0; k < 3; k++) add(g, box(0.36, 0.02, 0.02), M.cromo, 2.2 + k * 0.08, 1.75 - k * 0.07, s * 0.63, { cast: false }); }
  adesivo(g, TX.gradeV(), 1.05, 0.58, 3.87, 1.72, 0, PI / 2); add(g, box(0.06, 0.66, 0.06), M.cromo, 3.88, 1.72, 0.55); add(g, box(0.06, 0.66, 0.06), M.cromo, 3.88, 1.72, -0.55); add(g, box(0.06, 0.06, 1.16), M.cromo, 3.88, 2.04, 0);
  add(g, box(0.18, 0.24, 2.3), M.cromo, 3.98, 0.95, 0); for (const s of [-1, 1]) add(g, box(0.12, 0.3, 0.12), M.escuro, 3.85, 0.95, s * 0.5);
  const rodas = []; for (const s of [-1, 1]) rodas.push(rodaV3(g, 2.98, 0.5, s * 0.86, 0.5, 0.3));
  for (const s of [-1, 1]) { rodas.push(rodaV3(g, -3.6, 0.5, s * 0.74, 0.5, 0.28), rodaV3(g, -3.6, 0.5, s * 1.04, 0.5, 0.28)); add(g, box(1.3, 0.05, 0.66), M.preto, -3.6, 1.08, s * 0.92); lameiro(g, -4.25, 0.6, s * 0.92, 'FÉ EM DEUS'); }
  // baú térmico oco (carga de gelo visível com as portas abertas)
  const B = grp(g, -0.15, 0, 0); const L = 5.3, hb = 2.35, Wb = 2.5, branco = toon('#f4f2ec'), lado = toon('#ffffff', { map: TX.geloPolar() }), dentro = toon('#cfd6dc');
  add(B, box(L, 0.12, Wb), M.escuro, -L / 2, 1.2, 0);
  for (const s of [-1, 1]) add(B, box(L, hb, 0.08), [branco, branco, branco, branco, s > 0 ? lado : dentro, s > 0 ? dentro : lado], -L / 2, 1.26 + hb / 2, s * (Wb / 2 - 0.04));
  add(B, box(L, 0.08, Wb), branco, -L / 2, 1.26 + hb, 0); add(B, box(0.08, hb, Wb), branco, -0.04, 1.26 + hb / 2, 0); add(B, box(L - 0.1, 0.02, Wb - 0.2), dentro, -L / 2, 1.27, 0);
  for (const s of [-1, 1]) { add(B, box(L, 0.07, 0.06), M.aco, -L / 2, 1.26 + hb, s * Wb / 2); add(B, box(L, 0.07, 0.06), M.aco, -L / 2, 1.27, s * Wb / 2); }
  const fr = add(B, box(0.26, 0.6, 1.7), [toon('#ffffff', { map: TX.gradeV() }), M.branco, M.branco, M.branco, M.branco, M.branco], 0.12, 3.32, 0); add(B, box(0.02, 0.1, 1.2), M.escuro, 0.26, 3.56, 0); // aparelho de frio
  const portas = []; for (const s of [-1, 1]) { const p = grp(B, -L, 1.26, s * Wb / 2); add(p, box(0.07, hb, Wb / 2), branco, -0.035, hb / 2, -s * Wb / 4); for (const dz of [0.32, 0.88]) add(p, cyl(0.025, 0.025, hb - 0.1, 8), M.cromo, -0.09, hb / 2, -s * dz);
    adesivo(p, TX.bau('FÉ EM DEUS', '', '#f4f2ec', '#1f4f9a'), 0.9, 0.9, -0.075, hb * 0.6, -s * Wb / 4, -PI / 2); portas.push(p); dyn(p); }
  if (sangue) { adesivo(portas[1], TX.mao(), 0.55, 0.55, -0.08, hb * 0.36, -Wb / 4 + 0.1, -PI / 2); }
  // gelo em barra empilhado
  const gelos = toon('#d8f1fb', { emissive: '#3d7fa8', emissiveIntensity: 0.18 }); const r = P.rng(5); const blocos = new THREE.Group(); B.add(blocos);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) { if (i < 9 - Math.round(9 * gelo)) continue; const b = add(blocos, box(0.52, 0.42, 0.52), gelos, -L + 0.4 + i * 0.55 + (r() - 0.5) * 0.04, 1.5 + k * 0.45, -0.85 + j * 0.57 + (r() - 0.5) * 0.04); b.rotation.y = (r() - 0.5) * 0.1; }
  if (sangue) { for (const [x, y, z, s, sd] of [[-L + 0.5, 3.07, -0.3, 0.9, 1], [-L + 1.1, 3.07, 0.5, 0.7, 2], [-L + 0.35, 1.29, 0.2, 1.3, 3], [-L - 0.6, 0.02, 0.4, 1.4, 4]]) adesivo(B, TX.sangue(sd), s, s, x, y, z, 0, { rx: -PI / 2 });
    adesivo(B, TX.sangue(6), 0.5, 0.5, -L + 0.12, 2.0, -0.85, -PI / 2); }
  for (const s of [-1, 1]) { add(B, box(0.06, 0.14, 0.3), M.lanterna, -L - 0.02, 1.08, s * 0.95, { cast: false }); } add(B, box(0.12, 0.18, 2.2), M.escuro, -L - 0.04, 0.8, 0); adesivo(B, refl(4), 2.0, 0.12, -L - 0.105, 0.8, 0, -PI / 2);
  placaTraseira(B, -L - 0.12, 1.05, 0.5, 'GLO4D20');
  g.userData = { portas, abrir: (t) => portas.forEach((p, i) => (p.rotation.y = (i ? 1 : -1) * t * PI * 0.92)), rodas, blocos, gelos, vidros: vid, bau: B }; g.userData.abrir(abertas); return g; };

// ---------- helicóptero do Valdo (preto e roxo) ----------
export const helicopteroValdo = (parent) => {
  const g = new THREE.Group(); parent.add(g); const pr = toon('#1d1a24'), rx = toon('#6b2fa8'), ou = toon('#f2c14e');
  const corpo = add(g, sph(1, 28, 18), pr, 0.5, 1.85, 0); corpo.scale.set(2.05, 1.12, 1.02);
  const bolha = add(g, new THREE.SphereGeometry(1.012, 28, 18, PI * 0.62, PI * 0.76, PI * 0.2, PI * 0.42), vidro(false), 0.5, 1.85, 0); bolha.scale.set(2.05, 1.12, 1.02);
  add(g, rbox(2.2, 0.6, 1.1, 0.2), pr, -0.4, 2.85, 0); add(g, rbox(0.8, 0.35, 0.8, 0.12), rx, -1.2, 3.05, 0); for (const s of [-1, 1]) add(g, cyl(0.16, 0.16, 0.3, 12), M.escuro, -1.55, 3.0, s * 0.3).rotation.z = PI / 2;
  const cauda = add(g, cyl(0.15, 0.44, 5.2, 16), pr, -3.4, 2.15, 0); cauda.rotation.z = PI / 2 + 0.04;
  add(g, perfil([[-5.6, 2.0], [-5.25, 2.0], [-5.55, 3.6], [-5.95, 3.62]], 0.1, 0.03), pr, 0, 0, 0); add(g, perfil([[-5.6, 2.25], [-5.3, 2.25], [-5.5, 2.0], [-5.75, 1.65], [-5.85, 1.7]], 0.08, 0.02), pr, 0, 0, 0);
  add(g, rbox(0.7, 0.07, 2.0, 0.03), pr, -4.6, 2.25, 0).rotation.y = 0; for (const s of [-1, 1]) add(g, box(0.4, 0.4, 0.05), rx, -4.6, 2.35, s * 1.0);
  for (const s of [-1, 1]) { adesivo(g, TX.vip(false), 2.4, 0.84, 0.0, 1.75, s * 1.06, s > 0 ? 0 : PI); adesivo(g, TX.faixa(['#6b2fa8', '#f2c14e']), 4.2, 0.42, -2.6, 2.05, s * 0.33, s > 0 ? -0.04 : PI + 0.04);
    add(g, box(0.9, 0.62, 0.02), vidro(true), -0.6, 2.05, s * 0.99, { cast: false }); add(g, box(0.03, 0.9, 0.02), M.escuro, -1.12, 1.85, s * 1.0, { cast: false });
    adesivo(g, TX.viseira('PR-VLD', '#1d1a24', '#f2c14e'), 1.1, 0.18, -3.7, 2.18, s * 0.31, s > 0 ? -0.04 : PI + 0.04); }
  // esquis
  for (const s of [-1, 1]) { tubo(g, [[-1.8, 0.08, s * 1.05], [1.6, 0.08, s * 1.05], [2.1, 0.22, s * 1.05], [2.3, 0.45, s * 1.05]], 0.06, M.escuro);
    for (const x of [-0.9, 1.1]) tubo(g, [[x, 0.08, s * 1.05], [x, 0.6, s * 1.0], [x + 0.05, 1.0, s * 0.72]], 0.05, M.escuro, 10); }
  add(g, cyl(0.18, 0.2, 0.3, 14), M.escuro, 1.9, 1.1, 0).rotation.z = 0.6; add(g, cyl(0.15, 0.15, 0.04, 14), M.farol, 1.98, 1.0, 0).rotation.z = 0.6; // holofote
  add(g, sph(0.06, 8, 6), glowM('#ff2a2a'), 0.3, 1.6, -1.05); add(g, sph(0.06, 8, 6), glowM('#2aff6a'), 0.3, 1.6, 1.05); add(g, sph(0.07, 8, 6), glowM('#ff2a2a'), -5.9, 3.62, 0);
  // rotores
  add(g, cyl(0.1, 0.12, 0.5, 12), M.aco, 0.0, 3.4, 0); const rot = grp(g, 0.0, 3.68, 0); add(rot, cyl(0.28, 0.28, 0.12, 14), M.escuro, 0, 0, 0); for (let k = 0; k < 4; k++) { const p = add(rot, box(5.2, 0.04, 0.3), M.preto, 2.6, 0, 0); const pv = grp(rot); pv.rotation.y = k * PI / 2; pv.add(p); p.position.set(2.75, 0, 0); add(pv, box(0.4, 0.045, 0.31), ou, 5.2, 0, 0).userData.noink = false; }
  const rc = grp(g, -5.85, 2.95, 0.12); for (let k = 0; k < 2; k++) { const p = add(rc, box(1.1, 0.12, 0.03), M.preto, 0, 0, 0); p.rotation.z = k * PI / 2; } add(rc, cyl(0.06, 0.06, 0.1, 10), M.aco, 0, 0, 0).rotation.x = PI / 2;
  dyn(rot); dyn(rc); g.userData = { rotor: rot, rotorCauda: rc }; return g; };

// ---------- SUV VIP (preta, vidros fumê) ----------
export const suvVip = (parent, { portaAberta = false } = {}) => {
  const g = new THREE.Group(); parent.add(g); const pr = toon('#18181e'), W = 1.98;
  add(g, perfil([[-2.45, 0.42], [2.42, 0.42], [2.52, 0.75], [2.5, 1.12], ['q', 2.45, 1.22, 2.1, 1.25], [1.15, 1.32], [0.45, 1.92], [-2.15, 1.96], ['q', -2.45, 1.96, -2.47, 1.7], [-2.52, 0.75]], W, 0.08), pr, 0, 0, 0);
  for (const s of [-1, 1]) { add(g, box(2.5, 0.5, 0.02), vidro(true), -0.85, 1.62, s * (W / 2 + 0.01), { cast: false }); for (const x of [-1.6, -0.45]) add(g, box(0.07, 0.55, 0.02), pr, x, 1.62, s * (W / 2 + 0.016), { cast: false });
    for (const x of [-0.95, 0.4]) add(g, box(0.03, 0.8, 0.02), M.preto, x, 0.95, s * (W / 2 + 0.008), { cast: false }); add(g, box(0.16, 0.04, 0.03), M.cromo, 0.2, 1.22, s * (W / 2 + 0.02)); add(g, box(0.16, 0.04, 0.03), M.cromo, -1.15, 1.22, s * (W / 2 + 0.02));
    add(g, box(2.6, 0.06, 0.24), M.aco, -0.25, 0.4, s * (W / 2 + 0.08)); add(g, box(3.2, 0.05, 0.05), M.cromo, -0.8, 2.12, s * 0.82); for (const x of [-2.2, 0.6]) add(g, box(0.06, 0.1, 0.05), M.preto, x, 2.07, s * 0.82); adesivo(g, TX.vip(false), 0.95, 0.33, -0.25, 0.95, s * (W / 2 + 0.009), s > 0 ? 0 : PI); espelho(g, 0.72, 1.4, s * (W / 2), s, 0.2); }
  const pb = add(g, box(0.04, 0.85, W - 0.25), vidro(true), 0.86, 1.67, 0, { cast: false }); pb.rotation.z = Math.atan2(0.7, 0.6); add(g, box(0.04, 0.45, W - 0.3), vidro(true), -2.575, 1.6, 0, { cast: false });
  adesivo(g, TX.grade('#e9edf2', 5, 'V'), 1.1, 0.4, 2.61, 0.9, 0, PI / 2); for (const s of [-1, 1]) { farolRet(g, 2.57, 1.02, s * 0.74, 0.34, 0.12); add(g, box(0.05, 0.14, 0.3), M.lanterna, -2.6, 1.25, s * 0.74, { cast: false }); }
  add(g, box(0.2, 0.22, W + 0.08), M.preto, 2.5, 0.52, 0); add(g, box(0.2, 0.22, W + 0.08), M.preto, -2.5, 0.52, 0); placaTraseira(g, -2.62, 0.9, 0, 'VIP9A99'); adesivo(g, TX.mercosul('VIP9A99'), 0.4, 0.13, 2.615, 0.52, 0, PI / 2);
  const rodas = []; for (const x of [1.55, -1.55]) for (const s of [-1, 1]) { rodas.push(rodaV3(g, x, 0.42, s * 0.86, 0.42, 0.28, { raios: 6, aroK: 0.7, porcas: 5 })); paralama(g, x, 0.44, s * 0.86, 0.5, 0.34, pr); }
  if (portaAberta) { const pg = grp(g, 0.42, 0, W / 2 + 0.06); const d = add(pg, box(1.3, 1.25, 0.07), pr, -0.65, 1.1, 0); add(pg, box(1.0, 0.45, 0.02), vidro(true), -0.62, 1.55, 0.04, { cast: false }); pg.rotation.y = -1.0; }
  g.userData.rodas = rodas; return g; };

// ---------- caminhão frigorífico BOI BOM (cavalo + baú com unidade de frio) ----------
export const caminhaoBoiBom = (parent, { abertas = 0 } = {}) => {
  const g = new THREE.Group(); parent.add(g);
  cabineFrontal(g, { cor: '#f4f2ec', cor2: '#c8222c', visor: 'BOI BOM', visorBg: '#c8222c', visorFg: '#ffffff', buzinas: false, lameiroTxt: 'BOI BOM', emblema: '♦' });
  const b = carreta(g, { L: 12.4, tipo: 'bau', tex: TX.boiBom(), cor: '#3a3d46', seed: 4, h: 2.65 }); b.position.x = -0.75;
  add(b, box(0.45, 1.0, 1.9), [M.branco, toon('#ffffff', { map: TX.gradeV() }), M.branco, M.branco, M.branco, M.branco], 0.25, 3.0, 0); add(b, box(0.47, 0.12, 1.95), toon('#c8222c'), 0.25, 3.45, 0); // unidade de frio
  b.userData.abrir(abertas); g.userData = { bau: b }; return g; };

// ---------- moto CG 160 (com baú) ----------
export const motoCG = (parent, { cor = '#c8322b', bau = 'MOTOBOY SP', bauSub = '', bauCor = '#e3302a', bauFg = '#ffffff', placa = 'RDC1A23', bauOn = true, adesivos = [] } = {}) => {
  const g = new THREE.Group(); parent.add(g); const c = toon(cor);
  const rodas = [rodaV3(g, 0.66, 0.31, 0, 0.31, 0.1, { raios: 5, aroK: 0.78, porcas: 0, aro: M.escuro }), rodaV3(g, -0.64, 0.31, 0, 0.31, 0.12, { raios: 5, aroK: 0.78, porcas: 0, aro: M.escuro })];
  tubo(g, [[0.42, 0.98, 0], [0.24, 0.62, 0], [0.0, 0.4, 0], [-0.3, 0.45, 0], [-0.45, 0.78, 0], [-0.86, 0.86, 0]], 0.03, M.escuro, 28);
  for (const s of [-1, 1]) { tubo(g, [[0.48, 1.02, s * 0.08], [0.66, 0.31, s * 0.08]], 0.025, M.cromo, 4); tubo(g, [[-0.62, 0.31, s * 0.07], [-0.3, 0.55, s * 0.09], [-0.05, 0.55, s * 0.07]], 0.02, M.escuro, 6); add(g, cyl(0.022, 0.022, 0.32, 8), toon('#f5c63a'), -0.55, 0.62, s * 0.11).rotation.z = 0.5; }
  add(g, sph(0.2, 16, 10), c, 0.2, 0.98, 0).scale.set(1.5, 0.8, 0.95); add(g, box(0.3, 0.02, 0.02), M.branco, 0.2, 1.06, 0.19, { cast: false });
  for (const s of [-1, 1]) { add(g, rbox(0.34, 0.18, 0.02, 0.05), c, -0.26, 0.78, s * 0.12); adesivo(g, TX.bau('160', '', cor, '#ffffff'), 0.13, 0.13, -0.26, 0.78, s * 0.133, s > 0 ? 0 : PI); }
  add(g, rbox(0.72, 0.1, 0.26, 0.05), M.preto, -0.35, 1.0, 0); add(g, rbox(0.2, 0.06, 0.2, 0.03), M.escuro, -0.78, 0.96, 0);
  add(g, box(0.34, 0.3, 0.24), M.aco, 0.04, 0.48, 0); for (let k = 0; k < 4; k++) add(g, box(0.36, 0.015, 0.26), M.escuro, 0.04, 0.38 + k * 0.07, 0, { cast: false });
  tubo(g, [[0.14, 0.42, 0.12], [0.0, 0.3, 0.16], [-0.4, 0.34, 0.17], [-0.78, 0.5, 0.17]], 0.03, M.cromo, 12); add(g, cyl(0.06, 0.07, 0.36, 12), M.cromo, -0.68, 0.48, 0.17).rotation.z = PI / 2 + 0.35;
  tubo(g, [[0.36, 1.2, -0.34], [0.42, 1.18, -0.12], [0.42, 1.18, 0.12], [0.36, 1.2, 0.34]], 0.016, M.escuro, 10); for (const s of [-1, 1]) { add(g, cyl(0.03, 0.03, 0.12, 8), M.preto, 0.36, 1.2, s * 0.37).rotation.x = PI / 2; tubo(g, [[0.4, 1.2, s * 0.24], [0.38, 1.38, s * 0.3]], 0.008, M.escuro, 4); add(g, cyl(0.05, 0.05, 0.015, 10), M.escuro, 0.38, 1.4, s * 0.3).rotation.z = PI / 2; }
  const fa = add(g, cyl(0.085, 0.07, 0.12, 14), M.escuro, 0.56, 1.06, 0); fa.rotation.z = PI / 2; add(g, cyl(0.07, 0.07, 0.01, 14), M.farol, 0.625, 1.06, 0, { cast: false }).rotation.z = PI / 2; add(g, box(0.06, 0.06, 0.14), M.escuro, 0.46, 1.17, 0);
  add(g, new THREE.CylinderGeometry(0.34, 0.34, 0.08, 16, 1, true, PI * 0.55, PI * 0.5), c, 0.66, 0.31, 0).rotation.x = PI / 2;
  add(g, new THREE.CylinderGeometry(0.35, 0.35, 0.1, 16, 1, true, PI * 0.9, PI * 0.45), M.preto, -0.64, 0.31, 0).rotation.x = PI / 2;
  add(g, box(0.04, 0.08, 0.14), M.lanterna, -0.92, 0.9, 0, { cast: false }); adesivo(g, TX.mercosul(placa), 0.2, 0.065, -0.93, 0.74, 0, -PI / 2);
  add(g, box(0.4, 0.03, 0.34), M.escuro, -0.82, 1.06, 0);
  if (bauOn) { const b = add(g, rbox(0.5, 0.46, 0.46, 0.05), toon(bauCor), -0.82, 1.32, 0); const t = TX.bau(bau, bauSub, bauCor, bauFg); for (const s of [-1, 1]) adesivo(g, t, 0.38, 0.38, -0.82, 1.32, s * 0.235, s > 0 ? 0 : PI); adesivo(g, t, 0.38, 0.38, -1.075, 1.32, 0, -PI / 2); }
  adesivos.forEach(([tx, x, y]) => { for (const s of [-1, 1]) adesivo(g, tx, 0.16, 0.08, x, y, s * 0.2, s > 0 ? 0 : PI); });
  g.userData.rodas = rodas; return g; };

// ---------- trio elétrico BLOCO DA QUARTA-FEIRA ----------
export const trioEletrico = (parent) => {
  const g = new THREE.Group(); parent.add(g); const rx = '#5b2a86';
  cabineFrontal(g, { cor: rx, cor2: '#f5c63a', visor: 'TRIO DA CURA', visorBg: '#2a0f45', visorFg: '#f5c63a', buzinas: false, defletor: false, lameiroTxt: 'QUARTA-FEIRA', emblema: '♪' });
  const c = carreta(g, { L: 13.5, tipo: 'palco', cor: '#2a2a33', seed: 8, longo: true }); c.position.x = -0.75; const L = 13.5;
  // corpo: paredões de som dos lados, painel de confete, deck superior
  const som = toon('#ffffff', { map: TX.caixasSom() }); const conf = toon('#ffffff', { map: TX.confete(rx) });
  const H = 3.3;
  for (const s of [-1, 1]) { add(c, box(L - 0.4, H, 0.5), [conf, conf, conf, conf, s > 0 ? som : conf, s > 0 ? conf : som], -L / 2 - 0.1, 1.57 + H / 2, s * 1.05); }
  som.map.repeat.set(7, 2);
  add(c, box(L - 0.4, H, 1.6), conf, -L / 2 - 0.1, 1.57 + H / 2, 0); add(c, box(L, 0.2, 3.1), toon('#2a2a33'), -L / 2, 1.57 + H + 0.1, 0);
  for (const s of [-1, 1]) { adesivo(c, TX.led('BLOCO DA QUARTA-FEIRA'), L - 1.2, 0.62, -L / 2, 1.57 + H + 0.55, s * 1.56, s > 0 ? 0 : PI); add(c, box(L - 1.1, 0.72, 0.06), M.preto, -L / 2, 1.57 + H + 0.55, s * 1.53); }
  // deck: guarda-corpo, mesa de DJ, treliça de luzes, esguichos de neblina
  const D = 1.57 + H + 0.2; const tr = M.aco;
  for (const s of [-1, 1]) { barraX(c, tr, -L + 0.3, -0.3, D + 1.05, s * 1.5, 0.04); for (let x = -0.3; x > -L; x -= 1.1) add(c, cyl(0.035, 0.035, 1.05, 8), tr, x, D + 0.52, s * 1.5); }
  add(c, rbox(1.6, 0.9, 0.8, 0.08), toon('#1a1a20'), -2.2, D + 0.45, 0); add(c, box(1.4, 0.06, 0.7), toon('#2c2c34'), -2.2, D + 0.92, 0); for (let k = 0; k < 6; k++) add(c, cyl(0.06, 0.06, 0.03, 10), glowM(['#ff3a7a', '#3ad1ff', '#f5c63a'][k % 3]), -2.7 + k * 0.2, D + 0.96, 0.15, { cast: false });
  const luzes = []; const T = grp(c, -L / 2, D, 0);
  for (const x of [-L / 2 + 0.6, L / 2 - 0.6]) for (const s of [-1, 1]) add(T, box(0.25, 3.0, 0.25), tr, x, 1.5, s * 1.3);
  for (const s of [-1, 1]) add(T, box(L - 0.9, 0.25, 0.25), tr, 0, 3.0, s * 1.3); for (const x of [-L / 2 + 0.6, 0, L / 2 - 0.6]) add(T, box(0.25, 0.25, 2.85), tr, x, 3.0, 0);
  for (let k = 0; k < 10; k++) for (const s of [-1, 1]) { const x = -L / 2 + 1.2 + k * (L - 2.4) / 9; add(T, cyl(0.12, 0.16, 0.3, 10), M.escuro, x, 2.75, s * 1.3); const l = add(T, sph(0.11, 10, 8), glowM(['#ff3a7a', '#3ad1ff', '#f5c63a', '#7aff5a'][k % 4]), x, 2.58, s * 1.3, { cast: false }); luzes.push(l); }
  const esg = []; for (const x of [-L + 1.2, -0.9]) { const e = grp(c, x, D, 0); add(e, cyl(0.3, 0.38, 0.5, 14), toon('#c8322b'), 0, 0.25, 0); const cano = add(e, cyl(0.09, 0.14, 1.4, 12), M.cromo, 0.45, 0.9, 0); cano.rotation.z = -0.9; add(e, cyl(0.16, 0.12, 0.18, 12), M.escuro, 1.0, 1.3, 0).rotation.z = -0.9; esg.push(e); dyn(e); }
  // fitas penduradas
  const cols = ['#f5c63a', '#e3302a', '#3d8fd6', '#58a845', '#ff8ac0']; for (let k = 0; k < 26; k++) { const x = -L + 0.6 + k * (L - 1.2) / 25; for (const s of [-1, 1]) add(c, box(0.06, 0.7 + (k % 3) * 0.2, 0.01), toon(cols[k % 5]), x, D + 2.6 - (k % 3) * 0.1, s * 1.32, { cast: false }); }
  g.userData = { luzes, esguichos: esg, carreta: c }; return g; };

// ---------- van de excursão BLOCO DOS AMIGOS (porta de correr no lado direito, +z) ----------
TX.van = () => uma('van', () => { const [c, g] = cv(1024, 300); g.clearRect(0, 0, 1024, 300); const cols = ['#e3302a', '#f5c63a', '#3d8fd6', '#58a845', '#ff8ac0'];
  for (let k = 0; k < 5; k++) { g.strokeStyle = cols[k]; g.lineWidth = 16; g.beginPath(); g.moveTo(0, 210 + k * 16); g.bezierCurveTo(300, 150 + k * 16, 700, 280 + k * 16, 1024, 200 + k * 16); g.stroke(); }
  txt(g, 'BLOCO DOS AMIGOS', 512, 80, 96, '#e3302a', '#ffffff', 14); txt(g, 'TOUR CARNAVAL 2027 · RIO ⇄ SP', 512, 160, 46, '#1b2a4a', '#ffffff', 8, 'Nunito'); return texDe(c); });
export const vanExcursao = (parent, { porta = 0, cor = '#f2f0ea' } = {}) => {
  const g = new THREE.Group(); parent.add(g); const b = toon(cor), W = 2.0;
  add(g, perfil([[-2.9, 0.45], [2.55, 0.45], [2.75, 0.75], [2.72, 1.3], ['q', 2.6, 1.42, 2.2, 1.48], [1.55, 1.7], [1.25, 2.45], ['q', 1.1, 2.6, 0.8, 2.6], [-2.7, 2.6], ['q', -2.95, 2.6, -2.95, 2.35], [-2.95, 0.6]], W, 0.07), b, 0, 0, 0);
  const sz = W / 2 + 0.008;
  for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) add(g, box(0.95, 0.62, 0.02), vidro(true), -2.2 + k * 1.05, 2.02, s * sz, { cast: false }); add(g, box(0.7, 0.55, 0.02), vidro(), 1.05, 1.95, s * sz, { cast: false });
    adesivo(g, TX.van(), 3.6, 1.05, -0.9, 1.15, s * (sz + 0.003), s > 0 ? 0 : PI); espelho(g, 1.55, 1.75, s * W / 2, s, 0.26); add(g, box(0.03, 1.1, 0.02), M.escuro, 0.55, 1.5, s * (sz + 0.004), { cast: false }); }
  const pb = add(g, box(0.04, 0.85, W - 0.25), vidro(), 1.45, 2.06, 0, { cast: false }); pb.rotation.z = 0.37;
  adesivo(g, TX.grade('#e9edf2', 4, ''), 1.1, 0.4, 2.8, 0.95, 0, PI / 2); for (const s of [-1, 1]) { farolRet(g, 2.74, 1.18, s * 0.72, 0.3, 0.14); add(g, box(0.05, 0.3, 0.12), M.lanterna, -2.99, 1.3, s * 0.88, { cast: false }); }
  add(g, box(0.2, 0.25, W + 0.06), M.escuro, 2.78, 0.6, 0); add(g, box(0.2, 0.25, W + 0.06), M.escuro, -3.0, 0.6, 0); placaTraseira(g, -3.11, 0.9, 0, 'BLC0A27');
  const rodas = []; for (const x of [1.75, -1.85]) for (const s of [-1, 1]) { rodas.push(rodaV3(g, x, 0.4, s * 0.86, 0.4, 0.24, { aro: M.aco, porcas: 6 })); paralama(g, x, 0.42, s * 0.86, 0.46, 0.28, b); }
  // porta de correr: desliza para trás (−x) e um pouco para fora
  const pc = grp(g, 0, 0, sz + 0.02); add(pc, box(1.25, 1.95, 0.05), b, -0.05, 1.5, 0); add(pc, box(0.9, 0.55, 0.02), vidro(true), -0.05, 2.0, 0.03, { cast: false }); add(pc, box(0.22, 0.05, 0.04), M.cromo, 0.4, 1.4, 0.04);
  add(g, box(1.2, 1.9, 0.02), toon('#2a2a30'), -0.05, 1.5, sz - 0.03, { cast: false }); dyn(pc);
  g.userData = { porta: pc, abrir: (t) => { pc.position.x = -t * 1.25; pc.position.z = sz + 0.02 + Math.min(1, t * 4) * 0.08; }, rodas }; g.userData.abrir(porta); return g; };
