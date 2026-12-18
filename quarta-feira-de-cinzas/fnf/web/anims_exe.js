// ============ TRIPLE TROUBLE (música secreta): a turma .exe + BF nervoso + BF de costas (24 fps) ============
// O pesadelo de Quarta-Feira de Cinzas do BF: os amigos voltam "errados". Cada um se mexe de um jeito:
//  · Toninho.exe — plano de cinema (3/4, de frente pra câmera): curvado, predador, garras abertas, cabeça que estala.
//  · Kaíque.exe — duro, cabeça caída de lado, braço esquerdo mole; flutua no UP; tiques de cabeça.
//  · Vó Zefa.exe — treme sem parar, frigideira ensanguentada, joga a cabeça pra trás gritando.
//  · Coach Valdo.exe — agachado de pernas abertas, se abraça e balança; abre os braços como no palco; gargalha no ritmo (HA! HA! HA! HA!).
//  · BF — normal mas nervoso (suor, tremidinha); no plano de cinema aparece de costas, por cima do ombro.
import { CAST } from './chars_fnf.js';
import { BF, GF } from './anims.js';
import { pers, saida, ease, degrau, passa } from './anims_exp.js';

// glitch nos primeiros quadros (fatias deslocadas + fantasma vermelho) — o desenha.js faz o efeito
const comGlitch = (ch, quadros = { sing: [0, 1], idle: [] }) => { for (const [nome, A] of Object.entries(ch.anims)) { const f = A.f, qs = nome.startsWith('sing') ? quadros.sing : (quadros[nome] ?? []);
  A.f = (i) => { const p = f(i); return qs.includes(i) ? { ...p, glitch: { seed: i * 7 + nome.length, amp: i === qs[0] ? 26 : 14 } } : p; }; } return ch; };
const comVista = (ch, view) => { for (const A of Object.values(ch.anims)) { const f = A.f; A.f = (i) => { const p = f(i); return { ...p, op: { ...p.op, view } }; }; } return ch; };

// ---------------- TONINHO.exe (plano de cinema) — predador em stop-motion: trava, estala, garras ----------------
const TX = { semMic: true, expr: 'grin' };
export const TONINHO_EXE = comGlitch(comVista(pers(CAST.toninhoExe, 'toninho-exe', [74, 45, 122], 0.95, null, {
  idle: { n: 16, keys: [ // curvado, respira devagar, as garras abrem e fecham, a cabeça estala
    [0, { ...TX, dy: 22, sq: 0.05, rot: -0.05, L: { sa: 18, ea: 8 }, R: { sa: 22, ea: 6 }, ht: 12, pe: [[-30, 0, -46, 6], [34, 0, 52, 6]] }],
    [4, { dx: 8, rot: -0.02, L: { sa: 24, ea: 34 }, R: { sa: 16, ea: 38 }, ht: 16 }, (t) => t],
    [8, { ht: -12, dx: 0 }, degrau], [10, { ht: 22 }, degrau],
    [15, { dy: 22, rot: -0.05, L: { sa: 18, ea: 8 }, R: { sa: 22, ea: 6 }, ht: 12 }]] },
  singLEFT: { n: 15, keys: [ // torce o corpo e as DUAS garras agarram pra esquerda, joelho levantado
    [0, { ...TX, talk: 1, dx: -30, rot: -0.2, dy: 12, L: { sa: 112, ea: -4 }, R: { sa: -42, ea: -34 }, Rf: true, ht: -16, pe: [[-52, 34, -64, 44], [20, 0, 24, 0]] }],
    [1, { dx: -40, rot: -0.26 }, degrau], [3, { dx: -34, rot: -0.22 }, degrau], [14, { talk: 0.5 }, degrau]] },
  singDOWN: { n: 15, keys: [ // a cabeça despenca pra câmera, braços compridos arrastando no chão, joelhos pra dentro
    [0, { ...TX, talk: 1, dy: 70, sq: 0.06, L: { sa: 4, ea: 0 }, R: { sa: 4, ea: 0 }, ht: 28, pe: [[-28, 0, -4, 0], [28, 0, 4, 0]] }],
    [2, { dy: 82 }, degrau], [4, { dy: 74 }, degrau], [14, { talk: 0.5 }, degrau]] },
  singUP: { n: 15, keys: [ // salta e abre os braços em cruz, cabeça pra trás
    [0, { ...TX, talk: 1, dy: -60, sq: -0.1, L: { sa: 92, ea: 0 }, R: { sa: 92, ea: 0 }, ht: -22, pe: [[-10, 54, -18, 46], [10, 54, 18, 46]] }],
    [3, { dy: -72, pe: [[-10, 66, -18, 58], [10, 66, 18, 58]] }, degrau], [7, { dy: -40, pe: [[-14, 34, -22, 28], [14, 34, 22, 28]] }],
    [10, { dy: -4, sq: 0.06, pe: [[-22, 0, -32, 0], [22, 0, 32, 0]] }, saida], [14, { talk: 0.5, dy: 0, sq: 0 }]] },
  singRIGHT: { n: 15, keys: [ // golpe de garra: de cima pra baixo, atravessando
    [0, { ...TX, talk: 1, dx: 20, rot: 0.12, R: { sa: 168, ea: 10 }, Rf: true, L: { sa: 30, ea: 20 }, ht: 10, pe: [[-30, 0, -40, 0], [50, 0, 60, 10]] }],
    [3, { R: { sa: 46, ea: -44 }, dx: 36, rot: 0.24, ht: 20 }, saida], [6, { dx: 30, rot: 0.2 }], [14, { talk: 0.5 }]] },
  risada: { n: 20, keys: [
    [0, { ...TX, talk: 1, dy: 10, ht: -18, rot: -0.03, L: { sa: 40, ea: 60 }, R: { sa: 40, ea: 60 }, pe: [[-40, 0, -56, 0], [40, 0, 56, 0]] }],
    [19, { talk: 0.6, ht: -10 }]], extra: (i) => ({ dx: (i % 2 ? 5 : -5), dy: 10 + (i % 3) * 3 }) },
}, { amp: 1.4, vida: 0.3, quadro: [1000, 1000], origem: [500, 950] }), 'tres'), { sing: [0], idle: [8, 10] });

