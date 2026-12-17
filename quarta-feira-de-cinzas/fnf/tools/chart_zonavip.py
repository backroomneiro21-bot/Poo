# Charts da "Zona VIP" (música 7, a final; Psych Engine 1.0, psych_v1) a partir de build/musica_zonavip/notas.json
# Mesma regra das outras: cada sílaba cantada vira uma seta; direção = altura dentro do compasso.
# - o jingle é em 3/4: esses compassos têm sectionBeats = 3; a fase 3 é em tercinas (12/8): os tempos são os da música
# - Easy ~45% / Normal ~70% / Hard 100%, sempre na mesma melodia
# - notas "Spray" (verdes) nas notas do Valdo em que ele borrifa o ZUMBI ZERO: ficam em todas as dificuldades
# - notas "Pix Falso" (douradas, com R$) no lado do BF: NÃO pode apertar (−R$ 9.999). Ficam nos buracos entre as notas do BF
#   (e no Hard, às vezes junto com uma nota de verdade, em outra seta)
# - notas com bend na voz viram notas seguradas (sustain)
# Eventos: "ZV" (ação das cutscenes e das mecânicas: corte, trinca, apagão, tom, final, ...), "Fala" (legenda), zoom, Hey!
import json, os, sys, random
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
M = json.load(open(os.path.join(AQ, 'build', 'musica_zonavip', 'notas.json')))
DEST = sys.argv[1]; os.makedirs(DEST, exist_ok=True)
BEAT = M['beat_ms']; STEP = BEAT / 4; NB = M['compassos']; cantor = M['cantor']
SEC = {n: (a, z) for n, a, z in M['secoes']}
def sec(b): return next(n for n, (a, z) in SEC.items() if a <= b < z)
INI = [c[3] * BEAT for c in NB]          # início de cada compasso (ms)
TEMPOS = [c[1] for c in NB]              # 3 (jingle) ou 4

def setas(lista):
    por_bar = {}
    for n in lista: por_bar.setdefault((n['bar'], n['quem']), []).append(n)
    for (b, q), ns in por_bar.items():
        alt = sorted(set(n['midi'] for n in ns)); k = len(alt)
        rank = {m: (min(3, round(i * 3 / (k - 1))) if k > 1 else 1 + b % 2) for i, m in enumerate(alt)}
        prev = None
        for n in ns:
            d = rank[n['midi']]
            if prev is not None and prev['midi'] == n['midi'] and n['beat'] - prev['beat'] <= 0.34: d = {0: 1, 1: 0, 2: 3, 3: 2}[prev['d']]
            n['d'] = d; prev = n
    return lista
def grade(n, q): return abs(n['beat'] * q - round(n['beat'] * q)) < 1e-3
def reduz(lista, dif):
    if dif == 'hard': return list(lista)
    out = []; ult = {}
    for n in lista:
        q = n['quem']; u = ult.get(q); gap = n['beat'] - u['beat'] if u else 9; trc = NB[n['bar']][2] == 3
        if dif == 'normal':
            if gap < 0.3: continue
            if not trc and gap < 0.5 and not grade(n, 2): continue
            if trc and gap < 0.6 and not grade(n, 1): continue
            if not trc and gap < 0.75 and grade(n, 4) and not grade(n, 2) and n['len'] < 2: continue
        else:
            if gap < 0.9 and not (n['len'] >= 4 and gap >= 0.5): continue
            if not grade(n, 2) and n['len'] < 3: continue
        out.append(n); ult[q] = n
    tem = {(n['beat'], n['quem']) for n in out}
    out += [n for n in lista if n.get('spray') and (n['beat'], n['quem']) not in tem]   # as notas Spray nunca saem
    out.sort(key=lambda n: (n['beat'], n['quem']))
    return out

# ---- Pix Falso: nos buracos entre as notas do BF (nunca em cima de uma nota segurada) ----
PROB = {'fase1': 0.3, 'fase2': 0.5, 'fase3': 0.4, 'fase4': 0.45, 'climax': 0.4}
POR_DIF = {'easy': 0.11, 'normal': 0.45, 'hard': 1.0}
def pix(lista, dif):
    rg = random.Random(31); bs = [n for n in lista if n['quem'] == 'B']; out = []
    for a, b in zip(bs, bs[1:]):
        s = sec(a['bar']); p = PROB.get(s, 0)
        if a['bar'] < 16 or not p or b['bar'] != a['bar'] and cantor.get(str(b['bar'])) != 'B': continue
        fim_a = a['beat'] + max(a['len'], 1) / 4
        gap = b['beat'] - fim_a
        if gap < 0.5: continue
        r = rg.random(); r2 = rg.random()
        if r > p * POR_DIF[dif]: continue
        un = 3 if NB[a['bar']][2] == 3 else 4
        bt = fim_a + gap / 2; bt = round(bt * un) / un
        if bt - fim_a < 0.24 or b['beat'] - bt < 0.24: continue
        lanes = [l for l in range(4) if l not in (a['d'], b['d'])]
        bar = max(k for k in range(len(NB)) if NB[k][3] <= bt)
        out.append({'quem': 'P', 'bar': bar, 'beat': bt, 'd': lanes[int(r2 * len(lanes))], 'len': 1, 't': bt * BEAT})
    if dif == 'hard':   # às vezes junto com uma nota de verdade (outra seta), nas partes mais pesadas
        for n in bs:
            if sec(n['bar']) in ('fase4', 'climax') and n['len'] <= 2 and rg.random() < 0.07:
                out.append({'quem': 'P', 'bar': n['bar'], 'beat': n['beat'], 'd': (n['d'] + 2) % 4, 'len': 1, 't': n['t']})
    return out

