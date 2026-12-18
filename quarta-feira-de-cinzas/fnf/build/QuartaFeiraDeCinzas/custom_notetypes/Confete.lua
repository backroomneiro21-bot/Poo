-- Confete: nota dourada (o confete do Carnaval que sobrou). Acertou = recupera vida. Deixar passar nao conta erro.
local pegos, total = 0, 0
function onCreate()
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'Confete' then
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.r', getColorFromHex('FFC21A'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.g', getColorFromHex('FFFFFF'))
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.b', getColorFromHex('8A3A00'))
			setPropertyFromGroup('unspawnNotes', i, 'ignoreNote', true)
			if not getPropertyFromGroup('unspawnNotes', i, 'isSustainNote') then total = total + 1 end
		end
	end
	if total > 0 then
		makeLuaText('confetes', 'Confetes: 0/' .. total, 300, 30, 660); setTextSize('confetes', 22); setTextColor('confetes', 'FFC21A'); setTextBorder('confetes', 2, '000000')
		setTextAlignment('confetes', 'left'); setObjectCamera('confetes', 'hud'); addLuaText('confetes')
	end
end
function goodNoteHit(id, dir, tipo, sus)
	if tipo ~= 'Confete' or sus then return end
	pegos = pegos + 1; setTextString('confetes', 'Confetes: ' .. pegos .. '/' .. total)
	setProperty('health', math.min(2, getProperty('health') + 0.12))
end