// ---------------- KAÍQUE.exe — boneco quebrado flutuando: o corpo quase não mexe, só a cabeça estala ----------------
const flut = (dy, sep = 8) => ({ dy, pe: [[-sep, -dy - 6, -sep - 2, (-dy - 6) * 0.6], [sep, -dy - 6, sep + 2, (-dy - 6) * 0.6]] }); // pés pendurados
const KX = { expr: 'grin', L: { sa: 6, ea: 4 } };
export const KAIQUE_EXE = comGlitch(pers(CAST.kaiqueExe, 'kaique-exe', [150, 150, 150], 0.82, null, {
  idle: { n: 20, keys: [[0, { ...KX, ...flut(-60), ht: 18 }], [10, { ht: 18 }], [11, { ht: -14 }, degrau], [13, { ht: 22 }, degrau], [19, { ht: 18 }]],
    extra: (i) => { const d = -60 - 8 * Math.sin(i / 20 * Math.PI * 2); return { ...flut(d), L: { sa: 6 + 4 * Math.sin(i / 20 * Math.PI * 2 + 1), ea: 4 } }; } },
  singLEFT: { n: 15, keys: [[0, { ...KX, talk: 1, ...flut(-60), ht: -42, rot: -0.04 }], [6, { ht: -36 }, degrau], [7, { ht: -42 }, degrau], [14, { talk: 0.5 }, degrau]] },
  singDOWN: { n: 15, keys: [[0, { ...KX, talk: 1, ...flut(-14), ht: 34, L: { sa: 34, ea: 30 } }], [4, { ...flut(-18), L: { sa: 4, ea: 0 } }], [9, { L: { sa: 16, ea: 10 } }], [14, { talk: 0.5, ...flut(-20) }]] },
  singUP: { n: 15, keys: [[0, { ...KX, talk: 1, ...flut(-84), ht: -14, L: { sa: 132, ea: 40 } }], [6, { ...flut(-90) }], [14, { talk: 0.5, ...flut(-86), L: { sa: 120, ea: 46 } }]] },
  singRIGHT: { n: 15, keys: [[0, { ...KX, talk: 1, ...flut(-54), sq: -0.05, ht: 42, L: { sa: 62, ea: -40 } }], [3, { L: { sa: 30, ea: -10 }, sq: 0 }], [6, { ht: 36 }, degrau], [7, { ht: 42 }, degrau], [14, { talk: 0.5, L: { sa: 12, ea: 0 } }]] },
}, { amp: 1.0, vida: 0, sombra: true }), { sing: [0, 1, 6], idle: [11, 12] });

