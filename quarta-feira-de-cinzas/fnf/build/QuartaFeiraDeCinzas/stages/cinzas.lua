-- Cinzas (Triple Trouble, a música secreta): o pesadelo de Quarta-Feira de Cinzas do BF.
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
	img('ttVaranda', 'qfc/tt_varanda', -1130, -485)
	img('ttFrig', 'qfc/tt_frigorifico', -1130, -485)
	img('ttShop', 'qfc/tt_shopping', -1130, -485)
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
	poeNaTela('dad', 490, 700, 1000, 1000, 500, 950)
	poeNaTela('boyfriend', 1010, 790, 820, 760, 410, 760)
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
