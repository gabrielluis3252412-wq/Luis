# 365 Dias Sem Chuva — Sobrevivendo no Nordeste

Roteiro em português do Brasil, feito a partir do texto do usuário (`roteiro_original.txt`) e do pedido de produção
(`pedido_animacao.txt`). **Este arquivo é a base de tudo:** as falas daqui vão para o ElevenLabs
(`vozes_elevenlabs.md`, gerado por `python3 tools/vozes.py`) e, depois, para a montagem da voz. Se mudar uma fala aqui,
gere o `vozes_elevenlabs.md` de novo.

**Como ler:**

- `## DIA ...` é o título que aparece na tela (ninguém fala o título).
- As linhas que começam com `>` dizem o que se vê e o que se ouve. Ninguém fala esse texto.
- `**NOME** _(como falar)_: fala` é o que vai ser gravado. A nota entre parênteses é só para escolher a emoção.

## O que mudou em relação ao texto original

A história, a ordem dos acontecimentos e os personagens são os mesmos. Gustavo e Itham não aparecem: a animação do
supermercado é só a referência de estilo (cenários 3D com contorno preto e os mesmos bonecos).

1. **Todas as falas do texto original estão aqui**, na mesma ordem e com as mesmas palavras. Nenhuma conversa foi
   resumida nem virou narração.
2. **Duas correções para a voz ler certo:**
   - "O sede do cabrunco!" virou "Ô sede do cabrunco!" (com acento, para a voz falar como exclamação).
   - Na narração final, "365" está escrito por extenso: "trezentos e sessenta e cinco".
3. **Narração curta na abertura de cada dia.** No texto original, o narrador só fala no final. Para mostrar a passagem
   do tempo, entrou uma frase curta no começo dos dias, feita só com o que o próprio texto descreve: o lugar, a
   temperatura, o racionamento, os preços, a chegada a Lagoa Nova, quem é o Antônio, as famílias indo embora. Duas
   frases do narrador contam o que o texto descreve e não dá para ver: "Gabriel percebeu que a crise estava ficando
   mais séria" (Dia 45) e "Seu Zé aceitou ir com eles" (Dia 90). Todas estão marcadas como _(abertura do dia)_ ou
   _(narração)_. Se você não quiser alguma, é só tirar.
4. **Falas novas só onde o texto diz que alguém fala, mas não traz a fala:**
   - Dia 30: Gabriel conta ao Seu Zé que perdeu o emprego ("Gabriel conta que perdeu o emprego").
   - Dia 45: o morador que reclama que a água pode não dar para todos.
   - Dia 90: a conversa do Gabriel com o comerciante, em que ele descobre o poço de Lagoa Nova.
   - Dia 330: a notícia do rádio sobre as nuvens.
5. **As risadas** ("Gabriel ri", "Os dois riem", "Os três começam a rir") são arquivos à parte e opcionais (veja o
   `vozes_elevenlabs.md`). Elas não estão dentro das falas, para a voz não ler "rá rá rá" de forma estranha.
6. **Nenhum acontecimento novo.** A chuva só chega no Dia 365, e a prévia do começo não mostra a chuva.

<!-- INICIO DO ROTEIRO -->

## ABERTURA (antes do título)

> **Tela:** prévia de uns 15 s com cortes rápidos de cenas fortes do próprio episódio, sem mostrar a chuva do final:
> o açude rachado; a fila do caminhão-pipa com o morador gritando; o poço de Lagoa Nova baixando; Antônio sério diante
> dos moradores; Gabriel segurando a mão da mãe. As vozes da prévia são falas que já estão neste roteiro (nada a
> gravar a mais). O último corte volta para o Dia 1, de manhã cedo, com o céu limpo, e entra o título
> "365 DIAS SEM CHUVA".

## DIA 1 — O COMEÇO DA SECA

> **Tela:** Santa Esperança, interior da Paraíba. Cidade movimentada e bonita, casas coloridas, céu azul sem nenhuma
> nuvem. A câmera desce do céu até a casa do Gabriel.

**NARRADOR** _(abertura do dia, calmo, de documentário)_: Santa Esperança, interior da Paraíba. Naquela manhã, ninguém imaginava que estava começando um ano inteiro sem chuva.

