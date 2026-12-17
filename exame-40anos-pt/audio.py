# Som de "40 Anos e uma Missao Impossivel: Sobreviva ao Exame!": voz (com as pausas), trilha sintetizada (comedia na
# festa, suspense no medico, perseguicao nas fugas, fanfarra na surpresa, heroica na coragem), efeitos da acao (telefone,
# freada, melancias, bicicleta, caminhao, confete, carrinho, piscina, onibus, a porta tremendo) e ambiente por cenario.
# Uso: /opt/zv/bin/python audio.py [inicio fim]   (tempo do episodio, em s; sem argumentos = episodio inteiro)
#      -> audio/mix_final.wav (ou audio/mix_trecho.wav com intervalo). O volume final (-14 LUFS) e feito no ffmpeg.
#      STEMS=1 grava tambem as partes separadas (audio/stem_*.wav), usadas pelo Short.
# As onomatopeias, os baloes e os cortes (com o cenario) vem de audio/eventos.json (node tools/eventos.js). Refaca o
# eventos.json sempre que mudar os planos. Os instantes da acao seguem as mesmas palavras que os planos usam (wtt).
import json, sys, os, re, numpy as np, soundfile as sf
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, 'tools')
from sfx import *
from sfx_ne import murmurio, caneta, tv_liga, passos_terra, rodas
from sfx_ani import *
D = open('engine/data.js').read()
J = lambda k: json.loads(re.search(r'^const ' + k + r'=(.*);$', D, re.M).group(1))
GAPS, LINES, CAPW = J('GAPS'), J('LINES'), J('CAPW')
LT = lambda n: LINES[n][0]; LE = lambda n: LINES[n][1]
def tau(T, after=False): return T + sum(d for a, d, _ in GAPS if a < T or (after and a == T))   # tempo da voz -> episodio
GS, GD = {}, {}
off = 0
for a, d, g in GAPS: GS[g] = a + off; GD[g] = d; off += d   # mesma ordem do motor (main.js)
GE = {g: GS[g] + GD[g] for g in GS}
L0 = lambda n: tau(LT(n), True); L1 = lambda n: tau(LE(n))   # inicio e fim de cada fala no tempo do episodio
def nrm(s): return re.sub(r'[^a-z0-9]', '', s.lower().translate(str.maketrans('áàâãéêíóôõúç', 'aaaaeeiooouc')))
def wtt(w, near):   # instante (voz) da palavra mais perto de 'near' (o mesmo wtt do motor)
    c = [x for x in CAPW if nrm(x[0]) == nrm(w)]; return min(c, key=lambda x: abs(x[1] - near))[1] if c else near
Wt = lambda w, near: tau(wtt(w, near), True)   # palavra, no tempo do episodio
v, sr = sf.read('audio/narracao.wav', dtype='float32'); assert sr == SR
if v.ndim > 1: v = v.mean(1)
DUR = len(v) / SR + sum(d for a, d, _ in GAPS); N = int(DUR * SR) + SR
A0, A1 = (float(sys.argv[1]), float(sys.argv[2])) if len(sys.argv) > 2 else (0, DUR)
EV = json.load(open('audio/eventos.json')); TJ = json.load(open('audio/tempos.json')); TM = TJ['T']
Tt = lambda k, d=0: tau(TM[k] + d, True)   # constante de tempo das cenas (voz) -> episodio
R = np.random.default_rng(11)


# ================= voz: silencio nas pausas + tratamentos =================
voice = np.zeros(N, np.float32); pos = 0; last = 0
for a, d, g in sorted(GAPS, key=lambda x: x[0]):
    i0, i1 = int(last * SR), int(a * SR); sg = v[i0:i1]; voice[pos:pos + len(sg)] = sg; pos += i1 - i0 + int(d * SR); last = a
sg = v[int(last * SR):]; voice[pos:pos + len(sg)] = sg
def treat(n, fn, pre=.05, post=.6):
    a, b = int((L0(n) - pre) * SR), int((L1(n) + post) * SR); x = voice[a:b].astype(float); y = fn(x); voice[a:b] = y[:b - a]
def abafada(x):   # atras da porta fechada do consultorio: so os graves passam, um pouco de sala
    y = filt(x, lo=120, hi=950, order=3) * 1.6; return reverb(y, .45, .22, hi=1600)[:len(x)]
