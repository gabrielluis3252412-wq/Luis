# =====================================================================
#  AUDIO — "E se voce usasse as respiracoes de Demon Slayer na vida real?"
#  Tudo sintetizado aqui (nenhum audio de terceiros): trilha original por secao (suspense, investigacao,
#  atmosfera japonesa com taiko/koto/shakuhachi, crescendo das chamas, impacto, final heroico), efeitos
#  presos as palavras da narracao (respiracao, vento, espada, chamas, rachadura, impacto...) e mixagem
#  com a narracao (audio/narracao.wav). Saida: audio/mix_final.wav (48 kHz, estereo, -14 LUFS).
#  Uso: python3 audio.py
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
# ================= TRILHA (por secao) =================
BPM = 92; BT = 60 / BPM
def section(t0, t1, fn):
    t = t0; k = 0
    while t < t1 - .05: fn(t, k); t += BT; k += 1
# 0) gancho: golpe de taiko no primeiro quadro, drone grave, flauta com o motivo (Re-Mib-La)
put(MUS, verb(taiko(55, 2.5), 'grande', .35), 0.0, .9)
put(MUS, verb(pad([hz(38), hz(45), hz(50)], 6.2, 900, a=.3, r=1.), 'sala', .3), 0., .5)
for i, (m, d) in enumerate([(74, .5), (75, .4), (81, 1.2), (79, .6), (74, 1.4)]):
    put(MUS, verb(flute(hz(m), d + .3, seed=i), 'grande', .45), .4 + sum(x[1] for x in [(74, .5), (75, .4), (81, 1.2), (79, .6), (74, 1.4)][:i]), .32, -.2)
put(MUS, verb(taiko(70, 1.5, .7), 'grande', .3), 3.0, .5); put(MUS, verb(taiko(60, 1.5), 'grande', .3), 5.0, .65)
# 1) tensao: pulso que acelera junto com a respiracao + acorde que sobe
tA, tB = T(1, 'respira'), ps(3)
t = ps(1); k = 0
while t < tB - .05:
    f = (t - ps(1)) / (tB - ps(1)); put(MUS, sub(70, 45, .35) * .9, t, .55 + .3 * f); put(MUS, verb(koto(hz([50, 57, 62][k % 3]), .5), 'curta', .2), t + .02, .18)
    t += max(.18, .62 * (1 - f) + .2 * f); k += 1
put(MUS, verb(pad([hz(50), hz(57), hz(62), hz(65)], tB - ps(1), 1400, a=2., r=.4), 'sala', .3), ps(1), .32)
put(MUS, riser(2.2, seed=3) * .3, ps(2) - .3, .7)
# 2) investigacao A (corpo): marimba em arpejo + pulso
def inv(t0, t1, root=50, amp=.3):
    seq = [0, 7, 12, 15, 12, 7, 3, 7]
    def f(t, k):
        put(MUS, verb(pluck(hz(root + 12 + seq[k % 8]), .45), 'curta', .25), t, amp, -.3 + .6 * ((k % 2)))
        put(MUS, verb(pluck(hz(root + 24 + seq[(k + 3) % 8]), .3), 'curta', .25), t + BT / 2, amp * .6, .3)
        if k % 4 == 0: put(MUS, sub(60, 40, .5) * .7, t, amp * 1.4)
    section(t0, t1, f)
    put(MUS, verb(pad([hz(root), hz(root + 7), hz(root + 15)], t1 - t0, 1100, a=1, r=1), 'sala', .3), t0, amp * .9)
