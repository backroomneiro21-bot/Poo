// QUARTA-FEIRA DE CINZAS — Ep. 3 "A Rainha da Dutra": o episódio inteiro, quadro a quadro, para o motor 3D (engine3d/main.js)
// tempos: beats.mjs (gerado das durações reais das falas); boca: envelope de cada fala (dados.mjs)
import * as THREE from 'three';
import * as SETS from '/ep03/sets.js';
import * as V3 from '/engine3d/lib3d_v3.js';
import { LUZ } from '/ep03/luz.js';
import { SHOTS, LINES, TOTAL, FPS, shotAt } from './beats.mjs';
import { ENV } from './dados.mjs';
import { cl, lerp, ez, ezo, ezi, V, hs, q8, cam, seq, C, CF, actor, run, walk, bob, zd, zr, zw, zomb, fxSmoke, fxVapor, fxDust, fxBang, fxExcl, fxSweat, fxGlow, fxSplat, fxDrip, fxConf,
  T2, N2, rr, wrap, heart, fmtK, CHAT, CHAT_MEL, liveUI, phone, local, regra, retrovisor, termometro } from './util.js';
export { TOTAL, FPS };

const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const lo = (sh, id) => sh.lines.find((l) => l.id === id).t0 - sh.t0, le = (sh, id) => sh.lines.find((l) => l.id === id).t1 - sh.t0;
const fala = (sh, lt, id, a = -0.1, b = 0.2) => lt > lo(sh, id) + a && lt < le(sh, id) + b;
const _v = new THREE.Vector3();
const dist = (c) => Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);

// ---------------- elenco extra (figurantes caminhoneiros, Kaíque de capacete) ----------------
const CAMS = ['cam1', 'cam2', 'cam3', 'cam4', 'cam5', 'cam6', 'cam7', 'cam8'];
const extras = (CAST) => Object.assign(CAST, {
  kaique3b: { ...CAST.kaique3, hat: 'bike', hatCol: '#7ed957' },
  cam1: { name: 'Caminhoneiro', outfit: 'regata', gordo: true, hat: 'cap', hatCol: '#c0392b', moustache: '#3a2418', pants: '#3d5a86', hair: '#2a1a14' },
  cam2: { name: 'Caminhoneiro', outfit: 'xadrez', hat: 'cap', hatCol: '#2f6fd0', moustache: '#6b4226', hair: '#6b4226', pants: '#2b2f3d' },
  cam3: { name: 'Caminhoneiro', outfit: 'tee', top: '#58a845', hairStyle: 'bald', hair: '#2a1a14', moustache: '#2a1a14', pants: '#3b3f52' },
  cam4: { name: 'Caminhoneiro', outfit: 'couro', hat: 'cap', hatCol: '#1b1b20', hair: '#8a8a8a', moustache: '#b0b0b0', pants: '#2b2f3d' },
  cam5: { name: 'Caminhoneira', outfit: 'xadrez', hairStyle: 'rabo', rabo: true, hair: '#2a1a14', hat: 'cap', hatCol: '#f5c63a', pants: '#3f5f8f' },
  cam6: { name: 'Caminhoneiro', outfit: 'regata', top: '#2b2f3d', hairStyle: 'curly', hair: '#1a1410', goatee: true, pants: '#3d5a86' },
  cam7: { name: 'Caminhoneiro', outfit: 'tee', top: '#c0392b', hat: 'capFe', hatCol: '#1f6f4a', capTxt: 'SÓ DEUS', gordo: true, hair: '#d8d2c8', moustache: '#d8d2c8', pants: '#3b3f52' },
  cam8: { name: 'Caminhoneiro', outfit: 'vest', hairStyle: 'hair', hair: '#8a6a4a', moustache: '#6a4a2a', pants: '#3b3f52' },
});
// estados de cada personagem neste episódio (suor, açaí, fuligem, farinha…)
const DANO = (c, t) => c === 'toninho3' ? { suor: 0.5, acai: 1 } : c === 'helena3' ? { sujo: 0.45 } : c === 'baltazar3' ? { fuligem: 0.7 } : c === 'zefa3' && t > SH.posto.t0 ? { farinha: 0.7 } : null;
const TIAO_D = { sangue: [{ onde: 'ombroD', k: 1, grande: true }, { onde: 'peito', k: 0.7 }, { onde: 'testa' }, { onde: 'maoD', k: 1 }, { onde: 'barriga', k: 0.8 }], mordida: ['bracoE', 'bracoD'], suor: 1, palidez: 0.5 };
const A = (st, c, x, z, o = {}, ex = {}) => { const d = DANO(c, st.t); if (d) o = { ...o, dano: { ...d, ...(o.dano || {}) } }; return actor(st, c, x, z, o, ex); };

// ---------------- cenários ----------------
let SAU, D, PE, SE, PO, VA, GD, GT, GDH, PC, PLEN, SLEN, sGate, EE, bolsaM;
export const cw = (lx, ly, lz) => { SAU.cav.updateWorldMatrix(true, false); return SAU.cav.localToWorld(_v.set(lx, ly, lz)).toArray(); };
const ow = (obj, lx, ly, lz) => { obj.updateWorldMatrix(true, false); return obj.localToWorld(_v.set(lx, ly, lz)).toArray(); };

// telas: a live congelada do Toninho levantando o isopor (TV do posto e parede do Valdo)
const ISO = [-116, -472]; // onde fica o isopor no desenho (unidades do personagem)
const frameLive = (g, W, H, o = {}) => { const z = o.zoom ?? 1, t = o.t ?? 0; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0e1636'); gr.addColorStop(1, '#2a1f4a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const k0 = H / 820, cx = W * 0.5, cy = H * 1.02; const px = cx + ISO[0] * k0, py = cy + ISO[1] * k0; // ponto do isopor na tela sem zoom
  g.save(); g.translate(px, py); g.scale(z, z); g.translate(-px, -py);
  g.fillStyle = 'rgba(61,123,255,0.25)'; for (let i = 0; i < 6; i++) g.fillRect(i * W / 6 + 10, H * 0.1, W / 6 - 20, 8);
  g.fillStyle = '#3a3d52'; g.fillRect(0, H * 0.55, W, H * 0.06); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(px, py); g.scale(z, z); g.translate(-px, -py);
  g.translate(cx, cy); g.scale(k0, k0); EE.drawChar3(g, EE.CAST.toninho3, { expr: 'nervous', L: 'holdUp', propL: 'isopor', R: 'hang', dano: { suor: 0.5, acai: 1 } }); g.restore();
  if (o.ui !== false) { g.setTransform(1, 0, 0, 1, 0, 0); const s = W / 1024; g.save(); g.scale(s, s); rr(g, 26, 24, 150, 50, 25, '#e0242a'); g.beginPath(); g.arc(54, 49, 8, 0, 7); g.fillStyle = '#fff'; g.fill(); N2(g, 'AO VIVO', 70, 60, 28, '#fff', 'left', '900');
    rr(g, 26, 84, 280, 40, 20, 'rgba(0,0,0,0.5)'); N2(g, '@kaique.gamer', 42, 112, 24, '#fff', 'left', '800'); g.restore(); } };
const telaTV = (t) => { const { g, tex } = PO.tv; const W = 1024, H = 576; frameLive(g, W, H, { ui: false });
  g.setTransform(1, 0, 0, 1, 0, 0); rr(g, 24, 22, 300, 56, 10, '#e0242a'); N2(g, 'AO VIVO', 58, 63, 34, '#fff', 'left', '900'); g.beginPath(); g.arc(44, 50, 9, 0, 7); g.fillStyle = (t * 2) % 1 < 0.6 ? '#fff' : '#ffb0b0'; g.fill();
  rr(g, 700, 22, 300, 56, 10, 'rgba(0,0,0,0.55)'); N2(g, 'JORNAL DA MADRUGADA', 850, 60, 22, '#ffd23a', 'center', '900');
  g.fillStyle = '#c0242a'; g.fillRect(0, 440, W, 70); g.fillStyle = '#f5f2ea'; g.fillRect(0, 510, W, 66); N2(g, 'A CURA DENTRO DE UM ISOPOR DE AÇAÍ', 30, 490, 44, '#ffffff', 'left', '900');
  const tick = 'IMAGENS: LIVE @kaique.gamer · 1 MILHÃO ASSISTINDO · VIA DUTRA, KM 110 · BUTANTAN AGUARDA A AMOSTRA · ';
  g.font = '900 28px Nunito'; const w = g.measureText(tick).width; const off = (t * 120) % w; N2(g, tick + tick, 20 - off, 553, 28, '#1a1620', 'left', '900'); tex.needsUpdate = true; };
const telasValdo = (zoom, t) => { const { g0, t0, g1, t1 } = VA.telas; if (!telasValdo.ok) { frameLive(g0, 1024, 576, {}); t0.needsUpdate = true; telasValdo.ok = true; }
  frameLive(g1, 1024, 576, { zoom }); if (zoom > 1.6) { g1.setTransform(1, 0, 0, 1, 0, 0); g1.strokeStyle = '#f5c63a'; g1.lineWidth = 6; g1.setLineDash([18, 12]); g1.strokeRect(330, 150, 364, 276); g1.setLineDash([]);
    N2(g1, 'PRODUTO', 512, 140, 40, '#f5c63a', 'center', '900'); } t1.needsUpdate = true; };

export async function init(E) { EE = E; extras(E.CAST);
  SAU = SETS.saudade(E); D = SETS.dutraN(E); PE = SETS.pedagio(E); SE = SETS.serra(E); PO = SETS.posto(E); VA = SETS.valdo(E);
  // caminhão do gelo do Tião também na Dutra (seguindo a Saudade no acostamento)
  const SD = E.set('dutraN'); GD = V3.caminhaoGelo(SD, { oca: true }); GT = SETS.cabineTiao(GD); GT.fone.visible = false; GT.mao.visible = false; GT.sangueBanco.visible = false;
  GDH = SETS.halos(GD, [[3.62, 1.7, -0.86], [3.62, 1.7, 0.86]], '#fff4d6', 2.4); GD.visible = false;
  SLEN = SE.LEN;
  // caminho da Saudade entrando no posto (pela pista, até o portão de pneus, para dentro do pátio)
  PC = new THREE.CatmullRomCurve3([[-110, 0, -11.5], [-40, 0, -11.5], [-14, 0, -10.5], [-4, 0, -5], [1, 0, 2.2], [6, 0, 6.2], [14, 0, 7.5], [26, 0, 7.5]].map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.5);
  PLEN = PC.getLength(); let best = 1e9; for (let i = 0; i <= 2000; i++) { const p = PC.getPointAt(i / 2000); const d = Math.hypot(p.x - 0, p.z - 0.4); if (d < best) { best = d; sGate = i / 2000; } }
  // bolsa vermelha do Rapidinho + isopor de açaí na mesa do posto (plano do anil)
  const { add, box, toon } = E.L3; const SP = E.set('posto'); const m = PO.mesas[1]; const b = new THREE.Group(); b.position.set(m[0] + 0.25, 0.785, m[1] + 0.1); b.rotation.y = 0.3; SP.add(b);
  add(b, box(0.5, 0.42, 0.34), toon('#d2362b'), 0, 0.21, 0); add(b, box(0.51, 0.06, 0.35), toon('#f5c63a'), 0, 0.3, 0); add(b, box(0.3, 0.03, 0.04), toon('#1b1b20'), 0, 0.44, 0);
  const iso = new THREE.Group(); iso.position.set(m[0] - 0.4, 0.785, m[1] - 0.05); SP.add(iso); add(iso, box(0.42, 0.3, 0.32), toon('#f6f4ee'), 0, 0.15, 0); add(iso, box(0.44, 0.05, 0.34), toon('#6a2a86'), 0, 0.32, 0); add(iso, box(0.2, 0.08, 0.005), toon('#f5c63a'), 0, 0.17, 0.162);
  telasValdo(1, 0);
}

// ---------------- bases de cada cenário ----------------
// 1 — Dutra: a Saudade chega pela faixa do meio, empurrando carros
const Z1 = 7.5;
const sauX1 = (t) => { const a = SH.buzina.t0, b = SH.mari.t0 - 0.2; if (t < a) return -75 - (a - t) * 10; const u = cl((t - a) / (b - a)); return -8 - 67 * (1 - u) ** 1.4; };
const luz1 = (t) => { const l = t - SH.buzina.t0; return l < 1.9 ? 0 : l < 2.4 ? 1 : l < 2.85 ? 2 : l < 3.25 ? 3 : 4; };
const dutraBase = (st, t, o = {}) => { st.set = ['dutraN', 'saudade']; st.light = o.luz || LUZ.dutraN; const on = D.pisca(t); const [x, z] = o.sau;
  SAU.pos(x, 0, z, 0); D.empurra(o.emp ?? x + 3.4); SAU.luzes(o.luzes ?? 4); SAU.pula(t, o.pula ?? 0.25); SAU.vidroMari(o.vidro ?? 0); SAU.foneNaMao(!!o.fone); SAU.temp(0.25); SAU.abreTampa(0);
  GD.visible = !!o.gelo; if (o.gelo) { GD.position.set(o.gelo[0], 0, o.gelo[1]); GD.rotation.y = 0; }
  if (on && o.abtLuz !== false) st.lights.push({ p: [-4.5, 1.3, 7.5], c: '#ffa526', i: 2.5, d: 8 });
  if ((o.luzes ?? 4) > 0 && o.farol !== false) st.lights.push({ p: [x + 9, 1.4, z], c: '#fff2cc', i: 7, d: 26 }); };
