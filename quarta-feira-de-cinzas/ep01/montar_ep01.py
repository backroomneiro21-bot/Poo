# Ep. 1 "Bloco dos Mortos": monta a linha do tempo (timeline.json) e a trilha de áudio (audio.wav)
# a partir das falas (vozes/*.mp3), dos fundos do Blender (plates/) e da lista de planos abaixo.
# uso: python3 montar_ep01.py      depois: node ../engine/episodio.mjs ep01   (render) e python3 montar_ep01.py --final
import json, os, re, subprocess, sys, math
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI)
FPS, SR = 30, 48000
FALAS = {f[0]: f for f in json.load(open(os.path.join(AQUI, 'falas.json')))}
FALAS['n01'] = ['n01', 'V1', 'NARRADOR', 'No Brasil, dizem que o ano só começa depois do Carnaval. [pause] Esse ano... ele quase não começou.']
FALAS['t10'] = ['t10', 'V3', 'TONINHO', '[laughs] Pedido aceito. Tempo estimado: fim do mundo. Bora, bora, bora, que o gelo tá acabando!']
QUEM = {'t': ('toninho', 'TONINHO', '#f2a81d'), 'h': ('helena', 'DRA. HELENA', '#c76b8f'), 'k': ('kaique', 'KAÍQUE', '#6c4fd6'),
        'n': (None, 'NARRADOR', '#2b2b2b'), 'b': ('baltazar', 'SGT. BALTAZAR', '#c8322b'), 'f': ('zefa', 'VÓ ZEFA', '#2f8fd0')}

# ---------- áudio das falas: normaliza (-14 LUFS), mede duração e envelope (boca) ----------
CACHE = os.path.join(AQUI, 'cache'); os.makedirs(CACHE, exist_ok=True)
def carregar(id_):
    src = os.path.join(AQUI, 'vozes', id_ + '.mp3'); wav = os.path.join(CACHE, id_ + '.wav')
    if not os.path.exists(src):
        n = int(SR * max(1.5, len(re.sub(r'\[[^\]]*\]', '', FALAS[id_][3])) / 14.0)); return np.zeros(n, np.float32), True
    if not os.path.exists(wav) or os.path.getmtime(wav) < os.path.getmtime(src):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), '-ac', '1', wav], check=True)
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32)
    return a.copy(), False
def lerarq(p, gain=1.0):
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32)
    return a.copy() * gain
AUD = {}
def fala(id_):
    if id_ not in AUD: AUD[id_] = carregar(id_)
    return AUD[id_]
def dur(id_): return len(fala(id_)[0]) / SR
def envelope(a):
    hop = SR // FPS; n = len(a) // hop + 1; e = np.zeros(n)
    for i in range(n): seg = a[i * hop:(i + 1) * hop]; e[i] = np.sqrt(np.mean(seg ** 2)) if len(seg) else 0
    m = np.percentile(e[e > 0], 95) if np.any(e > 0) else 1; return [round(float(min(1, x / (m + 1e-9))), 2) for x in e]

# ---------- personagens (posições no mundo do Blender, em metros) ----------
def A(id_, cast, pos, **k): d = {'id': id_, 'cast': cast, 'pos': pos}; d.update(k); return d
TON = lambda pos, **k: A('toninho', 'toninho', pos, **k)
HEL = lambda pos, **k: A('helena', 'helena', pos, **k)
BAL = lambda pos, **k: A('baltazar', 'baltazar', pos, **k)
ZEF = lambda pos, **k: A('zefa', 'zefa', pos, **k)
KAI = lambda pos, **k: A('kaique', 'kaique', pos, **k)

