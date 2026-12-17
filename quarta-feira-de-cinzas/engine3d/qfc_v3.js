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
    g.save(); g.fillStyle = FC; g.font = "bold 9px sans-serif"; g.textAlign = "center"; g.fillText("ZUMBI", x, yy + 4); g.fillText("ZERO", x, yy + 16); g.restore(); P(g, [[x - 8, yy - 56], [x + 8, yy - 56], [x + 8, yy - 40], [x - 8, yy - 40]]); fillLine(g, "#e5c158", 3); P(g, [[x + 8, yy - 54], [x + 18, yy - 52], [x + 18, yy - 46], [x + 8, yy - 46]]); fillLine(g, "#1d1a22", 2); },
  maquininha: (g, x, y) => { P(g, sup(x, y - 30, 20, 36, 3, 3)); fillLine(g, "#f2a81d", 3.5); P(g, [[x - 13, y - 58], [x + 13, y - 58], [x + 13, y - 40], [x - 13, y - 40]]); fillLine(g, "#bfe8c9", 2);
    g.save(); g.fillStyle = FC; g.font = "bold 6.5px sans-serif"; g.textAlign = "center"; g.fillText("R$ 9.999", x, y - 46); g.restore(); for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) ell(g, x + c * 8, y - 30 + r * 8, 2.6, 2.6, "#fff", 1.2); },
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
  const limb = 24 * weight * (o.mini ? 0.86 : 1), legCol = LIMB;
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
  const drawArm = (s, ps0, prop) => { const [a, k, h] = armPts(s, ps0), ps = pname(ps0), col = (side || tq) && s < 0 ? mulc(LIMB, 0.8) : LIMB;
    limbStroke(g, qc(a, k, h, 10), limb, limb * 0.9, col); geo.mao[s] = h; geo.cot[s] = k;
    if (prop && PROPS[prop]) PROPS[prop](g, h[0], h[1]);
    ell(g, h[0], h[1], 16 * weight, 16 * weight, col, 3.5); const sg = side ? 1 : s;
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
  danoCorpo(g, b, o, d, Rn, view);
  if (o.cordao && !back) { const cx0 = b.cx + (tq ? BW * 0.12 : side ? BW * 0.3 : 0), wc = side ? 18 : 44; const ch = qc([cx0 - wc, b.y0 + 2], [cx0, b.y0 + 120], [cx0 + wc, b.y0 + 2]); // cordão de ouro (Ep. 5)
    line(g, ch, 13, FC); line(g, ch, 8, "#f5c63a"); for (let i = 1; i < ch.length - 1; i += 2) ell(g, ch[i][0], ch[i][1], 3, 3, "#fff3b0", 0); ell(g, cx0, b.y0 + 64, 17, 17, "#f5c63a", 4); ell(g, cx0 - 4, b.y0 + 59, 5, 5, "#fff6c8", 0); }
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
  danoMembros(g, geo, d, Rn, limb);
  // cabeça
  g.save(); if (headTilt) { g.translate(hcx, hcy + 90); g.rotate(headTilt * D2R); g.translate(-hcx, -(hcy + 90)); }
  const hp = sup(hcx, hcy, side ? 98 : 102, 95, 2.05, 2.25, 80);
  softShade(g, hp, hcx + (tq ? 10 : side ? 16 : 0), hcy, 100, HEAD, HEAD_SH); inkRing(g, hp, 12 * weight, 0.35, Math.PI * 0.5, FC);
  if (o.zombie) zumbiMarks3(g, o, hcx, hcy, hp, view);
  const fdx = tq ? 30 : 0;
  if (o.beard && !back) { const bc = o.beard, bk = o.beardK ?? 1, top = hcy + 62 - (1 - bk) * 20, bx = hcx + (side ? 40 : fdx), sx = (side ? 0.55 : tq ? 0.9 : 1) * bk;
    const bp = [[-72, -18], ...qc([-72, -18], [-92, 70], [-40, 104]), ...qc([-40, 104], [-20, 92], [0, 118]), ...qc([0, 118], [20, 92], [40, 104]), ...qc([40, 104], [92, 70], [72, -18]), ...qc([72, -18], [0, 20], [-72, -18])].map(([x, y]) => [bx + x * sx, top + y * bk]);
    softShade(g, bp, bx, top + 40, 90, bc, mulc(bc, 0.82)); inkRing(g, bp, 9 * weight, 0.3, Math.PI * 0.5, FC); for (const dx of [-36, -12, 12, 36]) line(g, qc([bx + dx * sx, top + 34 * bk], [bx + dx * 1.15 * sx, top + 62 * bk], [bx + dx * 0.9 * sx, top + 88 * bk]), 3, mulc(bc, 0.78)); }
  if (!back) { if (side) faceLado(g, hcx, hcy, expr, o, opts, hp);
    else { g.save(); g.translate(hcx + fdx, hcy - 8); g.scale(1.2 * (tq ? 0.84 : 1), 1.2); g.translate(-hcx, -(hcy - 8)); face(g, hcx, hcy, expr, look, { blink: opts.blink, talk: opts.talk, moustache: o.moustache, goatee: o.goatee, browCol: o.beard && o.hairStyle === "bald" ? "#9a958c" : LINE }); g.restore(); }
    if (o.palito) palito(g, hcx + fdx + (side ? 70 : 0), hcy + 30, 1);
    if (opts.after) opts.after(g, hcx + fdx, hcy, o); }
  danoCabeca(g, hcx, hcy, d, Rn, view, hp);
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
