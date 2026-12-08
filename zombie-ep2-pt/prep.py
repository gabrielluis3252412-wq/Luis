# Episodio 2: a voz e nativa em portugues, entao o tempo da voz E o tempo da animacao (sem conversao, WARP identidade).
# Entradas: blocos.json, audio/tokens.json, audio/vozes.json, audio/transcricao.json, audio/narracao.wav, gaps.json, plates/*.json
# Saidas:   engine/data.js, audio/gaps_adj.json ([inicio na voz, duracao, id] de cada pausa)
# Cada pausa fica no MEIO de um silencio real da voz (energia a cada 10 ms), no inicio de um bloco ("b41") ou logo
# depois de uma palavra ("w:rua." ou "w:Emily.@281" = a ocorrencia mais perto de 281 s). Os planos da animacao comecam
# exatamente nesses instantes (GAT(id) nos arquivos de planos), entao nenhum quadro do plano vizinho aparece na pausa.
import json, wave, os, glob, re, numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))

B = json.load(open('blocos.json')); TK = json.load(open('audio/tokens.json')); VZ = json.load(open('audio/vozes.json'))
WP = [w for s in json.load(open('audio/transcricao.json'))['seg'] for w in s['w']]
w = wave.open('audio/narracao.wav'); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
DURA = len(a) / sr
k = sr // 30; fr = [float(np.sqrt(np.mean(a[j*k:(j+1)*k]**2))) for j in range(len(a)//k)]   # envelope a 30 fps (boca)
m = np.percentile(fr, 97) or 1; fr = [round(min(1, x / m), 3) for x in fr]
h10 = int(sr * .01); e10 = np.array([np.sqrt(np.mean(a[i*h10:(i+1)*h10]**2)) for i in range(len(a) // h10)])
db = 20 * np.log10(e10 + 1e-9); SIL = db < np.percentile(db, 95) - 36
runs = []; i = 0
while i < len(SIL):
    if SIL[i]:
        j = i
        while j + 1 < len(SIL) and SIL[j + 1]: j += 1
        runs.append((i / 100, (j + 1) / 100)); i = j + 1
    else: i += 1

def cut_near(c, win=.45):
    near = [r for r in runs if r[1] > c - win and r[0] < c + win and r[1] - r[0] >= .1]
    if not near: raise SystemExit('sem silencio real perto de %.2f' % c)
    l, r = max(near, key=lambda r: (r[1] - r[0]) - abs((r[0] + r[1]) / 2 - c) * 1.5)
    return round((l + r) / 2, 3), (l, r)

GJ = json.load(open('gaps.json')); GAPS = []
for gid, anc, d, _ in GJ:
    if anc == 0: GAPS.append([0.0, d, gid]); continue
    if anc == 'end': GAPS.append([round(DURA, 3), d, gid]); continue
    if anc.startswith('b'): c = B[int(anc[1:]) - 1][0]
    else:
        word, near = (anc[2:].split('@') + [None])[:2]
        cand = [i for i, t in enumerate(TK) if t[0] == word]
        i = min(cand, key=lambda i: abs(TK[i][2] - float(near))) if near else cand[0]
        c = (TK[i][2] + TK[i + 1][1]) / 2
    t, (l, r) = cut_near(c)
    GAPS.append([t, d, gid]); print('%-11s %-14s silencio %.2f-%.2f -> pausa em %.3f' % (gid, anc, l, r, t))
GAPS.sort(key=lambda g: g[0]); json.dump(GAPS, open('audio/gaps_adj.json', 'w'))
CAPW = [[t[0], t[1], t[2]] for t in TK]
cams = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob('plates/*.json') if not os.path.basename(f).startswith('beacons')}
BEA = json.load(open('plates/beacons_dusk.json')) if os.path.exists('plates/beacons_dusk.json') else []
DUR = round(DURA + sum(g[1] for g in GAPS), 3)
open('engine/data.js', 'w').write('const ENV=' + json.dumps(fr) + ';\nconst WORDS=' + json.dumps(WP, ensure_ascii=False) + ';\nconst CAPW=' + json.dumps(CAPW, ensure_ascii=False)
  + ';\nconst BLOCKS=' + json.dumps(B, ensure_ascii=False) + ';\nconst DUR=' + str(DUR) + ';\nconst DURA=' + str(round(DURA, 3)) + ';\nconst GAPS=' + json.dumps(GAPS)
  + ';\nconst WARP=[[0,0],[10000,10000]];\nconst VOZ=' + json.dumps(VZ) + ';\nconst BEACONS=' + json.dumps(BEA) + ';\nconst PLCAM=' + json.dumps(cams) + ';\n')
print('data.js ok | voz %.2f s | pausas %.1f s | episodio %.2f s (%d:%05.2f)' % (DURA, sum(g[1] for g in GAPS), DUR, DUR // 60, DUR % 60))
