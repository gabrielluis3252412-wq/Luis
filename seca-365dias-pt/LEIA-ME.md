# 365 Dias Sem Chuva — Sobrevivendo no Nordeste

Episódio em português do Brasil: Gabriel, a mãe Dona Lúcia e o vizinho Seu Zé atravessam um ano inteiro de seca, de
Santa Esperança até o povoado de Lagoa Nova (Antônio), no interior da Paraíba. Sobrevivência, drama e humor
nordestino.

## Estado

**Episódio completo:** 13:47 (voz de 10:42 mais as pausas), 2560x1440 a 60 fps, com Short vertical de 1:26, legendas
pt-BR e inglês, duas capas e `PUBLICACAO.md`.

Vozes (todas em `audio/vozes/`, conferidas com o Whisper pelo `tools/conferir_vozes.py`; o `.json` ao lado de cada MP3
é o cache da transcrição):

| Arquivo | Voz |
|---|---|
| `1_narrador.mp3` | Will - Slow, Confident and Distant (eleven v4) |
| `2_gabriel.mp3` | Will - Deep, Smooth and Affectionate (eleven v4) |
| `3_dona_lucia.mp3` | Raquel |
| `4_seu_ze_parte1.mp3` e `4_seu_ze_parte2.mp3` | voz "1" (eleven v4), tom alto (~275 Hz) |
| `5_antonio.mp3` | Fernando Borges |
| `6_reporter.mp3` | Sergio (repórter da TV e locutor do rádio; o `audio.py` põe o filtro de TV ou de rádio) |
| `7_morador.mp3` | Davi |
| `8_comerciante.mp3` | Diego |

## Como foi feito (comandos na ordem)

1. **Voz:** `/opt/zv/bin/python tools/conferir_vozes.py audio/vozes/*.mp3` (transcreve cada MP3 com o Whisper e guarda o `.json` ao
   lado) e `/opt/zv/bin/python montar.py` → `audio/narracao.wav`, `audio/linhas.json` (cada fala achada no arquivo da
   sua voz e cortada no silêncio) e `audio/transcricao.json` (as palavras com tempo no áudio montado).
2. **Cenários 3D** (`bpy` 5.3 no Python, Cycles, estilo toon com Freestyle, peças em `blender/ne.py`):
   - Santa Esperança: `CID=1|2|3 /opt/zv/bin/python blender/set_cidade.py -- cam1 cam2 ...` (1 verde, 2 seco,
     3 abandonada).
   - Lagoa Nova e a estrada: `LG=1|2|3|4 /opt/zv/bin/python blender/set_lagoa.py -- ...` (1 chegada, 2 seco, 3 fim de
     tarde do Dia 364, 4 chuva do Dia 365: céu nublado e chão molhado, `EXPO` padrão −0,65).
   - Variáveis: `RES`, `SAMP`, `PLATES_OUT`, `EXPO`, `WS`. Cada câmera gera `plates/NOME_A.jpg`, `_B.png` (primeiro
     plano, quando há) e `NOME.json`. O poço (`l2_pocodent`) tem um furo de verdade no terreiro (booleano).
3. **Tempos:** `gaps.json` (pausas: `L41` = antes da fala 41, `E43` = depois da 43) e `python3 prep.py` →
   `engine/data.js`. Os relógios: T (voz) e τ (episódio); `tinv(T)` e `tmap(τ)`.
4. **Animação:** `engine/` (motor do supermercado) com `seca.js` (efeitos: sol, calor, poeira, chuva, folhinha do dia),
   `elenco.js` (atalhos `GB`, `LC`, `ZE`, `AT`, `CAM`, `WK`), `abertura.js` (prévia de 19 s com as vozes originais e o
   título), `parte1.js` … `parte5.js` (um plano por fala, `GSH` para as pausas) e `polish.js` (`PUNCH_SECA`: zooms nas
   piadas). `node build.js` → `story.html`.
5. **Conferir:** `node pvt.js prev.jpg n104.2 g:g_carro:2.5 ...` (n = instante da voz; g = pausa e segundos dentro
   dela). Oclusão com profundidade: `occ: occDepth(plano, [[x0, x1, y0, y1, z0, z1]])` (o sofá com lençol do
   `c3_sala`).
6. **Som:** `node tools/eventos.js` → `audio/eventos.json` (cortes, onomatopeias e folhinhas: uns 10 min) e
   `STEMS=1 /opt/zv/bin/python audio.py` → `audio/mix_final.wav` e `audio/stem_*.wav`. Trilha nordestina sintetizada em
   `tools/sfx_ne.py` (baião, xote, sertão, tensão, noite, forró da chuva, tema), escolhida por dia na tabela `PLANO` do
   `audio.py`. Níveis: trilha 15 LU e efeitos 8 LU abaixo da voz (`GM=.33`, `GF=.62`, `GA=.6`), como no supermercado.