const TOPO = [['baltazar3', -0.4, 7.5], ['toninho3', -1.4, 7.9], ['kaique3b', 0.4, 7.9], ['helena3', 1.2, 7.3], ['zefa3', -2.2, 7.2]];
const topo = (st, t, o = {}) => TOPO.forEach(([c, x, z], i) => { const p = { expr: o.susto ? 'shock' : 'bored', L: 'hang', R: 'hang', look: o.look ?? 0 };
  if (c === 'baltazar3') { p.L = 'hip'; p.propR = 'axe'; p.expr = o.susto ? 'shock' : 'stern'; } if (c === 'zefa3') p.propR = 'pan'; if (c === 'kaique3b') { p.R = 'hold'; p.propR = 'selfie'; } if (c === 'toninho3') { p.L = 'hold'; p.propL = 'isopor'; }
  Object.assign(p, (o.ov && o.ov[c]) || {}); let dx = 0, y = 3.0; if (o.anda) { const k = o.anda; dx = -k * 3.2 - i * 0.1; if (k > 0) Object.assign(p, walk(k * 3 + i * 0.25, { expr: p.expr })); }
  A(st, c, x + dx, z, p, { y, ground: y }); });
// foliões soltos entre as faixas: dançam; depois da buzina viram a cabeça e vêm andando atrás do barulho (regra 2)
const JW = Array.from({ length: 36 }, (_, i) => ({ x: -46 + hs(i + 1) * 72, z: [5.6, 9.4, 13.6, 2.4, 14.8, -5.6, -9.4, 9.4][i % 8] + (hs(i + 2) - 0.5) * 0.7 }));
const jamWalk = (st, t) => { const tb = SH.buzina.t0 + 0.35; JW.forEach((w, i) => { if (Math.abs(w.x) < 5 && Math.abs(w.z - 7.5) < 2.4) return; const dt = t - tb - hs(i) * 0.6 - Math.max(0, w.x + 8) * 0.01; let x = w.x, z = w.z, p;
    if (dt < 0) p = zd(i, t, 0.5, { expr: 'zumbiQuieto' });
    else if (dt < 0.6 || w.z < 0) { p = { expr: 'zumbiAtento', L: { sa: 120, ea: 20 }, R: { sa: 115, ea: 25 }, look: -1 }; if (dt < 0.6 && i % 3 === 0) fxExcl(st, [x, 2.9, z], dt, 0.6); }
    else { const tx = -6 + (hs(i + 7) - 0.5) * 4, tz = 7.5 + (w.z > 7.5 ? 2.2 : -2.2); const d = Math.hypot(tx - x, tz - z); const k = Math.min(Math.max(0, d - 1.5), (dt - 0.6) * 1.15) / Math.max(1e-3, d); x += (tx - x) * k; z += (tz - z) * k; p = zw(i, t, 1.1); }
    zomb(st, i, x, z, p, { y: p.walk !== undefined ? bob(p.walk, 0.04) : p.dance !== undefined ? bob(p.dance, 0.03) : 0 }); }); };
// foliões presos dentro dos carros-herói (vidro transparente), batendo no vidro
const carZ = (st, t, xmin, xmax) => { let i = 0; for (const c of D.herois) { i++; if (c.x < xmin || c.x > xmax) continue; const fx = c.x + (c.xf - 0.75), y = c.y0 - 0.2;
  for (const s of [-1, 1]) { if (hs(i * 5 + s * 2) < 0.25) continue; const ph = q8(t * 1.4 + hs(i + s)); const bang = Math.sin(ph * 6.28) > 0.2;
    zomb(st, 60 + i * 2 + (s > 0 ? 1 : 0), fx - (s > 0 ? 0.9 * (hs(i) < 0.5 ? 1 : 0) : 0), c.z + s * 0.4, { pose: 'sit', expr: bang ? 'zumbiAtento' : 'zumbi', L: { sa: bang ? 165 : 120, ea: 30 }, R: { sa: bang ? 120 : 165, ea: 30 } }, { y, s: 0.6, ground: y, blob: false }); } } };
const heroiPerto = (x) => D.herois.reduce((a, c) => (Math.abs(c.x - x) < Math.abs(a.x - x) ? c : a), D.herois[0]);

// 3 — cabine: a Saudade espremida no acostamento, com o caminhão do gelo atrás
const Z3 = 14.2; const x3 = (t) => -245 + 2.8 * (t - SH.cabine1.t0);
const cabLights = (st, t, o = {}) => { st.lights.push({ p: cw(1.75, 3.55, 0), c: '#3d7bff', i: o.led ?? 2.0, d: 4 }); st.lights.push({ p: cw(2.55, 2.6, -0.3), c: '#ffd9a0', i: 0.7, d: 2.5 });
  if (o.pass !== false) { const ph = (t * 0.45) % 1; st.lights.push({ p: cw(lerp(10, -10, ph), 1.3, -3.4), c: '#fff1c8', i: 4 * Math.sin(ph * Math.PI), d: 7 }); } };
const cabBase = (st, t, o = {}) => { const x = x3(t); dutraBase(st, t, { sau: [x, Z3], emp: -4.6, luzes: 4, luz: o.ext ? LUZ.dutraN : LUZ.cabineN, gelo: [x - 24.9, 12.9], pula: 0.3, fone: o.fone, vidro: 0, farol: !!o.ext, abtLuz: !!o.ext });
  if (!o.ext) cabLights(st, t, o); };
// os seis na cabine: motorista, carona (isopor no colo) e quatro sentados na beira do leito
const cabCast = (st, t, ov = {}) => { const S = (c, lx, ly, lz, o) => { if (ov[c] === false) return; const p = cw(lx, ly, lz); const e = (ov[c] && ov[c].ex) || {}; const oo = { ...(ov[c] || {}) }; delete oo.ex;
    return A(st, c, p[0], p[2], { pose: 'sit', ...o, ...oo }, { y: p[1], ground: p[1], blob: false, cab: true, ...e }); };
  S('mari3', 1.78, 1.89, -0.58, { expr: 'determined', R: 'hold', L: 'hold' }); S('toninho3', 1.78, 1.89, 0.58, { expr: 'nervous', L: 'hold', propL: 'isopor', R: 'hang' });
  S('baltazar3', 1.04, 1.99, -0.82, { expr: 'stern', L: 'hold', propL: 'bolsa', R: 'hang' }); S('zefa3', 1.04, 1.99, -0.28, { expr: 'neutral', R: 'hold', propR: 'pan' });
  S('kaique3b', 1.04, 1.99, 0.26, { expr: 'neutral', R: 'holdUp', propR: 'selfie' }); S('helena3', 1.04, 1.99, 0.8, { expr: 'worried', L: 'cross', R: 'cross' }); };
// câmeras-padrão da cabine (coordenadas locais). [pos, alvo, fov, tras] — 'tras' = olhando pro leito: some com os bancos da frente (corte de cena)
const CC = { par: [[4.1, 2.8, 0.2], [1.78, 2.62, 0], 40], mari: [[3.7, 2.75, -0.45], [1.78, 2.64, -0.58], 30], ton: [[3.7, 2.75, 0.45], [1.78, 2.64, 0.58], 30],
  mariJ: [[3.2, 2.7, -0.9], [1.78, 2.64, -0.58], 40], osTon: [[2.25, 2.75, 0.95], [1.78, 2.64, -0.58], 42], osMari: [[2.25, 2.75, -0.95], [1.78, 2.64, 0.58], 42],
  leito: [[2.6, 2.8, 0], [1.04, 2.58, 0], 58, 1], bal: [[2.35, 2.72, -0.3], [1.04, 2.62, -0.82], 38, 1], zefa: [[2.35, 2.72, -0.1], [1.04, 2.62, -0.28], 38, 1],
  kai: [[2.35, 2.72, 0.1], [1.04, 2.62, 0.26], 38, 1], hel: [[2.35, 2.72, 0.3], [1.04, 2.62, 0.8], 38, 1], selfie: [[1.75, 2.8, 0.2], [1.04, 2.66, 0.26], 60, 1],
  fone: [[1.25, 2.8, 0.15], [1.78, 2.66, -0.58], 55], fotos: [[2.45, 2.62, -0.2], [2.85, 2.55, -0.28], 38], radio: [[1.6, 3.0, 0.2], [2.5, 3.62, 0.3], 56],
  relogios: [[2.02, 2.6, -0.58], [2.4, 2.3, -0.58], 26], dentro: [[2.75, 2.62, 0.0], [1.78, 2.58, 0.0], 62], zefaL: [[2.4, 2.72, 0.05], [1.3, 2.62, 0.0], 40, 1] };
const CCk = (k, o = {}) => (u, dt, dur) => { const c = o.c || CC[k]; const pu = (o.push ?? 0.08) * ez(u); const p0 = V(c[0], c[1], pu); const fov = c[2] - (o.zoom ?? 2) * u; const A0 = [cw(...p0), cw(...c[1]), fov];
  const r = cam(A0, A0, u, { h: o.h ?? 0.006, near: 0.03, rollAmp: o.roll ?? 0.4, dur, T: o.seed ?? 0 }); r.foc = Math.hypot(...[0, 1, 2].map((i) => c[0][i] - c[1][i])) * (1 - pu); r.tras = !!c[3]; return r; };
const tiaoGD = (st, o = {}) => { const g = GD.position; A(st, 'tiao', g.x + 0.55, g.z - 0.5, { pose: 'sit', expr: 'grin', R: 'mouth', propR: 'fonePx', L: 'hold', ...o }, { y: 1.79, ground: 1.79, blob: false }); };

// 4 — pedágio
const TON = [-9.0, 10.85], HEL = [-10.1, 10.75], TIA = [-8.2, 8.5];
const T_ATQ = () => SH.ataque.t0;
const pedBase = (st, t, o = {}) => { st.set = ['pedagio', 'saudade']; st.light = o.luz || LUZ.pedagio; SAU.pos(o.sx ?? -0.8, 0, PE.zSau, 0); SAU.luzes(4); SAU.pula(t, o.pula ?? 0); SAU.vidroMari(o.vidro ?? 0); SAU.foneNaMao(!!o.fone); SAU.temp(0.3); SAU.abreTampa(0);
  PE.gelo.position.x = o.gx ?? -1.6; PE.gelo.userData.abrir(o.portas ?? 0); PE.van.userData.abrir(o.van ?? 0); PE.mao(o.mao ?? 0); PE.sangue(o.sangue ?? 0); PE.cubos.visible = !!o.cubos; PE.cancela(o.cancela ?? 0);
  PE.tiao.fone.visible = !!o.foneP; PE.tiao.balanca(t, o.bal ?? 0); PE.frio.material.opacity = o.frio ?? 0; PE.tiao.sangueBanco.visible = t > T_ATQ() + 5; sacos(t);
  st.lights.push({ p: [-4, 5.8, 11], c: '#ffb24a', i: o.sodio ?? 4, d: 18 }); if (o.frio) st.lights.push({ p: [-8.0, 1.8, 9.0], c: '#bfe8ff', i: 3 * o.frio, d: 6 });
  if (o.farol !== false) st.lights.push({ p: [(o.sx ?? -0.8) + 9, 1.4, PE.zSau], c: '#fff2cc', i: 5, d: 22 }); };
// sacos de gelo: no baú → voando → pilha no pé do Toninho → rasgados no asfalto
const SACO_T = (k) => { const a = SH.tiao1.t0 + le(SH.tiao1, 'ti04') - 0.2, b = SH.gelo2.t0 + 0.4; return k < 5 ? a + k * 0.55 : b + (k - 5) * 1.0; };
const sacos = (t) => { const ta = T_ATQ() + 1.4; PE.sacosPos(Array.from({ length: 10 }, (_, k) => { const t0 = SACO_T(k);
  if (t >= ta) { const a = hs(k * 3) * 6.28, d = 0.4 + hs(k) * 1.6; return [-8.6 + Math.cos(a) * d * 1.2, 0.06, 10.9 + Math.sin(a) * d * 0.6, 0, a, 0.1 * (hs(k + 1) - 0.5)]; }
  if (t < t0) return [-6.75, 1.38 + (k % 3) * 0.17, 8.55 + Math.floor(k / 3) * 0.36 - 0.2, 0, 0.1, 0];
  const u = cl((t - t0) / 0.55), A0 = [-7.4, 1.6, 8.9], B0 = [-8.75 + (k % 2) * 0.42, 0.08 + Math.floor(k / 2) * 0.15, 11.55]; if (u < 1) return [lerp(A0[0], B0[0], u), lerp(A0[1], B0[1], u) + Math.sin(u * Math.PI) * 0.9, lerp(A0[2], B0[2], u), u * 3, u * 2, 0];
  return [...B0, 0, 0.2 * (k % 3), 0]; })); };
// os 12 foliões que saem da van atrás do barulho do motor de frio
const zv = (i, t) => { const T = SH.van.t0 + 2.45 + i * 0.16; const a = i / 12 * 6.28; const door = [-7.9 + ((i % 3) - 1) * 0.45, 6.7];
  const alvoT = t < T_ATQ() + 4.4 ? [TIA[0] + Math.cos(a) * (0.6 + (i % 3) * 0.35), TIA[1] + Math.sin(a) * 0.55] : [-0.6 + Math.cos(a) * 1.4 - (i % 4) * 0.5, 7.2 - Math.abs(Math.sin(a)) * 0.9];
  if (t < T) return { x: -7.5 + ((i % 4) - 1.5) * 0.7, z: 5.4, dentro: true };
  const u = (t - T) * 1.3; const k = cl(u / Math.hypot(alvoT[0] - door[0], alvoT[1] - door[1])); return { x: lerp(door[0], alvoT[0], k), z: lerp(door[1], alvoT[1], k), k }; };
