# Ep. 2 "Entrega Expressa": trilha de áudio completa.
# Falas (vozes_trim/*.wav, já sem silêncio) + música sintetizada (triste, tensão, ação, marchinha, rádio, batucada)
# + efeitos (arquivos do ElevenLabs e efeitos sintetizados aqui) + ambientes contínuos por cenário.
# Tempos: beats.mjs (o mesmo arquivo que o story.js usa para os quadros).
# uso: python3 ep02/montar_ep02.py   -> ep02/mix/audio.wav (master em -14 LUFS)
import json, os, subprocess, wave
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); OUT = os.path.join(AQUI, 'mix'); os.makedirs(OUT, exist_ok=True)
SR = 48000; rng = np.random.default_rng(2027)

# ---------- linha do tempo (lida do beats.mjs pelo node) ----------
JS = ("import('./ep02/beats.mjs').then(m=>console.log(JSON.stringify({total:m.TOTAL_S, frames:m.TOTAL, shots:m.SHOTS.map(s=>({id:s.id,t0:s.t0,t1:s.t1,"
      "mus:s.mus||null, sfx:(s.sfx||[]).map(([n,a,g])=>[n,m.resolve(a,s),g]), lines:s.lines.map(l=>({id:l.id,t0:l.t0,t1:l.t1,quem:l.quem}))}))})))")
TL = json.loads(subprocess.run(['node', '-e', JS], cwd=RAIZ, capture_output=True, text=True, check=True).stdout)
TOTAL = TL['frames'] / 30.0; N = int(TOTAL * SR) + SR // 2
SH = {s['id']: s for s in TL['shots']}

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
def rmsn(x, r=0.1): q = np.sqrt(np.mean(x ** 2)) + 1e-9; return x * (r / q)
def fade(x, a=0.005, b=0.02):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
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
    out = np.zeros(n); L = len(x); f = int(xf * SR); pos = 0; seg = x.copy(); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    while pos < n: mixa(out, seg, pos); pos += L - f
    return out
mid = lambda m: 440.0 * 2 ** ((m - 69) / 12)

# ---------- efeitos sintetizados ----------
def s_vento(): x = banda(ruido(6), 150, 900); a = 0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * tt(6)) * np.sin(2 * np.pi * 0.11 * tt(6) + 1); return fade(pico(x * a, 0.5), 1.0, 1.5)
def s_heli(d=7):
    t = tt(d); pulso = (0.5 + 0.5 * np.cos(2 * np.pi * 11.5 * t)) ** 6; x = banda(ruido(d), 60, 500) * (0.25 + pulso) + 0.25 * np.sin(2 * np.pi * 92 * t) * (1 + 0.3 * np.sin(2 * np.pi * 3 * t))
    return fade(pico(x, 0.6), 1.5, 2.0)
def s_live(): return fade(np.concatenate([seno(880, 0.09) * dec(0.09, 0.05), seno(1320, 0.18) * dec(0.18, 0.08)]) * 0.6)
def s_chamada(): t = tt(1.0); return fade(0.35 * np.sin(2 * np.pi * 425 * t), 0.01, 0.03)
def s_caixa(): return fade(np.concatenate([seno(f, 0.28) * 0.4 for f in (950, 1400, 1800)]), 0.005, 0.02)
def s_giz():
    d = 1.6; t = tt(d); x = banda(ruido(d), 1800, 7000); j = (np.abs(np.sin(2 * np.pi * 7 * t + np.sin(2 * np.pi * 2.3 * t) * 2)) ** 0.5) * (rng.random(len(t)) > 0.15)
    return fade(pico(x * media(j, 200), 0.5), 0.02, 0.1)
