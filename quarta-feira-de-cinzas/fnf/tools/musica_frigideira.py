# "Frigideira" — Vó Zefa vs Boyfriend (música 5 da expansão "Pela Dutra", Semana 2 "Dutra")
# Xote e forró acelerado com eletrônico, 155 BPM, lá menor. Dentro do baú do caminhão frigorífico "BOI BOM", na doca
# de carga do shopping de Resende, de porta aberta pro amanhecer (Ep. 5 "Frigideira de Ferro"). "Quem canta não congela."
# Renderiza build/musica_frigideira/: Inst.wav, Voices-Player.wav (BF), Voices-Opponent.wav (Zefa) e notas.json
#  - Zefa: chromatic MODO VOGAIS (sorteado): só a, e, i, o, u, tiradas das falas dela (LAta, Ele, soZInho, ROUba, O mundo).
#    Cada nota canta a vogal da sílaba da letra da música (ela "cantarola" a letra só com as vogais), reta (k=0) e sem
#    o timbre acompanhar o tom (formante=0), como manda o PROMPT_CHROMATIC.md
#  - falas inteiras da Zefa (vozes da série): "Sai pra lá, COISA RUIM!" (intro e arrasta-pé) e, na ponte gelada,
#    "Na seca de oitenta e três, todo mundo roubava de todo mundo."
#  - BF: voz nova (tools/voz_bf.py), com sobe/cai/desliza/onda só em alguns momentos
#  - PÁ!: a frigideira de ferro (sfx/pa.mp3 da série) vira percussão, num tom um pouco diferente a cada golpe;
#    nas notas PÁ! do BF ela bate junto (mecânica: acertou = zumbi leva frigideirada e o gelo quebra)
#  - FRIO: no fim dos ditados a música "congela" (tape stop) e a ponte é lenta, só sanfona, motor de frio e gelo
#    estalando; no arrasta-pé o baú "esquenta" (no jogo a luz fica quente e o gelo derrete)
import sys, os, json, subprocess, unicodedata, numpy as np, soundfile as sf
from scipy import signal as ss
sys.path.insert(0, os.path.dirname(__file__)); from chromatic import Fala, hz, nivela
import voz_bf

SR = 44100; BPM = 155; STEP = 60 / BPM / 4; BAR = STEP * 16
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RAIZ = os.path.join(AQ, '..')
OUT = os.path.join(AQ, 'build', 'musica_frigideira'); os.makedirs(OUT, exist_ok=True)
NBARS = 72; N = int((NBARS * BAR + 3) * SR)
rng = np.random.default_rng(155)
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
SECOES = [('intro', 0, 4), ('verso', 4, 12), ('prep', 12, 16), ('refrao', 16, 24), ('ditados', 24, 32), ('frio', 32, 38),
          ('refrao2', 38, 46), ('arrasta', 46, 58), ('final', 58, 66), ('agua', 66, 70), ('fim', 70, 72)]
def secao(b): return next(n for n, a, z in SECOES if a <= b < z)
def ini(s): return next(a for n, a, z in SECOES if n == s)
ACORDE = {'Am': [45, 48, 52], 'G': [43, 47, 50], 'F': [41, 45, 48], 'E': [40, 44, 47], 'Dm': [38, 41, 45], 'D': [38, 42, 45], 'C': [36, 40, 43]}
VERSO = ['Am', 'G', 'F', 'E']; REFRAO = ['F', 'G', 'E', 'Am']; PREP = ['Dm', 'E', 'Dm', 'E']; DITADO = ['Am', 'D', 'Am', 'E']; FRIO = ['Am', 'F', 'Dm', 'E', 'Dm', 'E']; AGUA = ['Am', 'D', 'E', 'Am']
def acorde(b):
    s = secao(b); k = (b - ini(s)) % 4
    if s in ('intro', 'verso', 'arrasta'): return VERSO[k]
    if s == 'prep': return PREP[k]
    if s in ('refrao', 'refrao2', 'final'): return REFRAO[k]
    if s == 'ditados': return DITADO[k]
    if s == 'agua': return AGUA[k]
    if s == 'frio': return FRIO[b - ini(s)]
    return 'Am'

# ---------------- melodias (16 semicolcheias por compasso; altura já na voz de quem canta) ----------------
# Zefa: A3–A4 (as vogais dela têm tom natural F3–E4). BF: E4–A5. Xote no verso (3+1 e 4), baião no refrão (3+3+2).
# verso (Am G F E): a Vó canta no Lá e no Sol (compassos 4-5 e 8-9), o BF responde no Fá e no Mi (6-7 e 10-11)
K_V = ["A3/3 C4/1 E4/4 D4/2 C4/2 B3/4", "B3/3 D4/1 G4/4 F4/2 E4/2 D4/4",
       "C4/3 E4/1 A4/4 G4/2 E4/2 C4/4", "B3/3 D4/1 G4/4 D4/2 B3/2 r/4"]
B_V = ["C5/3 C5/1 A4/2 F4/2 G4/2 A4/2 C5/4", "B4/3 G#4/1 E4/2 G#4/2 B4/4 r/4",
       "F5/3 E5/1 C5/2 A4/2 C5/2 E5/2 F5/4", "E5/3 D5/1 B4/2 G#4/2 B4/4 E5/4"]