const foliaoVan = (st, t, o = {}) => { for (let i = 0; i < 12; i++) { const p = zv(i, t); if (p.dentro && o.dentro === false) continue;
  const ataca = !p.dentro && p.k >= 1; const ph = q8(t * 2.2 + hs(i)); const z = p.dentro ? { expr: 'zumbiAtento', L: { sa: 150, ea: 30 }, R: { sa: 120 + Math.round(30 * Math.sin(ph * 6.28)), ea: 30 } } : ataca ? { expr: 'zumbiAtento', L: { sa: 100 + Math.round(20 * Math.sin(ph * 6.28)), ea: 10 }, R: { sa: 95, ea: 10 } } : zr(i, t, 1.6);
  zomb(st, 200 + i, p.x, p.z, z, { y: p.dentro ? 0.42 : z.run !== undefined ? bob(z.run, 0.06) : 0, c: ['z_abada', 'z_abada2', 'z_abada3', 'z_fada', 'z_pirata', 'z_abada4'][i % 6] }); } };
const tiaoCab = (st, o = {}) => { const { ex = {}, roll, ...oo } = o; return A(st, 'tiao', -1.05, 9.45, { pose: 'sit', expr: 'effort', R: 'mouth', propR: 'fonePx', L: 'hang', dano: TIAO_D, ...oo }, { y: 1.79, ground: 1.79, blob: false, roll: roll ?? 6, ...ex }); };

// 5 — serra
const T_A = () => SH.avalanche.t0;
const AVO = +(typeof location !== 'undefined' && new URLSearchParams(location.search).get('avo') || 3.5);
const sSerra = (t) => { const T_C = SH.cruz.t0, tP = T_C + 2.6, sP = SE.uCruz + 1.0 / SLEN; if (t >= T_C) return sP + (t - tP) * 1.0 / SLEN; const sT = sP + (T_C - tP) * 1.0 / SLEN; return sT - (T_C - t) * 2.8 / SLEN; };
const avaT = (t) => { const l = t - T_A() - 0.15; return l < 0 ? -1 : l < 4 ? l * 0.5 : 2 + (l - 4); }; // câmera lenta nos primeiros 4 s
const uGate = (t) => sSerra(t) - 14 / SLEN;
const longe = (st, raio) => { const p = st.cam.pos; st.actors = st.actors.filter((a) => a.cab || Math.hypot(a.x - p[0], a.z - p[2]) > raio); st.fx = st.fx.filter((e) => !e.p || Math.hypot(e.p[0] - p[0], e.p[1] - p[1], e.p[2] - p[2]) > raio + 1.2); }; // tira da frente da lente quem passa colado na câmera
const serraBase = (st, t, o = {}) => { st.set = ['serra', 'saudade']; st.light = o.luz || LUZ.serra; const s = sSerra(t); SAU.seguir(SE.curve, s); SAU.luzes(o.luzes ?? 4); SAU.pula(t, 0.2); SAU.vidroMari(0); SAU.foneNaMao(false);
  SAU.temp(o.temp ?? 0.3); SAU.abreTampa(t > T_A() ? ezo((t - T_A()) / 0.6) : 0); if (t > T_A() && t < SH.cruz.t0) SE.avalanche(avaT(t), uGate(t)); else SE.avalanche(-1, 0.5);
  if ((o.luzes ?? 4) > 0) st.lights.push({ p: SE.ponto(s + 7 / SLEN, 0, 1.4).toArray(), c: '#fff2cc', i: 6, d: 28 }); return s; };
const NH = 40;
const horda = (st, t) => { const s = sSerra(t), T0 = SH.serra1.t0, TA = T_A(); const gap = lerp(34, 1.0, ez((t - T0) / (TA + 0.4 - T0)));
  for (let i = 0; i < NH; i++) { const row = Math.floor(i / 8), off = ((i % 8) / 7 - 0.5) * 7.6 + (hs(i) - 0.5) * 0.8; let d = 21 + gap + row * 1.6 + hs(i + 3) * 1.2;
    const tk = avaT(t) - (0.55 + hs(i) * 0.9 + row * 0.12);
    if (tk > 0) { d += 1 + tk * 6; const u = s - d / SLEN; if (u < 0.01) continue; const p = SE.ponto(u, off, 0); const ph = tk * 3 + hs(i) * 6;
      zomb(st, i, p.x, p.z, { expr: 'zumbi', L: { sa: 160, ea: 40 }, R: { sa: 20, ea: 40 } }, { y: p.y + Math.abs(Math.sin(ph)) * 0.5, roll: (ph * 140 + i * 40) % 360, ground: p.y });
      if (tk < 0.5 && i % 3 === 0) fxBang(st, [p.x, p.y + 1, p.z], tk * 2, 1.0, '#ffe0e0'); continue; }
    const u = s - d / SLEN; const p = SE.ponto(u, off, 0); const z = zr(i, t, 1.5); zomb(st, i, p.x, p.z, z, { y: p.y + bob(z.run, 0.06), ground: p.y }); } };

// 6 — posto
const PS = (s) => SAU.seguir(PC, s, PLEN);
const sStop = () => sGate - 7 / PLEN;
const postoBase = (st, t, o = {}) => { st.set = ['posto', 'saudade']; st.light = o.luz || LUZ.posto; PS(o.s ?? 1); SAU.luzes(o.luzes ?? 0); SAU.pula(t, 0); SAU.vidroMari(0); SAU.foneNaMao(false); SAU.temp(0.3); SAU.abreTampa(1);
  PO.portao(o.portao ?? 0); PO.tapiocas.forEach((p, k) => { p.rotation.x = k === 1 && o.vira ? Math.PI * ez(o.vira) : 0; p.position.y = 0.97 + (k === 1 && o.vira ? Math.sin(Math.PI * cl(o.vira)) * 0.25 : 0); });
  if (o.dentro) { st.lights.push({ p: [-8, 3.6, 37], c: '#fff4e0', i: 3, d: 14 }); st.lights.push({ p: [6, 3.6, 37], c: '#fff4e0', i: 2.4, d: 14 }); } };
const LOJA = { mari: [-0.6, 38.4], ton: [1.0, 38.9], hel: [2.1, 39.3], bal: [-2.0, 39.0], kai: [-3.0, 38.7], zefa: [-9.5, 41.75] };
const TR = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) TR.push([-5.0 + c * 1.25 + (r % 2) * 0.6 + (hs(r * 7 + c) - 0.5) * 0.4, 31.6 + r * 1.2 + (hs(r * 7 + c + 50) - 0.5) * 0.3]);
const caminhoneiros = (st, t, o = {}) => TR.forEach(([x, z], i) => { const c = CAMS[i % 8]; const up = o.copo !== undefined ? cl((t - o.copo - hs(i) * 0.7) * 3) : 0;
  const p = { expr: o.expr ?? ['sad', 'stern', 'sad', 'sadsmile'][i % 4], L: 'hang', R: up > 0.5 ? { sa: 145, ea: 35 } : 'hold', propR: 'copo', view: o.costas ? 'costas' : undefined };
  const near = o.perto && i % 7 >= 2 && i % 7 <= 4 && i < 14; const a = { c, v3: true, x, z, o: p, shared: !near, mute: !near, y: up > 0 && up < 1 ? Math.sin(up * Math.PI) * 0.03 : 0 }; st.actors.push(a); });
const grupoLoja = (st, t, ov = {}) => { const P = (c, k, o) => { if (ov[c] === false) return; const [x, z] = LOJA[k]; const oo = { ...(ov[c] || {}) }; const e = oo.ex || {}; delete oo.ex; A(st, c, x, z, { ...o, ...oo }, e); };
  P('mari3', 'mari', { expr: 'sad', L: 'hang', R: 'hang' }); P('toninho3', 'ton', { expr: 'sad', L: 'hold', propL: 'isopor', R: 'hang' }); P('helena3', 'hel', { expr: 'sad', L: 'cross', R: 'cross' });
  P('baltazar3', 'bal', { expr: 'sad', L: 'hang', R: 'hang', propR: 'axe' }); P('kaique3b', 'kai', { expr: 'sad', R: 'hold', propR: 'selfie', L: 'hang' }); P('zefa3', 'zefa', { expr: 'sad', R: 'hold', propR: 'pan', L: 'hang' }); };

// ---------------- HUD fixos ----------------
const titulo = (g, k, D) => { const a = cl(k * 3) * cl((D - k * D) * 2); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(6,4,20,0.25)'; g.fillRect(0, 0, 1280, 720);
  const s1 = 0.6 + 0.4 * ezo(k * 4) + Math.sin(k * 6) * 0.01; g.translate(640, 320); g.scale(s1, s1); g.rotate(-0.03);
  T2(g, 'QUARTA-FEIRA', 0, -40, 128, '#ffd23a', 'center', 22); T2(g, 'DE CINZAS', 0, 80, 128, '#ffffff', 'center', 22); g.restore(); g.save(); g.globalAlpha = a * cl(k * 4 - 0.6);
  rr(g, 640 - 350, 445, 700, 62, 31, '#e0242a', '#000', 5); T2(g, 'EPISÓDIO 3 · A RAINHA DA DUTRA', 640, 490, 40, '#ffffff', 'center', 8);
  T2(g, 'KM 20  ·  GELO 24:40', 640, 562, 34, '#7ae0ff', 'center', 8); g.restore(); };
const GELO = [['abre', 1480], ['cabine1', 1475], ['pedagio', 1450], ['serra1', 1415], ['posto', 1370], ['valdo', 1320], ['fim', 1320]];
const badge = (g, t) => { const s = shotAt(t); const i = SHOTS.indexOf(s); const iP = SHOTS.findIndex((x) => x.id === 'pedagio'), iS = SHOTS.findIndex((x) => x.id === 'serra1'), iPo = SHOTS.findIndex((x) => x.id === 'posto');
  const km = i >= iPo ? 'KM 110' : i >= iS ? `KM ${Math.round(lerp(62, 70, cl((t - SH.serra1.t0) / (SH.posto.t0 - SH.serra1.t0))))}` : i >= iP ? 'KM 44' : i >= SHOTS.findIndex((x) => x.id === 'cabine1') ? `KM ${Math.round(lerp(21, 43, cl((t - SH.cabine1.t0) / (SH.pedagio.t0 - SH.cabine1.t0))))}` : 'KM 20';
  let m = 1480; for (let k = 0; k < GELO.length - 1; k++) { const a = SH[GELO[k][0]].t0, b = SH[GELO[k + 1][0]].t0; if (t >= a && t < b) m = lerp(GELO[k][1], GELO[k + 1][1], (t - a) / (b - a)); if (t >= b) m = GELO[k + 1][1]; }
  m = Math.round(m); const gelo = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  rr(g, 1280 - 290, 22, 266, 44, 22, 'rgba(10,10,20,0.6)', '#000', 3); N2(g, km, 1280 - 270, 53, 22, '#ffd23a', 'left', '900'); N2(g, 'GELO ' + gelo, 1280 - 40, 53, 22, '#7ae0ff', 'right', '900'); };
let LEG = !(typeof location !== 'undefined' && location.search.includes('semlegenda'));
const legenda = (g, t) => { const l = LINES.find((l) => t >= l.t0 - 0.05 && t < l.t1 + 0.3); if (!l || !LEG) return; g.font = '44px Lilita'; const ls = wrap(g, l.txt, 1040); const y0 = 684 - (ls.length - 1) * 52;
  ls.forEach((s, i) => T2(g, s, 640, y0 + i * 52, 44, '#ffffff', 'center', 10)); };
// inserto do relógio de ouro do Valdo
const relogio = (g, k, t) => { const gr = g.createRadialGradient(640, 360, 40, 640, 360, 760); gr.addColorStop(0, '#2a0e46'); gr.addColorStop(1, '#05020c'); g.fillStyle = gr; g.fillRect(0, 0, 1280, 720);
  for (let i = 0; i < 14; i++) { g.globalAlpha = 0.25; g.fillStyle = i % 2 ? '#b04aff' : '#f5c63a'; g.beginPath(); g.arc(hs(i) * 1280, hs(i + 9) * 720, 30 + hs(i + 3) * 70, 0, 7); g.fill(); } g.globalAlpha = 1;
  g.save(); g.translate(640 + (1 - ezo(k)) * 60, 380); g.rotate(-0.25); const s = 1 + k * 0.12; g.scale(s, s);
  const sl = g.createLinearGradient(-700, -150, -700, 150); sl.addColorStop(0, '#7a3ad0'); sl.addColorStop(0.5, '#b07af0'); sl.addColorStop(1, '#3a1458'); g.fillStyle = sl; g.fillRect(-900, -150, 640, 300); g.lineWidth = 6; g.strokeStyle = '#1a0a24'; g.strokeRect(-900, -150, 640, 300);
  g.fillStyle = '#f2e2d2'; g.fillRect(-262, -110, 120, 220); g.fillStyle = '#f2e2d2'; g.beginPath(); g.ellipse(0, 0, 330, 120, 0, 0, 7); g.fill(); g.strokeStyle = '#1a0a24'; g.stroke();
  const go = g.createLinearGradient(-120, -140, 120, 140); go.addColorStop(0, '#fff2a8'); go.addColorStop(0.5, '#e8b23a'); go.addColorStop(1, '#8a5a10'); g.fillStyle = go; g.fillRect(-150, -170, 120, 340); g.fillRect(30, -170, 120, 340);
  g.beginPath(); g.arc(0, 0, 150, 0, 7); g.fill(); g.lineWidth = 8; g.stroke(); g.fillStyle = '#16121e'; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.fill();
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; g.fillStyle = '#f5c63a'; g.fillRect(Math.cos(a) * 96 - 5, Math.sin(a) * 96 - 5, 10, 10); }
  g.strokeStyle = '#f5c63a'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(-1.2) * 60, Math.sin(-1.2) * 60); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t * 2) * 90, Math.sin(t * 2) * 90); g.stroke();
  g.globalAlpha = 0.6; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-50, -60, 50, 20, -0.6, 0, 7); g.fill(); g.restore(); };

