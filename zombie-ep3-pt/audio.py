# Trilha sonora do episodio 2: efeitos sintetizados, ambiencias e trilha original, mixados SOB a narracao.
# Vozes (audio/vozes.json): a narracao e o Ethan ficam como vieram do ElevenLabs. Os outros personagens ganham um timbre
# proprio por PSOLA (Praat "Change gender": muda o tom e as formantes sem o som metalico do phase vocoder), com mudancas
# pequenas para soar natural: Daniel quase no tom da narracao com o timbre um pouco mais escuro; os homens de uniforme
# um pouco mais graves e diferentes entre si; o radio com banda de radio + estatica; Emily mais leve; o aviso do numero
# desconhecido so com o filtro de leitura.
# Saida: audio/mix_final.wav (estereo, 44.1 kHz). Rodar com o python que tem librosa (/opt/zv/bin/python).
# Linha do tempo: tudo e escrito no tempo da narracao (como em blocos.json; BT(i) = inicio do bloco i) e convertido
# para o tempo do episodio pelas pausas sem narracao de audio/gaps_adj.json (MS/ME/MP). A voz e cortada nas pausas e
# recolocada; cada pausa ganha seus proprios efeitos e musica (secao PAUSAS, tempo local de cada pausa).
import numpy as np, wave, json, os, parselmouth
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
rng = np.random.default_rng(12)
def W(t): return float(t)          # ep2: a voz e nativa em portugues, sem conversao de tempo
def K(t, r=1.0): return 1.0
_w = wave.open('audio/narracao.wav'); TOTALA = _w.getnframes() / _w.getframerate(); _w.close(); NA = int(TOTALA * SR)
GAPS = [tuple(g) for g in json.load(open('audio/gaps_adj.json'))]     # (instante na voz, duracao, id)
B = json.load(open('blocos.json')); TK = json.load(open('audio/tokens.json'))
def BT(i): return B[i - 1][0]
def GT(gid): return [a for a, d, g in GAPS if g == gid][0]
def wt(word, near):   # instante da palavra mais perto de 'near' (tokens da transcricao)
    c = [t for t in TK if t[0].lower().strip('.,!?…"') == word]; return min(c, key=lambda t: abs(t[1] - near))[1] if c else near
def MS(t): return W(t) + sum(d for a, d, _ in GAPS if a < t)     # inicio de trecho -> tempo do episodio
def ME(t): return W(t) + sum(d for a, d, _ in GAPS if a <= t)    # fim de trecho (inclui a pausa que comeca ali)
MP = ME                                                       # evento pontual: depois de uma pausa no mesmo instante
GS = {}; _o = 0
for a, d, i in GAPS: GS[i] = (W(a) + _o, d); _o += d          # inicio de cada pausa no tempo do episodio
TOTAL = TOTALA + _o; N = NA + int(round(_o * SR))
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
def Ps(t, s, g=1): add(mus, t, s, g)            # tempo do episodio
def P(t, s, g=1): Ps(MP(t), s, g)                # tempo da narracao
def drone(t0, t1, ms=(38, 45), g=.3):            # trechos esticam por cima das pausas
    a, b = MS(t0), ME(t1)
    for m in ms: Ps(a, note(m, b - a + .8, 'pad'), g / len(ms))
def pulse(t0, t1, step=.75, m=26, g=.5):
    t, e = MS(t0), ME(t1)
    while t < e: Ps(t, note(m, step * 1.2, 'bass'), g); t += step
def ticks(t0, t1, step=.5, g=.4):
    t, e = MS(t0), ME(t1)
    while t < e: Ps(t, tick(), g); t += step
def drums(t0, t1, step=.36, g=.6):
    t, e = MS(t0), ME(t1); k = 0
    while t < e:
        Ps(t, taiko(), g * (1 if k % 4 == 0 else .55));
        if k % 2: Ps(t + step / 2, tick(), .5)
        t += step; k += 1
def piano(t0, seq, dt=.9, g=.2, raw=False):
    s = t0 if raw else MP(t0)
    for k, m in enumerate(seq):
        if m: Ps(s + k * dt, note(m, 2.4, 'piano'), g)
def sm_(g, k=.012): k = int(k * SR); return np.convolve(g, np.ones(k) / k, mode='same')
def ringback(d):     # tom de chamada no fone
    t = T(d); g = sm_(((t % 4) < 2).astype(float)); return filt((osc(440, d) + osc(480, d)) * .5 * g, lo=300, hi=3400) * .7
def sit():           # tres tons descendentes: chamada falhou
    parts = []
    for f, dd in ((913.8, .27), (1370.6, .27), (1776.7, .38)):
        t = T(dd); parts.append(osc(f, dd) * np.minimum(1, t / .01) * np.minimum(1, (dd - t) / .01))
    return filt(np.concatenate(parts), lo=300, hi=3400) * .5
def siren(d):        # sirene distante
    t = T(d); x = osc(720 + 260 * np.sin(2 * np.pi * .21 * t), d, 'tri')
    return norm(reverb(filt(x, lo=350, hi=1600) * bell(len(t)) ** .7, 2.0, .55, 2500), .5)
def sniff():
    d = .7; n = int(d * SR); x = np.zeros(n)
    for k in range(3):
        L = int(.11 * SR); i = int(k * .19 * SR); x[i:i + L] += (filt(noise(L), lo=1200, hi=5500) * bell(L) ** 1.5)[:len(x[i:i + L])]
    return norm(x, .5)
def crickets(d):
    t = T(d); x = np.zeros(len(t))
    for f, r, ph in ((4300, .62, 0), (4700, .81, .3)):
        g = ((t * 26) % 1 < .5).astype(float) * (((t + ph) % r) < .14)
        x += osc(f, d) * sm_(g, .004)
    return filt(x, lo=2500, hi=7000) * .05
