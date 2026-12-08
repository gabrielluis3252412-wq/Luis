# E se você acordasse e o mundo estivesse infectado por zumbis? — Episódio 2: "Os Sobreviventes Estão Escondendo Algo"

Episódio 2, em **português do Brasil**: 16:9, 2560x1440, 60 fps, **8:03** (6:08 de voz e 1:55 de pausas sem narração),
mais um Short vertical de 1:23. A narração é do ElevenLabs (`audio/narracao_parte1.mp3` e `_parte2.mp3`, juntadas em
`audio/narracao.wav`), lida do `roteiro_pt-BR.txt`. O motor, as ferramentas e o fluxo são os do `zombie-ep1/` e do
`zombie-ep1-pt/`. Este arquivo descreve só o que é novo.

## Tempo: a voz é nativa, sem conversão

Diferente do `zombie-ep1-pt`, aqui não há `warp`: o tempo da voz **é** o tempo da animação `T` (`WARP` identidade em
`engine/data.js`; `W(t) = t` no `audio.py`). τ continua sendo o tempo do episódio com as pausas (`tinv`/`tmap`).

- `transcrever.py` → `audio/transcricao.json` e `audio/tokens.json` (faster-whisper, palavra por palavra, pt).
- `blocos.py` → `blocos.json` (134 blocos de até 4 s) e `audio/vozes.json` (quem fala em cada trecho: narrador, Daniel,
  Ethan, os dois homens de uniforme, o rádio, Emily e a mensagem do número desconhecido).
- `gaps.json` → `prep.py` → `audio/gaps_adj.json`: 24 pausas sem narração (115,5 s). Cada pausa cai no **meio de um
  silêncio real** da voz (energia a cada 10 ms), no início de um bloco (`b41`) ou logo depois de uma palavra (`w:rua.`).
  Os planos que vêm depois de uma pausa começam exatamente em `GAT(id)`, para nenhum quadro vizinho aparecer na pausa.
- `blocos_en.json`: a tradução em inglês de cada bloco (só para a legenda em inglês).

## Cenários 3D novos (`blender/`, bpy + Cycles)

| Script | Cenário | Câmeras |
|---|---|---|
| `set_street.py -- morning` | rua da casa da mãe, de manhã | `mn_*`, `st_mom` |
| `set_interiors.py` | casa da mãe (sala, cozinha, porta) | `mmc_*`, `mmk`, `mml_*` |
| `set_gas.py -- gas` / `-- gin` | posto de gasolina por fora / loja de conveniência por dentro | `gas_*` / `gin_*` |
| `set_checkpoint.py` | posto de controle da lembrança do Daniel (tendas, filas, grades) | `ck_*` |
| `set_district.py -- day` / `-- dusk` | distrito comercial à tarde (com a fachada da rádio, a antena e o beco do caminhão de entregas) / ao anoitecer, com o telhado da criatura | `dst_*`, `rad_ext`, `rad_door`, `alley_*` / `dsk_*` |
| `set_radio.py` | estação de rádio por dentro: estúdio, mesa com gaveta, janela interna e corredor | `rad_wide`, `rad_desk`, `rad_win`, `rad_side`, `rad_two`, `rdc_*` |
| `set_city.py` | o centro visto de longe (céu, fumaça, holofotes) | `sky_*`, `beacons_dusk` |

`blender/queue.sh set1 set2 ...` renderiza um cenário por vez (por causa da memória). Cada câmera gera `plates/NOME_A.jpg`,
`_B.png` e `NOME.json`. Depois de renderizar, rode `prep.py` de novo (ele lê as câmeras) e `node build.js`.

## Planos e personagens (`engine/`)

- `shots1.js` (blocos 1 a 40), `shots2.js` (41 a 88), `shots3.js` (89 a 134), `gaps.js` (as pausas e a abertura).
- **Personagens novos:** Daniel (mochila, roupa suja, barba por fazer, desconfiado), os homens de uniforme (`uni1`, `uni2`,
  sem máscara, com pasta e rádio) e o grupo de sete da lembrança. O Ethan está com a máscara pendurada no pescoço.
- **A criatura do GWT** (`engine/creature.js`, design definitivo da série; folha em `docs/criatura_gwt_referencia.png`,
  gerada por `node tools/crsheet.js`): mesmo traço 2D dos personagens, ~1,5 m de altura e ~3,3 m do espinho do rabo ao
  focinho, pele cinza-pálida com pequenas manchas, pescoço longo, cabeça pequena com olhos pretos amendoados, patas da
  frente mais longas (cotovelo para trás, dedos compridos) e patas de trás digitigradas (joelho para a frente, jarrete
  para trás). Parâmetros: `k` anda, `run` corre (galope), `ph` passada, `neck`, `crouch`, `rear`, `tiltH` (inclinação
  curiosa), `face` (vira a cabeça para a câmera), `still` (fica imóvel), `look`, `eyeGlow`, `blink`. Os
  micro-movimentos de quem observa (troca de peso, cabeça que segura e vira rápido, piscada rara) já estão no desenho.
  Vistas de frente e de costas: `drawCreatureFB`. **Para os próximos episódios, copie `creature.js` sem mudar o desenho.**
