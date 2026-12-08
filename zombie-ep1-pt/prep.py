# Versao em portugues: a animacao continua escrita no tempo da narracao em ingles (blocos.json, T), e a voz nova em
# portugues entra por uma conversao de tempo (WARP) montada bloco a bloco: o inicio de cada bloco (e de cada frase dentro
# dele) na voz em ingles corresponde ao mesmo trecho na voz em portugues. Entre dois pontos a conversao e linear.
# Entradas: audio/transcricao.json (voz pt, faster-whisper), audio/transcricao_en.json, blocos.json (ingles),
#           blocos_pt.py (texto pt de cada bloco), audio/gaps_en.json (pausas no tempo em ingles), audio/narracao.wav (pt)
# Saidas:   engine/data.js, audio/warp.json, audio/gaps_pt.json, audio/vozes.json, blocos_pt.json
import json, wave, os, glob, re, unicodedata, difflib, numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from blocos_pt import PT, ARTHUR, EMILY

def nrm(w): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', w.lower()).encode('ascii', 'ignore').decode())
def toks(s): return [t for t in re.split(r'\s+', s.replace('"', ' ')) if nrm(t)]

WP = [w for s in json.load(open('audio/transcricao.json'))['seg'] for w in s['w'] if nrm(w[0])]
WE = [w for s in json.load(open('audio/transcricao_en.json'))['seg'] for w in s['w']]
B = json.load(open('blocos.json')); GEN = json.load(open('audio/gaps_en.json'))

# ---- voz pt: envelope a 30 fps ----
w = wave.open('audio/narracao.wav'); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
DURP = len(a) / sr; k = sr // 30; fr = [float(np.sqrt(np.mean(a[j*k:(j+1)*k]**2))) for j in range(len(a)//k)]
m = np.percentile(fr, 97) or 1; fr = [round(min(1, x / m), 3) for x in fr]

# ---- alinha o roteiro (por bloco) com as palavras reconhecidas ----
S = [(t, bi) for bi, txt in enumerate(PT) for t in toks(txt)]
sm = difflib.SequenceMatcher(None, [nrm(t) for t, _ in S], [nrm(x[0]) for x in WP], autojunk=False)
tm = [None] * len(S)
for blk in sm.get_matching_blocks():
    for j in range(blk.size): x = WP[blk.b + j]; tm[blk.a + j] = [x[1], x[2]]
miss = sum(1 for t in tm if t is None)
# sem correspondencia: interpola entre as vizinhas
idx = [i for i, t in enumerate(tm) if t]
for i in range(len(S)):
    if tm[i] is None:
        p = max([j for j in idx if j < i], default=None); n = min([j for j in idx if j > i], default=None)
        t0 = tm[p][1] if p is not None else 0; t1 = tm[n][0] if n is not None else DURP
        cnt = (n if n is not None else len(S)) - (p if p is not None else -1); kk = i - (p if p is not None else -1)
        u0 = t0 + (t1 - t0) * (kk - 1) / cnt; u1 = t0 + (t1 - t0) * kk / cnt; tm[i] = [u0, u1]
print('palavras do roteiro', len(S), '| reconhecidas', len(WP), '| sem par', miss)

first = {}; last = {}
for i, (_, bi) in enumerate(S): first.setdefault(bi, i); last[bi] = i
# fronteira entre blocos na voz pt: meio do silencio entre eles
bnd = [0.0]
for bi in range(1, len(PT)):
    e, s = tm[last[bi - 1]][1], tm[first[bi]][0]; bnd.append((e + s) / 2)
BP = [[round(bnd[i], 3), round(bnd[i + 1] if i + 1 < len(PT) else DURP, 3), PT[i]] for i in range(len(PT))]
json.dump(BP, open('blocos_pt.json', 'w'), ensure_ascii=False, indent=0)

anchors = {}   # tempo ingles -> tempo pt
for i, b in enumerate(B): anchors[round(b[0], 3)] = bnd[i]
# frases dentro do bloco (quando ingles e portugues tem o mesmo numero de frases)
sub = 0
for i, b in enumerate(B):
    ew = [x for x in WE if b[0] - .05 <= x[1] < b[1] - .02]
    es = [x[1] for j, x in enumerate(ew) if j > 0 and re.search(r'[.?!]$', ew[j - 1][0])]
    pidx = list(range(first[i], last[i] + 1))
    ps = [tm[pidx[j]][0] for j in range(1, len(pidx)) if re.search(r'[.?!]$', S[pidx[j - 1]][0])]
    if es and len(es) == len(ps):
        for x, y in zip(es, ps): anchors[round(x - .03, 3)] = y - .03; sub += 1
