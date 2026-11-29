# =====================================================================
#  AUDIO — "E se voce tivesse os clones das sombras na vida real?"
#  Tudo sintetizado aqui (nenhum audio de terceiros): efeitos sonoros presos aos tempos da imagem
#  (sfx.json, exportado de story.html), ambiencias, trilha original por clima e mixagem com a
#  narracao do ElevenLabs (audio/narracao.wav). Saida: audio/mix_final.wav (48 kHz, estereo, -14 LUFS).
#  Uso: node sfxexport.js && python3 audio.py
# =====================================================================
import json, os, subprocess, numpy as np
from scipy import signal
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
D = json.load(open('sfx.json'))
TOT = D['total'] + 1.0
N = int(TOT * SR)
rng = np.random.default_rng(7)
def T(d): return np.arange(int(d * SR)) / SR
def env(n, a=.005, r=.2, curve=4.0):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) * curve / max(r, 1e-3)); return e
def noise(d, seed=0): return np.random.default_rng(seed).standard_normal(int(d * SR))
def bp(x, lo, hi, o=2):
    sos = signal.butter(o, [max(20, lo), min(SR / 2 - 100, hi)], 'band', fs=SR, output='sos'); return signal.sosfilt(sos, x)
def lpf(x, f, o=2): return signal.sosfilt(signal.butter(o, min(f, SR / 2 - 100), 'low', fs=SR, output='sos'), x)
def hpf(x, f, o=2): return signal.sosfilt(signal.butter(o, max(f, 20), 'high', fs=SR, output='sos'), x)
def sweep(f0, f1, d, kind='exp'):
    t = T(d); f = f0 * (f1 / f0) ** (t / d) if kind == 'exp' else f0 + (f1 - f0) * t / d; return np.sin(2 * np.pi * np.cumsum(f) / SR)
def tone(f, d, harm=(1,), dec=3.0, a=.003):
    t = T(d); s = sum(np.sin(2 * np.pi * f * (k + 1) * t) * h / (k + 1) for k, h in enumerate(harm)); return s * env(len(t), a, d, dec)
def bell(f, d=1.5, dec=4):
    t = T(d); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 3) + .25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 6)) * env(len(t), .002, d, dec)
