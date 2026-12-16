// teste de câmeras na serra (thumbnail/avalanche): quadro f = câmera nº f; cada câmera em metros ao longo da estrada a partir da porteira das melancias
// cams=[[dPos, offPos, hPos, dLook, offLook, hLook, fov, oculta?], ...]  base=quadro
import * as S from '/ep03/story.js';
export const TOTAL = 100, FPS = 30;
export const init = (E) => S.init(E);
const Q = new URLSearchParams(location.search); const CAMS = JSON.parse(decodeURIComponent(Q.get('cams') || '[]')); const BASE = +(Q.get('base') || 6950);
export function frame(f, E) {
  const st = S.frame(BASE, E); const c = CAMS[f]; if (!c) return st; const { SE, uGate, SLEN } = S._dbg(); const uG = uGate(BASE / 30);
  const P = (d, o, h) => SE.ponto(uG + d / SLEN, o, h).toArray(); const pos = P(c[0], c[1], c[2]), look = P(c[3], c[4], c[5]);
  st.cam = { pos, look, fov: c[6], near: 0.05 }; st.dof = { focus: Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]), cinf: 1.5 };
  if (c[7]) st.actors = st.actors.filter((a) => Math.hypot(a.x - pos[0], a.z - pos[2]) > c[7]);
  st.hud = null; return st;
}
