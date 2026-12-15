# Você Sobreviveria 100 Dias em um Supermercado com Seu Amigo Apaixonado por Você?

Episódio avulso em **português do Brasil**: comédia com apocalipse zumbi. Personagens: Itham, Gustavo, Seu Zé e o
cachorro Bob.

**Estado:**
- O episódio completo está pronto: 13:53 (833,4 s; 677,9 s de vozes, 167 falas, mais as pausas das cenas mudas de
  comédia). Na primeira entrega tinha 14:03; o usuário pediu para tirar o narrador e o título do começo (ver "O corte"
  no passo 6). O protótipo v2 do Dia 1 foi aprovado ("ficou muito bom") e virou o estilo do episódio inteiro.
- Entregas em `out/` (não versionado): `supermercado-100dias_2k.mp4` (2560x1440, 60 fps, −14 LUFS) e
  `supermercado-100dias_1080p.mp4` (1920x1080, 60 fps),
  `supermercado-100dias_short.mp4` (1080x1920, 1:12; 3ª versão com gancho, zooms, gestos e som novos, ver o passo 8), as legendas `supermercado-100dias_pt-BR.srt` e `_en.srt` e as
  capas `supermercado-100dias_capa.png` (1280x720) e `_capa_vertical.png` (1080x1920; cópias em `docs/`).
- Publicação: `PUBLICACAO.md` (título, descrição com capítulos, tags, Short).
- Cenários: três variantes do mesmo mercado (`MK=normal`, `barricada`, `vazio`, mais `resgate` lá fora). Os nomes
  das câmeras dizem a variante: `mk_` (normal), `mkb_` (barricada), `mkv_` (vazio), `mkr_` (resgate) e `mkj_` (jantar).

## Estilo toon (o pedido do usuário: "eu quero os cenários assim")

- **Cenários:** `blender/toon.py` faz a base, e cada cenário tem um script (`blender/set_mercado.py`).
  - Cycles com a transformação de vista Standard, materiais lisos e luzes suaves.
  - Contorno preto do Freestyle, mais fino longe da câmera.
  - A coleção `noline` não ganha contorno; use-a para textos, a grade do teto e os vidros.
  - A coleção `thin` (dentro da `noline`) ganha um contorno cinza fino: use-a para produtos pequenos com o decorador
    `@thin`, senão as prateleiras ficam pretas de tanta linha.
  - O céu visto pelas janelas vem de uma mistura "Is Camera Ray": o ambiente ilumina pouco e a câmera vê o céu azul.
  - Comando: `SAMP=20 /opt/zv/bin/python blender/set_mercado.py -- mk_caixa mk_ots` (sem nomes, faz todas as
    câmeras). Leva de 2 a 5 min por câmera em 2560x1440.
  - A camada B (`_B.png`) sai com as coleções de fora **excluídas** (não "holdout"). Nos planos com vitrine, os zumbis
    lá fora são desenhados entre A e B, e os atores de dentro precisam de `front: true` (o `IN()` do `dia1.js`).
- **Bonecos:** os membros são brancos com contorno preto, como na referência (`HOLLOW` no fim do `engine/rig4.js`).
  Para voltar ao palito preto, use `HOLLOW.on = false`.
- **Fundo desfocado (closes):** o plano com `dof: 1` usa uma versão borrada do cenário (`DOF_PX` no `engine/ep.js`,
  feita uma vez no carregamento).
- **Bonecos grandes:** a rasterização fica limitada a 2,05 (`core.js`). Acima disso, a cabeça e os braços saíam
  cortados retos, e esse defeito existia na v1.
- **Legendas:** são queimadas no vídeo, com uma ou duas palavras por vez, em Montserrat 900 branca com contorno preto
  (`captions` no `engine/fx.js`).
- **Título do dia:** a etiquetadora de preço carimba "DIA N" (`dayStamp` no `engine/fx.js`).

## Fluxo da animação

1. `/opt/zv/bin/python prep.py` gera o `engine/data.js` a partir de `audio/linhas.json`, `audio/transcricao.json`,
   `gaps.json` e `plates/*.json`. Rode de novo **depois** de renderizar câmeras novas, senão elas ficam fora do PLCAM
   e os bonecos saem com a projeção errada.
