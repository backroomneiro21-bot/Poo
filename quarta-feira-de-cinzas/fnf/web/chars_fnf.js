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
  let F = FACES[expr] ?? FACES.neutral; const ey = cy - 10, ex = 27, lx = look * 8;
  if (o.nervoso) F = { ...F, brows: [[-13, 5, 4], [-13, 5, 4]], sweat: true, eyes: F.eyes.map((e) => (e === "dot" ? "nervo" : e)), mouth: NERVO_BOCA[F.mouth] ?? F.mouth };
  [-1, 1].forEach((s, i) => {
    const ek = o.blink && !['dash', 'happy', 'chev', 'wink'].includes(F.eyes[i]) ? 'dash' : F.eyes[i];
    EYES[ek](g, cx + s * ex + lx, ey, s);
    if (!o.noBrows) { const [di, dout, arch] = F.brows[i], nv = o.nervoso, by = ey - (nv ? 25 : 38), a = [cx + s * (nv ? 10 : 12) + lx, by + di * (nv ? 0.7 : 1)], b = [cx + s * (nv ? 38 : 46) + lx, by + dout * (nv ? 0.7 : 1)];
      line(g, qc(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - arch], b), 7.5, o.browCol ?? FC); }
  });
  if (F.sweat && o.nervoso) for (const [x, y, k] of [[cx + 66, cy - 22, 1.25], [cx - 68, cy + 2, 1], [cx + 54, cy + 30, 0.7]]) { P(g, [[x, y - 16 * k], [x - 9 * k, y + 2 * k], ...qc([x - 9 * k, y + 2 * k], [x, y + 16 * k], [x + 9 * k, y + 2 * k], 6)]); fillLine(g, "#8fd0f5", 3.2, FC); ell(g, x - 3 * k, y - 1 * k, 2.4 * k, 3.2 * k, "#ffffff", 0); }
  else if (F.sweat) { P(g, [[cx + 62, cy - 52], [cx + 54, cy - 36], [cx + 62, cy - 28], [cx + 70, cy - 36]]); fillLine(g, "#8fd0f5", 3.5, FC); }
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
  ell(g, b.cx, b.y0 + 98, 22, 22, "#e0413a", 3); g.save(); g.fillStyle = "#fff"; g.font = "bold 20px sans-serif"; g.textAlign = "center"; g.translate(b.cx, b.y0 + 105); if (globalThis.TEXTO_ESPELHADO) g.scale(-1, 1); g.fillText("KG", 0, 0); g.restore(); };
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

// ===================== QUARTA-FEIRA DE CINZAS — personagens v3 (Temporada 1) =====================
// Concatenado depois de qfc_v2.js (ver build.mjs). Mesmo traço travado da série, com:
//  · vistas: frente, 3/4, perfil e costas (turnaround de verdade);
//  · corpos: gordo (Tião), forte (Brutus), baixinha (Irmã Socorro), criança pequena (Bia);
//  · estados por episódio: suor, sujeira, fuligem, farinha, açaí, rasgos, sangue, mordida, curativo,
//    garoa, lodo do Tietê, palidez, gelo, ralado, cicatriz;
//  · dobras de roupa, costuras, brilho e sombra de pescoço;
//  · o elenco novo: Tião, Brutus, Irmã Socorro, Dr. Kenji, Jairzão, Bia, Rose e Jussara (vivas) e os foliões VIP.

const SANGUE = "#8a1620", SANGUE_B = "#d2303c", PELE = LIMB, LODO = "#5c5230", LODO_B = "#7d7244";
const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const hashStr = (t) => { let h = 7; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const blobPath = (g, x, y, r, R, sy = 0.85, n = 12) => { const p = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, k = 0.7 + 0.55 * R(); p.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k * sy]); }
  g.beginPath(); const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const s0 = m(p[n - 1], p[0]); g.moveTo(s0[0], s0[1]);
  for (let i = 0; i < n; i++) { const q = m(p[i], p[(i + 1) % n]); g.quadraticCurveTo(p[i][0], p[i][1], q[0], q[1]); } g.closePath(); };
const mancha = (g, x, y, r, R, col = SANGUE, hi = SANGUE_B, lw = 2.4) => { blobPath(g, x, y, r, R); g.fillStyle = col; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = FC; g.lineJoin = "round"; g.stroke(); }
  if (hi) ell(g, x - r * 0.28, y - r * 0.22, r * 0.3, r * 0.17, hi, 0, -0.5); };
const escorrido = (g, x, y, len, w, col = SANGUE) => { P(g, [[x - w, y], [x + w, y], ...qc([x + w, y], [x + w * 0.7, y + len * 0.6], [x + w * 0.9, y + len]), ...qc([x - w * 0.9, y + len], [x - w * 0.7, y + len * 0.6], [x - w, y])]); fillLine(g, col, 0);
  ell(g, x, y + len, w * 1.4, w * 1.55, col, 2, 0); line(g, qc([x + w, y], [x + w * 0.7, y + len * 0.6], [x + w * 0.9, y + len - w]), 1.8, FC); line(g, qc([x - w, y], [x - w * 0.7, y + len * 0.6], [x - w * 0.9, y + len - w]), 1.8, FC); };
const respingo = (g, x, y, k, R, drip = true) => { mancha(g, x, y, 13 * k, R);
  for (let i = 0; i < 6; i++) { const a = R() * 6.28, d = (17 + R() * 20) * k, r = (1.8 + R() * 3.6) * k; ell(g, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, r, r, SANGUE, 1.4); }
  if (drip) escorrido(g, x + (R() - 0.5) * 8 * k, y + 7 * k, (16 + R() * 26) * k, 3.6 * k); };

// ---------- medidas do corpo (por tipo) ----------
const DIM = (o) => { const kid = !!o.kid, mini = !!o.mini;
  let BW = mini ? 56 : kid ? 62 : 66, BH = mini ? 150 : kid ? 170 : 225, LL = mini ? 150 : kid ? 175 : 255;
  if (o.gordo) BW *= 1.26; if (o.forte) { BW *= 1.2; BH *= 1.05; } if (o.baixa) { LL *= 0.84; BW *= 1.1; BH *= 0.95; }
  return { BW, BH, LL }; };
export const headCenterY3 = (o) => { const { BH, LL } = DIM(o); return -LL - BH - 62; };
export const alturaChar = (o) => -headCenterY3(o) + 100 + (o.hat ? 70 : 20);

// ---------- cores-base de cada roupa (para 3/4, perfil e costas) ----------
const BASE_COR = { entregador: ["#f2a81d", "#3f5f8f"], lab: ["#f4f6f8", null], bombeiro: ["#c8322b", null], hoodie: ["#3f8f6f", "#3b3f52"], tee: ["#4f7fb8", "#3b3f52"], coach: ["#5b2a86", null], suit: ["#2b2f3d", null],
  abada: ["#f5d23a", "#2f8a5a"], marinheiro: ["#f6f3ee", "#2b4f8f"], havaiana: ["#2fa7a0", "#d9c49a"], xadrez: ["#b8282b", "#3f5f8f"], regata: ["#f3f0e6", "#3d5a86"], terno: ["#17181d", null], couro: ["#2b2422", "#33496e"],
  habito: ["#9cc4e8", null], jalecoB: ["#f4f6f8", null], vestidinho: ["#f5c43c", null], roupao: ["#f4f1ea", null], poloVip: ["#f2a3bd", "#d8c8a4"], blusa: ["#c76b8f", "#5d5a66"], dress: ["#8a4f7d", null], pirata: ["#f6efe0", "#1d1a22"] };
const corTop = (o) => o.top ?? (BASE_COR[o.outfit ?? "tee"] ?? BASE_COR.tee)[0];
const corCalca = (o) => { const bc = BASE_COR[o.outfit ?? "tee"]; return bc ? (bc[1] ? (o.pants ?? bc[1]) : null) : (o.pants ?? "#3b3f52"); };
const BASE = { // fundo da roupa sem os detalhes da frente (usado nas laterais e nas costas)
  _: (g, b, o) => { g.fillStyle = corTop(o); g.fillRect(b.x0 - 30, b.y0 - 20, b.w + 60, b.h + 40); const c = corCalca(o); if (c) { g.fillStyle = c; g.fillRect(b.x0 - 30, b.y1 - 46, b.w + 60, 80); line(g, [[b.x0 - 30, b.y1 - 46], [b.x1 + 30, b.y1 - 46]], 3); } },
  chita: (g, b, o) => OUTFIT.chita(g, b, o),
  bombeiro: (g, b, o) => { const c = o.top ?? "#c8322b"; g.fillStyle = c; g.fillRect(b.x0 - 30, b.y0 - 20, b.w + 60, b.h + 40);
    for (const y of [b.y0 + 118, b.y0 + 176]) { g.fillStyle = "#f5d23a"; g.fillRect(b.x0 - 30, y - 11, b.w + 60, 22); g.fillStyle = "#dfe4ea"; g.fillRect(b.x0 - 30, y - 4, b.w + 60, 8); line(g, [[b.x0 - 30, y - 11], [b.x1 + 30, y - 11]], 2.5); line(g, [[b.x0 - 30, y + 11], [b.x1 + 30, y + 11]], 2.5); } },
  xadrez: (g, b, o) => { const c = o.top ?? "#b8282b"; g.fillStyle = c; g.fillRect(b.x0 - 30, b.y0 - 20, b.w + 60, b.h + 40); g.globalAlpha = 0.35; g.fillStyle = "#1b1b24";
    for (let x = b.x0 - 30; x < b.x1 + 30; x += 34) g.fillRect(x, b.y0 - 20, 14, b.h + 40); for (let y = b.y0 - 10; y < b.y1; y += 34) g.fillRect(b.x0 - 30, y, b.w + 60, 14); g.globalAlpha = 1;
    for (let x = b.x0 - 23; x < b.x1 + 30; x += 34) line(g, [[x, b.y0 - 20], [x, b.y1]], 1.4, "#f1d16b"); g.fillStyle = o.pants ?? "#3f5f8f"; g.fillRect(b.x0 - 30, b.y1 - 46, b.w + 60, 80); line(g, [[b.x0 - 30, b.y1 - 46], [b.x1 + 30, b.y1 - 46]], 3); g.fillStyle = "#6b4a2a"; g.fillRect(b.x0 - 30, b.y1 - 52, b.w + 60, 12); },
  abada: (g, b, o) => { BASE._(g, b, o); const cols = ["#e0413a", "#3d8fd6", "#58a845", "#c05bd6", "#ffffff"]; for (let i = 0; i < 18; i++) ell(g, b.x0 + ((i * 53) % b.w), b.y0 + 20 + ((i * 37) % (b.h - 60)), 4, 4, cols[i % 5], 0); },
  havaiana: (g, b, o) => { BASE._(g, b, o); for (const [dx, dy, col] of [[-40, 40, "#f5d23a"], [30, 80, "#e86e78"], [-20, 140, "#f6efe0"], [46, 170, "#f5d23a"], [0, 30, "#e86e78"]]) for (let k = 0; k < 5; k++) { const a = k * 1.2566; ell(g, b.cx + dx + Math.cos(a) * 10, b.y0 + dy + Math.sin(a) * 10, 8, 8, col, 2); } },
  pirata: (g, b, o) => OUTFIT.pirata(g, b, o),
  baiana: (g, b, o) => { g.fillStyle = "#fbf8f1"; g.fillRect(b.x0 - 30, b.y0 - 20, b.w + 60, b.h + 40); for (let x = b.x0 - 22; x < b.x1 + 30; x += 20) ell(g, x, b.y0 + 56, 7, 5, null, 2); g.fillStyle = o.sash ?? "#2f6fd0"; g.fillRect(b.x0 - 30, b.y1 - 66, b.w + 60, 16); },
  vestidinho: (g, b, o) => { const c = o.top ?? "#f5c43c"; g.fillStyle = c; g.fillRect(b.x0 - 30, b.y0 - 20, b.w + 60, b.h + 40); florzinhas(g, b, "#ffffff"); },
  roupao: (g, b, o) => { g.fillStyle = "#f4f1ea"; g.fillRect(b.x0 - 30, b.y0 - 20, b.w + 60, b.h + 40); felpa(g, b); },
};
const florzinhas = (g, b, col) => { const R = rng(11); for (let i = 0; i < 16; i++) { const x = b.x0 + 6 + R() * (b.w - 12), y = b.y0 + 20 + R() * (b.h - 36); for (let k = 0; k < 4; k++) ell(g, x + Math.cos(k * 1.57) * 4.5, y + Math.sin(k * 1.57) * 4.5, 3.6, 3.6, col, 0); ell(g, x, y, 2.4, 2.4, "#e0413a", 0); } };
const felpa = (g, b) => { g.fillStyle = "rgba(160,150,130,0.25)"; for (let i = 0; i < 90; i++) g.fillRect(b.x0 + ((i * 37) % (b.w + 10)) - 5, b.y0 + ((i * 53) % b.h), 3, 3); };

// ---------- dobras, costuras e brilho (vale para toda roupa) ----------
const dobras = (g, b, o, view) => { const a = "rgba(40,20,30,0.20)", h = "rgba(255,255,255,0.24)";
  for (const s of [-1, 1]) { if (view === "perfil" && s < 0) continue;
    line(g, qc([b.cx + s * (b.w / 2 - 2), b.y0 + 64], [b.cx + s * (b.w / 2 - 20), b.y0 + 80], [b.cx + s * (b.w / 2 - 30), b.y0 + 98]), 3, a);
    line(g, qc([b.cx + s * (b.w / 2 + 6), b.y1 - 90], [b.cx + s * (b.w / 2 - 18), b.y1 - 80], [b.cx + s * (b.w / 2 - 28), b.y1 - 64]), 3, a);
    line(g, qc([b.cx + s * (b.w / 2 + 6), b.y1 - 70], [b.cx + s * (b.w / 2 - 12), b.y1 - 62], [b.cx + s * (b.w / 2 - 18), b.y1 - 52]), 2.4, a); }
  if (view !== "costas") line(g, qc([b.cx - b.w * 0.36, b.y0 + 34], [b.cx - b.w * 0.25, b.y0 + 20], [b.cx - b.w * 0.06, b.y0 + 18]), 5, h);
  else line(g, [[b.cx, b.y0 + 30], [b.cx, b.y1 - 50]], 2.4, "rgba(40,20,30,0.16)");
  ell(g, b.cx + (view === "tres" ? 10 : view === "perfil" ? 14 : 0), b.y0 - 2, b.w * 0.34, 15, "rgba(30,15,20,0.24)", 0); };

// ---------- roupas novas ----------
OUTFIT.regata = (g, b, o) => { // Tião: regata branca de posto, barriga de 40 anos de estrada, corrente com São Cristóvão
  const c = o.top ?? "#f3f0e6"; BASE._(g, b, { ...o, top: c, outfit: "regata" });
  for (const s of [-1, 1]) { P(g, [[b.cx + s * (b.w / 2 + 40), b.y0 - 20], [b.cx + s * (b.w / 2 - 30), b.y0 - 20], ...qc([b.cx + s * (b.w / 2 - 30), b.y0 - 20], [b.cx + s * (b.w / 2 - 40), b.y0 + 110], [b.cx + s * (b.w / 2 + 40), b.y0 + 96])]); fillLine(g, PELE, 3); }
  P(g, [[b.cx - 50, b.y0 - 20], ...qc([b.cx - 50, b.y0 - 20], [b.cx, b.y0 + 150], [b.cx + 50, b.y0 - 20])]); fillLine(g, PELE, 3);
  for (const [x, y] of [[-14, 40], [10, 46], [-2, 58], [20, 30], [-24, 28]]) line(g, qc([b.cx + x - 4, b.y0 + y], [b.cx + x, b.y0 + y - 5], [b.cx + x + 4, b.y0 + y]), 2, "#b9b1a2");
  line(g, qc([b.cx - 46, b.y0 - 14], [b.cx, b.y0 + 124], [b.cx + 46, b.y0 - 14]), 7, "#8a6a12"); line(g, qc([b.cx - 46, b.y0 - 14], [b.cx, b.y0 + 124], [b.cx + 46, b.y0 - 14]), 4, "#f2c94c");
  for (let i = 0; i < 9; i++) { const t = 0.1 + i * 0.1, x = (1 - t) ** 2 * (b.cx - 46) + 2 * (1 - t) * t * b.cx + t * t * (b.cx + 46), y = (1 - t) ** 2 * (b.y0 - 14) + 2 * (1 - t) * t * (b.y0 + 124) + t * t * (b.y0 - 14); ell(g, x, y, 2, 2, "#8a6a12", 0); }
  ell(g, b.cx, b.y0 + 64, 12, 13, "#f2c94c", 3); line(g, [[b.cx, b.y0 + 56], [b.cx, b.y0 + 72]], 2.2, "#8a6a12"); line(g, [[b.cx - 6, b.y0 + 61], [b.cx + 6, b.y0 + 61]], 2.2, "#8a6a12");
  for (const [x, y, r] of [[30, 124, 12], [-36, 150, 9], [10, 176, 7]]) ell(g, b.cx + x, b.y0 + y, r, r * 0.7, "rgba(70,62,55,0.28)", 0); // graxa
  line(g, qc([b.cx - 10, b.y1 - 76], [b.cx + 4, b.y1 - 68], [b.cx + 14, b.y1 - 76]), 2.4, "rgba(60,40,30,0.35)");
  g.fillStyle = "#4b3121"; g.fillRect(b.x0 - 30, b.y1 - 52, b.w + 60, 12); P(g, sup(b.cx, b.y1 - 46, 22, 13, 2.4, 2.4)); fillLine(g, "#d9b13b", 3);
  g.save(); g.fillStyle = FC; g.font = "bold 9px sans-serif"; g.textAlign = "center"; g.fillText("GELO", b.cx, b.y1 - 42); g.restore(); };
OUTFIT.terno = (g, b, o) => { // Brutus: terno preto de segurança, gravata preta, lenço no bolso, broche
  OUTFIT.suit(g, b, { ...o, top: o.top ?? "#17181d", shirt: "#f6f3ee", tie: "#0c0c10" });
  P(g, [[b.cx + 30, b.y0 + 52], [b.cx + 54, b.y0 + 52], [b.cx + 52, b.y0 + 60], [b.cx + 30, b.y0 + 60]]); fillLine(g, "#f6f3ee", 2);
  for (const k of [0, 1]) P(g, [[b.cx + 34 + k * 8, b.y0 + 52], [b.cx + 38 + k * 8, b.y0 + 44], [b.cx + 42 + k * 8, b.y0 + 52]]), fillLine(g, "#f6f3ee", 1.6);
  ell(g, b.cx - 40, b.y0 + 46, 5, 5, "#e5c158", 2); line(g, qc([b.cx - 10, b.y0 + 110], [b.cx - 14, b.y0 + 150], [b.cx - 8, b.y1 - 10]), 2, "rgba(255,255,255,0.12)"); };
OUTFIT.couro = (g, b, o) => { // Jairzão: jaqueta de couro com patches, zíper torto, jeans surrado
  const c = o.top ?? "#2b2422"; BASE._(g, b, { ...o, top: c, outfit: "couro" });
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 6], [b.cx + s * 46, b.y0 - 14], [b.cx + s * 50, b.y0 + 30], [b.cx + s * 14, b.y0 + 52]]); fillLine(g, mulc(c, 1.35), 3); }
  line(g, [[b.cx + 6, b.y0 + 40], [b.cx - 10, b.y1 - 48]], 5, "#9aa3ad"); for (let i = 0; i < 9; i++) line(g, [[b.cx + 4 - i * 1.8 - 3, b.y0 + 50 + i * 16], [b.cx + 4 - i * 1.8 + 3, b.y0 + 50 + i * 16]], 1.6, "#d6dde3");
  ell(g, b.cx + 8, b.y0 + 42, 4, 6, "#d6dde3", 2);
  for (const k of [0, 1, 2]) line(g, qc([b.cx - 50 + k * 6, b.y0 + 30 + k * 40], [b.cx - 36, b.y0 + 44 + k * 40], [b.cx - 20, b.y0 + 30 + k * 44]), 3, "rgba(255,255,255,0.18)");
  P(g, [[b.cx + 22, b.y0 + 70], [b.cx + 54, b.y0 + 70], [b.cx + 54, b.y0 + 98], [b.cx + 38, b.y0 + 108], [b.cx + 22, b.y0 + 98]]); fillLine(g, "#f6f3ee", 2.5);
  g.fillStyle = "#e0242a"; g.fillRect(b.cx + 24, b.y0 + 72, 28, 8); g.fillStyle = "#2b2422"; g.fillRect(b.cx + 24, b.y0 + 82, 28, 5);
  g.save(); g.fillStyle = FC; g.font = "bold 10px sans-serif"; g.textAlign = "center"; g.fillText("SP", b.cx + 38, b.y0 + 99); g.restore();
  ell(g, b.cx - 34, b.y0 + 140, 18, 18, "#f07a1e", 2.5); g.save(); g.fillStyle = "#fff"; g.font = "bold 9px sans-serif"; g.textAlign = "center"; g.fillText("31", b.cx - 34, b.y0 + 139); g.fillText("ANOS", b.cx - 34, b.y0 + 149); g.restore();
  P(g, [[b.cx + 20, b.y0 + 150], [b.cx + 56, b.y0 + 146], [b.cx + 56, b.y0 + 164], [b.cx + 20, b.y0 + 168]]); fillLine(g, "#f5d23a", 2.2); g.save(); g.fillStyle = FC; g.font = "bold 8px sans-serif"; g.fillText("MOTOBOY", b.cx + 22, b.y0 + 160); g.restore();
  g.fillStyle = mulc(c, 0.75); g.fillRect(b.x0 - 30, b.y1 - 64, b.w + 60, 14); line(g, [[b.x0 - 30, b.y1 - 64], [b.x1 + 30, b.y1 - 64]], 2.5);
  for (const x of [-30, 34]) ell(g, b.cx + x, b.y1 - 28, 10, 6, "rgba(220,230,240,0.35)", 0); };
OUTFIT.habito = (g, b, o) => { // Irmã Socorro: hábito azul-claro, golinha branca, cordão e crucifixo de madeira
  const c = o.top ?? "#9cc4e8"; BASE._(g, b, { ...o, top: c, outfit: "habito" });
  P(g, sup(b.cx, b.y0 + 2, 50, 22, 2.2, 2.2)); fillLine(g, "#fbfaf6", 3);
  line(g, qc([b.cx - 26, b.y0 + 14], [b.cx, b.y0 + 70], [b.cx + 26, b.y0 + 14]), 2.5, "#6b4a2a");
  P(g, [[b.cx - 4, b.y0 + 58], [b.cx + 4, b.y0 + 58], [b.cx + 4, b.y0 + 70], [b.cx + 12, b.y0 + 70], [b.cx + 12, b.y0 + 77], [b.cx + 4, b.y0 + 77], [b.cx + 4, b.y0 + 98], [b.cx - 4, b.y0 + 98], [b.cx - 4, b.y0 + 77], [b.cx - 12, b.y0 + 77], [b.cx - 12, b.y0 + 70], [b.cx - 4, b.y0 + 70]]); fillLine(g, "#8a5a32", 2.2);
  line(g, [[b.x0 - 30, b.y0 + 132], [b.x1 + 30, b.y0 + 128]], 6, "#f2ede2"); line(g, [[b.x0 - 30, b.y0 + 132], [b.x1 + 30, b.y0 + 128]], 1.6, "rgba(0,0,0,0.25)");
  line(g, qc([b.cx + 20, b.y0 + 130], [b.cx + 26, b.y0 + 170], [b.cx + 16, b.y0 + 200]), 5, "#f2ede2"); ell(g, b.cx + 16, b.y0 + 204, 6, 6, "#f2ede2", 2);
  for (let i = -2; i <= 2; i++) line(g, [[b.cx + i * 24, b.y0 + 146], [b.cx + i * 30, b.y1 + 10]], 2.2, mulc(c, 0.8)); };
