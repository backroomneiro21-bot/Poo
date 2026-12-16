# "Protocolo" — Sgt. Baltazar vs Boyfriend (música 3 da expansão "Pela Dutra", fim da Semana 1 "Rio")
# Marcha militar com funk, 145 BPM, dó menor. Avenida Brasil travada: o BF canta e a horda vira a cabeça;
# o Baltazar tenta manter o protocolo de silêncio ("Ninguém. Faz. Barulho.").
# Renderiza build/musica_protocolo/: Inst.wav, Voices-Player.wav (BF), Voices-Opponent.wav (Baltazar) e notas.json
#  - Baltazar: chromatic de FALA (palavras dele da série: "O protocolo", "relatório", "cinto", "Ninguém", "CORRE!",
#    "Calma", "QUARENTA", "Todo mundo", "cidadão"), voz grave; cada nota começa `lead` antes pra parte forte cair na batida
#  - falas inteiras dele entram na faixa do oponente nas pausas: "Ninguém. Faz. Barulho." (intro),
#    "Todo mundo de cinto." (a parada do meio) e "Isso vai pro relatório." (fim)
#  - BF: voz natural (tools/voz_bf.py), estável, com slides só em alguns momentos
#  - APITO: nas notas do BF marcadas como apito toca o apito de bombeiro (no jogo, nota vermelha e branca que não pode errar)
#  - SIRENE: trechos com sirene de caminhão de bombeiro (no jogo a tela pisca vermelho e azul no tempo)
import sys, os, json, subprocess, numpy as np, soundfile as sf, pyworld as pw
from scipy import signal as ss
sys.path.insert(0, os.path.dirname(__file__)); from chromatic import Fala, hz

SR = 44100; BPM = 145; STEP = 60 / BPM / 4; BAR = STEP * 16
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RAIZ = os.path.join(AQ, '..')
OUT = os.path.join(AQ, 'build', 'musica_protocolo'); os.makedirs(OUT, exist_ok=True)
NBARS = 68; N = int((NBARS * BAR + 3) * SR)
rng = np.random.default_rng(145)
NOTA = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(s):
    n = NOTA[s[0]]; i = 1
    if s[i:i + 1] == '#': n += 1; i += 1
    elif s[i:i + 1] == 'b': n -= 1; i += 1
    return n + 12 * (int(s[i:]) + 1)
def compasso(txt):
    out, st = [], 0
    for tok in txt.split():
        nm, ln = tok.split('/'); ln = int(ln)
        if nm != 'r': out.append((st, ln, midi(nm)))
        st += ln
    assert st == 16, (txt, st)
    return out

# ---------------- forma e harmonia ----------------
SECOES = [('intro', 0, 4), ('verso', 4, 12), ('prep', 12, 16), ('refrao', 16, 24), ('verso2', 24, 32), ('cinto', 32, 34),
          ('refrao2', 34, 42), ('sirene', 42, 46), ('drop', 46, 58), ('final', 58, 66), ('fim', 66, 68)]
def secao(b): return next(n for n, a, z in SECOES if a <= b < z)
def ini(s): return next(a for n, a, z in SECOES if n == s)
ACORDE = {'Cm': [48, 51, 55], 'Ab': [44, 48, 51], 'Bb': [46, 50, 53], 'G': [43, 47, 50], 'Fm': [41, 44, 48], 'Gm': [43, 46, 50], 'Eb': [51, 55, 58]}
VERSO = ['Cm', 'Ab', 'Bb', 'G']; REFRAO = ['Ab', 'Bb', 'Gm', 'Cm']; PREP = ['Fm', 'G', 'Fm', 'G']
def acorde(b):
    s = secao(b)
    if s in ('verso', 'verso2', 'intro'): return VERSO[(b - ini(s)) % 4]
    if s == 'prep': return PREP[b - 12]
    if s in ('refrao', 'refrao2', 'drop', 'final'): return REFRAO[(b - ini(s)) % 4]
    if s == 'sirene': return ['Cm', 'Ab', 'Cm', 'G'][b - 42]
    if s == 'cinto': return ['Cm', 'G'][b - 32]
    return 'Cm'

# ---------------- melodias (16 semicolcheias por compasso, altura já na voz de quem canta) ----------------
# Baltazar: grave (G2–G3), frases de marcha (pontuado 3+1), palavras lentas e sérias. BF: responde mais alto, quicando.
K_V = ["C3/3 C3/1 Eb3/4 G3/4 C3/4", "Ab2/3 Ab2/1 C3/4 Eb3/4 r/4",
       "Bb2/3 Bb2/1 D3/4 F3/2 D3/2 r/4", "G2/2 B2/2 D3/4 G3/4 r/4"]
B_V = ["G4/2 G4/2 C5/2 G4/2 Eb5/4 C5/4", "Ab4/2 C5/2 Eb5/2 C5/2 Ab4/4 r/4",
       "Bb4/2 D5/2 F5/2 D5/2 Bb4/2 F4/2 r/4", "B4/2 D5/2 G5/4 F5/2 D5/2 r/4"]