def heli(d):         # helicoptero distante
    t = T(d); n = len(t); g = sm_((np.sin(2 * np.pi * 10.5 * t) > .2).astype(float), .01)
    x = filt(noise(n), lo=50, hi=420) * (.35 + .65 * g) + osc(42, d) * .2
    return x * bell(n) ** .5 * .8
def rustle(d):
    n = int(d * SR); x = np.zeros(n)
    for k in range(int(d * 9)):
        L = int(.07 * SR); i = int(rng.random() * max(1, n - L)); x[i:i + L] += filt(noise(L), lo=1500, hi=7000) * bell(L) * (.3 + .7 * rng.random())
    return norm(x, .4)
def rattle():        # macaneta / fechadura
    d = .5; n = int(d * SR); x = np.zeros(n)
    for k in range(5):
        c = click(); i = int((k * .085 + .01 * rng.random()) * SR); x[i:i + len(c)] += c[:len(x[i:i + len(c)])] * (.6 + .4 * rng.random())
    return x
def far(x, hi=700): return norm(reverb(filt(x, hi=hi), 1.8, .5, 1500), np.max(np.abs(x)) * .8)

def X(gid, lt, s, v=1.0): add(fx, GS[gid][0] + lt, s, v)
def M(gid, lt, s, g=1.0): Ps(GS[gid][0] + lt, s, g)
def Ag(gid, l0, l1, gen, v=1.0, f=.5): s0 = GS[gid][0]; Araw(s0 + l0, s0 + l1, gen, v, f)
def pianoG(gid, lt, seq, dt=.9, g=.12): piano(GS[gid][0] + lt, seq, dt, g, raw=True)

# abertura (cold open): cada corte seco ganha um impacto; a horda, a corrida, a janela; silencio tenso no esconderijo;
# Arthur se transformando; o aviso no celular sobe com um riser e cai no preto antes da narracao
def riser(d):        # tensao subindo: serra que sobe + ruido que abre
    n = int(d * SR); t = T(d); u = t / d
    return norm((osc(90 * 2 ** (u * 2.2), d, 'saw') * .25 + filt(noise(n), lo=900, hi=7000) * u ** 2 * .7) * u ** 1.6, .9)
def stab():          # impacto de corte (tambor grave + estalo)
    n = int(1.4 * SR); return norm(reverb(pad(taiko(), n) + pad(hit(), n) * .6 + filt(noise(n), lo=2000, hi=8000) * dec(n, 35) * .35, 1.6, .35), 1)
def drop():          # queda no preto
    n = int(3.6 * SR); return norm(pad(boom(3.6), n) + pad(taiko(), n) * .7, 1)

# ---- efeitos novos do episodio 2 ----
def birds(d):        # passarinhos de manha (pios curtos e esparsos)
    n = int(d * SR); x = np.zeros(n)
    for k in range(int(d * 1.6)):
        L = int(.09 * SR); i = int(rng.random() * max(1, n - L)); f0 = 2600 + 1800 * rng.random()
        s = osc(np.linspace(f0, f0 * (1.25 + .3 * rng.random()), L), .09) * bell(L) ** 2 * .1
        for r in range(1 + int(rng.random() * 3)): j = i + int(r * .11 * SR); x[j:j + L] += s[:len(x[j:j + L])]
    return x
def hum(d, f=50, k=1.0):   # zumbido eletrico de geladeira / equipamento
    t = T(d); return (osc(f, d) * .5 + osc(2 * f, d) * .3 + osc(3 * f, d) * .1) * .035 * k + filt(noise(len(t)), lo=60, hi=250) * .03 * k
def clink():         # garrafa de vidro/plastico batendo
    d = .5; n = int(d * SR); x = np.zeros(n)
    for k in range(3):
        L = int(.2 * SR); i = int(k * .07 * SR); f = 1800 + rng.random() * 1400; x[i:i + L] += (osc(f, .2) * dec(L, 25) * (.8 - .2 * k))[:len(x[i:i + L])]
    return norm(reverb(x + filt(noise(n), lo=2000) * dec(n, 40) * .2, .5, .2), .55)
def clang():         # lixeira de metal derrubada na rua
    d = 1.8; n = int(d * SR); x = filt(noise(n), lo=500, hi=6000) * dec(n, 6) * .6
    for f in (310, 523, 790, 1210): x += osc(f, d) * dec(n, 4 + rng.random() * 3) * .25
    return norm(reverb(x + pad(thump(), n) * .7, 1.2, .35), 1)
def scrape(d=.6):    # gaveta deslizando / garras no concreto
    n = int(d * SR); t = T(d); g = (.6 + .4 * np.sin(2 * np.pi * 38 * t)); return norm(filt(noise(n), lo=500, hi=3500) * g * bell(n) ** .6, .5)
def page():          # pagina virando
    d = .35; n = int(d * SR); return norm(filt(noise(n), lo=1800, hi=8000) * bell(n) ** 3, .35)
def latch():         # trinco / barra de porta de saida
    d = .4; n = int(d * SR); return norm(pad(click(), n) + pad(osc(220 * np.exp(-T(d) * 9) + 120, d) * dec(n, 14), n) * .7 + filt(noise(n), lo=800, hi=4000) * dec(n, 30) * .4, .8)
def boot(s=1.0):     # bota pesada no piso
    d = .22; n = int(d * SR); return norm(osc(80 * np.exp(-T(d) * 16) + 45, d) * dec(n, 11) * .8 + filt(noise(n), lo=300, hi=2600) * dec(n, 26) * .9, .75 * s)
def boots(d, rate=1.6, s=1.0, fade=None):
    n = int(d * SR); x = np.zeros(n); t = 0
    while t < d - .25:
        st = boot(s); i = int(t * SR); x[i:i + len(st)] += st[:len(x[i:i + len(st)])]; t += 1 / rate * (1 + .05 * rng.standard_normal())
    if fade: x *= np.interp(T(d), [0, d], fade)
    return x
