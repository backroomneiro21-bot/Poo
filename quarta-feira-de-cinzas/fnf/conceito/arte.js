// desenhos do conceito: setas, palco, interface do jogo (tudo em canvas, mesmo traço da série)
export const INK = '#2b1f1c';
export const COR_SETA = ['#c24b99', '#00ffff', '#12fa05', '#f9393f']; // esquerda, baixo, cima, direita (cores clássicas)
export const COR_SETA_QFC = ['#b04fd6', '#2fb6f0', '#3fcf4a', '#ef3a3a'];

// seta no estilo FNF, com contorno grosso de nanquim da série. dir: 0 esq, 1 baixo, 2 cima, 3 dir
export const seta = (g, x, y, dir, s, cor, cheia = true, alpha = 1) => {
  g.save(); g.translate(x, y); g.rotate([Math.PI / 2 * 3, Math.PI, 0, Math.PI / 2][dir]); g.scale(s / 100, s / 100); g.globalAlpha = alpha;
  const pts = [[0, -46], [44, 2], [20, 2], [20, 44], [-20, 44], [-20, 2], [-44, 2]];
  g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.lineJoin = 'round';
  g.lineWidth = 16; g.strokeStyle = INK; g.stroke();
  g.fillStyle = cheia ? cor : '#8d8aa0'; g.fill();
  if (cheia) { g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-50, -50, 34, 100); g.restore(); }
  g.lineWidth = 5; g.strokeStyle = cheia ? 'rgba(255,255,255,0.8)' : '#c9c6d6'; g.stroke();
  g.restore();
};

const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

// fundo de cada música
export const pintaFundo = (g, W, H, tipo, seed = 7) => {
  const R = rnd(seed);
  if (tipo === 'rua') { // Rua do Bloco, Rio, sábado de Carnaval ao pôr do sol (44 °C)
    let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ff8a3d'); gr.addColorStop(0.45, '#ffc36b'); gr.addColorStop(0.75, '#ffe1a3'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,240,200,0.9)'; g.beginPath(); g.arc(W * 0.5, H * 0.42, H * 0.12, 0, 7); g.fill();
    // sobrados coloridos
    const cores = ['#e8736b', '#5fb3c9', '#f2d06b', '#8fcf8a', '#d58fd0', '#f29e5c', '#7fa6e6'];
    let x = -20; while (x < W) { const w = 120 + R() * 110, h = H * (0.32 + R() * 0.16), c = cores[Math.floor(R() * cores.length)];
      g.fillStyle = c; g.fillRect(x, H * 0.72 - h, w, h); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(x, H * 0.72 - h, w, h);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { const wx = x + 18 + i * (w / 2), wy = H * 0.72 - h + 22 + j * 62; if (wy > H * 0.66) continue; g.fillStyle = '#3b3550'; g.fillRect(wx, wy, w / 2 - 34, 38); g.strokeRect(wx, wy, w / 2 - 34, 38); }
      x += w; }
    // bandeirinhas
    for (let k = 0; k < 2; k++) { const y0 = H * (0.16 + k * 0.1); g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); for (let i = 0; i <= 40; i++) { const xx = W * i / 40; g.lineTo(xx, y0 + Math.sin(i / 40 * Math.PI) * 40); } g.stroke();
      for (let i = 0; i < 40; i++) { const xx = W * (i + 0.5) / 40, yy = y0 + Math.sin((i + 0.5) / 40 * Math.PI) * 40; g.fillStyle = ['#e0242a', '#f5d23a', '#3d8fd6', '#58a845', '#c05bd6'][i % 5]; g.beginPath(); g.moveTo(xx - 11, yy); g.lineTo(xx + 11, yy); g.lineTo(xx, yy + 26); g.closePath(); g.fill(); g.lineWidth = 2; g.stroke(); } }
    g.fillStyle = '#c9b89a'; g.fillRect(0, H * 0.72, W, H * 0.06); g.fillStyle = '#5a5560'; g.fillRect(0, H * 0.78, W, H * 0.22);
    g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, H * 0.72); g.lineTo(W, H * 0.72); g.moveTo(0, H * 0.78); g.lineTo(W, H * 0.78); g.stroke();
    g.setLineDash([60, 50]); g.strokeStyle = '#f2e7c8'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, H * 0.93); g.lineTo(W, H * 0.93); g.stroke(); g.setLineDash([]);
  } else if (tipo === 'vip') { // Zona Segura VIP do Coach Valdo (Shopping Resende), noite
    let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1a1030'); gr.addColorStop(0.7, '#3b1d5c'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = '#2a1a40'; g.fillRect(W * 0.06, H * 0.12, W * 0.88, H * 0.6); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(W * 0.06, H * 0.12, W * 0.88, H * 0.6);
    g.font = `${H * 0.09}px Lilita`; g.textAlign = 'center'; g.shadowColor = '#e5c158'; g.shadowBlur = 25; g.fillStyle = '#ffe28a'; g.fillText('ZONA SEGURA VIP', W / 2, H * 0.27); g.shadowBlur = 0;
    g.font = `${H * 0.04}px Lilita`; g.fillStyle = '#d6b8ff'; g.fillText('ZUMBI ZERO · R$ 999 · PIX ACEITO', W / 2, H * 0.35);
    for (let i = 0; i < 9; i++) { const x = W * (0.1 + i * 0.1); g.fillStyle = i % 2 ? '#5b2a86' : '#e5c158'; g.fillRect(x, H * 0.4, W * 0.05, H * 0.3); g.strokeRect(x, H * 0.4, W * 0.05, H * 0.3); }
    g.fillStyle = '#8a1630'; g.fillRect(0, H * 0.72, W, H * 0.28); g.strokeRect(-5, H * 0.72, W + 10, H * 0.3);
    for (let i = 0; i < 7; i++) { const x = W * (0.05 + i * 0.15); g.fillStyle = '#e5c158'; g.fillRect(x - 6, H * 0.6, 12, H * 0.14); g.strokeRect(x - 6, H * 0.6, 12, H * 0.14); }
    g.strokeStyle = '#b0203a'; g.lineWidth = 10; g.beginPath(); for (let i = 0; i < 6; i++) { const a = W * (0.05 + i * 0.15), b = a + W * 0.15; g.moveTo(a, H * 0.62); g.quadraticCurveTo((a + b) / 2, H * 0.68, b, H * 0.62); } g.stroke();
  } else { // Av. Paulista sob garoa, noite, trio elétrico e a horda
    let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#20283a'); gr.addColorStop(0.7, '#4a5872'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    let x = -10; while (x < W) { const w = 90 + R() * 120, h = H * (0.4 + R() * 0.3); g.fillStyle = '#2c3346'; g.fillRect(x, H * 0.74 - h, w, h); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(x, H * 0.74 - h, w, h);
      for (let j = 0; j < h / 34 - 1; j++) for (let i = 0; i < w / 26 - 1; i++) if (R() < 0.45) { g.fillStyle = R() < 0.5 ? '#ffd98a' : '#9fd4f5'; g.fillRect(x + 10 + i * 26, H * 0.74 - h + 14 + j * 34, 12, 18); } x += w + 6; }
    g.fillStyle = '#d2362b'; g.fillRect(W * 0.3, H * 0.52, W * 0.4, H * 0.05); g.fillRect(W * 0.3, H * 0.52, W * 0.025, H * 0.22); g.fillRect(W * 0.675, H * 0.52, W * 0.025, H * 0.22); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(W * 0.3, H * 0.52, W * 0.4, H * 0.05);
    g.fillStyle = '#3a3e4a'; g.fillRect(0, H * 0.74, W, H * 0.26); g.beginPath(); g.moveTo(0, H * 0.74); g.lineTo(W, H * 0.74); g.stroke();
    g.strokeStyle = 'rgba(200,225,255,0.35)'; g.lineWidth = 2; for (let i = 0; i < 260; i++) { const a = R() * W, b = R() * H; g.beginPath(); g.moveTo(a, b); g.lineTo(a - 6, b + 26); g.stroke(); }
  }
};

