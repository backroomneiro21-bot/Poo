# "Rapidinho" — Toninho vs Boyfriend (mod FNF da série Quarta-Feira de Cinzas)
# Compõe e renderiza: Inst.wav, Voices-Player.wav (BF), Voices-Opponent.wav (Toninho) e notas.json
# 130 BPM, ré menor; no compasso 40 a música sobe um tom (mi menor): luz roxa, foliões viram zumbi.
import sys, os, json, numpy as np, soundfile as sf
from scipy import signal as ss
sys.path.insert(0, os.path.dirname(__file__)); from chromatic import Silaba, hz
import voz_bf

SR = 44100; BPM = 130; STEP = 60 / BPM / 4; BAR = STEP * 16
OUT = os.path.join(os.path.dirname(__file__), '..', 'build', 'musica'); os.makedirs(OUT, exist_ok=True)
NBARS = 58; N = int((NBARS * BAR + 3) * SR)
rng = np.random.default_rng(7)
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

# ---------------- harmonia (um acorde por compasso) ----------------
ACORDE = {'Dm': [50, 53, 57], 'Bb': [46, 50, 53], 'C': [48, 52, 55], 'A': [45, 49, 52], 'Gm': [43, 46, 50], 'F': [41, 45, 48]}
VERSO = ['Dm', 'Bb', 'C', 'A']; REFRAO = ['Bb', 'C', 'Dm', 'A']; PREP = ['Gm', 'A', 'Gm', 'A']
SECOES = [('intro', 0, 2), ('verso', 2, 10), ('prep', 10, 14), ('refrao', 14, 22), ('verso2', 22, 30), ('refrao2', 30, 38),
          ('pausa', 38, 40), ('virada', 40, 48), ('final', 48, 56), ('fim', 56, 58)]
def secao(b): return next(n for n, a, z in SECOES if a <= b < z)
def acorde(b):
    s = secao(b)
    if s in ('prep',): return PREP[(b - 10) % 4]
    if s in ('refrao', 'refrao2', 'final'): return REFRAO[(b - {'refrao': 14, 'refrao2': 30, 'final': 48}[s]) % 4]
    if s == 'pausa': return ['Bb', 'A'][b - 38]
    if s == 'fim': return 'Dm'
    return VERSO[b % 4]
def tom(b): return 2 if b >= 40 else 0  # +2 semitons depois da virada

# ---------------- melodias (cada compasso = 16 semicolcheias) ----------------
T1 = ["A4/2 A4/1 A4/1 G4/2 F4/2 D4/4 r/2 F4/2", "D4/2 D4/1 D4/1 F4/2 D4/2 Bb3/4 r/4",
      "C4/2 E4/2 G4/2 E4/1 G4/1 C5/4 r/2 Bb4/2", "A4/2 G4/1 F4/1 E4/2 C#4/2 E4/4 r/4"]
B1 = ["D5/2 D5/1 D5/1 C5/2 A4/2 F4/4 r/2 A4/2", "Bb4/2 Bb4/1 A4/1 F4/2 D4/2 F4/4 r/4",
      "E4/2 G4/2 C5/2 G4/1 C5/1 E5/4 r/2 D5/2", "C#5/2 C#5/1 C#5/1 E5/2 C#5/2 A4/4 r/4"]
T2 = ["D4/1 F4/1 A4/1 A4/1 A4/2 G4/2 F4/2 E4/2 D4/2 r/2", "F4/1 F4/1 F4/2 D4/2 F4/2 G4/4 r/4",
      "G4/2 G4/1 G4/1 A4/2 G4/2 E4/2 C4/2 E4/4", "E4/1 E4/1 E4/2 F4/2 E4/2 C#4/2 A3/2 r/4"]
B2 = ["A4/1 C5/1 D5/1 D5/1 D5/2 C5/2 A4/2 G4/2 F4/2 r/2", "D5/1 D5/1 D5/2 Bb4/2 D5/2 F5/4 r/4",
      "E5/2 E5/1 E5/1 F5/2 E5/2 C5/2 G4/2 C5/4", "C#5/1 C#5/1 C#5/2 D5/2 C#5/2 A4/2 E4/2 r/4"]