for b in range(len(NB)):   # sem ninguém cantando (intro, os cortes, o fim) a câmera fica no Valdo
    cantor.setdefault(str(b), 'V')

def secoes(lista):
    S = []
    for b in range(len(NB)):
        q = cantor.get(str(b), 'V'); sn = []
        for n in lista:
            if n['bar'] != b: continue
            if n['quem'] == 'P': sn.append([round(n['t'], 3), n['d'], 0, 'Pix Falso']); continue
            lane = n['d'] if n['quem'] == 'B' else n['d'] + 4
            sus = round((n['len'] - 1) * STEP - STEP * 0.25, 3) if n['len'] >= 3 or (n.get('bend') and n['len'] >= 2) else 0
            sn.append([round(n['t'], 3), lane, sus] + (['Spray'] if n.get('spray') else []))
        S.append({'sectionBeats': TEMPOS[b], 'sectionNotes': sn, 'mustHitSection': q == 'B', 'gfSection': False, 'altAnim': False})
    return S

ev = []
def e(t, nome, v1='', v2=''): ev.append([round(t, 3), [[nome, str(v1), str(v2)]]])
for t_, acao, val in M['eventos']: e(t_, 'ZV', acao, val)
e(M['som'][0], 'ZV', 'dreno', 'on'); e(M['som'][1], 'ZV', 'dreno', 'off')
for s_ in ('jingle', 'fase1', 'fase2', 'fase3', 'fase4', 'climax', 'fim'): e(INI[SEC[s_][0]], 'ZV', 'secao', s_)
QUEM = {'valdo': 'COACH VALDO', 'toninho': 'TONINHO', 'zefa': 'VO ZEFA', 'mari': 'MARI'}
falas = [dict(f) for f in M['falas']] + [{'texto': 'Bem-vindo a Zona VIP!', 'quem': 'valdo', 't': INI[12], 'dur': 1800},
                                          {'texto': 'Pix! Pix! Pix-Pix!', 'quem': 'valdo', 't': INI[40], 'dur': 2400}]
for f in falas: e(f['t'], 'Fala', QUEM[f['quem']] + ': ' + f['texto'].replace('à', 'a').replace('ã', 'a').replace('é', 'e').replace('á', 'a'), round(f['dur'] / 1000 + 0.5, 2))
for s_ in ('fase1', 'fase2', 'fase3', 'fase4'): e(INI[SEC[s_][0]], 'Hey!', 'GF', '0.6')
e(INI[SEC['climax'][0]], 'Hey!', '', '0.8')
ZOOM = {'fase1': (0, 2), 'fase2': (0, 1, 2, 3), 'fase3': (0, 2), 'fase4': (0, 1, 2, 3), 'climax': (0, 1, 2, 3)}
for b in range(len(NB)):
    s_ = sec(b)
    if s_ not in ZOOM or (s_ == 'fase1' and b < 14): continue
    for bt in ZOOM[s_]: e(INI[b] + bt * BEAT, 'Add Camera Zoom', '0.025' if bt == 0 else '0.012', '0.03' if s_ in ('fase4', 'climax') else '0.02')
e(INI[SEC['climax'][0]], 'Screen Shake', '0.6, 0.006', '0.6, 0.004')
e(INI[SEC['fase3'][0]], 'Set GF Speed', '2'); e(INI[SEC['fase4'][0]], 'Set GF Speed', '1')
ev.sort(key=lambda x: x[0])

base = setas([dict(n) for n in M['notas']])
VEL = {'easy': 2.4, 'normal': 2.8, 'hard': 3.3}; cont = {}
for dif, arq in [('easy', 'zona-vip-easy.json'), ('normal', 'zona-vip.json'), ('hard', 'zona-vip-hard.json')]:
    lst = reduz(base, dif); px = pix(lst, dif)
    cont[dif] = {'bf': sum(n['quem'] == 'B' for n in lst), 'valdo': sum(n['quem'] == 'V' for n in lst), 'spray': sum(bool(n.get('spray')) for n in lst), 'pix': len(px)}
    json.dump({'song': 'Zona VIP', 'notes': secoes(sorted(lst + px, key=lambda n: (n['beat'], n['quem']))), 'events': ev, 'bpm': M['bpm'], 'needsVoices': True, 'speed': VEL[dif], 'offset': 0,
               'player1': 'bf-qfc', 'player2': 'valdo-qfc', 'gfVersion': 'gf-vip', 'stage': 'zonavip',
               'format': 'psych_v1', 'artist': 'Quarta-Feira de Cinzas', 'charter': 'QFC', 'generatedBy': 'tools/chart_zonavip.py'},
              open(os.path.join(DEST, arq), 'w'), indent=1)
json.dump({'song': {'events': [], 'format': 'psych_v1'}}, open(os.path.join(DEST, 'events.json'), 'w'))
open(os.path.join(DEST, 'notetypes.txt'), 'w').write('Pix Falso\nSpray\n')
dur = M['dur_ms'] / 1000
tot = {d: c['bf'] + c['valdo'] for d, c in cont.items()}
print('charts Zona VIP ok', cont, '| notas/s hard: %.2f | normal %.0f%% easy %.0f%%' % (tot['hard'] / dur, 100 * tot['normal'] / tot['hard'], 100 * tot['easy'] / tot['hard']))
if '-v' in sys.argv:
    for s_, (a, z) in SEC.items():
        r = {d: sum(1 for n in reduz(base, d) if a <= n['bar'] < z) for d in ('easy', 'normal', 'hard')}
        if r['hard']: print(f'  {s_:7s} hard {r["hard"]:4d}  normal {100 * r["normal"] / r["hard"]:3.0f}%  easy {100 * r["easy"] / r["hard"]:3.0f}%')
