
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