# pausas sem narracao.
# 1) No tempo ingles, cada pausa fica EXATAMENTE numa troca de plano (inicio do bloco, ou o plano indicado em GAP_AT):
#    assim nao sobra nenhum quadro do plano vizinho antes ou depois da pausa (a tela piscava).
# 2) Na voz pt, o corte cai dentro de um silencio REAL, medido na energia do audio a cada 10 ms (os tempos do Whisper
#    as vezes mostram uma pausa que nao existe: a narracao era cortada no meio da fala).
GAP_AT = {'g_quiet': 101.6}   # "Fica quieto." [prendem a respiracao] "Antes que a gente pudesse reagir..." (inicio do plano arl_two)
h10 = int(sr * .01); e10 = np.array([np.sqrt(np.mean(a[i*h10:(i+1)*h10]**2)) for i in range(len(a) // h10)])
db10 = 20 * np.log10(e10 + 1e-9); SIL = db10 < np.percentile(db10, 95) - 38
runs = []; i = 0
while i < len(SIL):
    if SIL[i]:
        j = i
        while j + 1 < len(SIL) and SIL[j + 1]: j += 1
        runs.append((i / 100, (j + 1) / 100)); i = j + 1
    else: i += 1
_ax = sorted(anchors.items()); _ix, _iy = np.array([p[0] for p in _ax] + [B[-1][1]]), np.array([p[1] for p in _ax] + [DURP])
GPT = []; GADJ = []
for at, d, gid in GEN:
    if at <= 0: GPT.append([0.0, d, gid]); GADJ.append([0.0, d, gid]); continue
    if at > B[-1][0] + .5:   # pausa depois da ultima fala (fim do episodio): mesma distancia do fim da voz
        tp = round(DURP, 3); anchors[round(at, 3)] = tp; GPT.append([tp, d, gid]); GADJ.append([at, d, gid]); continue   # no fim exato da voz: nada depois da pausa final
    if gid in GAP_AT: at2 = GAP_AT[gid]
    else: j = min(range(len(B)), key=lambda j: abs(B[j][0] - at)); at2 = B[j][0]
    c = float(np.interp(at2, _ix, _iy))   # onde esse instante cai na voz pt
    near = [r for r in runs if r[1] > c - .7 and r[0] < c + .7 and r[1] - r[0] >= .12]
    if not near: raise SystemExit('sem silencio real perto da pausa ' + gid)
    l, r = max(near, key=lambda r: (r[1] - r[0]) - abs((r[0] + r[1]) / 2 - c) * .8)
    tp = round(l + .45 * (r - l), 3)
    if r - l >= .3: tp = round(min(max(tp, l + .12), r - .1), 3)
    for k_ in [k_ for k_ in anchors if abs(k_ - at2) < .06]: anchors.pop(k_)
    anchors[round(at2, 3)] = tp; GPT.append([tp, d, gid]); GADJ.append([round(at2, 3), d, gid])
    print('%-9s en %.3f -> %.3f | voz pt: silencio %.2f-%.2f, corte em %.2f' % (gid, at, at2, l, r, tp))
GEN = GADJ; json.dump(GEN, open('audio/gaps_en_adj.json', 'w'))
EN_END = B[-1][1]; anchors[round(EN_END, 3)] = DURP
WARP = sorted([[k_, round(v, 3)] for k_, v in anchors.items()])
# garante que os dois lados crescem
clean = []
for x, y in WARP:
    if clean and (x <= clean[-1][0] + 1e-3 or y <= clean[-1][1] + 1e-3): print('ponto ignorado', x, y); continue
    clean.append([x, y])
WARP = clean
json.dump(WARP, open('audio/warp.json', 'w')); json.dump(GPT, open('audio/gaps_pt.json', 'w'))
xs, ys = np.array([p[0] for p in WARP]), np.array([p[1] for p in WARP])
WI = lambda t: float(np.interp(t, ys, xs))
sl = np.diff(ys) / np.diff(xs); print('pontos de conversao', len(WARP), '(', sub, 'dentro dos blocos ) | ritmo pt/en: min %.2f med %.2f max %.2f' % (sl.min(), np.median(sl), sl.max()))

# ---- falas dos personagens (tempo pt) ----
ST = [nrm(t) for t, _ in S]
def span(q):
    qt = [nrm(t) for t in toks(q)]
    for i in range(len(ST) - len(qt) + 1):
        if ST[i:i + len(qt)] == qt: return [round(tm[i][0] - .05, 3), round(tm[i + len(qt) - 1][1] + .1, 3)]
    raise SystemExit('fala nao encontrada: ' + q)
json.dump({'arthur': [span(q) for q in ARTHUR], 'emily': [span(q) for q in EMILY]}, open('audio/vozes.json', 'w'))

# ---- legendas: palavras do roteiro (grafia certa) no tempo ingles da animacao ----
CAPW = [[t, round(WI(tm[i][0]), 3), round(WI(tm[i][1]), 3)] for i, (t, _) in enumerate(S)]
cams = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob('plates/*.json')}
DUR = round(DURP + sum(g[1] for g in GEN), 3)
open('engine/data.js', 'w').write('const ENV=' + json.dumps(fr) + ';\nconst WORDS=' + json.dumps(WE) + ';\nconst CAPW=' + json.dumps(CAPW, ensure_ascii=False)
  + ';\nconst BLOCKS=' + json.dumps(B) + ';\nconst DUR=' + str(DUR) + ';\nconst DURA=' + str(round(DURP, 3)) + ';\nconst GAPS=' + json.dumps(GEN)
  + ';\nconst WARP=' + json.dumps(WARP) + ';\nconst PLCAM=' + json.dumps(cams) + ';\n')
print('data.js ok | voz pt %.2f s | episodio %.2f s (%d:%05.2f)' % (DURP, DUR, DUR // 60, DUR % 60))
