# Trilha sonora do episodio 3 ("Eles Estao Nos Observando"): efeitos sintetizados, ambiencias e trilha original, mixados SOB
# a narracao. Vozes (audio/vozes.json): cada personagem ja tem a sua voz do ElevenLabs. A narracao, o Ethan, o Marcos e a
# Clara ficam como vieram. O Daniel (mesma voz base do Ethan) ganha o timbre um pouco mais escuro por PSOLA (Praat "Change
# gender"), com mudanca pequena. A Margaret e a voz de uma gravacao: banda de gravador barato, leve saturacao, chiado e as
# falhas de interferencia do roteiro. A voz automatica do hospital sai pelos alto-falantes (banda estreita, eco do corredor).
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
def MS(t): return W(t) + sum(d for a, d, _ in GAPS if a < t or a == 0)     # inicio de trecho -> tempo do episodio (a abertura fria, em 0, vem sempre antes)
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

# ---- efeitos novos do episodio 3 ----
def hiss(d, k=1.0):        # chiado do gravador (fita/eletronica barata)
    n = int(d * SR); t = T(d); return (filt(noise(n), lo=2500, hi=9000) * .05 + filt(noise(n), lo=120, hi=600) * .02 * (1 + .3 * np.sin(2 * np.pi * .7 * t))) * k
def fluo(d, k=1.0):        # lampada fluorescente falhando: zumbido de 120 Hz com estalos
    t = T(d); n = len(t); x = (osc(120, d) * .5 + osc(240, d) * .3 + osc(360, d) * .15) * .05 + filt(noise(n), lo=2000, hi=6000) * .01; g = np.ones(n)
    for _ in range(int(d * 1.5)):
        L = int((.03 + .08 * rng.random()) * SR); i = int(rng.random() * max(1, n - L)); g[i:i + L] = .15
        x[i:i + L] += (filt(noise(L), lo=1500, hi=7000) * dec(L, 20) * .25)[:len(x[i:i + L])]
    return x * sm_(g, .004) * k
def fan(d, k=1.0):         # ventoinha do computador
    t = T(d); n = len(t); return (filt(noise(n), lo=300, hi=2500) * .06 + osc(180, d) * .012) * np.minimum(1, t / .8) * k
def bootbeep():
    d = .35; return norm(osc(1000, d, 'tri') * np.minimum(1, T(d) / .005) * np.minimum(1, (d - T(d)) / .02), .35)
def spark():               # a bateria conectada: estalos eletricos
    d = .5; n = int(d * SR); x = np.zeros(n)
    for k in range(6): L = int(.02 * SR); i = int((k * .035 + .01 * rng.random()) * SR); x[i:i + L] += filt(noise(L), lo=2500, hi=9000) * dec(L, 25)
    return norm(x + osc(60, d) * dec(n, 8) * .2, .6)
def typing(d, rate=7.0):   # teclado
    n = int(d * SR); x = np.zeros(n); t = .02
    while t < d - .07: c = click(); i = int(t * SR); x[i:i + len(c)] += c[:len(x[i:i + len(c)])] * (.35 + .4 * rng.random()); t += 1 / rate * (.6 + .8 * rng.random())
    return x
def powercut():            # a energia cai: zumbido que despenca e um baque seco
    d = 2.2; t = T(d); n = len(t); x = osc(120 * np.exp(-t * 1.8) + 18, d, 'saw') * np.exp(-t * 1.2) * .4 + filt(noise(n), lo=1500, hi=7000) * dec(n, 40) * .6 + pad(thump(), n) * .9
    return norm(reverb(filt(x, hi=3000), 1.5, .35), .9)
def alarm(d):              # alarme ambar: dois tons pulsando junto com a luz (1,2 Hz)
    t = T(d); ph = (t * 1.2) % 1; f = np.where(ph < .5, 640, 520); g = sm_((np.sin(2 * np.pi * 1.2 * t - np.pi / 2) > -.6).astype(float), .01)
    return norm(reverb(filt(osc(f, d, 'saw') * g, lo=300, hi=3000), 1.6, .45, 3000), .6)[:len(t)]
def chime():               # aviso dos alto-falantes (dois tons)
    d = 1.4; n = int(d * SR); x = pad(note(76, 1.4, 'piano'), n) + pad(np.concatenate([np.zeros(int(.45 * SR)), note(72, .95, 'piano')]), n)
    return norm(reverb(filt(x, lo=300, hi=3500), 1.8, .45), .55)
def crackle(d):            # pavio das velas
    n = int(d * SR); x = np.zeros(n)
    for _ in range(int(d * 5)): L = int(.01 * SR); i = int(rng.random() * max(1, n - L)); x[i:i + L] += filt(noise(L), lo=1500, hi=6000) * dec(L, 30) * rng.random()
    return x * .15
def AF(t0, t1, gen, v=1.0, f=.15):   # efeito continuo (tempo da narracao) no canal de efeitos
    s0, s1 = MS(t0), ME(t1); s = gen(s1 - s0 + f); k = int(f * SR); s[:k] *= np.linspace(0, 1, k); s[-k:] *= np.linspace(1, 0, k); add(fx, s0, s, v)

# ---- instantes da animacao (iguais aos do engine/shots*.js) ----
SNAP = wt('virou', 136.9) + .1; GONE = wt('desapareceu', 141.6) + .25; DOOR_T = BT(23) + .9; SVD_T = BT(61) + 1.0; MON_T = BT(63) + 3.0
OFF_T = wt('acabou', 194.3); PLAY_T = wt('reproduzir', 204.6) + .25; AL_T = BT(96) + .2; RISE = wt('silhuetas', 289.6) - .6; CRAWL = BT(124) + .9; HUNT = 325.09
CUTS = [BT(2), BT(3), wt('muito', 4.6), wt('errado', 5.3)]

