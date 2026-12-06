# Trilha sonora do episodio 1: efeitos sintetizados, ambiencias e trilha original, mixados SOB a narracao.
# Vozes: falas do Arthur com tom mais grave e as linhas do bilhete da Emily com tom mais agudo (separacao de personagens).
# Saida: audio/mix_final.wav (estereo, 44.1 kHz). Rodar com o python que tem librosa (/opt/zv/bin/python).
import numpy as np, wave, json, os, librosa
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
rng = np.random.default_rng(11)
B = json.load(open('blocos.json')); TOTAL = B[-1][1] + .6; N = int(TOTAL * SR)
def T(d): return np.arange(int(d * SR)) / SR
def noise(n): return rng.standard_normal(n)
def filt(x, lo=None, hi=None, order=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones_like(f)
    if hi: g *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    if lo: g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    return np.fft.irfft(X * g, len(x))
def norm(x, p=1.0): m = np.max(np.abs(x)); return x / m * p if m > 0 else x
def dec(n, k): return np.exp(-np.linspace(0, k, n))
def bell(n): return np.sin(np.linspace(0, np.pi, n))
def osc(f, d, kind='sin'):
    t = T(d); f = np.broadcast_to(f, t.shape); p = 2 * np.pi * np.cumsum(f) / SR
    if kind == 'sin': return np.sin(p)
    if kind == 'saw': return 2 * ((p / (2 * np.pi)) % 1) - 1
    if kind == 'tri': return 2 * np.abs(2 * ((p / (2 * np.pi)) % 1) - 1) - 1
def reverb(x, d=1.6, mix=.3, hi=5000):
    n = int(d * SR); ir = filt(noise(n) * np.exp(-np.linspace(0, 7, n)), hi=hi)
    L = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L); y = norm(y, np.max(np.abs(x)) * .9)
    out = np.zeros(L); out[:len(x)] += x * (1 - mix); out += y * mix; return out
def pad(x, n): return x[:n] if len(x) >= n else np.pad(x, (0, n - len(x)))

# ---------------- EFEITOS ----------------
def whoosh(d=.6):
    n = int(d * SR); w = np.linspace(0, 1, n); return norm((filt(noise(n), lo=200, hi=1500) * (1 - w) + filt(noise(n), lo=700, hi=5000) * w) * bell(n) ** 1.5, .8)
def boom(d=3.0):
    n = int(d * SR); sub = osc(48 * np.exp(-np.linspace(0, 1.2, n)) + 22, d) * dec(n, 2.6)
    return norm(reverb(sub * 1.4 + filt(noise(n), hi=900) * dec(n, 9) * .7 + filt(noise(n), lo=3000) * dec(n, 40) * .25, 2.4, .4), 1)
def hit():
    d = 1.6; n = int(d * SR); return norm(reverb(osc(60 * np.exp(-np.linspace(0, 2, n)) + 30, d) * dec(n, 5) + filt(noise(n), hi=2000) * dec(n, 20) * .8, 1.4, .3), 1)
def explosion():
    d = 4.0; n = int(d * SR); x = filt(noise(n), hi=500) * dec(n, 3) * 1.3 + osc(40 * np.exp(-np.linspace(0, 1, n)) + 20, d) * dec(n, 2) + filt(noise(n), lo=1500, hi=5000) * dec(n, 14) * .3
    return norm(reverb(x, 3, .45, 2500), 1)
def knock():
    d = .5; n = int(d * SR); x = np.zeros(n)
    for k in range(3):
        L = int(.12 * SR); i = int(k * .14 * SR); s = osc(140 * np.exp(-T(.12) * 30) + 90, .12) * dec(L, 18) + filt(noise(L), lo=300, hi=2500) * dec(L, 40) * .6
        x[i:i + L] += s[:len(x[i:i + L])]
    return norm(reverb(x, .5, .2), .9)
