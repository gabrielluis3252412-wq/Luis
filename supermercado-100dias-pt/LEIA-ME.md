# Você Sobreviveria 100 Dias em um Supermercado com Seu Amigo Apaixonado por Você?

Episódio avulso em **português do Brasil**: comédia com apocalipse zumbi. Personagens: Itham, Gustavo, Seu Zé e o
cachorro Bob.

**Estado:** o roteiro adaptado e os textos das vozes estão prontos. Falta o usuário mandar as vozes do ElevenLabs.
**A animação ainda não começou:** o usuário pediu para fazer primeiro as vozes.

## Arquivos

| Arquivo | O que é |
|---|---|
| `roteiro_original.txt` | o texto do usuário, sem mudanças |
| `roteiro_pt-BR.md` | o roteiro adaptado, **base de tudo**: falas, o que se vê, sons, edição e a lista do que mudou em relação ao original |
| `vozes_elevenlabs.md` | gerado por `python3 tools/vozes.py`: um bloco de texto limpo por voz, na ordem do episódio |
| `tools/vozes.py` | lê o roteiro (`ler_roteiro()` devolve cena, personagem, nota e fala), gera o `vozes_elevenlabs.md` e estima a duração |
| `docs/referencias/estilo_*.jpg` | referências visuais mandadas pelo usuário: prints de um canal de Shorts com bonecos de cabeça redonda em cenários 3D coloridos |

## Vozes (`audio/vozes/`)

- Arquivos esperados: `1_narrador`, `2_itham_parte1`, `2_itham_parte2`, `3_gustavo_parte1`, `3_gustavo_parte2`,
  `4_seu_ze`, `5_radio` e `6_agente` (`.mp3`).
- Uma fala refeita chega como `NOME_extraN.mp3` e substitui a versão anterior.
- Efeitos opcionais do ElevenLabs: `bob_*.mp3` e `zumbis_*.mp3`.
- **Conferir cada MP3 que chegar:** `/opt/zv/bin/python tools/conferir_vozes.py audio/vozes/ARQUIVO.mp3`. O script
  descobre de quem é a voz, lista as falas que faltam e o texto a mais. A transcrição fica em cache no `.json` ao lado
  do MP3.
- **Já recebidos** (voz Will, "Slow, Confident and Distant", Eleven v4):
  - `1_narrador.mp3`: 12 de 12 falas, 115 s de fala, 2,4 palavras/s.
  - `2_itham_parte1.mp3`: 57 falas (as 56 da parte 1 e mais uma), 147 s de fala, 3,0 palavras/s.
  - `3_gustavo_parte1.mp3` (44 de 44 falas) e `3_gustavo_parte2.mp3` (16 de 16): voz Kaique, estabilidade 31%. A
    primeira versão, com estabilidade 50%, saiu calma demais e foi trocada.
  - "I-Itham?!" saiu "E-Ethan?!" (18,3 s da parte 2). O `montar.py` precisa aceitar "Ethan", "Itan" e "Ítan" como
    "Itham", senão essa fala de uma palavra só não é encontrada.
  - `4_seu_ze.mp3` (24 de 24, voz Sergio), `5_radio.mp3` (2 de 2, voz Leonardo Hamaral) e `6_agente.mp3` (2 de 2,
    voz Leo Antonio). As falas do Seu Zé no corredor são as originais ("TIRA, TIRA! EU VOU CAGAAAAAR!"), a pedido do
    usuário.
  - Falta só `2_itham_parte2.mp3`.
  - O narrador e o Itham usam a mesma voz, como no Ep. 3 (escolha do usuário).
  - A voz fala "Itham" como "Ethan", e o Whisper transcreve "Ethan": é a pronúncia certa.
  - "Que diabos tá acontecendo" saiu como "Que diabo está acontecendo".
  - Na fala "Hahaha... Finalmente!", a risada (165,1 a 166,0 s) vem 0,5 s antes da primeira palavra reconhecida. O
    `montar.py` precisa recuar além dos 0,35 s de sempre nas falas que começam com risada, senão corta a risada.
- **Duração:** 167 falas e 1.654 palavras. A voz deve dar de 10,5 a 11,5 min. Com as cenas sem fala (montagens,
  perseguição, cartelas dos dias), o episódio deve ficar entre 13 e 14 min. Se passar disso, encurte as cenas sem
  fala, sem regravar.
- **Montagem:** um `montar.py` baseado no do `zombie-ep3-pt`, com as falas lidas por `ler_roteiro()` e aceitando os
  arquivos `_parteN` e `_extraN`.
  - As duas falas da abertura (Gustavo: "Ain, Itham!..." e Itham: "Sai! Eu gosto é de mulher!...") tocam de novo no
    Dia 20, sem gravação nova.
  - O Seu Zé gritando no corredor (Dia 75) e falando atrás da porta (Dias 35 e 75) leva um filtro de som abafado.

## O que o usuário pediu para a animação

- **Preservar a história:**
  - Mesma ordem dos acontecimentos, mesmos personagens e mesmo motivo da ida ao mercado (a ração do Bob).
  - Itham preso na cadeira no Dia 75, fuga com a ajuda do Bob no Dia 85 e resgate no Dia 100.
  - Pode melhorar diálogos e acrescentar reações e pequenas situações cômicas, sem contradizer nada.
- **Tom:** o apocalipse tem que parecer perigoso de verdade para o humor funcionar. A comédia usa:
  - reações exageradas;
  - zoom rápido nas reações e close nos olhos no susto;
  - pausa antes da piada, corte seco depois e silêncio constrangedor;
  - o Itham olhando para a câmera;
  - efeitos cômicos só quando reforçam uma piada.
- **Os dias** aparecem só como título na tela, com transição criativa (a etiquetadora de preço do roteiro). Nunca
  narrar a passagem do tempo. A narração entra só quando a imagem não explica.
- **Ritmo:**
  - Meta de 11 a 13 minutos, com gancho no começo e sem repetir a mesma piada.
  - O Gustavo fica cada vez mais exagerado.
  - O suspense cresce até o Dia 75, e a fuga do Dia 85 é movimentada.
- **Personagens:**
  - **Itham:** sarcástico, impaciente e esperto.
  - **Gustavo:** afeminado e dramático, com apelidos carinhosos ("meu xuxuzinho", "meu príncipe") e gestos delicados e
    exagerados.
    - O humor vem da insistência e do exagero dele, **nunca de humilhação** por ser afeminado.
    - Fica claro que o Itham não corresponde e que o Gustavo passa dos limites.
  - **Seu Zé:** experiente, tenta manter a ordem e é sarcástico.
  - **Bob:** aparece em vários momentos, late no perigo e é resgatado junto com o Itham.
- **Visual** (referências em `docs/referencias/`):
  - Bonecos palito de cabeça redonda, com expressões bem visíveis.
  - Cenários 3D estilizados e coloridos, com cara de desenho ou de jogo, luz artística e sombras suaves.
  - Nada de fotorrealismo nem de cenário escuro sem detalhe.
  - O supermercado precisa ter muita personalidade: prateleiras, produtos, caixas e corredores.
  - Outros cenários: depósito, estacionamento, ruas no apocalipse, áreas externas e o resgate.
  - Os mesmos modelos de personagem e a mesma identidade visual do começo ao fim.
