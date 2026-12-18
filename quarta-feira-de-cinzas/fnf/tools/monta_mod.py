# monta a pasta do mod para o Psych Engine 1.0: build/QuartaFeiraDeCinzas/  (copie para PsychEngine/mods/)
import os, sys, json, shutil, subprocess, glob
from PIL import Image, ImageFilter, ImageEnhance
sys.path.insert(0, os.path.dirname(__file__)); import sparrow as S

AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..'); B = os.path.join(RAIZ, 'build')
MOD = os.path.join(B, 'QuartaFeiraDeCinzas'); SPR = os.path.join(B, 'sprites'); EXT = os.path.join(B, 'extras')
NOTAS = json.load(open(os.path.join(B, 'musica', 'notas.json'))); BPM = NOTAS['bpm']; COMP = 4 * 60 / BPM
shutil.rmtree(MOD, ignore_errors=True)
def p(*a):
    f = os.path.join(MOD, *a); os.makedirs(os.path.dirname(f), exist_ok=True); return f
def js(obj, *a): json.dump(obj, open(p(*a), 'w'), indent='\t', ensure_ascii=False)
def txt(s, *a): open(p(*a), 'w').write(s)
def ogg(src, dst, extra=()):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *extra, '-i', src, '-c:a', 'libvorbis', '-q:a', '6', '-ar', '44100', p(*dst)], check=True)

# ---------------- pack ----------------
js({'name': 'Quarta-Feira de Cinzas', 'description': 'BF e GF chegam na Rua da Folia e encaram o Toninho do Rapidinho. Uma música (Rapidinho), 3 dificuldades, cutscene e cenário com a turma da série reagindo.',
    'restart': False, 'runsGlobally': True, 'color': [242, 168, 29], 'discordRPC': '863222024192262205', 'iconFramerate': 10}, 'pack.json')
Image.open(os.path.join(EXT, 'icon_toninho-qfc_0.png')).save(p('pack.png'))

# ---------------- música + charts ----------------
for n in ['Inst', 'Voices-Player', 'Voices-Opponent']: ogg(os.path.join(B, 'musica', n + '.wav'), ('songs', 'rapidinho', n + '.ogg'))
subprocess.run([sys.executable, os.path.join(AQUI, 'chart.py'), os.path.dirname(p('data', 'rapidinho', 'x'))], check=True, stdout=subprocess.DEVNULL)
# música do menu: o refrão (compassos 14–22) em loop, 130 BPM pra GF do título dançar no tempo
ogg(os.path.join(B, 'musica', 'Inst.wav'), ('music', 'freakyMenu.ogg'), ['-ss', f'{14 * COMP:.4f}', '-t', f'{8 * COMP:.4f}'])

# ---------------- personagens ----------------
def anim(nome, prefixo, loop=False, fps=24, ind=()):
    return {'offsets': [0, 0], 'loop': loop, 'fps': fps, 'anim': nome, 'indices': list(ind), 'name': prefixo}
def copia_sheet(nome, dst, troca=()):
    shutil.copy(os.path.join(SPR, nome + '.png'), p(*dst) + '.png'); x = open(os.path.join(SPR, nome + '.xml')).read()
    for a, b in troca: x = x.replace(a, b)
    open(p(*dst) + '.xml', 'w').write(x)
DIRS = ['LEFT', 'DOWN', 'UP', 'RIGHT']
# o prefixo "singLEFT" também pegaria "singLEFTmiss" no Flixel: os quadros de erro viram "missLEFT"
copia_sheet('bf-qfc', ('images', 'characters', 'bf-qfc'), [(f'bf-qfc sing{d}miss', f'bf-qfc miss{d}') for d in DIRS])
copia_sheet('toninho-qfc', ('images', 'characters', 'toninho-qfc'))
copia_sheet('gf-qfc', ('images', 'characters', 'gf-qfc'))
ESC = {'bf-qfc': 0.92, 'toninho-qfc': 0.9, 'gf-qfc': 0.85}
base = lambda img, icon, cor, flip, esc, cam, anims: {'animations': anims, 'no_antialiasing': False, 'image': 'characters/' + img, 'position': [0, 0], 'healthicon': icon,
    'flip_x': flip, 'healthbar_colors': cor, 'camera_position': cam, 'sing_duration': 4, 'scale': esc, 'vocals_file': '', '_editor_isPlayer': False}
js(base('bf-qfc', 'bf-qfc', [49, 176, 209], True, ESC['bf-qfc'], [-60, 20],
        [anim('idle', 'bf-qfc idle')] + [anim('sing' + d, 'bf-qfc sing' + d) for d in DIRS] + [anim(f'sing{d}miss', 'bf-qfc miss' + d) for d in DIRS] + [anim('hey', 'bf-qfc hey')]), 'characters', 'bf-qfc.json')
js(base('toninho-qfc', 'toninho-qfc', [242, 168, 29], False, ESC['toninho-qfc'], [60, 20],
        [anim('idle', 'toninho-qfc idle')] + [anim('sing' + d, 'toninho-qfc sing' + d) for d in DIRS] + [anim('hey', 'toninho-qfc hey')]), 'characters', 'toninho-qfc.json')
js(base('gf-qfc', 'gf-qfc', [168, 53, 42], False, ESC['gf-qfc'], [0, 0],
        [anim('danceLeft', 'gf-qfc danceLeft'), anim('danceRight', 'gf-qfc danceRight'), anim('cheer', 'gf-qfc cheer'), anim('sad', 'gf-qfc sad', True),
         anim('hairBlow', 'gf-qfc hairBlow', True), anim('hairFall', 'gf-qfc hairFall')]), 'characters', 'gf-qfc.json')
# game over: o BF do mod (erro pra baixo = cai; parado = loop; hey = confirma)
js(base('bf-qfc', 'bf-qfc', [49, 176, 209], True, ESC['bf-qfc'], [0, 0],
        [anim('firstDeath', 'bf-qfc missDOWN', fps=12), anim('deathLoop', 'bf-qfc missDOWN', True, fps=24, ind=[10, 11, 10, 11, 10, 11, 10, 11]), anim('deathConfirm', 'bf-qfc hey')]), 'characters', 'bf-qfc-dead.json')

# ícones da barra de vida (300x150: normal | perdendo) e dos créditos
for n in ['bf-qfc', 'toninho-qfc', 'gf-qfc']:
    im = Image.new('RGBA', (300, 150)); [im.paste(Image.open(os.path.join(EXT, f'icon_{n}_{k}.png')), (150 * k, 0)) for k in (0, 1)]; im.save(p('images', 'icons', f'icon-{n}.png'))
for n, src in [('qfc', 'toninho-qfc'), ('bfchromatic', 'bf-qfc'), ('turma', 'zefa')]: Image.open(os.path.join(EXT, f'icon_{src}_0.png')).save(p('images', 'credits', n + '.png'))

# ---------------- cenário: Rua da Folia ----------------
for n in ['rua_tarde', 'rua_roxo']: shutil.copy(os.path.join(RAIZ, 'cenario', n + '.png'), p('images', 'qfc', n + '.png'))
for n in ['zefa', 'kaique', 'rose', 'baltazar', 'jussara', 'helena', 'toninho', 'foliao_abada', 'foliao_pirata', 'foliao_marinheiro', 'zumbi_abada', 'zumbi_pirata', 'zumbi_marinheiro', 'cameo_kaique', 'cameo_zefa']:
    copia_sheet(n, ('images', 'qfc', n))
# mundo: chão (pés) em y=760; o meio-fio da imagem (y≈1185 de 1500) fica logo atrás dos pés
CHAO = 760; BG = (-1130, CHAO - 1185 - 60)
POS = {'bf': (1090, CHAO, 'bf-qfc', (320, 656)), 'dad': (250, CHAO, 'toninho-qfc', (300, 680)), 'gf': (680, CHAO - 45, 'gf-qfc', (490, 760))}
pos = {k: [round(x - o[0] * ESC[c]), round(y - o[1] * ESC[c])] for k, (x, y, c, o) in POS.items()}
js({'directory': '', 'defaultZoom': 0.8, 'stageUI': '', 'isPixelStage': False, 'boyfriend': pos['bf'], 'girlfriend': pos['gf'], 'opponent': pos['dad'], 'hide_girlfriend': False,
    'camera_boyfriend': [0, 0], 'camera_opponent': [0, 0], 'camera_girlfriend': [0, 0], 'camera_speed': 1,
    'preload': {'images/qfc/rua_tarde': 1, 'images/qfc/rua_roxo': 1}, '_editorMeta': {'dad': 'toninho-qfc', 'boyfriend': 'bf-qfc', 'gf': 'gf-qfc'}}, 'stages', 'rua-da-folia.json')
