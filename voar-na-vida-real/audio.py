# =====================================================================
#  AUDIO — "E se voce pudesse voar na vida real, igual ao Goku ou Superman?"
#  Tudo sintetizado aqui (nenhum audio de terceiros): trilha cinematografica original (misterio no laboratorio,
#  explosao, tema do voo, frio, oficina, ar rarefeito, ventos, viagem, tempestade, chegada, final), efeitos presos
#  as palavras da narracao e mixagem com a voz (audio/narracao.wav) com prioridade da voz. Saida:
#  audio/mix_final.wav (48 kHz, estereo, -14 LUFS). Uso: python3 audio.py
# =====================================================================
import json, os, re, subprocess, unicodedata, numpy as np
from scipy import signal
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
RJ = json.load(open('audio/roteiro.json'))
FR, WD = RJ['frases'], RJ['palavras']
TOT = RJ['duracao'] + .3
N = int(TOT * SR)
def nrm(s): return re.sub(r'[^a-z0-9 ]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()).strip()
def ps(i): return FR[i][1]
def pe(i): return FR[i][2]
def T(i, w, f=0., n=0):
    q = nrm(w); k = 0
    for x in WD[i]:
        if nrm(x[0]).startswith(q):
            if k == n: return x[1] + (x[2] - x[1]) * f
            k += 1
    raise SystemExit(f'palavra nao achada: {w} em {FR[i][0]}')
rng = np.random.default_rng(11)
# ---------------- utilidades ----------------
def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=.005, r=.2, curve=4.):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) * curve / max(r, 1e-3))
def adsr(n, a, d, s, r):
    t = np.arange(n) / SR; D = n / SR; e = np.where(t < a, t / max(a, 1e-4), np.where(t < a + d, 1 - (1 - s) * (t - a) / max(d, 1e-4), s))
    return e * np.clip((D - t) / max(r, 1e-4), 0, 1)
def noise(d, seed=0): return np.random.default_rng(seed).standard_normal(int(d * SR))
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [max(20, lo), min(SR / 2 - 200, hi)], 'band', fs=SR, output='sos'), x)
def lpf(x, f, o=2): return signal.sosfilt(signal.butter(o, min(f, SR / 2 - 200), 'low', fs=SR, output='sos'), x)
def hpf(x, f, o=2): return signal.sosfilt(signal.butter(o, max(f, 20), 'high', fs=SR, output='sos'), x)
def sweep(f0, f1, d, kind='exp'):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) if kind == 'exp' else f0 + (f1 - f0) * t / d; return np.sin(2 * np.pi * np.cumsum(f) / SR)
def nb(x): m = np.max(np.abs(x)) or 1; return x / m
def M(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o
def dl(x, t): return np.concatenate([np.zeros(int(t * SR)), x])
def hz(m): return 440 * 2 ** ((m - 69) / 12)
# reverberacao: resposta ao impulso sintetica (ruido com decaimento), estereo
def ir(d=2.2, seed=1, damp=3000):
    n = int(d * SR); t = np.arange(n) / SR; L = []
    for s in (seed, seed + 7):
        x = np.random.default_rng(s).standard_normal(n) * np.exp(-t * 6.9 / d); x = lpf(x, damp); x[:int(.012 * SR)] *= np.linspace(0, 1, int(.012 * SR)); L.append(x / np.sqrt(np.sum(x ** 2)))
    return L
IRS = {'sala': ir(2.6, 1, 3500), 'curta': ir(.9, 3, 5000), 'grande': ir(4.5, 5, 2500)}
def verb(x, kind='sala', wet=.3):
    L, R = IRS[kind]; a = signal.fftconvolve(x, L)[:len(x) + len(L)]; b = signal.fftconvolve(x, R)[:len(x) + len(R)]
    xx = np.concatenate([x, np.zeros(len(a) - len(x))]); return np.stack([xx * (1 - wet) + a * wet * 3, xx * (1 - wet) + b * wet * 3])
# ---------------- barramentos ----------------
MUS = np.zeros((2, N)); FXB = np.zeros((2, N)); AMB = np.zeros((2, N))
def put(bus, x, t, v=1., pan=0.):
    i = int(t * SR)
    if x.ndim == 1: x = np.stack([x * np.sqrt((1 - pan) / 2) * 1.414, x * np.sqrt((1 + pan) / 2) * 1.414])
    if i < 0: x = x[:, -i:]; i = 0
    n = min(x.shape[1], N - i)
    if n > 0: bus[:, i:i + n] += x[:, :n] * v
# ================= INSTRUMENTOS =================
def koto(f, d=1.6, br=1.):  # corda dedilhada (aditiva: harmonicos que decaem mais rapido em cima)
    t = tt(d); s = np.zeros(len(t))
    for k in range(1, 13): s += np.sin(2 * np.pi * f * k * t * (1 + .0007 * k * k)) * (1 / k ** (1.1 / br)) * np.exp(-t * (2.2 + k * 1.1))
    return s * env(len(t), .002, d, 2.2)
def flute(f, d, vib=5., seed=0):  # shakuhachi: tom com sopro, vibrato que entra devagar, ataque com subida de altura
    t = tt(d); bend = 1 - .03 * np.exp(-t * 12); vb = 1 + .006 * np.sin(2 * np.pi * vib * t) * np.minimum(1, t / .5)
    ph = 2 * np.pi * np.cumsum(f * bend * vb) / SR; s = np.sin(ph) + .18 * np.sin(2 * ph) + .06 * np.sin(3 * ph)
    br = bp(noise(d, seed), f * .9, f * 3.2) * .55 * (1 + .5 * np.exp(-t * 6)); return (s * .8 + br) * adsr(len(t), .12, .3, .8, .35)
def taiko(f=62, d=1.4, hard=1.):
    t = tt(d); body = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.4 * np.exp(-t * 18))) / SR) * np.exp(-t * 4.5)
    skin = lpf(noise(d, int(f * 10)), 900) * np.exp(-t * 22) * .8 * hard; return nb(body + skin)
