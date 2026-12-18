# bloco da MÚSICA SECRETA "Triple Trouble" — executado no fim do monta_mod.py (exec), usa as funções e variáveis de lá:
# p, js, txt, ogg, copia_sheet, base, anim, DIRS, menu, EPOS, B, RAIZ, AQUI, EXT, SPR, Image, np, sf
# O pesadelo de Quarta-Feira de Cinzas do BF: os amigos voltam "errados", um de cada vez, na Triple Trouble (VS Sonic.exe)
# cantada pela turma (tools/cover_tt.py). Trocas como no original:
#   Tails -> Kaíque.exe (varanda da live) · Sonic.exe -> Toninho.exe (PLANO DE CINEMA) · Knuckles -> Vó Zefa.exe (frigorífico)
#   Eggman -> Coach Valdo.exe (shopping) · Boyfriend -> BF nervoso.
# PLANO DE CINEMA: quando é o Toninho.exe, o BF aparece de costas, grande, por cima do ombro (canto de baixo à direita),
#   o Toninho fica de frente pra câmera (3/4), câmera parada, faixas pretas, lua vermelha e brasas.
# RISADA DO VALDO.exe: no lugar da risada do Eggman (passos 2888, 3016 e 4040 — as notas do oponente que o port marca 'Hurt Note',
#   as mesmas do eggmanLauch.lua do Sonic.exe 2.5): "HA! HA! HA! HA!" em 4 colcheias, na voz (tools/risada.py), na animação
#   (um tranco por nota: risada1, risada2, risada1, risadaFim) e na câmera (Degrau de Zoom, um degrau por "HA", como no original;
#   a resposta do BF 64 passos depois também tem os degraus).
# MECÂNICAS: Dreno de Vida (cada nota do oponente puxa vida, nunca mata) · notas Cinza (pretas: NÃO aperta)
#   · notas Confete (douradas: acertou = vida) · Luz de Cinzas (apagão vermelho no fim).
# DESBLOQUEIO: semana escondida; aparece no Story Mode e no Freeplay depois de zerar a Semana Final (Zona VIP) no Story Mode.
from PIL import ImageDraw, ImageFilter, ImageFont
TTF = os.path.join(RAIZ, 'fontes', 'triple_trouble', 'triple-trouble.json'); CTT = os.path.join(B, 'cover_tt')
if not os.path.exists(TTF): subprocess.run([sys.executable, os.path.join(AQUI, 'baixa_triple_trouble.py')], check=True)
if not os.path.exists(os.path.join(CTT, 'Voices-Opponent.wav')): subprocess.run([sys.executable, os.path.join(AQUI, 'cover_tt.py')], check=True)
for n in ['Inst', 'Voices-Player', 'Voices-Opponent']: ogg(os.path.join(CTT, n + '.wav'), ('songs', 'triple-trouble', n + '.ogg'))

# ---------------- chart: o do port (mesmas notas e trocas), nossos personagens e nossas notas ----------------
TT_ = json.load(open(TTF))['song']
TROCA_TT = {'Tails': 'kaique-exe', 'Beast': 'toninho-exe', 'KnucklesEXE': 'zefa-exe', 'eggman_soul': 'valdo-exe'}
secoes, notas, evs = [], [], []
for s in TT_['notes']:
    sec = {'sectionBeats': s.get('lengthInSteps', 16) / 4, 'sectionNotes': [], 'mustHitSection': bool(s.get('mustHitSection', True)), 'gfSection': False, 'altAnim': False}
    if s.get('changeBPM'): sec['changeBPM'] = True; sec['bpm'] = s['bpm']
    secoes.append(sec)
    for n in s['sectionNotes']:
        if n[1] < 0: evs.append((n[0], n[2], str(n[3]), str(n[4]))); continue
        if not isinstance(n[2], (int, float)): continue   # uma "nota" quebrada no chart do port (evento mal salvo na seta 7)
        bf = (n[1] < 4) == sec['mustHitSection']; tipo = n[3] if len(n) > 3 and isinstance(n[3], str) else ''
        tipo = {'Hurt Note': 'Cinza', 'Rings Note': 'Confete'}.get(tipo, '') if bf else ('Risada' if tipo == 'Hurt Note' else '')
        notas.append((len(secoes) - 1, round(n[0], 3), n[1] % 4 + (0 if bf else 4), round(n[2], 3), tipo))
# eventos: no "pisca-pisca" (290,1 s) o Sonic.exe vira os outros três, pra não ligar e desligar o plano de cinema
ev = {}
def poe(t, *e): ev.setdefault(round(t, 3), []).append(list(e))
atual = 'kaique-exe'; T_CINE = []
for t, nome, v1, v2 in sorted(evs, key=lambda e: e[0]):
    if nome == 'HealthDrain': poe(t, 'Dreno de Vida', v1, v2)
    elif nome == 'Screen Shake': poe(t, 'Screen Shake', v1, v2)
    elif nome == 'Blammed Lights': poe(t, 'Luz de Cinzas', v1, '')
    elif nome == 'Change Character':
        novo = TROCA_TT[v2]
        if novo == 'toninho-exe' and 289000 < t < 291500: novo = 'valdo-exe'
        if novo == atual: continue
        poe(t, 'Change Character', 'dad', novo)
        if novo == 'toninho-exe': poe(t, 'Change Character', 'bf', 'bf-costas'); poe(t, 'Plano de Cinema', '1', ''); T_CINE.append(t)
        elif atual == 'toninho-exe': poe(t, 'Change Character', 'bf', 'bf-nervoso'); poe(t, 'Plano de Cinema', '0', '')
        atual = novo
