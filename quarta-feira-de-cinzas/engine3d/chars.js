// ---------------- Ricks Clips style character renderer — LOCKED STYLE (matched to Ricks Clips frames) ----------------
// White round head (slightly wider than tall), THICK near-black brown brush outline heavier at the bottom (~6% of head width),
// pear-shaped pill body with clothes painted on, chunky brown limbs with small dark hands, small dark shoe ovals,
// big expressive face: dark oval / dash / ring / half-lid / >< eyes, thick arched brows high on the forehead,
// wide dark D-grin with a white tooth row, heavy frowns. Hats sit on the crown so the brows always show.
// Units: head radius = 100. Origin = between the feet on the ground (0, 0); pose "sit" origin = the seat. Up is negative y.
// Usage: rick(ctx2d, outfitObject, { pose, expr, look, L, R, propL, propR, headTilt }) after ctx.translate(x, y) + ctx.scale(s, s).

const LIMB = "#3b2a22", LINE = "#2e211d", HEAD = "#f8f6f2", HEAD_SH = "#d8d1c8", LW = 6;
const D2R = Math.PI / 180;
const mulc = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v, i) => Math.max(0, Math.min(255, Math.round(v * (Array.isArray(k) ? k[i] : k))))); return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join(""); };

// path helpers
const P = (g, pts, close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
const fillLine = (g, fill, lw = LW, col = LINE) => { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = col; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); } };
const ell = (g, x, y, rx, ry, fill, lw = LW, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); fillLine(g, fill, lw); };
const line = (g, pts, lw = LW, col = LINE) => { P(g, pts, false); g.lineWidth = lw; g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); };
const qc = (a, c, b, n = 14) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; o.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]); } return o; };
const sup = (cx, cy, rx, ry, nT = 2.6, nB = 2.6, n = 64) => { const o = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? nT : nB); o.push([cx + rx * Math.sign(c) * Math.abs(c) ** e, cy + ry * Math.sign(s) * Math.abs(s) ** e]); } return o; };
const clip = (g, pts, fn) => { g.save(); P(g, pts); g.clip(); fn(); g.restore(); };
const softShade = (g, pts, cx, cy, r, base, sh) => { const gr = g.createRadialGradient(cx - 0.35 * r, cy - 0.4 * r, 0.1 * r, cx, cy, 1.25 * r); gr.addColorStop(0, base); gr.addColorStop(0.62, base); gr.addColorStop(1, sh); P(g, pts); g.fillStyle = gr; g.fill(); };


const inkRing = (g, pts, w0 = 7, k = 0.6, ang = Math.PI * 0.32, col = LINE) => {
  const n = pts.length; let cx = 0, cy = 0; for (const [x, y] of pts) { cx += x / n; cy += y / n; }
  const out = [], inn = [];
  pts.forEach((q, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n]; let nx = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - ang)) * (1 + 0.08 * Math.sin(i * 1.7));
    out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]); });
  g.beginPath(); out.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); inn.reverse().forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  g.fillStyle = col; g.fill("evenodd");
};
// tapered brush stroke for limbs
const limbStroke = (g, pts, w0, w1, col = LINE) => { const n = pts.length; for (let i = 0; i < n - 1; i++) { const t = i / (n - 1); line(g, [pts[i], pts[i + 1]], w0 + (w1 - w0) * t, col); } };

// ---------- faces (measured from his close-ups; units: head radius 100) ----------
const FC = "#2b1f1c";
const EYES = {
  dot: (g, x, y) => ell(g, x, y, 8, 12.5, FC, 0),
  dash: (g, x, y) => line(g, [[x - 15, y], [x + 15, y]], 8, FC),
  ring: (g, x, y) => { ell(g, x, y, 18, 18, "#fff", 6); ell(g, x, y, 5, 5, FC, 0); },
  half: (g, x, y, s) => { g.save(); g.beginPath(); g.rect(x - 20, y - 2, 40, 30); g.clip(); ell(g, x, y - 1, 10, 11, FC, 0); g.restore(); line(g, [[x - 13, y - 2], [x + 13, y - 2]], 6, FC); },
  smug: (g, x, y, s) => { g.save(); g.beginPath(); g.rect(x - 20, y, 40, 30); g.clip(); ell(g, x + 2, y + 1, 10, 9, FC, 0); g.restore(); line(g, qc([x - 14, y + 2], [x, y - 3], [x + 14, y + 1]), 6, FC); },
  happy: (g, x, y) => line(g, qc([x - 15, y + 5], [x, y - 11], [x + 15, y + 5]), 7.5, FC),
  wink: (g, x, y) => line(g, qc([x - 14, y - 2], [x, y + 8], [x + 14, y - 2]), 7.5, FC),
  chev: (g, x, y, s) => line(g, [[x + 13 * s, y - 10], [x - 11 * s, y], [x + 13 * s, y + 10]], 7.5, FC),
};
// brow: [innerDy, outerDy, arch] ; arched thick strokes well above the eyes
const FACES = {
  neutral:   { eyes: ["dot", "dot"],   brows: [[0, 0, 6], [0, 0, 6]],       mouth: "small" },
  grin:      { eyes: ["dot", "dot"],   brows: [[-4, -2, 9], [-4, -2, 9]],   mouth: "grin" },
  beam:      { eyes: ["dash", "dash"], brows: [[-6, -4, 9], [-6, -4, 9]],   mouth: "grin" },
  smile:     { eyes: ["dot", "dot"],   brows: [[-3, -1, 7], [-3, -1, 7]],   mouth: "smile" },
  smugsmile: { eyes: ["happy", "happy"], brows: [[-4, -2, 7], [-4, -2, 7]], mouth: "smile" },
  smirk:     { eyes: ["smug", "smug"], brows: [[3, -1, 4], [-6, -10, 8]],   mouth: "smirk" },
  sly:       { eyes: ["smug", "dot"],  brows: [[6, 0, 3], [-8, -12, 9]],    mouth: "smirk" },
  bored:     { eyes: ["dash", "dash"], brows: [[-2, 0, 7], [-2, 0, 7]],     mouth: "flat" },
  sleepy:    { eyes: ["dash", "dash"], brows: [[2, 4, 3], [2, 4, 3]],       mouth: "tiny" },
  stern:     { eyes: ["half", "half"], brows: [[8, -3, 2], [8, -3, 2]],     mouth: "frown" },
  angry:     { eyes: ["half", "half"], brows: [[12, -6, 0], [12, -6, 0]],   mouth: "tinyfrown" },
  shock:     { eyes: ["ring", "ring"], brows: [[-10, -8, 8], [-10, -8, 8]], mouth: "o" },
  nervous:   { eyes: ["ring", "ring"], brows: [[-12, 2, 4], [-12, 2, 4]],   mouth: "squiggle", sweat: true },
  think:     { eyes: ["dot", "dot"],   brows: [[-8, 0, 6], [4, -6, 6]],     mouth: "tinyfrown" },
  laugh:     { eyes: ["chev", "chev"], brows: [[-6, -4, 8], [-6, -4, 8]],   mouth: "open" },
  wink:      { eyes: ["wink", "dot"],  brows: [[0, -2, 7], [-6, -8, 9]],    mouth: "grin" },
};
const RMOUTH = {
  small: (g, x, y) => line(g, [[x - 9, y + 2], [x + 9, y + 2]], 6.5, FC),
  tiny: (g, x, y) => line(g, [[x - 5, y + 4], [x + 6, y + 2]], 6, FC),
  flat: (g, x, y) => line(g, [[x - 14, y + 4], [x + 14, y + 3]], 6.5, FC),
  smile: (g, x, y) => line(g, qc([x - 30, y - 6], [x, y + 18], [x + 30, y - 6]), 7, FC),
  smirk: (g, x, y) => line(g, qc([x - 22, y + 6], [x + 4, y + 12], [x + 26, y - 6]), 7, FC),
  frown: (g, x, y) => line(g, qc([x - 30, y + 18], [x, y - 12], [x + 30, y + 18]), 7.5, FC),
  tinyfrown: (g, x, y) => { P(g, [...qc([x - 12, y + 8], [x, y - 2], [x + 12, y + 8]), ...qc([x + 12, y + 8], [x, y + 4], [x - 12, y + 8])]); fillLine(g, FC, 5, FC); },
  o: (g, x, y) => ell(g, x, y + 8, 11, 13, FC, 0),
  squiggle: (g, x, y) => { const p = []; for (let i = 0; i <= 10; i++) p.push([x - 10 + i * 2, y + 6 + 2.6 * Math.sin(i * 1.6)]); line(g, p, 4.5, FC); },
  grin: (g, x, y) => { const top = qc([x - 50, y - 8], [x, y + 4], [x + 50, y - 8], 18), bot = qc([x + 50, y - 8], [x, y + 60], [x - 50, y - 8], 18);
    P(g, [...top, ...bot]); fillLine(g, FC, 0);
    g.save(); P(g, [...top, ...bot]); g.clip(); g.fillStyle = "#ffffff"; for (let i = -3; i <= 3; i++) { const tx = x + i * 13; g.fillRect(tx - 5, y - 10, 10, 14); } g.restore();
    P(g, [...top, ...bot]); fillLine(g, null, 6, FC); },
  open: (g, x, y) => { const top = qc([x - 42, y - 6], [x, y + 2], [x + 42, y - 6], 18), bot = qc([x + 42, y - 6], [x, y + 80], [x - 42, y - 6], 18);
    P(g, [...top, ...bot]); fillLine(g, FC, 0); g.save(); P(g, [...top, ...bot]); g.clip(); g.fillStyle = "#fff"; for (let i = -2; i <= 2; i++) g.fillRect(x + i * 12 - 5, y - 10, 10, 13); ell(g, x + 4, y + 34, 18, 10, "#d8566a", 0); g.restore(); P(g, [...top, ...bot]); fillLine(g, null, 6, FC); },
};
const face = (g, cx, cy, expr, look = 0, o = {}) => {
  const F = FACES[expr] ?? FACES.neutral, ey = cy - 10, ex = 27, lx = look * 8;
  [-1, 1].forEach((s, i) => {
    const ek = o.blink && !['dash', 'happy', 'chev', 'wink'].includes(F.eyes[i]) ? 'dash' : F.eyes[i];
    EYES[ek](g, cx + s * ex + lx, ey, s);
    if (!o.noBrows) { const [di, dout, arch] = F.brows[i], by = ey - 38, a = [cx + s * 12 + lx, by + di], b = [cx + s * 46 + lx, by + dout];
      line(g, qc(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - arch], b), 7.5, o.browCol ?? FC); }
  });
  if (F.sweat) { P(g, [[cx + 62, cy - 52], [cx + 54, cy - 36], [cx + 62, cy - 28], [cx + 70, cy - 36]]); fillLine(g, "#8fd0f5", 3.5, FC); }
  const mx = cx + lx * 0.6, my = cy + 28;
  if (o.moustache) { for (const s of [-1, 1]) { P(g, [...qc([mx + s * 2, my - 12], [mx + s * 22, my - 18], [mx + s * 34, my - 2]), ...qc([mx + s * 34, my - 2], [mx + s * 38, my - 14], [mx + s * 30, my - 16]), [mx + s * 36, my - 12], ...qc([mx + s * 30, my - 6], [mx + s * 16, my - 4], [mx + s * 2, my - 4])]); fillLine(g, o.moustache, 3, FC); } }
  RMOUTH[o.talk ? ((typeof TALKM !== 'undefined' && TALKM[F.mouth]) ? TALKM[F.mouth][o.talk > 0.5 ? 1 : 0] : (o.talk > 0.5 ? 'o' : 'small')) : F.mouth](g, mx, my + (o.moustache ? 4 : 0));
  if (o.goatee) { P(g, [[mx - 9, my + 18], [mx + 9, my + 18], [mx + 5, my + 38], [mx, my + 44], [mx - 5, my + 38]]); fillLine(g, o.goatee, 3, FC); }
};