TP = ["D4/1 D4/1 G4/1 G4/1 Bb4/2 G4/2 D4/1 D4/1 G4/1 G4/1 Bb4/2 r/2", "E4/1 E4/1 A4/2 E4/1 E4/1 C#4/2 E4/1 E4/1 A4/2 C#5/4"]
BP = ["G4/1 G4/1 Bb4/1 Bb4/1 D5/2 Bb4/2 G4/1 G4/1 Bb4/1 Bb4/1 D5/2 r/2", "A4/1 A4/1 C#5/2 A4/1 A4/1 E5/2 A4/1 A4/1 C#5/2 E5/4"]
TR = ["D4/3 F4/3 Bb4/2 A4/2 F4/1 F4/1 D4/2 F4/2", "E4/3 G4/3 C5/2 Bb4/2 G4/1 G4/1 E4/2 G4/2",
      "A4/3 F4/3 D4/2 F4/2 A4/2 D5/4", "C#5/2 A4/2 E4/2 C#4/2 E4/1 E4/1 A4/2 r/4"]
BR = ["F4/3 Bb4/3 D5/2 C5/2 Bb4/1 Bb4/1 F4/2 Bb4/2", "G4/3 C5/3 E5/2 D5/2 C5/1 C5/1 G4/2 C5/2",
      "D5/3 A4/3 F4/2 A4/2 D5/2 F5/4", "E5/2 C#5/2 A4/2 E4/2 A4/1 A4/1 C#5/2 r/4"]
def densa(notas):
    """versão mais rápida: notas longas viram 16ª + resto (mesma altura)"""
    out = []
    for st, ln, m in notas:
        if ln >= 3: out += [(st, 1, m), (st + 1, ln - 1, m)]
        elif ln == 2 and st % 4 == 0: out += [(st, 1, m), (st + 1, 1, m)]
        else: out.append((st, ln, m))
    return out

VOZ = {}  # compasso -> (quem, notas)
def poe(b, quem, txt, dens=False):
    n = compasso(txt); VOZ[b] = (quem, densa(n) if dens else n)
