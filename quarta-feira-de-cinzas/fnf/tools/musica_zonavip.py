# "Zona VIP" — Coach Valdo vs Boyfriend (música 7, a FINAL do mod; Semana Final "Zona Segura VIP")
# 175 BPM, 3 minutos, e cada fase num ritmo diferente (a música não para nas cutscenes, ela vira trilha):
#   JINGLE  (3/4)  bossa-valsa de elevador: a propaganda do spray ZUMBI ZERO, com o "plim-plom" do shopping   — Ré maior
#   FASE 1         phonk em meio-tempo: cowbell afinado, 808 deslizando, chimbal em tercina                   — Si menor
#   CORTE 1        "O SOM DO SHOPPING": o hino "VAL-DO! VEN-CE-DOR!" (coro, taikos, metais); a horda no vidro
#   FASE 2         funk mandelão: tamborzão, 808 estourado, "automotivo" metálico, "Pix! Pix!" picotado
#   CORTE 2        "O HELICÓPTERO": cordas subindo, o rotor, a frigideirada da Vó Zefa (PÁ!) e chuva de dinheiro
#   FASE 3  (12/8) épico: cordas em tercinas, metais, coro, taikos (aqui o Som do Shopping drena a vida)
#   CORTE 3        "APAGÃO": a luz cai, alarme, coração batendo, a porta trinca de vez, "Segura, Brasil!"; sobe o tom
#   FASE 4         drum and bass + orquestra, em DÓ MENOR (meio tom acima): a parte mais difícil
#   CLÍMAX         pergunta e resposta compasso a compasso; FIM: acorde final e KRAAAACK (a porta quebra)
# + a trilha da cena final (depois da última nota): a horda segue o BF, o Valdo é atropelado, o helicóptero vai
#   embora sem ele, "Chat... UM MILHÃO.", "Entrega concluída" e a música dos créditos (o jingle virado em hino).
# Valdo: chromatic MODO VOGAIS (sorteado): canta só a vogal de cada sílaba da letra, reta (k=0), sem o timbre seguir o tom.
# BF: voz nova (tools/voz_bf.py), com bends só em alguns momentos.
# Renderiza build/musica_zonavip/: Inst.wav, Voices-Player.wav, Voices-Opponent.wav, final.wav (cena final + créditos),
# mix_previa.wav / zonavip_previa.mp3 e notas.json (notas, seções e compassos, cortes, trincas, sprays, falas, eventos).
import sys, os, json, subprocess, unicodedata, numpy as np, soundfile as sf
from scipy import signal as ss
sys.path.insert(0, os.path.dirname(__file__)); from chromatic import Fala, hz, nivela
import voz_bf

SR = 44100; BPM = 175; BEAT = 60 / BPM
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RAIZ = os.path.join(AQ, '..')
OUT = os.path.join(AQ, 'build', 'musica_zonavip'); os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(175)
NOTA = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(s):
    n = NOTA[s[0]]; i = 1
    if s[i:i + 1] == '#': n += 1; i += 1
    elif s[i:i + 1] == 'b': n -= 1; i += 1
    return n + 12 * (int(s[i:]) + 1)

# ---------------- forma: (seção, compassos, batidas por compasso, divisão da batida na melodia) ----------------
SECOES = [('jingle', 12, 3, 4), ('fase1', 20, 4, 4), ('corte1', 8, 4, 4), ('fase2', 24, 4, 4), ('corte2', 8, 4, 4),
          ('fase3', 20, 4, 3), ('corte3', 6, 4, 4), ('fase4', 24, 4, 4), ('climax', 8, 4, 4), ('fim', 4, 4, 4)]
BARS = []; _b = 0
for _n, _nb, _bpb, _un in SECOES:
    for _i in range(_nb): BARS.append((_n, _bpb, _un, _b)); _b += _bpb
NBARS = len(BARS); TOTAL_BEATS = _b
def secao(b): return BARS[b][0]
def ini(s): return next(i for i, B in enumerate(BARS) if B[0] == s)
def fim_s(s): return max(i for i, B in enumerate(BARS) if B[0] == s) + 1
def bb(b, beat=0.0): return BARS[b][3] + beat if b < NBARS else TOTAL_BEATS + (b - NBARS) * 4 + beat
def tb(beat): return int(round(beat * BEAT * SR))
def tbar(b, beat=0.0): return tb(bb(b, beat))
def ms(b, beat=0.0): return round(bb(b, beat) * BEAT * 1000, 3)
N = tb(TOTAL_BEATS) + int(4 * SR)
CORTES = ('corte1', 'corte2', 'corte3')

# ---------------- harmonia ----------------
PC = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
TIPOS = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'maj7': (0, 4, 7, 11)}
def parse_ac(nome):
    r = nome[:2] if len(nome) > 1 and nome[1] in '#b' else nome[:1]; return PC[r], TIPOS[nome[len(r):]]
def voz_ac(nome, base=48):
    r, iv = parse_ac(nome); root = base + (r - base) % 12; return [root + i for i in iv]
def raiz(nome, base=36): r, _ = parse_ac(nome); return base + (r - base) % 12
SEQ = {'jingle': ['D', 'D', 'Dmaj7', 'Bm7', 'Em7', 'A7', 'Dmaj7', 'Bm7', 'Gmaj7', 'A7', 'Em7', 'F#7'],
       'fase1': ['Bm', 'Bm'] + ['Bm', 'G', 'Em', 'F#'] * 4 + ['Bm', 'G'],
       'corte1': ['Bm', 'Bm', 'Bm', 'G', 'A', 'F#', 'Bm', 'F#'],
       'fase2': ['Bm', 'Bm'] + ['Bm', 'Em', 'Bm', 'F#'] * 4 + ['Bm', 'Em', 'G', 'F#', 'Bm', 'F#'],
       'corte2': ['Bm', 'Bm', 'G', 'G', 'Em', 'Em', 'F#', 'F#'],
       'fase3': ['Bm', 'Bm'] + ['Bm', 'A', 'G', 'F#'] * 4 + ['Bm', 'F#'],
       'corte3': ['Bm', 'Bm', 'G', 'G', 'G7', 'G7'],
       'fase4': ['Cm', 'Cm'] + ['Cm', 'Ab', 'Fm', 'G'] * 5 + ['Ab', 'G'],
       'climax': ['Cm', 'Ab', 'Bb', 'G'] * 2,
       'fim': ['Cm'] * 4}
for s, nb, _, _ in SECOES: assert len(SEQ[s]) == nb, s
def acorde(b): s = secao(b); return SEQ[s][b - ini(s)]
def tom(b): s = secao(b); return 'D' if s == 'jingle' else 'Cm' if s in ('fase4', 'climax', 'fim') else 'Bm'
ESCALA = {'D': {2, 4, 6, 7, 9, 11, 1}, 'Bm': {11, 1, 2, 4, 6, 7, 9}, 'Cm': {0, 2, 3, 5, 7, 8, 10}}

# ---------------- melodias (por acorde; altura já na voz de quem canta) ----------------
# Valdo: grave (Lá2–Ré4), voz de apresentador; BF: Fá#4–Si5, quicando
JINGLE = {2: ('V', "A3/2 F#3/2 A3/2 D4/4 r/2"), 3: ('V', "D4/2 C#4/2 B3/2 F#3/4 r/2"), 4: ('B', "B4/2 G4/2 B4/2 E5/4 r/2"), 5: ('B', "E5/2 C#5/2 A4/2 G4/4 r/2"),
          6: ('V', "A3/2 B3/2 C#4/2 D4/2 E4/2 D4/2"), 7: ('V', "C#4/2 B3/2 A3/2 F#3/6"), 8: ('B', "D5/2 E5/2 F#5/2 G5/2 B5/2 A5/2"), 9: ('B', "G5/2 E5/2 C#5/2 A4/6"),
          10: ('V', "B3/1 B3/1 G3/2 E3/2 G3/2 B3/2 E4/2"), 11: ('B', "A#4/2 C#5/2 E5/2 F#5/6")}
FONK_V = {'Bm': "B2/2 B2/1 D3/1 r/2 F#3/2 E3/2 D3/2 B2/4", 'G': "D3/2 D3/1 B2/1 r/2 G3/2 F#3/2 D3/2 B2/4",
          'Em': "E3/2 G3/1 B3/1 r/2 B3/2 A3/2 G3/2 E3/4", 'F#': "F#3/2 A#3/1 C#4/1 r/2 C#4/2 B3/2 A#3/2 F#3/4"}
FONK_B = {'Bm': "F#5/2 F#5/1 D5/1 r/2 B4/2 C#5/2 D5/2 F#5/4", 'G': "G5/2 F#5/1 D5/1 r/2 B4/2 D5/2 G5/2 F#5/4",
          'Em': "E5/2 E5/1 G5/1 r/2 B5/2 A5/2 G5/2 E5/4", 'F#': "F#5/2 E5/1 C#5/1 r/2 A#4/2 C#5/2 E5/2 F#5/4"}
FUNK_V = {'Bm': "B2/3 B2/3 D3/2 F#3/3 E3/3 D3/2", 'Em': "E3/3 E3/3 G3/2 B3/3 A3/3 G3/2", 'G': "D3/3 D3/3 G3/2 B3/3 A3/3 G3/2",
          'F#': "F#3/3 F#3/3 A#3/2 C#4/3 B3/3 A#3/2"}
FUNK_B = {'Bm': "D5/3 D5/3 F#5/2 B5/3 A5/3 F#5/2", 'F#': "C#5/3 C#5/3 E5/2 F#5/3 E5/3 C#5/2", 'Em': "B4/3 B4/3 E5/2 G5/3 F#5/3 E5/2",
          'G': "B4/3 B4/3 D5/2 G5/3 F#5/3 D5/2"}
EPICO_V = {'Bm': "B2/2 D3/1 F#3/2 D3/1 B3/3 A3/3", 'A': "A2/2 C#3/1 E3/2 C#3/1 A3/3 G3/3", 'G': "G3/2 F#3/1 E3/2 D3/1 B2/6",
           'F#': "F#3/2 A#3/1 C#4/2 A#3/1 F#3/6"}
