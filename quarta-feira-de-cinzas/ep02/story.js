// QUARTA-FEIRA DE CINZAS — Ep. 2 "Entrega Expressa": o episódio inteiro, quadro a quadro, para o motor 3D (engine3d/main.js)
// tempos: beats.mjs (gerado das durações reais das falas); boca: envelope de cada fala (dados.mjs)
import * as THREE from 'three';
import * as SETS from './sets.js';
import { SHOTS, LINES, TOTAL, FPS, shotAt } from './beats.mjs';
import { ENV } from './dados.mjs';
export { TOTAL, FPS };

// ---------------- matemática ----------------
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ez = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
const ezo = (t) => { t = cl(t); return 1 - (1 - t) ** 3; };
const ezi = (t) => { t = cl(t); return t * t * t; };
const V = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const nz = (t, s = 0) => Math.sin(t * 1.3 + s) * 0.6 + Math.sin(t * 2.7 + s * 1.7) * 0.3 + Math.sin(t * 5.1 + s * 2.3) * 0.1;
const hs = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pulse = (t, a, b) => (t >= a && t < b ? 1 : 0);
const q8 = (x) => Math.floor((((x % 1) + 1) % 1) * 8) / 8;

// ---------------- luz ----------------
const LUZ = {
  crepusculo: { sky: '#ffc9a8', ground: '#5a3c52', hemi: 1.15, sun: '#ffb070', sunI: 2.3, az: 200, el: 9, fog: '#d9879a', fogNear: 30, fogFar: 260, skyTop: '#3b3f8f', skyHor: '#ff9a6a', skyLow: '#c76a7a', sunDisc: '#ffd9a0', sunSize: 0.02, glow: '#ff7a4a', sat: 1.12, gain: '#fff4ea', lift: '#0a0410', vig: 0.3, shadowExt: 26, tint: '#fff3ea' },
  horaAzul: { sky: '#8fa6e8', ground: '#3a2c48', hemi: 1.25, sun: '#ff9a5a', sunI: 1.6, az: 160, el: 6, fog: '#6b6aa8', fogNear: 40, fogFar: 320, skyTop: '#1d2560', skyHor: '#e8846a', skyLow: '#5a4a7a', sunDisc: '#ffb070', sunSize: 0.012, glow: '#ff6a4a', sat: 1.1, gain: '#f2f0ff', lift: '#06061a', vig: 0.32, shadowExt: 40, tint: '#f4f0ff', stars: 0.3 },
  noite: { sky: '#5a6aa8', ground: '#20182a', hemi: 0.9, sun: '#9fb0ff', sunI: 0.9, az: 60, el: 40, fog: '#1d2244', fogNear: 30, fogFar: 300, skyTop: '#070a1e', skyHor: '#2a2f5e', skyLow: '#141428', sat: 1.05, gain: '#e8ecff', lift: '#04040c', vig: 0.38, shadowExt: 40, tint: '#e6e8ff', stars: 0.8 },
  garagem: { sky: '#c8d8e8', ground: '#40404a', hemi: 1.0, sun: '#e8f4ff', sunI: 0.8, az: 90, el: 70, fog: '#20242c', fogNear: 20, fogFar: 120, skyTop: '#070a1e', skyHor: '#2a2f5e', sat: 0.95, gain: '#eef4ff', lift: '#05070c', vig: 0.4, shadowExt: 20, tint: '#eef2ff' },
  escuro: { sky: '#3a4458', ground: '#14141a', hemi: 0.45, sun: '#8090c0', sunI: 0.25, az: 90, el: 70, fog: '#0c0e14', fogNear: 10, fogFar: 80, skyTop: '#05060e', skyHor: '#10142a', sat: 0.9, gain: '#d8e0ff', lift: '#020308', vig: 0.5, shadowExt: 20, tint: '#c8d0e8' },
  cabine: { sky: '#6a78b8', ground: '#1a1420', hemi: 0.75, sun: '#9fb0ff', sunI: 0.5, az: 0, el: 60, fog: '#0a0c18', fogNear: 30, fogFar: 200, skyTop: '#03040c', skyHor: '#141a3a', skyLow: '#05060e', sat: 1.05, gain: '#eef0ff', lift: '#05040c', vig: 0.42, shadowExt: 6, tint: '#e8e8ff', stars: 0.6 },
  trevo: { sky: '#9a7ac8', ground: '#2a1838', hemi: 0.95, sun: '#ff7aa0', sunI: 0.9, az: 200, el: 4, fog: '#4a2a5e', fogNear: 35, fogFar: 300, skyTop: '#120a2e', skyHor: '#b84a80', skyLow: '#2a1438', sunDisc: '#ff9ab0', sunSize: 0.006, glow: '#c0407a', sat: 1.15, gain: '#fff0fa', lift: '#06020e', vig: 0.4, shadowExt: 30, tint: '#f4e6ff', stars: 0.7 },
  dutra: { sky: '#5a6aa8', ground: '#1a1622', hemi: 0.85, sun: '#a0b0ff', sunI: 0.8, az: 40, el: 35, fog: '#181c3a', fogNear: 40, fogFar: 330, skyTop: '#05081a', skyHor: '#2a2a5a', skyLow: '#10102a', sat: 1.05, gain: '#e8ecff', lift: '#04040c', vig: 0.4, shadowExt: 40, tint: '#e2e6ff', stars: 0.9 },
};

// ---------------- câmera: travelling + panorâmica + zoom + câmera na mão + roll (5 camadas) ----------------
const cam = (A, B, u, o = {}) => {
  const k = o.lin ? u : (o.ease ?? ez)(u); const p = V(A[0], B[0], k), l = V(A[1], B[1], k), fov = lerp(A[2] ?? 40, B[2] ?? A[2] ?? 40, k);
  const h = o.h ?? 0.025, T = (o.T ?? 0) + u * (o.dur ?? 2) * 1.0;
  p[0] += nz(T * 1.1, 1) * h; p[1] += nz(T * 0.9, 2) * h; p[2] += nz(T, 3) * h; l[0] += nz(T * 0.8, 4) * h * 1.6; l[1] += nz(T * 0.7, 5) * h * 1.6;
  return { pos: p, look: l, fov, roll: (o.roll ?? 0) + nz(T * 0.5, 6) * (o.rollAmp ?? 0.5), near: o.near };
};
// sequência de enquadramentos dentro de um plano: [[t0, fn(u, dt, dur)], ...]
const seq = (lt, D, segs) => { let i = segs.length - 1; while (i > 0 && lt < segs[i][0]) i--; const t0 = segs[i][0], t1 = i + 1 < segs.length ? segs[i + 1][0] : D;
  const r = segs[i][1](cl((lt - t0) / Math.max(1e-3, t1 - t0)), lt - t0, t1 - t0); r.seg = i; r.su = cl((lt - t0) / Math.max(1e-3, t1 - t0)); return r; };
const C = (A, B, o = {}) => (u, dt, dur) => cam(A, B, u, { ...o, dur, T: o.T ?? dt * 0 + (o.seed ?? 0) });

// ---------------- atores ----------------
const actor = (st, c, x, z, o = {}, ex = {}) => { const a = { c, x, z, o: { expr: 'neutral', ...o }, ...ex }; st.actors.push(a); return a; };
const run = (ph, ex = {}) => { const s = Math.sin(2 * Math.PI * ph); return { run: q8(ph), R: { sa: 35 + 22 * s, ea: -100 }, L: { sa: 35 - 22 * s, ea: -100 }, ...ex }; };
const walk = (ph, ex = {}) => { const s = Math.sin(2 * Math.PI * ph); return { walk: Math.round(ph * 16) / 16 % 1, L: { sa: 10 + 10 * s, ea: -12 }, R: { sa: 10 - 10 * s, ea: -12 }, ...ex }; };
const bob = (ph, a = 0.05) => Math.abs(Math.sin(2 * Math.PI * ph)) * a;
const ZC = ['z_abada', 'z_abada2', 'z_abada3', 'z_abada4', 'z_fada', 'z_pirata', 'z_gari', 'z_marinheiro', 'z_turista', 'z_abada2'];
// zumbi dançando (pose quantizada: a textura é compartilhada pela multidão)
const zd = (i, t, rate = 1, ex = {}) => { const ph = q8(t * rate * 0.9 + hs(i)); const s = Math.sin(2 * Math.PI * ph);
  return { expr: ['zumbiDanca', 'zumbi', 'zumbiQuieto'][i % 3], dance: ph, L: { sa: 140 + Math.round(28 * s), ea: 25 }, R: { sa: 130 - Math.round(28 * s), ea: 35 }, headTilt: Math.round(s * 8), ...ex }; };
const zr = (i, t, rate = 1.4, ex = {}) => { const ph = q8(t * rate + hs(i)); const s = Math.sin(2 * Math.PI * ph); return { expr: i % 2 ? 'zumbiAtento' : 'zumbi', run: ph, L: { sa: 115 + Math.round(18 * s), ea: 20 }, R: { sa: 105 - Math.round(18 * s), ea: 25 }, ...ex }; };
const zomb = (st, i, x, z, o, ex = {}) => { const a = { c: ex.c || ZC[i % ZC.length], x, z, o, shared: true, flip: hs(i * 3.3) < 0.5, ...ex }; st.actors.push(a); return a; };

// ---------------- FX ----------------
const fxSmoke = (st, t, x, z, n = 26, h = 30, col = '#3a3040', sp = 0.12) => { for (let k = 0; k < n; k++) { const u = (t * sp + k / n) % 1; st.fx.push({ p: [x + Math.sin(k * 1.7) * 1.5 + u * 6, 1 + u * h, z + Math.cos(k * 2.3) * 1.2], s: 3 + u * 9, cel: 1, col, a: 0.55 * (1 - u) * cl(u * 8), rot: k }); } };
const fxFire = (st, t, x, y, z, n = 10, s0 = 1.4) => { for (let k = 0; k < n; k++) { const u = (t * 1.5 + k / n) % 1; st.fx.push({ p: [x + Math.sin(k * 5) * 0.6, y + u * 1.8, z + Math.cos(k * 3) * 0.4], s: s0 * (1 - u * 0.6), cel: 8, col: '#ffffff', a: 1 - u, add: true }); } };
const fxConf = (st, t, cx, cz, w = 30, n = 60, y0 = 7) => { const cols = ['#e0413a', '#f5d23a', '#3d8fd6', '#58a845', '#c05bd6']; for (let k = 0; k < n; k++) { const u = (t * 0.12 + hs(k)) % 1; st.fx.push({ p: [cx + (hs(k + 9) - 0.5) * w + Math.sin(t + k) * 0.5, y0 - u * y0, cz + (hs(k + 4) - 0.5) * w * 0.4], s: 0.13, cel: 3, col: cols[k % 5], rot: t * 3 + k }); } };
const fxDust = (st, t, x, z, k0 = 0, n = 5, s = 0.9) => { for (let k = 0; k < n; k++) { const u = (t * 2.2 + k / n + hs(k0)) % 1; st.fx.push({ p: [x - u * 0.8 + Math.sin(k * 7 + k0) * 0.3, 0.15 + u * 0.5, z + Math.cos(k * 5 + k0) * 0.3], s: s * (0.4 + u * 0.8), cel: 0, col: '#e9e0d0', a: 0.9 * (1 - u), rot: k + t }); } };
const fxHeat = (st, t, cx, cz, w = 40, n = 30) => { for (let k = 0; k < n; k++) { const u = (t * 0.25 + hs(k)) % 1; st.fx.push({ p: [cx + (hs(k + 1) - 0.5) * w, 0.3 + u * 2.5, cz + (hs(k + 2) - 0.5) * w * 0.5], s: 2.5 + u * 2, cel: 1, col: '#ffb08a', a: 0.12 * Math.sin(u * Math.PI), rot: k }); } };
const fxBang = (st, p, k, s = 1.2, col = '#fff6a0') => { if (k < 0 || k > 1) return; st.fx.push({ p, s: s * (0.4 + ezo(k * 2) * 0.8), cel: 2, col, a: 1 - ezi(k), rot: k * 2 }); };
const fxExcl = (st, p, k, s = 0.55, cel = 13) => { if (k < 0) return; const pop = k < 0.15 ? ezo(k / 0.15) * 1.25 : 1.0 + 0.25 * Math.max(0, 1 - (k - 0.15) * 5); st.fx.push({ p, s: s * pop, cel, col: '#ffffff', a: cl(2 - k * 2) }); };
const fxSweat = (st, t, p, k0 = 0) => { for (let k = 0; k < 2; k++) { const u = (t * 1.4 + k * 0.5 + k0) % 1; st.fx.push({ p: [p[0] + (k ? 0.22 : -0.2), p[1] - u * 0.35, p[2]], s: 0.13, cel: 4, col: '#ffffff', a: 1 - u }); } };
const fxNotes = (st, t, p, n = 6, spread = 1.2) => { const cols = ['#ffd23a', '#ff7ab0', '#7ae0ff', '#ffffff']; for (let k = 0; k < n; k++) { const u = (t * 0.6 + k / n) % 1; st.fx.push({ p: [p[0] + Math.sin(k * 2.1 + t) * spread * u, p[1] + u * 2.2, p[2] + Math.cos(k * 1.3) * spread * u], s: 0.35, cel: 10, col: cols[k % 4], a: Math.sin(u * Math.PI), rot: Math.sin(t * 3 + k) * 0.3 }); } };
const fxGlow = (st, p, s, col, a = 1) => st.fx.push({ p, s, cel: 5, col, a, add: true });
const fxSpeed = (st, t, camP, n = 14, col = '#ffffff') => { for (let k = 0; k < n; k++) { const u = (t * 3 + hs(k)) % 1; st.fx.push({ p: [camP[0] + (hs(k + 3) - 0.5) * 6, camP[1] + (hs(k + 5) - 0.5) * 3, camP[2] - 3 - u * 4], s: 1.2, cel: 9, col, a: 0.35 * Math.sin(u * Math.PI), add: true, rot: 0 }); } };

// ---------------- HUD ----------------
const T2 = (g, s, x, y, size, fill = '#fff', align = 'center', lw) => { g.font = `${size}px Lilita`; g.textAlign = align; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.miterLimit = 2;
  g.lineWidth = lw ?? Math.max(4, size * 0.2); g.strokeStyle = '#000'; g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y); };
