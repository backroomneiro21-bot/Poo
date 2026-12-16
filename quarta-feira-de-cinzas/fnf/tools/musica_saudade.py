# "Saudade" — Mari vs Boyfriend (música 4 da expansão "Pela Dutra", abre a Semana 2 "Dutra")
# Forró eletrônico com rock de estrada, 150 BPM, sol menor. Em cima do bitrem "Saudade" subindo a Serra das Araras.
# Renderiza build/musica_saudade/: Inst.wav, Voices-Player.wav (BF), Voices-Opponent.wav (Mari) e notas.json
#  - Mari: chromatic de FALA (palavras dela da série: "Câmbio", "Dutra", "Rainha", "Segura", "Brasil", "escuta",
#    "padrinho", "Saudade", "Serra", "Sobe", "açaí", "curva", "nunca", "fervendo"), com um pouco de cor de rádio PX
#  - falas inteiras dela no rádio: "Câmbio, Dutra. Aqui é a Rainha." (intro), "Segura, Brasil!" (antes do refrão),
#    "Foi por isso que eu batizei ela de Saudade." (ponte) e "Câmbio." (fim), sempre com o "bip" de rádio no fim
#  - BF: voz nova (tools/voz_bf.py): a amostra natural, estável na nota, e umas notas que sobem, caem, deslizam e ondulam
#  - BUZINA: a buzina do bitrem vira instrumento (afinada nos acordes); nas notas de buzina do BF ela toca junto
#  - CURVAS: trechos em que o caminhão faz as curvas da serra (no jogo a interface inteira inclina)
import sys, os, json, subprocess, numpy as np, soundfile as sf
from scipy import signal as ss
sys.path.insert(0, os.path.dirname(__file__)); from chromatic import Fala, hz
import voz_bf

SR = 44100; BPM = 150; STEP = 60 / BPM / 4; BAR = STEP * 16
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RAIZ = os.path.join(AQ, '..')
OUT = os.path.join(AQ, 'build', 'musica_saudade'); os.makedirs(OUT, exist_ok=True)
NBARS = 66; N = int((NBARS * BAR + 3) * SR)
rng = np.random.default_rng(150)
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
SECOES = [('intro', 0, 4), ('verso', 4, 12), ('prep', 12, 16), ('refrao', 16, 24), ('serra', 24, 32), ('ponte', 32, 36),
          ('refrao2', 36, 44), ('buzinaco', 44, 56), ('final', 56, 64), ('fim', 64, 66)]
def secao(b): return next(n for n, a, z in SECOES if a <= b < z)
def ini(s): return next(a for n, a, z in SECOES if n == s)
ACORDE = {'Gm': [43, 46, 50], 'Eb': [39, 43, 46], 'Bb': [46, 50, 53], 'F': [41, 45, 48], 'Cm': [36, 39, 43], 'D': [38, 42, 45]}
VERSO = ['Gm', 'Eb', 'Bb', 'F']; REFRAO = ['Eb', 'F', 'Gm', 'D']; PREP = ['Cm', 'D', 'Cm', 'D']
def acorde(b):
    s = secao(b)
    if s in ('intro', 'verso', 'serra', 'buzinaco'): return VERSO[(b - ini(s)) % 4]
    if s in ('prep', 'ponte'): return PREP[(b - ini(s)) % 4]
    if s in ('refrao', 'refrao2', 'final'): return REFRAO[(b - ini(s)) % 4]
    return 'Gm'

# ---------------- melodias (16 semicolcheias por compasso; altura já na voz de quem canta) ----------------
# ritmo de baião (3+3+2) e antecipações de forró. Mari: grave/média (F3–G4), voz de rádio. BF: G4–G5, quicando.
K_V = ["G3/3 G3/3 Bb3/2 D4/4 C4/2 Bb3/2", "G3/3 Bb3/3 G3/2 Eb3/4 r/4",
       "F3/3 F3/3 Bb3/2 D4/4 C4/2 Bb3/2", "A3/3 C4/3 A3/2 F3/4 r/4"]
B_V = ["D5/3 D5/3 Bb4/2 G4/2 A4/2 Bb4/4", "G4/3 Bb4/3 Eb5/2 D5/4 r/4",
       "F5/3 F5/3 D5/2 Bb4/2 C5/2 D5/4", "C5/3 A4/3 F4/2 A4/4 r/4"]
K_V2 = ["G3/2 A3/1 Bb3/3 D4/2 G4/3 F4/1 D4/2 Bb3/2", "Eb4/2 D4/1 Bb3/3 G3/2 Eb3/4 r/4",
        "F3/2 G3/1 Bb3/3 D4/2 F4/3 Eb4/1 D4/2 Bb3/2", "C4/2 A3/1 F3/3 A3/2 C4/4 r/4"]
