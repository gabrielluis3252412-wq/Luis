# Audio do Short vertical (tools/short.js + engine/short.js): monta o som pela mesma lista de edicao (SH_EDL, no tempo
# do episodio) a partir das partes separadas do audio.py (voz, trilha, efeitos e ambiente) e poe por cima os efeitos da
# edicao do Short: "whoosh" e baque nos zooms rapidos das piadas, estalo quando o dia da seca troca, "whoosh" nas
# etiquetas dos personagens e, na cartela final ("SERA QUE A CHUVA VEM?"), um trovao distante.
# Antes: STEMS=1 /opt/zv/bin/python audio.py   (gera audio/stem_voz.wav, stem_trilha.wav, stem_efeitos.wav, stem_ambiente.wav)
# Uso:   /opt/zv/bin/python tools/short_audio.py   -> audio/short.wav (estereo, 44,1 kHz)
import json, re, os, sys
import numpy as np, soundfile as sf
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); sys.path.insert(0, 'tools')
from sfx import *
from sfx_ne import trovao

src = open('engine/short.js').read()
EDL = json.loads(re.search(r'^const SH_EDL = (.*);\s*$', src, re.M).group(1))
CRASH = json.loads(re.sub(r'(?<![\d])\.(\d)', r'0.\1', re.search(r'^const SH_CRASH = (\[.*?\]\]);', src, re.M | re.S).group(1).replace('\n', '')))
TAGS = [float(x) for x in re.findall(r"\[\[?([\d.]+), [\d.]+, '[A-ZÀ-Ú ]+'", re.search(r'^const TAGS = (.*?);$', src, re.M | re.S).group(1))]
D = open('engine/data.js').read()
GAPS = json.loads(re.search(r'^const GAPS=(.*);$', D, re.M).group(1))
def tau(T): return T + sum(d for a, d, _ in GAPS if a <= T)   # tempo da voz -> episodio (o mesmo tinv() do engine)

ST = {k: sf.read(f'audio/stem_{k}.wav', dtype='float32')[0] for k in ('voz', 'trilha', 'efeitos', 'ambiente')}
# linha do tempo do Short (a mesma conta do engine/short.js)
items, t = [], 0.0
for i, e in enumerate(EDL):
    d = e[2] - e[1] if e[0] == 'c' else e[2] if e[0] == 'frz' else e[3] if e[0] == 'rew' else e[1]
    items.append(dict(k=e[0], e=e, i=i, t0=t, d=d)); t += d
DUR = t; N = int(round(DUR * SR)) + SR
def at_short(tt):   # instante tau do episodio -> instante do Short (no primeiro trecho que o contem)
    for it in items:
        if it['k'] == 'c' and it['e'][1] - 1e-3 <= tt <= it['e'][2]: return it['t0'] + tt - it['e'][1]
    return None

# ================= as partes do episodio, trecho a trecho, com cruzamentos curtos =================
L = {k: np.zeros(N + SR, np.float32) for k in ST}
XF = {'voz': .012, 'efeitos': .012, 'trilha': .06, 'ambiente': .06}
for it in items:
    if it['k'] != 'c': continue
    a, b = it['e'][1], it['e'][2]; o = int(round(it['t0'] * SR))
    for k, x in ST.items():
        f = int(XF[k] * SR); s0 = int(round(a * SR)); n = int(round(b * SR)) - s0
        seg = x[max(0, s0 - f):s0 + n + f].copy()
        if s0 - f < 0: seg = np.pad(seg, (f - s0, 0))
        r = np.linspace(0, 1, 2 * f, dtype=np.float32); seg[:2 * f] *= r; seg[-2 * f:] *= r[::-1]   # entra e sai cruzando com o vizinho
        L[k][max(0, o - f):o - f + len(seg)] += seg[max(0, f - o):]
voz, trilha, efe, amb = L['voz'], L['trilha'], L['efeitos'], L['ambiente']
fx = np.zeros(N + SR, np.float32); mus = np.zeros(N + SR, np.float32)

# ================= efeitos da edicao do Short =================
def put(buf, ts, s, g=1.0):
    if ts is not None: add(buf, ts, s, g)
it = {x['i']: x for x in items}
# comeco: o titulo entra com um "whoosh" e um estalo
put(fx, 0.0, whoosh(.3), .3); put(fx, .12, pop(), .35)
# zooms rapidos: ar subindo antes e um baque grave na palavra
for T, z, s, f in CRASH:
    ts = at_short(tau(T))
    if ts is None: continue
    put(fx, ts - .16, whoosh(.2, up=True), .35 + .2 * s)
    if z >= 1.15: put(fx, ts - .02, hit(.7), .25 + .25 * (z - 1) / .35)
# o dia da seca troca a cada trecho: estalo do selo
for x in items:
    if x['k'] == 'c' and x['i'] > 0: put(fx, x['t0'] + .03, pop(), .3)
# identificacao dos personagens: "whoosh" curto quando a etiqueta entra
for T in TAGS: put(fx, at_short(tau(T)), whoosh(.25), .22)
# final: a cartela com a pergunta e um trovao longe (a chuva vem? sem mostrar)
CARD = items[-1]['t0']; put(fx, CARD - .3, riser(.3), .25); add(fx, CARD + .05, trovao(4.0, 3), .5)

# ================= mistura =================
out = voz * 1.0 + trilha * 1.3 + efe * 1.0 + amb * .9 + fx * .5 + mus * .21
out = out[:int(round(DUR * SR))]
f = int(.6 * SR); out[-f:] *= np.linspace(1, 0, f)
pk = np.max(np.abs(out)); print('pico %.2f' % pk); out = out / max(1, pk / .97)
st = np.stack([out, out], 1)
sf.write('audio/short.wav', st, SR, subtype='PCM_16'); print('audio/short.wav %.2f s (%d trechos)' % (len(out) / SR, sum(1 for x in items if x['k'] == 'c')))
