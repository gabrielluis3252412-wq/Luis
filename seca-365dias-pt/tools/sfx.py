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

# =====================================================================================================
# Episodio completo: mais efeitos (Dia 3 ao Dia 100) e mais temas (vilao, tensao, perseguicao, novela, triste, resgate)
# =====================================================================================================
def bark(p=1.0, d=.17):   # latido de cachorro medio: pulso de "au" com formantes que caem
    n = int(d * SR); t = T(d); f0 = (520 - 260 * t / d) * p
    src = osc(f0, d, 'saw') + filt(noise(n), lo=300, hi=3000) * .35
    x = filt(src, lo=350, hi=1400, order=2) * 1.0 + filt(src, lo=1500, hi=2600, order=2) * .5
    e = np.minimum(1, t / .012) * np.exp(-np.maximum(0, t - .05) * 18)
    return norm(reverb(x * e, .35, .12), .9)
def barks(k=2, gap=.24, p=1.0):
    out = np.zeros(int((k * gap + .4) * SR))
    for i in range(k): b = bark(p * (1 + .05 * (i % 2))); j = int(i * gap * SR); out[j:j + len(b)] += b
    return out
def dogrowl(d=1.0):   # rosnado de cachorro (mais agudo e curto que o do zumbi)
    return norm(filt(growl(d, 1.9), lo=200, hi=2200), .6)
def sniff(k=2):
    out = np.zeros(int((k * .22 + .2) * SR))
    for i in range(k):
        n = int(.12 * SR); s = filt(noise(n), lo=1500, hi=6000) * bell(n) ** 2 * .5; j = int(i * .22 * SR); out[j:j + n] += s
    return out
def siren(d=3.0, k=1.0):   # sirene da policia / ambulancia (dois tons, com Doppler suave)
    t = T(d); f = 760 + 220 * np.sign(np.sin(2 * np.pi * .9 * t)) * (1 - .15 * k)
    f = np.convolve(f, np.ones(1500) / 1500, mode='same')
    x = osc(f, d, 'saw') * .5 + osc(f * 2, d) * .2; x = filt(x, lo=400, hi=3500)
    return norm(reverb(x * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .4), 1.2, .3), .7)
def wail(d=2.2):   # sirene de ambulancia que sobe e desce (IOOON)
    t = T(d); f = 650 + 450 * (.5 - .5 * np.cos(2 * np.pi * t / 1.1))
    x = filt(osc(f, d, 'saw') * .5 + osc(f * 2, d) * .2, lo=400, hi=3500)
    return norm(x * np.minimum(1, t / .2) * np.minimum(1, (d - t) / .4), .7)
def static(d=1.0, k=1.0):   # chiado de radio com estalos
    n = int(d * SR); t = T(d); x = filt(noise(n), lo=800, hi=5000) * (.6 + .4 * np.sin(2 * np.pi * 3.3 * t) ** 2)
    for i in rng.integers(0, max(1, n - 400), int(d * 14)): x[i:i + 300] += noise(300) * .9 * dec(300, 8)
    return norm(x, .5 * k)
def clang(f=520, d=1.2):   # metal (prateleira, lata grande)
    n = int(d * SR); t = T(d); x = np.zeros(n)
    for r, a in ((1, 1), (2.76, .6), (5.4, .35), (8.9, .2)): x += osc(f * r, d) * np.exp(-t * (4 + r * 1.5)) * a
    x += filt(noise(n), lo=2000) * dec(n, 40) * .5
    return norm(reverb(x, .8, .2), .8)
def cans(n_=14, d=1.6, spread=1.0):   # latas caindo e rolando
    out = np.zeros(int((d + 1.0) * SR))
    for i in range(n_):
        tt = (i / n_) ** 1.4 * d * spread + rng.uniform(0, .05); c = clang(rng.uniform(900, 1700), .35) * rng.uniform(.35, .8)
        j = int(tt * SR); L = min(len(c), len(out) - j); out[j:j + L] += c[:L]
    return norm(out, .9)
def crash(d=1.8):   # desabamento (prateleira, mesa): baque grave + metal + vidro + latas
    n = int(d * SR); x = pad(hit(1.4), n) * .9 + pad(cans(10, .9), n) * .6
    x += filt(noise(n), lo=1500, hi=9000) * dec(n, 9) * .35
    for f in (2300, 3100, 4100): x += osc(f, d) * dec(n, 14) * .05
    return norm(x, 1)
