# Instrumentos e efeitos do sertao para "365 Dias Sem Chuva" (tudo sintetizado, sem bancos de som).
# Instrumentos: sanfona, zabumba (macete e bacalhau), triangulo, viola, pifano.
# Temas: baiao (comedia do Seu Ze), xote (rotina, esperanca), sertao (saudade, tristeza; maior ou menor),
#        tensao_seca (drama), noite (Dia 364), tema (titulo e final), forro (a chuva).
# Efeitos: cigarra, chuva, trovao longo, pingos no chao seco, agua no copo, balde no fundo do poco, xicara,
#          murmurio da fila, ventilador quebrado, TV, sintonia de radio, caneta na folhinha, passos na terra,
#          chiado da agua no chao quente, picareta no chao duro, rodas da carroca.
from functools import lru_cache
from sfx import *

# ---------------- instrumentos ----------------
@lru_cache(maxsize=4096)
def sanfona(m, d, g=1.0, trem=5.5):   # acordeao: duas palhetas (uma desafinada de leve) + fole (tremolo suave)
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m)
    x = osc(f, d, 'saw') * .55 + osc(f * 1.0035, d, 'sq') * .22 + osc(f * 2.001, d, 'saw') * .14
    x = filt(x, lo=170, hi=2400)
    e = np.minimum(1, t / .03) * np.clip((d - t) / .06, 0, 1) * (1 + .07 * np.sin(2 * np.pi * trem * t))
    return (x * e * .5 * g).astype(np.float32)
def sanfona_ac(ch, d, g=1.0): return sum(sanfona(m, round(d, 3)) for m in ch) / len(ch) * g
@lru_cache(maxsize=16)
def zabumba(aberto=True, v=0):   # macete no couro de cima: grave que cai de afinacao
    d = .5; t = T(d); n = len(t); r = np.random.default_rng(31 + v)
    x = osc(58 + 42 * np.exp(-t * 28), d) * np.exp(-t * (6.5 if aberto else 16)) + filt(r.standard_normal(n), hi=900) * dec(n, 40) * .25
    return x.astype(np.float32)
@lru_cache(maxsize=16)
def bacalhau(v=0):   # vareta no couro de baixo: estalo seco
    d = .08; n = int(d * SR); r = np.random.default_rng(41 + v); return (filt(r.standard_normal(n), lo=1200, hi=6000) * dec(n, 45) * .55).astype(np.float32)
@lru_cache(maxsize=8)
def triangulo(aberto=True):
    d = .55 if aberto else .08; t = T(d)
    x = sum(osc(f, d) * a for f, a in ((3400, 1), (5150, .7), (7300, .45), (9100, .3)))
    return (x * np.exp(-t * (5 if aberto else 50)) * np.minimum(1, t / .001) * .16).astype(np.float32)
@lru_cache(maxsize=512)
def viola(m, d=1.3):   # viola de dez cordas: harmonicos que morrem rapido + a corda dobrada uma oitava acima
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m)
    x = sum(np.sin(2 * np.pi * f * k * (1 + .0007 * k) * t) * np.exp(-t * (2.0 + 1.2 * k)) / k ** .9 for k in range(1, 8))
    x = x + .45 * sum(np.sin(2 * np.pi * f * 2.003 * k * t) * np.exp(-t * (3 + 1.5 * k)) / k for k in range(1, 5))
    return (x * np.minimum(1, t / .002) * .3).astype(np.float32)
@lru_cache(maxsize=512)
def pifano(m, d, vib=1.0):   # pife de taboca: quase seno, sopro e vibrato que entra devagar
    n = int(d * SR); t = np.arange(n) / SR
    f = hz(m) * (1 + .007 * vib * np.sin(2 * np.pi * 5.3 * t) * np.minimum(1, t / .35))
    x = osc(f, d) + .2 * osc(f * 2, d) + .06 * osc(f * 3, d) + filt(noise(n), lo=1800, hi=6500) * .035
    return (x * np.minimum(1, t / .06) * np.clip((d - t) / .1, 0, 1) * .33).astype(np.float32)

# ---------------- temas ----------------
G_MIX = [(43, [55, 59, 62]), (43, [55, 59, 62]), (41, [53, 57, 60]), (43, [55, 59, 62])]   # Sol mixolidio: G G F G
MEL_B = [74, None, 74, 72, 71, None, 72, 74, 77, 76, 74, None, 72, None, 71, None,
         71, 72, 74, None, 76, 74, 72, 71, 69, None, 71, None, 67, None, None, None]
