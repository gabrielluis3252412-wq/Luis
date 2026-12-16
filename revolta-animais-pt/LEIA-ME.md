# Como Sobreviver a uma Cidade Onde os Animais Decidem se Vingar dos Humanos?

Episódio em português do Brasil, comédia e sobrevivência: o Itham esquece a comida do gato Maranhão, que foge de casa
e jura vingança contra os humanos. Com a Júlia (a cobra do Seu Zé, que morde a bunda do dono no banheiro da loja), um
elefante, uma onça e um papagaio, ele invade a prefeitura e prende o prefeito. O Itham, o Seu Zé e o Gustavo reúnem os
moradores para a batalha final, que termina num acordo. Itham, Gustavo e Seu Zé são os do `supermercado-100dias-pt`.

## Estado

**Etapa 1 de 2 pronta: falas separadas para o ElevenLabs.** Esperando os MP3 das vozes.

- `roteiro_original.txt` é a **versão corrigida** que o usuário mandou depois da primeira (a primeira, com cabra e
  outro final, ficou só no histórico do git).
- `roteiro_pt-BR.md`: 86 falas, iguais à versão corrigida e na mesma ordem (conferido por script), com uma palavra
  trocada a pedido do usuário: "uma cadela" virou "uma cobra" (a Júlia é a cobra).
- `vozes_elevenlabs.md` e `textos_elevenlabs/`: um texto por voz (o narrador em 2 partes, porque passa de 2.500
  caracteres). 958 palavras: a voz deve dar uns 6,5 a 7 min e, com as cenas sem fala, o episódio deve ficar perto de
  8 a 9 min.

| Arquivo | Personagem | Falas | Voz sugerida |
|---|---|---|---|
| `1_narrador_parte1.mp3` e `_parte2` | Narrador | 24 | Will - Slow, Confident and Distant |
| `2_itham.mp3` | Itham | 19 | a mesma do supermercado (Will, igual ao narrador) |
| `3_maranhao.mp3` | Maranhão, o gato | 16 | vilão de comédia, teatral (nova) |
| `4_gustavo.mp3` | Gustavo | 9 | Kaique, estabilidade 31% |
| `5_seu_ze.mp3` | Seu Zé | 7 | Sergio |
| `6_julia.mp3` | Júlia, a cobra do Seu Zé | 5 | feminina jovem e animada (nova) |
| `7_papagaio.mp3` | Papagaio | 3 | aguda e esganiçada (nova) |
| `8_prefeito.mp3` | Prefeito | 2 | madura, de político (nova) |
| `9_elefante.mp3` | Elefante | 1 | bem grave e lenta, com barrito na mixagem |

Efeitos opcionais do ElevenLabs (lista no `vozes_elevenlabs.md`): `gato_miado_bravo`, `elefante_barrito`,
`elefante_correndo`, `cobra_sibilo`, `onca_rugido`, `papagaio_asas`, `fogo_explosao`, `voo_impacto`,
`funcionarios_panico`, `batalha_comica`.

## Próxima etapa (quando as vozes chegarem)

Seguir o fluxo do `seca-365dias-pt` (LEIA-ME de lá, passos 1 a 10): `tools/conferir_vozes.py` e `montar.py` para a
voz, cenários 3D toon, `prep.py`, `engine/`, `audio.py`, render, MP4, legendas, Short e capas. Pontos deste episódio:

- **Estilo:** o do supermercado (cenários 3D toon com contorno do Freestyle e os mesmos bonecos do Itham, do Gustavo e do
  Seu Zé). Os animais são novos e precisam de design próprio, igual em todas as cenas: Maranhão (gato), Júlia (cobra),
  elefante (enorme perto de todos), onça-pintada e papagaio. **Não existe cadela nem cabra na história.**
- **Cenários:** casa do Itham (cozinha com o pote e, no fim, a cama nova e os petiscos), casa do Seu Zé (sala com a
  chave no sofá e o cômodo onde a Júlia fica presa), a loja e o banheiro dos fundos, um beco, a prefeitura (entrada e
  gabinete com a câmera), a praça com o telão e a escadaria da prefeitura.
- **Abertura épica só na cena 1** (composição inspirada em Thragg contra Battle Beast, sem copiar nada da obra):
  Maranhão em cima do elefante, a onça e o Itham saltando um contra o outro, closes, congela antes do impacto e a
  câmera se afasta para o narrador. Depois, rebobinar e "ALGUMAS HORAS ANTES".
- **Revolta do Maranhão (cena 2):** close, olhos vermelhos brilhando, patas fechadas, corpo tenso e fogo crescendo
  atrás, do "MIAAAU!" até "OS HUMANOS VÃO PAGAR POR ISSO!". O vermelho some logo depois e não volta.
- **Cobra no banheiro (cena 4):** entrada normal do Seu Zé, a Júlia saindo do vaso e mordendo a bunda dele, câmera
  rápida, e ela fugindo pelo ralo sem os dois perceberem.
- **Som:** a voz da Júlia abafada atrás da porta do cômodo e filtro de TV no telão (`treat()` no `audio.py`); o
  papagaio com o tom um pouco mais alto por PSOLA, sem deixar robótico; barrito junto da fala do elefante.
- **Montagem da voz:** o `montar.py` precisa aceitar "Ethan" como "Itham" (como no supermercado), achar o "MIAAAU!" e
  recuar antes da primeira palavra nas falas que começam com "Hahaha!", para não cortar a risada.

## Decisões do roteiro

- **Nenhuma fala nova e nenhuma cortada.** A única troca é "uma cadela" por "uma cobra" no narrador da cena 3, porque
  o usuário confirmou que a Júlia é a cobra do Seu Zé.
- **Cobra, não cabra:** o pedido de produção diz "Não transforme a cabra em cobra", mas foi escrito para a primeira
  versão; a versão corrigida e o usuário dizem cobra.
- **Final:** o da versão corrigida ("CALMA, PAPAGAIO! ISSO FICA PARA AMANHÃ!" e o narrador fechando). A orientação do
  pedido continua: surpresa no rosto do Maranhão e depois uma reação cansada e engraçada.
- **Maiúsculas e risadas** ficaram como no texto. O cabeçalho do `vozes_elevenlabs.md` explica o que fazer se a voz
  soletrar, rir de forma robótica ou gritar demais a última fala do Maranhão.

## Arquivos

| Arquivo | O que é |
|---|---|
| `roteiro_original.txt` | A história do usuário (versão corrigida), sem mudanças. |
| `pedido_animacao.txt` | O pedido de produção do usuário, sem mudanças (escrito para a primeira versão da história). |
| `roteiro_pt-BR.md` | O roteiro adaptado: as falas com nota de emoção e as descrições de tela. **É a base de tudo.** |
| `tools/vozes.py` | Lê o roteiro e gera o `vozes_elevenlabs.md` e a pasta `textos_elevenlabs/` (um `.txt` por voz). |
| `tools/vozes_cabecalho.md` | As instruções do topo do `vozes_elevenlabs.md` (vozes sugeridas, cuidados, efeitos). |
| `vozes_elevenlabs.md` | O que foi entregue ao usuário: um bloco de texto por voz, na ordem do episódio. |

Depois de mudar uma fala no roteiro: `python3 tools/vozes.py`.
