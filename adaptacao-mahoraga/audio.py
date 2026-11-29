# Efeitos sonoros (sintetizados) + ambiencias + trilha ORIGINAL em tres climas (escola misteriosa, corrida energetica,
# luta epica), mixados SOB a narracao (a voz fica intacta e na frente). Saida: audio/mix_final.wav
import numpy as np, wave, json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
rng = np.random.default_rng(7)
D = json.load(open('sfx.json')); TOTAL = D['total']; N = int(TOTAL * SR)
CUE = {k: t for t, k, v in D['sfx'] if k.startswith('M_')}
SFX = [s for s in D['sfx'] if not s[1].startswith('M_')]
def T(d): return np.arange(int(d * SR)) / SR
def noise(n): return rng.standard_normal(n)
def filt(x, lo=None, hi=None, order=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones_like(f)
    if hi: g *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    if lo: g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    return np.fft.irfft(X * g, len(x))
def norm(x, p=1.0): m = np.max(np.abs(x)); return x / m * p if m > 0 else x
def dec(n, k): return np.exp(-np.linspace(0, k, n))
def att(n, a=.01):
    e = np.ones(n); k = max(1, int(a * SR)); e[:k] = np.linspace(0, 1, k); return e
def fadeout(x, d=.05):
    k = min(len(x), int(d * SR)); x = x.copy(); x[-k:] *= np.linspace(1, 0, k); return x
def osc(f, d, kind='sin', ph=0):
    t = T(d); f = np.broadcast_to(f, t.shape); p = 2 * np.pi * np.cumsum(f) / SR + ph
    if kind == 'sin': return np.sin(p)
    if kind == 'saw': return 2 * ((p / (2 * np.pi)) % 1) - 1
    if kind == 'sq': return np.sign(np.sin(p))
    if kind == 'tri': return 2 * np.abs(2 * ((p / (2 * np.pi)) % 1) - 1) - 1
def reverb(x, d=1.6, mix=.3):
    n = int(d * SR); ir = noise(n) * np.exp(-np.linspace(0, 7, n)); ir = filt(ir, hi=5000)
    L = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)
    y = norm(y, np.max(np.abs(x)) * .9)
    out = np.zeros(len(x) + n); out[:len(x)] += x * (1 - mix); out += y * mix; return out
def bell(n): return np.sin(np.linspace(0, np.pi, n))

# ---------------- EFEITOS ----------------
def whoosh(d=.45, hi=4000):
    n = int(d * SR); e = bell(n) ** 1.6
    a = filt(noise(n), lo=300, hi=hi * .4); b = filt(noise(n), lo=800, hi=hi)
    w = np.linspace(0, 1, n); return norm((a * (1 - w) + b * w) * e, .8)
def swish(): return whoosh(.22, 7000) * .8
def zoom():
    d = .45; n = int(d * SR); x = filt(noise(n), lo=500, hi=6000) * np.linspace(0, 1, n) ** 2
    return norm(x + .4 * osc(np.linspace(150, 1100, n), d) * np.linspace(0, 1, n) ** 2, .8) * att(n, .01)
def flash():
    d = .7; n = int(d * SR); return norm(osc(np.linspace(110, 35, n), d) * dec(n, 6) + .4 * filt(noise(n), lo=3000) * dec(n, 10), .9)
def dark():
    d = 1.0; n = int(d * SR); return norm(osc(np.linspace(70, 40, n), d) * bell(n) + .3 * filt(noise(n), hi=600) * bell(n), .7)
def hit():
    d = 2.2; n = int(d * SR)
    sub = osc(55 * np.exp(-np.linspace(0, 1.6, n)) + 28, d) * dec(n, 4)
    bang = filt(noise(n), hi=1800) * dec(n, 18); top = filt(noise(n), lo=2500) * dec(n, 30)
    return norm(reverb(sub * 1.2 + bang * .9 + top * .3, 1.8, .35), 1)
def boom():  # impacto cinematografico grave
    d = 3.0; n = int(d * SR)
    sub = osc(48 * np.exp(-np.linspace(0, 1.2, n)) + 22, d) * dec(n, 2.6)
    body = filt(noise(n), hi=900) * dec(n, 9); crack = filt(noise(n), lo=3000) * dec(n, 40)
    return norm(reverb(sub * 1.4 + body * .7 + crack * .25, 2.4, .4), 1)
def eye_open():  # "shing" brilhante + brilho cristalino
    d = 1.8; n = int(d * SR); x = np.zeros(n)
    for f in (1760, 2637, 3520, 5274):
        x += osc(f * (1 + .003 * np.sin(2 * np.pi * 7 * T(d))), d) * dec(n, 3.2) * .25
    x += filt(noise(n), lo=4000) * dec(n, 18) * .6 + osc(np.linspace(300, 1400, n), d) * dec(n, 10) * .3
    return norm(reverb(x, 1.6, .45), .8)
def shimmer():
    d = 2.0; n = int(d * SR); x = np.zeros(n)
    for k in range(16):
        f = 2000 + rng.random() * 5000; s0 = int(rng.random() * .9 * SR); L = int(.5 * SR)
        x[s0:s0 + L] += osc(f, .5) * dec(L, 7) * .25
    return norm(reverb(x * bell(n) ** .3, 1.8, .5), .5)
def scan():  # sonar de varredura
    d = 1.2; n = int(d * SR); x = osc(np.linspace(900, 2400, n), d) * dec(n, 5) * .6 + filt(noise(n), lo=2000, hi=8000) * dec(n, 6) * .3
    return norm(reverb(x, 1.2, .4), .6)
def sonar():
    d = 2.2; n = int(d * SR); x = osc(1320, d) * dec(n, 4) + .4 * osc(2640, d) * dec(n, 7)
    return norm(reverb(x, 2, .55), .55)
def energy():  # energia amaldicoada subindo
    d = 2.2; n = int(d * SR); t = T(d); w = t / d
    x = sum(osc(f * (1 + .4 * w), d, 'saw') for f in (110, 165, 220.5)) / 3
    x = (filt(x, hi=900) * (1 - w) + filt(x, hi=3400) * w) * (.4 + .6 * w) * bell(n) ** .5 + filt(noise(n), lo=2500, hi=7000) * .25 * w * bell(n)
    return norm(x, .6)
def energy_dark():
    d = 3.0; n = int(d * SR); t = T(d)
    x = sum(osc(f * (1 + .01 * np.sin(2 * np.pi * (3 + k) * t)), d, 'saw') for k, f in enumerate((55, 58.3, 82.4, 116.5))) / 4
    x = filt(x, hi=700) * att(n, .05) * dec(n, 1.6) + filt(noise(n), lo=200, hi=1200) * dec(n, 3) * .4
    return norm(reverb(x, 2, .35), .9)
def aura():
    d = .9; n = int(d * SR); return norm(filt(noise(n), lo=400, hi=3500) * bell(n) ** 2 + .3 * osc(np.linspace(300, 700, n), d) * bell(n), .5)
def riser_s():
    d = 1.2; n = int(d * SR); w = np.linspace(0, 1, n)
    x = filt(noise(n), lo=1000, hi=9000) * w ** 3 + .5 * osc(np.linspace(200, 1600, n), d, 'saw') * w ** 3 * .3
    return norm(x * fadeout(np.ones(n), .03), .7)
def charge():
    d = 1.6; n = int(d * SR); w = np.linspace(0, 1, n); x = osc(220 + 900 * w ** 2, d, 'tri') * w ** 1.5 + filt(noise(n), lo=3000) * w ** 2 * .3
    return norm(x * fadeout(np.ones(n), .05), .5)
def hum():  # zumbido da barreira (Ilimitado)
    d = 4.0; n = int(d * SR); t = T(d)
    x = osc(82.4, d) * .6 + osc(164.8 * (1 + .002 * np.sin(2 * np.pi * .7 * t)), d) * .3 + osc(329.6, d, 'tri') * .08
    x *= (1 + .25 * np.sin(2 * np.pi * 5 * t)); return norm(x * att(n, .3) * fadeout(np.ones(n), .8), .5)