# ---- ambiencias por cena (tempo da narracao) ----
A(0, BT(4), hiss, 1.4)
A(BT(4), BT(21), wind, 1.0); A(BT(4), BT(21), city, .5); A(BT(4), BT(21), crickets, .5)
A(BT(21), BT(26), wind, .9); A(BT(21), BT(26), crickets, .4)
A(BT(26), GT('g_glance'), room, 1.0); A(BT(26), GT('g_glance'), crackle, 1.0); A(BT(26), GT('g_glance'), lambda d: wind(d, .35), 1.0)
A(GT('g_glance'), BT(43), wind, .9); A(GT('g_glance'), BT(43), crickets, .35)
A(BT(43), BT(57), wind, .8); A(BT(43), BT(57), lambda d: hum(d, 60, .5), .6)
A(BT(57), BT(59), wind, 1.0); A(BT(57), BT(59), city, .4); A(BT(59), BT(60), room, 1.0); A(BT(60), BT(62), wind, .9); A(BT(62), BT(63), room, 1.0)
A(BT(63), BT(105), room, 1.1)
A(BT(105), BT(113), wind, 1.0); A(BT(105), BT(113), city, .4)
A(BT(113), TOTALA, wind, 1.0); A(BT(113), TOTALA, city, .35); A(BT(113), TOTALA, crickets, .35)
# continuos no canal de efeitos: sirenes da cidade, lampadas do corredor, ventoinha, chiado do gravador, alarme
AF(wt('sirenes', 15.0) - .3, BT(21), sirens, .45)
AF(BT(59), BT(60), fluo, .7); AF(BT(62), BT(63), fluo, .6)
AF(MON_T, OFF_T, fan, .55); AF(MON_T, OFF_T, lambda d: hum(d, 60, .8), .5)
AF(PLAY_T, BT(93) + .7, hiss, 1.0)
AF(AL_T, BT(105), alarm, .55); AF(BT(105), BT(107), lambda d: far(alarm(d), 900), .4)
AF(BT(113), BT(119), lambda d: far(sirens(d), 700), .25)