> **Casa do Gabriel, manhã.** O ventilador velho chacoalha. Gabriel acorda com o sol forte entrando pela janela,
> levanta, abre a janela e olha o céu limpo.

**GABRIEL** _(sonolento, coçando a cabeça)_: Mais um dia de sol... Pelo menos hoje podia cair uma chuvinha.

> Na televisão da sala, o jornal chama a atenção dele.

**REPÓRTER** _(na TV, voz de telejornal)_: A região Nordeste enfrenta uma estiagem preocupante. Especialistas alertam que a falta de chuvas pode se prolongar pelos próximos meses.

> Gabriel aumenta o volume.

**GABRIEL** _(chamando, alto)_: Mãe! Venha ver isso aqui!

> Dona Lúcia aparece na sala, enxugando as mãos num pano de prato.

**DONA LÚCIA** _(curiosa)_: O que foi, meu filho?

**GABRIEL** _(preocupado)_: Estão dizendo que essa seca pode durar muitos meses.

**DONA LÚCIA** _(mão no peito)_: Ave Maria... Espero que não seja tão ruim assim.

**GABRIEL** _(decidido)_: Também espero. Mas acho melhor a gente começar a economizar água.

> **Rua.** Seu Zé está sentado na calçada, se abanando com um pedaço de papelão.

**SEU ZÉ** _(reclamando, exagerado)_: Rapaz, que calor é esse? Parece que colocaram o Nordeste dentro de um forno!

**GABRIEL** _(irônico, sorrindo)_: Bom dia para o senhor também!

**SEU ZÉ** _(indignado, gesticulando)_: Bom dia nada! Ô sede do cabrunco! Não dá uma chuvada nessa peste de cidade, ave Maria!

> Gabriel ri.

**GABRIEL** _(rindo, tranquilo)_: Calma, Seu Zé. Ainda é só o primeiro dia.

**SEU ZÉ** _(dramático, apontando para o céu)_: Pois espero que seja o primeiro e o último, porque eu não fui feito para morar dentro de uma churrasqueira!

## DIA 7 — O CALOR AUMENTA

> **Tela:** termômetro de rua marcando 39 °C. As ruas continuam movimentadas, mas as pessoas se abanam e procuram
> sombra.

**NARRADOR** _(abertura do dia)_: Uma semana depois, os termômetros já marcavam quase trinta e nove graus.

> Gabriel caminha até a casa do Seu Zé, que está com um ventilador desmontado no colo.

**GABRIEL** _(curioso)_: Seu Zé, o senhor está fazendo o quê?

**SEU ZÉ** _(concentrado, irritado)_: Tentando consertar esse ventilador.

**GABRIEL**: Ele quebrou?

**SEU ZÉ** _(sério, dramático)_: Quebrou não. Ele desistiu de viver!

> Gabriel observa o aparelho.

**GABRIEL** _(analisando)_: Acho que o problema é o motor.

**SEU ZÉ** _(exagerado, abrindo os braços)_: O problema é o calor, meu filho! Até o motor está aperreado!

> Os dois riem.

> **Casa do Gabriel.** Dona Lúcia olha o nível da caixa d'água.

**DONA LÚCIA** _(preocupada)_: Gabriel, precisamos ter cuidado. A água está baixando mais rápido.

**GABRIEL** _(sério)_: Vou começar a controlar o consumo. Não podemos desperdiçar nada.

## DIA 15 — O RACIONAMENTO

> **Tela:** carro de som da prefeitura passando na rua; aviso de racionamento colado no poste.

**NARRADOR** _(abertura do dia)_: Duas semanas sem chuva. A prefeitura anunciou o início do racionamento de água.

> **Casa do Gabriel.** Dona Lúcia separa baldes e recipientes.

**GABRIEL**: Mãe, agora vamos ter que organizar tudo direitinho.

**DONA LÚCIA** _(firme, contando nos dedos)_: Água para beber, cozinhar e tomar banho. Nada de desperdício.

**GABRIEL**: Pode deixar.

> Seu Zé aparece na porta, segurando uma caneca vazia.

**SEU ZÉ** _(sem graça, pedindo)_: Vocês têm um pouquinho de água sobrando?

**GABRIEL** _(surpreso)_: O senhor já está precisando?

**SEU ZÉ** _(exagerado, sério)_: Rapaz, estou tomando banho com um copo. Se eu espirrar, já considero desperdício!

