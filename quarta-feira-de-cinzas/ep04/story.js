// QUARTA-FEIRA DE CINZAS — Ep. 4 "Zona Segura VIP": o episódio inteiro, quadro a quadro, para o motor 3D (engine3d/main.js)
// tempos: beats.mjs (gerado das durações reais das falas); boca: envelope de cada fala (dados.mjs)
import * as THREE from 'three';
import * as SETS from '/ep04/sets.js';
import { escY } from '/ep04/sets.js';
import { PROPS3 } from '/engine3d/chars.js';
import { LUZ } from '/ep04/luz.js';
import { SHOTS, LINES, TOTAL, FPS, shotAt } from './beats.mjs';
import { ENV } from './dados.mjs';
import { cl, lerp, ez, ezo, ezi, V, hs, q8, cam, seq, C, CF, actor, run, walk, bob, zd, zr, zw, zomb, fxSmoke, fxVapor, fxDust, fxBang, fxExcl, fxSweat, fxGlow, fxSplat, fxDrip,
  T2, N2, rr, wrap, heart, fmtK, liveUI, phone, local, regra } from './util.js';
export { TOTAL, FPS };

const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const lo = (sh, id) => sh.lines.find((l) => l.id === id).t0 - sh.t0, le = (sh, id) => sh.lines.find((l) => l.id === id).t1 - sh.t0;
const _v = new THREE.Vector3();
const dist = (c) => Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
const PI = Math.PI;

// ---------------- elenco extra ----------------
const extras = (CAST) => Object.assign(CAST, {
  kaique3b: { ...CAST.kaique3, hat: 'bike', hatCol: '#7ed957' },
  vip1: { ...CAST.z_roupao, name: 'Cliente VIP', zombie: false },
  vip2: { ...CAST.z_polo, name: 'Cliente VIP', zombie: false },
  vip3: { ...CAST.z_roupao, name: 'Cliente VIP', zombie: false, hairStyle: 'bun', hair: '#c9a050' },
  vip4: { ...CAST.z_roupao, name: 'Cliente VIP', zombie: false, hairStyle: 'calvo', hair: '#9a9a9a', glasses: 'aviator' },
  z_vip3: { ...CAST.z_roupao, name: 'Cliente VIP', hairStyle: 'bun', hair: '#c9a050' },
  seg1: { name: 'Segurança', outfit: 'terno', hairStyle: 'careca', glasses: 'escuro', ponto: true, shoes: '#0c0c10' },
  seg2: { name: 'Segurança', outfit: 'terno', hairStyle: 'hair', hair: '#1a1410', glasses: 'escuro', ponto: true, shoes: '#0c0c10' },
  atendente: { name: 'Atendente', outfit: 'jalecoB', hairStyle: 'bun', hair: '#3a2418' },
  filhaB: { ...CAST.bia, name: 'Filha do Brutus', laco: '#f08ac0', hair: '#1a1410' },
});
// tubos desenhados no cartão: o falso (água com anil, azul forte demais) e o vazio do jaleco
const addProps = () => { const P = PROPS3; if (P.tuboAnil) return;
  const R = (g, pts, fill, lw) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = '#1a1620'; g.stroke(); } };
  const tubo = (liq) => (g, x, y0) => { const y = y0 - 30; R(g, [[x - 11, y - 50], [x + 11, y - 50], [x + 11, y + 26], [x - 11, y + 26]], '#e8f6ff', 4);
    if (liq) { R(g, [[x - 9, y - 14], [x + 9, y - 14], [x + 9, y + 24], [x - 9, y + 24]], liq[0]); R(g, [[x - 6, y - 10], [x - 2, y - 10], [x - 2, y + 18], [x - 6, y + 18]], liq[1]); }
    R(g, [[x - 14, y - 66], [x + 14, y - 66], [x + 14, y - 48], [x - 14, y - 48]], '#e0413a', 4); };
  P.tuboAnil = tubo(['#2a1fb8', '#6a5aff']); P.tuboVazio = tubo(null); };

// estados de cada personagem neste episódio
const JONAS_D = { sangue: [{ onde: 'ombroD', k: 1, grande: true }, { onde: 'peito', k: 0.6 }, { onde: 'maoE', k: 0.8 }], mordida: ['bracoD'], palidez: 0.5, suor: 0.7 };
const T_MORDE = () => SH.spray.t0 + 3.1;
const DANO = (c, t) => c === 'toninho3' ? { suor: 0.4, acai: 1 } : c === 'helena3' ? { sujo: 0.45 } : c === 'baltazar3' ? { fuligem: 0.7 } : c === 'zefa3' ? { palidez: t > SH.junto.t0 ? 0.75 : 0.5, farinha: 0.5 }
  : (c === 'jonas' || c === 'z_jonas') && t > T_MORDE() ? JONAS_D : null;
// A(): ator com o estado do episódio. ex.f = para onde o corpo aponta [x,z] (câmera atrás → costas); ex.la = ponto que ele olha [x,z]
const A = (st, c, x, z, o = {}, ex = {}) => { const d = DANO(c, st.t); if (d) o = { ...o, dano: { ...d, ...(o.dano || {}) } }; return actor(st, c, x, z, o, ex); };
const para = (a, b) => [b[0] - a[0], b[1] - a[1]];

// ---------------- cenários ----------------
let SAU, D, PO, VA, X, PA, EE, PCV, PLEN, S0, ISO, MAO, CADH;
const PX = -440, PZ = 21; // painel de LED na beira da Dutra
const ZD = 7.5, xD = (t) => -560 + 8 * t; // a Saudade na Dutra, chegando em Resende
export const cw = (lx, ly, lz) => { SAU.cav.updateWorldMatrix(true, false); return SAU.cav.localToWorld(_v.set(lx, ly, lz)).toArray(); };

const CHAT_V = [['mae_do_bruno', 'VALDO SALVOU O BRASIL', '#ffd23a'], ['tio_patriota', 'quanto custa a cura??', '#7ae0ff'], ['bia.rj', 'cadê a moça do caminhão?', '#9aff8a'], ['jp.gamer', 'esse isopor é do Toninho kkkk', '#ff9a7a'],
  ['luana_mengao', 'ISSO É ROUBO', '#ffb0e0'], ['coachfan_77', 'mentalidade de cura!!!', '#ffd23a'], ['dona_cida', 'devolve a amostra da doutora', '#7ae0ff'], ['rafa_021', '5 MILHÕES AO VIVO', '#9aff8a']];
const CHAT_P = [['jp.gamer', 'MORDEU O CÂMERA', '#ffd23a'], ['bia.rj', 'MEU DEUS', '#7ae0ff'], ['luana_mengao', 'NÃO FUNCIONOU', '#9aff8a'], ['tio_patriota', 'é montagem??', '#ff9a7a'], ['dona_cida', 'chama a doutora!!!', '#ffb0e0'], ['rafa_021', 'SANGUE NA LUZ', '#ffd23a']];
const liveV = (g, t, o = {}) => liveUI(g, t, { handle: '@coach.valdo', title: 'COACH VALDO TEM A CURA', viewers: 5.0e6 + (t % 7) * 13000, list: CHAT_V, hearts: 8, ...o });

// telas do escritório: a reportagem da Helena e o contador de seguidores
const telasValdo = (t) => { const { g0, t0, g1, t1 } = VA.telas; if (!telasValdo.ok) { const g = g0; const gr = g.createLinearGradient(0, 0, 0, 576); gr.addColorStop(0, '#f4efe4'); gr.addColorStop(1, '#e2dccd'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 576);
    g.fillStyle = '#c0242a'; g.fillRect(0, 0, 1024, 70); N2(g, 'CIÊNCIA · CADERNO B', 40, 48, 30, '#fff', 'left', '900'); N2(g, 'CIENTISTA AVISOU', 40, 170, 64, '#1a1620', 'left', '900'); N2(g, '47 VEZES.', 40, 250, 76, '#c0242a', 'left', '900');
    N2(g, 'Ninguém respondeu os e-mails da Dra. Helena', 40, 320, 30, '#3a3440', 'left', '700'); g.fillStyle = '#cfc6b4'; for (let i = 0; i < 5; i++) g.fillRect(40, 360 + i * 34, 600 - (i % 2) * 90, 14);
    g.fillStyle = '#d8d2c4'; g.fillRect(700, 120, 280, 380); EE.drawChar3 && (() => { g.save(); g.translate(840, 500); g.scale(0.42, 0.42); EE.drawChar3(g, EE.CAST.helena3, { expr: 'stern', L: 'cross', R: 'cross' }); g.restore(); })();
    t0.needsUpdate = true; telasValdo.ok = true; }
  const g = g1; const gr = g.createLinearGradient(0, 0, 0, 576); gr.addColorStop(0, '#2a0e46'); gr.addColorStop(1, '#0a0414'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 576);
  N2(g, 'SEGUIDORES', 512, 170, 44, '#c8a0ff', 'center', '900'); const n = Math.round(4998000 + Math.min(2000, (t * 37) % 2400)); N2(g, n.toLocaleString('pt-BR'), 512, 320, 120, '#ffd23a', 'center', '900');
  N2(g, '@coach.valdo · MENTALIDADE DE CURA', 512, 420, 34, '#ffffff', 'center', '800'); t1.needsUpdate = true; };

export async function init(E) { EE = E; extras(E.CAST); addProps();
  SAU = SETS.saudade(E); D = SETS.dutraN(E); PO = SETS.posto(E); VA = SETS.valdo(E); X = SETS.shopping(E); PA = SETS.painelLED(E);
  PA.g.position.set(PX, 0, PZ); PA.liga(0); X.fachos.forEach((f) => (f.visible = false));
  // caminho da Saudade no estacionamento: desce o corredor central e estaciona entre as fileiras, do lado de fora da barricada
  PCV = new THREE.CatmullRomCurve3([[2, 0, 160], [2, 0, 96], [2, 0, 62], [1.6, 0, 49], [-3, 0, 43.4], [-12, 0, 42.6], [-24, 0, 42.6]].map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.5);
  PLEN = PCV.getLength(); S0 = 0; for (let i = 0; i <= 1000; i++) if (PCV.getPointAt(i / 1000).z <= 66) { S0 = i / 1000; break; }
  const { add, box, cyl, toon } = E.L3; const SS = E.set('shop');
  // isopor da praça de alimentação (do lado da cadeira do Baltazar) e a mão do Brutus
  ISO = new THREE.Group(); SS.add(ISO); ISO.userData.dyn = true; add(ISO, box(0.46, 0.32, 0.34), toon('#f6f4ee'), 0, 0.16, 0); add(ISO, box(0.48, 0.05, 0.36), toon('#5b2a86'), 0, 0.345, 0); add(ISO, box(0.22, 0.09, 0.005), toon('#f5c63a'), 0, 0.17, 0.172);
  add(ISO, box(0.3, 0.03, 0.04), toon('#1b1b20'), 0, 0.4, 0);
  MAO = new THREE.Group(); SS.add(MAO); MAO.userData.dyn = true; const pele = toon('#8a5a3e'), terno = toon('#121216');
  add(MAO, cyl(0.075, 0.085, 1.6, 10), terno, 0, 0.92, 0); add(MAO, cyl(0.08, 0.08, 0.06, 10), toon('#f2f2ee'), 0, 0.13, 0); add(MAO, box(0.16, 0.2, 0.09), pele, 0, 0.0, 0);
  for (let k = 0; k < 4; k++) { const f = add(MAO, cyl(0.018, 0.016, 0.13, 6), pele, -0.06 + k * 0.04, -0.15, 0.02); f.rotation.x = -0.35; } const pol = add(MAO, cyl(0.02, 0.018, 0.1, 6), pele, 0.1, -0.05, 0.03); pol.rotation.z = 0.7;
  MAO.visible = false;
  // posto (flashback): bolsa vermelha do Rapidinho com gelo + isopor de açaí na mesa
  const SP = E.set('posto'); const m = PO.mesas[1]; const b = new THREE.Group(); b.position.set(m[0] + 0.25, 0.785, m[1] + 0.1); b.rotation.y = 0.3; SP.add(b);
  add(b, box(0.5, 0.42, 0.34), toon('#d2362b'), 0, 0.21, 0); add(b, box(0.51, 0.06, 0.35), toon('#f5c63a'), 0, 0.3, 0); for (let k = 0; k < 6; k++) add(b, box(0.1, 0.08, 0.1), toon('#dff4ff'), -0.16 + (k % 3) * 0.16, 0.45, -0.08 + Math.floor(k / 3) * 0.14);
  const iso = new THREE.Group(); iso.position.set(m[0] - 0.4, 0.785, m[1] - 0.05); SP.add(iso); add(iso, box(0.42, 0.3, 0.32), toon('#f6f4ee'), 0, 0.15, 0); add(iso, box(0.44, 0.05, 0.34), toon('#6a2a86'), 0.12, 0.36, 0.08).rotation.z = 0.5; add(iso, box(0.2, 0.08, 0.005), toon('#f5c63a'), 0, 0.17, 0.162);
  // escritório: cadeira das visitas (Helena)
  const SV = E.set('valdo'); CADH = new THREE.Group(); CADH.position.set(0.15, 0, 2.75); SV.add(CADH); add(CADH, box(0.6, 0.08, 0.6), toon('#2a1a3a'), 0, 0.5, 0); add(CADH, box(0.6, 0.7, 0.08), toon('#2a1a3a'), 0, 0.88, 0.28);
  for (const [sx, sz] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) add(CADH, cyl(0.025, 0.025, 0.5, 6), toon('#c9a050'), sx, 0.25, sz);
}

// ---------------- base: Dutra (cabine) ----------------
const glowLED = (t) => { const x = xD(t); const k = cl((t - SH.abre.t0 - 3.1) / 0.5); const d = Math.abs(PX - x); return k * cl(1.4 - d / 90); };
const dutraBase = (st, t, o = {}) => { st.set = ['dutraN', 'saudade']; st.light = o.luz || LUZ.dutraN; const x = xD(t);
  SAU.pos(x, 0, ZD, 0); SAU.luzes(4); SAU.pula(t, 0.2); SAU.vidroMari(0); SAU.foneNaMao(!!o.fone); SAU.temp(o.temp ?? 0.55); SAU.abreTampa(0);
  PA.liga(cl((t - 3.1) / 0.5) * (0.85 + 0.15 * Math.sin(t * 9))); const gl = glowLED(t);
  if (gl > 0.02) st.lights.push({ p: [PX - 6, 6, PZ - 4], c: '#b04aff', i: 9 * gl, d: 70 });
  if (o.farol !== false) st.lights.push({ p: [x + 9, 1.4, ZD], c: '#fff2cc', i: 6, d: 26 }); return x; };