// ---------------- os planos ----------------
const SC = {
  // ===== 1. A BUZINA =====
  abre(st, lt, Dd, t) { const x = sauX1(t); dutraBase(st, t, { sau: [x, Z1], luzes: 0, farol: false }); topo(st, t); jamWalk(st, t); carZ(st, t, -45, 45);
    st.cam = cam([[70, 26, 14], [-60, 0, 2], 42], [[17, 7.8, 20], [-3, 2.4, 7.5], 40], lt / Dd, { dur: Dd, h: 0.03, ease: (u) => ez(u * 0.85 + 0.15 * u * u) }); st.dof = { focus: lerp(80, 22, ez(lt / Dd)), cinf: 0.8 };
    st.fade = 1 - ez(lt / 1.6); st.hud.push((g) => local(g, lt - 1.2, 'VIA DUTRA · KM 20', 'sábado, 21h40 · sentido São Paulo · 33 °C')); },
  buzina(st, lt, Dd, t) { const x = sauX1(t); dutraBase(st, t, { sau: [x, Z1], luzes: luz1(t), pula: 0.6 }); jamWalk(st, t); carZ(st, t, -45, 45);
    const r = seq(lt, Dd, [[0, C([[4.6, 4.0, 12.6], [-0.6, 3.95, 7.6], 38], [[4.2, 4.05, 12.1], [-0.6, 4.0, 7.6], 33], { h: 0.012 })], [1.6, C([[2.8, 5.7, 8.3], [-60, 0.4, 7.5], 34], [[2.5, 5.6, 8.2], [-60, 0.9, 7.5], 30], { h: 0.02 })]]);
    st.cam = r; const susto = lt > 0.35; const cost = r.seg === 1 ? { view: 'costas' } : {}; topo(st, t, { susto, look: susto ? -1 : 0, ov: Object.fromEntries(TOPO.map(([c]) => [c, { ...cost, ...(susto && c === 'zefa3' ? { expr: 'angry' } : {}) }])) }); if (r.seg === 0) TOPO.forEach(([c, x2, z2], i) => fxExcl(st, [x2, 5.0, z2], (lt - 0.4 - i * 0.05) * 1.2, 0.5));
    st.dof = r.seg ? { focus: 50, cinf: 1.5 } : { focus: 5.8, cinf: 4 }; st.flash = lt > 0.25 && lt < 0.4 ? 0.25 : 0; },
  empurra(st, lt, Dd, t) { const x = sauX1(t); dutraBase(st, t, { sau: [x, Z1], luzes: 4, pula: 1.3 }); jamWalk(st, t); carZ(st, t, -45, 45);
    const r = seq(lt, Dd, [[0, CF((u) => { const xx = sauX1(t); return [[xx + 15, 19, 7.5 + 9], [xx + 3, 0, 7.5], 46]; }, { h: 0.03 })], [2.4, C([[-1.4, 0.8, 2.6], [-14, 2.4, 7.5], 42], [[-1.6, 0.85, 2.9], [-10, 2.6, 7.5], 40], { h: 0.03 })]]);
    st.cam = r; topo(st, t, { susto: true, look: -1 }); const xF = x + 3.4;
    for (const e of D.empurrados) { const k = (xF - (e.x0 - 2.2)) / 6; if (k > 0 && k < 0.18) { fxBang(st, [e.x0 + 1.5, 1.2, e.z0 + e.lado * 0.8], k * 5.5, 1.6); fxDust(st, t, e.x0, e.z0 + e.lado * 1.4, e.x0 | 0, 4, 1.1); } }
    st.dof = r.seg ? { focus: 9, cinf: 1.2 } : { focus: 22, cinf: 0.8 }; if (r.seg) fxDust(st, t, x - 2, Z1 + 1.2, 3, 4, 1.2); },
  mari(st, lt, Dd, t, sh) { dutraBase(st, t, { sau: [sauX1(t), Z1], vidro: ez(lt / 1.2), fone: lt > 1.0, pula: 0.15 }); jamWalk(st, t); carZ(st, t, -45, 45);
    const l0 = lo(sh, 'm01'); const r = seq(lt, Dd, [[0, CF((u) => [cw(2.55, 2.95, -4.1 + u * 0.7), cw(2.12, 2.82, -0.78), lerp(30, 26, u)], { h: 0.01 })], [l0 + 3.7, C([[-3.4, 4.6, 0.6], [-0.8, 3.9, 7.6], 40], [[-3.2, 4.6, 0.9], [-0.8, 3.95, 7.6], 37], { h: 0.012 })]]);
    st.cam = r; const p = cw(2.12, 1.89, -0.78); A(st, 'mari3', p[0], p[2], { pose: 'sit', expr: lt < l0 ? 'smirk' : 'determined', R: lt > 1.0 ? 'mouth' : 'hold', propR: lt > 1.0 ? 'fonePx' : null, L: 'hold', look: r.seg ? 0 : 1 }, { y: p[1], ground: p[1], blob: false });
    topo(st, t, { look: 1, ov: { toninho3: { expr: 'nervous', look: -1 }, kaique3b: { expr: 'shock', look: -1 }, zefa3: { expr: 'think', look: 1 }, helena3: { expr: 'worried', look: -1 }, baltazar3: { expr: 'think', look: -1 } } });
    st.dof = r.seg ? { focus: 6.5, cinf: 3 } : { focus: 3.4, cinf: 5 }; st.lights.push({ p: cw(1.8, 3.6, 0), c: '#3d7bff', i: 1.6, d: 4 }); st.lights.push({ p: cw(2.4, 3.0, -1.6), c: '#ffe2b0', i: 1.2, d: 3 }); },
  isopor(st, lt, Dd, t, sh) { dutraBase(st, t, { sau: [-8, Z1], vidro: 1, fone: true, pula: 0.15 }); jamWalk(st, t); carZ(st, t, -45, 45); const l1 = lo(sh, 'm02');
    const r = seq(lt, Dd, [[0, C([[1.7, 4.45, 11.2], [-1.4, 4.1, 7.9], 34], [[1.5, 4.4, 10.8], [-1.4, 4.15, 7.9], 30], { h: 0.012 })], [l1 - 0.25, CF((u) => [cw(2.5, 2.95, -3.4 + u * 0.4), cw(2.12, 2.82, -0.78), 28], { h: 0.008 })], [le(sh, 'm02') + 0.2, C([[-7, 2.2, -2.5], [-3, 3.2, 7.5], 48], [[-6.5, 2.4, -2.2], [-3, 3.3, 7.5], 46], { h: 0.02 })]]);
    st.cam = r; const sobe = r.seg === 2 ? r.sl : 0;
    topo(st, t, { anda: sobe, ov: { toninho3: { expr: r.seg ? 'scared' : 'nervous', L: lt < l1 - 0.3 && lt > 0.2 ? 'holdUp' : 'hold', blush: 0.3 }, baltazar3: { expr: 'stern' }, helena3: { expr: 'bored', look: -1 }, kaique3b: { expr: 'grin' }, zefa3: { expr: 'smugsmile' } } });
    const p = cw(2.12, 1.89, -0.78); A(st, 'mari3', p[0], p[2], { pose: 'sit', expr: 'smirk', R: r.seg === 1 && lt > l1 + 0.7 ? 'point' : 'mouth', propR: r.seg === 1 && lt > l1 + 0.7 ? null : 'fonePx', L: 'hold', look: -1 }, { y: p[1], ground: p[1], blob: false });
    st.lights.push({ p: cw(2.4, 3.0, -1.6), c: '#ffe2b0', i: 1.2, d: 3 }); st.dof = r.seg === 0 ? { focus: 4.4, cinf: 4 } : r.seg === 1 ? { focus: 3.0, cinf: 5 } : { focus: 9, cinf: 1.5 }; },
  // ===== 2. TÍTULO =====
  titulo(st, lt, Dd, t) { dutraBase(st, t, { sau: [-8, Z1], luz: LUZ.dutraLua }); jamWalk(st, t); st.cam = cam([[26, 3, 18], [-80, 8, 4], 40], [[24, 2.6, 18.5], [-80, 14, 4], 42], lt / Dd, { dur: Dd, h: 0.015 });
    st.dof = { focus: 60, cinf: 1 }; st.flash = lt < 0.15 ? 0.5 * (1 - lt / 0.15) : 0; st.hud.push((g) => titulo(g, lt / Dd, Dd)); },
  // ===== 3. A CABINE =====
  cabine1(st, lt, Dd, t, sh) { cabBase(st, t); const b0 = lo(sh, 'b01'), es = b0 + 6.3;
    const r = seq(lt, Dd, [[0, CCk('par', { push: 0.12 })], [2.4, CCk('leito', { push: 0.1 })], [b0 + 4.9, CCk('bal', { push: 0.1, zoom: 3 })], [lo(sh, 't02') - 0.2, CCk('ton')], [lo(sh, 'b02') - 0.1, CCk('leito', { push: 0.14, zoom: 4 })]]);
    st.cam = r; cabCast(st, t, { baltazar3: { expr: r.seg === 4 ? 'smugsmile' : 'stern', R: lt > es ? 'holdUp' : 'hang', propR: lt > es ? 'spray' : null, L: 'hold', propL: 'bolsa' }, toninho3: { expr: r.seg >= 3 ? 'think' : 'nervous' },
      helena3: { expr: r.seg === 4 ? 'bored' : 'worried' }, zefa3: { expr: r.seg === 4 ? 'smugsmile' : 'neutral' }, kaique3b: { expr: r.seg === 4 ? 'grin' : 'neutral' } }); },
  live(st, lt, Dd, t, sh) { cabBase(st, t); const k0 = lo(sh, 'k01'), m0 = lo(sh, 'm03');
    const r = seq(lt, Dd, [[0, CCk('selfie', { h: 0.02, roll: 2, push: 0 })], [k0 + 4.8, CCk('fone', { h: 0.02, roll: 2, push: 0.05 })], [m0 + 2.4, CCk('fotos', { push: 0.25, zoom: 6 })], [m0 + 5.2, CCk('mari', { push: 0.1 })]]);
    st.cam = r; cabCast(st, t, { kaique3b: { expr: r.seg === 0 ? (lt > k0 + 2 ? 'beam' : 'grin') : 'grin', R: 'holdUp', propR: 'selfie' }, mari3: { expr: r.seg === 1 ? (lt > m0 + 1.0 ? 'neutral' : 'smirk') : r.seg === 3 ? 'gentle' : 'determined', look: r.seg === 1 ? 1 : 0 }, toninho3: { expr: 'smile' } });
    if (r.seg <= 1) st.hud.push((g) => liveUI(g, t, { viewers: lerp(180000, 186000, lt / Dd), n: 3 + Math.floor(lt * 1.2) }));
    if (r.seg === 2) st.lights.push({ p: cw(2.6, 2.7, -0.25), c: '#ffe2b0', i: 0.8, d: 1.2 }); },
  jaula(st, lt, Dd, t, sh) { cabBase(st, t, { ext: true }); const H = heroiPerto(-95); carZ(st, t, -140, 45);
    const r = seq(lt, Dd, [[0, C([[H.x + 2.4, 1.15, H.z + 2.5], [H.x - 0.2, 1.05, H.z], 40], [[H.x + 1.6, 1.1, H.z + 2.4], [H.x - 0.6, 1.05, H.z], 36], { h: 0.01 })], [4.3, CF((u) => { const x = x3(t); return [[x + 30 + u * 4, 15 + u * 6, 26 + u * 2], [x + 2, 1.5, 10], 46]; }, { h: 0.02 })]]);
    st.cam = r; st.dof = r.seg ? { focus: 32, cinf: 0.8 } : { focus: 2.5, cinf: 3 }; },
  radio(st, lt, Dd, t, sh) { cabBase(st, t, { fone: lt > lo(sh, 'm04') - 0.4 }); const ti = lo(sh, 'ti01'), m0 = lo(sh, 'm04');
    const r = seq(lt, Dd, [[0, CCk('radio', { push: 0.15, zoom: 6 })], [ti + 1.4, CF((u) => [cw(3.05, 3.05, -1.62), [GD.position.x + 3.6, 2.0, GD.position.z - 0.4], lerp(15, 12, u)], { h: 0.004 })], [m0 - 0.1, CCk('mari', { push: 0.06 })]]);
    st.cam = r; cabCast(st, t, { mari3: { expr: r.seg === 2 ? 'gentle' : 'neutral', R: r.seg === 2 ? 'mouth' : 'hold', propR: r.seg === 2 ? 'fonePx' : null } }); tiaoGD(st);
    if (r.seg === 1) { st.hud.push((g) => retrovisor(g, 250, 120, 780, 470)); st.lights.push({ p: [GD.position.x + 6, 1.6, GD.position.z], c: '#fff2cc', i: 5, d: 16 }); st.dof = { focus: 26, cinf: 1 }; }
    if (r.seg === 0) { const pk = ((t * 7) % 1) < 0.5 ? 1 : 0.6; st.lights.push({ p: cw(2.3, 3.62, 0.3), c: '#ff5a3a', i: 0.6 * pk, d: 0.8 }); } },
  termo(st, lt, Dd, t, sh) { cabBase(st, t); const h1 = lo(sh, 'h01'), t3 = lo(sh, 't03'), h2 = lo(sh, 'h02');
    const r = seq(lt, Dd, [[0, CCk('hel', { push: 0.1 })], [t3 - 0.15, CCk('ton')], [h2 - 0.1, CCk('hel', { push: 0.22, zoom: 4 })]]);
    st.cam = r; cabCast(st, t, { helena3: { expr: r.seg === 2 ? 'stern' : 'worried', R: 'holdUp', propR: 'tuboGotas', L: 'hang' }, toninho3: { expr: r.seg === 1 ? 'worried' : 'nervous' } });
    const temp = lt < h1 + 2.2 ? 6 : 7; if (r.seg === 0) st.hud.push((g) => termometro(g, (lt - 0.3) / (t3 - 0.4), temp)); if (r.seg === 2) st.hud.push((g) => termometro(g, (lt - h2 + 0.1) / (Dd - h2), 7)); },
  gelo(st, lt, Dd, t, sh) { const ti = lo(sh, 'ti02'); const sg = lt < ti - 0.1 ? 0 : lt < ti + 3.2 ? 1 : 2; cabBase(st, t, { fone: sg === 0, ext: sg === 2 }); const r = seq(lt, Dd, [[0, CCk('mari', { push: 0.06 })],
      [ti - 0.1, CF((u) => { const g = GD.position; return [[g.x + 1.48, 2.42, g.z + 0.42], [g.x + 0.55, 2.3, g.z - 0.5], 52 - u * 6]; }, { h: 0.006, near: 0.03 })],
      [ti + 3.2, CF((u) => { const g = GD.position; return [[g.x + 8 + u * 3, 2.0, g.z - 5.6], [g.x - 1, 2.0, g.z], 40]; }, { h: 0.015 })]]);
    st.cam = r; cabCast(st, t, { mari3: { expr: 'determined', R: r.seg === 0 ? 'mouth' : 'hold', propR: r.seg === 0 ? 'fonePx' : null } });
    tiaoGD(st, { expr: lt > ti + 1.2 ? 'grin' : 'smugsmile' }); if (r.seg === 1) st.lights.push({ p: [GD.position.x + 1.4, 2.4, GD.position.z], c: '#ffc890', i: 1.4, d: 3 });
    st.dof = r.seg === 2 ? { focus: 11, cinf: 1.2 } : { focus: 0.95, cinf: 5 }; },
  // ===== 4. O GELO DO TIÃO =====
  pedagio(st, lt, Dd, t) { const sx = -0.8 - 38 * (1 - cl(lt / 2.6)) ** 2, gx = -1.6 - 44 * (1 - cl(lt / 2.8)) ** 2; pedBase(st, t, { sx, gx, pula: lt < 2.6 ? 0.4 : 0 });
    st.cam = cam([[-36, 10, -9], [0, 2, 14], 42], [[-31, 7.6, -5.5], [-4, 2, 11], 40], lt / Dd, { dur: Dd, h: 0.02 }); st.dof = { focus: 36, cinf: 0.8 };
    const pm = [sx + 1.78, 1.89, PE.zSau - 0.58]; A(st, 'mari3', pm[0], pm[2], { pose: 'sit', expr: 'determined', R: 'hold', L: 'hold' }, { y: pm[1], blob: false }); A(st, 'tiao', gx + 0.55, PE.zGelo - 0.5, { pose: 'sit', expr: 'smile', R: 'hold', L: 'hold' }, { y: 1.79, blob: false });
    if (lt < 2.8) fxDust(st, t, sx - 1, PE.zSau + 1.2, 7, 4, 1.2); st.hud.push((g) => local(g, lt - 0.4, 'PEDÁGIO · KM 44', '22h30 · cancelas fechadas')); },
  tiao1(st, lt, Dd, t, sh) { const pk = ez((lt - 0.2) / 0.9); pedBase(st, t, { portas: pk, frio: 0.9 * pk }); const a = lo(sh, 'ti03'), b = lo(sh, 't04'), c = lo(sh, 'ti04');
    const r = seq(lt, Dd, [[0, C([[-13.5, 1.8, 8.0], [-7.8, 1.5, 9.5], 40], [[-12.7, 1.75, 8.3], [-7.8, 1.55, 9.4], 37], { h: 0.012 })], [a + 2.2, C([[-9.9, 1.75, 10.5], [-8.2, 1.7, 8.6], 40], [[-9.8, 1.75, 10.4], [-8.2, 1.72, 8.6], 37], { h: 0.008 })],
      [b - 0.1, C([[-7.5, 1.7, 9.5], [-9.0, 1.55, 11.0], 40], [[-7.5, 1.7, 9.5], [-9.0, 1.55, 11.0], 37], { h: 0.008 })], [c - 0.1, C([[-9.7, 1.8, 10.1], [-8.2, 1.75, 8.5], 36], [[-9.6, 1.8, 10.0], [-8.2, 1.75, 8.5], 31], { h: 0.008 })]]);
    st.cam = r; const thumb = lt > c + 3.3; A(st, 'tiao', TIA[0], TIA[1], { expr: r.seg === 3 ? (thumb ? 'grin' : 'smugsmile') : lt < a ? 'neutral' : 'grin', R: thumb ? 'thumb' : r.seg === 1 ? 'wave' : 'hang', L: 'hang', look: 1 });
    A(st, 'toninho3', TON[0], TON[1], { expr: r.seg === 2 ? 'nervous' : 'worried', L: 'hold', propL: 'isopor', R: 'hang', look: -1 }); A(st, 'helena3', HEL[0], HEL[1], { expr: 'worried', L: 'cross', R: 'cross', look: -1 });
    fxVapor(st, t, [-7.5, 1.3, 9.0], 18, 0.9 * pk + 0.1, '#e8f4ff', 0.55 * pk, -0.9, 0.7); fxVapor(st, t, [-8.3, 0.4, 9.2], 10, 1.2 * pk, '#e8f4ff', 0.35 * pk, 0.2, 0.4);
    st.dof = r.seg === 0 ? { focus: 5.8, cinf: 2.5 } : { focus: 1.9, cinf: 4 }; },
  gelo2(st, lt, Dd, t, sh) { pedBase(st, t, { portas: 1, frio: 0.9 }); const tt = lo(sh, 'ti05');
    const r = seq(lt, Dd, [[0, C([[-12.6, 2.0, 7.4], [-8.7, 1.35, 10.3], 44], [[-12.2, 1.95, 7.7], [-8.7, 1.35, 10.3], 41], { h: 0.012 })], [tt - 0.1, C([[-9.9, 1.75, 10.4], [-8.2, 1.75, 8.5], 38], [[-9.8, 1.75, 10.3], [-8.2, 1.76, 8.5], 34], { h: 0.008 })]]);
    st.cam = r; const joga = lt < tt - 0.3 && ((t - SACO_T(5)) % 1.0 + 1) % 1.0 < 0.45; A(st, 'tiao', TIA[0], TIA[1], { expr: r.seg ? 'gentle' : 'effort', R: joga ? { sa: 150, ea: 20 } : 'hold', propR: joga ? null : 'gelo', L: 'hang', look: 1 });
    A(st, 'toninho3', TON[0], TON[1], { expr: 'effort', L: 'holdUp', propL: 'gelo', R: 'hang' }); A(st, 'helena3', HEL[0], HEL[1], { expr: r.seg ? 'sad' : 'worried', L: 'cross', R: 'cross', look: 1 });
    fxVapor(st, t, [-7.5, 1.3, 9.0], 16, 0.9, '#e8f4ff', 0.45, -0.9, 0.7); st.dof = r.seg ? { focus: 1.9, cinf: 4 } : { focus: 5, cinf: 2.5 }; },
  van(st, lt, Dd, t) { pedBase(st, t, { portas: 1, frio: 0.9, van: ez((lt - 2.3) / 0.5) });
    const r = seq(lt, Dd, [[0, C([[-7.2, 1.8, 8.4], [-7.8, 1.6, 6.2], 42], [[-7.3, 1.75, 8.1], [-7.8, 1.6, 6.2], 36], { h: 0.008 })], [2.2, C([[-13.8, 0.7, 11.9], [-7.6, 1.2, 6.6], 46], [[-13.2, 0.75, 11.6], [-7.6, 1.2, 6.8], 44], { h: 0.02 })]]);
    st.cam = r; foliaoVan(st, t); A(st, 'tiao', TIA[0], TIA[1], { expr: 'smile', R: 'hold', propR: 'gelo', L: 'hang', look: 1 }); A(st, 'toninho3', TON[0], TON[1], { expr: 'neutral', L: 'holdUp', propL: 'gelo', R: 'hang' }); A(st, 'helena3', HEL[0], HEL[1], { expr: 'sad', L: 'cross', R: 'cross' });
    if (r.seg === 0) { const sh2 = Math.sin(t * 60) * 0.004; PE.gelo.position.y = sh2; } else PE.gelo.position.y = 0; fxVapor(st, t, [-7.5, 1.3, 9.0], 12, 0.8, '#e8f4ff', 0.35, -0.9, 0.7);
    st.dof = r.seg ? { focus: 6, cinf: 2 } : { focus: 2.2, cinf: 4 }; if (r.seg && lt > 2.5) fxExcl(st, [-7.9, 2.6, 6.8], (lt - 2.5) * 0.8, 0.6); },
  sobe(st, lt, Dd, t, sh) { pedBase(st, t, { portas: 1, frio: 0.9, van: 1, vidro: 1 }); const r = seq(lt, Dd, [[0, CCk(null, { c: [[3.75, 2.8, -0.7], [2.0, 2.72, -0.8], 34], h: 0.025, roll: 2, push: 0.12 })], [1.7, C([[-10.6, 1.6, 10.8], [-8.2, 1.4, 7.4], 42], [[-10.4, 1.6, 10.6], [-8.2, 1.4, 7.4], 38], { h: 0.02 })]]);
    st.cam = r; foliaoVan(st, t, { dentro: false }); const p = cw(2.12, 1.89, -0.86); A(st, 'mari3', p[0], p[2], { pose: 'sit', expr: 'scream', R: 'point', L: 'up', look: -1 }, { y: p[1] + 0.08, blob: false });
    A(st, 'tiao', TIA[0], TIA[1], { expr: r.seg ? 'shock' : 'neutral', R: 'hold', propR: 'gelo', L: 'hang', look: -1 }); A(st, 'toninho3', TON[0], TON[1], { expr: 'scared', L: 'holdUp', propL: 'gelo', R: 'hang' }); A(st, 'helena3', HEL[0], HEL[1], { expr: 'scared', L: 'hang', R: 'hang' });
    st.lights.push({ p: cw(2.6, 3.0, -0.5), c: '#ffe2b0', i: 1.4, d: 3 }); if (r.seg) st.dof = { focus: 2.6, cinf: 3 }; },
  ataque(st, lt, Dd, t) { const sg = lt < 1.2 ? 0 : lt < 3.6 ? 1 : lt < 5.0 ? 2 : 3; pedBase(st, t, { portas: 1, frio: 0.6, van: 1, cubos: lt > 1.25, sangue: cl((lt - 1.5) / 1.8), mao: cl((lt - 5.55) / 0.9), sodio: 4 * (0.75 + 0.25 * Math.sin(t * 23)) });
    const r = seq(lt, Dd, [[0, C([[-12.4, 1.9, 7.6], [-8.4, 1.35, 9.6], 44], [[-12.1, 1.85, 7.8], [-8.4, 1.35, 9.7], 41], { h: 0.035 })], [1.2, C([[-11.2, 0.42, 9.3], [-8.7, 0.1, 10.6], 40], [[-10.8, 0.38, 9.5], [-8.7, 0.1, 10.6], 34], { h: 0.008 })],
      [3.6, CCk('par', { h: 0.035, roll: 3, push: 0.15, zoom: 4 })], [5.0, C([[-0.3, 2.62, 10.2], [-1.05, 2.55, 9.45], 54], [[-0.3, 2.62, 10.2], [-1.05, 2.55, 9.45], 46], { h: 0.01, near: 0.02 })]]);
    st.cam = r; foliaoVan(st, t, { dentro: false });
    if (sg <= 1) { const tr = lt > 0.85 ? (lt - 0.85) : 0; A(st, 'tiao', TIA[0], TIA[1], { expr: sg ? 'scream' : 'effort', R: sg ? { sa: 120, ea: 40 } : 'point', L: sg ? 'up' : 'hang', look: 1, dano: sg ? { sangue: [{ onde: 'ombroD', k: 0.8 }], mordida: ['bracoE'] } : undefined });
      if (tr < 1.4) A(st, 'toninho3', TON[0] + tr * 3.6, TON[1] + tr * 0.3, tr > 0 ? { expr: 'scared', ...run(tr * 2.2, { dir: 1 }), L: 'holdUp', propL: 'gelo' } : { expr: 'scared', L: 'holdUp', propL: 'gelo', R: 'hang' }, { y: tr > 0 ? bob(tr * 2.2, 0.06) : 0 });
      A(st, 'helena3', HEL[0] + Math.min(lt, 0.8) * 3, HEL[1] + 0.4, { expr: 'scared', ...run(lt * 2.2, { dir: 1 }) }); }
    if (sg === 1) { for (let i = 0; i < 4; i++) fxSplat(st, [-8.6 + (i - 1.5) * 0.5, 0.2, 10.8 + (i % 2) * 0.3], (lt - 1.6 - i * 0.35) * 1.4, 6, '#e8f6ff', 0.09, 1.4); st.flash = Math.max(0, 0.18 - Math.abs(lt - 2.1) * 0.4); st.flashCol = '#ff2a2a'; }
    if (sg === 2) { cabLights(st, t, { pass: false }); cabCast(st, t, { mari3: { expr: 'scream', L: 'up', R: 'hold', ex: { x: cw(1.78, 0, -0.72)[0] } }, baltazar3: { expr: 'effort', L: { sa: 80, ea: 10 }, R: 'hold', propL: null, propR: null }, toninho3: { expr: 'scared', L: 'holdUp', propL: 'isopor' },
      zefa3: { expr: 'scared' }, kaique3b: { expr: 'scared', R: 'hang', propR: null }, helena3: { expr: 'shock', L: 'hang', R: 'hang' } }); }
    if (sg === 3) tiaoCab(st, { expr: 'effort', R: 'hang', propR: null, roll: 10 });
    st.dof = sg === 1 ? { focus: 1.8, cinf: 7 } : sg === 2 ? { focus: 0.9, cinf: 5 } : sg === 3 ? { focus: 1.6, cinf: 3 } : { focus: 4, cinf: 2.5 }; },
  radio2(st, lt, Dd, t, sh) { pedBase(st, t, { portas: 1, van: 1, cubos: true, sangue: 1, mao: 1, sodio: 3 }); const m7 = lo(sh, 'm07'), t7 = lo(sh, 'ti07');
    const r = seq(lt, Dd, [[0, C([[-0.3, 2.62, 10.2], [-1.05, 2.55, 9.45], 50], [[-0.42, 2.63, 10.08], [-1.05, 2.57, 9.45], 46], { h: 0.006, near: 0.03 })], [m7 - 0.1, CCk('mari', { push: 0.08 })],
      [t7 - 0.1, C([[-0.15, 2.68, 9.95], [-1.05, 2.62, 9.45], 48], [[-0.25, 2.67, 9.9], [-1.05, 2.62, 9.45], 40], { h: 0.005, near: 0.03 })]]);
    st.cam = r; SAU.foneNaMao(r.seg === 1); if (r.seg !== 1) { tiaoCab(st, { expr: r.seg === 2 ? 'sadsmile' : 'effort', ex: { tears: r.seg === 2 ? 0.3 : 0 } }); st.lights.push({ p: [-0.5, 2.6, 9.2], c: '#ffb070', i: 1.3, d: 3 }); st.dof = { focus: dist(r), cinf: 5 }; }
    else { cabCast(st, t, { mari3: { expr: 'holdtears', R: 'mouth', propR: 'fonePx', ex: { tears: 0.25 } } }); cabLights(st, t, { pass: false }); }
    foliaoVan(st, t, { dentro: false }); },
  helena(st, lt, Dd, t, sh) { pedBase(st, t, { portas: 1, van: 1, cubos: true, sangue: 1, mao: 1, sodio: 3, fone: true }); const h0 = lo(sh, 'h04');
    st.cam = CCk(null, { c: [[3.9, 2.78, -0.22], [1.6, 2.66, -0.36], 34], push: 0.1, zoom: 3 })(lt / Dd, lt, Dd);
    const hp = cw(1.34, 1.99, -0.12); cabCast(st, t, { mari3: { expr: 'holdtears', R: 'mouth', propR: 'fonePx', ex: { tears: 0.3 } }, helena3: { expr: 'sad', L: 'hang', R: 'hang', ex: { x: hp[0], z: hp[2] } }, baltazar3: { expr: 'sad' }, zefa3: false });
    cabLights(st, t, { pass: false }); foliaoVan(st, t, { dentro: false }); const k = (lt - h0 - 2.0) / Math.max(1, Dd - h0 - 2.0);
    st.hud.push((g) => { if (k > 0) { g.fillStyle = `rgba(0,0,0,${0.5 * cl(k * 4) * cl((1 - k) * 5)})`; g.fillRect(0, 0, 1280, 720); } regra(g, k, 7, 'UMA MORDIDA VIRA.', 'MUITAS MORDIDAS... MATAM.'); }); },
  adeus(st, lt, Dd, t, sh) { pedBase(st, t, { portas: 1, van: 1, cubos: true, sangue: 1, mao: 1, sodio: 3 }); const t8 = lo(sh, 'ti08'), t9 = lo(sh, 'ti09');
    const r = seq(lt, Dd, [[0, CCk('mari', { push: 0.1 })], [t8 - 0.1, C([[-0.15, 2.68, 9.95], [-1.05, 2.62, 9.45], 46], [[-0.24, 2.67, 9.9], [-1.05, 2.62, 9.45], 38], { h: 0.004, near: 0.03 })],
      [t8 + 3.6, CCk('mariJ', { push: 0.18, zoom: 6 })], [t9 - 0.2, C([[-0.3, 2.62, 10.2], [-1.05, 2.5, 9.45], 46], [[-0.3, 2.62, 10.2], [-1.05, 2.42, 9.45], 56], { h: 0.004, near: 0.02 })]]);
    st.cam = r; const larga = lt > le(sh, 'ti09') + 0.15; SAU.foneNaMao(r.seg === 0 || r.seg === 2);
    if (r.seg === 1 || r.seg === 3) { tiaoCab(st, { expr: larga ? 'sleepy' : 'gentle', R: larga ? 'hang' : 'mouth', propR: larga ? null : 'fonePx', roll: larga ? 14 : 6, headTilt: larga ? 16 : 4, ex: { tears: 0.35 } }); PE.tiao.fone.visible = larga; PE.tiao.balanca(t, larga ? 0.6 : 0); st.lights.push({ p: [-0.5, 2.6, 9.2], c: '#ffb070', i: 1.2, d: 3 }); st.dof = { focus: dist(r), cinf: 5 }; }
    else { cabCast(st, t, { mari3: { expr: r.seg === 2 ? 'cry' : 'holdtears', R: 'mouth', propR: 'fonePx', ex: { tears: r.seg === 2 ? 0.75 : 0.35 } } }); cabLights(st, t, { pass: false }); } },
  fone(st, lt, Dd, t) { pedBase(st, t, { portas: 1, van: 1, cubos: true, sangue: 1, mao: 1, sodio: 2.5, foneP: true, bal: lerp(0.9, 0.35, lt / Dd) });
    st.cam = cam([[3.4, 2.8, 9.35], [-0.8, 2.36, 9.42], 27], [[3.0, 2.78, 9.36], [-0.85, 2.4, 9.42], 21], lt / Dd, { dur: Dd, h: 0.003 });
    tiaoCab(st, { expr: 'sleepy', R: 'hang', propR: null, roll: 14, headTilt: 16 }); 
    st.lights.push({ p: [-0.2, 2.8, 9.4], c: '#ffc890', i: 2.0, d: 2.6 }); st.dof = { focus: dist(st.cam), cinf: 2 }; st.fade = ez((lt - (Dd - 0.5)) / 0.5) * 0.6; },
  cancela(st, lt, Dd, t) { const s = Math.max(0, lt - 0.6), sx = -0.8 + 0.85 * s * s; pedBase(st, t, { sx, portas: 1, van: 1, cubos: true, sangue: 1, mao: 1, sodio: 3, cancela: cl((lt - 2.0) / 0.35), pula: lt > 0.6 ? 0.8 : 0 });
    const r = seq(lt, Dd, [[0, CCk('mari', { push: 0.16, zoom: 4, h: 0.012 })], [1.3, C([[7.4, 0.55, 9.3], [2.0, 1.8, 12.8], 44], [[7.2, 0.6, 9.4], [3.5, 1.8, 12.8], 42], { h: 0.03 })]]);
    st.cam = r; if (r.seg === 0) { cabCast(st, t, { mari3: { expr: 'determined', ex: { tears: 0.5 } }, zefa3: false, kaique3b: false, helena3: false, baltazar3: false }); cabLights(st, t, { pass: false }); }
    foliaoVan(st, t, { dentro: false }); fxBang(st, [4.4, 1.3, 13.0], (lt - 2.0) * 2, 2.2); fxSplat(st, [4.4, 1.3, 12.8], (lt - 2.0) * 1.2, 12, '#f2efe6', 0.12, 4); fxSplat(st, [4.4, 1.2, 13.2], (lt - 2.05) * 1.2, 8, '#d8302a', 0.1, 4);
    if (r.seg) st.dof = { focus: 7, cinf: 1.5 }; },
  k02(st, lt, Dd, t) { pedBase(st, t, { sx: 22 + lt * 3, sodio: 2, cubos: true, sangue: 1, mao: 1, portas: 1, van: 1, farol: true, cancela: 1, pula: 0.3 });
    st.cam = CCk('selfie', { h: 0.015, roll: 1.5, push: 0.04 })(lt / Dd, lt, Dd);
    cabCast(st, t, { kaique3b: { expr: 'sad', R: 'holdUp', propR: 'selfie' }, zefa3: { expr: 'sad' }, helena3: { expr: 'sad' }, baltazar3: { expr: 'sad' }, mari3: { expr: 'holdtears', ex: { tears: 0.5 } }, toninho3: { expr: 'sad' } }); cabLights(st, t, { pass: false });
    st.hud.push((g) => liveUI(g, t, { viewers: lerp(402000, 404000, lt / Dd), chat: false, hearts: 0 })); },
  // ===== 5. A SERRA =====
  serra1(st, lt, Dd, t) { const k = lt / Dd; const s = serraBase(st, t, { temp: lerp(0.55, 0.95, ez(k)) }); horda(st, t);
    const r = seq(lt, Dd, [[0, CF((u) => [SE.ponto(s + 0.035, 9, 6).toArray(), SE.ponto(s, 0, 1.5).toArray(), 44], { h: 0.02 })], [3.0, CCk('relogios', { push: 0.2, zoom: 4 })]]);
    st.cam = r; if (r.seg) cabLights(st, t, { pass: false }); if (lt > 2.6) fxVapor(st, t, cw(3.45, 1.7, 0), 14, 0.7, '#f2f6ff', 0.55, 1.6, 1.1);
    const pm = cw(1.78, 1.89, -0.58); A(st, 'mari3', pm[0], pm[2], { pose: 'sit', expr: 'worried', R: 'hold', L: 'hold' }, { y: pm[1], blob: false });
    if (!r.seg) st.dof = { focus: 12, cinf: 1.2 }; st.hud.push((g) => local(g, lt - 0.3, 'SERRA DAS ARARAS · KM 64', '23h15 · 27 °C · neblina', 2.5)); },
  ferve(st, lt, Dd, t, sh) { serraBase(st, t, { temp: 0.95 + Math.sin(t * 30) * 0.02 }); horda(st, t); const z1 = lo(sh, 'z01'), m10 = lo(sh, 'm10'), z2 = lo(sh, 'z02');
    const r = seq(lt, Dd, [[0, CCk('mari', { push: 0.06 })], [z1 - 0.3, CCk('zefaL', { push: 0.1, zoom: 3 })], [m10 - 0.1, CCk('mari', { push: 0.1, seed: 3 })], [z2 - 0.1, CCk(null, { c: [[3.75, 2.8, 0.25], [1.5, 2.64, 0.0], 36], push: 0.08 })]]); st.cam = r; cabLights(st, t, { pass: false });
    const zp = cw(1.32, 1.99, 0.0); cabCast(st, t, { mari3: { expr: r.seg === 2 ? 'bored' : 'worried' }, zefa3: { expr: r.seg === 3 ? 'smugsmile' : 'determined', R: r.seg === 1 ? 'point' : 'hold', propR: r.seg === 1 ? null : 'pan', ex: r.seg >= 1 ? { x: zp[0], z: zp[2] } : {} },
      toninho3: { expr: r.seg >= 2 ? 'think' : 'nervous' }, baltazar3: { expr: 'think' }, kaique3b: { expr: r.seg === 3 ? 'laugh' : 'worried', R: 'hang', propR: null }, helena3: { expr: 'bored' } });
    fxVapor(st, t, cw(3.45, 1.7, 0), 14, 0.7, '#f2f6ff', 0.32, 1.6, 1.1); },
  suco(st, lt, Dd, t, sh) { const b3 = lo(sh, 'b03'), t5 = lo(sh, 't05'); const s = serraBase(st, t, { temp: lerp(0.95, 0.55, ez((lt - 1.0) / (Dd - 1.0))) }); horda(st, t);
    const r = seq(lt, Dd, [[0, CF(() => [cw(6.4, 2.0, 3.4), cw(3.1, 1.75, 0.3), 44], { h: 0.015 })], [b3 - 0.1, CF(() => [cw(5.5, 2.45, -1.7), cw(3.5, 2.2, -0.42), 36], { h: 0.01 })], [t5 - 0.1, CF(() => [cw(5.5, 2.45, 2.2), cw(3.5, 2.2, 0.55), 36], { h: 0.01 })]]);
    st.cam = r; const ph = (lt * 1.6) % 1, bate = ph < 0.3;
    const pb = cw(3.5, 0.62, -0.42), pt = cw(3.5, 0.62, 0.55); A(st, 'baltazar3', pb[0], pb[2], { expr: r.seg === 1 ? 'stern' : 'effort', R: bate && r.seg === 0 ? { sa: 170, ea: 10 } : { sa: 60, ea: 40 }, L: 'hold', dano: { sangue: [{ onde: 'peito', k: 0.6 }] } }, { y: pb[1], ground: pb[1] });
    A(st, 'toninho3', pt[0], pt[2], { expr: r.seg === 2 ? 'think' : 'effort', L: !bate && r.seg === 0 ? { sa: 170, ea: 10 } : { sa: 60, ea: 40 }, R: 'hold', dano: { sangue: [{ onde: 'barriga', k: 0.5 }] } }, { y: pt[1], ground: pt[1] });
    if (r.seg === 0) for (let k = 0; k < 4; k++) fxSplat(st, cw(3.6, 1.6, 0.1), (lt - 0.4 - k * 0.62) * 2, 9, k % 2 ? '#e0344a' : '#3a8a3a', 0.1, 1.6);
    fxVapor(st, t, cw(3.45, 1.7, 0), 12, 0.7, '#f2f6ff', lerp(0.6, 0.15, cl(lt / Dd)), 1.6, 1.1); st.dof = { focus: r.seg ? 1.6 : 3.4, cinf: 3 }; },
  horda(st, lt, Dd, t) { const s = serraBase(st, t, { temp: 0.55 }); horda(st, t);
    const r = seq(lt, Dd, [[0, CF((u) => [SE.ponto(s - 20 / SLEN, 2.6, 3.4).toArray(), SE.ponto(s - 36 / SLEN, 0, 1.0).toArray(), 46], { h: 0.025 })], [2.0, CF(() => [SE.ponto(s - 31 / SLEN, -1.5, 0.5).toArray(), SE.ponto(s - 18 / SLEN, 0, 2.5).toArray(), 48], { h: 0.03, rollAmp: 2 })]]);
    st.lights.push({ p: SE.ponto(s - 20 / SLEN, 0, 1.2).toArray(), c: '#ff3a2a', i: 3, d: 12 }, { p: SE.ponto(s - 28 / SLEN, 0, 6).toArray(), c: '#c8d4ff', i: 4, d: 26 });
    st.cam = r; st.dof = { focus: r.seg ? 12 : 9, cinf: 1.5 }; if (r.seg === 1) longe(st, 2.2); },
  segura(st, lt, Dd, t) { serraBase(st, t, { temp: 0.55 }); horda(st, t); st.cam = CCk('par', { h: 0.04, roll: 4, push: 0.2, zoom: 6 })(lt / Dd, lt, Dd);
    cabCast(st, t, { mari3: { expr: 'scream', R: 'up', L: 'hold' }, toninho3: { expr: 'scared' }, zefa3: { expr: 'scared' }, kaique3b: { expr: 'scream', R: 'up', propR: null }, helena3: { expr: 'shock' }, baltazar3: { expr: 'shock' } }); cabLights(st, t, { pass: false }); },
  avalanche(st, lt, Dd, t) { const s = serraBase(st, t, { temp: 0.5 }); horda(st, t); const uG = uGate(t);
    const r = seq(lt, Dd, [[0, CF((u) => [SE.ponto(uG + (2 - u * 2) / SLEN, AVO, 5.6).toArray(), SE.ponto(uG - 5 / SLEN, 0, 0.6).toArray(), 56], { h: 0.02 })], [2.2, CF((u) => [SE.ponto(uG - (15 + u * 1.5) / SLEN, 3.0, 1.0).toArray(), SE.ponto(uG - 4 / SLEN, 1.5, 1.6).toArray(), 50 - u * 3], { h: 0.035, rollAmp: 3 })],
      [4.2, CF((u) => [SE.ponto(uG + 2 / SLEN, 12, 13 + u * 3).toArray(), SE.ponto(uG - 14 / SLEN, 0, 0).toArray(), 50], { h: 0.02 })]]);
    st.lights.push({ p: SE.ponto(uG - 8 / SLEN, 0, 7).toArray(), c: '#c8d4ff', i: 6, d: 34 }, { p: SE.ponto(uG - 7 / SLEN, 0, 1.2).toArray(), c: '#ff3a2a', i: 2.5, d: 10 });
    st.cam = r; const at = avaT(t); for (let k = 0; k < 6; k++) { const u = uG - (8 + k * 9) / SLEN; fxSplat(st, SE.ponto(u, (hs(k) - 0.5) * 6, 0.4).toArray(), (at - 0.7 - k * 0.22) * 1.3, 12, '#e0344a', 0.16, 2.6); }
    st.dof = { focus: r.seg === 1 ? 9 : r.seg === 0 ? 8 : 16, cinf: 1.2 }; if (r.seg === 1) longe(st, 2.4); },
  k03(st, lt, Dd, t, sh) { serraBase(st, t, { temp: 0.5 }); horda(st, t); const k3 = lo(sh, 'k03');
    st.cam = CCk('selfie', { h: 0.03, roll: 3, push: 0.03 })(lt / Dd, lt, Dd);
    cabCast(st, t, { kaique3b: { expr: lt < k3 + 3.0 ? 'shock' : 'nervous', R: 'holdUp', propR: 'selfie' }, zefa3: { expr: 'laugh' }, helena3: { expr: 'bored' }, baltazar3: { expr: 'think' } }); cabLights(st, t, { pass: false });
    st.hud.push((g) => liveUI(g, t, { viewers: lerp(560000, 640000, lt / Dd), only: CHAT_MEL, n: 2 + Math.floor(lt * 2.2), hearts: 10 })); },
  cruz(st, lt, Dd, t) { const pisca = (lt > 2.3 && lt < 2.55) || (lt > 2.9 && lt < 3.15); serraBase(st, t, { luz: LUZ.serraCruz, luzes: pisca ? 0 : 4, temp: 0.4 });
    st.cam = cam([SE.ponto(SE.uCruz + 0.006, 7.4, 1.0).toArray(), SE.ponto(SE.uCruz - 0.02, 0, 1.8).toArray(), 40], [SE.ponto(SE.uCruz + 0.0055, 7.3, 1.05).toArray(), SE.ponto(SE.uCruz - 0.01, 0, 1.8).toArray(), 38], lt / Dd, { dur: Dd, h: 0.006 });
    fxGlow(st, [SE.cruzP.x - 0.3, SE.cruzP.y + 0.12, SE.cruzP.z + 0.18], 0.35, '#ffb050', 0.6 + 0.2 * Math.sin(t * 9)); st.lights.push({ p: [SE.cruzP.x, SE.cruzP.y + 0.6, SE.cruzP.z], c: '#ffb050', i: 0.8, d: 2.5 });
    st.dof = { focus: 2.2, cinf: 2.5 }; st.fade = 1 - ez(lt / 0.8); },
  pai(st, lt, Dd, t, sh) { serraBase(st, t, { luz: LUZ.serraCruz, temp: 0.4 }); const m12 = lo(sh, 'm12'), m13 = lo(sh, 'm13'), m14 = lo(sh, 'm14'), f14 = le(sh, 'm14');
    const r = seq(lt, Dd, [[0, CCk('fotos', { push: 0.35, zoom: 8, h: 0.003 })], [m12 + 2.2, CCk('mari', { push: 0.16, zoom: 3, h: 0.004 })],
      [m13 - 0.4, CCk('dentro', { push: 0.05, h: 0.004 })], [m14 - 0.6, CCk('mari', { push: 0.28, zoom: 5, h: 0.003, seed: 5 })]]);
    st.cam = r; const mao = (lt > m13 + 1.4 && lt < f14 + 0.3) || lt > f14 + 1.3; const tira = lt > f14 + 0.3 && lt < f14 + 1.3;
    cabCast(st, t, { mari3: { expr: lt > f14 + 1.4 ? 'sadsmile' : lt > m14 - 0.2 ? 'cry' : 'holdtears', R: tira ? { sa: 70, ea: 40 } : 'hold', L: 'hold', ex: { tears: lt < m12 + 2 ? 0.2 : lt < m14 ? 0.5 : 0.85 } },
      toninho3: { expr: 'sad', R: mao ? { sa: 78, ea: 8 } : 'hang', L: 'hold', propL: 'isopor' }, zefa3: { expr: 'sleepy' }, kaique3b: { expr: 'sleepy', R: 'hang', propR: null }, helena3: { expr: 'sad' }, baltazar3: { expr: 'sad' } });
    cabLights(st, t, { pass: false, led: 1.4 }); if (r.seg === 0) st.lights.push({ p: cw(2.6, 2.7, -0.2), c: '#ffe2b0', i: 0.7, d: 1.2 }); },
  // ===== 6. POSTO RAINHA DA SERRA =====
  posto(st, lt, Dd, t) { const s0 = sStop(); const s = lt < 1.9 ? s0 - (1.9 - lt) ** 2 * 1.6 / PLEN : lt < 3.9 ? s0 : s0 + (lt - 3.9) ** 2 * 1.4 / PLEN;
    postoBase(st, t, { s, luzes: 4, portao: ez((lt - 2.3) / 1.6) }); st.cam = cam([[-36, 6.5, -27], [2, 2.5, 4], 44], [[-30, 5.2, -24], [2, 2.0, 4], 40], lt / Dd, { dur: Dd, h: 0.02 });
    for (let i = 0; i < 4; i++) { const x = [-8.2, -7.0, 7.4, 8.6][i]; actor(st, CAMS[i * 2], x, 3.1, { expr: lt > 2.0 ? 'smile' : 'stern', R: i === 1 && lt > 2.0 ? 'wave' : 'hold', L: 'hang' }, { shared: true, mute: true }); fxGlow(st, [x + 0.3, 1.5, 2.8], 0.4, '#fff6d0', 0.8); }
    st.lights.push({ p: [ow(SAU.cav, 9, 1.4, 0)[0], 1.4, ow(SAU.cav, 9, 1.4, 0)[2]], c: '#fff2cc', i: 6, d: 24 }); st.dof = { focus: 34, cinf: 0.8 }; st.hud.push((g) => local(g, lt - 0.4, 'POSTO RAINHA DA SERRA · KM 110', '23h50 · gerador ligado')); },
  brinde(st, lt, Dd, t, sh) { postoBase(st, t, { dentro: true, luz: LUZ.conveniencia }); const c1 = lo(sh, 'c01');
    const r = seq(lt, Dd, [[0, C([[-1.8, 2.4, 30.6], [-0.5, 1.5, 38.3], 40], [[-1.6, 2.4, 31.4], [-0.5, 1.5, 38.3], 36], { h: 0.006 })], [c1 - 0.7, C([[-0.7, 1.8, 39.6], [0.6, 1.55, 33.2], 48], [[-0.7, 1.82, 39.5], [0.6, 1.6, 33.2], 46], { h: 0.006 })],
      [le(sh, 'c01') + 0.3, C([[0.2, 1.7, 36.6], [-0.6, 1.62, 38.4], 34], [[0.15, 1.7, 36.75], [-0.6, 1.62, 38.4], 30], { h: 0.004 })]]);
    st.cam = r; caminhoneiros(st, t, { costas: r.seg === 0, copo: sh.t0 + c1 - 0.4, perto: r.seg === 1 }); grupoLoja(st, t, { mari3: { expr: r.seg === 2 ? 'sadsmile' : 'holdtears', ex: { tears: 0.45 } } });
    st.dof = r.seg === 1 ? { focus: 3.4, cinf: 2 } : { focus: r.seg ? 2.0 : 7.2, cinf: 2.5 }; },
  milhao(st, lt, Dd, t) { postoBase(st, t, { dentro: true, luz: LUZ.conveniencia }); st.cam = cam([[-2.5, 1.42, 37.5], [-3.0, 1.32, 38.7], 40], [[-2.55, 1.42, 37.6], [-3.0, 1.32, 38.7], 34], lt / Dd, { dur: Dd, h: 0.006 });
    grupoLoja(st, t, { kaique3b: { expr: lt > 1.3 ? 'beam' : 'shock', R: 'holdUp', propR: 'celular' } }); caminhoneiros(st, t, {}); st.lights.push({ p: [-2.8, 1.4, 38.3], c: '#9fd8ff', i: 1.6, d: 1.6 });
    const v = lt < 1.2 ? lerp(998700, 999990, lt / 1.2) : 1e6; st.dof = { focus: 1.25, cinf: 5 };
    st.hud.push((g) => { const k = ezo(lt * 2.5); phone(g, 1010, 370 + (1 - k) * 420, 520, (g2, x, y, w, h) => { const gr = g2.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#2a1a4a'); gr.addColorStop(1, '#0e0a1a'); g2.fillStyle = gr; g2.fillRect(x, y, w, h);
      N2(g2, 'ASSISTINDO AGORA', x + w / 2, y + h * 0.36, 20, '#c8c0e8', 'center', '900'); const big = v >= 1e6 ? 1 + 0.08 * Math.sin(lt * 12) : 1; g2.save(); g2.translate(x + w / 2, y + h * 0.5); g2.scale(big, big);
      N2(g2, v >= 1e6 ? '1.000.000' : Math.round(v).toLocaleString('pt-BR'), 0, 0, 46, v >= 1e6 ? '#ffd23a' : '#ffffff', 'center', '900'); g2.restore(); if (v >= 1e6) for (let i = 0; i < 9; i++) heart(g2, x + 40 + hs(i) * (w - 80), y + h - ((lt * 0.4 + hs(i + 3)) % 1) * h, 1.4, ['#ff3a5a', '#ffd23a', '#ff7ab0'][i % 3]); }, -0.05); }); },
  tv(st, lt, Dd, t, sh) { postoBase(st, t, { dentro: true, luz: LUZ.conveniencia }); telaTV(t); const h5 = lo(sh, 'h05'), t6 = lo(sh, 't06');
    const r = seq(lt, Dd, [[0, C([[-12.4, 2.3, 36.8], [-15.7, 2.68, 34.5], 34], [[-12.8, 2.32, 36.6], [-15.7, 2.7, 34.5], 30], { h: 0.006 })], [h5 + 1.6, C([[1.3, 1.75, 37.0], [2.1, 1.66, 39.3], 36], [[1.3, 1.75, 37.1], [2.1, 1.66, 39.3], 33], { h: 0.005 })],
      [t6 - 0.1, C([[0.3, 1.75, 37.0], [1.0, 1.66, 38.9], 36], [[0.3, 1.75, 37.1], [1.0, 1.66, 38.9], 32], { h: 0.005 })]]);
    st.cam = r; grupoLoja(st, t, { helena3: { expr: r.seg === 1 ? 'worried' : 'think', look: -1 }, toninho3: { expr: r.seg === 2 ? 'shock' : 'nervous', look: -1 }, kaique3b: { expr: 'grin', R: 'holdUp', propR: 'celular' }, mari3: { expr: 'neutral' } }); caminhoneiros(st, t, {});
    st.lights.push({ p: [-15.0, 2.7, 34.5], c: '#9fd8ff', i: 1.2, d: 4 }); st.dof = r.seg ? { focus: 2.2, cinf: 3 } : { focus: 4.5, cinf: 1.5 }; },
  farinha(st, lt, Dd, t, sh) { const z4 = lo(sh, 'z04'); postoBase(st, t, { dentro: true, luz: LUZ.conveniencia, vira: ((lt * 0.35) % 1) * 1.4 });
    const r = seq(lt, Dd, [[0, C([[-9.3, 1.74, 38.8], [-9.5, 1.36, 41.9], 42], [[-9.4, 1.64, 39.9], [-9.5, 1.42, 41.9], 35], { h: 0.006 })], [z4 - 0.2, C([[-7.5, 1.85, 38.1], [-9.5, 1.5, 41.7], 40], [[-7.6, 1.85, 38.2], [-9.5, 1.5, 41.7], 37], { h: 0.005 })]]);
    st.cam = r; const da = lt > z4 + 0.6; grupoLoja(st, t, { zefa3: { expr: r.seg ? 'determined' : lt > 6 ? 'smugsmile' : 'think', R: da ? { sa: 70, ea: 10 } : 'hold', propR: da ? 'anil' : 'pan' }, toninho3: { expr: r.seg ? 'think' : 'smile', ex: { x: -8.2, z: 39.0 } } });
    fxVapor(st, t, [-9.5, 1.05, 42.6], 8, 0.35, '#ffffff', 0.35, 0.9, 0.8); st.lights.push({ p: [-9.5, 2.4, 41.8], c: '#ffd8a0', i: 1.4, d: 4 }); st.dof = { focus: r.seg ? 3.6 : lerp(3.1, 2.0, cl(lt / z4)), cinf: 2.5 }; },
  anil(st, lt, Dd, t) { postoBase(st, t, { dentro: true, luz: LUZ.conveniencia }); const [mx, mz] = PO.mesas[0];
    const r = seq(lt, Dd, [[0, C([[-7.1, 1.85, 36.5], [-8.2, 1.55, 39.0], 34], [[-7.2, 1.85, 36.7], [-8.2, 1.55, 39.0], 31], { h: 0.004 })], [1.4, C([[mx + 1.0, 1.5, mz - 2.0], [mx + 0.1, 1.0, mz - 0.4], 38], [[mx + 0.95, 1.45, mz - 1.8], [mx + 0.1, 1.0, mz - 0.4], 34], { h: 0.004 })],
      [2.8, C([[-6.1, 1.25, 31.5], [-6.85, 0.98, 32.45], 34], [[-6.2, 1.23, 31.6], [-6.85, 0.98, 32.45], 30], { h: 0.004 })], [4.2, C([[-7.4, 1.85, 37.0], [-8.2, 1.62, 39.0], 32], [[-7.5, 1.84, 37.2], [-8.2, 1.62, 39.0], 27], { h: 0.004 })]]);
    st.cam = r; A(st, 'toninho3', -8.2, 39.0, { expr: r.seg === 3 ? (lt > 4.7 ? 'sly' : 'think') : 'think', L: 'holdUp', propL: 'anil', R: 'hang', look: r.seg === 3 ? 1 : 0 });
    const hs2 = A(st, 'helena3', mx, mz + 0.75, { pose: 'sit', expr: 'sleepy', L: 'hang', R: 'hang', headTilt: 22 }, { y: 0.3, ground: 0, roll: -8 }); hs2.sono = true;
    st.dof = { focus: dist(r), cinf: 4 }; },
  segredo(st, lt, Dd, t, sh) { postoBase(st, t, { dentro: true, luz: LUZ.conveniencia }); const z5 = lo(sh, 'z05'), k6 = lo(sh, 'k06');
    const r = seq(lt, Dd, [[0, C([[9.6, 1.4, 38.4], [12.4, 1.0, 41.0], 44], [[9.9, 1.38, 38.6], [12.4, 1.0, 41.0], 41], { h: 0.006 })], [z5 - 0.1, C([[11.7, 1.55, 39.6], [12.5, 1.42, 41.0], 36], [[11.75, 1.55, 39.7], [12.5, 1.42, 41.0], 30], { h: 0.004 })],
      [k6 - 0.5, C([[11.9, 1.15, 40.6], [11.0, 1.05, 39.8], 36], [[11.85, 1.15, 40.55], [11.0, 1.05, 39.8], 32], { h: 0.004 })]]);
    st.cam = r; A(st, 'zefa3', 12.5, 41.0, { expr: r.seg === 1 ? 'gentle' : 'worried', R: 'cross', L: 'hang', dano: { palidez: 0.9, suor: 0.6, farinha: 0.7 } }, { roll: -4 });
    A(st, 'kaique3b', 11.0, 39.8, { expr: r.seg === 2 ? 'sad' : 'worried', R: 'hang', L: 'hang', look: 1 }); st.lights.push({ p: [13.6, 1.4, 41.0], c: '#9fd0ff', i: 1.0, d: 3 }); st.lights.push({ p: [8, 3.6, 38], c: '#fff4e0', i: 0.8, d: 8 });
    st.dof = { focus: r.seg === 0 ? 3.2 : 1.0, cinf: 4 }; },
  // ===== 7. O PRODUTO =====
  valdo(st, lt, Dd, t, sh) { st.set = 'valdo'; st.light = LUZ.valdo; const v1 = lo(sh, 'v01'), v2 = lo(sh, 'v02'); const zoom = 1 + 2.4 * ez((lt - v1 + 0.6) / 2.2); telasValdo(zoom, t);
    const r = seq(lt, Dd, [[0, C([[0, 0, 0], [0, 0, -1], 40], [[0, 0, 0], [0, 0, -1], 40])], [1.4, C([[0.95, 2.45, 3.0], [0, 1.6, -2.0], 42], [[0.8, 2.4, 2.8], [0, 1.65, -2.0], 38], { h: 0.004 })],
      [2.8, C([[0.08, 1.5, 0.05], [0, 1.52, 0.95], 30], [[0.07, 1.5, 0.12], [0, 1.52, 0.95], 26], { h: 0.003, near: 0.02 })], [4.2, C([[0.55, 1.72, 2.3], [0, 1.95, -3.9], 40], [[0.4, 1.8, 1.9], [0, 1.95, -3.9], 34], { h: 0.004 })],
      [v2 - 0.3, C([[0, 1.48, -1.0], [0, 1.45, 0.9], 34], [[0, 1.47, -0.9], [0, 1.45, 0.9], 31], { h: 0.004 })]]);
    st.cam = r; const costas = r.seg === 1 || r.seg === 3; A(st, 'valdo3', 0, 0.9, { pose: 'sit', expr: 'smugsmile', view: costas ? 'costas' : undefined, R: r.seg === 3 ? 'up' : 'hang', L: 'hang' }, { y: 0.62, ground: 0, mute: costas });
    st.lights.push({ p: [0, 3, 0], c: '#b04aff', i: 3, d: 10 }, { p: [1.9, 1.7, 0.4], c: '#ffffff', i: 2.2, d: 5 }, { p: [0, 1.9, -3.2], c: '#7a9aff', i: 1.4, d: 6 });
    if (r.seg === 0) st.hud.push((g) => relogio(g, lt / 1.4, t));
    st.dof = r.seg === 3 ? { focus: 5.8, cinf: 1.5 } : r.seg === 1 ? { focus: 4.6, cinf: 1.5 } : { focus: dist(r), cinf: 4 }; st.fade = 1 - ez(lt / 0.6); },
  fim(st, lt, Dd, t) { postoBase(st, t, { luz: LUZ.posto, luzes: 0 }); st.cam = cam([[46, 4, -22], [6, 2, 22], 44], [[40, 24, -36], [4, 1, 24], 46], lt / Dd, { dur: Dd, h: 0.02 }); st.dof = { focus: 50, cinf: 0.6 };
    st.fade = 0.5 + 0.5 * ez((lt - (Dd - 1.0)) / 1.0); st.fadeTop = true;
    st.hud.push((g) => { const a = cl(lt * 2) * cl((Dd - lt) * 1.5); g.save(); g.globalAlpha = a; T2(g, 'KM 110 / 402  ·  GELO 22:00', 640, 150, 40, '#7ae0ff', 'center', 8); T2(g, 'NO PRÓXIMO EPISÓDIO', 640, 236, 50, '#ffffff', 'center', 10);
      const s = 0.7 + 0.3 * ezo((lt - 0.5) * 2); g.translate(640, 350); g.scale(s, s); T2(g, 'ZONA SEGURA VIP', 0, 0, 112, '#ffd23a', 'center', 20); g.setTransform(1, 0, 0, 1, 0, 0);
      if (lt > 3.4) { const k = ezo((lt - 3.4) * 2); g.globalAlpha = a * k; rr(g, 640 - 230, 470, 460, 76, 38, '#e0242a', '#000', 5); T2(g, 'INSCREVA-SE · BRASIL Z', 640, 523, 38, '#fff', 'center', 8); } g.restore(); }); },
};

