# 2) python3 -I tools/voz_de_episodio/tela.py <pasta>/bfb*.mp4
#    fração da tela com o azul do Four (49,123,205), 2 quadros por segundo -> <ep>_tela.npy
import sys, subprocess, numpy as np, os
for mp4 in sys.argv[1:]:
    out = mp4[:-4] + '_tela.npy'
    if os.path.exists(out): continue
    r = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', mp4, '-vf', 'fps=2,scale=160:90', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    q = np.frombuffer(r, np.uint8).reshape(-1, 90 * 160, 3).astype(np.int16)
    d = np.abs(q - np.array([49, 123, 205])).sum(2)
    f = (d < 45).mean(1); np.save(out, f)
    print(os.path.basename(mp4), len(f) / 2, 's,', f'{(f > 0.08).mean() * 100:.0f}% do tempo com o Four grande na tela', flush=True)
