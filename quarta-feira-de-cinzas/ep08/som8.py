# Ep. 8: base de som. Junta os instrumentos e efeitos dos eps. 1 a 7 e acrescenta a mesa estéreo e os instrumentos novos do final.
import sys, os; A8 = os.path.dirname(os.path.abspath(__file__)); R8 = os.path.dirname(A8); sys.path.insert(0, os.path.join(R8, 'ep07'))
from som_base import *
def z(d): return np.zeros(int(d * SR))
def junta(*pp, d=None):
    y = z(d or max(o + len(x) / SR for x, o, g in pp))
    for x, o, g in pp: mixa(y, x, int(o * SR), g)
    return y
def carrega_ep7():
    """traz para cá os efeitos e as músicas que já existiam no Ep. 7 (mesmo código, sem duplicar)"""
    s = open(os.path.join(R8, 'ep07', 'montar_ep07.py'), encoding='utf8').read(); a = s.index('# ---------- efeitos gravados do Ep. 7'); b = s.index("print('sintetizando música...'"); exec(compile(s[a:b], 'montar_ep07.py', 'exec'), globals()); return globals()

# ---------- mesa estéreo ----------
class Mesa:
    def __init__(s, d, cauda=5.0): s.d = d; n = int((d + cauda) * SR); s.L = np.zeros(n); s.R = np.zeros(n); s.WL = np.zeros(n); s.WR = np.zeros(n)
    def p(s, x, t, g=1.0, pan=0.0, rev=0.22):
        i = int(round(t * SR)); a = (pan + 1) * np.pi / 4; l, r = g * np.cos(a) * 1.414, g * np.sin(a) * 1.414; mixa(s.L, x, i, l); mixa(s.R, x, i, r)
        if rev: mixa(s.WL, x, i, l * rev); mixa(s.WR, x, i, r * rev)
    def p2(s, lr, t, g=1.0, rev=0.25):
        i = int(round(t * SR)); mixa(s.L, lr[0], i, g); mixa(s.R, lr[1], i, g)
        if rev: mixa(s.WL, lr[0], i, g * rev); mixa(s.WR, lr[1], i, g * rev)
    def fim(s, t60=1.8, lo=180, hi=6500, mol=1.0):
        n = int(t60 * SR); sai = []
        for k, (seco, env) in enumerate(((s.L, s.WL * 0.8 + s.WR * 0.2), (s.R, s.WR * 0.8 + s.WL * 0.2))):
            ir = banda(rng.standard_normal(n) * np.exp(-6.9 * tt(t60)[:n] / t60), lo, hi); ir[:int(0.018 * SR)] = 0; w = conv(env, ir)[:len(seco)]; w *= rms(env) / rms(w); sai.append(seco + w * 2.4 * mol)
        return np.stack(sai)

# ---------- instrumentos novos ----------
def cordas(ms, d, v=0.12, hi=3400, ata=0.35, sol=0.45, cresc=(1.0, 1.0), trem=0.0, n=5):
    """naipe de cordas em estéreo: várias serras desafinadas com vibrato próprio"""
    t = tt(d); out = []
    for lado in range(2):
        y = np.zeros_like(t)
        for m in ms:
            for k in range(n):
                f = mid(m + (k - (n - 1) / 2) * 0.055 + 0.03 * (rng.random() - .5)) * (1 + 0.0035 * np.sin(2 * np.pi * (4.8 + rng.random()) * t + rng.random() * 6.28)); y += 2 * ((np.cumsum(f) / SR + rng.random()) % 1.0) - 1
        env = np.minimum(1, t / ata) * np.clip((d - t) / sol, 0, 1) * np.interp(t, [0, d], cresc)
        if trem: env = env * (1 - trem * (0.5 + 0.5 * np.sin(2 * np.pi * 11.5 * t + lado)))
        out.append(banda(y * env, 90, hi) * v / (len(ms) ** 0.6 * n ** 0.5))
    return out