def warp():  # espaco dobrando: sweep descendente + reverso
    d = 2.2; n = int(d * SR); w = np.linspace(0, 1, n)
    x = osc(np.linspace(1400, 60, n) ** 1, d, 'saw') * dec(n, 2.5) * .4 + filt(noise(n), lo=300, hi=5000) * dec(n, 3) * .5
    rev = (filt(noise(n), lo=500, hi=6000) * w ** 3)[::-1] * .4
    return norm(reverb(filt(x, hi=4000) + rev, 2, .45), .9)
def ripple():
    d = .9; n = int(d * SR); x = osc(np.linspace(700, 250, n), d) * dec(n, 6) + .5 * osc(np.linspace(1400, 500, n), d) * dec(n, 9)
    return norm(reverb(x * (1 + .5 * np.sin(2 * np.pi * 18 * T(d))), 1, .4), .55)
def impact():
    d = 1.2; n = int(d * SR); x = osc(np.linspace(120, 40, n), d) * dec(n, 7) + filt(noise(n), hi=2500) * dec(n, 20) * .6
    return norm(reverb(x, 1.2, .3), .9)
def slowmo():
    d = 1.5; n = int(d * SR); x = filt(noise(n), lo=200, hi=3000) * np.linspace(1, 0, n) ** 2 + osc(np.linspace(400, 60, n), d) * dec(n, 2) * .5
    return norm(reverb(x, 1.8, .5), .7)
def monster():
    d = 2.0; n = int(d * SR); t = T(d); f = 70 + 20 * np.sin(2 * np.pi * 2.2 * t)
    x = filt(osc(f, d, 'saw') * (1 + .8 * filt(noise(n), hi=60) * 6), hi=1200) * att(n, .05) * fadeout(np.ones(n), .5)
    x += filt(noise(n), lo=500, hi=3000) * bell(n) * .3
    return norm(reverb(x, 1.5, .3), .9)
def stamp():  # carimbo / cartela
    d = 1.0; n = int(d * SR); x = osc(np.linspace(160, 50, n), d) * dec(n, 9) + filt(noise(n), hi=3000) * dec(n, 25) * .7
    return norm(reverb(x, .9, .25), .9)
def tick():
    d = .06; n = int(d * SR); return norm(filt(noise(n), lo=2500, hi=7000) * dec(n, 40) + .5 * osc(2400, d) * dec(n, 60), .6)
def data():  # bipes digitais
    d = .07; n = int(d * SR); f = 1200 + 2400 * rng.random(); return norm(osc(f, d, 'sq') * dec(n, 12) * .5, .35)
def glitch():
    d = .35; n = int(d * SR); x = np.zeros(n)
    for k in range(7):
        s0 = int(rng.random() * .3 * SR); L = int(.02 * SR + rng.random() * .04 * SR)
        g = osc(200 + rng.random() * 3000, L / SR + .01, 'sq'); seg = x[s0:s0 + L]; seg += g[:len(seg)] * .5
    return norm(x + filt(noise(n), lo=3000) * .2 * dec(n, 8), .55)
def tinnitus():
    d = 2.4; n = int(d * SR); return norm(osc(7040, d) * bell(n) ** .4 * .5, .3)
def pop():
    d = .13; n = int(d * SR); return norm(osc(np.linspace(380, 1000, n), d) * dec(n, 9) + .3 * filt(noise(n), lo=3000) * dec(n, 60), .7)
def ui_click():  # toque no botao de like: clique curto (sem ruido aleatorio, para nao mexer no resto da mixagem)
    d = .09; t = T(d); n = len(t)
    return norm(osc(np.linspace(2600, 1500, n), d) * np.exp(-t * 90) + .6 * osc(np.linspace(900, 480, n), d, 'tri') * np.exp(-t * 60), 1.0)
def like_ding():  # "curtiu!": dois toques subindo (mi, si) com eco curto, deterministico
    out = np.zeros(int(1.2 * SR))
    for k, (f, g) in enumerate(((1318.5, .75), (1975.5, 1.0))):
        d = .9; t = T(d); s = (osc(f, d) + .35 * osc(2 * f, d) + .12 * osc(3 * f, d)) * np.exp(-t * 5) * np.minimum(1, t / .003) * g
        o = int(k * .085 * SR); out[o:o + len(s)] += s[:len(out) - o]
    e = int(.13 * SR); y = out.copy(); y[e:] += .25 * out[:-e]
    return norm(y, .9)
def question():
    d = .4; n = int(d * SR); return norm(osc(np.linspace(500, 900, n), d, 'tri') * dec(n, 5), .45)
def ding():
    d = 1.4; n = int(d * SR); return norm(reverb((osc(1568, d) + .4 * osc(3136, d) + .2 * osc(4704, d)) * dec(n, 4), 1.2, .35), .6)
def chime():
    out = np.zeros(int(1.8 * SR))
    for k, f in enumerate((1175, 1397, 1760, 2349)):
        s = (osc(f, 1) + .3 * osc(2 * f, 1)) * dec(SR, 5) * .3; o = int(k * .07 * SR); out[o:o + SR] += s
    return norm(reverb(out, 1.2, .35), .55)
def sting_low():
    d = 3.0; n = int(d * SR); x = np.zeros(n)
    for f in (55, 58.3, 82.4, 87.3, 110): x += osc(f, d, 'saw') * .3
    x = filt(x, hi=900) * att(n, .03) * dec(n, 2.2); x += osc(40, d) * dec(n, 3) * .8
    return norm(reverb(x, 2, .3), .9)
def heart():
    o = np.zeros(int(.7 * SR))
    for t0, a in ((0, 1), (.2, .7)):
        d = .22; s = osc(np.linspace(70, 40, int(d * SR)), d) * dec(int(d * SR), 9) * a; i = int(t0 * SR); o[i:i + len(s)] += s
    return norm(filt(o, hi=300), .9)
def step():
    d = .16; n = int(d * SR); return norm(osc(np.linspace(80, 45, n), d) * dec(n, 10) + filt(noise(n), hi=900) * dec(n, 30) * .6, .5)
def cloth():  # venda deslizando / amarrando
    d = .7; n = int(d * SR); e = bell(n) ** 1.2 * (1 + .6 * np.sin(2 * np.pi * 9 * T(d)))
    return norm(filt(noise(n), lo=1500, hi=7000) * e, .5)