// caixa de som do trio (onde a Duda senta) — no lugar da caixa de som da GF original
export const caixaDeSom = (g, x, y, w, h, beat = 0) => { // (x, y) = centro do topo
  const x0 = x - w / 2; g.lineWidth = 7; g.strokeStyle = INK; g.lineJoin = 'round';
  rr(g, x0, y, w, h, 18); g.fillStyle = '#2a2730'; g.fill(); g.stroke();
  for (const s of [-1, 1]) { const cx = x + s * w * 0.24, cy = y + h * 0.56, r = h * 0.28 * (1 + beat * 0.06);
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = '#4a4656'; g.fill(); g.stroke(); g.beginPath(); g.arc(cx, cy, r * 0.55, 0, 7); g.fillStyle = '#1b1a20'; g.fill(); g.stroke(); g.beginPath(); g.arc(cx, cy, r * 0.18, 0, 7); g.fillStyle = '#8a8698'; g.fill(); }
  rr(g, x - w * 0.36, y + h * 0.08, w * 0.72, h * 0.16, 8); g.fillStyle = '#f2a81d'; g.fill(); g.lineWidth = 4; g.stroke();
  g.fillStyle = INK; g.font = `${h * 0.12}px Lilita`; g.textAlign = 'center'; g.fillText('RAPIDINHO SOUND', x, y + h * 0.21); g.fillStyle = '#f2a81d'; g.font = `${h * 0.09}px Lilita`; g.fillText('TRIO DO BLOCO', x, y + h * 0.96);
};

// interface do jogo (setas no topo, barra de vida, placar)
export const interfaceJogo = (g, W, H, k = 1, pressed = -1) => {
  const s = 74 * k, top = 70 * k;
  for (let side = 0; side < 2; side++) for (let d = 0; d < 4; d++) { const x = (side ? W * 0.56 : W * 0.06) + d * s * 1.12 + s / 2; seta(g, x, top, d, s, COR_SETA_QFC[d], side === 1 && d === pressed, 1); }
  // barra de vida
  const bw = W * 0.5, bx = W * 0.25, by = H - 110 * k, bh = 20 * k; g.lineWidth = 6 * k; g.strokeStyle = INK;
  g.fillStyle = '#5b2a86'; g.fillRect(bx, by, bw, bh); g.fillStyle = '#f2a81d'; g.fillRect(bx + bw * 0.42, by, bw * 0.58, bh); g.strokeRect(bx, by, bw, bh);
  g.fillStyle = '#fff'; g.font = `${20 * k}px Lilita`; g.textAlign = 'center'; g.lineWidth = 5 * k; g.strokeStyle = INK;
  const t = 'Pontos: 12.450  •  Erros: 2  •  Precisão: 97,3%  •  GELO: 29h'; g.strokeText(t, W / 2, by + 66 * k); g.fillText(t, W / 2, by + 66 * k);
  return { bx, by, bw, bh };
};