def pad(fs, d, bright=1800, det=.006, a=.8, r=1.2, seed=0):  # cordas: serras desafinadas filtradas
    t = tt(d); s = np.zeros(len(t))
    for i, f in enumerate(fs):
        for dd in (-det, 0, det):
            ph = (f * (1 + dd) * t + .17 * i + dd * 31) % 1; s += (2 * ph - 1)
    return lpf(s / (3 * len(fs)), bright) * adsr(len(t), a, .5, .9, r)
def choir(fs, d, a=1., r=1.5):  # coro "aaah": serra com formantes
    t = tt(d); s = np.zeros(len(t))
    for f in fs:
        for dd in (-.004, .004):
            ph = (f * (1 + dd) * t * (1 + .004 * np.sin(2 * np.pi * 5.5 * t))) % 1; s += 2 * ph - 1
    v = bp(s, 600, 900, 2) * 1.0 + bp(s, 1050, 1350, 2) * .6 + bp(s, 2400, 2800, 2) * .25
    return v * adsr(len(t), a, .4, .9, r)
def pluck(f, d=.5):  # marimba/pizzicato (investigacao)
    t = tt(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30)) * np.exp(-t * 9)
def bell(f, d=2., dec=2.):
    t = tt(d); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 2) + .25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 4)) * env(len(t), .002, d, dec)
def bowl(f, d=3.):  # tigela tibetana / sino japones
    t = tt(d); return (np.sin(2 * np.pi * f * t) * (1 + .3 * np.sin(2 * np.pi * 3.2 * t)) + .4 * np.sin(2 * np.pi * f * 2.71 * t) * np.exp(-t * 1.5)) * env(len(t), .003, d, 1.6)
def sub(f0=55, f1=30, d=1.5): t = tt(d); return sweep(f0, f1, d) * np.exp(-t * 2.5)
def riser(d, f0=200, f1=2000, seed=0):
    t = tt(d); x = bp(noise(d, seed), 300, 6000) * (t / d) ** 2; return x + .4 * sweep(f0, f1, d) * (t / d) ** 2
# escala japonesa (in / miyako-bushi) sobre Re: D Eb G A Bb
INS = [62, 63, 67, 69, 70, 74, 75, 79, 81, 82, 86]
# ================= EFEITOS =================
def breath(d, inn=True, seed=0, pitch=1.):  # ar entrando/saindo (ruido filtrado com envelope)
    t = tt(d); e = np.sin(np.pi * np.minimum(1, t / d)) ** (1.4 if inn else .8)
    lo, hi = (900, 4200) if inn else (500, 2600)
    return bp(noise(d, seed), lo * pitch, hi * pitch) * e
def whoosh(d=.6, f0=300, f1=2500, seed=0):
    t = tt(d); e = np.sin(np.pi * t / d) ** 2; x = noise(d, seed); y = np.zeros(len(t)); seg = 256
    for i in range(0, len(t), seg):
        fc = f0 * (f1 / f0) ** (min(1, i / len(t))); y[i:i + seg] = bp(x[max(0, i - 2048):i + seg], fc * .6, fc * 1.6)[-min(seg, len(t) - i):]
    return y * e
def shing(d=1.2, f=2400):  # lamina saindo da bainha / brilho metalico
    t = tt(d); scrape = bp(noise(.35, 3), 3000, 9000) * env(int(.35 * SR), .02, .3, 3)
    ring = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (3 + h)) / h for h in (1, 2.41, 3.87, 5.3)); return nb(M(scrape * .7, ring * .5))
