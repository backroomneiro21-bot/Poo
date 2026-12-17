// Ep. 4 — utilitários (cópia do Ep. 3 + live do Valdo) da animação: matemática, câmera, atores, FX e HUD (mesmo estilo do Ep. 2)
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ez = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
export const ezo = (t) => { t = cl(t); return 1 - (1 - t) ** 3; };
export const ezi = (t) => { t = cl(t); return t * t * t; };
export const V = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const nz = (t, s = 0) => Math.sin(t * 1.3 + s) * 0.6 + Math.sin(t * 2.7 + s * 1.7) * 0.3 + Math.sin(t * 5.1 + s * 2.3) * 0.1;
export const hs = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const q8 = (x) => Math.floor((((x % 1) + 1) % 1) * 8) / 8;
export const pulse = (t, a, b) => (t >= a && t < b ? 1 : 0);

// ---------- câmera: travelling + panorâmica + zoom + câmera na mão + roll ----------
export const cam = (A, B, u, o = {}) => {
  const k = o.lin ? u : (o.ease ?? ez)(u); const p = V(A[0], B[0], k), l = V(A[1], B[1], k), fov = lerp(A[2] ?? 40, B[2] ?? A[2] ?? 40, k);
  const h = o.h ?? 0.025, T = (o.T ?? 0) + u * (o.dur ?? 2);
  p[0] += nz(T * 1.1, 1) * h; p[1] += nz(T * 0.9, 2) * h; p[2] += nz(T, 3) * h; l[0] += nz(T * 0.8, 4) * h * 1.6; l[1] += nz(T * 0.7, 5) * h * 1.6;
  return { pos: p, look: l, fov, roll: (o.roll ?? 0) + nz(T * 0.5, 6) * (o.rollAmp ?? 0.5), near: o.near };
};
export const seq = (lt, D, segs) => { let i = segs.length - 1; while (i > 0 && lt < segs[i][0]) i--; const t0 = segs[i][0], t1 = i + 1 < segs.length ? segs[i + 1][0] : D;
  const r = segs[i][1](cl((lt - t0) / Math.max(1e-3, t1 - t0)), lt - t0, t1 - t0); r.seg = i; r.su = cl((lt - t0) / Math.max(1e-3, t1 - t0)); r.sl = lt - t0; return r; };
export const C = (A, B, o = {}) => (u, dt, dur) => cam(A, B, u, { ...o, dur, T: o.seed ?? 0 });
// câmera que segue pontos que mudam a cada quadro (A/B são funções → [pos, look, fov])
export const CF = (fn, o = {}) => (u, dt, dur) => { const [p, l, f] = fn(u, dt, dur); return cam([p, l, f], [p, l, f], u, { ...o, dur, T: o.seed ?? 0 }); };

// ---------- atores (cards v3) ----------
export const actor = (st, c, x, z, o = {}, ex = {}) => { const a = { c, v3: true, x, z, o: { expr: 'neutral', ...o }, ...ex }; st.actors.push(a); return a; };
export const run = (ph, ex = {}) => { const s = Math.sin(2 * Math.PI * ph); return { run: q8(ph), R: { sa: 35 + Math.round(22 * s), ea: -100 }, L: { sa: 35 - Math.round(22 * s), ea: -100 }, ...ex }; };
export const walk = (ph, ex = {}) => { const s = Math.sin(2 * Math.PI * ph); return { walk: Math.round(ph * 16) / 16 % 1, L: { sa: 10 + Math.round(10 * s), ea: -12 }, R: { sa: 10 - Math.round(10 * s), ea: -12 }, ...ex }; };
export const bob = (ph, a = 0.05) => Math.abs(Math.sin(2 * Math.PI * ph)) * a;
export const ZC = ['z_abada', 'z_abada2', 'z_abada3', 'z_abada4', 'z_fada', 'z_pirata', 'z_gari', 'z_marinheiro', 'z_turista', 'z_abada2', 'z_abada3', 'z_pirata'];
export const zd = (i, t, rate = 1, ex = {}) => { const ph = q8(t * rate * 0.9 + hs(i)); const s = Math.sin(2 * Math.PI * ph);
  return { expr: ['zumbiDanca', 'zumbi', 'zumbiQuieto'][i % 3], dance: ph, L: { sa: 140 + Math.round(28 * s), ea: 25 }, R: { sa: 130 - Math.round(28 * s), ea: 35 }, headTilt: Math.round(s * 8), ...ex }; };