OUTFIT.jalecoB = (g, b, o) => { // Dr. Kenji: jaleco do Butantan, crachá no cordão, camisa azul e gravata vinho
  OUTFIT.suit(g, b, { ...o, top: "#f4f6f8", shirt: "#bcd6ee", tie: "#7c2630" });
  line(g, qc([b.cx - 26, b.y0 + 4], [b.cx - 30, b.y0 + 70], [b.cx - 40, b.y0 + 120]), 3, "#2f8a5a"); P(g, [[b.cx - 56, b.y0 + 118], [b.cx - 24, b.y0 + 118], [b.cx - 24, b.y0 + 160], [b.cx - 56, b.y0 + 160]]); fillLine(g, "#ffffff", 2.5);
  ell(g, b.cx - 40, b.y0 + 132, 8, 8, "#c9d1da", 1.6); g.fillStyle = "#2f8a5a"; g.fillRect(b.cx - 54, b.y0 + 146, 28, 6);
  P(g, [[b.cx + 22, b.y0 + 96], [b.cx + 54, b.y0 + 96], [b.cx + 54, b.y0 + 122], [b.cx + 22, b.y0 + 122]]); fillLine(g, "#e9edf1", 2.5); line(g, [[b.cx + 30, b.y0 + 86], [b.cx + 30, b.y0 + 104]], 4, "#2a6fd0"); line(g, [[b.cx + 40, b.y0 + 88], [b.cx + 40, b.y0 + 104]], 3, "#2f8a5a");
  g.save(); g.fillStyle = "#2f8a5a"; g.font = "bold 8.5px sans-serif"; g.textAlign = "center"; g.fillText("BUTANTAN", b.cx + 40, b.y0 + 134); g.restore();
  for (const k of [150, 186]) ell(g, b.cx + 6, b.y0 + k, 4.5, 4.5, "#c9ced6", 2); };
OUTFIT.vestidinho = (g, b, o) => { // Bia: vestidinho amarelo de florzinha, golinha, faixa rosa
  const c = o.top ?? "#f5c43c"; g.fillStyle = c; g.fillRect(b.x0 - 30, b.y0 - 20, b.w + 60, b.h + 40); florzinhas(g, b, "#ffffff");
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 6], [b.cx + s * 34, b.y0 - 6], [b.cx + s * 26, b.y0 + 22]]); fillLine(g, "#ffffff", 2.5); }
  g.fillStyle = "#f08ac0"; g.fillRect(b.x0 - 30, b.y0 + 78, b.w + 60, 12); line(g, [[b.x0 - 30, b.y0 + 78], [b.x1 + 30, b.y0 + 78]], 2.2); line(g, [[b.x0 - 30, b.y0 + 90], [b.x1 + 30, b.y0 + 90]], 2.2);
  for (let i = -2; i <= 2; i++) line(g, [[b.cx + i * 20, b.y0 + 96], [b.cx + i * 28, b.y1 + 10]], 2, mulc(c, 0.8)); };
OUTFIT.roupao = (g, b, o) => { // cliente VIP: roupão felpudo com "VIP" bordado
  g.fillStyle = "#f4f1ea"; g.fillRect(b.x0 - 30, b.y0 - 20, b.w + 60, b.h + 40); felpa(g, b);
  P(g, [[b.cx - 20, b.y0 - 14], [b.cx + 20, b.y0 - 14], [b.cx + 4, b.y0 + 96]]); fillLine(g, PELE, 2.5);
  P(g, [[b.cx - 20, b.y0 - 14], [b.cx - 46, b.y0 - 6], [b.cx + 8, b.y0 + 120], [b.cx + 4, b.y0 + 96]]); fillLine(g, "#e9e4d8", 3);
  P(g, [[b.cx + 20, b.y0 - 14], [b.cx + 46, b.y0 - 6], [b.cx + 10, b.y0 + 100], [b.cx + 4, b.y0 + 96]]); fillLine(g, "#e9e4d8", 3);
  line(g, [[b.cx + 8, b.y0 + 120], [b.cx + 2, b.y1 + 10]], 3, "rgba(120,110,90,0.5)");
  g.fillStyle = "#e9e4d8"; g.fillRect(b.x0 - 30, b.y0 + 124, b.w + 60, 14); line(g, [[b.x0 - 30, b.y0 + 124], [b.x1 + 30, b.y0 + 124]], 2.4); line(g, [[b.x0 - 30, b.y0 + 138], [b.x1 + 30, b.y0 + 138]], 2.4);
  ell(g, b.cx + 18, b.y0 + 131, 10, 8, "#e9e4d8", 2.4); line(g, [[b.cx + 16, b.y0 + 138], [b.cx + 10, b.y0 + 176]], 6, FC); line(g, [[b.cx + 16, b.y0 + 138], [b.cx + 10, b.y0 + 176]], 3, "#e9e4d8"); line(g, [[b.cx + 22, b.y0 + 138], [b.cx + 30, b.y0 + 170]], 6, FC); line(g, [[b.cx + 22, b.y0 + 138], [b.cx + 30, b.y0 + 170]], 3, "#e9e4d8");
  g.save(); g.fillStyle = "#c9a23a"; g.font = "italic bold 15px serif"; g.textAlign = "center"; g.fillText("VIP", b.cx - 34, b.y0 + 72); g.restore(); };
OUTFIT.poloVip = (g, b, o) => { // cliente VIP: polo rosa, suéter amarrado nas costas, crachá VIP
  BASE._(g, b, { ...o, outfit: "poloVip" });
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 6], [b.cx + s * 32, b.y0 - 8], [b.cx + s * 26, b.y0 + 22]]); fillLine(g, mulc(corTop(o), 0.9), 2.5); }
  for (const k of [24, 44]) ell(g, b.cx, b.y0 + k, 3.6, 3.6, "#fff", 1.6);
  line(g, qc([b.x0 - 10, b.y0 + 10], [b.cx, b.y0 + 54], [b.x1 + 10, b.y0 + 10]), 16, FC); line(g, qc([b.x0 - 10, b.y0 + 10], [b.cx, b.y0 + 54], [b.x1 + 10, b.y0 + 10]), 11, "#8fc1e8");
  for (const s of [-1, 1]) { line(g, qc([b.cx + s * 6, b.y0 + 50], [b.cx + s * 14, b.y0 + 80], [b.cx + s * 8, b.y0 + 104]), 13, FC); line(g, qc([b.cx + s * 6, b.y0 + 50], [b.cx + s * 14, b.y0 + 80], [b.cx + s * 8, b.y0 + 104]), 8, "#8fc1e8"); }
  P(g, [[b.cx + 26, b.y0 + 110], [b.cx + 54, b.y0 + 110], [b.cx + 54, b.y0 + 146], [b.cx + 26, b.y0 + 146]]); fillLine(g, "#1d1a22", 2.5); g.save(); g.fillStyle = "#e5c158"; g.font = "bold 11px sans-serif"; g.textAlign = "center"; g.fillText("VIP", b.cx + 40, b.y0 + 132); g.restore(); };
OUTFIT.blusa = (g, b, o) => { // Helena sem jaleco (Ep. 8): camisa social rosa, gola, botões e o tubinho no bolso
  BASE._(g, b, { ...o, outfit: "blusa" }); const c = corTop(o);
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 6], [b.cx + s * 36, b.y0 - 8], [b.cx + s * 28, b.y0 + 26]]); fillLine(g, mulc(c, 1.12), 2.5); }
  for (const k of [46, 82, 118, 154]) ell(g, b.cx, b.y0 + k, 4, 4, "#f6efe0", 1.8); line(g, [[b.cx + 4, b.y0 + 30], [b.cx + 4, b.y1 - 46]], 2, mulc(c, 0.8));
  P(g, [[b.cx + 20, b.y0 + 70], [b.cx + 48, b.y0 + 70], [b.cx + 48, b.y0 + 96], [b.cx + 20, b.y0 + 96]]); fillLine(g, mulc(c, 0.92), 2.2); line(g, [[b.cx + 34, b.y0 + 56], [b.cx + 34, b.y0 + 82]], 5, "#e8f6ff"); };

// ---------- costas de cada roupa ----------
const COSTAS = {
  bombeiro: (g, b, o) => { BASE.bombeiro(g, b, o); g.save(); g.fillStyle = "#f5d23a"; g.font = "bold 17px sans-serif"; g.textAlign = "center"; g.fillText("BOMBEIROS", b.cx, b.y0 + 70); g.font = "bold 12px sans-serif"; g.fillText(o.nome ?? "BALTAZAR", b.cx, b.y0 + 88); g.restore(); },
  lab: (g, b, o) => { BASE._(g, b, o); line(g, [[b.cx, b.y0 + 140], [b.cx, b.y1 + 10]], 3, "rgba(120,130,140,0.6)"); P(g, [[b.cx - 40, b.y0 + 120], [b.cx + 40, b.y0 + 120], [b.cx + 40, b.y0 + 134], [b.cx - 40, b.y0 + 134]]); fillLine(g, "#e9edf1", 2.4); for (const s of [-1, 1]) ell(g, b.cx + s * 32, b.y0 + 127, 4, 4, "#c9ced6", 1.6); },
  jalecoB: (g, b, o) => COSTAS.lab(g, b, o),
  hoodie: (g, b, o) => { BASE._(g, b, { ...o, outfit: "hoodie" }); const c = o.top ?? "#3f8f6f"; P(g, [...qc([b.cx - 56, b.y0 - 6], [b.cx, b.y0 + 96], [b.cx + 56, b.y0 - 6])]); fillLine(g, mulc(c, 0.85), 3); line(g, qc([b.cx - 30, b.y0 + 10], [b.cx, b.y0 + 60], [b.cx + 30, b.y0 + 10]), 2.4, mulc(c, 0.65)); },
  couro: (g, b, o) => { BASE._(g, b, { ...o, outfit: "couro" }); P(g, sup(b.cx, b.y0 + 98, 46, 46, 2.2, 2.2)); fillLine(g, "#f5d23a", 3);
    P(g, [[b.cx - 22, b.y0 + 84], [b.cx - 12, b.y0 + 66], [b.cx, b.y0 + 80], [b.cx + 12, b.y0 + 66], [b.cx + 22, b.y0 + 84]]); fillLine(g, "#e0242a", 2.2);
    ell(g, b.cx, b.y0 + 104, 14, 14, "#2b2422", 3); ell(g, b.cx, b.y0 + 104, 5, 5, "#9aa3ad", 0);
    g.save(); g.fillStyle = FC; g.font = "bold 11px sans-serif"; g.textAlign = "center"; g.fillText("REI DO", b.cx, b.y0 + 128); g.fillText("CORREDOR", b.cx, b.y0 + 140); g.restore();
    g.fillStyle = mulc(corTop(o), 0.75); g.fillRect(b.x0 - 30, b.y1 - 64, b.w + 60, 14); },
  coach: (g, b, o) => { BASE._(g, b, { ...o, outfit: "coach" }); line(g, [[b.cx, b.y0 + 20], [b.cx, b.y1 + 10]], 2.6, "rgba(0,0,0,0.3)"); line(g, [[b.cx, b.y1 - 60], [b.cx, b.y1 + 10]], 4, FC);
    for (const [x, y] of [[-40, 60], [44, 130], [-30, 180], [36, 40]]) { line(g, [[b.cx + x - 7, b.y0 + y], [b.cx + x + 7, b.y0 + y]], 2.5, "#e9d8ff"); line(g, [[b.cx + x, b.y0 + y - 7], [b.cx + x, b.y0 + y + 7]], 2.5, "#e9d8ff"); }
    g.save(); g.fillStyle = "#e5c158"; g.font = "bold 13px sans-serif"; g.textAlign = "center"; g.fillText("#MINDSET", b.cx, b.y0 + 96); g.restore(); },
  terno: (g, b, o) => { BASE._(g, b, { ...o, outfit: "terno" }); line(g, [[b.cx, b.y0 + 20], [b.cx, b.y1 + 10]], 2.6, "rgba(255,255,255,0.12)"); line(g, [[b.cx, b.y1 - 60], [b.cx, b.y1 + 10]], 4, "#000"); },
  habito: (g, b, o) => { BASE._(g, b, { ...o, outfit: "habito" }); line(g, [[b.x0 - 30, b.y0 + 132], [b.x1 + 30, b.y0 + 128]], 6, "#f2ede2"); P(g, sup(b.cx, b.y0 + 130, 12, 9, 2, 2)); fillLine(g, "#f2ede2", 2.4); },
  vestidinho: (g, b, o) => { BASE.vestidinho(g, b, o); for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 84], [b.cx + s * 34, b.y0 + 70], [b.cx + s * 34, b.y0 + 100]]); fillLine(g, "#f08ac0", 2.4); } ell(g, b.cx, b.y0 + 84, 7, 7, "#f08ac0", 2.4); },
  roupao: (g, b, o) => { BASE.roupao(g, b, o); g.save(); g.fillStyle = "#c9a23a"; g.font = "italic bold 22px serif"; g.textAlign = "center"; g.fillText("Zona Segura", b.cx, b.y0 + 86); g.fillText("VIP", b.cx, b.y0 + 110); g.restore(); },
  entregador: (g, b, o) => { BASE._(g, b, { ...o, outfit: "entregador" }); ell(g, b.cx, b.y0 + 80, 24, 24, "#d2362b", 3); g.save(); g.fillStyle = "#fff3c4"; g.font = "bold 13px sans-serif"; g.textAlign = "center"; g.fillText("RAPIDINHO", b.cx, b.y0 + 128); g.restore(); },
};

// ---------- estados (dano) no corpo, dentro do recorte da roupa ----------
const LUGAR = (b, s) => ({ peito: [b.cx + 18 * s, b.y0 + 96], ombroE: [b.x0 + 30, b.y0 + 62], ombroD: [b.x1 - 30, b.y0 + 62], barriga: [b.cx - 10, b.y0 + 150], gola: [b.cx + 8, b.y0 + 24], lado: [b.x1 - 10, b.y0 + 140], barra: [b.cx - 30, b.y1 - 70], ladoE: [b.x0 + 10, b.y0 + 120] });
const danoCorpo = (g, b, o, d, R, view) => {
  const ls = LUGAR(b, 1), sujeira = (k, col) => { for (let i = 0; i < Math.round(9 * k); i++) { blobPath(g, b.x0 + R() * b.w, b.y0 + 30 + R() * (b.h - 30), 9 + R() * 16, R, 0.7); g.fillStyle = col; g.fill(); } };
  if (d.sujo) { sujeira(d.sujo, "rgba(110,78,48,0.28)"); const gr = g.createLinearGradient(0, b.y1 - 70, 0, b.y1); gr.addColorStop(0, "rgba(110,78,48,0)"); gr.addColorStop(1, `rgba(110,78,48,${0.4 * d.sujo})`); g.fillStyle = gr; g.fillRect(b.x0 - 40, b.y1 - 70, b.w + 80, 80); }
  if (d.fuligem) sujeira(d.fuligem, "rgba(35,35,40,0.32)");
  if (d.farinha) for (let i = 0; i < 40 * d.farinha; i++) ell(g, b.x0 + 10 + R() * (b.w - 20), b.y0 + 110 + R() * (b.h - 120), 2 + R() * 5, 2 + R() * 4, "rgba(255,255,255,0.75)", 0);
  if (d.acai) for (const [x, y, r] of [[b.cx - 24, b.y0 + 120, 15], [b.cx + 30, b.y0 + 150, 10], [b.cx - 6, b.y0 + 170, 7]]) { mancha(g, x, y, r, R, "#4a1a52", "#7c3a86", 2); escorrido(g, x + 2, y + r * 0.5, 20, 3, "#4a1a52"); }
  if (d.suor) { for (const s of [-1, 1]) ell(g, b.cx + s * (b.w / 2 - 6), b.y0 + 70, 22, 30, `rgba(20,10,10,${0.16 * d.suor})`, 0); P(g, [[b.cx - 26, b.y0 + 8], [b.cx + 26, b.y0 + 8], [b.cx, b.y0 + 66]]); g.fillStyle = `rgba(20,10,10,${0.12 * d.suor})`; g.fill(); }
  for (const r of d.rasgado ?? []) { const [x, y] = ls[r] ?? ls.peito; const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, k = i % 2 ? 0.55 : 1; pts.push([x + Math.cos(a) * 27 * k * (0.8 + R() * 0.4), y + Math.sin(a) * 21 * k * (0.8 + R() * 0.4)]); }
    P(g, pts); fillLine(g, mulc(PELE, 1.25), 2.4); clip(g, pts, () => ell(g, x - 4, y - 4, 10, 6, "rgba(255,255,255,0.12)", 0));
    for (let i = 0; i < 5; i++) { const a = R() * 6.28; line(g, [[x + Math.cos(a) * 18, y + Math.sin(a) * 13], [x + Math.cos(a) * 26, y + Math.sin(a) * 18 + 4]], 1.8, "rgba(255,255,255,0.55)"); } }
  for (const s of d.sangue ?? []) { const [x, y] = ls[s.onde] ?? null ?? [null, null]; if (x == null) continue; respingo(g, x, y, s.k ?? 1, R, true); if (s.grande) { mancha(g, x + 14, y + 26, 24 * s.k, R); escorrido(g, x + 6, y + 40, 40, 5); } }
  if (d.molhado) { g.fillStyle = `rgba(20,40,80,${0.22 * d.molhado})`; g.fillRect(b.x0 - 40, b.y0 - 30, b.w + 80, b.h + 60);
    for (let i = 0; i < 7; i++) { const x = b.x0 + 8 + R() * (b.w - 16), y = b.y0 + 20 + R() * (b.h - 60); line(g, [[x, y], [x + 1, y + 26 + R() * 30]], 3, "rgba(255,255,255,0.35)"); } }
  if (d.lodo) { const top = b.y1 - (b.h * (0.2 + 0.38 * d.lodo)); g.beginPath(); g.moveTo(b.x0 - 40, b.y1 + 20); for (let x = b.x0 - 40; x <= b.x1 + 40; x += 12) g.lineTo(x, top + Math.sin(x * 0.21) * 9 + R() * 10); g.lineTo(b.x1 + 40, b.y1 + 20); g.closePath();
    const gl = g.createLinearGradient(0, top, 0, b.y1); gl.addColorStop(0, "rgba(92,82,48,0.62)"); gl.addColorStop(1, "rgba(80,70,40,0.92)"); g.fillStyle = gl; g.fill(); g.lineWidth = 2.4; g.strokeStyle = FC; g.stroke();
    for (let i = 0; i < 5; i++) escorrido(g, b.x0 + 12 + R() * (b.w - 24), top + 4, 14 + R() * 26, 3.4, "rgba(80,70,40,0.9)");
    for (let i = 0; i < 6; i++) mancha(g, b.x0 + R() * b.w, top - 10 - R() * 70, 6 + R() * 8, R, "rgba(92,82,48,0.9)", LODO_B, 1.6);
    for (let i = 0; i < 4; i++) ell(g, b.x0 + 10 + R() * (b.w - 20), top + 20 + R() * 40, 8, 4, "rgba(150,160,90,0.5)", 0); }
  if (d.gelo) for (let i = 0; i < 6; i++) ell(g, b.x0 + R() * b.w, b.y0 + R() * 60, 10, 5, "rgba(220,240,255,0.75)", 1.5);
};
// ---------- estados nos braços e pernas ----------
const danoMembros = (g, geo, d, R, limb) => {
  const ante = (s) => { const c = geo.cot[s], m = geo.mao[s]; return c && m ? [(c[0] + m[0]) / 2, (c[1] + m[1]) / 2, Math.atan2(m[1] - c[1], m[0] - c[0])] : null; };
  for (const s of d.sangue ?? []) { const lado = /E$/.test(s.onde) ? -1 : 1, k = s.k ?? 1;
    if (/^mao/.test(s.onde) && geo.mao[lado]) { const [x, y] = geo.mao[lado]; for (let i = 0; i < 3; i++) ell(g, x - 8 + i * 8, y - 8 + R() * 6, 4.5 * k, 4 * k, SANGUE, 1.6); escorrido(g, x, y + 10, 16 * k, 3 * k); }
    if (/^braco/.test(s.onde) && ante(lado)) { const [x, y] = ante(lado); respingo(g, x, y, 0.8 * k, R); }
    if (/^perna/.test(s.onde) && geo.joe[lado]) { const [x, y] = geo.joe[lado]; respingo(g, x, y + 30, 0.8 * k, R); } }
  for (const m of d.mordida ?? []) { const lado = /E$/.test(m) ? -1 : 1, a = ante(lado); if (!a) continue; const [x, y] = a;
    mancha(g, x, y, 17, R); for (let i = 0; i < 8; i++) { const t = i / 8 * 6.283; ell(g, x + Math.cos(t) * 12, y + Math.sin(t) * 9, 3, 3, "#f6f0e0", 1.4); } escorrido(g, x - 2, y + 10, 34, 4); escorrido(g, x + 7, y + 8, 22, 3); }
  for (const c of d.curativo ?? []) { if (!/^braco/.test(c)) continue; const lado = /E$/.test(c) ? -1 : 1, a = ante(lado); if (!a) continue; const [x, y, ang] = a;
    g.save(); g.translate(x, y); g.rotate(ang); P(g, [[-26, -limb * 0.72], [26, -limb * 0.72], [26, limb * 0.72], [-26, limb * 0.72]]); fillLine(g, "#f4f1ea", 3);
    for (let i = -2; i <= 2; i++) line(g, [[i * 10 - 6, -limb * 0.7], [i * 10 + 6, limb * 0.7]], 1.6, "rgba(120,110,90,0.5)");
    if (!d.curado) { blobPath(g, 4, 0, 9, R); g.fillStyle = "rgba(138,22,32,0.85)"; g.fill(); } else { blobPath(g, 4, 0, 7, R); g.fillStyle = "rgba(150,90,170,0.55)"; g.fill(); } g.restore(); }
  for (const r of d.ralado ?? []) { const lado = /E$/.test(r) ? -1 : 1, a = ante(lado); if (!a) continue; const [x, y] = a; for (let i = 0; i < 4; i++) line(g, [[x - 12 + i * 6, y - 10], [x - 4 + i * 6, y + 12]], 2.4, SANGUE_B); }
  if (d.pulsos) for (const s of [-1, 1]) { const m = geo.mao[s]; if (m) ell(g, m[0], m[1] - 16, 14, 5, "rgba(170,60,80,0.75)", 1.4); }
  if (d.molhado) for (const s of [-1, 1]) { const m = geo.mao[s]; if (!m) continue; for (let i = 0; i < 2; i++) { P(g, [[m[0] - 4 + i * 8, m[1] + 24 + i * 16], [m[0] + i * 8, m[1] + 14 + i * 16], [m[0] + 4 + i * 8, m[1] + 24 + i * 16], [m[0] + i * 8, m[1] + 30 + i * 16]]); fillLine(g, "#9fd4f5", 1.6); } }
};
const lodoPernas = (g, geo, d, limb) => { for (const s of [-1, 1]) { const k = geo.joe[s], f = geo.pe[s]; if (!k || !f) continue; const m = [(k[0] + f[0]) / 2, (k[1] + f[1]) / 2 - 20 * d.lodo];
  limbStroke(g, [m, [(m[0] + f[0]) / 2, (m[1] + f[1]) / 2], f], limb * 1.08, limb, LODO); for (let i = 0; i < 3; i++) ell(g, m[0] + (i - 1) * 8, m[1] + 4, 4, 7, LODO, 1.2); ell(g, f[0] + 10, f[1] - 2, 22, 9, "rgba(92,82,48,0.8)", 0); } };
