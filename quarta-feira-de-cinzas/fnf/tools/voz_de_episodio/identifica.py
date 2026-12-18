# 4) python3 -I tools/voz_de_episodio/identifica.py <pasta> <pasta_ref>   (pasta_ref = BFB 2 baixado com baixa.py: bfb2.flac)
#    quem é o Four nos episódios 21+: impressão de voz + Four na tela + tom + "limpeza" (sem música por trás)
import sys, json, glob, os, subprocess, numpy as np, pyworld as pw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from enc import ENC
from resemblyzer import preprocess_wav
D, D2 = sys.argv[1], sys.argv[2]   # D = episódios 21+, D2 = BFB 2 (falas do Four conferidas no vídeo = 1ª referência)
def le(f, sr=16000):
    return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
emb = lambda x: ENC.embed_utterance(preprocess_wav(x.astype(np.float32), 16000)) if len(x) > 8000 else None
x2 = le(f'{D2}/bfb2.flac')
# trechos do BFB 2 em que só o Four fala (conferidos no vídeo)
REF2 = [(48.72, 52.76), (55.64, 59.36), (80.93, 83.41), (84.35, 87.53), (87.81, 90.53), (92.05, 93.81), (95.09, 98.39), (143.0, 146.86), (148.5, 151.22), (151.5, 152.86)]
C = np.mean([emb(x2[int(a * 16000):int(b * 16000)]) for a, b in REF2], 0); C /= np.linalg.norm(C)
out = []
for jf in sorted(glob.glob(f'{D}/bfb*.json'), key=lambda f: int(os.path.basename(f)[3:-5])):
    ep = os.path.basename(jf)[:-5]; x = le(f'{D}/{ep}.flac'); tela = np.load(f'{D}/{ep}_tela.npy')
    for s in json.load(open(jf)):
        y = x[int(s['a'] * 16000):int(s['b'] * 16000)]; e = emb(y)
        if e is None: continue
        tl = tela[int(s['a'] * 2):int(s['b'] * 2) + 1]
        h = 320; r = np.sqrt(np.convolve(y ** 2, np.ones(h) / h, 'valid')[::h]) + 1e-7; db = 20 * np.log10(r / np.percentile(r, 95))
        f0, _ = pw.harvest(np.ascontiguousarray(y), 16000, f0_floor=70, f0_ceil=800, frame_period=10); v = f0[f0 > 0]
        out.append(dict(ep=ep, a=s['a'], b=s['b'], t=s['t'], sim=round(float(e @ C), 3), e=e.tolist(), tela=round(float(np.median(tl)) if len(tl) else 0, 3),
                        piso=round(float(np.percentile(db, 10)), 1), f0=round(float(np.median(v)), 0) if len(v) else 0, w=s['w']))
json.dump(out, open(f'{D}/ident.json', 'w'))
# segunda passada: referência do próprio BFB 21+ (a voz mudou um pouco desde o BFB 2) (Four na tela, voz parecida e limpa)
boa = [o for o in out if o['tela'] > 0.08 and o['sim'] > 0.8 and o['b'] - o['a'] > 1.2]
C2 = np.mean([o['e'] for o in boa], 0); C2 /= np.linalg.norm(C2)
for o in out: o['sim2'] = round(float(np.array(o['e']) @ C2), 3)
json.dump(out, open(f'{D}/ident.json', 'w'))
print(len(out), 'frases;', len(boa), 'na referência nova')
for o in sorted(out, key=lambda o: -o['sim2'])[:int(sys.argv[3]) if len(sys.argv) > 3 else 60]:
    print(f"{o['sim2']:.3f} {o['sim']:.3f} tela {o['tela']:.2f} piso {o['piso']:6.1f} f0 {o['f0']:4.0f}  {o['ep']:5s} {o['a']:7.2f}-{o['b']:7.2f} {o['t'][:80]}")