const cabLights = (st, t, o = {}) => { st.lights.push({ p: cw(1.75, 3.55, 0), c: '#3d7bff', i: o.led ?? 1.6, d: 4 }); st.lights.push({ p: cw(2.55, 2.6, -0.3), c: '#ffd9a0', i: 0.6, d: 2.5 });
  const gl = glowLED(t); if (gl > 0.02) st.lights.push({ p: cw(5.2, 3.2, 1.6), c: '#c060ff', i: 4.5 * gl, d: 7 }); };
const cabCast = (st, t, ov = {}) => { const S = (c, lx, ly, lz, o) => { if (ov[c] === false) return; const p = cw(lx, ly, lz); const e = (ov[c] && ov[c].ex) || {}; const oo = { ...(ov[c] || {}) }; delete oo.ex;
    return A(st, c, p[0], p[2], { pose: 'sit', ...o, ...oo }, { y: p[1], ground: p[1], blob: false, cab: true, ...e }); };
  S('mari3', 1.78, 1.89, -0.58, { expr: 'determined', R: 'hold', L: 'hold' }); S('toninho3', 1.78, 1.89, 0.58, { expr: 'nervous', L: 'hold', propL: 'isopor', R: 'hang' });
  S('baltazar3', 1.04, 1.99, -0.82, { expr: 'stern', L: 'hold', propL: 'bolsa', R: 'hang' }); S('zefa3', 1.04, 1.99, -0.28, { expr: 'neutral', R: 'hold', propR: 'pan' });
  S('kaique3b', 1.04, 1.99, 0.26, { expr: 'neutral', R: 'hang' }); S('helena3', 1.04, 1.99, 0.8, { expr: 'worried', L: 'cross', R: 'cross' }); };
const CC = { par: [[4.1, 2.8, 0.2], [1.78, 2.62, 0], 40], mari: [[3.7, 2.75, -0.45], [1.78, 2.64, -0.58], 30], ton: [[3.7, 2.75, 0.45], [1.78, 2.64, 0.58], 30],
  mariJ: [[3.2, 2.7, -0.9], [1.78, 2.64, -0.58], 40], leito: [[2.6, 2.8, 0], [1.04, 2.58, 0], 58, 1], zefa: [[2.35, 2.72, -0.1], [1.04, 2.62, -0.28], 38, 1],
  kai: [[2.35, 2.72, 0.1], [1.04, 2.62, 0.26], 38, 1], radio: [[1.6, 3.0, 0.2], [2.5, 3.62, 0.3], 56], relogios: [[2.02, 2.6, -0.58], [2.4, 2.3, -0.58], 26],
  vidro: [[2.25, 2.78, 0.05], [30, 4.2, 4.5], 52] };
const CCk = (k, o = {}) => (u, dt, dur) => { const c = o.c || CC[k]; const pu = (o.push ?? 0.08) * ez(u); const p0 = V(c[0], c[1], pu); const fov = c[2] - (o.zoom ?? 2) * u; const A0 = [cw(...p0), cw(...c[1]), fov];
  const r = cam(A0, A0, u, { h: o.h ?? 0.006, near: 0.03, rollAmp: o.roll ?? 0.4, dur, T: o.seed ?? 0 }); r.foc = Math.min(30, Math.hypot(...[0, 1, 2].map((i) => c[0][i] - c[1][i])) * (1 - pu)); r.tras = !!c[3]; return r; };

// ---------------- base: shopping ----------------
const HKF = () => [[SH.cabecas.t0 + 1.4, 0], [SH.saudade.t0, 0.42], [SH.decola.t0, 0.5], [SH.decola.t0 + SH.decola.d, 0.9], [SH.racha.t0, 0.93], [SH.racha.t0 + 1.0, 1]];
const hk = (t) => { const K = HKF(); if (t <= K[0][0]) return 0; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return 1; };
const sauS = (t) => { const a = SH.chegada.t0; if (t < a) return S0; const u = cl((t - a) / 4.6); return S0 + (1 - S0) * (1 - (1 - u) ** 1.6); };
const T_SANGUE = () => SH.spray.t0 + 3.35;
const heliPad = () => { const [x, y, z] = X.heliPad; X.heli.pos(x, y, z, 0.4, 0, 0); };
const shopBase = (st, t, o = {}) => { st.set = o.semSau ? 'shop' : ['shop', 'saudade']; st.light = o.luz || LUZ.atrio;
  X.live.visible = !!o.live; X.horda(t, o.hk ?? hk(t), !!o.horda); X.racha(o.racha ?? 0); X.portas.forEach((p) => (p.visible = !o.semPorta)); X.abre(o.abre ?? 0); X.portaQ(o.portaQ ?? 0); X.portao(o.portao ?? 0);
  X.ring.sangue(t > T_SANGUE()); X.tampaPed(o.tampa ?? 0); X.isoPed.visible = o.isoPed ?? true; X.escada(t * 0.5); X.fader(o.fader ?? (t > SH.faders.t0 + 0.8 ? 1 : 0));
  if (o.heli) o.heli(); else heliPad(); X.heli.rotor(t * (o.rotor ?? (t > SH.heli.t0 ? 42 : 0)));
  SAU.seguir(PCV, o.s ?? sauS(t), PLEN); SAU.luzes(o.luzes ?? 0); SAU.pula(t, 0); SAU.vidroMari(0); SAU.foneNaMao(false); SAU.temp(0.3); SAU.abreTampa(0);
  const lev = t > SH.mao.t0 + 2.3; ISO.visible = !lev || t < SH.mao.t0; ISO.position.set(-10.95, 0, -17.55); ISO.rotation.set(0, 0.3, 0); MAO.visible = false; };
// figurantes VIP (de roupão, com água de coco) espalhados no átrio
const VIPS = [['vip1', -5.5, -3.5], ['vip2', -6.6, -2.0], ['vip3', 7.4, -5.4], ['vip4', -3.4, -6.6], ['vip2', 8.4, 1.4], ['vip3', -7.8, 0.8], ['vip1', 9.6, -1.6], ['vip4', 3.0, 3.6]];
const vips = (st, t, o = {}) => VIPS.forEach(([c, x, z], i) => { if (o.skip && o.skip(x, z)) return; const ph = t * 0.6 + hs(i) * 5; const p = { expr: o.expr ?? ['bored', 'smile', 'sleepy', 'smugsmile'][i % 4], L: 'hang', R: i % 3 ? 'hold' : 'hang', propR: i % 3 ? 'copo' : null, look: Math.round(Math.sin(ph) ) };
  st.actors.push({ c, v3: true, x, z, o: p, shared: true, mute: true, y: 0 }); });
// clientes mordidos da Quarentena VIP, colados no vidro (por dentro)
const QZ = [['z_roupao', 17.45, -9.0], ['z_polo', 17.5, -7.3], ['z_vip3', 17.45, -12.7], ['z_polo', 19.2, -12.0], ['z_roupao', 20.6, -7.8], ['z_vip3', 21.8, -10.6]];
const quarentena = (st, t, o = {}) => QZ.forEach(([c, x, z], i) => { if (o.sem === i) return; const bang = Math.sin(t * 5 + i * 1.7) > 0.4 && i < 3; const p = { expr: i < 3 ? 'zumbiAtento' : 'zumbi', L: { sa: bang ? 165 : 150, ea: 30 }, R: { sa: bang ? 140 : 155, ea: 30 } };
  zomb(st, 300 + i, x + (bang ? -0.04 : 0), z, p, { c, f: [-1, 0], flip: false }); });

// grupo na porta (chegando), no átrio e depois da live
const GP = { baltazar3: [-1.2, 11.6], helena3: [-0.2, 11.8], toninho3: [0.8, 11.7], mari3: [1.8, 11.9], zefa3: [-2.2, 12.1], kaique3b: [2.8, 12.2] };
const G2 = { helena3: [12.3, -5.2], toninho3: [11.0, -4.2], zefa3: [10.2, -3.5], baltazar3: [11.7, -3.0], mari3: [10.6, -5.7], kaique3b: [9.6, -4.6] };
const BASE_O = { baltazar3: { expr: 'stern', L: 'hip', R: 'hang', propR: 'axe' }, helena3: { expr: 'worried', L: 'cross', R: 'cross' }, toninho3: { expr: 'nervous', L: 'hold', propL: 'isopor', R: 'hang' },
  mari3: { expr: 'determined', L: 'hang', R: 'hang' }, zefa3: { expr: 'stern', L: 'hang', R: 'hold', propR: 'pan' }, kaique3b: { expr: 'neutral', L: 'hang', R: 'hang' } };
const grupo = (st, t, P, ov = {}, f = [0, -1], la) => { for (const c of Object.keys(P)) { if (ov[c] === false) continue; const oo = { ...BASE_O[c], ...(ov[c] || {}) }; const e = oo.ex || {}; delete oo.ex;
  const [x, z] = P[c]; A(st, c, x + (e.dx ?? 0), z + (e.dz ?? 0), oo, { f: e.f ?? f, la: e.la ?? la, ...e }); } };

// ---------------- HUD fixos ----------------
const titulo = (g, k, D) => { const a = cl(k * 3) * cl((D - k * D) * 2); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(6,4,20,0.25)'; g.fillRect(0, 0, 1280, 720);
  const s1 = 0.6 + 0.4 * ezo(k * 4) + Math.sin(k * 6) * 0.01; g.translate(640, 320); g.scale(s1, s1); g.rotate(-0.03);
  T2(g, 'QUARTA-FEIRA', 0, -40, 128, '#ffd23a', 'center', 22); T2(g, 'DE CINZAS', 0, 80, 128, '#ffffff', 'center', 22); g.restore(); g.save(); g.globalAlpha = a * cl(k * 4 - 0.6);
  rr(g, 640 - 350, 445, 700, 62, 31, '#7a2ad0', '#000', 5); T2(g, 'EPISÓDIO 4 · ZONA SEGURA VIP', 640, 490, 40, '#ffffff', 'center', 8);
  T2(g, 'KM 140  ·  GELO 21:20', 640, 562, 34, '#7ae0ff', 'center', 8); g.restore(); };
const GELO = [['abre', 1290], ['titulo', 1280], ['chegada', 1265], ['oferta', 1240], ['dormem', 1160], ['live', 1100], ['decola', 1085], ['fim', 1080]];
const badge = (g, t) => { const km = t < SH.chegada.t0 ? `KM ${Math.round(lerp(138, 139.4, t / SH.chegada.t0))}` : 'KM 140';
  let m = GELO[0][1]; for (let k = 0; k < GELO.length - 1; k++) { const a = SH[GELO[k][0]].t0, b = SH[GELO[k + 1][0]].t0; if (t >= a && t < b) m = lerp(GELO[k][1], GELO[k + 1][1], (t - a) / (b - a)); if (t >= b) m = GELO[k + 1][1]; }
  m = Math.round(m); const gelo = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  rr(g, 1280 - 290, 22, 266, 44, 22, 'rgba(10,10,20,0.6)', '#000', 3); N2(g, km, 1280 - 270, 53, 22, '#ffd23a', 'left', '900'); N2(g, 'GELO ' + gelo, 1280 - 40, 53, 22, '#7ae0ff', 'right', '900'); };
const LEG = !(typeof location !== 'undefined' && location.search.includes('semlegenda'));
const legenda = (g, t) => { const l = LINES.find((l) => t >= l.t0 - 0.05 && t < l.t1 + 0.3); if (!l || !LEG) return; g.font = '44px Lilita'; const ls = wrap(g, l.txt, 1040); const y0 = 684 - (ls.length - 1) * 52;
  ls.forEach((s, i) => T2(g, s, 640, y0 + i * 52, 44, '#ffffff', 'center', 10)); };
// tela do celular: Pix do chat (farmácia)
const telaPix = (g, lt) => { const k = ezo(lt * 2.2); phone(g, 1010, 380 + (1 - k) * 420, 520, (g2, x, y, w, h) => { const gr = g2.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#0e3a2a'); gr.addColorStop(1, '#06140e'); g2.fillStyle = gr; g2.fillRect(x, y, w, h);
  N2(g2, 'PIX DO CHAT', x + w / 2, y + 90, 24, '#7dffb0', 'center', '900'); N2(g2, 'R$ 1.034,50', x + w / 2, y + 150, 40, '#ffffff', 'center', '900'); N2(g2, '1.000 pessoas mandaram R$ 1', x + w / 2, y + 186, 15, '#bfe8d0', 'center', '700');
  rr(g2, x + 20, y + 214, w - 40, 64, 12, 'rgba(255,255,255,0.08)'); N2(g2, 'DROGARIA VIP', x + 34, y + 240, 16, '#fff', 'left', '900'); N2(g2, '- R$ 999,00', x + w - 34, y + 240, 18, '#ff8a8a', 'right', '900'); N2(g2, 'remédio da pressão', x + 34, y + 264, 14, '#bfe8d0', 'left', '700');
  if (lt > 2.2) { const p = ezo((lt - 2.2) * 3); g2.save(); g2.globalAlpha = p; rr(g2, x + 30, y + 300, w - 60, 56, 28, '#1fbf6a'); N2(g2, 'PAGO', x + w / 2, y + 337, 26, '#fff', 'center', '900'); g2.restore(); }
  for (let i = 0; i < 4; i++) { const c = [['dona_cida', 'cuida da vó!'], ['jp.gamer', 'MANDEI 1 REAL'], ['bia.rj', 'força Kaíque'], ['rafa_021', 'mil abraços']][i]; const yy = y + h - 150 + i * 34; N2(g2, c[0] + ': ' + c[1], x + 24, yy, 15, '#e8fff2', 'left', '800'); } }, -0.04); };
// tela do celular do Brutus: a filha de tutu de balé
const telaFilha = (g, lt) => { const k = ezo(lt * 2.5); phone(g, 1000, 370 + (1 - k) * 420, 500, (g2, x, y, w, h) => { const gr = g2.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#ffd8ec'); gr.addColorStop(1, '#f4b0d0'); g2.fillStyle = gr; g2.fillRect(x, y, w, h);
  g2.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 9; i++) { g2.beginPath(); g2.arc(x + hs(i) * w, y + hs(i + 4) * h * 0.6, 6 + hs(i + 2) * 10, 0, 7); g2.fill(); }
  g2.save(); g2.translate(x + w / 2, y + h - 40); g2.scale(0.38, 0.38); EE.drawChar3(g2, EE.CAST.filhaB, { expr: 'beam', L: 'up', R: 'up' });
  g2.translate(0, -235); for (let i = 0; i < 3; i++) { g2.beginPath(); g2.ellipse(0, i * 8, 170 - i * 18, 34 - i * 4, 0, 0, 7); g2.fillStyle = ['#ff9ed0', '#ffc0e0', '#ffe0f0'][i]; g2.fill(); g2.lineWidth = 6; g2.strokeStyle = '#3a1a2a'; g2.stroke(); } g2.restore();
  rr(g2, x, y, w, 56, 0, 'rgba(0,0,0,0.35)'); N2(g2, '10:24 · domingo', x + w / 2, y + 36, 18, '#fff', 'center', '800'); N2(g2, 'Duda · apresentação de balé', x + w / 2, y + h - 14, 15, '#3a1a2a', 'center', '900'); }, 0.05); };
