# prancha de conferência da "Zona VIP" (a final): o mapa das 10 seções (cada uma num ritmo), as cutscenes no meio,
# as notas do Valdo (vogais) x BF, sprays, trincas da porta, troca de tom; e a CONFERÊNCIA medida no áudio pronto:
# afinação de cada nota (Valdo e BF) e o tempo da parte forte de cada nota; espectrograma do instrumental inteiro.
import json, os, numpy as np, soundfile as sf, pyworld as pw, parselmouth
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = os.path.join(AQ, 'build', 'musica_zonavip')
J = json.load(open(os.path.join(D, 'notas.json'))); N = J['notas']; SR = 44100; BT = J['beat_ms'] / 1000
C = J['compassos']; tbar = lambda b: (C[b][3] if b < len(C) else C[-1][3] + C[-1][1]) * BT
fig = plt.figure(figsize=(22, 13), facecolor='#f3eefb'); g = fig.add_gridspec(3, 3, height_ratios=[1.3, 0.55, 1])
ax = fig.add_subplot(g[0, :]); ax.set_facecolor('#fcfaff')
cores = {'jingle': '#f3d3e6', 'fase1': '#d9c8f0', 'corte1': '#333', 'fase2': '#c8ecd4', 'corte2': '#333', 'fase3': '#f4cfc4',
         'corte3': '#333', 'fase4': '#f6e7b4', 'climax': '#f7b6b6', 'fim': '#ccc'}
RIT = {'jingle': 'bossa-valsa 3/4', 'fase1': 'phonk meio-tempo', 'corte1': 'CORTE 1: hino', 'fase2': 'funk mandelão', 'corte2': 'CORTE 2: helicóptero',
       'fase3': 'épico 12/8', 'corte3': 'CORTE 3: apagão', 'fase4': 'drum and bass + orquestra', 'climax': 'clímax', 'fim': 'fim'}
for n_, a, z in J['secoes']:
    corte = n_.startswith('corte')
    ax.axvspan(tbar(a), tbar(z), color=cores[n_], alpha=0.35 if corte else 0.6, lw=0, hatch='//' if corte else None)
    ax.text((tbar(a) + tbar(z)) / 2, 87.2, RIT[n_], ha='center', fontsize=10, weight='bold', color='#701010' if corte else '#222')
CV = {'a': '#e8302a', 'e': '#e8a02a', 'i': '#2aa84a', 'o': '#7a3ad0', 'u': '#2a6ad0'}
for nt in N:
    x0 = nt['t'] / 1000; w = nt['dur'] / 1000; m = nt['midi'] + (0 if nt['quem'] == 'B' else 24)
    c = '#31b0d1' if nt['quem'] == 'B' else CV[nt['vogal']]
    ax.plot([x0, x0 + w * 0.92], [m, m], color=c, lw=3.5, solid_capstyle='butt')
    if nt.get('bend'): ax.plot(x0 + w * 0.92, m, '>', color='#e8302a', ms=3)
    if nt.get('spray'): ax.plot(x0, m + 2, 'o', color='#33cc66', ms=8, mec='k')
for f in J['falas']: ax.text(f['t'] / 1000, 60.6, '» ' + f['quem'] + ': "' + f['texto'] + '"', fontsize=8, color='#2c6fd0', rotation=8)
for k, t_ in enumerate(J['trincas']): ax.text(t_ / 1000, 85.4, f'× trinca {k + 1}', fontsize=9, color='#205080', weight='bold')
ax.text(J['quebra'] / 1000 - 6, 85.4, '× KRAAAACK', fontsize=9, color='#a01010', weight='bold')
ax.annotate('', xy=(J['som'][1] / 1000, 59.4), xytext=(J['som'][0] / 1000, 59.4), arrowprops=dict(arrowstyle='<->', color='#c0392b', lw=2))
ax.text(J['som'][0] / 1000 + 1, 59.8, 'SOM DO SHOPPING: o Valdo drena a vida', fontsize=9, color='#c0392b', weight='bold')
ax.text(J['tom'] / 1000 + 0.5, 84, 'Si menor → DÓ MENOR', fontsize=10, color='#6b2fa0', weight='bold')
ax.set_xlim(0, J['dur_ms'] / 1000); ax.set_ylim(58.5, 88.5); ax.set_xlabel('segundos'); ax.set_ylabel('nota MIDI (Valdo +24 pra caber)')
ax.set_title('ZONA VIP — Coach Valdo em VOGAIS (cor = vogal: a e i o u) x BF (azul claro) · 175 BPM · ● verde = nota SPRAY · listrado = cutscene no meio (sem notas)',
             fontsize=14, weight='bold')
