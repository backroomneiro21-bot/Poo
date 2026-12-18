// desenha um quadro de animação: personagem `ch` (de anims.js) na pose `p`, com a origem (pés/assento) em (x, y)
import { drawFNF, pilhaCaixas } from './chars_fnf.js';
export const TINT_MISS = 'grayscale(0.55) sepia(0.5) hue-rotate(215deg) saturate(1.7) brightness(0.85)';
const pinta = (g, ch, p, x, y, k) => {
  g.save(); g.translate(x, y); g.scale(k, k);
  if (ch.sombra) { const a = Math.max(0.12, 0.45 + (p.dy ?? 0) / 300); g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.ellipse(0, -4, 120 * (0.7 + a * 0.6), 18, 0, 0, 7); g.fill(); }
  if (ch.caixas) { const seat = pilhaCaixas(g, 0, 0, p.pulse ?? 0); g.translate(0, seat + 10); }
  g.translate(p.dx ?? 0, p.dy ?? 0); if (p.rot) g.rotate(p.rot); const sq = p.sq ?? 0; if (sq) g.scale(1 + sq * 0.6, 1 - sq);
  if (p.tint) g.filter = TINT_MISS;
  drawFNF(g, { ...ch.obj, ...(p.o || {}) }, p.op || {});
  g.restore();
};
// p.glitch = { seed, amp }: o personagem sai "quebrado" (fatias deslocadas + fantasma vermelho e ciano) — Triple Trouble
const rnd = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
export const desenhaPose = (g, ch, p, x, y, k = ch.escala) => {
  if (!p.glitch || typeof document === 'undefined') return pinta(g, ch, p, x, y, k);
  const c = g.canvas, W = c.width, H = c.height, off = document.createElement('canvas'); off.width = W; off.height = H; const og = off.getContext('2d');
  og.setTransform(g.getTransform()); pinta(og, ch, p, x, y, k);
  const R = rnd(p.glitch.seed * 977 + 13), A = p.glitch.amp ?? 20;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  for (const [f, dx] of [['sepia(1) saturate(9) hue-rotate(-40deg) brightness(0.9)', -A * 0.6], ['sepia(1) saturate(6) hue-rotate(140deg) brightness(1.1)', A * 0.5]]) { g.globalAlpha = 0.45; g.filter = f; g.drawImage(off, dx, 0); }
  g.globalAlpha = 1; g.filter = 'none';
  let yy = 0; while (yy < H) { const h = 8 + Math.floor(R() * 70), dx = R() < 0.45 ? Math.round((R() - 0.5) * 2 * A) : 0; g.drawImage(off, 0, yy, W, h, dx, yy, W, h); yy += h; }
  g.restore();
};