# ---- efeitos pontuais (tempo da narracao) ----
S = [
 # abertura: o play do gravador e um impacto por corte; o titulo
 (0.0, click(), .6), (0.05, far(growl(1.8, .8)), .2), *[(t, stab(), .5) for t in CUTS], (BT(3) + .15, chitter(.6), .45), (CUTS[2] + .1, breath(1.2, .6, 1.0), .4),
 (CUTS[3] + .1, static(.5), .5), (CUTS[3] + .1, riser(BT(4) - CUTS[3] - .1), .5), (BT(4), drop(), .75), (BT(5) + .1, far(hit()), .3),
 # cena 1: atras do caminhao; a criatura vigia
 (BT(9) + .3, breath(3.2, .4, .9), .4), (BT(10) + .2, rustle(.4), .2), (BT(13), breath(2.6, .4, .9), .4), (BT(14), heart(BT(17) - BT(14)), .45),
 (BT(15) + .2, breath(2.4, .35, 1.0), .45), (wt('estudando', 42.1), chitter(.6), .4), (BT(16) + .4, chitter(.4), .3),
 (BT(19) + .15, rustle(.4), .35), (BT(19) + .3, run(3.0, 4.0, .8), .55), (BT(19) + 1.2, gasp(), .3), (BT(20) + .3, chitter(.5), .3),
 # o abrigo: a porta; dentro, a luz das velas; o mapa
 (BT(21), steps(BT(23) - BT(21), 1.9, .55), .4), (BT(23) - .15, knock(), .55), (DOOR_T - .2, latch(), .6), (DOOR_T, creak(1.4), .5),
 (BT(26) + .1, steps(2.0, 1.8, .5), .35), (BT(26) + .2, creak(.8), .2), (BT(37) + .5, rustle(.5), .4), (BT(38) + .05, page(), .6), (BT(38) + .3, scrape(1.5), .12),
 (GT('g_glance') + .05, creak(1.2), .4), (GT('g_glance') + .2, steps(BT(43) - GT('g_glance'), 1.9, .5), .35),
 # a rua estreita: os infectados; a criatura; a cabeca vira; some
 (BT(43) + .1, steps(2.0, 1.8, .5), .35), (BT(44) + .3, far(growl(2.0, .85)), .4), (BT(45) + .4, far(growl(1.8, 1.0)), .35), (BT(46) + .2, breath(2.6, .4, .9), .4),
 (BT(47) + .4, steps(4.0, 1.0, .55, True), .4), (BT(47) + .6, growl(1.8, .9), .35), (BT(48) + .2, far(claws(1.6, 1.2), 5000), .25), (BT(49) + .3, steps(6.0, 1.3, .55, True), .45),
 (BT(49) + .8, far(growl(2.2, .8)), .35), (SNAP, hit(), .6), (SNAP, whoosh(.3), .3), (SNAP + .05, chitter(.6), .5), (SNAP + .15, heart(GONE - SNAP), .55),
 (GONE, scrape(.5), .4), (GONE + .2, far(claws(.9, 3.2), 5000), .4), (BT(55) - .1, gasp(), .3), (BT(56) + .05, run(2.6, 4.2, .9), .6), (BT(56) + .4, run(2.4, 4.0, .8), .45),
 # o hospital; a passagem lateral; o corredor
 (BT(57), run(3.0, 4.0, .8), .5), (BT(57) + 2.6, gasp(), .3), (BT(60) + .1, steps(BT(61) - BT(60) + 1.0, 1.9, .5), .35), (SVD_T - .2, latch(), .55), (SVD_T, creak(1.3), .45),
 (BT(62), steps(BT(63) - BT(62), 1.8, .6), .45),
 # a sala de seguranca: a bateria, o computador, a pasta, as fotos; a energia cai
 (BT(63) + .3, rustle(.6), .35), (BT(63) + 1.6, spark(), .5), (BT(63) + 1.9, click(), .45), (MON_T, bootbeep(), .35), (BT(64) + .2, typing(1.6), .45), (wt('pasta', 168.5), click(), .4),
 (BT(65), far(hit()), .4), (BT(65) + .1, memory(), .3), (BT(66) + .3, click(), .4), (BT(67) + .1, click(), .35), (BT(67) + .2, whoosh(.3), .2), (BT(68) + .2, click(), .3),
 (BT(69) + .3, click(), .35), (BT(69) + .5, stab(), .45), (BT(69) + .5, heart(2.6), .55), (BT(72) + .3, typing(1.3), .45), (OFF_T - .25, click(), .4), (OFF_T, powercut(), .8),
 # no escuro: a gaveta, o gravador, o play
 (BT(74) + .3, rustle(1.0), .4), (BT(74) + 1.7, scrape(.5), .35), (BT(75) + 1.3, rustle(.6), .35), (BT(75) + 2.2, click(), .3), (BT(76) + .4, rustle(.4), .25), (PLAY_T, click(), .7),
 # a interferencia na gravacao; o fim da gravacao
 (240.42, static(.55, 1.4), .6), (241.0, static(2.4, .5), .25), (243.5, static(.3, 1.2), .45), (243.95, static(.12, 1.5), .5), (244.9, static(.15, 1.5), .5), (245.95, static(.1, 1.5), .45),
 (246.6, static(.14, 1.5), .5), (247.75, static(.25, 1.3), .4), (BT(93) + .6, click(), .6),
 # Daniel: precisamos sair; o alarme; a voz automatica
 (BT(95) + .1, rustle(.5), .3), (AL_T, hit(), .45), (BT(98) - 1.2, chime(), .55), (BT(101) + 1.5, rustle(.5), .4), (BT(104), run(2.8, 4.4, 1.0), .65), (BT(104) + .2, run(2.6, 4.2, .9), .5),
 # a saida; as tres criaturas
 (BT(105), slam(), .65), (BT(105) + .1, run(2.0, 4.2, .9), .55), (BT(106) + .7, gasp(), .35), (BT(107) + .2, breath(2.6, .35, 1.0), .45), (RISE, far(claws(.9, 2.6), 5000), .3),
 (RISE + .5, chitter(.6), .35), (BT(108) + .2, heart(BT(110) - BT(108)), .5), (BT(110) + .2, breath(2.2, .4, 1.0), .35), (BT(111) + .4, far(claws(2.6, 2.8), 5000), .35), (BT(112) + .3, scrape(.5), .3),
 # naquela noite: lampejos; a familia; a pergunta; a criatura os segue
 (BT(113) + .2, steps(BT(114) - BT(113) + 1.0, 1.6, .45), .3), (wt('descobriu', 303.4) - .1, whoosh(.4), .3), (wt('descobriu', 303.4) - .1, far(hit()), .3), (BT(115) + .1, click(), .2),
 (BT(116), whoosh(.4), .3), (BT(116), far(hit()), .3), (BT(117) - .2, memory(), .45), (BT(118) + .1, steps(BT(119) - BT(118), 1.6, .45), .3), (BT(119) + .3, breath(3.0, .35, .9), .35),
 (BT(120) + .2, steps(BT(121) - BT(120), 1.6, .35), .2), (HUNT, hit(), .55), (HUNT, whoosh(.3), .3), (HUNT + .05, chitter(.6), .45),
 (BT(123) + .1, steps(BT(124) - BT(123), 1.6, .35), .25), (BT(124) + .2, breath(2.0, .4, .9), .35), (CRAWL, claws(4.2, 2.6), .45),
]
for t, s, v in S: add(fx, MP(t), s, v)
# gemidos distantes de infectados nas cenas externas (baixos, sob a voz)
for t, v in [(8.5, .12), (18.0, .1), (35.5, .12), (52.0, .1), (113.5, .14), (150.0, .1), (157.0, .1), (281.0, .1), (305.0, .1), (320.0, .1)]: add(fx, MP(t), far(growl(1.8, .8 + .3 * rng.random())), v)