# instrumental inteiro (espectrograma)
axs = fig.add_subplot(g[1, :]); inst, _ = sf.read(os.path.join(D, 'Inst.wav')); inst = inst.mean(1)
axs.specgram(inst[::2], NFFT=2048, Fs=SR // 2, noverlap=1024, cmap='magma', vmin=-120); axs.set_ylim(0, 6000); axs.set_xlim(0, J['dur_ms'] / 1000)
for n_, a, z in J['secoes']: axs.axvline(tbar(a), color='w', lw=1); axs.text(tbar(a) + 0.5, 5300, n_, color='w', fontsize=9, weight='bold')
axs.set_ylabel('Hz'); axs.set_title('o instrumental inteiro: cada fase com outro som (jingle, phonk, funk, épico, dnb)', fontsize=12)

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
for q, arq, lo, hi in (('V', 'Voices-Opponent.wav', 60, 600), ('B', 'Voices-Player.wav', 150, 1100)):
    v, _ = sf.read(os.path.join(D, arq)); v = v.mean(1); er, tm = [], []
    for nt in N:
        if nt['quem'] != q or nt.get('bend'): continue
        e = mede(v, nt, lo, hi)
        if e is not None: er.append(e)
        prev = [n for n in N if n['quem'] == q and n['t'] < nt['t']]
        if not prev or nt['t'] - (prev[-1]['t'] + prev[-1]['dur']) >= 60: tm.append(forte(v, nt))   # só nota com respiro antes (sem a anterior vazando)
    res[q] = (np.array(er), np.array(tm))
ax2 = fig.add_subplot(g[2, 0]); ax3 = fig.add_subplot(g[2, 1])
for q, cor, nome in (('V', '#c9a23a', 'Valdo (vogais)'), ('B', '#31b0d1', 'BF')):
    er, tm = res[q]
    ax2.hist(np.clip(er, -40, 40), bins=np.arange(-40, 42, 2), color=cor, alpha=0.6, label=f'{nome}: mediana |erro| {np.median(np.abs(er)):.1f} c · p90 {np.percentile(np.abs(er), 90):.1f} c ({len(er)} notas)')
    ax3.hist(np.clip(tm, -60, 60), bins=np.arange(-60, 62, 4), color=cor, alpha=0.6, label=f'{nome}: mediana {np.median(tm):+.0f} ms ({len(tm)} notas)')
ax2.axvline(0, color='k', lw=0.8); ax2.axvspan(-10, 10, color='#9be39b', alpha=0.25); ax2.legend(fontsize=10); ax2.set_xlabel('erro de afinação (cents)')
ax2.set_title('afinação medida no áudio pronto (verde = até 10 cents)', fontsize=12)
ax3.axvline(0, color='k', lw=0.8); ax3.legend(fontsize=10); ax3.set_xlabel('parte forte da nota - batida (ms)'); ax3.set_title('tempo: a parte forte cai na batida?', fontsize=12)
ax4 = fig.add_subplot(g[2, 2]); v, _ = sf.read(os.path.join(D, 'Voices-Opponent.wav')); v = v.mean(1)
lg = sorted([n for n in N if n['quem'] == 'V' and n['len'] >= 4 and not n.get('bend')], key=lambda n: n['t'])
pick = []; vistos = set()
for n in lg:
    if n['vogal'] not in vistos and len(pick) < 5: pick.append(n); vistos.add(n['vogal'])
seg = np.concatenate([np.r_[v[int(n['t'] / 1000 * SR):int((n['t'] + n['dur']) / 1000 * SR)], np.zeros(int(0.05 * SR))] for n in pick])
ax4.specgram(seg, NFFT=2048, Fs=SR, noverlap=1792, cmap='magma', vmin=-110); ax4.set_ylim(0, 5000)
ax4.set_title('Valdo segurando cada vogal: ' + ' · '.join(f'"{n["vogal"]}" {n["midi"]}' for n in pick), fontsize=11); ax4.set_xlabel('s'); ax4.set_ylabel('Hz')
plt.tight_layout(); out = os.path.join(AQ, 'conceito', 'pranchas', 'zonavip_musica.png'); plt.savefig(out, dpi=66)
for q in 'VB': er, tm = res[q]; print(q, 'afinação mediana %.1f p90 %.1f | tempo mediana %+.0f ms p90 %.0f' % (np.median(np.abs(er)), np.percentile(np.abs(er), 90), np.median(tm), np.percentile(np.abs(tm), 90)))
print(out)
