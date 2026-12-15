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