// ---------- estados no rosto ----------
const danoCabeca = (g, hcx, hcy, d, R, view, hp) => {
  const fx = view === "perfil" ? hcx + 40 : view === "tres" ? hcx + 22 : hcx;
  g.save(); P(g, hp); g.clip();
  if (d.palidez) { g.fillStyle = `rgba(150,165,180,${0.24 * d.palidez})`; g.fillRect(hcx - 120, hcy - 120, 240, 240); if (view !== "costas") for (const s of [-1, 1]) ell(g, fx + s * 32, hcy + 20, 16, 6, `rgba(90,80,110,${0.5 * d.palidez})`, 0); }
  if (d.sujo || d.fuligem) { const col = d.fuligem ? "rgba(35,35,40,0.30)" : "rgba(110,78,48,0.30)"; blobPath(g, fx - 48, hcy + 40, 18, R); g.fillStyle = col; g.fill(); blobPath(g, fx + 60, hcy - 60, 12, R); g.fill(); }
  if (d.lodo) for (let i = 0; i < 5; i++) mancha(g, hcx - 70 + R() * 140, hcy - 20 + R() * 90, 6 + R() * 8, R, "rgba(92,82,48,0.85)", null, 1.4);
  if (d.molhado) { for (let i = 0; i < 6; i++) { const x = hcx - 70 + R() * 140, y = hcy - 50 + R() * 100; P(g, [[x - 4, y], [x, y - 9], [x + 4, y], [x, y + 5]]); fillLine(g, "rgba(190,230,255,0.9)", 1.4); } line(g, qc([hcx - 60, hcy - 70], [hcx - 40, hcy - 86], [hcx - 10, hcy - 88]), 5, "rgba(255,255,255,0.55)"); }
  if (d.gelo && view !== "costas") for (const s of [-1, 1]) for (let i = 0; i < 4; i++) P(g, [[fx + s * (14 + i * 10), hcy - 56], [fx + s * (18 + i * 10), hcy - 40], [fx + s * (22 + i * 10), hcy - 56]]), fillLine(g, "#dff4ff", 1.6);
  g.restore();
  for (const s of d.sangue ?? []) { if (view === "costas") continue;
    if (s.onde === "rosto") respingo(g, fx + 50 * (s.lado ?? 1), hcy + 30, 0.7 * (s.k ?? 1), R);
    if (s.onde === "testa") { line(g, [[fx - 34, hcy - 64], [fx - 2, hcy - 54]], 5, SANGUE); escorrido(g, fx - 20, hcy - 58, 50, 3.4); escorrido(g, fx - 6, hcy - 54, 26, 2.6); }
    if (s.onde === "boca") { escorrido(g, fx + 22, hcy + 50, 34, 4); ell(g, fx + 4, hcy + 52, 16, 6, SANGUE, 0); } }
  for (const c of d.curativo ?? []) { if (c === "testa") { const y = hcy - 62; P(g, [[hcx - 101, y + 6], ...qc([hcx - 101, y + 6], [hcx, y - 14], [hcx + 101, y + 6]), [hcx + 98, y + 34], ...qc([hcx + 98, y + 34], [hcx, y + 14], [hcx - 98, y + 34])]); fillLine(g, "#f4f1ea", 4);
      for (let i = -3; i <= 3; i++) line(g, [[hcx + i * 26 - 6, y - 2], [hcx + i * 26 + 6, y + 26]], 1.6, "rgba(120,110,90,0.5)"); if (view !== "costas") { blobPath(g, fx - 26, y + 12, 10, R); g.fillStyle = "rgba(138,22,32,0.8)"; g.fill(); } }
    if (c === "bochecha" && view !== "costas") { g.save(); g.translate(fx + 54, hcy + 34); g.rotate(-0.5); for (const r of [0, Math.PI / 2]) { g.save(); g.rotate(r); P(g, sup(0, 0, 22, 8, 2.4, 2.4)); fillLine(g, "#e9c9a0", 2.4); g.restore(); } g.restore(); } }
  if (d.ralado && view !== "costas") for (let i = 0; i < 4; i++) line(g, [[fx - 70 + i * 6, hcy + 24], [fx - 60 + i * 6, hcy + 44]], 2.4, SANGUE_B);
  if (d.cicatriz && view !== "costas") ell(g, fx + 56, hcy + 36, 12, 6, "rgba(150,90,170,0.6)", 0);
  if (d.suor && view !== "costas") for (const [dx, dy, s] of [[-80, -34, 1], [78, -10, 0.8], [66, -64, 0.7]].slice(0, 1 + Math.round(2 * d.suor))) { const x = fx + dx, y = hcy + dy; P(g, [[x, y - 13 * s], [x - 8 * s, y + 3 * s], [x, y + 11 * s], [x + 8 * s, y + 3 * s]]); fillLine(g, "#8fd0f5", 3, FC); }
};

// ---------- rosto de perfil ----------
const faceLado = (g, cx, cy, expr, o, opts, hp) => { const F = FACES[expr] ?? FACES.neutral, ex = cx + 58, ey = cy - 14;
  g.save(); g.translate(ex, ey); g.scale(1.05, 1.2); EYES[opts.blink ? "dash" : F.eyes[1]](g, 0, 0, 1); g.restore();
  const [di, dout, arch] = F.brows[1], by = ey - 46; line(g, qc([ex - 18, by + di], [ex + 2, by - arch - 2], [ex + 24, by + dout]), 8, o.browCol ?? FC);
  g.save(); P(g, hp); g.clip(); const mk = opts.talk ? ((TALKM[F.mouth] ?? ["small", "o"])[opts.talk > 0.5 ? 1 : 0]) : F.mouth;
  g.save(); g.translate(cx + 74, cy + 34); g.scale(0.62, 1.15); RMOUTH[mk](g, 0, 0); g.restore();
  if (o.moustache) { P(g, [...qc([cx + 50, cy + 22], [cx + 76, cy + 12], [cx + 104, cy + 22]), [cx + 104, cy + 34], ...qc([cx + 96, cy + 30], [cx + 70, cy + 30], [cx + 50, cy + 34])]); fillLine(g, typeof o.moustache === "string" ? o.moustache : "#2b1f1c", 3, FC); }
  if (o.goatee) { P(g, [[cx + 64, cy + 56], [cx + 84, cy + 56], [cx + 80, cy + 76], [cx + 72, cy + 82]]); fillLine(g, o.goatee, 3, FC); }
  g.restore(); if (F.sweat) { P(g, [[cx - 20, cy - 52], [cx - 28, cy - 36], [cx - 20, cy - 28], [cx - 12, cy - 36]]); fillLine(g, "#8fd0f5", 3.5, FC); } };

// ---------- cabelos, chapéus e véu novos ----------
HATS.careca = (g, cx, cy, o) => { ell(g, cx - 38, cy - 62, 22, 10, "rgba(255,255,255,0.85)", 0, -0.5); ell(g, cx - 58, cy - 40, 6, 4, "rgba(255,255,255,0.7)", 0); };
HATS.calvo = (g, cx, cy, o) => { const c = o.hair ?? "#b9b4ad"; for (const s of [-1, 1]) { const pts = [...qc([cx + s * 104, cy + 10], [cx + s * 110, cy - 40], [cx + s * 90, cy - 70]), ...qc([cx + s * 90, cy - 70], [cx + s * 76, cy - 30], [cx + s * 86, cy + 12])]; softShade(g, pts, cx + s * 96, cy - 30, 40, c, mulc(c, 0.75)); P(g, pts); fillLine(g, null, 5);
    for (let k = 0; k < 3; k++) line(g, qc([cx + s * (84 + k * 6), cy - 50 + k * 18], [cx + s * (94 + k * 4), cy - 40 + k * 18], [cx + s * (98 + k * 2), cy - 26 + k * 18]), 2, mulc(c, 0.7)); }
  for (let i = -2; i <= 2; i++) line(g, qc([cx + i * 18 - 14, cy - 76 + Math.abs(i) * 4], [cx + i * 18, cy - 88 + Math.abs(i) * 3], [cx + i * 18 + 16, cy - 80 + Math.abs(i) * 4]), 3, c); };
HATS.capFe = (g, cx, cy, o) => { HATS.cap(g, cx, cy, o); g.save(); g.translate(cx, cy); g.rotate(-7 * D2R); g.fillStyle = "#fff"; g.font = "bold 17px sans-serif"; g.textAlign = "center"; g.fillText(o.capTxt ?? "FÉ EM DEUS", -2, -88); g.restore();
  if (o.hair) for (const s of [-1, 1]) { const pts = [...qc([cx + s * 82, cy - 62], [cx + s * 112, cy - 40], [cx + s * 104, cy + 2]), [cx + s * 96, cy - 10], [cx + s * 94, cy + 8], ...qc([cx + s * 88, cy - 8], [cx + s * 82, cy - 34], [cx + s * 74, cy - 58])]; softShade(g, pts, cx + s * 92, cy - 30, 40, o.hair, mulc(o.hair, 0.78)); P(g, pts); fillLine(g, null, 4); } };
HATS.capAberto = (g, cx, cy, o) => { // capacete aberto de moto (Jairzão com câmera; Toninho no Ep. 7)
  const c = o.hatCol ?? "#1d1a22", d = [[cx - 112, cy + 30], ...qc([cx - 112, cy + 30], [cx - 128, cy - 160], [cx, cy - 162]), ...qc([cx, cy - 162], [cx + 128, cy - 160], [cx + 112, cy + 30]), [cx + 92, cy + 34], ...qc([cx + 92, cy + 34], [cx + 96, cy - 66], [cx, cy - 72]), ...qc([cx, cy - 72], [cx - 96, cy - 66], [cx - 92, cy + 34])];
  softShade(g, d, cx, cy - 100, 120, c, mulc(c, 0.65)); clip(g, d, () => { g.fillStyle = o.faixa ?? "#e0242a"; g.fillRect(cx - 14, cy - 170, 28, 120); line(g, qc([cx - 100, cy - 90], [cx - 70, cy - 140], [cx - 20, cy - 150]), 7, "rgba(255,255,255,0.35)"); });
  inkRing(g, d, 10, 0.3, Math.PI * 0.5, FC); P(g, [...qc([cx - 96, cy - 70], [cx, cy - 92], [cx + 96, cy - 70]), [cx + 92, cy - 56], ...qc([cx + 92, cy - 56], [cx, cy - 76], [cx - 92, cy - 56])]); fillLine(g, "rgba(190,225,255,0.55)", 4);
  for (const s of [-1, 1]) ell(g, cx + s * 100, cy - 30, 9, 9, "#9aa3ad", 3);
  if (o.camera) { P(g, [[cx - 24, cy - 200], [cx + 24, cy - 200], [cx + 24, cy - 166], [cx - 24, cy - 166]]); fillLine(g, "#22232b", 4); ell(g, cx + 6, cy - 183, 10, 10, "#3a6ea5", 3); ell(g, cx + 4, cy - 186, 3, 3, "#fff", 0); ell(g, cx - 15, cy - 192, 3, 3, "#e0242a", 0); P(g, [[cx - 8, cy - 166], [cx + 8, cy - 166], [cx + 6, cy - 156], [cx - 6, cy - 156]]); fillLine(g, "#555", 2.5); }
  if (o.adesivo) { ell(g, cx + 62, cy - 110, 16, 16, "#f5d23a", 3); g.save(); g.fillStyle = FC; g.font = "bold 10px sans-serif"; g.textAlign = "center"; g.fillText("REI", cx + 62, cy - 106); g.restore(); } };
HATS.veu = (g, cx, cy, o) => { const c = o.hatCol ?? "#2f5f9e"; // véu azul emoldurando o rosto + touca branca
  const d = [[cx - 118, cy + 46], ...qc([cx - 118, cy + 46], [cx - 132, cy - 150], [cx, cy - 154]), ...qc([cx, cy - 154], [cx + 132, cy - 150], [cx + 118, cy + 46]), [cx + 100, cy + 46], ...qc([cx + 100, cy + 46], [cx + 104, cy - 70], [cx, cy - 76]), ...qc([cx, cy - 76], [cx - 104, cy - 70], [cx - 100, cy + 46])];
  softShade(g, d, cx, cy - 90, 130, c, mulc(c, 0.62)); clip(g, d, () => { for (let i = -3; i <= 3; i++) line(g, qc([cx + i * 30, cy - 150], [cx + i * 38, cy - 80], [cx + i * 44, cy + 50]), 2.4, mulc(c, 0.75)); line(g, qc([cx - 80, cy - 120], [cx - 30, cy - 146], [cx + 20, cy - 146]), 6, "rgba(255,255,255,0.25)"); }); inkRing(g, d, 10, 0.3, Math.PI * 0.5, FC);
  const t = [[cx - 102, cy + 40], ...qc([cx - 102, cy + 40], [cx - 108, cy - 70], [cx, cy - 78]), ...qc([cx, cy - 78], [cx + 108, cy - 70], [cx + 102, cy + 40]), [cx + 90, cy + 40], ...qc([cx + 90, cy + 40], [cx + 92, cy - 50], [cx, cy - 58]), ...qc([cx, cy - 58], [cx - 92, cy - 50], [cx - 90, cy + 40])];
  P(g, t); fillLine(g, "#fbfaf6", 4); };
HAIR_BEHIND.veu = (g, cx, cy, o) => { const c = o.hatCol ?? "#2f5f9e", pts = [[cx - 112, cy - 20], [cx + 112, cy - 20], [cx + 124, cy + 136], ...qc([cx + 124, cy + 136], [cx, cy + 150], [cx - 124, cy + 136])]; softShade(g, pts, cx, cy + 60, 130, mulc(c, 0.9), mulc(c, 0.55)); P(g, pts); fillLine(g, null); };
HATS.marias = (g, cx, cy, o) => { HATS.hair(g, cx, cy, o); for (const s of [-1, 1]) { const x = cx + s * 96, y = cy - 40; for (const r of [-1, 1]) { P(g, [[x, y], [x + s * 26, y + r * 16], [x + s * 22, y - r * 4]]); fillLine(g, o.laco ?? "#f08ac0", 3); } ell(g, x, y, 7, 7, mulc(o.laco ?? "#f08ac0", 0.85), 3); } };
HAIR_BEHIND.marias = (g, cx, cy, o) => { for (const s of [-1, 1]) { const pts = [...qc([cx + s * 92, cy - 40], [cx + s * 150, cy + 10], [cx + s * 126, cy + 96]), ...qc([cx + s * 126, cy + 96], [cx + s * 104, cy + 30], [cx + s * 84, cy - 10])]; softShade(g, pts, cx + s * 120, cy + 30, 60, o.hair ?? "#3a2418", mulc(o.hair ?? "#3a2418", 0.7)); P(g, pts); fillLine(g, null); } };

// costas da cabeça: cabelo/chapéu vistos por trás
const cabeloCostas = (g, cx, cy, o, c, baixo = 40) => { const pts = [...qc([cx - 101, cy + 4], [cx - 120, cy - 126], [cx, cy - 122]), ...qc([cx, cy - 122], [cx + 120, cy - 126], [cx + 101, cy + 4]), ...qc([cx + 101, cy + 4], [cx + 60, cy + baixo + 18], [cx, cy + baixo]), ...qc([cx, cy + baixo], [cx - 60, cy + baixo + 18], [cx - 101, cy + 4])];
  softShade(g, pts, cx, cy - 60, 110, c, mulc(c, 0.7)); P(g, pts); fillLine(g, null, 5); for (const dx of [-50, -18, 16, 48]) line(g, qc([cx + dx * 0.4, cy - 110], [cx + dx, cy - 60], [cx + dx * 1.1, cy + baixo - 10]), 2.4, mulc(c, 0.72)); line(g, qc([cx - 50, cy - 96], [cx - 10, cy - 112], [cx + 40, cy - 100]), 4, mulc(c, 1.45)); };
const capCostas = (g, cx, cy, o) => { const c = o.hatCol ?? "#d9433a"; g.save(); g.translate(cx, cy - 14); g.rotate(4 * D2R);
  const dome = [[-82, -56], ...qc([-82, -56], [-90, -134], [0, -134]), ...qc([0, -134], [90, -134], [82, -56]), ...qc([82, -56], [0, -66], [-82, -56])]; softShade(g, dome, 0, -100, 90, c, mulc(c, 0.7)); inkRing(g, dome, 9, 0.3, Math.PI * 0.5, FC);
  P(g, [...qc([-30, -58], [0, -100], [30, -58]), [-30, -58]]); fillLine(g, o.rabo ? (o.hair ?? "#6b3a22") : "#f8f6f2", 4); line(g, [[-34, -62], [34, -62]], 7, mulc(c, 0.7)); ell(g, 0, -131, 9, 6, mulc(c, 0.85), 4); g.restore(); };
const HATS_COSTAS = {
  cap: (g, cx, cy, o) => { if (o.nuca && o.rabo) cabeloCostas(g, cx, cy, o, o.nuca, 30); else if (o.nuca) { const c = mulc(o.nuca, 1.5), pts = [[cx - 98, cy - 62], ...qc([cx - 98, cy - 62], [cx, cy - 86], [cx + 98, cy - 62]), [cx + 94, cy - 40]]; for (let i = 8; i >= -8; i--) pts.push([cx + i * 11.6, cy - 38 + (i % 2 ? 8 : 0) - Math.abs(i) * 1.2]); pts.push([cx - 94, cy - 40]); softShade(g, pts, cx, cy - 60, 100, c, mulc(c, 0.75)); P(g, pts); fillLine(g, null, 4); } capCostas(g, cx, cy, o); },
  capFe: (g, cx, cy, o) => HATS_COSTAS.cap(g, cx, cy, { ...o, nuca: o.hair ? mulc(o.hair, 0.6) : null }),
  hair: (g, cx, cy, o) => cabeloCostas(g, cx, cy, o, o.hair ?? "#3a2a22"),
  gamer: (g, cx, cy, o) => { cabeloCostas(g, cx, cy, o, o.hair ?? "#2a1a14"); line(g, qc([cx - 104, cy - 20], [cx, cy - 170], [cx + 104, cy - 20], 20), 16, FC); line(g, qc([cx - 104, cy - 20], [cx, cy - 170], [cx + 104, cy - 20], 20), 9, "#36d1c4"); for (const s of [-1, 1]) { P(g, sup(cx + s * 104, cy - 4, 22, 34, 2.4, 2.4)); fillLine(g, "#22232b", 6, FC); } },
  bun: (g, cx, cy, o) => { cabeloCostas(g, cx, cy, o, o.hair ?? "#a29c96"); ell(g, cx, cy - 104, 42, 36, o.hair ?? "#a29c96", 5); line(g, qc([cx - 26, cy - 110], [cx, cy - 124], [cx + 26, cy - 110]), 3, mulc(o.hair ?? "#a29c96", 0.7)); line(g, [[cx - 30, cy - 90], [cx + 36, cy - 128]], 5, "#c9a23a"); },
  slick: (g, cx, cy, o) => { cabeloCostas(g, cx, cy, o, o.hair ?? "#1d1714", 30); for (const dx of [-40, 0, 40]) line(g, qc([cx + dx, cy - 110], [cx + dx * 1.2, cy - 50], [cx + dx * 0.9, cy + 20]), 3.5, "#8a8aa8"); },
  lenco: (g, cx, cy, o) => { const c = o.hatCol ?? "#2f8fd0"; const d = [[cx - 106, cy + 20], ...qc([cx - 106, cy + 20], [cx - 116, cy - 138], [cx, cy - 136]), ...qc([cx, cy - 136], [cx + 116, cy - 138], [cx + 106, cy + 20]), ...qc([cx + 106, cy + 20], [cx, cy + 40], [cx - 106, cy + 20])];
    softShade(g, d, cx, cy - 60, 110, c, mulc(c, 0.7)); clip(g, d, () => { for (let i = 0; i < 18; i++) ell(g, cx - 96 + (i * 47) % 192, cy - 120 + ((i * 29) % 150), 6, 6, "#f6efe0", 0); }); inkRing(g, d, 9, 0.3, Math.PI * 0.5, FC);
    ell(g, cx, cy + 30, 16, 14, mulc(c, 0.85), 5); for (const s of [-1, 1]) { P(g, [[cx, cy + 30], [cx + s * 30, cy + 80], [cx + s * 10, cy + 84]]); fillLine(g, mulc(c, 0.9), 5); } },
  bombeiro: (g, cx, cy, o) => { P(g, [[cx - 96, cy - 30], [cx + 96, cy - 30], [cx + 104, cy + 64], [cx - 104, cy + 64]]); fillLine(g, "#2b2f3d", 6); g.fillStyle = "#f5d23a"; g.fillRect(cx - 100, cy + 30, 200, 12); HATS.hardhat(g, cx, cy, { ...o, hatCol: o.hatCol ?? "#c8322b" }); },
  turbante: (g, cx, cy, o) => HATS.turbante(g, cx, cy, o),
  bike: (g, cx, cy, o) => { cabeloCostas(g, cx, cy, o, o.hair ?? "#2a1a14"); HATS.bike(g, cx, cy, o); },
  capAberto: (g, cx, cy, o) => { const c = o.hatCol ?? "#1d1a22", d = [[cx - 112, cy + 40], ...qc([cx - 112, cy + 40], [cx - 128, cy - 160], [cx, cy - 162]), ...qc([cx, cy - 162], [cx + 128, cy - 160], [cx + 112, cy + 40]), ...qc([cx + 112, cy + 40], [cx, cy + 56], [cx - 112, cy + 40])];
    softShade(g, d, cx, cy - 80, 130, c, mulc(c, 0.65)); clip(g, d, () => { g.fillStyle = o.faixa ?? "#e0242a"; g.fillRect(cx - 14, cy - 170, 28, 240); }); inkRing(g, d, 10, 0.3, Math.PI * 0.5, FC);
    if (o.adesivo) { P(g, sup(cx, cy - 40, 54, 22, 2.4, 2.4)); fillLine(g, "#f5d23a", 3); g.save(); g.fillStyle = FC; g.font = "bold 15px sans-serif"; g.textAlign = "center"; g.fillText("RAIZ", cx, cy - 34); g.restore(); }
    if (o.camera) { P(g, [[cx - 24, cy - 200], [cx + 24, cy - 200], [cx + 24, cy - 166], [cx - 24, cy - 166]]); fillLine(g, "#22232b", 4); } },
  veu: (g, cx, cy, o) => { const c = o.hatCol ?? "#2f5f9e", pts = [[cx - 112, cy + 10], ...qc([cx - 112, cy + 10], [cx - 124, cy - 150], [cx, cy - 152]), ...qc([cx, cy - 152], [cx + 124, cy - 150], [cx + 112, cy + 10]), [cx + 140, cy + 150], ...qc([cx + 140, cy + 150], [cx, cy + 176], [cx - 140, cy + 150])];
    softShade(g, pts, cx, cy, 160, c, mulc(c, 0.6)); clip(g, pts, () => { for (let i = -3; i <= 3; i++) line(g, qc([cx + i * 30, cy - 146], [cx + i * 38, cy], [cx + i * 46, cy + 170]), 2.4, mulc(c, 0.75)); }); inkRing(g, pts, 10, 0.3, Math.PI * 0.5, FC); },
  careca: (g, cx, cy, o) => { ell(g, cx + 30, cy - 62, 20, 9, "rgba(255,255,255,0.8)", 0, 0.5); for (const k of [0, 1]) line(g, qc([cx - 40, cy + 56 + k * 12], [cx, cy + 62 + k * 12], [cx + 40, cy + 56 + k * 12]), 3.5, "rgba(120,100,90,0.5)"); },
  calvo: (g, cx, cy, o) => { const c = o.hair ?? "#b9b4ad", pts = [[cx - 104, cy - 40], ...qc([cx - 104, cy - 40], [cx, cy - 20], [cx + 104, cy - 40]), [cx + 100, cy + 14], ...qc([cx + 100, cy + 14], [cx, cy + 48], [cx - 100, cy + 14])]; softShade(g, pts, cx, cy, 100, c, mulc(c, 0.75)); P(g, pts); fillLine(g, null, 5);
    for (let i = -3; i <= 3; i++) line(g, qc([cx + i * 26, cy - 30], [cx + i * 28, cy - 6], [cx + i * 26, cy + 24]), 2, mulc(c, 0.72)); ell(g, cx - 30, cy - 70, 22, 10, "rgba(255,255,255,0.7)", 0, 0.3); },
  marias: (g, cx, cy, o) => { cabeloCostas(g, cx, cy, o, o.hair ?? "#3a2418"); line(g, [[cx, cy - 120], [cx, cy + 30]], 3, mulc(o.hair ?? "#3a2418", 0.6)); },
  rabo: (g, cx, cy, o) => cabeloCostas(g, cx, cy, o, o.hair ?? "#6b3a22"),
};
const HAIR_COSTAS_FRENTE = { // coisas que ficam por cima do corpo quando vistas de costas (rabo, marias, véu)
  rabo: (g, cx, cy, o) => { const c = o.hair ?? "#6b3a22", y0 = o.hat ? cy - 74 : cy - 60, pts = [...qc([cx - 20, y0], [cx - 46, y0 + 70], [cx - 10, y0 + 130]), ...qc([cx - 10, y0 + 130], [cx + 20, y0 + 170], [cx + 6, y0 + 206]), ...qc([cx + 6, y0 + 206], [cx + 40, y0 + 150], [cx + 22, y0 + 100]), ...qc([cx + 22, y0 + 100], [cx + 34, y0 + 40], [cx + 20, y0])];
    softShade(g, pts, cx, y0 + 80, 80, c, mulc(c, 0.7)); P(g, pts); fillLine(g, null, 5); for (const dx of [-8, 6]) line(g, qc([cx + dx, y0 + 20], [cx + dx - 10, y0 + 90], [cx + dx + 4, y0 + 170]), 2.4, mulc(c, 0.7)); ell(g, cx, y0 + 6, 22, 12, "#e0413a", 4); },
  marias: (g, cx, cy, o) => { for (const s of [-1, 1]) { const pts = [...qc([cx + s * 70, cy - 30], [cx + s * 130, cy + 20], [cx + s * 110, cy + 110]), ...qc([cx + s * 110, cy + 110], [cx + s * 88, cy + 40], [cx + s * 58, cy - 6])]; softShade(g, pts, cx + s * 100, cy + 40, 60, o.hair ?? "#3a2418", mulc(o.hair ?? "#3a2418", 0.7)); P(g, pts); fillLine(g, null, 5); ell(g, cx + s * 70, cy - 20, 12, 10, o.laco ?? "#f08ac0", 3.5); } },
  pigtails: (g, cx, cy, o) => HAIR_BEHIND.pigtails(g, cx, cy, o),
};
const FIT3 = { cap: [14, 1], capFe: [14, 1], fedora: [30, 0.9], hardhat: [28, 0.84], straw: [30, 0.95], pilot: [16, 0.86], beanie: [26, 0.84], tophat: [24, 0.95], hair: [10, 1], bun: [10, 1], long: [10, 1], pigtails: [10, 1], spiky: [6, 1], curly: [10, 1], marias: [10, 1] };

