-- "Protocolo": o Sgt. Baltazar contra o barulho do BF na Avenida Brasil travada.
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
local FORCAR_CUTSCENE = false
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
		makeLuaSprite('olhos', 'qfc/protocolo_olhos', -1130, -485); setProperty('olhos.alpha', 0); addLuaSprite('olhos', false)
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