> Dona Lúcia oferece um pouco de água.

**SEU ZÉ** _(agradecido, depois reclamando)_: Deus lhe pague, Dona Lúcia. Porque, do jeito que está, até a água está ficando mais difícil de encontrar que dinheiro no meu bolso!

## DIA 30 — UM MÊS SEM CHUVA

> **Tela:** plantações amarelando, um pé de milho seco, preço riscado e aumentado na plaquinha da feira.

**NARRADOR** _(abertura do dia, mais sério)_: Um mês sem chuva. A vegetação começou a secar, as primeiras plantações se perderam... e a comida ficou mais cara.

> **Casa do Gabriel.** Gabriel volta para casa cabisbaixo, depois de receber uma notícia ruim.

**DONA LÚCIA** _(preocupada)_: Meu filho, aconteceu alguma coisa?

**GABRIEL** _(desanimado, baixo)_: Perdi meu emprego. A empresa está reduzindo as atividades por causa da crise.

> Dona Lúcia fica preocupada.

**DONA LÚCIA** _(aflita)_: E agora, Gabriel?

**GABRIEL** _(se recompondo, firme)_: Vou procurar outra coisa. Não vou ficar parado.

**DONA LÚCIA** _(carinhosa, confiante)_: Eu sei que você vai conseguir.

> **Calçada.** Seu Zé está sentado observando a rua.

**SEU ZÉ** _(indignado, cômico)_: Rapaz, daqui a pouco vão vender uma melancia pelo preço de uma televisão!

**GABRIEL** _(rindo de leve)_: O senhor só pensa em comida?

**SEU ZÉ** _(ofendido, mão na barriga)_: E tem como pensar em outra coisa com essa fome?

> Gabriel senta ao lado dele e conta que perdeu o emprego.

**GABRIEL** _(fala nova; sem graça, baixo)_: Seu Zé... eu perdi meu emprego.

> Seu Zé muda de expressão.

**SEU ZÉ** _(sério, acolhedor)_: Fique tranquilo, rapaz. Uma hora as coisas melhoram. Se precisar de ajuda, pode falar comigo.

## DIA 45 — A FILA DO CAMINHÃO-PIPA

> **Praça da cidade.** O caminhão-pipa chega buzinando. Dezenas de moradores formam uma fila com baldes e galões.

**NARRADOR** _(abertura do dia)_: Um mês e meio depois, a água chegava de caminhão-pipa. Dezenas de moradores formavam fila com baldes e galões.

> Gabriel e Seu Zé aguardam a vez, cada um com um balde.

**SEU ZÉ** _(espantado, apontando)_: Olhe o tamanho dessa fila! Parece que estão distribuindo dinheiro.

**GABRIEL**: Pelo menos estamos conseguindo água.

**SEU ZÉ** _(concordando, sério-engraçado)_: É verdade. Hoje em dia, um balde cheio vale mais que um celular novo.

> Mais à frente, um morador reclama em voz alta.

**MORADOR** _(fala nova; irritado, gritando da fila)_: Ei! Desse jeito essa água não vai dar para todo mundo, não!

> A fila se agita. Gabriel olha em volta, sério.

**NARRADOR** _(narração)_: Naquele dia, Gabriel percebeu que a crise estava ficando muito mais séria.

## DIA 60 — O AÇUDE SECO

> **Açude da cidade.** O lugar está praticamente seco. O chão rachado ocupa o espaço onde antes havia água. Um barco
> velho encalhado na lama seca.

**NARRADOR** _(abertura do dia)_: Dois meses depois, Gabriel e Seu Zé voltaram ao açude onde costumavam pescar.

**GABRIEL** _(chocado, baixo)_: Eu nunca pensei que fosse ver esse açude desse jeito.

**SEU ZÉ** _(nostálgico, depois brincando)_: Rapaz, eu pesquei tanto aqui que já conhecia os peixes pelo nome.

**GABRIEL**: E agora?

**SEU ZÉ** _(piada, sério na cara)_: Agora, para pescar, só se trouxer uma picareta e procurar debaixo da terra!

> Gabriel ri, mas logo fica em silêncio.

**GABRIEL** _(sério, olhando o chão rachado)_: A situação está piorando muito.