// ---------- hats & hair ----------
const HATS = {
  cap: (g, cx, cy, o) => { const c = o.hatCol ?? "#d9433a"; g.save(); g.translate(cx, cy); g.rotate(-7 * D2R);
    const dome = [[-80, -60], ...qc([-80, -60], [-88, -132], [0, -132]), ...qc([0, -132], [88, -132], [80, -60]), ...qc([80, -60], [0, -78], [-80, -60])];
    softShade(g, dome, 0, -100, 90, c, mulc(c, 0.7)); clip(g, dome, () => { for (const dx of [-38, 0, 38]) { g.setLineDash([6, 5]); line(g, qc([dx * 0.15, -128], [dx * 1.05, -112], [dx * 1.5, -66]), 2.6, mulc(c, 1.35)); g.setLineDash([]); line(g, qc([dx * 0.15, -128], [dx * 1.05, -112], [dx * 1.5, -66]), 2, mulc(c, 0.62)); } });
    inkRing(g, dome, 9, 0.3, Math.PI * 0.5, FC); ell(g, 0, -131, 9, 6, mulc(c, 0.85), 4);
    const vis = [...qc([-70, -70], [0, -82], [78, -70]), ...qc([78, -70], [10, -40], [-70, -70])];
    softShade(g, vis, 0, -64, 70, mulc(c, 0.9), mulc(c, 0.65)); g.setLineDash([6, 5]); line(g, qc([-56, -66], [8, -52], [64, -66]), 2.4, mulc(c, 1.35)); g.setLineDash([]); inkRing(g, vis, 8, 0.3, Math.PI * 0.5, FC); g.restore(); },
  hair: (g, cx, cy, o) => { const c = o.hair ?? "#3a2a22"; const pts = [...qc([cx - 99, cy - 10], [cx - 112, cy - 120], [cx - 10, cy - 116]), ...qc([cx - 10, cy - 116], [cx + 108, cy - 118], [cx + 99, cy - 20]), ...qc([cx + 99, cy - 20], [cx + 70, cy - 64], [cx + 20, cy - 66]), ...qc([cx + 20, cy - 66], [cx - 40, cy - 48], [cx - 58, cy - 74]), ...qc([cx - 58, cy - 74], [cx - 80, cy - 40], [cx - 99, cy - 10])]; softShade(g, pts, cx, cy - 70, 100, c, mulc(c, 0.7)); P(g, pts); fillLine(g, null); line(g, qc([cx - 30, cy - 100], [cx + 20, cy - 108], [cx + 60, cy - 90]), 4, mulc(c, 1.5)); },
  fedora: (g, cx, cy, o) => { const c = o.hatCol ?? "#3e3943", b = o.band ?? "#7c2630"; g.save(); g.translate(cx, cy - 18); g.rotate(-6 * D2R); const cr = [[-92, -48], ...qc([-92, -48], [-96, -150], [-60, -150]), ...qc([-60, -150], [0, -134], [60, -150]), ...qc([60, -150], [96, -150], [92, -48])]; softShade(g, cr, 0, -100, 100, c, mulc(c, 0.7)); clip(g, cr, () => { g.fillStyle = b; g.fillRect(-120, -82, 240, 30); line(g, [[-120, -82], [120, -82]], 2.5); }); P(g, cr); fillLine(g, null); line(g, qc([-40, -136], [0, -124], [40, -136]), 3, mulc(c, 0.6)); const br = [...qc([-150, -44], [0, -70], [150, -50]), ...qc([150, -50], [0, -14], [-150, -44])]; softShade(g, br, 0, -40, 150, mulc(c, 1.05), mulc(c, 0.72)); P(g, br); fillLine(g, null); g.restore(); },
  hardhat: (g, cx, cy, o) => { const c = o.hatCol ?? "#f5c02e"; const d = [[cx - 102, cy - 30], ...qc([cx - 102, cy - 30], [cx - 104, cy - 140], [cx, cy - 138]), ...qc([cx, cy - 138], [cx + 104, cy - 140], [cx + 102, cy - 30])]; softShade(g, d, cx, cy - 90, 100, c, mulc(c, [0.8, 0.7, 0.55])); clip(g, d, () => { g.fillStyle = mulc(c, [1.04, 1.02, 0.86]); g.fillRect(cx - 14, cy - 150, 28, 130); }); P(g, d); fillLine(g, null); P(g, [[cx - 122, cy - 32], [cx + 122, cy - 32], [cx + 116, cy - 16], [cx - 116, cy - 16]]); fillLine(g, mulc(c, 0.9)); },
  straw: (g, cx, cy, o) => { const c = "#e9c86f"; const br = sup(cx, cy - 40, 172, 30, 2, 2); softShade(g, br, cx, cy - 40, 170, c, mulc(c, [0.8, 0.72, 0.6])); clip(g, br, () => { for (let i = -10; i <= 10; i++) line(g, [[cx + i * 18, cy - 70], [cx + i * 22, cy - 10]], 1.6, "#c99b42"); }); P(g, br); fillLine(g, null); const cr = [[cx - 82, cy - 46], ...qc([cx - 82, cy - 46], [cx - 84, cy - 132], [cx, cy - 130]), ...qc([cx, cy - 130], [cx + 84, cy - 132], [cx + 82, cy - 46])]; softShade(g, cr, cx, cy - 90, 90, c, mulc(c, [0.8, 0.72, 0.6])); clip(g, cr, () => { g.fillStyle = "#c0392b"; g.fillRect(cx - 100, cy - 78, 200, 22); }); P(g, cr); fillLine(g, null); },
  pilot: (g, cx, cy, o) => { const c = "#28324f"; const top = [[cx - 92, cy - 40], [cx - 118, cy - 112], ...qc([cx - 118, cy - 112], [cx, cy - 140], [cx + 118, cy - 112]), [cx + 92, cy - 40]]; softShade(g, top, cx, cy - 90, 110, c, mulc(c, 0.7)); P(g, top); fillLine(g, null); P(g, [[cx - 94, cy - 64], [cx + 94, cy - 64], [cx + 92, cy - 40], [cx - 92, cy - 40]]); fillLine(g, "#1a2238"); line(g, [[cx - 90, cy - 58], [cx + 90, cy - 58]], 3.5, "#e5c158"); P(g, [...qc([cx - 80, cy - 42], [cx, cy - 52], [cx + 80, cy - 42]), ...qc([cx + 80, cy - 42], [cx, cy - 14], [cx - 80, cy - 42])]); fillLine(g, "#14182a"); ell(g, cx, cy - 92, 10, 10, "#e5c158", 3); for (const s of [-1, 1]) { P(g, [[cx + s * 8, cy - 96], [cx + s * 40, cy - 104], [cx + s * 34, cy - 88], [cx + s * 8, cy - 86]]); fillLine(g, "#e5c158", 2.5); } },
  beanie: (g, cx, cy, o) => { const c = o.hatCol ?? "#c0392b"; const d = [[cx - 101, cy - 34], ...qc([cx - 101, cy - 34], [cx - 104, cy - 150], [cx, cy - 146]), ...qc([cx, cy - 146], [cx + 104, cy - 150], [cx + 101, cy - 34])]; softShade(g, d, cx, cy - 90, 100, c, mulc(c, 0.7)); clip(g, d, () => { for (let i = -6; i <= 6; i++) line(g, [[cx + i * 16, cy - 40], [cx + i * 13, cy - 150]], 2, mulc(c, 0.8)); }); P(g, d); fillLine(g, null); P(g, sup(cx, cy - 40, 106, 20, 2.2, 2.2)); fillLine(g, mulc(c, 0.88)); ell(g, cx, cy - 152, 18, 16, mulc(c, 1.15)); },
  tophat: (g, cx, cy, o) => { const c = "#24222a"; P(g, [[cx - 68, cy - 70], [cx - 74, cy - 230], [cx + 74, cy - 230], [cx + 68, cy - 70]]); fillLine(g, c); g.fillStyle = "#7c2630"; g.fillRect(cx - 69, cy - 104, 138, 26); line(g, [[cx - 69, cy - 104], [cx + 69, cy - 104]], 2.5); line(g, [[cx - 69, cy - 78], [cx + 69, cy - 78]], 2.5); P(g, sup(cx, cy - 70, 112, 16, 2, 2)); fillLine(g, c); line(g, [[cx - 50, cy - 210], [cx - 46, cy - 120]], 5, "#4a4752"); },
  laurel: (g, cx, cy) => { for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = (205 + i * 20) * D2R, x = cx + s * -Math.cos(a) * 98, y = cy - 20 + Math.sin(a) * 92; ell(g, x, y, 15, 7, i % 2 ? "#79a53e" : "#5f8a30", 2.6, s * (0.7 + i * 0.3)); } },
  bald: (g, cx, cy, o) => { for (const s of [-1, 1]) ell(g, cx + s * 94, cy - 6, 20, 30, o.hair ?? "#f2f0ea", 3.5); },
  bun: (g, cx, cy, o) => { HATS.hair(g, cx, cy, o); },
  long: (g, cx, cy, o) => { HATS.hair(g, cx, cy, o); },
  pigtails: (g, cx, cy, o) => { HATS.hair(g, cx, cy, o); },
  curly: (g, cx, cy, o) => { const c = o.hair ?? "#1e1714"; for (let i = 0; i < 9; i++) { const a = (195 + i * 19) * D2R; ell(g, cx + Math.cos(a) * 92, cy - 30 + Math.sin(a) * 86, 30, 28, i % 2 ? c : mulc(c, 1.2), 3.5); } },
  spiky: (g, cx, cy, o) => { const c = o.hair ?? "#f2f0ea", pts = []; for (let i = 0; i <= 12; i++) { const a = (188 + i * 164 / 12) * D2R, r = i % 2 ? 100 : 140; pts.push([cx + Math.cos(a) * r, cy - 22 + Math.sin(a) * r * 0.95]); } softShade(g, pts, cx, cy - 80, 120, c, mulc(c, 0.8)); P(g, pts); fillLine(g, null); },
};
const HAIR_BEHIND = {
  bun: (g, cx, cy, o) => ell(g, cx + 10, cy - 116, 40, 34, o.hair ?? "#2b211c"),
  long: (g, cx, cy, o) => { const c = o.hair ?? "#6b4226", pts = sup(cx, cy + 40, 110, 128, 2.2, 3); softShade(g, pts, cx, cy, 130, c, mulc(c, 0.7)); P(g, pts); fillLine(g, null); },
  pigtails: (g, cx, cy, o) => { for (const s of [-1, 1]) { ell(g, cx + s * 118, cy + 6, 30, 46, o.hair ?? "#5a3b2a", LW, s * -0.4); ell(g, cx + s * 96, cy - 30, 9, 9, "#e2453c", 3); } },
  curly: (g, cx, cy, o) => { const c = o.hair ?? "#1e1714"; for (let i = 0; i < 12; i++) { const a = (150 + i * 22) * D2R; ell(g, cx + Math.cos(a) * 108, cy - 10 + Math.sin(a) * 100, 36, 34, c, 3.5); } },
};

