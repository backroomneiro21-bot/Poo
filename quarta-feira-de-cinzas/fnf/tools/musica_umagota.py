# "Uma Gota" — Dra. Helena vs Boyfriend (música 6 da expansão "Pela Dutra", fecha a Semana 2 "Dutra")
# Eletrônico de laboratório (bip de monitor, pulsos, bleeps de equipamento) com coral de igreja, órgão e os sinos da
# Basílica. 160 BPM, fá menor; o fim (o arco-íris) vira FÁ MAIOR. Na Passarela da Fé, em Aparecida (Ep. 6):
# "Uma gota, num litro, ainda cura." A névoa da cura desce sobre a horda e o sol faz um arco-íris.
# Renderiza build/musica_umagota/: Inst.wav, Voices-Player.wav (BF), Voices-Opponent.wav (Helena) e notas.json
#  - Helena: chromatic de FALA (sorteio: palavras): "Kaíque", "Não", "remédio", "gelo", "água", "cura", "Brasil",
#    "doente", "Agora", "calor", "tempo" — cada nota é uma palavra inteira dela, só o tom vai pra nota
#  - falas inteiras dela (vozes da série) nas pausas: "Seis graus. Sete. O gelo virou água." (intro),
#    "Nesse calor, eles não andam... Eles CORREM." (antes do refrão), "E doença tem remédio... e o remédio tá aqui."
#    (ponte, na igreja) e "Agora o Brasil inteiro sabe que a cura tá num isopor de açaí." (fim)
#  - BF: voz nova (tools/voz_bf.py), com sobe/cai/desliza/onda só em alguns momentos
#  - GOTA: notas do BF em que cai uma gota da cura (um "pingo" afinado na nota); no jogo curam e afastam a névoa
#  - SINOS: os sinos da Basílica chamam a horda (regra 2); NUVEM: a névoa da cura desce; ARCO: o arco-íris (fá maior)
import sys, os, json, subprocess, numpy as np, soundfile as sf
from scipy import signal as ss
sys.path.insert(0, os.path.dirname(__file__)); from chromatic import Fala, hz
import voz_bf

SR = 44100; BPM = 160; STEP = 60 / BPM / 4; BAR = STEP * 16
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RAIZ = os.path.join(AQ, '..')
OUT = os.path.join(AQ, 'build', 'musica_umagota'); os.makedirs(OUT, exist_ok=True)
NBARS = 77; N = int((NBARS * BAR + 3.5) * SR)
rng = np.random.default_rng(160)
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
SECOES = [('intro', 0, 4), ('verso', 4, 12), ('prep', 12, 16), ('refrao', 16, 24), ('lab', 24, 32), ('ponte', 32, 38),
          ('refrao2', 38, 46), ('nuvem', 46, 58), ('final', 58, 66), ('arco', 66, 74), ('fim', 74, 77)]
def secao(b): return next(n for n, a, z in SECOES if a <= b < z)
def ini(s): return next(a for n, a, z in SECOES if n == s)
ACORDE = {'Fm': [41, 44, 48], 'Db': [37, 41, 44], 'Ab': [44, 48, 51], 'Eb': [39, 43, 46], 'Bbm': [46, 49, 53], 'C': [36, 40, 43], 'F': [41, 45, 48]}
SEQ = {'intro': ['Fm', 'Fm', 'Db', 'C'], 'verso': ['Fm', 'Db', 'Ab', 'Eb'], 'prep': ['Bbm', 'C', 'Bbm', 'C'], 'refrao': ['Db', 'Eb', 'Fm', 'C'],
       'lab': ['Fm', 'Fm', 'Db', 'C'], 'ponte': ['Db', 'Ab', 'Eb', 'Fm', 'Db', 'C'], 'refrao2': ['Db', 'Eb', 'Fm', 'C'],
       'nuvem': ['Fm', 'Db', 'Ab', 'Eb'], 'final': ['Db', 'Eb', 'Fm', 'C'], 'arco': ['Db', 'Eb', 'F', 'F'], 'fim': ['F']}
def acorde(b): s = secao(b); q = SEQ[s]; return q[(b - ini(s)) % len(q)]
MAIOR = {'arco', 'fim'}

# ---------------- melodias (por acorde; 16 semicolcheias por compasso; altura já na voz de quem canta) ----------------
# Helena: grave/média (Eb3–G4), precisa e "falada". BF: G4–Ab5, quicando. Ritmo 3+3+2 com 16ªs de laboratório.
KV = {'Fm': "F3/3 Ab3/3 C4/2 C4/2 Bb3/2 Ab3/4", 'Db': "Db4/3 Ab3/3 F3/2 Ab3/4 r/4",
      'Ab': "Eb4/3 C4/3 Ab3/2 C4/2 Eb4/2 C4/4", 'Eb': "Bb3/3 G3/3 Eb3/2 G3/4 r/4"}
BV = {'Fm': "C5/3 C5/3 Ab4/2 F4/2 G4/2 Ab4/4", 'Db': "F5/3 Db5/3 Ab4/2 F5/4 r/4",
      'Ab': "Eb5/3 Eb5/3 C5/2 Ab4/2 Bb4/2 C5/4", 'Eb': "G5/3 Eb5/3 Bb4/2 G4/4 r/4"}
KP = {'Bbm': "Bb3/2 Bb3/1 Db4/3 F4/2 Eb4/2 Db4/2 Bb3/4"}
BP = {'C': "C5/2 C5/1 E5/3 G5/2 F5/2 E5/2 C5/4"}
KR = {'Db': "Ab3/2 Db4/2 F4/4 Eb4/2 Db4/2 Ab3/4", 'Eb': "Bb3/2 Eb4/2 G4/4 F4/2 Eb4/2 Bb3/4",
      'Fm': "F3/3 Ab3/3 C4/2 Bb3/2 Ab3/2 F3/4", 'C': "G3/3 C4/3 E4/2 C4/4 r/4"}