def s_toque(): return fade(banda(ruido(0.04), 1500, 6000) * dec(0.04, 0.008) * 0.6, 0.0005, 0.005)
def s_plim(): return fade(np.concatenate([seno(1046.5, 0.12) * dec(0.12, 0.08), seno(1568, 0.35) * dec(0.35, 0.15)]) * 0.5)
def s_porta():
    d = 0.6; t = tt(d); x = np.sin(2 * np.pi * (70 - 20 * t) * t) * dec(d, 0.12) + banda(ruido(d), 100, 1500) * dec(d, 0.05) * 0.8 + 0.25 * banda(ruido(d), 2000, 6000) * dec(d, 0.01)
    return fade(pico(x, 0.95), 0.0005, 0.05)
def passo(): d = 0.12; return banda(ruido(d), 80, 1200) * dec(d, 0.025) + 0.3 * banda(ruido(d), 2500, 6000) * dec(d, 0.006)
def s_passos(d=2.6, ritmo=1.9):
    x = np.zeros(int(d * SR))
    for k in range(int(d * ritmo)): mixa(x, passo() * (0.7 + 0.3 * rng.random()), int((k + rng.random() * 0.06) / ritmo * SR))
    return pico(x, 0.5)
def s_calor(d=5):
    t = tt(d); x = banda(ruido(d), 4200, 6500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 34 * t))) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.5 * t))
    return fade(pico(x, 0.25), 0.8, 1.0)
def s_cabecas():
    d = 1.4; x = np.zeros(int(d * SR))
    for k in range(9): i = int(rng.random() * 0.5 * SR); w = sweep(300 + 200 * rng.random(), 1200, 0.35) * 0; mixa(x, banda(ruido(0.35), 200, 2500) * dec(0.35, 0.08, 0.03) * 0.4, i)
    for k in range(7): i = int((0.05 + rng.random() * 0.6) * SR); mixa(x, banda(ruido(0.03), 1500, 7000) * dec(0.03, 0.004), i, 0.7)
    return pico(x, 0.8)
def s_whoosh(d=0.55):
    t = tt(d); k = t / d; x = ruido(d); X = np.zeros_like(x)
    for a, b in ((0, 0.33), (0.33, 0.66), (0.66, 1.0)):
        seg = (k >= a) & (k < b); f0 = 300 * (10 ** (a * 1.2)); X += banda(x, f0, f0 * 3) * seg
    return fade(pico(X * np.sin(np.pi * k) ** 2, 0.6), 0.005, 0.03)
def s_derrapa(): d = 0.7; t = tt(d); f = 1900 + 300 * np.sin(2 * np.pi * 23 * t) - 400 * t; x = np.sin(2 * np.pi * np.cumsum(f) / SR) * dec(d, 0.3, 0.02) * 0.5 + banda(ruido(d), 1500, 4000) * dec(d, 0.25) * 0.3; return fade(pico(x, 0.6))
def s_botao(): return fade(np.concatenate([s_toque() * 1.5, np.tanh(3 * sweep(300, 2200, 1.0) * np.linspace(0.1, 1, int(SR * 1.0))) * 0.25]), 0.001, 0.1)
def s_freio(): d = 0.9; t = tt(d); f = 2600 + 120 * np.sin(2 * np.pi * 9 * t); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35 + banda(ruido(d), 2000, 5000) * 0.2; return fade(x * dec(d, 0.5, 0.05), 0.02, 0.15)
def s_splat():
    d = 0.35; t = tt(d); x = banda(ruido(d), 200, 3000) * dec(d, 0.05) + np.sin(2 * np.pi * (500 - 900 * t) * t) * dec(d, 0.04) * 0.6
    return fade(pico(x, 0.9), 0.0005, 0.03)
def s_portao(d=2.6):
    t = tt(d); r = (0.5 + 0.5 * np.sin(2 * np.pi * 17 * t)) ** 3; x = banda(ruido(d), 300, 2500) * r * 0.6 + 0.2 * banda(ruido(d), 60, 200)
    for f in (410, 980, 1630): x += 0.06 * np.sin(2 * np.pi * f * t) * r
    return fade(pico(x, 0.6), 0.2, 0.4)