EPICO_B = {'Bm': "F#5/2 D5/1 B4/2 D5/1 F#5/3 B5/3", 'A': "E5/2 C#5/1 A4/2 C#5/1 E5/3 A5/3", 'G': "D5/2 B4/1 G4/2 B4/1 D5/3 G5/3",
           'F#': "C#5/2 A#4/1 F#4/2 A#4/1 C#5/6"}
DNB_V = {'Cm': "C3/2 C3/1 Eb3/1 G3/2 F3/1 Eb3/1 C3/2 D3/2 Eb3/4", 'Ab': "Ab2/2 Ab2/1 C3/1 Eb3/2 D3/1 C3/1 Ab2/2 Bb2/2 C3/4",
         'Fm': "F3/2 F3/1 Ab3/1 C4/2 Bb3/1 Ab3/1 F3/2 G3/2 Ab3/4", 'G': "G3/2 G3/1 B3/1 D4/2 C4/1 B3/1 G3/2 F3/2 D3/4",
         'Bb': "Bb2/2 Bb2/1 D3/1 F3/2 Eb3/1 D3/1 Bb2/2 C3/2 D3/4"}
DNB_B = {'Cm': "G5/2 G5/1 Eb5/1 C5/2 D5/1 Eb5/1 G5/2 F5/2 Eb5/4", 'Ab': "Ab5/2 Ab5/1 Eb5/1 C5/2 Eb5/1 F5/1 Ab5/2 G5/2 Eb5/4",
         'Fm': "F5/2 F5/1 C5/1 Ab4/2 C5/1 Eb5/1 F5/2 G5/2 Ab5/4", 'G': "G5/2 G5/1 D5/1 B4/2 D5/1 F5/1 G5/2 F5/2 D5/4",
         'Bb': "F5/2 F5/1 D5/1 Bb4/2 D5/1 Eb5/1 F5/2 G5/2 F5/4"}
# o fim do clímax: o BF segura a nota longa (onda) e a porta não aguenta
B_FIM = {129: "G5/4 D5/2 B4/2 G5/8"}
ESTILO = {'fase1': (FONK_V, FONK_B), 'fase2': (FUNK_V, FUNK_B), 'fase3': (EPICO_V, EPICO_B), 'fase4': (DNB_V, DNB_B), 'climax': (DNB_V, DNB_B)}

def compasso(txt, total):
    out, st = [], 0
    for tok in txt.split():
        nm, ln = tok.split('/'); ln = int(ln)
        if nm != 'r': out.append((st, ln, midi(nm)))
        st += ln
    assert st == total, (txt, st, total)
    return out
def densa(notas, un):
    """mais rápida: nota longa vira (1 + resto); no 16ª: colcheia no tempo vira duas 16ªs"""
    out = []
    for st, ln, m in notas:
        if ln >= 3 or (un == 3 and ln == 2): out += [(st, 1, m), (st + 1, ln - 1, m)]
        elif un == 4 and ln == 2 and st % 4 == 0: out += [(st, 1, m), (st + 1, 1, m)]
        else: out.append((st, ln, m))
    return out
def enche(notas, total):
    """pausa no fim da frase vira uma puxada de 3 notas emendando no próximo compasso"""
    st, ln, m = notas[-1]; fim = st + ln
    if fim <= total - 4: notas = notas + [(fim, 2, m), (fim + 2, 1, m - 3), (fim + 3, 1, m)] + ([(fim + 4, total - fim - 4, m + 2)] if fim < total - 4 else [])
    return notas
def vira(notas, total):
    """variação: a última nota da frase sobe pro tom de cima (a segunda volta não fica igual à primeira)"""
    out = list(notas); st, ln, m = out[-1]
    if ln >= 3: out[-1] = (st, ln // 2, m); out.append((st + ln // 2, ln - ln // 2, m + 3))
    return out
VOZ = {}
def poe(b, quem, txt, dens=False, cheia=False, var=False):
    un = BARS[b][1] * BARS[b][2]; n = compasso(txt, un)
    if var: n = vira(n, un)
    if dens: n = densa(n, BARS[b][2])
    if cheia: n = enche(n, un)
    VOZ[b] = (quem, n)
for b, (q, t) in JINGLE.items(): poe(b, q, t)
# fases: o Valdo canta 2 compassos, o BF responde 2; a segunda metade de cada fase fica mais rápida;
# no fim de cada fase, troca a cada compasso (e no clímax é tudo assim)
def fase(s, a, z, troca_de):
    Vm, Bm_ = ESTILO[s]; npar = troca_de - a
    for b in range(a, z):
        if b >= troca_de:   # troca a cada compasso
            q = 'V' if (b - troca_de) % 2 == 0 else 'B'; dens, cheia, var = q == 'B' or s == 'climax', False, (b - troca_de) % 4 >= 2
        else:
            k = b - a; q = 'V' if k % 4 < 2 else 'B'; meio = k >= npar // 2
            dens = meio and k % 2 == 1; cheia = meio and k % 2 == 1 and s != 'fase3'; var = (k // 4) % 2 == 1
        poe(b, q, (Vm if q == 'V' else Bm_)[acorde(b)], dens=dens, cheia=cheia, var=var)
fase('fase1', 14, 32, troca_de=30)
fase('fase2', 42, 64, troca_de=58)
fase('fase3', 74, 92, troca_de=90)
fase('fase4', 100, 122, troca_de=116)
fase('climax', 122, 129, troca_de=122)
for b, t in B_FIM.items(): poe(b, 'B', t)
NOTAS = []
for b in sorted(VOZ):
    q, ns = VOZ[b]; un = BARS[b][2]
    for st, ln, m in ns:
        beat = bb(b, st / un)
        NOTAS.append(dict(quem=q, bar=b, pos=st, un=un, beat=round(beat, 4), step=round(beat * 4, 4), len=round(ln * 4 / un, 4), midi=m))
def afina(n):
    """nota fora do acorde/escala vai pro tom do acorde mais perto (A# só no Fá#, Si natural só no Sol, em Dó menor)"""
    ac = [x % 12 for x in voz_ac(acorde(n['bar']))]; ok = ESCALA[tom(n['bar'])] | set(ac)
    if 10 in ac and tom(n['bar']) == 'Bm': ok -= {9}
    if 11 in ac and tom(n['bar']) == 'Cm': ok -= {10}
    pc = n['midi'] % 12; perto = min(min((pc - c) % 12, (c - pc) % 12) for c in ac)
    if pc in ok and not (n['len'] >= 3 and perto == 1): return
    n['midi'] = [n['midi'] + d for d in (0, -1, 1, -2, 2, -3, 3) if (n['midi'] + d) % 12 in ac][0]
for n in NOTAS: afina(n)

# ---------------- a letra do Valdo (ele canta só a vogal de cada sílaba) ----------------
LETRA = [((2, 12), 'Zumbi Zero, só no Pix! Zona VIP, seja feliz! Um borrifo e acabou!'),
         ((14, 32), 'Bem-vindo, meu querido, aqui dentro é seguro, lá fora tem zumbi, aqui dentro tem futuro. Ingresso no Pix, pagou, '
                    'entrou, sem fila, quem não tem dinheiro fica do lado de fora. O Coach Valdo é o dono da verdade!'),
         ((42, 64), 'Borrifa, borrifa, Zumbi Zero no pescoço, cheirinho de purpurina, cura de milhão, meu moço. Não precisa de vacina, '
                    'nem doutor, nem remédio, um borrifo de mil reais e acabou o seu tédio. Pix, Pix, Pix, o código tá na tela, quem pagou '
                    'entra no VIP, quem não pagou fica na janela. Valdo! Valdo! Valdo vencedor!'),
         ((74, 92), 'Valdo vencedor, o rei do Brasil inteiro, o mundo acabou, mas o meu shopping abre cedo. A turma machucada, o isopor '
                    'na minha mão, me dá essa cura, menino, que eu te dou um milhão!'),
         ((100, 130), 'A porta vai aguentar, é vidro blindado, importado, o som tá no talo, o público tá apaixonado. Ninguém sai da Zona VIP, '
                      'ninguém sai sem pagar, hoje é o meu dia, o meu shopping, o meu lugar! Não! Não! O meu shopping! Não! Não! O meu dia!')]
def vogais(txt):
    s = ''.join(c for c in unicodedata.normalize('NFD', txt.lower()) if unicodedata.category(c) != 'Mn')
    s = s.replace('qua', 'qa').replace('gua', 'ga').replace('que', 'qe').replace('qui', 'qi').replace('gue', 'ge').replace('gui', 'gi')
    out, i = [], 0
    while i < len(s):
        if s[i] not in 'aeiou': i += 1; continue
        j = i
        while j < len(s) and s[j] in 'aeiou': j += 1
        g = s[i:j]
        while g:
            if len(g) >= 2 and g[1] in 'iu' and g[0] != g[1] and g[:2] != 'iu': out.append(g[0]); g = g[2:]
            elif len(g) >= 2 and g[:2] in ('ao', 'ae', 'oe') and (j - i == 2): out.append(g[0]); g = g[2:]
            else: out.append(g[0]); g = g[1:]
        i = j
    return out
for (a, z), txt in LETRA:
    vs = vogais(txt); k = 0
    for n in NOTAS:
        if n['quem'] == 'V' and a <= n['bar'] < z: n['vogal'] = vs[k % len(vs)]; k += 1
for n in NOTAS:
    if n['quem'] == 'V': assert 'vogal' in n, n
# bends: só em alguns momentos, no máximo um por compasso
voz_bf.marca_bends(NOTAS, 'B', lambda b: secao(b) in ('fase3', 'fase4', 'climax') or (secao(b) in ('jingle', 'fase1', 'fase2') and b % 4 == 1))
voz_bf.marca_bends(NOTAS, 'V', lambda b: secao(b) in ('jingle', 'fase3') or (secao(b) == 'fase4' and b % 4 < 2))
for n in NOTAS:
    if n['bar'] == 129 and n['len'] >= 8: n['bend'] = 'onda'
    if n.get('bend') is None: n.pop('bend', None)
# SPRAY ZUMBI ZERO: a primeira nota do Valdo em alguns compassos (fase 2 em diante): no jogo ele borrifa e a nuvem verde tapa setas
SPRAY_BARS = [43, 47, 51, 55, 58, 62, 78, 86, 101, 105, 109, 113, 116, 120, 122, 126]
for b in SPRAY_BARS:
    ns = [n for n in NOTAS if n['bar'] == b and n['quem'] == 'V']
    assert ns, b
    ns[0]['spray'] = True
for n in NOTAS: n['spray'] = bool(n.get('spray'))
SPRAYS = sorted(n['beat'] for n in NOTAS if n['spray'])

# ---------------- síntese ----------------
FONTES = os.path.join(AQ, 'chromatic', 'fontes')
VG = {v: Fala(*sf.read(os.path.join(FONTES, 'vogais', f'valdo_{v}.wav')), nome=v) for v in 'aeiou'}
L = np.zeros(N); R = np.zeros(N); RVL = np.zeros(N); RVR = np.zeros(N); DUCK = np.ones(N)
def env(n, a=0.005, d=0.1, s=0.6, r=0.05):
    a_n, d_n, r_n = max(1, int(a * SR)), max(1, int(d * SR)), max(1, int(r * SR)); sus = max(n - a_n - d_n - r_n, 0)
    e = np.r_[np.linspace(0, 1, a_n), np.linspace(1, s, d_n), np.full(sus, s), np.linspace(s, 0, r_n)]
    return e[:n] if len(e) >= n else np.r_[e, np.zeros(n - len(e))]
def add(sig, at, pan=0.0, g=1.0, duck=0.0, rev=0.0):
    i = max(0, at); sig = sig[max(0, -at):][:max(0, N - i)]; n = len(sig)
    if n <= 0: return
    gl, gr = g * np.sqrt(0.5 * (1 - pan)), g * np.sqrt(0.5 * (1 + pan))
    d = 1 - duck * (1 - DUCK[i:i + n]) if duck else 1
    L[i:i + n] += sig * gl * d; R[i:i + n] += sig * gr * d
    if rev: RVL[i:i + n] += sig * gl * rev; RVR[i:i + n] += sig * gr * rev
def abaixa(at, dur, prof=0.8, vel=12):
    dn = min(int(dur * SR), N - at)
    if dn > 0: DUCK[at:at + dn] = np.minimum(DUCK[at:at + dn], 1 - prof * np.exp(-np.arange(dn) / SR * vel))
def lp(x, fc, o=2): b, a = ss.butter(o, min(fc, SR * 0.45) / (SR / 2)); return ss.lfilter(b, a, x)
def hp(x, fc, o=2): b, a = ss.butter(o, fc / (SR / 2), 'high'); return ss.lfilter(b, a, x)
def bp(x, lo, hi, o=2): b, a = ss.butter(o, [lo / (SR / 2), min(hi, SR * 0.45) / (SR / 2)], 'band'); return ss.lfilter(b, a, x)
noise = lambda n: rng.standard_normal(n)
def serra(f, n, K=30):
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, (n,))) / SR; K = max(1, min(K, int(14000 / np.max(f))))
    return sum(np.sin(k * ph) / k for k in range(1, K + 1)) * 0.6