B_V2 = ["G4/2 A4/1 Bb4/3 D5/2 G5/3 F5/1 D5/2 Bb4/2", "Eb5/2 D5/1 Bb4/3 G4/2 Bb4/4 r/4",
        "F4/2 G4/1 Bb4/3 D5/2 F5/3 Eb5/1 D5/2 Bb4/2", "C5/2 A4/1 F4/3 A4/2 C5/4 r/4"]
K_P = ["C4/2 C4/1 Eb4/3 G4/2 F4/2 Eb4/2 C4/4", "D4/2 D4/1 F#3/3 A3/2 C4/2 A3/2 F#3/4"]
B_P = ["G4/2 G4/1 C5/3 Eb5/2 D5/2 C5/2 G4/4", "A4/2 A4/1 D5/3 F#5/2 E5/2 D5/2 A4/4"]
K_R = ["G3/2 Bb3/2 Eb4/4 D4/2 C4/2 Bb3/4", "A3/2 C4/2 F4/4 Eb4/2 D4/2 C4/4",
       "Bb3/3 D4/3 G4/2 F4/2 D4/2 Bb3/4", "A3/3 F#3/3 D3/2 A3/4 r/4"]
B_R = ["Bb4/2 Eb5/2 G5/4 F5/2 Eb5/2 D5/4", "A4/2 C5/2 F5/4 Eb5/2 D5/2 C5/4",
       "D5/3 G5/3 F5/2 D5/2 Bb4/2 G4/4", "F#4/3 A4/3 D5/2 C5/4 r/4"]
# ponte: o BF sozinho, devagar, com a voz subindo e descendo nas notas longas
B_PONTE = ["G4/6 Bb4/2 C5/8", "D5/6 C5/2 A4/4 F#4/4"]
def densa(notas):
    """versão mais rápida: nota longa vira 16ª + resto; colcheia no tempo vira duas 16ª"""
    out = []
    for st, ln, m in notas:
        if ln >= 3: out += [(st, 1, m), (st + 1, ln - 1, m)]
        elif ln == 2 and st % 4 == 0: out += [(st, 1, m), (st + 1, 1, m)]
        else: out.append((st, ln, m))
    return out
def forro(notas):
    """puxada de forró: nota de 4 no tempo vira 3+1 (antecipando a próxima)"""
    out = []
    for st, ln, m in notas:
        if ln == 4 and st % 4 == 0: out += [(st, 3, m), (st + 3, 1, m)]
        else: out.append((st, ln, m))
    return out

VOZ = {}
def poe(b, quem, txt, dens=False, fr=False):
    n = compasso(txt); n = forro(n) if fr else n; VOZ[b] = (quem, densa(n) if dens else n)
