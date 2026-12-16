-- cutscene: BF e GF chegando na Rua da Folia (30 s), antes da contagem
local liberado = false
function onStartCountdown()
	if isStoryMode and not seenCutscene and not liberado then
		liberado = true
		startVideo('rapidinho-cutscene')
		return Function_Stop
	end
	return Function_Continue
end
