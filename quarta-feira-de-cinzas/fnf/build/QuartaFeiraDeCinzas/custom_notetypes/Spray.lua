-- Spray: nota verde do Coach Valdo. Quando ele acerta, borrifa o ZUMBI ZERO e uma nuvem verde com purpurina cobre setas do BF.
function onCreate()
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'Spray' then
			setPropertyFromGroup('unspawnNotes', i, 'texture', 'noteSkins/NOTE_assets-spray')
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.enabled', false)
			setPropertyFromGroup('unspawnNotes', i, 'noAnimation', true)
		end
	end
end
