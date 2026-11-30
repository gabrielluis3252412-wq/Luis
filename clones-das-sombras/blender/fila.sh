#!/bin/bash
# Fila de renders do Blender: executa as linhas de fila.txt uma por vez (uma linha = um comando), em ordem.
# Linhas executadas vao para fila.feita. Assim previas e renders finais nunca disputam os 4 nucleos.
cd "$(dirname "$0")"; touch fila.txt fila.feita
while true; do
  l=$(head -1 fila.txt)
  if [ -z "$l" ]; then sleep 10; continue; fi
  sed -i '1d' fila.txt
  echo "== $(date +%H:%M) $l" >> fila.feita
  bash -c "$l" >> logs/fila.log 2>&1
  echo "   fim $(date +%H:%M) (saida $?)" >> fila.feita
done
