# Acordei em um Mundo Dominado por Zumbis: Episódio 3, "Eles Estão Nos Observando"

Episódio 3, em **português do Brasil**: 16:9, 2560x1440, 60 fps, **6:31** (5:40 de voz, a abertura fria de 20 s e 31 s de pausas sem narração).
O motor, as ferramentas e o fluxo são os do `zombie-ep2-pt/`. Este arquivo descreve só o que é novo.

## Voz: um arquivo por personagem

O roteiro (`roteiro_pt-BR.txt`; o texto do usuário está em `roteiro_original.txt`) foi gerado no ElevenLabs com **uma voz
por personagem** (`narracao_elevenlabs.md` explica como gerar). Os arquivos ficam em `audio/vozes/`:

| Arquivo | Quem |
|---|---|
| `1_narrador.mp3` | narrador (a mesma voz do Ethan, escolha do usuário) |
| `2_ethan.mp3` | Ethan |
| `3_daniel.mp3` | Daniel |
| `4_marcos.mp3` | Marcos (personagem novo) |
| `5_clara.mp3` | Clara (personagem novo) |
| `6_margaret.mp3` | Margaret, a mãe do Ethan, na gravação |
| `7_voz_automatica.mp3` | a mensagem dos alto-falantes do hospital |

O `montar.py` transcreve cada arquivo, encontra cada fala e monta tudo na ordem do roteiro em `audio/narracao.wav`,
gerando também `audio/vozes.json`, ou seja, quem fala em cada trecho. A abertura (`margaret_t`) é a primeira frase da
gravação da Margaret. Depois o fluxo é o do Ep. 2: `transcrever.py` → `audio/tokens.json`, `blocos.py` → `blocos.json`
(126 blocos de até 4 s), `gaps.json` → `prep.py` → `audio/gaps_adj.json` (13 pausas, 26,8 s).

## Abertura fria de 20 s (`engine/cold.js`, pausa `g_cold` em 0 no `gaps.json`)

Pedido do usuário: 20 s de cena de série de TV antes do início original, sem logo nem título; depois ele pediu a
criatura perseguindo um policial, o policial gritando "socorro" e ela o puxando para um lugar escuro. **É só uma prévia,
uma cena à parte:** o usuário pediu que ela não mude nada da história. O policial (personagens `policial` e `policial2`,
o mesmo sem o boné depois da queda: farda azul, distintivo dourado, rádio, lanterna) não é nenhum personagem do episódio,
e nada do que acontece na abertura entra na trama.

| Tempo | Cena | Cenários |
|---|---|---|
| 0–7,9 s | a perseguição: ele corre pela calçada e pela viela com a lanterna, gritando "Socorro!"; a criatura (o mesmo `creature.js`) galopa na beirada do telhado, salta, cai na rua e corre atrás dele; o rosto dele gritando; a cabeça dela correndo | `n1_exit`, `nr_wide`, `nr_roof` |
| 7,9–12,7 s | ele tropeça na frente de uma porta de aço meio aberta (o vão embaixo é preto) e cai; a lanterna e o boné voam; sentado no chão, olha para trás: nada; no escuro do vão, dois olhos se abrem; ele vira e grita | `nr_side` (novo) |
| 12,7–15,1 s | a cabeça dela sai do escuro, morde o tornozelo e ela o arrasta, gritando, para dentro do vão; corte seco no silêncio quando ele some | `nr_side` |
| 15,1–20 s | a lanterna caída apontando para o vão; os olhos no escuro; a cabeça dela entra na luz; ela salta na câmera; clarão e corte para o gravador | `nr_low` (novo), `nr_side` |

A porta de aço e as câmeras `nr_side` e `nr_low` estão em `blender/set_narrow.py`, no trecho da viela atrás da câmera
`nr_wide` (y < 0), para os planos da história não mudarem: `EXPN=-.9 /opt/zv/bin/python blender/set_narrow.py -- nr_side nr_low`.
O escuro do vão é desenhado por cima dos atores (`voidDark`) e quem entra nele é recortado pelo batente (`voidClip`).