// ---------------- VÓ ZEFA.exe — pernas pesadas: chute, pisão, frigideira; treme o tempo todo ----------------
const ZX = { propL: 'panSangue', expr: 'grin' };
const tremeZ = (i) => ({ dx: (i % 2 ? 2.5 : -2.5) });
export const ZEFA_EXE = pers(CAST.zefaExe, 'zefa-exe', [110, 26, 30], 0.74, null, {
  idle: { n: 18, keys: [ // balança do calcanhar pra ponta, frigideira arrastando no chão
    [0, { ...ZX, rot: -0.06, L: { sa: 14, ea: -4 }, ht: -6, pe: [[-22, 0, -26, 0], [22, 0, 26, 0]] }],
    [9, { rot: 0.06, L: { sa: 22, ea: -8 }, ht: 6, pe: [[-22, 0, -26, 0], [22, 0, 26, 0]] }], [17, { rot: -0.06, L: { sa: 14, ea: -4 }, ht: -6 }]], extra: tremeZ },
  singLEFT: { n: 15, keys: [ // CHUTE pro lado esquerdo, o corpo vai pro outro lado pra equilibrar
    [0, { ...ZX, talk: 1, rot: 0.14, dx: 10, L: { sa: 150, ea: 60 }, ht: 8, pe: [[-84, 70, -62, 84], [14, 0, 18, 0]] }],
    [2, { rot: 0.18, pe: [[-96, 80, -70, 92], [14, 0, 18, 0]] }, saida], [8, { rot: 0.06, dx: 0, pe: [[-40, 10, -44, 10], [14, 0, 18, 0]] }], [11, { rot: 0, pe: [[-30, 0, -34, 0], [16, 0, 20, 0]] }], [14, { talk: 0.5 }]], extra: tremeZ },
  singDOWN: { n: 15, keys: [ // PISÃO: levanta o pé e afunda o chão
    [0, { ...ZX, talk: 1, L: { sa: 100, ea: 40 }, ht: -8, pe: [[-24, 0, -30, 0], [30, 60, 40, 72]] }],
    [3, { dy: 18, sq: 0.16, L: { sa: 20, ea: -10 }, ht: 14, pe: [[-32, 0, -44, 0], [36, 0, 50, 0]] }, saida], [7, { dy: 12, sq: 0.1 }], [14, { talk: 0.5, dy: 8, sq: 0.05 }]], extra: tremeZ },
  singUP: { n: 15, keys: [ // joga a cabeça pra trás gritando, frigideira lá no alto, na ponta dos pés
    [0, { ...ZX, talk: 1, dy: -10, sq: -0.07, rot: -0.04, L: { sa: 176, ea: 0 }, ht: -28, pe: [[-10, 8, -12, 6], [10, 8, 12, 6]] }], [5, { dy: -14 }], [14, { talk: 0.5, dy: -8 }]], extra: tremeZ },
  singRIGHT: { n: 15, keys: [ // avança numa perna só e enfia a frigideira pra direita, cruzando o corpo
    [0, { ...ZX, talk: 1, dx: 22, rot: 0.06, L: { sa: -52, ea: -30 }, Lf: true, ht: 12, pe: [[-52, 0, -58, 0], [62, 0, 72, 22]] }],
    [2, { dx: 30 }, saida], [8, { dx: 24 }], [14, { talk: 0.5 }]], extra: tremeZ },
}, { amp: 1.3, vida: 0.7 });

