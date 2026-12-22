# python3 ep08/roteiro_pdf.py — roteiro do Ep. 8 (markdown) -> HTML -> PDF
import re, markdown, pathlib, subprocess
R = pathlib.Path(__file__).resolve().parent.parent
css = re.search(r'css = """(.*?)"""', (R / 'temporada/montar_pdf.py').read_text(), re.S)[1].replace('../../engine3d', '../engine3d')
t = (R / 'temporada/roteiros/EP08_QUARTA_FEIRA_DE_CINZAS.md').read_text(); t = re.sub(r'\n\*\*\[', '  \n**[', t)
(R / 'ep08/roteiro_ep08.html').write_text(f'<!doctype html><html><head><meta charset="utf-8"><style>{css}.capa{{height:255mm}}.capa img{{margin-top:8mm}}h2,h3{{break-after:avoid}}tr{{break-inside:avoid}}.doc:last-child{{page-break-after:auto}}p{{line-height:1.6}}br+strong{{color:#b42a6a}}</style></head><body><div class="capa"><div class="t">QUARTA-FEIRA<br>DE CINZAS</div><div class="s">Episódio 8 · O FINAL<br>Roteiro completo · 10 minutos</div><img src="mapa_ep08.png"></div><div class="doc">{markdown.markdown(t, extensions=["tables"])}</div></body></html>')
subprocess.run(['node', str(R / 'ep08/pdf.cjs')], check=True); print('ok')
