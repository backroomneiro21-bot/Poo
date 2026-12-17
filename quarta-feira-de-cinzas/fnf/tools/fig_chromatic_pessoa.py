# conferência de uma chromatic feita com os dois modos (fala + vogais):
#   python3 tools/fig_chromatic_pessoa.py eu 36 72  -> conceito/pranchas/<nome>_chromatic_conferencia.png
import os, sys, glob, json, numpy as np, soundfile as sf, pyworld as pw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from chromatic import SR, hz, nome_nota
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
nome, lo, hi = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); rng = range(lo, hi + 1)
COR = {'a': '#d0342c', 'e': '#e8a317', 'i': '#2e9e4f', 'o': '#2c6fd0', 'u': '#8a3fc0'}

def tom(y, m):  # três detectores (harvest, dio, Praat); quando discordam (erro de oitava de um deles) vale o que não saltou
    # no "i" agudo o 4º harmônico cai em cima do F2 (~2,7 kHz) e fica mais forte que a fundamental: o harvest se perde, o Praat não
    import parselmouth
    cs = []
    for det in ('harvest', 'dio', 'praat'):
        if det == 'praat':
            p = parselmouth.Sound(y, SR).to_pitch_ac(0.005, max(50, hz(m) / 2), 15, False, 0.03, 0.45, 0.01, 0.35, 0.14, 2000)
            f0 = np.nan_to_num(p.selected_array['frequency']); t = p.xs()
        else:
            f0, t = getattr(pw, det)(y, SR, f0_floor=max(50, hz(m) / 2.5), f0_ceil=1400, frame_period=5)
            if det == 'dio': f0 = pw.stonemask(y, f0, t, SR)
        v = f0[f0 > 0]
        if len(v) >= 8: c = np.median(1200 * np.log2(v[len(v) // 3:] / hz(m))); cs.append((abs(c), c, len(v) / max(1, len(f0)), f0, t))
    if not cs: return np.nan, 0, np.zeros(1), np.zeros(1)
    bons = [z for z in cs if z[0] < 50]   # entre os que acertaram a oitava, vale o que ouviu voz o tempo todo
    _, c, vz, f0, t = max(bons, key=lambda z: z[2]) if bons else min(cs, key=lambda z: z[0]); return c, vz, f0, t

def ceps(y, m=None):  # "cara" da vogal: cepstro do envelope do WORLD (até 5 kHz), no miolo da nota
    f0, t = pw.harvest(y, SR, f0_floor=50 if m is None else max(50, hz(m) / 2.5), f0_ceil=1400, frame_period=5)
    if m is not None and (f0 > 0).mean() < 0.5:   # harvest perdido (i agudo): usa o dio
        f0, t = pw.dio(y, SR, f0_floor=max(50, hz(m) / 2.5), f0_ceil=1600, frame_period=5); f0 = pw.stonemask(y, f0, t, SR)
    sp = pw.cheaptrick(y, f0, t, SR)
    v = np.where(f0 > 0)[0]; v = v[len(v) // 4: 3 * len(v) // 4]
    fr = np.linspace(0, SR / 2, sp.shape[1]); L = np.log(np.mean(sp[v], 0)[fr < 5000] + 1e-12)
    from scipy.fft import dct
    return dct(L, norm='ortho')[1:16]
SO_FALA = not os.path.isdir(f'chromatic/{nome}_vogais')   # personagem só no modo palavras
REF = {} if SO_FALA else {vg: ceps(sf.read(f'chromatic/fontes/vogais/{nome}_{vg}.wav')[0]) for vg in 'aeiou'}
def qual(y, m):
    c = ceps(y, m); return min('aeiou', key=lambda vg: np.linalg.norm(c - REF[vg]))

fig = plt.figure(figsize=(20, 17), facecolor='#fff6e0'); gs = fig.add_gridspec(3, 3, height_ratios=[1, 1, 0.9])
# 1) modo fala
ax = fig.add_subplot(gs[0, :2]); err = []
for d in sorted(glob.glob(f'chromatic/{nome}/fala*')):
    s = os.path.basename(d); xs, ys = [], []
    for m in rng:
        y, _ = sf.read(f'{d}/{nome}_{s}_{nome_nota(m).replace("#", "s")}.wav'); c, _, _, _ = tom(y, m)
        if np.isfinite(c): xs.append(m); ys.append(m + c / 100); err.append(abs(c))
    ax.plot(xs, ys, 'o', ms=4, alpha=.8, label=s.replace('fala', 'f'))
ax.plot(list(rng), list(rng), 'k-', alpha=.4); ax.grid(alpha=.3); err and ax.legend(ncol=10, fontsize=8); ax.set_xlabel('nota pedida (MIDI)'); ax.set_ylabel('nota medida')
if not err: ax.text(0.5, 0.5, 'só modo vogais (sem palavras gravadas)', ha='center', fontsize=20, transform=ax.transAxes); ax.set_title('MODO FALA: —', fontsize=13)
else: ax.set_title(f'MODO FALA: {len(glob.glob(f"chromatic/{nome}/fala*"))} palavras × {len(rng)} notas ({nome_nota(lo)}–{nome_nota(hi)}) · erro mediano {np.median(err):.1f} cents · p90 {np.percentile(err, 90):.1f}', fontsize=13)
if SO_FALA:   # modo palavras: nota LONGA de cada palavra (como na música): a voz não pode sumir no meio nem desafinar
    sys.path.insert(0, 'tools'); from chromatic import Fala, nivela, normaliza
    FALAS = sorted(glob.glob(f'chromatic/fontes/{nome}_fala*.wav')); ORIG = json.load(open(f'chromatic/fontes/{nome}_origem.json'))
    ax = fig.add_subplot(gs[1, :2]); ax2 = fig.add_subplot(gs[1, 2]); engs = []; errs = []; peças = []
    M = 60 if lo <= 60 <= hi else (lo + hi) // 2
    for k_, f in enumerate(FALAS):
        rot = os.path.basename(f)[len(nome) + 1:-4]; F_ = Fala(sf.read(f)[0], SR, rot)
        y = normaliza(nivela(F_.canta(M, dur=0.9, k=0.06, rel_ms=60, vib=10))) * 0.8; peças += [y, np.zeros(int(0.08 * SR))]
        h = int(0.02 * SR); e = 20 * np.log10(np.array([np.sqrt(np.mean(y[i_:i_ + h] ** 2)) + 1e-9 for i_ in range(0, len(y) - h, h)]))
        extra = max(0, int(0.9 * 1000 / 5) - len(F_.v))   # quadros a mais (5 ms) que a nota longa ganhou no trecho segurado
        a_, b_ = F_.s0 * 5 / 1000, (F_.s1 + extra) * 5 / 1000   # SÓ o trecho esticado (as consoantes depois dele fazem parte da palavra)
        ax.axvspan(a_, b_, color='C%d' % k_, alpha=0.04)
        seg = e[int(a_ / 0.02):max(int(a_ / 0.02) + 3, int(b_ / 0.02))]; eng = max((min(seg[:j].max(), seg[j + 1:].max()) - seg[j] for j in range(1, len(seg) - 1)), default=0)
        engs.append(eng); c, _, f0, t = tom(y[int(a_ * SR):int(b_ * SR)], M); errs.append(abs(c))   # afinação no trecho segurado
        f0, t = pw.harvest(y, SR, f0_floor=max(50, hz(M) / 2.5), f0_ceil=1400, frame_period=5)
        ax.plot(np.arange(len(e)) * 0.02, e - e.max(), lw=1.6, label=f"{rot} {ORIG[rot]['palavra']} ({eng:.1f} dB)")
        ax2.plot(t, np.where(f0 > 0, 1200 * np.log2(np.maximum(f0, 1) / hz(M)), np.nan), lw=1.4)
    ax.set_ylim(-45, 3); ax.grid(alpha=.3); ax.legend(ncol=4, fontsize=8, loc='lower center'); ax.set_xlabel('segundos'); ax.set_ylabel('volume (dB)')
    ax.set_title(f'NOTA LONGA (0,9 s em {nome_nota(M)}) de cada palavra: o trecho esticado (faixa clara) segura sem buraco · maior engasgo {max(engs):.1f} dB · afinação mediana {np.median(errs):.1f} cents', fontsize=13)
    ax2.set_ylim(-80, 80); ax2.axhline(0, color='k', alpha=.4); ax2.grid(alpha=.3); ax2.set_xlabel('segundos')
    ax2.set_title(f'tom ao longo da nota longa (cents, {nome_nota(M)})', fontsize=12)
    ax = fig.add_subplot(gs[0, 2]); ax.axis('off')
    linhas = [f"{os.path.basename(f)[len(nome) + 1:-4]}  \"{ORIG[os.path.basename(f)[len(nome) + 1:-4]]['palavra']}\"  ← {ORIG[os.path.basename(f)[len(nome) + 1:-4]]['arquivo'].split('/')[-1]}"
              f"   (whisper: \"{ORIG[os.path.basename(f)[len(nome) + 1:-4]]['whisper_ouviu']}\")" for f in FALAS]
    ax.text(0, 1, 'palavras (recortadas e conferidas pelo whisper):\n\n' + '\n'.join(linhas), va='top', fontsize=10.5, family='DejaVu Sans')
    ax = fig.add_subplot(gs[2, :]); y = np.concatenate(peças)
    ax.specgram(y, NFFT=2048, Fs=SR, noverlap=1536, cmap='magma', vmin=-110); ax.set_ylim(0, 5000)
    ax.set_title(f'espectrograma das notas longas em {nome_nota(M)}, uma palavra depois da outra (linhas = harmônicos limpos; nada de chiado nem buraco)', fontsize=12)
    ax.set_ylabel('Hz'); ax.set_xlabel('segundos')
    plt.tight_layout(); os.makedirs('conceito/pranchas', exist_ok=True); plt.savefig(f'conceito/pranchas/{nome}_chromatic_conferencia.png', dpi=65); print('ok'); sys.exit()
# 2) modo vogais: afinação + voz contínua + volume sem engasgo
ax = fig.add_subplot(gs[1, :2]); err = []; vz_min = 1; eng = []; CONF = np.zeros((5, 5), int); curvas = {}
for vg in 'aeiou':
    xs, ys = [], []
    for m in rng:
        y, _ = sf.read(f'chromatic/{nome}_vogais/{vg}/{nome}_{vg}_{nome_nota(m).replace("#", "s")}.wav')
        c, vz, f0, t = tom(y, m); xs.append(m); ys.append(m + c / 100); err.append(abs(c))
        # voz contínua: entre o primeiro e o último quadro com voz não pode haver buraco
        iv = np.where(f0 > 0)[0]; buraco = (iv[-1] - iv[0] + 1) - len(iv) if len(iv) else len(f0); vz_min = min(vz_min, 1 - buraco / max(1, len(iv)))
        h = int(0.02 * SR); e = np.array([np.sqrt(np.mean(y[i:i + h] ** 2)) for i in range(0, len(y) - h, h)])
        # engasgo = o volume cai e VOLTA (buraco no meio); o fim natural da nota não conta
        mid = e[3:-4]
        if len(mid) > 2: eng.append(max(20 * np.log10(min(mid[:i].max(), mid[i + 1:].max()) / mid[i]) for i in range(1, len(mid) - 1)))
        CONF['aeiou'.index(vg), 'aeiou'.index(qual(y, m))] += 1
        if m == 60: curvas[vg] = (t, np.where(f0 > 0, 1200 * np.log2(np.maximum(f0, 1) / hz(m)), np.nan))
    ax.plot(xs, ys, 'o', ms=4, color=COR[vg], label=f'"{vg}"')
ax.plot(list(rng), list(rng), 'k-', alpha=.4); ax.grid(alpha=.3); ax.legend(ncol=5); ax.set_xlabel('nota pedida (MIDI)'); ax.set_ylabel('nota medida')
ax.set_title(f'MODO VOGAIS: a, e, i, o, u × {len(rng)} notas · erro mediano {np.median(err):.1f} cents · p90 {np.percentile(err, 90):.1f} · '
             f'voz contínua {100 * vz_min:.0f}% · maior engasgo de volume {np.max(eng):.1f} dB', fontsize=13)
# 3) vogais reconhecíveis: cada nota comparada com as 5 vogais originais
ax = fig.add_subplot(gs[0, 2]); ax.imshow(CONF, cmap='YlGn')
for i in range(5):
    for j in range(5): ax.text(j, i, CONF[i, j], ha='center', va='center', fontsize=16, weight='bold' if i == j else None)
ax.set_xticks(range(5), [f'"{v}"' for v in 'aeiou']); ax.set_yticks(range(5), [f'"{v}"' for v in 'aeiou'])
ax.set_xlabel('parece mais com a vogal original…'); ax.set_ylabel('nota gerada da vogal')
ax.set_title(f'dá pra reconhecer a vogal? {np.trace(CONF)}/{CONF.sum()} notas\n(timbre de cada nota × timbre das 5 vogais gravadas)', fontsize=12)
# 4) tom ao longo da nota C4
ax = fig.add_subplot(gs[1, 2])
for vg, (t, c) in curvas.items(): ax.plot(t, c, color=COR[vg], lw=2, label=f'"{vg}" C4')
ax.set_ylim(-80, 80); ax.axhline(0, color='k', alpha=.4); ax.grid(alpha=.3); ax.legend(); ax.set_xlabel('segundos')
ax.set_title('tom ao longo da nota (cents): reto + vibrato leve no fim', fontsize=12)
# 5) espectrograma: harmônicos limpos (sem chiado)
ax = fig.add_subplot(gs[2, :]); peças = []; rot = []
for vg in 'aeiou':
    for m in (lo + 12, lo + 24):
        y, _ = sf.read(f'chromatic/{nome}_vogais/{vg}/{nome}_{vg}_{nome_nota(m).replace("#", "s")}.wav'); peças += [y, np.zeros(int(0.08 * SR))]; rot.append(f'{vg} {nome_nota(m)}')
for s, m in (('fala01', lo + 12), ('fala03', lo + 24), ('fala09', lo + 18)):
    p = f'chromatic/{nome}/{s}/{nome}_{s}_{nome_nota(m).replace("#", "s")}.wav'
    if os.path.exists(p): y, _ = sf.read(p); peças += [y, np.zeros(int(0.08 * SR))]; rot.append(f'{s} {nome_nota(m)}')
y = np.concatenate(peças); ax.specgram(y, NFFT=2048, Fs=SR, noverlap=1536, cmap='magma', vmin=-110); ax.set_ylim(0, 5000)
ax.set_title('espectrograma: ' + ' · '.join(rot) + '  (linhas = harmônicos limpos)', fontsize=12); ax.set_ylabel('Hz'); ax.set_xlabel('segundos')
plt.tight_layout(); os.makedirs('conceito/pranchas', exist_ok=True); plt.savefig(f'conceito/pranchas/{nome}_chromatic_conferencia.png', dpi=65); print('ok')