// ---------- clothes painted on the pill body ----------
const OUTFIT = {
  overalls: (g, b, o) => { const sl = o.top ?? "#f2b733"; for (const sd of [-1, 1]) { P(g, sup(b.cx + sd * (b.w / 2 - 6), b.y0 + 44, 26, 40, 2, 2)); fillLine(g, mulc(sl, 0.92), 3); }
    OUTFIT._overalls(g, b, o);
    g.setLineDash([7, 6]); line(g, [[b.cx - 30, b.y0 + 72], [b.cx + 30, b.y0 + 72], [b.cx + 30, b.y0 + 116], [b.cx - 30, b.y0 + 116], [b.cx - 30, b.y0 + 72]], 2.2, "#f2c14e"); line(g, [[b.x0 - 10, b.y0 + 124], [b.x1 + 10, b.y0 + 128]], 2.2, "#f2c14e"); g.setLineDash([]);
    for (let i = 0; i < 3; i++) line(g, qc([b.cx - 40 + i * 30, b.y1 - 70], [b.cx - 36 + i * 30, b.y1 - 40], [b.cx - 42 + i * 30, b.y1 - 12]), 2.2, mulc(o.pants ?? "#5d86b8", 0.75)); },
  _overalls: (g, b, o) => { g.fillStyle = o.top ?? "#f2b733"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); const den = o.pants ?? "#5d86b8"; P(g, [[b.cx - 46, b.y0 + 62], [b.cx + 46, b.y0 + 62], [b.cx + 50, b.y0 + 116], [b.x1 + 20, b.y0 + 120], [b.x1 + 20, b.y1 + 20], [b.x0 - 20, b.y1 + 20], [b.x0 - 20, b.y0 + 120], [b.cx - 50, b.y0 + 116]]); fillLine(g, den, 3); for (const s of [-1, 1]) { line(g, [[b.cx + s * 40, b.y0 + 64], [b.cx + s * 52, b.y0 - 5]], 14, LINE); line(g, [[b.cx + s * 40, b.y0 + 64], [b.cx + s * 52, b.y0 - 5]], 9, den); ell(g, b.cx + s * 38, b.y0 + 70, 6, 6, "#e5c158", 2.5); } P(g, [[b.cx - 26, b.y0 + 80], [b.cx + 26, b.y0 + 80], [b.cx + 26, b.y0 + 112], [b.cx - 26, b.y0 + 112]]); fillLine(g, mulc(den, 0.92), 2.5); g.setLineDash([5, 5]); line(g, [[b.cx - 22, b.y0 + 84], [b.cx + 22, b.y0 + 84]], 1.6, "#e5c158"); g.setLineDash([]); if (o.patch) { P(g, [[b.cx - 12, b.y0 + 88], [b.cx + 12, b.y0 + 88], [b.cx + 12, b.y0 + 108], [b.cx - 12, b.y0 + 108]]); fillLine(g, o.patch, 2); } },
  suit: (g, b, o) => { const c = o.top ?? "#2b2f3d"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); P(g, [[b.cx - 30, b.y0 - 10], [b.cx + 30, b.y0 - 10], [b.cx, b.y0 + 96]]); fillLine(g, o.shirt ?? "#f6f3ee", 3); if (o.tie) { P(g, [[b.cx - 7, b.y0 + 8], [b.cx + 7, b.y0 + 8], [b.cx + 12, b.y0 + 74], [b.cx, b.y0 + 90], [b.cx - 12, b.y0 + 74]]); fillLine(g, o.tie, 3); } for (const s of [-1, 1]) { P(g, [[b.cx + s * 30, b.y0 - 10], [b.cx + s * 60, b.y0 + 4], [b.cx + s * 38, b.y0 + 44], [b.cx + s * 6, b.y0 + 110]]); fillLine(g, mulc(c, 1.15), 3); } if (o.trim) for (const s of [-1, 1]) line(g, [[b.cx + s * 31, b.y0 - 6], [b.cx + s * 5, b.y0 + 108]], 3, o.trim); ell(g, b.cx, b.y0 + 132, 4.5, 4.5, LINE, 0); ell(g, b.cx, b.y0 + 168, 4.5, 4.5, LINE, 0); },
  trench: (g, b, o) => { OUTFIT.suit(g, b, { ...o, top: o.top ?? "#c09257" }); g.fillStyle = mulc(o.top ?? "#c09257", 0.75); g.fillRect(b.x0 - 20, b.y0 + 150, b.w + 40, 16); line(g, [[b.x0 - 20, b.y0 + 150], [b.x1 + 20, b.y0 + 150]], 2.5); line(g, [[b.x0 - 20, b.y0 + 166], [b.x1 + 20, b.y0 + 166]], 2.5); for (const s of [-1, 1]) for (const k of [118, 186]) ell(g, b.cx + s * 26, b.y0 + k, 5, 5, "#4a3222", 2); },
  lab: (g, b, o) => { OUTFIT.suit(g, b, { ...o, top: "#f4f6f8", shirt: o.shirt ?? "#8dbbe4" }); P(g, [[b.cx + 22, b.y0 + 96], [b.cx + 52, b.y0 + 96], [b.cx + 52, b.y0 + 120], [b.cx + 22, b.y0 + 120]]); fillLine(g, "#e9edf1", 2.5); line(g, [[b.cx + 30, b.y0 + 86], [b.cx + 30, b.y0 + 104]], 4, "#3d6fb5"); line(g, [[b.cx + 41, b.y0 + 84], [b.cx + 41, b.y0 + 104]], 4, "#c0392b"); },
  toga: (g, b, o) => { g.fillStyle = "#f3eee2"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); P(g, [[b.x0 - 20, b.y0 + 4], [b.x0 + 10, b.y0 - 20], [b.x1 + 20, b.y1 - 40], [b.x1 + 20, b.y1 + 10]]); fillLine(g, o.sash ?? "#6b3c8f", 3); for (let i = 0; i < 3; i++) line(g, qc([b.x0, b.y0 + 70 + i * 40], [b.cx - 10, b.y0 + 84 + i * 40], [b.cx + 30, b.y0 + 110 + i * 40]), 2.2, "#cfc6b2"); },
  hoodie: (g, b, o) => { const c = o.top ?? "#3f8f6f"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); P(g, sup(b.cx, b.y0 + 4, 52, 20, 2, 2)); fillLine(g, mulc(c, 0.86), 3); for (const s of [-1, 1]) line(g, [[b.cx + s * 12, b.y0 + 18], [b.cx + s * 14, b.y0 + 62]], 3, "#f4f1ea"); P(g, [[b.cx - 44, b.y0 + 140], [b.cx + 44, b.y0 + 140], [b.cx + 52, b.y0 + 186], [b.cx - 52, b.y0 + 186]]); fillLine(g, mulc(c, 0.92), 3); if (o.print) ell(g, b.cx, b.y0 + 96, 20, 20, o.print, 3); },
  vest: (g, b, o) => { g.fillStyle = o.top ?? "#5c6b7a"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); for (const s of [-1, 1]) { P(g, [[b.cx + s * 12, b.y0 - 20], [b.cx + s * 90, b.y0 - 20], [b.cx + s * 90, b.y1 + 20], [b.cx + s * 10, b.y1 + 20]]); fillLine(g, "#ff8a1f", 3); } for (const y of [b.y0 + 100, b.y0 + 140]) { g.fillStyle = "#eef3f5"; g.fillRect(b.x0 - 20, y, b.w + 40, 12); line(g, [[b.x0 - 20, y], [b.x1 + 20, y]], 2); line(g, [[b.x0 - 20, y + 12], [b.x1 + 20, y + 12]], 2); } },
  pilot: (g, b, o) => { OUTFIT.suit(g, b, { ...o, top: "#28324f", tie: "#1a2238", trim: "#e5c158" }); for (const s of [-1, 1]) { P(g, [[b.cx + s * 40, b.y0 - 2], [b.cx + s * 74, b.y0 + 4], [b.cx + s * 72, b.y0 + 16], [b.cx + s * 40, b.y0 + 12]]); fillLine(g, "#e5c158", 2.5); } },
  school: (g, b, o) => { g.fillStyle = o.top ?? "#ffffff"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 4], [b.cx + s * 34, b.y0 - 6], [b.cx + s * 24, b.y0 + 22]]); fillLine(g, "#ffffff", 2.5); } if (o.tie) { P(g, [[b.cx - 7, b.y0 + 8], [b.cx + 7, b.y0 + 8], [b.cx + 11, b.y0 + 70], [b.cx, b.y0 + 84], [b.cx - 11, b.y0 + 70]]); fillLine(g, o.tie, 3); } g.fillStyle = o.pants ?? "#3b5b9a"; g.fillRect(b.x0 - 20, b.y1 - 46, b.w + 40, 80); line(g, [[b.x0 - 20, b.y1 - 46], [b.x1 + 20, b.y1 - 46]], 3); if (o.backpack) for (const s of [-1, 1]) line(g, [[b.cx + s * 50, b.y0 - 10], [b.cx + s * 56, b.y1 - 50]], 12, o.backpack); },
  tee: (g, b, o) => { g.fillStyle = o.top ?? "#4f7fb8"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); line(g, qc([b.cx - 26, b.y0 - 4], [b.cx, b.y0 + 20], [b.cx + 26, b.y0 - 4]), 3); g.fillStyle = o.pants ?? "#3b3f52"; g.fillRect(b.x0 - 20, b.y1 - 46, b.w + 40, 80); line(g, [[b.x0 - 20, b.y1 - 46], [b.x1 + 20, b.y1 - 46]], 3); },
};

// ---------- props (thin outline style) ----------
const PROPS = {
  pipe: (g, x, y) => { line(g, qc([x, y], [x + 22, y + 14], [x + 40, y + 14]), 9); line(g, qc([x, y], [x + 22, y + 14], [x + 40, y + 14]), 5, "#3a271c"); P(g, [[x + 34, y - 10], [x + 60, y - 10], [x + 57, y + 20], [x + 46, y + 26], [x + 37, y + 20]]); fillLine(g, "#6a3f22", 3.5); ell(g, x + 47, y - 10, 13, 4, "#ff8a3d", 3); },
  clipboard: (g, x, y) => { P(g, [[x - 28, y - 40], [x + 28, y - 40], [x + 28, y + 34], [x - 28, y + 34]]); fillLine(g, "#b07a45", 3.5); P(g, [[x - 21, y - 30], [x + 21, y - 30], [x + 21, y + 27], [x - 21, y + 27]]); fillLine(g, "#fff", 2); for (let i = 0; i < 4; i++) line(g, [[x - 14, y - 18 + i * 11], [x + 14, y - 18 + i * 11]], 2, "#8a8a9a"); },
  flask: (g, x, y) => { const f = [[x - 7, y - 40], [x + 7, y - 40], [x + 7, y - 18], [x + 26, y + 18], [x - 26, y + 18], [x - 7, y - 18]]; P(g, f); fillLine(g, "#e9f6ff", 0); clip(g, f, () => { g.fillStyle = "#55e08a"; g.fillRect(x - 30, y - 2, 60, 24); }); P(g, f); fillLine(g, null, 3.5); ell(g, x + 6, y - 54, 6, 6, "#9cf0b8", 2.5); ell(g, x - 4, y - 70, 4, 4, "#9cf0b8", 2.5); },
  pitchfork: (g, x, y) => { line(g, [[x, y + 150], [x, y - 140]], 9); line(g, [[x, y + 150], [x, y - 140]], 5, "#a8743f"); line(g, [[x - 22, y - 140], [x + 22, y - 140]], 6); for (const dx of [-22, 0, 22]) line(g, [[x + dx, y - 140], [x + dx, y - 186]], 4.5); },
  wrench: (g, x, y) => { line(g, [[x, y], [x + 10, y - 60]], 13); line(g, [[x, y], [x + 10, y - 60]], 8, "#b6bec7"); ell(g, x + 12, y - 70, 17, 17, "#b6bec7", 3.5); ell(g, x + 12, y - 82, 7, 9, "#7a4a12", 0); },
  briefcase: (g, x, y) => { P(g, [[x - 36, y + 8], [x + 36, y + 8], [x + 36, y + 56], [x - 36, y + 56]]); fillLine(g, "#5a3524", 3.5); line(g, qc([x - 12, y + 8], [x, y - 10], [x + 12, y + 8]), 4); P(g, [[x - 5, y + 20], [x + 5, y + 20], [x + 5, y + 30], [x - 5, y + 30]]); fillLine(g, "#e5c158", 2); },
  scroll: (g, x, y) => { P(g, sup(x, y, 11, 36, 4, 4)); fillLine(g, "#f2e2b8", 3); for (const s of [-1, 1]) ell(g, x, y + s * 36, 15, 6, "#d9c08a", 3); },
  phone: (g, x, y) => { P(g, sup(x, y, 12, 22, 4, 4)); fillLine(g, "#22232b", 3); P(g, sup(x, y - 1, 9, 17, 4, 4)); fillLine(g, "#7cc4ff", 0); },
  book: (g, x, y) => { P(g, [[x - 32, y - 22], [x, y - 16], [x + 32, y - 22], [x + 32, y + 22], [x, y + 28], [x - 32, y + 22]]); fillLine(g, "#fff", 3); line(g, [[x, y - 16], [x, y + 28]], 2.5); },
  magnifier: (g, x, y) => { line(g, [[x, y], [x + 20, y - 24]], 10); line(g, [[x, y], [x + 20, y - 24]], 6, "#5a3524"); ell(g, x + 34, y - 44, 22, 22, "rgba(200,235,255,0.6)", 4.5); },
  coffee: (g, x, y) => { P(g, [[x - 14, y - 20], [x + 14, y - 20], [x + 11, y + 20], [x - 11, y + 20]]); fillLine(g, "#fff", 3); g.fillStyle = "#b0784a"; g.fillRect(x - 12, y - 6, 24, 10); P(g, [[x - 17, y - 27], [x + 17, y - 27], [x + 17, y - 19], [x - 17, y - 19]]); fillLine(g, "#5a3524", 2.5); },
  coin: (g, x, y) => { ell(g, x, y, 22, 22, "#f2c14e", 3.5); ell(g, x, y, 15, 15, null, 2); },
};