BR = {'Db': "Ab4/2 Db5/2 F5/4 Eb5/2 Db5/2 Ab4/4", 'Eb': "Bb4/2 Eb5/2 G5/4 F5/2 Eb5/2 Bb4/4",
      'Fm': "C5/3 F5/3 Ab5/2 G5/2 F5/2 C5/4", 'C': "E5/3 C5/3 G4/2 C5/4 r/4"}
# laboratório: pergunta e resposta compasso a compasso, em 16ªs (as pipetas)
KL = {'Fm': "F3/1 F3/1 Ab3/2 C4/1 C4/1 Ab3/2 F3/1 G3/1 Ab3/2 C4/4", 'Db': "Db4/1 Db4/1 C4/2 Ab3/1 Ab3/1 F3/2 Ab3/2 Db4/2 F4/4",
      'Ab': "Ab3/1 Ab3/1 C4/2 Eb4/1 Eb4/1 C4/2 Ab3/2 C4/2 Eb4/4"}
BL = {'Fm': "C5/1 C5/1 Ab4/2 F4/1 F4/1 Ab4/2 C5/1 Db5/1 C5/2 F5/4", 'C': "G4/1 G4/1 C5/2 E5/1 E5/1 G5/2 E5/2 C5/2 G4/4",
      'Db': "Ab4/1 Ab4/1 Db5/2 F5/1 F5/1 Ab5/2 F5/2 Db5/2 Ab4/4", 'Eb': "G4/1 G4/1 Bb4/2 Eb5/1 Eb5/1 G5/2 Eb5/2 Bb4/2 G4/4"}
# ponte (na igreja): o BF devagar, com a voz subindo e caindo nas notas longas; a Helena responde uma vez
B_PONTE = {34: "r/4 G4/4 Bb4/2 Eb5/6", 35: "C5/6 Ab4/2 F4/8", 37: "E5/6 C5/2 G4/8"}
K_PONTE = {36: "F3/6 Ab3/2 Db4/8"}
# arco-íris (fá maior: Ré bemol, Mi bemol, FÁ)
KA = {'Db': "F3/3 Ab3/3 Db4/2 F4/4 Db4/4", 'F': "F3/3 A3/3 C4/2 F4/4 r/4"}
BA = {'Eb': "G4/3 Bb4/3 Eb5/2 G5/4 F5/2 Eb5/2", 'F': "A4/3 C5/3 F5/2 C5/2 A4/2 C5/4"}
B_FIM = {72: "F5/8 C5/4 A4/4", 73: "F5/16"}

def densa(notas):
    """versão mais rápida: nota longa vira 16ª + resto; colcheia no tempo vira duas 16ª"""
    out = []
    for st, ln, m in notas:
        if ln >= 3: out += [(st, 1, m), (st + 1, ln - 1, m)]
        elif ln == 2 and st % 4 == 0: out += [(st, 1, m), (st + 1, 1, m)]
        else: out.append((st, ln, m))
    return out
def enche(notas):
    """pausa longa no fim da frase vira uma "puxada" de 3 notas (2+1+1) emendando no próximo compasso"""
    st, ln, m = notas[-1]; fim = st + ln
    if fim <= 12: notas = notas + [(fim, 2, m), (fim + 2, 1, m - 3), (fim + 3, 1, m)] + ([(fim + 4, 16 - fim - 4, m + 2)] if fim < 12 else [])
    return notas
VOZ = {}
def poe(b, quem, txt, dens=False, cheia=False):
    n = compasso(txt); n = densa(n) if dens else n; VOZ[b] = (quem, enche(n) if cheia else n)
for i, b in enumerate(range(4, 12)):   # verso: Helena 2 compassos, BF 2 compassos (a 2ª volta mais rápida)
    q = 'K' if (b - 4) % 4 < 2 else 'B'; poe(b, q, (KV if q == 'K' else BV)[acorde(b)], dens=True)
poe(12, 'K', KP['Bbm'], dens=True); poe(13, 'B', BP['C'], dens=True)          # 14-15: "Nesse calor... Eles CORREM."
for k in (16, 20, 38, 42):   # refrões
    for i in range(4):
        b = k + i; q = 'K' if i < 2 else 'B'; poe(b, q, (KR if q == 'K' else BR)[acorde(b)], dens=(i % 2 == 1) or k >= 20, cheia=k >= 38)
for b in range(24, 32):   # laboratório
    q = 'K' if b % 2 == 0 else 'B'; poe(b, q, (KL if q == 'K' else BL)[acorde(b)])
for b, t in B_PONTE.items(): poe(b, 'B', t)
for b, t in K_PONTE.items(): poe(b, 'K', t)
for b in range(46, 58):   # nuvem: troca a cada compasso; os 4 últimos em 16ªs
    q = 'K' if b % 2 == 0 else 'B'; ac = acorde(b)
    if b < 50: poe(b, q, (KV if q == 'K' else BV)[ac], dens=True, cheia=True)
    else: poe(b, q, (KL if q == 'K' else BL)[ac])
for b in range(58, 66):   # final: troca a cada compasso, mais rápido
    q = 'K' if b % 2 == 0 else 'B'; poe(b, q, (KR if q == 'K' else BR)[acorde(b)], dens=True, cheia=True)
for b in range(66, 72):
    q = 'K' if b % 2 == 0 else 'B'; poe(b, q, (KA if q == 'K' else BA)[acorde(b)], dens=True)
