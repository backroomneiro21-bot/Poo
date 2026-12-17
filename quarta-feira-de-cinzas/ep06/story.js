// QUARTA-FEIRA DE CINZAS — Ep. 6 "Aparecida": o episódio inteiro, quadro a quadro, para o motor 3D (engine3d/main.js)
// tempos: beats.mjs (gerado das durações reais das falas); boca: envelope de cada fala (dados.mjs)
import * as THREE from 'three';
import * as SETS from '/ep06/sets.js';
import { DUT, PASS, SALA, FOTO_L, ESC, TORRE } from '/ep06/sets.js';
import { PROPS3 } from '/engine3d/chars.js';
import { LUZ } from '/ep06/luz.js';
import { SHOTS, LINES, TOTAL, FPS, shotAt } from './beats.mjs';
import { ENV } from './dados.mjs';
import { cl, lerp, ez, ezo, ezi, V, hs, cam, seq, C, CF, actor, run, walk, bob, zd, zr, zw, zomb, fxSmoke, fxVapor, fxDust, fxBang, fxSweat, fxGlow, fxSplat, fxDrip,
  T2, N2, rr, wrap, heart, fmtK, liveUI, local, regra } from './util.js';
export { TOTAL, FPS };

const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const lo = (sh, id) => sh.lines.find((l) => l.id === id).t0 - sh.t0, le = (sh, id) => sh.lines.find((l) => l.id === id).t1 - sh.t0;
const _v = new THREE.Vector3();
const dist = (c) => Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
const PI = Math.PI;

// ---------------- elenco extra ----------------
const ZC6 = ['z_abada', 'z_abada2', 'z_abada3', 'z_abada4', 'z_fada', 'z_pirata', 'z_gari', 'z_marinheiro', 'z_turista'];
const extras = (CAST) => { Object.assign(CAST, {
  baltazar3h: { ...CAST.baltazar3, hat: null, hairStyle: 'careca', hair: '#3a2418' }, // sem o capacete
  pirata_c: { ...CAST.z_pirata, name: 'Folião-pirata', zombie: false },
  mae: { name: 'Mãe', outfit: 'jalecoB', hairStyle: 'rabo', hair: '#3a2418', hat: 'lenco', hatCol: '#f4f4f0', shoes: '#f4f4f0' }, // fantasia de enfermeira
  filha: { name: 'Filha', kid: true, mini: true, outfit: 'vestidinho', top: '#ff8ac0', hairStyle: 'marias', hair: '#2a1a14', laco: '#f5c63a', shoes: '#f4f4f0' },
  freira2: { ...CAST.socorro, name: 'Irmã', glasses: null, hatCol: '#6a8ab8' },
}); for (const c of ZC6) CAST[c + '_c'] = { ...CAST[c], zombie: false }; };
// a garrafa de 1 litro (água mineral) na mão
const addProps = () => { const P = PROPS3; if (P.garrafa) return;
  P.garrafa = (g, x, y0) => { const y = y0 - 46; g.save(); g.lineWidth = 4; g.strokeStyle = '#1a1620'; g.fillStyle = 'rgba(196,228,255,0.95)'; g.beginPath(); g.roundRect(x - 17, y - 48, 34, 96, 10); g.fill(); g.stroke();
    g.fillStyle = 'rgba(120,190,255,0.55)'; g.fillRect(x - 15, y - 20, 30, 66); g.fillStyle = '#2a6fd0'; g.beginPath(); g.roundRect(x - 9, y - 64, 18, 16, 3); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; g.fillRect(x - 17, y - 4, 34, 24); g.strokeRect(x - 17, y - 4, 34, 24); g.fillStyle = '#2a6fd0'; g.font = '900 12px Nunito'; g.textAlign = 'center'; g.fillText('1 L', x, y + 13); g.restore(); }; };

// ---------------- estados do episódio ----------------
const T_SPRAY = () => SH.borrifador.t0 + lo(SH.borrifador, 'h03') - 0.4, T_VOLTA = () => SH.contagem.t0 + 6.9;
const MORD = { mordida: ['bracoD'], rasgado: ['bracoD'] };
const baltD = (t) => { if (t < T_SPRAY()) return { ...MORD, fuligem: 0.5, sangue: [{ onde: 'bracoD', k: 1, grande: true }, { onde: 'maoD', k: 0.8 }], palidez: lerp(0.35, 0.65, cl(t / 60)), suor: 0.7 };
  if (t < T_VOLTA()) return { ...MORD, fuligem: 0.5, sangue: [{ onde: 'bracoD', k: 1, grande: true }, { onde: 'maoD', k: 0.8 }], palidez: 0.85, suor: 0.9 };
  if (t < SH.basilica.t0) return { ...MORD, fuligem: 0.45, sangue: [{ onde: 'bracoD', k: 0.45 }], palidez: 0.15, suor: 0.5 };
  return { ...MORD, fuligem: 0.3, sangue: [{ onde: 'bracoD', k: 0.25 }] }; };
const DANO = (c, t) => c.startsWith('baltazar3') ? baltD(t) : c === 'helena3' ? { sujo: 0.35 } : c.startsWith('toninho3') ? { suor: 0.3, acai: 1 } : c === 'kaique3' ? { suor: 0.2 }
  : c.endsWith('_c') || c === 'mae' ? { sujo: 0.7 } : null;
// A(): ator com o estado do episódio. ex.f = para onde o corpo aponta [x,z] (câmera atrás → costas); ex.la = ponto que ele olha [x,z]
const A = (st, c, x, z, o = {}, ex = {}) => { const d = DANO(c, st.t); if (d) o = { ...o, dano: { ...d, ...(o.dano || {}) } }; return actor(st, c, x, z, o, ex); };
const ZD = { sangue: [{ onde: 'boca', k: 1 }] }, ZD2 = { sangue: [{ onde: 'boca', k: 1 }, { onde: 'peito', k: 0.8 }] };
const gotas = (t) => (t < SH.gota.t0 + 3.25 ? 40 : t < SH.passarela.t0 + lo(SH.passarela, 'b07') + 1.0 ? 39 : 29);
const capOn = (t) => !(t > SH.capacete.t0 + 1.6 && t < SH.multiplicar.t0 + 1.1); // Baltazar tira o capacete e o Toninho devolve

// ---------------- cenários ----------------
let X, D, SAU, EE;
export const cw = (lx, ly, lz) => { SAU.cav.updateWorldMatrix(true, false); return SAU.cav.localToWorld(_v.set(lx, ly, lz)).toArray(); };
const cxz = (lx, lz) => { const p = cw(lx, 2, lz); return [p[0], p[2]]; };
const DZ = (t) => -40 - 9 * t; // a Saudade na Dutra (sentido Aparecida = -z, 9 m/s)
const PARK = [2.2, 0, 98, PI / 2]; // a Saudade parada fora do portão do Santuário

export async function init(E) { EE = E; extras(E.CAST); addProps();
  X = SETS.santuario(E); D = SETS.dutra6(E); SAU = SETS.saudade(E); }

const dutBase = (st, t, o = {}) => { st.set = ['dutra6', 'saudade']; st.light = o.luz || LUZ.amanhecer; SAU.pos(DUT.x, 0, o.z ?? DZ(t), PI / 2); SAU.luzes(o.luzes ?? 2); SAU.pula(t, o.pula ?? 0.2);
  SAU.vidroMari(0); SAU.foneNaMao(false); SAU.temp(0.3); SAU.abreTampa(0); D.heli.pos(0, -300, 0); D.cabHeliPos(0, -500, 0); D.comboio.visible = !!o.comboio; PROPS3._gotas = gotas(t); };
const santBase = (st, t, o = {}) => { st.set = ['santuario', 'saudade']; st.light = o.luz || LUZ.manha; SAU.pos(...(o.sau || PARK)); SAU.luzes(o.luzes ?? 0); SAU.pula(t, 0); SAU.vidroMari(0); SAU.foneNaMao(false); SAU.abreTampa(0);
  X.badala(t, o.sinos ?? 0); X.cede(o.cede ?? (t > SH.calor.t0 + 3.4 ? 1 : 0)); X.arco(o.arco ?? 0, o.arcoX ?? -24); X.iodo(o.iodo ?? (t > SH.iodo.t0 + 3.0 ? 1 : 0));
  X.velaNova.g.visible = t >= SH.vela.t0; X.velaNova.chama.visible = t > SH.vela.t0 + 1.5; X.satfone.visible = o.sat ?? true; X.heli.pos(0, -300, 0); PROPS3._gotas = gotas(t);
  X.frascoIodo.rotation.set(0, 0, 0); X.frascoIodo.position.set(-0.16, 0, -0.08); };
// tremida de câmera num impacto (d = tempo desde o golpe)
const tremer = (st, d, a = 0.06) => { if (d < 0 || d > 0.4) return; const k = (1 - d / 0.4) * a; st.cam.pos = [st.cam.pos[0] + Math.sin(d * 90) * k, st.cam.pos[1] + Math.cos(d * 77) * k, st.cam.pos[2] + Math.sin(d * 61) * k * 0.5]; };
const flashGolpe = (st, d, cor = '#ffffff', a = 0.55) => { if (d >= 0 && d < 0.14) { st.flash = a * (1 - d / 0.14); st.flashCol = cor; } };

// ---------------- cabine da Saudade (layout do Ep. 6) ----------------
// frente: Mari dirige (-0.58), Toninho no carona (+0.58) virado para trás; leito: Baltazar (-0.82), Helena (-0.12), Kaíque (+0.72)
const SEAT = { mari3: [1.78, 1.89, -0.58], toninho3L: [1.78, 1.89, 0.58], bal: [1.04, 1.99, -0.82], helena3: [1.04, 1.99, -0.12], kaique3: [1.04, 1.99, 0.72] };
const cabLights = (st) => { st.lights.push({ p: cw(1.75, 3.55, 0), c: '#3d7bff', i: 0.7, d: 4 }); st.lights.push({ p: cw(4.6, 3.2, -1.2), c: '#ffc890', i: 2.4, d: 7 }); st.lights.push({ p: cw(1.4, 2.9, 0), c: '#ffe2c8', i: 0.8, d: 3 }); };
const cabCast = (st, t, ov = {}) => { const S = (c, key, o) => { if (ov[key] === false) return; const [lx, ly, lz] = SEAT[key]; const p = cw(lx, ly, lz); const e = (ov[key] && ov[key].ex) || {}; const oo = { ...(ov[key] || {}) }; delete oo.ex;
    const cc = oo.c || c; delete oo.c; const o2 = { ...o }; const e0 = o2.ex || {}; delete o2.ex; return A(st, cc, p[0], p[2], { pose: 'sit', ...o2, ...oo }, { y: p[1], ground: p[1], blob: false, cab: true, f: [0, -1], ...e0, ...e }); };
  S('mari3', 'mari3', { expr: 'sad', R: 'hold', L: 'hold' });
  const cT = st.t > SH.capacete.t0 + 2.2 && st.t < SH.multiplicar.t0 + 1.1; // o capacete do Baltazar no colo do Toninho
  S('toninho3L', 'toninho3L', { expr: 'sad', L: 'hold', R: cT ? 'holdUp' : 'hold', propR: cT ? 'capacete' : null, ex: { f: [0, 1] } });
  S(capOn(st.t) ? 'baltazar3' : 'baltazar3h', 'bal', { expr: 'stern', L: 'hold', R: 'hang' });
  S('helena3', 'helena3', { expr: 'sad', L: 'hold', R: 'hold', propR: 'tuboGotas' });
  S('kaique3', 'kaique3', { expr: 'sad', R: 'cross', L: 'cross', propR: 'pan' }); };
// Toninho virado para trás (de frente para o leito)
const TV = (o = {}) => ({ ...o, ex: { f: [0, 1], ...(o.ex || {}) } });
// câmeras da cabine (coordenadas locais da cabine): [pos, olhar, fov, olhando para trás?, quem esconder]
const CC = { leito: [[2.55, 2.8, 0.05], [1.04, 2.5, -0.05], 60, 1, ['mari3']], balt: [[2.36, 2.68, -0.66], [1.04, 2.58, -0.82], 38, 1, ['mari3']],
  hel: [[2.36, 2.66, 0.04], [1.04, 2.56, -0.12], 38, 1, ['mari3', 'toninho3L']], kai: [[2.36, 2.62, 0.56], [1.04, 2.5, 0.72], 40, 1, ['toninho3L', 'mari3']],
  duo: [[2.42, 2.7, 0.22], [1.04, 2.55, -0.47], 48, 1, ['mari3', 'toninho3L']], toni: [[0.8, 2.7, 0.16], [1.8, 2.5, 0.58], 48, 0, ['helena3', 'kaique3']], pulso: [[1.75, 2.35, -0.6], [1.1, 2.18, -0.74], 34, 1, ['mari3']],
  mari: [[2.38, 2.62, -0.16], [1.78, 2.55, -0.58], 40, 1, ['toninho3L'], 1] };