def breath():
    d = 1.6; n = int(d * SR); e = np.concatenate([bell(n // 2) ** 2, bell(n - n // 2) ** 2 * .8])
    return norm(filt(noise(n), lo=300, hi=2500) * e, .3)
def final():
    d = 3.0; n = int(d * SR); x = sum(osc(f, d, 'saw') for f in (73.4, 110, 146.8, 174.6)) / 4
    return norm(reverb(filt(x, hi=1400) * att(n, .01) * dec(n, 1.8) + boom()[:n] * .7, 2.4, .4), .95)
def click():
    d = .12; n = int(d * SR); return norm(filt(noise(n), lo=1500, hi=8000) * dec(n, 40) + osc(np.linspace(1800, 900, n), d) * dec(n, 25) * .6, .7)
def bell_ring():  # sino de notificacao
    d = 2.2; n = int(d * SR); t = T(d); x = np.zeros(n)
    for k, t0 in enumerate((0, .16, .32)):
        i = int(t0 * SR); L = n - i
        for f, g in ((1318.5, 1), (2637, .35), (3520, .25), (4186, .15)):
            x[i:] += osc(f * (1 + .002 * k), L / SR)[:L] * np.exp(-np.linspace(0, 6, L)) * g * (1 - .25 * k)
    return norm(reverb(x, 1.2, .3), .6)
def lock_rattle():
    o = np.zeros(int(.9 * SR))
    for k in range(6):
        d = .05; s = filt(noise(int(d * SR)), lo=2500, hi=9000) * dec(int(d * SR), 20) + osc(3200 + 400 * k, d) * dec(int(d * SR), 30) * .4
        i = int(k * .13 * SR); o[i:i + len(s)] += s
    return norm(o, .5)
def unlock():
    d = 1.0; n = int(d * SR); x = osc(np.linspace(400, 1600, n), d, 'tri') * dec(n, 5) * .5 + filt(noise(n), lo=3000) * dec(n, 30) * .5
    return norm(reverb(x + shimmer()[:n] * .6, 1.2, .35), .7)
def sparkle(): return shimmer() * .8
# ambiencias
def babble():  # "voz" de desenho do Cibito (silabas sem palavras, timbre agudo)
    out = np.zeros(int(.75 * SR)); t0 = 0
    for k in range(4 + int(rng.random() * 2)):
        d = .07 + rng.random() * .06; n = int(d * SR); t = T(d); f0 = 430 + 160 * rng.random()
        f = f0 * (1 + .25 * np.sin(np.pi * t / d)); src = osc(f, d, 'saw')
        F1, F2 = [(800, 1200), (500, 1700), (350, 2300), (650, 1000), (400, 800)][int(rng.random() * 5)]
        v = filt(src, lo=F1 * .7, hi=F1 * 1.4) + .6 * filt(src, lo=F2 * .8, hi=F2 * 1.25)
        i = int(t0 * SR); out[i:i + n] += v[:len(out) - i] * np.sin(np.pi * t / d) ** .6; t0 += d + .015
        if t0 > .66: break
    return norm(reverb(out, .5, .15), .55)
def energy_pulse():
    d = .7; n = int(d * SR); return norm(osc(np.linspace(90, 50, n), d) * dec(n, 6) + filt(noise(n), lo=2000, hi=7000) * bell(n) * .3, .6)
def whoosh_soft(): return whoosh(.5, 3000) * .7
def roar():  # grito de poder (energia + rugido grave, sem voz)
    d = 2.2; n = int(d * SR); t = T(d); x = filt(osc(95 + 25 * np.sin(2 * np.pi * 3 * t), d, 'saw') * (1 + .5 * filt(noise(n), hi=60) * 5), hi=1500)
    return norm(reverb(x * att(n, .1) * fadeout(np.ones(n), .6) + energy()[:n] * .5, 1.5, .3), .8)
def zap():
    d = .25; n = int(d * SR); return norm(filt(noise(n), lo=2500, hi=9000) * dec(n, 14) * (np.sin(2 * np.pi * 70 * T(d)) > 0), .45)
def thunder():
    d = 3.2; n = int(d * SR); x = filt(noise(n), hi=300) * dec(n, 2.5) * (1 + .6 * np.sin(2 * np.pi * 3 * T(d)))
    c = filt(noise(n), lo=1500) * dec(n, 25) * .5; return norm(reverb(x + c, 1.5, .3), .9)
def glass():
    o = np.zeros(int(1.2 * SR))
    for k in range(14):
        f = 3000 + rng.random() * 5000; d = .25; s_ = osc(f, d) * dec(int(d * SR), 14) * (.3 + .4 * rng.random())
        i = int(rng.random() * .7 * SR); o[i:i + len(s_)] += s_
    return norm(o, .45)
def sting_hi():
    d = 1.6; n = int(d * SR); t = T(d); x = np.zeros(n)
    for f in (1661, 1760, 1865, 2217): x += osc(f * (1 + .006 * np.sin(2 * np.pi * 6.5 * t)), d, 'saw')
    x = filt(x, lo=900, hi=6000) * att(n, .02) * dec(n, 2.5)
    return norm(reverb(x, 1.2, .35), .55)
def punch():  # soco: estalo seco + baque grave
    d = .7; n = int(d * SR); t = T(d)
    thud = osc(np.linspace(140, 45, n), d) * dec(n, 9); crack = filt(noise(n), lo=1800, hi=9000) * dec(n, 45)
    body = filt(noise(n), lo=150, hi=1200) * dec(n, 16)
    return norm(reverb(thud * 1.2 + crack * .9 + body * .7, .6, .18), .95)
def whiff():  # braco cortando o ar
    d = .22; n = int(d * SR); e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return norm(filt(noise(n), lo=1200, hi=7000) * e * np.linspace(.4, 1, n), .6)
def block():  # defesa: impacto abafado + vibracao
    d = .6; n = int(d * SR); x = osc(np.linspace(220, 90, n), d, 'tri') * dec(n, 10) + filt(noise(n), lo=600, hi=4000) * dec(n, 25) * .8
    return norm(reverb(x, .5, .2), .85)
def clash():  # choque de punhos: explosao + estalo + cauda
    d = 2.4; n = int(d * SR); x = punch()[:n] if len(punch()) >= n else np.pad(punch(), (0, n - len(punch())))
    x = x + osc(np.linspace(70, 28, n), d) * dec(n, 2.6) * 1.2 + filt(noise(n), hi=2500) * dec(n, 5) * .6
    return norm(reverb(x, 1.8, .35), 1)
def amb_night(d):
    n = int(d * SR); t = T(d); cr = osc(4600, d) * ((np.sin(2 * np.pi * 28 * t) > .2) * (np.sin(2 * np.pi * .9 * t) > 0)) * .04
    return cr + filt(noise(n), lo=80, hi=400) * .12
def amb_town(d):
    n = int(d * SR); x = filt(noise(n), lo=100, hi=700) * .12
    for k in range(int(d / 1.4)):
        L = int(.09 * SR); b = osc(np.linspace(3200, 4400, L), .09) * bell(L) * .06; i = int(rng.random() * max(.1, d - .2) * SR); x[i:i + L] += b[:len(x[i:i + L])]
    return x
def amb_room(d):
    n = int(d * SR); return filt(noise(n), lo=60, hi=300) * .1 + osc(60, d) * .015
def amb_space(d):
    n = int(d * SR); t = T(d); x = osc(55, d) * .3 + osc(82.7, d) * .2 + osc(110.4, d, 'tri') * .05
    x += filt(noise(n), lo=2500, hi=6000) * .05 * (1 + np.sin(2 * np.pi * .2 * t)); return x * np.minimum(1, t / 1.0) * .35
def wind(d):
    n = int(d * SR); t = T(d); return filt(noise(n), lo=150, hi=900) * (.5 + .5 * np.sin(2 * np.pi * .17 * t + 1)) * .22
def drone(d):
    n = int(d * SR); t = T(d); x = osc(55, d) * .5 + osc(55.8, d) * .5 + osc(110.6, d, 'tri') * .15 + filt(noise(n), lo=3000, hi=6000) * .03 * (1 + np.sin(2 * np.pi * .3 * t))
    return x * np.minimum(1, t / 1.0) * .25

# ---------- efeitos novos (Jotaro / Star Platinum) ----------
def tstop():  # o tempo para: sucao reversa -> "DONG" grave com brilho de vidro -> cauda longa
    d = 4.0; n = int(d * SR); t = T(d); x = np.zeros(n)
    sw = int(.55 * SR); w = np.linspace(0, 1, sw) ** 3
    x[:sw] += filt(noise(sw), lo=400, hi=7000) * w * .6 + osc(np.linspace(80, 900, sw), sw / SR, 'saw')[:sw] * w * .15
    i = sw; L = n - i; tt = np.arange(L) / SR
    dong = sum(osc(f, (L + 2) / SR)[:L] * np.exp(-tt * k) * g for f, k, g in ((55, 1.1, 1), (110.5, 1.6, .5), (164, 2.2, .3), (220.7, 3, .25), (331, 4, .15)))
    x[i:] += dong * .9 + filt(noise(L), lo=3000) * np.exp(-tt * 9) * .3
    gl = np.zeros(L)
    for k in range(10):
        f = 2500 + rng.random() * 4000; s0 = int(rng.random() * .4 * SR); LL = int(.8 * SR)
        gl[s0:s0 + LL] += osc(f, .8)[:len(gl[s0:s0 + LL])] * dec(LL, 5)[:len(gl[s0:s0 + LL])] * .12
    x[i:] += gl
    return norm(reverb(x, 3.0, .45), 1)
def tstop_short():
    x = tstop(); n = int(1.2 * SR); return x[:n] * np.linspace(1, 0, n) ** .5
def tresume():  # o tempo volta: varredura reversa subindo + estalo
    d = 1.4; n = int(d * SR); w = np.linspace(0, 1, n)
    x = filt(noise(n), lo=600, hi=8000) * w ** 2.5 + osc(np.linspace(150, 1600, n), d, 'saw') * w ** 3 * .25
    x = x * fadeout(np.ones(n), .02); k = int(.25 * SR); snap = filt(noise(k), lo=1500) * dec(k, 25) + osc(np.linspace(300, 60, k), .25) * dec(k, 12)
    return norm(np.concatenate([x, snap * .8]), .9)
def tresume_short():
    x = tresume(); return x[int(.8 * SR):]
def bullet_whiz():
    d = 1.0; n = int(d * SR); t = T(d); f = 1800 * np.exp(-t * 1.2) + 500
    return norm(filt(noise(n), lo=1500, hi=6000) * bell(n) ** 2 * .5 + osc(f, d) * bell(n) ** 3 * .25, .6)
def ting():  # bala presa nos dedos: metal agudo
    d = 1.5; n = int(d * SR); x = sum(osc(f, d) * dec(n, k) * g for f, k, g in ((3150, 6, 1), (4790, 8, .6), (6620, 10, .4), (8300, 12, .2)))
    return norm(reverb(x + filt(noise(n), lo=5000) * dec(n, 60) * .5, 1.0, .3), .55)
def rumble():  # "ゴゴゴ": ronco grave tremulando
    d = 2.6; n = int(d * SR); t = T(d); x = filt(noise(n), lo=30, hi=180) * (1 + .7 * np.sin(2 * np.pi * 7 * t)) + osc(41, d) * .4 * (1 + .5 * np.sin(2 * np.pi * 7 * t))
    return norm(x * att(n, .2) * fadeout(np.ones(n), .7), .85)
def ghost():  # espirito saindo do corpo
    d = 2.4; n = int(d * SR); t = T(d); x = sum(osc(f * (1 + .02 * np.sin(2 * np.pi * 4 * t + k)), d) for k, f in enumerate((330, 392, 466, 554))) / 4
    return norm(reverb(x * bell(n) ** .6 * (1 + .4 * np.sin(2 * np.pi * 9 * t)) + filt(noise(n), lo=800, hi=4000) * bell(n) * .2, 2, .55), .55)
def clang():  # grade da cela batendo
    d = 2.0; n = int(d * SR); x = sum(osc(f, d) * dec(n, k) * g for f, k, g in ((187, 2.5, 1), (412, 3.5, .7), (733, 5, .5), (1121, 6, .35), (1687, 8, .25)))
    return norm(reverb(x + filt(noise(n), lo=1000) * dec(n, 40) * .8, 1.6, .35), .95)
def buzzer():  # erro / bloqueado
    d = .6; n = int(d * SR); return norm(filt(osc(110, d, 'sq') + osc(116, d, 'sq'), hi=2000) * att(n, .01) * fadeout(np.ones(n), .05), .55)
def creak():  # letreiro rangendo antes de cair
    d = 1.2; n = int(d * SR); t = T(d); f = 300 + 120 * np.sin(2 * np.pi * 1.3 * t)
    return norm(filt(osc(f, d, 'saw') * (np.sin(2 * np.pi * 23 * t) > .3), lo=200, hi=2500) * bell(n), .5)
def rush():  # ORA ORA ORA: dezenas de socos por segundo
    d = 1.9; n = int(d * SR); x = np.zeros(n); p = punch(); i = 0; k = 0
    while i < n - 100:
        g = .5 + .5 * rng.random(); L = min(len(p), n - i); x[i:i + L] += p[:L] * g; i += int((.045 + .03 * rng.random()) * SR); k += 1
    return norm(x * (.6 + .4 * np.linspace(0, 1, n)), 1)
def debris():  # pedacos caindo
    o = np.zeros(int(1.6 * SR))
    for k in range(18):
        d = .08 + .1 * rng.random(); L = int(d * SR); s_ = filt(noise(L), lo=300 + 2000 * rng.random(), hi=6000) * dec(L, 12) + osc(200 + 600 * rng.random(), d) * dec(L, 18) * .4
        i = int(rng.random() * 1.3 * SR); o[i:i + L] += s_[:len(o[i:i + L])] * (.3 + .7 * rng.random())
    return norm(o, .7)
def gunshot():
    d = 1.6; n = int(d * SR); x = filt(noise(n), lo=800, hi=9000) * dec(n, 35) * 1.2 + osc(np.linspace(160, 50, n), d) * dec(n, 14)
    return norm(reverb(x, 1.4, .35), 1)
def buzz():  # mosca
    d = 1.8; n = int(d * SR); t = T(d); f = 190 + 25 * np.sin(2 * np.pi * 3.3 * t)
    return norm(filt(osc(f, d, 'saw'), lo=150, hi=3000) * (1 + .6 * np.sin(2 * np.pi * 37 * t)) * bell(n) ** .5, .45)
def scribble():  # lapis em alta velocidade
    d = 2.4; n = int(d * SR); t = T(d); e = (np.sin(2 * np.pi * 14 * t) > -.2) * (.6 + .4 * np.sin(2 * np.pi * 3 * t))
    return norm(filt(noise(n), lo=2500, hi=9000) * e * fadeout(np.ones(n), .2), .45)
def pin():
    return norm(np.concatenate([stamp()[:int(.3 * SR)] * .8, np.zeros(int(.02 * SR))]) , .8)
def gold():  # brilho dourado do Stand rival
    d = 2.4; n = int(d * SR); x = np.zeros(n)
    for k, f in enumerate((587, 740, 880, 1175, 1480)):
        i = int(k * .06 * SR); L = n - i; x[i:] += osc(f, (L + 2) / SR)[:L] * np.exp(-np.linspace(0, 4, L)) * .25
    e = energy(); e = np.pad(e, (0, max(0, n - len(e))))[:n]
    return norm(reverb(x + e * .3, 1.8, .45), .6)
def dash():  # arrancada
    d = .7; n = int(d * SR); w = np.linspace(0, 1, n); return norm(filt(noise(n), lo=500, hi=6000) * np.sin(np.pi * w) ** .7 + osc(np.linspace(90, 40, n), d) * dec(n, 6) * .6, .85)
def mega_punch():  # golpe final: soco + explosao + subgrave
    d = 3.5; n = int(d * SR); p = punch(); x = np.zeros(n); x[:len(p)] += p * 1.2
    x += osc(np.linspace(65, 24, n), d) * dec(n, 1.8) * 1.3 + filt(noise(n), hi=1800) * dec(n, 4) * .7 + filt(noise(n), lo=3000) * dec(n, 20) * .4
    return norm(reverb(x, 2.4, .35), 1)
def twinkle():  # "brilho" do rival sumindo no ceu
    d = 1.2; n = int(d * SR); x = osc(2637, d) * dec(n, 5) + osc(3951, d) * dec(n, 7) * .6 + osc(5274, d) * dec(n, 9) * .4
    return norm(reverb(x, 1.2, .4), .5)
def birds():
    o = np.zeros(int(1.8 * SR))
    for k in range(7):
        d = .12; L = int(d * SR); f0 = 2500 + 1500 * rng.random(); s_ = osc(np.linspace(f0, f0 * 1.3, L), d) * bell(L) * .5
        i = int(rng.random() * 1.5 * SR); o[i:i + L] += s_[:len(o[i:i + L])]
    return norm(o + filt(noise(len(o)), lo=1000, hi=4000) * bell(len(o)) * .3 * np.sin(np.linspace(0, 60, len(o))) ** 2, .5)

# ---------------- EFEITOS NOVOS (roda de adaptacao, escola, corrida, ringue) ----------------
def lp(a, b, x): return a + (b - a) * x
def metal(fs, d, k=3.0, amp=None):  # parciais inarmonicos de metal
    t = T(d); x = sum((amp[i] if amp else 1 / (i + 1)) * osc(f, d) * np.exp(-t * k * (1 + .35 * i)) for i, f in enumerate(fs)); return x
def clank():  # "ka-chunk": trava metalica pesada + baque + brilho dourado
    d = 1.6; n = int(d * SR); t = T(d)
    hit_ = metal([187, 431, 742, 1123, 1790, 2633], d, 4.5) * .9
    thud = osc(62 * np.exp(-t * 6) + 36, d) * np.exp(-t * 7) * 1.1
    clk = filt(noise(n), lo=1500, hi=9000) * np.exp(-t * 90) * .8
    sh = filt(noise(n), lo=4000) * np.exp(-t * 3) * .12 * (1 + np.sin(2 * np.pi * 9 * t)) / 2
    x = np.zeros(n); k2 = int(.055 * SR); x[k2:] += (metal([210, 520, 1300], d, 9) * .5)[:n - k2]  # segundo "chunk"
    return norm(reverb(hit_ + thud + clk + sh + x, 1.4, .28), .95)
def clank_big():
    c = clank(); d = len(c) / SR; t = T(d); n = len(c)
    sub = osc(45 * np.exp(-t * 3) + 26, d) * np.exp(-t * 3.5); sw = filt(noise(n), lo=200, hi=3000) * np.exp(-t * 5) * .4
    return norm(c + sub * .9 + sw, 1)
def clank_mega():
    a = clank_big(); b = boom(); n = max(len(a), len(b)); x = np.zeros(n); x[:len(a)] += a; x[:len(b)] += b * .8
    d = n / SR; t = T(d); x += metal([523, 659, 784, 1046, 1318], d, 1.2) * .25 * (t < 6)
    return norm(reverb(x, 2.8, .35), 1)
def ratchet():  # catraca antes do giro
    d = .14; n = int(d * SR); x = np.zeros(n)
    for k in range(5):
        i = int(k * .025 * SR); L = int(.008 * SR); x[i:i + L] += filt(noise(L), lo=2500)[:len(x[i:i + L])] * (.5 + k * .1)
    return x
def wheel_appear():  # particulas convergindo + acorde brilhante subindo
    d = 1.4; n = int(d * SR); t = T(d); r = (t / d) ** 2
    x = filt(noise(n), lo=3000, hi=9000) * r * .3 + sum(osc(f * (1 + .5 * r), d) for f in (523, 784, 1046)) * r * .18
    return norm(reverb(x, 1.6, .4), .7)
def title_hit():
    a = boom(); return a * .8
def chalk():
    d = .22; n = int(d * SR); t = T(d); return filt(noise(n), lo=2500, hi=8000) * (np.abs(np.sin(2 * np.pi * 28 * t)) ** 3) * np.exp(-t * 4) * .5
def paper():
    d = .35; n = int(d * SR); return filt(noise(n), lo=1500, hi=7000) * bell(n) ** 2 * .6
def tension():
    d = 1.6; t = T(d); return norm(osc(110, d, 'saw') * .2 + osc(116.5, d, 'saw') * .2, .5) * np.minimum(1, t / .3) * np.exp(-t * 1.5)
def gulp():
    d = .3; t = T(d); return osc(320 * np.exp(-t * 8) + 120, d) * np.exp(-t * 14) * .6
def tick_fast():
    d = 1.2; n = int(d * SR); x = np.zeros(n); tt = 0; k = 0
    while tt < d - .02:
        i = int(tt * SR); L = int(.012 * SR); x[i:i + L] += (filt(noise(L), lo=3000) * dec(L, 8))[:len(x[i:i + L])] * (.6 if k % 2 else .9); k += 1; tt += lp(.12, .035, tt / d)
    return x
def stamp():
    d = .5; t = T(d); n = len(t); return norm(osc(90 * np.exp(-t * 10) + 50, d) * np.exp(-t * 12) + filt(noise(n), hi=2000) * np.exp(-t * 30) * .6, .8)
def gasp():  # "ohhh" da turma (vogais sintetizadas)
    d = 1.0; t = T(d); n = len(t); x = np.zeros(n)
    for k in range(6):
        f0 = 180 + 90 * rng.random(); v = osc(f0 * (1 + .03 * np.sin(2 * np.pi * 4 * t)), d, 'saw'); x += filt(v, lo=350, hi=1100) * (.6 + .4 * rng.random())
    return norm(x * np.minimum(1, t / .08) * np.exp(-t * 2.2), .5)
def confetti():
    d = .6; n = int(d * SR); x = np.zeros(n)
    for k in range(14):
        i = int(rng.random() * .45 * SR); L = int(.03 * SR); x[i:i + L] += filt(noise(L), lo=3000)[:len(x[i:i + L])] * rng.random() * .5
    return x + pop()[:n] * .5 if len(pop()) >= n else x
def cheer():  # torcida comemorando (rajada)
    d = 2.5; n = int(d * SR); t = T(d); x = filt(noise(n), lo=300, hi=3500) * .5
    for k in range(10):
        f0 = 250 + 300 * rng.random(); x += filt(osc(f0 * (1 + .08 * np.sin(2 * np.pi * (2 + 3 * rng.random()) * t)), d, 'saw'), lo=400, hi=1500) * .12
    return norm(x * np.minimum(1, t / .25) * np.exp(-t * .9), .6)
def crowd_roar():
    c = cheer(); d = len(c) / SR; t = T(d); return norm(c + filt(noise(len(c)), lo=150, hi=900) * np.exp(-t * .8) * .4, .8)
def crowd_ooh(): return gasp() * 1.2
def murmur():
    d = 2.5; t = T(d); n = len(t); x = np.zeros(n)
    for k in range(8):
        f0 = 120 + 80 * rng.random(); m = (np.sin(2 * np.pi * (3 + 4 * rng.random()) * t + k) > .2) * 1.0; x += filt(osc(f0, d, 'saw'), lo=300, hi=1200) * filt(m, hi=20)
    return norm(x * bell(n) ** .3, .4)
def grumble(): return murmur() * .9
def scrape():  # tropeco: tenis raspando
    d = .4; n = int(d * SR); t = T(d); return filt(noise(n), lo=1200, hi=5000) * (1 - t / d) * (1 + np.sin(2 * np.pi * 40 * t)) * .3
def boing():
    d = .45; t = T(d); f = 180 + 520 * (1 - np.exp(-t * 9)) + 25 * np.sin(2 * np.pi * 22 * t); return osc(f, d) * np.exp(-t * 5) * .6
def hop():
    d = .25; t = T(d); return osc(260 + 300 * (1 - np.exp(-t * 15)), d) * np.exp(-t * 10) * .5
def slide_whistle():
    d = 1.0; t = T(d); f = 600 + 900 * np.sin(np.pi * t / d * 1.0); return osc(f, d) * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .1) * .35
def propeller():
    d = 5.0; t = T(d); n = len(t); return filt(noise(n), lo=200, hi=2000) * (.5 + .5 * np.sin(2 * np.pi * 13 * t)) * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .4) * .4
def zip():
    d = .2; t = T(d); return osc(900 + 1500 * t / d, d, 'tri') * bell(len(t)) * .25
def thud():
    d = .5; t = T(d); n = len(t); return norm(osc(70 * np.exp(-t * 8) + 40, d) * np.exp(-t * 10) + filt(noise(n), hi=800) * np.exp(-t * 25) * .5, .8)
def tape():
    d = .4; n = int(d * SR); t = T(d); return filt(noise(n), lo=2000, hi=8000) * np.exp(-t * 18) * .8 + osc(1400, d) * np.exp(-t * 30) * .2
def slowmo_out(): return slowmo()[::-1].copy() * .6
def lights_on():  # refletor ligando: "TUM" eletrico com zumbido
    d = 1.6; t = T(d); n = len(t); return norm(osc(55 * np.exp(-t * 4) + 30, d) * np.exp(-t * 4) + filt(noise(n), lo=80, hi=300) * np.exp(-t * 6) * .4 + osc(120, d, 'saw') * .06 * np.exp(-t * 1.5), .9)
def rope():
    d = .5; t = T(d); return osc(95 * (1 + .02 * np.sin(2 * np.pi * 9 * t)), d, 'tri') * np.exp(-t * 6) * .5
def bell_box():  # sino do ringue: dim-dim
    x = np.zeros(int(1.6 * SR)); b = metal([880, 2210, 3300, 4500], 1.4, 2.2) * .5
    for k in (0, .32): i = int(k * SR); x[i:i + len(b)] += b[:len(x) - i]
    return x
def dodge(): return whoosh(.25, 6000) * .6
def dizzy():  # passarinhos de desenho
    d = 1.4; t = T(d); x = np.zeros(len(t))
    for k in range(5):
        i = int(k * .26 * SR); L = int(.12 * SR); tt = T(.12); x[i:i + L] += (osc(2600 + 900 * np.sin(2 * np.pi * 18 * tt), .12) * bell(L))[:len(x[i:i + L])] * .25
    return x
def gloves():
    d = .3; t = T(d); n = len(t); return filt(noise(n), hi=1500) * np.exp(-t * 25) * .7 + osc(110, d) * np.exp(-t * 20) * .4
def bonk():  # soco no poste: metal + "bonk" de desenho
    d = 1.2; t = T(d); return norm(metal([310, 740, 1180, 1950], d, 3.5) * .8 + osc(420 * np.exp(-t * 6) + 200, d) * np.exp(-t * 9) * .7, .95)
def trip():
    d = .6; t = T(d); return osc(800 * np.exp(-t * 4) + 200, d, 'tri') * np.exp(-t * 3) * .4 + scrape()[:len(t)] if len(scrape()) >= len(t) else osc(500, d) * .1
def spin():
    d = 1.8; t = T(d); n = len(t); return filt(noise(n), lo=400, hi=3500) * (.5 + .5 * np.sin(2 * np.pi * (6 + 10 * t / d) * t)) * np.minimum(1, t / .2) * np.minimum(1, (d - t) / .2) * .5
def stomp():
    d = .6; t = T(d); return osc(50 * np.exp(-t * 5) + 30, d) * np.exp(-t * 7) * .8
def amb_arena(d):
    n = int(d * SR); t = T(d); x = filt(noise(n), lo=150, hi=2500) * .12 * (1 + .25 * np.sin(2 * np.pi * .3 * t))
    for k in range(int(d * 1.5)):
        i = int(rng.random() * max(.1, d - 1) * SR); L = int(.6 * SR); s = filt(noise(L), lo=500, hi=3000) * bell(L) * .1 * rng.random(); x[i:i + L] += s[:len(x[i:i + L])]
    return x
def amb_stadium(d):
    n = int(d * SR); t = T(d); x = filt(noise(n), lo=200, hi=3500) * .22 * (1 + .3 * np.sin(2 * np.pi * .4 * t))
    for k in range(int(d * 2)):
        i = int(rng.random() * max(.1, d - .5) * SR); L = int(.4 * SR); f0 = 1800 + 900 * rng.random(); s = osc(f0, .4) * bell(L) * .03; x[i:i + L] += s[:len(x[i:i + L])]  # apitos/assobios
    return x
def amb_class(d):
    n = int(d * SR); x = filt(noise(n), lo=100, hi=1500) * .03
    for k in range(int(d * 1.2)):  # passarinhos la fora
        i = int(rng.random() * max(.1, d - .3) * SR); L = int(.1 * SR); tt = T(.1); s = osc(3000 + 800 * np.sin(2 * np.pi * 25 * tt), .1) * bell(L) * .035; x[i:i + L] += s[:len(x[i:i + L])]
    return x
def amb_mind(d):
    n = int(d * SR); t = T(d); return (osc(55, d) * .25 + osc(82.4, d) * .15 + filt(noise(n), lo=2000, hi=8000) * .04) * (1 + .2 * np.sin(2 * np.pi * .25 * t))
def amb_run(d):  # passadas de varios corredores na pista
    n = int(d * SR); x = np.zeros(n); st = step()
    for r in range(4):
        tt = rng.random() * .3; per = .3 + .03 * r
        while tt < d - .1:
            i = int(tt * SR); e = min(n, i + len(st)); x[i:e] += st[:e - i] * (.5 + .3 * rng.random()); tt += per
    return x
AMB = {'amb_arena': amb_arena, 'amb_stadium': amb_stadium, 'amb_class': amb_class, 'amb_mind': amb_mind, 'amb_run': amb_run}
G = {k: v for k, v in globals().items() if callable(v) and k in {s[1] for s in SFX} and k not in AMB}
miss = {s[1] for s in SFX} - set(G) - set(AMB)
if miss: raise SystemExit(f'efeitos sem gerador: {miss}')
CUTS = sorted({t for t, k, v in SFX if k in AMB and k != 'amb_run'} | {TOTAL})
fx = np.zeros(N); amb = np.zeros(N); cache = {}
def add(buf, t, s, v):
    i = int(max(0, t) * SR); e = min(N, i + len(s)); buf[i:e] += s[:e - i] * v
for t, k, v in SFX:
    if k in AMB:
        if k == 'amb_run':
            nxt = [c for c in D['cuts'] if c > t + .3]; end = nxt[0] if nxt else TOTAL
        else:
            nxt = [c for c in CUTS if c > t + .3]; end = nxt[0] if nxt else TOTAL
        s = AMB[k](end - t + .35); k2 = int(.35 * SR); s[-k2:] *= np.linspace(1, 0, k2); s[:int(.2 * SR)] *= np.linspace(0, 1, int(.2 * SR))
        add(amb, t, s, v)
    else:
        if k not in cache or k in ('data', 'cheer', 'gasp', 'murmur'): cache[k] = G[k]()
        add(fx, t, cache[k], v)

# ---------------- TRILHA ORIGINAL ----------------
# Tres climas, tudo sintetizado aqui (nenhuma musica de terceiros):
#  escola  — re menor, 92 bpm: pizzicato + celesta + pad, misteriosa e curiosa; cresce quando a roda gira
#  corrida — mi menor, 150 bpm: bateria acelerada, baixo em semicolcheias, metais e guitarra; quebra comica
#  luta    — re menor, 120 bpm (meio tempo): taikos, metais graves e coro; tema heroico no fim
def lp(a, b, x): return a + (b - a) * x
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, a=.005, r=.05):
    e = np.ones(n); ka = max(1, int(a * SR)); kr = max(1, min(n, int(r * SR))); e[:ka] = np.linspace(0, 1, ka); e[-kr:] *= np.linspace(1, 0, kr); return e