def fone(x):   # o medico do outro lado da linha (so na tela dividida): banda de telefone
    return filt(x, lo=380, hi=3200, order=3) * 1.25
def sala(x): return reverb(x, .5, .12, hi=4500)[:len(x)]   # a sala de espera: um pouco de eco
for n_ in (30, 31, 32): treat(n_, abafada)
treat(4, fone, post=.3)
for n_ in range(33, 41): treat(n_, sala, post=.3)
from scipy.signal import butter, sosfilt
voice = sosfilt(butter(2, 70, 'highpass', fs=SR, output='sos'), voice).astype(np.float32)
mus = np.zeros(N, np.float32); fx = np.zeros(N, np.float32); amb = np.zeros(N, np.float32)

# ================= trilha =================
def cue(fn, a, b, g=1.0, fi=.6, fo=1.2, **kw):
    if b <= a: return
    L = b - a + fo; buf = np.zeros(int((L + 3) * SR), np.float32); fn(buf, 0, L, g, **kw)
    n = len(buf); t = np.arange(n) / SR; e = np.minimum(1, t / max(fi, .01)) * np.clip((L - t) / fo, 0, 1)
    add(mus, a, buf * e)
def sting(t, s, g=1.0): add(mus, t, s, g)
def cut(t, k=.12, hold=1.5):   # a musica para de repente: corte seco com rampa curta
    i = int(t * SR); r = int(k * SR); mus[i:i + r] *= np.linspace(1, 0, r).astype(np.float32); mus[i + r:i + int(hold * SR)] = 0
