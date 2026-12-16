-- 2Hot (cover da Pencil): o game over usa a Pencil em vez do Pico
function onCreatePost()
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'pencil-player-dead')
end
function onGameOver()
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'pencil-player-dead')
	return Function_Continue
end
