# Charts da "Protocolo" (Psych Engine 1.0, psych_v1) a partir de build/musica_protocolo/notas.json
# Mesma regra da Rapidinho: cada sílaba cantada vira uma seta; direção = altura dentro da frase.
# Easy / Normal / Hard diferentes. Notas "Apito" (vermelhas e brancas) onde toca o apito de bombeiro: ficam em
# todas as dificuldades e, se errar, perde muita vida (é o protocolo).
# Eventos: "Sirene" (a tela pisca vermelho e azul no tempo), "Aviso" (texto grande + zoom: "TODO MUNDO DE CINTO!"), zoom, Hey!
import json, os, sys
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
M = json.load(open(os.path.join(AQ, 'build', 'musica_protocolo', 'notas.json')))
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
    # as notas de apito nunca saem (é a mecânica da música)
    tem = {(n['step'], n['quem']) for n in out}
    out += [n for n in lista if n.get('apito') and (n['step'], n['quem']) not in tem]
    out.sort(key=lambda n: (n['step'], n['quem']))
    return out
def apito(n): return bool(n.get('apito'))
# sem ninguém cantando (intro, a parada do cinto, fim) a câmera fica no Baltazar, que é quem fala
for b in list(range(0, 4)) + [32, 33, 66, 67]: cantor.setdefault(str(b), 'K')

def secoes(lista):
    S = []
    for b in range(NB):
        q = cantor.get(str(b), 'B'); sn = []
        for n in lista:
            if n['bar'] != b: continue
            lane = n['d'] if n['quem'] == 'B' else n['d'] + 4
            sus = round((n['len'] - 1) * STEP - STEP * 0.25, 3) if n['len'] >= 3 or (n.get('bend') and n['len'] >= 2) else 0
            sn.append([round(n['t'], 3), lane, sus] + (['Apito'] if apito(n) else []))
        S.append({'sectionBeats': 4, 'sectionNotes': sn, 'mustHitSection': q == 'B', 'gfSection': False, 'altAnim': False})
    return S

ev = []
def e(t, nome, v1='', v2=''): ev.append([round(t, 3), [[nome, str(v1), str(v2)]]])
for a_, z_ in M['sirenes']: e(a_, 'Sirene', round((z_ - a_) / 1000, 3), '')
AV = {'Ninguem. Faz. Barulho.': 'NINGUEM. FAZ. BARULHO.', 'Todo mundo de cinto.': 'TODO MUNDO DE CINTO!', 'Isso vai pro relatorio.': 'ISSO VAI PRO RELATORIO.'}
for f in M['falas']: e(f['t'], 'Aviso', AV[f['texto']], round(f['dur'] / 1000 + 0.4, 2))
for b in (16, 34, 46, 58): e(b * BAR, 'Hey!', 'GF', '0.6')
for b in (24, 42, 66): e(b * BAR - BEAT * 0.25, 'Hey!', '', '0.8')
for b in list(range(16, 24)) + list(range(34, 42)) + list(range(46, 66)):
    for bt in (0, 2): e(b * BAR + bt * BEAT, 'Add Camera Zoom', '0.02', '0.035')
e(46 * BAR, 'Screen Shake', '0.4, 0.008', '0.4, 0.006')
e(42 * BAR, 'Set GF Speed', '2'); e(46 * BAR, 'Set GF Speed', '1')
ev.sort(key=lambda x: x[0])

base = setas([dict(n) for n in M['notas']])
VEL = {'easy': 2.1, 'normal': 2.5, 'hard': 3.0}; cont = {}
for dif, arq in [('easy', 'protocolo-easy.json'), ('normal', 'protocolo.json'), ('hard', 'protocolo-hard.json')]:
    lst = reduz(base, dif)
    cont[dif] = {'bf': sum(n['quem'] == 'B' for n in lst), 'baltazar': sum(n['quem'] == 'K' for n in lst), 'apito': sum(apito(n) for n in lst)}
    json.dump({'song': 'Protocolo', 'notes': secoes(lst), 'events': ev, 'bpm': M['bpm'], 'needsVoices': True, 'speed': VEL[dif], 'offset': 0,
               'player1': 'bf-qfc', 'player2': 'baltazar-qfc', 'gfVersion': 'gf-qfc', 'stage': 'avenida-brasil',
               'format': 'psych_v1', 'artist': 'Quarta-Feira de Cinzas', 'charter': 'QFC', 'generatedBy': 'tools/chart_protocolo.py'},
              open(os.path.join(DEST, arq), 'w'), indent=1)
json.dump({'song': {'events': [], 'format': 'psych_v1'}}, open(os.path.join(DEST, 'events.json'), 'w'))
open(os.path.join(DEST, 'notetypes.txt'), 'w').write('Apito\n')
print('charts Protocolo ok', cont)