const CCk = (k, o = {}) => (u, dt, dur) => { const c = o.c || CC[k]; const pu = (o.push ?? 0.08) * ez(u); const p0 = V(c[0], c[1], pu); const fov = c[2] - (o.zoom ?? 2) * u; const A0 = [cw(...p0), cw(...c[1]), fov];
  const r = cam(A0, A0, u, { h: o.h ?? 0.006, near: 0.03, rollAmp: o.roll ?? 0.4, dur, T: o.seed ?? 0 }); r.foc = Math.min(30, Math.hypot(...[0, 1, 2].map((i) => c[0][i] - c[1][i])) * (1 - pu)); r.tras = !!c[3]; r.hide = c[4] || []; r.semEnc = !c[3]; return r; };

// ---------------- a horda do Vale (foliões) no Santuário ----------------
const HN = 40; const HO = Array.from({ length: HN }, (_, i) => [(hs(i + 11) - 0.5) * 2, (hs(i + 23) - 0.5) * 2]);
// cada folião: posição base em volta de um centro (cx, cz) com espalhamento (sx, sz)
const hordaS = (st, t, o) => { const n = o.n ?? HN; for (let i = 0; i < n; i++) { const [ox, oz] = HO[i]; let x = o.cx + ox * (o.sx ?? 8), z = o.cz + oz * (o.sz ?? 6); let p, ex = { c: ZC6[i % ZC6.length], f: o.f || [0, -1], flip: false };
    if (o.pos) { const q = o.pos(i, x, z); x = q[0]; z = q[1]; if (q[2]) ex.f = q[2]; }
    if (o.modo === 'corre') p = { ...zr(i, t, 2.4), dano: i % 3 ? ZD : ZD2 }, ex.y = bob(t * 2.4 + hs(i), 0.05);
    else if (o.modo === 'anda') p = { ...zw(i, t, 1.1), dano: i % 3 ? ZD : ZD2 };
    else if (o.modo === 'olha') p = { expr: 'zumbiAtento', L: { sa: 120 + Math.round(10 * Math.sin(t + i)), ea: 20 }, R: { sa: 110, ea: 25 }, headTilt: -10, dano: i % 3 ? ZD : ZD2 };
    else p = { expr: 'zumbiQuieto', L: { sa: 150, ea: 30 }, R: { sa: 120, ea: 40 }, dano: ZD };
    if (o.cai) { const k = o.cai(i); if (k > 0) { ex.roll = (i % 2 ? 1 : -1) * 86 * ez(k); ex.y = 0.2 * ez(k); ex.ground = 0; p = { expr: 'zumbiQuieto', L: { sa: 150, ea: 30 }, R: { sa: 120, ea: 40 }, dano: ZD }; } }
    if (o.senta) { const k = o.senta(i); if (k > 0) { A(st, ZC6[i % ZC6.length] + '_c', x, z, { pose: 'sit', expr: ['sleepy', 'think', 'worried', 'bored'][i % 4], L: 'hang', R: i % 3 ? 'hang' : { sa: 160, ea: 110 } }, { f: [hs(i) - 0.5, 1], y: 0.3, ground: 0, shared: true, mute: true }); continue; } }
    zomb(st, 300 + i, x, z, p, ex); } };
// a névoa de cura (nuvem branca descendo da Passarela) e o jato do esguicho
const nevoa = (st, t, cx, cz, k, w = 24, n = 46) => { if (k <= 0) return; for (let i = 0; i < n; i++) { const u = (t * 0.1 + hs(i)) % 1; const y = 9.2 - u * 8.2;
  st.fx.push({ p: [cx + (hs(i + 3) - 0.5) * w * (0.4 + u * 0.8), y, cz + (hs(i + 7) - 0.5) * 12 * (0.5 + u)], s: 3.2 + u * 6.5, cel: 1, col: '#f6faff', a: 0.4 * k * cl(u * 5) * (1 - u * 0.35), rot: i + t * 0.2 }); } };
const jato = (st, t, p, dir, k) => { if (k <= 0) return; for (let i = 0; i < 14; i++) { const u = (t * 1.6 + i / 14) % 1; st.fx.push({ p: [p[0] + dir[0] * u * 4 + Math.sin(i * 3) * u * 0.8, p[1] - u * 2.6, p[2] + dir[1] * u * 4 + Math.cos(i * 2) * u * 0.8], s: 0.4 + u * 2.6, cel: 1, col: '#ffffff', a: 0.7 * k * (1 - u), rot: i }); } };
// sobreviventes (gente do abrigo) correndo / parados
const POVO = ['z_turista_c', 'z_abada_c', 'z_gari_c', 'z_abada3_c', 'freira2', 'z_marinheiro_c', 'z_abada2_c', 'z_fada_c'];

// ---------------- HUD ----------------
const titulo = (g, k, D) => { const a = cl(k * 3) * cl((D - k * D) * 2); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(10,8,24,0.28)'; g.fillRect(0, 0, 1280, 720);
  const s1 = 0.6 + 0.4 * ezo(k * 4) + Math.sin(k * 6) * 0.01; g.translate(640, 320); g.scale(s1, s1); g.rotate(-0.03);
  T2(g, 'QUARTA-FEIRA', 0, -40, 128, '#ffd23a', 'center', 22); T2(g, 'DE CINZAS', 0, 80, 128, '#ffffff', 'center', 22); g.restore(); g.save(); g.globalAlpha = a * cl(k * 4 - 0.6);
  rr(g, 640 - 330, 445, 660, 62, 31, '#2f5f9e', '#000', 5); T2(g, 'EPISÓDIO 6 · APARECIDA', 640, 490, 40, '#ffffff', 'center', 8);
  T2(g, 'KM 145  ·  GELO 16:20  ·  GOTAS 40', 640, 562, 34, '#7ae0ff', 'center', 8); g.restore(); };
const GELO = [['abre', 980], ['basilica', 880], ['calor', 670], ['reencontro', 640], ['heli', 610], ['fim', 600]];
const badge = (g, t) => { const km = t < SH.basilica.t0 ? 145 : 240;
  let m = GELO[0][1]; for (let k = 0; k < GELO.length - 1; k++) { const a = SH[GELO[k][0]].t0, b = SH[GELO[k + 1][0]].t0; if (t >= a && t < b) m = lerp(GELO[k][1], GELO[k + 1][1], (t - a) / (b - a)); if (t >= b) m = GELO[k + 1][1]; }
  m = Math.round(m); const gelo = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; const gt = gotas(t);
  const tq = [SH.gota.t0 + 3.25, SH.passarela.t0 + lo(SH.passarela, 'b07') + 1.0].map((x) => t - x).find((d) => d > 0 && d < 2.5); // pisca quando gasta gota
  rr(g, 1280 - 420, 22, 396, 44, 22, 'rgba(10,10,20,0.6)', tq !== undefined && (tq * 4) % 1 < 0.5 ? '#7ae0ff' : '#000', 3); N2(g, 'KM ' + km, 1280 - 400, 53, 22, '#ffd23a', 'left', '900');
  N2(g, 'GELO ' + gelo, 1280 - 222, 53, 22, '#7ae0ff', 'center', '900'); N2(g, 'GOTAS ' + gt, 1280 - 42, 53, 22, '#9ad8ff', 'right', '900'); };
const LEG = !(typeof location !== 'undefined' && location.search.includes('semlegenda'));
const legenda = (g, t) => { const l = LINES.find((l) => t >= l.t0 - 0.05 && t < l.t1 + 0.3); if (!l || !LEG) return; g.font = '44px Lilita'; const ls = wrap(g, l.txt, 1040); const y0 = 684 - (ls.length - 1) * 52;
  ls.forEach((s, i) => T2(g, s, 640, y0 + i * 52, 44, l.quem === 'NARRADOR' ? '#ffe9b0' : l.quem === 'DR. KENJI' ? '#c8f0ff' : l.quem === 'COACH VALDO' ? '#e0c0ff' : '#ffffff', 'center', 10)); };
const onoma = (g, d, s, x = 640, y = 300, cor = '#ffd23a', rot = -0.12) => { if (d < 0 || d > 0.7) return; const k = ezo(cl(d / 0.12)); g.save(); g.globalAlpha = cl((0.7 - d) * 4); g.translate(x, y); g.rotate(rot); g.scale(0.4 + 0.75 * k, 0.4 + 0.75 * k);
  T2(g, s, 0, 0, 150, cor, 'center', 24); g.restore(); };
