# Episodio 2 (voz em portugues nativa: o tempo da voz E o tempo da animacao, sem conversao).
# 1) alinha cada palavra do roteiro (roteiro_pt-BR.txt) com a transcricao (audio/transcricao.json, faster-whisper);
# 2) marca quem fala cada palavra (narrador, Ethan, Daniel, uniformizados, radio, mensagens);
# 3) divide em blocos de no maximo 4 s, cortando no meio de silencios REAIS da voz (energia a cada 10 ms).
# Saidas: blocos.json, audio/tokens.json (palavras do roteiro com tempo e falante), audio/vozes.json (trechos por falante)
import json, re, unicodedata, difflib, wave, os, numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))

def nrm(w): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', w.lower()).encode('ascii', 'ignore').decode())

# falas na ordem do roteiro (paragrafos que comecam com travessao)
DIAL = ['daniel', 'daniel', 'ethan', 'daniel', 'ethan', 'daniel', 'ethan', 'daniel', 'ethan', 'daniel', 'daniel', 'daniel', 'ethan', 'daniel',
        'ethan', 'daniel', 'ethan', 'daniel', 'uni1', 'uni2', 'daniel', 'radio', 'daniel', 'daniel', 'daniel']
MSG = ['msg', 'emily', 'emily']   # textos entre aspas: aviso anonimo, mensagens da Emily

txt = open('roteiro_pt-BR.txt').read().strip()
S = []; di = 0; mi = 0
for par in [p.strip() for p in txt.split('\n\n') if p.strip()]:
    if par.startswith('—'):
        who = DIAL[di]; di += 1
        parts = [x.strip() for x in par.split('—') if x.strip()]
        for k, ptxt in enumerate(parts):
            sp = who if k % 2 == 0 else 'narr'
            for t in ptxt.split(): S.append([t, sp])
    else:
        # mensagens entre aspas
        segs = re.split(r'("[^"]*")', par)
        for sg in segs:
            if not sg.strip(): continue
            sp = 'narr'
            if sg.startswith('"'): sp = MSG[mi]; mi += 1; sg = sg.strip('"')
            for t in sg.split(): S.append([t, sp])
assert di == len(DIAL) and mi == len(MSG), (di, mi)
S = [s for s in S if nrm(s[0])]

T = json.load(open('audio/transcricao.json')); WP = [w for s in T['seg'] for w in s['w'] if nrm(w[0])]
w = wave.open('audio/narracao.wav'); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
DUR = len(a) / sr
sm = difflib.SequenceMatcher(None, [nrm(t) for t, _ in S], [nrm(x[0]) for x in WP], autojunk=False)
tm = [None] * len(S)
for blk in sm.get_matching_blocks():
    for j in range(blk.size): x = WP[blk.b + j]; tm[blk.a + j] = [x[1], x[2]]
miss = [S[i][0] for i, t in enumerate(tm) if t is None]
idx = [i for i, t in enumerate(tm) if t]
for i in range(len(S)):
    if tm[i] is None:
        p = max([j for j in idx if j < i], default=None); n = min([j for j in idx if j > i], default=None)
        t0 = tm[p][1] if p is not None else 0; t1 = tm[n][0] if n is not None else DUR
        cnt = (n if n is not None else len(S)) - (p if p is not None else -1); kk = i - (p if p is not None else -1)
        tm[i] = [t0 + (t1 - t0) * (kk - 1) / cnt, t0 + (t1 - t0) * kk / cnt]
print('palavras do roteiro', len(S), '| reconhecidas', len(WP), '| sem par', miss)

# silencio real (10 ms)
h10 = int(sr * .01); e10 = np.array([np.sqrt(np.mean(a[i*h10:(i+1)*h10]**2)) for i in range(len(a) // h10)])
db = 20 * np.log10(e10 + 1e-9); SIL = db < np.percentile(db, 95) - 36
def quiet_mid(t0, t1):
    """meio do maior trecho de silencio entre t0 e t1 (ou o ponto mais baixo); devolve (tempo, duracao do silencio)"""
    i0, i1 = int(t0 * 100), max(int(t0 * 100) + 1, int(t1 * 100))
    best = None; i = i0
    while i < i1:
        if SIL[i]:
            j = i
            while j + 1 < len(SIL) and SIL[j + 1]: j += 1
            run = (i, j)
            if best is None or run[1] - run[0] > best[1] - best[0]: best = run
            i = j + 1
        else: i += 1
    if best: return (best[0] + best[1] + 1) / 200, (best[1] - best[0] + 1) / 100
    k = i0 + int(np.argmin(db[i0:i1 + 1])); return k / 100, 0.

# corte possivel depois de cada palavra
cuts = []
for i in range(len(S) - 1):
    t, sil = quiet_mid(tm[i][1] - .06, tm[i + 1][0] + .06)
    cuts.append((i, t, sil, S[i][0][-1] in '.?!', S[i][0][-1] in ',:;…', S[i][1] != S[i + 1][1]))
MAX = 4.0
blocks = []; start = 0.0; si = 0
while si < len(S):
    if tm[-1][1] + .3 - start <= MAX:
        blocks.append([round(start, 3), round(DUR, 3), si, len(S) - 1]); break
    best = None
    for (i, t, sil, end, com, spk) in cuts:
        if i < si: continue
        if t - start > MAX: break
        sc = sil * 3 + (1.6 if end else .6 if com else 0) + (1.2 if spk else 0) + (t - start) * .25
        if t - start < 1.1: sc -= 3
        if best is None or sc >= best[0]: best = (sc, i, t)
    _, i, t = best
    blocks.append([round(start, 3), round(t, 3), si, i]); start = t; si = i + 1
B = [[b[0], b[1], ' '.join(S[j][0] for j in range(b[2], b[3] + 1))] for b in blocks]
json.dump(B, open('blocos.json', 'w'), ensure_ascii=False, indent=0)
json.dump([[S[i][0], round(tm[i][0], 3), round(tm[i][1], 3), S[i][1]] for i in range(len(S))], open('audio/tokens.json', 'w'), ensure_ascii=False)
# trechos por falante: corta no silencio entre a ultima palavra de um e a primeira do proximo
V = []; cur = [0.0, None, S[0][1]]
for (i, t, sil, end, com, spk) in cuts:
    if spk: cur[1] = t; V.append(cur); cur = [t, None, S[i + 1][1]]
cur[1] = DUR; V.append(cur)
json.dump([[round(x[0], 3), round(x[1], 3), x[2]] for x in V], open('audio/vozes.json', 'w'))
for k, b in enumerate(B): print(k + 1, b[0], b[1], round(b[1] - b[0], 2), b[2])
print(len(B), 'blocos; maior', round(max(b[1] - b[0] for b in B), 2), '| trechos de voz', len(V), {s: round(sum(x[1] - x[0] for x in V if x[2] == s), 1) for s in set(x[2] for x in V)})
