#!/usr/bin/env python3
"""Trilha, efeitos e mixagem do episodio (tudo sintetizado aqui; so as vozes vem de arquivo). Saida: audio/mix.wav"""
import json, os, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
ROOT = os.path.dirname(os.path.abspath(__file__)); SR = 48000; R = np.random.default_rng(5)
TL = json.load(open(f'{ROOT}/data/timeline.json')); PL = json.load(open(f'{ROOT}/data/planos.json')); EV = TL['events']; N = int((TL['total'] + 1) * SR)
T = lambda d: np.arange(int(d * SR)) / SR
def filt(x, a, b=None, o=2):
    if a and b: s = butter(o, [a, b], 'band', fs=SR, output='sos')
    elif a: s = butter(o, a, 'high', fs=SR, output='sos')
    else: s = butter(o, b, 'low', fs=SR, output='sos')
    return sosfilt(s, x)
ru = lambda d: R.standard_normal(int(d * SR))
ex = lambda t, k: np.exp(-t * k)
sw = lambda f0, f1, d, k=1: np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (T(d) / d) ** k) / SR)
def pad(*xs):
    n = max(int(a * SR) + len(x) for a, x in xs); o = np.zeros(n)
    for a, x in xs: i = int(a * SR); o[i:i + len(x)] += x
    return o
def sino(f, d, k=5): t = T(d); return sum(a * np.sin(2 * np.pi * f * m * t) * ex(t, k * (1 + .4 * j)) for j, (m, a) in enumerate([(1, 1), (2.76, .5), (5.4, .25), (8.9, .1)]))
def passo(lo, hi, d=.13, g=1): t = T(d); return filt(ru(d), lo, hi) * np.minimum(t / .008, 1) * ex(t, 26) * g
def rep(fn, n, passo_, j=.02): return pad(*[(i * passo_ + abs(R.normal(0, j)), fn() * R.uniform(.8, 1)) for i in range(n)])
def vogal(f, d, fm=(700, 1150, 2600), vib=5):
    t = T(d); ph = 2 * np.pi * np.cumsum(f * (1 + .012 * np.sin(2 * np.pi * vib * t))) / SR; s = sum(np.sin(ph * k) / k for k in range(1, 22)); return sum(filt(s, q * .85, q * 1.15) * a for q, a in zip(fm, (1, .6, .25)))
