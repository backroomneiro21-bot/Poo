# "Ao Vivo" — Kaíque vs Boyfriend (música 2 da expansão "Pela Dutra")
# Chiptune + funk carioca, 140 BPM, mi menor. O Kaíque faz live da varanda; o chat explode.
# Renderiza build/musica_aovivo/: Inst.wav, Voices-Player.wav (BF), Voices-Opponent.wav (Kaíque) e notas.json
#  - Kaíque: chromatic de FALA (palavras dele da série: "Chat!", "Calma!", "Não", "Um milhão", "Ô do açaí!", "junto!")
#    cada nota = uma palavra inteira afinada na nota, começando `lead` antes pra parte forte cair na batida
#  - BF: Better BF Chromatic (MelodyTheFelony / Just Thigo) cantada "feliz": tom exato e estável, formantes +4%
#    (som de sorriso), notas curtas quicadas (staccato) e vibrato leve só nas notas longas
import sys, os, json, numpy as np, soundfile as sf, pyworld as pw
from scipy import signal as ss
sys.path.insert(0, os.path.dirname(__file__)); from chromatic import Fala, hz

SR = 44100; BPM = 140; STEP = 60 / BPM / 4; BAR = STEP * 16
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(AQ, 'build', 'musica_aovivo'); os.makedirs(OUT, exist_ok=True)
NBARS = 66; N = int((NBARS * BAR + 3) * SR)
rng = np.random.default_rng(140)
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
SECOES = [('intro', 0, 4), ('verso', 4, 12), ('prep', 12, 16), ('refrao', 16, 24), ('verso2', 24, 32), ('refrao2', 32, 40),
          ('spam', 40, 44), ('drop', 44, 56), ('final', 56, 64), ('fim', 64, 66)]
def secao(b): return next(n for n, a, z in SECOES if a <= b < z)
def ini(s): return next(a for n, a, z in SECOES if n == s)
ACORDE = {'Em': [52, 55, 59], 'C': [48, 52, 55], 'D': [50, 54, 57], 'B': [47, 51, 54], 'Am': [45, 48, 52], 'Bm': [47, 50, 54], 'G': [43, 47, 50]}
VERSO = ['Em', 'C', 'D', 'B']; REFRAO = ['C', 'D', 'Bm', 'Em']; PREP = ['Am', 'B', 'Am', 'B']
def acorde(b):
    s = secao(b)
    if s in ('verso', 'verso2', 'intro'): return VERSO[(b - ini(s)) % 4]
    if s == 'prep': return PREP[b - 12]
    if s in ('refrao', 'refrao2', 'drop', 'final'): return REFRAO[(b - ini(s)) % 4]
    if s == 'spam': return ['Em', 'C', 'Em', 'B'][b - 40]
    return 'Em'

# ---------------- melodias (16 semicolcheias por compasso, altura já na voz de quem canta) ----------------
K_V = ["E4/3 E4/3 G4/2 E4/2 D4/2 B3/4", "C4/3 C4/3 E4/2 G4/2 E4/2 C4/2 r/2",
       "D4/2 D4/1 D4/1 F#4/2 A4/2 F#4/2 D4/2 r/4", "B3/2 D#4/2 F#4/2 B4/4 A4/2 F#4/2 r/2"]
B_V = ["G4/3 G4/3 B4/2 G4/2 F#4/2 E4/4", "E4/3 E4/3 G4/2 C5/2 G4/2 E4/2 r/2",
       "F#4/2 F#4/1 F#4/1 A4/2 D5/2 A4/2 F#4/2 r/4", "D#4/2 F#4/2 B4/2 D#5/4 B4/2 F#4/2 r/2"]
K_V2 = ["E4/1 E4/1 G4/1 E4/1 B4/2 A4/2 G4/2 E4/2 D4/2 r/2", "C4/1 C4/1 E4/1 G4/1 C5/2 B4/2 G4/2 E4/2 r/4",
        "D4/1 D4/1 F#4/1 A4/1 D5/2 C5/2 A4/2 F#4/2 r/4", "B3/1 D#4/1 F#4/1 B4/1 A4/2 F#4/2 D#4/2 B3/2 r/4"]
B_V2 = ["G4/1 G4/1 B4/1 G4/1 E5/2 D5/2 B4/2 G4/2 F#4/2 r/2", "E4/1 E4/1 G4/1 C5/1 E5/2 D5/2 C5/2 G4/2 r/4",
        "F#4/1 F#4/1 A4/1 D5/1 F#5/2 E5/2 D5/2 A4/2 r/4", "D#4/1 F#4/1 B4/1 D#5/1 F#5/2 D#5/2 B4/2 F#4/2 r/4"]
