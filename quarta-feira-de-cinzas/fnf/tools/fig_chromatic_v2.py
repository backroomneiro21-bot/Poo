# conferência das chromatics de fala depois da "melhoradinha" (Fala v2):
# afinação de cada nota (pedida x medida) e a mesma nota antes/depois (tom e espectro ao longo do tempo).
#   python3 tools/fig_chromatic_v2.py  -> conceito/pranchas/chromatic_fala_v2.png
import os, sys, io, glob, zipfile, subprocess, numpy as np, soundfile as sf, pyworld as pw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from chromatic import SR, hz, nome_nota
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt

PERS = [('mari', range(48, 75)), ('kaique', range(48, 85)), ('pencil', range(48, 85)), ('baltazar', range(36, 73))]

def antigo(p):  # versão do último commit (antes da Fala v2), se existir
    r = subprocess.run(['git', 'show', f'HEAD:./{p}'], capture_output=True)
    if r.returncode == 0 and r.stdout: return sf.read(io.BytesIO(r.stdout))[0]
    pers = p.split('/')[1]; z = ZIPS.get(pers)  # notas soltas que só vão no ZIP (ex.: pencil)
    if z is None:
        r = subprocess.run(['git', 'show', f'HEAD:./chromatic/{pers}_chromatic_wavs.zip'], capture_output=True)
        z = ZIPS[pers] = zipfile.ZipFile(io.BytesIO(r.stdout)) if r.returncode == 0 and r.stdout else False
    nome = p.split('/', 1)[1]
    return sf.read(io.BytesIO(z.read(nome)))[0] if z and nome in z.namelist() else None
ZIPS = {}

def fluxo(y):  # variação espectral quadro a quadro (menor = vogal mais lisa, menos chiado/picote)
    n = 1024; h = 256; w = np.hanning(n); fr = [np.abs(np.fft.rfft(w * y[i:i + n])) for i in range(0, len(y) - n, h)]
    S = np.array(fr); S = S / (S.sum(1, keepdims=True) + 1e-9); e = np.array([np.sum(w * y[i:i + n] ** 2) for i in range(0, len(y) - n, h)])
    d = np.sqrt(np.sum(np.diff(S, axis=0) ** 2, 1)) / (np.sqrt(np.sum(S[1:] ** 2, 1)) + 1e-9); ok = e[1:] > 0.05 * e.max()
    return np.median(d[ok]) if ok.any() else np.nan

fig, axs = plt.subplots(len(PERS), 2, figsize=(18, 4.6 * len(PERS)), facecolor='#fff6e0', gridspec_kw={'width_ratios': [3, 2]})
for row, (pers, rng) in enumerate(PERS):
    ax, ax2 = axs[row]; err = []; fv, fn = [], []
    falas = sorted(os.path.basename(d) for d in glob.glob(f'chromatic/{pers}/fala*') if os.path.isdir(d))
    for s in falas:
        xs, med = [], []
        for m in rng:
            p = f'chromatic/{pers}/{s}/{pers}_{s}_{nome_nota(m).replace("#", "s")}.wav'
            if not os.path.exists(p): continue
            y, _ = sf.read(p); cs = []
            # dois detectores (harvest e dio+stonemask): cada um às vezes erra a oitava/subharmônico numa nota aguda;
            # quando discordam, vale o que não deu salto absurdo
            for det in ('harvest', 'dio'):
                f0, t = getattr(pw, det)(y, SR, f0_floor=max(55, hz(m) / 2.5), f0_ceil=1400, frame_period=5)
                if det == 'dio': f0 = pw.stonemask(y, f0, t, SR)
                v = f0[f0 > 0]
                if len(v) >= 8: v = v[len(v) // 3:]; cs.append(np.median(1200 * np.log2(v / hz(m))))  # parte cantada (depois do ataque)
            if not cs: continue
            c = min(cs, key=abs); xs.append(m); med.append(m + c / 100); err.append(abs(c))
            if m % 6 == 0:
                fn.append(fluxo(y)); a = antigo(p)
                if a is not None: fv.append(fluxo(a))
        ax.plot(xs, med, 'o', ms=4, label=s.replace('fala', 'f'), alpha=0.8)
    ax.plot(list(rng), list(rng), 'k-', lw=1, alpha=0.4); ax.legend(ncol=8, fontsize=8); ax.grid(alpha=.3)
    ax.set_xlabel('nota pedida (MIDI)'); ax.set_ylabel('nota medida')
    tit = f'{pers.upper()}: {len(falas)} palavras × {len(rng)} notas ({nome_nota(rng[0])}–{nome_nota(rng[-1])}) · erro mediano {np.median(err):.1f} cents · p90 {np.percentile(err, 90):.1f}'
    if fv: tit += f'\nvariação espectral (chiado/picote): antes {np.nanmedian(fv):.3f} → agora {np.nanmedian(fn):.3f}'
    else: tit += f'\n' + ('(nova nesta versão)' if pers == 'mari' else '(notas antigas só existiam no ZIP)') + f' variação espectral {np.nanmedian(fn):.3f}'
    ax.set_title(tit, fontsize=12)
    m0 = rng[len(rng) // 2]; s0 = falas[min(3, len(falas) - 1)]
    p = f'chromatic/{pers}/{s0}/{pers}_{s0}_{nome_nota(m0).replace("#", "s")}.wav'
    for lab, y, cor in [('antes', antigo(p), '#999'), ('agora', sf.read(p)[0], '#d0342c')]:
        if y is None: continue
        f0, t = pw.harvest(y, SR, f0_floor=max(55, hz(m0) / 2.5), f0_ceil=1400, frame_period=5)
        ax2.plot(t, np.where(f0 > 0, 1200 * np.log2(np.maximum(f0, 1) / hz(m0)), np.nan), lw=2, color=cor, label=f'{lab} ({s0} {nome_nota(m0)})')
    ax2.set_ylim(-150, 150); ax2.axhline(0, color='k', alpha=.4); ax2.grid(alpha=.3); ax2.legend()
    ax2.set_title('tom ao longo da nota (cents): palavra natural, vogal reta + vibrato leve', fontsize=12); ax2.set_xlabel('segundos')
plt.tight_layout(); plt.savefig('conceito/pranchas/chromatic_fala_v2.png', dpi=70); print('ok')
