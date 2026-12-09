# Episódio 3, "Eles Estão nos Observando": plano de produção

Roteiro completo em `roteiro_original.txt`. A animação começa quando chegar a narração do ElevenLabs. O motor, as
ferramentas e o fluxo são os do `zombie-ep2-pt/`, que é a base copiada para esta pasta.

## Formato e continuidade

- **Vídeo:** 16:9, 2560x1440, 60 fps, como os episódios 1 e 2. O pedido falava em 1920x1080, mas no YouTube um envio
  em 1440p fica mais nítido mesmo para quem assiste em 1080p. Os cenários são renderizados no Blender (Cycles).
- **Idioma:** narração e diálogos em português do Brasil. Legendas em `.srt` (pt-BR e inglês) entram pelo YouTube
  Studio, sem legenda gravada na imagem.
- **Abertura:** cerca de 11 s sem fala, com cortes rápidos do próprio episódio (flash-forward), como no Ep. 2.
- **Final:** a última fala é "Ethan ainda não sabia, mas aquela criatura já havia começado a segui-los." Depois entra a
  cartela **FIM DO EPISÓDIO 3**, em português como o resto do episódio. Não começa o Ep. 4.
- **Personagens que já existem, com o mesmo desenho** (`engine/rig.js`):
  - Ethan: camisa azul, mochila e máscara pendurada no pescoço.
  - Daniel: jaqueta verde-oliva, barba por fazer e mochila marrom.
  - Margaret: cabelo grisalho, óculos e vestido lilás.
  - Emily, Noah e Lily só são mencionados, mas podem aparecer numa foto.
  - Os infectados `zombie`, `zombie2` e `zombie3`.
  - Os homens de uniforme continuam sem máscara (eles não aparecem no roteiro do Ep. 3).
- **A criatura:** `engine/creature.js` copiado sem mudar nada (folha em `docs/criatura_gwt_referencia.png`). No final
  aparecem três: a mesma criatura na frente e duas silhuetas semelhantes atrás, contra o céu.
- **Personagens novos:**
  - Marcos: uns 45 anos, barba cheia, gorro escuro, colete acolchoado e lanterna. Desconfiado e protetor.
  - Clara: uns 35 anos, rabo de cavalo, jaqueta mostarda e lenço no pescoço. Séria e direta.
  - De dois a quatro sobreviventes no abrigo: um idoso, uma mulher com um menino e um rapaz de vigia na janela.

## Sequência de cenas

| # | Cena | Cenário 3D (novo ou reaproveitado) | Planos principais |
|---|---|---|---|
| 0 | Abertura sem fala | trechos do próprio episódio | criatura virando a cabeça, infectados olhando todos para o mesmo lado, tela "PROJETO GWT", gravador, as três criaturas no telhado, olho do Ethan |
| 1 | A criatura ainda está lá | distrito do Ep. 2 à noite, com o caminhão (`set_district.py`, versão noite com sirenes) | atrás do caminhão; o Daniel sussurra; close da criatura parada, observando; fuga pela rua lateral |
| 2 | Os sobreviventes | prédio-abrigo: rua lateral e porta, depois o interior com velas, janelas tapadas e colchões (`set_shelter.py`) | Marcos abre a porta com a lanterna; Clara séria; o mapa passando de mão em mão (close no mapa e na marca do hospital); **olhar trocado entre o Daniel e o Marcos**, em close dos dois |
| 3 | Eles estão aprendendo | rua estreita à noite, com a criatura no alto de um prédio (`set_narrow.py`) | infectados parados olhando para o mesmo lado; um deles anda até ela; a criatura recua devagar e os outros a seguem; ela vira a cabeça e olha direto para o Ethan (close); some atrás do telhado; os três correm |
| 4 | O projeto GWT | hospital antigo: fachada, entrada de serviço, corredor e sala de segurança (`set_hospital.py`) | a fachada estabelecendo o lugar; a passagem lateral pelo mapa; o Ethan liga o computador (cabos, bateria); a tela com a pasta "PROJETO GWT — REGISTROS DE OBSERVAÇÃO"; fotos de infectados e de criaturas; a foto da mesma criatura; a energia cai e a tela apaga |
| 5 | A mensagem de Margaret | sala de segurança no escuro (lanterna) | gaveta, gravador e cartão; a voz da mãe; a Margaret gravando a mensagem num quarto escuro, em imagem de lembrança como a do Daniel no Ep. 2 (sépia e grão); o Ethan se aproxima do aparelho; interferência (falha na imagem e no som); a reação do Ethan em close |
| 6 | Não estamos sozinhos | corredor com alarme; saída do hospital com o prédio em frente | luz de alarme **âmbar** girando (o padrão aprovado pede pouco vermelho) e o anúncio automático pelos alto-falantes; o Ethan guarda o gravador; corrida pelo corredor; na saída, as três criaturas no telhado em frente; o Marcos pergunta se estão cercados; as criaturas somem atrás da estrutura |
| 7 | Encerramento | cidade à noite, rosto do Ethan, telhado | as frases finais do narrador sobre o laboratório e as criaturas; o Ethan decidido (close); a criatura seguindo os três de longe; a cartela FIM DO EPISÓDIO 3 |

Planos em blocos de até 4 s, como nos episódios anteriores. Um bloco não é obrigatoriamente um corte: falas e ações
longas continuam no mesmo plano até terminar.

## Duração

O roteiro tem cerca de 700 palavras faladas. No ritmo do Ep. 2 (2,35 palavras por segundo), isso dá **uns 5 minutos só
de voz**. Com a abertura de 11 s e as pausas de suspense, o episódio deve ficar entre **5:45 e 6:15**, sem acelerar a
narração. As pausas ficam onde o suspense pede:
- a criatura observando;
- o olhar entre o Daniel e o Marcos;
- os infectados seguindo a criatura;
- a tela que apaga;
- a voz da mãe;
- as três criaturas;
- o final.

## Som

- Sirenes ao longe na cena 1.
- Silêncio tenso no abrigo, com estalos de vela.
- Os infectados gemendo baixo na cena 3.
- No hospital: zumbido de lâmpadas, bipes, o ventilador do computador e o estalo da queda de energia.
- O chiado do gravador e a interferência na voz da Margaret.
- O alarme e o anúncio automático com eco de corredor.
- Garras no telhado.
- Trilha original abaixo da voz e volume final em −14 LUFS.

## Vozes

- A narração e o Ethan ficam como vierem do ElevenLabs.
- As vozes masculinas feitas com a mesma voz mudam por PSOLA, com mudanças pequenas (ver `audio.py` do Ep. 2). O Daniel
  recebe o mesmo ajuste do Ep. 2, para continuar com a mesma voz.
- Para Clara e Margaret, o ideal são vozes femininas geradas no ElevenLabs.
- A voz automática ganha o efeito de alto-falante de corredor.