def doorbang(k=1.0):   # porta de metal / madeira sendo socada (BAM)
    d = .6; n = int(d * SR); x = pad(thump(), n) * 1.0 + osc(160, d) * dec(n, 14) * .35 + osc(310, d) * dec(n, 22) * .15
    x += filt(noise(n), lo=300, hi=2500) * dec(n, 30) * .4
    return norm(reverb(x, .5, .25), .95 * k)
def crack(d=.9):   # madeira quebrando (CRAAACK)
    n = int(d * SR); x = np.zeros(n)
    for i in range(14):
        j = int((i / 14) ** 1.8 * .35 * SR); L = int(.04 * SR); x[j:j + L] += filt(noise(L), lo=500, hi=6000) * dec(L, 10) * rng.uniform(.4, 1)
    x += pad(hit(.8), n) * .7
    return norm(reverb(x, .6, .2), 1)
def ring(d=1.6):   # telefone tocando (TRIM TRIM)
    t = T(d); on = ((t % .8) < .32).astype(float); on = np.convolve(on, np.ones(200) / 200, mode='same')
    x = (osc(1150, d) + osc(1400, d) * .8) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 22 * t)))
    return norm(filt(x, lo=500, hi=5000) * on, .55)
def thunder(d=2.5):
    n = int(d * SR); x = filt(noise(n), hi=300) * np.exp(-np.linspace(0, 3, n)) * (1 + .5 * np.sin(np.linspace(0, 30, n)))
    x += filt(noise(n), lo=500, hi=4000) * dec(n, 25) * .5
    return norm(reverb(x, 1.5, .3, 2000), .9)
def spray(d=.5):   # perfume (psssst)
    n = int(d * SR); return norm(filt(noise(n), lo=3500, hi=11000) * np.minimum(1, T(d) / .02) * np.minimum(1, (d - T(d)) / .08), .35)
def cough(k=2, p=1.0):
    out = np.zeros(int((k * .32 + .3) * SR))
    for i in range(k):
        d = .2; n = int(d * SR); t = T(d); s = filt(noise(n) + osc(170 * p, d, 'saw') * .4, lo=250, hi=2200) * np.exp(-t * 16) * np.minimum(1, t / .006)
        j = int(i * .32 * SR); out[j:j + n] += s
    return norm(out, .55)
def engine(d=3.0, rev=0.0):   # motor de carro (com acelerada opcional)
    t = T(d); f = 38 + 30 * rev * np.clip(t / .6, 0, 1) * np.exp(-t * .3)
    x = osc(f, d, 'saw') * .6 + osc(f * 2, d, 'sq') * .15 + filt(noise(len(t)), lo=60, hi=500) * .4
    return norm(filt(x, lo=40, hi=900) * np.minimum(1, t / .15) * np.minimum(1, (d - t) / .4), .6)
def horn(d=.35):
    t = T(d); x = filt(osc(415, d, 'saw') + osc(523, d, 'saw'), lo=300, hi=2500); return norm(x * np.minimum(1, t / .01) * np.minimum(1, (d - t) / .03), .55)
def steps(k=6, gap=.16, p=1.0):   # passos de corrida no piso
    out = np.zeros(int((k * gap + .3) * SR))
    for i in range(k):
        d = .09; n = int(d * SR); s = (osc(140 * p, d) * dec(n, 30) + filt(noise(n), lo=600, hi=4000) * dec(n, 60) * .5) * (.7 + .3 * (i % 2))
        j = int(i * gap * SR); out[j:j + n] += s
    return norm(out, .45)
def rip(d=.45):   # papel / fita rasgando
    n = int(d * SR); t = T(d); x = filt(noise(n), lo=1200, hi=8000) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 60 * t * (1 + t)))) * bell(n) ** .4
    return norm(x, .55)
def puff(d=.5):   # caindo no fardo de papel higienico (PUF)
    n = int(d * SR); return norm(filt(noise(n), hi=900) * dec(n, 9) + osc(90, d) * dec(n, 14) * .4, .6)
def knock(k=2, gap=.18):
    out = np.zeros(int((k * gap + .3) * SR))
    for i in range(k):
        d = .12; n = int(d * SR); s = osc(190, d) * dec(n, 30) + osc(420, d) * dec(n, 45) * .4 + filt(noise(n), lo=800, hi=4000) * dec(n, 60) * .3
        j = int(i * gap * SR); out[j:j + n] += s
    return norm(reverb(out, .3, .15), .6)
