# Divide a narracao em blocos de no maximo 4 s, cortando nas pausas/pontuacao. -> blocos.json
import json
T = json.load(open('audio/transcricao.json')); W = [w for s in T['seg'] for w in s['w']]
DUR = T['dur']; MAX = 4.0
# ponto de corte candidato: depois de cada palavra; corte = meio da pausa ate a proxima
cuts = []
for i in range(len(W) - 1):
    gap = W[i + 1][1] - W[i][2]; p = W[i][0][-1] in '.?!,:;'
    cuts.append((i, (W[i][2] + W[i + 1][1]) / 2, gap, p))
blocks = []; start = 0.0; si = 0
while si < len(W):
    best = None
    for (i, t, gap, p) in cuts:
        if i < si: continue
        if t - start > MAX: break
        score = gap * 3 + (1.5 if W[i][0][-1] in '.?!' else .6 if p else 0) + (t - start) * .25
        if t - start < 1.2: score -= 3
        if best is None or score >= best[0]: best = (score, i, t)
    if best is None or si >= len(W) - 1 or (W[-1][2] + .6 - start <= MAX and best[1] >= len(W) - 2):
        end = DUR; blocks.append([round(start, 3), round(end, 3), ' '.join(w[0] for w in W[si:])]); break
    _, i, t = best
    blocks.append([round(start, 3), round(t, 3), ' '.join(w[0] for w in W[si:i + 1])]); start = t; si = i + 1
# o ultimo bloco pode passar de 4 s se houver silencio final: divide
out = []
for b in blocks:
    while b[1] - b[0] > MAX:
        out.append([b[0], b[0] + MAX, b[2]]); b = [b[0] + MAX, b[1], '']
    out.append(b)
json.dump(out, open('blocos.json', 'w'), indent=0)
for k, b in enumerate(out): print(k + 1, b[0], b[1], round(b[1] - b[0], 2), b[2])
print(len(out), 'blocos; maior', max(b[1] - b[0] for b in out))
