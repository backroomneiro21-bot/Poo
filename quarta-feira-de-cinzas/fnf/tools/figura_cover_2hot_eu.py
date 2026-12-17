# conferência do cover 2Hot com a voz do usuário, nos dois modos (fala e vogais):
# afinação de cada nota contra o MIDI do Pico (−2 oitavas) e tempo da parte forte contra a voz original do Pico.
#   python3 tools/figura_cover_2hot_eu.py  -> conceito/pranchas/2hot_eu_conferencia.png
#   dueto: python3 tools/figura_cover_2hot_eu.py dueto amigo_vogais:'SEU AMIGO no Pico' eu_vogais_darnell:'VOCÊ no Darnell'
import sys, os, json, numpy as np, soundfile as sf, pyworld as pw, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from cover_2hot import le
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sr = 44100
nm = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
REF = {p: le(f'/opt/psych/PsychEngine/assets/songs/2hot/Voices-{p}.ogg').mean(1) for p in ('Player', 'Opponent')}
MODOS = [('eu', 'MODO FALA (palavras)', '#26c'), ('eu_vogais', 'MODO VOGAIS (a, e, i, o, u)', '#c62')]
SAIDA = '2hot_eu_conferencia.png'
if len(sys.argv) > 2:
    SAIDA = f'2hot_{sys.argv[1]}_conferencia.png'; MODOS = [(a.split(':')[0], a.split(':')[1], c) for a, c in zip(sys.argv[2:], ('#26c', '#c62'))]
parte = lambda tag: 'Opponent' if tag.endswith('_darnell') else 'Player'

def forte(z, t):  # onde a sílaba chega a 50% do volume máximo dela (janela de -60 a +150 ms da nota)
    a = int((t - 0.06) * sr); w = z[max(0, a):int((t + 0.15) * sr)]; e = np.sqrt(np.convolve(w ** 2, np.ones(88) / 88, 'same'))
    return (max(0, a) + np.argmax(e > 0.5 * e.max())) / sr - t

R = {}
for tag, _, _ in MODOS:
    J = json.load(open(os.path.join(AQ, f'build/cover_2hot_{tag}/notas_{tag}.json'))); N = J['notas']
    v = np.ascontiguousarray(sf.read(os.path.join(AQ, f'build/cover_2hot_{tag}/Voices-{parte(tag)}.wav'))[0][:, 0], dtype=np.float64); pico = REF[parte(tag)]
    f0, tt = pw.harvest(v, sr, f0_floor=55, f0_ceil=800, frame_period=5)   # harvest: o dio perde nota curtinha isolada
    f0d, _ = pw.dio(v, sr, f0_floor=55, f0_ceil=800, frame_period=5); f0d = pw.stonemask(v, f0d, tt, sr)   # 2º detector
    err, dt, dtp = [], [], []
    for n in N:
        a, b = n['t'] + 0.02, n['t'] + n['dur'] - 0.01
        cs = []
        for F in (f0, f0d):   # dois detectores: vale o que não se confundiu (salto de oitava, nota vizinha entrando)
            sel = (tt >= a) & (tt <= b) & (F > 0)
            if sel.sum() >= 3: c = 1200 * np.log2(np.median(F[sel]) / (440 * 2 ** ((n['alvo'] - 69) / 12))); cs.append(abs((c + 600) % 1200 - 600))
        if n['dur'] >= 0.07 and cs: err.append(min(cs))
        if n['dur'] >= 0.09: dt.append(forte(v, n['t']) * 1000); dtp.append(forte(pico, n['t']) * 1000)
    ts = np.array([n['t'] for n in N]); jn = max(np.arange(0, ts.max(), 0.5), key=lambda a: ((ts > a) & (ts < a + 5.7)).sum())
    R[tag] = dict(jan=(jn, jn + 5.7), N=N, v=v, f0=f0, tt=tt, err=np.array(err), dt=np.array(dt), dtp=np.array(dtp))
    print(tag, 'afinação mediana', np.median(err).round(1), 'p90', np.percentile(err, 90).round(1), '| parte forte: voz', np.median(dt).round(0), 'ms, Pico', np.median(dtp).round(0), 'ms, diferença mediana', np.median(np.array(dt) - np.array(dtp)).round(0))