inv(ps(3) - .05, ps(4) - .1, 50, .28)
# 3) calma (respiracao controlada): pad lento, flauta suave, sino
put(MUS, verb(pad([hz(50), hz(57), hz(62), hz(69)], ps(6) - ps(4), 1200, a=1.5, r=.8), 'grande', .4), ps(4) - .1, .3)
for i, (m, t0) in enumerate([(74, ps(5) + .2), (79, ps(5) + 1.6), (81, ps(5) + 2.6)]): put(MUS, verb(flute(hz(m), 1.6, 4, seed=10 + i), 'grande', .5), t0, .25, .2)
put(MUS, verb(bowl(hz(74), 4), 'grande', .3), ps(4) + .1, .25)
# 4) a espada bate: a musica corta antes do CLANG e volta em seguida
tb = T(6, 'bate', .2)
put(MUS, verb(koto(hz(62), 1.), 'curta', .2), ps(6), .3); put(MUS, verb(koto(hz(65), 1.), 'curta', .2), ps(6) + .45, .3)
# 5) samurais: atmosfera japonesa (taiko, koto, shakuhachi, drone)
t5a, t5b = ps(7) - .05, ps(10) - .05
put(MUS, verb(pad([hz(38), hz(50)], t5b - t5a, 700, a=1.5, r=1.), 'grande', .4), t5a, .45)
def jp(t, k):
    if k % 4 == 0: put(MUS, verb(taiko(58, 1.6), 'grande', .35), t, .55)
    if k % 4 == 2: put(MUS, verb(taiko(72, 1.2, .6), 'grande', .3), t, .32)
    if k % 2 == 1: put(MUS, verb(koto(hz(INS[(k * 3) % 7]), 1.6), 'sala', .35), t, .3, .35)
section(t5a, t5b, jp)
mel = [(74, 1), (75, .5), (79, .5), (81, 1.5), (79, .5), (75, .5), (74, 2), (70, 1), (74, 1), (79, 1.5), (81, .5), (82, 1), (81, 1), (79, 2)]
t = t5a + BT * 2
for i, (m, b) in enumerate(mel):
    if t > t5b - .5: break
    put(MUS, verb(flute(hz(m), b * BT + .25, seed=20 + i), 'grande', .5), t, .3, -.25); t += b * BT
# 6) progresso (bambuzal) e "falta alguma coisa" (acorde suspenso)
put(MUS, verb(pad([hz(55), hz(62), hz(67), hz(71)], ps(11) - ps(10), 1600, a=.4, r=.6), 'sala', .35), ps(10) - .05, .3)
for i in range(6): put(MUS, verb(koto(hz([67, 71, 74, 79, 74, 71][i]), 1.2), 'sala', .3), ps(10) + i * BT / 2, .28, .2)
put(MUS, verb(pad([hz(50), hz(55), hz(57), hz(62)], ps(12) - ps(11) + .3, 1000, a=.3, r=.5), 'grande', .45), ps(11) - .06, .32)
# 7) investigacao B (corpo humano e fisica)
inv(ps(12) - .06, ps(15) - .06, 52, .26)
put(MUS, riser(1.6, seed=7) * .25, ps(13) - 1.5, .6)
# 8) desbloqueio: subida com coro e prato reverso -> golpe no "Total!"
t8, t8e = ps(15) - .06, ps(16) - .1
put(MUS, verb(choir([hz(62), hz(69), hz(74)], t8e - t8, a=2.5, r=.6), 'grande', .45), t8, .3)
put(MUS, riser(T(15, 'desbloqueando') - t8 + .1, seed=9) * .35, t8, .8)
put(MUS, verb(taiko(52, 2.), 'grande', .45), T(15, 'desbloqueando'), .8); put(MUS, verb(bell(hz(86), 3), 'grande', .5), T(15, 'desbloqueando'), .25)
put(MUS, verb(pad([hz(62), hz(66), hz(69), hz(74)], t8e - T(15, 'desbloqueando'), 2400, a=.05, r=.6), 'grande', .4), T(15, 'desbloqueando'), .35)
# 9) noite: drone baixo e flauta distante
put(MUS, verb(pad([hz(38), hz(45)], ps(17) - ps(16) + .5, 600, a=1., r=.8), 'grande', .5), ps(16) - .04, .4)
put(MUS, verb(flute(hz(69), 2., 4, seed=40), 'grande', .6), ps(16) + .3, .18, .4)
# 10) crescendo das chamas: ostinato de taiko que acelera + cordas + coro (pico nos olhos abrindo)
tC0, tCh = ps(17) - .1, T(18, 'Chamas')
t0K4 = tCh + .15; teK4 = ps(19) - .05; DK = teK4 - t0K4
tOpen, tHold, tRaise = t0K4 + DK * .55, t0K4 + DK * .74, t0K4 + DK * .87
t = tC0; k = 0
while t < tHold - .05:
    f = (t - tC0) / (tHold - tC0); put(MUS, verb(taiko(60 + 8 * (k % 2), 1.0, .5 + .5 * f), 'grande', .3), t, .25 + .55 * f ** 1.3, (-.3 if k % 2 else .3))
    if f > .5 and k % 2 == 0: put(MUS, verb(taiko(48, 1.4), 'grande', .3), t, .5 * f)
    t += max(.16, BT * (1 - .62 * f)); k += 1
