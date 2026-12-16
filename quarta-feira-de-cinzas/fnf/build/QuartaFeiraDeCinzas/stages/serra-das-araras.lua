-- Serra das Araras (Saudade): em cima do bitrem "Saudade" da Mari, subindo a serra.
-- A serra passa por trás em camadas (céu parado, montanhas devagar, mata, barranco rápido, galhos por cima),
-- o caminhão treme, o escapamento solta fumaça; no buzinaço anoitece e acendem as luzes do bitrem.
-- Curva: a interface inteira inclina. Buzina: "BUZINA!" e uma nota laranja; acertou = a horda vira a cabeça (e derruba
-- o zumbi que subiu); errou = um zumbi sobe no caminhão e vai drenando vida até a próxima buzina acertada.
local W = 3300
local BGX, BGY = -1130, -485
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
	camada('montanhas', 'montanhas', 526, 0.5, 0.15, 22, false)
	camada('mata', 'mata', 662, 0.75, 0.35, 110, false)
	camada('beira', 'beira', 564, 1, 0.85, 620, false)
	camada('beira2', 'beira2', 564, 1, 0.85, 620, false)
	for _, l in ipairs({'tarde', 'noite'}) do for k = 1, 3 do setProperty('beira2_' .. l .. k .. '.visible', false) end end
	-- o zumbi que sobe no caminhão fica atrás do baú (aparece subindo pela borda)
	makeAnimatedLuaSprite('zumbiSobe', 'qfc/zumbi_marinheiro', 1470 - 210, 715 + 600)
	addAnimationByPrefix('zumbiSobe', 'danceLeft', 'zumbi_marinheiro danceLeft', 24, false)
	addAnimationByPrefix('zumbiSobe', 'danceRight', 'zumbi_marinheiro danceRight', 24, false)
	setProperty('zumbiSobe.visible', false); addLuaSprite('zumbiSobe', false)
	for _, luz in ipairs({'tarde', 'noite'}) do
		makeLuaSprite('caminhao_' .. luz, 'qfc/saudade_caminhao_' .. luz, BGX, BGY + 946)
		if luz == 'noite' then setProperty('caminhao_noite.alpha', 0) end
		addLuaSprite('caminhao_' .. luz, false)
	end
	makeLuaSprite('luzes', 'qfc/saudade_luzes_noite', BGX, BGY + 1159)
	setBlendMode('luzes', 'add'); setProperty('luzes.alpha', 0); addLuaSprite('luzes', false)
	plateia('toninho', -218, 294, 0.88)
	plateia('kaique', 272, 294, 0.88)
	plateia('helena', 752, 309, 0.85)
	plateia('zefa', 1177, 294, 0.88)
	plateia('baltazar', 1407, 294, 0.88)
	camada('frente', 'frente', 0, 1, 1.25, 2100, true)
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
	setProperty('luzes.y', BGY + 1159 + tr)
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
	if curBeat == 176 then  -- buzinaço: anoitece, acendem as luzes do bitrem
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
			doTweenY('zumbiCaiY', 'zumbiSobe', 715 + 900, 0.7, 'quadIn'); doTweenAngle('zumbiCaiA', 'zumbiSobe', 120, 0.7, 'quadIn')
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
		setProperty('zumbiSobe.y', 715 + 600); doTweenY('zumbiSobeY', 'zumbiSobe', 715 - 545 + 8, 0.9, 'backOut')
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
local FORCAR_CUTSCENE = false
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