def quadrada(f, n, duty=0.5):
    ph = np.cumsum(np.broadcast_to(f, (n,))) / SR; x = np.where((ph % 1) < duty, 1.0, -1.0) - (2 * duty - 1); return lp(x, 9000, 1)
def filtro_var(x, fc, blk=256):   # passa-baixa com corte variando (fc por amostra)
    y = np.zeros(len(x))
    for i in range(0, len(x), blk): y[i:i + blk] = lp(x[max(0, i - 1024):i + blk], max(40, fc[min(i, len(fc) - 1)]))[-len(x[i:i + blk]):]
    return y

# --- bateria ---
def kick808(at, g=1.0, dec=2.6, f1=47):   # bumbo do phonk/funk: estalo + grave comprido
    n = int(0.9 * SR); t = np.arange(n) / SR; f = f1 + 160 * np.exp(-t * 38)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * dec) + 0.35 * noise(n) * np.exp(-t * 350)
    add(np.tanh(2.4 * x), at, 0, 0.5 * g); abaixa(at, 0.35, 0.85, 9)
def kickdnb(at, g=1.0):   # bumbo seco do drum and bass
    n = int(0.32 * SR); t = np.arange(n) / SR; f = 52 + 210 * np.exp(-t * 55)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11) + 0.5 * hp(noise(n), 2000) * np.exp(-t * 400)
    add(np.tanh(2.0 * x), at, 0, 0.55 * g); abaixa(at, 0.22, 0.75, 14)
def caixa(at, g=1.0, tipo='dnb', pan=-0.05):
    n = int(0.3 * SR); t = np.arange(n) / SR
    if tipo == 'trap':   # palma + caixa do phonk (larga, com cauda)
        e = np.zeros(n)
        for k, d in enumerate([0, 0.008, 0.017, 0.026]): i = int(d * SR); e[i:] += np.exp(-t[:n - i] * (110 if k < 3 else 14))
        x = bp(noise(n), 900, 7000) * e + 0.5 * np.sin(2 * np.pi * np.cumsum(180 * (1 + 0.6 * np.exp(-t * 50))) / SR) * np.exp(-t * 25)
        add(np.tanh(1.5 * x), at, pan, 0.4 * g, rev=0.25 * g)
    elif tipo == 'escovinha':   # vassourinha de jazz: batidinha curta
        x = bp(noise(n), 2500, 9000) * np.exp(-t * 45); add(x, at, pan, 0.08 * g, rev=0.1)
    else:   # caixa estalada (dnb / épico)
        corpo = np.sin(2 * np.pi * np.cumsum(195 * (1 + 0.5 * np.exp(-t * 70))) / SR) * np.exp(-t * 28)
        x = np.tanh(2.0 * (0.7 * corpo + hp(noise(n), 1800) * np.exp(-t * 17)))
        add(x, at, pan, 0.36 * g, rev=0.18 * g)
def palma(at, g=1.0):
    n = int(0.25 * SR); t = np.arange(n) / SR; e = np.zeros(n)
    for k, d in enumerate([0, 0.007, 0.015, 0.022]): i = int(d * SR); e[i:] += np.exp(-t[:n - i] * (120 if k < 3 else 16))
    add(bp(noise(n), 1000, 6000) * e, at, 0.1, 0.33 * g, rev=0.2)
def chimbal(at, g=1.0, aberto=False, pan=0.3):
    n = int((0.25 if aberto else 0.04) * SR); t = np.arange(n) / SR
    x = sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (3140, 4410, 5530, 7950)) * 0.25 + hp(noise(n), 7000)
    add(hp(x, 6500) * np.exp(-t * (13 if aberto else 95)), at, pan, 0.06 * g)
def ride(at, g=1.0):
    n = int(0.9 * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in (3520, 4870, 6210, 8150)) * 0.2 + 0.4 * hp(noise(n), 6000)
    add(hp(x, 3000) * np.exp(-t * 6) * (0.6 + 0.4 * np.exp(-t * 60)), at, -0.35, 0.045 * g)
def shaker(at, g=1.0, pan=-0.35):
    n = int(0.06 * SR); t = np.arange(n) / SR; add(bp(noise(n), 5000, 12000) * np.sin(np.pi * t / t[-1]) ** 2, at, pan, 0.05 * g)
def prato(at, g=1.0):
    n = int(2.4 * SR); t = np.arange(n) / SR
    for p in (-0.35, 0.35): add(hp(noise(n), 3800) * np.exp(-t * 1.8), at, p, 0.16 * g, rev=0.3)
def prato_rev(at, dur, g=1.0):   # prato ao contrário (puxa pro próximo compasso)
    n = int(dur * SR); t = np.arange(n) / SR
    for p in (-0.3, 0.3): add(hp(noise(n), 3500) * np.exp(-(dur - t) * 3) * (t / dur), at, p, 0.13 * g)
def rufo(at, passos, g=1.0, dt=None, tipo='dnb'):
    dt = BEAT / 4 if dt is None else dt
    for k in range(passos): caixa(at + int(k * dt * SR), g * (0.25 + 0.75 * k / passos), tipo)
def impacto(at, g=1.0):
    n = int(1.8 * SR); t = np.arange(n) / SR; f = 36 + 60 * np.exp(-t * 7)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2) + 0.4 * lp(noise(n), 400) * np.exp(-t * 6)
    add(np.tanh(1.6 * x), at, 0, 0.5 * g, rev=0.4)
def riser(at, dur, g=1.0, f0=200):
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 * 2 ** (4 * t / dur)
    x = serra(f, n, 10) * 0.35 + hp(noise(n), 2500) * (t / dur); add(lp(x, 8000) * (t / dur) ** 1.6, at, 0, 0.1 * g, rev=0.3)

# --- jingle (elevador de shopping): vibrafone, Rhodes, baixo acústico, vassourinha, o "plim-plom" ---
def vibra(at, m, dur, g=1.0, pan=0.25):
    n = int((dur + 1.2) * SR); t = np.arange(n) / SR; trem = 1 + 0.35 * np.sin(2 * np.pi * 5.5 * t)
    x = (np.sin(2 * np.pi * hz(m) * t) + 0.25 * np.sin(2 * np.pi * hz(m) * 4.0 * t) * np.exp(-t * 8)) * np.exp(-t * 1.6) * trem
    x *= np.clip((dur + 0.15 - t) / 0.15, 0, 1) ** 0.5 * 0.7 + 0.3 * np.exp(-np.maximum(t - dur, 0) * 3)
    add(x * (1 - np.exp(-t * 2500)), at, pan, 0.07 * g, rev=0.35)
