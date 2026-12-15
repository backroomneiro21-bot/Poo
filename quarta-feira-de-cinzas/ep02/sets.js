// Cenários 3D do Ep. 2 (todos geometria 3D de verdade, tinta no pós). Cada um vive num grupo E.set(nome).
import * as THREE from 'three';
import * as L3 from '/engine3d/lib3d.js';
const { add, box, tbox, cyl, sph, toon, glowM, texM, placa, placaTex, carro, onibus, poste, arvore, caixaDagua, fio, bandeirinhas, T, P } = L3;
const rng = P.rng;
const dyn = (o) => { o.userData.dyn = true; o.traverse((c) => (c.userData.dyn = true)); return o; };

// ---------------- adereços compartilhados ----------------
export const helicoptero = (parent) => { const g = dyn(new THREE.Group()); parent.add(g); const c = toon('#2d3a4a'), am = toon('#f5d23a');
  add(g, sph(1.1, 14, 10), c, 0, 0, 0).scale.set(1.5, 0.9, 0.9); add(g, cyl(0.18, 0.08, 4.2, 8), c, -2.6, 0.2, 0).rotation.z = Math.PI / 2 - 0.08;
  add(g, box(0.1, 0.8, 0.5), am, -4.6, 0.5, 0); add(g, sph(0.7, 12, 8), toon('#8fc4e8'), 0.9, 0.15, 0).scale.set(0.8, 0.7, 0.9);
  for (const s of [-1, 1]) add(g, box(2.2, 0.06, 0.06), toon('#222'), 0, -1.0, s * 0.6);
  const rot = new THREE.Group(); rot.position.set(0, 1.0, 0); g.add(rot); for (let k = 0; k < 2; k++) add(rot, box(7, 0.04, 0.22), toon('#222'), 0, 0, 0).rotation.y = k * Math.PI / 2;
  const luz = add(g, new THREE.ConeGeometry(4, 22, 18, 1, true), new THREE.MeshBasicMaterial({ color: '#fff6d0', transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), 0, -11, 0, { cast: false });
  luz.userData.ndSkip = true; g.userData = { rot, luz, dyn: true }; return g; };
export const turbante = (parent) => { // pano azul 3D (a "pista" da mãe)
  const geo = new THREE.PlaneGeometry(0.9, 0.5, 10, 6); const g = dyn(new THREE.Group()); parent.add(g);
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#2f6fd0'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#9fc6ff'; x.lineWidth = 6; for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(0, 20 + k * 24); x.bezierCurveTo(80, k * 24, 160, 40 + k * 24, 256, 20 + k * 24); x.stroke(); }
  const m = add(g, geo, toon('#ffffff', { map: P.tex(c), side: THREE.DoubleSide }), 0, 0, 0); g.userData = { m, base: geo.attributes.position.array.slice(), dyn: true }; return g; };
export const panoOnda = (g, t) => { const { m, base } = g.userData, p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; p.setZ(i, Math.sin(t * 9 + x * 7) * 0.08 * (x + 0.45) + Math.cos(t * 6 + y * 9) * 0.04); } p.needsUpdate = true; m.geometry.computeVertexNormals(); };
export const carrinhoAcai = (parent) => { // carrinho do "Açaí do Bigode", tombado
  const g = new THREE.Group(); parent.add(g); const roxo = toon('#5b2a86');
  add(g, box(1.7, 0.95, 0.85), roxo, 0, 0.47, 0); add(g, box(1.75, 0.08, 0.9), toon('#d9d4e8'), 0, 0.98, 0);
  add(g, box(1.6, 0.36, 0.02), toon('#fff', { map: placaTex(['AÇAÍ DO', 'BIGODE'], { w: 512, h: 128, bg: '#f5d23a', fg: '#5b2a86', borda: '#5b2a86' }) }), 0, 0.55, 0.44, { cast: false });
  for (const s of [-1, 1]) L3.roda(g, s * 0.62, 0.0, 0.47, 0.2, 0.08);
  const gu = add(g, cyl(0.03, 0.03, 1.8), toon('#ccc'), 0.6, 1.8, 0); const um = add(g, new THREE.ConeGeometry(1.1, 0.5, 8, 1, true), toon('#e0413a', { side: THREE.DoubleSide }), 0.6, 2.7, 0);
  for (let k = 0; k < 7; k++) add(g, cyl(0.07, 0.06, 0.14, 8), toon('#6b2a7a'), -0.4 + (k % 4) * 0.5 + 0.9, 0.07, 0.9 + Math.floor(k / 4) * 0.4); // potes caídos
  add(g, new THREE.CircleGeometry(1.1, 18), toon('#4a1a5e'), 0.6, 0.012, 1.1, { cast: false }).rotation.x = -Math.PI / 2; // açaí derramado
  return g; };
