#!/bin/bash
# Codifica a versao publicada do episodio a partir de frames/ e audio/mix_corte.wav, sem o trecho do corte.json.
# Uso: bash tools/codificar.sh   (so uma versao: SO=1080p bash tools/codificar.sh)
#   -> out/supermercado-100dias_2k.mp4    (2560x1440, 60 fps, para o YouTube, uns 340 MB)
#   -> out/supermercado-100dias_1080p.mp4 (1920x1080, 60 fps, abre no celular, uns 270 MB)
# Antes: /opt/zv/bin/python audio.py (gera o audio/mix_corte.wav). Os dois cabem no limite de 400 MB do chat.
# Cada um em duas passadas de x264 (a 1a rapida, a 2a "slow"), os dois ao mesmo tempo: mais ou menos 1h30 com 4 nucleos.
set -e
cd "$(dirname "$0")/.."
read A B < <(python3 -c "import json; c = json.load(open('corte.json')); print(*c['quadros'])")
TA=$(python3 -c "print($A / 60)")
TMP=$(mktemp -d)

# som: -14 LUFS (o loudnorm sozinho fica em -15,4 porque a mistura e dinamica; o ganho e o limitador completam)
ffmpeg -y -v error -i audio/mix_corte.wav \
  -af "loudnorm=I=-14:TP=-1.5,volume=1.95dB,alimiter=limit=0.84:level=false:attack=2:release=80" \
  -c:a aac -b:a 192k -ar 48000 -ac 2 out/som_publicado.m4a
ffmpeg -nostats -i out/som_publicado.m4a -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"

# imagem: quadros [0, A) e depois [B, fim)
IN="-framerate 60 -t $TA -i frames/%05d.jpg -framerate 60 -start_number $B -i frames/%05d.jpg"
FC="[0:v]trim=end_frame=$A,setpts=PTS-STARTPTS[v0];[1:v]setpts=PTS-STARTPTS[v1];[v0][v1]concat=n=2:v=1:a=0"
enc() {   # nome, filtro de escala (ou vazio), bitrate, maxrate, bufsize, opcoes extras do x264
  local nm=$1 sc=$2 br=$3 mx=$4 bf=$5 ex=$6 f="$FC"
  [ -n "$sc" ] && f="$f[c];[c]$sc"
  ffmpeg -y -v error $IN -filter_complex "$f[v]" -map "[v]" -c:v libx264 -preset medium -b:v $br $ex -pix_fmt yuv420p -g 120 \
    -pass 1 -passlogfile "$TMP/$nm" -an -f null /dev/null
  ffmpeg -y -v error $IN -i out/som_publicado.m4a -filter_complex "$f[v]" -map "[v]" -map 2:a -c:v libx264 -preset slow \
    -b:v $br -maxrate $mx -bufsize $bf $ex -pix_fmt yuv420p -g 120 -pass 2 -passlogfile "$TMP/$nm" -c:a copy -shortest \
    -movflags +faststart "out/supermercado-100dias_$nm.mp4"
  echo "$nm pronto: $(ffprobe -v error -show_entries format=duration,size -of csv=p=0 out/supermercado-100dias_$nm.mp4)"
}
# 1080p no nivel 4.2 (o que os celulares aceitam): no maximo 4 quadros de referencia (o "slow" usaria 5 e subiria
# para o nivel 5.0, que o celular do usuario pode recusar). O 2K e sempre nivel 5.1 (1440p a 60 fps).
SO=${SO:-"2k 1080p"}
[[ $SO == *2k* ]] && enc 2k "" 3200k 12M 24M &
[[ $SO == *1080p* ]] && enc 1080p "scale=1920:1080:flags=lanczos" 2500k 9M 18M "-refs 4 -level 4.2" &
wait
rm -rf "$TMP"
