# Animações narradas para YouTube: memória do projeto

Toda conversa nova do Claude neste repositório lê este arquivo primeiro. Ele resume quem é o dono, o que já foi feito e
como fazer. Os detalhes de cada vídeo ficam no `LEIA-ME.md` da pasta do vídeo: leia o LEIA-ME do projeto mais
parecido antes de começar.

## O dono e como ele trabalha

- Converse sempre em **português**. Os vídeos são em **inglês** e o público-alvo são os **Estados Unidos**.
- O usuário manda a narração pronta (ElevenLabs) e descreve o vídeo. O Claude faz todo o resto: cenários, animação,
  som, render, MP4, legenda em inglês, Short e dicas de publicação no YouTube Studio.
- Quando o pedido é para melhorar um vídeo, não refaça do zero: aplique as melhorias e mantenha a história, o
  protagonista, o título e a ideia da thumbnail.
- Entregue os arquivos finais pelo chat (SendUserFile). Os MP4 grandes não cabem no GitHub (limite de 100 MB): ficam em
  `out/`, que não é versionado. O chat só envia arquivos de até **400 MB**: para episódios longos, faça uma cópia em
  duas passadas que caiba nesse limite (ver o LEIA-ME do supermercado) e uma versão leve em 1080p para o usuário assistir.

## Projetos (uma pasta por vídeo)