def rhodes(at, notas, dur, g=1.0, pan=-0.2):
    n = int((dur + 0.4) * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in notas:
        f = hz(m); mod = 1.8 * np.exp(-t * 6) * np.sin(2 * np.pi * f * t)
        x += np.sin(2 * np.pi * f * t + mod) * np.exp(-t * 1.8) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 5)
    x *= np.clip((dur + 0.08 - t) / 0.08, 0, 1); add(x * (1 - np.exp(-t * 800)), at, pan, 0.045 * g / max(1, len(notas)) ** 0.5, rev=0.2, duck=0.2)
def acustico(at, m, dur, g=1.0):   # baixo acústico (pizzicato)
    n = int((dur + 0.2) * SR); t = np.arange(n) / SR; f = hz(m)
    x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6) + 0.2 * np.sin(6 * np.pi * f * t) * np.exp(-t * 12)
    x = x * np.exp(-t * 2.2) * (1 - np.exp(-t * 900)) * np.clip((dur + 0.05 - t) / 0.05, 0, 1)
    add(np.tanh(1.2 * x), at, 0, 0.2 * g)
def plim_plom(at, g=1.0):   # o aviso do shopping: plim-plim-plom
    for k, m in enumerate((81, 78, 74)): vibra(at + tb(k * 1.0), m, 1.0 if k < 2 else 2.2, 1.6 * g, (0.3, -0.3, 0)[k])
def escova(at, dur, g=1.0):   # vassourinha arrastando
    n = int(dur * SR); t = np.arange(n) / SR; add(bp(noise(n), 2000, 8000) * np.sin(np.pi * t / dur) ** 1.5, at, 0.2, 0.035 * g)
def scratch(at, g=1.0):   # arranhão de disco (vai e volta e para)
    n = int(0.55 * SR); t = np.arange(n) / SR; vel = np.sin(2 * np.pi * 3.2 * t) * np.exp(-t * 1.5)
    ph = np.cumsum(330 * (1 + 1.6 * vel)) / SR; x = np.sin(2 * np.pi * ph) + 0.6 * np.sin(2 * np.pi * 1.5 * ph)
    x = x * np.abs(vel) ** 0.5 + 0.5 * bp(noise(n), 800, 5000) * np.abs(vel); add(np.tanh(1.5 * x), at, 0, 0.2 * g)

# --- phonk: cowbell afinado, 808 deslizando ---
def cowbell(at, m, g=1.0, pan=0.15):
    n = int(0.45 * SR); t = np.arange(n) / SR; f = hz(m)
    x = quadrada(f, n) + 0.8 * quadrada(f * 1.48, n); x = bp(x, 300, 6000) * (0.6 * np.exp(-t * 28) + 0.4 * np.exp(-t * 7))
    add(np.tanh(2.2 * x), at, pan, 0.05 * g, rev=0.35)
def sub808(at, m, dur, g=1.0, de=None):   # 808 com distorção; de = nota de onde ele escorrega
    n = int((dur + 0.05) * SR); t = np.arange(n) / SR; f = np.full(n, hz(m))
    if de is not None: k = np.clip(t / 0.09, 0, 1); f = hz(de) * (hz(m) / hz(de)) ** (k ** 0.6)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR); x = np.tanh(2.6 * x) * env(n, 0.004, 0.2, 0.75, 0.05)
    add(x, at, 0, 0.2 * g)

# --- funk mandelão: tamborzão, "automotivo" ---
def tambor(at, f, g=1.0, pan=0.0):   # atabaque/tom do tamborzão
    n = int(0.3 * SR); t = np.arange(n) / SR; ff = f * (1 + 0.6 * np.exp(-t * 40))
    x = np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * 14) + 0.25 * bp(noise(n), 400, 3000) * np.exp(-t * 60)
    add(np.tanh(2.0 * x), at, pan, 0.26 * g, rev=0.08)
def automotivo(at, m, g=1.0, pan=-0.25):   # o "tóim" metálico do funk de SP (FM)
    n = int(0.28 * SR); t = np.arange(n) / SR; f = hz(m)
    x = np.sin(2 * np.pi * f * t + 3.5 * np.exp(-t * 18) * np.sin(2 * np.pi * f * 3.51 * t)) * np.exp(-t * 11)
    add(np.tanh(2.5 * x), at, pan, 0.05 * g, rev=0.15)

# --- orquestra: cordas, metais, coro, tímpanos, taikos ---
def cordas(at, notas, dur, g=1.0, ataque=0.18, pan=0.0, brilho=4200):
    n = int((dur + 0.35) * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in notas:
        for v in range(4):
            vib = 2 ** (0.12 / 12 * np.sin(2 * np.pi * rng.uniform(4.8, 5.8) * t + rng.uniform(0, 6)))
            x += serra(hz(m) * 2 ** (rng.uniform(-9, 9) / 1200) * vib, n, 14)
    x = lp(x, brilho) * env(n, ataque, 0.2, 0.9, 0.3)
    add(x, at, pan, 0.035 * g / max(1, len(notas)) ** 0.5, duck=0.2, rev=0.45)
def stacc(at, m, g=1.0, pan=0.3):   # cordas em staccato (ostinato)
    n = int(0.2 * SR); t = np.arange(n) / SR
    x = sum(serra(hz(m) * 2 ** (d / 1200), n, 16) for d in (-7, 0, 7)) / 3
    add(lp(x, 5000) * env(n, 0.006, 0.08, 0.3, 0.06), at, pan, 0.06 * g, duck=0.3, rev=0.3)
def metais(at, notas, dur, g=1.0, pan=-0.1, stab=False):
    n = int((dur + 0.2) * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in notas:
        for d in (-6, 4):
            f = hz(m) * 2 ** (d / 1200) * (1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t / 0.5, 0, 1))
            x += serra(f, n, 24)
    fc = (900 + 3400 * (1 - np.exp(-t * (30 if stab else 7)))) * (np.exp(-t * 6) * 0.4 + 0.6 if stab else 1)
    y = filtro_var(x, fc) * env(n, 0.012 if stab else 0.06, 0.1 if stab else 0.25, 0.55 if stab else 0.85, 0.12)
    add(np.tanh(1.4 * y), at, pan, 0.05 * g / max(1, len(notas)) ** 0.5, duck=0.15, rev=0.35)
FORM = {'a': ((800, 110, 1.0), (1150, 120, 0.6), (2900, 200, 0.25), (3300, 250, 0.15)),
        'o': ((450, 90, 1.0), (800, 110, 0.5), (2830, 200, 0.12), (3500, 250, 0.08)),
        'e': ((420, 90, 1.0), (1800, 150, 0.45), (2600, 200, 0.2), (3400, 250, 0.1)),
        'u': ((330, 80, 1.0), (870, 100, 0.35), (2240, 200, 0.1), (3300, 250, 0.05))}
def coral(at, notas, dur, g=1.0, vogal='a', pan=0.0, ataque=0.22, vozes=3):
    n = int((dur + 0.4) * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in notas:
        for v in range(vozes):
            vib = 2 ** (0.25 / 12 * np.sin(2 * np.pi * rng.uniform(4.6, 5.8) * t + rng.uniform(0, 6)) * np.clip(t / 0.4, 0, 1))
            x += serra(hz(m) * 2 ** (rng.uniform(-14, 14) / 1200) * vib, n, 22)
    y = sum(a * bp(x, max(60, f - bw), f + bw) for f, bw, a in FORM[vogal])
    y += 0.05 * bp(noise(n), 1500, 6000) * env(n, ataque, 0.1, 0.6, 0.3)
    add(y * env(n, ataque, 0.2, 0.9, 0.3), at, pan, 0.06 * g / max(1, len(notas)) ** 0.5, duck=0.2, rev=0.6)
def timpano(at, m, g=1.0, dec=1.6):
    n = int(2.0 * SR); t = np.arange(n) / SR; f = hz(m) * (1 + 0.04 * np.exp(-t * 10))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * dec) + 0.4 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * np.exp(-t * dec * 2) \
        + 0.3 * lp(noise(n), 900) * np.exp(-t * 30)
    add(np.tanh(1.3 * x), at, 0.1, 0.3 * g, rev=0.4)
def rufo_timp(at, dur, m, g=1.0):
    k = 0; dt = BEAT / 6
    while k * dt < dur: timpano(at + int(k * dt * SR), m, g * (0.25 + 0.75 * k * dt / dur), dec=4); k += 1
def taiko(at, g=1.0, pan=0.0):
    n = int(1.2 * SR); t = np.arange(n) / SR; f = 58 + 40 * np.exp(-t * 18)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5) + 0.5 * lp(noise(n), 1200) * np.exp(-t * 35)
    add(np.tanh(2.0 * x), at, pan, 0.42 * g, rev=0.5); abaixa(at, 0.3, 0.6, 10)
def orq_hit(at, nome, g=1.0):   # "TÁÁ!" da orquestra inteira
    ac = voz_ac(nome, 55); metais(at, ac + [ac[0] + 12], 0.35, 1.8 * g, stab=True); cordas(at, ac + [ac[0] - 12, ac[0] + 12], 0.3, 1.6 * g, ataque=0.01)
    timpano(at, raiz(nome, 36), 1.2 * g); prato(at, 0.8 * g); impacto(at, 0.6 * g)

# --- drum and bass: reese ---
def reese(at, m, dur, g=1.0):
    n = int((dur + 0.05) * SR); t = np.arange(n) / SR; f = hz(m)
    x = serra(f * 2 ** (-14 / 1200), n, 30) + serra(f * 2 ** (14 / 1200), n, 30) + 0.9 * np.sin(2 * np.pi * f * t)
    fc = 380 + 520 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * (t + at / SR)))
    y = filtro_var(x, fc) * env(n, 0.006, 0.1, 0.85, 0.04); add(np.tanh(1.8 * y), at, 0, 0.17 * g, duck=0.7)

