# Vozes TEMPORÁRIAS do Ep. 3 (offline, Kokoro pt-BR + mistura de timbres + rubberband).
# As definitivas saem do ElevenLabs com falas.json (vozes dos Eps. 1–2 + Mari, Tião, Valdo) quando houver crédito; basta salvar em ep03/vozes/<id>.mp3 e rodar prep_falas.py
# uso: python3 ep03/vozes_temp.py [modelo_dir]   -> ep03/vozes/<id>.wav
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
AQUI = os.path.dirname(os.path.abspath(__file__)); MOD = sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/s/278356626482/scratchpad/kokoro'
OUT = os.path.join(AQUI, 'vozes'); os.makedirs(OUT, exist_ok=True)
k = Kokoro(os.path.join(MOD, 'kokoro-v1.0.onnx'), os.path.join(MOD, 'voices-v1.0.bin'))
def mix(d): return sum(k.get_voice_style(v) * w for v, w in d.items())
# timbre (mistura), velocidade, tom (semitons), formante ('preserved' mantém o timbre; 'shifted' rejuvenesce), filtros extras
REC = {
  'TONINHO':       ({'pm_alex': 0.75, 'am_puck': 0.25}, 1.06, 1.5, 'preserved', ''),
  'KAÍQUE':        ({'pm_alex': 0.55, 'pf_dora': 0.45}, 1.1, 3.5, 'shifted', ''),
  'DRA. HELENA':   ({'pf_dora': 0.72, 'bf_emma': 0.28}, 0.94, -1.5, 'preserved', ''),
  'VÓ ZEFA':       ({'pf_dora': 0.75, 'bf_isabella': 0.25}, 0.9, -2.5, 'preserved', ',vibrato=f=5.5:d=0.06'),
  'SGT. BALTAZAR': ({'pm_santa': 0.7, 'am_onyx': 0.3}, 0.95, -2.0, 'preserved', ''),
  'MARI':          ({'pf_dora': 0.65, 'af_sarah': 0.35}, 1.0, 0.5, 'preserved', ''),
  'TIÃO':          ({'pm_santa': 0.62, 'am_fenrir': 0.38}, 0.92, -3.0, 'preserved', ',asoftclip=type=atan:param=1.6'),
  'COACH VALDO':   ({'pm_alex': 0.62, 'am_michael': 0.38}, 0.86, -1.0, 'preserved', ''),
  'NARRADOR':      ({'pm_santa': 0.8, 'bm_george': 0.2}, 0.9, -1.5, 'preserved', ''),
}
CORO = [({'pm_santa': 1.0}, 0.92, -3.0), ({'pm_alex': 0.8, 'am_onyx': 0.2}, 0.9, -2.0), ({'pm_santa': 0.6, 'am_fenrir': 0.4}, 0.95, -4.0), ({'pm_alex': 0.7, 'am_eric': 0.3}, 0.88, -1.0)]
def tts(txt, sty, sp, semi, form, extra=''):
    a, sr = k.create(txt, voice=sty, speed=sp, lang='pt-br')
    f = f'aresample=48000,rubberband=pitch={2 ** (semi / 12):.5f}:formant={form}{extra},highpass=f=70'
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', f, '-f', 'f32le', '-ac', '1', '-ar', '48000', '-'], input=a.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32)
# emoção a partir das marcações: (tom extra, velocidade ×, filtro extra)
EMO = [(('shouting', 'screaming'), 2.0, 1.07, ',asoftclip=type=tanh:param=1.3,volume=1.2'), (('excited', 'panicked', 'fierce', 'urgent'), 1.2, 1.05, ''),
       (('crying', 'trembling', 'holding back tears', 'emotional'), 0.3, 0.92, ',vibrato=f=6.2:d=0.14,tremolo=f=5:d=0.25'), (('weak', 'fading', 'breathless'), -0.8, 0.9, ',tremolo=f=3:d=0.3'),
       (('whispers',), -0.4, 0.93, ',highpass=f=260,volume=0.7'), (('sad', 'quiet', 'grim', 'tired'), -0.6, 0.94, ''), (('sinister', 'smooth', 'slow'), -0.6, 0.92, ''), (('laughs', 'cheerful', 'playful', 'proud'), 0.8, 1.02, '')]
def emo(tag):
    se, sp, ex = 0.0, 1.0, ''
    for keys, a, b, c in EMO:
        if any('[' + kk in tag for kk in keys): se += a; sp *= b; ex += c
    return se, sp, ex
for lid, vid, quem, tag, txt in json.load(open(os.path.join(AQUI, 'falas.json'))):
    dse, dsp, dex = emo(tag)
    if quem == 'CAMINHONEIROS':
        parts = [tts(txt, mix(b), sp, se, 'preserved') for b, sp, se in CORO]; n = max(len(p) for p in parts) + 4800; a = np.zeros(n, np.float32)
        for i, p in enumerate(parts): o = i * 900; a[o:o + len(p)] += p * 0.45
    else:
        b, sp, se, fo, ex = REC[quem]; a = tts(txt, mix(b), min(1.3, sp * dsp), se + dse, fo, ex + dex)
    a = a / (np.abs(a).max() + 1e-6) * 0.89; sf.write(os.path.join(OUT, lid + '.wav'), a, 48000); print(lid, quem, round(len(a) / 48000, 2))
