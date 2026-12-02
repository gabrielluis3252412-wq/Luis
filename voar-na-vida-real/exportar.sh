#!/bin/bash
# Junta os quadros (frames/) com o audio final e grava o MP4 vertical 2K 60 fps.
#   respiracoes-demon-slayer.mp4 -> 1440x2560, 60 fps, H.264 High, AAC 48 kHz (video principal, YouTube Shorts)
# Se passar de 95 MB (limite de 100 MB por arquivo do GitHub), tambem grava partes/ cortadas nos quadros-chave;
# ./juntar.sh refaz o arquivo inteiro a partir delas sem perder qualidade.
cd "$(dirname "$0")"; set -e
# SOAUDIO=1 ./exportar.sh : so troca o audio do MP4 existente (o video e copiado sem recodificar)
if [ -n "$SOAUDIO" ]; then
  ffmpeg -v error -y -i respiracoes-demon-slayer.mp4 -i audio/mix_final.wav -map 0:v -map 1:a -c:v copy \
    -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart _tmp.mp4 && mv _tmp.mp4 respiracoes-demon-slayer.mp4
  ffprobe -v error -show_entries format=duration,size,bit_rate -of default=nw=1 respiracoes-demon-slayer.mp4; exit 0
fi
n=$(ls frames | grep -c '\.jpg$'); echo "$n quadros"
# quadro-chave a cada 4 s; ipratio/pbratio parecidos e aq-mode 3: sem "pulso" do fundo a cada quadro-chave
ffmpeg -v error -y -framerate 60 -i frames/%05d.jpg -i audio/mix_final.wav \
  -vf "scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" \
  -c:v libx264 -preset slow -crf ${CRF:-18} -maxrate ${MAXRATE:-8M} -bufsize 16M -tune animation -g 240 -keyint_min 240 -sc_threshold 0 \
  -x264-params ipratio=1.15:pbratio=1.1:aq-mode=3 -profile:v high -level 5.1 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart respiracoes-demon-slayer.mp4
ffprobe -v error -show_entries format=duration,size,bit_rate -of default=nw=1 respiracoes-demon-slayer.mp4
sz=$(stat -c %s respiracoes-demon-slayer.mp4)
if [ $sz -gt 95000000 ]; then
  rm -rf partes && mkdir -p partes
  ffmpeg -v error -i respiracoes-demon-slayer.mp4 -c copy -map 0 -f segment -segment_time 48 -reset_timestamps 1 partes/parte%02d.mp4
  ls -la partes
fi