export const zr = (i, t, rate = 1.4, ex = {}) => { const ph = q8(t * rate + hs(i)); const s = Math.sin(2 * Math.PI * ph); return { expr: i % 2 ? 'zumbiAtento' : 'zumbi', run: ph, L: { sa: 115 + Math.round(18 * s), ea: 20 }, R: { sa: 105 - Math.round(18 * s), ea: 25 }, ...ex }; };
export const zw = (i, t, rate = 0.9, ex = {}) => { const ph = q8(t * rate + hs(i)); const s = Math.sin(2 * Math.PI * ph); return { expr: i % 2 ? 'zumbiAtento' : 'zumbi', walk: ph, L: { sa: 100 + Math.round(10 * s), ea: 15 }, R: { sa: 95 - Math.round(10 * s), ea: 20 }, ...ex }; };
export const zomb = (st, i, x, z, o, ex = {}) => { const a = { c: ex.c || ZC[i % ZC.length], v3: true, x, z, o, shared: true, flip: hs(i * 3.3) < 0.5, ...ex }; st.actors.push(a); return a; };

// ---------- FX ----------
export const fxSmoke = (st, t, x, z, n = 26, h = 30, col = '#3a3040', sp = 0.12, y0 = 1, sz = 1) => { for (let k = 0; k < n; k++) { const u = (t * sp + k / n) % 1; st.fx.push({ p: [x + Math.sin(k * 1.7) * 1.5 * sz + u * 6 * sz, y0 + u * h, z + Math.cos(k * 2.3) * 1.2 * sz], s: (3 + u * 9) * sz, cel: 1, col, a: 0.55 * (1 - u) * cl(u * 8), rot: k }); } };
export const fxVapor = (st, t, p, n = 12, s0 = 0.6, col = '#eef4ff', a0 = 0.6, vy = 1.2, sp = 0.9) => { for (let k = 0; k < n; k++) { const u = (t * sp + k / n) % 1; st.fx.push({ p: [p[0] + Math.sin(k * 2.1) * 0.25 * (1 + u * 2), p[1] + u * vy, p[2] + Math.cos(k * 1.7) * 0.25 * (1 + u * 2)], s: s0 * (0.5 + u * 1.6), cel: 1, col, a: a0 * (1 - u) * cl(u * 6), rot: k + t }); } };
export const fxFire = (st, t, x, y, z, n = 10, s0 = 1.4) => { for (let k = 0; k < n; k++) { const u = (t * 1.5 + k / n) % 1; st.fx.push({ p: [x + Math.sin(k * 5) * 0.6, y + u * 1.8, z + Math.cos(k * 3) * 0.4], s: s0 * (1 - u * 0.6), cel: 8, col: '#ffffff', a: 1 - u, add: true }); } };
export const fxConf = (st, t, cx, cz, w = 30, n = 60, y0 = 7, cy = 0) => { const cols = ['#e0413a', '#f5d23a', '#3d8fd6', '#58a845', '#c05bd6']; for (let k = 0; k < n; k++) { const u = (t * 0.12 + hs(k)) % 1; st.fx.push({ p: [cx + (hs(k + 9) - 0.5) * w + Math.sin(t + k) * 0.5, cy + y0 - u * y0, cz + (hs(k + 4) - 0.5) * w * 0.4], s: 0.13, cel: 3, col: cols[k % 5], rot: t * 3 + k }); } };
export const fxDust = (st, t, x, z, k0 = 0, n = 5, s = 0.9, y = 0) => { for (let k = 0; k < n; k++) { const u = (t * 2.2 + k / n + hs(k0)) % 1; st.fx.push({ p: [x - u * 0.8 + Math.sin(k * 7 + k0) * 0.3, y + 0.15 + u * 0.5, z + Math.cos(k * 5 + k0) * 0.3], s: s * (0.4 + u * 0.8), cel: 0, col: '#e9e0d0', a: 0.9 * (1 - u), rot: k + t }); } };
export const fxBang = (st, p, k, s = 1.2, col = '#fff6a0') => { if (k < 0 || k > 1) return; st.fx.push({ p, s: s * (0.4 + ezo(k * 2) * 0.8), cel: 2, col, a: 1 - ezi(k), rot: k * 2 }); };
export const fxExcl = (st, p, k, s = 0.55, cel = 13) => { if (k < 0) return; const pop = k < 0.15 ? ezo(k / 0.15) * 1.25 : 1.0 + 0.25 * Math.max(0, 1 - (k - 0.15) * 5); st.fx.push({ p, s: s * pop, cel, col: '#ffffff', a: cl(2 - k * 2) }); };
export const fxSweat = (st, t, p, k0 = 0) => { for (let k = 0; k < 2; k++) { const u = (t * 1.4 + k * 0.5 + k0) % 1; st.fx.push({ p: [p[0] + (k ? 0.22 : -0.2), p[1] - u * 0.35, p[2]], s: 0.13, cel: 4, col: '#ffffff', a: 1 - u }); } };
export const fxGlow = (st, p, s, col, a = 1) => st.fx.push({ p, s, cel: 5, col, a, add: true });
export const fxSplat = (st, p, k, n = 10, col = '#e0344a', s = 0.18, spd = 2.2) => { if (k < 0 || k > 1) return; for (let i = 0; i < n; i++) { const a = hs(i * 7.1) * 6.28, v = 0.5 + hs(i * 3.3); const tt = k * 0.8;
  st.fx.push({ p: [p[0] + Math.cos(a) * v * spd * tt, p[1] + v * 1.6 * tt - 4.9 * tt * tt, p[2] + Math.sin(a) * v * spd * tt], s: s * (1 - k * 0.5), cel: 0, col, a: 1 - ezi(k), rot: i + k * 4 }); } };