def lowpass_env(x, f0, f1, k):
    n = len(x); out = np.zeros(n); bs = 2048
    for i in range(0, n, bs):
        f = f1 + (f0 - f1) * np.exp(-k * i / SR); out[i:i + bs] = filt(np.pad(x[i:i + bs], (0, max(0, bs - len(x[i:i + bs])))), hi=f)[:len(x[i:i + bs])]
    return out
def note(m, d, kind='pluck'):
    t = T(d); f = hz(m)
    if kind == 'pluck': return (osc(f, d) + .4 * osc(2 * f, d) + .15 * osc(3 * f, d)) * np.minimum(1, t / .004) * np.exp(-6 * t)
    if kind == 'pizz': return (osc(f, d) + .5 * osc(2 * f, d, 'tri') + .2 * osc(3 * f, d)) * np.minimum(1, t / .003) * np.exp(-9 * t)
    if kind == 'celesta': return (osc(f, d) + .4 * osc(4 * f, d) * np.exp(-t * 8) + .2 * osc(2 * f, d)) * np.minimum(1, t / .002) * np.exp(-2.6 * t)
    if kind == 'pad':
        x = sum(osc(f * dt, d, 'saw') for dt in (.994, 1, 1.006)) / 3
        return filt(x, hi=1300) * np.minimum(1, t / .9) * np.minimum(1, np.maximum(0, d - t) / .7)
    if kind == 'strings':
        x = sum(osc(f * dt * (1 + .003 * np.sin(2 * np.pi * 5.5 * t + dt)), d, 'saw') for dt in (.996, 1.002, 1.007)) / 3
        return filt(x, lo=120, hi=2600) * np.minimum(1, t / .35) * np.minimum(1, np.maximum(0, d - t) / .4)
    if kind == 'choir':
        x = sum(osc(f * dt * (1 + .004 * np.sin(2 * np.pi * 5 * t + dt * 9)), d, 'saw') for dt in (.996, 1.004))
        return filt(x, lo=250, hi=2200) * np.minimum(1, t / 1.0) * np.minimum(1, np.maximum(0, d - t) / .8) * .6
