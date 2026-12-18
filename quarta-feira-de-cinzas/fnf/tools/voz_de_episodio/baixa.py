# 1) baixa episódios do BFB do archive.org (item the-BFB-series) e tira o áudio: <pasta>/bfbNN.mp4 + .flac
#    python3 tools/voz_de_episodio/baixa.py <pasta> 21 22 23 ...     (o YouTube pede login: não dá pra baixar de lá)
import json, sys, subprocess, urllib.parse, urllib.request, os
D = sys.argv[1]; quer = set(int(e) for e in sys.argv[2:])
d = json.load(urllib.request.urlopen('https://archive.org/metadata/the-BFB-series', timeout=60))
for f in d['files']:
    n = f['name']
    if not n.endswith('.mp4') or n.endswith('.ia.mp4'): continue
    try: e = int(n.split()[1])
    except ValueError: continue
    if e not in quer: continue
    mp4 = os.path.join(D, f'bfb{e}.mp4')
    subprocess.run(['curl', '-s', '-L', '-m', '900', '-o', mp4, 'https://archive.org/download/the-BFB-series/' + urllib.parse.quote(n)], check=True)
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', mp4, '-vn', '-ac', '2', '-ar', '44100', mp4[:-4] + '.flac'], check=True)
    print(f'bfb{e} ok', os.path.getsize(mp4) // 2**20, 'MB', flush=True)