export const fxDrip = (st, t, p, rate = 1.1, col = '#8a1420', s = 0.05, fall = 0.9) => { for (let k = 0; k < 2; k++) { const u = (t * rate + k * 0.5) % 1; st.fx.push({ p: [p[0], p[1] - u * u * fall, p[2]], s: s * (u < 0.15 ? u / 0.15 : 1), cel: 4, col, a: u < 0.92 ? 1 : 0 }); } };

// ---------- HUD ----------
export const T2 = (g, s, x, y, size, fill = '#fff', align = 'center', lw) => { g.font = `${size}px Lilita`; g.textAlign = align; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.miterLimit = 2;
  g.lineWidth = lw ?? Math.max(4, size * 0.2); g.strokeStyle = '#000'; g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y); };
export const N2 = (g, s, x, y, size, fill = '#fff', align = 'left', w = 'bold') => { g.font = `${w} ${size}px Nunito`; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillStyle = fill; g.fillText(s, x, y); };
export const rr = (g, x, y, w, h, r, fill, stroke, lw = 3) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } };
export const wrap = (g, s, max) => { const w = s.split(' '), out = []; let cur = ''; for (const p of w) { const t = cur ? cur + ' ' + p : p; if (g.measureText(t).width > max && cur) { out.push(cur); cur = p; } else cur = t; } if (cur) out.push(cur); return out; };
export const heart = (g, x, y, s, col = '#ff3a5a') => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-14, -4, -8, -16, 0, -8); g.bezierCurveTo(8, -16, 14, -4, 0, 6); g.fillStyle = col; g.fill(); g.lineWidth = 2.2 / s; g.strokeStyle = '#1a0a10'; g.stroke(); g.restore(); };
export const eye = (g, x, y) => { g.save(); g.translate(x, y); g.beginPath(); g.ellipse(0, 0, 13, 8, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(0, 0, 4.5, 0, 7); g.fillStyle = '#222'; g.fill(); g.restore(); };
export const fmtK = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.', ',').replace(',0', '') + ' mi' : n >= 1000 ? (n / 1000).toFixed(n >= 100000 ? 0 : 1).replace('.', ',') + ' mil' : String(Math.round(n)));
export const CHAT = [['caminhoneiro_raiz', 'NOVE EIXOS KKKKKK', '#ffd23a'], ['bia.rj', 'a moça do caminhão é braba', '#7ae0ff'], ['tio_do_pastel', 'VAI RAINHA!!!', '#ff9a7a'], ['luana_mengao', 'cadê o isopor mostra o isopor', '#9aff8a'],
  ['ze_da_tijuca', 'Saudade é o nome do caminhão?', '#ffb0e0'], ['jp.gamer', 'toninho com medo kkkk', '#ffd23a'], ['dona_cida', 'meu pai era caminhoneiro, força moça', '#7ae0ff'], ['rafa_021', 'tô vendo do Ceará', '#9aff8a'],
  ['bruna.ss', 'GELO GELO GELO', '#ff9a7a'], ['lucas_vasco', 'vó zefa presidente', '#ffb0e0'], ['tati.o', 'manda salve pra Guarulhos', '#7ae0ff'], ['mc_pixote', 'esguicho de neblina???', '#ffd23a']];
export const CHAT_MEL = [['jp.gamer', 'É SANGUE???', '#ffd23a'], ['bia.rj', 'MELANCIA KKKKKKK', '#7ae0ff'], ['tio_do_pastel', 'strike!!!', '#ff9a7a'], ['luana_mengao', 'eles tão bem?? são gente doente', '#9aff8a'], ['caminhoneiro_raiz', 'cinco mil melancia meu Deus', '#ffd23a'], ['dona_cida', 'é melancia gente calma', '#7ae0ff']];
export const liveUI = (g, t, o = {}) => {
  const v = o.viewers ?? 180000; rr(g, 26, 24, 132, 44, 22, '#e0242a'); g.beginPath(); g.arc(50, 46, 7, 0, 7); g.fillStyle = (t * 2) % 1 < 0.6 ? '#fff' : '#ffb0b0'; g.fill(); N2(g, 'AO VIVO', 64, 55, 24, '#fff', 'left', '900');
  g.font = '800 24px Nunito'; const vw = g.measureText(fmtK(v)).width; rr(g, 168, 24, 62 + vw, 44, 22, 'rgba(0,0,0,0.55)'); eye(g, 194, 46); N2(g, fmtK(v), 214, 55, 24, '#fff', 'left', '800');
  const hd = o.handle ?? '@kaique.gamer'; g.font = '800 20px Nunito'; rr(g, 26, 76, g.measureText(hd).width + 30, 34, 17, 'rgba(0,0,0,0.45)'); N2(g, hd, 40, 100, 20, '#fff', 'left', '800');
  if (o.title) { g.font = '900 26px Nunito'; const tw = g.measureText(o.title).width; rr(g, 640 - tw / 2 - 22, 24, tw + 44, 46, 12, 'rgba(176,74,255,0.88)', '#000', 3); N2(g, o.title, 640, 57, 26, '#ffffff', 'center', '900'); }
  if (o.chat !== false) { const n = o.n ?? Math.floor(t * 1.3); const list = o.only ? o.only : o.list ? o.list : CHAT; const shown = []; for (let i = Math.max(0, n - 5); i < n; i++) shown.push(list[i % list.length]);
    shown.forEach((c, i) => { const y = 540 - (shown.length - 1 - i) * 46; g.font = '800 20px Nunito'; const w = g.measureText(c[0] + '  ' + c[1]).width + 28; rr(g, 26, y - 30, Math.min(560, w), 38, 14, 'rgba(0,0,0,0.5)'); N2(g, c[0], 40, y - 4, 20, c[2], 'left', '900'); const w0 = g.measureText(c[0] + '  ').width; N2(g, c[1], 40 + w0, y - 4, 20, '#fff', 'left', '700'); }); }
  const nh = o.hearts ?? 6; for (let k = 0; k < nh; k++) { const u = (t * 0.5 + hs(k)) % 1; heart(g, 1190 + Math.sin(u * 9 + k) * 24, 600 - u * 380, 1.6 + hs(k + 2), ['#ff3a5a', '#ff7ab0', '#ffd23a', '#ff5a3a'][k % 4]); } };
export const phone = (g, cx, cy, h, draw, ang = 0) => { const w = h * 0.5; g.save(); g.translate(cx, cy); g.rotate(ang); g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 30; rr(g, -w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 34, '#16161c'); g.shadowBlur = 0;
  rr(g, -w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 34, null, '#000', 5); g.save(); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 24); g.clip(); draw(g, -w / 2, -h / 2, w, h); g.restore();
  rr(g, -36, -h / 2 + 6, 72, 16, 8, '#0a0a0e'); g.restore(); };
