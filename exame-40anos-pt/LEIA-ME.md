# 40 Anos e uma Missão Impossível: Sobreviva ao Exame!

Episódio em português do Brasil, comédia: o Itham faz 40 anos e descobre que hoje é o dia do exame de próstata. Ele foge
pela janela com uma mochila e três pães, e o médico (animado demais) aparece em todo lugar: no carro preto, dentro do
caminhão de mudanças ("SURPRESAAAA!") e na frente da clínica. Depois do exame (que nunca aparece: a câmera fica do lado
de fora da porta do CONSULTÓRIO), vem o plot twist: o sogro também tem 40 anos, e o Itham já marcou a consulta dele.
O Itham é o mesmo do `supermercado-100dias-pt` e da `revolta-animais-pt`; o estilo e o motor são os da revolta.

## Estado

**Episódio completo.** 2:58 (voz de 2:28 e 29,5 s de cenas sem fala), 2560x1440, 60 fps, −14 LUFS; Short de 1:27;
legendas en e pt-BR; capas 16:9 e vertical; `PUBLICACAO.md` com título, descrição, capítulos e tags (em inglês, para
o público dos EUA, com a tradução em português).

## Fluxo (comandos completos)

1. **Vozes:** 6 MP3 do ElevenLabs, um por personagem, em `audio/vozes/` (narrador, Itham, sogro, médico, feirante e
   motorista). `/opt/zv/bin/python tools/conferir_vozes.py` confere cada fala e `/opt/zv/bin/python montar.py` →
   `audio/narracao.wav` (148,3 s, 42 falas), `audio/linhas.json` e `audio/transcricao.json`. Os gritos longos
   ("MALDITOOOO!", "SURPRESAAAA!", "ITHAAAAAM!") são comparados sem as letras repetidas (`nrm`/`ALIAS` no `montar.py`).
2. **Tempos:** `gaps.json` (13 pausas sem fala, com nome: `g_open`, `g_janela`, `g_feira`, `g_entra`, `g_abre`,
   `g_ladeira`, `g_cai`, `g_clinica`, `g_fecha`, `g_silencio`, `g_pausa`, `g_corre`, `g_fim`) e
   `/opt/zv/bin/python prep.py` → `engine/data.js`. **Rode o `prep.py` de novo sempre que renderizar um cenário**
   (sem a entrada no `PLCAM`, os bonecos daquele cenário ficam invisíveis).
3. **Cenários 3D toon** (`blender/toon.py`, contorno do Freestyle):
   - `blender/set_exame.py`: a sala de espera da clínica (`cl_porta`, `cl_espera`, `cl_sogro`; a porta do consultório
     em x 3,2), o consultório (`cs_wide`, `cs_mesa`, `cs_quadro`, `cs_porta`), a feira (`fe_wide`, `fe_side`, `fe_rev`),
     a ladeira com o caminhão, a piscina do clube e o ônibus (`lb_truck`, `lb_top`, `lb_side`, `lb_pool`), o ônibus por
     dentro (`on_int`, `on_mot`), a fachada da clínica (`fc_ext`) e o baú do caminhão por dentro (`tk_in`, `tk_door`).
     Os ônibus de fora são sprites (`*_bus.png`, `*_bus2.png`) para poderem andar.
   - `blender/set_casas.py`: a cozinha da festa (`ca_coz`, `ca_jan`) e a rua com o carro preto do médico (`rd_casa`; o
     carro está na faixa de perto, em y 1,9, para a janela dele ficar junto da calçada).
   - `[RES=640x360 SAMP=6] /opt/zv/bin/python blender/set_exame.py -- cam1 cam2` (só as câmeras pedidas); depois
     `python3 tools/ground_js.py` → `engine/ground.js`. Os dois scripts juntos levam uns 25 min em tamanho cheio.
4. **Animação** (`engine/`, o mesmo motor da revolta):
   - `exame.js`: o elenco novo (sogro, médico de jaleco e estetoscópio, feirante, motorista, paciente, recepcionista),
     os chapéus de festa (`hat` 1 a 3), as expressões `mania`, `horror`, `smirk` e `dazed`, e os objetos da história:
     telefone, bolo e balões, a ficha no tablet, a bicicleta de lado e de frente, as melancias, o carrinho de lado e de
     costas, as portas do baú (`truckDoors`, desenhadas atrás dos bonecos), o clarão da porta, o confete, a porta do
     consultório que treme com os gritos (`doorShake`, pelo volume de cada fala) e as cartelas de título e de fim.
   - `cena1.js` a `cena5.js`: um arquivo por cena do roteiro. As falas usam `S(t0, plano)`; as pausas, `GSH[id]`.
     Todos dividem o mesmo escopo global; `python3 tools/dups.py` acha nomes repetidos.
   - `NODE_PATH=$(npm root -g) node build.js` → `story.html`. Prévia: `node pvt.js saida.jpg n63.8 g:g_abre:.5 120`
     (`n` = tempo da narração; `g:` = dentro de uma pausa; número puro = tempo do episódio).
