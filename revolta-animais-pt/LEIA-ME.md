# Como Sobreviver a uma Cidade Onde os Animais Decidem se Vingar dos Humanos?

Episódio em português do Brasil, comédia e sobrevivência: o Itham esquece a comida do gato Maranhão, que foge de casa
e jura vingança contra os humanos. Com a Júlia (a cobra do Seu Zé, que morde a bunda do dono no banheiro da loja), um
elefante, uma onça e um papagaio, ele invade a prefeitura e prende o prefeito. O Itham, o Seu Zé e o Gustavo reúnem os
moradores para a batalha final, que termina num acordo. Itham, Gustavo e Seu Zé são os do `supermercado-100dias-pt`.

## Estado

**Episódio completo.** 7:42 (voz de 6:56 e 46 s de cenas sem fala), 2560x1440, 60 fps, −14 LUFS; Short de 1:28;
legendas pt-BR e en; capas 16:9 e vertical; `PUBLICACAO.md` com título, descrição, capítulos e tags.

## Fluxo (comandos completos)

1. **Vozes:** 10 MP3 do ElevenLabs, um por personagem, em `audio/vozes/` (o narrador em duas partes).
   `/opt/zv/bin/python tools/conferir_vozes.py` (transcreve e confere cada fala; cache `.json` ao lado do MP3) e
   `/opt/zv/bin/python montar.py` → `audio/narracao.wav`, `audio/linhas.json` e `audio/transcricao.json`.
2. **Tempos:** `gaps.json` (as 19 pausas sem fala, com nome) e `/opt/zv/bin/python prep.py` → `engine/data.js`
   (falas, palavras com tempo, pausas e a câmera de cada cenário, `PLCAM`). **Rode o `prep.py` de novo sempre que
   renderizar ou acrescentar um cenário:** sem a entrada no `PLCAM`, os bonecos daquele cenário ficam invisíveis.
3. **Cenários 3D toon** (o estilo do supermercado: `blender/toon.py`, contorno do Freestyle):
   - `blender/set_animais.py`: a praça da prefeitura (`ep_*` na abertura, ao pôr do sol e com entulho; `pr_*` de dia;
     `pt_*` = `pr_*` à tarde, com `RENAME=pr_:pt_`), o saguão (`pf_*`), o gabinete (`gb_*`), a sala do Seu Zé
     (`ze_*`), o banheiro da loja (`bn_*`) e o beco (`bc_*`).
     `HORA=dia|tarde [RENAME=pr_:pt_] [RES=640x360 SAMP=6] /opt/zv/bin/python blender/set_animais.py -- cam1 cam2`
   - `blender/set_casas.py`: a cozinha do Itham (`ca_*`), a mesma casa no final com a cama nova, o pote cheio e os
     petiscos (`FINAL=1`, `caf_*`) e a rua (`rd_*`). A loja do Itham (`mk_*`) reaproveita os cenários do supermercado.
   - `RES=640x360 SAMP=6` faz uma versão rápida para testar os planos; depois renderize de novo em tamanho cheio
     (confira com o PIL que todo `plates/*_A.jpg` tem pelo menos 2000 px de largura).
   - O chão de cada cenário vai para `plates/ground.json`; `python3 tools/ground_js.py` → `engine/ground.js`.
4. **Animação** (`engine/`, mesmo motor do supermercado e da seca):
   - `rig6.js`: os animais e o prefeito. `MAR` (gato; modos `sit`, `walk`, `up`, `lie`, `jump`; `red` = olhos
     vermelhos), `JUL` (cobra com laço rosa; `coil`, `slither`, `wrap`, `path`), `ELF` (elefante), `ONC_` (onça;
     `crouch`, `leap`, `sit`, `walk`), `PAPA` (papagaio; `perch`, `fly`). Folha de referência em `docs/personagens.png`.
   - `animais.js`: o elenco humano (`IT`, `GU`, `ZE`, `PRF`), o fogo da revolta (`fireFX`, `rageLight`), o sol da
     abertura (`bigSun`), o rebobinar, o balão de pensamento e os zooms das piadas (`PUNCH_EP`).
   - `cena1.js` a `cena8.js`: um arquivo por cena do roteiro. As falas usam `S(t0, plano)`; as pausas, `GSH[id]`.
     Todos os arquivos dividem o mesmo escopo global: não repita nomes (por isso `BT_IT` na cena 7, e não `B_IT`).
   - `NODE_PATH=$(npm root -g) node build.js` → `story.html`. Prévia: `node pvt.js saida.jpg 410 413.8 ...`
     (instantes no tempo do **episódio**, com as pausas) ou `g:g_invade:.6` (um instante dentro de uma pausa).