// legenda de lugar (canto inferior esquerdo, digitando)
export const local = (g, lt, l1, l2, dur = 3.2) => { if (lt > dur + 0.6) return; const a = cl(lt * 3) * cl((dur + 0.6 - lt) * 2); const n = Math.floor(cl(lt / 1.0) * l1.length); g.save(); g.globalAlpha = a;
  g.font = '34px Lilita'; const w = Math.max(g.measureText(l1).width, 200) + 60; rr(g, 40, 560, w, l2 ? 96 : 60, 14, 'rgba(10,8,20,0.72)', '#f5c63a', 3); T2(g, l1.slice(0, n), 70, 602, 34, '#ffd23a', 'left', 7);
  if (l2) N2(g, l2, 70, 640, 24, '#dfe6ff', 'left', '800'); g.restore(); };
// cartão de regra (carimbo)
export const regra = (g, k, n, l1, l2) => { if (k <= 0) return; const a = cl(k * 4) * cl((1 - k) * 5); const s = k < 0.12 ? lerp(1.6, 1, ezo(k / 0.12)) : 1; g.save(); g.globalAlpha = a; g.translate(640, 250); g.scale(s, s); g.rotate(-0.04);
  rr(g, -360, -92, 720, 184, 18, 'rgba(250,244,230,0.96)', '#c0242a', 8); T2(g, `REGRA Nº ${n}`, 0, -34, 44, '#e0242a', 'center', 8); N2(g, l1, 0, 18, 34, '#1a1620', 'center', '900'); if (l2) N2(g, l2, 0, 60, 34, '#c0242a', 'center', '900'); g.restore(); };
