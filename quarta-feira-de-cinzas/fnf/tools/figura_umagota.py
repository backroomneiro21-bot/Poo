# prancha de conferência da "Uma Gota": o mapa das notas (Helena em palavras x BF), as notas GOTA, a névoa por seção,
# e a CONFERÊNCIA medida no áudio pronto: afinação de cada nota (Helena e BF) e o tempo da parte forte de cada nota.
import json, os, numpy as np, soundfile as sf, pyworld as pw, parselmouth
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = os.path.join(AQ, 'build', 'musica_umagota')
J = json.load(open(os.path.join(D, 'notas.json'))); N = J['notas']; SR = 44100; BAR = J['step_ms'] * 16 / 1000
fig = plt.figure(figsize=(20, 12), facecolor='#eef6fb'); g = fig.add_gridspec(2, 3, height_ratios=[1.25, 1])
ax = fig.add_subplot(g[0, :]); ax.set_facecolor('#f8fcff')
cores = {'intro': '#ddd', 'verso': '#cfe8d8', 'prep': '#f4d9b0', 'refrao': '#f7c6c6', 'lab': '#c9e6f2', 'ponte': '#e6d6f2', 'refrao2': '#f7c6c6',
         'nuvem': '#dfe7ee', 'final': '#f7c6c6', 'arco': '#fff1a8', 'fim': '#ddd'}
for n_, a, z in J['secoes']:
    ax.axvspan(a * BAR, z * BAR, color=cores[n_], alpha=0.6, lw=0); ax.text((a + z) / 2 * BAR, 85.3, n_, ha='center', fontsize=11, weight='bold')
PALS = sorted({n['sil'] for n in N if n['quem'] == 'K'}); CM = plt.get_cmap('tab20'); CV = {p: CM(i % 20) for i, p in enumerate(PALS)}
for nt in N:
    x0 = nt['t'] / 1000; w = nt['dur'] / 1000; m = nt['midi'] + (0 if nt['quem'] == 'B' else 12)
    c = '#31b0d1' if nt['quem'] == 'B' else CV[nt['sil']]
    ax.plot([x0, x0 + w * 0.92], [m, m], color=c, lw=4, solid_capstyle='butt')
    if nt['quem'] == 'K' and nt['len'] >= 3: ax.text(x0, m + 0.6, nt['sil'], fontsize=6, color=c, weight='bold')
    if nt.get('bend'): ax.plot(x0 + w * 0.92, m, '>', color='#e8302a', ms=4)
    if nt.get('gota'): ax.plot(x0, m + 1.8, 'v', color='#2a8cff', ms=10, mec='k')
for f in J['falas']: ax.text(f['t'] / 1000, 58.2, '🗣 "' + f['texto'] + '"', fontsize=9, color='#2c6fd0')
for t_, d_ in J['nevoa']: ax.text(t_ / 1000 + 0.3, 83.6, f'névoa {int(d_ * 100)}%', fontsize=8, color='#556')
for t_ in J['sinos']: ax.text(t_ / 1000, 81, '🔔 sinos', fontsize=10, color='#8a5a00')
ax.text(J['nuvem'] / 1000, 79.5, '☁ a nuvem da cura desce', fontsize=10, color='#406080'); ax.text(J['arco'] / 1000, 79.5, '🌈 arco-íris (fá maior)', fontsize=10, color='#c07000')
ax.set_xlim(0, J['compassos'] * BAR); ax.set_ylim(57, 87); ax.set_xlabel('segundos'); ax.set_ylabel('nota MIDI (Helena +12 pra caber)')
ax.set_title('UMA GOTA — Dra. Helena em PALAVRAS (cor = palavra) x BF (azul claro) · 160 BPM, fá menor → fá maior · ▼ azul = nota GOTA',
             fontsize=14, weight='bold')

# ---------- conferência no áudio pronto ----------
def mede(v, nt, lo, hi):
    t = nt['t'] / 1000; d = nt['dur'] / 1000
    a, b = (t + 0.3 * d, t + 0.75 * d) if d > 0.15 else (t + 0.015, t + 0.075)
    y = v[int(a * SR):int(b * SR)]
    if len(y) < 0.03 * SR: return None
    pad = np.zeros(int(0.03 * SR)); yy = np.r_[pad, y, pad]
    f0, tt = pw.harvest(np.ascontiguousarray(yy), SR, f0_floor=lo, f0_ceil=hi, frame_period=5); f0 = pw.stonemask(np.ascontiguousarray(yy), f0, tt, SR)
    pr = parselmouth.Sound(yy, SR).to_pitch_ac(0.005, lo, 15, False, 0.03, 0.45, 0.01, 0.35, 0.14, hi).selected_array['frequency']
    alvo = 440 * 2 ** ((nt['midi'] - 69) / 12); erros = []
    for f in (f0[6:-6], pr[6:-6]):
        f = f[f > 0]
        if len(f) >= 3: erros.append(1200 * np.log2(np.median(f) / alvo))
    if not erros: return None
    return min(erros, key=abs) if max(abs(e) for e in erros) < 50 or len(erros) == 1 else min(erros, key=abs)