# ---------------- TRILHA (original, re menor) ----------------
MT = [62, 0, 65, 0, 69, 0, 67, 0, 65, 0, 64, 0, 62]   # tema da Margaret (a voz da mae)
# 1) abertura: a voz da mae sobre cortes rapidos; o titulo
drone(0, BT(4), (38, 44), .3); piano(.3, [74, 0, 72, 0, 69, 0, 0, 65], .75, .12); P(BT(4), taiko() * 1.6, 1); P(BT(4) + .05, note(26, 3.0, 'bass'), .4)
drone(BT(4), BT(7), (38, 45, 50), .26); P(BT(5), note(62, 3.6, 'cello'), .14); P(BT(6), note(57, 3.0, 'cello'), .12)
# 2) cena 1: a criatura observa; a fuga
drone(BT(7), BT(19), (37, 38, 44), .26); pulse(BT(9), BT(19), .9, 26, .32); ticks(BT(14), BT(19), .5, .2)
for t, m in [(BT(9), 74), (BT(13), 75), (BT(16), 74)]: P(t, note(m, 3.0, 'cello'), .05)
P(BT(19), taiko() * 1.3, 1); drums(BT(19), BT(21), .3, .55); drone(BT(19), BT(21), (38, 44, 50), .28)
# 3) o abrigo: velas, gente escondida, o mapa
drone(BT(21), BT(28), (50, 57), .18); piano(BT(22) + .3, [69, 0, 0, 67, 0, 0, 65, 0, 0, 64], .8, .09)
drone(BT(28), BT(35), (50, 53, 57, 62), .18); piano(BT(33), [62, 0, 65, 0, 69, 0, 70, 0, 69], .8, .1); P(BT(33), note(57, 4.0, 'cello'), .14)
drone(BT(35), GT('g_glance'), (38, 45, 50), .22); P(BT(38), note(62, 3.4, 'cello'), .12); pulse(BT(39), GT('g_glance'), 1.2, 26, .22)
# 4) a saida; a rua estreita
drone(GT('g_glance'), BT(43), (38, 45), .2); ticks(GT('g_glance'), BT(43), .6, .18)
drone(BT(43), SNAP, (37, 38, 44), .28); pulse(BT(46), SNAP, .8, 25, .3); for_ = [P(t, note(m, 3.0, 'cello'), .06) for t, m in [(BT(46), 74), (BT(48), 75)]]
P(SNAP, taiko() * 1.7, 1); P(SNAP, note(74, 3.2, 'cello') + note(75, 3.2, 'cello'), .09); drone(SNAP, BT(55), (25, 26, 37), .34)
drums(BT(55), BT(57), .3, .6); P(BT(55), taiko() * 1.4, 1)
# 5) o hospital; a passagem; o corredor
drone(BT(57), BT(63), (38, 45, 50), .22); piano(BT(58), [62, 0, 0, 61, 0, 0, 57], .8, .08); ticks(BT(62), BT(63), .5, .2)
# 6) a sala de seguranca: o Projeto GWT; a foto; a energia cai (a musica corta junto)
drone(BT(63), BT(65), (50, 53, 57), .18); P(BT(65), taiko() * 1.3, 1); P(BT(65), note(62, 3.4, 'cello'), .14)
drone(BT(65), OFF_T, (37, 38, 44), .26); pulse(BT(66), OFF_T, .75, 26, .3); P(BT(69) + .5, note(74, 3.4, 'cello') + note(75, 3.4, 'cello'), .09); P(BT(69) + .5, taiko() * 1.4, 1)
# 7) o escuro; o gravador; "era sua mae"
drone(BT(73) + .3, BT(77), (26, 38), .16); P(BT(77), note(50, 3.2, 'cello'), .12); P(BT(78), note(57, 3.0, 'cello'), .14); piano(BT(78) + .2, [69, 0, 0, 65], .6, .11)
# 8) a mensagem da mae: o tema, cordas que crescem; "estao aprendendo" escurece; a interferencia; o laboratorio
drone(BT(79), BT(87), (50, 57, 62, 65), .2); piano(BT(79) + .2, MT, .78, .12); piano(BT(82) + .4, [62, 0, 65, 0, 70, 0, 69, 0, 67, 0, 65], .78, .1)
for t, m, d in [(BT(79), 62, 4), (BT(81), 60, 4), (BT(83), 58, 3), (BT(85), 57, 4), (BT(86), 62, 3)]: P(t, note(m, d, 'cello'), .14)
piano(BT(85) + .1, [69, 0, 74, 0, 73, 0, 69], .7, .12)
drone(BT(87), BT(90), (37, 38, 44, 50), .26); P(BT(88), note(74, 3.0, 'cello') + note(75, 3.0, 'cello'), .07); P(BT(89), taiko(), .6)
drone(BT(91), BT(93), (50, 57, 62), .2); P(BT(91), note(62, 2.5, 'cello'), .16); P(BT(92), note(65, 3.2, 'cello'), .16); P(BT(92) + 1.4, note(69, 2.0, 'cello'), .14)
P(BT(93) + .6, note(62, 3.0, 'piano'), .12)
# 9) "minha familia esta envolvida nisso?"; "precisamos sair"
drone(BT(94), BT(96), (50, 57), .16); P(BT(94), note(57, 2.6, 'cello'), .12); pulse(BT(95), BT(96), .6, 26, .3)
# 10) o alarme; a voz automatica; a decisao; a corrida
drone(BT(96), BT(102), (37, 38, 44), .3); pulse(AL_T, BT(102), .6, 26, .38); P(AL_T, taiko() * 1.5, 1)
drone(BT(102), BT(104), (50, 57, 62), .26); for_ = [P(t, note(m, 2.8, 'cello'), .16) for t, m in [(BT(102), 57), (BT(103), 60), (BT(103) + 1.4, 62)]]
P(BT(102), taiko(), .8); drums(BT(104), BT(106), .27, .7); P(BT(104), taiko() * 1.5, 1)
# 11) o predio em frente: as tres criaturas
drone(BT(106), BT(113), (25, 26, 37, 38), .32); P(BT(107), taiko() * 1.2, 1); P(BT(107), note(74, 3.4, 'cello') + note(75, 3.4, 'cello'), .07)
P(RISE, taiko() * 1.4, 1); pulse(BT(108), BT(111), .85, 25, .35); P(BT(110), note(62, 2.6, 'cello'), .1)
# 12) naquela noite: o tema da mae volta; a pergunta escurece; a promessa do Ethan; a criatura os segue
drone(BT(113), BT(118), (50, 57, 62), .2); piano(BT(113) + .1, MT, .75, .11); P(BT(117), note(57, 4.0, 'cello'), .14); P(BT(117), note(62, 4.0, 'cello'), .1)
drone(BT(118), HUNT, (37, 38, 44), .26); ticks(BT(119), HUNT, .5, .2); pulse(BT(120), HUNT, .7, 26, .3); P(HUNT, taiko() * 1.7, 1)
drone(HUNT + .8, BT(123), (50, 57, 62), .26); P(wt('eu', 326.2), note(57, 3.2, 'cello'), .16); P(BT(122), note(62, 3.0, 'cello'), .16); P(BT(122) + 1.3, note(65, 2.0, 'cello'), .14)
drone(BT(123), BT(126), (25, 26, 37, 38), .3); ticks(BT(124), BT(126), .45, .22); pulse(CRAWL, BT(126), .7, 25, .32)
P(BT(126), taiko() * 1.6, 1); P(BT(126) + .05, note(26, 4.0, 'bass'), .4); P(BT(126), note(38, 4.5, 'cello') + note(45, 4.5, 'cello'), .2)