// ---------- bolsa Rapidinho (com o lenço azul da Vó a partir do Ep. 5) ----------
const lencoNo = (g, x, y, s = 1) => { const c = "#2f8fd0"; ell(g, x, y, 13 * s, 11 * s, mulc(c, 0.85), 3.5); for (const k of [-1, 1]) { P(g, [[x, y + 6 * s], [x + k * 18 * s, y + 44 * s], [x + k * 4 * s, y + 40 * s]]); fillLine(g, c, 3.5); } for (let i = 0; i < 4; i++) ell(g, x - 8 + i * 6, y + 20 + (i % 2) * 10, 2.2, 2.2, "#f6efe0", 0); };
const bolsa3 = (g, o, top, view, BW, frente) => { const c = o.bag;
  if (view === "perfil") { if (frente) return; P(g, [[-BW - 74, top - 40], [-BW + 22, top - 40], [-BW + 22, top + 150], [-BW - 70, top + 150]]); fillLine(g, c, 9, FC); P(g, [[-BW - 74, top - 40], [-BW + 22, top - 40], [-BW + 22, top - 8], [-BW - 74, top - 8]]); fillLine(g, mulc(c, 0.8), 5, FC); return; }
  if (view === "costas") { if (!frente) return; P(g, [[-104, top - 40], [104, top - 40], [100, top + 150], [-100, top + 150]]); fillLine(g, c, 11, FC);
    P(g, [[-104, top - 40], [104, top - 40], [104, top - 6], [-104, top - 6]]); fillLine(g, mulc(c, 0.8), 6, FC); line(g, [[-96, top - 4], [96, top - 4]], 3, "rgba(255,255,255,0.35)");
    ell(g, 0, top + 62, 34, 34, "#f2a81d", 5); P(g, [[-6, top + 36], [8, top + 36], [-2, top + 60], [12, top + 60], [-12, top + 92], [-2, top + 66], [-16, top + 66]]); fillLine(g, "#fff3c4", 3, FC);
    g.save(); g.fillStyle = "#fff3c4"; g.font = "bold 26px sans-serif"; g.textAlign = "center"; g.fillText("RAPIDINHO", 0, top + 128); g.restore(); if (o.lencoBolsa) lencoNo(g, 84, top + 4, 1.1); return; }
  if (frente) { if (o.lencoBolsa) lencoNo(g, view === "tres" ? 36 : -46, top + 30); return; }
  g.save(); if (view === "tres") g.translate(-26, 0); P(g, [[-104, top - 40], [104, top - 40], [100, top + 150], [-100, top + 150]]); fillLine(g, c, 11, FC); P(g, [[-104, top - 40], [104, top - 40], [104, top - 6], [-104, top - 6]]); fillLine(g, mulc(c, 0.8), 6, FC);
  g.save(); g.fillStyle = "#fff3c4"; g.font = "bold 26px sans-serif"; g.textAlign = "center"; g.fillText("RAPIDINHO", 0, top - 14); g.restore(); g.restore(); };
const alcas = (g, b, o, view) => { if (!o.bag || view === "costas") return; const c = mulc(o.bag, 0.82); for (const s of view === "perfil" ? [1] : [-1, 1]) { const x0 = view === "perfil" ? 4 : b.cx + s * (b.w / 2 - 20) + (view === "tres" ? 8 : 0);
  P(g, [[x0 - 9, b.y0 - 20], [x0 + 9, b.y0 - 20], [x0 + 12 - s * 6, b.y0 + 120], [x0 - 6 - s * 6, b.y0 + 120]]); fillLine(g, c, 3); g.setLineDash([5, 4]); line(g, [[x0, b.y0 - 10], [x0 + 3 - s * 6, b.y0 + 116]], 1.6, "rgba(255,255,255,0.45)"); g.setLineDash([]);
  P(g, [[x0 - 8, b.y0 + 86], [x0 + 12, b.y0 + 86], [x0 + 12, b.y0 + 100], [x0 - 8, b.y0 + 100]]); fillLine(g, "#c9ced6", 2.2); } };

// ---------- props novos ----------
Object.assign(PROPS, {
  px: (g, x, y) => { P(g, sup(x, y - 18, 16, 30, 3, 3)); fillLine(g, "#2a2a30", 3.5); for (let i = 0; i < 4; i++) line(g, [[x - 9, y - 34 + i * 7], [x + 9, y - 34 + i * 7]], 2, "#555"); P(g, [[x - 6, y - 52], [x + 6, y - 52], [x + 6, y - 46], [x - 6, y - 46]]); fillLine(g, "#e0242a", 2);
    const p = []; for (let i = 0; i <= 30; i++) p.push([x + 14 + 8 * Math.sin(i * 1.3), y + 4 + i * 3]); line(g, p, 3, "#2a2a30"); },
  foto: (g, x, y) => { g.save(); g.translate(x, y - 30); g.rotate(-0.12); P(g, [[-26, -32], [26, -32], [26, 32], [-26, 32]]); fillLine(g, "#ffffff", 3); P(g, [[-20, -26], [20, -26], [20, 16], [-20, 16]]); fillLine(g, "#bfe3f5", 0);
    ell(g, 0, -10, 8, 8, "#f8f6f2", 1.6); P(g, [[-12, 10], [12, 10], [8, -1], [-8, -1]]); fillLine(g, "#f08ac0", 1.6); for (let i = -3; i <= 3; i++) line(g, [[i * 3, 4], [i * 5, 12]], 1.4, "#f8b8d8"); g.restore(); },
  desenho: (g, x, y) => { g.save(); g.translate(x + 10, y - 40); g.rotate(-0.08); P(g, [[-50, -36], [50, -36], [50, 36], [-50, 36]]); fillLine(g, "#fffdf4", 3);
    g.lineWidth = 3; g.strokeStyle = "#2f9a4a"; g.strokeRect(-36, -6, 34, 22); g.strokeStyle = "#e0242a"; g.strokeRect(-2, -14, 34, 30); g.fillStyle = "#e0242a"; g.font = "bold 8px sans-serif"; g.fillText("SAUDADE", 0, 6);
    for (const cx of [-26, 4, 24]) ell(g, cx, 20, 6, 6, "#2b2b2b", 1.5); ell(g, 36, -24, 9, 9, "#f5c43c", 0); line(g, [[-46, 28], [46, 28]], 2, "#777"); g.restore(); },
  guardaChuva: (g, x, y) => { line(g, [[x, y + 10], [x, y - 160]], 6, FC); line(g, qc([x, y + 10], [x + 6, y + 26], [x + 16, y + 18]), 5, FC);
    const d = [[x - 130, y - 150], ...qc([x - 130, y - 150], [x, y - 290], [x + 130, y - 150])]; for (let i = 0; i < 4; i++) d.push(...qc([x + 130 - i * 65, y - 150], [x + 130 - i * 65 - 32, y - 170], [x + 130 - (i + 1) * 65, y - 150], 6)); softShade(g, d, x, y - 200, 140, "#1d1a22", "#0b0a10"); P(g, d); fillLine(g, null, 6);
    for (const dx of [-65, 0, 65]) line(g, qc([x, y - 240], [x + dx * 0.6, y - 200], [x + dx, y - 154]), 2.4, "#45434f"); ell(g, x, y - 244, 5, 5, "#9aa3ad", 2); },
  spray: (g, x, y) => { const yy = y - 50; P(g, [[x - 18, yy - 40], [x + 18, yy - 40], [x + 18, yy + 46], [x - 18, yy + 46]]); fillLine(g, "#6b2fa0", 4); P(g, [[x - 18, yy - 10], [x + 18, yy - 10], [x + 18, yy + 24], [x - 18, yy + 24]]); fillLine(g, "#e5c158", 2.5);
    g.save(); g.fillStyle = FC; g.font = "bold 9px sans-serif"; g.textAlign = "center"; g.translate(x, 0); if (globalThis.TEXTO_ESPELHADO) g.scale(-1, 1); g.fillText("ZUMBI", 0, yy + 4); g.fillText("ZERO", 0, yy + 16); g.restore(); P(g, [[x - 8, yy - 56], [x + 8, yy - 56], [x + 8, yy - 40], [x - 8, yy - 40]]); fillLine(g, "#e5c158", 3); P(g, [[x + 8, yy - 54], [x + 18, yy - 52], [x + 18, yy - 46], [x + 8, yy - 46]]); fillLine(g, "#1d1a22", 2); },
  maquininha: (g, x, y) => { P(g, sup(x, y - 30, 20, 36, 3, 3)); fillLine(g, "#f2a81d", 3.5); P(g, [[x - 13, y - 58], [x + 13, y - 58], [x + 13, y - 40], [x - 13, y - 40]]); fillLine(g, "#bfe8c9", 2);
    g.save(); g.fillStyle = FC; g.font = "bold 6.5px sans-serif"; g.textAlign = "center"; g.translate(x, 0); if (globalThis.TEXTO_ESPELHADO) g.scale(-1, 1); g.fillText("R$ 9.999", 0, y - 46); g.restore(); for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) ell(g, x + c * 8, y - 30 + r * 8, 2.6, 2.6, "#fff", 1.2); },
  remedio: (g, x, y) => { P(g, [[x - 26, y - 46], [x + 26, y - 46], [x + 26, y - 10], [x - 26, y - 10]]); fillLine(g, "#ffffff", 3); g.fillStyle = "#2a6fd0"; g.fillRect(x - 24, y - 44, 48, 10); g.save(); g.fillStyle = FC; g.font = "bold 7px sans-serif"; g.textAlign = "center"; g.fillText("PRESSÃO 20mg", x, y - 20); g.restore(); },
  tuboGotas: (g, x, y0) => { const y = y0 - 34; P(g, [[x - 12, y - 52], [x + 12, y - 52], [x + 12, y + 28], [x - 12, y + 28]]); fillLine(g, "#e8f6ff", 4); P(g, [[x - 10, y - 4], [x + 10, y - 4], [x + 10, y + 26], [x - 10, y + 26]]); fillLine(g, "#35c4ff", 0);
    for (let i = 0; i < 6; i++) line(g, [[x - 11, y - 44 + i * 8], [x - 4, y - 44 + i * 8]], 1.6, "#5a6a78"); P(g, [[x - 15, y - 68], [x + 15, y - 68], [x + 15, y - 50], [x - 15, y - 50]]); fillLine(g, "#e0413a", 4);
    P(g, [[x + 16, y - 30], [x + 50, y - 30], [x + 50, y - 12], [x + 16, y - 12]]); fillLine(g, "#1d1a22", 2.4); g.save(); g.fillStyle = "#7dffb0"; g.font = "bold 12px monospace"; g.textAlign = "center"; g.fillText(String(PROPS._gotas ?? 40), x + 33, y - 17); g.restore(); },
  tuboTrincado: (g, x, y0) => { PROPS._gotas = 21; PROPS.tuboGotas(g, x, y0); PROPS._gotas = 40;
Object.assign(PROPS, {
  lenco: (g, x, y) => { const c = "#2f8fd0", d = [[x - 52, y - 70], [x + 52, y - 70], [x, y + 4]]; softShade(g, d, x, y - 40, 60, c, mulc(c, 0.72)); P(g, d); fillLine(g, null, 4); clip(g, d, () => { for (let i = 0; i < 16; i++) ell(g, x - 44 + (i * 29) % 88, y - 62 + ((i * 17) % 56), 4, 4, "#f6efe0", 0); });
    ell(g, x, y - 70, 12, 9, mulc(c, 0.85), 3.5); for (const s of [-1, 1]) { P(g, [[x + s * 8, y - 72], [x + s * 40, y - 92], [x + s * 30, y - 74]]); fillLine(g, c, 3.5); } },
  gelo: (g, x, y) => { P(g, sup(x, y - 30, 34, 40, 2.6, 2.6)); fillLine(g, "rgba(225,242,255,0.95)", 4); for (const [dx, dy] of [[-12, -40], [10, -30], [-6, -14], [14, -50]]) P(g, [[x + dx - 8, y + dy - 8], [x + dx + 8, y + dy - 8], [x + dx + 8, y + dy + 8], [x + dx - 8, y + dy + 8]]), fillLine(g, "rgba(190,225,255,0.9)", 2);
    g.save(); g.fillStyle = "#1f4f9a"; g.font = "bold 9px sans-serif"; g.textAlign = "center"; g.fillText("GELO POLAR", x, y - 62); g.restore(); line(g, qc([x - 10, y - 70], [x, y - 84], [x + 10, y - 70]), 4, "#1f4f9a"); },
  bolsa: (g, x, y) => { P(g, [[x - 40, y - 84], [x + 40, y - 84], [x + 38, y], [x - 38, y]]); fillLine(g, "#d2362b", 5); P(g, [[x - 40, y - 84], [x + 40, y - 84], [x + 40, y - 68], [x - 40, y - 68]]); fillLine(g, "#a82a22", 3.5); ell(g, x, y - 40, 15, 15, "#f2a81d", 3); line(g, [[x - 3, y - 50], [x + 4, y - 40], [x - 3, y - 32]], 3, "#fff3c4"); },
  capCam: (g, x, y) => { P(g, [[x - 30, y - 60], [x + 30, y - 60], [x + 30, y - 18], [x - 30, y - 18]]); fillLine(g, "#22232b", 4); ell(g, x + 6, y - 39, 13, 13, "#3a6ea5", 3.5); ell(g, x + 3, y - 43, 4, 4, "#fff", 0); ell(g, x - 19, y - 52, 4, 4, "#e0242a", 0); },
  chave: (g, x, y) => PROPS.keys(g, x, y - 40),
  turbante: (g, x, y) => { g.save(); g.translate(x, y + 70); g.scale(0.42, 0.42); HATS.turbante(g, 0, 0, { hatCol: "#2f6fd0" }); g.restore(); },
  contas: (g, x, y) => { const cols = ["#2f6fd0", "#f5d23a", "#e0413a", "#ffffff", "#58a845"]; for (let r = 0; r < 3; r++) for (let i = 0; i <= 12; i++) { const t = i / 12; ell(g, x - 40 + 80 * t, y - 70 + r * 12 + 40 * Math.sin(Math.PI * t), 4.5, 4.5, cols[(i + r) % 5], 1.5); } },
  toalha: (g, x, y) => { P(g, [[x - 40, y - 80], [x + 40, y - 80], [x + 34, y], [x - 34, y]]); fillLine(g, "#9fd0ea", 4); for (const k of [0, 1]) line(g, [[x - 38, y - 64 + k * 8], [x + 38, y - 64 + k * 8]], 2.4, "#ffffff"); for (let i = -3; i <= 3; i++) line(g, [[x + i * 10, y], [x + i * 10, y + 8]], 2, "#9fd0ea"); },
});
OUTFIT.toalha = (g, b, o) => { g.fillStyle = PELE; g.fillRect(b.x0 - 30, b.y0 - 20, b.w + 60, b.h + 40); const c = "#9fd0ea"; P(g, [[b.x0 - 30, b.y0 + 46], ...qc([b.x0 - 30, b.y0 + 46], [b.cx, b.y0 + 30], [b.x1 + 30, b.y0 + 46]), [b.x1 + 30, b.y1 + 20], [b.x0 - 30, b.y1 + 20]]); fillLine(g, c, 3);
  for (let i = 0; i < 60; i++) g.fillRect(b.x0 + ((i * 37) % (b.w + 10)) - 5, b.y0 + 50 + ((i * 53) % (b.h - 40)), 3, 3), g.fillStyle = "rgba(255,255,255,0.35)"; g.fillStyle = "#ffffff"; g.fillRect(b.x0 - 30, b.y1 - 40, b.w + 60, 6); g.fillRect(b.x0 - 30, b.y1 - 28, b.w + 60, 6);
  line(g, qc([b.cx + 20, b.y0 + 40], [b.cx + 30, b.y0 + 90], [b.cx + 18, b.y0 + 130]), 3, mulc(c, 0.75)); };
BASE_COR.toalha = ["#9fd0ea", null]; const y = y0 - 34; line(g, [[x - 10, y - 30], [x - 2, y - 18], [x - 8, y - 6], [x + 4, y + 6], [x - 2, y + 18]], 2.4, FC); line(g, [[x - 2, y - 18], [x + 9, y - 24]], 2, FC); },
  extintor: (g, x, y) => { const yy = y - 20; P(g, sup(x, yy, 24, 60, 2.4, 3)); fillLine(g, "#d2362b", 4); P(g, [[x - 24, yy - 14], [x + 24, yy - 14], [x + 24, yy + 10], [x - 24, yy + 10]]); fillLine(g, "#f6f3ee", 2.4);
    g.save(); g.fillStyle = FC; g.font = "bold 8px sans-serif"; g.textAlign = "center"; g.fillText("ÁGUA 10L", x, yy + 2); g.restore(); P(g, [[x - 8, yy - 74], [x + 8, yy - 74], [x + 8, yy - 58], [x - 8, yy - 58]]); fillLine(g, "#2a2a30", 3);
    line(g, qc([x + 6, yy - 70], [x + 60, yy - 90], [x + 54, yy - 30]), 7, FC); P(g, [[x + 46, yy - 34], [x + 62, yy - 34], [x + 66, yy - 6], [x + 42, yy - 6]]); fillLine(g, "#c9ced6", 3); },
  vela: (g, x, y) => { P(g, [[x - 8, y - 70], [x + 8, y - 70], [x + 8, y], [x - 8, y]]); fillLine(g, "#f6efe0", 3); line(g, [[x, y - 70], [x, y - 78]], 2, FC);
    P(g, [[x, y - 104], [x + 8, y - 84], [x, y - 76], [x - 8, y - 84]]); fillLine(g, "#ffc94a", 2.4); ell(g, x, y - 84, 3, 5, "#fff6cf", 0); ell(g, x, y - 88, 22, 22, "rgba(255,210,100,0.18)", 0); },
  bone: (g, x, y) => { const c = "#1f6f4a"; P(g, [...qc([x - 40, y - 10], [x - 40, y - 56], [x, y - 56]), ...qc([x, y - 56], [x + 40, y - 56], [x + 40, y - 10])]); fillLine(g, c, 4); P(g, [...qc([x + 30, y - 12], [x + 74, y - 14], [x + 80, y - 2]), ...qc([x + 80, y - 2], [x + 50, y + 2], [x + 24, y - 4])]); fillLine(g, mulc(c, 0.8), 3.5); ell(g, x, y - 56, 6, 4, mulc(c, 0.8), 2.5); },
  melancia: (g, x, y) => { P(g, sup(x, y - 34, 44, 34, 2, 2)); fillLine(g, "#2f8a3a", 4.5); for (const dx of [-26, -8, 10, 28]) line(g, qc([x + dx * 0.5, y - 66], [x + dx * 1.2, y - 34], [x + dx * 0.5, y - 2]), 5, "#1d5a26"); line(g, qc([x - 24, y - 56], [x - 8, y - 64], [x + 8, y - 62]), 4, "rgba(255,255,255,0.4)"); },
  pipeta: (g, x, y) => { line(g, [[x, y + 10], [x + 6, y - 120]], 8, FC); line(g, [[x, y + 10], [x + 6, y - 120]], 4, "#e8f6ff"); P(g, sup(x + 6, y - 132, 10, 16, 2.4, 2.4)); fillLine(g, "#e0413a", 3); ell(g, x - 1, y + 20, 3, 4, "#35c4ff", 0); },
  tablet: (g, x, y) => { P(g, sup(x, y - 30, 36, 46, 4, 4)); fillLine(g, "#22232b", 3.5); P(g, sup(x, y - 30, 30, 39, 4, 4)); fillLine(g, "#cfe9ff", 0); line(g, [[x - 20, y - 50], [x + 20, y - 50]], 3, "#2a6fd0"); for (let i = 0; i < 4; i++) line(g, [[x - 20, y - 38 + i * 10], [x + 8 + (i % 2) * 10, y - 38 + i * 10]], 2.2, "#8aa0b8"); },
});
PROPS._gotas = 40;
Object.assign(PROPS, {
  lenco: (g, x, y) => { const c = "#2f8fd0", d = [[x - 52, y - 70], [x + 52, y - 70], [x, y + 4]]; softShade(g, d, x, y - 40, 60, c, mulc(c, 0.72)); P(g, d); fillLine(g, null, 4); clip(g, d, () => { for (let i = 0; i < 16; i++) ell(g, x - 44 + (i * 29) % 88, y - 62 + ((i * 17) % 56), 4, 4, "#f6efe0", 0); });
    ell(g, x, y - 70, 12, 9, mulc(c, 0.85), 3.5); for (const s of [-1, 1]) { P(g, [[x + s * 8, y - 72], [x + s * 40, y - 92], [x + s * 30, y - 74]]); fillLine(g, c, 3.5); } },
  gelo: (g, x, y) => { P(g, sup(x, y - 30, 34, 40, 2.6, 2.6)); fillLine(g, "rgba(225,242,255,0.95)", 4); for (const [dx, dy] of [[-12, -40], [10, -30], [-6, -14], [14, -50]]) P(g, [[x + dx - 8, y + dy - 8], [x + dx + 8, y + dy - 8], [x + dx + 8, y + dy + 8], [x + dx - 8, y + dy + 8]]), fillLine(g, "rgba(190,225,255,0.9)", 2);
    g.save(); g.fillStyle = "#1f4f9a"; g.font = "bold 9px sans-serif"; g.textAlign = "center"; g.fillText("GELO POLAR", x, y - 62); g.restore(); line(g, qc([x - 10, y - 70], [x, y - 84], [x + 10, y - 70]), 4, "#1f4f9a"); },
  bolsa: (g, x, y) => { P(g, [[x - 40, y - 84], [x + 40, y - 84], [x + 38, y], [x - 38, y]]); fillLine(g, "#d2362b", 5); P(g, [[x - 40, y - 84], [x + 40, y - 84], [x + 40, y - 68], [x - 40, y - 68]]); fillLine(g, "#a82a22", 3.5); ell(g, x, y - 40, 15, 15, "#f2a81d", 3); line(g, [[x - 3, y - 50], [x + 4, y - 40], [x - 3, y - 32]], 3, "#fff3c4"); },
  capCam: (g, x, y) => { P(g, [[x - 30, y - 60], [x + 30, y - 60], [x + 30, y - 18], [x - 30, y - 18]]); fillLine(g, "#22232b", 4); ell(g, x + 6, y - 39, 13, 13, "#3a6ea5", 3.5); ell(g, x + 3, y - 43, 4, 4, "#fff", 0); ell(g, x - 19, y - 52, 4, 4, "#e0242a", 0); },
  chave: (g, x, y) => PROPS.keys(g, x, y - 40),
  turbante: (g, x, y) => { g.save(); g.translate(x, y + 70); g.scale(0.42, 0.42); HATS.turbante(g, 0, 0, { hatCol: "#2f6fd0" }); g.restore(); },
  contas: (g, x, y) => { const cols = ["#2f6fd0", "#f5d23a", "#e0413a", "#ffffff", "#58a845"]; for (let r = 0; r < 3; r++) for (let i = 0; i <= 12; i++) { const t = i / 12; ell(g, x - 40 + 80 * t, y - 70 + r * 12 + 40 * Math.sin(Math.PI * t), 4.5, 4.5, cols[(i + r) % 5], 1.5); } },
  toalha: (g, x, y) => { P(g, [[x - 40, y - 80], [x + 40, y - 80], [x + 34, y], [x - 34, y]]); fillLine(g, "#9fd0ea", 4); for (const k of [0, 1]) line(g, [[x - 38, y - 64 + k * 8], [x + 38, y - 64 + k * 8]], 2.4, "#ffffff"); for (let i = -3; i <= 3; i++) line(g, [[x + i * 10, y], [x + i * 10, y + 8]], 2, "#9fd0ea"); },
});
OUTFIT.toalha = (g, b, o) => { g.fillStyle = PELE; g.fillRect(b.x0 - 30, b.y0 - 20, b.w + 60, b.h + 40); const c = "#9fd0ea"; P(g, [[b.x0 - 30, b.y0 + 46], ...qc([b.x0 - 30, b.y0 + 46], [b.cx, b.y0 + 30], [b.x1 + 30, b.y0 + 46]), [b.x1 + 30, b.y1 + 20], [b.x0 - 30, b.y1 + 20]]); fillLine(g, c, 3);
  for (let i = 0; i < 60; i++) g.fillRect(b.x0 + ((i * 37) % (b.w + 10)) - 5, b.y0 + 50 + ((i * 53) % (b.h - 40)), 3, 3), g.fillStyle = "rgba(255,255,255,0.35)"; g.fillStyle = "#ffffff"; g.fillRect(b.x0 - 30, b.y1 - 40, b.w + 60, 6); g.fillRect(b.x0 - 30, b.y1 - 28, b.w + 60, 6);
  line(g, qc([b.cx + 20, b.y0 + 40], [b.cx + 30, b.y0 + 90], [b.cx + 18, b.y0 + 130]), 3, mulc(c, 0.75)); };