def run(d, rate=3.6, s=1.0): return steps(d, rate, s)
def static(d, k=1.0):     # estatica de radio
    n = int(d * SR); t = T(d); g = .55 + .45 * (np.sin(2 * np.pi * 7 * t + 3 * np.sin(2 * np.pi * 1.3 * t)) > -.3)
    return filt(noise(n), lo=900, hi=5500) * g * .3 * k + filt(noise(n), lo=200, hi=900) * .06 * k
def beep():          # bipe do radio comunicador
    d = .22; n = int(d * SR); return norm(filt(osc(1250, d, 'tri'), hi=4000) * np.minimum(1, T(d) / .005) * np.minimum(1, (d - T(d)) / .01), .45)
def pop():           # notificacao de mensagem (suave)
    d = .5; n = int(d * SR); return norm(reverb((osc(880, d) * dec(n, 14) + osc(1318, d) * dec(n, 10) * .6) * np.minimum(1, T(d) / .004), .5, .2), .5)
def breath(d, rate=.42, k=1.0):   # respiracao pesada e grave (a criatura)
    n = int(d * SR); t = T(d); ph = (t * rate) % 1; env = np.where(ph < .45, np.sin(np.pi * ph / .45), .55 * np.sin(np.pi * np.clip((ph - .5) / .45, 0, 1))) ** 2
    x = filt(noise(n), lo=90, hi=700) * env + osc(52 + 6 * np.sin(2 * np.pi * .3 * t), d, 'saw') * env * .05
    return norm(reverb(filt(x, hi=900), 1.0, .3), .7) * k
def chitter(d=.8):   # estalos da criatura (garganta)
    n = int(d * SR); x = np.zeros(n); t = 0
    while t < d - .05:
        L = int(.02 * SR); i = int(t * SR); x[i:i + L] += (filt(noise(L), lo=1500, hi=6000) * dec(L, 30))[:len(x[i:i + L])]; t += .035 + .03 * rng.random()
    return norm(reverb(x * bell(n), .6, .25), .5)
def claws(d, rate=2.4):   # passos com garras no telhado (quatro apoios)
    n = int(d * SR); x = np.zeros(n); t = 0
    while t < d - .1:
        for o in (0, .09):
            L = int(.05 * SR); i = int((t + o) * SR); x[i:i + L] += (filt(noise(L), lo=1800, hi=7000) * dec(L, 40) * .6 + osc(300, .05) * dec(L, 50) * .3)[:len(x[i:i + L])]
        t += 1 / rate
    return norm(far(x, 6000), .5)
def whump():         # holofotes do centro acendendo (energia)
    d = 2.0; n = int(d * SR); return norm(reverb(osc(55 * np.exp(-T(d) * 2) + 40, d) * dec(n, 3) + filt(noise(n), lo=60, hi=400) * dec(n, 4) * .6, 2.2, .45), .9)
def sirens(d):       # sirenes por toda a cidade (tres, defasadas, distantes)
    x = np.zeros(int(d * SR))
    for k, (f0, r) in enumerate(((680, .21), (760, .17), (610, .26))):
        t = T(d); s = osc(f0 + 240 * np.sin(2 * np.pi * r * t + k * 1.7), d, 'tri'); x += filt(s, lo=350, hi=1700) * (.6 + .4 * np.sin(2 * np.pi * .05 * t + k)) / 3
    return norm(reverb(x, 2.5, .6, 2200), .6)[:len(x)] * np.minimum(1, T(d) / 1.5)
def memory():        # entrada da lembranca: brilho reverso
    d = 1.6; n = int(d * SR); x = (osc(1046, d) + osc(1568, d) * .6 + filt(noise(n), lo=3000, hi=9000) * .3) * np.linspace(0, 1, n) ** 3
    return norm(reverb(x, 1.5, .5), .45)

fx = np.zeros(N); amb = np.zeros(N)
def add(buf, t, s, v=1.0):
    i = int(max(0, t) * SR); e = min(N, i + len(s)); buf[i:e] += s[:e - i] * v
def Araw(s0, s1, gen, v=1.0, f=.4):
    s = gen(s1 - s0 + f); k = int(f * SR); s[:k] *= np.linspace(0, 1, k); s[-k:] *= np.linspace(1, 0, k); add(amb, s0, s, v)
def A(t0, t1, gen, v=1.0, f=.4): Araw(MS(t0), ME(t1), gen, v, f)   # ambiencia com fades (tempo da narracao)

# ---- ambiencias por cena (tempo da narracao) ----
A(0, GT('g_title'), wind, 1.0); A(0, GT('g_title'), city, .6)
A(GT('g_title'), BT(8), room, 1.0); A(GT('g_title'), GT('g_dawn'), crickets, .7); A(BT(8), BT(10), wind, .9); A(BT(10), GT('g_dawn'), room, 1.0)
A(GT('g_dawn'), BT(18), wind, .8); A(GT('g_dawn'), GT('g_silent'), birds, 1.0)
A(BT(18), GT('g_leave'), room, 1.0); A(BT(18), GT('g_leave'), hum, 1.0); A(BT(37), BT(41), wind, .5)
A(GT('g_leave'), GT('g_inside'), wind, .9); A(GT('g_leave'), GT('g_inside'), city, .5)
A(GT('g_inside'), BT(92), room, 1.1); A(GT('g_inside'), BT(92), lambda d: hum(d, 60, .7), 1.0)
A(BT(92), GT('g_dusk'), wind, .8); A(BT(92), GT('g_dusk'), city, .4)
A(GT('g_dusk'), TOTALA, wind, 1.0); A(BT(109), GT('g_gone'), rumble, .35)