for b, t in B_FIM.items(): poe(b, 'B', t)
NOTAS = []
for b in sorted(VOZ):
    q, ns = VOZ[b]
    for st, ln, m in ns: NOTAS.append(dict(quem=q, bar=b, step=b * 16 + st, len=ln, midi=m))
def afina(n):
    """nota fora do acorde/escala vai pro tom do acorde mais perto (fá menor; Mi natural só no Dó maior; fá maior no arco)"""
    ac = [m % 12 for m in ACORDE[acorde(n['bar'])]]
    ok = ({5, 7, 9, 10, 0, 1, 3} if secao(n['bar']) in MAIOR else {5, 7, 8, 10, 0, 1, 3}) | set(ac)
    if 4 in ac: ok -= {3}
    if 9 in ac: ok -= {8}
    if 8 in ac: ok -= {9}
    pc = n['midi'] % 12; perto = min(min((pc - c) % 12, (c - pc) % 12) for c in ac)
    if pc in ok and not (n['len'] >= 3 and perto == 1): return
    n['midi'] = [n['midi'] + d for d in (0, -1, 1, -2, 2, -3, 3) if (n['midi'] + d) % 12 in ac][0]
for n in NOTAS: afina(n)

# GOTAS: em alguns compassos do BF, a nota mais longa (no fim da frase) ou a primeira vira "gota" (azul, cura)
def gota_em(b, qual):
    ns = [n for n in NOTAS if n['bar'] == b and n['quem'] == 'B']
    if not ns: return
    alvo = ns[0] if qual == 'primeira' else max(ns, key=lambda n: (n['len'], n['step']))
    alvo['gota'] = True
for b in (19, 23, 25, 27, 29, 31, 41, 45, 47, 51, 55, 61, 65): gota_em(b, 'longa')
for b in (49, 53, 57, 67, 73): gota_em(b, 'primeira')
for n in NOTAS: n['gota'] = bool(n.get('gota'))
GOTAS = sorted(n['step'] for n in NOTAS if n['gota'])
# bends ("voz alta e baixa"): só em alguns momentos, no máximo um por compasso
voz_bf.marca_bends(NOTAS, 'B', lambda b: secao(b) in ('refrao', 'ponte', 'refrao2', 'final', 'arco') or (secao(b) in ('verso', 'nuvem') and b % 4 == 3))
voz_bf.marca_bends(NOTAS, 'K', lambda b: secao(b) in ('refrao', 'refrao2', 'final') and b % 4 < 2)
for n in NOTAS:
    if n['quem'] == 'B' and secao(n['bar']) == 'ponte' and n['len'] >= 6: n['bend'] = 'onda' if n['bar'] == 35 and n['step'] % 16 == 0 else 'cai'
    if n['quem'] == 'K' and n['bar'] == 36 and n['len'] >= 6: n['bend'] = 'cai'
    if n['bar'] == 73: n['bend'] = 'onda'
    if n['gota'] and n['bar'] != 73 and n.get('bend') in ('onda', 'desliza'): n['bend'] = 'cai' if n['len'] >= 3 else None
    if n.get('bend') is None: n.pop('bend', None)

# ---------------- síntese (instrumental) ----------------
L = np.zeros(N); R = np.zeros(N); RVL = np.zeros(N); RVR = np.zeros(N); DUCK = np.ones(N)
def t0(step): return int(step * STEP * SR)
def env(n, a=0.005, d=0.1, s=0.6, r=0.05):
    a_n, d_n, r_n = max(1, int(a * SR)), max(1, int(d * SR)), max(1, int(r * SR)); sus = max(n - a_n - d_n - r_n, 0)
    e = np.r_[np.linspace(0, 1, a_n), np.linspace(1, s, d_n), np.full(sus, s), np.linspace(s, 0, r_n)]
    return e[:n] if len(e) >= n else np.r_[e, np.zeros(n - len(e))]
def add(sig, at, pan=0.0, g=1.0, duck=0.0, rev=0.0):
    """rev: quanto vai pra igreja (reverb longo da Basílica)"""
    i = max(0, at); sig = sig[:max(0, N - i)]; n = len(sig)
    gl, gr = g * np.sqrt(0.5 * (1 - pan)), g * np.sqrt(0.5 * (1 + pan))
    d = 1 - duck * (1 - DUCK[i:i + n]) if duck else 1
    L[i:i + n] += sig * gl * d; R[i:i + n] += sig * gr * d
    if rev: RVL[i:i + n] += sig * gl * rev; RVR[i:i + n] += sig * gr * rev
def lp(x, fc, o=2): b, a = ss.butter(o, min(fc, SR * 0.45) / (SR / 2)); return ss.lfilter(b, a, x)
def hp(x, fc, o=2): b, a = ss.butter(o, fc / (SR / 2), 'high'); return ss.lfilter(b, a, x)
def bp(x, lo, hi, o=2): b, a = ss.butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return ss.lfilter(b, a, x)
noise = lambda n: rng.standard_normal(n)
def serra(f, n, K=30):
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, (n,))) / SR; K = max(1, min(K, int(14000 / np.max(f))))
    return sum(np.sin(k * ph) / k for k in range(1, K + 1)) * 0.6
def quadrada(f, n, duty=0.5):
    ph = np.cumsum(np.broadcast_to(f, (n,))) / SR; x = np.where((ph % 1) < duty, 1.0, -1.0) - (2 * duty - 1); return lp(x, 9000, 1)

