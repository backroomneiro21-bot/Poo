# Ep. 6 "Aparecida": trilha de áudio completa.
# Falas (vozes_trim/*.wav, eleven v4) + música sintetizada (amanhecer na Dutra, órgão e coro do Santuário, a toada da Vó virando hino
# com sanfona/zabumba/sinos, esperança, o pulso roxo do Valdo, tensão, ação, triste, violino) + efeitos (sinos de bronze, gota em câmera lenta,
# extintor de neblina, telefone via satélite, helicóptero) + ambientes por cenário (cabine, Santuário, Sala das Velas, escritório).
# Tempos: beats.mjs (o mesmo arquivo que o story.js usa para os quadros).
# uso: python3 ep06/montar_ep06.py   -> ep06/mix/audio.wav (estéreo, master em -14 LUFS) + ep06/mix/stems/*.wav
import json, os, re, subprocess, wave
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); OUT = os.path.join(AQUI, 'mix'); os.makedirs(OUT, exist_ok=True)
SR = 48000; rng = np.random.default_rng(2055)

# ---------- linha do tempo (lida do beats.mjs pelo node) ----------
JS = ("import('./ep06/beats.mjs').then(m=>console.log(JSON.stringify({total:m.TOTAL_S, frames:m.TOTAL, shots:m.SHOTS.map(s=>({id:s.id,t0:s.t0,t1:s.t1,"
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

# =====================================================================================================
# ---------- efeitos de arquivo (os mesmos da série) ----------
FX = {}; LOOP = {}
def arq(nome, p, g=1.0, lo=None, hi=None, vel=1.0, a=0.0, b=None, laco=False):
    x = ler(os.path.join(RAIZ, p), int(SR / vel)) if vel != 1.0 else ler(os.path.join(RAIZ, p))
    x = x[int(a * SR):int(b * SR) if b else None]
    if lo or hi: x = banda(x, lo, hi)
    if laco: LOOP[nome] = rmsn(loopa(fade(x, 0.3, 0.3), int(30 * SR), 1.0), 0.1) * g
    else: FX[nome] = pico(fade(x, 0.004, 0.08), 0.8) * g
E3 = 'ep03/sfx/'
# a frigideira da Vó Zefa (o mesmo "PÁ" do Ep. 1), em três afinações
arq('pa_arq', 'sfx/pa.mp3', b=1.0); arq('pa2_arq', 'sfx/pa.mp3', 0.95, vel=0.86, b=1.1); arq('pa3_arq', 'sfx/pa.mp3', 0.85, vel=1.14, b=0.9)
arq('vidro_quebra', 'ep04/sfx/vidro_quebra.mp3', 0.8, a=0.15); arq('vidro_bate', E3 + 'vidro_bate.mp3', a=0.33, b=1.35)
arq('mordida', E3 + 'mordida.mp3', a=0.45, b=2.7); arq('freio_ar', E3 + 'freio_ar.mp3', a=0.15, b=5.8); arq('porta_bau_arq', E3 + 'porta_bau.mp3', a=3.8, b=5.6)
arq('buzina', 'ep02/sfx/buzina_bitrem.mp3', a=0.2, b=2.4); arq('notif', 'ep02/sfx/notificacao.mp3'); arq('passos_corre', 'ep02/sfx/passos_correndo.mp3', 0.8)
arq('titulo', 'sfx/titulo_impacto.mp3', 0.8); arq('grito', 'sfx/grito.mp3', 0.8, a=1.2, b=4.2); arq('grito_b', 'sfx/grito.mp3', 0.9, vel=0.8, a=1.2, b=4.0)
arq('rosna', E3 + 'zumbi_rosna.mp3', a=0.0, b=1.7); arq('rosna2', E3 + 'zumbi_rosna.mp3', a=1.85, b=5.7)
arq('gemido', 'sfx/zumbis_gemendo.mp3', a=0.0, b=2.8); arq('gemido2', 'sfx/zumbis_gemendo.mp3', a=2.6, b=6.0)
arq('zumbi_baixo', 'sfx/zumbis_gemendo.mp3', 0.8, None, 1200, vel=0.8)
arq('horda_longe', 'sfx/zumbis_gemendo.mp3', 1.0, None, 900, vel=0.85, laco=True); arq('horda', E3 + 'horda.mp3', laco=True)
arq('diesel', E3 + 'diesel_cabine.mp3', laco=True); arq('tique', E3 + 'relogio.mp3', laco=True)
DIESEL = ler(os.path.join(RAIZ, E3 + 'diesel_cabine.mp3'))

# ---------- efeitos sintetizados do Ep. 5 (reaproveitados) ----------
def s_pano(d=0.5):  # pano/lenço: farfalhar
    t = tt(d); g = 0.3 + media((rng.random(len(t)) > 0.995).astype(float), 400) * 30
    return fade(pico(banda(ruido(d), 1500, 7500) * g * np.sin(np.pi * t / d) ** 0.8, 0.55), 0.01, 0.06)
def s_manga(): x = np.zeros(int(0.9 * SR)); mixa(x, s_pano(0.35), 0); mixa(x, s_pano(0.4), int(0.4 * SR), 0.8); return x
def s_gira():  # frigideira girando na mão: dois zunidos + brilho metálico
    x = np.zeros(int(1.0 * SR)); mixa(x, s_whoosh(0.35), 0, 0.8); mixa(x, s_whoosh(0.4), int(0.38 * SR))
    t = tt(0.8); mixa(x, (np.sin(2 * np.pi * 1320 * t) + 0.5 * np.sin(2 * np.pi * 2870 * t)) * dec(0.8, 0.25) * 0.08, int(0.7 * SR)); return pico(x, 0.6)
def s_pa(arqv):  # golpe da frigideira: o PÁ gravado + corpo grave + "anel" do ferro fundido
    d = 1.2; t = tt(d); x = np.zeros(int(d * SR)); mixa(x, FX[arqv], 0)
    mixa(x, np.sin(2 * np.pi * (70 + 60 * np.exp(-t / 0.02)) * t) * dec(d, 0.09) * 0.5, 0)
    mixa(x, sum(a * np.sin(2 * np.pi * f * t) * dec(d, tau) for f, a, tau in ((612, 0.14, 0.35), (1453, 0.09, 0.25), (2391, 0.06, 0.18))), 0); return pico(x, 0.9)
def s_ossos():  # estalo de ossos
    d = 0.4; x = np.zeros(int(d * SR))
    for k in range(6): mixa(x, banda(ruido(0.02), 1200, 7000) * dec(0.02, 0.003), int((0.01 + rng.random() * 0.12) * SR), 0.5 + 0.5 * rng.random())
    mixa(x, np.sin(2 * np.pi * 95 * tt(0.2)) * dec(0.2, 0.04) * 0.6, 0); return pico(x, 0.7)
def s_cai(f0=1.0):  # corpo caindo no piso
    d = 0.9; t = tt(d); x = np.sin(2 * np.pi * (55 * f0 + 30 * np.exp(-t / 0.03)) * t) * dec(d, 0.12) + banda(ruido(d), 80, 1200) * dec(d, 0.06) * 0.7
    mixa(x, s_pano(0.35) * 0.4, int(0.05 * SR)); mixa(x, banda(ruido(0.15), 80, 900) * dec(0.15, 0.03) * 0.4, int(0.22 * SR)); return fade(pico(x, 0.9), 0.0005, 0.1)
def s_rasteira():
    x = np.zeros(int(0.9 * SR)); mixa(x, banda(s_whoosh(0.4), None, 1500), 0, 0.9); d = 0.4; t = tt(d)
    mixa(x, banda(ruido(d), 300, 3000) * np.sin(np.pi * t / d) * 0.4, int(0.3 * SR)); return pico(x, 0.7)
def s_capacete():  # frigideira no capacete de bike: plástico oco
    d = 0.5; t = tt(d); x = (np.sin(2 * np.pi * 640 * t) + 0.6 * np.sin(2 * np.pi * 1510 * t) + 0.3 * np.sin(2 * np.pi * 2280 * t)) * dec(d, 0.05)
    x += banda(ruido(d), 800, 5000) * dec(d, 0.01) * 0.8; return fade(pico(x, 0.8), 0.0005, 0.05)
def s_corrente():  # cordão de ouro balançando
    d = 1.0; x = np.zeros(int(d * SR))
    for k in range(18): f = 3500 + 4000 * rng.random(); mixa(x, np.sin(2 * np.pi * f * tt(0.05)) * dec(0.05, 0.01) * (0.3 + 0.5 * rng.random()), int(rng.random() ** 1.3 * 0.8 * SR))
    return pico(x, 0.6)
def s_clique():
    x = np.zeros(int(0.25 * SR))
    for o, g in ((0, 1.0), (0.07, 0.7)): mixa(x, banda(ruido(0.02), 1500, 8000) * dec(0.02, 0.004) + np.sin(2 * np.pi * 2200 * tt(0.02)) * dec(0.02, 0.005) * 0.4, int(o * SR), g)
    return pico(x, 0.7)
def s_flash_cam():  # flash carregando (agudo subindo) + estouro
    d = 0.6; t = tt(d); x = sweep(1800, 7500, d) * (t / d) ** 2 * 0.15; y = np.zeros(int(0.9 * SR)); mixa(y, x, 0)
    mixa(y, banda(ruido(0.12), 1000, 9000) * dec(0.12, 0.02), int(0.6 * SR)); return pico(y, 0.6)
def s_vara():  # pau de selfie quebrando
    d = 0.5; x = banda(ruido(d), 1500, 9000) * dec(d, 0.015) + banda(ruido(d), 300, 2000) * dec(d, 0.05) * 0.5
    mixa(x, banda(ruido(0.05), 2000, 8000) * dec(0.05, 0.008), int(0.06 * SR), 0.6); return fade(pico(x, 0.8), 0.0005, 0.05)
def s_respira(d=4.0):  # respiração pesada e chiada (a Vó cansada)
    x = np.zeros(int(d * SR)); c = 1.25
    for k in range(int(d / c) + 1):
        for o, dd, lo, hi, g in ((0, 0.55, 600, 3000, 0.7), (0.6, 0.6, 400, 2200, 0.5)):
            tq = tt(dd); w = banda(ruido(dd), lo, hi) * np.sin(np.pi * tq / dd) ** 1.5 * g
            w += np.sin(2 * np.pi * 950 * tq) * np.sin(np.pi * tq / dd) ** 2 * 0.03 * (o == 0); mixa(x, w, int((k * c + o) * SR))
    return fade(pico(x, 0.4), 0.05, 0.3)
def s_beijo(): d = 0.2; t = tt(d); x = banda(ruido(d), 1000, 5000) * dec(d, 0.03, 0.01) * 0.6 + np.sin(2 * np.pi * (900 - 2000 * t) * t) * dec(d, 0.02) * 0.4; return fade(pico(x, 0.5))
def s_bluetooth():  # "tu-ru-lin" de pareamento
    x = np.zeros(int(0.8 * SR))
    for k, m in enumerate((79, 84, 88)): mixa(x, np.sin(2 * np.pi * mid(m) * tt(0.25)) * dec(0.25, 0.09, 0.004) * 0.4, int(k * 0.11 * SR))
    return x
def s_caixinha_cai():  # caixinha de som batendo no chão e quicando
    x = np.zeros(int(0.9 * SR))
    for o, g in ((0, 1.0), (0.22, 0.45), (0.36, 0.25)):
        d = 0.15; t = tt(d); mixa(x, (np.sin(2 * np.pi * 420 * t) * 0.5 + banda(ruido(d), 300, 3500)) * dec(d, 0.025), int(o * SR), g)
    return pico(x, 0.7)
def s_gelo_estala():  # gelo estalando (o frio travando os zumbis)
    d = 0.8; x = np.zeros(int(d * SR))
    for k in range(10): f = 2500 + 5000 * rng.random(); mixa(x, (banda(ruido(0.03), 2000, 10000) + np.sin(2 * np.pi * f * tt(0.03)) * 0.5) * dec(0.03, 0.005), int(rng.random() ** 1.5 * 0.6 * SR), 0.3 + 0.7 * rng.random())
    mixa(x, sweep(180, 90, 0.5) * dec(0.5, 0.15) * 0.3, 0); return pico(x, 0.7)
def s_trava():  # trava da porta do baú (alavanca de ferro)
    y = np.zeros(int(0.8 * SR)); mixa(y, s_metal_bate(1.6) * 0.5, 0); mixa(y, s_macaneta(), int(0.25 * SR), 0.7); return pico(y, 0.8)
def s_porta_bau(): y = np.zeros(int(2.0 * SR)); mixa(y, FX['porta_bau_arq'], 0); mixa(y, s_impacto() * 0.5, int(0.02 * SR)); mixa(y, s_metal_bate(0.7) * 0.5, int(0.02 * SR)); return pico(y, 0.9)
def s_re_bip(d=4.0):  # sinal de ré do caminhão
    x = np.zeros(int(d * SR)); b = tt(0.45); bip = np.tanh(2 * np.sin(2 * np.pi * 1040 * b)) * np.minimum(1, b / 0.01) * np.minimum(1, (0.45 - b) / 0.01)
    for k in range(int(d / 0.9)): mixa(x, bip, int(k * 0.9 * SR))
    return banda(x, 400, 4000) * 0.4
def s_bom():  # a Saudade encostando na doca: baque grave + chapa
    y = np.zeros(int(2.0 * SR)); mixa(y, s_impacto(), 0); mixa(y, s_metal_bate(0.55), 0, 0.8); mixa(y, s_metal_bate(0.8) * 0.4, int(0.09 * SR)); return pico(y, 0.95)
def s_farinha():  # saco de farinha estourando: papel rasgando + "puf"
    d = 1.0; t = tt(d); x = banda(ruido(d), 150, 2500) * np.minimum(1, t / 0.01) * np.exp(-t / 0.18) * 0.8
    mixa(x, banda(ruido(0.12), 1500, 7000) * dec(0.12, 0.04) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 90 * tt(0.12)))), 0, 0.6)
    mixa(x, banda(ruido(0.8), 2000, 9000) * dec(0.8, 0.3, 0.1) * 0.15, int(0.1 * SR)); return fade(pico(x, 0.8), 0.0005, 0.1)
