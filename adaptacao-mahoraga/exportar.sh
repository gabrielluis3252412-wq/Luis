#!/bin/bash
# Junta quadros (2160x3840 = 4K vertical, 60 fps) + mixagem + legendas nos MP4 finais.
# Principal: 4K 60 fps, H.264 High nivel 5.2, duas passadas a ~5,1 Mbit/s (arquivo < 100 MB, limite do GitHub).
# 2K: 1440x2560, 60 fps, H.264 High nivel 5.1, duas passadas a ~5,1 Mbit/s. Audio AAC 48 kHz normalizado em -14 LUFS.
set -e; cd "$(dirname "$0")"
VB=${VB:-5100k}
ffmpeg -v error -y -i audio/mix_final.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 audio/_mix_norm.wav
VF="subtitles=legendas.ass:fontsdir=fonts,format=yuv420p"
ffmpeg -v error -stats -y -framerate 60 -i frames/%05d.jpg -vf "$VF" -c:v libx264 -preset medium -profile:v high -level 5.2 -b:v $VB -maxrate 9M -bufsize 18M -g 120 -pass 1 -passlogfile _x264 -an -f mp4 /dev/null
ffmpeg -v error -stats -y -framerate 60 -i frames/%05d.jpg -i audio/_mix_norm.wav -vf "$VF" -c:v libx264 -preset medium -profile:v high -level 5.2 -b:v $VB -maxrate 9M -bufsize 18M -g 120 -pass 2 -passlogfile _x264 \
  -c:a aac -b:a 160k -ar 48000 -shortest -movflags +faststart -color_primaries bt709 -color_trc bt709 -colorspace bt709 adaptacao-mahoraga.mp4
V2="scale=1440:2560:flags=lanczos,$VF"
ffmpeg -v error -stats -y -framerate 60 -i frames/%05d.jpg -vf "$V2" -c:v libx264 -preset medium -profile:v high -level 5.1 -b:v $VB -maxrate 9M -bufsize 18M -g 120 -pass 1 -passlogfile _x264 -an -f mp4 /dev/null
ffmpeg -v error -stats -y -framerate 60 -i frames/%05d.jpg -i audio/_mix_norm.wav -vf "$V2" -c:v libx264 -preset medium -profile:v high -level 5.1 -b:v $VB -maxrate 9M -bufsize 18M -g 120 -pass 2 -passlogfile _x264 \
  -c:a aac -b:a 160k -ar 48000 -shortest -movflags +faststart -color_primaries bt709 -color_trc bt709 -colorspace bt709 adaptacao-mahoraga-2k.mp4
rm -f _x264*.log* audio/_mix_norm.wav
ls -la adaptacao-mahoraga.mp4 adaptacao-mahoraga-2k.mp4