def creak(d=1.4):
    n = int(d * SR); t = T(d); f = 180 + 120 * np.sin(2 * np.pi * .7 * t) + 40 * np.sin(2 * np.pi * 3.1 * t)
    x = osc(f, d, 'saw') * (np.sin(2 * np.pi * (25 + 10 * np.sin(2 * np.pi * .5 * t)) * t) > .3)
    return norm(filt(x, lo=300, hi=2500) * bell(n), .5)
def slam():
    d = 1.0; n = int(d * SR); return norm(reverb(osc(90 * np.exp(-T(d) * 12) + 45, d) * dec(n, 9) + filt(noise(n), hi=1500) * dec(n, 30), .9, .3), 1)
def thump():
    d = .5; n = int(d * SR); return norm(osc(70 * np.exp(-T(d) * 10) + 40, d) * dec(n, 10) + filt(noise(n), hi=400) * dec(n, 20) * .5, .9)
def glass():
    d = 2.2; n = int(d * SR); x = filt(noise(n), lo=3000) * dec(n, 6) * .6
    for k in range(40):
        L = int(.25 * SR); i = int((rng.random() ** 2) * 1.6 * SR); f = 2500 + rng.random() * 6000
        x[i:i + L] += (osc(f, .25) * dec(L, 20) * .3)[:len(x[i:i + L])]
    return norm(reverb(x + hit()[:n] * .5 if len(hit()) >= n else x, 1.2, .3), 1)
def ceramic():
    d = 1.2; n = int(d * SR); x = filt(noise(n), lo=800, hi=6000) * dec(n, 10)
    for k in range(18):
        L = int(.12 * SR); i = int(rng.random() * .7 * SR); x[i:i + L] += (filt(noise(L), lo=1500, hi=5000) * dec(L, 25) * .5)[:len(x[i:i + L])]
    return norm(x + pad(thump(), n) * .8, 1)
def growl(d=1.6, p=1.0):
    n = int(d * SR); t = T(d); f = (85 + 15 * np.sin(2 * np.pi * 2.3 * t)) * p
    x = osc(f, d, 'saw') * (.6 + .4 * np.sin(2 * np.pi * 31 * t)) + filt(noise(n), lo=200, hi=1800) * .5
    x = filt(x, lo=120, hi=1400) * bell(n) ** .6; return norm(reverb(x, .8, .25), .8)
def screech():   # grito da criatura (sintetico, nao humano)
    d = 1.2; n = int(d * SR); t = T(d); f = 700 + 500 * np.sin(np.pi * t / d) + 60 * np.sin(2 * np.pi * 40 * t)
    x = osc(f, d, 'saw') * .5 + filt(noise(n), lo=1500, hi=6000) * .6; return norm(reverb(filt(x, lo=400, hi=5000) * bell(n) ** .5, 1.2, .3), .85)
def gasp():
    d = .5; n = int(d * SR); return norm(filt(noise(n), lo=600, hi=3500) * bell(n) ** 2, .5)
def step(s=1.0):
    d = .18; n = int(d * SR); return norm(osc(110 * np.exp(-T(d) * 20) + 60, d) * dec(n, 14) * .6 + filt(noise(n), lo=400, hi=3000) * dec(n, 30), .6 * s)
def steps(d, rate=1.9, s=1.0, drag=False):
    n = int(d * SR); x = np.zeros(n); t = 0
    while t < d - .2:
        st = step(s); i = int(t * SR); x[i:i + len(st)] += st[:len(x[i:i + len(st)])]
        if drag: L = int(.35 * SR); i2 = i + int(.05 * SR); x[i2:i2 + L] += (filt(noise(L), lo=500, hi=3000) * bell(L) * .12)[:len(x[i2:i2 + L])]
        t += 1 / rate * (1 + .08 * rng.standard_normal())
    return x
def click():
    d = .06; n = int(d * SR); return norm(filt(noise(n), lo=2000) * dec(n, 40) + osc(2400, d) * dec(n, 50) * .5, .6)
def vibrate(d=1.5):
    n = int(d * SR); t = T(d); g = (np.sin(2 * np.pi * 1.4 * t) > -.2).astype(float); return norm(filt(osc(170, d, 'saw'), hi=600) * g, .7)