# ---------- lista de planos ----------
# lines: falas em sequência (gap entre elas); pre/post: segundos antes/depois; keys: mudanças de expressão ("id+segundos")
SHOTS = [
 dict(name='abertura', type='frames', frame0=0, dur=11.8, audio=[('n01', 0.5)], music=('bat', 0.30),
      caps=[(0.5, 4.1, 'No Brasil, dizem que o ano só começa depois do Carnaval.', 'n'), (6.0, 7.5, 'Esse ano...', 'n'), (8.1, 10.3, '...ele quase não começou.', 'n')]),
 dict(name='titulo', plate='B3_alto', dur=3.6, sfx=[('titulo', 0.0, 0.8)], music=('bat', 0.22), overlays=[dict(type='title', sub='EPISÓDIO 1 · BLOCO DOS MORTOS')],
      crowd=dict(seed=1, n=70, x=[4, 26], y=[-3.6, 3.6], mode='alive'), cam=dict(zoom=[1.0, 1.08])),
 dict(name='entrega', plate='A1_rua_entrega', lines=['t01', 't02'], pre=0.4, post=0.4, music=('bat', 0.16),
      actors=[TON([-5.0, -0.9, 0], walk=dict(to=[-11.2, -1.2, 0]), expr='grin', L='hold', R='wave', propL='cooler',
                  keys=[('t02', dict(R='point', expr='laugh'))])],
      crowd=dict(seed=2, n=34, x=[-8, 12], y=[-3.6, 3.6], mode='alive', avoid=[[-10.5, -1.2, 1.4], [-3, -0.9, 1.2]]), cam=dict(zoom=[1.05, 1.2])),
 dict(name='sacada1', plate='A2_sacada', lines=['k01'], pre=0.2, post=0.3, music=('bat', 0.16),
      actors=[KAI([5.25, 6.6, 4.21], expr='beam', L='wave', R='holdUp', propR='phone')],
      overlays=[dict(type='live', viewers=1204), dict(type='tag', name='KAÍQUE', sub='12 anos · streamer · "KaíqueGamer"', color='#6c4fd6')], cam=dict(zoom=[1.1, 1.25])),
 dict(name='toninho_close', plate='A3_close_toninho', lines=['n02'], pre=0.2, post=0.5, music=('bat', 0.14),
      actors=[TON([-4.0, -0.8, 0], expr='grin', L='hip', R='thumb', propL=None,
                  keys=[('n02+6.5', dict(expr='smirk', R='hold', propR='cooler'))])],
      crowd=dict(seed=3, n=14, x=[3, 14], y=[-3.2, 3.2], mode='alive'),
      overlays=[dict(type='tag', name='TONINHO', sub='23 anos · entregador do Rapidinho · 3.800 entregas · 0 canceladas', color='#f2a81d', at='n02+0.3')], cam=dict(zoom=[1.05, 1.22], follow=False)),
 dict(name='helena_chega', plate='A4_helena_reverso', lines=['h01', 'n03'], gap=0.4, pre=0.3, post=0.3, music=('bat', 0.14),
      actors=[HEL([-6.5, 0.6, 0], walk=dict(to=[-1.8, -1.3, 0], until='h01'), expr='angry', L='hold', R='holdUp', propL='cooler', propR='phone',
                  keys=[('n03', dict(expr='stern', R='hang', propR=None))])],
      crowd=dict(seed=4, n=18, x=[-14, -3], y=[-3.4, 3.4], mode='alive', avoid=[[-4, -0.4, 1.6]]),
      overlays=[dict(type='tag', name='DRA. HELENA SIQUEIRA', sub='54 anos · cientista da Fiocruz · 47 e-mails sem resposta', color='#c76b8f', at='n03+0.2')], cam=dict(zoom=[1.05, 1.18])),
 dict(name='dupla1', plate='A5_dupla', lines=['h02', 't03'], pre=0.2, post=0.6, music=('bat', 0.16),
      actors=[TON([-1.5, -1.0, 0], expr='think', L='hold', R='chin', propL='cooler', keys=[('t03', dict(expr='laugh', R='wave'))]),
              HEL([-0.6, -2.0, 0], expr='stern', L='hang', R='point', keys=[('t03', dict(expr='bored', R='hang'))])],
      crowd=dict(seed=5, n=26, x=[3, 16], y=[-3.4, 3.4], mode='alive'), cam=dict(zoom=[1.05, 1.15])),
 dict(name='mordida', plate='B1_trio', dur=4.6, music=('bat', 0.42), sfx=[('zumbi', 2.0, 0.9)],
      actors=[A('pirata', 'z_pirata', [11.5, -0.6, 0], expr='zumbi2', L='point', R='point', keys=[('+1.9', dict(lean=0.35)), ('+2.6', dict(lean=0.1))]),
              A('marinheiro', 'z_marinheiro', [12.3, 0.2, 0], zombie=False, expr='laugh', L='up', R='up', dance=True, keys=[('+2.0', dict(expr='shock', dance=False, L='mouth', R='up'))])],
      crowd=dict(seed=6, n=40, x=[13, 25], y=[-3.4, 3.4], mode='alive'), overlays=[dict(type='bam', text='NHAC!', at='+2.0', x=0.53, y=0.42, color='#8fd18a')], cam=dict(zoom=[1.0, 1.3], center=[0.6, 0.55])),
 dict(name='baltazar', plate='B2_baltazar', lines=['b01', 'b02'], gap=1.6, pre=0.3, post=0.4, music=('bat', 0.30), sfx=[('zumbi', 'b02-1.3', 0.8)],
      actors=[BAL([8.0, -3.0, 0], expr='stern', L='hip', R='staff', propR='axe', keys=[('b01+3.5', dict(L='point')), ('b02-1.4', dict(expr='shock', L='up'))]),
              A('marinheiro', 'z_marinheiro', [9.7, -2.6, 0], zombie=False, expr='sleepy', L='hang', R='mouth', keys=[('b02-1.4', dict(zombie=True, expr='zumbi', L='point', R='point', headTilt=10))])],
      crowd=dict(seed=7, n=10, x=[12, 22], y=[-3.4, 3.4], mode='alive'),
      overlays=[dict(type='tag', name='SGT. BALTAZAR', sub='47 anos · Corpo de Bombeiros · segue o protocolo', color='#c8322b', at='b01+0.2')]),
 dict(name='regras', plate='A5_dupla', lines=['h03', 't04'], pre=0.2, post=0.3, music=('bat', 0.34), sfx=[('zumbi', 'h03+3', 0.6)],
      actors=[TON([-1.5, -1.0, 0], expr='nervous', L='hold', R='hang', propL='cooler', keys=[('t04', dict(expr='shock', R='point'))]),
              HEL([-0.6, -2.0, 0], expr='stern', L='hang', R='up', keys=[('h03+4.2', dict(R='point'))])],
      crowd=dict(seed=8, n=28, x=[3, 16], y=[-3.4, 3.4], mode='alive', turn=['h03', 't04+4']),
      overlays=[dict(type='rules', items=[('h03+0.4', 'REGRA 1: 10 MINUTOS DEPOIS DA MORDIDA, VIRA'), ('h03+4.6', 'REGRA 2: SEGUEM O SOM MAIS ALTO')])]),
 dict(name='horda', plate='B3_alto', dur=3.8, lines=['b04'], pre=1.6, post=0.8, voiceover=True, music=('bat', 0.5), sfx=[('zumbi', 0.3, 1.0), ('grito', 0.2, 0.7)],
      crowd=dict(seed=9, n=80, x=[0, 26], y=[-3.6, 3.6], mode='alive', turn=['+0', '+2.6']), cam=dict(zoom=[1.0, 1.18])),
 dict(name='sacada2', plate='A2_sacada', lines=['k02', 'k05'], gap=0.6, pre=0.1, post=0.4, music=('bat', 0.36),
      actors=[KAI([5.25, 6.6, 4.21], expr='shock', L='mouth', R='holdUp', propR='phone', keys=[('k05', dict(expr='think', L='point')), ('k05+4.2', dict(expr='nervous', L='hang'))])], overlays=[dict(type='live', viewers=48211)], cam=dict(zoom=[1.2, 1.4])),
 dict(name='bar1', plate='C1_bar', lines=['h04', 't05', 't11'], gap=0.5, pre=0.4, post=1.4, music=('bat', 0.10), sfx=[('zumbi', 't11+1.0', 0.5)],
      actors=[TON([2.88, -3.01, 0], expr='think', L='hold', R='chin', propL='cooler', keys=[('t05+2.2', dict(expr='grin', R='thumb')), ('t05+9.5', dict(L='hang', propL=None, R='hip'))]),
              HEL([3.64, -2.55, 0], expr='nervous', L='hang', R='holdUp', propR='tubo', keys=[('t05+9.5', dict(L='hold', propL='cooler', R='hang', propR=None, expr='stern'))]),
              BAL([4.4, -2.08, 0], expr='stern', L='hip', R='staff', propR='axe'),
              A('zumbi1', 'z_abada', [7.4, -0.3, 0], walk=dict(to=[5.4, -1.5, 0], start='t11+1.2'), expr='zumbi', L='point', R='point')],
      overlays=[dict(type='timer', at='t05+9.6')], cam=dict(zoom=[1.05, 1.2])),
 dict(name='zefa', plate='C2_zefa', lines=['f01', 'f02', 'f03'], gap=1.7, pre=0.2, post=0.5, music=('bat', 0.10), sfx=[('pa', 'f02-1.2', 1.0)],
      actors=[ZEF([1.45, -3.59, 0], expr='smugsmile', L='hip', R='holdUp', propR='pan', keys=[('f02-1.35', dict(R='up', expr='angry')), ('f02-1.2', dict(R='point')), ('f02', dict(expr='laugh', R='holdUp')), ('f03', dict(expr='bored', L='mouth'))]),
              A('zumbi1', 'z_abada', [3.07, -2.26, 0], walk=dict(to=[2.23, -2.96, 0], until='f02-1.2'), expr='zumbi', L='point', R='point', fall='f02-1.2')],
      overlays=[dict(type='tag', name='VÓ ZEFA', sub='71 anos · tapioqueira de Campina Grande · frigideira de 4 kg', color='#2f8fd0', at='f01+0.2'),
                dict(type='bam', text='PÁ!', at='f02-1.2', x=0.62, y=0.38, color='#ffd23f')], cam=dict(zoom=[1.0, 1.15])),
 dict(name='bar2', plate='C1_bar', lines=['h05', 't06', 't07'], gap=0.4, pre=0.2, post=0.6, music=('bat', 0.10), musicKeys=[('t06+3.0', 0.5)],
      actors=[TON([2.88, -3.01, 0], expr='think', L='hang', R='chin', keys=[('t06', dict(expr='beam', R='up')), ('t06+3.0', dict(R='holdUp', propR='phone', L='wave')), ('t07', dict(expr='laugh'))]),
              HEL([3.64, -2.55, 0], expr='stern', L='hold', propL='cooler', R='point', keys=[('t06', dict(R='hang', expr='bored'))]),
              BAL([4.4, -2.08, 0], expr='stern', L='hip', R='staff', propR='axe'),
              ZEF([2.1, -3.48, 0], expr='smugsmile', L='hip', R='holdUp', propR='pan')]),
 dict(name='danca', plate='B1_trio', lines=['k03'], pre=1.2, post=0.8, music=('bat', 0.5), voiceover=True,
      crowd=dict(seed=10, n=46, x=[9, 25], y=[-3.4, 3.4], mode='zombie'), cam=dict(zoom=[1.0, 1.25])),
 dict(name='moto', plate='D1_moto', lines=['t08', 'h09', 't12'], gap=0.6, pre=0.6, post=0.8, music=('bat', 0.22),
      actors=[TON([-7.8, 2.6, 0], expr='sad', L='hang', R='mouth', keys=[('t12', dict(expr='smirk', R='thumb'))]), HEL([-8.5, 3.2, 0], expr='bored', L='hold', propL='cooler', R='hang', keys=[('h09', dict(expr='nervous')), ('t12+1.5', dict(expr='shock'))]),
              A('moto', 'moto', [-4.5, -1.8, 0])] +
             [A('zm%d' % i, z, p, expr='zumbi', dance=True) for i, (z, p) in enumerate([('z_turista', [-3.8, -2.6, 0]), ('z_pirata', [-5.4, -0.9, 0]), ('z_abada', [-3.9, -0.7, 0])])],
      cam=dict(zoom=[1.05, 1.2])),
 dict(name='plano', plate='D2_trio_herois', lines=['h06', 't09', 'h07', 'b03'], gap=0.5, pre=0.3, post=0.6, music=('bat', 0.16),
      actors=[TON([-4.2, -1.4, 0], expr='shock', L='hang', R='hang', keys=[('t09', dict(expr='nervous', R='point')), ('h07', dict(expr='think', R='chin')), ('b03', dict(expr='smile', R='hang'))]),
              HEL([-4.8, -2.07, 0], expr='stern', L='hold', propL='cooler', R='hang', keys=[('h07', dict(expr='sleepy'))]),
              BAL([-3.56, -0.7, 0], expr='stern', L='hip', R='staff', propR='axe', keys=[('b03', dict(L='thumb'))])]),
 dict(name='app', plate='A3_close_toninho', lines=['n04'], pre=0.3, post=0.5, music=('bat', 0.14),
      actors=[TON([-4.0, -0.8, 0], expr='think', L='hang', R='holdUp', propR='phone', keys=[('n04+7.0', dict(expr='grin'))])],
      overlays=[dict(type='phone', at='n04+0.2')], cam=dict(zoom=[1.1, 1.3], follow=False)),
 dict(name='silencio', plate='B1_trio', dur=2.2, lines=['k04'], pre=2.2, post=0.6, music=('bat', 0.0), voiceover=True, sfx=[('zumbi', 0.6, 0.7)],
      crowd=dict(seed=11, n=46, x=[9, 25], y=[-3.4, 3.4], mode='zombie', stop='+0.0'), cam=dict(zoom=[1.3, 1.0], center=[0.5, 0.52])),
 dict(name='pedido', plate='A5_dupla', lines=['h08'], pre=0.3, post=0.5, music=('bat', 0.0),
      actors=[TON([-1.5, -1.0, 0], expr='nervous', L='hang', R='hang'), HEL([-0.6, -2.0, 0], expr='stern', L='hold', propL='cooler', R='point')],
      crowd=dict(seed=12, n=22, x=[3, 16], y=[-3.4, 3.4], mode='zombie', stop='+0.0'), cam=dict(zoom=[1.2, 1.35])),
 dict(name='aceito', type='frames', frame0=363, dur=277 / 30, audio=[('t10', 0.0)], music=('bat', 0.0), sfx=[('zumbi', 4.0, 1.0)],
      caps=[(0.95, 2.1, 'Pedido aceito.', 't'), (2.2, 4.5, 'Tempo estimado: fim do mundo.', 't'), (4.7, 7.7, 'Bora, bora, bora, que o gelo tá acabando!', 't')],
      overlays=[dict(type='timer', at='+0', still=True)]),
 dict(name='fim', plate='E1_fim_alto', lines=['n05'], pre=0.6, post=3.4, music=('bat', 0.3), voiceover=True, sfx=[('titulo', 0.0, 0.6)],
      crowd=dict(seed=13, n=60, x=[-6, 24], y=[-3.6, 3.6], mode='zombie'), overlays=[dict(type='endcard', at='+0.2')], cam=dict(zoom=[1.0, 1.06])),
]

