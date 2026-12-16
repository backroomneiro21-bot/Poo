# vídeo das animações dos oponentes novos (grade 3x2, 24 fps) a partir das sprite sheets. uso: video_exp.py saida.mp4
import re, sys, subprocess, os
from PIL import Image, ImageDraw, ImageFont
CH = [('kaique-qfc', 'Kaíque', 'gg'), ('baltazar-qfc', 'Sgt. Baltazar', 'relatorio'), ('mari-qfc', 'Mari', 'buzinaco'),
      ('zefa-qfc', 'Vó Zefa', 'pa'), ('helena-qfc', 'Dra. Helena', 'gota'), ('valdo-qfc', 'Coach Valdo', 'spray')]
def carrega(nome):
    im = Image.open(f'build/sprites/{nome}.png').convert('RGBA'); x = open(f'build/sprites/{nome}.xml').read(); A = {}
    for n, i, *v in re.findall(r'name="([^"]+?)(\d{4})" x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" frameX="(-?\d+)" frameY="(-?\d+)" frameWidth="(\d+)" frameHeight="(\d+)"', x):
        A.setdefault(n.split(' ', 1)[1], []).append(list(map(int, v)))
    return im, A
def quadro(im, f):
    ax, ay, w, h, fx, fy, fw, fh = f; q = Image.new('RGBA', (fw, fh)); q.alpha_composite(im.crop((ax, ay, ax + w, ay + h)), (-fx, -fy)); return q
SEQ = lambda esp: ['idle', 'idle', 'singLEFT', 'singLEFT', 'singDOWN', 'singDOWN', 'singUP', 'singUP', 'singRIGHT', 'singRIGHT', esp, 'idle']
trilhas = []
for nome, rot, esp in CH:
    im, A = carrega(nome); seq = []
    for a in SEQ(esp): seq += [(a, f) for f in A[a]] + ([(a, A[a][-1])] * 6 if a.startswith('sing') else [])
    trilhas.append((rot, im, seq))
N = max(len(s) for _, _, s in trilhas); W, H = 1920, 1080; tmp = '/tmp/claude-0/s/428821560812/scratchpad/videxp'; os.makedirs(tmp, exist_ok=True)
for f in os.listdir(tmp): os.remove(os.path.join(tmp, f))
F1, F2 = ImageFont.truetype('../engine3d/LilitaOne.ttf', 34), ImageFont.truetype('../engine3d/LilitaOne.ttf', 26)
CW, CH_ = 640, 540; cache = {}
for i in range(N):
    S = Image.new('RGB', (W, H), (255, 227, 163)); d = ImageDraw.Draw(S)
    for c, (rot, im, seq) in enumerate(trilhas):
        a, f = seq[i % len(seq)]; key = (c, tuple(f))
        if key not in cache: q = quadro(im, f); k = 500 / q.height; cache[key] = q.resize((int(q.width * k), int(q.height * k)), Image.LANCZOS)
        q = cache[key]; x0, y0 = (c % 3) * CW, (c // 3) * CH_
        d.rectangle([x0 + 6, y0 + 6, x0 + CW - 6, y0 + CH_ - 6], fill=(255, 246, 224), outline=(42, 18, 64), width=4)
        d.line([x0 + 20, y0 + 516, x0 + CW - 20, y0 + 516], fill=(220, 120, 120), width=2)
        S.paste(q, (x0 + (CW - q.width) // 2, y0 + 536 - q.height), q)
        d.text((x0 + 22, y0 + 14), rot, font=F1, fill=(42, 18, 64)); d.text((x0 + 22, y0 + 54), a.replace('sing', ''), font=F2, fill=(160, 40, 60))
    S.save(f'{tmp}/{i:05d}.png')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '24', '-i', f'{tmp}/%05d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', sys.argv[1]], check=True); print('ok', sys.argv[1], N)
