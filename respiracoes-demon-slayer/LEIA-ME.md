# E se você usasse as respirações de Demon Slayer na vida real? — Short animado

Short vertical **1440 × 2560 (2K), 9:16, 60 fps, ~105 s, H.264 + AAC (−14 LUFS)**, com o **Cibito** (o mesmo
desenho, rig `rigpack.js` do Clones das Sombras) dentro de **cenários 3D desenhados ao vivo** (WebGL2, estilo
desenho), efeitos de fogo, partículas e caligrafia, tudo gerado por código.

- **Vídeo:** `respiracoes-demon-slayer.mp4`: 1440×2560 (2K), 60 fps, 6.325 quadros, 105,4 s, H.264 High nível 5.1
  (CRF 19, ~7,1 Mbit/s), AAC 48 kHz, **94,1 MB** (cabe no GitHub inteiro, sem partes), **−14,0 LUFS**, pico −1,2 dBFS.
  Versão 3: narração da ElevenLabs (seção *Narração*), render completo de novo e revisado: decodificação sem erro,
  vídeo 105,42 s / áudio 105,41 s, `verificar.py` só aponta o CLANG, o "desbloqueado" e a órbita rápida da câmera;
  `blocos.py` só cortes/transições; folhas de contato a cada 1 s conferidas (legenda repetida "SAMURAIS" corrigida).
- **Conferido no arquivo final:** decodificação completa sem erro; vídeo 93,18 s e áudio 93,16 s; nenhum quadro
  faltando; `verificar.py` (luminância e diferença quadro a quadro): nenhum flash de 1 quadro isolado, os únicos
  clarões são os impactos (CLANG e "desbloqueado"), que entram num quadro e somem suavemente em ~10 quadros.
  Na revisão foram refeitos 4 trechos: o título e a barra "FORÇA?" que encostavam no rosto/capuz, o rótulo do nervo
  sob o gráfico e o fim da pausa dramática, em que a câmera recuava para dentro da pedra (quadros escuros).
- **Versão 2 (golpes realistas, pedido "veja como um samurai bate com a espada"):** todos os golpes seguem o
  kendo/kenjutsu (seção *Movimentos de espada*); `espada-golpes.jpg` mostra 16 momentos (saque, men, kesa-giri,
  física, golpe de fogo, nōtō). Na revisão quadro a quadro desta versão foram corrigidos:
  - saque: a mão esquerda pulava para a frente por 3 quadros → fica na bainha e depois desliza até o cabo;
  - nōtō: a lâmina girava 133° de um quadro para o outro → 4 fases contínuas (chiburi, dorso na mão esquerda,
    desliza, entra) e a mão direita fica no cabo depois do clique; os sons seguem as fases;
  - física: o holograma estava de costas para a pedra (já na versão 1) → agora encara o alvo e o arco "v" fica
    na frente, no caminho da lâmina;
  - kime: o ponto vermelho ficava na cabeça da silhueta → marca de impacto em tinta na ponta da lâmina;
  - raio-X: 2 quadros com um retângulo preto (um pixel NaN no brilho de borda, `pow` de base negativa, espalhado
    pelo bloom) → base limitada a 0..1 e NaN/Inf zerados no pós; `blocos.py` varre o filme todo atrás disso;
  - textos: a barra "FORÇA?" saiu de cima das mãos; a legenda do nōtō desceu para baixo das mãos; a palavra longa
    em destaque (ex.: DESESPERADAMENTE) não encosta mais na vizinha (cresce menos).
  - Conferido de novo no arquivo final: decodificação completa sem erro; `verificar.py` só aponta os clarões dos
    impactos (CLANG e "desbloqueado") e a órbita rápida da câmera em 75,5 s (contínua); `blocos.py` só aponta
    cortes e transições.