# plateia na calçada (atrás de todo mundo), foliões na frente (viram zumbis na virada), cameos nos cantos
PLATEIA = [('helena', -260, 0.85), ('zefa', 20, 0.9), ('toninho', 140, 0.9), ('kaique', 470, 0.9), ('rose', 900, 0.9), ('baltazar', 1380, 0.9), ('jussara', 1620, 0.85)]
CALCADA = CHAO - 70
lua_plat = '\n'.join(f"\tplateia('{n}', {x - 180 * e:.0f}, {CALCADA - 485 * e:.0f}, {e})" for n, x, e in PLATEIA)
FOLIA = [('abada', -120, 1.3), ('pirata', 1330, 1.3), ('marinheiro', 1560, 1.2)]
lua_folia = '\n'.join(f"\tfoliao('{n}', {x - 210 * e:.0f}, {CHAO + 470 - 545 * e:.0f}, {e})" for n, x, e in FOLIA)
VIRADA = 40 * 4; REFROES = [14 * 4, 30 * 4, 48 * 4]
txt(f'''-- Rua da Folia (Quarta-Feira de Cinzas): cenário, plateia reagindo, foliões e cameos
local plat = {{}}
local fol = {{}}
local especial = {{}}
local acertos = 0

function plateia(n, x, y, e)
	makeAnimatedLuaSprite(n, 'qfc/' .. n, x, y)
	addAnimationByPrefix(n, 'danceLeft', n .. ' danceLeft', 24, false)
	addAnimationByPrefix(n, 'danceRight', n .. ' danceRight', 24, false)
	addAnimationByPrefix(n, 'hey', n .. ' hey', 24, false)
	addAnimationByPrefix(n, 'medo', n .. ' medo', 24, false)
	scaleObject(n, e, e)
	setScrollFactor(n, 0.97, 0.97)
	addLuaSprite(n, false)
	playAnim(n, 'danceLeft', true)
	table.insert(plat, n)
end

function foliao(n, x, y, e)
	for _, v in ipairs({{'foliao_', 'zumbi_'}}) do
		local t = v .. n
		makeAnimatedLuaSprite(t, 'qfc/' .. t, x, y)
		addAnimationByPrefix(t, 'danceLeft', t .. ' danceLeft', 24, false)
		addAnimationByPrefix(t, 'danceRight', t .. ' danceRight', 24, false)
		scaleObject(t, e, e)
		setScrollFactor(t, 1.25, 1.25)
		addLuaSprite(t, true)
		setProperty(t .. '.visible', v == 'foliao_')
		table.insert(fol, t)
	end
end

function onCreate()
	makeLuaSprite('ruaTarde', 'qfc/rua_tarde', {BG[0]}, {BG[1]})
	addLuaSprite('ruaTarde', false)
	makeLuaSprite('ruaRoxo', 'qfc/rua_roxo', {BG[0]}, {BG[1]})
	setProperty('ruaRoxo.alpha', 0)
	addLuaSprite('ruaRoxo', false)
{lua_plat}
{lua_folia}
	for _, n in ipairs({{'cameo_kaique', 'cameo_zefa'}}) do
		makeAnimatedLuaSprite(n, 'qfc/' .. n, 0, 0)
		addAnimationByPrefix(n, 'acena', n .. ' acena', 24, true)
		setObjectCamera(n, 'hud')
		scaleObject(n, 0.55, 0.55)
		setProperty(n .. '.y', 760)
		addLuaSprite(n, true)
	end
	setProperty('cameo_kaique.x', -60)
	setProperty('cameo_zefa.x', 1280 - 396 + 60)
	setProperty('cameo_zefa.flipX', true)
	if not lowQuality then
		makeLuaSprite('vinheta', '', 0, 0)
		makeGraphic('vinheta', 1280, 720, '3a0b5c')
		setObjectCamera('vinheta', 'hud')
		setProperty('vinheta.alpha', 0)
		setBlendMode('vinheta', 'multiply')
		addLuaSprite('vinheta', false)
	end
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'bf-qfc-dead')
end

-- quem está cantando sai da calçada (sem clone); o Toninho vai pra calçada quando não é ele no microfone
local function quemCanta()
	local d = string.gsub(getProperty('dad.curCharacter'), '%-qfc', '')
	for _, n in ipairs(plat) do setProperty(n .. '.visible', n ~= d) end
	for _, n in ipairs({{'kaique', 'zefa'}}) do setProperty('cameo_' .. n .. '.visible', n ~= d) end
end
function onCreatePost() quemCanta() end

local function toca(n, a)
	playAnim(n, a, true)
	especial[n] = a
end

function onBeatHit()
	local lado = (curBeat % 2 == 0) and 'danceLeft' or 'danceRight'
	for _, n in ipairs(plat) do
		if especial[n] == nil or getProperty(n .. '.animation.curAnim.finished') then
			especial[n] = nil
			playAnim(n, lado, true)
		end
	end
	for _, n in ipairs(fol) do playAnim(n, lado, true) end
	-- a virada: a rua fica roxa e os foliões viram zumbis
	if curBeat == {VIRADA} then
		cancelTween('escurece')
		cameraFlash('game', 'FFFFFF', 0.7, true)
		setProperty('ruaRoxo.alpha', 1)
		setProperty('vinheta.alpha', 0.25)
		for _, n in ipairs(fol) do setProperty(n .. '.visible', string.find(n, 'zumbi_') ~= nil) end
		for _, n in ipairs(plat) do toca(n, 'medo') end
	end
	if curBeat == {VIRADA - 8} then doTweenAlpha('escurece', 'ruaRoxo', 0.35, {7 * 60 / BPM:.3f}, 'sineInOut') end
	-- cameos: a turma aparece no canto e acena durante os refrões
	for i, b in ipairs({{{', '.join(map(str, REFROES))}}}) do
		local n = (i % 2 == 1) and 'cameo_kaique' or 'cameo_zefa'
		if curBeat == b then doTweenY('sobe' .. n, n, 720 - 330, 0.45, 'backOut') end
		if curBeat == b + 14 then doTweenY('desce' .. n, n, 760, 0.45, 'backIn') end
	end
end

function goodNoteHit(id, dir, tipo, sustain)
	if sustain then return end
	acertos = acertos + 1
	if acertos % 40 == 0 then for _, n in ipairs(plat) do toca(n, 'hey') end end
end

function noteMiss(id, dir, tipo, sustain)
	acertos = 0
	local n = plat[getRandomInt(1, #plat)]
	toca(n, 'medo')
end

function onEvent(nome, v1, v2)
	if nome == 'Hey!' then for _, n in ipairs(plat) do toca(n, 'hey') end end
	if nome == 'Change Character' then quemCanta() end
end
''', 'stages', 'rua-da-folia.lua')

# ---------------- cutscene (só no Story Mode, uma vez) ----------------
shutil.copy(os.path.join(B, 'cutscene', 'rapidinho-cutscene.mp4'), p('videos', 'rapidinho-cutscene.mp4'))
txt('''-- cutscene: BF e GF chegando na Rua da Folia (30 s), antes da contagem
local liberado = false
function onStartCountdown()
	if isStoryMode and not seenCutscene and not liberado then
		liberado = true
		startVideo('rapidinho-cutscene')
		return Function_Stop
	end
	return Function_Continue
end
''', 'data', 'rapidinho', 'script.lua')

# ---------------- semana, story mode e freeplay ----------------
js({'songs': [['Rapidinho', 'toninho-qfc', [242, 168, 29]]], 'weekCharacters': ['toninho-qfc', 'bf-qfc', 'gf-qfc'], 'weekBackground': 'rua',
    'weekBefore': 'tutorial', 'storyName': 'BF vs Toninho na Rua da Folia', 'weekName': 'Quarta-Feira de Cinzas', 'freeplayColor': [242, 168, 29],
    'startUnlocked': True, 'hiddenUntilUnlocked': False, 'hideStoryMode': False, 'hideFreeplay': False, 'difficulties': ''}, 'weeks', 'qfc.json')