for i in range(4): poe(2 + (i // 2) * 4 + i % 2, 'T', T1[i % 2] if i < 2 else T2[i % 2])          # 2,3 T | 6,7 T
for i in range(4): poe(4 + (i // 2) * 4 + i % 2, 'B', B1[2 + i % 2] if i < 2 else B2[2 + i % 2])  # 4,5 B | 8,9 B
poe(10, 'T', TP[0]); poe(11, 'T', TP[1]); poe(12, 'B', BP[0]); poe(13, 'B', BP[1])
for i in range(4): poe(14 + i, 'T', TR[i]); poe(18 + i, 'B', BR[i])
ordem = [('T', T2[0]), ('B', B2[1]), ('T', T2[2]), ('B', B2[3]), ('T', T1[0]), ('B', B1[1]), ('T', T1[2]), ('B', B1[3])]
for i, (q, t) in enumerate(ordem): poe(22 + i, q, t)
for i in range(4): poe(30 + i, 'T', TR[i], dens=True); poe(34 + i, 'B', BR[i], dens=True)
poe(38, 'T', "A4/4 A4/4 A4/4 r/4"); poe(39, 'B', "D5/4 D5/4 D5/4 r/4")
for k in (40, 44):
    poe(k, 'T', T2[0], dens=True); poe(k + 1, 'T', T2[1], dens=True); poe(k + 2, 'B', B2[2], dens=True); poe(k + 3, 'B', B2[3], dens=True)
for i in range(8): poe(48 + i, 'T' if i % 2 == 0 else 'B', (TR if i % 2 == 0 else BR)[i % 4], dens=(i >= 4))
NOTAS = []
for b in sorted(VOZ):
    q, ns = VOZ[b]
    for st, ln, m in ns: NOTAS.append(dict(quem=q, bar=b, step=b * 16 + st, len=ln, midi=m + tom(b)))

# afina a melodia com a harmonia: nota fora da escala do acorde (ex.: dó# em cima de si bemol) ou nota longa
# meio tom colada num som do acorde vai pra nota do acorde mais perto
ESCALA = {0, 2, 4, 5, 7, 9, 10}  # ré menor natural (em relação a dó: ré mi fá sol lá si♭ dó)
def afina(n):
    t = tom(n['bar']); ac = [(m + t) % 12 for m in ACORDE[acorde(n['bar'])]]
    ok = {(x + t) % 12 for x in ESCALA} | set(ac); pc = n['midi'] % 12
    perto = lambda pc: min(min((pc - c) % 12, (c - pc) % 12) for c in ac)
    if pc in ok and not (n['len'] >= 3 and perto(pc) == 1): return
    cands = [n['midi'] + d for d in (0, -1, 1, -2, 2, -3, 3) if (n['midi'] + d) % 12 in ac]
    n['midi'] = cands[0]
for n in NOTAS: afina(n)
# altura de cada cantor (o BF original canta em volta de mi♭4; o Toninho fala em volta de ré#3): os dois descem uma oitava
for n in NOTAS: n['midi'] -= 12

# ---------------- síntese ----------------
L = np.zeros(N); R = np.zeros(N); DUCK = np.ones(N)
def t0(step): return int(step * STEP * SR)
def env(n, a=0.005, d=0.1, s=0.6, r=0.05, sus_n=None):
    a_n = max(1, int(a * SR)); d_n = max(1, int(d * SR)); r_n = max(1, int(r * SR)); sus_n = n - a_n - d_n - r_n if sus_n is None else sus_n
    sus_n = max(sus_n, 0)
    e = np.r_[np.linspace(0, 1, a_n), np.linspace(1, s, d_n), np.full(sus_n, s), np.linspace(s, 0, r_n)]
    return e[:n] if len(e) >= n else np.r_[e, np.zeros(n - len(e))]
def add(sig, at, pan=0.0, g=1.0, duck=0.0):
    i = max(0, at); sig = sig[:max(0, N - i)]; n = len(sig)
    gl = g * np.sqrt(0.5 * (1 - pan)); gr = g * np.sqrt(0.5 * (1 + pan))
    if duck: d = 1 - duck * (1 - DUCK[i:i + n]); L[i:i + n] += sig * gl * d; R[i:i + n] += sig * gr * d
    else: L[i:i + n] += sig * gl; R[i:i + n] += sig * gr
def saw(f, n, harm=40):
    t = np.arange(n) / SR; K = max(1, min(harm, int(18000 / f))); ph = 2 * np.pi * f * t + rng.uniform(0, 6.28)
    return sum(np.sin(k * ph) / k for k in range(1, K + 1)) * 0.6
def sq(f, n, harm=30):
    t = np.arange(n) / SR; K = max(1, min(harm, int(18000 / f))); ph = 2 * np.pi * f * t
    return sum(np.sin(k * ph) / k for k in range(1, K + 1, 2)) * 0.8
def lp(x, fc, o=2):
    b, a = ss.butter(o, min(fc, SR * 0.45) / (SR / 2)); return ss.lfilter(b, a, x)
def hp(x, fc, o=2):
    b, a = ss.butter(o, fc / (SR / 2), 'high'); return ss.lfilter(b, a, x)
def bp(x, lo, hi):
    b, a = ss.butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return ss.lfilter(b, a, x)
noise = lambda n: rng.standard_normal(n)

# --- bateria ---
def kick(at, g=1.0):
    n = int(0.42 * SR); t = np.arange(n) / SR; f = 48 + 110 * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 7.5) + 0.4 * noise(n) * np.exp(-t * 300); x = np.tanh(1.6 * x)
    add(x, at, 0, 0.55 * g)
    dn = int(0.30 * SR); DUCK[at:at + dn] = np.minimum(DUCK[at:at + dn], 1 - 0.75 * np.exp(-np.arange(dn) / SR * 11)[:len(DUCK[at:at + dn])])
def snare(at, g=1.0):
    n = int(0.26 * SR); t = np.arange(n) / SR
    x = bp(noise(n), 1200, 9000) * np.exp(-t * 18) * 0.9 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.7
    add(np.tanh(1.3 * x), at, 0.05, 0.55 * g)
def clap(at, g=1.0):
    n = int(0.22 * SR); t = np.arange(n) / SR; e = np.zeros(n)
    for k, d in enumerate([0, 0.011, 0.022]): i = int(d * SR); e[i:] += np.exp(-(t[: n - i]) * (90 if k < 2 else 20))
    add(bp(noise(n), 900, 5000) * e * 0.6, at, -0.05, 0.5 * g)
def hat(at, aberto=False, g=1.0, pan=0.25):
    n = int((0.22 if aberto else 0.045) * SR); t = np.arange(n) / SR
    add(hp(noise(n), 7000) * np.exp(-t * (14 if aberto else 85)), at, pan, 0.42 * g)
def crash(at, g=1.0):
    n = int(2.0 * SR); t = np.arange(n) / SR; x = hp(noise(n), 4000) * np.exp(-t * 2.2)
    add(x, at, -0.3, 0.22 * g); add(hp(noise(n), 4000) * np.exp(-t * 2.2), at, 0.3, 0.22 * g)
def tamborim(at, g=1.0):
    n = int(0.06 * SR); t = np.arange(n) / SR
    add((np.sin(2 * np.pi * 880 * t) * 0.6 + bp(noise(n), 2500, 7000) * 0.6) * np.exp(-t * 70), at, 0.45, 0.25 * g)
def surdo(at, g=1.0, f=72):
    n = int(0.5 * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 0.25 * np.exp(-t * 20))) / SR
    add(np.sin(ph) * np.exp(-t * 6) + 0.1 * lp(noise(n), 400) * np.exp(-t * 20), at, -0.15, 0.3 * g)
def agogo(at, f, g=1.0):
    n = int(0.18 * SR); t = np.arange(n) / SR
    add((np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 18), at, -0.4, 0.13 * g)

# --- instrumentos ---
def baixo(at, m, n, g=1.0, sujo=False):
    f = hz(m); x = saw(f, n, 25) * 0.7 + np.sin(2 * np.pi * f * np.arange(n) / SR) * 0.6
    t = np.arange(n) / SR; fc = 380 + 2600 * np.exp(-t * 18) + (900 if sujo else 0)
    x = lp(x, 1400 if sujo else 900) * 0.6 + lp(x, 300) * 0.6 if not sujo else np.tanh(2.5 * lp(x, 1600))
    add(hp(x, 45) * env(n, 0.003, 0.08, 0.75, 0.03), at, 0, 0.22 * g, duck=0.55)
def stab(at, notas, n, g=1.0, fc=3000):
    x = sum(saw(hz(m) * (1 + d), n, 30) for m in notas for d in (-0.006, 0, 0.007))
    x = lp(x, fc) * env(n, 0.004, 0.09, 0.35, 0.05); add(x, at, -0.35, 0.10 * g, duck=0.6); add(x, at + 220, 0.35, 0.10 * g, duck=0.6)
def pad(at, notas, n, g=1.0, fc=1800):
    x = sum(saw(hz(m) * (1 + d), n, 20) for m in notas for d in (-0.008, 0.004, 0.011))
    x = lp(x, fc, 1) * env(n, 0.25, 0.3, 0.8, 0.4); add(x, at, -0.5, 0.05 * g, duck=0.7); add(x[::-1][::-1], at + 331, 0.5, 0.05 * g, duck=0.7)
def lead(at, m, n, g=1.0, pan=0.15):
    t = np.arange(n) / SR; f = hz(m) * 2 ** (0.18 / 12 * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - 0.12) / 0.1, 0, 1))
    ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(k * ph) / k for k in range(1, 26, 2)) * 0.6 + 0.3 * np.sin(ph)
    add(lp(x, 4200) * env(n, 0.006, 0.1, 0.7, 0.06), at, pan, 0.11 * g)
