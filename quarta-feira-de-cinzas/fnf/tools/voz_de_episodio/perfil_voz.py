# 9) como é a voz do personagem (pra acertar a região do cover): altura da fala, quanto o tom anda numa frase,
#    timbre (F1/F2) comparado com homem/mulher/criança, e onde caem as notas do cover antes e depois do ajuste.
#    python3 -I tools/voz_de_episodio/perfil_voz.py <pasta>/sep four 'Four' tagAntes:'rótulo' tagDepois:'rótulo'
#    -> conceito/pranchas/four_perfil_voz.png  (só números: sem quadro do desenho)
import os, sys, json, numpy as np, soundfile as sf, pyworld as pw, scipy.linalg as la
from scipy.signal import lfilter
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
S, nome, titulo = sys.argv[1], sys.argv[2], sys.argv[3]; covers = [a.split(':', 1) for a in sys.argv[4:]]
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
NOTAS = 'C C# D D# E F F# G G# A A# B'.split(); nota = lambda m: f'{NOTAS[int(round(m)) % 12]}{int(round(m)) // 12 - 1}'
X = [o for o in json.load(open(os.path.join(S, 'indice.json'))) if o['sim2'] >= 0.90]

def formantes(z, sr):
    z = lfilter([1, -0.97], 1, z * np.hamming(len(z))); p = 2 + sr // 1000
    r = np.correlate(z, z, 'full')[len(z) - 1:len(z) + p]; a = la.solve_toeplitz(r[:p], -r[1:p + 1])
    rz = np.roots(np.r_[1, a]); rz = rz[np.imag(rz) > 0]; f = np.angle(rz) * sr / (2 * np.pi); bw = -np.log(np.abs(rz)) * sr / np.pi
    f = np.sort(f[(f > 200) & (bw < 400)]); return f[:2] if len(f) >= 2 else None