# ---------------- PAUSAS SEM NARRACAO: efeitos e musica proprios (tempo local de cada pausa) ----------------
X('g_watch', 0, breath(2.0, .4, 1.0), .5); X('g_watch', .1, heart(1.9), .55); M('g_watch', 0, note(74, 2.0, 'cello') + note(75, 2.0, 'cello'), .05)
X('g_study', .3, chitter(.5), .35); X('g_study', 0, heart(2.1), .45); X('g_study', 1.2, gasp(), .2)
X('g_glance', .2, rustle(.3), .15); M('g_glance', 0, note(50, 2.3, 'cello'), .12); pianoG('g_glance', .3, [62, 0, 61], .6, .08)
X('g_follow', 0, steps(2.6, 1.2, .6, True), .45); X('g_follow', .3, far(growl(2.0, .9)), .4); X('g_follow', 1.4, growl(1.4, 1.0), .3); M('g_follow', 0, note(26, 2.6, 'bass'), .25)
X('g_eyes', 0, hit(), .5); X('g_eyes', 0, heart(2.0), .9); X('g_eyes', .1, breath(1.9, .45, 1.0), .4); M('g_eyes', 0, note(74, 2.0, 'cello') + note(75, 2.0, 'cello'), .07)
X('g_hosp', .1, gasp(), .35); X('g_hosp', .9, gasp(), .25); Ag('g_hosp', 0, 1.8, wind, 1.0); M('g_hosp', 0, note(50, 1.9, 'cello'), .12)
X('g_photo', 0, heart(2.0), .8); M('g_photo', 0, note(74, 2.0, 'cello') + note(75, 2.0, 'cello'), .07)
X('g_dark', .25, gasp(), .3); X('g_dark', 1.05, click(), .8); X('g_dark', 1.08, far(hit(), 600), .3)
X('g_voice', 0, memory(), .5); M('g_voice', .1, note(62, 1.6, 'cello'), .12); pianoG('g_voice', .2, [69, 0, 65], .5, .11)
M('g_after', 0, note(50, 2.5, 'cello'), .14); M('g_after', 0, note(57, 2.5, 'cello'), .1); pianoG('g_after', .3, [62, 0, 0, 57], .6, .12)
X('g_three', 0, heart(2.2), .8); X('g_three', .9, chitter(.6), .35); M('g_three', 0, note(74, 2.2, 'cello') + note(75, 2.2, 'cello'), .07); M('g_three', 0, note(25, 2.2, 'bass'), .25)
X('g_final', .5, hit(), .55); X('g_final', .5, chitter(.6), .45); X('g_final', 0, heart(1.8), .6); X('g_final', 1.88, drop(), .8); M('g_final', 0, note(74, 1.9, 'cello') + note(75, 1.9, 'cello'), .07)
M('g_card', 0, note(38, 6.5, 'cello'), .13); M('g_card', 0, note(45, 6.5, 'cello'), .09); pianoG('g_card', .5, [62, 0, 65, 0, 69, 0, 67, 0, 65], .62, .09)
X('g_card', 0, whoosh(.45), .3); X('g_card', 1.25, pop(), .6); X('g_card', 1.25, click(), .3)   # o botao DEIXE O LIKE: entra e 'aperta'
Ag('g_card', 0, 6.5, wind, .9); Ag('g_card', 0, 6.5, crickets, .4)
# ---- ABERTURA FRIA (g_cold, 20 s; engine/cold.js): a perseguicao, a criatura, o esconderijo, o monitor de seguranca ----
def pant(d, rate=2.7, k=1.0):   # respiracao ofegante de quem corre (inspira curta e aguda, expira mais longa)
    n = int(d * SR); x = np.zeros(n); t = 0
    while t < d - .3:
        for o, L, lo, hi, a in ((0, .17, 900, 4200, .55), (.19, .24, 350, 2400, 1.0)):
            m = int(L * SR); i = int((t + o) * SR); sg = filt(noise(m), lo=lo, hi=hi) * bell(m) ** 1.4 * a; x[i:i + m] += sg[:len(x[i:i + m])]
        t += 1 / rate * (1 + .06 * rng.standard_normal())
    return norm(reverb(x, .4, .12), .6) * k
def gallop(d, rate=2.8, k=1.0):   # galope da criatura no asfalto: quatro apoios por ciclo, baque + garras
    n = int(d * SR); x = np.zeros(n); t = 0
    while t < d - .1:
        for o in (0, .055, .17, .225):
            L = int(.09 * SR); i = int((t + o * 2.8 / rate) * SR)
            sg = osc(95 * np.exp(-T(.09) * 30) + 45, .09) * dec(L, 18) * .8 + filt(noise(L), lo=1800, hi=7500) * dec(L, 45) * .55; x[i:i + L] += sg[:len(x[i:i + L])]
        t += 1 / rate
    return norm(reverb(x, .5, .2), .7) * k
def crtwhine(d, k=1.0):   # monitores ligados: zumbido de 60 Hz + agudo baixinho
    n = int(d * SR); return (filt(osc(60, d, 'saw'), hi=400) * .05 + osc(14800, d) * .012 + filt(noise(n), lo=4000, hi=9000) * .02) * k
def doorhit():   # porta de metal fechando
    d = 1.0; n = int(d * SR); return norm(reverb(osc(140 * np.exp(-T(d) * 6) + 70, d) * dec(n, 9) + filt(noise(n), lo=500, hi=3500) * dec(n, 25) * .6, .9, .3), .8)
