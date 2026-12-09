# Episódio 3: textos para o ElevenLabs

Gere um arquivo por voz. Cole cada bloco inteiro, que já está na ordem do episódio. A montagem das falas na ordem certa
é feita pelo `transcrever.py`, que reconhece cada frase.

O texto não traz nomes de personagens, títulos de cena nem indicações entre parênteses. A linha em branco entre as
falas vira uma pausa curta, que depois é cortada.

| Arquivo | Voz |
|---|---|
| `1_narrador.mp3` | narrador: voz masculina séria e cinematográfica, diferente da do Ethan |
| `2_ethan.mp3` | a mesma voz do Ethan dos episódios 1 e 2 |
| `3_daniel.mp3` | a voz do Ethan (o Daniel recebe o mesmo ajuste de tom do Ep. 2) ou outra voz masculina |
| `4_marcos.mp3` | outra voz masculina, mais grave e cansada (ou a do Ethan, que recebe ajuste de tom) |
| `5_clara.mp3` | voz feminina adulta, séria |
| `6_margaret.mp3` | voz feminina mais velha, cansada e emocionada |
| `7_voz_automatica.mp3` | qualquer voz neutra (o efeito de alto-falante é aplicado depois) |

## 1. Narrador

```
Acordei em um mundo dominado por zumbis... Episódio 3. Eles estão nos observando.

As sirenes continuavam tocando pela cidade. Ethan e Daniel estavam escondidos atrás de um caminhão, observando a criatura que havia aparecido no telhado.

Ethan percebeu algo estranho. A criatura não estava tentando atacar. Apenas observava, como se estivesse estudando cada movimento deles.

Os dois abandonaram o esconderijo e seguiram por uma rua lateral.

Depois de alguns minutos, encontraram um prédio onde algumas pessoas estavam escondidas. Um homem chamado Marcos abriu a porta.

Dentro do prédio, conheceram Clara e outros sobreviventes.

Clara ficou séria.

Clara entregou um mapa a Ethan.

Ethan pegou o mapa. Mas percebeu que Daniel e Marcos trocaram olhares estranhos.

Os três seguiram pelo caminho indicado no mapa. Ao entrarem em uma rua estreita, encontraram vários infectados parados, todos olhando na mesma direção. No alto de um prédio estava a criatura. Um dos infectados começou a caminhar até ela. A criatura recuou lentamente, e os outros infectados começaram a segui-la.

De repente, a criatura virou a cabeça e olhou diretamente para Ethan. Depois desapareceu atrás do telhado.

Os três correram em direção ao hospital.

Finalmente, chegaram ao antigo hospital. O lugar estava abandonado, mas alguns equipamentos ainda funcionavam. Seguindo o mapa, encontraram uma passagem lateral que levava a uma sala de segurança. Ethan conseguiu ligar um computador conectado a uma bateria de emergência. Na tela apareceu uma pasta: Projeto GWT. Registros de observação.

Os arquivos mostravam fotografias de infectados e criaturas desconhecidas. Até que Ethan encontrou a imagem da mesma criatura que os estava observando.

Ethan tentou abrir outro arquivo, mas a energia acabou. A tela ficou preta.

Enquanto procurava alguma coisa que pudesse ajudá-los, Ethan encontrou um gravador e um cartão de memória dentro de uma gaveta. Ao reproduzir o arquivo, reconheceu imediatamente a voz. Era sua mãe, Margaret.

Ethan se aproximou do aparelho.

A gravação apresentou uma interferência.

A gravação terminou.

Um alarme começou a tocar pelos corredores. Uma mensagem automática foi reproduzida pelos alto-falantes.

Ethan guardou o gravador e o cartão de memória.

Os três correram para a saída. Mas, antes de deixar o hospital, Ethan olhou para o prédio em frente. No telhado estava a criatura. Desta vez, havia outras duas silhuetas semelhantes atrás dela. Marcos também percebeu.

As três criaturas desapareceram atrás da estrutura do telhado.

Naquela noite, Ethan descobriu que o GWT escondia muito mais do que uma epidemia. Existia um laboratório. Existiam criaturas desconhecidas. E sua família parecia estar no centro de tudo.

Mas uma pergunta não saía de sua cabeça: se aquelas criaturas estavam aprendendo a observar os humanos... o que aconteceria quando começassem a caçá-los?

Ethan ainda não sabia, mas aquela criatura já havia começado a segui-los.

Fim do episódio 3.
```

## 2. Ethan

```
O que é aquela coisa?

Precisamos sair daqui.

Minha esposa e meus filhos estão lá. Preciso encontrá-los.

O que fazem com elas?

O que está acontecendo?

Daniel, venha ver isso!

Minha família está envolvida nisso?

Vamos encontrar esse laboratório. Preciso descobrir o que fizeram com minha família.

Eu vou encontrar minha família. Não importa o que exista naquele laboratório.
```

## 3. Daniel

A primeira fala é sussurrada. No modelo Eleven v3 dá para escrever `[whispers]` antes dela; nos outros modelos, deixe
como está, e o sussurro é feito no tratamento da voz.

```
Ethan... ela ainda está olhando para nós.

Não sei. Mas tenho certeza de que ela não é como os outros infectados.

Sobreviventes. Estamos procurando informações.

Isso não é normal...

Acho que aquela coisa consegue influenciar os outros.

Esse hospital estava envolvido no projeto.

Ethan, precisamos sair. Agora!
```

## 4. Marcos

```
Quem são vocês?

Ninguém sabe. Dizem que estão sendo transferidas para instalações de segurança.

Não podemos ficar aqui!

Então eles já conheciam essa coisa...

Ethan... estamos cercados?
```

## 5. Clara

```
Vocês estão indo para o centro da cidade?

Então tome cuidado. Algumas pessoas são levadas para aquele lugar e nunca mais voltam.

Meu irmão desapareceu depois de investigar o hospital antigo. Ele marcou uma passagem de serviço neste mapa. Talvez vocês encontrem alguma resposta lá.
```

## 6. Margaret (a gravação)

```
Ethan... se você estiver ouvindo isso, alguma coisa deu muito errado. Disseram que nossa família estaria protegida. Prometeram segurança, comida e abrigo. Mas estavam escondendo a verdade.

Encontre Emily e as crianças. Não confie no centro de evacuação. O GWT não está apenas transformando pessoas. Algumas criaturas estão mudando... estão aprendendo.

Ethan... não deixe que levem sua família para o laboratório.
```

## 7. Voz automática

```
Atenção, sobreviventes. Dirijam-se ao ponto de evacuação mais próximo. O transporte será realizado em breve.
```