2. `gaps.json` tem uma linha por pausa: `[id, âncora, duração]`. A âncora `"L41"` é antes da fala 41 e `"E43"` é
   depois da fala 43 (índices a partir de 0, os mesmos do `LT(n)`).
3. Para montar o `story.html`, rode `node build.js`.
   Para a prévia, rode `NODE_PATH=$(npm root -g) node pvt.js prev.jpg 167 n172 g:g_carro:2.5 ...` (`n` = tempo da
   narração, `g:` = instante dentro de uma pausa).
4. Planos, um arquivo por trecho: `abertura.js` (abertura fria, casa, carro), `apocalipse.js`, `dia1.js`, `dia3.js`,
   `dia10.js`, `dia20.js`, `dia35.js`, `dia50.js` (inclui o Dia 65), `dia75.js`, `dia85.js`, `dia95.js` e `dia100.js`
   (o resgate, o caminhão, a viatura e a cartela FIM). Auxiliares de câmera e atores no `engine/ep.js`, objetos de
   cena no `engine/cena.js` e efeitos cômicos no `engine/fx.js`. Todos dividem o mesmo escopo global: não repita nomes.
5. Som:
   - `NODE_PATH=$(npm root -g) node tools/eventos.js` mede o instante de cada onomatopeia na tela, de cada carimbo
     de dia e de cada corte → `audio/eventos.json` (uns 20 min). Refaça sempre que mudar os planos.
   - `/opt/zv/bin/python audio.py [τ0 τ1]` → `audio/mix_final.wav`. A trilha muda por cena (comédia, romance, vilão,
     tensão, perseguição, triste, novela, fanfarra do resgate, caixinha de música) e os efeitos das onomatopeias
     saem da tabela `POP`. Tudo é sintetizado em `tools/sfx.py`. O rádio, a voz abafada do banheiro, o Seu Zé "de
     longe" e a máscara dos agentes são tratados na própria voz (`treat()`).