K_P = ["A3/1 A3/1 C4/1 C4/1 E4/2 C4/2 A3/1 A3/1 C4/1 C4/1 E4/2 r/2", "B3/1 B3/1 D#4/2 B3/1 B3/1 F#4/2 B3/1 B3/1 D#4/2 F#4/4"]
B_P = ["C4/1 C4/1 E4/1 E4/1 A4/2 E4/2 C4/1 C4/1 E4/1 E4/1 A4/2 r/2", "D#4/1 D#4/1 F#4/2 D#4/1 D#4/1 B4/2 D#4/1 D#4/1 F#4/2 B4/4"]
K_R = ["E4/2 E4/2 G4/2 E4/1 E4/1 C4/4 G4/4", "F#4/2 F#4/2 A4/2 F#4/1 F#4/1 D4/4 A4/4",
       "B4/3 A4/3 F#4/2 D4/2 F#4/2 B3/4", "G4/2 F#4/2 E4/2 B3/2 E4/4 r/4"]
B_R = ["G4/2 G4/2 C5/2 G4/1 G4/1 E4/4 C5/4", "A4/2 A4/2 D5/2 A4/1 A4/1 F#4/4 D5/4",
       "D5/3 B4/3 F#4/2 B4/2 D5/2 F#5/4", "E5/2 D5/2 B4/2 G4/2 E5/4 r/4"]
# "spam do chat": meio-tempo, frases curtas e cortadas (as setas ficam tapadas por emoji)
K_S = ["E4/4 r/2 E4/2 G4/4 B3/4", "C4/4 r/2 C4/2 E4/4 G4/4"]
B_S = ["B4/4 r/2 B4/2 G4/4 E5/4", "D#5/4 r/2 B4/2 F#4/4 B4/4"]
def densa(notas):
    """versão mais rápida: nota longa vira 16ª + resto; colcheia no tempo vira duas 16ª"""
    out = []
    for st, ln, m in notas:
        if ln >= 3: out += [(st, 1, m), (st + 1, ln - 1, m)]
        elif ln == 2 and st % 4 == 0: out += [(st, 1, m), (st + 1, 1, m)]
        else: out.append((st, ln, m))
    return out

VOZ = {}
def poe(b, quem, txt, dens=False):
    n = compasso(txt); VOZ[b] = (quem, densa(n) if dens else n)