def resolver(ref, shot, linet):
    """'+1.2' = início do plano + 1.2; 'h03+0.5' = início da fala h03 + 0.5; número = início do plano + n"""
    if isinstance(ref, (int, float)): return shot['t0'] + ref
    m = re.match(r'^([a-z]\d\d)?([+-][\d.]+)?$', ref)
    base = linet[m.group(1)][0] if m.group(1) else shot['t0']
    return base + (float(m.group(2)) if m.group(2) else 0.0)

def montar():
    t = 0.0; linhas = []; linet = {}; caps = []; faltando = []
    for s in SHOTS:
        s['t0'] = t
        if s.get('type') == 'frames':
            s['t1'] = t + s['dur']
            for id_, off in s.get('audio', []):
                a, miss = fala(id_); linet[id_] = (t + off, t + off + len(a) / SR); linhas.append((id_, t + off))
            for c0, c1, txt, who in s.get('caps', []): caps.append(dict(t0=t + c0, t1=t + c1, text=txt, name=QUEM[who][1], color=QUEM[who][2]))
        else:
            cur = t + s.get('pre', 0.0 if not s.get('lines') else 0.3)
            for i, id_ in enumerate(s.get('lines', [])):
                if i: cur += s.get('gap', 0.3)
                d = dur(id_); linet[id_] = (cur, cur + d); linhas.append((id_, cur))
                if fala(id_)[1]: faltando.append(id_)
                cur += d
            s['t1'] = max(cur + s.get('post', 0.3), t + s.get('dur', 0)) if s.get('lines') else t + s['dur']
        t = s['t1']
    total = t
    # legendas das falas (divide em frases, tempo proporcional ao texto)
    for id_, t0 in linhas:
        if id_ in ('n01', 't10'): continue
        txt = re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', FALAS[id_][3])).strip()
        partes = [p.strip() for p in re.split(r'(?<=[.!?])\s+', txt) if p.strip()]
        juntas = []
        for p in partes:
            if juntas and len(juntas[-1]) + len(p) < 46: juntas[-1] += ' ' + p
            else: juntas.append(p)
        a0, a1 = linet[id_]; L = sum(len(p) for p in juntas); acc = a0
        for p in juntas:
            d = (a1 - a0) * len(p) / L; who = id_[0]
            caps.append(dict(t0=acc, t1=acc + d + 0.15, text=p, name=QUEM[who][1], color=QUEM[who][2])); acc += d
    # planos -> JSON (resolve tempos relativos)
    out_shots = []
    for s in SHOTS:
        o = {k: v for k, v in s.items() if k not in ('lines', 'audio', 'caps', 'sfx', 'music', 'musicKeys')}
        o['speakers'] = [dict(who=QUEM[i[0]][0], t0=linet[i][0], t1=linet[i][1]) for i in s.get('lines', []) if not s.get('voiceover')]
        for a in o.get('actors', []):
            a['keys'] = [[resolver(k, s, linet), v] for k, v in a.get('keys', [])]
            if 'walk' in a:
                w = a['walk']; w['t0'] = resolver(w.get('start', '+0'), s, linet)
                w['t1'] = resolver(w['until'], s, linet) if 'until' in w else (linet[s['lines'][-1]][1] if s.get('lines') else s['t1'])
            if 'fall' in a: a['fall'] = resolver(a['fall'], s, linet)
            if a['id'] in QUEM_IDS: a['speaker'] = a['id']
        if 'crowd' in o:
            c = o['crowd']
            if 'turn' in c: c['turn'] = [resolver(x, s, linet) for x in c['turn']]
            if 'stop' in c: c['stop'] = resolver(c['stop'], s, linet)
        for ov in o.get('overlays', []):
            ov['t0'] = resolver(ov.get('at', '+0'), s, linet); ov['t1'] = s['t1']
            if ov['type'] == 'rules': ov['items'] = [[resolver(k, s, linet), v] for k, v in ov['items']]
        out_shots.append(o)
    plates = json.load(open(os.path.join(AQUI, 'plates', 'plates.json')))['plates']
    env = {id_: envelope(fala(id_)[0]) for id_, _ in linhas}
    tl = dict(fps=FPS, W=1280, H=720, total=total, frames=int(math.ceil(total * FPS)), shots=out_shots, captions=caps,
              lines=[dict(id=i, who=QUEM[i[0]][0], t0=linet[i][0], env=env[i]) for i, _ in linhas], plates=plates)
    json.dump(tl, open(os.path.join(AQUI, 'timeline.json'), 'w'))
    print('duração %.1f s (%d:%02d), %d frames, %d falas, faltando: %s' % (total, total // 60, total % 60, tl['frames'], len(linhas), faltando))
    return tl, linhas, linet

QUEM_IDS = {'toninho', 'helena', 'kaique', 'baltazar', 'zefa'}

def media(x, k):  # média móvel centrada (igual a np.convolve(x, ones(k)/k, 'same')), em O(N)
    c = np.concatenate([[0.0], np.cumsum(x, dtype=np.float64)]); n = len(x); i = np.arange(n)
    lo = np.clip(i + (k - 1) // 2 - k + 1, 0, n); hi = np.clip(i + (k - 1) // 2 + 1, 0, n)
    return ((c[hi] - c[lo]) / k).astype(np.float32)

def mixar(tl, linhas, linet):
    N = int(tl['total'] * SR) + SR; vox = np.zeros(N, np.float32); mus = np.zeros(N, np.float32); fx = np.zeros(N, np.float32)
    for id_, t0 in linhas:
        a = fala(id_)[0]; i = int(t0 * SR); vox[i:i + len(a)] += a[:N - i]
    S = os.path.join(RAIZ, 'sfx'); BAT = lerarq(os.path.join(S, 'batucada_multidao.mp3'))
    SFX = {'zumbi': lerarq(os.path.join(S, 'zumbis_gemendo.mp3'), 2.2), 'titulo': lerarq(os.path.join(S, 'titulo_impacto.mp3'), 0.7)}
    for nome in ('pa', 'musica', 'tensao', 'grito'):
        p = os.path.join(S, nome + '.mp3')
        if os.path.exists(p): SFX[nome] = lerarq(p)
    # música: batucada em loop (crossfade), volume por plano com rampas
    loop = np.zeros(N, np.float32); L = len(BAT); xf = SR // 2; pos = 0
    while pos < N:
        seg = BAT.copy(); seg[:xf] *= np.linspace(0, 1, xf); seg[-xf:] *= np.linspace(1, 0, xf)
        loop[pos:pos + L] += seg[:N - pos]; pos += L - xf
    g = np.zeros(N, np.float32)
    for s in SHOTS:
        if 'music' in s: g[int(s['t0'] * SR):int(s['t1'] * SR)] = s['music'][1]
        for at, gg in s.get('musicKeys', []): g[int(resolver(at, s, linet) * SR):int(s['t1'] * SR)] = gg
    k = int(0.25 * SR); g = media(g, k)  # rampas suaves
    # "música bem comprida" do bar: batucada sobe forte do t06+3 até o silêncio
    mus += loop * g
    for s in SHOTS:
        for nome, at, ganho in s.get('sfx', []):
            if nome not in SFX: continue
            t0 = resolver(at, s, linet); a = SFX[nome] * (ganho or 1.0); i = int(t0 * SR)
            if i < N: fx[i:i + len(a)] += a[:N - i]
    # ducking: música abaixa quando alguém fala
    e = np.abs(vox); k = int(0.05 * SR); e = media(e, k)
    duck = 1.0 - 0.6 * np.clip(e / 0.05, 0, 1); k = int(0.3 * SR); duck = media(duck, k)
    mix = vox * 1.0 + mus * duck.astype(np.float32) + fx * 0.8
    mix = np.tanh(mix * 1.1) / 1.1
    out = os.path.join(AQUI, 'audio.wav')
    import wave
    with wave.open(out, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    print('áudio:', out)

if __name__ == '__main__':
    tl, linhas, linet = montar()
    mixar(tl, linhas, linet)