def s_prateleira():  # gôndola tombando: metal + latas rolando
    d = 2.2; x = np.zeros(int(d * SR)); mixa(x, s_metal_bate(0.45), 0); mixa(x, s_metal_bate(0.6) * 0.7, int(0.15 * SR))
    for k in range(30):
        f = 900 + 2500 * rng.random(); i = int((0.1 + rng.random() ** 1.4 * 1.8) * SR); dd = 0.1
        mixa(x, (np.sin(2 * np.pi * f * tt(dd)) + 0.5 * np.sin(2 * np.pi * f * 2.3 * tt(dd))) * dec(dd, 0.02) * 0.3 + banda(ruido(dd), 1000, 6000) * dec(dd, 0.005) * 0.3, i, 0.4 + 0.6 * rng.random())
    return pico(x, 0.85)
def s_porta_cf():  # barra antipânico da porta corta-fogo + folha girando e batendo
    y = np.zeros(int(1.6 * SR)); mixa(y, s_metal_bate(1.4) * 0.5, 0); mixa(y, s_porta() * 0.8, int(0.05 * SR))
    d = 0.8; t = tt(d); mixa(y, sweep(300, 180, d) * np.sin(np.pi * t / d) * 0.08, int(0.1 * SR)); return pico(y, 0.9)
def s_porta_bate(f0=1.0):  # zumbis esmurrando a porta de aço pelo outro lado (abafado)
    d = 1.0; t = tt(d); x = np.sin(2 * np.pi * (58 * f0 + 40 * np.exp(-t / 0.02)) * t) * dec(d, 0.16) + banda(ruido(d), 60, 700) * dec(d, 0.05) * 0.8
    x += sum(a * np.sin(2 * np.pi * f * f0 * t) * dec(d, tau) for f, a, tau in ((213, 0.25, 0.3), (377, 0.18, 0.22), (611, 0.1, 0.15)))
    return fade(pico(banda(x, 30, 1800), 0.95), 0.0005, 0.1)
def s_trinco(): y = np.zeros(int(0.7 * SR)); mixa(y, s_macaneta(), 0); mixa(y, s_metal_bate(1.8) * 0.35, int(0.3 * SR)); return pico(y, 0.7)
def s_escorrega():  # costas escorregando pela porta até o chão
    d = 1.6; t = tt(d); x = banda(ruido(d), 400, 4000) * np.sin(np.pi * t / d) ** 0.6 * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) * 0.4
    mixa(x, s_cai(1.3) * 0.5, int(1.35 * SR)); return fade(pico(x, 0.6), 0.02, 0.1)
