# Legendas (.srt) para o YouTube no tempo do episodio em portugues (voz pt + pausas sem narracao).
# Uso: python3 tools/srt.py  ->  out/zombie-ep1-pt_pt-BR.srt (portugues) e out/zombie-ep1-pt_en.srt (o texto original em ingles)
import json, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
BP = json.load(open(os.path.join(D, 'blocos_pt.json')))           # [inicio, fim, texto pt] no tempo da voz pt
BE = json.load(open(os.path.join(D, 'blocos.json')))              # mesmo bloco, texto em ingles
G = [tuple(g) for g in json.load(open(os.path.join(D, 'audio', 'gaps_pt.json')))]
def ep(T, incl): return T + sum(d for a, d, _ in G if a < T or (incl and a <= T))
def ts(t): ms = int(round(t * 1000)); return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'
def split(txt, n=42):   # no maximo duas linhas
    if len(txt) <= n: return txt
    w = txt.split(); best = min(range(1, len(w)), key=lambda i: abs(len(' '.join(w[:i])) - len(' '.join(w[i:]))))
    return ' '.join(w[:best]) + '\n' + ' '.join(w[best:])
for lang, col in (('pt-BR', None), ('en', 2)):
    cues = []
    for i, (s, e, txt) in enumerate(BP):
        for a, d, _ in G:
            if s < a < e:
                if a - s < .5: s = a
                elif e - a < .5: e = a
        t0, t1 = ep(s, True), ep(e, False)
        cues.append([t0, max(t1, t0 + .8), (BE[i][2] if col else txt).strip()])
    for i in range(len(cues) - 1): cues[i][1] = min(cues[i][1], cues[i + 1][0] - .02)
    os.makedirs(os.path.join(D, 'out'), exist_ok=True)
    with open(os.path.join(D, 'out', f'zombie-ep1-pt_{lang}.srt'), 'w') as f:
        for i, (a, b, t) in enumerate(cues, 1): f.write(f'{i}\n{ts(a)} --> {ts(b)}\n{split(t)}\n\n')
    print('ok', lang, len(cues), 'legendas, ultima em', ts(cues[-1][1]))
