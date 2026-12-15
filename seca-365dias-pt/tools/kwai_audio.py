# Audio da versao do Kwai (engine/kwai.js, ate 5 min): monta o som pela lista de edicao (SH_EDL, no tempo do episodio)
# a partir das partes separadas do audio.py (voz, trilha, efeitos e ambiente), como o tools/short_audio.py, com duas
# diferencas: a trilha e o ambiente cruzam devagar nos cortes (0,3 s, potencia constante), porque sao 23 trechos e a
# musica nao pode pular a cada corte; e o estalo do selo so toca quando o dia da seca muda. Por cima: "whoosh" e baque
# nos zooms rapidos das piadas, "whoosh" nas etiquetas dos personagens e na passagem do gancho para o Dia 1, e um
# estalo quando entra o convite "SIGA PARA MAIS!" no fim.
# Antes: STEMS=1 /opt/zv/bin/python audio.py   (gera audio/stem_voz.wav, stem_trilha.wav, stem_efeitos.wav, stem_ambiente.wav)
# Uso:   /opt/zv/bin/python tools/kwai_audio.py   -> audio/kwai.wav (estereo, 44,1 kHz)
import json, re, os, sys
import numpy as np, soundfile as sf
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); sys.path.insert(0, 'tools')
from sfx import *

src = open('engine/kwai.js').read()
EDL = json.loads(re.search(r'^const SH_EDL = (.*);\s*$', src, re.M).group(1))
CRASH = json.loads(re.sub(r'(?<![\d])\.(\d)', r'0.\1', re.search(r'^const SH_CRASH = (\[.*?\]\]);', src, re.M | re.S).group(1).replace('\n', '')))
TAGS = [float(x) for x in re.findall(r"\[\[?([\d.]+), [\d.]+, '[A-ZÀ-Ú ]+'", re.search(r'^const TAGS = (.*?);$', src, re.M | re.S).group(1))]
DAYS = json.loads(re.search(r'^const SH_DAYS = (\[.*?\]);', src, re.M).group(1))
CTA = float(re.search(r'^const KW_CTA = ([\d.]+);', src, re.M).group(1))
D = open('engine/data.js').read()
GAPS = json.loads(re.search(r'^const GAPS=(.*);$', D, re.M).group(1))
def tau(T): return T + sum(d for a, d, _ in GAPS if a <= T)   # tempo da voz -> episodio (o mesmo tinv() do engine)

ST = {}
for k in ('voz', 'trilha', 'efeitos', 'ambiente'):
    x = sf.read(f'audio/stem_{k}.wav', dtype='float32')[0]; ST[k] = x.mean(1) if x.ndim > 1 else x
items, t = [], 0.0
for i, e in enumerate(EDL):
    d = e[2] - e[1]; items.append(dict(i=i, a=e[1], b=e[2], t0=t, d=d)); t += d
DUR = t; N = int(round(DUR * SR)) + SR
def at_kw(tt):   # instante tau do episodio -> instante da versao do Kwai (no trecho que o contem)
    for it in items:
        if it['a'] - 1e-3 <= tt <= it['b']: return it['t0'] + tt - it['a']
    return None

# ================= as partes do episodio, trecho a trecho =================
L = {k: np.zeros(N + SR, np.float32) for k in ST}
XF = {'voz': .012, 'efeitos': .02, 'trilha': .3, 'ambiente': .3}   # meia duracao do cruzamento em cada corte
for it in items:
    o = int(round(it['t0'] * SR)); first, last = it['i'] == 0, it['i'] == len(items) - 1
    for k, x in ST.items():
        f = int(XF[k] * SR); s0 = int(round(it['a'] * SR)); n = int(round(it['b'] * SR)) - s0
        seg = x[max(0, s0 - f):s0 + n + f].copy()
        if s0 - f < 0: seg = np.pad(seg, (f - s0, 0))
        if len(seg) < n + 2 * f: seg = np.pad(seg, (0, n + 2 * f - len(seg)))
        u = np.linspace(0, 1, 2 * f, dtype=np.float32)
        r = np.sin(u * np.pi / 2) if k in ('trilha', 'ambiente') else u   # musica: potencia constante; voz: linear curto
        if not first: seg[:2 * f] *= r
        if not last: seg[-2 * f:] *= r[::-1]
        a0 = o - f; L[k][max(0, a0):a0 + len(seg)] += seg[max(0, -a0):]
voz, trilha, efe, amb = L['voz'], L['trilha'], L['efeitos'], L['ambiente']
fx = np.zeros(N + SR, np.float32)

# ================= efeitos da edicao =================
def put(buf, ts, s, g=1.0):
    if ts is not None: add(buf, ts, s, g)
put(fx, 0.0, whoosh(.3), .25)
# zooms rapidos: ar subindo antes e um baque grave na palavra
for T, z, s, f in CRASH:
    ts = at_kw(tau(T))
    if ts is None: continue
    put(fx, ts - .16, whoosh(.2, up=True), .35 + .2 * s)
    if z >= 1.15: put(fx, ts - .02, hit(.7), .25 + .25 * (z - 1) / .35)
# selo do dia: estalo so quando o dia muda; do gancho para o Dia 1, um "whoosh" de passagem
for x in items:
    i = x['i']
    if i == 0: continue
    if DAYS[i - 1] is None: put(fx, x['t0'] - .18, whoosh(.35), .4)
    if DAYS[i] != DAYS[i - 1]: put(fx, x['t0'] + .03, pop(), .3)
for T in TAGS: put(fx, at_kw(tau(T)), whoosh(.25), .22)
put(fx, DUR - CTA, pop(), .3)

# ================= mistura =================
out = voz * 1.0 + trilha * 1.3 + efe * 1.0 + amb * .9 + fx * .5
out = out[:int(round(DUR * SR))]
f = int(.6 * SR); out[-f:] *= np.linspace(1, 0, f)
pk = np.max(np.abs(out)); print('pico %.2f' % pk); out = out / max(1, pk / .97)
sf.write('audio/kwai.wav', np.stack([out, out], 1), SR, subtype='PCM_16')
print('audio/kwai.wav %.2f s (%d trechos)' % (len(out) / SR, len(items)))
