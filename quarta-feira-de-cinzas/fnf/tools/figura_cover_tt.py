# conferência do cover da Triple Trouble com a turma: pra cada cantor, afinação de cada nota contra o MIDI (dois detectores)
# e tempo da parte forte contra a voz original do port.  python3 tools/figura_cover_tt.py -> conceito/pranchas/triple_trouble_conferencia.png
import os, sys, json, subprocess, numpy as np, pyworld as pw, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); B = os.path.join(AQ, 'build', 'cover_tt'); SR = 16000
le = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
R = json.load(open(os.path.join(B, 'notas_tt.json')))
ORIG = le(os.path.join(AQ, 'fontes', 'triple_trouble', 'Voices.ogg')); VO = le(os.path.join(B, 'Voices-Opponent.wav')); VP = le(os.path.join(B, 'Voices-Player.wav'))
nm = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
CANT = [('tails', 'KAÍQUE no Tails (fala)', '#6c4fd6'), ('sonic.exe', 'TONINHO no Sonic.exe (palavras)', '#f2a81d'), ('knuckles', 'VÓ ZEFA no Knuckles (vogais)', '#2f8fd0'),
        ('eggman', 'COACH VALDO no Eggman (fala)', '#c9a23a'), ('boyfriend', 'BF (voz do BF do mod)', '#31b0d1')]

def forte(z, t):   # ataque: a maior subida de volume (dB em 5 ms) entre -50 e +100 ms da nota. As notas da Triple Trouble são
    # coladas (~0,1 s): o "50% do volume" pegava a nota anterior ainda soando na borda da janela
    a = int((t - 0.08) * SR); w = z[max(0, a):int((t + 0.13) * SR)]; h = 80; e = 20 * np.log10(np.sqrt(np.convolve(w ** 2, np.ones(h) / h, 'same')) + 1e-6)
    d = e[h:] - e[:-h]; k = int(0.03 * SR) + np.argmax(d[int(0.03 * SR):int(0.18 * SR)]); return (max(0, a) + k + h // 2) / SR - t

def tom(z, a, b):
    s = np.ascontiguousarray(z[max(0, int((a - 0.05) * SR)):int((b + 0.05) * SR)]); r = []
    if len(s) < 0.1 * SR: return r
    f0, tt = pw.harvest(s, SR, f0_floor=55, f0_ceil=900, frame_period=5); f0d, _ = pw.dio(s, SR, f0_floor=55, f0_ceil=900, frame_period=5); f0d = pw.stonemask(s, f0d, tt, SR)
    tt = tt + max(0, int((a - 0.05) * SR)) / SR
    for F in (f0, f0d):
        sel = (tt >= a) & (tt <= b) & (F > 0)
        if sel.sum() >= 3: r.append(np.median(F[sel]))
    return r

res = {}
for q, tit, cor in CANT:
    z = VP if q == 'boyfriend' else VO; L = R[q]; err, dt = [], []
    for i, n in enumerate(L):
        if n['dur'] >= 0.07:
            alvo = 440 * 2 ** ((n['alvo'] - 69) / 12)
            cs = [abs((1200 * np.log2(f / alvo) + 600) % 1200 - 600) for f in tom(z, n['t'] + 0.02, n['t'] + n['dur'] - 0.01)]
            if cs: err.append(min(cs))
        if n['dur'] >= 0.09 and (i + 1 == len(L) or L[i + 1]['t'] - n['t'] > 0.12): dt.append((forte(z, n['t']) - forte(ORIG, n['t'])) * 1000)
    ts = np.array([n['t'] for n in L]); jn = max(np.arange(ts.min(), ts.max(), 0.5), key=lambda a: ((ts > a) & (ts < a + 6)).sum())
    res[q] = dict(err=np.array(err), dt=np.array(dt), jan=(jn, jn + 6))
    print(f'{q:10s} afinação mediana {np.median(err):.1f} cents, {100 * np.mean(np.array(err) <= 10):.0f}% até 10 | tempo: mediana {np.median(dt):+.0f} ms, {100 * np.mean(np.abs(dt) <= 20):.0f}% até 20 ms', flush=True)

fig, ax = plt.subplots(3, 5, figsize=(30, 13), gridspec_kw=dict(height_ratios=[1.2, 0.7, 0.7]), facecolor='#1b1020')
fig.suptitle('TRIPLE TROUBLE (música secreta) — a turma canta as notas exatas do MIDI (HowToAvenge101), alinhado ao chart do port (−4 tempos)', fontsize=18, color='#ffd9e6')
for k, (q, tit, cor) in enumerate(CANT):
    r = res[q]; z = VP if q == 'boyfriend' else VO; a, b = r['jan']; A = ax[0, k]
    for n in R[q]:
        if a < n['t'] < b: A.add_patch(plt.Rectangle((n['t'], n['alvo'] - 0.4), n['dur'], 0.8, color='#9cd'))
    s = np.ascontiguousarray(z[int(a * SR):int(b * SR)]); f0, tt = pw.harvest(s, SR, f0_floor=55, f0_ceil=900, frame_period=5)
    mm = np.where(f0 > 0, 69 + 12 * np.log2(np.maximum(f0, 1) / 440), np.nan); A.plot(tt + a, mm, '.', color='k', ms=1.5)
    al = [n['alvo'] for n in R[q]]; lo, hi = min(al) - 3, max(al) + 3; A.set_ylim(lo, hi); A.set_xlim(a, b); A.grid(alpha=.3)
    A.set_yticks(range(lo, hi, 4)); A.set_yticklabels([nm[i % 12] + str(i // 12 - 1) for i in range(lo, hi, 4)])
    A.set_title(f'{tit}\nfaixa azul = nota do MIDI, pontos = tom medido ({a:.0f}–{b:.0f} s)', fontsize=12, color=cor)
    A = ax[1, k]; A.hist(r['err'], bins=np.arange(0, 60, 2.5), color=cor); A.axvline(10, color='k', ls='--'); A.set_xlabel('erro de afinação por nota (cents)')
    A.set_title(f'{len(r["err"])} notas · mediana {np.median(r["err"]):.1f} cents · {100 * np.mean(r["err"] <= 10):.0f}% até 10 cents', fontsize=12, color='#ffd9e6'); A.grid(alpha=.3)
    A = ax[2, k]; A.hist(np.clip(r['dt'], -60, 60), bins=np.arange(-60, 61, 5), color=cor); A.axvline(0, color='k'); A.set_xlabel('ataque: voz nova − voz original (ms)')
    A.set_title(f'tempo: mediana {np.median(r["dt"]):+.0f} ms · {100 * np.mean(np.abs(r["dt"]) <= 20):.0f}% a até 20 ms', fontsize=12, color='#ffd9e6'); A.grid(alpha=.3)
for A in ax.flat: A.set_facecolor('#fff6e0')
plt.tight_layout(); plt.savefig(os.path.join(AQ, 'conceito', 'pranchas', 'triple_trouble_conferencia.png'), dpi=58, facecolor=fig.get_facecolor()); print('ok')
