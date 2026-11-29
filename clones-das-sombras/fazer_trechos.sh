#!/bin/bash
# Renderiza o video em trechos de 30 s (1800 quadros a 60 fps, 2560x1440 = 2K) e codifica cada trecho em H.264
# (em paralelo com a renderizacao do trecho seguinte), apagando os quadros depois: o disco nao comporta
# o filme inteiro em JPEG. Os trechos sao unidos sem recodificar em exportar.sh.
# Uso: ./fazer_trechos.sh 0 1 2 ...   (indices dos trechos; trechos ja prontos sao pulados)
cd "$(dirname "$0")"; mkdir -p chunks
N=1800
enc(){ # $1 = trecho, $2 = pasta de quadros
  local out=chunks/$(printf %03d $1).mp4 first
  first=$(ls $2 | head -1 | sed 's/.jpg//')
  nice -n 8 ffmpeg -v error -y -framerate 60 -start_number $((10#$first)) -i $2/%05d.jpg \
    -vf "scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" \
    -c:v libx264 -preset slow -crf 18 -maxrate 12M -bufsize 24M -tune animation -g 120 -keyint_min 120 -sc_threshold 0 \
    -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -threads 2 $out.tmp.mp4 && mv $out.tmp.mp4 $out && rm -rf $2
  echo "trecho $1 codificado ($(du -h $out | cut -f1))"
}
for k in "$@"; do
  out=chunks/$(printf %03d $k).mp4
  [ -f $out ] && { echo "trecho $k pronto"; continue; }
  a=$((k*N)); b=$(((k+1)*N)); F=$PWD/frames_$k
  OUT=$F nice -n 2 node render.js 4 60 1.333333333333 $a $b > render_$k.log 2>&1
  grep -h ERR render_$k.log | head -3
  echo "trecho $k renderizado: $(ls $F | wc -l) quadros ($(date +%H:%M))"
  enc $k $F &
done
wait
