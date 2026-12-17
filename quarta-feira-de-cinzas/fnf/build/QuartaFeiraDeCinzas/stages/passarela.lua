-- Passarela da Fé (Uma Gota): Santuário de Aparecida, meio-dia, 39 °C. Lá embaixo, na esplanada, a horda.
-- NÉVOA: uma faixa de névoa no meio do caminho das setas (cada seção tem a sua densidade; errar engrossa).
-- GOTA: nota azul; acertou = a Helena pinga a gota da cura, um zumbi lá embaixo vira folião de novo, a névoa abre e a vida sobe.
-- Sinos (a horda CORRE pra passarela), Nuvem (a neblina do extintor do Baltazar desce), Arco (o arco-íris: todo mundo curado).
local BGX, BGY = -1130, -485
local SFZ = 0.75   -- a esplanada (e os zumbis lá embaixo) rola mais devagar que a passarela
local plat = {}
local especial = {}
local base = {}
local zumbis = {}
local nZ = 0
local nP = 0
local t = 0
local dens = 0
local neb = 0
local extra = 0
local limpa = 0
local curados = 0
local nuvem = false
local arco = false
local acordou = false
local puffAte = 0
local DIFM = 1
local TIPOS = {'abada', 'pirata', 'marinheiro'}
-- vagas dos zumbis lá embaixo (x e o pé, na imagem): atrás do vidro do guarda-corpo e no fundo
local VAGAS = {{x = 960, y = 1010}, {x = 1110, y = 925}, {x = 1590, y = 1045}, {x = 1610, y = 880}, {x = 2000, y = 1000}, {x = 2040, y = 860},
	{x = 2450, y = 965}, {x = 2620, y = 1050}, {x = 2720, y = 885}, {x = 1260, y = 835}, {x = 1880, y = 820}, {x = 2310, y = 825}, {x = 800, y = 905}, {x = 2860, y = 1000}}

local function escala(y) return 0.37 * (y - 640) * 1.3 / 406 end
local function px(xi) return BGX + xi end
local function py(yi) return BGY + yi end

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

local function camada(nome, x, y, sf, luzes, meia)
	for _, luz in ipairs(luzes) do
		local tag = nome .. '_' .. luz
		makeLuaSprite(tag, 'qfc/gota_' .. nome .. '_' .. luz, BGX + x, BGY + y)
		if meia then scaleObject(tag, 2, 2); updateHitbox(tag) end
		setScrollFactor(tag, sf, sf)
		if luz == 'cura' then setProperty(tag .. '.alpha', 0) end
		addLuaSprite(tag, false)
	end
end

-- um zumbi (ou folião, depois de curado) lá embaixo na esplanada
local function poe(z)
	local e = escala(z.y)
	scaleObject(z.tag, e, e)
	setProperty(z.tag .. '.x', px(z.x) - 210 * e)
	setProperty(z.tag .. '.y', py(z.y) - 552 * e - (z.pulo or 0))
end
local function sprite(tag, img)
	makeAnimatedLuaSprite(tag, 'qfc/' .. img, 0, 0)
	addAnimationByPrefix(tag, 'danceLeft', img .. ' danceLeft', 24, false)
	addAnimationByPrefix(tag, 'danceRight', img .. ' danceRight', 24, false)
	setScrollFactor(tag, SFZ, SFZ)
	addLuaSprite(tag, false)
	setObjectOrder(tag, getObjectOrder('nevoa_sol'))
	playAnim(tag, 'danceLeft', true)