def nb(x): m = np.max(np.abs(x)) or 1; return x / m
def M(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o
def pad_(x, d): o = np.zeros(int(d * SR)); o[:min(len(x), len(o))] = x[:len(o)]; return o
def delay(x, t): return np.concatenate([np.zeros(int(t * SR)), x])
# ---------------- efeitos ----------------
def poof_in(s):
    r = np.random.default_rng(s); k = r.uniform(.85, 1.18)
    air = bp(noise(.22, s), 400 * k, 3500 * k) * env(int(.22 * SR), .06, .16, 3)          # deslocamento de ar
    puff = lpf(noise(.5, s + 1), 1800 * k) * env(int(.5 * SR), .004, .45, 5)               # a nuvem estourando
    thump = sweep(190 * k, 55, .16) * env(int(.16 * SR), .002, .16, 4)                    # impacto curto
    spk = M(*[delay(bell(r.uniform(2200, 4200) * k, .45, 9) * .25, r.uniform(.02, .14)) for _ in range(4)])  # brilho magico
    return nb(M(delay(air, 0) * .55, delay(puff, .05) * .9, delay(thump, .05) * .9, delay(spk, .05) * .5))
def poof_out(s):
    r = np.random.default_rng(s + 50); k = r.uniform(.85, 1.15)
    puff = lpf(noise(.7, s), 2400 * k) * env(int(.7 * SR), .004, .6, 4)
    fw = bp(noise(.5, s + 3), 300, 2500) * env(int(.5 * SR), .02, .45, 4) * np.linspace(1, .2, int(.5 * SR))
    th = sweep(150 * k, 60, .12) * env(int(.12 * SR), .002, .12, 4)
    spk = M(*[delay(bell(r.uniform(1500, 3000) * k, .5, 8) * .2, .05 + i * .06) for i in range(3)])
    return nb(M(puff, fw * .6, th * .6, spk * .4))
def poof_multi(s, big=1.0):
    x = M(*[delay(poof_in(s + i), i * .035) * (.7 + .3 * np.random.default_rng(s + i).random()) for i in range(8)])
    boom = sweep(80, 35, 1.2) * env(int(1.2 * SR), .005, 1.2, 3)
    return nb(M(x, boom * 1.2 * big))
def poof_mega(s):
    sw = lpf(noise(1.8, s), 900) * env(int(1.8 * SR), .01, 1.6, 2.5)
    return nb(M(poof_multi(s, 1.6), sw * .9, delay(M(*[bell(f, 2.5, 2) for f in (880, 1320, 1760, 2640)]) * .3, .05)))
def seal(s):
    c = M(*[delay(bp(noise(.05, s + i), 900, 4000) * env(int(.05 * SR), .001, .04, 6), i * .05) for i in range(2)])
    cloth = bp(noise(.25, s + 9), 1500, 6000) * env(int(.25 * SR), .05, .2, 4) * .3
    return nb(M(c, cloth))
def step(s):
    r = np.random.default_rng(s); return nb(M(sweep(r.uniform(80, 110), 50, .08) * env(int(.08 * SR), .002, .08, 4), bp(noise(.06, s), 800, 3000) * env(int(.06 * SR), .001, .05, 6) * .4))
def whoosh(s, up=False):
    d = .7; x = bp(noise(d, s), 300, 4000) * np.sin(np.linspace(0, np.pi, int(d * SR))) ** 2
    if up: x = M(x, sweep(200, 1200, d) * np.linspace(0, .4, int(d * SR)))
    return nb(x)
def sting(s, f=146.8, small=False, soft=False):
    d = 2.5 if not small else 1.2; ch = (1, 1.26, 1.5, 2) if not soft else (1, 1.5, 2.52)
    x = M(*[tone(f * c * (2 if small else 1), d, (1, .6, .4, .3), 2.5 if not small else 4) for c in ch]); x = lpf(x, 3000)
    if not soft: x = M(x, sweep(70, 40, .6) * env(int(.6 * SR), .003, .6, 3) * 1.4, lpf(noise(.4, s), 1200) * env(int(.4 * SR), .002, .3, 5) * .6)
    return nb(x)
def boom_title(s): return nb(M(sweep(65, 28, 2.2) * env(int(2.2 * SR), .005, 2.2, 2) * 1.5, sting(s, 146.8), lpf(noise(1.2, s), 600) * env(int(1.2 * SR), .005, 1.2, 3)))
def day_whoosh(s):
    w = whoosh(s, True); c = M(*[delay(bell(f, 1.6, 3) * .35, .45 + i * .08) for i, f in enumerate((784, 988, 1175, 1568))]); return nb(M(w * .7, c))
def birds(s, d=3.0):
    r = np.random.default_rng(s); o = np.zeros(int(d * SR))
    for i in range(int(d * 4)):
        t0 = r.uniform(0, d - .3); f0 = r.uniform(2500, 4500); c = sweep(f0, f0 * r.uniform(1.2, 1.6), .08) * env(int(.08 * SR), .005, .07, 3)
        for j in range(r.integers(1, 4)):
            a = int((t0 + j * .1) * SR); o[a:a + len(c)] += c[:len(o) - a] * .5
    return nb(o) * .6
def crickets(s, d=3.5):
    t = T(d); x = np.sin(2 * np.pi * 4500 * t) * (np.sin(2 * np.pi * 30 * t) > .3) * (np.sin(2 * np.pi * 1.6 * t) > 0); return nb(x * env(len(t), .3, d, .5)) * .4
def wind(s, d=8.0):
    x = lpf(noise(d, s), 500) * (0.6 + .4 * np.sin(2 * np.pi * .3 * T(d))); return nb(x * np.minimum(1, T(d) / 1.0) * np.minimum(1, (d - T(d)) / 1.5))
def breath(s, d=1.3, f0=700, f1=500):
    x = noise(d, s); y = M(bp(x, f0 * .9, f0 * 1.1) , bp(x, f0 * 1.7, f0 * 1.9) * .6); return nb(y * np.sin(np.linspace(0, np.pi, len(y))) ** 1.5) * .6
def blip(f=1800, d=.05): return nb(tone(f, d, (1, .3), 6))
def chimes(fs, gap=.08, d=1.2, dec=3): return nb(M(*[delay(bell(f, d, dec), i * gap) for i, f in enumerate(fs)]))
def heartbeat(s, n=3, soft=1.0):
    b = M(sweep(70, 45, .12) * env(int(.12 * SR), .003, .12, 4), delay(sweep(60, 40, .12) * env(int(.12 * SR), .003, .12, 4) * .7, .22)); return nb(M(*[delay(b, i * .8) for i in range(n)])) * soft
def clicks(s, n, d, f=(1500, 5000), acc=False):
    r = np.random.default_rng(s); o = np.zeros(int((d + .03) * SR))
    for i in range(n):
        t0 = (i / n) ** (.6 if acc else 1) * max(0, d - .05) if acc else r.uniform(0, max(1e-3, d - .02)); c = bp(noise(.02, s + i), *f) * env(int(.02 * SR), .0005, .015, 6); a = int(t0 * SR); o[a:a + len(c)] += c[:len(o) - a]
    return nb(o)
def creak(s, d=.9): f = 320 + 140 * np.sin(np.linspace(0, 3, int(d * SR))) + 20 * np.sin(2 * np.pi * 9 * T(d)); x = np.sin(2 * np.pi * np.cumsum(f) / SR); return nb(lpf(np.sign(x) * np.abs(x) ** .5, 2500) * np.sin(np.linspace(0, np.pi, len(x))))
def rustle(s, d=.6): x = bp(noise(d, s), 1500, 7000) * (np.abs(np.sin(2 * np.pi * 7 * T(d))) ** 2); return nb(x)
def lofi(s):
    o = np.zeros(int(3.0 * SR))
    for i, f in enumerate((523, 659, 784, 659, 587, 698, 880, 698)):
        n = tone(f, .45, (1, .4, .2), 5); a = int(i * .35 * SR); o[a:a + len(n)] += n[:len(o) - a]
    return nb(lpf(o, 1500)) * .5
FX = {
 'poof_in': poof_in, 'poof_out': poof_out, 'poof_multi': lambda s: poof_multi(s), 'poof_multi_out': lambda s: nb(M(*[delay(poof_out(s + i), i * .04) for i in range(6)], sweep(70, 35, 1) * env(int(SR), .005, 1, 3))),
 'poof_mega': poof_mega, 'seal': seal, 'step': step, 'cloth': lambda s: rustle(s, .4) * .5, 'whoosh': whoosh, 'whoosh_up': lambda s: whoosh(s, True),
 'sting': lambda s: sting(s), 'sting_small': lambda s: sting(s, 220, True), 'sting_soft': lambda s: sting(s, 196, False, True), 'boom_title': boom_title, 'day_whoosh': day_whoosh,
 'birds': lambda s: birds(s), 'rooster': lambda s: birds(s + 3, 2.0), 'crickets': crickets, 'wind_night': lambda s: wind(s, 9.0), 'wind_day': lambda s: wind(s, 5.0) * .6,
 'yawn': lambda s: breath(s, 1.4, 750, 500), 'phone_anim': lambda s: nb(M(*[delay(tone(f, .12, (1, .5), 6), i * .14) for i, f in enumerate((660, 880, 990, 1320, 990, 1320))])) * .5,
 'chakra_hum': lambda s: nb((np.sin(2 * np.pi * 110 * T(2.2)) + .5 * np.sin(2 * np.pi * 165 * T(2.2))) * (0.7 + .3 * np.sin(2 * np.pi * 6 * T(2.2))) * np.minimum(1, T(2.2) / 1.2) * np.minimum(1, (2.2 - T(2.2)) / .4)) * .6,
 'shout_fx': lambda s: nb(M(whoosh(s, True), delay(sting(s, 196, True), .1))), 'tick_ui': lambda s: blip(1900, .06), 'scan': lambda s: nb(sweep(400, 2400, .8) * env(int(.8 * SR), .02, .8, 1.5)) * .5,
 'boop': lambda s: nb(sweep(900, 380, .18) * env(int(.18 * SR), .003, .18, 3)), 'clap': lambda s: nb(M(bp(noise(.08, s), 700, 5000) * env(int(.08 * SR), .001, .06, 6), sweep(200, 90, .08) * env(int(.08 * SR), .002, .08, 4) * .5)),
 'book_take': lambda s: rustle(s, .5) * .7, 'low_boom': lambda s: nb(sweep(55, 30, 1.8) * env(int(1.8 * SR), .005, 1.8, 2.5)),
 'mem_flow': lambda s: nb(M(chimes((523, 659, 784, 1047, 1319, 1568, 2093), .13, 1.6, 3), bp(noise(1.4, s), 2000, 8000) * np.sin(np.linspace(0, np.pi, int(1.4 * SR))) * .3)) * .7,
 'mem_arrive': lambda s: nb(M(*[bell(f, 2.2, 2.2) for f in (523, 784, 1047, 1568)], sweep(120, 60, .3) * env(int(.3 * SR), .003, .3, 3) * .8)),
 'mem_flood': lambda s: nb(M(*[delay(bell(f, 1.5, 3) * .6, r * 1.6) for f, r in zip(np.random.default_rng(s).uniform(500, 2500, 26), np.random.default_rng(s + 1).random(26))], whoosh(s, True))),
 'mem_soft': lambda s: chimes((659, 784, 988, 1319), .2, 2.0, 2) * .6, 'split': lambda s: nb(M(whoosh(s) * .6, delay(chimes((988, 1319), .12), .2))), 'shine': lambda s: chimes((1568, 1976, 2349, 3136), .05, 1.2, 4) * .7,
 'ding': lambda s: nb(bell(1318, 1.4, 3)) * .8, 'buzz': lambda s: nb(lpf(signal.square(2 * np.pi * 110 * T(.4)), 1500) * env(int(.4 * SR), .005, .4, 1.5)) * .6,
 'wrong': lambda s: nb(M(tone(392, .25, (1, .5), 3), delay(tone(330, .35, (1, .5), 3), .2))), 'click': lambda s: clicks(s, 2, .12, (2000, 6000)) * .6,
 'pencil': lambda s: nb(bp(noise(1.2, s), 2500, 8000) * (np.abs(np.sin(2 * np.pi * 5 * T(1.2))) ** 4)) * .5, 'typing': lambda s: clicks(s, 24, 2.0) * .6,
 'laptop_open': lambda s: nb(M(creak(s, .4) * .5, delay(clicks(s, 1, .05), .4))), 'magic': lambda s: chimes((1047, 1319, 1568, 2093, 2637, 3136), .05, 1.0, 4) * .7,
 'heartbeat': lambda s: heartbeat(s, 3), 'heartbeat_soft': lambda s: heartbeat(s, 2, .6), 'drain': lambda s: nb(sweep(700, 90, 1.5) * (1 + .3 * np.sin(2 * np.pi * 8 * T(1.5))) * env(int(1.5 * SR), .02, 1.5, 1.2)) * .6,
 'overload': lambda s: nb(M(lpf(noise(1.8, s), 3000) * np.linspace(0, 1, int(1.8 * SR)), *[tone(f, 1.8, (1, .5), .5) * .3 for f in (311, 330, 466)])) * .7,
 'sofa': lambda s: nb(lpf(noise(.4, s), 400) * env(int(.4 * SR), .003, .4, 4)), 'flop': lambda s: nb(M(lpf(noise(.5, s), 500) * env(int(.5 * SR), .003, .5, 4), rustle(s, .5) * .3)),
 'paper': lambda s: rustle(s, .7) * .7, 'marker': lambda s: nb(bp(noise(1.0, s), 2500, 5000) * (np.abs(np.sin(2 * np.pi * 3 * T(1.0))) ** 3)) * .5, 'counter': lambda s: clicks(s, 14, 1.5, (2500, 6000), True) * .6,
 'uh': lambda s: nb(sweep(500, 380, .3) * env(int(.3 * SR), .01, .3, 2)) * .3, 'hm': lambda s: nb(sweep(420, 470, .4) * env(int(.4 * SR), .02, .4, 2)) * .3,
 'call': lambda s: nb(M(*[delay(M(tone(880, .4, (1,), .5), tone(1100, .4, (1,), .5)) * env(int(.4 * SR), .01, .4, .3), i * .6) for i in range(3)])) * .5,
 'clock_slow': lambda s: clicks(s, 6, 3.0, (1500, 4000)) * .7, 'clock_fast': lambda s: clicks(s, 30, 3.0, (2000, 5000), True) * .6, 'timelapse': lambda s: nb(M(clicks(s, 40, 3.5, (2000, 5000), True) * .7, whoosh(s, True) * .5)),
 'weight': lambda s: nb(M(sweep(90, 40, .5) * env(int(.5 * SR), .003, .5, 3), creak(s, .6) * .3)), 'alarm': lambda s: nb(M(*[delay(tone(1760, .12, (1, .3), 1), i * .25) for i in range(5)])) * .45,
 'alarm_low': lambda s: nb(M(*[delay(lpf(signal.square(2 * np.pi * 220 * T(.3)), 1200), i * .45) for i in range(3)])) * .6, 'record_scratch': lambda s: nb(bp(noise(.6, s), 600, 4000) * np.abs(np.sin(2 * np.pi * 6 * T(.6)))) * .6,
 'lights_off': lambda s: nb(M(clicks(s, 1, .05), delay(tone(60, 1.0, (1, .5), 3) * .4, .05))), 'curtain': lambda s: nb(bp(noise(.8, s), 1200, 6000) * np.sin(np.linspace(0, np.pi, int(.8 * SR)))) * .6,
 'lock': lambda s: nb(M(clicks(s, 1, .05, (3000, 8000)), delay(clicks(s + 1, 1, .05, (2000, 6000)), .08))) * .7, 'film_flick': lambda s: nb(M(clicks(s, 6, .3, (1000, 4000)), whoosh(s) * .4)) * .6,
 'merge': lambda s: nb(M(whoosh(s, True) * .6, delay(chimes((523, 784, 1047), .05, 2.0, 2), .5))), 'fistbump': lambda s: nb(M(sweep(160, 70, .1) * env(int(.1 * SR), .002, .1, 4), delay(chimes((1568, 2093), .05, .6, 6) * .5, .03))),
 'newspaper': lambda s: nb(M(rustle(s, .6), whoosh(s) * .6)), 'camera_flash': lambda s: nb(M(clicks(s, 2, .1, (2000, 7000)), delay(sweep(3000, 6000, .4) * env(int(.4 * SR), .01, .4, 2) * .3, .05))) * .6,
 'stamp': lambda s: nb(M(sweep(140, 60, .12) * env(int(.12 * SR), .002, .12, 4), bp(noise(.08, s), 500, 3000) * env(int(.08 * SR), .001, .07, 5))),
 'steps_out': lambda s: nb(M(*[delay(step(s + i) * (.3 + .2 * i), i * .45) for i in range(4)])), 'knob': lambda s: nb(M(*[delay(clicks(s + i, 1, .04, (2000, 6000)), i * .09) for i in range(4)])) * .7,
 'box_drop': lambda s: nb(M(sweep(110, 50, .25) * env(int(.25 * SR), .002, .25, 4), bp(noise(.3, s), 300, 2000) * env(int(.3 * SR), .002, .25, 5) * .6)),
 'door_open': lambda s: nb(M(clicks(s, 1, .05), delay(creak(s, 1.0), .05))), 'shiver': lambda s: nb(bp(noise(1.2, s), 2000, 6000) * (0.5 + .5 * np.sin(2 * np.pi * 22 * T(1.2))) * env(int(1.2 * SR), .1, 1.2, 2)) * .4,
 'photo': lambda s: nb(M(clicks(s, 1, .04), delay(clicks(s + 1, 1, .04), .07))) * .6, 'radio': lofi, 'whistle': lambda s: nb(M(tone(1568, .25, (1,), 1) * (1 + .02 * np.sin(2 * np.pi * 6 * T(.25))), delay(tone(2093, .35, (1,), 1), .28))) * .5,
 'soft_tick': lambda s: nb(tone(1047, .4, (1, .3), 6)) * .5, 'pop': lambda s: nb(sweep(400, 1200, .06) * env(int(.06 * SR), .001, .06, 5)) * .7,
 'water': lambda s: nb(M(*[delay(sweep(r, r * 1.8, .05) * env(int(.05 * SR), .002, .05, 4), i * .07) for i, r in enumerate(np.random.default_rng(s).uniform(300, 800, 12))])) * .5,
 'sizzle': lambda s: nb(hpf(noise(3.0, s), 3000) * (np.random.default_rng(s).random(int(3 * SR)) > .7) * np.minimum(1, T(3.0) / .3)) * .35, 'hello': lambda s: blip(1200, .1) * .3,
 'card': lambda s: rustle(s, .3) * .6,
 'impact_soft': lambda s: nb(M(sweep(100, 45, .6) * env(int(.6 * SR), .003, .6, 3), lpf(noise(.4, s), 800) * env(int(.4 * SR), .002, .4, 4) * .5)),
}
GAIN = {'poof_in': .62, 'poof_out': .5, 'poof_multi': .7, 'poof_multi_out': .6, 'poof_mega': .95, 'step': .22, 'birds': .25, 'crickets': .3, 'wind_night': .35, 'wind_day': .3, 'typing': .4, 'pencil': .35,
        'mem_flow': .45, 'mem_arrive': .5, 'mem_flood': .5, 'ding': .45, 'shine': .45, 'boom_title': .85, 'sting': .7, 'low_boom': .6, 'day_whoosh': .55, 'heartbeat': .7}
sfxL = np.zeros(N, np.float32); sfxR = np.zeros(N, np.float32)
for i, (t, n, v, p) in enumerate(D['sfx']):
    f = FX.get(n)
    if f is None: print('sem efeito:', n); continue
    x = f(i * 13 + 1).astype(np.float32) * v * GAIN.get(n, .5); a = int(t * SR)
    if a >= N: continue
    x = x[:N - a]; pl, pr = np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4); sfxL[a:a + len(x)] += x * pl * 1.414; sfxR[a:a + len(x)] += x * pr * 1.414
