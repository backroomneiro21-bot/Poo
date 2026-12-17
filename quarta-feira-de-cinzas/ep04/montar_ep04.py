# Ep. 4 "Zona Segura VIP": trilha de áudio completa.
# Falas (vozes_trim/*.wav, eleven v4) + o jingle do Valdo + música sintetizada (brega do Valdo, muzak de shopping, violino, percussão de fuga, triste, tensão, ação...)
# + efeitos: vidro da porta gravado no ElevenLabs (ep04/sfx), os da série (sfx/, ep02/sfx, ep03/sfx) e efeitos sintetizados aqui
# + ambientes contínuos por cenário (cabine na Dutra, estacionamento, átrio com ar-condicionado, quarentena, escritório, horda lá fora).
# Tempos: beats.mjs (o mesmo arquivo que o story.js usa para os quadros).
# uso: python3 ep04/montar_ep04.py   -> ep04/mix/audio.wav (estéreo, master em -14 LUFS)
#      STEMS=1 python3 ep04/montar_ep04.py -> só as camadas separadas (making-of)
import json, os, re, subprocess, wave
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); OUT = os.path.join(AQUI, 'mix'); os.makedirs(OUT, exist_ok=True)
SR = 48000; rng = np.random.default_rng(2044)

# ---------- linha do tempo (lida do beats.mjs pelo node) ----------
JS = ("import('./ep04/beats.mjs').then(m=>console.log(JSON.stringify({total:m.TOTAL_S, frames:m.TOTAL, shots:m.SHOTS.map(s=>({id:s.id,t0:s.t0,t1:s.t1,"
      "mus:s.mus||null, sfx:(s.sfx||[]).map(([n,a,g])=>[n,m.resolve(a,s),g]), lines:s.lines.map(l=>({id:l.id,t0:l.t0,t1:l.t1,quem:l.quem}))}))})))")
TL = json.loads(subprocess.run(['node', '-e', JS], cwd=RAIZ, capture_output=True, text=True, check=True).stdout)
TOTAL = TL['frames'] / 30.0; N = int(TOTAL * SR) + SR // 2
SH = {s['id']: s for s in TL['shots']}; IDS = [s['id'] for s in TL['shots']]

# ---------- utilidades ----------
def tt(d): return np.arange(int(d * SR)) / SR
def ler(p, sr=SR):
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(sr), '-'], capture_output=True, check=True).stdout, np.float32)
    return a.astype(np.float64)
def banda(x, lo=None, hi=None, suave=0.25):
    """filtro passa-faixa no domínio da frequência (borda em cosseno), sem scipy"""
    n = len(x); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR); m = np.ones_like(f)
    if lo: a, b = lo * (1 - suave), lo * (1 + suave); m *= np.clip((f - a) / (b - a), 0, 1) ** 2
    if hi: a, b = hi * (1 - suave), hi * (1 + suave); m *= np.clip((b - f) / (b - a), 0, 1) ** 2
    return np.fft.irfft(X * m, n)
def pico(x, p=0.8): m = np.max(np.abs(x)) + 1e-9; return x * (p / m)
def rms(x): return np.sqrt(np.mean(x ** 2)) + 1e-9
def rmsn(x, r=0.1): return x * (r / rms(x))
def fade(x, a=0.005, b=0.02):
    x = x.copy(); na, nb = min(int(a * SR), len(x)), min(int(b * SR), len(x))
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
def ruido(d): return rng.standard_normal(int(d * SR))
def dec(d, tau, ata=0.002): t = tt(d); return np.minimum(1, t / max(ata, 1e-4)) * np.exp(-t / tau)
def seno(f, d, fase=0): return np.sin(2 * np.pi * f * tt(d) + fase)
def sweep(f0, f1, d, exp=True):
    t = tt(d); k = t / d; f = f0 * (f1 / f0) ** k if exp else f0 + (f1 - f0) * k
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def mixa(dst, src, i, g=1.0):
    if i >= len(dst) or i + len(src) <= 0: return
    a = max(0, -i); i = max(0, i); n = min(len(src) - a, len(dst) - i); dst[i:i + n] += src[a:a + n] * g
def media(x, k):
    c = np.concatenate([[0.0], np.cumsum(x, dtype=np.float64)]); n = len(x); i = np.arange(n)
    lo = np.clip(i + (k - 1) // 2 - k + 1, 0, n); hi = np.clip(i + (k - 1) // 2 + 1, 0, n); return (c[hi] - c[lo]) / k
def loopa(x, n, xf=0.5):
    """repete x até n amostras com crossfade"""
    out = np.zeros(n); L = len(x); f = min(int(xf * SR), L // 3); pos = 0; seg = x.copy(); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    while pos < n: mixa(out, seg, pos); pos += L - f
    return out
def conv(x, ir):
    L = len(x) + len(ir); F = 1 << int(np.ceil(np.log2(L)))
    return np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:L]
def reverb(x, t60=1.0, mix=0.2, lo=250, hi=5500):
    """reverb de sala: convolução com ruído que decai (cauda incluída no retorno)"""
    n = int(t60 * SR); ir = banda(rng.standard_normal(n) * np.exp(-6.9 * tt(t60) / t60), lo, hi); ir[:int(0.012 * SR)] = 0
    w = conv(x, ir); w *= rms(x) / rms(w[:len(x)])
    y = np.concatenate([x, np.zeros(n)]); return y * (1 - 0.4 * mix) + w * mix
mid = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def wav(p, x, canais=1):
    with wave.open(p, 'wb') as w:
        w.setnchannels(canais); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())

# ---------- efeitos sintetizados (os da série) ----------
def s_vento(d=6): x = banda(ruido(d), 150, 900); a = 0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * tt(d)) * np.sin(2 * np.pi * 0.11 * tt(d) + 1); return fade(pico(x * a, 0.5), 1.0, 1.5)
def s_live(): return fade(np.concatenate([seno(880, 0.09) * dec(0.09, 0.05), seno(1320, 0.18) * dec(0.18, 0.08)]) * 0.6)
def s_toque(): return fade(banda(ruido(0.04), 1500, 6000) * dec(0.04, 0.008) * 0.6, 0.0005, 0.005)
def s_plim(): return fade(np.concatenate([seno(1046.5, 0.12) * dec(0.12, 0.08), seno(1568, 0.35) * dec(0.35, 0.15)]) * 0.5)
def s_porta():
    d = 0.6; t = tt(d); x = np.sin(2 * np.pi * (70 - 20 * t) * t) * dec(d, 0.12) + banda(ruido(d), 100, 1500) * dec(d, 0.05) * 0.8 + 0.25 * banda(ruido(d), 2000, 6000) * dec(d, 0.01)
    return fade(pico(x, 0.95), 0.0005, 0.05)
def passo(): d = 0.12; return banda(ruido(d), 80, 1200) * dec(d, 0.025) + 0.3 * banda(ruido(d), 2500, 6000) * dec(d, 0.006)
def s_cabecas():
    d = 1.4; x = np.zeros(int(d * SR))
    for k in range(9): mixa(x, banda(ruido(0.35), 200, 2500) * dec(0.35, 0.08, 0.03) * 0.4, int(rng.random() * 0.5 * SR))
    for k in range(7): mixa(x, banda(ruido(0.03), 1500, 7000) * dec(0.03, 0.004), int((0.05 + rng.random() * 0.6) * SR), 0.7)
    return pico(x, 0.8)
def s_whoosh(d=0.55):
    t = tt(d); k = t / d; x = ruido(d); X = np.zeros_like(x)
    for a, b in ((0, 0.33), (0.33, 0.66), (0.66, 1.0)):
        seg = (k >= a) & (k < b); f0 = 300 * (10 ** (a * 1.2)); X += banda(x, f0, f0 * 3) * seg
    return fade(pico(X * np.sin(np.pi * k) ** 2, 0.6), 0.005, 0.03)
def s_splat():
    d = 0.35; t = tt(d); x = banda(ruido(d), 200, 3000) * dec(d, 0.05) + np.sin(2 * np.pi * (500 - 900 * t) * t) * dec(d, 0.04) * 0.6
    return fade(pico(x, 0.9), 0.0005, 0.03)
def s_grilos(d=6.0):
    x = np.zeros(int(d * SR)); t = tt(0.05)
    for g in range(int(d * 1.6)):
        i0 = int((g / 1.6 + rng.random() * 0.2) * SR); f = 4300 + 300 * rng.random()
        for k in range(3): mixa(x, np.sin(2 * np.pi * f * t) * np.sin(np.pi * t / 0.05) ** 2 * 0.3, i0 + int(k * 0.07 * SR))
    return fade(x, 0.3, 0.3)
