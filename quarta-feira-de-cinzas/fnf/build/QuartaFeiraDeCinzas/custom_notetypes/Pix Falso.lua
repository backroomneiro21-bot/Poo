-- Pix Falso: nota dourada com "R$". NAO aperta! Apertou = -R$ 9.999, perde vida e o Coach Valdo ri. Deixar passar nao conta erro.
function onCreate()
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'Pix Falso' then
			setPropertyFromGroup('unspawnNotes', i, 'texture', 'noteSkins/NOTE_assets-pix')
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.enabled', false)
			setPropertyFromGroup('unspawnNotes', i, 'ignoreNote', true)
			setPropertyFromGroup('unspawnNotes', i, 'hitCausesMiss', true)
			setPropertyFromGroup('unspawnNotes', i, 'lowPriority', true)
			setPropertyFromGroup('unspawnNotes', i, 'missHealth', ({0.2, 0.25, 0.3})[(difficulty or 1) + 1] or 0.25)
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.disabled', true)
		end
	end
end