| Pasta | O que é | Formato |
|---|---|---|
| `zombie-ep1/` | "What If You Woke Up and the World Was Infected by Zombies?", Ep. 1. Bonecos palito sobre cenários 3D do Blender. **É o modelo mais completo para vídeos novos.** | 16:9, 2560x1440, 60 fps, 8:00, mais um Short vertical de 1:30 |
| `zombie-ep1-pt/` | Versão dublada em português do Brasil do zombie-ep1 (voz Will do ElevenLabs). Mesma animação; a voz nova entra por uma conversão de tempo bloco a bloco (`prep.py`, `audio/warp.json`), sem refazer os planos. **Modelo para dublar um episódio pronto.** | 16:9, 2560x1440, 60 fps, 8:59, mais um Short de 1:25 |
| `zombie-ep2-pt/` | Episódio 2, "Os Sobreviventes Estão Escondendo Algo", narrado direto em português (sem conversão de tempo). Daniel, homens de uniforme, a criatura no telhado; oclusão com profundidade (`occDepth`), telas de chat e caderno. **Modelo para um episódio novo em português.** A criatura do GWT tem design definitivo em `engine/creature.js` (folha em `docs/criatura_gwt_referencia.png`): copie esse arquivo igual em todo episódio em que ela aparecer. | 16:9, 2560x1440, 60 fps, 8:03, mais um Short de 1:23 |
| `zombie-ep3-pt/` | Episódio 3, "Eles Estão Nos Observando", com **uma voz do ElevenLabs por personagem** montadas pelo `montar.py`. Abre com 20 s de prévia (o policial arrastado para o escuro) e depois a voz gravada da mãe (a abertura muda de 11 s do Ep. 2 fazia o público sair). Tem a trilha comprimida e mais emocional, o gravador com interferência, o alarme âmbar e as três criaturas. Tem também um trailer vertical de 51 s (`engine/trailer.js`) e capas feitas com os bonecos do motor (`tools/thumb_mae.js`). **Modelo para um episódio com vozes separadas, trailer e capas.** | 16:9, 2560x1440, 60 fps, 6:31, mais um Short de 1:28 e um trailer de 0:51 |
| `supermercado-100dias-pt/` | "Você Sobreviveria 100 Dias em um Supermercado com Seu Amigo Apaixonado por Você?": comédia com apocalipse zumbi, em português (Itham, Gustavo, Seu Zé e o cachorro Bob). **Episódio completo pronto** (13:53, mais Short de 1:29, legendas pt/en, capas e `PUBLICACAO.md`). Estilo toon pedido pelo usuário: cenários 3D com contorno preto do Freestyle (`blender/toon.py`, `set_mercado.py` com as variantes normal/barricada/vazio/resgate) e bonecos de membros brancos com contorno. O som sincroniza os efeitos com as onomatopeias da tela (`tools/eventos.js` → `audio/eventos.json`). **Modelo para comédia em estilo toon.** A versão 2 tem zooms nas piadas, tremor, clarão e gestos numa camada à parte (`engine/polish.js`), e o `tools/refazer.js` renderiza só os quadros que mudaram. Roteiro em `roteiro_pt-BR.md`; fluxo completo no LEIA-ME. | 16:9, 2560x1440, 60 fps, 13:53 (sem o título do começo, `corte.json`), mais um Short de 1:29 |
| `seca-365dias-pt/` | "365 Dias Sem Chuva — Sobrevivendo no Nordeste": sobrevivência, drama e humor nordestino (Gabriel, Dona Lúcia, Seu Zé e Antônio; Santa Esperança e Lagoa Nova, na Paraíba), com **uma voz do ElevenLabs por personagem**. **Episódio completo** (13:47, mais Short de 1:26, legendas pt/en, capas e `PUBLICACAO.md`). Tem também uma **versão vertical de 4:56 para o Kwai**, que só aceita até 5 min (`engine/kwai.js`: o motor do Short com a história inteira em 23 trechos). Estilo toon do supermercado, cenários novos que pioram com a seca (`blender/set_cidade.py` `CID=1..3`, `blender/set_lagoa.py` `LG=1..4`, peças em `blender/ne.py`) e a chuva do Dia 365. Trilha nordestina sintetizada (`tools/sfx_ne.py`: baião, xote, sanfona, zabumba, triângulo, pífano). **Modelo para episódio longo com muitos cenários e trilha regional.** | 16:9, 2560x1440, 60 fps, 13:47, mais um Short de 1:26 e a versão do Kwai de 4:56 (vertical) |
| `revolta-animais-pt/` | "Como Sobreviver a uma Cidade Onde os Animais Decidem se Vingar dos Humanos?": comédia e sobrevivência em português com o gato Maranhão, a cobra Júlia (do Seu Zé), um elefante, uma onça e um papagaio contra o Itham, o Gustavo e o Seu Zé do supermercado, com **uma voz do ElevenLabs por personagem**. **Episódio completo** (7:42, mais Short de 1:28, legendas pt/en, capas e `PUBLICACAO.md`). Abertura épica só na cena 1 (sol gigante, a onça e o Itham saltando, congela e rebobina); depois, estilo toon do supermercado. Os bichos têm desenho próprio em `engine/rig6.js` (`MAR`, `JUL`, `ELF`, `ONC_`, `PAPA`), igual em todas as cenas; efeitos dos bichos e trilha épica em `tools/sfx_ani.py`. **Modelo para um episódio com animais falantes.** Fluxo no LEIA-ME. | 16:9, 2560x1440, 60 fps, 7:42, mais um Short de 1:28 |
| `exame-40anos-pt/` | "40 Anos e uma Missão Impossível: Sobreviva ao Exame!": comédia em português com o Itham fugindo do exame de próstata no aniversário de 40 anos, o médico animado demais e o sogro, com **uma voz do ElevenLabs por personagem** e o estilo e o motor da revolta. **Episódio completo** (2:58, mais Short de 1:27, legendas en/pt, capas e `PUBLICACAO.md` com título e descrição em inglês, para o público dos EUA, e a tradução em português). O exame nunca aparece: a câmera fica do lado de fora da porta do CONSULTÓRIO, que treme no ritmo dos gritos abafados (`doorShake`, `abafada`). Cenários novos em `blender/set_exame.py` (clínica, consultório, feira, ladeira com piscina e ônibus, baú do caminhão por dentro). O `tools/eventos.js` também exporta os tempos das cenas e os zooms para o `audio.py` (`audio/tempos.json`). **Modelo para uma comédia curta de perseguição.** | 16:9, 2560x1440, 60 fps, 2:58, mais um Short de 1:27 |
| `saiyajin/`, `seis-olhos-gojo/`, `cibito-loop-temporal/` | Shorts com o motor anterior (personagens 2D de contorno grosso sobre cenários 3D prontos) | 1080x1920, 24 fps, cerca de 90 s |
| `ANIMACOES_parte*.zip` | Cópias de segurança antigas | |

