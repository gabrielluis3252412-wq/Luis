# E se você acordasse e o mundo estivesse infectado por zumbis? — Episódio 1: "O Dia em que o Mundo Acabou" (versão em português)

Versão dublada em **português do Brasil** do `zombie-ep1/`, com a mesma animação (16:9, 2560x1440, 60 fps), os mesmos cenários,
planos, pausas sem narração, efeitos e trilha. A narração é do ElevenLabs (voz **Will**, Eleven Multilingual v2), gerada a partir
de `roteiro_pt-BR.txt`. Ela tem 6:27, contra 5:28 da voz em inglês.

## Como a voz nova entra sem refazer a animação

A animação, os efeitos e a trilha continuam escritos no **tempo da narração em inglês** (`T`, como em `blocos.json` e no
LEIA-ME do `zombie-ep1/`). Uma conversão de tempo liga esse relógio à voz em português:

- `blocos_pt.py`: o texto em português de cada um dos 122 blocos (o mesmo trecho da história do bloco em inglês) e as falas
  do Arthur e do bilhete da Emily.
- `prep.py`: alinha o roteiro com a transcrição da voz pt (`audio/transcricao.json`, faster-whisper `medium`, idioma pt) e
  monta `audio/warp.json`, com os pontos de correspondência inglês → português: o início de cada bloco, o início de cada frase
  dentro do bloco (quando o número de frases bate) e as pausas sem narração, colocadas no ponto mais silencioso da voz pt.
  Entre dois pontos a conversão é linear. Também grava `audio/gaps_pt.json` (pausas no tempo da voz pt), `audio/vozes.json`
  (trechos do Arthur e da Emily), `blocos_pt.json` e `engine/data.js`.
- No motor (`engine/core.js`): `WF(T)` converte o tempo inglês para o tempo da voz pt e `WI(t)` faz o inverso. `tmap`/`tinv`
  (`engine/main.js`) passam por eles, o envelope da voz (boca dos personagens) é lido no tempo pt e as legendas queimadas usam
  as palavras do roteiro em português (`CAPW`) no tempo da animação. `WORDS` continua sendo a transcrição em inglês, usada só
  para sincronizar ações com palavras (`wt`, `wtt`).
- `audio.py`: `MS`/`ME`/`MP` passam por `W()`; a voz pt é cortada nas pausas de `gaps_pt.json`; a duração dos passos acompanha o
  ritmo local da voz (`K(t)`).
- Os textos na tela (títulos, celular, mapas, bilhete, cartelas do Short) foram traduzidos; horários no formato 24 h.

## Correções do vídeo longo (tela piscando e narração cortada)

- **Tela piscando:** as pausas sem narração vinham com o instante do inglês ajustado ao silêncio (alguns centésimos antes
  ou depois do início do bloco). Com isso, 1 a 6 quadros do plano vizinho apareciam logo antes ou logo depois de quase toda
  pausa. Agora `prep.py` prende cada pausa **exatamente numa troca de plano** (início do bloco, ou o plano de `GAP_AT`) e
  grava `audio/gaps_en_adj.json`, usado pelo motor e pelo `audio.py`. `tmap` (`engine/main.js`) também impede que um
  arredondamento leve a animação para o outro lado de uma pausa. A pausa final termina no fim exato da voz.
  Conferência: nenhum plano com menos de meio segundo, fora a janela antes de quebrar (bloco 41, de propósito).
- **Narração parando no meio da fala:** o ponto de corte de cada pausa na voz pt agora é escolhido pela energia real do
  áudio (silêncio medido a cada 10 ms), e não pelos tempos do Whisper, que às vezes mostram uma pausa inexistente. Na
  `g_quiet` a voz em português lê "Antes que a gente pudesse reagir, alguma coisa atravessou a janela" sem respirar, e o
  corte de 4 s caía no meio da frase. A pausa foi para depois de "Fica quieto." (início do plano `arl_two`, 101,6 s no
  tempo inglês), onde os dois prendem a respiração.
- **Salto de pose no quarto do Arthur (bloco 53):** o Ethan começava a andar 0,12 s depois do corte e ficava 7 quadros
  parado na pose de pegar as coisas. Agora a caminhada começa antes do corte (`shots2.js`), e ele já entra andando.
- Os clarões brancos que restam são de propósito: cortes do cold open, a janela explodindo, as explosões das cidades
  bombardeadas e o celular reaparecendo no bloco 107.

## Revisão da animação: personagens menos estáticos e mais fluidos (vídeo longo)

