# imagem de conferência das chromatic scales: nota pedida x nota medida + tom ao longo de uma nota
import sys, os, numpy as np, soundfile as sf, pyworld as pw
sys.path.insert(0, os.path.dirname(__file__)); from chromatic import *
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
fig, axs = plt.subplots(2, 2, figsize=(18, 10), facecolor='#fff6e0', gridspec_kw={'width_ratios': [3, 2]})
for row, (pers, sil, rng) in enumerate([('bf', ['bap', 'bop', 'bu'], range(48, 85)), ('toninho', ['nao', 'dois', 'o', 'vai', 'mais', 'de'], range(45, 77))]):
    ax, ax2 = axs[row]; osc = []; err = []
    for s in sil:
        xs, med = [], []
        for m in rng:
            p = f'chromatic/{pers}/{s}/{pers}_{s}_{nome_nota(m).replace("#", "s")}.wav'
            if not os.path.exists(p): continue
            y, _ = sf.read(p); f0, t = pw.harvest(y, SR, f0_floor=60, f0_ceil=1400, frame_period=5); v = f0[f0 > 0][4:-4]
            if len(v) < 3: continue
            c = 1200 * np.log2(v / hz(m)); xs.append(m); med.append(m + np.median(c) / 100); osc.append(np.std(c)); err.append(abs(np.median(c)))
        ax.plot(xs, med, 'o', ms=5, label=s, alpha=0.85)
    m0 = rng[len(rng) // 2]
    for s in sil[:2]:
        y, _ = sf.read(f'chromatic/{pers}/{s}/{pers}_{s}_{nome_nota(m0).replace("#", "s")}.wav'); f0, t = pw.harvest(y, SR, f0_floor=60, f0_ceil=1400, frame_period=5)
        ax2.plot(t, np.where(f0 > 0, 1200 * np.log2(np.maximum(f0, 1) / hz(m0)), np.nan), lw=2, label=f'{s} {nome_nota(m0)}')
    ax.plot(list(rng), list(rng), 'k-', lw=1, alpha=0.4); ax.legend(ncol=6); ax.grid(alpha=.3); ax.set_xlabel('nota pedida'); ax.set_ylabel('nota medida')
    ax.set_title(f'{pers.upper()} chromatic ({nome_nota(rng[0])}–{nome_nota(rng[-1])}), {len(sil)} sílabas: erro médio {np.mean(err):.1f} cents · oscilação média {np.mean(osc):.1f} cents', fontsize=13)
    ax2.set_ylim(-60, 60); ax2.axhline(0, color='k', alpha=.4); ax2.set_title('tom ao longo de uma nota (cents): reto', fontsize=13); ax2.set_xlabel('segundos'); ax2.grid(alpha=.3); ax2.legend()
plt.tight_layout(); plt.savefig('conceito/pranchas/chromatic_afinacao.png', dpi=75); print('ok')
