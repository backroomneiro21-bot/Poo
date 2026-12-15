# baixa as falas geradas: python3 baixar.py <saida_do_status.json>
import json, re, sys, subprocess, os
SESS = {'lT3vFYYLj7uXzOsk2vjc':'t01','mSJDJzXPnOnOTiaQkVke':'t02','8LwVMwuuv1i6DD7oQ8C4':'k01','lrVWIpZhVZZ04ZTf9C3J':'n02',
 'bw5D7Wfnjx1aDbOnGwUD':'h01','lZjNKjeHqQzZxRDhkU64':'n03','bjzA5HC95N0PHIqrWiId':'h02','mtDjyMIi1O3gIrA0MMlq':'t03',
 'cF6oGJ0g1QfNekAtLmfn':'b01','MmpRdu1VLeQzMYduhzR0':'b02','SwK53Vs0lLbRBU8Gpfua':'h03','NE3QKNUQp0pOd0VCvTTS':'t04',
 'YAJp6dex9ivTig1FLlOq':'k02','kGCyZPjgrcRJBuJSqik4':'h04','8YJRW6lsMGDgdUUVTtMS':'t05','5pspkJA9frKJyom9jUig':'f01',
 '40LRYnyWW9XLrbfibZLP':'f02','RgvGooLE49JPDWiKYCTE':'h05','hgDvPjSnQkQkqrrBWJCf':'t06','cOTRCQArFjvbSuC62bhJ':'t07',
 'JrqWkqGfJZTmbvqzsRKT':'k03','c9iD7SVC4TiZmB0HtnWu':'t08','Z6Zf7gPaqyheEgUeR6b9':'h06','K2Bk8Hb372ZDNx4BsUTt':'t09',
 'fcpPGSLJZNkvtxeqw51F':'h07','IzzfR0folSaiIOTRkX8z':'k04'}
SESS.update(json.loads(os.environ.get('EXTRA', '{}')))
txt = open(sys.argv[1]).read()
try: d = json.loads(txt)
except Exception: d = json.loads(json.loads(txt)[0]['text']) if txt.startswith('[') else None
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vozes')
for g in d['generation_links']:
    u = g['fallback_download_url']; sid = re.search(r'content_generation/([^/]+)/', u).group(1)
    lid = SESS.get(sid)
    if not lid: print('?', sid); continue
    p = os.path.join(out, lid + '.mp3')
    if os.path.exists(p): continue
    subprocess.run(['curl', '-sS', '-o', p, u], check=True); print('ok', lid)