// ---------- the character ----------
// o: { kid, top, pants, shoes, outfit, tie, shirt, trim, hat, hatCol, band, hair, hairStyle, glasses, beard, moustache, goatee, backpack, sash, print, patch, laurel }
// opts: { pose: "stand"|"sit", expr, look, L, R, propL, propR, lean, headTilt, flip }
const rickBody = (g, o, opts = {}) => {
  const { pose = "stand", expr = "neutral", look = 0, L = "hang", R = "hang", propL = null, propR = null, headTilt = 0, weight = 1 } = opts;
  const kid = !!o.kid, BW = kid ? 62 : 66, BH = kid ? 170 : 225, LL = kid ? 175 : 255;
  const bodyBot = pose === "sit" ? 0 : -LL, bodyTop = bodyBot - BH;
  const hcy = bodyTop - 92 + 30, hcx = 0;
  const legCol = LIMB, limb = 24 * weight;
  const b = { cx: 0, x0: -BW, x1: BW, y0: bodyTop, y1: bodyBot, w: 2 * BW, h: BH };
  // legs
  if (pose === "sit") {
    for (const s of [-1, 1]) { const hx = s * 22, kx = s * 30, ky = bodyBot + 8, fy = bodyBot + LL * 0.66; limbStroke(g, qc([hx, bodyBot - 10], [kx + s * 2, ky - 4], [kx, ky + 6], 6), limb, limb, legCol); limbStroke(g, qc([kx, ky + 6], [kx + s * 4, (ky + fy) / 2], [kx + s * 2, fy], 10), limb, limb * 0.92, legCol); ell(g, kx + s * 12, fy + 2, 24 * weight, 12 * weight, o.shoes ?? FC, 0); }
  } else {
    const dir = opts.dir ?? 1;
    for (const s of [-1, 1]) {
      let hx = s * 24, fx, fy, kx, ky;
      if (opts.run != null) { // corrida: passada longa, joelho dobra na volta, pé sai do chão
        const ph = 2 * Math.PI * (opts.run + (s > 0 ? 0.5 : 0)), sw = Math.sin(ph), lift = Math.max(0, Math.cos(ph));
        fx = hx + dir * sw * 78; fy = -6 - lift * 70 - (opts.air ?? 0); kx = hx + dir * (sw * 40 + lift * 46); ky = bodyBot + LL * 0.5 - lift * 46;
      } else if (opts.legs && opts.legs[s < 0 ? 0 : 1]) { const q = opts.legs[s < 0 ? 0 : 1]; fx = hx + q[0]; fy = q[1]; kx = hx + (q[2] ?? q[0] * 0.5); ky = bodyBot + LL * 0.5 + (q[3] ?? 0); }
      else { const ph = opts.walk == null ? 0 : Math.sin(2 * Math.PI * (opts.walk + (s > 0 ? 0.5 : 0))), up = Math.max(0, ph) * 34, sw = ph * 22 * dir;
        fx = hx + s * 2 + sw; fy = -6 - up; kx = hx + s * 4 + sw * 0.5 + up * 0.6 * dir; ky = bodyBot + LL * 0.5 - up * 0.3; }
      limbStroke(g, qc([hx, bodyBot - 10], [kx, ky], [fx, fy], 12), limb, limb * 0.92, legCol);
      P(g, sup(fx + (opts.run != null ? dir : s) * 13, fy + 1, 25 * weight, 12.5 * weight, 2.4, 2)); fillLine(g, o.shoes ?? "#2b1f1c", 3, FC);
      line(g, [[fx + (opts.run != null ? dir : s) * 13 - 18, fy + 6], [fx + (opts.run != null ? dir : s) * 13 + 18, fy + 6]], 3, o.sole ?? "#f2efe8");
    }
  }
  // backpack / long hair behind
  if (o.backpack) { P(g, sup(0, bodyTop + BH * 0.42, BW + 20, BH * 0.4, 3, 3)); fillLine(g, o.backpack, LW); }
  // arms (behind-the-body ones first)
  const sh = (s) => [s * (BW - 8), bodyTop + 52];
  const ARM = {
    hang: (s) => [sh(s), [s * (BW + 16), bodyTop + 120], [s * (BW + 12), bodyTop + 190]],
    hip: (s) => [sh(s), [s * (BW + 50), bodyTop + 110], [s * (BW - 2), bodyTop + 150]],
    wave: (s) => [sh(s), [s * (BW + 52), bodyTop + 20], [s * (BW + 62), bodyTop - 70]],
    up: (s) => [sh(s), [s * (BW + 40), bodyTop - 20], [s * (BW + 34), bodyTop - 110]],
    point: (s) => [sh(s), [s * (BW + 60), bodyTop + 50], [s * (BW + 120), bodyTop + 34]],
    hold: (s) => [sh(s), [s * (BW + 26), bodyTop + 130], [s * (BW - 30), bodyTop + 118]],
    holdUp: (s) => [sh(s), [s * (BW + 40), bodyTop + 120], [s * (BW + 34), bodyTop + 50]],
    staff: (s) => [sh(s), [s * (BW + 30), bodyTop + 120], [s * (BW + 34), bodyTop + 96]],
    chin: (s) => [sh(s), [s * (BW + 20), bodyTop + 110], [s * 20, hcy + 92]],
    mouth: (s) => [sh(s), [s * (BW + 34), bodyTop + 90], [s * 44, hcy + 56]],
    cross: (s) => [sh(s), [s * (BW + 10), bodyTop + 110], [-s * 26, bodyTop + 96]],
    thumb: (s) => [sh(s), [s * (BW + 44), bodyTop + 80], [s * (BW + 70), bodyTop + 34]],
  };
  const front = new Set(["hold", "chin", "mouth", "cross", "hug", "chest"]);
  const armPts = (s, pose) => { if (pose && typeof pose === 'object' && pose.sa != null) { const a = sh(s), r1 = 92, r2 = 86, A = pose.sa * D2R, E = (pose.sa + (pose.ea ?? 0)) * D2R;
      const k = [a[0] + s * Math.sin(A) * r1, a[1] + Math.cos(A) * r1], h = [k[0] + s * Math.sin(E) * r2, k[1] + Math.cos(E) * r2]; return [a, [k[0] * 1.08 - a[0] * 0.08 + (h[0] - a[0]) * 0.0, k[1] * 1.08 - a[1] * 0.08], h]; }
    if (pose && typeof pose === 'object') { const A = (ARM[pose.a] ?? ARM.hang)(s), B = (ARM[pose.b] ?? ARM.hang)(s), t = pose.t; return A.map((p, i) => [p[0] + (B[i][0] - p[0]) * t, p[1] + (B[i][1] - p[1]) * t]); } return (ARM[pose] ?? ARM.hang)(s); };
  const isFront = (p) => (p && typeof p === 'object' && p.front) || front.has(pname(p));
  const pname = (p) => (p && typeof p === 'object' ? (p.sa != null ? (p.name ?? 'free') : (p.t < 0.5 ? p.a : p.b)) : p);
  const drawArm = (s, pose0, prop) => {
    const [a, k, h] = armPts(s, pose0), pose = pname(pose0);
    limbStroke(g, qc(a, k, h, 10), limb, limb * 0.9);
    if (prop && PROPS[prop] && prop !== "pipe") PROPS[prop](g, h[0], h[1]);
    ell(g, h[0], h[1], 16 * weight, 16 * weight, LIMB, 3.5);
    if (pose === 'fist') ell(g, h[0], h[1], 16 * weight, 15 * weight, LIMB, 4);
    if (pose === 'open') for (let i = -1; i <= 1; i++) line(g, [[h[0], h[1]], [h[0] + s * 10 + i * 8, h[1] - 18 + Math.abs(i) * 4]], 6, LIMB);
    if (pose === "point") line(g, [[h[0], h[1]], [h[0] + s * 22, h[1] - 3]], 7, FC);
    if (pose === "thumb") line(g, [[h[0], h[1]], [h[0] + s * 4, h[1] - 22]], 7, FC);
  };
  [[-1, L, propL], [1, R, propR]].forEach(([s, p, pr]) => { if (!isFront(p)) drawArm(s, p, pr); });
  // body pill
  const bcy = (bodyTop + bodyBot) / 2, pill = sup(0, bcy, BW, BH / 2, 2.2, 2.5).map(([x, y]) => [x * (1 + 0.13 * (y - bcy) / (BH / 2)), y]);
  g.save(); P(g, pill); g.clip(); (OUTFIT[o.outfit ?? "tee"])(g, b, o);
  const shg = g.createLinearGradient(-BW, 0, BW, 0); shg.addColorStop(0, "rgba(255,255,255,0.10)"); shg.addColorStop(0.55, "rgba(0,0,0,0)"); shg.addColorStop(1, "rgba(30,15,40,0.22)"); g.fillStyle = shg; g.fillRect(-BW - 10, bodyTop - 10, 2 * BW + 20, BH + 20);
  g.restore();
  inkRing(g, pill, 11 * weight, 0.35, Math.PI * 0.5, FC);
  [[-1, L, propL], [1, R, propR]].forEach(([s, p, pr]) => { if (isFront(p)) drawArm(s, p, pr); });
  // head
  g.save(); if (headTilt) { g.translate(hcx, hcy + 90); g.rotate(headTilt * D2R); g.translate(-hcx, -(hcy + 90)); }
  if (HAIR_BEHIND[o.hairStyle] && !["hardhat", "pilot"].includes(o.hat)) HAIR_BEHIND[o.hairStyle](g, hcx, hcy, o);
  const hp = sup(hcx, hcy, 102, 95, 2.05, 2.25, 80);
  softShade(g, hp, hcx, hcy, 100, HEAD, HEAD_SH); inkRing(g, hp, 12 * weight, 0.35, Math.PI * 0.5, FC);
  if (o.beard) { const bc = o.beard, top = hcy + 62;
    const bp = [[hcx - 72, top - 18], ...qc([hcx - 72, top - 18], [hcx - 92, top + 70], [hcx - 40, top + 104]), ...qc([hcx - 40, top + 104], [hcx - 20, top + 92], [hcx, top + 118]), ...qc([hcx, top + 118], [hcx + 20, top + 92], [hcx + 40, top + 104]), ...qc([hcx + 40, top + 104], [hcx + 92, top + 70], [hcx + 72, top - 18]), ...qc([hcx + 72, top - 18], [hcx, top + 20], [hcx - 72, top - 18])];
    softShade(g, bp, hcx, top + 40, 90, bc, mulc(bc, 0.82)); inkRing(g, bp, 9 * weight, 0.3, Math.PI * 0.5, FC);
    for (const dx of [-36, -12, 12, 36]) line(g, qc([hcx + dx, top + 34], [hcx + dx * 1.15, top + 62], [hcx + dx * 0.9, top + 88]), 3, mulc(bc, 0.78)); }
  g.save(); g.translate(hcx, hcy - 8); g.scale(1.2, 1.2); g.translate(-hcx, -(hcy - 8));
  face(g, hcx, hcy, expr, look, { blink: opts.blink, talk: opts.talk, moustache: o.moustache, goatee: o.goatee, browCol: o.beard && o.hairStyle === "bald" ? "#9a958c" : LINE });
  g.restore();
  if (opts.after) opts.after(g, hcx, hcy, o);
  
  if (o.glasses === "goggles") { line(g, [[hcx - 100, hcy + 6], [hcx + 100, hcy + 6]], 9, "#3b3f52"); for (const s of [-1, 1]) ell(g, hcx + s * 30, hcy + 10, 22, 20, "rgba(190,232,255,0.55)", 5); }
  else if (o.glasses === "aviator") { for (const s of [-1, 1]) { P(g, [[hcx + s * 6, hcy - 4], [hcx + s * 54, hcy - 6], [hcx + s * 50, hcy + 20], [hcx + s * 30, hcy + 28], [hcx + s * 10, hcy + 16]]); fillLine(g, "#2a2f3a", 3.5); } line(g, [[hcx - 6, hcy - 2], [hcx + 6, hcy - 2]], 3.5); }
  else if (o.glasses === "round") { for (const s of [-1, 1]) ell(g, hcx + s * 30, hcy + 10, 20, 18, "rgba(255,255,255,0.25)", 4); line(g, [[hcx - 10, hcy + 8], [hcx + 10, hcy + 8]], 4); }
  const hk = o.hat ?? o.hairStyle ?? (o.hair ? "hair" : null);
  const FIT = { cap: [14, 1], fedora: [30, 0.9], hardhat: [28, 0.84], straw: [30, 0.95], pilot: [16, 0.86], beanie: [26, 0.84], tophat: [24, 0.95], hair: [10, 1], bun: [10, 1], long: [10, 1], pigtails: [10, 1], spiky: [6, 1], curly: [10, 1] };
  if (hk && HATS[hk]) { const [dy, sx] = FIT[hk] ?? [0, 1]; g.save(); g.translate(hcx, hcy - dy); g.scale(sx, 1); HATS[hk](g, 0, 0, o); g.restore(); }
  if (o.laurel) HATS.laurel(g, hcx, hcy, o);
  if (propL === "pipe" || propR === "pipe") PROPS.pipe(g, hcx + 30, hcy + 30);
  g.restore();
};
export const SIT_LIFT = (kid) => 0; // in pose "sit" the origin is the seat (bottom of the body)

// squash & stretch around the feet; everything else lives in rickBody
export const rick = (g, o, opts = {}) => { const q = opts.squash || 0; if (!q) return rickBody(g, o, opts); g.save(); g.scale(1 + q, 1 - q); rickBody(g, o, opts); g.restore(); };


