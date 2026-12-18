# Prompt: como fazer uma chromatic scale do jeito certo (modo "fala")

> Copie tudo abaixo e cole para a outra IA. Troque `<PERSONAGEM>` pelo nome do personagem.

---

Você vai fazer uma **chromatic scale de FNF** (Friday Night Funkin') para o personagem **<PERSONAGEM>** e, se eu pedir, um **cover** de uma música com ela. Siga exatamente este método. Ele já foi testado e aprovado. Os outros jeitos ficaram ruins.

## O que é a chromatic que eu quero

- **Não** é uma vogal parada ("aaaa") esticada. Isso fica robótico e bugado.
- Cada nota é uma **palavra inteira falada pelo personagem**, com as consoantes, o ritmo e o timbre da fala. Só o **tom** muda para a nota certa.
- Tem que soar "como se ele estivesse falando, mas afinado na nota".
- Tem que ser **estável e afinada**: erro médio de no máximo uns 10 cents.
- Não pode ter chiado, picote, clique ou eco estranho.
- **A parte forte da palavra tem que cair em cima da batida.** Ela não pode chegar atrasada.

## Ferramentas

- Python com `pyworld` (vocoder WORLD), `numpy`, `scipy`, `soundfile`, `mido` (para MIDI) e `ffmpeg`.
- Taxa de amostragem 44100 Hz e quadro do WORLD de **5 ms** (`frame_period=5.0`).

## Passo 1: pegar as falas

1. Use áudio do personagem **sem música por trás**: só voz, de preferência da fase atual da série, se eu pedir uma época específica.
2. Separe **5 a 10 palavras curtas e limpas**, de 0,2 a 0,8 s cada. Cada uma precisa ter uma vogal clara, sem outro personagem falando junto e sem efeito sonoro.
3. Varie as palavras para ter vogais diferentes (a, e, i, o, u) e entradas diferentes (consoante forte, vogal direto).
4. Salve cada palavra como `<personagem>_falaNN.wav` e anote de onde veio cada uma (tempo no vídeo).
   - **Recorte com `tools/recorta_palavras.py <nome> <palavras.json>`** (tempos do whisper como ponto de partida): cada ponta do corte vai pra **emenda mais silenciosa** perto do tempo do whisper; o fim vai até 40 ms depois do último trecho forte (−30 dB do pico), sem cauda de respiração.
   - **Confira de ouvido com o whisper:** ele escuta a palavra recortada **sozinha** e tem que ouvir a mesma palavra (no máximo 1 letra a mais ou a menos). "gelo virou" (pegou a vizinha), "Curat-" (pegou o "t" do "tá") e "" (comeu o "á" de "água") = corte errado. Se a emenda automática errar, ache o corte exato no espectrograma e marque `"exato"` no JSON.
   - **Não use fala sussurrada ou rouca**: falas geradas com `[whispers]`/`[softly]`/`[sinister]` no ElevenLabs saem quase sem tom (o "Achei o meu produto" do Valdo deu 4% de voz no harvest) e o "morreu" rouco (creaky) da Helena também não serve.
5. Se o YouTube bloquear o download ("Sign in to confirm you're not a bot"), **não tente burlar**, nem por site que baixa do YouTube. Procure o mesmo episódio num acervo público (o BFB inteiro está no archive.org, item `the-BFB-series`) ou peça para eu mandar o arquivo por outro link, como o MEGA.

## Passo 1b: chromatic de uma pessoa de verdade (a voz do usuário ou de um amigo)

Faça só com a voz de quem pediu, ou de alguém que deu o OK. Peça uma gravação feita assim:

- Gravador normal do celular (o áudio do WhatsApp também serve), num lugar silencioso, a uns dois palmos da boca, sem filtro nem efeito, sem gritar e sem sussurrar.
- **Palavras (modo fala):** 10 a 15 palavras curtas, cada uma 2 ou 3 vezes, com 1 s de silêncio entre elas, num tom reto e firme (não pode ser tom de pergunta).
  - As melhores começam com b, m, v, n ou d e terminam em vogal aberta (ex.: Bora, Vai, Mano, Olha, Agora, Não, Sim, Ei, Beleza, Demais).
  - Evite começar com s, x ou ch: o chiado atrapalha.
- **Vogais (modo vogais):** a, e, i, o, u seguradas por uns 2 s cada, no tom normal da pessoa.

Como separar a gravação:

1. Converta para mono 44,1 kHz e ache os trechos com voz pelo volume (janelas de 5 ms, emendando silêncios menores que 80 ms).
2. Descubra a palavra de cada trecho com o `faster-whisper` (modelo `medium`, `language='pt'`, decodificando o áudio pelo ffmpeg), **um trecho por vez**. Com o arquivo inteiro, os tempos saem errados.
3. Se a palavra veio repetida, fique com a mais limpa. **Descarte a que estourou** (amostras em ±1,0).
4. **Vogal segurada o Whisper não reconhece.** Descubra qual é pelo timbre: formantes F1/F2 (LPC) e espectrograma.
   - Valores aproximados: a ≈ 700/1250 Hz, e ≈ 500/1900, i ≈ 300/2300 (o F2 alto aparece fraco), o ≈ 450/950, u ≈ 300/800.
   - Se a pessoa emendou as vogais sem parar, corte dentro de cada uma, longe da passagem de uma para outra, com fade de 10 ms.
   - Se gravou a mesma vogal duas vezes, fique com a de tom mais firme.
5. Salve as palavras em `chromatic/fontes/<nome>_falaNN.wav` e as vogais em `chromatic/fontes/vogais/<nome>_<vogal>.wav`, e anote de onde veio cada uma em `<nome>_origem.json`.
6. **Extensão:** centralize a escala no tom natural da pessoa. Voz grave (a mediana do tom fica entre C3 e G3): **C2–C5** (MIDI 36–72). Voz aguda: C3–C6.
   - Avise que as pontas (os 3 semitons de baixo e o que passa de ~1 oitava acima do tom natural) soam menos naturais.

## Passo 1c: personagem de desenho com música por trás (ex.: Four, do BFB 21 em diante)

Quando só existem os episódios (muitos personagens falando e música quase sempre por baixo), use `tools/voz_de_episodio/` (passos numerados no começo de cada arquivo; rode com `python3 -I`, porque lê arquivo baixado):

1. `baixa.py`: baixa os episódios pedidos ("do 21 em diante" = BFB 21–30) e tira o áudio.
2. `tela.py`: onde o personagem aparece grande na tela, pela cor dele (o azul do Four é RGB 49,123,205; 2 quadros por segundo).
   - Fundo da mesma cor dá alarme falso (BFB 28 e 29 tinham céu/parede azul). Quem decide é a voz (próximo passo).
3. `trechos.py`: transcreve (whisper `small`, `language='en'`, tempo por palavra) só os trechos com o personagem na tela.
4. `identifica.py`: impressão de voz (resemblyzer) de cada frase.
   - 1ª referência: falas conferidas no vídeo de um episódio antigo (BFB 2).
   - 2ª passada: a referência vira a média das frases dos próprios episódios pedidos, com ele na tela e voz parecida. A voz muda um pouco entre temporadas.
   - Corte: parecença ≥ 0,89. Em 0,89 ainda passou 1 fala de outro personagem ("Flower"). Para a escolha final, use ≥ 0,90 (`SIM_MIN`, padrão 0,90 no `busca_corte.py`) **e confira cada palavra escolhida no quadro do vídeo** (quem está na tela, de boca mexendo).
5. `separa.py`: tira a música de cada frase com o **demucs** (`htdemucs`, faixa `vocals`). A música que sobra fica, na mediana, 15 dB abaixo da voz.
6. `candidatas.py` → escolha as palavras → `recorta_palavras.py` com `LINGUA=en`.
   - Palavra homófona: escreva `"two|too"` no JSON (o whisper escolhe a grafia sozinho).
   - Palavra curta colada na vizinha em fala rápida ("you go"): a emenda mais silenciosa encolhe o corte. O script volta pros tempos do whisper quando o corte fica menor que 60% do original.
   - Se o whisper reprovar: `busca_corte.py` testa até 3 ocorrências da palavra, andando começo e fim de 30 em 30 ms, **com o mesmo acabamento do `recorta_palavras.py`** (sem isso, o "you" aparado virava "Yeah"). Use os tempos achados como `"exato"`.
   - **Palavra com silêncio no meio ou demorada reprova sozinha.** O `recorta_palavras.py` mede a palavra do jeito que ela sai da `Fala` (já sem a entrada lenta). Reprova se tiver buraco de mais de 40 ms no meio (`BURACO_MAX`) ou se demorar mais de 60 ms pra chegar na parte forte (`CHEGA_MAX`). No Four saíram "yellow" (90 ms entre YEL e LOW), "okay" (45 ms no k), "Lollipop" (80 ms no p) e "immunity" (155 ms até o MU). No 2Hot as notas têm 0,06–0,08 s, então essas palavras viravam gaguejo ou só um zumbido.
   - Ouça o que vem **antes** da palavra: o "be" antigo tinha o fim do "ever" e 70 ms de silêncio antes do "be". Recorte de novo (o whisper tem que ouvir a palavra começando, ex.: "BEE-").
   - Prefira palavra de uma sílaba, que já começa forte: "now", "go", "one", "time", "me", "you", "up", "no", "win", "back", "guys", "well", "jail".
7. Vogais: `tools/four_vogais_candidatos.json` + `escolhe_vogais.py` (mesmo filtro: ≥ 0,90 e personagem na tela).
8. `ficha_voz.py`: ficha com episódio e minuto de cada palavra e vogal, quem falou e quanto de música o demucs tirou de baixo da fala. **Sem quadro do desenho**: o episódio, os quadros e a voz separada ficam só locais (`fontes/four_bfb/`, `chromatic/four*/` no `.gitignore`).
9. `perfil_voz.py`: **como é a voz do personagem, antes de escolher a oitava do cover.** Mede a altura da fala (5%, 25%, mediana, 75%, 95%, 99%), quanto o tom anda numa frase e o timbre (F1/F2 comparado com homem, mulher e criança). Também desenha onde caem as notas do cover.
   - `python3 -I tools/voz_de_episodio/perfil_voz.py <pasta>/sep four 'Four' four_antes:'antes' four:'agora'` → `conceito/pranchas/four_perfil_voz.png`.
   - Four: fala A3–D#4 na metade do tempo, mediana C4, abaixo de D#3 quase nunca, grito até C#5. Numa frase o tom anda 17 semitons (voz de desenho, muito expressiva). Timbre entre mulher e criança (F1 ~700 Hz, F2 ~2000 Hz).
   - Regra: **nenhuma nota do cover abaixo dos 5% da fala dele.** Use `PISO` perto dos 25% (Four: `PISO=55`, então tudo abaixo de G3 sobe uma oitava). As notas agudas podem ir até os gritos (99%).

## Passo 2: preparar cada palavra (análise)

Faça isto para cada palavra:

1. **Cortar a entrada lenta (obrigatório, senão a voz fica atrasada):**
   - Meça o volume (RMS) em janelas de 2 ms.
   - `on` é o primeiro ponto com volume acima de 5% do máximo.
   - `forte` é o primeiro ponto acima de 50% do máximo.
   - Corte o começo em `max(on, forte − 18 ms)`, ou seja, deixe só **18 ms antes da parte forte**.
   - Faça um fade-in de 3 ms.
   - Guarde `lead = (forte − corte) / SR`, o tempo entre o começo do arquivo e a parte forte.
2. **Tom (f0):**
   - Rode o `harvest` duas vezes. A primeira, larga (70–1000 Hz), serve para achar a mediana.
   - A segunda vai de mediana/2 até mediana×2.
   - Depois, rode o `stonemask`.
3. **Tapar buracos falsos:**
   - Um trecho "sem voz" de até 60 ms no meio da palavra, com volume acima de 12% do máximo, é erro de leitura.
   - Preencha o tom ali com interpolação geométrica entre os vizinhos. Sem isso a voz sai picotada.
4. **Envelope e ruído:**
   - Use `sp = cheaptrick(...)` e `ap = d4c(..., threshold=0.0)`.
   - Nos quadros com voz, limite a aperiodicidade: no máximo 0,12 abaixo de 3,5 kHz, 0,45 até 7 kHz e 0,9 acima. Sem isso a voz vira chiado.
5. **Contorno limpo:**
   - Converta o f0 para MIDI e aplique um filtro de mediana de 5 quadros.
   - Valores a mais de 5 semitons da mediana viram a mediana (tira os saltos de oitava).
6. **Tom de referência:** é a mediana do **miolo** da parte com voz (de 20% a 80%). É esse trecho que vai cair em cima da nota.

## Passo 3: cantar uma nota (síntese)

- `f0_novo = freq(nota) × 2^(k × desvio / 12)`, onde `desvio` é o contorno natural menos a referência, limitado a ±2,5 semitons.
  - Use `k = 0,12` na escala e `k = 0,06` no cover. Assim sobra um pouquinho da entonação da fala e não fica robótico.
  - **Pessoa que fala com o tom caindo muito no fim da palavra** ("Bora↘"): use `k = 0,06` também na escala (`K=0.06 python3 tools/escala_personagem.py ...`). Com 0,12, o erro passou de 10 cents (12,6); com 0,06, ficou em 6,9.
- Quadros **sem voz continuam sem voz** (f0 = 0). As consoantes e a respiração ficam como foram ditas.
- Sintetize com o `sp` e o `ap` **originais** de cada quadro (`pyworld.synthesize`).
- Se a nota for **mais longa** que a palavra, estique **só o miolo da vogal mais forte e parada** (quadros com voz, até 8 dB do pico, timbre que muda pouco; o meio — 25% a 75% — desse trecho), andando devagar pelos quadros **com interpolação entre um quadro e o próximo** (nada de repetir quadro, que dá "degrau" e zumbido). Se for mais curta, corte o final.
  - **Não** use "40–75% entre o primeiro e o último quadro com voz": em "doen-te" isso cai no silêncio do "t", em "á-gua" no "gu", em "tem-po" no "m", e a nota longa fica com buraco (engasgo de 24 dB). Com o miolo da vogal: 1,0 dB.
  - **Nota longa: a vogal segurada fica exatamente no tom** (`centra`, padrão): o sobe-e-desce que sobra gira em volta dela. Sem isso, o "Ele" da Zefa saía −12 cents e o "Não" da Helena +17 cents na parte segurada.
- **k adaptativo:** se a palavra cai/sobe muito no fim (o "NÃO!" despenca 3 semitons), o `k` diminui sozinho pra que o contorno que sobra não passe de 8 cents.
- **Afinação em malha fechada (padrão, `afina=True`):** sintetize, meça o tom que saiu (harvest + stonemask), corrija o f0 pedido quadro a quadro e sintetize de novo (2 passadas). Quando o formante anda rápido (n→ã→o), a fase de cada harmônico muda de um pulso pro outro e o WORLD entrega os harmônicos ~15–20 cents abaixo do pedido — **não é erro de medida** (o espaçamento dos harmônicos no espectro confirma; com o envelope congelado o erro some). Com a malha fechada o "Não" foi de −18 para −2 cents. Custa ~0,1 s por nota.
- Na vogal esticada, alise o timbre no tempo (envelope: média de 5 quadros; aperiodicidade: 7 quadros). Isso tira o chiado que treme.
- Nota longa (> 0,45 s): vibrato leve de ±10 cents a 5,2 Hz, que só entra depois de 0,35 s.
- Formantes: no **modo fala**, acompanham 10% do quanto o tom se afastou da fala (no máximo ±1,2 semitom). No **modo vogais, 0%** (veja abaixo).
- Faça um fade-out de 30 ms no fim e um fade-in de 3 ms no começo.
- Ao gerar a escala, normalize cada nota em 0,8.

## Passo 4: gerar a escala

- Gere **todas as notas de C3 a C6** (MIDI 48 a 84) para cada palavra.
- Nome dos arquivos: `<personagem>_falaNN_<Nota>.wav` (com `s` no lugar de `#`), uma pasta por palavra.
- Faça também:
  - um WAV da escala de cada palavra, com 0,15 s de silêncio entre as notas;
  - um MP3 da escala completa;
  - um ZIP com todos os WAVs.
- **Verifique:**
  - Meça o tom do miolo de cada nota: mediana ≤ 10 cents e p90 ≤ 40 cents.
  - Acima de ~880 Hz o `harvest` erra. Confira essas notas pelo pico do espectro.
  - Use **dois detectores** (`harvest` e `dio`+`stonemask`, com piso = nota/2,5). Cada um às vezes erra a oitava numa nota aguda; quando discordam, vale o que não deu salto absurdo. Se só um detector disser que a nota está fora, ela não está.
  - Na voz pronta do cover, meça com `harvest`: o `dio` perde nota curtinha isolada e diz que não tem voz.
  - Se o `harvest` disser que uma nota aguda tem buraco sem voz, confira no `dio`: no Trevor, F5 e B5 do "u" deram 70% no `harvest` e 98% no `dio` (afinadas a 0,5 cent). Era erro do detector.
  - Conferência pronta: `python3 tools/fig_chromatic_pessoa.py <nome> <de> <até>` (afinação dos dois modos, teste das vogais, tom ao longo da nota e espectrograma).
  - Confira que não tem clique: nenhum salto grande entre amostras.

## Modo vogais (quando eu pedir chromatic com "a, e, i, o, u")

Se eu pedir a chromatic **só com as vogais a, e, i, o, u, sem palavras**, faça isso: uma pasta por vogal, cada nota sendo o personagem cantando só aquela vogal. Use a **mesma análise dos passos 2 e 3**, com estas mudanças:

1. **De onde tirar cada vogal:**
   - Se a pessoa gravou as vogais seguradas (Passo 1b), use essa gravação: é a melhor fonte.
   - Se não, ache nas falas limpas do personagem palavras em que a vogal (a, e, i, o, u) aparece **longa e clara**, como em "nããão", "siiim", "ooi", "tuuudo".
   - Recorte **só a vogal**, de dentro de **um único trecho contínuo** de voz. **Nunca cole pedaços com buraco no meio.**
   - Pegue **várias** versões de cada vogal (3 a 12) e deixe o **`tools/escolhe_vogais.py <nome> <candidatos.json> <de> <até>`** escolher (`ESC=0.85` pra voz masculina). Ele acha o núcleo estável de cada candidato e reprova:
     - engasgo > 4,5 dB nas notas de teste, voz < 96,5%, núcleo < 0,09 s;
     - **soluço de glote dentro da própria vogal** (volume que cai > 6 dB e volta, em janelas de 10 ms): o "É" de "promoção" da Zefa caía 12,8 dB no meio;
     - **vogal que soa como outra** pelos formantes F1/F2 (Praat, mediana de 5 tetos), depois de ajustar uma escala pro trato vocal do personagem: "GOSta" recortado soava "a", "tomA" e "viu" soavam "o";
     - e desempata por: vogal oral (anasalada soa "im"/"um"), tom firme, vogal mais longa e **mesma força de voz** (vogal gritada, bem acima do tom típico, destoa das faladas).
     - Margem de formante: o "e" e o "o" têm duas versões no protótipo (fechado ê/ô e aberto é/ó). Na combinação final, conte **só a versão que a vogal escolhida é**: senão o "u" de verdade nunca passa (o "ô" fechado fica colado nele) e um "o" que na verdade é [u] ("isOpor" do Valdo) passa como "o". Sozinho, cada candidato precisa de margem > −0,8 bark.
     - Voz nas notas de teste = o maior entre `dio` e Praat (no "i" agudo o `dio` perde a voz: deu 60% numa nota limpa).
   - **A lista do `escolhe_vogais` é um ponto de partida; quem decide é a conferência.** Se os 2 primeiros forem parecidos, gere a escala com os dois e fique com o que tem **mais notas reconhecidas**. Na Zefa, "faRInha" afinava 1,6 cents melhor que "soZInho", mas 3 notas do "i" soavam "e": ficou "soZInho" (180/185 reconhecidas).
   - Se o personagem não tem fala boa com alguma vogal (todas sussurradas, roucas ou sem o "u"), gere falas novas com a **mesma voz da série** (com a minha permissão, poucas e curtas, ~250 caracteres) cheias de vogal longa e clara: "TUDO!", "Uhuuul", "Ooolha", "meu querido", "segUro". No Valdo, a fala "Achei o meu produto" era sussurrada (4% com voz) e a outra não tinha "u" nem "e".
   - Formante de voz aguda é instável num teto só (o mesmo trecho vira "u" ou "o" conforme o teto): use a mediana de vários tetos. **Reconhecedor de fonemas (wav2vec2) não serve** pra vogal isolada cantada: erra até casos claros e quase nunca responde "e" ou "o".
   - Teste as versões gerando a escala com cada uma (ex.: uma nota a cada 2 semitons) e fique com a que: (1) mais se afasta do timbre das outras 4 vogais (cepstro), (2) não dá engasgo nas pontas e (3) é 100% com voz. No Trevor, o "u" do fim de "yOU" (tom grave, voz caindo) dava engasgo de 10,9 dB nas notas agudas; o de "put yOU off" deu 2,6 dB e ficou o "u" mais distinto do "o".
   - Personagem que grita muito (como o Trevor): evite o grito rouco/rasgado (o `harvest` marca metade como sem voz). Prefira o grito de harmônicos limpos e retos no espectrograma.
2. **Corte:**
   - Tire a consoante de antes e a de depois.
   - Deixe 10–20 ms de entrada suave (fade-in de 3–5 ms) e faça o corte num ponto de volume baixo.
   - Guarde o `lead` igual no passo 2, pra vogal também cair na batida.
3. **Análise:** faça a mesma do passo 2 (`harvest` em 2 passadas + `stonemask`, buracos falsos tapados, `d4c` com `threshold=0.0`, teto de aperiodicidade, contorno limpo).
   - A vogal tem que ficar **100% com voz**, sem nenhum quadro sem voz no meio.
4. **Síntese:**
   - Na nota longa, estique o miolo estável (40–75%) repetindo os quadros devagar, igual no passo 3. **Não** faça loop com corte seco.
   - Mantenha um pouco do sobe-e-desce natural (`k` de 0,08 a 0,12), pra não soar robótico.
   - Pode pôr um vibrato bem leve só depois de ~0,4 s (±15 cents, uns 5,5 Hz), se ficar parado demais.
5. **Arquivos:**
   - Nomes: `<personagem>_a_<Nota>.wav`, `<personagem>_e_<Nota>.wav`, e assim por diante, numa pasta por vogal.
   - Faça uma escala por vogal (C3–C6, ou C2–C5 para voz grave), mais o MP3 completo e o ZIP. Comando: `python3 tools/escala_vogais.py <nome> <de> <até>` (notas de 0,7 s).
6. **Verificação:**
   - Tom: mediana ≤ 10 cents.
   - Sem chiado: o espectrograma tem que mostrar harmônicos limpos.
   - Sem clique e sem "engasgo" (queda de volume no meio).
   - Ouça cada vogal: tem que dar pra reconhecer qual é (a, e, i, o ou u) em todas as notas.
   - Teste automático: compare o timbre de cada nota (cepstro do envelope do WORLD até 5 kHz, coeficientes 1–15) com o das 5 vogais gravadas. **Todas as notas têm que ficar mais parecidas com a vogal certa.** Exceção física: o "u" bem agudo (fundamental acima de ~550 Hz, maior que o F1 do "u") tem harmônicos de menos pra mostrar a cor da vogal — cantor de verdade também perde; algumas notas do "u" de D5 pra cima podem não bater.
   - Use 3 detectores de tom (harvest, dio e Praat): no "i" agudo o 4º harmônico cai em cima do F2 (~2,7 kHz), fica mais forte que a fundamental e o harvest se perde (dá 0% de voz numa nota limpa).
   - Conferência: `python3 tools/fig_chromatic_pessoa.py <nome> <de> <até>` (vale pros dois modos; só palavras = teste da nota longa de 0,9 s de cada palavra).
   - "Engasgo" é o volume cair e **voltar** no meio da nota. A nota ir terminando mais fraca no fim não conta.
7. **Lições já testadas (código: `tools/escala_vogais.py`):**
   - **Não** deixe o timbre acompanhar o tom no modo vogais (`formante=0`). Com 10%, o "o" agudo virava "a" e o "a" grave virava "o".
   - Se a vogal gravada vai ficando fraca no fim, suba o volume devagar no miolo (no máximo +6 dB), para a nota segurada não sumir.
   - Confira se a vogal é reconhecível comparando o timbre de cada nota com as 5 vogais gravadas: todas as notas têm que bater com a vogal certa.
   - No modo fala, se a pessoa fala com o tom caindo muito no fim da palavra, use `k=0,06` (`K=0.06` no `escala_personagem.py`).
8. No cover, o modo vogais funciona igual ao passo 5 (`MODO=vogais` no `cover_2hot.py`), mas com a vogal **reta** (`k=0`): a nota curta usa só o começo da vogal, que costuma subir ou descer sozinho e desafina uns 12 cents. A vogal escolhida pode seguir o atonal, ou uma ordem que soe bem: por exemplo, "a" e "o" nas notas longas e "e" e "i" nas notas rápidas.

> Se eu **não** falar de vogais, use o modo fala (palavras inteiras). Se eu pedir as duas coisas, faça os dois modos.

## Chromatic com slide (quando eu pedir "efeito slide" nas notas longas)

O slide (também chamado portamento ou glide) é o tom deslizando de uma altura para outra dentro da nota, como as "slide notes" do FL Studio e os bends dos cantores. É um tempero: no cover, use só em alguns momentos (refrões e fins de frase), nunca em todas as notas.

- Gere cada nota longa (1 s) em 5 versões, nos dois modos (`python3 tools/escala_slides.py <nome> <de> <até>`, `FALAS=01,02,...` escolhe as palavras com vogal longa):
  - `sobe`: entra 3 semitons abaixo e desliza até a nota em ~0,22 s (scoop);
  - `cai`: segura a nota e cai 7 semitons nos últimos 0,3 s (fall);
  - `onda`: sobe 2 semitons e volta no meio da nota (bend);
  - `slide_cima` / `slide_baixo`: começa na nota e desliza 1 tom para cima/baixo no meio, e fica lá (slide note).
- As curvas são suaves (smoothstep). A parte segurada fica afinada, com vibrato leve depois de 0,35 s. No modo vogais, use `formante=0` e o volume nivelado.
- Passe a curva para `Fala.canta(..., bend=função(t, L))`, que devolve os cents ao longo da parte com voz.
- Confira com `python3 tools/fig_slides.py <nome>`: o tom medido tem que seguir a curva pedida (mediana ≤ 10 cents de distância).
- Entregue um MP3 de demonstração por modo (C3, E3, G3 e C4 em cada slide) e um ZIP por modo, com os nomes `<nome>_<palavra|vogal>_<Nota>_<slide>.wav`.

## Passo 5: cover (quando eu pedir)

1. **Use as notas EXATAS da música.** Se eu mandar os MIDIs (ex.: `Pico.mid` com as notas e `Pico_atonals.mid` com as falas sem tom), use **eles**, e não uma estimativa tirada do áudio, que erra.
   - O MIDI de atonals diz **qual sample** tocar, não o tom.
   - Sem MIDI de atonals (comum em MIDI feito por fã), quem escolhe a palavra é a **seta do chart** naquela nota: veja o passo 6.
   - MIDI feito por fã pode estar deslocado do chart (alguns tempos a mais ou a menos no começo): **alinhe antes de tudo** (passo 6).
2. Mude de oitava para a **mediana da melodia cair no tom natural da voz** (ex.: o Pico tem mediana D5; para uma voz em D3, use −24). Depois de mudar, confira a nota mais grave e a mais aguda.
   - Se o MIDI repete as mesmas notas em várias oitavas (o Darnell canta só C#/D em 61/62, 73/74, 85/86 e 97/98), **dobre a oitava** de quem ficar fora da voz (`PISO`/`TETO`, ex.: 37 e 62), em vez de baixar tudo em bloco: senão parte fica grave ou aguda demais.
3. **Modo vogais no cover** (`MODO=vogais`):
   - A vogal fica **reta** (`k = 0`). A nota curta usa só o começo da vogal, que costuma subir ou descer sozinho, e com k > 0 desafina uns 12 cents.
   - Use `formante = 0`.
   - Escolha da vogal: ordene as teclas do atonal pela frequência de uso. A mais usada vai para "a", depois "o", "e", "i" e "u", e assim em diante. Nota longa (≥ 0,2 s) fica com "a" ou "o". Se mapear a tecla pela posição, a fala mais comum do cantor pode cair no "i" e o cover vira "iiii".
4. Para cada nota (modo fala):
   - Escolha entre as 3 palavras cujo tom natural fica mais perto da nota, para mexer pouco no tom.
   - Use a tecla do atonal para variar entre elas.
5. **Duração:** cada nota vai até onde a voz original da música cai 18 dB abaixo do pico, sem passar do começo da próxima nota.
6. **Tempo (o mais importante):**
   - Comece cada sample `lead` segundos **antes** da nota, para a parte forte cair exatamente na batida.
   - Meça o atraso da parte forte em relação à nota. Tem que dar perto de 0 ms, igual à voz original (±5 ms).
   - Se ficar atrasado (a síntese pode empurrar a parte forte uns ms, e em palavras como "um miLHÃO" a sílaba forte é a segunda), meça no som **já sintetizado** de cada nota onde caiu a parte forte (50% do volume máximo nos primeiros ~150 ms) e mova a nota para esse ponto cair na batida. Ajuste no máximo 30 ms e corte o mesmo tanto do fim, para a nota terminar no mesmo lugar. Não faça isso em notas muito curtas (o som é curto demais pra medir). No código: `ALINHA=1` no `cover_2hot.py`.
   - **A batida que se ouve pode não ser a grade do chart.** Meça onde as batidas do `Inst` caem em relação à grade do BPM do chart. No port da Triple Trouble, o áudio vem +7,6 ms depois da grade. Por isso cada voz entra um pouco mais tarde (`ATRASO` no `cover_tt.py`): 16 ms nas vozes de fala e vogais, 17 ms no BF e 6 ms no Toninho de sílabas, que já ataca mais tarde. A referência é sempre a **voz original**, não a grade.
7. **Volume:**
   - Ganho de cada nota = `min(0,15 / rms, 0,6 / pico)`. Esse teto evita estouro e clique em nota curta.
   - Se o MIDI tiver *velocity* (força da nota), multiplique o ganho por `vel / 100`.
   - Na mixagem final: passa-alta em 60 Hz, `tanh` leve, eco bem baixo (0,07) e normalização em 0,8.
8. Gere:
   - `Voices-Player.wav` (a voz nova);
   - `Voices-Opponent.wav` e `Inst.wav` originais da música;
   - uma mixagem completa em MP3.
9. **Voz de personagem que fala agudo (ex.: Trevor, tom natural D4):** use `OITAVA=-12` (não −24). Comando que ficou bom: `ALINHA=1 AMAX=0.07 AMAX_SIL=fala05 VOZ=trevor OITAVA=-12 EXCLUI=fala08 KF=0.03 python3 tools/cover_2hot.py`.
   - `EXCLUI=falaNN`: tira do cover a palavra de voz rouca que desafina nas notas graves (no Trevor, "Name" dava 70 cents de erro). Ela continua na chromatic.
   - `KF=0.03`: guarda menos do sobe-e-desce da fala. Serve para palavra que começa bem abaixo do resto ("He↗llo").
   - `AMAX=0.07` com `AMAX_SIL=fala05`: deixa o ALINHA mover até 70 ms **só** nas palavras de duas sílabas em que a forte é a segunda ("heLLO"). Se aplicar em todas, palavras como "TREvor" passam do ponto.
   - O ALINHA nunca pode deixar menos de 50 ms de som depois da batida (nota curtinha). Se deixar, a conta do volume divide por zero e a voz inteira vira um apito no volume máximo. O código já trava isso e para com erro se uma nota sair quebrada.
   - Na conferência do cover, meça com os **dois** detectores e fique com o que não se confundiu: o `harvest` às vezes pega a nota seguinte, que já começa a entrar ("He" antes da batida).
   - **Voz "fina" no modo vogais:** as vogais tiradas de grito já são agudas e brilhantes. Com `OITAVA=-12`, o Trevor cantava 126 notas em C#5/D5 (587 Hz), acima até dos gritos dele. Conserto aprovado: `OITAVA=-24 PISO=43` (as notas que caem abaixo de G2 sobem uma oitava, e a mediana fica em D3, perto da fala calma dele) mais `FFIX=-1.0` (timbre 1 semitom mais encorpado). Com `FFIX=-1.5`, o "e" virou "i" em 5 de 50 notas; com −2,5, 20 de 50 erraram. Comando: `ALINHA=1 VOZ=trevor MODO=vogais OITAVA=-24 PISO=43 FFIX=-1.0 SUFIXO=_grave_encorpado python3 tools/cover_2hot.py`.
   - Compare a voz pronta com a fala original: tom mediano e brilho (centroide do espectro). Se o cover estiver bem acima dos dois, vai soar fino.
   - **Coach Valdo (voz gerada, fala empolgada em torno de A3, gritos até C#5):**
     - Palavras: `tools/valdo_palavras.json` → `python3 tools/recorta_palavras.py valdo tools/valdo_palavras.json`. Das 16 tentadas, o whisper reprovou várias no corte automático ("do seguro", "Querido, se...", "que produ-", "Tô lindo"): a emenda mais silenciosa caiu dentro da palavra vizinha. Conserto: testar 2–3 cortes `"exato"` de cada uma numa cópia da pasta e ficar com o que o whisper ouve certo. Ficaram 13. "VIP" (só 33% com voz), "Pix" e "dia" (o whisper ouviu "fixe" e "Zia") ficaram de fora.
     - Fala: `ALINHA=1 VOZ=valdo OITAVA=-12 KF=0.03 EXCLUI=fala04 python3 tools/cover_2hot.py`. Com `KF=0.06`, "querido" e "lindo" ficavam 10–15 cents fora o tempo todo, e o "TUDO!" gritado (rouco) chegava a 130 cents. Com `KF=0.03` e sem o "tudo" no cover: 99% das notas até 10 cents (mediana 1,3). Tom mediano D4 com o mesmo brilho da fala original (2,27 kHz contra 2,29 kHz): não fica fino.
     - Vogais: `ALINHA=1 VOZ=valdo MODO=vogais OITAVA=-24 PISO=43 python3 tools/cover_2hot.py`. As vogais dele vêm da fala calma (A#2–D3), então não precisa de `FFIX`.
     - Conferência: `python3 tools/figura_cover_2hot_eu.py valdo valdo:'MODO FALA' valdo_vogais:'MODO VOGAIS'`.
   - **Four (BFB, fala em torno de C4):** 19 palavras de uma sílaba, sem buraco no meio, e chromatic C3–C6 (`escala_personagem.py four 48 84`, `escala_vogais.py four 48 84`).
     - Fala: `ALINHA=1 VOZ=four OITAVA=-12 PISO=55 KF=0.03 python3 tools/cover_2hot.py`.
     - Vogais: `ALINHA=1 VOZ=four MODO=vogais OITAVA=-12 PISO=55 python3 tools/cover_2hot.py`. As vogais dele vêm da fala calma (A#3–D#4), então `-12` e não `-24`.
     - **Sem o `PISO=55` ficava "grossa":** só com `OITAVA=-12`, 78 notas caíam em C#3/D3, abaixo de tudo que ele fala. Ainda saíam 2,5 dB mais baixas. Com o `PISO`, elas viram C#4/D4 e o cover fica em A3–D5.
     - Resultado: 100% das notas até 10 cents nos dois modos (mediana 0,4 e 0,3 cent). Parte forte a −3 ms da nota. O pulo de volume entre notas caiu de 1,9 para 1,1 dB (fala) e de 1,3 para 0,7 dB (vogais). Notas com buraco de verdade no meio: de 52 para 7 (fala).
     - Brilho da fala cantada igual ao da fala original (3,4 kHz contra 3,5 kHz).
     - Tempo: o histograma "voz nova − Pico" mostra notas a ±60 ms **nos mesmos lugares nos dois modos**. É onde o próprio Pico canta fora da nota do MIDI, e não erro da voz nova. Confira medindo a parte forte direto contra a nota do MIDI (no Four: mediana −2 ms, nenhuma nota atrasada).
     - Vídeo do cover (sem jogo): `python3 tools/video_cover_voz.py four 'título'`. Mostra o espectro em notas da voz, a palavra de cada nota e a onda da música.
10. **Dueto (uma voz no Pico e outra no Darnell):**
   - Faça cada parte separada: `VOZ=amigo MODO=vogais OITAVA=-24 python3 tools/cover_2hot.py` (Pico) e `VOZ=eu MODO=vogais PARTE=darnell OITAVA=-24 PISO=37 TETO=62 python3 tools/cover_2hot.py` (Darnell). Use `ALINHA=1` nos dois.
   - Junte com `python3 tools/dueto_2hot.py <parte_pico> <parte_darnell> <nome>`. Cada voz nova entra no mesmo volume (RMS) da voz original que ela substitui.
   - Confira as duas partes: `python3 tools/figura_cover_2hot_eu.py dueto <tag>:'título' <tag>:'título'`.
11. Para colocar no Psych Engine:
   - copie os charts originais trocando `song` e `player1`;
   - crie o personagem jogável (sprites virados para o oponente, com LEFT/RIGHT trocados se espelhar);
   - faça os quadros de erro em roxo e um game over pelo `script.lua` da música;
   - crie uma semana só no Freeplay;
   - coloque os créditos.

## Passo 6: cover com vários cantores (cada faixa do MIDI vira um personagem)

Foi assim na Triple Trouble (`tools/cover_tt.py`). O MIDI do fã tem uma faixa por cantor, e cada faixa virou um personagem do mod, com a chromatic e o modo dele.

1. **Tabela de papéis:** para cada cantor do MIDI, defina personagem, modo, oitava, piso e teto. Cada um segue as regras do próprio modo (k, formante, `EXCLUI` etc.). Na Triple Trouble:
   - tails → Kaíque (fala);
   - sonic.exe → Toninho (sílabas, piso 38);
   - knuckles → Vó Zefa (vogais, teto 70);
   - eggman → Coach Valdo (fala);
   - boyfriend → BF.
   - Nas vozes de fala, use `k = 0,03`, que deu certo no Valdo e no Trevor.
2. **Alinhe o MIDI com o chart antes de tudo.**
   - Leia a faixa de tempo junto com cada cantor (`mido.merge_tracks([faixa_de_tempo, faixa_do_cantor])`), senão as mudanças de BPM se perdem.
   - Compare o começo de cada nota do MIDI com a nota mais perto no chart e ache o deslocamento que deixa a mediana em 0 ms.
   - Na Triple Trouble, o MIDI começava 4 tempos antes do chart: −1,644 s a 146 BPM.
3. **Sem MIDI de atonals, a seta do chart escolhe a palavra.** Pegue a seta da nota do chart que cai na mesma hora (até 40 ms). Assim, a mesma seta na mesma região de tom vira sempre a mesma palavra, e o desenho das setas aparece na voz.
   - Modo fala: das 3 palavras com tom natural mais perto da nota, a seta escolhe uma.
   - Modo vogais:
     - nota longa (≥ 0,2 s): "a" ou "o", pela seta;
     - nota curta: gira por a, o, e, i, u, conforme a seta e a frase (uma frase nova começa depois de 0,6 s sem nota).
4. **Duração:** o MIDI de fã é feito de ouvido, então a duração vem da voz original. A nota vai até a voz cair 18 dB abaixo do pico, igual ao passo 5. Ela não pode passar do começo da próxima nota, **de qualquer cantor**.
5. **Música com um arquivo de voz só** (o `Voices.ogg` traz os dois lados juntos):
   - gere `Voices-Opponent.wav` com a turma e `Voices-Player.wav` com o BF;
   - ajuste o volume dos **dois juntos** até o volume da voz original.
6. **Trecho que o autor do MIDI deixou em áudio** (na Triple Trouble, a "onda quadrada" do Sonic.exe): coloque o áudio na hora do evento do chart que marca esse trecho.
7. **Personagem com chromatic antiga, de sílabas (Toninho):**
   - Use a classe `Silaba` com `formante=0`.
   - O ataque é de 15 ms na nota curta e de 35 ms na longa.
   - O sample começa antes da nota: `min(v0, 80 ms) × 0,7` na nota curta e `× 0,5` na longa.
8. **BF:** use `voz_bf.canta`. Ele usa as amostras locais da chromatic do GameBanana, que **não podem ser redistribuídas**.
   - A amostra entra 10 ms antes da nota.
   - Uma em cada 3 notas longas de fim de frase ganha o "cai".
9. **Conferência por cantor** (`tools/figura_cover_tt.py`):
   - Afinação: cada nota contra o MIDI, com os dois detectores. Vale o menor erro.
   - Tempo: o ataque da voz nova contra o da voz original.
   - **Notas coladas** (~0,1 s cada): o "50% do pico" pega a nota anterior, que ainda está soando. Use a **maior subida de volume** (dB em 5 ms) entre −50 e +100 ms da nota.
   - Só meça o tempo de notas com pelo menos 0,09 s e com pelo menos 0,12 s até a próxima.
   - Resultado aprovado:

     | Cantor | Afinação (mediana) | Notas até 10 cents |
     |---|---|---|
     | Kaíque | 2,1 cents | 96% |
     | Toninho | 0,4 cents | 91% |
     | Zefa | 0,5 cents | 100% |
     | Valdo | 1,2 cents | 98% |
     | BF | 0,6 cents | 98% |

     Em todos, o tempo ficou com mediana entre −5 e 0 ms da voz original.

## Passo 7: risada (ou outro som no ritmo) no lugar da do original

Quando a música original tem um momento especial no ritmo, faça igual com o nosso personagem. Exemplo: a risada "HA! HA! HA! HA!" do Eggman na Triple Trouble virou a do Valdo (`tools/risada.py`).

1. **Pesquise como é no original.** Procure no código do port (scripts Lua do Psych, `events.json` e as notas especiais do chart) os passos, as notas e o que acontece na tela.
   - Na Triple Trouble, o `eggmanLauch.lua` troca o canto pela animação 'laugh' nos passos 2888, 3016 e 4040.
   - Cada risada são 4 notas 'Hurt Note' do oponente, uma por colcheia.
   - O 'Set Cam Zoom' sobe um degrau a cada HA e depois volta.
   - 64 passos depois, o BF responde com 4 notas e o mesmo zoom.
2. **Voz: use a risada de verdade do personagem que já está gravada.** Por exemplo, o `[laughs]` que o ElevenLabs já tinha gerado no meio de uma fala do Valdo. Assim não se gasta crédito.
   - Recorte cada pulso ("ha") e, se tiver, um agudo ("hii").
   - Não cole pedaços.
3. **Cada "HA" é uma nota do MIDI**, feita de quatro partes:
   - **"h" antes do ataque:**
     - é a mesma vogal só com sopro (WORLD com f0 = 0 e aperiodicidade 1), crescendo por 38 ms;
     - o volume é 24% do **pico** do HA (RMS em janelas de 10 ms);
     - não use a média do HA: no "hii", que cresce devagar, o "h" ficou alto demais e a parte forte saiu 24 ms adiantada.
   - **Pulso com voz** pelo método Fala (`k = 0,03`), **curto**:
     - dura 62% do tempo até a próxima colcheia, no máximo 0,13 s;
     - o volume cai exponencialmente (90 ms);
     - o tom cai 180 cents no fim;
     - entre um HA e outro tem que sobrar um respiro. Na primeira versão os HA saíram emendados e soavam como nota cantada.
   - **Sopro:** uma camada baixinha por cima, com 22% do volume, porque gargalhada é rouca.
   - **Último HA** ("HAAA↘"): até 0,3 s de duração, o tom cai 600 cents e o volume demora mais pra sumir (200 ms).
   - **Qual pulso usar:** nota de Mi4 pra cima usa o "hii"; as outras alternam os dois pulsos.
   - **Início:** o sample começa `38 ms + lead` antes da nota, pra parte forte cair na batida.
   - **Ganho:** `0,15 × 1,15 / rms` dos primeiros 80 ms depois da parte forte, com o mesmo teto de pico.
4. **Conferência** (`tools/figura_risada_tt.py`): espectrograma do original × o nosso, mais uma tabela com cada HA.
   - **Afinação:** meça por **autocorrelação** em 3 janelas de 20 ms logo depois da parte forte. O `harvest`/`dio` se perde no HA curto com sopro: deu +31,6 cents num HA afinado, e até 4 semitons no fim que cai.
   - **Tempo:** 50% do pico, numa janela que começa 5 ms **antes** da nota. Comece aí porque antes ainda soa a palavra anterior. A "maior subida" do passo 6 não serve aqui: pegava o "h".
   - **Resultado aprovado:**
     - os 12 HA ficaram até 6 cents da nota (mediana 1,5);
     - a parte forte caiu de +10 a +19 ms da nota, que é o mesmo `ATRASO` de 16 ms do resto do cover;
     - e ficou a no máximo 20 ms do Eggman original.
   - Se você mudou só um trecho, compare o áudio novo com o anterior: **só** os trechos mexidos podem ter mudado.
5. **No jogo (Psych):**
   - Crie um tipo de nota próprio (`custom_notetypes/Risada.lua`): setas vermelhas e `noAnimation`.
   - No `opponentNoteHit`, toque um tranco da animação de risada a cada HA e uma pose final no 4º.
   - Faça um evento de degrau de zoom a cada HA e na resposta do BF.
   - No último HA, tinja **só o personagem** de vermelho e trema a câmera. Um flash na tela toda esconde a pose.

## Erros que NÃO pode repetir

- Vogal sustentada esticada **no modo fala**: fica bugado e robótico. No modo vogais pode, mas só com a vogal de um trecho contínuo.
- Formantes acompanhando o tom no modo vogais: o "o" agudo vira "a" e o "a" grave vira "o".
- Vogal com `k > 0` no cover: as notas curtas desafinam uns 12 cents.
- Mapear a vogal pela posição da tecla: a fala mais comum cai no "i" e o cover vira "iiii".
- Baixar em bloco um MIDI que repete a nota em 4 oitavas: dobre a oitava de quem sai da voz.
- Usar a gravação que estourou (amostras em ±1,0), ou o arquivo inteiro no Whisper para achar os tempos das palavras.
- Achar que a nota desafinou só porque um detector deu erro de oitava: confira com dois.
- Colar pedaços com buraco no meio: o WORLD "inventa" voz por cima e fica estranho.
- `d4c` com o threshold padrão: marca voz como ruído e sai chiado.
- Não cortar a entrada lenta da palavra: **a voz chega 40 a 110 ms depois da batida e parece atrasada**.
- Tirar as notas do áudio quando existe MIDI: as notas ficam erradas.
- Ganho sem teto em nota curta: dá clique e estouro.
- Timestamps com salto que não bate com 5 ms: a voz vai saindo do tempo aos poucos.
- Esticar "40–75% da parte com voz" numa palavra com consoante surda no meio: a nota longa fica com buraco.
- Confiar no tom pedido ao WORLD em palavra com formante andando rápido: sai 15–20 cents baixo; use a afinação em malha fechada.
- Escolher vogal só pela distância de cepstro: ela prefere vogal "diferente" mesmo que seja outra vogal disfarçada. Confira formantes.
- Usar fala sussurrada (`[softly]`, `[whispers]`) como fonte: sem voz, o WORLD não tem o que cantar.
- Tirar a decisão da vogal só da nota da lista: confira a escala pronta (reconhecimento) antes de trocar uma vogal que já foi aprovada.
- Aceitar o corte só porque o whisper ouviu a palavra "dentro" do que ouviu ("gelo virou" contém "gelo"): tem que ser a mesma palavra.
- Usar MIDI de fã sem alinhar com o chart: na Triple Trouble, ele estava 4 tempos adiantado.
- Alinhar a voz com a grade do chart quando o áudio do port vem atrasado (+7,6 ms): meça as batidas do `Inst` e compare com a voz original.
- Medir o tempo de notas coladas com o "50% do pico": pega a nota anterior. Use a maior subida de volume.
- Risada com os HA emendados: soa como nota cantada. Cada HA é curto, cai e deixa um respiro.
- Volume do "h" pela média do HA: no pulso que cresce devagar, o "h" fica alto e a parte forte sai adiantada. Use o pico.
- Medir a afinação de um som curto com sopro (como o HA) com `harvest`/`dio`: use autocorrelação.
- Gerar fala nova pra risada ou grito quando já existe uma gravada: gasta crédito à toa.
- Tirar palavra de episódio com música por trás sem separar a voz (demucs): a música entra na chromatic e o WORLD canta o acorde junto.
- Confiar só na impressão de voz no limite (0,89): o "Flower" era de outro personagem. Confira no quadro do vídeo.
- Procurar corte novo sem o mesmo acabamento do `recorta_palavras.py`: o corte que passou na busca reprova depois.
- Reprovar palavra homófona ("two" ouvido como "too"): use `"two|too"`.
- Tentar baixar do YouTube por site "downloader" quando ele pede login: não burle. Use um acervo público ou peça o arquivo.
- Usar palavra com silêncio no meio ("yel..low", "o..kay", "Lolli..pop"), com pedaço da vizinha antes (o "be" com o fim do "ever") ou que demora pra chegar na parte forte ("i-MMU-nity"): no cover, a nota curta pega só o começo e vira gaguejo ou falha. Deixe o `recorta_palavras.py` reprovar (`BURACO_MAX`, `CHEGA_MAX`).
- Pôr nota do cover abaixo da fala do personagem (abaixo dos 5% do `perfil_voz.py`): a voz de desenho fica "grossa", com cara de homem adulto. Meça o perfil antes e ajuste o `PISO`.
- Medir "buraco no meio da nota" com janela que escorrega no tempo (220 amostras chamadas de 5 ms): a conta vai saindo do lugar e acusa buraco que não existe. Use o passo certo e ignore 30 ms de cada ponta.

## Entrega

Mande:
- a escala em MP3 e o ZIP com os WAVs;
- o cover em MP3 e a voz sozinha em MP3;
- um gráfico mostrando a voz nova alinhada com a original nas notas;
- o gráfico de conferência da escala (afinação, teste das vogais, espectrograma);
- no cover com vários cantores, a conferência com uma coluna por cantor (afinação e tempo);
- na risada (ou outro som especial), o espectrograma do original × o nosso, a tabela de cada HA e um MP3 só com esses trechos;
- se for no jogo, uma captura de tela e um vídeo MP4 jogando (com o momento especial em câmera lenta, se tiver);
- se o cover não for pro jogo, um vídeo MP4 de cada modo (`tools/video_cover_voz.py`);
- voz tirada de episódio: a ficha da voz (`ficha_voz.py`), com o episódio e o minuto de cada palavra.

Explique em português simples o que mudou.

## App: Gerador de chromatic scale (`gerador_chromatic/`)

Versão do método que roda no navegador (celular e computador, funciona sem internet depois de aberto uma vez): abra `gerador_chromatic/index.html`.
Mande a voz, ele acha os trechos, você escolhe palavra ou vogal (com ou sem slides), ajusta as opções e gera a chromatic com conferência (afinação, parte forte, engasgo, clique, vogal reconhecida) e cover pelo MIDI.
Tudo deste prompt está lá, nas abas Ajustes e Guia.
