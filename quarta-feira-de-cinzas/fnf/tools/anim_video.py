# vídeo das animações das sprite sheets (lê PNG+XML Sparrow e toca a 24 fps). uso: anim_video.py saida.mp4 nome:anim1,anim2 ...
import re, sys, subprocess, os
from PIL import Image, ImageDraw, ImageFont
def carrega(nome):
    im = Image.open(f'build/sprites/{nome}.png').convert('RGBA'); x = open(f'build/sprites/{nome}.xml').read()
    A = {}
    for n, i, *v in re.findall(r'name="([^"]+?)(\d{4})" x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" frameX="(-?\d+)" frameY="(-?\d+)" frameWidth="(\d+)" frameHeight="(\d+)"', x):
        A.setdefault(n.split(' ', 1)[1], []).append(list(map(int, v)))
    return im, A
def quadro(im, f):
    ax, ay, w, h, fx, fy, fw, fh = f; q = Image.new('RGBA', (fw, fh)); q.alpha_composite(im.crop((ax, ay, ax + w, ay + h)), (-fx, -fy)); return q
out = sys.argv[1]; trilhas = []
for arg in sys.argv[2:]:
    nome, an = arg.split(':'); im, A = carrega(nome); seq = []
    for a in an.split(','):
        rep = 1
        if '*' in a: a, rep = a.split('*'); rep = int(rep)
        for _ in range(rep): seq += [(a, f) for f in A[a]]
    trilhas.append((nome, im, seq))
N = max(len(s) for _, _, s in trilhas); W, H = 1920, 1080; tmp = '/tmp/claude-0/s/428821560812/scratchpad/vid'; os.makedirs(tmp, exist_ok=True)
for f in os.listdir(tmp): os.remove(os.path.join(tmp, f))
fonte = ImageFont.truetype('../engine3d/LilitaOne.ttf', 40)
for i in range(N):
    S = Image.new('RGB', (W, H), (255, 227, 163)); d = ImageDraw.Draw(S); col = W // len(trilhas)
    for c, (nome, im, seq) in enumerate(trilhas):
        a, f = seq[i % len(seq)]; q = quadro(im, f); k = min((col - 20) / q.width, 900 / q.height); q = q.resize((int(q.width * k), int(q.height * k)))
        S.paste(q, (c * col + (col - q.width) // 2, H - 60 - q.height), q); d.text((c * col + 20, 20), f'{nome}: {a}', font=fonte, fill=(43, 31, 28))
    S.save(f'{tmp}/{i:05d}.png')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '24', '-i', f'{tmp}/%05d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', out], check=True); print('ok', out, N)
