# Vozes para o ElevenLabs: "365 Dias Sem Chuva — Sobrevivendo no Nordeste"

Arquivo gerado por `python3 tools/vozes.py` a partir do `roteiro_pt-BR.md`. Não edite aqui: mude o roteiro e gere de
novo.

## Como gerar

1. **Um arquivo por voz.** Cole o bloco inteiro de cada personagem no ElevenLabs e baixe o MP3 com o nome indicado. As
   falas já estão na ordem do episódio; a montagem na ordem certa é feita depois, reconhecendo cada frase.
2. O texto não tem nomes, títulos nem notas. **A linha em branco entre as falas vira uma pausa**, que depois é cortada.
3. **Se uma fala sair ruim**, gere só ela de novo e mande como arquivo extra (ex.: `4_seu_ze_extra1.mp3`). A montagem
   usa a versão nova.
4. Mande os MP3 aqui no chat. Eles vão para `audio/vozes/`.

## As vozes

| Arquivo | Personagem | Voz sugerida |
|---|---|---|
| `1_narrador.mp3` | Narrador | masculina, grave e calma, de documentário. Pode ser a mesma dos episódios anteriores (Will). |
| `2_gabriel.mp3` | Gabriel (24 anos) | masculina jovem, natural e simpática, de quem brinca mas se preocupa com a mãe. Sotaque nordestino leve. |
| `3_dona_lucia.mp3` | Dona Lúcia (52 anos) | feminina madura, firme e carinhosa, de mãe. Sotaque nordestino leve. |
| `4_seu_ze.mp3` | Seu Zé (62 anos) | masculina de idoso, rouca, com sotaque nordestino forte, reclamona e engraçada. É a voz mais importante da comédia. Use uma voz diferente da do Seu Zé do supermercado, para os dois não parecerem o mesmo personagem. |
| `5_antonio.mp3` | Antônio (48 anos) | masculina madura, firme e calma, de homem do campo. Precisa soar diferente do Seu Zé e do narrador. |
| `6_reporter.mp3` | Repórter da TV (Dia 1) e locutor do rádio (Dia 330) | neutra, de telejornal. O som de TV e de rádio entra depois, na mixagem. |
| `7_morador.mp3` | Morador na fila do caminhão-pipa (1 fala) | masculina qualquer, irritada. |
| `8_comerciante.mp3` | Comerciante do mercadinho (2 falas) | masculina ou feminina, mais velha e cansada. |

**Onde achar vozes nordestinas:** na Biblioteca de Vozes (Voice Library), filtre o idioma por Português e o sotaque por
Brasileiro, e pesquise "nordestino" ou "nordeste". Ouça a amostra antes: sotaque forte demais vira caricatura, e o
pedido é "expressões nordestinas sem exagerar".

**Ajustes no ElevenLabs:**

- Para o Seu Zé, use a **estabilidade mais baixa** (mais emoção e variação) e o **estilo mais alto**.
- Para o narrador e o repórter, use a estabilidade mais alta (voz mais constante).
- Gabriel, Dona Lúcia e Antônio ficam no meio-termo.

**Cuidados:**

- **Gritos:** "AVE MARIA! ATÉ QUE ENFIM ESSE CÉU RESOLVEU TRABALHAR!" está em maiúsculas porque é um grito de alegria.
  Se a voz soletrar alguma palavra, escreva em minúsculas e deixe só o ponto de exclamação.
- **Palavras do Nordeste:** ouça "Ô sede do cabrunco!", "aperreado", "Oxente" e "nessa peste de cidade". Se a voz falar
  errado, gere de novo só essa fala (arquivo extra).
- **Momentos de emoção:** "Uma foto antiga do meu pai", "Enquanto eu puder, vou cuidar da senhora", "Meu Deus... É chuva
  mesmo!" e a narração final pedem voz baixa e emocionada. Se sair alto ou rápido demais, gere só essa fala de novo.
  Nos modelos que aceitam marcações (como o Eleven v3), dá para pôr `[emotional]` ou `[softly]` antes da fala.
- **Narração final:** ela é a última coisa que o público ouve. Se sair corrida, gere de novo devagar e mande como
  `1_narrador_extra1.mp3`.

