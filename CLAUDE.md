# Instruções para o Claude

## Fotos do progresso e do resultado (obrigatório)

Em **qualquer trabalho** feito neste projeto, mande fotos (capturas de tela) para o usuário:

1. **Durante o trabalho** — sempre que uma etapa importante ficar pronta, tire uma captura de tela do progresso e envie (com `SendUserFile`), com uma legenda curta do que mudou.
2. **No final** — tire e envie uma captura de tela do resultado final.

Como fazer:
- Use o Chromium/Playwright já instalado para tirar as capturas (páginas web, apps, jogos, gráficos etc.).
- Para coisas sem interface visual (scripts, código de terminal), tire captura da saída/execução renderizada.
- Salve as imagens no diretório do projeto ou no scratchpad e envie com `SendUserFile` (`display: "render"`).
- Não termine uma tarefa sem ter enviado pelo menos a foto do resultado final.

## Arquivos do resultado final (obrigatório)

Quando terminar qualquer trabalho, envie para o usuário aqui no chat (com `SendUserFile`) **todos os arquivos do resultado final**, de qualquer tipo: vídeo (MP4), imagem, áudio, PDF, HTML, documento, planilha, código, ZIP etc.

- Não basta dizer onde o arquivo está: o arquivo tem que ser enviado.
- Se o resultado tiver muitos arquivos, envie os principais e também um ZIP com tudo.
- Se o trabalho for algo animado ou interativo (jogo, app, animação), grave também um vídeo MP4 mostrando funcionando e envie.

## Histórias e trabalhos criativos: character sheets e desenvolvimento (obrigatório)

Quando o trabalho for uma história (ou jogo, quadrinho, animação etc. com personagens), envie durante o trabalho o desenvolvimento, não só o texto final:

- **Character sheet de cada personagem**, como imagem (desenhada em HTML/SVG e capturada com o Playwright), mostrando:
  - como o personagem está visualmente (aparência, roupas, cores, expressões/poses);
  - nome, idade, papel na história, personalidade, história de fundo, habilidades, relações com outros personagens.
- **Atualizações do personagem**: quando um personagem mudar ou for desenvolvido, envie a character sheet atualizada mostrando como ele está agora.
- **Desenvolvimento da história**: envie também o que está sendo feito, como resumo/enredo, mapa de capítulos, cenários/lugares e linha do tempo, conforme for avançando.
- No final, envie a história completa e todas as character sheets finais (seguindo a regra dos arquivos do resultado final).

## Chromatic scales (FNF)

Sempre que for fazer chromatic scale ou cover com voz de personagem, siga o método de `quarta-feira-de-cinzas/fnf/PROMPT_CHROMATIC.md` (código em `quarta-feira-de-cinzas/fnf/tools/chromatic.py`, classe `Fala`):

- **Padrão = modo fala**: cada nota é uma palavra inteira do personagem, só o tom vai pra nota; cortar a entrada lenta (18 ms antes da parte forte) e adiantar o sample no cover pra parte forte cair na batida.
- **Quando o usuário pedir chromatic com "a, e, i, o, u" (só vogais, sem palavras), faça o modo vogais** descrito no prompt: vogal recortada de um trecho contínuo de voz (sem colar pedaços), mesma análise anti-chiado/anti-picote, miolo esticado devagar, uma pasta por vogal. Se pedir os dois, faça os dois.
- Cover: notas exatas do MIDI quando existir; conferir afinação (≤10 cents) e tempo (parte forte ~0 ms da nota).
- Cover com vários cantores (uma faixa do MIDI por personagem) e risada/som especial no ritmo: passos 6 e 7 do prompt (alinhar o MIDI com o chart, seta do chart escolhe a palavra, medir a batida do `Inst`, reaproveitar a risada já gravada).
- Voz de personagem de desenho tirada de episódios (muita gente falando e música por baixo): passo 1c do prompt (`tools/voz_de_episodio/`: cor do personagem na tela, impressão de voz, demucs, palavra conferida no quadro do vídeo). Se o YouTube pedir login, não burle: use um acervo público (archive.org) ou peça o arquivo.