def ding():
    d = 1.0; n = int(d * SR); return norm(reverb((osc(1318, d) + .5 * osc(1976, d)) * dec(n, 6), .8, .3), .6)
def ring(d=2.6):
    n = int(d * SR); t = T(d); g = ((t % 1.3) < .9).astype(float) * (np.sin(2 * np.pi * 18 * t) > 0)
    return norm(reverb((osc(1046, d) + osc(1318, d)) * g * .5, 1.5, .45), .8)
def heart(d):
    n = int(d * SR); x = np.zeros(n); t = 0
    while t < d - .3:
        for o, a in ((0, 1), (.2, .7)):
            L = int(.18 * SR); i = int((t + o) * SR); s = osc(55 * np.exp(-T(.18) * 8) + 35, .18) * dec(L, 10) * a; x[i:i + L] += s[:len(x[i:i + L])]
        t += .78
    return x
def water(d):
    n = int(d * SR); x = filt(noise(n), lo=800, hi=7000) * .5 + filt(noise(n), lo=150, hi=800) * .3
    return x * (.85 + .15 * np.sin(2 * np.pi * 3 * T(d))) * np.minimum(1, T(d) / .2)
def wind(d, k=1.0):
    n = int(d * SR); t = T(d); return filt(noise(n), lo=150, hi=900) * (.5 + .5 * np.sin(2 * np.pi * .13 * t + 1)) * .3 * k
def room(d): n = int(d * SR); return filt(noise(n), lo=60, hi=300) * .1
def city(d):
    n = int(d * SR); t = T(d); return filt(noise(n), lo=80, hi=600) * .25 + filt(noise(n), lo=1000, hi=3000) * .03 * (1 + np.sin(2 * np.pi * .07 * t))
def crows(d):
    n = int(d * SR); x = np.zeros(n)
    for k in range(int(d / 2.5)):
        L = int(.25 * SR); i = int(rng.random() * max(.1, d - .3) * SR); s = filt(osc(np.linspace(900, 650, L), .25, 'saw'), lo=500, hi=2500) * bell(L) * .12; x[i:i + L] += s[:len(x[i:i + L])]
    return x
def rumble(d):
    n = int(d * SR); return filt(noise(n), hi=120) * 1.5 * np.minimum(1, T(d) / 1.0)
def echo(x, k=4, dt=.32, g=.55):
    y = np.zeros(len(x) + int(k * dt * SR) + 1)
    for i in range(k + 1): o = int(i * dt * SR); y[o:o + len(x)] += x * (g ** i)
    return y

fx = np.zeros(N); amb = np.zeros(N)
def add(buf, t, s, v=1.0):
    i = int(max(0, t) * SR); e = min(N, i + len(s)); buf[i:e] += s[:e - i] * v
def A(t0, t1, gen, v=1.0, f=.4):   # ambiencia com fades
    s = gen(t1 - t0 + f); k = int(f * SR); s[:k] *= np.linspace(0, 1, k); s[-k:] *= np.linspace(1, 0, k); add(amb, t0, s, v)

