#!/bin/bash
# Junta os 31 trechos (sem recodificar) e coloca o audio final (AAC 48 kHz).
#   clones-das-sombras-2k.mp4  -> 2560x1440, 60 fps (video principal)
#   partes/                    -> o mesmo video em pedacos de ~90 MB (limite de 100 MB por arquivo do GitHub);
#                                 ./juntar.sh refaz o arquivo inteiro a partir deles, sem perder qualidade
cd "$(dirname "$0")"; set -e
(cd chunks && ls [0-9][0-9][0-9].mp4) | sed "s/^/file '/; s/$/'/" > chunks/lista.txt   # caminhos relativos a pasta da lista
n=$(wc -l < chunks/lista.txt); [ "$n" = 31 ] || { echo "faltam trechos: $n de 31"; exit 1; }
ffmpeg -v error -y -f concat -safe 0 -i chunks/lista.txt -i audio/mix_final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 \
  -shortest -movflags +faststart clones-das-sombras-2k.mp4
ffprobe -v error -show_entries format=duration,size,bit_rate -of default=nw=1 clones-das-sombras-2k.mp4
# pedacos cortados nos quadros-chave (a cada 2 s); a taxa varia ao longo do filme, entao o alvo diminui
# ate todos os pedacos ficarem abaixo de 95 MB
BR=$(ffprobe -v error -show_entries format=bit_rate -of csv=p=0 clones-das-sombras-2k.mp4)
for MB in 80 70 60 50 40; do
  rm -rf partes && mkdir -p partes
  ffmpeg -v error -i clones-das-sombras-2k.mp4 -c copy -map 0 -f segment -segment_time $(( MB*8*1000000 / BR )) -reset_timestamps 1 partes/parte%02d.mp4
  [ $(find partes -size +95M | wc -l) = 0 ] && break
done
ls -la partes