Para uma animação nova, crie uma pasta nova (ex.: `zombie-ep2/`) copiando a estrutura de `zombie-ep1/`: `engine/`,
`tools/`, `blender/blib.py`, `audio.py`, `prep.py`, `build.js`, `render.js`, `pvt.js`, `fonts/`. Depois troque os
dados, os cenários, os planos e os personagens.

## Fluxo do zombie-ep1 (comandos completos no LEIA-ME dele)

1. **Voz:** `audio/narracao.wav` → `transcrever.py` (faster-whisper, palavra por palavra) → `blocos.py` → `blocos.json`, com blocos de no máximo 4 s.
2. **Cenários 3D:** `blender/*.py` com o `bpy` instalado no Python (sem o aplicativo Blender), em Cycles. Cada câmera gera
   `plates/NOME_A.jpg` (fundo), `_B.png` (primeiro plano) e `NOME.json` (câmera, para pôr os bonecos no mundo 3D).
3. **Tempos:** `gaps.json` (pausas sem narração) e `prep.py` → `engine/data.js` e `audio/gaps_adj.json`.
4. **Animação:** `engine/` em canvas (`rig.js` boneco, `core.js` luz/projeção/partículas/legendas, `ui.js`, `shots1-3.js`
   um plano por bloco, `gaps.js` planos das pausas, `main.js` montagem). `node build.js` gera o `story.html`.
5. **Conferir:** `node pvt.js --blocks previa.jpg 1 24` (folha de contato). Sempre olhe as prévias antes de renderizar tudo.
6. **Som:** `/opt/zv/bin/python audio.py` → `audio/mix_final.wav` (efeitos sintetizados, trilha original, voz tratada).
7. **Render:** `node render.js 4 60 1440` → `frames/`, depois o ffmpeg com `loudnorm=I=-14:TP=-1.5`.
8. **Extras:** `tools/srt.py` (legenda em inglês para o YouTube); Short com `engine/short.js`, `tools/short.js` e `tools/short_audio.py`.

## Padrão de qualidade que o usuário aprovou

- **Gancho nos primeiros 15 s:** abertura sem fala com cortes rápidos de cenas fortes do próprio episódio (flash-forward).
- **Personagens integrados ao cenário:** sombra no chão, luz e cor da cena, reflexo em piso liso, light wrap e luz de janela.
- **Animação viva:** respiração, piscadas, cabeça que vira para os sons, pés que pisam no chão certo, nada atravessando
  objetos (`tools/collide.py` confere).
- **Câmera:** sempre com movimento (dolly, push, pan, tremor nas cenas de impacto) e close nos momentos de emoção.
- **Cor:** pouco vermelho e nada escuro demais; a correção de cor é por cena.
- **Som:** a música fica sempre abaixo da voz, os efeitos são sincronizados com a ação e o volume final é de −14 LUFS.
- **Ritmo:** pausas sem narração deixam o suspense respirar (o episódio de 5:28 de voz virou 8:00).
- **Short:** começa na primeira fala, pula as pausas, tem no máximo 1:30 e termina numa pergunta, seguida da cartela
  "WHAT HAPPENS NEXT? / WATCH THE FULL EPISODE". As legendas são grandes, com a palavra falada em amarelo.

## Ambiente e armadilhas já resolvidas

- **Python** com bpy 5.3, faster-whisper, librosa, numpy, pillow, scipy, soundfile e praat-parselmouth: `/opt/zv/bin/python`. Se faltar:
  `python3 -m venv /opt/zv && /opt/zv/bin/pip install bpy==5.3.0 faster-whisper librosa numpy pillow scipy soundfile praat-parselmouth`.
  O modelo do Whisper vem do huggingface.co, que já está liberado no ambiente "Luis".
