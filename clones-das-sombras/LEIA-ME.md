# E se você tivesse os clones das sombras na vida real? — Animação de 15 min (16:9)

Vídeo horizontal para o YouTube tradicional: **2560 × 1440 (2K), 60 fps, ~15 min 13 s, H.264 + AAC**. É o
mesmo projeto "Histórias IA": o **Cibito** é o protagonista ("você"), e os clones são cópias idênticas dele.

> **Duração:** o prompt pedia ~12 minutos, mas as duas narrações enviadas somam 14 min 55 s de fala
> (8 min 3 s + 6 min 52 s). Nada foi cortado nem acelerado: o vídeo acompanha a narração, com ~9 s de abertura
> sem voz (o gancho) e ~8 s de encerramento.

## O vídeo final
Está em **`partes/`**: o filme inteiro em 9 pedaços de até 87 MB cada (de 43 s a 2 min 30 s), porque o GitHub não
aceita arquivos acima de 100 MB. Os cortes caem nos quadros-chave e são escolhidos pelo tamanho real de cada trecho.
Esta versão já tem **todos os cenários novos em estilo desenho** (veja "Direção de arte 3D em estilo desenho") e a
**animação corporal nova**: caminhada com pés plantados, respiração, peso, giros e transições suaves (veja "Animação
corporal"), com os passos sincronizados no som. Também traz as correções de "Revisão do vídeo", **sem o
pisca-pisca nas roupas e nos cenários** (veja "Pisca-pisca nas roupas e nos cenários") e com a **cena da cama
refeita** (veja "A cena em que ele deita na cama").
Para ter o arquivo único, rode `./juntar.sh` (une os pedaços sem recodificar, ~2 s) e use `clones-das-sombras-2k.mp4`.
Os pedaços também tocam sozinhos, em ordem (`parte00` … `parte08`).

| | |
|---|---|
| Resolução | 2560 × 1440 (2K), 16:9 |
| Quadros | 60 fps, 54 803 quadros |
| Duração | 15 min 13 s (913,4 s) |
| Vídeo | H.264 High, CRF 17, BT.709, quadro-chave a cada 10 s, ~6,1 Mbit/s |
| Áudio | AAC 192 kbit/s, 48 kHz, estéreo · −14,1 LUFS (alvo do YouTube), pico −1,5 dBTP |
| Tamanho | 716 MB |

Conferido no arquivo final: todos os 31 trechos com o número exato de quadros, emendas de 30 em 30 s sem salto,
`juntar.sh` reconstrói o mesmo vídeo (54 803 quadros, vídeo e áudio idênticos byte a byte) e a decodificação
completa dos 54 803 quadros não dá erro. As duas cenas da cama foram conferidas quadro a quadro no vídeo final.

## Personagens (iguais à folha enviada)
Os personagens usam o **`rig.js` do projeto Mahoraga, sem alteração no desenho** (copiado em `rigpack.js`, dentro
de um escopo próprio). É o mesmo boneco das folhas de rotação que você mandou: esqueleto 3D projetado (braço e
antebraço, coxa e canela), **cabeça como esfera 3D** que gira de frente, 3/4, perfil até de costas, e o **capuz do
Cibito** com orelhas, focinho e franja no lugar em qualquer ângulo.
- **Cibito e os clones:** o mesmo personagem (`CIB`, figurino casual). Todos os clones são cópias perfeitas.
- **Mãe** (`MAE`, coque, Dia 10) e **amiga da chamada de vídeo** (`AMG`, rabo de cavalo, Dia 6), no mesmo sistema.
- Poses novas para este vídeo (`ACT` em `cenas.js`): selo das mãos do Kage Bunshin, ler, escrever, digitar,
  cozinhar, beber café, celular, tablet, prancheta, caixa, cesto, lupa, cartões de vocabulário, apontar, acenar,
  comemorar, espreguiçar, andar (de perfil e de 3/4), sentar à mesa e no sofá. Os objetos ficam nas mãos (`fx.js`).
- Os personagens recebem a luz de cada cenário na própria cor (sem filtros de camada), por isso o render ficou
  rápido.

## Animação corporal (`anim.js`): personagens vivos, com peso e passos de verdade
Antes, a caminhada era um balanço fixo das pernas (mesmo ritmo em qualquer velocidade) enquanto o corpo era
arrastado pelo cenário, muitas vezes de frente para a câmera andando de lado: os pés patinavam e o corpo parecia
transportado. As trocas de pose eram instantâneas e o personagem parado ficava quase imóvel. Agora há uma camada de
movimento entre o roteiro e o desenho (o desenho dos personagens continua o mesmo):

- **Ensaio do plano:** na primeira vez que um plano é desenhado, o roteiro dele roda quadro a quadro (60 qps) só
  registrando onde cada personagem está e qual pose foi pedida. Com o caminho inteiro (passado e futuro), cada quadro
  é calculado de forma determinística: sai igual em qualquer processo e em qualquer ordem de render.
- **Caminhada com pés plantados:** o pé de apoio fica parado no chão (posição fixa no mundo, com correção de
  perspectiva) e o pé que anda faz um arco, toca com o calcanhar e sai rolando pela ponta. O ritmo vem da distância
  percorrida (passada maior quando anda mais rápido, sem patinar), e joelho e tornozelo saem de cinemática inversa.
  Medido no render: **0,00 px de deslize médio do pé de apoio** (antes, ~10 px por quadro).
- **Corpo:** o quadril sobe e desce (posições de contato, passagem e impulso), transfere o peso para a perna de
  apoio e gira em oposição aos ombros. Os braços balançam opostos às pernas, com atraso e assentamento de pêndulo, e
  a cabeça balança com leve atraso (ação sobreposta).
- **Partida, freada e giro:** o caminho do roteiro é re-temporizado com aceleração e freada naturais (mesmo início,
  mesmo fim). Ao parar, os pés fazem passos de ajuste até a base, os braços assentam e o tronco estabiliza. O corpo
  vira na direção do movimento (pernas de perfil), com a cabeça primeiro, depois os ombros e o quadril. A cabeça
  "rouba" um pouco para a câmera, para o rosto continuar aparecendo.
- **Vida parada:** respiração (o peito sobe e desce), troca de peso de uma perna para a outra a cada 4–6 s (a perna
  livre relaxa), pequenas olhadas e movimentos de cabeça. Cada personagem tem o seu ritmo, e os clones nunca ficam
  sincronizados.
- **Emoção no corpo:**
  - feliz: postura aberta, passada com mais quique e braços mais soltos;
  - triste ou cansado: tronco curvado, cabeça baixa, passos arrastados e respiração pesada;
  - susto: o corpo recua e os ombros sobem rápido;
  - concentrado: movimentos contidos.
- **Transições suaves:** toda troca brusca de pose (sentar, levantar, mudar de atividade, cair na cama ou no sofá)
  vira uma transição com leve sobra, por inercialização com mola amortecida.
- **Passos no som:** cada toque de calcanhar vira um efeito de passo na mixagem, com volume pelo tamanho na tela e
  passos de ajuste mais leves (`MOT.footsteps` → `sfx.json`).

Ajustes de roteiro feitos junto:
- velocidades de caminhada naturais para estas pernas, ~1,2 m/s (antes chegavam a 6 m/s no meio do trajeto);
- o cansado que andava sem sair do lugar agora se arrasta até a cama e cai nela;
- o salto de 1,6 m até o sofá virou uma queda para trás;
- os dois saltos até a cama viraram quedas.

## Pesquisa: Kage Bunshin no Jutsu (o que foi respeitado)
- **Clones físicos e independentes:** não são ilusões (como o Bunshin comum); andam, falam, pensam e trabalham.
- **Chakra dividido em partes iguais** entre o original e os clones: por isso o cansaço, o "CHAKRA ÷ 2" do Dia 2
  e o gráfico de pizza do Dia 7 (1 → 2 → 4 → 8 partes).
- **Experiências voltam quando o clone some** (e o cansaço mental junto): é o recurso que Kakashi usa no treino do
  Naruto. No vídeo, cada clone que some manda as lembranças (partículas e ícones) para a cabeça do original.
- **Desaparecem numa nuvem de fumaça** ("poof"), seja desfeito pelo usuário ou ao levar um golpe.
- **Selo em cruz:** indicador e médio das duas mãos cruzados.
- Fontes: [Naruto Wiki — Shadow Clone Technique](https://naruto.fandom.com/wiki/shadow_clone),
  [Critical Hits — por que o Clone das Sombras é proibido](https://criticalhits.com.br/anime/entenda-por-que-o-jutsu-clones-das-sombras-e-proibido-em-naruto-shippuden/),
  [Critical Hits — diferenças entre as técnicas de clonagem](https://criticalhits.com.br/anime/entenda-a-diferenca-entre-as-principais-tecnicas-de-clonagem-em-naruto/).
- Nenhum personagem de Naruto é desenhado: só a técnica (citada na narração) e o efeito de fumaça, no estilo do projeto.

## Cenários novos (`sets.js`)
| Cenário | Uso | Câmeras / luzes |
|---|---|---|
| **Quarto** | Dia 1 (espelho, descoberta), Dias 4, 5, 6, 9, 10 | geral, espelho, escrivaninha, janela · dia e noite |
| **Cozinha** | Dia 2 (café da manhã enquanto o clone estuda) | geral, ilha (cozinhando), mesinha (estudando) |
| **Sala** (base dos clones) | Dias 3 a 9, 11 | geral, mesa grande, sofá, lousa de planejamento · dia, fim de tarde e noite |
| **Porta do quarto** | Dia 10 (o segredo quase descoberto) | fechada, aberta (luz do corredor), close no vão da porta |
| **Fachada da casa** | passagem dos dias | céu animado no canvas (noite → amanhecer → dia → fim de tarde) |
| **Terraço** (ao vivo) | abertura, Dias 6 e 12, final | câmera em órbita real em volta dos clones; cidade com janelas acesas, lua/sol, estrelas |
| **Espaço da mente** | regras do poder, lembranças, sobrecarga | rede de neurônios, cartões de lembrança |

## Direção de arte 3D em estilo desenho (Blender 5.3 / Cycles) — `blender/`
Os cenários foram refeitos no Blender com muito mais detalhe e renderizados **em estilo desenho animado** (cartoon),
para combinar com os personagens 2D (que continuam exatamente os mesmos):

- **Visual de desenho:** sombreamento em 2 tons (Toon BSDF) com sombra colorida em vez de luz realista,
  **contorno de tinta** em todos os objetos (Freestyle, roxo-escuro como o traço dos personagens, um pouco mais fino
  para eles se destacarem), cores chapadas e saturadas (paleta em sRGB), sem chanfros, sem reflexo e sem veio de
  madeira realista. Humores de luz: **dia** (sombra azulada), **fim de tarde** (luz laranja, sombra rosada) e
  **noite** (azul-escuro com poças de luz quente dos abajures, arandelas, pendente e varal de luzes).
- **Luz de desenho:** uma luz principal que modela todos os objetos (paredes laterais e teto não bloqueiam, como num
  palco), sombras projetadas simples e a mancha de sol entrando pela janela (spot de fora para dentro).
- **Mesmo lugar, mesma câmera:** os cenários são escritos nas coordenadas do `sets.js` e as câmeras vêm do próprio
  `sets.js` (`blender/exportcams.js` → `cams.json`). A projeção do Blender bate com a do motor até o centésimo de
  pixel, então cada personagem continua pisando, sentando e andando no mesmo lugar. As mesas da camada B ficaram
  onde estavam; os pontos onde os personagens andam foram medidos plano a plano e ficaram livres.
- **Detalhe:** arquitetura (rodapé, lambri, sanca, vigas, vão de janela com caixilho e peitoril), cortinas com dobras,
  sofá com almofadas, estantes cheias, quadro de planejamento com post-its e barbante, plantas, luminárias, tapetes
  estampados, cozinha com armários shaker, geladeira retrô e piso xadrez, quarto com cama, violão e varal de luzes,
  porta com corredor iluminado, fachada com telhado de telhas, venezianas, floreiras, cerca e rua com postes.
- **Camadas:** A = fundo (a camada B nem existe neste passe); B = primeiro plano com a sombra de contato que ele faz
  no chão (passe extra com piso "shadow catcher"), para a sombra acompanhar a mesa no zoom com paralaxe.
  Profundidade de campo: `variantes.py`.
- **Terraço com cidade 3D (`terraco.py` + `ter3d.js`):** a câmera do terraço é ao vivo (órbitas, grua), então o
  terraço é desenhado em WebGL a cada quadro com a câmera do plano: a cidade é um panorama renderizado (prédios com
  janelas acesas ao acaso, letreiros, caixas-d'água, antenas com luz vermelha, ruas como rios de luz, torre de TV,
  neblina por distância); piso de ladrilhos e parapeito são 3D, com luz em faixas e contorno escuro. Noite, fim de
  tarde e dia se misturam conforme a hora do plano; o céu animado continua por trás.
- **Espaço da mente (`mente.py`):** fundo com neurônios em várias distâncias e desfoque de lente; a rede animada e os
  cartões continuam por cima e a cor de cada plano tinge o fundo.
- **Processo:** cada cenário foi renderizado parado em prévia (960x540), revisado e corrigido antes do render final
  em 2560x1440 e de entrar na animação.

## Estrutura do vídeo
| Trecho | O que acontece |
|---|---|
| **Gancho (0–9 s)** | Terraço à noite, o Cibito sozinho · close nas mãos fazendo o selo · olhos acendem · **explosão de fumaça** · dezenas de clones com a câmera girando · um clone olha para ele · ele fica chocado |
| **Título** | "E SE VOCÊ TIVESSE OS CLONES DAS SOMBRAS NA VIDA REAL?" com a câmera subindo sobre os clones |
| **Dia 1** | espelho · imita o anime do celular · selo · "KAGE BUNSHIN NO JUTSU!" · nada acontece (grilos) · fumaça ao lado · o clone aparece · aparência/voz/lembranças/personalidade · "Cara, o que acabou de acontecer?" (boca na voz) · o cutucão (não é ilusão) · toca aqui · pensar/falar/andar/tarefas · a regra: "ELE É VOCÊ" · o clone some e as lembranças voltam |
| **Dia 2** | café da manhã enquanto o clone estuda (travelling entre os dois) · exercícios na tela (acerto e erro) · não é mágica · estudar/errar/pesquisar/entender · desfaz → lembranças · cansaço, "CHAKRA ÷ 2" · 1 momento → 2 avanços |
| **Dia 3** | cinco clones: matemática, inglês, edição de vídeo, organização, pesquisa · você seguindo a rotina · timelapse das horas · cinco nuvens e cinco lembranças · não vira especialista · 5 barras em paralelo × pessoa comum · sobrecarga e descanso |
| **Dia 4** | programação, desenho, IA e idiomas · aula, exercícios, projeto, pesquisa · grade da semana · mais clones = chakra caindo · enxurrada de lembranças · cada clone com um objetivo · clone sem objetivo gasta energia · "REGRAS DO CLONE" |
| **Dia 5** | futuro · projetos, habilidades, oportunidades · vídeo, programação, IA, conteúdo (câmera no tripé) · mural de ideias · mapa de possibilidades · dinheiro do nada / sucesso garantido / projeto automático ✕ · tempo, experiências e boas ideias ✓ |
| **Dia 6** | idiomas · vocabulário, gramática, pronúncia, compreensão · frases, vídeos, tradução, cartões · palavras embaralhadas ficam legíveis · ainda precisa praticar · chamada de vídeo em inglês · sessões separadas → em paralelo |
| **Dia 7** | sala bagunçada à noite · cansaço, concentração, lembranças pesando · 50 clones e o "LIMITE" · o chakra dividido em partes iguais · difícil de organizar · apenas os necessários · desaba na cama |
| **Dia 8** | pequenos grupos (estudo, projetos, rotina) · acompanha tudo em casa (segredo guardado) · lembranças de cores diferentes · "uma sensação estranha" (quatro quadros de memória) · uma única mente · descanso e organização · balança vantagem × problema |
| **Dia 9** | objetivo antes do clone · 1 objetivo = 1 clone · projeto em etapas · cansado? hoje não · a grade de horas deixa de ser só trabalho · descansar, se divertir, aproveitar · toque de punho com o clone |
| **Dia 10** | manchete imaginada · só dentro de casa · três regras (escola, cidade, sem pensar) · a tarde: o clone organiza caixas · sombra dos pés no vão da porta, maçaneta · desfaz o clone · a caixa cai, a porta abre, a mãe olha e não entende · frio na barriga · responsabilidade |
| **Dia 11** | reflexão no sofá ao fim da tarde · mural de conquistas · a sua própria presença · placas de caminhos (você decide) · um clone sem lista de tarefas · lembranças simples: luz, silêncio, música, sem obrigação · equilíbrio |
| **Dia 12** | terraço ao pôr do sol · não ficou perfeito · três clones (estudar, organizar, praticar) · multiplicar experiências · quem decide é você · dez clones sem direção até seguirem a direção dele · aprender · crescer · construir · "E VOCÊ?" · estudar / projetos / tempo livre · comenta aqui · título final |

Cada dia começa com a mesma **cartela** (DIA + número + título + 12 pontinhos mostrando o progresso) sobre uma
transição de tempo diferente: céu da fachada passando da noite para o dia, luz do sol varrendo a sala, relógio
girando, janela do quarto clareando, nascer e pôr do sol no terraço.

## Áudio (`audio.py`)
- **Voz:** as duas narrações do ElevenLabs (voz "Will"), sem cortes, na linha do tempo (`roteiro.py`).
- **~380 efeitos sintetizados**, presos aos mesmos tempos da imagem (`SFX` em `fx.js`/`cenas.js`, exportados por
  `sfxexport.js`). Identidade sonora dos clones:
  - **aparecer:** deslocamento de ar + estouro da nuvem + baque curto + brilho mágico, com afinação e intensidade
    variando a cada clone (nunca o mesmo som repetido);
  - **sumir:** nuvem mais longa e "fwoosh" descendo;
  - **vários juntos:** camadas sincronizadas + grave; **explosão da abertura:** versão gigante.
  Além disso: selo das mãos, passos, grilos, pássaros, relógio acelerado, lápis, teclado, notebook, papel,
  marcador, coração, sobrecarga, alarme, porta, maçaneta, caixa caindo, rádio, sinos das lembranças etc.
- **Trilha original** (sintetizada, nenhuma música de terceiros), com 21 climas: mistério na abertura,
  título épico, manhã leve, curiosidade, concentração nas cenas de estudo, tensão (chakra, Dia 10), cansaço,
  equilíbrio, calma no Dia 11 e final emocional e inspirador. Abaixa sob a voz; mixagem em −14 LUFS.

## Revisão de qualidade (antes do render final)
Cada trecho do filme foi conferido em quadros 2K e corrigido onde precisava:
- **Rosto sempre visível:** com a cabeça grande do boneco, braço erguido "para a frente" passava na frente do
  rosto. Gestos de levantar o braço (acenar, espreguiçar, toca-aqui, "entendi!", apontar o mural, clones que
  surgem acenando) agora sobem **para o lado**; celular, tablet, livro e caneca ficam mais baixos.
- **Cozinha (Dia 2):** o personagem aparece acima do balcão (antes só a cabeça), o clone ganhou uma cadeira
  (estava sentado no ar) e os planos ficaram mais fechados, com travelling de um para o outro.
- **Textos e etiquetas:** etiquetas não se sobrepõem nem saem pela borda; anotações presas ao personagem
  (chapéu de "especialista", X, silhuetas, pensamentos) acompanham o zoom da câmera; títulos e cartões não
  cobrem mais rostos (Dias 4, 5 e 6).
- **Aparição dos clones (Dias 4 e 5):** a câmera começa no selo das mãos e abre para mostrar todos.
- **Sincronia:** frases repetidas na narração ("Quando os clones desaparecem", Dias 5 e 6) agora são achadas na
  ocorrência certa; o plano do Dia 6 estava aparecendo no Dia 5.
- **Velocidade:** a versão desfocada dos cenários (profundidade de campo) é gerada em 1/4 da resolução: na
  troca de luz do Dia 3 o navegador redecodificava 8 imagens de 22 megapixels por quadro (~45 s por quadro);
  agora ~0,5 s.

Segunda revisão (um quadro a cada 3 s, filme inteiro):
- **Títulos fora do rosto:** "Kage Bunshin no Jutsu!", "Cópia física", "O seu futuro", "A sua própria
  presença", o título final e os cartões do Dia 5 e das opções finais saíram de cima das cabeças (embaixo ou
  ao lado).
- **Balões de pensamento:** quando o balão sairia pelo topo do quadro (câmera fechada), ele vai para o lado da
  cabeça (`THOUGHTK` em `fx.js`). Os balões de idiomas do Dia 6 ficam na tela, dos dois lados do rosto, e
  entram na segunda vez que a narração diz "Aprender um idioma".
- **Clones escondidos:** no Dia 3 e no Dia 12 um clone ficava atrás de você; agora todos aparecem lado a lado.
  Na "última descoberta" saiu o clone colado na câmera (rosto gigante cortado na borda).
- **Dia 8:** a prancheta cobria o rosto inteiro e o cartão ao lado ficava vazio até o corte; a prancheta
  desceu e o cartão se preenche durante a frase.
- **Render:** `fazer_trechos.sh` limita a 3 codificações ao mesmo tempo (cada uma usa ~1 GB; com 8 juntas o
  Chromium ficou sem memória e o render parou), refaz o render que falhar e só codifica trecho completo;
  `exportar.sh` confere se os 31 trechos estão lá antes de juntar.

## Pisca-pisca nas roupas e nos cenários: causas e correções
Medido quadro a quadro no filme inteiro: o mesmo quadro sai idêntico em qualquer processo de render, ou seja, o
pisca não vinha do render intercalado. Eram cinco causas:
1. **Ordem das partes do corpo** (`rigpack.js`): pernas, tronco, cabeça e braços eram desenhados por profundidade
   pura. Quando duas partes ficavam quase à mesma distância, a respiração e os micro-movimentos trocavam quem ficava
   na frente de um quadro para o outro: a manga aparecia por cima do capuz por um quadro, a mão "atrás" do joelho
   e de volta, a cintura e os cotovelos pulavam. Isso acontecia 4 833 vezes no filme. Agora a ordem é calculada no
   ensaio de cada plano, quadro a quadro e com memória, igual em todos os processos de render. Ela só troca quando
   a parte está claramente na frente ou atrás, a mais de ~3,5 cm. Restam 848 trocas, de viradas de corpo de verdade.
2. **Lado do sombreado** das mangas, calças e do tronco: a faixa de sombra, o brilho e o contorno de luz escolhiam
   o lado pelo sinal do ângulo com a luz e pulavam de lado (790 vezes). Agora somem suavemente antes de trocar. Nas
   cenas com luz de cima (mente, sala à noite, porta), a luz dos personagens vem levemente de lado.
3. **Cachos do capuz**: a ordem de sobreposição dos cachos invertia toda vez que a cabeça cruzava o "de frente"
   (micro-giros de ±2°). Agora ela usa o lado para onde a cabeça virou por último, com uma zona morta de ±14°.
4. **Pulso do quadro-chave** (H.264): a cada 2 s o fundo dava um pulo sutil, o dobro da variação normal nos trechos
   parados. Agora o quadro-chave vem a cada 10 s, com qualidade de I/P/B parecida e mais bits nas áreas escuras
   (`fazer_trechos.sh`).
5. **Chuvisco do JPEG intermediário**: os quadros iam para o vídeo em JPEG 93 rápido, que variava ~0,28 níveis de um
   quadro para o outro. Agora vão em JPEG 100: ~0,13 (`render.js`).

Também no terraço 3D: as juntas do parapeito, as bordas da mureta e as janelas da torre (desenhadas pelo shader)
agora são suavizadas pelo tamanho do pixel e não cintilam com a câmera girando (`ter3d.js`).

## A cena em que ele deita na cama (Dias 7 e 9)
Antes ele girava duro em volta dos pés até −70°, ficava inclinado, de cabeça para baixo, com os pés no ar e os
braços sobre o rosto. Agora (`FLOP` em `main3.js`):
- **Dia 7, esgotado:** anda cansado até o lado da cama, para virado para ela, balança e **cai de bruços**. O quadril
  para na beira da cama, o tronco assenta atravessado no colchão com um quique, as pernas ficam penduradas, os
  braços moles ao longo do corpo, e o rosto fica de lado, de olhos fechados. Depois vêm o "zzz" e a luz apagando.
- **Dia 9, "hoje não":** desiste do selo, **vira de costas** para a cama, agacha, dá um pulinho para trás e **cai
  deitado de costas**, sorrindo de olhos fechados, com os braços descendo ao longo do corpo e as pernas penduradas.
- Ele deita **atravessado e de lado para a câmera**: deitado ao longo da cama, na profundidade, o boneco ficaria todo
  encurtado. Na queda o pivô é o **quadril**: ele segue um caminho até a beira da cama e a raiz do boneco é
  recolocada em volta dele conforme o giro, sem nenhum salto. O baque no som cai no instante do impacto.

## Revisão do vídeo: erros encontrados e corrigidos
- **Balão de fala:** "Cara, o que acabou de acontecer?" vazava para fora do balão. Agora o balão tem o tamanho do
  texto, em duas linhas.
- **Exercícios de álgebra:** apareciam "3(x − 2) = 9 → x = 3" marcado como certo (errado) e a mesma equação
  repetida. Agora são 5 exercícios diferentes e corretos.
- **Etiquetas:** a largura era estimada pelo número de letras, então os textos em maiúsculas vazavam
  ("PROGRAMAÇÃO", "INTELIGÊNCIA ARTIFICIAL"). Agora a largura é medida na fonte real; as etiquetas nunca saem nem
  encostam na borda do quadro, e quando se sobrepõem sem espaço acima, descem.
- **Cadeado:** cobria letras em "SEGREDO GUARDADO" e "SÓ DENTRO DE CASA". O painel foi alargado e o ícone vai antes
  do texto.
- **Textos em bordas:** os rótulos "1 momento" e "2 avanços" ficavam em cima da borda do painel, e "UMA SÓ
  CONSCIÊNCIA" colava no topo do quadro.
- **Balões de pensamento:** "zzz" e "?" saíam por cima do quadro quando a cabeça estava perto da borda.
- **Pilha de lembranças:** saía do quadro (câmera aberta só nesse trecho).
- **Teletransportes no meio do plano:** do personagem até o sofá e até a cama, e o clone/personagem que "andava sem
  sair do lugar".
- **Verificação automática** do filme inteiro antes do render:
  - nenhum personagem visível salta mais de 35 cm entre quadros;
  - nenhuma pose impossível;
  - nenhum texto fica fora do quadro ou vaza da sua caixa, exceto cartões e ícones que voam de propósito.

## Como refazer
```
python3 transcrever.py audio/narracao-parte1.mp3 MODELO audio/parte1.json   # (e parte2) tempos das palavras
python3 roteiro.py                  # linha do tempo -> roteiro.js, env.js, audio/narracao.wav
pip install bpy==5.3.0 opencv-python-headless    # Blender como modulo Python (render Cycles no CPU)
node blender/exportcams.js          # cameras do sets.js -> blender/cams.json
python blender/plates.py --preview --out previa sal qto ...   # previa parada de cada cenario (960x540)
python blender/plates.py sal salT ... qto ... coz ... por ... casaD ...   # cenarios finais 2560x1440 (A e B)
python blender/terraco.py -- n e d  # cidade (panorama) + mapas de luz do terraco
python3 variantes.py                # profundidade de campo (versoes desfocadas)
node build.js                       # monta story.html
node pvt.js 12.5 40 300             # previa de quadros -> pvt.jpg (--hd = 2K)
node sfxexport.js && python3 audio.py   # efeitos + trilha + mixagem -> audio/mix_final.wav
./fazer_trechos.sh $(seq 0 30)      # 31 trechos de 30 s em 2K 60 fps (render + H.264)
./exportar.sh                       # junta os trechos + audio -> MP4 final
```
Arquivos: `main.js` … `main4.js` (os 160 planos), `cenas.js` (poses, câmera presa ao personagem, gráficos),
`fx.js` (fumaça, selo, lembranças, cartelas, telas, céu/terraço/mente), `engine.js` (montagem do quadro),
`rigpack.js` (personagens), `sets.js` (cenários).
