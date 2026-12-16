# áudio da cutscene (30 s): falas reais do Toninho (série), bips do BF (chromatic do GameBanana), festa ao fundo
# gera build/cutscene/audio.wav e build/cutscene/tempo.json (roteiro + abertura da boca por quadro, 24 fps)
import os, json, subprocess, numpy as np, soundfile as sf, scipy.signal as ss
AQ = os.path.dirname(os.path.abspath(__file__)); FNF = os.path.join(AQ, '..'); RZ = os.path.join(FNF, '..'); OUT = os.path.join(FNF, 'build', 'cutscene')
os.makedirs(OUT, exist_ok=True); SR = 44100; DUR = 30.0; FPS = 24; N = int(DUR * SR)

def le(f, ini=0, fim=None):
    x = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(x, np.float32).astype(np.float64); return x[int(ini * SR): None if fim is None else int(fim * SR)]
def poe(trilha, x, t, g=1.0):
    a = int(t * SR); b = min(N, a + len(x)); trilha[a:b] += g * x[:b - a]
def fade(x, i=0.01, o=0.04):
    x = x.copy(); a, b = int(i * SR), int(o * SR); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b); return x

ton = np.zeros(N); bf = np.zeros(N); fx = np.zeros(N); mus = np.zeros(N)
FALAS = [  # (início, quem, arquivo, corte, legenda)
    (1.7, 'T', 'ep02/vozes_v4/t02.mp3', (2.55, None), 'É notificação de pedido!'),
    (11.8, 'T', 'ep03/vozes_v3/t01.mp3', (0, None), '...Entrega do Rapidinho?'),
    (17.7, 'T', 'ep02/vozes_v4/t06.mp3', (0.12, None), 'Ih... isso não foi uma buzina. Isso foi um convite.'),
]
leg = []
for t, q, f, (a, b), txt in FALAS:
    x = fade(le(os.path.join(RZ, f), a, b)); x /= np.max(np.abs(x)) + 1e-9; poe(ton, x * 0.8, t); leg.append([t, t + len(x) / SR + 0.3, 'TONINHO', txt])
# BF responde em bips (notas da chromatic, como no FNF)
BFGB = os.path.join(FNF, 'build', 'bf_gb'); ini = json.load(open(os.path.join(BFGB, 'inicio.json')))
t = 14.7
for m, d, pausa in [(64, 0.16, 0.05), (67, 0.16, 0.05), (71, 0.34, 0.22), (69, 0.18, 0.04), (72, 0.18, 0.04), (76, 0.5, 0)]:
    x, _ = sf.read(os.path.join(BFGB, f'bf_gb_{m}.wav')); x = x[int(ini[str(m)] * SR):][:int(d * SR)]; poe(bf, fade(x, 0.004, 0.04) * 0.9, t); t += d + pausa
leg.append([14.7, t + 0.4, 'BF', 'Bip bop bap! Skee-bop! (Que entrega o quê... a gente veio rimar!)'])
# efeitos e música
poe(fx, le(os.path.join(RZ, 'ep02/sfx/notificacao.mp3'))[:int(1.2 * SR)] * 0.6, 1.0)
multi = le(os.path.join(RZ, 'sfx/batucada_multidao.mp3')); multi = np.tile(multi, int(np.ceil(N / len(multi))))[:N]
env_multi = np.interp(np.arange(N) / SR, [0, 22.5, 24.2, 27.5, 29.4, 30], [0.10, 0.10, 0.32, 0.32, 0.12, 0]); fx += multi * env_multi
imp = le(os.path.join(RZ, 'sfx/titulo_impacto.mp3')); poe(fx, imp / (np.max(np.abs(imp)) + 1e-9) * 0.7, 27.6)
inst, _ = sf.read(os.path.join(FNF, 'build', 'musica', 'Inst.wav')); inst = inst.mean(1) if inst.ndim > 1 else inst
longe = ss.sosfilt(ss.butter(2, 650, 'lp', fs=SR, output='sos'), inst[:N])  # a festa tocando longe
perto = inst[int(14 * 4 * 60 / 130 * SR):][:N]  # o refrão entra no título
alin = int((27.6 - 0) * SR); perto = np.r_[np.zeros(alin), perto][:N]
mus += longe * np.interp(np.arange(N) / SR, [0, 1, 24.0, 27.6, 27.8], [0, 0.55, 0.55, 0.75, 0]) + perto * np.interp(np.arange(N) / SR, [0, 27.55, 27.65, 29.2, 30], [0, 0, 0.9, 0.9, 0])
mix = ton + bf + fx + mus * 0.8; mix = np.tanh(mix * 1.1) * 0.9
sf.write(os.path.join(OUT, 'audio.wav'), np.c_[mix, mix].astype(np.float32), SR)
# abertura da boca por quadro (RMS suavizado)
def boca(x):
    q = SR // FPS; r = np.array([np.sqrt(np.mean(x[i * q:(i + 1) * q] ** 2)) for i in range(int(DUR * FPS))]); return np.clip(r / (np.percentile(r[r > 1e-4], 90) + 1e-9), 0, 1).round(3).tolist()
json.dump({'fps': FPS, 'dur': DUR, 'legendas': leg, 'boca': {'T': boca(ton), 'B': boca(bf)}}, open(os.path.join(OUT, 'tempo.json'), 'w'))
print('ok', [round(l[1], 2) for l in leg])