G0 = 'g_cold'; s0c = GS[G0][0]
def XC(lt, s, v=1.0): X(G0, lt, s, v)
def MC(lt, s, g=1.0): M(G0, lt, s, g)
# 1. a perseguicao (0-5): passos correndo, a respiracao dele, sirenes e vento; cada corte ganha um sopro
Ag(G0, 0, 10.0, wind, 1.1); Ag(G0, 0, 10.0, sirens, .6); Ag(G0, 0, 5.0, city, .5)
XC(0, hit(), .55); XC(0, whoosh(.5), .5)
XC(0, run(1.6, 3.4, 1.0), .75); XC(1.55, run(1.55, 3.6, .8), .6); XC(3.05, run(1.95, 3.5, 1.0), .7)
XC(0, pant(5.0, 2.8), .55); XC(3.05, pant(1.95, 3.1), .35)
XC(.75, gasp(), .25); XC(4.0, gasp(), .3); XC(2.45, clink(), .35); XC(1.5, whoosh(.35), .35); XC(3.0, whoosh(.35), .35); XC(3.05, heart(1.95), .4)
# 2. a criatura (5-10): grito ao longe, galope no telhado, o salto, o baque na rua, o galope chegando, o close, o rosto dele
XC(4.92, whoosh(.4), .45); XC(5.0, far(screech(), 1800), .45); XC(5.0, claws(1.0, 5.5), .9); XC(5.95, whoosh(.5), .5)
XC(6.45, boom(2.0), .55); XC(6.45, scrape(.4), .3); XC(6.55, chitter(.5), .4)
XC(6.6, gallop(1.15, 2.6), .75); XC(6.3, run(1.45, 3.6, .8), .5); XC(6.3, pant(1.4, 3.2), .3)
XC(7.72, whoosh(.3), .4); XC(7.75, gallop(1.0, 3.0, 1.2), .9); XC(7.85, screech(), .55); XC(7.75, breath(1.0, 1.6, 1.0), .5)
XC(8.72, whoosh(.35), .45); XC(8.75, gasp(), .45); XC(8.75, run(1.25, 3.6, .9), .6); XC(8.75, pant(1.25, 3.2), .4)
# 3. o esconderijo (10-16): a porta de servico, o corredor em silencio, o coracao; la fora as garras e o farejar
XC(10.0, run(1.0, 3.8, .9), .6); XC(11.02, latch(), .7); XC(11.05, creak(.6), .4); XC(11.6, doorhit(), .6)
Ag(G0, 11.7, 14.6, room, 1.2); XC(11.7, fluo(2.9, 1.0), .6)
XC(11.7, heart(4.3), .75); XC(11.7, filt(pant(2.9, 2.2), hi=1200), .3); XC(13.5, gasp(), .12)
Ag(G0, 14.6, 16.0, wind, 1.0); XC(14.6, claws(1.0, 2.2), .7); XC(15.1, sniff(), .55); XC(15.5, sniff(), .5); XC(14.8, breath(1.2, .9, 1.0), .5); XC(14.55, whoosh(.3), .3)
# 4. o misterio (16-20): a sala de seguranca, os monitores; a camera da porta; a cabeca vira; o salto; chiado; corte seco
Ag(G0, 16.0, 17.45, room, 1.2); XC(16.0, crtwhine(1.4), .8); XC(16.0, static(1.4, .5), .35)
XC(17.4, click(), .4); XC(17.4, crtwhine(2.2), 1.0); XC(17.4, static(2.2, .35), .3)
XC(18.15, hit(), .55); XC(18.15, chitter(.6), .55); XC(18.6, static(.12, 3.0), .8)
XC(19.25, screech(), .8); XC(19.25, whoosh(.4), .6); XC(19.6, static(.4, 4.0), .45)
# trilha da abertura: tambores correndo e o baixo pulsando; o salto ganha impactos; no esconderijo tudo cai num drone
# agudo com tique-taque; na sala de seguranca um riser sobe ate o chiado e corta seco no gravador
MC(0, note(26, 5.0, 'bass'), .3); MC(0, taiko() * 1.6, 1)
tc, kc = s0c, 0
while tc < s0c + 10.0:
    Ps(tc, taiko(), .55 * (1 if kc % 4 == 0 else .55) * (1.25 if tc > s0c + 5 else 1))
    if kc % 2: Ps(tc + .16, tick(), .45)
    tc += .32; kc += 1
for lt in np.arange(0, 10.0, .64): MC(lt, note(26 if lt < 5 else 25, .7, 'bass'), .35)
for lt, ms in [(0, (38, 45)), (5.0, (37, 38, 44))]:
    for m in ms: MC(lt, note(m, 5.4, 'pad'), .1)
