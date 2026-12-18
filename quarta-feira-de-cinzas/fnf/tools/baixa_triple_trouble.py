# baixa o que a música secreta Triple Trouble usa, direto do GameBanana (fica em fontes/triple_trouble/, fora do git):
#   - MIDI "Triple Trouble MIDI (for covers)" de HowToAvenge101 (gamebanana.com/tools/7838): uma faixa por cantor
#     (tails, boyfriend, sonic.exe, knuckles, eggman) + "this square wave part.mp3" (o trecho de onda quadrada do Sonic.exe)
#   - do port pro Psych Engine de AudreyTheStarlight (gamebanana.com/mods/344767): Inst.ogg, Voices.ogg e o chart.
#     O port é um Psych Engine inteiro (338 MB): com o remotezip (leitura por partes) só esses arquivos são baixados.
# Música original: VS Sonic.exe (MarStarBro, UpTaunt, Vania, Madzilla). python3 tools/baixa_triple_trouble.py
import os, io, zipfile, shutil, urllib.request
from remotezip import RemoteZip
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = os.path.join(AQ, 'fontes', 'triple_trouble'); os.makedirs(OUT, exist_ok=True)
z = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen('https://gamebanana.com/dl/719183').read()))
for n in z.namelist():
    if n.endswith(('.mid', '.mp3', '.txt')): open(os.path.join(OUT, os.path.basename(n)), 'wb').write(z.read(n))
url = urllib.request.urlopen(urllib.request.Request('https://gamebanana.com/dl/714529', method='HEAD')).url
with RemoteZip(url) as rz:
    for src, dst in [('PsychEngine/mods/songs/triple-trouble/Inst.ogg', 'Inst.ogg'), ('PsychEngine/mods/songs/triple-trouble/Voices.ogg', 'Voices.ogg'),
                     ('PsychEngine/mods/data/triple-trouble/triple-trouble.json', 'triple-trouble.json')]:
        with rz.open(src) as f, open(os.path.join(OUT, dst), 'wb') as g: shutil.copyfileobj(f, g)
print('ok', sorted(os.listdir(OUT)))