put(MUS, verb(pad([hz(50), hz(57), hz(62), hz(65), hz(69)], tHold - tC0, 1500, a=4., r=.15), 'grande', .35), tC0, .42)
put(MUS, verb(choir([hz(62), hz(65), hz(69), hz(74)], tHold - (tCh - 1), a=2., r=.15), 'grande', .4), tCh - 1, .4)
put(MUS, riser(tHold - tCh + .2, 150, 1800, seed=12) * .35, tCh - .2, .8)
put(MUS, verb(taiko(45, 2.5), 'grande', .45), tCh - .2, .9); put(MUS, verb(bell(hz(74), 3), 'grande', .5), tOpen, .35)
for i, m in enumerate([74, 77, 81, 86]): put(MUS, verb(flute(hz(m), .7, 6, seed=50 + i), 'grande', .5), tCh + .6 + i * .45, .25)
# pausa dramatica (silencio) e golpe
tS = ps(19) - .05
put(MUS, verb(taiko(40, 3.), 'grande', .5), tS + .55, 1.); put(MUS, sub(65, 28, 2.5), tS + .55, 1.)
put(MUS, verb(pad([hz(38), hz(50), hz(57)], ps(22) - tS, 800, a=.3, r=.6), 'grande', .45), tS + .5, .5)
put(MUS, verb(choir([hz(50), hz(57), hz(62)], ps(22) - tS - .5, a=.5, r=.4), 'grande', .5), tS + .6, .3)
# tremor e rachadura: cordas graves em tremolo
t = ps(20);
while t < ps(22) - .1:
    put(MUS, pluck(hz(38), .2) * .6, t, .35); t += .09
put(MUS, riser(ps(22) - ps(21), 100, 900, seed=14) * .3, ps(21), .7)
# 12) CRAAACK -> final heroico (tema da flauta + cordas + taiko)
tK = ps(23) - .03
put(MUS, verb(taiko(38, 3.5), 'grande', .5), tK, 1.); put(MUS, verb(taiko(55, 2.5), 'grande', .45), tK + .02, .6)
fin = [([hz(50), hz(57), hz(62), hz(69)], 2.5), ([hz(46), hz(53), hz(62), hz(65)], 2.), ([hz(48), hz(55), hz(60), hz(67)], 2.), ([hz(50), hz(57), hz(62), hz(66)], 3.5)]
t = tK + .2
for ch, d in fin:
    if t > TOT: break
    put(MUS, verb(pad(ch, d + .6, 2200, a=.3, r=.8), 'grande', .4), t, .38); put(MUS, verb(choir(ch[1:], d + .6, a=.6, r=.8), 'grande', .45), t, .2); t += d
t = ps(24)
for i, (m, b) in enumerate([(74, 1), (79, 1), (81, 2), (82, 1), (81, 1), (79, 1), (74, 1), (75, .5), (74, 2.5)]):
    if t > TOT - .5: break
    put(MUS, verb(flute(hz(m), b * BT + .25, seed=70 + i), 'grande', .5), t, .32, .15); t += b * BT
t = ps(24); k = 0
while t < TOT - .5:
    if k % 2 == 0: put(MUS, verb(taiko(60, 1.4, .6), 'grande', .3), t, .4)
    put(MUS, verb(koto(hz(INS[(k * 2) % 6] - 12), 1.4), 'sala', .3), t + BT / 2, .22, .3); t += BT; k += 1