def kiss():   # MUAH (estalo de beijo)
    d = .28; n = int(d * SR); t = T(d); x = osc(500 + 900 * np.exp(-t * 25), d) * dec(n, 20) * .5 + filt(noise(n), lo=2000) * dec(n, 50) * .5
    return norm(x, .5)
def sneeze():   # ATCHIM: inspira + espirro
    d = .7; n = int(d * SR); t = T(d); x = filt(noise(n), lo=600, hi=3000) * np.minimum(1, t / .3) * (t < .4) * .3
    j = int(.42 * SR); L = n - j; x[j:] += filt(noise(L), lo=1500, hi=8000) * dec(L, 9)
    return norm(x, .6)
def crunch(k=2):   # mordida (nhac)
    out = np.zeros(int((k * .15 + .2) * SR))
    for i in range(k):
        n = int(.08 * SR); s = filt(noise(n), lo=1500, hi=7000) * dec(n, 25); j = int(i * .15 * SR); out[j:j + n] += s
    return norm(out, .5)
def skitter(d=.9):   # barata correndo
    n = int(d * SR); t = T(d); x = filt(noise(n), lo=3000, hi=9000) * (np.sin(2 * np.pi * 34 * t) > .5) * bell(n)
    return norm(x, .35)
def squeak(d=.35, up=True):   # escorregao / tenis no piso (SHHHHLIP)
    t = T(d); f = (900 + 1600 * (t / d if up else 1 - t / d)); x = osc(f, d, 'tri') * bell(len(t)) ** .5
    return norm(filt(x, hi=4000) + pad(whoosh(d, up), len(t)) * .6, .6)
def creak(d=1.2, f0=170):   # porta / madeira rangendo (CREEEC)
    t = T(d); f = f0 * (1 + .25 * np.sin(2 * np.pi * .7 * t)); g = (np.sin(2 * np.pi * f * t) > .9).astype(float)
    x = filt(g * (.5 + .5 * np.sin(2 * np.pi * 3 * t)), lo=300, hi=3000) * bell(len(t)) ** .3
    return norm(reverb(x, .4, .2), .45)
def ploft():   # queda macia (PLOFT)
    d = .5; n = int(d * SR); return norm(osc(110 * np.exp(-T(d) * 6) + 50, d) * dec(n, 9) + filt(noise(n), hi=1200) * dec(n, 14) * .6, .8)
def noseblow(d=.8):   # assoando o nariz (FOOON)
    t = T(d); x = osc(330 + 40 * np.sin(2 * np.pi * 7 * t), d, 'saw') * .5 + filt(noise(len(t)), lo=400, hi=2500) * .6
    return norm(filt(x, lo=250, hi=1600) * bell(len(t)) ** .4, .5)
def drip():   # plic
    d = .25; t = T(d); return norm(osc(900 + 1400 * t / d, d) * dec(len(t), 25), .35)
def snore(d=2.0):
    t = T(d); e = np.clip(np.sin(2 * np.pi * t / d), 0, 1); x = filt(noise(len(t)), lo=80, hi=700) * e * (.6 + .4 * np.sin(2 * np.pi * 35 * t))
    return norm(x, .3)
def tick(k=4, gap=.5):   # relogio (tic-tac)
    out = np.zeros(int((k * gap + .2) * SR))
    for i in range(k): c = click(3600 if i % 2 == 0 else 2700); j = int(i * gap * SR); out[j:j + len(c)] += c
    return out
def whistle(ms=(79, 84, 81, 76), d=.28):   # assobio disfarcado
    out = np.zeros(int((len(ms) * d + .3) * SR))
    for i, m in enumerate(ms):
        t = T(d); x = osc(hz(m) * (1 + .01 * np.sin(2 * np.pi * 6 * t)), d) * bell(len(t)) ** .5 + filt(noise(len(t)), lo=1500, hi=4000) * .03
        j = int(i * d * SR); out[j:j + len(t)] += x
    return norm(out, .4)
def tape(d=.7):   # fita adesiva sendo puxada
    n = int(d * SR); t = T(d); x = filt(noise(n), lo=1000, hi=6000) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 90 * t))) * np.minimum(1, (d - t) / .1)
    return norm(x, .4)
def cashbeep():   # caixa registradora vazia (bip triste)
    d = .5; t = T(d); x = osc(np.where(t < .2, 880, 660), d, 'sq') * (t % .25 < .17); return norm(filt(x, hi=3000), .3)
