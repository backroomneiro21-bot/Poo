// QUARTA-FEIRA DE CINZAS — Ep. 5 "Frigideira de Ferro": o episódio inteiro, quadro a quadro, para o motor 3D (engine3d/main.js)
// tempos: beats.mjs (gerado das durações reais das falas); boca: envelope de cada fala (dados.mjs)
import * as THREE from 'three';
import * as SETS from '/ep05/sets.js';
import { YP } from '/ep05/sets.js';
import { PROPS3 } from '/engine3d/chars.js';
import { LUZ } from '/ep05/luz.js';
import { SHOTS, LINES, TOTAL, FPS, shotAt } from './beats.mjs';
import { ENV } from './dados.mjs';
import { cl, lerp, ez, ezo, ezi, V, hs, cam, seq, C, CF, actor, run, walk, bob, zd, zr, zw, zomb, fxSmoke, fxVapor, fxDust, fxBang, fxSweat, fxGlow, fxSplat, fxDrip,
  T2, N2, rr, wrap, heart, fmtK, liveUI, local } from './util.js';
export { TOTAL, FPS };

const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const lo = (sh, id) => sh.lines.find((l) => l.id === id).t0 - sh.t0, le = (sh, id) => sh.lines.find((l) => l.id === id).t1 - sh.t0;
const _v = new THREE.Vector3();
const dist = (c) => Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
const PI = Math.PI;

// ---------------- elenco extra ----------------
const extras = (CAST) => Object.assign(CAST, {
  kaique3b: { ...CAST.kaique3, hat: 'bike', hatCol: '#7ed957' },
  zefa3L: { ...CAST.zefa3, hat: null, hairStyle: 'bun', hair: '#e8e4dc' }, // a Vó sem o lenço azul
  toninho3L: { ...CAST.toninho3, lencoBolsa: true }, // o lenço da Vó amarrado na alça da bolsa vermelha
  vip1: { ...CAST.z_roupao, name: 'Cliente VIP', zombie: false },
  vip2: { ...CAST.z_polo, name: 'Cliente VIP', zombie: false },
  vip3: { ...CAST.z_roupao, name: 'Cliente VIP', zombie: false, hairStyle: 'bun', hair: '#c9a050' },
  vip4: { ...CAST.z_roupao, name: 'Cliente VIP', zombie: false, hairStyle: 'calvo', hair: '#9a9a9a', glasses: 'aviator' },
  z_vip3: { ...CAST.z_roupao, name: 'Cliente VIP', hairStyle: 'bun', hair: '#c9a050' },
  z_vip4: { ...CAST.z_roupao, name: 'Cliente VIP', hairStyle: 'calvo', hair: '#9a9a9a', glasses: 'aviator' },
  z_ouro: { ...CAST.z_polo, name: 'VIP do cordão', cordao: true, glasses: 'escuro', hairStyle: 'slick', hair: '#1a1410' },
  z_capacete: { ...CAST.z_roupao, name: 'VIP de capacete', hat: 'bike', hatCol: '#f5c63a' },
  z_selfie: { ...CAST.z_polo, name: 'VIP do pau de selfie', hairStyle: 'hair', hair: '#c9a050', glasses: null },
  z_doca1: { name: 'Repositor', outfit: 'tee', top: '#2a6fd0', pants: '#2b2f3d', zombie: true, hat: 'cap', hatCol: '#c8222c', shoes: '#f4f4f0' },
  z_doca2: { name: 'Açougueiro', outfit: 'jalecoB', zombie: true, hairStyle: 'careca', shoes: '#f4f4f0' },
  z_doca3: { name: 'Conferente', outfit: 'tee', top: '#f5c63a', pants: '#3b3f52', zombie: true, hairStyle: 'curly', hair: '#2a1a14', shoes: '#f4f4f0' },
});
// a caixinha de som do Kaíque (na mão)
const addProps = () => { const P = PROPS3; if (P.caixinha) return;
  P.caixinha = (g, x, y0) => { const y = y0 - 22; g.save(); g.lineWidth = 5; g.strokeStyle = '#1a1620'; g.fillStyle = '#1b1b20'; g.beginPath(); g.roundRect(x - 34, y - 20, 68, 40, 18); g.fill(); g.stroke();
    for (const s of [-1, 1]) { g.fillStyle = '#3ad0ff'; g.beginPath(); g.arc(x + s * 18, y, 10, 0, 7); g.fill(); g.stroke(); } g.fillStyle = '#e8303a'; g.fillRect(x - 10, y - 26, 20, 6); g.restore(); }; };

// ---------------- estados do episódio ----------------
const VIP_D = { sangue: [{ onde: 'boca', k: 1 }, { onde: 'peito', k: 0.9, grande: true }] };
const DOC_D = { sangue: [{ onde: 'boca', k: 1 }, { onde: 'maoD', k: 0.7 }] };
const T_MORDE = () => SH.mordida.t0 + 1.35;
const zefaD = (t) => { const d = { palidez: t < SH.luta1.t0 && t > SH.antes.t0 ? 0.4 : t < SH.cansa.t0 ? 0.55 : t < SH.escorrega.t0 ? 0.8 : 1.0, suor: t > SH.luta1.t0 && t < SH.chao.t0 ? 0.7 : 0.2 };
  if (t > SH.luta3.t0 && !(t > SH.antes.t0 && t < SH.luta1.t0)) d.sangue = [{ onde: 'maoD', k: 0.9 }, { onde: 'maoE', k: 0.5 }, { onde: 'rosto', k: 0.35 }];
  if (t > SH.corre.t0 + 1.2) d.farinha = 1; return d; };
const DANO = (c, t) => c === 'zefa3' || c === 'zefa3L' ? zefaD(t) : c.startsWith('toninho3') ? { suor: 0.5, acai: 1 } : c === 'helena3' ? { sujo: 0.45 } : c === 'kaique3b' ? { suor: 0.4 }
  : c === 'baltazar3' ? (t > T_MORDE() ? { fuligem: 0.5, mordida: ['bracoD'], sangue: [{ onde: 'bracoD', k: 1, grande: true }, { onde: 'maoD', k: 0.9 }], rasgado: ['bracoD'], palidez: 0.25, suor: 0.6 } : { fuligem: 0.5 }) : null;
// A(): ator com o estado do episódio. ex.f = para onde o corpo aponta [x,z] (câmera atrás → costas); ex.la = ponto que ele olha [x,z]
const A = (st, c, x, z, o = {}, ex = {}) => { const d = DANO(c, st.t); if (d) o = { ...o, dano: { ...d, ...(o.dano || {}) } }; return actor(st, c, x, z, o, ex); };

// ---------------- cenários ----------------
let F, X, SAU, EE;
const ZV = -24; // onde a Vó segura o Corredor C
export const cw = (lx, ly, lz) => { SAU.cav.updateWorldMatrix(true, false); return SAU.cav.localToWorld(_v.set(lx, ly, lz)).toArray(); };
const LONGE = [300, YP, -600, 0], DOCA2 = [7, YP, -99.7, PI / 2];

export async function init(E) { EE = E; extras(E.CAST); addProps();
  F = SETS.fundos(E); X = SETS.shopping(E); SETS.quiosque(E, -5.5, -6.5, 0); SAU = SETS.saudade(E); }

const panColo = (k = 0) => { F.panela.visible = true; F.panela.position.set(lerp(1.0, 1.1, k), lerp(0.14, 0.0, k), lerp(-64.82, -64.9, k)); F.panela.rotation.set(lerp(-1.0, 0, k), lerp(0, 0.9, k), lerp(0, 0.06, k)); };
const fundosBase = (st, t, o = {}) => { st.set = ['fundos', 'saudade']; st.light = o.luz || LUZ.corredor;
  F.feixes(o.feixes ?? (st.light === LUZ.corredor ? 1 : 0)); F.abreBau(o.bau ?? 1); F.cf.abre(o.cf ?? 0, o.tremor ?? 0, t); F.caixinha.visible = false; F.panela.visible = false; F.manto.visible = false;
  SAU.pos(...(o.sau || LONGE)); SAU.luzes(o.luzes ?? 0); SAU.pula(t, o.pula ?? 0); SAU.vidroMari(o.vidro ?? 0); SAU.foneNaMao(false); SAU.temp(0.3); SAU.abreTampa(0); };
const shopBase = (st, t, o = {}) => { st.set = 'shop'; st.light = o.luz || LUZ.caos; X.live.visible = false; X.horda(t, 1, true); X.racha(1); X.portas.forEach((p) => (p.visible = false)); X.abre(1);
  X.portaQ(0); X.portao(0); X.ring.sangue(true); X.tampaPed(1); X.isoPed.visible = false; X.escada(0); X.fader(1); X.heli.pos(0, -200, 0); X.heli.rotor(0); };
// tremida de câmera num impacto (d = tempo desde o golpe)
const tremer = (st, d, a = 0.06) => { if (d < 0 || d > 0.4) return; const k = (1 - d / 0.4) * a; st.cam.pos = [st.cam.pos[0] + Math.sin(d * 90) * k, st.cam.pos[1] + Math.cos(d * 77) * k, st.cam.pos[2] + Math.sin(d * 61) * k * 0.5]; };
const flashGolpe = (st, d, cor = '#ffffff', a = 0.55) => { if (d >= 0 && d < 0.14) { st.flash = a * (1 - d / 0.14); st.flashCol = cor; } };

// ---------------- a briga: frigideira, vítimas e caídos ----------------
// braço da frigideira: arma acima da cabeça e desce no golpe (tH = instante do impacto, em s do plano)
const swing = (lt, tH, rest = 'hold') => { const d = lt - tH; if (d < -0.9) return rest; if (d < -0.12) return { sa: lerp(40, 172, ez((d + 0.9) / 0.78)), ea: 20 }; if (d < 0.05) return { sa: lerp(172, 64, (d + 0.12) / 0.17), ea: -8 }; if (d < 0.6) return { sa: 64, ea: -8 }; return rest; };
// vítima: anda até a Vó, leva o golpe, voa e cai (lado = para onde cai)
const vitima = (st, i, c, lt, tH, o = {}) => { const d = lt - tH, lado = o.lado ?? 1; const [x0, z0] = o.de || [0.2, -20.6], [x1, z1] = o.ate || [0.1, ZV + 1.05];
  const u = cl(lt / Math.max(0.2, tH - 0.35)); let x = lerp(x0, x1, ez(u)), z = lerp(z0, z1, ez(u)), roll = 0, y = 0, p = { ...zw(i, st.t, 1.0), ...(o.p || {}) };
  if (d > 0) { const k = ez(cl(d / 0.42)); roll = lado * 86 * k; y = 0.2 * k; x += lado * 0.45 * ezo(cl(d / 0.4)); z += 0.8 * ezo(cl(d / 0.4)); p = { expr: 'zumbiQuieto', L: { sa: 150, ea: 30 }, R: { sa: 120, ea: 40 }, ...(o.pd || {}) }; }
  zomb(st, i, x, z, { ...p, dano: o.dano ?? VIP_D }, { c, f: [0, -1], flip: false, y, roll, ground: 0 });
  if (d > 0 && d < 0.9) { fxSplat(st, [x1, 1.52, z1 + 0.1], d / 0.9, 18, '#a8101c', 0.15, 2.8); fxSplat(st, [x1, 1.5, z1 + 0.1], d / 0.7, 8, '#e8303a', 0.09, 3.4); fxBang(st, [x1 - 0.1, 1.55, z1 + 0.2], d / 0.32, 1.1); }
  return { x, z, d }; };
// os que já caíram (no chão do corredor, de lado)
const CAIDOS = [['z_roupao', 0.55, -21.9, 1], ['z_vip3', -0.75, -22.3, -1], ['z_polo', 0.95, -21.1, 1], ['z_capacete', -0.35, -20.8, -1], ['z_ouro', 0.6, -22.8, 1], ['z_selfie', -1.0, -21.7, -1]];
const caidos = (st, n) => { for (let i = 0; i < n && i < CAIDOS.length; i++) { const [c, x, z, l] = CAIDOS[i]; zomb(st, 700 + i, x, z, { expr: 'zumbiQuieto', L: { sa: 150, ea: 30 }, R: { sa: 120, ea: 40 }, dano: VIP_D }, { c, roll: l * 86, y: 0.2, flip: false, ground: 0, blob: false }); } };
const hitsAte = (t) => [SH.pa.t0 + 0.08, SH.luta1.t0 + le(SH.luta1, 'z06'), SH.luta2.t0 + 3.3, SH.luta3.t0 + le(SH.luta3, 'z08'), SH.luta4.t0 + le(SH.luta4, 'z09'), SH.luta5.t0 + le(SH.luta5, 'z10')].filter((h) => t > h + 0.45).length;
// a horda do corredor (clientes VIP de roupão, vindos da praça de alimentação)
const HC = ['z_roupao', 'z_polo', 'z_vip3', 'z_vip4', 'z_roupao', 'z_polo'];
const horda = (st, t, o = {}) => { const n = o.n ?? 24, av = o.av ?? 0; for (let i = 0; i < n; i++) { const x = -3.0 + (i % 6) * 1.2 + (hs(i) - 0.5) * 0.6, z = (o.z0 ?? -16.5) + Math.floor(i / 6) * 2.4 + hs(i + 7) * 1.1 - av;
    const p = o.anda ? zw(i, t, 0.8) : { expr: i % 3 ? 'zumbi' : 'zumbiAtento', L: { sa: 110 + Math.round(12 * Math.sin(t * 1.3 + i)), ea: 20 }, R: { sa: 100 - Math.round(12 * Math.sin(t * 1.1 + i)), ea: 25 }, headTilt: Math.round(Math.sin(t * 0.8 + i) * 8) };
    zomb(st, 100 + i, x, z, { ...p, dano: i % 2 ? VIP_D : { sangue: [{ onde: 'boca', k: 1 }] } }, { c: HC[i % HC.length], f: [0, -1], flip: false }); } };