export const giz = (parent) => { // mapa de giz no asfalto, revelado aos poucos
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = add(parent, new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: true }), 0, 0.03, 0, { cast: false });
  m.rotation.x = -Math.PI / 2; m.userData.ndSkip = true; m.userData.dyn = true; let last = -1;
  const draw = (k) => { k = Math.round(k * 40) / 40; if (k === last) return; last = k; x.clearRect(0, 0, 1024, 512); x.strokeStyle = 'rgba(250,248,240,0.92)'; x.fillStyle = 'rgba(250,248,240,0.92)'; x.lineWidth = 9; x.lineCap = 'round'; x.lineJoin = 'round';
    const path = [[90, 400], [300, 330], [520, 360], [700, 240], [900, 120]]; let tot = 0; const seg = []; for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); seg.push(d); tot += d; }
    let rem = tot * Math.min(1, k * 1.4); x.beginPath(); x.moveTo(...path[0]); for (let i = 1; i < path.length && rem > 0; i++) { const u = Math.min(1, rem / seg[i - 1]); x.lineTo(path[i - 1][0] + (path[i][0] - path[i - 1][0]) * u, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * u); rem -= seg[i - 1]; } x.stroke();
    x.font = '46px Lilita'; x.textAlign = 'center'; const lab = [[90, 460, 'RUA', 0.05], [330, 290, 'AV. BRASIL', 0.3], [520, 420, 'QUARTEL', 0.5], [700, 200, 'TREVO', 0.65], [880, 80, 'DUTRA → SP', 0.8]];
    for (const [a, b, s, k0] of lab) if (k > k0) { x.globalAlpha = Math.min(1, (k - k0) * 6); x.fillText(s, a, b); x.globalAlpha = 1; }
    if (k > 0.9) { x.beginPath(); x.moveTo(900, 120); x.lineTo(870, 150); x.moveTo(900, 120); x.lineTo(860, 115); x.stroke(); x.beginPath(); x.arc(90, 400, 16, 0, 7); x.fill(); }
    tex.needsUpdate = true; };
  draw(0); m.userData.draw = draw; return m; };
const fachadaTex = (seed, base, lit = 0.25) => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = base; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.06})`; x.fillRect(r() * 256, r() * 256, 3 + r() * 6, 3 + r() * 6); }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const on = r() < lit; x.fillStyle = on ? '#ffd27a' : '#2b2f3d'; x.fillRect(18 + i * 60, 22 + j * 60, 34, 36); x.strokeStyle = '#d8d2c4'; x.lineWidth = 4; x.strokeRect(18 + i * 60, 22 + j * 60, 34, 36); }
  return c; };
const pichacao = (seed) => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'), r = rng(seed); x.fillStyle = '#b9b4aa'; x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.07})`; x.fillRect(r() * 512, r() * 256, 4, 4); }
  const tags = ['ZN', 'CV', 'VASCO', 'MENGÃO', 'LUZ', 'FÉ', 'XODÓ', 'RJ 021', 'BLOCO'], cols = ['#1d1b20', '#c0392b', '#2f6fd0', '#58a845'];
  for (let i = 0; i < 7; i++) { x.save(); x.translate(30 + r() * 440, 60 + r() * 160); x.rotate((r() - 0.5) * 0.3); x.font = `${40 + r() * 50}px Lilita`; x.fillStyle = cols[i % 4]; x.fillText(tags[Math.floor(r() * tags.length)], 0, 0); x.restore(); }
  return c; };
const morroCasas = (parent, cx, cz, R, H, n, seed) => { // morro com casinhas coloridas, janelas acesas e caixas d'água azuis
  const r = rng(seed), RZ = R * 0.55, cy = -4; const hill = add(parent, sph(1, 32, 18), texM(T.grama(seed), 18, 10, '#6f9a48'), cx, cy, cz, { cast: false }); hill.scale.set(R, H, RZ);
  const surf = (x, z) => cy + H * Math.sqrt(Math.max(0, 1 - ((x - cx) / R) ** 2 - ((z - cz) / RZ) ** 2));
  const cores = ['#f28c8c', '#f5c84a', '#6fb7e0', '#8fd18a', '#f29a4a', '#c79ae0', '#f2efe4', '#e8a0b8', '#b8a596', '#ffffff', '#d97a4a'];
  const luz = glowM('#ffd27a'), jan = toon('#2b2430');
  for (let i = 0; i < n; i++) { const a = (r() - 0.5) * Math.PI * 0.9, u = 0.15 + r() * 0.8; const x = cx + Math.sin(a) * R * u, z = cz + Math.cos(a) * RZ * u; const y0 = surf(x, z) - 0.6;
    const w = 2 + r() * 2.4, h = 2.2 + r() * 3.2, d = 2 + r() * 1.8; const ry = -a * 0.6;
    const g = new THREE.Group(); g.position.set(x, y0, z); g.rotation.y = ry; parent.add(g);
    add(g, box(w, h, d), toon(cores[Math.floor(r() * cores.length)]), 0, h / 2, 0, { cast: false });
    if (r() < 0.35) add(g, box(w + 0.2, 0.15, d + 0.2), toon('#8a7f74'), 0, h + 0.07, 0, { cast: false });
    for (let k = 0; k < 2; k++) add(g, box(0.5, 0.6, 0.05), r() < 0.45 ? luz : jan, (k - 0.5) * w * 0.5, h * 0.6, d / 2 + 0.03, { cast: false });
    if (r() < 0.5) L3.caixaDagua(g, (r() - 0.5) * w * 0.4, h, (r() - 0.5) * d * 0.3); }
  for (let i = 0; i < 14; i++) { const x = cx + (r() - 0.5) * R * 1.4, z = cz + RZ * (0.55 + r() * 0.3); arvore(parent, x, z, 4 + r() * 3, 'copa', surf(x, z) - 0.3); }
  return hill; };

// ---------------- RUA DO BLOCO: extras sobre o GLB ----------------
export async function rua(E) {
  const S = E.set('rua'); const glb = await E.loadGLB('/engine3d/sets/rua.glb'); S.add(glb);
  const X = {};
  X.acai = carrinhoAcai(S); X.acai.position.set(5.6, 0.45, 3.3); X.acai.rotation.set(0, 0.25, Math.PI / 2 - 0.05);
  X.carroQueimado = carro(S, '#3a3a40', { x: 19, z: -2.2, ry: 0.4 }); X.carroQueimado.rotation.z = 0.04;
  carro(S, '#c0392b', { x: -9, z: 2.6, ry: -0.08, portaAberta: true }); carro(S, '#2f6fd0', { x: 34, z: -2.4, ry: 3.0 });
  X.porta = dyn(new THREE.Group()); X.porta.position.set(4.7, 0, -7.32); S.add(X.porta); add(X.porta, box(1.05, 2.3, 0.08), toon('#5a3a24'), 0.52, 1.15, 0); add(X.porta, sph(0.05), toon('#e5c158'), 0.9, 1.1, 0.06);
  X.giz = giz(S); X.giz.position.set(6.2, 0.03, 1.4); X.giz.rotation.z = 0.1;
  X.heli = helicoptero(S); X.turb = turbante(S);
  X.cones = []; for (let k = 0; k < 3; k++) { const c = add(S, new THREE.ConeGeometry(0.22, 0.6, 10), toon('#f07a1e'), -4 + k * 1.3, 0.3, 3.6 - k * 0.4); X.cones.push(c); }
  return X;
}