def s_grilos(d=6.0):
    x = np.zeros(int(d * SR)); t = tt(0.05)
    for g in range(int(d * 1.6)):
        i0 = int((g / 1.6 + rng.random() * 0.2) * SR); f = 4300 + 300 * rng.random()
        for k in range(3): mixa(x, np.sin(2 * np.pi * f * t) * np.sin(np.pi * t / 0.05) ** 2 * 0.3, i0 + int(k * 0.07 * SR))
    return fade(x, 0.3, 0.3)
def s_lampada(): d = 0.35; t = tt(d); x = s_toque()[:int(0.04 * SR)]; z = (np.sign(np.sin(2 * np.pi * 120 * t)) * 0.12 + 0.05 * np.sin(2 * np.pi * 240 * t)) * dec(d, 0.1, 0.01); return fade(np.concatenate([x, z]))
def s_armario():
    d = 0.8; t = tt(d); x = sum(a * np.sin(2 * np.pi * f * t) * dec(d, tau) for f, a, tau in ((410, 0.5, 0.2), (1130, 0.35, 0.12), (2210, 0.25, 0.08), (3370, 0.15, 0.05)))
    return fade(pico(x + banda(ruido(d), 500, 4000) * dec(d, 0.01), 0.8))
def s_porta_vidro():
    a = s_porta() * 0.6; d = 0.9; t = tt(d); g = sum(np.sin(2 * np.pi * f * t) * dec(d, 0.25) * 0.12 for f in (2730, 3910, 5180)); x = np.zeros(int(1.2 * SR)); mixa(x, a, 0); mixa(x, g, 0); mixa(x, s_toque() * 1.2, int(0.45 * SR)); return pico(x, 0.8)
