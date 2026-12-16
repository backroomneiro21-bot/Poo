# bloco da música 4 "Saudade" (Mari) — executado no fim do monta_mod.py (exec), usa as funções e variáveis de lá:
# p, js, txt, ogg, copia_sheet, menu, B, RAIZ, AQUI, EXT, BG, POS, ESC, pos, np, sf, Image
# Em cima do bitrem "Saudade" subindo a Serra das Araras: a serra passa por trás em camadas (parallax),
# a interface inclina nas curvas, notas de BUZINA (laranja), zumbi subindo no caminhão quando erra, rádio PX e cutscene.
SA = os.path.join(B, 'musica_saudade')
for n in ['Inst', 'Voices-Player', 'Voices-Opponent']: ogg(os.path.join(SA, n + '.wav'), ('songs', 'saudade', n + '.ogg'))
subprocess.run([sys.executable, os.path.join(AQUI, 'chart_saudade.py'), os.path.dirname(p('data', 'saudade', 'x'))], check=True)

# ---- camadas do cenário: recorta (só a faixa com desenho, largura inteira pra emendar) e reduz as de longe ----
CEN = os.path.join(RAIZ, 'cenario', 'saudade'); CAMS = {}
for cam, esc in [('ceu', 0.5), ('montanhas', 0.5), ('mata', 0.75), ('beira', 1), ('beira2', 1), ('caminhao', 1), ('frente', 1), ('luzes', 1)]:
    for luz in (['noite'] if cam == 'luzes' else ['tarde', 'noite']):
        im = Image.open(os.path.join(CEN, f'{cam}_{luz}.png')).convert('RGBA')
        y0, y1 = (0, 1500) if cam == 'ceu' else im.getchannel('A').getbbox()[1::2]
        y0 = max(0, y0 - 2); y1 = min(1500, y1 + 2); im = im.crop((0, y0, 3300, y1))
        if esc != 1: im = im.resize((round(3300 * esc), round((y1 - y0) * esc)), Image.LANCZOS)
        im.save(p('images', 'qfc', f'saudade_{cam}_{luz}.png')); CAMS[cam] = (y0, esc)
# fumaça do escapamento / vapor do radiador / melancia / pedaços de melancia (desenhados aqui)
from PIL import ImageDraw
def bolha(cor, r=64):
    im = Image.new('RGBA', (2 * r, 2 * r)); px = im.load()
    for y in range(2 * r):
        for x in range(2 * r):
            d = ((x - r) ** 2 + (y - r) ** 2) ** 0.5 / r
            if d < 1: px[x, y] = cor + (int(255 * (1 - d) ** 1.4),)
    return im
bolha((70, 66, 72)).save(p('images', 'qfc', 'saudade_fumaca.png')); bolha((250, 250, 252)).save(p('images', 'qfc', 'saudade_vapor.png'))
mel = Image.new('RGBA', (150, 110)); d = ImageDraw.Draw(mel); d.ellipse((4, 4, 146, 106), fill='#2f8a3a', outline='#2a1a14', width=6)
for k in range(5): d.arc((14 + k * 22, 6, 54 + k * 22, 104), 250, 290, fill='#1d5a24', width=7)
mel.save(p('images', 'qfc', 'saudade_melancia.png'))
ped = Image.new('RGBA', (40, 30)); d = ImageDraw.Draw(ped); d.pieslice((0, 0, 40, 60), 180, 360, fill='#e8304a', outline='#2a1a14', width=3); d.line((4, 29, 36, 29), fill='#2f8a3a', width=5)
ped.save(p('images', 'qfc', 'saudade_pedaco.png'))

# ---- sons ----
def som_sa(nome, x):
    w = os.path.join(SA, nome + '.wav'); sf.write(w, x.astype(np.float32), 44100); ogg(w, ('sounds', 'qfc', nome + '.ogg'))