// a Vó no corredor (frigideira na mão direita)
const vo = (st, x, z, o = {}, ex = {}) => A(st, 'zefa3', x, z, { expr: 'determined', L: 'hang', R: 'hold', propR: 'pan', ...o }, { f: [0, 1], ...ex });

// ---------------- HUD ----------------
const titulo = (g, k, D) => { const a = cl(k * 3) * cl((D - k * D) * 2); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(20,6,12,0.28)'; g.fillRect(0, 0, 1280, 720);
  const s1 = 0.6 + 0.4 * ezo(k * 4) + Math.sin(k * 6) * 0.01; g.translate(640, 320); g.scale(s1, s1); g.rotate(-0.03);
  T2(g, 'QUARTA-FEIRA', 0, -40, 128, '#ffd23a', 'center', 22); T2(g, 'DE CINZAS', 0, 80, 128, '#ffffff', 'center', 22); g.restore(); g.save(); g.globalAlpha = a * cl(k * 4 - 0.6);
  rr(g, 640 - 370, 445, 740, 62, 31, '#c8222c', '#000', 5); T2(g, 'EPISÓDIO 5 · FRIGIDEIRA DE FERRO', 640, 490, 40, '#ffffff', 'center', 8);
  T2(g, 'KM 140  ·  GELO 17:20', 640, 562, 34, '#7ae0ff', 'center', 8); g.restore(); };
const GELO = [['abre', 1040], ['antes', 1080], ['separam', 1062], ['luta1', 1040], ['doca1', 1028], ['escorrega', 1012], ['sai', 996], ['fim', 990]];
const badge = (g, t) => { const km = t < SH.sai.t0 ? 'KM 140' : `KM ${Math.round(lerp(140, 141, cl((t - SH.sai.t0) / 12)))}`;
  let m = GELO[0][1]; for (let k = 0; k < GELO.length - 1; k++) { const a = SH[GELO[k][0]].t0, b = SH[GELO[k + 1][0]].t0; if (t >= a && t < b) m = lerp(GELO[k][1], GELO[k + 1][1], (t - a) / (b - a)); if (t >= b) m = GELO[k + 1][1]; }
  m = Math.round(m); const gelo = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  rr(g, 1280 - 290, 22, 266, 44, 22, 'rgba(10,10,20,0.6)', '#000', 3); N2(g, km, 1280 - 270, 53, 22, '#ffd23a', 'left', '900'); N2(g, 'GELO ' + gelo, 1280 - 40, 53, 22, '#7ae0ff', 'right', '900'); };
const LEG = !(typeof location !== 'undefined' && location.search.includes('semlegenda'));
const legenda = (g, t) => { const l = LINES.find((l) => t >= l.t0 - 0.05 && t < l.t1 + 0.3); if (!l || !LEG) return; g.font = '44px Lilita'; const ls = wrap(g, l.txt, 1040); const y0 = 684 - (ls.length - 1) * 52;
  ls.forEach((s, i) => T2(g, s, 640, y0 + i * 52, 44, l.quem === 'NARRADOR' ? '#ffe9b0' : '#ffffff', 'center', 10)); };
// onomatopeia do golpe
const onoma = (g, d, s, x = 640, y = 300, cor = '#ffd23a', rot = -0.12) => { if (d < 0 || d > 0.7) return; const k = ezo(cl(d / 0.12)); g.save(); g.globalAlpha = cl((0.7 - d) * 4); g.translate(x, y); g.rotate(rot); g.scale(0.4 + 0.75 * k, 0.4 + 0.75 * k);
  T2(g, s, 0, 0, 150, cor, 'center', 24); g.restore(); };
const CHAT_K = [['jp.gamer', 'A VÓ TÁ AMASSANDO', '#ffd23a'], ['bia.rj', 'VÓ ZEFA PRESIDENTE', '#7ae0ff'], ['dona_cida', 'essa é a avó do Brasil', '#9aff8a'], ['luana_mengao', 'QUEM COM FERRO FERE KKKKK', '#ff9a7a'],
  ['rafa_021', '3 MILHÕES AO VIVO', '#ffb0e0'], ['tio_patriota', 'que frigideira é essa??', '#ffd23a'], ['mae_do_bruno', 'força Kaíque', '#7ae0ff'], ['coachfan_77', 'o Valdo fugiu de helicóptero', '#9aff8a'], ['bia.rj', 'VÓ ZEFA PRESIDENTE', '#7ae0ff'], ['jp.gamer', 'LENDÁRIA', '#ffd23a']];
const CHAT_T = [['bia.rj', 'não...', '#7ae0ff'], ['dona_cida', 'vó zefa, fica', '#ffd23a'], ['jp.gamer', 'chama a doutora', '#ff9a7a'], ['luana_mengao', 'ela tá bem??', '#9aff8a'], ['rafa_021', 'tô chorando', '#ffb0e0'], ['mae_do_bruno', 'respira, kaíque', '#7ae0ff'], ['tio_patriota', 'obrigado, vó', '#ffd23a']];
const liveK = (g, t, o = {}) => liveUI(g, t, { handle: '@kaique.gamer', title: 'A VÓ TÁ LUTANDO!!', viewers: 3.0e6 + (t % 9) * 21000, list: CHAT_K, hearts: 10, ...o });
const encerrada = (g, k) => { g.fillStyle = `rgba(0,0,0,${cl(k * 6)})`; g.fillRect(0, 0, 1280, 720); if (k < 0.12) for (let i = 0; i < 26; i++) { g.fillStyle = ['#ff2a6a', '#2affd8', '#ffffff'][i % 3]; g.globalAlpha = 0.6; g.fillRect(0, hs(i + Math.floor(k * 90)) * 720, 1280, 4 + hs(i) * 18); }
  g.globalAlpha = cl((k - 0.1) * 5); rr(g, 640 - 70, 250, 140, 54, 27, '#3a3a44'); N2(g, 'OFF', 640, 288, 30, '#bfbfc8', 'center', '900'); N2(g, 'LIVE ENCERRADA', 640, 382, 52, '#ffffff', 'center', '900');
  N2(g, '@kaique.gamer · 3,1 mi assistindo', 640, 430, 26, '#9a9aa8', 'center', '800'); g.globalAlpha = 1; };
const antesCard = (g, lt) => { const a = cl(lt * 2.5) * cl((3.6 - lt) * 2); if (a <= 0) return; const n = Math.floor(cl(lt / 1.1) * 23); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 280, 1280, 150);
  T2(g, 'QUARENTA MINUTOS ANTES'.slice(0, n), 640, 352, 70, '#ffffff', 'center', 12); N2(g, 'átrio do Shopping Resende · 04h20', 640, 405, 28, '#ffd23a', 'center', '900'); g.restore(); };
// vidro aramado da porta corta-fogo (POV)
const aramado = (g) => { g.save(); g.strokeStyle = 'rgba(30,30,36,0.55)'; g.lineWidth = 3; for (let x = -80; x < 1400; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 360, 720); g.stroke(); g.beginPath(); g.moveTo(x + 360, 0); g.lineTo(x, 720); g.stroke(); }
  g.fillStyle = 'rgba(200,220,240,0.06)'; g.fillRect(0, 0, 1280, 720); g.restore(); };
// o relógio do Baltazar (cronômetro de 10 minutos)
const relogio = (g, lt, liga, corre) => { g.save(); g.fillStyle = 'rgba(6,4,10,0.72)'; g.fillRect(0, 0, 1280, 720); g.translate(640, 350);
  g.fillStyle = '#2a2420'; g.fillRect(-120, -330, 240, 660); g.strokeStyle = '#000'; g.lineWidth = 6; g.strokeRect(-120, -330, 240, 660); for (let y = -320; y < 330; y += 26) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(-120, y, 240, 8); }
  g.beginPath(); g.roundRect(-190, -170, 380, 340, 60); g.fillStyle = '#1a1c22'; g.fill(); g.lineWidth = 8; g.stroke(); g.beginPath(); g.roundRect(-150, -120, 300, 210, 24); g.fillStyle = liga ? '#b8d8a0' : '#6a7a60'; g.fill(); g.lineWidth = 5; g.stroke();
  for (const [x, y] of [[-200, -90], [-200, 70], [200, -90], [200, 70]]) { g.fillStyle = '#c8c8d0'; g.fillRect(x - 12, y - 16, 24, 32); g.strokeRect(x - 12, y - 16, 24, 32); }
  N2(g, 'CRONÔMETRO', 0, -84, 22, '#2a3a20', 'center', '900'); const s = corre ? Math.max(0, 600 - Math.floor(corre)) : 600; const txt = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  if (liga) N2(g, txt, 0, 40, 110, '#121a10', 'center', '900'); else N2(g, '--:--', 0, 40, 110, '#3a4a30', 'center', '900'); N2(g, 'BALTAZAR · CBMRJ', 0, 140, 20, '#9aa0a8', 'center', '900');
  // sangue escorrendo no pulso
  g.fillStyle = '#8a1420'; g.beginPath(); g.moveTo(-120, 230); g.bezierCurveTo(-60, 210, -20, 260, 30, 240); g.lineTo(40, 330); g.lineTo(-120, 330); g.fill(); for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-90 + i * 34, 250 + hs(i) * 50 + (lt * 20 * (i + 1)) % 40, 6, 12, 0, 0, 7); g.fill(); }
  g.restore(); };

// ---------------- base: cabine da Saudade ----------------
const cabLights = (st, t) => { st.lights.push({ p: cw(1.75, 3.55, 0), c: '#3d7bff', i: 0.9, d: 4 }); st.lights.push({ p: cw(4.6, 3.2, -1.2), c: '#ffc890', i: 2.4, d: 7 }); };
const cabCast = (st, t, ov = {}) => { const S = (c, lx, ly, lz, o) => { if (ov[c] === false) return; const p = cw(lx, ly, lz); const e = (ov[c] && ov[c].ex) || {}; const oo = { ...(ov[c] || {}) }; delete oo.ex;
    return A(st, c, p[0], p[2], { pose: 'sit', ...o, ...oo }, { y: p[1], ground: p[1], blob: false, cab: true, ...e }); };
  S('mari3', 1.78, 1.89, -0.58, { expr: 'sad', R: 'hold', L: 'hold' }); S('toninho3L', 1.78, 1.89, 0.58, { expr: 'holdtears', L: 'hang', R: 'hang' });
  S('baltazar3', 1.04, 1.99, -0.82, { expr: 'stern', L: 'hold', R: 'hang' }); S('kaique3b', 1.04, 1.99, 0.26, { expr: 'sad', R: 'cross', L: 'cross', propR: 'pan' }, { tears: 0.6 });
  S('helena3', 1.04, 1.99, 0.8, { expr: 'sad', L: 'hold', propL: 'bolsa', R: 'hang' }); };
const CC = { par: [[4.1, 2.8, 0.2], [1.78, 2.62, 0], 40], leito: [[2.6, 2.8, 0], [1.04, 2.58, 0], 58, 1], balt: [[2.25, 2.7, -0.7], [1.04, 2.6, -0.82], 30, 1], vazio: [[2.3, 2.72, 0.0], [1.04, 2.5, -0.28], 34, 1] };
const CCk = (k, o = {}) => (u, dt, dur) => { const c = o.c || CC[k]; const pu = (o.push ?? 0.08) * ez(u); const p0 = V(c[0], c[1], pu); const fov = c[2] - (o.zoom ?? 2) * u; const A0 = [cw(...p0), cw(...c[1]), fov];
  const r = cam(A0, A0, u, { h: o.h ?? 0.006, near: 0.03, rollAmp: o.roll ?? 0.4, dur, T: o.seed ?? 0 }); r.foc = Math.min(30, Math.hypot(...[0, 1, 2].map((i) => c[0][i] - c[1][i])) * (1 - pu)); r.tras = !!c[3]; return r; };

// ---------------- grupo ----------------
const BASE_O = { baltazar3: { expr: 'stern', L: 'hip', R: 'hang', propR: 'axe' }, helena3: { expr: 'worried', L: 'hold', propL: 'bolsa', R: 'hang' }, toninho3: { expr: 'nervous', L: 'hang', R: 'hang' }, toninho3L: { expr: 'sad', L: 'hang', R: 'hang' },
  mari3: { expr: 'determined', L: 'hang', R: 'hang' }, zefa3: { expr: 'stern', L: 'hang', R: 'hold', propR: 'pan' }, kaique3b: { expr: 'nervous', L: 'hang', R: 'hold', propR: 'celular' } };
const grupo = (st, t, P, ov = {}, f = [0, -1], la) => { for (const c of Object.keys(P)) { if (ov[c] === false) continue; const oo = { ...BASE_O[c], ...(ov[c] || {}) }; const e = oo.ex || {}; delete oo.ex;
  const [x, z] = P[c]; A(st, c, x + (e.dx ?? 0), z + (e.dz ?? 0), oo, { f: e.f ?? f, la: e.la ?? la, ...e }); } };