def clang(d=2.):  # metal batendo na pedra
    t = tt(d); hit = hpf(noise(.06, 5), 1500) * env(int(.06 * SR), .001, .05, 4)
    ring = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * dk) for f, dk in ((1180, 2.5), (2730, 3.2), (4110, 4.), (5900, 5.)))
    thud = sub(140, 60, .3); return nb(M(hit * 1.5, ring * .6, thud * .8))
def crackle(d, dens=40, seed=0):  # estalos (fogo, pedra rachando)
    x = np.zeros(int(d * SR)); r = np.random.default_rng(seed)
    for _ in range(int(d * dens)):
        i = r.integers(0, len(x) - 600); a = r.uniform(.2, 1); L = r.integers(80, 500); x[i:i + L] += hpf(r.standard_normal(L), 1500) * np.exp(-np.arange(L) / (L / 4)) * a
    return x
def fire(d, seed=0):  # rugido do fogo: ruido grave com tremulacao + estalos
    t = tt(d); fl = 1 + .3 * lpf(noise(d, seed + 1), 8) * 20
    return lpf(noise(d, seed), 700) * fl * .8 + bp(noise(d, seed + 2), 1500, 5000) * .15 * fl + crackle(d, 25, seed) * .5
def rumble(d, seed=0): t = tt(d); return lpf(noise(d, seed), 120) * 3 + sub(45, 35, d) * .5
def pop(f=900, d=.12): t = tt(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + 2 * np.exp(-t * 40))) / SR) * np.exp(-t * 30)
def zap(d=.25, f0=3000, f1=300): t = tt(d); return (sweep(f0, f1, d) * .6 + bp(noise(d, 4), 2000, 8000) * .3) * np.exp(-t * 8)
def blip(f=1500, d=.08): t = tt(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 40)
def brush(d=.25, seed=0): t = tt(d); return bp(noise(d, seed), 1500, 7000) * np.sin(np.pi * t / d) ** .6
def tok(f=500): t = tt(.35); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.3 * t)) * np.exp(-t * 18)
def step(seed=0): t = tt(.18); return lpf(noise(.18, seed), 900) * np.exp(-t * 30) + .4 * bp(noise(.18, seed + 1), 2000, 6000) * np.exp(-t * 45)
def heartbeat(): return M(sub(70, 45, .25) * .9, dl(sub(65, 40, .25) * .6, .22))
# ================= INSTRUMENTOS EXTRAS (ficcao cientifica / orquestra) =================
def kick(d=.4): t = tt(d); return np.sin(2 * np.pi * np.cumsum(50 + 110 * np.exp(-t * 30)) / SR) * np.exp(-t * 7)
def snare(d=.25, seed=0): t = tt(d); return (bp(noise(d, seed), 1500, 7000) * .8 + np.sin(2 * np.pi * 190 * t) * .5) * np.exp(-t * 18)
def hat(d=.06, seed=0): t = tt(d); return hpf(noise(d, seed), 7000) * np.exp(-t * 70)
def brass(fs, d, a=.25, r=.6, bright=2200):  # metais sinteticos: serras com filtro que abre
    t = tt(d); s = np.zeros(len(t))
    for f in fs:
        for k in range(1, 14): s += np.sin(2 * np.pi * f * k * t + k) / k * (1 + .2 * np.sin(t * 5 + k))
    e = adsr(len(t), a, .3, .8, r); return lpf(s * e, bright) * .25
def piano(f, d=2.2):
    t = tt(d); s = sum(np.sin(2 * np.pi * f * k * t * (1 + .0004 * k * k)) * np.exp(-t * (1.2 + .8 * k)) / k ** 1.3 for k in range(1, 10)); return s * env(len(t), .003, d, 1.5) * .6
def hum(d, f=60, seed=0): t = tt(d); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2 * t) + .2 * np.sin(2 * np.pi * f * 3 * t)) * (.8 + .2 * np.sin(t * 7)) + .05 * lpf(noise(d, seed), 300)
def beep(f=1800, d=.09): t = tt(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, np.minimum(t, d - t) / .005)
def wind(d, seed=0, lo=200, hi=1600): t = tt(d); x = bp(noise(d, seed), lo, hi); m = .6 + .4 * np.sin(t * .9 + seed) * np.sin(t * 2.3 + seed * 2); return x * m
def thunder(d=3.5, seed=0): t = tt(d); return (lpf(noise(d, seed), 250) * 3 * np.exp(-t * 1.1) + crackle(d, 80, seed + 1) * np.exp(-t * 3) * .8 + sub(60, 30, d) * .6) * np.minimum(1, t / .02)
def rain(d, seed=0): return bp(noise(d, seed), 2500, 9000) * .5 + crackle(d, 300, seed + 2) * .25
def hiss(d=.6, seed=0): t = tt(d); return bp(noise(d, seed), 3000, 9000) * np.exp(-t * 3) * np.minimum(1, t / .01)
def weld(d, seed=0): t = tt(d); return crackle(d, 160, seed) * .8 + bp(noise(d, seed + 1), 3000, 8000) * (.4 + .3 * np.sin(t * 40)) * .5
def servo(d=.5, f0=300, f1=600): t = tt(d); x = sweep(f0, f1, d) * .5 + sweep(f0 * 2.01, f1 * 2.01, d) * .25; return x * np.sin(np.pi * t / d) ** .5
def chime(f, d=2.5): return bell(f, d, 2.2) * .7 + bell(f * 2, d, 3) * .25
BPM = 100; BT = 60 / BPM
def beats(t0, t1, fn, step=BT):
    t = t0; k = 0
    while t < t1 - .02: fn(t, k); t += step; k += 1