def s_motor(d=12.0, f0=34):
    t = tt(d); f = f0 * (1 + 0.03 * np.sin(2 * np.pi * 0.3 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k ** 0.8 for k in range(1, 12)) * (0.7 + 0.3 * (0.5 + 0.5 * np.sin(ph / 2)) ** 4)
    return fade(pico(banda(x, 25, 900) + banda(ruido(d), 60, 400) * 0.3, 0.5), 0.6, 0.8)
def s_cinto(): d = 0.45; x = banda(ruido(d), 1500, 5000) * np.sin(np.pi * tt(d) / d) ** 2 * 0.4; y = np.zeros(int(0.7 * SR)); mixa(y, x, 0); mixa(y, s_toque() * 2.5, int(0.5 * SR)); return pico(y, 0.7)
def s_motor_grande(): x = s_motor(4.5, 28); r = np.linspace(0.4, 1.0, len(x)); return pico(x * r + banda(ruido(4.5), 40, 300) * r * 0.4, 0.8)
def s_crepita(d=8.0):
    x = banda(ruido(d), 200, 1200) * 0.15
    for k in range(int(d * 14)): mixa(x, banda(ruido(0.02), 1500, 8000) * dec(0.02, 0.003), int(rng.random() * d * SR), 0.6 + rng.random())
    return fade(pico(x, 0.4), 0.5, 0.5)
def s_pop(): return fade(seno(1500 + 400 * rng.random(), 0.05) * dec(0.05, 0.012) * 0.5, 0.001, 0.01)
def s_hum(d=8.0): t = tt(d); return fade((np.sin(2 * np.pi * 120 * t) * 0.1 + np.sin(2 * np.pi * 240 * t) * 0.04 + banda(ruido(d), 3000, 8000) * 0.01), 0.3, 0.3)

FX = {}
def arq(nome, p, g=1.0, lo=None, hi=None, vel=1.0):
    a = ler(os.path.join(RAIZ, p), int(SR / vel)) if vel != 1.0 else ler(os.path.join(RAIZ, p))
    if lo or hi: a = banda(a, lo, hi)
    FX[nome] = pico(fade(a, 0.005, 0.1), 0.8) * g
arq('notificacao', 'ep02/sfx/notificacao.mp3'); arq('passos_corre', 'ep02/sfx/passos_correndo.mp3', 0.8); arq('ovos', 'ep02/sfx/ovos.mp3')
arq('sirene', 'ep02/sfx/caminhao_sirene.mp3'); arq('buzina', 'ep02/sfx/buzina_bitrem.mp3'); arq('pa', 'sfx/pa.mp3'); arq('grito', 'sfx/grito.mp3', 0.8)
arq('zumbi', 'sfx/zumbis_gemendo.mp3'); arq('titulo', 'sfx/titulo_impacto.mp3', 0.8); arq('batucada_longe', 'sfx/batucada_multidao.mp3', 0.5, 150, 1500)
arq('zumbi_baixo', 'sfx/zumbis_gemendo.mp3', 0.8, None, 1200, vel=0.8)
FX.update(vento=s_vento(), heli=s_heli(), live_on=s_live(), chamada=s_chamada(), caixa=s_caixa(), giz=s_giz(), toque=s_toque(), plim2=s_plim(), porta=s_porta(),
          passos=s_passos(), calor=s_calor(), cabecas=s_cabecas(), whoosh=s_whoosh(), derrapa=s_derrapa(), botao=s_botao(), freio=s_freio(), splat=s_splat(),
          portao=s_portao(), grilos=s_grilos(), lampada=s_lampada(), armario=s_armario(), porta_vidro=s_porta_vidro(), motor=s_motor(), cinto=s_cinto(),
          clique=s_toque() * 1.6, motor_grande=s_motor_grande())

# ---------- música sintetizada ----------
def piano(m, d, v=0.5):
    f = mid(m); t = tt(d); x = np.zeros_like(t)
    for k in range(1, 8): fk = f * k * np.sqrt(1 + 0.0004 * k * k); x += np.sin(2 * np.pi * fk * t) * np.exp(-t * (1.2 + 0.9 * k)) / k ** 1.4
    return x * np.minimum(1, t / 0.004) * v
def pad(ms, d, v=0.12):
    t = tt(d); x = np.zeros_like(t)
    for m in ms:
        for det in (-0.08, 0.08):
            f = mid(m + det); x += sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 7))
    env = np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.2); return banda(x * env, None, 1400) * v / len(ms)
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
        mixa(x, metal(raiz - 12 + 12, b * 0.45, 0.35, 900), int(t0 * SR)); mixa(x, baixo(raiz, b * 0.45, 0.4), int(t0 * SR))
        for m in notas: mixa(x, metal(m - 12, b * 0.35, 0.08, 2500), int((t0 + b) * SR))
        for k in range(4): mixa(x, caixa(0.14 if k % 2 else 0.22), int((t0 + k * b / 2) * SR))
        mixa(x, kick(0.5), int(t0 * SR)); mixa(x, chimbal(0.12), int((t0 + b) * SR))
        for k in range(2):
            m = mel[(c * 2 + k) % len(mel)]
            if m: mixa(x, metal(m, b * 0.95, 0.2, 4500), int((t0 + k * b) * SR))
    return x[:int(L * SR)]
def m_radio(bat):  # rádio do carro: samba-reggae baixinho, com chiado e banda estreita
    d = 22.0; x = loopa(bat, int(d * SR)) * 0.8; bpm = 100; b = 60 / bpm
    mel = [72, 74, 76, 79, 76, 74, 72, 69, 72, 74, 76, 74, 72, 0, 67, 69]
    for k in range(int(d / (b / 2))):
        m = mel[k % len(mel)]
        if m and k % 2 == 0: mixa(x, piano(m, 0.6, 0.5) * 0.6, int(k * b / 2 * SR))
    x = np.tanh(2.0 * banda(rmsn(x, 0.15), 350, 3200)) + banda(ruido(d), 2000, 8000) * 0.012
    for k in range(int(d * 6)): mixa(x, banda(ruido(0.01), 1000, 8000) * 0.06, int(rng.random() * d * SR))
    return x

