-- Apito: nota do protocolo do Sgt. Baltazar. Errar tira muita vida (mais no Hard).
function onCreate()
	local perda = ({0.2, 0.3, 0.4})[difficulty + 1] or 0.3
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'Apito' then
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.r', getColorFromHex('E8302A'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.g', getColorFromHex('FFFFFF'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.b', getColorFromHex('6A0A08'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.r', getColorFromHex('E8302A'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.g', getColorFromHex('FFFFFF'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.b', getColorFromHex('6A0A08'))
			setPropertyFromGroup('unspawnNotes', i, 'missHealth', perda)
		end
	end
end