def SFX(n, r=1):
    r = int(r or 1); t1 = T(1.2)
    if n == 'impacto': t = T(1.3); return np.sin(2 * np.pi * (45 * t + 9 * (1 - ex(t, 14)))) * ex(t, 4) * 1.2 + filt(ru(1.3), 0, 900) * ex(t, 9) * .6
    if n == 'pop': return sw(260, 900, .09, .6) * np.hanning(int(.09 * SR)) ** .5 * .7
    if n == 'plim': return pad((0, sino(1318, .9, 6)), (.08, sino(1976, 1.1, 5))) * .35
    if n == 'estrela': return pad((0, sino(1568, .6, 8)), (.04, sino(2349, .7, 7))) * .33
    if n == 'pancada': t = T(.6); return (np.sin(2 * np.pi * (62 * t + 5 * (1 - ex(t, 30)))) * ex(t, 9) * 1.3 + filt(ru(.6), 200, 1800) * ex(t, 34) * .9 + sino(173, .6, 11) * .22)
    if n == 'batida': t = T(.2); return np.sin(2 * np.pi * 190 * t) * ex(t, 32) * .8 + filt(ru(.2), 400, 2600) * ex(t, 70) * .8
    if n == 'clique': t = T(.05); return filt(ru(.05), 1500, 6000) * ex(t, 120) * 1.4
    if n == 'rajada': t = T(3.2); f = filt(ru(3.2), 260, 900) + .5 * filt(ru(3.2), 900, 2200) * (.5 + .5 * np.sin(2 * np.pi * .7 * t)); return f * np.sin(np.pi * t / 3.2) ** 1.5 * 1.3
    if n == 'passosneve': return rep(lambda: pad((0, passo(700, 4200, .16)), (.05, passo(1500, 6000, .12, .7))), r * 2, .32 if r < 7 else .17)
    if n == 'passosfeno': return rep(lambda: passo(1800, 7000, .16, .8) + 0, r + 1, .42)
    if n == 'passosduro': return rep(lambda: passo(200, 2200, .09, 1.5), r, .16)
    if n == 'chinelo': return rep(lambda: pad((0, passo(150, 900, .1, 1.4)), (.09, passo(900, 3000, .06, .5))), r, .4)
    if n == 'salto': return rep(lambda: passo(900, 5200, .05, 2), r * 2, .3)
    if n == 'degraus': return rep(lambda: pad((0, sino(620 * R.uniform(.95, 1.05), .22, 20) * .5), (0, passo(300, 1500, .1))), r * 2, .3)
    if n == 'esforco': t = T(.9); return filt(np.sign(np.sin(2 * np.pi * np.cumsum(34 + 18 * t) / SR)), 300, 1500) * np.sin(np.pi * t / .9) * .5
    if n == 'trovao': t = T(3); return filt(ru(3), 0, 240) * ex(t, 1.3) * 3 * (1 + .6 * filt(ru(3), 0, 6) * 20).clip(.2, 2) + filt(ru(3), 800, 5000) * ex(t, 22) * .9
    if n == 'mola': t = T(.5); return np.sin(2 * np.pi * np.cumsum(230 + 190 * np.sin(2 * np.pi * 13 * t) * ex(t, 4) + 300 * t) / SR) * ex(t, 6) * .55
    if n == 'boing': t = T(.8); return np.sin(2 * np.pi * np.cumsum(170 + 130 * np.sin(2 * np.pi * 9 * t) * ex(t, 3)) / SR) * ex(t, 4) * .8 + sw(300, 120, .8) * ex(t, 7) * .3
    if n in ('uau', 'brilho'): return pad(*[(i * .055, sino(1046 * 2 ** (k / 12), .8, 7) * .17) for i, k in enumerate([0, 4, 7, 12, 16, 19, 24, 28][:8 if n == 'uau' else 6])])
    if n == 'lata': return pad((0, sino(930 * R.uniform(.9, 1.1), .25, 22)), (.03, passo(1500, 5000, .05, .8))) * .55
    if n == 'coracao': return pad(*[(i * .82 + a, np.sin(2 * np.pi * (52 * T(.28) + 2 * (1 - ex(T(.28), 30)))) * ex(T(.28), 14) * g) for i in range(r) for a, g in ((0, 1.4), (.21, 1))])
    if n in ('vupt', 'sopro'): d = .38 if n == 'vupt' else .9; t = T(d); return filt(ru(d), 700, 5000) * np.sin(np.pi * (t / d) ** .6) ** 2 * .9
    if n == 'tambor': t = T(.2); s = np.sin(2 * np.pi * (150 * t + 3 * (1 - ex(t, 30)))) * ex(t, 16) + filt(ru(.2), 1200, 7000) * ex(t, 24) * .7; c = filt(ru(1), 5000, 14000) * ex(T(1), 5) * .5; return pad((0, s), (.17, s), (.42, s), (.42, c))
    if n == 'risca': return pad(*[(i * .13, filt(ru(.12), 1800, 7000) * np.hanning(int(.12 * SR)) * .9) for i in range(3)])
    if n == 'fogo': d = 2.6; t = T(d); return (filt(ru(d), 2500, 9000) * .22 + filt(ru(d) * (R.random(int(d * SR)) > .9992) * 5, 900, 6000)) * np.minimum(1, (d - t) * 2)
    if n == 'coro': d = 2; t = T(d); return sum(vogal(f, d) for f in (261.6, 329.6, 392, 523.3)) * np.sin(np.pi * t / d) ** .7 * .35
    if n == 'suspeito': return pad(*[(i * .28, corda(m, .3) * .8) for i, m in enumerate([48, 49, 48, 47])])
    if n == 'rangido': d = 1.3; t = T(d); f = 90 + 70 * t + 40 * np.sin(2 * np.pi * 2.2 * t); return filt(np.maximum(0, np.sin(2 * np.pi * np.cumsum(f) / SR)) ** 30, 350, 2600) * np.sin(np.pi * t / d) * 2.4
    if n == 'lembranca': return pad(*[(i * .07, sino(523 * 2 ** (k / 12), 1.6, 3) * .16) for i, k in enumerate([0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24])])
    if n == 'grilo': t = T(1.5); return np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 24 * t) > 0) * ((t % .75) < .32) * .16
    if n == 'fanfarra': return pad(*[(a, metal(m, d) * .45) for a, m, d in ((0, 67, .13), (.14, 67, .13), (.28, 67, .13), (.42, 72, .9), (.42, 76, .9), (.42, 79, .9))])
    if n == 'estatico': t = T(.9); return filt(ru(.9), 900, 5000) * (.4 + .6 * (R.random(90).repeat(480)[:len(t)] > .4)) * ex(t, 2) * .5 + sw(900, 2300, .9) * .05
    if n == 'dentes': return rep(lambda: sino(2100, .05, 80) * .6, r * 3, .075, .008)
    if n == 'arranha': t = T(.55); return filt(ru(.55), 900, 4500) * np.abs(np.sin(2 * np.pi * (3 * t + 6 * t * t))) * np.minimum(1, (0.55 - t) * 20) * 1.1
    if n == 'agua': d = 2.4; t = T(d); return filt(ru(d), 1200, 8500) * .35 * np.minimum(1, np.minimum(t * 5, (d - t) * 3)) + pad(*[(R.uniform(0, 2), sw(500, 1200, .06) * .14) for _ in range(22)] + [(d, np.zeros(9))])[:len(t)]
    if n == 'vinheta': return pad(*[(i * .14, metal(m, .16) * .4) for i, m in enumerate([72, 72, 79, 72, 72, 80])] + [(.84, metal(84, .7) * .4)])
    if n == 'tristonho': return pad(*[(i * .3, metal(m, .29 if i < 3 else .9, 1) * .4) for i, m in enumerate([58, 57, 56, 55])])
    if n in ('tenso', 'misterio'): d = 3.2; t = T(d); return (sum(np.sin(2 * np.pi * f * t + 3 * np.sin(2 * np.pi * .2 * t)) for f in (110, 116.5, 164.8)) * .16 + filt(ru(d), 0, 160) * .8) * np.sin(np.pi * t / d)
    if n == 'taca': return pad((0, sino(2637, 1.2, 4)), (.01, sino(3520, 1.1, 5))) * .3
    if n == 'susto': d = 2.4; t = T(d); return np.tanh(sum(np.sin(2 * np.pi * f * (1 + .01 * np.sin(38 * t)) * t) for f in (233, 247, 349, 370, 932, 988)) * .5) * ex(t, 1.7) * .9 + SFXc('impacto', d) * 1.2
    if n == 'ronco': d = 2.6; t = T(d); q = (t % 1.3) / 1.3; return filt(np.sign(np.sin(2 * np.pi * np.cumsum(46 + 12 * q) / SR)) * .5 + ru(d) * .4, 90, 700) * np.where(q < .55, np.sin(np.pi * q / .55), 0) * .8 + np.sin(2 * np.pi * np.cumsum(900 + 500 * q) / SR) * np.where(q > .6, np.sin(np.pi * (q - .6) / .4), 0) * .08
    if n == 'rato': return pad((0, sw(2600, 3600, .1) * .3), (.16, sw(3000, 3900, .12) * .3), (.4, passo(1500, 6000, .06, 1.4)), (.52, passo(1500, 6000, .06, 1.4)))
    if n == 'queda': t = T(.35); return np.sin(2 * np.pi * (70 * t + 4 * (1 - ex(t, 22)))) * ex(t, 12) + filt(ru(.35), 200, 1500) * ex(t, 22) * .6
    if n == 'porta': t = T(.5); return np.sin(2 * np.pi * 75 * t) * ex(t, 14) + filt(ru(.5), 150, 2500) * ex(t, 26) * 1.2
    if n == 'pipoca': return pad(*[(R.uniform(0, 1.6), passo(900, 5000, .04, 1.6)) for _ in range(22)])
    if n == 'motor': d = 2; t = T(d); return filt(np.sign(np.sin(2 * np.pi * 41 * t)) + .5 * ru(d), 60, 480) * np.minimum(1, np.minimum(t * 3, (d - t) * 3)) * .6
    if n == 'mastiga': return pad(*[(i * .24, passo(900, 6500, .11, 2)) for i in range(3)])
    if n == 'gelo': return pad((0, passo(2500, 11000, .3, 1.6)), (.05, sino(3100, .5, 12) * .3), (.11, sino(4200, .5, 13) * .25), (.2, passo(2500, 9000, .2)))
    if n == 'filme': return pad(*[(i * .16, marimba(m, .3) * .5) for i, m in enumerate([72, 76, 79, 76, 77, 81, 84, 81])])
    if n == 'feno': return rep(lambda: filt(ru(.24), 1600, 8000) * np.hanning(int(.24 * SR)) * .9, r * 3, .3)
    if n == 'clank': return pad((0, sino(410, 1.4, 4)), (0, sino(633, 1.1, 5) * .7), (0, passo(800, 7000, .05, 2))) * .75
    if n == 'cantarola': return pad(*[(i * .34, vogal(220 * 2 ** (k / 12), .32, (650, 1100, 2500)) * np.hanning(int(.32 * SR)) * .8) for i, k in enumerate([0, 4, 7, 4, 5])])
    raise KeyError(n)