// ---------------- COACH VALDO.exe — o coach de palco quebrado: aponta, pula "UHUU", reverência, gargalhada ----------------
const VX = { expr: 'grin', L: { sa: 40, ea: 100 }, Lf: true };
export const VALDO_EXE = comGlitch(pers(CAST.valdoExe, 'valdo-exe', [61, 31, 82], 0.7, 'micCoach', {
  idle: { n: 16, keys: [ // agachado se abraçando, cabeça caindo de um lado pro outro (boneco)
    [0, { ...VX, dy: 34, sq: 0.06, ht: -14, pe: [[-56, 0, -86, 24], [56, 0, 86, 24]] }],
    [4, { ht: 14 }, degrau], [8, { ht: -14 }, degrau], [12, { ht: 14 }, degrau], [15, { ht: -14 }, degrau]], extra: (i) => ({ dy: 34 + (i % 4 < 2 ? 0 : 4) }) },
  singLEFT: { n: 15, keys: [ // "VOCÊ!": aponta pra esquerda, o corpo vai pra trás e a cabeça chega atrasada
    [0, { ...VX, talk: 1, L: { sa: 94, ea: 0 }, Ln: 'point', Lf: false, rot: 0.08, dy: 6, ht: 14, pe: [[-62, 0, -70, 0], [16, 0, 22, 0]] }],
    [3, { ht: -16, rot: 0.04 }, passa], [14, { talk: 0.5, ht: -10 }]] },
  singDOWN: { n: 15, keys: [ // reverência funda, braços abertos lá embaixo
    [0, { ...VX, talk: 1, dy: 52, sq: 0.08, ht: 32, L: { sa: 52, ea: -12 }, Lf: false, R: { sa: 50, ea: 100 }, pe: [[-46, 0, -60, 10], [46, 0, 60, 10]] }],
    [3, { dy: 60 }, passa], [14, { talk: 0.5 }]] },
  singUP: { n: 15, keys: [ // pulo "UHUU": braços em V, pernas encolhidas
    [0, { ...VX, talk: 1, dy: -54, sq: -0.06, L: { sa: 150, ea: -10 }, Lf: false, R: { sa: 150, ea: 24 }, ht: -24, pe: [[-26, 44, -40, 100], [26, 44, 40, 100]] }],
    [4, { dy: -62 }, passa], [9, { dy: -10, pe: [[-30, 0, -40, 10], [30, 0, 40, 10]] }], [11, { dy: 8, sq: 0.08 }], [14, { talk: 0.5, dy: 0, sq: 0 }]] },
  singRIGHT: { n: 15, keys: [ // gargalhada: vai pra trás e pra direita segurando a barriga, microfone esticado
    [0, { ...VX, talk: 1, dx: 14, rot: 0.18, L: { sa: 30, ea: 110 }, R: { sa: 112, ea: 30 }, ht: -18, pe: [[-26, 0, -36, 0], [40, 0, 50, 10]] }],
    [14, { talk: 0.5, rot: 0.16 }]], extra: (i) => ({ dy: (i % 2 ? 4 : -2) }) },
  // RISADA (no lugar da risada do Eggman, passos 2888/3016/4040): "HA! HA! HA! HA!", um tranco por colcheia, no ritmo.
  // O Lua toca risada1, risada2, risada1 e risadaFim, uma em cada nota: os ombros pulam e a cabeça vai pra um lado e pro outro,
  // o microfone sobe; no último "HAAA" ele abre os braços lá em cima e desaba de volta, agachado, com a cabeça pendurada.
  risada1: { n: 5, keys: [
    [0, { ...VX, talk: 1, dx: -8, dy: 6, sq: -0.1, rot: -0.08, ht: -28, L: { sa: 132, ea: -20 }, Lf: false, R: { sa: 140, ea: 22 }, pe: [[-56, 0, -86, 24], [56, 0, 86, 24]] }],
    [2, { talk: 0.9, dx: -5, dy: 20, sq: 0.02, rot: -0.05, ht: -18, L: { sa: 114, ea: -8 }, R: { sa: 124, ea: 30 } }, saida],
    [4, { talk: 0.7, dx: -4, dy: 26, sq: 0.04, rot: -0.04, ht: -14, L: { sa: 106, ea: -4 }, R: { sa: 116, ea: 34 } }]] },
  risada2: { n: 5, keys: [
    [0, { ...VX, talk: 1, dx: 8, dy: 6, sq: -0.1, rot: 0.08, ht: 28, L: { sa: 140, ea: -26 }, Lf: false, R: { sa: 132, ea: 16 }, pe: [[-56, 0, -86, 24], [56, 0, 86, 24]] }],
    [2, { talk: 0.9, dx: 5, dy: 20, sq: 0.02, rot: 0.05, ht: 18, L: { sa: 122, ea: -14 }, R: { sa: 116, ea: 24 } }, saida],
    [4, { talk: 0.7, dx: 4, dy: 26, sq: 0.04, rot: 0.04, ht: 14, L: { sa: 114, ea: -10 }, R: { sa: 108, ea: 28 } }]] },
  risadaFim: { n: 16, keys: [
    [0, { ...VX, talk: 1, dy: -14, sq: -0.13, rot: 0, ht: -4, L: { sa: 138, ea: -30 }, Lf: false, R: { sa: 136, ea: 34 }, pe: [[-64, 0, -94, 30], [64, 0, 94, 30]] }],
    [5, { dy: -18, sq: -0.14, L: { sa: 146, ea: -34 }, R: { sa: 144, ea: 38 } }],
    [10, { talk: 0.5, dy: 42, sq: 0.09, rot: 0.06, ht: 36, L: { sa: 46, ea: 96 }, Lf: true, R: { sa: 40, ea: 112 }, pe: [[-56, 0, -86, 24], [56, 0, 86, 24]] }, saida],
    [15, { talk: 0.3, dy: 36, sq: 0.07, rot: 0.04, ht: 30 }]], extra: (i) => (i < 9 ? { dx: (i % 2 ? 5 : -5) } : {}) },
}, { amp: 1.4, vida: 1.3 }), { sing: [0], risadaFim: [0] });

