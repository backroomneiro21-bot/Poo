# Making-of do Ep. 2 ("Bastidores") — monta o vídeo a partir do material de produção:
#   python3 makingof/montar_makingof.py  [--teste N_quadros]
# Entradas: quadros do episódio (ep02/frames), renders de bastidores do motor (ep02/bastidores.js -> makingof/motor),
# gravações da tela do Blender (makingof/blender/recA..D), fichas, mapa, vozes antigas/novas, camadas do som (ep02/mix/stems).
import os, sys, json, glob, math, subprocess, wave, functools
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); MO = os.path.join(RAIZ, 'makingof')
W, H, FPS, SR = 1280, 720, 30, 48000
EP = os.path.join(RAIZ, 'ep02', 'frames'); MOTOR = os.path.join(MO, 'motor'); BL = os.path.join(MO, 'blender'); EXTRA = os.path.join(MO, 'extras')
FT = functools.lru_cache(None)(lambda s: ImageFont.truetype(os.path.join(RAIZ, 'engine3d', 'LilitaOne.ttf'), s))
FN = functools.lru_cache(None)(lambda s: ImageFont.truetype(os.path.join(RAIZ, 'engine3d', 'Nunito.ttf'), s))
AMAR, ROSA, CIANO, VERDE, VERM, FUNDO = (255, 210, 63), (255, 79, 139), (63, 208, 255), (90, 220, 120), (255, 80, 70), (20, 16, 28)

# ---------- utilidades ----------
_cache = {}
def img(p, tam=None, modo='RGB'):
    k = (p, tam, modo)
    if k not in _cache:
        if not os.path.exists(p): return Image.new(modo, tam or (W, H), (40, 0, 40))  # (ainda não renderizado)
        im = Image.open(p).convert(modo)
        if tam: im = im.resize(tam, Image.LANCZOS)
        _cache[k] = im
        if len(_cache) > 400: _cache.pop(next(iter(_cache)))
    return _cache[k].copy()
def ep(f): return img(os.path.join(EP, 'f%05d.jpg' % max(0, min(8899, int(f)))), (W, H))
def motor(i): return img(os.path.join(MOTOR, 'f%05d.jpg' % i), (W, H))
def liso(u): u = max(0.0, min(1.0, u)); return u * u * (3 - 2 * u)
def sai(u): u = max(0.0, min(1.0, u)); return 1 - (1 - u) ** 3
def mola(u):  # entra passando um pouquinho do ponto
    u = max(0.0, min(1.0, u)); return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2 if u < 1 else 1.0
def escurece(im, k): return Image.blend(im, Image.new('RGB', im.size, (0, 0, 0)), k)
def kenburns(im, t, z0=1.0, z1=1.08, cx=0.5, cy=0.5):
    z = z0 + (z1 - z0) * t; w, h = im.size; cw, ch = w / z, h / z; x0 = (w - cw) * cx; y0 = (h - ch) * cy
    return im.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.BILINEAR)
def cortina(a, b, u, ang=0.25):  # passa de a para b com uma cortina diagonal e uma faixa amarela na borda
    if u <= 0: return a.copy()
    if u >= 1: return b.copy()
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m); x = -ang * H + u * (W + 2 * ang * H)
    d.polygon([(-10, -10), (x + ang * H, -10), (x - ang * H * 0 , H + 10), (-10, H + 10)], fill=255)
    out = Image.composite(b, a, m); d2 = ImageDraw.Draw(out)
    d2.line([(x + ang * H, -10), (x, H + 10)], fill=AMAR, width=6); return out
def texto(d, xy, s, f, cor=(255, 255, 255), anchor='la', sombra=True, borda=0):
    if sombra: d.text((xy[0] + 3, xy[1] + 4), s, font=f, fill=(0, 0, 0), anchor=anchor, stroke_width=borda, stroke_fill=(0, 0, 0))
    d.text(xy, s, font=f, fill=cor, anchor=anchor, stroke_width=borda, stroke_fill=(0, 0, 0))
