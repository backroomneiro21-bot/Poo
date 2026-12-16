# Gera os charts da "Rapidinho" (Psych Engine 1.0, formato psych_v1) a partir da melodia cantada (notas.json)
# Cada sílaba cantada vira uma seta (como no FNF). Direção = altura da nota dentro da frase:
# mais grave -> mais aguda = ESQUERDA, BAIXO, CIMA, DIREITA; notas repetidas em 16ª alternam de seta.
# Easy / Normal / Hard são charts diferentes (densidade e velocidade).
import json, os, sys
AQUI = os.path.dirname(__file__)
M = json.load(open(os.path.join(AQUI, '..', 'build', 'musica', 'notas.json')))
DEST = sys.argv[1] if len(sys.argv) > 1 else os.path.join(AQUI, '..', 'build', 'mod', 'data', 'rapidinho')
os.makedirs(DEST, exist_ok=True)
STEP = M['step_ms']; NB = M['compassos']; notas = M['notas']; cantor = M['cantor']
ORDEM = [0, 1, 2, 3]  # do grave pro agudo: LEFT, DOWN, UP, RIGHT

def setas(lista):
    """atribui direção por compasso (frase) de cada cantor"""
    por_bar = {}
    for n in lista: por_bar.setdefault(n['bar'], []).append(n)
    for b, ns in por_bar.items():
        alt = sorted(set(n['midi'] for n in ns)); k = len(alt)
        rank = {m: (ORDEM[min(3, round(i * 3 / (k - 1)))] if k > 1 else ORDEM[1 + b % 2]) for i, m in enumerate(alt)}
        prev = None
        for n in ns:
            d = rank[n['midi']]
            if prev is not None and prev['midi'] == n['midi'] and n['step'] - prev['step'] <= 1:
                d = {0: 1, 1: 0, 2: 3, 3: 2}[prev['d']]  # 16ª repetida: troca pra seta vizinha
            n['d'] = d; prev = n
    return lista

def reduz(lista, dif):
    if dif == 'hard': return lista
    out = []; ult = {}
    for n in lista:
        q = n['quem']; u = ult.get(q)
        if dif == 'normal':
            if u and n['step'] - u['step'] == 1 and n['len'] == 1 and u['len'] == 1: continue  # tira a 2ª da dupla de 16ª
            if n['step'] % 2 == 1 and u and n['step'] - u['step'] < 2: continue
        else:  # easy: no máximo uma seta por meia batida, prioriza tempo forte e notas longas
            if n['len'] < 3 and n['step'] % 4 not in (0, 2): continue
            if u and n['step'] - u['step'] < (2 if n['len'] >= 3 else 4) and n['step'] % 4 != 0: continue
            if u and n['step'] - u['step'] < 2: continue
        out.append(n); ult[q] = n
    return out

def secoes(lista):
    S = []
    for b in range(NB):
        q = cantor.get(str(b), 'B' if b >= 56 else 'T')
        sn = []
        for n in lista:
            if n['bar'] != b: continue
            lane = n['d'] if n['quem'] == 'B' else n['d'] + 4  # psych_v1: 0-3 = jogador (BF), 4-7 = oponente
            sus = round((n['len'] - 1) * STEP - STEP * 0.25, 3) if n['len'] >= 3 or (n.get('bend') and n['len'] >= 2) else 0
            sn.append([round(n['t'], 3), lane, sus])
        S.append({'sectionBeats': 4, 'sectionNotes': sn, 'mustHitSection': q == 'B', 'gfSection': False, 'altAnim': False})
    return S

base = setas([dict(n) for n in notas])
VEL = {'easy': 1.9, 'normal': 2.3, 'hard': 2.7}
contagem = {}
for dif, arq in [('easy', 'rapidinho-easy.json'), ('normal', 'rapidinho.json'), ('hard', 'rapidinho-hard.json')]:
    lst = reduz(base, dif)
    contagem[dif] = {'bf': sum(1 for n in lst if n['quem'] == 'B'), 'toninho': sum(1 for n in lst if n['quem'] == 'T')}
    song = {'song': 'Rapidinho', 'notes': secoes(lst), 'events': [], 'bpm': 130, 'needsVoices': True, 'speed': VEL[dif], 'offset': 0,
            'player1': 'bf-qfc', 'player2': 'toninho-qfc', 'gfVersion': 'gf-qfc', 'stage': 'rua-da-folia',
            'format': 'psych_v1', 'artist': 'Quarta-Feira de Cinzas', 'charter': 'QFC', 'generatedBy': 'tools/chart.py'}
    json.dump(song, open(os.path.join(DEST, arq), 'w'), indent=1)

# eventos (iguais para as três dificuldades)
BEAT = STEP * 4; BAR = BEAT * 4
ev = []
def e(t, nome, v1='', v2=''): ev.append([round(t, 3), [[nome, str(v1), str(v2)]]])
for b in (22, 39, 56): e(b * BAR - BEAT * 0.25 if b != 56 else b * BAR, 'Hey!', '', '0.8')
e(38 * BAR, 'Hey!', 'GF', '0.8')
for b in list(range(14, 22)) + list(range(30, 38)) + list(range(40, 56)):
    for bt in (0, 2): e(b * BAR + bt * BEAT, 'Add Camera Zoom', '0.02', '0.035')
e(40 * BAR, 'Screen Shake', '0.5, 0.01', '0.5, 0.008')
e(38 * BAR, 'Set GF Speed', '2'); e(40 * BAR, 'Set GF Speed', '1')
ev.sort(key=lambda x: x[0])
json.dump({'song': {'events': ev, 'format': 'psych_v1'}}, open(os.path.join(DEST, 'events.json'), 'w'), indent=1)
json.dump(contagem, open(os.path.join(AQUI, '..', 'build', 'musica', 'contagem.json'), 'w'))
print('charts ok', contagem)