def s_motor(d=12.0, f0=34):
    t = tt(d); f = f0 * (1 + 0.03 * np.sin(2 * np.pi * 0.3 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k ** 0.8 for k in range(1, 12)) * (0.7 + 0.3 * (0.5 + 0.5 * np.sin(ph / 2)) ** 4)
    return fade(pico(banda(x, 25, 900) + banda(ruido(d), 60, 400) * 0.3, 0.5), 0.6, 0.8)
def s_hum(d=8.0): t = tt(d); return fade((np.sin(2 * np.pi * 120 * t) * 0.1 + np.sin(2 * np.pi * 240 * t) * 0.04 + banda(ruido(d), 3000, 8000) * 0.01), 0.3, 0.3)

# ---------- efeitos sintetizados novos do Ep. 3 ----------
def s_metal_bate(f0=1.0):  # zumbi batendo no para-choque: baque grave + chapa metálica
    d = 0.8; t = tt(d); x = np.sin(2 * np.pi * (85 - 35 * t) * f0 * t) * dec(d, 0.12)
    for f, a, tau in ((523, 0.35, 0.22), (1187, 0.25, 0.15), (1873, 0.18, 0.1), (2690, 0.12, 0.07)): x += a * np.sin(2 * np.pi * f * f0 * t) * dec(d, tau)
    x += banda(ruido(d), 600, 6000) * dec(d, 0.02) * 0.7 + banda(ruido(d), 80, 500) * dec(d, 0.06) * 0.6
    return fade(pico(x, 0.9), 0.0005, 0.08)
def s_vidro_desce():  # motor do vidro elétrico
    d = 1.3; t = tt(d); f = 170 + 12 * np.sin(2 * np.pi * 7 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * 0.25 + banda(ruido(d), 300, 2500) * 0.12
    env = np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.05).clip(0); y = np.zeros(int(1.45 * SR)); mixa(y, x * env, 0); mixa(y, s_toque() * 1.5, int(1.28 * SR))
    return pico(y, 0.6)
def s_bolsa():  # mochila/bolsa de lona remexida
    d = 0.9; t = tt(d); g = media((rng.random(len(t)) > 0.996).astype(float) * rng.random(len(t)), 300) * 40
    x = banda(ruido(d), 900, 6000) * (0.25 + g) * np.sin(np.pi * t / d) ** 0.7; return fade(pico(x, 0.6), 0.01, 0.1)
def s_esguicho():  # "psssht" do esguicho de neblina
    y = np.zeros(int(0.9 * SR))
    for k, d in ((0, 0.28), (0.38, 0.4)):
        t = tt(d); x = banda(ruido(d), 2500, 11000) * np.minimum(1, t / 0.01) * np.exp(-t / 0.25); mixa(y, x, int(k * SR))
    return pico(y, 0.6)
def s_gelo_cai():  # cubos de gelo espalhando no chão
    d = 1.6; x = np.zeros(int(d * SR)); tc = tt(0.12)
    for k in range(38):
        i = int((rng.random() ** 1.6) * 1.2 * SR); f = 1800 + 3500 * rng.random()
        mixa(x, (np.sin(2 * np.pi * f * tc) * 0.5 + np.sin(2 * np.pi * f * 1.7 * tc) * 0.25) * np.exp(-tc / (0.01 + 0.02 * rng.random())), i, 0.3 + 0.7 * rng.random())
    for k in range(5): mixa(x, banda(ruido(0.08), 150, 1200) * dec(0.08, 0.02), int(rng.random() * 0.5 * SR), 0.6)
    return pico(x, 0.7)
def s_macaneta():
    y = np.zeros(int(0.45 * SR))
    for k, g in ((0, 1.0), (0.09, 0.7), (0.16, 0.5), (0.3, 0.9)):
        d = 0.06; t = tt(d); x = (banda(ruido(d), 1200, 7000) * 0.6 + np.sin(2 * np.pi * 2300 * t) * 0.3) * dec(d, 0.012); mixa(y, x, int(k * SR), g)
    return pico(y, 0.7)
def s_chiado(d=6.0):  # estática de rádio PX com a portadora aberta
    t = tt(d); a = 0.6 + 0.4 * media(rng.random(len(t)), 2400) * 2 - 0.4
    x = banda(ruido(d), 700, 5500) * a + 0.02 * np.sin(2 * np.pi * 1000 * t) * (np.sin(2 * np.pi * 0.31 * t) > 0.6)
    for k in range(int(d * 9)): mixa(x, banda(ruido(0.008), 1500, 8000) * 1.8, int(rng.random() * d * SR))
    return fade(pico(x, 0.5), 0.3, 0.3)
def s_pingo(f0=1.0):  # gota caindo (sangue pingando no assoalho)
    d = 0.25; t = tt(d); x = np.sin(2 * np.pi * np.cumsum(900 * f0 * (1 + 1.2 * np.minimum(1, t / 0.03))) / SR) * dec(d, 0.035) * 0.8
    x += banda(ruido(d), 1500, 6000) * dec(d, 0.006) * 0.3; return fade(pico(x, 0.7), 0.0005, 0.05)
def s_marcha():  # troca de marcha: alavanca + baque
    y = np.zeros(int(0.6 * SR)); mixa(y, s_toque() * 1.4, 0); d = 0.35; t = tt(d)
    mixa(y, (np.sin(2 * np.pi * 95 * t) * dec(d, 0.06) + banda(ruido(d), 300, 3000) * dec(d, 0.02)) * 0.8, int(0.12 * SR)); return pico(y, 0.7)
def s_alarme(d=4.0):  # bip de superaquecimento no painel
    x = np.zeros(int(d * SR)); b = tt(0.12); bip = np.tanh(3 * np.sin(2 * np.pi * 2450 * b)) * np.minimum(1, b / 0.004) * np.minimum(1, (0.12 - b) / 0.004)
    for k in range(int(d / 0.5)): mixa(x, bip, int(k * 0.5 * SR)); mixa(x, bip, int((k * 0.5 + 0.16) * SR))
    return banda(x, 300, 5000) * 0.3
def s_suco():  # melancia virando suco: líquido jorrando
    d = 1.3; t = tt(d); x = banda(ruido(d), 120, 1400) * np.exp(-t / 0.5)
    for k in range(22):
        bd = 0.05; f = 250 + 500 * rng.random(); mixa(x, sweep(f, f * 1.8, bd) * dec(bd, 0.015) * 0.35, int(rng.random() * 1.0 * SR))
    return fade(pico(x, 0.8), 0.005, 0.1)
def s_boliche():  # zumbis caindo como pinos de boliche
    d = 1.2; x = np.zeros(int(d * SR)); tc = tt(0.3)
    for k in range(9):
        f = 320 + 380 * rng.random(); i = int((0.02 + rng.random() ** 1.5 * 0.6) * SR)
        mixa(x, (np.sin(2 * np.pi * f * tc) + 0.4 * np.sin(2 * np.pi * f * 2.76 * tc)) * np.exp(-tc / 0.05) + banda(rng.standard_normal(len(tc)), 800, 5000) * np.exp(-tc / 0.006), i, 0.5 + 0.5 * rng.random())
    return pico(x, 0.8)
def s_tv(d=8.0):  # televisão de lanchonete ao fundo (jornal): "sílabas" de ruído com timbre de voz
    t = tt(d); sil = np.repeat((rng.random(int(d * 5) + 1) > 0.35).astype(float), int(0.2 * SR))[:len(t)]; env = media(sil, int(0.05 * SR))
    f = 135 + 25 * np.sin(2 * np.pi * 0.7 * t); voz = 2 * ((np.cumsum(f) / SR) % 1.0) - 1
    x = banda(ruido(d) * 0.6 + voz, 300, 3000) * env * (0.6 + 0.4 * np.sin(2 * np.pi * 4.3 * t) ** 2)
    return fade(np.tanh(2 * pico(x, 0.8)) * 0.4, 0.3, 0.3)
def s_vidrinho(): d = 0.4; t = tt(d); x = sum(a * np.sin(2 * np.pi * f * t) * dec(d, tau) for f, a, tau in ((3100, 0.5, 0.12), (4730, 0.35, 0.08), (6890, 0.2, 0.05))); return fade(pico(x, 0.6))
def s_freezer(d=8.0): t = tt(d); return fade(np.sin(2 * np.pi * 50 * t) * 0.08 + np.sin(2 * np.pi * 100 * t) * 0.06 + banda(ruido(d), 200, 900) * 0.05 + banda(ruido(d), 2000, 6000) * 0.008, 0.3, 0.3)
def s_zoom():  # "zoom" do celular do Valdo: subida + clique
    d = 0.9; t = tt(d); k = t / d; x = banda(ruido(d), 500, 6000) * k ** 2 * 0.5 + sweep(180, 1400, d) * k ** 3 * 0.3
    y = np.zeros(int(1.1 * SR)); mixa(y, x, 0); mixa(y, s_toque() * 2, int(0.9 * SR)); return pico(y, 0.6)
def s_motor_frio(d=8.0):  # unidade de refrigeração do baú (motorzinho + ventoinha)
    t = tt(d); x = s_motor(d, 23) * 0.6 + banda(ruido(d), 350, 2200) * (0.18 + 0.04 * np.sin(2 * np.pi * 11 * t)) + 0.05 * np.sin(2 * np.pi * 220 * t)
    return fade(x, 0.4, 0.4)
def s_impacto():  # baque grave cinematográfico
    d = 1.8; t = tt(d); x = np.sin(2 * np.pi * (38 + 40 * np.exp(-t / 0.08)) * t) * dec(d, 0.5) + banda(ruido(d), 40, 400) * dec(d, 0.15) * 0.5
    return fade(pico(x, 0.95), 0.0005, 0.2)

def piano(m, d, v=0.5):
    f = mid(m); t = tt(d); x = np.zeros_like(t)
    for k in range(1, 8): fk = f * k * np.sqrt(1 + 0.0004 * k * k); x += np.sin(2 * np.pi * fk * t) * np.exp(-t * (1.2 + 0.9 * k)) / k ** 1.4
    return x * np.minimum(1, t / 0.004) * v
def pad(ms, d, v=0.12, hi=1400):
    t = tt(d); x = np.zeros_like(t)
    for m in ms:
        for det in (-0.08, 0.08):
            f = mid(m + det); x += sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 7))
    env = np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.2); return banda(x * env, None, hi) * v / len(ms)