- **Limitação conhecida:** o boneco é desenhado espelhado (eixo x do rig): de frente, a bainha aparece no quadril
  direito dele, e a mão do cabo é a esquerda. Para ele ficar destro (bainha à esquerda) é preciso espelhar o
  personagem (projeção do rig, da katana e da bainha) e rever todos os planos.
- `quadros-principais.jpg`: 12 quadros do render 2K (versão 3). `espada-golpes.jpg` é da versão 2 (tempos da voz antiga).
- **Duração:** o prompt pedia 90 s; o roteiro tem 260 palavras e, mesmo com a fala rápida de Shorts, a narração
  ocupa ~82 s. Somando as pausas dramáticas pedidas (3 s só de música no campo de chamas, o "E então..."), o vídeo
  ficou com **93 s**. Nada do texto foi cortado nem trocado.

## Narração (importante)
A voz é a **definitiva da ElevenLabs (voz "Will – Deep, Smooth and Affectionate", eleven v4)**, enviada pelo dono
do canal: `audio/narracao-elevenlabs.mp3`. O texto dela é diferente do roteiro original em vários trechos (ex.:
"achando que isso vai te deixar mais forte", "conhece dois conceitos dos antigos samurais", "Respiração calma, mente
focada"); o roteiro (`narracao.py`, lista `R`) e as legendas agora seguem **o que é falado** (grafia corrigida:
katana, Zanshin, Kime). A frase "e que a coordenação entre eles é essencial..." não existe na gravação: as fibras e
o gráfico da coordenação ficaram em "precisam trabalhar juntos".
- `alinhar.py` transcreve a gravação (faster-whisper **medium**, 227 de 227 palavras casadas), corta cada frase **no
  silêncio real** (não no fim da palavra dado pela transcrição, que comia finais) e remonta com as **pausas naturais
  da voz** (limitadas a 0,1–0,4 s), mantendo as pausas dramáticas do vídeo (3 s das chamas, antes do CRACK etc.) e
  0,75 s depois de "Seus movimentos melhoram" (o bambu precisa cair). Onde a fala é colada ("músculos / precisam",
  "juntos / e que", "aparece / e, então") corta no vale de energia e emenda sem pausa nem fade: soa contínuo.
- Planos reajustados ao texto novo: guindaste da abertura mais longo (sobe e continua avançando), close do título com
  a respiração contada do início do plano, raio-X começa em "humano" (golpe a partir de "descobre"), vaso em "demais
  do sangue", física em "golpe" (dá tempo às fibras e ao gráfico).
- Duração: **105,4 s** (a voz nova fala ~94 s; antes eram 82 s).

## Pesquisa (o que foi conferido)
- **Demon Slayer:** a *Respiração da Concentração Total* é a base de todos os estilos (o espadachim controla a
  respiração para levar mais ar ao corpo); os estilos elementais (Chamas, Água...) são, no anime, representações
  visuais dos golpes. A equipe do anime citou as gravuras **ukiyo-e de Hokusai** como inspiração dos efeitos.
  Aqui o fogo é **original** (espirais e línguas de chama em faixas recortadas, inspiradas na estética ukiyo-e);
  nenhum personagem, uniforme, brinco ou símbolo da obra aparece.
- **Hiperventilação:** respirar rápido demais elimina CO₂ (hipocapnia), o pH do sangue sobe (alcalose
  respiratória) e os **vasos do cérebro se estreitam**, chegando menos sangue → tontura, formigamento.
  No vídeo: pulmões arfando, alvéolos com o CO₂ saindo em excesso, medidor de CO₂ caindo, pH de 7,4 para 7,6
  e as artérias do cérebro se estreitando.
- **Samurais e Zen:** o Zen ganhou patronos entre os guerreiros no período Kamakura (1185–1333), e o zazen
  (meditação sentada) atraía pela disciplina e concentração. O vídeo só mostra isso (samurai meditando no
  rolo de pintura); nada de poderes nem feitos inventados.
