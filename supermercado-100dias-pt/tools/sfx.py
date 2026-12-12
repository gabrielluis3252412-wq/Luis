# Sintese de efeitos e musica (tudo gerado por codigo, sem bancos de som). 100 dias no supermercado: comedia.
import numpy as np
SR = 44100
rng = np.random.default_rng(7)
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
    if kind == 'sq': return np.sign(np.sin(p))
def reverb(x, d=1.6, mix=.3, hi=5000):
    n = int(d * SR); ir = filt(noise(n) * np.exp(-np.linspace(0, 7, n)), hi=hi)
    L = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L); y = norm(y, np.max(np.abs(x)) * .9)
    out = np.zeros(L); out[:len(x)] += x * (1 - mix); out += y * mix; return out
def pad(x, n): return x[:n] if len(x) >= n else np.pad(x, (0, n - len(x)))
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def env_adsr(n, a=.005, d=.1, s=.6, r=.1):
    t = np.arange(n) / SR; L = n / SR; e = np.where(t < a, t / a, np.where(t < a + d, 1 - (1 - s) * (t - a) / d, s)); return e * np.clip((L - t) / r, 0, 1)

# ---------------- efeitos ----------------
def whoosh(d=.6, up=False):
    n = int(d * SR); w = np.linspace(0, 1, n)
    if up: w = w ** 2
    return norm((filt(noise(n), lo=200, hi=1500) * (1 - w) + filt(noise(n), lo=900, hi=7000) * w) * bell(n) ** 1.5, .8)
def hit(d=1.2):
    n = int(d * SR); return norm(reverb(osc(70 * np.exp(-np.linspace(0, 2, n)) + 35, d) * dec(n, 6) + filt(noise(n), hi=2500) * dec(n, 22) * .8, 1.0, .25), 1)
def thump():
    d = .45; n = int(d * SR); return norm(osc(80 * np.exp(-T(d) * 10) + 45, d) * dec(n, 10) + filt(noise(n), hi=500) * dec(n, 22) * .5, .9)
def click(f=2400):
    d = .06; n = int(d * SR); return norm(filt(noise(n), lo=1800) * dec(n, 40) + osc(f, d) * dec(n, 50) * .5, .6)
def stamp():   # etiquetadora: mola + "ka-tchunk" + estalo do papel
    d = .5; n = int(d * SR); x = np.zeros(n)
    x[:int(.06 * SR)] += click(3200)[:int(.06 * SR)] * .7
    i = int(.05 * SR); th = thump(); x[i:i + len(th)] += th[:n - i] * .9
    i = int(.07 * SR); L = int(.05 * SR); x[i:i + L] += filt(noise(L), lo=2500, hi=9000)[:n - i] * dec(L, 18) * .5
    return norm(reverb(x, .35, .12), .95)
def pop():
    d = .18; t = T(d); n = len(t); return norm(osc(420 + 900 * np.exp(-t * 30), d) * dec(n, 18) + filt(noise(n), lo=2000) * dec(n, 60) * .2, .7)
def chime(base=84):
    d = 1.4; n = int(d * SR); x = np.zeros(n)
    for k, m in enumerate((base, base + 4, base + 7, base + 12)):
        i = int(k * .07 * SR); L = n - i; t = np.arange(L) / SR; x[i:] += (pad(osc(hz(m), L / SR), L) + .3 * pad(osc(hz(m) * 2.01, L / SR), L)) * np.exp(-t * 5) * .5
    return norm(reverb(x, 1.2, .35, 9000), .5)
def scratch():   # disco arranhado: ruido com ressonancia que vai e volta + queda
    d = .75; n = int(d * SR); t = T(d)
    f = 900 + 2600 * np.abs(np.sin(2 * np.pi * 2.2 * t)) * np.exp(-t * 1.2)
    car = osc(f, d, 'saw'); nz = filt(noise(n), lo=600, hi=6000)
    x = (car * .5 + nz * .7) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 9 * t)))
    x = filt(x, lo=400, hi=5000) * np.minimum(1, (d - t) / .2) * np.minimum(1, t / .01)
    return norm(x, .9)
def glassbang():   # zumbi batendo no vidro: baque + vidro vibrando (sem quebrar)
    d = 1.3; n = int(d * SR); x = pad(thump(), n) * 1.0
    for f in (1900, 2700, 3400, 4600): x += osc(f * (1 + .004 * np.sin(2 * np.pi * 7 * T(d))), d) * dec(n, 7) * .08
    x += filt(noise(n), lo=2500, hi=8000) * dec(n, 30) * .25
    return norm(reverb(x, .6, .2), 1)
def growl(d=1.6, p=1.0):
    n = int(d * SR); t = T(d); f = (85 + 15 * np.sin(2 * np.pi * 2.3 * t)) * p
    x = osc(f, d, 'saw') * (.6 + .4 * np.sin(2 * np.pi * 31 * t)) + filt(noise(n), lo=200, hi=1800) * .5
    x = filt(x, lo=120, hi=1400) * bell(n) ** .6; return norm(reverb(x, .8, .25), .8)