end
local function novoZumbi(v, longe)
	nZ = nZ + 1
	local tipo = TIPOS[getRandomInt(1, #TIPOS)]
	local vg = VAGAS[v]
	local z = {tag = 'zb' .. nZ, tipo = tipo, vaga = v, k = 0, atraso = 0}
	z.x0 = vg.x + getRandomFloat(-260, 260); z.y0 = getRandomFloat(690, 750); z.x1 = vg.x; z.y1 = vg.y
	if longe then z.estado = 'longe'; z.x = z.x0; z.y = z.y0 else z.estado = 'corre'; z.x = z.x0; z.y = z.y0 end
	sprite(z.tag, 'zumbi_' .. tipo)
	setProperty(z.tag .. '.animation.timeScale', longe and 0.5 or 1.6)
	zumbis[v] = z
	poe(z)
	return z
end
local function correm(espalha)
	for v, z in pairs(zumbis) do
		if z.estado == 'longe' then z.estado = 'corre'; z.k = 0; z.atraso = getRandomFloat(0, espalha or 2.4); setProperty(z.tag .. '.animation.timeScale', 1.6) end
	end
end

local function particula(img, x, y, dx, dy, dur, esc, ang, cam, sfp)
	nP = nP + 1; local tag = 'pt' .. nP
	makeLuaSprite(tag, 'qfc/' .. img, x, y)
	scaleObject(tag, esc, esc)
	if cam then setObjectCamera(tag, cam) end
	if sfp then setScrollFactor(tag, sfp, sfp) end
	addLuaSprite(tag, true)
	doTweenX(tag .. 'X', tag, x + dx, dur, 'quadOut'); doTweenY(tag .. 'Y', tag, y + dy, dur, 'quadOut')
	doTweenAngle(tag .. 'R', tag, ang or 0, dur, 'linear'); doTweenAlpha(tag .. 'A', tag, 0, dur, 'quadIn')
	return tag
end

-- a cura: fumacinha branca, brilhos, e o zumbi vira folião (mesma fantasia) dançando
local function cura(z, forte)
	if z == nil or z.estado == 'curado' or z.estado == 'sai' then return end
	local cx, cy, e = px(z.x), py(z.y) - 250 * escala(z.y), escala(z.y)
	for i = 1, (forte and 9 or 6) do
		local tg = particula('gota_puff', cx - 64, cy - 64, getRandomFloat(-160, 160) * e * 2, getRandomFloat(-200, 40) * e * 2, 1.1, getRandomFloat(0.8, 1.6) * e * 2.2, 0, nil, SFZ)
		setObjectOrder(tg, getObjectOrder('passarela_sol'))
	end
	for i = 1, 5 do
		local tg = particula('gota_brilho', cx - 32, cy - 32, getRandomFloat(-220, 220) * e * 2, getRandomFloat(-260, 0) * e * 2, 0.9, getRandomFloat(0.4, 0.9), getRandomFloat(-180, 180), nil, SFZ)
		setObjectOrder(tg, getObjectOrder('passarela_sol'))
	end
	removeLuaSprite(z.tag, true)
	nZ = nZ + 1; z.tag = 'fo' .. nZ
	sprite(z.tag, 'foliao_' .. z.tipo)
	z.estado = 'curado'; z.batidas = 0; z.pulo = 0
	setProperty(z.tag .. '.animation.timeScale', 1)
	poe(z)
	curados = curados + 1
end

-- a gota: cai do tubinho da Helena até a cabeça do zumbi lá embaixo (a esplanada rola diferente: corrige pelo scroll)
local pendentes = {}
local function pinga(z)
	if z == nil then return end
	z.alvo = true
	nP = nP + 1; local tag = 'gp' .. nP
	local x0, y0 = getMidpointX('dad') + 110, getMidpointY('dad') - 170
	local sx, sy = getProperty('camGame.scroll.x'), getProperty('camGame.scroll.y')
	local x1 = px(z.x) + (1 - SFZ) * sx - 30
	local y1 = py(z.y) - 300 * escala(z.y) + (1 - SFZ) * sy
	makeLuaSprite(tag, 'qfc/gota_pingo', x0, y0); scaleObject(tag, 0.8, 0.8); addLuaSprite(tag, true)
	doTweenX(tag .. 'X', tag, x1, 0.38, 'linear'); doTweenY(tag .. 'Y', tag, y1, 0.38, 'quadIn')
	pendentes[tag] = z
	runTimer(tag, 0.38)
end
local function alvoGota()
	local lista = {}
	for v, z in pairs(zumbis) do if z.estado == 'espera' and not z.alvo then table.insert(lista, z) end end
	if #lista == 0 then for v, z in pairs(zumbis) do if z.estado == 'corre' and not z.alvo then table.insert(lista, z) end end end
	if #lista == 0 then return nil end
	return lista[getRandomInt(1, #lista)]
end

local function onda()   -- a onda dos sinos saindo da torre
	for i = 0, 2 do
		nP = nP + 1; local tag = 'on' .. nP
		makeLuaSprite(tag, 'qfc/gota_onda', px(2330) - 128, py(176) - 128); setScrollFactor(tag, 0.5, 0.5); addLuaSprite(tag, false)
		setObjectOrder(tag, getObjectOrder('basilica_cura') + 1)
		scaleObject(tag, 0.3, 0.3); setProperty(tag .. '.alpha', 0)
		runTimer(tag .. 'v', 0.01 + i * 0.28)
	end
end

function onCreate()
	camada('ceu', 0, 0, 0.3, {'sol', 'cura'})
	camada('basilica', 0, 0, 0.5, {'sol', 'cura'})
	camada('esplanada', 0, 549, SFZ, {'sol', 'cura'})
	camada('nevoa', 0, 445, 0.8, {'sol'}, true); setProperty('nevoa_sol.alpha', 0)
	camada('arco', 1035, 378, 0.8, {'sol'}, true); setProperty('arco_sol.alpha', 0)
	camada('passarela', 0, 258, 1, {'sol', 'cura'})
	plateia('toninho', -246, 300, 0.700)
	plateia('kaique', -71, 300, 0.700)
	plateia('zefa', 1159, 300, 0.700)
	plateia('baltazar', 1354, 300, 0.700)
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'bf-qfc-dead')
	DIFM = ({0.6, 0.8, 1.0})[(difficulty or 1) + 1] or 1
end

function onCreatePost()
	for _, c in ipairs({'boyfriend', 'gf', 'dad'}) do base[c] = {getProperty(c .. '.x'), getProperty(c .. '.y')} end
	base.nevoaX = getProperty('nevoa_sol.x')
	for v = 1, #VAGAS do novoZumbi(v, true) end
	-- a névoa no caminho das setas (duas faixas, andando pra lados opostos)
	for i, nm in ipairs({'neblina', 'neblina2'}) do
		makeLuaSprite(nm, 'qfc/gota_neblina', -210, 160 + (i - 1) * 30); setObjectCamera(nm, 'hud'); setProperty(nm .. '.alpha', 0)
		if i == 2 then setProperty(nm .. '.flipX', true) end
		addLuaSprite(nm, true)
	end
	-- o calorão (39 °C): um brilho quente por cima do cenário que some quando vem a cura
	makeLuaSprite('calor', '', -500, -400); makeGraphic('calor', 2400, 1600, 'FFB870'); setScrollFactor('calor', 0, 0); setBlendMode('calor', 'add')
	setProperty('calor.alpha', 0.07); addLuaSprite('calor', true)
	makeLuaSprite('falaBox', '', 140, 545); makeGraphic('falaBox', 1000, 52, '3a1a2e'); setObjectCamera('falaBox', 'other'); setProperty('falaBox.alpha', 0); addLuaSprite('falaBox', true)
	makeLuaText('falaTxt', '', 980, 150, 556); setTextSize('falaTxt', 26); setTextColor('falaTxt', 'F7B6CF'); setTextBorder('falaTxt', 2, '000000')
	setObjectCamera('falaTxt', 'other'); setProperty('falaTxt.alpha', 0); addLuaText('falaTxt')
	makeLuaText('curaTxt', '', 320, 950, 640); setTextSize('curaTxt', 22); setTextColor('curaTxt', '9ED8FF'); setTextBorder('curaTxt', 2, '000000')
	setTextAlignment('curaTxt', 'left'); setObjectCamera('curaTxt', 'hud'); addLuaText('curaTxt')
end

function onUpdate(e)
	t = t + e
	-- os zumbis lá embaixo
	for v, z in pairs(zumbis) do
		if z.estado == 'corre' then   -- regra 3: no calor eles CORREM (do fundo da esplanada até o pé da passarela)
			if z.atraso > 0 then z.atraso = z.atraso - e
			else
				z.k = math.min(1, z.k + e / 1.3)
				local k = z.k * (2 - z.k)
				z.x = z.x0 + (z.x1 - z.x0) * k; z.y = z.y0 + (z.y1 - z.y0) * k; z.pulo = math.abs(math.sin(t * 16 + v)) * 14 * escala(z.y)
				poe(z)
				if z.k >= 1 then z.estado = 'espera'; z.pulo = 0; setProperty(z.tag .. '.animation.timeScale', nuvem and 0.6 or 1.25); poe(z) end
			end
		elseif z.estado == 'longe' then
			z.x = z.x0 + math.sin(t * 0.5 + v) * 20; poe(z)
		elseif z.estado == 'sai' then   -- o folião curado vai embora pro fundo (e chega outro zumbi correndo)
			z.k = math.min(1, z.k + e / 2.2)
			z.x = z.x1 + (z.x0 - z.x1) * z.k; z.y = z.y1 + (z.y0 - z.y1) * z.k
			poe(z); setProperty(z.tag .. '.alpha', 1 - z.k)
			if z.k >= 1 then removeLuaSprite(z.tag, true); zumbis[v] = nil end
		end
	end
	-- a névoa das setas: densidade da seção x dificuldade + o que os erros engrossaram; a Gota abre por 2 compassos
	extra = math.max(0, extra - e * 0.035)
	local alvo = math.min(0.82, dens * DIFM + extra)
	if limpa > 0 then limpa = limpa - e; alvo = alvo * 0.1 end
	neb = neb + (alvo - neb) * math.min(1, e * 2.5)
	setProperty('neblina.alpha', neb); setProperty('neblina2.alpha', neb * 0.7)
	setProperty('neblina.x', -210 + math.sin(t * 0.37) * 200); setProperty('neblina2.x', -210 - math.sin(t * 0.29 + 1) * 200)
	-- a nuvem do extintor anda devagar por cima da esplanada; soltando fumacinha
	setProperty('nevoa_sol.x', base.nevoaX + math.sin(t * 0.25) * 90)
	if nuvem and not arco then
		puffAte = puffAte - e
		if puffAte <= 0 then
			puffAte = 0.12
			local tg = particula('gota_puff', px(getRandomFloat(700, 2900)), py(getRandomFloat(820, 1060)), getRandomFloat(-90, 90), -getRandomFloat(60, 160), 2.2, getRandomFloat(1.5, 3.0), 0, nil, SFZ)
			setObjectOrder(tg, getObjectOrder('passarela_sol')); setProperty(tg .. '.alpha', 0.55)
		end
	end
	if not arco then setProperty('calor.alpha', 0.06 + 0.025 * math.sin(t * 2.1)) end
	if curados > 0 then setTextString('curaTxt', string.format('CURADOS: %d', curados)) end
end

local function toca(n, a) playAnim(n, a, true); especial[n] = a end
function onBeatHit()
	local lado = (curBeat % 2 == 0) and 'danceLeft' or 'danceRight'
	for _, n in ipairs(plat) do
		if especial[n] == nil or getProperty(n .. '.animation.curAnim.finished') then especial[n] = nil; playAnim(n, lado, true) end
	end
	for v, z in pairs(zumbis) do
		if z.estado ~= 'sai' then playAnim(z.tag, lado, true) end
		if z.estado == 'curado' and not arco then   -- dança 8 tempos curado e vai embora; outro zumbi vem correndo pro lugar
			z.batidas = z.batidas + 1
			if z.batidas >= 8 then z.estado = 'sai'; z.k = 0 end
		end
	end
	if acordou and not arco and curBeat % 2 == 0 then
		for v = 1, #VAGAS do if zumbis[v] == nil then local z = novoZumbi(v, false); z.atraso = 0; break end end
	end
end

function goodNoteHit(id, dir, tipo, sustain)
	if sustain then return end
	if tipo == 'Gota' then
		playAnim('dad', 'gota', true); setProperty('dad.specialAnim', true)
		playSound('qfc/gota_cura', 0.55)
		pinga(alvoGota())
		limpa = 3.0; extra = 0
		cameraFlash('game', 'BFE6FF', 0.18, true); triggerEvent('Add Camera Zoom', '0.03', '0.02')
		toca(plat[getRandomInt(1, #plat)], 'hey')
		if getRandomInt(0, 1) == 0 then playAnim('gf', 'cheer', true) end
	end
end
function noteMiss(id, dir, tipo, sustain)
	if tipo == 'Gota' then
		extra = math.min(0.5, extra + 0.18); cameraFlash('other', 'C8E6FF', 0.3, true)
		for _, n in ipairs(plat) do toca(n, 'medo') end
	else
		extra = math.min(0.5, extra + 0.045)
		toca(plat[getRandomInt(1, #plat)], 'medo')
	end
end

local function legendaFala(tx)
	local longa = #tx > 58
	setTextSize('falaTxt', longa and 22 or 26); setTextString('falaTxt', tx)
	setGraphicSize('falaBox', 1000, longa and 64 or 52); updateHitbox('falaBox')
	setProperty('falaTxt.alpha', 1); setProperty('falaBox.alpha', 0.75)
end
function onEvent(nome, v1, v2)
	if nome == 'Nevoa' then dens = tonumber(v1) or 0
	elseif nome == 'Sinos' then   -- os sinos da Basílica: a onda sai da torre e a horda vira pra passarela (e corre)
		onda(); cameraShake('game', 0.004, 0.5)
		if not acordou then acordou = true; correm(2.4)
		else for _, z in pairs(zumbis) do if z.estado == 'espera' then z.pulo = 0 end end end
		if arco then for _, n in ipairs(plat) do toca(n, 'hey') end else for _, n in ipairs(plat) do toca(n, 'medo') end end
	elseif nome == 'Nuvem' then   -- o Baltazar abre o esguicho de neblina do extintor: a nuvem desce sobre a esplanada
		nuvem = true
		doTweenAlpha('nevoaIn', 'nevoa_sol', 0.6, 2.5, 'quadOut')
		toca('baltazar', 'hey'); cameraFlash('game', 'FFFFFF', 0.4, true)
		for _, z in pairs(zumbis) do if z.estado == 'espera' then setProperty(z.tag .. '.animation.timeScale', 0.6) end end
	elseif nome == 'Arco' then   -- o sol bate na neblina: arco-íris, luz da cura, e todo mundo lá embaixo é curado
		arco = true
		doTweenAlpha('arcoIn', 'arco_sol', 1, 3.0, 'quadOut'); setProperty('defaultCamZoom', 0.72) doTweenAlpha('nevoaOut', 'nevoa_sol', 0, 4.0, 'quadIn'); doTweenAlpha('calorOut', 'calor', 0, 2.0, 'quadIn')
		for _, c in ipairs({'ceu', 'basilica', 'esplanada', 'passarela'}) do
			doTweenAlpha(c .. 'C', c .. '_cura', 1, 2.5, 'quadOut'); doTweenAlpha(c .. 'S', c .. '_sol', 0, 2.5, 'quadIn')
		end
		cameraFlash('game', 'FFFFFF', 0.8, true); playSound('qfc/gota_cura', 0.8)
		local i = 0
		for v, z in pairs(zumbis) do
			if z.estado == 'espera' or z.estado == 'corre' or z.estado == 'longe' then i = i + 1; z.alvo = true; runTimer('arcoCura' .. v, 0.15 * i) end
			if z.estado == 'sai' then z.estado = 'curado'; z.k = 0; z.x = z.x1; z.y = z.y1; poe(z); setProperty(z.tag .. '.alpha', 1) end
		end
		for _, n in ipairs(plat) do toca(n, 'hey') end
		playAnim('gf', 'cheer', true)
	elseif nome == 'Fala' then
		legendaFala('DRA. HELENA: ' .. v1)
		cancelTimer('falaSome'); runTimer('falaSome', tonumber(v2) or 2.5)
		if getProperty('dad.animation.curAnim.name') == 'idle' then playAnim('dad', 'singUP', true) end
	elseif nome == 'Hey!' then for _, n in ipairs(plat) do toca(n, 'hey') end
	end
end

function onTweenCompleted(tag)
	if (tag:sub(1, 2) == 'pt' or tag:sub(1, 2) == 'on') and tag:sub(-1) == 'A' then removeLuaSprite(tag:sub(1, -2), true); removeLuaText(tag:sub(1, -2), true) end
end

-- cutscene (Story Mode, só na primeira tentativa): meio-dia, os sinos chamam a horda, eles correm no calor;
-- a Helena mostra o remédio (uma gota cura um), o Baltazar abre a neblina, e o BF acha que é efeito do show.
local liberado = false
local FORCAR_CUTSCENE = false
local function foco(quem, zoom, dx_, dy_)
	setProperty('isCameraOnForcedPos', true)
	setProperty('camFollow.x', getMidpointX(quem) + (dx_ or 0)); setProperty('camFollow.y', getMidpointY(quem) - 40 + (dy_ or 0))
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
		setProperty('isCameraOnForcedPos', true); setProperty('camFollow.x', px(1950)); setProperty('camFollow.y', py(80)); setProperty('camGame.zoom', 0.75)
		for i, tm in ipairs({0.8, 4.6, 8.2, 12.4, 14.6, 16.6, 20.2, 22.2}) do runTimer('c' .. i, tm) end
		return Function_Stop
	end
	return Function_Continue
end
function onTimerCompleted(tag)
	if pendentes[tag] then   -- a gota chegou na cabeça do zumbi
		local z = pendentes[tag]; pendentes[tag] = nil
		removeLuaSprite(tag, true); cura(z, false)
	elseif tag:sub(1, 8) == 'arcoCura' then cura(zumbis[tonumber(tag:sub(9))], true)
	elseif tag:sub(1, 2) == 'on' and tag:sub(-1) == 'v' then
		local o = tag:sub(1, -2); setProperty(o .. '.alpha', 1)
		doTweenX(o .. 'SX', o .. '.scale', 3.2, 1.6, 'quadOut'); doTweenY(o .. 'SY', o .. '.scale', 3.2, 1.6, 'quadOut'); doTweenAlpha(o .. 'A', o, 0, 1.6, 'quadIn')
	elseif tag == 'falaSome' then doTweenAlpha('flA', 'falaTxt', 0, 0.3, 'quadIn'); doTweenAlpha('fbA', 'falaBox', 0, 0.3, 'quadIn')
	elseif tag == 'c1' then
		legenda('(meio-dia em Aparecida, 39 graus: os sinos da Basilica tocam... e a horda inteira vira pra passarela)', 'FFE9A8')
		playSound('qfc/gota_sinos', 1); onda(); cameraShake('game', 0.004, 0.8)
		acordou = true; correm(2.2)
		doTweenY('cdesce', 'camFollow', py(900), 3.4, 'sineInOut'); doTweenZoom('zdesce', 'camGame', 0.85, 3.4, 'sineInOut')
	elseif tag == 'c2' then foco('toninho', 1.0); legenda('TONINHO: Regra dois! Eles seguem o som mais alto!', 'F2A81D'); playSound('qfc/toninho_regra2', 1); toca('toninho', 'medo')
	elseif tag == 'c3' then foco('dad', 0.95, 160); legenda('DRA. HELENA: Nesse calor, eles nao andam... Eles CORREM.', 'F7B6CF'); playSound('qfc/helena_correm', 1); playAnim('dad', 'singLEFT', true)
		for _, n in ipairs(plat) do toca(n, 'medo') end
	elseif tag == 'c4' then foco('dad', 1.05, 160); legenda('DRA. HELENA: E doenca tem remedio... e o remedio ta aqui.', 'F7B6CF'); playSound('qfc/helena_remedio', 1); playAnim('dad', 'singUP', true)
	elseif tag == 'c5' then   -- uma gota só, e um zumbi lá embaixo vira gente de novo
		foco('dad', 0.85, 300, 120); playAnim('dad', 'gota', true); setProperty('dad.specialAnim', true); playSound('qfc/gota_cura', 0.8)
		pinga(alvoGota()); limpa = 3
	elseif tag == 'c6' then foco('baltazar', 1.0); legenda('SGT. BALTAZAR: Nunca se sabe quando vai precisar de uma nuvem.', 'E8302A'); playSound('qfc/baltazar_nuvem', 1)
		toca('baltazar', 'hey'); playSound('qfc/gota_spray', 0.8); doTweenAlpha('nevoaCut', 'nevoa_sol', 0.45, 1.2, 'quadOut')
	elseif tag == 'c7' then foco('boyfriend', 0.95, -160); legenda('BF: bip bop! (ele acha que a neblina e efeito do show)', '31B0D1'); playSound('qfc/bf_gota_bip', 1)
		playAnim('boyfriend', 'hey', true); playAnim('gf', 'cheer', true); for _, n in ipairs(plat) do toca(n, 'hey') end
		doTweenAlpha('nevoaCut2', 'nevoa_sol', 0, 1.5, 'quadIn')
	elseif tag == 'c8' then
		liberado = true; setProperty('legenda.alpha', 0)
		doTweenZoom('zvolta', 'camGame', 0.8, 0.5, 'quadInOut')
		doTweenY('fa2', 'faixaA', -80, 0.4, 'quadIn'); doTweenY('fb2', 'faixaB', 720, 0.4, 'quadIn'); doTweenAlpha('hudv', 'camHUD', 1, 0.5, 'linear')
		setProperty('isCameraOnForcedPos', false); startCountdown()
	end
end