D = 50  # re (D3)
# ================= TRILHA =================
# 0) gancho: impacto, acorde heroico em crescendo, "?" no fim
put(MUS, verb(M(sub(60, 35, 2.5), kick(.5) * .8), 'grande', .3), 0.0, .9)
put(MUS, verb(pad([hz(D - 12), hz(D - 5), hz(D), hz(D + 4), hz(D + 7)], ps(1) - .1, 2200, a=.6, r=.6), 'grande', .35), 0.05, .45)
put(MUS, verb(brass([hz(D), hz(D + 7), hz(D + 12)], 2.2, a=.5, r=.5), 'grande', .35), .35, .5)
put(MUS, verb(brass([hz(D + 2), hz(D + 9), hz(D + 14)], 1.8, a=.4, r=.6), 'grande', .35), 2.3, .5)
put(MUS, riser(1.2, 300, 3000, 4) * .3, T(0, 'Superman') - .6, .6)
# 1) laboratorio: misterio, pulso que acelera (o reator)
t1a, t1b = ps(1) - .05, ps(2) - .12
put(MUS, verb(pad([hz(D - 12), hz(D - 11), hz(D - 5)], t1b - t1a, 800, a=.8, r=.2), 'grande', .4), t1a, .42)
t = t1a; k = 0
while t < t1b - .05:
    f = (t - t1a) / (t1b - t1a); put(MUS, verb(M(kick(.25) * .7, beep(hz(D + 24 + [0, 3, 7][k % 3]) , .06) * .25), 'curta', .2), t, .35 + .35 * f); t += .5 + (.14 - .5) * f; k += 1