const N2 = (g, s, x, y, size, fill = '#fff', align = 'left', w = 'bold') => { g.font = `${w} ${size}px Nunito`; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillStyle = fill; g.fillText(s, x, y); };
const rr = (g, x, y, w, h, r, fill, stroke, lw = 3) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } };
const wrap = (g, s, max) => { const w = s.split(' '), out = []; let cur = ''; for (const p of w) { const t = cur ? cur + ' ' + p : p; if (g.measureText(t).width > max && cur) { out.push(cur); cur = p; } else cur = t; } if (cur) out.push(cur); return out; };
const heart = (g, x, y, s, col = '#ff3a5a') => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-14, -4, -8, -16, 0, -8); g.bezierCurveTo(8, -16, 14, -4, 0, 6); g.fillStyle = col; g.fill(); g.lineWidth = 2.2 / s; g.strokeStyle = '#1a0a10'; g.stroke(); g.restore(); };
const eye = (g, x, y) => { g.save(); g.translate(x, y); g.beginPath(); g.ellipse(0, 0, 13, 8, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(0, 0, 4.5, 0, 7); g.fillStyle = '#222'; g.fill(); g.restore(); };
let LEG = !(typeof location !== 'undefined' && location.search.includes('semlegenda'));
const legenda = (g, t) => { const l = LINES.find((l) => t >= l.t0 - 0.05 && t < l.t1 + 0.3); if (!l || !LEG) return; g.font = '44px Lilita'; const ls = wrap(g, l.txt, 1040); const y0 = 684 - (ls.length - 1) * 52;
  ls.forEach((s, i) => T2(g, s, 640, y0 + i * 52, 44, '#ffffff', 'center', 10)); };
const fmtK = (n) => (n >= 1000 ? (n / 1000).toFixed(n >= 100000 ? 0 : 1).replace('.', ',') + ' mil' : String(Math.round(n)));
const CHAT = [['kaique_fan22', 'kd a graça kkkk', '#ffd23a'], ['bia.rj', 'força mano', '#7ae0ff'], ['tio_do_pastel', 'alguém viu a mãe dele??', '#ff9a7a'], ['luana_mengao', 'turbante azul, anotado', '#9aff8a'],
  ['ze_da_tijuca', 'tô procurando aqui no méier', '#ffb0e0'], ['jp.gamer', 'FICA EM CASA KAIQUE!!!', '#ffd23a'], ['dona_cida', 'a gente tá contigo, meu filho', '#7ae0ff'], ['rafa_021', 'compartilhando no zap da família', '#9aff8a'],
  ['bruna.ss', 'vi uma baiana na av brasil', '#ff9a7a'], ['lucas_vasco', 'mano tranca tudo', '#ffb0e0'], ['tati.o', 'ela vai voltar', '#7ae0ff'], ['mc_pixote', 'força guerreiro', '#ffd23a']];
const liveUI = (g, t, o = {}) => { // interface da live do Kaíque
  const v = o.viewers ?? 104000; rr(g, 26, 24, 132, 44, 22, '#e0242a'); g.beginPath(); g.arc(50, 46, 7, 0, 7); g.fillStyle = (t * 2) % 1 < 0.6 ? '#fff' : '#ffb0b0'; g.fill(); N2(g, 'AO VIVO', 64, 55, 24, '#fff', 'left', '900');
  rr(g, 168, 24, 168, 44, 22, 'rgba(0,0,0,0.55)'); eye(g, 194, 46); N2(g, fmtK(v), 214, 55, 24, '#fff', 'left', '800');
  rr(g, 26, 76, 250, 34, 17, 'rgba(0,0,0,0.45)'); N2(g, '@kaique.gamer', 40, 100, 20, '#fff', 'left', '800');
  if (o.chat !== false) { const n = o.n ?? Math.floor(t * 1.3); const list = o.only ? o.only : CHAT; const shown = []; for (let i = Math.max(0, n - 5); i < n; i++) shown.push(list[i % list.length]);
    shown.forEach((c, i) => { const y = 540 - (shown.length - 1 - i) * 46; g.font = '800 20px Nunito'; const w = g.measureText(c[0] + '  ' + c[1]).width + 28; rr(g, 26, y - 30, Math.min(560, w), 38, 14, 'rgba(0,0,0,0.5)'); N2(g, c[0], 40, y - 4, 20, c[2], 'left', '900'); const w0 = g.measureText(c[0] + '  ').width; N2(g, c[1], 40 + w0, y - 4, 20, '#fff', 'left', '700'); }); }
  const nh = o.hearts ?? 6; for (let k = 0; k < nh; k++) { const u = (t * 0.5 + hs(k)) % 1; heart(g, 1190 + Math.sin(u * 9 + k) * 24, 600 - u * 380, 1.6 + hs(k + 2), ['#ff3a5a', '#ff7ab0', '#ffd23a', '#ff5a3a'][k % 4]); } };
const phone = (g, cx, cy, h, draw, ang = 0) => { const w = h * 0.5; g.save(); g.translate(cx, cy); g.rotate(ang); g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 30; rr(g, -w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 34, '#16161c'); g.shadowBlur = 0;
  rr(g, -w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 34, null, '#000', 5); g.save(); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 24); g.clip(); draw(g, -w / 2, -h / 2, w, h); g.restore();
  rr(g, -36, -h / 2 + 6, 72, 16, 8, '#0a0a0e'); g.restore(); };
let FOTO = null, FOTO2 = null; // foto da Dona Rose (viva) no celular
const fotoRose = (E) => { const c = document.createElement('canvas'); c.width = 360; c.height = 640; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#ffb35a'); gr.addColorStop(1, '#ff6a8a'); g.fillStyle = gr; g.fillRect(0, 0, 360, 640);
  for (let k = 0; k < 90; k++) { g.fillStyle = ['#e0413a', '#f5d23a', '#3d8fd6', '#58a845', '#fff'][k % 5]; g.save(); g.translate(hs(k) * 360, hs(k + 7) * 640); g.rotate(k); g.fillRect(-5, -3, 10, 6); g.restore(); }
  for (let k = 0; k < 9; k++) { g.fillStyle = ['#e0413a', '#f5d23a', '#3d8fd6'][k % 3]; g.beginPath(); g.moveTo(k * 40, 40); g.lineTo(k * 40 + 40, 40 + 6); g.lineTo(k * 40 + 20, 80); g.fill(); }
  const k = 0.42; g.save(); g.setTransform(k, 0, 0, k, 130, 620); E.drawChar2(g, { ...E.CAST.rose, zombie: false }, { expr: 'beam', L: 'up', R: 'wave', dance: 0.25 }); g.restore();
  const k2 = 0.36; g.save(); g.setTransform(k2, 0, 0, k2, 270, 640); E.drawChar2(g, E.CAST.kaique, { expr: 'grin', L: 'thumb', R: 'hang' }); g.restore();
  g.font = '34px Lilita'; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = '#000'; g.strokeText('CARNAVAL 2027', 180, 130); g.fillStyle = '#fff'; g.fillText('CARNAVAL 2027', 180, 130); return c; };
const roseViva = (E, t) => { if (!FOTO2) { FOTO2 = document.createElement('canvas'); FOTO2.width = 360; FOTO2.height = 640; } const g = FOTO2.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#1a0e3a'); gr.addColorStop(0.6, '#6a2a6a'); gr.addColorStop(1, '#2a1a2a'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = gr; g.fillRect(0, 0, 360, 640);
  g.fillStyle = 'rgba(255,220,180,0.25)'; g.beginPath(); g.ellipse(180, 560, 170, 50, 0, 0, 7); g.fill(); const ph = q8(t * 0.9); const s = Math.sin(2 * Math.PI * ph);
  const k = 0.42; g.setTransform(k, 0, 0, k, 180 + s * 6, 600); E.drawChar2(g, E.CAST.rose, { expr: 'zumbiDanca', dance: ph, L: { sa: 150 + 25 * s, ea: 25 }, R: { sa: 140 - 25 * s, ea: 30 }, headTilt: s * 8 }); g.setTransform(1, 0, 0, 1, 0, 0); return FOTO2; };
const telaLigacao = (g, x, y, w, h, k) => { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#2a1a4a'); gr.addColorStop(1, '#0e0a1a'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  const cx = x + w / 2; const pr = k < 0.72 ? 1 + 0.08 * Math.sin(k * 40) : 1; g.save(); g.beginPath(); g.arc(cx, y + h * 0.32, 74 * pr, 0, 7); g.clip(); g.drawImage(FOTO, 60, 260, 200, 230, cx - 80, y + h * 0.32 - 92, 160, 184); g.restore();
  g.beginPath(); g.arc(cx, y + h * 0.32, 74 * pr, 0, 7); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke();
  N2(g, 'Mãe', cx - 14, y + h * 0.53, 40, '#fff', 'center', '900'); heart(g, cx + 50, y + h * 0.53 - 13, 1.4);
  if (k < 0.72) N2(g, 'chamando' + '...'.slice(0, 1 + Math.floor(k * 30) % 3), cx, y + h * 0.6, 24, '#c8c0e8', 'center', '700');
  else { rr(g, cx - 120, y + h * 0.56, 240, 50, 25, '#e0242a'); N2(g, 'CAIXA POSTAL', cx, y + h * 0.56 + 34, 24, '#fff', 'center', '900'); }
  g.beginPath(); g.arc(cx, y + h * 0.85, 38, 0, 7); g.fillStyle = '#e0242a'; g.fill(); g.save(); g.translate(cx, y + h * 0.85); g.rotate(2.35); rr(g, -20, -7, 40, 14, 7, '#fff'); g.restore(); };
const telaFoto = (g, x, y, w, h) => { g.drawImage(FOTO, x, y, w, h); rr(g, x + 14, y + h - 70, w - 28, 52, 14, 'rgba(0,0,0,0.5)'); N2(g, 'Mãe', x + 30, y + h - 36, 26, '#fff', 'left', '900'); heart(g, x + 104, y + h - 45, 1.3); };
const telaApp = (g, x, y, w, h, k, nao = -1) => { g.fillStyle = '#f6f2ea'; g.fillRect(x, y, w, h); g.fillStyle = '#f2a81d'; g.fillRect(x, y, w, 96); N2(g, 'RAPIDINHO', x + w / 2, y + 66, 34, '#fff', 'center', '900');
  rr(g, x + 16, y + 112, w - 32, 200, 16, '#e8e2d6'); g.lineWidth = 7; g.strokeStyle = '#2f6fd0'; g.setLineDash([12, 9]); g.beginPath(); g.moveTo(x + 60, y + 280); g.bezierCurveTo(x + 120, y + 200, x + 180, y + 260, x + w - 60, y + 140); g.stroke(); g.setLineDash([]);
  g.beginPath(); g.arc(x + 60, y + 280, 11, 0, 7); g.fillStyle = '#e0242a'; g.fill(); g.beginPath(); g.arc(x + w - 60, y + 140, 11, 0, 7); g.fillStyle = '#58a845'; g.fill();
  N2(g, 'RIO', x + 60, y + 306, 18, '#333', 'center', '900'); N2(g, 'SÃO PAULO', x + w - 60, y + 170, 18, '#333', 'center', '900');
  N2(g, 'Entrega #0001 · caixa térmica', x + 22, y + 350, 19, '#555', 'left', '800'); N2(g, 'Destino: Butantan, São Paulo', x + 22, y + 378, 19, '#555', 'left', '700'); N2(g, 'Distância: 402 km · Modo: A PÉ', x + 22, y + 406, 19, '#555', 'left', '700');
  const big = ezo(k * 3); g.save(); g.translate(x + w / 2, y + 470); g.scale(big, big); N2(g, 'TEMPO ESTIMADO', 0, -14, 20, '#888', 'center', '900'); N2(g, '4 DIAS', 0, 40, 58, '#e0242a', 'center', '900'); g.restore();
  N2(g, 'Gelo restante: 27 h', x + w / 2, y + h - 30, 20, '#c0392b', 'center', '900');
  if (nao >= 0) { g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(x, y, w, h); const s = ezo(nao * 4); g.save(); g.translate(x + w / 2, y + h / 2); g.scale(s, s); rr(g, -w / 2 + 18, -120, w - 36, 240, 20, '#fff');
    N2(g, 'Deseja cancelar', 0, -60, 28, '#222', 'center', '900'); N2(g, 'a entrega?', 0, -26, 28, '#222', 'center', '900');
    const tap = nao > 0.42; rr(g, -w / 2 + 34, 20, (w - 84) / 2, 70, 16, '#e5e5e5'); N2(g, 'SIM', -w / 2 + 34 + (w - 84) / 4, 66, 28, '#999', 'center', '900');
    rr(g, 8, 20, (w - 84) / 2, 70, 16, tap ? '#2fa84a' : '#f2a81d', tap ? '#0a5a1a' : null, 4); N2(g, 'NÃO', 8 + (w - 84) / 4, 66, 30, '#fff', 'center', '900'); g.restore();
    if (nao > 0.3 && nao < 0.6) { const kk = (nao - 0.3) / 0.3; g.beginPath(); g.arc(x + w / 2 + (w - 84) / 4 + 8, y + h / 2 + 55, 26 + kk * 24, 0, 7); g.fillStyle = `rgba(255,255,255,${0.6 * (1 - kk)})`; g.fill(); }
    if (nao > 0.55) { const kk = ezo((nao - 0.55) * 5); rr(g, x + 20, y + h - 140, w - 40, 80, 18, `rgba(47,168,74,${kk})`); N2(g, 'ENTREGA MANTIDA ✓', x + w / 2, y + h - 90, 24, `rgba(255,255,255,${kk})`, 'center', '900'); } } };
const notif = (g, k) => { const y = lerp(-140, 30, ezo(k * 5)) - (k > 0.85 ? ezi((k - 0.85) / 0.15) * 200 : 0); rr(g, 360, y, 560, 110, 26, 'rgba(250,250,252,0.96)', '#000', 4);
  rr(g, 384, y + 22, 66, 66, 16, '#f2a81d'); N2(g, 'R', 417, y + 70, 44, '#fff', 'center', '900'); N2(g, 'RAPIDINHO · agora', 470, y + 46, 20, '#777', 'left', '800'); N2(g, 'NOVO PEDIDO! Pizza calabresa', 470, y + 78, 26, '#111', 'left', '900'); };
const titulo = (g, k, D) => { const a = cl(k * 3) * cl((D - k * D) * 2); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(10,5,20,0.25)'; g.fillRect(0, 0, 1280, 720);
  const s1 = 0.6 + 0.4 * ezo(k * 4) + Math.sin(k * 6) * 0.01; g.translate(640, 330); g.scale(s1, s1); g.rotate(-0.03);
  T2(g, 'QUARTA-FEIRA', 0, -40, 128, '#ffd23a', 'center', 22); T2(g, 'DE CINZAS', 0, 80, 128, '#ffffff', 'center', 22); g.restore(); g.save(); g.globalAlpha = a * cl(k * 4 - 0.6);
  rr(g, 640 - 330, 455, 660, 62, 31, '#e0242a', '#000', 5); T2(g, 'EPISÓDIO 2 · ENTREGA EXPRESSA', 640, 500, 40, '#ffffff', 'center', 8);
  T2(g, 'KM 0  ·  GELO 27:00', 640, 572, 34, '#7ae0ff', 'center', 8); g.restore(); };
const badge = (g, t) => { const s = shotAt(t); const i = SHOTS.indexOf(s); const iT = SHOTS.findIndex((x) => x.id === 'giz'), iTr = SHOTS.findIndex((x) => x.id === 'trevo'), iK = SHOTS.findIndex((x) => x.id === 'km20');
  if (i < iT) return; const km = i >= iK ? 'KM 20' : i >= iTr ? 'KM 0' : 'KM 0'; const p = cl((t - SHOTS[iT].t0) / (SHOTS[iK].t1 - SHOTS[iT].t0)); const mins = Math.round(27 * 60 - p * 140); const gelo = `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`;
  rr(g, 1280 - 290, 22, 266, 44, 22, 'rgba(10,10,20,0.6)', '#000', 3); N2(g, km, 1280 - 270, 53, 22, '#ffd23a', 'left', '900'); N2(g, 'GELO ' + gelo, 1280 - 40, 53, 22, '#7ae0ff', 'right', '900'); };