def s_ombro(): d = 0.9; t = tt(d); x = np.sin(2 * np.pi * (48 + 50 * np.exp(-t / 0.03)) * t) * dec(d, 0.2) + banda(ruido(d), 50, 500) * dec(d, 0.06) * 0.6; return fade(pico(x, 0.95), 0.0005, 0.1)
def s_porta_coracao(d=7.0):  # a porta batendo como um coração lento (lub-dub do outro lado)
    x = np.zeros(int(d * SR)); b = 60 / 50
    for k in range(int(d / b)):
        mixa(x, s_porta_bate(0.85), int(k * b * SR), 0.75); mixa(x, s_porta_bate(0.95), int((k * b + 0.26) * SR), 0.5)
    return banda(x, 30, 900)
def s_clang():  # a frigideira de ferro caindo no concreto: anel longo, dois quiques
    d = 3.2; t = tt(d); x = np.zeros(int(d * SR))
    for o, g in ((0, 1.0), (0.21, 0.45), (0.33, 0.2)):
        tq = tt(d - o); w = sum(a * np.sin(2 * np.pi * f * tq) * np.exp(-tq / tau) for f, a, tau in ((407, 0.5, 1.4), (1093, 0.35, 0.9), (1781, 0.25, 0.6), (2652, 0.18, 0.4), (3420, 0.1, 0.25)))
        w += banda(rng.standard_normal(len(tq)), 1500, 8000) * np.exp(-tq / 0.006) * 0.8; mixa(x, w * np.minimum(1, tq / 0.0005), int(o * SR), g)
    return fade(pico(x, 0.9), 0.0005, 0.6)
def s_no(): x = np.zeros(int(0.8 * SR)); mixa(x, s_pano(0.25), 0); mixa(x, s_pano(0.2) * 1.2, int(0.35 * SR)); return pico(x, 0.5)
def s_porta_explode():  # a porta corta-fogo arrebentando: estrondo, metal torcendo, estilhaços
    d = 3.0; y = np.zeros(int(d * SR)); mixa(y, s_impacto(), 0); mixa(y, s_metal_bate(0.5), 0, 0.9); mixa(y, s_metal_bate(0.75) * 0.6, int(0.12 * SR))
    mixa(y, banda(ruido(1.0), 200, 6000) * dec(1.0, 0.25) * 0.5, 0); mixa(y, sweep(240, 120, 1.2) * dec(1.2, 0.5) * 0.15, int(0.2 * SR))
    for k in range(20): mixa(y, banda(ruido(0.05), 1500, 8000) * dec(0.05, 0.008), int((0.15 + rng.random() * 1.2) * SR), 0.2 + 0.4 * rng.random())
    return pico(y, 0.95)
def s_salto(): y = np.zeros(int(0.9 * SR)); mixa(y, s_whoosh(0.35), 0, 0.7); mixa(y, s_metal_bate(0.9) * 0.6, int(0.45 * SR)); return pico(y, 0.7)
def s_agarra(): y = np.zeros(int(0.6 * SR)); mixa(y, s_pano(0.25) * 1.3, 0); mixa(y, banda(ruido(0.1), 200, 2000) * dec(0.1, 0.02), 0, 0.6); return pico(y, 0.7)
def s_soco(): d = 0.5; t = tt(d); x = np.sin(2 * np.pi * (80 + 70 * np.exp(-t / 0.015)) * t) * dec(d, 0.07) + banda(ruido(d), 300, 5000) * dec(d, 0.015) * 0.8; return fade(pico(x, 0.95), 0.0005, 0.05)
def s_puxa(): y = np.zeros(int(1.0 * SR)); mixa(y, s_pano(0.5), 0); mixa(y, s_metal_bate(1.1) * 0.4, int(0.55 * SR)); return pico(y, 0.6)
def s_diesel_sai(d=7.0):  # a Saudade arrancando: ar do freio soltando + diesel subindo de giro
    n = int(d * SR); y = np.zeros(n); k = np.arange(n) / n; src = DIESEL[:int(len(DIESEL) * 0.9)]
    vel = 0.85 + 0.55 * k ** 1.3; pos = np.cumsum(vel) % (len(src) - 1); w = np.interp(pos, np.arange(len(src)), src)
    y += rmsn(w, 0.2) * (0.6 + 0.4 * k) * np.minimum(1, (d * (1 - k)) / 1.5 + 0.35); mixa(y, banda(FX['freio_ar'], 800, None) * 0.35, 0)
    return fade(pico(y, 0.8), 0.05, 0.8)
def s_relogio_tira():  # velcro da pulseira
    d = 0.7; t = tt(d); x = banda(ruido(d), 1000, 8000) * (rng.random(len(t)) > 0.7) * np.sin(np.pi * t / d) ** 0.5; return fade(pico(x, 0.5), 0.01, 0.05)
def s_bip(): d = 0.12; t = tt(d); return np.sign(np.sin(2 * np.pi * 3900 * t)) * np.minimum(1, t / 0.003) * np.minimum(1, (d - t) / 0.003) * 0.25
def s_alarme_shop(d=6.0):  # alarme de incêndio do shopping (sirene eletrônica, longe, com eco)
    x = np.zeros(int(d * SR))
    for k in range(int(d / 1.2)):
        for o, f in ((0, 760), (0.3, 980)):
            dd = 0.28; t = tt(dd); mixa(x, np.tanh(2 * np.sin(2 * np.pi * f * t)) * np.minimum(1, t / 0.01) * np.minimum(1, (dd - t) / 0.01), int((k * 1.2 + o) * SR), 0.5)
    return reverb(banda(x, 400, 3000), 2.0, 0.5)[:int(d * SR)]
def s_escada_parada():  # escada rolante parada: corrimão de metal rangendo
    d = 1.5; t = tt(d); f = 210 + 60 * np.sin(2 * np.pi * 0.7 * t); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 31 * t))) * 0.2
    x = banda(x, 150, 3000) * np.sin(np.pi * t / d); return reverb(fade(pico(x, 0.5)), 1.5, 0.3)
def s_passos_z(d=4.0):  # zumbis arrastando os pés
    x = np.zeros(int(d * SR))
    for k in range(int(d * 4)):
        dd = 0.35; t = tt(dd); w = banda(ruido(dd), 200, 2500) * np.sin(np.pi * t / dd) ** 2 * 0.3; w[:int(0.06 * SR)] += banda(ruido(0.06), 80, 900) * dec(0.06, 0.02)
        mixa(x, w, int((k * 0.25 + rng.random() * 0.1) * SR), 0.3 + 0.7 * rng.random())
    return fade(pico(x, 0.6), 0.2, 0.4)
def s_passaros(d=8.0):  # passarinhos do amanhecer
    x = np.zeros(int(d * SR))
    for k in range(int(d * 2.2)):
        i0 = int(rng.random() * (d - 0.4) * SR); f0 = 2600 + 2400 * rng.random(); n = 2 + int(rng.random() * 4)
        for j in range(n): dd = 0.07; mixa(x, sweep(f0, f0 * (1.25 + 0.3 * rng.random()), dd) * np.sin(np.pi * tt(dd) / dd) * 0.2, i0 + int(j * 0.09 * SR))
    return fade(x, 0.3, 0.3)
def s_ambiente_shop(d=8.0):  # shopping sem energia: ar parado, vento nas claraboias, goteira
    t = tt(d); x = banda(ruido(d), 50, 400) * 0.35 + banda(ruido(d), 400, 1500) * 0.06 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t))
    for k in range(int(d / 1.7)): mixa(x, s_pingo(0.8 + 0.4 * rng.random()) * 0.15, int((k * 1.7 + rng.random() * 0.5) * SR))
    return fade(x, 0.3, 0.3)
def s_gritos():  # gente gritando no átrio (o pânico das 04h20)
    y = np.zeros(int(4.0 * SR))
    for o, v, g in ((0, 1.0, 0.8), (0.4, 1.18, 0.55), (0.9, 0.9, 0.5), (1.3, 1.3, 0.35)):
        src = FX['grito']; n = int(len(src) / v); w = np.interp(np.arange(n) * v, np.arange(len(src)), src); mixa(y, w, int(o * SR), g)
    return pico(reverb(y, 1.6, 0.35)[:int(4.0 * SR)], 0.8)
def s_gritos_z():  # rugido da horda entrando
    y = np.zeros(int(3.0 * SR))
    for o, nm, g in ((0, 'rosna', 0.9), (0.2, 'gemido', 0.7), (0.35, 'rosna2', 0.6), (0.6, 'gemido2', 0.5)): mixa(y, FX[nm], int(o * SR), g)
    return pico(y, 0.85)

