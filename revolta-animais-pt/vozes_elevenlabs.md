# Vozes para o ElevenLabs: "Como Sobreviver a uma Cidade Onde os Animais Decidem se Vingar dos Humanos?"

Arquivo gerado por `python3 tools/vozes.py` a partir do `roteiro_pt-BR.md`. Não edite aqui: mude o roteiro e gere de
novo.

## Como gerar

1. **Um arquivo por voz.** Cole o bloco inteiro de cada personagem no ElevenLabs e baixe o MP3 com o nome indicado. As
   falas já estão na ordem do episódio; a montagem na ordem certa é feita depois, reconhecendo cada frase.
2. O texto não tem nomes, títulos nem notas. **A linha em branco entre as falas vira uma pausa**, que depois é cortada.
3. **Se uma fala sair ruim**, gere só ela de novo e mande como arquivo extra (ex.: `3_maranhao_extra1.mp3`). A
   montagem usa a versão nova.
4. Mande os MP3 aqui no chat. Eles vão para `audio/vozes/`.

## As vozes

Itham, Gustavo e Seu Zé são os mesmos do supermercado: use as mesmas vozes de lá, para o público reconhecer.

| Arquivo | Personagem | Voz sugerida |
|---|---|---|
| `1_narrador.mp3` | Narrador | Will - Slow, Confident and Distant, a mesma do supermercado e da seca. |
| `2_itham.mp3` | Itham | A mesma do supermercado (Will - Slow, Confident and Distant, igual ao narrador, como você escolheu lá). Aqui ele grita muito: estabilidade um pouco mais baixa que a do narrador. |
| `3_maranhao.mp3` | Maranhão, o gato | **A voz mais importante.** Masculina, teatral, de vilão de comédia: mandão, dramático, metido a general, que passa do grito de fúria ao cochicho conspirador e à preguiça do final. Tem que ser bem diferente da Will, da Kaique e da Sergio. |
| `4_gustavo.mp3` | Gustavo | Kaique, estabilidade 31%, igual ao supermercado (com 50% ele saiu calmo demais). |
| `5_seu_ze.mp3` | Seu Zé | Sergio, igual ao supermercado. (O Seu Zé da seca, com a voz "1", é outro personagem.) |
| `6_julia.mp3` | Júlia, a cabra do Seu Zé | Feminina jovem, animada, decidida e um pouco atrevida. Inclui o "MÉÉÉÉ!" da batalha. A Raquel (Dona Lúcia) é madura demais para ela. |
| `7_papagaio.mp3` | Papagaio | Aguda, rápida, esganiçada e exagerada. Na mixagem eu subo um pouco o tom, sem deixar robótica, para soar mais como papagaio. |
| `8_prefeito.mp3` | Prefeito | Masculina madura, pomposa, de político, que vira desespero. Pode ser uma voz que você já usou e que não aparece aqui (Fernando Borges, Diego, Davi). |
| `9_elefante.mp3` | Elefante (1 fala: "PAAAAAAH!") | Grave e forte, qualquer voz masculina. Eu misturo com um barrito de elefante de verdade. |

A onça-pintada, os funcionários da prefeitura e os moradores não têm fala: os rugidos, gritos e a multidão entram
como efeitos.

**Ajustes no ElevenLabs:**

- Para o Maranhão, o Gustavo, o papagaio e a Júlia, use a **estabilidade mais baixa** (mais emoção e variação) e o
  **estilo mais alto**.
- Para o narrador, use a estabilidade mais alta (voz mais constante).
- Itham, Seu Zé e o prefeito ficam no meio-termo.

**Cuidados:**

- **Gritos em maiúsculas:** quase metade das falas é grito, como no texto original. Se a voz soletrar alguma palavra
  (ex.: "U-M-A" em vez de "uma"), gere essa fala de novo escrita em minúsculas, deixando o ponto de exclamação.
- **Onomatopeias:** ouça "PAAAAAAH!" (elefante), "MÉÉÉÉ!" (Júlia), "AAAAAH! SOCORRO!" (Seu Zé) e os dois
  "HMMMM..." do Maranhão. Se a voz cortar ou falar esquisito, gere só essa fala de novo.
- **Risadas:** os "Hahaha!" fazem parte das falas no original (Maranhão, Seu Zé e Gustavo). Se a voz ler "rá rá rá"
  de um jeito robótico, gere de novo; nos modelos que aceitam marcações (como o Eleven v3), dá para trocar o "Hahaha!"
  por `[laughs]` ou, no Maranhão, `[evil laugh]`.
