-- 2Hot (cover do Toninho): o game over usa o Toninho em vez do Pico
function onCreatePost()
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'toninho-player-dead')
end
function onGameOver()
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'toninho-player-dead')
	return Function_Continue
end