**SEU ZÉ** _(sério de verdade)_: Está mesmo. E ainda não sabemos quanto tempo isso vai durar.

## DIA 90 — A DECISÃO

> **Mercadinho.** Prateleiras com buracos vazios, preços remarcados à mão.

**NARRADOR** _(abertura do dia)_: Três meses de seca. Os preços subiram de novo, e algumas prateleiras já estavam vazias.

> Gabriel conversa com o comerciante no balcão.

**GABRIEL** _(fala nova; desanimado, olhando o preço)_: O preço subiu de novo?

**COMERCIANTE** _(fala nova; cansado, conformado)_: Subiu, meu filho. Sem chuva, não tem plantação. E sem plantação, não tem mercadoria.

**GABRIEL** _(fala nova; esperançoso)_: E ainda existe algum lugar por aqui que tenha água?

**COMERCIANTE** _(fala nova; baixando a voz)_: Dizem que no povoado de Lagoa Nova ainda tem um poço comunitário com água.

> **Casa do Gabriel.** Gabriel conta a novidade à mãe.

**GABRIEL** _(animado)_: Mãe, descobri um povoado onde ainda existe água.

**DONA LÚCIA** _(desconfiada)_: E fica muito longe?

**GABRIEL** _(sincero)_: Não tão perto, mas acho que precisamos tentar.

**DONA LÚCIA** _(lembrando, preocupada)_: E o Seu Zé?

**GABRIEL**: Vou conversar com ele.

> **Casa do Seu Zé.** Seu Zé escuta a proposta, na cadeira dele, com o rádio do lado.

**SEU ZÉ** _(chocado, indignado)_: Sair daqui? Rapaz, eu moro nessa cidade há mais de quarenta anos!

**GABRIEL** _(paciente, sério)_: Eu sei, Seu Zé. Mas a situação está ficando perigosa.

**SEU ZÉ** _(desconfiado, pensativo)_: E será que nesse povoado tem café?

**GABRIEL** _(incrédulo)_: O senhor está preocupado com café?

**SEU ZÉ** _(dramático, mão no peito)_: Meu filho, posso até enfrentar uma seca, mas viver sem café já é pedir demais!

> Seu Zé olha a casa, o rádio, a cadeira. Pensa.

**NARRADOR** _(narração)_: Depois de pensar um pouco, Seu Zé aceitou ir com eles.

## DIA 120 — A CHEGADA A LAGOA NOVA

> **Estrada de terra.** Sol a pino, poeira, mandacarus. Os três caminham com sacolas, roupas e galões de água.

**NARRADOR** _(abertura do dia)_: Quatro meses de seca. Gabriel, Dona Lúcia e Seu Zé deixaram Santa Esperança levando algumas roupas, comida e recipientes de água.

> A caminhada é cansativa. Seu Zé vem atrás, arrastando os pés.

**SEU ZÉ** _(cansado, ofegante)_: Gabriel, falta muito?

**GABRIEL**: Ainda falta um pouco.

**SEU ZÉ** _(exagerado)_: Esse pouco está parecendo uma viagem internacional!

**GABRIEL** _(provocando)_: O senhor queria que a gente viesse de avião?

**SEU ZÉ** _(sério, convicto)_: Se tivesse um, eu já estava sentado na janela!

> **Lagoa Nova.** Os três finalmente chegam. O povoado é pequeno, com algumas casas, plantações e uma área comunitária
> onde fica o poço.

**NARRADOR** _(narração)_: Em Lagoa Nova, eles conheceram Antônio, um agricultor que cuidava de parte das atividades do povoado.

**ANTÔNIO** _(firme, avaliando os três)_: Vocês vieram de Santa Esperança?

**GABRIEL** _(cansado)_: Sim. A situação lá está muito difícil.

**ANTÔNIO** _(sério, prático)_: Aqui ainda temos água, mas precisamos economizar. Não podemos receber todo mundo sem organização.

**DONA LÚCIA** _(humilde, firme)_: Nós entendemos. Só queremos um lugar para ficar e trabalhar.

> Antônio observa os três e decide ajudá-los.

**ANTÔNIO** _(acolhedor, ainda firme)_: Vamos encontrar um jeito. Amanhã vocês podem começar a ajudar por aqui.

**SEU ZÉ** _(esperançoso, levantando a mão)_: Tem café também?

> Antônio olha para ele, confuso.