// clientes VIP fugindo no átrio
const VIPS = [['vip1', -2.0, 0.4], ['vip2', 2.6, -1.4], ['vip3', -4.4, -1.8], ['vip4', 4.6, 0.8], ['vip2', 0.6, -3.6], ['vip3', 6.4, -2.6]];
// zumbis da doca (funcionários de bota de borracha + clientes de roupão), em volta do BOI BOM
const ZDOC = [['z_doca1', -9.4, -74.6], ['z_doca2', -6.2, -73.4], ['z_roupao', -4.6, -75.8], ['z_doca3', -8.0, -77.2], ['z_polo', -10.8, -71.8], ['z_doca1', -5.4, -71.0], ['z_vip3', -7.4, -70.4], ['z_doca2', -3.4, -73.6]];
const BAU_P = [[-7.4, -82.0], [-6.6, -83.0], [-7.5, -84.3], [-6.5, -85.4], [-7.3, -86.6], [-6.6, -87.6], [-7.4, -88.8], [-6.6, -89.8]]; // onde cada um para dentro do baú
const docaZ = (st, t, o = {}) => ZDOC.forEach(([c, x, z], i) => { const p = o.p ? o.p(i) : { expr: i % 2 ? 'zumbi' : 'zumbiAtento', L: { sa: 70 + Math.round(10 * Math.sin(t * 1.2 + i)), ea: 20 }, R: { sa: 60, ea: 25 }, headTilt: Math.round(Math.sin(t + i) * 10) };
  const pos = o.pos ? o.pos(i, x, z) : [x, z, 0]; zomb(st, 400 + i, pos[0], pos[1], { ...p, dano: c.startsWith('z_doca') ? DOC_D : VIP_D, ...(o.dano ? o.dano(i) : {}) }, { c, f: o.f ? o.f(i) : [hs(i) - 0.5, 1], flip: false, y: pos[2], ground: pos[2], tint: o.tint ? o.tint(i) : undefined }); });
// caminho até o baú: anda até a porta 1 e sobe no piso do baú (y 0.22)
const paraBau = (i, x, z, u) => { const [bx, bz] = BAU_P[i]; const k1 = cl(u * 1.6), k2 = cl(u * 1.6 - 0.6); const px = lerp(x, -7 + (bx + 7) * 0.4, ez(k1)), pz = lerp(z, -79.6, ez(k1));
  const qx = lerp(px, bx, ez(k2)), qz = lerp(pz, bz, ez(k2)); return [qx, qz, qz < -80.2 ? 0.22 : 0]; };