def SFXc(n, d): x = SFX(n); L = int(d * SR); return np.pad(x, (0, max(0, L - len(x))))[:L]
# ---------- instrumentos ----------
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def marimba(m, d): t = T(max(d, .5)); f = hz(m); return (np.sin(2 * np.pi * f * t) * ex(t, 7) + .35 * np.sin(2 * np.pi * f * 3.93 * t) * ex(t, 20)) * np.minimum(1, t / .002)
def corda(m, d): # pizzicato
    f = hz(m); t = T(max(d, .45)); return sum(np.sin(2 * np.pi * f * k * t * (1 + .0004 * k * k)) * ex(t, 6 + 3.2 * k) / k ** 1.1 for k in range(1, 10)) * np.minimum(1, t / .003)
def piano(m, d): f = hz(m); t = T(d + 1); return sum(np.sin(2 * np.pi * f * k * t * (1 + .0003 * k * k)) * ex(t, 1.6 + .9 * k) / k ** 1.4 for k in range(1, 9)) * np.minimum(1, t / .004) * np.minimum(1, (d + 1 - t) * 3)
def metal(m, d, tr=0): t = T(d + .08); f = hz(m); ph = 2 * np.pi * np.cumsum(f * (1 + (.012 * np.sin(2 * np.pi * 6 * t) * np.minimum(1, t * 3)) - tr * .05 * t)) / SR; a = np.minimum(1, t / .025) * np.clip((d + .08 - t) / .08, 0, 1); return sum(np.sin(ph * k) / k * (.5 + .5 * np.minimum(1, t * 14)) ** k for k in range(1, 12)) * a * .5
def almofada(m, d): t = T(d + .6); f = hz(m); s = sum(np.sin(2 * np.pi * f * k * (1 + dt) * t + p) / k ** 1.7 for k in range(1, 6) for dt, p in ((-.002, 0), (.0023, 1.7))); return s * np.minimum(1, t / .5) * np.clip((d + .6 - t) / .6, 0, 1) * .4
def baixo(m, d): t = T(d + .05); f = hz(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.minimum(1, t / .006) * ex(t, 2.5) * np.clip((d + .05 - t) / .05, 0, 1)
def sininho(m, d): return sino(hz(m), 1.1, 5) * .5
def bumbo(m, d): t = T(.28); return np.sin(2 * np.pi * (48 * t + 5 * (1 - ex(t, 28)))) * ex(t, 12) * 1.4
def caixa(m, d): t = T(.16); return filt(ru(.16), 1400, 8000) * ex(t, 26) * .8
def chimbal(m, d): t = T(.06); return filt(ru(.06), 7000) * ex(t, 70) * .5
INS = dict(marimba=marimba, corda=corda, piano=piano, metal=metal, almofada=almofada, baixo=baixo, sininho=sininho, bumbo=bumbo, caixa=caixa, chimbal=chimbal); cache = {}
def nota(i, m, d):
    k = (i, m, round(d, 3)); 
    if k not in cache: cache[k] = INS[i](m, d)
    return cache[k]
mai, men = [0, 4, 7], [0, 3, 7]
def tema(nome, dur):
    o = np.zeros((2, int((dur + 3) * SR))); rg = np.random.default_rng(len(nome) * 7)
    def p(ins, b, m, d, g, pan=0):
        x = nota(ins, m, d * q); i = int(b * q * SR)
        if i >= int(dur * SR): return
        x = x[:o.shape[1] - i]; o[0, i:i + len(x)] += x * g * (1 - max(0, pan)); o[1, i:i + len(x)] += x * g * (1 + min(0, pan))
    C = {'comedia': (126, [(60, mai), (57, men), (62, men), (55, mai)]), 'festa': (138, [(60, mai), (65, mai), (67, mai), (60, mai)]), 'frio': (112, [(57, men), (53, mai), (52, mai), (57, men)]), 'vilao': (96, [(50, men), (50, men), (46, mai), (45, mai)]),
         'triste': (70, [(57, men), (53, mai), (60, mai), (52, men)]), 'saudade': (76, [(60, mai), (57, men), (65, mai), (55, mai)]), 'misterio': (92, [(52, men), (53, mai), (52, men), (51, mai)]), 'descoberta': (100, [(53, mai), (55, mai), (57, men), (60, mai)]), 'noticia': (120, [(50, men), (50, men), (46, mai), (48, mai)]), 'tenso': (60, [(45, men), (46, mai)]), 'drama': (118, [(57, men), (55, mai), (53, mai), (52, mai)])}
    bpm, ac = C[nome]; q = 60 / bpm; nb = int(dur / q / 4) + 1
    for c in range(nb):
        r, tr = ac[c % len(ac)]; B = c * 4; n = lambda i: r + tr[i % 3] + 12 * (i // 3); var = c // 4 % 2
        if nome in ('comedia', 'frio', 'drama'):
            for k in range(4): p('baixo' if nome == 'drama' else 'corda', B + k, r - 12 + (0 if k % 2 == 0 else 7 - 12), .4, .5)
            for k in range(4): [p('corda', B + k + .5, n(j) + 0, .2, .2, .25) for j in range(3)]
            mel = [[0, 2, 3, 2, 4, 3, 2, -1], [3, -1, 2, 3, 1, -1, 0, -1], [4, 3, 4, 2, 3, -1, 2, 1], [0, -1, 0, 1, 2, -1, -1, -1]][(c + var) % 4]
            for k, m in enumerate(mel):
                if m >= 0: p('marimba' if nome != 'drama' else 'corda', B + k * .5, n(m) + 12, .4, .34, -.2)
            if nome != 'frio': [p('chimbal', B + k * .5 + .25 * 0, 0, .1, .12, .3) for k in range(8)]; p('caixa', B + 2, 0, .1, .13); p('bumbo', B, 0, .1, .3)
            else: [p('sininho', B + k, n((k * 2) % 5) + 24, .5, .09, .4) for k in range(0, 4, 2)]
        elif nome in ('festa', 'descoberta'):
            for k in range(4): p('bumbo', B + k, 0, .1, .42); p('chimbal', B + k + .5, 0, .1, .22, .3); p('baixo', B + k, r - 24 + (0 if k < 3 else 7), .5, .42); p('baixo', B + k + .5, r - 12, .3, .25)
            p('caixa', B + 1, 0, .1, .3); p('caixa', B + 3, 0, .1, .3); [p('almofada', B, n(j), 4, .13, (-.3, 0, .3)[j]) for j in range(3)]
            for k, m in enumerate([[0, 1, 2, 3, 2, 3, 4, -1], [4, 3, 2, 3, 1, 2, 0, -1], [2, 2, 3, 4, 5, 4, 3, 2], [3, -1, 3, 2, 3, -1, -1, -1]][(c + var) % 4]):
                if m >= 0: p('marimba', B + k * .5, n(m) + 12, .4, .32, -.2); p('sininho', B + k * .5, n(m) + 24, .4, .05, .3)
            if c % 4 == 3: [p('metal', B + 2 + j * .5, n(j + 1), .4, .1, .2) for j in range(3)]
        elif nome in ('triste', 'saudade'):
            p('piano', B, r - 12, 3.6, .42); [p('almofada', B, n(j), 4, .13, (-.4, 0, .4)[j]) for j in range(3)]
            for k, m in enumerate([0, 1, 2, 3, 2, 1, 2, 1]): p('piano', B + k * .5, n(m), .8, .2, -.15)
            for b, m in [[(0, 4), (2, 3)], [(0, 3), (1.5, 2), (3, 1)], [(0, 2), (2, 4)], [(0, 3), (3, 2)]][(c + var) % 4]: p('piano', B + b, n(m) + 12, 1.6, .3, .15)
        elif nome == 'misterio':
            [p('almofada', B, n(j), 4, .13, (-.5, 0, .5)[j]) for j in range(3)]; p('baixo', B, r - 12, 1.5, .4)
            for b, m in [[(0, 0), (.5, 2), (1, 3), (2.5, 2)], [(0, 3), (1, 2), (1.5, 1)], [(0, 0), (1.5, 4), (2, 3)], [(1, 1), (2, 0)]][(c + var) % 4]: p('corda', B + b, n(m) + 12, .4, .32, .2); p('sininho', B + b, n(m) + 24, .4, .05, -.4)
        elif nome == 'vilao':
            for k in range(4): p('corda', B + k, r - 12 + [0, 0, 1, 0][k], .4, .6); p('bumbo', B + k, 0, .1, .35 if k % 2 == 0 else .12)
            for b, m in [[(0, 0), (1, 1), (2, 2), (3, 1)], [(0, 2), (1.5, 3), (3, 1)], [(0, 3), (1, 2), (2, 1)], [(0, 0), (2, 1), (3, 0)]][(c + var) % 4]: p('metal', B + b, n(m), .8, .14, -.2)
            [p('almofada', B, n(j) - 12, 4, .16) for j in range(3)]
        elif nome == 'noticia':
            for k in range(8): p('corda', B + k * .5, r + (12 if k % 4 == 3 else 0), .2, .36, .1); 
            for k in range(4): p('bumbo', B + k, 0, .1, .25)
            [p('almofada', B, n(j), 4, .15, (-.4, 0, .4)[j]) for j in range(3)]; p('metal', B + 3, n(2), .8, .07)
        elif nome == 'tenso':
            [p('almofada', B, m, 4, .2, s) for m, s in ((r - 12, 0), (r, -.4), (r + 1, .4), (r + 7, 0))]; p('baixo', B, r - 21, 3, .5); [p('corda', B + b, r + 24 + m, .3, .15, .4) for b, m in ((1, 1), (2.5, 0))]
    e = int(dur * SR); f = int(.35 * SR); o[:, :f] *= np.linspace(0, 1, f); g = int(1 * SR); o[:, e:e + g] *= np.linspace(1, 0, g) ** 2; o[:, e + g:] = 0; return o
VOZ = np.zeros((2, N)); MUS = np.zeros((2, N)); FX = np.zeros((2, N)); AMB = np.zeros((2, N))
def soma(B, x, t, g=1, pan=0):
    i = int(max(0, t) * SR); x = np.atleast_2d(x); x = np.vstack([x[0], x[-1]])[:, :N - i]; B[0, i:i + x.shape[1]] += x[0] * g * min(1, 1 - pan); B[1, i:i + x.shape[1]] += x[1] * g * min(1, 1 + pan)
ir = lambda d, k: R.standard_normal(int(d * SR)) * ex(T(d), k) * .02
def lev(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16).astype(float) / 32768
for e in EV:
    if e['type'] != 'line' or not e.get('clip'): continue
    x = lev(f"{ROOT}/{e['clip']}"); x = filt(x, 75); a = np.abs(x); r = np.sqrt(np.mean(x[a > a.max() * .06] ** 2)); x = x * .15 / r; x = np.tanh(x * 1.5) / 1.5
    if e['who'] == 'RADIO': x = np.tanh(filt(x, 380, 3100) * 3) * .33 + filt(ru(len(x) / SR)[:len(x)], 1500, 5000) * .006
    if e['who'] == 'JORNALISTA' : x = x * .55 + filt(x, 250, 5200) * .55
    if e['who'] == 'VOZ': x = filt(x, 0, 1300) * 1.25; x = np.pad(x, (0, SR // 2)); x = x + fftconvolve(x, ir(.9, 5))[:len(x)] * 1.1
    if e['i'] in (9, 10, 13, 15, 17, 19): x = np.pad(x, (0, SR // 3)); x = x + fftconvolve(x, ir(.5, 9))[:len(x)] * .35
    soma(VOZ, x, e['start'])
for i, a in enumerate(PL):
    for s in a['sfx']:
        x = SFX(s[1], s[3] if len(s) > 3 else 1); x = np.asarray(x, float); d = 24; x[-min(480, len(x)):] *= np.linspace(1, 0, min(480, len(x)))
        r = np.abs(x).max(); x = x / r if r > 1 else x; soma(FX, x, a['t0'] + s[0], s[2] * .42, float(R.uniform(-.25, .25)))
    if a['tin'] in ('chicote', 'neve', 'tarja', 'iris', 'fade'): soma(FX, SFX('sopro' if a['tin'] != 'chicote' else 'vupt'), a['t0'] - (.35 if a['tin'] != 'chicote' else .18), .2)
st = lambda i: EV[i]['start'] if i < len(EV) else TL['total']
for a, b, n, g in [(0, 6, 'drama', .8), (6, 9, 'triste', .9), (9, 11, 'triste', .75), (11, 18, 'misterio', .9), (18, 21, 'descoberta', .7), (21, 27, 'festa', .75), (27, 30, 'misterio', .8), (30, 33, 'noticia', .8), (33, 38, 'saudade', .9), (39, 44, 'comedia', .8), (44, 52, 'frio', .85), (52, 56, 'festa', .75), (56, 61, 'vilao', .9), (61, 63, 'comedia', .8), (63, 68, 'frio', .85), (68, 71, 'comedia', .8), (71, 72, 'noticia', .75), (72, 75, 'festa', .75), (75, 76, 'tenso', 1), (79, 83, 'tenso', 1.1), (83, 84, 'vilao', .9)]:
    soma(MUS, tema(n, st(b) - st(a) - .1), st(a), g * .5)
# vento e zumbido por lugar (planos.json guarda so tempos; usa os eventos)
t = np.arange(N) / SR; vz = filt(R.standard_normal(N), 180, 750) * (.6 + .4 * np.sin(2 * np.pi * .13 * t) * np.sin(2 * np.pi * .047 * t + 1)); ab = filt(R.standard_normal(N), 900, 1500) * np.clip(np.sin(2 * np.pi * .09 * t), 0, 1) * .5
g = np.zeros(N); hum = np.zeros(N)
for a, b, v in [(0, 9, .5), (9, 21, .13), (44, 52, .24), (63, 68, .3), (75, 76, .55), (76, 83, .1), (83, 84, .5)]: g[int(st(a) * SR):int(st(b) * SR)] = v
for a, b in [(21, 30), (38, 44), (52, 63), (68, 75), (76, 83)]: hum[int(st(a) * SR):int(st(b) * SR)] = 1
k = np.hanning(SR // 2); k /= k.sum(); g = fftconvolve(g, k, 'same'); hum = fftconvolve(hum, k, 'same'); w = (vz + ab) * g * .75; AMB[0] += w; AMB[1] += np.roll(w, 900); AMB += (np.sin(2 * np.pi * 60 * t) + .4 * np.sin(2 * np.pi * 120 * t)) * hum * .006
# musica abaixa quando alguem fala
env = np.abs(VOZ[0]); q = 480; e2 = env[:N // q * q].reshape(-1, q).max(1); on = (e2 > .02).astype(float); on = np.convolve(on, np.ones(35), 'same').clip(0, 1); on = np.convolve(on, np.hanning(41) / np.hanning(41).sum(), 'same'); du = 1 - .66 * np.interp(np.arange(N), np.arange(len(on)) * q, on)
rv = np.vstack([fftconvolve(MUS[c], ir(1.1, 5))[:N] for c in (0, 1)]); mix = VOZ * 1.0 + (MUS + rv * .35) * du * .72 + FX * (.45 + .55 * du) + AMB * (.5 + .5 * du)
mix[:, -int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR)); mix = mix[:, :int(TL['total'] * SR)]; pk = np.abs(mix).max(); mix = np.tanh(mix * 1.1)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=9', '-ar', str(SR), f'{ROOT}/audio/mix.wav'], input=mix.T.astype(np.float32).tobytes(), check=True)
db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); print('ok', mix.shape[1] / SR, 'pico', round(pk, 2), 'voz', db(VOZ), 'mus', db(MUS * du * .72), 'fx', db(FX), 'amb', db(AMB))
