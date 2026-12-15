# Monta o teaser: legendas (Lilita One branca com contorno preto), placar, título e áudio.
# uso: python3 montar_teaser.py   (lê teaser/frames, escreve teaser/comp e teaser/teaser_quarta_feira_de_cinzas.mp4)
import os, subprocess, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter

R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
FR, CO = os.path.join(R, 'teaser/frames'), os.path.join(R, 'teaser/comp')
os.makedirs(CO, exist_ok=True)
LIL = os.path.join(R, 'engine/LilitaOne.ttf'); NUN = os.path.join(R, 'engine/Nunito.ttf')
FPS = 30
V1_AT, V3_AT, ZB_AT, TIT_AT = 0.5, 12.1, 9.0, 20.6   # segundos em que cada som começa

# legendas: (início, fim, texto, cor do contorno de quem fala)
LEG = [
    (V1_AT + 0.0, V1_AT + 3.6, 'No Brasil, dizem que o ano só começa depois do Carnaval.'),
    (V1_AT + 5.5, V1_AT + 7.0, 'Esse ano...'),
    (V1_AT + 7.6, V1_AT + 9.8, '...ele quase não começou.'),
    (V3_AT + 0.9, V3_AT + 2.2, 'Pedido aceito.'),
    (V3_AT + 2.3, V3_AT + 4.6, 'Tempo estimado: fim do mundo.'),
    (V3_AT + 4.75, V3_AT + 7.8, 'Bora, bora, bora, que o gelo tá acabando!'),
]
QUEM = [(V1_AT, V1_AT + 10.2, 'NARRADOR', '#2b2b2b'), (V3_AT + 0.9, V3_AT + 7.8, 'TONINHO', '#f2a81d')]

def font(p, s): return ImageFont.truetype(p, s)

def wrap(d, txt, f, maxw):
    lines, cur = [], ''
    for w in txt.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) > maxw and cur: lines.append(cur); cur = w
        else: cur = t
    return lines + [cur]

def ease(u): u = max(0.0, min(1.0, u)); return u * u * (3 - 2 * u)

def compor(i, src):
    t = i / FPS
    im = Image.open(src).convert('RGB'); W, H = im.size; s = W / 1280
    # brilho suave (glow) do kit: screen com versão borrada
    glow = im.filter(ImageFilter.GaussianBlur(14 * s))
    im = Image.blend(im, Image.eval(Image.blend(im, glow, 0.5), lambda v: min(255, int(v * 1.06))), 0.35)
    d = ImageDraw.Draw(im)
    # legenda
    topo = H - int(70 * s)
    for a, b, txt in LEG:
        if a <= t <= b:
            f = font(LIL, int(46 * s)); pop = 1.0
            ls = wrap(d, txt, f, W * 0.8); y = H - int(70 * s) - (len(ls) - 1) * int(54 * s); topo = y
            for ln in ls:
                d.text((W / 2, y), ln, font=f, fill='white', anchor='mm', stroke_width=int(6 * s), stroke_fill='black'); y += int(54 * s)
    for a, b, nome, cor in QUEM:
        if a <= t <= b:
            f = font(LIL, int(24 * s)); tw = d.textlength(nome, font=f)
            x0, y0 = W / 2 - tw / 2 - 14 * s, topo - int(78 * s)
            d.rounded_rectangle((x0, y0, x0 + tw + 28 * s, y0 + 38 * s), radius=int(10 * s), fill=cor, outline='black', width=int(3 * s))
            d.text((W / 2, y0 + 19 * s), nome, font=f, fill='white', anchor='mm', stroke_width=int(3 * s), stroke_fill='black')
    # placar da temporada (aparece na fuga)
    if 16.9 <= t < TIT_AT:
        u = ease((t - 16.9) / 0.4); f = font(LIL, int(30 * s))
        x = int(W - (330 * s) * u); y = int(24 * s)
        d.rounded_rectangle((x, y, x + 300 * s, y + 92 * s), radius=int(14 * s), fill='#1c1410', outline='white', width=int(3 * s))
        d.text((x + 18 * s, y + 10 * s), 'KM  0 / 402', font=f, fill='#ffd23f')
        d.text((x + 18 * s, y + 48 * s), 'GELO: 30h', font=f, fill='#7fd6ff')
    # selo do relógio no começo
    if t < 3.2:
        a = 1 - ease((t - 2.6) / 0.6); f = font(LIL, int(30 * s))
        if a > 0.02:
            box = Image.new('RGBA', im.size, (0, 0, 0, 0)); bd = ImageDraw.Draw(box)
            bd.rounded_rectangle((24 * s, 24 * s, 380 * s, 84 * s), radius=int(12 * s), fill=(28, 20, 16, int(230 * a)))
            bd.text((44 * s, 34 * s), 'RIO · SÁB 16:20 · 44 °C', font=f, fill=(255, 140, 40, int(255 * a)))
            im = Image.alpha_composite(im.convert('RGBA'), box).convert('RGB'); d = ImageDraw.Draw(im)
    # título
    if t >= TIT_AT:
        u = ease((t - TIT_AT) / 0.35)
        ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
        od.rectangle((0, 0, W, H), fill=(20, 10, 30, int(110 * u)))
        sc = 0.7 + 0.3 * ease((t - TIT_AT) / 0.25) + 0.03 * max(0, 1 - (t - TIT_AT) * 3)
        f1 = font(LIL, int(108 * s * sc)); f2 = font(LIL, int(62 * s * sc)); f3 = font(LIL, int(30 * s))
        od.text((W / 2, H * 0.40), 'QUARTA-FEIRA', font=f1, fill=(255, 255, 255, int(255 * u)), anchor='mm', stroke_width=int(9 * s), stroke_fill=(0, 0, 0, int(255 * u)))
        od.text((W / 2, H * 0.40 + 110 * s * sc), 'DE CINZAS', font=f1, fill=(255, 210, 63, int(255 * u)), anchor='mm', stroke_width=int(9 * s), stroke_fill=(0, 0, 0, int(255 * u)))
        if t >= TIT_AT + 0.5:
            v = ease((t - TIT_AT - 0.5) / 0.3)
            od.rounded_rectangle((W / 2 - 150 * s, H * 0.40 + 175 * s, W / 2 + 150 * s, H * 0.40 + 245 * s), radius=int(14 * s), fill=(108, 200, 80, int(255 * v)), outline=(0, 0, 0, int(255 * v)), width=int(5 * s))
            od.text((W / 2, H * 0.40 + 210 * s), 'BRASIL Z', font=f2, fill=(255, 255, 255, int(255 * v)), anchor='mm', stroke_width=int(5 * s), stroke_fill=(0, 0, 0, int(255 * v)))
        if t >= TIT_AT + 1.1:
            v = ease((t - TIT_AT - 1.1) / 0.4)
            od.text((W / 2, H - 52 * s), 'EM BREVE  ·  8 EPISÓDIOS DE 5 MINUTOS', font=f3, fill=(255, 255, 255, int(255 * v)), anchor='mm', stroke_width=int(3 * s), stroke_fill=(0, 0, 0, int(255 * v)))
        im = Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB')
    im.save(os.path.join(CO, 'c%04d.jpg' % i), quality=93)