// moldura de retrovisor (escurece fora de um retângulo arredondado)
export const retrovisor = (g, x, y, w, h) => { g.save(); g.beginPath(); g.rect(0, 0, 1280, 720); g.roundRect(x, y, w, h, 60); g.fillStyle = 'rgba(4,4,10,0.94)'; g.fill('evenodd');
  rr(g, x, y, w, h, 60, null, '#b8bcc6', 14); rr(g, x - 9, y - 9, w + 18, h + 18, 68, null, '#1a1a20', 6); g.globalAlpha = 0.07; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x + 40, y); g.lineTo(x + 200, y); g.lineTo(x + 60, y + h); g.lineTo(x - 100, y + h); g.fill(); g.restore(); };
// tira de termômetro (inserto)
export const termometro = (g, k, temp) => { const a = cl(k * 4) * cl((1 - k) * 4); g.save(); g.globalAlpha = a; g.translate(1000, 330); g.rotate(0.05); rr(g, -120, -230, 240, 460, 24, 'rgba(12,14,24,0.85)', '#7ae0ff', 4);
  N2(g, 'TEMP. DA AMOSTRA', 0, -196, 20, '#7ae0ff', 'center', '900'); rr(g, -60, -170, 120, 360, 14, '#e8eef2', '#1a1620', 4);
  for (let i = 0; i < 9; i++) { const y = 150 - i * 38, on = i <= temp, col = i >= 8 ? '#e0242a' : i >= 6 ? '#ff9a2a' : '#3ab0ff'; rr(g, -48, y - 30, 96, 32, 8, on ? col : '#cfd6dc', '#1a1620', 2); N2(g, i + ' °C', 0, y - 6, 20, on ? '#fff' : '#8a949c', 'center', '900'); }
  if (temp >= 7) { g.globalAlpha = a * (0.5 + 0.5 * Math.sin(k * 40)); rr(g, -60, -170 + 0, 120, 38 + 0, 14, null, '#e0242a', 6); } g.restore(); };