MC(5.0, taiko() * 1.8, 1); MC(5.0, note(74, 4.0, 'cello') + note(75, 4.0, 'cello'), .07); MC(6.45, taiko() * 1.6, 1); MC(7.75, taiko() * 1.5, 1); MC(10.0, taiko() * 1.4, 1)
MC(11.7, note(74, 4.4, 'cello') + note(75, 4.4, 'cello'), .06); MC(11.7, note(38, 4.4, 'pad'), .14); MC(11.7, note(26, 4.4, 'bass'), .2)
for lt in np.arange(11.7, 16.0, .5): MC(lt, tick(), .25)
MC(14.6, note(25, 1.5, 'bass'), .3)
MC(16.0, riser(3.55), .6); MC(16.0, note(37, 3.6, 'pad'), .12); MC(16.0, note(44, 3.6, 'pad'), .1)
MC(18.15, taiko() * 1.4, 1); MC(19.25, taiko() * 1.9, 1); MC(19.25, note(25, 1.0, 'bass'), .4)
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
PA_TAIL = np.zeros(N + int(4 * SR))   # cauda de eco da voz automatica (tempo da voz, recolocado no warp)
def treat(t0, t1, fr=1.0, f0=0, rg=1.0, hi=None, lo=None, radio=False, rec=False, pa=False):
    i0, i1 = int(t0 * SR), min(NA, int(t1 * SR)); seg = voice[i0:i1].copy(); r0 = np.sqrt(np.mean(seg ** 2)) + 1e-9
    y = psola(seg, fr, f0, rg) if (fr != 1 or f0 or rg != 1) else seg
    if hi or lo: y = filt(y, lo=lo, hi=hi)
    if radio: y = np.tanh(filt(y, lo=450, hi=3200, order=3) * 3.0) / 3.0; y = y + static(len(y) / SR, .35)[:len(y)] * r0 * 1.2
    if rec:   # gravador de bolso: banda estreita, um pouco de saturacao e chiado de fita por baixo
        y = np.tanh(filt(y, lo=280, hi=3800, order=2) * 2.2) / 2.2; y = y + hiss(len(y) / SR + .1)[:len(y)] * r0 * 1.6
    if pa:    # alto-falantes do hospital: banda de corneta, saturacao e o eco longo do corredor
        y = np.tanh(filt(y, lo=380, hi=3600, order=3) * 2.6) / 2.6; ry = r0 / (np.sqrt(np.mean(y ** 2)) + 1e-9)
        e = np.zeros(len(y) + int(3 * SR))
        for k_, g_ in enumerate((.42, .26, .15)): j = int((k_ + 1) * .21 * SR); e[j:j + len(y)] += y * g_
        e = reverb(e, 2.4, .55, 2600)[:len(e)] * ry; PA_TAIL[i0:i0 + len(e)] += e
    y *= r0 / (np.sqrt(np.mean(y ** 2)) + 1e-9)
    k = int(.03 * SR); w = np.ones(len(y)); w[:k] = np.linspace(0, 1, k); w[-k:] = np.linspace(1, 0, k)
    voice[i0:i1] = voice[i0:i1] * (1 - w) + y * w
VZ = json.load(open('audio/vozes.json'))   # [inicio, fim, quem] no tempo da voz
# tom medido: narracao 135 Hz, Ethan 172, Daniel 119, Marcos 117, Clara 208, Margaret 211 (abertura 204), voz automatica 105
FX = {'daniel': dict(fr=.95, f0=0, rg=.95, hi=7500), 'margaret': dict(fr=.97, f0=196, rg=.95, rec=True), 'margaret_t': dict(fr=.97, f0=192, rg=.95, rec=True),
      'auto': dict(pa=True)}
for a, b, who in VZ:
    if who in FX: treat(a, b, **FX[who])
def gate(t0, t1, g=.08, r=.02):   # a voz some na interferencia
    i0, i1 = int(t0 * SR), int(t1 * SR); k = int(r * SR); sh = np.full(i1 - i0, float(g)); sh[:k] = np.linspace(1, g, k); sh[-k:] = np.linspace(g, 1, k); voice[i0:i1] *= sh
for t0, t1, g in [(240.45, 240.8, .35), (243.92, 244.08, .06), (244.9, 245.06, .08), (245.93, 246.04, .06), (246.6, 246.76, .05), (247.75, 247.98, .2)]: gate(t0, t1, g)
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
voice[:NA] += PA_TAIL[:NA] * .8
voice = warp(voice)
# narracao da abertura fria (voz do narrador do ElevenLabs): audio/vozes/0_abertura.mp3. Duas frases: a primeira sobre o
# esconderijo, a segunda sobre a camera de seguranca (corta no maior silencio do arquivo). Nivel igual ao da narracao.
NAR0 = 'audio/vozes/0_abertura.mp3'
if os.path.exists(NAR0):
    import subprocess
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', NAR0, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    cl = np.frombuffer(raw, np.float32).astype(float)
    kk = int(.02 * SR); en = np.sqrt(np.convolve(cl ** 2, np.ones(kk) / kk, mode='same')); on = en > np.max(en) * .04
    idx = np.where(on)[0]; cl = cl[max(0, idx[0] - int(.05 * SR)):idx[-1] + int(.12 * SR)]; on = on[max(0, idx[0] - int(.05 * SR)):idx[-1] + int(.12 * SR)]
    # maior silencio interno (fim da primeira frase)
    best, cur, st0 = (0, 0), 0, 0
    for i in range(0, len(on), 64):
        if not on[i]:
            if cur == 0: st0 = i
            cur += 64
            if cur > best[0]: best = (cur, st0)
        else: cur = 0
    cut = best[1] + best[0] // 2 if best[0] > .25 * SR else len(cl)
    p1, p2 = cl[:cut], cl[cut:]
    def act_rms(x): e = np.sqrt(np.convolve(x ** 2, np.ones(kk) / kk, mode='same')); return np.sqrt(np.mean(x[e > np.max(e) * .1] ** 2))
    ref = act_rms(np.concatenate([voice[int(MS(a) * SR):int(ME(b) * SR)] for a, b, who in VZ if who == 'narr'][:6]))
    p1 = polish(p1); g = ref / act_rms(np.concatenate([p1, p2])) if len(p2) else ref / act_rms(p1); p1 *= g
    add(voice, s0c + 11.9, p1); AB = [[s0c + 11.9, s0c + 11.9 + len(p1) / SR]]
    if len(p2) > SR * .3:
        p2 = polish(p2) * g; t2 = min(s0c + 17.2, s0c + 19.6 - len(p2) / SR); add(voice, max(s0c + 16.1, t2), p2); AB.append([max(s0c + 16.1, t2), max(s0c + 16.1, t2) + len(p2) / SR])
    print('abertura: narracao %.2f s + %.2f s' % (len(p1) / SR, len(p2) / SR))
    json.dump([[round(x, 3) for x in ab] for ab in AB], open('audio/abertura.json', 'w'))
