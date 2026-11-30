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
# pedacos cortados nos quadros-chave (a cada 10 s): soma o tamanho real dos pacotes (video + audio) de cada
# intervalo de 10 s e corta assim que o proximo intervalo passaria do alvo -> pedacos grandes e todos abaixo de 95 MB
# (com tempo fixo, os trechos de taxa alta obrigavam pedacos pequenos no filme inteiro)
for ALVO in 88 80 70 60; do
  CORTES=$(ffprobe -v error -show_entries packet=pts_time,size -of csv=p=0 clones-das-sombras-2k.mp4 | python3 -c "
import sys
b={}
for l in sys.stdin:
    c=l.strip().split(',')
    if len(c)<2 or c[0] in ('','N/A'): continue
    k=int(float(c[0])//10); b[k]=b.get(k,0)+int(c[1])
cortes=[];acc=0
for k in sorted(b):
    if acc>0 and acc+b[k]>$ALVO*1e6: cortes.append(k*10); acc=0
    acc+=b[k]
print(','.join(str(x) for x in cortes))")
  rm -rf partes && mkdir -p partes
  ffmpeg -v error -i clones-das-sombras-2k.mp4 -c copy -map 0 -f segment -segment_times "$CORTES" -reset_timestamps 1 partes/parte%02d.mp4
  [ $(find partes -size +95M | wc -l) = 0 ] && break
done
ls -la partes