# preparação (Dm E Dm E): Vó no Ré menor, BF no Mi; o compasso 15 é o "COISA RUIM!" picotado
K_P = ["D4/2 D4/1 F4/3 A4/2 G4/2 F4/2 D4/4", "F4/2 F4/1 A4/3 F4/2 E4/2 D4/2 A3/4"]
B_P = ["B4/2 B4/1 E5/3 G#5/2 E5/2 D5/2 B4/4"]
K_R = ["C4/2 C4/2 F4/3 E4/1 F4/2 A4/2 G4/4", "D4/2 D4/2 G4/3 F4/1 G4/2 B4/2 A4/4",
       "B3/2 B3/2 E4/3 D4/1 E4/2 G#4/2 B4/4", "A4/3 E4/3 C4/2 A3/4 r/4"]
B_R = ["A4/2 A4/2 C5/3 A4/1 C5/2 F5/2 E5/4", "B4/2 B4/2 D5/3 B4/1 D5/2 G5/2 D5/4",
       "G#4/2 G#4/2 B4/3 G#4/1 B4/2 E5/2 B4/4", "C5/3 B4/3 A4/2 E5/2 r/2 A5/2 r/2"]   # o A5 no passo 12 é o PÁ!
# ditados: a Vó puxa (1 compasso) e o BF responde com o PÁ! no fim (como na luta do Ep. 5: um ditado pra cada pancada)
K_D = {24: "E4/2 E4/2 A4/2 G4/2 E4/2 C4/2 A3/4",                  # Quem com ferro fere...
       26: "C4/1 D4/1 E4/2 E4/2 G4/2 A4/2 G4/2 E4/4",             # Devagar se vai ao longe...
       28: "A4/2 A4/1 G4/1 E4/2 E4/2 D4/2 C4/2 D4/1 E4/3",        # Água mole em pedra dura...
       30: "E4/2 E4/2 E4/2 D4/2 C4/2 B3/2 A3/4"}                  # Ouro no pescoço...
B_D = {25: ("F#4/2 A4/2 D5/2 C5/2 A4/2 r/2 D5/2 r/2", [12]),
       27: ("G#4/2 B4/2 E5/2 D5/2 B4/2 r/2 E5/2 r/2", [12]),
       29: ("F#4/2 A4/2 D5/2 r/2 D5/2 D5/2 D5/2 r/2", [8, 10, 12]),   # PÁ! PÁ! PÁ! (tanto bate até que fura)
       31: ("G#4/2 B4/2 E5/2 D5/2 B4/2 E5/2 r/4", [10])}   # depois do PÁ! a música congela (tape stop)
# ponte gelada: o BF sozinho, devagar, a voz tremendo de frio (onda) e caindo
B_FRIO = ["F5/6 E5/2 D5/8", "B4/6 C5/2 B4/4 G#4/4"]
# água mole em pedra dura... tanto bate até que fura!
K_A = {66: "A4/2 A4/1 G4/1 E4/2 E4/2 D4/2 C4/2 D4/1 E4/3", 68: "E4/2 E4/2 G#4/2 A4/2 G#4/2 E4/2 B3/1 D4/1 E4/2"}
B_A = {67: ("F#4/2 A4/2 D5/2 r/2 D5/2 D5/2 D5/2 r/2", [8, 10, 12]), 69: ("A4/2 C5/2 E5/2 A5/8 r/2", [6])}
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

VOZ = {}; PA = set()
def poe(b, quem, txt, dens=False, fr=False, pa=()):
    n = compasso(txt); n = forro(n) if fr else n; n = densa(n) if dens else n; VOZ[b] = (quem, n)
    if pa == 'ultima': pa = [n[-1][0]]   # o PÁ! na última nota do compasso
    for st in pa: PA.add(b * 16 + st)