## Risadas e efeitos que o ElevenLabs faz melhor que eu (opcional)

O texto tem várias risadas ("Gabriel ri", "Os dois riem", "Os três começam a rir"). Elas ficam mais naturais feitas
no gerador de **efeitos sonoros** do ElevenLabs. Se puder, gere estes arquivos e mande junto, com estes nomes (texto em
inglês, que o gerador entende melhor):

| Arquivo | Texto para o gerador de efeitos |
|---|---|
| `risada_gabriel.mp3` | young man laughing warmly, short and natural |
| `risada_seu_ze.mp3` | old man laughing heartily, raspy voice, short |
| `risada_tres.mp3` | young man, middle-aged woman and old man laughing together happily |
| `trovao_longe.mp3` | distant thunder rumbling over dry countryside |
| `chuva_comecando.mp3` | first big raindrops falling on dry dirt and clay roof tiles, slowly building into light rain |
| `chuva_parando.mp3` | light rain slowly stopping, last drops dripping from a roof |
| `caminhao_pipa.mp3` | old water tanker truck arriving, honking and braking, engine idling |
| `ventilador_velho.mp3` | old rattling electric fan spinning |
| `vento_sertao.mp3` | hot dry wind in an empty rural village, cicadas |

Sem esses arquivos, eu faço os efeitos e as risadas na mixagem, como nos episódios anteriores.


## Narrador: `1_narrador.mp3`

```
Santa Esperança, interior da Paraíba. Naquela manhã, ninguém imaginava que estava começando um ano inteiro sem chuva.

Uma semana depois, os termômetros já marcavam quase trinta e nove graus.

Duas semanas sem chuva. A prefeitura anunciou o início do racionamento de água.

Um mês sem chuva. A vegetação começou a secar, as primeiras plantações se perderam... e a comida ficou mais cara.

Um mês e meio depois, a água chegava de caminhão-pipa. Dezenas de moradores formavam fila com baldes e galões.

Naquele dia, Gabriel percebeu que a crise estava ficando muito mais séria.

Dois meses depois, Gabriel e Seu Zé voltaram ao açude onde costumavam pescar.

Três meses de seca. Os preços subiram de novo, e algumas prateleiras já estavam vazias.

Depois de pensar um pouco, Seu Zé aceitou ir com eles.

Quatro meses de seca. Gabriel, Dona Lúcia e Seu Zé deixaram Santa Esperança levando algumas roupas, comida e recipientes de água.

Em Lagoa Nova, eles conheceram Antônio, um agricultor que cuidava de parte das atividades do povoado.

Cinco meses. Em Lagoa Nova, o trabalho era pesado... mas havia comida e uma rotina.

Seis meses se passaram. E até o poço de Lagoa Nova começou a baixar.

Sete meses. Gabriel e Seu Zé decidiram voltar a Santa Esperança para buscar alguns pertences que tinham ficado para trás.

Ao chegarem, encontraram ruas quase vazias, casas fechadas e lojas abandonadas.

Oito meses. O nível do poço diminuiu ainda mais... e algumas famílias começaram a deixar o povoado.

Nove meses. Gabriel tinha aprendido a economizar água, a trabalhar na terra e a lidar com as dificuldades.

Dez meses sem chuva.

Faltavam trinta e cinco dias para completar um ano. Até que uma pequena notícia chegou pelo rádio.

O povoado estava em silêncio. A seca já durava quase um ano.

Um ano inteiro sem chuva... trezentos e sessenta e cinco dias de dificuldades, perdas e aprendizado. Gabriel e sua família conseguiram sobreviver. Mas, depois de tudo que enfrentaram, uma coisa ficou clara: no sertão, cada gota de água vale ouro.
```


## Gabriel: `2_gabriel.mp3`