def le_sa(src, de=0, ate=None):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(RAIZ, '..', src), '-ar', '44100', '-ac', '1', '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    x = x[int(de * 44100):int(ate * 44100) if ate else None]; f = int(0.01 * 44100); x[:f] *= np.linspace(0, 1, f); x[-3 * f:] *= np.linspace(1, 0, 3 * f); return x
from scipy import signal as _ss
def radio_fx(x):  # voz no rádio PX: banda de telefone + saturação + chiado + "bip" no fim
    b, a = _ss.butter(2, [320 / 22050, 3400 / 22050], 'band'); y = np.tanh(_ss.lfilter(b, a, x) * 3) / 3 * 0.8 + 0.25 * x
    y = y + np.random.default_rng(4).standard_normal(len(y)) * 0.004
    t = np.arange(int(0.16 * 44100)) / 44100; bip = np.sign(np.sin(2 * np.pi * np.where(t < 0.07, 1000, 1500) * t)) * 0.06
    return np.r_[y, np.zeros(2000), bip]
def norm(x, k=0.85): return x / (np.abs(x).max() + 1e-9) * k
som_sa('mari_cambio_dutra', norm(radio_fx(le_sa('ep03/vozes/m01.mp3', 0, 2.23))))     # "Câmbio, Dutra. Aqui é a Rainha."
som_sa('mari_fervendo', norm(le_sa('ep03/vozes/m09.mp3', 0, 3.98)))                    # "Ela tá fervendo. A Saudade nunca ferveu na Serra."
som_sa('mari_vo_nao', norm(le_sa('ep03/vozes/m10.mp3', 0, 2.3)))                       # "Vó, isso não funciona."
som_sa('zefa_melancia', norm(le_sa('ep03/vozes/z01.mp3', 0, 2.95)))                    # "Radiador com sede? Dá melancia pra ele!"
som_sa('zefa_jumento', norm(le_sa('ep03/vozes/z02.mp3', 0, 2.65)))                     # "No sertão funcionou com jumento."
som_sa('baltazar_manual', norm(le_sa('ep03/vozes/b03.mp3', 0, 2.15)))                  # "Isso não tá em nenhum manual."
som_sa('buzina_bitrem', norm(le_sa('ep02/sfx/buzina_bitrem.mp3', 0.1, 1.6), 0.9))
_r = np.random.default_rng(9); _n = int(1.6 * 44100); _t = np.arange(_n) / 44100
b_, a_ = _ss.butter(2, 2500 / 22050, 'high'); som_sa('vapor', norm(_ss.lfilter(b_, a_, _r.standard_normal(_n)) * np.minimum(1, _t * 4) * np.minimum(1, (1.6 - _t) * 3), 0.5))
_n = int(0.5 * 44100); _t = np.arange(_n) / 44100; b_, a_ = _ss.butter(2, [600 / 22050, 5000 / 22050], 'band')
som_sa('melancia_splash', norm(np.sin(2 * np.pi * np.cumsum(90 + 120 * np.exp(-_t * 30)) / 44100) * np.exp(-_t * 12) + _ss.lfilter(b_, a_, _r.standard_normal(_n)) * np.exp(-_t * 9) * 0.8, 0.9))
_mv = sf.read(os.path.join(SA, 'Voices-Player.wav'))[0].mean(1); _nb = [n for n in json.load(open(os.path.join(SA, 'notas.json')))['notas'] if n['quem'] == 'B']
_bb = np.concatenate([_mv[int(n['t'] / 1000 * 44100):int((n['t'] + n['dur']) / 1000 * 44100)] for n in _nb[:3]]); som_sa('bf_saudade_bip', norm(_bb, 0.8))

# ---- palco (mesmas posições dos outros; todo mundo em cima dos baús) ----
js({'directory': '', 'defaultZoom': 0.8, 'stageUI': '', 'isPixelStage': False, 'boyfriend': pos['bf'], 'girlfriend': pos['gf'], 'opponent': pos['dad'], 'hide_girlfriend': False,
    'camera_boyfriend': [0, 130], 'camera_opponent': [0, 130], 'camera_girlfriend': [0, 130], 'camera_speed': 1,
    'preload': {f'images/qfc/saudade_{c}_{l}': 1 for c in CAMS for l in (['noite'] if c == 'luzes' else ['tarde', 'noite'])},
    '_editorMeta': {'dad': 'mari-qfc', 'boyfriend': 'bf-qfc', 'gf': 'gf-qfc'}}, 'stages', 'serra-das-araras.json')
