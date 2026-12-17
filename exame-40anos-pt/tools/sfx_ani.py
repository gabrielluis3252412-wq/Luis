# Efeitos e temas novos de "A Revolta dos Animais" (tudo sintetizado, sem bancos de som).
# Bichos: barrito do elefante, rugido da onca, sibilo da cobra, asas e grasnado do papagaio, pisada do elefante.
# Cena: fogo da raiva, slurp, mastigar racao, multidao (vivas e panico), grito de guerra, vassourada, rebobinar (fita),
#       parada de fita, brilho magico, assobio do Seu Ze, ronco do gato.
# Temas: epico (abertura e batalha: metais, tambores, cordas em Re menor), marcha (o prefeito e as regras novas).
from functools import lru_cache
from sfx import *

def fx_env(n, a=.01, r=.1):
    t = np.arange(n) / SR; L = n / SR; return np.minimum(1, t / a) * np.clip((L - t) / r, 0, 1)

# ---------------- bichos ----------------
def barrito(d=1.6, p=1.0):   # elefante: trombeta nasal que sobe, segura tremendo e cai
    n = int(d * SR); t = np.arange(n) / SR; u = t / d
    f = p * (330 + 260 * np.minimum(1, u / .18) - 120 * np.maximum(0, u - .75) / .25) * (1 + .03 * np.sin(2 * np.pi * 7.5 * t))
    x = osc(f, d, 'saw') * .7 + osc(f * 2.01, d, 'saw') * .35 + osc(f * 3, d, 'sq') * .12
    x = x * (1 + .35 * np.sin(2 * np.pi * 38 * t))   # aspereza
    x = filt(x, lo=380, hi=3600, order=3) + filt(noise(n), lo=1500, hi=5000) * .18
    e = np.minimum(1, t / .06) * np.clip((d - t) / .25, 0, 1) * (.75 + .25 * np.minimum(1, u / .2))
    return norm(reverb(x * e, 1.0, .22), .85)
def rugido(d=1.5, p=1.0):   # onca: rosnado grave com ruido, cresce e solta
    n = int(d * SR); t = np.arange(n) / SR; u = t / d
    f = p * (95 + 60 * np.sin(np.pi * np.minimum(1, u * 1.3)))
    x = osc(f, d, 'saw') * (.55 + .45 * np.sin(2 * np.pi * 27 * t)) + filt(noise(n), lo=150, hi=2200) * .9
    x = filt(x, lo=70, hi=2400) * (np.minimum(1, t / .12) * np.clip((d - t) / .5, 0, 1)) ** 1.2
    return norm(reverb(x, .9, .22), .9)
def sibilo(d=.8):   # cobra: chiado agudo
    n = int(d * SR); t = np.arange(n) / SR
    x = filt(noise(n), lo=3500, hi=10000, order=3) * np.minimum(1, t / .08) * np.clip((d - t) / .25, 0, 1) * (.8 + .2 * np.sin(2 * np.pi * 11 * t))
    return norm(x, .5)
def asas(d=.8, rate=9.0):   # batidas de asa
    n = int(d * SR); x = np.zeros(n); k = max(1, int(d * rate))
    for i in range(k):
        L = int(.07 * SR); s = filt(noise(L), lo=200, hi=1800) * bell(L) ** 2; j = int(i / rate * SR); x[j:j + L] += s[:n - j]
    return norm(x * fx_env(n, .02, .1), .55)
def grasnado(p=1.0):   # papagaio: grito curto e rasgado
    d = .32; n = int(d * SR); t = np.arange(n) / SR
    f = p * (1100 + 500 * np.sin(np.pi * t / d)); x = osc(f + 300 * osc(f * .5, d), d, 'saw')
    x = filt(x, lo=800, hi=5000) * bell(n) ** .7; return norm(x, .6)
def pisada(g=1.0):   # pe de elefante no chao
    d = .5; n = int(d * SR); t = np.arange(n) / SR
    return norm(osc(45 + 30 * np.exp(-t * 15), d) * np.exp(-t * 9) + filt(noise(n), hi=300) * np.exp(-t * 18) * .7, .9 * g)
def ronco(d=2.0):   # gato roncando baixinho (zzz)
    n = int(d * SR); t = np.arange(n) / SR; e = np.clip(np.sin(2 * np.pi * t / d), 0, 1) ** 1.5
    return norm(filt(noise(n), lo=120, hi=700) * (.6 + .4 * np.sin(2 * np.pi * 24 * t)) * e, .4)

