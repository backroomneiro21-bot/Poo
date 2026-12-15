# Bastidores — QUARTA-FEIRA DE CINZAS, Ep. 2 "Entrega Expressa"

Como o episódio foi feito, onde está cada arquivo e como abrir o projeto no Blender.

> **Verdade dos bastidores:** o **Ep. 1** usou o **Blender** para renderizar os fundos (os "plates" da Rua do Bloco).
> O **Ep. 2** foi renderizado no **motor 3D próprio do canal** (three.js rodando no navegador, sem tela).
> Para você poder abrir tudo no Blender, o episódio foi **convertido** em um projeto `.blend`:
> cada cenário, cada movimento de câmera e cada personagem saíram do motor para o Blender.

---

## 1. O que vem na entrega

| Arquivo | O que é |
|---|---|
| `blender_ep02/QuartaFeiraDeCinzas_Ep02.blend` | **O projeto do Blender** (abre no Blender 4.0 ou mais novo). Tudo embutido: cenários, cartões dos personagens e o áudio. |
| `makingof/bastidores_ep02_making_of.mp4` | **O vídeo de making-of** (2:40). |
| `blender_ep02/fotos/*` | Capturas do Blender aberto e a comparação episódio × Blender. |
| `QuartaFeiraDeCinzas_projeto_completo.zip` | Todo o código e os arquivos do projeto (motor, roteiro, vozes, cenários, scripts). |
| `BASTIDORES.md` | Este guia. |

## 2. Como abrir o projeto no Blender

1. Instale o Blender 4.0 ou mais novo (grátis em blender.org).
2. Abra `QuartaFeiraDeCinzas_Ep02.blend`. Ele já abre na Via Dutra, olhando pela câmera do episódio.
3. Para ver o **episódio inteiro**, clique na aba **Montagem** (lá em cima) e aperte **Play** (barra de espaço).
4. No canto de cima, à direita, escolha a **cena** (Scene):

| Cena | O que tem |
|---|---|
| `0 EPISODIO (montagem)` | O episódio inteiro editado no **Video Sequencer**: os 47 planos em ordem + o áudio final. Aperte **Play** (barra de espaço). |
| `1 Rua do Bloco` | Rua do Kaíque (a live, o plano no giz, a discussão). |
| `2 Avenida Brasil` | Passarela, BRT, morro, ônibus, a rampa do carro do ovo. |
| `3 Quartel 2o GBM` | Garagem dos bombeiros, armários, capacetes, a Cabo Jussara. |
| `4 Cabine do ABT-12` | Dentro do caminhão de bombeiro. |
| `5 Via Dutra e Trevo` | Trevo das Margaridas e a Dutra à noite. |

Em cada cena de cenário:

- **Câmera animada quadro a quadro** com a mesma posição, mira, lente e tremida do episódio. Aperte **Numpad 0** para olhar pela câmera.
- **Marcadores** na linha do tempo com o nome de cada plano (`live1`, `ovo2`, `capacetes`…).
- **Personagens**: cada um tem um "pivô" (uma seta) que anda pelo cenário e gira para a câmera. Dentro dele há um **cartão 2D** para cada expressão e pose usada (97 no total: triste, com medo, chorando, sentado…). Só o cartão da vez fica visível. Os nomes aparecem no Outliner, por exemplo `Kaique | chorando, lagrimas (Dutra)`.
- **Objetos que se mexem** (`MOVEL_…`): carro do ovo, portões do quartel, caminhão, capacetes, helicóptero, carros da Dutra.
- **Luz**: céu em degradê e sol na mesma direção do episódio. O contorno de desenho é feito com o **Freestyle**.
- Para ver como no episódio: modo **Material Preview** ou **Rendered** (os botões de bolinha no canto de cima, à direita da vista 3D).

**O que só existe no motor (não foi para o Blender):** as multidões de zumbis (milhares de cartões iguais), os efeitos de partículas (ovos, fumaça, confete), a boca mexendo nas falas, o foco (DOF), o granulado, as legendas e o HUD "KM / GELO". Por isso o render do Blender é parecido, mas não idêntico.

## 3. Como o episódio foi feito (o "pipeline")

```
ROTEIRO ──► VOZES (IA, pt-BR) ──► LINHA DO TEMPO ──► CENÁRIOS 3D + PERSONAGENS ──► HISTÓRIA (câmeras)
  .md          ElevenLabs           beats.mjs          sets.js     chars.js/qfc_v2.js     story.js
                                                                                          │
VÍDEO FINAL ◄── MIXAGEM (vozes+música+ambiente+efeitos) ◄── 8.900 QUADROS ◄── MOTOR 3D (three.js)
  ffmpeg            montar_ep02.py                          render.mjs         engine3d/main.js
```

