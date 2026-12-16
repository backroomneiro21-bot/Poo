// desenha um quadro de animação: personagem `ch` (de anims.js) na pose `p`, com a origem (pés/assento) em (x, y)
import { drawFNF, pilhaCaixas } from './chars_fnf.js';
export const TINT_MISS = 'grayscale(0.55) sepia(0.5) hue-rotate(215deg) saturate(1.7) brightness(0.85)';
export const desenhaPose = (g, ch, p, x, y, k = ch.escala) => {
  g.save(); g.translate(x, y); g.scale(k, k);
  if (ch.caixas) { const seat = pilhaCaixas(g, 0, 0, p.pulse ?? 0); g.translate(0, seat + 10); }
  g.translate(p.dx ?? 0, p.dy ?? 0); if (p.rot) g.rotate(p.rot); const sq = p.sq ?? 0; if (sq) g.scale(1 + sq * 0.6, 1 - sq);
  if (p.tint) g.filter = TINT_MISS;
  drawFNF(g, { ...ch.obj, ...(p.o || {}) }, p.op || {});
  g.restore();
};