FORM = {'a': ((760, 130, 1.0), (1180, 160, .75), (2700, 260, .35), (3500, 300, .18)), 'o': ((450, 100, 1.0), (850, 130, .5), (2600, 250, .14)), 'u': ((330, 90, 1.0), (720, 120, .25), (2400, 250, .06))}
def voz(m, d, v=0.1, vog='a', ata=0.05, vib=0.006, la=False):  # uma voz cantando (soma de harmônicos com formantes); la = começa com "l"
    t = tt(d); f0 = mid(m); f = f0 * (1 + vib * np.sin(2 * np.pi * (5 + rng.random()) * t + rng.random() * 6) * np.minimum(1, t / 0.3)) * (1 - 0.012 * np.exp(-t / 0.05)); ph = 2 * np.pi * np.cumsum(f) / SR; x = np.zeros_like(t); esc = 0.92 + 0.2 * rng.random()
    for k in range(1, int(min(26, 4500 / f0)) + 1):
        fk = k * f0; a = sum(g * np.exp(-0.5 * ((fk - F * esc) / bw) ** 2) for F, bw, g in FORM[vog]) + 0.012; x += a * np.sin(k * ph + k) / k ** 0.25
    env = np.minimum(1, t / ata) * np.clip((d - t) / min(0.12, d / 3), 0, 1)
    if la: env = env * np.interp(t, [0, 0.03, 0.075], [0.25, 0.35, 1.0])
    return x * env * v
def povo(mel, b, t0, M, v=0.03, n=9, vog='a', oit=(0, -12), la=True, larg=0.8, rev=0.35):  # multidão cantando a melodia em "lá-lá-iá"
    for a, d, m in mel:
        for k in range(n):
            o = oit[k % len(oit)]; M.p(voz(m + o + (rng.random() - .5) * 0.35, max(0.12, d * b * 0.93), v * (0.7 + 0.6 * rng.random()), vog, la=la), t0 + a * b + max(-0.02, 0.022 * rng.standard_normal()) + 0.01, 1.0, larg * (2 * k / max(1, n - 1) - 1), rev)
def coro2(ms, d, v=0.08, vog='a', ata=0.7, sol=0.8, n=3):  # coro sustentado em estéreo
    out = [z(d), z(d)]; t = tt(d)[:len(out[0])]; env = np.minimum(1, t / ata) * np.clip((d - t) / sol, 0, 1)
    for m in ms:
        for k in range(n):
            x = voz(m + (rng.random() - .5) * 0.22, d, v, vog, ata=0.02)[:len(t)] * env; p = rng.random(); out[0] += x * np.cos(p * np.pi / 2) / n ** .5; out[1] += x * np.sin(p * np.pi / 2) / n ** .5
    return out
def prato(d=2.6, v=0.2, claro=1.0):  # prato de ataque
    t = tt(d); x = banda(ruido(d), 2600, 15000) * (0.75 * np.exp(-t / (0.55 * claro)) + 0.5 * np.exp(-t / 0.06)) + sum(np.sin(2 * np.pi * f * t + rng.random() * 6) for f in (3140, 4270, 5230, 6890, 8110)) * 0.05 * np.exp(-t / 0.7); return fade(x, 0.001, 0.3) * v
def prato_rev(d=2.0, v=0.2): return fade(prato(d, v)[::-1], 0.3, 0.01)
def taiko(v=0.9, f=52): d = 1.4; t = tt(d); return (np.sin(2 * np.pi * (f * t + 1.1 * (1 - np.exp(-t / 0.03)))) * np.exp(-t / 0.38) + banda(ruido(d), 60, 900) * np.exp(-t / 0.035) * 0.55) * v
def caixinha(m, d=1.6, v=0.1): t = tt(d); return sum(np.sin(2 * np.pi * mid(m) * k * t) * np.exp(-t * (2.6 + 3.2 * k)) * a for k, a in ((1, 1), (2.76, .45), (5.4, .22))) * v
def vidro_h(m, d, v=0.08):  # harmônica de vidro (dedo molhado na taça)
    t = tt(d); f = mid(m); x = np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * 3.7 * t)) + 0.22 * np.sin(2 * np.pi * f * 2.32 * t) + 0.10 * np.sin(2 * np.pi * f * 4.25 * t) + banda(ruido(d), f * 0.96, f * 1.04) * 0.10
    return x * np.minimum(1, t / 0.22) * np.clip((d - t) / 0.7, 0, 1) * (0.82 + 0.18 * np.sin(2 * np.pi * 4.6 * t)) * v