# ---- efeitos pontuais (tempo da narracao) ----
MSG_T = [BT(97) - .05, BT(98) - .05, wt('noah', 266.2) - .1, BT(99) - .05, BT(102) - .05, BT(103) - .05]
S = [
 # abertura do episodio, titulos, a mensagem
 (0.0, far(growl(1.8, .8)), .3), (1.6, far(growl(1.4, 1.0)), .25), (BT(2), whoosh(.6), .4), (BT(2), far(hit()), .3), (4.5, hit(), .45),
 (BT(3), whoosh(.6), .35), (BT(4) + .3, vibrate(1.0), .7), (BT(4) + .6, ding(), .35),
 (BT(5) + .2, click(), .3), (BT(5) + .5, click(), .25), (BT(5) + .9, click(), .25), (15.1, hit(), .55), (15.1, whoosh(.4), .3),
 (BT(8), whoosh(.9), .25), (BT(10) + .3, rustle(.4), .3),
 # de manha: sai da casa, ruas silenciosas, o posto
 (BT(11) + .2, creak(1.0), .35), (BT(11) + .6, steps(2.4, 1.9, .8), .5), (BT(12) + .2, steps(BT(16) - BT(12) - .3, 1.9, .6), .4),
 (GT('g_silent') + .1, steps(BT(18) - GT('g_silent') - .2, 1.9, .65), .45), (BT(19) + 1.6, creak(.8), .45),
 # a agua; a voz atras dele; Daniel
 (BT(20) + 1.0, clink(), .7), (BT(20) + 2.2, clink(), .6), (57.7, whoosh(.3), .5), (57.75, clink(), .6), (57.7, hit(), .3),
 (BT(22), steps(1.4, 1.6, .6), .4), (68.2, rustle(.5), .4),
 # barulho na rua; a horda
 (94.3, clang(), .9), (94.4, gasp(), .4), (BT(36) + 2.1, steps(1.9, 2.4, .7), .5),
 (BT(37), steps(BT(41) - BT(37), 1.1, .7, True), .35), (BT(37) + .3, far(growl(2.0, .9)), .45), (99.5, far(growl(1.6, 1.1)), .4),
 (BT(38) + .4, growl(1.8, .85), .45), (BT(39) + .5, far(growl(2.2, .75)), .4), (BT(40) + .4, growl(1.6, 1.0), .4), (106.0, far(growl(2.0, .9)), .35),
 (BT(41) + .2, steps(1.7, 1.9, .55), .4), (BT(41), steps(BT(44) - BT(41), 1.0, .5, True), .3), (110.5, far(growl(2.0, .8)), .3), (BT(43) + .5, far(growl(2.4, .8), 500), .25),
 # a historia do Daniel (lembranca)
 (BT(46) - .9, memory(), .7), (BT(46), steps(BT(48) - BT(46), 1.8, .45), .3), (BT(49), steps(BT(50) - BT(49), 1.8, .45), .3), (BT(50), boots(2.2, 1.7, .5), .3),
 (BT(51) + .2, whoosh(.4), .2), (wt('consegui', 137.0), run(3.0, 3.8, .6), .45), (wt('consegui', 137.0) + .3, gasp(), .3),
 # a mensagem; a estacao de radio
 (BT(54), memory(), .4), (BT(54) + .3, vibrate(.8), .35), (BT(59), static(BT(61) - BT(59)), .22), (BT(59) + .1, beep(), .35), (BT(60) + .2, beep(), .3),
 (BT(64) + .4, steps(2.2, 1.9, .6), .45),
 # o distrito; a porta destrancada
 (GT('g_leave') + .05, steps(BT(67) - GT('g_leave'), 1.9, .5), .4), (BT(67), steps(2.2, 1.9, .5), .4), (BT(68) + .8, latch(), .6), (BT(68) + .9, creak(1.4), .5),
 # dentro: equipamentos, a gaveta, o caderno
 (GT('g_inside') + .05, steps(3.2, 1.8, .5), .35), (BT(71) + .2, click(), .5), (BT(71) + .6, click(), .4), (BT(71) + 1.1, click(), .45), (BT(71) + .8, far(static(.8), 4000), .2),
 (BT(72) + .5, scrape(.7), .7), (BT(72) + 1.6, rustle(.4), .4), (BT(73) + .1, page(), .7), (BT(75) + .2, page(), .6),
 (198.0, hit(), .55), (198.0, whoosh(.4), .3),
 # a porta; os homens de uniforme
 (BT(79) + .25, far(latch(), 2500), .6), (BT(79) + .35, far(creak(1.3), 1800), .45), (BT(80) + .2, rustle(.6), .35), (BT(80) + .4, gasp(), .2),
 (BT(81), boots(BT(83) - BT(81), 1.55, .6, (.5, 1.0)), .55), (BT(82) + .4, rustle(.5), .25), (BT(83) + 1.2, rustle(.4), .2),
 (BT(88) + .1, static(BT(90) - BT(88) + .1), .28), (BT(88) + .1, beep(), .45), (BT(89) - .05, beep(), .4), (BT(90) - .1, beep(), .45),
 (BT(90) + .4, boots(2.6, 1.6, .7, (.6, 1.0)), .6),
 # a fuga pela porta lateral; o caminhao
 (BT(91) + .3, rustle(.5), .45), (BT(91) + .9, run(1.8, 4.0, .8), .6), (BT(91) + 1.7, latch(), .8), (BT(91) + 2.1, gasp(), .35),
 (BT(92), slam(), .9), (BT(92) + .1, run(2.0, 4.2, .9), .7), (BT(92) + .6, far(boots(1.5, 2.5, 1.0), 2500), .5), (BT(92) + 1.0, gasp(), .35),
 (BT(93), gasp(), .45), (BT(93) + .7, gasp(), .3), (BT(93), heart(BT(96) - BT(93)), .6),
 (BT(94) - .6, boots(BT(96) - BT(94) + .6, 1.5, .9, (.6, .4)), .75), (BT(94) + .5, rustle(.5), .15),
 # o celular; as mensagens de Emily; a chamada
 (wt('vibrou', 259.4), vibrate(1.4), .9), *[(t, pop(), .55) for t in MSG_T], (274.6, vibrate(1.0), .7),
 (BT(104) + .7, click(), .45), (BT(104) + .9, ringback(.9), .4),
 # anoitecer; a respiracao; a criatura
 (BT(108) + .6, far(beep(), 1500), .2), (BT(109) + .5, breath(BT(112) - BT(109) + 1, .4, .9), .55), (299.6, steps(.3, 3, .5), .3),
 (BT(112) + .3, breath(2.3, .4, 1.0), .6), (BT(113) + .5, chitter(.6), .35), (BT(113) + 1.2, far(growl(1.8, .6), 500), .3),
 (BT(115), claws(BT(118) + .4 - BT(115), 2.3), .55), (BT(118) + .2, breath(BT(120) - BT(118), .35, 1.0), .5), (BT(119) + .4, chitter(.5), .3),
 (wt('passo', 322.3), step(.9), .6), (wt('passo', 322.3), gasp(), .3), (wt('inclinou', 323.4), chitter(.4), .45), (wt('inclinou', 323.4), whoosh(.3), .2),
 (BT(121), breath(3.5, .35, .9), .5), (BT(122), heart(BT(124) - BT(122)), .55), (BT(123) + .5, chitter(.6), .3),
 (wt('desapareceu', 336.0), scrape(.6), .5), (wt('desapareceu', 336.0) + .3, claws(1.0, 3.2), .5), (wt('desapareceu', 336.0) + 1.0, far(thump(), 900), .35),
 # sirenes; as luzes do centro; o fim
 (338.2, sirens(MS(TOTALA) - MS(338.2) + 2), .75), (wt('luzes', 343.6), whump(), .8), (wt('luzes', 343.6) + .2, far(boom(), 400), .35),
 (BT(130) + .9, far(growl(2.0, .9)), .45), (BT(130) + 1.5, growl(1.6, 1.1), .35), (BT(131), hit(), .6), (BT(131), screech(), .35), (BT(131) + .4, chitter(.8), .4),
 (BT(133) + 2.6, chitter(.5), .3), (BT(134), boom(), .8),
]
for t, s, v in S: add(fx, MP(t), s, v)
# gemidos distantes de infectados nas cenas externas (baixos, sob a voz)
for t, v in [(2.6, .15), (31.5, .1), (44.8, .12), (171.0, .14), (175.0, .12), (247.0, .1), (292.6, .12)]: add(fx, MP(t), far(growl(1.8, .8 + .3 * rng.random())), v)

