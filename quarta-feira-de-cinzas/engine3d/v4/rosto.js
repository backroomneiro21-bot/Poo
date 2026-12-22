// v4 · rosto vivo: olhos com brilho, pálpebras, sobrancelhas, boca com dentes e língua, lágrimas, suor, sujeira e chuva.
// Coordenadas do desenho em GRAUS a partir do centro do rosto (x + = esquerda do personagem, y + = para baixo).
import * as THREE from 'three';
import { TMAX, cl, lerp, ss, rngS, TAU } from './malha.js';
const TI = '#23150f';
export const NEUTRO = { olE: 1, olD: 1, px: 0, py: 0, esc: 0, lid: 0, lidA: 0, sob: 0, fel: 0, bE: 0, bD: 0, aE: 0, aD: 0, cS: 0.35, bw: 17, ab: 0, sor: 0.2, rnd: 0, den: 0, lin: 0, as: 0, tr: 0, grit: 0, blu: 0, lag: 0, suo: 0, tam: 1 };
// expressões: só o que muda do neutro
export const EXP = {
  neutro: {}, dormindo: { sor: 0.30, bw: 11, ab: 2.2, olE: 0.03, olD: 0.03, bE: 1.5, bD: 1.5, aE: -7, aD: -7, blu: 0.2 },
  sorriso: { sor: 0.75, bw: 20, bE: 1.5, bD: 1.5, sob: 0.18, blu: 0.15 },
  feliz: { sor: 0.95, bw: 25, ab: 7, den: 1, bE: 3, bD: 3, sob: 0.25, blu: 0.25, cS: 0.6 },
  riso: { sor: 1, bw: 27, ab: 17, den: 1, lin: 1, fel: 1, bE: 4, bD: 4, blu: 0.3, cS: 0.7 },
  ternura: { sor: 0.6, bw: 16, bE: 2.5, bD: 2.5, aE: -7, aD: -7, lid: 0.18, sob: 0.15, blu: 0.35 },
  ironia: { sor: 0.55, bw: 17, as: 0.8, lid: 0.42, bE: 4.5, bD: -1.5, aD: 6 },
  malicia: { sor: 0.9, bw: 24, as: 0.35, lid: 0.34, aE: 12, aD: 12, bE: -1.5, bD: -0.5, sob: 0.2 },
  decidido: { sor: -0.05, bw: 13, aE: 13, aD: 13, bE: -2, bD: -2, lid: 0.16, sob: 0.1 },
  bravo: { sor: -0.65, bw: 17, aE: 21, aD: 21, bE: -4, bD: -4, lid: 0.24, sob: 0.16 },
  furia: { sor: -0.35, bw: 24, ab: 13, den: 1, grit: 0.0, aE: 27, aD: 27, bE: -4.5, bD: -4.5, lid: 0.14, sob: 0.25, tr: 0.35 },
  esforco: { sor: 0.0, bw: 21, ab: 7, grit: 1, aE: 20, aD: 20, bE: -3.5, bD: -3.5, lid: 0.26, sob: 0.4, suo: 0.7 },
  susto: { esc: 1, sor: -0.25, bw: 10, ab: 12, rnd: 0.9, bE: 8, bD: 8, aE: -5, aD: -5, cS: 0.8 },
  surpresa: { olE: 1.18, olD: 1.18, esc: 0.35, bw: 9, ab: 8, rnd: 1, bE: 7, bD: 7, cS: 0.8 },
  medo: { esc: 0.65, sor: -0.45, bw: 17, ab: 3.5, den: 0.6, grit: 0.7, tr: 0.8, bE: 5, bD: 5, aE: -17, aD: -17, suo: 0.8 },
  preocupado: { sor: -0.3, bw: 12, bE: 3, bD: 3, aE: -14, aD: -14, olE: 1.05, olD: 1.05 },
  triste: { sor: -0.6, bw: 14, bE: 2, bD: 2, aE: -20, aD: -20, lid: 0.3, lidA: -10, py: 0.35 },
  segura: { sor: -0.4, bw: 15, bE: 3, bD: 3, aE: -21, aD: -21, tr: 0.7, sob: 0.32, lag: 0.35, olE: 1.05, olD: 1.05, blu: 0.3 },
  choro: { sor: -0.85, bw: 20, ab: 8, den: 0.7, bE: 3, bD: 3, aE: -25, aD: -25, lid: 0.3, lidA: -14, sob: 0.4, lag: 1, tr: 0.7, blu: 0.45 },
  pranto: { sor: -0.8, bw: 24, ab: 17, den: 0.9, lin: 0.8, olE: 0.05, olD: 0.05, bE: 1, bD: 1, aE: -27, aD: -27, lag: 1, tr: 0.6, blu: 0.5 },
  sorrisoTriste: { sor: 0.62, bw: 17, bE: 3, bD: 3, aE: -20, aD: -20, lid: 0.16, sob: 0.32, lag: 0.7, blu: 0.4, tr: 0.25 },
  grito: { sor: -0.3, bw: 21, ab: 24, den: 1, lin: 1, esc: 0.5, bE: 5, bD: 5, aE: -8, aD: -8, rnd: 0.35 },
  gritoBravo: { sor: -0.3, bw: 23, ab: 22, den: 1, lin: 1, aE: 24, aD: 24, bE: -3, bD: -3, lid: 0.1, rnd: 0.2 },
  dor: { sor: -0.4, bw: 21, ab: 7, grit: 1, olE: 0.05, olD: 0.05, aE: 12, aD: 12, bE: -3, bD: -3, suo: 0.6 },
  nojo: { sor: -0.7, bw: 15, as: -0.7, lid: 0.35, aE: 14, aD: 6, bE: -3, sob: 0.35, bD: 1 },
  alivio: { sor: 0.65, bw: 19, ab: 5, den: 0.8, olE: 0.05, olD: 0.05, bE: 3, bD: 3, aE: -10, aD: -10, blu: 0.2 },
  cansado: { sor: -0.2, bw: 12, lid: 0.5, bE: -1, bD: -1, aE: -8, aD: -8 },
  confuso: { sor: -0.2, bw: 11, as: 0.5, bE: 6, bD: -2, aD: 10, olE: 1.1 },
  pensativo: { sor: -0.05, bw: 10, as: -0.4, lid: 0.2, bE: 3, bD: -1, py: -0.3, px: 0.5 },
  frio: { sor: -0.15, bw: 14, lid: 0.3, aE: 10, aD: 10, bE: -2, bD: -2 },
};
const K = Object.keys(NEUTRO);
export const expr = (e) => { // 'nome' | {de, ...} | [['a',k],['b',k]]
  if (Array.isArray(e)) { const r = { ...NEUTRO }; for (const [n, k] of e) { const q = expr(n); for (const c of K) r[c] += (q[c] - NEUTRO[c]) * k; } return r; }
  if (typeof e === 'string') return { ...NEUTRO, ...(EXP[e] || {}) }; if (!e) return { ...NEUTRO }; return { ...expr(e.de || 'neutro'), ...e }; };