// ---------------- cenários (init) ----------------
let R, AV, Q, D, CAB, EE;
export const REFS = () => ({ rua: R, avenida: AV, quartel: Q, dutra: D, cabine: CAB }); // usado pelo exportador do Blender (engine3d/exportar_blender.mjs)
const cabine = (E) => { const { add, box, cyl, toon, glowM, placa } = E.L3; const S = E.set('cabine'); const g = new THREE.Group(); S.add(g); const X = {};
  const verm = toon('#a8282a'), esc = toon('#26262e'), cinza = toon('#5a5d66'), banco = toon('#1c1c22');
  add(g, box(3.4, 0.1, 3.2), toon('#33333b'), 0, 0, 0); add(g, box(3.4, 0.1, 3.2), verm, 0, 2.15, 0); add(g, box(0.1, 2.2, 3.2), verm, -1.05, 1.1, 0); add(g, box(0.05, 0.55, 1.3), toon('#0c0e1c'), -0.99, 1.55, 0, { cast: false });
  for (const s of [-1, 1]) { add(g, box(2.4, 1.0, 0.08), verm, 0.1, 0.5, s * 1.55); add(g, box(2.4, 0.35, 0.08), verm, 0.1, 1.98, s * 1.55); add(g, box(0.18, 0.85, 0.08), verm, -0.95, 1.42, s * 1.55); add(g, box(0.18, 0.85, 0.08), verm, 1.22, 1.42, s * 1.55);
    for (let k = 0; k < 4; k++) add(g, box(0.02, 0.02, 0.02), toon('#e8e8e8'), -0.6 + k * 0.5, 1.0, s * 1.5); }
  add(g, box(0.62, 0.48, 3.0), banco, -0.55, 0.3, 0); add(g, box(0.2, 1.0, 3.0), banco, -0.9, 1.0, 0); for (let k = 0; k < 6; k++) add(g, box(0.6, 0.02, 0.02), toon('#40404a'), -0.55, 0.55, -1.25 + k * 0.5, { cast: false });
  add(g, box(0.55, 0.42, 3.0), esc, 1.1, 0.95, 0); add(g, box(0.5, 0.07, 3.0), cinza, 1.0, 1.17, 0);
  for (const s of [-1, 1]) add(g, box(0.1, 1.0, 0.12), verm, 1.35, 1.65, s * 1.45); add(g, box(0.1, 0.12, 3.0), verm, 1.35, 2.1, 0); add(g, box(0.1, 0.1, 3.0), verm, 1.35, 1.2, 0);
  const vidro = new THREE.MeshBasicMaterial({ color: '#8ab0d8', transparent: true, opacity: 0.12, depthWrite: false }); const ws = add(g, box(0.02, 0.9, 2.9), vidro, 1.36, 1.65, 0, { cast: false }); ws.userData.ndSkip = true;
  const vol = add(g, new THREE.TorusGeometry(0.21, 0.03, 8, 22), esc, 0.72, 1.32, -0.82); vol.rotation.set(0, Math.PI / 2, 0); vol.rotation.z = 0.5; add(g, cyl(0.03, 0.03, 0.4), esc, 0.88, 1.22, -0.82).rotation.z = 1.0;
  X.mostr = []; for (const dz of [-1.0, -0.62, 0.55]) { const m = add(g, new THREE.CircleGeometry(0.075, 18), glowM('#7fe0ff'), 0.82, 1.03, dz, { cast: false }); m.rotation.y = -Math.PI / 2; m.userData.noink = true; X.mostr.push(m); }
  X.botao = add(g, cyl(0.07, 0.07, 0.05, 18), glowM('#ff2a2a'), 0.95, 1.22, -0.05, { cast: false }); X.botao.userData.noink = true;
  placa(g, 'SIRENE', 0.36, 0.1, { bg: '#2b2f3d', fg: '#ff5a4a', borda: '#ff5a4a' }, 0.83, 1.06, -0.05, -Math.PI / 2);
  placa(g, ['SGT. BALTAZAR', 'DIRIGE COM CINTO'], 0.5, 0.18, { bg: '#f5d23a', fg: '#2b2f3d', borda: '#2b2f3d' }, -0.98, 1.95, 0.9, Math.PI / 2);
  add(g, box(0.06, 0.24, 0.16), toon('#2b2f3d'), 0.83, 1.05, 0.25); // rádio
  return X; };
export async function init(E) { EE = E;
  R = await SETS.rua(E); AV = SETS.avenida(E); Q = SETS.quartel(E); D = SETS.dutra(E); CAB = cabine(E);
  AV.ovo.rotation.y = Math.PI; Q.capacetes[5].visible = false; AV.capo = E.L3.carro(E.set('avenida'), '#e0a020', { x: 12, z: 9.4, ry: Math.PI / 2, tipo: 'hatch' }); FOTO = fotoRose(E);
  AV.relogio.draw('41 °C');
}

// ---------------- estado contínuo de cada cenário ----------------
const ruaBase = (st, t, o = {}) => { st.set = 'rua'; st.light = LUZ.crepusculo;
  const w = 0.11, hx = 18 + Math.cos(t * w) * 48, hz = -18 + Math.sin(t * w) * 40; R.heli.position.set(hx, 30, hz); R.heli.rotation.set(0.08, -t * w + Math.PI, 0.05); R.heli.userData.rot.rotation.y = t * 38;
  if (o.turb) { const [p, r] = o.turb; R.turb.position.set(...p); R.turb.rotation.set(...r); } else { R.turb.position.set(8.5, 0.06, 4.6); R.turb.rotation.set(-Math.PI / 2, 0, 0.4); } SETS.panoOnda(R.turb, t);
  R.porta.rotation.y = o.porta ?? 0; R.giz.userData.draw(o.giz ?? 0);
  fxSmoke(st, t, 70, -38, 22, 34); fxSmoke(st, t, -55, 30, 20, 30, '#4a3a48', 0.1); fxFire(st, t, 19.4, 0.9, -2.2, 8, 1.2); fxConf(st, t, 8, 0, 34, 40, 6);
  if (o.horda !== false) for (let i = 0; i < 16; i++) { const x = 30 + (i % 6) * 2.1 + hs(i) * 1.2, z = -3.2 + Math.floor(i / 6) * 2.3 + hs(i + 5); const p = zd(i, t, 0.8); zomb(st, i, x, z, p, { y: bob(p.dance, 0.04), roll: Math.sin(p.dance * 6.28) * 4 }); }
  st.lights.push({ p: [19, 1.5, -2.2], c: '#ff8a3a', i: 5, d: 16 }); };
const KA = (st, ex = {}, o = {}) => actor(st, 'kaique', 5.25, -7.0, { pose: 'sit', expr: 'sad', R: 'holdUp', propR: 'celular', L: 'hang', ...o }, { y: 4.52, ground: 4.21, ...ex });
const avBase = (st, t, o = {}) => { st.set = 'avenida'; st.light = LUZ.horaAzul; AV.relogio.draw('41 °C'); fxHeat(st, t, -10, 4, 60, 26); fxSmoke(st, t, 40, 4, 22, 26, '#2a2430', 0.14); fxFire(st, t, 40, 1.0, 4, 9, 1.5);
  st.lights.push({ p: [40, 1.6, 4], c: '#ff7a2a', i: 6, d: 22 }); };
const horda = (st, t, n, fn) => { for (let i = 0; i < n; i++) fn(i); };
const qBase = (st, t, o = {}) => { st.set = 'quartel'; st.light = o.luz || LUZ.garagem; const k = o.gate ?? 1; const pg = Q.portoes[1]; pg.scale.y = Math.max(0.02, 1 - k); pg.position.y = 5.6 * k;
  const on = o.tubos ?? 1; Q.tubos.forEach((m, i) => (m.visible = on > 0.5 || (on > 0 && hs(i + Math.floor(t * 12)) < on))); Q.caminhao.position.set(0, 0, 0); Q.caminhao.rotation.y = -Math.PI / 2;
  if (o.capPorta) { const c = Q.capacetes[0]; c.position.set(7.42, 1.02, -1.55); c.rotation.set(0.3, 0, 0.2); } else { const c = Q.capacetes[0]; c.position.set(-12, 2.35, -9.05); c.rotation.set(0, 0, 0); }
  Q.vidro.rotation.y = o.vidro ?? 0;
  if (on > 0.5 || (on > 0 && hs(Math.floor(t * 12)) < on)) { st.lights.push({ p: [-8, 7.5, -4], c: '#dff0ff', i: 7 * (o.li ?? 1), d: 26 }); st.lights.push({ p: [6, 7.5, -3], c: '#dff0ff', i: 6 * (o.li ?? 1), d: 24 }); } };
const cabBase = (st, t, o = {}) => { st.set = 'cabine'; st.light = LUZ.cabine; const sir = o.sirene ?? 0;
  st.lights.push({ p: [0.6, 1.1, 0], c: '#7fe0ff', i: 1.4, d: 3 }); const pass = (t * 0.7) % 1; st.lights.push({ p: [lerp(6, -6, pass), 2.6, 3.5], c: '#ffb060', i: 5 * Math.sin(pass * Math.PI), d: 6 });
  if (sir > 0) { const ph = (t * 3) % 1; st.lights.push({ p: [0.8, 2.6, -0.8], c: ph < 0.5 ? '#ff2020' : '#2050ff', i: 9 * sir, d: 6 }); }
  for (let k = 0; k < 8; k++) { const u = (t * 0.9 + k / 8) % 1; for (const s of [-1, 1]) fxGlow(st, [lerp(5, -5, u), 2.4 + hs(k) * 0.5, s * 4.5], 1.0, '#ffb060', 0.5 * Math.sin(u * Math.PI)); } };
const cabCast = (st, t, ex = {}) => { const P = (c, z, xo, o, e2 = {}) => actor(st, c, -0.5 + xo, z, { pose: 'sit', ...o, ...(ex[c] || {}) }, { y: 0.55 + (c === 'kaique2' ? 0.02 : 0), sx: 0.92, ...e2 });
  P('baltazar', -0.95, 0.0, { expr: 'stern', R: { sa: 60, ea: -70 }, L: { sa: 40, ea: -60 } }); P('zefa', -0.38, -0.05, { expr: 'neutral', R: 'hold', propR: 'pan' }); P('kaique2', 0.12, 0.02, { expr: 'neutral', R: 'hold', propR: 'selfie' });
  P('helena', 0.55, -0.04, { expr: 'neutral', L: 'cross', R: 'cross' }); P('toninho', 1.0, 0.0, { expr: 'neutral', L: 'hold', R: 'hang' }); };
const dutraBase = (st, t, o = {}) => { st.set = 'dutra'; st.light = o.luz || LUZ.dutra; const C2 = D.caminhao; const [x, z, ry] = o.cam ?? [12, 7.5, 0]; C2.position.set(x, 0, z); C2.rotation.y = ry;
  const gf = C2.userData.giroflex; const sir = o.sirene ?? 0; gf[0].material.color.set(sir && (t * 3) % 1 < 0.5 ? '#ff2a2a' : '#5a1010'); gf[1].material.color.set(sir && (t * 3) % 1 >= 0.5 ? '#2a6bff' : '#10205a');
  const b = D.bitrem; b.position.set(...(o.bit ?? [-4, 0, 7.5])); b.rotation.y = 0; const fl = o.farois ?? 0; b.userData.farois.forEach((m) => m.material.color.setRGB(lerp(0.15, 1, fl), lerp(0.15, 0.98, fl), lerp(0.15, 0.85, fl)));
  D.carroRadio.position.set(-392, 0, 18); };
const radioCrowd = (st, t, n = 16) => { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + 0.3, r = 3.4 + hs(i) * 4.0; const p = zd(i, t, 1.1); zomb(st, i, -392 + Math.cos(a) * r * 1.2, 24.0 + Math.sin(a) * r * 0.75, p, { y: bob(p.dance, 0.05), roll: Math.sin(p.dance * 6.28) * 5 }); } };
const rose = (st, t, ex = {}) => { const ph = q8(t * 0.9 + 0.3), s = Math.sin(ph * 6.28); return actor(st, 'rose', -390.3, 16.0, { expr: 'zumbiDanca', dance: ph, L: { sa: 150 + Math.round(25 * s), ea: 25 }, R: { sa: 140 - Math.round(25 * s), ea: 30 }, headTilt: Math.round(s * 8) }, { y: bob(ph, 0.05), roll: s * 5, ...ex }); };
const jamCrowd = (st, t, turn = -1) => { for (let i = 0; i < 170; i++) { const lane = [5.6, 9.4, 13.2, -5.6, -9.4, -1.2][i % 6] + (hs(i) - 0.5) * 1.2; const x = -30 + hs(i + 11) * 170;
    if (Math.abs(lane - 7.5) < 2.6 && x > -24 && x < 18) continue; const tt = turn >= 0 ? cl((t - turn - hs(i) * 0.25 - Math.max(0, x - 10) * 0.004) * 6) : 0;
    const p = tt > 0.5 ? { expr: 'zumbiAtento', L: { sa: 120, ea: 20 }, R: { sa: 115, ea: 25 }, look: -1 } : zd(i, t, 0.5, { expr: 'zumbiQuieto' });
    zomb(st, i, x, lane, p, { y: tt > 0 && tt < 1 ? Math.sin(tt * Math.PI) * 0.25 : bob(p.dance ?? 0, 0.03), flip: tt > 0.5 ? false : hs(i * 3.3) < 0.5, s: 0.95 + hs(i + 2) * 0.1 }); if (tt > 0 && tt < 1 && i % 3 === 0) fxExcl(st, [x, 2.9, lane], tt, 0.6); } };