7. **Render:** `NODE_PATH=$(npm root -g) node render.js 4 60 1440` → `frames/` (49.643 quadros, uns 19 GB, cerca de
   2 h com 4 processos). Rode com `setsid nohup` para passar do limite de 2 h das tarefas em segundo plano.
8. **MP4:** `bash tools/codificar.sh` → `out/seca-365dias_2k.mp4` (353 MB) e `out/seca-365dias_1080p.mp4` (280 MB),
   os dois em −14,1 LUFS, cerca de 1h15 com 4 núcleos. O ganho depois do loudnorm é `GANHO=3.6` (com 1,5 o som ficou
   em −15,3 LUFS). Para mudar só o som, refaça o `out/som_publicado.m4a` e troque a faixa com
   `ffmpeg -i video.mp4 -i out/som_publicado.m4a -map 0:v -map 1:a -c copy`, sem codificar o vídeo de novo.
9. **Legendas:** `python3 tools/srt.py` → `out/seca-365dias_pt-BR.srt` e `out/seca-365dias_en.srt` (o inglês vem de
   `legendas_en.json`, uma frase por fala; as falas da prévia também entram).
10. **Short** (1:26, as piadas do Seu Zé dia a dia, do "forno" do Dia 1 ao pedido a São Pedro do Dia 364; termina em
    "SERÁ QUE A CHUVA VEM?" sem mostrar a chuva): lista de edição `SH_EDL` em `engine/short.js` (título fixo
    "365 DIAS SEM CHUVA", selo do dia de cada trecho, zooms nas piadas, etiquetas do Seu Zé, Gabriel e Antônio).
    `/opt/zv/bin/python tools/short_audio.py` → `audio/short.wav` (trovão longe na cartela),
    `NODE_PATH=$(npm root -g) node tools/short.js 4 60` → `frames_short/`, e o ffmpeg:
    `-framerate 60 -i frames_short/%05d.jpg -i audio/short.wav -c:v libx264 -preset slow -crf 18 -refs 4
    -pix_fmt yuv420p -af "loudnorm=I=-14:TP=-1.5" -c:a aac -b:a 192k -ar 48000` → `out/seca-365dias_short.mp4`
    (58 MB, −14,1 LUFS; o render dos quadros leva uns 13 min).
11. **Capas** "DIA 1 x 1 ANO DEPOIS", em 2D: `NODE_PATH=$(npm root -g) node tools/capa.js` → `out/` e `docs/capa*.jpg`.
    O fundo é desenhado no próprio script, em cores chapadas com contorno escuro: o mesmo rio do sertão dos dois lados
    do corte diagonal.
    - **Dia 1:** céu azul com nuvens, morros e árvores verdes, rio azul com ondinhas, peixe pulando, barco boiando,
      capim, flores e taboas.
    - **Um ano depois:** céu laranja, sol forte, ar tremendo, árvores secas e mandacaru, leito rachado, o barco encalhado
      e um esqueleto de peixe.
    - **Personagens:** são os do motor (`drawChar`). O Gabriel e o Seu Zé ficam na beira, felizes no Dia 1 (o Zé rindo
      de braços abertos) e tristes e suados um ano depois (o Zé chorando), com gotas de suor grandes desenhadas por cima.
    - **Vertical:** um lado em cima do outro.
12. **Versão do Kwai** (4:56, vertical, a história inteira em menos de 5 minutos): é o mesmo motor do Short com outra lista
    de edição, `engine/kwai.js`. Tem 23 trechos com cortes nos silêncios entre as falas. Abre com o grito da fila do
    Dia 45 (o gancho da prévia) e vai do Dia 1 até a chuva do Dia 365. O selo do dia só pula quando o dia muda e o fim
    tem "SIGA PARA MAIS!". Som: `/opt/zv/bin/python tools/kwai_audio.py` → `audio/kwai.wav`, com a trilha cruzando em
    0,3 s nos cortes. Quadros: `NODE_PATH=$(npm root -g) SH_JS=engine/kwai.js SH_DIR=frames_kwai node tools/short.js 4 60`
    (17.740 quadros, uns 45 min, uns 5 GB). Prévia: `SH_JS=engine/kwai.js node tools/short_prev.js saida.jpg 0.6 30 ...`.
    O ffmpeg é o do Short com `-crf 20 -maxrate 9M -bufsize 18M -level 4.2` → `out/seca-365dias_kwai.mp4`
    (144 MB). O loudnorm sozinho deu −14,7 LUFS; o som publicado leva mais `volume=1dB` e o limitador do
    `codificar.sh` (−14,0), trocado no MP4 com `-c copy`.

