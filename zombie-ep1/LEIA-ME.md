# What If You Woke Up and the World Was Infected by Zombies? — Episódio 1: "The Day the World Ended"

Animação 16:9 em **2560x1440 (2K), 60 fps** com bonecos palito sobre cenários 3D cinematográficos renderizados no Blender (Cycles).
Personagens, textos e efeitos são desenhados nativamente em 1440p; os cenários 3D (renderizados em 2112x1188) são ampliados levemente.
Episódio completo de **8:00**. A narração (ElevenLabs, 5:28) é a referência de tempo: cada bloco tem no máximo 4 s e acompanha a voz palavra por palavra.
Entre os blocos há **30 pausas sem narração (2:32 no total)**: planos mais longos, levados só por música e efeitos, para as cenas
de suspense e emoção respirarem. A voz não foi alterada; ela é cortada em silêncios naturais e retomada depois de cada pausa.

## Arquivos

- `zombie-ep1.mp4` (não versionado, gerado em `out/`): o vídeo final.
- `docs/personagens.png`: ficha de referência dos personagens.
- `blocos.json`: os 122 blocos (início, fim, texto). `blocos.py` gera a lista a partir de `audio/transcricao.json` (faster-whisper).
- `blender/`: cenários procedurais. `blib.py` (biblioteca: casas, carros, árvores, materiais, céu, câmeras), `furn.py` (móveis),
  `set_street.py` (subúrbio, ao pôr do sol e à noite com `blue`), `set_interiors.py` (casas do Arthur, do Ethan e da mãe), `set_city.py` (cidade e horizonte).
  Cada câmera gera `plates/NOME_A.jpg` (+ `_B.png` de primeiro plano) e `plates/NOME.json` (matriz da câmera para posicionar os bonecos no mundo 3D).
- `engine/`: motor de animação em canvas. `rig.js` (boneco, poses, expressões, IK), `core.js` (projeção 3D→2D, luz por cena, partículas, legendas),
  `ui.js` (celular, bilhete, mapa, títulos), `shots1-3.js` (os planos de cada bloco), `main.js` (montagem do quadro),
  `ground.js` (gerado por `tools/ground.py`: alturas de calçada, meio-fio, varandas e degraus, para os pés pisarem na superfície certa).
- `gaps.json`: as pausas sem narração (id, instante na narração, duração, descrição). `prep.py` encaixa cada pausa no silêncio
  mais próximo da voz e grava `audio/gaps_adj.json`; `engine/gaps.js` tem os planos de cada pausa.
- `audio.py`: efeitos sintetizados, ambiências, trilha original e mixagem sob a voz (falas do Arthur mais graves e bilhete da Emily mais agudo).

## Como gerar

```
python3 prep.py                      # dados de tempo + câmeras -> engine/data.js
node build.js                        # story.html
node pvt.js --blocks previa.jpg 1 24 # folha de contato (um quadro por bloco)
node pvt.js --gaps pausas.jpg        # folha de contato das pausas sem narração
node pvt.js previa.jpg n104.2 12.5   # quadros soltos: 'n' + tempo da narração, ou tempo do episódio
/opt/zv/bin/python audio.py          # audio/mix_final.wav
rm -rf frames; node render.js 4 60 1440  # quadros em frames/ (4 processos, 60 fps, 1440p; use 1080 para Full HD); quadros existentes são pulados
ffmpeg -framerate 60 -i frames/%05d.jpg -i audio/mix_final.wav -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:v libx264 -preset medium -crf 23 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/zombie-ep1_youtube.mp4
python3 tools/srt.py                 # out/zombie-ep1_en.srt: legenda em inglês no tempo do episódio, para enviar ao YouTube
```

## Short vertical (YouTube Shorts, 1080x1920, 60 fps, 1:30)

Um recorte de 1:30 para dar curiosidade e levar ao episódio completo. Começa na primeira frase da narração
("What if you woke up...") e pula a abertura sem fala, a cartela de título e as pausas sem narração. Termina em
"Are they safe?" com a cartela "WHAT HAPPENS NEXT? / WATCH THE FULL EPISODE".

