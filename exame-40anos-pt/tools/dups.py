# confere nomes globais repetidos entre os scripts do engine (todos dividem o mesmo escopo)
import re, sys, os
B = open(os.path.join(os.path.dirname(__file__), '..', 'build.js')).read()
L = re.search(r"\[('data'.*?)\]", B).group(1).replace("'", '').replace(' ', '').split(',')
seen = {}
for n in L:
    p = os.path.join(os.path.dirname(__file__), '..', 'engine', n + '.js')
    if not os.path.exists(p): print('falta', n); continue
    for m in re.finditer(r'^(?:const|let|function|async function|class)\s+([A-Za-z_$][\w$]*)', open(p).read(), re.M):
        k = m.group(1)
        if k in seen: print('REPETIDO', k, seen[k], n)
        else: seen[k] = n