// ---------------- AVENIDA BRASIL (procedural) ----------------
export function avenida(E) {
  const S = E.set('avenida'); const st = new THREE.Group(); const X = {};
  const asf = texM(T.asfalto(11), 40, 4), conc = texM(T.concreto(12), 1, 1), calc = toon('#b9b4aa');
  add(st, box(400, 0.2, 40), asf, 0, -0.1, 0, { cast: false }); add(st, box(1400, 0.2, 1400), toon('#55505a'), 0, -0.32, 0, { cast: false }); add(st, box(400, 0.2, 30), texM(T.concreto(13, '#9a958c'), 40, 3), 0, -0.12, 32, { cast: false });
  for (const z of [-7.5, -4, 4, 7.5]) for (let x = -200; x < 200; x += 5) add(st, box(2.4, 0.02, 0.14), toon('#f2efe4'), x, 0.005, z, { cast: false });
  for (const z of [-11, 11]) add(st, box(400, 0.02, 0.18), toon('#f5c84a'), 0, 0.005, Math.sign(z) * 10.6, { cast: false });
  add(st, box(400, 0.25, 3), toon('#c94a3a'), 0, 0.03, 0, { cast: false }); // corredor BRT vermelho
  for (const s of [-1, 1]) { add(st, box(400, 0.4, 0.35), conc, 0, 0.2, s * 1.7); add(st, box(400, 0.3, 6), calc, 0, 0.15, s * 14); add(st, box(400, 0.32, 0.3), toon('#d8d2c4'), 0, 0.16, s * 11); }
  // estação BRT
  { const g = new THREE.Group(); g.position.set(-6, 0, 0); st.add(g); add(g, box(24, 0.9, 3.2), conc, 0, 0.45, 0); for (let k = 0; k < 7; k++) for (const s of [-1, 1]) add(g, cyl(0.08, 0.08, 3.2), toon('#7b8794'), -11 + k * 3.6, 2.5, s * 1.4);
    const teto = add(g, box(25, 0.25, 3.8), toon('#e8eef2'), 0, 4.1, 0); teto.rotation.x = 0.03; for (const s of [-1, 1]) add(g, box(23, 2.2, 0.05), toon('#7fb0c8', { transparent: true, opacity: 0.35 }), 0, 2.0, s * 1.45, { cast: false });
    placa(g, 'BRT TRANSBRASIL · ESTAÇÃO MARGARIDAS', 9, 0.7, { bg: '#1f6fd0' }, 0, 4.7, 1.95, 0); }
  // passarela
  { const g = new THREE.Group(); g.position.set(22, 0, 0); st.add(g); const az = toon('#3d6fa8');
    add(g, box(3, 0.4, 36), az, 0, 6.2, 0); for (const s of [-1, 1]) { add(g, box(0.08, 1.1, 36), toon('#cfd6dd'), s * 1.45, 7.0, 0); for (let k = -3; k <= 3; k++) add(g, cyl(0.25, 0.3, 6.2), conc, s * 1.1, 3.1, k * 5.5); }
    for (const s of [-1, 1]) { const r = add(g, box(3, 0.35, 16), az, 9, 3.1, s * 19); r.rotation.x = 0; r.rotation.z = -0.38 * 0; const ramp = add(g, box(16, 0.35, 3), az, 8, 3.1, s * 19.5); ramp.rotation.z = Math.atan2(6.2, 16); }
    placa(g, 'AV. BRASIL', 5, 0.8, { bg: '#1f7a3a' }, 0, 7.9, 0, Math.PI / 2); }
  // morro (norte) e galpões/lojas (sul)
  morroCasas(st, 10, -78, 90, 34, 300, 31); morroCasas(st, -125, -86, 70, 26, 180, 32); morroCasas(st, 135, -90, 60, 22, 130, 33);
  const r = rng(40); for (let k = 0; k < 18; k++) { const x = -150 + k * 18 + r() * 4, w = 10 + r() * 6, h = 5 + r() * 9; add(st, tbox(w, h, 12, 6), texM(fachadaTex(50 + k, ['#b8b2a6', '#d6c7a8', '#9fb2bd', '#c9a48c', '#e2ddd2'][k % 5]), 1, 1), x, h / 2, 46);
    add(st, tbox(w, 2.2, 0.3, 4), texM(pichacao(70 + k), 1, 1), x, 1.1, 39.6);
    if (k % 2) placa(st, ['MATERIAL DE CONSTRUÇÃO', 'AUTO PEÇAS', 'DEPÓSITO', 'BORRACHARIA 24H', 'SUPERMERCADO', 'LANCHONETE'][k % 6], w * 0.8, 1.1, { bg: ['#c0392b', '#1f6fd0', '#f5d23a', '#2b2f3d', '#58a845', '#e07a1e'][k % 6], fg: k % 6 === 2 ? '#2b2f3d' : '#fff' }, x, h - 0.8, 39.9, 0); }
  // postes de sódio + fios
  X.lampadas = []; for (let x = -150; x <= 150; x += 22) for (const s of [-1, 1]) { const p = poste(st, x, s * 12.2, 9, s > 0 ? Math.PI : 0); p.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; X.lampadas.push(p); }
  for (let x = -150; x < 150; x += 22) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) fio(st, [x, 8.6 - k * 0.3, s * 12.2], [x + 22, 8.6 - k * 0.3, s * 12.2], 0.6 + k * 0.2);
  // relógio de rua 41 °C
  { const g = new THREE.Group(); g.position.set(4, 0, 12.6); st.add(g); add(g, cyl(0.12, 0.14, 4.4), toon('#5c5f66'), 0, 2.2, 0); add(g, box(2.4, 1.1, 0.3), toon('#1d1d22'), 0, 4.9, 0);
    const c = document.createElement('canvas'); c.width = 512; c.height = 240; const x = c.getContext('2d'); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.95), new THREE.MeshBasicMaterial({ map: tx, fog: true })); tela.position.set(0, 4.9, -0.16); tela.rotation.y = Math.PI; g.add(tela); tela.userData.noink = true;
    const tela2 = tela.clone(); tela2.position.z = 0.16; tela2.rotation.y = 0; g.add(tela2);
    X.relogio = { draw: (txt) => { if (X.relogio.last === txt) return; X.relogio.last = txt; x.fillStyle = '#120608'; x.fillRect(0, 0, 512, 240); x.font = '170px Lilita'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ff3a2a'; x.shadowColor = '#ff2010'; x.shadowBlur = 30; x.fillText(txt, 256, 128); x.shadowBlur = 0; tx.needsUpdate = true; }, g };
    X.relogio.draw('41 °C'); dyn(g); }
  // outdoor
  { const g = new THREE.Group(); g.position.set(-30, 0, -16); st.add(g); for (const s of [-1, 1]) add(g, cyl(0.2, 0.2, 8), toon('#6b6f78'), s * 4, 4, 0);
    placa(g, ['CARNAVAL 2027', 'O MAIOR DO MUNDO!'], 12, 4.5, { bg: '#f5d23a', fg: '#c0392b', borda: '#c0392b' }, 0, 9.5, 0.2, 0.15); }
  // viaduto/ladeira do carro do ovo (sul, de x=+70 alto até x=+10 no chão)
  { const g = new THREE.Group(); st.add(g); const L = 64, H = 7, a = Math.atan2(H, L); const rp = add(g, box(L + 1, 0.5, 7), conc, 40, H / 2 - 0.2, 21.5); rp.rotation.z = a;
    add(g, box(40, 0.5, 7), conc, 92, H - 0.2, 21.5); for (let k = 0; k < 6; k++) add(g, box(1.2, H - 0.4, 1.2), conc, 80 + k * 4, (H - 0.4) / 2, 21.5);
    for (const s of [-1, 1]) { const m = add(g, box(L + 1, 0.9, 0.3), conc, 40, H / 2 + 0.45, 21.5 + s * 3.4); m.rotation.z = a; }
    X.ladeira = { x0: 92, x1: 8, h: H, z: 21.5, a }; placa(g, 'ACESSO AV. BRASIL', 5, 0.9, { bg: '#1f7a3a' }, 74, H + 3.2, 21.5, 0); add(g, cyl(0.1, 0.1, 3), toon('#7b8794'), 74, H + 1.5, 21.5); }
  // ônibus e carros largados
  onibus(st, { x: -2, z: 6, ry: 0.15, linha: '397 CAMPO GRANDE' }); onibus(st, { x: 30, z: -6, ry: 3.0, cor: '#f2efe4', faixa: '#58a845', linha: '2336 CASTELO' }); onibus(st, { x: -46, z: 8.5, ry: -0.3, faixa: '#e07a1e', linha: 'BRT 22' });
  const cc = ['#c0392b', '#2f6fd0', '#e8e4da', '#2b2f3d', '#58a845', '#f5d23a', '#8a8f99', '#f07a1e'];
  for (let k = 0; k < 26; k++) { const x = -90 + k * 7.3 + r() * 3, z = (k % 2 ? 1 : -1) * (3.5 + r() * 6.5); if (Math.abs(x + 2) < 8 && z > 0) continue; carro(st, cc[k % cc.length], { x, z, ry: (z > 0 ? 0 : Math.PI) + (r() - 0.5) * 0.8, tipo: ['sedan', 'hatch', 'suv'][k % 3], portaAberta: k % 5 === 0 }); }
  X.carroFogo = carro(st, '#2b2b30', { x: 40, z: 4, ry: 0.7 });
  for (let k = 0; k < 10; k++) arvore(st, -140 + k * 30 + r() * 6, -16 + r() * 2, 5 + r() * 2, k % 3 ? 'copa' : 'palmeira');
  for (let k = 0; k < 60; k++) { const x = -60 + r() * 120, z = (r() - 0.5) * 26; const t = k % 4; if (t === 0) add(st, sph(0.35, 8, 6), toon('#1d1b20'), x, 0.25, z).scale.set(1, 0.8, 1.2); else if (t === 1) { const p = add(st, cyl(0.35, 0.35, 0.22, 12), toon('#26262c'), x, 0.35, z); p.rotation.x = Math.PI / 2; } else if (t === 2) add(st, box(0.5, 0.06, 0.4), toon(['#e0413a', '#f5d23a', '#3d8fd6'][k % 3]), x, 0.03, z, { cast: false }); else add(st, cyl(0.04, 0.04, 0.16, 6), toon('#d8641a'), x, 0.08, z); }
  // carro do ovo (dinâmico)
  X.ovo = dyn(L3.carroDoOvo(S));
  S.add(E.mergeStatic(st));
  return X;
}