// ---------------- BF nervoso (de frente, nas partes normais) ----------------
const treme = (f) => (i) => { const p = f(i); return { ...p, dx: (p.dx ?? 0) + ((i >> 1) % 2 ? 1.6 : -1.6) }; };
export const BF_NERVOSO = { ...BF, obj: CAST.bfNervoso, nome: 'bf-nervoso',
  anims: Object.fromEntries(Object.entries(BF.anims).map(([k, A]) => [k, { ...A, f: k === 'idle' ? treme(A.f) : A.f }])) };

// ---------------- BF de costas (plano de cinema por cima do ombro) ----------------
const D2 = (i) => Math.floor(i / 2);
const RB = [118, -128, 92, -206], LB = [-84, -60, -82, 10];
const costas = (pose) => (i) => { const d = D2(i), k = d === 0 ? 1.12 : d === 1 ? 1.03 : 1; const P = pose(k, i); return { ...P, op: { suor: 1, gotas: (i / 14) % 1, ...P.op } }; };
const singCostas = { LEFT: (k) => ({ op: { rot: -0.09 * k, cab: [-16 * k, 4, -0.12 * k], R: [124, -110, 104, -196], L: [-104, -80, -150, -40] } }),
  DOWN: (k) => ({ op: { dy: 14 * k, sq: 0.1 * k, cab: [0, 12, 0], R: [120, -100, 96, -186], L: [-88, -40, -96, 30] } }),
  UP: (k) => ({ op: { dy: -10 * k, sq: -0.06 * k, cab: [0, -12 * k, 0], R: [122, -140, 96, -222], L: [-120, -150, -150, -236], Lfrente: true, punho: true } }),
  RIGHT: (k) => ({ op: { rot: 0.09 * k, cab: [16 * k, 4, 0.12 * k], R: [160, -120, 176, -200], micRot: -0.2, L: [-90, -60, -86, 10] } }) };
const missCostas = (dir) => (i) => { const p = costas(singCostas[dir])(0); const j = D2(i) < 4 ? (D2(i) % 2 ? 4 : -4) : 0; return { ...p, tint: true, dx: j, op: { ...p.op, cab: [p.op.cab[0] + j, 8, p.op.cab[2]], gotas: 0.1 } }; };
export const BF_COSTAS = { obj: CAST.bfCostas, escala: 1.5, quadro: [820, 760], origem: [410, 760], nome: 'bf-costas', cor: [49, 176, 209],
  anims: {
    idle: { n: 14, f: (i) => { const d = D2(i), b = [0.05, 0.025, 0.005, -0.008, 0, 0, 0][d]; return { dx: (d % 2 ? 1.5 : -1.5), op: { sq: b, suor: 1, gotas: (i / 14) % 1, cab: [0, [3, 2, 1, 0, 0, 0, 0][d], 0], R: RB, L: LB } }; } },
    ...Object.fromEntries(['LEFT', 'DOWN', 'UP', 'RIGHT'].map((d) => [`sing${d}`, { n: 15, f: costas(singCostas[d]) }])),
    ...Object.fromEntries(['LEFT', 'DOWN', 'UP', 'RIGHT'].map((d) => [`sing${d}miss`, { n: 12, f: missCostas(d) }])),
  } };

// ---------------- GF com medo (dança, mas apavorada) ----------------
const medo = (f) => (i) => { const p = f(i); return { ...p, op: { ...p.op, expr: 'scared', blink: 0 } }; };
export const GF_MEDO = { ...GF, obj: { ...GF.obj, dano: { suor: 0.9, palidez: 0.4 } }, nome: 'gf-medo',
  anims: { danceLeft: { ...GF.anims.danceLeft, f: medo(GF.anims.danceLeft.f) }, danceRight: { ...GF.anims.danceRight, f: medo(GF.anims.danceRight.f) }, sad: GF.anims.sad } };

export const EXE = [TONINHO_EXE, KAIQUE_EXE, ZEFA_EXE, VALDO_EXE, BF_NERVOSO, BF_COSTAS, GF_MEDO];