# ---- ambiencias por cena ----
A(0, 4.0, city, 1.0); A(0, 21, wind, 1.0); A(4, 21, crows, 1.0)
A(21, 28.5, room, 1.0); A(28.5, 35.4, wind, 1.1); A(28.5, 35.4, crows, 1.2)
A(35.4, 36.7, water, .5); A(36.7, 40.2, room, 1.0)
A(40.2, 59.0, wind, 1.0); A(59.0, 147.4, room, 1.0)
A(147.4, 175.3, wind, 1.0); A(175.3, 182.6, room, 1.0); A(182.6, 184.9, wind, 1.0)
A(184.9, 240.7, city, 1.0); A(184.9, 240.7, wind, .6); A(240.7, 253.7, wind, 1.0)
A(253.7, 293.5, room, 1.0); A(293.5, 326.1, wind, .9); A(308.7, 326.1, rumble, .5)
# ---- efeitos pontuais ----
S = [
 (0.0, boom(), .7), (0.4, growl(1.8, .9), .35), (3.9, whoosh(.7), .5), (5.25, boom(), .9), (5.3, explosion(), .4),
 (11.04, growl(1.5), .5), (11.2, steps(2.4, 1.3, .8, True), .5), (13.6, whoosh(.5), .35), (16.0, hit(), .3), (17.9, explosion(), .3),
 (20.9, ding(), .25), (26.0, gasp(), .4), (35.4, whoosh(.4), .2),
 (38.8, click(), .9), (39.25, click(), .9), (39.7, click(), .9), (40.2, creak(1.0), .3), (40.3, steps(1.0, 2, .9), .6), (42.2, steps(3.6, 1.9, .9), .6),
 (46.35, knock(), 1.0), (47.6, creak(1.6), .6), (57.9, steps(1.1, 2), .5), (59.0, slam(), .25),
 (61.3, hit(), .55), (62.5, whoosh(.5), .3), (64.4, whoosh(.5), .3), (64.9, growl(1.2, 1.1), .35), (66.9, growl(2.0, 1.2), .6), (68.4, screech(), .35),
 (70.8, growl(2.4, .8), .55), (74.2, whoosh(.6), .25), (77.7, explosion(), .9), (78.8, explosion(), .8), (79.9, explosion(), 1.0), (82.75, whoosh(.5), .3),
 (87.5, ding(), .2), (93.5, steps(2.6, 1.2, .6, True), .5), (94.5, growl(1.5, .9), .3), (96.9, creak(.6), .7), (97.2, creak(1.4), .5), (98.9, steps(1.0, 2.2, .7), .5),
 (103.3, glass(), 1.2), (103.3, hit(), .7), (103.4, screech(), .55), (104.8, growl(2.4, 1.0), .8), (107.8, steps(1.6, 3, .8), .6), (109.8, screech(), .7), (109.9, thump(), 1.0), (110.2, gasp(), .6),
 (111.4, whoosh(.4), .4), (112.2, whoosh(.4), .6), (112.58, ceramic(), 1.2), (112.6, hit(), .8), (112.9, growl(1.0, .7), .5), (113.6, steps(1.8, 3.2, .9), .7),
 (115.4, thump(), .4), (118.6, gasp(), .2), (133.4, steps(1.3, 3.2, .8), .6), (134.9, whoosh(.3), .3), (136.0, steps(1.1, 2.2, .8), .5),
 (138.7, growl(3.0, .7), .35), (142.2, growl(2.0, .8), .7), (143.3, screech(), .6), (144.3, steps(1.0, 2.5, .8), .5),
 (145.4, slam(), 1.0), (145.95, thump(), 1.0), (146.35, thump(), 1.0), (146.0, growl(1.2, .8), .6), (146.6, steps(.9, 4, 1.0), .7),
 (149.9, whoosh(.5), .2), (152.1, whoosh(.8), .3), (163.3, creak(.4), .2), (166.5, ding(), .3),
 (173.4, steps(1.9, 1.9, .8), .5), (175.6, creak(1.2), .45), (175.6, steps(2.0, 1.2, .5), .4), (178.9, click(), .4), (180.0, whoosh(.2), .3), (180.4, whoosh(.2), .3), (180.9, whoosh(.2), .3),
 (182.6, steps(2.3, 1.9, .7), .5), (184.9, steps(2.9, 1.9, .6), .4), (187.7, steps(3.9, 1.9, .6), .4), (191.6, steps(1.9, 1.9, .6), .4), (196.3, steps(1.6, 1.9, .6), .4),
 (199.6, steps(3.4, 1.1, 1.0, True), .9), (202.6, steps(.8, 4, .9), .7), (207.3, steps(2.9, 1.0, 1.0, True), .9), (207.5, growl(2.2, .8), .5),
 (211.3, steps(2.1, 1.8, .6), .4), (216.3, ding(), .5), (218.3, ding(), .25),
 (228.9, ring(2.8), 1.0), (228.9, vibrate(2.6), .5), (229.7, echo(ring(1.3), 5, .35, .5), .5),
 (232.4, growl(2.0, .9), .5), (233.4, growl(2.0, 1.1), .6), (234.3, screech(), .5), (235.1, steps(3.8, 2.3, 1.0, True), .9), (236.0, growl(3.0, 1.0), .8), (237.0, screech(), .6),
 (238.9, steps(3.0, 4, 1.0), .9), (240.7, steps(1.4, 4, .8), .6), (243.0, gasp(), .4), (248.3, steps(1.6, 1.9, .7), .4),
 (249.9, steps(3.6, 2.0, .7), .5), (253.2, creak(1.4), .5), (253.8, steps(1.1, 3, .7), .5), (257.8, steps(1.8, 1.9, .6), .4), (265.0, steps(1.6, 1.9, .5), .3),
 (266.9, whoosh(.3), .25), (270.2, steps(2.4, 2.6, .5), .3), (282.3, whoosh(.4), .4), (285.6, hit(), .4),
 (286.44, whoosh(.4), .4), (286.5, ring(.8), .25), (294.7, whoosh(.8), .3), (299.1, vibrate(1.6), .9), (301.0, ding(), .6),
 (305.5, hit(), .6), (311.24, whoosh(.5), .3), (312.4, ding(), .3), (312.7, ding(), .3), (316.3, rumble(3), .6), (319.3, growl(2.4, .8), .45), (320.0, growl(2.0, 1.1), .35),
 (323.56, boom(), .9), (325.0, hit(), .5), (326.08, boom(), 1.0),
]
for t, s, v in S: add(fx, t, s, v)