// ---------------- QUARTEL 2º GBM (fachada + garagem por dentro) ----------------
export function quartel(E) {
  const S = E.set('quartel'); const st = new THREE.Group(); const X = {};
  const ver = toon('#b8322b'), bege = toon('#e9dcc4'), conc = texM(T.concreto(21, '#a8a49c'), 1, 1), piso = texM(T.concreto(22, '#8e8a84'), 8, 6);
  // chão externo + rua
  add(st, box(300, 0.2, 300), toon('#4a4650'), 0, -0.12, 0, { cast: false }); add(st, box(200, 0.2, 14), texM(T.asfalto(23), 20, 2), 0, -0.05, 20, { cast: false });
  // prédio: 30 x 9 x 20, frente em z=+10
  const Wd = 30, Hd = 9, Dd = 20; add(st, box(Wd, 0.2, Dd), piso, 0, 0.02, 0, { cast: false });
  add(st, tbox(Wd, Hd, 0.4, 3), bege, 0, Hd / 2, -Dd / 2); for (const s of [-1, 1]) add(st, tbox(0.4, Hd, Dd, 3), bege, s * Wd / 2, Hd / 2, 0);
  add(st, box(Wd + 1, 0.5, Dd + 1), toon('#8a7f74'), 0, Hd + 0.25, 0); // laje
  // frente: 3 portões (o do meio aberto), faixa vermelha, letreiro
  for (let k = 0; k < 4; k++) add(st, box(1.6, Hd, 0.5), bege, -Wd / 2 + 0.8 + k * ((Wd - 1.6) / 3), Hd / 2, Dd / 2);
  add(st, box(Wd, 3.2, 0.5), bege, 0, Hd - 1.6, Dd / 2); add(st, box(Wd + 0.2, 0.6, 0.55), ver, 0, Hd - 3.0, Dd / 2);
  placa(st, '2º GBM — QUARTEL DE BOMBEIROS', 16, 1.4, { bg: '#b8322b', fg: '#ffffff', borda: '#f5d23a' }, 0, Hd - 1.4, Dd / 2 + 0.3, 0);
  X.portoes = []; for (const k of [-1, 0, 1]) { const g = dyn(new THREE.Group()); g.position.set(k * 9.47, 0, Dd / 2); S.add(g); const p = add(g, box(7.8, 5.6, 0.15), toon('#c8322b'), 0, 2.8, 0);
    for (let j = 0; j < 7; j++) add(g, box(7.8, 0.05, 0.18), toon('#9a2620'), 0, 0.6 + j * 0.75, 0, { cast: false }); X.portoes.push(g); }
  // garagem por dentro: faixas no piso, armários, ganchos com capacetes, porta de vidro do vestiário, luzes tubulares
  for (const k of [-1, 0, 1]) { add(st, box(0.18, 0.02, Dd - 2), toon('#f5d23a'), k * 9.47 - 3.6, 0.13, 0, { cast: false }); add(st, box(0.18, 0.02, Dd - 2), toon('#f5d23a'), k * 9.47 + 3.6, 0.13, 0, { cast: false }); }
  for (let k = 0; k < 10; k++) { const x = -13 + k * 1.0; add(st, box(0.95, 2.1, 0.6), toon(k % 2 ? '#7d8a96' : '#86939f'), x, 1.05, -Dd / 2 + 0.6); for (let j = 0; j < 3; j++) add(st, box(0.5, 0.03, 0.02), toon('#3a3f48'), x, 1.7 + j * 0.06, -Dd / 2 + 0.92, { cast: false }); add(st, box(0.06, 0.2, 0.04), toon('#2b2f3d'), x + 0.3, 1.1, -Dd / 2 + 0.92); }
  // vestiário com porta de vidro (fundo direito)
  add(st, tbox(0.3, 3.2, 8, 3), bege, 6, 1.6, -Dd / 2 + 4); X.vidro = dyn(new THREE.Group()); X.vidro.position.set(6, 0, -Dd / 2 + 8.3); S.add(X.vidro);
  const caix = toon('#5c6670'); add(X.vidro, box(0.15, 2.4, 0.08), caix, 0.075, 1.2, 0); add(X.vidro, box(0.15, 2.4, 0.08), caix, 1.525, 1.2, 0); add(X.vidro, box(1.6, 0.25, 0.08), caix, 0.8, 2.275, 0); add(X.vidro, box(1.6, 0.4, 0.08), caix, 0.8, 0.2, 0);
  { const vd = add(X.vidro, box(1.3, 1.75, 0.03), new THREE.MeshBasicMaterial({ color: '#bfe2f2', transparent: true, opacity: 0.18, depthWrite: false }), 0.8, 1.275, 0, { cast: false }); vd.userData.ndSkip = true; vd.userData.noink = true;
    for (const [x0, y0] of [[0.35, 1.9], [0.55, 1.7]]) { const r = add(X.vidro, box(0.5, 0.03, 0.01), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5 }), x0, y0, 0.03, { cast: false }); r.rotation.z = 0.7; r.userData.noink = true; r.userData.ndSkip = true; } }
  add(X.vidro, box(0.06, 0.3, 0.08), toon('#d9dde2'), 1.45, 1.15, 0.1); placa(X.vidro, 'VESTIÁRIO', 1.2, 0.25, { bg: '#2b2f3d' }, 0.8, 2.55, 0.06, 0);
  add(st, tbox(Wd / 2 - 6, 3.2, 0.3, 3), bege, 6 + (Wd / 2 - 6) / 2 + 1.6, 1.6, -Dd / 2 + 8.3);
  // ganchos com capacetes e nomes
  X.capacetes = []; const nomes = ['CB JUSSARA', 'SD PAIVA', 'SD ROCHA', 'SD LIMA', 'CB SOUZA', 'SGT BALTAZAR'];
  nomes.forEach((n, k) => { const x = -12 + k * 2.2, y = 2.2, z = Dd / 2 - 0.5 - 18.9 + 0.1; add(st, cyl(0.03, 0.03, 0.25), toon('#c9ced6'), x, y, -Dd / 2 + 0.6 + 0.12).rotation.x = Math.PI / 2;
    const cap = dyn(new THREE.Group()); cap.position.set(x, y - 0.05, -Dd / 2 + 0.95); S.add(cap); add(cap, new THREE.SphereGeometry(0.22, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(n.includes('BALTAZAR') ? '#f5f2ea' : '#c8322b'), 0, 0, 0); const aba = add(cap, cyl(0.3, 0.3, 0.03, 18), toon(n.includes('BALTAZAR') ? '#f5f2ea' : '#c8322b'), 0, 0, 0);
    add(cap, box(0.12, 0.1, 0.04), toon('#e5c158'), 0, 0.12, 0.2); X.capacetes.push(cap);
    placa(st, n, 1.6, 0.28, { bg: '#2b2f3d', fg: '#f5d23a', borda: '#f5d23a' }, x, 1.45, -Dd / 2 + 0.66, 0); });
  // quadro de avisos, bandeira, mangueiras, cones, cartaz 193
  placa(st, ['193', 'EMERGÊNCIA'], 2.2, 1.6, { bg: '#c8322b' }, 9, 2.6, -Dd / 2 + 0.25, 0); placa(st, ['ESCALA', 'DE SERVIÇO'], 1.8, 1.2, { bg: '#f2efe4', fg: '#2b2f3d', borda: '#2b2f3d' }, -2.5, 2.4, -Dd / 2 + 0.25, 0);
  for (let k = 0; k < 4; k++) { const m = add(st, new THREE.TorusGeometry(0.4, 0.12, 8, 20), toon('#d9c46a'), Wd / 2 - 0.4, 1.0 + k * 0.5, -6 + k * 0.3); m.rotation.y = Math.PI / 2; }
  for (let k = 0; k < 6; k++) add(st, new THREE.ConeGeometry(0.2, 0.55, 10), toon('#f07a1e'), -14 + k * 0.5, 0.28, 8.5);
  // detalhes da garagem: barrado vermelho, bandeira, relógio, extintores, abrigo de mangueira, banco, botas, mangueira no chão, manchas de óleo
  { const barra = toon('#b8322b'), branco = toon('#f2efe4');
    add(st, box(Wd - 0.9, 1.0, 0.04), barra, 0, 0.5, -Dd / 2 + 0.22, { cast: false }); add(st, box(Wd - 0.9, 0.08, 0.05), branco, 0, 1.04, -Dd / 2 + 0.22, { cast: false });
    for (const sx of [-1, 1]) { add(st, box(0.04, 1.0, Dd - 0.9), barra, sx * (Wd / 2 - 0.22), 0.5, 0, { cast: false }); add(st, box(0.05, 0.08, Dd - 0.9), branco, sx * (Wd / 2 - 0.22), 1.04, 0, { cast: false }); }
    add(st, box(8.6, 1.0, 0.04), barra, 11.3, 0.5, -Dd / 2 + 8.48, { cast: false }); add(st, box(8.6, 0.08, 0.05), branco, 11.3, 1.04, -Dd / 2 + 8.48, { cast: false });
    // bandeira do Brasil
    add(st, box(2.6, 1.8, 0.04), toon('#1f9e4a'), 2.4, 4.4, -Dd / 2 + 0.24, { cast: false }); const lz = add(st, box(1.3, 1.3, 0.03), toon('#f5d23a'), 2.4, 4.4, -Dd / 2 + 0.27, { cast: false }); lz.scale.set(1.35, 0.95, 1); lz.rotation.z = Math.PI / 4;
    const ci = add(st, new THREE.CircleGeometry(0.42, 24), toon('#2f4fb0'), 2.4, 4.4, -Dd / 2 + 0.3, { cast: false }); const fa = add(st, box(0.86, 0.09, 0.01), branco, 2.4, 4.42, -Dd / 2 + 0.31, { cast: false }); fa.rotation.z = -0.25;
    // relógio
    const rel = add(st, cyl(0.42, 0.42, 0.08, 24), branco, -2.5, 4.3, -Dd / 2 + 0.26); rel.rotation.x = Math.PI / 2; add(st, cyl(0.46, 0.46, 0.06, 24), toon('#2b2f3d'), -2.5, 4.3, -Dd / 2 + 0.23).rotation.x = Math.PI / 2;
    const pon = add(st, box(0.04, 0.3, 0.02), toon('#2b2f3d'), -2.5, 4.42, -Dd / 2 + 0.32, { cast: false }); pon.rotation.z = 0.5; add(st, box(0.03, 0.36, 0.02), toon('#c8322b'), -2.42, 4.3, -Dd / 2 + 0.33, { cast: false }).rotation.z = -1.9;
    // extintores
    for (const [x, z, ry] of [[-14.55, 2.5, Math.PI / 2], [-14.55, -6, Math.PI / 2], [5.3, -9.55, 0], [9.0, -1.45, 0]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; st.add(g);
      add(g, cyl(0.13, 0.13, 0.62, 14), toon('#d2362b'), 0, 1.0, 0); add(g, sph(0.13, 12, 8), toon('#d2362b'), 0, 1.31, 0); add(g, box(0.12, 0.08, 0.06), toon('#2b2f3d'), 0, 1.45, 0); add(g, box(0.18, 0.2, 0.01), branco, 0, 1.0, 0.135, { cast: false });
      add(g, cyl(0.025, 0.025, 0.5, 6), toon('#1a1a20'), 0.14, 1.15, 0.04).rotation.z = 0.25; add(g, box(0.5, 0.5, 0.02), toon('#d2362b'), 0, 1.95, -0.02, { cast: false }); }
    // abrigo de mangueira (caixa vermelha com vidro)
    { const g = new THREE.Group(); g.position.set(-14.6, 0, 5.5); g.rotation.y = Math.PI / 2; st.add(g); add(g, box(1.0, 1.2, 0.3), toon('#c8322b'), 0, 1.5, 0); add(g, box(0.8, 0.9, 0.02), toon('#e8eef2'), 0, 1.5, 0.16, { cast: false });
      const mg = add(g, new THREE.TorusGeometry(0.3, 0.07, 8, 18), toon('#e0c860'), 0, 1.5, 0.19); placa(g, 'MANGUEIRA', 0.9, 0.18, { bg: '#c8322b' }, 0, 2.25, 0.16, 0); }
    // banco de madeira e botas
    add(st, box(0.5, 0.08, 3.2), toon('#8a5a32'), -14.3, 0.48, -2.2); for (const dz of [-1.4, 0, 1.4]) add(st, box(0.42, 0.44, 0.08), toon('#5a3a24'), -14.3, 0.22, -2.2 + dz);
    for (let k = 0; k < 7; k++) { const x = -12.8 + k * 1.3; for (const d of [-0.1, 0.1]) { add(st, box(0.14, 0.42, 0.16), toon('#1d1d22'), x + d, 0.21, -Dd / 2 + 1.12); add(st, box(0.14, 0.06, 0.3), toon('#1d1d22'), x + d, 0.03, -Dd / 2 + 1.2); add(st, box(0.15, 0.05, 0.17), toon('#f5d23a'), x + d, 0.32, -Dd / 2 + 1.12); } }
    // mangueira enrolada solta no chão
    { const pts = []; for (let k = 0; k <= 40; k++) { const u = k / 40; pts.push(new THREE.Vector3(-9 + u * 6 + Math.sin(u * 9) * 0.7, 0.08, 4 + Math.cos(u * 7) * 1.1 + u * 1.5)); }
      add(st, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.06, 6, false), toon('#e0c860'), 0, 0, 0, { cast: false }); add(st, cyl(0.1, 0.08, 0.25, 10), toon('#b8b8c0'), -3, 0.1, 5.5).rotation.z = Math.PI / 2; }
    // manchas de óleo
    for (const [x, z, r] of [[1.2, 3.2, 0.9], [-1.4, -1.5, 0.6], [10.5, 4, 0.7], [-8, -3, 0.5]]) { const m = add(st, new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ color: '#2a2a30', transparent: true, opacity: 0.35, depthWrite: false }), x, 0.14, z, { cast: false }); m.rotation.x = -Math.PI / 2; m.userData.noink = true; m.userData.ndSkip = true; }
    // quadro do turno e cartaz na parede do vestiário
    placa(st, ['TURNO 14H', 'GUARNIÇÃO ABT-12', '6 BOMBEIROS'], 1.8, 1.1, { bg: '#f2efe4', fg: '#2b2f3d', borda: '#c8322b' }, 11.5, 2.3, -Dd / 2 + 8.48, 0);
    placa(st, ['SEGURANÇA', 'EM 1º LUGAR'], 2.0, 0.9, { bg: '#f5d23a', fg: '#2b2f3d', borda: '#2b2f3d' }, -14.75, 3.4, -1.5, Math.PI / 2);
    // engradado de água e balde
    for (let k = 0; k < 6; k++) add(st, cyl(0.12, 0.12, 0.42, 10), new THREE.MeshToonMaterial({ color: '#7fc8ff', gradientMap: toon('#fff').gradientMap }), 13.8 + (k % 3) * 0.26, 0.26, 3 + Math.floor(k / 3) * 0.26);
    add(st, box(0.85, 0.06, 0.6), toon('#2b2f3d'), 14.06, 0.03, 3.13); add(st, cyl(0.22, 0.18, 0.4, 14), toon('#f5d23a'), 12.6, 0.2, 5.5);
  }
  // luminárias tubulares (brilho) no teto
  X.tubos = []; for (let j = 0; j < 3; j++) for (let k = 0; k < 4; k++) { const m = add(st, box(2.4, 0.08, 0.18), glowM('#e8f4ff'), -10.5 + k * 7, Hd - 0.3, -6 + j * 6, { cast: false }); m.userData.noink = true; X.tubos.push(m); }
  // caminhão dentro, portão do meio
  X.caminhao = dyn(L3.caminhaoBombeiro(S)); X.caminhao.position.set(0, 0, 0); X.caminhao.rotation.y = -Math.PI / 2;
  // lado de fora: poste, árvore, muro, hidrante
  poste(st, 16, 15, 8, Math.PI); arvore(st, -20, 14, 6); add(st, cyl(0.16, 0.2, 0.7, 10), toon('#d2362b'), 13, 0.35, 12.5); add(st, sph(0.17, 10, 8), toon('#d2362b'), 13, 0.75, 12.5);
  for (let k = 0; k < 8; k++) add(st, box(4, 2, 0.3), toon('#d9d2c2'), -40 + k * 4, 1, -14 + 0 * k);
  S.add(E.mergeStatic(st));
  return X;
}