# ---------------- cena ----------------
def fogo(d=2.0, k=1.0):   # fogo: ronco grave + estalos
    n = int(d * SR); t = np.arange(n) / SR
    x = filt(noise(n), lo=60, hi=700) * (.7 + .3 * np.sin(2 * np.pi * 1.7 * t)) * .8
    for i in range(int(d * 14 * k)):
        L = int(.012 * SR); j = int(rng.uniform(0, max(1, n - L))); x[j:j + L] += filt(noise(L), lo=1500) * dec(L, 8) * rng.uniform(.4, 1.2)
    return norm(x * fx_env(n, .2, .4), .7)
def fogo_sobe():   # o fogo explode (FUUUSH)
    d = 1.6; n = int(d * SR); t = np.arange(n) / SR
    x = filt(noise(n), lo=100, hi=1200) * np.exp(-t * 1.4) * np.minimum(1, t / .05) + whoosh(d, up=True) * .5
    return norm(mx(x, fogo(d, 2) * .6), .9)
def slurp():   # chupando a racao
    d = .55; n = int(d * SR); t = np.arange(n) / SR
    f = 500 + 1400 * (t / d) ** 1.5; x = filt(noise(n), lo=300, hi=3000) * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(f) / SR / 4))
    x = filt(x * bell(n), lo=400, hi=2600); return norm(mx(x, np.pad(gulp(), (int(.3 * SR), 0)) * .7), .6)
def mastiga(k=4, gap=.22):   # croc croc (racao)
    out = np.zeros(int((k * gap + .3) * SR))
    for i in range(k):
        L = int(.06 * SR); s = filt(noise(L), lo=1200, hi=6000) * dec(L, 10); j = int((i * gap + rng.uniform(-.02, .02)) * SR); out[max(0, j):max(0, j) + L] += s
    return norm(out, .5)