put(MUS, verb(bell(hz(74), 4), 'grande', .5), TOT - 3.2, .3)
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
# --- gancho ---
put(AMB, verb(lpf(noise(TOT, 1), 500) * .12, 'sala', .2), 0, .25)                     # vento de fundo (dia)
put(FXB, verb(whoosh(1.2, 150, 900, 1), 'sala', .3), 0., .5)
put(FXB, verb(breath(1.6, True, 2), 'curta', .2), T(0, 'Respiração') - .05, .55)
put(FXB, verb(whoosh(.35, 1500, 5000, 3), 'curta', .2), T(0, 'meio') - .15, .45)
td0 = T(0, 'com') - .05
put(FXB, verb(M(tok(1800) * .5, bp(noise(.3, 61), 3000, 9000) * np.linspace(.3, 1, int(.3 * SR)) * .6), 'sala', .3), td0 + .06, .5, -.3)
put(FXB, verb(shing(1.3, 2600), 'sala', .3), td0 + .3, .55, -.2); put(FXB, verb(whoosh(.35, 600, 4500, 62), 'curta', .2), td0 + .36, .45)
put(FXB, verb(pop(1200), 'curta', .2), T(0, 'katana') + .15, .5)
# --- respiracao acelerada (sons de ar presos a fase do arfar) ---
t0, t1 = T(1, 'respira'), ps(3); TT_ = t1 - t0; f0_, f1_ = .7, 3.6
def phase(t): d = t - t0; return 2 * np.pi * (f0_ * d + (f1_ - f0_) * d * d / (2 * TT_))
ts_ = np.arange(t0, t1, .001); ph_ = phase(ts_); idx = np.where(np.diff(np.floor(ph_ / np.pi)) > 0)[0]
for j, i in enumerate(idx):
    t = ts_[i]; nxt = ts_[idx[j + 1]] if j + 1 < len(idx) else t + .2; d = max(.12, (nxt - t) * .95); inn = int(np.floor(ph_[i + 1] / np.pi)) % 2 == 0
    k = (t - t0) / TT_; put(FXB, verb(breath(d, inn, 30 + j, 1 + .3 * k), 'curta', .15), t, .35 + .35 * k, .1)
put(FXB, riser(.9, 300, 2400, 21) * .5, T(1, 'deixar') - .1, .45)
tz = T(2, 'tontura')
put(FXB, verb(np.sin(2 * np.pi * np.cumsum(300 + 120 * np.sin(2 * np.pi * 3 * tt(1.6))) / SR) * env(int(1.6 * SR), .05, 1.6, 2), 'sala', .35), tz - .3, .3)
for i in range(6): put(FXB, verb(bell(hz(88 + (i % 3) * 3), .8, 5), 'sala', .3), tz - .2 + i * .17, .12, -.5 + .2 * i)
# --- dentro do corpo ---
put(FXB, verb(whoosh(.5, 200, 3000, 5), 'sala', .3), ps(3) - .25, .6)
t = ps(3);
while t < T(3, 'rápido'):
    put(FXB, breath(.14, True, int(t * 100), 1.3) * .8, t, .35); put(FXB, breath(.14, False, int(t * 100) + 1, 1.3) * .8, t + .155, .3); t += .31
put(FXB, verb(whoosh(.45, 300, 2500, 6), 'sala', .3), T(3, 'rápido') - .2, .5)
t = T(3, 'elimina') - .3; k = 0
while t < T(3, 'do'):
    put(FXB, verb(pop(rng.uniform(700, 1600), .1), 'curta', .25), t, .22, rng.uniform(-.6, .6)); t += max(.05, .16 - .02 * k); k += 1
put(FXB, verb(whoosh(.4, 150, 1200, 7), 'sala', .3), T(3, 'do') - .2, .45)
for i in range(4): put(FXB, heartbeat(), T(3, 'do') + i * .55, .55)
put(FXB, verb(sweep(300, 900, .8) * np.exp(-tt(.8) * 2) * .4, 'curta', .2), T(3, 'sangue'), .35)
put(FXB, verb(sweep(200, 90, 1.2) * env(int(1.2 * SR), .1, 1.2, 1.5), 'sala', .3), T(3, 'corpo') - .2, .4)
# --- tinta: cacadores ---
put(FXB, verb(brush(.5, 40), 'sala', .3), ps(4) - .1, .45)
put(FXB, verb(sweep(220, 160, .35) * np.exp(-tt(.35) * 6), 'curta', .2), T(4, 'não'), .35)
put(FXB, verb(bell(hz(84), 1.2, 4), 'sala', .3), T(4, 'desesperados') + .3, .3)
# respiracao calma (inspira 1,8 s / solta 1,8 s)
t = ps(5); k = 0
while t < ps(6) - .5:
    put(FXB, verb(breath(1.7, k % 2 == 0, 60 + k, .9), 'sala', .3), t, .4); t += 1.8; k += 1