**GABRIEL** _(sem graça, explicando)_: Não ligue, não. Ele pergunta isso em qualquer lugar.

## DIA 150 — UMA NOVA ROTINA

> **Propriedade do Antônio.** Gabriel carrega baldes e ajuda na roça. Seu Zé está diante de uma cerca pela metade.

**NARRADOR** _(abertura do dia)_: Cinco meses. Em Lagoa Nova, o trabalho era pesado... mas havia comida e uma rotina.

**ANTÔNIO** _(cobrando, mãos na cintura)_: Seu Zé, precisamos terminar essa cerca hoje.

**SEU ZÉ** _(sentado, mão no queixo, sério)_: Estou trabalhando na parte intelectual.

**ANTÔNIO** _(confuso)_: Que parte intelectual?

**SEU ZÉ** _(orgulhoso)_: Estou pensando em como terminar isso trabalhando menos!

> Gabriel começa a rir.

> **Casa.** Dona Lúcia prepara uma refeição simples no fogão a lenha.

**GABRIEL** _(aliviado)_: Pelo menos agora temos um pouco mais de tranquilidade.

**DONA LÚCIA** _(carinhosa, séria)_: Temos que agradecer, meu filho. Mas não podemos esquecer que a seca ainda não acabou.

> Gabriel olha pela janela. O céu continua sem nuvens.

## DIA 180 — SEIS MESES DE SECA

> **Poço comunitário.** A corda desce mais fundo que antes. Antônio reúne os moradores.

**NARRADOR** _(abertura do dia, sério)_: Seis meses se passaram. E até o poço de Lagoa Nova começou a baixar.

**ANTÔNIO** _(sério, para todos)_: Precisamos reduzir ainda mais o consumo. Se continuarmos assim, não teremos água suficiente por muito tempo.

> Gabriel fica preocupado.

**GABRIEL** _(preocupado)_: Mas o que vamos fazer se o poço secar?

**ANTÔNIO** _(honesto, cansado)_: Ainda não sei. Por enquanto, precisamos cuidar do que temos.

> **Casa.** Dona Lúcia percebe que o filho está preocupado.

**DONA LÚCIA** _(suave)_: Você está pensando no que pode acontecer?

**GABRIEL** _(desabafando)_: Estou. A gente saiu de casa para encontrar água, mas até aqui está ficando difícil.

**DONA LÚCIA** _(carinhosa)_: Pelo menos estamos juntos.

> Gabriel segura a mão da mãe.

**GABRIEL** _(emocionado, baixo)_: Enquanto eu puder, vou cuidar da senhora.

## DIA 210 — A VOLTA A SANTA ESPERANÇA

> **Estrada.** Gabriel e Seu Zé caminham de volta, só os dois.

**NARRADOR** _(abertura do dia)_: Sete meses. Gabriel e Seu Zé decidiram voltar a Santa Esperança para buscar alguns pertences que tinham ficado para trás.

**SEU ZÉ** _(pensativo)_: Espero que ainda tenha alguma coisa na minha casa.

**GABRIEL**: O senhor deixou alguma coisa importante?

**SEU ZÉ** _(sério)_: Minha cadeira e meu rádio.

**GABRIEL** _(rindo de leve)_: Só isso?

**SEU ZÉ** _(piada, cara de coitado)_: E minha dignidade, que já está quase acabando!

> **Santa Esperança abandonada.** A mesma rua do Dia 1, agora vazia: casas fechadas, lojas abandonadas, poeira, vento.

**NARRADOR** _(narração, baixo)_: Ao chegarem, encontraram ruas quase vazias, casas fechadas e lojas abandonadas.

> Gabriel entra na antiga casa e encontra uma fotografia da família com o pai. Fica alguns segundos olhando.

**SEU ZÉ** _(da porta, mais baixo)_: Encontrou alguma coisa?

**GABRIEL** _(emocionado, quase sussurrando)_: Uma foto antiga do meu pai.

**SEU ZÉ** _(sério, carinhoso)_: Leve com você. Tem coisas que a gente não pode deixar para trás.

> Gabriel guarda a fotografia com cuidado.

## DIA 240 — A PIOR FASE

> **Lagoa Nova.** O poço quase no fim. Uma família passa com a carroça carregada, indo embora.

