# Quarta-Feira de Cinzas FNF — Expansão "Pela Dutra" (conceito)

**Mod de Friday Night Funkin' (Psych Engine 1.0) · continuação da "Semana do Bloco" · 7 músicas, 1 oponente por música, o último é o Coach Valdo.**

---

## 1. A ideia em uma frase

Depois da Rapidinho, o BF e a GF pegam carona com a turma da série pela Via Dutra até São Paulo. O mundo está acabando, mas o BF não liga para nada: ele acha que é a maior turnê de Carnaval da vida dele e só quer cantar. Em cada parada, um personagem da série desafia ele. No fim, ele encara o Coach Valdo na "Zona Segura VIP".

## 2. Por que o BF canta contra todo mundo (a lógica da história)

- **Regra 2 da série: os zumbis seguem o som mais alto.** O BF canta alto o tempo todo, e isso é um problema e uma arma ao mesmo tempo.
  - A turma descobre que ele é a **isca mais feliz do Brasil**: onde o BF canta, a horda vai atrás.
  - Cada batalha é a turma testando, brigando ou aproveitando esse "poder".
- O BF **não fala**: responde tudo em bips. Ele nunca entende o perigo, e isso é a graça.
- Cada música é **uma parada da viagem** e segue a ordem dos episódios.

## 3. O BF nesta expansão: "sempre sorrindo, ligando pra nada, só quer cantar"

| O quê | Como fica |
|---|---|
| Expressões | Só sorriso: `grin`, `beam`, `smirk` e `laugh`. Saem `worried` e `shock`. |
| Animação de erro | Continua roxa (pro jogador ver que errou), mas ele dá **de ombros sorrindo** ("ops!"). Nada de cara de susto. |
| Dano | O BF é o **único que nunca se machuca**. Ele só ganha glitter e confete, mesmo na última música. |
| Cutscenes | Zumbi mordendo o ar do lado dele e ele fazendo beatbox. Valdo oferece a "cura" e ele acha que é um microfone. Ele dá joinha pro caminhão pegando fogo. |
| Voz (chromatic) | **Continua a dele: a Better BF Chromatic** (bips: bap, bop, bee, skee-bop), de MelodyTheFelony e Just Thigo. O que muda é só o **jeito de cantar**, explicado abaixo. |

**Ajuste da chromatic do BF (o jeito de cantar):**
1. **Afinação exata e estável**, sem desvio de tom. Foi a reclamação de antes ("pitch alto e fora de melodia"), então continua a regra número 1.
2. **Sílabas mais alegres:** dá preferência a "bap", "bop" e "bee", que são mais abertos e brilhantes. O "bu" fica só para as notas graves.
3. **Timbre de sorriso:**
   - Sobe de leve os formantes (+3 a 5%), **sem mudar a nota**.
   - Pesquisa: falar sorrindo sobe os formantes e os ouvintes percebem a voz como "mais feliz" (Tartter 1980, "Happy talk"; confirmado em fala espontânea por Torre 2013).
4. **Balanço:**
   - notas curtas mais "quicadas" (staccato);
   - notas longas com vibrato bem leve depois de 0,3 s;
   - uma subidinha de 20 cents nos primeiros 30 ms. Só se passar no teste de afinação; se soar desafinado, sai.
5. **Ad-libs** ("skee-bop!", "bap-bap!") no fim das frases, só nas cutscenes e nas pausas da música. Nunca em cima da melodia.

## 4. Chromatics dos oponentes: modo fala (o mesmo da Pencil)

Cada nota é **uma palavra inteira do personagem**, tirada das falas que já existem na série (vozes dos episódios 1 a 3). Segue o método de `PROMPT_CHROMATIC.md`: corta a entrada lenta, sem chiado e sem picote, a parte forte cai na batida e a afinação fica com mediana ≤ 10 cents.

| Personagem | Falas disponíveis | Palavras candidatas |
|---|---|---|
| Kaíque | 19 falas (V4) | "Chat!", "olha", "isso", "mano", "Brasil", "calma", "segredo", "um milhão" |
| Sgt. Baltazar | 18 falas (V2) | "protocolo", "corre!", "cinto", "relatório", "ninguém", "bombeiro", "manual" |
| Mari | 14 falas (V4) | "Câmbio", "Dutra", "Rainha", "Saudade", "segura", "Brasil", "escuta", "padrinho" |
| Vó Zefa | 13 falas (V5) | "meu filho", "vó", "chão", "coisa ruim!", "melancia", "segredo", "promoção" |
| Dra. Helena | 18 falas (V5) | "Kaíque", "olha", "gelo", "remédio", "oito", "graus", "correm", "cura" |
| Coach Valdo | 2 falas + amostra da voz V2 | "isopor", "açaí", "achei", "produto" e palavras da amostra |