def metal(m, d, v=0.2, brilho=3000):  # metais (sawtooth filtrado, com vibrato)
    t = tt(d); f = mid(m) * (1 + 0.006 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.25)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k for k in range(1, 14)); env = np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.04).clip(0) * (0.85 + 0.15 * np.exp(-t / 0.1))
    return banda(x * env, 180, brilho) * v
def baixo(m, d, v=0.35): t = tt(d); f = mid(m); x = np.tanh(2.5 * np.sin(2 * np.pi * f * t)) * np.exp(-t / 0.5) * np.minimum(1, t / 0.005); return banda(x, None, 700) * v
def kick(v=0.9): d = 0.35; t = tt(d); return np.sin(2 * np.pi * (50 + 90 * np.exp(-t / 0.03)) * t) * dec(d, 0.12) * v
def surdo(v=0.8): d = 0.6; t = tt(d); return np.sin(2 * np.pi * (62 + 25 * np.exp(-t / 0.05)) * t) * dec(d, 0.25) * v
def caixa(v=0.3): d = 0.15; return (banda(ruido(d), 1200, 7000) * dec(d, 0.04) + np.sin(2 * np.pi * 190 * tt(d)) * dec(d, 0.03) * 0.5) * v
def tamborim(v=0.25): d = 0.06; return banda(ruido(d), 2500, 8000) * dec(d, 0.01) * v + np.sin(2 * np.pi * 900 * tt(d)) * dec(d, 0.015) * v * 0.6
def chimbal(v=0.1): d = 0.05; return banda(ruido(d), 6000, None) * dec(d, 0.008) * v
def escovinha(v=0.12): d = 0.22; return banda(ruido(d), 1500, 9000) * dec(d, 0.07, 0.01) * v
def palma(v=0.3):
    d = 0.3; x = np.zeros(int(d * SR))
    for k in range(3): mixa(x, banda(ruido(0.05), 900, 6000) * dec(0.05, 0.01), int(k * 0.011 * SR), 0.7)
    mixa(x, banda(ruido(0.25), 900, 5000) * dec(0.25, 0.07), int(0.03 * SR), 0.5); return x * v
def ks(f, d, v=0.3, perda=0.995, brilho=1.0):
    """corda dedilhada (Karplus-Strong), em blocos de um período"""
    n = int(d * SR); P = max(2, int(round(SR / f - 0.5))); y = np.zeros(n + P + 2); ex = rng.standard_normal(P)
    if brilho < 1: ex = media(ex, max(1, int((1 - brilho) * 8)))
    y[1:P + 1] = ex - ex.mean(); a = P + 1
    while a < len(y): b = min(a + P, len(y)); y[a:b] = perda * 0.5 * (y[a - P:b - P] + y[a - P - 1:b - P - 1]); a = b
    out = y[1:n + 1] * np.minimum(1, (n - np.arange(n)) / (0.04 * SR)); return out / (np.max(np.abs(out)) + 1e-9) * v
def violao(ms, d, v=0.25, desce=True, esp=0.011, brilho=0.8):
    x = np.zeros(int((d + 0.1) * SR)); ns = ms if desce else ms[::-1]
    for i, m in enumerate(ns): mixa(x, ks(mid(m), d, v * (0.8 + 0.2 * rng.random()), 0.994, brilho), int(i * esp * SR))
    return x
def viola_nota(m, d, v=0.3):  # viola caipira: cada nota em par de cordas (uníssono levemente desafinado, oitava nos graves)
    x = ks(mid(m), d, v, 0.996, 0.9) + ks(mid(m) * 1.004, d, v * 0.8, 0.996, 0.9)
    if m < 60: x += ks(mid(m + 12), d, v * 0.45, 0.995, 1.0)
    return x
def saw(f, d): t = tt(d); return 2 * ((f * t) % 1.0) - 1

def m_triste():  # piano em Lá menor, 70 bpm, Am F C G (2 compassos cada), com pad
    bpm = 70; b = 60 / bpm; L = 32 * b; x = np.zeros(int(L * SR) + SR * 3)
    acordes = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [55, 60, 64]), (55, [55, 59, 62])]
    for c, (raiz, notas) in enumerate(acordes):
        t0 = c * 8 * b; mixa(x, pad([n - 12 for n in notas] + [raiz - 24], 8 * b + 1.0), int(t0 * SR))
        arp = [raiz - 12, notas[1], notas[2], notas[1] + 12, notas[2], notas[1]]
        for k in range(16): mixa(x, piano(arp[k % 6], 2.2, 0.22 if k % 4 else 0.3), int((t0 + k * b / 2) * SR))
    mel = [(76, 0, 3), (74, 3, 1), (72, 4, 4), (72, 8, 2), (69, 10, 2), (72, 12, 4), (71, 16, 3), (67, 19, 1), (72, 20, 4), (74, 24, 3), (71, 27, 1), (67, 28, 4)]
    for m, a, d in mel: mixa(x, piano(m, d * b + 1.5, 0.28), int(a * b * SR))
    return x[:int(L * SR)]
def m_tensao():
    d = 24.0; t = tt(d); x = np.zeros_like(t)
    x += banda(sum(np.sin(2 * np.pi * 55 * k * t) / k for k in range(1, 10)), None, 400) * 0.25
    x += (np.sin(2 * np.pi * mid(69) * t) + np.sin(2 * np.pi * mid(70) * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t)) * 0.04 * (0.6 + 0.4 * np.sin(2 * np.pi * t / 8))
    for k in range(int(d / 0.95)):
        for o, v in ((0, 0.7), (0.22, 0.45)): mixa(x, np.sin(2 * np.pi * 48 * tt(0.25)) * dec(0.25, 0.07) * v, int((k * 0.95 + o) * SR))
    return x
def m_acao():
    bpm = 140; b = 60 / bpm; s = b / 4; compassos = 16; L = compassos * 4 * b; x = np.zeros(int(L * SR) + SR)
    linha = [45, 45, 48, 45, 52, 50, 48, 43]
    for c in range(compassos):
        t0 = c * 4 * b
        for k in range(4): mixa(x, kick(0.6), int((t0 + k * b) * SR))
        for k in (1, 3): mixa(x, surdo(0.9), int((t0 + k * b) * SR))
        for k in range(16): mixa(x, caixa(0.22 if k % 4 else 0.32), int((t0 + k * s) * SR))
        for k in (0, 3, 6, 8, 10, 13): mixa(x, tamborim(0.3), int((t0 + k * s) * SR))
        for k in range(8): mixa(x, baixo(linha[(k + c * 2) % 8], b / 2 * 0.9, 0.5), int((t0 + k * b / 2) * SR))
        if c % 2 == 0:
            for m in (57, 60, 64): mixa(x, metal(m, b * 0.4, 0.12), int(t0 * SR)); mixa(x, metal(m + (-2 if c % 4 else 0), b * 0.4, 0.1), int((t0 + 1.5 * b) * SR))
    return x[:int(L * SR)]