## Problemas já resolvidos

- **Contraplano da rua (`c*_zerev`):** a câmera fica a 1,8 m do Gabriel e a cabeça saía do quadro mesmo sem zoom.
  Nesses planos ele fica um passo para trás (`GZER`, `GZR2`) e o zoom é de 1,1 a 1,4.
- **Comerciante atrás da balança e dos potes** (camada B): ele fica no fim do balcão (`CMR = [652.15, 1.75]`).
- **Fila do caminhão-pipa no contraplano:** o fim da fila fica entre a câmera e o Seu Zé; a fala 42 tira esses
  figurantes (`skip`).
- **Poço por dentro todo branco:** a tampa da borda e o terreiro cobriam o furo; agora a borda é um anel e o terreiro
  tem um furo booleano.
- **Dia da chuva desbotado:** `EXPO` −0,65 e `WS` .5 no `LG=4`; a chuva tem um traço escuro por baixo do claro.
- **Pausa da mão (Dia 180):** a Dona Lúcia chega perto (`LM3`) para as mãos se encontrarem com os dois rostos no quadro.

## Arquivos

| Arquivo | O que é |
|---|---|
| `pedido_animacao.txt` | O pedido de produção do usuário, sem mudanças (estilo, personagens, cenários, câmera, final). |
| `roteiro_original.txt` | A história do usuário, sem mudanças. |
| `roteiro_pt-BR.md` | O roteiro adaptado. **É a base de tudo.** No começo, a lista do que mudou em relação ao original. |
| `tools/vozes.py` | Lê o roteiro e gera o `vozes_elevenlabs.md` e a pasta `textos_elevenlabs/` (um `.txt` por voz). |
| `tools/vozes_cabecalho.md` | O texto de instruções do topo do `vozes_elevenlabs.md` (vozes sugeridas, cuidados, efeitos opcionais). |
| `vozes_elevenlabs.md` | O que foi entregue ao usuário: um bloco de texto por voz, na ordem do episódio. |
| `legendas_en.json` | A tradução para o inglês, uma frase por fala (162), usada pelo `tools/srt.py`. |
| `PUBLICACAO.md` | Título, descrição com capítulos, tags, legendas, horário e o texto do Short para o YouTube. |
| `docs/` | Folha dos personagens (`personagens.png`, `tools/personagens.js`) e cópias das capas. |

Depois de mudar uma fala no roteiro: `python3 tools/vozes.py`.

## Decisões do roteiro

- **As 135 falas do texto original estão todas no roteiro**, na mesma ordem e com as mesmas palavras. Só mudaram
  "O sede do cabrunco" (agora "Ô sede", para a voz ler como exclamação) e o "365" da narração final, escrito por
  extenso. O pedido diz para não resumir conversas nem transformá-las em narração.
- **Narrador:** no original ele só fala no final. Entrou uma frase curta na abertura de cada dia (a passagem do tempo
  pela voz, como o pedido exige) e duas frases que contam o que não dá para ver. Tudo vem das descrições do próprio
  texto; nenhum acontecimento novo.
- **Falas novas (4 cenas)**, só onde o texto diz que alguém fala sem trazer a fala: o Gabriel contando ao Seu Zé que
  perdeu o emprego (Dia 30), o morador da fila (Dia 45), o comerciante que fala de Lagoa Nova (Dia 90) e o rádio
  (Dia 330). Estão marcadas com "fala nova" na nota.
- **Vozes:** 8 arquivos (`1_narrador` … `8_comerciante`). O repórter da TV e o locutor do rádio são a mesma voz.
  As risadas e alguns efeitos (trovão, chuva, caminhão-pipa) são pedidos à parte, ao gerador de efeitos do ElevenLabs.
- **Abertura:** prévia de uns 15 s com falas que já estão no roteiro (a fila, o poço, o Antônio sério), sem mostrar a
  chuva do final. O público saía na abertura muda do Ep. 2, e o usuário cortou a abertura narrada do supermercado.
- **Estilo visual (para a próxima etapa):** o mesmo do `supermercado-100dias-pt` (cenários 3D toon com contorno do
  Freestyle, bonecos de membros brancos com contorno), sem o Gustavo e o Itham. O Seu Zé desta história é outro
  personagem: precisa de aparência e voz diferentes das do Seu Zé do supermercado. A seca piora a cada mês: vegetação,
  açude, ruas, casas e luz mudam de um marco para o outro.
- **Duração estimada da voz:** cerca de 10,7 min (1.522 palavras). Com as pausas, o episódio deve ficar perto de 13 min.
