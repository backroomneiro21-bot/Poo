-- Avenida Brasil (Protocolo): engarrafamento, carro do ovo, ABT-12 e a horda; no drop o giroflex acende.
-- A Cabo Jussara não aparece aqui: no episódio 2 ela não voltou ("Turno encerrado, Cabo.")
local plat = {}
local fol = {}
local especial = {}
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
	for _, v in ipairs({'foliao_', 'zumbi_'}) do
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
	makeLuaSprite('ruaTarde', 'qfc/protocolo_tarde', -1130, -485)
	addLuaSprite('ruaTarde', false)
	makeLuaSprite('ruaRoxo', 'qfc/protocolo_alerta', -1130, -485)
	setProperty('ruaRoxo.alpha', 0)
	addLuaSprite('ruaRoxo', false)
	plateia('helena', -413, 278, 0.85)
	plateia('zefa', -142, 254, 0.9)
	plateia('toninho', -22, 254, 0.9)
	plateia('kaique', 308, 254, 0.9)
	plateia('rose', 738, 254, 0.9)
	plateia('baltazar', 1218, 254, 0.9)
	plateia('jussara', 1467, 278, 0.85)
	for _, n in ipairs({'cameo_kaique', 'cameo_zefa'}) do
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
	for _, n in ipairs(plat) do setProperty(n .. '.visible', n ~= d and n ~= 'jussara') end
	for _, n in ipairs({'kaique', 'zefa'}) do setProperty('cameo_' .. n .. '.visible', n ~= d) end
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
	if curBeat == 184 then
		cameraFlash('game', 'FFFFFF', 0.6, true)
		doTweenAlpha('anoitece', 'ruaRoxo', 1, 0.4, 'quadOut')
		setProperty('vinheta.alpha', 0.18)
		for _, n in ipairs(plat) do toca(n, 'hey') end
	end
	if curBeat == 168 then doTweenAlpha('escurece', 'ruaRoxo', 0.45, 6.857, 'sineInOut') end
	-- cameos: a turma aparece no canto e acena durante os refrões
	for i, b in ipairs({64, 136, 232}) do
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
