# Para cada camera: ponto do chao (z=0) sob posicoes da tela e altura de 1,75 m em % da tela
import json, glob, os, numpy as np
for f in sorted(glob.glob('plates/*.json')):
    c = json.load(open(f)); M = np.array(c['vp']); E = np.array(c['eye'])
    Mi = np.linalg.inv(M)
    def ground(u, v):
        nx, ny = u * 2 - 1, 1 - v * 2
        p = Mi @ np.array([nx, ny, 1, 1]); p = p[:3] / p[3]; d = p - E
        if abs(d[2]) < 1e-6 or -E[2] / d[2] < 0: return None
        g = E + d * (-E[2] / d[2]); return g
    def h(g):
        a = M @ np.array([*g[:2], 0, 1]); b = M @ np.array([*g[:2], 1.75, 1]); return abs(a[1] / a[3] - b[1] / b[3]) / 2
    out = []
    for (u, v) in [(.25, .9), (.5, .9), (.75, .9), (.3, .75), (.5, .75), (.7, .75), (.5, .62)]:
        g = ground(u, v)
        out.append(f'({u},{v})->' + ('--' if g is None else f'[{g[0]:.1f},{g[1]:.1f}] h{h(g)*100:.0f}%'))
    print(os.path.basename(f)[:-5].ljust(12), ' '.join(out))
