# prancha das fontes do Trevor: de onde saiu cada palavra/vogal, espectrograma + tom natural
import sys, os, json, numpy as np, soundfile as sf, pyworld as pw, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from chromatic import Fala, nome_nota, SR
O = json.load(open('chromatic/fontes/trevor_origem.json'))
itens = [(f'fala{i:02d}', f'chromatic/fontes/trevor_fala{i:02d}.wav', f'"{O[f"fala{i:02d}"]["palavra"]}"', O[f'fala{i:02d}']) for i in range(1, 10)]
itens += [(v, f'chromatic/fontes/vogais/trevor_{v}.wav', f'vogal "{v}" ← {O[v]["de_onde"]}', O[v]) for v in 'aeiou']
fig, ax = plt.subplots(3, 5, figsize=(25, 13), facecolor='#fff6e0')
for A, (k, f, tit, o) in zip(ax.flat, itens):
    x, _ = sf.read(f); s = Fala(x, SR, k)
    A.specgram(x, NFFT=1024, Fs=SR, noverlap=960, cmap='magma', vmin=-120); A.set_ylim(0, 4000)
    f0, t = pw.harvest(np.ascontiguousarray(x), SR, f0_floor=60, f0_ceil=900, frame_period=5); f0[f0 == 0] = np.nan
    B = A.twinx(); B.plot(t, 69 + 12 * np.log2(f0 / 440), 'c', lw=2); B.set_ylim(40, 75); B.set_ylabel('MIDI')
    A.set_title(f'{k}: {tit}\nvídeo {o["de"]:.2f}–{o["ate"]:.2f} s · tom natural {nome_nota(round(s.midi))} · {len(x) / SR:.2f} s', fontsize=12)
ax.flat[-1].axis('off')
ax.flat[-1].text(0, 0.5, 'Trevor — fontes da chromatic\n\n9 palavras (modo fala)\n5 vogais (modo vogais)\n\ntudo do vídeo de vozes que você mandou\n(só voz, sem música, nada estourado)\n\nlinha azul = tom (MIDI)', fontsize=15, va='center')
fig.suptitle('Chromatic do Trevor: de onde saiu cada palavra e cada vogal', fontsize=18); plt.tight_layout()
plt.savefig('conceito/pranchas/trevor_fontes.png', dpi=60, facecolor=fig.get_facecolor()); print('ok')