- **Fluidez** (`smoothActs` em `engine/main.js`): a pose de cada personagem em cada quadro é a média ponderada de 5
  instantes em volta dele (±0,1 s e ±0,2 s). Uma troca de pose de um quadro para o outro vira uma transição de ~0,35 s, com
  antecipação e assentamento. Os braços são misturados em ângulos (`armAng` em `rig.js`, o mesmo cálculo do `drawChar`),
  a virada do corpo no espaço do mundo (ao inverter de lado, ele passa de frente), e a posição suaviza a partida e a
  chegada das caminhadas. O peso cai a zero enquanto o personagem anda, para a passada continuar nítida. `mixPose` também
  mistura braço em ângulos com braço com alvo sem o salto que havia no meio. Custo: praticamente zero no render.
- **Menos estáticos:** a caminhada ganhou balanço do corpo (desce no apoio, sobe na passagem) e a troca de peso parado
  ficou mais visível. Quem está parado de braços soltos faz, de vez em quando, um gesto do seu estado de espírito
  (`GEST` e `MOOD_G` em `main.js`): mão no queixo, coçar a cabeça, mãos na cintura, se abraçar, limpar o olho, alças da
  mochila, olhar em volta. Nunca durante a própria fala nem quando a pose do plano já usa os braços. `POSE.chin` e
  `POSE.hug` passaram a dobrar o cotovelo na frente do peito.
- **Reação ao ambiente:** os barulhos fortes da trilha (`STARTLE` e `STARTLE_G` em `main.js`: vidro, batidas na porta,
  telefone, celular vibrando, explosões, rangidos) fazem quem está em cena se encolher, arregalar os olhos e tremer.
- **Porta do Arthur (blocos 21 a 25 e pausa `g_door`):** antes a porta abria sozinha, o Ethan batia no ar do lado oposto
  e ficava na frente da fresta, e nos planos 22 e 24 a porta nem era desenhada aberta (o `under` estava dentro de um
  comentário). Agora o Ethan bate na porta com a mão do lado dela, se assusta com o rangido e dá meio passo para o lado
  (`ETP2`); a porta abre só uma fresta, o Arthur espia com os dedos na borda da porta (`doorHand`) e, na pausa, abre de
  vez; ele segura a porta enquanto conversa e a puxa para o Ethan entrar.
- **Porta do quarto do Arthur (57b):** a porta era desenhada por cima do Ethan. Agora ele fica na frente dela, empurra a
  borda até fechar andando junto, e a escora com as duas mãos enquanto o Arthur bate do outro lado.
- Ferramentas novas: `tools/ev.js` (avalia expressões na página do episódio) e `tools/crop.js` (recortes ampliados de
  vários instantes, para conferir mãos, portas e transições quadro a quadro).

## Como gerar

```
/opt/zv/bin/python transcrever.py audio/narracao.wav medium pt   # audio/transcricao.json (voz pt, palavra por palavra)
python3 prep.py                      # conversao de tempo + engine/data.js
node build.js                        # story.html
node pvt.js --blocks previa.jpg 1 24 # folha de contato (um quadro por bloco)
/opt/zv/bin/python audio.py          # audio/mix_final.wav
rm -rf frames; node render.js 4 60 1440
ffmpeg -framerate 60 -i frames/%05d.jpg -i audio/mix_final.wav -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:v libx264 -preset medium -crf 23 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/zombie-ep1-pt.mp4
python3 tools/srt.py                 # out/zombie-ep1-pt_pt-BR.srt e out/zombie-ep1-pt_en.srt
```

O `loudnorm` de uma passada deixou o episódio em −14,5 LUFS. Para cravar −14, o áudio foi refeito em duas passadas, só
trocando a trilha de áudio do MP4 (o vídeo é copiado): primeiro `ffmpeg -i audio/mix_final.wav -af
loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null -`, depois o mesmo filtro com os valores medidos
(`measured_I`, `measured_TP`, `measured_LRA`, `measured_thresh`, `offset`) e `linear=true`, com `-map 0:v -map 1:a -c:v copy`.
Resultado: episódio em −14,1 LUFS e Short em −14,0 LUFS.

## Short vertical (1080x1920, 60 fps, até 1:30)

`SH_SEGS` em `engine/short.js` fica no **tempo da voz em português**. Os comandos são os mesmos do `zombie-ep1/`:

```
/opt/zv/bin/python tools/short_audio.py
rm -rf frames_short; node tools/short.js 4 60
ffmpeg -framerate 60 -i frames_short/%05d.jpg -i audio/short.wav -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/zombie-ep1-pt_short.mp4
```

Os detalhes dos cenários, planos, pausas e colisões estão no `zombie-ep1/LEIA-ME.md` (os tempos de lá são o tempo inglês `T`).