**Vozes da abertura (ElevenLabs):** `audio/vozes/0_policial.mp3` com os quatro gritos do policial, separados por pausas
("Socorro!" / "Socorro! Alguém me ajuda!" / "Socorro!" / "Socorrooo!"). O `audio.py` corta o arquivo nos silêncios e põe
cada grito no tempo da cena (`COP_V` em `cold.js`); o último acaba seco quando ele some. Vozes usadas: Matheus
(policial) e Will (narrador), Eleven v4. O 2º grito continua sobre o close da criatura (até 7,6 s). O último "Socorrooo"
é alongado só na vogal final (`long_tail`, PSOLA "Lengthen") para durar o arrasto inteiro, abafando no fim. Os gritos
ficam cerca de 7 dB acima da trilha: o ganho é REF_N × 1,7, e a trilha e os efeitos abaixam 3,7 dB embaixo deles. Opcional:
`audio/vozes/0_abertura.mp3` com o narrador ("Os infectados não eram a única coisa nos caçando.", até uns 4 s), no silêncio do fim. Os tempos vão para
`audio/abertura.json`, que o `tools/srt.py` usa nas legendas. O primeiro plano do início original entra com um clarão.

## O final: "FIM DO EPISÓDIO 3" e o botão DEIXE O LIKE

O final da história é o original: a criatura seguindo os três, o corte para o preto e "FIM DO EPISÓDIO 3" (bloco 126,
agora em `cold.js`, começando no fim da pausa `g_final`). A pausa `g_card` passou de 2 s para 6,5 s e mantém o título.
Aos 0 s do `g_card` entra o
**botão DEIXE O LIKE** (`likeCTA`): uma pílula de vidro escuro no centro de baixo, que cresce com overshoot e tem um brilho
que passa. Aos 1,25 s o joinha "aperta": o círculo fica vermelho, solta um anel e faíscas, com o som de um pop. Ele fica
cerca de 6 s na tela. É só um elemento visual, não um botão de verdade.

## Abertura original: a voz da mãe sobre cortes rápidos

O usuário notou que a abertura muda de 11 s do Ep. 2 fazia as pessoas saírem do vídeo. Aqui a primeira coisa que se
ouve é a **voz gravada da Margaret**: "Ethan... se você estiver ouvindo isso, alguma coisa deu muito errado". Ela toca
sobre cinco cortes de imagens fortes do próprio episódio: o gravador no escuro, o rosto do Ethan chorando, a criatura
virando a cabeça, as três silhuetas e a foto da família (`TZ` em `shots1.js`). Cada corte tem um impacto, e um riser
leva ao título aos 6 s.

## Cenários 3D novos (`blender/`, bpy + Cycles)

| Script | Cenário | Câmeras |
|---|---|---|
| `set_district.py -- night` | a rua do caminhão logo depois do anoitecer, com a criatura no telhado (cena 1 e o final) | `n1_*` |
| `set_shelter.py` | o prédio dos sobreviventes por fora e por dentro (velas, mesa com o mapa) | `sh_*`, `si_*` |
| `set_narrow.py` | a rua estreita com os infectados parados e o prédio da criatura; atrás da câmera da viela, a porta de aço meio aberta da abertura fria | `nr_*` (`nr_side` e `nr_low` com `EXPN=-.9`) |
| `set_hospital.py` | o hospital por fora (chegada, passagem lateral, saída e o prédio em frente), o corredor e a sala de segurança (monitores, mesa com a gaveta aberta) | `hp_*`, `hc_*`, `hs_*` |

`blender/queue3.sh "night shelter narrow hospital"` renderiza um cenário por vez. A gaveta (`desk_drawer` em
`set_hospital.py`) fica aberta e virada para a sala, para a câmera `hs_drawer` ver o gravador e o cartão lá dentro.

## Planos e personagens (`engine/`)

- `shots1.js` (blocos 1 a 42), `shots2.js` (43 a 73), `shots3.js` (74 a 126), `gaps.js` (as 13 pausas).
- **Personagens novos:** Marcos (desconfiado, troca olhares com o Daniel) e Clara (séria, entrega o mapa). O Ethan, o Daniel,
  a Margaret e a família mantêm o desenho dos episódios anteriores. A criatura usa o `creature.js` do Ep. 2 sem mudanças.