- `engine/short.js`: escolhe os trechos (`SH_SEGS`, no tempo da narração) e faz o recorte 9:16. O quadro é desenhado em
  1920 de altura e a janela vertical acompanha os personagens de cada plano: pesa quem aparece maior, quem fala e o
  Ethan, e é suavizada dentro do plano, com corte seco entre planos. `VHINT` cuida dos planos especiais: os mapas
  aparecem inteiros sobre um fundo desfocado, e o bombardeio segue cada explosão. Desenha também as legendas grandes,
  com a palavra falada em amarelo, a identificação do Ethan e a cartela final. No Short ficam desligadas a legenda,
  a cartela de título e os fades do episódio.
- `tools/short.js`: renderiza os quadros em `frames_short/`.
- `tools/short_audio.py`: corta `audio/mix_final.wav` nos mesmos trechos, com cruzamentos de 40 ms, e acrescenta o impacto da cartela final.

```
/opt/zv/bin/python tools/short_audio.py      # audio/short.wav (precisa do audio/mix_final.wav)
rm -rf frames_short; node tools/short.js 4 60   # quadros em frames_short/
ffmpeg -framerate 60 -i frames_short/%05d.jpg -i audio/short.wav -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/zombie-ep1_short.mp4
```

## Colisões: personagens não atravessam objetos

Os bonecos são desenhados em 2D sobre o cenário, então nada impede um caminho de passar por dentro de um móvel. Para garantir isso:

```
node tools/paths.js paths.json .1                          # posição 3D de cada personagem a cada 0,1 s do episódio
/opt/zv/bin/python tools/collide.py paths.json colisoes.json # remonta cada cenário no Blender e testa: dentro de um objeto, atravessando, flutuando
/opt/zv/bin/python tools/footprints.py int-arl              # pegadas dos móveis de um cenário (para planejar os caminhos)
/opt/zv/bin/python tools/ground.py                          # regenera engine/ground.js depois de mudar calçadas, varandas ou degraus
```

Recursos do motor usados nas correções: `walkPath` (caminhada por vários pontos, contornando móveis), `occBoxes` (mesa e cadeiras
da cozinha da mãe encobrem quem passa atrás) e o recorte da fachada do prédio (a horda só aparece pelo vão da porta).
Na saída da casa do Arthur (`g_out`), Ethan corre pela varanda e **salta a grade** (altura do piso 0,6 m, corrimão 1,4 m,
sombra no chão durante o pulo e oclusão pelos balaústres), aterrissa no gramado e segue correndo.
Os únicos alertas restantes da auditoria são esperados: a porta do Arthur, fechada no modelo 3D e aberta na animação, e o próprio pulo
(no ar de propósito).

## Acabamento profissional (abertura, integração, cor, som)

- **Cold open (0:00–0:10)**: os primeiros 10 s são um teaser em cortes secos com momentos reais do próprio episódio, sem mudar a
  história (a narração em primeira pessoa já conta tudo em retrospecto). Na ordem: a horda saindo do prédio, Ethan correndo, a criatura
  atravessando a janela, o esconderijo atrás do carro (silêncio tenso, só o coração e os passos arrastados), Arthur se transformando,
  Ethan recuando, o aviso "don't trust the survivors" e um corte para o preto antes da primeira frase. Cada plano é o plano original
  daquele instante, desenhado por `drawRef` (`engine/main.js`) com enquadramento mais fechado, empurrão de câmera e câmera mais nervosa;
  os cortes ficam em `OPEN_CUTS` (`engine/gaps.js`) e os efeitos sincronizados em `audio.py` (impacto em cada corte, vidro, grito,
  vibração, *riser* e queda grave no preto). O bloco 1 ganhou travelling lateral com avanço.
- **Personagens integrados ao cenário** (`drawActor`, `engine/core.js`): além da luz amostrada do cenário, sombra de contato e sombra
  projetada, agora há *light wrap* (a cor do ambiente invade as bordas do contorno, que deixa de ser um adesivo preto) e reflexo suave
  nos pisos lisos dos interiores (`REFL`). Janelas dos interiores emitem um feixe de luz volumétrica com poeira no ar (`BEAM`,
  `windowBeam`), detectado na própria imagem do cenário.
- **Cor**: cada cenário recebe uma grade calculada da sua exposição (`gradeOf`), aplicada uma única vez no carregamento (custo zero por
  quadro): interiores muito escuros ganham exposição, externos lavados ganham contraste, sem saturar. Os véus vermelhos fortes de tela
  (blocos 29, 30, 107, 113, 118, cidade à noite, batimento cardíaco) foram trocados por tons neutros ou bem mais leves.
