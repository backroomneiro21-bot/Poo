# baixa as falas do Ep. 4 geradas no ElevenLabs (v4)
# uso: python3 baixar.py <status1.json> [status2.json ...]
# sessoes.json (v4) -> vozes/<id>.mp3 ; sessoes_v3.json (reserva v3) -> vozes_v3/<id>.mp3
import json, re, sys, subprocess, os
D = os.path.dirname(os.path.abspath(__file__))
MAPAS = [(json.load(open(os.path.join(D, 'sessoes.json'))), 'vozes')]
if os.path.exists(os.path.join(D, 'sfx_sessoes.json')): MAPAS.append((json.load(open(os.path.join(D, 'sfx_sessoes.json'))), 'sfx'))
def ler(p):
    t = open(p).read()
    d = json.loads(t)
    if isinstance(d, list): d = json.loads(d[0]['text'])
    return d
pend = 0
for arq in sys.argv[1:]:
    d = ler(arq)
    print(arq[-30:], 'completed', d.get('all_completed'), 'fail', d.get('has_failures'))
    for g in d.get('generation_links', []):
        u = g['fallback_download_url']
        sid = re.search(r'content_generation/([^/]+)/', u).group(1)
        for mapa, pasta in MAPAS:
            if sid in mapa:
                os.makedirs(os.path.join(D, pasta), exist_ok=True)
                p = os.path.join(D, pasta, mapa[sid] + '.mp3')
                if os.path.exists(p) and os.path.getsize(p) > 1000: break
                subprocess.run(['curl', '-sS', '-o', p, u], check=True)
                print('ok', pasta, mapa[sid], os.path.getsize(p)); break
        else: print('?', sid)