def boing(d=.6):
    t = T(d); f = 180 + 120 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4); x = osc(f, d) * np.exp(-t * 4)
    return norm(x, .55)
def slidew(d=.6, up=True):   # apito de embolo (slide whistle)
    t = T(d); f = 600 + 1400 * (t / d if up else 1 - t / d); return norm(osc(f, d) * bell(len(t)) ** .3, .45)
def hammer(): d = .25; n = int(d * SR); return norm(osc(900, d) * dec(n, 30) * .4 + osc(200, d) * dec(n, 25) + filt(noise(n), lo=1500) * dec(n, 50) * .4, .7)
def rope(d=.5):   # corda esticando (CREC)
    return creak(d, 260)
def heartbeat(k=4, bpm=70):
    out = np.zeros(int((k * 60 / bpm + .5) * SR))
    for i in range(k):
        for o, a in ((0, 1), (.18, .7)): s = osc(55, .2) * dec(int(.2 * SR), 14) * a; j = int((i * 60 / bpm + o) * SR); out[j:j + len(s)] += s
    return norm(out, .7)
def zipper(d=.5): return rip(d)
def fanfare_hit():   # acorde de metais (TCHARAM / TCHAN)
    d = 1.2; n = int(d * SR); t = T(d); x = sum(brass(m, d) for m in (60, 64, 67, 72)) / 3
    return norm(reverb(x, .9, .25), .8)

def mx(*a):   # soma sinais de tamanhos diferentes
    n = max(len(x) for x in a); return sum(pad(x, n) for x in a)

# ---------------- instrumentos novos ----------------
def brass(m, d, g=1.0):   # metal sintetico: dente de serra com filtro que abre no ataque
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m)
    x = sum(osc(f * dt, d, 'saw') for dt in (.997, 1.003)) / 2
    lp = filt(x, hi=900) * .6 + filt(x, hi=3000) * .4 * np.exp(-t * 5)
    return lp * np.minimum(1, t / .03) * np.minimum(1, np.maximum(0, d - t) / .08) * g
def timp(m=41, g=1.0):
    d = 1.0; t = T(d); n = len(t); return (osc(hz(m) * (1 + .1 * np.exp(-t * 20)), d) * np.exp(-t * 4) + filt(noise(n), hi=300) * dec(n, 20) * .3) * g
def cymbal(d=1.6, g=1.0):
    n = int(d * SR); return filt(noise(n), lo=5000) * dec(n, 4) * .25 * g
def violin(m, d, g=1.0, vib=1.0):
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m) * (1 + .007 * vib * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / .4))
    x = osc(f, d, 'saw'); x = filt(x, lo=250, hi=3200)
    return x * np.minimum(1, t / .12) * np.minimum(1, np.maximum(0, d - t) / .15) * g
def trem(m, d, g=1.0):   # cordas em tremolo
    n = int(d * SR); t = np.arange(n) / SR; return strings(m, d) * (.6 + .4 * np.sin(2 * np.pi * 12 * t)) * g
def piano(m, d=1.8, g=1.0):
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m)
    x = osc(f, d) + .5 * osc(2 * f, d) * np.exp(-t * 2) + .25 * osc(3 * f, d) * np.exp(-t * 4) + .1 * osc(4.02 * f, d) * np.exp(-t * 6)
    return x * np.exp(-t * 1.6) * np.minimum(1, t / .004) * g
def mbox(m, d=1.2, g=1.0):   # caixinha de musica
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m); return (osc(f, d) + .4 * osc(f * 3.01, d) * np.exp(-t * 6)) * np.exp(-t * 3.5) * np.minimum(1, t / .002) * g
def clar(m, d, g=1.0):   # clarinete (onda quadrada filtrada)
    n = int(d * SR); t = np.arange(n) / SR; x = filt(osc(hz(m), d, 'sq'), hi=1600)
    return x * np.minimum(1, t / .02) * np.minimum(1, np.maximum(0, d - t) / .04) * g