// ---------------- pós: boca, piscar, transições, HUD ----------------
const QUEMC = { MARI: ['mari3'], TONINHO: ['toninho3'], 'SGT. BALTAZAR': ['baltazar3'], 'DRA. HELENA': ['helena3'], 'VÓ ZEFA': ['zefa3'], 'KAÍQUE': ['kaique3b'], 'TIÃO': ['tiao'], 'COACH VALDO': ['valdo3'], CAMINHONEIROS: CAMS };
const falaEm = (t) => { for (const l of LINES) if (t >= l.t0 && t < l.t1) { const e = ENV[l.id] || ''; const v = (+e[Math.floor((t - l.t0) * 30)] || 0) / 9; return { l, v }; } return null; };
export function frame(f, E) {
  const t = f / FPS; const sh = shotAt(t); const lt = t - sh.t0;
  const st = { t, set: 'dutraN', light: LUZ.dutraN, cam: null, dof: { focus: 6, cinf: 3 }, actors: [], fx: [], lights: [], hud: [], fade: 0 };
  SC[sh.id](st, lt, sh.d, t, sh);
  const tras = !!(st.cam && st.cam.tras); if (SAU) SAU.encostos(!tras); if (tras) st.actors = st.actors.filter((a) => !(a.cab && (a.c === 'mari3' || a.c === 'toninho3')));
  if (st.cam && st.cam.foc) st.dof = { focus: st.cam.foc, cinf: st.cam.cinf ?? 4 };
  const fe = falaEm(t);
  st.actors.forEach((a, i) => { if (a.shared) return; const seed = hs(i + a.c.length);
    if (fe && QUEMC[fe.l.quem] && QUEMC[fe.l.quem].includes(a.c) && !a.mute) a.o.talk = fe.v > 0.55 ? 0.8 : fe.v > 0.18 ? 0.3 : 0;
    if (a.sono) { a.o.blink = true; return; } if (!a.shared && (!a.o.expr || !a.o.expr.startsWith('zumbi'))) a.o.blink = ((t + seed * 3.7) % 3.9) < 0.11; });
  if (st.lights.length > 4) st.lights.length = 4;
  const huds = st.hud, fade = st.fade || 0, fadeTop = st.fadeTop;
  st.hud = (g) => { if (fade > 0) { g.fillStyle = fadeTop ? `rgba(4,2,10,${cl(fade)})` : `rgba(0,0,0,${cl(fade)})`; g.fillRect(0, 0, 1280, 720); } huds.forEach((h) => h(g));
    if (!['titulo', 'fim', 'valdo'].includes(sh.id) && !(sh.id === 'abre' && lt < 2)) badge(g, t); legenda(g, t); };
  return st;
}
export const _dbg = () => ({ SE, SAU, PE, PO, VA, GD, uGate, sSerra, SLEN });