def espera(buf, t0, t1, g=1.0, bpm=96):   # musiquinha de sala de espera (caixinha de musica + baixo), boba e calma
    b = 60 / bpm; prog = [(72, 76, 79), (69, 72, 76), (65, 69, 72), (67, 71, 74)]; i = 0; t = t0
    while t < t1:
        ch = prog[(i // 4) % 4]; m = ch[i % 3] + (12 if i % 8 == 7 else 0)
        add(buf, t, mbox(m, .9, .5 * g)); add(buf, t, bassn(ch[0] - 24, b * .9, .35 * g)) if i % 2 == 0 else None
        t += b; i += 1
T_TIT = GS['g_open'] + 3.95
PLANO = [
    # abertura: lampejos das fugas, depois a festa e o titulo
    (0, T_TIT - .05, chase, .7, dict(bpm=176)),
    (T_TIT + 1.6, L1(2) + .3, comedy, .6, dict(bpm=118)),
    # o telefone; o medico; a fuga pela janela
    (L0(3) + .3, L1(5) + .2, tension, .55, dict(bpm=96)),
    (L0(6) - .1, Wt('fugir', 28.25) - .3, comedy, .55, dict(bpm=132)),
    (Wt('fugir', 28.25) - .3, L1(7) + .3, chase, .7, dict(bpm=172)),
    # o carro preto do medico
    (Tt('T_CAR') + .4, L1(11) + .1, villain, .6, dict(bpm=96)),
    (L0(12) - .05, GE['g_feira'] + .3, chase, .8, dict(bpm=180)),
    # o caminhao
    (L0(16) - .1, Tt('T_IN') - .05, chase, .7, dict(bpm=180)),
    (L0(17) - .1, L1(17) + .5, triumph, .6, dict(bpm=120)),
    (L0(18) - .1, L0(19) - .1, tension, .6, {}),
    # SURPRESA! e o carrinho ladeira abaixo
    (L0(19) + .6, L1(20) + .3, comedy, .55, dict(bpm=126)),
    (L0(21) - .1, Tt('T_HIT') - .02, chase, .8, dict(bpm=188)),
    (Tt('T_WINB') + .6, L1(25) + .3, comedy, .5, dict(bpm=104)),
    (GS['g_clinica'], GE['g_clinica'] + .2, villain, .6, dict(bpm=100)),
    # o exame: coragem
    (L0(26) - .2, Tt('T_COR') - .3, tension, .45, dict(bpm=84)),
    (Tt('T_COR') - .1, L1(28) + .6, triumph, .7, dict(bpm=110)),
    # alguns instantes depois...
    (L0(29) - .2, GS['g_silencio'] + .3, espera, .7, {}),
    (L0(30) - .05, GE['g_pausa'] - 1.5, tension, .55, dict(bpm=112)),
    # o plot twist
    (L0(33) + .2, L1(37) + .2, comedy, .5, dict(bpm=100)),
    (GS['g_corre'] - .05, DUR - 5.2, chase, .8, dict(bpm=184)),
    (DUR - 5.4, DUR, triumph, .8, {}),
]
for a, b, fn, g, kw in PLANO: cue(fn, a, b, g, **kw)
for t_ in (L0(12), L0(30), L0(38), L0(40)): cut(t_ - .05, hold=.5)   # os gritos: a musica para seco
cut(Tt('T_IN') + .05, hold=1.0)                                       # BLAM: a porta do bau fecha no escuro
sting(T_TIT, mx(fanfare_hit(), pad(timp(38), int(1.2 * SR))), .55)   # o titulo
sting(Tt('T_TOCA'), stinger(), .3)                                   # o telefone toca
sting(L0(5) + .05, dundun(), .35)                                    # o Itham entende quem ligou
sting(Tt('T_CAR') + .25, dundun(), .4)                               # o carro do medico freia
sting(Wt('SURPRESAAAA!', 65.3) + .1, tada(), .55)                    # SURPRESA!
sting(Tt('T_HIT'), stinger(), .45)                                   # o carrinho bate na piscina
sting(L0(26) + .4, sadtromb(), .3)                                   # "finalmente foi convencido"
sting(Tt('T_COR') - .1, fanfare_hit(), .4)                           # coragem!
sting(GS['g_fecha'] + .97, dundun(), .4)                             # a porta fecha
sting(L0(30), stinger(), .5)                                         # MALDITOOOO!
sting(Wt('cambaleando', 124.11), sadtromb(), .35)
sting(Wt('40', 136.35) + .1, dundun(), .35)                          # "voce tambem tem 40 anos!"
sting(L0(38), stinger(), .4)                                         # O QUE?!
sting(L1(39) - .1, boing(), .35)                                     # "e ja marquei sua consulta!"
sting(Wt('SOBREVIVENDO', 144.5) - .35, mx(fanfare_hit(), tada() * .6), .5)   # a cartela da temporada 2

# ================= efeitos =================
def A_(t, s, g=1.0): add(fx, t, s, g)
def freio(d=1.1):   # pneus cantando (SKRRRR)
    t = T(d); n = len(t); f = 1900 + 500 * np.sin(2 * np.pi * 7 * t) * np.exp(-t * 2)
    x = osc(f, d, 'saw') * .25 + filt(noise(n), lo=1200, hi=6000) * .6
    return norm(filt(x, lo=900, hi=7000) * np.minimum(1, t / .03) * np.clip((d - t) / .35, 0, 1), .55)
def campainha():   # trim-trim da bicicleta
    return mx(clang(2650, .45) * .6, np.pad(clang(2650, .45) * .6, (int(.13 * SR), 0)))
def lingua(d=.6):   # lingua de sogra (a buzininha de festa que se desenrola)
    t = T(d); f = 520 + 240 * np.minimum(1, t / .15) + 12 * np.sin(2 * np.pi * 30 * t)
    x = filt(osc(f, d, 'saw') + osc(f * 1.5, d, 'sq') * .3, lo=300, hi=3500)
    return norm(x * np.minimum(1, t / .02) * np.clip((d - t) / .08, 0, 1), .5)
def confete():   # o tubo de confete: estalo e chuva de papel
    n = int(1.4 * SR); x = pad(thump() * .6, n) + pad(click(1500), n) * .8
    x += filt(noise(n), lo=2500, hi=9000) * np.exp(-np.arange(n) / SR * 2.5) * .25 * (rng.random(n) > .6); return norm(x, .6)
def chocalho(d):   # o carrinho de supermercado descendo a ladeira: rodinhas e grade sacudindo, cada vez mais rapido
    n = int(d * SR); t = T(d); r = 9 + 18 * t / d; ph = np.cumsum(r) / SR
    x = filt(noise(n), lo=600, hi=5000) * (.5 + .5 * np.sin(2 * np.pi * ph)) ** 4 * .7 + filt(noise(n), lo=80, hi=400) * .4
    for f in (1180, 1730): x += osc(f, d) * (np.sin(2 * np.pi * ph * .5) > .9) * .08
    return norm(x * np.minimum(1, t / .2) * (.6 + .4 * t / d), .5)
def ar_freio():   # o onibus para: psssh do freio a ar
    n = int(.9 * SR); return norm(filt(noise(n), lo=2000, hi=9000) * np.exp(-np.arange(n) / SR * 3) * np.minimum(1, np.arange(n) / 300), .45)
def bonk(): return mx(hit(.5) * .6, boing(.5) * .5)
def respira(d=1.6):   # o Itham respira fundo (inspira e solta)
    n = int(d * SR); t = T(d); e = np.sin(np.pi * np.clip(t / (d * .5), 0, 1)) * (t < d * .5) + np.sin(np.pi * np.clip((t - d * .55) / (d * .45), 0, 1)) * .8 * (t > d * .55)
    return norm(filt(noise(n), lo=500, hi=3500) * e, .3)
# --- abertura: lampejos (carrinho, confete, o grito na porta, as melancias) e o titulo na cozinha
g = GS['g_open']
for k_, t_ in enumerate((0, 1.05, 2.05, 3.0, 3.95)): A_(g + t_ - .2, whoosh(.25, up=True), .35)
A_(g + .1, chocalho(.9), .4); A_(g + .55, crash(1.0), .3)
A_(g + 1.15, confete(), .45); A_(g + 1.3, lingua(.5), .3)
A_(g + 2.1, mx(filt(noise(int(.8 * SR)), lo=80, hi=500) * .5, thump()), .45); A_(g + 2.3, knock(4, .12), .35)
A_(g + 3.1, crunch(3), .45); A_(g + 3.2, ploft(), .4)
A_(T_TIT, hit(1.4), .6); A_(T_TIT, cymbal(2.2), .45); A_(T_TIT + .3, lingua(.7), .3); A_(T_TIT + .6, confete() * .6, .35)
# --- cena 1: a festa; o telefone
A_(L0(0) + .2, vivas(1.8, .6), .25)
A_(Tt('T_PICK'), click(1600), .45)
A_(Tt('T_PACK'), zipper(.45), .4); A_(Tt('T_PACK') + .5, zipper(.35), .3)
A_(Tt('T_BREAD'), rip(.25), .3); A_(Tt('T_BREAD') + .1, whoosh(.25), .25)
tJ = Wt('fugir', 28.25) - .3; tD = Wt('janela!', 28.85) - .15
A_(tJ, steps(4, .14), .35); A_(tD - .1, whoosh(.45, up=True), .45)
A_(tD + .45, mx(crack(.5) * .5, glassbang() * .4), .3)   # sai pela janela (a cortina e o vidro)
A_(GS['g_janela'] + .1, ploft(), .45); A_(GS['g_janela'] + .45, steps(6, .14), .4)   # cai na calcada e corre
# --- a rua: o carro preto
A_(Tt('T_CAR') - 1.2, engine(1.4, 1.0), .5)
A_(Tt('T_WIN'), slidew(.6, up=False) * .4, .35); A_(Tt('T_WIN'), filt(noise(int(.6 * SR)), lo=200, hi=900) * .1, 1.0)   # o vidro desce
A_(L0(12) + .3, steps(12, .13), .45); A_(L0(12) + .5, engine(1.6, .6) * .5, .3)
# --- a feira
A_(L0(13) - .1, steps(10, .14), .4)
A_(Tt('T_BUMP') + .1, crunch(4), .45)
for k_ in range(5): A_(Tt('T_BUMP') + .25 + k_ * .17 + R.uniform(0, .05), ploft() * .7, .35)   # as melancias rolando e estourando
A_(Tt('T_BIKE') + .05, campainha(), .5); A_(Tt('T_BIKE') + .2, whoosh(.4, up=True), .35)
A_(Tt('T_BIKE') + .6, rodas(L1(15) - Tt('T_BIKE') + .5) * 2.0, .35)
A_(GS['g_feira'] + .1, rodas(GD['g_feira'] + .4) * 2.0, .4); A_(GS['g_feira'] + .6, campainha(), .35)
A_(GS['g_feira'] + .2, grito(.6, 1.0), .2)
# --- o caminhao: a rampa, o bau fecha no escuro, a porta abre
A_(Tt('T_RAMP'), rodas(Tt('T_IN') - Tt('T_RAMP')) * 2.2, .4); A_(Tt('T_RAMP') + .3, clang(300, .6), .3)
A_(Tt('T_IN') - .05, mx(crash(1.2) * .6, thump()), .5)
A_(GS['g_entra'] + .3, doorbang(1.0), .7); A_(GS['g_entra'] + .32, clang(240, .9), .35)
A_(L0(17) + .4, mx(boing(.4), thump() * .3), .2); A_(Wt('LIVRE!', 60.92) - .1, thump(), .25)
A_(Tt('T_OPEN'), creak(1.1, 180), .5); A_(Tt('T_OPEN') + .2, clang(340, .5) * .5, .3); A_(Tt('T_OPEN') + .3, riser(1.0) * .5, .3)
A_(GS['g_abre'] + .2, brilho(.8), .25)
tS = Wt('SURPRESAAAA!', 65.3)
A_(tS + .05, confete(), .6); A_(tS + .15, lingua(.8), .45); A_(tS + .5, lingua(.5), .3)
# --- o carrinho na ladeira
A_(Tt('T_JUMP'), whoosh(.45, up=True), .4); A_(Tt('T_LAND') + .02, clang(520, .7), .35)
A_(Tt('T_ROLL'), chocalho(Tt('T_HIT') - Tt('T_ROLL')), .55)
A_(L0(22) + .2, wind(L1(22) - L0(22) + GD['g_ladeira'] + 1.0, 2.2) * .8, .5)
A_(Tt('T_HIT') - .02, mx(crash(1.4), clang(420, 1.0) * .5), .55)
A_(Tt('T_FLY'), whoosh(.9, up=True), .45); A_(Tt('T_FLY') + .3, slidew(.8, up=True), .35)
A_(Tt('T_WINB') - .1, mx(crack(.7) * .5, glassbang() * .5), .45)
A_(GS['g_cai'] - .5 + .0, birds(1.6) * 3, .4)   # passarinhos da tontura
A_(GS['g_cai'] + .2, slidew(.5, up=False), .2)
A_(L0(25) + .2, thump() * .5, .3)                # ajoelha
A_(GS['g_clinica'] + .1, engine(1.4, .3), .45); A_(GS['g_clinica'] + 1.1, ar_freio(), .5); A_(GS['g_clinica'] + 1.4, horn(.25), .25)
# --- o consultorio: coragem
A_(Tt('T_CONV') + .2, respira(1.2) * .7, .3)
A_(Tt('T_ENT'), creak(.9, 210), .35); A_(Tt('T_ENT') + .6, steps(4, .35, .9), .3)
A_(Tt('T_RESP') + .1, respira(1.8), .45)
A_(Tt('T_COR') - .1, whoosh(.3, up=True), .3)
tQ = L0(27) + .3
for k_ in range(6): A_(tQ + k_ * .55 + R.uniform(0, .1), caneta(.35), .8)   # o medico escreve os passos no quadro
A_(Wt('40', 106.6) - .1, mx(thump() * .4, brilho(.6)), .35)      # a pose de heroi
# --- a porta fecha; alguns instantes depois; o grito atras da porta
g = GS['g_fecha']
A_(g + .5, creak(.5, 200), .3); A_(g + .95, doorbang(1.0), .7)
A_(L0(29) - .2, whoosh(.5), .3)
A_(L0(29), tick(int((GE['g_silencio'] - L0(29)) / .5), .5), .3)   # o relogio da sala de espera
A_(GS['g_silencio'] + .2, crickets(1.4) * 2.0, .35)
# a porta tremendo junto com os gritos: pancadas abafadas e o batente chacoalhando, mais densos quando a voz sobe
k_ = int(.08 * SR); env = np.convolve(np.abs(voice), np.ones(k_) / k_, mode='same')
t_ = L0(30) - .05
while t_ < L1(32) + .3:
    e_ = env[int(t_ * SR)] / .06
    if e_ > .25:
        A_(t_, mx(filt(knock(1), hi=1300) * 1.3, thump() * .45), .22 + .25 * min(1, e_))
        A_(t_ + .02, filt(noise(int(.12 * SR)), lo=900, hi=4000) * dec(int(.12 * SR), 18) * .3, .4)   # a placa chacoalha
    t_ += R.uniform(.11, .2)
A_(L0(30) - .1, mx(hit(1.0), thump()), .4)
g = GS['g_pausa']
A_(g + .3, crickets(2.4) * 2.0, .4); A_(g + .8, filt(noise(int(.4 * SR)), lo=1500, hi=6000) * dec(int(.4 * SR), 6) * .3, .5)   # a revista no chao
# --- o plot twist
A_(L0(33) - .2, creak(1.0, 170), .45)
for k_ in range(6): A_(L0(33) + .6 + k_ * .55 + R.uniform(0, .1), steps(1, .2, .8), .4)   # passos tortos
A_(Wt('cambaleando', 124.11) + .4, bonk(), .3)
A_(L0(35) + .2, respira(1.0) * .5, .25)
A_(L0(38) + .05, mx(hit(.6) * .5, whoosh(.25, up=True)), .4)
A_(L0(40) + .1, mx(thump(), whoosh(.3, up=True)), .4)
g = GS['g_corre']
A_(g, steps(12, .12), .5); A_(g + .2, steps(12, .12, 1.15), .4)
A_(g + .9, crash(.8) * .5, .3); A_(g + 1.4, panico(1.4, .6), .2)
A_(L0(41) - .1, steps(16, .13), .35); A_(L0(41), steps(16, .13, 1.15), .3)
A_(GS['g_fim'] + .1, vivas(2.5, .5), .2)

# ================= onomatopeias (audio/eventos.json) =================
POP = {'TRIIIM!': (lambda: ring(1.7), .55), 'BAM!': (lambda: mx(thump() * .6, click(900)), .45), 'VUUSH!': (lambda: whoosh(.5), .3),
       'SKRRRR!': (lambda: freio(1.2), .6), 'CATAPLOFT!': (lambda: mx(crash(1.2), ploft()), .5), 'CABRUUUM!': (lambda: mx(hit(1.2), clang(280, 1.0) * .4), .5),
       'BLAM!': (lambda: thump() * .3, .2), 'PLOFT!': (lambda: mx(ploft(), clang(600, .5) * .3), .5), 'CRASH!': (lambda: crash(1.0) * .4, .3),
       'POF!': (lambda: mx(ploft(), boing(.5) * .4), .5), 'piu!': (lambda: mx(chime(100) * .6, np.pad(chime(103) * .5, (int(.12 * SR), 0))), .3)}
DT = 1 / 24; miss = set()
for t, k, txt in EV:
    if k == 'pop':
        if txt not in POP: miss.add(txt); continue
        f, gg = POP[txt]; A_(t - DT, f(), gg)
    elif k == 'balao': A_(t - DT, pop(), .45); A_(t + .05, brilho(.5), .2)
print('sem som:', sorted(miss))
# zooms rapidos (PUNCH_EP, vindos do motor): um whoosh curto que chega com o zoom; com tremor, um baque
for t, who, o in TJ['punch']:
    A_(t - .2, whoosh(.24, up=True), .3 if 'push' not in o else .15)
    if o.get('sh', 0) >= .3: A_(t - .01, thump(), .3)
print('zooms com som:', len(TJ['punch']))

# ================= ambiente (pelo cenario de cada corte) =================
CUTS = [(e[0], e[2].split(' ')[1] if ' ' in e[2] else '') for e in EV if e[1] == 'corte']
def tipo(p, t):
    if not p: return 'nada'
    if p.startswith('ca_'): return 'festa' if t < L0(6) else 'casa'
    if p.startswith(('cs_', 'cl_')): return 'clinica'
    if p.startswith('fe_'): return 'feira'
    if p.startswith('tk_'): return 'bau'
    if p.startswith('on_'): return 'onibus'
    return 'rua'
KR = 100
TIPOS = ['festa', 'casa', 'clinica', 'feira', 'bau', 'onibus', 'rua', 'nada']
ENV = {k: np.zeros(int(DUR * KR) + KR, np.float32) for k in TIPOS}
for i, (t, p) in enumerate(CUTS):
    t1 = CUTS[i + 1][0] if i + 1 < len(CUTS) else DUR; ENV[tipo(p, t)][int(t * KR):int(t1 * KR)] = 1
ENV['clinica'][int(L0(30) * KR):int(GE['g_pausa'] * KR)] *= .4   # o silencio constrangedor da sala de espera
sm = np.ones(30) / 30
for k in TIPOS: ENV[k] = np.convolve(ENV[k], sm, 'same')
def bed(name, s, g=1.0):   # ambiente continuo, em pedacos de 20 s com cruzamento, multiplicado pelo envelope do tipo
    t, Xf = 0.0, .25
    while t < DUR:
        d = min(20, DUR - t); i0, i1 = int(t * KR), int((t + d + Xf) * KR)
        e = ENV[name][i0:i1]
        if e.max() < 1e-3: t += d; continue
        x = s(d + Xf); n = len(x); w = np.ones(n)
        if t > 0: w[:int(Xf * SR)] = np.linspace(0, 1, int(Xf * SR))
        if t + d < DUR: w[-int(Xf * SR):] = np.linspace(1, 0, int(Xf * SR))
        ee = np.interp(np.arange(n) / SR * KR, np.arange(len(e)), e)
        add(amb, t, x * w * ee, g); t += d
def city(d): n = int(d * SR); return filt(noise(n), lo=40, hi=260) * .05   # a cidade ao longe
def fit(f): return lambda d: (lambda xs: sum(pad(x, int(d * SR)) for x in xs))(f(d))   # soma partes de tamanhos quase iguais
bed('festa', fit(lambda d: (room(d, .6), murmurio(d, 3) * .25, birds(d) * .15)))
bed('casa', fit(lambda d: (room(d, .6), birds(d) * .25)))
bed('clinica', fit(lambda d: (room(d, .9), filt(noise(int(d * SR)), lo=90, hi=160) * .02)))   # ar-condicionado
bed('feira', fit(lambda d: (wind(d, .7), murmurio(d, 8) * .4, birds(d) * .3, city(d) * .6)))
bed('bau', fit(lambda d: (filt(noise(int(d * SR)), lo=40, hi=180) * .06, city(d) * .4)))
bed('onibus', fit(lambda d: (engine(d, 0) * .25, room(d, .5))))
bed('rua', fit(lambda d: (wind(d, .8), birds(d) * .5, city(d) * .9)))

# ================= mistura: a musica abaixa embaixo da voz =================
k = int(.12 * SR); ve = np.convolve(np.abs(voice), np.ones(k) / k, mode='same'); duck = 1 - .55 * np.clip(ve / .05, 0, 1)
duck = np.convolve(duck, np.ones(int(.2 * SR)) / int(.2 * SR), mode='same').astype(np.float32)
GM, GF, GA = float(os.environ.get('GM', .33)), float(os.environ.get('GF', .85)), float(os.environ.get('GA', .9))   # trilha 15 LU e efeitos 8 LU abaixo da voz
fin = np.clip((DUR - np.arange(N) / SR) / 2.0, 0, 1).astype(np.float32)   # o fim: tudo some nos ultimos 2 s
mix = voice * 1.0 + (mus * GM * duck + fx * GF + amb * GA) * fin
i0, i1 = int(A0 * SR), int(A1 * SR); out = mix[i0:i1]
if os.environ.get('STEMS'):   # conferencia e Short: cada parte da mistura separada (voz, trilha, efeitos, ambiente)
    for nm, x in (('voz', voice), ('trilha', mus * GM * duck), ('efeitos', fx * GF), ('ambiente', amb * GA)): sf.write(f'audio/stem_{nm}.wav', x[i0:i1].astype(np.float32), SR)
pk = np.max(np.abs(out)); print('pico antes do limite %.2f' % pk); out = out / pk * .89 if pk > .89 else out
name = 'audio/mix_final.wav' if len(sys.argv) <= 2 else 'audio/mix_trecho.wav'
sf.write(name, out, SR, subtype='PCM_16'); print(name, '%.2f s' % ((i1 - i0) / SR))
