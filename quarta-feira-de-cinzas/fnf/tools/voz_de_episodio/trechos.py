# 3) python3 -I tools/voz_de_episodio/trechos.py <pasta>
#    trechos com o Four na tela (±3 s, juntando o que fica perto) -> transcreve só eles (whisper small, inglês, tempo por palavra)
import sys, json, glob, os, subprocess, numpy as np
from faster_whisper import WhisperModel
D = sys.argv[1]; W = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4)
for tf in sorted(glob.glob(f'{D}/bfb*_tela.npy'), key=lambda f: int(os.path.basename(f)[3:-9])):
    ep = os.path.basename(tf)[:-9]; out = f'{D}/{ep}.json'
    if os.path.exists(out): continue
    f = np.load(tf); on = np.where(f > 0.05)[0] / 2.0; R = []
    for t in on:
        if R and t - 3 <= R[-1][1]: R[-1][1] = t + 3
        else: R.append([max(0, t - 3), t + 3])
    x = np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', f'{D}/{ep}.flac', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    seg_all = []
    for a, b in R:
        seg, _ = W.transcribe(x[int(a * 16000):int(b * 16000)], language='en', beam_size=5, word_timestamps=True, vad_filter=True, condition_on_previous_text=False)
        for s in seg:
            seg_all.append(dict(a=a + s.start, b=a + s.end, t=s.text.strip(), w=[(a + w.start, a + w.end, w.word.strip(), round(w.probability, 2)) for w in s.words]))
    json.dump(seg_all, open(out, 'w'), indent=0)
    print(ep, len(R), 'trechos com o Four,', round(sum(b - a for a, b in R)), 's de áudio,', len(seg_all), 'frases', flush=True)