- **Node:** rode com `NODE_PATH=$(npm root -g) node ...`. O Playwright e o Chromium já vêm instalados; não reinstale.
- **Render por software é lento.** Nada de `filter` de canvas na tela inteira a cada quadro. Os cenários são "assados" uma
  vez (`bake` em `core.js`) e voltam como `<img>`. Desfoques são feitos num canvas pequeno, com `clip()` na área do boneco.
- **Vozes dos personagens:** quando o mesmo narrador faz outro personagem, mude o tom e o timbre por PSOLA (Praat "Change gender",
  ver `treat()` no `audio.py` do zombie-ep2-pt), com mudanças pequenas. O `librosa.effects.pitch_shift` deixa a voz robótica e o
  usuário reprovou vozes graves demais. A voz do protagonista (Ethan) não se mexe.
- **Escopo global:** todos os scripts do `engine/` dividem o mesmo escopo global, então não repita nomes (ex.: `VC` já existe em `gaps.js`).
- **Dois relógios:** T é o tempo da narração e τ o tempo do episódio, com as pausas. Converta com `tinv(T)` e `tmap(τ)`.
- `frames/`, `frames_short/` e `out/` não são versionados (`.gitignore`); os quadros ocupam cerca de 12 GB.
- Para esperar um render longo, rode em segundo plano e acompanhe; não use `sleep` no primeiro plano.
- **Memória (16 GB):** o Blender, os 4 processos do render e o `audio.py` juntos estouram a memória (o sistema mata o
  Python). Gere áudios longos em pedaços, com buffers float32 e filtro em fluxo, como no `audio.py` do supermercado.
- **Render em partes:** `T1=...` para a primeira parte e `ABS=1 T0=...` para as seguintes gravam no mesmo `frames/`
  com a numeração do episódio inteiro (`render.js` do supermercado). Assim dá para começar antes de todos os cenários
  ficarem prontos.

## Trailer e capas (zombie-ep3-pt, detalhes no LEIA-ME)

- **Trailer vertical:** lista de cenas `TRL` em `engine/trailer.js`, render com `tools/trailer.js`, som com
  `tools/trailer_audio.py`. Nunca acelere as cenas. Corte nos silêncios da voz, conferidos no áudio. Não revele o final.
- **Capas:** são desenhadas com os mesmos bonecos do motor (`drawChar`, `drawCreature`, `drawCreatureFB`), nunca com
  outro desenho. O Ethan não muda. Rostos grandes, no máximo três pontos de atenção, sem setas.
  - Texto em Anton, com contorno escuro e a palavra-chave em amarelo. Ele nunca cobre rostos e, na capa 16:9, não
    entra no canto de baixo à direita (onde fica a duração do vídeo).
  - Sempre faça a versão 16:9 (1280x720) e a vertical (1080x1920).
  - Antes de entregar, olhe a capa em tamanho real e reduzida a 360 px de largura (celular).
- **Português correto** nos textos das capas: acentos (MÃE, NÃO, SÓS), sem erro de grafia.

## Publicação no YouTube (já explicado ao usuário)

- **Episódios em português** (pastas `-pt`): título, descrição, tags e capítulos em português, para o público do
  Brasil. Ficam no `PUBLICACAO.md` da pasta (o do Ep. 3 é o modelo). Confira os capítulos pela legenda `.srt`. As tags
  têm até 500 caracteres.


- **Idioma do vídeo:** inglês. Título, descrição e tags em inglês, para recomendação nos EUA.
- **Legenda:** Studio → Legendas → linha "Inglês (Estados Unidos)" → Adicionar → Enviar arquivo → `.srt`. Nunca usar
  "Baixar", que baixa a legenda automática. A legenda só aparece quando o espectador liga o CC.
- **Short:** no campo "Vídeo relacionado", escolha o episódio completo. Publique depois do episódio, nunca antes.