// letra do jingle nas caixas
const jingle = (g, lt, a = 1, y = 150) => { const b = Math.floor(lt * 2.2) % 2; g.save(); g.globalAlpha = a; const s = 1 + 0.06 * Math.abs(Math.sin(lt * PI * 2.2)); g.translate(640, y); g.scale(s, s); g.rotate(-0.04);
  T2(g, '♪ VAL-DO! VEN-CE-DOR! ♪', 0, 0, 64, b ? '#ffd23a' : '#d08aff', 'center', 12); g.restore(); };
const encerrada = (g, k) => { g.fillStyle = `rgba(0,0,0,${cl(k * 3)})`; g.fillRect(0, 0, 1280, 720); if (k < 0.3) for (let i = 0; i < 26; i++) { g.fillStyle = ['#ff2a6a', '#2affd8', '#ffffff'][i % 3]; g.globalAlpha = 0.6; g.fillRect(0, hs(i + Math.floor(k * 40)) * 720, 1280, 4 + hs(i) * 18); }
  g.globalAlpha = cl((k - 0.2) * 4); N2(g, 'TRANSMISSÃO ENCERRADA', 640, 370, 44, '#ffffff', 'center', '900'); N2(g, '@coach.valdo', 640, 420, 26, '#9a9aa8', 'center', '800'); g.globalAlpha = 1; };
// filme velho do flashback
const filme = (g, lt, D) => { g.save(); const gr = g.createRadialGradient(640, 360, 200, 640, 360, 760); gr.addColorStop(0, 'rgba(60,40,20,0)'); gr.addColorStop(1, 'rgba(30,18,8,0.65)'); g.fillStyle = gr; g.fillRect(0, 0, 1280, 720);
  g.globalAlpha = 0.18; for (let i = 0; i < 4; i++) { const x = hs(i + Math.floor(lt * 12)) * 1280; g.fillStyle = '#fff4dc'; g.fillRect(x, 0, 2, 720); } g.globalAlpha = 0.08; for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? '#000' : '#fff'; g.fillRect(hs(i * 3 + Math.floor(lt * 24)) * 1280, hs(i * 7 + Math.floor(lt * 24)) * 720, 3, 3); }
  g.globalAlpha = cl(lt * 2) * cl((D - lt) * 2); T2(g, 'TRÊS HORAS ANTES', 640, 90, 40, '#fff0d8', 'center', 8); g.restore(); };

