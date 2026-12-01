# Narração para IA de voz (ElevenLabs, voz "Will", ou similar)

Texto do Short "E se você usasse as respirações de Demon Slayer na vida real?", pronto para colar.
**Use exatamente estas palavras** (é o roteiro enviado). O vídeo está preso palavra por palavra a este texto:
o `alinhar.py` acha cada palavra na gravação nova, corta as frases e remonta a narração com as mesmas pausas
do vídeo (inclusive os 3 s só de música na cena das chamas). Pode mudar ritmo, emoção e entonação, mas não troque
nem tire palavras.

```
E se você tentasse usar a Respiração da Concentração Total de Demon Slayer para cortar uma pedra ao meio com uma katana?

Primeiro, você tentaria respirar cada vez mais rápido para aumentar sua força.

Mas, em poucos segundos, começaria a sentir tontura! Isso acontece porque respirar rápido demais elimina CO₂ em excesso do sangue, prejudicando o funcionamento normal do organismo.

Então você descobre que os caçadores não respiram desesperadamente. Eles controlam a respiração para manter a concentração e coordenar os movimentos.

Você tenta novamente, mas a espada apenas bate na pedra!

É aí que você descobre algo sobre os antigos samurais: eles valorizavam a concentração chamada Zanshin, que significa manter a atenção constante, e o Kime, relacionado à concentração da técnica no momento decisivo.

Agora você consegue controlar melhor seus movimentos.

Mas ainda falta alguma coisa...

Você pesquisa sobre o corpo humano e descobre que os músculos trabalham em conjunto, e que a coordenação entre eles é essencial para produzir movimentos eficientes.

Além disso, descobre que a força de um golpe depende também da velocidade, da massa e da maneira como a energia é transferida.

Você começa a imaginar que está desbloqueando uma verdadeira Respiração da Concentração Total!

Finalmente, chega diante da pedra.

Sua respiração fica calma, sua mente está concentrada e a katana começa a brilhar com um efeito parecido com a Respiração das Chamas.

Você desfere o golpe...

A pedra treme...

Uma enorme rachadura aparece...

E então...

CRAAAAACK!

A pedra se parte ao meio!

Agora me conta: qual Respiração de Demon Slayer você tentaria desbloquear na vida real?
```

Dicas de pronúncia (se a IA errar): "CO₂" = "cê-ó dois"; "Zanshin" = "zân-chin"; "Kime" = "kí-mê".

Depois de gravar, salve o MP3 em `audio/narracao-elevenlabs.mp3` e rode:
```
python3 alinhar.py audio/narracao-elevenlabs.mp3   # tempos de cada palavra -> roteiro.js e audio/narracao.wav
python3 audio.py && node build.js                  # trilha e efeitos nos tempos novos
node render.js 3 && ./exportar.sh                  # quadros 2K 60 fps e MP4
```