6. Render: `NODE_PATH=$(npm root -g) node render.js 4 60 1440` → `frames/` (50.587 quadros). Foi feito em três
   partes (`T1=479.6`, depois `ABS=1 T0=479.6 T1=811.5` e `ABS=1 T0=811.5`), com a numeração do episódio inteiro.
   **Codificação da versão publicada:** `bash tools/codificar.sh` → `out/supermercado-100dias_2k.mp4` (2560x1440,
   60 fps, para o YouTube) e `out/supermercado-100dias_1080p.mp4` (1920x1080, 60 fps, abre no celular do usuário).
   Os dois cabem no limite de **400 MB** do chat: duas passadas de x264 (a 1ª `medium`, a 2ª `slow`), 3200k no 2K e
   2500k no 1080p. O script tira o trecho do `corte.json` dos quadros e usa o `audio/mix_corte.wav`.
   - **O corte (`corte.json`):** a pedido do usuário ("deixa meio chato o início"), a versão publicada não tem a
     tela preta, o narrador ("Você sobreviveria cem dias...?") e o título: depois do "Sai daqui!" do Itham, 0,4 s
     de preto e a cozinha. São os quadros [801, 1383) do `frames/` (τ 13,35–23,05 s, 9,7 s). Os quadros continuam
     renderizados com o trecho; o `audio.py`, o `tools/srt.py` e o `tools/codificar.sh` tiram ele. Com o corte, a
     música de comédia começa na cozinha. Os capítulos do `PUBLICACAO.md` já estão no tempo cortado.
   - Som: `-af "loudnorm=I=-14:TP=-1.5,volume=1.95dB,alimiter=limit=0.84:level=false"`. O `loudnorm` sozinho deixava
     em −15,4 LUFS (a mistura é dinâmica); com o ganho fica em −14,2.
   - O celular do usuário não abre o 1440p60 (abre o 1080p). A versão em 1080p é a que ele assiste e pode subir pelo
     celular; a 2K é a melhor para subir pelo computador.
   - **Versão 2 (polimento pedido pelo usuário: mais humor, movimento e ritmo, sem tirar nenhuma piada nem a cena do
     Seu Zé no corredor):** a camada `engine/polish.js`, carregada depois do `pos.js`, vale só no episódio (no Short
     e na abertura fria nada muda).
     - `PUNCH`: zoom rápido (ou empurrão lento, `push`) na cabeça de quem fala, nas palavras de piada, com tremor
       (`sh`), clarão (`fl`) e linhas de velocidade (`ln`). Encadeia no `CAMMOD` depois do `camZK` e fica dentro do
       plano da fala (o mesmo objeto de `SHOTS`), sem atravessar cortes nem pausas.
     - Se o plano acaba logo depois da fala, o zoom segura até o corte, em vez de abrir e cortar em seguida.
     - Os planos que já tinham zoom ou empurrão próprio ficaram de fora (o "Quer dizer... que tragédia", "VOCÊ FEZ
       TUDO ISSO", o "Finalmente!" do Itham, o "Não pode ser", o pedido dos cem dias, "PRINCIPALMENTE" e a última
       fala), porque um zoom em cima do outro cortava as cabeças.
     - `EP_GEST`: os gestos do Gustavo do Short também valem no episódio. A mão na testa do Itham foi testada e saiu:
       o braço de palito cruzava o rosto.
     - O `audio.py` lê o `PUNCH` e põe um "whoosh" curto em cada zoom rápido e um baque nos grandes. Perto de uma
       onomatopeia, fica só o whoosh, mais baixo.
     - **Render só do que mudou:** `NODE_PATH=$(npm root -g) node tools/refazer.js 4 60 1440` calcula os trechos dos
       zooms e dos gestos (31 trechos, 4.612 quadros) e grava por cima no `frames/`. Os quadros antigos ficam em
       `frames_v1/`. Com `LISTA=1`, só mostra os trechos. A duração e os tempos não mudam: legendas, capítulos e Short
       continuam valendo.
     - **Codificação só do que mudou:** `python3 tools/emendar.py 1080p` (e depois `2k`), uns 10 min cada.
       - Precisa do MP4 anterior renomeado para `out/supermercado-100dias_<v>_v1.mp4` e do `out/som_publicado.m4a`,
         que é o primeiro passo do `codificar.sh`.
       - O script copia sem recodificar os GOPs que não mudaram, recodifica só os que têm quadros refeitos (23
         trechos, uns 8.150 quadros) e junta tudo com o som novo.
       - O `codificar.sh` inteiro levaria umas 3 h.
       - A emenda exige SPS e PPS idênticos. O x264 em duas passadas grava no PPS um QP inicial que vem da média do
         filme (27 no 1080p, 26 no 2K). Por isso os trechos novos usam CRF 27/26 com uma zona `b=` que iguala a taxa
         do arquivo antigo.
       - O script confere os cabeçalhos e a contagem de quadros e para se algo não bater.
       - Conferido: decodificação inteira sem erro e 65 quadros (emendas e zooms) iguais aos do `frames/`.
     - Duração: o usuário pediu 8 a 10 min "se possível sem prejudicar a história". Não deu: só as vozes somam 11:17,
       as pausas internas das falas são todas curtas (abaixo de 0,6 s) e quase todas as pausas sem fala são piadas
       visuais. Por isso o episódio continua com 13:53.
7. Legendas: `python3 tools/srt.py` (português das palavras com tempo; inglês do `legendas_en.json`), já sem o trecho
   do corte.
