# Ep. 8: a trilha do final, em estéreo, cronometrada com a imagem. Tudo composto e sintetizado aqui.
# uso: python3 ep08/musica.py [nome ...]   -> ep08/mix/mus/<nome>.npy
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from som8 import *
JS = ("import('./ep08/beats.mjs').then(m=>console.log(JSON.stringify({total:m.TOTAL_S, frames:m.TOTAL, shots:m.SHOTS.map(s=>({id:s.id,t0:s.t0,t1:s.t1,"
      "mus:s.mus||null, sfx:(s.sfx||[]).map(([n,a,g])=>[n,m.resolve(a,s),g]), lines:s.lines.map(l=>({id:l.id,t0:l.t0,t1:l.t1,quem:l.quem}))}))})))")
TL = json.loads(subprocess.run(['node', '-e', JS], cwd=R8, capture_output=True, text=True, check=True).stdout)
SH = {s['id']: s for s in TL['shots']}; LN = {l['id']: l for s in TL['shots'] for l in s['lines']}
T = lambda sid, dt=0.0: SH[sid]['t0'] + dt
F = lambda lid, dt=0.0: LN[lid]['t0'] + dt
# o tema da série (a estrada), em Sol maior: o mesmo desde o Ep. 2
TEMA = [(0, 1, 71), (1, 1, 74), (2, 2, 76), (4, 3, 74), (8, 1, 74), (9, 1, 76), (10, 2, 78), (12, 3, 79), (16, 1.5, 76), (17.5, .5, 74), (18, 2, 71), (20, 3, 72), (24, 1, 71), (25, 1, 69), (26, 2, 67), (28, 4, 67)]
ACT = [(43, [59, 62, 67]), (38, [57, 62, 66]), (40, [59, 64, 67]), (36, [60, 64, 67]), (43, [59, 62, 67]), (38, [57, 62, 66]), (36, [60, 64, 67]), (43, [59, 62, 67])]
# a toada da Vó Zefa em Ré maior
VO = [(0, 2, 74), (2, 1, 76), (3, 1, 78), (4, 3, 79), (7, 1, 78), (8, 2, 76), (10, 1, 74), (11, 1, 73), (12, 4, 74), (16, 2, 78), (18, 1, 79), (19, 1, 81), (20, 3, 83), (23, 1, 81), (24, 2, 79), (26, 1, 78), (27, 1, 76), (28, 4, 74)]
ACV = [(38, [62, 66, 69]), (43, [62, 67, 71]), (45, [61, 64, 69]), (38, [62, 66, 69]), (47, [62, 66, 71]), (43, [62, 67, 71]), (45, [61, 64, 67]), (38, [62, 66, 69])]
def bat(M, t, tipo, g=1.0, pan=0.0, rev=0.15): M.p(tipo, t, g, pan, rev)

def m_fio():  # 0-33 s: o tubo na beira do bueiro. Um agudo parado (o fio), drone, relógio de pizzicato; a frigideira do Kaíque vira baião
    D = 33.1; M = Mesa(D, 3); t = tt(D); dr = sum(np.sin(2 * np.pi * f * t + p) * a for f, p, a in ((36.7, 0, .30), (73.4, 1, .14), (110.4, 2, .05), (55.1, 3, .10))) * np.interp(t, [0, 3, 25, D], [0.3, .8, 1.1, .6]); M.p(dr, 0, 0.55, 0, 0.1)
    M.p2(cordas([93], 25.6, 0.055, 7500, 2.0, 0.6, (0.6, 1.2), 0.25), 0, 1, 0.5); M.p2(cordas([81, 88], 25.6, 0.04, 6000, 3.0, 0.6, (0.3, 1.2), 0.5), 0, 1, 0.5)
    for k, x in enumerate((0.2, 1.35, 4.35)): M.p(caixinha(98 - 5 * k, 1.8, 0.05), x, 1, 0.4 - 0.4 * k, 0.6)
    b = 0.6; n = int(26.0 / b)
    for k in range(n):
        tk = k * b; ac = np.interp(tk, [0, 5, 14, 26], [0.35, 0.6, 0.85, 1.25]); M.p(pizz([50, 50, 53, 50, 50, 51, 50, 48][k % 8], 0.6, 0.16 * ac), tk, 1, -0.3, 0.35)
        if k % 2: M.p(aro(0.05 * ac), tk + b / 2, 1, 0.5, 0.4)
        if tk > 13.8:
            for q in range(4): M.p2(cordas([[38, 38, 41, 38], [38, 38, 40, 37]][k % 2][q % 4] + np.array([0, 12]), b / 4 * 0.9, 0.12 * ac, 2200, 0.008, 0.03, n=3), tk + q * b / 4, 1, 0.15)
    for x, g in ((5.4, .6), (13.8, .8), (18.0, .9), (24.6, 1.1), (25.98, 1.2)): M.p(taiko(0.8), x, g, 0, 0.35)
    M.p(prato_rev(1.6, 0.16), 24.4, 1, 0, 0.3); M.p2(cordas([50, 57, 62, 65, 68], 1.2, 0.20, 3000, 0.02, 0.6), 24.75, 1, 0.4)
    # motos: ostinato aberto; frigideira: baião
    t0 = SH['danca']['t0'] + 2.62; b = 60 / 132
    for k in range(4): M.p(tom(80, 0.6), 26.0 + k * 0.62, 1, (-.4, .4)[k % 2], 0.25); M.p2(cordas([38, 50, 53, 57], 0.6, 0.18, 2600, 0.02, 0.2), 26.0 + k * 0.62, 1, 0.2)
    for c in range(5):
        o = t0 + c * 2 * b; [M.p(zabumba(0.8 * g), o + p * b / 4, 1, 0, 0.12) for p, g in ((0, 1), (3, .75))]; [M.p(bacalhau(0.2), o + p * b / 4, 1, 0.25, 0.15) for p in (2, 4, 6)]; [M.p(triangulo(p % 4 == 2, 0.09), o + p * b / 4, 1, 0.55, 0.2) for p in range(8)]
        r = (43, 43, 48, 50, 43)[c]; M.p(baixo(r - 12, b * .8, .5), o); M.p(baixo(r - 5, b * .7, .4), o + b); [M.p(sanfona(m, b * .33, 0.06, 0.008), o + b / 2 + q * b, 1, -0.3, 0.15) for q in (0, 1) for m in ([55, 59, 62], [55, 59, 62], [55, 60, 64], [54, 57, 62], [55, 59, 62])[c]]
    for a, d, m in ((0, .5, 74), (.5, .5, 77), (1, 1, 76), (2, .5, 74), (2.5, .5, 72), (3, 1, 71), (4, .5, 72), (4.5, .5, 76), (5, 1, 74), (6, .5, 72), (6.5, .5, 69), (7, 1, 66), (8, 2, 67)): M.p(sanfona(m, d * b * .93, 0.17, 0.012), t0 + a * b, 1, -0.15, 0.25)
    return M.fim(2.2, 160, 6000)[:, :int(D * SR)]

def m_anil():  # Brutus: caixinha de música da filha bailarina, valsa em Fá
    M = Mesa(13.3, 4); b = 0.6; AC = [(41, [60, 65, 69]), (40, [60, 64, 67]), (38, [57, 62, 65]), (46, [58, 62, 65]), (41, [57, 60, 65]), (48, [58, 60, 64])]
    for c, (r, ch) in enumerate(AC):
        t0 = c * 3 * b; M.p2(cordas([r, r + 12] + ch, 3 * b + 0.7, 0.10, 1900, 0.5, 0.6), t0, 1, 0.4); [M.p(pizz(m, 0.6, 0.07), t0 + k * b, 1, 0.3, 0.35) for k in (1, 2) for m in ch[:2]]
    for a, d, m in [(0, 2, 84), (2, 1, 81), (3, 2, 79), (5, 1, 84), (6, 2, 81), (8, 1, 77), (9, 1, 74), (10, 1, 77), (11, 1, 82), (12, 2, 81), (14, 1, 77), (15, 1, 79), (16, 1, 76), (17, 1, 72)]: M.p(caixinha(m, 1.9, 0.13), a * b + 0.01 * rng.random(), 1, -0.2, 0.5); M.p(caixinha(m - 12, 1.4, 0.04), a * b, 1, 0.3, 0.5)
    f = F('br05') - T('filha') + 0.35; [M.p(caixinha(m, 3.0, 0.10), f + k * 0.07, 1, 0, 0.6) for k, m in enumerate((77, 81, 84, 89))]; M.p2(cordas([41, 53, 60, 65, 69], 2.6, 0.11, 2200, 0.25, 1.4), f, 1, 0.5)
    return M.fim(2.6, 200, 7000)

def m_fio2():  # pega o tubo, a Rota fecha em volta, e o Valdo foge ligando a live
    D = 11.9; M = Mesa(D, 2.5); b = 0.6
    for k in range(8):
        tk = k * b; [M.p2(cordas(np.array([38, 50]) + [[0, 0, 3, 0], [0, 0, 2, -1]][k % 2][q], b / 4 * .9, 0.17, 2600, 0.008, 0.03, n=3), tk + q * b / 4, 1, 0.12) for q in range(4)]; M.p(surdo(0.9), tk, 1, 0, 0.2); M.p(caixa(0.16), tk + b / 2, 1, 0.2, 0.3)
    [M.p(metal(m, 1.0, 0.10, 2600), x, 1, p, 0.35) for x in (0.0, 2.4) for m, p in ((50, -.4), (57, 0), (62, .4))]; M.p(taiko(1.0), 4.8, 1, 0, 0.4); M.p2(cordas([38, 45, 50, 53], 2.0, 0.16, 1800, 0.02, 1.6), 4.8, 1, 0.4)
    t = tt(D - 5.0); M.p(sum(np.sin(2 * np.pi * f * t) * a for f, a in ((32.7, .35), (65.4, .2))) * np.interp(t, [0, 1, 6, D - 5], [0, .8, 1, .9]), 5.0, 0.7, 0, 0)
    for k in range(27): tk = 5.4 + k * 0.2222; u = k / 26; M.p(banda(saw(mid((48, 60, 63, 67, 70, 67)[k % 6]), 0.2) * dec(0.2, 0.07), 200, 700 + 3500 * u) * (0.10 + 0.12 * u), tk, 1, 0.7 * np.sin(k), 0.3)
    M.p(prato_rev(2.6, 0.30), D - 2.6, 1, 0, 0.2); t = tt(2.4); M.p(np.sin(2 * np.pi * np.cumsum(np.interp(t, [0, 2.4], [110, 880])) / SR) * (t / 2.4) ** 2 * 0.10 + banda(ruido(2.4), 800, 9000) * (t / 2.4) ** 3 * 0.10, D - 2.4, 1, 0, 0.2)
    x = M.fim(1.8); return x[:, :int(D * SR)]

