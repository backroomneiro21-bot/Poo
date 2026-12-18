# 5) python3 -I tools/voz_de_episodio/separa.py <pasta>
#    separa a voz da música (demucs htdemucs) nas frases do Four -> sep/<ep>_<a>.wav (voz, mono 44,1 kHz) + sep/indice.json
import sys, os, json, subprocess, numpy as np, soundfile as sf, torch, functools
D = sys.argv[1]; S = os.path.join(D, 'sep'); os.makedirs(S, exist_ok=True)
_l = torch.load; torch.load = functools.partial(_l, weights_only=False)   # pesos oficiais do demucs (formato antigo)
from demucs.pretrained import get_model; from demucs.apply import apply_model
M = get_model('htdemucs'); M.eval(); torch.load = _l
torch.set_num_threads(4)
d = json.load(open(os.path.join(D, 'ident.json')))
# 0.89 deixou passar 1 fala de outro personagem ("Flower"): confira a palavra escolhida no quadro do vídeo
F = sorted([o for o in d if o['sim2'] >= 0.89 and o['sim'] >= 0.80], key=lambda o: (o['ep'], o['a']))
idx = []
for o in F:
    a, b = max(0, o['a'] - 0.6), o['b'] + 0.6; nome = f"{o['ep']}_{o['a']:.2f}.wav"
    x = np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-ss', str(a), '-to', str(b), '-i', os.path.join(D, o['ep'] + '.flac'), '-ac', '2', '-ar', '44100', '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).T.copy()
    t = torch.from_numpy(x); ref = t.mean(0); t = (t - ref.mean()) / (ref.std() + 1e-8)
    with torch.no_grad(): out = apply_model(M, t[None], shifts=1, split=True, overlap=0.25, progress=False)[0]
    voz = (out[M.sources.index('vocals')] * (ref.std() + 1e-8) + ref.mean()).mean(0).numpy()
    resto = x.mean(0) - voz
    sf.write(os.path.join(S, nome), voz, 44100)
    db = 10 * np.log10(np.mean(resto ** 2) / (np.mean(voz ** 2) + 1e-12) + 1e-12)
    idx.append(dict(arq=nome, ep=o['ep'], de=a, ate=b, a=o['a'], b=o['b'], t=o['t'], sim2=o['sim2'], tela=o['tela'], musica_db=round(float(db), 1), w=o['w']))
    print(f"{nome:22s} música tirada: {db:6.1f} dB em relação à voz  | {o['t'][:60]}", flush=True)
json.dump(idx, open(os.path.join(S, 'indice.json'), 'w'), indent=0)
print('ok', len(idx))