// ---------- story additions, same locked look (thick FC ink, soft shade, painted detail) ----------
OUTFIT.dress = (g, b, o) => {
  const c = o.top ?? "#8a4f7d"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  // white collar, buttons, belt, skirt pleats
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 6], [b.cx + s * 40, b.y0 - 6], [b.cx + s * 30, b.y0 + 26]]); fillLine(g, "#f6f1e6", 3); }
  for (const k of [50, 80]) ell(g, b.cx, b.y0 + k, 5, 5, "#f6f1e6", 2.5);
  g.fillStyle = mulc(c, 0.7); g.fillRect(b.x0 - 20, b.y0 + 108, b.w + 40, 14); line(g, [[b.x0 - 20, b.y0 + 108], [b.x1 + 20, b.y0 + 108]], 2.5); line(g, [[b.x0 - 20, b.y0 + 122], [b.x1 + 20, b.y0 + 122]], 2.5);
  for (let i = -2; i <= 2; i++) line(g, [[b.cx + i * 22, b.y0 + 130], [b.cx + i * 30, b.y1 + 10]], 2.2, mulc(c, 0.72));
};
HATS.flatcap = (g, cx, cy, o) => { const c = o.hatCol ?? "#6b5a48"; g.save(); g.translate(cx, cy - 12); g.rotate(-5 * D2R);
  const top = [[-84, -62], ...qc([-84, -62], [-92, -128], [10, -126]), ...qc([10, -126], [104, -120], [96, -62]), ...qc([96, -62], [10, -74], [-84, -62])];
  softShade(g, top, 0, -100, 95, c, mulc(c, 0.7)); clip(g, top, () => { for (let i = -5; i <= 5; i++) line(g, [[i * 18, -130], [i * 20, -60]], 1.6, mulc(c, 0.8)); });
  inkRing(g, top, 9, 0.3, Math.PI * 0.5, FC); ell(g, 6, -124, 8, 5, mulc(c, 0.85), 3.5);
  const vis = [...qc([-66, -66], [10, -78], [86, -66]), ...qc([86, -66], [20, -46], [-66, -66])]; softShade(g, vis, 0, -60, 70, mulc(c, 0.9), mulc(c, 0.62)); inkRing(g, vis, 8, 0.3, Math.PI * 0.5, FC); g.restore(); };
HATS.bowler = (g, cx, cy, o) => { const c = o.hatCol ?? "#2a2428"; g.save(); g.translate(cx, cy - 14); g.rotate(-4 * D2R);
  const dome = [[-74, -70], ...qc([-74, -70], [-80, -170], [0, -168]), ...qc([0, -168], [80, -170], [74, -70])];
  softShade(g, dome, 0, -120, 85, c, mulc(c, 0.6)); clip(g, dome, () => { g.fillStyle = "#4a2a2e"; g.fillRect(-90, -96, 180, 22); line(g, [[-30, -150], [-20, -110]], 6, mulc(c, 1.8)); }); inkRing(g, dome, 9, 0.3, Math.PI * 0.5, FC);
  const br = sup(0, -70, 112, 15, 2, 2); softShade(g, br, 0, -70, 110, mulc(c, 1.1), mulc(c, 0.7)); inkRing(g, br, 8, 0.3, Math.PI * 0.5, FC); g.restore(); };
HATS.gendarme = (g, cx, cy, o) => { const c = "#26304d"; g.save(); g.translate(cx, cy - 10);
  const top = [[-82, -62], [-90, -146], ...qc([-90, -146], [0, -158], [90, -146]), [82, -62]]; softShade(g, top, 0, -110, 95, c, mulc(c, 0.65));
  clip(g, top, () => { g.fillStyle = "#b52a32"; g.fillRect(-100, -150, 200, 16); g.fillStyle = "#e5c158"; g.fillRect(-100, -86, 200, 8); }); inkRing(g, top, 9, 0.3, Math.PI * 0.5, FC);
  ell(g, 0, -114, 11, 13, "#e5c158", 4);
  const vis = [...qc([-70, -64], [0, -72], [70, -64]), ...qc([70, -64], [0, -40], [-70, -64])]; softShade(g, vis, 0, -58, 70, "#141826", "#0b0d16"); inkRing(g, vis, 8, 0.3, Math.PI * 0.5, FC); g.restore(); };
OUTFIT.uniform = (g, b, o) => { OUTFIT.suit(g, b, { ...o, top: "#26304d", tie: "#141826", trim: "#e5c158" }); for (const k of [120, 150, 180]) ell(g, b.cx, b.y0 + k, 5, 5, "#e5c158", 2.5); P(g, [[b.cx + 30, b.y0 + 40], [b.cx + 52, b.y0 + 40], [b.cx + 52, b.y0 + 62], [b.cx + 41, b.y0 + 70], [b.cx + 30, b.y0 + 62]]); fillLine(g, "#e5c158", 2.5); };
OUTFIT.apron = (g, b, o) => { OUTFIT.tee(g, b, o); P(g, [[b.cx - 46, b.y0 + 40], [b.cx + 46, b.y0 + 40], [b.cx + 56, b.y1 + 20], [b.cx - 56, b.y1 + 20]]); fillLine(g, "#f1ece0", 3); line(g, [[b.cx - 46, b.y0 + 40], [b.cx - 40, b.y0 - 10]], 3); line(g, [[b.cx + 46, b.y0 + 40], [b.cx + 40, b.y0 - 10]], 3); P(g, [[b.cx - 22, b.y0 + 110], [b.cx + 22, b.y0 + 110], [b.cx + 22, b.y0 + 140], [b.cx - 22, b.y0 + 140]]); fillLine(g, "#e6dfd0", 2.5); };
PROPS.envelope = (g, x, y) => { P(g, [[x - 34, y - 22], [x + 34, y - 22], [x + 34, y + 22], [x - 34, y + 22]]); fillLine(g, "#efe3c4", 4, FC); line(g, [[x - 34, y - 22], [x, y + 4], [x + 34, y - 22]], 3.5, FC); ell(g, x, y + 4, 7, 7, "#b52a32", 2.5); P(g, [[x - 20, y - 30], [x + 18, y - 30], [x + 18, y - 22], [x - 20, y - 22]]); fillLine(g, "#7fae5a", 2.5, FC); };
PROPS.bill = (g, x, y) => { P(g, [[x - 26, y - 30], [x + 26, y - 30], [x + 30, y + 190], [x - 22, y + 196]]); fillLine(g, "#fbf6e8", 4, FC); for (let i = 0; i < 12; i++) line(g, [[x - 16, y - 14 + i * 16], [x + 16 + (i % 3) * 3, y - 14 + i * 16]], 3, "#8a8a9a"); g.fillStyle = "#c0392b"; g.font = "bold 30px sans-serif"; g.fillText("$$$", x - 22, y + 184); ell(g, x, y - 32, 30, 8, "#e8dfc8", 3.5); };
PROPS.cash = (g, x, y) => { for (let i = 0; i < 3; i++) { P(g, [[x - 34, y - 14 + i * 7], [x + 34, y - 18 + i * 7], [x + 36, y + 10 + i * 7], [x - 32, y + 14 + i * 7]]); fillLine(g, "#8fbf6a", 3.5, FC); } ell(g, x, y + 4, 9, 9, "#5f8a3c", 2.5); };
PROPS.cigar = (g, x, y) => { line(g, [[x, y], [x + 34, y + 6]], 11, FC); line(g, [[x, y], [x + 34, y + 6]], 6.5, "#7a4a2a"); ell(g, x + 36, y + 6, 5, 5, "#ff8a3d", 0); };

// ---------- QUARTA-FEIRA DE CINZAS — elenco da série (mesmo visual travado do kit: tinta FC grossa, sombra suave, detalhes pintados) ----------
// Este arquivo é concatenado DEPOIS de rick.js + rick_ext.js (ver build.mjs), então usa P, fillLine, ell, line, qc, sup, clip,
// softShade, inkRing, mulc, FC, LINE, D2R, OUTFIT, HATS, PROPS, FACES, EYES, RMOUTH e rick diretamente.

// ===== roupas =====
OUTFIT.entregador = (g, b, o) => { // camiseta do app "Rapidinho" + calça jeans
  OUTFIT.tee(g, b, { ...o, top: o.top ?? "#f2a81d", pants: o.pants ?? "#3f5f8f" });
  ell(g, b.cx + 26, b.y0 + 70, 22, 22, "#d2362b", 3.5);
  P(g, [[b.cx + 22, b.y0 + 54], [b.cx + 32, b.y0 + 54], [b.cx + 24, b.y0 + 70], [b.cx + 34, b.y0 + 70], [b.cx + 18, b.y0 + 90], [b.cx + 24, b.y0 + 74], [b.cx + 14, b.y0 + 74]]); fillLine(g, "#fff3c4", 2, FC);
  g.setLineDash([6, 5]); line(g, [[b.x0 - 20, b.y1 - 40], [b.x1 + 20, b.y1 - 40]], 2, "#8fb0d8"); g.setLineDash([]);
  line(g, [[b.cx - 6, b.y1 - 46], [b.cx - 6, b.y1 + 10]], 2.5, mulc("#3f5f8f", 0.7));
};
OUTFIT.bombeiro = (g, b, o) => { // jaqueta de combate vermelha com faixas refletivas amarelas e prata
  const c = o.top ?? "#c8322b"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, [[b.cx - 26, b.y0 - 10], [b.cx + 26, b.y0 - 10], [b.cx, b.y0 + 40]]); fillLine(g, "#2b2f3d", 3);
  line(g, [[b.cx, b.y0 + 40], [b.cx, b.y1]], 4, mulc(c, 0.65));
  for (const y of [b.y0 + 118, b.y0 + 176]) { g.fillStyle = "#f5d23a"; g.fillRect(b.x0 - 20, y - 11, b.w + 40, 22); g.fillStyle = "#dfe4ea"; g.fillRect(b.x0 - 20, y - 4, b.w + 40, 8); line(g, [[b.x0 - 20, y - 11], [b.x1 + 20, y - 11]], 2.5); line(g, [[b.x0 - 20, y + 11], [b.x1 + 20, y + 11]], 2.5); }
  P(g, [[b.cx + 22, b.y0 + 50], [b.cx + 54, b.y0 + 50], [b.cx + 54, b.y0 + 76], [b.cx + 22, b.y0 + 76]]); fillLine(g, mulc(c, 0.85), 2.5);
  ell(g, b.cx - 36, b.y0 + 64, 12, 13, "#e5c158", 3); // brasão
};
OUTFIT.chita = (g, b, o) => { // vestido de chita (estampa floral nordestina)
  const c = o.top ?? "#e0413a"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  const fl = [["#f5c84a", -40, 30], ["#3d8fd6", 30, 60], ["#ffffff", -20, 110], ["#f5c84a", 44, 150], ["#3d8fd6", -46, 180], ["#ffffff", 20, 205], ["#58a845", -4, 70], ["#58a845", -50, 128], ["#58a845", 50, 100]];
  for (const [col, dx, dy] of fl) { const x = b.cx + dx, y = b.y0 + dy;
    if (col === "#58a845") { P(g, [...qc([x - 12, y], [x, y - 12], [x + 12, y]), ...qc([x + 12, y], [x, y + 12], [x - 12, y])]); fillLine(g, col, 2, FC); continue; }
    for (let k = 0; k < 5; k++) { const a = k * 1.2566; ell(g, x + Math.cos(a) * 11, y + Math.sin(a) * 11, 9, 9, col, 2, 0); }
    ell(g, x, y, 6, 6, "#c0392b", 2); }
  P(g, sup(b.cx, b.y0 + 4, 44, 16, 2, 2)); fillLine(g, "#f6efe0", 3);
  g.fillStyle = "#f6efe0"; g.fillRect(b.x0 - 20, b.y1 - 26, b.w + 40, 40); line(g, [[b.x0 - 20, b.y1 - 26], [b.x1 + 20, b.y1 - 26]], 3);
};
OUTFIT.xadrez = (g, b, o) => { // camisa de flanela xadrez + jeans
  const c = o.top ?? "#b8282b"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  g.globalAlpha = 0.35; g.fillStyle = "#1b1b24"; for (let x = b.x0 - 20; x < b.x1 + 20; x += 34) g.fillRect(x, b.y0 - 20, 14, b.h + 40); for (let y = b.y0 - 10; y < b.y1; y += 34) g.fillRect(b.x0 - 20, y, b.w + 40, 14); g.globalAlpha = 1;
  for (let x = b.x0 - 13; x < b.x1 + 20; x += 34) line(g, [[x, b.y0 - 20], [x, b.y1]], 1.4, "#f1d16b");
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 6], [b.cx + s * 34, b.y0 - 8], [b.cx + s * 26, b.y0 + 30]]); fillLine(g, mulc(c, 0.8), 3); }
  for (const k of [48, 86, 124]) ell(g, b.cx, b.y0 + k, 4.5, 4.5, "#f6efe0", 2);
  g.fillStyle = o.pants ?? "#3f5f8f"; g.fillRect(b.x0 - 20, b.y1 - 46, b.w + 40, 80); line(g, [[b.x0 - 20, b.y1 - 46], [b.x1 + 20, b.y1 - 46]], 3);
  g.fillStyle = "#6b4a2a"; g.fillRect(b.x0 - 20, b.y1 - 52, b.w + 40, 12); ell(g, b.cx, b.y1 - 46, 12, 9, "#e5c158", 2.5);
};
OUTFIT.coach = (g, b, o) => { // terno roxo brilhante do golpista
  OUTFIT.suit(g, b, { ...o, top: o.top ?? "#5b2a86", shirt: "#1d1a22", tie: "#e5b53a", trim: "#e5c158" });
  for (const [x, y] of [[-40, 60], [44, 130], [-30, 180], [36, 40]]) { line(g, [[b.cx + x - 7, b.y0 + y], [b.cx + x + 7, b.y0 + y]], 2.5, "#e9d8ff"); line(g, [[b.cx + x, b.y0 + y - 7], [b.cx + x, b.y0 + y + 7]], 2.5, "#e9d8ff"); }
  P(g, [[b.cx - 56, b.y0 + 52], [b.cx - 30, b.y0 + 52], [b.cx - 34, b.y0 + 70], [b.cx - 54, b.y0 + 70]]); fillLine(g, "#e5c158", 2.5);
};
OUTFIT.abada = (g, b, o) => { // abadá de bloco + confete pintado
  OUTFIT.tee(g, b, { ...o, top: o.top ?? "#f5d23a", pants: o.pants ?? "#2f8a5a" });
  g.save(); g.fillStyle = FC; g.font = "bold 22px sans-serif"; g.textAlign = "center"; g.fillText(o.print ?? "BLOCO", b.cx, b.y0 + 88); g.font = "bold 15px sans-serif"; g.fillText(o.print2 ?? "DO ÚLTIMO DIA", b.cx, b.y0 + 110); g.restore();
  const cols = ["#e0413a", "#3d8fd6", "#58a845", "#c05bd6", "#ffffff"]; for (let i = 0; i < 18; i++) { const x = b.x0 + ((i * 53) % b.w), y = b.y0 + 20 + ((i * 37) % (b.h - 60)); ell(g, x, y, 4, 4, cols[i % 5], 0); }
  line(g, qc([b.x0 - 10, b.y0 + 30], [b.cx, b.y0 + 150], [b.x1 + 10, b.y0 + 60], 20), 3, "#e0413a");
};
OUTFIT.pirata = (g, b, o) => { // fantasia de pirata (listrada)
  g.fillStyle = "#f6efe0"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40); g.fillStyle = o.top ?? "#2b4f8f"; for (let y = b.y0; y < b.y1; y += 30) g.fillRect(b.x0 - 20, y, b.w + 40, 14);
  g.fillStyle = "#1d1a22"; g.fillRect(b.x0 - 20, b.y1 - 46, b.w + 40, 80); g.fillStyle = "#c0392b"; g.fillRect(b.x0 - 20, b.y1 - 60, b.w + 40, 16); line(g, [[b.x0 - 20, b.y1 - 60], [b.x1 + 20, b.y1 - 60]], 3);
};
OUTFIT.marinheiro = (g, b, o) => { // fantasia de marinheiro
  g.fillStyle = "#f6f3ee"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, [[b.cx - 60, b.y0 - 10], [b.cx + 60, b.y0 - 10], [b.cx + 40, b.y0 + 40], [b.cx, b.y0 + 70], [b.cx - 40, b.y0 + 40]]); fillLine(g, "#2b4f8f", 3);
  for (const s of [-1, 1]) line(g, [[b.cx + s * 46, b.y0 - 2], [b.cx + s * 28, b.y0 + 34]], 2.5, "#fff");
  P(g, [[b.cx - 12, b.y0 + 60], [b.cx + 12, b.y0 + 60], [b.cx + 20, b.y0 + 96], [b.cx, b.y0 + 84], [b.cx - 20, b.y0 + 96]]); fillLine(g, "#c0392b", 2.5);
  g.fillStyle = "#2b4f8f"; g.fillRect(b.x0 - 20, b.y1 - 46, b.w + 40, 80); line(g, [[b.x0 - 20, b.y1 - 46], [b.x1 + 20, b.y1 - 46]], 3);
};
OUTFIT.havaiana = (g, b, o) => { // camisa florida de turista
  const c = o.top ?? "#2fa7a0"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (const [dx, dy, col] of [[-40, 40, "#f5d23a"], [30, 80, "#e86e78"], [-20, 140, "#f6efe0"], [46, 170, "#f5d23a"], [0, 30, "#e86e78"]]) { for (let k = 0; k < 5; k++) { const a = k * 1.2566; ell(g, b.cx + dx + Math.cos(a) * 10, b.y0 + dy + Math.sin(a) * 10, 8, 8, col, 2); } }
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 6], [b.cx + s * 34, b.y0 - 8], [b.cx + s * 26, b.y0 + 30]]); fillLine(g, mulc(c, 0.85), 3); }
  g.fillStyle = "#d9c49a"; g.fillRect(b.x0 - 20, b.y1 - 46, b.w + 40, 80); line(g, [[b.x0 - 20, b.y1 - 46], [b.x1 + 20, b.y1 - 46]], 3);
};

