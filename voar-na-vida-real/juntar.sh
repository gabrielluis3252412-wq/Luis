#!/bin/bash
# Junta as partes (partes/parteNN.mp4) num arquivo unico, sem recodificar (so se o video foi dividido).
cd "$(dirname "$0")"; ls partes/parte*.mp4 | sed "s/^/file '/; s/$/'/" > partes/lista.txt
ffmpeg -v error -y -f concat -safe 0 -i partes/lista.txt -c copy -movflags +faststart respiracoes-demon-slayer.mp4 && echo respiracoes-demon-slayer.mp4