put(FXB, verb(whoosh(1.3, 200, 900, 8), 'sala', .3), ps(5) + 1.95, .35)
# --- a espada bate na pedra ---
for i in range(3): put(FXB, step(70 + i), ps(6) + .1 + i * .25, .35)
put(FXB, verb(whoosh(.4, 400, 3500, 9), 'curta', .2), tb - .32, .55)
put(FXB, verb(clang(2.2), 'sala', .3), tb, .9, .1); put(FXB, verb(M(sub(110, 50, .25), lpf(noise(.08, 63), 1200) * env(int(.08 * SR), .001, .06, 4)), 'curta', .2), tb - .03, .55)
put(FXB, verb(np.sin(2 * np.pi * 180 * tt(.8)) * np.sin(2 * np.pi * 14 * tt(.8)) * np.exp(-tt(.8) * 3), 'curta', .2), tb + .1, .25)
# --- samurais: rolo, pinceladas, sinos ---
put(FXB, verb(M(bp(noise(1.1, 11), 300, 3000) * env(int(1.1 * SR), .05, 1., 2) * .6, dl(tok(300), 1.05)), 'sala', .3), ps(7) - .05, .5)
for i in range(8): put(FXB, verb(brush(.12, 80 + i), 'sala', .25), ps(7) + .9 + i * .15, .3)
tzk = T(8, 'Zanshin') - .1
for i in range(14): put(FXB, verb(brush(.1, 100 + i), 'sala', .25), tzk + i * 1.3 / 14, .3)
ta = T(8, 'atenção') - .2
for i in range(4): put(FXB, verb(bowl(hz(69 - 5 * (i % 2)), 2.5), 'grande', .4), ta + i * .45, .28, -.4 + .27 * i)
tk = T(9, 'Kime') - .1
for i in range(9): put(FXB, verb(brush(.1, 130 + i), 'sala', .25), tk + i * 1.1 / 9, .3)
td = T(9, 'momento') - .15
put(FXB, verb(whoosh(.3, 500, 4000, 12), 'curta', .2), td, .55); put(FXB, verb(M(taiko(50, 2), shing(1., 3200) * .4), 'grande', .4), td + .25, .8)
# --- bambuzal ---
put(AMB, verb(M(*[dl(bell(rng.uniform(2500, 4200), .25, 9) * .25, rng.uniform(0, 2.4)) for _ in range(10)]), 'sala', .4), ps(10), .3)
tc = T(10, 'melhoram')
put(FXB, verb(whoosh(.4, 600, 5000, 13), 'curta', .2), tc - .2, .55); put(FXB, verb(M(sub(110, 50, .25), lpf(noise(.08, 64), 1200) * env(int(.08 * SR), .001, .06, 4)), 'curta', .2), tc + .15, .45); put(FXB, verb(tok(620) * 1.2, 'sala', .3), tc + .18, .6)
put(FXB, verb(M(lpf(noise(.3, 14), 600) * env(int(.3 * SR), .005, .25, 3), tok(260)), 'sala', .3), tc + 1.35, .45)
for i in range(3): put(FXB, verb(pop(900 + 250 * i, .14), 'curta', .2), ps(11) + .25 + .08 * i, .3)
put(FXB, verb(sweep(260, 200, .3) * np.exp(-tt(.3) * 6), 'curta', .2), ps(11) + .45, .25)
# --- acampamento, raio-x, fibras, grafico ---
put(AMB, crackle(T(12, 'humano') - .1 - ps(12) + .3, 18, 3) * .5 + lpf(noise(T(12, 'humano') - .1 - ps(12) + .3, 4), 400) * .3, ps(12) - .06, .35)
put(FXB, verb(bp(noise(.4, 15), 2000, 7000) * env(int(.4 * SR), .02, .35, 3), 'curta', .2), ps(12) + .1, .3)
tx = T(12, 'descobre') - .05
put(FXB, verb(sweep(200, 2400, .9) * env(int(.9 * SR), .1, .9, 1.5) * .5, 'sala', .3), T(12, 'humano') - .3, .35)
put(FXB, verb(zap(.3, 4000, 800), 'curta', .2), tx - .4, .4)
for i in range(4): put(FXB, verb(M(zap(.22, 2600 - 300 * i, 500), sub(90, 60, .2) * .5), 'curta', .2), tx + .3 + i * .22 - .25, .4, -.3 + .2 * i)
ts2 = ps(13) + .1
put(FXB, verb(zap(.55, 3500, 600), 'curta', .2), ts2, .45); put(FXB, verb(M(*[dl(pop(rng.uniform(2000, 4000), .06), rng.uniform(0, .4)) for _ in range(14)]), 'curta', .2), ts2 + .55, .3)
put(FXB, verb(sweep(120, 70, .6) * env(int(.6 * SR), .05, .6, 2), 'sala', .3), ts2 + .6, .5)
g0 = T(13, 'juntos') - .4
for i in range(4): put(FXB, blip(1200 + 200 * i), g0 + .2 + i * .3, .3)
# --- fisica ---
put(FXB, verb(M(*[dl(blip(rng.uniform(1500, 3000), .06), i * .06) for i in range(6)]), 'curta', .2), T(14, 'golpe') - .2, .3)
tv = T(14, 'velocidade'); put(FXB, verb(whoosh(.8, 300, 3500, 16), 'sala', .3), tv - .1, .5); put(FXB, riser(.8, 400, 2400, 17) * .4, tv - .1, .35)
put(FXB, verb(M(sub(90, 50, .4), hpf(noise(.05, 18), 2000) * env(int(.05 * SR), .001, .04, 4)), 'sala', .3), T(14, 'massa'), .6)
te = T(14, 'energia')
for i in range(8): put(FXB, verb(blip(hz(74 + INS[i % 6] - 62), .15), 'curta', .2), te - .1 + i * .13, .3)
put(FXB, verb(whoosh(.7, 300, 3500, 19), 'sala', .3), te - .2, .45)
# --- desbloqueio ---
for i in range(3): put(FXB, verb(M(whoosh(.5, 400, 2500, 30 + i), bell(hz(86 + 3 * i), 1.5, 3) * .4), 'grande', .4), ps(15) + 2.2 * (.8 + .15 * i) - .3, .3)
tu = T(15, 'desbloqueando'); put(FXB, verb(M(tok(1400) * .6, shing(1.2, 3000) * .6), 'grande', .4), tu, .55)
# --- noite: grilos, passos, respiracao calma ---
cr = np.zeros(int((TOT - ps(16)) * SR))
for i in range(int(len(cr) / SR * 3)):
    a = int(rng.uniform(0, len(cr) - SR)); c = np.sin(2 * np.pi * 4300 * tt(.5)) * (np.sin(2 * np.pi * 28 * tt(.5)) > .3) * np.exp(-tt(.5) * 3); cr[a:a + len(c)] += c * rng.uniform(.3, 1)