5. **Som:** `NODE_PATH=$(npm root -g) node tools/eventos.js 12` → `audio/eventos.json` (cortes com o cenário,
   onomatopeias e balões; uns 10 min) e `STEMS=1 /opt/zv/bin/python audio.py` → `audio/mix_final.wav` e
   `audio/stem_*.wav` (uns 2 min).
   - Efeitos novos em `tools/sfx_ani.py`: barrito, rugido, sibilo, asas, grasnado, pisada do elefante, fogo, slurp,
     mastigar, multidão (vivas, pânico, grito de guerra), vassourada, rebobinar e parada de fita.
   - Trilha: `epico` (abertura, o exército e a carga da batalha) e `marcha` (o prefeito) são novas; o resto vem do
     `tools/sfx.py` (vilão, tensão, comédia, perseguição, romance, novela, triunfo e ninar). A tabela `PLANO` do
     `audio.py` escolhe o tema de cada trecho. O romance do Gustavo para seco quando o Itham grita (`cut()`).
   - A voz da Júlia fica abafada atrás da porta (falas 17 e 19); as falas 0 e 1 têm um pouco de eco de praça. O
     papagaio e o elefante já têm voz própria do ElevenLabs e não passam por PSOLA.
   - Níveis como no supermercado e na seca: trilha 15 LU e efeitos 8 LU abaixo da voz (`GM=.33`, `GF=.62`); o
     ambiente fica em `GA=.9`. Para conferir: ebur128 em cada `audio/stem_*.wav`.
6. **Render:** `NODE_PATH=$(npm root -g) setsid nohup node render.js 4 60 1440 > out/render.log 2>&1 &` → `frames/`
   (27.714 quadros, cerca de 1h10 com 4 processos).
7. **MP4:** `bash tools/codificar.sh` → `out/revolta-animais_2k.mp4` (6 Mb/s, uns 360 MB) e
   `out/revolta-animais_1080p.mp4` (3,5 Mb/s, uns 215 MB), os dois abaixo do limite de 400 MB do chat. Ficaram
   com 358 MB e 214 MB, −13,8 LUFS. Se o container reiniciar no meio, os registros da 1ª passada continuam em
   `/tmp/tmp.*/` (`2k-0.log`, `1080p-0.log` e os `.mbtree`): rode só a 2ª passada do `enc()` com `-passlogfile` apontando
   para eles, sem refazer a 1ª.
8. **Legendas:** `python3 tools/srt.py` → `out/revolta-animais_pt-BR.srt` e `out/revolta-animais_en.srt` (o inglês
   vem de `legendas_en.json`, uma frase por fala).
9. **Short** (1:28): lista de edição `SH_EDL` em `engine/short.js`: o "MIAAAU! CADÊ MINHA COMIDA?!", o fogo, a
   mordida, o exército, o "meu xuxu", o papagaio que erra a ordem e o "ESPERE!"; termina na pergunta do Maranhão e na
   cartela "SERÁ QUE ELE VAI ACEITAR?". O enquadramento vertical segue também os bichos (o gato pesa mais).
   `/opt/zv/bin/python tools/short_audio.py` → `audio/short.wav`; `NODE_PATH=$(npm root -g) node tools/short.js 4 60`
   → `frames_short/`; prévia com `node tools/short_prev.js saida.jpg 1 4 8 ...`; o ffmpeg é o do LEIA-ME da seca
   (`-af "loudnorm=I=-14:TP=-1.5"`) → `out/revolta-animais_short.mp4`. O loudnorm sozinho deixou o Short em −15 LUFS: a faixa
   foi trocada (`-map 0:v -c:v copy`) com `loudnorm=I=-14:TP=-1.5,volume=1.1dB,alimiter=limit=0.84` e ficou em −14,0.