// ---------------- os planos ----------------
const lo = (sh, id) => sh.lines.find((l) => l.id === id).t0 - sh.t0, le = (sh, id) => sh.lines.find((l) => l.id === id).t1 - sh.t0;
const SC = {
  // ===== 1. A LIVE =====
  abre(st, lt, Dd, t) { ruaBase(st, t, { turb: [[lerp(-8, 14, lt / Dd), 1.2 + Math.sin(lt * 2.2) * 0.8, 1.5 + Math.sin(lt) * 1.2], [lt * 1.4, lt * 0.8, lt * 2]] }); KA(st, {}, { expr: 'sad' });
    st.cam = cam([[-26, 24, 12], [12, 3, -6], 46], [[-1.5, 6.2, 5.5], [5.25, 4.9, -6.8], 34], lt / Dd, { ease: (u) => ez(u * 0.92 + 0.08 * u * u), dur: Dd, h: 0.04 }); st.dof = { focus: 14, cinf: 1.5 };
    st.lights.push({ p: [5.3, 5.0, -6.5], c: '#9fd8ff', i: 1.6, d: 3 }); st.fade = 1 - ez(lt / 1.4); },
  live1(st, lt, Dd, t, sh) { ruaBase(st, t); st.lights.push({ p: [5.3, 5.1, -6.5], c: '#9fd8ff', i: 2.0, d: 3 });
    const r = seq(lt, Dd, [[0, C([[6.6, 1.3, 2.4], [5.25, 4.9, -6.9], 30], [[6.3, 1.4, 1.2], [5.25, 5.0, -6.9], 24], { h: 0.02 })], [1.3, C([[5.3, 6.1, -5.25], [5.25, 4.95, -7.0], 50], [[5.3, 6.05, -5.35], [5.25, 4.96, -7.0], 47], { h: 0.012, rollAmp: 1.4 })]]);
    st.cam = r.cam || r; KA(st, {}, { expr: r.seg ? 'sad' : 'sad', look: r.seg ? 0 : 0.2 }); st.dof = r.seg ? { focus: 2.1, cinf: 6 } : { focus: 8.5, cinf: 3 };
    if (r.seg) st.hud.push((g) => liveUI(g, t, { viewers: lerp(2300, 9800, ez(lt / Dd)), n: 2 + Math.floor((lt - 1.3) * 1.2) })); },
  ligacao(st, lt, Dd, t) { ruaBase(st, t); st.lights.push({ p: [5.3, 5.1, -6.5], c: '#9fd8ff', i: 2.0, d: 3 });
    const r = seq(lt, Dd, [[0, C([[5.3, 6.1, -5.25], [5.25, 4.95, -7.0], 50], [[5.3, 6.07, -5.3], [5.25, 4.96, -7.0], 48], { h: 0.01 })], [3.4, C([[6.7, 5.95, -5.4], [5.2, 4.95, -7.0], 40], [[6.55, 5.9, -5.5], [5.2, 4.95, -7.0], 36], { h: 0.01 })]]);
    st.cam = r; const down = r.seg ? ez((lt - 3.4) / 0.8) : 0; KA(st, { tears: r.seg ? 0.25 : 0 }, { expr: r.seg ? 'holdtears' : 'worried', R: down > 0.5 ? 'hold' : 'holdUp', look: r.seg ? -0.4 : 0 });
    st.dof = r.seg ? { focus: 1.4, cinf: 6 } : { focus: 2.1, cinf: 14 };
    if (!r.seg) st.hud.push((g) => { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 0, 1280, 720); phone(g, 640, 360 + (1 - ezo(lt * 3)) * 400, 560, (g2, x, y, w, h) => telaLigacao(g2, x, y, w, h, lt / 4.6), Math.sin(lt * 1.3) * 0.02); }); },
  live2(st, lt, Dd, t, sh) { ruaBase(st, t); st.lights.push({ p: [5.3, 5.1, -6.5], c: '#9fd8ff', i: 2.0, d: 3 }); const l0 = lo(sh, 'k02');
    const r = seq(lt, Dd, [[0, C([[5.3, 6.1, -5.25], [5.25, 4.95, -7.0], 50], [[5.3, 6.0, -5.45], [5.25, 4.97, -7.0], 45], { h: 0.014, rollAmp: 1.6 })], [l0 + 2.6, C([[5.3, 6.1, -5.25], [5.25, 4.95, -7.0], 50], [[5.3, 6.1, -5.25], [5.25, 4.95, -7.0], 48], { h: 0.008 })], [l0 + 5.0, C([[9.5, 2.2, 0.8], [5.25, 4.9, -6.9], 30], [[8.6, 2.6, 0.2], [5.25, 4.95, -6.9], 26], { h: 0.02 })]]);
    st.cam = r; const tr = 0.3 + 0.6 * ez(lt / Dd); KA(st, { tears: tr }, { expr: lt > l0 + 1.0 ? 'cry' : 'holdtears', headTilt: r.seg === 2 ? 8 : 0 });
    st.dof = r.seg === 0 ? { focus: 2.1, cinf: 6 } : r.seg === 1 ? { focus: 2.1, cinf: 16 } : { focus: 9.5, cinf: 3 };
    if (r.seg === 0) st.hud.push((g) => { liveUI(g, t, { viewers: lerp(9800, 31000, lt / Dd), n: 4 + Math.floor(lt * 1.1) }); if (lt > l0 + 1.6) { const k = ezo((lt - l0 - 1.6) * 3); phone(g, 1040, 330, 300 * k + 1, (g2, x, y, w, h) => telaFoto(g2, x, y, w, h), 0.08); } });
    if (r.seg === 1) st.hud.push((g) => { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 0, 1280, 720); phone(g, 640, 352, 590, (g2, x, y, w, h) => telaFoto(g2, x, y, w, h), Math.sin(lt) * 0.02); }); },
  live3(st, lt, Dd, t, sh) { const k = lt / Dd; ruaBase(st, t, { turb: [[lerp(-2, 12, k), 0.35 + Math.abs(Math.sin(lt * 3)) * 0.6, -4.0 + k * 1.5], [lt * 2, lt, lt * 3]] }); st.lights.push({ p: [5.3, 5.1, -6.5], c: '#9fd8ff', i: 2.0, d: 3 });
    const r = seq(lt, Dd, [[0, C([[6.5, 5.4, -5.2], [5.2, 5.0, -7.0], 38], [[7.2, 5.6, -4.2], [5.2, 4.95, -7.0], 40], { h: 0.015 })], [2.7, C([[3.6, 0.35, -3.2], [5.0, 1.1, -7.3], 34], [[3.9, 0.4, -3.5], [5.0, 1.1, -7.3], 32], { h: 0.01 })], [4.0, C([[9, 7, 6], [5.25, 4.5, -6.9], 34], [[10.5, 9.5, 9], [5.25, 4.3, -6.9], 38], { h: 0.02 })]]);
    st.cam = r; KA(st, { tears: 0.55 }, { expr: r.seg === 0 ? 'holdtears' : 'sad', R: 'holdUp' }); st.dof = r.seg === 1 ? { focus: 4.2, cinf: 3 } : { focus: 2.2, cinf: 4 }; },
  cidade(st, lt, Dd, t, sh) { const r = seq(lt, Dd, [[0, C([[-60, 12, 30], [-30, 18, -78], 26], [[-20, 14, 30], [30, 20, -78], 26], { h: 0.02 })], [3.6, C([[-36, 1.0, 13], [-22, 1.6, 0], 34], [[-26, 1.2, 13], [-12, 1.6, 0], 32], { h: 0.02 })], [7.1, C([[6.5, 6.0, -1], [5.25, 4.8, -6.9], 40], [[10, 34, 34], [6, 2, -6], 42], { h: 0.02, ease: ezi })]]);
    st.cam = r;
    if (r.seg < 2) { avBase(st, t); st.dof = { focus: r.seg ? 12 : 90, cinf: 1.2 };
      for (let i = 0; i < 70; i++) { const x = -40 + (i % 14) * 2.4 + hs(i) * 1.4, z = -8 + Math.floor(i / 14) * 2.6 + hs(i + 3); const p = zd(i, t, 0.9); zomb(st, i, x, z, p, { y: bob(p.dance, 0.05), roll: Math.sin(p.dance * 6.28) * 5 }); }
      for (const x of [-34, -12]) st.lights.push({ p: [x, 8.5, 0], c: '#ffb050', i: 6, d: 24 }); }
    else { ruaBase(st, t); KA(st, { tears: 0.5 }, { expr: 'sad' }); st.dof = { focus: 10, cinf: 1.5 }; st.lights.push({ p: [5.3, 5.1, -6.5], c: '#9fd8ff', i: 2.0, d: 3 }); } },
  titulo(st, lt, Dd, t) { ruaBase(st, t); st.cam = cam([[-6, 1.4, 3], [10, 3, -2], 50], [[-6, 1.6, 3], [14, 22, -10], 54], lt / Dd, { dur: Dd, h: 0.02 }); st.dof = { focus: 30, cinf: 2.5 }; st.flash = lt < 0.15 ? 0.6 * (1 - lt / 0.15) : 0;
    st.hud.push((g) => titulo(g, lt / Dd, Dd)); },
  // ===== 3. O GRUPO =====
  giz(st, lt, Dd, t, sh) { const kg = cl(lt / Dd * 0.75); ruaBase(st, t, { giz: kg }); grupoRua(st, t, { bal: 'giz' });
    const r = seq(lt, Dd, [[0, C([[6.0, 3.4, 3.0], [6.2, 0, 1.3], 46], [[6.4, 2.9, 2.6], [6.4, 0, 1.2], 42], { h: 0.01 })], [2.4, C([[9.8, 0.55, 2.9], [7.9, 0.9, 0.5], 40], [[9.4, 0.5, 2.6], [7.9, 0.95, 0.5], 36], { h: 0.015 })], [4.7, C([[3.4, 1.5, 7.0], [6.4, 0.8, 0.6], 38], [[4.4, 1.7, 6.4], [6.4, 0.8, 0.6], 40], { h: 0.02 })]]);
    st.cam = r; st.dof = r.seg === 0 ? { focus: 3.2, cinf: 4 } : { focus: r.seg === 1 ? 3.0 : 6.5, cinf: 3 }; },
  app(st, lt, Dd, t, sh) { ruaBase(st, t, { giz: 0.75 + 0.25 * cl(lt / Dd) }); grupoRua(st, t, { ton: 'phone' });
    const r = seq(lt, Dd, [[0, C([[3.3, 0.85, 2.6], [4.7, 0.95, 0.6], 40], [[3.5, 0.9, 2.3], [4.7, 0.95, 0.6], 34], { h: 0.015 })], [2.5, C([[3.3, 0.85, 2.6], [4.7, 0.95, 0.6], 40], [[3.3, 0.85, 2.6], [4.7, 0.95, 0.6], 40], { h: 0.01 })], [4.7, C([[9.6, 1.2, 3.6], [6.6, 0.9, 0.6], 40], [[9.0, 1.3, 3.2], [6.6, 0.9, 0.6], 38], { h: 0.015 })]]);
    st.cam = r; st.dof = { focus: r.seg === 2 ? 3.6 : 2.4, cinf: r.seg === 1 ? 14 : 3.5 };
    if (r.seg === 1) st.hud.push((g) => { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(0, 0, 1280, 720); phone(g, 640, 360, 600, (g2, x, y, w, h) => telaApp(g2, x, y, w, h, (lt - 2.5) / 2.2), -0.03 + Math.sin(lt) * 0.015); }); },
  appnao(st, lt, Dd, t) { ruaBase(st, t, { giz: 1 }); grupoRua(st, t, { ton: lt > 2.2 ? 'decidido' : 'phone' });
    const r = seq(lt, Dd, [[0, C([[3.3, 0.85, 2.6], [4.7, 0.95, 0.6], 40], [[3.3, 0.85, 2.6], [4.7, 0.95, 0.6], 40], { h: 0.008 })], [2.2, C([[3.6, 0.7, 2.0], [4.7, 1.0, 0.6], 34], [[3.8, 0.75, 1.8], [4.7, 1.05, 0.6], 30], { h: 0.012 })]]);
    st.cam = r; st.dof = { focus: 1.9, cinf: r.seg ? 4 : 14 };
    if (!r.seg) st.hud.push((g) => { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(0, 0, 1280, 720); phone(g, 640, 360, 600, (g2, x, y, w, h) => telaApp(g2, x, y, w, h, 1, lt / 3.3), -0.03); }); },
  porta(st, lt, Dd, t) { const ko = ezo((lt - 0.2) / 0.25); ruaBase(st, t, { giz: 1, porta: -1.75 * cl(ko) + (lt > 0.45 ? Math.sin((lt - 0.45) * 14) * 0.12 * Math.exp(-(lt - 0.45) * 3) : 0) });
    grupoRua(st, t, { olhar: lt > 0.3 ? -1 : 0, susto: lt > 0.3 }); const kz = lerp(-7.3, -3.0, cl((lt - 0.35) / 2.4)), ph = lt * 2.3;
    if (lt > 0.2) actor(st, 'kaique2', 5.3, kz, { expr: 'determined', ...run(ph, { dir: 1 }), R: 'up', propR: 'selfie' }, { y: bob(ph, 0.06) });
    st.cam = cam([[3.4, 1.05, -1.0], [5.1, 1.3, -7.0], 40], [[3.6, 1.1, -1.6], [5.2, 1.3, -5.5], 36], lt / Dd, { dur: Dd, h: 0.03 }); st.dof = { focus: 6, cinf: 2.5 }; if (lt > 0.22 && lt < 0.4) st.cam.pos[1] += Math.sin(lt * 90) * 0.03; fxBang(st, [5.0, 1.4, -7.0], (lt - 0.25) * 3, 1.3); },
  kchega(st, lt, Dd, t, sh) { ruaBase(st, t, { giz: 1, porta: -1.75 }); const kz = lerp(-3.4, -1.3, ezo(lt / 2.4)), ph = lt * 2.2, parado = lt > 2.4;
    grupoRua(st, t, { olhar: -1, susto: true }); actor(st, 'kaique2', 5.9, kz, parado ? { expr: 'scream', R: 'wave', L: 'hang' } : { expr: 'scream', ...run(ph, { dir: 1 }), R: 'wave' }, { y: parado ? 0 : bob(ph, 0.06) });
    const r = seq(lt, Dd, [[0, (u) => cam([[5.9, 1.15, kz + 2.7], [5.9, 1.1, kz], 40], [[5.9, 1.15, kz + 2.5], [5.9, 1.12, kz], 38], u, { h: 0.035, dur: 2.2 })], [2.2, C([[7.5, 1.4, -3.4], [6.1, 1.35, 0.3], 44], [[7.4, 1.42, -3.1], [6.1, 1.4, 0.3], 40], { h: 0.02 })]]);
    st.cam = r; st.dof = { focus: r.seg ? 2.8 : 2.6, cinf: 3 }; if (r.seg === 0) fxDust(st, t, 5.9, kz + 0.3, 3, 4, 0.6); },
  discussao(st, lt, Dd, t, sh) { ruaBase(st, t, { giz: 1, porta: -1.75 }); const L = (id) => lo(sh, id), E2 = (id) => le(sh, id);
    const fala = (id) => lt >= L(id) - 0.2 && lt < E2(id) + 0.3; const zefaK = ez((lt - L('z01')) / 1.8);
    const kExpr = fala('k05') ? 'cry' : fala('k06') ? 'sadsmile' : lt > E2('z01') && lt < L('k06') ? 'holdtears' : 'worried';
    actor(st, 'kaique2', 6.1, -1.0, { expr: kExpr, R: fala('k05') && lt > L('k05') + 2.6 ? 'point' : fala('k06') ? { sa: 165, ea: 5 } : 'hold', propR: 'selfie', L: 'hang' }, { tears: fala('k05') ? 0.7 : lt > L('k05') ? 0.35 : 0.1 });
    actor(st, 'helena', 6.95, 0.05, { expr: fala('h01') ? 'stern' : fala('h02') ? (lt < L('h02') + 2.0 ? 'bored' : 'stern') : lt > E2('h02') ? 'gentle' : 'worried', R: fala('h01') ? 'point' : fala('h02') && lt > L('h02') + 3.6 ? 'point' : 'cross', L: fala('h02') && lt < L('h02') + 1.6 ? 'chin' : 'cross' });
    actor(st, 'zefa', lerp(5.3, 5.62, zefaK), lerp(-0.2, -0.7, zefaK), { expr: fala('z01') ? (lt < L('z01') + 3.4 ? 'gentle' : 'stern') : lt > E2('z01') ? 'smugsmile' : 'worried', L: zefaK > 0.5 && lt < L('h02') ? { sa: 78, ea: 10 } : 'hang', R: 'hold', propR: 'pan' });
    actor(st, 'toninho', 4.2, 0.55, { expr: fala('k06') ? 'sadsmile' : 'worried', L: 'hold', R: 'hang' }); actor(st, 'baltazar', 7.95, 0.75, { expr: fala('k06') ? 'gentle' : 'stern', L: 'hip', R: 'hang', propR: 'axe' });
    const segs = [[0, C([[5.55, 1.05, -2.5], [6.95, 1.55, 0.05], 40], [[5.6, 1.1, -2.3], [6.95, 1.6, 0.05], 36], { h: 0.015 })], [L('h01') + 2.4, C([[7.65, 1.62, -2.0], [6.95, 1.58, 0.05], 38], [[7.6, 1.63, -1.85], [6.95, 1.6, 0.05], 35], { h: 0.012 })],
      [L('k05') - 0.1, C([[6.0, 1.05, 1.35], [6.1, 1.4, -1.0], 40], [[6.0, 1.05, 1.2], [6.1, 1.42, -1.0], 36], { h: 0.014 })], [L('k05') + 2.9, C([[4.3, 1.2, -1.6], [6.6, 1.25, -0.4], 40], [[4.6, 1.25, -1.9], [6.6, 1.3, -0.4], 38], { h: 0.015 })],
      [L('z01') - 0.1, C([[5.75, 1.2, 1.55], [5.9, 1.15, -0.9], 40], [[5.75, 1.15, 1.3], [5.9, 1.12, -0.9], 36], { h: 0.012 })], [L('z01') + 3.4, C([[5.0, 1.5, 1.45], [5.62, 1.45, -0.7], 38], [[5.0, 1.52, 1.3], [5.62, 1.47, -0.7], 35], { h: 0.012 })],
      [L('h02') - 0.1, C([[7.7, 1.6, -2.0], [6.95, 1.58, 0.05], 38], [[7.8, 1.58, -2.3], [6.9, 1.55, 0.05], 44], { h: 0.012 })], [L('h02') + 2.8, C([[3.8, 1.5, -3.2], [6.3, 1.2, 0], 44], [[4.0, 1.55, -3.0], [6.3, 1.25, 0], 42], { h: 0.015 })],
      [L('k06') - 0.1, C([[6.15, 0.75, 1.3], [6.1, 1.4, -1.0], 44], [[6.1, 0.7, 1.15], [6.1, 1.5, -1.0], 40], { h: 0.014 })], [L('k06') + 2.6, C([[8.9, 1.45, -2.7], [6.2, 1.3, 0.0], 46], [[8.7, 1.5, -2.5], [6.2, 1.35, 0.0], 42], { h: 0.015 })]];
    const r = seq(lt, Dd, segs); st.cam = r; st.dof = { focus: [2.9, 2.4, 2.4, 2.6, 2.5, 2.2, 2.5, 3.2, 2.3, 3.4][r.seg], cinf: 3.5 };
    if (r.seg === 8) { const k = lt - L('k06'); st.hud.push((g) => { const s = ezo((k - 1.6) * 3); if (s > 0) { g.save(); g.translate(880, 210); g.scale(s, s); g.rotate(-0.08); rr(g, -150, -70, 300, 140, 30, '#e0242a', '#000', 6); eye(g, -95, -22); T2(g, '104 MIL', 20, 0, 58, '#fff', 'center', 9); N2(g, 'assistindo', 0, 44, 24, '#fff', 'center', '900'); g.restore(); } }); } },
  saida(st, lt, Dd, t) { ruaBase(st, t, { giz: 1, porta: -1.75 }); const x0 = 6.2 - lt * 1.25, ph = lt * 1.6;
    [['baltazar', 0.0, 0.2, 'axe'], ['helena', 0.9, -0.5], ['kaique2', 0.4, 0.6, 'selfie'], ['zefa', 1.3, 0.9, 'pan'], ['toninho', -0.6, 1.3]].forEach(([c, dx, dz, pr], i) => actor(st, c, x0 + dx, dz, { expr: 'determined', ...walk(ph + i * 0.21, { dir: -1 }), propR: pr }, { y: bob(ph + i * 0.21, 0.03) }));
    st.cam = cam([[-2.2, 0.6, 0.6], [6, 1.5, 0.4], 40], [[-1.4, 0.75, 0.3], [4, 1.8, 0.4], 44], lt / Dd, { dur: Dd, h: 0.02 }); st.dof = { focus: 5, cinf: 2 }; },
  // ===== 4. 41 GRAUS =====
  av41(st, lt, Dd, t) { avBase(st, t); for (let i = 0; i < 60; i++) { const x = -40 + (i % 12) * 2.2 + hs(i) * 1.3, z = -9 + Math.floor(i / 12) * 1.9 + hs(i + 3); const p = zd(i, t, 0.5, { expr: 'zumbiQuieto' }); zomb(st, i, x, z, p, { y: bob(p.dance, 0.03), roll: Math.sin(p.dance * 6.28) * 3 }); }
    const r = seq(lt, Dd, [[0, C([[4.2, 4.4, 8.2], [7, 4.9, 12.6], 30], [[5.0, 4.6, 9.4], [7, 4.9, 12.6], 24], { h: 0.01 })], [2.2, C([[-8, 3.6, 15], [-28, 1.2, -4], 36], [[-12, 2.8, 14], [-28, 1.4, -4], 34], { h: 0.02 })]]);
    st.cam = r; st.dof = r.seg ? { focus: 25, cinf: 1.5 } : { focus: 3.6, cinf: 4 }; for (const x of [-34, -12]) st.lights.push({ p: [x, 8.5, -6], c: '#ffb050', i: 5, d: 22 }); },
  calor(st, lt, Dd, t, sh) { avBase(st, t); hordaAv(st, t, 0); const gx = lerp(-22, -16, lt / Dd), ph = lt * 1.2; grupoAv(st, t, gx, { agach: true, ph, sh, lt });
    const L = (id) => lo(sh, id); const r = seq(lt, Dd, [[0, C([[gx + 4.0, 1.1, 10.7], [gx + 3.2, 1.2, 8.2], 40], [[gx + 3.9, 1.1, 10.5], [gx + 3.2, 1.22, 8.2], 35], { h: 0.012 })], [L('h03') + 3.6, C([[gx + 3.7, 1.15, 10.1], [gx + 3.2, 1.25, 8.2], 34], [[gx + 3.6, 1.15, 10.0], [gx + 3.2, 1.25, 8.2], 29], { h: 0.01 })],
      [L('b02') - 0.2, C([[gx - 1, 1.1, 12.4], [gx + 1, 0.9, 8.2], 46], [[gx + 1.5, 1.1, 12.4], [gx + 2.5, 0.9, 8.2], 46], { h: 0.02 })], [L('b02') + 2.4, C([[gx - 1.0, 1.15, 10.8], [gx - 1.6, 1.25, 8.6], 38], [[gx - 1.05, 1.15, 10.6], [gx - 1.6, 1.27, 8.6], 34], { h: 0.012 })]]);
    st.cam = r; st.dof = { focus: [2.6, 1.95, 4.2, 2.3][r.seg], cinf: 4 }; if (r.seg < 2) fxSweat(st, t, [gx + 3.2, 1.62, 8.25]); },
  plim(st, lt, Dd, t) { avBase(st, t); const gx = -16; const tv = 0.75; hordaAv(st, t, tv, lt); grupoAv(st, t, gx, { agach: true, ph: 0, sustoT: lt > 0.3, lt });
    const r = seq(lt, Dd, [[0, C([[gx + 0.45, 1.2, 10.4], [gx, 1.25, 8.25], 36], [[gx + 0.4, 1.2, 10.2], [gx, 1.27, 8.25], 30], { h: 0.008 })], [1.2, C([[gx + 1, 0.7, 6.6], [-28, 1.6, -5], 30], [[gx + 1, 0.7, 6.6], [-28, 1.7, -5], 20], { h: 0.006, ease: ezo })]]);
    st.cam = r; st.dof = r.seg ? { focus: 20, cinf: 1.5 } : { focus: 2.2, cinf: 4 }; if (lt > 0.25 && lt < 1.4) fxGlow(st, [gx + 0.3, 1.05, 8.3], 0.6, '#9fd8ff', 0.8);
    st.hud.push((g) => notif(g, cl((lt - 0.2) / 3))); },
  desculpa(st, lt, Dd, t) { avBase(st, t); hordaAv(st, t, -5, lt + 3.4, { avanca: lt / Dd }); grupoAv(st, t, -16, { agach: true, ph: 0, culpa: true, lt });
    const r = seq(lt, Dd, [[0, C([[-16.4, 1.2, 10.4], [-16, 1.25, 8.25], 36], [[-16.35, 1.2, 10.2], [-16, 1.27, 8.25], 30], { h: 0.012 })], [2.3, C([[-10.5, 1.2, 11.6], [-17, 1.1, 8.2], 44], [[-10.0, 1.2, 11.4], [-20, 1.2, 4], 40], { h: 0.015 })]]);
    st.cam = r; st.dof = { focus: r.seg ? 6.5 : 2.2, cinf: 3.5 }; fxSweat(st, t, [-16, 1.62, 8.3]); },
  corre(st, lt, Dd, t) { avBase(st, t); hordaAv(st, t, -5, 10, { corre: lt + 0.0, x0: -22 }); grupoAv(st, t, -16, { agach: false, grito: true, lt });
    const r = seq(lt, Dd, [[0, C([[-17.2, 1.5, 10.8], [-17.6, 1.55, 8.6], 42], [[-17.25, 1.5, 10.6], [-17.6, 1.57, 8.6], 37], { h: 0.04, rollAmp: 2 })], [1.05, C([[-15, 1.3, 6.6], [-22, 1.4, 2], 40], [[-15, 1.3, 6.6], [-26, 1.6, 0], 34], { h: 0.03 })]]);
    st.cam = r; st.dof = { focus: r.seg ? 8 : 2.2, cinf: 3 }; if (r.seg && r.su < 0.35) st.blur = [60 * (1 - r.su / 0.35), 0]; },
  fuga(st, lt, Dd, t) { avBase(st, t); const gx = -12 + lt * 5.2; hordaAv(st, t, -5, 10, { corre: lt + 2.1, x0: gx - 14 }); grupoAv(st, t, gx, { corre: true, lt });
    const r = seq(lt, Dd, [[0, (u, dt) => cam([[gx - 1, 1.3, 15.5], [gx - 2, 1.1, 9], 46], [[gx - 1, 1.3, 15.5], [gx - 2, 1.1, 9], 46], u, { h: 0.05, rollAmp: 2.5, T: t })], [1.6, (u) => cam([[gx + 6, 0.7, 9.4], [gx, 1.2, 9.2], 50], [[gx + 5, 0.75, 9.4], [gx, 1.2, 9.2], 46], u, { h: 0.05, rollAmp: 2, T: t })]]);
    st.cam = r; st.dof = { focus: r.seg ? 5 : 6.4, cinf: 2 }; fxSpeed(st, t, st.cam.pos); },
  frigideira(st, lt, Dd, t, sh) { avBase(st, t); const hit = le(sh, 'z02') + 0.1; const kz = cl((lt - hit) / 0.9);
    actor(st, 'zefa', 9.8, 9.6, { expr: lt < hit ? 'angry' : 'smugsmile', R: lt < hit - 0.35 ? { sa: 175, ea: 10 } : lt < hit + 0.15 ? { sa: 95, ea: 5 } : { sa: 60, ea: -20 }, propR: 'pan', L: 'hip' });
    const zx = lerp(8.2, 1.5, ezo(kz)), zy = Math.sin(kz * Math.PI) * 1.6; zomb(st, 3, kz > 0 ? zx : 8.5 - Math.max(0, 0.3 - Math.abs(lt - hit)) * 0, 9.4, kz > 0 ? { expr: 'shock', L: 'up', R: 'up' } : zr(3, t), { roll: kz > 0 ? kz * 540 : 0, y: zy, shared: false, c: 'z_abada3' });
    hordaAv(st, t, -5, 10, { corre: lt + 5.3, x0: -4 }); fxBang(st, [8.9, 1.7, 9.5], (lt - hit) * 2.5, 1.6); for (let k = 0; k < 6; k++) fxBang(st, [8.9 + Math.cos(k) * (lt - hit) * 2, 1.7 + Math.sin(k * 2) * (lt - hit), 9.5], (lt - hit) * 1.5, 0.35, '#ffd23a');
    st.cam = cam([[11.6, 1.1, 12.4], [9.2, 1.4, 9.5], 40], [[11.9, 1.0, 12.0], [9.0, 1.5, 9.5], 36], lt / Dd, { dur: Dd, h: 0.025 }); if (lt > hit && lt < hit + 0.25) { st.cam.pos[1] += Math.sin(lt * 80) * 0.05; st.flash = 0.25 * (1 - (lt - hit) / 0.25); }
    st.dof = { focus: 3.0, cinf: 3 }; },
  onibus(st, lt, Dd, t) { avBase(st, t); const ph = lt * 2.4; const cx = 12;
    // Toninho escorrega por cima do capô de um carro parado (12, 9) e cai do outro lado
    const fase = lt < 0.3 ? 0 : lt < 1.0 ? 1 : lt < 1.35 ? 2 : 3, ks = ez((lt - 0.3) / 0.7);
    const tx = fase === 0 ? lerp(8.4, 10.7, lt / 0.3) : fase === 1 ? lerp(10.7, 13.2, ks) : fase === 2 ? lerp(13.3, 13.9, (lt - 1.0) / 0.35) : 13.9 + (lt - 1.35) * 4.8, ty = fase === 1 ? 0.98 + Math.sin(ks * Math.PI) * 0.06 : fase === 2 ? 0.6 * (1 - (lt - 1.0) / 0.35) : 0;
    actor(st, 'toninho', tx, 7.95, fase === 1 ? { pose: 'sit', expr: 'scream', L: 'up', R: { sa: 120, ea: -30 } } : fase === 2 ? { expr: 'shock', L: 'up', R: 'up' } : { expr: fase ? 'effort' : 'scared', ...run(ph, { dir: 1 }) }, { roll: fase === 1 ? -10 : fase === 2 ? -25 + 25 * (lt - 1.0) / 0.35 : 0, y: fase === 3 ? bob(ph, 0.06) : ty });
    const k = fase === 1 ? 0.5 : 0;
    ['helena', 'kaique2', 'baltazar'].forEach((c, i) => actor(st, c, cx - 4 + lt * 5.5 - i * 1.0, 12.1 + i * 0.4, { expr: 'scared', ...run(ph + i * 0.3, { dir: 1 }), propR: c === 'kaique2' ? 'selfie' : c === 'baltazar' ? 'axe' : null }, { y: bob(ph + i * 0.3, 0.06) }));
    hordaAv(st, t, -5, 10, { corre: lt + 8.7, x0: cx - 16 });
    st.cam = cam([[cx + 0.2, 1.0, 4.3], [cx, 1.1, 8.6], 46], [[cx + 1.0, 1.05, 4.5], [cx + 1, 1.1, 8.6], 44], lt / Dd, { dur: Dd, h: 0.03 }); st.dof = { focus: 3.7, cinf: 2 };
    if (k > 0) { for (let j = 0; j < 4; j++) st.fx.push({ p: [tx - 0.5 - j * 0.3, 1.5 + j * 0.12, 7.95], s: 0.7, cel: 9, col: '#ffffff', a: 0.5, add: true }); for (let j = 0; j < 3; j++) fxBang(st, [tx - 0.3, 1.0, 7.6], ((lt * 9 + j / 3) % 1), 0.22, '#ffd23a'); } if (lt > 1.3 && lt < 1.6) fxBang(st, [13.9, 0.3, 7.9], (lt - 1.3) * 3.3, 1.0, '#e9e0d0'); if (lt > 1.3) fxDust(st, t, tx, 7.95, 7, 4, 0.6); },
  regra2(st, lt, Dd, t, sh) { avBase(st, t); const r = seq(lt, Dd, [[0, C([[29.0, 1.5, 13.7], [28.0, 1.55, 11.4], 38], [[28.9, 1.5, 13.5], [28.0, 1.58, 11.4], 33], { h: 0.02 })], [2.7, C([[77, 9.8, 29], [89.5, 8.6, 21.5], 34], [[78.5, 9.5, 28], [89.5, 8.6, 21.5], 22], { h: 0.008, ease: ezo })]]);
    actor(st, 'toninho', 28.0, 11.4, { expr: lt > lo(sh, 't03') + 2.6 ? 'scream' : 'effort', R: lt > lo(sh, 't03') + 2.2 ? 'point' : 'hip', L: 'hip' }); actor(st, 'zefa', 26.4, 10.9, { expr: 'worried', R: 'hold', propR: 'pan' }); actor(st, 'helena', 29.6, 10.6, { expr: 'worried', L: 'cross', R: 'cross' });
    AV.ovo.position.set(90, 7, 21.5); AV.ovo.rotation.set(0, Math.PI, 0); hordaAv(st, t, -5, 10, { procura: true });
    st.cam = r; st.dof = r.seg ? { focus: 14, cinf: 2 } : { focus: 2.5, cinf: 3.5 }; fxSweat(st, t, [28.0, 1.65, 11.45]); if (r.seg) fxExcl(st, [89.5, 10.6, 21.5], (lt - 2.9) * 1.5, 1.2); },
  // ===== 5. OLHA O OVO =====
  ovo1(st, lt, Dd, t) { avBase(st, t); const ox = ovoX(t); AV.ovo.position.set(ox, ovoY(ox), 21.5); AV.ovo.rotation.set(0, Math.PI, ox < 72 ? -AV.ladeira.a : 0);
    const sp = AV.ovo.userData.falante; sp.rotation.y = lt > 1.2 ? Math.sin(lt * 30) * 0.05 : 0; sp.scale.setScalar(lt > 1.4 ? 1 + 0.06 * Math.sin(lt * 50) : 1);
    const r = seq(lt, Dd, [[0, C([[83.5, 8.5, 26.5], [89.5, 8.2, 21.5], 40], [[84.5, 8.4, 25.8], [89.5, 8.3, 21.5], 36], { h: 0.02 })], [1.2, C([[88.0, 10.2, 23.6], [89.8, 9.3, 21.5], 34], [[88.4, 10.0, 23.2], [89.8, 9.3, 21.5], 28], { h: 0.012 })], [2.4, C([[86, 8.2, 27.5], [90, 8.0, 21.5], 40], [[85, 8.0, 28], [86, 8.0, 21.5], 44], { h: 0.025 })]]);
    const tx = r.seg < 2 ? 89.5 : lerp(89.5, 88.2, ez((lt - 2.4) / 0.5)); actor(st, 'toninho', tx, 23.1, { expr: r.seg === 2 ? 'effort' : 'determined', R: r.seg === 1 ? { sa: 160, ea: -30 } : r.seg === 2 ? 'up' : 'hold', L: r.seg === 2 ? 'up' : 'hang' }, { y: 7 + (r.seg === 2 ? Math.max(0, Math.sin((lt - 2.4) * 5)) * 0.4 : 0), ground: 7 });
    st.cam = r; st.dof = { focus: r.seg === 1 ? 2.4 : 6, cinf: 3 };
    if (r.seg === 1) { fxNotes(st, t, [89.8, 9.6, 21.5], 5, 0.8); st.hud.push((g) => { const k = (lt - 1.2) / 1.2; rr(g, 860, 520, 360, 120, 20, 'rgba(0,0,0,0.6)', '#000', 4); N2(g, 'VOLUME', 890, 560, 26, '#fff', 'left', '900'); for (let i = 0; i < 10; i++) { const on = i < Math.round(ezo(k * 1.6) * 10); rr(g, 890 + i * 31, 575, 24, 46, 6, on ? (i > 7 ? '#ff3a2a' : i > 5 ? '#ffd23a' : '#7ed957') : '#333'); } T2(g, 'MÁX!', 1180, 620, 36, '#ff3a2a', 'right', 8); }); } },
  ovo2(st, lt, Dd, t) { avBase(st, t); const ox = ovoX(t); AV.ovo.position.set(ox, ovoY(ox), 21.5); AV.ovo.rotation.set(0, Math.PI, ox < 72 && ox > 8 ? -AV.ladeira.a : 0); const sp = AV.ovo.userData.falante; sp.scale.setScalar(1 + 0.08 * Math.sin(t * 50));
    fxNotes(st, t, [ox + 0.2, ovoY(ox) + 2.6, 21.5], 8, 1.4); for (let k = 0; k < 14; k++) { const u = (t * 0.8 + k / 14) % 1, x0 = ovoX(t - u * 1.2) - 2.2, y0 = ovoY(x0) + 1.6; const y = y0 + 3.5 * u - 9 * u * u; if (y < ovoY(x0) + 0.05) { st.fx.push({ p: [x0 + u * 3, ovoY(x0) + 0.08, 21.5 + Math.sin(k) * 2], s: 0.8, cel: 6, col: '#ffffff', rot: k }); continue; } st.fx.push({ p: [x0 + u * 3, y, 21.5 + Math.sin(k) * 2 * u], s: 0.35, cel: 7, col: '#ffffff', rot: u * 8 + k }); }
    for (let i = 0; i < 70; i++) { const zx = Math.max(ox + 8, 10) + (i % 10) * 1.6 + hs(i) * 2 + Math.floor(i / 10) * 1.5, zz = 18 + (i % 7) * 1.1 + hs(i + 1); if (zx > 75) continue; const p = zr(i, t, 1.6, { expr: i % 4 ? 'zumbiDanca' : 'zumbiAtento' }); zomb(st, i, zx, zz, p, { y: ovoY(zx) * (zz > 18 && zz < 25 ? 1 : 0) + bob(p.run, 0.06) }); }
    const r = seq(lt, Dd, [[0, (u) => cam([[ox + 3, ovoY(ox) + 3.2, 31], [ox - 1, ovoY(ox) + 1.2, 21.5], 38], [[ox + 2, ovoY(ox) + 3.0, 31], [ox - 2, ovoY(ox) + 1.2, 21.5], 40], u, { h: 0.02, T: t })], [2.3, (u) => cam([[ox - 2, ovoY(ox) + 2.6, 13.0], [ox + 1.5, ovoY(ox) + 1.0, 21.5], 46], [[ox - 4, ovoY(ox) + 2.2, 13.5], [ox + 1, ovoY(ox) + 1.0, 21.5], 42], u, { h: 0.02, T: t })], [4.6, C([[-20, 10, 36], [34, 4, 21], 38], [[-22, 9, 35], [10, 1.5, 21], 40], { h: 0.02 })], [6.8, C([[24.2, 0.95, 8.4], [29, 2.6, 18], 42], [[24.6, 0.95, 8.6], [28, 2.8, 18], 40], { h: 0.015 })]]);
    st.cam = r; st.dof = { focus: [9, 8, 36, 3.6][r.seg], cinf: 2 }; if (r.seg === 3) { actor(st, 'zefa', 26.6, 11.0, { expr: 'shock', R: 'hold', propR: 'pan' }); actor(st, 'kaique2', 27.8, 11.3, { expr: 'shock', R: 'hold', propR: 'selfie' }); actor(st, 'toninho', 29.2, 11.2, { expr: 'effort', L: 'hip', R: 'hip' }); }
    },
  promo(st, lt, Dd, t, sh) { avBase(st, t); const ox = ovoX(t); AV.ovo.position.set(ox, ovoY(ox), 21.5); const L = (id) => lo(sh, id);
    for (let i = 0; i < 50; i++) { const zx = ox + 10 + (i % 10) * 1.8 + hs(i) * 2, zz = 18.5 + (i % 6) * 1.2; if (zx > 70) continue; const p = zr(i, t, 1.6, { expr: 'zumbiDanca' }); zomb(st, i, zx, zz, p, { y: bob(p.run, 0.06) }); }
    const egg = L('b04') - 0.8, ke = (lt - egg) / 0.5;
    actor(st, 'zefa', 26.6, 11.0, { expr: lt < L('z03') + 2.0 ? 'smugsmile' : lt < le(sh, 'z03') + 0.4 ? 'laugh' : 'smugsmile', R: 'hold', propR: 'pan', L: lt > L('z03') + 2.0 && lt < le(sh, 'z03') ? 'chin' : 'hang' });
    actor(st, 'kaique2', 27.5, 11.25, { expr: lt > le(sh, 'z03') ? 'grin' : 'smile', R: 'hold', propR: 'selfie' }); actor(st, 'helena', 28.3, 10.8, { expr: lt > egg + 0.6 ? 'smirk' : 'bored', L: 'cross', R: 'cross' });
    actor(st, 'baltazar', 29.2, 11.0, { expr: lt > egg + 0.4 ? 'bored' : 'stern', L: 'hip', R: 'hang', propR: 'axe' }); actor(st, 'toninho', 30.0, 11.5, { expr: lt > egg + 0.5 ? 'grin' : 'effort', L: 'hip', R: lt > egg + 0.6 ? 'mouth' : 'hip' });
    if (ke > 0 && ke < 1) st.fx.push({ p: [lerp(19, 29.2, ke), 2.0 + Math.sin(ke * Math.PI) * 3, lerp(19, 11.05, ke)], s: 0.32, cel: 7, col: '#ffffff', rot: ke * 10 }); if (ke >= 1) { st.fx.push({ p: [29.2, 2.02, 11.1], s: 0.55, cel: 6, col: '#ffffff', rot: 0.4 }); fxBang(st, [29.2, 2.0, 11.1], (ke - 1) * 0.9, 0.8, '#ffd23a'); }
    const r = seq(lt, Dd, [[0, C([[28.2, 1.45, 16.0], [28.3, 1.45, 11.0], 44], [[28.4, 1.5, 15.6], [28.1, 1.45, 11.0], 40], { h: 0.015 })], [L('z03') + 2.6, C([[26.3, 1.5, 13.6], [26.6, 1.5, 11.0], 38], [[26.3, 1.5, 13.4], [26.6, 1.52, 11.0], 34], { h: 0.012 })], [egg - 0.3, C([[29.4, 1.65, 13.6], [29.2, 1.65, 11.0], 38], [[29.4, 1.67, 13.4], [29.2, 1.7, 11.0], 33], { h: 0.01 })]]);
    st.cam = r; st.dof = { focus: [4.8, 2.6, 2.6][r.seg], cinf: 3 }; },
  // ===== 6. O QUARTEL =====
  quartel(st, lt, Dd, t) { qBase(st, t, { luz: LUZ.noite, gate: ez((lt - 0.8) / 2.6), tubos: 0 }); st.lights.push({ p: [17.4, 7.6, 15], c: '#ffb050', i: 8, d: 22 }); const z = lerp(26, 15, ez(lt / Dd)), ph = lt * 1.5;
    [['baltazar', 0, 0, 'axe'], ['helena', 1.2, 0.9], ['kaique2', -0.9, 0.7, 'selfie'], ['zefa', 0.4, 1.6, 'pan'], ['toninho', -1.5, 1.4]].forEach(([c, dx, dz, pr], i) => actor(st, c, dx, z + dz, { expr: c === 'baltazar' ? 'sad' : 'worried', ...walk(ph + i * 0.23, { dir: 1 }), propR: pr }, { y: bob(ph + i * 0.23, 0.03) }));
    st.cam = cam([[9, 1.4, 34], [0, 4, 10], 44], [[4, 2.2, 27], [0, 3.6, 10], 46], lt / Dd, { dur: Dd, h: 0.02 }); st.dof = { focus: 12, cinf: 2 }; st.fade = 1 - ez(lt / 1.0); },
  luzes(st, lt, Dd, t) { const on = lt < 0.3 ? 0 : lt < 1.6 ? 0.45 : 1; qBase(st, t, { tubos: on, luz: on > 0.5 ? LUZ.garagem : LUZ.escuro, li: on > 0.5 ? 1 : 0.6 });
    [['baltazar', 0.5, 6.6], ['helena', 2.2, 7.6], ['kaique2', -1.4, 7.4, 'selfie'], ['zefa', 1.0, 8.6, 'pan'], ['toninho', -0.6, 8.2]].forEach(([c, x, z, pr]) => actor(st, c, x, z - lt * 0.3, { expr: 'worried', R: 'hang', propR: pr, look: -0.5 }));
    st.cam = cam([[1.8, 1.7, 11.5], [-3, 2.4, -6], 52], [[0.8, 1.9, 10.2], [-5, 2.4, -8], 50], lt / Dd, { dur: Dd, h: 0.02 }); st.dof = { focus: 4, cinf: 1.5 }; },
  capacetes(st, lt, Dd, t, sh) { qBase(st, t); const L0 = lo(sh, 'b05');
    const r = seq(lt, Dd, [[0, C([[-0.8, 2.2, -7.4], [-1.4, 2.12, -9.1], 42], [[-10.6, 2.2, -7.4], [-11.2, 2.12, -9.1], 42], { h: 0.008, ease: (u) => u })], [L0 + 2.2, C([[-9.4, 1.75, -6.2], [-11.8, 1.8, -8.8], 38], [[-9.7, 1.7, -6.5], [-11.8, 1.8, -8.8], 34], { h: 0.01 })], [L0 + 4.4, C([[-10.4, 1.65, -6.4], [-11.4, 1.72, -8.2], 34], [[-10.45, 1.66, -6.6], [-11.4, 1.74, -8.2], 30], { h: 0.008 })]]);
    actor(st, 'baltazar', -11.4, -8.2, { expr: lt > L0 + 4.2 ? 'cry' : 'sad', R: r.seg >= 1 ? { sa: 165, ea: -25 } : 'hang', L: 'hang' }, { tears: lt > L0 + 4.4 ? 0.5 : 0 });
    actor(st, 'kaique2', -6.8, -5.0, { expr: 'sad', R: 'hold', propR: 'selfie' }); actor(st, 'zefa', -5.2, -4.4, { expr: 'sad', R: 'hold', propR: 'pan' });
    st.cam = r; st.dof = { focus: [1.6, 3.0, 1.25][r.seg], cinf: r.seg === 2 ? 5 : 3 }; },
  jussara(st, lt, Dd, t) { qBase(st, t); const jx = lerp(1.6, 1.0, ez((lt - 1.2) / 2)), ph = q8(t * 0.45);
    actor(st, 'jussara', jx, -6.6, { expr: 'zumbiQuieto', dance: ph, L: { sa: 40 + 20 * Math.sin(ph * 6.28), ea: 20 }, R: { sa: 30, ea: 10 }, headTilt: Math.sin(ph * 6.28) * 10 }, { roll: Math.sin(t * 1.3) * 4, alpha: cl((lt - 1.0) * 2) });
    actor(st, 'baltazar', -2.4, -4.4, { expr: lt > 2.8 ? 'stern' : 'shock', L: lt > 3.0 ? { sa: 95, ea: -60, name: 'open' } : 'hang', R: 'hang' }); actor(st, 'zefa', -3.6, -3.4, { expr: 'angry', R: lt > 2.6 ? { sa: 170, ea: 10 } : 'hold', propR: 'pan' });
    actor(st, 'kaique2', -4.4, -2.6, { expr: lt > 1.4 ? 'scared' : 'worried', R: 'hold', propR: 'selfie' }); actor(st, 'helena', -5.0, -3.0, { expr: 'scared', L: lt > 1.6 ? { sa: 70, ea: 20 } : 'cross', R: 'cross' });
    const r = seq(lt, Dd, [[0, C([[-1.0, 1.4, 0.5], [-4.0, 1.4, -3.2], 44], [[-1.2, 1.45, 0.2], [-4.0, 1.45, -3.2], 42], { h: 0.015 })], [1.4, C([[2.6, 0.7, -3.4], [1.2, 1.7, -6.6], 34], [[2.4, 0.72, -3.7], [1.2, 1.75, -6.6], 30], { h: 0.01 })], [3.0, C([[-1.4, 1.5, -1.6], [-2.8, 1.5, -4.2], 40], [[-1.3, 1.5, -1.8], [-3.0, 1.5, -4.0], 38], { h: 0.015 })]]);
    st.cam = r; st.dof = { focus: [3.6, 3.6, 2.6][r.seg], cinf: 3 }; if (lt > 0.4 && lt < 1.3) fxExcl(st, [-4.4, 2.25, -2.6], (lt - 0.4) * 1.2, 0.45); },
  turno(st, lt, Dd, t) { qBase(st, t); const ph = q8(t * 0.4);
    actor(st, 'jussara', 1.0, -6.6, { expr: lt > 2.4 ? 'zumbiQuieto' : 'zumbiQuieto', dance: ph, L: { sa: 30, ea: 10 }, R: { sa: 30, ea: 10 }, headTilt: lt > 2.4 ? 14 : Math.sin(ph * 6.28) * 8, look: -0.6 }, { roll: Math.sin(t * 1.1) * 3 });
    actor(st, 'baltazar', -0.4, -5.4, { expr: 'sad', R: { sa: 60, ea: 30 }, L: 'hang', look: 0.6 });
    const r = seq(lt, Dd, [[0, C([[2.8, 1.65, -3.6], [0.2, 1.65, -6.0], 40], [[2.6, 1.65, -3.9], [0.2, 1.68, -6.0], 36], { h: 0.01 })], [2.3, C([[0.0, 1.58, -4.85], [1.0, 1.52, -6.6], 36], [[0.05, 1.58, -4.95], [1.0, 1.54, -6.6], 32], { h: 0.008 })]]);
    st.cam = r; st.dof = { focus: r.seg ? 1.5 : 3.2, cinf: r.seg ? 5 : 3 }; },
  tranca(st, lt, Dd, t) { qBase(st, t, { vidro: lt < 2.5 ? 1.4 : 1.4 - ez((lt - 2.5) / 0.6) * 1.4, capPorta: lt > 3.4 }); const k = ez(lt / 2.3);
    actor(st, 'jussara', lerp(5.5, 6.9, k), lerp(-0.2, -2.8, k), { expr: 'zumbiQuieto', walk: q8(lt * 0.8), L: { sa: 30, ea: 10 }, R: { sa: 60, ea: 10 }, headTilt: 8 }, { roll: Math.sin(t * 1.1) * 3 });
    actor(st, 'baltazar', lt < 2.4 ? lerp(4.6, 5.3, ez(lt / 2.2)) : lerp(5.3, 6.6, ez((lt - 2.4) / 0.6)), lt < 2.4 ? lerp(0.8, -0.6, ez(lt / 2.2)) : lerp(-0.6, -0.85, ez((lt - 2.4) / 0.6)), { expr: 'sad', R: lt < 1.4 ? { sa: 70, ea: 10 } : lt > 3.0 && lt < 3.6 ? { sa: 150, ea: -20 } : 'hang', propR: lt < 3.4 ? 'capacete' : null, L: 'hang' });
    const r = seq(lt, Dd, [[0, C([[4.3, 1.65, 4.1], [6.3, 1.35, -1.6], 44], [[4.45, 1.62, 3.8], [6.4, 1.32, -1.6], 41], { h: 0.015 })], [2.4, C([[5.0, 1.5, 1.5], [6.5, 1.3, -1.6], 40], [[5.1, 1.48, 1.3], [6.6, 1.28, -1.6], 36], { h: 0.01 })]]);
    st.cam = r; st.dof = { focus: r.seg ? 3.0 : 5.0, cinf: 2.5 }; },
  volto(st, lt, Dd, t) { qBase(st, t, { capPorta: true }); const ph = q8(t * 0.4);
    actor(st, 'jussara', 6.9, -2.05, { expr: 'zumbiQuieto', dance: ph, R: { sa: 150, ea: 10 }, L: { sa: 30, ea: 10 }, headTilt: 10, look: 0.4 }, { roll: Math.sin(t * 1.0) * 2 });
    actor(st, 'baltazar', 6.1, -0.95, { expr: lt > 1.0 ? 'cry' : 'sad', L: { sa: 150, ea: 10 }, R: 'hang' }, { tears: 0.4 + 0.5 * ez(lt / 4) });
    actor(st, 'kaique2', 3.2, 1.8, { expr: 'cry', R: 'hold', propR: 'selfie' }, { tears: 0.5 }); actor(st, 'helena', 2.5, 2.2, { expr: 'sad', L: { sa: 75, ea: 15 }, R: 'cross' });
    const r = seq(lt, Dd, [[0, C([[7.7, 1.65, 0.7], [6.9, 1.6, -2.05], 38], [[7.65, 1.63, 0.55], [6.9, 1.6, -2.05], 34], { h: 0.008 })], [3.7, C([[4.3, 1.55, -1.45], [6.55, 1.55, -1.55], 42], [[4.5, 1.55, -1.45], [6.55, 1.57, -1.55], 38], { h: 0.008 })], [6.1, C([[1.6, 1.3, 4.6], [3.0, 1.2, 1.8], 40], [[1.0, 1.6, 5.6], [5.0, 1.3, -1.0], 44], { h: 0.012 })]]);
    st.cam = r; st.dof = { focus: [2.9, 2.1, 3.0][r.seg], cinf: 4 }; },
  // ===== 7. SIRENE =====
  cinto(st, lt, Dd, t, sh) { const L = (id) => lo(sh, id);
    if (lt < 0.8) { qBase(st, t, { luz: LUZ.noite, tubos: 1, gate: 1 }); Q.caminhao.position.set(0, 0, lerp(2, 9, lt / 0.8)); st.lights.push({ p: [17.4, 7.6, 15], c: '#ffb050', i: 8, d: 22 }); st.cam = cam([[7, 0.7, 20], [0, 1.6, 8], 40], [[6.5, 0.8, 19], [0, 1.6, 10], 40], lt / 0.8, { dur: 0.8 }); st.dof = { focus: 12, cinf: 1.5 }; return; }
    cabBase(st, t); const click = lt > le(sh, 'b09') + 0.1; cabCast(st, t, { baltazar: { expr: lt < le(sh, 'b08') + 0.2 ? 'stern' : lt > L('b09') ? 'bored' : 'stern' }, zefa: { expr: lt >= L('z04') - 0.1 && lt < le(sh, 'z04') + 0.3 ? 'smirk' : 'bored', R: lt >= L('z04') && lt < le(sh, 'z04') ? 'up' : 'hold' }, kaique2: { expr: click ? 'grin' : 'worried' }, helena: { expr: click ? 'smirk' : 'bored' }, toninho: { expr: click ? 'smile' : 'worried' } });
    const r = seq(lt, Dd, [[0.8, C([[0.95, 1.32, 0.05], [-0.6, 1.15, 0.0], 64], [[0.9, 1.3, 0.1], [-0.6, 1.15, 0.0], 60], { h: 0.012 })], [L('z04') - 0.1, C([[0.98, 1.28, -0.22], [-0.55, 1.18, -0.38], 52], [[0.96, 1.27, -0.26], [-0.55, 1.2, -0.38], 47], { h: 0.01 })], [L('b09') - 0.1, C([[0.95, 1.3, -1.32], [-0.5, 1.2, -0.95], 52], [[0.93, 1.29, -1.3], [-0.5, 1.22, -0.95], 47], { h: 0.01 })], [le(sh, 'b09') + 0.05, C([[0.95, 1.32, 0.05], [-0.6, 1.15, 0.0], 62], [[0.92, 1.3, 0.1], [-0.6, 1.12, 0.0], 64], { h: 0.012 })]]);
    st.cam = r; st.dof = { focus: [1.5, 1.55, 1.5, 1.5][r.seg], cinf: 3.5 }; },
  sirene(st, lt, Dd, t) { const on = lt > 0.45 ? 1 : 0; cabBase(st, t, { sirene: on }); cabCast(st, t, { baltazar: { expr: on ? 'shock' : 'neutral', R: 'point', L: { sa: 40, ea: -60 } }, zefa: { expr: on ? 'shock' : 'bored' }, kaique2: { expr: on ? 'scared' : 'grin' }, helena: { expr: on ? 'shock' : 'smirk' }, toninho: { expr: on ? 'scream' : 'smile' } });
    CAB.botao.material.color.set(on && (t * 6) % 1 < 0.5 ? '#ffffff' : '#ff2a2a');
    const r = seq(lt, Dd, [[0, C([[0.45, 1.5, -0.45], [0.95, 1.2, -0.05], 40], [[0.52, 1.47, -0.38], [0.95, 1.2, -0.05], 32], { h: 0.008 })], [0.5, C([[0.95, 1.32, 0.05], [-0.6, 1.15, 0.0], 64], [[0.95, 1.32, 0.05], [-0.6, 1.15, 0.0], 64], { h: 0.04, rollAmp: 3 })]]);
    st.cam = r; st.dof = { focus: r.seg ? 1.5 : 0.7, cinf: 3 }; if (on) st.flash = 0.12 * ((t * 3) % 1 < 0.5 ? 1 : 0.6); if (on) st.flashCol = (t * 3) % 1 < 0.5 ? '#ff2020' : '#2050ff'; if (lt > 0.42 && lt < 0.55) fxBang(st, [0.95, 1.3, -0.05], (lt - 0.42) * 6, 0.3); },
  nao(st, lt, Dd, t) { if (lt < 1.9) { cabBase(st, t, { sirene: 1 }); cabCast(st, t, { baltazar: { expr: 'nervous', R: 'point' }, zefa: { expr: 'shock' }, kaique2: { expr: 'scared' }, helena: { expr: 'angry' }, toninho: { expr: 'scream', L: 'up', R: 'up' } });
      st.cam = cam([[0.98, 1.28, 0.85], [-0.5, 1.2, 1.0], 54], [[0.96, 1.27, 0.88], [-0.5, 1.22, 1.0], 46], lt / 1.9, { dur: 1.9, h: 0.04, rollAmp: 3 }); st.dof = { focus: 1.5, cinf: 3 }; st.flash = 0.12; st.flashCol = (t * 3) % 1 < 0.5 ? '#ff2020' : '#2050ff'; return; }
    dutraBase(st, t, { luz: LUZ.dutra, cam: [lerp(-340, -334, (lt - 1.9) / 1.0), 7.5, 0], sirene: 1 }); for (let i = 0; i < 40; i++) { const x = -360 + hs(i) * 60, z = 16 + hs(i + 1) * 22; const tt = cl((lt - 2.1 - hs(i) * 0.3) * 5); zomb(st, i, x, z, tt > 0.5 ? { expr: 'zumbiAtento', L: { sa: 120, ea: 20 }, R: { sa: 120, ea: 20 } } : zd(i, t, 0.5, { expr: 'zumbiQuieto' }), { y: tt > 0 && tt < 1 ? Math.sin(tt * Math.PI) * 0.2 : 0 }); if (i % 3 === 0) fxExcl(st, [x, 2.8, z], tt, 0.6); }
    const ph = (t * 3) % 1; st.lights.push({ p: [-334, 3.5, 7.5], c: ph < 0.5 ? '#ff2020' : '#2050ff', i: 14, d: 40 }); st.cam = cam([[-322, 6, 30], [-338, 1.5, 12], 46], [[-323, 6.4, 31], [-338, 1.5, 12], 44], (lt - 1.9) / 1.0, { dur: 1 }); st.dof = { focus: 22, cinf: 1.5 }; },
  habito(st, lt, Dd, t) { cabBase(st, t); cabCast(st, t, { baltazar: { expr: 'nervous', R: { sa: 60, ea: -70 } }, zefa: { expr: 'angry' }, kaique2: { expr: 'bored' }, helena: { expr: 'stern', L: 'chin' }, toninho: { expr: 'angry', R: 'mouth' } });
    st.actors[0].blush = 0.5; const r = seq(lt, Dd, [[0, C([[0.95, 1.32, 0.05], [-0.6, 1.15, 0.0], 62], [[0.95, 1.32, 0.05], [-0.6, 1.15, 0.0], 60], { h: 0.008 })], [0.6, C([[0.95, 1.3, -1.32], [-0.5, 1.2, -0.95], 50], [[0.94, 1.29, -1.3], [-0.5, 1.22, -0.95], 43], { h: 0.008 })]]);
    st.cam = r; st.dof = { focus: 1.5, cinf: 3 }; fxSweat(st, t, [-0.5, 1.35, -0.95]); },
  // ===== 8. A BAIANA =====
  trevo(st, lt, Dd, t) { dutraBase(st, t, { luz: LUZ.trevo, cam: [lerp(-406, -398, ezo(lt / 3)), 7.5, 0] }); radioCrowd(st, t); rose(st, t); trevoLuz(st, t);
    const r = seq(lt, Dd, [[0, C([[-372, 10, 0], [-392, 1, 18], 44], [[-376, 8, 3], [-392, 1.2, 19], 42], { h: 0.02 })], [2.7, C([[-391.6, 1.0, 11.6], [-390.3, 1.25, 16.0], 40], [[-391.5, 1.05, 11.9], [-390.3, 1.3, 16.0], 34], { h: 0.015 })]]);
    st.cam = r; st.dof = { focus: r.seg ? 4.3 : 20, cinf: 2.2 }; fxNotes(st, t, [-392.4, 1.4, 18.6], 7, 1.3); st.fade = 1 - ez(lt / 1.0); },
  mae(st, lt, Dd, t, sh) { dutraBase(st, t, { luz: LUZ.trevo, cam: [-398, 7.5, 0] }); radioCrowd(st, t); rose(st, t); trevoLuz(st, t); if (lt < 1.7 || lt >= 3.1) grupoTrevo(st, t, { kExpr: lt < 1.0 ? 'worried' : lt < lo(sh, 'k07') ? 'shock' : 'holdtears', kTears: lt > 2.6 ? 0.5 : 0, kArm: lt > 3.1 ? { sa: 120, ea: -20 } : 'hang' });
    const r = seq(lt, Dd, [[0, C([[-391.2, 1.2, 10.9], [-392, 1.25, 12.8], 38], [[-391.3, 1.22, 11.0], [-392, 1.26, 12.8], 32], { h: 0.01 })], [1.7, C([[-392.0, 1.5, 12.5], [-390.3, 1.45, 16.0], 34], [[-392.0, 1.5, 12.7], [-390.3, 1.5, 16.0], 20], { h: 0.008, ease: ezo })], [3.1, C([[-391.25, 1.2, 10.8], [-392, 1.25, 12.75], 36], [[-391.3, 1.2, 10.95], [-392, 1.25, 12.75], 31], { h: 0.008 })]]);
    st.cam = r; st.dof = { focus: [2.0, 5.2, 2.1][r.seg], cinf: 4 }; fxNotes(st, t, [-392.4, 1.4, 18.6], 5, 1.3); },
  helena(st, lt, Dd, t, sh) { dutraBase(st, t, { luz: LUZ.trevo, cam: [-398, 7.5, 0] }); radioCrowd(st, t, 10); rose(st, t); trevoLuz(st, t); grupoTrevo(st, t, { kExpr: 'cry', kTears: 0.7, helena: 'joelho' });
    const r = seq(lt, Dd, [[0, C([[-389.2, 1.1, 10.4], [-391.6, 1.05, 12.8], 40], [[-389.4, 1.1, 10.6], [-391.6, 1.05, 12.8], 36], { h: 0.01 })], [2.3, C([[-390.9, 1.0, 10.75], [-391.2, 1.05, 12.7], 36], [[-390.92, 1.0, 10.9], [-391.2, 1.06, 12.7], 32], { h: 0.008 })], [5.6, C([[-391.5, 1.2, 10.8], [-392.0, 1.3, 12.75], 36], [[-391.52, 1.2, 10.95], [-392.0, 1.3, 12.75], 32], { h: 0.008 })]]);
    st.cam = r; st.dof = { focus: [3.3, 1.95, 1.95][r.seg], cinf: 4.5 }; },
  promessa(st, lt, Dd, t, sh) { dutraBase(st, t, { luz: LUZ.trevo, cam: [-398, 7.5, 0] }); radioCrowd(st, t, 10); rose(st, t); trevoLuz(st, t); const L = (id) => lo(sh, id), k8 = lt >= L('k08') - 0.2;
    grupoTrevo(st, t, { kExpr: k8 ? (lt < L('k08') + 1.4 ? 'sadsmile' : 'cry') : 'holdtears', kTears: 0.6, helena: 'joelho', toninho: 'joelho', kArm: k8 && lt > L('k08') + 1.5 ? { sa: 165, ea: 5 } : 'hold' });
    const r = seq(lt, Dd, [[0, C([[-393.3, 1.0, 10.75], [-392.9, 1.02, 12.7], 36], [[-393.32, 1.0, 10.9], [-392.9, 1.04, 12.7], 32], { h: 0.008 })], [L('t05') + 3.3, C([[-390.4, 1.25, 9.9], [-392.6, 1.05, 12.8], 42], [[-390.6, 1.3, 10.1], [-392.6, 1.05, 12.8], 40], { h: 0.01 })],
      [L('k08') - 0.1, C([[-391.5, 1.05, 10.75], [-392, 1.3, 12.75], 38], [[-391.52, 1.0, 10.9], [-392, 1.35, 12.75], 34], { h: 0.008 })], [L('k08') + 2.9, C([[-391.0, 1.5, 13.0], [-390.3, 1.5, 16.0], 34], [[-391.0, 1.5, 13.1], [-390.3, 1.5, 16.0], 32], { h: 0.006 })]]);
    st.cam = r; st.dof = { focus: [2.0, 3.6, 2.05, 3.1][r.seg], cinf: r.seg === 3 ? 12 : 4.5 };
    if (r.seg === 3) st.hud.push((g) => { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(0, 0, 1280, 720); phone(g, 640, 352, 600, (g2, x, y, w, h) => { g2.drawImage(roseViva(EE, t), x, y, w, h); g2.save(); g2.translate(x, y); g2.scale(w / 1280 * 1.9, w / 1280 * 1.9); g2.restore(); rr(g2, x + 14, y + 14, 110, 34, 17, '#e0242a'); N2(g2, 'AO VIVO', x + 69, y + 38, 18, '#fff', 'center', '900'); for (let k = 0; k < 6; k++) { const u = (t * 0.4 + hs(k)) % 1; heart(g2, x + w - 40 + Math.sin(u * 8 + k) * 12, y + h - 60 - u * 300, 1.3); } }, 0.02); }); },
  silencio(st, lt, Dd, t, sh) { const r = seq(lt, Dd, [[0, C([[-391.4, 1.55, 12.2], [-390.3, 1.5, 16.0], 32], [[-391.2, 1.55, 12.8], [-390.3, 1.5, 16.0], 28], { h: 0.008 })], [4.6, C([[-380, 3, 2], [-391, 1.0, 17], 40], [[-350, 18, -16], [-391, 1.0, 17], 46], { h: 0.015 })]]);
    const tx = r.seg ? lerp(-398, -370, ezi((lt - 6.0) / 5)) : -398; dutraBase(st, t, { luz: LUZ.trevo, cam: [Math.max(-398, tx), 7.5, 0] }); radioCrowd(st, t, 14); rose(st, t); trevoLuz(st, t);
    st.cam = r; st.dof = { focus: r.seg ? 30 : 3.6, cinf: 2 }; fxNotes(st, t, [-392.4, 1.4, 18.6], 5, 1.2);
    if (r.seg === 0) st.hud.push((g) => liveUI(g, t, { viewers: 104000, n: 5, only: [['bia.rj', '<3', '#7ae0ff'], ['dona_cida', '<3', '#7ae0ff'], ['ze_da_tijuca', '<3', '#ffb0e0'], ['luana_mengao', '<3', '#9aff8a'], ['rafa_021', '<3', '#9aff8a']], hearts: 14 }));
    st.fade = ez((lt - (Dd - 1.2)) / 1.2); },
  // ===== 9. A BUZINA =====
  km20(st, lt, Dd, t, sh) { dutraBase(st, t, { cam: [12, 7.5, 0], farois: 0 }); jamCrowd(st, t); topo(st, t, { bExpr: lt > lo(sh, 'b11') ? 'bored' : 'stern' });
    const r = seq(lt, Dd, [[0, C([[70, 16, 34], [12, 1, 4], 44], [[46, 10, 26], [12, 2, 6], 42], { h: 0.02 })], [2.7, C([[13.4, 4.0, 11.8], [11.6, 4.5, 7.5], 36], [[13.2, 4.0, 11.6], [11.6, 4.55, 7.5], 32], { h: 0.012 })], [5.8, C([[24, 1.2, 15], [12, 3.8, 7.5], 40], [[22, 1.4, 16], [12, 3.8, 7.5], 38], { h: 0.015 })]]);
    st.cam = r; st.dof = { focus: [40, 4.4, 14][r.seg], cinf: 2 }; st.fade = 1 - ez(lt / 1.0); st.lights.push({ p: [12, 6, 7.5], c: '#8090ff', i: 2, d: 14 }); },
  buzina(st, lt, Dd, t) { const on = lt > 0.2 ? 1 : 0; dutraBase(st, t, { cam: [12, 7.5, 0], farois: on }); jamCrowd(st, t, t - lt + 1.6); topo(st, t, { susto: lt > 0.4, olharTras: lt > 0.6 });
    if (on) { for (const z of [6.3, 8.7]) { fxGlow(st, [-2.0, 1.0, z], 3.5 + Math.sin(t * 30) * 0.2, '#fffbe0', 1); fxGlow(st, [-2.0, 1.0, z], 9, '#ffe8a0', 0.35); } st.lights.push({ p: [0, 2, 7.5], c: '#fff6d8', i: 30, d: 60 }); st.lights.push({ p: [14, 4, 7.5], c: '#fff0d0', i: 10, d: 16 }); }
    const r = seq(lt, Dd, [[0, C([[22, 3.6, 9.5], [6, 3.4, 7.5], 46], [[21, 3.6, 9.4], [6, 3.4, 7.5], 44], { h: 0.02 })], [1.6, C([[60, 18, 30], [20, 0, 0], 44], [[55, 16, 26], [20, 0, 2], 46], { h: 0.02 })]]);
    st.cam = r; if (lt > 0.2 && lt < 1.6) { st.cam.pos[0] += Math.sin(lt * 70) * 0.04; st.cam.pos[1] += Math.sin(lt * 53) * 0.04; } st.dof = { focus: r.seg ? 40 : 10, cinf: 2 }; st.flash = on ? 0.55 * Math.exp(-(lt - 0.2) * 3) : 0; st.flashCol = '#fffbe0'; },
  convite(st, lt, Dd, t) { dutraBase(st, t, { cam: [12, 7.5, 0], farois: 1 }); jamCrowd(st, t, t - lt - 5); topo(st, t, { tExpr: 'nervous', olharTras: true }); for (const z of [6.3, 8.7]) fxGlow(st, [-2.0, 1.0, z], 3.4, '#fffbe0', 1); st.lights.push({ p: [0, 2, 7.5], c: '#fff6d8', i: 30, d: 60 });
    const r = seq(lt, Dd, [[0, C([[11.2, 4.1, 9.6], [10.6, 4.4, 7.9], 36], [[11.1, 4.1, 9.4], [10.6, 4.45, 7.9], 30], { h: 0.012 })], [2.7, C([[17.5, 5.6, 11.5], [-2, 1.6, 7.5], 44], [[17.0, 5.5, 11.0], [-2, 1.8, 7.5], 40], { h: 0.015 })]]);
    st.cam = r; st.dof = { focus: r.seg ? 14 : 1.9, cinf: 3 }; fxSweat(st, t, [10.6, 4.6, 7.9]); },
  saudade(st, lt, Dd, t) { dutraBase(st, t, { cam: [12, 7.5, 0], farois: 1, bit: [-4 + ez(lt / Dd) * 1.5, 0, 7.5] }); jamCrowd(st, t, -1e9); const bx = -4 + ez(lt / Dd) * 1.5;
    for (const z of [6.3, 8.7]) { fxGlow(st, [bx + 1.95, 1.0, z], 3.6 + Math.sin(t * 25) * 0.2, '#fffbe0', 1); fxGlow(st, [bx + 1.95, 1.0, z], 10, '#ffe8a0', 0.3); } st.lights.push({ p: [bx + 4, 1.5, 7.5], c: '#fff6d8', i: 18, d: 30 });
    const r = seq(lt, Dd, [[0, C([[bx + 6.5, 0.55, 9.6], [bx + 1.9, 0.5, 7.5], 34], [[bx + 5.2, 0.5, 9.0], [bx + 1.9, 0.5, 7.5], 30], { h: 0.01 })], [2.2, C([[bx + 9, 1.0, 9], [bx + 1.5, 3.4, 7.5], 40], [[bx + 10, 0.8, 9.2], [bx + 1.5, 4.0, 7.5], 46], { h: 0.012 })]]);
    st.cam = r; st.dof = { focus: r.seg ? 8 : 4.4, cinf: 2.5 }; st.flash = lt > 2.55 && lt < 2.9 ? 0.7 * (1 - (lt - 2.55) / 0.35) : 0; st.flashCol = '#ffffff'; },
  fim(st, lt, Dd, t) { dutraBase(st, t, { cam: [12, 7.5, 0], farois: 1 }); for (const z of [6.3, 8.7]) fxGlow(st, [-2.0, 1.0, z], 4, '#fffbe0', 1);
    st.cam = cam([[8, 0.8, 11], [-2, 1.2, 7.5], 40], [[14, 1.6, 14], [-2, 1.6, 7.5], 46], lt / Dd, { dur: Dd, h: 0.015 }); st.dof = { focus: 4, cinf: 8 }; st.fade = 0.55 + 0.45 * ez((lt - (Dd - 1.2)) / 1.2); st.fadeTop = true;
    st.hud.push((g) => { const a = cl(lt * 2) * cl((Dd - lt) * 1.5); g.save(); g.globalAlpha = a; T2(g, 'NO PRÓXIMO EPISÓDIO', 640, 220, 50, '#ffffff', 'center', 10); const s = 0.7 + 0.3 * ezo((lt - 0.5) * 2);
      g.translate(640, 330); g.scale(s, s); T2(g, 'A RAINHA DA DUTRA', 0, 0, 112, '#ffd23a', 'center', 20); g.setTransform(1, 0, 0, 1, 0, 0); T2(g, 'KM 20  ·  GELO 24:40', 640, 420, 38, '#7ae0ff', 'center', 8);
      if (lt > 3.6) { const k = ezo((lt - 3.6) * 2); g.globalAlpha = a * k; rr(g, 640 - 230, 500, 460, 76, 38, '#e0242a', '#000', 5); T2(g, 'INSCREVA-SE · BRASIL Z', 640, 553, 38, '#fff', 'center', 8); } g.restore(); }); },
};