**Vozes iguais, personagens diferentes:**
- **Baltazar × Valdo (mesma voz V2):** Baltazar usa palavras lentas e sérias, na região grave. Valdo usa as palavras rápidas e animadas, numa região mais aguda, com brilho de "comercial de TV".
- **Zefa × Helena (V5):** Zefa usa palavras calorosas, com mais entonação natural. Helena usa palavras secas e curtas.
- **Kaíque × Mari (V4):** Kaíque usa palavras gritadas e animadas, mais agudo. Mari usa a voz de rádio ("câmbio"), mais grave.

## 4b. Animações: um jeito de se mexer diferente para cada personagem

Ninguém usa as poses de outro personagem. Cada um tem seu ritmo, seu objeto na mão e a sua "assinatura" de movimento, desenhados no traço da série (24 fps, desenho "em dois", com impacto e retorno). As animações do BF, da GF e do Toninho **não mudam**. A única exceção é o BF ficar sempre sorrindo.

| Personagem | Personalidade no corpo | Idle | LEFT | DOWN | UP | RIGHT | Especial |
|---|---|---|---|---|---|---|---|
| **Kaíque** | agitado, gamer, sempre filmando | pulinho com o celular de selfie na mão | gira o celular pra filmar a esquerda | agacha como quem esquiva num jogo | pulo com os dois braços pra cima ("UM MILHÃO!") | aponta pra câmera do chat | "GG": comemora fazendo um L com a mão |
| **Sgt. Baltazar** | rígido, de protocolo, movimentos retos e travados | posição de sentido, balançando só o machado | braço esticado parando o trânsito | bate continência curvando o tronco | apita com o apito no alto | aponta "evacuação" com o machado | "Isso vai pro relatório": anota na prancheta |
| **Mari** | firme, de estrada, gestos largos | encostada com o rádio PX na mão | puxa o cordão da buzina | segura o volante imaginário numa curva | rádio no alto: "Câmbio!" | joinha de caminhoneira | buzinaço: o corpo inteiro treme |
| **Vó Zefa** | baixinha, lenta e de repente muito rápida | balança a frigideira no ombro | golpe de frigideira pra esquerda | pisa no chão (zabumba) | levanta a frigideira como troféu | aponta o dedo de vó ("ô menino") | "PÁ!": frigideirada com impacto e estrelinhas |
| **Dra. Helena** | precisa, contida, quase sem sobra de movimento | segura o tubo de gotas, olhar sério | mostra o tubo na luz | ajeita os óculos e abaixa | borrifa a névoa pra cima | aponta a prancheta com a caneta | "Uma gota": a gota cai em câmera lenta |
| **Coach Valdo** | vendedor de TV, exagerado, escorregadio | balança como apresentador, sorriso falso | abre os braços: "oferta!" | puxa a maquininha de cartão | pose de capa de livro de coach | aponta pro público: "VOCÊ!" | borrifa o spray ZUMBI ZERO, e dá risada falsa quando o jogador erra |

**Plateia:** cada um também tem as suas reações. Na final, as versões machucadas têm reações mais fracas: seguram o braço, sentam e mancam.

- **Toninho:** ergue o isopor.
- **Kaíque:** filma.
- **Baltazar:** bate continência.
- **Mari:** joinha.
- **Zefa:** levanta a frigideira.
- **Helena:** cruza os braços e sorri de canto.

## 5. Estrutura: 3 semanas, 7 músicas

### Semana 1 — "Rio" (episódios 1–2)
| # | Música | Oponente | BPM / tom | Cenário | Mecânica |
|---|---|---|---|---|---|
| 1 | **Rapidinho** *(já existe)* | Toninho | 130 · Ré menor | Rua da Folia | virada roxa (a festa vira zumbi) |
| 2 | **Ao Vivo** | Kaíque | 140 · Mi menor | Varanda do Kaíque em Niterói, com a live na tela | **Chat da live** |
| 3 | **Protocolo** | Sgt. Baltazar | 145 · Dó menor | Av. Brasil travada, com o carro do ovo | **Apito + sirene** |

