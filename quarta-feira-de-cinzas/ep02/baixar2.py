# baixa as falas do Ep.2: python3 baixar.py <status.json>  (mapa sessão→fala em sessoes.json)
import json, re, sys, subprocess, os
D = os.path.dirname(os.path.abspath(__file__))
SESS = json.load(open(os.path.join(D, sys.argv[2] if len(sys.argv)>2 else 'sessoes.json')))
txt = open(sys.argv[1]).read()
try: d = json.loads(txt)
except Exception: d = json.loads(json.loads(txt)[0]['text'])
if isinstance(d, list): d = json.loads(d[0]['text'])
print('completed', d.get('all_completed'), 'fail', d.get('has_failures'))
for g in d['generation_links']:
    u = g['fallback_download_url']; sid = re.search(r'content_generation/([^/]+)/', u).group(1)
    lid = SESS.get(sid)
    if not lid: print('?', sid); continue
    p = os.path.join(D, sys.argv[3] if len(sys.argv)>3 else 'vozes', lid + '.mp3')
    if os.path.exists(p) and os.path.getsize(p) > 1000: continue
    subprocess.run(['curl', '-sS', '-o', p, u], check=True); print('ok', lid, os.path.getsize(p))