# RISADA: degraus de zoom como os do original (Set Cam Zoom 0.75 > 0.85 > 0.95 > 1.05 e volta): um por "HA" do Valdo
# e um por nota da resposta do BF, 64 passos depois (passos 2952, 3080 e 4104)
RISO_TT = sorted(t for _, t, lane, _, tipo in notas if tipo == 'Risada')
PASSO_TT = 60000 / 166 / 4
for i, t in enumerate(RISO_TT):
    if i % 4: continue
    for t0 in (t, t + 64 * PASSO_TT):
        for k in range(4): poe(t0 + 2 * k * PASSO_TT, 'Degrau de Zoom', str(k + 1), '')
        poe(t0 + 8 * PASSO_TT, 'Degrau de Zoom', '0', '')
print('Triple Trouble: risada do Valdo em', [f'{t / 1000:.2f}s' for t in RISO_TT[::4]], f'({len(RISO_TT)} notas)')
EVENTOS_TT = [[t, ev[t]] for t in sorted(ev)]
print('Triple Trouble: plano de cinema em', [f'{t / 1000:.1f}s' for t in T_CINE], '| eventos', sum(len(e[1]) for e in EVENTOS_TT))
# dificuldades: Difícil = chart do port; Normal e Fácil afinam as notas do BF (espaço mínimo; o Fácil sem acordes e sem notas Cinza).
# As notas da turma ficam todas (as animações acompanham a voz); o dreno de vida é que diminui (ver o Lua).
def chart_tt(dif):
    gap = {'-hard': 0, '': 0.12, '-easy': 0.22}[dif] * 1000; ult = -1e9; S = [dict(s, sectionNotes=[]) for s in secoes]
    for i, t, lane, comp, tipo in sorted(notas, key=lambda n: (n[1], n[2])):
        if lane < 4 and dif != '-hard':
            if dif == '-easy' and tipo == 'Cinza': continue
            if t - ult < gap: continue
            ult = t
        S[i]['sectionNotes'].append([t, lane, comp, tipo] if tipo else [t, lane, comp])
    return {'song': 'Triple Trouble', 'notes': S, 'events': EVENTOS_TT, 'bpm': TT_['bpm'], 'needsVoices': True, 'speed': {'-hard': 3.2, '': 2.8, '-easy': 2.4}[dif],
            'offset': 0, 'player1': 'bf-nervoso', 'player2': 'kaique-exe', 'gfVersion': 'gf-medo', 'stage': 'cinzas', 'format': 'psych_v1',
            'artist': 'MarStarBro, UpTaunt, Vania, Madzilla (VS Sonic.exe) - cover da turma', 'charter': 'port Psych de AudreyTheStarlight', 'generatedBy': 'tools/bloco_triple.py'}
for dif in ['-easy', '', '-hard']:
    c = chart_tt(dif); js(c, 'data', 'triple-trouble', f'triple-trouble{dif}.json')
    print(f'  triple-trouble{dif or "-normal"}: BF {sum(1 for s in c["notes"] for n in s["sectionNotes"] if n[1] < 4)} notas, turma {sum(1 for s in c["notes"] for n in s["sectionNotes"] if n[1] >= 4)}')
json.dump({'song': {'events': [], 'format': 'psych_v1'}}, open(p('data', 'triple-trouble', 'events.json'), 'w'))
txt('Cinza\nConfete\nRisada\n', 'data', 'triple-trouble', 'notetypes.txt')

# ---------------- personagens ----------------
COR_TT = {'kaique-exe': [150, 150, 150], 'zefa-exe': [110, 26, 30], 'valdo-exe': [61, 31, 82], 'toninho-exe': [74, 45, 122]}
for n in ['kaique-exe', 'zefa-exe', 'valdo-exe']:   # mesmo tamanho e ponto do pé dos oponentes da Dutra
    copia_sheet(n, ('images', 'characters', n))
    ris = [anim(a, f'{n} {a}') for a in ('risada1', 'risada2', 'risadaFim')] if n == 'valdo-exe' else []
    js(dict(base(n, n, COR_TT[n], False, 0.9, [60, -20], [anim('idle', f'{n} idle')] + [anim('sing' + d, f'{n} sing' + d) for d in DIRS] + [anim('hey', f'{n} singUP')] + ris),
            position=EPOS), 'characters', n + '.json')
copia_sheet('toninho-exe', ('images', 'characters', 'toninho-exe'))   # quadro 1000x1000, pé em (500,950); o Lua põe no plano de cinema
js(dict(base('toninho-exe', 'toninho-exe', COR_TT['toninho-exe'], False, 1.1, [0, 0],
             [anim('idle', 'toninho-exe idle')] + [anim('sing' + d, 'toninho-exe sing' + d) for d in DIRS] + [anim('risada', 'toninho-exe risada'), anim('hey', 'toninho-exe risada')]),
        position=[round(250 + 20 - 500 * 1.1), round(760 - 148 - 950 * 1.1)]), 'characters', 'toninho-exe.json')
copia_sheet('bf-nervoso', ('images', 'characters', 'bf-nervoso'), [(f'bf-nervoso sing{d}miss', f'bf-nervoso miss{d}') for d in DIRS])
js(base('bf-nervoso', 'bf-nervoso', [49, 176, 209], True, 0.92, [-60, 20],
        [anim('idle', 'bf-nervoso idle')] + [anim('sing' + d, 'bf-nervoso sing' + d) for d in DIRS] + [anim(f'sing{d}miss', 'bf-nervoso miss' + d) for d in DIRS] + [anim('hey', 'bf-nervoso hey')]),
   'characters', 'bf-nervoso.json')
