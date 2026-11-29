# E se você tivesse o poder de adaptação do Mahoraga na vida real? — Short animado

Short vertical **2160 × 3840 (4K), 60 fps, ~148 s, H.264 + AAC**. É o mesmo projeto "Histórias IA": o **Cibito**
é o protagonista ("você"), desenhado em 2D, sobre cenários 3D. Neste short o motor foi refeito: os cenários
**não são mais imagens fixas**. Eles são renderizados em 3D a cada quadro, com câmera de verdade (gruas, travellings,
órbitas em volta dos lutadores), e os personagens são **articulados** (braços e pernas com cotovelo e joelho).

**Vídeos finais (narração do ElevenLabs, voz "Will", 144,9 s):**
- `adaptacao-mahoraga.mp4`: 2160×3840 (4K), 60 fps, H.264 High nível 5.2, ~5,2 Mbit/s, 98,4 MB. **É o vídeo principal** (YouTube).
- `adaptacao-mahoraga-2k.mp4`: 1440×2560 (2K), 60 fps, H.264 High nível 5.1, ~5,2 Mbit/s, 98,0 MB.

Os dois usam duas passadas com `-preset slower -tune animation` (próprio para desenho animado), cor em BT.709 (os
quadros JPEG vêm em BT.601 de faixa cheia e são convertidos com precisão) e ficam abaixo de 100 MB, o limite de arquivo
do GitHub. Os 8.876 quadros em 4K levam cerca de 2 h 33 min para renderizar do zero (4 processos, ~1,03 s por quadro)
e a exportação dos dois vídeos levou 1 h 35 min. Áudio AAC 48 kHz, 160 kbit/s, normalizado em −14 LUFS.

> **Duração:** o prompt pedia ~95 s, mas a narração enviada tem 2 min 25 s de fala (sem silêncio no começo),
> então o vídeo acompanha a narração: ~148 s. O YouTube aceita Shorts de até 3 minutos. Nada da história foi cortado.

## Pesquisa: a roda do Mahoraga
- O Mahoraga ("General Divino de Oito Punhos", de Jujutsu Kaisen) tem uma **roda de oito cabos dourada flutuando
  acima da cabeça**, parecida com um leme de navio ou com o Dharmachakra (a "roda da lei" budista).
- A roda **gira quando ele recebe um ataque novo**: é o início da análise. O **número de giros mostra o progresso**
  da adaptação. Quando a adaptação termina, ele fica resistente àquele ataque. Na luta contra Sukuna, as feridas
  fecham no mesmo instante em que a roda gira.
- No vídeo isso virou regra visual: **cada adaptação = um "ka-chunk" de 1/8 de volta** (catraca, giro rápido,
  passa um pouco e assenta, onda de choque dourada, faíscas e tremor). **Cada desafio vencido acende um cabo:**
  escola = 1, corrida = 2, lutas = 3. No final, os oito cabos acendem juntos.