### Semana 2 — "Dutra" (episódios 3–6)
| # | Música | Oponente | BPM / tom | Cenário | Mecânica |
|---|---|---|---|---|---|
| 4 | **Saudade** | Mari | 150 · Sol menor | Em cima do bitrem "Saudade", subindo a Serra das Araras | **Curvas da Serra + Buzina** |
| 5 | **Frigideira** | Vó Zefa | 155 · Lá menor | Caminhão frigorífico com a porta aberta | **Frio + "PÁ!"** |
| 6 | **Uma Gota** | Dra. Helena | 160 · Fá menor | Passarela da Fé (Aparecida), com névoa e arco-íris | **Gotas + névoa** |

### Semana Final — "Zona Segura VIP" (episódios 4 e 8)
No mod, o Valdo monta uma **nova Zona Segura VIP** na entrada de São Paulo (domingo, 18h, com 4 h de gelo) pra pegar o isopor antes do Butantan. A turma chega lá depois de toda a estrada, e por isso está machucada.

| # | Música | Oponente | BPM / tom | Cenário | Mecânica |
|---|---|---|---|---|---|
| 7 | **Zona VIP** | **Coach Valdo** | **175** · Si menor → Dó menor | Shopping "Zona Segura VIP" (neon), clientes VIP e a horda batendo na porta de vidro. **A turma machucada no fundo.** | **Pix Falso + Spray ZUMBI ZERO + Som do Shopping** |

## 6. As músicas (estilo, estrutura e cutscene)

Cada música tem cerca de 2:00 a 2:30, **charts diferentes em Easy, Normal e Hard** e uma cutscene de 20 a 30 s antes, no Story Mode.

### 2. Ao Vivo — Kaíque
- **Estilo:** chiptune com funk carioca (bit 8-bit, sirene de jogo, "plim" de notificação).
- **Por que batalham:** o Kaíque quer o BF na live: "Chat, o cara só fala bip!". A live explode de audiência.
- **Mecânica Chat da live:**
  - mensagens do chat sobem do lado da tela;
  - nas partes mais fortes chega um "spam de emoji" que tapa um pedaço das setas por 1 a 2 s;
  - **notas Super Chat** (douradas com ★) dão vida extra.
- **Cutscene:** o Kaíque grita da varanda "Ô do açaí!". O BF acena achando que é fã.

### 3. Protocolo — Sgt. Baltazar
- **Estilo:** marcha militar com funk (caixa de marcha, apito de bombeiro, metais).
- **Por que batalham:** o canto do BF atrai a horda (regra 2), e isso quebra o protocolo de silêncio do Baltazar. "Ninguém. Faz. Barulho." O BF faz.
- **Mecânica Apito + sirene:**
  - **notas de apito** (vermelhas e brancas): se errar, perde muita vida. É o "protocolo".
  - **sirene:** a tela pisca vermelho e azul no tempo da música, só pra distrair.
  - eventos de texto: "TODO MUNDO DE CINTO!", com zoom na câmera.
- **Cutscene:** o BF canta no meio do engarrafamento, cem zumbis viram a cabeça e o Baltazar suspira: "Isso vai pro relatório."

### 4. Saudade — Mari
- **Estilo:** forró eletrônico com rock de estrada (sanfona distorcida, buzina de caminhão como instrumento).
- **Por que batalham:** o BF sobe em cima do bitrem pra cantar. A Mari topa a batalha pelo rádio: "Câmbio, Dutra. Aqui é a Rainha."
- **Mecânica Curvas da Serra + Buzina:**
  - nas curvas, a interface inteira inclina de 6° a 10° pra um lado e pro outro;
  - antes de cada buzina aparece "BUZINA!" e vem uma **nota de buzina**. Se acertar, a horda da pista vira a cabeça pro outro lado. Se errar, um zumbi sobe no caminhão e vai drenando vida até a próxima buzina.
- **Cutscene:** a Saudade sobe a serra fervendo; a Vó dá melancia pro radiador.

### 5. Frigideira — Vó Zefa
- **Estilo:** xote e forró acelerado com eletrônico (zabumba, triângulo, sanfona) e o "PÁ!" da frigideira como percussão.
- **Por que batalham:** dentro do frigorífico, a Vó diz que "quem canta, não congela". A batalha esquenta o caminhão.
- **Mecânica Frio + "PÁ!":**
  - cada erro aumenta o gelo nas bordas da tela, que vai fechando a visão;
  - **notas PÁ!** (laranja, com a frigideira): se acertar, um zumbi leva frigideirada e o gelo quebra.