else: print('AVISO: falta audio/vozes/0_abertura.mp3 (narracao da abertura fria)')

# ---------------- MIXAGEM ----------------
k = int(.12 * SR); ve = np.convolve(np.abs(voice), np.ones(k) / k, mode='same'); vl = np.clip(ve / .06, 0, 1)
sm = np.zeros(N); a_, r_ = 1 - np.exp(-1 / (.02 * SR)), 1 - np.exp(-1 / (.2 * SR)); st = 64
for i in range(0, N, st):
    prev = sm[i - 1] if i else 0; x = vl[i]; c = a_ if x > prev else r_; sm[i:i + st] = prev + (x - prev) * (1 - (1 - c) ** st)
def comp(x, thr=.06, ratio=4.0, att=.005, rel=.35):   # compressor da trilha: os tambores nao ditam o volume, as cordas aparecem
    k = int(.01 * SR); e = np.sqrt(np.convolve(x ** 2, np.ones(k) / k, mode='same')) + 1e-6
    st = 64; env = np.zeros_like(e); a_, r_ = 1 - np.exp(-st / (att * SR)), 1 - np.exp(-st / (rel * SR)); p = 0
    for i in range(0, len(e), st):
        y = e[i]; p += (y - p) * (a_ if y > p else r_); env[i:i + st] = p
    return x * np.where(env > thr, (env / thr) ** (1 / ratio - 1), 1.0)
fxm = np.tanh(fx * .9); Mu = norm(comp(norm(mus, 1)), 1)
# nas pausas sem narracao a trilha cresce (dB de musica, ambiencia, efeitos); as pausas de 'prender a respiracao' ficam contidas
GB = {'g_watch': (2, 2, 3), 'g_study': (2, 2, 3), 'g_glance': (4, 2, 2), 'g_follow': (4, 3, 4), 'g_eyes': (2, 2, 4), 'g_hosp': (5, 3, 3),
      'g_photo': (3, 2, 3), 'g_dark': (0, 0, 3), 'g_voice': (6, 1, 3), 'g_after': (9, 2, 2), 'g_three': (2, 2, 3), 'g_final': (2, 2, 4), 'g_card': (6, 2, 2), 'g_cold': (5, 3, 5)}
em, ea, ef = np.ones(N), np.ones(N), np.ones(N)
# trechos de emocao: a trilha sobe alguns dB (ainda abaixo da voz): o abrigo, a mensagem da mae, a decisao do Ethan,
# o tema da mae no fim e a promessa do Ethan
for t0, t1, db in [(BT(28), BT(37), 3), (BT(78), BT(93) + 1.0, 4.5), (BT(102), BT(104), 3), (BT(113), BT(118), 3.5), (HUNT + .8, BT(123), 3)]:
    i0, i1 = int(MS(t0) * SR), min(N, int(ME(t1) * SR)); r = int(.8 * SR)
    sh = np.ones(i1 - i0); sh[:r] = np.linspace(0, 1, r); sh[-r:] = np.minimum(sh[-r:], np.linspace(1, 0, r)); em[i0:i1] *= 1 + (10 ** (db / 20) - 1) * sh
for a0, d0, gid in GAPS:
    s0 = GS[gid][0]; i0, i1 = int(s0 * SR), min(N, int((s0 + d0) * SR)); r = int(.6 * SR)
    sh = np.ones(i1 - i0); sh[:r] = np.linspace(0, 1, r); sh[-r:] = np.minimum(sh[-r:], np.linspace(1, 0, r))
    for e, db in zip((em, ea, ef), GB.get(gid, (7, 4, 4))): e[i0:i1] *= 1 + (10 ** (db / 20) - 1) * sh
def dip(gid, l0, l1, g, envs, r=.08):    # mergulho de volume (silencio tenso) dentro de uma pausa
    s0 = GS[gid][0]; i0, i1 = int((s0 + l0) * SR), int((s0 + l1) * SR); k = int(r * SR); sh = np.full(i1 - i0, float(g)); sh[:k] = np.linspace(1, g, k); sh[-k:] = np.linspace(g, 1, k)
    for e in envs: e[i0:i1] *= sh
dip('g_dark', 0, 1.0, .3, (em, ea)); dip('g_final', 1.85, 2.2, .2, (em, ea, ef)); dip('g_cold', 19.62, 20.0, .12, (em, ea))
fxm *= ef; amb *= ea; Mu = Mu * em
dm, da, df = 1 - .6 * sm, 1 - .45 * sm, 1 - .35 * sm
mix = voice * 1.0 + fxm * .38 * df + amb * .5 * da + Mu * .24 * dm
if os.environ.get('STEMS'): np.savez(os.environ['STEMS'], v=voice, f=fxm * .38 * df, a=amb * .5 * da, m=Mu * .24 * dm, mus=mus, sm=sm, em=em)
d = int(.012 * SR); SB = fxm * .38 * df + Mu * .24 * dm + amb * .3; side = np.concatenate([np.zeros(d), SB[:-d]]) - SB
L = mix + .3 * side; R = mix - .3 * side
fo = int(1.2 * SR); L[-fo:] *= np.linspace(1, 0, fo); R[-fo:] *= np.linspace(1, 0, fo)
pk = max(np.max(np.abs(L)), np.max(np.abs(R))); L /= max(1, pk / .97); R /= max(1, pk / .97)
w = wave.open('audio/mix_final.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.stack([L, R], 1) * 32767).astype(np.int16).tobytes()); w.close()
print('ok', round(N / SR, 2), 's | pico', round(pk, 3), '| efeitos:', len(S))