// ---------------- VIA DUTRA (trevo km 0 em x<-300; engarrafamento km 20 em x>0) ----------------
export function dutra(E) {
  const S = E.set('dutra'); const st = new THREE.Group(); const X = {}; const r = rng(77);
  const asf = texM(T.asfalto(31), 60, 3), conc = toon('#c9c4ba');
  add(st, box(3000, 0.2, 3000), texM(T.grama(32), 300, 300, '#6a8f48'), 0, -0.35, 0, { cast: false });
  for (const s of [-1, 1]) add(st, box(1400, 0.2, 11), asf, 0, -0.1, s * 7.5, { cast: false });
  for (const s of [-1, 1]) for (const z of [5.7, 9.4]) for (let x = -700; x < 700; x += 6) add(st, box(3, 0.02, 0.14), toon('#f2efe4'), x, 0.005, s * z, { cast: false });
  add(st, box(1400, 0.9, 0.5), conc, 0, 0.45, 0); add(st, box(1400, 0.2, 0.8), conc, 0, 0.1, 0); // New Jersey
  for (const s of [-1, 1]) { add(st, box(1400, 0.32, 0.1), toon('#d9dde2'), 0, 0.65, s * 13.3); for (let x = -700; x < 700; x += 4) add(st, box(0.12, 0.7, 0.12), toon('#8a8f99'), x, 0.35, s * 13.4, { cast: false }); }
  // morros ondulados dos lados
  for (let k = 0; k < 40; k++) { const s = k % 2 ? 1 : -1, x = -700 + k * 36 + r() * 20; const h = add(st, sph(1, 18, 10), toon(['#5f8a3a', '#6d9a42', '#56803a'][k % 3]), x, -6, s * (70 + r() * 60), { cast: false }); h.scale.set(40 + r() * 40, 18 + r() * 18, 30 + r() * 20); }
  for (let k = 0; k < 80; k++) { const s = k % 2 ? 1 : -1; arvore(st, -700 + r() * 1400, s * (20 + r() * 30), 5 + r() * 4, r() < 0.2 ? 'palmeira' : 'copa'); }
  // pórticos com placas verdes
  for (const x of [-420, 60, 300]) { const g = new THREE.Group(); g.position.set(x, 0, 0); st.add(g); for (const s of [-1, 1]) add(g, cyl(0.25, 0.3, 8), toon('#8a8f99'), 0, 4, s * 13.8); add(g, box(0.5, 0.6, 28), toon('#8a8f99'), 0, 7.8, 0);
    placa(g, ['BR-116 VIA DUTRA', 'SÃO PAULO 402'], 9, 3, { bg: '#1f7a3a', borda: '#ffffff' }, 0.3, 6.2, 7, Math.PI / 2); placa(g, ['RIO DE JANEIRO', 'CENTRO 18'], 7, 2.4, { bg: '#1f7a3a' }, -0.3, 6.4, -7, -Math.PI / 2); }
  // marcos de km
  X.km = []; for (const [x, n] of [[-380, 'KM 0'], [40, 'KM 20'], [140, 'KM 21']]) { const g = new THREE.Group(); g.position.set(x, 0, 14); st.add(g); add(g, cyl(0.06, 0.06, 1.4), toon('#d9dde2'), 0, 0.7, 0); placa(g, n, 0.9, 0.5, { bg: '#f2efe4', fg: '#2b2f3d', borda: '#2b2f3d' }, 0, 1.55, 0, Math.PI / 2); }
  // postes de luz altos
  for (let x = -700; x < 700; x += 40) { const p = poste(st, x, 0.6, 12, 0); p.rotation.y = 0; const p2 = poste(st, x + 20, -0.6, 12, Math.PI); }
  // trevo das margaridas (x ~ -400): alça curva elevada + carro com rádio
  { const g = new THREE.Group(); g.position.set(-400, 0, 40); st.add(g); const alca = add(g, new THREE.TorusGeometry(22, 3.2, 6, 40, Math.PI * 1.25), asf, 0, 0.2, 0, { cast: false }); alca.rotation.x = -Math.PI / 2; alca.scale.z = 0.08; alca.position.y = 0.1;
    add(g, new THREE.CircleGeometry(19, 30), texM(T.grama(33), 8, 8, '#7aa64c'), 0, 0.02, 0, { cast: false }).rotation.x = -Math.PI / 2;
    for (let k = 0; k < 30; k++) { const a = k / 30 * Math.PI * 2, rr = 4 + r() * 12; add(g, sph(0.25, 6, 5), toon(['#fff', '#f5d23a', '#f2efe4'][k % 3]), Math.cos(a) * rr, 0.2, Math.sin(a) * rr, { cast: false }); } // margaridas
    placa(g, ['TREVO DAS', 'MARGARIDAS'], 6, 2, { bg: '#1f7a3a' }, 20, 4, -24, 0.6); add(g, cyl(0.12, 0.12, 4), toon('#8a8f99'), 20, 1.8, -24); }
  X.carroRadio = carro(S, '#e8e4da', { x: -392, z: 18, ry: 0.5, portaAberta: true }); dyn(X.carroRadio);
  // engarrafamento km 20 (x 0..400): centenas de carros nas duas pistas
  const cc = ['#c0392b', '#2f6fd0', '#e8e4da', '#2b2f3d', '#58a845', '#f5d23a', '#8a8f99', '#f07a1e', '#e8e4da', '#7a5434'];
  for (let k = 0; k < 150; k++) { const lane = k % 3, s = k % 6 < 3 ? 1 : -1; const x = -40 + Math.floor(k / 6) * 6.2 + r() * 1.5; if (s > 0 && lane === 1 && x < 18 && x > -34) continue;
    const z = s * (3.8 + lane * 3.7); carro(st, cc[Math.floor(r() * cc.length)], { x, z, ry: (s > 0 ? Math.PI : 0) + (r() - 0.5) * 0.25, tipo: ['sedan', 'hatch', 'suv'][Math.floor(r() * 3)], portaAberta: r() < 0.2 }); }
  for (const [x, z, ry] of [[60, 7.5, Math.PI], [130, -7.4, 0], [210, 3.8, Math.PI]]) onibus(st, { x, z, ry, cor: '#e8e4da', faixa: '#2f6fd0', linha: 'RIO x SÃO PAULO' });
  // caminhão do grupo e o bitrem
  X.caminhao = dyn(L3.caminhaoBombeiro(S)); X.bitrem = dyn(L3.bitrem(S));
  S.add(E.mergeStatic(st));
  return X;
}
