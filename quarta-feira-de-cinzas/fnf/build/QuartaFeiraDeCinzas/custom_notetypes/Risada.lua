-- Risada: as 4 colcheias do "HA! HA! HA! HA!" do Coach Valdo.exe, no lugar da risada do Eggman (Triple Trouble).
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