def m_marchinha():  # marchinha de carnaval original, Dó maior, 2/4, 116 bpm
    bpm = 116; b = 60 / bpm; L = 32 * 2 * b; x = np.zeros(int(L * SR) + SR)
    harm = ['C', 'C', 'G', 'G', 'G', 'G', 'C', 'C', 'F', 'F', 'C', 'C', 'G', 'G', 'C', 'C'] * 2
    AC = {'C': (48, [60, 64, 67]), 'G': (43, [59, 62, 67]), 'F': (41, [60, 65, 69])}
    mel = [72, 0, 76, 76, 79, 0, 76, 74, 74, 0, 71, 72, 74, 76, 74, 0, 71, 71, 74, 74, 79, 0, 77, 76, 76, 0, 74, 72, 72, 0, 0, 0,
           77, 0, 77, 77, 81, 0, 77, 76, 76, 0, 72, 74, 76, 79, 76, 0, 74, 74, 77, 76, 74, 0, 71, 74, 72, 0, 76, 79, 84, 0, 0, 0]
    for c in range(32):
        t0 = c * 2 * b; raiz, notas = AC[harm[c % len(harm)]]
        mixa(x, metal(raiz, b * 0.45, 0.35, 900), int(t0 * SR)); mixa(x, baixo(raiz, b * 0.45, 0.4), int(t0 * SR))
        for m in notas: mixa(x, metal(m - 12, b * 0.35, 0.08, 2500), int((t0 + b) * SR))
        for k in range(4): mixa(x, caixa(0.14 if k % 2 else 0.22), int((t0 + k * b / 2) * SR))
        mixa(x, kick(0.5), int(t0 * SR)); mixa(x, chimbal(0.12), int((t0 + b) * SR))
        for k in range(2):
            m = mel[(c * 2 + k) % len(mel)]
            if m: mixa(x, metal(m, b * 0.95, 0.2, 4500), int((t0 + k * b) * SR))
    return x[:int(L * SR)]
def m_estrada():  # "pé na estrada": violão de aço, baixo e escovinha, Sol maior, 96 bpm (G D Em C)
    bpm = 96; b = 60 / bpm; L = 32 * b; x = np.zeros(int(L * SR) + 3 * SR)
    AC = [(43, [43, 47, 50, 55, 59, 67]), (38, [50, 57, 62, 66]), (40, [40, 47, 52, 55, 59, 64]), (36, [48, 52, 55, 60, 64])]
    padrao = [(0, True, 1.0), (1, True, 0.7), (1.5, False, 0.55), (2.5, False, 0.6), (3, True, 0.75), (3.5, False, 0.5)]
    for c in range(8):
        t0 = c * 4 * b; raiz, notas = AC[c // 2]
        for p, desce, g in padrao: mixa(x, violao(notas, b * 1.6, 0.2 * g, desce, brilho=0.75), int((t0 + p * b) * SR))
        mixa(x, baixo(raiz, b * 1.8, 0.55), int(t0 * SR)); mixa(x, baixo(raiz + 7, b * 1.8, 0.45), int((t0 + 2 * b) * SR))
        for k in (0, 2): mixa(x, kick(0.45), int((t0 + k * b) * SR))
        for k in (1, 3): mixa(x, escovinha(0.22), int((t0 + k * b) * SR))
        for k in range(8): mixa(x, chimbal(0.06 if k % 2 else 0.09), int((t0 + k * b / 2) * SR))
    mel = [(8, 1, 71), (9, 1, 74), (10, 2, 76), (12, 3, 74), (16, 1, 74), (17, 1, 76), (18, 2, 78), (20, 3, 79), (24, 1.5, 76), (25.5, 0.5, 74), (26, 2, 71), (28, 3, 72)]
    for a, d, m in mel: mixa(x, ks(mid(m), d * b + 0.6, 0.09, 0.997, 0.95), int(a * b * SR))
    return banda(x, 70, 7000)[:int(L * SR)]
def m_viola():  # viola caipira triste, Mi menor, 66 bpm, ponteado em terças (Em C D B7)
    bpm = 66; b = 60 / bpm; L = 32 * b; x = np.zeros(int(L * SR) + 4 * SR)
    escala = [52, 54, 55, 57, 59, 60, 62, 64, 66, 67, 69, 71, 72, 74, 76]
    def terca(m, harm=False):
        i = escala.index(m) if m in escala else None
        if i is None or i < 2: return m - 4
        r = escala[i - 2]; return 63 if (harm and r == 62) else r
    AC = [(40, [52, 55, 59]), (36, [48, 55, 60]), (38, [50, 54, 57]), (35, [47, 51, 54, 57])]
    for c in range(8):
        t0 = c * 4 * b; raiz, notas = AC[c // 2]
        mixa(x, viola_nota(raiz + 12, b * 2.2, 0.26), int(t0 * SR)); mixa(x, viola_nota(raiz + 19, b * 2.0, 0.2), int((t0 + 2 * b) * SR))
        for k in range(4): mixa(x, viola_nota(notas[(k + 1) % len(notas)], b * 1.2, 0.1), int((t0 + (k + 0.5) * b) * SR))
        mixa(x, pad([n for n in notas] + [raiz], 4 * b + 1.2, 0.05, 1000), int(t0 * SR))
    mel = [(0, 1.5, 71), (1.5, 0.5, 72), (2, 2, 71), (4, 1, 69), (5, 1, 67), (6, 2, 66), (8, 1.5, 67), (9.5, 0.5, 69), (10, 2, 67), (12, 1, 64), (13, 1, 66), (14, 2, 67),
           (16, 1.5, 69), (17.5, 0.5, 71), (18, 2, 69), (20, 1, 66), (21, 1, 67), (22, 2, 69), (24, 1.5, 71), (25.5, 0.5, 69), (26, 1, 67), (27, 1, 66), (28, 4, 66)]
    for a, d, m in mel:
        mixa(x, viola_nota(m, d * b + 1.2, 0.24), int(a * b * SR)); mixa(x, viola_nota(terca(m, a >= 24), d * b + 1.2, 0.17), int((a * b + 0.018) * SR))
    return banda(x, 80, 6500)[:int(L * SR)]
def m_eletro():  # o "produto" do Coach Valdo: pulso eletrônico roxo, Dó menor, 112 bpm, com sidechain
    bpm = 112; b = 60 / bpm; s = b / 4; L = 8 * 4 * b; n = int(L * SR); x = np.zeros(n + SR); cama = np.zeros(n + 4 * SR)
    AC = [(36, [60, 63, 67]), (32, [60, 63, 68]), (29, [60, 65, 68]), (31, [59, 62, 67])]
    for c in range(8):
        t0 = c * 4 * b; raiz, notas = AC[c % 4]
        for k in range(8): mixa(cama, banda(saw(mid(raiz + 12), b / 2 * 0.9) * dec(b / 2 * 0.9, 0.18, 0.004), None, 900) * 0.4, int((t0 + k * b / 2) * SR))
        mixa(cama, pad([m - 12 for m in notas], 4 * b + 1.0, 0.09, 1800), int(t0 * SR))
        for k in range(16):
            m = notas[k % 3] + (12 if (k // 3) % 2 else 0); d = s * 0.8
            mixa(x, banda(np.sign(np.sin(2 * np.pi * mid(m) * tt(d))) * dec(d, 0.06, 0.002), 300, 2600 + 1200 * np.sin(c + k / 4)) * 0.05, int((t0 + k * s) * SR))
        for k in range(4): mixa(x, kick(0.55), int((t0 + k * b) * SR))
        for k in (1, 3): mixa(x, palma(0.22), int((t0 + k * b) * SR))
        for k in range(16): mixa(x, chimbal(0.05 if k % 2 else 0.08), int((t0 + k * s) * SR))
    t = np.arange(len(cama)) / SR; fase = (t % b) / b; cama *= 1 - 0.65 * np.exp(-fase * b / 0.11)
    x[:n] += cama[:n]; return x[:n]

# ---------- efeitos sintetizados novos do Ep. 4 (shopping, live, palco, helicóptero) ----------
def s_ar_cond(d=8.0):  # ar-condicionado central do shopping: sopro grave + chiado de grelha
    t = tt(d); x = banda(ruido(d), 60, 500) * (0.5 + 0.1 * np.sin(2 * np.pi * 0.17 * t)) + banda(ruido(d), 2500, 7000) * 0.05 + np.sin(2 * np.pi * 59 * t) * 0.05
    return fade(x, 0.4, 0.4)
def s_escada(d=8.0):  # escada rolante: motor + degraus batendo a cada 0,4 s
    t = tt(d); x = np.sin(2 * np.pi * 100 * t) * 0.05 + np.sin(2 * np.pi * 50 * t) * 0.08 + banda(ruido(d), 200, 1200) * 0.06
    for k in range(int(d / 0.4)): mixa(x, banda(ruido(0.05), 900, 4000) * dec(0.05, 0.01) * 0.25, int((k * 0.4 + rng.random() * 0.02) * SR))
    return fade(x, 0.3, 0.3)
def s_led():  # painel de LED ligando: estalo + zumbido elétrico de 120 Hz que estabiliza
    d = 2.2; t = tt(d); bz = np.sign(np.sin(2 * np.pi * 120 * t)) * 0.3 + np.sin(2 * np.pi * 240 * t) * 0.2
    env = np.minimum(1, t / 0.02) * (0.4 + 0.6 * np.exp(-t / 0.5)) * np.minimum(1, (d - t) / 0.6)
    fl = np.ones_like(t); fl[(t > 0.12) & (t < 0.2)] = 0.1; fl[(t > 0.32) & (t < 0.38)] = 0.2
    x = banda(bz * env * fl, 100, 4000) * 0.6; mixa(x, banda(ruido(0.06), 1000, 8000) * dec(0.06, 0.01), 0, 0.9); return pico(x, 0.7)
def s_holofote():  # holofote grande acendendo: "KA-CHUNK" + zumbido subindo
    d = 1.6; t = tt(d); x = np.zeros(int(d * SR))
    for o, g in ((0, 1.0), (0.09, 0.8)): mixa(x, (banda(ruido(0.12), 150, 2500) * dec(0.12, 0.03) + np.sin(2 * np.pi * 90 * tt(0.12)) * dec(0.12, 0.04)), int(o * SR), g)
    x += np.sin(2 * np.pi * 120 * t) * 0.15 * np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.3); return fade(pico(x, 0.8))
def s_carrinhos():  # barricada de carrinhos de supermercado sendo arrastada: chacoalho metálico + rodinhas
    d = 2.6; t = tt(d); x = banda(ruido(d), 300, 3000) * 0.12 * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t) ** 2)
    for k in range(60):
        i0 = rng.random() * (d - 0.2); f = 1800 + 2600 * rng.random(); dd = 0.12
        mixa(x, (np.sin(2 * np.pi * f * tt(dd)) + 0.6 * np.sin(2 * np.pi * f * 1.51 * tt(dd))) * dec(dd, 0.025) * (0.2 + 0.3 * rng.random()), int(i0 * SR))
    for k in range(5): mixa(x, banda(ruido(0.15), 100, 1500) * dec(0.15, 0.04), int(rng.random() * (d - 0.3) * SR), 0.6)
    return fade(pico(x, 0.8), 0.05, 0.4)
def s_maquininha():  # maquininha de cartão: três bipes + impressora
    x = np.zeros(int(1.6 * SR))
    for k in range(3): mixa(x, np.sign(np.sin(2 * np.pi * 2300 * tt(0.08))) * 0.25 * dec(0.08, 0.06), int(k * 0.14 * SR))
    pr = banda(ruido(0.7), 800, 5000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 38 * tt(0.7)))) * 0.25; mixa(x, fade(pr, 0.02, 0.05), int(0.55 * SR)); return x
