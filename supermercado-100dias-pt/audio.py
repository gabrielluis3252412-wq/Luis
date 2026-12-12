# Som do episodio: voz (com as pausas), trilha original sintetizada, efeitos de comedia e ambiente.
# Uso: /opt/zv/bin/python audio.py [inicio fim]   (tempo do episodio, em s; sem argumentos = episodio inteiro)
#      -> audio/mix_final.wav (ou audio/mix_trecho.wav com intervalo). O volume final (-14 LUFS) e feito no ffmpeg.
import json, sys, os, re, numpy as np, soundfile as sf
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, 'tools')
from sfx import *
D = open('engine/data.js').read()
J = lambda k: json.loads(re.search(r'^const ' + k + r'=(.*);$', D, re.M).group(1))
GAPS, LINES, CAPW = J('GAPS'), J('LINES'), J('CAPW')
LT = lambda n: LINES[n][0]; LE = lambda n: LINES[n][1]
def tau(T, after=False): return T + sum(d for a, d, _ in GAPS if a < T or (after and a == T))   # tempo da voz -> episodio
GS = {g: tau(a) for a, d, g in GAPS}; GD = {g: d for a, d, g in GAPS}
def wtt(w, near):
    n = lambda s: re.sub(r'[^a-z0-9]', '', s.lower().replace('é', 'e').replace('ê', 'e').replace('á', 'a').replace('ú', 'u').replace('ç', 'c').replace('ã', 'a'))
    c = [x for x in CAPW if n(x[0]) == n(w)]; return min(c, key=lambda x: abs(x[1] - near))[1] if c else near
v, sr = sf.read('audio/narracao.wav'); assert sr == SR
DUR = len(v) / SR + sum(d for a, d, _ in GAPS); N = int(DUR * SR) + SR
A0, A1 = (float(sys.argv[1]), float(sys.argv[2])) if len(sys.argv) > 2 else (0, DUR)
# ---- voz: silencio nas pausas ----
voice = np.zeros(N); pos = 0; last = 0
for a, d, g in sorted(GAPS):
    i0, i1 = int(last * SR), int(a * SR); voice[pos:pos + i1 - i0] = v[i0:i1]; pos += i1 - i0 + int(d * SR); last = a
voice[pos:pos + len(v) - int(last * SR)] = v[int(last * SR):]
voice = filt(voice, lo=70) if A1 - A0 > DUR - 1 else voice
mus = np.zeros(N); fx = np.zeros(N); amb = np.zeros(N)
P = lambda buf, T, s, g=1.0: add(buf, tau(T), s, g)   # evento no tempo da voz
# =============== DIA 1 ===============
s = GS['g_dia1']
add(fx, s + .02, whoosh(.45), .55); add(fx, s + .4, stamp(), 1.0); add(fx, s + .72, pop(), .6); add(fx, s + 1.25, whoosh(.5), .35)
comedy(mus, s + .42, tau(LT(43)) - .3, 1.0)
add(amb, s, room(tau(LE(44)) + 2 - s), 1.0)
for k, T0 in enumerate(np.arange(LT(35) + 1.5, LE(42), 6.5)): P(amb, T0, growl(1.8, .8 + .1 * (k % 3)), .07)   # zumbis la fora, ao longe
P(fx, wtt('vacina', 175) + .02, pop(), .45)
P(fx, LT(39) + .15, gulp(), .5)
CEM = wtt('CEM', 194.1); P(fx, CEM - .26, whoosh(.28, up=True), .7); P(fx, CEM - .02, hit(), .85)
INF = wtt('infectados', 203.3); P(fx, INF + .2, glassbang(), 1.0); P(fx, INF + .25, growl(1.4, 1.1), .25)
romance(mus, tau(LT(43)) - .2, GS['g_scratch'], 1.0)
for T0 in np.arange(LT(43) + .4, GAPS[[g for a, d, g in GAPS].index('g_scratch')][0], 1.35): P(fx, T0, chime(84 + int(T0 * 7) % 5), .12)
add(fx, GS['g_scratch'], scratch(), .9)
add(fx, GS['g_fim44'] + .1, crickets(1.6), .35)
# corta a musica no disco arranhado
i = int(GS['g_scratch'] * SR); mus[i:] *= 0
# ---- mistura: a musica abaixa embaixo da voz ----
k = int(.12 * SR); ve = np.convolve(np.abs(voice), np.ones(k) / k, mode='same'); duck = 1 - .55 * np.clip(ve / .05, 0, 1)
duck = np.convolve(duck, np.ones(int(.2 * SR)) / int(.2 * SR), mode='same')
mix = voice * 1.0 + mus * .17 * duck + fx * .5 + amb * .6
i0, i1 = int(A0 * SR), int(A1 * SR); out = mix[i0:i1]
pk = np.max(np.abs(out)); out = out / pk * .89 if pk > .89 else out
name = 'audio/mix_final.wav' if len(sys.argv) <= 2 else 'audio/mix_trecho.wav'
sf.write(name, out, SR, subtype='PCM_16'); print(name, '%.2f s' % ((i1 - i0) / SR))