1. **Roteiro** — `ep02/ROTEIRO_COMPLETO_EP02.md` (9 cenas, 47 planos, 37 falas) e o mapa de clima `ep02/mapa_ep02.png`.
2. **Vozes** — cada personagem tem uma voz da ElevenLabs com marcações de emoção (`[crying]`, `[nervous]`, `[whispers]`…). As falas estão em `ep02/falas_v4.json`. A primeira versão saiu sem emoção, então todas foram refeitas (a comparação está em `ep02/comparacao_vozes_antes_depois.mp3`).
3. **Linha do tempo** — `ep02/beats.mjs` decide quando começa cada plano, cada fala, cada efeito e qual música toca.
4. **Cenários** — `ep02/sets.js` monta as 5 locações por código (caixas, cilindros, placas, texturas pintadas por código em `engine3d/paint.js` e `engine3d/lib3d.js`).
5. **Personagens** — desenhados em 2D por código (`engine3d/chars.js` + `engine/qfc_cast.js` + `engine3d/qfc_v2.js`): cabeça, roupa, expressão, lágrimas, pose. No 3D eles viram cartões que olham para a câmera.
6. **História e câmeras** — `ep02/story.js`: para cada quadro diz o cenário, a luz, a câmera (posição, mira, lente, tremida), onde está cada personagem, os efeitos e a legenda.
7. **Motor 3D** — `engine3d/main.js`: renderiza com sombras, contorno de tinta (detecção de bordas), foco, granulado e o HUD. `engine3d/render.mjs` grava os 8.900 quadros em JPEG.
8. **Som** — `ep02/montar_ep02.py`: música sintetizada por código (marchinha, tensão, ação, triste, rádio), ambientes (zumbis, calor, fogo, grilos, motor), **209 efeitos** e as falas, com "ducking" (a música abaixa quando alguém fala) e volume final em −14 LUFS.
9. **Vídeo** — ffmpeg junta os quadros e o áudio: 1280×720, 30 fps, 4:57.

## 4. Como o projeto do Blender foi gerado

```
node engine3d/exportar_blender.mjs blender_ep02     # tira tudo do motor: câmeras, personagens, objetos, cenários .glb, cartões PNG
blender -b -P blender_ep02/montar_blend.py           # monta o .blend com as 5 cenas + a montagem
```

- `exportar_blender.mjs` roda o episódio inteiro sem desenhar, a cada 2 quadros, e grava `dados_ep02.json` (câmera, atores, objetos que se mexem). Depois desenha um PNG para cada expressão usada (`cartoes/variantes/`) e exporta cada cenário em glTF (`glb/*.glb`).
- `montar_blend.py` converte as coordenadas (no three.js o "pra cima" é Y, no Blender é Z), cria as câmeras com lente e tremida, os pivôs dos personagens, a luz, o Freestyle, os marcadores e a montagem no Video Sequencer.

## 5. Erros de gravação (e como foram consertados)

| Erro | Causa | Conserto |
|---|---|---|
| O relógio de rua (41 °C) não aparecia | Estava num grupo temporário que o motor descarta | Movido para o grupo fixo do cenário |
| Depois marcava "4 °C" | O poste ficava na frente do "1" | Relógio mudado de lugar e câmera reenquadrada |
| A câmera do carro do ovo filmava o céu vazio | Câmera parada mirando a rampa | Virou uma câmera que acompanha o carro |
| Um borrão de movimento esquecido | Sobra de um teste de "chicote" de câmera | Removido |
| Capacetes escondidos dentro dos armários | Altura errada dos ganchos | Ganchos e placas subiram; armários aumentaram |
| A Cabo Jussara cortada no quadro | Enquadramento apertado | Câmera reposicionada |
| Vozes sem emoção | Primeira escolha de vozes | Vozes novas + marcações de emoção |
| No Blender: cenário invisível e todos com a mesma cara | Importador guardava o cenário fora da cena; um cartão só por personagem | Cenário movido para a coleção certa; um cartão por expressão |

## 6. Em números

8.900 quadros · 47 planos · 37 falas · 9 personagens · 97 expressões/poses · 5 cenários 3D · 209 efeitos sonoros · 6 músicas feitas por código · 4:57 de episódio.

## 7. Como refazer tudo do zero (no computador)

```
# servidor + navegador sem tela são abertos pelos próprios scripts (precisa de Node 18+, Playwright/Chromium, Python 3 com numpy e ffmpeg)
node engine3d/render.mjs /ep02/story.js ep02/frames 0 8899      # 8.900 quadros do episódio
python3 ep02/montar_ep02.py                                     # áudio final (ep02/mix/audio.wav)
ffmpeg -framerate 30 -i ep02/frames/f%05d.jpg -i ep02/mix/audio.wav -c:v libx264 -crf 23 -preset slow -c:a aac -b:a 192k ep02/quarta_feira_de_cinzas_ep02.mp4
node engine3d/render.mjs /ep02/bastidores.js makingof/motor 0 99999   # renders de bastidores (malha, massinha, camadas)
python3 makingof/montar_makingof.py                             # o vídeo de making-of
```

## 8. Mapa de arquivos

| Pasta / arquivo | Para que serve |
|---|---|
| `biblia/` | Bíblia da série (mundo, regras dos zumbis, personagens). |
| `personagens/` | Character sheets (Ep. 1 e `sheets_ep02/`). |
| `engine/` | Ferramentas do Ep. 1 e do teaser: personagens 2D (`rick.js`, `qfc_cast.js`), Blender do Ep. 1 (`engine/blender/rua_do_bloco.py`). |
| `engine3d/` | O motor 3D: `main.js` (render), `lib3d.js` (props), `paint.js` (texturas), `chars.js`/`rick2.js`/`qfc_v2.js` (personagens), `render.mjs` (grava quadros), `exportar_blender.mjs` (leva para o Blender). |
| `ep01/` | Episódio 1: `montar_ep01.py`, `plates/` (fundos do Blender), timeline e falas. |
| `ep02/` | Episódio 2: roteiro, `story.js`, `sets.js`, `beats.mjs`, falas, `montar_ep02.py`, `bastidores.js`, fichas. |
| `blender_ep02/` | O projeto do Blender e tudo que o gera (`montar_blend.py`, `dados_ep02.json`, `glb/`, `cartoes/`). |
| `makingof/` | O vídeo de making-of e o script que o monta. |
| `youtube/` | Thumbnails, banner e textos para copiar e colar. |