print('efeitos ok')
# ---------------- trilha original ----------------
mid = lambda m: 440 * 2 ** ((m - 69) / 12)
# clima: (tonica, modo, bpm, progressao em graus, camadas, volume)
MAJ, MIN = [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10]
SEC = {
 'misterio': (50, MIN, 70, [0, 0, 5, 4], 'drone bells pulse', .8), 'titulo': (50, MIN, 92, [0, 5, 2, 6], 'pad strings drums bells', 1.0),
 'manha': (55, MAJ, 96, [0, 4, 5, 3], 'pad pluck shaker', .8), 'regra': (50, MIN, 72, [0, 5, 3, 4], 'pad bells', .75), 'leve': (60, MAJ, 104, [0, 5, 3, 4], 'pluck bass drums', .8),
 'tensao_leve': (52, MIN, 88, [0, 0, 1, 0], 'drone pulse', .7), 'curioso': (57, MAJ, 100, [0, 1, 3, 4], 'pluck marimba bass shaker', .8), 'manha2': (55, MAJ, 96, [0, 3, 4, 3], 'pad pluck shaker', .8),
 'tensao': (52, MIN, 100, [0, 5, 6, 4], 'drone pulse ostinato', .75), 'projetos': (60, MAJ, 112, [0, 4, 5, 3], 'pluck bass drums pad', .85), 'pausa': (57, MIN, 80, [0, 5], 'pad', .6),
 'idioma': (62, MAJ, 100, [0, 3, 4, 5], 'pluck marimba bass shaker', .8), 'cansaco': (50, MIN, 66, [0, 5, 3, 6], 'pad piano', .7), 'estrategia': (55, MIN, 100, [0, 5, 2, 6], 'pluck bass pad shaker', .75),
 'equilibrio': (60, MAJ, 88, [0, 5, 3, 4], 'pad piano pluck', .75), 'suspense': (52, MIN, 84, [0, 1, 0, 6], 'drone pulse bells', .7), 'tensao_forte': (50, MIN, 120, [0, 0, 6, 5], 'drone ostinato drums pulse', .85),
 'reflexao': (50, MIN, 70, [0, 5, 2, 6], 'pad piano', .7), 'calma': (60, MAJ, 76, [0, 4, 5, 3], 'pad piano bells', .7), 'final': (55, MAJ, 84, [0, 4, 5, 3], 'pad piano strings drums', .9),
 'pergunta': (55, MAJ, 84, [5, 3, 0, 4], 'pad piano strings', .8),
}
def chord(root, mode, deg, n=3):
    return [root + mode[(deg + 2 * k) % 7] + 12 * ((deg + 2 * k) // 7) for k in range(n)]
musL = np.zeros(N, np.float32); musR = np.zeros(N, np.float32)
def addn(x, t, pan=0., g=1.):
    a = int(t * SR)
    if a >= N or a < 0: return
    x = x[:N - a].astype(np.float32) * g; musL[a:a + len(x)] += x * (1 - pan) * .7; musR[a:a + len(x)] += x * (1 + pan) * .7
def padv(f, d):
    t = T(d); s = sum(signal.sawtooth(2 * np.pi * f * dt * t) for dt in (1, 1.004, .996)) / 3; s = lpf(s, 1400); return s * np.minimum(1, t / .6) * np.minimum(1, (d - t) / .6)
def pluck(f, d=.5):
    t = T(d); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .2 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 7)
def piano(f, d=1.4):
    t = T(d); return (np.sin(2 * np.pi * f * t) + .45 * np.sin(4 * np.pi * f * t) * np.exp(-t * 2) + .2 * np.sin(6 * np.pi * f * t) * np.exp(-t * 4)) * np.exp(-t * 2.2) * np.minimum(1, t / .004)
def marimba(f, d=.4): t = T(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 20)) * np.exp(-t * 9)
def kick(): return sweep(120, 45, .25) * env(int(.25 * SR), .001, .25, 5)
def snare(s): return M(bp(noise(.18, s), 1500, 7000) * env(int(.18 * SR), .001, .15, 5), tone(190, .1, (1,), 5) * .5)
def hat(s): return hpf(noise(.05, s), 7000) * env(int(.05 * SR), .001, .04, 6)
def shaker(s): return bp(noise(.08, s), 4000, 10000) * np.sin(np.linspace(0, np.pi, int(.08 * SR)))
cues = D['mus'] + [[TOT, 'fim', 0]]
ri = 0
for ci in range(len(cues) - 1):
    t0, name, _ = cues[ci]; t1 = cues[ci + 1][0]
    if name not in SEC: continue
    root, mode, bpm, prog, lay, vol = SEC[name]; beat = 60 / bpm; bar = 4 * beat; nb_ = int(np.ceil((t1 - t0) / bar)) + 1
    for b in range(nb_):
        tb = t0 + b * bar
        if tb >= t1 + .6: break
        fade = min(1, (t1 + .6 - tb) / 1.2) * min(1, (b + 1) / 2) if b < 2 else min(1, (t1 + .6 - tb) / 1.2)
        g = vol * fade; deg = prog[b % len(prog)]; ch = chord(root, mode, deg)
        if 'pad' in lay:
            for m in ch: addn(padv(mid(m), bar + .5) * .13, tb, (m % 3 - 1) * .3, g)
        if 'drone' in lay: addn(padv(mid(root - 12), bar + .5) * .2, tb, 0, g)
        if 'strings' in lay:
            for m in ch: addn(padv(mid(m + 12), bar + .5) * .07, tb, .3 - .3 * (m % 2), g)
        if 'bass' in lay:
            for k in range(4): addn(pluck(mid(ch[0] - 12), beat * .9) * .35, tb + k * beat, 0, g)
        if 'pluck' in lay:
            arp = ch + [ch[1] + 12]
            for k in range(8): addn(pluck(mid(arp[k % 4] + 12), .45) * .16, tb + k * beat / 2, (k % 2 - .5) * .6, g)
        if 'marimba' in lay:
            for k in range(8):
                if (k * 7 + b) % 3 != 2: addn(marimba(mid(ch[(k + b) % 3] + 24)) * .14, tb + k * beat / 2, (k % 3 - 1) * .5, g)
        if 'piano' in lay:
            for k, m in enumerate([ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1]]): addn(piano(mid(m + 12)) * .17, tb + k * bar / 6, (k % 2 - .5) * .4, g)
        if 'bells' in lay and b % 2 == 0: addn(bell(mid(ch[2] + 24), 2.5, 2) * .08, tb + beat * 1.5, .4, g)
        if 'pulse' in lay:
            for k in range(8): addn(tone(mid(root - 12), .18, (1, .5, .3), 6) * .2, tb + k * beat / 2, 0, g)
        if 'ostinato' in lay:
            for k in range(8): addn(lpf(signal.sawtooth(2 * np.pi * mid([root, root + 3, root + 7, root + 3][k % 4]) * T(.2)), 1600) * env(int(.2 * SR), .005, .2, 5) * .12, tb + k * beat / 2, (k % 2 - .5) * .5, g)
        if 'drums' in lay:
            for k in range(4):
                if k % 2 == 0: addn(kick() * .5, tb + k * beat, 0, g)
                else: addn(snare(ri) * .25, tb + k * beat, 0, g); ri += 1
            for k in range(8): addn(hat(ri + k) * .12, tb + k * beat / 2, .3, g)
        if 'shaker' in lay:
            for k in range(8): addn(shaker(ri + k) * .08, tb + k * beat / 2 + beat / 4, -.3, g)
