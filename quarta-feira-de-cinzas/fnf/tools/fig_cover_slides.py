# conferência do cover 2hot com slides nas notas longas (dois modos): tom medido nos trechos com slide
# e afinação das outras notas (que não podem ter mudado)
#   python3 tools/fig_cover_slides.py eu_slides eu_vogais_slides  -> conceito/pranchas/2hot_eu_slides_conferencia.png
import os, sys, json, numpy as np, soundfile as sf, pyworld as pw, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sr = 44100
nm = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']; tags = sys.argv[1:]
COR = {'sobe': '#2e9e4f', 'cai': '#d0342c', 'onda': '#e8a317', 'desliza': '#8a3fc0', 'sobecai': '#c0187a'}
JAN = [(5.0, 8.1), (80.9, 84.9)]
fig, ax = plt.subplots(len(tags), len(JAN) + 1, figsize=(26, 6.2 * len(tags)), facecolor='#fff6e0', gridspec_kw=dict(width_ratios=[3, 2.6, 1.6]))
for r, tag in enumerate(tags):
    N = json.load(open(os.path.join(AQ, f'build/cover_2hot_{tag}/notas_{tag}.json')))['notas']
    v = np.ascontiguousarray(sf.read(os.path.join(AQ, f'build/cover_2hot_{tag}/Voices-Player.wav'))[0][:, 0], dtype=np.float64)
    f0, tt = pw.harvest(v, sr, f0_floor=55, f0_ceil=600, frame_period=5)
    mm = np.where(f0 > 0, 69 + 12 * np.log2(np.maximum(f0, 1) / 440), np.nan)
    for k, (a, b) in enumerate(JAN):
        A = ax[r, k]
        for n in N:
            if a - 0.5 < n['t'] < b:
                A.add_patch(plt.Rectangle((n['t'], n['alvo'] - 0.4), n['dur'], 0.8, color=COR.get(n.get('slide'), '#9cd'), alpha=0.55))
                if n.get('slide'): A.text(n['t'], n['alvo'] + 1.0, n['slide'], fontsize=10, color=COR[n['slide']], weight='bold')
        s = (tt > a) & (tt < b); A.plot(tt[s], mm[s], 'k.', ms=2); A.set_xlim(a, b)
        lo_ = min(n['alvo'] for n in N if a - 0.5 < n['t'] < b) - 9; A.set_ylim(lo_, lo_ + 34); A.grid(alpha=.3)
        A.set_yticks(range(lo_, lo_ + 34, 4)); A.set_yticklabels([nm[i % 12] + str(i // 12 - 1) for i in range(lo_, lo_ + 34, 4)])
        A.set_title(f'{tag} · {a:.0f}–{b:.0f} s  (faixa colorida = nota com slide, azul = nota normal, pontos = tom medido)', fontsize=11)
    # notas sem slide: afinação (o slide não pode ter estragado o resto)
    err = []
    for n in N:
        if n.get('slide') or n['dur'] < 0.07: continue
        sel = (tt >= n['t'] + 0.02) & (tt <= n['t'] + n['dur'] - 0.01) & (f0 > 0)
        if sel.sum() >= 3: c = 1200 * np.log2(np.median(f0[sel]) / (440 * 2 ** ((n['alvo'] - 69) / 12))); err.append(abs((c + 600) % 1200 - 600))
    A = ax[r, -1]; A.hist(err, bins=np.arange(0, 40, 2.5), color='#26c'); A.axvline(10, color='k', ls='--')
    ns = sum(1 for n in N if n.get('slide'))
    A.set_title(f'{ns} notas com slide · as outras {len(err)} medidas:\nafinação mediana {np.median(err):.1f} cents, {100 * np.mean(np.array(err) <= 10):.0f}% até 10', fontsize=11)
    A.set_xlabel('erro por nota (cents)'); A.grid(alpha=.3)
fig.suptitle('2Hot com a sua voz + SLIDE só nas notas longas (sobe depois de salto, cai no fim de frase, onda nas outras; a nota de 2,8 s: sobe + vibrato + cai)', fontsize=14)
plt.tight_layout(); plt.savefig(os.path.join(AQ, 'conceito/pranchas/2hot_eu_slides_conferencia.png'), dpi=60); print('ok')