// ---------------- os planos ----------------
const SC = {
  // ===== 1. BOM DIA =====
  abre(st, lt, Dd, t) { fundosBase(st, t); st.cam = cam([[0, 6.9, -34], [0, 2.4, -18], 50], [[0.5, 1.35, -28.6], [0, 1.55, -18], 46], lt / Dd, { dur: Dd, h: 0.01, ease: ezo });
    vo(st, 0, ZV, { expr: 'stern', R: 'hang' }); horda(st, t, { av: lt * 0.12 }); st.lights.push({ p: [0, 5, ZV - 3], c: '#ffb0a0', i: 1.2, d: 12 });
    st.fade = 1 - ez(lt / 1.8); st.dof = { focus: dist(st.cam), cinf: 0.8 }; st.hud.push((g) => local(g, lt - 1.4, 'SHOPPING RESENDE · CORREDOR C', 'domingo, 05h00 · 25 °C')); },
  lenco(st, lt, Dd, t) { fundosBase(st, t);
    const r = seq(lt, Dd, [[0, C([[0.25, 1.3, -22.1], [0, 1.42, -24], 32], [[0.22, 1.3, -22.25], [0, 1.44, -24], 29], { h: 0.004 })], [1.6, C([[1.7, 1.05, -24.9], [0, 1.25, -24], 36], [[1.6, 1.05, -24.7], [0, 1.25, -24], 34], { h: 0.005 })],
      [3.0, C([[0.6, 0.6, -22.6], [0, 1.45, -24], 40], [[0.55, 0.55, -22.4], [0, 1.5, -24], 42], { h: 0.008 })]]);
    st.cam = r; const tw = r.seg === 2 ? Math.sin(lt * 18) : 0;
    vo(st, 0, ZV, r.seg === 0 ? { expr: 'determined', L: 'up', R: 'hold' } : r.seg === 1 ? { expr: 'stern', L: 'cross', R: 'hold' } : { expr: 'smirk', R: { sa: 125 + 35 * tw, ea: 30 }, L: 'hip' }, { f: [0, 1] });
    if (r.seg === 2) fxGlow(st, [0.45, 1.75 + 0.1 * tw, ZV + 0.05], 0.35, '#fff6d0', 0.8); horda(st, t, { av: 0.9 }); st.dof = { focus: dist(r), cinf: 3 }; },
  bomdia(st, lt, Dd, t, sh) { fundosBase(st, t); const z1 = lo(sh, 'z01'), z2 = lo(sh, 'z02');
    const r = seq(lt, Dd, [[0, C([[1.3, 1.95, -13.6], [0, 1.4, -24], 36], [[1.1, 1.9, -14.4], [0, 1.4, -24], 34], { h: 0.006 })], [z1 - 0.2, C([[0.3, 1.38, -22.0], [0, 1.42, -24], 32], [[0.28, 1.38, -22.15], [0, 1.43, -24], 29], { h: 0.003 })],
      [z2 - 0.3, C([[-0.45, 0.95, -26.2], [0, 1.6, -15], 46], [[-0.4, 0.9, -26.4], [0, 1.65, -15], 44], { h: 0.006 })]]);
    st.cam = r; vo(st, 0, ZV, { expr: r.seg === 1 ? (lt > z1 + 1.0 ? 'smirk' : 'gentle') : 'determined', R: r.seg === 2 ? 'holdUp' : 'hold' });
    horda(st, t, { av: 0.9 + (r.seg === 2 ? r.sl * 0.5 : 0), anda: r.seg === 2 }); st.dof = r.seg === 0 ? { focus: 10, cinf: 1.2 } : { focus: dist(r), cinf: 3 }; },
  pa(st, lt, Dd, t) { fundosBase(st, t); st.cam = cam([[2.2, 1.2, -23.4], [0, 1.4, -23.2], 40], [[2.1, 1.2, -23.3], [0, 1.4, -23.2], 38], lt / Dd, { dur: Dd, h: 0.004 });
    vo(st, 0, ZV, { expr: 'angry', R: swing(lt, 0.08) }, { f: [0, 1] }); vitima(st, 0, 'z_roupao', lt, 0.08, { de: [0.15, -22.6], ate: [0.1, -22.95], lado: 1 }); horda(st, t, { av: 1.6 });
    tremer(st, lt - 0.08, 0.08); flashGolpe(st, lt - 0.08); st.dof = { focus: 2.2, cinf: 3 }; st.hud.push((g) => onoma(g, lt - 0.08, 'PÁ!', 700, 280)); },
  // ===== 2. TÍTULO =====
  titulo(st, lt, Dd, t) { fundosBase(st, t); st.cam = cam([[0, 2.6, 4], [0, 1.6, -24], 42], [[0, 2.2, 0.5], [0, 1.6, -24], 40], lt / Dd, { dur: Dd, h: 0.01 });
    vo(st, 0, ZV, { expr: 'angry', R: { sa: 64, ea: -8 } }); caidos(st, 1); horda(st, t, { av: 1.4 }); st.dof = { focus: 20, cinf: 0.6 }; st.flash = lt < 0.15 ? 0.5 * (1 - lt / 0.15) : 0;
    st.hud.push((g) => titulo(g, lt / Dd, Dd)); },
  // ===== 3. QUARENTA MINUTOS ANTES =====
  antes(st, lt, Dd, t) { shopBase(st, t); st.cam = cam([[5.6, 2.1, -6.8], [0, 1.4, 5], 50], [[4.4, 1.9, -5.2], [-1, 1.4, 5], 48], lt / Dd, { dur: Dd, h: 0.04, rollAmp: 2 });
    for (let i = 0; i < 12; i++) { const k = cl((lt - hs(i) * 1.4) / 5); const x = -4.5 + (i % 6) * 1.8 + (hs(i + 3) - 0.5), z = lerp(9.5, -3.5 - hs(i) * 2, k); zomb(st, 200 + i, x, z, { ...zr(i, t, 2.4), dano: i % 3 ? VIP_D : DOC_D }, { c: ['z_roupao', 'z_polo', 'z_vip3', 'z_abada'][i % 4], f: [0, -1], flip: false, y: bob(t * 2.4 + hs(i), 0.05) }); }
    VIPS.forEach(([c, x, z], i) => { const k = cl(lt / 6); A(st, c, x - k * 3 * (i % 2 ? 1 : -1), z - k * 6, { expr: i % 2 ? 'scream' : 'scared', ...run(t * 2.6 + hs(i)) }, { f: [0, -1], y: bob(t * 2.6 + hs(i), 0.05), shared: true, mute: true }); });
    zomb(st, 260, 2.0, -0.6, { expr: 'zumbiAtento', L: { sa: 60, ea: 20 }, R: { sa: 140, ea: 30 }, dano: { sangue: [{ onde: 'boca', k: 1 }, { onde: 'peito', k: 1, grande: true }, { onde: 'ombroD', k: 1, grande: true }], palidez: 1 } }, { c: 'z_roupao', f: [-1, -1] });
    const al = (t * 2) % 1 < 0.5; st.lights.push({ p: [0, 5, 0], c: '#ff2a2a', i: al ? 3.5 : 0.6, d: 22 }, { p: [-6, 4, -6], c: '#ff3a3a', i: al ? 0.6 : 2.5, d: 14 });
    st.fade = 1 - ez(lt / 0.5); st.dof = { focus: 8, cinf: 1.5 }; st.hud.push((g) => antesCard(g, lt)); },
  quiosque(st, lt, Dd, t, sh) { shopBase(st, t); const m1 = lo(sh, 'm01'), h1 = lo(sh, 'h01');
    const r = seq(lt, Dd, [[0, C([[-6.4, 1.35, -11.4], [-4.8, 1.1, -2], 48], [[-6.2, 1.3, -11.0], [-4.8, 1.1, -2], 46], { h: 0.01 })], [m1 - 0.25, C([[-4.7, 1.05, -10.1], [-5.1, 0.98, -8.2], 34], [[-4.72, 1.05, -10.0], [-5.1, 0.98, -8.2], 31], { h: 0.005 })],
      [h1 - 0.25, C([[-6.3, 1.05, -10.3], [-6.0, 0.98, -8.45], 34], [[-6.28, 1.05, -10.2], [-6.0, 0.98, -8.45], 31], { h: 0.005 })]]);
    st.cam = r; const sit = (o = {}) => ({ pose: 'sit', ...o, ex: { y: 0.3, ground: 0, ...(o.ex || {}) } });
    grupo(st, t, { baltazar3: [-6.9, -7.7], mari3: [-5.1, -8.2], helena3: [-6.0, -8.45], toninho3: [-4.4, -8.4], zefa3: [-7.5, -8.7], kaique3b: [-3.8, -8.8] },
      { baltazar3: { expr: 'stern', R: 'hold', propR: 'axe', L: 'hang' }, mari3: sit({ expr: r.seg === 1 ? 'determined' : 'worried', L: 'hang', R: r.seg === 1 ? 'point' : 'hang', ex: { f: r.seg ? [0.2, -1] : [0, 1] } }), helena3: sit({ expr: r.seg === 2 ? 'determined' : 'scared', R: r.seg === 2 ? 'point' : 'hang', ex: { f: r.seg ? [0.1, -1] : [0, 1] } }),
        toninho3: sit({ expr: 'scared' }), zefa3: sit({ expr: 'stern' }), kaique3b: sit({ expr: 'scared' }) }, [0, 1]);
    for (let i = 0; i < 8; i++) { const x = 8 - ((t * 2.2 + hs(i) * 14) % 16), z = -1.5 + hs(i + 2) * 3; zomb(st, 220 + i, x, z, { ...zr(i, t, 2.2), dano: VIP_D }, { c: ['z_roupao', 'z_polo', 'z_vip3'][i % 3], f: [-1, 0], flip: true }); }
    const al = (t * 2) % 1 < 0.5; st.lights.push({ p: [0, 5, 0], c: '#ff2a2a', i: al ? 3.0 : 0.6, d: 22 }, { p: [-5.5, 2.8, -7.6], c: '#c8ffb0', i: 1.2, d: 5 }); st.dof = { focus: dist(r), cinf: r.seg ? 4 : 2 }; },
  praca(st, lt, Dd, t) { fundosBase(st, t, { luz: LUZ.corredorN }); st.cam = cam([[0.5, 0.55, -8.2], [0, 2.4, 8], 52], [[0.4, 0.6, -9.6], [0, 2.2, 8], 50], lt / Dd, { dur: Dd, h: 0.012 });
    for (let i = 0; i < 16; i++) { const k = cl((lt - hs(i) * 1.6) / 3.6); const x = -3 + (i % 6) * 1.2 + (hs(i) - 0.5) * 0.5, z = lerp(9, -3 - (i % 4) * 1.4, k); zomb(st, 120 + i, x, z, { ...zw(i, t, 1.2), dano: VIP_D }, { c: HC[i % HC.length], f: [0, -1], flip: false }); }
    st.lights.push({ p: [0, 4, 8], c: '#ff3a3a', i: (t * 2) % 1 < 0.5 ? 2 : 0.4, d: 14 }); st.dof = { focus: 10, cinf: 1 }; },
  zefa(st, lt, Dd, t, sh) { fundosBase(st, t, { luz: LUZ.corredorN }); const k1 = lo(sh, 'k01'), z4 = lo(sh, 'z04');
    const r = seq(lt, Dd, [[0, C([[1.4, 1.42, -29.1], [0, 1.35, -26], 40], [[1.3, 1.4, -28.8], [0, 1.35, -26], 37], { h: 0.005 })], [k1 - 0.2, C([[0.25, 1.12, -25.2], [0.9, 1.02, -26.6], 34], [[0.28, 1.12, -25.3], [0.9, 1.02, -26.6], 31], { h: 0.004 })],
      [z4 - 0.2, C([[1.0, 1.25, -27.3], [0, 1.4, -26], 34], [[0.95, 1.25, -27.2], [0, 1.4, -26], 31], { h: 0.004 })]]);
    st.cam = r; grupo(st, t, { zefa3: [0, -26], kaique3b: [0.9, -26.6], toninho3: [-0.9, -27.0], helena3: [-1.6, -27.8], baltazar3: [1.7, -27.7] },
      { zefa3: { expr: r.seg === 2 ? 'gentle' : 'determined', ex: { f: [0.3, -1] } }, kaique3b: { expr: r.seg === 1 ? 'determined' : 'worried', ex: { f: [-0.8, 0.6] } }, toninho3: { expr: 'worried', ex: { f: [0.6, 0.7] } }, helena3: { expr: 'worried' }, baltazar3: { expr: 'stern', ex: { f: [-0.4, 1] } } }, [0, -1]);
    horda(st, t, { n: 12, z0: 4, anda: true, av: lt * 0.2 }); st.lights.push({ p: [0, 3.4, -26], c: '#fff2d0', i: 1.2, d: 7 }); st.dof = { focus: dist(r), cinf: 4 }; },
  promete(st, lt, Dd, t, sh) { fundosBase(st, t, { luz: LUZ.corredorN }); const z5 = lo(sh, 'z05'), z5e = le(sh, 'z05');
    const r = seq(lt, Dd, [[0, C([[-0.35, 1.42, -25.5], [-0.9, 1.35, -27.0], 34], [[-0.37, 1.42, -25.6], [-0.9, 1.35, -27.0], 31], { h: 0.004 })], [z5 - 0.2, C([[-0.55, 1.35, -27.15], [0, 1.42, -26], 34], [[-0.52, 1.35, -27.05], [0, 1.42, -26], 31], { h: 0.004 })],
      [z5e + 0.3, C([[2.7, 1.3, -26.25], [0.5, 1.2, -26.4], 36], [[2.6, 1.3, -26.3], [0.5, 1.2, -26.4], 34], { h: 0.004 })]]);
    st.cam = r; const beijo = r.seg === 2 ? ez(cl((r.sl - 0.2) / 0.6)) : 0;
    grupo(st, t, { zefa3: [lerp(0, 0.45, beijo), -26 - 0.4 * beijo], kaique3b: [0.9, -26.6], toninho3: [-0.9, -27.0], helena3: [-1.6, -27.8], baltazar3: [1.7, -27.7] },
      { zefa3: { expr: r.seg === 1 ? (lt > z5 + 1.4 ? 'smile' : 'gentle') : r.seg === 2 ? 'gentle' : 'sad', L: beijo > 0.5 ? { sa: 60, ea: 30 } : 'hang', ex: { f: r.seg === 2 ? [1, -0.5] : [-0.8, -0.7], roll: -7 * beijo } },
        kaique3b: { expr: r.seg === 2 ? 'holdtears' : 'sad', ex: { f: [-0.8, 0.6], tears: r.seg === 2 ? 0.6 : 0 }, blink: r.seg === 2 && beijo > 0.6 }, toninho3: { expr: r.seg === 0 ? 'holdtears' : 'sad', ex: { f: [0.8, 0.9], tears: r.seg === 0 ? 0.3 : 0 } }, helena3: { expr: 'sad' }, baltazar3: { expr: 'stern' } }, [0, -1]);
    st.lights.push({ p: [0, 3.4, -26], c: '#fff2d0', i: 1.2, d: 7 }); st.dof = { focus: dist(r), cinf: 4 }; },
  separam(st, lt, Dd, t) { fundosBase(st, t, { luz: LUZ.corredorN }); st.cam = cam([[0.4, 3.4, -34.6], [0, 1.2, -22], 48], [[0.2, 3.2, -34.0], [0, 1.25, -22], 46], lt / Dd, { dur: Dd, h: 0.008 });
    const P = { toninho3: [-0.9, -27.0], helena3: [-1.6, -27.8], baltazar3: [1.7, -27.7], kaique3b: [0.9, -26.6] };
    Object.entries(P).forEach(([c, [x, z]], i) => { const k = cl((lt - 0.2 - i * 0.15) / 3.6); const w = run(t * 2.4 + i * 0.3); A(st, c, x * (1 - k * 0.4), z - k * 9, { ...BASE_O[c], ...w, expr: c === 'kaique3b' ? 'cry' : 'scared', look: c === 'kaique3b' ? 1 : undefined }, { f: [0, -1], y: bob(t * 2.4 + i * 0.3, 0.05), tears: c === 'kaique3b' ? 0.8 : 0 }); });
    const vira = ez(cl((lt - 1.4) / 0.8)); vo(st, 0, -26 + vira * 0.4, { expr: 'determined', R: 'hold' }, { f: vira > 0.5 ? [0, 1] : [0, -1] }); horda(st, t, { n: 18, z0: -12, anda: true, av: lt * 0.3 });
    st.lights.push({ p: [0, 3.4, -26], c: '#fff2d0', i: 1.2, d: 7 }); st.fade = ez((lt - (Dd - 0.5)) / 0.5) * 0.85; st.dof = { focus: 8, cinf: 1.2 }; },
  // ===== 4. A FRIGIDEIRA =====
  luta1(st, lt, Dd, t, sh) { fundosBase(st, t); const tH = le(sh, 'z06');
    const r = seq(lt, Dd, [[0, C([[1.5, 1.7, -20.3], [-0.1, 1.4, -24], 36], [[1.45, 1.68, -20.5], [-0.1, 1.4, -24], 34], { h: 0.005 })], [tH - 1.3, C([[2.4, 0.9, -23.2], [0, 1.35, -23.1], 42], [[2.3, 0.9, -23.15], [0, 1.35, -23.1], 40], { h: 0.006 })]]);
    st.cam = r; vo(st, 0, ZV, { expr: lt > tH - 1.0 ? 'angry' : 'determined', R: swing(lt, tH) }); vitima(st, 1, 'z_vip3', lt, tH, { de: [0.3, -19.4], ate: [0.05, -22.95], lado: -1 }); caidos(st, 1); horda(st, t, { av: 1.4 });
    tremer(st, lt - tH, 0.08); flashGolpe(st, lt - tH); st.dof = { focus: dist(r), cinf: 3 }; st.hud.push((g) => onoma(g, lt - tH, 'PÁ!', 600, 260, '#ffd23a', 0.1)); },
  luta2(st, lt, Dd, t, sh) { fundosBase(st, t); const tR = 2.9, tH = le(sh, 'z07') + 0.35;
    const r = seq(lt, Dd, [[0, C([[-2.1, 1.25, -25.6], [0, 1.35, -22.8], 38], [[-2.0, 1.25, -25.4], [0, 1.35, -22.8], 36], { h: 0.006 })], [tR - 0.4, C([[2.3, 0.55, -22.6], [0, 0.8, -22.9], 44], [[2.25, 0.55, -22.6], [0, 0.8, -22.9], 42], { h: 0.007 })]]);
    st.cam = r; const rast = lt > tR - 0.3 && lt < tR + 0.5; vo(st, 0, ZV, { expr: lt > tR - 0.4 ? 'effort' : 'smirk', R: lt > tH - 1 ? swing(lt, tH) : rast ? { sa: 40, ea: -30 } : 'hold', L: rast ? { sa: 50, ea: 20 } : 'hang' }, { f: [0, 1], roll: rast ? 8 : 0 });
    const d = lt - tR, u = cl(lt / (tR - 0.2)); const zx = lerp(-0.4, -0.1, ez(u)), zz = lerp(-19.8, -23.0, ez(u)); const k = ez(cl(d / 0.35));
    zomb(st, 2, zx + 0.2 * k, zz + 0.1 * k, d > 0 ? { expr: 'zumbiQuieto', L: { sa: 160, ea: 30 }, R: { sa: 150, ea: 40 }, dano: VIP_D } : { ...zw(2, t, 1.1), dano: VIP_D }, { c: 'z_polo', f: [0, -1], flip: false, roll: -86 * k, y: 0.2 * k, ground: 0 });
    if (d > 0 && d < 0.6) fxDust(st, t, zx, zz, 3, 6, 0.8); if (lt > tH && lt < tH + 0.9) { fxSplat(st, [zx, 0.35, zz], (lt - tH) / 0.9, 14, '#a8101c', 0.14, 2.2); fxBang(st, [zx, 0.4, zz], (lt - tH) / 0.3, 0.9); }
    caidos(st, 2); horda(st, t, { av: 1.6 }); tremer(st, d, 0.07); tremer(st, lt - tH, 0.06); flashGolpe(st, lt - tH, '#ffffff', 0.4); st.dof = { focus: dist(r), cinf: 3 };
    st.hud.push((g) => { onoma(g, d, 'TUM!', 520, 330, '#ff9a3a', -0.08); onoma(g, lt - tH, 'PÁ!', 760, 260, '#ffd23a', 0.12); }); },
  live1(st, lt, Dd, t) { fundosBase(st, t, { luz: LUZ.mercado }); const u = lt / Dd, kz = lerp(-40.5, -48.5, u), kx = 0.25;
    st.cam = CF(() => [[kx + 0.18, 1.42 + bob(t * 2.2, 0.04), kz - 0.78], [kx, 1.36, kz], 48], { h: 0.02, rollAmp: 3 })(u, lt, Dd);
    A(st, 'kaique3b', kx, kz, { expr: 'cry', ...run(t * 2.2), R: { sa: 100, ea: -20 }, propR: 'celular' }, { f: [0, -1], y: bob(t * 2.2, 0.05), tears: 1 });
    A(st, 'toninho3', -1.0, kz + 1.7, { expr: 'scared', ...run(t * 2.3 + 0.3) }, { f: [0, -1], y: bob(t * 2.3 + 0.3, 0.05) }); A(st, 'helena3', 0.9, kz + 2.6, { expr: 'scared', ...run(t * 2.1 + 0.6), propL: 'bolsa' }, { f: [0, -1], y: bob(t * 2.1 + 0.6, 0.05) });
    A(st, 'baltazar3', -0.3, kz + 3.8, { expr: 'stern', ...run(t * 2.0 + 0.1), propR: 'axe' }, { f: [0, -1], y: bob(t * 2.0 + 0.1, 0.05) }); st.dof = { focus: 0.8, cinf: 4 };
    st.hud.push((g) => liveK(g, lt)); },
  luta3(st, lt, Dd, t, sh) { fundosBase(st, t); const tH = le(sh, 'z08'), HS = [1.1, 2.0, 2.9];
    const r = seq(lt, Dd, [[0, C([[0.8, 1.6, -21.1], [0, 1.42, -24], 36], [[0.75, 1.6, -21.3], [0, 1.42, -24], 34], { h: 0.005 })], [2.6, C([[-2.4, 1.1, -23.4], [0, 1.4, -23.0], 40], [[-2.3, 1.1, -23.35], [0, 1.4, -23.0], 38], { h: 0.006 })]]);
    st.cam = r; let R = swing(lt, tH); for (const h of HS) { const d = lt - h; if (d > -0.35 && d < 0.3) R = { sa: d < 0 ? lerp(70, 150, (d + 0.35) / 0.35) : lerp(150, 70, d / 0.3), ea: 10 }; }
    vo(st, 0, ZV, { expr: 'effort', R }); const bat = HS.reduce((a, h) => a + (lt > h && lt < h + 0.2 ? 1 - (lt - h) / 0.2 : 0), 0);
    if (lt < tH) zomb(st, 3, 0.05, -22.95 + bat * 0.15, { expr: bat > 0.3 ? 'zumbiQuieto' : 'zumbiAtento', L: { sa: 120, ea: 20 }, R: { sa: 110, ea: 25 }, headTilt: Math.round(bat * 14), dano: VIP_D }, { c: 'z_capacete', f: [0, -1], flip: false });
    else vitima(st, 3, 'z_capacete', lt, tH, { de: [0.05, -22.95], ate: [0.05, -22.95], lado: -1 }); for (const h of HS) fxBang(st, [0.05, 1.75, -22.8], (lt - h) / 0.25, 0.7, '#ffffff');
    caidos(st, 3); horda(st, t, { av: 1.8 }); for (const h of HS) tremer(st, lt - h, 0.03); tremer(st, lt - tH, 0.08); flashGolpe(st, lt - tH); st.dof = { focus: dist(r), cinf: 3 };
    st.hud.push((g) => { HS.forEach((h, i) => onoma(g, lt - h, 'TÉIM!', 560 + i * 90, 250 + i * 20, '#ffffff', -0.1 + i * 0.1)); onoma(g, lt - tH, 'PÁ!', 680, 240, '#ffd23a', 0.08); }); },
  luta4(st, lt, Dd, t, sh) { fundosBase(st, t); const tH = le(sh, 'z09');
    const r = seq(lt, Dd, [[0, C([[0.95, 0.8, -25.2], [0.1, 1.5, -22.6], 38], [[0.9, 0.82, -25.0], [0.1, 1.5, -22.6], 36], { h: 0.005 })], [tH - 0.6, C([[2.4, 1.0, -23.6], [0, 1.4, -23.3], 40], [[2.35, 1.0, -23.55], [0, 1.4, -23.3], 38], { h: 0.006 })]]);
    st.cam = r; vo(st, 0, ZV, { expr: lt > tH - 1.2 ? 'angry' : 'smirk', R: swing(lt, tH) }); vitima(st, 4, 'z_ouro', lt, tH, { de: [0.6, -20.0], ate: [0.1, -22.95], lado: 1 });
    caidos(st, 4); horda(st, t, { av: 2.0 }); if (lt > tH && lt < tH + 0.6) fxGlow(st, [0.4, 1.4, -22.4], 0.4, '#ffe08a', 1 - (lt - tH) / 0.6); tremer(st, lt - tH, 0.08); flashGolpe(st, lt - tH);
    st.dof = { focus: dist(r), cinf: 3 }; st.hud.push((g) => onoma(g, lt - tH, 'PÁ!', 640, 250, '#ffd23a', -0.1)); },
  luta5(st, lt, Dd, t, sh) { fundosBase(st, t); const tH = le(sh, 'z10') + 0.05, tF = 0.55;
    const r = seq(lt, Dd, [[0, C([[1.55, 1.72, -20.4], [-0.1, 1.42, -24], 36], [[1.5, 1.7, -20.6], [-0.1, 1.42, -24], 34], { h: 0.005 })], [tH - 0.7, C([[-2.2, 1.1, -22.8], [0, 1.4, -23.2], 40], [[-2.15, 1.1, -22.75], [0, 1.4, -23.2], 38], { h: 0.006 })]]);
    st.cam = r; vo(st, 0, ZV, { expr: lt > tF + 0.1 ? 'angry' : 'shock', R: swing(lt, tH) }, { blink: lt > tF && lt < tF + 0.25 });
    vitima(st, 5, 'z_selfie', lt, tH, { de: [-0.4, -21.0], ate: [0.1, -22.9], lado: -1, p: { R: { sa: 150, ea: 10 }, propR: 'selfie' } });
    if (lt > tF && lt < tF + 0.1) { st.flash = 0.7; st.flashCol = '#ffffff'; } caidos(st, 5); horda(st, t, { av: 2.2 }); tremer(st, lt - tH, 0.08); flashGolpe(st, lt - tH);
    st.dof = { focus: dist(r), cinf: 3 }; st.hud.push((g) => { onoma(g, lt - tF, 'CLIC!', 420, 200, '#ffffff', -0.15); onoma(g, lt - tH, 'PÁ!', 720, 260, '#ffd23a', 0.1); }); },
  live2(st, lt, Dd, t) { fundosBase(st, t, { luz: LUZ.mercado }); const u = lt / Dd, kz = lerp(-49, -56.5, u), kx = -0.2;
    const r = seq(lt, Dd, [[0, CF(() => [[kx + 0.18, 1.42 + bob(t * 2.2, 0.04), kz - 0.8], [kx, 1.36, kz], 48], { h: 0.02, rollAmp: 3 })], [2.4, CF(() => [[-2.0, 1.2, kz - 3.6], [0, 1.2, kz], 46], { h: 0.01 })]]);
    st.cam = r; A(st, 'kaique3b', kx, kz, { expr: r.seg ? 'determined' : 'beam', ...run(t * 2.2), R: { sa: 100, ea: -20 }, propR: 'celular' }, { f: [0, -1], y: bob(t * 2.2, 0.05), tears: 0.6 });
    A(st, 'toninho3', -1.0, kz + 1.5, { expr: 'nervous', ...run(t * 2.3 + 0.3) }, { f: [0, -1], y: bob(t * 2.3 + 0.3, 0.05) }); A(st, 'helena3', 0.9, kz + 2.4, { expr: 'worried', ...run(t * 2.1 + 0.6), propL: 'bolsa' }, { f: [0, -1], y: bob(t * 2.1 + 0.6, 0.05) });
    A(st, 'baltazar3', -0.3, kz + 3.5, { expr: 'stern', ...run(t * 2.0 + 0.1), propR: 'axe' }, { f: [0, -1], y: bob(t * 2.0 + 0.1, 0.05) }); st.dof = { focus: r.seg ? 3.6 : 0.8, cinf: 4 };
    if (r.seg === 0) st.hud.push((g) => liveK(g, lt + 8, { title: 'VÓ ZEFA PRESIDENTE', viewers: 3.08e6 + lt * 12000, n: 10 + Math.floor(lt * 3) })); },
  cansa(st, lt, Dd, t, sh) { fundosBase(st, t); const z11 = lo(sh, 'z11');
    const r = seq(lt, Dd, [[0, C([[2.6, 1.6, -26.2], [-2.8, 1.2, -21.2], 44], [[2.4, 1.55, -25.8], [-2.8, 1.2, -21.2], 42], { h: 0.006 })], [z11 - 0.5, C([[-1.5, 1.32, -20.7], [-3.3, 1.3, -21.5], 36], [[-1.58, 1.32, -20.75], [-3.3, 1.3, -21.5], 33], { h: 0.003 })]]);
    st.cam = r; A(st, 'zefa3', -3.3, -21.5, { expr: lt > z11 ? 'worried' : 'effort', L: 'cross', R: 'hang', propR: 'pan', headTilt: -6 }, { f: [1, 0.4], roll: 6 });
    fxSweat(st, t, [-3.3, 1.45, -21.4]); fxDrip(st, t, [-3.05, 0.78, -21.3], 1.2); caidos(st, 6); horda(st, t, { av: -1.5, anda: false });
    st.lights.push({ p: [-2.6, 3, -22], c: '#ffb0a0', i: 1.0, d: 6 }); st.dof = { focus: dist(r), cinf: 4 }; },
  // ===== 5. O FRIGORÍFICO =====
  doca1(st, lt, Dd, t, sh) { fundosBase(st, t, { luz: LUZ.doca, cf: 0 }); const t2 = lo(sh, 't02'), b2 = lo(sh, 'b02');
    const r = seq(lt, Dd, [[0, C([[4.6, 1.7, -65.1], [-6, 1.4, -77], 50], [[4.4, 1.65, -65.4], [-6, 1.4, -77], 47], { h: 0.008 })], [t2 - 0.2, C([[2.9, 1.42, -67.1], [2.2, 1.38, -66.1], 34], [[2.88, 1.42, -67.0], [2.2, 1.38, -66.1], 31], { h: 0.004 })],
      [b2 - 1.2, C([[-8.6, 1.95, -78.2], [...SETS_TERMO()], 30], [[-8.7, 1.98, -78.5], [...SETS_TERMO()], 26], { h: 0.003 })]]);
    st.cam = r; const entra = ez(cl(lt / 1.6)); F.cf.abre(lt < 1.6 ? Math.sin(cl(lt / 1.6) * PI) * 0.9 : 0, 0, t);
    grupo(st, t, { helena3: [1.2, -66.2 + (1 - entra) * 2], toninho3: [2.2, -66.0 + (1 - entra) * 2.4], baltazar3: [0.6, -67.0 + (1 - entra) * 3], kaique3b: [3.0, -66.5 + (1 - entra) * 2.8] },
      { helena3: { expr: r.seg === 0 && lt > 2 ? 'determined' : 'worried', R: lt > 2.2 && r.seg === 0 ? 'point' : 'hang' }, toninho3: { expr: r.seg === 1 ? 'nervous' : 'scared', ex: { f: [-1, -0.5] } }, baltazar3: { expr: 'stern' }, kaique3b: { expr: 'scared' } }, [-0.6, -1]);
    docaZ(st, t); st.lights.push({ p: F.bauLuz(), c: '#7ad0ff', i: 3, d: 9 }); st.dof = { focus: dist(r), cinf: r.seg === 0 ? 1.5 : 4 };
    st.hud.push((g) => local(g, lt - 0.6, 'DOCA DE CARGA', '05h20 · baú frigorífico BOI BOM')); },
  caixinha(st, lt, Dd, t, sh) { fundosBase(st, t, { luz: LUZ.doca }); const t3e = le(sh, 't03');
    st.cam = cam([[3.45, 1.35, -64.9], [2.55, 1.25, -66.3], 36], [[3.4, 1.35, -65.0], [2.55, 1.25, -66.3], 33], lt / Dd, { dur: Dd, h: 0.004 });
    const deu = lt > t3e + 0.2; grupo(st, t, { helena3: [1.2, -66.2], toninho3: [2.2, -66.0], baltazar3: [0.6, -67.0], kaique3b: [3.0, -66.5] },
      { toninho3: { expr: deu ? 'determined' : 'nervous', R: deu ? 'holdUp' : 'hang', propR: deu ? 'caixinha' : null, ex: { f: [0.8, -0.4] } }, kaique3b: { expr: 'worried', L: deu ? 'hang' : 'hold', propL: deu ? null : 'caixinha', ex: { f: [-0.8, 0.4] } } }, [-0.6, -1]);
    docaZ(st, t); st.dof = { focus: dist(st.cam), cinf: 4 }; },
  joga(st, lt, Dd, t) { fundosBase(st, t, { luz: LUZ.doca }); st.cam = cam([[5.6, 3.7, -64.7], [-6.4, 0.8, -80], 52], [[5.2, 3.5, -65.4], [-6.8, 0.8, -81], 50], lt / Dd, { dur: Dd, h: 0.008 });
    const u = cl((lt - 0.5) / 0.75); F.caixinha.visible = lt > 0.5; const p0 = [2.3, 1.7, -66.1], p1 = [-7, 0.26, -84];
    if (lt > 0.5) { F.caixinha.position.set(lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) + Math.sin(u * PI) * 2.6, lerp(p0[2], p1[2], u)); F.caixinha.rotation.set(u * 9, u * 5, 0); }
    grupo(st, t, { helena3: [1.2, -66.2], toninho3: [2.2, -66.0], baltazar3: [0.6, -67.0], kaique3b: [3.0, -66.5] }, { toninho3: { expr: 'determined', R: lt < 0.5 ? 'holdUp' : { sa: 140, ea: -30 }, propR: lt < 0.5 ? 'caixinha' : null } }, [-0.6, -1]);
    const ua = cl((lt - 1.5) / 4.2); docaZ(st, t, { pos: (i, x, z) => paraBau(i, x, z, cl(ua - hs(i) * 0.15)), p: (i) => zd(i, t, 1.0), f: (i) => [-0.3, -1] });
    st.lights.push({ p: F.bauLuz(), c: '#7ad0ff', i: 3, d: 9 }); st.dof = { focus: 12, cinf: 1 }; },
  congela(st, lt, Dd, t) { fundosBase(st, t, { luz: LUZ.bau }); const r = seq(lt, Dd, [[0, C([[-7, 1.62, -80.9], [-7, 1.4, -88], 60], [[-7, 1.6, -81.3], [-7, 1.4, -88], 56], { h: 0.006 })],
      [3.6, C([[-6.75, 1.74, -82.4], [-7.1, 1.68, -83.4], 30], [[-6.78, 1.74, -82.5], [-7.1, 1.68, -83.4], 27], { h: 0.002 })]]);
    st.cam = r; F.caixinha.visible = true; F.caixinha.position.set(-7, 0.26, -84); F.caixinha.rotation.set(0, 0.6, 0); const rate = 1 - cl((lt - 0.8) / 3.4), gel = lt > 2.4;
    docaZ(st, t, { pos: (i) => [...BAU_P[i], 0.22], p: (i) => rate > 0.05 ? { ...zd(i, t * rate + i, 1.0), expr: rate > 0.4 ? 'zumbiDanca' : 'zumbiQuieto' } : { expr: 'zumbiQuieto', L: { sa: 140, ea: 25 }, R: { sa: 130, ea: 35 }, headTilt: Math.round((hs(i) - 0.5) * 16) },
      f: () => [0, 1], dano: () => (gel ? { gelo: 1 } : {}), tint: () => (gel ? '#d6ecff' : undefined) });
    for (let i = 0; i < 8; i++) if ((t * 0.7 + hs(i)) % 1 < 0.5) fxVapor(st, t + i, [BAU_P[i][0], 1.72, BAU_P[i][1] + 0.2], 3, 0.25, '#eef8ff', 0.5, 0.4, 0.3);
    st.lights.push({ p: [-7, 0.6, -84], c: '#3ad0ff', i: 1.4 + 0.6 * Math.sin(t * 9), d: 3 }, { p: [-7, 3.6, -86], c: '#9ad8ff', i: 2.2, d: 10 }); st.dof = { focus: dist(r), cinf: r.seg ? 4 : 2 }; },
  fecha(st, lt, Dd, t, sh) { const k = lt < 0.2 ? 1 : 1 - ez(cl((lt - 0.2) / 0.35)); fundosBase(st, t, { luz: LUZ.doca, bau: k });
    st.cam = cam([[-4.1, 1.5, -77.1], [-7, 1.6, -80.4], 44], [[-4.2, 1.5, -77.3], [-7, 1.6, -80.4], 41], lt / Dd, { dur: Dd, h: 0.005 }); tremer(st, lt - 0.55, 0.06);
    const b3 = lo(sh, 'b03'); A(st, 'baltazar3', -7.5, -79.5, { expr: lt > b3 ? 'smirk' : 'effort', L: lt < 0.7 ? 'point' : 'hip', R: lt < 0.7 ? 'point' : 'hang', propR: lt < 0.7 ? null : 'axe' }, { f: lt < b3 - 0.3 ? [0, -1] : [0.8, 0.6] });
    A(st, 'helena3', -3.4, -74.4, { expr: 'shock', L: 'hold', propL: 'bolsa' }, { f: [-1, -1] }); A(st, 'toninho3', -2.6, -73.2, { expr: lt > b3 + 1 ? 'smile' : 'shock' }, { f: [-1, -1] });
    if (lt > 0.55 && lt < 1.2) fxVapor(st, t, [-7, 1.4, -80.2], 8, 0.8, '#eef8ff', 0.7, 0.6, 1.2); st.dof = { focus: dist(st.cam), cinf: 3 }; st.hud.push((g) => onoma(g, lt - 0.55, 'BLAM!', 760, 240, '#ffffff', 0.1)); },
  bom(st, lt, Dd, t, sh) { const m2 = lo(sh, 'm02'); const zr0 = lerp(-118, DOCA2[2], ezo(cl(lt / 1.6))) + (lt > 1.6 ? Math.sin((lt - 1.6) * 30) * 0.06 * Math.exp(-(lt - 1.6) * 6) : 0);
    fundosBase(st, t, { luz: LUZ.doca, bau: 0, sau: [7, YP, zr0, PI / 2], luzes: 2, vidro: lt > m2 - 0.6 ? 1 : 0 });
    const r = seq(lt, Dd, [[0, C([[5.3, 1.5, -71.2], [7, 1.3, -86], 50], [[5.1, 1.45, -71.4], [7, 1.3, -86], 48], { h: 0.006 })], [m2 - 0.5, CF(() => { const p = cw(1.9, 2.85, -1.0); return [[p[0] - 1.9, p[1] + 0.1, p[2] + 0.9], p, 32]; }, { h: 0.004 })]]);
    st.cam = r; tremer(st, lt - 1.6, 0.12); if (lt > 1.6 && lt < 2.4) fxDust(st, t, 7, -80.6, 2, 6, 1.2, 0);
    if (r.seg === 1) { const p = cw(1.9, 2.12, -1.12); A(st, 'mari3', p[0], p[2], { pose: 'sit', expr: 'smugsmile', L: 'hang', R: { sa: 150, ea: 10 } }, { y: p[1], ground: p[1], blob: false, f: [-1, 0] }); }
    grupo(st, t, { helena3: [3.2, -73.4], toninho3: [3.9, -72.4], kaique3b: [2.7, -72.6] }, { helena3: { expr: 'shock' }, toninho3: { expr: lt > 2 ? 'beam' : 'shock' }, kaique3b: { expr: lt > 2 ? 'beam' : 'shock' } }, [0.4, -1]);
    st.dof = { focus: dist(r), cinf: 3 }; st.hud.push((g) => onoma(g, lt - 1.6, 'BÔÔÔM!', 640, 250, '#ffd23a', -0.06)); },
  cade(st, lt, Dd, t) { fundosBase(st, t, { luz: LUZ.doca, bau: 0, sau: DOCA2 }); st.cam = cam([[4.5, 1.45, -69.4], [5.0, 1.38, -71.0], 34], [[4.52, 1.45, -69.5], [5.0, 1.38, -71.0], 31], lt / Dd, { dur: Dd, h: 0.003 });
    A(st, 'toninho3', 5.0, -71.0, { expr: lt > 1.2 ? 'worried' : 'smile' }, { f: [-0.6, 1], la: lt > 0.8 ? [0, -64] : undefined }); A(st, 'kaique3b', 5.8, -72.0, { expr: 'worried' }, { f: [-1, 1] }); st.dof = { focus: dist(st.cam), cinf: 4 }; },
  vidro(st, lt, Dd, t) { fundosBase(st, t, { luz: LUZ.mercado, bau: 0, sau: DOCA2 }); st.cam = cam([[0.15, 1.62, -64.42], [0.4, 1.3, -50], 30], [[0.15, 1.62, -64.38], [0.3, 1.3, -50], 26], lt / Dd, { dur: Dd, h: 0.003 }); st.cam.near = 0.05;
    const vz = lerp(-44.5, -48, lt / Dd); A(st, 'zefa3', 0.3, vz, { expr: 'effort', ...run(t * 2.4), R: { sa: 60, ea: -40 }, propR: 'pan' }, { f: [0, -1], y: bob(t * 2.4, 0.05) });
    for (let i = 0; i < 10; i++) zomb(st, 150 + i, -1.4 + (i % 4) * 0.9, vz + 2.6 + Math.floor(i / 4) * 1.4 + hs(i), { ...zr(i, t, 2.4), dano: VIP_D }, { c: HC[i % HC.length], f: [0, -1], flip: false });
    st.dof = { focus: 18, cinf: 0.6 }; st.hud.push((g) => aramado(g)); },
  corre(st, lt, Dd, t) { fundosBase(st, t, { luz: LUZ.mercado, bau: 0, sau: DOCA2 }); const vz = lerp(-46, -60.5, lt / Dd), vx = 0.25 * Math.sin(lt * 1.3);
    st.cam = CF(() => [[0.6, 1.25, vz - 3.4], [vx, 1.25, vz + 1.5], 46], { h: 0.02, rollAmp: 2 })(lt / Dd, lt, Dd);
    A(st, 'zefa3', vx, vz, { expr: 'effort', ...run(t * 2.5), R: { sa: 60, ea: -40 }, propR: 'pan' }, { f: [0, -1], y: bob(t * 2.5, 0.05) }); fxSweat(st, t, [vx, 1.5, vz]);
    const PF = F.paletesFarinha; for (let i = 0; i < 11; i++) { const zz = vz + 2.4 + Math.floor(i / 4) * 1.3 + hs(i) * 0.6, xx = -1.5 + (i % 4) * 1.0 + (hs(i + 4) - 0.5) * 0.4; const branco = PF.some(([, pz]) => zz < pz + 0.6);
      zomb(st, 160 + i, xx, zz, { ...zr(i, t, 2.5), dano: branco ? { ...VIP_D, farinha: 1 } : VIP_D }, { c: HC[i % HC.length], f: [0, -1], flip: false, tint: branco ? '#f4f0e8' : undefined }); }
    PF.forEach(([px, pz], k) => { const te = (pz - -46) / (-60.5 - -46) * Dd + 0.5; const d = lt - te; if (d > 0 && d < 2.6) { fxSmoke(st, d, px, pz, 18, 3.2, '#f6f2ea', 0.35, 0.4, 0.25); fxSplat(st, [px, 1.0, pz], d / 1.2, 22, '#ffffff', 0.22, 3.0); } });
    st.dof = { focus: 3.4, cinf: 3 }; },
  porta(st, lt, Dd, t, sh) { const z12 = lo(sh, 'z12'); const ab = lt < 0.2 ? 0 : lt < 0.45 ? ez((lt - 0.2) / 0.25) : lt < 0.9 ? 1 - ez((lt - 0.45) / 0.45) : 0.03 + 0.03 * Math.abs(Math.sin(lt * 4));
    fundosBase(st, t, { luz: LUZ.doca, bau: 0, sau: DOCA2, cf: ab, tremor: lt > 0.9 ? 1 : 0 });
    const r = seq(lt, Dd, [[0, C([[1.9, 1.4, -66.9], [0, 1.3, -64.2], 44], [[1.85, 1.4, -66.8], [0, 1.3, -64.2], 42], { h: 0.006 })], [z12 - 0.2, C([[0.35, 1.32, -65.5], [0, 1.35, -64.4], 32], [[0.33, 1.32, -65.45], [0, 1.35, -64.4], 29], { h: 0.004 })]]);
    st.cam = r; const entra = cl((lt - 0.2) / 0.6), vz = lerp(-63.2, -64.9, ez(entra)) + (lt > 0.8 ? lerp(0, 0.55, ez(cl((lt - 0.8) / 0.3))) : 0);
    A(st, 'zefa3', 0, vz, { expr: lt > z12 ? 'scream' : 'effort', ...(lt < 0.8 ? run(t * 2.5) : {}), L: lt > 0.8 ? { sa: 60, ea: 10 } : undefined, R: lt > 0.8 ? { sa: 50, ea: 10 } : { sa: 60, ea: -40 }, propR: 'pan' }, { f: lt < 0.8 ? [0, -1] : [0, -1], roll: lt > 0.9 ? Math.sin(t * 29) * 1.5 : 0 });
    grupo(st, t, { helena3: [1.6, -67.2], toninho3: [2.6, -66.8], baltazar3: [0.9, -68.0], kaique3b: [3.3, -67.6] }, { helena3: { expr: 'shock' }, toninho3: { expr: 'shock' }, baltazar3: { expr: 'determined' }, kaique3b: { expr: 'shock' } }, [-0.4, 1]);
    for (const tb of [z12 + 0.1, z12 + 1.0]) tremer(st, lt - tb, 0.05); fxSmoke(st, t, 0, -63.6, 6, 1.6, '#f6f2ea', 0.5, 0.6, 0.2); st.dof = { focus: dist(r), cinf: 3 }; },
  // ===== 6. O CORAÇÃO =====
  escorrega(st, lt, Dd, t, sh) { const b4 = lo(sh, 'b04'), BAT = [0.3, 1.15, 2.0, 2.9, 3.8, b4 + 0.6]; const bat = BAT.reduce((a, b) => a + (lt > b && lt < b + 0.3 ? 1 - (lt - b) / 0.3 : 0), 0);
    fundosBase(st, t, { luz: LUZ.docaTriste, bau: 0, sau: DOCA2, cf: 0.03 + 0.05 * bat, tremor: 0.4 + bat });
    const r = seq(lt, Dd, [[0, C([[0.25, 1.33, -65.45], [0, 1.3, -64.4], 32], [[0.24, 1.2, -65.4], [0, 1.0, -64.4], 30], { h: 0.003 })], [2.9, C([[2.4, 1.3, -67.4], [0.3, 0.8, -64.5], 42], [[2.3, 1.25, -67.2], [0.3, 0.8, -64.5], 40], { h: 0.005 })]]);
    st.cam = r; const desce = ez(cl((lt - 1.6) / 1.2));
    if (lt < 2.8) A(st, 'zefa3', 0.05 * desce, -64.45, { expr: lt > 1.4 ? 'worried' : 'effort', L: { sa: 50 - desce * 30, ea: 10 }, R: { sa: 40, ea: 10 }, propR: 'pan', headTilt: Math.round(desce * 10) }, { f: [0, -1], y: -0.42 * desce, ground: 0, roll: bat * 1.5 });
    else { A(st, 'zefa3', 0.75, -64.6, { pose: 'sit', expr: 'sleepy', L: 'cross', R: 'hang', headTilt: 12 }, { f: [0, -1], y: 0.02, ground: 0 }); panColo(); }
    if (lt > b4 - 1.4) { const k = ez(cl((lt - (b4 - 1.4)) / 1.0)); A(st, 'baltazar3', lerp(1.4, -0.2, k), lerp(-67.4, -64.4, k), { expr: lt > b4 ? 'effort' : 'determined', ...(k < 1 ? run(t * 2.4) : { L: { sa: 55, ea: 15 }, R: { sa: 55, ea: 15 } }), propR: null }, { f: k < 1 ? [-0.4, 1] : [0, -1], roll: bat * 2 }); }
    for (const b of BAT) tremer(st, lt - b, 0.04); st.dof = { focus: dist(r), cinf: 4 }; },
  chao(st, lt, Dd, t, sh) { const bat = ((t * 1.2) % 1) < 0.15 ? 1 : 0; fundosBase(st, t, { luz: LUZ.docaTriste, bau: 0, sau: DOCA2, cf: 0.03 + 0.05 * bat, tremor: 0.5 + bat }); panColo(); const k4 = lo(sh, 'k04');
    const r = seq(lt, Dd, [[0, C([[2.9, 1.3, -67.3], [0.9, 0.7, -64.8], 42], [[2.8, 1.28, -67.1], [0.9, 0.7, -64.8], 40], { h: 0.005 })], [k4 + 0.8, C([[0.5, 1.2, -68.0], [1.85, 1.1, -65.9], 38], [[0.53, 1.2, -67.9], [1.85, 1.1, -65.9], 35], { h: 0.004 })]]);
    st.cam = r; A(st, 'zefa3', 0.75, -64.6, { pose: 'sit', expr: 'sleepy', L: 'cross', R: 'hang', headTilt: 12 }, { f: [0, -1], y: 0.02, ground: 0 });
    A(st, 'toninho3', 1.3, -65.1, { pose: 'sit', expr: 'cry', L: 'hold', R: 'hang' }, { f: [-0.7, 0.5], y: 0.28, ground: 0, tears: 0.8 });
    const chega = ez(cl(lt / 1.2)); A(st, 'kaique3b', lerp(4.0, 1.85, chega), lerp(-67.8, -65.9, chega), { expr: 'cry', ...(chega < 1 ? run(t * 2.4) : {}), R: { sa: 70, ea: -20 }, propR: 'celular' }, { f: [-0.6, 0.6], tears: 1 });
    A(st, 'baltazar3', -0.2, -64.4, { expr: 'effort', L: { sa: 55, ea: 15 }, R: { sa: 55, ea: 15 }, propR: null }, { f: [0, -1], roll: bat * 2 }); A(st, 'helena3', 2.6, -66.8, { expr: 'sad', L: 'hold', propL: 'bolsa' }, { f: [-1, 1] });
    tremer(st, bat ? 0.05 : 1, 0.03); st.dof = { focus: dist(r), cinf: 4 }; },
  pulso(st, lt, Dd, t) { const bat = ((t * 1.1) % 1) < 0.15 ? 1 : 0; fundosBase(st, t, { luz: LUZ.docaTriste, bau: 0, sau: DOCA2, cf: 0.03 + 0.04 * bat, tremor: 0.4 + bat }); panColo();
    st.cam = cam([[0.05, 1.0, -66.4], [0.95, 0.78, -64.85], 34], [[0.08, 0.98, -66.3], [0.95, 0.78, -64.85], 31], lt / Dd, { dur: Dd, h: 0.003 });
    A(st, 'zefa3', 0.75, -64.6, { pose: 'sit', expr: 'sleepy', L: 'cross', R: 'hang', headTilt: 14 }, { f: [0, -1], y: 0.02, ground: 0 });
    const nao = lt > 1.8 && lt < 3.4 ? Math.round(Math.sin((lt - 1.8) * 9) * 8) : 0; A(st, 'helena3', 1.25, -65.1, { pose: 'sit', expr: lt > 1.6 ? 'sad' : 'worried', R: { sa: 70, ea: 30 }, L: 'hang', headTilt: nao }, { f: [-0.7, 0.5], y: 0.28, ground: 0, tears: lt > 2.4 ? 0.3 : 0 });
    A(st, 'toninho3', 2.0, -65.7, { pose: 'sit', expr: 'cry', L: 'hold', R: 'hang' }, { f: [-0.7, 0.5], y: 0.28, ground: 0, tears: 1 }); st.dof = { focus: dist(st.cam), cinf: 4 }; },
  culpa(st, lt, Dd, t, sh) { fundosBase(st, t, { luz: LUZ.docaTriste, bau: 0, sau: DOCA2, cf: 0.03, tremor: 0.4 }); panColo(); const z13e = le(sh, 'z13'), z14 = lo(sh, 'z14');
    const r = seq(lt, Dd, [[0, C([[1.05, 0.95, -66.3], [0.75, 0.82, -64.6], 30], [[1.02, 0.95, -66.2], [0.75, 0.82, -64.6], 27], { h: 0.002 })], [z13e + 0.2, C([[1.0, 1.25, -67.4], [1.85, 1.12, -65.9], 32], [[1.03, 1.25, -67.3], [1.85, 1.12, -65.9], 29], { h: 0.003 })],
      [z14 - 0.15, C([[1.05, 0.95, -66.25], [0.75, 0.82, -64.6], 28], [[1.02, 0.95, -66.15], [0.75, 0.82, -64.6], 25], { h: 0.002 })]]);
    st.cam = r; A(st, 'zefa3', 0.75, -64.6, { pose: 'sit', expr: lt > z14 + 2 ? 'sadsmile' : 'gentle', L: 'cross', R: 'hang', headTilt: 12 }, { f: [0, -1], y: 0.02, ground: 0 });
    A(st, 'kaique3b', 1.85, -65.9, { expr: 'cry', R: 'hold', propR: 'celular' }, { f: [-0.6, 0.6], tears: 1 }); A(st, 'toninho3', 1.3, -65.1, { pose: 'sit', expr: 'cry', L: 'hold', R: 'hang' }, { f: [-0.7, 0.5], y: 0.28, ground: 0, tears: 1 });
    st.dof = { focus: dist(r), cinf: 5 }; },
  desliga(st, lt, Dd, t, sh) { fundosBase(st, t, { luz: LUZ.docaTriste, bau: 0, sau: DOCA2, cf: 0.03, tremor: 0.3 }); panColo(); const k5 = lo(sh, 'k05');
    const r = seq(lt, Dd, [[0, C([[1.05, 0.95, -66.25], [0.75, 0.82, -64.6], 28], [[1.02, 0.95, -66.15], [0.75, 0.82, -64.6], 25], { h: 0.002 })], [k5 - 1.2, C([[1.92, 1.3, -66.55], [1.85, 1.22, -65.9], 46], [[1.92, 1.3, -66.5], [1.85, 1.22, -65.9], 44], { h: 0.006 })]]);
    st.cam = r; A(st, 'zefa3', 0.75, -64.6, { pose: 'sit', expr: 'gentle', L: 'cross', R: 'hang', headTilt: 12 }, { f: [0, -1], y: 0.02, ground: 0 });
    A(st, 'kaique3b', 1.85, -65.9, { expr: r.seg ? 'holdtears' : 'cry', R: r.seg ? { sa: 100, ea: -20 } : 'hold', propR: 'celular' }, { f: r.seg ? [0.1, -1] : [-0.6, 0.6], tears: 1 });
    A(st, 'toninho3', 1.3, -65.1, { pose: 'sit', expr: 'cry', L: 'hold', R: 'hang' }, { f: [-0.7, 0.5], y: 0.28, ground: 0, tears: 1 }); st.dof = { focus: dist(r), cinf: 5 };
    if (r.seg === 1) st.hud.push((g) => liveK(g, lt, { title: 'VÓ ZEFA', list: CHAT_T, n: 4 + Math.floor(r.sl * 2), viewers: 3.1e6, hearts: 4 })); },
  encerrada(st, lt, Dd, t) { fundosBase(st, t, { luz: LUZ.docaTriste, bau: 0, sau: DOCA2 }); st.cam = { pos: [1.92, 1.3, -66.5], look: [1.85, 1.22, -65.9], fov: 44 }; st.hud.push((g) => encerrada(g, lt / Dd)); },
  tapioca(st, lt, Dd, t, sh) { fundosBase(st, t, { luz: LUZ.docaTriste, bau: 0, sau: DOCA2, cf: 0.03, tremor: 0.3 }); panColo(); const t5 = lo(sh, 't05'), z17 = lo(sh, 'z17'), z18 = lo(sh, 'z18');
    const VO = (u) => C([[1.1, 0.95, -66.3], [0.75, 0.82, -64.6], 28], [[1.07, 0.95, -66.2], [0.75, 0.82, -64.6], 25], { h: 0.002 }); const TO = C([[0.35, 1.05, -66.3], [1.3, 0.95, -65.1], 30], [[0.38, 1.05, -66.2], [1.3, 0.95, -65.1], 27], { h: 0.002 });
    const r = seq(lt, Dd, [[0, VO()], [t5 - 0.25, TO], [z17 - 0.2, VO()], [z18 - 0.2, C([[0.1, 1.1, -66.8], [1.0, 0.82, -64.85], 36], [[0.15, 1.05, -66.6], [1.0, 0.82, -64.85], 33], { h: 0.003 })]]);
    st.cam = r; A(st, 'zefa3', 0.75, -64.6, { pose: 'sit', expr: lt > z17 ? 'sadsmile' : 'gentle', L: lt > z18 ? { sa: 50, ea: 40 } : 'cross', R: 'hang', headTilt: 12 }, { f: [0, -1], y: 0.02, ground: 0, blink: lt > z18 + 2.6 });
    A(st, 'toninho3', 1.3, -65.1, { pose: 'sit', expr: r.seg === 1 ? 'cry' : 'holdtears', L: 'hold', R: 'hang' }, { f: [-0.7, 0.5], y: 0.28, ground: 0, tears: 1 });
    A(st, 'kaique3b', 1.85, -65.9, { expr: 'cry', R: 'hang' }, { f: [-0.6, 0.6], tears: 1 }); st.dof = { focus: dist(r), cinf: 5 }; },
  solta(st, lt, Dd, t) { fundosBase(st, t, { luz: LUZ.docaTriste, bau: 0, sau: DOCA2, cf: 0.03, tremor: lt > 2.5 ? 0.3 : 0 });
    const r = seq(lt, Dd, [[0, C([[0.3, 0.75, -65.7], [0.95, 0.2, -64.85], 38], [[0.33, 0.72, -65.62], [0.95, 0.18, -64.85], 35], { h: 0.002 })], [2.6, C([[-0.6, 1.3, -67.4], [1.4, 0.6, -65.0], 46], [[-0.45, 1.25, -67.1], [1.4, 0.6, -65.0], 43], { h: 0.003 })]]);
    st.cam = r; const caiu = lt > 1.2, pega = lt > 3.8; panColo(ez(cl((lt - 1.0) / 0.25))); F.panela.visible = !pega;
    A(st, 'zefa3', 0.75, -64.6, { pose: 'sit', expr: 'gentle', L: 'cross', R: caiu ? { sa: 25, ea: 10 } : 'hang', headTilt: caiu ? 22 : 12 }, { f: [0, -1], y: 0.02, ground: 0, blink: caiu });
    A(st, 'toninho3', 1.3, -65.1, { pose: 'sit', expr: 'cry', L: 'hold', R: 'hang' }, { f: [-0.7, 0.5], y: 0.28, ground: 0, tears: 1 });
    A(st, 'kaique3b', pega ? 2.3 : 1.85, pega ? -64.95 : -65.9, { pose: pega ? 'sit' : undefined, expr: 'cry', R: pega ? 'cross' : 'hang', L: pega ? 'cross' : 'hang', propR: pega ? 'pan' : null }, { f: [-0.6, 0.6], tears: 1, y: pega ? 0.28 : 0, ground: 0 });
    A(st, 'helena3', 3.4, -65.3, { expr: 'sad', L: 'hold', propL: 'bolsa', R: 'hang' }, { f: [-1, 0.15], tears: 0.4 }); A(st, 'baltazar3', -0.2, -64.4, { expr: 'sad', L: { sa: 55, ea: 15 }, R: { sa: 55, ea: 15 }, propR: null }, { f: [0, -1] }); st.dof = { focus: dist(r), cinf: 4 }; },
  lenco2(st, lt, Dd, t) { fundosBase(st, t, { luz: LUZ.docaTriste, bau: 0, sau: DOCA2, cf: 0.03, tremor: 0.3 });
    const r = seq(lt, Dd, [[0, C([[-0.05, 1.1, -66.3], [1.0, 0.8, -64.9], 36], [[0.1, 1.05, -66.1], [1.0, 0.8, -64.9], 33], { h: 0.002 })], [6.2, C([[2.3, 3.9, -67.9], [0.8, 0.4, -64.8], 44], [[2.2, 3.6, -67.6], [0.8, 0.4, -64.8], 42], { h: 0.003 })],
      [10.6, C([[3.0, 1.45, -67.0], [1.4, 0.85, -65.1], 40], [[2.95, 1.43, -66.9], [1.4, 0.85, -65.1], 37], { h: 0.002 })]]);
    st.cam = r; const tirou = lt > 1.6, cobre = lt > 6.6, amarrou = lt > 11.4;
    if (!cobre) A(st, tirou ? 'zefa3L' : 'zefa3', 0.75, -64.6, { pose: 'sit', expr: 'gentle', L: 'cross', R: 'hang', headTilt: 22 }, { f: [0, -1], y: 0.02, ground: 0, blink: true });
    F.manto.visible = cobre; F.manto.position.set(0.75, 0, -64.75); F.manto.rotation.set(0, PI, 0); F.manto.scale.setScalar(cobre ? 1 : 0.01);
    const brac = lt > 0.6 && lt < 1.6 ? 'up' : lt > 5.8 && lt < 6.8 ? 'point' : lt > 10.8 && lt < 11.6 ? 'cross' : 'hang';
    A(st, amarrou ? 'toninho3L' : 'toninho3', 1.3, -65.1, { pose: 'sit', expr: 'cry', L: brac, R: tirou && !amarrou && brac === 'hang' ? 'hold' : brac, propR: tirou && !amarrou ? 'lenco' : null }, { f: [-0.7, 0.5], y: 0.28, ground: 0, tears: 1 });
    A(st, 'kaique3b', 2.3, -64.95, { pose: 'sit', expr: 'cry', R: 'cross', L: 'cross', propR: 'pan' }, { f: [-1, 0.2], tears: 1, y: 0.28, ground: 0 });
    A(st, 'helena3', 3.4, -65.3, { expr: 'sad', L: 'hold', propL: 'bolsa', R: 'hang' }, { f: [-1, 0.15], tears: 0.4 }); A(st, 'baltazar3', -0.2, -64.4, { expr: 'sad', L: { sa: 55, ea: 15 }, R: { sa: 55, ea: 15 }, propR: null }, { f: [0, -1] });
    st.dof = { focus: dist(r), cinf: 4 }; },
  // ===== 7. DEZ MINUTOS =====
  vamos(st, lt, Dd, t) { const bat = ((t * 1.3) % 1) < 0.15 ? 1 : 0; fundosBase(st, t, { luz: LUZ.doca, bau: 0, sau: DOCA2, cf: 0.04 + 0.05 * bat, tremor: 0.6 + bat });
    st.cam = cam([[1.6, 1.8, -71.0], [1.6, 1.0, -65.6], 50], [[1.7, 1.75, -70.6], [1.6, 1.0, -65.6], 48], lt / Dd, { dur: Dd, h: 0.006 }); F.manto.visible = true; F.manto.position.set(0.75, 0, -64.75); F.manto.rotation.set(0, PI, 0); F.manto.scale.setScalar(1);
    const mk = ez(cl(lt / 1.8)); A(st, 'mari3', lerp(7, 4.2, mk), lerp(-77, -67.6, mk), { expr: 'determined', ...(mk < 1 ? run(t * 2.4) : {}), R: mk >= 1 ? 'point' : undefined }, { f: mk < 1 ? [-0.4, 1] : [-1, 0.6] });
    const beija = lt > 1.0 && lt < 2.6; A(st, 'toninho3L', beija ? 1.0 : 1.5, beija ? -65.0 : -65.6, { expr: beija ? 'cry' : 'determined' }, { f: [-0.7, 0.7], roll: beija ? -14 : 0, tears: 0.8 });
    A(st, 'kaique3b', 2.2, -66.4, { expr: 'holdtears', R: 'cross', L: 'cross', propR: 'pan' }, { f: [0.4, -1], tears: 0.8 }); A(st, 'helena3', 2.8, -67.2, { expr: 'determined', L: 'hold', propL: 'bolsa', R: 'hang' }, { f: [0.6, -1] });
    A(st, 'baltazar3', -0.2, -64.4, { expr: 'effort', L: { sa: 55, ea: 15 }, R: { sa: 55, ea: 15 }, propR: null }, { f: [0, -1], roll: bat * 2 }); st.dof = { focus: dist(st.cam), cinf: 3 }; },
  tres(st, lt, Dd, t, sh) { const bat = ((t * 1.6) % 1) < 0.15 ? 1 : 0; fundosBase(st, t, { luz: LUZ.doca, bau: 0, sau: DOCA2, cf: 0.05 + 0.06 * bat, tremor: 0.8 + bat });
    st.cam = cam([[-1.15, 1.6, -65.7], [-0.2, 1.55, -64.4], 36], [[-1.1, 1.6, -65.6], [-0.2, 1.55, -64.4], 32], lt / Dd, { dur: Dd, h: 0.004 }); F.manto.visible = true; F.manto.position.set(0.75, 0, -64.75); F.manto.rotation.set(0, PI, 0); F.manto.scale.setScalar(1);
    A(st, 'baltazar3', -0.2, -64.4, { expr: 'effort', L: { sa: 55, ea: 15 }, R: { sa: 55, ea: 15 }, propR: null }, { f: [0, -1], roll: bat * 2, la: [-2, -66] }); tremer(st, bat ? 0.05 : 1, 0.03); st.dof = { focus: dist(st.cam), cinf: 4 }; },
  explode(st, lt, Dd, t) { const ab = ez(cl((lt - 0.1) / 0.15)); fundosBase(st, t, { luz: LUZ.doca, bau: 0, sau: DOCA2, cf: ab, tremor: 0 });
    st.cam = cam([[1.6, 0.6, -69.6], [0, 1.4, -64], 48], [[1.8, 0.55, -70.4], [0, 1.4, -64], 50], lt / Dd, { dur: Dd, h: 0.03, rollAmp: 3 }); tremer(st, lt - 0.1, 0.12); flashGolpe(st, lt - 0.1, '#ffffff', 0.5);
    F.manto.visible = true; F.manto.position.set(0.75, 0, -64.75); F.manto.rotation.set(0, PI, 0); F.manto.scale.setScalar(1);
    const bk = ez(cl(lt / 1.2)); A(st, 'baltazar3', lerp(-0.2, 3.4, bk), lerp(-64.4, -68.6, bk), { expr: 'scream', ...run(t * 2.6) }, { f: [0.7, -1] });
    for (let i = 0; i < 12; i++) { const k = cl((lt - 0.15 - hs(i) * 0.9) / 2.4); if (k <= 0) continue; const x = lerp(0, -2.4 + (i % 5) * 1.2, k), z = lerp(-63.8, -66 - k * 3 - hs(i) * 2, k);
      zomb(st, 600 + i, x, z, { ...zr(i, t, 2.6), dano: { ...VIP_D, farinha: i % 2 } }, { c: HC[i % HC.length], f: [0, -1], flip: false, tint: i % 2 ? '#f4f0e8' : undefined, y: bob(t * 2.6 + hs(i), 0.05) }); }
    fxSplat(st, [0, 1.5, -64.2], (lt - 0.1) * 1.5, 20, '#c03a30', 0.12, 4); st.dof = { focus: 4, cinf: 2 }; st.hud.push((g) => onoma(g, lt - 0.1, 'KRÁÁ!', 640, 220, '#ff5a3a', -0.05)); },
  mordida(st, lt, Dd, t) { fundosBase(st, t, { luz: LUZ.doca, bau: 0, sau: DOCA2, cf: 1 });
    const r = seq(lt, Dd, [[0, C([[3.5, 1.5, -76.3], [6.8, 1.2, -80.0], 40], [[3.6, 1.5, -76.5], [6.8, 1.2, -80.0], 38], { h: 0.01, rollAmp: 2 })], [1.25, C([[4.4, 1.75, -79.0], [6.85, 1.6, -79.35], 38], [[4.5, 1.75, -79.02], [6.85, 1.6, -79.35], 35], { h: 0.008 })],
      [2.2, C([[3.6, 1.7, -75.6], [6.9, 1.3, -80.4], 42], [[3.5, 1.7, -75.4], [6.9, 1.4, -80.6], 40], { h: 0.01, rollAmp: 2 })]]);
    st.cam = r; const pula = ez(cl((lt - 0.25) / 0.6)), sobe = ez(cl((lt - 3.1) / 0.9)); const bx = lerp(6.2, 7.0, pula), bz = lerp(-78.4, -79.7, pula) - sobe * 1.4, by = pula * 0.55 + sobe * 0.45;
    const mordeu = lt > 1.35; A(st, 'baltazar3', bx, bz, { expr: lt > 1.3 && lt < 2.2 ? 'scream' : lt > 2.2 && lt < 2.6 ? 'angry' : 'effort', ...(pula < 0.3 ? run(t * 2.6) : {}), R: lt > 2.2 && lt < 2.6 ? 'point' : { sa: 150, ea: 10 }, L: { sa: 160, ea: 0 }, propR: null }, { f: [0.3, -1], y: by, ground: by });
    const solto = lt > 2.35, lu = ez(cl((lt - 0.9) / 0.45)), ks = ez(cl((lt - 2.35) / 0.4)); zomb(st, 650, solto ? lerp(6.72, 5.6, ks) : lerp(6.45, 6.72, lu), solto ? lerp(-78.95, -77.6, ks) : lerp(-78.2, -78.95, lu), solto ? { expr: 'zumbiQuieto', L: { sa: 150, ea: 30 }, R: { sa: 120, ea: 40 }, dano: DOC_D } : { expr: 'zumbiAtento', L: { sa: 90, ea: 0 }, R: { sa: 80, ea: 10 }, dano: DOC_D },
      { c: 'z_doca1', f: [0.5, -1], flip: false, roll: solto ? 80 * ez(cl((lt - 2.35) / 0.4)) : 0, y: solto ? 0.2 : 0, ground: 0 });
    for (let i = 0; i < 6; i++) zomb(st, 660 + i, 0.6 + (i % 3) * 1.1, -73.0 - Math.floor(i / 3) * 1.4 - Math.min(lt, 2) * 0.6, { ...zr(i, t, 2.4), dano: VIP_D }, { c: HC[i % HC.length], f: [0.6, -1], flip: false });
    A(st, 'toninho3L', 7.3, -81.4, { expr: 'determined', R: lt > 2.8 ? { sa: 30, ea: 10 } : 'hang', L: 'hang' }, { f: [0, 1], y: 1.0, ground: 1.0 });
    if (mordeu && lt < 2.6) { fxSplat(st, [6.9, 1.25, -79.5], (lt - 1.35) / 1.0, 26, '#a8101c', 0.16, 2.8); fxSplat(st, [6.9, 1.25, -79.5], (lt - 1.4) / 0.8, 12, '#e8303a', 0.1, 3.2); } if (lt > 1.6) fxDrip(st, t, [bx + 0.25, by + 0.9, bz], 1.6);
    flashGolpe(st, lt - 1.35, '#ff2a2a', 0.28); tremer(st, lt - 1.35, 0.1); tremer(st, lt - 2.3, 0.08); st.dof = { focus: dist(r), cinf: 3 };
    st.hud.push((g) => { onoma(g, lt - 1.35, 'CRAC!', 700, 240, '#ff3a3a', 0.08); onoma(g, lt - 2.3, 'POU!', 560, 300, '#ffd23a', -0.1); }); },
  sai(st, lt, Dd, t) { const k = Math.pow(cl(lt / Dd), 1.4); fundosBase(st, t, { luz: LUZ.patio, bau: 0, sau: [7, YP, DOCA2[2] - 52 * k, PI / 2], cf: 1, luzes: 2, pula: 0.25 });
    st.cam = cam([[13.5, YP + 1.1, -98], [5, YP + 2.2, -140], 50], [[13.0, YP + 1.1, -100], [6, YP + 2.6, -160], 46], lt / Dd, { dur: Dd, h: 0.01 });
    for (let i = 0; i < 9; i++) { const kk = cl((lt - hs(i) * 2) / 3); const z = lerp(-79.6, -86 - hs(i) * 6, kk), y = z < -80.4 ? YP + Math.max(0, 1.35 - (-80.4 - z) * 2) : 0; zomb(st, 680 + i, 4 + (i % 4) * 1.4, z, { ...zr(i, t, 2.4), dano: VIP_D }, { c: HC[i % HC.length], f: [0, -1], flip: false, y, ground: y }); }
    st.dof = { focus: 30, cinf: 0.5 }; st.fade = ez((lt - (Dd - 0.4)) / 0.4) * 0.6; },
  cabine(st, lt, Dd, t, sh) { fundosBase(st, t, { luz: LUZ.patio, bau: 0, sau: [7, YP, -170 - 9 * lt, PI / 2], cf: 1, pula: 0.25 }); SAU.encostos(true); const b6 = lo(sh, 'b06');
    const r = seq(lt, Dd, [[0, CCk('leito', { push: 0.08 })], [1.8, CCk('balt', { push: 0.12, zoom: 3 })], [2.6, CCk('balt', { push: 0.02 })], [b6 + 1.0, CCk('vazio', { push: 0.1, zoom: 3 })]]);
    st.cam = r; cabLights(st, t); cabCast(st, t, { baltazar3: { expr: lt > b6 ? 'holdtears' : 'stern', L: lt > 2.4 && lt < 3.4 ? 'cross' : 'hold', R: 'hang', ex: { tears: lt > b6 + 0.4 ? 0.3 : 0 } } });
    if (r.seg === 2) st.hud.push((g) => relogio(g, lt, lt > 5.5, lt > 6.2 ? (lt - 6.2) : 0)); },
  fim(st, lt, Dd, t) { fundosBase(st, t, { luz: LUZ.patio, bau: 0, sau: [7, YP, -200 - 10 * lt, PI / 2], cf: 1, luzes: 2 });
    st.cam = cam([[-26, 34, -96], [10, 0, -200], 50], [[-30, 44, -90], [10, 0, -215], 50], lt / Dd, { dur: Dd, h: 0.02 }); st.dof = { focus: 90, cinf: 0.4 };
    st.fade = 0.45 + 0.55 * ez((lt - (Dd - 1.0)) / 1.0); st.fadeTop = true;
    st.hud.push((g) => { const a = cl(lt * 2) * cl((Dd - lt) * 1.5); g.save(); g.globalAlpha = a; T2(g, 'KM 141 / 402  ·  GELO 16:30  ·  ⏱ 10:00', 640, 150, 38, '#7ae0ff', 'center', 8); T2(g, 'NO PRÓXIMO EPISÓDIO…', 640, 236, 50, '#ffffff', 'center', 10);
      const s = 0.7 + 0.3 * ezo((lt - 0.5) * 2); g.translate(640, 350); g.scale(s, s); T2(g, 'APARECIDA', 0, 0, 120, '#ffd23a', 'center', 20); g.setTransform(1, 0, 0, 1, 0, 0);
      if (lt > 3.6) { const k = ezo((lt - 3.6) * 2); g.globalAlpha = a * k; N2(g, 'Em memória de Josefa Bezerra, a Vó Zefa', 640, 448, 26, '#ffe9b0', 'center', '900'); }
      if (lt > 4.6) { const k = ezo((lt - 4.6) * 2); g.globalAlpha = a * k; rr(g, 640 - 230, 490, 460, 76, 38, '#e0242a', '#000', 5); T2(g, 'INSCREVA-SE · BRASIL Z', 640, 543, 38, '#fff', 'center', 8); } g.restore(); }); },
};
const SETS_TERMO = () => F.termo;

