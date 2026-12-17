-- 2Hot (cover do Coach Valdo): o game over usa o Valdo em vez do Pico
function onCreatePost()
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'valdo-player-dead')
end
function onGameOver()
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'valdo-player-dead')
	return Function_Continue
end