put(AMB, verb(cr * .05, 'grande', .3), ps(16) - .04, .6)
t = ps(16) + .1
while t < ps(17) - .5: put(FXB, step(int(t * 10)), t, .45); t += .52
put(FXB, verb(breath(1.6, True, 90, .8), 'sala', .3), ps(17), .45); put(FXB, verb(breath(1.8, False, 91, .8), 'sala', .3), ps(17) + 1.7, .4)
put(AMB, verb(lpf(noise(ps(19) - ps(17), 92), 400) * np.linspace(.1, .5, int((ps(19) - ps(17)) * SR)), 'sala', .3), ps(17), .6)
# --- a lamina brilha, campo de chamas ---
tg = T(18, 'brilhar') - .2; dg = tCh - tg
put(FXB, verb(M(*[np.sin(2 * np.pi * f * tt(dg + 1)) * np.linspace(0, 1, int((dg + 1) * SR)) ** 2 * a for f, a in ((220, .5), (330, .3), (440, .2), (660, .1))]), 'sala', .3), tg, .3)
put(FXB, crackle(dg + 1, 12, 93) * .4, tg, .35)
put(FXB, verb(M(whoosh(1.2, 100, 1500, 94) * 1.5, sub(60, 35, 2) * .8), 'grande', .4), tCh - .3, .9)
put(FXB, fire(tHold - tCh + .3, 95), tCh - .2, .7)
for i in range(7): put(FXB, verb(whoosh(.7, 200, 1800, 100 + i), 'sala', .3), t0K4 + .2 + i * .42, .35, -.6 + .2 * i)
put(FXB, verb(shing(1.6, 3200), 'grande', .4), tOpen, .5)
put(FXB, heartbeat(), tHold + .05, .8)
put(FXB, verb(whoosh(.5, 300, 2000, 110), 'sala', .3), tRaise, .4)
# --- golpe em camera lenta ---
put(FXB, verb(whoosh(.5, 200, 1500, 111), 'sala', .3), tS, .5); put(FXB, verb(M(sub(100, 40, .35), lpf(noise(.1, 65), 1000) * env(int(.1 * SR), .001, .08, 4)), 'sala', .3), tS + .5, .7)
sl = whoosh(1.3, 120, 1400, 112); put(FXB, verb(M(sl * 1.4, fire(1.3, 113) * .8), 'grande', .45), tS + .3, .9)
put(FXB, verb(M(sub(80, 32, 2.), lpf(noise(.4, 114), 900) * env(int(.4 * SR), .002, .35, 3)), 'grande', .4), tS + .61, 1.)
put(FXB, fire(1.5, 115) * np.linspace(1, 0, int(1.5 * SR)), tS + 1., .5)
# --- a pedra treme, rachadura ---
put(FXB, rumble(ps(21) - ps(20) + .3, 120), ps(20) - .05, .8)
for i in range(18): put(FXB, verb(tok(rng.uniform(900, 2200)) * .4, 'curta', .2), ps(20) + rng.uniform(0, 1.2), .25, rng.uniform(-.5, .5))
put(FXB, crackle(ps(22) - ps(21) + .2, 30, 121) * np.linspace(.3, 1.2, int((ps(22) - ps(21) + .2) * SR)), ps(21) - .05, .5)
for i in range(5): put(FXB, verb(M(lpf(noise(.3, 122 + i), 400) * env(int(.3 * SR), .01, .3, 3), crackle(.3, 60, 130 + i) * .6), 'sala', .3), ps(21) + .2 + i * .35, .45)
# --- "E entao...": a lamina entra na bainha e faz clique ---
tn0 = ps(22) - .1; tclick = ps(23) - .4
# fases do noto (props.js KEN.noto, q de tn0 ate tclick): chiburi 0-.16, a lamina vem a mao .16-.36,
# o dorso desliza na mao .36-.72, entra na bainha .72-1 (clique)
qn = lambda q: tn0 + q * (tclick - tn0)
put(FXB, verb(whoosh(.25, 800, 4000, 142), 'curta', .2), tn0 - .02, .4)
put(FXB, verb(bp(noise(qn(.72) - qn(.36), 143), 2500, 7000) * np.linspace(.15, .6, int((qn(.72) - qn(.36)) * SR)), 'sala', .3), qn(.36), .3)
put(FXB, verb(bp(noise(tclick - qn(.72), 140), 2500, 8000) * np.linspace(.2, 1, int((tclick - qn(.72)) * SR)) * .5, 'sala', .3), qn(.72), .35)
put(FXB, verb(M(tok(2200) * .8, hpf(noise(.03, 141), 3000) * env(int(.03 * SR), .001, .02, 4)), 'sala', .3), tclick, .6)
# --- CRAAAACK ---
crk = M(hpf(noise(.12, 150), 1000) * env(int(.12 * SR), .001, .1, 3) * 1.5, crackle(.8, 220, 151), sub(70, 25, 3.) * 1.2, lpf(noise(2.5, 152), 300) * env(int(2.5 * SR), .01, 2.4, 2.5) * 1.5)
put(FXB, verb(crk, 'grande', .35), tK, 1.)
for i in range(30): put(FXB, verb(tok(rng.uniform(500, 1600)) * .5, 'curta', .2), tK + .3 + rng.uniform(0, 1.6), .3, rng.uniform(-.7, .7))
put(FXB, verb(whoosh(1.5, 80, 900, 153), 'grande', .4), tK + .05, .5)
# --- final ---
for i in range(4): put(FXB, verb(pop(900 + 120 * i, .15), 'curta', .2), T(25, 'Respiração') + .12 * i, .35, -.3 + .2 * i)
put(FXB, verb(M(pop(1300, .2), bell(hz(86), 1, 4) * .3), 'sala', .3), T(25, 'desbloquear'), .4)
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
hole(tHold, tRaise - .05, .12, .03); hole(ps(22) + .05, tK - .02, .2, .05)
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