BGX, BGY = BG; TETO = BGY + 1200   # teto dos baús (onde a turma fica)
PLAT_S = [('toninho', -60, 0.88), ('kaique', 430, 0.88), ('helena', 905, 0.85), ('zefa', 1335, 0.88), ('baltazar', 1565, 0.88)]
lua_plat_s = '\n'.join(f"\tplateia('{n}', {x - 180 * e:.0f}, {TETO + 6 - 485 * e:.0f}, {e})" for n, x, e in PLAT_S)
MZ = json.load(open(os.path.join(SA, 'notas.json')))
lua = r'''-- Serra das Araras (Saudade): em cima do bitrem "Saudade" da Mari, subindo a serra.
-- A serra passa por trás em camadas (céu parado, montanhas devagar, mata, barranco rápido, galhos por cima),
-- o caminhão treme, o escapamento solta fumaça; no buzinaço anoitece e acendem as luzes do bitrem.
-- Curva: a interface inteira inclina. Buzina: "BUZINA!" e uma nota laranja; acertou = a horda vira a cabeça (e derruba
-- o zumbi que subiu); errou = um zumbi sobe no caminhão e vai drenando vida até a próxima buzina acertada.
local W = 3300
local BGX, BGY = __BGX__, __BGY__
local camadas = {}
local plat = {}
local especial = {}
local t = 0
local vel = 1
local velAlvo = 1
local ang = 0
local angAlvo = 0
local noite = false
local zumbiEm = false
local nFum = 0
local fumAte = 0
local vaporForte = false
local acertos = 0
local base = {}

local function camada(nome, img, y, esc, sf, v, frente)
	for _, luz in ipairs({'tarde', 'noite'}) do
		local nl = nome .. '_' .. luz
		for k = 1, 3 do
			local tag = nl .. k
			makeLuaSprite(tag, 'qfc/saudade_' .. img .. '_' .. luz, BGX, BGY + y)
			if esc ~= 1 then scaleObject(tag, 1 / esc, 1 / esc) end
			setScrollFactor(tag, sf, sf)
			if luz == 'noite' then setProperty(tag .. '.alpha', 0) end
			addLuaSprite(tag, frente)
		end
		table.insert(camadas, {tag = nl, v = v})
	end
end

function plateia(n, x, y, e)
	makeAnimatedLuaSprite(n, 'qfc/' .. n, x, y)
	addAnimationByPrefix(n, 'danceLeft', n .. ' danceLeft', 24, false)
	addAnimationByPrefix(n, 'danceRight', n .. ' danceRight', 24, false)
	addAnimationByPrefix(n, 'hey', n .. ' hey', 24, false)
	addAnimationByPrefix(n, 'medo', n .. ' medo', 24, false)
	scaleObject(n, e, e)
	addLuaSprite(n, false)
	playAnim(n, 'danceLeft', true)
	table.insert(plat, n)
end

function onCreate()
	for _, luz in ipairs({'tarde', 'noite'}) do
		makeLuaSprite('ceu_' .. luz, 'qfc/saudade_ceu_' .. luz, BGX - 400, BGY - 200)
		scaleObject('ceu_' .. luz, 2.25, 2.25); setScrollFactor('ceu_' .. luz, 0.05, 0.05)
		if luz == 'noite' then setProperty('ceu_noite.alpha', 0) end
		addLuaSprite('ceu_' .. luz, false)
	end
	camada('montanhas', 'montanhas', __Y_montanhas__, 0.5, 0.15, 22, false)
	camada('mata', 'mata', __Y_mata__, 0.75, 0.35, 110, false)
	camada('beira', 'beira', __Y_beira__, 1, 0.85, 620, false)
	camada('beira2', 'beira2', __Y_beira__, 1, 0.85, 620, false)
	for _, l in ipairs({'tarde', 'noite'}) do for k = 1, 3 do setProperty('beira2_' .. l .. k .. '.visible', false) end end
	-- o zumbi que sobe no caminhão fica atrás do baú (aparece subindo pela borda)
	makeAnimatedLuaSprite('zumbiSobe', 'qfc/zumbi_marinheiro', 1470 - 210, TETO_Y + 600)
	addAnimationByPrefix('zumbiSobe', 'danceLeft', 'zumbi_marinheiro danceLeft', 24, false)
	addAnimationByPrefix('zumbiSobe', 'danceRight', 'zumbi_marinheiro danceRight', 24, false)
	setProperty('zumbiSobe.visible', false); addLuaSprite('zumbiSobe', false)
	for _, luz in ipairs({'tarde', 'noite'}) do
		makeLuaSprite('caminhao_' .. luz, 'qfc/saudade_caminhao_' .. luz, BGX, BGY + __Y_caminhao__)
		if luz == 'noite' then setProperty('caminhao_noite.alpha', 0) end
		addLuaSprite('caminhao_' .. luz, false)
	end
	makeLuaSprite('luzes', 'qfc/saudade_luzes_noite', BGX, BGY + __Y_luzes__)
	setBlendMode('luzes', 'add'); setProperty('luzes.alpha', 0); addLuaSprite('luzes', false)
__PLATEIA__
	camada('frente', 'frente', __Y_frente__, 1, 1.25, 2100, true)
	base.caminhao = getProperty('caminhao_tarde.y')
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'bf-qfc-dead')
end

function onCreatePost()
	for _, c in ipairs({'boyfriend', 'gf', 'dad'}) do base[c] = getProperty(c .. '.y') end
	for _, n in ipairs(plat) do base[n] = getProperty(n .. '.y') end
	-- HUD da Saudade
	makeLuaText('buzinaTxt', 'BUZINA!', 800, 240, 230); setTextSize('buzinaTxt', 72); setTextColor('buzinaTxt', 'FF9A1F'); setTextBorder('buzinaTxt', 6, '2a1a14')
	setObjectCamera('buzinaTxt', 'other'); setProperty('buzinaTxt.alpha', 0); addLuaText('buzinaTxt')
	makeLuaSprite('radioBox', '', 140, 545); makeGraphic('radioBox', 1000, 52, '123a26'); setObjectCamera('radioBox', 'other'); setProperty('radioBox.alpha', 0); addLuaSprite('radioBox', true)
	makeLuaText('radioTxt', '', 980, 150, 556); setTextSize('radioTxt', 26); setTextColor('radioTxt', '9AF07A'); setTextBorder('radioTxt', 2, '000000')
	setObjectCamera('radioTxt', 'other'); setProperty('radioTxt.alpha', 0); addLuaText('radioTxt')
	makeLuaText('zumbiTxt', 'TEM ZUMBI NO CAMINHAO!', 700, 290, 300); setTextSize('zumbiTxt', 40); setTextColor('zumbiTxt', 'C43AFF'); setTextBorder('zumbiTxt', 4, '000000')
	setObjectCamera('zumbiTxt', 'other'); setProperty('zumbiTxt.alpha', 0); addLuaText('zumbiTxt')
end

local function fumaca(x, y, img, dx, dy, dur, esc)
	nFum = nFum + 1; local tag = 'fum' .. nFum
	makeLuaSprite(tag, 'qfc/' .. img, x + getRandomFloat(-10, 10), y)
	scaleObject(tag, esc * 0.5, esc * 0.5); setProperty(tag .. '.alpha', 0.85)
	addLuaSprite(tag, false); setObjectOrder(tag, getObjectOrder('caminhao_tarde'))
	doTweenX(tag .. 'X', tag, x + dx + getRandomFloat(-40, 40), dur, 'sineOut'); doTweenY(tag .. 'Y', tag, y + dy, dur, 'quadOut')
	doTweenX(tag .. 'S', tag .. '.scale', esc * 1.8, dur, 'linear'); doTweenY(tag .. 'T', tag .. '.scale', esc * 1.8, dur, 'linear'); doTweenAlpha(tag .. 'A', tag, 0, dur, 'quadIn')
end
function onTweenCompleted(tag)
	if tag:sub(1, 3) == 'fum' and tag:sub(-1) == 'A' then removeLuaSprite(tag:sub(1, -2), true) end
	if tag == 'zumbiCaiY' then setProperty('zumbiSobe.visible', false); setProperty('zumbiSobe.angle', 0) end
end

function onUpdate(e)
	vel = vel + (velAlvo - vel) * math.min(1, e * 2)
	t = t + e * vel
	for _, c in ipairs(camadas) do
		local off = (t * c.v) % W
		for k = 1, 3 do setProperty(c.tag .. k .. '.x', BGX + off + (k - 2) * W) end
	end
	-- o caminhão treme (motor + asfalto) e todo mundo em cima treme junto
	local tr = math.sin(t * 17) * 1.6 + math.sin(t * 5.3) * 1.2
	for _, l in ipairs({'tarde', 'noite'}) do setProperty('caminhao_' .. l .. '.y', base.caminhao + tr) end
	setProperty('luzes.y', BGY + __Y_luzes__ + tr)
	for _, c in ipairs({'boyfriend', 'gf', 'dad'}) do if base[c] then setProperty(c .. '.y', base[c] + tr) end end
	for _, n in ipairs(plat) do if base[n] then setProperty(n .. '.y', base[n] + tr) end end
	-- fumaça do escapamento (o vento joga pra trás) e vapor do radiador na cutscene
	fumAte = fumAte - e
	if fumAte <= 0 then
		fumAte = vaporForte and 0.07 or 0.16
		fumaca(BGX + 880, BGY + 930, 'saudade_fumaca', 330, -260, 1.6, 0.8)
		if vaporForte then fumaca(BGX + 380, BGY + 1180, 'saudade_vapor', 420, -420, 1.4, 1.6) end
	end
	-- curvas: a interface inteira inclina devagar pro lado da curva
	ang = ang + (angAlvo - ang) * math.min(1, e * 3)
	setProperty('camHUD.angle', ang); setProperty('camGame.angle', ang * 0.25)
	-- zumbi no caminhão: drena vida até a próxima buzina acertada (não mata sozinho)
	if zumbiEm and getHealth() > 0.06 then setHealth(getHealth() - e * 0.035) end
end

local function toca(n, a) playAnim(n, a, true); especial[n] = a end
function onBeatHit()
	local lado = (curBeat % 2 == 0) and 'danceLeft' or 'danceRight'
	for _, n in ipairs(plat) do
		if especial[n] == nil or getProperty(n .. '.animation.curAnim.finished') then especial[n] = nil; playAnim(n, lado, true) end
	end
	if zumbiEm then playAnim('zumbiSobe', lado, true) end
	if curBeat == __NOITE__ then  -- buzinaço: anoitece, acendem as luzes do bitrem
		noite = true; cameraFlash('game', 'FFFFFF', 0.5, true)
		for _, c in ipairs(camadas) do for k = 1, 3 do doTweenAlpha(c.tag .. k .. 'nt', c.tag .. k, c.tag:find('_noite') and 1 or 0, 1.2, 'quadOut') end end
		doTweenAlpha('ceuN', 'ceu_noite', 1, 1.2, 'quadOut'); doTweenAlpha('camN', 'caminhao_noite', 1, 1.2, 'quadOut'); doTweenAlpha('luzN', 'luzes', 1, 1.2, 'quadOut')
		for _, n in ipairs(plat) do toca(n, 'hey') end
		velAlvo = 1.35
	end
end

local function horda(vira)
	for _, l in ipairs({'tarde', 'noite'}) do for k = 1, 3 do
		setProperty('beira_' .. l .. k .. '.visible', not vira); setProperty('beira2_' .. l .. k .. '.visible', vira)
	end end
end
function onEvent(nome, v1, v2)
	if nome == 'Curva' then
		angAlvo = tonumber(v1) or 0; velAlvo = (noite and 1.35 or 1) * 0.8
		cancelTimer('retaCurva'); runTimer('retaCurva', tonumber(v2) or 3.2)
	elseif nome == 'Buzina' then
		setProperty('buzinaTxt.alpha', 1); setProperty('buzinaTxt.scale.x', 0.4); setProperty('buzinaTxt.scale.y', 0.4)
		doTweenX('bzx', 'buzinaTxt.scale', 1, 0.2, 'backOut'); doTweenY('bzy', 'buzinaTxt.scale', 1, 0.2, 'backOut')
		cancelTimer('bzSome'); runTimer('bzSome', (tonumber(v1) or 0.4) + 0.25)
		if getProperty('dad.animation.curAnim.name') == 'idle' then playAnim('dad', 'buzinaco', true); setProperty('dad.specialAnim', true) end
	elseif nome == 'Radio' then
		setTextString('radioTxt', '[RADIO PX]  MARI: ' .. v1); setProperty('radioTxt.alpha', 1); setProperty('radioBox.alpha', 0.75)
		cancelTimer('radioSome'); runTimer('radioSome', tonumber(v2) or 2.5)
		if getProperty('dad.animation.curAnim.name') == 'idle' then playAnim('dad', 'singUP', true) end
	elseif nome == 'Hey!' then for _, n in ipairs(plat) do toca(n, 'hey') end
	end
end

function goodNoteHit(id, dir, tipo, sustain)
	if sustain then return end
	if tipo == 'Buzina' then
		horda(true); cancelTimer('hordaVolta'); runTimer('hordaVolta', 1.6)
		cameraShake('game', 0.006, 0.25); triggerEvent('Add Camera Zoom', '0.04', '0.03'); playAnim('gf', 'cheer', true)
		if zumbiEm then
			zumbiEm = false; setProperty('zumbiTxt.alpha', 0)
			doTweenY('zumbiCaiY', 'zumbiSobe', TETO_Y + 900, 0.7, 'quadIn'); doTweenAngle('zumbiCaiA', 'zumbiSobe', 120, 0.7, 'quadIn')
			for _, n in ipairs(plat) do toca(n, 'hey') end
		end
	end
	acertos = acertos + 1
	if acertos % 40 == 0 then for _, n in ipairs(plat) do toca(n, 'hey') end end
end
function noteMiss(id, dir, tipo, sustain)
	acertos = 0
	if tipo == 'Buzina' and not zumbiEm then
		zumbiEm = true; setProperty('zumbiSobe.visible', true); setProperty('zumbiSobe.angle', 0)
		setProperty('zumbiSobe.y', TETO_Y + 600); doTweenY('zumbiSobeY', 'zumbiSobe', TETO_Y - 545 + 8, 0.9, 'backOut')
		setProperty('zumbiTxt.alpha', 1); doTweenAlpha('zumbiTxtA', 'zumbiTxt', 0.0, 2.5, 'quadIn')
		cameraFlash('other', '7a2aff', 0.3, true)
		for _, n in ipairs(plat) do toca(n, 'medo') end
	else
		toca(plat[getRandomInt(1, #plat)], 'medo')
	end
end

-- cutscene (Story Mode, só na primeira tentativa): a Mari chama no rádio, a Saudade ferve na serra,
-- a Vó Zefa resolve com melancia e o Baltazar não acha isso em manual nenhum.
local liberado = false
local FORCAR_CUTSCENE = __FORCAR__
local function foco(quem, zoom, dx_)
	local dx = dx_ or ((quem == 'dad') and 160 or ((quem == 'boyfriend') and -160 or 0))
	setProperty('isCameraOnForcedPos', true)
	setProperty('camFollow.x', getMidpointX(quem) + dx); setProperty('camFollow.y', getMidpointY(quem) - 40)
	doTweenZoom('zfoco', 'camGame', zoom or 1.0, 0.6, 'quadOut')
end
local function legenda(tx, cor) setTextString('legenda', tx); setTextColor('legenda', cor); setProperty('legenda.alpha', 1) end
function onStartCountdown()
	if (isStoryMode or FORCAR_CUTSCENE) and getPropertyFromClass('states.PlayState', 'deathCounter') == 0 and not liberado then
		setProperty('camHUD.alpha', 0)
		makeLuaSprite('faixaA', '', 0, -80); makeGraphic('faixaA', 1280, 80, '000000'); setObjectCamera('faixaA', 'other'); addLuaSprite('faixaA', true)
		makeLuaSprite('faixaB', '', 0, 720); makeGraphic('faixaB', 1280, 80, '000000'); setObjectCamera('faixaB', 'other'); addLuaSprite('faixaB', true)
		doTweenY('fa', 'faixaA', 0, 0.5, 'quadOut'); doTweenY('fb', 'faixaB', 640, 0.5, 'quadOut')
		makeLuaText('legenda', '', 1200, 40, 648); setTextSize('legenda', 24); setTextBorder('legenda', 3, '000000'); setObjectCamera('legenda', 'other'); addLuaText('legenda')
		foco('dad', 0.95)
		for i, tm in ipairs({0.7, 3.4, 5.4, 9.6, 12.8, 15.4, 16.9, 18.4, 20.9, 22.6}) do runTimer('c' .. i, tm) end
		return Function_Stop
	end
	return Function_Continue
end
function onTimerCompleted(tag)
	if tag == 'retaCurva' then angAlvo = 0; velAlvo = noite and 1.35 or 1
	elseif tag == 'bzSome' then doTweenAlpha('bzA', 'buzinaTxt', 0, 0.2, 'quadIn')
	elseif tag == 'radioSome' then doTweenAlpha('rdA', 'radioTxt', 0, 0.3, 'quadIn'); doTweenAlpha('rbA', 'radioBox', 0, 0.3, 'quadIn')
	elseif tag == 'hordaVolta' then horda(false)
	elseif tag == 'c1' then legenda('MARI (radio PX): Cambio, Dutra. Aqui e a Rainha.', '7DDF64'); playSound('qfc/mari_cambio_dutra', 1); playAnim('dad', 'singUP', true)
	elseif tag == 'c2' then foco('boyfriend'); legenda('BF: bip bop! (em cima do bitrem, sorrindo)', '31B0D1'); playSound('qfc/bf_saudade_bip', 1); playAnim('boyfriend', 'singUP', true)
	elseif tag == 'c3' then foco('dad', 0.7, -380); vaporForte = true; playSound('qfc/vapor', 0.6)
		legenda('MARI: Ela ta fervendo. A Saudade nunca ferveu na Serra.', '7DDF64'); playSound('qfc/mari_fervendo', 1); playAnim('dad', 'singDOWN', true); playAnim('gf', 'sad', true)
	elseif tag == 'c4' then setProperty('isCameraOnForcedPos', true); setProperty('camFollow.x', getMidpointX('zefa')); setProperty('camFollow.y', getMidpointY('zefa') - 40); doTweenZoom('zz', 'camGame', 1.0, 0.6, 'quadOut')
		legenda('VO ZEFA: Radiador com sede? Da melancia pra ele!', '2F8FD0'); playSound('qfc/zefa_melancia', 1); toca('zefa', 'hey')
	elseif tag == 'c5' then foco('dad', 0.95); legenda('MARI: Vo, isso nao funciona.', '7DDF64'); playSound('qfc/mari_vo_nao', 1); playAnim('dad', 'singLEFT', true)
	elseif tag == 'c6' then foco('dad', 0.62, -300); legenda('VO ZEFA: No sertao funcionou com jumento.', '2F8FD0'); playSound('qfc/zefa_jumento', 1)
		makeLuaSprite('melancia', 'qfc/saudade_melancia', getMidpointX('zefa'), getMidpointY('zefa') - 60); addLuaSprite('melancia', true)
		doTweenX('melX', 'melancia', BGX + 330, 1.4, 'linear'); doTweenY('melY1', 'melancia', BGY + 650, 0.7, 'quadOut'); doTweenAngle('melA', 'melancia', -720, 1.4, 'linear')
	elseif tag == 'c7' then doTweenY('melY2', 'melancia', BGY + 1170, 0.7, 'quadIn')
	elseif tag == 'c8' then removeLuaSprite('melancia', true); playSound('qfc/melancia_splash', 1); vaporForte = false; cameraShake('game', 0.008, 0.3)
		for i = 1, 10 do local tg = 'ped' .. i; makeLuaSprite(tg, 'qfc/saudade_pedaco', BGX + 380, BGY + 1170); addLuaSprite(tg, true)
			doTweenX(tg .. 'x', tg, BGX + 380 + getRandomFloat(-260, 260), 0.9, 'quadOut'); doTweenY(tg .. 'y', tg, BGY + 1170 - getRandomFloat(80, 300), 0.45, 'quadOut'); doTweenAlpha(tg .. 'a', tg, 0, 1.4, 'quadIn') end
		legenda('(a fervura para. Funcionou.)', 'E8304A'); playAnim('gf', 'cheer', true); toca('zefa', 'hey')
	elseif tag == 'c9' then setProperty('isCameraOnForcedPos', true); setProperty('camFollow.x', getMidpointX('baltazar')); setProperty('camFollow.y', getMidpointY('baltazar') - 40); doTweenZoom('zb', 'camGame', 1.0, 0.6, 'quadOut')
		legenda('SGT. BALTAZAR: Isso nao ta em nenhum manual.', 'E8302A'); playSound('qfc/baltazar_manual', 1); toca('baltazar', 'medo')
	elseif tag == 'c10' then
		liberado = true; setProperty('legenda.alpha', 0); playSound('qfc/buzina_bitrem', 0.8); playAnim('dad', 'buzinaco', true)
		doTweenZoom('zvolta', 'camGame', 0.8, 0.5, 'quadInOut'); cameraShake('game', 0.005, 0.6)
		doTweenY('fa2', 'faixaA', -80, 0.4, 'quadIn'); doTweenY('fb2', 'faixaB', 720, 0.4, 'quadIn'); doTweenAlpha('hudv', 'camHUD', 1, 0.5, 'linear')
		setProperty('isCameraOnForcedPos', false); startCountdown()
	end
end
'''
TETO_Y = TETO
for k, (y0, esc) in CAMS.items(): lua = lua.replace(f'__Y_{k}__', str(y0))
lua = lua.replace('__PLATEIA__', lua_plat_s).replace('__BGX__', str(BGX)).replace('__BGY__', str(BGY)).replace('TETO_Y', str(TETO_Y))
lua = lua.replace('__NOITE__', str(44 * 4)).replace('__FORCAR__', 'true' if os.environ.get('QFC_TESTE_CUTSCENE') else 'false')
assert '__' not in lua.replace('__index', ''), [l for l in lua.split('\n') if '__' in l][:3]
txt(lua, 'stages', 'serra-das-araras.lua')