export const CAMPOS = K;

const lin = (g, w, c = TI) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; };
// traço que afina nas pontas
const pincel = (g, pts, w0, w1, w2, c = TI) => { const n = pts.length, A = [], B = []; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, t = i / (n - 1), w = (t < 0.5 ? lerp(w0, w1, ss(0, 1, t * 2)) : lerp(w1, w2, ss(0, 1, t * 2 - 1))) / 2; A.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); B.unshift([pts[i][0] - nx * w, pts[i][1] - ny * w]); }
  g.fillStyle = c; g.beginPath(); [...A, ...B].forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); g.beginPath(); g.arc(pts[0][0], pts[0][1], w0 / 2, 0, 7); g.arc(pts[n - 1][0], pts[n - 1][1], w2 / 2, 0, 7); g.fill(); };
const quad = (a, c, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });

function olhoZ(g, s, o, P) { const ab = cl(s > 0 ? o.olE : o.olD, 0.1, 1.3), r = P.zumbi === 2 && s < 0 ? 0.62 : 1; g.save(); g.translate(s * P.olX, P.olY); const gr = g.createRadialGradient(0, 1, 4, 0, 1, 17); gr.addColorStop(0, 'rgba(70,62,84,.85)'); gr.addColorStop(1, 'rgba(70,62,84,0)'); g.fillStyle = gr; g.fillRect(-18, -18, 36, 36);
  g.beginPath(); g.ellipse(0, 0, 10.2, 11.4 * ab * r, 0, 0, TAU); g.fillStyle = '#fdfbe6'; g.fill(); lin(g, 2.2); g.stroke(); g.save(); g.clip(); lin(g, 0.6, 'rgba(190,50,50,.7)'); for (let k = 0; k < 6; k++) { const a = k * 1.05 + s; g.beginPath(); g.moveTo(Math.cos(a) * 10, Math.sin(a) * 11); g.quadraticCurveTo(Math.cos(a + 0.2) * 7, Math.sin(a + 0.2) * 8, Math.cos(a - 0.1) * 5.5, Math.sin(a - 0.1) * 6); g.stroke(); } g.beginPath(); g.arc(s * 1.8 + o.px * 3.5, -1.2 * s + o.py * 3, 2.1, 0, 7); g.fillStyle = '#1c100c'; g.fill(); if (r < 1) { g.fillStyle = P.pele; g.fillRect(-12, -14, 24, 9); lin(g, 2.2); g.beginPath(); g.moveTo(-11, -4.8); g.lineTo(11, -4.2); g.stroke(); } g.restore(); g.restore(); }
