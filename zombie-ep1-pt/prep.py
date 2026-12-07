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
# pausas sem narracao: no silencio da fronteira correspondente (ponto mais quieto)
GPT = []
for at, d, gid in GEN:
    if at <= 0: GPT.append([0.0, d, gid]); continue
    if at > B[-1][0] + .5:   # pausa depois da ultima fala (fim do episodio): mesma distancia do fim da voz
        tp = round(DURP - (B[-1][1] - at), 3); anchors[round(at, 3)] = tp; GPT.append([tp, d, gid]); continue
    j = min(range(len(B)), key=lambda j: abs(B[j][0] - at))
    lo, hi = tm[last[j - 1]][1], tm[first[j]][0]; mid = (lo + hi) / 2
    c = [f for f in range(int(lo * 30) + 1, int(hi * 30) + 1)] or [int(mid * 30)]
    f = min(c, key=lambda f: fr[min(f, len(fr) - 1)] + abs(f / 30 - mid) * .02); tp = round(f / 30 + 1 / 60, 3)
    anchors.pop(round(B[j][0], 3), None); anchors[round(at, 3)] = tp; GPT.append([tp, d, gid])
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