def s_porta_vidro():  # porta automática de vidro: pistão + deslizar
    d = 1.4; t = tt(d); k = t / d; x = banda(ruido(d), 150, 1600) * np.sin(np.pi * k) ** 1.5 * 0.5 + np.sin(2 * np.pi * 80 * t) * np.sin(np.pi * k) * 0.2
    mixa(x, banda(ruido(0.3), 2000, 7000) * dec(0.3, 0.08), 0, 0.3); mixa(x, banda(ruido(0.1), 100, 900) * dec(0.1, 0.03), int(1.25 * SR), 0.6); return fade(pico(x, 0.7))
def s_fungada():  # fungada (Helena cheirando o spray)
    x = np.zeros(int(0.8 * SR))
    for o, d in ((0, 0.18), (0.24, 0.32)): t = tt(d); mixa(x, banda(ruido(d), 1200, 5500) * np.sin(np.pi * t / d) ** 2, int(o * SR), 0.5)
    return x
def s_cadeira():  # cadeira arrastada no piso
    d = 0.7; t = tt(d); f = 300 + 250 * np.sin(2 * np.pi * 3 * t); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.2 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 45 * t)))
    x = banda(x + banda(ruido(d), 300, 3000) * 0.3, 150, 4000) * np.sin(np.pi * t / d); return fade(pico(x, 0.6))
def s_caixa_balcao():  # gaveta do caixa: "plin" + gaveta batendo
    x = np.zeros(int(1.0 * SR)); mixa(x, s_plim() * 0.6, 0); mixa(x, banda(ruido(0.3), 100, 2500) * dec(0.3, 0.05) + np.sin(2 * np.pi * 120 * tt(0.3)) * dec(0.3, 0.06), int(0.25 * SR), 0.7); return pico(x, 0.7)
def s_comprimido():  # frasco de comprimidos chacoalhando + tampinha
    d = 0.9; x = np.zeros(int(d * SR))
    for k in range(26): f = 2500 + 3000 * rng.random(); mixa(x, np.sin(2 * np.pi * f * tt(0.03)) * dec(0.03, 0.006) * (0.3 + 0.4 * rng.random()), int((0.05 + 0.5 * rng.random()) * SR))
    mixa(x, banda(ruido(0.05), 1500, 6000) * dec(0.05, 0.01), int(0.75 * SR), 0.6); return pico(x, 0.6)
def s_borracha():  # mangueira de borracha sendo puxada do gancho
    d = 1.1; t = tt(d); f = 180 + 120 * np.sin(2 * np.pi * 1.4 * t); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 60 * t))) * 0.25
    x = banda(x, 120, 3000) * np.sin(np.pi * t / d) ** 0.7; mixa(x, banda(ruido(0.12), 200, 2000) * dec(0.12, 0.03), int(0.9 * SR), 0.5); return fade(pico(x, 0.6))
def s_isopor():  # isopor rangendo (sendo levantado)
    d = 0.9; x = np.zeros(int(d * SR))
    for k in range(5): dd = 0.12; f0 = 900 + 700 * rng.random(); mixa(x, sweep(f0, f0 * 1.6, dd) * np.sin(np.pi * tt(dd) / dd) * 0.3 + banda(ruido(dd), 1500, 6000) * 0.1, int(k * 0.15 * SR))
    return pico(x, 0.55)
def s_fumaca(d=2.5):  # máquina de fumaça: jato de vapor
    t = tt(d); x = banda(ruido(d), 500, 7000) * np.minimum(1, t / 0.08) * np.exp(-t / 1.4) * 0.6 + np.sin(2 * np.pi * 70 * t) * dec(d, 0.3) * 0.15; return fade(pico(x, 0.6), 0.01, 0.4)
def s_live_off():  # live cortada: glitch digital + tom caindo
    d = 1.0; t = tt(d); x = sweep(1200, 80, d) * 0.3 * np.exp(-t / 0.4) + banda(ruido(d), 1000, 8000) * (np.sign(np.sin(2 * np.pi * 23 * t)) > 0) * 0.2 * np.exp(-t / 0.5); return fade(pico(x, 0.7))
def s_sting():  # acorde dissonante de susto (cordas + impacto)
    d = 2.4; t = tt(d); x = sum(metal(m, d, 0.12, 5000) for m in (62, 63, 68, 74)) * np.exp(-t / 0.9); mixa(x, s_impacto() * 0.6, 0); return fade(pico(x, 0.85))
def s_flashback():  # transição de memória: prato invertido + brilho
    d = 1.6; t = tt(d); k = t / d; x = banda(ruido(d), 3000, 12000) * k ** 3 * 0.5 + sum(np.sin(2 * np.pi * mid(m) * t) for m in (84, 88, 91, 96)) * 0.05 * k ** 2
    return fade(pico(x, 0.6), 0.01, 0.05)
def s_torneira(d=2.4):  # torneira aberta enchendo o tubinho
    t = tt(d); x = banda(ruido(d), 400, 4000) * 0.25
    for k in range(int(d * 18)): mixa(x, sweep(600 + 900 * rng.random(), 1400 + 900 * rng.random(), 0.03) * dec(0.03, 0.01) * 0.2, int(rng.random() * (d - 0.05) * SR))
    return fade(x, 0.08, 0.3)
def s_coracao(d=6.0):  # batida do coração, 72 bpm (lub-dub)
    x = np.zeros(int(d * SR)); b = 60 / 72
    for k in range(int(d / b)):
        for o, g, f in ((0, 1.0, 55), (0.22, 0.7, 65)): dd = 0.18; mixa(x, np.sin(2 * np.pi * f * tt(dd)) * dec(dd, 0.05, 0.008) * g, int((k * b + o) * SR))
    return banda(x, 30, 400)
