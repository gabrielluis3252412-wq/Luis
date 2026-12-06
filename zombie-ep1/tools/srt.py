# Legenda em ingles (.srt) para enviar ao YouTube, no tempo do episodio (8 min, com as pausas sem narracao).
# Uso: python3 tools/srt.py  ->  out/zombie-ep1_en.srt
import json, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
B = json.load(open(os.path.join(D, 'blocos.json')))
G = [tuple(g) for g in json.load(open(os.path.join(D, 'audio', 'gaps_adj.json')))]
def ep(T, incl):   # tempo da narracao -> tempo do episodio; incl: conta a pausa que comeca exatamente em T
    return T + sum(d for a, d, _ in G if a < T or (incl and a <= T))
def ts(t): ms = int(round(t * 1000)); return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'
cues = []
for s, e, txt in B:
    for a, d, _ in G:   # pausa que cai dentro do bloco: a fala fica toda de um lado dela
        if s < a < e:
            if a - s < .35: s = a
            elif e - a < .35: e = a
    t0, t1 = ep(s, True), ep(e, False)
    cues.append([t0, max(t1, t0 + .8), txt.strip()])
for i in range(len(cues) - 1): cues[i][1] = min(cues[i][1], cues[i + 1][0] - .02)
os.makedirs(os.path.join(D, 'out'), exist_ok=True)
with open(os.path.join(D, 'out', 'zombie-ep1_en.srt'), 'w') as f:
    for i, (a, b, t) in enumerate(cues, 1): f.write(f'{i}\n{ts(a)} --> {ts(b)}\n{t}\n\n')
print('ok', len(cues), 'legendas, ultima em', ts(cues[-1][1]))
