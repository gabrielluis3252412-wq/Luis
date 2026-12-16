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
| `1_narrador_parte1.mp3` e `1_narrador_parte2.mp3` | Narrador (o texto passa de 2.500 caracteres e foi dividido em 2 partes) | Will - Slow, Confident and Distant, a mesma do supermercado e da seca. |
| `2_itham.mp3` | Itham | A mesma do supermercado (Will - Slow, Confident and Distant, igual ao narrador, como você escolheu lá). Aqui ele grita muito: estabilidade um pouco mais baixa que a do narrador. |
| `3_maranhao.mp3` | Maranhão, o gato | **A voz mais importante.** Masculina, teatral, de vilão de comédia: mandão, dramático, metido a general, que passa do grito de fúria ao discurso de líder e à preguiça do final. Tem que ser bem diferente da Will, da Kaique e da Sergio. |
| `4_gustavo.mp3` | Gustavo | Kaique, estabilidade 31%, igual ao supermercado (com 50% ele saiu calmo demais). |
| `5_seu_ze.mp3` | Seu Zé | Sergio, igual ao supermercado. (O Seu Zé da seca, com a voz "1", é outro personagem.) |
| `6_julia.mp3` | Júlia, a cobra do Seu Zé | Feminina jovem, animada e um pouco atrevida. Se achar uma voz levemente sibilante, combina com a cobra, mas sem exagero: ela precisa ser entendida. |
| `7_papagaio.mp3` | Papagaio | Aguda, rápida, esganiçada e exagerada. Na mixagem eu subo um pouco o tom, sem deixar robótica, para soar mais como papagaio. |
| `8_prefeito.mp3` | Prefeito | Masculina madura, de político, assustada. Pode ser uma voz que você já usou e que não aparece aqui (Fernando Borges, Diego, Davi). |
| `9_elefante.mp3` | Elefante (1 fala) | Bem grave, lenta e pesada, de gigante bonzinho. Outra voz que você já tem e que não aparece aqui (Fernando Borges, Diego ou Davi, diferente da do prefeito). Eu junto um barrito de elefante na mixagem. |

A onça-pintada, os funcionários da prefeitura e os moradores não têm fala: os rugidos, gritos e a multidão entram
como efeitos.

**Ajustes no ElevenLabs:**

- Para o Maranhão, o Gustavo, o papagaio e a Júlia, use a **estabilidade mais baixa** (mais emoção e variação) e o
  **estilo mais alto**.
- Para o narrador, use a estabilidade mais alta (voz mais constante).
- Itham, Seu Zé, o prefeito e o elefante ficam no meio-termo.

**Cuidados:**

- **Gritos em maiúsculas:** mais da metade das falas é grito, como no texto. Se a voz soletrar alguma palavra (ex.:
  "U-M" em vez de "um"), gere essa fala de novo escrita em minúsculas, deixando o ponto de exclamação.
- **"MIAAAU! CADÊ MINHA COMIDA?!"** (Maranhão): ouça se o miado sai natural. Se sair esquisito, gere só essa fala de
  novo; se precisar, eu junto um miado de gato de verdade na mixagem.
- **Risadas:** os três "Hahaha!" são do Gustavo e fazem parte das falas. Se a voz ler "rá rá rá" de um jeito
  robótico, gere de novo; nos modelos que aceitam marcações (como o Eleven v3), dá para trocar o "Hahaha!" por
  `[laughs]`.
- **"Itham"** sai como "Ethan", como no supermercado: é a pronúncia certa.
- **"Meu xuxu"** (Gustavo, 3 vezes, e o Itham, 1 vez): confira se sai "xuxu".
- **Falas de dentro de um lugar fechado:** "SOCORRO! ALGUÉM ME TIRA DAQUI!" e "A chave está em cima do sofá!" (Júlia,
  presa no cômodo). Grave normal: eu abafo a voz na mixagem.
- **A última fala do Maranhão**, "CALMA, PAPAGAIO! ISSO FICA PARA AMANHÃ!", não é um grito de raiva: é de quem leva um
  susto e depois fica com preguiça. Se sair gritada demais, gere de novo em minúsculas (ou com `[tired]` no Eleven v3)
  e mande como `3_maranhao_extra1.mp3`.
- **Narrador:** a última frase ("...pelo menos por enquanto.") fecha o episódio. Calma, com um sorriso na voz; se sair
  corrida, gere de novo e mande como `1_narrador_extra1.mp3`.

## Efeitos que o ElevenLabs faz melhor que eu (opcional)

Se puder, gere estes arquivos no gerador de **efeitos sonoros** do ElevenLabs e mande junto, com estes nomes (texto em
inglês, que o gerador entende melhor):

| Arquivo | Texto para o gerador de efeitos |
|---|---|
| `gato_miado_bravo.mp3` | angry cat meowing loudly, demanding food |
| `elefante_barrito.mp3` | huge elephant trumpeting loudly, powerful and close |
| `elefante_correndo.mp3` | elephant stampeding, heavy footsteps shaking the ground |
| `cobra_sibilo.mp3` | snake hissing, cartoon comedy |
| `onca_rugido.mp3` | jaguar growling and roaring, aggressive |
| `papagaio_asas.mp3` | parrot squawking loudly and flapping wings |
| `fogo_explosao.mp3` | sudden burst of fire whooshing and roaring flames, cartoon |
| `voo_impacto.mp3` | fast cinematic whoosh flying through the air with wind, then a deep impact boom |
| `funcionarios_panico.mp3` | office workers screaming and running in panic, papers flying, chairs falling |
| `batalha_comica.mp3` | chaotic comedy battle in a town square, crowd shouting, animals roaring, pots banging |

Sem esses arquivos, eu faço os efeitos na mixagem, como nos episódios anteriores.