# ---------------- TRILHA (original, re menor) ----------------
# 1) gancho, titulo e a mensagem
drone(0, BT(4), (38, 44), .32); pulse(.2, BT(4), 1.5, 26, .4); P(4.5, taiko() * 1.4, 1); piano(BT(2), [74, 0, 73, 0, 70, 0, 69], 1.0, .12)
drone(BT(4), BT(11), (38, 41, 45), .24); ticks(BT(5), BT(7), .5, .25); P(15.1, taiko() * 1.2, 1); piano(BT(7), [62, 0, 65, 0, 64, 0, 0, 62, 0, 60, 0, 57], .95, .12)
# 2) de manha: ruas silenciosas
drone(BT(11), BT(18), (50, 57, 62), .18); piano(BT(11) + .5, [69, 0, 0, 67, 0, 0, 65, 0, 0, 64, 0, 62, 0, 0, 64, 0, 0, 65], .95, .1)
# 3) o posto: tensao contida; a voz atras dele
drone(BT(18), 57.7, (38, 45), .22); ticks(BT(19), 57.7, .6, .22); P(57.7, taiko() * 1.4, 1)
drone(57.7, 69.4, (37, 38, 44), .28); pulse(57.9, 69.4, .9, 25, .38)
# 4) o dialogo
drone(69.4, 94.3, (38, 41, 45), .22); pulse(69.4, 94.3, 1.2, 26, .25); piano(84.0, [69, 0, 67, 0, 65, 0, 64, 0, 62], .9, .1)
# 5) a horda passando
P(94.3, taiko() * 1.5, 1); drone(94.3, BT(44), (37, 38, 44), .3); ticks(94.3, BT(44), .5, .28); pulse(96.0, BT(43), .6, 25, .42)
# 6) a historia do Daniel (lembranca)
drone(BT(44), BT(54), (50, 53, 57, 62), .2)
for t, m, d in [(BT(45), 62, 4), (BT(47), 60, 4), (BT(49), 58, 4), (BT(51), 57, 4), (BT(53), 55, 3)]: P(t, note(m, d, 'cello'), .14)
piano(BT(45) + .3, [74, 0, 72, 0, 70, 0, 69, 0, 70, 72, 0, 69, 0, 67, 0, 65, 0, 64, 0, 62], .95, .1); pulse(wt('consegui', 137.0), BT(53), .4, 25, .4)
# 7) a mensagem; a estacao de radio; a decisao
drone(BT(54), BT(65), (38, 45, 50), .24); pulse(BT(59), BT(61), .75, 26, .35); P(BT(64) + .3, taiko(), .7)
# 8) o distrito comercial
drone(BT(65), BT(69), (50, 57), .2); piano(GT('g_leave') + .2, [62, 0, 65, 0, 69, 0, 67, 0, 65, 0, 64], .8, .1)
# 9) dentro da radio; o caderno
drone(BT(69), 197.9, (38, 41, 45), .22); ticks(BT(73), 197.9, .5, .22); P(197.95, taiko() * 1.4, 1); drone(197.9, BT(79), (37, 38, 44), .3); P(198.2, note(62, 4.0, 'cello'), .16)
# 10) os homens no corredor; o radio
drone(BT(79), BT(91), (37, 38, 44), .3); pulse(BT(81), BT(91), .9, 26, .35); ticks(BT(88), BT(91), .4, .25)
# 11) a fuga
drums(BT(91), BT(93), .26, .7); drone(BT(91), BT(93), (38, 44, 50), .3); P(BT(91), taiko() * 1.5, 1)
drone(BT(93), BT(96), (37, 38), .3); ticks(BT(93), BT(96), .8, .2)
# 12) as mensagens de Emily
drone(BT(96), BT(104), (50, 54, 57, 62), .22); piano(BT(97), [66, 0, 69, 0, 74, 0, 73, 0, 71, 0, 69, 0, 66, 0, 69, 71, 0, 74], .7, .13); P(BT(100), note(62, 3.5, 'cello'), .16)
drone(BT(104), BT(107), (38, 45), .22); P(GT('g_call') + .1, note(50, 3.0, 'cello'), .14)
# 13) anoitecer; o ruido
drone(BT(107), BT(112), (38, 45, 50), .24); ticks(BT(109), BT(112), .7, .22)
# 14) a criatura
drone(BT(112), GT('g_gone'), (25, 26, 37, 38), .32); P(306.62, taiko() * 1.5, 1); pulse(BT(115), BT(118), .9, 25, .35)
for t, m in [(BT(114), 74), (BT(116), 75), (BT(119), 74), (BT(121), 73), (BT(123), 74)]: P(t, note(m, 3.2, 'cello'), .07)
P(wt('inclinou', 323.4), taiko(), .7)
# 15) sirenes; as luzes; o comeco
drone(GT('g_gone'), BT(134), (38, 44, 45, 50), .3); pulse(BT(125), BT(130), .75, 26, .4); P(wt('luzes', 343.6), taiko() * 1.4, 1)
drone(BT(130), BT(134), (38, 41, 45, 50), .3); drums(BT(130) + .9, BT(134), .3, .5); P(BT(131), taiko() * 1.3, 1)
P(BT(134), taiko() * 1.8, 1); drone(BT(134), TOTALA, (25, 26), .4); P(BT(134) + .1, note(38, 2.2, 'cello') + note(45, 2.2, 'cello'), .3)