BASE_COR.toalha = ["#9fd0ea", null];
const palito = (g, mx, my, s = 1) => { line(g, [[mx + 26 * s, my + 8], [mx + 70 * s, my - 6]], 6, FC); line(g, [[mx + 26 * s, my + 8], [mx + 70 * s, my - 6]], 3, "#e9c88a"); };
const ponto = (g, hcx, hcy, view) => { if (view === "perfil" || view === "frente" || view === "tres") { const x = hcx - 98 + (view === "perfil" ? 70 : 0); ell(g, x, hcy + 6, 8, 10, "#1d1a22", 3); const p = []; for (let i = 0; i <= 16; i++) p.push([x + 4 * Math.sin(i * 1.6), hcy + 16 + i * 6]); line(g, p, 2.6, "#d8dde3"); }
  else { const p = []; for (let i = 0; i <= 18; i++) p.push([hcx + 96 + 4 * Math.sin(i * 1.6), hcy + 4 + i * 6]); line(g, p, 2.6, "#d8dde3"); ell(g, hcx + 96, hcy - 2, 8, 10, "#1d1a22", 3); } };

// ---------- zumbi v3 (manchas que acompanham a vista) ----------
const zumbiMarks3 = (g, o, hcx, hcy, hp, view) => { g.save(); P(g, hp); g.clip(); for (const [x, y, r] of [[-62, -40, 22], [58, 30, 18], [-30, 62, 12]]) ell(g, hcx + x * (view === "perfil" ? 0.6 : 1), hcy + y, r, r * 0.8, "rgba(132,170,110,0.40)", 0); g.restore();
  if (view !== "costas") { const x0 = hcx + (view === "perfil" ? 10 : 34); line(g, [[x0, hcy - 74], [x0 + 30, hcy - 52]], 4, FC); for (let k = 0; k < 3; k++) line(g, [[x0 + 6 + k * 9, hcy - 70 + k * 7], [x0 + 14 + k * 9, hcy - 78 + k * 7]], 3, FC); } };

// ---------- o personagem v3 ----------
// o: tudo do v2 + { gordo, forte, baixa, mini, dano:{...}, lencoBolsa, nuca, ponto, palito, capTxt, camera, adesivo, faixa, laco }
// opts: tudo do v2 + { view: 'frente'|'tres'|'perfil'|'costas', dano:{...}, seed }
const VK = { frente: 1, tres: 0.9, perfil: 0.74, costas: 1 };
export const rickBody3 = (g, o, opts = {}) => {
  const view = opts.view ?? "frente", V = VK[view] ?? 1, back = view === "costas", side = view === "perfil", tq = view === "tres";
  const { pose = "stand", expr = "neutral", look = 0, headTilt = 0 } = opts;
  let { L = "hang", R = "hang", propL = null, propR = null } = opts; if (back) { [L, R] = [R, L]; [propL, propR] = [null, null]; }
  const weight = (opts.weight ?? 1) * (o.forte ? 1.22 : o.gordo ? 1.08 : 1);
  const d = { ...(o.dano || {}), ...(opts.dano || {}) }, Rn = rng(hashStr(o.name ?? "x") + (opts.seed ?? 0));
  const D = DIM(o), BW = D.BW * V, BH = D.BH, LL = D.LL, kid = !!o.kid;
  const bodyBot = pose === "sit" ? 0 : -LL, bodyTop = bodyBot - BH, hcy = bodyTop - 62, hcx = side ? 14 : tq ? 6 : 0;
  const limb = 24 * weight * (o.mini ? 0.86 : 1), legCol = o.limbCol ?? LIMB;
  const b = { cx: 0, x0: -BW, x1: BW, y0: bodyTop, y1: bodyBot, w: 2 * BW, h: BH };
  const geo = { b, hcx, hcy, mao: {}, cot: {}, joe: {}, pe: {} };
  // pernas
  const legOff = side ? 7 : tq ? 20 : (o.gordo ? 30 : 24) * (o.mini ? 0.85 : 1), shoeDir = (s) => (side || tq ? 1 : back ? s * 0.35 : s);
  if (pose === "sit") { for (const s of [-1, 1]) { const hx = s * 22, kx = s * 30 + (side || tq ? 40 : 0), ky = bodyBot + 8, fy = bodyBot + LL * 0.66;
      limbStroke(g, qc([hx, bodyBot - 10], [kx + s * 2, ky - 4], [kx, ky + 6], 6), limb, limb, legCol); limbStroke(g, qc([kx, ky + 6], [kx + s * 4, (ky + fy) / 2], [kx + s * 2, fy], 10), limb, limb * 0.92, legCol);
      ell(g, kx + shoeDir(s) * 12, fy + 2, 24 * weight, 12 * weight, o.shoes ?? FC, 0); geo.joe[s] = [kx, ky]; geo.pe[s] = [kx, fy]; } }
  else { const dir = opts.dir ?? 1;
    for (const s of side ? [-1, 1] : [-1, 1]) { let hx = s * legOff, fx, fy, kx, ky;
      if (opts.run != null) { const ph = 2 * Math.PI * (opts.run + (s > 0 ? 0.5 : 0)), sw = Math.sin(ph), lift = Math.max(0, Math.cos(ph)); fx = hx + dir * sw * 78; fy = -6 - lift * 70 - (opts.air ?? 0); kx = hx + dir * (sw * 40 + lift * 46); ky = bodyBot + LL * 0.5 - lift * 46; }
      else if (opts.legs && opts.legs[s < 0 ? 0 : 1]) { const q = opts.legs[s < 0 ? 0 : 1]; fx = hx + q[0]; fy = q[1]; kx = hx + (q[2] ?? q[0] * 0.5); ky = bodyBot + LL * 0.5 + (q[3] ?? 0); }
      else { const ph = opts.walk == null ? 0 : Math.sin(2 * Math.PI * (opts.walk + (s > 0 ? 0.5 : 0))), up = Math.max(0, ph) * 34, sw = ph * 22 * dir; fx = hx + (side ? 0 : s * 2) + sw; fy = -6 - up; kx = hx + (side ? 4 : s * 4) + sw * 0.5 + up * 0.6 * dir; ky = bodyBot + LL * 0.5 - up * 0.3; }
      const col = (side || tq) && s < 0 ? mulc(legCol, 0.78) : legCol;
      limbStroke(g, qc([hx, bodyBot - 10], [kx, ky], [fx, fy], 12), limb, limb * 0.92, col);
      const sd = opts.run != null ? dir : shoeDir(s); P(g, sup(fx + sd * 13, fy + 1, 25 * weight * (o.mini ? 0.85 : 1), 12.5 * weight, 2.4, 2)); fillLine(g, o.shoes ?? "#2b1f1c", 3, FC);
      if (!back) line(g, [[fx + sd * 13 - 18, fy + 6], [fx + sd * 13 + 18, fy + 6]], 3, o.sole ?? "#f2efe8");
      geo.joe[s] = [kx, ky]; geo.pe[s] = [fx, fy]; } }
  if (d.lodo) lodoPernas(g, geo, d, limb);
  if (o.saia) { /* saia rodada por fora, depois */ }
  if (o.bag) bolsa3(g, o, bodyTop, view, BW, false);
  if (o.backpack) { P(g, sup(0, bodyTop + BH * 0.42, BW + 20, BH * 0.4, 3, 3)); fillLine(g, o.backpack, LW); }
  if (HAIR_BEHIND[o.hairStyle] && !back && !["hardhat", "pilot"].includes(o.hat)) { g.save(); if ((side || tq) && o.hairStyle === "rabo") { g.translate(hcx, 0); g.scale(-1, 1); g.translate(-hcx, 0); } HAIR_BEHIND[o.hairStyle](g, hcx, hcy, o); g.restore(); }
  if (o.hat === "veu" && !back) HAIR_BEHIND.veu(g, hcx, hcy, o);
  // braços
  const shX = (s) => (side ? s * 6 : tq ? (s < 0 ? -(BW - 20) : BW - 4) : s * (BW - 8) * (o.forte ? 1.06 : 1));
  const sh = (s) => [shX(s), bodyTop + 52];
  const X = (s, k) => (side ? shX(s) + (k + 8) * 0.82 : tq && s < 0 ? -(BW + k) + 16 : s * (BW + k));
  const A = (s, x) => (side ? 30 + x * 0.35 : tq ? s * x * 0.8 + 16 : s * x);
  const ARM = { hang: (s) => [sh(s), [X(s, 16), bodyTop + 120], [X(s, 12), bodyTop + 190]], hip: (s) => [sh(s), [X(s, 50), bodyTop + 110], [X(s, -2), bodyTop + 150]],
    wave: (s) => [sh(s), [X(s, 52), bodyTop + 20], [X(s, 62), bodyTop - 70]], up: (s) => [sh(s), [X(s, 40), bodyTop - 20], [X(s, 34), bodyTop - 110]],
    point: (s) => [sh(s), [X(s, 60), bodyTop + 50], [X(s, 120), bodyTop + 34]], hold: (s) => [sh(s), [X(s, 26), bodyTop + 130], [X(s, -30), bodyTop + 118]],
    holdUp: (s) => [sh(s), [X(s, 40), bodyTop + 120], [X(s, 34), bodyTop + 50]], staff: (s) => [sh(s), [X(s, 30), bodyTop + 120], [X(s, 34), bodyTop + 96]],
    chin: (s) => [sh(s), [X(s, 20), bodyTop + 110], [A(s, 20), hcy + 92]], mouth: (s) => [sh(s), [X(s, 34), bodyTop + 90], [A(s, 44), hcy + 56]],
    cross: (s) => [sh(s), [X(s, 10), bodyTop + 110], [A(s, -26), bodyTop + 96]], thumb: (s) => [sh(s), [X(s, 44), bodyTop + 80], [X(s, 70), bodyTop + 34]] };
  const front = new Set(["hold", "chin", "mouth", "cross", "hug", "chest"]);
  const armPts = (s, ps) => { if (ps && typeof ps === "object" && ps.sa != null) { const a = sh(s), sg = side ? 1 : s, r1 = 92, r2 = 86, Aa = ps.sa * D2R, E = (ps.sa + (ps.ea ?? 0)) * D2R; const k = [a[0] + sg * Math.sin(Aa) * r1, a[1] + Math.cos(Aa) * r1], h = [k[0] + sg * Math.sin(E) * r2, k[1] + Math.cos(E) * r2]; return [a, k, h]; }
    if (ps && typeof ps === "object") { const P0 = (ARM[ps.a] ?? ARM.hang)(s), P1 = (ARM[ps.b] ?? ARM.hang)(s), t = ps.t; return P0.map((p, i) => [p[0] + (P1[i][0] - p[0]) * t, p[1] + (P1[i][1] - p[1]) * t]); } return (ARM[ps] ?? ARM.hang)(s); };
  const pname = (p) => (p && typeof p === "object" ? (p.sa != null ? (p.name ?? "free") : (p.t < 0.5 ? p.a : p.b)) : p);
  const isFront = (s, p) => { if (back) return false; if (side) return s > 0; if (tq && s > 0) return true; return (p && typeof p === "object" && p.front) || front.has(pname(p)); };
  const drawArm = (s, ps0, prop) => { const [a, k, h] = armPts(s, ps0), ps = pname(ps0), LB = o.limbCol ?? LIMB, col = (side || tq) && s < 0 ? mulc(LB, 0.8) : LB;
    limbStroke(g, qc(a, k, h, 10), limb, limb * 0.9, col); geo.mao[s] = h; geo.cot[s] = k;
    if (prop && PROPS[prop]) PROPS[prop](g, h[0], h[1]);
    ell(g, h[0], h[1], 16 * weight, 16 * weight, col, 3.5); const sg = side ? 1 : s; if (o.garras) garras(g, k, h, o);
    if (ps === "open") for (let i = -1; i <= 1; i++) line(g, [[h[0], h[1]], [h[0] + sg * 10 + i * 8, h[1] - 18 + Math.abs(i) * 4]], 6, LIMB);
    if (ps === "point") line(g, [[h[0], h[1]], [h[0] + sg * 22, h[1] - 3]], 7, FC);
    if (ps === "thumb") line(g, [[h[0], h[1]], [h[0] + sg * 4, h[1] - 22]], 7, FC);
  };
  [[-1, L, propL], [1, R, propR]].forEach(([s, p, pr]) => { if (!isFront(s, p)) drawArm(s, p, pr); });
  // corpo (pílula)
  const bcy = (bodyTop + bodyBot) / 2, taper = o.gordo ? 0.2 : o.forte ? -0.1 : 0.13;
  let pill = sup(0, bcy, BW, BH / 2, 2.2, 2.5).map(([x, y]) => [x * (1 + taper * (y - bcy) / (BH / 2)), y]);
  if (o.gordo) pill = pill.map(([x, y]) => { const t = (y - bcy) / (BH / 2), bump = Math.exp(-((t - 0.3) ** 2) / 0.14); return [side ? (x > 0 ? x + 34 * bump : x + 6 * bump) : x * (1 + 0.12 * bump), y]; });
  if (side && !o.gordo) pill = pill.map(([x, y]) => { const t = (y - bcy) / (BH / 2); return [x > 0 ? x + 6 * Math.exp(-((t + 0.45) ** 2) / 0.08) : x, y]; });
  g.save(); P(g, pill); g.clip();
  const fo = OUTFIT[o.outfit ?? "tee"], base = BASE[o.outfit] ?? BASE._;
  if (back) (COSTAS[o.outfit] ?? base)(g, b, o);
  else if (side) { base(g, b, o); g.save(); g.translate(BW * 0.62, 0); g.scale(0.44, 1); fo(g, b, o); g.restore(); line(g, [[BW * 0.12, bodyTop - 4], [BW * 0.08, bodyBot]], 2.6, "rgba(0,0,0,0.22)"); }
  else if (tq) { base(g, b, o); g.save(); g.translate(BW * 0.2, 0); g.scale(0.9, 1); fo(g, b, o); g.restore(); }
  else fo(g, b, o);
  alcas(g, b, o, view);
  dobras(g, b, o, view);
  limpo(g, () => danoCorpo(g, b, o, d, Rn, view)); if (o.exe && EXE_CORPO[o.exe]) limpo(g, () => EXE_CORPO[o.exe](g, b, o, Rn, view));
  const shg = g.createLinearGradient(-BW * 1.2, 0, BW * 1.2, 0);
  if (tq || side) { shg.addColorStop(0, "rgba(30,15,40,0.30)"); shg.addColorStop(0.35, "rgba(0,0,0,0)"); shg.addColorStop(0.8, "rgba(255,255,255,0.06)"); shg.addColorStop(1, "rgba(30,15,40,0.12)"); }
  else { shg.addColorStop(0, "rgba(255,255,255,0.10)"); shg.addColorStop(0.55, "rgba(0,0,0,0)"); shg.addColorStop(1, "rgba(30,15,40,0.22)"); }
  g.fillStyle = shg; g.fillRect(-BW * 1.5, bodyTop - 10, BW * 3, BH + 20);
  g.restore();
  inkRing(g, pill, 11 * weight, 0.35, Math.PI * 0.5, FC);
  if (o.bag) bolsa3(g, o, bodyTop, view, BW, true);
  if (o.saia) saiaBaiana(g, o, opts);
  if (back && HAIR_COSTAS_FRENTE[o.hairStyle] && !(o.hat === "veu")) { /* rabo e marias caem nas costas: desenhados depois da cabeça */ }
  [[-1, L, propL], [1, R, propR]].forEach(([s, p, pr]) => { if (isFront(s, p)) drawArm(s, p, pr); });
  limpo(g, () => danoMembros(g, geo, d, Rn, limb));
  // cabeça
  g.save(); if (headTilt) { g.translate(hcx, hcy + 90); g.rotate(headTilt * D2R); g.translate(-hcx, -(hcy + 90)); }
  const hp = sup(hcx, hcy, side ? 98 : 102, 95, 2.05, 2.25, 80);
  const pintaCab = () => softShade(g, hp, hcx + (tq ? 10 : side ? 16 : 0), hcy, 100, o.headCol ?? HEAD, o.headSh ?? HEAD_SH); if (o.headCol) limpo(g, pintaCab); else pintaCab(); inkRing(g, hp, 12 * weight, 0.35, Math.PI * 0.5, FC);
  if (o.zombie) zumbiMarks3(g, o, hcx, hcy, hp, view);
  const fdx = tq ? 30 : 0;
  if (o.beard && !back) { const bc = o.beard, bk = o.beardK ?? 1, top = hcy + 62 - (1 - bk) * 20, bx = hcx + (side ? 40 : fdx), sx = (side ? 0.55 : tq ? 0.9 : 1) * bk;
    const bp = [[-72, -18], ...qc([-72, -18], [-92, 70], [-40, 104]), ...qc([-40, 104], [-20, 92], [0, 118]), ...qc([0, 118], [20, 92], [40, 104]), ...qc([40, 104], [92, 70], [72, -18]), ...qc([72, -18], [0, 20], [-72, -18])].map(([x, y]) => [bx + x * sx, top + y * bk]);
    softShade(g, bp, bx, top + 40, 90, bc, mulc(bc, 0.82)); inkRing(g, bp, 9 * weight, 0.3, Math.PI * 0.5, FC); for (const dx of [-36, -12, 12, 36]) line(g, qc([bx + dx * sx, top + 34 * bk], [bx + dx * 1.15 * sx, top + 62 * bk], [bx + dx * 0.9 * sx, top + 88 * bk]), 3, mulc(bc, 0.78)); }
  if (!back) { if (side) faceLado(g, hcx, hcy, expr, o, opts, hp);
    else if (o.exe && EXE_ROSTO[o.exe]) { const X = EXE_ROSTO[o.exe], tf = () => { g.translate(hcx + fdx, hcy - 8); g.scale(1.2 * (tq ? 0.84 : 1), 1.2); g.translate(-hcx, -(hcy - 8)); };
      limpo(g, () => { g.save(); P(g, hp); g.clip(); tf(); X.dentro(g, hcx, hcy, opts, o, Rn); g.restore(); });
      inkRing(g, hp, 12 * weight, 0.35, Math.PI * 0.5, FC);
      if (X.fora) limpo(g, () => { g.save(); tf(); X.fora(g, hcx, hcy, opts, o, Rn); g.restore(); }); }
    else { g.save(); g.translate(hcx + fdx, hcy - 8); g.scale(1.2 * (tq ? 0.84 : 1), 1.2); g.translate(-hcx, -(hcy - 8)); face(g, hcx, hcy, expr, look, { blink: opts.blink, talk: opts.talk, moustache: o.moustache, goatee: o.goatee, nervoso: o.nervoso, browCol: o.beard && o.hairStyle === "bald" ? "#9a958c" : LINE }); g.restore(); }
    if (o.palito) palito(g, hcx + fdx + (side ? 70 : 0), hcy + 30, 1);
    if (opts.after) opts.after(g, hcx + fdx, hcy, o); }
  limpo(g, () => danoCabeca(g, hcx, hcy, d, Rn, view, hp));
  if (side && o.glasses) { const gx = hcx + 60; line(g, [[gx - 14, hcy + 2], [hcx - 30, hcy - 6]], 4); if (o.glasses === "escuro") { P(g, [[gx - 16, hcy - 8], [gx + 22, hcy - 8], [gx + 18, hcy + 22], [gx - 12, hcy + 22]]); fillLine(g, "#111216", 4); } else ell(g, gx + 2, hcy + 8, 16, 19, o.glasses === "aviator" ? "#2a2f3a" : "rgba(255,255,255,0.25)", 4); }
  if (!back && !side && o.glasses) { g.save(); g.translate(hcx + fdx, 0); if (tq) g.scale(0.9, 1);
    if (o.glasses === "escuro") { for (const s of [-1, 1]) { P(g, [[s * 4, hcy - 6], [s * 58, hcy - 8], [s * 54, hcy + 22], [s * 12, hcy + 24]]); fillLine(g, "#111216", 4); line(g, [[s * 46, hcy - 2], [s * 32, hcy + 6]], 3, "rgba(255,255,255,0.45)"); } line(g, [[-6, hcy - 4], [6, hcy - 4]], 4); if (!side) for (const s of [-1, 1]) line(g, [[s * 56, hcy - 4], [s * 100, hcy - 10]], 4); }
    else if (o.glasses === "round") { for (const s of [-1, 1]) ell(g, s * 30, hcy + 10, 22, 20, "rgba(255,255,255,0.25)", 4); line(g, [[-8, hcy + 8], [8, hcy + 8]], 4); }
    else if (o.glasses === "aviator") { for (const s of [-1, 1]) { P(g, [[s * 6, hcy - 4], [s * 54, hcy - 6], [s * 50, hcy + 20], [s * 30, hcy + 28], [s * 10, hcy + 16]]); fillLine(g, "#2a2f3a", 3.5); } line(g, [[-6, hcy - 2], [6, hcy - 2]], 3.5); }
    g.restore(); }
  if (o.ponto) ponto(g, hcx, hcy, view);
  const hk = o.hat ?? o.hairStyle ?? (o.hair ? "hair" : null);
  if (back) { const fn = HATS_COSTAS[hk] ?? (o.hair ? (gg, x, y) => cabeloCostas(gg, x, y, o, o.hair) : null); if (fn) fn(g, hcx, hcy, o); else if (hk && HATS[hk]) { const [dy, sx] = FIT3[hk] ?? [0, 1]; g.save(); g.translate(hcx, hcy - dy); g.scale(sx, 1); HATS[hk](g, 0, 0, o); g.restore(); }
    if (HAIR_COSTAS_FRENTE[o.hairStyle] && o.hat !== "veu") HAIR_COSTAS_FRENTE[o.hairStyle](g, hcx, hcy, o); }
  else if (hk && HATS[hk]) { const [dy, sx] = FIT3[hk] ?? [0, 1]; g.save(); g.translate(hcx + (side ? 12 : tq ? 14 : 0), hcy - dy); g.scale(sx * (side ? 0.94 : 1), 1); if (side && (hk === "cap" || hk === "capFe")) g.translate(16, 0); HATS[hk](g, 0, 0, o); g.restore(); }
  if (d.molhado && o.hat) for (let i = 0; i < 5; i++) { const x = hcx - 80 + i * 40, y = hcy - 40 + (i % 2) * 10; P(g, [[x - 4, y], [x, y - 10], [x + 4, y], [x, y + 6]]); fillLine(g, "#9fd4f5", 1.6); }
  if (o.laurel) HATS.laurel(g, hcx, hcy, o);
  g.restore();
  return geo;
};
export const drawChar3 = (g, o, opts = {}) => rickBody3(g, o, opts);