for i in range(4): poe(4 + i // 2 * 4 + i % 2, 'K', K_V[i], dens=i % 2 == 1); poe(6 + i // 2 * 4 + i % 2, 'B', B_V[i], dens=i % 2 == 1)  # 4,5 K | 6,7 B | 8,9 K | 10,11 B
poe(12, 'K', K_P[0], dens=True); poe(13, 'B', B_P[0], dens=True); poe(14, 'K', K_P[1], dens=True)   # 15: "COISA RUIM!" picotado
for k in (16, 20):
    for i in range(2): poe(k + i, 'K', K_R[(k - 16 + i) % 4], fr=True, dens=i == 1); poe(k + 2 + i, 'B', B_R[(k - 14 + i) % 4], fr=True, dens=i == 1, pa=[12] if i == 1 else ())
for b, t in K_D.items(): poe(b, 'K', t)
for b, (t, pa) in B_D.items(): poe(b, 'B', t, pa=pa)
FR, R2, AR, FI = ini('frio'), ini('refrao2'), ini('arrasta'), ini('final')
poe(FR + 4, 'B', B_FRIO[0]); poe(FR + 5, 'B', B_FRIO[1])   # (a Vó fala nos compassos 32-34)
for k in (R2, R2 + 4):
    for i in range(2): poe(k + i, 'K', K_R[i], dens=True); poe(k + 2 + i, 'B', B_R[2 + i], dens=True, pa=[12] if i == 1 else ())
for j, k in enumerate((AR, AR + 4, AR + 8)):   # arrasta-pé: o verso em dobro, o baú esquentando; o BF fecha a frase com um PÁ!
    for i in range(2):
        poe(k + i, 'K', K_V[(j == 1) * 2 + i], dens=True)
        poe(k + 2 + i, 'B', B_V[(j > 0) * 2 + i], dens=True, pa='ultima' if i == 1 else ())
for i in range(8): poe(FI + i, 'K' if i % 2 == 0 else 'B', (K_R if i % 2 == 0 else B_R)[i % 4], dens=True, pa=[12] if i % 4 == 3 else ())
for b, t in K_A.items(): poe(b, 'K', t)
for b, (t, pa) in B_A.items(): poe(b, 'B', t, pa=pa)
NOTAS = []
for b in sorted(VOZ):
    q, ns = VOZ[b]
    for st, ln, m in ns: NOTAS.append(dict(quem=q, bar=b, step=b * 16 + st, len=ln, midi=m))
def afina(n):
    """nota fora do acorde/escala vai pro tom do acorde mais perto (lá menor; G# no Mi, F# no Ré dórico)"""
    ac = [m % 12 for m in ACORDE[acorde(n['bar'])]]; ok = {9, 11, 0, 2, 4, 5, 7} | set(ac)
    if 8 in ac: ok -= {7}
    if 6 in ac: ok -= {5}
    pc = n['midi'] % 12; perto = min(min((pc - c) % 12, (c - pc) % 12) for c in ac)
    if pc in ok and not (n['len'] >= 3 and perto == 1): return
    n['midi'] = [n['midi'] + d for d in (0, -1, 1, -2, 2, -3, 3) if (n['midi'] + d) % 12 in ac][0]
for n in NOTAS:
    if n['step'] not in PA: afina(n)
for n in NOTAS: n['pa'] = n['quem'] == 'B' and n['step'] in PA
assert len(PA) == sum(n['pa'] for n in NOTAS), 'PÁ! sem nota do BF'

# ---------------- a letra da Zefa (ela canta só as vogais de cada sílaba) ----------------
LETRA = [((4, 12), 'Ô menino, vem cá, que a vó vai te mostrar: quem canta não congela, quem dança vai suar. '
                   'Frigideira na mão, chinela no pé, o frio que se cuide, que a vó tá de pé!'),
         ((12, 16), 'Segura, menino, que agora vai ferver! Segura, menino, que a vó vai bater!'),
         ((16, 24), 'Frigideira, frigideira, pá! Quem dança com a vó, dança no chão! Frigideira, frigideira, pá! Quem canta com a vó não perde o tom!'),
         ((24, 25), 'Quem com ferro fere'), ((26, 27), 'Devagar se vai ao longe'), ((28, 29), 'Água mole em pedra dura'),
         ((30, 31), 'Ouro no pescoço e nada'),
         ((38, 46), 'Frigideira, frigideira, pá! Quem dança com a vó, dança no chão! Frigideira, frigideira, pá! Quem canta com a vó não perde o tom!'),
         ((46, 58), 'Arrasta o pé, menino, arrasta o pé, que o baú esquentou e o gelo virou café! Ô menino, vem cá, que a vó vai te mostrar: '
                    'quem canta não congela, quem dança vai suar.'),
         ((58, 66), 'Frigideira, frigideira, pá! Quem dança com a vó, dança no chão! Frigideira, frigideira, pá! Quem canta com a vó não perde o tom!'),
         ((66, 67), 'Água mole em pedra dura'), ((68, 69), 'tanto bate até que fura')]
def vogais(txt):
    """a vogal de cada sílaba: 'quem' -> e, 'não' -> a, 'dia' -> i a, 'vai' -> a, 'água' -> a a"""
    s = ''.join(c for c in unicodedata.normalize('NFD', txt.lower()) if unicodedata.category(c) != 'Mn')
    s = s.replace('qua', 'qa').replace('gua', 'ga').replace('que', 'qe').replace('qui', 'qi').replace('gue', 'ge').replace('gui', 'gi')
    out, i = [], 0
    while i < len(s):
        if s[i] not in 'aeiou': i += 1; continue
        j = i
        while j < len(s) and s[j] in 'aeiou': j += 1
        g = s[i:j]
        while g:
            if len(g) >= 2 and g[1] in 'iu' and g[0] != g[1] and g[:2] not in ('iu',): out.append(g[0]); g = g[2:]   # ai, ei, oi, ou, au, eu, ui: uma sílaba
            elif len(g) >= 2 and g[:2] in ('ao', 'ae', 'oe') and (j - i == 2): out.append(g[0]); g = g[2:]            # ão, ãe, õe
            else: out.append(g[0]); g = g[1:]
        i = j
    return out
for (a, z), txt in LETRA:
    vs = vogais(txt); k = 0
    for n in NOTAS:
        if n['quem'] == 'K' and a <= n['bar'] < z: n['vogal'] = vs[k % len(vs)]; k += 1
for n in NOTAS:
    if n['quem'] == 'K': assert 'vogal' in n, n
# bends ("voz alta e baixa"): só em alguns momentos, no máximo um por compasso
nb_b = voz_bf.marca_bends(NOTAS, 'B', lambda b: secao(b) in ('refrao', 'frio', 'refrao2', 'final', 'agua') or (secao(b) in ('verso', 'arrasta') and b % 4 == 3))
nb_k = voz_bf.marca_bends(NOTAS, 'K', lambda b: secao(b) in ('refrao', 'refrao2', 'final') and b % 4 < 2)
for n in NOTAS:
    if n['quem'] == 'B' and secao(n['bar']) == 'frio' and n['len'] >= 6: n['bend'] = 'onda' if n['step'] % 16 == 0 and n['bar'] == FR + 4 else 'cai'
    if n.get('pa') and n.get('bend') in ('onda', 'desliza'): n['bend'] = 'cai' if n['len'] >= 3 else None
    if n.get('bend') is None: n.pop('bend', None)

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
def serra(f, n, K=30):
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, (n,))) / SR; K = max(1, min(K, int(14000 / np.max(f))))
    return sum(np.sin(k * ph) / k for k in range(1, K + 1)) * 0.6