def s_microfonia():  # microfonia do palco (realimentação)
    d = 1.4; t = tt(d); f = 2650 * (1 + 0.01 * np.sin(2 * np.pi * 5 * t)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, (t / 0.9) ** 2) * np.minimum(1, (d - t) / 0.08) * 0.35
    return x + banda(ruido(d), 2000, 4000) * 0.02
def s_fader():  # fader de mesa de som subindo até o fim + clique
    d = 0.6; t = tt(d); x = banda(ruido(d), 1500, 6000) * np.sin(np.pi * t / d) * 0.2; mixa(x, s_toque() * 1.5, int(0.55 * SR)); return x
def s_grave():  # graves das caixas de som (sub "boom")
    d = 1.6; t = tt(d); return fade(np.tanh(2 * np.sin(2 * np.pi * (45 + 60 * np.exp(-t / 0.05)) * t)) * dec(d, 0.6) * 0.9, 0.001, 0.1)
def s_helice(d=8.0):  # helicóptero: pás batendo (~5,5 Hz), turbina e vento das pás
    t = tt(d); fase = (t * 5.6) % 1.0; pa = np.exp(-fase / 0.08)
    x = banda(ruido(d), 60, 700) * pa * 0.8 + banda(ruido(d), 700, 3000) * pa * 0.2 + np.sin(2 * np.pi * 5.6 * 2 * t) * 0.15
    x += np.sin(2 * np.pi * 1850 * t + 0.4 * np.sin(2 * np.pi * 3 * t)) * 0.02 + banda(ruido(d), 200, 2000) * 0.12; return fade(x, 0.3, 0.3)
def s_mesa():  # Toninho subindo na mesa: baque de madeira + rangido
    x = np.zeros(int(0.9 * SR)); mixa(x, banda(ruido(0.2), 80, 900) * dec(0.2, 0.05) + np.sin(2 * np.pi * 110 * tt(0.2)) * dec(0.2, 0.06), 0)
    mixa(x, sweep(400, 650, 0.3) * np.sin(np.pi * tt(0.3) / 0.3) * 0.15, int(0.35 * SR)); return pico(x, 0.8)
def s_passos(n=5, ritmo=0.5):
    x = np.zeros(int((n * ritmo + 0.3) * SR))
    for k in range(n): mixa(x, passo(), int((k * ritmo + rng.random() * 0.03) * SR), 0.6 + 0.3 * rng.random())
    return pico(x, 0.6)

# ---------- efeitos de arquivo ----------
FX = {}; LOOP = {}
def arq(nome, p, g=1.0, lo=None, hi=None, vel=1.0, a=0.0, b=None, laco=False):
    x = ler(os.path.join(RAIZ, p), int(SR / vel)) if vel != 1.0 else ler(os.path.join(RAIZ, p))
    x = x[int(a * SR):int(b * SR) if b else None]
    if lo or hi: x = banda(x, lo, hi)
    if laco: LOOP[nome] = rmsn(loopa(fade(x, 0.3, 0.3), int(30 * SR), 1.0), 0.1) * g
    else: FX[nome] = pico(fade(x, 0.004, 0.08), 0.8) * g
E3 = 'ep03/sfx/'
# gravados no ElevenLabs para este episódio (o vidro da porta do shopping)
arq('vidro_quebra', 'ep04/sfx/vidro_quebra.mp3', a=0.15); arq('vidro_racha', 'ep04/sfx/vidro_racha.mp3', a=2.3, b=4.6); arq('vidro_racha2', 'ep04/sfx/vidro_racha.mp3', 0.8, a=3.3, b=5.6)
# da série (episódios anteriores)
arq('mordida', E3 + 'mordida.mp3', a=0.45, b=2.7); arq('freio_ar', E3 + 'freio_ar.mp3', a=0.15, b=5.8); arq('px', E3 + 'px.mp3', a=0.15, b=1.2)
arq('splat', E3 + 'splat_melancia.mp3', a=0.95, b=2.7); arq('gelo_saco', E3 + 'gelo_saco.mp3', a=2.0); arq('tampa_isopor', E3 + 'tampa.mp3', a=1.75)
arq('vidro_bate', E3 + 'vidro_bate.mp3', a=0.33, b=1.35); arq('vidro_bate2', E3 + 'vidro_bate.mp3', a=1.42, b=3.0); arq('vidro_bate3', E3 + 'vidro_bate.mp3', a=3.55, b=4.7)
arq('rosna', E3 + 'zumbi_rosna.mp3', a=0.0, b=1.7); arq('rosna2', E3 + 'zumbi_rosna.mp3', a=1.85, b=5.7)
arq('diesel', E3 + 'diesel_cabine.mp3', laco=True); arq('ronco', E3 + 'ronco.mp3', laco=True); arq('relogio', E3 + 'relogio.mp3', laco=True)
arq('horda', E3 + 'horda.mp3', laco=True)
arq('notificacao', 'ep02/sfx/notificacao.mp3'); arq('passos_corre', 'ep02/sfx/passos_correndo.mp3', 0.8)
arq('grito', 'sfx/grito.mp3', 0.8); arq('titulo', 'sfx/titulo_impacto.mp3', 0.8)
arq('gemido', 'sfx/zumbis_gemendo.mp3', a=0.0, b=2.8); arq('gemido2', 'sfx/zumbis_gemendo.mp3', a=2.6, b=6.0)
arq('zumbi_baixo', 'sfx/zumbis_gemendo.mp3', 0.8, None, 1200, vel=0.8)
arq('zumbis_longe', 'sfx/zumbis_gemendo.mp3', 1.0, None, 900, vel=0.85, laco=True)
# o jingle do Valdo (gravado com as vozes): seco nas caixas e com eco no shopping vazio
JG = ler(os.path.join(AQUI, 'vozes_trim', 'jingle.wav'))
FX['jingle'] = pico(np.tanh(2.2 * pico(banda(JG, 120, 7000), 1.0)) * 0.8, 0.9)
eco = reverb(banda(JG, 250, 3200), 2.4, 0.55, 300, 3000); LOOP['jingle_eco'] = rmsn(loopa(np.concatenate([eco, np.zeros(int(0.3 * SR))]), int(30 * SR), 0.6), 0.1)
FX.update(live_on=s_live(), plim=s_plim(), porta=s_porta(), porta_bate=s_porta() * 1.2, cabecas=s_cabecas(), bolsa=s_bolsa(), spray=s_esguicho(), vidrinho=s_vidrinho(), impacto=s_impacto(),
          led=s_led(), holofote=s_holofote(), carrinhos=s_carrinhos(), maquininha=s_maquininha(), porta_vidro=s_porta_vidro(), fungada=s_fungada(), cadeira=s_cadeira(),
          caixa_balcao=s_caixa_balcao(), comprimido=s_comprimido(), borracha=s_borracha(), isopor_sobe=s_isopor(), fumaca=s_fumaca(), live_off=s_live_off(), tensao_sting=s_sting(),
          flashback=s_flashback(), torneira=s_torneira(), microfonia=s_microfonia(), fader=s_fader(), grave=s_grave(), mesa=s_mesa(), passos=s_passos(), splat_s=s_splat())
for k, v in dict(grilos=s_grilos(8), alarme=s_alarme(), ar_cond=s_ar_cond(), escada=s_escada(), helice=s_helice(), coracao=s_coracao(), vento=s_vento(8), hum=s_hum()).items():
    LOOP[k] = rmsn(loopa(v, int(30 * SR), 1.0), 0.1)
VARIA = {'vidro_bate': ['vidro_bate', 'vidro_bate2', 'vidro_bate3'], 'zumbi': ['gemido', 'rosna', 'gemido2', 'rosna2'], 'vidro_racha': ['vidro_racha', 'vidro_racha2']}
TROCA = {}
LACOS = {'diesel', 'ar_cond', 'escada', 'helice', 'coracao', 'relogio', 'ronco', 'grilos', 'alarme', 'horda', 'jingle_eco'}

# ---------- músicas novas do Ep. 4 ----------
def sq(f, d, duty=0.5): t = tt(d); return np.where((f * t) % 1.0 < duty, 1.0, -1.0)
def rhodes(m, d, v=0.2):  # piano elétrico: seno + sino que decai
    f = mid(m); t = tt(d); x = np.sin(2 * np.pi * f * t) * np.exp(-t / 1.6) + 0.35 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / 0.4) + 0.2 * np.sin(2 * np.pi * f * 7.1 * t) * np.exp(-t / 0.05)
    return x * np.minimum(1, t / 0.003) * np.minimum(1, (d - t) / 0.05).clip(0) * v