// ---------- o elenco v3 (os de sempre ganham detalhes; os novos chegam) ----------
Object.assign(CAST, {
  toninho3: { ...CAST.toninho, name: "Toninho", nuca: "#2a1a14" },
  helena3: { ...CAST.helena, name: "Dra. Helena" },
  zefa3: { ...CAST.zefa, name: "Vó Zefa", baixa: true },
  baltazar3: { ...CAST.baltazar, name: "Sargento Baltazar", moustache: "#3a2418", forte: false },
  kaique3: { ...CAST.kaique, name: "Kaíque" },
  mari3: { ...CAST.mari, name: "Mari", nuca: "#6b3a22", rabo: true },
  valdo3: { ...CAST.valdo, name: "Coach Valdo" },
  tiao: { name: "Tião", outfit: "regata", gordo: true, hat: "capFe", hatCol: "#1f4f9a", capTxt: "FÉ EM DEUS", hair: "#e4dfd5", moustache: "#cfc8bb", palito: true, pants: "#3d5a86" },
  brutus: { name: "Brutus", outfit: "terno", forte: true, hairStyle: "careca", glasses: "escuro", ponto: true, shoes: "#0c0c10" },
  socorro: { name: "Irmã Socorro", outfit: "habito", baixa: true, hat: "veu", hatCol: "#2f5f9e", glasses: "round", shoes: "#3a2a22" },
  kenji: { name: "Dr. Kenji", outfit: "jalecoB", hairStyle: "calvo", hair: "#bdb8b0", glasses: "round", moustache: "#9a958c" },
  jairzao: { name: "Jairzão", outfit: "couro", hat: "capAberto", hatCol: "#1d1a22", faixa: "#e0242a", camera: true, adesivo: true, beard: "#a9a39a", beardK: 0.72, pants: "#33496e" },
  bia: { name: "Bia", kid: true, mini: true, outfit: "vestidinho", hairStyle: "marias", hair: "#3a2418", laco: "#f08ac0", shoes: "#d2362b" },
  rose3: { ...CAST.rose, name: "Dona Rose", zombie: false },
  roseZ: { ...CAST.rose, name: "Dona Rose" },
  jussara3: { ...CAST.jussara, name: "Cabo Jussara", zombie: false, hairStyle: "rabo", hair: "#2a1a14" },
  jussaraZ: { ...CAST.jussara, name: "Cabo Jussara", hairStyle: "rabo", hair: "#2a1a14" },
  z_roupao: { name: "Cliente VIP", outfit: "roupao", zombie: true, hairStyle: "hair", hair: "#7a5a3a" },
  z_polo: { name: "Cliente VIP", outfit: "poloVip", zombie: true, hairStyle: "slick", hair: "#c9a050", glasses: "aviator" },
  jonas: { name: "Jonas", outfit: "tee", top: "#1d1a22", pants: "#3b3f52", hat: "cap", hatCol: "#5b2a86", nuca: "#2a1a14" },
  z_jonas: { name: "Jonas", outfit: "tee", top: "#1d1a22", pants: "#3b3f52", hat: "cap", hatCol: "#5b2a86", zombie: true },
});
export const PROPS3 = PROPS;

// ---------- objetos do Ep. 3 ----------
Object.assign(PROPS, {
  // isopor de açaí: caixa branca, tampa roxa, etiqueta "AÇAÍ" (a cura vai aqui dentro)
  isopor: (g, x, y) => { P(g, sup(x, y - 34, 46, 34, 3, 3)); fillLine(g, "#f6f4ee", 5); P(g, [[x - 48, y - 76], [x + 48, y - 76], [x + 46, y - 60], [x - 46, y - 60]]); fillLine(g, "#5b2a86", 4);
    P(g, [[x - 30, y - 46], [x + 30, y - 46], [x + 30, y - 22], [x - 30, y - 22]]); fillLine(g, "#5b2a86", 0); g.save(); g.fillStyle = "#f5c63a"; g.font = "bold 17px Lilita, sans-serif"; g.textAlign = "center"; g.translate(x, y - 28); if (globalThis.TEXTO_ESPELHADO) g.scale(-1, 1); g.fillText("AÇAÍ", 0, 0); g.restore();
    for (const dx of [-36, 36]) line(g, [[x + dx, y - 56], [x + dx, y - 8]], 2, "rgba(0,0,0,0.12)"); },
  // vidrinho de anil
  anil: (g, x, y) => { P(g, sup(x, y - 22, 13, 22, 3, 3)); fillLine(g, "#2b4fd8", 3.5); P(g, [[x - 7, y - 52], [x + 7, y - 52], [x + 7, y - 42], [x - 7, y - 42]]); fillLine(g, "#f2f0ea", 3); line(g, [[x - 6, y - 30], [x - 2, y - 12]], 3, "rgba(255,255,255,0.5)"); },
  // copo de café de garrafa térmica
  copo: (g, x, y) => { P(g, [[x - 15, y - 38], [x + 15, y - 38], [x + 11, y], [x - 11, y]]); fillLine(g, "#f6f4ee", 3.5); ell(g, x, y - 38, 15, 5, "#5a3524", 2.5); },
  // fone do rádio PX
  fonePx: (g, x, y) => { P(g, sup(x, y - 22, 14, 24, 4, 4)); fillLine(g, "#2a2a30", 3.5); for (let i = 0; i < 3; i++) line(g, [[x - 7, y - 34 + i * 7], [x + 7, y - 34 + i * 7]], 2, "#666"); line(g, qc([x, y], [x + 14, y + 20], [x - 4, y + 40]), 3, "#1a1a1e"); },
  // tapioca dobrada
  tapioca: (g, x, y) => { P(g, [...qc([x - 34, y - 16], [x, y - 44], [x + 34, y - 16]), [x - 34, y - 16]]); fillLine(g, "#f8f2e2", 3.5); for (const dx of [-14, 2, 16]) ell(g, x + dx, y - 26, 4, 3, "#c8a878", 0); },
});

// ===================== EXTRAS DO MOD FNF (mesmo traço travado da série) =====================
// microfone (segurado na mão): cabo escuro + globo prateado
PROPS.microfone = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(-0.35);
  P(g, [[-9, 0], [9, 0], [6, 46], [-6, 46]]); fillLine(g, "#23222a", 4, FC); line(g, [[-7, 14], [7, 14]], 3, "#e0413a");
  ell(g, 0, -16, 21, 21, "#c9ccd3", 5); g.save(); P(g, sup(0, -16, 19, 19, 2, 2)); g.clip(); for (let i = -3; i <= 3; i++) { line(g, [[i * 7, -40], [i * 7, 8]], 1.6, "#8a8f99"); line(g, [[-30, -16 + i * 7], [30, -16 + i * 7]], 1.6, "#8a8f99"); } g.restore();
  ell(g, -6, -24, 6, 4, "rgba(255,255,255,0.8)", 0); g.restore(); };
// microfone de pedestal dourado do coach (palco)
PROPS.micCoach = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(-0.35);
  P(g, [[-9, 0], [9, 0], [6, 46], [-6, 46]]); fillLine(g, "#e5c158", 4, FC); ell(g, 0, -16, 21, 21, "#f2d27a", 5); line(g, [[-14, -16], [14, -16]], 2, "#a8862f"); line(g, [[0, -30], [0, -2]], 2, "#a8862f"); ell(g, -6, -24, 6, 4, "rgba(255,255,255,0.8)", 0); g.restore(); };
// vestido de lantejoula vermelho (homenagem à GF original, versão carnaval) — a Duda
OUTFIT.lantejoula = (g, b, o) => {
  const c = o.top ?? "#e0242a"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  // alças finas + decote
  g.fillStyle = HEAD; P(g, [[b.cx - 46, b.y0 - 20], [b.cx + 46, b.y0 - 20], [b.cx + 30, b.y0 + 26], [b.cx - 30, b.y0 + 26]]); g.fill();
  for (const s of [-1, 1]) line(g, [[b.cx + s * 34, b.y0 - 20], [b.cx + s * 30, b.y0 + 24]], 5, mulc(c, 0.7));
  line(g, qc([b.cx - 34, b.y0 + 24], [b.cx, b.y0 + 34], [b.cx + 34, b.y0 + 24]), 4, FC);
  // lantejoulas (pontinhos que brilham)
  for (let i = 0; i < 46; i++) { const x = b.x0 + ((i * 47) % (b.w + 10)), y = b.y0 + 34 + ((i * 29) % (b.h - 30)); ell(g, x, y, 4.2, 4.2, i % 3 ? mulc(c, 1.35) : "#ffd76a", 0); }
  // cinto de paetê dourado e franja
  g.fillStyle = "#f2c14e"; g.fillRect(b.x0 - 20, b.y0 + 122, b.w + 40, 14); line(g, [[b.x0 - 20, b.y0 + 122], [b.x1 + 20, b.y0 + 122]], 2.5); line(g, [[b.x0 - 20, b.y0 + 136], [b.x1 + 20, b.y0 + 136]], 2.5);
  for (let x = b.x0 - 10; x < b.x1 + 10; x += 12) line(g, [[x, b.y1 - 10], [x + 2, b.y1 + 14]], 3.5, "#f2c14e");
};
// tiara de passista: faixa de paetê dourado, estrela no meio e três plumas altas (estilo showgirl do Sambódromo)
const tiaraPlumas = (g, cx, cy, o) => { const cols = o.plumas ?? ["#f5d23a", "#e0242a", "#f5d23a"];
  [[-24, -16], [0, 0], [24, 16]].forEach(([dx, rot], i) => { const col = cols[i]; g.save(); g.translate(cx + dx, cy - 112); g.rotate(rot * D2R); const h = i === 1 ? 150 : 120;
    const pl = [[0, 0], ...qc([0, 0], [-30, -h * 0.5], [0, -h]), ...qc([0, -h], [30, -h * 0.5], [0, 0])];
    softShade(g, pl, 0, -h / 2, h / 2, col, mulc(col, 0.72)); inkRing(g, pl, 6, 0.3, Math.PI * 0.5, FC); line(g, [[0, -6], [0, -h + 14]], 2, mulc(col, 0.6)); g.restore(); });
  const band = qc([cx - 84, cy - 70], [cx, cy - 128], [cx + 84, cy - 70], 20); line(g, band, 18, FC); line(g, band, 10, "#f2c14e");
  for (let i = 2; i < 20; i += 3) ell(g, band[i][0], band[i][1], 4, 4, "#fff6c8", 0);
  const st = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 26; st.push([cx + Math.cos(a) * r, cy - 112 + Math.sin(a) * r]); } P(g, st); fillLine(g, "#ffd84a", 4, FC); };
// ---------- BOYFRIEND no traço da série ----------
// cabelo espetado ciano saindo por baixo e pela abertura do boné vermelho virado pra trás
// mecha curva pontuda: base (a,b), ponta t, curvatura k (empurra o meio pra fora)
const mecha = (g, a, b, t, k, c) => { const m1 = [(a[0] + t[0]) / 2 + k[0], (a[1] + t[1]) / 2 + k[1]], m2 = [(b[0] + t[0]) / 2 + k[0] * 0.6, (b[1] + t[1]) / 2 + k[1] * 0.6];
  const pts = [a, ...qc(a, m1, t, 10), ...qc(t, m2, b, 10)]; softShade(g, pts, (a[0] + t[0]) / 2, (a[1] + t[1]) / 2, 80, c, mulc(c, 0.62)); inkRing(g, pts, 7, 0.3, Math.PI * 0.5, FC);
  line(g, qc([(a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3], m1, [t[0] * 0.75 + a[0] * 0.25, t[1] * 0.75 + a[1] * 0.25]), 3, "rgba(255,255,255,0.45)"); };
// cabelo do BF atrás da cabeça: mechas curvas jogadas pra trás/baixo (mais volume do lado direito, como no original)
HAIR_BEHIND.bfHair = (g, cx, cy, o) => { const c = o.hair ?? "#35b6dc", w = o.vento ?? 0;
  const M = [ // [base a, base b, ponta, curvatura]
    [[-90, -96], [-104, -20], [-186, -110], [-26, -30]], [[-104, -40], [-100, 34], [-196, 0], [-20, -16]], [[-98, 10], [-84, 74], [-164, 100], [-16, 8]],
    [[70, -124], [104, -60], [176, -182], [12, -40]], [[96, -90], [110, -10], [226, -110], [36, -46]], [[108, -36], [104, 36], [236, 0], [28, -18]], [[102, 18], [88, 80], [200, 108], [20, 2]]];
  for (const [a, b, t, k] of M) mecha(g, [cx + a[0], cy + a[1]], [cx + b[0], cy + b[1]], [cx + t[0] * 0.8 + w * 20, cy + t[1] * 0.9], [k[0] * 0.8, k[1]], c);
};
// boné vermelho virado pra trás + franja ciano saindo por baixo
HATS.bfCap = (g, cx, cy0, o) => { const cy = cy0 - 24, hc = o.hair ?? "#35b6dc", cc = o.hatCol ?? "#e0303a";
  const dome = [[cx - 104, cy - 30], ...qc([cx - 104, cy - 30], [cx - 112, cy - 150], [cx, cy - 146]), ...qc([cx, cy - 146], [cx + 112, cy - 150], [cx + 104, cy - 30]), ...qc([cx + 104, cy - 30], [cx, cy - 62], [cx - 104, cy - 30])];
  // aba (virada pra trás: aparece atrás, por cima da cabeça, azul)
  const aba = [...qc([cx - 40, cy - 140], [cx + 60, cy - 206], [cx + 160, cy - 150]), ...qc([cx + 160, cy - 150], [cx + 60, cy - 168], [cx - 40, cy - 140])];
  softShade(g, aba, cx + 40, cy - 165, 90, "#2d4fa8", "#1d3478"); inkRing(g, aba, 7, 0.3, Math.PI * 0.5, FC);
  softShade(g, dome, cx, cy - 100, 110, cc, mulc(cc, 0.7)); inkRing(g, dome, 9, 0.3, Math.PI * 0.5, FC);
  for (const dx of [-50, 50]) line(g, qc([cx, cy - 146], [cx + dx * 0.9, cy - 110], [cx + dx * 1.5, cy - 44]), 3, mulc(cc, 0.62));
  ell(g, cx, cy - 146, 9, 6, mulc(cc, 0.85), 3.5); line(g, qc([cx - 60, cy - 120], [cx - 20, cy - 136], [cx + 20, cy - 134]), 7, "rgba(255,255,255,0.35)");
  // franja: mechas pontudas curvas caindo na testa, jogadas pro lado
  for (const [ax, bx, tx, ty, kx] of [[-100, -46, -126, -4, -16], [-60, 0, -60, -16, -10], [-18, 44, 0, -20, 4], [24, 84, 62, -14, 14], [64, 104, 128, 10, 18]]) mecha(g, [cx + ax, cy - 40], [cx + bx, cy - 40], [cx + tx, cy + ty], [kx, 6], hc);
  // tirinha azul do regulador balançando pro lado
  const sw = o.strap ?? 0; const tira = [[cx + 96, cy - 120], ...qc([cx + 96, cy - 120], [cx + 150, cy - 130 + sw * 20], [cx + 196, cy - 96 + sw * 30]), [cx + 200, cy - 80 + sw * 30], ...qc([cx + 194, cy - 82 + sw * 30], [cx + 146, cy - 112 + sw * 20], [cx + 100, cy - 104])];
  P(g, tira); fillLine(g, "#2d4fa8", 5, FC);
};
// cabelão volumoso da GF (atrás) + franja (frente). o.swing = balanço (-1..1), o.vento = cabelo voando
HAIR_BEHIND.gfVolume = (g, cx, cy, o) => { const c = o.hair ?? "#a8352a", sw = (o.swing ?? 0) * 30, v = o.vento ?? 0;
  const base = [];
  base.push([cx + 150 + sw, cy + 250]); base.push([cx + 190 + sw, cy + 160]); base.push([cx + 186 + sw * 0.7, cy + 60]);
  for (let i = 0; i <= 8; i++) { const a = -0.15 * Math.PI - i / 8 * 0.7 * Math.PI; base.push([cx + Math.cos(a) * 180 + sw * 0.3, cy - 20 + Math.sin(a) * 175]); }
  base.push([cx - 186 + sw * 0.7 - v * 120, cy + 60 - v * 40]); base.push([cx - 196 + sw - v * 300, cy + 150 - v * 60]); base.push([cx - 150 + sw - v * 380, cy + 250 - v * 40]);
  const pts = [];
  for (let i = 0; i < base.length - 1; i++) { const [x0, y0] = base[i], [x1, y1] = base[i + 1], mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = mx - cx, dy = my - (cy + 40), l = Math.hypot(dx, dy) || 1;
    pts.push(...qc([x0, y0], [mx + dx / l * 34, my + dy / l * 34], [x1, y1], 8)); }
  const bx0 = base[base.length - 1], bx1 = base[0]; for (let k = 0; k < 4; k++) { const t0 = k / 4, t1 = (k + 1) / 4, xa = bx0[0] + (bx1[0] - bx0[0]) * t0, xb = bx0[0] + (bx1[0] - bx0[0]) * t1, ya = bx0[1] + (bx1[1] - bx0[1]) * t0, yb = bx0[1] + (bx1[1] - bx0[1]) * t1;
    pts.push(...qc([xa, ya], [(xa + xb) / 2, (ya + yb) / 2 + 40], [xb, yb], 8)); }
  softShade(g, pts, cx, cy, 240, c, mulc(c, 0.6)); inkRing(g, pts, 10, 0.3, Math.PI * 0.5, FC);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(g, qc([cx + s * (120 + i * 20), cy - 40 + i * 30], [cx + s * (170 + i * 6) + sw, cy + 60 + i * 30], [cx + s * (140 + i * 10) + sw - (s < 0 ? v * 200 : 0), cy + 180 + i * 20]), 3.5, mulc(c, 0.55));
};
HATS.gfVolume = (g, cx, cy, o) => { const c = o.hair ?? "#a8352a", sw = (o.swing ?? 0) * 8;
  const top = [[cx - 114, cy - 4], ...qc([cx - 114, cy - 4], [cx - 124, cy - 136], [cx, cy - 136]), ...qc([cx, cy - 136], [cx + 124, cy - 136], [cx + 114, cy - 4])];
  const xs = [114, 74, 30, -14, -60, -114], ys = [-4, -46, -36, -50, -40, -4]; const fr = [];
  for (let i = 0; i < xs.length - 1; i++) fr.push(...qc([cx + xs[i], cy + ys[i]], [cx + (xs[i] + xs[i + 1]) / 2 + sw, cy + Math.max(ys[i], ys[i + 1]) + 30], [cx + xs[i + 1], cy + ys[i + 1]], 8));
  const all = [...top, ...fr]; softShade(g, all, cx, cy - 80, 130, c, mulc(c, 0.66)); inkRing(g, all, 9, 0.3, Math.PI * 0.5, FC);
  for (const s of [-1, 1]) { const m = [[cx + s * 104, cy - 40], ...qc([cx + s * 104, cy - 40], [cx + s * 134, cy + 40], [cx + s * 108 + sw, cy + 120]), ...qc([cx + s * 108 + sw, cy + 120], [cx + s * 96, cy + 40], [cx + s * 92, cy - 20])]; softShade(g, m, cx + s * 110, cy + 30, 70, c, mulc(c, 0.62)); inkRing(g, m, 7, 0.3, Math.PI * 0.5, FC); }
  line(g, qc([cx - 40, cy - 120], [cx + 10, cy - 128], [cx + 60, cy - 112]), 6, "rgba(255,255,255,0.3)");
};
// tênis grandão do BF (cano alto vermelho, biqueira e sola brancas)
const tenis = (g, x, y, s, k = 1) => { g.save(); g.translate(x, y); g.scale(s * k, k);
  const b = [[-30, 4], ...qc([-30, 4], [-34, -40], [-6, -44]), [10, -34], ...qc([10, -34], [40, -24], [56, -6]), ...qc([56, -6], [60, 6], [50, 8]), [-30, 8]];
  softShade(g, b, 10, -16, 50, "#e0303a", "#a81f28"); inkRing(g, b, 7, 0.3, Math.PI * 0.5, FC);
  const sola = [[-34, 2], [60, 2], ...qc([60, 2], [62, 16], [50, 16]), [-30, 16], ...qc([-30, 16], [-38, 10], [-34, 2])]; P(g, sola); fillLine(g, "#f7f5f0", 5, FC);
  const bq = [...qc([30, -16], [52, -12], [58, 2]), [30, 2]]; P(g, bq); fillLine(g, "#f7f5f0", 4, FC);
  for (let i = 0; i < 3; i++) line(g, [[-8 + i * 9, -36 + i * 6], [8 + i * 9, -32 + i * 6]], 4, "#f7f5f0");
  g.restore(); };
// salto vermelho da GF
const salto = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, 1); const b = [[-22, 0], ...qc([-22, 0], [-10, -22], [20, -10]), [34, 4], [-18, 6]]; P(g, b); fillLine(g, "#d6232e", 5, FC); line(g, [[-18, 4], [-20, 22]], 6, FC); g.restore(); };
// camiseta branca com o símbolo de "proibido" vermelho + calça jeans larga
OUTFIT.bfTee = (g, b, o) => { OUTFIT.tee(g, b, { ...o, top: "#f7f5f0", pants: o.pants ?? "#2f5db8" });
  const x = b.cx + 4, y = b.y0 + 92; ell(g, x, y, 40, 40, null, 0); g.lineWidth = 12; g.strokeStyle = "#e0303a"; g.beginPath(); g.arc(x, y, 34, 0, 7); g.stroke(); line(g, [[x - 24, y + 24], [x + 24, y - 24]], 12, "#e0303a");
  g.lineWidth = 3; g.strokeStyle = FC; g.beginPath(); g.arc(x, y, 41, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 27, 0, 7); g.stroke();
  for (const s of [-1, 1]) line(g, [[b.cx + s * (b.w / 2 + 14), b.y0 + 40], [b.cx + s * (b.w / 2 - 6), b.y0 + 64]], 3, "#cfc8bb"); };
