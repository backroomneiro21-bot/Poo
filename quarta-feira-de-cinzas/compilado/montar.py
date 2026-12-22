# Compilado dos Eps. 1–7: abertura + episódios inteiros, passagem suave, volume igualado e capítulos.
# uso: python3 compilado/montar.py 1|2  (passada 1 e depois 2)
import subprocess, sys, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
TIT = ['Ep. 1 · Bloco dos Mortos', 'Ep. 2 · Entrega Expressa', 'Ep. 3 · A Rainha da Dutra', 'Ep. 4 · Zona Segura VIP', 'Ep. 5 · Frigideira de Ferro', 'Ep. 6 · Aparecida', 'Ep. 7 · Garoa']
GANHO = [1.7, 0.5, 0, 0, 0, 0, 0]; VK, AK = 1250, 128
def dur(p): return float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout)
F = []
for e in range(1, 8):
    m, d = f'ep0{e}/quarta_feira_de_cinzas_ep0{e}_master.mp4', f'ep0{e}/quarta_feira_de_cinzas_ep0{e}.mp4'; F.append(m if os.path.exists(m) else d)
D = [dur(p) for p in F]; AB = 5.0
ent = ['-framerate', '30', '-i', 'compilado/quadros/a%03d.jpg', '-t', '5', '-i', 'ep02/mix/musica_marchinha.wav']
for p in F: ent += ['-i', p]
g = [f'[0:v]scale=1280:720,setsar=1,fps=30,format=yuv420p,fade=in:st=0:d=0.4,fade=out:st={AB-0.6}:d=0.6[v0]', f'[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=-1dB,afade=in:st=0:d=0.1,afade=out:st={AB-1.0}:d=1.0[a0]']
for i, d in enumerate(D):
    lim = ',hqdn3d=1.2:1.2:3:3' if i >= 2 else ''
    g.append(f'[{i+2}:v]scale=1280:720:flags=lanczos,setsar=1,fps=30{lim},format=yuv420p,fade=in:st=0:d=0.4,fade=out:st={d-0.7:.3f}:d=0.7[v{i+1}]')
    g.append(f'[{i+2}:a]aresample=48000,aformat=channel_layouts=stereo,volume={GANHO[i]}dB,afade=out:st={d-0.9:.3f}:d=0.9,apad=whole_dur={d:.4f},atrim=0:{d:.4f}[a{i+1}]')
g.append(''.join(f'[v{i}][a{i}]' for i in range(8)) + 'concat=n=8:v=1:a=1[v][a]')
t = AB; cap = [';FFMETADATA1', 'title=Quarta-Feira de Cinzas · Maratona Eps. 1 a 7', f'[CHAPTER]\nTIMEBASE=1/1000\nSTART=0\nEND={int(AB*1000)}\ntitle=Abertura']
marcas = []
for n, d in zip(TIT, D): cap.append(f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={int(t*1000)}\nEND={int((t+d)*1000)}\ntitle={n}'); marcas.append((t, n)); t += d
open('compilado/capitulos.txt', 'w').write('\n'.join(cap) + '\n')
open('compilado/minutos.txt', 'w').write('0:00 Abertura\n' + '\n'.join(f'{int(x)//60}:{int(x)%60:02d} {n}' for x, n in marcas) + '\n')
print('duração', round(t, 2), 's ·', round((VK + AK + 6) * 1000 * t / 8 / 1048576, 1), 'MiB previstos', flush=True)
v = ['-c:v', 'libx264', '-preset', 'medium', '-profile:v', 'high', '-b:v', f'{VK}k', '-maxrate', '5000k', '-bufsize', '10000k', '-pix_fmt', 'yuv420p', '-g', '150', '-passlogfile', 'compilado/p.log']
P = sys.argv[1] if len(sys.argv) > 1 else '0'
if P == '1': subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-progress', 'compilado/p1.log', *ent, '-filter_complex', ';'.join(x for x in g if not x.startswith('[1:a]') and ':a]' not in x and 'concat' not in x) + ';' + ''.join(f'[v{i}]' for i in range(8)) + 'concat=n=8:v=1:a=0[v]', '-map', '[v]', *v, '-pass', '1', '-an', '-f', 'mp4', '/dev/null'], check=True)
if P == '2': subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-progress', 'compilado/p2.log', *ent, '-i', 'compilado/capitulos.txt', '-filter_complex', ';'.join(g), '-map', '[v]', '-map', '[a]', '-map_metadata', '9', '-map_chapters', '9', *v, '-pass', '2', '-c:a', 'aac', '-b:a', f'{AK}k', '-ar', '48000', '-movflags', '+faststart', 'compilado/quarta_feira_de_cinzas_maratona_ep1_a_7.mp4'], check=True)
print('passada', P, 'ok', flush=True)