if __name__ == '__main__':
    import sys
    fs = sorted(glob.glob(os.path.join(FR, 'f*.jpg')))
    so = [int(a) for a in sys.argv[1:]]  # opcional: só estes frames (teste)
    if os.environ.get('SO_AUDIO'): fs_ = []
    for src in (fs if not os.environ.get('SO_AUDIO') else []):
        i = int(os.path.basename(src)[1:5])
        if so and i not in so: continue
        compor(i, src)
    if so: sys.exit()
    N = len(fs); dur = N / FPS
    V = os.path.join(R, 'vozes'); S = os.path.join(R, 'sfx'); out = os.path.join(R, 'teaser/teaser_quarta_feira_de_cinzas.mp4')
    ms = lambda x: int(x * 1000)
    # vozes normalizadas bem altas (-14 LUFS); música e efeitos por baixo, abaixando ainda mais quando alguém fala
    fc = (f"[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,adelay={ms(V1_AT)}|{ms(V1_AT)}[v1];"
          f"[2:a]loudnorm=I=-14:TP=-1.5:LRA=11,adelay={ms(V3_AT)}|{ms(V3_AT)}[v3];"
          f"[3:a]volume=0.32,afade=t=out:st={TIT_AT - 0.6}:d=0.6[bat];"
          f"[4:a]adelay={ms(ZB_AT)}|{ms(ZB_AT)},volume=1.6[zb];"
          f"[5:a]adelay={ms(TIT_AT - 0.15)}|{ms(TIT_AT - 0.15)},volume=0.8[ti];"
          f"[v1][v3]amix=inputs=2:normalize=0[vox];[vox]asplit[vox1][vox2];"
          f"[bat][vox1]sidechaincompress=threshold=0.02:ratio=10:attack=10:release=350[batd];"
          f"[batd][zb][ti][vox2]amix=inputs=4:normalize=0,alimiter=limit=0.95,atrim=0:{dur}[a]")
    cmd = ['ffmpeg', '-y', '-framerate', str(FPS), '-i', os.path.join(CO, 'c%04d.jpg'),
           '-i', os.path.join(V, 'V1_narrador_lucas.mp3'), '-i', os.path.join(V, 'V3_toninho_rafael.mp3'),
           '-i', os.path.join(S, 'batucada_multidao.mp3'), '-i', os.path.join(S, 'zumbis_gemendo.mp3'), '-i', os.path.join(S, 'titulo_impacto.mp3'),
           '-filter_complex', fc, '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-pix_fmt', 'yuv420p',
           '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', out]
    subprocess.run(cmd, check=True); print(out)