// ===== cabeças / chapéus =====
HAIR_BEHIND.rabo = (g, cx, cy, o) => { const c = o.hair ?? "#6b3a22"; // rabo de cavalo saindo pela parte de trás do boné
  const pts = [...qc([cx + 70, cy - 70], [cx + 170, cy - 40], [cx + 150, cy + 90]), ...qc([cx + 150, cy + 90], [cx + 120, cy + 20], [cx + 60, cy - 20])];
  softShade(g, pts, cx + 120, cy, 80, c, mulc(c, 0.7)); P(g, pts); fillLine(g, null); ell(g, cx + 92, cy - 56, 16, 14, "#e0413a", 5); };
HATS.rabo = (g, cx, cy, o) => HATS.hair(g, cx, cy, o);
HATS.lenco = (g, cx, cy, o) => { // lenço amarrado (Vó Zefa)
  const c = o.hatCol ?? "#2f8fd0";
  const d = [[cx - 104, cy - 22], ...qc([cx - 104, cy - 22], [cx - 112, cy - 138], [cx, cy - 136]), ...qc([cx, cy - 136], [cx + 112, cy - 138], [cx + 104, cy - 22]), ...qc([cx + 104, cy - 22], [cx, cy - 60], [cx - 104, cy - 22])];
  softShade(g, d, cx, cy - 90, 100, c, mulc(c, 0.7)); clip(g, d, () => { for (let i = 0; i < 14; i++) ell(g, cx - 90 + (i * 47) % 180, cy - 120 + ((i * 29) % 90), 6, 6, "#f6efe0", 0); });
  inkRing(g, d, 9, 0.3, Math.PI * 0.5, FC);
  for (const s of [-1, 1]) { P(g, [[cx + 96, cy - 50], [cx + 136 + s * 6, cy - 70 + s * 26], [cx + 124 + s * 14, cy - 40 + s * 24]]); fillLine(g, mulc(c, 0.9), 5, FC); }
  ell(g, cx + 100, cy - 52, 13, 13, mulc(c, 0.85), 5);
  for (const s of [-1, 1]) line(g, qc([cx + s * 98, cy - 24], [cx + s * 106, cy - 6], [cx + s * 100, cy + 10]), 7, "#d8d4cc");
};
HATS.bombeiro = (g, cx, cy, o) => { HATS.hardhat(g, cx, cy, { ...o, hatCol: o.hatCol ?? "#c8322b" }); P(g, [[cx - 22, cy - 112], [cx + 22, cy - 112], [cx + 18, cy - 70], [cx - 18, cy - 70]]); fillLine(g, "#e5c158", 4, FC); ell(g, cx, cy - 92, 8, 8, "#c8322b", 2.5); };
HATS.gamer = (g, cx, cy, o) => { // cabelo + headset
  HATS.hair(g, cx, cy, o);
  line(g, qc([cx - 104, cy - 20], [cx, cy - 170], [cx + 104, cy - 20], 20), 16, FC); line(g, qc([cx - 104, cy - 20], [cx, cy - 170], [cx + 104, cy - 20], 20), 9, "#36d1c4");
  for (const s of [-1, 1]) { P(g, sup(cx + s * 104, cy - 4, 22, 34, 2.4, 2.4)); fillLine(g, "#22232b", 6, FC); ell(g, cx + s * 108, cy - 4, 10, 18, "#36d1c4", 0); }
  line(g, qc([cx - 108, cy + 24], [cx - 96, cy + 72], [cx - 54, cy + 76]), 6, FC); ell(g, cx - 50, cy + 76, 8, 7, "#22232b", 3);
};
HATS.slick = (g, cx, cy, o) => { // cabelo com gel (o coach)
  const c = o.hair ?? "#1d1714";
  const pts = [...qc([cx - 100, cy - 6], [cx - 116, cy - 130], [cx + 10, cy - 122]), ...qc([cx + 10, cy - 122], [cx + 112, cy - 118], [cx + 100, cy - 10]), ...qc([cx + 100, cy - 10], [cx + 84, cy - 70], [cx + 30, cy - 78]), ...qc([cx + 30, cy - 78], [cx - 60, cy - 84], [cx - 100, cy - 6])];
  softShade(g, pts, cx, cy - 70, 100, c, mulc(c, 0.7)); P(g, pts); fillLine(g, null);
  for (const k of [0, 1, 2]) line(g, qc([cx - 70 + k * 30, cy - 86 + k * 2], [cx - 30 + k * 30, cy - 116], [cx + 40 + k * 20, cy - 104]), 4, "#8a8aa8");
};
HATS.boneVira = (g, cx, cy, o) => { HATS.cap(g, cx, cy, o); }; // alias semântico

// ===== objetos =====
PROPS.cooler = (g, x, y0) => { // caixa térmica "AÇAÍ DO BIGODE" — carrega a amostra (ou não...); a mão segura a alça
  const y = y0 + 86;
  P(g, [[x - 50, y - 44], [x + 50, y - 44], [x + 46, y + 34], [x - 46, y + 34]]); fillLine(g, "#f6f3ee", 4, FC);
  P(g, [[x - 54, y - 56], [x + 54, y - 56], [x + 54, y - 40], [x - 54, y - 40]]); fillLine(g, "#5b2a86", 4, FC);
  line(g, qc([x - 30, y - 56], [x, y - 84], [x + 30, y - 56]), 7, FC);
  g.save(); g.fillStyle = "#5b2a86"; g.font = "bold 22px sans-serif"; g.textAlign = "center"; g.fillText("AÇAÍ", x, y - 6); g.font = "bold 11px sans-serif"; g.fillText("DO BIGODE", x, y + 12); g.restore();
  ell(g, x + 34, y + 20, 6, 6, "#58a845", 2);
};
PROPS.pan = (g, x, y) => { // frigideira de ferro
  line(g, [[x, y], [x + 8, y + 70]], 14, FC); line(g, [[x, y], [x + 8, y + 70]], 8, "#6b4a2a");
  ell(g, x - 6, y - 58, 52, 46, "#2a2a30", 5); ell(g, x - 6, y - 58, 40, 34, "#3c3c46", 0); line(g, qc([x - 34, y - 70], [x - 20, y - 86], [x + 4, y - 88]), 4, "#7a7a88");
};
PROPS.axe = (g, x, y) => { // machado de bombeiro
  line(g, [[x, y + 50], [x + 4, y - 110]], 13, FC); line(g, [[x, y + 50], [x + 4, y - 110]], 7, "#c79a5a");
  P(g, [[x + 2, y - 120], [x + 56, y - 134], [x + 62, y - 88], [x + 4, y - 92]]); fillLine(g, "#c8322b", 4, FC);
  P(g, [[x + 50, y - 132], [x + 62, y - 136], [x + 68, y - 86], [x + 56, y - 88]]); fillLine(g, "#dfe4ea", 3, FC);
  P(g, [[x + 2, y - 118], [x - 30, y - 104], [x + 2, y - 96]]); fillLine(g, "#c8322b", 4, FC);
};
PROPS.tubo = (g, x, y0) => { // a amostra de anticorpo: tubinho de vidro com líquido azul brilhante
  const y = y0 - 30;
  P(g, [[x - 11, y - 50], [x + 11, y - 50], [x + 11, y + 26], [x - 11, y + 26]]); fillLine(g, "#e8f6ff", 4, FC);
  P(g, [[x - 9, y - 6], [x + 9, y - 6], [x + 9, y + 24], [x - 9, y + 24]]); fillLine(g, "#35c4ff", 0);
  P(g, [[x - 14, y - 66], [x + 14, y - 66], [x + 14, y - 48], [x - 14, y - 48]]); fillLine(g, "#e0413a", 4, FC);
};
PROPS.bottle = (g, x, y0) => { // "ZumbiZero" — a cura falsa; a mão segura o gargalo
  const y = y0 - 70;
  P(g, [[x - 8, y - 70], [x + 8, y - 70], [x + 8, y - 50], [x + 20, y - 34], [x + 20, y + 30], [x - 20, y + 30], [x - 20, y - 34], [x - 8, y - 50]]); fillLine(g, "#4fbf6a", 4, FC);
  P(g, [[x - 20, y - 18], [x + 20, y - 18], [x + 20, y + 14], [x - 20, y + 14]]); fillLine(g, "#f5d23a", 3, FC);
  g.save(); g.fillStyle = FC; g.font = "bold 11px sans-serif"; g.textAlign = "center"; g.fillText("ZUMBI", x, y - 3); g.fillText("ZERO", x, y + 10); g.restore();
  P(g, [[x - 9, y - 80], [x + 9, y - 80], [x + 9, y - 70], [x - 9, y - 70]]); fillLine(g, "#e5c158", 3, FC);
};
PROPS.selfie = (g, x, y) => { line(g, [[x, y], [x + 30, y - 150]], 9, FC); line(g, [[x, y], [x + 30, y - 150]], 4, "#9aa3ad"); P(g, sup(x + 32, y - 168, 16, 26, 4, 4)); fillLine(g, "#22232b", 3); P(g, sup(x + 32, y - 169, 12, 21, 4, 4)); fillLine(g, "#7cc4ff", 0); ell(g, x + 42, y - 186, 5, 5, "#e0413a", 0); };
PROPS.keys = (g, x, y) => { ell(g, x, y - 4, 12, 12, null, 4); for (const [dx, c] of [[-10, "#e5c158"], [8, "#b6bec7"]]) { line(g, [[x + dx, y + 6], [x + dx * 1.2, y + 40]], 8, FC); line(g, [[x + dx, y + 6], [x + dx * 1.2, y + 40]], 4, c); } P(g, [[x + 4, y + 30], [x + 30, y + 30], [x + 30, y + 52], [x + 4, y + 52]]); fillLine(g, "#d2362b", 3, FC); };
PROPS.megafone = (g, x, y) => { P(g, [[x - 6, y - 14], [x + 40, y - 40], [x + 40, y + 40], [x - 6, y + 14]]); fillLine(g, "#f6f3ee", 4, FC); ell(g, x + 40, y, 10, 40, "#d2362b", 4); line(g, [[x - 10, y + 10], [x - 14, y + 36]], 10, FC); };