// ---------------- elencos por cenário ----------------
function grupoRua(st, t, o = {}) { const ol = o.olhar ?? 0, su = o.susto;
  actor(st, 'baltazar', 7.9, 0.5, o.bal === 'giz' ? { pose: 'sit', expr: 'stern', R: { sa: 25, ea: 35 }, propR: 'giz', L: { sa: 20, ea: 30 }, look: -0.4 } : { expr: su ? 'shock' : 'stern', L: 'hip', R: 'hang', propR: 'axe', look: ol }, o.bal === 'giz' ? { y: 0.36 } : {});
  actor(st, 'toninho', 4.7, 0.6, o.ton === 'phone' ? { pose: 'sit', expr: 'nervous', R: 'holdUp', propR: 'celular', L: 'hang' } : o.ton === 'decidido' ? { pose: 'sit', expr: 'determined', R: { sa: 120, ea: -60 }, L: 'hang' } : { expr: su ? 'shock' : 'worried', L: 'hold', R: 'hang', look: ol }, o.ton ? { y: 0.36 } : {});
  actor(st, 'helena', 6.9, -0.4, { expr: su ? 'shock' : 'think', L: 'cross', R: 'cross', look: ol }); actor(st, 'zefa', 5.6, -0.6, { expr: su ? 'angry' : 'neutral', R: su ? { sa: 170, ea: 10 } : 'hold', propR: 'pan', look: ol }); }