- Fontes: [Jujutsu Kaisen Wiki](https://jujutsu-kaisen.fandom.com/wiki/Eight-Handled_Sword_Divergent_Sila_Divine_General_Mahoraga),
  [Sportskeeda](https://sportskeeda.com/anime/what-mahoraga-s-powers-abilities-jujutsu-kaisen-explained),
  [Anime Hunch](https://animehunch.com/what-are-mahoragas-powers-in-jujutsu-kaisen/).
- O **Mahoraga não é desenhado**. Só a roda aparece, em modelo próprio, sobre a cabeça do Cibito.

## A roda 3D (`wheel.js`)
Modelo 3D próprio, renderizado em WebGL num canvas acima do personagem: aro grosso, anel decorativo, cubo com anel
interno, 8 raios que atravessam o aro e terminam em cabos com pomo, além de esferas nos cruzamentos. Material de ouro
gasto com reflexo do ambiente e brilho especular. A inclinação acompanha a câmera (de baixo vê-se a parte de baixo,
de cima vê-se o tampo). Fica idêntica em todas as cenas e o giro é contínuo do começo ao fim.

## Personagens (`rig.js`)
- Esqueleto 3D simples (tronco, cabeça, braço, antebraço, coxa, canela, pé) **projetado na tela**. A mesma pose
  funciona de frente, de perfil, de 3/4 ou de costas. Os pés encostam sempre no chão (pulo só quando a pose pede).
- Membros em cápsulas com sombra e luz próprias e luz de recorte da cena (sem filtros de camada inteira). O contorno
  é mais fino que nos shorts anteriores, para não parecer história em quadrinhos.
- **A cabeça é uma esfera 3D.** Olhos, sobrancelhas, boca, bochechas, orelhas, óculos e barba têm um lugar fixo na
  esfera e são projetados conforme a cabeça gira e acena. De 3/4 os dois olhos aparecem (o de trás mais estreito,
  perto da borda); de perfil o olho de trás some atrás da cabeça; de costas o rosto some.
- **Cabelo e capuz também são regiões da esfera:** a "linha do cabelo" define o que é cabelo, e só a parte virada
  para a câmera é desenhada (contorno da cabeça + linha do cabelo). Assim o cabelo fica sempre no lugar, de qualquer
  ângulo. O espetado e o crespo têm o contorno recortado; o moicano é uma crista de espetos; o rabo de cavalo, o coque,
  a aba do boné, as orelhas e o focinho do capuz do Cibito são peças 3D com profundidade própria.
- **O capuz do Cibito cobre a cabeça inteira**, menos a abertura do rosto (uma superelipse na esfera). De lado e de
  costas não sobra pele descoberta. O focinho fica sempre opaco: a parte que vai para trás da cabeça é recortada aos
  poucos enquanto ele gira, sem transparência e sem pulo. As orelhas do capuz têm espessura, então de perfil viram
  triângulos e não palitos.
- Olhos, boca e bochechas perto da borda são recortados no círculo da cabeça, sem sair para fora do contorno. As
  sobrancelhas também. Com cabelo raspado ou moicano a orelha fica por cima do cabelo (antes aparecia através dele).
- **O cabelo contorna a orelha.** No cabelo de lado, rabo de cavalo, coque e boné, a linha do cabelo sobe num arco
  suave em cima da orelha (costeleta na frente, cabelo descendo atrás dela até a nuca). Antes ela passava no meio
  da orelha e, de perfil, a metade de baixo parecia um olho fechado no meio da cabeça. A orelha fica por cima do
  cabelo (só o crespo e o espetado, que são volumosos, cobrem a orelha inteira). A dobra interna da orelha só
  aparece quando a abertura dela está virada para a câmera; de costas vê-se o verso liso.
- Sombra própria do tronco, da cabeça e do cabelo **recortada pela própria forma** (não vaza para fora do corpo) e
  contorno desenhado por cima. Braço e antebraço são ordenados separadamente na profundidade (mão atrás da cabeça
  fica atrás da cabeça).
- **Sentados de verdade na cadeira.** As cadeiras da sala foram feitas na medida dos alunos: assento a 31,5 cm, a
  altura em que fica o quadril com os pés no chão (antes era 47 cm, cadeira de adulto, e o quadril ficava 15 cm
  abaixo do assento). O encosto agora fica preso nos pés de trás. Como os personagens são 2D, quando a câmera está
  atrás de um aluno a cena desenha por cima dele os móveis que estão mais perto da câmera do que ele: o encosto
  cobre as costas, o assento esconde as pernas e a carteira da fileira de trás esconde os pés. Antes eles pareciam
  flutuar na frente da cadeira. Isso é feito com a silhueta de cada personagem (pernas, braços, tronco, cabeça) e a
  profundidade real de cada parte do corpo, então as mãos em cima da carteira continuam aparecendo e um aluno na
  frente de outro não é coberto por engano.
- **Cibito** com o capuz original, em quatro figurinos: escola, corrida (regata e número 8), luta (shorts e
  luvas pretas com dourado) e casual.
- Elenco original: professor, 10 alunos, 6 corredores (regatas, números de peito, tênis) e 8 lutadores (luvas,
  bandagens, botas, shorts com faixa; o campeão tem cinturão). Também há juiz de largada, árbitro de boxe e treinador.
  Os corredores e lutadores seguem as roupas das imagens de referência enviadas, sem copiar nenhum desenho.
- Poses: parado, andando, sentado, escrevendo, correndo (com "qualidade" de 0 = desajeitado a 1 = técnica perfeita),
  guarda de boxe, jab, direto, gancho, uppercut, esquivas (para os lados, abaixando, para trás), comemorando.
  As cenas cômicas têm poses próprias: passos gigantes, correr de costas, braços em hélice, zigue-zague, pular numa
  perna só, golpes de olhos fechados, tropeço fingido e pião.

## Cenários 3D ao vivo (`sets.js`, `lib.js`)
| Cenário | Detalhes |
|---|---|
| **Sala de aula** (manhã) | 3 janelas com céu e nuvens, cortinas, fachos de sol, quadro-negro com fórmulas, relógio de parede **com ponteiros animados**, 16 carteiras e cadeiras coloridas, mesa do professor (globo, livros, maçã), mural, estante, tabela periódica, porta, planta |
| **Estádio de atletismo** (entardecer) | pista oval de 8 raias com marcações, gramado listrado, linha de chegada, arquibancadas em volta com **público animado**, cobertura, 4 torres de iluminação, **placar eletrônico** (1500 M / ÚLTIMA VOLTA), placas de LED, 13 bandeiras balançando, colchão de salto, cones |
| **Ginásio de boxe** | ringue com lona e emblema, 4 cordas, postes e protetores vermelho/azul, saia com LED, escadinha, treliça com refletores e **fachos de luz**, telão cúbico, mesas de imprensa, grades, arquibancadas nos quatro lados e nos cantos, parede e teto escuros, neblina |
| **Espaço mental** | grade dourada infinita, partículas e ícones dos desafios girando em volta |

Cada material tem o seu shader especializado: pista, plateia (cada pessoa com camisa, pele e pulo próprios), lona,
quadro-negro, céu, LED, ouro e grade. Isso deixou a renderização 8× mais rápida que o shader único dos projetos
anteriores. A profundidade de campo dos closes é feita renderizando o cenário em resolução menor.

## Planos (49)
| Trecho | O que acontece | Cenário |
|---|---|---|
| Gancho (0–4 s) | a roda se forma de partículas em close e dá o 1º "ka-chunk" · a câmera abre: no ringue, o golpe do adversário passa direto (câmera lenta, imagens residuais douradas) · "O PODER DE ADAPTAÇÃO" | ginásio |
| Corpo e mente | o Cibito olha as mãos, o corpo ganha contorno dourado e a mente brilha · órbita com os ícones dos desafios (prova, tênis, luva, fogo, neve...) | espaço mental |
| Escola | plano geral (professor no quadro) · close confuso com "?" · o professor distribui a prova · por cima do ombro: fórmulas difíceis · rosto suando · **a roda aparece e gira** · fórmulas voam da folha para a cabeça e viram vistos · relógio acelerado · escrevendo em alta velocidade → "fácil" · o professor mostra a nota 10 · a turma inteira olha (confete) · contra-plongée: "apenas a primeira" | sala de aula |
| Corrida | grua das torres até a largada (placar 1500 M) · tiro de partida, todos saem e ele tropeça · por trás: os adversários se afastando · linhas de leitura douradas nos adversários, a técnica melhora até ficar perfeita (imagens residuais) · placar "ÚLTIMA VOLTA" · ultrapassagem de frente · adversários inconformados · **passos gigantes · de costas · braços em hélice · zigue-zague com a trajetória prevista em dourado** · os quatro desabam · rompe a fita em câmera lenta e comemora (2º cabo) | estádio |
| Lutas | os refletores acendem um a um · ele entra no ringue tremendo · 1º combate: apanha e vê estrelas · close: **a roda começa a girar** · 2º: desvia de tudo em câmera lenta · 3º: jab, jab, direto, uppercut · os adversários desesperados com o treinador · **uma perna só · olhos fechados (acerta o poste) · tropeço fingido (cai de verdade) · pião (fica tonto e cai)** · todos no chão · órbita heroica (3º cabo) | ginásio |
| Final | o campeão entra · close: "Como podemos derrotar alguém que aprende com tudo?" · o Cibito responde (boca na voz) · no "adaptar", o último "ka-chunk": **os oito cabos acendem**, onda de choque pelo ginásio, o campeão recua, a câmera abre e escurece | ginásio |

**Botão de like (últimos 10 s).** Faltando 10 s para o fim (137,9 s a 142,9 s), um botão de like aparece embaixo,
centralizado logo abaixo das legendas, e fica 5 s na tela. Ele é desenhado em vetor na camada de interface
(`LIKE` no fim de `main.js`), então sai nítido em 4K e não treme com a câmera. Ele entra com um pulo e um brilho de vidro.
Uma mãozinha de luva entra por baixo e toca no polegar, e o botão afunda. Uma onda vermelha se espalha a partir do toque,
o polegar dá um salto e estouram corações, bolinhas douradas e brilhos. Ele fica vermelho e pulsando e sai encolhendo.
Os sons são um "pop" na entrada, um clique no toque, um "plim-plim" subindo e um sopro na saída. O clique e o
"plim-plim" são gerados sem ruído aleatório, então o resto da mixagem continua idêntico.

## Áudio (`audio.py`, `sfxlist.js`)
- **Trilha original**, sintetizada no próprio script (nenhuma música de terceiros), em três climas:
  - **Escola:** ré menor, 92 bpm, pizzicato e celesta, curiosa e misteriosa. Cresce em cordas quando a roda aparece,
    vira um arpejo acelerado enquanto o cérebro analisa e resolve em ré maior no "fácil".
  - **Corrida:** mi menor, 150 bpm. Bateria acelerada, baixo em semicolcheias, metais e guitarra. Quebra cômica
    (baixo saltitante) nas estratégias absurdas e chegada triunfal.
  - **Luta:** ré menor, 120 bpm em meio tempo. Taikos, metais graves e coro, com tema heroico no "continuava girando".
  - **Final:** só cordas graves e coração; silêncio antes de "adaptar"; golpe e acorde maior com coro.
- **~230 efeitos** presos aos mesmos tempos da imagem: o "ka-chunk" mecânico da roda (catraca, metal, baque e
  brilho; maior nos giros principais e enorme no final), giz, papel, relógio acelerado, lápis, carimbo, "ohhh" da
  turma, tiro de largada, sino da última volta, passadas, torcida, "boing" dos passos gigantes, apito de deslizar,
  hélice, zigue-zague, fita, refletores, sino do ringue, socos, esquivas, passarinhos de tontura, "bonk" no poste,
  pião, quedas e batimentos, e no fim o pop, o clique e o "plim-plim" do botão de like.
- Ambiências: ginásio, estádio, sala (passarinhos lá fora) e espaço mental. Tudo abaixa sob a voz, e a mixagem final
  é normalizada em −14 LUFS.

## Narração e sincronia
A voz é a gravação do ElevenLabs enviada (`audio/narracao-elevenlabs.mp3`), sem cortes. O tempo de cada palavra
saiu de `alinhar_dtw.py`, que compara a gravação com uma voz provisória do mesmo texto (`narracao.py`, espeak-ng
com MBROLA, em `audio/provisoria/`) e transfere os tempos. Cada corte, giro da roda, golpe, efeito e legenda está
preso à palavra exata (`wt(frase,'palavra')` em `main.js`).

## Como refazer
```
python3 narracao.py                                   # voz provisoria (guia de tempo)
python3 alinhar_dtw.py audio/narracao-elevenlabs.mp3  # tempos reais de cada palavra -> roteiro.json
./refazer.sh 4                                        # trilha, efeitos, legendas, quadros 4K 60 fps e MP4
node pvt.js 5 27.3 66.8                               # previa de quadros -> _pv/pvt.jpg  (--hd = 4K, --big = miniaturas grandes)
node vis.js sala 0 1.6 4.2 0 1.2 -4 1.0               # conferir um cenario de qualquer ponto de vista
node charvis.js                                       # folha de personagens e poses
```
Arquivos: `main.js` (os 49 planos), `engine.js` (montagem do quadro: câmera 3D, camadas, efeitos), `rig.js`
(personagens e poses), `wheel.js` (a roda), `sets.js` (cenários), `lib.js` (matemática, geometria e shaders),
`sfxlist.js` (efeitos e deixas), `audio.py` (síntese, trilha e mixagem), `caps.py` (legendas), `render.js`
(quadros em 4 processos), `exportar.sh` (os dois MP4: 4K e 2K).
Requisitos: Node.js com Playwright e Chromium; Python 3 com numpy; ffmpeg com libx264 e libass; espeak-ng e mbrola-br3
(só para a voz provisória).
