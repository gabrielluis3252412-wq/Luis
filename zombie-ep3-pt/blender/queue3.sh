#!/bin/bash
# renderiza os cenarios do episodio 3 em sequencia (um processo por vez, por causa da memoria). Uso: ./queue3.sh
# night: rua do caminhao a noite (cena 1); shelter: abrigo (fora/dentro); narrow: rua estreita; hospital: fora/dentro
cd "$(dirname "$0")"
PY=/opt/zv/bin/python
for s in "${@:-night shelter narrow hospital}"; do
  for x in $s; do
    case $x in
      night) $PY set_district.py -- night ;;
      *) $PY set_$x.py ;;
    esac
  done
done
echo QUEUE-DONE