K_V2 = ["C3/1 C3/1 Eb3/2 G3/2 C3/2 Eb3/3 D3/1 C3/4", "Ab2/1 Ab2/1 C3/2 Eb3/2 Ab3/2 G3/3 F3/1 Eb3/4",
        "Bb2/1 Bb2/1 D3/2 F3/2 Bb3/2 Ab3/3 G3/1 F3/4", "G2/1 G2/1 B2/2 D3/2 G3/2 F3/2 D3/2 B2/4"]
B_V2 = ["Eb5/1 Eb5/1 G5/2 C5/2 Eb5/2 G5/3 F5/1 Eb5/4", "C5/1 C5/1 Eb5/2 Ab4/2 C5/2 Eb5/3 D5/1 C5/4",
        "D5/1 D5/1 F5/2 Bb4/2 D5/2 F5/3 Eb5/1 D5/4", "B4/1 D5/1 G5/2 F5/2 D5/2 B4/2 G4/2 r/4"]
K_P = ["F2/1 F2/1 Ab2/1 Ab2/1 C3/2 Ab2/2 F2/1 F2/1 Ab2/1 Ab2/1 C3/2 r/2", "G2/1 G2/1 B2/2 G2/1 G2/1 D3/2 G2/1 G2/1 B2/2 D3/4"]
B_P = ["Ab4/1 Ab4/1 C5/1 C5/1 F5/2 C5/2 Ab4/1 Ab4/1 C5/1 C5/1 F5/2 r/2", "B4/1 B4/1 D5/2 B4/1 B4/1 G5/2 B4/1 B4/1 D5/2 G5/4"]
K_R = ["Eb3/3 Eb3/1 C3/2 Eb3/2 Ab3/4 G3/4", "F3/3 F3/1 D3/2 F3/2 Bb3/4 Ab3/4",
       "G3/3 F3/1 D3/2 Bb2/2 D3/2 G2/2 r/4", "C3/2 D3/2 Eb3/2 G3/2 C3/4 r/4"]
B_R = ["C5/3 C5/1 Eb5/2 C5/2 G5/4 Eb5/4", "D5/3 D5/1 F5/2 D5/2 F5/4 D5/4",
       "D5/3 Bb4/1 G4/2 Bb4/2 D5/2 G5/2 r/4", "Eb5/2 D5/2 C5/2 G4/2 C5/4 r/4"]
# "sirene": meio-tempo, frases curtas cortadas (a tela pisca vermelho e azul)
K_S = ["C3/4 r/2 C3/2 Eb3/4 G2/4", "Ab2/4 r/2 Ab2/2 C3/4 Eb3/4"]
B_S = ["G4/4 r/2 G4/2 C5/4 Eb5/4", "B4/4 r/2 G4/2 D5/4 G5/4"]
def densa(notas):
    """versão mais rápida: nota longa vira 16ª + resto; colcheia no tempo vira duas 16ª"""
    out = []
    for st, ln, m in notas:
        if ln >= 3: out += [(st, 1, m), (st + 1, ln - 1, m)]
        elif ln == 2 and st % 4 == 0: out += [(st, 1, m), (st + 1, 1, m)]
        else: out.append((st, ln, m))
    return out
def marcha(notas):
    """caixa de marcha: colcheia vira pontuada+16ª (o "tá-ra" da marcha)"""
    out = []
    for st, ln, m in notas:
        if ln == 4 and st % 4 == 0: out += [(st, 3, m), (st + 3, 1, m)]
        else: out.append((st, ln, m))
    return out

VOZ = {}
def poe(b, quem, txt, dens=False, mar=False):
    n = compasso(txt); n = marcha(n) if mar else n; VOZ[b] = (quem, densa(n) if dens else n)
