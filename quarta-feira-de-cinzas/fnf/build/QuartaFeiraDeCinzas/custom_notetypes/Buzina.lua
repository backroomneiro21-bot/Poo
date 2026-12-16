-- Buzina: a buzina do bitrem "Saudade". Errou = sobe um zumbi no caminhão (drena vida até a próxima buzina acertada).
function onCreate()
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'Buzina' then
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.r', getColorFromHex('FF9A1F'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.g', getColorFromHex('FFF4D8'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.b', getColorFromHex('7A3A08'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.r', getColorFromHex('FF9A1F'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.g', getColorFromHex('FFF4D8'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.b', getColorFromHex('7A3A08'))
			setPropertyFromGroup('unspawnNotes', i, 'missHealth', 0.12)
		end
	end
end
