#!/bin/bash
# Re-renderiza os trechos com espada (movimentos novos de kendo).
cd "$(dirname "$0")"
for r in "285 789" "1179 1805" "1965 2614" "2806 2961" "3195 3859" "4010 4831" "4956 5048"; do
  set -- $r
  python3 -c "import os,sys;[os.path.exists(f) and os.remove(f) for f in ['frames/%05d.jpg'%i for i in range(int(sys.argv[1]),int(sys.argv[2]))]]" $1 $2
done
echo "apagados; restam $(ls frames | grep -c jpg)"
for r in "285 789" "1179 1805" "1965 2614" "2806 2961" "3195 3859" "4010 4831" "4956 5048"; do set -- $r; node render.js 3 60 1.333333333333 $1 $2 || echo "falhou $r"; done
echo "quadros: $(ls frames | grep -c jpg)"
