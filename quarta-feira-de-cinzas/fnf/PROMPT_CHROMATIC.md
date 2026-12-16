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
5. Se o YouTube bloquear o download, **não tente burlar**. Peça para eu mandar o arquivo por outro link, como o MEGA.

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
- Quadros **sem voz continuam sem voz** (f0 = 0). As consoantes e a respiração ficam como foram ditas.
- Sintetize com o `sp` e o `ap` **originais** de cada quadro (`pyworld.synthesize`).
- Se a nota for **mais longa** que a palavra, estique **só o trecho estável da vogal** (de 40% a 75% da parte com voz), repetindo os quadros devagar. Se for mais curta, corte o final.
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
  - Confira que não tem clique: nenhum salto grande entre amostras.

## Modo vogais (quando eu pedir chromatic com "a, e, i, o, u")

Se eu pedir a chromatic **só com as vogais a, e, i, o, u, sem palavras**, faça isso: uma pasta por vogal, cada nota sendo o personagem cantando só aquela vogal. Use a **mesma análise dos passos 2 e 3**, com estas mudanças:

1. **De onde tirar cada vogal:**
   - Ache, nas falas limpas do personagem, palavras em que a vogal (a, e, i, o, u) aparece **longa e clara**, como em "nããão", "siiim", "ooi", "tuuudo".
   - Recorte **só a vogal**, de dentro de **um único trecho contínuo** de voz. **Nunca cole pedaços com buraco no meio.**
   - Pegue de 2 a 3 versões de cada vogal e escolha a mais limpa e estável.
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
   - Faça uma escala de C3 a C6 por vogal, mais o MP3 completo e o ZIP.
6. **Verificação:**
   - Tom: mediana ≤ 10 cents.
   - Sem chiado: o espectrograma tem que mostrar harmônicos limpos.
   - Sem clique e sem "engasgo" (queda de volume no meio).
   - Ouça cada vogal: tem que dar pra reconhecer qual é (a, e, i, o ou u) em todas as notas.
7. **Lições já testadas (código: `tools/escala_vogais.py`):**
   - **Não** deixe o timbre acompanhar o tom no modo vogais (`formante=0`). Com 10%, o "o" agudo virava "a" e o "a" grave virava "o".
   - Se a vogal gravada vai ficando fraca no fim, suba o volume devagar no miolo (no máximo +6 dB), para a nota segurada não sumir.
   - Confira se a vogal é reconhecível comparando o timbre de cada nota com as 5 vogais gravadas: todas as notas têm que bater com a vogal certa.
   - No modo fala, se a pessoa fala com o tom caindo muito no fim da palavra, use `k=0,06` (`K=0.06` no `escala_personagem.py`).
8. No cover, o modo vogais funciona igual ao passo 5 (`MODO=vogais` no `cover_2hot.py`), mas com a vogal **reta** (`k=0`): a nota curta usa só o começo da vogal, que costuma subir ou descer sozinho e desafina uns 12 cents. A vogal escolhida pode seguir o atonal, ou uma ordem que soe bem: por exemplo, "a" e "o" nas notas longas e "e" e "i" nas notas rápidas.

> Se eu **não** falar de vogais, use o modo fala (palavras inteiras). Se eu pedir as duas coisas, faça os dois modos.

## Passo 5: cover (quando eu pedir)

1. **Use as notas EXATAS da música.** Se eu mandar os MIDIs (ex.: `Pico.mid` com as notas e `Pico_atonals.mid` com as falas sem tom), use **eles**, e não uma estimativa tirada do áudio, que erra.
   - O MIDI de atonals diz **qual sample** tocar, não o tom.
2. Mude de oitava se precisar, para caber na voz natural do personagem (por exemplo, −12 semitons).
3. Para cada nota:
   - Escolha entre as 3 palavras cujo tom natural fica mais perto da nota, para mexer pouco no tom.
   - Use a tecla do atonal para variar entre elas.
4. **Duração:** cada nota vai até onde a voz original da música cai 18 dB abaixo do pico, sem passar do começo da próxima nota.
5. **Tempo (o mais importante):**
   - Comece cada sample `lead` segundos **antes** da nota, para a parte forte cair exatamente na batida.
   - Meça o atraso da parte forte em relação à nota. Tem que dar perto de 0 ms, igual à voz original (±5 ms).
   - Se ficar atrasado (a síntese pode empurrar a parte forte uns ms, e em palavras como "um miLHÃO" a sílaba forte é a segunda), meça no som **já sintetizado** de cada nota onde caiu a parte forte (50% do volume máximo nos primeiros ~150 ms) e mova a nota para esse ponto cair na batida. Ajuste no máximo 30 ms e corte o mesmo tanto do fim, para a nota terminar no mesmo lugar. Não faça isso em notas muito curtas (o som é curto demais pra medir). No código: `ALINHA=1` no `cover_2hot.py`.
6. **Volume:**
   - Ganho de cada nota = `min(0,15 / rms, 0,6 / pico)`. Esse teto evita estouro e clique em nota curta.
   - Na mixagem final: passa-alta em 60 Hz, `tanh` leve, eco bem baixo (0,07) e normalização em 0,8.
7. Gere:
   - `Voices-Player.wav` (a voz nova);
   - `Voices-Opponent.wav` e `Inst.wav` originais da música;
   - uma mixagem completa em MP3.
8. Para colocar no Psych Engine:
   - copie os charts originais trocando `song` e `player1`;
   - crie o personagem jogável (sprites virados para o oponente, com LEFT/RIGHT trocados se espelhar);
   - faça os quadros de erro em roxo e um game over pelo `script.lua` da música;
   - crie uma semana só no Freeplay;
   - coloque os créditos.

## Erros que NÃO pode repetir

- Vogal sustentada sozinha: fica bugado e robótico.
- Colar pedaços com buraco no meio: o WORLD "inventa" voz por cima e fica estranho.
- `d4c` com o threshold padrão: marca voz como ruído e sai chiado.
- Não cortar a entrada lenta da palavra: **a voz chega 40 a 110 ms depois da batida e parece atrasada**.
- Tirar as notas do áudio quando existe MIDI: as notas ficam erradas.
- Ganho sem teto em nota curta: dá clique e estouro.
- Timestamps com salto que não bate com 5 ms: a voz vai saindo do tempo aos poucos.

## Entrega

Mande:
- a escala em MP3 e o ZIP com os WAVs;
- o cover em MP3 e a voz sozinha em MP3;
- um gráfico mostrando a voz nova alinhada com a original nas notas;
- se for no jogo, uma captura de tela e um vídeo MP4 jogando.

Explique em português simples o que mudou.
