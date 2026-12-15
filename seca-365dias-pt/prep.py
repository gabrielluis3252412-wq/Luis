# 365 dias sem chuva: monta engine/data.js a partir da voz ja montada (montar.py).
# Entradas: audio/narracao.wav, audio/linhas.json ([n, quem, cena, texto, ini, fim]), audio/transcricao.json (palavras do
#           Whisper por fala), gaps.json ([id, ancora, duracao]), plates/*.json (cameras dos cenarios)
# Ancoras das pausas: "L41" = no silencio logo antes da fala 41; "E43" = logo depois da fala 43; "end" = no fim.
# Saida: engine/data.js com
#   ENV    envelope da voz a 30 fps (boca)          WORDS  palavras do Whisper [w, ini, fim]
#   CAPW   palavras do ROTEIRO com tempo [w, ini, fim, quem] (legenda com a grafia certa: xuxu, tá, pro...)
#   LINES  [ini, fim, texto, quem, cena] por fala    BLOCKS = LINES (um gesto de fala por fala)
#   VOZ    [ini, fim, personagem]                   GAPS   [instante na voz, duracao, id]
import json, wave, os, glob, re, difflib, unicodedata, numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
QUEM = {'gabriel': 'gabriel', 'lucia': 'lucia', 'ze': 'ze', 'antonio': 'antonio', 'reporter': 'reporter', 'morador': 'morador', 'comerciante': 'comerciante', 'narr': 'narr'}
L = json.load(open('audio/linhas.json')); SEG = json.load(open('audio/transcricao.json'))['seg']
w = wave.open('audio/narracao.wav'); sr = w.getframerate(); nch = w.getnchannels()
a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
if nch > 1: a = a.reshape(-1, nch).mean(1)
DURA = len(a) / sr
k = sr // 30; fr = [float(np.sqrt(np.mean(a[j*k:(j+1)*k]**2))) for j in range(len(a)//k)]
m = np.percentile(fr, 97) or 1; ENV = [round(min(1, x / m), 3) for x in fr]

def nrm(s): s = unicodedata.normalize('NFD', s.lower()); return re.sub(r'[^a-z0-9]', '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))
# palavras do roteiro com tempo: alinha os tokens do texto com as palavras do Whisper da mesma fala
segs = {nrm(s['t']): s for s in SEG}
CAPW, WORDS, LINES, VOZ = [], [], [], []
for n, q, cena, txt, t0, t1 in L:
    sp = QUEM.get(q, q); LINES.append([round(t0, 3), round(t1, 3), txt, sp, cena]); VOZ.append([round(t0, 3), round(t1, 3), sp])
    s = segs.get(nrm(txt)); ww = [x for x in (s['w'] if s else []) if t0 - 2.2 <= x[1] <= t1 + .3]
    WORDS += ww
    tk = txt.split(); A = [nrm(x) for x in tk]; B = [nrm(x[0]) for x in ww]
    tm = [None] * len(tk)
    for blk in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
        for i in range(blk.size): tm[blk.a + i] = (ww[blk.b + i][1], ww[blk.b + i][2])
    # tokens sem par: tempo dividido entre os vizinhos com par (pelo numero de letras)
    i = 0
    while i < len(tk):
        if tm[i]: i += 1; continue
        j = i
        while j < len(tk) and not tm[j]: j += 1
        a0 = tm[i - 1][1] if i > 0 else t0; b0 = tm[j][0] if j < len(tk) else t1
        if b0 <= a0: b0 = a0 + .12 * (j - i)
        tot = sum(max(1, len(nrm(x))) for x in tk[i:j]); c = a0
        for kk in range(i, j): d = (b0 - a0) * max(1, len(nrm(tk[kk]))) / tot; tm[kk] = (c, c + d); c += d
        i = j
    for x, (u, v) in zip(tk, tm): CAPW.append([x, round(u, 3), round(v, 3), sp])

# pausas sem fala: no meio do silencio entre duas falas
GJ = json.load(open('gaps.json')) if os.path.exists('gaps.json') else []
GAPS = []
for gid, anc, d in GJ:
    if anc == 0: GAPS.append([0.0, d, gid]); continue
    if anc == 'end': GAPS.append([round(DURA, 3), d, gid]); continue
    n = int(anc[1:])
    if anc[0] == 'L': c = (L[n - 1][5] + L[n][4]) / 2 if n > 0 else 0
    else: c = (L[n][5] + L[n + 1][4]) / 2 if n + 1 < len(L) else DURA
    GAPS.append([round(c, 3), d, gid])
GAPS.sort(key=lambda g: g[0])
cams = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob('plates/*.json') if not f.endswith('ground.json')}
DUR = round(DURA + sum(g[1] for g in GAPS), 3)
J = lambda x: json.dumps(x, ensure_ascii=False)
open('engine/data.js', 'w').write('const ENV=' + J(ENV) + ';\nconst WORDS=' + J(WORDS) + ';\nconst CAPW=' + J(CAPW) + ';\nconst LINES=' + J(LINES)
  + ';\nconst BLOCKS=LINES;\nconst DUR=' + str(DUR) + ';\nconst DURA=' + str(round(DURA, 3)) + ';\nconst GAPS=' + J(GAPS)
  + ';\nconst WARP=[[0,0],[10000,10000]];\nconst VOZ=' + J(VOZ) + ';\nconst PLCAM=' + J(cams) + ';\n')
print('data.js ok | falas %d | palavras %d | voz %.2f s | pausas %.1f s | episodio %.2f s (%d:%05.2f)' % (len(LINES), len(CAPW), DURA, sum(g[1] for g in GAPS), DUR, DUR // 60, DUR % 60))
