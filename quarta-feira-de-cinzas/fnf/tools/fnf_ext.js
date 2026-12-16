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
export const drawFNF = (g, o, opts = {}) => { const after = opts.after, m = opts.mic; const op = { ...opts };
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
