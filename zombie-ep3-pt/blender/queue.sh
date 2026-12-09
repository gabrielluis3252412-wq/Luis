#!/bin/bash
# renderiza os cenarios do episodio 2 em sequencia (um processo por vez, por causa da memoria). Uso: ./queue.sh set1 set2 ...
# gas/gin: posto (fora/dentro); district/dusk: bairro comercial (tarde/anoitecer); radio; checkpoint; morning: rua da mae de manha
cd "$(dirname "$0")"
PY=/opt/zv/bin/python
for s in "$@"; do
  case $s in
    gas|gin) $PY set_gas.py -- $s ;;
    district|dusk) $PY set_district.py -- $s ;;
    morning) $PY set_street.py -- morning ;;
    *) $PY set_$s.py ;;
  esac
done
echo QUEUE-DONE