- **Comportamento no episódio** (`creature()` em `shots3.js`): agachada e imóvel; anda devagar no parapeito; para e
  observa quase imóvel; quando o Ethan dá um passo, vira a cabeça de repente para os dois; inclina a cabeça; some num
  movimento rápido para trás da borda do telhado (a oclusão `crOcc` esconde).
- **Oclusão com profundidade** (`occDepth` em `core.js`): cada caixa de primeiro plano (gôndolas, balcão, caminhão,
  parapeito) só cobre o personagem que está **atrás** dela vista da câmera. Os pontos atrás da câmera são descartados.
- **Personagens no alto** (a criatura no telhado): a escala usa `pxmUp`, o metro horizontal medido na altura do personagem.
- **Telas:** celular com conversa (`chatUI` em `ui2.js`, as mensagens da Emily chegam uma a uma), chamada que não completa,
  caderno com a lista (`notebookUI`, a câmera passeia pelas linhas e para em "MARGARET CARTER", circulado em vermelho).
- **Lembrança do Daniel:** sépia com grão e vinheta (`memo`), o grupo andando até o posto de controle e sendo separado.
- **Abertura sem fala (11,5 s):** cortes rápidos da criatura, dos homens de uniforme, da fuga, da horda, do caderno, da
  mensagem, das luzes do centro e do olho da criatura (`OPEN_CUTS` em `gaps.js`).

## Som (`audio.py` → `audio/mix_final.wav`)

- Reaproveita os sintetizadores do episódio 1 e acrescenta: passarinhos, zumbido de geladeira, garrafas, lixeira de metal,
  gaveta, página, trinco, botas, estática e bipe de rádio, notificação de mensagem, respiração pesada e estalos da
  criatura, garras no telhado, holofotes acendendo, sirenes por toda a cidade e o brilho da lembrança.
- **Vozes** (pelo `audio/vozes.json`): a narração e o Ethan ficam como vieram do ElevenLabs. Os outros personagens mudam
  por **PSOLA** (Praat "Change gender" pelo `parselmouth`), que muda o tom e o timbre sem o som metálico e robótico do
  `librosa.effects.pitch_shift` (não use mais o phase vocoder para vozes). Mudanças pequenas para soar natural: Daniel
  125 Hz (a narração tem 132) com formantes ×0,95; `uni1` 116 Hz e ×0,92; `uni2` 128 Hz e ×1,04; o rádio 152 Hz com banda
  de 450 a 3200 Hz, saturação leve e estática; Emily 192 Hz e ×1,07; a mensagem do número desconhecido só com filtro.
  Para uma voz realmente diferente, gere as falas no ElevenLabs com outra voz e troque o trecho no `narracao.wav`.
- Trilha original em ré menor por seção; nas pausas a trilha cresce e as pausas de "prender a respiração" (impasse, o nome
  no caderno, o corredor, o caminhão, a criatura) ficam contidas. Música sempre abaixo da voz (ducking).

## Como gerar

```
/opt/zv/bin/python transcrever.py audio/narracao.wav medium pt
python3 blocos.py && python3 prep.py
node build.js
node pvt.js --blocks previa.jpg 1 24          # folha de contato (um quadro por bloco)
node pvt.js --gaps previa_gaps.jpg .25,.7     # as pausas
/opt/zv/bin/python audio.py                   # audio/mix_final.wav (483,12 s)
rm -rf frames; node render.js 4 60 1440
ffmpeg -framerate 60 -i frames/%05d.jpg -i audio/mix_final.wav -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:v libx264 -preset medium -crf 23 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/zombie-ep2-pt.mp4
python3 tools/srt.py                          # out/zombie-ep2-pt_pt-BR.srt e out/zombie-ep2-pt_en.srt
```

Para cravar −14 LUFS, o áudio é refeito em duas passadas (como no `zombie-ep1-pt`): medir com
`loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json`, depois aplicar com os valores medidos e `linear=true`, copiando o vídeo.

## Short vertical (1080x1920, 60 fps, 1:23)

`SH_SEGS` em `engine/short.js` (tempo da voz): a pergunta do gancho, a mensagem ("não confie nos sobreviventes"), a voz
atrás dele, o Daniel avisando para não ir ao centro, a história do posto de controle, a estação de rádio e o caderno,
até **"Por que o nome dela estava naquele caderno?"**, seguido da cartela "O QUE VAI ACONTECER? / ASSISTA AO EPISÓDIO
COMPLETO". Os cortes caem nos silêncios da voz. Nos closes o recorte abre sozinho (a cabeça não cabe nos 9:16) com o fundo
desfocado; no celular a legenda sobe para entre o relógio e a notificação; no caderno a linha inteira fica no quadro.

```
/opt/zv/bin/python tools/short_audio.py
rm -rf frames_short; node tools/short.js 4 60
ffmpeg -framerate 60 -i frames_short/%05d.jpg -i audio/short.wav -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/zombie-ep2-pt_short.mp4
```
