#!/bin/bash
# Refaz o video inteiro (clones-das-sombras-4k.mp4) a partir dos pedacos em partes/, sem recodificar.
cd "$(dirname "$0")"
ls partes/parte*.mp4 | sed "s/^/file '/; s/$/'/" > partes/lista.txt
ffmpeg -v error -y -f concat -safe 0 -i partes/lista.txt -c copy -movflags +faststart clones-das-sombras-4k.mp4 && echo "pronto: clones-das-sombras-4k.mp4"
