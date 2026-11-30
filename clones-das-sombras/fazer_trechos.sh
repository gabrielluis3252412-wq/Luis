#!/bin/bash
# Renderiza o video em trechos de 30 s (1800 quadros a 60 fps, 2560x1440 = 2K) e codifica cada trecho em H.264
# (em paralelo com a renderizacao do trecho seguinte), apagando os quadros depois: o disco nao comporta
# o filme inteiro em JPEG. Os trechos sao unidos sem recodificar em exportar.sh.
# Uso: ./fazer_trechos.sh 0 1 2 ...   (indices dos trechos; trechos ja prontos sao pulados)
# H.264: quadro-chave a cada 10 s (antes 2 s) e qualidade de I/P/B mais parecida (ipratio/pbratio) -> sem o "pulso"
# do fundo a cada quadro-chave; aq-mode 3 da mais bits as areas escuras.
# Cada codificacao usa ~1 GB de memoria: no maximo MAXENC rodam junto com o render (com muitas ao mesmo tempo
# o Chromium fica sem memoria e o render para). Se o render falhar, ele e refeito (os quadros prontos sao mantidos);
# um trecho so e codificado com todos os quadros.
cd "$(dirname "$0")"; mkdir -p chunks
N=1800; MAXENC=${MAXENC:-3}
enc(){ # $1 = trecho, $2 = pasta de quadros
  local out=chunks/$(printf %03d $1).mp4 first
  first=$(ls $2 | head -1 | sed 's/.jpg//')
  nice -n 8 ffmpeg -v error -y -framerate 60 -start_number $((10#$first)) -i $2/%05d.jpg \
    -vf "scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" \
    -c:v libx264 -preset slow -crf 17 -maxrate 16M -bufsize 32M -tune animation -g 600 -keyint_min 600 -sc_threshold 0 \
    -x264-params ipratio=1.15:pbratio=1.1:aq-mode=3 \
    -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -threads 2 $out.tmp.mp4 && mv $out.tmp.mp4 $out && rm -rf $2
  echo "trecho $1 codificado ($(du -h $out 2>/dev/null | cut -f1))"
}
for k in "$@"; do
  out=chunks/$(printf %03d $k).mp4
  [ -f $out ] && { echo "trecho $k pronto"; continue; }
  while [ $(pgrep -xc ffmpeg) -ge $MAXENC ]; do sleep 15; done
  a=$((k*N)); b=$(((k+1)*N)); F=$PWD/frames_$k; rm -f $out.tmp.mp4
  for t in 1 2 3 4; do
    OUT=$F nice -n 2 node render.js 4 60 1.333333333333 $a $b > render_$k.log 2>&1 && break
    echo "trecho $k: render parou (tentativa $t): $(grep -m1 -E 'Error|error' render_$k.log | cut -c1-120)"; sleep 20
  done
  grep -h ERR render_$k.log | head -3
  tot=$(sed -n 's/.*-> \([0-9]*\) quadros.*/\1/p' render_$k.log | head -1); e=$(( (b<tot?b:tot) - a )); n=$(ls $F | grep -c '\.jpg$')
  echo "trecho $k renderizado: $n de $e quadros ($(date +%H:%M))"
  [ "$n" = "$e" ] || { echo "trecho $k incompleto: nao codificado"; continue; }
  enc $k $F &
done
wait