def forte(v, nt):
    t = nt['t'] / 1000; w = v[int((t - 0.06) * SR):int((t + 0.12) * SR)]
    e = np.sqrt(np.convolve(w ** 2, np.ones(88) / 88, 'same')); return (np.argmax(e > 0.5 * e.max()) / SR - 0.06) * 1000
res = {}
for q, arq, lo, hi in (('K', 'Voices-Opponent.wav', 80, 700), ('B', 'Voices-Player.wav', 150, 1100)):
    v, _ = sf.read(os.path.join(D, arq)); v = v.mean(1); er, tm = [], []
    for nt in N:
        if nt['quem'] != q or nt.get('bend'): continue
        e = mede(v, nt, lo, hi)
        if e is not None: er.append(e)
        prev = [n for n in N if n['quem'] == q and n['t'] < nt['t']]
        if not prev or nt['t'] - (prev[-1]['t'] + prev[-1]['dur']) >= 60: tm.append(forte(v, nt))   # só nota com respiro antes (sem a anterior vazando)
    res[q] = (np.array(er), np.array(tm))
ax2 = fig.add_subplot(g[1, 0]); ax3 = fig.add_subplot(g[1, 1])
for q, cor, nome in (('K', '#c76b8f', 'Helena (palavras)'), ('B', '#31b0d1', 'BF')):
    er, tm = res[q]
    ax2.hist(np.clip(er, -40, 40), bins=np.arange(-40, 42, 2), color=cor, alpha=0.6, label=f'{nome}: mediana |erro| {np.median(np.abs(er)):.1f} c · p90 {np.percentile(np.abs(er), 90):.1f} c ({len(er)} notas)')
    ax3.hist(np.clip(tm, -60, 60), bins=np.arange(-60, 62, 4), color=cor, alpha=0.6, label=f'{nome}: mediana {np.median(tm):+.0f} ms ({len(tm)} notas)')
ax2.axvline(0, color='k', lw=0.8); ax2.axvspan(-10, 10, color='#9be39b', alpha=0.25); ax2.legend(fontsize=10); ax2.set_xlabel('erro de afinação (cents)')
ax2.set_title('afinação medida no áudio pronto (verde = até 10 cents)', fontsize=12)
ax3.axvline(0, color='k', lw=0.8); ax3.legend(fontsize=10); ax3.set_xlabel('parte forte da nota - batida (ms)'); ax3.set_title('tempo: a parte forte cai na batida?', fontsize=12)
# a Helena numa nota longa de cada palavra (espectrograma: a palavra inteira, com a vogal segurada no tom)
ax4 = fig.add_subplot(g[1, 2]); v, _ = sf.read(os.path.join(D, 'Voices-Opponent.wav')); v = v.mean(1)
lg = sorted([n for n in N if n['quem'] == 'K' and n['len'] >= 4 and not n.get('bend')], key=lambda n: n['t'])
pick = []; vistos = set()
for n in lg:
    if n['sil'] not in vistos and len(pick) < 5: pick.append(n); vistos.add(n['sil'])
seg = np.concatenate([np.r_[v[int(n['t'] / 1000 * SR):int((n['t'] + n['dur']) / 1000 * SR)], np.zeros(int(0.05 * SR))] for n in pick])
ax4.specgram(seg, NFFT=2048, Fs=SR, noverlap=1792, cmap='magma', vmin=-110); ax4.set_ylim(0, 5000)
ax4.set_title('Helena: ' + ' · '.join(f'"{n["sil"]}" {n["midi"]}' for n in pick), fontsize=11); ax4.set_xlabel('s'); ax4.set_ylabel('Hz')
plt.tight_layout(); out = os.path.join(AQ, 'conceito', 'pranchas', 'umagota_musica.png'); plt.savefig(out, dpi=68)
for q in 'KB': er, tm = res[q]; print(q, 'afinação mediana %.1f p90 %.1f | tempo mediana %+.0f ms p90 %.0f' % (np.median(np.abs(er)), np.percentile(np.abs(er), 90), np.median(tm), np.percentile(np.abs(tm), 90)))
print(out)