// ---------------- pós: costas/olhar automáticos, boca, piscar, HUD ----------------
const QUEMC = { MARI: ['mari3'], TONINHO: ['toninho3', 'toninho3L'], 'SGT. BALTAZAR': ['baltazar3'], 'DRA. HELENA': ['helena3'], 'VÓ ZEFA': ['zefa3', 'zefa3L'], 'KAÍQUE': ['kaique3b'] };
const falaEm = (t) => { for (const l of LINES) if (t >= l.t0 && t < l.t1) { const e = ENV[l.id] || ''; const v = (+e[Math.floor((t - l.t0) * 30)] || 0) / 9; return { l, v }; } return null; };
export function frame(f, E) {
  const t = f / FPS; const sh = shotAt(t); const lt = t - sh.t0;
  const st = { t, set: 'fundos', light: LUZ.corredor, cam: null, dof: { focus: 6, cinf: 3 }, actors: [], fx: [], lights: [], hud: [], fade: 0 };
  SC[sh.id](st, lt, sh.d, t, sh);
  const tras = !!(st.cam && st.cam.tras); if (SAU) SAU.encostos(!tras); if (tras) st.actors = st.actors.filter((a) => !(a.cab && (a.c === 'mari3' || a.c.startsWith('toninho3'))));
  if (st.cam && st.cam.foc) st.dof = { focus: st.cam.foc, cinf: st.cam.cinf ?? 4 };
  const cp = st.cam.pos, fw = [st.cam.look[0] - cp[0], st.cam.look[2] - cp[2]]; const R = [-fw[1], fw[0]]; const rn = Math.hypot(...R) || 1;
  const fe = falaEm(t);
  st.actors.forEach((a, i) => { if (a.f && !a.o.view) { const dx = cp[0] - a.x, dz = cp[2] - a.z; const d = Math.hypot(dx, dz) || 1, fn = Math.hypot(a.f[0], a.f[1]) || 1; if ((dx * a.f[0] + dz * a.f[1]) / (d * fn) < -0.15) { a.o = { ...a.o, view: 'costas' }; a.mute = true; } }
    if (a.la && a.o.look === undefined && a.o.view !== 'costas') { const dx = a.la[0] - a.x, dz = a.la[1] - a.z; const s = (dx * R[0] + dz * R[1]) / ((Math.hypot(dx, dz) || 1) * rn); a.o.look = s > 0.35 ? 1 : s < -0.35 ? -1 : 0; }
    if (a.o.blink !== undefined && a.o.blink !== false) { a.o.blink = true; } if (a.blink) a.o.blink = true;
    if (a.shared) return; const seed = hs(i + a.c.length);
    if (fe && QUEMC[fe.l.quem] && QUEMC[fe.l.quem].includes(a.c) && !a.mute) a.o.talk = fe.v > 0.55 ? 0.8 : fe.v > 0.18 ? 0.3 : 0;
    if (a.blink || a.o.blink === true) { a.o.blink = true; return; } if (!a.o.expr || !a.o.expr.startsWith('zumbi')) a.o.blink = ((t + seed * 3.7) % 3.9) < 0.11; });
  st.actors = st.actors.filter((a) => a.cab || Math.hypot(a.x - cp[0], a.z - cp[2]) > 0.45);
  if (st.lights.length > 4) st.lights.length = 4;
  const huds = st.hud, fade = st.fade || 0, fadeTop = st.fadeTop;
  st.hud = (g) => { if (fade > 0) { g.fillStyle = fadeTop ? `rgba(4,2,10,${cl(fade)})` : `rgba(0,0,0,${cl(fade)})`; g.fillRect(0, 0, 1280, 720); } huds.forEach((h) => h(g));
    if (!['titulo', 'fim', 'encerrada', 'pa', 'antes'].includes(sh.id) && !(sh.id === 'abre' && lt < 2) && !(sh.id === 'cabine' && lt > 2.6 && lt < SH.cabine.lines[0].t0 - SH.cabine.t0 + 1.0)) badge(g, t); if (sh.id !== 'encerrada') legenda(g, t); };
  return st;
}
export const _dbg = () => ({ SAU, F, X });
