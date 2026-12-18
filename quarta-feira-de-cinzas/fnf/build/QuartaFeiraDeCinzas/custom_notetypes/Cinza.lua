-- Cinza: nota preta com borda vermelha. NAO aperta! Apertou = perde vida e a tela chia. Deixar passar nao conta erro.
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