# nota Buzina (laranja): é a buzina do bitrem; errar não tira muita vida, mas sobe um zumbi no caminhão
txt('''-- Buzina: a buzina do bitrem "Saudade". Errou = sobe um zumbi no caminhão (drena vida até a próxima buzina acertada).
function onCreate()
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'Buzina' then
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.r', getColorFromHex('FF9A1F'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.g', getColorFromHex('FFF4D8'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.b', getColorFromHex('7A3A08'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.r', getColorFromHex('FF9A1F'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.g', getColorFromHex('FFF4D8'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.b', getColorFromHex('7A3A08'))
			setPropertyFromGroup('unspawnNotes', i, 'missHealth', 0.12)
		end
	end
end
''', 'custom_notetypes', 'Buzina.lua')

# ---- semana 2 "Dutra" (por enquanto só a Saudade; Frigideira e Uma Gota vêm depois) ----
menu('mari-qfc', 330, 0, [('M mari idle', ['idle'])])
js({'songs': [['Saudade', 'mari-qfc', [31, 111, 74]]], 'weekCharacters': ['mari-qfc', 'bf-qfc', 'gf-qfc'], 'weekBackground': 'serra',
    'weekBefore': 'qfc', 'storyName': 'BF vs Mari - em cima do bitrem', 'weekName': 'Semana 2: Dutra', 'freeplayColor': [31, 111, 74],
    'startUnlocked': True, 'hiddenUntilUnlocked': False, 'hideStoryMode': False, 'hideFreeplay': False, 'difficulties': ''}, 'weeks', 'qfc-dutra.json')
txt('qfc\nqfc-dutra\nqfc-2hot\nqfc-2hot-pencil\nqfc-2hot-kaique\nqfc-previa-dutra\n', 'weeks', 'weekList.txt')
from PIL import ImageFont
sem = Image.new('RGBA', (440, 130)); d = ImageDraw.Draw(sem); fnt = ImageFont.truetype(os.path.join(RAIZ, '..', 'engine3d', 'LilitaOne.ttf'), 64)
for dx in range(-5, 6, 1):
    for dy in range(-5, 6, 1): d.text((220 + dx, 66 + dy), 'SEMANA 2', font=fnt, fill='#2a1a14', anchor='mm')
d.text((220, 66), 'SEMANA 2', font=fnt, fill='#7DDF64', anchor='mm'); sem.save(p('images', 'storymenu', 'qfc-dutra.png'))
bgs = Image.open(os.path.join(CEN, 'tudo_tarde.png')).convert('RGB').crop((300, 250, 3200, 250 + 2900 * 400 // 1280)).resize((1280, 400), Image.LANCZOS)
bgs.save(p('images', 'menubackgrounds', 'menu_serra.png'))