print('sintetizando música...')
BAT = ler(os.path.join(RAIZ, 'sfx', 'batucada_multidao.mp3'))
TRILHAS = {'triste': m_triste(), 'tensao': m_tensao(), 'acao': m_acao(), 'marchinha': m_marchinha(), 'radio': m_radio(BAT), 'bat': BAT}
MUS = {k: rmsn(loopa(v, N, 0.6), 0.1) for k, v in TRILHAS.items()}

# ---------- falas ----------
QUEMG = {'TONINHO': 1.12}  # Toninho um pouco mais alto (pedido do usuário no teaser)
def megafone(a):
    a = np.tanh(3.0 * banda(a, 500, 3200)) * 0.5; y = a.copy(); mixa(y, a, int(0.12 * SR), 0.35); mixa(y, a, int(0.24 * SR), 0.15); return y
VOX = np.zeros(N)
for s in TL['shots']:
    for l in s['lines']:
        a = ler(os.path.join(AQUI, 'vozes_trim', l['id'] + '.wav'))
        g = np.abs(a) > 0.02; r = np.sqrt(np.mean(a[g] ** 2)) if g.any() else 0.1; a = a * (0.14 / r) * QUEMG.get(l['quem'], 1.0)
        if l['id'] == 'o01': a = megafone(a) * 1.3
        mixa(VOX, fade(a, 0.003, 0.02), int(l['t0'] * SR))

# ---------- música por plano (rampas) ----------
MB = np.zeros(N)
nomes = sorted(MUS); G = {k: np.zeros(N) for k in nomes}
for s in TL['shots']:
    if s['mus']: G[s['mus'][0]][int(s['t0'] * SR):int(s['t1'] * SR)] = s['mus'][1]
for k in nomes: MB += MUS[k] * media(G[k], int(0.6 * SR))

# ---------- efeitos pontuais + automáticos ----------
FXB = np.zeros(N); AMB = np.zeros(N); conta = 0
for s in TL['shots']:
    for nome, at, g in s['sfx']:
        if nome in FX: mixa(FXB, FX[nome], int(at * SR), g); conta += 1
SERIO = {'abre', 'live1', 'ligacao', 'live2', 'live3', 'cidade', 'capacetes', 'jussara', 'turno', 'tranca', 'volto', 'mae', 'helena', 'promessa', 'silencio', 'fim', 'discussao', 'quartel', 'luzes'}
ids = [s['id'] for s in TL['shots']]
for i, s in enumerate(TL['shots'][1:], 1):  # "swish" nos cortes das cenas de comédia/ação
    if s['id'] not in SERIO and ids[i - 1] not in SERIO: mixa(FXB, s_whoosh(0.4), int((s['t0'] - 0.2) * SR), 0.22); conta += 1
def novos(sid, f):  # bolhas do chat da live
    global conta
    s = SH[sid]
    for k in range(60):
        tk = f(k)
        if tk is None or s['t0'] + tk >= s['t1']: break
        if tk >= 0: mixa(FXB, s_pop(), int((s['t0'] + tk) * SR), 0.35); conta += 1
novos('live1', lambda k: 1.3 + k / 1.2); novos('live2', lambda k: k / 1.1 if k / 1.1 < SH['live2']['t1'] - SH['live2']['t0'] else None)
# passos de corrida contínuos nas cenas de fuga e passos no quartel
for sid in ('kchega', 'fuga', 'onibus', 'regra2'): s = SH[sid]; mixa(FXB, s_passos(s['t1'] - s['t0'], 5.0), int(s['t0'] * SR), 0.45); conta += int((s['t1'] - s['t0']) * 5)
for sid in ('saida', 'quartel'): s = SH[sid]; mixa(FXB, s_passos(s['t1'] - s['t0'], 2.2), int(s['t0'] * SR), 0.35); conta += int((s['t1'] - s['t0']) * 2)
# ambientes por cenário (loops com rampas)
CENA = {'rua': ['abre', 'live1', 'ligacao', 'live2', 'live3', 'titulo', 'giz', 'app', 'appnao', 'porta', 'kchega', 'discussao', 'saida'],
        'avenida': ['cidade', 'av41', 'calor', 'plim', 'desculpa', 'corre', 'fuga', 'frigideira', 'onibus', 'regra2', 'ovo1', 'ovo2', 'promo'],
        'quartel': ['luzes', 'capacetes', 'jussara', 'turno', 'tranca', 'volto'], 'cabine': ['cinto', 'sirene', 'nao', 'habito'],
        'trevo': ['trevo', 'mae', 'helena', 'promessa', 'silencio'], 'km': ['km20', 'buzina', 'convite', 'saudade', 'fim']}