- **Ritmo e enquadramento**: a conversa na varanda do Arthur alterna plano e contraplano em close (blocos 22 e 24); a rua tranquila
  (bloco 92) tem travelling lateral; as viradas de cabeça ao ouvir um som usam `sw()` (giro rápido com leve passada do ponto, os olhos
  chegando antes) em vez de trocar de pose num único quadro.
- **Som**: gemidos distantes de infectados nas cenas externas depois do ataque (baixos, sob a voz); mergulho de volume no esconderijo do
  cold open; a narração passa por limpeza de graves, presença e compressão suave 3:1 (`polish`), com a trilha sempre abaixada sob a voz.
  O texto e a interpretação da narração são os da gravação original do ElevenLabs (regravar mudaria todo o sincronismo).

## Pausas sem narração

O episódio tem dois relógios: o tempo da narração (`T`, usado nos blocos abaixo) e o tempo do episódio (`τ`). Dentro de uma pausa,
`T` fica parado (o estado da história, como máscara e mochila, não muda) e o relógio contínuo mantém respiração, piscadas, câmera na mão
e partículas vivos. `tinv(T)` converte um instante da narração para o tempo do episódio.

| Pausa | Início no episódio | Duração | Na narração (s) | O que acontece |
|---|---|---|---|---|
| `g_open` | 0:00.00 | 10 s | 0.00 | cold open: cortes rapidos de momentos do episodio (horda, corrida, janela, esconderijo, Arthur, aviso no celular) |
| `g_title` | 0:17.25 | 3 s | 7.25 | titulo respira |
| `g_dusk` | 0:33.98 | 5 s | 20.98 | data na tela; casa do Ethan ao entardecer |
| `g_wake` | 0:46.52 | 5 s | 28.52 | sentado na cama escuta o silencio; vai ate a janela |
| `g_silent` | 0:58.38 | 5 s | 35.38 | rua parada, vento e folhas |
| `g_power` | 1:08.15 | 3 s | 40.15 | casa escura, ele desiste do interruptor |
| `g_walk` | 1:16.88 | 6 s | 45.88 | atravessa ate a casa do Arthur, hesita na varanda |
| `g_door` | 1:26.05 | 3 s | 49.05 | a porta entreaberta: Arthur espiando |
| `g_inside` | 1:39.05 | 5 s | 59.05 | Arthur tranca a porta; os dois vao ate a sala |
| `g_call` | 2:15.45 | 5 s | 90.45 | tenta ligar para a Emily: sem sinal |
| `g_listen` | 2:26.45 | 6 s | 96.45 | silencio; sombra na janela; a porta |
| `g_quiet` | 2:38.72 | 4 s | 102.72 | prendem a respiracao |
| `g_hall` | 2:55.42 | 4 s | 115.42 | Arthur desliza ate o chao no corredor |
| `g_tears` | 3:08.02 | 4 s | 124.02 | Ethan enxuga as lagrimas |
| `g_search` | 3:23.98 | 5 s | 135.98 | olha a mascara, sai do quarto |
| `g_out` | 3:40.38 | 6 s | 147.38 | sai correndo da casa do Arthur |
| `g_photo` | 4:11.55 | 4 s | 172.55 | a foto da familia |
| `g_road` | 4:27.85 | 9 s | 184.85 | a caminhada ate a cidade |
| `g_city` | 4:43.62 | 6 s | 191.62 | a cidade vazia; o predio |
| `g_hide` | 5:05.28 | 6 s | 207.28 | segura a respiracao; o infectado fareja |
| `g_creep` | 5:18.05 | 4 s | 214.05 | remexe a mochila; luz de tela |
| `g_rest` | 5:50.35 | 5 s | 242.35 | ofegante, olha para tras |
| `g_night` | 6:02.92 | 6 s | 249.92 | noite: a caminho da casa da mae |
| `g_gone` | 6:21.45 | 6 s | 262.45 | desaba; a mesa com o bilhete |
| `g_love` | 6:43.25 | 5 s | 278.25 | abraca o bilhete |
| `g_window` | 7:03.52 | 3 s | 293.52 | estrondo distante; vira para a janela |
| `g_smoke` | 7:10.78 | 5 s | 297.78 | silhueta na janela; explosoes ao longe |
| `g_city2` | 7:37.28 | 5 s | 319.28 | holofotes sobre a cidade |
| `g_watch` | 7:48.95 | 5 s | 325.95 | o observador se afasta na escuridao |
| `g_end` | 7:56.30 | 4 s | 328.30 | continua... |

