# lê e reempacota sprite sheets Sparrow (PNG + XML, formato do FNF / Psych Engine)
import re, xml.etree.ElementTree as ET
from PIL import Image


def le(base):
    """devolve lista de (nome, imagem RGBA do quadro inteiro) na ordem do XML"""
    sheet = Image.open(base + '.png').convert('RGBA'); out = []
    for st in ET.parse(base + '.xml').getroot().iter('SubTexture'):
        a = {k: int(v) for k, v in st.attrib.items() if k != 'name'}
        sub = sheet.crop((a['x'], a['y'], a['x'] + a['width'], a['y'] + a['height']))
        fw, fh = a.get('frameWidth', a['width']), a.get('frameHeight', a['height'])
        q = Image.new('RGBA', (fw, fh)); q.paste(sub, (-a.get('frameX', 0), -a.get('frameY', 0))); out.append((st.attrib['name'], q))
    return out


def anim(quadros, prefixo):
    """quadros cujo nome é exatamente <prefixo>NNNN"""
    r = re.compile(re.escape(prefixo) + r'\d{4}$'); return [q for n, q in quadros if r.match(n)]


def escreve(base, quadros, comentario='Quarta-Feira de Cinzas FNF mod', larg_max=8192):
    """quadros: lista de (nome, imagem). Corta as bordas vazias e empacota em prateleiras."""
    fs = []
    for n, q in quadros:
        bb = q.getchannel('A').point(lambda v: 255 if v > 2 else 0).getbbox() or (0, 0, 1, 1)
        fs.append(dict(n=n, q=q, bb=bb, w=bb[2] - bb[0], h=bb[3] - bb[1]))
    area = sum((f['w'] + 2) * (f['h'] + 2) for f in fs)
    AW = min(larg_max, max(256, int((area * 1.15) ** 0.5 / 64 + 1) * 64, max(f['w'] for f in fs) + 2))
    x = y = sh = 0
    for f in sorted(fs, key=lambda f: -f['h']):
        if x + f['w'] > AW: x = 0; y += sh + 2; sh = 0
        f['ax'], f['ay'] = x, y; x += f['w'] + 2; sh = max(sh, f['h'])
    sheet = Image.new('RGBA', (AW, y + sh))
    for f in fs: sheet.paste(f['q'].crop(f['bb']), (f['ax'], f['ay']))
    sheet.save(base + '.png', optimize=True)
    nome = base.split('/')[-1]
    linhas = [f'<?xml version="1.0" encoding="utf-8"?>\n<!-- {comentario} -->\n<TextureAtlas imagePath="{nome}.png">']
    for f in fs:
        W, H = f['q'].size
        linhas.append(f'\t<SubTexture name="{f["n"]}" x="{f["ax"]}" y="{f["ay"]}" width="{f["w"]}" height="{f["h"]}" '
                      f'frameX="{-f["bb"][0]}" frameY="{-f["bb"][1]}" frameWidth="{W}" frameHeight="{H}"/>')
    open(base + '.xml', 'w').write('\n'.join(linhas) + '\n</TextureAtlas>\n')
    return sheet.size


def escala(q, k):
    return q.resize((max(1, round(q.width * k)), max(1, round(q.height * k))), Image.LANCZOS)