# --- efeitos: vidro, horda, helicóptero, spray, apagão, coração, alarme ---
def vidro_trinca(at, g=1.0, nivel=1):
    n = int(1.4 * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for k in range(8 + 8 * nivel):   # estalos rápidos se espalhando
        i = int(rng.uniform(0, 0.12 + 0.08 * nivel) * SR); m = int(0.004 * SR); x[i:i + m] += hp(noise(m), 3000) * rng.uniform(0.4, 1.0)
    ring = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t * d) for f, d in ((3120, 9), (4710, 12), (6230, 16), (2210, 7))) * 0.25
    thud = np.sin(2 * np.pi * np.cumsum(90 * (1 + np.exp(-t * 30))) / SR) * np.exp(-t * 12)
    add(np.tanh(2 * (x + ring * (0.5 + 0.2 * nivel) + 0.5 * thud)), at, 0.05, 0.3 * g, rev=0.35)
def vidro_quebra(at, g=1.0):   # KRAAAACK: a porta inteira estourando e caindo
    n = int(3.2 * SR); t = np.arange(n) / SR; x = 1.2 * hp(noise(n), 1500) * np.exp(-t * 7)
    x += np.sin(2 * np.pi * np.cumsum(70 * (1 + np.exp(-t * 20))) / SR) * np.exp(-t * 4)
    for k in range(260):   # os cacos tilintando no chão
        i = int(rng.uniform(0.05, 2.6) ** 1.4 / 2.6 ** 0.4 * SR); m = int(0.09 * SR)
        if i + m >= n: continue
        tt = np.arange(m) / SR; f = rng.uniform(2500, 9000)
        x[i:i + m] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * rng.uniform(40, 90)) * rng.uniform(0.1, 0.5) * np.exp(-i / SR * 0.8)
    add(np.tanh(1.5 * x), at, 0, 0.45 * g, rev=0.4); vidro_trinca(at, 1.2 * g, 3)
def bate_vidro(at, g=1.0, pan=0.0):   # mão de zumbi batendo no vidro
    n = int(0.5 * SR); t = np.arange(n) / SR
    x = lp(noise(n), 300) * np.exp(-t * 25) * 3 + sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 18) for f in (1480, 2350, 3170)) * 0.15
    add(np.tanh(1.5 * x), at, pan, 0.22 * g, rev=0.2)
def rotor(at, dur, g=1.0, chega=0.4, sai=0.0):   # helicóptero: "uop-uop" no tempo das colcheias + turbina
    n = int(dur * SR); t = np.arange(n) / SR; ph = (t / (BEAT / 2)) % 1
    x = lp(noise(n), 700) * np.exp(-ph * 9) * 2.4 + 0.04 * np.sin(2 * np.pi * 2900 * t + 3 * np.sin(2 * np.pi * 0.3 * t))
    vol = np.clip(t / max(chega * dur, 1e-3), 0, 1) * (np.clip((dur - t) / (sai * dur), 0, 1) if sai else 1)
    add(np.tanh(1.5 * x) * vol, at, -0.15, 0.3 * g, rev=0.25)
def spray_som(at, g=1.0, pan=0.0):   # psssst do ZUMBI ZERO (com brilhinho da purpurina)
    n = int(0.75 * SR); t = np.arange(n) / SR; x = bp(noise(n), 3000, 11000) * env(n, 0.02, 0.1, 0.7, 0.3)
    x += 0.2 * sum(np.sin(2 * np.pi * rng.uniform(5000, 9000) * t) * np.exp(-np.maximum(t - d, 0) * 40) * (t >= d) for d in rng.uniform(0.05, 0.6, 6))
    add(x, at, pan, 0.08 * g, rev=0.2)
def apaga(at, nome, g=1.0):   # a energia cai: o acorde despencando
    n = int(1.4 * SR); t = np.arange(n) / SR; vel = np.exp(-t * 2.6); x = np.zeros(n)
    for m in voz_ac(nome, 48) + [raiz(nome, 36)]: x += serra(hz(m) * vel, n, 12)
    x = lp(x, 3000) * np.clip(1 - t / 1.4, 0, 1); add(np.tanh(1.2 * x), at, 0, 0.12 * g, rev=0.3)
    m = int(0.08 * SR); add(lp(noise(m), 500) * np.exp(-np.arange(m) / SR * 40), at + n - int(0.2 * SR), 0, 0.5 * g)   # o "clunk" do disjuntor
def liga(at, g=1.0):   # a energia volta: zumbido subindo
    n = int(1.0 * SR); t = np.arange(n) / SR; f = 50 * 2 ** (5 * t)
    x = serra(f, n, 8) * (t / 1.0) ** 2; add(lp(x, 5000), at, 0, 0.09 * g, rev=0.2)
def coracao(at, g=1.0):
    for k, d in enumerate((0, 0.19)):
        n = int(0.25 * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * np.cumsum(48 + 30 * np.exp(-t * 30)) / SR) * np.exp(-t * 16)
        add(np.tanh(2 * x), at + int(d * SR), 0, (0.55 if k == 0 else 0.4) * g)
def alarme(at, dur, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = np.where((t % 0.9) < 0.45, 760, 600)
    x = lp(quadrada(f, n, 0.5), 2500) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 0.45) ** 2); add(x, at, 0.4, 0.025 * g, rev=0.6)

CANTO_CACHE = {}
def canto(at, notas, dur, v, g=1.0):   # o próprio Valdo puxando o coro do nome dele (as vogais dele, em várias alturas, dobradas)
    for j, m in enumerate(notas):
        key = (v, m, round(dur, 3))
        if key not in CANTO_CACHE:
            F = VG[v]; y = F.canta(m, dur + F.lead, k=0.0, rel_ms=40, formante=0, vib=0); y = y / (np.sqrt(np.mean(y ** 2)) + 1e-6)
            CANTO_CACHE[key] = (y, int(F.forte(y) * SR))
        y, lead = CANTO_CACHE[key]
        for d in (0, 1): add(y, at - lead + int(d * 0.019 * SR), (-0.5, 0.5)[(j + d) % 2], 0.045 * g, rev=0.5)
HINO = [(0, 1.0, 'a'), (1, 1.0, 'o'), (2, 0.5, 'e'), (2.5, 0.5, 'e'), (3, 1.0, 'o')]   # VAL-DO! VEN-CE-DOR!