def kick2():
    d = .35; t = T(d); return osc(48 + 120 * np.exp(-t * 35), d) * np.exp(-t * 9) + filt(noise(len(t)), lo=2000) * np.exp(-t * 120) * .25
def snare():
    d = .3; t = T(d); n = len(t); return filt(noise(n), lo=1200, hi=7000) * np.exp(-t * 16) * .8 + osc(190 * np.exp(-t * 3), d) * np.exp(-t * 22) * .6
def hat2(op=False):
    d = .35 if op else .06; n = int(d * SR); return filt(noise(n), lo=7000) * dec(n, 8 if op else 45) * .35
def crash():
    d = 2.5; n = int(d * SR); return filt(noise(n), lo=3500) * dec(n, 2.2) * .5
def taiko():
    d = .8; t = T(d); n = len(t); return osc(62 * np.exp(-t * 6) + 40, d) * np.exp(-t * 6) + filt(noise(n), hi=700) * np.exp(-t * 30) * .5
def bassn(m, d, acc=1):
    n = int(d * SR); x = osc(hz(m), d, 'saw') * .7 + osc(hz(m) / 2, d, 'sq') * .25
    x = lowpass_env(x, 2400 * acc, 380, 9) * env(n, .004, .03); return np.tanh(x * 1.6) * .8
