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