- **Cutscene:** "Quem dança com a vó, dança no chão." O BF dança no chão, feliz.

### 6. Uma Gota — Dra. Helena
- **Estilo:** eletrônico de laboratório (bips de equipamento, pulsos) com coral de igreja e órgão (Aparecida).
- **Por que batalham:** a Helena precisa espalhar a névoa da cura e usa o canto do BF pra juntar a horda no lugar certo. "Uma gota por litro."
- **Mecânica Gotas + névoa:**
  - uma faixa de névoa cobre uma parte do caminho das setas;
  - **notas Gota** (azuis, em forma de gota) curam bastante e afastam a névoa por alguns compassos.
- **Cutscene:** a névoa forma um arco-íris; o BF acha que é efeito do show.

### 7. Zona VIP — Coach Valdo (a final, mais difícil)
- **Estilo:** phonk com funk mandelão (808 pesado, cowbell) e trechos de **jingle de comercial** do Valdo ("ZUMBI ZERO, só no Pix!").
- **Por que batalham:** o Valdo quer contratar o BF como "jingle oficial" da cura falsa e vender ingresso VIP pro show. O BF recusa em bips. O Valdo liga o som do shopping inteiro.
- **Mecânicas (as três juntas, crescendo):**
  1. **Pix Falso:** notas douradas com "R$". **Não pode acertar.** Se acertar, perde vida e aparece "−R$ 9.999". É a "Hurt Note" do Psych com outra arte.
  2. **Spray ZUMBI ZERO:** o Valdo borrifa e nuvens verdes tapam as setas por pouco tempo.
  3. **Som do Shopping:**
     - na segunda metade, o volume sobe e as notas do Valdo drenam vida;
     - a porta de vidro do fundo vai trincando em 3 estágios;
     - na última parte a música muda de tom (Si menor → Dó menor).
- **Dificuldade:** a mais alta do mod.
  - BPM 175, com mais notas duplas e repetidas (jacks) e frases mais longas.
  - No Hard: cerca de 6,5 notas por segundo (as outras ficam entre 3,6 e 5,2).
- **A turma machucada no fundo** (ver seção 8).
- **Cutscene de abertura:** o Valdo, de roupão "Zona Segura VIP", vende ingresso. O BF entra dando joinha pra horda.
- **Cutscene final (≈ 45 s):**
  - a porta cede, todo mundo corre e o BF continua cantando;
  - a horda segue o BF (regra 2) e passa por cima do Valdo;
  - na tela do celular: **"Entrega concluída ⭐⭐⭐⭐⭐"**;
  - tela de créditos.

## 7. Curva de dificuldade (Hard)

| Música | BPM | Notas/s (Hard) | O que fica mais difícil |
|---|---|---|---|
| Rapidinho | 130 | ~3,6 | (já existe) |
| Ao Vivo | 140 | ~4,0 | leitura com o chat e o emoji |
| Protocolo | 145 | ~4,4 | notas que não podem errar |
| Saudade | 150 | ~4,7 | tela inclinada |
| Frigideira | 155 | ~5,0 | visão fechando com o gelo |
| Uma Gota | 160 | ~5,2 | névoa sobre as setas |
| **Zona VIP** | **175** | **~6,5** | notas que não pode acertar, spray, dreno de vida e troca de tom |

O Easy fica em cerca de 45% das notas do Hard e o Normal em cerca de 70%, sempre na mesma melodia.

## 8. A plateia (a turma no fundo) e os machucados

Em cada música, a turma que **não** está cantando assiste e reage: dança no tempo, comemora com "Hey!" e se assusta quando o jogador erra. Isso já funciona na Rapidinho.

O dano aumenta ao longo da viagem:

| Fase | Estado da turma |
|---|---|
| Semana 1 (Rio) | suor, glitter e confete |
| Semana 2 (Dutra) | sujeira, fuligem, ralados leves e farinha (Zefa) |
| **Final (Zona VIP)** | **machucados**, conforme a lista abaixo |