// ---------- GIRLFRIEND no traço da série ----------
OUTFIT.gfVestido = (g, b, o) => { const c = o.top ?? "#e0303a"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  g.fillStyle = HEAD; P(g, [[b.cx - 60, b.y0 - 20], [b.cx + 60, b.y0 - 20], [b.cx + 44, b.y0 + 22], ...qc([b.cx + 44, b.y0 + 22], [b.cx, b.y0 + 44], [b.cx - 44, b.y0 + 22])]); g.fill();
  line(g, qc([b.cx - 46, b.y0 + 22], [b.cx, b.y0 + 46], [b.cx + 46, b.y0 + 22]), 5, FC);
  for (const s of [-1, 1]) line(g, [[b.cx + s * 46, b.y0 + 22], [b.cx + s * 40, b.y0 - 20]], 6, mulc(c, 0.75));
  line(g, qc([b.x0 - 10, b.y0 + 70], [b.cx, b.y0 + 84], [b.x1 + 10, b.y0 + 70]), 3, mulc(c, 0.72)); // costura
  for (let i = -2; i <= 2; i++) line(g, [[b.cx + i * 22, b.y0 + 140], [b.cx + i * 30, b.y1 + 10]], 2.4, mulc(c, 0.72)); // pregas da saia
  ell(g, b.cx - 28, b.y0 + 60, 10, 16, "rgba(255,255,255,0.25)", 0); };
Object.assign(CAST, {
  bf: { name: "Boyfriend", kid: true, outfit: "bfTee", hat: "bfCap", hairStyle: "bfHair", hair: "#35b6dc", hatCol: "#e0303a", pants: "#2f5db8", shoes: "#e0303a", tenis: true },
  gf: { name: "Girlfriend", outfit: "gfVestido", top: "#e0303a", hairStyle: "gfVolume", hair: "#a8352a", pants: "#e0303a", shoes: "#d6232e", salto: true },
  duda: { name: "Duda", outfit: "lantejoula", top: "#e0242a", hairStyle: "curly", hair: "#2a1a14", pants: "#e0242a", shoes: "#c01e24", tiara: true, brinco: "#f2c14e" },
});
// desenha um personagem do mod. opts.mic = { lado: 1|-1, tipo, arm: {sa,ea}, rot } -> microfone desenhado na mão (por cima), qualquer pose
export const drawFNF = (g, o, opts = {}) => { const f0 = g.filter; if (o.exeFiltro) { FILTRO.limpo = f0; FILTRO.ativo = true; g.filter = (f0 && f0 !== "none" ? f0 + " " : "") + o.exeFiltro; }
  try { if (o.costasCine) return bfCostas(g, o, opts); return drawFNF0(g, o, opts); } finally { if (o.exeFiltro) { g.filter = f0; FILTRO.ativo = false; } } };
const drawFNF0 = (g, o, opts = {}) => { const after = opts.after, m = opts.mic; const op = { ...opts };
  if (m) { const s = m.lado ?? 1, arm = { front: true, ...(m.arm ?? { sa: 62, ea: 140 }) }; if (s > 0) { op.R = arm; op.propR = null; } else { op.L = arm; op.propL = null; } }
  const geo = rickBody3(g, o, { ...op, after: (gg, cx, cy, oo) => {
    if (o.brinco) for (const s of [-1, 1]) { ell(gg, cx + s * 98, cy + 30, 9, 9, o.brinco, 3); ell(gg, cx + s * 98, cy + 52, 7, 12, o.brinco, 3); }
    if (o.tiara) tiaraPlumas(gg, cx, cy, o);
    if (after) after(gg, cx, cy, oo); } });
  if (o.tenis && geo.pe) for (const s of [-1, 1]) if (geo.pe[s]) tenis(g, geo.pe[s][0] + s * 6, geo.pe[s][1] + 4, (opts.view === 'tres' ? 1 : s), 1.05);
  if (o.salto && geo.pe) for (const s of [-1, 1]) if (geo.pe[s]) salto(g, geo.pe[s][0], geo.pe[s][1], s);
  // braços que precisam ficar por cima do cabelo (ex.: braço levantado no UP): opts.sobre = [-1] / [1] / [-1, 1]
  for (const s of opts.sobre ?? []) if (geo.mao && geo.mao[s] && geo.cot[s]) { const sh = [s * (geo.b.x1 - 8), geo.b.y0 + 52], k = geo.cot[s], h = geo.mao[s];
    limbStroke(g, qc(sh, k, h, 10), 24, 21.6, LIMB); ell(g, h[0], h[1], 16, 16, LIMB, 3.5); const nm = (s < 0 ? opts.L : opts.R)?.name;
    if (nm === 'open') for (let q = -1; q <= 1; q++) line(g, [[h[0], h[1]], [h[0] + s * 10 + q * 8, h[1] - 18 + Math.abs(q) * 4]], 6, LIMB); }
  // objeto na mão livre (Toninho: isopor de açaí, celular do app): opts.segura = { lado, tipo, rot, esc, dx, dy }
  const sg = opts.segura; if (sg && geo.mao) { const s = sg.lado ?? -1, h = geo.mao[s]; if (h) { g.save(); g.translate(h[0] + (sg.dx ?? 0), h[1] + (sg.dy ?? 0)); g.rotate(sg.rot ?? 0); g.scale(sg.esc ?? 1.1, sg.esc ?? 1.1); PROPS[sg.tipo](g, 0, 0); g.restore();
    ell(g, h[0], h[1], 17, 17, LIMB, 3.5); if (sg.dedos !== false) line(g, [[h[0] - s * 12, h[1] - 6], [h[0] - s * 2, h[1] - 12]], 6, FC); } }
  if (m && geo.mao) { const s = m.lado ?? 1, h = geo.mao[s]; if (h) { g.save(); g.translate(h[0], h[1]); g.scale(1.25 * s, 1.25); g.rotate(m.rot ?? -0.35); PROPS[m.tipo ?? 'microfone'](g, 0, -26); g.restore();
    ell(g, h[0], h[1], 17, 17, LIMB, 3.5); line(g, [[h[0] - s * 13, h[1] - 6], [h[0] - s * 4, h[1] - 10]], 6, FC); } }
  return geo; };
// isopor de açaí pendurado pela alça (mão em cima, caixa embaixo)
PROPS.isoporAlca = (g, x, y) => { line(g, [[x - 30, y + 40], [x - 6, y + 2]], 7, "#5b2a86"); line(g, [[x + 30, y + 40], [x + 6, y + 2]], 7, "#5b2a86"); PROPS.isopor(g, x, y + 116); };
// celular com o app Rapidinho aberto (pedido chegando)
PROPS.celularApp = (g, x, y) => { P(g, sup(x, y - 40, 24, 42, 6, 6)); fillLine(g, "#22232b", 4); P(g, sup(x, y - 42, 18, 33, 4, 4)); fillLine(g, "#ffffff", 0);
  P(g, [[x - 18, y - 75], [x + 18, y - 75], [x + 18, y - 60], [x - 18, y - 60]]); fillLine(g, "#d2362b", 0); ell(g, x, y - 40, 9, 9, "#f2a81d", 0); line(g, [[x - 3, y - 46], [x + 3, y - 40], [x - 3, y - 34]], 2.5, "#fff3c4");
  for (const k of [0, 1]) line(g, [[x - 12, y - 24 + k * 7], [x + 12, y - 24 + k * 7]], 2.5, "#b8b8c4"); };
export { PROPS, FACES };
// pilha de caixas de som do trio (onde a GF senta): caixa grande no meio + duas menores. (x, y) = centro do chão. pulse 0..1 = batida
export const pilhaCaixas = (g, x, y, pulse = 0) => { const k = 1 + pulse * 0.03;
  const caixa = (cx, by, w, h, cones) => { g.save(); g.translate(cx, by); g.scale(k, k); const b = [[-w / 2, 0], [w / 2, 0], [w / 2, -h], [-w / 2, -h]];
    P(g, sup(0, -h / 2, w / 2, h / 2, 8, 8)); softShade(g, sup(0, -h / 2, w / 2, h / 2, 8, 8), 0, -h / 2, Math.max(w, h) / 2, "#5b5766", "#3a3742"); P(g, sup(0, -h / 2, w / 2, h / 2, 8, 8)); fillLine(g, null, 9, FC);
    cones.forEach(([cy, r]) => { ell(g, 0, -h * cy, r * (1 + pulse * 0.08), r * (1 + pulse * 0.08), "#6d6979", 7); ell(g, 0, -h * cy, r * 0.62, r * 0.62, "#2a2830", 5); ell(g, -r * 0.18, -h * cy - r * 0.18, r * 0.16, r * 0.12, "rgba(255,255,255,0.25)", 0); });
    g.restore(); };
  caixa(x - 330, y, 200, 300, [[0.3, 62], [0.72, 52]]); caixa(x + 330, y, 200, 300, [[0.3, 62], [0.72, 52]]);
  caixa(x, y, 440, 380, [[0.32, 120], [0.78, 70]]);
  g.save(); g.font = "bold 34px Lilita, sans-serif"; g.textAlign = "center"; g.lineWidth = 8; g.strokeStyle = FC; g.fillStyle = "#f5d23a"; g.strokeText("BLOCO DO ÚLTIMO DIA", x, y - 22); g.fillText("BLOCO DO ÚLTIMO DIA", x, y - 22); g.restore();
  return y - 380 * k; // altura do assento
};

// =====================================================================================================
// TRIPLE TROUBLE (música secreta): o pesadelo de Quarta-Feira de Cinzas do BF — a turma em versão ".exe"
// Cada um com um jeito próprio de estar "errado" (nada de rosto genérico):
//  · Toninho.exe — roxo-escuro, órbitas pretas em amêndoa com pupila vermelha acesa, sorriso enorme de dentes
//    afiados que vai de bochecha a bochecha, garras com sangue, cicatriz costurada no peito, mordida no braço.
//  · Kaíque.exe — tudo cinza (morto), um olho é um buraco preto costurado que sangra, o outro é vermelho e aceso,
//    boca costurada que rasga quando ele canta, headset quebrado.
//  · Vó Zefa.exe — vermelho-sangue, olhos pretos em gota escorrendo e boca de grito esticada pra baixo
//    (quase sem dentes), frigideira ensanguentada.
//  · Coach Valdo.exe — metade da cara é caveira trincada, dentes podres amarelos, terno rasgado em trapos.
//  · BF — normal, mas nervoso: sobrancelha preocupada, suor, sorriso amarelo de dente travado.
// =====================================================================================================
const FILTRO = { ativo: false, limpo: "none" };
const limpo = (g, fn) => { if (!FILTRO.ativo) return fn(); const f = g.filter; g.filter = FILTRO.limpo; try { fn(); } finally { g.filter = f; } };
const PRETO = "#070306", PRETO_S = "#0d0508";
const brilhoVermelho = (g, x, y, r, col = "#ff2a2a") => { g.save(); g.shadowColor = col; g.shadowBlur = r * 4; ell(g, x, y, r, r, col, 0); g.shadowBlur = r * 2; ell(g, x, y, r * 0.8, r * 0.8, col, 0); g.restore(); ell(g, x - r * 0.3, y - r * 0.35, r * 0.32, r * 0.32, "#ffe0e0", 0); };
const sombraOlho = (g, x, y, r, a = 0.5) => { const gr = g.createRadialGradient(x, y, r * 0.3, x, y, r); gr.addColorStop(0, `rgba(30,0,25,${a})`); gr.addColorStop(1, "rgba(30,0,25,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
const pontos = (g, pts, col = "#e8e0ea", n = 6, w = 9) => { line(g, pts, 4, FC); for (let i = 1; i <= n; i++) { const t = i / (n + 1), k = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1))), a = pts[k], b = pts[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w;
  line(g, [[a[0] - nx, a[1] - ny], [a[0] + nx, a[1] + ny]], 4.4, FC); line(g, [[a[0] - nx, a[1] - ny], [a[0] + nx, a[1] + ny]], 2, col); } };