for i in range(4): poe(4 + i // 2 * 4 + i % 2, 'K', K_V[i], dens=i >= 2); poe(6 + i // 2 * 4 + i % 2, 'B', B_V[i], dens=i >= 2)     # 4,5 K | 6,7 B | 8,9 K | 10,11 B
poe(12, 'K', K_P[0]); poe(13, 'B', B_P[0]); poe(14, 'K', K_P[1]); poe(15, 'B', B_P[1])
for i in range(4): poe(16 + i, 'K', K_R[i]); poe(20 + i, 'B', B_R[i])
for i in range(4): poe(24 + i // 2 * 4 + i % 2, 'K', K_V2[i]); poe(26 + i // 2 * 4 + i % 2, 'B', B_V2[i])
for i in range(4): poe(32 + i, 'K', K_R[i], dens=True); poe(36 + i, 'B', B_R[i], dens=True)
poe(40, 'K', K_S[0]); poe(41, 'B', B_S[0]); poe(42, 'K', K_S[1]); poe(43, 'B', B_S[1])
for k in (44, 48, 52):
    for i in range(2): poe(k + i, 'K', (K_R if k != 48 else K_V2)[(k - 44 + i) % 4], dens=True)
    for i in range(2): poe(k + 2 + i, 'B', (B_R if k != 48 else B_V2)[(k - 42 + i) % 4], dens=True)
for i in range(8): poe(56 + i, 'K' if i % 2 == 0 else 'B', (K_R if i % 2 == 0 else B_R)[i % 4], dens=True)
NOTAS = []
for b in sorted(VOZ):
    q, ns = VOZ[b]
    for st, ln, m in ns: NOTAS.append(dict(quem=q, bar=b, step=b * 16 + st, len=ln, midi=m))
# nota fora do acorde/escala, ou longa meio tom colada num som do acorde -> nota do acorde mais perto
ESCALA = {4, 6, 7, 9, 11, 0, 2}  # mi menor natural
def afina(n):
    ac = [m % 12 for m in ACORDE[acorde(n['bar'])]]; ok = ESCALA | set(ac); pc = n['midi'] % 12
    perto = min(min((pc - c) % 12, (c - pc) % 12) for c in ac)
    if pc in ok and not (n['len'] >= 3 and perto == 1): return
    n['midi'] = [n['midi'] + d for d in (0, -1, 1, -2, 2, -3, 3) if (n['midi'] + d) % 12 in ac][0]
for n in NOTAS: afina(n)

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

PLIMS = []   # tempos (ms) das notificações: viram mensagens do chat no jogo
for b in range(NBARS):
    s = secao(b); ac = ACORDE[acorde(b)]; raiz = ac[0] - 12 if ac[0] >= 47 else ac[0]
    B0 = t0(b * 16); st = lambda k: t0(b * 16 + k)
    cheio = s in ('refrao', 'refrao2', 'drop', 'final')
    if s == 'intro':  # a live começando: plim, plim, contagem 8-bit
        for k in (0, 6) if b < 2 else (0, 4, 8, 12): plim(st(k), 0.8); PLIMS.append(round((b * 16 + k) * STEP * 1000))
        for k in range(0, 16, 2): arpejo(st(k), [ac[0] + 24, ac[1] + 24, ac[2] + 24, ac[1] + 36][k // 2 % 4], int(STEP * 1.8 * SR), 0.8 + 0.1 * b)
        if b >= 2:
            for k in (0, 3, 8, 11): kick(st(k), 0.6 + 0.2 * (b - 2))
            for k in range(0, 16, 2): chiphat(st(k), 0.6)
        if b == 3: riser(B0, BAR); chip(st(8), ac[2] + 24, int(STEP * 3 * SR), 0.9); chip(st(12), ac[0] + 36, int(STEP * 4 * SR), 0.9)
        continue
    if s == 'fim':
        if b == 64:
            kick(B0, 1.2); crash(B0, 1.2); baixo(B0, raiz, int(BAR * SR * 0.9)); stab(B0, [m + 12 for m in ac], int(BAR * SR), 1.3)
            descida(st(4), BAR * 0.6, 1.2); moeda(st(10), 1.2)
        continue
    if s == 'spam':  # meio-tempo: o chat lota de emoji, a batida segura
        kick(st(0), 1.1); clap(st(8)); tambor(st(14), 0.7)
        for k in range(16): plim(st(k), 0.35 + 0.04 * k, alto=(k % 3) * 2) if k % 2 == 0 else None
        PLIMS.extend(round((b * 16 + k) * STEP * 1000) for k in range(0, 16, 2))
        baixo(st(0), raiz, int(BAR * SR * 0.5), 1, glide=5); pad(B0, [m + 12 for m in ac], int(BAR * SR), 1.3)
        if b == 43: riser(B0, BAR, 1.3)
        continue
    # tamborzão: TUM . . TUM . . pá . TUM . . TUM pá . pá .
    for k in (0, 3, 8, 11): kick(st(k), 1 if k in (0, 8) else 0.85)
    for k in (4, 12): clap(st(k), 0.9 if cheio else 0.6)
    for k in (6, 14) + ((7, 15) if cheio else ()): tambor(st(k), 1 if k in (6, 14) else 0.6)
    for k in range(16): chiphat(st(k), (0.9 if k % 4 == 2 else 0.45) if s != 'prep' else 0.5, aberto=(k % 8 == 6 and cheio))
    if b == ini(s) or (cheio and (b - ini(s)) % 4 == 0): crash(B0, 0.9 if cheio else 0.6)
    if s == 'prep':
        for k in range(8 if b < 15 else 0, 16): tambor(st(k), 0.2 + 0.5 * k / 16, f=200 + 10 * k)
        if b == 15: riser(B0, BAR)
    # baixo 808 sincopado
    pat = [(0, 3, 0, 0), (3, 3, 0, 0), (6, 2, 12, 0), (8, 3, 0, 5), (11, 3, 0, 0), (14, 2, 7, 0)]
    for k, ln, iv, gl in pat: baixo(st(k), raiz + iv, int((ln * STEP - 0.012) * SR), 1, glide=gl if cheio else 0)
    for k in (2, 6, 10, 14): stab(st(k), [m + 12 for m in ac], int(STEP * 1.4 * SR), 0.9 if cheio else 0.6)
    pad(B0, [m + 12 for m in ac], int(BAR * SR), 0.9 if cheio else 0.6)
    arp = [ac[0] + 24, ac[1] + 24, ac[2] + 24, ac[1] + 36]
    if s in ('verso2', 'drop', 'final', 'refrao2'):
        for k in range(16): arpejo(st(k), arp[k % 4], int(STEP * 0.9 * SR), 0.9)
    elif s in ('verso', 'refrao'):
        for k in range(0, 16, 2): arpejo(st(k), arp[k // 2 % 4], int(STEP * 1.6 * SR), 0.6)
    if s == 'drop' and b in (44, 52): sirene(B0, BAR * 2)
    # o lead 8-bit dobra o gancho do refrão uma oitava acima (bem baixinho, pra não brigar com a voz)
    if cheio and b in VOZ:
        for stp, ln, m in VOZ[b][1]: chip(st(stp), m + 12, int(STEP * ln * SR * 0.85), 0.45, duty=0.125, pan=-0.2)
    # fim de frase do Kaíque: plim do chat (as mensagens sobem)
    if b in VOZ and VOZ[b][0] == 'K' and s != 'spam': plim(st(15), 0.5); PLIMS.append(round((b * 16 + 15) * STEP * 1000))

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
KQ = {i: Fala(*sf.read(os.path.join(FONTES, f'kaique_fala{i:02d}.wav')), nome=f'fala{i:02d}') for i in range(1, 9)}
PAL = json.load(open(os.path.join(FONTES, 'kaique_origem.json')))
CURTA = [1, 3, 5, 8, 2]   # Chat!, Não, Chat!, Chat..., Calma! (cabem numa 16ª/colcheia)
MEDIA = [2, 7, 1, 5]      # Calma!, junto!, Chat!
LONGA = [4, 6, 2, 7]      # Um milhão, Ô do açaí!, Calma!, junto!
def palavra(nt, i):
    grupo = LONGA if nt['len'] >= 4 else MEDIA if nt['len'] >= 3 else CURTA
    perto = sorted(grupo, key=lambda k: abs(KQ[k].midi - nt['midi']))[:3]   # mexe pouco no tom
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
        k = palavra(nt, i); F = KQ[k]; nt['sil'] = PAL[f'fala{k:02d}']['palavra']
        dur = nt['len'] * STEP * (0.92 if nt['len'] == 1 else 0.96)
        y = F.canta(nt['midi'], dur + F.lead, k=0.06); a = t0(nt['step']) - int(F.forte(y) * SR)   # parte forte em cima da batida
    y = y / (np.sqrt(np.mean(y[:int(min(len(y), 0.15 * SR))] ** 2)) + 1e-6) * 0.16
    dst = VP if q == 'B' else VO; a = max(a, 0); y = y[:N - a]; dst[a:a + len(y)] += y
def voz_final(v, pan):
    v = hp(v, 70); v = np.tanh(v * 1.4) / 1.4; s2 = np.stack([v * (1 - pan * 0.3), v * (1 + pan * 0.3)], 1); s2 = reverb(s2, 0.9, 0.13)
    return s2 / (np.abs(s2).max() + 1e-9) * 0.85
vp = voz_final(VP, 0.1); vo = voz_final(VO, -0.1)
fimN = int((64 * BAR + 2.4) * SR)
for nome, x in [('Inst', inst), ('Voices-Player', vp), ('Voices-Opponent', vo)]:
    x = x[:fimN].copy(); f = int(0.05 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None]; sf.write(f'{OUT}/{nome}.wav', x.astype(np.float32), SR)
mix = inst[:fimN] * 0.8 + vp[:fimN] * 0.55 + vo[:fimN] * 0.6; sf.write(f'{OUT}/mix_previa.wav', (mix / np.abs(mix).max() * 0.95).astype(np.float32), SR)
json.dump(dict(bpm=BPM, step_ms=STEP * 1000, compassos=NBARS, secoes=SECOES, notas=NOTAS, plims=sorted(set(PLIMS)),
               cantor={str(b): VOZ[b][0] for b in VOZ}), open(f'{OUT}/notas.json', 'w'), ensure_ascii=False)
dur_s = fimN / SR; nb = sum(1 for n in NOTAS if n['quem'] == 'B')
print('ok', len(NOTAS), 'notas', round(dur_s, 1), 's | BF', nb, 'notas = %.2f notas/s' % (nb / dur_s))