txt('qfc\n', 'weeks', 'weekList.txt')
shutil.copy(os.path.join(EXT, 'semana.png'), p('images', 'storymenu', 'qfc.png'))
bg = Image.open(os.path.join(RAIZ, 'cenario', 'rua_tarde.png')).convert('RGB'); bg = bg.crop((200, 300, 3100, 300 + 2900 * 400 // 1280)).resize((1280, 400), Image.LANCZOS); bg.save(p('images', 'menubackgrounds', 'menu_rua.png'))
# personagens do menu: só idle (e hey do BF), menores e recortados
def menu(nome, alvo_alt, slot, anims, flip=False):
    q = S.le(os.path.join(SPR, nome)); fr = []
    for novo, pre in anims: fr += [(f'{novo}{i:04d}', f) for i, f in enumerate(sum([S.anim(q, f'{nome} {a}') for a in pre], []))]
    caixa = None
    for _, f in fr:
        b = f.getbbox(); caixa = b if caixa is None else (min(caixa[0], b[0]), min(caixa[1], b[1]), max(caixa[2], b[2]), max(caixa[3], b[3]))
    k = alvo_alt / (caixa[3] - caixa[1]); fr = [(n, S.escala(f.crop(caixa), k)) for n, f in fr]; w, h = fr[0][1].size
    S.escreve(p('images', 'menucharacters', 'menu_' + nome), fr)
    sx = 1280 * 0.25 * (1 + slot) - 150; cx = 1280 * 0.25 * (1 + slot) + 10
    js({'image': 'menu_' + nome, 'scale': 1, 'position': [round(sx + w / 2 - cx), round(70 - (56 + 386 - 18 - h))], 'idle_anim': anims[0][0], 'confirm_anim': anims[-1][0], 'flipX': flip, 'antialiasing': True},
       'images', 'menucharacters', nome + '.json')
menu('toninho-qfc', 330, 0, [('M toninho idle', ['idle'])])
menu('bf-qfc', 280, 1, [('M bf idle', ['idle']), ('M bf hey', ['hey'])])
menu('gf-qfc', 300, 2, [('M gf dance', ['danceLeft', 'danceRight'])])

# ---------------- tela de título ----------------
S.escreve(p('images', 'logoBumpin'), [(f'logo bumpin{i:04d}', Image.open(f)) for i, f in enumerate(sorted(glob.glob(os.path.join(EXT, 'logo_*.png'))))])
en = []
for k, pre in [('idle', 'ENTER IDLE'), ('press', 'ENTER PRESSED'), ('freeze', 'ENTER FREEZE')]:
    en += [(f'{pre}{i:04d}', Image.open(f)) for i, f in enumerate(sorted(glob.glob(os.path.join(EXT, f'enter_{k}_*.png'))))]
S.escreve(p('images', 'titleEnter'), en)
q = S.le(os.path.join(SPR, 'gf-qfc')); gfd = S.anim(q, 'gf-qfc danceLeft') + S.anim(q, 'gf-qfc danceRight')
S.escreve(p('images', 'gfDanceTitle'), [(f'gfDance{i:04d}', S.escala(f, 0.78)) for i, f in enumerate(gfd)])
nl, nr = len(S.anim(q, 'gf-qfc danceLeft')), len(gfd)
tb = Image.open(os.path.join(RAIZ, 'cenario', 'rua_roxo.png')).convert('RGB').crop((300, 250, 300 + 2400, 250 + 1350)).resize((1280, 720), Image.LANCZOS)
tb = ImageEnhance.Brightness(tb.filter(ImageFilter.GaussianBlur(3))).enhance(0.55); tb.save(p('images', 'titleBG.png'))
js({'titlex': -110, 'titley': -20, 'startx': 90, 'starty': 590, 'gfx': 600, 'gfy': 90, 'backgroundSprite': 'titleBG', 'bpm': BPM, 'animation': 'gfDance',
    'dance_left': list(range(0, nl)), 'dance_right': list(range(nl, nr)), 'idle': False}, 'images', 'gfDanceTitle.json')
txt('\n'.join(['quarta-feira de cinzas--e a folia não acabou', 'olha o rapidinho--entrega em cinco minutos', 'bf versus toninho--na rua da folia',
               'açaí no isopor--e zumbi no bloco', 'bip bop--se liga no pedido', 'o bloco passou--e alguém ficou', 'a turma tá na calçada--assistindo tudo']) + '\n', 'data', 'introText.txt')

# ---------------- cover: 2Hot com o Toninho no lugar do Pico (só no Freeplay) ----------------
# voz nova vem do tools/cover_2hot.py (MIDIs do Pico); instrumental e Darnell são os originais da 2Hot.
# Cenário, Darnell, Nene e os charts são os da Weekend 1 que já vêm no Psych; só o jogador vira o Toninho.
COV = os.path.join(B, 'cover_2hot'); ORIG = '/opt/psych/PsychEngine/assets'
for n in ['Inst', 'Voices-Player', 'Voices-Opponent']: ogg(os.path.join(COV, n + '.wav'), ('songs', '2hot-toninho', n + '.ogg'))
for dif in ['', '-easy', '-hard']:
    c = json.load(open(os.path.join(ORIG, 'shared', 'data', '2hot', f'2hot{dif}.json')))
    c['song']['song'] = '2Hot Toninho'; c['song']['player1'] = 'toninho-player'
    js(c, 'data', '2hot-toninho', f'2hot-toninho{dif}.json')
shutil.copy(os.path.join(ORIG, 'shared', 'data', '2hot', 'notetypes.txt'), p('data', '2hot-toninho', 'notetypes.txt'))
# Toninho jogador: virado pra esquerda (por isso LEFT/RIGHT trocados) + quadros de erro roxos, como os do BF
# sheet com a etiqueta "AÇAÍ" desenhada invertida (exporta_sprites.mjs toninho-qfc:esp): depois do flip do jogo ela fica legível
q = S.le(os.path.join(SPR, 'toninho-qfc-esp'))
def roxo(f):
    r, g, b, a = f.split(); L = Image.merge('RGB', (r, g, b)).convert('L')
    return Image.merge('RGBA', (L.point(lambda v: int(v * 0.55 + 45)), L.point(lambda v: int(v * 0.42 + 25)), L.point(lambda v: int(v * 0.75 + 70)), a))
fr = list(q) + [(f'toninho-player miss{d}{i:04d}', roxo(f)) for d in DIRS for i, f in enumerate(S.anim(q, f'toninho-qfc sing{d}')[:8])]
S.escreve(p('images', 'characters', 'toninho-player'), fr)
TROCA = {'LEFT': 'RIGHT', 'RIGHT': 'LEFT', 'UP': 'UP', 'DOWN': 'DOWN'}
# tamanho e lugar do Pico: pés na mesma linha e mesma altura na tela (Pico 461 px; Toninho 484 px × 0.95)
js(dict(base('toninho-player', 'toninho-qfc', [242, 168, 29], False, 0.95, [200, 125],
        [anim('idle', 'toninho-qfc idle')] + [anim('sing' + d, 'toninho-qfc sing' + TROCA[d]) for d in DIRS] +
        [anim(f'sing{d}miss', 'toninho-player miss' + TROCA[d]) for d in DIRS] + [anim('hey', 'toninho-qfc hey')]), position=[-56, 120], _editor_isPlayer=True),
   'characters', 'toninho-player.json')
nm_ = len(S.anim(q, 'toninho-qfc singDOWN')[:8])
js(dict(base('toninho-player', 'toninho-qfc', [242, 168, 29], False, 0.95, [0, 0],
        [anim('firstDeath', 'toninho-player missUP', fps=12), anim('deathLoop', 'toninho-player missUP', True, ind=[nm_ - 2, nm_ - 1] * 4),
         anim('deathConfirm', 'toninho-qfc hey')]), position=[-56, 120]), 'characters', 'toninho-player-dead.json')
txt("""-- 2Hot (cover do Toninho): o game over usa o Toninho em vez do Pico
function onCreatePost()
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'toninho-player-dead')
end
function onGameOver()
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'toninho-player-dead')
	return Function_Continue
end
""", 'data', '2hot-toninho', 'script.lua')
js({'songs': [['2Hot Toninho', 'toninho-qfc', [242, 168, 29]]], 'weekCharacters': ['darnell', 'toninho-qfc', 'nene'], 'weekBackground': 'phillystreets',
    'weekBefore': 'qfc', 'storyName': '2Hot - cover do Toninho', 'weekName': '2Hot (Toninho)', 'freeplayColor': [242, 168, 29],
    'startUnlocked': True, 'hiddenUntilUnlocked': False, 'hideStoryMode': True, 'hideFreeplay': False, 'difficulties': ''}, 'weeks', 'qfc-2hot.json')

# ---------------- cover: 2Hot com a Pencil (BFDI) no lugar do Pico ----------------
# voz: chromatic de fala da Pencil (tools/escala_personagem.py + VOZ=pencil OITAVA=-12 tools/cover_2hot.py)
# sprites: fontes/pencil_sprites/*.webp (animados, ordem idle/left/down/up/right, ela olhando pra direita)
from PIL import ImageSequence, ImageOps
PSP = os.path.join(RAIZ, 'fontes', 'pencil_sprites'); PCOV = os.path.join(B, 'cover_2hot_pencil')
for n in ['Inst', 'Voices-Player', 'Voices-Opponent']: ogg(os.path.join(PCOV, n + '.wav'), ('songs', '2hot-pencil', n + '.ogg'))
for dif in ['', '-easy', '-hard']:
    c = json.load(open(os.path.join(ORIG, 'shared', 'data', '2hot', f'2hot{dif}.json')))
    c['song']['song'] = '2Hot Pencil'; c['song']['player1'] = 'pencil-player'
    js(c, 'data', '2hot-pencil', f'2hot-pencil{dif}.json')
shutil.copy(os.path.join(ORIG, 'shared', 'data', '2hot', 'notetypes.txt'), p('data', '2hot-pencil', 'notetypes.txt'))
# todos os quadros num quadro comum de 200x300 com a ponta do lápis no mesmo ponto (sem offsets no json),
# já espelhados pra ela olhar pro Darnell; espelhar troca o lado da pose: a "left" original vira singRIGHT
import numpy as np
PW, PH, PAX, PAY = 200, 300, 100, 250
def ponta(im):
    a = np.array(im).astype(int); body = (a[..., 3] > 200) & (a[..., 0] > 200) & (a[..., 0] - a[..., 2] > 40)
    ys, xs = np.where(body); yb = ys.max(); return np.where(body[yb - 6:yb + 1].any(0))[0].mean(), yb
pq = []
for arq, nome in [('idle', 'idle'), ('left', 'singRIGHT'), ('down', 'singDOWN'), ('up', 'singUP'), ('right', 'singLEFT')]:
    fr = [x.convert('RGBA').copy() for x in ImageSequence.Iterator(Image.open(os.path.join(PSP, arq + '.webp')))]
    px, py = ponta(fr[0])
    for i, f in enumerate(fr):
        c = Image.new('RGBA', (PW, PH)); c.alpha_composite(f, (round(PAX - px), int(PAY - py))); pq.append((f'pencil {nome}{i:04d}', ImageOps.mirror(c)))
pq += [(f'pencil {d}miss{i:04d}', roxo(f)) for d in DIRS for i, f in enumerate(S.anim(pq, f'pencil sing{d}')[:8])]
S.escreve(p('images', 'characters', 'pencil-player'), pq)
Image.open(os.path.join(PSP, 'icones.webp')).convert('RGBA').save(p('images', 'icons', 'icon-pencil.png'))
Image.open(os.path.join(PSP, 'icones.webp')).convert('RGBA').crop((0, 0, 150, 150)).save(p('images', 'credits', 'pencil.png'))
# 1.7x: 437 px de altura (Pico 461); pés e câmera no mesmo lugar do Toninho/Pico
PESC, PPOS = 1.7, [65, 310]
js(dict(base('pencil-player', 'pencil', [255, 176, 20], True, PESC, [205, 12],
        [anim('idle', 'pencil idle')] + [anim('sing' + d, 'pencil sing' + d) for d in DIRS] + [anim(f'sing{d}miss', f'pencil {d}miss') for d in DIRS]),
        position=PPOS, _editor_isPlayer=True), 'characters', 'pencil-player.json')
npm = len(S.anim(pq, 'pencil UPmiss'))
js(dict(base('pencil-player', 'pencil', [255, 176, 20], True, PESC, [0, 0],
        [anim('firstDeath', 'pencil UPmiss', fps=12), anim('deathLoop', 'pencil UPmiss', True, ind=[npm - 2, npm - 1] * 4),
         anim('deathConfirm', 'pencil singUP')]), position=PPOS), 'characters', 'pencil-player-dead.json')
txt(open(p('data', '2hot-toninho', 'script.lua')).read().replace('toninho-player-dead', 'pencil-player-dead').replace('cover do Toninho', 'cover da Pencil').replace('o Toninho', 'a Pencil'),
    'data', '2hot-pencil', 'script.lua')
js({'songs': [['2Hot Pencil', 'pencil', [255, 176, 20]]], 'weekCharacters': ['darnell', 'toninho-qfc', 'nene'], 'weekBackground': 'phillystreets',
    'weekBefore': 'qfc-2hot', 'storyName': '2Hot - cover da Pencil', 'weekName': '2Hot (Pencil)', 'freeplayColor': [255, 176, 20],
    'startUnlocked': True, 'hiddenUntilUnlocked': False, 'hideStoryMode': True, 'hideFreeplay': False, 'difficulties': ''}, 'weeks', 'qfc-2hot-pencil.json')
txt('qfc\nqfc-2hot\nqfc-2hot-pencil\n', 'weeks', 'weekList.txt')

# ---------------- cover: 2Hot com o Kaíque no lugar do Pico ----------------
# voz: chromatic de fala do Kaíque (ALINHA=1 VOZ=kaique OITAVA=-12 tools/cover_2hot.py): notas exatas do Pico.mid, 1 oitava abaixo
# sprites: as animações 24 fps dele (anims_exp.js), sheet com o "KG" do moletom desenhado invertido (exporta_sprites.mjs kaique-qfc:esp)
KCOV = os.path.join(B, 'cover_2hot_kaique')
for n in ['Inst', 'Voices-Player', 'Voices-Opponent']: ogg(os.path.join(KCOV, n + '.wav'), ('songs', '2hot-kaique', n + '.ogg'))
for dif in ['', '-easy', '-hard']:
    c = json.load(open(os.path.join(ORIG, 'shared', 'data', '2hot', f'2hot{dif}.json')))
    c['song']['song'] = '2Hot Kaique'; c['song']['player1'] = 'kaique-player'
    js(c, 'data', '2hot-kaique', f'2hot-kaique{dif}.json')
shutil.copy(os.path.join(ORIG, 'shared', 'data', '2hot', 'notetypes.txt'), p('data', '2hot-kaique', 'notetypes.txt'))
kq = S.le(os.path.join(SPR, 'kaique-qfc-esp'))
kq = list(kq) + [(f'kaique-player miss{d}{i:04d}', roxo(f)) for d in DIRS for i, f in enumerate(S.anim(kq, f'kaique-qfc sing{d}')[:8])]
S.escreve(p('images', 'characters', 'kaique-player'), kq)
# quadro 820x820 com o pé em (410,750); o Toninho jogador tem o pé em (300,680): mesmo ponto no chão da Philly
KPOS = [round(-56 + 0.95 * (300 - 410)), round(120 + 0.95 * (680 - 750))]
js(dict(base('kaique-player', 'kaique-qfc', [108, 79, 214], False, 0.95, [200, 125],
        [anim('idle', 'kaique-qfc idle')] + [anim('sing' + d, 'kaique-qfc sing' + TROCA[d]) for d in DIRS] +
        [anim(f'sing{d}miss', 'kaique-player miss' + TROCA[d]) for d in DIRS] + [anim('hey', 'kaique-qfc gg')]), position=KPOS, _editor_isPlayer=True),
   'characters', 'kaique-player.json')
nmk = len(S.anim(kq, 'kaique-player missUP'))
js(dict(base('kaique-player', 'kaique-qfc', [108, 79, 214], False, 0.95, [0, 0],
        [anim('firstDeath', 'kaique-player missUP', fps=12), anim('deathLoop', 'kaique-player missUP', True, ind=[nmk - 2, nmk - 1] * 4),
         anim('deathConfirm', 'kaique-qfc gg')]), position=KPOS), 'characters', 'kaique-player-dead.json')
txt(open(p('data', '2hot-toninho', 'script.lua')).read().replace('toninho-player-dead', 'kaique-player-dead').replace('cover do Toninho', 'cover do Kaique').replace('o Toninho', 'o Kaique'),
    'data', '2hot-kaique', 'script.lua')
js({'songs': [['2Hot Kaique', 'kaique-qfc', [108, 79, 214]]], 'weekCharacters': ['darnell', 'kaique-qfc', 'nene'], 'weekBackground': 'phillystreets',
    'weekBefore': 'qfc-2hot-pencil', 'storyName': '2Hot - cover do Kaique', 'weekName': '2Hot (Kaique)', 'freeplayColor': [108, 79, 214],
    'startUnlocked': True, 'hiddenUntilUnlocked': False, 'hideStoryMode': True, 'hideFreeplay': False, 'difficulties': ''}, 'weeks', 'qfc-2hot-kaique.json')

# ---------------- cover: 2Hot com o Coach Valdo no lugar do Pico (modo fala e modo vogais) ----------------
# voz: chromatic de fala do Valdo (13 palavras das falas dele) e a de vogais (a, e, i, o, u):
#   ALINHA=1 VOZ=valdo OITAVA=-12 KF=0.03 EXCLUI=fala04 tools/cover_2hot.py   |   ALINHA=1 VOZ=valdo MODO=vogais OITAVA=-24 PISO=43 tools/cover_2hot.py
# sprites: as animações 24 fps dele (anims_exp.js), sheet com o texto do spray/maquininha invertido (exporta_sprites.mjs valdo-qfc:esp)
for tag, song, nome in [('valdo', '2hot-valdo', '2Hot Valdo'), ('valdo_vogais', '2hot-valdo-vogais', '2Hot Valdo Vogais')]:
    VCOV = os.path.join(B, 'cover_2hot_' + tag)
    for n in ['Inst', 'Voices-Player', 'Voices-Opponent']: ogg(os.path.join(VCOV, n + '.wav'), ('songs', song, n + '.ogg'))
    for dif in ['', '-easy', '-hard']:
        c = json.load(open(os.path.join(ORIG, 'shared', 'data', '2hot', f'2hot{dif}.json')))
        c['song']['song'] = nome; c['song']['player1'] = 'valdo-player'
        js(c, 'data', song, f'{song}{dif}.json')
    shutil.copy(os.path.join(ORIG, 'shared', 'data', '2hot', 'notetypes.txt'), p('data', song, 'notetypes.txt'))
    txt(open(p('data', '2hot-toninho', 'script.lua')).read().replace('toninho-player-dead', 'valdo-player-dead').replace('cover do Toninho', 'cover do Coach Valdo').replace('o Toninho', 'o Valdo'),
        'data', song, 'script.lua')
vq = S.le(os.path.join(SPR, 'valdo-qfc-esp'))
vq = list(vq) + [(f'valdo-player miss{d}{i:04d}', roxo(f)) for d in DIRS for i, f in enumerate(S.anim(vq, f'valdo-qfc sing{d}')[:8])]
S.escreve(p('images', 'characters', 'valdo-player'), vq)
# mesmo quadro e mesmo pé do Kaíque jogador (820x820, pé em 410,750)
js(dict(base('valdo-player', 'valdo-qfc', [201, 162, 58], False, 0.95, [200, 125],
        [anim('idle', 'valdo-qfc idle')] + [anim('sing' + d, 'valdo-qfc sing' + TROCA[d]) for d in DIRS] +
        [anim(f'sing{d}miss', 'valdo-player miss' + TROCA[d]) for d in DIRS] + [anim('hey', 'valdo-qfc spray')]), position=KPOS, _editor_isPlayer=True),
   'characters', 'valdo-player.json')
nmv = len(S.anim(vq, 'valdo-player missUP'))
js(dict(base('valdo-player', 'valdo-qfc', [201, 162, 58], False, 0.95, [0, 0],
        [anim('firstDeath', 'valdo-player missUP', fps=12), anim('deathLoop', 'valdo-player missUP', True, ind=[nmv - 2, nmv - 1] * 4),
         anim('deathConfirm', 'valdo-qfc spray')]), position=KPOS), 'characters', 'valdo-player-dead.json')
js({'songs': [['2Hot Valdo', 'valdo-qfc', [201, 162, 58]], ['2Hot Valdo Vogais', 'valdo-qfc', [201, 162, 58]]], 'weekCharacters': ['darnell', 'valdo-qfc', 'nene'],
    'weekBackground': 'phillystreets', 'weekBefore': 'qfc-2hot-kaique', 'storyName': '2Hot - cover do Coach Valdo', 'weekName': '2Hot (Coach Valdo)',
    'freeplayColor': [201, 162, 58], 'startUnlocked': True, 'hiddenUntilUnlocked': False, 'hideStoryMode': True, 'hideFreeplay': False, 'difficulties': ''},
   'weeks', 'qfc-2hot-valdo.json')

# ---------------- expansão "Pela Dutra": os 6 oponentes novos (animações 24 fps próprias de cada um) ----------------
# mesmo tamanho e mesmo ponto do pé do Toninho no palco (origem 410,750 no quadro de 820)
EXPN = [('kaique-qfc', [108, 79, 214], 'gg'), ('baltazar-qfc', [192, 57, 43], 'relatorio'), ('mari-qfc', [31, 111, 74], 'buzinaco'),
        ('zefa-qfc', [47, 143, 208], 'pa'), ('helena-qfc', [199, 107, 143], 'gota'), ('valdo-qfc', [201, 162, 58], 'spray')]
EPOS = [round(300 * 0.9 - 410 * 0.9), round(680 * 0.9 - 750 * 0.9)]
for n, cor, esp in EXPN:
    copia_sheet(n, ('images', 'characters', n))
    js(dict(base(n, n, cor, False, 0.9, [60, -20],
                 [anim('idle', f'{n} idle')] + [anim('sing' + d, f'{n} sing' + d) for d in DIRS] + [anim(esp, f'{n} {esp}'), anim('hey', f'{n} {esp}')]),
            position=EPOS), 'characters', n + '.json')
    im = Image.new('RGBA', (300, 150)); [im.paste(Image.open(os.path.join(EXT, f'icon_{n}_{k}.png')), (150 * k, 0)) for k in (0, 1)]; im.save(p('images', 'icons', f'icon-{n}.png'))
# faixa de prévia (Freeplay): a Rapidinho no Fácil com os oponentes se revezando a cada 8 compassos; cada um fecha com o golpe especial
ogg(os.path.join(B, 'musica', 'Inst.wav'), ('songs', 'previa-dutra', 'Inst.ogg'))
ogg(os.path.join(B, 'musica', 'Voices-Player.wav'), ('songs', 'previa-dutra', 'Voices-Player.ogg'))
dur_ = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(B, 'musica', 'Inst.wav')], capture_output=True, text=True).stdout)
ogg('anullsrc=r=44100:cl=stereo', ('songs', 'previa-dutra', 'Voices-Opponent.ogg'), ['-f', 'lavfi', '-t', f'{dur_:.2f}'])  # oponentes ainda sem chromatic: voz muda
c = json.load(open(p('data', 'rapidinho', 'rapidinho-easy.json'))); c['song'] = 'Previa Dutra'
ev = [e for e in json.load(open(p('data', 'rapidinho', 'events.json')))['song']['events']]
for k, (n, cor, esp) in enumerate(EXPN):
    t0 = (2 + 9 * k) * COMP * 1000; ev.append([round(t0 - 5, 3), [['Change Character', 'dad', n]]])
    ev.append([round(t0 + 8 * COMP * 1000, 3), [['Play Animation', esp, 'dad']]])
