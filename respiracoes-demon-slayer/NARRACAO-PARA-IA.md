# Narração para IA de voz (ElevenLabs, voz "Will", ou similar)

**Em uso:** `audio/narracao-elevenlabs.mp3` (ElevenLabs, voz "Will – Deep, Smooth and Affectionate", eleven v4).
O texto abaixo é o que essa gravação fala (uma frase do vídeo por linha).

Texto do Short "E se você usasse as respirações de Demon Slayer na vida real?".
**Use exatamente estas palavras** (é o roteiro enviado). O vídeo está preso palavra por palavra a este texto:
o `alinhar.py` acha cada palavra na gravação nova, corta as frases e remonta a narração com as mesmas pausas
do vídeo (inclusive os 3 s só de música na cena das chamas). Pode mudar ritmo, emoção e entonação, mas não troque
nem tire palavras.

```
E se você usasse as respirações de Demon Slayer na vida real? Imagine tentar a Respiração da Concentração Total para cortar uma pedra ao meio com uma katana.
Primeiro, você respira cada vez mais rápido, achando que isso vai te deixar mais forte.
Mas, em poucos segundos, vem a tontura!
Respirar rápido demais elimina gás carbônico demais do sangue, e o corpo sente na hora.
Então você percebe: os caçadores não respiram desesperados.
Eles controlam a respiração para manter o foco e coordenar cada movimento.
Você tenta de novo, e a espada só bate na pedra!
É aí que você conhece dois conceitos dos antigos samurais:
Zanshin: manter a atenção constante.
E Kime: concentrar toda a técnica no momento decisivo.
Seus movimentos melhoram,
mas ainda falta alguma coisa...
Você estuda o corpo humano e descobre que os músculos
precisam trabalhar juntos
e que a força de um golpe depende da velocidade, da massa e de como a energia é transferida.
Você sente que está desbloqueando uma verdadeira Respiração da Concentração Total!
Finalmente, você para diante da pedra.
Respiração calma, mente focada.
A katana começa a brilhar, como na Respiração das Chamas.
Você desfere o golpe...
A pedra treme...
Uma rachadura enorme aparece...
E então...
CRAAAAACK!
A pedra se parte ao meio!
Agora me conta nos comentários: qual Respiração de Demon Slayer você tentaria desbloquear na vida real?
```

Dicas de pronúncia (se a IA errar): "CO₂" = "cê-ó dois"; "Zanshin" = "zân-chin"; "Kime" = "kí-mê".

Depois de gravar, salve o MP3 em `audio/narracao-elevenlabs.mp3` e rode:
```
python3 alinhar.py audio/narracao-elevenlabs.mp3   # tempos de cada palavra -> roteiro.js e audio/narracao.wav
python3 audio.py && node build.js                  # trilha e efeitos nos tempos novos
node render.js 3 && ./exportar.sh                  # quadros 2K 60 fps e MP4
```