for i in range(4): poe(4 + i // 2 * 4 + i % 2, 'K', K_V[i], dens=i % 2 == 1); poe(6 + i // 2 * 4 + i % 2, 'B', B_V[i], dens=i % 2 == 1)  # 4,5 K | 6,7 B | 8,9 K | 10,11 B
poe(12, 'K', K_P[0], dens=True); poe(13, 'B', B_P[0], dens=True); poe(14, 'K', K_P[1], dens=True)       # 15: "Segura, Brasil!"
for k in (16, 20):
    for i in range(2): poe(k + i, 'K', K_R[(k - 16 + i) % 4], fr=True, dens=i == 1); poe(k + 2 + i, 'B', B_R[(k - 14 + i) % 4], fr=True, dens=i == 1)
for i in range(4): poe(24 + i // 2 * 4 + i % 2, 'K', K_V2[i], dens=True); poe(26 + i // 2 * 4 + i % 2, 'B', B_V2[i], dens=True)
poe(34, 'B', B_PONTE[0]); poe(35, 'B', B_PONTE[1])
for k in (36, 40):
    for i in range(2): poe(k + i, 'K', K_R[(k - 36 + i) % 4], dens=True); poe(k + 2 + i, 'B', B_R[(k - 34 + i) % 4], dens=True)
for k in (44, 48, 52):   # buzinaço (piseiro): verso rápido
    for i in range(2): poe(k + i, 'K', (K_V2 if k != 48 else K_V)[i + (k == 52) * 2], dens=True); poe(k + 2 + i, 'B', (B_V2 if k != 48 else B_V)[i + (k == 52) * 2], dens=True)
for i in range(8): poe(56 + i, 'K' if i % 2 == 0 else 'B', (K_R if i % 2 == 0 else B_R)[i % 4], dens=True)
NOTAS = []
for b in sorted(VOZ):
    q, ns = VOZ[b]
    for st, ln, m in ns: NOTAS.append(dict(quem=q, bar=b, step=b * 16 + st, len=ln, midi=m))
ESCALA = {7, 9, 10, 0, 2, 3, 5, 6}  # sol menor (natural + a sensível Fá# do acorde de Ré)
def afina(n):
    ac = [m % 12 for m in ACORDE[acorde(n['bar'])]]; ok = (ESCALA - ({6} if 6 not in ac else set())) | set(ac); pc = n['midi'] % 12
    if 6 in ac: ok -= {5}
    perto = min(min((pc - c) % 12, (c - pc) % 12) for c in ac)
    if pc in ok and not (n['len'] >= 3 and perto == 1): return
    n['midi'] = [n['midi'] + d for d in (0, -1, 1, -2, 2, -3, 3) if (n['midi'] + d) % 12 in ac][0]
for n in NOTAS: afina(n)
# BUZINA: 1ª nota do BF nos compassos ímpares do refrão, em todo compasso do BF no buzinaço e no fim de frase do final
BUZINAS = set()
for b in sorted(VOZ):
    q, ns = VOZ[b]; s = secao(b)
    if q != 'B': continue
    if s in ('refrao', 'refrao2') and b % 2 == 0: BUZINAS.add(b * 16 + ns[0][0])
    if s == 'buzinaco': BUZINAS.add(b * 16 + ns[0][0])
    if s == 'final' and (b - 56) % 4 == 3: BUZINAS.add(b * 16 + ns[0][0])
for n in NOTAS: n['buzina'] = n['quem'] == 'B' and n['step'] in BUZINAS
# bends ("voz alta e baixa") do BF e da Mari
# só em alguns momentos (refrões, ponte e final), no máximo um por compasso; a Mari entorta menos (um a cada dois compassos)
nb_b = voz_bf.marca_bends(NOTAS, 'B', lambda b: secao(b) in ('refrao', 'ponte', 'refrao2', 'final') or (secao(b) in ('verso', 'serra', 'buzinaco') and b % 4 == 3))
nb_k = voz_bf.marca_bends(NOTAS, 'K', lambda b: secao(b) in ('refrao', 'refrao2', 'final') and b % 4 < 2)
for n in NOTAS:   # na ponte o BF ondula e cai de propósito
    if n['quem'] == 'B' and secao(n['bar']) == 'ponte' and n['len'] >= 6: n['bend'] = 'onda' if n['bar'] == 34 and n['step'] % 16 == 0 else 'cai'
    if n.get('buzina') and n.get('bend') == 'onda': n['bend'] = 'cai'
# CURVAS da serra: [início ms, fim ms, graus] (a interface inclina pra um lado e pro outro)
CURVAS = []
for b0, b1 in ((24, 32), (44, 56)):
    for k, b in enumerate(range(b0, b1, 2)):
        CURVAS.append([round(b * BAR * 1000), round((b + 2) * BAR * 1000), (6 + 2 * (k % 3)) * (1 if k % 2 == 0 else -1)])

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
def bp(x, lo, hi, o=2): b, a = ss.butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return ss.lfilter(b, a, x)
noise = lambda n: rng.standard_normal(n)
def serra(f, n, K=30):  # dente de serra com banda limitada
    t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, (n,))) / SR; K = max(1, min(K, int(14000 / np.max(f))))
    return sum(np.sin(k * ph) / k for k in range(1, K + 1)) * 0.6
def quadrada(f, n, duty=0.5):
    ph = np.cumsum(np.broadcast_to(f, (n,))) / SR; x = np.where((ph % 1) < duty, 1.0, -1.0) - (2 * duty - 1); return lp(x, 9000, 1)

# --- bateria: forró (zabumba + triângulo) e rock (bumbo, caixa, prato) ---
def zabumba(at, g=1.0, grave=True):   # a pancada grave da zabumba (pele de cima com a maceta)
    n = int(0.5 * SR); t = np.arange(n) / SR; f = (62 if grave else 85) + 55 * np.exp(-t * 25); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * (7 if grave else 12)) + 0.25 * lp(noise(n), 900) * np.exp(-t * 40)
    add(np.tanh(1.5 * x), at, -0.05, 0.5 * g)
    dn = min(int(0.2 * SR), N - at)
    if dn > 0: DUCK[at:at + dn] = np.minimum(DUCK[at:at + dn], 1 - 0.55 * np.exp(-np.arange(dn) / SR * 14))
def bacalhau(at, g=1.0):   # a varetinha na pele de baixo da zabumba ("tá" seco e agudo)
    n = int(0.06 * SR); t = np.arange(n) / SR
    x = bp(noise(n), 1500, 6000) * np.exp(-t * 90) + 0.5 * np.sin(2 * np.pi * 420 * t) * np.exp(-t * 70); add(x, at, 0.2, 0.25 * g)
def triangulo(at, aberto=False, g=1.0):
    n = int((0.45 if aberto else 0.05) * SR); t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f, a in ((1280, 0.5), (2950, 1), (4150, 0.7), (5390, 0.5), (7720, 0.35)))
    add(x * np.exp(-t * (6 if aberto else 75)) * (1 - np.exp(-t * 3000)), at, 0.45, 0.045 * g)