c['events'] = sorted(ev, key=lambda e: e[0])
for dif in ['-easy', '', '-hard']: js(c, 'data', 'previa-dutra', f'previa-dutra{dif}.json')
js({'songs': [['Previa Dutra', 'valdo-qfc', [201, 162, 58]]], 'weekCharacters': ['toninho-qfc', 'bf-qfc', 'gf-qfc'], 'weekBackground': 'rua',
    'weekBefore': 'qfc-2hot-kaique', 'storyName': 'Prévia: os oponentes da Dutra', 'weekName': 'Prévia Pela Dutra', 'freeplayColor': [201, 162, 58],
    'startUnlocked': True, 'hiddenUntilUnlocked': False, 'hideStoryMode': True, 'hideFreeplay': False, 'difficulties': ''}, 'weeks', 'qfc-previa-dutra.json')
txt('qfc\nqfc-2hot\nqfc-2hot-pencil\nqfc-2hot-kaique\nqfc-previa-dutra\n', 'weeks', 'weekList.txt')

# ---------------- música 2: "Ao Vivo" (Kaíque) — varanda do Kaíque em Niterói, chat da live ----------------
AV = os.path.join(B, 'musica_aovivo')
for n in ['Inst', 'Voices-Player', 'Voices-Opponent']: ogg(os.path.join(AV, n + '.wav'), ('songs', 'ao-vivo', n + '.ogg'))
subprocess.run([sys.executable, os.path.join(AQUI, 'chart_aovivo.py'), os.path.dirname(p('data', 'ao-vivo', 'x'))], check=True)
for luz in ['tarde', 'noite']: shutil.copy(os.path.join(RAIZ, 'cenario', f'aovivo_{luz}.png'), p('images', 'qfc', f'aovivo_{luz}.png'))
EMOJIS = ['rir', 'caveira', 'fogo', 'coracao', 'olhos', 'zumbi', 'estrela']
for n in EMOJIS: shutil.copy(os.path.join(EXT, f'aovivo_{n}.png'), p('images', 'qfc', f'emoji_{n}.png'))
# sons: moeda (Super Chat), plim (mensagem) e as falas da cutscene (vozes da série)
import numpy as np, soundfile as sf
def som(nome, x):
    w = os.path.join(B, 'musica_aovivo', nome + '.wav'); sf.write(w, x.astype(np.float32), 44100); ogg(w, ('sounds', 'qfc', nome + '.ogg'))
