# folha de contato de uma sprite sheet Sparrow: quadros escolhidos de cada animação, já no lugar certo (usa frameX/frameY)
import re, sys
from PIL import Image, ImageDraw
nome, out = sys.argv[1], sys.argv[2]; passo = int(sys.argv[3]) if len(sys.argv) > 3 else 3
im = Image.open(f'build/sprites/{nome}.png').convert('RGBA'); x = open(f'build/sprites/{nome}.xml').read()
fr = re.findall(r'name="([^"]+?)(\d{4})" x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" frameX="(-?\d+)" frameY="(-?\d+)" frameWidth="(\d+)" frameHeight="(\d+)"', x)
anims = {}
for n, i, *v in fr: anims.setdefault(n, []).append(list(map(int, v)))
W, H = fr[0][8], fr[0][9]; W, H = int(W), int(H); k = 0.32
cols = max(len(v[::passo]) for v in anims.values()); rows = len(anims)
S = Image.new('RGB', (int(cols * W * k) + 160, int(rows * H * k)), (247, 243, 234)); d = ImageDraw.Draw(S)
for r, (n, fs) in enumerate(anims.items()):
    d.text((4, int(r * H * k) + 4), n.split(' ', 1)[1] + f' ({len(fs)})', fill=(0, 0, 0))
    for c, (ax, ay, w, h, fx, fy, fw, fh) in enumerate(fs[::passo]):
        q = Image.new('RGBA', (W, H)); q.alpha_composite(im.crop((ax, ay, ax + w, ay + h)), (-fx, -fy))
        q = q.resize((int(W * k), int(H * k))); S.paste(q, (160 + int(c * W * k), int(r * H * k)), q)
        d.rectangle([160 + int(c * W * k), int(r * H * k), 160 + int((c + 1) * W * k) - 1, int((r + 1) * H * k) - 1], outline=(200, 190, 180))
S.save(out); print(S.size)