**NARRADOR** _(abertura do dia, sério)_: Oito meses. O nível do poço diminuiu ainda mais... e algumas famílias começaram a deixar o povoado.

**ANTÔNIO** _(preocupado, olhando a família partir)_: Se não chover logo, teremos que procurar outro lugar.

**GABRIEL** _(firme)_: Não podemos simplesmente desistir.

**ANTÔNIO** _(sério)_: Eu sei. Mas também não podemos colocar todo mundo em risco.

> **Casa.** Seu Zé entra apressado procurando o Gabriel.

**SEU ZÉ** _(alarmado, chamando)_: Gabriel!

**GABRIEL** _(assustado)_: O que foi, Seu Zé?

**SEU ZÉ** _(trágico, como se fosse uma desgraça)_: Acabou o café.

**GABRIEL** _(incrédulo)_: O senhor me chamou só por causa disso?

**SEU ZÉ** _(ofendido)_: E você queria que eu fizesse o quê? Uma reunião oficial?

> Gabriel ri. Depois, Seu Zé senta e fica sério.

**SEU ZÉ** _(sério de verdade, baixo)_: Rapaz... Estou começando a ficar preocupado de verdade.

**GABRIEL** _(baixo)_: Eu também, Seu Zé.

## DIA 270 — NOVE MESES

> **Propriedade.** Gabriel trabalha com mais jeito: rega com pouca água, cuida da terra. Seu Zé observa.

**NARRADOR** _(abertura do dia)_: Nove meses. Gabriel tinha aprendido a economizar água, a trabalhar na terra e a lidar com as dificuldades.

**SEU ZÉ** _(orgulhoso)_: Rapaz, você mudou muito nesses meses.

**GABRIEL** _(modesto)_: Acho que a situação obrigou a gente a aprender.

**SEU ZÉ** _(sábio)_: É... A gente só descobre a força que tem quando a vida aperta.

**GABRIEL**: O senhor sente falta de Santa Esperança?

**SEU ZÉ** _(nostálgico, terminando com graça)_: Sinto. Da minha casa, da minha cadeira, do meu rádio... E principalmente de uma chuva que dure mais de cinco minutos.

> Os dois olham para o céu.

## DIA 300 — DEZ MESES

> **Lagoa Nova.** Antônio reúne Gabriel e os moradores, com uma mochila nas costas.

**NARRADOR** _(abertura do dia)_: Dez meses sem chuva.

**ANTÔNIO** _(sério, decidido)_: Recebi informações de que existem comunidades procurando ajuda em outras regiões. Vou partir para tentar encontrar apoio.

**GABRIEL** _(preocupado)_: E nós?

**ANTÔNIO** _(honesto)_: Vocês precisam decidir o que é melhor para suas famílias.

> **Casa.** Gabriel conversa com Dona Lúcia.

**GABRIEL** _(cuidadoso)_: Mãe, podemos partir também.

**DONA LÚCIA** _(emocionada, firme)_: Eu sei, meu filho. Mas não quero que você coloque sua vida em risco por minha causa.

**GABRIEL** _(emocionado, decidido)_: A senhora é minha família. Não vou abandonar a senhora.

> Dona Lúcia abraça o filho. Depois, Gabriel olha de novo a fotografia da família num dia de chuva.

**GABRIEL** _(saudoso, baixo)_: Parece até que faz uma vida inteira que isso aconteceu.

**DONA LÚCIA** _(esperançosa)_: Um dia ainda vamos ver essa chuva novamente.

## DIA 330 — FALTAM 35 DIAS

> **Casa.** O rádio do Seu Zé chia na mesa.

**NARRADOR** _(abertura do dia)_: Faltavam trinta e cinco dias para completar um ano. Até que uma pequena notícia chegou pelo rádio.

**REPÓRTER** _(fala nova; no rádio, voz de locutor)_: Atenção, ouvintes: mudanças nas condições climáticas podem favorecer a formação de nuvens na região.

> Gabriel corre até o Seu Zé.

**GABRIEL** _(empolgado, chamando)_: Seu Zé! Estão falando que pode chover!

**SEU ZÉ** _(pulando da cadeira)_: Como é que é?!

> Os dois saem para olhar o céu. Uma pequena nuvem aparece no horizonte.

**SEU ZÉ** _(eufórico, apontando)_: Olhe ali! Está vendo aquela nuvem?