jan = (15.6, 21.3)
fig, ax = plt.subplots(3, 2, figsize=(22, 13), gridspec_kw=dict(height_ratios=[1.2, 0.7, 0.8]), facecolor='#fff6e0')
TIT = {'dueto': '2Hot — dueto no modo vogais: notas exatas do Pico.mid e do Darnell.mid, na região de cada voz',
       'trevor_grave': '2Hot — Trevor no modo vogais: antes (fina, notas até D5) × agora (1 oitava abaixo, até D4, timbre encorpado)',
       'trevor': '2Hot — cover com o TREVOR: notas exatas do Pico.mid, 1 oitava abaixo (na região dele), nos dois modos',
       'valdo': '2Hot — cover com o COACH VALDO: notas exatas do Pico.mid · fala 1 oitava abaixo (região empolgada dele) · vogais 2 oitavas abaixo'}
fig.suptitle('2Hot — cover com a SUA voz: notas exatas do Pico.mid, 2 oitavas abaixo (na sua região), nos dois modos' if len(sys.argv) <= 2 else TIT.get(sys.argv[1], f'2Hot — cover {sys.argv[1]}'), fontsize=15)
for k, (tag, tit, cor) in enumerate(MODOS):
    r = R[tag]; A = ax[0, k]; a, b = r['jan'] if len(sys.argv) > 2 else jan
    for n in r['N']:
        if a < n['t'] < b: A.add_patch(plt.Rectangle((n['t'], n['alvo'] - 0.4), n['dur'], 0.8, color='#9cd'))
    s = (r['tt'] > a) & (r['tt'] < b); mm = np.where(r['f0'][s] > 0, 69 + 12 * np.log2(np.maximum(r['f0'][s], 1) / 440), np.nan)
    A.plot(r['tt'][s], mm, '.', color='k', ms=1.5); A.set_xlim(a, b); A.grid(alpha=.3)
    topo = max(66, max(n['alvo'] for n in r['N']) + 3); A.set_ylim(34, topo)   # mostra até a nota mais aguda do cover
    A.set_yticks(range(36, topo, 4)); A.set_yticklabels([nm[i % 12] + str(i // 12 - 1) for i in range(36, topo, 4)])
    A.set_title(f'{tit}: faixa azul = nota do MIDI, pontos = tom medido · afinação mediana {np.median(r["err"]):.1f} cents (p90 {np.percentile(r["err"], 90):.1f})', fontsize=11)
    A = ax[1, k]; A.hist(r['err'], bins=np.arange(0, 60, 2.5), color=cor); A.axvline(10, color='k', ls='--'); A.set_xlabel('erro de afinação por nota (cents)')
    A.set_title(f'{len(r["err"])} notas medidas · {100 * np.mean(r["err"] <= 10):.0f}% até 10 cents', fontsize=11); A.grid(alpha=.3)
    A = ax[2, k]; d = r['dt'] - r['dtp']
    A.hist(d, bins=np.arange(-60, 61, 5), color=cor); A.axvline(0, color='k'); A.set_xlabel('parte forte: voz nova − voz original (ms)  (negativo = adiantado)')
    A.set_title(f'tempo: diferença mediana {np.median(d):+.0f} ms · {100 * np.mean(np.abs(d) <= 20):.0f}% das notas a até 20 ms da voz original', fontsize=11); A.grid(alpha=.3)
plt.tight_layout(); plt.savefig(os.path.join(AQ, 'conceito/pranchas/' + SAIDA), dpi=65); print('ok')