copia_sheet('bf-costas', ('images', 'characters', 'bf-costas'), [(f'bf-costas sing{d}miss', f'bf-costas miss{d}') for d in DIRS])
js(base('bf-costas', 'bf-nervoso', [49, 176, 209], True, 0.85, [0, 0],
        [anim('idle', 'bf-costas idle')] + [anim('sing' + d, 'bf-costas sing' + d) for d in DIRS] + [anim(f'sing{d}miss', 'bf-costas miss' + d) for d in DIRS] + [anim('hey', 'bf-costas singUP')]),
   'characters', 'bf-costas.json')
copia_sheet('gf-medo', ('images', 'characters', 'gf-medo'))
js(base('gf-medo', 'gf-qfc', [168, 53, 42], False, 0.85, [0, 0],
        [anim('danceLeft', 'gf-medo danceLeft'), anim('danceRight', 'gf-medo danceRight'), anim('sad', 'gf-medo sad', True), anim('cheer', 'gf-medo sad'),
         anim('hairBlow', 'gf-medo sad', True), anim('hairFall', 'gf-medo sad')]), 'characters', 'gf-medo.json')
for n in ['kaique-exe', 'zefa-exe', 'valdo-exe', 'toninho-exe', 'bf-nervoso']:
    im = Image.new('RGBA', (300, 150)); [im.paste(Image.open(os.path.join(EXT, f'icon_{n}_{k}.png')), (150 * k, 0)) for k in (0, 1)]; im.save(p('images', 'icons', f'icon-{n}.png'))
Image.open(os.path.join(EXT, 'icon_toninho-exe_0.png')).save(p('images', 'credits', 'exe.png'))

# ---------------- cenários: os lugares da série, em cinzas e vermelho, com sangue ----------------
_rt = np.random.default_rng(1303)
def cinzento(im, escuro=0.62, ceu_y=0.45):
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255; H, W, _ = a.shape
    L = (a @ np.array([0.299, 0.587, 0.114], np.float32))[..., None]
    d = np.clip((0.22 * a + 0.78 * L) * np.array([1.0, 0.5, 0.46], np.float32) * escuro * 1.12, 0, 1)
    ceu = np.clip(1 - np.linspace(0, 1, H, dtype=np.float32)[:, None, None] / ceu_y, 0, 1) ** 1.5
    d = d * (1 - 0.35 * ceu) + ceu * 0.35 * np.array([0.42, 0.03, 0.04], np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H * 0.55) / (H / 2)) ** 2)
    d = d * np.clip(1.15 - 0.55 * r ** 1.6, 0.25, 1)[..., None]
    return Image.fromarray((np.clip(d, 0, 1) * 255).astype(np.uint8)).convert('RGBA')
def camada(im, desenho, borra=1.4):
    c = Image.new('RGBA', im.size); desenho(ImageDraw.Draw(c), c); im.alpha_composite(c.filter(ImageFilter.GaussianBlur(borra))); return im
def escorre(d, x, y, larg, comp, cor):   # um fio de sangue escorrendo com a gota na ponta
    d.rectangle((x - larg / 2, y, x + larg / 2, y + comp), fill=cor); d.ellipse((x - larg * 0.85, y + comp - larg * 0.7, x + larg * 0.85, y + comp + larg), fill=cor)
def sangue_topo(d, W, y0=0, n=70, faixa=26):
    d.rectangle((0, y0, W, y0 + faixa), fill=(70, 0, 4, 235))
    for _ in range(n): escorre(d, _rt.uniform(0, W), y0, _rt.uniform(5, 20), _rt.uniform(30, 300) * _rt.uniform(0.3, 1), (int(_rt.integers(70, 120)), 0, 6, 235))
def respingo(d, cx, cy, r, cor=(105, 0, 8, 215)):
    d.ellipse((cx - r, cy - r * 0.55, cx + r, cy + r * 0.55), fill=cor)
    for _ in range(26):
        a, dist = _rt.uniform(0, 6.28), r * _rt.uniform(0.9, 2.1); q = r * _rt.uniform(0.04, 0.16)
        x, y = cx + np.cos(a) * dist, cy + np.sin(a) * dist * 0.55; d.ellipse((x - q, y - q * 0.6, x + q, y + q * 0.6), fill=cor)
def mao(d, cx, cy, s, cor=(120, 0, 10, 170)):   # marca de mão no vidro
    d.ellipse((cx - 34 * s, cy - 30 * s, cx + 34 * s, cy + 40 * s), fill=cor)
    for k, (dx, comp, ang) in enumerate([(-34, 58, -0.5), (-17, 78, -0.15), (2, 84, 0), (20, 76, 0.13), (36, 58, 0.35)]):
        for j in range(12):
            u = j / 11; x = cx + (dx + np.sin(ang) * comp * u) * s; y = cy - (28 + np.cos(ang) * comp * u) * s; q = 8.5 * s if k else 10 * s
            d.ellipse((x - q, y - q, x + q, y + q), fill=cor)
        escorre(d, cx + dx * s, cy + 30 * s, 5 * s, _rt.uniform(40, 140) * s, cor)