# --- bateria eletrônica (breakbeat de laboratório) ---
def kick(at, g=1.0):
    n = int(0.42 * SR); t = np.arange(n) / SR; f = 46 + 120 * np.exp(-t * 30); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.tanh(1.8 * (np.sin(ph) * np.exp(-t * 6.5) + 0.35 * noise(n) * np.exp(-t * 400))); add(x, at, 0, 0.55 * g)
    dn = min(int(0.26 * SR), N - at)
    if dn > 0: DUCK[at:at + dn] = np.minimum(DUCK[at:at + dn], 1 - 0.8 * np.exp(-np.arange(dn) / SR * 12))
def caixa(at, g=1.0):   # caixa eletrônica: corpo + ruído + palma
    n = int(0.28 * SR); t = np.arange(n) / SR
    corpo = np.sin(2 * np.pi * np.cumsum(200 * (1 + 0.5 * np.exp(-t * 60))) / SR) * np.exp(-t * 30)
    e = np.zeros(n)
    for k, d in enumerate([0, 0.009, 0.018]): i = int(d * SR); e[i:] += np.exp(-t[:n - i] * (90 if k < 2 else 17))
    x = np.tanh(1.6 * (0.6 * corpo + bp(noise(n), 1200, 9000) * (0.6 * np.exp(-t * 20) + 0.5 * e)))
    add(x, at, -0.05, 0.4 * g, rev=0.15 * g)
def chimbal(at, g=1.0, aberto=False):
    n = int((0.22 if aberto else 0.035) * SR); t = np.arange(n) / SR
    x = sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (3140, 4410, 5530, 7950)) * 0.25 + hp(noise(n), 7000)
    add(hp(x, 6500) * np.exp(-t * (15 if aberto else 100)), at, 0.3, 0.065 * g)
def shaker(at, g=1.0):
    n = int(0.06 * SR); t = np.arange(n) / SR; add(bp(noise(n), 5000, 12000) * np.sin(np.pi * t / t[-1]) ** 2, at, -0.35, 0.05 * g)
def prato(at, g=1.0):
    n = int(2.2 * SR); t = np.arange(n) / SR
    for p in (-0.35, 0.35): add(hp(noise(n), 3800) * np.exp(-t * 2.0), at, p, 0.17 * g, rev=0.3)
def rufo(at, passos, g=1.0):   # caixa em 16ªs crescendo (antes do refrão)
    for k in range(passos): caixa(at + int(k * STEP * SR), g * (0.25 + 0.75 * k / passos))
def impacto(at, g=1.0):   # "BUM" grave com sub
    n = int(1.6 * SR); t = np.arange(n) / SR; f = 38 + 60 * np.exp(-t * 8)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.5) + 0.4 * lp(noise(n), 400) * np.exp(-t * 6)
    add(np.tanh(1.5 * x), at, 0, 0.5 * g, rev=0.4)
def riser(at, dur, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = 200 * 2 ** (4 * t / dur)
    x = serra(f, n, 10) * 0.35 + hp(noise(n), 2500) * (t / dur); add(lp(x, 8000) * (t / dur) ** 1.6, at, 0, 0.1 * g, rev=0.3)
def groove(b, tipo, g=1.0):
    st = lambda k: t0(b * 16 + k)
    if tipo == 'quebrado':   # verso / nuvem: 2-step (bumbo 1 e "a do 3", caixa 2 e 4)
        for k in (0, 10): kick(st(k), g)
        for k in (4, 12): caixa(st(k), g)
        for k in (7, 15): caixa(st(k), 0.22 * g)
        for k in range(0, 16, 2): chimbal(st(k), (1.0 if k % 4 == 2 else 0.6) * g, aberto=k == 14)
        for k in range(1, 16, 2): shaker(st(k), 0.7 * g)
    elif tipo == 'cheio':   # refrão: bumbo mais presente, palma dobrada, chimbal aberto nos contratempos
        for k in (0, 6, 10): kick(st(k), g)
        for k in (4, 12): caixa(st(k), 1.1 * g)
        for k in range(0, 16, 2): chimbal(st(k), g, aberto=k % 4 == 2)
        for k in range(1, 16, 2): shaker(st(k), 0.8 * g)
    elif tipo == 'meio':   # laboratório: meio-tempo (caixa só no 3), bleeps no lugar do chimbal
        for k in (0, 7): kick(st(k), g)
        caixa(st(8), 1.1 * g)
        for k in range(0, 16): chimbal(st(k), 0.45 * g) if k % 2 == 0 else None
    elif tipo == 'leve':   # arco-íris: bumbo no 1 e no 3, caixa leve
        for k in (0, 8): kick(st(k), 0.9 * g)
        for k in (4, 12): caixa(st(k), 0.7 * g)
        for k in range(0, 16, 2): chimbal(st(k), 0.7 * g, aberto=k % 8 == 6)

# --- laboratório: monitor cardíaco, bleeps, pipeta (arpejo), pulso de baixo, a gota ---
def monitor(at, g=1.0):   # bip do monitor cardíaco (Dó 6, no tom)
    n = int(0.09 * SR); t = np.arange(n) / SR; add(np.sin(2 * np.pi * hz(84) * t) * env(n, 0.002, 0.01, 1, 0.012), at, 0.2, 0.06 * g)
def bleep(at, m, g=1.0, pan=None):   # bleep curtinho de equipamento
    n = int(rng.uniform(0.03, 0.06) * SR); t = np.arange(n) / SR
    add(quadrada(hz(m), n, 0.3) * env(n, 0.001, 0.01, 0.8, 0.01), at, rng.uniform(-0.7, 0.7) if pan is None else pan, 0.022 * g)
def pipeta(at, m, n, g=1.0, pan=0.25):   # pluck de laboratório (triângulo + quadrada), com eco
    t = np.arange(n) / SR; ph = np.cumsum(np.full(n, hz(m))) / SR
    x = (2 * np.abs(2 * (ph % 1) - 1) - 1) + 0.4 * quadrada(hz(m), n, 0.5)
    br = np.exp(-t * 25); x = (lp(x, 6400) * br + lp(x, 2200) * (1 - br)) * np.exp(-t * 9)   # abre e fecha o filtro (pluck)
    for k, (dt, gg) in enumerate(((0, 1.0), (3 * STEP, 0.4), (6 * STEP, 0.16))): add(x, at + int(dt * SR), pan * (1 if k % 2 == 0 else -1), 0.05 * g * gg, duck=0.35)
def pulso(at, m, n, g=1.0):   # baixo pulsante (serra filtrada + sub)
    t = np.arange(n) / SR; x = serra(hz(m), n, 16) + 0.8 * np.sin(2 * np.pi * hz(m) * t)
    fc = 250 + 1800 * np.exp(-t * 20); y = np.zeros(n); blk = 256
    for i in range(0, n, blk): y[i:i + blk] = lp(x[max(0, i - 1024):i + blk], fc[i])[-len(x[i:i + blk]):]
    add(np.tanh(1.5 * y) * env(n, 0.003, 0.08, 0.8, 0.02), at, 0, 0.24 * g, duck=0.6)
def pingo(at, m, g=1.0, pan=0.0):   # a gota caindo: "plic" afinado (tom subindo rápido) + brilho de vidro
    n = int(0.5 * SR); t = np.arange(n) / SR; f = hz(m) * (0.55 + 0.45 * (1 - np.exp(-t * 90)))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 16) + 0.35 * np.sin(2 * np.pi * hz(m + 19) * t) * np.exp(-t * 9)
    add(x * (1 - np.exp(-t * 2000)), at, pan, 0.11 * g, rev=0.25)

