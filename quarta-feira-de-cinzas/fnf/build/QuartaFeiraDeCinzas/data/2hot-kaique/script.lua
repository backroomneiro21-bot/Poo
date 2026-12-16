-- 2Hot (cover do Kaique): o game over usa o Kaique em vez do Pico
function onCreatePost()
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'kaique-player-dead')
end
function onGameOver()
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'kaique-player-dead')
	return Function_Continue
end
