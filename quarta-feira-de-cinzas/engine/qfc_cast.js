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