def flauta(m, d, v=0.12):
    t = tt(d); f = mid(m) * (1 + 0.005 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / 0.3)); ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.minimum(1, t / 0.06) * np.minimum(1, (d - t) / 0.08).clip(0); return (np.sin(ph) + 0.12 * np.sin(2 * ph) + banda(ruido(d), 1500, 5000) * 0.04) * env * v
def violino(m, d, v=0.16):  # arco: dente de serra filtrado, vibrato que entra devagar, ataque lento
    t = tt(d); f = mid(m) * (1 + 0.009 * np.sin(2 * np.pi * 5.8 * t) * np.minimum(1, t / 0.5)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k * (1 if k < 6 else 0.6) for k in range(1, 16)); env = np.minimum(1, t / 0.18) * np.minimum(1, (d - t) / 0.25).clip(0)
    x = banda(x * env, 250, 4200); return (x + 0.15 * banda(x, 2500, 3500)) * v
def shaker(v=0.08): d = 0.09; return banda(ruido(d), 4000, 11000) * np.sin(np.pi * tt(d) / d) ** 2 * v
def aro(v=0.2): d = 0.06; return (np.sin(2 * np.pi * 1700 * tt(d)) * 0.6 + banda(ruido(d), 2000, 6000)) * dec(d, 0.012) * v
def tom(f=90, v=0.8): d = 0.5; t = tt(d); return np.sin(2 * np.pi * (f + 40 * np.exp(-t / 0.04)) * t) * dec(d, 0.2) * v + banda(ruido(d), 100, 900) * dec(d, 0.03) * v * 0.3

def m_brega():  # "Valdo Vencedor" — tecnobrega romântico de propaganda, Fá maior, 128 bpm (F Dm Bb C)
    bpm = 128; b = 60 / bpm; s = b / 4; L = 16 * 4 * b; n = int(L * SR); x = np.zeros(n + 2 * SR)
    AC = [(41, [65, 69, 72]), (38, [62, 65, 69]), (46, [62, 65, 70]), (36, [64, 67, 72])]
    mel = [77, 0, 76, 77, 79, 0, 77, 76, 74, 0, 0, 72, 74, 76, 77, 0, 74, 0, 72, 74, 76, 0, 74, 72, 70, 0, 72, 74, 72, 0, 0, 0]
    for c in range(16):
        t0 = c * 4 * b; raiz, notas = AC[c % 4]
        for k in range(4): mixa(x, kick(0.7), int((t0 + k * b) * SR))
        for k in (1, 3): mixa(x, palma(0.35), int((t0 + k * b) * SR))
        for k in range(16): mixa(x, chimbal(0.09 if k % 2 else 0.05), int((t0 + k * s) * SR))
        for k in (2, 6, 10, 14): mixa(x, banda(saw(mid(raiz + 12), s * 1.6) * dec(s * 1.6, 0.08), None, 1200) * 0.35, int((t0 + k * s) * SR))
        for k in range(8): mixa(x, baixo(raiz + (12 if k % 2 else 0), b / 2 * 0.9, 0.45), int((t0 + k * b / 2) * SR))
        mixa(x, pad(notas, 4 * b + 0.5, 0.1, 2400), int(t0 * SR))
        if c >= 4:
            for k in range(8):
                m = mel[((c - 4) * 8 + k) % len(mel)]
                if m: d = b / 2 * 0.95; mixa(x, banda(sq(mid(m) * (1 + 0.004 * np.sin(2 * np.pi * 6 * tt(d))), d, 0.3) * dec(d, 0.5, 0.005), 300, 5000) * 0.07, int((t0 + k * b / 2) * SR))
    return x[:n]
def m_muzak():  # música de elevador de shopping: bossa suave, Dó maior 7M, 100 bpm (C7M Am7 Dm7 G7)
    bpm = 100; b = 60 / bpm; L = 16 * 4 * b; n = int(L * SR); x = np.zeros(n + 3 * SR)
    AC = [(36, [52, 55, 59, 64]), (45, [55, 60, 64, 67]), (38, [53, 57, 60, 64]), (43, [53, 57, 59, 65])]
    bossa = [0, 1.5, 3, 4.5, 6]  # colcheias
    mel = [(0, 3, 76), (3, 1, 74), (4, 4, 72), (8, 2, 69), (10, 2, 72), (12, 4, 74), (16, 3, 79), (19, 1, 77), (20, 4, 76), (24, 2, 74), (26, 2, 72), (28, 4, 71)]
    for c in range(16):
        t0 = c * 4 * b; raiz, notas = AC[c % 4]
        for p in bossa:
            for m in notas: mixa(x, rhodes(m, b * 0.9, 0.06), int((t0 + p * b / 2) * SR))
        mixa(x, baixo(raiz, b * 1.4, 0.35), int(t0 * SR)); mixa(x, baixo(raiz + 7, b * 1.4, 0.3), int((t0 + 2 * b) * SR))
        for k in range(8): mixa(x, shaker(0.07 if k % 2 else 0.1), int((t0 + k * b / 2) * SR))
        for p in (0, 1.5, 3.5): mixa(x, aro(0.12), int((t0 + p * b) * SR))
        for a, d, m in mel:
            if (c % 8) * 4 <= a < (c % 8) * 4 + 4: mixa(x, flauta(m, d * b, 0.1), int((t0 + (a - (c % 8) * 4) * b) * SR))
    return banda(x, 60, 9000)[:n]
def m_violino():  # violino triste sobre piano e cordas, Ré menor, 62 bpm (Dm Bb F A)
    bpm = 62; b = 60 / bpm; L = 32 * b; n = int(L * SR); x = np.zeros(n + 4 * SR)
    AC = [(38, [50, 53, 57]), (34, [50, 53, 58]), (41, [48, 53, 57]), (33, [49, 52, 57])]
    for c in range(8):
        t0 = c * 4 * b; raiz, notas = AC[c % 4]
        mixa(x, pad([m for m in notas] + [raiz], 4 * b + 1.2, 0.09, 1600), int(t0 * SR))
        for k in range(8): arp = [raiz + 12, notas[0] + 12, notas[1] + 12, notas[2] + 12]; mixa(x, piano(arp[k % 4], 2.0, 0.12), int((t0 + k * b / 2) * SR))
    mel = [(0, 3, 69), (3, 1, 70), (4, 4, 69), (8, 2, 74), (10, 2, 72), (12, 4, 70), (16, 3, 69), (19, 1, 67), (20, 4, 65), (24, 2, 64), (26, 2, 65), (28, 4, 61)]
    for a, d, m in mel: mixa(x, violino(m + 12, d * b + 0.3, 0.13), int(a * b * SR))
    return reverb(x, 1.8, 0.25, 200, 6000)[:n]
def m_percussao():  # tensão de fuga: tambores graves, ostinato de cordas e pulso, 100 bpm
    bpm = 100; b = 60 / bpm; s = b / 4; L = 16 * 4 * b; n = int(L * SR); x = np.zeros(n + 2 * SR)
    pad_ = [0, 3, 6, 8, 11, 14]; ost = [50, 50, 53, 50, 55, 50, 53, 51]
    for c in range(16):
        t0 = c * 4 * b
        for k in pad_: mixa(x, tom(70 if k % 2 else 52, 0.9), int((t0 + k * s) * SR))
        for k in (4, 12): mixa(x, surdo(0.8), int((t0 + k * s) * SR))
        for k in range(16): mixa(x, banda(saw(mid(ost[k % 8]), s * 0.9) * dec(s * 0.9, 0.08, 0.004), 150, 2500) * 0.12, int((t0 + k * s) * SR))
        if c % 4 == 3:
            for k in range(8): mixa(x, caixa(0.1 + 0.03 * k), int((t0 + 2 * b + k * s) * SR))
        mixa(x, metal(38, 4 * b, 0.12, 600), int(t0 * SR))
    return x[:n]

print('sintetizando música...')
BAT = ler(os.path.join(RAIZ, 'sfx', 'batucada_multidao.mp3'))
TRILHAS = {'triste': m_triste, 'tensao': m_tensao, 'acao': m_acao, 'marchinha': m_marchinha, 'estrada': m_estrada, 'brega': m_brega, 'muzak': m_muzak, 'violino': m_violino,
           'percussao': m_percussao, 'bat': lambda: BAT}
