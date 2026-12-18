# 6) python3 -I tools/voz_de_episodio/candidatas.py <pasta>/sep
#    palavras candidatas do Four (modo fala): curtas, ditas com confiança, vogal clara, de frase em que ele está na tela
import sys, os, json, re, numpy as np, soundfile as sf, pyworld as pw
S = sys.argv[1]; idx = json.load(open(os.path.join(S, 'indice.json')))
bom_ini = set('bdgmnlvwyjaeiouhkpt'); rui = ('s', 'sh', 'ch', 'th', 'f', 'z', 'x')
C = []
for o in idx:
    y, sr = sf.read(os.path.join(S, o['arq']))
    for (a, b, w, p) in o['w']:
        pal = re.sub(r"[^a-zA-Z']", '', w)
        if len(pal) < 2 or p < 0.85 or not (0.2 <= b - a <= 0.8): continue
        z = y[max(0, int((a - o['de']) * sr)):int((b - o['de']) * sr)]
        if len(z) < 0.15 * sr: continue
        f0, _ = pw.harvest(np.ascontiguousarray(z), sr, f0_floor=80, f0_ceil=900, frame_period=5); v = f0 > 0
        if v.mean() < 0.45: continue
        C.append(dict(pal=pal.lower(), ep=o['ep'], arq=o['arq'], a=round(a, 3), b=round(b, 3), p=p, voz=round(float(v.mean()), 2), tela=o['tela'],
                      tom=round(float(np.median(69 + 12 * np.log2(f0[v] / 440))), 1), musica=o['musica_db'], comeco_ruim=pal.lower().startswith(rui)))
json.dump(C, open(os.path.join(S, 'candidatas.json'), 'w'), indent=0)
from collections import Counter
cnt = Counter(c['pal'] for c in C)
print(len(C), 'candidatas,', len(cnt), 'palavras diferentes')
for pal, n in cnt.most_common(80):
    m = [c for c in C if c['pal'] == pal]; best = max(m, key=lambda c: (c['voz'], c['p']))
    print(f"{pal:12s} x{n:2d}  melhor: {best['ep']} {best['a']:.2f}-{best['b']:.2f} voz {best['voz']:.2f} tom {best['tom']:.1f} tela {best['tela']:.2f}{'  (começa com chiado)' if best['comeco_ruim'] else ''}")
