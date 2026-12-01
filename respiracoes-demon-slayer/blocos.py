# Procura blocos escuros transitórios (retângulos pretos que aparecem em 1 quadro e somem no seguinte).
# Uso: python3 blocos.py [inicio] [fim]
import os, sys, numpy as np
from PIL import Image
a0 = int(sys.argv[1]) if len(sys.argv) > 1 else 0; a1 = int(sys.argv[2]) if len(sys.argv) > 2 else 5591
def grid(i):
    f = 'frames/%05d.jpg' % i
    if not os.path.exists(f): return None
    im = Image.open(f); im.draft('L', (180, 320)); a = np.asarray(im.convert('L').resize((180, 320)), dtype=np.float32)
    return a.reshape(64, 5, 36, 5).mean(axis=(1, 3))
P, C = None, grid(a0); out = []
for i in range(a0, a1):
    N = grid(i + 1)
    if C is not None and P is not None and N is not None:
        lo = np.minimum(P, N); m = (C < 9) & (lo > 14) & (C < .5 * lo)
        if m.sum() >= 4: out.append((i, int(m.sum())))
    P, C = C, N
print('quadros com bloco escuro isolado:', out)
