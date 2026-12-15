# Gera biblia/biblia.html (com imagens embutidas) a partir de biblia/BIBLIA_DA_SERIE.md
import os, re, base64, markdown
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
md = open(os.path.join(R, 'biblia/BIBLIA_DA_SERIE.md'), encoding='utf-8').read()

def img(rel, cap='', cls=''):
    p = os.path.join(R, rel); ext = 'png' if p.endswith('.png') else 'jpeg'
    b = base64.b64encode(open(p, 'rb').read()).decode()
    return f'<figure class="{cls}"><img src="data:image/{ext};base64,{b}"><figcaption>{cap}</figcaption></figure>'

def font(rel, name):
    b = base64.b64encode(open(os.path.join(R, rel), 'rb').read()).decode()
    return f"@font-face{{font-family:'{name}';src:url(data:font/ttf;base64,{b})}}"

# imagens inseridas depois de certas seções
EXTRA = {
    '## 4.': img('personagens/sheets/ficha_zumbis.png', 'Os Foliões: figurinos e regras do mundo'),
    '## 6.': img('biblia/mapa_temporada.png', 'Mapa da temporada: a rota pela Dutra'),
    '## 8.': img('personagens/elenco_lineup.png', 'O elenco no estilo do kit') + ''.join(
        img(f'personagens/sheets/ficha_{k}.png', f'Ficha: {n}', 'sheet') for k, n in
        [('toninho', 'Toninho'), ('helena', 'Dra. Helena'), ('zefa', 'Vó Zefa'), ('baltazar', 'Sargento Baltazar'),
         ('kaique', 'Kaíque'), ('mari', 'Mari'), ('valdo', 'Coach Valdo')]),
    '## 10.': '<div class="grid2">' + ''.join(img(f'cenarios/stills/{k}.jpg', c) for k, c in
        [('alto', 'Rua do Bloco, vista de cima'), ('trio_multidao', 'O trio elétrico e a horda'),
         ('herois', 'Toninho e Helena'), ('rua_wide', 'A rua no começo do bloco')]) + '</div>',
}
partes = re.split(r'(?m)^(?=## )', md)
html = ''
for p in partes:
    h = markdown.markdown(p, extensions=['tables'])
    for k, v in EXTRA.items():
        if p.startswith(k): h += v
    html += f'<section>{h}</section>'
html = re.sub(r'(https?://[^\s<]+)', r'<a href="\1">\1</a>', html)

css = font('engine/LilitaOne.ttf', 'Lilita') + font('engine/Nunito.ttf', 'Nunito') + """
:root{--ink:#1c1410;--sun:#ffd23f;--rosa:#ff5fa2;--verde:#2fbf71;--azul:#2f8fd0;--roxo:#6c4fd6}
*{box-sizing:border-box}body{margin:0;background:#fff7e6;color:var(--ink);font:17px/1.55 Nunito,sans-serif}
main{max-width:980px;margin:0 auto;padding:0 28px 60px}
.capa{background:linear-gradient(160deg,#ff8a3d,#ff5fa2 45%,#6c4fd6);padding:64px 28px 48px;text-align:center;color:#fff;border-bottom:8px solid var(--ink)}
.capa h1{font:96px/0.95 Lilita,sans-serif;margin:0;-webkit-text-stroke:3px var(--ink);text-shadow:6px 6px 0 var(--ink)}
.capa h1 span{color:var(--sun)}
.capa .tag{display:inline-block;margin-top:18px;background:var(--verde);border:4px solid var(--ink);border-radius:14px;padding:4px 22px;font:40px Lilita;box-shadow:4px 4px 0 var(--ink)}
.capa p{font-weight:700;font-size:19px;max-width:760px;margin:22px auto 0}
.capa figure{max-width:900px;margin:28px auto 0}
section>h1{display:none}
h2{font:38px/1.1 Lilita,sans-serif;margin:46px 0 14px;padding:8px 18px;background:var(--sun);border:4px solid var(--ink);border-radius:14px;box-shadow:5px 5px 0 var(--ink);display:inline-block}
h3{font:26px Lilita,sans-serif;margin:28px 0 6px;color:var(--roxo)}
blockquote{margin:12px 0;padding:16px 22px;background:#fff;border:4px solid var(--ink);border-left:14px solid var(--rosa);border-radius:12px;font-size:19px;font-weight:700}
table{border-collapse:separate;border-spacing:0;width:100%;background:#fff;border:3px solid var(--ink);border-radius:12px;overflow:hidden;margin:12px 0;font-size:15px}
th{background:var(--ink);color:#fff;font:18px Lilita;text-align:left;padding:8px 12px}td{padding:8px 12px;border-top:2px solid #eadfc8;vertical-align:top}
tr:nth-child(even) td{background:#fffaf0}
figure{margin:18px 0;border:4px solid var(--ink);border-radius:14px;overflow:hidden;background:#fff;box-shadow:5px 5px 0 var(--ink);break-inside:avoid}
figure img{display:block;width:100%}figcaption{font:18px Lilita;padding:6px 14px;background:var(--ink);color:#fff}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:16px}.grid2 figure{margin:0}
a{color:var(--azul);word-break:break-all}hr{display:none}
strong{color:#000}
@media print{body{background:#fff7e6;-webkit-print-color-adjust:exact;print-color-adjust:exact}h2{break-after:avoid}figure.sheet{break-before:page}}
"""
capa = ('<header class="capa"><h1>QUARTA-FEIRA<br><span>DE CINZAS</span></h1><div class="tag">BRASIL Z</div>'
        '<p>Bíblia da série · Temporada 1 · 8 episódios de ~5 minutos · Português do Brasil</p>'
        + img('cenarios/stills/trio_multidao.jpg', 'Ep. 1 — "Bloco dos Mortos": a Rua do Bloco, modelada e renderizada no Blender') + '</header>')
doc = f'<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quarta-Feira de Cinzas — Bíblia da série</title><style>{css}</style></head><body>{capa}<main>{html}</main></body></html>'
out = os.path.join(R, 'biblia/biblia.html'); open(out, 'w', encoding='utf-8').write(doc); print(out, len(doc) // 1024, 'KB')
