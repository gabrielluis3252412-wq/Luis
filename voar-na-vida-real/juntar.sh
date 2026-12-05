#!/bin/bash
# Junta as partes (partes/parteNN.mp4) num arquivo unico, sem recodificar (so se o video foi dividido).
cd "$(dirname "$0")"; ls partes/parte*.mp4 | sed "s/^/file '/; s/$/'/" > partes/lista.txt
ffmpeg -v error -y -f concat -safe 0 -i partes/lista.txt -c copy -movflags +faststart voar-na-vida-real.mp4 && echo voar-na-vida-real.mp4
