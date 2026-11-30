#!/bin/bash
# Renderiza o filme inteiro de novo com os cenarios 3D novos (2K 60 fps) e exporta.
# Uso: blender/filme.sh   (depois da fila de cenarios e da revisao dos quadros)
cd "$(dirname "$0")/.."
until [ ! -s blender/fila.txt ] && ! pgrep -f "plates.py|terraco.py|mente.py|variantes.py" >/dev/null; do sleep 30; done
node build.js || exit 1
rm -f chunks/[0-9][0-9][0-9].mp4 chunks/*.tmp.mp4; rm -rf frames_*
./fazer_trechos.sh $(seq 0 30)
while [ $(pgrep -xc ffmpeg) -gt 0 ]; do sleep 15; done
for pass in 1 2; do
  miss=""; for k in $(seq 0 30); do f=chunks/$(printf %03d $k).mp4; e=1800; [ $k = 30 ] && e=803
    n=$( [ -f $f ] && ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $f || echo 0)
    [ "$n" = "$e" ] || { rm -f $f; miss="$miss $k"; }; done
  [ -z "$miss" ] && break; echo "refazendo:$miss ($(date +%H:%M))"; ./fazer_trechos.sh $miss
  while [ $(pgrep -xc ffmpeg) -gt 0 ]; do sleep 15; done
done
./exportar.sh && echo "FIM $(date +%H:%M)"
