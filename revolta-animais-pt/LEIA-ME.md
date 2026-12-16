# Como Sobreviver a uma Cidade Onde os Animais Decidem se Vingar dos Humanos?

Episódio em português do Brasil, comédia e sobrevivência: o gato Maranhão fica com a tigela vazia de novo e decide se
vingar do dono, o Itham, e de todos os humanos. Com a Júlia (a cabra do Seu Zé), um elefante, uma onça-pintada e um
papagaio, ele invade a prefeitura e prende o prefeito; o Itham, o Seu Zé e o Gustavo reúnem os moradores para a
batalha final. Itham, Gustavo e Seu Zé são os do `supermercado-100dias-pt`.

## Estado

**Etapa 1 de 2 pronta: falas separadas para o ElevenLabs.** Esperando os MP3 das vozes.

- `roteiro_pt-BR.md`: 115 falas, todas iguais ao original e na mesma ordem (conferido por script).
- `vozes_elevenlabs.md` e `textos_elevenlabs/`: um texto por voz (o narrador em 2 partes, porque passa de 2.500
  caracteres). 1.208 palavras: a voz deve dar uns 8,5 min e, com as cenas sem fala, o episódio deve ficar perto de
  10 min.

| Arquivo | Personagem | Falas | Voz sugerida |
|---|---|---|---|
| `1_narrador_parte1.mp3` e `_parte2` | Narrador | 23 | Will - Slow, Confident and Distant |
| `2_itham.mp3` | Itham | 27 | a mesma do supermercado (Will, igual ao narrador) |
| `3_maranhao.mp3` | Maranhão, o gato | 27 | vilão de comédia, teatral (nova) |
| `4_gustavo.mp3` | Gustavo | 9 | Kaique, estabilidade 31% |
| `5_seu_ze.mp3` | Seu Zé | 11 | Sergio |
| `6_julia.mp3` | Júlia, a cabra | 6 | feminina jovem e animada (nova) |
| `7_papagaio.mp3` | Papagaio | 6 | aguda e esganiçada (nova) |
| `8_prefeito.mp3` | Prefeito | 5 | madura e pomposa (nova) |
| `9_elefante.mp3` | Elefante | 1 | grave, misturada com um barrito |

Efeitos opcionais do ElevenLabs (lista no `vozes_elevenlabs.md`): `elefante_barrito`, `cabra_berro`, `onca_rugido`,
`papagaio_asas`, `gato_bravo`, `fogo_explosao`, `voo_impacto`, `funcionarios_panico`, `batalha_comica`, `gato_ronco`.

## Próxima etapa (quando as vozes chegarem)

Seguir o fluxo do `seca-365dias-pt` (LEIA-ME de lá, passos 1 a 10): `tools/conferir_vozes.py` e `montar.py` para a
voz, cenários 3D toon, `prep.py`, `engine/`, `audio.py`, render, MP4, legendas, Short e capas. Pontos deste episódio:

- **Estilo:** o do supermercado (cenários 3D toon com contorno do Freestyle e os mesmos bonecos do Itham, do Gustavo e do
  Seu Zé). Os animais são novos e precisam de design próprio, igual em todas as cenas: Maranhão (gato), Júlia (cabra,
  nunca cobra), elefante (enorme perto de todos), onça-pintada e papagaio.
- **Cenários:** casa do Itham (cozinha com a tigela), quintal e sala do Seu Zé (a chave no sofá), a loja e o banheiro
  dos fundos, um beco, a prefeitura (entrada, corredor e gabinete), a praça com o telão e a escadaria da prefeitura.
- **Abertura épica só na cena 1** (composição inspirada em Thragg contra Battle Beast, sem copiar nada da obra):
  Maranhão em cima do elefante, a onça e o Itham saltando um contra o outro, closes, congela antes do impacto e a
  câmera se afasta para o narrador. Depois, rebobinar e "ALGUMAS HORAS ANTES".
- **Revolta do Maranhão (cena 2):** close, olhos vermelhos brilhando, patas fechadas, corpo tenso e fogo crescendo
  atrás. O vermelho some logo depois e não volta.
- **Som:** voz abafada do Seu Zé no banheiro e filtro de TV na transmissão do telão (`treat()` no `audio.py`); o
  papagaio com o tom um pouco mais alto por PSOLA, sem deixar robótico.
- **Montagem da voz:** o `montar.py` precisa aceitar "Ethan" como "Itham" (como no supermercado) e achar as falas de
  onomatopeia ("PAAAAAAH!", "MÉÉÉÉ!", "HMMMM...") e as que começam com "Hahaha!", recuando antes da primeira palavra
  reconhecida para não cortar a risada.

## Decisões do roteiro

- **Nenhuma fala nova e nenhuma cortada.** O texto original já tem narrador em todas as cenas. A única linha que não é
  fala ("Gustavo chega com seu jeito extravagante...") virou descrição de cena.
- **A Júlia é a cabra do Seu Zé:** ela mora no vizinho, o dono a deixa presa, ela vai atrás do Seu Zé no trabalho e,
  logo depois, a cabra do Seu Zé morde ele. Por isso o "Cabra: MÉÉÉÉ!" está na voz da Júlia. O pedido lista "Júlia" e
  "Cabra" em linhas separadas, mas a história não traz outro animal para a Júlia, e o pedido proíbe inventar animais.
- **Maiúsculas, risadas e onomatopeias** ficaram como no original. O cabeçalho do `vozes_elevenlabs.md` explica o que
  fazer se a voz soletrar, rir de forma robótica ou gritar a última fala (que deve ser cansada).

## Arquivos

| Arquivo | O que é |
|---|---|
| `roteiro_original.txt` | A história do usuário, sem mudanças. |
| `pedido_animacao.txt` | O pedido de produção do usuário, sem mudanças. |
| `roteiro_pt-BR.md` | O roteiro adaptado: as falas com nota de emoção e as descrições de tela. **É a base de tudo.** |
| `tools/vozes.py` | Lê o roteiro e gera o `vozes_elevenlabs.md` e a pasta `textos_elevenlabs/` (um `.txt` por voz). |
| `tools/vozes_cabecalho.md` | As instruções do topo do `vozes_elevenlabs.md` (vozes sugeridas, cuidados, efeitos). |
| `vozes_elevenlabs.md` | O que foi entregue ao usuário: um bloco de texto por voz, na ordem do episódio. |

Depois de mudar uma fala no roteiro: `python3 tools/vozes.py`.