- **"Itham"** sai como "Ethan", como no supermercado: é a pronúncia certa.
- **"Meu xuxu"** (Gustavo, 3 vezes e mais 1 do Itham): confira se sai "xuxu", e não "chuchú" com acento estranho.
- **Banheiro:** "Espera só mais um pouco! Estou quase..." (Seu Zé) é dita de dentro do banheiro. Grave normal: eu abafo
  a voz na mixagem.
- **As falas do Maranhão que não são grito**, apesar das maiúsculas:
  - "HMMMM... E VAI ME DAR PETISCOS TAMBÉM?" e "E UMA CAMINHA NOVA?" são de quem negocia, desconfiado e interessado.
  - "...AMANHÃ A GENTE RESOLVE ISSO. AGORA EU QUERO DORMIR!" é a última fala do episódio: cansada, bocejando, de mau
    humor. Se sair gritada, gere de novo em minúsculas (ou com `[tired]` ou `[yawns]` no Eleven v3) e mande como
    `3_maranhao_extra1.mp3`.
- **Narrador:** "Mas, naquela mesma noite, enquanto todos dormiam..." pede voz baixa, de suspense.

## Efeitos que o ElevenLabs faz melhor que eu (opcional)

Se puder, gere estes arquivos no gerador de **efeitos sonoros** do ElevenLabs e mande junto, com estes nomes (texto em
inglês, que o gerador entende melhor):

| Arquivo | Texto para o gerador de efeitos |
|---|---|
| `elefante_barrito.mp3` | huge elephant trumpeting loudly, powerful and close |
| `cabra_berro.mp3` | angry goat bleating loudly, cartoon comedy |
| `onca_rugido.mp3` | jaguar growling and roaring, aggressive |
| `papagaio_asas.mp3` | parrot squawking loudly and flapping wings |
| `gato_bravo.mp3` | angry cat hissing and growling |
| `fogo_explosao.mp3` | sudden burst of fire whooshing and roaring flames, cartoon |
| `voo_impacto.mp3` | fast cinematic whoosh flying through the air with wind, then a deep impact boom |
| `funcionarios_panico.mp3` | office workers screaming and running in panic, papers flying, chairs falling |
| `batalha_comica.mp3` | chaotic comedy battle in a town square, crowd shouting, animals roaring, pots banging |
| `gato_ronco.mp3` | cat snoring softly and purring |

Sem esses arquivos, eu faço os efeitos na mixagem, como nos episódios anteriores.


## Narrador (parte 1 de 2): `1_narrador_parte1.mp3`

O texto desta voz é longo e foi dividido em 2 partes. Gere cada parte separadamente.

```
Mas como tudo isso começou? Precisamos voltar algumas horas no tempo...

Mas Itham havia esquecido uma coisa muito importante: a tigela de Maranhão estava completamente vazia!

Naquele momento, Maranhão decidiu que era hora de se vingar. Mas ele não queria apenas se vingar de Itham... queria fazer todos os humanos pagarem!

Maranhão saiu de casa e foi até a casa do vizinho para encontrar sua amiga, Júlia.

E assim os dois começaram a colocar seu plano em prática. Enquanto Maranhão procurava outros animais para formar seu exército, Júlia foi atrás de seu dono, Seu Zé, que estava trabalhando.

Seu Zé foi até o banheiro, sem imaginar que uma surpresa nada agradável estava esperando por ele.

Itham correu para ajudar Seu Zé, mas percebeu algo estranho: aquela cabra não era um animal qualquer. Era justamente a cabra de Seu Zé!

Enquanto Itham ajudava Seu Zé a se levantar, a cabra aproveitou a confusão para fugir e encontrar Maranhão.

Enquanto isso, Maranhão já havia conseguido reunir reforços para seu plano. Um enorme elefante, uma onça-pintada e um papagaio estavam prontos para ajudá-lo.

Pouco depois, os animais invadiram a prefeitura. Os funcionários ficaram desesperados ao ver aquele grupo entrando no prédio.

Com a ajuda do elefante e da onça, os animais conseguiram prender o prefeito.

Mas Maranhão ainda não estava satisfeito. Ele tinha um plano muito maior.
```


## Narrador (parte 2 de 2): `1_narrador_parte2.mp3`

