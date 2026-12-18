# 7) python3 -I tools/voz_de_episodio/busca_corte.py <pasta>/sep saida.json you,two,we
#    pra cada palavra reprovada no recorta_palavras.py: tenta as ocorrências dela (até 3) com o começo/fim do corte andando de 30 em 30 ms pra dentro,
# e fica com o 1º corte em que o whisper (medium, inglês) ouve SÓ a palavra -> tempos "exato" pro json do recorta_palavras.py
# (o corte passa pelo MESMO acabamento do recorta_palavras.py: sem isso o "you" aparado virava "Yeah")
import sys, os, json, unicodedata, itertools, numpy as np, soundfile as sf, pyworld as pw
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
S, FN = sys.argv[1], sys.argv[2]; PAL = sys.argv[3].split(',')
W = WhisperModel('medium', device='cpu', compute_type='int8', cpu_threads=4)
C = json.load(open(os.path.join(S, 'candidatas.json'))); idx = {o['arq']: o for o in json.load(open(os.path.join(S, 'indice.json')))}
sem = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if c.isalpha() and unicodedata.category(c) != 'Mn')
def ouve(y, sr):
    z = resample_poly(np.r_[np.zeros(int(0.3 * sr)), y, np.zeros(int(0.3 * sr))], 16000, sr).astype(np.float32)
    seg, _ = W.transcribe(z, language='en', beam_size=5, condition_on_previous_text=False, vad_filter=False)
    return ' '.join(s.text.strip() for s in seg).strip()
res = {}
for p in PAL:
    # só frase em que a voz é mesmo a dele (0,89 deixou passar fala de outro personagem): SIM_MIN, padrão 0,90
    oc = sorted([c for c in C if c['pal'] == p.lower() and idx[c['arq']]['sim2'] >= float(os.environ.get('SIM_MIN', 0.90))], key=lambda c: (-c['voz'], -idx[c['arq']]['tela'], -c['p']))[:3]; achou = None
    for c in oc:
        y, sr = sf.read(os.path.join(S, c['arq'])); de = idx[c['arq']]['de']; a0, b0 = c['a'] - de, c['b'] - de
        for da, db in sorted(itertools.product((0, 0.03, 0.06, 0.09, -0.03), (0, 0.03, 0.06, -0.03)), key=lambda t: abs(t[0]) + abs(t[1])):
            a, b = a0 + da, b0 - db
            if b - a < 0.15: continue
            z = y[int(a * sr):int(b * sr)].copy()
            h = int(0.005 * sr); e = np.array([np.sqrt(np.mean(z[i:i + h] ** 2)) + 1e-9 for i in range(0, max(1, len(z) - h), h)])   # mesmo acabamento do recorta_palavras
            on = np.where(e > e.max() * 10 ** (-38 / 20))[0]; fim = np.where(e > e.max() * 10 ** (-30 / 20))[0]
            s_ = max(0, on[0] * h - int(0.010 * sr)); t_ = min(len(z), (fim[-1] + 1) * h + int(0.040 * sr)); z = z[s_:t_].copy()
            if len(z) < 0.12 * sr: continue
            n1, n2 = int(0.004 * sr), int(0.012 * sr); z[:n1] *= np.linspace(0, 1, n1); z[-n2:] *= np.linspace(1, 0, n2)
            v_ = pw.harvest(np.ascontiguousarray(z), sr, f0_floor=70, f0_ceil=800, frame_period=5)[0]
            if (v_ > 0).mean() < 0.85: continue
            o = sem(ouve(z, sr)); q = sem(p); o = {'too': 'two', 'to': 'two'}.get(o, o) if q == 'two' else o
            if (q in o and len(o) <= len(q) + 1) or (o in q and len(o) >= len(q) - 1 and len(o) >= 2):
                achou = [f"fnf/fontes/four_bfb/{c['arq']}", round(a, 3), round(b, 3), p, 'exato']; print(f'{p:9s} ok   {c["ep"]} {c["arq"]} {a:.3f}-{b:.3f} ouviu "{o}"', flush=True); break
        if achou: break
    if not achou: print(f'{p:9s} --   nenhum corte deu certo', flush=True)
    res[p] = achou
json.dump(res, open(FN, 'w'), indent=0)