FX.update(pa=s_pa('pa_arq'), pa2=s_pa('pa2_arq'), pa3=s_pa('pa3_arq'), impacto=s_impacto(), pano=s_pano(), manga=s_manga(), gira=s_gira(), ossos=s_ossos(), cai=s_cai(), cai2=s_cai(0.85),
          rasteira=s_rasteira(), capacete=s_capacete(), corrente=s_corrente(), clique=s_clique(), flash_cam=s_flash_cam(), vara=s_vara(), respira=s_respira(), beijo=s_beijo(),
          carrinho=s_carrinhos(), bluetooth=s_bluetooth(), arremesso=s_whoosh(0.5), caixinha_cai=s_caixinha_cai(), gelo_estala=s_gelo_estala(), gelo_estala2=s_gelo_estala(), gelo_estala3=s_gelo_estala(),
          trava=s_trava(), porta_bau=s_porta_bau(), bom=s_bom(), farinha=s_farinha(), farinha2=s_farinha(), prateleira=s_prateleira(), porta_cf=s_porta_cf(),
          porta_bate=s_porta_bate(), porta_bate2=s_porta_bate(0.85), porta_bate3=s_porta_bate(1.15), trinco=s_trinco(), escorrega=s_escorrega(), ombro=s_ombro(), live_off=s_live_off(),
          clang=s_clang(), no=s_no(), porta_explode=s_porta_explode(), salto=s_salto(), agarra=s_agarra(), soco=s_soco(), puxa=s_puxa(), diesel_sai=s_diesel_sai(),
          relogio_tira=s_relogio_tira(), bip=s_bip(), escada_parada=s_escada_parada(), passos_z=s_passos_z(), gritos=s_gritos(), gritos_z=s_gritos_z(), splat_s=s_splat(), whoosh=s_whoosh(0.3),
          tensao_sting=s_sting())
FX['diesel_sai'] *= 0.72
for k, v in dict(alarme=s_alarme_shop(), coracao=s_coracao(), frio=s_motor_frio(), re_bip=s_re_bip(), porta_coracao=s_porta_coracao(), passaros=s_passaros(), ambiente_shop=s_ambiente_shop(),
                 vento=s_vento(8)).items():
    LOOP[k] = rmsn(loopa(v, int(30 * SR), 1.0), 0.1)
VARIA = {'porta_bate': ['porta_bate', 'porta_bate2', 'porta_bate3'], 'cai': ['cai', 'cai2'], 'farinha': ['farinha', 'farinha2'], 'gelo_estala': ['gelo_estala', 'gelo_estala2', 'gelo_estala3'],
         'zumbi': ['gemido', 'rosna', 'gemido2', 'rosna2']}
TROCA = {}

# ---------- músicas do Ep. 5 (sanfona, zabumba, triângulo — reaproveitadas) ----------
def sanfona(m, d, v=0.2, ata=0.035, fole=0.0, brilho=5200):
    """acordeão: três palhetas (musette, ±10 cents), espectro de palheta, ataque do fole; fole>0 = tremolo de fole"""
    t = tt(d); f = mid(m); x = np.zeros_like(t); nh = max(3, min(26, int(brilho / f)))
    for det, g in ((0.9942, 0.8), (1.0, 1.0), (1.0058, 0.8)):
        ph = 2 * np.pi * f * det * t + rng.random() * 6.28
        x += g * sum(np.sin(k * ph) * (1 / k ** 0.85) * (1.35 if k % 2 else 1.0) for k in range(1, nh + 1))
    env = np.minimum(1, t / ata) * np.minimum(1, (d - t) / 0.06).clip(0) * (0.9 + 0.1 * np.exp(-t / 0.15))
    if fole: env *= 1 - fole * (0.5 + 0.5 * np.sin(2 * np.pi * 5.2 * t))
    return banda(x * env, 160, 6500) * v / 3
def zabumba(v=0.8):  # bumbo da zabumba (grave, "tum")
    d = 0.45; t = tt(d); return (np.sin(2 * np.pi * (68 + 45 * np.exp(-t / 0.025)) * t) * dec(d, 0.16) + banda(ruido(d), 80, 700) * dec(d, 0.02) * 0.4) * v
def bacalhau(v=0.25):  # bacalhau (vareta na pele de baixo da zabumba, estalo agudo)
    d = 0.08; t = tt(d); return (banda(ruido(d), 1200, 6000) * dec(d, 0.012) + np.sin(2 * np.pi * 420 * t) * dec(d, 0.02) * 0.5) * v
def triangulo(aberto=True, v=0.12):
    d = 0.6 if aberto else 0.06; t = tt(d); tau = 0.28 if aberto else 0.012
    x = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((4180, 0.5), (5470, 0.4), (7020, 0.3), (8890, 0.2), (10370, 0.12)))
    return (x * dec(d, tau) + banda(ruido(d), 6000, None) * dec(d, 0.004) * 0.5) * v
ESC_G = [55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84]
def terca_abaixo(m, esc):
    if m in esc: i = esc.index(m); return esc[i - 2] if i >= 2 else m - 4
    return m - 4
