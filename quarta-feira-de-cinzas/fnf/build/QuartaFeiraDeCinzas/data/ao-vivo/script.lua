-- "Ao Vivo": a live do Kaíque. O chat sobe do lado da tela, o spam de emoji tapa as setas e o Super Chat dá vida.
local MSGS = {
	{'kaiqfan', 'FFD23F', 'SALVE KAIQUE!!'},
	{'mlk_do_rj', '7DDF64', 'primeiro!!!'},
	{'bruninha', 'FF4F9A', 'quem é esse de bone?'},
	{'zezinho77', '3EC6FF', 'mano o cara so fala bip'},
	{'gamerbr', 'FF8A3A', 'KKKKKKKKKKK'},
	{'tia_neide', 'C59BFF', 'kaique cade sua mae'},
	{'dutra_fm', 'FFD23F', 'BIP BOP BIP BOP'},
	{'nit_crew', '7DDF64', 'isso e muito niteroi'},
	{'lulu.zap', 'FF4F9A', 'a namorada dele e forte'},
	{'mano_zumbi', '3EC6FF', 'tem zumbi atras?? kkk'},
	{'pedrinho', 'FF8A3A', 'canta mais bf'},
	{'cinzas_tv', 'C59BFF', 'ele ta sempre sorrindo'},
	{'vasco_1898', 'FFD23F', 'manda salve pro vasco'},
	{'ana.b', '7DDF64', 'o bf nao liga pra nada'},
	{'gui_games', 'FF4F9A', 'GG EZ'},
	{'rafa.rj', '3EC6FF', 'a cura ta no isopor?'},
	{'bebel', 'FF8A3A', 'KAIQUE PERDEU KKKK'},
	{'tio_beto', 'C59BFF', 'abaixa o som menino'},
	{'xX_pro_Xx', 'FFD23F', 'que batida e essa'},
	{'mari_px', '7DDF64', 'cambio, to assistindo'},
	{'dudu', 'FF4F9A', 'BIIIIIP'},
	{'nego_ney', '3EC6FF', 'um milhao hoje!!'},
	{'lia.s', 'FF8A3A', 'chat ta lotado'},
	{'kauazin', 'C59BFF', 'bf voce e meu idolo'}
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
local FORCAR_CUTSCENE = true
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
		setProperty('inCutscene', true)
		for _, t in ipairs({'camHUD'}) do setProperty(t .. '.alpha', 0) end
		makeLuaText('legenda', '', 1200, 40, 648); setTextSize('legenda', 24); setTextBorder('legenda', 3, '000000'); setObjectCamera('legenda', 'other'); addLuaText('legenda')
		makeLuaSprite('faixaA', '', 0, -80); makeGraphic('faixaA', 1280, 80, '000000'); setObjectCamera('faixaA', 'other'); addLuaSprite('faixaA', true)
		makeLuaSprite('faixaB', '', 0, 720); makeGraphic('faixaB', 1280, 80, '000000'); setObjectCamera('faixaB', 'other'); addLuaSprite('faixaB', true)
		doTweenY('fa', 'faixaA', 0, 0.5, 'quadOut'); doTweenY('fb', 'faixaB', 640, 0.5, 'quadOut')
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
		liberado = true; setProperty('inCutscene', false); setProperty('legenda.alpha', 0); doTweenZoom('zvolta', 'camGame', 0.8, 0.5, 'quadInOut')
		doTweenY('fa2', 'faixaA', -80, 0.4, 'quadIn'); doTweenY('fb2', 'faixaB', 720, 0.4, 'quadIn'); doTweenAlpha('hudv', 'camHUD', 1, 0.5, 'linear')
		setProperty('isCameraOnForcedPos', false); startCountdown()
	else _ot(tag, a, b) end
end