// ---------------- os planos ----------------
const SC = {
  // ===== 1. O ANÚNCIO =====
  abre(st, lt, Dd, t) { const x = dutraBase(st, t); cabCast(st, t, { mari3: false, toninho3: false, baltazar3: false, zefa3: false, kaique3b: false, helena3: false });
    st.cam = cam([[x - 30, 14, -6], [x + 40, 2, 12], 44], [[x - 7, 4.6, 3.0], [PX, 7, PZ], 42], lt / Dd, { dur: Dd, h: 0.03 }); st.dof = { focus: 60, cinf: 0.6 };
    st.fade = 1 - ez(lt / 1.6); st.hud.push((g) => local(g, lt - 1.2, 'VIA DUTRA · KM 138', 'entrada de Resende · domingo, 00h50 · 26 °C')); },
  painel(st, lt, Dd, t, sh) { const x = dutraBase(st, t); const v0 = lo(sh, 'v01');
    const r = seq(lt, Dd, [[0, CCk('vidro', { push: 0.04, zoom: 4, h: 0.012 })], [3.0, CF(() => { const xx = xD(t); return [[xx + 5.5, 1.7, 16.2], [PX, 6.5, PZ], 42]; }, { h: 0.02 })],
      [5.9, CCk('radio', { push: 0.14, zoom: 6 })], [8.0, CCk('par', { push: 0.1 })]]);
    st.cam = r; if (r.seg !== 1) cabLights(st, t); else st.dof = { focus: 30, cinf: 0.8 };
    cabCast(st, t, { mari3: r.seg === 3 ? { expr: 'bored', look: 1 } : r.seg === 0 ? false : {}, toninho3: r.seg === 3 ? { expr: 'shock', look: 1 } : r.seg === 0 ? false : {} });
    if (r.seg === 2) { const pk = ((t * 7) % 1) < 0.5 ? 1 : 0.6; st.lights.push({ p: cw(2.3, 3.62, 0.3), c: '#ff5a3a', i: 0.7 * pk, d: 0.8 }); } },
  mari(st, lt, Dd, t, sh) { dutraBase(st, t); const m2 = lo(sh, 'm02');
    const r = seq(lt, Dd, [[0, CCk('mari', { push: 0.1 })], [m2 - 0.5, CCk('relogios', { push: 0.25, zoom: 4 })], [m2 + 2.6, CCk('mariJ', { push: 0.14, zoom: 3 })]]);
    st.cam = r; cabLights(st, t); cabCast(st, t, { mari3: { expr: r.seg === 0 ? 'shock' : 'worried', R: 'hold', L: 'hold' }, toninho3: { expr: 'nervous' } });
    if (r.seg === 1) { const pk = ((t * 3) % 1) < 0.5 ? 1 : 0.2; st.lights.push({ p: cw(2.45, 2.35, -0.58), c: '#ff3a2a', i: 1.4 * pk, d: 0.9 }); } },
  kaique(st, lt, Dd, t, sh) { dutraBase(st, t); const r = seq(lt, Dd, [[0, CCk('zefa', { push: 0.1, zoom: 3 })], [1.2, CCk('kai', { push: 0.12, zoom: 3 })]]);
    st.cam = r; cabLights(st, t, { led: 1.1 }); cabCast(st, t, { zefa3: { expr: 'sleepy', R: 'cross', L: 'hang', propR: null, headTilt: 8 }, kaique3b: { expr: r.seg ? 'sad' : 'worried', look: -1 }, helena3: { expr: 'sleepy' }, baltazar3: { expr: 'sleepy' } }); },
  // ===== 2. TÍTULO =====
  titulo(st, lt, Dd, t) { shopBase(st, t, { luz: LUZ.shopExt, semSau: true, rotor: 0 }); st.cam = cam([[38, 7, 62], [0, 6, 0], 40], [[33, 6.2, 55], [0, 7.5, 0], 42], lt / Dd, { dur: Dd, h: 0.015 });
    st.dof = { focus: 60, cinf: 0.6 }; st.flash = lt < 0.15 ? 0.5 * (1 - lt / 0.15) : 0; st.hud.push((g) => titulo(g, lt / Dd, Dd)); },
  // ===== 3. HERÓI NÃO PAGA =====
  chegada(st, lt, Dd, t) { const s = sauS(t); shopBase(st, t, { luz: LUZ.shopExt, s, luzes: lt < 5.2 ? 4 : 0, portao: ez((lt - 4.9) / 1.1) });
    const p = PCV.getPointAt(Math.min(1, s)); st.cam = cam([[38, 30, 92], [-2, 0, 46], 46], [[30, 21, 72], [-10, 0, 40], 42], lt / Dd, { dur: Dd, h: 0.02 }); st.dof = { focus: 45, cinf: 0.6 };
    st.lights.push({ p: [p.x + 3, 9, p.z + 3], c: '#fff6dc', i: 7, d: 26 }); if (lt < 5.2) st.lights.push({ p: [p.x, 1.4, p.z - 8], c: '#fff2cc', i: 5, d: 24 });
    A(st, 'seg1', -2.2, 29.0, { expr: 'stern', L: 'hang', R: lt > 4.9 ? 'point' : 'hang' }, { f: [0, 1] }); A(st, 'seg2', 2.6, 29.1, { expr: 'stern', L: 'hip', R: 'hang' }, { f: [0, 1] });
    if (lt < 4.6) fxDust(st, t, p.x, p.z + 2, 3, 4, 1.4); st.hud.push((g) => local(g, lt - 0.6, 'SHOPPING RESENDE · KM 140', 'Zona Segura VIP · 01h05')); },
  brutus(st, lt, Dd, t, sh) { shopBase(st, t, { luz: LUZ.shopExt }); const b0 = lo(sh, 'b01');
    const r = seq(lt, Dd, [[0, C([[0.6, 2.4, 18.0], [0, 2.2, 8.2], 44], [[0.4, 2.2, 16.6], [0, 2.1, 8.2], 41], { h: 0.012 })], [1.15, C([[0.7, 1.15, 10.9], [0.3, 1.6, 9.4], 36], [[0.65, 1.12, 10.7], [0.3, 1.62, 9.4], 32], { h: 0.008 })],
      [b0 - 0.15, C([[-0.55, 1.6, 9.95], [-1.2, 1.46, 11.6], 36], [[-0.58, 1.6, 10.05], [-1.2, 1.46, 11.6], 33], { h: 0.008 })], [le(sh, 'b01') + 0.1, C([[5.8, 1.9, 13.8], [0, 1.6, 10.4], 40], [[5.5, 1.9, 13.5], [0, 1.6, 10.4], 38], { h: 0.01 })]]);
    st.cam = r; grupo(st, t, GP, { baltazar3: { expr: r.seg >= 2 ? 'stern' : 'neutral' }, toninho3: { expr: r.seg === 3 ? 'smile' : 'nervous' }, mari3: { expr: 'bored' }, zefa3: { expr: 'stern' } }, [0, -1]);
    A(st, 'brutus', 0.3, 9.4, { expr: 'stern', R: 'holdUp', propR: 'maquininha', L: 'hang' }, { f: [0, 1], s: 1.08 });
    A(st, 'seg1', -3.4, 8.9, { expr: 'stern', L: 'cross', R: 'cross' }, { f: [0, 1] }); A(st, 'seg2', 3.8, 8.9, { expr: 'stern', L: 'cross', R: 'cross' }, { f: [0, 1] });
    st.lights.push({ p: [0, 4.8, 10.5], c: '#fff4dc', i: 3, d: 10 }, { p: [0, 2.5, 4], c: '#c080ff', i: 2.5, d: 10 }); st.dof = r.seg === 0 ? { focus: 7, cinf: 1.5 } : r.seg === 3 ? { focus: 6, cinf: 1.5 } : { focus: dist(r), cinf: 4 }; },
  escada(st, lt, Dd, t, sh) { const v0 = lo(sh, 'v02'); shopBase(st, t, { luz: LUZ.shopExt, abre: ez(lt / 1.4) });
    const vx = lerp(11, 0.5, cl(lt / (v0 + 0.4))); const vy = escY(vx);
    const r = seq(lt, Dd, [[0, C([[0.3, 1.8, 14.5], [2.0, 3.2, -8], 40], [[0.3, 1.8, 13.4], [2.5, 3.0, -8], 38], { h: 0.01 })], [1.9, CF(() => [[-0.3, 1.55, -9.4], [vx, vy + 1.42, -10.2], 38], { h: 0.008 })],
      [v0, C([[0.25, 1.6, 10.4], [0.4, 1.5, 6.6], 36], [[0.27, 1.6, 10.1], [0.4, 1.5, 6.6], 33], { h: 0.008 })], [v0 + 2.6, C([[0.0, 1.6, 5.0], [0, 1.42, 11.7], 46], [[0.0, 1.6, 5.3], [0, 1.42, 11.7], 44], { h: 0.01 })],
      [v0 + 4.6, C([[0.45, 1.5, 8.8], [0.4, 1.48, 6.6], 30], [[0.45, 1.5, 8.6], [0.4, 1.48, 6.6], 27], { h: 0.006 })]]);
    st.cam = r; const desce = r.seg <= 1; const vo = { expr: r.seg === 4 ? 'wink' : 'smugsmile', L: 'up', R: 'up' };
    if (desce) A(st, 'valdo3', vx, -10.2, { ...vo, expr: 'beam' }, { y: vy + 0.06, ground: vy, f: [-1, 0.2] }); else A(st, 'valdo3', 0.4, 6.6, { ...vo, R: r.seg === 2 ? 'point' : 'up', L: r.seg === 2 ? 'hip' : 'up' }, { f: [0, 1] });
    grupo(st, t, GP, { toninho3: { expr: r.seg === 3 ? 'beam' : 'shock' }, mari3: { expr: 'bored' }, helena3: { expr: 'stern' }, kaique3b: { expr: 'shock' } }, [0, -1]);
    A(st, 'brutus', r.seg >= 2 ? 2.4 : 0.3, r.seg >= 2 ? 8.6 : 9.4, { expr: r.seg >= 2 ? 'nervous' : 'stern', R: 'hold', propR: 'maquininha', L: 'hang' }, { f: [0, 1], s: 1.08 }); vips(st, t);
    st.lights.push({ p: [0, 4.8, 10.5], c: '#fff4dc', i: 3, d: 10 }, { p: [0, 3, 4], c: '#c080ff', i: 3, d: 14 }); st.dof = { focus: r.seg <= 1 ? dist(r) * 0.95 : dist(r), cinf: r.seg <= 1 ? 1.5 : 4 }; },
  helena1(st, lt, Dd, t, sh) { shopBase(st, t, { luz: LUZ.shopExt, abre: 1 }); const v3 = lo(sh, 'v03');
    const r = seq(lt, Dd, [[0, C([[0.3, 1.5, 10.0], [-0.2, 1.47, 11.8], 32], [[0.28, 1.5, 10.15], [-0.2, 1.47, 11.8], 29], { h: 0.006 })], [v3 - 0.1, C([[-0.8, 1.55, 11.3], [-0.1, 1.48, 9.6], 36], [[-0.75, 1.55, 11.1], [-0.1, 1.48, 9.6], 32], { h: 0.008 })],
      [v3 + 3.4, C([[4.2, 1.7, 10.6], [-0.1, 1.6, 10.7], 38], [[3.9, 1.7, 10.6], [-0.1, 1.6, 10.7], 35], { h: 0.008 })]]);
    st.cam = r; const fala = lt > v3 - 0.2; A(st, 'valdo3', -0.1, 9.6, { expr: fala ? (lt > v3 + 4.5 ? 'wink' : 'beam') : 'smugsmile', R: fala && lt < v3 + 3.0 ? 'point' : r.seg === 2 ? { sa: 70, ea: 10 } : 'hip', L: 'hang' }, { f: [0, 1], la: GP.helena3 });
    grupo(st, t, GP, { helena3: { expr: r.seg === 0 ? 'stern' : 'bored', L: 'cross', R: 'cross' }, toninho3: { expr: 'smile' }, zefa3: { expr: 'stern', ex: { la: [-0.1, 9.6] } } }, [0, -1]);
    A(st, 'brutus', 2.4, 8.6, { expr: 'stern', R: 'hold', propR: 'maquininha', L: 'hang' }, { f: [0, 1], s: 1.08 });
    st.lights.push({ p: [0, 4.8, 10.5], c: '#fff4dc', i: 3, d: 10 }, { p: [0, 3, 4], c: '#c080ff', i: 2.5, d: 12 }); st.dof = { focus: dist(r), cinf: r.seg === 2 ? 2 : 4 }; },
  tour(st, lt, Dd, t, sh) { shopBase(st, t); const v4 = lo(sh, 'v04'), h2 = lo(sh, 'h02'), v5 = lo(sh, 'v05');
    const r = seq(lt, Dd, [[0, C([[-4.0, 2.8, -4.5], [0.5, 1.4, 4.0], 44], [[-2.6, 2.4, -3.2], [3.0, 1.4, 0.6], 42], { h: 0.012 })], [v4 - 0.15, C([[4.5, 1.6, 2.6], [4.1, 1.45, -0.6], 38], [[4.45, 1.58, 2.3], [4.1, 1.45, -0.6], 35], { h: 0.008 })],
      [h2 - 0.6, C([[3.75, 1.5, -1.35], [3.2, 1.48, 0.4], 32], [[3.72, 1.5, -1.25], [3.2, 1.48, 0.4], 29], { h: 0.005 })], [v5 - 0.1, C([[3.35, 1.52, 1.5], [4.35, 1.48, -0.6], 32], [[3.4, 1.52, 1.35], [4.35, 1.48, -0.6], 29], { h: 0.005 })]]);
    st.cam = r; const k = cl(lt / (v4 - 0.2)); const anda = r.seg === 0;
    const PT = { valdo3: [lerp(0.6, 4.35, k), lerp(5.0, -0.6, k)], helena3: [lerp(-0.3, 3.2, k), lerp(6.4, 0.4, k)], toninho3: [lerp(0.8, 2.4, k), lerp(7.0, 1.5, k)], zefa3: [lerp(-1.0, 1.6, k), lerp(7.6, 2.0, k)], kaique3b: [lerp(1.6, 5.6, k), lerp(7.4, 1.6, k)], mari3: [lerp(-0.4, 1.4, k), lerp(8.2, 2.8, k)], baltazar3: [lerp(0.2, 0.6, k), lerp(8.6, 2.6, k)] };
    for (const c of Object.keys(PT)) { const [x, z] = PT[c]; const w = anda && k < 1 ? walk(t * 1.6 + hs(c.length), {}) : {}; let o = { ...(c === 'valdo3' ? { expr: 'beam', L: 'hang', R: 'hang' } : BASE_O[c]), ...w };
      if (c === 'valdo3' && r.seg >= 1) o = { expr: r.seg === 3 ? 'smugsmile' : 'beam', R: r.seg === 1 ? 'holdUp' : 'hip', propR: r.seg === 1 ? 'spray' : null, L: r.seg === 1 ? 'hang' : 'point' };
      if (c === 'helena3' && r.seg >= 2) o = { expr: r.seg === 2 ? (lt > h2 + 0.3 ? 'bored' : 'think') : 'stern', R: r.seg === 2 ? 'holdUp' : 'cross', propR: r.seg === 2 ? 'spray' : null, L: 'cross' };
      A(st, c, x, z, o, { f: c === 'valdo3' ? (anda ? [0.4, -1] : [-0.6, 0.6]) : anda ? [0.4, -1] : [0.6, -0.6], la: c === 'valdo3' ? PT.helena3 : PT.valdo3, y: w.walk !== undefined ? bob(w.walk, 0.03) : 0 }); }
    vips(st, t, { skip: (x, z) => r.seg >= 1 && Math.hypot(x - 4, z) < 4 }); quarentena(st, t);
    if (r.seg === 1 && lt > v4) for (let i = 0; i < 14; i++) { const u = ((lt - v4) * 1.4 + i / 14) % 1; st.fx.push({ p: [4.0 - u * 1.2 + Math.sin(i * 3) * 0.2, 1.75 + Math.cos(i * 2) * 0.25 + u * 0.2, -0.4 + u * 0.9], s: 0.07, cel: 3, col: ['#ff7ae0', '#ffd23a', '#c08aff'][i % 3], rot: i + lt * 4, a: 1 - u }); }
    st.lights.push({ p: [4.8, 2.6, -0.8], c: '#ff9ae0', i: 1.6, d: 5 }); st.dof = r.seg === 0 ? { focus: 8, cinf: 1 } : { focus: dist(r), cinf: 4 };
    if (r.seg === 0) st.hud.push((g) => local(g, lt - 0.3, 'ZONA SEGURA VIP', 'gelo · comida · ar-condicionado · farmácia', 2.4)); },
  vidro(st, lt, Dd, t, sh) { shopBase(st, t); const k2 = lo(sh, 'k02'), v6 = lo(sh, 'v06');
    const r = seq(lt, Dd, [[0, C([[19.8, 1.55, -8.3], [14.6, 1.35, -8.6], 42], [[19.4, 1.55, -8.4], [14.6, 1.35, -8.6], 38], { h: 0.008 })], [k2 - 0.1, C([[15.95, 1.2, -8.15], [14.6, 1.15, -8.6], 32], [[15.9, 1.2, -8.2], [14.6, 1.15, -8.6], 29], { h: 0.005 })],
      [v6 - 0.1, C([[15.85, 1.5, -8.7], [15.0, 1.48, -7.0], 34], [[15.8, 1.5, -8.6], [15.0, 1.48, -7.0], 31], { h: 0.006 })], [v6 + 3.7, C([[16.35, 1.5, -9.1], [17.45, 1.48, -9.0], 34], [[16.45, 1.5, -9.05], [17.45, 1.48, -9.0], 30], { h: 0.004 })]]);
    st.cam = r; quarentena(st, t); const ri = lt > v6 + 1.9 && lt < v6 + 3.0;
    A(st, 'kaique3b', 14.6, -8.6, { expr: r.seg === 1 ? 'worried' : 'shock', L: 'hang', R: r.seg === 1 ? 'point' : 'hang' }, { f: [1, 0], la: [17.4, -9.0] });
    A(st, 'valdo3', 15.0, -7.0, { expr: ri ? 'laugh' : 'smugsmile', L: 'hip', R: ri ? 'hang' : { sa: 60, ea: 20 } }, { f: [0.3, -1], la: [14.6, -8.6] });
    A(st, 'helena3', 13.6, -9.9, { expr: 'worried', L: 'cross', R: 'cross' }, { f: [1, 0.2], la: [17.4, -9.0] }); A(st, 'toninho3', 13.3, -7.6, { expr: 'scared', L: 'hold', propL: 'isopor', R: 'hang' }, { f: [1, 0] });
    A(st, 'baltazar3', 12.6, -8.8, { expr: 'stern', L: 'hip', R: 'hang', propR: 'axe' }, { f: [1, 0] });
    st.lights.push({ p: [21.5, 3.4, -9.5], c: '#9fd0ff', i: 2.2, d: 8 }); st.dof = { focus: dist(r), cinf: r.seg === 0 ? 2.5 : 4 }; },
  zefa1(st, lt, Dd, t, sh) { shopBase(st, t); const t1 = lo(sh, 't01'), z2 = lo(sh, 'z02');
    const r = seq(lt, Dd, [[0, C([[6.2, 1.55, 0.2], [6.45, 1.5, 2.7], 34], [[6.22, 1.55, 0.35], [6.45, 1.5, 2.7], 31], { h: 0.005 })], [t1 - 0.1, C([[6.75, 1.55, 1.35], [6.9, 1.52, 2.8], 30], [[6.75, 1.55, 1.42], [6.9, 1.52, 2.8], 28], { h: 0.005 })],
      [z2 - 0.1, C([[6.1, 1.45, 1.3], [6.0, 1.45, 2.6], 30], [[6.1, 1.45, 1.4], [6.0, 1.45, 2.6], 27], { h: 0.004 })]]);
    st.cam = r; A(st, 'zefa3', 6.0, 2.6, { expr: r.seg === 2 ? 'smugsmile' : 'stern', R: 'hold', propR: 'pan', L: 'hang', look: r.seg === 1 ? 1 : -1 }, { f: [-0.2, -1] });
    A(st, 'toninho3', 6.9, 2.8, { expr: r.seg === 1 ? 'beam' : r.seg === 2 ? 'think' : 'smile', L: 'hold', propL: 'isopor', R: r.seg === 1 ? { sa: 70, ea: 30 } : 'hang', look: -1 }, { f: [-0.2, -1] });
    A(st, 'valdo3', 4.2, -0.8, { expr: 'beam', L: 'up', R: 'hang' }, { f: [0.5, 1] }); vips(st, t); st.dof = { focus: dist(r), cinf: 5 }; },
  bolso(st, lt, Dd, t) { shopBase(st, t); st.cam = cam([[7.4, 1.15, 1.75], [6.0, 0.95, -0.3], 36], [[7.25, 1.12, 1.55], [6.0, 0.95, -0.3], 33], lt / Dd, { dur: Dd, h: 0.004 });
    const pega = lt > 0.5 && lt < 1.3; A(st, 'kaique3b', 6.0, -0.3, { expr: lt < 1.3 ? 'nervous' : 'sly', R: pega ? 'holdUp' : lt >= 1.3 ? { sa: 15, ea: -40 } : 'hang', propR: pega ? 'spray' : null, L: 'hang', look: lt < 1.6 ? -1 : 1 }, { f: [0.6, 1] });
    st.dof = { focus: 2.4, cinf: 5 }; },
  // ===== 4. A OFERTA =====
  oferta(st, lt, Dd, t, sh) { st.set = 'valdo'; st.light = LUZ.valdo; telasValdo(t); VA.cadeira.rotation.y = PI; const v7 = lo(sh, 'v07'), h3 = lo(sh, 'h03'), v8 = lo(sh, 'v08');
    const r = seq(lt, Dd, [[0, C([[3.9, 2.7, 4.3], [0, 1.2, 1.6], 46], [[3.4, 2.4, 4.0], [0, 1.2, 1.6], 42], { h: 0.008 })], [v7 - 0.2, C([[0.8, 1.6, 4.05], [0.0, 1.5, 0.9], 34], [[0.75, 1.6, 3.85], [0.0, 1.5, 0.9], 31], { h: 0.005 })],
      [v7 + 5.9, C([[0.35, 1.55, 2.25], [0, 1.52, 0.9], 30], [[0.33, 1.55, 2.1], [0, 1.52, 0.9], 27], { h: 0.004 })], [h3 - 0.15, C([[-0.62, 1.55, 0.05], [0.15, 1.45, 2.75], 32], [[-0.6, 1.55, 0.15], [0.15, 1.45, 2.75], 29], { h: 0.004 })],
      [v8 - 0.1, C([[0.45, 1.55, 2.5], [0, 1.52, 0.9], 32], [[0.38, 1.55, 2.05], [0, 1.52, 0.9], 28], { h: 0.004 })]]);
    st.cam = r; const quer = lt > v8 + 5.2; A(st, 'valdo3', 0, 0.9, { pose: 'sit', expr: quer ? 'sly' : r.seg === 3 ? 'smile' : 'smugsmile', R: lt > v7 && lt < v7 + 5.5 ? 'point' : lt > v8 + 2 && lt < v8 + 5 ? 'up' : 'hang', L: 'hang' }, { y: 0.62, ground: 0, f: [0, 1] });
    A(st, 'helena3', 0.15, 2.75, { pose: 'sit', expr: r.seg === 3 ? 'sad' : 'stern', L: 'cross', R: 'cross' }, { y: 0.55, ground: 0, f: [0, -1] });
    st.lights.push({ p: [0, 3, 0], c: '#b04aff', i: 3, d: 10 }, { p: [1.9, 1.7, 1.6], c: '#ffffff', i: 2.6, d: 6 }, { p: [0, 1.9, -3.2], c: '#7a9aff', i: 1.4, d: 6 }, { p: [-1.2, 2.4, 3.6], c: '#ffe8d0', i: 1.8, d: 6 });
    st.dof = r.seg === 0 ? { focus: 4.6, cinf: 1.5 } : { focus: dist(r), cinf: 4 }; st.fade = 1 - ez(lt / 0.5); st.hud.push((g) => local(g, lt - 0.5, 'ESCRITÓRIO DO VALDO', '01h40', 2.4)); },
  helena2(st, lt, Dd, t, sh) { st.set = 'valdo'; st.light = LUZ.valdo; telasValdo(t); VA.cadeira.rotation.y = PI; const h5 = lo(sh, 'h05'), fim = le(sh, 'h05');
    const r = seq(lt, Dd, [[0, C([[-0.75, 1.45, 0.35], [0.15, 1.55, 2.75], 38], [[-0.72, 1.5, 0.45], [0.15, 1.7, 2.75], 35], { h: 0.004 })], [h5 - 0.2, C([[-0.3, 1.52, 1.3], [0.15, 1.48, 2.75], 30], [[-0.28, 1.52, 1.4], [0.15, 1.48, 2.75], 27], { h: 0.003 })],
      [fim + 0.3, C([[0.32, 1.55, 2.1], [0, 1.52, 0.9], 30], [[0.28, 1.55, 1.85], [0, 1.52, 0.9], 26], { h: 0.003 })]]);
    st.cam = r; const em = lt > 0.3; if (r.seg < 2) A(st, 'helena3', 0.15, 2.75, em ? { expr: r.seg === 1 ? 'holdtears' : 'stern', L: 'hang', R: 'hang' } : { pose: 'sit', expr: 'stern', L: 'cross', R: 'cross' }, { y: em ? 0 : 0.55, ground: 0, f: [0, -1], tears: r.seg === 1 ? 0.2 : 0 });
    A(st, 'valdo3', 0, 0.9, { pose: 'sit', expr: r.seg === 2 ? (lt > fim + 1.2 ? 'stern' : 'smugsmile') : 'smile', R: 'hang', L: 'hang', look: r.seg === 2 ? 1 : 0 }, { y: 0.62, ground: 0, f: [0, 1] });
    st.lights.push({ p: [0, 3, 0], c: '#b04aff', i: 3, d: 10 }, { p: [1.9, 1.7, 1.6], c: '#ffffff', i: 2.6, d: 6 }, { p: [0, 1.9, -3.2], c: '#7a9aff', i: 1.4, d: 6 }, { p: [-1.2, 2.4, 3.6], c: '#ffe8d0', i: 1.8, d: 6 }); st.dof = { focus: dist(r), cinf: 4 }; },
  farmacia(st, lt, Dd, t) { shopBase(st, t, { luz: LUZ.farmacia }); const r = seq(lt, Dd, [[0, C([[-20.0, 1.4, -10.3], [-19.0, 1.15, -8.2], 42], [[-19.9, 1.36, -10.1], [-19.0, 1.15, -8.2], 39], { h: 0.005 })],
      [2.4, C([[-16.9, 1.75, -6.0], [-18.6, 1.3, -7.4], 42], [[-17.0, 1.72, -6.1], [-18.6, 1.3, -7.4], 39], { h: 0.005 })]]);
    st.cam = r; A(st, 'kaique3b', r.seg ? -18.1 : -18.25, r.seg ? -7.2 : -8.85, { expr: r.seg ? 'nervous' : 'worried', R: r.seg ? 'holdUp' : 'point', propR: r.seg ? 'celular' : null, L: 'hang' }, { f: r.seg ? [-1, 0] : [-1, 0.25], la: r.seg ? null : [-19.9, -7.6] });
    A(st, 'atendente', -19.9, r.seg ? -7.0 : -7.6, { expr: lt > 3.0 ? 'smile' : 'bored', R: lt < 1.8 ? 'holdUp' : 'hang', propR: lt < 1.8 ? 'remedio' : null, L: 'hang' }, { f: r.seg ? [1, 0] : [0.5, -1], la: r.seg ? null : [-18.25, -8.85] });
    st.lights.push({ p: [-19, 3.4, -7], c: '#ffffff', i: 2.2, d: 7 }); st.dof = { focus: dist(r), cinf: 4 }; if (r.seg) st.hud.push((g) => telaPix(g, lt - 2.4)); },
  remedio(st, lt, Dd, t, sh) { shopBase(st, t, { luz: LUZ.atrioNoite }); const z3 = lo(sh, 'z03'), k4 = lo(sh, 'k04'), z4 = lo(sh, 'z04'), z5 = lo(sh, 'z05');
    const ZF = [-19.67, -17.38], KF = [-18.85, -16.95];
    const r = seq(lt, Dd, [[0, C([[-19.2, 1.45, -14.6], [-19.3, 1.15, -17.2], 40], [[-19.22, 1.43, -14.9], [-19.3, 1.15, -17.2], 37], { h: 0.005 })], [z3 - 0.1, C([[-19.5, 1.38, -16.0], [-19.67, 1.33, -17.38], 30], [[-19.52, 1.37, -16.1], [-19.67, 1.33, -17.38], 28], { h: 0.004 })],
      [k4 - 0.1, C([[-19.5, 1.2, -16.2], [-18.85, 1.15, -16.95], 30], [[-19.48, 1.2, -16.25], [-18.85, 1.15, -16.95], 28], { h: 0.004 })], [z4 - 0.6, C([[-19.55, 1.36, -16.15], [-19.67, 1.33, -17.38], 28], [[-19.57, 1.35, -16.3], [-19.67, 1.33, -17.38], 24], { h: 0.003 })],
      [z5 - 0.2, C([[-19.15, 1.45, -15.2], [-19.25, 1.2, -17.2], 36], [[-19.17, 1.44, -15.35], [-19.25, 1.2, -17.2], 34], { h: 0.004 })]]);
    st.cam = r; const tem = lt > 1.1; const pilula = lt > z4 - 0.7 && lt < z4 + 0.2;
    A(st, 'zefa3', ZF[0], ZF[1], { pose: 'sit', expr: r.seg === 4 ? 'wink' : r.seg === 3 ? 'cry' : r.seg === 1 ? 'shock' : 'sleepy', R: pilula ? 'mouth' : r.seg === 4 ? 'mouth' : tem ? 'holdUp' : 'hang', propR: tem && !pilula && r.seg !== 4 ? 'remedio' : null, L: 'hang', look: 1 }, { y: 0.42, ground: 0, f: [0, 1], tears: r.seg >= 3 ? 0.55 : r.seg >= 1 ? 0.2 : 0 });
    A(st, 'kaique3b', KF[0], KF[1], { expr: r.seg === 2 ? 'sadsmile' : r.seg === 4 ? 'smile' : 'nervous', R: tem ? 'hang' : 'holdUp', propR: tem ? null : 'remedio', L: 'hang', look: -1 }, { f: [-1, 0.3] });
    st.lights.push({ p: [-19.5, 2.6, -16.4], c: '#ffd8a0', i: 2.2, d: 5 }); st.dof = { focus: dist(r), cinf: 5 }; if (lt < 3) st.hud.push((g) => local(g, lt - 0.2, 'PRAÇA DE ALIMENTAÇÃO', '03h00', 2.2)); },
  mangueira(st, lt, Dd, t, sh) { shopBase(st, t); const m3 = lo(sh, 'm03');
    const r = seq(lt, Dd, [[0, C([[-19.8, 2.3, 2.4], [-25.4, 2.2, -0.4], 44], [[-20.4, 2.25, 2.2], [-25.4, 2.2, -0.4], 41], { h: 0.006 })], [m3 - 0.15, C([[-22.4, 1.6, 1.5], [-24.6, 1.85, -0.4], 44], [[-22.6, 1.6, 1.4], [-24.6, 1.85, -0.4], 41], { h: 0.004 })]]);
    st.cam = r; A(st, 'mari3', -24.35, -0.1, { expr: r.seg ? (lt > m3 + 1.4 ? 'angry' : 'bored') : 'think', R: lt > 0.5 ? { sa: 150, ea: 10 } : 'hang', L: 'hip', look: r.seg ? 0 : -1 }, { f: r.seg ? [0.6, 1] : [-1, 0.4] });
    st.lights.push({ p: [-21.5, 3.6, -0.5], c: '#fff4dc', i: 2.2, d: 8 }); st.dof = { focus: dist(r), cinf: 4 }; },
  filha(st, lt, Dd, t, sh) { shopBase(st, t, { luz: LUZ.atrioNoite }); const t2 = lo(sh, 't02'), b2 = lo(sh, 'br02'), b3 = lo(sh, 'br03');
    const r = seq(lt, Dd, [[0, C([[4.9, 1.8, 2.0], [2.8, 1.6, 7.4], 40], [[4.6, 1.75, 2.6], [2.8, 1.6, 7.4], 37], { h: 0.008 })], [t2 - 0.2, C([[3.15, 1.52, 8.0], [3.1, 1.5, 6.7], 38], [[3.14, 1.52, 7.95], [3.1, 1.5, 6.7], 35], { h: 0.005 })],
      [b2 - 0.1, C([[2.75, 1.62, 7.95], [2.6, 1.58, 6.7], 30], [[2.74, 1.62, 7.9], [2.6, 1.58, 6.7], 27], { h: 0.004 })], [b3 - 0.3, C([[3.15, 1.52, 8.0], [3.1, 1.5, 6.7], 36], [[3.14, 1.52, 7.92], [3.1, 1.5, 6.7], 33], { h: 0.005 })]]);
    st.cam = r; const tel = lt > 0.5 && lt < b3 + 0.6; const tx = lerp(6.5, 3.6, ez((lt - 0.3) / 1.4));
    A(st, 'brutus', 2.6, 6.7, { expr: r.seg === 2 ? 'sadsmile' : r.seg === 3 ? 'stern' : 'neutral', R: tel ? 'holdUp' : 'hang', propR: tel ? 'celular' : null, L: 'hang', look: r.seg === 3 ? 1 : 0 }, { f: [0, 1], s: 1.08 });
    const w = lt < 1.7 ? walk(t * 1.6, {}) : {}; A(st, 'toninho3', tx, 6.75, { expr: r.seg === 3 ? 'sad' : 'gentle', L: 'hang', R: 'hang', ...w, look: -1 }, { f: lt < 1.7 ? [-1, 0] : [0, 1], y: w.walk !== undefined ? bob(w.walk, 0.03) : 0 });
    if (tel) st.lights.push({ p: [2.4, 1.7, 7.0], c: '#ffd8f0', i: 1.2, d: 1.4 }); st.lights.push({ p: [2, 4.8, 10.5], c: '#fff4dc', i: 2, d: 10 });
    st.dof = r.seg === 0 ? { focus: 5, cinf: 2 } : { focus: dist(r), cinf: 4 }; if (lt > t2 - 0.2 && lt < b3 + 0.4) st.hud.push((g) => telaFilha(g, lt - t2 + 0.2)); },
  dormem(st, lt, Dd, t) { shopBase(st, t, { luz: LUZ.atrioNoite }); st.cam = seq(lt, Dd, [[0, C([[-16.0, 2.6, -14.2], [-19.8, 0.8, -17.4], 46], [[-16.0, 2.5, -14.4], [-12.6, 0.8, -17.4], 46], { h: 0.004 })], [Dd * 0.55, C([[-13.4, 1.55, -14.7], [-12.3, 0.95, -17.3], 42], [[-13.5, 1.5, -14.9], [-12.3, 0.95, -17.3], 40], { h: 0.003 })]]); dorme(st, t);
    st.dof = { focus: 6, cinf: 1.5 }; st.fade = ez(1 - lt / 0.6) * 0.8; },
  // ===== 5. A CURA DO VALDO =====
  mao(st, lt, Dd, t) { shopBase(st, t, { luz: LUZ.atrioNoite });
    const r = seq(lt, Dd, [[0, C([[-13.5, 1.5, -14.9], [-12.3, 0.95, -17.3], 40], [[-13.0, 1.55, -15.0], [-11.6, 0.8, -17.4], 38], { h: 0.004 })], [1.4, C([[-10.0, 0.95, -15.7], [-11.0, 0.5, -17.45], 40], [[-10.1, 0.92, -15.8], [-11.0, 0.55, -17.45], 38], { h: 0.003 })],
      [3.6, C([[-11.75, 1.42, -15.55], [-12.78, 1.3, -16.93], 34], [[-11.8, 1.41, -15.6], [-12.78, 1.3, -16.93], 31], { h: 0.002 })]]);
    st.cam = r; const sly = lt > 4.3 && lt < 5.6; dorme(st, t, { toninho3: sly ? { expr: lt < 4.9 ? 'sly' : 'smirk', sono: false } : {} });
    // a mão: desce, pega a alça, sobe com o isopor
    const g0 = 2.3, g1 = 2.55; const yH = lt < g0 ? lerp(2.4, 0.5, ez((lt - 1.4) / (g0 - 1.4))) : lt < g1 ? 0.5 : lerp(0.5, 2.8, ezi((lt - g1) / 1.0));
    if (lt > 1.4 && lt < 3.8) { MAO.visible = true; MAO.position.set(-10.95, yH + 0.15, -17.55); MAO.rotation.set(0.25, 0.3, -0.12); }
    ISO.visible = true; if (lt > g1) ISO.position.set(-10.95, yH - 0.38, -17.55); if (lt > 3.6) ISO.visible = false;
    st.lights.push({ p: [-11, 2.2, -16.4], c: '#8a9aff', i: 0.8, d: 4 }); st.dof = { focus: dist(r), cinf: r.seg === 0 ? 1.5 : 5 }; },
  live(st, lt, Dd, t, sh) { shopBase(st, t, { luz: LUZ.live, live: true, tampa: ez((lt - (lo(sh, 'v10') - 1.4)) / 0.4) }); const v9 = lo(sh, 'v09'), v10 = lo(sh, 'v10');
    const r = seq(lt, Dd, [[0, C([[7.4, 2.7, 1.2], [13.4, 1.3, -4.4], 42], [[8.2, 2.5, 0.4], [13.4, 1.3, -4.4], 40], { h: 0.008 })], [2.6, C([[10.95, 1.55, -2.6], [13.4, 1.35, -4.4], 34], [[11.1, 1.55, -2.75], [13.4, 1.37, -4.4], 31], { h: 0.02, rollAmp: 1.2 })],
      [v10 - 1.6, C([[12.0, 1.5, -3.0], [13.5, 1.3, -4.3], 36], [[12.1, 1.48, -3.1], [13.5, 1.3, -4.3], 33], { h: 0.004 })], [v10 - 0.2, C([[11.0, 1.55, -2.65], [13.4, 1.4, -4.4], 32], [[11.3, 1.55, -2.95], [13.4, 1.43, -4.4], 26], { h: 0.02, rollAmp: 1.2 })]]);
    st.cam = r; const tubo = lt > v10 - 0.9; A(st, 'valdo3', 13.85, -4.2, { expr: r.seg === 3 ? 'smugsmile' : lt > v9 + 3 ? 'beam' : 'smile', R: tubo ? 'holdUp' : lt > v9 && lt < v9 + 6 ? 'up' : 'hang', propR: tubo ? 'tuboAnil' : null, L: lt > v9 ? 'point' : 'hang' }, { f: [-1, 1] });
    A(st, 'jonas', 10.7, -2.3, { expr: 'neutral', R: 'holdUp', propR: 'selfie', L: 'hang' }, { f: [1, -1] }); A(st, 'brutus', 16.2, -3.6, { expr: 'stern', L: 'cross', R: 'cross' }, { f: [-1, 0], s: 1.08 });
    vips(st, t, { expr: 'beam' }); quarentena(st, t); fxSmoke(st, t, X.fumaca[0], X.fumaca[2], 14, 1.6, '#d8c8ff', 0.14, 0.2, 0.25);
    st.lights.push({ p: [15.2, 1.9, -7.6], c: '#f6eeff', i: 2.6, d: 6 }, { p: [11.6, 2.4, -8.2], c: '#b04aff', i: 2.2, d: 7 });
    if (r.seg === 1 || r.seg === 3) st.hud.push((g) => liveV(g, t, { n: 1 + Math.floor(lt * 1.3) })); else st.dof = { focus: dist(r), cinf: r.seg === 0 ? 1.4 : 5 };
    if (r.seg === 0) st.hud.push((g) => local(g, lt - 0.3, 'ÁTRIO · VALDO SUMMIT', '04h00 · ao vivo', 2.2)); },
  spray(st, lt, Dd, t) { const dk = lt < 0.4 ? 0 : lt < 5.6 ? 0.4 * ez((lt - 0.4) / 0.5) : 0.4 * (1 - ez((lt - 5.6) / 0.25)); shopBase(st, t, { luz: LUZ.live, live: true, tampa: 1, portaQ: dk, isoPed: true });
    const r = seq(lt, Dd, [[0, C([[12.6, 1.8, -12.6], [16.4, 1.4, -9.6], 42], [[12.9, 1.75, -12.3], [16.4, 1.4, -9.6], 40], { h: 0.01 })], [1.2, C([[15.85, 1.65, -9.3], [17.4, 1.55, -10.5], 46], [[15.9, 1.62, -9.4], [17.4, 1.55, -10.5], 44], { h: 0.025, rollAmp: 1.5 })],
      [2.9, C([[14.2, 1.6, -10.6], [15.9, 1.5, -9.1], 44], [[14.15, 1.58, -10.5], [15.9, 1.45, -9.1], 42], { h: 0.06, rollAmp: 5 })], [4.0, C([[14.45, 1.9, -6.25], [15.4, 1.85, -7.8], 34], [[14.55, 1.88, -6.4], [15.4, 1.85, -7.8], 30], { h: 0.004 })],
      [5.3, C([[12.6, 1.8, -12.6], [16.4, 1.4, -9.6], 42], [[12.8, 1.8, -12.4], [16.4, 1.4, -9.6], 40], { h: 0.03, rollAmp: 2 })]]);
    st.cam = r; const borrifa = lt > 1.3 && lt < 2.4; const ataca = lt > 2.6; const ZQ = { x: 17.65, z: -10.5 };
    let zx = ZQ.x, zz = ZQ.z; if (ataca && lt < 5.4) { const k = ez((lt - 2.6) / 0.5); zx = lerp(ZQ.x, 16.35, k); zz = lerp(ZQ.z, -9.5, k); } else if (lt >= 5.4) { const k = ez((lt - 5.0) / 0.4); zx = lerp(16.35, ZQ.x, k); zz = lerp(-9.5, ZQ.z, k); }
    zomb(st, 320, zx, zz, { expr: ataca ? 'zumbiAtento' : lt > 2.3 ? 'zumbiQuieto' : 'zumbi', L: { sa: ataca ? 110 : 150, ea: 20 }, R: { sa: ataca ? 100 : 150, ea: 20 } }, { c: 'z_roupao', f: [-1, 0.3], flip: false, shared: false, mute: true });
    if (lt > 2.25 && lt < 2.9) fxExcl(st, [ZQ.x, 2.5, ZQ.z], (lt - 2.25) * 1.5, 0.5);
    quarentena(st, t, { sem: 0 }); const mord = lt > 3.1;
    A(st, 'jonas', 15.8, -9.2, { expr: mord ? 'scream' : 'neutral', R: mord ? 'up' : 'holdUp', propR: mord ? null : 'selfie', L: mord ? 'cross' : 'hang' }, { f: [1, -0.4], roll: mord && lt < 4.6 ? -8 : 0, y: lt > 4.6 ? -0.35 : 0 });
    A(st, 'valdo3', 16.25, -10.3, { expr: ataca ? 'scream' : 'smugsmile', R: borrifa ? 'holdUp' : ataca ? 'up' : 'hold', propR: borrifa || !ataca ? 'spray' : null, L: 'holdUp', propL: 'tuboAnil' }, { f: [1, 0], x: ataca ? 15.6 : 16.25 });
    A(st, 'brutus', lt > 5.0 ? 16.6 : 14.9, lt > 5.0 ? -10.9 : -11.4, { expr: lt > 4.5 ? 'angry' : 'stern', R: lt > 5.3 ? 'point' : 'hang', L: 'hang' }, { f: [1, 0.2], s: 1.08 });
    if (borrifa) for (let i = 0; i < 16; i++) { const u = ((lt - 1.3) * 2 + i / 16) % 1; st.fx.push({ p: [16.5 + u * 1.0, 1.75 + Math.sin(i * 2.3) * 0.15, -10.35 + Math.cos(i * 1.7) * 0.15], s: 0.06 + u * 0.08, cel: 0, col: i % 3 ? '#3a2ad8' : '#9a8aff', a: 0.9 * (1 - u) }); }
    if (mord) { fxSplat(st, [15.85, 1.65, -9.1], (lt - 3.15) * 1.4, 18, '#c0141e', 0.12, 2.4); fxSplat(st, [15.6, 1.75, -8.5], (lt - 3.25) * 1.6, 10, '#8a0a14', 0.1, 1.6); fxDrip(st, t, [15.35, 1.55, -7.75], 0.9, '#8a0a14', 0.05, 1.2); }
    st.lights.push({ p: [15.2, 1.9, -7.6], c: lt > 3.35 ? '#ffd0d8' : '#f6eeff', i: 2.4, d: 6 }, { p: [21.5, 3.4, -9.5], c: '#9fd0ff', i: 1.8, d: 8 });
    if (r.seg === 1) st.hud.push((g) => liveV(g, t, { n: 8 })); if (r.seg === 2) { st.flash = lt > 3.1 && lt < 3.3 ? 0.3 : 0; st.flashCol = '#ff2a2a'; }
    st.dof = r.seg === 3 ? { focus: dist(r), cinf: 5 } : r.seg === 1 ? { focus: 1.6, cinf: 3 } : { focus: dist(r), cinf: 2.5 }; },
  corta(st, lt, Dd, t, sh) { shopBase(st, t, { luz: LUZ.live, live: true, tampa: 1 }); const v1 = lo(sh, 'v11');
    st.cam = cam([[15.5, 0.35, -8.9], [14.85, 1.75, -7.7], 50], [[15.5, 0.38, -8.85], [14.85, 1.7, -7.7], 44], lt / Dd, { dur: Dd, h: 0.05, roll: 18, rollAmp: 4 });
    A(st, 'valdo3', 14.85, -7.7, { expr: 'scream', R: 'point', L: 'holdUp', propL: 'tuboAnil' }, { f: [1, -1] }); quarentena(st, t);
    st.lights.push({ p: [15.2, 1.9, -7.6], c: '#ffd0d8', i: 2.4, d: 6 }); st.dof = { focus: 1.6, cinf: 3 };
    const off = lt - le(sh, 'v11') + 0.1; st.hud.push((g) => { if (off < 0) liveV(g, t, { list: CHAT_P, n: 3 + Math.floor(lt * 4), viewers: 5.3e6 }); else encerrada(g, off / 1.2); }); },
  falsa(st, lt, Dd, t, sh) { shopBase(st, t, { luz: LUZ.live, live: true, tampa: 1 });
    const r = seq(lt, Dd, [[0, C([[12.6, 1.6, -1.6], [8.0, 1.4, -5.8], 44], [[12.5, 1.6, -1.7], [8.8, 1.4, -5.4], 42], { h: 0.012 })], [1.6, C([[13.45, 1.48, -5.25], [14.6, 1.35, -6.4], 34], [[13.55, 1.47, -5.35], [14.6, 1.35, -6.4], 30], { h: 0.003 })],
      [2.5, C([[13.9, 1.5, -5.85], [12.3, 1.48, -5.2], 32], [[13.85, 1.5, -5.83], [12.3, 1.48, -5.2], 29], { h: 0.004 })]]);
    st.cam = r; const k = ez(lt / 1.5); const P = {}; for (const c of Object.keys(G2)) { const [x, z] = G2[c]; P[c] = [x - (1 - k) * 4.5, z - (1 - k) * 2.5]; }
    const corre = lt < 1.5; const ov = {}; for (const c of Object.keys(P)) ov[c] = corre ? { ...run(t * 2.4 + hs(c.length)), expr: 'scared', ex: { y: bob(t * 2.4 + hs(c.length), 0.05) } } : {};
    ov.helena3 = { ...ov.helena3, expr: r.seg === 2 ? 'shock' : 'scared', L: r.seg === 2 ? 'point' : ov.helena3?.L ?? 'hang' }; grupo(st, t, P, ov, [1, -0.3], [14.6, -6.4]);
    A(st, 'valdo3', 14.6, -6.4, { expr: 'shock', L: 'holdUp', propL: 'tuboAnil', R: 'hang' }, { f: [-1, 0.6] }); A(st, 'jonas', 14.4, -7.6, { pose: 'sit', expr: 'cry', L: 'cross', R: 'cross' }, { f: [-1, 0.3], y: 0, ground: 0 });
    quarentena(st, t); st.lights.push({ p: [15.2, 1.9, -7.6], c: '#ffd0d8', i: 2.0, d: 6 }); st.dof = { focus: dist(r), cinf: r.seg === 0 ? 1.5 : 5 }; },
  olham(st, lt, Dd, t) { shopBase(st, t, { luz: LUZ.live, live: true, tampa: 1 });
    const r = seq(lt, Dd, [[0, C([[13.7, 1.75, -2.7], [10.8, 1.5, -4.6], 42], [[13.5, 1.72, -2.9], [10.8, 1.5, -4.6], 38], { h: 0.006 })], [1.4, C([[12.25, 1.48, -3.75], [11.0, 1.42, -4.2], 34], [[12.2, 1.48, -3.8], [11.0, 1.42, -4.2], 31], { h: 0.004 })]]);
    st.cam = r; const sobe = ez((lt - 2.0) / 0.4);
    grupo(st, t, G2, { toninho3: { expr: lt > 2.3 ? 'sly' : 'nervous', R: sobe > 0.1 ? 'holdUp' : 'hang', propR: sobe > 0.1 ? 'bolsa' : null, L: 'hang', propL: null, look: 1 }, helena3: { expr: 'shock' }, zefa3: { expr: 'think' }, mari3: { expr: 'shock' }, kaique3b: { expr: 'shock' }, baltazar3: { expr: 'shock' } }, [1, 0], G2.toninho3);
    A(st, 'valdo3', 14.6, -6.4, { expr: 'shock', L: 'holdUp', propL: 'tuboAnil', R: 'hang' }, { f: [-1, 0.6], la: G2.toninho3 }); quarentena(st, t); st.dof = { focus: dist(r), cinf: 4 }; },
  flash(st, lt, Dd, t) { st.set = 'posto'; st.light = LUZ.flash; PO.portao(1); st.lights.push({ p: [-8, 3.6, 37], c: '#fff4e0', i: 3, d: 14 }, { p: [-8, 2.4, 33], c: '#fff4e0', i: 2, d: 8 }); const [mx, mz] = PO.mesas[0];
    const r = seq(lt, Dd, [[0, C([[mx + 3.2, 1.5, mz - 0.3], [mx + 0.2, 1.0, mz - 0.2], 40], [[mx + 2.9, 1.45, mz - 0.3], [mx + 0.2, 1.0, mz - 0.2], 36], { h: 0.004 })], [1.8, C([[-7.4, 1.6, 37.0], [-8.2, 1.4, 39.0], 34], [[-7.5, 1.6, 37.2], [-8.2, 1.4, 39.0], 30], { h: 0.004 })],
      [4.2, C([[-6.3, 1.75, 30.6], [-7.3, 1.1, 32.6], 40], [[-6.4, 1.7, 30.8], [-7.3, 1.1, 32.6], 36], { h: 0.003 })], [5.8, C([[-5.7, 1.8, 30.8], [-6.7, 1.15, 32.7], 40], [[-5.8, 1.75, 31.0], [-6.7, 1.15, 32.7], 36], { h: 0.003 })]]);
    st.cam = r; const hs2 = A(st, 'helena3', mx, mz + 0.75, { pose: 'sit', expr: 'sleepy', L: 'hang', R: 'hang', headTilt: 22 }, { y: 0.3, ground: 0, roll: -8 }); hs2.sono = true;
    if (r.seg === 0) A(st, 'toninho3', mx - 0.6, mz - 1.3, { expr: 'nervous', R: lt > 0.8 ? 'holdUp' : 'point', propR: lt > 0.8 ? 'tuboVazio' : null, L: 'hang' }, { f: [1, 0.4], la: [mx, mz + 0.75] });
    if (r.seg === 1) { A(st, 'toninho3', -8.2, 39.0, { expr: 'determined', L: 'holdUp', propL: 'anil', R: 'holdUp', propR: lt > 3.0 ? 'tuboAnil' : 'tuboVazio' }, {}); fxDrip(st, t, [-8.32, 1.75, 38.9], 2.2, lt < 2.6 ? '#2a1fb8' : '#cfe8ff', 0.035, 0.25); }
    if (r.seg === 2) A(st, 'toninho3', -7.5, 33.2, { expr: 'determined', R: lt < 5.1 ? 'holdUp' : 'hang', propR: lt < 5.1 ? 'tuboAnil' : null, L: 'hang' }, {});
    if (r.seg === 3) { A(st, 'toninho3', -6.65, 33.3, { expr: lt > 6.6 ? 'smirk' : 'determined', R: lt < 6.4 ? 'holdUp' : 'hang', propR: lt < 6.4 ? 'tubo' : null, L: 'hang' }, {}); fxSplat(st, [-6.75, 1.25, 32.5], (lt - 6.0) * 1.5, 8, '#e8f6ff', 0.05, 0.8); }
    st.dof = { focus: dist(r), cinf: 4 }; st.flash = lt < 0.3 ? 1 - lt / 0.3 : lt > Dd - 0.3 ? (lt - Dd + 0.3) / 0.3 : 0; st.flashCol = '#fff4dc'; st.hud.push((g) => filme(g, lt, Dd)); },
  farinha(st, lt, Dd, t, sh) { shopBase(st, t, { luz: LUZ.live, live: true, tampa: 1 }); const z6 = lo(sh, 'z06'), h7 = lo(sh, 'h07'), t4 = lo(sh, 't04');
    const r = seq(lt, Dd, [[0, C([[10.4, 1.5, -1.9], [10.6, 1.45, -3.9], 36], [[10.42, 1.5, -2.0], [10.6, 1.45, -3.9], 33], { h: 0.005 })], [z6 - 0.1, C([[11.2, 1.5, -2.85], [10.2, 1.45, -3.5], 32], [[11.15, 1.5, -2.9], [10.2, 1.45, -3.5], 29], { h: 0.004 })],
      [h7 - 0.1, C([[11.5, 1.52, -4.4], [12.3, 1.47, -5.2], 34], [[11.55, 1.52, -4.45], [12.3, 1.47, -5.2], 30], { h: 0.006, rollAmp: 1 })], [t4 - 0.1, C([[12.0, 1.5, -4.75], [11.0, 1.45, -4.2], 34], [[11.95, 1.5, -4.7], [11.0, 1.45, -4.2], 30], { h: 0.004 })]]);
    st.cam = r; grupo(st, t, G2, { toninho3: { expr: r.seg === 3 ? (lt > t4 + 2 ? 'smugsmile' : 'smile') : r.seg === 0 ? 'sly' : 'smile', R: 'hold', propR: 'bolsa', L: 'hang', propL: null, look: r.seg === 0 ? -1 : 1 },
      zefa3: { expr: r.seg === 1 ? 'smugsmile' : 'smile', look: 1 }, helena3: { expr: r.seg === 2 ? 'angry' : r.seg === 3 ? 'shock' : 'stern', L: r.seg === 2 ? 'point' : 'cross', R: 'cross', ex: { f: [-1.3, 1.0], la: G2.toninho3 } },
      mari3: { expr: 'smirk' }, kaique3b: { expr: 'laugh' }, baltazar3: { expr: 'smugsmile' } }, [1, -0.5], [14.6, -6.4]);
    A(st, 'valdo3', 14.6, -6.4, { expr: 'angry', L: 'holdUp', propL: 'tuboAnil', R: 'hang' }, { f: [-1, 0.6] }); quarentena(st, t); st.dof = { focus: dist(r), cinf: 5 }; },
  dez(st, lt, Dd, t, sh) { shopBase(st, t, { luz: LUZ.live, live: true, tampa: 1 }); const j1 = lo(sh, 'j01'), h8 = lo(sh, 'h08'), fim = le(sh, 'h08');
    const r = seq(lt, Dd, [[0, C([[13.0, 1.05, -6.8], [14.4, 0.8, -7.6], 40], [[13.1, 1.03, -6.85], [14.4, 0.8, -7.6], 36], { h: 0.004 })], [le(sh, 'j01') + 0.2, C([[13.4, 1.5, -5.9], [12.3, 1.47, -5.2], 32], [[13.35, 1.5, -5.85], [12.3, 1.47, -5.2], 28], { h: 0.003 })],
      [fim + 0.3, C([[10.4, 1.2, -5.3], [9.6, 1.15, -4.6], 32], [[10.35, 1.2, -5.25], [9.6, 1.15, -4.6], 29], { h: 0.003 })]]);
    st.cam = r; const tr = Math.sin(t * 38) * 0.012; A(st, 'jonas', 14.4 + tr, -7.6, { pose: 'sit', expr: lt > j1 && lt < j1 + 4.4 ? 'scared' : 'cry', L: 'cross', R: 'cross', look: -1 }, { f: [-1, 0.5], y: 0, ground: 0, tears: 0.6 });
    grupo(st, t, G2, { helena3: { expr: lt > h8 - 0.3 ? 'cry' : 'holdtears', L: 'hang', R: 'hang', ex: { f: [2.1, -2.4], la: [14.4, -7.6], tears: lt > h8 ? 0.6 : 0.3 } }, kaique3b: { expr: r.seg === 2 ? 'cry' : 'sad', look: r.seg === 2 ? -1 : 1, ex: { tears: r.seg === 2 ? 0.5 : 0 } },
      toninho3: { expr: 'sad', R: 'hang', propR: null, L: 'hang', propL: null }, zefa3: { expr: 'sad' }, mari3: { expr: 'sad' }, baltazar3: { expr: 'sad' } }, [1, -0.5], [14.4, -7.6]);
    A(st, 'valdo3', 14.9, -5.6, { expr: 'stern', L: 'holdUp', propL: 'tuboAnil', R: 'hang' }, { f: [-1, 0.2] }); quarentena(st, t); st.dof = { focus: dist(r), cinf: 5 };
    const k = (lt - fim - 0.4) / Math.max(1, Dd - fim - 0.4); st.hud.push((g) => { if (k > 0) { g.fillStyle = `rgba(0,0,0,${0.45 * cl(k * 4) * cl((1 - k) * 5)})`; g.fillRect(0, 0, 1280, 720); } regra(g, k, 1, 'DEZ MINUTOS DEPOIS DA MORDIDA,', 'A PESSOA VIRA.'); }); },
  // ===== 6. O SOM =====
  palco(st, lt, Dd, t, sh) { shopBase(st, t, { luz: LUZ.live, live: true, tampa: 1 });
    const r = seq(lt, Dd, [[0, C([[14.0, 1.5, -5.4], [14.65, 1.48, -6.4], 30], [[14.05, 1.5, -5.5], [14.65, 1.48, -6.4], 26], { h: 0.003 })], [1.8, C([[-2.4, 1.6, -8.2], [-2.1, 2.3, -12.1], 38], [[-2.25, 1.9, -9.6], [-2.1, 2.35, -12.1], 34], { h: 0.006 })]]);
    st.cam = r; if (r.seg === 0) A(st, 'valdo3', 14.65, -6.4, { expr: lt < 0.7 ? 'shock' : lt < 1.2 ? 'neutral' : 'stern', L: 'hang', R: 'hang' }, { f: [-1, 0.6] });
    else { A(st, 'valdo3', -2.1, -12.15, { expr: 'stern', L: 'hang', R: lt > Dd - 1.2 ? 'point' : 'hang' }, { f: [0, 1], y: 0.92, ground: 0.92 }); st.lights.push({ p: [-2.1, 4.2, -9.5], c: '#d6a8ff', i: 3.2, d: 8 }); }
    quarentena(st, t); st.dof = { focus: dist(r), cinf: 4 }; },
  faders(st, lt, Dd, t) { shopBase(st, t, { luz: LUZ.live, fader: ez((lt - 0.3) / 0.55) });
    const r = seq(lt, Dd, [[0, C([[-2.1, 2.45, -10.7], [-2.1, 1.95, -11.45], 32], [[-2.1, 2.4, -10.8], [-2.1, 1.95, -11.45], 30], { h: 0.003 })], [1.0, C([[1.2, 1.6, -8.6], [-0.6, 1.8, -11.7], 40], [[1.0, 1.6, -8.9], [-0.6, 1.8, -11.7], 38], { h: 0.07, rollAmp: 3 })]]);
    st.cam = r; A(st, 'valdo3', -2.1, -12.15, { expr: 'stern', L: 'hang', R: lt < 1.0 ? { sa: 40, ea: -60 } : 'hang' }, { f: [0, 1], y: 0.92, ground: 0.92 });
    if (r.seg === 1) { const b = (lt * 2.2) % 1; for (const [x, y] of [[-0.6, 1.77], [-0.6, 3.49], [-10.4, 1.77], [-10.4, 3.49]]) fxBang(st, [x, y, -11.6], b, 1.8, '#e0b0ff'); st.hud.push((g) => jingle(g, lt - 1.0)); }
    st.lights.push({ p: [-2.1, 4.2, -9.5], c: lt > 1 && (lt * 4.4) % 1 < 0.5 ? '#ff5ad8' : '#b04aff', i: 3.6, d: 10 }); st.dof = { focus: dist(r), cinf: r.seg ? 2 : 4 }; },
  cabecas(st, lt, Dd, t) { shopBase(st, t, { luz: LUZ.shopAlto, horda: true, hk: lt < 2.2 ? 0 : hk(t) });
    const r = seq(lt, Dd, [[0, C([[1.2, 1.6, 92.6], [1.0, 1.6, 104], 40], [[1.2, 1.6, 93.1], [1.0, 1.6, 104], 38], { h: 0.006 })], [2.2, C([[46, 64, 214], [0, 0, 30], 46], [[40, 58, 196], [0, 0, 30], 44], { h: 0.02 })]]);
    st.cam = r; if (r.seg === 0) { const vira = lt > 1.2; for (let i = 0; i < 7; i++) { const x = -3.5 + i * 1.2 + (hs(i) - 0.5) * 0.5, z = 99 + (hs(i + 4) - 0.5) * 3; const p = vira ? { expr: 'zumbiAtento', L: { sa: 120, ea: 20 }, R: { sa: 115, ea: 25 } } : zd(i, t, 0.5, { expr: 'zumbiQuieto' });
        zomb(st, 400 + i, x, z, p, { f: vira ? [0, -1] : [0, 1], flip: false }); if (vira) fxExcl(st, [x, 2.7, z], (lt - 1.2 - i * 0.04) * 1.2, 0.55); } st.lights.push({ p: [1, 4, 95], c: '#c8d4ff', i: 2, d: 14 }); st.dof = { focus: 7, cinf: 2 }; }
    else { st.dof = { focus: 120, cinf: 0.5 }; const k = (lt - 2.4) / (Dd - 2.4); st.hud.push((g) => regra(g, k, 2, 'ELES SEGUEM', 'O SOM MAIS ALTO.')); }
    st.hud.push((g) => jingle(g, lt + 3, 0.55, 640)); },
  heli(st, lt, Dd, t, sh) { shopBase(st, t, { luz: LUZ.live, live: true, tampa: 1 }); const vp = lo(sh, 'vip01'), v14 = lo(sh, 'v14');
    const r = seq(lt, Dd, [[0, C([[0.0, 1.5, -7.4], [0.9, 1.48, -9.2], 32], [[0.05, 1.5, -7.5], [0.9, 1.48, -9.2], 29], { h: 0.004 })], [vp - 0.1, C([[0.8, 1.5, -8.4], [-0.2, 1.48, -7.4], 32], [[0.78, 1.5, -8.35], [-0.2, 1.48, -7.4], 29], { h: 0.008 })],
      [v14 - 0.1, C([[-0.8, 1.5, -6.6], [1.6, 2.0, -8.6], 42], [[-0.9, 1.55, -6.4], [3.6, 3.2, -8.6], 44], { h: 0.01 })]]);
    st.cam = r; const sobe = cl((lt - v14 - 0.1) / (Dd - v14)); const vx = r.seg === 2 ? lerp(0.9, 4.6, sobe) : 0.9, vz = r.seg === 2 ? -8.6 : -9.2;
    const w = r.seg === 2 && sobe > 0 ? run(t * 2.4, {}) : {}; A(st, 'valdo3', vx, vz, { expr: r.seg === 2 ? 'grin' : 'stern', ...w, L: 'hold', propL: 'briefcase', R: r.seg === 2 && sobe === 0 ? { sa: 60, ea: 20 } : w.R ?? 'hang' }, { y: escY(vx) + (w.run !== undefined ? bob(w.run, 0.05) : 0), ground: escY(vx), f: r.seg === 2 ? [1, 0] : [0.5, 1], la: [1.8, -7.6] });
    A(st, 'vip1', r.seg === 2 ? -1.2 : -0.2, r.seg === 2 ? -6.2 : -7.4, { expr: r.seg === 1 ? 'scream' : 'scared', R: 'point', L: 'up' }, { f: [1.1, -1.8] }); A(st, 'brutus', 1.8, -7.6, { expr: 'stern', L: 'hang', R: 'hang' }, { f: [-0.5, -1], s: 1.08 });
    A(st, 'vip3', r.seg === 2 ? -2.0 : -1.4, r.seg === 2 ? -5.6 : -6.6, { expr: 'scared', L: 'cross', R: 'cross' }, { f: [1, -1] }); st.lights.push({ p: [-2.1, 4.2, -9.5], c: (lt * 4.4) % 1 < 0.5 ? '#ff5ad8' : '#b04aff', i: 2.4, d: 10 });
    st.dof = { focus: dist(r), cinf: r.seg === 2 ? 2 : 4 }; },
  brutus2(st, lt, Dd, t) { shopBase(st, t, { luz: LUZ.live, live: true, tampa: 1 });
    const r = seq(lt, Dd, [[0, C([[1.4, 1.62, -7.2], [0.6, 1.58, -8.6], 32], [[1.42, 1.62, -7.3], [0.6, 1.58, -8.6], 29], { h: 0.003 })], [1.5, C([[3.9, 1.2, -4.6], [4.6, 1.15, -3.4], 32], [[3.92, 1.2, -4.55], [4.6, 1.15, -3.4], 29], { h: 0.003 })],
      [2.5, C([[-1.2, 1.8, -6.2], [2.5, 2.6, -8.6], 42], [[-1.3, 1.85, -6.1], [3.0, 2.9, -8.6], 42], { h: 0.008 })]]);
    st.cam = r; const vai = r.seg === 2; const bx = vai ? lerp(0.6, 2.6, (lt - 2.5) / 0.9) : 0.6; const w = vai ? walk(t * 1.6, {}) : {};
    A(st, 'brutus', bx, -8.6, { expr: r.seg === 0 ? (lt > 0.8 ? 'sad' : 'worried') : 'stern', L: 'hang', R: 'hang', ...w }, { f: vai ? [1, 0] : [3.4, 5.2], y: escY(bx), ground: escY(bx), s: 1.08 });
    A(st, 'kaique3b', 4.6, -3.4, { expr: 'sad', L: 'hang', R: 'hang' }, { f: [-3.4, -5.2] }); st.dof = { focus: dist(r), cinf: 4 }; },
  junto(st, lt, Dd, t, sh) { shopBase(st, t, { luz: LUZ.live }); const b2 = lo(sh, 'b02');
    const r = seq(lt, Dd, [[0, C([[3.0, 1.95, -11.6], [4.0, 2.0, -16.6], 42], [[3.0, 1.9, -11.8], [4.0, 2.1, -16.6], 40], { h: 0.008 })], [b2 - 0.15, C([[5.6, 1.5, -13.9], [5.4, 1.48, -15.6], 32], [[5.6, 1.5, -14.0], [5.4, 1.48, -15.6], 29], { h: 0.005 })]]);
    st.cam = r; const sobe = lt < 0.4 ? ez(lt / 0.4) : 1; A(st, 'toninho3', 4.0, -16.6, { expr: 'determined', R: 'up', L: 'hang' }, { f: [0, 1], y: 0.79 * sobe, ground: 0.79 * sobe });
    A(st, 'baltazar3', 5.4, -15.6, { expr: 'stern', L: 'hip', R: 'point', propR: null }, { f: [0, 1] });
    const CR = [['vip1', 2.2, -14.6], ['vip2', 3.4, -14.4], ['vip3', 4.6, -14.5], ['vip4', 5.9, -14.3], ['mari3', 2.8, -15.4], ['helena3', 6.6, -15.2], ['kaique3b', 1.6, -15.6], ['zefa3', 1.0, -15.0], ['vip2', 7.4, -14.6], ['vip1', 0.4, -14.4]];
    CR.forEach(([c, x, z], i) => A(st, c, x, z, { ...(BASE_O[c] || {}), expr: c.startsWith('vip') ? 'scared' : 'determined', L: 'hang', R: 'hang', propR: null, propL: null }, { f: [0, -1], shared: c.startsWith('vip'), mute: true }));
    st.lights.push({ p: [4, 3.4, -15], c: (lt * 4.4) % 1 < 0.5 ? '#ff5ad8' : '#b04aff', i: 2.6, d: 8 }, { p: [4, 2.6, -13], c: '#fff2dc', i: 1.4, d: 6 }); st.dof = { focus: dist(r), cinf: 3 }; },
  saudade(st, lt, Dd, t, sh) { shopBase(st, t, { luz: LUZ.shopExt, horda: true }); const z7 = lo(sh, 'z07');
    const r = seq(lt, Dd, [[0, C([[-1.0, 1.5, 10.6], [-1.2, 1.48, 7.5], 32], [[-1.0, 1.5, 10.4], [-1.2, 1.48, 7.5], 29], { h: 0.004 })], [1.9, C([[-1.45, 1.9, 6.4], [-4, 1.0, 40], 36], [[-1.5, 1.9, 6.6], [-6, 1.0, 40], 34], { h: 0.004 })],
      [z7 - 0.4, C([[1.95, 1.35, 7.6], [1.95, 1.3, 5.6], 38], [[1.95, 1.35, 7.5], [1.95, 1.3, 5.6], 35], { h: 0.003 })]]);
    st.cam = r; A(st, 'mari3', -1.2, 7.5, { expr: r.seg === 0 ? 'worried' : 'sad', L: 'hang', R: r.seg === 1 ? { sa: 150, ea: 10 } : 'hang' }, { f: [0, 1] });
    A(st, 'zefa3', 1.6, 5.6, { expr: lt > z7 ? 'gentle' : 'sad', L: { sa: 30, ea: 0 }, R: 'hold', propR: 'pan' }, { f: [0, 1] }); A(st, 'kaique3b', 2.3, 5.7, { expr: 'holdtears', R: { sa: 30, ea: 0 }, L: 'hang' }, { f: [0, 1], tears: 0.4 });
    for (let i = 0; i < 10; i++) { const x = -7 + i * 1.6 + (hs(i) - 0.5), z = 31.6 + hs(i + 3) * 1.2; zomb(st, 500 + i, x, z, zw(i, t, 0.9), { f: [0, -1], flip: false }); }
    st.lights.push({ p: [-1, 4.8, 10.5], c: '#fff4dc', i: 2, d: 10 }); st.dof = r.seg === 1 ? { focus: 26, cinf: 0.8 } : { focus: dist(r), cinf: 4 }; },
  // ===== 7. A PORTA =====
  decola(st, lt, Dd, t) { const [hx, hy, hz] = X.heliPad; const up = ez(lt / 2.6), go = cl((lt - 2.0) / 4.4); const H = [hx - go * 14, hy + up * 5 + go * go * 30, hz + go * 26];
    shopBase(st, t, { luz: LUZ.shopAlto, horda: true, rotor: 55, heli: () => X.heli.pos(H[0], H[1], H[2], 0.4 + go * 0.5, Math.sin(lt * 1.3) * 0.05, -0.12 * go) });
    const r = seq(lt, Dd, [[0, C([[4, 14.5, 2], [16, 12.4, -12], 40], [[5, 15.5, 3], [16, 13.8, -12], 40], { h: 0.02 })], [2.6, CF((u) => [[H[0] + 4, H[1] + 6, H[2] - 6], [-2, 0, 36], 52], { h: 0.04, rollAmp: 2 })]]);
    st.cam = r; if (r.seg === 0) fxDust(st, t, hx, hz, 2, 8, 2.4, 11.1); st.dof = { focus: r.seg ? 60 : 13, cinf: 0.6 }; st.lights.push({ p: [H[0], H[1] - 1, H[2]], c: '#ff3a3a', i: (t * 2) % 1 < 0.2 ? 3 : 0, d: 8 }); },
  racha(st, lt, Dd, t) { const k = lt < 0.5 ? 0.04 : lt < 2.1 ? lerp(0.15, 0.55, (lt - 0.5) / 1.6) : lerp(0.6, 0.85, (lt - 2.1) / 2.1); shopBase(st, t, { luz: LUZ.atrioNoite, horda: true, racha: k });
    const r = seq(lt, Dd, [[0, C([[0.4, 1.9, -0.5], [0, 1.8, 8.2], 46], [[0.4, 1.85, 0.4], [0, 1.8, 8.2], 44], { h: 0.01 })], [2.0, C([[0.55, 1.72, 6.1], [0.3, 1.8, 8.25], 36], [[0.5, 1.72, 6.25], [0.3, 1.8, 8.25], 33], { h: 0.008 })]]);
    st.cam = r; for (let i = 0; i < 9; i++) { const x = -3.6 + i * 0.9, z = 8.55 + (i % 2) * 0.35; const bang = Math.sin(t * 6 + i) > 0.3; zomb(st, 600 + i, x, z, { expr: 'zumbiAtento', L: { sa: bang ? 170 : 150, ea: 25 }, R: { sa: bang ? 145 : 165, ea: 25 } }, { f: [0, -1], flip: false }); }
    if (r.seg === 0) grupo(st, t, { mari3: [-1.4, 3.2], toninho3: [0.2, 2.8], baltazar3: [1.6, 3.4], helena3: [-0.6, 2.0], zefa3: [2.4, 2.2], kaique3b: [1.0, 1.6] }, { toninho3: { expr: 'scared', R: 'hold', propR: 'bolsa', propL: null, L: 'hang' }, mari3: { expr: 'scared' }, helena3: { expr: 'scared' }, kaique3b: { expr: 'scared' }, zefa3: { expr: 'determined', R: 'holdUp' }, baltazar3: { expr: 'determined', R: 'holdUp', L: 'hold' } }, [0, 1]);
    st.lights.push({ p: [0, 4.8, 11], c: '#c8d4ff', i: 3, d: 14 }); st.dof = r.seg ? { focus: 2.1, cinf: 4 } : { focus: 5, cinf: 1.5 }; },
  jonasZ(st, lt, Dd, t) { shopBase(st, t, { luz: LUZ.atrioNoite, live: true, tampa: 1, horda: true, racha: 0.88 });
    const r = seq(lt, Dd, [[0, C([[12.6, 1.55, -6.2], [14.8, 1.45, -7.0], 34], [[12.85, 1.55, -6.3], [14.8, 1.45, -7.0], 31], { h: 0.003 })], [2.8, C([[13.75, 1.5, -6.6], [14.8, 1.48, -7.0], 30], [[13.85, 1.5, -6.65], [14.8, 1.48, -7.0], 26], { h: 0.002 })]]);
    st.cam = r; const vira = r.seg === 1; const tr = lt < 2.4 ? Math.sin(t * 40) * 0.014 * (1 - lt / 2.4) : 0;
    A(st, vira ? 'z_jonas' : 'jonas', 14.8 + tr, -7.0, { expr: vira ? (lt > 3.6 ? 'zumbiAtento' : 'zumbiQuieto') : 'sad', L: 'hang', R: 'hang', headTilt: vira ? lerp(18, 4, cl((lt - 2.8) / 1.2)) : 6 }, { f: vira ? [-1, 0.3] : [1, -0.2], mute: true });
    quarentena(st, t); st.lights.push({ p: [15.2, 1.9, -7.6], c: '#ffd0d8', i: lt > 3.4 && (t * 9) % 1 < 0.3 ? 0.4 : 1.8, d: 6 }); st.dof = { focus: dist(r), cinf: 4 }; },
  kraack(st, lt, Dd, t) { shopBase(st, t, { luz: LUZ.atrioNoite, horda: true, racha: 1, semPorta: lt > 0.05 });
    st.cam = cam([[0.3, 1.7, 3.4], [0, 1.9, 8.2], 44], [[0.25, 1.65, 3.1], [0, 1.9, 8.2], 46], lt / Dd, { dur: Dd, h: 0.06, rollAmp: 5 });
    for (let i = 0; i < 9; i++) { const k = ez((lt - 0.1 - hs(i) * 0.2) / 0.9); const x = -3.6 + i * 0.9, z = lerp(8.6 + (i % 2) * 0.35, 6.0 - hs(i) * 1.5, k); const ph = t * 2.6 + hs(i); zomb(st, 600 + i, x, z, { ...zr(i, t, 2.6) }, { f: [0, -1], flip: false, y: bob(ph, 0.06) }); }
    fxSplat(st, [0, 1.9, 8.2], (lt - 0.05) * 1.2, 40, '#dff4ff', 0.12, 4.5); fxSplat(st, [-1.5, 1.2, 8.2], (lt - 0.08) * 1.2, 20, '#ffffff', 0.09, 3.5);
    st.flash = lt < 0.3 ? 0.9 * (1 - lt / 0.3) : 0; st.flashCol = '#ffffff'; st.fade = ez((lt - 0.8) / 0.7); st.dof = { focus: 4, cinf: 2 }; },
  fim(st, lt, Dd, t) { const go = 1 + lt / Dd; shopBase(st, t, { luz: LUZ.shopAlto, horda: true, racha: 1, semPorta: true, rotor: 55, heli: () => X.heli.pos(16 - go * 14 - lt * 6, 41 + lt * 2, -12 + 26 + lt * 5, 1.0, 0, -0.12) });
    st.cam = cam([[62, 30, 104], [0, 4, 20], 44], [[54, 44, 124], [0, 2, 24], 46], lt / Dd, { dur: Dd, h: 0.02 }); st.dof = { focus: 80, cinf: 0.5 };
    st.fade = 0.45 + 0.55 * ez((lt - (Dd - 1.0)) / 1.0); st.fadeTop = true;
    st.hud.push((g) => { const a = cl(lt * 2) * cl((Dd - lt) * 1.5); g.save(); g.globalAlpha = a; T2(g, 'KM 140 / 402  ·  GELO 18:00', 640, 150, 40, '#7ae0ff', 'center', 8); T2(g, 'NO PRÓXIMO EPISÓDIO', 640, 236, 50, '#ffffff', 'center', 10);
      const s = 0.7 + 0.3 * ezo((lt - 0.5) * 2); g.translate(640, 350); g.scale(s, s); T2(g, 'FRIGIDEIRA DE FERRO', 0, 0, 104, '#ffd23a', 'center', 20); g.setTransform(1, 0, 0, 1, 0, 0);
      if (lt > 4.2) { const k = ezo((lt - 4.2) * 2); g.globalAlpha = a * k; rr(g, 640 - 230, 470, 460, 76, 38, '#e0242a', '#000', 5); T2(g, 'INSCREVA-SE · BRASIL Z', 640, 523, 38, '#fff', 'center', 8); } g.restore(); }); },
};
// todos dormindo na praça de alimentação (madrugada)
function dorme(st, t, ov = {}) { const S = (c, x, z, o, e = {}) => { const oo = { pose: 'sit', expr: 'sleepy', L: 'hang', R: 'hang', ...o, ...(ov[c] || {}) }; const so = oo.sono !== false; delete oo.sono; const a = A(st, c, x, z, oo, { y: 0.42, ground: 0, ...e }); a.sono = so; };
  S('baltazar3', -11.67, -17.38, { R: 'hold', propR: 'axe', headTilt: 14 }, { roll: -5, f: [0, 1] }); S('toninho3', -12.78, -16.93, { headTilt: -16 }, { roll: 6, f: [1, 0.3] });
  S('helena3', -12.33, -18.82, { headTilt: 22, L: 'cross', R: 'cross' }, { roll: -8 }); S('zefa3', -19.67, -17.38, { headTilt: 10, R: 'cross' }, { roll: -4 }); S('kaique3b', -19.22, -16.27, { headTilt: -20 }, { roll: 10 });
  S('mari3', -20.78, -16.93, { headTilt: 18, L: 'cross', R: 'cross' }, { roll: -6 }); }