def m_abre():  # vinheta do título: metais, coro e batucada
    M = Mesa(4.4, 3); b = 0.42; bat(M, 0, taiko(1.1), 1, 0, .3); M.p(prato(3.0, 0.34), 0, 1, 0.2, 0.2); M.p2(cordas([43, 55, 59, 62, 67, 71], 3.9, 0.20, 5200, 0.03, 1.0), 0, 1, 0.3); M.p2(coro2([67, 71, 74], 3.8, 0.10, ata=0.08), 0, 1, 0.4)
    for a, d, m in ((0, 1, 71), (1, 1, 74), (2, 2, 76), (4, 1, 74), (5, .5, 78), (5.5, 3.2, 79)): trompetes(m, d * b * .96, M, a * b, 0.15, m - 4 if m in (71, 78) else m - 5 if m in (76, 79) else m - 3)
    for a, m in ((0, 43), (2, 48), (4, 38), (5.5, 43)): M.p(metal(m, 1.4 * b, 0.22, 1200), a * b, 1, 0, 0.2)
    for k in range(22): tk = k * b / 4; M.p(caixa(0.17 if k % 4 == 0 else 0.09), tk, 1, 0.2, 0.2); M.p(tamborim(0.16 if k % 16 in (0, 2, 4, 6, 7, 9, 11, 13, 14) else 0.03), tk, 1, -0.5, 0.2); M.p(surdo(0.8 if k % 8 == 4 else 0.45), tk, 1, 0, 0.2) if k % 4 == 0 else None
    M.p(prato(2.6, 0.30), 5.5 * b, 1, -0.2, 0.3); M.p(taiko(1.0), 5.5 * b, 1, 0, 0.4); return M.fim(2.0)