def chip(d, xy, s, f, bg, fg=(20, 16, 28), pad=(14, 7), anchor='la'):
    b = d.textbbox((0, 0), s, font=f); w, h = b[2] - b[0] + 2 * pad[0], b[3] - b[1] + 2 * pad[1]
    x, y = xy
    if anchor == 'ra': x -= w
    if anchor == 'ma': x -= w / 2
    d.rounded_rectangle((x, y, x + w, y + h), radius=h // 2, fill=bg); d.text((x + pad[0] - b[0], y + pad[1] - b[1]), s, font=f, fill=fg); return w, h
def legenda(im, s, t, dur, y=None, x1=None):  # faixa de texto embaixo (entra e sai deslizando)
    a = sai(t / 0.4) * (1 - liso((t - dur + 0.35) / 0.35));
    if a <= 0: return
    x1 = x1 or W - 70; f = FN(30); d0 = ImageDraw.Draw(im); linhas = quebra(s, f, x1 - 70 - 60, d0); lh = 40; hh = lh * len(linhas) + 26
    y = (H - 34 - hh) if y is None else y; off = int((1 - a) * 60)
    camada = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(camada)
    d.rounded_rectangle((70, y + off, x1, y + off + hh), radius=18, fill=(14, 10, 22, int(215 * a)))
    d.rectangle((70, y + off + 12, 78, y + off + hh - 12), fill=AMAR + (int(255 * a),))
    for i, l in enumerate(linhas): d.text((100, y + off + 13 + i * lh), l, font=f, fill=(255, 255, 255, int(255 * a)))
    im.paste(Image.alpha_composite(im.convert('RGBA'), camada).convert('RGB'))
def quebra(s, f, larg, d):
    out, cur = [], ''
    for p in s.split():
        tst = (cur + ' ' + p).strip()
        if d.textlength(tst, font=f) > larg and cur: out.append(cur); cur = p
        else: cur = tst
    if cur: out.append(cur)
    return out
def selo(im, num, nome):  # marca da seção no canto
    d = ImageDraw.Draw(im); chip(d, (24, 22), '%d' % num, FT(26), AMAR, pad=(13, 6)); chip(d, (74, 22), nome, FT(26), (20, 16, 28), fg=(255, 255, 255), pad=(14, 6))
def cartao_titulo(fundo, num, nome, sub, t, dur=1.8):  # cartão de abertura de cada seção
    im = escurece(fundo.filter(ImageFilter.GaussianBlur(6)), 0.55); d = ImageDraw.Draw(im)
    a = mola(t / 0.5); s = int(150 * a)
    if s > 4:
        f = FT(max(8, s)); texto(d, (W / 2, H / 2 - 40), '%d' % num, f, AMAR, 'mm', borda=4)
    b = sai((t - 0.15) / 0.4);
    if b > 0: texto(d, (W / 2 - (1 - b) * 200, H / 2 + 70), nome, FT(64), (255, 255, 255), 'mm', borda=3)
    c = sai((t - 0.35) / 0.4)
    if c > 0: texto(d, (W / 2, H / 2 + 128), sub, FN(28), (255, 236, 200), 'mm')
    if t > dur - 0.25: im = Image.blend(im, Image.new('RGB', (W, H), (255, 255, 255)), liso((t - dur + 0.25) / 0.25) * 0.85)
    return im
def colar(base, im, xy, a=1.0):
    if im.mode == 'RGBA':
        if a < 1: im = im.copy(); im.putalpha(im.getchannel('A').point(lambda v: int(v * a)))
        base.paste(im, (int(xy[0]), int(xy[1])), im)
    else:
        if a < 1: m = Image.new('L', im.size, int(255 * a)); base.paste(im, (int(xy[0]), int(xy[1])), m)
        else: base.paste(im, (int(xy[0]), int(xy[1])))
def moldura(im, tam, raio=16, borda=(255, 255, 255), lb=5):
    im = im.resize(tam, Image.LANCZOS).convert('RGBA'); m = Image.new('L', tam, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, tam[0] - 1, tam[1] - 1), raio, fill=255)
    im.putalpha(m); d = ImageDraw.Draw(im); d.rounded_rectangle((0, 0, tam[0] - 1, tam[1] - 1), raio, outline=borda, width=lb); return im

@functools.lru_cache(None)
def figura(vk, alt):  # cartão do personagem recortado no contorno e na altura pedida
    c = Image.open(os.path.join(RAIZ, 'blender_ep02', 'cartoes', 'variantes', vk + '.png')).convert('RGBA'); c = c.crop(c.getchannel('A').getbbox())
    return c.resize((max(1, int(c.width * alt / c.height)), alt), Image.LANCZOS)

# ---------- seções ----------
SEC = []  # (nome, duração, função(t) -> Image)
def secao(dur):
    def deco(fn): SEC.append((fn.__name__, dur, fn)); return fn
    return deco

@secao(6.0)
def abertura(t):
    im = escurece(motor(540 + min(179, int(t / 6.0 * 180))).filter(ImageFilter.GaussianBlur(1.5)), 0.42); d = ImageDraw.Draw(im)
    a = mola((t - 0.3) / 0.6)
    if a > 0.05: texto(d, (W / 2, 250), 'BASTIDORES', FT(int(120 * a)), AMAR, 'mm', borda=5)
    b = sai((t - 0.9) / 0.5)
    if b > 0: chip(d, (W / 2, 330 + (1 - b) * 40), 'MAKING-OF', FT(34), ROSA, fg=(255, 255, 255), anchor='ma', pad=(22, 8))
    c = sai((t - 1.4) / 0.5)
    if c > 0:
        texto(d, (W / 2, 430), 'QUARTA-FEIRA DE CINZAS  ·  Ep. 2 "Entrega Expressa"', FT(40), (255, 255, 255), 'mm', borda=2)
        texto(d, (W / 2, 482), 'Como o episódio foi feito: do roteiro ao vídeo final', FN(30), (255, 236, 200), 'mm')
    if t > 5.6: im = Image.blend(im, Image.new('RGB', (W, H), (0, 0, 0)), liso((t - 5.6) / 0.4))
    return im