def quadrada(f, n, duty=0.5):
    ph = np.cumsum(np.broadcast_to(f, (n,))) / SR; x = np.where((ph % 1) < duty, 1.0, -1.0) - (2 * duty - 1); return lp(x, 9000, 1)
def le_audio(f, a=0, b=None):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(RAIZ, f), '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    return x[int(a * SR):int(b * SR) if b else None]

# --- bateria de forró (zabumba, bacalhau, triângulo) + eletrônica (bumbo, palma, chimbal) ---
def zabumba(at, g=1.0, grave=True):
    n = int(0.5 * SR); t = np.arange(n) / SR; f = (60 if grave else 84) + 55 * np.exp(-t * 25); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * (7 if grave else 12)) + 0.25 * lp(noise(n), 900) * np.exp(-t * 40)
    add(np.tanh(1.5 * x), at, -0.05, 0.5 * g)
    dn = min(int(0.2 * SR), N - at)
    if dn > 0: DUCK[at:at + dn] = np.minimum(DUCK[at:at + dn], 1 - 0.55 * np.exp(-np.arange(dn) / SR * 14))
def bacalhau(at, g=1.0):
    n = int(0.06 * SR); t = np.arange(n) / SR
    x = bp(noise(n), 1500, 6000) * np.exp(-t * 90) + 0.5 * np.sin(2 * np.pi * 420 * t) * np.exp(-t * 70); add(x, at, 0.2, 0.25 * g)
def triangulo(at, aberto=False, g=1.0):
    n = int((0.45 if aberto else 0.05) * SR); t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f, a in ((1280, 0.5), (2950, 1), (4150, 0.7), (5390, 0.5), (7720, 0.35)))
    add(x * np.exp(-t * (6 if aberto else 75)) * (1 - np.exp(-t * 3000)), at, 0.45, 0.045 * g)
def kick(at, g=1.0):
    n = int(0.4 * SR); t = np.arange(n) / SR; f = 46 + 115 * np.exp(-t * 30); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.tanh(1.8 * (np.sin(ph) * np.exp(-t * 6.5) + 0.3 * noise(n) * np.exp(-t * 350))); add(x, at, 0, 0.55 * g)
    dn = min(int(0.26 * SR), N - at)
    if dn > 0: DUCK[at:at + dn] = np.minimum(DUCK[at:at + dn], 1 - 0.8 * np.exp(-np.arange(dn) / SR * 12))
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
def riser(at, dur, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = 200 * 2 ** (4 * t / dur)
    x = serra(f, n, 10) * 0.4 + hp(noise(n), 2500) * (t / dur); add(lp(x, 7000) * (t / dur) ** 1.6, at, 0, 0.1 * g)

# --- harmonia: sanfona (limpa e "gelada"), baixo de forró, pluck eletrônico, pad ---
def palheta(f, n): return 0.6 * quadrada(f, n, 0.28) + 0.5 * serra(f, n, 20)
def sanfona(at, notas, n, g=1.0, dist=0.0, pan=-0.25, fole=True):
    t = np.arange(n) / SR; x = np.zeros(n)
    for m in notas:
        for dc in (-9, 0, 9): x += palheta(hz(m) * 2 ** (dc / 1200), n)
    x = bp(x, 250, 6500) + 0.6 * bp(x, 900, 2600)
    if dist: x = np.tanh(x * (1 + 6 * dist)) / np.tanh(1 + 6 * dist); x = lp(x, 5200)
    e = env(n, 0.012, 0.06, 0.85, 0.04) * ((1 + 0.06 * np.sin(2 * np.pi * 5.5 * t)) if fole else 1)
    add(x * e, at, pan, 0.03 * g / max(1, len(notas)) ** 0.5, duck=0.35)
def baixo(at, m, n, g=1.0):
    t = np.arange(n) / SR; x = serra(hz(m), n, 18) + 0.6 * np.sin(2 * np.pi * hz(m) * t)
    fc = 300 + 2200 * np.exp(-t * 18); y = np.zeros(n); blk = 256
    for i in range(0, n, blk): y[i:i + blk] = lp(x[max(0, i - 1024):i + blk], fc[i])[-len(x[i:i + blk]):]
    add(np.tanh(1.6 * y) * env(n, 0.003, 0.1, 0.75, 0.03), at, 0, 0.26 * g, duck=0.55)
def sub808(at, m, n, g=1.0):   # sub eletrônico por baixo do baixo (arrasta-pé)
    t = np.arange(n) / SR; f = hz(m) * (1 + 0.5 * np.exp(-t * 40)); x = np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f) / SR))
    add(lp(x, 400) * env(n, 0.003, 0.15, 0.7, 0.05), at, 0, 0.22 * g, duck=0.3)