5. **Som:** `NODE_PATH=$(npm root -g) node tools/eventos.js 12` → `audio/eventos.json` (cortes, onomatopeias) e
   `audio/tempos.json` (os instantes das cenas, `T_*`, e os zooms `PUNCH_EP`, lidos direto do motor); depois
   `STEMS=1 /opt/zv/bin/python audio.py` → `audio/mix_final.wav` e `audio/stem_*.wav` (uns 2 min).
   - Trilha da tabela `PLANO`: perseguição nos lampejos e nas fugas, comédia na festa, tensão no telefonema e na porta
     do baú, vilão no médico, fanfarra no "SURPRESAAAA!", heroica no "coragem!", musiquinha de sala de espera
     (`espera`) no "Alguns instantes depois..." e a música para seca em cada grito (`cut()`).
   - Efeitos novos no próprio `audio.py`: pneu cantando (`freio`), campainha da bicicleta, língua de sogra, tubo de
     confete, carrinho chacoalhando ladeira abaixo (`chocalho`), freio a ar do ônibus e a respiração funda.
   - As falas 30 a 32 ficam abafadas atrás da porta (`abafada`), com as pancadas e a placa chacoalhando no ritmo dos
     gritos; a fala 4 tem banda de telefone; a sala de espera tem um pouco de eco.
   - Níveis: trilha 13 dB abaixo da voz (`GM=.33`), efeitos um pouco mais altos que na revolta (`GF=.85`, é pastelão)
     e ambiente em `GA=.9`.
6. **Render:** `NODE_PATH=$(npm root -g) setsid nohup node render.js 4 60 1440 > out/render.log 2>&1 &` → `frames/`
   (10.670 quadros, uns 40 min com 4 processos).
7. **MP4:** `bash tools/codificar.sh` → `out/exame-40anos_2k.mp4` (12 Mb/s, o episódio é curto) e
   `out/exame-40anos_1080p.mp4` (6,5 Mb/s), os dois abaixo do limite de 400 MB do chat.
8. **Legendas:** `python3 tools/srt.py` → `out/exame-40anos_pt-BR.srt` e `out/exame-40anos_en.srt` (o inglês vem de
   `legendas_en.json`, uma frase por fala).
9. **Short** (1:27): `SH_EDL` em `engine/short.js`: a festa e o exame marcado, o telefonema, a fuga, o carro preto,
   o caminhão com a surpresa, o carrinho e o ônibus; termina na porta do consultório ("MALDITOOOO!", com o quadro
   inteiro para a porta tremendo aparecer) e na cartela "O QUE ACONTECEU LÁ DENTRO?". O plot twist fica só no episódio.
   `/opt/zv/bin/python tools/short_audio.py` → `audio/short.wav`; `NODE_PATH=$(npm root -g) node tools/short.js 4 60`
   → `frames_short/`; prévia com `node tools/short_prev.js saida.jpg 1 4 8 ...`; o ffmpeg é o do LEIA-ME da seca com
   `-af "loudnorm=I=-14:TP=-1.5"` → `out/exame-40anos_short.mp4`. Com o ganho do revolta ficou alto (−12,6 LUFS): a faixa foi trocada (`-map 0:v -c:v copy`) com `loudnorm=I=-14:TP=-1.5,volume=0.9dB,alimiter=limit=0.84` e ficou em −14,1. O episódio ficou em −13,9 LUFS (2K com 269 MB e 1080p com 148 MB).
10. **Capas:** `NODE_PATH=$(npm root -g) node tools/capa.js` → `out/exame-40anos_capa.png` (1280x720) e
    `out/exame-40anos_capa_vertical.png` (1080x1920), com cópias em `docs/`. Feitas com o próprio motor (`drawShot` no
    cenário `cl_porta`): o Itham enorme, de chapéu de festa, apavorado e chorando; a porta do CONSULTÓRIO no meio; o
    médico com chapéu de festa, língua de sogra e o sorriso maníaco. Texto "SOBREVIVA AO / EXAME!" em Anton.

## Pedidos do usuário que valem para o episódio inteiro

- **"Igual à anterior do Gustavo e do Itham":** o estilo toon, o motor e uma voz do ElevenLabs por personagem, como na
  `revolta-animais-pt`.
- **O exame não aparece.** A câmera fica do lado de fora da porta fechada com a placa "CONSULTÓRIO"; zoom rápido na
  porta, a porta treme com os gritos e há uma pausa cômica antes de o Itham sair cambaleando.
- **A fala do grito é a do roteiro**, não a do pedido de produção: "MALDITOOOO! ISSO É PIOR DO QUE EU PENSAVAAAAAAA!".
- Todas as falas, nenhuma inventada; ninguém parado; cada acontecimento com o seu visual; perseguições caóticas, com
  efeitos cômicos e música de suspense.
- **Formato:** o pedido de produção falava em vídeo vertical de uns 2 min; ficou como os episódios anteriores (16:9
  de 2:58 mais um Short vertical de 1:27).

## Acréscimos visuais (sem fala nova)

A festa na cozinha (bolo, balões, faixa "FELIZ 40 ANOS!", chapéus), a ficha do Itham no tablet do médico ("EU TENHO
SEUS DADOS NO SISTEMA!"), o médico de óculos escuros saindo pela janela do carro, a bicicleta de frente pela feira, o
confete e a língua de sogra no "SURPRESAAAA!", o paciente da sala de espera que foge assustado
com os gritos, o passarinho na janela ("piu!") no silêncio constrangedor, e a cartela "TEMPORADA 2 / SOBREVIVENDO AO
SOGRO NO CONSULTÓRIO / EM BREVE...".

## Arquivos

| Arquivo | O que é |
|---|---|
| `roteiro_original.txt` | A história do usuário, sem mudanças. |
| `pedido_animacao.txt` | O pedido de produção do usuário, sem mudanças. |
| `roteiro_pt-BR.md` | O roteiro adaptado: as falas, por personagem, e as descrições de tela. **É a base de tudo.** |
| `tools/vozes.py` | Gera os textos de cada voz para colar no ElevenLabs a partir do roteiro. |
| `gaps.json` | As pausas sem fala (nome, depois de qual palavra, duração). |
| `legendas_en.json` | A tradução em inglês, uma frase por fala, para o `tools/srt.py`. |
| `PUBLICACAO.md` | Título, descrição, capítulos, tags e o passo a passo do Short. |