function grupoAv(st, t, gx, o = {}) { const lt = o.lt ?? 0; const ag = o.agach; const sy = ag ? 0.86 : 1; const L = [['helena', 3.2, 8.2], ['kaique2', 1.6, 8.55], ['toninho', 0, 8.25], ['baltazar', -1.6, 8.6], ['zefa', -3.2, 8.35]];
  L.forEach(([c, dx, z], i) => { let p = { expr: 'worried', L: 'hang', R: 'hang' }; let ex = { sy };
    if (o.corre) { const ph = lt * 2.4 + i * 0.27; p = { expr: c === 'zefa' ? 'angry' : 'scared', ...run(ph, { dir: 1 }) }; ex = { y: bob(ph, 0.07) }; }
    else if (o.ph !== undefined && ag && !o.sustoT && !o.culpa) p = { expr: c === 'helena' ? 'worried' : 'determined', ...walk(o.ph + i * 0.25, { dir: 1 }) };
    if (o.sh && c === 'baltazar' && lt > lo(o.sh, 'b02') - 0.2 && lt < le(o.sh, 'b02') + 0.3) p = { ...p, expr: 'stern', R: 'mouth' };
    if (o.sh && c === 'helena' && lt > lo(o.sh, 'h03') - 0.2 && lt < le(o.sh, 'h03') + 0.3) p = { ...p, expr: lt > le(o.sh, 'h03') - 1.4 ? 'scared' : 'worried' };
    if (o.sustoT) p = { expr: c === 'toninho' ? 'shock' : 'scared', L: 'hang', R: c === 'toninho' ? 'holdUp' : 'hang', propR: c === 'toninho' ? 'celular' : null };
    if (o.culpa) p = { expr: c === 'toninho' ? 'nervous' : c === 'kaique2' ? 'scared' : 'angry', L: c === 'helena' ? 'cross' : 'hang', R: c === 'toninho' ? 'holdUp' : c === 'helena' ? 'cross' : 'hang', propR: c === 'toninho' ? 'celular' : null, look: c === 'toninho' ? 0 : -0.6 };
    if (o.grito) p = c === 'baltazar' ? { expr: 'scream', L: 'up', R: 'point' } : { expr: 'scared', L: 'hang', R: 'hang' };
    if (c === 'zefa') p.propR = 'pan'; if (c === 'kaique2' && !p.propR) p.propR = 'selfie'; if (c === 'baltazar' && !p.propR) p.propR = 'axe';
    actor(st, c, gx + dx, z, p, ex); }); }
