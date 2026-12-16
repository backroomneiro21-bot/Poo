# figura de conferência do cover do Kaíque: MIDI do Pico, tom medido do Kaíque e volume das palavras (Pico x Kaíque)
import sys, os, json, numpy as np, soundfile as sf, pyworld as pw, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from cover_2hot import notas_midi, le
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
J = json.load(open(os.path.join(AQ, 'build/cover_2hot_kaique/notas_kaique.json'))); N = J['notas']
A = notas_midi(os.path.join(AQ, 'fontes/2hot_midi/Pico_atonals.mid'))
x = le('/opt/psych/PsychEngine/assets/songs/2hot/Voices-Player.ogg').mean(1); sr = 44100
v, _ = sf.read(os.path.join(AQ, 'build/cover_2hot_kaique/Voices-Player.wav')); v = v[:, 0]
nm = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
def env(z, a, b):
    ts = np.arange(int(a * 200), int(b * 200)) / 200; return ts, [20 * np.log10(np.sqrt(np.mean(z[int(t * sr):int(t * sr) + 441] ** 2)) + 1e-6) for t in ts]
jan = [(3.8, 9.5), (15.6, 21.3), (62.8, 66.5)]
fig, ax = plt.subplots(3, len(jan), figsize=(22, 12), gridspec_kw=dict(height_ratios=[1.3, 1, 0.6]))
fig.suptitle('2Hot — cover do Kaíque a partir dos MIDIs: Pico.mid (notas) + Pico_atonals.mid (falas) → Kaíque com a chromatic de fala dele (1 oitava abaixo)', fontsize=14)
for k, (a, b) in enumerate(jan):
    A1 = ax[0, k]
    for n in A:
        if a < n['t'] < b: A1.add_patch(plt.Rectangle((n['t'], n['midi'] - 0.4), n['dur'], 0.8, color='#bbb'))
    for n in N:
        if a < n['t'] < b: A1.add_patch(plt.Rectangle((n['t'], n['midi'] - 0.4), n['dur_midi'], 0.8, color='#2a7'))
    A1.set_xlim(a, b); A1.set_ylim(58, 99); A1.set_title(f'MIDI do Pico {a:.0f}–{b:.0f}s  (verde = notas cantadas, cinza = teclas das falas)', fontsize=10)
    A1.set_yticks(range(60, 99, 6)); A1.set_yticklabels([nm[i % 12] + str(i // 12 - 1) for i in range(60, 99, 6)]); A1.grid(alpha=.2)
    A2 = ax[1, k]; seg = v[int(a * sr):int(b * sr)].astype(np.float64)
    for n in N:
        if a < n['t'] < b: A2.add_patch(plt.Rectangle((n['t'], n['alvo'] - 0.4), n['dur'], 0.8, color='#9cd'))
    f0, tt = pw.harvest(seg, sr, f0_floor=60, f0_ceil=700, frame_period=5); mm = np.where(f0 > 0, 69 + 12 * np.log2(np.maximum(f0, 1) / 440), np.nan)
    A2.plot(tt + a, mm, 'k.', ms=1.5); A2.set_xlim(a, b); A2.set_ylim(46, 78); A2.set_title('Kaíque: faixa azul = nota do MIDI (−1 oitava), pontos = tom medido', fontsize=10)
    A2.set_yticks(range(48, 78, 4)); A2.set_yticklabels([nm[i % 12] + str(i // 12 - 1) for i in range(48, 78, 4)]); A2.grid(alpha=.3)
    A3 = ax[2, k]; t1, e1 = env(x, a, b); t2, e2 = env(v, a, b)
    A3.plot(t1, e1, color='#d63', lw=1, label='Pico original'); A3.plot(t2, e2, color='#26c', lw=1, label='Kaíque'); A3.set_ylim(-60, 0); A3.set_xlim(a, b)
    A3.legend(fontsize=8, loc='lower right'); A3.set_title('volume: as sílabas caem no mesmo lugar', fontsize=10)
plt.tight_layout(); plt.savefig(os.path.join(AQ, 'conceito/pranchas/2hot_kaique_conferencia.png'), dpi=72)