# ---------------- arranjo ----------------
def st(b, u, un=4): return tbar(b, u / un)   # ponto dentro do compasso (u em 16ªs, ou em tercinas se un=3)
for b in range(NBARS):
    s = secao(b); nome = acorde(b); ac = voz_ac(nome, 55); r = raiz(nome, 36); B0 = tbar(b); bpb = BARS[b][1]; BD = bpb * BEAT
    if s == 'jingle':   # bossa-valsa: baixo no 1, Rhodes no 2 e no 3, vassourinha, vibrafone respondendo
        if b == 0: plim_plom(B0, 1.0); continue
        GJ = 2.0   # o jingle é "de elevador", mas não pode sumir
        acustico(B0, r, BEAT * 1.6, GJ); acustico(tbar(b, 2), r + 7 if r + 7 <= 47 else r - 5, BEAT * 0.9, 0.7 * GJ)
        rhodes(tbar(b, 1), voz_ac(nome, 57), BEAT * 0.8, GJ); rhodes(tbar(b, 2), voz_ac(nome, 57), BEAT * 0.8, 0.8 * GJ)
        escova(B0, BEAT * 1.5, GJ); caixa(tbar(b, 1), GJ, 'escovinha'); caixa(tbar(b, 2), 0.8 * GJ, 'escovinha'); caixa(tbar(b, 2.5), 0.5 * GJ, 'escovinha')
        if b >= 2: kick808(B0, 0.35, dec=6)
        if b in (3, 5, 7, 9):   # o vibrafone responde no fim da frase
            for k, m in enumerate(sorted(voz_ac(nome, 76))[:2]): vibra(tbar(b, 2.5 + k * 0.25), m, 0.25, 1.4, (-0.3, 0.3)[k])
        if b == 11:   # o disco arranha e a propaganda acaba
            scratch(tbar(b, 2.25), 1.3); prato_rev(tbar(b, 1), BEAT * 2, 0.6)
        continue
    if s == 'fase1':   # phonk em meio-tempo
        intro = b < 14
        riff = [0, None, 0, None, 1, None, 0, 2, None, 3, 2, None, 1, None, 0, None] if (b % 2 == 0) else [0, None, 0, None, 2, None, 1, 0, None, 3, 2, None, 3, 2, 1, None]
        tons = sorted(voz_ac(nome, 71)) + [voz_ac(nome, 71)[0] + 12]
        for u, k in enumerate(riff):
            if k is not None: cowbell(st(b, u), tons[k], 1.0 if not intro else 0.9, 0.15 if u % 4 < 2 else -0.15)
        for u in range(0, 16, 2): chimbal(st(b, u), 0.8 if u % 4 == 0 else 0.55)
        if b % 2 == 1 and not intro:   # rufada de chimbal em tercina no fim do 2º compasso
            for k in range(6): chimbal(tbar(b, 3 + k / 6), 0.5 + 0.08 * k, pan=0.4)
        if not intro:
            kick808(B0, 1.0); kick808(st(b, 7), 0.8)
            if b % 4 == 3: kick808(st(b, 10), 0.7)
            caixa(st(b, 8), 1.0, 'trap'); chimbal(st(b, 14), 0.7, aberto=True)
            r8 = raiz(nome, 28); sub808(B0, r8, BEAT * 1.7, 1.0); sub808(st(b, 7), r8 + 12, BEAT * 0.7, 0.8, de=r8); sub808(st(b, 10), r8, BEAT * 1.4, 0.9, de=r8 + 12)
            if b == 14 or (b - 14) % 8 == 0: prato(B0, 0.8); impacto(B0, 0.6)
            cordas(B0, [m - 12 for m in ac], 4 * BEAT, 0.35, ataque=0.4, brilho=2500)
        else:
            sub808(B0, raiz(nome, 28), BEAT * 3.5, 0.5)
            if b == 13: riser(B0, 4 * BEAT, 0.8); rufo(st(b, 8), 8, 0.6, tipo='trap')
        if b == 31: riser(B0, 4 * BEAT, 1.2); prato_rev(B0, 4 * BEAT, 0.9)
        continue
    if s == 'corte1':   # O SOM DO SHOPPING: o hino do Valdo
        k = b - ini(s)
        if k == 0:
            impacto(B0, 1.3); prato(B0, 1.0); taiko(B0, 1.2); metais(B0, [m - 12 for m in ac], 8 * BEAT, 0.8)
            cordas(B0, [raiz(nome, 35), raiz(nome, 47)], 8 * BEAT, 0.8, ataque=1.0, brilho=1800)
            for q in (0, 2): taiko(tbar(b, q), 0.9)
        elif k == 1:
            for q in (0, 2): taiko(tbar(b, q), 0.9)
            for q in (3, 3.5): taiko(tbar(b, q), 0.7)
            riser(tbar(b, 2), 2 * BEAT, 1.4, 400)   # os faders subindo
        elif k <= 5:   # VAL-DO! VEN-CE-DOR! (taikos e metais em cada sílaba; o coro entra mais embaixo)
            for q, d, v in HINO:
                taiko(tbar(b, q), 1.1 if q == 0 else 0.85); metais(tbar(b, q), ac + [ac[0] + 12], d * BEAT * 0.8, 1.1, stab=True)
                coral(tbar(b, q), ac + [ac[0] + 12], d * BEAT * 0.85, 1.3, v, ataque=0.015, vozes=4); canto(tbar(b, q), voz_ac(nome, 43), d * BEAT * 0.85, v, 1.2)
            kick808(B0, 0.8); caixa(tbar(b, 1), 0.9); caixa(tbar(b, 3), 0.9)
            for u in range(0, 16, 2): chimbal(st(b, u), 0.6)
            cordas(B0, ac + [ac[0] + 12], 4 * BEAT, 0.9, ataque=0.05); sub808(B0, raiz(nome, 28), BEAT * 3.8, 0.9)
            if k == 2: prato(B0, 1.2); impacto(B0, 0.8)
            if k >= 4:   # a horda batendo no vidro, no tempo
                for q in range(4): bate_vidro(tbar(b, q + 0.5), 0.9 + 0.3 * (k - 4), (-0.5, 0.5)[q % 2])
            if k == 5: vidro_trinca(B0, 1.2, 1)
        else:   # Toninho grita a regra dois; a música puxa de volta pro funk
            metais(B0, [m - 12 for m in ac], 4 * BEAT, 0.6); cordas(B0, ac, 4 * BEAT, 0.6)
            for q in range(4): taiko(tbar(b, q), 0.5 + 0.15 * q + 0.3 * (k - 6))
            if k == 7: rufo(B0, 16, 0.9); riser(B0, 4 * BEAT, 1.2)
        continue
    if s == 'fase2':   # funk mandelão
        intro = b < 42
        for u in (0, 3, 8, 11): kick808(st(b, u), 1.0 if u in (0, 8) else 0.8, dec=3.5)
        for u in (6, 14): tambor(st(b, u), 150, 1.0, -0.2)
        for u in (2, 10): tambor(st(b, u), 230, 0.6, 0.25)
        for u in (4, 12): palma(st(b, u), 1.0); caixa(st(b, u), 0.5, 'trap')
        for u in range(16): shaker(st(b, u), 0.7 if u % 2 else 0.4)
        r8 = raiz(nome, 28)
        for u, d in ((0, 3), (3, 3), (8, 3), (11, 3)): sub808(st(b, u), r8 + (12 if u == 11 and b % 2 else 0), BEAT * d / 4 * 0.95, 1.1)
        tons = sorted(voz_ac(nome, 76))
        for u in (0, 3, 6, 10, 13) if b % 2 == 0 else (0, 2, 6, 8, 11, 14): automotivo(st(b, u), tons[u % 3], 1.0 if not intro else 1.2)
        if b == 42 or (b - 42) % 8 == 0: prato(B0, 0.9)
        if b >= 50 and (b - 50) % 4 == 0: bate_vidro(st(b, 4), 0.8, -0.4); bate_vidro(st(b, 12), 0.8, 0.4)   # a horda no vidro
        if b == 41: riser(B0, 4 * BEAT, 0.9)
        if b == 63: riser(B0, 4 * BEAT, 1.3); rufo(st(b, 8), 8, 0.8, tipo='trap')
        continue
    if s == 'corte2':   # O HELICÓPTERO
        k = b - ini(s)
        if k == 0: impacto(B0, 1.1); prato(B0, 0.8); rotor(B0, 8 * 4 * BEAT, 1.0, chega=0.3, sai=0.15)
        for u in range(0, 16, 2): stacc(st(b, u), raiz(nome, 47) + (12 if u % 4 == 2 else 0), 0.9 + 0.08 * k)
        cordas(B0, [m + 12 for m in ac], 4 * BEAT, 0.5 + 0.12 * k, ataque=0.6, brilho=3000 + 400 * k)
        if k >= 2: metais(B0, [m - 12 for m in ac], 4 * BEAT, 0.4 + 0.15 * k)
        timpano(B0, raiz(nome, 36), 0.8)
        if k in (5, 6): coral(B0, ac, 4 * BEAT, 0.7, 'o')
        if k == 5: orq_hit(tbar(b, 3), nome, 1.2)   # a frigideirada
        if k == 6: vidro_trinca(tbar(b, 1), 1.3, 2)
        if k == 7: rufo_timp(B0, 4 * BEAT, raiz(nome, 36), 1.0); riser(B0, 4 * BEAT, 1.3); rufo(st(b, 8), 8, 0.9)
        continue
    if s == 'fase3':   # épico em 12/8: tudo em tercinas
        intro = b < 74
        for q in range(4):   # cordas em tercinas (arpejo)
            arp = sorted(voz_ac(nome, 59))
            for j in range(3): stacc(tbar(b, q + j / 3), arp[(q + j) % 3] + (12 if j == 2 else 0), 0.8, (0.35, -0.35)[j % 2])
        taiko(B0, 1.0); taiko(tbar(b, 2), 0.9); kickdnb(B0, 0.7); kickdnb(tbar(b, 2), 0.6)
        for q in (1, 3): caixa(tbar(b, q), 0.8)
        if b % 2 == 1:
            for j in range(3): taiko(tbar(b, 3 + j / 3), 0.4 + 0.15 * j, (-0.3, 0, 0.3)[j])
        timpano(B0, raiz(nome, 36), 0.7)
        metais(B0, [ac[0] + 12, ac[1] + 12] if b % 2 == 0 else [ac[1] + 12, ac[2] + 12], 4 * BEAT * 0.95, 0.7 if not intro else 1.1)
        coral(B0, ac, 4 * BEAT, 0.9 if not intro else 1.4, 'a' if b % 4 < 2 else 'o')
        cordas(B0, [raiz(nome, 35), raiz(nome, 47)], 4 * BEAT, 0.6, ataque=0.3, brilho=2000)
        sub808(B0, raiz(nome, 28), BEAT * 3.8, 0.6)
        if b == ini(s) or (b - ini(s)) % 4 == 0: prato(B0, 0.8)
        if b == 72: impacto(B0, 1.2)
        if b >= 82 and b % 2 == 0: bate_vidro(tbar(b, 1.5), 0.7, 0.4)
        if b == 91: riser(B0, 4 * BEAT, 1.0); rufo_timp(tbar(b, 2), 2 * BEAT, raiz(nome, 36), 0.8)
        continue
    if s == 'corte3':   # APAGÃO
        k = b - ini(s)
        if k == 0: apaga(B0, acorde(b - 1), 1.3); alarme(tbar(b, 1.5), 6 * 4 * BEAT - 1.5 * BEAT, 1.0)
        for q in ((2,) if k == 0 else (0, 2) if k < 3 else (0, 1, 2, 3)): coracao(tbar(b, q), 0.9 + 0.1 * k)
        if k == 1:
            for q in (0.5, 1.75, 2.5, 3.25): bate_vidro(tbar(b, q), 0.9, rng.uniform(-0.6, 0.6))
        if k == 2: vidro_trinca(B0, 1.5, 3); impacto(B0, 0.8)
        if k >= 3:   # a turma levanta; o coro e as cordas sobem pro Sol (dominante de Dó menor)
            coral(B0, ac, 4 * BEAT, 0.6 + 0.3 * (k - 3), 'o' if k < 5 else 'a', ataque=0.8)
            cordas(B0, ac + [ac[0] + 12], 4 * BEAT, 0.5 + 0.3 * (k - 3), ataque=0.9, brilho=2500 + 800 * (k - 3))
        if k == 4: rufo_timp(B0, 8 * BEAT, raiz('G', 36), 1.0); riser(B0, 8 * BEAT, 1.4, 150)
        if k == 5: rufo(st(b, 8), 8, 1.0); liga(tbar(b, 3) - int(0.65 * SR), 1.2)
        continue
    if s in ('fase4', 'climax'):   # drum and bass + orquestra (Dó menor)
        intro = b < 100; cl = s == 'climax'
        kickdnb(B0, 1.0); kickdnb(st(b, 10), 0.95)
        if b % 2 == 1: kickdnb(st(b, 7), 0.6)
        caixa(st(b, 4), 1.0); caixa(st(b, 12), 1.0)
        for u in (7, 9, 14): caixa(st(b, u), 0.22, pan=0.15)
        for u in range(0, 16, 2): chimbal(st(b, u), 0.7 if u % 4 == 2 else 0.45)
        ride(B0, 0.8); ride(st(b, 8), 0.6)
        reese(B0, raiz(nome, 36), BEAT * 1.45, 1.0); reese(st(b, 6), raiz(nome, 36), BEAT * 0.45, 0.8); reese(st(b, 10), raiz(nome, 36) + (12 if b % 2 else 0), BEAT * 1.45, 0.9)
        arp = sorted(voz_ac(nome, 67))
        for u in range(16): stacc(st(b, u), arp[(u * (2 if cl else 1)) % 3] + (12 if u % 4 == 3 else 0), 0.55 if not cl else 0.7, (0.35, -0.35)[u % 2])
        metais(B0, ac + [ac[0] + 12], BEAT * 0.5, 1.0, stab=True); metais(st(b, 6), ac, BEAT * 0.35, 0.7, stab=True)
        coral(B0, [m + 12 for m in ac], 4 * BEAT, 0.8 if not cl else 1.2, 'a')
        cordas(B0, [raiz(nome, 47), raiz(nome, 47) + 12], 4 * BEAT, 0.5, ataque=0.2, brilho=3000)
        if b == ini(s) or (b - ini(s)) % 4 == 0: prato(B0, 1.0); timpano(B0, raiz(nome, 36), 1.0)
        if b == 98: orq_hit(B0, 'Cm', 1.4)
        if intro or cl:   # o hino de novo por cima
            for q, d, v in HINO:
                coral(tbar(b, q), ac + [ac[0] + 12], d * BEAT * 0.8, 0.9, v, ataque=0.02, vozes=4); taiko(tbar(b, q), 0.7)
                canto(tbar(b, q), voz_ac(nome, 43), d * BEAT * 0.8, v, 0.9)
        if cl: timpano(st(b, 8), raiz(nome, 36), 0.7)
        if b >= 104 and b % 4 == 2: bate_vidro(st(b, 2), 0.8, -0.4); bate_vidro(st(b, 6), 0.8, 0.4)
        if b == 121: riser(B0, 4 * BEAT, 1.1)
        if b == 128: rufo(B0, 16, 1.0); riser(B0, 8 * BEAT, 1.5)
        if b == 129: rufo(B0, 32, 1.2, dt=BEAT / 8); rufo_timp(B0, 4 * BEAT, 36, 1.2)
        continue
    if s == 'fim':   # o último acorde e a porta quebrando
        k = b - ini(s)
        if k == 0:
            orq_hit(B0, 'Cm', 1.8); coral(B0, voz_ac('Cm', 60) + [72], 4 * BEAT, 1.6, 'a'); cordas(B0, voz_ac('Cm', 48) + [36], 4 * BEAT * 0.98, 1.4, ataque=0.02)
            reese(B0, 36, BEAT * 3, 1.0); kickdnb(B0, 1.2)
            for q in (2, 2.5, 3, 3.5): bate_vidro(tbar(b, q), 1.4, rng.uniform(-0.5, 0.5))
        if k == 1: vidro_quebra(B0, 1.6); impacto(B0, 1.4); alarme(tbar(b, 0.5), 10, 1.4)
        continue