def tom_(f, d, dec):
    t = np.arange(int(d * 44100)) / 44100; return np.sign(np.sin(2 * np.pi * f * t)) * np.exp(-t * dec) * 0.3
som('moeda', np.r_[tom_(988, 0.07, 4), tom_(1319, 0.4, 7)])
t_ = np.arange(int(0.35 * 44100)) / 44100; som('plim', np.r_[np.sin(2 * np.pi * 1319 * t_[:3000]) * 0.4, np.sin(2 * np.pi * 1976 * t_) * np.exp(-t_ * 10) * 0.4])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(RAIZ, '..', 'ep02', 'vozes_v4', 'k04.mp3'), '-ac', '1', '-c:a', 'libvorbis', '-q:a', '6', p('sounds', 'qfc', 'kaique_odoacai.ogg')], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(RAIZ, '..', 'ep03', 'vozes', 'k04.mp3'), '-ac', '1', '-c:a', 'libvorbis', '-q:a', '6', p('sounds', 'qfc', 'kaique_ummilhao.ogg')], check=True)
# "bip bop" do BF pra cutscene: duas notas da voz da música
_mv = sf.read(os.path.join(AV, 'Voices-Player.wav'))[0].mean(1)
_nb = [n for n in json.load(open(os.path.join(AV, 'notas.json')))['notas'] if n['quem'] == 'B']
_bb = np.concatenate([_mv[int(n['t'] / 1000 * 44100):int((n['t'] + n['dur']) / 1000 * 44100)] for n in _nb[:2]]); som('bf_bipbop', _bb / (np.abs(_bb).max() + 1e-9) * 0.8)

# cenário (mesmo chão, mesmas posições da Rua da Folia; a turma fica na varanda)
js({'directory': '', 'defaultZoom': 0.8, 'stageUI': '', 'isPixelStage': False, 'boyfriend': pos['bf'], 'girlfriend': pos['gf'], 'opponent': pos['dad'], 'hide_girlfriend': False,
    'camera_boyfriend': [0, 0], 'camera_opponent': [0, 0], 'camera_girlfriend': [0, 0], 'camera_speed': 1,
    'preload': {'images/qfc/aovivo_tarde': 1, 'images/qfc/aovivo_noite': 1}, '_editorMeta': {'dad': 'kaique-qfc', 'boyfriend': 'bf-qfc', 'gf': 'gf-qfc'}}, 'stages', 'varanda-kaique.json')
DROP = 44 * 4
lua_v = open(p('stages', 'rua-da-folia.lua')).read()
a_, b_ = lua_v.index("function onCreate()"), lua_v.index("\tfor _, n in ipairs({'cameo_kaique', 'cameo_zefa'}) do")
lua_v = lua_v[:a_] + f"""function onCreate()
	makeLuaSprite('ruaTarde', 'qfc/aovivo_tarde', {BG[0]}, {BG[1]})
	addLuaSprite('ruaTarde', false)
	makeLuaSprite('ruaRoxo', 'qfc/aovivo_noite', {BG[0]}, {BG[1]})
	setProperty('ruaRoxo.alpha', 0)
	addLuaSprite('ruaRoxo', false)
{lua_plat}
""" + lua_v[b_:]
lua_v = lua_v.replace('-- Rua da Folia (Quarta-Feira de Cinzas): cenário, plateia reagindo, foliões e cameos', '-- Varanda do Kaíque (Ao Vivo): a vista da Baía, o telão da live e a turma reagindo; no drop vira noite')
# no drop a varanda vira noite (luzinhas acesas); sem foliões virando zumbi aqui
i_ = lua_v.index('\t-- a virada:'); j_ = lua_v.index('\t-- cameos:')
lua_v = lua_v[:i_] + f"""	if curBeat == {DROP} then
		cameraFlash('game', 'FFFFFF', 0.6, true)
		doTweenAlpha('anoitece', 'ruaRoxo', 1, 0.4, 'quadOut')
		setProperty('vinheta.alpha', 0.18)
		for _, n in ipairs(plat) do toca(n, 'hey') end
	end
	if curBeat == {DROP - 16} then doTweenAlpha('escurece', 'ruaRoxo', 0.45, {16 * 60 / 140:.3f}, 'sineInOut') end
""" + lua_v[j_:]
lua_v = lua_v.replace("ipairs({56, 120, 192})", "ipairs({64, 128, 224})")
txt(lua_v, 'stages', 'varanda-kaique.lua')

# nota Super Chat (dourada): dá vida extra e moeda; o efeito fica no script da música
txt('''-- Super Chat: nota dourada da live do Kaíque. Acertar dá vida extra (e o chat paga um Super Chat).
function onCreate()
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'Super Chat' then
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.r', getColorFromHex('FFC21A'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.g', getColorFromHex('FFFFFF'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.b', getColorFromHex('8A4B00'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.r', getColorFromHex('FFC21A'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.g', getColorFromHex('FFFFFF'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.b', getColorFromHex('8A4B00'))
		end
	end
end
''', 'custom_notetypes', 'Super Chat.lua')

# script da música: chat da live, spam de emoji, contador de quem está assistindo, Super Chat e a cutscene
MSGS = [('kaiqfan', 'FFD23F', 'SALVE KAIQUE!!'), ('mlk_do_rj', '7DDF64', 'primeiro!!!'), ('bruninha', 'FF4F9A', 'quem é esse de bone?'), ('zezinho77', '3EC6FF', 'mano o cara so fala bip'),
        ('gamerbr', 'FF8A3A', 'KKKKKKKKKKK'), ('tia_neide', 'C59BFF', 'kaique cade sua mae'), ('dutra_fm', 'FFD23F', 'BIP BOP BIP BOP'), ('nit_crew', '7DDF64', 'isso e muito niteroi'),
        ('lulu.zap', 'FF4F9A', 'a namorada dele e forte'), ('mano_zumbi', '3EC6FF', 'tem zumbi atras?? kkk'), ('pedrinho', 'FF8A3A', 'canta mais bf'), ('cinzas_tv', 'C59BFF', 'ele ta sempre sorrindo'),
        ('vasco_1898', 'FFD23F', 'manda salve pro vasco'), ('ana.b', '7DDF64', 'o bf nao liga pra nada'), ('gui_games', 'FF4F9A', 'GG EZ'), ('rafa.rj', '3EC6FF', 'a cura ta no isopor?'),
        ('bebel', 'FF8A3A', 'KAIQUE PERDEU KKKK'), ('tio_beto', 'C59BFF', 'abaixa o som menino'), ('xX_pro_Xx', 'FFD23F', 'que batida e essa'), ('mari_px', '7DDF64', 'cambio, to assistindo'),
        ('dudu', 'FF4F9A', 'BIIIIIP'), ('nego_ney', '3EC6FF', 'um milhao hoje!!'), ('lia.s', 'FF8A3A', 'chat ta lotado'), ('kauazin', 'C59BFF', 'bf voce e meu idolo')]
