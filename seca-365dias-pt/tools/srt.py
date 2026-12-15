# Legendas (.srt) para o YouTube no tempo do episodio (voz + pausas sem narracao).
# Uso: python3 tools/srt.py -> out/seca-365dias_pt-BR.srt e out/seca-365dias_en.srt
# O portugues sai das palavras com tempo (CAPW do engine/data.js); o ingles, de legendas_en.json (uma frase por fala),
# com o tempo de cada pedaco igual ao do pedaco em portugues quando os dois tem o mesmo numero de pedacos.
import json, os, re
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
S = open(os.path.join(D, 'engine', 'data.js')).read()
J = lambda k: json.loads(re.search(r'^const ' + k + r'=(.*);$', S, re.M).group(1))
GAPS, LINES, CAPW = J('GAPS'), J('LINES'), J('CAPW')
EN = json.load(open(os.path.join(D, 'legendas_en.json'))); assert len(EN) == len(LINES)
def tau(T, after=False): return T + sum(d for a, d, _ in GAPS if a < T or (after and a == T))
GS, _o = {}, 0
for a, d, g in GAPS: GS[g] = a + _o; _o += d   # mesma ordem do motor
def ts(t): ms = int(round(t * 1000)); return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'
def split2(txt, n=42):   # no maximo duas linhas
    if len(txt) <= n: return txt
    w = txt.split(); best = min(range(1, len(w)), key=lambda i: abs(len(' '.join(w[:i])) - len(' '.join(w[i:]))))
    return ' '.join(w[:best]) + '\n' + ' '.join(w[best:])
END = re.compile(r'[.!?…]["”]?$')
def chunks_pt(ws, mx=80):   # palavras [w, t0, t1] -> pedacos [[t0, t1, texto]]
    out, cur = [], []
    for i, w in enumerate(ws):
        cur.append(w); txt = ' '.join(x[0] for x in cur)
        nxt = ' '.join(x[0] for x in cur + ws[i + 1:i + 2]); rest = len(' '.join(x[0] for x in ws[i + 1:]))
        if i == len(ws) - 1 or (END.search(w[0]) and len(txt) >= 22 and rest >= 12) or len(nxt) > mx or (w[0].endswith(',') and len(txt) >= 50 and rest >= 22):
            out.append([cur[0][1], cur[-1][2], txt]); cur = []
    return out
def chunks_en(txt, k, mx=84):   # frase em ingles -> k pedacos (se der) respeitando o fim das frases
    sents = re.findall(r'[^.!?…]+(?:\.\.\.|[.!?…]+)["”]?|[^.!?…]+$', txt); sents = [s.strip() for s in sents if s.strip()]
    parts = []
    for s in sents:   # frase longa demais: corta na virgula ou no meio
        while len(s) > mx:
            cut = s.rfind(', ', 0, mx); cut = cut + 1 if cut > 20 else s.rfind(' ', 0, mx)
            parts.append(s[:cut].strip()); s = s[cut:].strip()
        parts.append(s)
    while len(parts) > max(k, 1):   # junta os pedacos vizinhos mais curtos
        j = min(range(len(parts) - 1), key=lambda i: len(parts[i]) + len(parts[i + 1]))
        if len(parts[j]) + len(parts[j + 1]) + 1 > mx and len(parts) <= k + 2: break
        parts[j:j + 2] = [parts[j] + ' ' + parts[j + 1]]
    return parts
cues = {'pt-BR': [], 'en': []}
def put(n, Tf=None, win=None):
    a, b = LINES[n][0], LINES[n][1]
    if win: a, b = max(a, win[0]), min(b, win[1])
    ws = [w for w in CAPW if w[1] >= a - .05 and w[2] <= b + .05]
    if not ws: return
    pt = chunks_pt(ws)
    en = chunks_en(EN[n], len(pt))
    T = Tf or tau
    for t0, t1, txt in pt: cues['pt-BR'].append([T(t0, True), T(t1), txt])
    # tempo de cada pedaco em ingles: a mesma fracao do texto em portugues, medida nas palavras com tempo
    cum, c = [], 0
    for w in ws: cum.append((c, w[1])); c += len(w[0]) + 1; cum.append((c - 1, w[2]))
    def at(fr):
        x = fr * c
        for (c0, t0), (c1, t1) in zip(cum, cum[1:]):
            if c0 <= x <= c1: return t0 + (t1 - t0) * ((x - c0) / (c1 - c0) if c1 > c0 else 0)
        return cum[-1][1]
    tot = sum(len(x) + 1 for x in en); acc = 0; tt = []
    for x in en: tt.append((at(acc / tot), at((acc + len(x) + 1) / tot))); acc += len(x) + 1
    for (t0, t1), txt in zip(tt, en): cues['en'].append([T(t0, True), T(t1), txt])
for n in range(len(LINES)): put(n)
# previa (engine/abertura.js): os cortes com 'voz' repetem falas do episodio
AB = open(os.path.join(D, 'engine', 'abertura.js')).read(); TA = float(re.search(r'const TITLE_AT = ([\d.]+)', AB).group(1))
CO = [(float(x), r, l) for x, r, l in re.findall(r"^\s*\[([\d.]+),\s*\{ ref: ([^,]+),(.*)$", AB, re.M)]
for i, (x, r, l) in enumerate(CO):
    m = re.search(r'LT\((\d+)\) - ([\d.]+)', r)
    if not m or 'voz: 1' not in l: continue
    n = int(m.group(1)); src = LINES[n][0] - float(m.group(2)); dur = (CO[i + 1][0] if i + 1 < len(CO) else TA) - x
    put(n, lambda t, after=False, x=x, src=src: GS['g_cold'] + x + (t - src), (src, src + dur))
os.makedirs(os.path.join(D, 'out'), exist_ok=True)
CP = os.path.join(D, 'corte.json')   # trecho tirado da versao publicada (ver o corte.json)
CORTE = json.load(open(CP)) if os.path.exists(CP) else None
for lang, cc in cues.items():
    cc.sort()
    for i in range(len(cc)): cc[i][1] = max(cc[i][1] + .25, cc[i][0] + 1.0)   # fica um pouco mais na tela
    for i in range(len(cc) - 1): cc[i][1] = min(cc[i][1], cc[i + 1][0] - .02)
    if CORTE:
        ca, cb = CORTE['quadros'][0] / CORTE['fps'], CORTE['quadros'][1] / CORTE['fps']
        cc[:] = [[a, min(b, ca), t] if a < ca else [a - (cb - ca), b - (cb - ca), t] for a, b, t in cc if not ca <= a < cb]
    with open(os.path.join(D, 'out', f'seca-365dias_{lang}.srt'), 'w') as f:
        for i, (a, b, t) in enumerate(cc, 1): f.write(f'{i}\n{ts(a)} --> {ts(b)}\n{split2(t)}\n\n')
    print('ok', lang, len(cc), 'legendas, ultima em', ts(cc[-1][1]))