```
Maranhão mandou colocar o prefeito diante de uma câmera e entregou a ele um enorme caderno.

Enquanto isso, Itham e Seu Zé, ainda tentando entender o que estava acontecendo, conseguiram ver a transmissão pelo telão da cidade.

Em pouco tempo, Itham conseguiu reunir vários moradores da cidade. Até Gustavo apareceu para ajudar.

Os humanos seguiram até a prefeitura, onde encontraram Maranhão e seu exército de animais.

E então começou uma enorme confusão! Os animais avançaram, os moradores tentaram se defender e Gustavo ajudou Itham a impedir que o exército de Maranhão tomasse a cidade.

O elefante tentava bloquear a entrada, a onça protegia Maranhão e o papagaio não parava de gritar ordens completamente erradas.

Maranhão ficou pensativo por alguns segundos. Afinal, talvez aquela fosse uma boa oportunidade de conseguir tudo o que sempre quis.

Os animais finalmente pararam, e os moradores conseguiram libertar o prefeito. A cidade estava salva... pelo menos por enquanto.

Depois de toda aquela confusão, os animais fizeram um acordo com os humanos. Eles queriam comida, liberdade e um tratamento melhor.

E assim os humanos conseguiram impedir o domínio dos animais. Maranhão voltou para casa com uma tigela cheia de comida, uma cama nova e uma enorme quantidade de petiscos.

Mas, naquela mesma noite, enquanto todos dormiam...
```


## Itham: `2_itham.mp3`

```
VAMOS, HOMENS! NÃO PODEMOS DEIXAR ESSES ANIMAIS NOS VENCEREM! VAMOS!

Ain, Maranhão! Quem é minha bolinha de pelos? Sim, é você!

Agora vou indo, minha bola de pelos! Preciso trabalhar. Até mais!

Aí, finalmente o trabalho terminou, Seu Zé!

Foi mesmo! Estou doido para chegar em casa!

Vamos logo, Seu Zé! Acabei de me lembrar que esqueci de dar comida ao meu gato!

O QUE FOI?!

CALMA, SEU ZÉ! VOU TE SALVAR!

ESPERA... ESSA NÃO É A SUA CABRA?!

Acho que os animais estão ficando malucos...

NÃO ACREDITO! MARANHÃO ESTÁ POR TRÁS DISSO?!

Precisamos fazer alguma coisa! Se ele continuar assim, toda a cidade estará em perigo!

Então vamos reunir os moradores! Precisamos de ajuda!

É verdade! E precisamos impedir Maranhão antes que seja tarde!

GUSTAVO! NÃO COMEÇA! NÃO É HORA PARA ISSO!

E PARA DE ME CHAMAR DE MEU XUXU!

Finalmente! Vamos logo!

GUSTAVO!

MARANHÃO! CHEGA DESSA LOUCURA! VOCÊ NÃO PODE DOMINAR A CIDADE!

EU SÓ ESQUECI SUA COMIDA UMA VEZ!

EU ESTOU VENDO! E CUIDA DA SUA PARTE!

GUSTAVO! EU JURO QUE DEPOIS DESSA BATALHA EU VOU TE CALAR!

MARANHÃO! ACABOU! OLHE AO SEU REDOR! VOCÊ ESTÁ DESTRUINDO A CIDADE!

TUDO BEM! EU PROMETO QUE NUNCA MAIS VOU ESQUECER SUA COMIDA!

SIM! ATÉ OS MAIS CAROS!

TAMBÉM!

Acho que ela também tinha algumas reclamações...
```


## Maranhão: `3_maranhao.mp3`