def metal(at, notas, n, g=1.0):  # naipe de metais do carnaval
    t = np.arange(n) / SR
    for m in notas:
        f = hz(m) * 2 ** (-0.6 / 12 * np.exp(-t * 40)); ph = 2 * np.pi * np.cumsum(f) / SR
        x = sum(np.sin(k * ph) / k * (0.85 ** k) for k in range(1, 18)); x = np.tanh(1.8 * x); bri = np.exp(-t * 10); x = lp(x, 4400) * bri + lp(x, 2600) * (1 - bri)
        add(x * env(n, 0.02, 0.12, 0.6, 0.06), at, rng.uniform(-0.3, 0.3), 0.07 * g)
def arpejo(at, notas, n, g=1.0):
    t = np.arange(n) / SR; f = hz(notas); x = sq(f, n, 15); add(lp(x, 3000) * np.exp(-t * 14), at, 0.55 * (1 if rng.random() > 0.5 else -1), 0.07 * g)
def sirene(at, dur, g=1.0):  # sirene (a regra: zumbi segue o som mais alto)
    n = int(dur * SR); t = np.arange(n) / SR; f = 700 + 280 * np.sin(2 * np.pi * 0.9 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.3 * np.sin(2 * ph); add(lp(x, 2500) * env(n, 0.4, 0.2, 1, 0.6), at, 0.0, 0.045 * g)
def riser(at, dur, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; x = noise(n); fc = 400 + 9000 * (t / dur) ** 2
    y = np.zeros(n); blk = 2048
    for i in range(0, n, blk): y[i:i + blk] = bp(x[i:i + blk], max(200, fc[i] * 0.6), min(20000, fc[i] * 1.4))
    add(y * (t / dur) ** 1.5, at, 0, 0.18 * g)
def plim(at):  # notificação do app Rapidinho
    for k, (m, d) in enumerate([(84, 0), (91, 0.12)]):
        n = int(0.5 * SR); t = np.arange(n) / SR; x = (np.sin(2 * np.pi * hz(m) * t) + 0.3 * np.sin(2 * np.pi * hz(m) * 3 * t)) * np.exp(-t * 7)
        add(x, at + int(d * SR), 0.2, 0.22)

# ---------------- arranjo ----------------
for b in range(NBARS):
    s = secao(b); ac = [m + tom(b) for m in ACORDE[acorde(b)]]; raiz = ac[0] - 12 if ac[0] >= 47 else ac[0]
    B0 = t0(b * 16); st = lambda k: t0(b * 16 + k)
    cheio = s in ('refrao', 'refrao2', 'virada', 'final'); fim = s == 'fim'
    if s == 'intro':
        if b == 0: plim(B0)
        for k in (0, 6, 12) if b == 1 else (): kick(st(k), 0.8)
        for k in range(2, 16, 4): hat(st(k), g=0.8)
        stab(st(0), ac, int(BAR * SR * 0.5), 0.8); lead(st(8 if b == 0 else 0), ac[2] + 12, int(STEP * 6 * SR), 0.8)
        if b == 1: lead(st(8), ac[1] + 12, int(STEP * 3 * SR), 0.8); lead(st(12), ac[0] + 12, int(STEP * 4 * SR), 0.8); riser(st(0), BAR)
        continue
    if fim:
        if b == 56: kick(B0, 1.2); crash(B0, 1.3); stab(B0, ac, int(BAR * SR), 1.2, 4000); baixo(B0, raiz, int(BAR * SR * 0.9)); metal(B0, [m + 12 for m in ac], int(BAR * SR * 0.8), 1.2)
        continue
    if s == 'pausa':
        if b == 38:
            for k in (0, 4, 8, 12): kick(st(k), 0.9)
            stab(st(0), ac, int(BAR * SR), 0.7, 1500); riser(st(0), BAR * 2, 1.2)
        else:
            for k in range(0, 16, 2 if True else 1): snare(st(k), 0.4 + 0.6 * k / 16)
            for k in range(8, 16): snare(st(k) + int(STEP * SR / 2), 0.3 + 0.5 * k / 16)
            baixo(st(0), raiz, int(BAR * SR * 0.95), 0.7)
        continue
    # bateria base (kick sincopado da referência)
    for k in (0, 3, 9, 12, 15) if s != 'prep' else (0, 4, 8, 12): kick(st(k), 0.85 if k in (3, 15) else 1)
    for k in (4, 12): snare(st(k)); clap(st(k), 0.8 if cheio else 0.5)
    for k in (5, 7, 14): snare(st(k), 0.18)
    for k in range(0, 16, 2): hat(st(k + 1) if k + 1 < 16 else st(15), aberto=(k % 4 == 2 and cheio), g=1 if k % 4 == 2 else 0.6)
    if s in ('verso2', 'virada', 'final', 'refrao2'):
        for k in range(16): hat(st(k), g=0.35, pan=-0.2)
    if s in ('refrao', 'refrao2', 'final', 'verso2', 'virada'):
        for k in (0, 3, 6, 10, 12, 14): tamborim(st(k), 1 if k in (0, 6, 12) else 0.6)
        surdo(st(4), 0.8, 72 + tom(b)); surdo(st(12), 0.8, 68 + tom(b))
    if s in ('refrao', 'refrao2', 'final'):
        agogo(st(0), 900); agogo(st(2), 680); agogo(st(8), 900); agogo(st(10), 680)
    if s == 'prep':
        k0 = 8 if b < 13 else 0
        for k in range(k0, 16, 1 if b == 13 else 2): snare(st(k), 0.25 + 0.5 * (k / 16))
        if b == 13: riser(B0, BAR)
    if (b - SECOES[[n for n, *_ in SECOES].index(s)][1]) % 4 == 0 and s != 'prep': crash(B0, 0.9 if cheio else 0.6)
    # baixo: oitavas sincopadas
    pat = [(0, 2, 0), (3, 1, 12), (4, 2, 0), (6, 2, 12), (9, 1, 0), (10, 2, 12), (12, 2, 0), (14, 2, 7)] if cheio else [(0, 3, 0), (3, 1, 0), (6, 2, 12), (9, 3, 0), (12, 2, 0), (14, 2, 7)]
    for k, ln, iv in pat: baixo(st(k), raiz + iv, int((ln * STEP - 0.01) * SR), 1, sujo=(s == 'virada'))
    # acordes: stabs no contratempo / pad
    for k in (2, 6, 10, 14) if s != 'prep' else (0, 6, 12): stab(st(k), [m + 12 for m in ac], int(STEP * 1.6 * SR), 0.9 if cheio else 0.7, 3600 if cheio else 2400)
    pad(B0, [m + 12 for m in ac], int(BAR * SR), 1.2 if s == 'virada' else 0.8, 1200 if s == 'virada' else 1800)
    if cheio and s != 'virada':
        for k in (0, 7, 10): metal(st(k), [ac[0] + 24, ac[1] + 24, ac[2] + 12], int(STEP * (2 if k else 3) * SR), 1.0)
    if s in ('prep', 'verso2', 'virada', 'final'):
        arp = [ac[0] + 24, ac[1] + 24, ac[2] + 24, ac[1] + 36]
        for k in range(16): arpejo(st(k), arp[k % 4], int(STEP * 0.9 * SR), 0.8)
    if s == 'virada' and b in (40, 44): sirene(B0, BAR * 2)
    # lead tocando o gancho quando ninguém canta muito / dobrando de leve o refrão
    if s in ('refrao', 'refrao2', 'final') and b in VOZ:
        for stp, ln, m in VOZ[b][1]:
            lead(st(stp), m + tom(b) + 12, int(STEP * ln * SR * 0.9), 0.35, pan=-0.15)

inst = np.stack([L, R], 1)
# reverb (resposta ao impulso sintética) só um pouco
def reverb(x, seg=1.4, mix=0.12):
    n = int(seg * SR); t = np.arange(n) / SR; ir = np.stack([noise(n) * np.exp(-t * 4.2), noise(n) * np.exp(-t * 4.2)], 1); ir[:, 0] = lp(ir[:, 0], 6000); ir[:, 1] = lp(ir[:, 1], 6000)
    wet = np.stack([ss.fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in range(2)], 1); wet /= np.abs(wet).max() + 1e-9
    return x + mix * wet * np.abs(x).max()
inst = reverb(inst, 1.2, 0.10)
inst = hp(inst.T, 32).T
inst = inst + 0.9 * hp(inst.T, 4500).T + 0.4 * hp(inst.T, 2000).T  # brilho (prateleira de agudos)
inst = np.tanh(inst / np.abs(inst).max() * 1.6) ; inst = inst / np.abs(inst).max() * 0.92

# ---------------- vozes (a partir das chromatic scales) ----------------
FONTES = os.path.join(os.path.dirname(__file__), '..', 'chromatic', 'fontes')
def silaba(nome):
    x, sr = sf.read(os.path.join(FONTES, nome + '.wav')); return Silaba(x, sr, nome)
# voz do BF: "Better BF Chromatic (More Pitches + Longer Notes)" de MelodyTheFelony (GameBanana, uso livre com crédito)
# uma vogal longa e estável por semitom (C2–B5); cada nota da melodia usa o começo da nota certa (ataque + vogal)
BFGB = os.path.join(os.path.dirname(__file__), '..', 'build', 'bf_gb')
_bfcache = {}
_bfini = json.load(open(os.path.join(BFGB, 'inicio.json')))  # começa onde o tom já está firme (sem subidinha)
def bf_canta(m, dur):
    if m not in _bfcache: _bfcache[m] = sf.read(os.path.join(BFGB, f'bf_gb_{m}.wav'))[0].astype(np.float64)[int(_bfini[str(m)] * SR):]
    x = _bfcache[m]; n = int(dur * SR); y = x[:n].copy() if len(x) >= n else np.r_[x, np.zeros(n - len(x))]
    a = int(0.004 * SR); y[:a] *= np.linspace(0, 1, a); r = min(n, int(0.035 * SR)); y[-r:] *= np.linspace(1, 0, r) ** 1.5
    return y
BF = None
TN = {n: silaba('toninho_' + n) for n in ['nao', 'dois', 'o', 'vai', 'mais', 'de']}
def escolhe(q, nt, i, prev):
    if q == 'B':
        return 'oh'  # chromatic do GameBanana: uma vogal só
        if nt['len'] >= 3: return 'bop' if (i % 3 or nt['midi'] > 73) else 'bu'
        if prev and prev['midi'] == nt['midi'] and prev['len'] == 1: return 'bap' if prev.get('sil') == 'bop' else 'bop'
        return ['bap', 'bop'][i % 2]
    # sílaba gravada mais perto do tom da nota (tom natural: vai 47, dois 50, o 58, de 60, mais 61, não 63), pra não esticar a voz
    m = nt['midi']
    if nt['len'] >= 3: return ('dois' if m < 52 else 'o') if i % 3 else ('o' if m < 59 else 'nao')
    if prev and prev['midi'] == m and prev['len'] == 1: return ('dois' if prev.get('sil') == 'vai' else 'vai') if m < 54 else ('mais' if prev.get('sil') == 'de' else 'de')
    return (['vai', 'dois'] if m < 52 else ['de', 'vai', 'mais'] if m < 58 else ['de', 'mais', 'o'])[i % (2 if m < 52 else 3)]
# slides/bends do BF só nos refrões e no final (no máximo um por compasso), como nos mods modernos
voz_bf.marca_bends(NOTAS, 'B', lambda b: secao(b) in ('refrao', 'refrao2', 'final'))
VP = np.zeros(N); VO = np.zeros(N)
prev = {'B': None, 'T': None}
for i, nt in enumerate(NOTAS):
    q = nt['quem']; nt['sil'] = escolhe(q, nt, i, prev[q]); prev[q] = nt
    dur = nt['len'] * STEP * (0.92 if nt['len'] == 1 else 0.96)
    # Toninho canta uma oitava abaixo da melodia, na faixa da voz dele (fala em ~160 Hz), com o timbre natural (sem mexer nos formantes)
    y = voz_bf.canta(nt['midi'], dur, nt.get('bend'), nt.get('prox')) if q == 'B' else TN[nt['sil']].canta(nt['midi'], dur, formante=0)  # tom reto
    y = y / (np.sqrt(np.mean(y[: int(min(len(y), 0.15 * SR))] ** 2)) + 1e-6) * 0.16
    a = t0(nt['step']) - int(0.012 * SR)  # entra um tiquinho antes (consoante)
    dst = VP if q == 'B' else VO; a = max(a, 0); y = y[: N - a]; dst[a:a + len(y)] += y
    nt['t'] = round(nt['step'] * STEP * 1000, 3); nt['dur'] = round(nt['len'] * STEP * 1000, 3)
def voz_final(v, pan):
    v = hp(v, 65); v = np.tanh(v * 1.4) / 1.4
    st = np.stack([v * (1 - pan * 0.3), v * (1 + pan * 0.3)], 1); st = reverb(st, 1.0, 0.16)
    return st / (np.abs(st).max() + 1e-9) * 0.85
vp = voz_final(VP, 0.1); vo = voz_final(VO, -0.1)
fimN = int((56 * BAR + 2.6) * SR)
for nome, x in [('Inst', inst), ('Voices-Player', vp), ('Voices-Opponent', vo)]:
    x = x[:fimN]; f = int(0.05 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None]; sf.write(f"{OUT}/{nome}.wav", x.astype(np.float32), SR)
mix = inst[:fimN] * 0.8 + vp[:fimN] * 0.55 + vo[:fimN] * 0.55; sf.write(f"{OUT}/mix_previa.wav", (mix / np.abs(mix).max() * 0.95).astype(np.float32), SR)
json.dump(dict(bpm=BPM, step_ms=STEP * 1000, compassos=NBARS, secoes=SECOES, notas=NOTAS,
               cantor={str(b): VOZ[b][0] for b in VOZ}), open(f"{OUT}/notas.json", 'w'), ensure_ascii=False)
print('ok', len(NOTAS), 'notas', round(fimN / SR, 2), 's')