function hordaAv(st, t, turnAt = -1, lt2 = 0, o = {}) { // horda na Avenida: dança no calor; vira; corre atrás
  for (let i = 0; i < 64; i++) { const bx = -40 + (i % 12) * 2.2 + hs(i) * 1.3, bz = -9 + Math.floor(i / 12) * 1.9 + hs(i + 3);
    if (o.corre !== undefined) { const x = (o.x0 ?? -20) - (i % 8) * 1.7 - hs(i) * 2 - Math.floor(i / 8) * 1.2, z = 2 + (i % 5) * 1.8 + hs(i + 7) * 1.2; const p = zr(i, t, 1.5); zomb(st, i, x, z, p, { y: bob(p.run, 0.07) }); if (i % 4 === 0) fxDust(st, t, x, z, i, 2, 0.7); continue; }
    if (o.procura) { const p = zd(i, t, 0.6, { expr: 'zumbiAtento' }); zomb(st, i, 4 + (i % 10) * 2 + hs(i) * 2, -2 + Math.floor(i / 10) * 2.2, p, { y: bob(p.dance, 0.03) }); continue; }
    const tt = turnAt >= 0 ? cl((lt2 - turnAt - hs(i) * 0.15) * 7) : 0; const av = o.avanca ? o.avanca * 2.5 : 0;
    const p = tt > 0.5 ? { expr: 'zumbiAtento', L: { sa: 100, ea: 10 }, R: { sa: 100, ea: 10 }, look: 1 } : zd(i, t, 0.5, { expr: 'zumbiQuieto' });
    zomb(st, i, bx + av, bz + av * 0.6, p, { y: tt > 0 && tt < 1 ? Math.sin(tt * Math.PI) * 0.22 : bob(p.dance ?? 0, 0.03), roll: tt > 0.5 ? 0 : Math.sin((p.dance ?? 0) * 6.28) * 3 }); if (tt > 0 && i % 4 === 0) fxExcl(st, [bx + av, 2.9, bz], (lt2 - turnAt) * 0.8, 0.6); } }