// ---------------- pós: costas/olhar automáticos, boca, piscar, HUD ----------------
const QUEMC = { MARI: ['mari3'], TONINHO: ['toninho3'], 'SGT. BALTAZAR': ['baltazar3'], 'DRA. HELENA': ['helena3'], 'VÓ ZEFA': ['zefa3'], 'KAÍQUE': ['kaique3b'], 'COACH VALDO': ['valdo3'], BRUTUS: ['brutus'], JONAS: ['jonas'], 'CLIENTE VIP': ['vip1'] };
const falaEm = (t) => { for (const l of LINES) if (t >= l.t0 && t < l.t1) { const e = ENV[l.id] || ''; const v = (+e[Math.floor((t - l.t0) * 30)] || 0) / 9; return { l, v }; } return null; };
export function frame(f, E) {
  const t = f / FPS; const sh = shotAt(t); const lt = t - sh.t0;
  const st = { t, set: 'shop', light: LUZ.atrio, cam: null, dof: { focus: 6, cinf: 3 }, actors: [], fx: [], lights: [], hud: [], fade: 0 };
  SC[sh.id](st, lt, sh.d, t, sh);
  const tras = !!(st.cam && st.cam.tras); if (SAU) SAU.encostos(!tras); if (tras) st.actors = st.actors.filter((a) => !(a.cab && (a.c === 'mari3' || a.c === 'toninho3')));
  if (st.cam && st.cam.foc) st.dof = { focus: st.cam.foc, cinf: st.cam.cinf ?? 4 };
  const cp = st.cam.pos, fw = [st.cam.look[0] - cp[0], st.cam.look[2] - cp[2]]; const R = [-fw[1], fw[0]]; const rn = Math.hypot(...R) || 1;
  const fe = falaEm(t);
  st.actors.forEach((a, i) => { if (a.f && !a.o.view) { const dx = cp[0] - a.x, dz = cp[2] - a.z; const d = Math.hypot(dx, dz) || 1, fn = Math.hypot(a.f[0], a.f[1]) || 1; if ((dx * a.f[0] + dz * a.f[1]) / (d * fn) < -0.15) { a.o = { ...a.o, view: 'costas' }; a.mute = true; } }
    if (a.la && a.o.look === undefined && a.o.view !== 'costas') { const dx = a.la[0] - a.x, dz = a.la[1] - a.z; const s = (dx * R[0] + dz * R[1]) / ((Math.hypot(dx, dz) || 1) * rn); a.o.look = s > 0.35 ? 1 : s < -0.35 ? -1 : 0; }
    if (a.shared) return; const seed = hs(i + a.c.length);
    if (fe && QUEMC[fe.l.quem] && QUEMC[fe.l.quem].includes(a.c) && !a.mute) a.o.talk = fe.v > 0.55 ? 0.8 : fe.v > 0.18 ? 0.3 : 0;
    if (a.sono) { a.o.blink = true; return; } if (!a.o.expr || !a.o.expr.startsWith('zumbi')) a.o.blink = ((t + seed * 3.7) % 3.9) < 0.11; });
  st.actors = st.actors.filter((a) => a.cab || Math.hypot(a.x - cp[0], a.z - cp[2]) > 0.45);
  if (st.lights.length > 4) st.lights.length = 4;
  const huds = st.hud, fade = st.fade || 0, fadeTop = st.fadeTop;
  st.hud = (g) => { if (fade > 0) { g.fillStyle = fadeTop ? `rgba(4,2,10,${cl(fade)})` : `rgba(0,0,0,${cl(fade)})`; g.fillRect(0, 0, 1280, 720); } huds.forEach((h) => h(g));
    if (!['titulo', 'fim', 'flash', 'kraack'].includes(sh.id) && !(sh.id === 'abre' && lt < 2)) badge(g, t); legenda(g, t); };
  return st;
}
export const _dbg = () => ({ SAU, X, PCV, PLEN, S0, hk });
