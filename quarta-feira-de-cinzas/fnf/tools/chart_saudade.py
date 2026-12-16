# Charts da "Saudade" (Psych Engine 1.0, psych_v1) a partir de build/musica_saudade/notas.json
# Mesma regra da Rapidinho: cada sílaba cantada vira uma seta; direção = altura dentro da frase.
# Easy / Normal / Hard diferentes. Notas "Buzina" (laranja) onde a buzina do bitrem toca: ficam em todas as dificuldades.
# Notas com bend na voz (sobe/cai/onda/desliza) viram notas seguradas (sustain), pra sentir a voz entortando.
# Eventos: "Curva" (a interface inclina: graus, segundos), "Buzina" (aviso "BUZINA!" 1 tempo antes),
#          "Radio" (legenda da fala da Mari no rádio PX), zoom, Hey!
import json, os, sys
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
M = json.load(open(os.path.join(AQ, 'build', 'musica_saudade', 'notas.json')))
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
    # as notas de buzina nunca saem (é a mecânica da música)
    tem = {(n['step'], n['quem']) for n in out}
    out += [n for n in lista if n.get('buzina') and (n['step'], n['quem']) not in tem]
    out.sort(key=lambda n: (n['step'], n['quem']))
    return out
def buzina(n): return bool(n.get('buzina'))
# sem ninguém cantando (intro, "Segura, Brasil!", a ponte falada, fim) a câmera fica na Mari, que é quem fala no rádio
for b in list(range(0, 4)) + [15, 32, 33, 64, 65]: cantor.setdefault(str(b), 'K')

def secoes(lista):
    S = []
    for b in range(NB):
        q = cantor.get(str(b), 'B'); sn = []
        for n in lista:
            if n['bar'] != b: continue
            lane = n['d'] if n['quem'] == 'B' else n['d'] + 4
            sus = round((n['len'] - 1) * STEP - STEP * 0.25, 3) if n['len'] >= 3 or (n.get('bend') and n['len'] >= 2) else 0
            sn.append([round(n['t'], 3), lane, sus] + (['Buzina'] if buzina(n) else []))
        S.append({'sectionBeats': 4, 'sectionNotes': sn, 'mustHitSection': q == 'B', 'gfSection': False, 'altAnim': False})
    return S

ev = []
def e(t, nome, v1='', v2=''): ev.append([round(t, 3), [[nome, str(v1), str(v2)]]])
for a_, z_, gr in M['curvas']: e(a_, 'Curva', gr, round((z_ - a_) / 1000, 3))
for stp in M['buzinas']: e(stp * STEP - BEAT, 'Buzina', round(BEAT / 1000, 3), '')
LEG = {'Cambio, Dutra. Aqui e a Rainha.': 'Cambio, Dutra. Aqui e a Rainha.', 'Segura, Brasil!': 'SEGURA, BRASIL!',
       'Foi por isso que eu batizei ela de Saudade.': 'Foi por isso que eu batizei ela de Saudade.', 'Cambio.': 'Cambio.'}
for f in M['falas']: e(f['t'], 'Radio', LEG[f['texto']], round(f['dur'] / 1000 + 0.5, 2))
for b in (16, 36, 44, 56): e(b * BAR, 'Hey!', 'GF', '0.6')
for b in (24, 34, 64): e(b * BAR - BEAT * 0.25, 'Hey!', '', '0.8')
for b in list(range(16, 24)) + list(range(36, 44)) + list(range(44, 64)):
    for bt in ((0, 2) if b < 44 or b >= 56 else (0, 1, 2, 3)): e(b * BAR + bt * BEAT, 'Add Camera Zoom', '0.02' if bt % 2 == 0 else '0.012', '0.03')
e(44 * BAR, 'Screen Shake', '0.4, 0.008', '0.4, 0.006')
e(32 * BAR, 'Set GF Speed', '2'); e(36 * BAR, 'Set GF Speed', '1')
ev.sort(key=lambda x: x[0])

base = setas([dict(n) for n in M['notas']])
VEL = {'easy': 2.1, 'normal': 2.5, 'hard': 3.0}; cont = {}
for dif, arq in [('easy', 'saudade-easy.json'), ('normal', 'saudade.json'), ('hard', 'saudade-hard.json')]:
    lst = reduz(base, dif)
    cont[dif] = {'bf': sum(n['quem'] == 'B' for n in lst), 'mari': sum(n['quem'] == 'K' for n in lst), 'buzina': sum(buzina(n) for n in lst)}
    json.dump({'song': 'Saudade', 'notes': secoes(lst), 'events': ev, 'bpm': M['bpm'], 'needsVoices': True, 'speed': VEL[dif], 'offset': 0,
               'player1': 'bf-qfc', 'player2': 'mari-qfc', 'gfVersion': 'gf-qfc', 'stage': 'serra-das-araras',
               'format': 'psych_v1', 'artist': 'Quarta-Feira de Cinzas', 'charter': 'QFC', 'generatedBy': 'tools/chart_saudade.py'},
              open(os.path.join(DEST, arq), 'w'), indent=1)
json.dump({'song': {'events': [], 'format': 'psych_v1'}}, open(os.path.join(DEST, 'events.json'), 'w'))
open(os.path.join(DEST, 'notetypes.txt'), 'w').write('Buzina\n')
print('charts Saudade ok', cont)