def brass(m, d, stab=True):
    n = int(d * SR); x = sum(osc(hz(m) * dt, d, 'saw') for dt in (.993, 1, 1.007)) / 3
    return lowpass_env(x, 4200, 900 if stab else 1600, 10 if stab else 2.5) * env(n, .012 if stab else .06, .06 if stab else .25)
def gtr(m, d):
    n = int(d * SR); x = sum(osc(hz(m + k), d, 'saw') * g for k, g in ((0, 1), (7, .8), (12, .6)))
    return filt(np.tanh(x * 3.5), lo=90, hi=3200) * env(n, .003, .02) * np.exp(-T(d) * 18)
mus = np.zeros(N)
def P(t, s, g=1):
    if t < 0 or t >= TOTAL: return
    add(mus, t, s, g)
c = lambda k: CUE[k]
def seq(t0, t1, bpm, fn):  # chama fn(t, k) a cada semicolcheia
    S16 = 60 / bpm / 4; t = t0; k = 0
    while t < t1 - .01: fn(t, k); t += S16; k += 1
CH = {'Dm': [38, 50, 53, 57], 'Bb': [34, 46, 50, 53], 'Gm': [31, 43, 46, 50], 'A': [33, 45, 49, 52], 'F': [29, 41, 45, 48], 'C': [36, 48, 52, 55],
      'Em': [40, 52, 55, 59], 'Cm7': [36, 48, 52, 55], 'D': [38, 50, 54, 57], 'B': [35, 47, 51, 54], 'G': [31, 43, 47, 50], 'Am': [33, 45, 48, 52]}
