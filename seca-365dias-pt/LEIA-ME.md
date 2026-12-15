# 365 Dias Sem Chuva — Sobrevivendo no Nordeste

Episódio em português do Brasil: Gabriel, a mãe Dona Lúcia e o vizinho Seu Zé atravessam um ano inteiro de seca, de
Santa Esperança até o povoado de Lagoa Nova (Antônio), no interior da Paraíba. Sobrevivência, drama e humor
nordestino.

## Estado

**Etapa 1, feita:** roteiro e falas para o ElevenLabs.

**Etapa 2, vozes (em andamento).** Os arquivos ficam em `audio/vozes/`:

| Arquivo | Voz no ElevenLabs | Situação |
|---|---|---|
| `1_narrador.mp3` | Will - Slow, Confident and Distant (eleven v4) | recebido, 21 de 21 falas |
| `2_gabriel.mp3` | Will - Deep, Smooth and Affectionate (eleven v4) | recebido, 58 de 58 falas |
| `3_dona_lucia.mp3` | | falta |
| `4_seu_ze_parte1.mp3` e `4_seu_ze_parte2.mp3` | voz "1" (eleven v4) | recebidos, 20 + 30 = 50 de 50 falas |
| `5_antonio.mp3` | | falta |
| `6_reporter.mp3` | | falta |
| `7_morador.mp3` | | falta |
| `8_comerciante.mp3` | | falta |

Conferido com o Whisper alinhado ao roteiro: nenhuma fala faltando e pelo menos 150 ms de silêncio entre as falas
(dá para cortar uma por uma). O narrador e o Gabriel são duas versões da voz Will com timbres muito parecidos
(distância de MFCC 20; as duas partes do Seu Zé dão 12). O usuário foi avisado. O Seu Zé novo tem tom alto (cerca de
275 Hz), como o do supermercado, mas é outra voz (distância 78).

A animação só começa quando todas as vozes chegarem.

## Arquivos

| Arquivo | O que é |
|---|---|
| `pedido_animacao.txt` | O pedido de produção do usuário, sem mudanças (estilo, personagens, cenários, câmera, final). |
| `roteiro_original.txt` | A história do usuário, sem mudanças. |
| `roteiro_pt-BR.md` | O roteiro adaptado. **É a base de tudo.** No começo, a lista do que mudou em relação ao original. |
| `tools/vozes.py` | Lê o roteiro e gera o `vozes_elevenlabs.md` e a pasta `textos_elevenlabs/` (um `.txt` por voz). |
| `tools/vozes_cabecalho.md` | O texto de instruções do topo do `vozes_elevenlabs.md` (vozes sugeridas, cuidados, efeitos opcionais). |
| `vozes_elevenlabs.md` | O que foi entregue ao usuário: um bloco de texto por voz, na ordem do episódio. |

Depois de mudar uma fala no roteiro: `python3 tools/vozes.py`.

## Decisões do roteiro

- **As 135 falas do texto original estão todas no roteiro**, na mesma ordem e com as mesmas palavras. Só mudaram
  "O sede do cabrunco" (agora "Ô sede", para a voz ler como exclamação) e o "365" da narração final, escrito por
  extenso. O pedido diz para não resumir conversas nem transformá-las em narração.
- **Narrador:** no original ele só fala no final. Entrou uma frase curta na abertura de cada dia (a passagem do tempo
  pela voz, como o pedido exige) e duas frases que contam o que não dá para ver. Tudo vem das descrições do próprio
  texto; nenhum acontecimento novo.
- **Falas novas (4 cenas)**, só onde o texto diz que alguém fala sem trazer a fala: o Gabriel contando ao Seu Zé que
  perdeu o emprego (Dia 30), o morador da fila (Dia 45), o comerciante que fala de Lagoa Nova (Dia 90) e o rádio
  (Dia 330). Estão marcadas com "fala nova" na nota.
- **Vozes:** 8 arquivos (`1_narrador` … `8_comerciante`). O repórter da TV e o locutor do rádio são a mesma voz.
  As risadas e alguns efeitos (trovão, chuva, caminhão-pipa) são pedidos à parte, ao gerador de efeitos do ElevenLabs.
- **Abertura:** prévia de uns 15 s com falas que já estão no roteiro (a fila, o poço, o Antônio sério), sem mostrar a
  chuva do final. O público saía na abertura muda do Ep. 2, e o usuário cortou a abertura narrada do supermercado.
- **Estilo visual (para a próxima etapa):** o mesmo do `supermercado-100dias-pt` (cenários 3D toon com contorno do
  Freestyle, bonecos de membros brancos com contorno), sem o Gustavo e o Itham. O Seu Zé desta história é outro
  personagem: precisa de aparência e voz diferentes das do Seu Zé do supermercado. A seca piora a cada mês: vegetação,
  açude, ruas, casas e luz mudam de um marco para o outro.
- **Duração estimada da voz:** cerca de 10,7 min (1.522 palavras). Com as pausas, o episódio deve ficar perto de 13 min.
