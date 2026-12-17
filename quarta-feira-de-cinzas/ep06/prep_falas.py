# corta silêncio das falas do Ep. 6, mede duração e gera envelope de boca (30 fps) -> dados.mjs
# aceita ep03/vozes/<id>.mp3 (ElevenLabs, definitivas) ou <id>.wav (temporárias offline); o .mp3 tem prioridade
import json, os, re, subprocess, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); SR = 48000; os.makedirs(os.path.join(D, 'vozes_trim'), exist_ok=True)
F = json.load(open(os.path.join(D, 'falas.json')))
dur, env, txt, quem = {}, {}, {}, {}
for lid, vid, spk, t, _ in F:
    src = os.path.join(D, 'vozes', lid + '.mp3')
    if not os.path.exists(src): src = os.path.join(D, 'vozes', lid + '.wav')
    out = os.path.join(D, 'vozes_trim', lid + '.wav')
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    w = int(SR * 0.02); r = np.sqrt(np.convolve(a * a, np.ones(w) / w, 'same')); thr = max(0.008, r.max() * 0.04)
    on = np.where(r > thr)[0]; i0 = max(0, on[0] - int(SR * 0.04)); i1 = min(len(a), on[-1] + int(SR * 0.12)); a = a[i0:i1].copy()
    fade = int(SR * 0.01); a[:fade] *= np.linspace(0, 1, fade); a[-fade:] *= np.linspace(1, 0, fade)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', out], input=a.astype(np.float32).tobytes(), check=True)
    n = int(np.ceil(len(a) / SR * 30)); hop = SR // 30
    e = np.array([np.sqrt(np.mean(a[k * hop:(k + 1) * hop] ** 2)) if len(a[k * hop:(k + 1) * hop]) else 0 for k in range(n)])
    e = e / (np.percentile(e, 90) + 1e-6); e = np.clip(e, 0, 1)
    env[lid] = ''.join(str(int(round(v * 9))) for v in e); dur[lid] = round(len(a) / SR, 3)
    txt[lid] = re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', t)).strip(); quem[lid] = spk
open(os.path.join(D, 'dados.mjs'), 'w').write('// gerado por prep_falas.py\nexport const DUR = ' + json.dumps(dur) + ';\nexport const ENV = ' + json.dumps(env) + ';\nexport const TXT = ' + json.dumps(txt, ensure_ascii=False) + ';\nexport const QUEM = ' + json.dumps(quem, ensure_ascii=False) + ';\n')
print(round(sum(dur.values()), 1), 's de fala em', len(dur), 'falas')
