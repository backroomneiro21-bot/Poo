-- Gota: a gota da cura da Dra. Helena. Acertou = um zumbi la embaixo vira folião de novo e a nevoa abre; errou = a nevoa engrossa.
function onCreate()
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'Gota' then
			setPropertyFromGroup('unspawnNotes', i, 'texture', 'noteSkins/NOTE_assets-gota')
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.enabled', false)
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.r', getColorFromHex('2E9BFF'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.g', getColorFromHex('E6F8FF'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.b', getColorFromHex('0A2A5A'))
			if not getPropertyFromGroup('unspawnNotes', i, 'isSustainNote') then
				setPropertyFromGroup('unspawnNotes', i, 'hitHealth', 0.08)
				setPropertyFromGroup('unspawnNotes', i, 'missHealth', 0.12)
			end
		end
	end
end