```
Mais um dia de sol... Pelo menos hoje podia cair uma chuvinha.

Mãe! Venha ver isso aqui!

Estão dizendo que essa seca pode durar muitos meses.

Também espero. Mas acho melhor a gente começar a economizar água.

Bom dia para o senhor também!

Calma, Seu Zé. Ainda é só o primeiro dia.

Seu Zé, o senhor está fazendo o quê?

Ele quebrou?

Acho que o problema é o motor.

Vou começar a controlar o consumo. Não podemos desperdiçar nada.

Mãe, agora vamos ter que organizar tudo direitinho.

Pode deixar.

O senhor já está precisando?

Perdi meu emprego. A empresa está reduzindo as atividades por causa da crise.

Vou procurar outra coisa. Não vou ficar parado.

O senhor só pensa em comida?

Seu Zé... eu perdi meu emprego.

Pelo menos estamos conseguindo água.

Eu nunca pensei que fosse ver esse açude desse jeito.

E agora?

A situação está piorando muito.

O preço subiu de novo?

E ainda existe algum lugar por aqui que tenha água?

Mãe, descobri um povoado onde ainda existe água.

Não tão perto, mas acho que precisamos tentar.

Vou conversar com ele.

Eu sei, Seu Zé. Mas a situação está ficando perigosa.

O senhor está preocupado com café?

Ainda falta um pouco.

O senhor queria que a gente viesse de avião?

Sim. A situação lá está muito difícil.

Não ligue, não. Ele pergunta isso em qualquer lugar.

Pelo menos agora temos um pouco mais de tranquilidade.

Mas o que vamos fazer se o poço secar?

Estou. A gente saiu de casa para encontrar água, mas até aqui está ficando difícil.

Enquanto eu puder, vou cuidar da senhora.

O senhor deixou alguma coisa importante?

Só isso?

Uma foto antiga do meu pai.

Não podemos simplesmente desistir.

O que foi, Seu Zé?

O senhor me chamou só por causa disso?

Eu também, Seu Zé.

Acho que a situação obrigou a gente a aprender.

O senhor sente falta de Santa Esperança?

E nós?

Mãe, podemos partir também.

A senhora é minha família. Não vou abandonar a senhora.

Parece até que faz uma vida inteira que isso aconteceu.

Seu Zé! Estão falando que pode chover!

Estou vendo.

Seu Zé, aquilo parece algodão.

É. Trezentos e sessenta e cinco dias.

A gente passou por muita coisa.

Espero que amanhã seja diferente.

Mãe... Acho que vai chover.

Depois de tudo isso... finalmente.

Pelo menos começou, Seu Zé.
```


## Dona Lúcia: `3_dona_lucia.mp3`

```
O que foi, meu filho?

Ave Maria... Espero que não seja tão ruim assim.

Gabriel, precisamos ter cuidado. A água está baixando mais rápido.

Água para beber, cozinhar e tomar banho. Nada de desperdício.

Meu filho, aconteceu alguma coisa?

E agora, Gabriel?

Eu sei que você vai conseguir.

E fica muito longe?

E o Seu Zé?

Nós entendemos. Só queremos um lugar para ficar e trabalhar.

Temos que agradecer, meu filho. Mas não podemos esquecer que a seca ainda não acabou.

Você está pensando no que pode acontecer?

Pelo menos estamos juntos.

Eu sei, meu filho. Mas não quero que você coloque sua vida em risco por minha causa.

Um dia ainda vamos ver essa chuva novamente.

Gabriel, olhe o céu!

Meu Deus... É chuva mesmo!
```


## Seu Zé (parte 1 de 2): `4_seu_ze_parte1.mp3`

O texto desta voz é longo e foi dividido em 2 partes. Gere cada parte separadamente.