10. **Capas:** `NODE_PATH=$(npm root -g) node tools/capa.js` → `out/revolta-animais_capa.png` (1280x720) e
    `out/revolta-animais_capa_vertical.png` (1080x1920), com cópias em `docs/`. São desenhadas com o próprio motor
    (`drawShot` no cenário `ca_coz`): o Maranhão enorme, de olhos vermelhos e punho erguido, o fogo da raiva atrás e
    o Itham apavorado; texto "OS ANIMAIS QUEREM / VINGANÇA!" em Anton, com "VINGANÇA!" em amarelo.

## Pedidos do usuário que valem para o episódio inteiro

- **Abertura épica só na cena 1.** O usuário mandou como referência um quadrinho de dois lutadores voando um contra o
  outro na frente de um sol enorme, com a câmera baixa olhando para o céu e pedras voando. Dele só veio a composição:
  o sol gigante entre os dois, a onça subindo da esquerda com as garras abertas e o Itham descendo da direita com o
  punho na frente, a praça destruída embaixo. A imagem dele **não** fica no repositório (tem direitos autorais).
  Depois do salto, o quadro congela, a câmera sobe, tudo rebobina e entra "ALGUMAS HORAS ANTES...".
- **Olhos vermelhos e fogo só na revolta da cena 2**, do "MIAAAU!" até "OS HUMANOS VÃO PAGAR POR ISSO!".
- **Nada de linhas de quadrinho** (velocidade ou susto) por cima dos personagens: no lugar, vento, poeira e pedras.
- **A Júlia fica presa num cômodo** (não existe cadeia), com a chave em cima do sofá. Ela morde o Seu Zé no banheiro e
  foge pelo ralo.
- Nenhuma fala cortada ou fora de ordem, nenhum bicho inventado, ninguém parado, transições suaves.

## Decisões do roteiro

- **Nenhuma fala nova e nenhuma cortada.** A única troca é "uma cadela" por "uma cobra" no narrador da cena 3, porque
  o usuário confirmou que a Júlia é a cobra do Seu Zé.
- **Cobra, não cabra:** o pedido de produção diz "Não transforme a cabra em cobra", mas foi escrito para a primeira
  versão; a versão corrigida e o usuário dizem cobra.
- **Final:** o da versão corrigida ("CALMA, PAPAGAIO! ISSO FICA PARA AMANHÃ!" e o narrador fechando), com a surpresa
  no rosto do Maranhão, depois a cara cansada, o sono e o olho que abre com um sorrisinho no "pelo menos por enquanto".

## Arquivos

| Arquivo | O que é |
|---|---|
| `roteiro_original.txt` | A história do usuário (versão corrigida), sem mudanças. |
| `pedido_animacao.txt` | O pedido de produção do usuário, sem mudanças (escrito para a primeira versão da história). |
| `roteiro_pt-BR.md` | O roteiro adaptado: as falas com nota de emoção e as descrições de tela. **É a base de tudo.** |
| `vozes_elevenlabs.md`, `textos_elevenlabs/` | O que foi entregue ao usuário para gravar: um texto por voz. |
| `papagaio_elevenlabs.txt` | A descrição para criar a voz do papagaio no ElevenLabs. |
| `tools/vozes.py` | Gera o `vozes_elevenlabs.md` e os textos a partir do roteiro. |
| `gaps.json` | As pausas sem fala (nome, depois de qual palavra, duração). |
| `legendas_en.json` | A tradução em inglês, uma frase por fala, para o `tools/srt.py`. |
| `PUBLICACAO.md` | Título, descrição, capítulos, tags e o passo a passo do Short. |