lua_msgs = ',\n'.join(f"\t{{'{u}', '{c}', '{m}'}}" for u, c, m in MSGS)
txt(r'''-- "Ao Vivo": a live do Kaíque. O chat sobe do lado da tela, o spam de emoji tapa as setas e o Super Chat dá vida.
local MSGS = {
__MSGS__
}
local chat = {}
local nMsg = 0
local nEmoji = 0
local vendo = 104392
local SPAM = {'rir', 'caveira', 'fogo', 'coracao', 'olhos', 'zumbi'}

local function milhar(n)
	local s = tostring(math.floor(n)); local r = s:reverse():gsub('(%d%d%d)', '%1.'):reverse()
	if r:sub(1, 1) == '.' then r = r:sub(2) end
	return r
end

local function novaMsg(nome, cor, texto)
	nMsg = nMsg + 1
	local tag = 'chatMsg' .. nMsg
	makeLuaText(tag, nome .. ': ' .. texto, 330, 18, 612)
	setTextSize(tag, 13); setTextColor(tag, cor); setTextAlignment(tag, 'left'); setTextBorder(tag, 1.5, '000000')
	setObjectCamera(tag, 'hud'); setProperty(tag .. '.alpha', 0); addLuaText(tag)
	doTweenAlpha(tag .. 'a', tag, 1, 0.12, 'linear')
	table.insert(chat, tag)
	for i, t in ipairs(chat) do doTweenY(t .. 'y', t, 612 - (#chat - i) * 20, 0.16, 'quadOut') end
	if #chat > 10 then local v = table.remove(chat, 1); removeLuaText(v, true) end
end

local function atualizaVendo() setTextString('liveVendo', milhar(vendo) .. ' assistindo') end

function onCreatePost()
	makeLuaSprite('chatFundo', '', 10, 400); makeGraphic('chatFundo', 300, 236, '12081f'); setProperty('chatFundo.alpha', 0.38)
	setObjectCamera('chatFundo', 'hud'); addLuaSprite('chatFundo', false)
	makeLuaSprite('liveSelo', '', 10, 370); makeGraphic('liveSelo', 96, 30, 'e8203a'); setObjectCamera('liveSelo', 'hud'); addLuaSprite('liveSelo', false)
	makeLuaText('liveTxt', 'AO VIVO', 96, 10, 375); setTextSize('liveTxt', 18); setObjectCamera('liveTxt', 'hud'); addLuaText('liveTxt')
	makeLuaText('liveVendo', '', 220, 112, 376); setTextSize('liveVendo', 16); setTextAlignment('liveVendo', 'left'); setObjectCamera('liveVendo', 'hud'); addLuaText('liveVendo')
	atualizaVendo()
	novaMsg('kaiquegamer', 'FFFFFF', 'LIVE COMECOU!!')
end

function onEvent(nome, v1, v2)
	if nome == 'Chat' then
		local m = MSGS[(nMsg % #MSGS) + 1]
		novaMsg(m[1], m[2], m[3])
		vendo = vendo + getRandomInt(120, 900); atualizaVendo()
	elseif nome == 'Spam Emoji' then
		local dur = tonumber(v1) or 1.5
		if difficulty == 0 then dur = dur * 0.6 end
		local x0 = getPropertyFromGroup('playerStrums', 0, 'x') - 20
		local x1 = getPropertyFromGroup('playerStrums', 3, 'x') + 60
		local y0 = getPropertyFromGroup('playerStrums', 0, 'y')
		local qt = (difficulty == 2) and 14 or 9
		for k = 1, qt do
			nEmoji = nEmoji + 1
			local tag = 'emoji' .. nEmoji
			makeLuaSprite(tag, 'qfc/emoji_' .. SPAM[getRandomInt(1, #SPAM)], getRandomFloat(x0, x1), y0 + (downscroll and getRandomFloat(-300, 20) or getRandomFloat(-20, 300)))
			setObjectCamera(tag, 'hud'); local s = getRandomFloat(0.55, 0.95); scaleObject(tag, 0.05, 0.05)
			setProperty(tag .. '.angle', getRandomFloat(-25, 25)); addLuaSprite(tag, true)
			doTweenX(tag .. 'sx', tag .. '.scale', s, 0.22, 'backOut'); doTweenY(tag .. 'sy', tag .. '.scale', s, 0.22, 'backOut')
			runTimer(tag, dur + k * 0.03)
		end
		for k = 1, 3 do novaMsg(({'gamerbr', 'bebel', 'dudu'})[k], ({'FF8A3A', 'FF8A3A', 'FF4F9A'})[k], ({'KKKKKKKKKKKKK', 'KKKKKK SPAM', 'emoji emoji emoji'})[k]) end
	end
end

function onTimerCompleted(tag)
	if tag:sub(1, 5) == 'emoji' then doTweenAlpha(tag .. 'sai', tag, 0, 0.25, 'quadIn') end
end
function onTweenCompleted(tag)
	if tag:sub(1, 5) == 'emoji' and tag:sub(-3) == 'sai' then removeLuaSprite(tag:sub(1, -4), true) end
end

function goodNoteHit(id, dir, tipo, sustain)
	if sustain then return end
	vendo = vendo + getRandomInt(10, 60)
	if tipo == 'Super Chat' then
		setProperty('health', math.min(2, getProperty('health') + 0.12))
		playSound('qfc/moeda', 0.6)
		local v = ({'5', '10', '20', '50', '100'})[getRandomInt(1, 5)]
		if getRandomBool(50) then novaMsg('SUPER CHAT R$' .. v, 'FFC21A', ({'CANTA BF!!', 'bip bop pra mim', 'o bf e o melhor', 'GG BF'})[getRandomInt(1, 4)]) end
	end
	atualizaVendo()
end
function noteMiss(id, dir, tipo, sustain)
	vendo = math.max(1000, vendo - getRandomInt(300, 1200)); atualizaVendo()
	if getRandomBool(35) then novaMsg('zezinho77', '3EC6FF', ({'errou kkkk', 'F', 'bf travou?', 'lag?'})[getRandomInt(1, 4)]) end
end

-- cutscene (Story Mode, só na primeira tentativa): "Ô DO AÇAÍ!" — o Kaíque grita da varanda, o BF acena achando que é fã
local liberado = false
local FORCAR_CUTSCENE = __FORCAR__
local function foco(quem)
	local dx = (quem == 'dad') and 160 or -160
	setProperty('isCameraOnForcedPos', true)
	setProperty('camFollow.x', getMidpointX(quem) + dx); setProperty('camFollow.y', getMidpointY(quem) - 40)
	doTweenZoom('zfoco', 'camGame', 1.05, 0.6, 'quadOut')
end
local function legenda(t, cor)
	setTextString('legenda', t); setTextColor('legenda', cor); setProperty('legenda.alpha', 1)
end
function onStartCountdown()
	if (isStoryMode or FORCAR_CUTSCENE) and getPropertyFromClass('states.PlayState', 'deathCounter') == 0 and not liberado then
		for _, t in ipairs({'camHUD'}) do setProperty(t .. '.alpha', 0) end
		makeLuaSprite('faixaA', '', 0, -80); makeGraphic('faixaA', 1280, 80, '000000'); setObjectCamera('faixaA', 'other'); addLuaSprite('faixaA', true)
		makeLuaSprite('faixaB', '', 0, 720); makeGraphic('faixaB', 1280, 80, '000000'); setObjectCamera('faixaB', 'other'); addLuaSprite('faixaB', true)
		doTweenY('fa', 'faixaA', 0, 0.5, 'quadOut'); doTweenY('fb', 'faixaB', 640, 0.5, 'quadOut')
		makeLuaText('legenda', '', 1200, 40, 648); setTextSize('legenda', 24); setTextBorder('legenda', 3, '000000'); setObjectCamera('legenda', 'other'); addLuaText('legenda')
		foco('dad')
		runTimer('c1', 0.8); runTimer('c2', 2.0); runTimer('c3', 4.9); runTimer('c4', 6.6); runTimer('c5', 8.6); runTimer('c6', 10.4); runTimer('c7', 12.2); runTimer('c8', 14.2)
		return Function_Stop
	end
	return Function_Continue
end
local _ot = onTimerCompleted
function onTimerCompleted(tag, a, b)
	if tag == 'c1' then legenda('KAIQUE: (segurando o celular) Chat... tem alguem na rua. Cantando.', 'C59BFF'); playAnim('dad', 'singLEFT', true)
	elseif tag == 'c2' then playSound('qfc/kaique_odoacai', 1); playAnim('dad', 'singUP', true); legenda('KAIQUE: O DO ACAI! Voces tao indo pra Sao Paulo?! Eu vou junto!', 'C59BFF'); cameraShake('game', 0.006, 0.4)
	elseif tag == 'c3' then foco('boyfriend'); legenda('BF: (acena, achando que e um fa)', '31B0D1')
		playAnim('boyfriend', 'hey', true); playSound('qfc/bf_bipbop', 1)
	elseif tag == 'c4' then legenda('BF: bip bop!', '31B0D1'); playAnim('boyfriend', 'singUP', true)
	elseif tag == 'c5' then foco('dad'); playAnim('dad', 'singRIGHT', true)
		legenda('KAIQUE: Chat, o cara so fala bip! Isso e muito Brasil!', 'C59BFF'); for k = 1, 4 do runTimer('plim' .. k, k * 0.25) end
	elseif tag:sub(1, 4) == 'plim' then playSound('qfc/plim', 0.6)
	elseif tag == 'c6' then playSound('qfc/kaique_ummilhao', 1); playAnim('dad', 'gg', true); legenda('KAIQUE: Chat. Um milhao.', 'C59BFF')
	elseif tag == 'c7' then legenda('KAIQUE: Bora! Batalha AO VIVO, valendo o chat!', 'FFD23F'); playAnim('dad', 'singDOWN', true); playAnim('gf', 'cheer', true)
	elseif tag == 'c8' then
		liberado = true; setProperty('legenda.alpha', 0); doTweenZoom('zvolta', 'camGame', 0.8, 0.5, 'quadInOut')
		doTweenY('fa2', 'faixaA', -80, 0.4, 'quadIn'); doTweenY('fb2', 'faixaB', 720, 0.4, 'quadIn'); doTweenAlpha('hudv', 'camHUD', 1, 0.5, 'linear')
		setProperty('isCameraOnForcedPos', false); startCountdown()
	else _ot(tag, a, b) end
end
'''.replace('__MSGS__', lua_msgs).replace('__FORCAR__', 'true' if os.environ.get('QFC_TESTE_CUTSCENE') else 'false'), 'data', 'ao-vivo', 'script.lua')
# a "Ao Vivo" entra na semana como música 2 (Story Mode: Rapidinho -> Ao Vivo) e no Freeplay
js({'songs': [['Rapidinho', 'toninho-qfc', [242, 168, 29]], ['Ao Vivo', 'kaique-qfc', [108, 79, 214]]], 'weekCharacters': ['toninho-qfc', 'bf-qfc', 'gf-qfc'], 'weekBackground': 'rua',
    'weekBefore': 'tutorial', 'storyName': 'BF vs Toninho e Kaique', 'weekName': 'Quarta-Feira de Cinzas', 'freeplayColor': [242, 168, 29],
    'startUnlocked': True, 'hiddenUntilUnlocked': False, 'hideStoryMode': False, 'hideFreeplay': False, 'difficulties': ''}, 'weeks', 'qfc.json')

# ---------------- música 3: "Protocolo" (Sgt. Baltazar) — Avenida Brasil travada, apito e sirene ----------------
PR = os.path.join(B, 'musica_protocolo')
for n in ['Inst', 'Voices-Player', 'Voices-Opponent']: ogg(os.path.join(PR, n + '.wav'), ('songs', 'protocolo', n + '.ogg'))
subprocess.run([sys.executable, os.path.join(AQUI, 'chart_protocolo.py'), os.path.dirname(p('data', 'protocolo', 'x'))], check=True)
for luz in ['tarde', 'alerta', 'olhos']: shutil.copy(os.path.join(RAIZ, 'cenario', f'protocolo_{luz}.png'), p('images', 'qfc', f'protocolo_{luz}.png'))
# sons: apito (erro na nota de apito), e a cutscene com as vozes e os sons da série
def som_pr(nome, x):
    w = os.path.join(PR, nome + '.wav'); sf.write(w, x.astype(np.float32), 44100); ogg(w, ('sounds', 'qfc', nome + '.ogg'))