def kick(at, g=1.0):   # bumbo eletrônico (piseiro) / rock
    n = int(0.4 * SR); t = np.arange(n) / SR; f = 48 + 110 * np.exp(-t * 32); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.tanh(1.7 * (np.sin(ph) * np.exp(-t * 7) + 0.3 * noise(n) * np.exp(-t * 350))); add(x, at, 0, 0.55 * g)
    dn = min(int(0.26 * SR), N - at)
    if dn > 0: DUCK[at:at + dn] = np.minimum(DUCK[at:at + dn], 1 - 0.8 * np.exp(-np.arange(dn) / SR * 12))
def caixa(at, g=1.0):   # caixa de rock (corpo + esteira) com sala
    n = int(0.3 * SR); t = np.arange(n) / SR
    corpo = np.sin(2 * np.pi * np.cumsum(190 * (1 + 0.4 * np.exp(-t * 50))) / SR) * np.exp(-t * 25)
    x = np.tanh(1.8 * (0.7 * corpo + bp(noise(n), 1500, 9000) * np.exp(-t * 16))); add(x, at, -0.08, 0.42 * g)
def clap(at, g=1.0):
    n = int(0.22 * SR); t = np.arange(n) / SR; e = np.zeros(n)
    for k, d in enumerate([0, 0.010, 0.021]): i = int(d * SR); e[i:] += np.exp(-t[:n - i] * (95 if k < 2 else 19))
    add(bp(noise(n), 900, 6000) * e * 0.7, at, 0.05, 0.4 * g)
def chimbal(at, g=1.0, aberto=False):
    n = int((0.25 if aberto else 0.04) * SR); t = np.arange(n) / SR
    x = sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (3140, 4410, 5530, 7950)) * 0.25 + hp(noise(n), 7000)
    add(hp(x, 6000) * np.exp(-t * (14 if aberto else 90)), at, 0.3, 0.07 * g)
def prato(at, g=1.0):
    n = int(2.0 * SR); t = np.arange(n) / SR
    for p in (-0.35, 0.35): add(hp(noise(n), 3800) * np.exp(-t * 2.2), at, p, 0.18 * g)
def virada(at, g=1.0):   # virada de tom-tom (rock) no fim da frase
    for i, f in enumerate((180, 180, 140, 140, 110, 110, 85, 85)):
        n = int(0.25 * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 0.5 * np.exp(-t * 30))) / SR
        add(np.tanh(1.5 * np.sin(ph)) * np.exp(-t * 9), at + int(i * STEP * SR), -0.4 + 0.1 * i, 0.3 * g)

# --- harmonia: sanfona (limpa e distorcida), guitarra de estrada, baixo de piseiro ---
def palheta(f, n):   # palheta de sanfona: pulso estreito + serra (som "anasalado")
    return 0.6 * quadrada(f, n, 0.28) + 0.5 * serra(f, n, 20)
def sanfona(at, notas, n, g=1.0, dist=0.0, pan=-0.25, fole=True):
    t = np.arange(n) / SR; x = np.zeros(n)
    for m in notas:
        for dc in (-9, 0, 9):   # três palhetas desafinadinhas (musette)
            x += palheta(hz(m) * 2 ** (dc / 1200), n)
    x = bp(x, 250, 6500) + 0.6 * bp(x, 900, 2600)   # corpo de sanfona (pico nos médios)
    if dist: x = np.tanh(x * (1 + 6 * dist)) / np.tanh(1 + 6 * dist); x = lp(x, 5200)
    e = env(n, 0.012, 0.06, 0.85, 0.04) * ((1 + 0.06 * np.sin(2 * np.pi * 5.5 * t)) if fole else 1)
    add(x * e, at, pan, 0.03 * g / max(1, len(notas)) ** 0.5, duck=0.35)
def guitarra(at, raiz, n, g=1.0, abafada=False):   # power chord distorcida dobrada (L/R)
    for lado, det in ((-0.75, -0.004), (0.75, 0.005)):
        x = sum(serra(hz(m) * (1 + det), n, 24) for m in (raiz, raiz + 7, raiz + 12))
        x = np.tanh(hp(x, 90) * 9); x = lp(x, 1500 if abafada else 4200, 2); x = x + 0.4 * bp(x, 1800, 3200)
        e = env(n, 0.004, 0.05 if abafada else 0.2, 0.3 if abafada else 0.8, 0.03)
        add(x * e, at, lado, 0.05 * g, duck=0.5)
def baixo(at, m, n, g=1.0):   # baixo de piseiro: serra com filtro "pluck"
    t = np.arange(n) / SR; x = serra(hz(m), n, 18) + 0.6 * np.sin(2 * np.pi * hz(m) * t)
    fc = 300 + 2200 * np.exp(-t * 18); y = np.zeros(n); blk = 256
    for i in range(0, n, blk): y[i:i + blk] = lp(x[max(0, i - 1024):i + blk], fc[i])[-len(x[i:i + blk]):]
    add(np.tanh(1.6 * y) * env(n, 0.003, 0.1, 0.75, 0.03), at, 0, 0.26 * g, duck=0.55)