**GABRIEL** _(apertando os olhos)_: Estou vendo.

**SEU ZÉ** _(empolgado, comemorando)_: Agora vai!

**GABRIEL** _(seco, segurando o riso)_: Seu Zé, aquilo parece algodão.

**SEU ZÉ** _(ofendido, dramático)_: Não estrague minha esperança, rapaz!

> Os dois riem, mas continuam olhando para o céu.

## DIA 364 — QUASE UM ANO

> **Fim de tarde.** Céu alaranjado. O povoado silencioso. Gabriel e Seu Zé sentados do lado de fora.

**NARRADOR** _(abertura do dia, baixo)_: O povoado estava em silêncio. A seca já durava quase um ano.

**SEU ZÉ** _(calmo, cansado)_: Amanhã completa um ano, né?

**GABRIEL** _(baixo)_: É. Trezentos e sessenta e cinco dias.

**SEU ZÉ** _(pensativo)_: Nunca pensei que fosse passar tanto tempo sem ver uma chuva de verdade.

**GABRIEL**: A gente passou por muita coisa.

**SEU ZÉ** _(com um sorriso pequeno)_: Passou mesmo. Mas ainda estamos aqui.

> Gabriel olha para o céu.

**GABRIEL** _(esperançoso, baixo)_: Espero que amanhã seja diferente.

**SEU ZÉ** _(carinhoso, meio brincando)_: Eu também, meu filho. Já está na hora de São Pedro mandar uma chuva para esse povo.

## DIA 365 — A PRIMEIRA CHUVA

> **Manhã, Lagoa Nova.** Pela primeira vez o céu está completamente nublado. Gabriel sai de casa e sente que o vento
> mudou. Sem narração: o céu fala sozinho.

**DONA LÚCIA** _(da porta, surpresa, emocionada)_: Gabriel, olhe o céu!

> Gabriel olha para cima. Um trovão ecoa ao longe.

**GABRIEL** _(quase sem acreditar)_: Mãe... Acho que vai chover.

> As primeiras gotas caem na terra seca. Dona Lúcia fica emocionada.

**DONA LÚCIA** _(emocionada, chorando de alegria)_: Meu Deus... É chuva mesmo!

> Gabriel estende a mão e sente a água.

**GABRIEL** _(emocionado, baixo)_: Depois de tudo isso... finalmente.

> Seu Zé aparece correndo, olhando para o céu, de braços abertos.

**SEU ZÉ** _(gritando de alegria)_: AVE MARIA! ATÉ QUE ENFIM ESSE CÉU RESOLVEU TRABALHAR!

> Os três começam a rir. A chuva aumenta um pouco. Algumas pessoas saem das casas para ver as gotas caindo no chão seco.

> **A chuva termina.** Depois de alguns minutos, a chuva fica cada vez mais fraca, até parar. Gabriel olha para o chão
> molhado. Seu Zé continua olhando o céu, esperando que venha mais.

**SEU ZÉ** _(decepcionado, cômico)_: Oxente... Já acabou?

**GABRIEL** _(sorrindo)_: Pelo menos começou, Seu Zé.

**SEU ZÉ** _(resmungando)_: Pois é... Mas podia ter ficado mais um pouquinho, né?

> Gabriel dá uma pequena risada.

> **Encerramento.** A câmera começa a se afastar lentamente, mostrando Gabriel, Dona Lúcia e Seu Zé diante do povoado
> de Lagoa Nova. O chão está molhado. Algumas pessoas saem de casa para olhar o céu. Sensação de esperança.

**NARRADOR** _(final, lento, emocionado sem exagero)_: Um ano inteiro sem chuva... trezentos e sessenta e cinco dias de dificuldades, perdas e aprendizado. Gabriel e sua família conseguiram sobreviver. Mas, depois de tudo que enfrentaram, uma coisa ficou clara: no sertão, cada gota de água vale ouro.

> Ao fundo, Seu Zé quebra o silêncio.

**SEU ZÉ** _(ao fundo, olhando o céu, meio sério meio brincando)_: Agora é bom São Pedro não inventar de tirar férias de novo, viu!

> Gabriel começa a rir. A câmera continua se afastando até mostrar todo o povoado. A tela escurece lentamente.
>
> **FIM.**