for i in range(4): poe(4 + i // 2 * 4 + i % 2, 'K', K_V[i], dens=i >= 1); poe(6 + i // 2 * 4 + i % 2, 'B', B_V[i], dens=i >= 1)     # 4,5 K | 6,7 B | 8,9 K | 10,11 B
poe(12, 'K', K_P[0]); poe(13, 'B', B_P[0]); poe(14, 'K', K_P[1]); poe(15, 'B', B_P[1])
for i in range(4): poe(16 + i, 'K', K_R[i], mar=True, dens=i % 2 == 1); poe(20 + i, 'B', B_R[i], mar=True, dens=i % 2 == 1)
for i in range(4): poe(24 + i // 2 * 4 + i % 2, 'K', K_V2[i], dens=True); poe(26 + i // 2 * 4 + i % 2, 'B', B_V2[i], dens=True)
for i in range(4): poe(34 + i, 'K', K_R[i], dens=True); poe(38 + i, 'B', B_R[i], dens=True)
poe(42, 'K', K_S[0]); poe(43, 'B', B_S[0]); poe(44, 'K', K_S[1]); poe(45, 'B', B_S[1])
for k in (46, 50, 54):
    for i in range(2): poe(k + i, 'K', (K_R if k != 50 else K_V2)[(k - 46 + i) % 4], dens=True)
    for i in range(2): poe(k + 2 + i, 'B', (B_R if k != 50 else B_V2)[(k - 44 + i) % 4], dens=True)
for i in range(8): poe(58 + i, 'K' if i % 2 == 0 else 'B', (K_R if i % 2 == 0 else B_R)[i % 4], dens=True)
NOTAS = []
for b in sorted(VOZ):
    q, ns = VOZ[b]
    for st, ln, m in ns: NOTAS.append(dict(quem=q, bar=b, step=b * 16 + st, len=ln, midi=m))
ESCALA = {0, 2, 3, 5, 7, 8, 10, 11}  # dó menor (natural + a sensível Si do acorde de G)
def afina(n):
    ac = [m % 12 for m in ACORDE[acorde(n['bar'])]]; ok = ESCALA | set(ac); pc = n['midi'] % 12
    perto = min(min((pc - c) % 12, (c - pc) % 12) for c in ac)
    if pc in ok and not (n['len'] >= 3 and perto == 1): return
    n['midi'] = [n['midi'] + d for d in (0, -1, 1, -2, 2, -3, 3) if (n['midi'] + d) % 12 in ac][0]
for n in NOTAS: afina(n)
# APITO: a 1ª nota do BF nos compassos fortes (refrões, drop e final) e a nota longa que fecha frase no drop
APITOS = set()
for b in sorted(VOZ):
    q, ns = VOZ[b]; s = secao(b)
    if q != 'B' or s not in ('refrao', 'refrao2', 'drop', 'final'): continue
    if (b - ini(s)) % 2 == 0: APITOS.add(b * 16 + ns[0][0])
    if s in ('drop', 'final'):
        lg = [st for st, ln, m in ns if ln >= 3]
        if lg: APITOS.add(b * 16 + lg[-1])
for n in NOTAS: n['apito'] = n['quem'] == 'B' and n['step'] in APITOS
# ---------------- síntese (instrumental) ----------------
L = np.zeros(N); R = np.zeros(N); DUCK = np.ones(N)
def t0(step): return int(step * STEP * SR)
def env(n, a=0.005, d=0.1, s=0.6, r=0.05):
    a_n, d_n, r_n = max(1, int(a * SR)), max(1, int(d * SR)), max(1, int(r * SR)); sus = max(n - a_n - d_n - r_n, 0)
    e = np.r_[np.linspace(0, 1, a_n), np.linspace(1, s, d_n), np.full(sus, s), np.linspace(s, 0, r_n)]
    return e[:n] if len(e) >= n else np.r_[e, np.zeros(n - len(e))]
def add(sig, at, pan=0.0, g=1.0, duck=0.0):
    i = max(0, at); sig = sig[:max(0, N - i)]; n = len(sig)
    gl, gr = g * np.sqrt(0.5 * (1 - pan)), g * np.sqrt(0.5 * (1 + pan))
    d = 1 - duck * (1 - DUCK[i:i + n]) if duck else 1
    L[i:i + n] += sig * gl * d; R[i:i + n] += sig * gr * d
def lp(x, fc, o=2): b, a = ss.butter(o, min(fc, SR * 0.45) / (SR / 2)); return ss.lfilter(b, a, x)
def hp(x, fc, o=2): b, a = ss.butter(o, fc / (SR / 2), 'high'); return ss.lfilter(b, a, x)
def bp(x, lo, hi): b, a = ss.butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return ss.lfilter(b, a, x)
noise = lambda n: rng.standard_normal(n)
def pulso(f, n, duty=0.25):  # onda de pulso de videogame (com banda limitada)
    t = np.arange(n) / SR; ph = 2 * np.pi * f * t; K = max(1, min(40, int(16000 / max(f, 1))))
    return sum((2 / (k * np.pi)) * np.sin(k * np.pi * duty) * np.cos(k * ph) for k in range(1, K + 1))
def triang(f, n):
    t = np.arange(n) / SR; ph = 2 * np.pi * f * t; K = max(1, min(25, int(16000 / f)))
    return sum(((-1) ** ((k - 1) // 2)) * np.sin(k * ph) / k ** 2 for k in range(1, K + 1, 2)) * 0.8

# bateria de funk carioca (tamborzão) com cara de 8-bit
def kick(at, g=1.0):
    n = int(0.45 * SR); t = np.arange(n) / SR; f = 44 + 120 * np.exp(-t * 30); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.tanh(1.8 * (np.sin(ph) * np.exp(-t * 6.5) + 0.35 * noise(n) * np.exp(-t * 320))); add(x, at, 0, 0.6 * g)
    dn = min(int(0.28 * SR), N - at); DUCK[at:at + dn] = np.minimum(DUCK[at:at + dn], 1 - 0.8 * np.exp(-np.arange(dn) / SR * 12))
def clap(at, g=1.0):
    n = int(0.22 * SR); t = np.arange(n) / SR; e = np.zeros(n)
    for k, d in enumerate([0, 0.010, 0.021]): i = int(d * SR); e[i:] += np.exp(-t[:n - i] * (95 if k < 2 else 19))
    add(bp(noise(n), 900, 6000) * e * 0.7, at, -0.05, 0.55 * g)
def tambor(at, g=1.0, f=180):  # o "pá" do tamborzão
    n = int(0.16 * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 0.6 * np.exp(-t * 40))) / SR
    add(np.tanh(2 * (np.sin(ph) * np.exp(-t * 22) + 0.5 * bp(noise(n), 800, 4000) * np.exp(-t * 45))), at, 0.12, 0.3 * g)
def chiphat(at, g=1.0, aberto=False):  # ruído de NES (LFSR curto)
    n = int((0.12 if aberto else 0.03) * SR); t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * 9000 * t + 40 * noise(n).cumsum() / SR)) * 0.5 + hp(noise(n), 8000) * 0.6
    add(x * np.exp(-t * (24 if aberto else 110)), at, 0.3, 0.22 * g)
def crash(at, g=1.0):
    n = int(1.8 * SR); t = np.arange(n) / SR
    for p in (-0.3, 0.3): add(hp(noise(n), 4000) * np.exp(-t * 2.4), at, p, 0.2 * g)
def baixo(at, m, n, g=1.0, glide=0):  # 808 de funk com deslize
    t = np.arange(n) / SR; f = hz(m) * 2 ** (glide / 12 * np.clip(1 - t / 0.08, 0, 1)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.tanh(2.2 * np.sin(ph)) * 0.7 + 0.35 * triang(hz(m) * 2, n)
    add(hp(lp(x, 1800), 38) * env(n, 0.003, 0.12, 0.8, 0.04), at, 0, 0.3 * g, duck=0.45)
def chip(at, m, n, g=1.0, duty=0.25, pan=0.2, vib=True):  # lead 8-bit
    t = np.arange(n) / SR; f = hz(m) * (2 ** (0.25 / 12 * np.sin(2 * np.pi * 6 * t) * np.clip((t - 0.15) / 0.1, 0, 1)) if vib else 1)
    ph = np.cumsum(f) / SR; x = np.where((ph % 1) < duty, 1.0, -1.0) - (2 * duty - 1)
    add(lp(x, 6000, 1) * env(n, 0.002, 0.06, 0.7, 0.03), at, pan, 0.06 * g)
def arpejo(at, m, n, g=1.0, pan=-0.45):
    t = np.arange(n) / SR; add(lp(pulso(hz(m), n, 0.125), 5000) * np.exp(-t * 16), at, pan, 0.07 * g)
def stab(at, notas, n, g=1.0, fc=3200):
    x = sum(pulso(hz(m) * (1 + d), n, 0.5) for m in notas for d in (-0.004, 0.005))
    x = lp(x, fc) * env(n, 0.003, 0.08, 0.3, 0.04); add(x, at, -0.3, 0.05 * g, duck=0.6); add(x, at + 260, 0.3, 0.05 * g, duck=0.6)
def pad(at, notas, n, g=1.0):
    x = sum(triang(hz(m) * (1 + d), n) for m in notas for d in (-0.006, 0.006)); add(lp(x, 2200) * env(n, 0.2, 0.3, 0.8, 0.3), at, 0, 0.05 * g, duck=0.7)
def plim(at, g=1.0, alto=0):  # notificação de mensagem no chat
    for m, d in [(88 + alto, 0), (95 + alto, 0.07)]:
        n = int(0.35 * SR); t = np.arange(n) / SR; add(np.sin(2 * np.pi * hz(m) * t) * np.exp(-t * 11) * 0.8, at + int(d * SR), 0.35, 0.16 * g)
def moeda(at, g=1.0):  # Super Chat (som de moeda de jogo)
    for m, d, ln in [(83, 0, 0.07), (88, 0.07, 0.35)]:
        n = int(ln * SR); add(lp(pulso(hz(m), n, 0.5), 7000) * np.exp(-np.arange(n) / SR * 8), at + int(d * SR), 0.0, 0.07 * g)
def sirene(at, dur, g=1.0):  # sirene de jogo (subindo e descendo em degraus)
    n = int(dur * SR); t = np.arange(n) / SR; f = 600 * 2 ** (np.floor((0.5 + 0.5 * np.sin(2 * np.pi * 1.2 * t)) * 8) / 12)
    ph = np.cumsum(f) / SR; x = np.where((ph % 1) < 0.5, 1.0, -1.0); add(lp(x, 3000) * env(n, 0.2, 0.1, 1, 0.4), at, 0, 0.03 * g)
def riser(at, dur, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = 200 * 2 ** (4 * t / dur); ph = np.cumsum(f) / SR
    x = np.where((ph % 1) < 0.5, 1.0, -1.0) * 0.5 + hp(noise(n), 3000) * (t / dur); add(lp(x, 6000) * (t / dur) ** 1.5, at, 0, 0.12 * g)
def descida(at, dur, g=1.0):  # "game over" ao contrário: fim de frase
    n = int(dur * SR); t = np.arange(n) / SR; f = 900 * 2 ** (-3 * t / dur); ph = np.cumsum(f) / SR
    add(np.where((ph % 1) < 0.25, 1.0, -1.0) * np.exp(-t * 2) * 0.5, at, 0.2, 0.08 * g)


# ---------------- instrumentos novos: banda marcial + rua ----------------
def caixa(at, g=1.0, flam=False):  # caixa de marcha: estalo + esteira
    n = int(0.16 * SR); t = np.arange(n) / SR
    corpo = np.sin(2 * np.pi * np.cumsum(210 * (1 + 0.3 * np.exp(-t * 60))) / SR) * np.exp(-t * 38)
    est = bp(noise(n), 1800, 9000) * np.exp(-t * 26)
    x = np.tanh(1.6 * (0.6 * corpo + est))
    if flam: add(x * 0.45, at - int(0.018 * SR), -0.15, 0.35 * g)
    add(x, at, -0.1, 0.35 * g)
def rufo(at, dur, g0=0.2, g1=1.0):  # rufo (rulo) da caixa: 32ªs em crescendo
    k = int(dur / (STEP / 2))
    for i in range(k): caixa(at + int(i * STEP / 2 * SR), g0 + (g1 - g0) * i / max(1, k - 1))
def bumbo(at, g=1.0):  # bumbo de banda (grave e redondo)
    n = int(0.6 * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(52 + 40 * np.exp(-t * 18)) / SR
    add(np.sin(ph) * np.exp(-t * 5) + 0.1 * lp(noise(n), 300) * np.exp(-t * 30), at, 0, 0.42 * g)
def serra(f, n):  # dente de serra com banda limitada
    t = np.arange(n) / SR; ph = 2 * np.pi * f * t; K = max(1, min(30, int(14000 / f)))
    return sum(np.sin(k * ph) / k for k in range(1, K + 1)) * 0.6
def metal(at, notas, n, g=1.0, abre=0.06):  # naipe de metais (trompete/trombone sintetizado): filtro abrindo no ataque
    x = sum(serra(hz(m) * (1 + d), n) for m in notas for d in (-0.003, 0.004))
    t = np.arange(n) / SR; fc = 900 + 3800 * np.clip(t / abre, 0, 1) * np.exp(-t * 2.2) + 600
    y = np.zeros(n); blk = 512
    for i in range(0, n, blk): y[i:i + blk] = lp(x[max(0, i - 2048):i + blk], fc[i])[-len(x[i:i + blk]):]
    add(y * env(n, 0.012, 0.1, 0.75, 0.06), at, 0.15, 0.05 * g, duck=0.5)
def lira(at, m, n=None, g=1.0):  # lira/glockenspiel de banda marcial
    n = n or int(0.7 * SR); t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * hz(m) * r * t) * np.exp(-t * dcy) for r, a, dcy in [(1, 1, 5), (2.76, 0.35, 11), (5.4, 0.15, 20)])
    add(x, at, -0.35, 0.05 * g)
def apito(at, dur=0.22, g=1.0):  # apito de bombeiro (com a bolinha vibrando: trinado rápido)
    n = int(dur * SR); t = np.arange(n) / SR
    f = 2900 + 160 * np.sign(np.sin(2 * np.pi * 27 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.75 + 0.25 * np.sin(2 * np.pi * 27 * t)) + 0.25 * bp(noise(n), 2200, 6000)
    add(x * env(n, 0.006, 0.03, 0.85, 0.03), at, 0.25, 0.1 * g)
def sirene_bomb(at, dur, g=1.0, yelp=False):  # sirene de caminhão de bombeiro (wail lento ou yelp rápido)
    n = int(dur * SR); t = np.arange(n) / SR
    per = 0.32 if yelp else 2.2; ph = (t % per) / per
    f = 650 + 650 * (np.sin(np.pi * ph) ** (0.6 if yelp else 1.4))
    x = np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f) / SR)); add(lp(x, 4000) * env(n, 0.3, 0.1, 1, 0.5), at, -0.2, 0.035 * g)
def buzina(at, dur=0.35, g=1.0, pan=0.5):  # buzina de carro no engarrafamento
    n = int(dur * SR); x = sum(np.sign(np.sin(2 * np.pi * f * np.arange(n) / SR)) for f in (415, 520))
    add(bp(x, 300, 2500) * env(n, 0.01, 0.05, 0.9, 0.05), at, pan, 0.05 * g)
def cinto_clique(at, g=1.0):  # "clec" do cinto
    for d, f in ((0, 3200), (0.06, 2400)):
        n = int(0.05 * SR); t = np.arange(n) / SR; add(bp(noise(n), f * 0.7, f * 1.4) * np.exp(-t * 120), at + int(d * SR), 0.1, 0.5 * g)

SIRENES = []  # trechos (ms) em que a sirene toca: no jogo a tela pisca vermelho e azul
def marca_sirene(b0, b1): SIRENES.append([round(b0 * BAR * 1000), round(b1 * BAR * 1000)])
for b in range(NBARS):
    s = secao(b); ac = ACORDE[acorde(b)]; raiz = ac[0] - 12 if ac[0] >= 46 else ac[0]
    B0 = t0(b * 16); st = lambda k: t0(b * 16 + k)
    cheio = s in ('refrao', 'refrao2', 'drop', 'final')
    if s == 'intro':  # Av. Brasil parada: buzina, sirene longe, a caixa entrando
        if b == 0: sirene_bomb(B0, BAR * 2, 0.6); buzina(st(3), 0.5, 0.8); buzina(st(9), 0.25, 0.7, -0.4); buzina(st(10), 0.25, 0.7, -0.4)
        if b == 1: rufo(B0, BAR, 0.08, 0.35)
        if b >= 2:
            for k in (0, 8): bumbo(st(k), 0.8)
            for k in (4, 12): caixa(st(k), 0.9, flam=True)
            for k in (2, 6, 10, 14): caixa(st(k), 0.35)
            for k in range(0, 16, 2): lira(st(k), [ac[0] + 36, ac[1] + 36, ac[2] + 36, ac[1] + 36][k // 2 % 4], g=0.7)
            metal(B0, [m + 12 for m in ac], int(BAR * SR * 0.95), 0.8 + 0.3 * (b - 2), abre=0.4)
        if b == 3: apito(st(12), 0.15); apito(st(14), 0.3); riser(B0, BAR, 0.8)
        continue
    if s == 'fim':
        if b == 66:
            bumbo(B0, 1.3); kick(B0, 1.1); crash(B0, 1.2); metal(B0, [m + 12 for m in ac] + [ac[0] + 24], int(BAR * SR * 0.5), 1.5, abre=0.03)
            baixo(B0, raiz, int(BAR * SR * 0.5)); buzina(st(12), 0.3, 0.8)
        continue
    if s == 'cinto':  # a parada: "Todo mundo de cinto." e o clec do cinto
        if b == 32:
            bumbo(B0, 1.3); crash(B0); metal(B0, [m + 12 for m in ac], int(STEP * 2 * SR), 1.4, abre=0.02)
            cinto_clique(st(12)); cinto_clique(st(13), 0.8); cinto_clique(st(14), 0.9)
        else:
            rufo(B0, BAR * 0.75, 0.15, 1.0); apito(st(12), 0.15); apito(st(14), 0.3); riser(B0, BAR, 1.2)
            metal(st(12), [m + 12 for m in ac], int(STEP * 4 * SR), 1.2, abre=0.3)
        continue
    if s == 'sirene':  # meio-tempo com a sirene em yelp
        kick(st(0), 1.1); bumbo(st(0)); clap(st(8)); caixa(st(8), 1, flam=True); tambor(st(14), 0.7)
        for k in range(0, 16, 2): caixa(st(k), 0.3)
        sirene_bomb(B0, BAR, 1.2, yelp=True)
        baixo(st(0), raiz, int(BAR * SR * 0.5), 1, glide=5); metal(B0, [m + 12 for m in ac], int(BAR * SR * 0.9), 0.9, abre=0.5)
        if b == 42: marca_sirene(42, 46)
        if b == 45: riser(B0, BAR, 1.3)
        continue
    # funk (tamborzão) + banda: bumbo no 1 e no 3, caixa de marcha nas 16ªs com acento
    for k in (0, 3, 8, 11): kick(st(k), 1 if k in (0, 8) else 0.85)
    for k in (0, 8): bumbo(st(k), 0.7 if cheio else 0.5)
    for k in (4, 12): clap(st(k), 0.8 if cheio else 0.5); caixa(st(k), 1.0, flam=True)
    for k in (6, 14) + ((7, 15) if cheio else ()): tambor(st(k), 1 if k in (6, 14) else 0.6)
    for k in range(16):
        if k not in (4, 12): caixa(st(k), (0.5 if k % 4 == 2 else 0.22) * (1.2 if cheio else 0.9))
    if b == ini(s) or (cheio and (b - ini(s)) % 4 == 0): crash(B0, 0.9 if cheio else 0.6)
    if s == 'prep':
        rufo(st(8) if b < 15 else B0, BAR * (0.5 if b < 15 else 1), 0.2, 0.9)
        metal(B0, [m + 12 for m in ac], int(BAR * SR), 1.0, abre=0.8)
        if b == 15: riser(B0, BAR); apito(st(14), 0.25)
    # baixo 808 (o pé do funk)
    pat = [(0, 3, 0, 0), (3, 3, 0, 0), (6, 2, 12, 0), (8, 3, 0, 5), (11, 3, 0, 0), (14, 2, 7, 0)]
    for k, ln, iv, gl in pat: baixo(st(k), raiz + iv, int((ln * STEP - 0.012) * SR), 1, glide=gl if cheio else 0)
    # metais: "tá-ra" de marcha no 1 e no "e" do 2
    for k, ln in ((0, 3), (3, 1), (10, 2)): metal(st(k), [m + 12 for m in ac], int(STEP * ln * SR * 0.9), 1.0 if cheio else 0.65)
    pad(B0, [m + 12 for m in ac], int(BAR * SR), 0.7 if cheio else 0.5)
    arp = [ac[0] + 36, ac[1] + 36, ac[2] + 36, ac[1] + 36]
    if s in ('verso2', 'drop', 'final', 'refrao2'):
        for k in range(0, 16, 2): lira(st(k), arp[k // 2 % 4], g=0.8)
    if s == 'drop' and b in (46, 54): sirene_bomb(B0, BAR * 2, 1.0); marca_sirene(b, b + 2)
    if s == 'verso' and b in (5, 9): buzina(st(14), 0.25, 0.6, 0.6)
    # os metais tocam o gancho do refrão junto com quem canta (o Baltazar uma oitava acima, o BF uma abaixo)
    if cheio and b in VOZ:
        q, ns = VOZ[b]
        for stp, ln, m in ns: metal(st(stp), [m + (12 if q == 'K' else -12)], int(STEP * ln * SR * 0.85), 0.75, abre=0.03)
    # apito de bombeiro em cima das notas de apito do BF
    if b in VOZ:
        for stp, ln, m in VOZ[b][1]:
            if b * 16 + stp in APITOS: apito(st(stp), min(0.3, ln * STEP * 0.9))
inst = np.stack([L, R], 1)
def reverb(x, seg=1.2, mix=0.1):
    n = int(seg * SR); t = np.arange(n) / SR; ir = np.stack([lp(noise(n), 6000) * np.exp(-t * 4.5), lp(noise(n), 6000) * np.exp(-t * 4.5)], 1)
    wet = np.stack([ss.fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in range(2)], 1); wet /= np.abs(wet).max() + 1e-9
    return x + mix * wet * np.abs(x).max()
inst = reverb(inst, 1.0, 0.08); inst = hp(inst.T, 30).T
inst = inst + 0.6 * hp(inst.T, 5000).T
inst = np.tanh(inst / np.abs(inst).max() * 1.7); inst = inst / np.abs(inst).max() * 0.92


# ---------------- vozes ----------------
FONTES = os.path.join(AQ, 'chromatic', 'fontes')
BZ = {i: Fala(*sf.read(os.path.join(FONTES, f'baltazar_fala{i:02d}.wav')), nome=f'fala{i:02d}') for i in range(1, 10)}
PAL = json.load(open(os.path.join(FONTES, 'baltazar_origem.json')))
CURTA = [3, 6, 8, 9, 7]   # cinto, Calma, Todo mundo, cidadão, QUARENTA
MEDIA = [6, 7, 9, 2, 1]   # Calma, QUARENTA, cidadão, relatório, O protocolo
LONGA = [1, 2, 4, 5, 7]   # O protocolo, relatório, Ninguém, CORRE!, QUARENTA
def palavra(nt, i):
    grupo = LONGA if nt['len'] >= 4 else MEDIA if nt['len'] >= 3 else CURTA
    perto = sorted(grupo, key=lambda k: abs(BZ[k].midi - nt['midi']))[:3]   # mexe pouco no tom
    return perto[i % len(perto)]
# BF "feliz": tom travado na nota (estável), formantes +4% (sorriso), vibrato leve depois de 0,3 s
BFGB = os.path.join(AQ, 'build', 'bf_gb'); _bfini = json.load(open(os.path.join(BFGB, 'inicio.json'))); _bf = {}
def bf_feliz(m):
    if m in _bf: return _bf[m]
    x = sf.read(os.path.join(BFGB, f'bf_gb_{m}.wav'))[0].astype(np.float64)
    x = x[int(_bfini[str(m)] * SR):][:int(2.6 * SR)]; x = np.ascontiguousarray(x)
    f0, t = pw.harvest(x, SR, f0_floor=hz(m) / 1.5, f0_ceil=hz(m) * 1.5, frame_period=5.0); f0 = pw.stonemask(x, f0, t, SR)
    sp = pw.cheaptrick(x, f0, t, SR); ap = pw.d4c(x, f0, t, SR, threshold=0.0)
    fr = np.arange(sp.shape[1]); sp = np.stack([np.interp(fr / 1.04, fr, s) for s in sp])   # envelope esticado 4% pra cima = som de sorriso
    vib = 2 ** (0.15 / 12 * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - 0.3) / 0.15, 0, 1))
    f0n = np.where(f0 > 0, hz(m) * vib, 0.0)
    y = pw.synthesize(np.ascontiguousarray(f0n), sp, ap, SR, 5.0); _bf[m] = y; return y
def bf_canta(m, dur):
    x = bf_feliz(m); n = int(dur * SR); y = x[:n].copy() if len(x) >= n else np.r_[x, np.zeros(n - len(x))]
    a = int(0.004 * SR); y[:a] *= np.linspace(0, 1, a); r = min(n, int(0.03 * SR)); y[-r:] *= np.linspace(1, 0, r) ** 1.5
    return y
# voz do BF: natural e estável (tools/voz_bf.py); slides/bends só nos refrões e no final, no máximo um por compasso
import voz_bf; voz_bf.marca_bends(NOTAS, 'B', lambda b: secao(b) in ('refrao', 'refrao2', 'drop', 'final'))
VP = np.zeros(N); VO = np.zeros(N)
for i, nt in enumerate(NOTAS):
    q = nt['quem']; nt['t'] = round(nt['step'] * STEP * 1000, 3); nt['dur'] = round(nt['len'] * STEP * 1000, 3)
    if q == 'B':
        curta = nt['len'] <= 2 and not nt.get('bend')
        dur = nt['len'] * STEP * (0.8 if curta else 0.97)   # staccato só nas curtas sem bend
        y = voz_bf.canta(nt['midi'], dur, nt.get('bend'), nt.get('prox')); a = t0(nt['step']) - int(0.010 * SR)
    else:
        k = palavra(nt, i); F = BZ[k]; nt['sil'] = PAL[f'fala{k:02d}']['palavra']
        dur = nt['len'] * STEP * (0.92 if nt['len'] == 1 else 0.96)
        y = F.canta(nt['midi'], dur + F.lead, k=0.06)
        # confere no som pronto onde caiu a parte forte e acerta (no máximo 30 ms), como no cover do Kaíque
        pre = F.lead
        if len(y) > (pre + 0.08) * SR:
            w = y[:int((pre + 0.15) * SR)]; e = np.sqrt(np.convolve(w ** 2, np.ones(88) / 88, 'same'))
            pre += float(np.clip(np.argmax(e > 0.5 * e.max()) / SR - pre, -0.03, 0.03))
        a = t0(nt['step']) - int(pre * SR)
    y = y / (np.sqrt(np.mean(y[:int(min(len(y), 0.15 * SR))] ** 2)) + 1e-6) * 0.16
    dst = VP if q == 'B' else VO; a = max(a, 0); y = y[:N - a]; dst[a:a + len(y)] += y
# falas inteiras do Baltazar (tom natural, do jeito que foram ditas) nas pausas da música
def le_mp3(f):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(RAIZ, f), '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'],
                                        capture_output=True, check=True).stdout, np.float32).astype(np.float64)
