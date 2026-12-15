# Gera as texturas e placas do cenário (PIL). Uso: python3 texturas.py <saida>
import sys, os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
F = os.path.join(os.path.dirname(__file__), '..', 'LilitaOne.ttf')
INK = (34, 24, 22)
def font(s): return ImageFont.truetype(F, s)
# calçadão de ondas (pedra portuguesa) — preto e branco
W, H = 1024, 1024; im = Image.new('RGB', (W, H), (236, 232, 222)); d = ImageDraw.Draw(im)
for y in range(H):
    for k in range(-1, 5):
        pass
px = im.load(); rnd = random.Random(3)
for y in range(H):
    for x in range(W):
        v = math.sin(x / W * 2 * math.pi * 2) * 70
        band = int((y + v) // 128) % 2
        if band: px[x, y] = (40, 38, 40)
im = im.filter(ImageFilter.GaussianBlur(0.6)); d = ImageDraw.Draw(im)
for i in range(2600):  # juntas das pedrinhas
    x, y = rnd.randrange(W), rnd.randrange(H); d.rectangle([x, y, x + 1, y + 1], fill=(120, 116, 110))
im.save(os.path.join(out, 'calcadao.png'))
# asfalto
im = Image.new('RGB', (512, 512), (92, 92, 100)); px = im.load()
for y in range(512):
    for x in range(512):
        n = rnd.randint(-10, 10); px[x, y] = (92 + n, 92 + n, 100 + n)
im.save(os.path.join(out, 'asfalto.png'))
# placas: (nome, texto, fundo, cor, tamanho)
def placa(nome, linhas, bg, fg, w=1024, h=256, borda=INK, sizes=None):
    im = Image.new('RGB', (w, h), bg); d = ImageDraw.Draw(im); d.rectangle([0, 0, w - 1, h - 1], outline=borda, width=14)
    n = len(linhas); sizes = sizes or [int(h * 0.62 / n)] * n; tot = sum(sizes) + 12 * (n - 1); y = (h - tot) / 2
    for t, s in zip(linhas, sizes):
        f = font(s); tw = d.textlength(t, font=f)
        while tw > w * 0.9: s -= 4; f = font(s); tw = d.textlength(t, font=f)
        d.text(((w - tw) / 2, y - s * 0.12), t, font=f, fill=fg, stroke_width=max(2, s // 14), stroke_fill=INK if fg != INK else bg); y += s + 12
    im.save(os.path.join(out, nome + '.png'))
placa('led_trio', ['BLOCO DO ÚLTIMO DIA'], (30, 20, 50), (255, 214, 60), 2048, 256)
placa('padaria', ['PADARIA PÃO DE AÇÚCAR'], (245, 226, 180), (190, 50, 40))
placa('acai', ['AÇAÍ DO BIGODE'], (91, 42, 134), (255, 255, 255))
placa('bar', ['BAR DO ZÉ', 'CERVEJA GELADA'], (30, 110, 70), (255, 240, 200), 1024, 320, sizes=[110, 70])
placa('rua', ['RUA DA FOLIA'], (24, 70, 150), (255, 255, 255), 1024, 220)
placa('faixa', ['CARNAVAL 2027 · HIDRATE-SE!'], (255, 255, 255), (220, 60, 50), 2048, 220)
placa('relogio', ['SÁB 16:20', '44°C'], (18, 18, 22), (255, 120, 40), 512, 512, sizes=[120, 190])
placa('farmacia', ['DROGARIA', 'ABERTA 24H'], (240, 240, 240), (30, 120, 60), 1024, 320, sizes=[110, 80])
# caixas de som do trio (grade de cones)
im = Image.new('RGB', (512, 512), (40, 40, 48)); d = ImageDraw.Draw(im)
for i in range(4):
    for j in range(4):
        cx, cy = 64 + i * 128, 64 + j * 128; d.ellipse([cx - 54, cy - 54, cx + 54, cy + 54], fill=(70, 70, 80), outline=INK, width=6); d.ellipse([cx - 22, cy - 22, cx + 22, cy + 22], fill=(25, 25, 30))
im.save(os.path.join(out, 'caixas.png'))
# lateral do trio: listras de carnaval
im = Image.new('RGB', (1024, 256), (255, 255, 255)); d = ImageDraw.Draw(im); cols = [(230, 60, 50), (255, 200, 40), (60, 150, 220), (90, 180, 80), (190, 80, 200)]
for i in range(0, 1024 + 256, 64): d.polygon([(i, 0), (i + 32, 0), (i - 224, 256), (i - 256, 256)], fill=cols[(i // 64) % 5])
im.save(os.path.join(out, 'listras.png'))
print('ok')