def m_forro():  # "Frigideira de Ferro" — arrasta-pé de briga, Sol mixolídio, 136 bpm: zabumba, triângulo, sanfona
    bpm = 136; b = 60 / bpm; s = b / 4; n_comp = 32; L = n_comp * 2 * b; n = int(L * SR); x = np.zeros(n + 2 * SR)
    AC = {'G': (43, [55, 59, 62, 65]), 'C': (36, [55, 60, 64]), 'D7': (38, [54, 57, 60, 62]), 'Em': (40, [55, 59, 64])}
    harmA = ['G', 'G', 'C', 'C', 'D7', 'D7', 'G', 'G']; harmB = ['Em', 'Em', 'C', 'C', 'D7', 'D7', 'G', 'G']
    melA = [(0, 2, 74), (2, 1, 74), (3, 1, 76), (4, 2, 77), (6, 2, 76), (8, 3, 74), (11, 1, 71), (12, 4, 67), (16, 2, 72), (18, 1, 72), (19, 1, 74), (20, 2, 76), (22, 2, 74),
            (24, 3, 72), (27, 1, 69), (28, 4, 64), (32, 2, 69), (34, 1, 69), (35, 1, 71), (36, 2, 72), (38, 2, 74), (40, 2, 72), (42, 2, 71), (44, 2, 69), (46, 2, 66),
            (48, 2, 67), (50, 2, 71), (52, 2, 74), (54, 2, 77), (56, 4, 79)]
    melB = [(0, 2, 79), (2, 1, 77), (3, 1, 76), (4, 2, 74), (6, 2, 76), (8, 6, 71), (16, 2, 76), (18, 1, 74), (19, 1, 72), (20, 2, 72), (22, 2, 74), (24, 6, 69),
            (32, 2, 72), (34, 1, 71), (35, 1, 69), (36, 2, 66), (38, 2, 69), (40, 2, 72), (42, 2, 74), (44, 2, 76), (46, 2, 78), (48, 3, 79), (51, 1, 74), (52, 2, 71), (54, 2, 74), (56, 4, 67)]
    for c in range(n_comp):
        t0 = c * 2 * b; fr = (c // 8) % 2; h = (harmB if fr else harmA)[c % 8]; raiz, notas = AC[h]
        for p, g in ((0, 1.0), (3, 0.75)): mixa(x, zabumba(0.85 * g), int((t0 + p * s) * SR))
        if c % 2: mixa(x, zabumba(0.5), int((t0 + 6 * s) * SR))
        for p in (2, 4, 6): mixa(x, bacalhau(0.22 if p == 4 else 0.15), int((t0 + p * s) * SR))
        for p in range(8): mixa(x, triangulo(p % 4 == 2, 0.11 if p % 4 == 2 else 0.07), int((t0 + p * s) * SR))
        mixa(x, baixo(raiz, b * 0.7, 0.5), int(t0 * SR)); mixa(x, baixo(raiz + 7, b * 0.6, 0.4), int((t0 + 3 * s) * SR)); mixa(x, baixo(raiz + 12 if c % 2 else raiz, b * 0.6, 0.4), int((t0 + b) * SR))
        for p in (2, 6):
            for m in notas: mixa(x, sanfona(m, s * 1.3, 0.05, 0.008), int((t0 + p * s) * SR))
    for frase in range(4):
        mel = melB if frase % 2 else melA; f0 = frase * 16 * b
        for a, d, m in mel:
            dd = d * s * 0.95; mixa(x, sanfona(m, dd, 0.2, 0.012), int((f0 + a * s) * SR)); mixa(x, sanfona(terca_abaixo(m, ESC_G), dd, 0.12, 0.012), int((f0 + a * s) * SR))
    return banda(x, 50, 9000)[:n]
def m_sanfona():  # sanfona solo para a Vó: toada lenta em Lá menor, 56 bpm, fole respirando
    bpm = 56; b = 60 / bpm; L = 32 * b; n = int(L * SR); x = np.zeros(n + 4 * SR)
    AC = [(45, [57, 60, 64]), (38, [57, 62, 65]), (43, [55, 59, 62]), (36, [55, 60, 64]), (41, [57, 60, 65]), (38, [57, 62, 65]), (40, [56, 59, 62, 64]), (45, [57, 60, 64])]
    mel = [(0, 2, 76), (2, 1, 74), (3, 1, 72), (4, 3, 74), (7, 1, 72), (8, 2, 71), (10, 1, 72), (11, 1, 74), (12, 4, 72), (16, 2, 72), (17.98, 1, 74), (19, 1, 76),
           (20, 3, 77), (23, 1, 76), (24, 2, 74), (26, 1, 71), (27, 1, 68), (28, 4, 69)]
    for c, (raiz, notas) in enumerate(AC):
        t0 = c * 4 * b; mixa(x, sanfona(raiz, b * 1.8, 0.14, 0.12), int(t0 * SR))
        for m in notas: mixa(x, sanfona(m, b * 2.6, 0.045, 0.35, 0.0, 2500), int((t0 + 1.0 * b) * SR))
    for a, d, m in mel:
        dd = d * b * 0.97; mixa(x, sanfona(m, dd, 0.22, 0.12 if d > 1 else 0.06, 0.12 if d >= 3 else 0.0), int(a * b * SR))
    return reverb(x, 2.2, 0.28, 200, 5000)[:n]
def m_heroi():  # a Saudade chegando: fanfarra de metais em Ré maior + tímpano
    b = 0.5; L = 16 * b; n = int(L * SR); x = np.zeros(n + 2 * SR)
    for k in range(10): mixa(x, tom(60, 0.35 + 0.05 * k), int(k * 0.1 * SR))
    fan = [(0, 0.5, 62), (0.5, 0.5, 66), (1.0, 0.5, 69), (1.5, 2.0, 74), (4.0, 0.5, 72), (4.5, 0.5, 74), (5.0, 2.5, 76), (8, 0.5, 74), (8.5, 0.5, 78), (9, 0.5, 81), (9.5, 2.5, 86), (12.5, 3.5, 86)]
    for a, d, m in fan:
        mixa(x, metal(m, d * b * 1.9, 0.18, 4500), int(a * b * SR)); mixa(x, metal(m - 4 if m % 12 in (2, 9) else m - 3, d * b * 1.9, 0.1, 3500), int(a * b * SR))
    for k, r in enumerate((38, 36, 38, 38)):
        t0 = k * 4 * b; mixa(x, metal(r, 4 * b, 0.2, 900), int(t0 * SR)); mixa(x, surdo(0.9), int(t0 * SR)); mixa(x, surdo(0.6), int((t0 + 2 * b) * SR))
        for j in range(8): mixa(x, caixa(0.15 + 0.02 * j), int((t0 + 3 * b + j * b / 8) * SR))
    return reverb(x, 1.4, 0.18)[:n]
def m_marchinha_cx():  # a marchinha saindo da caixinha bluetooth (fina, distorcida)
    v = m_marchinha(); return np.tanh(3 * pico(banda(v, 550, 4500), 1.0)) * 0.5
def m_marchinha_bau():  # a mesma marchinha trancada no baú frigorífico (abafada, com eco de metal)
    v = m_marchinha(); w = reverb(banda(np.tanh(3 * pico(banda(v, 550, 4500), 1.0)), None, 700), 1.2, 0.45, 100, 900); return w[:len(v)]


# =====================================================================================================
# ---------- Ep. 6 "Aparecida": efeitos sintetizados novos ----------
def s_garrafa_abre():  # tampa da garrafa PET girando (cliques do lacre) + "tss"
    y = np.zeros(int(0.9 * SR))
    for k in range(6): mixa(y, banda(ruido(0.02), 2000, 8000) * dec(0.02, 0.004), int((0.05 + k * 0.045 + rng.random() * 0.01) * SR), 0.6)
    mixa(y, banda(ruido(0.35), 3000, 9000) * dec(0.35, 0.12, 0.01), int(0.35 * SR), 0.35); return pico(y, 0.6)
def s_gota_grande():  # a gota em câmera lenta: "plin" que desce, com eco longo
    d = 1.6; t = tt(d); f = 1400 * np.exp(-t / 0.08) + 520; ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * dec(d, 0.18, 0.002); return pico(reverb(x, 1.8, 0.35, 300, 6000)[:int(d * SR)], 0.7)
def s_ploc():  # gota entrando na água da garrafa: bolha que sobe
    d = 0.35; t = tt(d); f = 600 + 1400 * (t / d) ** 0.6; x = np.sin(2 * np.pi * np.cumsum(f) / SR) * dec(d, 0.06, 0.003)
    x += banda(ruido(d), 800, 3000) * dec(d, 0.01) * 0.3; return fade(pico(x, 0.6))
def s_chacoalha(d=1.4):  # garrafa de água chacoalhada
    t = tt(d); x = banda(ruido(d), 300, 2500) * (0.5 + 0.5 * np.sin(2 * np.pi * 4.5 * t)) ** 3
    x += banda(ruido(d), 2000, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 4.5 * t + 1.5)) ** 6 * 0.3; return fade(pico(x, 0.55), 0.05, 0.2)
def s_gole():  # gole: "glup"
    d = 0.4; t = tt(d); x = np.sin(2 * np.pi * (180 + 260 * t / d) * t) * np.exp(-((t - 0.12) / 0.06) ** 2) + banda(ruido(d), 200, 1200) * np.exp(-((t - 0.13) / 0.04) ** 2) * 0.4
    return fade(pico(x, 0.5))
def s_bip_longo(): d = 1.4; t = tt(d); return np.sign(np.sin(2 * np.pi * 3900 * t)) * np.minimum(1, t / 0.003) * np.minimum(1, (d - t) / 0.01) * 0.25
def s_corda():  # corda de nylon apertando no banco: rangido + estalo
    d = 0.9; t = tt(d); x = banda(ruido(d), 600, 3000) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * t)) ** 4 * np.minimum(1, t / 0.1) * np.exp(-t / 0.5)
    y = np.zeros(int(d * SR)); mixa(y, x, 0); mixa(y, banda(ruido(0.05), 1500, 6000) * dec(0.05, 0.01), int(0.6 * SR), 0.8); return pico(y, 0.6)
def s_carimbo():  # carimbo no cartão da regra: baque de madeira + papel
    d = 0.4; t = tt(d); x = np.sin(2 * np.pi * (140 + 80 * np.exp(-t / 0.01)) * t) * dec(d, 0.05) + banda(ruido(d), 500, 5000) * dec(d, 0.012) * 0.7
    return fade(pico(x, 0.8), 0.0005, 0.05)
def sino(f0=196.0, d=6.0, v=1.0):  # sino de bronze: parciais inarmônicas (hum, prima, terça menor, quinta, nominal...)
    t = tt(d); x = np.zeros_like(t)
    for r, a, tau in ((0.5, 0.5, 4.0), (1.0, 0.8, 2.6), (1.2, 0.55, 2.0), (1.5, 0.35, 1.6), (2.0, 0.6, 1.4), (2.5, 0.25, 0.9), (3.0, 0.2, 0.7), (4.2, 0.12, 0.4)):
        x += a * np.sin(2 * np.pi * f0 * r * t + 0.4 * np.sin(2 * np.pi * 1.3 * t)) * np.exp(-t / tau)
    x += banda(ruido(d), 800, 5000) * dec(d, 0.01) * 0.6  # o badalo batendo no bronze
    return x * np.minimum(1, t / 0.002) * v
def s_sino(): return pico(reverb(sino(146.8, 6.0), 3.0, 0.3, 120, 6000)[:int(6 * SR)], 0.95)
def s_sinos_longe():
    y = np.zeros(int(7 * SR))
    for k, f in enumerate((196.0, 246.9, 293.7, 196.0)): mixa(y, sino(f, 4.0, 0.6), int(k * 1.1 * SR))
    return pico(reverb(banda(y, 150, 3000), 3.5, 0.5, 150, 3000)[:int(7 * SR)], 0.6)
def s_multidao(d=8.0):  # 30 mil abrigados: muitas "vozes" de ruído formântico ao ar livre
    x = np.zeros(int(d * SR))
    for k in range(14): x += np.roll(s_tv(d), int(rng.random() * d * SR)) * (0.5 + rng.random() * 0.5)
    x = banda(x, 180, 3500) + banda(ruido(d), 100, 800) * 0.05; return fade(pico(x, 0.5), 0.3, 0.3)