def multidao(d, k=10, hi=1.0):   # muita gente falando ao mesmo tempo (base para vivas e panico)
    n = int(d * SR); x = np.zeros(n)
    for i in range(k):
        e = np.repeat(rng.random(int(d * 6) + 2) > .4, SR // 6)[:n].astype(float); e = np.convolve(e, np.ones(1500) / 1500, 'same')
        lo = rng.uniform(260, 520) * hi; x += filt(noise(n), lo=lo, hi=lo * rng.uniform(3, 4.5), order=3) * e
    return (x / k).astype(np.float32)
def grito(d=.7, p=1.0):   # um grito sem palavras (vogal 'aaa' com vibrato)
    n = int(d * SR); t = np.arange(n) / SR; f = p * rng.uniform(380, 620) * (1 + .05 * np.sin(2 * np.pi * 6 * t)) * (1 + .15 * np.sin(np.pi * t / d))
    x = osc(f, d, 'saw'); x = filt(x, lo=600, hi=1300, order=2) + filt(x, lo=2200, hi=3200, order=2) * .4
    return x * bell(n) ** .5
def vivas(d, k=1.0):   # a multidao comemorando: falatorio alto + 'eee!' + palmas
    n = int(d * SR); x = multidao(d, 12, 1.3).astype(float) * 2.2
    for i in range(int(d * 4 * k)):
        L = rng.uniform(.4, .9); j = rng.uniform(0, max(.1, d - L)); add(x, j, grito(L, rng.uniform(1.1, 1.6)), .25)
    for i in range(int(d * 22 * k)):
        L = int(.03 * SR); j = int(rng.uniform(0, max(1, n - L))); x[j:j + L] += filt(noise(L), lo=800, hi=5000) * dec(L, 9) * .35
    return norm(x * fx_env(n, .3, .6), .7)
def panico(d, k=1.0):   # a cidade em panico: falatorio + gritos
    n = int(d * SR); x = multidao(d, 12, 1.2).astype(float) * 2.0
    for i in range(int(d * 2.5 * k)):
        L = rng.uniform(.5, 1.0); j = rng.uniform(0, max(.1, d - L)); add(x, j, grito(L, rng.uniform(1.3, 2.0)), .35)
    return norm(x * fx_env(n, .2, .5), .7)
def guerra(d=1.4):   # grito de guerra dos moradores (UAAAH!)
    n = int(d * SR); x = np.zeros(n)
    for i in range(9): add(x, rng.uniform(0, .15), grito(d - .2, rng.uniform(.7, 1.1)), .3)
    return norm(mx(x, multidao(d, 8).astype(float)) * fx_env(n, .1, .4), .8)
def vassourada():   # pancada de vassoura (palha)
    d = .25; n = int(d * SR); return norm(filt(noise(n), lo=600, hi=6000) * dec(n, 14) + osc(140, d) * dec(n, 25) * .5, .7)
def rebobina(x, rate=4.0):   # fita voltando: o trecho de tras para a frente, acelerado e chiando
    y = x[::-1]; idx = np.arange(0, len(y) - 1, rate); y = np.interp(idx, np.arange(len(y)), y)
    t = np.arange(len(y)) / SR; y = filt(y, lo=500, hi=6000) * (1 + .2 * np.sin(2 * np.pi * 5 * t))
    return y + filt(noise(len(y)), lo=2000, hi=9000) * .04
def fita_para(x, d=.7):   # parada de fita: a velocidade cai ate zero
    n = int(d * SR); r = np.linspace(1, 0, n) ** 1.3; pos = np.cumsum(r); pos = pos[pos < len(x) - 1]
    return np.interp(pos, np.arange(len(x)), x) * np.linspace(1, .3, len(pos))
def brilho(g=1.0):   # brilho magico (ideia, chave, coracoes): arpejo de sininhos subindo
    out = np.zeros(int(1.4 * SR))
    for i, m in enumerate((84, 88, 91, 96, 100)): add(out, i * .06, mbox(m, .9), .5)
    return norm(reverb(out, 1.2, .3), .6 * g)
def assobio(d=1.6):   # o Seu Ze assobiando no banheiro (melodia curta)
    out = np.zeros(int((d + .3) * SR)); t = 0
    for m, du in ((79, .25), (76, .25), (79, .25), (84, .5), (83, .25), (81, .25)):
        if t > d: break
        L = int(du * SR); tt = np.arange(L) / SR; f = hz(m) * (1 + .01 * np.sin(2 * np.pi * 5 * tt))
        s = (osc(f, du) + filt(noise(L), lo=hz(m) * .8, hi=hz(m) * 1.3) * .3) * np.minimum(1, tt / .02) * np.clip((du - tt) / .04, 0, 1); add(out, t, s, .5); t += du
    return out

# ---------------- temas ----------------
def epico(buf, t0, t1, g=1.0, bpm=118, calmo=False):   # confronto epico: ostinato de cordas, tambores, metais (Re menor)
    b = 60 / bpm; t = t0; k = 0
    PR = [(38, [62, 65, 69]), (34, [58, 62, 65]), (36, [60, 64, 67]), (33, [57, 61, 64])]   # Dm Bb C A
    MEL = [(74, 1.5), (72, .5), (69, 1), (65, 1), (67, 1.5), (69, .5), (70, 1), (69, 1)]
    while t < t1 - .05:
        bar = (k // 8) % 4; root, ch = PR[bar]; beat = k % 8; ramp = min(1, (t - t0) / 3 + .35)
        add(buf, t, mx(pluck(ch[(k % 3)] - 12, .2) * .8, bassn(root, b * .4) * .6), .3 * g * ramp)   # ostinato
        if not calmo:
            if beat in (0, 3, 6): add(buf, t, timp(root - 12 + 12 * (root < 36), 1.0), .45 * g * ramp)
            if beat in (2, 6): add(buf, t, kick(), .35 * g * ramp)
            if beat == 7: add(buf, t, snap(), .3 * g)
        if beat == 0:
            L = min(b * 4, t1 - t) + .2
            add(buf, t, sum(trem(m, L) for m in ch) / 3, .2 * g * ramp)
            if k % 16 == 0 and not calmo: add(buf, t, cymbal(2.0), .5 * g)
        t += b / 2; k += 1
    t = t0 + b * 4
    while t < t1 - .4:   # metais na melodia (entram depois de um compasso)
        for m, du in MEL:
            if t >= t1 - .4: break
            L = min(du * b, t1 - t) * .95; add(buf, t, brass(m - 12, L) + brass(m, L) * .6, .17 * g * (.6 if calmo else 1)); t += du * b
def marcha(buf, t0, t1, g=1.0, bpm=108):   # anuncio oficial: marcha de metais em Si bemol (o prefeito, as regras novas)
    b = 60 / bpm; t = t0; k = 0
    PR = [(46, [58, 62, 65]), (41, [57, 60, 65]), (43, [58, 62, 67]), (41, [57, 60, 63])]
    MEL = [(70, .5), (74, .5), (77, 1), (77, .5), (75, .5), (74, 1), (72, .5), (74, .5), (75, 1), (72, 1), (70, 2)]
    while t < t1 - .05:
        root, ch = PR[(k // 4) % 4]
        add(buf, t, bassn(root, b * .6), .45 * g)
        if k % 2 == 1: add(buf, t, sum(brass(m, b * .45) for m in ch) / 3, .14 * g)
        add(buf, t, snap(), (.25 if k % 2 else .12) * g); add(buf, t + b / 2, snap(), .1 * g)
        if k % 4 == 0: add(buf, t, timp(root - 12 + 12 * (root < 43)), .3 * g)
        t += b; k += 1
    t = t0 + b * 2
    while t < t1 - .3:
        for m, du in MEL:
            if t >= t1 - .3: break
            add(buf, t, brass(m, min(du * b, t1 - t) * .9), .15 * g); t += du * b