ROT = [l.rstrip() for l in open(os.path.join(RAIZ, 'ep02', 'ROTEIRO_COMPLETO_EP02.md'), encoding='utf-8') if l.strip()]
def papel_roteiro():
    p = Image.new('RGB', (560, 2600), (250, 244, 228)); d = ImageDraw.Draw(p); y = 30
    for l in ROT[:70]:
        if l.startswith('#'): f, cor, s = FT(30 if l.startswith('# ') else 24), (180, 30, 60), l.lstrip('# ')
        elif l.startswith('**['): f, cor, s = FN(21), (20, 20, 40), l.replace('**', '')
        else: f, cor, s = FN(19), (90, 80, 90), l.replace('*', '')
        for q in quebra(s, f, 500, d): d.text((30, y), q, font=f, fill=cor); y += int(f.size * 1.3)
        y += 8
    return p.crop((0, 0, 560, y + 30))
PAPEL = None
@secao(13.0)
def historia(t):
    global PAPEL
    if t < 1.8: return cartao_titulo(ep(330), 1, 'A HISTÓRIA', 'roteiro, falas e mapa do episódio', t)
    u = t - 1.8; PAPEL = PAPEL or papel_roteiro()
    im = Image.new('RGB', (W, H), FUNDO); d = ImageDraw.Draw(im)
    # roteiro rolando (esquerda)
    sc = int(min(PAPEL.height - 600, u * 95)); pe = PAPEL.crop((0, sc, 560, sc + 600)); x = 40 - int((1 - sai(u / 0.6)) * 600)
    colar(im, moldura(pe, (520, 557), 14, (255, 255, 255), 4), (x, 92))
    # mapa (direita), com zoom lento
    m = img(os.path.join(RAIZ, 'ep02', 'mapa_ep02.png')); z = 1.0 + 0.5 * liso((u - 4) / 6); cw, ch = 1920 / z, 1080 / z
    mc = m.crop((int((1920 - cw) * 0.05), int((1080 - ch) * 0.1), int((1920 - cw) * 0.05 + cw), int((1080 - ch) * 0.1 + ch)))
    xm = 590 + int((1 - sai((u - 0.3) / 0.6)) * 700); colar(im, moldura(mc, (650, 366), 14, AMAR, 5), (xm, 92))
    selo(im, 1, 'A HISTÓRIA')
    d = ImageDraw.Draw(im)
    for i, (n, l) in enumerate([('47', 'planos'), ('37', 'falas'), ('9', 'cenas'), ('4:57', 'minutos')]):
        a = sai((u - 1.0 - i * 0.25) / 0.4)
        if a > 0: x0 = 600 + i * 162; d.rounded_rectangle((x0, 478, x0 + 150, 560), 14, fill=(40, 32, 56)); texto(d, (x0 + 75, 508), n, FT(40), AMAR, 'mm'); d.text((x0 + 75, 545), l, font=FN(20), fill=(230, 230, 240), anchor='mm')
    legenda(im, 'Tudo começa no papel: o roteiro marca o tempo de cada fala, e o mapa mostra o clima de cada cena (emoção, humor e ação).', u, 11.2)
    return im