FALAS = [('Ninguem. Faz. Barulho.', 'ep02/vozes_v4/b02.mp3', 1.80, 5.40, 1 * 16 + 0),
         ('Todo mundo de cinto.', 'ep02/vozes_v4/b08.mp3', 0.84, 2.36, 32 * 16 + 2),
         ('Isso vai pro relatorio.', 'ep02/vozes_v4/b04.mp3', 0.88, 2.50, 66 * 16 + 6)]
FALAS_T = []
for txt, f, a_, b_, stp in FALAS:
    y = le_mp3(f)[int(a_ * SR):int(b_ * SR)]; fd = int(0.01 * SR); y[:fd] *= np.linspace(0, 1, fd); y[-fd * 3:] *= np.linspace(1, 0, fd * 3)
    y = y / (np.sqrt(np.mean(y ** 2)) + 1e-6) * 0.14; a = t0(stp); VO[a:a + len(y)] += y[:N - a]
    FALAS_T.append(dict(texto=txt, t=round(stp * STEP * 1000), dur=round(len(y) / SR * 1000)))
def voz_final(v, pan):
    v = hp(v, 60); v = np.tanh(v * 1.4) / 1.4; s2 = np.stack([v * (1 - pan * 0.3), v * (1 + pan * 0.3)], 1); s2 = reverb(s2, 0.9, 0.13)
    return s2 / (np.abs(s2).max() + 1e-9) * 0.85