**Final (Zona VIP):**
- **Toninho:** curativo na testa, braço ralado, boné torto, segurando o isopor.
- **Sgt. Baltazar:** curativo no braço da mordida (curada, com a cicatriz roxa), farda rasgada e suja.
- **Vó Zefa:** curativo na bochecha, farinha na roupa, sentada no caixote, mas ainda com a frigideira.
- **Mari:** corte na testa, braço ralado, sujeira de estrada.
- **Dra. Helena:** óculos trincados, jaleco rasgado e sujo, ralado.
- **Kaíque:** **só arranhões e lama** (regra da série: o Kaíque nunca se machuca de forma grave).
- **GF:** cansada, mas dançando. **BF:** zero dano (é a piada).

Na final, as reações também mudam: a turma comemora mais fraca (sem pular), segura o braço machucado e assusta mais forte quando a porta trinca.

## 9. Como vai ser feito no Psych Engine

- **Notas especiais:** ficam em `custom_notetypes/*.lua`.
  - Super Chat, Apito, Buzina, PÁ!, Gota e Pix Falso.
  - O Pix Falso parte da "Hurt Note" do Psych, que já é de baixa prioridade quando fica em cima de outra nota.
  - O efeito vai em `goodNoteHit` e `noteMiss`.
- **Mecânicas de tela:** ficam no Lua de cada música.
  - chat, emoji, sirene, curva (ângulo do camHUD), gelo, névoa, spray e porta trincando;
  - todas usam sprites do próprio mod.
- **Personagens:** sprite sheets de 24 fps no traço da série (mesmo exportador do Toninho), com idle, 4 poses e "hey".
  - O oponente não precisa de animação de erro.
  - A plateia tem versões normal, suja e machucada.
- **Charts:** 3 dificuldades por música, gerados pelo `chart.py` a partir da melodia de cada música.
- **Cutscenes:** desenhadas em canvas e gravadas em vídeo, como a da Rapidinho.
  - As falas usam **as vozes que já existem na série**, mais balões de texto e os bips do BF.
  - Fala nova com ElevenLabs só se o usuário aprovar, porque gasta créditos.
- **Story Mode:** as 3 semanas com cutscenes. **Freeplay:** as 7 músicas, mais os covers (2Hot Toninho e 2Hot Pencil).

## 10. Ordem de produção (uma música de cada vez, mandando prévia)

1. Conceito (este documento), fichas dos personagens e mapa da história.
2. Ajuste do BF: sempre sorrindo nos sprites e o jeito de cantar da chromatic.
3. Para cada música, na ordem 2 → 7:
   1. chromatic de fala do oponente;
   2. música e prévia;
   3. charts;
   4. sprites;
   5. cenário e plateia;
   6. mecânica;
   7. cutscene;
   8. teste no Psych e vídeo.
4. Cutscene final, créditos, ZIP do mod e vídeo de tudo.

## 10b. Pranchas do conceito

Todas ficam em `conceito/pranchas/`:
- `exp_mapa.png`: as 7 músicas, as semanas e a curva de dificuldade;
- `exp_historia.png`: resumo, mapa da Dutra, cutscenes, linha do tempo e cenários;
- `exp_turma.png`: a plateia nos 3 estados (Rio, Dutra e final machucada);
- `exp_bf.png`: o BF sempre sorrindo;
- `exp_ficha_<personagem>.png`: fichas do Kaíque, do Baltazar, da Mari, da Zefa, da Helena e do Valdo.

Elas são geradas por `conceito/expansao.html?p=...`.

## 11. Fontes da pesquisa

- Tartter, V. C. (1980). *Happy talk: Perceptual and acoustic effects of smiling on speech.* Perception & Psychophysics. https://link.springer.com/article/10.3758/BF03199901
- Torre, I. (2013). Spontaneous smiled speech (formantes mais altos também na fala espontânea). https://www.york.ac.uk/language/ypl/parlay/01/YPL-PARLAY2013-07-Torre.pdf
- Psych Engine, Lua Script API e exemplo de notetype customizado. https://github.com/Meme1079/PsychWiki/wiki/Lua-Script-API
- Callbacks `goodNoteHit` e `noteMiss` (engine derivada do Psych). https://tbar09.github.io/tbarEngine-wiki/pages/api/playstate-scriptcallbacks.html
- Exemplos de curva de dificuldade em mods (semana 1 tranquila, semana 2 puxada; músicas sem mecânica que ficam difíceis só pelo chart). https://gamerant.com/friday-night-funkin-10-mods-almost-impossible/
- Bíblia da série e plano da temporada: `biblia/BIBLIA_DA_SERIE.md`, `temporada/PLANO_DA_TEMPORADA.md`.