def s_megafone():  # megafone ligando: clique + microfonia curta
    y = np.zeros(int(1.0 * SR)); mf = s_microfonia()[:int(0.6 * SR)]; mixa(y, s_clique(), 0, 0.6); mixa(y, mf * np.linspace(1, 0, len(mf)), int(0.08 * SR), 0.35); return pico(y, 0.6)
def s_giz(d=1.6):  # pincel atômico escrevendo na lousa do portão
    y = np.zeros(int(d * SR)); k = 0.0
    while k < d - 0.35:
        l = 0.12 + rng.random() * 0.2; t = tt(l); mixa(y, banda(ruido(l), 2500, 9000) * np.sin(np.pi * t / l) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 60 * t)), int(k * SR), 0.5); k += l + 0.05 + rng.random() * 0.1
    return pico(y, 0.45)
def s_tritura():  # comprimido esmagado na colher: estalos crocantes
    y = np.zeros(int(0.7 * SR))
    for k in range(9): mixa(y, banda(ruido(0.03), 1500, 7000) * dec(0.03, 0.006), int((rng.random() * 0.55) * SR), 0.4 + rng.random() * 0.6)
    mixa(y, banda(ruido(0.5), 300, 2000) * dec(0.5, 0.1, 0.01), 0, 0.3); return pico(y, 0.6)
def s_parede(): y = np.zeros(int(0.8 * SR)); mixa(y, s_soco(), 0); mixa(y, banda(ruido(0.6), 60, 400) * dec(0.6, 0.12), 0, 0.6); return pico(y, 0.9)
def s_velas(d=8.0):  # Sala das Velas: crepitar baixinho + ar parado
    x = banda(ruido(d), 200, 1200) * 0.06
    for k in range(int(d * 9)): mixa(x, banda(ruido(0.01), 2000, 8000) * dec(0.01, 0.002), int(rng.random() * (d - 0.02) * SR), 0.15 + rng.random() * 0.3)
    return fade(x, 0.3, 0.3)
def s_onibus_tomba():  # ônibus de romaria tombando: lataria rangendo, estrondo, vidros
    y = np.zeros(int(3.5 * SR)); d = 1.0; t = tt(d)
    mixa(y, banda(ruido(d), 400, 2500) * (0.5 + 0.5 * np.sin(2 * np.pi * (14 + 10 * t) * t)) ** 3 * np.minimum(1, t / 0.7), 0, 0.5)
    mixa(y, s_impacto(), int(0.95 * SR)); mixa(y, s_prateleira(), int(1.0 * SR), 0.7); mixa(y, FX['vidro_quebra'], int(1.05 * SR), 0.5)
    return pico(reverb(y, 1.4, 0.2)[:len(y)], 0.95)
def s_ziper(): d = 0.6; t = tt(d); x = banda(ruido(d), 1500, 7000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (60 + 40 * t / d) * t))) * np.sin(np.pi * t / d); return fade(pico(x, 0.5))
def s_jato(d=3.4):  # extintor com esguicho de neblina: "PSSSHHHH" forte, a pressão caindo
    t = tt(d); x = banda(ruido(d), 1200, 10000) * np.minimum(1, t / 0.04) * (1 - 0.35 * t / d) + banda(ruido(d), 150, 900) * 0.3 * np.minimum(1, t / 0.05)
    return fade(pico(x, 0.75), 0.002, 0.4)
def s_nevoa(d=3.5):  # a névoa se espalhando sobre a horda: sopro macio que cresce
    t = tt(d); x = banda(ruido(d), 300, 3000) * np.sin(np.pi * t / d) ** 2 + banda(ruido(d), 4000, 9000) * np.sin(np.pi * t / d) ** 4 * 0.2
    return fade(pico(reverb(x, 1.5, 0.3)[:int(d * SR)], 0.5), 0.2, 0.5)
def s_tosse():  # tosse rouca (um curado acordando)
    y = np.zeros(int(1.2 * SR))
    for o, g in ((0, 1.0), (0.32, 0.8), (0.6, 0.6)):
        d = 0.22; t = tt(d); mixa(y, (banda(ruido(d), 300, 1800) + 0.5 * banda(ruido(d), 1800, 3500)) * dec(d, 0.07, 0.008) * (1 + 0.5 * np.sin(2 * np.pi * 110 * t)), int(o * SR), g)
    return pico(reverb(y, 0.8, 0.12)[:len(y)], 0.55)
def s_chamando():  # telefone via satélite chamando: tom de 425 Hz com chiado
    d = 1.1; t = tt(d); x = np.sin(2 * np.pi * 425 * t) * np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.01) * 0.5 + banda(ruido(d), 1000, 3500) * 0.04
    return banda(x, 300, 3400)
def s_atende(): y = np.zeros(int(0.7 * SR)); mixa(y, s_clique(), 0, 0.7); mixa(y, banda(ruido(0.5), 800, 4000) * dec(0.5, 0.15), int(0.08 * SR), 0.25); return pico(y, 0.5)
def s_fosforo():  # fósforo riscado: raspão + chama acendendo
    y = np.zeros(int(1.2 * SR)); d = 0.18; t = tt(d); mixa(y, banda(ruido(d), 1500, 8000) * np.sin(np.pi * t / d), 0, 0.7)
    d2 = 1.0; t2 = tt(d2); mixa(y, banda(ruido(d2), 200, 1500) * np.minimum(1, t2 / 0.03) * np.exp(-t2 / 0.4), int(0.14 * SR), 0.5); return pico(y, 0.6)
def s_grava(): return fade(np.concatenate([seno(1200, 0.08) * 0.4, np.zeros(int(0.05 * SR)), seno(1600, 0.14) * dec(0.14, 0.08) * 0.4]))
def s_pix():  # "Pix recebido": plim + moedinhas
    y = np.zeros(int(1.0 * SR)); mixa(y, s_plim(), 0)
    for k in range(4): mixa(y, s_vidrinho(), int((0.12 + k * 0.07) * SR), 0.25)
    return pico(y, 0.6)
def s_motores(d=8.0):  # 200 SUVs: ronco grave coletivo + pneus no asfalto
    x = np.zeros(int(d * SR))
    for k in range(5): x += np.roll(s_motor(d, 30 + 8 * k + rng.random() * 4)[:int(d * SR)], int(rng.random() * SR))
    x += banda(ruido(d), 300, 1500) * 0.15; return fade(pico(x, 0.6), 0.4, 0.4)
def s_cap_pega(): y = np.zeros(int(0.7 * SR)); mixa(y, s_pano(0.3), 0, 0.8); mixa(y, s_capacete(), int(0.25 * SR), 0.35); return pico(y, 0.55)

HEL = s_helice(8.0)
FX.update(garrafa_abre=s_garrafa_abre(), gota=s_gota_grande(), pingo=s_pingo(1.1), ploc=s_ploc(), chacoalha=s_chacoalha(), gole=s_gole(), bip_longo=s_bip_longo(), corda=s_corda(),
          carimbo=s_carimbo(), plim=s_plim(), sino=s_sino(), sinos_longe=s_sinos_longe(), megafone=s_megafone(), giz=s_giz(), tritura=s_tritura(), tritura2=s_tritura(), parede=s_parede(),
          onibus_tomba=s_onibus_tomba(), ziper=s_ziper(), jato=s_jato(), nevoa=s_nevoa(), tosse=s_tosse(), chamando=s_chamando(), atende=s_atende(), fosforo=s_fosforo(), grava=s_grava(),
          pix=s_pix(), zoom=s_zoom(), live=s_live(), esguicho=pico(s_esguicho(), 0.7), torneira=pico(s_torneira(1.6), 0.6), chiado=pico(s_chiado(3.0), 0.5), cap_pega=s_cap_pega(),
          passos_metal=pico(s_passos(10, 0.26), 0.7))
for k, v in dict(multidao=s_multidao(), velas=s_velas(), motores=s_motores(), rotor=HEL, rotor_dentro=banda(HEL, None, 600) * 1.6, rotor_longe=reverb(banda(HEL, None, 900), 1.5, 0.35)[:len(HEL)]).items():
    LOOP[k] = rmsn(loopa(v, int(30 * SR), 1.0), 0.1)