def baiao(buf, t0, t1, g=1.0, bpm=118, festa=False):   # comedia: zabumba (1 e o "a" do 1), triangulo, sanfona no contratempo
    s = 60 / bpm / 4; t = t0; k = 0; g *= .5   # o baiao e cheio: metade do ganho para ficar no nivel dos outros temas
    while t < t1 - .05:
        pos = k % 8; bar = (k // 8) % 4; root, ch = G_MIX[bar]
        if pos in (0, 3): add(buf, t, zabumba(True, k % 3), (.62 if pos == 0 else .45) * g); add(buf, t, bassn(root + (0 if pos == 0 else 7), s * 2.5), .35 * g)
        if pos in (4, 6): add(buf, t, bacalhau(k % 3), (.45 if pos == 4 else .3) * g)
        add(buf, t, triangulo(pos % 4 == 2), (.5 if pos % 4 == 2 else .28) * g)
        if pos in (2, 6): add(buf, t, sanfona_ac(tuple(ch), s * 1.7), .3 * g)
        if (k // 64) % 2 == 0 and k % 2 == 0:
            m = MEL_B[(k // 2) % 32]
            if m: add(buf, t, sanfona(m, round(s * 2 * 1.8, 3)), .42 * g)
        if festa and pos == 0 and bar == 0: add(buf, t, cymbal(1.2), .25 * g)
        if festa and pos in (0, 4): add(buf, t, kick(), .25 * g)
        t += s; k += 1
D_XOTE = [(50, [62, 66, 69]), (55, [59, 62, 67]), (57, [61, 64, 69]), (50, [62, 66, 69])]   # Re maior: D G A D
MEL_X = [66, None, 69, 71, 74, None, 73, 71, 69, None, 66, None, 64, None, None, None,
         66, None, 69, 71, 74, None, 76, 78, 76, None, 74, None, 74, None, None, None]
def xote(buf, t0, t1, g=1.0, bpm=86, mel=True):   # rotina e esperanca: xote manso, sanfona ligada
    s = 60 / bpm / 2; t = t0; k = 0
    while t < t1 - .05:
        pos = k % 8; bar = (k // 8) % 4; root, ch = D_XOTE[bar]
        if pos in (0, 3, 4): add(buf, t, zabumba(True, k % 3), (.45 if pos == 0 else .28) * g)
        if pos in (2, 6): add(buf, t, bacalhau(k % 3), .25 * g)
        if pos % 2 == 1: add(buf, t, triangulo(False), .3 * g)
        if pos == 0: add(buf, t, bassn(root, s * 3), .32 * g); add(buf, t, sanfona_ac(tuple(ch), min(s * 7.6, t1 - t + .3)), .22 * g)
        if pos == 4: add(buf, t, bassn(root + 7, s * 3), .25 * g)
        if mel and (k // 32) % 2 == 0:
            m = MEL_X[k % 32]
            if m: add(buf, t, sanfona(m + 12, round(s * 1.9, 3)), .36 * g)
        t += s; k += 1
A_MEN = [(45, [57, 60, 64]), (43, [55, 59, 62]), (41, [53, 57, 60]), (40, [52, 56, 59])]   # La menor: Am G F E
D_MAI = [(50, [62, 66, 69]), (55, [59, 62, 67]), (57, [61, 64, 69]), (50, [62, 66, 69])]
MEL_SM = [76, None, 74, 72, 74, None, None, None, 72, 71, 69, None, 68, None, None, None]
MEL_SA = [78, None, 76, 74, 76, None, None, None, 74, 73, 71, None, 69, None, None, None]
def sertao(buf, t0, t1, g=1.0, bpm=60, maior=False, lead=True):   # saudade: viola dedilhada, cordas graves e o pife
    b = 60 / bpm; s = b / 2; t = t0; k = 0; PR = D_MAI if maior else A_MEN; MEL = MEL_SA if maior else MEL_SM
    while t < t1 - .1:
        bar = (k // 8) % 4; root, ch = PR[bar]
        if k % 8 == 0: L = min(b * 4, t1 - t) + .4; add(buf, t, strings(root, L) * .6 + strings(root + 12, L) * .4, .16 * g)
        arp = [root, ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[0]]
        add(buf, t, viola(arp[k % 8], 1.3), .3 * g)
        if lead and (k // 16) % 2 == 1:
            m = MEL[k % 16]
            if m: add(buf, t, pifano(m, round(min(s * 3.5, 2.2), 3)), .3 * g)
        t += s; k += 1
def noite(buf, t0, t1, g=1.0): sertao(buf, t0, t1, g, bpm=52, maior=True, lead=True)
def tensao_seca(buf, t0, t1, g=1.0, bpm=64):   # drama: drone grave, zabumba como coracao, viola solta de vez em quando
    b = 60 / bpm; t = t0; k = 0
    while t < t1 - .1:
        if k % 8 == 0: L = min(b * 8, t1 - t) + .6; add(buf, t, strings(33, L) * .7 + strings(40, L) * .5 + strings(45, L) * .3, .22 * g)
        if k % 2 == 0: add(buf, t, zabumba(False, k % 3), .32 * g); add(buf, t + b * .33, zabumba(False, (k + 1) % 3), .2 * g)
        if k % 8 == 5: add(buf, t, viola([64, 65, 63, 64][(k // 8) % 4], 2.0), .2 * g)
        t += b; k += 1
def forro(buf, t0, t1, g=1.0): baiao(buf, t0, t1, g, bpm=140, festa=True)
MEL_T = [69, None, 74, None, 73, 71, 69, None, 66, None, None, None, 69, None, 71, None,
         74, None, 78, None, 76, 74, 73, None, 74, None, None, None, None, None, None, None]
def tema(buf, t0, t1, g=1.0, bpm=70):   # tema do episodio (titulo e final): cordas, viola e a sanfona cantando
    b = 60 / bpm; s = b / 2; t = t0; k = 0
    while t < t1 - .1:
        bar = (k // 8) % 4; root, ch = D_MAI[bar]
        if k % 8 == 0: L = min(b * 4, t1 - t) + .5; add(buf, t, strings(root, L) * .5 + sum(strings(m, L) for m in ch) / 3, .2 * g)
        add(buf, t, viola([root + 12, ch[0], ch[1], ch[2]][k % 4], 1.4), .22 * g)
        m = MEL_T[k % 32]
        if m: add(buf, t, sanfona(m, round(s * 2.6, 3)), .38 * g)
        t += s; k += 1

# ---------------- efeitos ----------------
def cigarra(d, ph=0.0):   # cigarras no calor: zumbido agudo pulsando, que cresce e some em ciclos
    n = int(d * SR); t = T(d)
    x = filt(noise(n), lo=3900, hi=6400, order=3) * (.55 + .45 * np.sin(2 * np.pi * 186 * t))
    sw = .25 + .75 * np.clip(np.sin(2 * np.pi * t / 9.0 + ph), 0, 1) ** .8
    return (x * sw * .07).astype(np.float32)
def chuva(d, seed=0):   # chuva: chiado, tamborilar de gotas e um grave de fundo (intensidade 1; o volume vem de fora)
    n = int(d * SR); r = np.random.default_rng(77 + seed)
    imp = (r.random(n) < 1400 / SR) * r.uniform(.2, 1, n)
    x = filt(r.standard_normal(n), lo=1600, hi=9000) * .09 + filt(imp, lo=700, hi=5200) * .9 + filt(r.standard_normal(n), lo=60, hi=420) * .05
    return x.astype(np.float32)
def trovao(d=5.0, seed=0):   # trovao: estalo e o ronco rolando
    n = int(d * SR); t = T(d); r = np.random.default_rng(5 + seed)
    x = filt(r.standard_normal(n), hi=170) * np.exp(-t * .8) * (1 + .6 * np.sin(2 * np.pi * .8 * t + 1)) * 1.3
    x += filt(r.standard_normal(n), lo=60, hi=520) * np.exp(-t * 1.3) * .55 + filt(r.standard_normal(n), lo=900, hi=5000) * np.exp(-t * 13) * .5
    return norm(x * np.minimum(1, t / .02), .95)
def pingo_seco(v=0):   # gotao batendo na terra seca: "tup" grave + poeirinha
    d = .25; t = T(d); n = len(t); r = np.random.default_rng(90 + v)
    return (osc(170 + 30 * v % 60, d) * np.exp(-t * 38) * .8 + filt(r.standard_normal(n), lo=1500, hi=7000) * dec(n, 35) * .35).astype(np.float32)
def agua(d=1.4):   # agua caindo no copo / balde: ruido com ressonancia que sobe (enchendo) e borbulhas
    n = int(d * SR); t = T(d); x = filt(noise(n), lo=400, hi=2600) * (.6 + .4 * np.sin(2 * np.pi * 11 * t))
    x += osc(500 + 500 * t / d, d) * (.5 + .5 * np.sin(2 * np.pi * 23 * t)) * .15
    return norm(x * bell(n) ** .3, .5)
def splash_poco():   # o balde batendo na agua la no fundo do poco: respingo e eco longo
    d = .5; n = int(d * SR); x = filt(noise(n), lo=250, hi=3500) * dec(n, 9) + osc(140, d) * dec(n, 20) * .5
    return norm(reverb(x, 2.2, .6, 2500), .6)
def xicara():   # xicara / caneca na mesa
    d = .5; t = T(d); return norm(sum(osc(f, d) * a * np.exp(-t * k) for f, a, k in ((2650, 1, 14), (4120, .6, 20), (5890, .35, 28))) + osc(220, d) * np.exp(-t * 40) * .6, .5)
def murmurio(d, k=6):   # a fila conversando: vozes sem palavras (ruido com formantes e silabas)
    n = int(d * SR); x = np.zeros(n)
    for i in range(k):
        e = np.repeat(rng.random(int(d * 5) + 2) > .45, SR // 5)[:n].astype(float); e = np.convolve(e, np.ones(2000) / 2000, 'same')
        lo = rng.uniform(250, 500); x += filt(noise(n), lo=lo, hi=lo * rng.uniform(3, 5), order=3) * e
    return (x / k * .3).astype(np.float32)
def ventilador(d):   # ventilador velho: zumbido do motor, pas cortando o ar e o chacoalho
    n = int(d * SR); t = T(d)
    x = osc(100, d) * .12 + osc(200, d) * .05 + filt(noise(n), lo=200, hi=1500) * (.7 + .3 * np.sin(2 * np.pi * 17 * t)) * .25
    rat = (np.sin(2 * np.pi * 17 * t) > .93) * filt(noise(n), lo=1500, hi=5000) * .5
    return (x + rat).astype(np.float32) * .6
def tv_liga(): d = .6; t = T(d); n = len(t); return norm(filt(noise(n), lo=1000) * dec(n, 60) * .7 + osc(15700, d) * np.exp(-t * 3) * .05 + osc(60, d) * dec(n, 4) * .2, .5)
def radio_sintonia(d=1.2):   # girando o dial: chiado com assobio que desce
    t = T(d); return norm(static(d, 1.0)[:len(t)] * .7 + osc(1800 * np.exp(-t * 2.2) + 300, d) * .12 * bell(len(t)), .5)
def caneta(d=.42):   # caneta hidrocor riscando o circulo na folhinha
    n = int(d * SR); t = T(d); return (filt(noise(n), lo=2200, hi=7500) * (.55 + .45 * np.sin(2 * np.pi * 26 * t)) * bell(n) * .35).astype(np.float32)
def passos_terra(k=6, gap=.5, p=1.0):   # passos na terra seca (areia e pedrinhas)
    st = []
    for i in range(k):
        d = .2; n = int(d * SR); t = T(d); s = filt(noise(n), lo=300, hi=3200) * dec(n, 22) * .45 + osc(85 * p, d) * np.exp(-t * 35) * .4
        st.append((i * gap * (1 + rng.uniform(-.06, .06)), s * rng.uniform(.7, 1)))
    out = np.zeros(int((k * gap + .3) * SR))
    for t0, s in st: i = int(t0 * SR); out[i:i + len(s)] += s
    return out.astype(np.float32)
def chiado_quente(d=1.0):   # agua chiando no chao quente (FSSSS!)
    n = int(d * SR); t = T(d); x = filt(noise(n), lo=3000, hi=9500) * np.exp(-t * 2.2) * (1 + .5 * (rng.random(n) > .985))
    return norm(x * np.minimum(1, t / .02), .5)
def picareta():   # a ponta da picareta no chao duro: "toc" seco com terra estalando
    d = .35; n = int(d * SR); t = T(d); return norm(osc(240, d) * np.exp(-t * 45) + filt(noise(n), lo=1200, hi=6000) * dec(n, 30) * .6 + osc(1400, d) * np.exp(-t * 60) * .3, .7)
def rodas(d=2.0):   # rodas de madeira da carroca: rangido ciclico e pedrinhas
    n = int(d * SR); t = T(d); w = np.clip(np.sin(2 * np.pi * .9 * t), 0, 1) ** 3
    x = osc(360 + 60 * np.sin(2 * np.pi * .9 * t), d, 'saw') * w * .12 + filt(noise(n), lo=500, hi=3000) * .06 * (rng.random(n) > .7)
    return filt(x, lo=150, hi=3500).astype(np.float32)
def galo():   # galo cantando longe (manha)
    d = 1.5; t = T(d); f = np.interp(t, [0, .15, .35, .9, 1.5], [520, 760, 700, 820, 500])
    return norm(filt(osc(f, d, 'saw') + .5 * osc(f * 1.5, d, 'saw'), lo=500, hi=2600) * np.interp(t, [0, .05, .3, .35, 1.2, 1.5], [0, 1, .8, 1, .7, 0]), .25)
def passarinhos(d):   # depois da chuva: passarinhos cantando (mais que os do supermercado)
    n = int(d * SR); x = np.zeros(n)
    for i in range(int(d / .55)):
        tt = rng.uniform(0, max(.1, d - .5)); L = int(rng.uniform(.08, .2) * SR); t = np.arange(L) / SR; f0 = rng.uniform(2600, 4200)
        s = np.sin(2 * np.pi * np.cumsum(f0 + 800 * np.sin(2 * np.pi * rng.uniform(14, 26) * t)) / SR) * bell(L) * .05
        for r_ in range(rng.integers(1, 4)):
            j = int((tt + r_ * .13) * SR)
            if j + L < n: x[j:j + L] += s
    return x.astype(np.float32)