AMOSTRAS = {}
MB = np.zeros(N)
for k, f in TRILHAS.items():
    g = np.zeros(N); usa = False
    for s in TL['shots']:
        if s['mus'] and s['mus'][0] == k: g[int(s['t0'] * SR):int(s['t1'] * SR)] = s['mus'][1]; usa = True
    if not usa: continue
    v = f(); AMOSTRAS[k] = v; MB += rmsn(loopa(v, N, 0.6), 0.1) * media(g, int(0.7 * SR)); print('  música', k, '%.1f s' % (len(v) / SR))

# ---------- falas ----------
QUEMG = {'TONINHO': 1.12}
GL = {'v12': 0.95, 'vip01': 1.05}
RADIO = {'v01': [(0, 1.0)]}  # o anúncio do Valdo chega pelo rádio PX / painel
PA = {'v12'}  # Valdo no microfone do palco (caixas de som)
REV = {'n01': (1.8, 0.22), 'v12': (2.2, 0.4), 'v09': (1.4, 0.18), 'v10': (1.4, 0.18), 'v11': (1.2, 0.15)}
SECO = {'abre', 'painel', 'mari', 'kaique', 'oferta', 'helena2', 'farmacia', 'flash'}  # cabine, escritório e farmácia: sem eco de átrio
def radio(a):
    b = banda(a, 380, 3000); b = np.tanh(3.5 * b / (np.max(np.abs(b)) + 1e-9)) * 0.5; b = rmsn(b, rms(a))
    return b + banda(rng.standard_normal(len(a)), 1500, 6000) * 0.012
VOX = np.zeros(N)
for s in TL['shots']:
    for l in s['lines']:
        a = ler(os.path.join(AQUI, 'vozes_trim', l['id'] + '.wav'))
        g = np.abs(a) > 0.02; r = np.sqrt(np.mean(a[g] ** 2)) if g.any() else 0.1; a = a * (0.14 / r) * QUEMG.get(l['quem'], 1.0) * GL.get(l['id'], 1.0)
        if l['id'] in RADIO:
            xs, ys = zip(*RADIO[l['id']]); w = np.interp(np.arange(len(a)) / SR, xs, ys); a = a * (1 - w) + radio(a) * w
        if l['id'] in PA: a = rmsn(np.tanh(2.0 * banda(a, 150, 6000) / (np.max(np.abs(a)) + 1e-9)), rms(a))
        if l['id'] in REV: a = reverb(a, *REV[l['id']])
        elif s['id'] not in SECO: a = reverb(a, 0.9, 0.1, 300, 5000)
        mixa(VOX, fade(a, 0.003, 0.02), int(l['t0'] * SR))

# ---------- efeitos pontuais ----------
FXB = np.zeros(N); AMB = np.zeros(N); conta = 0; uso = {}; GLACO = {k: np.zeros(N) for k in LOOP}
for s in TL['shots']:
    for nome, at, g in s['sfx']:
        nome = TROCA.get((s['id'], nome), nome)
        if nome is None: continue
        if nome in LACOS:
            GLACO[nome][int(at * SR):int(s['t1'] * SR)] = np.maximum(GLACO[nome][int(at * SR):int(s['t1'] * SR)], g); continue
        if nome in VARIA: k = uso.get(nome, 0); uso[nome] = k + 1; nome = VARIA[nome][k % len(VARIA[nome])]
        if nome not in FX: print('  !! sem som:', nome); continue
        mixa(FXB, FX[nome], int(at * SR), g); conta += 1
        if nome.startswith('splat'): mixa(FXB, FX['splat_s'], int(at * SR), g * 0.35)
def em(sid, dt, nome, g):
    global conta; s = SH[sid]; t = s['t0'] + dt if dt >= 0 else s['t1'] + dt; mixa(FXB, FX[nome], int(t * SR), g); conta += 1
em('titulo', 0.1, 'impacto', 0.7); em('spray', 3.1, 'impacto', 0.55); em('kraack', 0.05, 'vidro_racha', 0.6); em('fim', 0.0, 'impacto', 0.5); em('dez', -1.6, 'impacto', 0.3)
em('jonasZ', 3.6, 'rosna', 0.6); em('jonasZ', 2.8, 'tensao_sting', 0.5); em('olham', 2.3, 'tensao_sting', 0.35)
for k in range(5): em('racha', 0.3 + k * 0.8, VARIA['zumbi'][k % 4], 0.35)
for k in range(4): em('kraack', 0.2 + k * 0.25, VARIA['zumbi'][k % 4], 0.5)
for k in range(3): em('spray', 2.4 + k * 0.7, 'rosna' if k % 2 else 'gemido', 0.4)
ACAO = {'spray', 'corta', 'falsa', 'decola', 'racha', 'kraack', 'junto', 'cabecas', 'heli'}
for i, s in enumerate(TL['shots'][1:], 1):
    if s['id'] in ACAO and IDS[i - 1] in ACAO: mixa(FXB, s_whoosh(0.4), int((s['t0'] - 0.2) * SR), 0.2); conta += 1
# camas contínuas por cenário
CENA = {'dutra': ['abre', 'painel', 'mari', 'kaique'], 'fora': ['titulo', 'chegada'],
        'shop': ['brutus', 'escada', 'helena1', 'tour', 'vidro', 'zefa1', 'bolso', 'farmacia', 'remedio', 'mangueira', 'filha', 'dormem', 'mao', 'live', 'spray', 'corta', 'falsa', 'olham',
                 'farinha', 'dez', 'palco', 'faders', 'heli', 'brutus2', 'junto', 'saudade', 'racha', 'jonasZ', 'kraack'],
        'quarentena': ['vidro', 'live', 'spray', 'corta', 'falsa', 'olham', 'farinha', 'dez', 'jonasZ'], 'valdo': ['oferta', 'helena2'], 'horda': ['cabecas', 'heli', 'brutus2', 'junto', 'saudade', 'decola', 'racha', 'jonasZ', 'kraack', 'fim']}
def faixa(cena, g=1.0, so=None):
    m = np.zeros(N)
    for sid in (so or CENA[cena]): s = SH[sid]; m[int(s['t0'] * SR):int(s['t1'] * SR)] = g
    return m
for nome, cena, g in (('vento', 'dutra', 0.22), ('zumbis_longe', 'dutra', 0.25), ('vento', 'fora', 0.3), ('grilos', 'fora', 0.3), ('zumbis_longe', 'fora', 0.2), ('ar_cond', 'shop', 0.22),
                      ('zumbis_longe', 'quarentena', 0.3), ('hum', 'valdo', 0.4), ('horda', 'horda', 0.35), ('zumbis_longe', 'horda', 0.4)):
    GLACO[nome] = np.maximum(GLACO[nome], faixa(cena, g))
for nome, gl in GLACO.items():
    if gl.any(): AMB += loopa(LOOP[nome], N, 1.0) * media(gl, int(0.45 * SR))

# ---------- mixagem: ducking da música e dos ambientes sob as falas, estéreo leve ----------
e = media(np.abs(VOX), int(0.05 * SR)); duck = media(1.0 - 0.62 * np.clip(e / 0.03, 0, 1), int(0.25 * SR))
M = MB * 0.68 * duck; A = AMB * 0.6 * (0.55 + 0.45 * duck); F = FXB * 0.6
centro = VOX + F + (M + A) * 0.85
lado = 0.18 * ((M + A) - np.roll(M + A, int(0.013 * SR)))
L, R = np.tanh((centro + lado) * 1.2) / 1.2, np.tanh((centro - lado) * 1.2) / 1.2
if os.environ.get('STEMS'):
    pst = os.path.join(OUT, 'stems'); os.makedirs(pst, exist_ok=True)
    for nome, x in (('1_vozes', VOX), ('2_musica', M), ('3_ambiente', A), ('4_efeitos', F)): wav(os.path.join(pst, nome + '.wav'), x)
    print('camadas gravadas em', pst); raise SystemExit
bruto = os.path.join(OUT, 'audio_bruto.wav'); wav(bruto, np.stack([L, R], 1).reshape(-1), 2)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', bruto, '-af', 'loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
mjs = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', r, re.S).group(0))
af = 'loudnorm=I=-14:TP=-1.0:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true' % (mjs['input_i'], mjs['input_tp'], mjs['input_lra'], mjs['input_thresh'], mjs['target_offset'])
final = os.path.join(OUT, 'audio.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', bruto, '-af', af, '-ar', str(SR), final], check=True)
print('ok: %s  duração %.1f s  efeitos pontuais: %d (%.1f a cada 10 s)  loudness antes: %s LUFS' % (final, TOTAL, conta, conta / TOTAL * 10, mjs['input_i']))
for k, v in AMOSTRAS.items():
    if k != 'bat': wav(os.path.join(OUT, 'musica_%s.wav' % k), pico(v[:int(20 * SR)], 0.8))