- **Telas novas** (`ui3.js`): `gwtUI` (o computador do Projeto GWT: pasta, grade de fotos de vigilância, a foto da
  mesma criatura), `recUI` (o gravador tocando, com a onda da voz, a interferência e o LED que apaga), `mapPaperUI`
  (o mapa da Clara), `amberAlarm`/`amberWash` (o alarme âmbar pulsando a 1,2 Hz) e `darkness` (escuro com lanternas).
- **A mensagem da mãe:** a Margaret aparece em sépia (`~s`) na mesma sala de segurança, segurando o gravador, intercalada
  com closes do Ethan (`hs_face`). Há lágrimas, a foto da família e a interferência com estática que corta a imagem e a voz.
- **A criatura:** na cena 1 inclina a cabeça quando o Ethan se mexe ("estudando"); na rua estreita vira a cabeça em câmera
  lenta para o Ethan e some atrás do telhado; na saída do hospital são **três** criaturas que se levantam devagar; no fim,
  uma delas segue o trio pelo telhado e vira para a câmera antes do preto e da cartela **FIM DO EPISÓDIO 3**.
- **Closes na sala de segurança:** `hs_face` com o Ethan a ~2,2 m da câmera (`E_F`/`EF3` = [4,2, −0,5]) e zoom de 1,0 a 1,1.

## Movimento natural e suspense contínuo (PARTE 5)

Pedido do usuário: personagens mais vivos e algo novo a cada 30 a 45 s, **sem mudar a história, as falas nem os planos**.
Nenhum movimento é aleatório: cada um vem da voz (quem fala, palavras fortes, fim de frase) ou de um som da trilha.
Tudo fica em `engine/main.js` ("vida 2") e vale para o episódio inteiro (o Short não muda).

