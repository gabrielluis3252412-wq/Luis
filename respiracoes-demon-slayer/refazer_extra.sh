#!/bin/bash
# Passada extra depois do refazer_espada.sh: fisica de frente para a pedra, saque (mao esquerda), barra FORCA?,
# marca de impacto do kime, 2 quadros do raio-X com retangulo preto (NaN), legendas com palavra longa.
cd "$(dirname "$0")"
R="3190-3600 300-359 530-601 2395-2460 2838-2838 2927-2927 113-152 1037-1067 1075-1106 1318-1383 1492-1531 1571-1623 1974-2010 2015-2052 2269-2309 2315-2352 2565-2616 2983-3014 3539-3599 3678-3705 3776-3806 4153-4212 5435-5472"
python3 - $R <<'PY'
import os,sys
n=0
for r in sys.argv[1:]:
    a,b=map(int,r.split('-'))
    for i in range(a,b+1):
        f='frames/%05d.jpg'%i
        if os.path.exists(f):os.remove(f);n+=1
print('apagados',n)
PY
node render.js 3 60 1.333333333333 100 5591   # so os quadros que faltam sao renderizados
echo "extra: $(ls frames | grep -c jpg)"