8. Short (3ª versão, 1:12, pedido do usuário: gancho forte, mais movimento, humor e ritmo):
   - **Edição:** a lista `SH_EDL` no `engine/short.js` (tempo do episódio τ, numa linha só, porque o
     `tools/short_audio.py` lê com regex): `["c", a, b]` trecho, `["frz", τ, dur]` congelado, `["rew", de, até, dur]`
     rebobinar, `["card", dur]` cartela. Ordem: o Itham amarrado gritando "GUSTAVO! VOCÊ ENLOUQUECEU?!" (gancho) →
     congelado com disco arranhado e "COMO ELE VEIO PARAR AQUI?" → rebobinar (pedaços do episódio de trás para frente,
     efeito de fita) → o beijo → o ataque ("MEU XUXU É O CARALHO!") → a risada de vilão → os cem dias → a torrada
     queimada → de volta ao Itham amarrado → o Seu Zé → o corredor ("TIRA, TIRA!") → "MINUTOS DEPOIS..." → "Agora
     somos só nós dois!" (com a reação do Itham) → a porta do banheiro ("Socorro...") → "SERÁ QUE O ITHAM SOBREVIVE?".
   - **Câmera:** zooms rápidos nas palavras fortes (`SH_CRASH`, com tremor, clarão e linhas de velocidade),
     empurrões lentos por trecho (`SH_PUSH`), enquadramento manual onde o automático erra (`SH_FOCUS`: o beijo, o Seu Zé
     no balcão, a torrada; `{ w: [x, y, z] }` segue um ponto 3D do cenário, como a porta do banheiro enquanto a
     câmera do episódio desliza) e reação com outra imagem por cima do áudio (`SH_VIS`).
   - **Gestos só do Short** (`SH_GEST`, aplicados no Gustavo depois do `gazeActs`): risada com a mão na boca e a outra
     na cintura, "Calma" com as mãos, mãos no rosto no "xuxuzinho", esfregar as mãos antes do corredor e bater a poeira
     das mãos no "Pronto". Os gestos de fala e o olhar entre personagens (`talkGest`, `gazeActs`) agora também rodam
     no Short: antes ficavam desligados e os bonecos pareciam parados.
   - **Render:** `NODE_PATH=$(npm root -g) node tools/short.js 4 60` (`SH_H=2400` por padrão: o quadro do episódio é
     desenhado maior que 1920 para os zooms não perderem nitidez; ~0,8 s por quadro). Prévia:
     `node tools/short_prev.js prev.jpg 0.5 3 10 ...` (instantes do Short, em s).
   - **Som:** `STEMS=1 /opt/zv/bin/python audio.py` (gera `audio/stem_*.wav`: voz, trilha, efeitos e ambiente, no tempo
     do episódio) e `/opt/zv/bin/python tools/short_audio.py` → `audio/short.wav`. Cada parte é cortada pela mesma
     lista de edição, com cruzamentos curtos (a trilha com 60 ms), e por cima entram os efeitos da edição: impacto no
     primeiro quadro, "whoosh" e baque nos zooms, disco arranhado no congelamento, fita rebobinando, harpa no
     "xuxuzinho", dedos estalando, palmas, o engolir seco da reação e DUN DUN DUNNN na cartela.
   - **ffmpeg:** `-framerate 60 -i frames_short/%05d.jpg -i audio/short.wav -c:v libx264 -preset slow -crf 18 -refs 4
     -pix_fmt yuv420p -af "loudnorm=I=-14:TP=-1.5" -c:a aac -b:a 192k -ar 48000` → `out/supermercado-100dias_short.mp4`.
