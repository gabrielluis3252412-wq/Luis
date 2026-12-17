#!/bin/bash
# Codifica o episodio a partir de frames/ e audio/mix_final.wav (episodio inteiro, sem cortes).
# Uso: bash tools/codificar.sh   (so uma versao: SO=1080p bash tools/codificar.sh)
#   -> out/exame-40anos_2k.mp4    (2560x1440, 60 fps, para o YouTube, uns 270 MB)
#   -> out/exame-40anos_1080p.mp4 (1920x1080, 60 fps, abre no celular, uns 150 MB)
# Antes: /opt/zv/bin/python audio.py (gera o audio/mix_final.wav). Os dois cabem no limite de 400 MB do chat.
# Cada um em duas passadas de x264 (a 1a rapida, a 2a "slow"), os dois ao mesmo tempo: mais ou menos 1h30 com 4 nucleos.
set -e
cd "$(dirname "$0")/.."
# corte.json: trecho tirado do COMECO da versao publicada (quadros [0, B)); a imagem e o som comecam em B
B=$(python3 -c "import json; print(json.load(open('corte.json'))['quadros'][1])")
TB=$(python3 -c "print($B / 60)")
TMP=$(mktemp -d)

# som: -14 LUFS (o loudnorm sozinho fica abaixo porque a mistura e dinamica; o ganho e o limitador completam)
ffmpeg -y -v error -ss $TB -i audio/mix_final.wav \
  -af "afade=t=in:d=0.15,loudnorm=I=-14:TP=-1.5,volume=${GANHO:-3.6}dB,alimiter=limit=0.84:level=false:attack=2:release=80" \
  -c:a aac -b:a 192k -ar 48000 -ac 2 out/som_publicado.m4a
ffmpeg -nostats -i out/som_publicado.m4a -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"

IN="-framerate 60 -start_number $B -i frames/%05d.jpg"
enc() {   # nome, filtro de escala (ou vazio), bitrate, maxrate, bufsize, opcoes extras do x264
  local nm=$1 sc=$2 br=$3 mx=$4 bf=$5 ex=$6 f="[0:v]null"
  [ -n "$sc" ] && f="[0:v]$sc"
  ffmpeg -y -v error $IN -filter_complex "$f[v]" -map "[v]" -c:v libx264 -preset medium -b:v $br $ex -pix_fmt yuv420p -g 120 \
    -pass 1 -passlogfile "$TMP/$nm" -an -f null /dev/null
  ffmpeg -y -v error $IN -i out/som_publicado.m4a -filter_complex "$f[v]" -map "[v]" -map 1:a -c:v libx264 -preset slow \
    -b:v $br -maxrate $mx -bufsize $bf $ex -pix_fmt yuv420p -g 120 -pass 2 -passlogfile "$TMP/$nm" -c:a copy -shortest \
    -movflags +faststart "out/exame-40anos_$nm.mp4"
  echo "$nm pronto: $(ffprobe -v error -show_entries format=duration,size -of csv=p=0 out/exame-40anos_$nm.mp4)"
}
# 1080p no nivel 4.2 (o que os celulares aceitam): no maximo 4 quadros de referencia. O 2K e sempre nivel 5.1.
SO=${SO:-"2k 1080p"}
[[ $SO == *2k* ]] && enc 2k "" 12000k 24M 48M &
[[ $SO == *1080p* ]] && enc 1080p "scale=1920:1080:flags=lanczos" 6500k 14M 28M "-refs 4 -level 4.2" &
wait
rm -rf "$TMP"