def teclado(at, m, n, g=1.0, pan=0.3):   # lead de "teclado" de piseiro (quadrada com glide e vibrato)
    t = np.arange(n) / SR; f = hz(m) * 2 ** (0.2 / 12 * np.sin(2 * np.pi * 6 * t) * np.clip((t - 0.12) / 0.1, 0, 1))
    add(lp(quadrada(f, n, 0.5) + 0.5 * quadrada(f * 1.003, n, 0.25), 4500) * env(n, 0.004, 0.08, 0.7, 0.03), at, pan, 0.035 * g, duck=0.4)
def pad(at, notas, n, g=1.0):
    x = sum(serra(hz(m) * (1 + d), n, 12) for m in notas for d in (-0.005, 0.005)); add(lp(x, 1800) * env(n, 0.25, 0.3, 0.8, 0.3), at, 0, 0.035 * g, duck=0.7)

# --- estrada: buzina do bitrem (afinada), motor, rádio PX, vapor do radiador ---
def le_audio(f, a=0, b=None):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(RAIZ, f), '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    return x[int(a * SR):int(b * SR) if b else None]
BUZ = le_audio('ep02/sfx/buzina_bitrem.mp3', 0.12, 2.05); BUZ_MIDI = 55.61   # fundamental ~203 Hz
def buzina_nota(at, m, dur, g=1.0, pan=0.0):
    """a buzina de ar do bitrem tocando a nota m (reamostrada: é assim que o sampler do FL faz)"""
    r = 2 ** ((m - BUZ_MIDI) / 12); src = np.arange(0, len(BUZ) - 1, r); x = np.interp(src, np.arange(len(BUZ)), BUZ)
    n = int(dur * SR); x = x[:n] if len(x) >= n else np.r_[x, np.zeros(n - len(x))]
    add(x * env(n, 0.01, 0.05, 1, 0.06), at, pan, 0.55 * g)
def buzinaco(at, notas, dur, g=1.0):   # acorde de buzina (duas/três cornetas)
    for k, m in enumerate(notas): buzina_nota(at + int(k * 0.004 * SR), m, dur, g / len(notas) ** 0.5, pan=(-0.3, 0.3, 0)[k % 3])
def motor(at, dur, g=1.0, subindo=0.0):   # diesel do bitrem em subida (ronco grave pulsando)
    n = int(dur * SR); t = np.arange(n) / SR; f = 34 + subindo * 6 * t / dur + 1.5 * np.sin(2 * np.pi * 0.3 * t)
    ph = np.cumsum(f) / SR; puls = (np.sin(2 * np.pi * ph * 3) > 0.3).astype(float)
    x = lp(noise(n) * (0.4 + puls), 260) + 0.5 * np.sin(2 * np.pi * ph * 2) ; add(x * env(n, 0.4, 0.1, 1, 0.5), at, 0, 0.12 * g)
def radio_bip(at, g=1.0):   # "roger beep" do rádio PX + chiado do squelch
    for d, f, ln in ((0, 1000, 0.07), (0.07, 1500, 0.09)):
        n = int(ln * SR); add(lp(quadrada(f, n), 3500) * env(n, 0.002, 0.01, 1, 0.01), at + int(d * SR), -0.3, 0.05 * g)
    n = int(0.22 * SR); t = np.arange(n) / SR; add(bp(noise(n), 1200, 5000) * np.exp(-t * 18), at + int(0.17 * SR), -0.3, 0.06 * g)
def chiado(at, dur, g=1.0):   # estática de rádio
    n = int(dur * SR); add(bp(noise(n), 900, 6000) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 3.1 * np.arange(n) / SR))) * env(n, 0.05, 0.1, 1, 0.1), at, -0.3, 0.035 * g)
def vapor(at, dur, g=1.0):   # radiador fervendo
    n = int(dur * SR); t = np.arange(n) / SR; add(hp(noise(n), 2500) * (t / dur) ** 0.7 * env(n, 0.1, 0.1, 1, 0.2), at, 0.4, 0.08 * g)