9. Capas: `NODE_PATH=$(npm root -g) node tools/capa.js` (a cena do jantar do próprio motor + "100 DIAS / COM ELE?!").
   Segunda capa, pedida pelo usuário: `NODE_PATH=$(npm root -g) node tools/capa_corrida.js` → "VENHA CÁ, ITHAM!", o
   Gustavo (olhos de coração, sobrancelha decidida, braços esticados, tracinhos de grito) correndo atrás do Itham
   (olhando para trás com medo, suando). Os bonecos são os do motor (`drawChar`, `walkPose`), sem mudar o desenho; o
   cenário é uma rua 2D desenhada só para a capa (o usuário pediu para não usar cenários do vídeo): céu com raios,
   nuvens, prédios coloridos com toldos, árvores, calçada e rua, com borrão de movimento, linhas de velocidade e
   poeira. Saída `out/supermercado-100dias_capa_corrida.png` e `_vertical.png`; cópias em `docs/capa_corrida*.jpg`.
   Terceira capa, no mesmo script: **"DIA 1 / DIA 100"**, tela dividida por uma faixa branca inclinada. As duas cenas
   ficam **no supermercado do episódio** (pedido do usuário: nada de rua nem de quarto). O painel com `plate` usa o
   cenário 3D como fundo (`plateBg`: recorte da altura inteira centrado em `cx`, desfoque leve). À esquerda (Dia 1), a
   perseguição no corredor cheio (`mk_aisle2`, com borrão de movimento e linhas de velocidade); à direita (Dia 100), o
   mesmo corredor vazio (`mkv_aisle2`, tom lilás, luz em cima da cadeira e vinheta), com o Gustavo louco (olheiras,
   sorriso de dentes, olhos de tamanhos diferentes com pupila pequena e veias, um olho `crazy` que só existe na capa)
   puxando a corda azul do Itham, que está amarrado na cadeira de escritório do Dia 75 (mesmo desenho da `cena.js`),
   com barba, olheiras e lágrimas. O corredor cheio contra o vazio mostra os 100 dias sem texto. Saída
   `out/supermercado-100dias_capa_dias.png` (16:9) e `_capa_dias_vertical.png` (as duas cenas uma em cima da outra);
   cópias em `docs/capa_dias*.jpg`. Cada capa é um item de `LAYOUTS` (painéis, posições e escalas dos bonecos, rótulos);
   um segundo argumento filtra pelo nome: `node tools/capa_corrida.js out capa_dias`.

## Arquivos

| Arquivo | O que é |
|---|---|
| `roteiro_original.txt` | o texto do usuário, sem mudanças |
| `roteiro_pt-BR.md` | o roteiro adaptado, **base de tudo**: falas, o que se vê, sons, edição e a lista do que mudou em relação ao original |
| `vozes_elevenlabs.md` | gerado por `python3 tools/vozes.py`: um bloco de texto limpo por voz, na ordem do episódio |
| `tools/vozes.py` | lê o roteiro (`ler_roteiro()` devolve cena, personagem, nota e fala), gera o `vozes_elevenlabs.md` e estima a duração |
| `docs/referencias/estilo_*.jpg` | referências visuais mandadas pelo usuário: prints de um canal de Shorts com bonecos de cabeça redonda em cenários 3D coloridos |

## Vozes (`audio/vozes/`)

- Arquivos esperados: `1_narrador`, `2_itham_parte1`, `2_itham_parte2`, `3_gustavo_parte1`, `3_gustavo_parte2`,
  `4_seu_ze`, `5_radio` e `6_agente` (`.mp3`).
- Uma fala refeita chega como `NOME_extraN.mp3` e substitui a versão anterior.
- Efeitos opcionais do ElevenLabs: `bob_*.mp3` e `zumbis_*.mp3`.
- **Conferir cada MP3 que chegar:** `/opt/zv/bin/python tools/conferir_vozes.py audio/vozes/ARQUIVO.mp3`. O script
  descobre de quem é a voz, lista as falas que faltam e o texto a mais. A transcrição fica em cache no `.json` ao lado
  do MP3.
- **Já recebidos** (voz Will, "Slow, Confident and Distant", Eleven v4):
  - `1_narrador.mp3`: 12 de 12 falas, 115 s de fala, 2,4 palavras/s.
  - `2_itham_parte1.mp3`: 57 falas (as 56 da parte 1 e mais uma), 147 s de fala, 3,0 palavras/s.
  - `3_gustavo_parte1.mp3` (44 de 44 falas) e `3_gustavo_parte2.mp3` (16 de 16): voz Kaique, estabilidade 31%. A
    primeira versão, com estabilidade 50%, saiu calma demais e foi trocada.
  - "I-Itham?!" saiu "E-Ethan?!" (18,3 s da parte 2). O `montar.py` precisa aceitar "Ethan", "Itan" e "Ítan" como
    "Itham", senão essa fala de uma palavra só não é encontrada.
  - `4_seu_ze.mp3` (24 de 24, voz Sergio), `5_radio.mp3` (2 de 2, voz Leonardo Hamaral) e `6_agente.mp3` (2 de 2,
    voz Leo Antonio). As falas do Seu Zé no corredor são as originais ("TIRA, TIRA! EU VOU CAGAAAAAR!"), a pedido do
    usuário.
  - Falta só `2_itham_parte2.mp3`.
  - O narrador e o Itham usam a mesma voz, como no Ep. 3 (escolha do usuário).
  - A voz fala "Itham" como "Ethan", e o Whisper transcreve "Ethan": é a pronúncia certa.
  - "Que diabos tá acontecendo" saiu como "Que diabo está acontecendo".
  - Na fala "Hahaha... Finalmente!", a risada (165,1 a 166,0 s) vem 0,5 s antes da primeira palavra reconhecida. O
    `montar.py` precisa recuar além dos 0,35 s de sempre nas falas que começam com risada, senão corta a risada.
