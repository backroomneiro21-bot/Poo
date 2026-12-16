// poses de FNF (as mesmas vão virar os sprites finais). lean = inclinação (rad), sq = squash/stretch, tint = miss
export const POSES = {
  toninho: {
    idle: { expr: 'grin', mic: { lado: 1 }, L: 'hip' },
    left: { expr: 'determined', talk: 1, mic: { lado: 1 }, L: 'point', lean: -0.13 },
    down: { expr: 'effort', talk: 1, mic: { lado: 1 }, L: 'hang', sq: 0.16 },
    up: { expr: 'laugh', mic: { lado: 1 }, L: 'up', sq: -0.07 },
    right: { expr: 'grin', talk: 1, mic: { lado: -1 }, R: 'point', lean: 0.13 },
    miss: { expr: 'nervous', mic: { lado: 1 }, L: 'hang', tint: true, lean: 0.05 },
  },
  valdo: {
    idle: { expr: 'smugsmile', mic: { lado: 1, tipo: 'micCoach' }, L: 'hip' },
    left: { expr: 'smirk', talk: 1, mic: { lado: 1, tipo: 'micCoach' }, L: 'point', lean: -0.12 },
    down: { expr: 'sly', talk: 1, mic: { lado: 1, tipo: 'micCoach' }, L: 'thumb', sq: 0.13 },
    up: { expr: 'laugh', mic: { lado: 1, tipo: 'micCoach' }, L: 'up', sq: -0.07 },
    right: { expr: 'grin', talk: 1, mic: { lado: -1, tipo: 'micCoach' }, R: 'point', lean: 0.12 },
    miss: { expr: 'angry', mic: { lado: 1, tipo: 'micCoach' }, L: 'hang', tint: true },
  },
  duda: {
    danceLeft: { expr: 'smugsmile', pose: 'sit', L: { sa: 150, ea: 25 }, R: 'hip', dance: 0.25, lean: -0.06 },
    danceRight: { expr: 'grin', pose: 'sit', R: { sa: 150, ea: 25 }, L: 'hip', dance: 0.75, lean: 0.06 },
    cheer: { expr: 'laugh', pose: 'sit', L: 'up', R: 'up' },
    sad: { expr: 'worried', pose: 'sit', L: 'hang', R: 'hang' },
  },
};
// desenha num canvas: pés/assento em (x, y), escala k
export const pinta = (g, drawFNF, o, p, x, y, k, flip = false) => { g.save(); g.translate(x, y); g.scale(k, k); if (flip) g.scale(-1, 1);
  if (p.lean) g.rotate(p.lean); if (p.sq) g.scale(1 + p.sq * 0.6, 1 - p.sq); if (p.tint) g.filter = 'grayscale(0.5) sepia(0.4) hue-rotate(210deg) saturate(1.6) brightness(0.9)';
  drawFNF(g, o, p); g.restore(); };