FICHAS = sorted(glob.glob(os.path.join(RAIZ, 'personagens', 'sheets_ep02', 'ficha_*_ep02.png')))
VARS = sorted(glob.glob(os.path.join(RAIZ, 'blender_ep02', 'cartoes', 'variantes', '*.png')))
@secao(16.0)
def personagens(t):
    if t < 1.8: return cartao_titulo(ep(2770), 2, 'OS PERSONAGENS', 'fichas, roupas e 97 expressões', t)
    u = t - 1.8; im = Image.new('RGB', (W, H), FUNDO)
    if u < 5.0:  # fichas em leque
        for i, p in enumerate(FICHAS):
            a = sai((u - i * 0.18) / 0.5)
            if a <= 0: continue
            col, lin = i % 4, i // 4; x = 40 + col * 305; y = 95 + lin * 300 + (1 - a) * 400
            colar(im, moldura(img(p), (290, 163 * 290 // 290 if False else 163), 10, (255, 255, 255), 3), (x, y), a)
        z = liso((u - 3.3) / 0.8)
        if z > 0:  # aproxima uma ficha (a do Kaíque)
            f0 = moldura(img(FICHAS[3]), (int(290 + z * 730), int(163 + z * 411)), 14, AMAR, 5); colar(im, f0, (40 + 3 * 305 * (1 - z) + z * (W - f0.width) / 2 - z * 0, 95 * (1 - z) + z * 60))
        legenda(im, '8 fichas de personagem: aparência, idade, papel na história, personalidade e relações.', u, 5.0)
    else:  # parede de expressões
        v = u - 5.0; cols = 25; cw, ch = 48, 125; x0 = (W - cols * cw) / 2
        for i, p in enumerate(VARS):
            a = sai((v - (i % cols) * 0.03 - (i // cols) * 0.1) / 0.35)
            if a <= 0: continue
            c = figura(os.path.basename(p)[:-4], 118); colar(im, c, (x0 + (i % cols) * cw + (cw - c.width) / 2, 80 + (i // cols) * ch + (1 - a) * 30), a)
        legenda(im, '97 versões de rosto e pose usadas no episódio (triste, com medo, chorando, sentado...). Cada fala escolhe a expressão certa.', v, 9.2)
    selo(im, 2, 'OS PERSONAGENS'); return im

# vozes: antes x depois
VZ = [('k02', 'KAÍQUE', 'Minha mãe foi pro bloco de baiana... turbante azul.', 3.49, 2.75, 'kaique2~stand~cry~choro'),
      ('b07', 'SGT. BALTAZAR', 'Bombeiro não deixa ninguém pra trás...', 3.03, 3.60, 'baltazar~stand~cry~choro')]
def ler_audio(p, ini=0, dur=None):
    a = ['ffmpeg', '-v', 'error', '-ss', str(ini)] + (['-t', str(dur)] if dur else []) + ['-i', p, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-']
    x = np.frombuffer(subprocess.run(a, capture_output=True, check=True).stdout, np.int16).astype(np.float32) / 32768; return x
VOZ_ROT = []  # (t0, t1, tipo, idx) dentro da seção
def plano_vozes():
    t = 2.0; clips = []
    for i, (vid, quem, frase, d_old, d_new, cart) in enumerate(VZ):
        a = ler_audio(os.path.join(RAIZ, 'ep02', 'vozes', vid + '.mp3'), 0, d_old); b = ler_audio(os.path.join(RAIZ, 'ep02', 'vozes_v4', vid + '.mp3'), 0, d_new)
        a = a / (np.sqrt(np.mean(a[np.abs(a) > 0.02] ** 2)) + 1e-9) * 0.12; b = b / (np.sqrt(np.mean(b[np.abs(b) > 0.02] ** 2)) + 1e-9) * 0.12
        clips.append((t + 0.3, a)); VOZ_ROT.append((t, t + 0.6 + len(a) / SR, 'ANTES', i)); t += 0.6 + len(a) / SR + 0.5
        clips.append((t + 0.3, b)); VOZ_ROT.append((t, t + 0.6 + len(b) / SR, 'DEPOIS', i)); t += 0.6 + len(b) / SR + 0.9
    return clips, t
VOZ_CLIPS, VOZ_DUR = plano_vozes()
def env(x, n=400):
    k = max(1, len(x) // n); return np.array([np.max(np.abs(x[i * k:(i + 1) * k])) for i in range(len(x) // k)])
@secao(VOZ_DUR)
def vozes(t):
    if t < 1.8: return cartao_titulo(ep(4040), 3, 'AS VOZES', 'cada personagem tem um ator de voz (IA) com emoção', t)
    im = Image.new('RGB', (W, H), (16, 12, 26)); d = ImageDraw.Draw(im)
    atual = [r for r in VOZ_ROT if r[0] <= t < r[1] + 0.5]
    if atual:
        t0, t1, tipo, i = atual[0]; vid, quem, frase, *_ , cart = VZ[i]; u = t - t0
        clip = [c for c in VOZ_CLIPS if abs(c[0] - (t0 + 0.3)) < 1e-6][0][1]; e = env(clip, 300); e = e / (e.max() + 1e-9)
        cor = (150, 150, 165) if tipo == 'ANTES' else VERDE
        # personagem
        c = figura(cart, 400); colar(im, c, (230 - c.width / 2, 130 - 8 * math.sin(t * 3)))
        chip(d, (420, 140), tipo, FT(46), (120, 120, 135) if tipo == 'ANTES' else VERDE, fg=(255, 255, 255) if tipo == 'ANTES' else (10, 40, 20), pad=(24, 10))
        d.text((420 + (230 if tipo == 'ANTES' else 260), 160), 'voz sem emoção (a primeira versão)' if tipo == 'ANTES' else 'voz nova, chorando de verdade', font=FN(28), fill=(220, 220, 230))
        texto(d, (420, 250), quem, FT(34), AMAR)
        for k, q in enumerate(quebra('"' + frase + '"', FN(34), 780, d)): texto(d, (420, 300 + k * 44), q, FN(34))
        # forma de onda tocando
        p = max(0, min(1, (u - 0.3) / (len(clip) / SR))); x0, y0, ww = 420, 470, 780
        for k, v in enumerate(e):
            x = x0 + k * ww / len(e); hh = 4 + v * 70; cc = cor if k / len(e) <= p else (70, 64, 86)
            d.rectangle((x, y0 - hh, x + ww / len(e) * 0.6, y0 + hh), fill=cc)
        d.line([(x0 + p * ww, y0 - 90), (x0 + p * ww, y0 + 90)], fill=(255, 255, 255), width=3)
    selo(im, 3, 'AS VOZES')
    legenda(im, 'Você pediu mais emoção: as falas foram refeitas com outras vozes e marcações de choro, medo e grito.', t - 1.8, VOZ_DUR - 1.8)
    return im

O = {'wire': 0, 'clay': 180, 'cor': 360, 'final': 540}
MODOS = [('wire', 'MALHA (wireframe)', CIANO), ('clay', 'MASSINHA (clay)', (220, 210, 200)), ('cor', 'CORES E TEXTURAS', ROSA), ('final', 'FINAL: + TRAÇO + PERSONAGENS', AMAR)]
@secao(17.0)
def cenarios(t):
    if t < 1.8: return cartao_titulo(motor(90), 4, 'OS CENÁRIOS EM 3D', 'cidades inteiras feitas no motor 3D do canal', t)
    u = t - 1.8
    if u < 7.2:  # mesma órbita, 4 modos com cortina
        k = min(179, int(u / 7.2 * 180)); seg = u / 1.8; i = min(3, int(seg)); fr = seg - i
        a = motor(O[MODOS[i][0]] + k); im = a
        if i < 3 and fr > 0.72: im = cortina(a, motor(O[MODOS[i + 1][0]] + k), (fr - 0.72) / 0.28)
        d = ImageDraw.Draw(im); chip(d, (W - 30, 24), MODOS[i][1], FT(30), MODOS[i][2], anchor='ra', pad=(18, 8))
        legenda(im, 'Avenida Brasil: prédios, BRT, passarela, morro com casinhas, carros. Primeiro a malha, depois o volume, a cor e o traço de desenho.', u, 7.2)
    else:
        v = u - 7.2; i = min(2, int(v / 2.6)); w = v - i * 2.6; base = 720 + i * 90; k = min(89, int(w / 2.6 * 90))
        im = motor(base + k).copy()
        if w < 0.3 and i > 0: im = Image.blend(motor(720 + (i - 1) * 90 + 89), im, w / 0.3)
        nome = ['Rua do Bloco (Madureira)', 'Quartel do 2º GBM', 'Via Dutra / Trevo das Margaridas'][i]
        d = ImageDraw.Draw(im); chip(d, (W - 30, 24), nome, FT(30), AMAR, anchor='ra', pad=(18, 8))
        legenda(im, '5 cenários no total. Cada um é montado por código: caixas, cilindros e texturas desenhadas.', v, 7.8)
    selo(im, 4, 'CENÁRIOS 3D'); return im

PASSOS = ['Malha', 'Massinha', 'Cores', 'Traço de tinta', 'Personagens', 'Efeitos', 'Foco + legenda']
@secao(15.0)
def camadas(t):
    if t < 1.8: return cartao_titulo(motor(996), 5, 'CAMADA POR CAMADA', 'como um quadro do episódio é montado', t)
    u = t - 1.8; j = 0 if u < 6.6 else 1; v = u - 6.6 * j; base = 990 + 7 * j
    k = min(6, int(v / 0.9)); fr = v - k * 0.9; im = motor(base + k)
    if k < 6 and fr > 0.6: im = cortina(im, motor(base + k + 1), (fr - 0.6) / 0.3)
    im = im.copy(); camada = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(camada)
    d.rounded_rectangle((20, 80, 300, 80 + 46 * 7 + 20), 16, fill=(14, 10, 22, 200))
    for n, s in enumerate(PASSOS):
        y = 95 + n * 46; feito = n <= k; cor = AMAR if n == k else ((255, 255, 255) if feito else (110, 100, 125))
        d.ellipse((36, y + 4, 62, y + 30), fill=(AMAR if n == k else (90, 220, 120) if feito else (60, 52, 72)) + (255,)); d.text((49, y + 17), str(n + 1), font=FT(18), fill=(20, 16, 28), anchor='mm')
        d.text((76, y + 4), s, font=FT(26), fill=cor + (255,))
    im = Image.alpha_composite(im.convert('RGBA'), camada).convert('RGB'); selo(im, 5, 'CAMADA POR CAMADA')
    return im

def blender_rec(pasta, i):
    fs = sorted(glob.glob(os.path.join(BL, pasta, '*.png'))); return img(fs[max(0, min(len(fs) - 1, i))], (W, H))
def nrec(pasta): return len(glob.glob(os.path.join(BL, pasta, '*.png')))
BLOCOS = [('recA', 'O projeto .blend: a câmera do episódio animada quadro a quadro, com o mesmo cenário (Avenida Brasil).'),
          ('recB', 'Visto de fora: a linha amarela é o caminho da câmera durante a cena do carro do ovo.'),
          ('cmp', 'Episódio x Blender: mesmo enquadramento, mesmo cenário, mesmas expressões.'),
          ('recC', 'Os personagens são cartões 2D que sempre olham para a câmera e trocam de expressão na hora certa.'),
          ('recD', 'E a montagem completa: os 47 planos em ordem, com o áudio final, no editor de vídeo do Blender.')]
def dur_bloco(b): return 4.5 if b == 'cmp' else min(6.0, nrec(b) * 2 / FPS)
@secao(1.8 + 4.0 + sum(dur_bloco(b) for b, _ in BLOCOS))
def blender(t):
    if t < 1.8: return cartao_titulo(img(os.path.join(EXTRA, 'g3.png'), (W, H)), 6, 'NO BLENDER', 'o episódio inteiro virou um projeto .blend', t)
    u = t - 1.8
    if u < 4.0:  # Ep. 1 x Ep. 2
        im = Image.new('RGB', (W, H), FUNDO); d = ImageDraw.Draw(im)
        colar(im, moldura(img(os.path.join(EXTRA, 'plates_grid.jpg')).crop((0, 0, 1920, 810)), (560, 236), 12, CIANO, 4), (60, 150), sai(u / 0.5))
        colar(im, moldura(img(os.path.join(EXTRA, 'g2.png')), (560, 315), 12, AMAR, 4), (660, 150), sai((u - 0.5) / 0.5))
        texto(d, (340, 420), 'Ep. 1', FT(40), CIANO, 'mm'); d.text((340, 462), 'fundos renderizados no Blender', font=FN(24), fill=(230, 230, 240), anchor='mm')
        texto(d, (940, 500), 'Ep. 2', FT(40), AMAR, 'mm'); d.text((940, 542), 'motor 3D próprio + projeto Blender gerado', font=FN(24), fill=(230, 230, 240), anchor='mm')
        selo(im, 6, 'NO BLENDER'); return im
    u -= 4.0
    for b, txt in BLOCOS:
        db = dur_bloco(b)
        if u < db or b == BLOCOS[-1][0]:
            if b == 'cmp':
                c = img(os.path.join(EXTRA, 'comparacao_motor_x_blender.jpg')); ch = int(c.width * H / W); y = int((c.height - ch) * liso((u - 0.6) / (db - 1.2)))
                im = c.crop((0, y, c.width, y + ch)).resize((W, H), Image.LANCZOS)
            else:
                im = blender_rec(b, int(u * FPS / 2)).copy()
            legenda(im, txt, u, db); selo(im, 6, 'NO BLENDER'); return im
        u -= db

STEMS = {k: ler_audio(os.path.join(RAIZ, 'ep02', 'mix', 'stems', k + '.wav')) for k in ('1_vozes', '2_musica', '3_ambiente', '4_efeitos')}
SOM_T0 = 145.0; SOM_DUR = 16.0
FAIXAS = [('VOZES', '1_vozes', 0.0, AMAR), ('MÚSICA', '2_musica', 4.0, ROSA), ('AMBIENTE', '3_ambiente', 8.0, CIANO), ('EFEITOS', '4_efeitos', 12.0, VERDE)]
@secao(1.8 + SOM_DUR)
def som(t):
    if t < 1.8: return cartao_titulo(ep(4500), 7, 'O SOM', 'quatro camadas, uma por cima da outra', t)
    u = t - 1.8; im = ep(SOM_T0 * FPS + u * FPS).copy()
    camada = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(camada)
    d.rounded_rectangle((W - 330, 90, W - 24, 90 + 4 * 62 + 20), 16, fill=(14, 10, 22, 215))
    for n, (nome, k, ini, cor) in enumerate(FAIXAS):
        y = 105 + n * 62; on = u >= ini; s = STEMS[k]; i0 = int((SOM_T0 + u) * SR)
        nv = float(np.sqrt(np.mean(s[i0:i0 + 1600] ** 2))) * 6 if on else 0
        d.text((W - 312, y), nome, font=FT(26), fill=(cor if on else (100, 92, 115)) + (255,))
        d.rounded_rectangle((W - 312, y + 34, W - 44, y + 46), 6, fill=(50, 44, 62, 255))
        if on: d.rounded_rectangle((W - 312, y + 34, W - 312 + int(268 * min(1, nv)), y + 46), 6, fill=cor + (255,))
        if on and u - ini < 0.6: d.text((W - 60, y), 'NOVO', font=FT(20), fill=AMAR + (255,), anchor='ra')
    im = Image.alpha_composite(im.convert('RGBA'), camada).convert('RGB')
    txt = ['Só as vozes...', '+ música (sintetizada por código)', '+ ambiente (zumbis, calor, fogo)', '+ efeitos: 209 no episódio, 7 a cada 10 segundos'][min(3, int(u / 4))]
    legenda(im, txt, u % 4.0, 4.0, y=84, x1=900); selo(im, 7, 'O SOM'); return im

def crop_chk(p, col, row): return img(os.path.join(EXTRA, p)).crop((col * 640, 30 + row * 390, col * 640 + 640, 30 + row * 390 + 360))
ERROS = [(lambda: img(os.path.join(EXTRA, 'av41_f03080.jpg')), 3080, 'O relógio de rua sumiu: ele estava preso no lugar errado do cenário.'),
         (lambda: crop_chk('chk2.jpg', 1, 0), 3110, 'Depois apareceu... mas o poste escondia o "1": marcava "4 °C" no calor de 41 graus!'),
         (lambda: crop_chk('chk.jpg', 1, 0), 4490, 'A câmera seguia o carro do ovo... e filmava só o céu vazio.'),
         (lambda: crop_chk('chk.jpg', 0, 1), 5240, 'Os capacetes dos bombeiros ficavam escondidos dentro dos armários.'),
         (lambda: crop_chk('chk.jpg', 1, 1), 5660, 'A Cabo Jussara aparecia cortada no quadro.')]
@secao(1.8 + 2.9 * len(ERROS))
def erros(t):
    if t < 1.8: return cartao_titulo(img(os.path.join(EXTRA, 'chk2.jpg')).crop((640, 30, 1280, 390)).resize((W, H)), 8, 'ERROS DE GRAVAÇÃO', 'e como cada um foi consertado', t)
    u = t - 1.8; i = min(len(ERROS) - 1, int(u / 2.9)); v = u - i * 2.9; antes, fq, txt = ERROS[i]
    im = Image.new('RGB', (W, H), (26, 20, 34)); d = ImageDraw.Draw(im)
    a = sai(v / 0.35); b = sai((v - 0.9) / 0.35)
    colar(im, moldura(antes(), (600, 338), 12, VERM, 5), (30 - (1 - a) * 300, 150), a)
    if b > 0: colar(im, moldura(ep(fq), (600, 338), 12, VERDE, 5), (650 + (1 - b) * 300, 150), b)
    if a > 0: chip(d, (50, 120), 'ANTES', FT(30), VERM, fg=(255, 255, 255))
    if b > 0: chip(d, (670, 120), 'DEPOIS', FT(30), VERDE, fg=(10, 40, 20))
    d.text((W / 2, 520), '%d / %d' % (i + 1, len(ERROS)), font=FT(26), fill=(180, 170, 195), anchor='mm')
    legenda(im, txt, v, 2.9); selo(im, 8, 'ERROS DE GRAVAÇÃO'); return im

NUM = [(8900, 'quadros desenhados', ''), (47, 'planos', ''), (37, 'falas', ''), (97, 'expressões', ''), (209, 'efeitos sonoros', ''), (5, 'cenários 3D', ''), (9, 'personagens', ''), (297, 'segundos de episódio', '')]
@secao(9.0)
def numeros(t):
    if t < 1.8: return cartao_titulo(ep(8600), 9, 'EM NÚMEROS', 'o tamanho do Ep. 2', t)
    u = t - 1.8; im = Image.new('RGB', (W, H), FUNDO); d = ImageDraw.Draw(im)
    for i, (n, nome, _) in enumerate(NUM):
        a = sai((u - i * 0.15) / 0.5)
        if a <= 0: continue
        col, lin = i % 4, i // 4; x = 70 + col * 290; y = 150 + lin * 230 + (1 - a) * 50
        d.rounded_rectangle((x, y, x + 260, y + 190), 20, fill=(40, 32, 56)); d.rounded_rectangle((x, y, x + 260, y + 10), 5, fill=[AMAR, ROSA, CIANO, VERDE][i % 4])
        v = int(n * liso((u - i * 0.15) / 1.6)); s = '{:,}'.format(v).replace(',', '.')
        texto(d, (x + 130, y + 85), s, FT(64), (255, 255, 255), 'mm'); d.text((x + 130, y + 150), nome, font=FN(26), fill=(220, 215, 235), anchor='mm')
    selo(im, 9, 'EM NÚMEROS'); return im

@secao(6.5)
def fim(t):
    im = escurece(motor(900 + min(89, int(t / 6.5 * 90))).filter(ImageFilter.GaussianBlur(1.5)), 0.5); d = ImageDraw.Draw(im)
    a = mola(t / 0.6)
    if a > 0.05: texto(d, (W / 2, 260), 'VALEU POR VER OS BASTIDORES!', FT(int(64 * a)), AMAR, 'mm', borda=4)
    b = sai((t - 0.6) / 0.5)
    if b > 0:
        texto(d, (W / 2, 350), 'Ep. 3 vem aí: a Rainha da Dutra', FT(40), (255, 255, 255), 'mm', borda=2)
        chip(d, (W / 2, 420), 'Brasil Z  ·  @brasilz.serie', FT(34), ROSA, fg=(255, 255, 255), anchor='ma', pad=(24, 10))
        d.text((W / 2, 500), 'O projeto do Blender e o código do episódio estão junto com este vídeo.', font=FN(26), fill=(230, 225, 240), anchor='mm')
    if t > 5.7: im = Image.blend(im, Image.new('RGB', (W, H), (0, 0, 0)), liso((t - 5.7) / 0.8))
    return im

# ---------- linha do tempo ----------
INI = {}; acc = 0.0
for nome, dur, fn in SEC: INI[nome] = acc; acc += dur
TOT = acc; NQ = int(round(TOT * FPS))
print('duração total %.1f s (%d quadros)' % (TOT, NQ)); [print('  %-12s %6.1f s  a partir de %5.1f' % (n, d, INI[n])) for n, d, _ in SEC]

# ---------- áudio ----------
def loop(x, n):
    if len(x) >= n: return x[:n]
    r = np.zeros(n); xf = int(0.5 * SR); p = 0
    while p < n:
        k = min(len(x), n - p); seg = x[:k].copy()
        if p > 0: seg[:xf] *= np.linspace(0, 1, xf)[:k] if k >= xf else 1
        r[p:p + k] += seg; p += len(x) - xf
    return r
def mus(nome): return ler_audio(os.path.join(RAIZ, 'ep02', 'mix', 'musica_%s.wav' % nome))
NA = int(TOT * SR) + SR; A = np.zeros(NA)
def poe(x, t, g=1.0):
    i = int(t * SR); k = min(len(x), NA - i); A[i:i + k] += x[:k] * g
TRILHA = [('abertura', 'marchinha', 0.16), ('historia', 'tensao', 0.14), ('personagens', 'marchinha', 0.14), ('vozes', 'triste', 0.05), ('cenarios', 'acao', 0.15),
          ('camadas', 'acao', 0.13), ('blender', 'radio', 0.18), ('erros', 'marchinha', 0.14), ('numeros', 'acao', 0.15), ('fim', 'marchinha', 0.16)]
DURS = {n: d for n, d, _ in SEC}
for sec, m, g in TRILHA:
    x = mus(m); x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * g; n = int(DURS[sec] * SR); y = loop(x, n)
    fi, fo = int(0.3 * SR), int(0.5 * SR); y[:fi] *= np.linspace(0, 1, fi); y[-fo:] *= np.linspace(1, 0, fo); poe(y, INI[sec])
for c0, x in VOZ_CLIPS: poe(x, INI['vozes'] + c0, 1.6)
# bip entre antes e depois
for t0, t1, tipo, i in VOZ_ROT:
    if tipo == 'DEPOIS': tt = np.arange(int(0.12 * SR)) / SR; poe(0.12 * np.sin(2 * np.pi * 880 * tt) * np.exp(-tt / 0.06), INI['vozes'] + t0)
# som: camadas do episódio entrando
i0 = int(SOM_T0 * SR); n = int(SOM_DUR * SR); somx = np.zeros(n)
for nome, k, ini, cor in FAIXAS:
    g = np.clip((np.arange(n) / SR - ini) / 0.3, 0, 1); somx += STEMS[k][i0:i0 + n] * g
somx = np.tanh(somx * 1.2) / 1.2 * 1.25; somx[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR)); poe(somx, INI['som'] + 1.8)
# "whoosh" em cada cartão de título
rng = np.random.default_rng(7)
for nome, d, _ in SEC[1:]:
    m = int(0.5 * SR); z = rng.standard_normal(m); env_ = np.sin(np.linspace(0, np.pi, m)) ** 2
    zf = np.convolve(z, np.ones(30) / 30, 'same') * env_ * 0.35; poe(zf, INI[nome] - 0.25)
A = np.tanh(A * 1.1) / 1.1
bruto = os.path.join(MO, 'audio_makingof_bruto.wav')
with wave.open(bruto, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(A[:int(TOT * SR)], -1, 1) * 32767).astype(np.int16).tobytes())
aud = os.path.join(MO, 'audio_makingof.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', bruto, '-af', 'loudnorm=I=-15:TP=-1.0:LRA=11', '-ar', str(SR), '-ac', '2', aud], check=True)

# ---------- vídeo ----------
teste = int(sys.argv[sys.argv.index('--teste') + 1]) if '--teste' in sys.argv else None
saida = os.path.join(MO, 'bastidores_ep02_making_of.mp4' if not teste else 'teste.mp4')
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-', '-i', aud,
                       '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', saida], stdin=subprocess.PIPE)
quadros = range(NQ) if not teste else range(0, NQ, max(1, NQ // teste))
for q in quadros:
    t = q / FPS
    for nome, dur, fn in SEC:
        if INI[nome] <= t < INI[nome] + dur or nome == SEC[-1][0]:
            im = fn(t - INI[nome]); break
    if im.size != (W, H): im = im.resize((W, H))
    ff.stdin.write(im.convert('RGB').tobytes())
    if q % 300 == 0: print('quadro', q, '/', NQ, flush=True)
ff.stdin.close(); ff.wait(); print('pronto:', saida)