# --- igreja: órgão, coral, sinos da Basílica, glockenspiel (o arco-íris) ---
def orgao(at, notas, n, g=1.0, pan=0.0):   # órgão de tubos: 16', 8', 4', 2 2/3', 2' (aditivo) com um tremor leve
    t = np.arange(n) / SR; x = np.zeros(n)
    for m in notas:
        f = hz(m) * (1 + 0.0015 * np.sin(2 * np.pi * 5.8 * t))
        for r, a in ((0.5, 0.55), (1, 1.0), (2, 0.7), (3, 0.35), (4, 0.3), (6, 0.12)):
            ph = 2 * np.pi * np.cumsum(f * r) / SR; x += a * np.sin(ph + rng.uniform(0, 6))
    x = lp(x, 5500) * (1 + 0.05 * np.sin(2 * np.pi * 5.8 * t))
    add(x * env(n, 0.03, 0.1, 0.9, 0.12), at, pan, 0.03 * g / max(1, len(notas)) ** 0.5, duck=0.25, rev=0.55)
FORM_A = ((800, 110, 1.0), (1150, 120, 0.6), (2900, 200, 0.25), (3300, 250, 0.15))   # vogal "a" (coral "aaah")
FORM_O = ((450, 90, 1.0), (800, 110, 0.5), (2830, 200, 0.12), (3500, 250, 0.08))     # vogal "o" (coral "ooh")
def coral(at, notas, n, g=1.0, vogal='a', pan=0.0):   # coral de igreja: várias vozes de serra desafinadas + formantes
    t = np.arange(n) / SR; x = np.zeros(n)
    for m in notas:
        for v in range(3):
            vib = 2 ** (0.25 / 12 * np.sin(2 * np.pi * rng.uniform(4.6, 5.8) * t + rng.uniform(0, 6)) * np.clip(t / 0.4, 0, 1))
            x += serra(hz(m) * 2 ** (rng.uniform(-12, 12) / 1200) * vib, n, 22)
    y = sum(a * bp(x, max(60, f - bw), f + bw) for f, bw, a in (FORM_A if vogal == 'a' else FORM_O))
    y += 0.05 * bp(noise(n), 1500, 6000) * env(n, 0.2, 0.1, 0.6, 0.3)   # o "ar" das vozes
    add(y * env(n, 0.22, 0.2, 0.9, 0.35), at, pan, 0.06 * g / max(1, len(notas)) ** 0.5, duck=0.2, rev=0.7)
SINO_P = ((0.5, 1.0, 0.35), (1.0, 0.8, 0.55), (1.183, 0.5, 0.9), (1.506, 0.35, 1.2), (2.0, 0.6, 1.0), (2.514, 0.25, 2.0),
          (2.662, 0.22, 2.2), (3.011, 0.2, 2.6), (4.166, 0.12, 3.5), (5.433, 0.08, 4.5))   # parciais de sino (hum, prime, terça menor...)
def sino(at, m, g=1.0, pan=0.0, dur=4.5):   # sino de igreja (parciais inarmônicas, cada uma com seu decaimento)
    n = int(dur * SR); t = np.arange(n) / SR; f0 = hz(m)
    x = sum(a * np.sin(2 * np.pi * f0 * r * t + rng.uniform(0, 6)) * np.exp(-t * d) for r, a, d in SINO_P)
    x = x * (1 - np.exp(-t * 900)) + 0.3 * bp(noise(n), 2000, 7000) * np.exp(-t * 60)   # a pancada do badalo
    add(x, at, pan, 0.09 * g, rev=0.6)
def badalada(at, g=1.0):   # os sinos da Basílica tocando juntos (Fá, Dó, Lá bemol)
    for k, (m, p) in enumerate(((53, 0.0), (60, -0.4), (56, 0.4), (65, 0.15))): sino(at + int(k * STEP * 2 * SR), m, g * (1.2 if k == 0 else 0.8), p)
