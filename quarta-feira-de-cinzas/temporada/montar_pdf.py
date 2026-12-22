# Junta o plano da temporada e os roteiros Ep. 3–8 num HTML bonito e gera o PDF pelo Chromium.
import markdown, pathlib, re, subprocess, sys
R = pathlib.Path(__file__).parent
docs = [R / 'PLANO_DA_TEMPORADA.md'] + sorted((R / 'roteiros').glob('EP0*.md'))
css = """
@font-face{font-family:Lilita;src:url(../../engine3d/LilitaOne.ttf)} @font-face{font-family:Nunito;src:url(../../engine3d/Nunito.ttf)}
@page{size:A4;margin:16mm 15mm}
body{font-family:Nunito,sans-serif;color:#1e1418;font-size:10.6pt;line-height:1.42}
h1{font-family:Lilita;font-weight:400;font-size:28pt;color:#1e1418;margin:0 0 4mm;border-bottom:4px solid #ffd23a;padding-bottom:2mm}
h2{font-family:Lilita;font-weight:400;font-size:17pt;color:#7a4ee0;margin:7mm 0 2mm}
h3{font-family:Lilita;font-weight:400;font-size:13.5pt;margin:5mm 0 1.5mm}
.doc{page-break-after:always}
table{border-collapse:collapse;width:100%;font-size:9pt;margin:2mm 0 4mm}
th,td{border:1px solid #d9cdb8;padding:1.4mm 2mm;vertical-align:top;text-align:left}
th{background:#1e1418;color:#fff;font-weight:800}
tr:nth-child(even) td{background:#fbf4e6}
blockquote{border-left:5px solid #ffd23a;margin:3mm 0;padding:1mm 4mm;background:#fff8e6;font-size:11pt}
p strong:first-child{color:#b42a6a}
em{color:#5b4a52}
hr{border:none;border-top:2px dashed #d9cdb8;margin:6mm 0}
.capa{height:250mm;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;page-break-after:always}
.capa .t{font-family:Lilita;font-size:44pt;color:#ffd23a;-webkit-text-stroke:2px #1e1418;line-height:1}
.capa .s{font-family:Lilita;font-size:18pt;margin-top:6mm}
.capa img{width:100%;border:4px solid #1e1418;border-radius:10px;margin-top:10mm}
"""
corpo = ['<div class="capa"><div class="t">QUARTA-FEIRA<br>DE CINZAS</div><div class="s">Brasil Z · Temporada 1<br>Plano da temporada e roteiros completos (Ep. 3 a 8)</div><img src="../visuais/mapa_temporada_v2.png"></div>']
for d in docs:
    corpo.append('<div class="doc">' + markdown.markdown(re.sub(r'\n\*\*\[', '  \n**[', d.read_text()), extensions=['tables']) + '</div>')
html = f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>{"".join(corpo)}</body></html>'
out = R / 'pdf' / 'temporada1_roteiros.html'; out.write_text(html)
js = f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://{out}');await p.waitForTimeout(800);
await p.pdf({{path:'{R / 'pdf' / 'QuartaFeiraDeCinzas_Temporada1_Roteiros.pdf'}',format:'A4',printBackground:true,displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:'<div style="font-size:8px;width:100%;text-align:center;color:#888">Quarta-Feira de Cinzas · Temporada 1 · <span class=pageNumber></span>/<span class=totalPages></span></div>',margin:{{top:'16mm',bottom:'16mm',left:'15mm',right:'15mm'}}}});await b.close();}})();"""
subprocess.run(['node', '-e', js], check=True); print('ok')