def faixa(cena, g=1.0):
    m = np.zeros(N)
    for sid in CENA[cena]: s = SH[sid]; m[int(s['t0'] * SR):int(s['t1'] * SR)] = g
    return media(m, int(0.5 * SR))
AMB += loopa(s_heli(9), N) * faixa('rua', 0.12) + loopa(s_crepita(8), N) * faixa('rua', 0.18) + loopa(banda(FX['batucada_longe'], None, 900), N) * faixa('rua', 0.18)
AMB += loopa(FX['zumbi'] * 0.5, N) * (faixa('avenida', 0.22) + faixa('km', 0.12)) + loopa(s_calor(6), N) * faixa('avenida', 0.25) + loopa(s_crepita(7), N) * faixa('avenida', 0.1)
AMB += loopa(s_hum(8), N) * faixa('quartel', 0.5) + loopa(s_motor(10), N) * faixa('cabine', 0.55)
AMB += loopa(s_grilos(6), N) * (faixa('trevo', 0.35) + faixa('km', 0.4)) + loopa(s_vento(), N) * (faixa('trevo', 0.25) + faixa('km', 0.3))

# ---------- mixagem: ducking da música e dos ambientes sob as falas ----------
e = media(np.abs(VOX), int(0.05 * SR)); duck = media(1.0 - 0.62 * np.clip(e / 0.03, 0, 1), int(0.25 * SR))
mix = VOX * 1.0 + MB * 0.55 * duck + AMB * 0.6 * (0.55 + 0.45 * duck) + FXB * 0.55
mix = np.tanh(mix * 1.2) / 1.2
if os.environ.get('STEMS'):  # STEMS=1 python3 montar_ep02.py -> só grava as 4 camadas separadas (para o making-of)
    pst = os.path.join(OUT, 'stems'); os.makedirs(pst, exist_ok=True)
    for nome, x in (('1_vozes', VOX), ('2_musica', MB * 0.55 * duck), ('3_ambiente', AMB * 0.6 * (0.55 + 0.45 * duck)), ('4_efeitos', FXB * 0.55)):
        with wave.open(os.path.join(pst, nome + '.wav'), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    print('camadas gravadas em', pst); raise SystemExit
bruto = os.path.join(OUT, 'audio_bruto.wav')
with wave.open(bruto, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
# master -14 LUFS (duas passadas do loudnorm)
import re
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', bruto, '-af', 'loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
mjs = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', r, re.S).group(0))
af = 'loudnorm=I=-14:TP=-1.0:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true' % (mjs['input_i'], mjs['input_tp'], mjs['input_lra'], mjs['input_thresh'], mjs['target_offset'])
final = os.path.join(OUT, 'audio.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', bruto, '-af', af, '-ar', str(SR), '-ac', '2', final], check=True)
n_sfx = conta
print('ok: %s  duração %.1f s  efeitos: %d (%.1f a cada 10 s)  loudness medido antes: %s LUFS' % (final, TOTAL, n_sfx, n_sfx / TOTAL * 10, mjs['input_i']))
for k, v in TRILHAS.items():  # amostras das músicas para conferir
    with wave.open(os.path.join(OUT, 'musica_%s.wav' % k), 'wb') as w:
        a = pico(v[:int(20 * SR)], 0.8); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a * 32767).astype(np.int16).tobytes())