tons, faixas, F12, contornos = [], [], [], []
for o in X:
    x, sr = sf.read(os.path.join(S, o['arq'])); x = np.ascontiguousarray(x)
    f0, t = pw.harvest(x, sr, f0_floor=70, f0_ceil=1000, frame_period=10); f0 = pw.stonemask(x, f0, t, sr)
    m = 69 + 12 * np.log2(f0[f0 > 0] / 440)
    if len(m) < 10: continue
    tons += list(m); faixas.append(np.percentile(m, 95) - np.percentile(m, 5))
    if len(contornos) < 5 and 1.5 < len(x) / sr < 6 and o['tela'] > 0.1: contornos.append((t, np.where(f0 > 0, 69 + 12 * np.log2(np.maximum(f0, 1) / 440), np.nan), o['t']))
    h = int(0.01 * sr)
    for i in np.where(f0 > 0)[0][::3]:
        z = x[i * h:i * h + int(0.03 * sr)]
        if len(z) < int(0.03 * sr) or np.sqrt(np.mean(z ** 2)) < 0.02: continue
        f = formantes(z[::2], sr // 2)
        if f is not None and f[0] < 1400: F12.append(f)
tons = np.array(tons); F12 = np.array(F12); P = {k: float(np.percentile(tons, k)) for k in (5, 25, 50, 75, 95, 99)}

fig = plt.figure(figsize=(22, 12.5), facecolor='#fff6e0')
gs = fig.add_gridspec(2, 3, height_ratios=[1, 1], hspace=0.35, wspace=0.22, left=0.05, right=0.98, top=0.88, bottom=0.07)
fig.suptitle(f'Como é a voz do {titulo} (medida em {len(faixas)} falas dele dos episódios)', fontsize=22, weight='bold')
fig.text(0.5, 0.925, f'fala entre {nota(P[25])} e {nota(P[75])} (metade do tempo), mediana {nota(P[50])}; grito até {nota(P[99])}  ·  numa frase o tom anda {np.median(faixas):.0f} semitons  ·  timbre claro de desenho (F1/F2 mais altos que de homem)',
         ha='center', fontsize=13.5, color='#444')

A = fig.add_subplot(gs[0, :2]); bins = np.arange(40, 80.01, 1) - 0.5
A.hist(tons, bins=bins, density=True, color='#2f6fc4', alpha=0.85, label=f'fala do {titulo} (cada 10 ms com voz)')
A.axvspan(P[25], P[75], color='#2f6fc4', alpha=0.10); A.axvline(P[5], color='#2f6fc4', ls=':'); A.axvline(P[99], color='#2f6fc4', ls=':')
A.text(P[5], A.get_ylim()[1] * 0.62, 'abaixo daqui ele\nquase não fala (5%) ', color='#1d4f91', va='top', ha='right', fontsize=10.5, weight='bold'); A.text(P[99], A.get_ylim()[1] * 0.97, ' grito (99%)', color='#1d4f91', va='top', fontsize=10.5, weight='bold'); A.text((P[25] + P[75]) / 2, A.get_ylim()[1] * 0.03, 'metade do tempo', ha='center', va='bottom', fontsize=10, color='#1d4f91', zorder=5, bbox=dict(fc='w', ec='none', alpha=0.8, pad=1))
cores = ['#c0392b', '#1e8449', '#8e44ad']
for k, (tag, rot) in enumerate(covers):
    N = json.load(open(os.path.join(AQ, 'build', f'cover_2hot_{tag}', f'notas_{tag}.json')))['notas']
    c = np.bincount([n['alvo'] for n in N], minlength=90); mx = A.get_ylim()[1]
    for m in np.nonzero(c)[0]:
        A.plot([m + (k - 0.5) * 0.25] * 2, [0, -c[m] / c.max() * mx * 0.45], color=cores[k], lw=6, solid_capstyle='butt')
    A.plot([], [], color=cores[k], lw=6, label=f'notas do cover {rot} (para baixo = quantas)')
A.set_ylim(-A.get_ylim()[1] * 0.5, A.get_ylim()[1]); A.axhline(0, color='k', lw=0.8); A.set_yticks([])
A.set_xticks(range(40, 81, 2)); A.set_xticklabels([nota(m) for m in range(40, 81, 2)], fontsize=10)
A.legend(fontsize=11, loc='upper left'); A.set_title('1. Altura: a fala dele (azul) × as notas do cover (embaixo)', fontsize=15, loc='left')

B = fig.add_subplot(gs[0, 2])
for t, c, txt in contornos: B.plot(t - t[np.nanargmin(np.where(np.isnan(c), np.inf, 0))], c, lw=1.6, label=txt[:38] + '…')
B.set_ylim(45, 80); B.set_yticks(range(48, 79, 3)); B.set_yticklabels([nota(m) for m in range(48, 79, 3)]); B.set_xlabel('segundos'); B.grid(alpha=0.3)
B.legend(fontsize=8.5, loc='upper right'); B.set_title(f'2. O tom sobe e desce muito (mediana {np.median(faixas):.0f} st por frase)', fontsize=15, loc='left')

C = fig.add_subplot(gs[1, 0])
C.hist2d(F12[:, 1], F12[:, 0], bins=[np.arange(600, 3400, 80), np.arange(200, 1400, 40)], cmap='Blues')
ref = {'homem': ([2290, 1090, 870], [270, 730, 300], '#555'), 'mulher': ([2790, 1220, 950], [310, 850, 370], '#c0392b'), 'criança': ([3200, 1370, 1170], [370, 1030, 430], '#e67e22')}
for k, (f2, f1, cor) in ref.items(): C.plot(f2 + [f2[0]], f1 + [f1[0]], 'o-', color=cor, lw=2, label=f'{k} (i, a, u)')
C.plot(np.median(F12[:, 1]), np.median(F12[:, 0]), '*', ms=22, color='#2f6fc4', mec='k', label=f'{titulo} (mediana)')
C.invert_xaxis(); C.invert_yaxis(); C.set_xlabel('F2 (Hz)'); C.set_ylabel('F1 (Hz)'); C.legend(fontsize=10)
C.set_title('3. Timbre: as vogais dele ficam entre mulher e criança', fontsize=15, loc='left')
C.text(0.02, 0.03, 'triângulos: médias clássicas de Peterson & Barney (1952)', transform=C.transAxes, fontsize=9, color='#555')

D = fig.add_subplot(gs[1, 1:]); D.axis('off'); y = 0.95
D.text(0, y, 'O que isso muda no cover', fontsize=16, weight='bold', va='top'); y -= 0.13
linhas = [f'• A fala dele mora em {nota(P[25])}–{nota(P[75])}; abaixo de {nota(P[5])} ele quase nunca vai. Nota mais grave que isso sai com voz de homem adulto: fica "grossa".',
          '• Por isso, no cover, toda nota abaixo de G3 sobe uma oitava (PISO=55): o C#3/D3 do Pico vira C#4/D4, que é onde ele fala.',
          f'• As notas agudas (C#5/D5) ficam: são os gritos dele ({nota(P[99])} é o topo do que ele grita).',
          '• O timbre fica o dele (as vogais não mudam de formante), e as palavras com buraco no meio ("o..kay", "yel..low",',
          '   "Lolli..pop") ou com pedaço de outra palavra na frente (o "be" antigo) saíram: no cover elas viravam gaguejo/falha.']
for l in linhas: D.text(0, y, l, fontsize=12.5, va='top'); y -= 0.12
out = os.path.join(AQ, 'conceito', 'pranchas', f'{nome}_perfil_voz.png'); plt.savefig(out, dpi=80, facecolor=fig.get_facecolor()); print('ok', out)
