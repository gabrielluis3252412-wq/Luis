#!/bin/bash
# Refaz o video inteiro (clones-das-sombras-2k.mp4) a partir dos pedacos em partes/, sem recodificar.
cd "$(dirname "$0")"
(cd partes && ls parte*.mp4) | sed "s/^/file '/; s/$/'/" > partes/lista.txt   # caminhos relativos a pasta da lista
ffmpeg -v error -y -f concat -safe 0 -i partes/lista.txt -c copy -movflags +faststart clones-das-sombras-2k.mp4 && echo "pronto: clones-das-sombras-2k.mp4"