def pizz(m, d=0.7, v=0.22): t = tt(d); f = mid(m); return (sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (6 + 4 * k)) / k for k in range(1, 7)) + banda(ruido(d), 300, 3000) * np.exp(-t / 0.008) * 0.25) * np.minimum(1, t / 0.002) * v
def clarinete(m, d, v=0.1): t = tt(d); f = mid(m) * (1 + 0.004 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / 0.3)); ph = 2 * np.pi * np.cumsum(f) / SR; return banda(sum(np.sin(k * ph) / k ** 1.1 for k in (1, 3, 5, 7, 9)) * np.minimum(1, t / 0.03) * np.clip((d - t) / 0.05, 0, 1), 120, 4200) * v
def flauta2(m, d, v=0.1): return flauta(m, d, v) + banda(ruido(d), 2500, 7000)[:int(d * SR)] * np.exp(-tt(d) / 0.03) * v * 0.15
def agogo(alto=True, v=0.1): d = 0.35; t = tt(d); f = 905 if alto else 680; return sum(np.sin(2 * np.pi * f * k * t) * a for k, a in ((1, 1), (2.41, .5), (3.9, .25))) * dec(d, 0.08) * v
def pandeiro(tipo, v=0.2):  # 'p' polegar, 't' tapa, 'j' platinelas
    d = 0.22; t = tt(d); jng = banda(ruido(d), 5200, 14000) * np.exp(-t / (0.05 if tipo == 't' else 0.028)) * (0.5 if tipo != 'j' else 0.4)
    if tipo == 'p': return (np.sin(2 * np.pi * (95 + 40 * np.exp(-t / 0.02)) * t) * dec(d, 0.09) * 1.4 + jng * 0.5) * v
    if tipo == 't': return (banda(ruido(d), 700, 5000) * dec(d, 0.018) * 1.2 + jng) * v
    return jng * v
def repique(v=0.3, f=250): d = 0.18; t = tt(d); return (np.sin(2 * np.pi * (f + 90 * np.exp(-t / 0.01)) * t) * dec(d, 0.05) + banda(ruido(d), 900, 6000) * dec(d, 0.012) * 0.6) * v
def cuica(f0=330, f1=620, d=0.28, v=0.18): t = tt(d); f = f0 + (f1 - f0) * np.sin(np.pi * np.minimum(1, t / d) * 0.8); ph = 2 * np.pi * np.cumsum(f) / SR; return banda(np.tanh(1.6 * np.sin(ph) + 0.6 * np.sin(2 * ph)), 250, 3200) * np.sin(np.pi * t / d) ** 0.6 * v
def apito(d=0.5, v=0.2, f=2350): t = tt(d); x = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.035 * np.sin(2 * np.pi * 34 * t))) / SR) * (0.7 + 0.3 * np.sin(2 * np.pi * 34 * t)) + banda(ruido(d), 1800, 4500) * 0.12; return x * np.minimum(1, t / 0.012) * np.clip((d - t) / 0.03, 0, 1) * v
def cavaco(ms, d=0.35, v=0.16, abafa=False, desce=True):  # cavaquinho
    x = z(d + 0.05); ns = ms if desce else ms[::-1]
    for i, m in enumerate(ns): y = ks(mid(m), d, v * (0.8 + 0.3 * rng.random()), 0.985 if abafa else 0.993, 0.95); mixa(x, y * (np.exp(-tt(d)[:len(y)] / 0.05) if abafa else 1), int(i * 0.007 * SR))
    return banda(x, 220, 9000)
def trompetes(m, d, M, t, v=0.12, seg=None, pan=0.25, brilho=5200, rev=0.25):  # dois trompetes (melodia e segunda voz)
    M.p(metal(m, d, v, brilho), t, 1, -pan, rev); M.p(metal(m + 0.06, d, v * 0.7, brilho), t + 0.008, 1, pan * 0.6, rev)
    if seg is not None: M.p(metal(seg, d, v * 0.62, brilho * 0.85), t + 0.004, 1, pan, rev)
def nivel(x, r=0.1):  # iguala pelo trecho cheio da música (e não pela média), para os crescendos continuarem crescendo
    m = x.mean(0) if x.ndim == 2 else x; k = int(0.4 * SR); n = len(m) // k; e = np.sqrt((m[:n * k].reshape(n, k) ** 2).mean(1)); return x * (r / (np.percentile(e[e > 1e-4], 80) + 1e-9))
def lp2(x, lo, hi): return np.stack([banda(x[0], lo, hi), banda(x[1], lo, hi)])