# ---------------- PAUSAS SEM NARRACAO: efeitos e musica proprios (tempo local de cada pausa) ----------------
# abertura: um impacto por corte; a criatura, os homens, a fuga, a horda, o caderno, a mensagem, as luzes, o olho
X('g_open', 0.0, stab(), .8); X('g_open', .1, breath(1.4, .7, 1.0), .7); X('g_open', .7, chitter(.6), .45)
X('g_open', 1.45, whoosh(.3), .4); X('g_open', 1.5, stab(), .6); X('g_open', 1.5, boots(1.1, 2.2, 1.0), .7)
X('g_open', 2.6, slam(), .9); X('g_open', 2.65, run(1.1, 4.4, 1.0), .7); X('g_open', 2.8, gasp(), .4)
X('g_open', 3.7, stab(), .7); X('g_open', 3.7, growl(1.4, .9), .6); X('g_open', 3.9, growl(1.2, 1.15), .45)
X('g_open', 4.9, heart(1.1), .9); X('g_open', 4.95, hit(), .5)
X('g_open', 6.0, vibrate(.9), .8); X('g_open', 6.1, pop(), .5)
X('g_open', 7.2, sirens(1.2), .6); X('g_open', 7.2, whump(), .6); X('g_open', 7.6, riser(2.1), .8)
X('g_open', 8.4, screech(), .4); X('g_open', 9.7, drop(), 1.0)
M('g_open', 0, note(38, 9.7, 'cello'), .14); M('g_open', 0, note(26, 9.7, 'bass'), .2); M('g_open', 7.2, note(62, 2.4, 'cello'), .08)
# titulo
X('g_title', .1, far(hit()), .25); M('g_title', .1, note(62, 3.0, 'cello'), .16); pianoG('g_title', .3, [74, 0, 69], .9, .14)
# na manha seguinte
for k in range(5): X('g_dawn', .4 + k * .45, tick(), .45)
Ag('g_dawn', 2.4, 6, birds, 1.2); M('g_dawn', 2.4, note(57, 3.6, 'cello'), .12); pianoG('g_dawn', 2.6, [69, 0, 74, 0, 73], .7, .11)
# rua vazia; o posto ao longe
X('g_silent', .1, steps(2.4, 1.9, .5), .35); X('g_silent', 2.9, far(growl(1.8, .7), 500), .14); Ag('g_silent', 0, 5, birds, .5)
# dentro da loja
X('g_store', .3, creak(.5), .15); X('g_store', 2.0, steps(3.0, 1.9, .55), .4); M('g_store', 0, note(45, 5.0, 'cello'), .12)
# impasse
X('g_standoff', 0, heart(3.0), .8)
# a horda passando la fora
X('g_horde', 0, steps(7.0, 1.2, .8, True), .5); X('g_horde', .2, growl(2.2, .9), .55); X('g_horde', 1.4, growl(1.8, 1.1), .45); X('g_horde', 2.6, far(growl(2.0, .8)), .45)
X('g_horde', 2.4, heart(2.4), .5); X('g_horde', 4.8, growl(2.0, .95), .55); X('g_horde', 5.6, far(growl(1.4, 1.2)), .4)
# esperando o grupo sumir
X('g_wait', 0, steps(2.6, 1.0, .5, True), .3); X('g_wait', .5, far(growl(2.0, .8), 500), .25); X('g_wait', 3.2, gasp(), .25); X('g_wait', 3.4, rustle(.5), .3)
pianoG('g_wait', 2.6, [62, 0, 61, 0, 57], .6, .09)
# nunca mais vi os outros
X('g_flash', 1.0, memory(), .5); M('g_flash', 0, note(57, 4.0, 'cello'), .14); pianoG('g_flash', .2, [69, 0, 67, 0, 62], .7, .11)
# saindo da loja
X('g_leave', .1, creak(.8), .4); X('g_leave', .3, steps(2.8, 1.9, .7), .5); X('g_leave', 3.0, steps(3.0, 1.9, .45), .35); Ag('g_leave', 3, 6, wind, 1.0)
M('g_leave', .2, note(50, 5.6, 'cello'), .14); pianoG('g_leave', .4, [62, 0, 0, 65, 0, 0, 69, 0, 0, 67], .6, .1)
# o distrito; a estacao
X('g_district', .2, steps(4.6, 1.9, .5), .35); X('g_district', 1.2, far(growl(1.8, .8), 500), .12); X('g_district', 2.6, far(beep(), 3000), .2)
M('g_district', 0, note(53, 5.0, 'cello'), .12)
# a porta destrancada; o corredor escuro
X('g_inside', .1, creak(1.6), .5); X('g_inside', 1.8, steps(2.2, 1.8, .55), .45); M('g_inside', 0, note(45, 4.0, 'cello'), .13)
# o nome no caderno
X('g_notebook', 0, heart(4.0), 1.0); M('g_notebook', 0, note(62, 4.0, 'cello'), .14)
# imoveis embaixo da janela
X('g_corridor', 0, heart(3.0), .8); X('g_corridor', .8, rustle(.6), .25)
# correndo ate o caminhao
X('g_run', 0, run(2.5, 4.2, 1.0), .75); X('g_run', .3, run(2.2, 4.0, .9), .6); X('g_run', 2.4, thump(), .5); X('g_run', 2.6, gasp(), .45); X('g_run', 3.3, gasp(), .35)
X('g_run', .4, far(boots(2.0, 2.4, 1.0), 2000), .45); M('g_run', 0, taiko() * 1.3, 1)
# os passos se afastam
X('g_hide', 0, boots(2.8, 1.5, .8, (.5, .1)), .7); X('g_hide', 0, heart(3.0), .5); X('g_hide', 3.6, gasp(), .35); X('g_hide', 4.4, gasp(), .2)
# chamando...
X('g_call', .0, ringback(4.0), .45)
# o dia acabando
Ag('g_dusk', 0, 5, wind, 1.0); X('g_dusk', .2, steps(2.4, 1.9, .5), .3); X('g_dusk', 2.6, far(sirens(2.2), 600), .12)
M('g_dusk', 0, note(50, 5.0, 'cello'), .14); pianoG('g_dusk', .3, [62, 0, 0, 61, 0, 0, 57], .7, .1)
# escutando
X('g_listen', 0, breath(3.0, .4, 1.0), .6); X('g_listen', .2, heart(2.8), .45)
# a criatura se levanta
X('g_creature', .2, breath(2.6, .45, 1.0), .55); X('g_creature', .9, chitter(.7), .45); X('g_creature', 2.7, chitter(.5), .35); X('g_creature', 2.9, far(growl(1.6, .55), 500), .35)
M('g_creature', 0, note(74, 5.0, 'cello') * .5 + note(75, 5.0, 'cello') * .5, .08)
# ela continua olhando
X('g_watch', 0, breath(2.0, .35, .9), .45); X('g_watch', 2.0, heart(2.0), .7)
# o telhado vazio
X('g_gone', .2, far(claws(.8, 3.0), 3000), .3); X('g_gone', 1.6, gasp(), .35); X('g_gone', 2.3, gasp(), .2)
# as luzes do centro; sirenes
X('g_sirens', 0, far(boom(), 500), .35); X('g_sirens', 1.2, heli(3.6), .3); Ag('g_sirens', 0, 5, wind, .9)
# continua...
M('g_end', .1, note(38, 3.9, 'cello'), .16); M('g_end', .1, note(45, 3.9, 'cello'), .12); pianoG('g_end', .4, [62, 0, 57], .9, .12)
mus = reverb(mus, 2.2, .3)[:N]