# ---------------- TRILHA (original, re menor) ----------------
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def note(m, d, kind='pad'):
    n = int(d * SR); t = T(d); f = hz(m)
    if kind == 'piano': return (osc(f, d) + .5 * osc(2 * f, d) + .2 * osc(3 * f, d)) * np.minimum(1, t / .003) * np.exp(-2.2 * t)
    if kind == 'bass': return filt(osc(f, d, 'saw'), hi=380) * np.minimum(1, t / .01) * np.exp(-2.5 * t)
    if kind == 'cello': return filt(sum(osc(f * dt * (1 + .003 * np.sin(2 * np.pi * 5.5 * t)), d, 'saw') for dt in (.997, 1.003)) / 2, hi=1400) * np.minimum(1, t / .35) * np.minimum(1, np.maximum(0, d - t) / .5)
    if kind == 'pad': return filt(sum(osc(f * dt, d, 'saw') for dt in (.994, 1, 1.006)) / 3, hi=1100) * np.minimum(1, t / 1.0) * np.minimum(1, np.maximum(0, d - t) / .8)
def taiko():
    d = .8; t = T(d); n = len(t); return osc(60 * np.exp(-t * 6) + 38, d) * np.exp(-t * 7) + filt(noise(n), hi=700) * np.exp(-t * 30) * .5
def tick():
    d = .04; n = int(d * SR); return filt(noise(n), lo=4000) * dec(n, 30) * .4
mus = np.zeros(N)
def P(t, s, g=1): add(mus, t, s, g)
def drone(t0, t1, ms=(38, 45), g=.3):
    for m in ms: P(t0, note(m, t1 - t0 + .8, 'pad'), g / len(ms))
def pulse(t0, t1, step=.75, m=26, g=.5):
    t = t0
    while t < t1: P(t, note(m, step * 1.2, 'bass'), g); t += step
def ticks(t0, t1, step=.5, g=.4):
    t = t0
    while t < t1: P(t, tick(), g); t += step
def drums(t0, t1, step=.36, g=.6):
    t = t0; k = 0
    while t < t1:
        P(t, taiko(), g * (1 if k % 4 == 0 else .55));
        if k % 2: P(t + step / 2, tick(), .5)
        t += step; k += 1
def piano(t0, seq, dt=.9, g=.2):
    for k, m in enumerate(seq):
        if m: P(t0 + k * dt, note(m, 2.4, 'piano'), g)