def riser(at, dur, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = 180 * 2 ** (4 * t / dur)
    x = serra(f, n, 10) * 0.4 + hp(noise(n), 2500) * (t / dur); add(lp(x, 7000) * (t / dur) ** 1.6, at, 0, 0.1 * g)

RIFF = ["D5/1 C#5/1 D5/1 G5/1 Bb5/2 A5/1 G5/1 A5/2 G5/2 D5/2 r/2", "Bb4/1 A4/1 Bb4/1 Eb5/1 G5/2 F5/1 Eb5/1 F5/2 Eb5/2 Bb4/2 r/2",
        "F5/1 E5/1 F5/1 Bb5/1 D6/2 C6/1 Bb5/1 C6/2 Bb5/2 F5/2 r/2", "C5/1 B4/1 C5/1 F5/1 A5/2 G5/1 F5/1 G5/2 F5/2 C5/2 r/2"]
def riff(b, k, g=1.0, dist=0.0, teclas=False):
    for stp, ln, m in compasso(RIFF[k % 4]):
        sanfona(t0(b * 16 + stp), [m], int(ln * STEP * SR * 0.92), 1.6 * g, dist=dist, pan=-0.15)
        if teclas: teclado(t0(b * 16 + stp), m, int(ln * STEP * SR * 0.9), 0.8 * g)

def baiao(b, ac, raiz, cheio, g=1.0):
    """o groove de forró: zabumba (1, a do 1, 3, a do 3), bacalhau nos contratempos, triângulo nas 16ªs"""
    st = lambda k: t0(b * 16 + k)
    for k in (0, 3, 8, 11): zabumba(st(k), (1.0 if k in (0, 8) else 0.8) * g, grave=k in (0, 8))
    for k in (2, 6, 10, 14): bacalhau(st(k), 0.9 * g)
    for k in range(16): triangulo(st(k), aberto=k % 4 == 2, g=(1.0 if k % 4 == 2 else 0.6 if k % 2 else 0.85) * g)
    for k, ln, iv in ((0, 3, 0), (3, 3, 7), (6, 2, 12), (8, 3, 0), (11, 3, 7), (14, 2, 10)):
        baixo(st(k), raiz + iv, int((ln * STEP - 0.01) * SR), g)
    # sanfona fazendo a "puxada" (acorde nos contratempos)
    for k in (2, 6, 10, 14): sanfona(st(k), [m + 12 for m in ac], int(STEP * 1.6 * SR), (1.1 if cheio else 0.8) * g, dist=0.35 if cheio else 0, pan=0.25)

SEC_BUZ = []
for b in range(NBARS):
    s = secao(b); ac = ACORDE[acorde(b)]; raiz = 36 + (ac[0] - 36) % 12
    B0 = t0(b * 16); st = lambda k: t0(b * 16 + k)
    cheio = s in ('refrao', 'refrao2', 'final', 'buzinaco')
    motor(B0, BAR + 0.05, 0.7 if s in ('intro', 'ponte', 'fim') else 0.35, subindo=1 if s == 'serra' else 0)
    if s == 'intro':   # o rádio chiando, o motor subindo a serra, a sanfona entra sozinha e a buzina abre a música
        if b == 0: chiado(B0, BAR * 1.4, 1.2); pad(B0, [m + 12 for m in ac], int(BAR * 2 * SR), 0.6)
        if b == 1: radio_bip(st(9) + int(0.45 * SR))
        if b >= 2:
            riff(b, b - 2, 0.9)
            for k in range(16): triangulo(st(k), aberto=k % 4 == 2, g=0.6 + 0.2 * (b - 2))
            if b == 3: zabumba(st(0)); zabumba(st(3), 0.8); zabumba(st(8)); zabumba(st(11), 0.8); riser(B0, BAR, 0.9); virada(st(8), 0.7)
        if b == 2: buzinaco(B0, [55, 58, 62], 0.9, 1.0)
        continue
    if s == 'fim':
        if b == 64:
            kick(B0, 1.2); zabumba(B0, 1.2); prato(B0, 1.3); guitarra(B0, raiz, int(BAR * SR * 0.6), 1.3)
            sanfona(B0, [m + 12 for m in ac] + [ac[0] + 24], int(BAR * SR * 0.6), 1.6, dist=0.6)
            buzinaco(st(12), [55, 58, 62, 67], 1.6, 1.2); radio_bip(st(10))
        continue
    if s == 'ponte':   # a Mari conta do pai ("Foi por isso que eu batizei ela de Saudade."): só sanfona, pad e o vapor
        pad(B0, [m + 12 for m in ac], int(BAR * SR), 1.0)
        sanfona(B0, [m + 12 for m in ac], int(BAR * SR * 0.95), 0.9, fole=True, pan=0.0)
        if b == 33: riff(b, 0, 0.7); vapor(B0, BAR, 0.8)
        if b >= 34:
            for k in (0, 8): zabumba(st(k), 0.8)
            for k in (4, 12): caixa(st(k), 0.6)
            for k in range(0, 16, 2): triangulo(st(k), aberto=k % 4 == 2, g=0.6)
            baixo(B0, raiz, int(BAR * SR * 0.48)); baixo(st(8), raiz + 7, int(BAR * SR * 0.48))
        if b == 35: riser(B0, BAR, 1.2); virada(st(8))
        continue
    if s == 'prep' and b == 15:   # "Segura, Brasil!" no rádio: bateria parada, só a guitarra segurando e a virada no fim
        guitarra(B0, raiz, int(BAR * SR * 0.95), 0.9); riser(B0, BAR, 1.4); virada(st(8), 1.1)
        for k in range(0, 16, 4): chimbal(st(k), 0.8)
        continue
    # groove de baixo
    baiao(b, ac, raiz, cheio)
    if s in ('refrao', 'refrao2', 'final', 'prep', 'serra'):   # rock de estrada por cima: caixa no 2 e no 4, guitarra
        for k in (4, 12): caixa(st(k), 1.0 if cheio else 0.8)
        for k in range(0, 16, 2): chimbal(st(k), 0.8 if k % 4 else 1.0, aberto=k % 8 == 6 and cheio)
        for k in (0, 8): kick(st(k), 0.8)
        for k, ln in ((0, 3), (3, 3), (6, 2), (8, 3), (11, 3), (14, 2)):
            guitarra(st(k), raiz, int(ln * STEP * SR * 0.95), 1.0 if cheio else 0.7, abafada=not cheio)
    if s == 'buzinaco':   # piseiro: bumbo nos 4 tempos, palma no 2 e 4, teclado e sanfona distorcida no riff
        for k in (0, 4, 8, 12): kick(st(k), 1.0)
        for k in (4, 12): clap(st(k), 0.9)
        for k in (2, 6, 10, 14): chimbal(st(k), 1.0, aberto=True)
        if VOZ.get(b, ('',))[0] == 'K': riff(b, b, 0.55, dist=0.5, teclas=True)
    if s == 'verso' and b in (7, 11): virada(st(12), 0.5)
    if s == 'serra' and b % 2 == 0: buzinaco(B0, [m + 12 for m in ac[:2]], 0.35, 0.6)   # buzina avisando na curva
    if b == ini(s) or (cheio and (b - ini(s)) % 4 == 0): prato(B0, 1.0 if cheio else 0.6)
    if b in (23, 43, 55): riser(B0, BAR, 0.9)
    if s in ('refrao', 'refrao2', 'final'):   # a sanfona distorcida dobra o gancho de quem canta
        q, ns = VOZ.get(b, ('', []))
        for stp, ln, m in ns: sanfona(st(stp), [m + (12 if q == 'K' else 0)], int(ln * STEP * SR * 0.85), 1.2, dist=0.7, pan=-0.35)
    # buzina do bitrem em cima das notas de buzina do BF (acorde: nota, terça/quinta do acorde)
    if b in VOZ:
        for stp, ln, m in VOZ[b][1]:
            if b * 16 + stp in BUZINAS:
                cand = sorted({c % 12 for c in ac}); alvo = [m - 12] + [m - 12 - ((m - c) % 12) for c in cand if (m - c) % 12 not in (0,)][:2]
                buzinaco(st(stp), alvo, max(0.3, ln * STEP * 1.1), 1.0); SEC_BUZ.append(b * 16 + stp)
inst = np.stack([L, R], 1)
def reverb(x, seg=1.2, mix=0.1):
    n = int(seg * SR); t = np.arange(n) / SR; ir = np.stack([lp(noise(n), 6000) * np.exp(-t * 4.5), lp(noise(n), 6000) * np.exp(-t * 4.5)], 1)
    wet = np.stack([ss.fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in range(2)], 1); wet /= np.abs(wet).max() + 1e-9
    return x + mix * wet * np.abs(x).max()
inst = reverb(inst, 1.1, 0.09); inst = hp(inst.T, 28).T
inst = inst + 0.4 * hp(inst.T, 5000).T
inst = np.tanh(inst / np.abs(inst).max() * 1.6); inst = inst / np.abs(inst).max() * 0.92

# ---------------- vozes ----------------
FONTES = os.path.join(AQ, 'chromatic', 'fontes')
MR = {i: Fala(*sf.read(os.path.join(FONTES, f'mari_fala{i:02d}.wav')), nome=f'fala{i:02d}') for i in range(1, 15)}
PAL = json.load(open(os.path.join(FONTES, 'mari_origem.json')))
# 1 Câmbio 2 Dutra 3 Rainha 4 Segura 5 Brasil 6 escuta 7 padrinho 8 Saudade 9 Serra 10 Sobe 11 açaí 12 curva 13 nunca 14 fervendo
CURTA = [2, 9, 10, 1, 13]
MEDIA = [3, 6, 8, 11, 12, 13]
LONGA = [4, 5, 7, 8, 14, 1]
GANCHO = {16: 4, 17: 5, 20: 8, 21: 1, 36: 4, 37: 5, 40: 8, 41: 1, 56: 4, 58: 5, 60: 8, 62: 1}   # 1ª palavra dos compassos do refrão
def palavra(nt, i, primeira):
    if primeira and nt['bar'] in GANCHO: return GANCHO[nt['bar']]
    grupo = LONGA if nt['len'] >= 4 else MEDIA if nt['len'] >= 3 else CURTA
    perto = sorted(grupo, key=lambda k: abs(MR[k].midi - nt['midi']))[:3]   # mexe pouco no tom
    return perto[i % len(perto)]
VP = np.zeros(N); VO = np.zeros(N); ultimo_bar = None
bf_ord = sorted([n for n in NOTAS if n['quem'] == 'B'], key=lambda n: n['step'])
for i, nt in enumerate(NOTAS):
    q = nt['quem']; nt['t'] = round(nt['step'] * STEP * 1000, 3); nt['dur'] = round(nt['len'] * STEP * 1000, 3)
    if q == 'B':
        curta = nt['len'] <= 2 and not nt.get('bend')
        dur = nt['len'] * STEP * (0.8 if curta else 0.97)   # staccato só nas curtas sem bend
        y = voz_bf.canta(nt['midi'], dur, nt.get('bend'), nt.get('prox')); a = t0(nt['step']) - int(0.010 * SR)
    else:
        primeira = ultimo_bar != nt['bar']; ultimo_bar = nt['bar']
        k = palavra(nt, i, primeira); F = MR[k]; nt['sil'] = PAL[f'fala{k:02d}']['palavra']
        dur = nt['len'] * STEP * (0.92 if nt['len'] == 1 else 0.96)
        y = F.canta(nt["midi"], dur + F.lead, k=0.05, bend=nt.get('bend'), prox=nt.get('prox'))
        a = t0(nt['step']) - int(F.forte(y) * SR)   # a parte forte da palavra cai em cima da batida
    y = y / (np.sqrt(np.mean(y[:int(min(len(y), 0.15 * SR))] ** 2)) + 1e-6) * 0.16
    dst = VP if q == 'B' else VO; a = max(a, 0); y = y[:N - a]; dst[a:a + len(y)] += y
# falas inteiras da Mari, pelo rádio PX, nas pausas
def radio(y):   # voz de rádio: banda de telefone + um tico de saturação
    return np.tanh(bp(y, 320, 3400) * 3) / 3 * 0.8 + 0.25 * y
FALAS = [('Cambio, Dutra. Aqui e a Rainha.', 'ep03/vozes/m01.mp3', 0.0, 2.23, 1 * 16 + 0),
         ('Segura, Brasil!', 'ep03/vozes/m11.mp3', 0.07, 1.63, 15 * 16 + 0),
         ('Foi por isso que eu batizei ela de Saudade.', 'ep03/vozes/m12.mp3', 3.80, 6.15, 32 * 16 + 2),
         ('Cambio.', 'ep03/vozes/m01.mp3', 0.0, 0.51, 64 * 16 + 4)]
FALAS_T = []
for txt, f, a_, b_, stp in FALAS:
    y = le_audio(f, a_, b_); fd = int(0.01 * SR); y[:fd] *= np.linspace(0, 1, fd); y[-fd * 3:] *= np.linspace(1, 0, fd * 3)
    y = radio(y); y = y / (np.sqrt(np.mean(y ** 2)) + 1e-6) * 0.14; a = t0(stp); VO[a:a + len(y)] += y[:N - a]
    FALAS_T.append(dict(texto=txt, t=round(stp * STEP * 1000), dur=round(len(y) / SR * 1000)))
def voz_final(v, pan, cor_radio=0.0):
    v = hp(v, 70)
    if cor_radio: v = v * (1 - cor_radio) + cor_radio * np.tanh(bp(v, 300, 3800) * 2.5) / 2.5 * 1.6
    v = np.tanh(v * 1.3) / 1.3; s2 = np.stack([v * (1 - pan * 0.3), v * (1 + pan * 0.3)], 1); s2 = reverb(s2, 0.9, 0.12)
    return s2 / (np.abs(s2).max() + 1e-9) * 0.85
vp = voz_final(VP, 0.1); vo = voz_final(VO, -0.1, cor_radio=0.3)
fimN = int((64 * BAR + 3.2) * SR)
for nome, x in [('Inst', inst), ('Voices-Player', vp), ('Voices-Opponent', vo)]:
    x = x[:fimN].copy(); f = int(0.05 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None]; sf.write(f'{OUT}/{nome}.wav', x.astype(np.float32), SR)
mix = inst[:fimN] * 0.8 + vp[:fimN] * 0.55 + vo[:fimN] * 0.62; sf.write(f'{OUT}/mix_previa.wav', (mix / np.abs(mix).max() * 0.95).astype(np.float32), SR)
json.dump(dict(bpm=BPM, step_ms=STEP * 1000, compassos=NBARS, secoes=SECOES, notas=NOTAS, curvas=CURVAS, falas=FALAS_T,
               buzinas=sorted(BUZINAS), cantor={str(b): VOZ[b][0] for b in VOZ}), open(f'{OUT}/notas.json', 'w'), ensure_ascii=False)
dur_s = fimN / SR; nb = sum(1 for n in NOTAS if n['quem'] == 'B')
print('ok', len(NOTAS), 'notas', round(dur_s, 1), 's | %.2f notas/s | BF' % (len(NOTAS) / dur_s), nb, '| buzinas', len(BUZINAS),
      '| bends BF', sum(1 for n in NOTAS if n['quem'] == 'B' and n.get('bend')), 'Mari', sum(1 for n in NOTAS if n['quem'] == 'K' and n.get('bend')))