function olho(g, s, o, P) { if (P.zumbi) return olhoZ(g, s, o, P); const ab = s > 0 ? o.olE : o.olD, X = s * P.olX, Y = P.olY, tam = P.olT * o.tam; g.save(); g.translate(X, Y);
  const hw0 = 4.9 * tam, hh0 = 8.0 * tam;
  if (o.fel > 0.5) { const p = quad([-7.5 * tam, 3.4], [0, -11 * tam], [7.5 * tam, 3.4]); pincel(g, p, 1.4, 3.3, 1.4); g.restore(); return; }
  if (ab < 0.13) { const p = quad([-7 * tam, -0.5], [0, 5.5 * tam], [7 * tam, -0.5]); pincel(g, p, 1.2, 3.0, 1.2); if (P.cilio) for (const k of [-1, 0, 1]) { lin(g, 1.1); g.beginPath(); g.moveTo(s * (3 + k * 2.2), 2.2); g.lineTo(s * (5 + k * 2.6), 4.8); g.stroke(); } g.restore(); return; }
  const e = cl(o.esc, 0, 1), hh = hh0 * Math.min(1.25, ab), hw = hw0 * (1 + (1 - Math.min(1, ab)) * 0.12);
  const SX = lerp(hw, 10.8 * tam, e), SY = lerp(hh, 12.2 * tam * Math.min(1.1, ab), e);
  // recorte das pálpebras (de cima inclinada, de baixo sobe)
  const lid = cl(o.lid, 0, 0.92), yl = -SY - 1 + (2 * SY + 1) * lid, inc = (o.lidA + (s > 0 ? o.aE : o.aD) * 0.45) * Math.PI / 180 * s, yb = SY + 1 - (2 * SY) * cl(o.sob, 0, 0.8) * 0.62; const LL = 20, ti = Math.tan(-inc);
  g.save(); g.beginPath(); g.moveTo(-LL, lid > 0.02 ? yl - LL * ti : -40); g.lineTo(LL, lid > 0.02 ? yl + LL * ti : -40); g.lineTo(LL, 40); if (o.sob > 0.03) { g.lineTo(LL, yb + 3.5); g.quadraticCurveTo(0, yb - 3.5, -LL, yb + 3.5); } else g.lineTo(-LL, 40); g.closePath(); g.clip();
  if (e > 0.02) { g.beginPath(); g.ellipse(0, 0, SX, SY, 0, 0, TAU); g.fillStyle = P.escl || '#ffffff'; g.fill(); lin(g, lerp(0.6, 2.2, e)); g.stroke(); }
  const kp = lerp(1, 0.52, e), mx = lerp(2.6, 4.4, e) * o.px, my = lerp(2.4, 4.6, e) * o.py; g.translate(mx, my);
  const pw = hw * kp, ph = hh * lerp(1, 0.6, e); g.beginPath(); g.ellipse(0, 0, pw, ph, 0, 0, TAU); g.fillStyle = '#1c100c'; g.fill();
  g.save(); g.clip(); const gr = g.createRadialGradient(0, ph * 0.75, 0, 0, ph * 0.6, ph * 1.0); gr.addColorStop(0, P.iris); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(-20, -20, 40, 40); g.restore();
  g.fillStyle = 'rgba(255,255,255,.97)'; g.beginPath(); g.ellipse(-pw * 0.26, -ph * 0.4, pw * 0.36, ph * 0.26, -0.25, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(pw * 0.3, ph * 0.4, pw * 0.17, ph * 0.12, 0, 0, TAU); g.fill();
  if (o.lag > 0.05) { g.fillStyle = `rgba(200,235,255,${0.75 * Math.min(1, o.lag * 1.6)})`; g.beginPath(); g.ellipse(0, ph * 0.92, pw * 1.05, ph * 0.26, 0, 0, TAU); g.fill(); }
  g.restore();
  if (lid > 0.04 || P.cilio) { const yy = lid > 0.04 ? yl : -SY * 0.98, wl = SX * 1.35; const p = lid > 0.04 ? quad([-wl, yy - wl * ti + 0.8], [0, yy - 1.0], [wl, yy + wl * ti + 0.8]) : quad([-wl * 0.8, yy + SY * 0.42], [0, yy - SY * 0.38], [wl * 0.8, yy + SY * 0.42]); pincel(g, p, 1.1, 2.6, 1.1);
    if (P.cilio) { const q = s > 0 ? p[p.length - 1] : p[0]; pincel(g, quad(q, [q[0] + s * 2.2, q[1] - 0.6], [q[0] + s * 4.2, q[1] - 3.4], 5), 2.0, 1.4, 0.5); } }
  if (o.sob > 0.12) { const p = quad([-SX * 1.05, yb + 1.8], [0, yb - 1.2], [SX * 1.05, yb + 1.8]); pincel(g, p, 0.4, 1.3 * Math.min(1, o.sob * 2.5), 0.4); }
  g.restore(); }

function sobr(g, s, o, P) { const h = s > 0 ? o.bE : o.bD, a = s > 0 ? o.aE : o.aD; const y0 = P.olY - 5 - 11.0 * P.olT - h * 1.05, xi = s * (P.olX - 8.5), xo = s * (P.olX + 9.8), k = Math.tan(a * Math.PI / 180) * 9; const cy = -o.cS * 7;
  const p = quad([xi, y0 + k + 0.4], [(xi + xo) / 2, y0 + cy], [xo, y0 - k * 0.72 + 1.0]); pincel(g, p, P.sobG * 1.0, P.sobG * 1.15, P.sobG * 0.42, P.sobC); }

function boca(g, o, P, t) { const tre = (k) => o.tr > 0.02 ? Math.sin(t * 31 + k * 2.1) * o.tr * 0.75 + Math.sin(t * 47 + k) * o.tr * 0.4 : 0; g.save(); g.translate(o.as * 3.5 + (o.bx || 0), P.boY + Math.max(0, -o.sor) * 1.5);
  const rn = cl(o.rnd), w = o.bw * lerp(1, 0.62, rn), ab = Math.max(0, o.ab); const cyL = -o.sor * 5.2 * (1 - o.as * 0.75) * (1 - rn * 0.7) + tre(0), cyR = -o.sor * 5.2 * (1 + o.as * 0.75) * (1 - rn * 0.7) + tre(1), sag = o.sor * 3.8 * (1 - rn * 0.6);
  if (ab < 1.1) { const p = quad([-w, cyL], [0, sag * 1.9 + tre(2)], [w, cyR]); pincel(g, p, 1.6, 3.3, 1.6); if (Math.abs(o.sor) > 0.45 && !o.semRuga) { lin(g, 1.5); for (const [x, y, s] of [[-w, cyL, -1], [w, cyR, 1]]) { g.beginPath(); g.moveTo(x + s * 0.2, y - 2.1); g.quadraticCurveTo(x + s * 1.9, y, x + s * 0.4, y + 2.1); g.stroke(); } } g.restore(); return; }
  const top = sag - ab * lerp(0.26, 0.5, rn) + tre(3) * 0.6, bot = sag + ab * lerp(0.92, 0.62, rn) + tre(4) * 0.6 + 0.6; const hv = lerp(0.05, 0.56, Math.max(rn, cl(ab / 40)));
  const sh = () => { g.beginPath(); g.moveTo(-w, cyL); g.bezierCurveTo(-w, cyL + (top - cyL) * hv * 1.1, -w * 0.52, top, 0, top); g.bezierCurveTo(w * 0.52, top, w, cyR + (top - cyR) * hv * 1.1, w, cyR); g.bezierCurveTo(w * 0.98, cyR + (bot - cyR) * lerp(0.55, hv, rn), w * 0.6, bot, 0, bot); g.bezierCurveTo(-w * 0.6, bot, -w * 0.98, cyL + (bot - cyL) * lerp(0.55, hv, rn), -w, cyL); g.closePath(); };
  sh(); g.fillStyle = '#4a1216'; g.fill(); g.save(); g.clip();
  const gr = g.createLinearGradient(0, top, 0, bot); gr.addColorStop(0, 'rgba(18,4,6,.85)'); gr.addColorStop(0.6, 'rgba(60,14,18,.1)'); g.fillStyle = gr; g.fillRect(-40, -40, 80, 90);
  if (o.lin > 0.05 || ab > 7) { const a = Math.max(o.lin, ss(7, 14, ab)); g.fillStyle = '#d2595a'; g.beginPath(); g.ellipse(0, bot + 1.5, w * 0.62, Math.min(9, ab * 0.5) * a + 1, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(120,30,36,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, bot - Math.min(6, ab * 0.33) * a); g.lineTo(0, bot + 2); g.stroke(); }
  if (o.grit > 0.35) { g.fillStyle = '#fbf8ef'; g.fillRect(-40, -40, 80, 90); lin(g, 1.0, 'rgba(70,45,38,.75)'); const my = (top + bot) / 2; g.beginPath(); g.moveTo(-w, (cyL + my) / 2 + 0.3); g.quadraticCurveTo(0, my + 0.8, w, (cyR + my) / 2 + 0.3); g.stroke(); for (let x = -w; x < w; x += 5) { g.beginPath(); g.moveTo(x, top - 6); g.lineTo(x, bot + 6); g.stroke(); } }
  else if (o.den > 0.05) { const hT = Math.min(5.4, ab * 0.42 + 0.6) * cl(o.den * 1.2); g.fillStyle = '#fbf8ef'; g.beginPath(); g.moveTo(-w, Math.min(cyL, top) - 6); g.lineTo(-w, cyL + hT * 0.35); g.quadraticCurveTo(0, 2 * top - (cyL + cyR) / 2 * 0.0 - top * 1 + hT * 1.25, w, cyR + hT * 0.35); g.lineTo(w, Math.min(cyR, top) - 6); g.closePath(); g.fill(); lin(g, 0.8, 'rgba(80,52,44,.45)'); for (let x = -w + 4; x < w; x += 5.2) { g.beginPath(); g.moveTo(x, top - 4); g.lineTo(x, top + hT * 0.95); g.stroke(); }
    if (ab > 15) { g.fillStyle = '#efe9dc'; g.beginPath(); g.ellipse(0, bot + 1.0, w * 0.56, 2.6, 0, 0, TAU); g.fill(); } }
  g.restore(); sh(); lin(g, 2.7); g.stroke();
  if (o.sor > 0.45) { lin(g, 1.5); for (const [x, y, s] of [[-w, cyL, -1], [w, cyR, 1]]) { g.beginPath(); g.moveTo(x - s * 0.3, y - 2.8); g.quadraticCurveTo(x + s * 2.4, y - 0.6, x + s * 0.6, y + 2.2); g.stroke(); } }
  g.restore(); }

function lagrima(g, o, P, t) { if (o.lag < 0.3) return; const k = ss(0.3, 0.85, o.lag); for (const s of [-1, 1]) { const x0 = s * (P.olX + 2.5), y0 = P.olY + 8 * P.olT; const L = 40 * k; const cam = (u) => [x0 + s * (Math.sin(u * 2.2) * 5.5 + u * 1.5), y0 + u * L];
    const pts = Array.from({ length: 12 }, (_, i) => cam(i / 11)); pincel(g, pts, 2.4, 3.6, 3.2, 'rgba(150,212,245,.72)'); pincel(g, pts.map(([x, y]) => [x - 0.7, y]), 0.5, 1.0, 0.8, 'rgba(255,255,255,.9)');
    for (let q = 0; q < 2; q++) { const u = ((t * 0.55 + q * 0.5 + (s > 0 ? 0.23 : 0)) % 1); if (u > k) continue; const [x, y] = cam(u); g.fillStyle = 'rgba(175,226,252,.95)'; g.beginPath(); g.moveTo(x, y - 5.2); g.quadraticCurveTo(x + 3.2, y + 0.5, x, y + 2.8); g.quadraticCurveTo(x - 3.2, y + 0.5, x, y - 5.2); g.fill(); lin(g, 0.6, 'rgba(60,110,140,.8)'); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 0.8, y, 0.8, 0, 7); g.fill(); } } }

export class Rosto {
  constructor(P = {}) { this.P = { pele: '#fbfaf6', olX: 18.8, olY: -0.5, olT: 1.2, boY: 29.5, sobC: TI, sobG: 3.4, iris: 'rgba(150,84,44,.95)', cilio: false, ...P }; this.c = document.createElement('canvas'); this.g = this.c.getContext('2d'); this.lado = 0; this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4; this.ult = ''; }
  pinta(o, t, lado = 768, marcas = null) { const P = this.P; const sig = K.map((k) => Math.round((o[k] || 0) * 60)).join() + (o.bx || 0) + lado + (o.tr > 0.02 || o.lag > 0.3 || P.molh ? '|' + Math.round(t * 30) : '') + (marcas ? marcas.id : ''); if (sig === this.ult) return; this.ult = sig;
    if (lado !== this.lado) { this.c.width = this.c.height = lado; this.lado = lado; this.tex.dispose(); }
    const g = this.g, k = lado / (2 * TMAX); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = P.pele; g.fillRect(0, 0, lado, lado); g.setTransform(k, 0, 0, k, lado / 2, lado / 2);
    if (P.base) P.base(g, o, t);
    if (o.blu > 0.02) for (const s of [-1, 1]) { const gr = g.createRadialGradient(s * 31, 11, 0, s * 31, 11, 13); gr.addColorStop(0, `rgba(232,104,92,${0.5 * o.blu})`); gr.addColorStop(1, 'rgba(232,104,92,0)'); g.fillStyle = gr; g.fillRect(s * 31 - 14, -3, 28, 28); lin(g, 0.9, `rgba(190,70,60,${0.4 * o.blu})`); for (const d of [-3, 0, 3]) { g.beginPath(); g.moveTo(s * 31 + d + 1.2, 9); g.lineTo(s * 31 + d - 1.2, 13); g.stroke(); } }
    if (marcas) marcas.fn(g, o, t);
    olho(g, -1, o, P); olho(g, 1, o, P); sobr(g, -1, o, P); sobr(g, 1, o, P); if (P.antesBoca) P.antesBoca(g, o, t); if (!P.semBoca) boca(g, o, P, t); if (P.depois) P.depois(g, o, t); lagrima(g, o, P, t);
    if (o.suo > 0.1) for (const [x, y, s, q] of [[-37, -20, 1, 0], [35, -26, 0.8, 0.4], [40, -8, 0.7, 0.7]]) { const u = (t * 0.4 + q) % 1, yy = y + u * 14; g.globalAlpha = cl(o.suo) * (1 - ss(0.75, 1, u)); g.fillStyle = 'rgba(170,220,248,.95)'; g.beginPath(); g.moveTo(x, yy - 5 * s); g.quadraticCurveTo(x + 3.4 * s, yy + 1, x, yy + 3 * s); g.quadraticCurveTo(x - 3.4 * s, yy + 1, x, yy - 5 * s); g.fill(); lin(g, 0.8); g.stroke(); g.globalAlpha = 1; }
    if (P.molh) { const r = rngS(P.molh * 77 + 5); for (let i = 0; i < 26; i++) { const a = r() * TAU, R = 14 + r() * 46, x = Math.cos(a) * R, y0 = Math.sin(a) * R, sz = 0.8 + r() * 1.5, mv = r() < 0.25; const y = mv ? ((y0 + 60 + t * (6 + r() * 9)) % 116) - 58 : y0; g.fillStyle = 'rgba(150,185,205,.55)'; g.beginPath(); g.ellipse(x, y, sz, sz * 1.2, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x - sz * 0.3, y - sz * 0.4, sz * 0.32, 0, 7); g.fill(); if (mv) { lin(g, sz * 0.8, 'rgba(170,200,215,.3)'); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 9); g.stroke(); } } }
    this.tex.needsUpdate = true; }
}