def gulp():
    d = .3; t = T(d); n = len(t); return norm(osc(260 - 140 * t / d, d) * bell(n) ** 2 + filt(noise(n), hi=700) * bell(n) * .2, .5)
def crickets(d):
    n = int(d * SR); t = T(d); x = np.zeros(n)
    for ph, f in ((0, 4400), (.37, 4700)):
        g = ((((t + ph) % .9) < .28) * (np.sin(2 * np.pi * 32 * t) > 0)).astype(float)
        x += osc(f, d) * g * .12
    return filt(x, lo=2500)
def room(d, k=1.0):   # loja: zumbido de geladeira + ar
    n = int(d * SR); t = T(d); return (filt(noise(n), lo=80, hi=400) * .05 + (osc(120, d) * .012 + osc(240, d) * .006) * (1 + .2 * np.sin(2 * np.pi * .3 * t))) * k

# ---------------- instrumentos ----------------
def pluck(m, d=.35, g=1.0):   # pizzicato / ukulele
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m)
    x = (osc(f, d, 'tri') + .35 * osc(2 * f, d) + .12 * osc(3 * f, d)) * np.exp(-t * 9) * np.minimum(1, t / .002)
    return filt(x, hi=3500) * g
def bassn(m, d=.25, g=1.0):
    n = int(d * SR); t = np.arange(n) / SR; x = (osc(hz(m), d) + .25 * osc(hz(m) * 2, d, 'tri')) * np.exp(-t * 6) * np.minimum(1, t / .004) * np.clip((d - t) / .03, 0, 1)
    return x * g
def harp(m, d=1.6, g=1.0):
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m)
    return (osc(f, d) + .3 * osc(2 * f, d) + .08 * osc(3 * f, d)) * np.exp(-t * 2.6) * np.minimum(1, t / .003) * g
def strings(m, d, g=1.0):
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m)
    x = sum(osc(f * dt * (1 + .004 * np.sin(2 * np.pi * 5.2 * t + dt * 9)), d, 'saw') for dt in (.996, 1, 1.004)) / 3
    return filt(x, hi=1800) * np.minimum(1, t / .6) * np.minimum(1, np.maximum(0, d - t) / .7) * g
def shaker(d=.08, g=1.0):
    n = int(d * SR); return filt(noise(n), lo=5000) * dec(n, 25) * .25 * g
def kick(g=1.0):
    d = .3; t = T(d); n = len(t); return (osc(55 + 90 * np.exp(-t * 35), d) * np.exp(-t * 12)) * g
def snap(g=1.0):
    d = .15; n = int(d * SR); return filt(noise(n), lo=1500, hi=7000) * dec(n, 30) * .5 * g

def add(buf, t, s, g=1.0):
    i = int(round(t * SR))
    if i >= len(buf) or i + len(s) <= 0: return
    if i < 0: s = s[-i:]; i = 0
    L = min(len(s), len(buf) - i); buf[i:i + L] += s[:L] * g

# temas: comedia saltitante (C, 116 bpm) e romance (F, 72 bpm, harpa + cordas)
PROG_C = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [59, 62, 67])]   # C Am F G
MEL_C = [72, None, 76, 74, 72, None, 69, 67, None, 69, 72, None, 74, None, 71, None]
def comedy(buf, t0, t1, g=1.0, bpm=116):
    b = 60 / bpm; t = t0; k = 0
    while t < t1 - .05:
        bar = (k // 8) % 4; root, ch = PROG_C[bar]; beat = k % 8
        if beat in (0, 4): add(buf, t, bassn(root, b * .9), .55 * g)
        if beat in (2, 6): add(buf, t, bassn(root + 7, b * .7), .45 * g)
        if beat % 2 == 1: add(buf, t, sum(pluck(m, .3) for m in ch) / 2, .32 * g)
        m = MEL_C[(k + (bar % 2) * 3) % 16]
        if m and (k // 32) % 2 == 0: add(buf, t, pluck(m, .4), .3 * g)
        add(buf, t, shaker(), (.5 if beat % 2 else .25) * g)
        if beat in (0, 4): add(buf, t, kick(), .25 * g)
        if beat in (2, 6): add(buf, t, snap(), .3 * g)
        t += b / 2; k += 1
PROG_F = [(53, [65, 69, 72]), (50, [62, 65, 69]), (46, [58, 62, 65]), (48, [60, 64, 67])]   # F Dm Bb C
def romance(buf, t0, t1, g=1.0, bpm=72):
    b = 60 / bpm; t = t0; k = 0
    while t < t1 - .1:
        bar = (k // 8) % 4; root, ch = PROG_F[bar]
        if k % 8 == 0: add(buf, t, strings(root + 12, min(b * 4, t1 - t) + .2), .22 * g); add(buf, t, sum(strings(m, min(b * 4, t1 - t) + .2) for m in ch) / 3, .25 * g)
        arp = ch + [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12, ch[0] + 12]
        add(buf, t, harp(arp[k % 8] + 12, 1.4), .3 * g)
        t += b / 2; k += 1
