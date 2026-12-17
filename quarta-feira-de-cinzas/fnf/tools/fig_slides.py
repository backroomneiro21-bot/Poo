# conferência da chromatic com slide: o tom medido de cada tipo de slide x a curva pedida, nos dois modos
#   python3 tools/fig_slides.py eu  -> conceito/pranchas/<nome>_slides_conferencia.png
import os, sys, glob, numpy as np, soundfile as sf, pyworld as pw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from chromatic import SR, hz, nome_nota, FP
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
nome = sys.argv[1]; BASE = f'chromatic/{nome}_slides'
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'escala_slides.py')).read()
exec(src[src.index('ss = lambda'):src.index('DEMO =')])   # mesmas curvas do gerador
NOTAS = [42, 48, 54, 60, 66]; COR = ['#8a3fc0', '#2c6fd0', '#2e9e4f', '#e8a317', '#d0342c']
fig, axs = plt.subplots(2, len(TIPOS), figsize=(26, 10), facecolor='#fff6e0', sharey=True)
res = {}
for r, modo in enumerate(('vogais', 'fala')):
    pastas = sorted(glob.glob(f'{BASE}/{modo}/*'))
    for c, (tipo, cv) in enumerate(TIPOS.items()):
        ax = axs[r, c]; erros = []
        for p in pastas:
            rot = os.path.basename(p)
            for m in range(36, 73, 3):
                f = f'{p}/{nome}_{rot}_{nome_nota(m).replace("#", "s")}_{tipo}.wav'
                if not os.path.exists(f): continue
                y, _ = sf.read(f); f0, t = pw.harvest(y, SR, f0_floor=max(50, hz(m) / 3), f0_ceil=1400, frame_period=5)
                v = np.where(f0 > 0)[0]
                if len(v) < 20: continue
                cm = 1200 * np.log2(np.maximum(f0, 1) / hz(m)); cm[f0 == 0] = np.nan
                L = (v[-1] - v[0] + 1) * FP / 1000; tv = (np.arange(len(f0)) - v[0]) * FP / 1000; alvo = cv(np.clip(tv, 0, L), L)
                # erro só depois do ataque (20%) e antes do release: na parte que o slide controla
                ok = (tv > 0.06) & (tv < L - 0.08) & (f0 > 0); d = cm[ok] - alvo[ok]; d = (d + 600) % 1200 - 600
                erros.append(np.median(np.abs(d)))
                if m in NOTAS and rot == os.path.basename(pastas[0]): ax.plot(tv, cm, color=COR[NOTAS.index(m)], lw=1.6, label=nome_nota(m))
        tt = np.linspace(0, 0.98, 200); ax.plot(tt, cv(tt, 0.98), 'k--', lw=2, label='curva pedida')
        res[(modo, tipo)] = np.median(erros)
        ax.set_ylim(-800, 350); ax.axhline(0, color='k', alpha=.3); ax.grid(alpha=.3); ax.set_xlim(-0.02, 1.0)
        ax.set_title(f'{modo.upper()} · {tipo}\nlonge da curva: {np.median(erros):.0f} cents (mediana, {len(erros)} notas)', fontsize=12)
        if c == 0: ax.set_ylabel('cents em relação à nota')
        if r == 1: ax.set_xlabel('segundos')
    axs[r, 0].legend(fontsize=9, loc='lower left')
fig.suptitle(f'Chromatic com SLIDE ({nome}): 5 slides por nota longa (1 s), nos dois modos — cores = notas de exemplo ({os.path.basename(sorted(glob.glob(BASE + "/vogais/*"))[0])} / {os.path.basename(sorted(glob.glob(BASE + "/fala/*"))[0])}), tracejado = curva pedida', fontsize=14)
plt.tight_layout(); plt.savefig(f'conceito/pranchas/{nome}_slides_conferencia.png', dpi=60); print({k: round(float(v), 1) for k, v in res.items()})