- **Duração:** 167 falas e 1.654 palavras. A voz deve dar de 10,5 a 11,5 min. Com as cenas sem fala (montagens,
  perseguição, cartelas dos dias), o episódio deve ficar entre 13 e 14 min. Se passar disso, encurte as cenas sem
  fala, sem regravar.
- **Montagem:** um `montar.py` baseado no do `zombie-ep3-pt`, com as falas lidas por `ler_roteiro()` e aceitando os
  arquivos `_parteN` e `_extraN`.
  - As duas falas da abertura (Gustavo: "Ain, Itham!..." e Itham: "Sai! Eu gosto é de mulher!...") tocam de novo no
    Dia 20, sem gravação nova.
  - O Seu Zé gritando no corredor (Dia 75) e falando atrás da porta (Dias 35 e 75) leva um filtro de som abafado.

## O que o usuário pediu para a animação

- **Preservar a história:**
  - Mesma ordem dos acontecimentos, mesmos personagens e mesmo motivo da ida ao mercado (a ração do Bob).
  - Itham preso na cadeira no Dia 75, fuga com a ajuda do Bob no Dia 85 e resgate no Dia 100.
  - Pode melhorar diálogos e acrescentar reações e pequenas situações cômicas, sem contradizer nada.
- **Tom:** o apocalipse tem que parecer perigoso de verdade para o humor funcionar. A comédia usa:
  - reações exageradas;
  - zoom rápido nas reações e close nos olhos no susto;
  - pausa antes da piada, corte seco depois e silêncio constrangedor;
  - o Itham olhando para a câmera;
  - efeitos cômicos só quando reforçam uma piada.
- **Os dias** aparecem só como título na tela, com transição criativa (a etiquetadora de preço do roteiro). Nunca
  narrar a passagem do tempo. A narração entra só quando a imagem não explica.
- **Ritmo:**
  - Meta de 11 a 13 minutos, com gancho no começo e sem repetir a mesma piada.
  - O Gustavo fica cada vez mais exagerado.
  - O suspense cresce até o Dia 75, e a fuga do Dia 85 é movimentada.
- **Personagens:**
  - **Itham:** sarcástico, impaciente e esperto.
  - **Gustavo:** afeminado e dramático, com apelidos carinhosos ("meu xuxuzinho", "meu príncipe") e gestos delicados e
    exagerados.
    - O humor vem da insistência e do exagero dele, **nunca de humilhação** por ser afeminado.
    - Fica claro que o Itham não corresponde e que o Gustavo passa dos limites.
  - **Seu Zé:** experiente, tenta manter a ordem e é sarcástico.
  - **Bob:** aparece em vários momentos, late no perigo e é resgatado junto com o Itham.
- **Visual** (referências em `docs/referencias/`):
  - Bonecos palito de cabeça redonda, com expressões bem visíveis.
  - Cenários 3D estilizados e coloridos, com cara de desenho ou de jogo, luz artística e sombras suaves.
  - Nada de fotorrealismo nem de cenário escuro sem detalhe.
  - O supermercado precisa ter muita personalidade: prateleiras, produtos, caixas e corredores.
  - Outros cenários: depósito, estacionamento, ruas no apocalipse, áreas externas e o resgate.
  - Os mesmos modelos de personagem e a mesma identidade visual do começo ao fim.