# ---------------- temas novos ----------------
def villain(buf, t0, t1, g=1.0, bpm=92):   # plano maligno comico: baixo pizzicato furtivo em Mi menor + clarinete
    b = 60 / bpm; t = t0; k = 0
    BL = [40, None, 43, None, 45, None, 46, 45, 43, None, 40, None, 38, None, 40, None]
    ML = [None, None, None, None, None, 71, 70, 69, None, None, None, None, 67, None, 64, None]
    while t < t1 - .05:
        m = BL[k % 16]
        if m: add(buf, t, mx(pluck(m + 12, .3), bassn(m, b * .4)), .5 * g)
        if k % 4 == 2: add(buf, t, snap(), .35 * g)
        if (k // 16) % 2 == 1 and ML[k % 16]: add(buf, t, clar(ML[k % 16], b * .45), .16 * g)
        if k % 16 == 0: add(buf, t, strings(52, min(b * 8, t1 - t) + .3), .1 * g)
        t += b / 2; k += 1
def tension(buf, t0, t1, g=1.0, bpm=100):   # suspense: drone grave + ostinato de cordas + tambor
    b = 60 / bpm; d = t1 - t0
    add(buf, t0, strings(38, d + .3) + strings(45, d + .3) * .6, .35 * g)
    t = t0; k = 0
    while t < t1 - .05:
        m = 50 if (k // 8) % 4 != 3 else 51
        add(buf, t, mx(pluck(m, .18) * .8, bassn(m - 12, b * .4) * .5), (.25 + .1 * (k % 2 == 0)) * g * min(1, (t - t0) / 2 + .4))
        if k % 8 == 0: add(buf, t, timp(38), .35 * g)
        t += b / 2; k += 1
def chase(buf, t0, t1, g=1.0, bpm=168):   # perseguicao comica: polca rapida (baixo-acorde) + escala correndo
    b = 60 / bpm; t = t0; k = 0
    PR = [(48, [64, 67, 72]), (43, [62, 67, 71]), (48, [64, 67, 72]), (43, [62, 65, 71])]
    RUN = [72, 74, 76, 77, 79, 77, 76, 74, 72, 71, 72, 74, 76, 74, 72, 67]
    while t < t1 - .05:
        root, ch = PR[(k // 4) % 4]
        if k % 2 == 0: add(buf, t, bassn(root, b * .5), .55 * g); add(buf, t, kick(), .3 * g)
        else: add(buf, t, sum(pluck(m, .2) for m in ch) / 2, .35 * g); add(buf, t, snap(), .25 * g)
        add(buf, t, pluck(RUN[k % 16], .18), .32 * g); add(buf, t + b / 2, pluck(RUN[(k + 1) % 16] + 0, .15), .2 * g)
        t += b; k += 1
def sad(buf, t0, t1, g=1.0, bpm=64):   # triste: piano em La menor + cordas
    b = 60 / bpm; t = t0; k = 0
    PR = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]
    MEL = [76, None, 74, 72, 71, None, 72, None, 69, None, None, None, 67, None, 71, None]
    while t < t1 - .1:
        root, ch = PR[(k // 8) % 4]
        if k % 8 == 0:
            L = min(b * 4, t1 - t) + .3; add(buf, t, strings(root + 12, L) + sum(strings(m, L) for m in ch) / 3, .18 * g); add(buf, t, piano(root, 2.5), .25 * g)
        if k % 2 == 1: add(buf, t, piano(ch[(k // 2) % 3] + 12, 1.4), .14 * g)
        m = MEL[k % 16]
        if m and (k // 16) % 2 == 1: add(buf, t, piano(m, 1.8), .22 * g)
        t += b / 2; k += 1
def novela(buf, t0, t1, g=1.0, bpm=66):   # novela mexicana: tremolo de cordas + violino com vibrato forte (La menor)
    b = 60 / bpm; t = t0; k = 0
    PR = [(45, [57, 60, 64]), (50, [57, 62, 65]), (40, [56, 59, 64]), (45, [57, 60, 64])]
    MEL = [(76, 1.5), (77, .5), (76, 1), (74, 1), (72, 2), (71, 1), (69, 1), (68, 2), (71, 2), (69, 4)]
    while t < t1 - .1:
        root, ch = PR[(k // 4) % 4]
        if k % 4 == 0: L = min(b * 4, t1 - t) + .3; add(buf, t, sum(trem(m, L) for m in ch) / 3 + strings(root, L) * .5, .22 * g)
        add(buf, t, harp(ch[k % 3] + 12, 1.2), .12 * g)
        t += b; k += 1
    t = t0 + b
    while t < t1 - .3:
        for m, du in MEL:
            if t >= t1 - .3: break
            add(buf, t, violin(m, min(du * b, t1 - t) + .1, 1, 1.6), .2 * g); t += du * b
def triumph(buf, t0, t1, g=1.0, bpm=104):   # resgate: fanfarra de metais em Do maior
    b = 60 / bpm; t = t0; k = 0
    PR = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69])]
    MEL = [(67, .5), (72, .5), (76, 1), (74, .5), (72, .5), (74, 1), (76, .5), (79, .5), (77, 1), (76, 1), (72, 2)]
    while t < t1 - .1:
        root, ch = PR[(k // 4) % 4]
        if k % 4 == 0: L = min(b * 4, t1 - t) + .2; add(buf, t, sum(brass(m, L) for m in ch) / 3, .16 * g); add(buf, t, timp(root - 12 + 12 * (root < 43)), .3 * g)
        add(buf, t, bassn(root - 12 + 12, b * .8), .35 * g); add(buf, t, snap(), .15 * g)
        t += b; k += 1
    t = t0 + b * 2
    while t < t1 - .3:
        for m, du in MEL:
            if t >= t1 - .3: break
            add(buf, t, brass(m + 12, min(du * b, t1 - t) * .95), .14 * g); t += du * b
def lullaby(buf, t0, t1, g=1.0, bpm=60):   # noite: caixinha de musica em Fa
    b = 60 / bpm; t = t0; k = 0; MEL = [72, 77, 81, 79, 77, 76, 74, 72, 70, 74, 77, 76, 72, 69, 70, 72]
    while t < t1 - .1:
        add(buf, t, mbox(MEL[k % 16], 1.4), .3 * g)
        if k % 4 == 0: add(buf, t, strings([53, 50, 46, 48][(k // 4) % 4], min(b * 2, t1 - t) + .4), .08 * g)
        t += b / 2; k += 1
def serenade(buf, t0, t1, g=1.0, bpm=100):   # violao de brinquedo desafinado
    b = 60 / bpm; t = t0; k = 0; CH = [[52, 56, 59, 64], [57, 61, 64, 69]]
    while t < t1 - .05:
        for i, m in enumerate(CH[(k // 2) % 2]): add(buf, t + i * .02, pluck(m + .3 * (i == 2), .5), .25 * g)
        t += b; k += 1
def tada(g=1.0):   # acorde final de comedia
    d = 1.6; x = sum(brass(m, d) for m in (60, 64, 67, 72)) / 3 + pad(cymbal(1.6), int(d * SR)) + pad(timp(36), int(d * SR))
    return norm(reverb(x, 1.0, .25), .9 * g)
def dundun():   # DUN DUN DUNNN (novela)
    out = np.zeros(int(3.2 * SR))
    for i, (m, d) in enumerate(((45, .35), (45, .35), (44, 1.8))):
        n = int(d * SR); s = brass(m, d) + brass(m + 12, d) + pad(timp(33), n); j = int((0, .45, .9)[i] * SR); out[j:j + len(s)] += s
    return norm(reverb(out, 1.4, .3), .9)
def sadtromb():   # wah wah wah waaah
    out = np.zeros(int(3.0 * SR))
    for i, (m, d) in enumerate(((58, .45), (57, .45), (56, .45), (55, 1.3))):
        t = T(d); s = brass(m, d) * (.7 + .3 * np.sin(2 * np.pi * 6 * t) * (i == 3)); s = filt(s, hi=1200); j = int(i * .5 * SR); out[j:j + len(s)] += s
    return norm(out, .7)
def stinger():   # susto comico: acorde dissonante + prato
    d = 1.2; n = int(d * SR); x = sum(brass(m, d) for m in (48, 54, 60, 61)) / 3 + pad(cymbal(1.2), n) + pad(timp(36), n) * .8
    return norm(reverb(x * dec(n, 2.5), .8, .25), .9)
def riser(d=2.0):
    t = T(d); x = osc(200 * 2 ** (2.5 * t / d), d, 'saw') * .3 + filt(noise(len(t)), lo=1000, hi=8000) * (t / d) * .5
    return norm(filt(x, hi=6000) * (t / d) ** 1.5, .6)
def wind(d, k=1.0):   # exterior: vento leve
    n = int(d * SR); t = T(d); return filt(noise(n), lo=150, hi=900) * (.6 + .4 * np.sin(2 * np.pi * .13 * t)) * .05 * k
def birds(d):
    n = int(d * SR); x = np.zeros(n)
    for i in range(int(d / 1.3)):
        tt = rng.uniform(0, max(.1, d - .4)); L = int(.18 * SR); t = np.arange(L) / SR; s = osc(3200 + 900 * np.sin(2 * np.pi * 18 * t), L / SR) * bell(L) * .05
        j = int(tt * SR); x[j:j + L] += s[:n - j]
    return x