```
ATAQUEM! ESSES HUMANOS, MEUS AMIGOS! NÃO TENHAM PIEDADE!

Meu Deus! Já chega! Eu não aguento mais esse doido!

O QUÊ?! DE NOVO?! CHEGA! VOCÊ ME PAGA, ITHAM! VAI PAGAR POR TODOS ESSES DIAS QUE ME DEIXOU COM FOME!

Vou começar minha vingança! Mas primeiro preciso de ajuda... Já sei quem vou chamar! Hahaha!

Preciso da sua ajuda para fazer um plano de vingança! Vou dominar toda essa cidade!

Sim! Esses humanos merecem pagar por tudo que fizeram conosco!

Excelente! E por acaso você sabe onde está a chave?

Hahaha! Então vamos começar!

Meus amigos! Nossa primeira missão é capturar o prefeito! Precisamos assumir o controle desta cidade!

Muito bem! Gostei desse entusiasmo!

Boa tarde, senhor prefeito! A partir de agora, esta cidade está sob nova administração!

Amarrem esse humano! Temos muito trabalho pela frente!

E agora você é nosso prisioneiro! Hahaha!

Papagaio! Ligue aquele telão!

Agora você vai escrever tudo o que pretende fazer para transformar esta cidade em um lugar governado pelos animais!

Então vamos deixar bem claro para todos quem está no comando!

ORA, ORA! VEJAM QUEM APARECEU! MEU ANTIGO DONO!

VOCÊ TEVE VÁRIAS OPORTUNIDADES DE ME TRATAR BEM, ITHAM! AGORA É TARDE!

UMA VEZ?! E TODAS AS OUTRAS VEZES?!

SEUS INCOMPETENTES! NÃO DEIXEM ESSES HUMANOS CHEGAREM ATÉ MIM!

E VOCÊ DESTRUIU MINHA CONFIANÇA QUANDO ME DEIXOU COM AQUELA TIGELA VAZIA!

HMMMM... E VAI ME DAR PETISCOS TAMBÉM?

E UMA CAMINHA NOVA?

HMMMM... PAREM O ATAQUE!

Hahaha! No final, consegui tudo o que queria!

O QUÊ?!

...AMANHÃ A GENTE RESOLVE ISSO. AGORA EU QUERO DORMIR!
```


## Gustavo: `4_gustavo.mp3`

```
Então é verdade que os animais estão tentando dominar a cidade?!

Ai, você fica tão lindo preocupado, meu xuxu! Hahaha!

Ai, que grosseria! Só estava fazendo um elogio!

Tá bom, tá bom! Não precisa ficar tão nervosinho! Mas é claro que vou ajudar você!

Como quiser, meu xuxu!

ITHAM! CUIDADO COM A ONÇA! Ai, meu xuxu, não posso deixar acontecer nada com você!

Nossa! Você fica tão lindo dando ordens!

Hahaha! Está vendo? Ele fica até mais animado quando fala comigo!

Hahaha! Essa cidade nunca mais será a mesma!
```


## Seu Zé: `5_seu_ze.mp3`

```
O dia hoje foi puxado, hein, Itham? Hahaha!

Agora só precisamos fechar a loja. Mas antes vou ao banheiro rapidinho.

Espera só mais um pouco! Estou quase...

AAAAAH! SOCORRO!

UMA CABRA ME MORDEU! AI, AI, AI! SOCORRO!

É ELA MESMA! TRAIDORA! EU TE DEI COMIDA, ÁGUA E UM LUGAR PARA DORMIR!

EU SABIA! ESSE GATO NÃO PRESTA!

Mas eu ainda estou machucado! Não consigo nem andar direito!

SAIAM DA MINHA FRENTE! PRECISO RESOLVER UM PROBLEMA COM MINHA CABRA!

VOCÊ NÃO PERDE POR ESPERAR!

TUDO BEM! MAS ALGUÉM PODE ME EXPLICAR POR QUE MINHA CABRA ME ATACOU?!
```


## Júlia: `6_julia.mp3`

```
Oi, Maranhão! O que foi?

O QUÊ?! Dominar a cidade?!

Eu vou ajudar! Também preciso me vingar do meu dono. Ele sempre me deixa presa! Já estou cheia disso!

Está ali em cima do sofá!

MÉÉÉÉ!

E ninguém mais vai nos deixar presos sem motivo!
```


## Papagaio: `7_papagaio.mp3`

```
FORA HUMANOS! VIVA OS ANIMAIS!

LIGANDO! LIGANDO!

ELE MERECE! ELE MERECE!

RECUAR! AVANÇAR! NÃO, ESPERA! TODO MUNDO CORRE!

MARANHÃO! MARANHÃO! VOCÊ ESQUECEU DE UMA COISA!

AINDA TEMOS QUE DOMINAR O MUNDO!
```


## Prefeito: `8_prefeito.mp3`

```
MAS O QUE ESTÁ ACONTECENDO AQUI?!

VOCÊS SÓ PODEM ESTAR DE BRINCADEIRA!

VOCÊS NÃO PODEM FAZER ISSO! EU SOU O PREFEITO!

MAS EU NÃO VOU ESCREVER NADA!

Muito bem! Vamos criar novas regras para proteger os animais desta cidade!
```


## Elefante: `9_elefante.mp3`

```
PAAAAAAH!
```
