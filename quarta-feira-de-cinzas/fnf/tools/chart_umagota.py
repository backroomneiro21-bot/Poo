# Charts da "Uma Gota" (Psych Engine 1.0, psych_v1) a partir de build/musica_umagota/notas.json
# Mesma regra das outras: cada palavra cantada vira uma seta; direção = altura dentro da frase.
# Easy / Normal / Hard diferentes. Notas "Gota" (azuis, a gota da cura) onde o pingo cai: ficam em todas as dificuldades.
# Notas com bend na voz viram notas seguradas (sustain), pra sentir a voz entortando.
# Eventos: "Nevoa" (densidade da névoa no caminho das setas, por seção), "Sinos" (os sinos da Basílica chamam a horda),
#          "Nuvem" (a névoa da cura desce sobre a horda), "Arco" (o arco-íris: luz da cura), "Fala" (legenda da Helena), zoom, Hey!
import json, os, sys
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
M = json.load(open(os.path.join(AQ, 'build', 'musica_umagota', 'notas.json')))
DEST = sys.argv[1]; os.makedirs(DEST, exist_ok=True)
STEP = M['step_ms']; NB = M['compassos']; cantor = M['cantor']; BEAT = STEP * 4; BAR = BEAT * 4
SEC = {n: (a, z) for n, a, z in M['secoes']}
def sec(b): return next(n for n, (a, z) in SEC.items() if a <= b < z)

def setas(lista):
    por_bar = {}
    for n in lista: por_bar.setdefault((n['bar'], n['quem']), []).append(n)
    for (b, q), ns in por_bar.items():
        alt = sorted(set(n['midi'] for n in ns)); k = len(alt)
        rank = {m: (min(3, round(i * 3 / (k - 1))) if k > 1 else 1 + b % 2) for i, m in enumerate(alt)}
        prev = None
        for n in ns:
            d = rank[n['midi']]
            if prev is not None and prev['midi'] == n['midi'] and n['step'] - prev['step'] <= 1: d = {0: 1, 1: 0, 2: 3, 3: 2}[prev['d']]
            n['d'] = d; prev = n
    return lista
def reduz(lista, dif):
    if dif == 'hard': return lista
    out = []; ult = {}
    for n in lista:
        q = n['quem']; u = ult.get(q)
        if dif == 'normal':
            if u and n['step'] - u['step'] == 1 and n['len'] == 1 and u['len'] == 1: continue
            if n['step'] % 2 == 1 and u and n['step'] - u['step'] < 2: continue
        else:
            if n['len'] < 3 and n['step'] % 4 not in (0, 2): continue
            if u and n['step'] - u['step'] < (2 if n['len'] >= 3 else 4) and n['step'] % 4 != 0: continue
            if u and n['step'] - u['step'] < 2: continue
        out.append(n); ult[q] = n
    tem = {(n['step'], n['quem']) for n in out}
    out += [n for n in lista if n.get('gota') and (n['step'], n['quem']) not in tem]   # as notas Gota nunca saem
    out.sort(key=lambda n: (n['step'], n['quem']))
    return out
# sem ninguém cantando (intro, "Eles CORREM", a ponte falada, fim) a câmera fica na Helena
for b in list(range(0, 4)) + [14, 15, 32, 33] + list(range(SEC['fim'][0], NB)): cantor.setdefault(str(b), 'K')

def secoes(lista):
    S = []
    for b in range(NB):
        q = cantor.get(str(b), 'B'); sn = []
        for n in lista:
            if n['bar'] != b: continue
            lane = n['d'] if n['quem'] == 'B' else n['d'] + 4
            sus = round((n['len'] - 1) * STEP - STEP * 0.25, 3) if n['len'] >= 3 or (n.get('bend') and n['len'] >= 2) else 0
            sn.append([round(n['t'], 3), lane, sus] + (['Gota'] if n.get('gota') else []))
        S.append({'sectionBeats': 4, 'sectionNotes': sn, 'mustHitSection': q == 'B', 'gfSection': False, 'altAnim': False})
    return S

ev = []
def e(t, nome, v1='', v2=''): ev.append([round(t, 3), [[nome, str(v1), str(v2)]]])
for t_, d_ in M['nevoa']: e(t_, 'Nevoa', d_, '')
for t_ in M['sinos']: e(t_, 'Sinos', '', '')
e(M['nuvem'], 'Nuvem', '', ''); e(M['arco'], 'Arco', '', '')
for f in M['falas']: e(f['t'], 'Fala', f['texto'], round(f['dur'] / 1000 + 0.6, 2))
for b in (SEC['refrao'][0], SEC['refrao2'][0], SEC['nuvem'][0], SEC['final'][0], SEC['arco'][0]): e(b * BAR, 'Hey!', 'GF', '0.6')
for b in (SEC['lab'][0], SEC['fim'][0]): e(b * BAR - BEAT * 0.25, 'Hey!', '', '0.8')
for b in list(range(*SEC['refrao'])) + list(range(*SEC['refrao2'])) + list(range(*SEC['nuvem'])) + list(range(*SEC['final'])) + list(range(*SEC['arco'])):
    for bt in ((0, 2) if sec(b) in ('refrao', 'refrao2', 'arco') else (0, 1, 2, 3)): e(b * BAR + bt * BEAT, 'Add Camera Zoom', '0.02' if bt % 2 == 0 else '0.012', '0.03')
e(SEC['nuvem'][0] * BAR, 'Screen Shake', '0.4, 0.006', '0.4, 0.004')
e(SEC['ponte'][0] * BAR, 'Set GF Speed', '2'); e(SEC['refrao2'][0] * BAR, 'Set GF Speed', '1')
ev.sort(key=lambda x: x[0])

base = setas([dict(n) for n in M['notas']])
VEL = {'easy': 2.3, 'normal': 2.7, 'hard': 3.2}; cont = {}
for dif, arq in [('easy', 'uma-gota-easy.json'), ('normal', 'uma-gota.json'), ('hard', 'uma-gota-hard.json')]:
    lst = reduz(base, dif)
    cont[dif] = {'bf': sum(n['quem'] == 'B' for n in lst), 'helena': sum(n['quem'] == 'K' for n in lst), 'gota': sum(bool(n.get('gota')) for n in lst)}
    json.dump({'song': 'Uma Gota', 'notes': secoes(lst), 'events': ev, 'bpm': M['bpm'], 'needsVoices': True, 'speed': VEL[dif], 'offset': 0,
               'player1': 'bf-qfc', 'player2': 'helena-qfc', 'gfVersion': 'gf-qfc', 'stage': 'passarela',
               'format': 'psych_v1', 'artist': 'Quarta-Feira de Cinzas', 'charter': 'QFC', 'generatedBy': 'tools/chart_umagota.py'},
              open(os.path.join(DEST, arq), 'w'), indent=1)
json.dump({'song': {'events': [], 'format': 'psych_v1'}}, open(os.path.join(DEST, 'events.json'), 'w'))
open(os.path.join(DEST, 'notetypes.txt'), 'w').write('Gota\n')
dur = (NB - 2) * BAR / 1000 + 3.2
print('charts Uma Gota ok', cont, '| notas/s hard: %.2f' % ((cont['hard']['bf'] + cont['hard']['helena']) / dur))