# ---------------- VOZES: separa os personagens ----------------
def rd(f):
    w = wave.open(f); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768; ch = w.getnchannels(); w.close()
    return a.reshape(-1, ch).mean(1) if ch > 1 else a
v = rd('audio/narracao.wav'); voice = np.zeros(NA); voice[:min(NA, len(v))] = v[:NA]
def psola(seg, fr=1.0, f0=0, rg=1.0):   # fr: formantes (x), f0: nova mediana do tom em Hz (0 = igual), rg: amplitude da entonacao
    s = parselmouth.Sound(seg, sampling_frequency=SR)
    y = parselmouth.praat.call(s, 'Change gender', 60, 400, fr, f0, rg, 1.0).values[0].astype(np.float64)
    return np.pad(y, (0, max(0, len(seg) - len(y))))[:len(seg)]
def treat(t0, t1, fr=1.0, f0=0, rg=1.0, hi=None, lo=None, radio=False):
    i0, i1 = int(t0 * SR), min(NA, int(t1 * SR)); seg = voice[i0:i1].copy(); r0 = np.sqrt(np.mean(seg ** 2)) + 1e-9
    y = psola(seg, fr, f0, rg) if (fr != 1 or f0 or rg != 1) else seg
    if hi or lo: y = filt(y, lo=lo, hi=hi)
    if radio: y = np.tanh(filt(y, lo=450, hi=3200, order=3) * 3.0) / 3.0; y = y + static(len(y) / SR, .35)[:len(y)] * r0 * 1.2
    y *= r0 / (np.sqrt(np.mean(y ** 2)) + 1e-9)
    k = int(.03 * SR); w = np.ones(len(y)); w[:k] = np.linspace(0, 1, k); w[-k:] = np.linspace(1, 0, k)
    voice[i0:i1] = voice[i0:i1] * (1 - w) + y * w