const dentesSerra = (g, curva, alt, para, col = "#f1ece0", passo = 2) => { for (let i = passo; i < curva.length - passo; i += passo) { const a = curva[i - 1], b = curva[i + 1], m = curva[i]; P(g, [a, b, [m[0], m[1] + para * alt]]); fillLine(g, col, 2, FC); } };
// garras (Toninho.exe): três unhas compridas saindo da mão, na direção do antebraço, com ponta de sangue
const garras = (g, k, h, o) => { const dx = h[0] - k[0], dy = h[1] - k[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
  limpo(g, () => { for (const j of [-1, 0, 1]) { const b0 = [h[0] + ux * 10 + nx * j * 10, h[1] + uy * 10 + ny * j * 10], a = j * 0.42, cx = Math.cos(a), sx = Math.sin(a), vx = ux * cx - uy * sx, vy = ux * sx + uy * cx;
    const tip = [b0[0] + vx * 30 - nx * 6, b0[1] + vy * 30 - ny * 6], mid = [b0[0] + vx * 18 + nx * 4, b0[1] + vy * 18 + ny * 4];
    line(g, qc(b0, mid, tip, 8), 8, FC); line(g, qc(b0, mid, tip, 8), 4, "#ece4f0"); ell(g, tip[0], tip[1], 3.4, 3.4, SANGUE_B, 1.4); }
    escorrido(g, h[0] + ux * 6, h[1] + uy * 6 + 4, 14, 2.6); }); };

// ---------- BF nervoso ----------
EYES.nervo = (g, x, y) => { ell(g, x, y + 1, 8.5, 12, FC, 0); ell(g, x - 2.6, y - 4, 2.6, 3.2, "#ffffff", 0); };
RMOUTH.grinNervoso = (g, x, y) => { const top = qc([x - 40, y - 2], [x, y + 8], [x + 40, y - 2], 16), bot = qc([x + 40, y - 2], [x, y + 36], [x - 40, y - 2], 16);
  P(g, [...top, ...bot]); fillLine(g, "#ffffff", 0); g.save(); P(g, [...top, ...bot]); g.clip(); line(g, qc([x - 40, y + 10], [x, y + 20], [x + 40, y + 10]), 3, FC); for (let i = -2; i <= 2; i++) line(g, [[x + i * 13, y - 6], [x + i * 13 + 1, y + 34]], 2.6, FC); g.restore();
  const w = []; for (let i = 0; i <= 16; i++) { const p = top[i]; w.push([p[0], p[1] + 1.6 * Math.sin(i * 2.1)]); } line(g, w, 5.5, FC); line(g, bot, 5.5, FC); };
const NERVO_BOCA = { grin: "grinNervoso", smile: "grinNervoso", smirk: "squiggle", flat: "squiggle" };
TALKM.grinNervoso = ["grinNervoso", "open"];

// ---------- rostos .exe (unidades do rosto: cabeça ~85 de raio; (cx, cy) = centro da cabeça) ----------
const EXE_ROSTO = {
  toninho: {
    dentro: (g, cx, cy, op, o, R) => { const t = op.talk ?? 0, ab = t > 0 ? 0.3 + 0.7 * t : 0, fecha = op.expr === "grin" && !t;
      for (const s of [-1, 1]) sombraOlho(g, cx + s * 30, cy - 16, 48, 0.55);
      for (const s of [-1, 1]) { const ini = [cx + s * 5, cy - 6], fim = [cx + s * 58, cy - 32];
        P(g, [ini, ...qc(ini, [cx + s * 22, cy - 42], fim, 12), ...qc(fim, [cx + s * 40, cy + 8], ini, 12)]); fillLine(g, PRETO, 4.5, FC);
        brilhoVermelho(g, cx + s * 29, cy - 17, 4.4); }
      escorrido(g, cx - 30, cy - 2, 44, 3.4, PRETO_S); escorrido(g, cx - 42, cy - 6, 20, 2.4, PRETO_S); escorrido(g, cx + 33, cy - 3, 26, 3, PRETO_S);
      for (const s of [-1, 1]) line(g, [[cx + s * 2, cy - 30], [cx + s * 60, cy - 54]], 7.5, FC);
      const L = 76, top = qc([cx - L, cy - 4], [cx, cy + 34], [cx + L, cy - 4], 26), fundo = cy + (fecha ? 46 : 62 + ab * 52), bot = qc([cx + L, cy - 4], [cx, fundo], [cx - L, cy - 4], 26);
      P(g, [...top, ...bot]); fillLine(g, "#1a0306", 0);
      g.save(); P(g, [...top, ...bot]); g.clip(); if (ab > 0.3) ell(g, cx + 8, cy + 34 + ab * 26, 26, 12, "#7d1f2c", 0); line(g, top, 7, "#7a1020"); line(g, bot, 6, "#7a1020");
      dentesSerra(g, top, fecha ? 18 : 15, 1); dentesSerra(g, bot, fecha ? 18 : 13, -1); g.restore();
      P(g, [...top, ...bot]); fillLine(g, null, 5.5, FC);
      for (const s of [-1, 1]) line(g, qc([cx + s * (L + 2), cy - 16], [cx + s * (L + 10), cy - 2], [cx + s * (L - 2), cy + 12]), 4, FC);
      pontos(g, [[cx + 46, cy + 50], [cx + 64, cy + 34], [cx + 78, cy + 30]], "#cfc3dc", 3, 6); },
    fora: (g, cx, cy, op) => { const t = op.talk ?? 0; escorrido(g, cx - 66, cy + 8, 26 + 20 * t, 3.2); escorrido(g, cx + 62, cy + 10, 42, 3.8); escorrido(g, cx + 14, cy + 70 + 30 * t, 22, 3); },
  },
  kaique: {
    dentro: (g, cx, cy, op, o, R) => { const t = op.talk ?? 0, yE = cy - 12;
      sombraOlho(g, cx - 28, yE, 44, 0.6); sombraOlho(g, cx + 28, yE, 40, 0.35);
      blobPath(g, cx - 28, yE, 22, rng(77), 1.1, 11); g.fillStyle = PRETO; g.fill(); g.lineWidth = 4.5; g.strokeStyle = FC; g.stroke();
      for (const k of [-1, 0, 1]) { const x = cx - 28 + k * 12; line(g, [[x - 5, yE - 30], [x + 5, yE - 16]], 2.6, "#5a5a5a"); line(g, [[x + 5, yE - 30], [x - 5, yE - 16]], 2.6, "#5a5a5a"); }
      escorrido(g, cx - 34, yE + 14, 64, 4.4, SANGUE_B); escorrido(g, cx - 20, yE + 16, 38, 3.2, SANGUE); escorrido(g, cx - 44, yE + 10, 22, 2.6, SANGUE);
      g.save(); g.shadowColor = "#ff1010"; g.shadowBlur = 26; ell(g, cx + 28, yE, 22, 22, "#c8101c", 0); g.restore(); ell(g, cx + 28, yE, 22, 22, "#c8101c", 5);
      ell(g, cx + 28, yE, 13, 13, "#e8262f", 0); ell(g, cx + 29, yE + 1, 8, 8, PRETO, 0); ell(g, cx + 21, yE - 8, 4.4, 3.4, "#ffd6d6", 0);
      line(g, qc([cx + 8, yE + 26], [cx + 28, yE + 34], [cx + 50, yE + 24]), 3, "rgba(40,40,40,0.6)");
      line(g, [[cx - 10, cy - 46], [cx - 50, cy - 36]], 6.5, FC); line(g, qc([cx + 10, cy - 52], [cx + 34, cy - 64], [cx + 54, cy - 50]), 6.5, FC);
      const my = cy + 32, w = 30, gap = t > 0 ? 4 + 18 * t : 0;
      if (gap) { P(g, [...qc([cx - w, my], [cx, my - gap * 1.2], [cx + w, my], 12), ...qc([cx + w, my], [cx, my + gap * 1.6], [cx - w, my], 12)]); fillLine(g, "#120306", 4, FC); ell(g, cx + 4, my + gap * 0.5, 10, gap * 0.35, "#5c1a22", 0); }
      else line(g, qc([cx - w, my], [cx, my + 4], [cx + w, my]), 5, FC);
      for (let i = -3; i <= 3; i++) { const x = cx + i * 9.5, up = gap * 0.6, dn = gap * 0.8;
        if (gap && Math.abs(i) < 2) { line(g, [[x - 3, my - 10 - up], [x + 1, my - 3 - up]], 2.6, "#3a3a3a"); line(g, [[x + 1, my + 3 + dn], [x - 2, my + 10 + dn]], 2.6, "#3a3a3a"); continue; }
        line(g, [[x - 4, my - 9], [x + 4, my + 9]], 2.8, "#3a3a3a"); line(g, [[x + 4, my - 9], [x - 4, my + 9]], 2.8, "#3a3a3a"); }
      for (const [i, l] of [[-2, 14], [-1, 26], [0, 18], [1, 30], [2, 12]]) escorrido(g, cx + i * 11, my + 8 + gap * 0.8, l + 10 * t, 2.8, i % 2 ? SANGUE_B : SANGUE);
      line(g, [[cx + 70, cy - 64], [cx + 58, cy - 50], [cx + 66, cy - 42], [cx + 52, cy - 30]], 3.4, FC); },
    fora: (g, cx, cy, op) => { escorrido(g, cx - 34, cy + 66, 30, 3.6, SANGUE_B); escorrido(g, cx + 6, cy + 74, 18 + 16 * (op.talk ?? 0), 3); },
  },
  zefa: {
    dentro: (g, cx, cy, op, o, R) => { const t = op.talk ?? 0, ab = op.expr === "grin" && !t ? 0.55 : 0.75 + 0.25 * t;
      for (const s of [-1, 1]) { line(g, qc([cx + s * 54, cy - 34], [cx + s * 66, cy + 22], [cx + s * 44, cy + 74]), 4, "rgba(70,20,20,0.55)"); line(g, qc([cx + s * 40, cy + 2], [cx + s * 46, cy + 36], [cx + s * 32, cy + 70]), 3, "rgba(70,20,20,0.4)"); }
      for (const s of [-1, 1]) { sombraOlho(g, cx + s * 28, cy - 18, 46, 0.6);
        const top = [cx + s * 20, cy - 50], bot = [cx + s * 30, cy + 18];
        P(g, [top, ...qc(top, [cx + s * 56, cy - 40], bot, 14), ...qc(bot, [cx + s * 4, cy - 14], top, 14)]); fillLine(g, PRETO, 4.5, FC);
        escorrido(g, cx + s * 30, cy + 12, 30 + (s > 0 ? 18 : 4), 3.8, PRETO_S);
        for (let k = 0; k < 3; k++) line(g, [[cx + s * 56, cy - 30 + k * 10], [cx + s * 70, cy - 36 + k * 12]], 2.4, "rgba(70,20,20,0.55)"); }
      const rx = 22 + 8 * ab, ry = 26 + 22 * ab, my = cy + 26 + ry, boca = sup(cx, my, rx, ry, 2.1, 1.7, 48);
      P(g, boca); fillLine(g, PRETO, 0);
      g.save(); P(g, boca); g.clip(); ell(g, cx, my + ry * 0.75, rx * 0.7, ry * 0.4, "#3a0a10", 0);
      P(g, [[cx - 14, my - ry - 2], [cx - 4, my - ry - 2], [cx - 5, my - ry + 13], [cx - 13, my - ry + 11]]); fillLine(g, "#efe6cc", 2, FC);
      P(g, [[cx + 8, my - ry - 2], [cx + 16, my - ry - 2], [cx + 15, my - ry + 8], [cx + 9, my - ry + 10]]); fillLine(g, "#d8c48a", 2, FC);
      P(g, [[cx - 2, my + ry + 2], [cx + 7, my + ry + 2], [cx + 6, my + ry - 9], [cx - 1, my + ry - 8]]); fillLine(g, "#d8c48a", 2, FC); g.restore();
      P(g, boca); fillLine(g, null, 5.5, FC); line(g, qc([cx - rx + 4, my - ry * 0.6], [cx, my - ry - 6], [cx + rx - 4, my - ry * 0.6]), 3, "#6a1a20");
      escorrido(g, cx - rx + 2, my - ry * 0.2, 22, 3); escorrido(g, cx + rx - 4, my, 30, 3.4); },
    fora: (g, cx, cy, op) => { escorrido(g, cx - 6, cy + 76, 26 + 14 * (op.talk ?? 0), 4); },
  },
  valdo: {
    dentro: (g, cx, cy, op, o, R) => { const t = op.talk ?? 0, ab = t > 0 ? 0.35 + 0.65 * t : 0.2;
      const R2 = rng(91), borda = []; for (let i = 0; i <= 16; i++) borda.push([cx + 6 + (i % 2 ? 9 : -7) * (0.6 + R2() * 0.6) - i * 0.6, cy - 96 + i * 12]);
      const cav = [...borda, [cx + 130, cy + 100], [cx + 130, cy - 100]];
      const gr = g.createLinearGradient(cx, cy - 80, cx + 90, cy + 80); gr.addColorStop(0, "#f8f2e0"); gr.addColorStop(1, "#cfc2a0"); P(g, cav); g.fillStyle = gr; g.fill(); g.save(); P(g, cav); g.clip(); sombraOlho(g, cx + 50, cy + 30, 34, 0.28); sombraOlho(g, cx + 70, cy - 50, 30, 0.18); line(g, qc([cx + 18, cy + 12], [cx + 52, cy + 2], [cx + 84, cy + 14]), 3, "rgba(90,70,40,0.45)"); g.restore();
      for (const [x0, y0, pts] of [[cx + 58, cy - 72, [[-10, 18], [4, 30], [-8, 44]]], [cx + 74, cy + 8, [[-14, 8], [-6, 22], [-20, 30]]], [cx + 40, cy - 46, [[12, 10], [6, 22]]]]) { const pp = [[x0, y0]]; let x = x0, y = y0; for (const [a, b] of pts) pp.push([x0 + a, y0 + b]); line(g, pp, 3, FC); }
      sombraOlho(g, cx + 32, cy - 14, 40, 0.5); blobPath(g, cx + 32, cy - 14, 22, rng(33), 1.05, 10); g.fillStyle = PRETO; g.fill(); g.lineWidth = 4; g.strokeStyle = FC; g.stroke(); brilhoVermelho(g, cx + 34, cy - 12, 4);
      P(g, [[cx + 8, cy + 2], [cx + 20, cy + 6], [cx + 16, cy + 22], [cx + 10, cy + 18]]); fillLine(g, PRETO, 2.4, FC);
      line(g, borda, 10, "#5e1019"); line(g, borda, 4, "#b8323e"); for (let i = 2; i < borda.length - 2; i += 3) { const [x, y] = borda[i]; P(g, [[x - 2, y - 6], [x - 14, y + 4], [x - 4, y + 10]]); fillLine(g, o.headCol ?? HEAD, 2, FC); }
      sombraOlho(g, cx - 28, cy - 12, 40, 0.5); ell(g, cx - 28, cy - 12, 15, 18, PRETO, 4); brilhoVermelho(g, cx - 27, cy - 10, 3.6);
      escorrido(g, cx - 30, cy + 4, 34, 3.2, PRETO_S); escorrido(g, cx - 18, cy + 4, 20, 2.4, SANGUE_B);
      line(g, [[cx - 8, cy - 40], [cx - 56, cy - 54]], 7.5, FC);
      const top = qc([cx - 58, cy + 18], [cx, cy + 36], [cx + 64, cy + 14], 22), fundo = cy + 54 + ab * 46, bot = qc([cx + 64, cy + 14], [cx + 6, fundo + 14], [cx - 58, cy + 18], 22);
      P(g, [...top, ...bot]); fillLine(g, "#1d0507", 0);
      g.save(); P(g, [...top, ...bot]); g.clip(); ell(g, cx + 4, fundo - 6, 24, 11, "#9a5a5f", 0);
      const cores = ["#d9c36a", "#bfa046", "#8c7330", "#cdb35a"], falta = new Set([3, 7, 12]);
      for (let i = 1; i < top.length - 1; i += 2) { if (falta.has(i)) continue; const [x, y] = top[i]; const h = 12 + ((i * 7) % 6); P(g, [[x - 5.5, y - 4], [x + 5.5, y - 4], [x + 5, y + h], [x - 4.5, y + h - 2]]); fillLine(g, cores[i % 4], 2, FC); }
      for (let i = 3; i < bot.length - 3; i += 2) { if (i === 9 || i === 15) continue; const [x, y] = bot[i]; const h = 9 + ((i * 5) % 5); P(g, [[x - 5, y + 4], [x + 5, y + 4], [x + 4, y - h], [x - 4, y - h + 2]]); fillLine(g, cores[(i + 1) % 4], 2, FC); }
      g.restore(); P(g, [...top, ...bot]); fillLine(g, null, 5, FC);
      P(g, [[cx - 30, fundo + 12], [cx - 6, fundo + 14], [cx - 14, fundo + 34], [cx - 20, fundo + 26], [cx - 26, fundo + 36]]); fillLine(g, "#1d1714", 3, FC); },
    fora: (g, cx, cy, op) => { escorrido(g, cx + 6, cy + 72, 40, 4); escorrido(g, cx + 44, cy + 62, 22, 3); },
  },
};
// ---------- marcas no corpo (por dentro do recorte do corpo) ----------
const EXE_CORPO = {
  toninho: (g, b) => { pontos(g, [[b.cx - 50, b.y0 + 40], [b.cx - 20, b.y0 + 80], [b.cx + 10, b.y0 + 96], [b.cx + 46, b.y0 + 140]], "#e6dcea", 6, 10); },
  kaique: (g, b) => { pontos(g, [[b.cx + 40, b.y0 + 30], [b.cx + 20, b.y0 + 70], [b.cx + 34, b.y0 + 110]], "#bdbdbd", 4, 8); },
  zefa: (g, b, o, R) => { for (const [x, y, r] of [[-30, 50, 12], [36, 120, 9], [-10, 160, 14]]) mancha(g, b.cx + x, b.y0 + y, r, R, SANGUE, SANGUE_B, 2); },
  valdo: (g, b, o, R) => { const y0 = b.y1 - 64, pts = [[b.x0 - 30, b.y1 + 30]]; for (let x = b.x0 - 30, i = 0; x <= b.x1 + 30; x += 14, i++) pts.push([x, y0 + (i % 2 ? 0 : 26 + (i * 13) % 18)]); pts.push([b.x1 + 30, b.y1 + 30]);
    P(g, pts); fillLine(g, "rgba(20,10,24,0.92)", 0); line(g, pts.slice(1, -1), 3, FC);
    for (const [x, y] of [[-44, 30], [40, 90]]) { const q = []; for (let i = 0; i < 9; i++) q.push([b.cx + x + (i % 2 ? 10 : -10), b.y0 + y + i * 9]); line(g, q, 3, FC); } },
};
PROPS.panSangue = (g, x, y) => { PROPS.pan(g, x, y); limpo(g, () => { const R = rng(5); mancha(g, x - 14, y - 66, 20, R); mancha(g, x + 14, y - 44, 11, R); escorrido(g, x - 30, y - 34, 26, 3.6); escorrido(g, x + 4, y - 24, 40, 4.2); for (let i = 0; i < 5; i++) ell(g, x - 40 + R() * 60, y - 100 + R() * 30, 3 + R() * 3, 3 + R() * 3, SANGUE, 1.4); }); };
Object.assign(CAST, {
  toninhoExe: { ...CAST.toninho3, name: "Toninho.exe", exe: "toninho", hatCol: "#3a2266", bag: "#2c1a4d", top: "#4a2d7a", pants: "#1c1733", nuca: "#120c1c", headCol: "#ddd3e6", headSh: "#9283a8", limbCol: "#2a1c2c", garras: true, shoes: "#1a1220",
    exeFiltro: "saturate(0.9) brightness(0.96)", dano: { sangue: [{ onde: "peito", k: 1.1, grande: true }, { onde: "barra", k: 0.8 }], rasgado: ["barriga"], mordida: ["bracoE"] } },
  kaiqueExe: { ...CAST.kaique3, name: "Kaíque.exe", exe: "kaique", headCol: "#c4c4c4", headSh: "#7c7c7c", exeFiltro: "grayscale(1) contrast(1.12) brightness(0.9)", dano: { sangue: [{ onde: "gola", k: 0.9 }, { onde: "maoE", k: 0.9 }], rasgado: ["ombroD", "barra"] } },
  zefaExe: { ...CAST.zefa3, name: "Vó Zefa.exe", exe: "zefa", hatCol: "#5a1016", top: "#6e1a1e", headCol: "#ead5c6", headSh: "#a88078", limbCol: "#2e1a18", exeFiltro: "sepia(0.35) saturate(1.35) brightness(0.84)", dano: { sangue: [{ onde: "maoE", k: 1 }], rasgado: ["ladoE"], mordida: ["bracoD"] } },
  valdoExe: { ...CAST.valdo3, name: "Coach Valdo.exe", exe: "valdo", top: "#3d1f52", headCol: "#d9bfb4", headSh: "#93766e", exeFiltro: "saturate(0.7) brightness(0.92)", dano: { sangue: [{ onde: "gola", k: 1.1, grande: true }, { onde: "barriga", k: 0.8 }], rasgado: ["peito", "ombroE"] } },
  bfNervoso: { ...CAST.bf, name: "Boyfriend", nervoso: true, dano: { suor: 0.8, palidez: 0.35 } },
  bfCostas: { ...CAST.bf, name: "Boyfriend (de costas)", costasCine: true },
});

// ---------- BF de costas, por cima do ombro (plano de cinema da parte do Toninho.exe) ----------
// origem (0, 0) = centro da borda de baixo do quadro (o corpo sai cortado pela borda da tela)
// op: { rot, dy, sq, cab: [dx, dy, giro], R: [cotovelo x, y, mão x, y], L: [...], micRot, suor (0..1), gotas (fase), tint }
export const bfCostas = (g, o, op = {}) => { const hc = o.hair ?? "#35b6dc", cc = o.hatCol ?? "#e0303a", TEE = "#f7f5f0";
  // mesmas medidas do BF de frente (criança: cabeça 100, corpo 62 x 170), só que visto por trás e cortado na cintura
  g.save(); g.translate(0, op.dy ?? 0); if (op.rot) { g.translate(0, 40); g.rotate(op.rot); g.translate(0, -40); } const sq = op.sq ?? 0; if (sq) g.scale(1 + sq * 0.6, 1 - sq);
  const BW = 62, bodyBot = 46, bodyTop = bodyBot - 170, [cdx, cdy, giro] = op.cab ?? [0, 0, 0], hx = cdx, hy = bodyTop - 62 + cdy, limb = 24;
  const R = op.R ?? [118, -128, 92, -206], L = op.L ?? [-84, -60, -82, 10], SH = (s) => [s * (BW - 8), bodyTop + 52];
  // cabelo espetado dos lados (o mesmo de frente) fica atrás de tudo
  g.save(); g.translate(hx, hy); g.rotate(giro ?? 0); g.scale(-1, 1); HAIR_BEHIND.bfHair(g, 0, 0, o); g.restore();
  // braços, mão e microfone (a mão do microfone aparece do lado da cabeça)
  for (const [s, A] of [[1, R], [-1, L]]) { const sh = SH(s); limbStroke(g, qc(sh, [A[0], A[1]], [A[2], A[3]], 12), limb, limb * 0.9, LIMB); }
  g.save(); g.translate(R[2], R[3]); g.rotate(op.micRot ?? -0.45); g.scale(1.25, 1.25); PROPS.microfone(g, 0, -26); g.restore(); ell(g, R[2], R[3], 17, 17, LIMB, 3.5); line(g, [[R[2] - 13, R[3] - 6], [R[2] - 4, R[3] - 10]], 6, FC);
  ell(g, L[2], L[3], 16, 16, LIMB, 3.5);
  // costas: a mesma pílula do corpo, camiseta branca lisa atrás
  const bcy = (bodyTop + bodyBot) / 2, pill = sup(0, bcy, BW, 85, 2.2, 2.5).map(([x, y]) => [x * (1 + 0.13 * (y - bcy) / 85), y]);
  g.save(); P(g, pill); g.clip(); g.fillStyle = TEE; g.fillRect(-BW * 1.5, bodyTop - 10, BW * 3, 200);
  line(g, qc([-BW - 10, bodyTop + 34], [0, bodyTop + 46], [BW + 10, bodyTop + 30]), 2.6, "#cfc8bb"); line(g, qc([4, bodyTop + 14], [0, bodyTop + 90], [6, bodyBot]), 2.4, "rgba(40,20,30,0.16)");
  if (op.suor) { ell(g, -6, bodyTop + 70, 22 * op.suor, 32 * op.suor, "rgba(110,140,165,0.16)", 0); }
  const shg = g.createLinearGradient(-BW * 1.2, 0, BW * 1.2, 0); shg.addColorStop(0, "rgba(255,255,255,0.10)"); shg.addColorStop(0.55, "rgba(0,0,0,0)"); shg.addColorStop(1, "rgba(30,15,40,0.22)"); g.fillStyle = shg; g.fillRect(-BW * 1.5, bodyTop - 10, BW * 3, 200);
  g.restore(); inkRing(g, pill, 11, 0.35, Math.PI * 0.5, FC);
  if (op.Lfrente) { const sh = SH(-1); limbStroke(g, qc(sh, [L[0], L[1]], [L[2], L[3]], 12), limb, limb * 0.9, LIMB); ell(g, L[2], L[3], 16, 16, LIMB, 3.5); if (op.punho) line(g, [[L[2] + 12, L[3] - 8], [L[2] + 4, L[3] - 16]], 6, FC); }
  // cabeça por trás: o boné virado pra trás mostra a aba azul pra câmera; o cabelo ciano cobre a nuca
  g.save(); g.translate(hx, hy); g.rotate(giro ?? 0);
  const cab = sup(0, 0, 102, 95, 2.05, 2.25, 80); softShade(g, cab, 0, 0, 100, HEAD, HEAD_SH); inkRing(g, cab, 12, 0.35, Math.PI * 0.5, FC);
  const cabelo = [[-106, -40], [106, -40]]; const N = 12; for (let i = 0; i <= N; i++) { const a = (-8 + i * 196 / N) * D2R, r = i % 2 ? 92 : 112; cabelo.push([Math.cos(a) * r * 1.02, Math.sin(a) * r * 0.9 + 2]); }
  softShade(g, cabelo, 0, -20, 120, hc, mulc(hc, 0.62)); inkRing(g, cabelo, 8, 0.3, Math.PI * 0.5, FC);
  for (const dx of [-54, -20, 16, 50]) line(g, qc([dx * 0.6, -30], [dx * 1.05, 20], [dx * 1.2, 66]), 3, mulc(hc, 0.66)); line(g, qc([-64, -16], [-36, -26], [-8, -22]), 5, "rgba(255,255,255,0.35)");
  const cy = -24, dome = [[-104, cy - 30], ...qc([-104, cy - 30], [-112, cy - 150], [0, cy - 146]), ...qc([0, cy - 146], [112, cy - 150], [104, cy - 30])];
  softShade(g, dome, 0, cy - 100, 110, cc, mulc(cc, 0.7)); inkRing(g, dome, 9, 0.3, Math.PI * 0.5, FC);
  for (const dx of [-50, 0, 50]) line(g, qc([0, cy - 146], [dx * 0.9, cy - 110], [dx * 1.5, cy - 34]), 3, mulc(cc, 0.62)); ell(g, 0, cy - 146, 9, 6, mulc(cc, 0.85), 3.5); line(g, qc([-60, cy - 120], [-20, cy - 136], [20, cy - 134]), 7, "rgba(255,255,255,0.35)");
  const aba = [...qc([-106, cy - 32], [0, cy - 12], [106, cy - 32], 16), ...qc([106, cy - 32], [112, cy + 6], [64, cy + 16], 10), ...qc([64, cy + 16], [0, cy + 28], [-64, cy + 16], 12), ...qc([-64, cy + 16], [-112, cy + 6], [-106, cy - 32], 10)];
  softShade(g, aba, 0, cy, 100, "#2d4fa8", "#1d3478"); inkRing(g, aba, 7, 0.3, Math.PI * 0.5, FC); line(g, qc([-88, cy - 22], [0, cy - 2], [88, cy - 22]), 2.6, "rgba(255,255,255,0.28)");
  // gotas de suor pulando da cabeça (nervoso)
  if (op.suor) { const f = op.gotas ?? 0; for (const [x, y, vx, k, d] of [[-106, 10, -1, 1, 0], [110, -16, 1, 0.85, 0.45], [-90, -70, -1, 0.75, 0.7]]) { const u = (f + d) % 1; if (u > 0.8) continue; const gx = x + vx * u * 50, gy = y - 24 * Math.sin(u * Math.PI) + u * 36;
    P(g, [[gx, gy - 14 * k], [gx - 8 * k, gy + 2 * k], ...qc([gx - 8 * k, gy + 2 * k], [gx, gy + 14 * k], [gx + 8 * k, gy + 2 * k], 6)]); fillLine(g, "#8fd0f5", 3, FC); ell(g, gx - 2.6 * k, gy - 1, 2.2 * k, 3 * k, "#fff", 0); } }
  g.restore();
  g.restore(); };