def lua_vermelha(im, cx, cy, r):
    H, W = im.size[1], im.size[0]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); dd = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / r
    brilho = np.clip(1.6 - dd, 0, 1) ** 2 * 0.55; disco = np.clip((1.0 - dd) * 40, 0, 1)
    rgb = np.zeros((H, W, 3), np.float32); rgb[..., 0] = 0.75; rgb[..., 1] = 0.06; rgb[..., 2] = 0.05
    manchas = np.asarray(Image.fromarray((_rt.random((H // 40 + 1, W // 40 + 1)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(np.float32) / 255
    rgb[..., 0] = rgb[..., 0] * (0.85 + 0.25 * manchas)
    a = np.maximum(brilho, disco * (0.92 - 0.3 * dd ** 3))
    im.alpha_composite(Image.fromarray(np.dstack([rgb * 255, a * 255]).clip(0, 255).astype(np.uint8), 'RGBA')); return im

FNT_TT = lambda px: ImageFont.truetype(os.path.join(RAIZ, '..', 'engine3d', 'LilitaOne.ttf'), px)
# Kaíque.exe: a varanda da live, de noite; a tela do chat virou estática "SEM SINAL"
va = cinzento(Image.open(os.path.join(RAIZ, 'cenario', 'aovivo_noite.png')))
est = Image.fromarray((_rt.random((150, 265)) * 255).astype(np.uint8)).resize((795, 450), Image.NEAREST).convert('RGB')
est = Image.fromarray((np.asarray(est).astype(np.float32) * np.array([0.55, 0.12, 0.12])).astype(np.uint8)); ImageDraw.Draw(est).text((397, 225), 'SEM SINAL', font=FNT_TT(92), fill=(235, 40, 40), anchor='mm', stroke_width=6, stroke_fill=(20, 0, 0))
va.paste(est, (315, 405)); va = lua_vermelha(va, 2350, 330, 150)
va = camada(va, lambda d, c: (sangue_topo(d, 3300), respingo(d, 1650, 1330, 150), respingo(d, 820, 1250, 70)))
va.save(p('images', 'qfc', 'tt_varanda.png'))
# Vó Zefa.exe: o frigorífico, poça de sangue no corredor e as carnes pingando
fr = cinzento(Image.open(os.path.join(RAIZ, 'cenario', 'frigideira', 'tudo_frio.png')), escuro=0.58)
def _frig(d, c):
    sangue_topo(d, 3300, n=50); respingo(d, 1650, 1290, 260, (95, 0, 6, 225)); respingo(d, 2350, 1350, 90)
    for x, y in [(560, 560), (700, 480), (1050, 700), (1250, 760), (2330, 760), (2520, 640), (2900, 470)]:   # as carnes penduradas pingando
        for _ in range(2): escorre(d, x + _rt.uniform(-30, 30), y + _rt.uniform(0, 60), _rt.uniform(5, 9), _rt.uniform(60, 220), (115, 0, 8, 220))
fr = camada(fr, _frig); fr.save(p('images', 'qfc', 'tt_frigorifico.png'))
# Coach Valdo.exe: o shopping, com marcas de mão no vidro (a horda lá fora)
sh = cinzento(Image.open(os.path.join(RAIZ, 'cenario', 'zonavip', 'tudo.png')), escuro=0.6)
def _shop(d, c):
    sangue_topo(d, 3300, n=60)
    for x, y, s in [(900, 820, 1.4), (1180, 700, 1.1), (1520, 880, 1.5), (2050, 760, 1.2), (2400, 900, 1.35), (2700, 720, 1.0)]: mao(d, x, y, s)
    respingo(d, 1650, 1380, 200)
sh = camada(sh, _shop); sh.save(p('images', 'qfc', 'tt_shopping.png'))
# Toninho.exe (plano de cinema): a Rua da Folia de perto, desfocada, com uma lua vermelha atrás da cabeça dele
ci = Image.open(os.path.join(RAIZ, 'cenario', 'rua_roxo.png')).convert('RGB').crop((600, 150, 2700, 1317)).resize((1800, 1000), Image.LANCZOS).filter(ImageFilter.GaussianBlur(5))
ci = cinzento(ci, escuro=0.5, ceu_y=0.6); ci = lua_vermelha(ci, 720, 300, 250)
ci = camada(ci, lambda d, c: sangue_topo(d, 1800, n=34, faixa=14), 2.2); ci.save(p('images', 'qfc', 'tt_cine.png'))
ci.convert('RGB').crop((0, 160, 1800, 160 + 1800 * 400 // 1280)).resize((1280, 400), Image.LANCZOS).save(p('images', 'menubackgrounds', 'menu_cinzas.png'))
# peças: cinza caindo, brasa, vinheta, estática, o som do glitch
fl = Image.new('RGBA', (16, 16)); ImageDraw.Draw(fl).polygon([(3, 8), (8, 2), (14, 6), (12, 13), (5, 14)], fill=(190, 185, 182, 255)); fl.filter(ImageFilter.GaussianBlur(0.8)).save(p('images', 'qfc', 'tt_cinza.png'))
br = Image.new('RGBA', (24, 24)); ImageDraw.Draw(br).ellipse((4, 4, 20, 20), fill=(255, 90, 30, 255)); br = br.filter(ImageFilter.GaussianBlur(3)); ImageDraw.Draw(br).ellipse((9, 9, 15, 15), fill=(255, 220, 140, 255)); br.save(p('images', 'qfc', 'tt_brasa.png'))
yy, xx = np.mgrid[0:720, 0:1280].astype(np.float32); r = np.sqrt(((xx - 640) / 700) ** 2 + ((yy - 360) / 430) ** 2)
Image.fromarray(np.dstack([np.full_like(r, 30), np.zeros_like(r), np.zeros_like(r), np.clip((r - 0.55) * 1.3, 0, 0.92) * 255]).astype(np.uint8), 'RGBA').save(p('images', 'qfc', 'tt_vinheta.png'))
ru = (_rt.random((400, 700)) * 255).astype(np.float32); ru[::3] *= 0.35
Image.fromarray(np.dstack([ru, ru * 0.35, ru * 0.35, np.full_like(ru, 255)]).astype(np.uint8), 'RGBA').save(p('images', 'qfc', 'tt_estatica.png'))
_sr = 44100; _n = int(0.3 * _sr); _t = np.arange(_n) / _sr
_g = (_rt.uniform(-1, 1, _n) * (np.sign(np.sin(2 * np.pi * 37 * _t)) * 0.5 + 0.5) + 0.5 * np.sign(np.sin(2 * np.pi * 110 * _t * (1 - _t)))) * np.exp(-_t * 7) * 0.5
sf.write(os.path.join(CTT, 'tt_glitch.wav'), np.stack([_g, np.roll(_g, 90)], 1).astype(np.float32), _sr); ogg(os.path.join(CTT, 'tt_glitch.wav'), ('sounds', 'qfc', 'tt_glitch.ogg'))

# ---------------- palco "cinzas" ----------------
js({'directory': '', 'defaultZoom': 0.8, 'stageUI': '', 'isPixelStage': False, 'boyfriend': [796, 156], 'girlfriend': [264, 69], 'opponent': [-20, 148], 'hide_girlfriend': False,
    'camera_boyfriend': [0, 40], 'camera_opponent': [0, 40], 'camera_girlfriend': [0, 0], 'camera_speed': 1,
    'preload': {f'images/qfc/tt_{n}': 1 for n in ['varanda', 'frigorifico', 'shopping', 'cine']}, '_editorMeta': {'dad': 'kaique-exe', 'boyfriend': 'bf-nervoso', 'gf': 'gf-medo'}}, 'stages', 'cinzas.json')
lua = '''-- Cinzas (Triple Trouble, a música secreta): o pesadelo de Quarta-Feira de Cinzas do BF.
-- Os amigos voltam "errados", um de cada vez. Quando é o Toninho.exe vira PLANO DE CINEMA: o BF de costas, por cima do ombro,
-- e o Toninho de frente pra câmera, com faixas pretas, câmera parada, lua vermelha e brasas.
local FUNDO = {['kaique-exe'] = 'ttVaranda', ['zefa-exe'] = 'ttFrig', ['valdo-exe'] = 'ttShop', ['toninho-exe'] = 'ttCine'}
local NOME = {['kaique-exe'] = {'KAIQUE.EXE', 'o chat nao responde mais'}, ['toninho-exe'] = {'TONINHO.EXE', 'o ultimo bloco nunca acaba'},
	['zefa-exe'] = {'VO ZEFA.EXE', 'a frigideira ta com fome'}, ['valdo-exe'] = {'COACH VALDO.EXE', 'o preco agora e a sua alma'}}
local visto = {}
local cine = false
local dreno, piso = 0, 0.15
local ESC = 1
local ZC, CX, CY, BARRA = 0.85, 640, 360, 70
local t = 0
local N_CINZA = 34
local zBase = nil

local function img(tag, arq, x, y, cam, frente)
	makeLuaSprite(tag, arq, x, y)
	if cam ~= nil then setObjectCamera(tag, cam) end
	addLuaSprite(tag, frente)
end

function onCreate()
	ESC = ({0.4, 0.7, 1.0})[(difficulty or 1) + 1] or 0.7
	img('ttVaranda', 'qfc/tt_varanda', __BGX__, __BGY__)
	img('ttFrig', 'qfc/tt_frigorifico', __BGX__, __BGY__)
	img('ttShop', 'qfc/tt_shopping', __BGX__, __BGY__)
	img('ttCine', 'qfc/tt_cine', -260, -140); setScrollFactor('ttCine', 0, 0)
	makeLuaSprite('apagao', '', -900, -700); makeGraphic('apagao', 3200, 2200, '000000'); setScrollFactor('apagao', 0, 0); setProperty('apagao.alpha', 0); addLuaSprite('apagao', false)
	img('vinheta', 'qfc/tt_vinheta', 0, 0, 'hud', false)
	for i = 1, N_CINZA do
		local tg = 'cinza' .. i
		img(tg, 'qfc/tt_cinza', getRandomFloat(-40, 1280), getRandomFloat(-40, 720), 'hud', false)
		local e = getRandomFloat(0.5, 1.4); scaleObject(tg, e, e)
		setProperty(tg .. '.alpha', getRandomFloat(0.3, 0.75))
	end
	for i = 1, 14 do
		local tg = 'brasa' .. i
		img(tg, 'qfc/tt_brasa', getRandomFloat(0, 1280), getRandomFloat(200, 760), 'hud', false)
		local e = getRandomFloat(0.6, 1.5); scaleObject(tg, e, e); setBlendMode(tg, 'add'); setProperty(tg .. '.alpha', 0)
	end
	makeLuaSprite('barraCima', '', 0, -BARRA - 10); makeGraphic('barraCima', 1280, BARRA, '000000'); setObjectCamera('barraCima', 'hud'); addLuaSprite('barraCima', false)
	makeLuaSprite('barraBaixo', '', 0, 730); makeGraphic('barraBaixo', 1280, BARRA, '000000'); setObjectCamera('barraBaixo', 'hud'); addLuaSprite('barraBaixo', false)
	img('estatica', 'qfc/tt_estatica', 0, 0, 'other', true); scaleObject('estatica', 2, 2); setProperty('estatica.alpha', 0); setBlendMode('estatica', 'add')
	makeLuaText('cartaoNome', '', 1280, 0, 250); setTextSize('cartaoNome', 64); setTextColor('cartaoNome', 'E01818'); setTextBorder('cartaoNome', 5, '000000')
	setTextAlignment('cartaoNome', 'center'); setObjectCamera('cartaoNome', 'other'); setProperty('cartaoNome.alpha', 0); addLuaText('cartaoNome')
	makeLuaText('cartaoFrase', '', 1280, 0, 330); setTextSize('cartaoFrase', 30); setTextColor('cartaoFrase', 'D8D0D0'); setTextBorder('cartaoFrase', 3, '000000')
	setTextAlignment('cartaoFrase', 'center'); setObjectCamera('cartaoFrase', 'other'); setProperty('cartaoFrase.alpha', 0); addLuaText('cartaoFrase')
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'bf-qfc-dead')
end

-- cinza caindo (e brasas subindo no plano de cinema)
local function cai(tg, meio)
	if not meio then setProperty(tg .. '.y', -30); setProperty(tg .. '.x', getRandomFloat(-80, 1280)) end
	local y0 = getProperty(tg .. '.y'); local dur = getRandomFloat(6, 11) * (760 - y0) / 790
	doTweenY(tg .. 'Y', tg, 750, dur, 'linear'); doTweenX(tg .. 'X', tg, getProperty(tg .. '.x') + getRandomFloat(40, 170), dur, 'sineInOut')
	doTweenAngle(tg .. 'A', tg, getRandomFloat(-300, 300), dur, 'linear')
end
local function sobe(tg, meio)
	if not meio then setProperty(tg .. '.y', 740); setProperty(tg .. '.x', getRandomFloat(0, 1280)) end
	local dur = getRandomFloat(3, 6); setProperty(tg .. '.alpha', cine and getRandomFloat(0.5, 1) or 0)
	doTweenY(tg .. 'Y', tg, getRandomFloat(120, 380), dur, 'sineOut'); doTweenX(tg .. 'X', tg, getProperty(tg .. '.x') + getRandomFloat(-120, 120), dur, 'sineInOut')
	doTweenAlpha(tg .. 'F', tg, 0, dur, 'quadIn')
end
function onCreatePost()
	for i = 1, N_CINZA do cai('cinza' .. i, true) end
	for i = 1, 14 do sobe('brasa' .. i, true) end
	fundo(getProperty('dad.curCharacter'))
end
function onTweenCompleted(tag)
	if tag:sub(1, 5) == 'cinza' and tag:sub(-1) == 'Y' then cai(tag:sub(1, -2), false)
	elseif tag:sub(1, 5) == 'brasa' and tag:sub(-1) == 'Y' then sobe(tag:sub(1, -2), false)
	elseif tag == 'cartaoSome' then setProperty('cartaoFrase.alpha', 0) end
end

function fundo(d)
	local alvo = FUNDO[d] or 'ttVaranda'
	for _, f in ipairs({'ttVaranda', 'ttFrig', 'ttShop', 'ttCine'}) do setProperty(f .. '.visible', f == alvo) end
end
local function glitch(forte)
	setProperty('estatica.alpha', forte and 0.7 or 0.4)
	doTweenAlpha('estaticaA', 'estatica', 0, forte and 0.5 or 0.22, 'quadIn')
	cameraFlash('game', '8B0000', forte and 0.4 or 0.15, true)
	playSound('qfc/tt_glitch', forte and 0.5 or 0.22)
end
local function cartao(d)
	local c = NOME[d]
	if c == nil or visto[d] then return end
	visto[d] = true
	setTextString('cartaoNome', c[1]); setTextString('cartaoFrase', c[2])
	setProperty('cartaoNome.alpha', 1); setProperty('cartaoFrase.alpha', 1)
	setProperty('cartaoNome.y', cine and 200 or 250); setProperty('cartaoFrase.y', cine and 280 or 330)
	runTimer('cartaoSai', 2.4)
end
function onTimerCompleted(tag)
	if tag == 'cartaoSai' then doTweenAlpha('cartaoSome0', 'cartaoNome', 0, 0.6, 'quadIn'); doTweenAlpha('cartaoSome', 'cartaoFrase', 0, 0.6, 'quadIn')
	elseif tag == 'cartaoKaique' then cartao('kaique-exe') end
end
function onSongStart()
	setTextString('cartaoNome', 'TRIPLE TROUBLE'); setTextString('cartaoFrase', 'o pesadelo de Quarta-Feira de Cinzas')
	setProperty('cartaoNome.alpha', 1); setProperty('cartaoFrase.alpha', 1); runTimer('cartaoSai', 2.6); runTimer('cartaoKaique', 3.6)
end

-- PLANO DE CINEMA: pés do personagem (ox, oy no quadro fw x fh) num ponto da tela
local function poeNaTela(quem, sx, sy, fw, fh, ox, oy)
	local s = getProperty(quem .. '.scale.x')
	local wx, wy = CX + (sx - 640) / ZC, CY + (sy - 360) / ZC
	setProperty(quem .. '.x', wx - ox * s - fw * (1 - s) / 2)
	setProperty(quem .. '.y', wy - oy * s - fh * (1 - s) / 2)
end
local function entraCine()
	cine = true
	if gfName ~= nil then setProperty('gf.visible', false) end
	setProperty('isCameraOnForcedPos', true)
	setProperty('defaultCamZoom', ZC); setProperty('camGame.zoom', ZC)
	setProperty('camFollow.x', CX); setProperty('camFollow.y', CY)
	setProperty('camGame.scroll.x', CX - 640); setProperty('camGame.scroll.y', CY - 360)
	poeNaTela('dad', __TX__, __TY__, 1000, 1000, 500, 950)
	poeNaTela('boyfriend', __BX__, __BY__, 820, 760, 410, 760)
	setProperty('comboGroup.x', -330)   -- o "SICK!!" sai da frente do Toninho
	doTweenY('barraCimaY', 'barraCima', 0, 0.35, 'quadOut'); doTweenY('barraBaixoY', 'barraBaixo', 720 - BARRA, 0.35, 'quadOut')
end
local function saiCine()
	cine = false
	if gfName ~= nil then setProperty('gf.visible', true) end
	setProperty('isCameraOnForcedPos', false)
	setProperty('defaultCamZoom', 0.8); setProperty('camGame.zoom', 0.8)
	setProperty('comboGroup.x', 0)
	cameraSetTarget(mustHitSection and 'boyfriend' or 'dad')
	setProperty('camGame.scroll.x', getProperty('camFollow.x') - 640); setProperty('camGame.scroll.y', getProperty('camFollow.y') - 360)
	doTweenY('barraCimaY', 'barraCima', -BARRA - 10, 0.35, 'quadIn'); doTweenY('barraBaixoY', 'barraBaixo', 730, 0.35, 'quadIn')
end

function onUpdate(el)
	t = t + el
	if cine then   -- câmera "na mão": respira devagar
		setProperty('camFollow.x', CX + math.sin(t * 0.55) * 10); setProperty('camFollow.y', CY + math.sin(t * 0.8 + 1) * 6)
	end
	if getProperty('estatica.alpha') > 0 then setProperty('estatica.x', getRandomFloat(-40, 0)); setProperty('estatica.y', getRandomFloat(-40, 0)) end
end

-- DRENO DE VIDA: cada nota da turma puxa um pouco (nunca mata). Mais forte no Difícil.
function opponentNoteHit(id, dir, tipo, sus)
	if sus or dreno <= 0 then return end
	local h = getProperty('health')
	if h > piso then setProperty('health', math.max(piso, h - dreno)) end
end

function onEvent(nome, v1, v2)
	if nome == 'Dreno de Vida' then dreno = (tonumber(v1) or 0) * 0.012 * ESC
	elseif nome == 'Change Character' and (v1 == 'dad' or v1 == '1' or v1 == 'opponent') then
		fundo(v2); glitch(not (getSongPosition() > 289900 and getSongPosition() < 290900)); cartao(v2)
	elseif nome == 'Plano de Cinema' then
		if v1 == '1' then zBase = nil; entraCine() else saiCine() end
	elseif nome == 'Degrau de Zoom' then   -- a câmera chega mais perto a cada "HA" (e volta no fim), como na risada do Eggman
		if cine then return end
		local k = tonumber(v1) or 0
		if k > 0 then
			if zBase == nil then zBase = getProperty('defaultCamZoom') end
			local z = zBase + 0.07 * k
			setProperty('defaultCamZoom', z); setProperty('camGame.zoom', z); cameraShake('game', 0.003 + 0.0015 * k, 0.12)
		elseif zBase ~= nil then
			setProperty('defaultCamZoom', zBase); zBase = nil
		end
	elseif nome == 'Luz de Cinzas' then   -- apagão: só os dois, em vermelho
		local on = v1 == '1'
		setProperty('apagao.alpha', on and 0.93 or 0)
		local cor = getColorFromHex(on and 'FF3A3A' or 'FFFFFF')
		setProperty('dad.color', cor); setProperty('boyfriend.color', cor)
		if on then playAnim('dad', 'risada', true); setProperty('dad.specialAnim', true); glitch(true) end
	end
end
'''
lua = lua.replace('__BGX__', '-1130').replace('__BGY__', '-485')
lua = lua.replace('__TX__', '490').replace('__TY__', '700').replace('__BX__', '1010').replace('__BY__', '790')
assert '__' not in lua, [l for l in lua.split('\n') if '__' in l][:3]
txt(lua, 'stages', 'cinzas.lua')

# ---------------- notas especiais e eventos ----------------
txt('''-- Cinza: nota preta com borda vermelha. NAO aperta! Apertou = perde vida e a tela chia. Deixar passar nao conta erro.
function onCreate()
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'Cinza' then
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.r', getColorFromHex('2B2626'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.g', getColorFromHex('C21414'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.b', getColorFromHex('000000'))
			setPropertyFromGroup('unspawnNotes', i, 'ignoreNote', true)
			setPropertyFromGroup('unspawnNotes', i, 'hitCausesMiss', true)
			setPropertyFromGroup('unspawnNotes', i, 'lowPriority', true)
			setPropertyFromGroup('unspawnNotes', i, 'missHealth', ({0.2, 0.25, 0.3})[(difficulty or 1) + 1] or 0.25)
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.disabled', true)
		end
	end
end
function noteMiss(id, dir, tipo, sus)
	if tipo == 'Cinza' then cameraFlash('hud', '550000', 0.35, true); cameraShake('hud', 0.008, 0.2) end
end
''', 'custom_notetypes', 'Cinza.lua')
txt('''-- Confete: nota dourada (o confete do Carnaval que sobrou). Acertou = recupera vida. Deixar passar nao conta erro.
local pegos, total = 0, 0
function onCreate()
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'Confete' then
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.r', getColorFromHex('FFC21A'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.g', getColorFromHex('FFFFFF'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.b', getColorFromHex('8A3A00'))
			setPropertyFromGroup('unspawnNotes', i, 'ignoreNote', true)
			if not getPropertyFromGroup('unspawnNotes', i, 'isSustainNote') then total = total + 1 end
		end
	end
	if total > 0 then
		makeLuaText('confetes', 'Confetes: 0/' .. total, 300, 30, 660); setTextSize('confetes', 22); setTextColor('confetes', 'FFC21A'); setTextBorder('confetes', 2, '000000')
		setTextAlignment('confetes', 'left'); setObjectCamera('confetes', 'hud'); addLuaText('confetes')
	end
end
function goodNoteHit(id, dir, tipo, sus)
	if tipo ~= 'Confete' or sus then return end
	pegos = pegos + 1; setTextString('confetes', 'Confetes: ' .. pegos .. '/' .. total)
	setProperty('health', math.min(2, getProperty('health') + 0.12))
end
''', 'custom_notetypes', 'Confete.lua')
txt('''-- Risada: as 4 colcheias do "HA! HA! HA! HA!" do Coach Valdo.exe, no lugar da risada do Eggman (Triple Trouble).
-- Como no eggmanLauch.lua do Sonic.exe: nessas notas ele nao canta pra seta, ele gargalha. Aqui cada "HA" e um tranco
-- (risada1, risada2, risada1) em cima da batida, e o ultimo (risadaFim) abre os bracos e desaba de volta.
local n, ult = 0, -1e9
function onCreate()
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'Risada' then
			setPropertyFromGroup('unspawnNotes', i, 'noAnimation', true)
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.r', getColorFromHex('C21414'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.g', getColorFromHex('FFE3E3'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.b', getColorFromHex('3A0000'))
		end
	end
end
function opponentNoteHit(id, dir, tipo, sus)
	if tipo ~= 'Risada' or sus then return end
	local t = getSongPosition()
	if t - ult > 300 then n = 0 end
	ult = t; n = n + 1
	local a = n >= 4 and 'risadaFim' or (n % 2 == 1 and 'risada1' or 'risada2')
	playAnim('dad', a, true); setProperty('dad.specialAnim', true)
	if n >= 4 then   -- o ultimo "HAAA": ele fica vermelho e a tela treme (sem flash, pra ver os bracos abertos)
		setProperty('dad.color', getColorFromHex('FF4A4A')); doTweenColor('risadaCor', 'dad', 'FFFFFF', 0.55, 'quadIn')
		cameraShake('game', 0.012, 0.35)
	end
end
''', 'custom_notetypes', 'Risada.lua')
for nome, desc in [('Dreno de Vida', 'Cada nota do oponente tira vida do BF (nunca mata).\nValor 1: força (0.5 = fraco, 1 = forte). Valor 2: não usado.'),
                   ('Plano de Cinema', 'Liga (1) ou desliga (0) o plano de cinema do Toninho.exe:\nBF de costas, câmera parada, faixas pretas.'),
                   ('Luz de Cinzas', 'Apagão vermelho: 1 liga, 0 desliga.'),
                   ('Degrau de Zoom', 'Risada do Valdo.exe: a câmera chega mais perto um degrau (1 a 4); 0 volta pro zoom de antes.')]:
    txt(desc, 'custom_events', nome + '.txt')

# ---------------- a semana secreta ----------------
menu('toninho-exe', 330, 0, [('M toninho-exe idle', ['idle']), ('M toninho-exe risada', ['risada'])])
menu('bf-nervoso', 280, 1, [('M bf-nervoso idle', ['idle']), ('M bf-nervoso hey', ['hey'])])
menu('gf-medo', 300, 2, [('M gf-medo dance', ['danceLeft', 'danceRight'])])
sem = Image.new('RGBA', (520, 130)); d = ImageDraw.Draw(sem)
d.text((260, 66), 'TRIPLE TROUBLE', font=FNT_TT(62), fill='#D41C1C', anchor='mm', stroke_width=6, stroke_fill='#120000'); sem.save(p('images', 'storymenu', 'qfc-secreta.png'))
js({'songs': [['Triple Trouble', 'toninho-exe', [120, 14, 22]]], 'weekCharacters': ['toninho-exe', 'bf-nervoso', 'gf-medo'], 'weekBackground': 'cinzas',
    'weekBefore': 'qfc-final', 'storyName': 'SECRETA: o pesadelo de Quarta-Feira de Cinzas', 'weekName': 'Musica Secreta: Triple Trouble', 'freeplayColor': [120, 14, 22],
    'startUnlocked': bool(os.environ.get('QFC_TESTE_SECRETA')), 'hiddenUntilUnlocked': True, 'hideStoryMode': False, 'hideFreeplay': False, 'difficulties': ''}, 'weeks', 'qfc-secreta.json')
txt('qfc\nqfc-dutra\nqfc-final\nqfc-secreta\nqfc-2hot\nqfc-2hot-pencil\nqfc-2hot-kaique\nqfc-2hot-valdo\nqfc-previa-dutra\n', 'weeks', 'weekList.txt')