# tercinas do 12/8 e falas: guarda os momentos pro jogo
def reverb_ir(seg, dec, cor=6000):
    n = int(seg * SR); t = np.arange(n) / SR
    return np.stack([lp(noise(n), cor) * np.exp(-t * dec), lp(noise(n), cor) * np.exp(-t * dec)], 1)
def le_audio(f, a=0, b=None):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(RAIZ, f), '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    return x[int(a * SR):int(b * SR) if b else None]
def fade(y, a=0.01, z=0.03):
    y = y.copy(); fa, fz = int(a * SR), int(z * SR); y[:fa] *= np.linspace(0, 1, fa); y[-fz:] *= np.linspace(1, 0, fz); return y
# a horda gemendo lá fora (som da série) nos cortes e no fim
HORDA = fade(le_audio('sfx/zumbis_gemendo.mp3'), 0.2, 0.5)
for b, g_ in ((36, 0.5), (93, 0.6), (131, 1.0)): add(HORDA, tbar(b), 0.2, g_, rev=0.3)
add(fade(le_audio('sfx/grito.mp3', 0, 2.5), 0.01, 0.4), tbar(131, 0.25), -0.2, 0.35, rev=0.3)
# os borrifos de ZUMBI ZERO (no tempo das notas Spray)
for bt in SPRAYS: spray_som(tb(bt), 1.0, -0.3)

HALL = reverb_ir(2.6, 2.2, 6000)
sala = np.stack([ss.fftconvolve(RVL, HALL[:, 0])[:N], ss.fftconvolve(RVR, HALL[:, 1])[:N]], 1); sala = hp(sala.T, 150).T
inst = np.stack([L, R], 1); inst = inst + sala / (np.abs(sala).max() + 1e-9) * np.abs(inst).max() * 0.28
inst = hp(inst.T, 28).T; inst = inst + 0.25 * hp(inst.T, 5000).T
inst = np.tanh(inst / np.abs(inst).max() * 1.7); inst = inst / np.abs(inst).max() * 0.92

# ---------------- vozes ----------------
VP = np.zeros(N); VO = np.zeros(N)
for nt in NOTAS:
    q = nt['quem']; nt['t'] = round(nt['beat'] * BEAT * 1000, 3); nt['dur'] = round(nt['len'] / 4 * BEAT * 1000, 3)
    dur_s = nt['len'] / 4 * BEAT
    if q == 'B':
        curta = nt['len'] <= 2 and not nt.get('bend')
        dur = dur_s * (0.8 if curta else 0.97)
        y = voz_bf.canta(nt['midi'], dur, nt.get('bend'), nt.get('prox')); a = tb(nt['beat']) - int(0.010 * SR)
    else:
        F = VG[nt['vogal']]; nt['sil'] = nt['vogal']
        dur = dur_s * (0.88 if nt['len'] <= 1.4 else 0.95)
        y = F.canta(nt['midi'], dur + F.lead, k=0.0, rel_ms=min(30, dur * 250) if not nt.get('bend') else 60, formante=0,
                    bend=nt.get('bend'), prox=nt.get('prox'), vib=0 if nt.get('bend') else 10)
        if dur > 0.3: y = nivela(y)
        a = tb(nt['beat']) - int(F.forte(y) * SR)
    y = y / (np.sqrt(np.mean(y[:int(min(len(y), 0.15 * SR))] ** 2)) + 1e-6) * 0.16
    dst = VP if q == 'B' else VO; a = max(a, 0); y = y[:N - a]; dst[a:a + len(y)] += y
# falas inteiras (vozes da série e do Valdo) nos cortes, e os "samples" do Valdo picotados no phonk e no funk
V01 = 'fnf/vozes_mod/valdo01.mp3'
def fala(txt, quem, f, a_, b_, b, beat, g=0.14, tom=0, dst=None):
    y = le_audio(f, a_, b_)
    if tom: y = ss.resample(y, int(len(y) * 2 ** (-tom / 12)))
    y = fade(y); y = y / (np.sqrt(np.mean(y ** 2)) + 1e-6) * g; at = tbar(b, beat)
    (VO if dst is None else dst)[at:at + len(y)] += y[:N - at]
    if txt: FALAS_T.append(dict(texto=txt, quem=quem, t=ms(b, beat), dur=round(len(y) / SR * 1000)))
FALAS_T = []
fala('', 'valdo', V01, 0.06, 1.85, 12, 0.0, 0.12, tom=-2)            # "Bem-vindo à Zona VIP!" (picotado, mais grave, no phonk)
for u in (0, 3, 6, 8):                                               # "Pix! Pix! Pix-Pix!" no funk
    fala('', 'valdo', V01, 5.02, 5.33, 40, u / 4, 0.12)
fala('', 'valdo', V01, 4.5, 5.33, 41, 0, 0.12); fala('', 'valdo', V01, 5.02, 5.33, 41, 2.0, 0.12); fala('', 'valdo', V01, 5.02, 5.33, 41, 2.75, 0.12)
fala('Uhuuul! Hoje é o meu dia!', 'valdo', V01, 7.95, 10.5, 32, 1.0, 0.15)
fala('Regra dois! Eles seguem o som mais alto!', 'toninho', 'ep02/vozes_v4/t03.mp3', 0.0, 3.2, 37, 2.0, 0.16)
fala('Ooolha só que produto lindo...', 'valdo', V01, 10.8, 13.75, 66, 0.0, 0.15)
fala('Sai pra lá, COISA RUIM!', 'zefa', 'ep02/vozes_v4/z02.mp3', 0.0, 1.95, 68, 0.5, 0.16)
fala('', 'zefa', 'sfx/pa.mp3', 0.0, 1.2, 69, 3.0, 0.2)                # PÁ!
fala('Segura, Brasil!', 'mari', 'ep03/vozes/m11.mp3', 0.0, 1.88, 94, 2.0, 0.17)
def voz_final(v, pan, sala_mix=0.12):
    v = hp(v, 70); v = np.tanh(v * 1.3) / 1.3; s2 = np.stack([v * (1 - pan * 0.3), v * (1 + pan * 0.3)], 1)
    ir = reverb_ir(1.2, 3.6, 6000); wet = np.stack([ss.fftconvolve(s2[:, c], ir[:, c])[:len(s2)] for c in range(2)], 1)
    s2 = s2 + sala_mix * wet / (np.abs(wet).max() + 1e-9) * np.abs(s2).max()
    return s2 / (np.abs(s2).max() + 1e-9) * 0.85
vp = voz_final(VP, 0.1); vo = voz_final(VO, -0.1, 0.15)
fimN = tbar(NBARS) + int(1.0 * SR)
for nome, x in [('Inst', inst), ('Voices-Player', vp), ('Voices-Opponent', vo)]:
    x = x[:fimN].copy(); f = int(0.8 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None] ** 2; sf.write(f'{OUT}/{nome}.wav', x.astype(np.float32), SR)
mix = inst[:fimN] * 0.8 + vp[:fimN] * 0.55 + vo[:fimN] * 0.62; mix = mix / np.abs(mix).max() * 0.95
f = int(0.8 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None] ** 2