VARIA.update(tritura=['tritura', 'tritura2'])
ALIAS = {'rosnado': 'rosna', 'freio': 'freio_ar', 'velcro': 'relogio_tira', 'despeja': 'torneira', 'spray': 'esguicho', 'live_on': 'live', 'ding': 'plim', 'soco_parede': 'parede',
         'esguicho': 'jato', 'caneta': 'giz', 'capacete_pega': 'cap_pega', 'risada': None, 'choro_riso': None, 'mae': None, 'soluco': None}  # risos, choro e o "mãe!" ficam por conta das vozes
TROCA = {('iodo', 'gota'): 'pingo'}

# ---------- músicas novas do Ep. 6 ----------
ESC_D = [57, 59, 61, 62, 64, 66, 67, 69, 71, 73, 74, 76, 78, 79, 81, 83, 85, 86]
def m_amanhecer():  # o sol nascendo na Dutra: pad quente + violão dedilhado em Ré maior, 66 bpm (D A Bm G), flauta
    bpm = 66; b = 60 / bpm; L = 32 * b; n = int(L * SR); x = np.zeros(n + 4 * SR)
    AC = [(50, [62, 66, 69]), (45, [61, 64, 69]), (47, [62, 66, 71]), (43, [62, 67, 71])]
    for c, (raiz, notas) in enumerate(AC * 2):
        t0 = c * 4 * b; mixa(x, pad([m - 12 for m in notas] + [raiz - 12], 4 * b + 1.2, 0.1, 1800), int(t0 * SR))
        arp = [raiz, notas[0], notas[1], notas[2], notas[1] + 12, notas[2], notas[1], notas[0]]
        for k in range(8): mixa(x, ks(mid(arp[k]), 2.5, 0.13, 0.996, 0.6), int((t0 + k * b / 2) * SR))
    mel = [(0, 3, 78), (3, 1, 76), (4, 4, 73), (8, 3, 74), (11, 1, 76), (12, 4, 78), (16, 3, 81), (19, 1, 78), (20, 4, 76), (24, 2, 74), (26, 2, 73), (28, 4, 74)]
    for a, d, m in mel: mixa(x, flauta(m, d * b * 0.95, 0.09), int(a * b * SR))
    return reverb(x, 2.0, 0.25)[:n]
def m_esperanca():  # esperança: piano e cordas em Dó maior, 76 bpm (C G Am F), melodia que sobe
    bpm = 76; b = 60 / bpm; L = 32 * b; n = int(L * SR); x = np.zeros(n + 4 * SR)
    AC = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69])]
    for c, (raiz, notas) in enumerate(AC * 2):
        t0 = c * 4 * b; mixa(x, pad(notas + [raiz], 4 * b + 1.0, 0.09, 2200), int(t0 * SR)); mixa(x, baixo(raiz - 12, 4 * b * 0.9, 0.18), int(t0 * SR))
        arp = [raiz + 12, notas[0], notas[1], notas[2]]
        for k in range(8): mixa(x, piano(arp[k % 4] + (12 if k >= 4 else 0), 1.8, 0.12), int((t0 + k * b / 2) * SR))
    mel = [(0, 2, 72), (2, 2, 74), (4, 4, 76), (8, 2, 74), (10, 2, 71), (12, 4, 74), (16, 2, 72), (18, 2, 76), (20, 4, 79), (24, 2, 77), (26, 2, 76), (28, 4, 72)]
    for a, d, m in mel: mixa(x, violino(m, d * b * 0.98, 0.13), int(a * b * SR)); mixa(x, piano(m + 12, d * b + 1.2, 0.08), int(a * b * SR))
    return reverb(x, 1.8, 0.22)[:n]
def orgao(ms, d, v=0.1):
    t = tt(d); y = np.zeros_like(t)
    for m in ms: f = mid(m); y += sum(a * np.sin(2 * np.pi * f * k * t) for k, a in ((1, 1.0), (2, 0.5), (3, 0.25), (4, 0.2), (6, 0.08)))
    return y * np.minimum(1, t / 0.25) * np.minimum(1, (d - t) / 0.4).clip(0) * v / len(ms)
def coro(ms, d, v=0.08):  # "ah": dente de serra com formantes (~700 e 1200 Hz) e vibrato
    t = tt(d); y = np.zeros_like(t)
    for m in ms:
        for det in (-0.1, 0.0, 0.1):
            f = mid(m + det) * (1 + 0.005 * np.sin(2 * np.pi * 5 * t + rng.random() * 6)); ph = np.cumsum(f) / SR; y += 2 * (ph % 1.0) - 1
    y = banda(y, 550, 900) + 0.6 * banda(y, 1050, 1400); return y * np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 0.8).clip(0) * v / len(ms)
def m_santuario():  # o Santuário: órgão suave e coro em Fá maior, 60 bpm (F C/E Dm Bb), sinos ao longe
    b = 1.0; L = 32 * b; n = int(L * SR); x = np.zeros(n + 5 * SR)
    AC = [(41, [57, 60, 65]), (40, [55, 60, 64]), (38, [57, 62, 65]), (34, [58, 62, 65])]
    for c, (raiz, notas) in enumerate(AC * 2):
        t0 = c * 4 * b; mixa(x, orgao([raiz, raiz + 12] + notas, 4 * b + 0.3, 0.22), int(t0 * SR)); mixa(x, coro([m + 12 for m in notas], 4 * b + 0.6, 0.5), int(t0 * SR))
    for k in range(4): mixa(x, sino(196.0 * (1.5 if k % 2 else 1.0), 5.0, 0.12), int(k * 8 * SR))
    return reverb(x, 3.2, 0.35, 150, 6000)[:n]
def m_sanfona_maior():  # a toada da Vó virando hino, Ré maior, 80 bpm: sanfona, zabumba, triângulo e os sinos
    bpm = 80; b = 60 / bpm; s = b / 4; L = 32 * b; n = int(L * SR); x = np.zeros(n + 6 * SR)
    AC = [(38, [62, 66, 69]), (43, [62, 67, 71]), (45, [61, 64, 69]), (38, [62, 66, 69]), (47, [62, 66, 71]), (43, [62, 67, 71]), (45, [61, 64, 67, 69]), (38, [62, 66, 69])]
    for c, (raiz, notas) in enumerate(AC):
        t0 = c * 4 * b; mixa(x, sanfona(raiz, 4 * b * 0.95, 0.12, 0.1), int(t0 * SR)); mixa(x, baixo(raiz, b * 0.8, 0.35), int(t0 * SR)); mixa(x, baixo(raiz + 7, b * 0.8, 0.3), int((t0 + 2 * b) * SR))
        for bt in range(4):
            mixa(x, zabumba(0.7 if bt % 2 == 0 else 0.45), int((t0 + bt * b) * SR)); mixa(x, bacalhau(0.12), int((t0 + bt * b + 2 * s) * SR))
            for q in range(4): mixa(x, triangulo(q == 2, 0.08 if q == 2 else 0.05), int((t0 + bt * b + q * s) * SR))
            for m in notas: mixa(x, sanfona(m, b * 0.45, 0.04, 0.01), int((t0 + bt * b + 2 * s) * SR))
        mixa(x, sino(146.8 if c % 2 == 0 else 220.0, 5.0, 0.16), int(t0 * SR))
    mel = [(0, 2, 74), (2, 1, 76), (3, 1, 78), (4, 3, 79), (7, 1, 78), (8, 2, 76), (10, 1, 74), (11, 1, 73), (12, 4, 74), (16, 2, 78), (18, 1, 79), (19, 1, 81), (20, 3, 83),
           (23, 1, 81), (24, 2, 79), (26, 1, 78), (27, 1, 76), (28, 4, 74)]
    for a, d, m in mel:
        dd = d * b * 0.97; mixa(x, sanfona(m, dd, 0.22, 0.03, 0.08 if d >= 3 else 0.0), int(a * b * SR)); mixa(x, sanfona(terca_abaixo(m, ESC_D), dd, 0.11, 0.03), int(a * b * SR))
    return reverb(x, 1.8, 0.22)[:n]

print('sintetizando música...')
LACOS = {'diesel', 'tique', 'horda', 'horda_longe', 'coracao', 'passaros', 'vento', 'multidao', 'velas', 'motores', 'rotor', 'rotor_dentro', 'rotor_longe'}
TRILHAS = {'amanhecer': m_amanhecer, 'triste': m_triste, 'tensao': m_tensao, 'acao': m_acao, 'esperanca': m_esperanca, 'santuario': m_santuario, 'sanfona': m_sanfona,
           'sanfona_maior': m_sanfona_maior, 'coracao_mus': m_violino, 'valdo': m_eletro}