- **Mãos na fala** (`talkGest`): quem fala com os braços livres faz um gesto por bloco de fala. A frase escolhe o gesto
  (família, "preciso", "eu vou": mão no peito; pergunta: palmas abertas; "agora!", "cuidado": chama com a mão; "ninguém
  sabe", "dizem que": mão baixa). Os outros blocos alternam entre palma aberta, as duas mãos ou nenhum gesto. A mão sobe
  antes de cada palavra longa e desce nela, no ritmo da voz (`STRESS`, das palavras do `WORDS`). Com medo, o gesto é menor.
  Ninguém gesticula andando, sentado ou com as mãos ocupadas.
- **Olhares** (`gazeActs`): no mesmo plano, quem ouve vira os olhos e um pouco a cabeça para quem fala e acena de leve no
  fim das frases. Quem fala olha de relance para quem ouve. Assustado, o personagem só dá uma olhada e volta para a
  ameaça. `S.gaze = 0` desliga num plano.
- **Reação aos sons** (`REACT` e `react`): quem está em cena vira a cabeça e os olhos para o som, segura e volta devagar;
  andando, só a cabeça. Há também sustos novos no `STARTLE`.
- **Ganchos novos** (`HK` em `main.js`, com os mesmos tempos no `audio.py`): pequenos acontecimentos nos trechos mais
  calmos, coerentes com a história e sem ninguém novo em cena.
  - `HK.truck`, no bloco 32: enquanto a Clara diz que as pessoas são levadas, os faróis de um transporte passam lá fora.
    A luz entra pelas frestas das tábuas e corre pela parede do fundo (`truckLight` em `shots1.js`, raios do farol pelas
    frestas e desfoque num canvas pequeno), com o ronco do caminhão. Os sobreviventes olham para a janela.
  - `HK.clang`, no bloco 59: um estrondo de metal no fundo do corredor do hospital e a lâmpada apaga por um instante. No
    plano seguinte, os três olham para trás.
  - `HK.scrape`, no bloco 74: no escuro, batidas e um arranhar no forro. A lanterna do Marcos sobe até o teto e todos
    olham, mas não há nada.
  - A história já tinha uma novidade a cada 10 a 20 s (Marcos, Clara, o mapa, os olhares, a rua estreita, o Projeto GWT, a
    foto, a energia, o gravador, a voz da mãe, o alarme, as três criaturas). Os ganchos cobrem os trechos sem som novo.
- **Trilha de tensão na abertura** (`audio.py`, bloco do `g_cold`): ostinato de cordas graves em spiccato (`spic`, `ost`)
  no pulso da corrida e violinos em trêmulo (`trem`) num cluster dissonante que cresce. Há impactos graves de trailer
  (`braam`) quando a criatura aparece (3,0 s), aterrissa (4,45 s), na queda (8,98 s), na mordida (12,78 s) e no bote
  (19,25 s), e um tom que sobe acelerando a perseguição (`climb`). No chão, silêncio tenso com um harmônico agudo crescendo
  (`whine`) e o pulso grave do coração (`subp`). O arrasto leva o ostinato dobrado e corta seco. No fim, o ostinato acelera
  até o bote. A música do `g_cold` subiu de +5 para +6,5 dB (`GB`).

## Som (`audio.py` → `audio/mix_final.wav`)

- Efeitos novos: chiado de gravador, lâmpada fluorescente falhando, ventoinha, bipe de computador ligando, faíscas da
  bateria, teclado, queda de energia, alarme de dois tons (no mesmo ritmo da luz âmbar), aviso dos alto-falantes e velas.
- **Vozes:** a narração, o Ethan, o Marcos e a Clara ficam como vieram. O Daniel tem o timbre um pouco mais escuro (PSOLA,
  formantes ×0,95). A Margaret soa como **gravação** (banda de 280 a 3800 Hz, leve saturação, chiado) e falha na
  interferência (`gate`). A voz automática sai pelos **alto-falantes** (banda estreita, eco do corredor).
- **Trilha mais emocional que a do Ep. 2:** a trilha passa por um compressor (`comp`) para as cordas e o piano aparecerem,
  e não só os tambores, e fica cerca de 10 dB abaixo da voz. Em cinco trechos ela sobe de 3 a 4,5 dB: o abrigo, a
  mensagem da mãe (tema de piano e violoncelo), a decisão do Ethan, o tema da mãe que volta no fim e a promessa do Ethan.
  A música corta junto com a energia (`OFF_T`).

## Como gerar

```
/opt/zv/bin/python montar.py && /opt/zv/bin/python transcrever.py audio/narracao.wav medium pt
python3 blocos.py && python3 prep.py
NODE_PATH=$(npm root -g) node build.js
NODE_PATH=$(npm root -g) node pvt.js --blocks previa.jpg 1 42
NODE_PATH=$(npm root -g) node pvt.js --gaps previa_gaps.jpg .25,.75
/opt/zv/bin/python audio.py                   # audio/mix_final.wav (391,32 s)
rm -rf frames; NODE_PATH=$(npm root -g) node render.js 4 60 1440
ffmpeg -framerate 60 -i frames/%05d.jpg -i audio/mix_final.wav -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:v libx264 -preset medium -crf 23 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/zombie-ep3-pt.mp4
python3 tools/srt.py                          # out/zombie-ep3-pt_pt-BR.srt e out/zombie-ep3-pt_en.srt
```

Para cravar −14 LUFS sem estourar o pico, o áudio é refeito copiando o vídeo. Meça a mixagem com
`loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json` e aplique o ganho que falta antes de um limitador
(`aresample=192000,volume=GdB,alimiter=limit=0.62:level=0:attack=1:release=60,aresample=48000`). Meça de novo e corrija
o ganho até a saída limitada dar −14 sozinha (duas ou três voltas). Assim, os impactos graves da abertura não passam de
−3 dBFS depois do AAC. Na última versão: ganho 7,3 dB, −14,1 LUFS, pico −3,1 dBFS.

## Short vertical (1080x1920, 60 fps, 1:28)

`SH_SEGS` em `engine/short.js` (tempo da voz). O Short começa com o Daniel dizendo "Ethan... ela ainda está olhando para
nós", depois mostra a criatura que só observa, a cabeça que vira para o Ethan, o Projeto GWT e a foto da mesma criatura,
a energia que acaba, o gravador na gaveta e a mensagem da mãe ("estão aprendendo", "não deixe que levem sua família para
o laboratório"). Termina na pergunta **"Minha família está envolvida nisso?"**, seguida da cartela "O QUE VAI ACONTECER? /
ASSISTA AO EPISÓDIO COMPLETO". As identificações aparecem no início (ETHAN CARTER, Episódio 3) e na gravação (MARGARET,
a mãe do Ethan).

```
/opt/zv/bin/python tools/short_audio.py
rm -rf frames_short; NODE_PATH=$(npm root -g) node tools/short.js 4 60
ffmpeg -framerate 60 -i frames_short/%05d.jpg -i audio/short.wav -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/zombie-ep3-pt_short.mp4
NODE_PATH=$(npm root -g) node tools/thumb.js          # miniatura do episódio: out/zombie-ep3-pt_thumb.png
NODE_PATH=$(npm root -g) node tools/thumb_short.js    # capa do Short: out/zombie-ep3-pt_short_thumb.png
```

**Capas novas**, no estilo da capa do Ep. 2 ("NÃO CONFIE NELES!"), com o Ethan grande à esquerda, com medo. As duas versões saem do mesmo script (`LAYOUTS` em `tools/thumb2.js`); em cada uma, a horizontal é para o episódio
longo e a vertical para o Short e o trailer:

- **Versão 3 (a escolhida, `mae`), "MINHA MÃE ME DISSE ALGO...":** a mãe do Ethan (Margaret) com o gravador, chorando e olhando para ele, e a criatura
  enorme de frente (`drawCreatureFB`), curvada logo atrás dela com os braços em volta. Uma sombra escura em volta da mãe a
  separa do peito claro da criatura.
- **Versão 2 (`grupo`), "ELES ESCONDEM ALGO!":** os quatro sobreviventes do Ep. 3 (Marcos, Clara, o adolescente de capuz e o senhor do abrigo, que
  esconde uma pasta nas costas) e a criatura de lado, agachada no telhado.

O fundo é a rua estreita do episódio, com névoa, luz laranja atrás dos personagens e luz azul da lua. O texto fica embaixo na
horizontal e em cima na vertical, sempre longe dos rostos; na horizontal ele termina antes do canto de baixo à direita,
onde o YouTube põe a duração do vídeo. As capas antigas ("MINHA MÃE SABIA!") continuam em
`tools/thumb.js` e `tools/thumb_short.js`.

```
NODE_PATH=$(npm root -g) node tools/thumb2.js         # versão 3: out/zombie-ep3-pt_thumb3.png (1280x720) e out/zombie-ep3-pt_short_thumb3.png (1080x1920)
NODE_PATH=$(npm root -g) node tools/thumb2.js grupo   # versão 2: out/zombie-ep3-pt_thumb2.png e out/zombie-ep3-pt_short_thumb2.png
```

**Capa final "NÃO ESTAMOS SOZINHOS..." (`tools/thumb_mae.js`)**: é a versão 3 melhorada, sem mudar a ideia. As
entregas anteriores desta capa diziam "MINHA MÃE ESCONDIA ALGO..." e "MINHA MÃE ME DISSE ALGO..." (estão no histórico do git).

- **Ethan:** igual ao das capas anteriores.
- **A mãe:** maior e de frente, chorando, olhando para o Ethan. Tem olhos arregalados e marejados, lágrimas grandes com
  contorno e brilho, boca de choro aberta e reflexo nos óculos. A expressão `momFear` e esses detalhes do rosto entram por
  um gancho no `faceExtra`, só na página da capa; o motor não muda.
- **A criatura:** de frente (`drawCreatureFB`, a mesma anatomia), com o corpo na sombra e só o rosto claro. Tem borda de
  luz fria (lua) e laranja, e a boca reta, fria. Na horizontal ela se inclina por cima do ombro da mãe, e os três rostos
  formam um triângulo. Na vertical ela fica curvada logo acima da mãe, com os braços em volta.
- **Fundo:** mais desfocado e escuro, para ter menos detalhe e mais profundidade.
- **Texto:** em duas linhas, "NÃO ESTAMOS" em branco e "SOZINHOS..." em amarelo. Na horizontal ele começa no peito do Ethan (cobre
  o braço dobrado dele, que apareceria embaixo) e termina antes do
  canto da duração do vídeo.

A mãe e a criatura são posicionadas pelos olhos: um desenho de teste mede onde eles ficam.

```
NODE_PATH=$(npm root -g) node tools/thumb_mae.js   # out/zombie-ep3-pt_thumb_mae.png (1280x720) e out/zombie-ep3-pt_short_thumb_mae.png (1080x1920)
```

## Trailer promocional vertical (1080x1920, 60 fps, 51 s)

Não é um resumo: são cenas curtas do próprio episódio, sempre na velocidade normal, cortadas nos silêncios da narração
(conferidos no áudio da voz, não só nos tempos do Whisper). A lista de trechos fica em `TRL` no `engine/trailer.js`; o
`tools/trailer_audio.py` lê a mesma lista. Partes:

| Tempo | Parte | Cenas |
|---|---|---|
| 0–4 s | Gancho | a criatura no telhado vira a cabeça ("De repente, a criatura virou a cabeça"), os olhos dela de perto com o braam, corte no preto |
| 4–18,6 s | A criatura e o mistério | "Apenas observava...", "todos olhando na mesma direção", "A criatura recuou... os outros infectados começaram a segui-la", Daniel: "Acho que aquela coisa consegue influenciar os outros" |
| 18,6–33,5 s | Projeto GWT | a pasta "PROJETO GWT / REGISTROS DE OBSERVAÇÃO", as câmeras (sem fala, com cliques), a foto OBSERVAÇÃO 014, Marcos: "Então eles já conheciam essa coisa", Daniel: "Esse hospital estava envolvido no projeto" |
| 33,5–43,5 s | Suspense final | "mas a energia acabou" (a tela congela no preto), o quarto escuro com o arranhado no teto, as duas silhuetas atrás dela, Marcos: "Ethan, estamos cercados?", corte seco no silêncio e os olhos brilhando no escuro |
| 43,5–51 s | Chamada | o Ethan assustado, texto "EPISÓDIO 3 / COMPLETO / NO CANAL!" entrando linha por linha, com um golpe em cada linha |

Ficam de fora as revelações grandes: a mensagem da mãe, a família, o laboratório e "estão aprendendo".

Como funciona o quadro: `CAMMOD` (gancho em `drawShot`, `engine/main.js`) troca o zoom e o centro da câmera do plano,
então nos planos da criatura o zoom é de câmera e os bonecos saem nítidos. O ponto seguido (`cam.f` no início, `cam.f1` no
fim) é medido na tela original. Os outros trechos usam recorte (`x`, `y`, `z`). `hold` congela a história num instante e
deixa o relógio correr (o Ethan da chamada respira e pisca). As telas do computador usam `z` < 1 (a tela inteira com
faixas pretas) e ficam sem legenda, porque a tela já mostra o texto falado.

Som: voz, efeitos e ambiência do episódio vêm das trilhas separadas do `audio.py` (`STEMS=...`); a música do episódio não
entra. A trilha nova (gancho, ostinato do mistério, tique-taque e falhas de tela no GWT, queda de energia, o coração no
escuro, braam nas silhuetas, corte seco no silêncio, golpes no texto final) fica cerca de 10 dB abaixo da voz.

**Narração da chamada final:** "Mas isso é só o começo... Descubra o que acontece no Episódio 3 completo!", voz Will do
ElevenLabs, em `audio/vozes/0_trailer_cta.mp3`. O `trailer_audio.py` encaixa sozinho quando o arquivo existe (tira o
silêncio das pontas, iguala o volume com a voz do episódio e abaixa a trilha por baixo dela).

```
STEMS=audio/stems.npz /opt/zv/bin/python audio.py      # trilhas separadas do episódio (cerca de 1 GB, não versionado)
TR_STEMS=audio/stems.npz /opt/zv/bin/python tools/trailer_audio.py   # -> audio/trailer.wav
NODE_PATH=$(npm root -g) node tools/trailer.js --pv /tmp/pv 0.5 3 20 45     # prévia de alguns instantes
rm -rf frames_trailer; NODE_PATH=$(npm root -g) node tools/trailer.js 4 60  # cerca de 25 min
ffmpeg -framerate 60 -i frames_trailer/%05d.jpg -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p video.mp4
```

O áudio vai para −14 LUFS do mesmo jeito do episódio (ganho antes do limitador até a saída limitada dar −14) e entra no
MP4 com `-c:v copy`: `out/zombie-ep3-pt_trailer.mp4`.