# ---------------- a cena final (depois da última nota) + créditos ----------------
FIN = 50.0; N = int(FIN * SR); L = np.zeros(N); R = np.zeros(N); RVL = np.zeros(N); RVR = np.zeros(N); DUCK = np.ones(N)
VF = np.zeros(N)
def at_s(s_): return int(s_ * SR)
alarme(0, 16, 1.2); add(HORDA, 0, 0.2, 0.9, rev=0.3); add(HORDA, at_s(5.5), -0.3, 0.7, rev=0.3)
# a fuga: o drum and bass continua (abafado), a horda atrás do BF
for k in range(int(9 / (4 * BEAT))):
    b0 = at_s(0.4) + tb(k * 4)
    kickdnb(b0, 0.8); kickdnb(b0 + tb(2.5), 0.7); caixa(b0 + tb(1), 0.8); caixa(b0 + tb(3), 0.8)
    for u in range(8): chimbal(b0 + tb(u / 2), 0.5)
    reese(b0, 36, BEAT * 1.4, 0.8); reese(b0 + tb(2.5), 36, BEAT * 1.4, 0.7)
    for u in range(16): stacc(b0 + tb(u / 4), sorted(voz_ac('Cm', 67))[u % 3], 0.5)
for k in range(28): bate_vidro(at_s(rng.uniform(5.5, 9.5)), 0.6, rng.uniform(-0.7, 0.7))   # o estouro da boiada (a horda passando por cima)
# o BF continua cantando (a horda segue o som dele): a resposta do jingle, em dó menor
for k, (b_, m_, d_) in enumerate([(0, 79, 0.5), (0.5, 80, 0.5), (1, 82, 0.5), (1.5, 84, 1.0), (3, 82, 0.5), (3.5, 79, 0.5), (4, 75, 1.5)]):
    y = voz_bf.canta(m_, d_ * BEAT * 0.95, 'cai' if k == 6 else None); y = y / (np.sqrt(np.mean(y[:int(0.1 * SR)] ** 2)) + 1e-6) * 0.16
    a = at_s(1.6) + tb(b_); VF[a:a + len(y)] += y
def fala_f(f, a_, b_, s_, g=0.15):
    y = fade(le_audio(f, a_, b_)); y = y / (np.sqrt(np.mean(y ** 2)) + 1e-6) * g; a = at_s(s_); VF[a:a + len(y)] += y[:N - a]
fala_f(V01, 13.7, 16.05, 6.2)                       # "Nããão! O meu shopping!"
rotor(at_s(9.0), 7.0, 1.2, chega=0.15, sai=0.6)      # o helicóptero vai embora (sem ele)
fala_f('ep03/vozes/k04.mp3', 0, 2.43, 12.4, 0.16)    # "Chat... UM MILHÃO."
for k, m_ in enumerate((84, 88, 91)): vibra(at_s(15.2) + int(k * 0.11 * SR), m_, 0.25, 1.3, 0)   # notificação do app
# créditos: o jingle do ZUMBI ZERO virado em hino (ré maior, bossa-valsa -> orquestra)
C0 = at_s(17.0); seqc = ['Dmaj7', 'Bm7', 'Em7', 'A7', 'Dmaj7', 'Bm7', 'Gmaj7', 'A7'] * 3
melc = ["A4/2 F#4/2 A4/2 D5/4 r/2", "D5/2 C#5/2 B4/2 F#4/4 r/2", "B4/2 G4/2 B4/2 E5/4 r/2", "E5/2 C#5/2 A4/2 G4/4 r/2",
        "A4/2 B4/2 C#5/2 D5/2 E5/2 D5/2", "C#5/2 B4/2 A4/2 F#4/6", "D5/2 E5/2 F#5/2 G5/2 B5/2 A5/2", "G5/2 E5/2 C#5/2 A4/6"]
for k, nome in enumerate(seqc):
    a = C0 + tb(k * 3); ac = voz_ac(nome, 55); r = raiz(nome, 36); grande = k >= 8; final = k >= 16
    acustico(a, r, BEAT * 1.6, 1.0); rhodes(a + tb(1), voz_ac(nome, 57), BEAT * 0.8, 0.8); rhodes(a + tb(2), voz_ac(nome, 57), BEAT * 0.8, 0.7)
    escova(a, BEAT * 1.5); caixa(a + tb(1), 1, 'escovinha'); caixa(a + tb(2), 0.8, 'escovinha')
    for st_, ln, m in compasso(melc[k % 8], 12):   # a melodia: vibrafone, depois metais e cordas
        if not grande: vibra(a + tb(st_ / 4), m, ln / 4 * BEAT * 0.9, 1.1, 0)
        else: metais(a + tb(st_ / 4), [m - 12] + ([m - 24] if final else []), ln / 4 * BEAT * 0.9, 1.0 if not final else 1.3)
    if grande:
        cordas(a, ac + [ac[0] + 12], 3 * BEAT, 0.8 if not final else 1.1, ataque=0.15); timpano(a, raiz(nome, 36), 0.6)
        if final: coral(a, ac, 3 * BEAT, 1.0, 'a'); taiko(a, 0.6)
    if k in (8, 16): prato(a, 0.9); impacto(a, 0.5)
fimc = C0 + tb(24 * 3)
orq_hit(fimc, 'D', 1.4); coral(fimc, voz_ac('D', 62) + [74], 3.2, 1.3, 'a'); cordas(fimc, voz_ac('D', 50) + [38], 3.0, 1.2, ataque=0.02)
plim_plom(fimc + int(2.0 * SR), 0.8)
sala = np.stack([ss.fftconvolve(RVL, HALL[:, 0])[:N], ss.fftconvolve(RVR, HALL[:, 1])[:N]], 1); sala = hp(sala.T, 150).T
fin = np.stack([L, R], 1); fin = fin + sala / (np.abs(sala).max() + 1e-9) * np.abs(fin).max() * 0.28
fin = np.tanh(fin / np.abs(fin).max() * 1.5); fin = fin / np.abs(fin).max() * 0.9
fin = fin + voz_final(VF, 0.0, 0.12) * 0.6; fin = fin / np.abs(fin).max() * 0.92
fz = int(1.0 * SR); fin[-fz:] *= np.linspace(1, 0, fz)[:, None] ** 2
sf.write(f'{OUT}/final.wav', fin.astype(np.float32), SR)
FINAL_EV = dict(nao=6.2, helicoptero=9.0, milhao=12.4, entrega=15.2, creditos=17.0, acorde=round(fimc / SR, 3), dur=FIN)

sf.write(f'{OUT}/mix_previa.wav', np.r_[mix, fin * 0.9].astype(np.float32), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{OUT}/mix_previa.wav', '-b:a', '192k', f'{OUT}/zonavip_previa.mp3'], check=True)

# ---------------- o que o jogo precisa saber ----------------
def janela(s): return [ms(ini(s)), ms(fim_s(s))]
EVENTOS = [  # (ms, ação, valor) — os momentos das cutscenes no meio, no tempo da música
    (ms(32), 'corte', '1'), (ms(32, 1), 'valdo_uhul', ''), (ms(33, 2), 'faders', ''), (ms(34), 'som', 'on'), (ms(35), 'horda', 'vem'),
    (ms(36), 'horda', 'bate'), (ms(37), 'trinca', '1'), (ms(37, 2), 'toninho_regra2', ''), (ms(38), 'vips', 'correm'), (ms(39, 2), 'volta', '1'),
    (ms(64), 'corte', '2'), (ms(64), 'helicoptero', 'vem'), (ms(65, 2), 'brutus', 'entra'), (ms(66), 'valdo_produto', ''), (ms(68, 0.5), 'zefa_coisaruim', ''),
    (ms(69, 3), 'pa', ''), (ms(70, 1), 'trinca', '2'), (ms(71, 2), 'volta', '2'),
    (ms(92), 'corte', '3'), (ms(92), 'apagao', ''), (ms(93), 'horda', 'maos'), (ms(94), 'trinca', '3'), (ms(94, 2), 'mari_segura', ''),
    (ms(95), 'levanta', ''), (ms(97, 3), 'luz', ''), (ms(98), 'volta', '3'), (ms(98), 'tom', 'Cm'),
    (ms(130), 'final', ''), (ms(131), 'quebra', '')]
json.dump(dict(bpm=BPM, beat_ms=BEAT * 1000, compassos=[list(x) for x in BARS], secoes=[[s, ini(s), fim_s(s)] for s, *_ in SECOES],
               notas=NOTAS, falas=FALAS_T, sprays=[round(b_ * BEAT * 1000, 3) for b_ in SPRAYS],
               cortes={s: janela(s) for s in CORTES}, trincas=[ms(37), ms(70, 1), ms(94)], quebra=ms(131), som=[ms(ini('fase3')), ms(fim_s('climax'))],
               tom=ms(98), eventos=EVENTOS, final=FINAL_EV, dur_ms=round(fimN / SR * 1000),
               cantor={str(b): VOZ[b][0] for b in VOZ}), open(f'{OUT}/notas.json', 'w'), ensure_ascii=False)
dur_s = fimN / SR; nb = sum(1 for n in NOTAS if n['quem'] == 'B')
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
from collections import Counter
print('ok', len(NOTAS), 'notas', round(dur_s, 1), 's | %.2f notas/s | BF' % (len(NOTAS) / dur_s), nb, '| sprays', len(SPRAYS),
      '| bends BF', sum(1 for n in NOTAS if n['quem'] == 'B' and n.get('bend')), 'Valdo', sum(1 for n in NOTAS if n['quem'] == 'V' and n.get('bend')),
      '| vogais', dict(Counter(n['vogal'] for n in NOTAS if n['quem'] == 'V')))
for s, *_ in SECOES:
    ns = [n for n in NOTAS if secao(n['bar']) == s]; d = (bb(fim_s(s)) - bb(ini(s))) * BEAT
    print(f'  {s:7s} {ms(ini(s)) / 1000:6.1f}s  {len(ns):4d} notas  {len(ns) / d:4.2f}/s')
print('níveis (pico / RMS dB):', {n: (round(float(np.abs(x).max()), 2), round(rms(x), 1)) for n, x in [('inst', inst[:fimN]), ('vp', vp[:fimN]), ('vo', vo[:fimN]), ('mix', mix), ('final', fin)]})
