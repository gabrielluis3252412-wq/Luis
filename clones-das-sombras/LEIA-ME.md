# E se você tivesse os clones das sombras na vida real? — Animação de 15 min (16:9)

Vídeo horizontal para o YouTube tradicional: **2560 × 1440 (2K), 60 fps, ~15 min 13 s, H.264 + AAC**. É o
mesmo projeto "Histórias IA": o **Cibito** é o protagonista ("você"), e os clones são cópias idênticas dele.

> **Duração:** o prompt pedia ~12 minutos, mas as duas narrações enviadas somam 14 min 55 s de fala
> (8 min 3 s + 6 min 52 s). Nada foi cortado nem acelerado: o vídeo acompanha a narração, com ~9 s de abertura
> sem voz (o gancho) e ~8 s de encerramento.

## O vídeo final
Está em **`partes/`**: o filme inteiro em 10 pedaços de até 93 MB cada, porque o GitHub não aceita arquivos acima de 100 MB.
Para ter o arquivo único, rode `./juntar.sh` (une os pedaços sem recodificar, ~2 s) e use `clones-das-sombras-2k.mp4`.
Os pedaços também tocam sozinhos, em ordem (`parte00` … `parte09`).

| | |
|---|---|
| Resolução | 2560 × 1440 (2K), 16:9 |
| Quadros | 60 fps, 54 803 quadros |
| Duração | 15 min 13 s (913,4 s) |
| Vídeo | H.264 High, CRF 18, BT.709, ~6,2 Mbit/s |
| Áudio | AAC 192 kbit/s, 48 kHz, estéreo · −14,1 LUFS (alvo do YouTube), pico −1,0 dBTP |
| Tamanho | 730 MB |

Conferido no arquivo final: todos os 31 trechos com o número exato de quadros, emendas de 30 em 30 s sem salto,
`juntar.sh` reconstrói o mesmo vídeo (54 803 quadros) e a decodificação completa dos 54 803 quadros não dá erro.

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

## Direção de arte 3D (Blender 5.3 / Cycles) — `blender/`
Os cenários foram refeitos no Blender com renderização por traçado de caminhos (Cycles): luz global de verdade
(a luz do sol entra pela janela, desenha o chão e rebate nas paredes), sombras suaves, oclusão de ambiente,
reflexos no piso e materiais físicos (PBR). Os personagens 2D continuam exatamente os mesmos.

- **Mesmo lugar, mesma câmera:** os cenários são escritos nas coordenadas do `sets.js` e as câmeras vêm do próprio
  `sets.js` (`blender/exportcams.js` → `cams.json`). A projeção do Blender bate com a do motor até o centésimo de
  pixel, então cada personagem continua pisando, sentando e andando no mesmo lugar. Os móveis em que eles sentam
  (mesas da camada B) ficaram onde estavam; os pontos onde os personagens andam foram medidos plano a plano e
  ficaram livres.
- **Materiais procedurais (`kit.py`):** assoalho em tábuas com juntas e veios, gesso com relevo, papel de parede
  listrado, azulejo metrô, piso xadrez, veludo e tecidos com brilho de fibra (sheen), madeira envernizada, latão,
  cromo, folhas translúcidas, cortiça, tapetes com estampa, livros e potes com cor sorteada por objeto. Nenhuma
  superfície chapada: toda cor tem variação e relevo leve.
- **Modelagem:** caixas chanfradas (bevel com normais endurecidas pegam luz nas arestas), móveis com pés, gavetas,
  puxadores; arquitetura com rodapé, lambri, sanca, vigas, vão real de janela com caixilho e peitoril; cortinas com
  dobras; plantas com folhas; varal de luzes; vizinhança lá fora (casas com telhado de telhas, árvores, rua, morros).
- **Luz cinematográfica por cena:** sol físico + céu físico entrando pela janela (com portal), luz de
  preenchimento fria do lado da câmera, luzes práticas quentes (abajures, pendentes, arandelas, varal) e contraste
  quente/frio. Sala em 3 horários (dia, fim de tarde com sol baixo, noite com luar e poças de luz quente), quarto
  dia/noite, cozinha de manhã, porta fechada/aberta (luz do corredor), fachada dia/tarde/noite.
- **Pós (`postfx`):** brilho (bloom) em 3 escalas, raios de luz volumétricos saindo da janela (desfoque radial
  mascarado pela abertura, na direção do sol), leve saturação; AgX "Punchy".
- **Camadas:** A = fundo (a camada B nem existe neste passe); B = primeiro plano com a sombra de contato que ele faz
  no chão (passe extra com piso "shadow catcher"), para a sombra acompanhar a mesa quando a câmera dá zoom com
  paralaxe. Profundidade de campo: `variantes.py` (desfoque proporcional à largura do cenário).
- **Terraço com cidade 3D (`terraco.py` + `ter3d.js`):** a câmera do terraço é ao vivo (órbitas, grua), então o
  terraço é desenhado em WebGL a cada quadro com a câmera do plano: a cidade é um panorama equirretangular do
  Cycles (prédios com janelas acesas ao acaso, letreiros de neon, caixas-d'água, antenas com luz vermelha, ruas como
  rios de luz, torre de TV, neblina por distância), o piso de ladrilhos e o parapeito são geometria 3D com textura
  procedural em resolução total, iluminados pelos mapas de luz do Cycles (vista de cima e face interna). Três luzes
  (noite, fim de tarde, dia) se misturam conforme a hora do plano; o céu animado continua por trás.
- **Processo:** cada cenário foi primeiro renderizado parado em prévia (960x540), revisado (composição, luz,
  materiais, profundidade), corrigido, e só então renderizado em 2560x1440 e colocado na animação.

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