## Blocos (máx. 4 s cada; tempos da narração)

| # | Tempo (s) | Narração | Plano(s) |
|---|---|---|---|
| 1 | 0.00–3.99 | What if you woke up and the world was infected by zombies? | cidade abandonada |
| 2 | 3.99–5.34 | Episode 1. | coluna de fumaça |
| 3 | 5.34–7.25 | The Day the World Ended | coluna de fumaça |
| 4 | 7.25–11.04 | Imagine waking up one day and discovering that the entire | rua do subúrbio (aberto) |
| 5 | 11.04–13.67 | world has been taken over by zombies. | rua, câmera baixa |
| 6 | 13.67–15.98 | That's exactly what happened to me. | Ethan no meio da rua |
| 7 | 15.98–17.88 | My name is Ethan Carter, | Ethan no meio da rua |
| 8 | 17.88–20.96 | and this is how my world came to an end. | horizonte com fumaça |
| 9 | 20.96–22.99 | It was around six in the evening. | cama do Ethan |
| 10 | 22.99–25.32 | I had gone to sleep at two in the afternoon, | quarto do Ethan |
| 11 | 25.32–28.50 | and when I finally woke up, something felt wrong. | cama do Ethan |
| 12 | 28.50–31.18 | The streets were completely silent. | vista da janela do quarto |
| 13 | 31.18–33.16 | No cars, no people, | rua (Ethan partindo) |
| 14 | 33.16–35.38 | not even the sound of a dog barking. | gramado (travelling lateral) |
| 15 | 35.38–36.62 | I took a shower, | banheiro (chuveiro) |
| 16 | 36.62–37.48 | got dressed, | quarto do Ethan |
| 17 | 37.48–38.64 | and looked outside. | janela/persiana |
| 18 | 38.64–40.15 | The power was out. | entrada (interruptor) |
| 19 | 40.15–42.17 | I had no idea what was happening, | frente da casa do Ethan |
| 20 | 42.17–45.87 | so I decided to ask my neighbor, Arthur, if he knew anything. | gramado (travelling lateral) |
| 21 | 45.87–49.05 | When I knocked on his door, he opened it slowly. | varanda do Arthur |
| 22 | 49.05–51.44 | Ethan, are you feeling okay? | varanda do Arthur |
| 23 | 51.44–54.56 | Are you coughing? I looked at him, confused. | varanda do Arthur |
| 24 | 54.56–56.21 | No, why? | varanda do Arthur |
| 25 | 56.21–59.04 | Come inside, there's something you need to know. | varanda do Arthur |
| 26 | 59.04–62.52 | Arthur told me about a disease called GWT. | sala: Arthur e Ethan |
| 27 | 62.52–64.44 | It was spreading across the world, | tela gráfica |
| 28 | 64.44–66.86 | infecting both humans and animals. | tela gráfica |
| 29 | 66.86–70.77 | Those infected would lose control, become extremely aggressive, | horda saindo |
| 30 | 70.77–74.12 | and develop an uncontrollable hunger for fresh meat. | cidade (travelling) |
| 31 | 74.12–77.23 | And the worst part? It could spread through the air. | close no Arthur |
| 32 | 77.23–80.98 | Some cities had even been bombed in an attempt to stop the outbreak, | cidades bombardeadas |
| 33 | 80.98–82.75 | but it was already too late. | close no Ethan |
| 34 | 82.75–85.56 | The infection had spread almost everywhere. | tela gráfica |
| 35 | 85.56–87.49 | My heart started racing. | close no Ethan |
| 36 | 87.49–90.51 | My family, my wife and kids were with my mother. | sala: Arthur e Ethan |
| 37 | 90.51–93.37 | Are they safe? Arthur didn't have an answer. | sala: Arthur e Ethan |
| 38 | 93.37–96.43 | Suddenly, we heard something moving outside the house. | sala do Arthur (aberto) |
| 39 | 96.43–100.26 | Then the doorknob began to turn. Arthur stepped back. | porta da frente (maçaneta) → sala: Arthur e Ethan |
| 40 | 100.26–102.89 | Stay quiet. Before we could react, | close no Arthur → sala: Arthur e Ethan |
| 41 | 102.89–104.72 | something crashed through the window. | janela da sala → janela quebrando |
| 42 | 104.72–107.81 | A horrifying infected creature had found us. | criatura (câmera baixa) |
| 43 | 107.81–110.75 | Arthur tried to get away, but the creature attacked him. | sala destruída |
| 44 | 110.75–113.41 | I grabbed a flower pot nearby and hit the creature, | sala destruída |
| 45 | 113.41–115.39 | giving us enough time to escape. | porta do corredor |
| 46 | 115.39–117.03 | Arthur was badly injured. | corredor |
| 47 | 117.03–119.58 | I tried to help him, but he stopped me. | close no corredor |
| 48 | 119.58–121.45 | Ethan, don't cry. | close no corredor |
| 49 | 121.45–124.00 | People die. That's part of life. | close no corredor |
| 50 | 124.00–127.66 | But you have to keep going. He pointed toward his bedroom. | corredor |
| 51 | 127.66–129.59 | There are protective supplies in there. | fundo do corredor |
| 52 | 129.59–133.28 | Take them, and don't stay outside breathing the air for too long. | close no corredor |
| 53 | 133.28–135.98 | I rushed into the bedroom and grabbed what I could. | quarto do Arthur |
| 54 | 135.98–138.67 | But when I returned, Arthur was trembling. | corredor |
| 55 | 138.67–142.09 | Something was happening to him. His body was changing. | close no corredor |
| 56 | 142.09–144.07 | He was becoming one of them. | close no corredor |
| 57 | 144.07–147.37 | I backed away, closed the door between us, and ran. | corredor → porta do corredor |
| 58 | 147.37–149.90 | I couldn't believe what I had just witnessed. | Ethan no meio da rua |
| 59 | 149.90–152.13 | But there was something I couldn't understand. | Ethan no meio da rua |
| 60 | 152.13–154.19 | I had already been outside. | gramado (travelling lateral) |
| 61 | 154.19–156.66 | If the infection could spread through the air, | Ethan no meio da rua |
| 62 | 156.66–160.01 | why wasn't I infected? Maybe it took time. | Ethan no meio da rua |
| 63 | 160.01–162.72 | Or maybe there was something else I didn't know. | horizonte com fumaça |
| 64 | 162.72–166.58 | I put on the protective mask and decided to find my family. | Ethan no meio da rua |
| 65 | 166.58–170.20 | Emily, my wife. Noah and Lily, my children. | tela gráfica |
| 66 | 170.20–172.54 | They had been staying with my mother, Margaret. | tela gráfica |
| 67 | 172.54–175.25 | But before leaving, I needed supplies. | frente da casa do Ethan |
| 68 | 175.25–177.88 | I went back to my house, carefully entered, | entrada (porta aberta) |
| 69 | 177.88–179.87 | and searched for food and water. | geladeira aberta |
| 70 | 179.87–182.55 | I filled my backpack with whatever I could find. | cozinha |
| 71 | 182.55–184.85 | Then I headed toward my mother's house. | rua (Ethan partindo) |
| 72 | 184.85–187.70 | The streets looked like something out of a nightmare. | cidade (aberto) |
| 73 | 187.70–191.61 | Abandoned cars, broken windows, empty buildings. | cidade (travelling) |
| 74 | 191.61–193.46 | As I passed an apartment building, | prédio de apartamentos |
| 75 | 193.46–196.29 | I noticed a few backpacks lying near the entrance. | mochilas na entrada |
| 76 | 196.29–198.75 | I thought there might be useful supplies inside. | prédio de apartamentos |
| 77 | 198.75–200.70 | But then I heard footsteps. | prédio de apartamentos |
| 78 | 200.70–204.65 | Something was approaching. I quickly hid behind an abandoned car. | prédio de apartamentos → atrás do carro |
| 79 | 204.65–207.28 | Please don't see me, I whispered. | atrás do carro |
| 80 | 207.28–210.09 | The infected creature slowly walked past. | atrás do carro |
| 81 | 210.09–214.03 | When it finally disappeared, I noticed an open backpack nearby. | prédio de apartamentos |
| 82 | 214.03–217.42 | Inside, there was a phone. The screen lit up. | mochilas na entrada |
| 83 | 217.42–220.56 | A message appeared. If anyone finds this message, | mochilas na entrada |
| 84 | 220.56–224.22 | do not go to the city center. They're taking survivors there. | mochilas na entrada |
| 85 | 224.22–227.04 | I stared at the message. What did that mean? | prédio de apartamentos |
| 86 | 227.04–229.63 | Before I could think, the phone started ringing. | mochilas na entrada |
| 87 | 229.63–231.68 | The sound echoed through the street. | prédio de apartamentos |
| 88 | 231.68–235.03 | Then I heard movement coming from inside the apartment building. | prédio de apartamentos |
| 89 | 235.03–238.92 | More infected were coming out, and they were heading straight toward me. | horda saindo |
| 90 | 238.92–242.33 | I ran. I didn't stop until I reached a quieter street. | fuga pela cidade → rua tranquila (noite) |
| 91 | 242.33–243.82 | My heart was pounding. | rua tranquila (noite) |
| 92 | 243.82–246.53 | I had no idea what was happening at the city center, | rua tranquila (noite) |
| 93 | 246.53–249.89 | but one thing was certain. I had to find my family. | rua tranquila (noite) |
| 94 | 249.89–253.71 | When I finally reached my mother's house, the front door was wide open. | casa da mãe (noite) |
| 95 | 253.71–257.06 | I rushed inside. Mom? Emily? Noah? | porta da casa da mãe |
| 96 | 257.06–260.58 | Lily? No answer. I checked every room. | quarto das crianças |
| 97 | 260.58–262.45 | Nothing. They were gone. | sala da mãe |
| 98 | 262.45–264.95 | Then I noticed a piece of paper on the table. | mesa com o bilhete |
| 99 | 264.95–268.54 | It was a note from Emily. I picked it up and started reading. | cozinha da mãe |
| 100 | 268.54–270.23 | Ethan, we're alive. | mesa com o bilhete |
| 101 | 270.23–272.84 | We had to leave because the creatures were getting closer. | cozinha da mãe |
| 102 | 272.84–275.97 | We heard there's a place where survivors are being protected. | mesa com o bilhete |
| 103 | 275.97–278.23 | Please find us. We love you. | mesa com o bilhete |
| 104 | 278.23–281.67 | I felt a huge wave of relief. They were alive. | cozinha da mãe |
| 105 | 281.67–284.95 | But when I turned the paper over, I noticed an address. | mesa com o bilhete |
| 106 | 284.95–286.44 | It was in the city center. | mesa com o bilhete |
| 107 | 286.44–289.88 | The exact same place the message had warned me to avoid. | mochilas na entrada |
| 108 | 289.88–293.49 | Why would they go there? And who was trying to keep people away? | cozinha da mãe |
| 109 | 293.49–294.74 | I looked outside. | janela da cozinha |
| 110 | 294.74–297.90 | A massive column of smoke was rising in the distance. | coluna de fumaça |
| 111 | 297.90–301.68 | Then my phone vibrated. One final message appeared. | janela da cozinha |
| 112 | 301.68–303.40 | It was from an unknown number. | janela da cozinha |
| 113 | 303.40–306.32 | If you're reading this, don't trust the survivors. | janela da cozinha |
| 114 | 306.32–308.74 | I stood there, staring at the screen. | cozinha da mãe |
| 115 | 308.74–311.24 | My family was somewhere in the city center, | centro da cidade |
| 116 | 311.24–314.95 | but now I had two warnings telling me not to go there. | janela da cozinha |
| 117 | 314.95–316.30 | Who could I trust? | cozinha da mãe |
| 118 | 316.30–319.28 | And what was really happening inside that place? | centro da cidade |
| 119 | 319.28–321.69 | I thought the zombies were the biggest threat, | cidade abandonada |
| 120 | 321.69–323.56 | but I was about to discover that | casa da mãe (noite) |
| 121 | 323.56–326.08 | the infection was hiding something much worse. | casa da mãe (noite) |
| 122 | 326.08–328.36 | End of episode 1 | tela gráfica |
