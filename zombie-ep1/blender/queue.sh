#!/bin/bash
# renderiza todos os cenarios em sequencia (um processo por vez, por causa da memoria)
cd "$(dirname "$0")"
PY=/opt/zv/bin/python
$PY set_street.py -- st_wide st_low st_ethan st_lawn st_mid st_win st_leave st_sky
for s in arl arlb arh arb etb etw ete eteo etk etko mml mmk mmc; do $PY set_interiors.py -- $s; done
$PY set_city.py -- cty
$PY set_city.py -- sky
echo QUEUE-DONE