// o cronômetro do Baltazar: tela cheia (pulso) ou miniatura no canto
const relogio = (g, lt, txt, o = {}) => { g.save(); if (!o.mini) { g.fillStyle = 'rgba(6,4,10,0.72)'; g.fillRect(0, 0, 1280, 720); g.translate(640, 350); } else { g.translate(170, 190); g.scale(0.42, 0.42); }
  g.fillStyle = '#2a2420'; g.fillRect(-120, -330, 240, 660); g.strokeStyle = '#000'; g.lineWidth = 6; g.strokeRect(-120, -330, 240, 660); for (let y = -320; y < 330; y += 26) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(-120, y, 240, 8); }
  // atadura com sangue atravessando
  g.fillStyle = '#efe8dc'; g.fillRect(-124, 190, 248, 140); g.strokeRect(-124, 190, 248, 140); for (let y = 200; y < 330; y += 22) { g.strokeStyle = 'rgba(120,100,80,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-124, y); g.lineTo(124, y + 8); g.stroke(); }
  g.fillStyle = 'rgba(150,16,28,0.85)'; g.beginPath(); g.ellipse(-10, 250, 70, 34, 0.2, 0, 7); g.fill(); g.fillStyle = 'rgba(200,30,40,0.7)'; g.beginPath(); g.ellipse(-20, 244, 40, 18, 0.2, 0, 7); g.fill();
  g.strokeStyle = '#000'; g.lineWidth = 8; g.beginPath(); g.roundRect(-190, -170, 380, 340, 60); g.fillStyle = '#1a1c22'; g.fill(); g.stroke(); g.beginPath(); g.roundRect(-150, -120, 300, 210, 24);
  const zero = txt === '00:00'; g.fillStyle = zero ? ((lt * 4) % 1 < 0.5 ? '#ff6a5a' : '#b8d8a0') : '#b8d8a0'; g.fill(); g.lineWidth = 5; g.stroke();
  for (const [x, y] of [[-200, -90], [-200, 70], [200, -90], [200, 70]]) { g.fillStyle = '#c8c8d0'; g.fillRect(x - 12, y - 16, 24, 32); g.strokeRect(x - 12, y - 16, 24, 32); }
  N2(g, 'CRONÔMETRO', 0, -84, 22, '#2a3a20', 'center', '900'); N2(g, txt, 0, 40, 110, '#121a10', 'center', '900'); N2(g, 'BALTAZAR · CBMRJ', 0, 140, 20, '#9aa0a8', 'center', '900'); g.restore(); };
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, '0')}`;
// a gota em câmera lenta (ilustração em tela cheia)
const gotaHUD = (g, lt) => { const a = cl(lt * 4) * cl((4.2 - lt) * 3); if (a <= 0) return; g.save(); g.globalAlpha = a;
  const bg = g.createRadialGradient(640, 380, 40, 640, 380, 760); bg.addColorStop(0, 'rgba(20,40,70,0.92)'); bg.addColorStop(1, 'rgba(4,8,16,0.97)'); g.fillStyle = bg; g.fillRect(0, 0, 1280, 720);
  // o tubo (vidro, líquido azul) descendo do alto
  g.lineWidth = 6; g.strokeStyle = '#0a0a12'; g.fillStyle = 'rgba(210,235,255,0.25)'; g.beginPath(); g.moveTo(590, -20); g.lineTo(690, -20); g.lineTo(690, 190); g.quadraticCurveTo(690, 250, 652, 268); g.lineTo(652, 286); g.lineTo(628, 286); g.lineTo(628, 268); g.quadraticCurveTo(590, 250, 590, 190); g.closePath(); g.fill(); g.stroke();
  const lq = g.createLinearGradient(0, 40, 0, 280); lq.addColorStop(0, '#1e6fff'); lq.addColorStop(1, '#6ad8ff'); g.fillStyle = lq; g.beginPath(); g.moveTo(598, 60); g.lineTo(682, 60); g.lineTo(682, 190); g.quadraticCurveTo(682, 244, 646, 262); g.lineTo(646, 282); g.lineTo(634, 282); g.lineTo(634, 262); g.quadraticCurveTo(598, 244, 598, 190); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(606, 70, 10, 150); rr(g, 700, 90, 150, 60, 12, 'rgba(10,10,20,0.75)', '#7ae0ff', 3); N2(g, 'GOTAS', 775, 114, 18, '#7ae0ff', 'center', '900');
  N2(g, lt < 3.25 ? '40' : '39', 775, 142, 30, lt < 3.25 ? '#ffffff' : '#ffd23a', 'center', '900');
  // a garrafa (boca) embaixo, com água
  g.fillStyle = 'rgba(200,230,255,0.35)'; g.beginPath(); g.moveTo(560, 760); g.lineTo(560, 640); g.quadraticCurveTo(560, 600, 600, 590); g.lineTo(600, 560); g.lineTo(680, 560); g.lineTo(680, 590); g.quadraticCurveTo(720, 600, 720, 640); g.lineTo(720, 760); g.fill(); g.stroke();
  const wy = 620 + Math.sin(lt * 3) * 2; g.fillStyle = 'rgba(110,180,255,0.55)'; g.fillRect(563, wy, 154, 140);
  // a gota: forma na ponta, cai devagar e faz ondinha
  const tip = 288; let gx = 640, gy, r, sy = 1;
  if (lt < 2.6) { const k = cl((lt - 0.4) / 2.2); r = 4 + 13 * ez(k); gy = tip + r * 0.9; sy = 1 + 0.35 * k; }
  else { const k = cl((lt - 2.6) / 0.65); r = 16; gy = lerp(tip + 16, wy - 10, ezi(k)); sy = 1.25 - 0.2 * k; }
  if (lt < 3.25) { const gl = g.createRadialGradient(gx, gy, 2, gx, gy, r * 3.2); gl.addColorStop(0, 'rgba(120,220,255,0.75)'); gl.addColorStop(1, 'rgba(120,220,255,0)'); g.fillStyle = gl; g.fillRect(gx - r * 4, gy - r * 4, r * 8, r * 8);
    g.save(); g.translate(gx, gy); g.scale(1, sy); g.beginPath(); g.moveTo(0, -r * 1.5); g.bezierCurveTo(r * 0.9, -r * 0.4, r, r * 0.9, 0, r); g.bezierCurveTo(-r, r * 0.9, -r * 0.9, -r * 0.4, 0, -r * 1.5); g.fillStyle = '#3ab4ff'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#0a1830'; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(-r * 0.35, -r * 0.1, r * 0.2, r * 0.35, -0.3, 0, 7); g.fill(); g.restore(); }
  else { const k = cl((lt - 3.25) / 0.9); for (let i = 0; i < 3; i++) { const kk = cl(k * 1.4 - i * 0.2); if (kk <= 0) continue; g.strokeStyle = `rgba(150,225,255,${0.9 * (1 - kk)})`; g.lineWidth = 4; g.beginPath(); g.ellipse(640, wy, 10 + kk * 70, 3 + kk * 10, 0, 0, 7); g.stroke(); }
    g.fillStyle = `rgba(90,200,255,${0.5 * (1 - k)})`; g.fillRect(563, wy, 154, 140); }
  g.globalAlpha = a * cl((lt - 0.3) * 3) * cl((3.0 - lt) * 3); N2(g, 'uma gota', 860, 420, 30, '#cfe9ff', 'left', '800'); g.restore(); };
// telefonema: o Dr. Kenji no Butantan (janela à direita)
const kenjiTel = (g, lt, t, k) => { if (k <= 0) return; const fe = falaEm(t); const talk = fe && fe.l.quem === 'DR. KENJI' ? (fe.v > 0.55 ? 0.8 : fe.v > 0.18 ? 0.3 : 0) : 0;
  g.save(); g.globalAlpha = k; const x0 = 800, y0 = 96, w = 430, h = 430; g.translate(lerp(60, 0, ezo(k)), 0);
  rr(g, x0 - 8, y0 - 8, w + 16, h + 16, 26, '#0c1018', '#000', 6); g.save(); g.beginPath(); g.roundRect(x0, y0, w, h, 20); g.clip();
  const bg = g.createLinearGradient(0, y0, 0, y0 + h); bg.addColorStop(0, '#cfe4ea'); bg.addColorStop(1, '#8fb2bc'); g.fillStyle = bg; g.fillRect(x0, y0, w, h);
  // biorreatores de aço atrás dele (prontos desde quinta)
  for (let i = 0; i < 4; i++) { const bx = x0 + 30 + i * 105; g.fillStyle = '#b8c4cc'; g.beginPath(); g.roundRect(bx, y0 + 60, 74, 250, 30); g.fill(); g.strokeStyle = '#4a5a66'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#7ad8ff'; g.fillRect(bx + 26, y0 + 110, 22, 120); g.fillStyle = (t * 2 + i) % 1 < 0.5 ? '#3aff7a' : '#1a8a3a'; g.beginPath(); g.arc(bx + 37, y0 + 90, 6, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x0, y0, w, h);
  const kk = w / 430; g.translate(x0 + w / 2, y0 + h); g.scale(kk, kk); g.translate(0, 250); EE.drawChar3(g, { ...EE.CAST.kenji, R: 'mouth', propR: 'phone' }, { expr: talk ? 'stern' : 'neutral', talk, blink: ((t + 0.7) % 4.1) < 0.12 }); g.restore();
  rr(g, x0, y0 + h - 64, w, 64, 0, 'rgba(8,12,20,0.78)'); N2(g, 'DR. KENJI HAYASHI', x0 + 20, y0 + h - 34, 24, '#ffffff', 'left', '900'); N2(g, 'INSTITUTO BUTANTAN · SÃO PAULO', x0 + 20, y0 + h - 10, 17, '#7ae0ff', 'left', '800');
  rr(g, x0 + 14, y0 + 14, 150, 34, 17, 'rgba(8,12,20,0.7)'); g.fillStyle = '#3aff7a'; g.beginPath(); g.arc(x0 + 34, y0 + 31, 7, 0, 7); g.fill(); N2(g, 'SATÉLITE', x0 + 50, y0 + 39, 18, '#ffffff', 'left', '900');
  for (let i = 0; i < 18; i++) { const hh = 4 + (talk ? Math.abs(Math.sin(t * 17 + i * 1.3)) * 22 : 2); g.fillStyle = '#7ae0ff'; g.fillRect(x0 + 200 + i * 12, y0 + 31 - hh / 2, 6, hh); } g.restore(); };
// a live do Kaíque no tablet do Valdo (com a cúpula ao fundo) e o zoom
const tabletHUD = (g, lt, t) => { const a = cl(lt * 4) * cl((3.6 - lt) * 4); if (a <= 0) return; g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(12,6,20,0.65)'; g.fillRect(0, 0, 1280, 720);
  const z = 1 + 1.4 * ez(cl((lt - 1.4) / 1.4)); rr(g, 190, 70, 900, 580, 40, '#15121c', '#000', 6); g.save(); g.beginPath(); g.roundRect(222, 100, 836, 520, 18); g.clip();
  g.translate(640, 300); g.scale(z, z); g.translate(-640 + (z - 1) * 70, -300 + (z - 1) * 60);
  const sky = g.createLinearGradient(0, 100, 0, 620); sky.addColorStop(0, '#5a9ae0'); sky.addColorStop(1, '#e8f0f4'); g.fillStyle = sky; g.fillRect(222, 100, 836, 520);
  g.fillStyle = '#b5553a'; g.fillRect(430, 300, 330, 320); g.fillStyle = '#9fb4bc'; g.beginPath(); g.ellipse(595, 300, 110, 120, 0, PI, 0); g.fill(); g.strokeStyle = '#2a2a30'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#efe6d4'; g.fillRect(588, 150, 14, 34); g.fillRect(578, 162, 34, 6);
  g.fillStyle = '#b5553a'; g.fillRect(800, 200, 60, 420); g.fillStyle = '#5a5f66'; g.beginPath(); g.moveTo(790, 200); g.lineTo(870, 200); g.lineTo(830, 130); g.fill();
  g.fillStyle = '#7a8a6a'; g.fillRect(222, 520, 836, 120); for (let i = 0; i < 18; i++) { g.fillStyle = ['#f2efe6', '#2a6fd0', '#f5c63a', '#e8303a'][i % 4]; g.fillRect(230 + i * 46, 540 + (i % 3) * 14, 36, 20); }
  g.save(); g.translate(400, 620); g.scale(0.62, 0.62); g.translate(0, 250); EE.drawChar3(g, { ...EE.CAST.kaique3, R: 'holdUp', propR: 'pan' }, { expr: 'holdtears' }); g.restore(); g.restore();
  g.save(); g.beginPath(); g.roundRect(222, 100, 836, 520, 18); g.clip(); g.translate(196, 76); liveUI(g, t, { handle: '@kaique.gamer', title: 'PRA VÓ ZEFA', viewers: 40.2e6, chat: false, hearts: 0 }); g.restore();
  if (lt > 1.4) { g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.setLineDash([12, 8]); g.strokeRect(520, 210, 200, 150); g.setLineDash([]); N2(g, 'ZOOM ' + z.toFixed(1) + 'x', 1030, 140, 22, '#ffffff', 'right', '900'); }
  g.restore(); };
// a gravação do Valdo (selfie): REC, banner do Pix e o "procura-se"
const valdoREC = (g, lt, t, sh) => { const v2 = lo(sh, 'v02'), v3 = lo(sh, 'v03'); g.save();
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 5; for (const [x, y, dx, dy] of [[40, 40, 1, 1], [1240, 40, -1, 1], [40, 600, 1, -1], [1240, 600, -1, -1]]) { g.beginPath(); g.moveTo(x, y + dy * 50); g.lineTo(x, y); g.lineTo(x + dx * 50, y); g.stroke(); }
  g.fillStyle = (t * 2) % 1 < 0.6 ? '#ff2a2a' : '#7a1a1a'; g.beginPath(); g.arc(80, 84, 12, 0, 7); g.fill(); N2(g, 'REC  00:' + String(Math.floor(lt)).padStart(2, '0'), 102, 94, 28, '#ffffff', 'left', '900');
  rr(g, 940, 64, 270, 44, 22, 'rgba(80,20,120,0.8)'); N2(g, '@coach.valdo · VIP', 1075, 94, 22, '#f2c14e', 'center', '900');
  if (lt > v2 + 2.2) { const k = ezo(cl((lt - v2 - 2.2) / 0.4)); g.save(); g.translate(640, 170); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.globalAlpha = k; rr(g, -330, -48, 660, 96, 20, '#1fbf75', '#000', 6); T2(g, 'R$ 1.000.000 NO PIX', 0, 22, 60, '#ffffff', 'center', 10); g.restore(); }
  if (lt > v2 + 3.6) { const k = ezo(cl((lt - v2 - 3.6) / 0.4)); g.save(); g.globalAlpha = k; g.translate(lerp(1400, 1080, k), 330); g.rotate(0.04); rr(g, -150, -120, 300, 260, 16, '#f4ead4', '#000', 5); T2(g, 'PROCURA-SE', 0, -82, 34, '#c0242a', 'center', 6);
    g.fillStyle = '#d2362b'; g.beginPath(); g.roundRect(-70, -50, 140, 110, 14); g.fill(); g.lineWidth = 5; g.strokeStyle = '#000'; g.stroke(); g.fillStyle = '#ffd23a'; g.fillRect(-70, -10, 140, 18); N2(g, 'BOLSA VERMELHA', 0, 112, 22, '#1a1620', 'center', '900'); g.restore(); }
  if (lt > v3 + 0.6) { const k = ezo(cl((lt - v3 - 0.6) / 0.4)); g.save(); g.globalAlpha = k; g.translate(lerp(-140, 200, k), 330); g.rotate(-0.04); rr(g, -150, -120, 300, 260, 16, '#f4ead4', '#000', 5); T2(g, 'E A DOUTORA', 0, -82, 30, '#c0242a', 'center', 6);
    g.save(); g.beginPath(); g.rect(-80, -60, 160, 150); g.clip(); g.translate(0, 90); g.scale(0.36, 0.36); g.translate(0, 250); EE.drawChar3(g, EE.CAST.helena3, { expr: 'determined' }); g.restore(); N2(g, 'VIVA', 0, 112, 26, '#c0242a', 'center', '900'); g.restore(); }
  g.restore(); };
const CHAT_L = [['bia.rj', 'KAÍQUE VOLTOU', '#7ae0ff'], ['jp.gamer', 'meus pêsames mano', '#ffd23a'], ['dona_cida', 'descansa, vó zefa', '#9aff8a'], ['luana_mengao', 'A CURA FUNCIONA???', '#ff9a7a'], ['rafa_021', 'tô vendo de Manaus', '#ffb0e0'],
  ['tio_patriota', 'APARECIDA!!!', '#ffd23a'], ['mae_do_bruno', 'tô chorando de novo', '#7ae0ff'], ['caminhoneiro_raiz', 'BOMBEIRO APAGA ZUMBI', '#9aff8a'], ['dr.lucas_infecto', 'é anticorpo, gente, faz sentido', '#ffb0e0'], ['bia.rj', 'PRA VÓ ZEFA ♥', '#7ae0ff'],
  ['ze_da_tijuca', 'o pirata perguntando se é carnaval KKKK', '#ffd23a'], ['dona_cida', 'obrigado, kaíque', '#9aff8a']];
const liveK = (g, t, lt0, o = {}) => { const v = lt0 < 0 ? 2.0e6 : lt0 < 7 ? lerp(2.0e6, 10e6, ez(lt0 / 7)) : lerp(10e6, 40.2e6, ez((lt0 - 7) / 6)); liveUI(g, t, { handle: '@kaique.gamer', title: 'PRA VÓ ZEFA', viewers: v + (t % 3) * 9000, list: CHAT_L, hearts: 12, n: 3 + Math.floor(Math.max(0, lt0) * 1.1), ...o }); };
const fimCard = (g, lt, Dd) => { const a = cl(lt * 2) * cl((Dd - lt) * 1.5); g.save(); g.globalAlpha = a; T2(g, 'KM 240 / 402  ·  GELO 10:00  ·  GOTAS 29', 640, 150, 38, '#7ae0ff', 'center', 8); T2(g, 'NO PRÓXIMO EPISÓDIO…', 640, 236, 50, '#ffffff', 'center', 10);
  const s = 0.7 + 0.3 * ezo((lt - 2.2) * 2); g.globalAlpha = a * cl((lt - 2.0) * 3); g.translate(640, 350); g.scale(s, s); T2(g, 'GAROA', 0, 0, 120, '#ffd23a', 'center', 20); g.setTransform(1, 0, 0, 1, 0, 0);
  if (lt > 5.0) { const k = ezo((lt - 5.0) * 2); g.globalAlpha = a * k; rr(g, 640 - 230, 470, 460, 76, 38, '#e0242a', '#000', 5); T2(g, 'INSCREVA-SE · BRASIL Z', 640, 523, 38, '#fff', 'center', 8); } g.restore(); };

// ---------------- grupo no Santuário ----------------
const BASE_O = { baltazar3: { expr: 'stern', L: 'hip', R: 'hang' }, helena3: { expr: 'worried', L: 'hold', propL: 'bolsa', R: 'hang' }, toninho3L: { expr: 'sad', L: 'hang', R: 'hang' },
  mari3: { expr: 'stern', L: 'hang', R: 'hang' }, kaique3: { expr: 'sad', L: 'hang', R: 'hold', propR: 'pan' }, socorro: { expr: 'stern', L: 'hold', propL: 'clipboard', R: 'hold', propR: 'megafone' } };
const grupo = (st, t, P, ov = {}, f = [0, -1], la) => { for (const c of Object.keys(P)) { if (ov[c] === false) continue; const oo = { ...BASE_O[c], ...(ov[c] || {}) }; const e = oo.ex || {}; delete oo.ex;
  const [x, z] = P[c]; A(st, c, x + (e.dx ?? 0), z + (e.dz ?? 0), oo, { f: e.f ?? f, la: e.la ?? la, ...e }); } };
const PG = { socorro: [-2.4, 68.6], toninho3L: [-0.7, 71.3], helena3: [0.4, 71.9], baltazar3: [-1.7, 72.2], kaique3: [1.25, 72.5], mari3: [2.1, 71.7] }; // no portão
const PP = { helena3: [58.6, 47.8], baltazar3: [60.0, 48.3], toninho3L: [57.3, 48.5], kaique3: [56.5, 49.2], socorro: [61.3, 49.1], mari3: [55.6, 47.9] }; // pé da Passarela
const povo = (st, t, n, f) => { for (let i = 0; i < n; i++) { const q = f(i); if (!q) continue; const [x, z, o, ex] = q; A(st, POVO[i % POVO.length], x, z, { expr: 'scared', ...o }, { shared: true, mute: true, ...ex }); } };

// ---------------- os planos ----------------
const SC = {
  // ===== 1. 09:12 =====
  abre(st, lt, Dd, t) { dutBase(st, t); const z = DZ(t);
    st.cam = cam([[16, 2.4, z - 46], [4.5, 3.4, z - 12], 48], [[9.5, 2.8, z - 15], [4.5, 2.5, z - 1], 40], lt / Dd, { dur: Dd, h: 0.02, ease: ezo });
    cabCast(st, t, { toninho3L: { expr: 'sad', ex: { f: [0, -1] } } }); st.fade = 1 - ez(lt / 1.8); st.dof = { focus: dist(st.cam), cinf: 0.6 };
    st.hud.push((g) => local(g, lt - 1.4, 'VIA DUTRA · DEPOIS DE RESENDE', 'domingo, 05h52 · nascer do sol · 26 °C')); },
  relogio(st, lt, Dd, t) { dutBase(st, t); st.cam = CCk('pulso', { push: 0.1 })(lt / Dd, lt, Dd); cabLights(st); cabCast(st, t, { toninho3L: TV({ expr: 'sad' }) });
    st.hud.push((g) => relogio(g, lt, mmss(552 - Math.floor(lt)))); },
  capacete(st, lt, Dd, t, sh) { dutBase(st, t); const b1 = lo(sh, 'b01'), b2 = lo(sh, 'b02');
    const r = seq(lt, Dd, [[0, CCk('leito', { push: 0.06 })], [b1 - 0.2, CCk('balt', { push: 0.1, zoom: 3 })], [b2 + 0.5, CCk('toni', { push: 0.06 })]]);
    st.cam = r; cabLights(st); const tira = lt > 0.5 && lt < 1.6, entrega = lt > 1.6 && lt < 2.3, pegou = lt > 2.2;
    cabCast(st, t, { bal: { expr: lt > b2 ? 'sad' : lt > b1 ? 'stern' : 'neutral', L: tira ? 'up' : entrega ? { sa: 80, ea: -10 } : 'hold', propL: entrega ? 'capacete' : null, R: 'hang', ex: { la: lt > b2 - 0.2 ? cxz(1.04, 0.72) : cxz(1.78, 0.58) } },
      toninho3L: TV({ expr: pegou ? 'holdtears' : 'sad', R: pegou ? 'holdUp' : entrega ? { sa: 80, ea: -10 } : 'hold', propR: pegou ? 'capacete' : null, ex: { f: [0, 1], tears: r.seg === 2 ? 0.4 : 0 } }),
      kaique3: { expr: 'holdtears', ex: { tears: 0.5 } }, helena3: { expr: 'worried' } });
    st.dof = { focus: r.foc, cinf: 4 }; },
  frigideira(st, lt, Dd, t) { dutBase(st, t); st.cam = CCk('kai', { push: 0.14, zoom: 3 })(lt / Dd, lt, Dd); cabLights(st);
    cabCast(st, t, { kaique3: { expr: 'holdtears', L: 'cross', R: 'cross', propR: 'pan', headTilt: 6, ex: { tears: 0.7 } }, toninho3L: TV({ R: 'holdUp', propR: 'capacete' }) }); },
  // ===== 2. TÍTULO =====
  titulo(st, lt, Dd, t) { const z0 = DZ(SH.titulo.t0); dutBase(st, t); st.cam = cam([[7.5, 0.9, z0 - 52], [4.5, 2.4, z0 - 20], 44], [[8.0, 1.1, z0 - 54], [4.5, 2.8, z0 - 30], 40], lt / Dd, { dur: Dd, h: 0.01 });
    st.dof = { focus: 30, cinf: 0.6 }; st.flash = lt < 0.15 ? 0.5 * (1 - lt / 0.15) : 0; st.hud.push((g) => titulo(g, lt / Dd, Dd)); },
  // ===== 3. UMA GOTA =====
  tubo(st, lt, Dd, t, sh) { dutBase(st, t); const b3 = lo(sh, 'b03'), t1 = lo(sh, 't01'), t2 = lo(sh, 't02');
    const r = seq(lt, Dd, [[0, CCk('hel', { push: 0.1, zoom: 2 })], [b3 - 0.2, CCk('balt', { push: 0.08 })], [t1 - 0.25, CCk('toni', { push: 0.05 })], [t2 - 0.3, CCk('toni', { push: 0.22, zoom: 5 })]]);
    st.cam = r; cabLights(st);
    cabCast(st, t, { helena3: { expr: r.seg === 0 ? 'stern' : 'worried', R: r.seg === 0 ? 'holdUp' : 'hold', propR: 'tuboGotas', ex: { la: r.seg >= 2 ? cxz(1.78, 0.58) : undefined } },
      bal: { expr: r.seg === 1 ? 'stern' : 'sad', L: 'hold', ex: { la: cxz(1.04, -0.12) } }, toninho3L: TV({ expr: r.seg === 3 ? 'cry' : r.seg === 2 ? 'determined' : 'sad', R: 'holdUp', propR: 'capacete', ex: { f: [0, 1], tears: r.seg === 3 ? 0.8 : r.seg === 2 ? 0.3 : 0, la: cxz(1.04, -0.12) } }),
      kaique3: { expr: 'holdtears', ex: { tears: 0.5 } } });
    if (r.seg === 1) fxSweat(st, t, cw(1.04, 2.78, -0.82)); },
  ideia(st, lt, Dd, t, sh) { dutBase(st, t); st.cam = CCk('hel', { push: 0.2, zoom: 4 })(lt / Dd, lt, Dd); cabLights(st); const pega = lt > 4.2;
    cabCast(st, t, { helena3: { expr: lt < 1.2 ? 'think' : lt < 4.2 ? 'determined' : 'shock', R: 'hold', propR: 'tuboGotas', L: pega ? 'holdUp' : lt > 3.6 ? { sa: 60, ea: -30 } : 'hold', propL: pega ? 'garrafa' : null, headTilt: lt < 3 ? Math.round(Math.sin(lt * 3) * 6) : 0 } }); },
  gota(st, lt, Dd, t) { dutBase(st, t); const r = seq(lt, Dd, [[0, CCk('hel', { push: 0.05 })], [4.0, CCk('duo', { push: 0.06 })]]); st.cam = r; cabLights(st);
    const ch = lt > 4.3 && lt < 5.6 ? Math.sin(lt * 26) : 0;
    cabCast(st, t, { helena3: { expr: lt > 4.2 ? 'determined' : 'stern', R: 'hold', propR: 'tuboGotas', L: { sa: 110 + ch * 18, ea: -20 }, propL: 'garrafa', headTilt: lt > 5.6 ? 8 : 0, ex: { la: lt > 5.6 ? cxz(1.04, 0.72) : undefined } } });
    st.hud.push((g) => gotaHUD(g, lt)); },
  borrifador(st, lt, Dd, t, sh) { dutBase(st, t); const k1 = lo(sh, 'k01'), k1e = le(sh, 'k01'), h3 = lo(sh, 'h03');
    const r = seq(lt, Dd, [[0, CCk('leito', { push: 0.05 })], [k1 - 0.2, CCk('kai', { push: 0.1 })], [k1e + 0.3, CCk('duo', { push: 0.1, zoom: 3 })]]); st.cam = r; cabLights(st);
    const bebe = lt > k1e + 1.0 && lt < k1e + 2.0, borrifa = lt > h3 - 0.6 && lt < h3 + 0.4, deu = lt > k1e + 0.2;
    cabCast(st, t, { kaique3: { expr: lt > k1 ? 'determined' : 'sad', R: deu ? 'cross' : lt > 0.6 ? { sa: 85, ea: -5 } : 'cross', propR: deu ? 'pan' : lt > 0.6 ? 'bottle' : 'pan', ex: { la: cxz(1.04, -0.12), tears: 0.4 } },
      helena3: { expr: borrifa ? 'determined' : lt > k1 ? 'think' : 'worried', R: deu ? (borrifa ? { sa: 100, ea: 10 } : 'hold') : 'hold', propR: deu ? 'bottle' : 'tuboGotas', L: lt > k1e + 0.2 && lt < k1e + 1.0 ? 'holdUp' : 'hold', propL: lt < k1e + 1.0 ? 'garrafa' : null,
        headTilt: lt < k1 ? Math.round(Math.sin(lt * 4) * 10) : 0, ex: { la: lt < k1 ? undefined : cxz(1.04, -0.82) } },
      bal: { expr: bebe ? 'neutral' : 'stern', R: bebe ? 'mouth' : 'hang', propR: bebe ? 'copo' : null, ex: { la: cxz(1.04, -0.12) } }, toninho3L: TV({ R: 'holdUp', propR: 'capacete', expr: 'worried' }) });
    if (borrifa) { const p = cw(1.04, 2.45, -0.62); fxVapor(st, t, p, 10, 0.12, '#ffffff', 0.7, 0.3, 2.2); } },
  contagem(st, lt, Dd, t) { dutBase(st, t, { luz: LUZ.contagem }); const vira = lt > 3.6 && lt < 6.9, freia = lt > 4.5 ? ez(cl((lt - 4.5) / 0.4)) * (1 - ez(cl((lt - 5.4) / 0.8))) : 0;
    const r = seq(lt, Dd, [[0, CCk('balt', { push: 0.25, zoom: 6, h: 0.003 })], [4.4, CCk('leito', { push: 0.02, roll: 1.2 })], [6.0, CCk('balt', { push: 0.3, zoom: 4 })]]); st.cam = r; cabLights(st);
    const pisca = lt > 6.85 && lt < 7.0;
    cabCast(st, t, { bal: { expr: vira ? 'zumbiAtento' : lt > 7.0 ? 'shock' : 'stern', L: vira ? { sa: 120, ea: 20 } : 'hold', R: vira ? { sa: 110, ea: 30 } : 'hang', blink: pisca, headTilt: vira ? Math.round(Math.sin(lt * 9) * 5) : 0, ex: { roll: freia * 10 } },
      helena3: { expr: vira ? 'scared' : 'worried', propR: 'bottle', ex: { roll: freia * 8, la: cxz(1.04, -0.82) } }, kaique3: { expr: vira ? 'scared' : 'holdtears', ex: { roll: freia * 8, tears: 0.5 } },
      toninho3L: TV({ expr: vira ? 'effort' : 'worried', L: vira ? 'holdUp' : 'hold', R: vira ? 'holdUp' : 'hold', propR: null, ex: { f: [0, 1], roll: freia * 6 } }), mari3: { expr: lt > 4.4 ? 'effort' : 'worried', ex: { roll: freia * 4 } } });
    tremer(st, lt - 4.5, 0.08); if (r.seg === 0 && lt > 3.6) { st.cam.pos = [st.cam.pos[0] + Math.sin(lt * 40) * 0.004, st.cam.pos[1], st.cam.pos[2]]; }
    if (vira && r.seg !== 1) fxSweat(st, t, cw(1.04, 2.78, -0.82));
    const txt = lt < 0.6 ? '00:04' : lt < 1.6 ? '00:03' : lt < 2.6 ? '00:02' : lt < 3.6 ? '00:01' : '00:00'; st.hud.push((g) => { if (lt < 6.0) relogio(g, lt, txt, { mini: true }); }); },
  melancia(st, lt, Dd, t, sh) { dutBase(st, t); const b4e = le(sh, 'b04');
    const r = seq(lt, Dd, [[0, CCk('balt', { push: 0.06 })], [b4e + 0.15, CCk('leito', { push: 0.05 })]]); st.cam = r; cabLights(st); const ri = r.seg === 1;
    cabCast(st, t, { bal: { expr: ri ? 'grin' : lt > 0.6 ? 'think' : 'shock', L: 'hold', headTilt: lt < 1.4 ? -8 : 0 }, helena3: { expr: ri ? 'laugh' : 'shock', propR: 'bottle', ex: { tears: ri ? 0.8 : 0.2 } },
      kaique3: { expr: ri ? 'laugh' : 'shock', ex: { tears: 0.7 } }, toninho3L: TV({ expr: ri ? 'laugh' : 'shock', R: 'hold', ex: { f: [0, 1], tears: ri ? 0.8 : 0 } }), mari3: { expr: ri ? 'smile' : 'shock' } });
    if (ri) fxSweat(st, t, cw(1.04, 2.75, -0.12)); },
  ainda(st, lt, Dd, t, sh) { dutBase(st, t); const n1 = lo(sh, 'n01'); st.cam = CCk('hel', { push: 0.12, zoom: 3 })(lt / Dd, lt, Dd); cabLights(st);
    cabCast(st, t, { helena3: { expr: lt < n1 ? 'beam' : 'smile', R: 'holdUp', propR: 'bottle', L: 'hold', ex: { tears: 0.9 } } });
    const k = (lt - n1) / (Dd - n1); st.hud.push((g) => regra(g, cl(k * 1.1), 6, 'UMA GOTA, UM LITRO.', 'AINDA CURA.')); },
  multiplicar(st, lt, Dd, t, sh) { const h5 = lo(sh, 'h05'), ext = h5 + 4.6;
    dutBase(st, t, { luz: lt > ext ? LUZ.manha : LUZ.amanhecer }); const z = DZ(t);
    const r = seq(lt, Dd, [[0, CCk('toni', { push: 0.06 })], [h5 - 0.2, CCk('hel', { push: 0.08 })], [ext, (u, dt, dur) => cam([[-16, 9, z + 30], [4.5, 2, z - 6], 46], [[-20, 14, z + 8], [4.5, 2, z - 40], 50], u, { dur, h: 0.02 })]]);
    st.cam = r; if (r.seg < 2) cabLights(st); const devolve = lt < 1.1;
    cabCast(st, t, { toninho3L: TV({ expr: r.seg === 0 && lt > 0.3 ? 'smile' : 'worried', R: devolve ? { sa: 75, ea: -10 } : 'hold', propR: devolve ? 'capacete' : null }), helena3: { expr: r.seg === 1 ? 'stern' : 'smile', R: 'holdUp', propR: 'tuboGotas' },
      bal: { expr: 'smile', L: devolve ? { sa: 75, ea: -10 } : 'hold' } });
    if (r.seg === 2) { st.dof = { focus: dist(r), cinf: 0.6 }; st.fade = ez((lt - (Dd - 0.6)) / 0.6) * 0.9; } },
  // ===== 4. A CASA DA MÃE =====
  basilica(st, lt, Dd, t) { const zz = lerp(165, 98, ezo(cl(lt / (Dd - 0.4)))); santBase(st, t, { sau: [2.2, 0, zz, PI / 2], luzes: 2 }); SAU.pula(t, 0.15);
    st.cam = cam([[1.5, 6.5, 202], [0, 12, -95], 52], [[5, 30, 158], [0, 20, -95], 50], lt / Dd, { dur: Dd, h: 0.02, ease: ez });
    povo(st, t, 6, (i) => [-6 + i * 2.4, 63 + hs(i) * 3, { expr: 'smile', L: 'hang', R: i % 2 ? 'up' : 'hang' }, { f: [0, 1] }]);
    st.fade = 1 - ez(lt / 0.8); st.dof = { focus: 120, cinf: 0.4 }; st.hud.push((g) => local(g, lt - 1.6, 'SANTUÁRIO NACIONAL · APARECIDA', 'domingo, 07h30 · 30 °C · KM 240 · 30 mil abrigados')); },
  portao(st, lt, Dd, t, sh) { santBase(st, t); const s1 = lo(sh, 's01'), t4 = lo(sh, 't04'), s2 = lo(sh, 's02'), b5 = lo(sh, 'b05'), s3 = lo(sh, 's03');
    const SOC = C([[-1.4, 1.58, 70.3], [-2.4, 1.48, 68.6], 34], [[-1.45, 1.57, 70.15], [-2.4, 1.48, 68.6], 31], { h: 0.004 });
    const r = seq(lt, Dd, [[0, C([[-4.4, 1.75, 65.8], [0.3, 1.4, 72.2], 46], [[-4.1, 1.72, 66.1], [0.3, 1.4, 72.2], 43], { h: 0.006 })], [s1 - 0.2, SOC],
      [t4 - 0.3, C([[-1.5, 1.5, 69.7], [-0.7, 1.42, 71.3], 32], [[-1.47, 1.5, 69.8], [-0.7, 1.42, 71.3], 29], { h: 0.004 })], [s2 - 0.2, SOC],
      [b5 - 0.2, C([[-2.5, 1.62, 70.0], [-1.7, 1.52, 72.2], 34], [[-2.45, 1.62, 70.1], [-1.7, 1.52, 72.2], 31], { h: 0.004 })],
      [s3 - 0.2, C([[2.0, 1.62, 66.0], [-1.3, 1.4, 70.2], 42], [[1.8, 1.6, 66.3], [-1.3, 1.4, 70.2], 39], { h: 0.005 })]]);
    st.cam = r; const escreve = lt > s3 && lt < s3 + 2.4, entra = lt > s3 + 3.6;
    grupo(st, t, PG, { socorro: { expr: r.seg === 3 ? 'stern' : escreve ? 'smirk' : entra ? 'gentle' : 'stern', R: escreve ? 'hold' : entra ? 'point' : r.seg === 1 ? 'point' : 'hold', propR: escreve ? 'giz' : entra || r.seg === 1 ? null : 'megafone', ex: { f: entra ? [-0.6, -0.4] : [0.2, 1] } },
      toninho3L: { expr: r.seg === 2 ? 'holdtears' : 'sad', ex: { tears: r.seg === 2 ? 0.5 : 0.2 } }, baltazar3: { expr: r.seg === 4 ? 'smirk' : 'stern', R: r.seg === 4 ? 'holdUp' : 'hang' }, kaique3: { expr: 'sad' }, mari3: { expr: 'worried' } },
      [-0.25, -1], PG.socorro);
    povo(st, t, 5, (i) => [-7 + i * 1.6, 62 - hs(i) * 4, { expr: 'neutral', ...walk(t * 0.6 + hs(i)) }, { f: [hs(i) - 0.5, -1], y: 0 }]); st.dof = { focus: dist(r), cinf: 3 }; },
  vozefa(st, lt, Dd, t, sh) { santBase(st, t); const s4 = lo(sh, 's04'), s4e = le(sh, 's04');
    const r = seq(lt, Dd, [[0, C([[1.0, 1.3, 70.9], [1.25, 1.2, 72.5], 34], [[1.02, 1.3, 71.0], [1.25, 1.2, 72.5], 31], { h: 0.004 })], [s4 - 0.2, C([[-1.4, 1.58, 70.3], [-2.4, 1.48, 68.6], 33], [[-1.5, 1.56, 70.1], [-2.4, 1.48, 68.6], 29], { h: 0.004 })],
      [s4e - 1.5, C([[2.55, 1.6, 73.4], [2.1, 1.55, 71.7], 32], [[2.5, 1.6, 73.3], [2.1, 1.55, 71.7], 29], { h: 0.004 })], [s4e + 1.0, C([[2.2, 3.7, 86.6], [2.2, 3.7, 93.2], 36], [[2.2, 3.72, 87.4], [2.2, 3.72, 93.2], 32], { h: 0.004 })]]);
    st.cam = r; const cruz = lt > s4 - 0.3 && lt < s4 + 1.3;
    grupo(st, t, PG, { socorro: { expr: r.seg === 1 && lt > s4 + 2.5 ? 'sadsmile' : 'gentle', R: cruz ? { sa: 100 + 40 * Math.sin((lt - s4) * 8), ea: 60 } : 'hold', propR: cruz ? null : 'megafone', ex: { f: [0.3, 1] } },
      kaique3: { expr: r.seg === 0 ? 'holdtears' : 'sad', R: 'holdUp', propR: 'pan', ex: { tears: 0.6 } }, mari3: { expr: r.seg >= 2 ? 'holdtears' : 'sad', ex: { f: r.seg >= 2 ? [0.15, 1] : [-0.25, -1], tears: r.seg >= 2 ? 0.5 : 0 } },
      toninho3L: { expr: 'sad' }, helena3: { expr: 'sad' }, baltazar3: { expr: 'sad' } }, [-0.25, -1], PG.socorro); st.dof = { focus: dist(r), cinf: 3 }; },
  iodo(st, lt, Dd, t, sh) { const h6 = lo(sh, 'h06'), h7 = lo(sh, 'h07'), k3 = lo(sh, 'k03'); santBase(st, t, { luz: LUZ.enfermaria, iodo: lt < 2.2 ? 0 : lt < 2.6 ? 0.6 : 1 });
    const r = seq(lt, Dd, [[0, C([[16.0, 1.3, 7.3], [16.4, 0.86, 6.8], 30], [[16.05, 1.22, 7.2], [16.4, 0.86, 6.8], 26], { h: 0.002 })], [h6 - 0.2, C([[17.9, 1.62, 7.6], [15.75, 1.4, 6.75], 40], [[17.8, 1.6, 7.55], [15.75, 1.4, 6.75], 37], { h: 0.004 })],
      [h7 - 0.15, C([[17.4, 1.55, 7.2], [15.75, 1.45, 6.75], 34], [[17.3, 1.55, 7.15], [15.75, 1.45, 6.75], 31], { h: 0.003 })], [k3 - 0.2, C([[17.3, 1.35, 8.6], [15.55, 1.15, 7.85], 36], [[17.2, 1.33, 8.55], [15.55, 1.15, 7.85], 33], { h: 0.004 })]]);
    st.cam = r; if (lt > 1.7 && lt < 2.5) { const k = cl((lt - 1.7) / 0.3); X.frascoIodo.rotation.set(-1.1 * k, 0, 0); X.frascoIodo.position.set(-0.1, 0.06 * k, -0.04); }
    if (lt > 2.0 && lt < 2.3) fxGlow(st, [16.4, 0.95 - (lt - 2.0) * 0.3, 6.8], 0.03, '#6a2a12', 1);
    grupo(st, t, { helena3: [15.75, 6.75], kaique3: [15.55, 7.85], toninho3L: [15.3, 5.6], socorro: [14.6, 5.0] },
      { helena3: { expr: r.seg >= 2 ? 'angry' : r.seg === 1 ? 'stern' : 'determined', R: r.seg === 0 ? { sa: 70, ea: -20 } : 'hang', L: 'hang', propL: null, ex: { f: [1, 0.05] } }, kaique3: { expr: r.seg === 3 ? (lt > k3 + 1.6 ? 'holdtears' : 'shock') : 'worried', R: 'hold', ex: { f: [0.8, -0.5], tears: r.seg === 3 ? 0.6 : 0 } },
        toninho3L: { expr: r.seg >= 2 ? 'shock' : 'worried', ex: { f: [0.8, 0.4] } }, socorro: { expr: 'stern', R: 'hang', propR: null, ex: { f: [1, 0.5] } } }, [1, 0]);
    st.lights.push({ p: [16.6, 2.4, 6.6], c: '#fff4e0', i: 1.4, d: 8 }); st.dof = { focus: dist(r), cinf: r.seg === 0 ? 6 : 4 }; },
  velas(st, lt, Dd, t, sh) { santBase(st, t, { luz: LUZ.velas }); const k4 = lo(sh, 'k04'), t5 = lo(sh, 't05'), t6 = lo(sh, 't06'), t6e = le(sh, 't06'); const H1 = 1.9, H2 = 2.4;
    const r = seq(lt, Dd, [[0, C([[-60.3, 1.5, -37.9], [-63.0, 1.2, -35.4], 50], [[-60.5, 1.48, -37.7], [-63.0, 1.2, -35.4], 47], { h: 0.008 })], [k4 - 0.2, C([[-61.5, 1.25, -36.7], [-63.5, 1.12, -35.3], 36], [[-61.6, 1.24, -36.62], [-63.5, 1.12, -35.3], 33], { h: 0.004 })],
      [t5 - 0.2, C([[-64.05, 1.35, -36.4], [-62.35, 1.32, -35.4], 38], [[-64.0, 1.35, -36.35], [-62.35, 1.32, -35.4], 35], { h: 0.004 })], [t6 - 0.2, C([[-62.9, 1.4, -37.9], [-62.9, 1.2, -35.35], 40], [[-62.9, 1.38, -37.7], [-62.9, 1.2, -35.35], 37], { h: 0.004 })],
      [t6e + 0.2, C([[-61.7, 1.55, -37.7], [-62.6, 1.15, -35.4], 42], [[-61.9, 1.5, -37.4], [-62.6, 1.15, -35.4], 38], { h: 0.003 })]]);
    st.cam = r; const ck = ez(cl(lt / 1.7)), soco = (h) => lt > h - 0.15 && lt < h + 0.12; const vira = lt > 2.7, abraco = lt > t6e + 0.2;
    const kx = abraco ? -62.62 : lerp(-56.5, -63.55, ck), kz = abraco ? -35.4 : lerp(-37.6, -35.3, ck);
    A(st, 'kaique3', kx, kz, { expr: abraco ? 'cry' : lt > t5 ? 'cry' : lt > k4 ? 'angry' : 'cry', ...(ck < 1 ? run(t * 2.4) : {}), R: soco(H1) || soco(H2) ? 'point' : abraco ? 'cross' : ck < 1 ? undefined : 'hang', L: abraco ? 'cross' : ck < 1 ? undefined : 'hang', propR: null },
      { f: abraco ? [1, 0] : vira ? [1, -0.25] : [-1, 0.2], tears: 1, y: ck < 1 ? bob(t * 2.4, 0.04) : 0 });
    const tk = ez(cl((lt - 0.6) / 2.0)); const tx = lerp(-56, -62.35, tk), tz = lerp(-37.8, -35.45, tk);
    A(st, 'toninho3L', tx, tz, { expr: abraco ? 'holdtears' : lt > t5 ? 'gentle' : 'worried', ...(tk < 1 ? run(t * 2.3 + 0.3) : {}), L: abraco ? 'cross' : lt > t6 ? { sa: 70, ea: 20 } : tk < 1 ? undefined : 'hang', R: abraco ? 'cross' : lt > t6 ? { sa: 70, ea: 20 } : tk < 1 ? undefined : 'hang' },
      { f: [-1, 0.05], tears: abraco ? 0.6 : 0.2, y: tk < 1 ? bob(t * 2.3, 0.04) : 0 });
    for (const h of [H1, H2]) { tremer(st, lt - h, 0.05); fxBang(st, [-64.25, 1.45, -35.2], (lt - h) / 0.25, 0.5, '#ffd8a0'); }
    st.lights.push({ p: [-63.4, 1.3, -37.2], c: '#ffb347', i: 2.4, d: 6 }, { p: [-61.5, 1.5, -33.8], c: '#ff9a3a', i: 1.8, d: 6 }, { p: [-62, 1.4, -45], c: '#ffb347', i: 1.6, d: 8 });
    st.dof = { focus: dist(r), cinf: 5 }; st.hud.push((g) => { onoma(g, lt - H1, 'TUM!', 460, 260, '#ffd23a', -0.1); onoma(g, lt - H2, 'TUM!', 560, 300, '#ffd23a', 0.08); }); },
  // ===== 5. A NUVEM =====
  calor(st, lt, Dd, t) { santBase(st, t, { luz: LUZ.pino, cede: ez(cl((lt - 2.4) / 1.0)) });
    const r = seq(lt, Dd, [[0, C([[-47, 2.4, 50], [-57, 2.2, 70], 50], [[-46, 2.2, 52], [-57, 2.0, 70], 48], { h: 0.01 })], [4.2, C([[-31, 1.6, 32], [-42, 1.6, 52], 48], [[-30, 1.7, 30], [-43, 1.6, 52], 46], { h: 0.02, rollAmp: 2 })]]);
    st.cam = r; const k0 = r.seg === 0 ? cl((lt - 2.6) / 4.4) : 0.4 + (lt - 4.2) / 6;
    hordaS(st, t, { n: 30, cx: -56, cz: 70, sx: 7, sz: 8, modo: lt > 2.4 ? 'corre' : 'olha', f: [0.2, -1], pos: (i, x, z) => { const kk = cl(k0 - hs(i) * 0.25); return [x + kk * 8, lerp(z + 14, z - 26, kk)]; } });
    povo(st, t, 8, (i) => { const kk = cl((lt - 2.4 - hs(i) * 0.6) / 4.6); return [-50 + (i % 4) * 2.2 + kk * 14, lerp(58, 34, kk) - (i >> 2) * 2, { expr: i % 2 ? 'scream' : 'scared', ...run(t * 2.5 + hs(i)) }, { f: [0.4, -1], y: bob(t * 2.5 + hs(i), 0.05) }]; });
    tremer(st, lt - 2.5, 0.08); if (lt > 2.4 && lt < 4.2) fxDust(st, t, -57, 70, 3, 10, 2.4, 0); st.dof = { focus: dist(r), cinf: 1.2 };
    st.hud.push((g) => { local(g, lt - 0.3, 'ESPLANADA · 11h00 · 39 °C', 'REGRA Nº 3: no calor, eles CORREM', 2.2); onoma(g, lt - 2.5, 'CRÁÁÁS!', 700, 240, '#ff5a3a', -0.06); }); },
  plano(st, lt, Dd, t, sh) { santBase(st, t, { luz: LUZ.pino }); const b6 = lo(sh, 'b06'), h9 = lo(sh, 'h09'), t7 = lo(sh, 't07'), s5 = lo(sh, 's05');
    const r = seq(lt, Dd, [[0, C([[58.2, 1.56, 50.3], [58.6, 1.46, 47.8], 34], [[58.25, 1.56, 50.15], [58.6, 1.46, 47.8], 31], { h: 0.004 })], [b6 - 0.4, C([[59.5, 1.62, 50.7], [60.0, 1.52, 48.3], 34], [[59.55, 1.62, 50.55], [60.0, 1.52, 48.3], 31], { h: 0.004 })],
      [h9 - 0.2, C([[58.35, 1.6, 49.9], [58.6, 1.62, 47.8], 30], [[58.4, 1.6, 49.8], [58.6, 1.62, 47.8], 27], { h: 0.003 })], [t7 - 0.2, C([[57.0, 1.46, 50.7], [57.3, 1.36, 48.5], 34], [[57.05, 1.46, 50.55], [57.3, 1.36, 48.5], 31], { h: 0.004 })],
      [s5 - 0.35, C([[62.0, 0.95, 51.2], [61.3, 1.85, 49.1], 40], [[61.95, 0.92, 51.1], [61.3, 1.9, 49.1], 38], { h: 0.004 })]]);
    st.cam = r; const mostra = lt > b6 - 0.3;
    grupo(st, t, PP, { helena3: { expr: r.seg === 2 ? 'stern' : 'determined', R: r.seg === 2 || r.seg === 0 ? 'holdUp' : 'hold', propR: 'tuboGotas', L: 'hang', propL: null }, baltazar3: { expr: mostra ? 'smirk' : 'determined', R: mostra ? 'holdUp' : 'hang', propR: mostra ? 'extintor' : null },
      toninho3L: { expr: r.seg === 3 ? 'worried' : 'nervous' }, kaique3: { expr: 'worried' }, socorro: { expr: lt > s5 - 0.6 ? 'determined' : 'stern', R: 'hang', propR: null, ex: { la: lt > s5 - 0.8 ? TORRE : undefined, f: lt > s5 - 0.8 ? [-0.3, -1] : [0, 1] } }, mari3: { expr: 'worried' } }, [0, 1]);
    hordaS(st, t, { n: 10, cx: -10, cz: 30, sx: 20, sz: 10, modo: 'corre', f: [1, 0] }); st.dof = { focus: dist(r), cinf: 3 }; },
  sinos(st, lt, Dd, t) { santBase(st, t, { luz: LUZ.pino, sinos: cl(lt * 2) });
    const r = seq(lt, Dd, [[0, C([[56.2, 66.4, -58.5], [52, 67.2, -64], 55], [[55.6, 66.6, -59.0], [52, 67.4, -64], 52], { h: 0.01, rollAmp: 1.5 })], [2.4, C([[46, 34, -48], [-22, 2, 44], 52], [[44, 30, -44], [-22, 2, 44], 50], { h: 0.02 })],
      [4.6, C([[-8, 1.5, 58], [-40, 2.2, 49], 50], [[-8.6, 1.5, 58.2], [-40, 2.4, 49], 48], { h: 0.02, rollAmp: 2 })]]);
    st.cam = r; const k = cl((lt - 1.6) / 4.8);
    hordaS(st, t, { n: r.seg === 1 ? 40 : 34, cx: -40, cz: 50, sx: 16, sz: 8, modo: 'corre', pos: (i, x, z) => { const kk = cl(k - hs(i) * 0.2); return [lerp(x - 10, x + 14, ez(kk)), lerp(z + 10, z - 8, ez(kk)), [0.9, -0.4]]; } });
    tremer(st, (lt % 1.3) - 0.2, r.seg === 0 ? 0.05 : 0.0); st.dof = { focus: dist(r), cinf: r.seg === 1 ? 0.5 : 2 }; },
  passarela(st, lt, Dd, t, sh) { const b7 = lo(sh, 'b07'), b7e = le(sh, 'b07'); const ab = ez(cl((lt - (b7 - 1.4)) / 1.2)); santBase(st, t, { luz: LUZ.pino, sinos: 0.6, arco: ez(cl((lt - b7) / 2.6)) });
    const bk = ez(cl(lt / (b7 - 1.2))), bx = lerp(10, -20, bk), PY = PASS.y; const BP = [bx, PASS.z];
    const r = seq(lt, Dd, [[0, CF(() => [[bx - 9, PY + 3.2, PASS.z + 8.5], [bx, PY + 1.0, PASS.z], 46], { h: 0.01 })], [2.4, CF(() => [[bx - 2.4, PY + 1.6, PASS.z + 2.6], [bx, PY + 1.25, PASS.z], 42], { h: 0.012, rollAmp: 1.5 })],
      [b7 - 0.2, CF(() => [[bx - 2.7, PY + 0.75, PASS.z + 1.3], [bx, PY + 1.45, PASS.z], 46], { h: 0.006 })], [b7e + 0.2, C([[14, 16, 96], [-22, 6, 36], 50], [[10, 17, 94], [-22, 7, 36], 48], { h: 0.01 })]]);
    st.cam = r; A(st, 'baltazar3', bx, PASS.z, { expr: lt > b7 ? 'scream' : ab > 0 ? 'determined' : 'effort', ...(bk < 1 ? run(t * 2.6) : {}), R: ab > 0 ? { sa: 95, ea: -25 } : 'holdUp', propR: 'extintor', L: bk < 1 ? undefined : 'hip' },
      { f: bk < 1 ? [-1, 0] : [-0.3, 1], y: PY + (bk < 1 ? bob(t * 2.6, 0.05) : 0), ground: PY });
    jato(st, t, [bx - 0.4, PY + 1.2, PASS.z + 0.6], [-0.2, 1], ab); nevoa(st, t, bx - 2, PASS.z + 2, ez(cl((lt - b7 + 0.8) / 2.0)));
    hordaS(st, t, { n: r.seg === 3 ? 40 : 30, cx: -20, cz: 42, sx: 18, sz: 8, modo: 'olha', f: [0.1, -1] }); st.dof = { focus: dist(r), cinf: r.seg === 3 ? 0.6 : 2.5 }; },
  domino(st, lt, Dd, t) { santBase(st, t, { luz: LUZ.pino, arco: 1 });
    const r = seq(lt, Dd, [[0, C([[2, 1.3, 54], [-36, 1.0, 46], 44], [[1.4, 1.3, 54.1], [-36, 1.0, 46], 42], { h: 0.008 })], [3.6, C([[6, 14, 60], [-22, 0, 42], 50], [[4, 13, 58], [-22, 0, 42], 48], { h: 0.01 })]]);
    st.cam = r; const ord = (i) => { const [ox, oz] = HO[i]; return 0.8 + (ox + 1) * 1.3 + (oz + 1) * 0.3; };
    hordaS(st, t, { n: 40, cx: -20, cz: 42, sx: 18, sz: 8, modo: 'olha', f: [0.1, -1], cai: (i) => cl((lt - ord(i)) / 0.45) });
    nevoa(st, t, -20, 42, 1 - cl((lt - 3) / 3.4) * 0.6, 34, 40); st.dof = { focus: dist(r), cinf: 1.2 }; },
  silencio(st, lt, Dd, t) { santBase(st, t, { luz: LUZ.lavado, arco: 0.7 }); st.cam = cam([[-8, 2.4, 55], [-23, 0.8, 41], 46], [[-10, 2.0, 52], [-23, 0.8, 41], 42], lt / Dd, { dur: Dd, h: 0.006 });
    const ord = (i) => 1.6 + hs(i + 5) * 4.6; hordaS(st, t, { n: 40, cx: -20, cz: 42, sx: 18, sz: 8, modo: 'olha', cai: () => 1, senta: (i) => (lt > ord(i) ? 1 : 0) });
    nevoa(st, t, -20, 42, 0.25, 34, 20); st.dof = { focus: dist(st.cam), cinf: 1.2 }; },
  pirata(st, lt, Dd, t, sh) { santBase(st, t, { luz: LUZ.lavado, arco: 0.5 }); const p1e = le(sh, 'p01');
    const r = seq(lt, Dd, [[0, C([[-18.7, 1.1, 45.7], [-20, 0.92, 44], 38], [[-18.75, 1.08, 45.6], [-20, 0.92, 44], 35], { h: 0.003 })], [p1e + 0.1, C([[-15.5, 1.6, 48.5], [-21, 1.0, 43.5], 46], [[-15.8, 1.6, 48.2], [-21, 1.0, 43.5], 43], { h: 0.004 })]]);
    st.cam = r; A(st, 'pirata_c', -20, 44, { pose: 'sit', expr: lt < 1.2 ? 'sleepy' : lt > p1e ? 'shock' : 'think', R: lt > 0.6 && lt < p1e - 0.4 ? { sa: 165, ea: 115 } : 'hang', L: 'hang', headTilt: lt < p1e ? Math.round(Math.sin(lt * 4) * 5) : 0 }, { f: [0.6, 1], y: 0.3, ground: 0 });
    hordaS(st, t, { n: 24, cx: -20, cz: 42, sx: 18, sz: 8, modo: 'olha', cai: () => 1, senta: (i) => (i % 3 !== 1 && Math.hypot(HO[i][0] * 18, HO[i][1] * 8) > 2 ? 1 : 0) });
    if (r.seg === 1) grupo(st, t, { toninho3L: [-21.6, 42.8], helena3: [-22.4, 43.4] }, { toninho3L: { expr: 'laugh' }, helena3: { expr: 'smile', R: 'holdUp', propR: 'tuboGotas', propL: 'bolsa' } }, [1, 0.5]);
    st.dof = { focus: dist(r), cinf: 3 }; },
  // ===== 6. ELE LEU =====
  reencontro(st, lt, Dd, t) { santBase(st, t, { luz: LUZ.lavado });
    const r = seq(lt, Dd, [[0, C([[-2.6, 1.55, 15.2], [-4.2, 1.4, 12.2], 40], [[-2.8, 1.55, 15.0], [-4.2, 1.4, 12.2], 37], { h: 0.006 })], [2.3, C([[3.9, 1.3, 12.75], [-2.6, 0.9, 15.6], 34], [[3.6, 1.3, 12.6], [-3.2, 0.9, 14.6], 32], { h: 0.01 })],
      [3.8, C([[-2.5, 1.72, 14.9], [-4.2, 1.32, 12.3], 38], [[-2.6, 1.7, 14.75], [-4.2, 1.32, 12.3], 35], { h: 0.004 })], [5.3, C([[0.9, 1.3, 16.3], [2.4, 1.2, 17.6], 36], [[0.95, 1.3, 16.35], [2.4, 1.2, 17.6], 33], { h: 0.004 })]]);
    st.cam = r; const corre = cl((lt - 2.0) / 1.9), hug = lt > 3.9;
    A(st, 'mae', -4.2, 12.2, { expr: hug ? 'cry' : lt > 2.0 ? 'shock' : 'worried', L: hug ? 'cross' : 'hang', R: hug ? 'cross' : lt > 2.2 ? 'up' : 'hang', headTilt: lt < 2 ? Math.round(Math.sin(lt * 2.5) * 10) : 0 }, { f: lt > 2.0 ? [0.4, 1] : [Math.sin(lt * 1.5), 0.6], tears: hug ? 1 : 0 });
    A(st, 'filha', hug ? -4.05 : lerp(-0.6, -4.0, ez(corre)), hug ? 12.75 : lerp(19.5, 12.9, ez(corre)), { expr: hug ? 'cry' : 'beam', ...(corre > 0 && corre < 1 ? run(t * 2.6) : {}), L: hug ? 'up' : undefined, R: hug ? 'up' : undefined }, { f: hug ? [-0.25, -1] : [-0.45, -0.9], tears: hug ? 0.8 : 0, y: corre > 0 && corre < 1 ? bob(t * 2.6, 0.05) : 0 });
    A(st, 'kaique3', 2.4, 17.6, { expr: r.seg === 3 ? 'holdtears' : 'sad', R: 'hold', propR: 'pan' }, { f: [-0.7, -0.6], la: [-4, 12], tears: r.seg === 3 ? 0.7 : 0.3 });
    povo(st, t, 6, (i) => [(i % 2 ? 4.5 : -6.2) + hs(i) * 1.5, 4 + i * 3.2, { expr: ['smile', 'sleepy', 'think'][i % 3], pose: i % 3 ? 'sit' : undefined, dano: { sujo: 0.5 } }, { f: [hs(i) - 0.5, 1], y: i % 3 ? 0.3 : 0, ground: 0 }]);
    st.dof = { focus: dist(r), cinf: 3 }; },
  live(st, lt, Dd, t, sh) { santBase(st, t, { luz: LUZ.lavado }); const k5 = lo(sh, 'k05'), k6 = lo(sh, 'k06');
    const POV = CF(() => [[2.45, 1.36, 18.35], [2.4, 1.3, 17.6], 54], { h: 0.012, rollAmp: 2 });
    const r = seq(lt, Dd, [[0, C([[4.6, 1.5, 19.9], [2.4, 1.2, 17.6], 40], [[4.4, 1.5, 19.7], [2.4, 1.2, 17.6], 38], { h: 0.005 })], [1.8, POV],
      [k6 + 1.2, CF((u) => [[2.4, 1.32, 17.7], [lerp(2.0, -14, ez(u * 1.6)), lerp(1.2, 1.0, u), lerp(16, 42, ez(u * 1.6))], 54], { h: 0.014, rollAmp: 2 })], [k6 + 4.2, POV]]);
    st.cam = r; const pan = r.seg === 3 || (r.seg === 1 && lt > k6 - 0.2);
    if (r.seg !== 2) A(st, 'kaique3', 2.4, 17.6, { expr: r.seg === 0 ? 'sad' : lt < k5 + 3 ? 'cry' : lt < k6 ? 'holdtears' : 'determined', R: r.seg === 0 ? (lt > 0.8 ? 'holdUp' : 'hang') : pan ? 'holdUp' : 'hang', propR: r.seg === 0 ? (lt > 0.8 ? 'celular' : null) : pan ? 'pan' : null, L: r.seg === 0 ? 'hold' : 'hang', propL: r.seg === 0 ? 'pan' : null },
      { f: [0, 1], tears: lt < k6 ? 0.9 : 0.5 });
    if (r.seg === 2) hordaS(st, t, { n: 30, cx: -20, cz: 42, sx: 18, sz: 8, modo: 'olha', cai: () => 1, senta: () => 1 });
    povo(st, t, 5, (i) => [-2 - i * 1.8, 8 - i * 2.4, { expr: 'smile', ...walk(t * 0.5 + hs(i)) }, { f: [0.3, 1] }]);
    st.dof = { focus: r.seg === 0 ? dist(r) : 0.8, cinf: r.seg === 0 ? 3 : 4 }; if (r.seg >= 1) st.hud.push((g) => liveK(g, t, lt - 1.8)); },
  telefone(st, lt, Dd, t, sh) { const j1 = lo(sh, 'j01'), h10 = lo(sh, 'h10'), j2 = lo(sh, 'j02'); const pega = lt > 2.4; santBase(st, t, { luz: LUZ.escritorio, sat: !pega }); const [ex0, ez0] = ESC;
    const r = seq(lt, Dd, [[0, C([[ex0 - 1.6, 1.7, ez0 - 2.0], [ex0 + 0.5, 1.2, ez0 + 0.4], 46], [[ex0 - 1.45, 1.68, ez0 - 1.9], [ex0 + 0.5, 1.2, ez0 + 0.4], 43], { h: 0.005 })],
      [j1 - 0.3, C([[ex0 - 0.5, 1.55, ez0 - 1.0], [ex0 + 0.15, 1.5, ez0 + 0.2], 40], [[ex0 - 0.45, 1.55, ez0 - 0.92], [ex0 + 0.15, 1.5, ez0 + 0.2], 36], { h: 0.003 })]]);
    st.cam = r; const tch = lt > j2 + 3.0 ? cl((lt - j2 - 3.0) / 3) : 0;
    A(st, 'helena3', ex0 + 0.2, ez0 + 0.2, { expr: lt < 2.4 ? 'worried' : lt < h10 ? 'nervous' : lt < j2 ? 'worried' : lt < j2 + 2.6 ? 'shock' : 'holdtears', R: pega ? 'mouth' : lt > 1.8 ? { sa: 50, ea: -20 } : 'hang', propR: pega ? 'phone' : null, L: 'hang' },
      { f: [-0.2, -1], tears: tch });
    A(st, 'socorro', ex0 + 1.7, ez0 + 0.9, { expr: lt > j2 + 3 ? 'gentle' : 'neutral', L: 'cross', R: 'cross', propR: null }, { f: [-1, -0.4], la: [ex0 + 0.2, ez0 + 0.2] });
    st.lights.push({ p: [ex0 + 1.2, 2.2, ez0 - 1.8], c: '#fff0d8', i: 1.4, d: 7 }); st.dof = { focus: dist(r), cinf: 4 };
    st.hud.push((g) => { kenjiTel(g, lt, t, r.seg === 1 ? cl((lt - (j1 - 0.3)) * 3) : 0); if (lt < 2.4) N2(g, 'chamando… 📡', 80, 120, 28, '#ffffff', 'left', '900'); }); },
  chora(st, lt, Dd, t, sh) { const h11 = lo(sh, 'h11'); santBase(st, t, { luz: LUZ.escritorio, sat: false }); const [ex0, ez0] = ESC;
    st.cam = cam([[ex0 + 0.3, 1.52, ez0 - 1.3], [ex0 + 0.2, 1.42, ez0 + 0.2], 32], [[ex0 + 0.29, 1.51, ez0 - 1.15], [ex0 + 0.2, 1.42, ez0 + 0.2], 29], lt / Dd, { dur: Dd, h: 0.003 }); const tapa = lt < h11 - 0.3;
    A(st, 'helena3', ex0 + 0.2, ez0 + 0.2, { expr: tapa ? 'cry' : 'holdtears', L: tapa ? 'mouth' : 'hang', R: tapa ? 'hold' : 'mouth', propR: 'phone', headTilt: tapa ? 6 : 0 }, { f: [-0.2, -1], tears: 1 });
    st.lights.push({ p: [ex0 + 1.2, 2.2, ez0 - 1.8], c: '#fff0d8', i: 1.4, d: 7 }); st.dof = { focus: dist(st.cam), cinf: 5 }; },
  vela(st, lt, Dd, t) { santBase(st, t, { luz: LUZ.velas }); const fp = [SALA[0] + FOTO_L[0] + 0.1, 1.05, SALA[1] + FOTO_L[1] - 0.12];
    const r = seq(lt, Dd, [[0, C([[-62.3, 1.35, -39.2], [-63.1, 1.05, -37.2], 42], [[-62.4, 1.33, -39.0], [-63.1, 1.05, -37.2], 40], { h: 0.004 })], [2.8, C([[-62.3, 1.14, -37.6], fp, 34], [[-62.62, 1.09, -37.56], fp, 30], { h: 0.002 })]]);
    st.cam = r; const acende = lt > 1.0 && lt < 1.9;
    if (r.seg === 0) A(st, 'socorro', -62.5, -36.75, { expr: lt > 1.6 ? 'sadsmile' : 'gentle', R: acende ? { sa: 55, ea: -20 } : 'hang', propR: acende ? 'vela' : null, L: 'cross' }, { f: [-0.6, -0.8] });
    if (lt > 1.5) { fxGlow(st, X.velaNova.p, 0.35, '#ffcf70', 0.8 + 0.2 * Math.sin(t * 13)); }
    st.lights.push({ p: [-63.1, 1.3, -37.3], c: '#ffb347', i: 2.0 + (lt > 1.5 ? 0.8 : 0), d: 5 }, { p: [-61.5, 1.5, -33.8], c: '#ff9a3a', i: 1.6, d: 6 }); st.dof = { focus: dist(r), cinf: 5 };
    st.fade = ez((lt - (Dd - 0.8)) / 0.8) * 0.7; },
  // ===== 7. UM MILHÃO NO PIX =====
  heli(st, lt, Dd, t, sh) { dutBase(st, t, { luz: LUZ.heli, z: 900 }); D.cabHeliPos(0, 500, 0); const v1 = lo(sh, 'v01');
    const r = seq(lt, Dd, [[0, C([[0.6, 501.45, 0.55], [-0.95, 501.3, 0.3], 50], [[0.45, 501.42, 0.5], [-0.95, 501.3, 0.3], 47], { h: 0.01, rollAmp: 1.5 })], [v1 - 0.3, C([[0.15, 501.4, 0.45], [-0.95, 501.32, 0.3], 36], [[0.1, 501.4, 0.43], [-0.95, 501.32, 0.3], 33], { h: 0.006, rollAmp: 1 })]]);
    st.cam = r; A(st, 'valdo3', -0.95, 0.3, { pose: 'sit', expr: lt > v1 ? 'smirk' : lt > 2.4 ? 'sly' : 'bored', R: 'holdUp', propR: 'tablet', L: 'hang' }, { f: [1, 0], y: 500.62, ground: 500.62, blob: false });
    st.lights.push({ p: [0.4, 501.4, 0], c: '#c8a8ff', i: 1.0, d: 4 }); st.dof = { focus: dist(r), cinf: 4 }; st.hud.push((g) => { if (lt > 0.9 && lt < v1 - 0.2) tabletHUD(g, lt - 0.9, t); }); },
  pix(st, lt, Dd, t, sh) { dutBase(st, t, { luz: LUZ.heli, z: 900 }); D.cabHeliPos(0, 500, 0); const v2 = lo(sh, 'v02'), v3 = lo(sh, 'v03');
    st.cam = CF(() => [[-0.05, 501.38 + Math.sin(t * 2) * 0.01, 0.34], [-0.95, 501.3, 0.3], 50], { h: 0.008, rollAmp: 2.5 })(lt / Dd, lt, Dd);
    A(st, 'valdo3', -0.95, 0.3, { pose: 'sit', expr: lt < v2 ? 'smugsmile' : lt > v3 ? 'stern' : 'smirk', R: 'holdUp', propR: null, L: lt < 1.0 ? 'up' : lt > v3 + 0.4 ? 'point' : 'hang' }, { f: [1, 0], y: 500.62, ground: 500.62, blob: false });
    st.lights.push({ p: [0.0, 501.6, 0.6], c: '#b080ff', i: 1.2, d: 3 }); st.dof = { focus: 0.6, cinf: 4 }; st.hud.push((g) => valdoREC(g, lt, t, sh)); },
  comboio(st, lt, Dd, t) { dutBase(st, t, { luz: LUZ.ceu, z: 900, comboio: true }); D.comboio.position.set(0, 0, -660 - 11 * lt); const hz = -720 - 13 * lt, hx = 16; D.heli.pos(hx, 64, hz, PI / 2, 0, -0.08); D.heli.rotor(t * 40);
    const r = seq(lt, Dd, [[0, C([[34, 34, -640 - 11 * lt], [4, 0, -720 - 11 * lt], 50], [[30, 28, -660 - 11 * lt], [4, 0, -740 - 11 * lt], 48], { h: 0.02 })], [3.0, CF(() => [[hx + 20, 70, hz + 26], [hx, 62, hz], 46], { h: 0.02 })]]);
    st.cam = r; st.dof = { focus: dist(r), cinf: 0.3 }; st.hud.push((g) => { if (r.seg === 0 && lt > 0.4) { const a = cl((lt - 0.4) * 3) * cl((3 - lt) * 3); g.save(); g.globalAlpha = a; rr(g, 40, 560, 470, 96, 14, 'rgba(10,8,20,0.72)', '#b04aff', 3);
      T2(g, 'COMBOIO "VIP" · 200 VEÍCULOS', 70, 602, 30, '#e0c0ff', 'left', 7); N2(g, 'Via Dutra, sentido Aparecida · 12h10', 70, 640, 22, '#dfe6ff', 'left', '800'); g.restore(); } }); },
  rotor(st, lt, Dd, t) { santBase(st, t, { luz: LUZ.lavado }); const hk = lt / Dd; X.heli.pos(lerp(-180, 160, hk), 95, -30, -PI / 2 + 0.1, 0, 0); X.heli.rotor(t * 40);
    const r = seq(lt, Dd, [[0, C([[0.8, 1.5, 27.4], [1.2, 1.6, 30], 42], [[0.82, 1.5, 27.5], [1.2, 1.65, 30], 39], { h: 0.004 })], [2.1, CF(() => [[1.2, 1.7, 30.2], [lerp(-180, 160, hk), 95, -30], 34], { h: 0.008 })]]);
    st.cam = r; A(st, 'toninho3L', 1.2, 30, { expr: lt > 0.8 ? 'worried' : 'smile', headTilt: lt > 0.8 ? -14 : 0, L: 'hang', R: 'hang' }, { f: [0.2, -1] });
    if (r.seg === 0) grupo(st, t, { kaique3: [2.4, 30.8], helena3: [-0.4, 29.6] }, { kaique3: { expr: 'smile' }, helena3: { expr: 'smile' } }, [0, -1]); st.dof = { focus: r.seg === 0 ? dist(r) : 200, cinf: 3 }; },
  fim(st, lt, Dd, t) { santBase(st, t, { luz: LUZ.lavado }); st.cam = cam([[70, 40, 150], [0, 10, -40], 50], [[90, 62, 178], [0, 10, -50], 50], lt / Dd, { dur: Dd, h: 0.02 }); st.dof = { focus: 160, cinf: 0.3 };
    X.heli.pos(lerp(160, 260, lt / Dd), 95, -30, -PI / 2, 0, 0); X.heli.rotor(t * 40);
    st.fade = 0.45 + 0.55 * ez((lt - (Dd - 1.0)) / 1.0); st.fadeTop = true; st.hud.push((g) => fimCard(g, lt, Dd)); },
};

// ---------------- pós: costas/olhar automáticos, boca, piscar, HUD ----------------
const QUEMC = { MARI: ['mari3'], TONINHO: ['toninho3L'], 'SGT. BALTAZAR': ['baltazar3', 'baltazar3h'], 'DRA. HELENA': ['helena3'], 'KAÍQUE': ['kaique3'], 'IRMÃ SOCORRO': ['socorro'], 'COACH VALDO': ['valdo3'], 'FOLIÃO-PIRATA': ['pirata_c'] };
const falaEm = (t) => { for (const l of LINES) if (t >= l.t0 && t < l.t1) { const e = ENV[l.id] || ''; const v = (+e[Math.floor((t - l.t0) * 30)] || 0) / 9; return { l, v }; } return null; };
export function frame(f, E) {
  const t = f / FPS; const sh = shotAt(t); const lt = t - sh.t0;
  const st = { t, set: 'santuario', light: LUZ.manha, cam: null, dof: { focus: 6, cinf: 3 }, actors: [], fx: [], lights: [], hud: [], fade: 0 };
  SC[sh.id](st, lt, sh.d, t, sh);
  const c0 = st.cam || {}; if (SAU) SAU.encostos(!(c0.tras || c0.semEnc)); if (c0.hide && c0.hide.length) st.actors = st.actors.filter((a) => !(a.cab && c0.hide.includes(a.c) || (a.cab && a.c.startsWith('baltazar3') && c0.hide.includes('bal'))));
  if (st.cam && st.cam.foc) st.dof = { focus: st.cam.foc, cinf: st.cam.cinf ?? 4 };
  const cp = st.cam.pos, fw = [st.cam.look[0] - cp[0], st.cam.look[2] - cp[2]]; const R = [-fw[1], fw[0]]; const rn = Math.hypot(...R) || 1;
  const fe = falaEm(t);
  st.actors.forEach((a, i) => { if (a.f && !a.o.view) { const dx = cp[0] - a.x, dz = cp[2] - a.z; const d = Math.hypot(dx, dz) || 1, fn = Math.hypot(a.f[0], a.f[1]) || 1; if ((dx * a.f[0] + dz * a.f[1]) / (d * fn) < -0.15) { a.o = { ...a.o, view: 'costas' }; a.mute = true; } }
    if (a.la && a.o.look === undefined && a.o.view !== 'costas') { const dx = a.la[0] - a.x, dz = a.la[1] - a.z; const s = (dx * R[0] + dz * R[1]) / ((Math.hypot(dx, dz) || 1) * rn); a.o.look = s > 0.35 ? 1 : s < -0.35 ? -1 : 0; }
    if (a.o.blink !== undefined && a.o.blink !== false) { a.o.blink = true; } if (a.blink) a.o.blink = true;
    if (a.shared) return; const seed = hs(i + a.c.length);
    if (fe && QUEMC[fe.l.quem] && QUEMC[fe.l.quem].includes(a.c) && !a.mute) a.o.talk = fe.v > 0.55 ? 0.8 : fe.v > 0.18 ? 0.3 : 0;
    if (a.blink || a.o.blink === true) { a.o.blink = true; return; } if (!a.o.expr || !a.o.expr.startsWith('zumbi')) a.o.blink = ((t + seed * 3.7) % 3.9) < 0.11; });
  st.actors = st.actors.filter((a) => a.cab || Math.hypot(a.x - cp[0], a.z - cp[2]) > (a.shared ? 2.2 : 0.45));
  if (st.lights.length > 4) st.lights.length = 4;
  const huds = st.hud, fade = st.fade || 0, fadeTop = st.fadeTop;
  st.hud = (g) => { if (fade > 0) { g.fillStyle = fadeTop ? `rgba(4,2,10,${cl(fade)})` : `rgba(0,0,0,${cl(fade)})`; g.fillRect(0, 0, 1280, 720); } huds.forEach((h) => h(g));
    const semBadge = ['titulo', 'fim', 'relogio', 'gota', 'pix'].includes(sh.id) || (sh.id === 'abre' && lt < 2) || (sh.id === 'heli' && lt > 0.9 && lt < lo(SH.heli, 'v01') - 0.2);
    if (!semBadge) badge(g, t); legenda(g, t); };
  return st;
}
export const _dbg = () => ({ SAU, X, D });