- **Zanshin (残心, "mente que permanece"):** atenção e prontidão que continuam depois da técnica (kendo,
  karatê, kyudo). **Kime (決め, de *kimeru*, decidir):** a concentração de toda a técnica no instante decisivo.
  Os caracteres são traçados pincelada a pincelada na ordem correta (dados do KanjiVG).
- **Corpo:** o córtex motor manda o sinal pela medula até os neurônios motores; na junção neuromuscular o
  sinal faz as fibras contraírem juntas. Num golpe eficiente a sequência vai do chão para a ponta:
  pernas → quadril → tronco → braços (cadeia cinética; estudos de esgrima e karatê mostram esse padrão).
- **Física:** energia do golpe = ½·m·v² (dobrar a velocidade quadruplica a energia); a força depende de
  massa, velocidade e de como a energia é transferida pela cadeia até o fio da lâmina.
- Fontes: [Hypocapnia (Wikipedia)](https://en.wikipedia.org/wiki/Hypocapnia),
  [Hypocapnia and cerebral hypoperfusion (PubMed)](https://pubmed.ncbi.nlm.nih.gov/9731612/),
  [Zanshin (Wikipedia)](https://en.wikipedia.org/wiki/Zanshin), [残心 (Jisho)](https://jisho.org/word/%E6%AE%8B%E5%BF%83),
  [Japanese Zen (Wikipedia)](https://en.wikipedia.com/wiki/Japanese_Zen),
  [Reconsidering Zen, Samurai and the Martial Arts](https://core-prod.cambridgecore.org/core/services/aop-cambridge-core/content/view/93EC86B75F215192CD2FAC74831DAC82/S1557466016012857a.pdf/reconsidering-zen-samurai-and-the-martial-arts.pdf),
  [Kinematic chain in the fencing lunge (PMC)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7857475/),
  [Demon Slayer: Fire Breathing FX (80.lv)](https://80.lv/articles/demon-slayer-s-fire-breathing-fx-recreated-in-after-effects),
  [Are Demon Slayer's elemental effects canon? (Game Rant)](https://gamerant.com/are-demon-slayers-elemental-effects-canon/).

## Planos (presos à narração)
| Trecho | O que acontece | Onde |
|---|---|---|
| Gancho | guindaste do chão revelando a pedra gigante com a corda sagrada · close: ele puxa o ar, título "Respiração da Concentração Total" · linha de corte "ao meio?" · saca a katana (brilho) | clareira, manhã |
| Respirar rápido | arfando cada vez mais rápido (sons presos à fase da respiração), medidor de respirações/min, barra "FORÇA?" | clareira |
| Tontura | olhos em espiral, estrelinhas, câmera girando, "TONTURA!" | clareira |
| CO₂ | pulmões 3D arfando (ar entrando/saindo) · alvéolos com capilares (azul → vermelho), O₂ entrando e **CO₂ saindo em excesso** · dentro do vaso: CO₂ no sangue caindo, pH subindo · cérebro com as artérias se estreitando | dentro do corpo |
| Caçadores | pintura em tinta: respiração desesperada ✕ e o caçador calmo ✓ com enso · ele de volta à clareira respirando devagar (círculo da respiração) e movendo a espada junto | papel / clareira |
| A espada bate | golpe, **CLANG!**, faíscas, a pedra intacta | clareira |
| Samurais | rolo pendurado se desenrolando (samurai meditando, kanji 侍 e carimbo) · **残心 Zanshin** traçado + ondas de atenção em volta do samurai · **決め Kime** + linhas de foco no instante decisivo | tinta sumi-e |
| Controla melhor | corte limpo num bambu (a ponta desliza e cai) | bambuzal com névoa |
| Falta alguma coisa | fim de tarde diante da pedra: respiração ✓, zanshin ✓, ? | clareira |
| Corpo humano | acampamento à noite lendo um livro de anatomia · **raio-x 3D** que segue a pose: cérebro → medula → nervos, músculos acendendo em sequência · **fibras musculares** e junção neuromuscular · gráfico da coordenação | acampamento / corpo |
| Física | holograma: velocidade (setas), massa (m), energia subindo pela cadeia do chão até a lâmina, gráfico E = ½·m·v² | holograma |
| Desbloqueio | respiração, zanshin/kime e músculos/energia entram nele, "DESBLOQUEADO!" | sonho |
| **Absolut cinema** | chega à pedra à noite · olhos fechados, respiração calma, vento · a lâmina esquenta e brilha (reflexo no rosto) · **o campo de chamas acende em onda** · órbita revelando as chamas em espiral, passando por trás dele · mergulho no rosto, **olhos se abrem em brasa**, pausa dramática | clareira à noite |
| O golpe | avanço e golpe em câmera lenta com **arco de fogo** seguindo a ponta da lâmina | clareira |
| A pedra treme / rachadura | tremor e poeira · close na **rachadura brilhante** descendo pela pedra (a câmera segue a fenda) | clareira |
| E então... / CRAAACK! | de costas, guarda a katana: clique → **a pedra se parte**: metades se afastam, fragmentos com quique, poeira, onda de choque, clarão | clareira |
| Final | as duas metades no chão · "qual Respiração você tentaria desbloquear?" com Água / Chamas / Trovão / Vento e "comenta aqui!" | clareira |

## Movimentos de espada (como no kendo/kenjutsu)
Os golpes seguem a mecânica real da espada japonesa (`KEN` em `props.js`); os braços seguem a katana por
cinemática inversa:
- **Kamae (chudan):** pé direito à frente, calcanhar esquerdo levantado, tronco reto, mão esquerda a um punho
  do umbigo e a ponta na altura da garganta do alvo.
- **Furikaburi:** a espada sobe por cima da cabeça com a lâmina para trás; o peso vai um pouco para trás.
- **Golpe:** o pé da frente avança e bate (fumikomi), o quadril empurra, os braços estendem; a lâmina começa
  devagar, acelera, "atrasa" em relação às mãos e estala no fim (te-no-uchi), parando firme com um tranco curto.
  O tronco fica ereto (não se curva).
- **Zanshin:** depois do corte a postura e o olhar continuam; no rolo de tinta, a ponta volta devagar para o alvo.
- **Kesa-giri:** corte diagonal do lado da cabeça até o quadril oposto (bambu e o corte lento da respiração).
- **Nukitsuke (saque):** a mão esquerda segura a boca da bainha; a lâmina desliza para fora em linha reta enquanto
  a bainha gira e recua (saya-biki) e, quando a ponta sai, varre na horizontal. A mão esquerda continua na bainha
  durante o corte e só depois desliza até o cabo (as duas mãos fecham a guarda), sem saltos.
- **Nōtō (guardar):** chiburi (sacudida para a direita) → a ponta passa pela frente e o dorso da lâmina pousa na
  mão esquerda, na boca da bainha, apontando para a esquerda → a mão direita vai para a frente/direita e o dorso
  desliza pela mão até a ponta encontrar a boca, que gira para receber a lâmina → ela entra devagar até o clique
  (a bainha vem ao encontro). Depois do clique a mão direita fica no cabo (zanshin).
- Cada fase começa exatamente onde a anterior termina (conferido por quadro: direção da lâmina e posição das mãos
  sem saltos; os giros mais rápidos são o estalo do chiburi e a varrida do saque, ~15–28° por quadro, de propósito).
- Na pausa da respiração calma, ele **inspira subindo a espada** e **solta o ar cortando**, como no treino real.
- Como o boneco tem braços curtos (proporção de desenho), o saque e o nōtō usam o giro da bainha para a lâmina
  inteira sair/entrar, e nos planos de frente o golpe é visto de lado ou em 3/4 para as mãos não cobrirem o rosto.

## Como funciona
- **Motor (`motor.js`)**: personagem 2D articulado (rig, expressões, olhos em espiral e em brasa), câmera 3D,
  transições, legendas (palavra falada em destaque, cabem sempre na largura), luz do personagem por cenário.
- **3D ao vivo (`gl3d.js`)**: WebGL2 com sombreamento de desenho (2 tons, sombra colorida, borda iluminada),
  **contorno de tinta**, sombra do sol, neblina, céu com montanhas em camadas, partículas instanciadas, fitas 3D,
  brilho (bloom), profundidade de campo e ar quente. Cada quadro é desenhado **atrás e na frente** do personagem
  (corte pela profundidade dele): as chamas o envolvem de verdade.
- **Cenários (`mundo.js`)**: clareira com pedra gigante (cortes planos de pedra lascada, musgo, estratos), corda
  sagrada com papéis, lanterna de pedra, pinheiros/bordos/cedros, grama que balança, folhas; dia, fim de tarde e
  noite com lua e estrelas; bambuzal. A pedra é cortada de verdade em duas metades fechadas para o final.
- **Fogo (`fogo.js`)**, **corpo (`corpo.js`)**, **tinta/holograma/interface (`tinta.js`)**, **katana e poses
  (`props.js`)**: a katana é desenhada por código e os braços seguem a espada por **cinemática inversa**.
- **Áudio (`audio.py`)**: trilha original sintetizada (taiko, koto, shakuhachi, cordas, coro; escala japonesa
  *in*), por seção: suspense, investigação, atmosfera japonesa, crescendo das chamas, silêncio dramático, impacto
  e final heroico. ~150 efeitos presos às palavras (respiração no ritmo do arfar, vento, espada, CLANG, pincel,
  sinos, zaps dos nervos, fogo, rachadura, CRAAACK, fragmentos).
  **A voz tem prioridade** (medido em loudness com ponderação K, como o ouvido): enquanto ele fala, os efeitos
  ficam pelo menos 8 dB abaixo da voz e a música/ambiente 10 dB abaixo; nas pausas, nada passa do volume médio
  da narração (+1 dB). Antes disso os efeitos encostavam ou passavam da voz em 60% das falas (até +36 dB no golpe
  de fogo) e o CRAAACK ficava 15 dB acima da narração. `DUMP=1 python3 audio.py` grava as trilhas separadas
  (`audio/_stems.npz`) para conferir; `SOAUDIO=1 ./exportar.sh` troca só o áudio do MP4.

## Como refazer
```
apt-get install mesa-vulkan-drivers libegl-mesa0   # WebGL no Mesa llvmpipe: ~3x mais rapido que o padrao
pip install piper-tts faster-whisper librosa        # so para gerar/alinhar a narracao
python3 narracao.py /pasta/modelos      # (voz provisoria) narracao + tempos das palavras -> roteiro.js
python3 alinhar.py voz.mp3 /pasta/modelos   # (voz definitiva) no lugar do passo acima
python3 audio.py                        # trilha, efeitos e mixagem -> audio/mix_final.wav (-14 LUFS)
node build.js                           # monta story.html
node pvt.js 12.5 40 75                  # previa de quadros -> pvt.jpg (--hd = 2K)
node render.js 3                        # quadros 1440x2560 em frames/ (~2 h em 4 nucleos)
python3 verificar.py                    # flashes e saltos quadro a quadro
python3 blocos.py                       # retangulos pretos (NaN) que aparecem num quadro so
./exportar.sh                           # MP4 final
```
Para refazer só alguns trechos: apague os quadros em `frames/` e rode `node render.js 3 60 1.333333333333 inicio fim`
(ele só renderiza os que faltam); `refazer_espada.sh` e `refazer_extra.sh` são os trechos refeitos na versão 2.
Os tracos dos kanji vêm do **KanjiVG** (© Ulrich Apel, CC BY-SA 3.0).