def pluck(at, m, n, g=1.0, pan=0.3):   # pluck de sintetizador gelado (eletrônico), com eco
    t = np.arange(n) / SR; x = serra(hz(m), n, 16) + 0.5 * serra(hz(m) * 1.006, n, 16)
    fc = 900 + 5000 * np.exp(-t * 22); y = np.zeros(n); blk = 256
    for i in range(0, n, blk): y[i:i + blk] = lp(x[max(0, i - 1024):i + blk], fc[i])[-len(x[i:i + blk]):]
    y = y * np.exp(-t * 7)
    for k, (dl, pp) in enumerate(((0, pan), (3, -pan), (6, pan))): add(y * 0.5 ** k, at + t0(dl), pp, 0.06 * g, duck=0.5)
def pad(at, notas, n, g=1.0):
    x = sum(serra(hz(m) * (1 + d), n, 12) for m in notas for d in (-0.005, 0.005)); add(lp(x, 1800) * env(n, 0.25, 0.3, 0.8, 0.3), at, 0, 0.035 * g, duck=0.7)

# --- o frigorífico: a frigideira (PÁ!), o motor de frio, o gelo estalando, a vó picotada ---
PA_SAMPLE = le_audio('sfx/pa.mp3', 0.0, 1.2); PA_SAMPLE[-int(0.2 * SR):] *= np.linspace(1, 0, int(0.2 * SR))
def pa(at, g=1.0, st=None):
    """a frigideira de ferro: um tom diferente a cada golpe (reamostrada de -2 a +2 semitons) + o "tóim" do ferro"""
    st = rng.uniform(-2, 2) if st is None else st; r = 2 ** (st / 12)
    x = np.interp(np.arange(0, len(PA_SAMPLE) - 1, r), np.arange(len(PA_SAMPLE)), PA_SAMPLE)
    n = len(x); t = np.arange(n) / SR; base = 310 * r
    ferro = sum(a * np.sin(2 * np.pi * base * k * t + rng.uniform(0, 6)) * np.exp(-t * d) for k, a, d in ((1, 0.5, 9), (2.76, 0.35, 12), (5.4, 0.25, 18), (8.9, 0.15, 26)))
    add(np.tanh(1.4 * (x / (np.abs(x).max() + 1e-9) + 0.25 * ferro)), at, 0.05, 0.42 * g)
def motor_frio(at, dur, g=1.0):   # a unidade de frio do baú (ronco de compressor + ventoinha)
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((60, 0.5), (120, 0.35), (180, 0.15), (240, 0.08)))
    x = x * (1 + 0.15 * np.sin(2 * np.pi * 0.7 * t)) + 0.6 * bp(noise(n), 300, 1400) * (1 + 0.3 * np.sin(2 * np.pi * 11 * t))
    add(x * env(n, 0.5, 0.1, 1, 0.6), at, -0.2, 0.05 * g)
def gelo(at, dur, dens=6, g=1.0):   # gelo estalando (estalos curtos e agudos, espalhados)
    for _ in range(int(dens * dur)):
        a = at + int(rng.uniform(0, dur) * SR); n = int(rng.uniform(0.01, 0.05) * SR); t = np.arange(n) / SR
        add(bp(noise(n), 2500, 9000) * np.exp(-t * rng.uniform(80, 200)), a, rng.uniform(-0.8, 0.8), 0.12 * g * rng.uniform(0.4, 1))
def quebra_gelo(at, g=1.0):   # o gelo quebrando (estalo grande + caquinhos)
    n = int(0.9 * SR); t = np.arange(n) / SR
    add(bp(noise(n), 1200, 9000) * np.exp(-t * 9) * (1 + 0.8 * (noise(n) > 2.2)), at, 0, 0.3 * g); gelo(at + int(0.05 * SR), 0.6, 30, 0.9 * g)
def sopro(at, dur, g=1.0):   # vento gelado (ruído filtrado subindo e descendo)
    n = int(dur * SR); t = np.arange(n) / SR; x = noise(n); y = np.zeros(n); blk = 512
    for i in range(0, n, blk): fc = 500 + 900 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.3 * t[i])); y[i:i + blk] = bp(x[max(0, i - 2048):i + blk], fc, fc * 2.2)[-len(x[i:i + blk]):]
    add(y * env(n, 0.6, 0.1, 1, 0.8), at, 0.3, 0.05 * g)
FALA_PRA_LA = le_audio('ep02/vozes_v4/z02.mp3', 0.0, 1.95)   # "Sai pra lá, COISA RUIM!"
def picote(at, g=1.0):   # "COI-COI-COISA RUIM!" picotado (o "coisa ruim" começa em 1,04 s)
    s = FALA_PRA_LA[int(1.02 * SR):]; c = s[:int(STEP * 1.6 * SR)].copy(); f = int(0.004 * SR); c[:f] *= np.linspace(0, 1, f); c[-f * 3:] *= np.linspace(1, 0, f * 3)
    for k in range(2): add(c, at + t0(2 * k), 0, 0.55 * g)
    add(s, at + t0(4), 0, 0.55 * g)