```
Rapaz, que calor é esse? Parece que colocaram o Nordeste dentro de um forno!

Bom dia nada! Ô sede do cabrunco! Não dá uma chuvada nessa peste de cidade, ave Maria!

Pois espero que seja o primeiro e o último, porque eu não fui feito para morar dentro de uma churrasqueira!

Tentando consertar esse ventilador.

Quebrou não. Ele desistiu de viver!

O problema é o calor, meu filho! Até o motor está aperreado!

Vocês têm um pouquinho de água sobrando?

Rapaz, estou tomando banho com um copo. Se eu espirrar, já considero desperdício!

Deus lhe pague, Dona Lúcia. Porque, do jeito que está, até a água está ficando mais difícil de encontrar que dinheiro no meu bolso!

Rapaz, daqui a pouco vão vender uma melancia pelo preço de uma televisão!

E tem como pensar em outra coisa com essa fome?

Fique tranquilo, rapaz. Uma hora as coisas melhoram. Se precisar de ajuda, pode falar comigo.

Olhe o tamanho dessa fila! Parece que estão distribuindo dinheiro.

É verdade. Hoje em dia, um balde cheio vale mais que um celular novo.

Rapaz, eu pesquei tanto aqui que já conhecia os peixes pelo nome.

Agora, para pescar, só se trouxer uma picareta e procurar debaixo da terra!

Está mesmo. E ainda não sabemos quanto tempo isso vai durar.

Sair daqui? Rapaz, eu moro nessa cidade há mais de quarenta anos!

E será que nesse povoado tem café?

Meu filho, posso até enfrentar uma seca, mas viver sem café já é pedir demais!
```


## Seu Zé (parte 2 de 2): `4_seu_ze_parte2.mp3`

```
Gabriel, falta muito?

Esse pouco está parecendo uma viagem internacional!

Se tivesse um, eu já estava sentado na janela!

Tem café também?

Estou trabalhando na parte intelectual.

Estou pensando em como terminar isso trabalhando menos!

Espero que ainda tenha alguma coisa na minha casa.

Minha cadeira e meu rádio.

E minha dignidade, que já está quase acabando!

Encontrou alguma coisa?

Leve com você. Tem coisas que a gente não pode deixar para trás.

Gabriel!

Acabou o café.

E você queria que eu fizesse o quê? Uma reunião oficial?

Rapaz... Estou começando a ficar preocupado de verdade.

Rapaz, você mudou muito nesses meses.

É... A gente só descobre a força que tem quando a vida aperta.

Sinto. Da minha casa, da minha cadeira, do meu rádio... E principalmente de uma chuva que dure mais de cinco minutos.

Como é que é?!

Olhe ali! Está vendo aquela nuvem?

Agora vai!

Não estrague minha esperança, rapaz!

Amanhã completa um ano, né?

Nunca pensei que fosse passar tanto tempo sem ver uma chuva de verdade.

Passou mesmo. Mas ainda estamos aqui.

Eu também, meu filho. Já está na hora de São Pedro mandar uma chuva para esse povo.

AVE MARIA! ATÉ QUE ENFIM ESSE CÉU RESOLVEU TRABALHAR!

Oxente... Já acabou?

Pois é... Mas podia ter ficado mais um pouquinho, né?

Agora é bom São Pedro não inventar de tirar férias de novo, viu!
```


## Antônio: `5_antonio.mp3`

```
Vocês vieram de Santa Esperança?

Aqui ainda temos água, mas precisamos economizar. Não podemos receber todo mundo sem organização.

Vamos encontrar um jeito. Amanhã vocês podem começar a ajudar por aqui.

Seu Zé, precisamos terminar essa cerca hoje.

Que parte intelectual?

Precisamos reduzir ainda mais o consumo. Se continuarmos assim, não teremos água suficiente por muito tempo.

Ainda não sei. Por enquanto, precisamos cuidar do que temos.

Se não chover logo, teremos que procurar outro lugar.

Eu sei. Mas também não podemos colocar todo mundo em risco.

Recebi informações de que existem comunidades procurando ajuda em outras regiões. Vou partir para tentar encontrar apoio.

Vocês precisam decidir o que é melhor para suas famílias.
```


## Repórter: `6_reporter.mp3`

```
A região Nordeste enfrenta uma estiagem preocupante. Especialistas alertam que a falta de chuvas pode se prolongar pelos próximos meses.

Atenção, ouvintes: mudanças nas condições climáticas podem favorecer a formação de nuvens na região.
```


## Morador: `7_morador.mp3`

```
Ei! Desse jeito essa água não vai dar para todo mundo, não!
```


## Comerciante: `8_comerciante.mp3`

```
Subiu, meu filho. Sem chuva, não tem plantação. E sem plantação, não tem mercadoria.

Dizem que no povoado de Lagoa Nova ainda tem um poço comunitário com água.
```