VZ = json.load(open('audio/vozes.json'))   # [inicio, fim, quem] no tempo da voz
# tom original medido: narracao 132 Hz, Daniel 132, uni1 132, uni2 146, radio 178, Emily 164
FX = {'daniel': dict(fr=.95, f0=125, rg=.95, hi=7500), 'uni1': dict(fr=.92, f0=116, rg=.85, hi=6500), 'uni2': dict(fr=1.04, f0=128, rg=.85, lo=110, hi=6000),
      'radio': dict(fr=.96, f0=152, radio=True), 'emily': dict(fr=1.07, f0=192, rg=1.05, hi=9000), 'msg': dict(lo=200, hi=6000)}
for a, b, who in VZ:
    if who in FX: treat(a, b, **FX[who])
# corta a voz nas pausas e recoloca no tempo do episodio (os cortes caem em silencios da narracao)
def warp(va):
    out = np.zeros(N); i0 = 0; off = 0; k = int(.008 * SR)
    for ic, dn in [(min(NA, int(round(a * SR))), int(d * SR)) for a, d, _ in GAPS] + [(NA, 0)]:
        seg = va[i0:ic].copy()
        if len(seg) > 2 * k: seg[:k] *= np.linspace(0, 1, k); seg[-k:] *= np.linspace(1, 0, k)
        out[i0 + off:ic + off] = seg; off += dn; i0 = ic
    return out
def polish(v):
    r0 = np.sqrt(np.mean(v ** 2)) + 1e-9
    v = filt(v, lo=70) - .18 * filt(v, lo=220, hi=450) + .22 * filt(v, lo=2600, hi=6500)   # graves limpos, menos "embolado", mais presenca
    k = int(.01 * SR); e = np.sqrt(np.convolve(v ** 2, np.ones(k) / k, mode='same')) + 1e-6   # compressor 3:1 de joelho suave
    st = 64; env = np.zeros_like(e); a_, r_ = 1 - np.exp(-st / (.005 * SR)), 1 - np.exp(-st / (.15 * SR)); prev = 0
    for i in range(0, len(e), st):
        x = e[i]; prev += (x - prev) * (a_ if x > prev else r_); env[i:i + st] = prev
    thr = np.percentile(env[env > 1e-3], 70); g = np.where(env > thr, (env / thr) ** (1 / 3 - 1), 1.0)
    v = v * g; return v * r0 / (np.sqrt(np.mean(v ** 2)) + 1e-9)
voice = polish(voice)
voice = warp(voice)

# ---------------- MIXAGEM ----------------
k = int(.12 * SR); ve = np.convolve(np.abs(voice), np.ones(k) / k, mode='same'); vl = np.clip(ve / .06, 0, 1)
sm = np.zeros(N); a_, r_ = 1 - np.exp(-1 / (.02 * SR)), 1 - np.exp(-1 / (.2 * SR)); st = 64
for i in range(0, N, st):
    prev = sm[i - 1] if i else 0; x = vl[i]; c = a_ if x > prev else r_; sm[i:i + st] = prev + (x - prev) * (1 - (1 - c) ** st)
fxm = np.tanh(fx * .9); Mu = norm(mus, 1)
# nas pausas sem narracao a trilha cresce (dB de musica, ambiencia, efeitos); as pausas de 'prender a respiracao' ficam contidas
GB = {'g_open': (2, 0, 5), 'g_standoff': (3, 2, 2), 'g_notebook': (3, 2, 2), 'g_corridor': (2, 2, 2), 'g_hide': (2, 2, 2),
      'g_listen': (2, 3, 3), 'g_creature': (3, 2, 3), 'g_watch': (2, 2, 2), 'g_call': (3, 2, 2)}
em, ea, ef = np.ones(N), np.ones(N), np.ones(N)
for a0, d0, gid in GAPS:
    s0 = GS[gid][0]; i0, i1 = int(s0 * SR), min(N, int((s0 + d0) * SR)); r = int(.6 * SR)
    sh = np.ones(i1 - i0); sh[:r] = np.linspace(0, 1, r); sh[-r:] = np.minimum(sh[-r:], np.linspace(1, 0, r))
    for e, db in zip((em, ea, ef), GB.get(gid, (7, 4, 4))): e[i0:i1] *= 1 + (10 ** (db / 20) - 1) * sh
def dip(gid, l0, l1, g, envs, r=.08):    # mergulho de volume (silencio tenso) dentro de uma pausa
    s0 = GS[gid][0]; i0, i1 = int((s0 + l0) * SR), int((s0 + l1) * SR); k = int(r * SR); sh = np.full(i1 - i0, float(g)); sh[:k] = np.linspace(1, g, k); sh[-k:] = np.linspace(g, 1, k)
    for e in envs: e[i0:i1] *= sh
dip('g_open', 4.85, 5.95, .35, (em, ea)); dip('g_open', 9.75, 11.5, .45, (em, ea))
fxm *= ef; amb *= ea; Mu = Mu * em
dm, da, df = 1 - .6 * sm, 1 - .45 * sm, 1 - .35 * sm
mix = voice * 1.0 + fxm * .38 * df + amb * .5 * da + Mu * .24 * dm
d = int(.012 * SR); SB = fxm * .38 * df + Mu * .24 * dm + amb * .3; side = np.concatenate([np.zeros(d), SB[:-d]]) - SB
L = mix + .3 * side; R = mix - .3 * side
fo = int(2.0 * SR); L[-fo:] *= np.linspace(1, 0, fo); R[-fo:] *= np.linspace(1, 0, fo)
pk = max(np.max(np.abs(L)), np.max(np.abs(R))); L /= max(1, pk / .97); R /= max(1, pk / .97)
w = wave.open('audio/mix_final.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.stack([L, R], 1) * 32767).astype(np.int16).tobytes()); w.close()
print('ok', round(N / SR, 2), 's | pico', round(pk, 3), '| efeitos:', len(S))