RIFF = ["A4/1 C5/1 E5/1 A5/1 G5/2 E5/2 F5/1 E5/1 D5/2 C5/2 r/2", "G4/1 B4/1 D5/1 G5/1 F5/2 D5/2 E5/1 D5/1 C5/2 B4/2 r/2",
        "F4/1 A4/1 C5/1 F5/1 E5/2 C5/2 D5/1 C5/1 B4/2 A4/2 r/2", "E4/1 G#4/1 B4/1 E5/1 D5/2 B4/2 C5/1 B4/1 A4/2 G#4/2 r/2"]
def riff(b, k, g=1.0, dist=0.0, plk=False):
    for stp, ln, m in compasso(RIFF[k % 4]):
        sanfona(t0(b * 16 + stp), [m], int(ln * STEP * SR * 0.92), 1.6 * g, dist=dist, pan=-0.15)
        if plk: pluck(t0(b * 16 + stp), m + 12, int(ln * STEP * SR * 1.6), 0.8 * g)

def xote(b, ac, raiz, g=1.0):
    """o balanço do xote: zabumba grave no 1 e no 3, pancadinhas no "e" do 2 e do 4, sanfona arrastando o acorde"""
    st = lambda k: t0(b * 16 + k)
    for k in (0, 8): zabumba(st(k), 1.0 * g, grave=True)
    for k in (6, 14): zabumba(st(k), 0.7 * g, grave=False)
    for k in (4, 12): bacalhau(st(k), 1.0 * g)
    for k in range(0, 16, 2): triangulo(st(k), aberto=k % 8 == 4, g=(1.0 if k % 4 == 0 else 0.7) * g)
    for k, ln, iv in ((0, 3, 0), (3, 1, 0), (4, 4, 7), (8, 3, 0), (11, 1, 0), (12, 4, 12)): baixo(st(k), raiz + iv, int((ln * STEP - 0.01) * SR), g)
    for k, ln in ((2, 2), (6, 2), (10, 2), (14, 2)): sanfona(st(k), [m + 12 for m in ac], int(ln * STEP * SR * 0.9), 0.9 * g, pan=0.25)
def baiao(b, ac, raiz, cheio, g=1.0):
    """forró acelerado: zabumba (1, a do 1, 3, a do 3), bacalhau nos contratempos, triângulo nas 16ªs"""
    st = lambda k: t0(b * 16 + k)
    for k in (0, 3, 8, 11): zabumba(st(k), (1.0 if k in (0, 8) else 0.8) * g, grave=k in (0, 8))
    for k in (2, 6, 10, 14): bacalhau(st(k), 0.9 * g)
    for k in range(16): triangulo(st(k), aberto=k % 4 == 2, g=(1.0 if k % 4 == 2 else 0.6 if k % 2 else 0.85) * g)
    for k, ln, iv in ((0, 3, 0), (3, 3, 7), (6, 2, 12), (8, 3, 0), (11, 3, 7), (14, 2, 10)): baixo(st(k), raiz + iv, int((ln * STEP - 0.01) * SR), g)
    for k in (2, 6, 10, 14): sanfona(st(k), [m + 12 for m in ac], int(STEP * 1.6 * SR), (1.1 if cheio else 0.8) * g, dist=0.3 if cheio else 0, pan=0.25)