def prog_at(t, t0, bpm, prog): return CH[prog[int((t - t0) / (4 * 60 / bpm)) % len(prog)]]
def pads(t0, t1, bpm, prog, g=.25, kind='pad', octave=12):
    B = 60 / bpm; t = t0
    while t < t1 - .05:
        L = min(4 * B, t1 - t); ch = prog_at(t, t0, bpm, prog)
        for m in ch[1:]: P(t, note(m + octave, L + .4, kind), g / 3)
        t += 4 * B
def hitchord(t, ch, g=.6):
    for m in CH[ch][1:]: P(t, brass(m + 12, 1.1), g / 3); P(t, note(m + 12, 1.8, 'choir'), g / 4)
    P(t, bassn(CH[ch][0], 1.0, 1), g * .8); P(t, kick2(), g * 1.2); P(t, taiko(), g); P(t, crash(), g * .7)
def gap(t0, t1):
    i0, i1 = int(t0 * SR), int(t1 * SR); k = int(.04 * SR); mus[i0:i0 + k] *= np.linspace(1, 0, k); mus[i0 + k:i1] = 0
# --- A) gancho: pulso grave + coro, golpes no clank
for t in (0, .6): P(t, note(38, 1.2, 'strings'), .25)
P(.05, note(50, 4.0, 'choir'), .22); P(.05, note(57, 4.0, 'choir'), .18); hitchord(CK0 := c('M_hook') + 1.12, 'Dm', .7); hitchord(2.42, 'Bb', .6); hitchord(2.95, 'Dm', .55)
# --- B) espaco mental: pad etereo + celesta
pads(c('M_mind'), c('M_school'), 70, ['Dm', 'Bb', 'F', 'C'], .3); [P(c('M_mind') + .2 + k * .43, note([74, 77, 81, 77, 76, 72, 74, 69][k % 8], 1.4, 'celesta'), .12) for k in range(17)]
# --- C) escola: pizzicato curioso (re menor, 92 bpm)
BS = 92; PROG_S = ['Dm', 'Gm', 'A', 'Dm']
def school_beat(t0, t1, g=.3, cel=True):
    def f(t, k):
        ch = prog_at(t, t0, BS, PROG_S)
        if k % 4 == 0: P(t, note(ch[0] + 12, .5, 'pizz'), g)
        if k % 4 == 2: P(t, note(ch[[1, 2, 3, 2][(k // 4) % 4]] + 12, .4, 'pizz'), g * .7)
        if cel and k % 8 == 6: P(t, note(ch[3] + 24 + (k // 8 % 2) * 2, 1.0, 'celesta'), g * .45)
    seq(t0, t1, BS, f)
school_beat(c('M_school'), c('M_exam') + .2, .34); pads(c('M_school'), c('M_exam'), BS, PROG_S, .12, 'strings')
school_beat(c('M_exam'), c('M_wheel'), .3, False); [P(c('M_exam') + k * .65, note(38, .6, 'strings'), .18) for k in range(6)]  # tensao: nota repetida grave
# a roda aparece: cordas subindo -> clank
t0 = c('M_wheel'); [P(t0 + k * .16, note(62 + k, .5, 'celesta'), .1 + k * .008) for k in range(14)]; P(t0, note(50, c('M_spin') - t0 + .3, 'strings'), .3); P(t0 + .8, note(57, c('M_spin') - t0 - .5, 'strings'), .25)
hitchord(c('M_spin'), 'Dm', .6)
# o cerebro analisa: arpejo acelerando sobre pulso
def brain(t, k):
    ch = prog_at(t, c('M_brain'), 110, ['Dm', 'Bb', 'F', 'A']); P(t, note(ch[1 + k % 3] + 24, .35, 'celesta'), .16)
    if k % 4 == 0: P(t, kick2(), .25)
    if k % 2 == 1: P(t, hat2(), .2)
seq(c('M_brain'), c('M_easy'), 110, brain); pads(c('M_brain'), c('M_easy'), 110, ['Dm', 'Bb', 'F', 'A'], .2, 'strings')
# facil! resolucao em re maior + resultado (leve e engracado)
for m in (50, 54, 57, 62): P(c('M_easy'), note(m + 12, 2.0, 'celesta'), .2); P(c('M_easy'), note(m, 2.2, 'strings'), .12)
school_beat(c('M_res'), c('M_first'), .3); P(c('M_first'), note(62, 2.2, 'choir'), .25); P(c('M_first'), note(69, 2.2, 'choir'), .2)
# --- D) corrida (mi menor, 150 bpm)
BR = 150; PR = ['Em', 'C', 'D', 'B']
def race_drums(t0, t1, g=.55, dbl=True):
    def f(t, k):
        s = k % 16
        if s in (0, 8) or (dbl and s in (6, 14)): P(t, kick2(), g)
        if s in (4, 12): P(t, snare(), g * .85)
        P(t, hat2(s == 14), g * (.55 if s % 4 else .75))
    seq(t0, t1, BR, f)
def race_bass(t0, t1, g=.45):
    def f(t, k): ch = prog_at(t, t0, BR, PR); P(t, bassn(ch[0] + (12 if k % 4 == 2 else 0), 60 / BR / 4 * .9, 1), g * (.8 + .2 * (k % 4 == 0)))
    seq(t0, t1, BR, f)
def race_stabs(t0, t1, g=.3):
    def f(t, k):
        if k % 16 in (6, 14):
            for m in prog_at(t, t0, BR, PR)[1:]: P(t, brass(m + 12, .18), g / 3)
        if k % 2 == 0 and k % 16 not in (6, 14): P(t, gtr(prog_at(t, t0, BR, PR)[0] + 12, .16), g * .5)
    seq(t0, t1, BR, f)
MELR = [(71, 2), (74, 2), (76, 3), (74, 1), (71, 2), (69, 2), (67, 4), (66, 2), (67, 2), (69, 3), (71, 1), (74, 4), (76, 4)]
def melody(t0, t1, bpm, mel, g=.3, oct_=0, kind='brass'):
    t = t0; i = 0; S = 60 / bpm / 2
    while t < t1 - .05:
        m, d = mel[i % len(mel)]; L = min(d * S, t1 - t)
        P(t, brass(m + oct_, L * .95, stab=False) if kind == 'brass' else note(m + oct_, L * 1.1, kind), g); t += d * S; i += 1
P(c('M_race'), note(52, 3.0, 'strings'), .25); race_drums(c('M_race') + 1.0, c('M_start') - .05, .3, False)  # pulso de espera
gap(c('M_start') - .05, c('M_start') + .25)
race_drums(c('M_start') + .25, c('M_last'), .55); race_bass(c('M_start') + .25, c('M_last'), .45); race_stabs(c('M_run') + 2, c('M_last'), .3)
hitchord(c('M_last'), 'Em', .6); race_drums(c('M_last'), c('M_comic'), .65); race_bass(c('M_last'), c('M_comic'), .5); race_stabs(c('M_last'), c('M_comic'), .35); melody(c('M_last'), c('M_comic'), BR, MELR, .3)
# quebra comica: so baixo saltitante + chimbal (os efeitos comicos ficam na frente)
def comic(t0, t1, bpm=150, g=.35):
    def f(t, k):
        ch = prog_at(t, t0, bpm, ['Em', 'Am', 'B', 'Em'])
        if k % 4 == 0: P(t, note(ch[0] + 12, .25, 'pizz'), g)
        if k % 4 == 2: P(t, note(ch[2] + 12, .2, 'pizz'), g * .8)
        if k % 2 == 0: P(t, hat2(), g * .5)
        if k % 8 == 4: P(t, snare(), g * .35)
    seq(t0, t1, bpm, f)
comic(c('M_comic'), c('M_comicend'), 150, .4); race_drums(c('M_comic') + 5.5, c('M_comicend'), .35)
# nao adiantava -> chegada triunfal
race_drums(c('M_comicend'), c('M_finish') - .1, .6); race_bass(c('M_comicend'), c('M_finish') - .1, .5)
gap(c('M_finish') - .1, c('M_finish') + .15); hitchord(c('M_finish') + .15, 'Em', .75); melody(c('M_finish') + .4, c('M_fight') - .3, 120, [(71, 3), (74, 1), (76, 4), (79, 4), (78, 2), (76, 2), (71, 4)], .32)
pads(c('M_finish') + .3, c('M_fight') - .2, 120, ['C', 'D', 'Em', 'Em'], .25, 'choir')
# --- E) luta (re menor, 120 bpm, meio tempo epico)
BF = 120; PF = ['Dm', 'Bb', 'C', 'A']
def fight_drums(t0, t1, g=.6, full=True):
    def f(t, k):
        s = k % 16
        if s in (0, 10): P(t, taiko(), g)
        if full and s == 8: P(t, snare(), g * .8)
        if full and s % 2 == 0: P(t, hat2(), g * .4)
        if s in (3, 6): P(t, kick2(), g * .6)
    seq(t0, t1, BF, f)
def fight_bass(t0, t1, g=.45):
    def f(t, k):
        if k % 4 == 0 or k % 16 == 14: P(t, bassn(prog_at(t, t0, BF, PF)[0], .2, .9), g)
    seq(t0, t1, BF, f)
for i, t in enumerate([79.75, 80.05, 80.35, 80.75]): P(t, taiko(), .5 + .1 * i)
pads(c('M_fight'), c('M_combat1'), BF, PF, .22, 'strings', 0)
fight_drums(c('M_combat1'), c('M_wheel2') - .4, .55); fight_bass(c('M_combat1'), c('M_wheel2') - .4, .45); pads(c('M_combat1'), c('M_wheel2') - .4, BF, PF, .2, 'strings', 0)
gap(c('M_wheel2') - .4, c('M_wheel2')); hitchord(c('M_wheel2'), 'Dm', .8); P(c('M_wheel2'), note(50, 2.5, 'choir'), .3); P(c('M_wheel2'), note(57, 2.5, 'choir'), .25)
MELF = [(62, 3), (65, 1), (69, 4), (67, 2), (65, 2), (64, 4), (62, 3), (64, 1), (65, 4), (69, 2), (72, 2), (74, 6), (73, 2)]
fight_drums(c('M_pro'), c('M_desp'), .65); fight_bass(c('M_pro'), c('M_desp'), .5); melody(c('M_pro') + 2.0, c('M_desp'), BF, MELF, .3, 12); pads(c('M_pro'), c('M_desp'), BF, PF, .22, 'choir')
# desesperados: suspense; estrategias absurdas: comico com taiko leve
[P(c('M_desp') + k * .5, note(38, .45, 'pizz'), .3) for k in range(12)]; P(c('M_desp'), note(50, 6, 'strings'), .2)
comic(c('M_comic2'), c('M_nope'), 120, .4); fight_drums(c('M_comic2'), c('M_nope'), .3, False)
gap(c('M_nope'), c('M_nope') + .3); hitchord(c('M_nope') + .3, 'Bb', .5)
# a roda continuava girando: tema heroico completo
hitchord(c('M_epic'), 'Dm', .7); fight_drums(c('M_epic'), c('M_final'), .7); fight_bass(c('M_epic'), c('M_final'), .55); melody(c('M_epic') + .2, c('M_final'), BF, MELF, .36, 12); pads(c('M_epic'), c('M_final'), BF, PF, .3, 'choir')
# --- F) final: suspense (so cordas graves e coracao), silencio antes da palavra final, golpe e acorde maior
P(c('M_final'), note(38, c('M_ada') - c('M_final') - 1.2, 'strings'), .3); P(c('M_final') + 4, note(45, c('M_ada') - c('M_final') - 5.2, 'strings'), .22)
P(c('M_ada') - 2.6, note(62, 2.4, 'choir'), .18)
gap(c('M_ada') - .45, c('M_ada')); hitchord(c('M_ada'), 'D', 1.0)
for m in (50, 54, 57, 62, 66): P(c('M_ada') + .05, note(m + 12, c('M_end') - c('M_ada'), 'choir'), .14); P(c('M_ada') + .05, brass(m + 12, c('M_end') - c('M_ada') - .2, stab=False), .08)
mus = reverb(mus, 1.6, .22)[:N]

# ---------------- MIXAGEM ----------------
def rd(f):
    w = wave.open(f); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768; ch = w.getnchannels(); w.close()
    return a.reshape(-1, ch).mean(1) if ch > 1 else a
v = rd('audio/narracao.wav'); voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
_sp = v[np.abs(v) > .01]; VK = 10 ** ((20 * np.log10(np.sqrt(np.mean(_sp ** 2)) + 1e-9) + 15.6) / 20) if len(_sp) else 1.0
k = int(.12 * SR); ve = np.convolve(np.abs(voice), np.ones(k) / k, mode='same'); vl = np.clip(ve / (.06 * VK), 0, 1)
sm = np.zeros(N); a_, r_ = 1 - np.exp(-1 / (.02 * SR)), 1 - np.exp(-1 / (.16 * SR)); st = 64
for i in range(0, N, st):
    prev = sm[i - 1] if i else 0; x = vl[i]; cc = a_ if x > prev else r_; sm[i:i + st] = prev + (x - prev) * (1 - (1 - cc) ** st)
duck_mus = 1 - .6 * sm; duck_amb = 1 - .5 * sm; duck_fx = 1 - .35 * sm
fx = np.tanh(fx * .9); M = np.tanh(mus / (np.percentile(np.abs(mus), 99.7) + 1e-9) * .75); M = M / np.max(np.abs(M))
mix_m = voice * 1.0 + (fx * .38 * duck_fx + amb * .42 * duck_amb + M * .42 * duck_mus) * VK
d = int(.011 * SR); SB = (fx * .38 * duck_fx + M * .42 * duck_mus + amb * .2) * VK; side = np.concatenate([np.zeros(d), SB[:-d]]) - SB
Lc = mix_m + .28 * side; Rc = mix_m - .28 * side
fo = int(.8 * SR); Lc[-fo:] *= np.linspace(1, 0, fo); Rc[-fo:] *= np.linspace(1, 0, fo)
pk = max(np.max(np.abs(Lc)), np.max(np.abs(Rc))); Lc /= max(1, pk / .97); Rc /= max(1, pk / .97)
w = wave.open('audio/mix_final.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.stack([Lc, Rc], 1) * 32767).astype(np.int16).tobytes()); w.close()
print('ok', round(N / SR, 2), 's | pico', round(pk, 3), '| efeitos:', len(SFX))