const ovoT0 = () => { const s = SHOTS.find((x) => x.id === 'ovo1'); return s.t0 + 2.6; };
function ovoX(t) { const u = t - ovoT0(); if (u <= 0) return 90; if (u < 2) return 90 - 3 * u * u; return 78 - 12 * (u - 2); }
function ovoY(x) { return x > 72 ? 7 : x > 8 ? 7 * (x - 8) / 64 : 0; }
function trevoLuz(st, t) { st.lights.push({ p: [-391.2, 2.2, 15.0], c: '#ff9ad8', i: 6 + Math.sin(t * 8) * 1.2, d: 9 }); st.lights.push({ p: [-386, 1.2, 11.2], c: '#fff0c8', i: 6, d: 16 }); }
function grupoTrevo(st, t, o = {}) {
  actor(st, 'kaique2', -392.0, 12.75, { expr: o.kExpr || 'holdtears', R: o.kArm || 'hold', propR: 'selfie', L: o.helena === 'joelho' ? { sa: 60, ea: 20 } : 'hang' }, { tears: o.kTears ?? 0 });
  if (o.helena === 'joelho') actor(st, 'helena', -391.2, 12.7, { pose: 'sit', expr: 'gentle', R: { sa: 70, ea: 30 }, L: 'hang' }, { y: 0.42 }); else actor(st, 'helena', -390.9, 12.6, { expr: 'sad', L: 'cross', R: 'cross' });
  if (o.toninho === 'joelho') actor(st, 'toninho', -392.9, 12.7, { pose: 'sit', expr: 'gentle', L: { sa: 60, ea: 30 }, R: 'hang' }, { y: 0.42 }); else actor(st, 'toninho', -393.2, 12.5, { expr: 'sad', L: 'hold', R: 'hang' });
  actor(st, 'zefa', -394.2, 12.3, { expr: 'sad', R: 'hold', propR: 'pan', L: 'hang' }, { tears: 0.3 }); actor(st, 'baltazar', -395.4, 12.0, { expr: 'sad', L: 'hang', R: 'hang', propR: 'axe' }); }
function topo(st, t, o = {}) { const y = 3.0, g = 3.0; const L = [['baltazar', 11.6, 7.5], ['toninho', 10.6, 7.9], ['kaique2', 12.4, 7.9], ['helena', 13.2, 7.3], ['zefa', 9.8, 7.2]];
  L.forEach(([c, x, z]) => { let p = { expr: o.susto ? 'shock' : 'bored', L: 'hang', R: 'hang' }; if (c === 'baltazar') p = { expr: o.susto ? 'shock' : o.bExpr || 'stern', L: 'hip', R: 'hang' }; if (c === 'toninho' && o.tExpr) p = { expr: o.tExpr, L: 'hang', R: 'hang' };
    if (o.olharTras) p.look = -1; if (c === 'zefa') p.propR = 'pan'; if (c === 'kaique2') { p.propR = 'selfie'; p.R = p.R === 'hang' ? 'hold' : p.R; } actor(st, c, x, z, p, { y, ground: g }); }); }

// ---------------- pós: boca, piscar, transições, HUD ----------------
const QUEMC = { 'KAÍQUE': ['kaique', 'kaique2'], 'TONINHO': ['toninho'], 'SGT. BALTAZAR': ['baltazar'], 'DRA. HELENA': ['helena'], 'VÓ ZEFA': ['zefa'] };
const falaEm = (t) => { for (const l of LINES) if (t >= l.t0 && t < l.t1) { const e = ENV[l.id] || ''; const v = (+e[Math.floor((t - l.t0) * 30)] || 0) / 9; return { l, v }; } return null; };
export function frame(f, E) {
  const t = f / FPS; const sh = shotAt(t); const lt = t - sh.t0;
  const st = { set: 'rua', light: LUZ.crepusculo, cam: null, dof: { focus: 6, cinf: 3 }, actors: [], fx: [], lights: [], hud: [], fade: 0 };
  SC[sh.id](st, lt, sh.d, t, sh);
  const fe = falaEm(t);
  st.actors.forEach((a, i) => { if (a.shared) return; const seed = hs(i + a.c.length);
    if (fe && QUEMC[fe.l.quem] && QUEMC[fe.l.quem].includes(a.c) && !a.mute) a.o.talk = fe.v > 0.55 ? 0.8 : fe.v > 0.18 ? 0.3 : 0;
    if (!a.o.expr || !a.o.expr.startsWith('zumbi')) a.o.blink = ((t + seed * 3.7) % 3.9) < 0.11; });
  const huds = st.hud, fade = st.fade || 0, fadeTop = st.fadeTop;
  st.hud = (g) => { if (fade > 0 && !fadeTop) { g.fillStyle = `rgba(0,0,0,${cl(fade)})`; g.fillRect(0, 0, 1280, 720); } if (fade > 0 && fadeTop) { g.fillStyle = `rgba(4,2,10,${cl(fade)})`; g.fillRect(0, 0, 1280, 720); }
    huds.forEach((h) => h(g)); if (!['titulo', 'fim', 'ligacao'].includes(sh.id)) badge(g, t); legenda(g, t); };
  return st;
}