// ===== zumbis (rosto continua branco — só manchas, olhos vazios e boca torta) =====
EYES.vazio = (g, x, y, s) => { ell(g, x, y + 2, 22, 20, "rgba(120,96,150,0.30)", 0); ell(g, x, y, 15, 15, "#f6f6ee", 5); ell(g, x + 4 * s, y + 4, 3.5, 3.5, FC, 0); };
FACES.zumbi = { eyes: ["vazio", "vazio"], brows: [[10, -2, 0], [-6, 10, 2]], mouth: "zumbi" };
FACES.zumbi2 = { eyes: ["vazio", "half"], brows: [[12, -6, 0], [-2, 6, 1]], mouth: "zumbi" };
RMOUTH.zumbi = (g, x, y) => { const top = qc([x - 36, y - 2], [x, y + 8], [x + 30, y - 8], 16), bot = qc([x + 30, y - 8], [x + 6, y + 56], [x - 36, y - 2], 16);
  P(g, [...top, ...bot]); fillLine(g, FC, 0); g.save(); P(g, [...top, ...bot]); g.clip(); g.fillStyle = "#f6f6ee"; for (const i of [-2, 0, 1]) g.fillRect(x + i * 13 - 5, y - 8, 9, 13); ell(g, x - 4, y + 30, 14, 8, "#8fb86a", 0); g.restore(); P(g, [...top, ...bot]); fillLine(g, null, 6, FC);
  line(g, [[x + 20, y + 14], [x + 22, y + 34]], 4, "rgba(143,184,106,0.9)"); };
// manchas/costuras por cima da cabeça do zumbi (desenhado depois do rick())
const zumbiMarks = (g, o) => { const kid = !!o.kid, BH = kid ? 170 : 225, LL = kid ? 175 : 255, hcy = -LL - BH - 62;
  g.save(); P(g, sup(0, hcy, 102, 95, 2.05, 2.25, 80)); g.clip();
  for (const [x, y, r] of [[-62, -40, 22], [58, 30, 18], [-30, 62, 12]]) ell(g, x, hcy + y, r, r * 0.8, "rgba(132,170,110,0.40)", 0);
  g.restore();
  line(g, [[34, hcy - 74], [64, hcy - 52]], 4, FC); for (let k = 0; k < 3; k++) line(g, [[40 + k * 9, hcy - 70 + k * 7], [48 + k * 9, hcy - 78 + k * 7]], 3, FC);
};

// ===== bolsa térmica de entrega (desenhada ATRÁS do corpo) =====
const bagBehind = (g, o) => { const BH = 225, LL = 255, top = -LL - BH; const c = o.bag;
  P(g, [[-104, top - 40], [104, top - 40], [100, top + 150], [-100, top + 150]]); fillLine(g, c, 11, FC);
  P(g, [[-104, top - 40], [104, top - 40], [104, top - 6], [-104, top - 6]]); fillLine(g, mulc(c, 0.8), 6, FC);
  g.save(); g.fillStyle = "#fff3c4"; g.font = "bold 26px sans-serif"; g.textAlign = "center"; g.fillText("RAPIDINHO", 0, top - 14); g.restore();
};

// desenha um personagem completo (com extras desta série)
export const drawChar = (g, o, opts = {}) => {
  if (o.bag) bagBehind(g, o);
  rick(g, o, opts);
  if (o.zombie) zumbiMarks(g, o);
};
export const headCenterY = (o) => (o.kid ? -175 - 170 : -255 - 225) - 62;

// ===== o elenco =====
export const CAST = {
  toninho: { name: "Toninho", outfit: "entregador", hat: "cap", hatCol: "#d2362b", bag: "#d2362b", pants: "#3f5f8f" },
  helena: { name: "Dra. Helena", outfit: "lab", shirt: "#c76b8f", glasses: "round", hairStyle: "bun", hair: "#a29c96" },
  zefa: { name: "Vó Zefa", outfit: "chita", hat: "lenco", hatCol: "#2f8fd0" },
  baltazar: { name: "Sargento Baltazar", outfit: "bombeiro", hat: "bombeiro", moustache: true, pants: "#2b2f3d" },
  kaique: { name: "Kaíque", kid: true, outfit: "hoodie", top: "#6c4fd6", print: "#e0413a", hair: "#2a1a14", hairStyle: "gamer" },
  mari: { name: "Mari", outfit: "xadrez", hat: "cap", hatCol: "#1f6f4a", hairStyle: "rabo", hair: "#6b3a22", pants: "#3f5f8f" },
  valdo: { name: "Coach Valdo", outfit: "coach", hat: "slick", goatee: true },
  // zumbis foliões (figurantes)
  z_abada: { name: "Folião de abadá", outfit: "abada", zombie: true, hairStyle: "curly", hair: "#2a1a14" },
  z_pirata: { name: "Pirata", outfit: "pirata", zombie: true, patch: true, hat: "beanie", hatCol: "#c0392b" },
  z_marinheiro: { name: "Marinheiro", outfit: "marinheiro", zombie: true, hairStyle: "hair", hair: "#6b4226" },
  z_turista: { name: "Turista", outfit: "havaiana", zombie: true, hairStyle: "bald", hair: "#e0dcd2" },
  z_crianca: { name: "Criança", kid: true, outfit: "abada", top: "#3d8fd6", print: "BLOQUINHO", print2: "", zombie: true, hairStyle: "pigtails", hair: "#5a3b2a" },
};


// ===================== QUARTA-FEIRA DE CINZAS — personagens v2 (Ep. 2+) =====================
// Concatenado depois de rick2.js + rick_ext.js + qfc_cast.js. Mais emoção, mais detalhe, elenco novo.

// ---------- olhos e bocas novos ----------
EYES.vazio = (g, x, y, s) => { ell(g, x, y + 2, 17, 17, "#fbfaf6", 5); ell(g, x + s * 5, y + 8, 4.5, 4.5, FC, 0); line(g, qc([x - 16, y + 24], [x, y + 31], [x + 16, y + 24]), 3, "rgba(70,80,60,0.55)"); };
EYES.molhado = (g, x, y) => { ell(g, x, y, 9, 13.5, FC, 0); ell(g, x + 3, y - 5, 3.4, 3.4, "#ffffff", 0); ell(g, x - 3, y + 4, 1.8, 1.8, "#ffffff", 0); };
EYES.fechado = (g, x, y) => line(g, qc([x - 15, y - 2], [x, y + 9], [x + 15, y - 2]), 7.5, FC);
EYES.aperta = (g, x, y, s) => { line(g, [[x - 15 * s, y - 8], [x + 12 * s, y + 1], [x - 15 * s, y + 9]], 7, FC); };
EYES.arregalado = (g, x, y) => { ell(g, x, y, 20, 22, "#fff", 6); ell(g, x, y + 2, 7, 8, FC, 0); };
RMOUTH.choro = (g, x, y) => { const top = qc([x - 34, y + 16], [x, y - 8], [x + 34, y + 16], 16), bot = qc([x + 34, y + 16], [x, y + 46], [x - 34, y + 16], 16); P(g, [...top, ...bot]); fillLine(g, FC, 0); ell(g, x, y + 26, 12, 6, "#c4505a", 0); };
RMOUTH.treme = (g, x, y) => { const p = []; for (let i = 0; i <= 12; i++) p.push([x - 22 + i * 3.7, y + 10 - 8 * Math.sin(i / 12 * Math.PI) + 2.4 * Math.sin(i * 2.1)]); line(g, p, 6, FC); };
RMOUTH.dentes = (g, x, y) => { P(g, sup(x, y + 8, 30, 13, 2.4, 2.4)); fillLine(g, "#fff", 5.5, FC); line(g, [[x - 28, y + 8], [x + 28, y + 8]], 3, FC); for (const dx of [-14, 0, 14]) line(g, [[x + dx, y - 3], [x + dx, y + 19]], 2.5, FC); };
RMOUTH.zumbi = (g, x, y) => { const pts = [[x - 30, y + 2], [x - 12, y - 4], [x + 8, y - 2], [x + 30, y + 4], [x + 24, y + 30], [x, y + 40], [x - 22, y + 30]]; P(g, pts); fillLine(g, "#2a1715", 5, FC);
  g.save(); P(g, pts); g.clip(); g.fillStyle = "#efe8cf"; for (const dx of [-20, -6, 10]) g.fillRect(x + dx, y - 6, 9, 10); g.fillStyle = "#b8424a"; g.beginPath(); g.ellipse(x + 4, y + 32, 14, 8, 0, 0, 6.3); g.fill(); g.restore(); };
RMOUTH.sorrisoTriste = (g, x, y) => line(g, qc([x - 22, y + 4], [x, y + 12], [x + 22, y + 4]), 6.5, FC);
RMOUTH.grito = (g, x, y) => { P(g, sup(x, y + 18, 26, 30, 2.2, 2.2)); fillLine(g, FC, 0); ell(g, x, y + 34, 14, 9, "#c4505a", 0); g.fillStyle = "#fff"; g.fillRect(x - 16, y - 10, 32, 8); };
Object.assign(FACES, {
  sad:        { eyes: ["molhado", "molhado"], brows: [[-14, 6, 3], [-14, 6, 3]], mouth: "frown" },
  cry:        { eyes: ["fechado", "fechado"], brows: [[-16, 8, 2], [-16, 8, 2]], mouth: "choro" },
  holdtears:  { eyes: ["molhado", "molhado"], brows: [[-12, 4, 4], [-12, 4, 4]], mouth: "treme" },
  scared:     { eyes: ["arregalado", "arregalado"], brows: [[-16, -6, 6], [-16, -6, 6]], mouth: "treme", sweat: true },
  scream:     { eyes: ["arregalado", "arregalado"], brows: [[-18, -8, 8], [-18, -8, 8]], mouth: "grito" },
  determined: { eyes: ["half", "half"], brows: [[10, -2, 1], [10, -2, 1]], mouth: "flat" },
  effort:     { eyes: ["aperta", "aperta"], brows: [[12, -4, 0], [12, -4, 0]], mouth: "dentes" },
  worried:    { eyes: ["dot", "dot"], brows: [[-12, 4, 5], [-12, 4, 5]], mouth: "tinyfrown" },
  gentle:     { eyes: ["happy", "happy"], brows: [[-8, 2, 6], [-8, 2, 6]], mouth: "sorrisoTriste" },
  sadsmile:   { eyes: ["molhado", "molhado"], brows: [[-12, 4, 5], [-12, 4, 5]], mouth: "sorrisoTriste" },
  zumbi:      { eyes: ["vazio", "vazio"], brows: [[6, 10, -2], [2, 12, -2]], mouth: "zumbi" },
  zumbiDanca: { eyes: ["vazio", "half"], brows: [[4, 8, 0], [4, 8, 0]], mouth: "zumbi" },
  zumbiQuieto:{ eyes: ["vazio", "vazio"], brows: [[-6, 6, 3], [-6, 6, 3]], mouth: "small" },
  zumbiAtento:{ eyes: ["vazio", "vazio"], brows: [[14, -6, 0], [14, -6, 0]], mouth: "grito" },
});


