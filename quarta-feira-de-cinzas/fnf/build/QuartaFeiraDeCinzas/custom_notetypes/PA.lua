-- PA: a frigideira de ferro da Vo Zefa. Acertou = frigideirada num zumbi e o gelo quebra; errou = mais gelo na tela.
function onCreate()
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'PA' then
			setPropertyFromGroup('unspawnNotes', i, 'texture', 'noteSkins/NOTE_assets-pa')
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.enabled', false)
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.r', getColorFromHex('E8551E'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.g', getColorFromHex('FFE6C8'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.b', getColorFromHex('2A1208'))
			setPropertyFromGroup('unspawnNotes', i, 'missHealth', 0.1)
		end
	end
end