t_ = np.arange(int(0.5 * 44100)) / 44100; f_ = 2900 + 160 * np.sign(np.sin(2 * np.pi * 27 * t_))
som_pr('apito', np.sin(2 * np.pi * np.cumsum(f_) / 44100) * (0.75 + 0.25 * np.sin(2 * np.pi * 27 * t_)) * np.minimum(1, (0.5 - t_) * 20) * 0.45)
def corta(src, de, ate, dst):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(de), '-to', str(ate), '-i', os.path.join(RAIZ, '..', src), '-ac', '1', '-c:a', 'libvorbis', '-q:a', '6', p('sounds', 'qfc', dst + '.ogg')], check=True)
corta('ep01/vozes/b02.mp3', 0, 2.12, 'baltazar_protocolo')        # "...O protocolo não cobre isso."
corta('ep02/vozes_v4/b04.mp3', 0.7, 2.5, 'baltazar_relatorio')    # (suspira) "Isso vai pro relatório."
corta('sfx/zumbis_gemendo.mp3', 0, 4.0, 'zumbis_gemendo'); corta('ep02/sfx/ovos.mp3', 0, 5.0, 'carro_ovo')
_pv = sf.read(os.path.join(PR, 'Voices-Player.wav'))[0].mean(1)
_pn = [n for n in json.load(open(os.path.join(PR, 'notas.json')))['notas'] if n['quem'] == 'B']
_pb = np.concatenate([_pv[int(n['t'] / 1000 * 44100):int((n['t'] + n['dur']) / 1000 * 44100)] for n in _pn[:3]]); som_pr('bf_bipbopbap', _pb / (np.abs(_pb).max() + 1e-9) * 0.8)

# cenário: mesmo chão e mesmas posições da Rua da Folia; no drop vira "alerta" (giroflex aceso)
js({'directory': '', 'defaultZoom': 0.8, 'stageUI': '', 'isPixelStage': False, 'boyfriend': pos['bf'], 'girlfriend': pos['gf'], 'opponent': pos['dad'], 'hide_girlfriend': False,
    'camera_boyfriend': [0, 0], 'camera_opponent': [0, 0], 'camera_girlfriend': [0, 0], 'camera_speed': 1,
    'preload': {'images/qfc/protocolo_tarde': 1, 'images/qfc/protocolo_alerta': 1, 'images/qfc/protocolo_olhos': 1},
    '_editorMeta': {'dad': 'baltazar-qfc', 'boyfriend': 'bf-qfc', 'gf': 'gf-qfc'}}, 'stages', 'avenida-brasil.json')
DROP_P = 46 * 4
lua_p = lua_v.replace("'qfc/aovivo_tarde'", "'qfc/protocolo_tarde'").replace("'qfc/aovivo_noite'", "'qfc/protocolo_alerta'")
lua_p = lua_p.replace('-- Varanda do Kaíque (Ao Vivo): a vista da Baía, o telão da live e a turma reagindo; no drop vira noite',
                      '-- Avenida Brasil (Protocolo): engarrafamento, carro do ovo, ABT-12 e a horda; no drop o giroflex acende.\n-- A Cabo Jussara não aparece aqui: no episódio 2 ela não voltou ("Turno encerrado, Cabo.")')
lua_p = lua_p.replace(f'if curBeat == {DROP} then', f'if curBeat == {DROP_P} then').replace(f'if curBeat == {DROP - 16} then', f'if curBeat == {DROP_P - 16} then')
lua_p = lua_p.replace("ipairs({64, 128, 224})", "ipairs({64, 136, 232})")
lua_p = lua_p.replace("for _, n in ipairs(plat) do setProperty(n .. '.visible', n ~= d) end", "for _, n in ipairs(plat) do setProperty(n .. '.visible', n ~= d and n ~= 'jussara') end")
assert lua_p.count('protocolo_tarde') == 1 and f'{DROP_P}' in lua_p and "n ~= 'jussara'" in lua_p
txt(lua_p, 'stages', 'avenida-brasil.lua')

# nota Apito (vermelha e branca): se errar, perde muita vida (é o protocolo)
txt('''-- Apito: nota do protocolo do Sgt. Baltazar. Errar tira muita vida (mais no Hard).
function onCreate()
	local perda = ({0.2, 0.3, 0.4})[difficulty + 1] or 0.3
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'Apito' then
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.r', getColorFromHex('E8302A'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.g', getColorFromHex('FFFFFF'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.b', getColorFromHex('6A0A08'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.r', getColorFromHex('E8302A'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.g', getColorFromHex('FFFFFF'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.b', getColorFromHex('6A0A08'))
			setPropertyFromGroup('unspawnNotes', i, 'missHealth', perda)
		end
	end
end
''', 'custom_notetypes', 'Apito.lua')

txt(r'''-- "Protocolo": o Sgt. Baltazar contra o barulho do BF na Avenida Brasil travada.
-- Sirene: a tela pisca vermelho e azul no tempo. Aviso: texto grande + zoom ("TODO MUNDO DE CINTO!").
-- Nota de Apito errada: apito, flash vermelho, "FORA DO PROTOCOLO!" e o Baltazar anota no relatório.
local sireneAte = 0
local nAviso = 0
function onCreatePost()
	makeLuaSprite('girofEsq', '', 0, 0); makeGraphic('girofEsq', 90, 720, 'ff2020'); setObjectCamera('girofEsq', 'other'); setProperty('girofEsq.alpha', 0); addLuaSprite('girofEsq', true)
	makeLuaSprite('girofDir', '', 1190, 0); makeGraphic('girofDir', 90, 720, '2060ff'); setObjectCamera('girofDir', 'other'); setProperty('girofDir.alpha', 0); addLuaSprite('girofDir', true)
	makeLuaSprite('girofTela', '', 0, 0); makeGraphic('girofTela', 1280, 720, 'ff2020'); setObjectCamera('girofTela', 'other'); setProperty('girofTela.alpha', 0); addLuaSprite('girofTela', true)
	makeLuaText('foraTxt', 'FORA DO PROTOCOLO!', 900, 190, 300); setTextSize('foraTxt', 44); setTextColor('foraTxt', 'FF3A2A'); setTextBorder('foraTxt', 4, '000000')
	setObjectCamera('foraTxt', 'other'); setProperty('foraTxt.alpha', 0); addLuaText('foraTxt')
end
function onEvent(nome, v1, v2)
	if nome == 'Sirene' then
		sireneAte = getSongPosition() + (tonumber(v1) or 4) * 1000
	elseif nome == 'Aviso' then
		nAviso = nAviso + 1; local tag = 'aviso' .. nAviso
		makeLuaText(tag, v1, 1100, 90, 170); setTextSize(tag, 58); setTextColor(tag, 'FFD23A'); setTextBorder(tag, 5, '2a1a14')
		setObjectCamera(tag, 'other'); addLuaText(tag); setProperty(tag .. '.scale.x', 0.3); setProperty(tag .. '.scale.y', 0.3)
		doTweenX(tag .. 'sx', tag .. '.scale', 1, 0.25, 'backOut'); doTweenY(tag .. 'sy', tag .. '.scale', 1, 0.25, 'backOut')
		triggerEvent('Add Camera Zoom', '0.08', '0.05'); cameraShake('game', 0.004, 0.3)
		runTimer(tag, tonumber(v2) or 2)
	end
end
function onBeatHit()
	if getSongPosition() < sireneAte then
		local vermelho = curBeat % 2 == 0
		setProperty('girofEsq.alpha', vermelho and 0.55 or 0.12); setProperty('girofDir.alpha', vermelho and 0.12 or 0.55)
		setProperty('girofTela.color', getColorFromHex(vermelho and 'ff2020' or '2060ff')); setProperty('girofTela.alpha', 0.16)
		doTweenAlpha('gt', 'girofTela', 0, crochet / 1000 * 0.9, 'quadOut')
		doTweenAlpha('ge', 'girofEsq', 0, crochet / 1000 * 0.9, 'quadIn'); doTweenAlpha('gd', 'girofDir', 0, crochet / 1000 * 0.9, 'quadIn')
	end
end
function noteMiss(id, dir, tipo, sustain)
	if tipo == 'Apito' then
		playSound('qfc/apito', 0.9); cameraFlash('other', 'ff2a2a', 0.35, true)
		setProperty('foraTxt.alpha', 1); doTweenAlpha('foraSai', 'foraTxt', 0, 0.9, 'quadIn')
		playAnim('dad', 'relatorio', true); setProperty('dad.specialAnim', true)
	end
end

-- cutscene (Story Mode, só na primeira tentativa): o BF canta no meio do engarrafamento, a horda inteira vira a cabeça
-- e o Baltazar suspira: "Isso vai pro relatório."
local liberado = false
local FORCAR_CUTSCENE = __FORCAR__
local function foco(quem, zoom)
	local dx = (quem == 'dad') and 160 or ((quem == 'boyfriend') and -160 or 0)
	setProperty('isCameraOnForcedPos', true)
	setProperty('camFollow.x', getMidpointX(quem) + dx); setProperty('camFollow.y', getMidpointY(quem) - 40)
	doTweenZoom('zfoco', 'camGame', zoom or 1.05, 0.6, 'quadOut')
end
local function legenda(t, cor)
	setTextString('legenda', t); setTextColor('legenda', cor); setProperty('legenda.alpha', 1)
end
function onStartCountdown()
	if (isStoryMode or FORCAR_CUTSCENE) and getPropertyFromClass('states.PlayState', 'deathCounter') == 0 and not liberado then
		setProperty('camHUD.alpha', 0)
		makeLuaSprite('olhos', 'qfc/protocolo_olhos', __BGX__, __BGY__); setProperty('olhos.alpha', 0); addLuaSprite('olhos', false)
		setObjectOrder('olhos', getObjectOrder('ruaRoxo') + 1)
		makeLuaSprite('faixaA', '', 0, -80); makeGraphic('faixaA', 1280, 80, '000000'); setObjectCamera('faixaA', 'other'); addLuaSprite('faixaA', true)
		makeLuaSprite('faixaB', '', 0, 720); makeGraphic('faixaB', 1280, 80, '000000'); setObjectCamera('faixaB', 'other'); addLuaSprite('faixaB', true)
		doTweenY('fa', 'faixaA', 0, 0.5, 'quadOut'); doTweenY('fb', 'faixaB', 640, 0.5, 'quadOut')
		makeLuaText('legenda', '', 1200, 40, 648); setTextSize('legenda', 24); setTextBorder('legenda', 3, '000000'); setObjectCamera('legenda', 'other'); addLuaText('legenda')
		playSound('qfc/carro_ovo', 0.35)
		foco('boyfriend')
		runTimer('c1', 0.8); runTimer('c2', 3.0); runTimer('c3', 5.6); runTimer('c4', 8.2); runTimer('c5', 9.8); runTimer('c6', 12.4); runTimer('c7', 14.6)
		return Function_Stop
	end
	return Function_Continue
end
function onTimerCompleted(tag)
	if tag:sub(1, 5) == 'aviso' and #tag > 5 then doTweenAlpha(tag .. 'sai', tag, 0, 0.3, 'quadIn')
	elseif tag == 'c1' then legenda('BF: (cantando no meio da Avenida Brasil travada) bip bop bap!', '31B0D1'); playAnim('boyfriend', 'singUP', true); playSound('qfc/bf_bipbopbap', 1)
	elseif tag == 'c2' then foco('gf', 0.62); legenda('(a horda inteira vira a cabeca pro BF)', 'C43AFF'); playSound('qfc/zumbis_gemendo', 0.8)
		doTweenAlpha('olhosv', 'olhos', 1, 0.8, 'quadIn'); cameraShake('game', 0.004, 1.2); playAnim('gf', 'sad', true)
	elseif tag == 'c3' then foco('dad'); legenda('SGT. BALTAZAR: ...O protocolo nao cobre isso.', 'E8302A'); playSound('qfc/baltazar_protocolo', 1); playAnim('dad', 'singLEFT', true)
	elseif tag == 'c4' then foco('boyfriend'); legenda('BF: bip! (acena, sorrindo, sem ligar pra nada)', '31B0D1'); playAnim('boyfriend', 'hey', true); playSound('qfc/bf_bipbopbap', 0.8)
	elseif tag == 'c5' then foco('dad'); legenda('SGT. BALTAZAR: (suspira) Isso vai pro relatorio.', 'E8302A'); playSound('qfc/baltazar_relatorio', 1); playAnim('dad', 'relatorio', true)
	elseif tag == 'c6' then legenda('SGT. BALTAZAR: Entao vai ser no apito. Errou o apito, ta fora do protocolo.', 'FFD23A'); playSound('qfc/apito', 0.8); playAnim('dad', 'singUP', true)
		playAnim('gf', 'cheer', true); doTweenAlpha('olhoss', 'olhos', 0, 1.2, 'quadOut')
	elseif tag == 'c7' then
		liberado = true; setProperty('legenda.alpha', 0); doTweenZoom('zvolta', 'camGame', 0.8, 0.5, 'quadInOut')
		doTweenY('fa2', 'faixaA', -80, 0.4, 'quadIn'); doTweenY('fb2', 'faixaB', 720, 0.4, 'quadIn'); doTweenAlpha('hudv', 'camHUD', 1, 0.5, 'linear')
		setProperty('isCameraOnForcedPos', false); startCountdown()
	end
end
function onTweenCompleted(tag)
	if tag:sub(1, 5) == 'aviso' and tag:sub(-3) == 'sai' then removeLuaText(tag:sub(1, -4), true) end
end
'''.replace('__FORCAR__', 'true' if os.environ.get('QFC_TESTE_CUTSCENE') else 'false').replace('__BGX__', str(BG[0])).replace('__BGY__', str(BG[1])), 'data', 'protocolo', 'script.lua')
# a semana 1 ("Rio") fecha com a "Protocolo": Rapidinho -> Ao Vivo -> Protocolo
js({'songs': [['Rapidinho', 'toninho-qfc', [242, 168, 29]], ['Ao Vivo', 'kaique-qfc', [108, 79, 214]], ['Protocolo', 'baltazar-qfc', [192, 57, 43]]],
    'weekCharacters': ['toninho-qfc', 'bf-qfc', 'gf-qfc'], 'weekBackground': 'rua',
    'weekBefore': 'tutorial', 'storyName': 'BF vs Toninho, Kaique e Baltazar', 'weekName': 'Quarta-Feira de Cinzas', 'freeplayColor': [242, 168, 29],
    'startUnlocked': True, 'hiddenUntilUnlocked': False, 'hideStoryMode': False, 'hideFreeplay': False, 'difficulties': ''}, 'weeks', 'qfc.json')

