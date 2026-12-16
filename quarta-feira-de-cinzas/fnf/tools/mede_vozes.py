# mede afinação e estabilidade das vozes renderizadas, nota por nota (compara com a nota do chart)
import json, numpy as np, soundfile as sf, pyworld as pw, sys
M = json.load(open('build/musica/notas.json')); sr = 44100; out = {}
for nome, q in [('Voices-Player', 'B'), ('Voices-Opponent', 'T')]:
    x, _ = sf.read(f'build/musica/{nome}.wav'); x = x.mean(1).astype(np.float64)
    f0, t = pw.harvest(x, sr, f0_floor=70, f0_ceil=1200, frame_period=5)
    err = []; osc = []; unv = []
    for n in M['notas']:
        if n['quem'] != q: continue
        a = int(n['t'] / 5) + 4; b = int((n['t'] + n['dur'] * 0.8) / 5); seg = f0[a:b]
        if len(seg) < 3: continue
        unv.append(np.mean(seg <= 0)); v = seg[seg > 0]
        if len(v) < 2: continue
        c = 1200 * np.log2(v / 440) + 6900 - n['midi'] * 100; err.append(np.median(c)); osc.append(np.std(c))
    err = np.abs(err); osc = np.array(osc)
    out[nome] = dict(notas=len(err), erro_mediano=float(np.median(err)), erro_p95=float(np.percentile(err, 95)), osc_mediana=float(np.median(osc)), osc_p95=float(np.percentile(osc, 95)), sem_voz=float(np.mean(unv)), notas_ruins=int(np.sum((err > 30) | (osc > 30))))
    print(f"{nome:16s} notas {len(err)}  erro mediano {np.median(err):4.1f}c (95%: {np.percentile(err,95):5.1f})  oscilação mediana {np.median(osc):4.1f}c (95%: {np.percentile(osc,95):5.1f})  notas ruins {out[nome]['notas_ruins']}")
json.dump(out, open('build/musica/medicao_vozes.json', 'w'), indent=1)
