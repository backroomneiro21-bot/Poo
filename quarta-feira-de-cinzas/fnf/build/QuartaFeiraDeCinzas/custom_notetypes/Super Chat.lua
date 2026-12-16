-- Super Chat: nota dourada da live do Kaíque. Acertar dá vida extra (e o chat paga um Super Chat).
function onCreate()
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'Super Chat' then
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.r', getColorFromHex('FFC21A'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.g', getColorFromHex('FFFFFF'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.b', getColorFromHex('8A4B00'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.r', getColorFromHex('FFC21A'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.g', getColorFromHex('FFFFFF'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.b', getColorFromHex('8A4B00'))
		end
	end
end