def m_gotas():  # o abraço dos dois velhos cientistas e as gotas sumindo na tela
    D = 15.6; M = Mesa(D, 4); b = 0.86
    for k, (r, ch) in enumerate([(43, [59, 62, 67]), (36, [60, 64, 67])]): M.p2(cordas([r, r + 12] + ch, 3.3, 0.15, 2600, 0.6, 0.8, (.7, 1.1)), k * 2.75, 1, 0.4)
    for a, m in ((0.1, 71), (1.0, 74), (1.85, 76), (3.55, 74), (4.3, 71)): M.p(piano(m, 3, 0.22), a, 1, 0.1, 0.4); M.p(piano(m - 12, 3, 0.10), a, 1, -0.2, 0.4)
    M.p2(cordas([40, 52, 59, 64], 6.4, 0.10, 1500, 0.8, 1.2), 5.5, 1, 0.4); M.p2(cordas([88], 9.5, 0.03, 7000, 1.5, 1.0, trem=.4), 5.6, 1, 0.5); G = [88, 86, 83, 81, 79, 76, 74, 71, 69, 67, 64, 62, 59, 57, 55, 52]
    for k in range(20): tk = 5.7 + k * 0.42; m = G[min(15, k * 3 // 4)] - (2 if k % 4 == 3 else 0); M.p(rhodes(m, 1.4, 0.13), tk, 1, 0.6 * np.sin(k * 1.3), 0.55); M.p(pizz(m - 24 if m > 70 else m - 12, 0.5, 0.10), tk + 0.21, 1, -0.3, 0.3) if k % 2 else None
    M.p2(cordas([45, 52, 60, 64], 3.6, 0.12, 1700, 0.8, 1.0), 11.8, 1, 0.4); return M.fim(2.8, 200, 7000)

def m_alivio():  # "Viva." o tema no piano; a ciência trabalhando em celesta; depois tudo esvazia para ela dizer "Escuta"
    D = 19.9; M = Mesa(D, 4); b = 0.79; AC = [(43, [59, 62, 67]), (38, [57, 62, 66]), (40, [59, 64, 67]), (36, [60, 64, 67]), (43, [59, 62, 67]), (38, [57, 62, 66])]
    for c, (r, ch) in enumerate(AC[:5]):
        t0 = c * 4 * b; g = 1 if c < 4 else .6; M.p2(cordas(ch + [r, r + 12], 4 * b + 0.8, 0.11 * g, 2300, 0.6, 0.8), t0, 1, 0.4); ar = [r, ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[0]]; [M.p(piano(ar[k], 2.2, (0.15 if k else 0.2) * g), t0 + (k * .5 + .012 * rng.random()) * b, 1, -0.25, 0.35) for k in range(8)]
    for a, d, m in TEMA[:8]: M.p(piano(m, d * b + 1.6, 0.26), a * b, 1, 0.15, 0.4)
    for k in range(28): tk = 8.2 + k * b / 4; m = [79, 83, 86, 91, 86, 83][k % 6] - (2 if 8 <= k < 16 and k % 6 == 0 else 0); M.p(caixinha(m, 0.9, 0.05), tk, 1, 0.6 * np.sin(k), 0.45)
    M.p2(cordas([79, 86], 6.0, 0.05, 5000, 1.2, 2.4), 14.0, 1, 0.6); x = M.fim(2.6, 200, 7000); f = int((F('h03') - T('ainda') + 0.2) * SR); e = np.ones(x.shape[1]); e[f:f + SR] = np.linspace(1, 0, SR); e[f + SR:] = 0; return x * e

def m_vidro():  # a cidade parada: a própria marchinha, em menor, muito lenta, numa harmônica de vidro
    D = 25.0; M = Mesa(D, 6); b = 0.70; mel = [72, 0, 75, 75, 79, 0, 75, 74, 74, 0, 71, 72, 74, 75, 74, 0, 71, 71, 74, 74, 79, 0, 77, 75, 75, 0, 74, 72, 72, 0, 0, 0]; t = tt(D + 2)
    M.p(sum(np.sin(2 * np.pi * f * t + p) * a for f, p, a in ((32.7, 0, .22), (65.4, 1, .12), (98.1, 2, .05))) * np.interp(t, [0, 3, D - 3, D + 2], [0, 1, 1, 0]), 0, .7, 0, 0.1)
    for c, (r, ch) in enumerate([(48, [63, 67, 72]), (48, [63, 67, 72]), (43, [62, 65, 71]), (43, [62, 65, 71]), (43, [62, 65, 71]), (44, [63, 68, 72]), (48, [63, 67, 72]), (48, [60, 63, 67])]): M.p2(cordas([r] + ch, 4 * b + 1.6, 0.055, 1500, 1.2, 1.4), 1.6 + c * 4 * b, 1, 0.6); M.p2(coro2(ch[1:], 4 * b + 1.4, 0.035, 'u', 1.2, 1.2, 2), 1.6 + c * 4 * b, 1, 0.7)
    k = 0
    while k < 32:
        if mel[k]: d = 1 + (1 if k + 1 < 32 and mel[k + 1] == 0 else 0); M.p(vidro_h(mel[k] + 12, d * b + 1.5, 0.12), 1.6 + k * b, 1, 0.5 * np.sin(k), 0.8); M.p(vidro_h(mel[k], d * b + 1.2, 0.05), 1.6 + k * b, 1, -0.5 * np.sin(k), 0.8); M.p(caixinha(mel[k] + 24, 1.6, 0.025), 1.6 + k * b, 1, 0, 0.9)
        k += 1
    return M.fim(4.5, 200, 8000, 1.3)

def m_luto():  # o boné verde: violão, cordas e um coro que mal se ouve, com o tema da Mari
    D = 17.1; M = Mesa(D, 5); b = 0.95; AC = [(43, [59, 62, 67]), (38, [57, 62, 66]), (40, [59, 64, 67]), (36, [60, 64, 67]), (43, [55, 59, 62])]
    for c, (r, ch) in enumerate(AC):
        t0 = 0.3 + c * 4 * b; M.p2(cordas([r - 0, r + 12] + ch, 4 * b + 1.2, 0.09, 1600, 0.9, 1.0), t0, 1, 0.45); M.p2(coro2([m + 12 for m in ch[:2]], 4 * b + 1.0, 0.045, 'o', 1.0, 1.0), t0, 1, 0.6); [M.p(ks(mid(m), 3.0, 0.19 if k == 0 else 0.12, 0.997, 0.55), t0 + k * .66 * b + .012 * rng.random(), 1, -0.3, 0.35) for k, m in enumerate([r + 12, ch[0], ch[1], ch[2], ch[1], ch[0]])]
    for a, d, m in [(0, 1, 71), (1, 1, 74), (2, 2, 76), (4, 3, 74), (8, 1.5, 76), (9.5, .5, 74), (10, 2, 71), (12, 1, 72), (13, 1, 71), (14, 2, 69), (16, 2, 67)]: M.p(violino(m, d * b * 1.02 + .15, 0.17), 0.3 + a * b, 1, 0.25, 0.5); M.p(violino(m - 12, d * b * 1.02 + .15, 0.08), 0.3 + a * b, 1, -0.3, 0.5)
    return M.fim(3.0, 180, 6000)

def m_oper():  # "operação": o pátio em movimento, samba-funk de planilha; para no "não tem gelo"
    corte = T('semgelo', 0.55) - T('patio'); D = 15.6; M = Mesa(D, 3); b = 60 / 112; s = b / 4; n = int(corte / (4 * b)) + 1
    for c in range(n):
        t0 = c * 4 * b; r = (38, 38, 43, 45)[c % 4]; ch = ([62, 65, 69, 72], [62, 65, 69, 72], [62, 65, 67, 71], [61, 64, 67, 71])[c % 4]
        for p, m in ((0, r), (3, r), (6, r + 12), (7, r + 10), (10, r + 7), (11, r), (14, r + 5)): M.p(baixo(m - (0 if m < 44 else 12), s * 2.2, 0.55), t0 + p * s)
        for k in range(16):
            tk = t0 + k * s + (0.012 if k % 2 else 0); M.p(chimbal(0.12 if k % 4 == 2 else 0.06), tk, 1, 0.4, 0.1); M.p(shaker(0.10 if k % 2 == 0 else 0.06), tk, 1, -0.5, 0.15); M.p(tamborim(0.18), tk, 1, -0.6, 0.2) if k in (0, 2, 4, 6, 7, 9, 11, 13, 14) else None
            if k in (3, 6, 11, 14): [M.p(ks(mid(m), 0.16, 0.10, 0.97, .9) * np.exp(-tt(.16) / .05), tk, 1, 0.35, 0.15) for m in ch]
        [M.p(kick(0.9), t0 + p * s) for p in (0, 6, 10)]; [M.p(caixa(0.30), t0 + p * s, 1, 0, 0.2) for p in (4, 12)]; [M.p(agogo(a, 0.09), t0 + p * s, 1, 0.6, 0.25) for p, a in ((0, 1), (3, 1), (6, 0), (8, 0), (11, 1), (14, 0))]
        if c >= 1: [M.p(rhodes(m, b * .9, 0.05), t0 + p * s, 1, -0.2, 0.25) for p in (2, 9) for m in ch]
        if c % 2 == 1: [trompetes(m, d * s * .9, M, t0 + p * s, 0.09, m - 4) for p, d, m in ((8, 1, 74), (10, 1, 77), (11, 3, 79), (15, 1, 77))]
    x = M.fim(1.2); k = int(corte * SR); f = int(.5 * SR); L = x.shape[1]; # freio de fita: a música perde o giro
    vel = np.interp(np.arange(L), [0, k - 1, k + f], [1, 1, 0]); pos = np.minimum(np.cumsum(vel), L - 2); i0 = pos.astype(int); fr = pos - i0; x = x[:, i0] * (1 - fr) + x[:, i0 + 1] * fr; e = np.ones(L); e[k:k + f] = np.linspace(1, 0, f) ** .5; e[k + f:] = 0; x = x * e
    N2 = Mesa(D, 3); t = tt(D - corte); N2.p(sum(np.sin(2 * np.pi * q * t) * a for q, a in ((36.7, .3), (73.4, .12))) * np.minimum(1, t / 1.0) * np.clip((D - corte - t) / 1, 0, 1), corte, 0.6, 0, 0.1); [N2.p(pizz(m, .8, .2), corte + 1.0 + k2 * .55, 1, 0, .5) for k2, m in enumerate((50, 48, 46, 45))]
    return x + N2.fim(2.5)

def m_ti1():  # sozinho na cabine: viola caipira
    M = Mesa(11.7, 3); [M.p2(cordas(ms, 5.4, 0.07, 1500, 1.2, 1.4), o, 1, .5) for o, ms in ((0, [38, 50, 57, 62]), (4.3, [43, 50, 55, 59, 62]), (8.4, [45, 52, 57, 61, 64]))]
    for a, m in ((0.4, 62), (.75, 66), (1.1, 69), (1.9, 74), (2.9, 73), (3.4, 69), (4.4, 67), (4.75, 71), (5.1, 74), (5.9, 79), (6.9, 78), (7.4, 74), (8.4, 69), (8.75, 73), (9.1, 76), (9.5, 79), (10.0, 78), (10.5, 76), (11.0, 73)): M.p(viola_nota(m, 2.6, 0.20), a, 1, -0.15, 0.45)
    M.p(prato_rev(2.2, .09), 9.5, 1, 0, .3); [M.p(tom(62, .03 + .012 * k), 10.2 + k * .15, 1, 0, .3) for k in range(10)]; return M.fim(2.6, 180, 6500)

def m_tiao():  # Pé-de-Chumbo: o gelo chegou. Metais e viola, depois conversa, depois a corrente de gelo
    D = 36.3; M = Mesa(D, 3); b = 31.6 / 14 / 4; c4 = 4 * b; AC = [(38, [62, 66, 69]), (43, [62, 67, 71]), (45, [61, 64, 69]), (38, [62, 66, 69]), (47, [62, 66, 71]), (43, [62, 67, 71]), (45, [61, 64, 69]), (47, [62, 66, 71]), (43, [59, 62, 67]), (38, [57, 62, 66]), (45, [57, 61, 64]), (43, [59, 62, 67]), (45, [61, 64, 69]), (45, [61, 64, 67, 69]), (38, [62, 66, 69]), (45, [61, 64, 69])]
    ponteio = lambda ch, r: [r + 12, ch[0], ch[1], ch[2], ch[0] + 12, ch[2], ch[1], ch[0]]
    for c, (r, ch) in enumerate(AC):
        t0 = c * c4; A = c < 2; C = 7 <= c < 14; Z = c >= 14; g = 1.0 if A or Z else 0.62 if not C else 0.42
        [M.p(viola_nota(m, .9, (0.17 if k % 4 == 0 else 0.11) * (1.1 if not C else .8)), t0 + k * b / 2 + (b / 4 * 0), 1, -0.4, 0.25) for k, m in enumerate(ponteio(ch, r))]
        M.p2(cordas([r, r + 12] + ch, c4 + .6, 0.15 * (g if not C else .9), 2600 if not C else 2000, .3, .6), t0, 1, .35)
        if not C or c >= 12:
            u = 1 if not C else (c - 11) / 3
            for k in range(4): M.p(baixo(r if k % 2 == 0 else r + 7, b * .85, .5 * max(g, u * .7)), t0 + k * b); M.p(surdo(.85 * max(g, u * .8)), t0 + k * b, 1, 0, .15) if k % 2 == 0 or A or Z else None
            for k in range(8): M.p(shaker(.09), t0 + k * b / 2, 1, .5, .15); M.p(caixa((.22 if k % 4 == 2 else .07) * max(g, u)), t0 + k * b / 2, 1, .15, .2)
        if A or Z:
            for k in range(16): M.p(tamborim(.15 if k in (0, 3, 6, 8, 10, 13) else .03), t0 + k * b / 4, 1, -.6, .2)
            [M.p(metal(m, c4 * .9, .06, 2600), t0, 1, p, .3) for m, p in zip([x - 12 for x in ch], (-.5, 0, .5))]; M.p(metal(r - (12 if r > 43 else 0), c4 * .9, .16, 900), t0, 1, 0, .15)
    fan = [(0, .5, 62), (.5, .5, 66), (1, .5, 69), (1.5, 2.2, 74), (4, .5, 71), (4.5, .5, 74), (5, 1.4, 79), (6.5, .5, 78), (7, .9, 76), (8, 2.6, 78)]
    for a, d, m in fan: trompetes(m, d * b * .97, M, a * b, .14, m - (5 if m in (74, 79) else 4 if m in (66, 78) else 3)); M.p(metal(m - 12, d * b * .97, .09, 2200), a * b, 1, 0, .3)
    M.p(taiko(1.1), 0, 1, 0, .4); M.p(prato(3, .30), 0, 1, .3, .3); M.p(taiko(.9), 2 * c4, 1, 0, .4)
    for a, d, m in [(12, 1, 69), (13, 1, 74), (14, 2, 78), (16, 3, 76), (20, 1, 74), (21, 1, 71), (22, 2, 74), (24, 3, 73)]: M.p(viola_nota(m, d * b + 1.2, .20), a * b, 1, .2, .4)   # viola respondendo o Baiano e a Cida
    for a, d, m in [(29, 1, 66), (30, 1, 69), (31, 1, 71), (32, 3, 69), (36, 1, 69), (37, 1, 71), (38, 2, 73), (40, 3, 74), (44, 1.5, 71), (45.5, .5, 69), (46, 2, 66), (48, 3, 67), (52, 1, 69), (53, 1, 71), (54, 2, 73)]: M.p(violino(m + 0, d * b * 1.02 + .1, .15), a * b, 1, .25, .45); M.p(violino(m + 12, d * b * 1.02 + .1, .05), a * b, 1, -.3, .5)
    e5 = F('c05') + 3.1 - T('portao'); [M.p(caixinha(m, 1.6, .07), e5 + k * .13, 1, -.4 + .2 * k, .5) for k, m in enumerate((86, 88, 90, 93, 98))]   # cinco estrelas
    t0 = 14 * c4; M.p(prato_rev(1.8, .30), t0 - 1.8, 1, 0, .2); [M.p(caixa(.06 + .018 * k), t0 - 16 * b / 8 + k * b / 8, 1, 0, .2) for k in range(16)]; M.p(taiko(1.1), t0, 1, 0, .4); M.p(prato(2.6, .32), t0, 1, -.3, .3)
    for a, d, m in [(0, 1, 74), (1, .5, 74), (1.5, .5, 76), (2, 1, 78), (3, 1, 81), (4, .75, 79), (4.75, .25, 78), (5, 1, 76), (6, .5, 74), (6.5, .5, 73), (7, 1, 76)]: trompetes(m, d * b * .95, M, t0 + a * b, .15, m - (4 if m in (78, 81) else 3)); M.p(viola_nota(m, d * b + .3, .14), t0 + a * b, 1, -.4, .2)
    tf = t0 + 8 * b; [M.p(metal(m, .5, .13, 4500), tf, 1, p, .3) for m, p in ((50, 0), (62, -.4), (69, .4), (74, -.2), (78, .2))]; M.p(taiko(1.2), tf, 1, 0, .4); x = M.fim(1.7); return x[:, :int((D + .9) * SR)]

def m_vilao():  # a live do veneno: grave roxo e sirene; depois, a porta da Dona Neide
    D = 20.3; M = Mesa(D, 2); b = 60 / 124; ch = T('porta', 4.4) - T('veneno')
    for c in range(5):
        t0 = c * 4 * b; r = (36, 36, 32, 31, 36)[c]
        if t0 > 8.6: break
        for k in range(4): M.p(kick(1.0), t0 + k * b) if k in (0, 2) else M.p(palma(.4), t0 + k * b, 1, 0, .3)
        t = tt(4 * b); M.p(np.tanh(2 * np.sin(2 * np.pi * mid(r) * t)) * np.interp(t % (2 * b), [0, .01, 1.4 * b, 2 * b], [0, 1, .5, 0]) * .28, t0)
        for k in range(16): M.p(chimbal(.11 if k % 2 == 0 else .05), t0 + k * b / 4, 1, .4, .1); M.p(banda(saw(mid(r + (24, 27, 31, 36, 34, 31, 27, 24)[k % 8]), b / 4) * dec(b / 4, .06), 200, 2600) * .13, t0 + k * b / 4, 1, -.5 + (k % 4) * .33, .3)
        [M.p2(cordas([r + 24, r + 27, r + 31], 4 * b, .10, 2200, .05, .2, trem=.3), t0, 1, .3)]
    t = tt(8.8); M.p(np.sin(2 * np.pi * np.cumsum(620 + 170 * np.sign(np.sin(2 * np.pi * 1.03 * t))) / SR) * .025, 0, 1, .5, .3)
    t0 = 9.4; k = 0
    while t0 < ch - .1: M.p(pizz((48, 0, 51, 0, 54, 0, 51, 50)[k % 8] or 36, .5, .15 if (48, 0, 51, 0, 54, 0, 51, 50)[k % 8] else .05), t0, 1, -.2, .4); M.p(aro(.06), t0 + .21, 1, .5, .4); t0 += .42; k += 1
    for a, d, m in ((10.6, .8, 60), (11.6, .5, 63), (12.2, 1.2, 62), (14.6, .4, 60), (15.0, .4, 63), (15.4, .4, 66), (15.9, .4, 65), (16.4, .4, 68), (16.9, .4, 71), (17.4, 1.4, 74)): M.p(clarinete(m, d, .10), a, 1, .2, .35)
    M.p2(cordas([60, 63, 66, 71], max(.3, ch - 17.2), .10, 4000, 1.0, .03, (.2, 1.6), .6), 17.2, 1, .3); x = M.fim(1.3); e = np.ones(x.shape[1]); i = int(ch * SR); e[i:i + 800] = np.linspace(1, 0, 800); e[i + 800:] = 0; return x * e

def m_derrota():  # duas mil portas fechadas: piano só; no fim, a ideia do Kaíque acende em maior
    D = 22.9; M = Mesa(D, 4); b = .95; vira = F('k03') - T('portas')
    for c, (r, ch) in enumerate([(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (40, [56, 59, 64]), (45, [57, 60, 64])]):
        t0 = .4 + c * 4 * b; M.p2(cordas([r - 12, r] + ch, 4 * b + 1.2, .075, 1300, 1.0, 1.2), t0, 1, .5); [M.p(piano(m, 3.2, .16), t0 + k * b, 1, -.2, .45) for k, m in enumerate((r, ch[1], ch[2], ch[1]))]
    for a, d, m in [(0, 1.5, 76), (1.5, .5, 74), (2, 2, 72), (4, 1.5, 72), (5.5, .5, 71), (6, 2, 69), (8, 2, 67), (10, 1, 72), (11, 1, 71), (12, 3, 68), (16, 2, 69)]: M.p(piano(m, d * b + 2, .26), .4 + a * b, 1, .15, .5); M.p(violino(m - 12, d * b * 1.02, .05), .4 + a * b, 1, .4, .6) if a >= 8 else None
    M.p2(cordas([53, 60, 65, 69], 2.4, .09, 2600, .5, 1), vira, 1, .5); M.p2(cordas([55, 62, 67, 71, 74], 2.6, .11, 3200, .5, 1.2, (.7, 1.2)), vira + 1.9, 1, .5); [M.p(caixinha(m, 1.6, .07), vira + .2 + k * .31, 1, .5 * np.sin(k), .6) for k, m in enumerate((77, 81, 84, 89, 86, 84, 83, 86, 91, 95, 98))]
    return M.fim(3.2, 180, 6500)

def m_live():  # "Oi. Meu nome é Helena." começa com uma nota só e vira uma cidade inteira; corta no silêncio
    D = T('abre') - T('live1'); M = Mesa(D, 4); b = D / 48; c4 = 4 * b; o = lambda x: x - T('live1')
    AC = [(48, [60, 64, 67]), (47, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69]), (48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69]), (41, [57, 60, 65]), (43, [59, 62, 67]), (45, [60, 64, 69]), (43, [60, 62, 67])]
    for c, (r, ch) in enumerate(AC):
        t0 = c * c4; g = np.interp(c, [0, 2, 6, 8, 11], [.35, .5, .75, 1.0, 1.5]); M.p2(cordas([r - 12, r] + ch, c4 + .7, .12 * g, 1500 + 220 * c, .7, .8, (.9, 1.1) if c < 11 else (.9, 1.6)), t0, 1, .4)
        if c == 0: [M.p(piano(72, 3, .16), t0 + k * b, 1, 0, .5) for k in (0, 1, 2, 3)]
        else: ar = [r, ch[0], ch[1], ch[2], ch[0] + 12, ch[2], ch[1], ch[0]]; [M.p(piano(ar[k], 2.0, (.12 if k else .18) * (0.8 + .5 * g)), t0 + (k * .5 + .01 * rng.random()) * b, 1, -.25, .35) for k in range(8)]
        if c >= 4: M.p(baixo(r - 12, c4 * .9, .26 * g), t0)
        if c >= 6: [M.p(taiko(.42 * g, 48), t0 + k * b + q, 1, 0, .4) for k in (0, 2) for q in ((0, .24) if c >= 8 else (0,))]
        if c >= 8:
            [M.p2(cordas([ch[k % 3] + (12 if k % 4 > 1 else 0)], b / 4 * .95, .10 * g, 3800, .01, .03, n=4), t0 + k * b / 4, 1, .2) for k in range(16)]; M.p2(coro2([m + 12 for m in ch], c4 + .5, .075 * g, 'a', .5, .5), t0, 1, .5)
        if c >= 10: [M.p(caixa((.03 + .010 * (k + 16 * (c - 10))) * .8), t0 + k * b / 4, 1, .1, .3) for k in range(16)]; [M.p(metal(m, c4 * .95, .06, 3000), t0, 1, p, .35) for m, p in zip(ch, (-.5, 0, .5))]
    for a, d, m in [(3, 1, 67), (4, 2, 76), (6, 1, 74), (7, 1, 72), (8, 3, 71), (11, 1, 72), (12, 3, 74)]: M.p(piano(m, d * b + 1.8, .22), a * b, 1, .15, .45)
    h = o(F('h08'))   # cada um com o seu instrumento: a viola do Tião, a sanfona da Vó, o violino da Mari
    [M.p(viola_nota(m, 1.8, .24), h + .1 + a, 1, -.5, .4) for a, m in ((0, 67), (.28, 72), (.56, 76), (1.0, 79))]; [M.p(sanfona(m, d, .17, .05), h + 2.2 + a, 1, .45, .4) for a, d, m in ((0, .42, 74), (.45, .42, 76), (.9, 1.1, 79))]
    [M.p(violino(m, d, .20), h + 4.5 + a, 1, 0, .5) for a, d, m in ((0, .6, 76), (.55, .6, 79), (1.1, 1.8, 81))]; [M.p(metal(m, 1.9, .035, 900), h + 4.9, 1, p, .8) for m, p in ((48, -.3), (55, .3), (60, 0))]
    for a, d, m in [(32, 2, 77), (34, 2, 81), (36, 3, 79), (39, 1, 81), (40, 2, 84), (42, 2, 83), (44, 1, 81), (45, 1, 83), (46, 2, 86)]: M.p(violino(m, d * b * 1.02, .16), a * b, 1, .25, .4); M.p(violino(m - 12, d * b * 1.02, .11), a * b, 1, -.25, .4); M.p(metal(m - 12, d * b * .97, .07, 3200), a * b, 1, 0, .35) if a >= 40 else None
    M.p(prato_rev(3.0, .34), D - 3.0, 1, 0, .2); x = M.fim(2.4, 180, 6500); e = np.ones(x.shape[1]); i = int(D * SR); e[i:] = 0; e[i - 1200:i] = np.linspace(1, 0, 1200); x = x * e
    r = lp2(reverb_st(x[:, i - int(1.2 * SR):i], 3.0), 200, 5000); y = np.concatenate([x[:, :i], np.zeros((2, r.shape[1]))], 1); y[:, i - int(1.2 * SR):i - int(1.2 * SR) + r.shape[1]] += r * .22 * np.concatenate([np.linspace(0, 1, int(1.2 * SR)) ** 2, np.ones(r.shape[1] - int(1.2 * SR))]); return y
def reverb_st(x, t60):  # só a cauda
    n = int(t60 * SR); out = []
    for c in x: ir = banda(rng.standard_normal(n) * np.exp(-6.9 * tt(t60)[:n] / t60), 180, 6000); w = conv(c, ir); out.append(w * rms(c) / rms(w[:len(c)]))
    return np.stack(out)

def m_janela():  # o filho acorda; a primeira janela abre
    D = 7.2; M = Mesa(D, 3); j = 6.0; M.p2(cordas([41, 53, 60, 65, 69], 3.2, .10, 2200, .8, .8), 0, 1, .5); M.p2(cordas([43, 55, 59, 62, 67], 3.0, .12, 2600, .5, .6, (.8, 1.3)), 2.9, 1, .5); [M.p(caixinha(m, 1.8, .10), a, 1, p, .6) for a, m, p in ((.3, 81, -.3), (.95, 84, .2), (1.6, 89, -.1), (2.6, 86, .3), (3.3, 83, -.3), (4.4, 79, 0), (4.75, 83, .2), (5.1, 86, -.2), (5.45, 91, .3))]
    M.p(prato_rev(1.6, .22), j - 1.6, 1, 0, .3); M.p2(cordas([48, 60, 64, 67, 72, 76, 79], 2.6, .15, 5200, .06, 1.6), j, 1, .4); M.p2(coro2([72, 76, 79], 2.4, .08, 'a', .12, 1.4), j, 1, .5); [M.p(caixinha(84 + m, 1.6, .06), j + k * .045, 1, -.8 + k * .16, .6) for k, m in enumerate((0, 4, 7, 12, 16, 19, 24, 19, 16, 12, 7))]; M.p(taiko(.32), j, 1, 0, .4); return M.fim(2.4)

def m_rufa():  # rufo de caixa, "solta a marchinha!", apito
    D = SH['folioes']['t0'] - SH['trio']['t0']; M = Mesa(D, 1); f = F('k05', 2.5) - T('trio'); k = 0; tk = 0.0
    while tk < f: u = tk / f; M.p(caixa(.05 + .16 * u ** 1.5), tk + .003 * rng.random(), 1, .15, .25); tk += .052
    t = tt(f); M.p(np.sin(2 * np.pi * 48 * t) * np.interp(t, [0, f], [.03, .10]), 0, 1, 0, .1); M.p2(cordas([43, 55, 62, 67], f, .10, 3000, 1.5, .05, (.3, 1.3), .4), 0, 1, .3); r = D - f
    [M.p(apito(d, .26), f + a, 1, -.2, .35) for a, d in ((.03, .13), (.19, .13), (.35, max(.12, r - .40)))]; M.p(caixa(.4), D - .16, 1, 0, .2); M.p(caixa(.45), D - .08, 1, 0, .2); return M.fim(1.2)[:, :int((D + .3) * SR)]

MEL1 = [(0, 2, 72), (2, 1, 76), (3, 1, 76), (4, 2, 79), (6, 1, 76), (7, 1, 74), (8, 2, 74), (10, 1, 71), (11, 1, 72), (12, 1, 74), (13, 1, 76), (14, 2, 74), (16, 1, 71), (17, 1, 71), (18, 1, 74), (19, 1, 74), (20, 2, 79), (22, 1, 77), (23, 1, 76), (24, 2, 76), (26, 1, 74), (27, 1, 72), (28, 3, 72)]
MEL2 = [(0, 2, 77), (2, 1, 77), (3, 1, 77), (4, 2, 81), (6, 1, 77), (7, 1, 76), (8, 2, 76), (10, 1, 72), (11, 1, 74), (12, 1, 76), (13, 1, 79), (14, 2, 76), (16, 1, 74), (17, 1, 74), (18, 1, 77), (19, 1, 76), (20, 2, 74), (22, 1, 71), (23, 1, 74), (24, 2, 72), (26, 1, 76), (27, 1, 79), (28, 3, 84)]
HM1 = ['C', 'C', 'C', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'G', 'C', 'G', 'C', 'C']; HM2 = ['F', 'F', 'F', 'F', 'C', 'C', 'C', 'C', 'G', 'G', 'G', 'G', 'C', 'C', 'C', 'C']; ACM = {'C': (48, [60, 64, 67]), 'G': (43, [59, 62, 65]), 'F': (41, [60, 65, 69]), 'A': (45, [57, 61, 64])}
def m_marcha():  # a marchinha original da série, de bloco completo: metais, tuba, flauta, batucada, e o povo cantando das janelas (sobe um tom)
    D = SH['clientes']['t1'] - SH['folioes']['t0']; jan = T('janelas') - T('folioes'); b = jan / 28; M = Mesa(D, 3); seg = [(0, 14, MEL2, HM2, 0), (14, 16, MEL1, HM1, 2), (30, 16, MEL2, HM2, 2)]
    TER = {72: 69, 74: 71, 76: 72, 77: 74, 79: 76, 81: 77, 71: 67, 84: 79}
    for c0, nc, mel, hm, tr in seg:
        for k in range(nc):
            c = c0 + k; t0 = c * 2 * b
            if t0 > D: break
            r, ch = ACM[hm[k]]
            if c == 13: r, ch = ACM['A']
            g = 1.0 if c >= 14 else .85; M.p(metal(r - 12 + tr, b * .55, .34, 750), t0, 1, 0, .12); M.p(metal((r - 5 if r != 41 else r - 12 + 7) + tr, b * .5, .26, 750), t0 + b, 1, 0, .12); M.p(baixo(r - 12 + tr, b * .5, .4), t0)
            for q in (.5, 1.5): [M.p(metal(m - (0 if tr else 0) + tr - 12 + 12 * (m < 60), b * .28, .055, 2600), t0 + q * b, 1, p, .2) for m, p in zip(ch, (-.6, -.45, -.3))]; [M.p(ks(mid(m + tr), .22, .07, .985, .9), t0 + q * b, 1, .55, .15) for m in ch]
            for q in range(8):
                tk = t0 + q * b / 4; M.p(caixa((.24 if q in (0, 4) else .15 if q in (3, 6) else .07) * g), tk, 1, .22, .2); M.p(tamborim((.17 if (q + 8 * (c % 2)) in (0, 2, 4, 6, 7, 9, 11, 13, 14) else .03) * g), tk, 1, -.55, .2); M.p(shaker(.08), tk, 1, .7, .1); M.p(pandeiro('p' if q == 0 else 't' if q == 4 else 'j', .16), tk, 1, -.75, .15)
            M.p(surdo(.6), t0, 1, .1, .15); M.p(surdo(1.0 * g), t0 + b, 1, -.1, .2); M.p(repique(.22), t0 + 1.75 * b, 1, .5, .2)
            if c % 4 == 3: [M.p(repique(.26, 250 + 30 * (q % 2)), t0 + b + q * b / 6, 1, .45, .2) for q in range(6)]
            if c % 2 == 0: [M.p(agogo(a, .07), t0 + q * b / 4, 1, .65, .2) for q, a in ((0, 1), (2, 1), (4, 0), (6, 0), (7, 1), (10, 0), (12, 1), (14, 0))]
        lim = nc * 2
        for a, d, m in mel:
            if a >= lim or c0 * 2 * b + a * b > D: continue
            if c0 == 0 and a >= 26: m = {26: 73, 27: 76}.get(a, m); d = 1
            d = min(d, lim - a); t0 = (c0 * 2 + a) * b; trompetes(m + tr, d * b * .9, M, t0, .125, TER.get(m, m - 3) + tr); M.p(metal(m + tr - 12, d * b * .9, .07, 2600), t0, 1, .1, .25)
            M.p(flauta2(m + 12 + tr, d * b * .9, .055), t0, 1, .4, .3); M.p(clarinete(TER.get(m, m - 3) + 12 + tr, d * b * .9, .03), t0, 1, -.4, .3)
        if c0 >= 14: povo([(a, d, m + tr - 5 + 5) for a, d, m in mel if a * b + c0 * 2 * b < D], b, c0 * 2 * b, M, .030, 10, 'a', (0, -12, -12, 0), True, .95, .5)
    for a, m in ((3.0, 84), (3.25, 86), (3.5, 88), (3.75, 89), (4.0, 91), (11, 91), (11.25, 89), (11.5, 88), (11.75, 86), (19, 84), (19.25, 83), (19.5, 81), (19.75, 79)): M.p(flauta2(m, b * .24, .07), a * b, 1, .5, .35)   # apojaturas de flautim
    for c in (0, 14, 30): M.p(prato(2.4, .34), c * 2 * b, 1, .35, .25); M.p(taiko(1.0), c * 2 * b, 1, 0, .3)
    for c in range(2, 40, 2): M.p(prato(1.0, .07, .5), (c * 2 + 1) * b, 1, -.4, .2)
    [M.p(apito(d, .10), a * b, 1, -.6, .4) for a, d in ((27.0, .12), (27.35, .12), (27.7, .25))]; [M.p(repique(.4, 220 + 25 * k), (26 + k * .25) * b, 1, .4, .2) for k in range(8)]
    x = M.fim(1.6, 180, 7000); i = int((T('ultima') - T('folioes')) * SR); f = int(.12 * SR); L = lp2(x, 160, 1500); L = L * .75 + np.stack([banda(c, 160, 1300) for c in reverb_st(L, 1.8)[:, :x.shape[1]]]) * .55; w = np.zeros(x.shape[1]); w[i:] = 1; w = media(w, f); return x * (1 - w) + L * w

def m_mordida():  # o Valdo e os clientes: terror de desenho animado
    D = 12.8; M = Mesa(D, 2); b = .30; seq = [36, 0, 39, 0, 42, 0, 41, 38, 36, 0, 39, 0, 43, 0, 42, 41, 40, 39]
    for k, m in enumerate(seq):
        if m: M.p(metal(m, b * .8, .30, 700), k * b, 1, -.2, .25); M.p(pizz(m + 12, .5, .20), k * b, 1, .2, .3)
        M.p(aro(.07), (k + .5) * b, 1, .5, .3)
    for a in (.42, .92): M.p2(cordas([66, 67, 72, 73, 78], .55, .30, 5200, .01, .3), a, 1, .35); M.p(cuica(420, 820, .26, .24), a + .10, 1, .4, .3); M.p(taiko(.9), a, 1, 0, .3); [M.p(caixinha(m, .5, .10), a + .02 * k, 1, -.4, .3) for k, m in enumerate((96, 95, 91))]
    [M.p(cuica(f, f * 1.5, .2, .16), a, 1, .3, .3) for a, f in ((1.95, 420), (2.25, 380), (2.55, 420), (2.85, 340), (3.2, 300))]; M.p(taiko(1.0), 3.62, 1, 0, .4)
    o = 5.6; v = F('v09') - T('mordem'); M.p2(cordas([48, 55, 61, 66], D - v, .10, 2600, 1.6, .05, (.3, 1.7), .5), v, 1, .4); M.p2(cordas([84, 85], D - v, .05, 7000, 2.0, .05, (.2, 1.8), .6), v, 1, .5); [M.p(pizz(m, .5, .12), v + k * .42, 1, .3 * (-1) ** k, .4) for k, m in enumerate((60, 59, 58, 57, 56, 55, 54))]
    s = LN['v09']['t1'] - T('mordem') + .25; M.p2(cordas([42, 54, 60, 61, 66, 67, 72], .7, .34, 6000, .008, .3), s, 1, .5); M.p(taiko(1.2), s, 1, 0, .5); M.p(cuica(700, 260, .5, .22), s + .12, 1, 0, .4); x = M.fim(1.6); return x[:, :int((D + 1.0) * SR)]

def m_caixinha():  # a dança do coach: o "produto" numa caixinha de som com a pilha acabando
    D = 6.6; v = m_eletro_()[:int(12 * SR)]; v = np.tanh(3.2 * pico(banda(v, 480, 4200), 1.0)) * .5; n = int(D * SR); vel = np.interp(np.arange(n) / SR, [0, 1.6, 4.6, 6.0, D], [.94, .90, .80, .45, .12]); vel *= 1 + .012 * np.sin(2 * np.pi * 1.7 * np.arange(n) / SR); pos = np.cumsum(vel); i0 = pos.astype(int); fr = pos - i0; y = v[i0] * (1 - fr) + v[i0 + 1] * fr
    y *= np.interp(np.arange(n) / SR, [0, .3, 5.6, D], [0, 1, .9, 0]); w = reverb(y, 1.4, .30, 300, 3000)[:n + SR]; return np.stack([w, np.roll(w, int(.006 * SR))])
def m_eletro_(): return globals()['m_eletro']()

def m_vo():  # sanfona sozinha: a Vó entra na decisão do Kaíque
    D = 19.9; M = Mesa(D, 5); b = .93; eco = T('cabe', 2.1) - T('cabe'); AC = [(45, [57, 60, 64]), (38, [57, 62, 65])]
    for c, (r, ch) in enumerate(AC): t0 = c * 4 * b; M.p(sanfona(r, 4 * b * .95, .12, .25, .06), t0, 1, -.2, .4); [M.p(sanfona(m, 4 * b * .9, .035, .5, 0, 2500), t0 + .1, 1, .3, .45) for m in ch]
    for a, d, m in [(0, 2, 76), (2, 1, 74), (3, 1, 72), (4, 3, 74), (7, 1, 72)]: M.p(sanfona(m, d * b * .97, .20, .12 if d > 1 else .06, .10 if d >= 3 else 0), a * b, 1, .05, .45)
    s = T('psst', .9) - T('cabe'); M.p2(cordas([57, 64, 69, 73, 76], 3.4, .10, 4200, .15, 1.8), s, 1, .6); [M.p(caixinha(m, 1.8, .07), s + .06 * k, 1, .7 * np.sin(k * 2), .7) for k, m in enumerate((93, 97, 100, 105, 100, 97))]
    q = T('porque', .5) - T('cabe'); [M.p(sanfona(m, d, v, .15, fl), q + a, 1, p, .45) for a, d, m, v, fl, p in ((0, 1.7, 73, .16, .08, 0), (0, 3.4, 45, .10, .05, -.3), (0, 3.4, 57, .05, 0, .3), (0, 3.4, 64, .04, 0, .3), (1.75, .8, 71, .15, 0, 0), (2.6, 1.6, 69, .16, .1, 0), (3.6, 4.2, 38, .10, .05, -.3), (3.6, 4.2, 54, .04, 0, .3), (3.6, 4.2, 62, .04, 0, .3), (4.3, .8, 66, .13, 0, 0), (5.1, 1.0, 69, .14, 0, 0))]
    f = LN['k09']['t1'] - T('cabe') + .25; M.p(sanfona(69, 2.0, .15, .2, .15), f, 1, 0, .5); M.p(sanfona(45, 2.0, .10, .2, .1), f, 1, -.2, .5); M.p(sanfona(64, 2.0, .05, .3), f, 1, .3, .5); M.p(piano(57, 3, .16), f, 1, 0, .5); return M.fim(2.8, 180, 6000)

def m_xote():  # "Xote da Vó Zefa": a toada dela em maior, com zabumba, triângulo, sanfona, rabeca, violão e a Paulista cantando
    D = SH['concluir']['t1'] - SH['forro']['t0']; M = Mesa(D, 3); b = .60; n = int(D / b / 4) + 1
    for c in range(n):
        r, ch = ACV[c % 8]; t0 = c * 4 * b
        for h in range(2):
            o = t0 + h * 2 * b; [M.p(zabumba(g), o + p * b, 1, 0, .12) for p, g in ((0, .95), (.75, .6), (1.5, .35))]; [M.p(bacalhau(g), o + p * b, 1, .2, .2) for p, g in ((.5, .13), (1.0, .26), (1.75, .12))]; [M.p(triangulo(q % 4 == 2, .10 if q % 4 == 2 else .055), o + q * b / 4, 1, .6, .2) for q in range(8)]
            M.p(baixo(r if r < 45 else r - 12, b * .9, .5), o); M.p(baixo((r if r < 45 else r - 12) + 7, b * .8, .42), o + b); M.p(baixo((r if r < 45 else r - 12) + 12, b * .35, .28), o + 1.5 * b)
            for p in (.5, 1.5): [M.p(sanfona(m, b * .36, .045, .008), o + p * b, 1, -.35, .2) for m in ch]; M.p(violao(ch, .4, .10, brilho=.8), o + p * b, 1, .5, .2)
            M.p(palma(.10), o + b, 1, -.6, .35); M.p(palma(.10), o + b + .012, 1, .6, .35)
    mel = [(a + 32 * v, d, m) for v in range(2) for a, d, m in VO if (a + 32 * v) * b < D - .3]
    for a, d, m in mel: dd = d * b * .95; M.p(sanfona(m, dd, .20, .02, .08 if d >= 3 else 0), a * b, 1, -.12, .28); M.p(sanfona(terca_abaixo(m, ESC_D_), dd, .10, .02), a * b, 1, .15, .28)
    for a, d, m in mel:
        if d >= 3: [M.p(sanfona(q, b * .22, .11, .008), (a + 1.5 + k * .25) * b, 1, -.2, .3) for k, q in enumerate((m + 5 if m + 5 in ESC_D_ else m + 4, m + 4 if m + 4 in ESC_D_ else m + 3, m + 2, m)) if (a + 1.5 + k * .25) * b < D]
    for a, d, m in mel:
        if a >= 8: M.p(violino(terca_abaixo(m, ESC_D_), d * b * .98, .06), a * b, 1, .45, .35)
    povo([(a, d, m - 12) for a, d, m in mel if 8 <= a < 32], b, 0, M, .026, 10, 'a', (0, 0, 12, 0), True, .95, .5); M.p(prato(2.2, .16), 0, 1, .3, .3); M.p(taiko(.6), 0, 1, 0, .3)
    x = M.fim(1.6, 180, 6500); i = int((T('concluir') - T('forro')) * SR); L1 = lp2(x, 150, 2600); L2 = lp2(x, 170, 750); w = np.zeros(x.shape[1]); w[i:] = 1; w = media(w, int(.3 * SR)); tq = np.arange(x.shape[1]) / SR; v = np.interp(tq, [i / SR, i / SR + 3, i / SR + 8.4], [0, .2, 1]); e = np.interp(tq, [0, i / SR + 7.8, D], [1, 1, .10]); e[int(D * SR):] = 0; return (x * (1 - w) + (L1 * (1 - v) + L2 * v) * w) * e
ESC_D_ = [57, 59, 61, 62, 64, 66, 67, 69, 71, 73, 74, 76, 78, 79, 81, 83, 85, 86]

def m_mari8():  # embaixo da voz dela: dois dedos de violão; acaba junto com o áudio
    a0 = F('m10') - T('play'); d = LN['m10']['t1'] - LN['m10']['t0']; M = Mesa(10.5, 3); b = d / 9.2
    for c, (r, ch) in enumerate([(43, [59, 62, 67]), (38, [57, 62, 66]), (36, [55, 60, 64])]): [M.p(ks(mid(m), 2.8, .16 if k == 0 else .11, .997, .5), a0 + (c * 3 + k * .5) * b, 1, -.15, .4) for k, m in enumerate([r + 12 if r < 40 else r, ch[0], ch[1], ch[2], ch[1], ch[0]]) if (c * 3 + k * .5) < 8.4]
    [M.p(ks(mid(m), 3, .15, .998, .6), a0 + q * b, 1, .2, .45) for q, m in ((0, 71), (1, 74), (2, 76), (3.4, 74), (6.0, 72), (7.0, 71), (8.0, 69))]; M.p(ks(mid(67), 3.0, .13, .998, .5), a0 + 9.0 * b, 1, 0, .5); return M.fim(2.4)

def m_tema():  # "MÃE!": o tema da série volta depois de quase um minuto de silêncio
    D = SH['jussara']['t1'] - SH['mae']['t0']; o = lambda x: x - T('mae'); M = Mesa(D, 5); g0 = o(F('k11')); hug = o(T('mae', 9.0)); b = (hug - g0) / 8
    [M.p(piano(m, 5, v), g0, 1, p, .5) for m, v, p in ((43, .30, -.2), (55, .22, -.1), (67, .26, .1), (79, .20, .2))]; M.p2(cordas([55, 62, 67, 71], hug - g0 + .2, .13, 3000, .8, .2, (.4, 1.5)), g0 + .05, 1, .45); M.p2(cordas([43, 50], hug - g0 + .2, .12, 1200, 1.5, .2, (.3, 1.5)), g0, 1, .3)
    for k, m in enumerate((67, 71, 74, 79, 74, 71, 74, 78)): M.p(piano(m, 2.4, .13 + .012 * k), g0 + (k + 0) * b, 1, .2, .4)
    M.p(prato_rev(2.4, .28), hug - 2.4, 1, 0, .25); [M.p(tom(58, .18 + .04 * k), hug - b + k * b / 8, 1, 0, .35) for k in range(8)]
    # abraço: tema inteiro (fraseado A cheio, fraseado B com sanfona e piano quando ele conta da avó)
    fA = o(T('minhaavo')); L = lambda a: hug + a * b
    for c, (r, ch) in enumerate(ACT[:4]):
        t0 = L(c * 4); cheio = c == 0; g = 1.0 if cheio else .55
        if t0 > o(T('escala')) - .4: break
        d = min(4 * b + .6, o(T('escala')) + .4 - t0); M.p2(cordas([r, r + 12] + ch + ([ch[1] + 12, ch[2] + 12] if cheio else []), d, .19 * g, 4200 if cheio else 2300, .12 if cheio else .5, .6), t0, 1, .4); ar = [r, ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[0]]; [M.p(piano(ar[k], 2.2, .15 * (1 if cheio else .8)), t0 + k * b / 2, 1, -.25, .35) for k in range(8) if t0 + k * b / 2 < o(T('escala'))]
        if cheio: M.p2(coro2([m + 12 for m in ch], d, .085, 'a', .15, .6), t0, 1, .5); M.p(taiko(1.0), t0, 1, 0, .45); M.p(taiko(.6), t0 + 2 * b, 1, 0, .4); M.p(prato(3.0, .28), t0, 1, .3, .35); [M.p(metal(m, d * .9, .06, 2800), t0, 1, p, .35) for m, p in zip([r + 12, ch[0], ch[2]], (-.5, 0, .5))]
    for a, d, m in TEMA[:8]:
        if L(a) > o(T('escala')) - .5: break
        if a < 4: M.p(violino(m, d * b * 1.02 + .1, .24), L(a), 1, .2, .4); M.p(violino(m + 12, d * b * 1.02 + .1, .12), L(a), 1, -.2, .45); trompetes(m - 0, d * b * .98, M, L(a), .06, None, .3, 3600)
        else: M.p(sanfona(m, d * b * .97, .15, .07, .08 if d >= 3 else 0), L(a), 1, .1, .4); M.p(piano(m, d * b + 1.4, .16), L(a), 1, -.1, .4)
    # guarnição: caixa baixinha de quartel e um acorde que sobe um degrau a cada "Presente!"
    e0 = o(T('escala')); j0 = o(T('jussara')); M.p2(cordas([38, 45, 50, 57], 7.2, .10, 1500, 1.0, 1.0), e0, 1, .4); q = .5; k = 0
    while e0 + .9 + k * q < j0 - 1.6: [M.p(caixa(v), e0 + .9 + k * q + p, 1, .2, .45) for p, v in (((0, .09), (.25, .045), (.375, .045)) if k % 2 == 0 else ((0, .07), (.125, .03), (.25, .045)))]; k += 1
    P = [o(F('bo03')), o(F('bo04')), o(T('escala', 8.83)), o(T('escala', 9.78)), o(F('bo05'))]; CH = [(43, [59, 62, 67]), (45, [60, 64, 69]), (47, [62, 66, 71]), (48, [64, 67, 72]), (50, [66, 69, 74])]
    for i, (p, (r, ch)) in enumerate(zip(P, CH)): dd = (P[i + 1] if i < 4 else j0 + 1.4) - p + .25; M.p2(cordas([r - 12, r] + ch, dd, .13 + .015 * i, 2400 + 300 * i, .05, .4), p, 1, .4); [M.p(piano(m, 2.6, .15), p, 1, 0, .4) for m in [r] + ch]; M.p(taiko(.45 + .08 * i), p, 1, 0, .4); [M.p(metal(m, min(.8, dd), .05, 2600), p, 1, pp, .35) for m, pp in zip(ch, (-.4, 0, .4))]
    M.p2(cordas([50, 57, 62, 67], 3.0, .07, 1700, .5, 1.6), j0 + .8, 1, .5); [M.p(piano(m, 2.6, .15), j0 + a, 1, .1, .5) for a, m in ((.6, 74), (1.4, 79), (4.1, 78), (4.7, 76), (5.4, 74))]; M.p2(cordas([48, 55, 60, 64, 67], 2.9, .09, 2000, .6, .3, (.6, 1.4)), o(F('b05')) - .2, 1, .45)
    s = o(F('b05', 1.75)); M.p(prato_rev(1.4, .2), s - 1.4, 1, 0, .3); q = .60
    for a, d, (r, ch) in ((0, 2, (43, [59, 62, 67])), (2, 1, (36, [60, 64, 67])), (3, 1, (38, [57, 62, 66])), (4, 3.4, (43, [59, 62, 67]))): M.p2(cordas([r, r + 12] + ch + [ch[1] + 12, ch[2] + 12], d * q + .3 + (1.4 if a == 4 else 0), .20, 4500, .05, .35 + (1.6 if a == 4 else 0)), s + a * q, 1, .4); M.p2(coro2([m + 12 for m in ch], d * q + .3 + (1.2 if a == 4 else 0), .08, 'a', .08, .4 + (1.2 if a == 4 else 0)), s + a * q, 1, .5); M.p(taiko(.9), s + a * q, 1, 0, .4); [M.p(metal(m, d * q, .07, 3000), s + a * q, 1, p, .35) for m, p in zip([r + 12] + ch, (0, -.5, .1, .5))]
    for a, d, m in ((0, 1, 71), (1, 1, 74), (2, 1, 76), (3, 1, 78), (4, 3.6, 79)): trompetes(m, d * q * .97, M, s + a * q, .13, m - (4 if m != 74 else 3)); M.p(violino(m + 12, d * q + .1, .14), s + a * q, 1, -.2, .4)
    [M.p(caixa(.16 if k % 4 == 0 else .07), s + k * q / 4, 1, .15, .3) for k in range(16)]; M.p(prato(3, .26), s, 1, .3, .3); M.p(prato(3.4, .30), s + 4 * q, 1, -.3, .35); return M.fim(2.6, 170, 6800)

CH_MEL = [(0, 1, 74), (1, 1, 71), (2, 1, 74), (3, 2, 79), (5, 1, 78), (6, 1, 79), (7, 1, 83), (8, 2, 81), (10, 1, 79), (11, 1, 78), (12, 3, 79), (15, 1, 76), (16, 1, 72), (17, 1, 76), (18, 1, 81), (19, 2, 84), (21, 1, 83), (22, 1, 81), (23, 1, 79), (24, 2, 78), (26, 1, 76), (27, 1, 74), (28, 3, 72), (31, 1, 69), (32, 1, 66), (33, 1, 69), (34, 1, 72), (35, 2, 78), (37, 1, 76), (38, 1, 74), (39, 1, 72), (40, 2, 75), (42, 1, 76), (43, 1, 75), (44, 3, 76), (47, 1, 78), (48, 1, 79), (49, 1, 78), (50, 1, 79), (51, 2, 83), (53, 1, 79), (54, 1, 74), (55, 1, 71), (56, 4, 67), (60, 1, 71), (61, 1, 74), (62, 1, 77), (63, 1, 79),
          (64, 3, 76), (67, 1, 79), (68, 2, 84), (70, 1, 83), (71, 1, 84), (72, 3, 87), (75, 1, 84), (76, 2, 79), (78, 2, 75), (80, 3, 74), (83, 1, 79), (84, 2, 83), (86, 1, 81), (87, 1, 79), (88, 3, 80), (91, 1, 83), (92, 2, 88), (94, 2, 86), (96, 2, 84), (98, 1, 83), (99, 1, 84), (100, 2, 81), (102, 2, 76), (104, 2, 78), (106, 1, 81), (107, 1, 84), (108, 2, 83), (110, 1, 81), (111, 1, 78), (112, 1, 79), (113, 1, 83), (114, 1, 86), (115, 1, 91), (116, 4, 79)]
CH_H = [(43, [59, 62, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (38, [60, 62, 66]), (38, [60, 62, 66]), (38, [60, 62, 66]), (43, [59, 62, 67]), (43, [59, 62, 65]), (48, [60, 64, 67]), (48, [60, 63, 67]), (43, [59, 62, 67]), (40, [59, 62, 68]), (45, [60, 64, 69]), (38, [60, 62, 66]), (43, [59, 62, 67]), (38, [60, 62, 66])]
def m_tapioca():  # chorinho da barraca: flauta, cavaquinho, violão de sete e pandeiro; congela quando o celular apita
    fim = T('pedido', .8) - T('barraca'); D = SH['pedido']['t1'] - T('barraca'); M = Mesa(D, 2.5); s = .163; c2 = 8 * s; n = int(fim / c2) + 1
    for c in range(n):
        t0 = c * c2; r, ch = CH_H[c % 16]; pr = CH_H[(c + 1) % 16][0]
        [M.p(pandeiro(tp, v), t0 + k * s + (.008 if k % 2 else 0), 1, .5, .15) for k, (tp, v) in enumerate((('p', .24), ('j', .13), ('j', .12), ('t', .15), ('p', .15), ('j', .13), ('t', .20), ('j', .12)))]
        [M.p(cavaco([m + 12 for m in ch], .30, .10 if k in (0, 3, 6) else .07, k in (1, 4), k % 2 == 0), t0 + k * s, 1, -.45, .15) for k in (0, 1, 3, 4, 6, 7)]
        bx = [r, None, ch[0] - 12, None, r + 7 if r < 45 else r - 5, None, pr + (2 if pr < r else -2), pr + (1 if pr < r else -1)]; [M.p(ks(mid(m if m > 38 else m), .5, .30 if k == 0 else .22, .993, .45), t0 + k * s, 1, .15, .15) for k, m in enumerate(bx) if m]; M.p(surdo(.30), t0 + 4 * s, 1, 0, .1)
    for v in range(2):
        for a, d, m in CH_MEL:
            t0 = (a + 128 * v) * s
            if t0 < fim - .1: M.p(flauta2(m + (0 if v == 0 else 0), d * s * .92, .15), t0, 1, .1, .3)
    for c in range(8, 14): r, ch = CH_H[c]; [M.p(clarinete(m, 3.6 * s, .045), c * c2 + q * s, 1, -.3, .3) for q, m in ((0, ch[1]), (4, ch[0]))]
    x = M.fim(1.1, 200, 7500); i = int(fim * SR); e = np.ones(x.shape[1]); e[i:i + 2400] = np.linspace(1, 0, 2400); e[i + 2400:] = 0; x = x * e
    P = Mesa(D, 2.5); t0 = fim + .9; k = 0   # a pausa: só o pandeiro esperando a resposta e o baixo perguntando
    while t0 < D - .25: P.p(pandeiro('j', .10), t0, 1, .5, .2); P.p(pandeiro('t', .05), t0 + 2 * s, 1, .5, .2) if k % 2 else P.p(ks(mid((43, 45, 47, 48)[min(3, k // 2)]), .5, .26, .99, .45), t0, 1, 0, .2); t0 += 4 * s; k += 1
    return x + P.fim(1.1)

def m_final():  # os créditos: o tema da estrada de bloco, com viola, sanfona, metais e o povo. Um desenho por compasso de quatro
    D = SH['creditos']['t1'] - SH['vai']['t0']; M = Mesa(D, 5); b = .625; t00 = T('creditos', .2) - T('vai') - 8 * b; L = lambda a: t00 + a * b
    [M.p(repique(.34, 220 + 30 * k), t00 - .5 + k * .125, 1, .3, .2) for k in range(4)]; M.p(apito(.12, .16), t00 - .5, 1, -.4, .3); M.p(apito(.22, .16), t00 - .3, 1, -.4, .3)
    for c, (r, ch) in enumerate(ACT):
        t0 = L(c * 4); g = 1.0; M.p2(cordas([r, r + 12] + ch, 4 * b + .5, .12, 3000, .25, .5), t0, 1, .35); rb = r if r < 45 else r - 12
        for k, m in enumerate([r + 12, ch[0], ch[1], ch[2], ch[0] + 12, ch[2], ch[1], ch[0]] * 1): M.p(viola_nota(m, .9, .13), t0 + k * b / 2, 1, -.5, .2)
        [M.p(violao(ch + [ch[0] + 12], .5, .10 * v, k % 2 == 0), t0 + p * b, 1, .5, .2) for k, (p, v) in enumerate(((0, 1), (.75, .6), (1.5, .8), (2, .9), (2.75, .6), (3.5, .8)))]
        [M.p(baixo(m, b * d, .5), t0 + p * b) for p, d, m in ((0, .8, rb), (.75, .3, rb), (1, .8, rb + 7), (2, .8, rb), (2.75, .3, rb + 12), (3, .8, rb + 7))]
        for k in range(16):
            tk = t0 + k * b / 4; M.p(caixa(.20 if k % 8 == 4 else .15 if k in (3, 6, 11, 14) else .06), tk, 1, .2, .2); M.p(tamborim(.15 if k in (0, 2, 4, 6, 7, 9, 11, 13, 14) else .03), tk, 1, -.6, .2); M.p(shaker(.09 if k % 2 == 0 else .06), tk, 1, .7, .12); M.p(pandeiro('p' if k % 8 == 0 else 't' if k % 8 == 4 else 'j', .13), tk, 1, -.75, .12)
        [M.p(surdo(v), t0 + p * b, 1, 0, .2) for p, v in ((0, .55), (1, 1.0), (2, .55), (3, 1.0), (3.5, .4))]; [M.p(agogo(a, .06), t0 + p * b / 4, 1, .65, .2) for p, a in ((0, 1), (3, 1), (6, 0), (10, 0), (12, 1), (14, 0))]
        if c >= 2: [M.p(sanfona(m, b * .36, .035, .01), t0 + (p + .5) * b, 1, .35, .2) for p in range(4) for m in ch]
        if c >= 4: M.p2(coro2([m + 12 for m in ch], 4 * b + .3, .05, 'a', .2, .4), t0, 1, .45); [M.p(metal(m, b * .4, .05, 3000), t0 + p * b, 1, q, .25) for p in (1.5, 3.5) for m, q in zip(ch, (-.5, 0, .5))]
        if c in (0, 2, 4, 6): M.p(prato(2.4, .24), t0, 1, .35, .3); M.p(taiko(.8), t0, 1, 0, .35)
    for a, d, m in TEMA:
        dd = d * b * .95; se = m - (5 if m in (76,) else 4 if m in (71, 78, 79) else 3)
        if a < 16: M.p(sanfona(m, dd, .20, .02, .06 if d >= 3 else 0), L(a), 1, -.1, .3); M.p(sanfona(se, dd, .09, .02), L(a), 1, .2, .3); M.p(viola_nota(m, d * b + .5, .16), L(a), 1, .3, .3)
        else: trompetes(m, dd, M, L(a), .15, se); M.p(sanfona(m, dd, .10, .02), L(a), 1, -.2, .3)
        if a >= 8: M.p(violino(m + 12, d * b * 1.0, .09), L(a), 1, -.35, .4)
    povo([(a, d, m) for a, d, m in TEMA if a >= 16], b, t00, M, .030, 10, 'a', (0, -12, -12, 0), True, .95, .5)
    f = L(32); [M.p(metal(m, 1.6, .10, 4500), f, 1, p, .35) for m, p in ((43, 0), (55, -.2), (62, .5), (67, -.5), (71, .3), (79, 0))]; M.p2(cordas([43, 55, 59, 62, 67, 71, 74, 79], 2.6, .20, 5200, .02, 1.8), f, 1, .4); M.p(sanfona(79, 1.6, .16, .02, .15), f, 1, 0, .35); M.p(prato(3.6, .34), f, 1, .3, .35); M.p(taiko(1.2), f, 1, 0, .45); povo([(0, 2.6, m) for m in (67, 71, 74, 79)], b, f, M, .03, 5, 'a', (0, -12), True, .95, .5); [M.p(caixinha(m, 1.8, .07), f + .9 + k * .1, 1, -.5 + .25 * k, .5) for k, m in enumerate((79, 83, 86, 91, 95))]
    return M.fim(2.0, 170, 7000)

TRILHAS = {'fio': m_fio, 'anil8': m_anil, 'fio2': m_fio2, 'abre': m_abre, 'gotas': m_gotas, 'alivio8': m_alivio, 'vidro': m_vidro, 'luto8': m_luto, 'oper': m_oper, 'ti1': m_ti1, 'tiao': m_tiao, 'vilao': m_vilao, 'derrota': m_derrota, 'live': m_live, 'janela': m_janela, 'caixa_rufa': m_rufa, 'marcha': m_marcha, 'mordida8': m_mordida, 'caixinha': m_caixinha, 'vo8': m_vo, 'xote': m_xote, 'mari': m_mari8, 'tema': m_tema, 'tapioca': m_tapioca, 'final8': m_final}
CLARO = {'marcha': 5, 'xote': 4.5, 'tiao': 4.5, 'final8': 4, 'oper': 5, 'live': 3.5, 'tema': 3.5, 'fio': 3, 'fio2': 4, 'vilao': 4, 'gotas': 2.5, 'alivio8': 3, 'luto8': 2, 'derrota': 3, 'abre': 3, 'tapioca': 1.5, 'mordida8': 3}
def shelf(x, db, f0=2600):  # abre os agudos com suavidade
    f = np.fft.rfftfreq(x.shape[1], 1 / SR); g = 1 + (10 ** (db / 20) - 1) / (1 + (f0 / np.maximum(f, 1)) ** 2); return np.stack([np.fft.irfft(np.fft.rfft(c) * g, len(c)) for c in x])
if __name__ == '__main__':
    import time; pst = os.path.join(A8, 'mix', 'mus'); os.makedirs(pst, exist_ok=True)
    for k in sys.argv[1:] or TRILHAS:
        t = time.time(); x = nivel(shelf(TRILHAS[k](), CLARO.get(k, 0))); np.save(os.path.join(pst, k + '.npy'), x.astype(np.float32)); wav(os.path.join(pst, k + '.wav'), np.stack([x[0], x[1]], 1).reshape(-1) * (.89 / np.abs(x).max()), 2); print('%-11s %5.1f s  pico %.2f  em %.0f s' % (k, x.shape[1] / SR, np.abs(x).max(), time.time() - t), flush=True)
