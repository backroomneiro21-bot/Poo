# recorta as falas e as vogais do Trevor do vídeo de vozes (TikTok "Trevor voices", só voz, sem música)
#   python3 tools/recorta_trevor.py <video.mp4>
# -> chromatic/fontes/trevor_falaNN.wav, chromatic/fontes/vogais/trevor_<v>.wav, chromatic/fontes/trevor_origem.json
# Tempos achados com faster-whisper (trecho por trecho) + espectrograma; vogais escolhidas por formantes (LPC) e espectrograma.
import os, sys, json, subprocess, numpy as np, soundfile as sf
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); F = os.path.join(AQ, 'chromatic', 'fontes')
SR = 44100
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                                 capture_output=True, check=True).stdout, dtype=np.float32).reshape(-1, 2).mean(1).astype(np.float64)
FALAS = [('Trevor', 17.00, 17.74), ('Me', 53.90, 54.48), ('Oh', 68.45, 68.95), ('No', 79.70, 80.43), ('Hello', 33.72, 34.22),
         ('Kid', 64.56, 65.24), ('Mikey', 78.88, 79.72), ('Name', 16.08, 16.58), ('Franklin', 69.20, 70.28)]
VOGAIS = {'a': ('AAAAHHH (grito do começo)', 10.45, 11.85), 'e': ('nAme', 16.17, 16.42), 'i': ('mE', 54.02, 54.36),
          'o': ('Oh', 68.50, 68.88), 'u': ('put yOU off', 38.47, 38.62)}
def corta(a, b, fi=0.004, fo=0.012):
    y = x[int(a * SR):int(b * SR)].copy(); n1, n2 = int(fi * SR), int(fo * SR)
    y[:n1] *= np.linspace(0, 1, n1); y[-n2:] *= np.linspace(1, 0, n2); return y
orig = {}
os.makedirs(os.path.join(F, 'vogais'), exist_ok=True)
for i, (p, a, b) in enumerate(FALAS, 1):
    y = corta(a, b); assert np.abs(y).max() < 0.99, p   # nada de trecho estourado
    sf.write(os.path.join(F, f'trevor_fala{i:02d}.wav'), y, SR); orig[f'fala{i:02d}'] = {'palavra': p, 'de': a, 'ate': b}
for v, (p, a, b) in VOGAIS.items():
    sf.write(os.path.join(F, 'vogais', f'trevor_{v}.wav'), corta(a, b, 0.004, 0.008), SR); orig[v] = {'de_onde': p, 'de': a, 'ate': b}
orig['arquivo'] = os.path.basename(sys.argv[1]) + ' (vídeo de vozes do Trevor enviado pelo usuário)'
json.dump(orig, open(os.path.join(F, 'trevor_origem.json'), 'w'), indent=1, ensure_ascii=False)
print('ok', len(FALAS), 'falas,', len(VOGAIS), 'vogais')