print('trilha ok')
# reverberacao leve na trilha e nos efeitos (cauda curta)
ir = np.random.default_rng(3).standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / SR * 3.5); ir = lpf(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2))
def verb(x, mix): return (x + mix * signal.fftconvolve(x, ir)[:len(x)]).astype(np.float32)
musL, musR = verb(musL, .35), verb(musR, .35); sfxL, sfxR = verb(sfxL, .15), verb(sfxR, .15)
# ---------------- voz e ducking ----------------
p = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/narracao.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
voz = np.frombuffer(p.stdout, np.float32).copy(); voz = np.pad(voz, (0, max(0, N - len(voz))))[:N]
e = np.sqrt(signal.sosfiltfilt(signal.butter(2, 6, 'low', fs=SR, output='sos'), voz.astype(np.float64) ** 2).clip(0)); e = (e / np.percentile(e[e > 1e-4], 90)).clip(0, 1)
duck_m = (1 - .55 * e).astype(np.float32); duck_s = (1 - .25 * e).astype(np.float32)
m = np.max(np.abs(np.concatenate([musL, musR]))) or 1; musL /= m; musR /= m
s_ = np.max(np.abs(np.concatenate([sfxL, sfxR]))) or 1; sfxL /= s_; sfxR /= s_
vz = voz / (np.max(np.abs(voz)) or 1)
L = vz * 1.0 + musL * .2 * duck_m + sfxL * .55 * duck_s
R = vz * 1.0 + musR * .2 * duck_m + sfxR * .55 * duck_s
st = np.stack([L, R], 1).astype(np.float32); st /= max(1.0, np.max(np.abs(st)) / .95)
open('audio/_mix.raw', 'wb').write(st.tobytes())
# loudnorm em duas passadas (ganho linear, sem bombear)
r = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', 'audio/_mix.raw', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
js = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', 'audio/_mix.raw', '-af', af, '-ar', str(SR), 'audio/mix_final.wav'], check=True)
os.remove('audio/_mix.raw'); print('mix_final.wav pronto')