put(MUS, riser(t1b - (t1a + 1.2), 120, 3500, 9) * .45, t1a + 1.2, .6)
# 2) depois do BOOOOM: energia misteriosa (coro, sinos), sobe ate "voar!"
t3a, t3b = ps(3), ps(4) - .05
put(MUS, verb(choir([hz(D), hz(D + 3), hz(D + 7), hz(D + 10)], t3b - t3a, a=2, r=1), 'grande', .45), t3a, .32)
put(MUS, verb(pad([hz(D - 12), hz(D - 5), hz(D + 3)], t3b - t3a, 1600, a=1.5, r=.6), 'grande', .4), t3a, .35)
for i in range(10): put(MUS, verb(chime(hz(D + 24 + [0, 3, 7, 10, 12][i % 5]), 2), 'grande', .5), t3a + .6 + i * .55, .12, -.6 + .13 * i)
put(MUS, riser(2.0, 300, 4000, 11) * .4, T(3, 'voar') - 1.9, .55)
put(MUS, verb(M(brass([hz(D), hz(D + 4), hz(D + 7), hz(D + 12)], 1.6, a=.05, r=1), kick(.5)), 'grande', .35), T(3, 'voar') - .05, .55)
# 3) tema do voo (alegria): arpejo brilhante, cordas, bateria leve
t4a, t4b = ps(4) - .05, ps(5) - .05
CH = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]]
def voo(t0, t1, amp=.3, drums=True):
    def f(t, k):
        ch = CH[(k // 4) % 4]; put(MUS, verb(pluck(hz(D + 12 + ch[k % 3] + 12 * (k % 2)), .35), 'curta', .25), t, amp * .9, -.4 + .8 * (k % 2))
        if drums:
            if k % 4 == 0: put(MUS, kick(), t, amp * 1.4)
            if k % 4 == 2: put(MUS, snare(seed=k), t, amp * .9)
            put(MUS, hat(seed=k), t + BT / 2, amp * .4)
        if k % 4 == 0: put(MUS, verb(pad([hz(D + c) for c in ch], BT * 4, 2000, a=.2, r=.5), 'sala', .3), t, amp * .9)
    beats(t0, t1, f, BT / 2 if False else BT)
voo(t4a, t4b, .3)
# 4) subindo e o frio: musica rarefeita, aguda, dissonante
t5a, t5b = ps(5) - .05, ps(7) - .05
put(MUS, verb(pad([hz(D + 12), hz(D + 13), hz(D + 19)], ps(6) - t5a, 3500, a=2, r=1), 'grande', .5), t5a, .3)
for i in range(8): put(MUS, verb(chime(hz(D + 31 + [0, 1, 5, 6][i % 4]), 2.5), 'grande', .55), t5a + .5 + i * .5, .09)
put(MUS, verb(pad([hz(D - 12), hz(D - 5)], t5b - ps(6), 900, a=1, r=1), 'grande', .4), ps(6), .32)
beats(ps(6) + .2, t5b, lambda t, k: put(MUS, verb(pluck(hz(D + 12 + [0, 7, 3, 10][k % 4]), .3), 'curta', .2), t, .16, -.3 + .6 * (k % 2)), BT / 2)
# 5) oficinas (roupa, oxigenio, visor): ritmo mecanico + acento na revelacao
def oficina(t0, t1, t_rev):
    def f(t, k):
        put(MUS, verb(M(tok(900 + 200 * (k % 3)) * .5, hat(seed=k) * .6), 'curta', .25), t, .3, -.4 + .8 * (k % 2))
        if k % 2 == 0: put(MUS, kick(.25), t, .3)
    beats(t0, t1, f, BT / 2)
    put(MUS, verb(pad([hz(D - 7), hz(D), hz(D + 3)], t1 - t0, 1400, a=.5, r=.3), 'sala', .3), t0, .25)
    put(MUS, verb(M(brass([hz(D), hz(D + 7), hz(D + 12), hz(D + 16)], 1.6, a=.03, r=1.2), kick(.5)), 'grande', .35), t_rev, .5)
oficina(ps(7) - .05, ps(8) - .1, T(7, 'suportar') - .2)
# 6) sobe mais (heroico) -> o problema (tensao, coracao) -> ar rarefeito
voo(ps(8) - .05, ps(9) - .05, .26, True)
put(MUS, verb(pad([hz(D - 12), hz(D - 11), hz(D - 6)], ps(11) - ps(9), 700, a=.4, r=.6), 'grande', .4), ps(9) - .05, .45)
beats(ps(9), ps(11) - .1, lambda t, k: put(MUS, heartbeat(), t, .55), .75)
oficina(ps(11) - .05, ps(12) - .1, T(11, 'pressão') - .1)
# 7) ventos: ostinato dramatico
def tenso(t0, t1, amp=.3):
    def f(t, k):
        put(MUS, verb(pluck(hz(D - 12 + [0, 0, 3, 0, 5, 0, 3, 2][k % 8]), .25), 'curta', .2), t, amp, -.2)
        if k % 4 == 0: put(MUS, verb(taiko(60, 1.2), 'grande', .3), t, amp * 1.3)
        if k % 2 == 1: put(MUS, snare(seed=k), t, amp * .5)
    beats(t0, t1, f, BT / 2)
    put(MUS, verb(brass([hz(D - 12), hz(D - 5)], t1 - t0, a=1, r=.5, bright=1200), 'grande', .35), t0, amp * .9)
voo(ps(12) - .05, T(12, 'ventos') - .1, .24, False)
tenso(T(12, 'ventos') - .1, ps(13) - .1, .3)
oficina(ps(13) - .05, ps(14) - .1, T(13, 'altitude') - .3)
# 8) a viagem: tema completo (epico)
t8a, t8b = ps(14) - .05, ps(15) - .05
voo(t8a, t8b, .34, True)
put(MUS, verb(brass([hz(D), hz(D + 7), hz(D + 12)], t8b - t8a, a=.8, r=.4), 'grande', .35), t8a, .35)
# 9) tempestade: escura, tambores
tenso(ps(15) - .05, ps(16) - .1, .36)
put(MUS, verb(choir([hz(D - 12), hz(D - 9), hz(D - 5)], ps(16) - ps(15), a=1, r=.8), 'grande', .45), ps(15), .25)
# 10) chegada: resolucao em maior, quente; "MAE!" no climax
t10a = ps(16) - .05
put(MUS, verb(pad([hz(D + 2), hz(D + 6), hz(D + 9), hz(D + 14)], ps(18) - t10a, 1800, a=1.2, r=.4), 'grande', .45), t10a, .38)
for i, m in enumerate([2, 6, 9, 14, 9, 6, 9, 14, 18]): put(MUS, verb(piano(hz(D + 12 + m), 2), 'grande', .4), t10a + .4 + i * .52, .3, -.3 + .07 * i)
put(MUS, riser(1.5, 300, 3500, 21) * .35, ps(18) - 1.45, .5)
put(MUS, verb(M(brass([hz(D + 2), hz(D + 9), hz(D + 14), hz(D + 18)], 3.2, a=.04, r=1.6), kick(.6), choir([hz(D + 14), hz(D + 18), hz(D + 21)], 3, a=.3, r=1.5) * .6), 'grande', .45), ps(18) - .02, .6)
# 11) final: suave, piano e sinos, acorde final
t11 = ps(19) - .05
put(MUS, verb(pad([hz(D + 2), hz(D + 9), hz(D + 14)], TOT - t11, 1500, a=1, r=1.5), 'grande', .45), t11, .32)
for i, m in enumerate([14, 18, 21, 26, 21, 18, 14, 9]): put(MUS, verb(piano(hz(D + 12 + m), 2.4), 'grande', .45), t11 + .3 + i * .75, .24, -.3 + .08 * i)
put(MUS, verb(chime(hz(D + 38), 3), 'grande', .5), T(19, 'Comenta') - .05, .3)
# ================= EFEITOS =================
# laboratorio: zumbido, bipes, alarme
put(AMB, verb(hum(ps(2) - ps(1) + .2, 60, 1) * .3, 'sala', .3), ps(1) - .05, .5)
for i in range(7): put(FXB, verb(beep(1500 + 300 * (i % 3)), 'curta', .2), ps(1) + .4 + i * .42, .3, .4)
tA = ps(1) + (ps(2) - ps(1)) * .72
beats(tA, ps(2) - .1, lambda t, k: put(FXB, verb(sweep(900, 600, .2) * np.sin(np.pi * tt(.2) / .2), 'curta', .2), t, .35), .22)
# BOOOOM
tb = ps(2) - .03
put(FXB, verb(M(sub(70, 25, 3.5) * 1.6, lpf(noise(3, 31), 500) * np.exp(-tt(3) * 1.4) * 1.5, crackle(2.5, 200, 32) * np.exp(-tt(2.5) * 2), hpf(noise(.15, 33), 2000) * np.exp(-tt(.15) * 20)), 'grande', .4), tb, 1.0)
put(FXB, verb(zap(.8, 6000, 200), 'grande', .4), tb + .05, .5)
# energia tomando conta, ele flutua
put(FXB, verb(M(*[dl(zap(.3, 4000 - 300 * i, 400), .7 * i) for i in range(9)]), 'grande', .4), ps(3) + .1, .25)
put(FXB, verb(servo(2.5, 120, 260) * .6 + bp(noise(2.5, 41), 400, 2400) * .25, 'grande', .4), T(3, 'misteriosamente') - .1, .35)
put(FXB, verb(whoosh(.8, 300, 3000, 42), 'grande', .3), T(3, 'voar') - .3, .5)
# decolagem e voo sobre a cidade
put(FXB, verb(whoosh(1.0, 200, 2500, 43), 'grande', .3), ps(4) - .1, .6)
put(AMB, wind(ps(5) - ps(4), 44, 300, 1500) * .5, ps(4), .45)
put(FXB, verb(whoosh(.7, 400, 4000, 45), 'sala', .3), T(0, 'igual') - .25, .45)
# subindo: vento cada vez mais forte, gelo estalando, "brrr"
d5 = ps(7) - ps(5); put(AMB, wind(d5, 46, 500, 3500) * np.linspace(.3, 1.1, int(d5 * SR)), ps(5), .45)
for i in range(16): put(FXB, verb(tok(2600 + 400 * (i % 4)) * .5, 'curta', .2), ps(5) + 2 + i * .35, .15, -.5 + .06 * i)
tc = T(5, 'congelar') - .1; put(FXB, M(*[dl(tok(400 + 60 * (i % 3)) * .6, i * .06) for i in range(14)]), tc, .3)
# oficinas: solda, ferramentas, servo; revelacoes com "chhh" e brilho
def oficinaFX(t0, t1, rev):
    for i in range(int((t1 - t0) / .35)): put(FXB, verb(weld(.22, 50 + i), 'curta', .2), t0 + .3 + i * .35, .3, -.3 + .2 * (i % 3))
    for i in range(3): put(FXB, verb(tok(500 + 100 * i), 'sala', .3), t0 + .15 + i * .6, .4)
    put(FXB, verb(servo(.5, 300, 700), 'sala', .3), rev - .45, .35)
    put(FXB, verb(M(shing(1.2, 2600), hiss(.6, 60)), 'grande', .35), rev, .45)
oficinaFX(T(7, 'cria') - .15, T(7, 'suportar') - .25, T(7, 'suportar') - .2)
put(FXB, verb(whoosh(.9, 250, 3000, 61), 'sala', .3), ps(7) - .1, .5); put(FXB, step(62) * 1.5, ps(7) + 1.0, .6)
oficinaFX(ps(11) - .05, T(11, 'proteção') - .25, T(11, 'proteção') - .2)
put(FXB, verb(M(hiss(1.2, 63) * 1.2, dl(servo(.4, 500, 300), .5)), 'sala', .3), T(11, 'proteção') - .05, .45)   # capacete vedando + oxigenio
oficinaFX(ps(13) - .05, T(13, 'altitude') - .3, T(13, 'altitude') - .3)
# mais alto: respiracao dificil
for i in range(6): put(FXB, verb(breath(.45, i % 2 == 0, 70 + i, 1.1), 'curta', .2), T(10, 'respiração') - .3 + i * .5, .55)
put(AMB, wind(ps(12) - ps(8), 71, 400, 2500) * .7, ps(8), .3)
# ventos fortes: rajadas
tv = T(12, 'ventos') - .1; d12 = ps(13) - tv
put(AMB, wind(d12, 72, 150, 2500) * 1.4, tv, .7)
for i in range(4): put(FXB, verb(whoosh(.9, 150, 2000, 73 + i), 'grande', .3), tv + i * 1.2, .55, -.6 + .4 * i)
# visor: bipes ao mostrar altitude, velocidade, direcao
for w in ['altitude', 'velocidade', 'direção']: put(FXB, verb(M(beep(2200, .07), dl(beep(2900, .07), .09)), 'curta', .2), T(13, w) - .1, .4)
# viagem: decolagem
put(FXB, verb(whoosh(1.2, 200, 3000, 80), 'grande', .3), ps(14) - .1, .6); put(AMB, wind(ps(15) - ps(14), 81, 300, 1800) * .6, ps(14), .4)
# tempestade: chuva, trovoes, raios
d15 = ps(16) - ps(15) + .3; put(AMB, rain(d15, 90) * np.linspace(.3, 1, int(d15 * SR)), ps(15) - .1, .55); put(AMB, wind(d15, 91, 150, 1200), ps(15) - .1, .5)
put(FXB, verb(thunder(3.5, 92), 'grande', .3), T(15, 'tempestade') - .05, .9)
for i, x in enumerate([.35, 1.3, 2.2]): put(FXB, verb(thunder(2.5, 93 + i), 'grande', .3), T(15, 'desviar') - .25 + x, .7, -.5 + .5 * i)
# chegada, pouso, grito
put(FXB, verb(whoosh(1.4, 1500, 300, 95), 'grande', .3), ps(16), .4)
put(AMB, lpf(noise(TOT - ps(16), 96), 1200) * .1 + crackle(TOT - ps(16), 4, 97) * .1, ps(16), .4)   # brisa e passarinhos (estalos leves)
for i in range(10): put(AMB, verb(M(sweep(3200, 4200, .08), dl(sweep(3600, 4800, .07), .1)) * .3, 'grande', .3), ps(16) + .6 + i * 1.3, .12, rnd(i) if False else -.5 + .1 * i)
put(FXB, M(step(98) * 2, lpf(noise(.3, 99), 600) * np.exp(-tt(.3) * 12)), ps(17) - .05 + .55, .7)
put(FXB, verb(bp(noise(.8, 100), 1500, 6000) * np.exp(-tt(.8) * 4), 'sala', .3), ps(17) + .5, .3)   # grama
put(FXB, verb(whoosh(.6, 600, 2400, 101), 'sala', .3), T(17, 'grita') - .3, .35)
# final: brilho
put(FXB, verb(chime(hz(D + 33), 2.5), 'grande', .4), T(19, 'qual') - .1, .25)
HOLES = [(ps(2) - .16, ps(2) - .02, .06, .05)]   # silencio de um instante antes do BOOOOM

# ================= MIXAGEM =================
voz, _ = None, None
p = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/narracao.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
v = np.frombuffer(p.stdout, dtype=np.float32).astype(np.float64); V = np.zeros(N); V[:min(N, len(v))] = v[:N]
# compressao leve e brilho na voz
V = hpf(V, 90); V = V + .25 * hpf(V, 3500)
e = np.sqrt(signal.sosfiltfilt(signal.butter(2, 6, fs=SR, output='sos'), V ** 2).clip(0)) ; g = 1 / np.maximum(1, (e / .12) ** .45); V = V * g
# ducking: musica e ambiencia abaixam com a voz
de = signal.sosfiltfilt(signal.butter(2, 3, fs=SR, output='sos'), np.abs(V)); dk = 1 - .72 * np.clip(de / .04, 0, 1); dkf = 1 - .35 * np.clip(de / .05, 0, 1)
# pausas dramaticas: tudo some (silencio antes do golpe e no "E entao...")
mask = np.ones(N)
def hole(a, b, f=.05, depth=.04):
    i0, i1 = int(a * SR), int(b * SR); n0 = int(f * SR); mask[i0:i1] = np.minimum(mask[i0:i1], depth)
    mask[max(0, i0 - n0):i0] = np.minimum(mask[max(0, i0 - n0):i0], np.linspace(1, depth, i0 - max(0, i0 - n0)))
    mask[i1:i1 + n0] = np.minimum(mask[i1:i1 + n0], np.linspace(depth, 1, len(mask[i1:i1 + n0])))
for h in HOLES: hole(*h)
mus = MUS * dk * mask * .36; amb = AMB * dk * (mask * .7 + .3) * .5; fx = FXB * .6 * dkf
# ---- prioridade da voz (loudness com ponderacao K, como o ouvido): com fala, efeitos >= 8 dB abaixo da voz e
# musica+ambiente >= 10 dB abaixo; nas pausas, nada passa do volume medio da narracao (+1 dB)
KB1, KA1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]
KB2, KA2 = [1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621]
def kw(x): return signal.lfilter(KB2, KA2, signal.lfilter(KB1, KA1, x, axis=-1), axis=-1)
HOP = SR // 100   # grade de 10 ms
def lvl(x, win):  # loudness (LUFS) em janela centrada de win s, na grade de 10 ms
    y = kw(x); e = 2 * y ** 2 if y.ndim == 1 else (y ** 2).sum(0)
    c = np.concatenate([[0], np.cumsum(e)]); n = len(e) // HOP; ctr = np.arange(n) * HOP + HOP // 2; h = int(win * SR / 2)
    a = np.clip(ctr - h, 0, len(e)); b = np.clip(ctr + h, 0, len(e)); return -0.691 + 10 * np.log10((c[b] - c[a]) / np.maximum(1, b - a) + 1e-12)
from scipy.ndimage import maximum_filter1d, minimum_filter1d
Lv = lvl(V, .4); falaV = Lv > -45; MED = np.median(Lv[falaV])
ativa = Lv > MED - 15
S = maximum_filter1d(np.where(ativa, Lv, -200.), 50)      # nivel da fala, segurado 0,5 s (cobre o espaco entre palavras)
def prioridade(x, margem, teto):
    T = np.where(S > -100, S - margem, MED + teto); T = np.minimum(T, MED + teto)
    g = np.minimum(0, T - lvl(x, .1)); g = minimum_filter1d(g, 7)                                  # segura 70 ms (pega o ataque)
    w = np.hanning(9); g = np.convolve(np.pad(g, 4, mode='edge'), w / w.sum(), 'valid')             # suaviza (sem cliques)
    gs = np.interp(np.arange(x.shape[-1]), np.arange(len(g)) * HOP + HOP // 2, 10 ** (g / 20)); return x * gs, g
fx, gfx = prioridade(fx, 8, 1); bgm, gbg = prioridade(mus + amb, 10, 0)
mus = bgm; amb = np.zeros_like(amb)
print('prioridade da voz: efeitos baixaram ate %.1f dB, musica ate %.1f dB (voz mediana %.1f LUFS)' % (gfx.min(), gbg.min(), MED))
mix = np.stack([V, V]) * 1.0 + mus + amb + fx
if os.environ.get('STEMS'):
    def rms(x):
        x = x if x.ndim == 1 else x.mean(0); n = len(x) // 4800; return 20 * np.log10(np.sqrt((x[:n * 4800].reshape(n, 4800) ** 2).mean(1)) + 1e-6)
    rv, rm, rf, ra = rms(V), rms(mus), rms(fx), rms(amb); sp = rv > -35
    print('fala: voz %.1f dB | musica %.1f | efeitos %.1f | ambiente %.1f (medias nos trechos com voz)' % (rv[sp].mean(), rm[sp].mean(), rf[sp].mean(), ra[sp].mean()))
    print('sem fala: musica %.1f | efeitos %.1f' % (rm[~sp].mean(), rf[~sp].mean()))
    for t0 in range(0, int(TOT), 3): i = t0 * 10; print(f'{t0:3d}s voz {rv[i:i+30].max():6.1f} mus {rm[i:i+30].max():6.1f} fx {rf[i:i+30].max():6.1f}')
if os.environ.get('DUMP'): np.savez('audio/_stems.npz', V=V.astype(np.float32), mus=mus.astype(np.float32), amb=amb.astype(np.float32), fx=fx.astype(np.float32))
mix = np.tanh(mix * .9) / .9   # limitador suave
os.makedirs('audio', exist_ok=True); mix.T.astype(np.float32).tofile('audio/_mix.raw')
r = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', 'audio/_mix.raw', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
js = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', 'audio/_mix.raw', '-af', af, '-ar', str(SR), 'audio/mix_final.wav'], check=True)
os.remove('audio/_mix.raw'); print('mix_final.wav pronto', TOT, 's | medido antes:', js['input_i'], 'LUFS')