def glock(at, m, g=1.0, pan=0.0):   # glockenspiel (o brilho do arco-íris)
    n = int(1.2 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * hz(m) * t) * np.exp(-t * 4) + 0.3 * np.sin(2 * np.pi * hz(m) * 2.76 * t) * np.exp(-t * 9)
    add(x * (1 - np.exp(-t * 3000)), at, pan, 0.05 * g, rev=0.4)
def nevoa_som(at, dur, g=1.0):   # o esguicho de neblina do extintor (chiado subindo e descendo)
    n = int(dur * SR); t = np.arange(n) / SR; x = bp(noise(n), 1800, 9000) * np.sin(np.pi * t / dur) ** 1.5
    add(x, at, -0.2, 0.07 * g, rev=0.4)

# ---------------- arranjo ----------------
for b in range(NBARS):
    s = secao(b); nome = acorde(b); ac = ACORDE[nome]; raiz = 36 + (ac[0] - 36) % 12
    B0 = t0(b * 16); st = lambda k: t0(b * 16 + k)
    alto = [m + 12 for m in ac]; tenor = [ac[0]] + [m + 12 for m in ac[1:]]
    if s == 'intro':   # o monitor cardíaco, a Helena medindo a temperatura, os sinos e o órgão entrando
        for k in range(0, 16, 4): monitor(st(k), 1.0)
        if b == 0: coral(B0, [41, 48], int(BAR * 2 * SR), 0.6, 'o')
        if b == 1: sino(st(0), 53, 1.0)
        if b >= 2: orgao(B0, alto, int(BAR * SR * 0.98), 0.8 + 0.3 * (b - 2)); coral(B0, tenor, int(BAR * SR), 0.6, 'o')
        if b >= 2:
            for k in range(16):
                if rng.random() < 0.45: bleep(st(k), int(rng.choice([65, 68, 70, 72, 75, 77, 80, 84])))
        if b == 3: riser(B0, BAR, 1.0); rufo(st(8), 8, 0.6); pulso(B0, raiz, int(BAR * SR * 0.5), 0.7)
        continue
    if s == 'fim':   # o último acorde (FÁ MAIOR) no órgão e no coral, com os sinos; a Helena fecha
        if b == 74:
            impacto(B0, 1.2); prato(B0, 1.2); kick(B0, 1.2)
            orgao(B0, [41, 45, 48, 53, 57], int(BAR * 2.6 * SR), 1.6); coral(B0, [53, 57, 60, 65], int(BAR * 2.6 * SR), 1.4, 'a')
            badalada(st(4), 1.0)
            for k, m in enumerate((77, 81, 84, 89)): glock(st(8 + 2 * k), m, 0.8, (-0.5, 0.5)[k % 2])
        continue
    cheio = s in ('refrao', 'refrao2', 'final')
    # bateria
    if s == 'prep' and b >= 14:
        kick(B0, 1.0)
        if b == 15: riser(B0, BAR, 1.3); rufo(st(0), 16, 1.0)
    elif s == 'ponte':
        if b >= 34: kick(st(0), 0.6); kick(st(8), 0.5)
        if b == 37: rufo(st(8), 8, 0.7); riser(B0, BAR, 1.0)
    elif s == 'lab': groove(b, 'meio')
    elif s == 'arco': groove(b, 'leve' if b < 72 else 'cheio')
    else: groove(b, 'cheio' if cheio else 'quebrado', 1.0 if cheio or s == 'nuvem' else 0.85)
    if b == ini(s) and s not in ('ponte',): prato(B0, 1.0 if cheio or s in ('nuvem', 'arco') else 0.6)
    if b == ini(s) and s in ('refrao', 'refrao2', 'final', 'nuvem'): impacto(B0, 0.9)
    if cheio and (b - ini(s)) % 4 == 0 and b != ini(s): prato(B0, 0.7)
    # baixo pulsante em colcheias (parado na ponte, só nota longa)
    if s == 'ponte':
        if b >= 34: pulso(B0, raiz, int(BAR * SR * 0.95), 0.6)
    elif not (s == 'prep' and b >= 14):
        for k in range(0, 16, 2): pulso(st(k), raiz + (12 if k in (6, 14) and s != 'lab' else 0), int(STEP * 1.8 * SR), 1.0 if cheio else 0.85)
    else: pulso(B0, raiz, int(BAR * SR * 0.95), 0.8)
    # órgão e coral (a igreja)
    if s == 'ponte':
        orgao(B0, tenor + [ac[0] + 24], int(BAR * SR * 0.99), 1.3); coral(B0, alto, int(BAR * SR), 1.2, 'a' if b >= 34 else 'o')
        if b in (32, 34): sino(B0, ac[0] + 12, 0.7)
    elif cheio or s == 'arco':
        orgao(B0, alto, int(BAR * SR * 0.99), 1.0); coral(B0, alto + [ac[0] + 24], int(BAR * SR), 1.3 if s != 'final' else 1.6, 'a')
        if s == 'final': coral(B0, [m + 12 for m in alto], int(BAR * SR), 0.7, 'a')
    elif s in ('verso', 'nuvem', 'prep'):
        coral(B0, tenor, int(BAR * SR), 0.5 if s == 'verso' else 0.8, 'o')
        if s == 'prep' or (s == 'nuvem' and b >= 54): orgao(B0, alto, int(BAR * SR * 0.99), 0.7)
    elif s == 'lab': coral(B0, tenor, int(BAR * SR), 0.35, 'o')
    # laboratório: pipeta (arpejo do acorde em 16ªs), bleeps aleatórios e o monitor
    if s in ('verso', 'lab', 'nuvem', 'refrao', 'refrao2', 'final'):
        arp = sorted(alto + [m + 12 for m in alto])
        for k in range(16):
            if s == 'verso' and k % 2: continue
            pipeta(st(k), arp[(k * (3 if s == 'lab' else 1)) % len(arp)] + 12, int(STEP * 0.9 * SR), 0.9 if s in ('lab', 'nuvem') else 0.6, pan=0.3)
    if s in ('verso', 'lab', 'nuvem'):
        for k in range(16):
            if rng.random() < (0.3 if s == 'lab' else 0.15): bleep(st(k), int(rng.choice([72, 75, 77, 80, 84, 87, 89])), 0.8)
        monitor(st(0), 0.7)
        if s == 'lab': monitor(st(8), 0.7)
    if s == 'arco':   # brilhinho do arco-íris: glockenspiel em arpejo
        for k in range(0, 16, 2): glock(st(k), sorted(alto)[k // 2 % 3] + 24, 0.7, (-0.4, 0.4)[k // 2 % 2])
    # sinos: no começo de cada refrão e nas badaladas que chamam a horda
    if b in (16, 38, 58): sino(B0, 53, 0.8)
    if s == 'nuvem' and (b - 46) % 4 == 0: nevoa_som(B0, BAR * 2, 1.0 + 0.3 * (b - 46) / 4)
    if b == 57: riser(B0, BAR, 1.2); rufo(st(8), 8, 0.9)
    if b in (23, 45, 65): riser(B0, BAR, 0.8)
    # as gotas: o pingo afinado em cima da nota do BF
    if b in VOZ:
        for stp, ln, m in VOZ[b][1]:
            if b * 16 + stp in GOTAS: pingo(st(stp), m + 12, 1.0, 0.15)
for b in (36, 37):   # os sinos chamando a horda (regra 2): badalada no fim da ponte
    if b == 37: badalada(t0(b * 16), 1.1)
SINOS = [round(1 * BAR * 1000), round(37 * BAR * 1000), round(74 * BAR * 1000)]

def reverb_ir(seg, dec, cor=6000):
    n = int(seg * SR); t = np.arange(n) / SR
    return np.stack([lp(noise(n), cor) * np.exp(-t * dec), lp(noise(n), cor) * np.exp(-t * dec)], 1)
IG = reverb_ir(3.4, 1.9, 5000)   # a igreja (Basílica): cauda longa
igreja = np.stack([ss.fftconvolve(RVL, IG[:, 0])[:N], ss.fftconvolve(RVR, IG[:, 1])[:N]], 1)
igreja = hp(igreja.T, 120).T
inst = np.stack([L, R], 1); inst = inst + igreja / (np.abs(igreja).max() + 1e-9) * np.abs(inst).max() * 0.32
inst = hp(inst.T, 28).T; inst = inst + 0.3 * hp(inst.T, 5000).T
inst = np.tanh(inst / np.abs(inst).max() * 1.6); inst = inst / np.abs(inst).max() * 0.92

# ---------------- vozes ----------------
def le_audio(f, a=0, b=None):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(RAIZ, f), '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    return x[int(a * SR):int(b * SR) if b else None]
FONTES = os.path.join(AQ, 'chromatic', 'fontes')
HL = {i: Fala(*sf.read(os.path.join(FONTES, f'helena_fala{i:02d}.wav')), nome=f'fala{i:02d}') for i in range(1, 12)}
PAL = json.load(open(os.path.join(FONTES, 'helena_origem.json')))
# 1 Kaique 2 Não 3 remédio 4 gelo 5 água 6 cura 7 Brasil 8 doente 9 Agora 10 calor 11 tempo
CURTA = [6, 4, 11, 2, 5]
MEDIA = [9, 7, 10, 5, 6, 4]
LONGA = [3, 8, 7, 9, 10, 5]
GANCHO = {16: 6, 17: 5, 20: 3, 21: 7, 38: 6, 39: 5, 42: 3, 43: 7, 58: 6, 60: 5, 62: 3, 64: 7,   # refrões: "cura", "água", "remédio", "Brasil"
          24: 4, 26: 10, 28: 1, 30: 8, 66: 9, 68: 6, 70: 7, 12: 9, 36: 3}                         # lab: "gelo", "calor", "Kaíque!", "doente"; arco: "Agora", "cura", "Brasil"
def palavra(nt, i, primeira):
    if primeira and nt['bar'] in GANCHO: return GANCHO[nt['bar']]
    grupo = LONGA if nt['len'] >= 4 else MEDIA if nt['len'] >= 3 else CURTA
    perto = sorted(grupo, key=lambda k: abs(HL[k].midi - nt['midi']))[:4]   # mexe pouco no tom
    k = min(perto, key=lambda k: (USO.get(k, 0), perto.index(k)))   # entre as mais perto, a menos usada (não repete "gelo" toda hora)
    return k
USO = {}
VP = np.zeros(N); VO = np.zeros(N); ultimo_bar = None
for i, nt in enumerate(NOTAS):
    q = nt['quem']; nt['t'] = round(nt['step'] * STEP * 1000, 3); nt['dur'] = round(nt['len'] * STEP * 1000, 3)
    if q == 'B':
        curta = nt['len'] <= 2 and not nt.get('bend')
        dur = nt['len'] * STEP * (0.8 if curta else 0.97)
        y = voz_bf.canta(nt['midi'], dur, nt.get('bend'), nt.get('prox')); a = t0(nt['step']) - int(0.010 * SR)
    else:
        primeira = ultimo_bar != nt['bar']; ultimo_bar = nt['bar']
        k = palavra(nt, i, primeira); USO[k] = USO.get(k, 0) + 1; F = HL[k]; nt['sil'] = PAL[f'fala{k:02d}']['palavra']
        dur = nt['len'] * STEP * (0.92 if nt['len'] == 1 else 0.96)
        y = F.canta(nt['midi'], dur + F.lead, k=0.05, rel_ms=min(30, dur * 250) if not nt.get('bend') else 60,
                    bend=nt.get('bend'), prox=nt.get('prox'), vib=0 if nt.get('bend') else 10)
        a = t0(nt['step']) - int(F.forte(y) * SR)   # a parte forte da palavra cai em cima da batida
    y = y / (np.sqrt(np.mean(y[:int(min(len(y), 0.15 * SR))] ** 2)) + 1e-6) * 0.16
    dst = VP if q == 'B' else VO; a = max(a, 0); y = y[:N - a]; dst[a:a + len(y)] += y
# falas inteiras da Helena (vozes da série) nas pausas
FALAS = [('Seis graus. Sete. O gelo virou agua.', 'ep03/vozes/h01.mp3', 0.0, 5.3, 0 * 16 + 2),
         ('Nesse calor, eles nao andam...', 'ep02/vozes_v4/h03.mp3', 2.0, 4.2, 14 * 16 + 2),
         ('Eles CORREM.', 'ep02/vozes_v4/h03.mp3', 4.72, 5.85, 15 * 16 + 10),
         ('E doenca tem remedio... e o remedio ta aqui.', 'ep02/vozes_v4/h04.mp3', 4.74, 8.1, 32 * 16 + 0),
         ('Agora o Brasil inteiro sabe que a cura ta num isopor de acai.', 'ep03/vozes/h05.mp3', 0.0, 4.35, 74 * 16 + 6)]
FALAS_T = []
for txt, f, a_, b_, stp in FALAS:
    y = le_audio(f, a_, b_); fd = int(0.01 * SR); y[:fd] *= np.linspace(0, 1, fd); y[-fd * 3:] *= np.linspace(1, 0, fd * 3)
    y = y / (np.sqrt(np.mean(y ** 2)) + 1e-6) * 0.14; a = t0(stp); VO[a:a + len(y)] += y[:N - a]
    FALAS_T.append(dict(texto=txt, t=round(stp * STEP * 1000), dur=round(len(y) / SR * 1000)))
def voz_final(v, pan, igreja_mix=0.12):
    v = hp(v, 70); v = np.tanh(v * 1.3) / 1.3; s2 = np.stack([v * (1 - pan * 0.3), v * (1 + pan * 0.3)], 1)
    ir = reverb_ir(1.6, 3.2, 6000); wet = np.stack([ss.fftconvolve(s2[:, c], ir[:, c])[:len(s2)] for c in range(2)], 1)
    s2 = s2 + igreja_mix * wet / (np.abs(wet).max() + 1e-9) * np.abs(s2).max()
    return s2 / (np.abs(s2).max() + 1e-9) * 0.85
vp = voz_final(VP, 0.1); vo = voz_final(VO, -0.1, 0.15)
fimN = int((NBARS * BAR + 3.0) * SR)
for nome, x in [('Inst', inst), ('Voices-Player', vp), ('Voices-Opponent', vo)]:
    x = x[:fimN].copy(); f = int(0.6 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None] ** 2; sf.write(f'{OUT}/{nome}.wav', x.astype(np.float32), SR)
mix = inst[:fimN] * 0.8 + vp[:fimN] * 0.55 + vo[:fimN] * 0.62; mix = mix / np.abs(mix).max() * 0.95
f = int(0.6 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None] ** 2; sf.write(f'{OUT}/mix_previa.wav', mix.astype(np.float32), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{OUT}/mix_previa.wav', '-b:a', '192k', f'{OUT}/umagota_previa.mp3'], check=True)
# névoa no caminho das setas (densidade alvo por seção; as gotas afastam por uns compassos)
NEVOA_S = {'intro': 0.15, 'verso': 0.3, 'prep': 0.45, 'refrao': 0.55, 'lab': 0.75, 'ponte': 0.35, 'refrao2': 0.65, 'nuvem': 0.9, 'final': 0.6, 'arco': 0.0, 'fim': 0.0}
NEVOA = [[round(a * BAR * 1000), NEVOA_S[n]] for n, a, z in SECOES]
json.dump(dict(bpm=BPM, step_ms=STEP * 1000, compassos=NBARS, secoes=SECOES, notas=NOTAS, falas=FALAS_T, gotas=GOTAS, nevoa=NEVOA,
               sinos=SINOS, nuvem=round(ini('nuvem') * BAR * 1000), arco=round(ini('arco') * BAR * 1000),
               cantor={str(b): VOZ[b][0] for b in VOZ}), open(f'{OUT}/notas.json', 'w'), ensure_ascii=False)
dur_s = fimN / SR; nb = sum(1 for n in NOTAS if n['quem'] == 'B')
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print('ok', len(NOTAS), 'notas', round(dur_s, 1), 's | %.2f notas/s | BF' % (len(NOTAS) / dur_s), nb, '| gotas', len(GOTAS),
      '| bends BF', sum(1 for n in NOTAS if n['quem'] == 'B' and n.get('bend')), 'Helena', sum(1 for n in NOTAS if n['quem'] == 'K' and n.get('bend')))
print('níveis (pico / RMS dB):', {n: (round(float(np.abs(x).max()), 2), round(rms(x), 1)) for n, x in [('inst', inst[:fimN]), ('vp', vp[:fimN]), ('vo', vo[:fimN]), ('mix', mix)]})
from collections import Counter; print('palavras:', Counter(n['sil'] for n in NOTAS if n['quem'] == 'K').most_common())
