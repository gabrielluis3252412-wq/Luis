# Você Sobreviveria 100 Dias em um Supermercado com Seu Amigo Apaixonado por Você?

Episódio avulso em **português do Brasil**: comédia com apocalipse zumbi. Personagens: Itham, Gustavo, Seu Zé e o
cachorro Bob.

**Estado:**
- As vozes estão prontas e montadas: `audio/narracao.wav`, 677,9 s, 167 falas.
- O usuário mandou um print de um Short do Ricks Clips (escritório em 3D toon com contorno preto, teto branco com grade,
  carpete azul saturado, bonecos de membros brancos com contorno e legenda branca grande) e pediu **um protótipo antes
  da animação completa, com os cenários nesse estilo**.
- O protótipo é o trecho do Dia 1 (τ 166,5 a 220,0 s, cerca de 53 s) no mercado do Seu Zé.
  - A v1 (`out/prototipo_dia1.mp4`) foi aprovada ("ficou bom"), com um pedido: ficar o mais parecida possível com as
    referências novas (`docs/referencias/estilo_sino.jpg`, `estilo_japao.jpg` e `estilo_caixa.jpg`) e ter cores mais
    vivas.
  - A v2 (`out/prototipo_dia1_v2.mp4`) tem paleta saturada (parede verde com rodapé laranja, teto creme com grade
    escura, piso xadrez azul forte, gôndolas vermelhas e caixas amarelos), o look "Medium High Contrast", uma textura
    leve nas superfícies (`TEXVAR` no `toon.py`), contorno de 5,6 px e fundo desfocado nos closes.
  - A v2 está **esperando a aprovação do usuário** antes da animação completa.
- Câmeras prontas: `mk_wide`, `mk_caixa` (com camada B), `mk_ots`, `mk_aisle` e `mk_front` (com camada B; ainda não usada).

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
   Para a prévia, rode `NODE_PATH=$(npm root -g) node pvt.js prev.jpg 167 n172 ...`, em que o `n` usa o tempo da narração.
4. Planos: `engine/dia1.js` (Dia 1), com os auxiliares de câmera e de atores do `engine/ep.js` e os efeitos cômicos do
   `engine/fx.js` (corações, pétalas, gotas de suor, linhas de velocidade e marcas de susto).
5. Som: `/opt/zv/bin/python audio.py [τ0 τ1]`. Os efeitos e a trilha são sintetizados em `tools/sfx.py`.
6. Render de um trecho: `T0=166.485 T1=220.03 OUT=frames_proto NODE_PATH=$(npm root -g) node render.js 4 60 1440`.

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