CONTINUA = set()  # cada trecho recomeça do início (o tema da Vó volta inteiro na vela)
AMOSTRAS = {}; MB = np.zeros(N)
for k, f in TRILHAS.items():
    g = np.zeros(N); trechos = []; ant = None
    for s in TL['shots']:
        if s['mus'] and s['mus'][0] == k and s['mus'][1] > 0:
            g[int(s['t0'] * SR):int(s['t1'] * SR)] = s['mus'][1]
            if ant is None or abs(ant - s['t0']) > 0.05: trechos.append(s['t0'])
            ant = s['t1']
    if not trechos: continue
    v = f(); AMOSTRAS[k] = v; faixa_m = np.zeros(N)
    if k in CONTINUA: trechos = trechos[:1]
    for i, t0 in enumerate(trechos):
        i0 = int(t0 * SR); i1 = int(trechos[i + 1] * SR) if i + 1 < len(trechos) else N
        faixa_m[i0:i1] = rmsn(loopa(v, N - i0, 0.6), 0.1)[:i1 - i0]
    MB += faixa_m * media(g, int(0.3 * SR)); print('  música', k, '%.1f s' % (len(v) / SR), 'trechos:', ['%.1f' % t for t in trechos])

# ---------- falas ----------
QUEMG = {'TONINHO': 1.12, 'NARRADOR': 1.0, 'DR. KENJI': 1.0, 'FOLIÃO-PIRATA': 0.95}
GL = {}
REV = {'n01': (1.8, 0.2)}
TEL = {'j01', 'j02'}  # o Kenji pelo telefone via satélite
SALA = {}
for sid in ('abre', 'relogio', 'capacete', 'frigideira', 'tubo', 'ideia', 'gota', 'borrifador', 'contagem', 'melancia', 'ainda', 'multiplicar'): SALA[sid] = (0.45, 0.06)  # cabine
for sid in ('basilica', 'portao', 'vozefa', 'calor', 'plano', 'sinos', 'passarela', 'domino', 'silencio', 'pirata', 'reencontro', 'live', 'rotor'): SALA[sid] = (1.2, 0.1)
SALA['iodo'] = (0.6, 0.08); SALA['velas'] = (2.4, 0.22); SALA['vela'] = (2.4, 0.2); SALA['telefone'] = (0.5, 0.07); SALA['chora'] = (0.5, 0.07)
SECO = {'titulo', 'fim', 'heli', 'pix', 'comboio'}
VOX = np.zeros(N)
for s in TL['shots']:
    for l in s['lines']:
        a = ler(os.path.join(AQUI, 'vozes_trim', l['id'] + '.wav'))
        gg = np.abs(a) > 0.02; r = np.sqrt(np.mean(a[gg] ** 2)) if gg.any() else 0.1; a = a * (0.14 / r) * QUEMG.get(l['quem'], 1.0) * GL.get(l['id'], 1.0)
        if l['id'] in TEL:  # banda de telefone, um pouco de saturação e o chiado do satélite
            a = np.tanh(2.0 * banda(a, 320, 3200) / 0.14) * 0.12; a = a + banda(ruido(len(a) / SR), 1500, 5000)[:len(a)] * 0.006
        elif l['id'] in REV: a = reverb(a, *REV[l['id']])
        elif s['id'] in SALA: a = reverb(a, *SALA[s['id']], 300, 5000)
        elif s['id'] not in SECO: a = reverb(a, 0.9, 0.1, 300, 5000)
        mixa(VOX, fade(a, 0.003, 0.02), int(l['t0'] * SR))

# ---------- efeitos pontuais ----------
FXB = np.zeros(N); AMB = np.zeros(N); conta = 0; uso = {}; GLACO = {}
def gl(k): return GLACO.setdefault(k, np.zeros(N, np.float32))
for s in TL['shots']:
    for nome, at, g in s['sfx']:
        nome = TROCA.get((s['id'], nome), ALIAS.get(nome, nome))
        if nome is None: continue
        if nome in LACOS:
            G = gl(nome); G[int(at * SR):int(s['t1'] * SR)] = np.maximum(G[int(at * SR):int(s['t1'] * SR)], g); continue
        if nome in VARIA: k = uso.get(nome, 0); uso[nome] = k + 1; nome = VARIA[nome][k % len(VARIA[nome])]
        if nome not in FX: print('  !! sem som:', nome); continue
        mixa(FXB, FX[nome], int(at * SR), g); conta += 1
def em(sid, dt, nome, g):
    global conta; s = SH[sid]; t = s['t0'] + dt if dt >= 0 else s['t1'] + dt; mixa(FXB, FX[nome], int(t * SR), g); conta += 1
# a horda rosnando
for sid, ts in (('calor', (0.6, 2.2, 4.4)), ('plano', (1.5, 6.0, 12.0, 17.0)), ('sinos', (2.0, 3.6, 5.2)), ('passarela', (0.8, 3.0, 5.6)), ('domino', (0.3,)), ('contagem', (4.2,))):
    for k, dt in enumerate(ts): em(sid, dt, VARIA['zumbi'][(k + len(sid)) % 4], 0.4)
em('titulo', 0.1, 'impacto', 0.5); em('fim', 0.0, 'impacto', 0.3); em('contagem', 4.15, 'tensao_sting', 0.35); em('calor', 0.0, 'tensao_sting', 0.3)
em('passarela', 4.4, 'impacto', 0.45)  # "Bombeiro APAGA zumbi!"
ACAO = {'calor', 'plano', 'sinos', 'passarela', 'domino'}
for i, s in enumerate(TL['shots'][1:], 1):
    if s['id'] in ACAO and IDS[i - 1] in ACAO: mixa(FXB, s_whoosh(0.4), int((s['t0'] - 0.2) * SR), 0.18); conta += 1
# camas contínuas por cenário
CENA = {'santo': ['basilica', 'portao', 'vozefa', 'reencontro', 'live', 'rotor'], 'lavado': ['silencio', 'pirata', 'reencontro', 'live', 'rotor', 'fim'],
        'pino': ['calor', 'plano', 'sinos', 'passarela', 'domino']}
def faixa(cena, g=1.0, so=None):
    m = np.zeros(N)
    for sid in (so or CENA[cena]): s = SH[sid]; m[int(s['t0'] * SR):int(s['t1'] * SR)] = g
    return m
for nome, cena, g in (('vento', 'santo', 0.1), ('passaros', 'lavado', 0.18), ('vento', 'pino', 0.12), ('horda_longe', 'pino', 0.18)):
    GLACO[nome] = np.maximum(gl(nome), faixa(cena, g)).astype(np.float32)
for nome, gl_ in GLACO.items():
    if gl_.any(): AMB += loopa(LOOP[nome], N, 1.0) * media(gl_.astype(np.float64), int(0.3 * SR))

# ---------- mixagem: ducking da música e dos ambientes sob as falas, estéreo leve ----------
e = media(np.abs(VOX), int(0.05 * SR)); duck = media(1.0 - 0.6 * np.clip(e / 0.03, 0, 1), int(0.25 * SR))
M = MB * 0.7 * duck; A = AMB * 0.6 * (0.55 + 0.45 * duck); F = FXB * 0.62
centro = VOX + F + (M + A) * 0.85
lado = 0.18 * ((M + A) - np.roll(M + A, int(0.013 * SR)))
L, R = np.tanh((centro + lado) * 1.2) / 1.2, np.tanh((centro - lado) * 1.2) / 1.2
pst = os.path.join(OUT, 'stems'); os.makedirs(pst, exist_ok=True)
for nome, x in (('1_vozes', VOX), ('2_musica', M), ('3_ambiente', A), ('4_efeitos', F)): wav(os.path.join(pst, nome + '.wav'), x)
bruto = os.path.join(OUT, 'audio_bruto.wav'); wav(bruto, np.stack([L, R], 1).reshape(-1), 2)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', bruto, '-af', 'loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
mjs = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', r, re.S).group(0))
af = 'loudnorm=I=-14:TP=-1.0:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true' % (mjs['input_i'], mjs['input_tp'], mjs['input_lra'], mjs['input_thresh'], mjs['target_offset'])
final = os.path.join(OUT, 'audio.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', bruto, '-af', af, '-ar', str(SR), final], check=True)
print('ok: %s  duração %.1f s  efeitos pontuais: %d (%.1f a cada 10 s)  loudness antes: %s LUFS' % (final, TOTAL, conta, conta / TOTAL * 10, mjs['input_i']))
for k, v in AMOSTRAS.items(): wav(os.path.join(OUT, 'musica_%s.wav' % k), pico(v[:int(24 * SR)], 0.8))