// boca falando conforme a emoção (choro fala chorando, grito fala gritando)
var TALKM = { choro: ['treme', 'choro'], treme: ['treme', 'choro'], grito: ['o', 'grito'], dentes: ['dentes', 'grito'], zumbi: ['zumbi', 'grito'], sorrisoTriste: ['sorrisoTriste', 'o'], smile: ['smile', 'open'], frown: ['frown', 'o'], tinyfrown: ['tinyfrown', 'o'], flat: ['flat', 'o'], squiggle: ['squiggle', 'o'] };
HATS.bike = (g, cx, cy, o) => { const c = o.hatCol ?? "#7ed957"; const d = [[cx - 108, cy - 20], ...qc([cx - 108, cy - 20], [cx - 118, cy - 150], [cx, cy - 152]), ...qc([cx, cy - 152], [cx + 118, cy - 150], [cx + 108, cy - 20]), [cx + 70, cy - 40], [cx - 70, cy - 40]];
  softShade(g, d, cx, cy - 100, 110, c, mulc(c, 0.7)); clip(g, d, () => { for (const dx of [-50, -16, 18, 52]) { P(g, sup(cx + dx, cy - 112, 11, 26, 2, 2)); fillLine(g, "#1e2230", 0); } g.fillStyle = "#f5f5f5"; g.fillRect(cx - 120, cy - 62, 240, 10); });
  inkRing(g, d, 10, 0.3, Math.PI * 0.5, FC); line(g, qc([cx - 96, cy - 26], [cx - 80, cy + 40], [cx - 40, cy + 70]), 4, "#1e2230"); line(g, qc([cx + 96, cy - 26], [cx + 80, cy + 40], [cx + 40, cy + 70]), 4, "#1e2230"); };

// ---------- extras do rosto (opts.after) ----------
export const lagrimas = (k) => (g, cx, cy) => { if (k <= 0) return; for (const s of [-1, 1]) { const x = cx + s * 30 * 1.2, y0 = cy + 6, len = 20 + 70 * k;
  line(g, qc([x, y0], [x + s * 6, y0 + len * 0.5], [x + s * 2, y0 + len]), 8, "#7fc8f2"); line(g, qc([x, y0], [x + s * 6, y0 + len * 0.5], [x + s * 2, y0 + len]), 3, "#d8f1ff");
  P(g, [[x + s * 2 - 7, y0 + len], [x + s * 2, y0 + len - 12], [x + s * 2 + 7, y0 + len], [x + s * 2, y0 + len + 9]]); fillLine(g, "#7fc8f2", 2.5, FC); } };
export const rubor = (a = 0.35) => (g, cx, cy) => { for (const s of [-1, 1]) ell(g, cx + s * 52, cy + 34, 20, 11, `rgba(240,120,120,${a})`, 0); };
export const juntaExtras = (...fs) => (g, cx, cy, o) => fs.forEach((f) => f && f(g, cx, cy, o));

// ---------- roupas mais detalhadas ----------
const costura = (g, pts, col = "rgba(255,255,255,0.55)") => { g.setLineDash([7, 6]); line(g, pts, 2.2, col); g.setLineDash([]); };
const entregador0 = OUTFIT.entregador;
OUTFIT.entregador = (g, b, o) => { entregador0(g, b, o);
  costura(g, [[b.x0 - 20, b.y0 + 34], [b.x1 + 20, b.y0 + 30]]); // ombro
  P(g, [[b.cx - 58, b.y0 + 96], [b.cx - 28, b.y0 + 96], [b.cx - 28, b.y0 + 124], [b.cx - 58, b.y0 + 124]]); fillLine(g, mulc("#f2a81d", 0.88), 2.5); // bolso
  line(g, [[b.cx - 52, b.y0 + 90], [b.cx - 50, b.y0 + 108]], 4, "#2a6fd0"); // caneta no bolso
  g.fillStyle = "#5a3a22"; g.fillRect(b.x0 - 20, b.y1 - 50, b.w + 40, 11); ell(g, b.cx, b.y1 - 44, 11, 8, "#cfd5dc", 2.5); // cinto
  costura(g, qc([b.cx + 18, b.y1 - 36], [b.cx + 40, b.y1 - 20], [b.cx + 58, b.y1 - 36]), "rgba(255,220,150,0.7)"); };
const lab0 = OUTFIT.lab;
OUTFIT.lab = (g, b, o) => { lab0(g, b, o);
  for (const k of [118, 152, 186]) ell(g, b.cx - 14, b.y0 + k, 4.5, 4.5, "#c9ced6", 2);
  P(g, [[b.cx - 60, b.y0 + 58], [b.cx - 22, b.y0 + 58], [b.cx - 22, b.y0 + 80], [b.cx - 60, b.y0 + 80]]); fillLine(g, "#ffffff", 2.5);
  g.save(); g.fillStyle = "#2a6fd0"; g.font = "bold 10px sans-serif"; g.textAlign = "center"; g.fillText("FIOCRUZ", b.cx - 41, b.y0 + 73); g.restore();
  line(g, [[b.cx + 30, b.y0 + 88], [b.cx + 30, b.y0 + 104]], 4, "#d2362b"); line(g, [[b.cx + 40, b.y0 + 86], [b.cx + 40, b.y0 + 104]], 4, "#2a6fd0"); };
const bomb0 = OUTFIT.bombeiro;
OUTFIT.bombeiro = (g, b, o) => { bomb0(g, b, o);
  P(g, [[b.cx + 14, b.y0 + 84], [b.cx + 62, b.y0 + 84], [b.cx + 62, b.y0 + 100], [b.cx + 14, b.y0 + 100]]); fillLine(g, "#2b2f3d", 2);
  g.save(); g.fillStyle = "#f5d23a"; g.font = "bold 11px sans-serif"; g.textAlign = "center"; g.fillText(o.nome ?? "BALTAZAR", b.cx + 38, b.y0 + 96); g.restore();
  for (const k of [60, 96, 140, 196]) ell(g, b.cx - 6, b.y0 + k, 4, 4, "#c9ced6", 1.8); };
const hood0 = OUTFIT.hoodie;
OUTFIT.hoodie = (g, b, o) => { hood0(g, b, o); const c = o.top ?? "#6c4fd6";
  P(g, [[b.cx - 50, b.y0 + 132], [b.cx + 50, b.y0 + 132], [b.cx + 40, b.y0 + 176], [b.cx - 40, b.y0 + 176]]); fillLine(g, mulc(c, 0.86), 3); // bolso canguru
  for (const s of [-1, 1]) { line(g, [[b.cx + s * 14, b.y0 + 10], [b.cx + s * 16, b.y0 + 62]], 3, "#f6efe0"); ell(g, b.cx + s * 16, b.y0 + 66, 4, 4, "#e5c158", 1.5); }
  ell(g, b.cx, b.y0 + 98, 22, 22, "#e0413a", 3); g.save(); g.fillStyle = "#fff"; g.font = "bold 20px sans-serif"; g.textAlign = "center"; g.fillText("KG", b.cx, b.y0 + 105); g.restore(); };
OUTFIT.baiana = (g, b, o) => { // bata branca de renda + colares de contas (a saia rodada é desenhada por fora)
  g.fillStyle = "#fbf8f1"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (let x = b.x0 - 12; x < b.x1 + 20; x += 20) ell(g, x, b.y0 + 56, 7, 5, null, 2);
  costura(g, qc([b.x0 - 20, b.y0 + 50], [b.cx, b.y0 + 70], [b.x1 + 20, b.y0 + 50]), "rgba(120,110,90,0.6)");
  const cols = ["#2f6fd0", "#f5d23a", "#e0413a", "#ffffff", "#58a845"];
  for (let r = 0; r < 3; r++) for (let i = 0; i <= 14; i++) { const t = i / 14, x = b.cx - 46 + 92 * t, y = b.y0 + 8 + r * 16 + 40 * Math.sin(Math.PI * t); ell(g, x, y, 5, 5, cols[(i + r) % 5], 1.6); }
  g.fillStyle = o.sash ?? "#2f6fd0"; g.fillRect(b.x0 - 20, b.y1 - 66, b.w + 40, 16); line(g, [[b.x0 - 20, b.y1 - 66], [b.x1 + 20, b.y1 - 66]], 2.5);
};
HATS.turbante = (g, cx, cy, o) => { const c = o.hatCol ?? "#2f6fd0"; const d = [[cx - 100, cy - 38], ...qc([cx - 100, cy - 38], [cx - 120, cy - 190], [cx, cy - 196]), ...qc([cx, cy - 196], [cx + 120, cy - 190], [cx + 100, cy - 38])];
  softShade(g, d, cx, cy - 110, 110, c, mulc(c, 0.7)); clip(g, d, () => { for (let i = 0; i < 6; i++) line(g, qc([cx - 110, cy - 50 - i * 26], [cx, cy - 90 - i * 22], [cx + 110, cy - 60 - i * 24]), 4, mulc(c, 0.75)); });
  inkRing(g, d, 9, 0.3, Math.PI * 0.5, FC); ell(g, cx + 70, cy - 150, 26, 18, mulc(c, 1.1), 4, -0.5); };
HATS.bombeiraRabo = (g, cx, cy, o) => { HATS.bombeiro(g, cx, cy, o); };
PROPS.ovo = (g, x, y) => { P(g, sup(x, y - 10, 15, 19, 2, 2.6)); fillLine(g, "#f6efe0", 3.5); };
PROPS.giz = (g, x, y) => { P(g, [[x - 5, y - 26], [x + 5, y - 26], [x + 5, y + 4], [x - 5, y + 4]]); fillLine(g, "#f6f3ee", 3); };
PROPS.capacete = (g, x, y) => { P(g, [[x - 40, y], ...qc([x - 40, y], [x - 40, y - 64], [x, y - 64]), ...qc([x, y - 64], [x + 40, y - 64], [x + 40, y]), [x + 50, y + 8], [x - 50, y + 8]]); fillLine(g, "#c8322b", 5);
  g.fillStyle = "#f5d23a"; g.fillRect(x - 12, y - 46, 24, 18); line(g, [[x - 12, y - 46], [x + 12, y - 46]], 2); };
PROPS.celular = (g, x, y) => { P(g, sup(x, y - 10, 15, 26, 4, 4)); fillLine(g, "#22232b", 3); P(g, sup(x, y - 11, 11, 21, 4, 4)); fillLine(g, "#9fd8ff", 0); ell(g, x - 5, y - 26, 3, 3, "#e0413a", 0); };

// ---------- personagens com saia rodada / extras por fora ----------
const saiaBaiana = (g, o, opts) => { const BH = 225, LL = 255, w0 = 60, y0 = -LL - 30, y1 = -LL * 0.5, sw = Math.sin((opts.dance ?? 0) * 2 * Math.PI) * 18;
  const pts = [[-w0, y0], [w0, y0], [118 + sw, y1], ...qc([118 + sw, y1], [0, y1 + 30], [-118 + sw, y1], 18)];
  P(g, pts); fillLine(g, "#fbf8f1", 10, FC);
  g.save(); P(g, pts); g.clip(); for (let k = 0; k < 3; k++) { line(g, qc([-160, y0 + 60 + k * 48], [0, y0 + 90 + k * 50], [160, y0 + 60 + k * 48]), 3, "rgba(120,110,90,0.5)"); }
  g.fillStyle = o.sash ?? "#2f6fd0"; g.beginPath(); for (let i = 0; i <= 20; i++) { const t = i / 20; g.lineTo(-118 + sw + 236 * t, y1 + 30 * Math.sin(Math.PI * t) - 10); } for (let i = 20; i >= 0; i--) { const t = i / 20; g.lineTo(-118 + sw + 236 * t, y1 + 30 * Math.sin(Math.PI * t) + 12); } g.fill(); g.restore(); };
const drawChar0 = drawChar;
export const drawChar2 = (g, o, opts = {}) => {
  const o2 = o.zombie && !opts.expr ? o : o;
  drawChar0(g, o2, opts);
  if (o.saia) saiaBaiana(g, o, opts);
};
Object.assign(CAST, {
  kaique2: { name: "Kaíque", kid: true, outfit: "hoodie", top: "#6c4fd6", print: "#e0413a", hair: "#2a1a14", hat: "bike", hatCol: "#7ed957" },
  rose: { name: "Dona Rose", outfit: "baiana", hat: "turbante", hatCol: "#2f6fd0", saia: true, zombie: true, sash: "#2f6fd0" },
  jussara: { name: "Cabo Jussara", outfit: "bombeiro", hat: "bombeiro", nome: "JUSSARA", zombie: true, pants: "#2b2f3d" },
  z_abada2: { name: "Folião", outfit: "abada", top: "#e0413a", print: "BLOCO", zombie: true, hairStyle: "hair", hair: "#3a2a22" },
  z_abada3: { name: "Foliã", outfit: "abada", top: "#3d8fd6", zombie: true, hairStyle: "long", hair: "#6b3a22" },
  z_abada4: { name: "Folião", outfit: "abada", top: "#58a845", pants: "#f5d23a", zombie: true, hat: "cap", hatCol: "#f5d23a" },
  z_fada: { name: "Fada", outfit: "tee", top: "#f08ac0", pants: "#f6d0e6", zombie: true, hairStyle: "pigtails", hair: "#e5c158" },
  z_gari: { name: "Gari", outfit: "tee", top: "#f07a1e", pants: "#f07a1e", zombie: true, hat: "cap", hatCol: "#f07a1e" },
});
