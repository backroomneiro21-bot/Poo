# conferência da RISADA do Coach Valdo.exe na Triple Trouble (no lugar da do Eggman): espectro das 3 risadas
# (voz original do port x voz nova) e, pra cada "HA", o erro de afinação contra a nota do MIDI e o tempo da parte forte.
# (o harvest/dio se perde no "HA" curto com sopro — lê até 4 semitons acima no fim —, então a afinação é por autocorrelação)
# python3 tools/figura_risada_tt.py -> conceito/pranchas/tt_risada_conferencia.png
import os, json, subprocess, numpy as np, pyworld as pw, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); B = os.path.join(AQ, 'build', 'cover_tt'); SR = 22050
le = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
R = json.load(open(os.path.join(B, 'notas_tt.json')))['eggman']; HA = [n for n in R if n.get('risada')]
ORIG = le(os.path.join(AQ, 'fontes', 'triple_trouble', 'Voices.ogg')); VO = le(os.path.join(B, 'Voices-Opponent.wav'))
nm = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']; ATRASO = 0.016
linhas = []
def forte(z, t):   # parte forte como no método (PROMPT_CHROMATIC / ALINHA): onde o volume (2 ms) passa de 50% do pico do "HA"
    a = int((t - 0.005) * SR); w = z[a:int((t + 0.12) * SR)]; e = np.sqrt(np.convolve(w ** 2, np.ones(44) / 44, "same"))   # começa na nota: antes dela ainda soa a palavra de antes
    return (a + int(np.argmax(e > 0.5 * e.max()))) / SR - t
def tom(z, t):   # autocorrelação em 3 janelas de 20 ms logo depois da parte forte (antes do "HA" cair de tom no fim)
    r = []
    for d in (0.016, 0.026, 0.036):
        x = z[int((t + d) * SR):int((t + d + 0.02) * SR)]; x = x - x.mean(); c = np.correlate(x, x, 'full')[len(x) - 1:]
        lo, hi = int(SR / 900), int(SR / 60); k = lo + int(np.argmax(c[lo:hi]))
        if 0 < k < len(c) - 1: k = k + (c[k - 1] - c[k + 1]) / (2 * (c[k - 1] - 2 * c[k] + c[k + 1]))
        r.append(SR / k)
    return float(np.median(r))
for n in HA:
    t = n['t']; alvo = 440 * 2 ** ((n['alvo'] - 69) / 12)
    c = 1200 * np.log2(tom(VO, t) / alvo)
    ms = forte(VO, t) * 1000; mo = forte(ORIG, t) * 1000
    linhas.append((t, n['risada'], n['sil'].replace('risada_', ''), nm[n['alvo'] % 12] + str(n['alvo'] // 12 - 1), c, ms, ms - mo))
    print(f"{t:8.3f}  HA {n['risada']}  {n['sil']:12s} {linhas[-1][3]:4s}  {c:+5.1f} cents  parte forte {ms:+5.1f} ms da nota ({ms - mo:+5.1f} ms do Eggman)")
grupos = sorted({round(n['t'] - (n['risada'] - 1) * 0.1807, 1) for n in HA})
fig = plt.figure(figsize=(22, 10.5), facecolor='#1b1020'); fig.suptitle('RISADA DO COACH VALDO.EXE no lugar da do Eggman — "HA! HA! HA! HA!" em 4 colcheias (passos 2888, 3016 e 4040)', fontsize=19, color='#ffd9e6')
for k, g in enumerate(grupos):
    a = g - 0.35
    for r, (z, tit) in enumerate(((ORIG, 'Eggman original (voz do port)'), (VO, 'Coach Valdo.exe (voz nova do mod)'))):
        A = fig.add_axes([0.04 + k * 0.32, 0.62 - r * 0.29, 0.29, 0.24]); A.set_facecolor('#000'); x = z[int(a * SR):int((a + 1.45) * SR)]
        A.specgram(x, NFFT=1024, Fs=SR, noverlap=896, cmap='inferno', vmin=-120, xextent=(a, a + len(x) / SR)); A.set_ylim(0, 5000); A.set_xlim(a, a + 1.4)
        for i in range(4): A.axvline(g + i * 0.18073, color='#4fe', lw=1.2, ls='--')
        A.set_title(f'risada {k + 1} ({int(g // 60)}:{g % 60:04.1f}) — {tit}', color='w', fontsize=12); A.tick_params(colors='w', labelsize=9)
A = fig.add_axes([0.04, 0.02, 0.92, 0.22]); A.axis('off')
cel = [[f'{t:.2f} s', f'HA {i}', s, nota, f'{c:+.1f}', f'{m:+.1f}', f'{d:+.1f}'] for t, i, s, nota, c, m, d in linhas]
tb = A.table(cellText=cel, colLabels=['nota no chart', '"HA"', 'pedaço da risada', 'nota (MIDI)', 'afinação (cents)', 'parte forte x nota (ms)', 'x Eggman original (ms)'], loc='center', cellLoc='center')
tb.auto_set_font_size(False); tb.set_fontsize(10); tb.scale(1, 1.05)
for (i, j), c in tb.get_celld().items(): c.set_facecolor('#2a1630' if i else '#5a2a6a'); c.get_text().set_color('#ffe9f0'); c.set_edgecolor('#000')
cs = np.array([l[4] for l in linhas]); ms = np.array([l[5] for l in linhas]); dm = np.array([l[6] for l in linhas])
fig.text(0.5, 0.275, f'12 "HA": afinação até {np.nanmax(np.abs(cs)):.1f} cents (mediana {np.nanmedian(np.abs(cs)):.1f}) · parte forte a até {np.abs(ms).max():.0f} ms da nota (mediana {np.median(ms):+.0f}; Eggman: {np.median(ms - dm):+.0f}) · linhas azuis = as 4 colcheias',
         ha='center', color='#9fffe0', fontsize=14)
plt.savefig(os.path.join(AQ, 'conceito', 'pranchas', 'tt_risada_conferencia.png'), dpi=80, facecolor=fig.get_facecolor()); print('ok')