FIM_DITADOS = None
for b in range(NBARS):
    s = secao(b); ac = ACORDE[acorde(b)]; raiz = 33 + (ac[0] - 33) % 12
    B0 = t0(b * 16); st = lambda k: t0(b * 16 + k)
    cheio = s in ('refrao', 'refrao2', 'final', 'arrasta', 'agua')
    if s in ('intro', 'frio', 'verso', 'ditados'): motor_frio(B0, BAR + 0.05, 1.0 if s in ('intro', 'frio') else 0.5)
    if s == 'intro':   # o baú gelado: motor de frio, gelo estalando, a sanfona entra sozinha; a Vó grita e bate o PÁ!
        gelo(B0, BAR, 5); sopro(B0, BAR + 0.3, 0.8)
        if b == 0: pad(B0, [m + 12 for m in ac], int(BAR * 2 * SR), 0.6)
        if b == 1: riff(b, 0, 0.6)
        if b == 3:
            pa(B0, 1.3, 0); quebra_gelo(B0, 0.8); riff(b, 3, 0.9)
            for k in (4, 8, 11): zabumba(st(k), 0.8, grave=k != 11)
            for k in range(4, 16): triangulo(st(k), aberto=k % 4 == 2, g=0.8)
            riser(st(4), BAR * 0.75, 0.8)
        continue
    if s == 'fim':
        if b == ini('fim'):
            kick(B0, 1.2); zabumba(B0, 1.2); prato(B0, 1.3); pa(B0, 1.5, 0); quebra_gelo(st(2), 0.8)
            sanfona(B0, [m + 12 for m in ac] + [ac[0] + 24], int(BAR * SR * 0.6), 1.6, dist=0.5)
            for k, d in ((6, 2), (8, -2), (10, 0)): pa(st(k), 1.2, d)
        continue
    if s == 'frio':   # a ponte gelada: a música "congelou"; só sanfona lenta, pad, motor de frio e gelo estalando
        pad(B0, [m + 12 for m in ac], int(BAR * SR), 1.1); gelo(B0, BAR, 9, 1.2); sopro(B0, BAR + 0.3, 1.2)
        sanfona(B0, [m + 12 for m in ac], int(BAR * SR * 0.95), 0.8, fole=True, pan=0.0)
        if b >= FR + 3:   # o BF começa a cantar e o forró volta devagarinho (zabumba lenta, triângulo, arpejo gelado)
            for k in (0, 8): zabumba(st(k), 0.7)
            for k in range(0, 16, 4): triangulo(st(k), aberto=True, g=0.6)
            baixo(B0, raiz, int(BAR * SR * 0.48), 0.8); baixo(st(8), raiz + 7, int(BAR * SR * 0.48), 0.8)
            for k in range(8): pluck(st(2 * k), (ac + [ac[0] + 12, ac[2], ac[1], ac[0], ac[2]])[k] + 24, int(STEP * 2 * SR), 0.5)
        if b == FR + 5: riser(B0, BAR, 1.3)
        continue
    if s == 'prep' and b == 15:   # "COI-COI-COISA RUIM!" picotado, bateria parada e a virada
        sanfona(B0, [m + 12 for m in ac], int(BAR * SR * 0.95), 0.9, dist=0.4); picote(B0, 1.0); riser(B0, BAR, 1.4)
        for k in (12, 13, 14, 15): zabumba(st(k), 0.6 + 0.12 * (k - 12), grave=k % 2 == 0)
        continue
    if s == 'verso': xote(b, ac, raiz)
    else: baiao(b, ac, raiz, cheio)
    if s in ('refrao', 'refrao2', 'final', 'agua', 'arrasta', 'prep'):   # a parte eletrônica: bumbo, palma, chimbal, sub e o pluck gelado
        for k in ((0, 4, 8, 12) if s in ('arrasta', 'final', 'agua') else (0, 8)): kick(st(k), 0.9)
        for k in (4, 12): clap(st(k), 0.9 if cheio else 0.6)
        for k in range(2, 16, 4): chimbal(st(k), 1.0, aberto=cheio)
        if s in ('arrasta', 'final', 'agua'): sub808(B0, raiz + 12, int(BAR * SR * 0.48)); sub808(st(8), raiz + 12, int(BAR * SR * 0.48))
    if s in ('refrao', 'refrao2', 'final'):   # o pluck gelado faz arpejo do acorde (eletrônico por cima do forró)
        for k in range(0, 16, 2): pluck(st(k), ac[(k // 2) % 3] + 24 + 12 * (k // 6 % 2), int(STEP * 2 * SR), 0.7)
    if s == 'arrasta':   # arrasta-pé: o riff da sanfona distorcida com pluck, a vó picotada no 1º compasso
        if VOZ.get(b, ('',))[0] == 'K': riff(b, b, 0.55, dist=0.5, plk=True)
        if b == AR: add(FALA_PRA_LA[:int(0.9 * SR)], st(0) - int(0.02 * SR), 0, 0.5)   # "Sai pra lá!"
    if s == 'ditados':   # os ditados: sanfona e zabumba seca, e o PÁ! nas respostas do BF
        if VOZ.get(b, ('',))[0] == 'K': riff(b, b, 0.35)
    if s == 'verso' and b in (7, 11): riser(st(8), BAR / 2, 0.6)
    if b == ini(s) or (cheio and (b - ini(s)) % 4 == 0): prato(B0, 1.0 if cheio else 0.6)
    if b in (R2 - 1, AR - 1, FI - 1, ini('agua') - 1): riser(B0, BAR, 0.9)
    if s in ('refrao', 'refrao2', 'final', 'agua'):   # a sanfona distorcida dobra o gancho de quem canta
        q, ns = VOZ.get(b, ('', []))
        for stp, ln, m in ns: sanfona(st(stp), [m + (12 if q == 'K' else 0)], int(ln * STEP * SR * 0.85), 1.1, dist=0.6, pan=-0.35)
    if b in VOZ:   # a frigideira em cima de cada nota PÁ! do BF
        for stp, ln, m in VOZ[b][1]:
            if b * 16 + stp in PA: pa(st(stp), 1.0); kick(st(stp), 0.6)
    if s in ('refrao', 'refrao2', 'final') and (b - ini(s)) % 4 == 3: quebra_gelo(st(12), 0.5)
    if b == R2: pa(B0, 1.4, 1); quebra_gelo(B0, 1.2)   # a Vó quebra o gelo com o PÁ! e a música volta
inst = np.stack([L, R], 1)
# a música "congela" no fim dos ditados (tape stop no último tempo do compasso 31, logo depois do PÁ!)
a_, b_ = t0((FR - 1) * 16 + 12), t0(FR * 16); n_ = b_ - a_; r_ = np.linspace(1, 0, n_) ** 1.3; ph_ = np.cumsum(r_)
for c in range(2): inst[a_:b_, c] = np.interp(a_ + ph_, np.arange(len(inst)), inst[:, c]) * np.linspace(1, 0.2, n_)
def reverb(x, seg=1.2, mix=0.1, brilho=6000):
    n = int(seg * SR); t = np.arange(n) / SR; ir = np.stack([lp(noise(n), brilho) * np.exp(-t * 4.5), lp(noise(n), brilho) * np.exp(-t * 4.5)], 1)
    wet = np.stack([ss.fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in range(2)], 1); wet /= np.abs(wet).max() + 1e-9
    return x + mix * wet * np.abs(x).max()
inst = reverb(inst, 0.9, 0.08, 8000); inst = hp(inst.T, 28).T   # baú de metal: sala curta e brilhante
inst = inst + 0.4 * hp(inst.T, 5000).T
inst = np.tanh(inst / np.abs(inst).max() * 1.6); inst = inst / np.abs(inst).max() * 0.92

# ---------------- vozes ----------------
FONTES = os.path.join(AQ, 'chromatic', 'fontes')
VG = {v: Fala(*sf.read(os.path.join(FONTES, 'vogais', f'zefa_{v}.wav')), nome=v) for v in 'aeiou'}
VP = np.zeros(N); VO = np.zeros(N)
for i, nt in enumerate(NOTAS):
    q = nt['quem']; nt['t'] = round(nt['step'] * STEP * 1000, 3); nt['dur'] = round(nt['len'] * STEP * 1000, 3)
    if q == 'B':
        curta = nt['len'] <= 2 and not nt.get('bend')
        dur = nt['len'] * STEP * (0.8 if curta else 0.97)
        y = voz_bf.canta(nt['midi'], dur, nt.get('bend'), nt.get('prox')); a = t0(nt['step']) - int(0.010 * SR)
    else:
        F = VG[nt['vogal']]; nt['sil'] = nt['vogal']
        dur = nt['len'] * STEP * (0.88 if nt['len'] == 1 else 0.95)
        y = F.canta(nt['midi'], dur + F.lead, k=0.0, rel_ms=min(30, dur * 250) if not nt.get('bend') else 60, formante=0,
                    bend=nt.get('bend'), prox=nt.get('prox'), vib=0 if nt.get('bend') else 10)
        if dur > 0.3: y = nivela(y)
        a = t0(nt['step']) - int(F.forte(y) * SR)   # a parte forte da vogal cai em cima da batida
    y = y / (np.sqrt(np.mean(y[:int(min(len(y), 0.15 * SR))] ** 2)) + 1e-6) * 0.16
    dst = VP if q == 'B' else VO; a = max(a, 0); y = y[:N - a]; dst[a:a + len(y)] += y
# falas inteiras da Zefa (vozes da série) nas pausas
FALAS = [('Sai pra la, COISA RUIM!', 'ep02/vozes_v4/z02.mp3', 0.0, 1.95, 2 * 16 + 0),
         ('Na seca de oitenta e tres, todo mundo roubava de todo mundo.', 'ep03/vozes/z03.mp3', 0.0, 3.98, FR * 16 + 2)]
FALAS_T = []
for txt, f, a_, b_, stp in FALAS:
    y = le_audio(f, a_, b_); fd = int(0.01 * SR); y[:fd] *= np.linspace(0, 1, fd); y[-fd * 3:] *= np.linspace(1, 0, fd * 3)
    y = y / (np.sqrt(np.mean(y ** 2)) + 1e-6) * 0.14; a = t0(stp); VO[a:a + len(y)] += y[:N - a]
    FALAS_T.append(dict(texto=txt, t=round(stp * STEP * 1000), dur=round(len(y) / SR * 1000)))
def voz_final(v, pan):
    v = hp(v, 70); v = np.tanh(v * 1.3) / 1.3; s2 = np.stack([v * (1 - pan * 0.3), v * (1 + pan * 0.3)], 1); s2 = reverb(s2, 0.8, 0.11, 8000)
    return s2 / (np.abs(s2).max() + 1e-9) * 0.85
vp = voz_final(VP, 0.1); vo = voz_final(VO, -0.1)
fimN = int((ini('fim') * BAR + 3.2) * SR)
for nome, x in [('Inst', inst), ('Voices-Player', vp), ('Voices-Opponent', vo)]:
    x = x[:fimN].copy(); f = int(0.05 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None]; sf.write(f'{OUT}/{nome}.wav', x.astype(np.float32), SR)
mix = inst[:fimN] * 0.8 + vp[:fimN] * 0.55 + vo[:fimN] * 0.62; sf.write(f'{OUT}/mix_previa.wav', (mix / np.abs(mix).max() * 0.95).astype(np.float32), SR)
GELO = [[round(ini('frio') * BAR * 1000), round(ini('refrao2') * BAR * 1000)]]          # a música congela (ponte)
QUENTE = round(ini('arrasta') * BAR * 1000)                                              # o baú esquenta (arrasta-pé)
json.dump(dict(bpm=BPM, step_ms=STEP * 1000, compassos=NBARS, secoes=SECOES, notas=NOTAS, falas=FALAS_T, pa=sorted(PA), gelo=GELO, quente=QUENTE,
               cantor={str(b): VOZ[b][0] for b in VOZ}), open(f'{OUT}/notas.json', 'w'), ensure_ascii=False)
dur_s = fimN / SR; nb = sum(1 for n in NOTAS if n['quem'] == 'B')
from collections import Counter
print('ok', len(NOTAS), 'notas', round(dur_s, 1), 's | %.2f notas/s | BF' % (len(NOTAS) / dur_s), nb, '| PÁ!', len(PA),
      '| bends BF', sum(1 for n in NOTAS if n['quem'] == 'B' and n.get('bend')), 'Zefa', sum(1 for n in NOTAS if n['quem'] == 'K' and n.get('bend')),
      '| vogais', dict(Counter(n['vogal'] for n in NOTAS if n['quem'] == 'K')))