vp = voz_final(VP, 0.1); vo = voz_final(VO, -0.1)
fimN = int((66 * BAR + 3.0) * SR)
for nome, x in [('Inst', inst), ('Voices-Player', vp), ('Voices-Opponent', vo)]:
    x = x[:fimN].copy(); f = int(0.05 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None]; sf.write(f'{OUT}/{nome}.wav', x.astype(np.float32), SR)
mix = inst[:fimN] * 0.8 + vp[:fimN] * 0.55 + vo[:fimN] * 0.62; sf.write(f'{OUT}/mix_previa.wav', (mix / np.abs(mix).max() * 0.95).astype(np.float32), SR)
json.dump(dict(bpm=BPM, step_ms=STEP * 1000, compassos=NBARS, secoes=SECOES, notas=NOTAS, sirenes=SIRENES, falas=FALAS_T,
               cantor={str(b): VOZ[b][0] for b in VOZ}), open(f'{OUT}/notas.json', 'w'), ensure_ascii=False)
dur_s = fimN / SR; nb = sum(1 for n in NOTAS if n['quem'] == 'B')
print('ok', len(NOTAS), 'notas', round(dur_s, 1), 's | %.2f notas/s no total | BF' % (len(NOTAS) / dur_s), nb, '| apitos', len(APITOS))
