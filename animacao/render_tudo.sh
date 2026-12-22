#!/bin/bash
# Monta o episodio inteiro em 2K (2560x1440). Uso: render_tudo.sh [pasta das chaves 3D] [saida.mp4]
set -e; cd "$(dirname "$0")"; CEN=${1:-cenarios3d/chaves}; OUT=${2:-episodio-neve-2k.mp4}; mkdir -p partes
TOT=$(python3 -c "import json;print(json.load(open('data/timeline.json'))['total'])")
python3 - "$TOT" > partes/lista.txt <<'P'
import sys,math
q=round(float(sys.argv[1])*30); n=24; c=[round(i*q/n) for i in range(n+1)]
for i in range(n): print(f'{i:02d} {c[i]/30:.6f} {c[i+1]/30:.6f}')
P
xargs -P 4 -L 1 sh -c '[ -f partes/ok$1 ] || { node render/monta.js --from=$2 --to=$3 --out=partes/p$1.mp4 --cen='"$CEN"' --crf=20 --preset=veryfast --threads=1 > partes/log$1 2>&1 && touch partes/ok$1; }' _ < partes/lista.txt
awk '{print "file p"$1".mp4"}' partes/lista.txt > partes/concat.txt
ffmpeg -v error -y -f concat -safe 0 -i partes/concat.txt -i audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart -shortest "$OUT"