# 1) gancho e titulo
drone(0, 21, (38, 44), .35); pulse(.2, 20.6, 1.5, 26, .45); P(5.3, taiko() * 1.4, 1)
piano(8.0, [74, 0, 73, 0, 70, 0, 69, 0, 74, 0, 73], 1.1, .13)
# 2) acorda: estranheza
drone(21, 40.2, (50, 53, 57), .22); piano(21.5, [62, 65, 69, 0, 62, 64, 65, 0, 61, 0, 62, 0, 0, 57, 0, 58], .95, .14)
# 3) vizinho / porta: tensao contida
drone(40.2, 59.0, (38, 45, 46), .24); ticks(42.2, 59.0, .6, .25); pulse(45.9, 59.0, .9, 26, .35)
# 4) explicacao: misterio com pulso
drone(59.0, 85.5, (38, 41, 45), .28); pulse(59.0, 85.5, .75, 26, .4); ticks(62.5, 85.5, .375, .2)
P(61.3, taiko(), .8); P(77.2, taiko() * 1.3, 1)
drone(85.5, 93.4, (50, 53, 57), .22); piano(87.6, [69, 0, 67, 0, 65, 64, 0, 62], .7, .16)
# 5) algo la fora -> ataque
drone(93.4, 103.3, (37, 38, 44), .3); ticks(93.4, 103.3, .5, .3); pulse(96.4, 103.3, .5, 25, .45)
drums(103.3, 115.4, .33, .65); drone(103.3, 115.4, (38, 44, 50), .3); P(103.3, taiko() * 1.6, 1)
# 6) Arthur ferido: tristeza
drone(115.4, 136.0, (50, 53, 57, 62), .2); for_cello = [(115.6, 62, 4), (119.6, 60, 4), (123.6, 58, 4), (127.6, 57, 4), (131.6, 55, 4)]
for t, m, d in for_cello: P(t, note(m, d, 'cello'), .16)
piano(116.0, [74, 0, 72, 0, 70, 0, 69, 0, 70, 72, 0, 69, 0, 67, 0, 65, 0, 64, 0, 62], .95, .12)
# 7) transformacao e fuga
drone(136.0, 147.4, (37, 38, 43, 44), .34); pulse(136.0, 144.0, .5, 25, .5); drums(144.0, 147.4, .25, .7); P(145.4, taiko() * 1.5, 1)
# 8) reflexao -> mascara -> familia
drone(147.4, 162.7, (38, 45, 53), .22); piano(147.8, [62, 0, 65, 0, 64, 0, 0, 62, 0, 60, 0, 57, 0, 0, 58, 0], .95, .12)
drone(162.7, 175.3, (50, 57, 62, 65), .22); pulse(162.7, 166.5, .75, 38, .35); piano(166.6, [74, 0, 72, 74, 0, 77, 0, 76, 0, 74], .6, .14)
# 9) suprimentos e partida
drone(175.3, 184.9, (38, 45), .22); ticks(175.3, 184.9, .5, .25)
# 10) cidade: pesadelo, esconderijo, mensagem
drone(184.9, 198.8, (37, 38, 45), .28); pulse(184.9, 198.8, 1.0, 26, .35)
drone(198.8, 210.1, (37, 38), .3); ticks(199.6, 210.1, .8, .2)
drone(210.1, 229.0, (38, 41, 45, 48), .25); piano(214.2, [0, 81, 0, 80, 0, 0, 77, 0, 76], .8, .1)
# 11) toque, horda, fuga
drone(229.0, 235.0, (37, 38, 44), .32); pulse(231.7, 235.0, .4, 25, .5)
drums(235.0, 242.3, .22, .75); drone(235.0, 242.3, (38, 44, 50), .3); P(235.0, taiko() * 1.6, 1)
# 12) rua tranquila, decisao
drone(242.3, 249.9, (38, 45, 50), .2); P(246.6, note(50, 3.3, 'cello'), .2); P(247.5, taiko(), .7)
# 13) casa vazia
drone(249.9, 268.5, (38, 41, 45), .22); piano(254.0, [62, 0, 0, 65, 0, 0, 64, 0, 0, 62, 0, 0, 61, 0, 0, 62], .9, .12)
# 14) o bilhete: emocao e alivio
drone(268.5, 281.7, (50, 54, 57, 62), .22); piano(268.6, [66, 0, 69, 0, 74, 0, 73, 0, 71, 0, 69, 0, 66, 0, 69, 71, 0, 74], .7, .15)
P(278.2, note(62, 3.5, 'cello'), .2)
# 15) o endereco: misterio crescente
drone(281.7, 297.9, (37, 38, 44), .28); P(285.6, taiko() * 1.3, 1); pulse(286.4, 297.9, .75, 26, .4)
drone(297.9, 308.7, (37, 38, 44, 45), .3); ticks(297.9, 308.7, .5, .3); P(303.4, taiko() * 1.4, 1)
# 16) cliffhanger
drone(308.7, 323.5, (38, 44, 45, 50), .32); pulse(308.7, 323.5, .5, 26, .5); drums(316.3, 323.5, .3, .55)
P(323.56, taiko() * 1.8, 1); drone(323.56, 326.0, (25, 26), .4); P(326.08, note(38, 2.2, 'cello') + note(45, 2.2, 'cello'), .3)
mus = reverb(mus, 2.2, .3)[:N]