# ---------------- música 4: "Saudade" (Mari) — em cima do bitrem na Serra das Araras (abre a Semana 2 "Dutra") ----------------
exec(open(os.path.join(AQUI, 'bloco_saudade.py')).read())
exec(open(os.path.join(AQUI, 'bloco_frigideira.py')).read())
exec(open(os.path.join(AQUI, 'bloco_umagota.py')).read())
# ---------------- música 7: "Zona VIP" (Coach Valdo) — a FINAL, no shopping cercado pela horda ----------------
exec(open(os.path.join(AQUI, 'bloco_zonavip.py')).read())
# ---------------- MÚSICA SECRETA: "Triple Trouble" (a turma .exe) — desbloqueia depois de zerar a Semana Final ----------------
exec(open(os.path.join(AQUI, 'bloco_triple.py')).read())

# ---------------- créditos ----------------
txt('''Quarta-Feira de Cinzas
Turma da Quarta-Feira de Cinzas::qfc::Personagens, música Rapidinho, charts, sprites, cenário e cutscene do mod::https://github.com/backroomneiro21-bot/Poo::F2A81D
Toninho (voz)::turma::Chromatic do Toninho feita a partir das vozes da série::https://github.com/backroomneiro21-bot/Poo::3FAE3A

Chromatic do BF
MelodyTheFelony::bfchromatic::"Better BF Chromatic (More Pitches + Longer Notes)" - a voz do BF na Rapidinho (uso livre com crédito)::https://gamebanana.com/members/2161684::31B0D1
Just Thigo::bfchromatic::Colaborador da Better BF Chromatic::https://gamebanana.com/tools/19489::31B0D1

2Hot (cover do Toninho)
Kawai Sprite::qfc::Música 2Hot (Friday Night Funkin' WeekEnd 1); instrumental e voz do Darnell originais::https://ninja-muffin24.itch.io/funkin::F2A81D
Toninho::turma::Canta a melodia do Pico (MIDI da 2Hot) com a chromatic dele::https://github.com/backroomneiro21-bot/Poo::3FAE3A

2Hot (cover da Pencil)
Pencil (BFDI)::pencil::Personagem de jacknjellify (Battle for Dream Island); chromatic de fala feita com falas dela de 2024-2025::https://www.youtube.com/@jacknjellify::FFB014

Ao Vivo (musica 2)
Kaique (voz)::turma::Chromatic de fala do Kaique: palavras dele dos episodios 2 e 3 ("Chat!", "Calma!", "Um milhao", "O do acai!")::https://github.com/backroomneiro21-bot/Poo::6C4FD6

Protocolo (musica 3)
Sgt. Baltazar (voz)::turma::Chromatic de fala do Baltazar: palavras dele dos episodios 1 a 3 ("O protocolo", "relatorio", "cinto", "CORRE!") e as falas inteiras nas pausas::https://github.com/backroomneiro21-bot/Poo::C0392B

2Hot (cover do Kaique)
Kaique::turma::Canta a melodia do Pico (MIDI da 2Hot) com a chromatic de fala dele, uma oitava abaixo::https://github.com/backroomneiro21-bot/Poo::6C4FD6

2Hot (cover do Coach Valdo)
Coach Valdo::turma::Canta a melodia do Pico (MIDI da 2Hot) com 13 palavras dele (modo fala) e com a, e, i, o, u (modo vogais)::https://github.com/backroomneiro21-bot/Poo::C9A23A

Saudade (musica 4, Semana 2)
Mari (voz)::turma::Chromatic de fala da Mari: palavras dela do episodio 3 ("Cambio", "Dutra", "Rainha", "Segura", "Brasil", "Saudade") e as falas no radio PX::https://github.com/backroomneiro21-bot/Poo::1F6F4A
Voz do BF com slides::bfchromatic::A mesma Better BF Chromatic, agora sem processar, com slides e bends so em alguns momentos::https://gamebanana.com/tools/19489::31B0D1

Frigideira (musica 5, Semana 2)
Vo Zefa (voz)::turma::Chromatic de VOGAIS da Vo Zefa (a, e, i, o, u recortadas de falas dela dos episodios 2 e 3) e as falas inteiras ("Sai pra la, COISA RUIM!")::https://github.com/backroomneiro21-bot/Poo::2F8FD0
A frigideira::turma::O "PA!" da serie (som da frigideira de ferro da Vo)::https://github.com/backroomneiro21-bot/Poo::E8551E

Uma Gota (musica 6, Semana 2)
Dra. Helena (voz)::turma::Chromatic de PALAVRAS da Dra. Helena ("gelo", "agua", "cura", "remedio", "tempo", "Agora", "Brasil") e as falas inteiras dela (Ep. 2 e 3)::https://github.com/backroomneiro21-bot/Poo::C76B8F
Sgt. Baltazar::turma::"Nunca se sabe quando vai precisar de uma nuvem." (Ep. 3) - o esguicho de neblina do extintor::https://github.com/backroomneiro21-bot/Poo::C0392B

Zona VIP (musica 7, a final)
Coach Valdo (voz)::turma::Chromatic de VOGAIS do Coach Valdo (sorteada) e as falas dele ("Bem-vindo a Zona VIP!", "Pix! Pix! Pix-Pix!")::https://github.com/backroomneiro21-bot/Poo::E8B83A
Turma machucada::turma::Toninho, Kaique, Baltazar, Vo Zefa, Mari e Dra. Helena na plateia do palco, enfaixados depois da Dutra::https://github.com/backroomneiro21-bot/Poo::F2A81D
Brutus::turma::O seguranca do shopping ("Nove mil, novecentos e noventa e nove. Por cabeca.")::https://github.com/backroomneiro21-bot/Poo::5A5A6A

Triple Trouble (musica secreta)
Equipe do VS Sonic.exe::exe::Musica Triple Trouble original (MarStarBro, UpTaunt, Vania e Madzilla); instrumental original::https://gamebanana.com/mods/344767::7A0E16
AudreyTheStarlight::exe::Port da Triple Trouble pro Psych Engine: o chart e as trocas de personagem vem dele::https://gamebanana.com/mods/344767::7A0E16
HowToAvenge101::exe::MIDI da Triple Trouble (pra covers): as notas que a turma canta::https://gamebanana.com/tools/7838::7A0E16
A turma .exe::turma::Kaique, Toninho, Vo Zefa e Coach Valdo cantando com as chromatics deles; visual .exe feito pro mod::https://github.com/backroomneiro21-bot/Poo::7A0E16
''', 'data', 'credits.txt')
print('mod montado em', MOD)