# ---------------- VOZES: separa os personagens ----------------
def rd(f):
    w = wave.open(f); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768; ch = w.getnchannels(); w.close()
    return a.reshape(-1, ch).mean(1) if ch > 1 else a
v = rd('audio/narracao.wav'); voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
def shift(t0, t1, st, filt_hi=None):
    i0, i1 = int(t0 * SR), int(t1 * SR); seg = voice[i0:i1].copy()
    y = librosa.effects.pitch_shift(seg.astype(np.float32), sr=SR, n_steps=st).astype(np.float64)
    if filt_hi: y = filt(y, hi=filt_hi)
    k = int(.03 * SR); w = np.ones(len(y)); w[:k] = np.linspace(0, 1, k); w[-k:] = np.linspace(1, 0, k)
    voice[i0:i1] = voice[i0:i1] * (1 - w) + y * w
ARTHUR = [(49.30, 51.25), (51.55, 52.45), (56.45, 58.75), (100.5, 101.15), (119.7, 121.25), (121.6, 123.75), (124.15, 125.55), (127.85, 129.35), (129.65, 133.0)]
for a, b in ARTHUR: shift(a, b, -2.5, 6000)
for a, b in [(268.7, 270.0), (270.4, 272.7), (272.8, 275.6), (276.1, 278.0)]: shift(a, b, 2.5)

# ---------------- MIXAGEM ----------------
k = int(.12 * SR); ve = np.convolve(np.abs(voice), np.ones(k) / k, mode='same'); vl = np.clip(ve / .06, 0, 1)
sm = np.zeros(N); a_, r_ = 1 - np.exp(-1 / (.02 * SR)), 1 - np.exp(-1 / (.2 * SR)); st = 64
for i in range(0, N, st):
    prev = sm[i - 1] if i else 0; x = vl[i]; c = a_ if x > prev else r_; sm[i:i + st] = prev + (x - prev) * (1 - (1 - c) ** st)
fxm = np.tanh(fx * .9); M = norm(mus, 1)
dm, da, df = 1 - .6 * sm, 1 - .45 * sm, 1 - .35 * sm
mix = voice * 1.0 + fxm * .38 * df + amb * .5 * da + M * .24 * dm
d = int(.012 * SR); SB = fxm * .38 * df + M * .24 * dm + amb * .3; side = np.concatenate([np.zeros(d), SB[:-d]]) - SB
L = mix + .3 * side; R = mix - .3 * side
fo = int(.8 * SR); L[-fo:] *= np.linspace(1, 0, fo); R[-fo:] *= np.linspace(1, 0, fo)
pk = max(np.max(np.abs(L)), np.max(np.abs(R))); L /= max(1, pk / .97); R /= max(1, pk / .97)
w = wave.open('audio/mix_final.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.stack([L, R], 1) * 32767).astype(np.int16).tobytes()); w.close()
print('ok', round(N / SR, 2), 's | pico', round(pk, 3), '| efeitos:', len(S))
