# Som de "Como Sobreviver a uma Cidade Onde os Animais Decidem se Vingar dos Humanos?": voz (com as pausas), trilha
# sintetizada (epico na abertura e na batalha, vilao para os planos do Maranhao, comedia, romance do Gustavo, marcha do
# prefeito, ninar no final), efeitos dos bichos e da acao, e ambiente por cenario.
# Uso: /opt/zv/bin/python audio.py [inicio fim]   (tempo do episodio, em s; sem argumentos = episodio inteiro)
#      -> audio/mix_final.wav (ou audio/mix_trecho.wav com intervalo). O volume final (-14 LUFS) e feito no ffmpeg.
#      STEMS=1 grava tambem as partes separadas (audio/stem_*.wav), usadas pelo Short.
# As onomatopeias, os baloes e os cortes (com o cenario) vem de audio/eventos.json (node tools/eventos.js). Refaca o
# eventos.json sempre que mudar os planos. Os instantes da acao seguem as mesmas palavras que os planos usam (wtt).
import json, sys, os, re, numpy as np, soundfile as sf
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, 'tools')
from sfx import *
from sfx_ne import murmurio, caneta, tv_liga, passos_terra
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
EV = json.load(open('audio/eventos.json'))
R = np.random.default_rng(11)

# ================= voz: silencio nas pausas + tratamentos =================
voice = np.zeros(N, np.float32); pos = 0; last = 0
for a, d, g in sorted(GAPS, key=lambda x: x[0]):
    i0, i1 = int(last * SR), int(a * SR); sg = v[i0:i1]; voice[pos:pos + len(sg)] = sg; pos += i1 - i0 + int(d * SR); last = a
sg = v[int(last * SR):]; voice[pos:pos + len(sg)] = sg
def treat(n, fn, pre=.05, post=.6):
    a, b = int((L0(n) - pre) * SR), int((L1(n) + post) * SR); x = voice[a:b].astype(float); y = fn(x); voice[a:b] = y[:b - a]
def abafada(x):   # atras da porta fechada: so os graves passam, um pouco de sala
    y = filt(x, lo=120, hi=850, order=3) * 1.5; return reverb(y, .35, .2, hi=1500)[:len(x)]
def campo(x): return reverb(x, .8, .14, hi=4000)[:len(x)]   # a praca aberta da abertura: um pouco de eco
treat(17, abafada); treat(19, abafada)   # a Julia presa no comodo
treat(0, campo); treat(1, campo)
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
def cut(t, k=.12, hold=1.5):   # a musica para de repente (o Itham grita): corte seco com rampa curta
    i = int(t * SR); r = int(k * SR); mus[i:i + r] *= np.linspace(1, 0, r).astype(np.float32); mus[i + r:i + int(hold * SR)] = 0
T_RED, T_FIST, T_CALM, T_FUGA = wtt('vermelhos', 29.4), wtt('apertou', 31.2), wtt('decidiu', 53.1), wtt('fugiu', 57.0)
T_ENTRA, T_TRANCA, T_PEGA, T_ABRE = wtt('antes', 92.4), wtt('cômodo.', 95.37) + .15, wtt('pegou', 104.75), wtt('libertou', 105.87)
T_NHAC = GS['g_mordida'] + 1.0
# 1) a abertura epica, que para como fita quando a imagem congela
cue(epico, 0, GE['g_voo'] + .3, 1.0, fi=.4, fo=.3)
i0 = int((GE['g_voo'] - .08) * SR); seg = mus[i0:i0 + int(1.5 * SR)].astype(float).copy(); ys = fita_para(seg, .75)
mus[i0:i0 + int(2 * SR)] = 0; mus[i0:i0 + len(ys)] = ys
tP2 = Wt('Precisamos', 12.87) - .12; TIT = GS['g_tit'] + .8; tES = Wt('ESPERE!', 321.91)
PLANO = [
    # cena 1: o quadro congelado (suspense) ... rebobina (sem musica) ... titulo ... "ALGUMAS HORAS ANTES"
    (GE['g_voo'] + .35, tP2 + .3, tension, .45, {}),
    (TIT, GS['g_tit'] + 3.75, epico, .8, dict(calmo=True)),
    (GS['g_tit'] + 3.6, L0(4) - .1, comedy, .75, dict(bpm=112)),
    # cena 2: o gato sem comida; a raiva e o fogo; a fuga
    (L0(4) - .15, tau(T_RED) - .3, villain, .6, {}),
    (tau(T_RED) - .4, GS['g_fogo'] + .1, tension, .7, dict(bpm=112)),
    (GS['g_fogo'] + .1, L1(8) + .4, tension, .9, dict(bpm=124)),
    (L0(9) - .2, L1(10) + .3, villain, .7, {}),
    # cena 3: a Julia; a porta tranca; a chave
    (L0(11) - .25, L1(15) + .4, villain, .55, dict(bpm=96)),
    (L0(16) - .2, tau(T_TRANCA, True) - .02, comedy, .6, dict(bpm=116)),
    (GS['g_tranca'] + .2, L1(19) + .3, comedy, .5, dict(bpm=126)),
    (L0(20) - .2, GE['g_sai'] + .2, villain, .7, dict(bpm=100)),
    # cena 4: a loja, o banheiro, a mordida, a correria
    (L0(21) - .3, L1(23) + .3, comedy, .65, dict(bpm=116)),
    (L0(24) - .1, GS['g_mordida'] + .1, tension, .5, {}),
    (T_NHAC + .15, L1(28) + .3, chase, .7, dict(bpm=172)),
    (L0(29) - .2, GS['g_beco'] + .3, villain, .6, dict(bpm=96)),
    # cena 5: o exercito; a invasao
    (GS['g_beco'], L1(30) + .3, epico, .7, dict(calmo=True, bpm=112)),
    (L0(31) - .2, L1(34) + .3, epico, .65, dict(bpm=118)),
    (GS['g_invade'], L1(35) + .5, chase, .85, dict(bpm=180)),
    # cena 6: o comunicado; o telao; a decisao
    (L0(36) - .2, L1(39) + .3, villain, .65, dict(bpm=88)),
    (L0(40) - .1, GS['g_telao'] + .15, tension, .6, {}),
    (L0(41) - .1, L1(42) + .3, tension, .4, dict(bpm=92)),
    (L0(43) - .2, L1(44) + .2, triumph, .55, dict(bpm=100)),
    # cena 7: o Gustavo (romance que o Itham corta), a batalha, o acordo
    (GS['g_gus'], L0(48) - .08, romance, .8, {}),
    (L0(49) - .1, L0(50) - .08, novela, .6, {}),
    (L0(51) - .1, L1(53) + .05, romance, .6, {}),
    (GS['g_carga'], GS['g_crash'] + .2, epico, .85, dict(bpm=126)),
    (GE['g_crash'] - .3, L1(63) + .3, chase, .6, dict(bpm=164)),
    (L0(64) - .2, GE['g_zecorre'] + .2, chase, .75, dict(bpm=180)),
    (L0(66) - .2, tES - .05, tension, .55, {}),
    (Wt('PODEMOS', 322.63) - .1, L1(70) + .3, tension, .4, dict(bpm=90)),
    (L0(71) - .2, L1(71) + .4, romance, .55, {}),
    (L0(73) - .1, GE['g_paz'] + .3, triumph, .9, {}),
    # cena 8: as regras novas; as piadas na escadaria; a casa; a noite
    (L0(74) - .2, L1(75) + .5, marcha, .75, {}),
    (L0(76) - .2, GS['g_casa'] + .4, comedy, .6, dict(bpm=116)),
    (GS['g_casa'], L1(82) + .3, romance, .5, dict(bpm=84)),
    (L0(83) - .1, L1(83) + .5, villain, .7, dict(bpm=104)),
    (GS['g_sono'], DUR, lullaby, .9, {}),
]
for a, b, fn, g, kw in PLANO: cue(fn, a, b, g, **kw)
for t_ in (L0(48), L0(50), L0(54)): cut(t_ - .08, hold=.6)   # o Itham grita: o romance para seco
cut(tES - .05, hold=.9)
# toques de comedia e de susto
sting(TIT, mx(fanfare_hit(), pad(timp(38), int(1.2 * SR))), .6)   # o titulo
sting(GS['g_fogo'] + .05, stinger(), .55)                          # o fogo explode
sting(tau(T_TRANCA, True), boing(), .3)                            # a porta tranca a Julia
sting(Wt('revolta.', 110.31), dundun(), .3)                         # "prontos para comecar a revolta"
sting(T_NHAC, stinger(), .5)                                       # NHAC
sting(L1(28) + .02, sadtromb(), .3)                                # "e a sua propria cobra!"
sting(GS['g_telao'] + .15, dundun(), .4)                           # o telao
sting(GS['g_crash'] + .9, sadtromb(), .35)                         # o elefante atropela os aliados
sting(L1(63) + .05, boing(), .3)                                   # "...quando fala comigo!"
sting(L1(65) + .05, stinger(), .3)                                 # "foi essa cobra que me mordeu!"
sting(Wt('aceitar', 352.17) + .1, fanfare_hit(), .35)              # aceita a proposta
sting(L1(80) + .05, boing(), .35)                                  # "ELA MORDEU MINHA BUNDA!"
sting(L1(83) + .1, dundun(), .3)                                   # "AGORA VAMOS CONQUISTAR O MUNDO!"
sting(L1(84) + .05, sadtromb(), .3)                                # "isso fica para amanha"
sting(GS['g_fim'] + .3, tada(), .5)                                # FIM

# ================= efeitos =================
def A_(t, s, g=1.0): add(fx, t, s, g)
# --- cena 1: os dois exercitos; a onca e o Itham saltam; congela; rebobina; titulo
A_(.1, riser(2.0), .25)
A_(1.0, barrito(1.8), .55); A_(1.9, grasnado(), .4); A_(2.6, rugido(1.4), .5); A_(3.2, sibilo(.9), .25)
A_(tau(1.6, True), barrito(1.4, 1.05), .5)                          # fala 0: a tromba levanta
A_(tau(3.4, True), rugido(1.6), .45)                                # a onca ruge
pi_ = Wt('piedade!', 4.2); A_(pi_ - .2, whoosh(.25, up=True), .3); A_(pi_, hit(.9), .45)
A_(L1(1) - .9, guerra(1.6), .55)                                    # fala 1: os moradores respondem
g = GS['g_voo']
A_(g + .3, whoosh(.4, up=True), .4); A_(g + .45, rugido(1.2, 1.1), .6); A_(g + .5, crash(1.2), .25)   # a onca salta (pedras)
A_(g + 1.5, steps(4, .15), .45); A_(g + 2.05, whoosh(.5, up=True), .45); A_(g + 2.1, guerra(1.0), .35)   # o Itham corre e salta
A_(g + 2.75, whoosh(.4), .4); A_(g + 3.5, whoosh(.4), .4)                                              # rostos no ar
A_(g + 4.25, wind(2.0, 3.0), 1.0); A_(g + 4.3, riser(1.85), .5)                                        # camera lenta na frente do sol
A_(g + 6.15, hit(1.4), .8); A_(g + 6.15, cymbal(1.8), .5)                                              # clarao
A_(GE['g_voo'] - .02, click(1800), .5)                                                                  # congela
A_(Wt('começou?', 11.95) + .45, whoosh(.5), .35)                                                        # sobe para a vista de cima
A_(TIT - .35, whoosh(.4, up=True), .5); A_(TIT, hit(1.4), .7); A_(TIT, cymbal(2.2), .5)                 # titulo
A_(GS['g_tit'] + 3.6, whoosh(.5), .35)                                                                  # "algumas horas antes"
# --- cena 2
A_(tau(T_RED) - .1, riser(tau(T_FIST) - tau(T_RED) + .4), .35)        # os olhos ficam vermelhos
A_(GS['g_fogo'] - .3, riser(.35), .3)
FK = [(tau(T_FIST), 0), (tau(T_FIST) + 3.5, .55), (GS['g_fogo'], .6), (GS['g_fogo'] + 1.2, 1), (tau(T_CALM), .95), (tau(T_CALM) + 1.6, 0)]
t = FK[0][0]
while t < FK[-1][0]:   # o fogo atras do gato, com a intensidade da tela
    d = min(10, FK[-1][0] - t + .3); x = fogo(d); tt = t + np.arange(len(x)) / SR
    A_(t, x * np.interp(tt, [a for a, _ in FK], [b for _, b in FK]), 1.6); t += d
n_ = int(.9 * SR); A_(tau(T_CALM) + .3, filt(noise(n_), lo=2500, hi=8000) * dec(n_, 4) * .3, 1.0)   # o fogo apaga (fsss)
A_(tau(T_FUGA) - .45, skitter(1.0), .5)                               # corre para a portinha
A_(tau(T_FUGA) + .3, mx(thump() * .5, np.pad(click(900), (int(.12 * SR), 0))), .45)   # a portinha de vai e vem
A_(tau(T_FUGA) + .45, skitter(.6), .3); A_(GS['g_fuga'], skitter(1.2), .35)
# --- cena 3
A_(GE['g_fuga'] + .9, ploft(), .4)                                     # pula a janela da casa do Seu Ze
A_(L0(12) - .35, sibilo(.6), .2); A_(L0(14) - .3, sibilo(.8), .25)
A_(tau(T_ENTRA) - .2, slidew(.5, up=False), .15)                      # desce do sofa
A_(tau(T_TRANCA, True), doorbang(1.0), .55)                            # BAM: a porta bate
def batidas(t0, t1, ph, g=.45):   # a Julia batendo na porta por dentro (abafado), no mesmo ritmo do tremor da tela
    ts = np.arange(t0, t1, .004); s = ph(ts) > .3
    for t_ in ts[1:][s[1:] & ~s[:-1]]: A_(t_, mx(filt(knock(1), hi=1400) * 1.3, thump() * .4), g)
batidas(GS['g_tranca'], GE['g_tranca'], lambda t: np.sin((t - GS['g_tranca']) * 18))
o17 = L0(17) - LT(17); batidas(L0(17) - .05, L0(18) - .25, lambda t: np.sin((t - o17) * 17), .35)
A_(tau(T_PEGA) + .25, mx(click(3200), np.pad(click(4100), (int(.07 * SR), 0))) * .8, .45)   # pega a chave (tilim)
A_(tau(T_PEGA) - .1, whoosh(.3), .2)
A_(GS['g_sai'] + .2, whoosh(.4), .3); A_(GS['g_sai'] + .5, sibilo(.5), .2)
# --- cena 4
n_ = int(.25 * SR)
for k_ in range(6): A_(L0(21) - .2 + .3 + k_ * .62, filt(noise(n_), lo=1500, hi=6000) * bell(n_) * .25, .5)   # a vassoura
A_(Wt('Vou', 119.96) + .4, passos_terra(5, .35, 1.1), .3)
A_(L0(24) - .15, creak(.6, 230), .3)                                    # a porta do banheiro
for k_ in range(5): A_(Wt('mas', 123.92) + .2 + k_ * .35 + R.uniform(0, .1), gulp(), .25)   # a agua borbulha no vaso
A_(GS['g_mordida'], assobio(1.0), .35); A_(GS['g_mordida'] + .3, rip(.3) * .4, .3)   # assobiando, lendo o jornal
A_(L0(25), steps(14, .2, 1.1), .35)                                      # corre em volta
A_(L0(26) - .3, doorbang(.6), .3)                                        # o Itham abre a porta
A_(L0(29) + 1.2, sibilo(1.6), .2)                                        # a cobra escapa
# --- cena 5
A_(GS['g_beco'] + .05, skitter(.5), .3); A_(GS['g_beco'] + .9, thump(), .25)
tA5, tD5, tE5, tO5, tPp5, tC5 = (Wt('animais', 148.47) - .1, Wt('Dessa', 150.27) - .1, Wt('elefante,', 152.67), Wt('uma', 153.59) - .1,
                                 Wt('um', 154.45) - .1, Wt('e', 155.29) - .05)
fiu = mx(osc(1800 + 900 * np.minimum(1, T(.2) / .1), .2) * bell(int(.2 * SR)), np.pad(osc(2400 + 300 * np.minimum(1, T(.35) / .2), .35) * bell(int(.35 * SR)), (int(.3 * SR), 0)))
A_(tA5 + .3, fiu * .4, .35)                                              # fiu-fiuuu: chama a bicharada
for k_ in range(3): A_(tD5 + k_ / 1.2, pisada(), .35)                     # o elefante entra (o chao treme)
A_(tE5 - .15, barrito(1.6), .35)
A_(tO5 + .1, rugido(1.0, 1.1), .3); A_(tO5 + .7, thump(), .25)           # a onca salta da escada
A_(tPp5, asas(.65), .3); A_(tPp5 + .7, grasnado(1.1), .22)                # o papagaio pousa
A_(tC5 + 1.2, sibilo(.7), .2)
A_(L0(31) - .1, mx(barrito(1.0) * .3, grasnado() * .3), .4)
c2 = Wt('CAPTURAR', 172.0)                                                # o exercito inteiro grita junto
A_(c2, barrito(1.6), .45); A_(c2 + .1, rugido(1.4), .4); A_(c2 + .2, grasnado(1.2), .3)
g = GS['g_invade']
for k_ in range(4): A_(g + k_ * .24, pisada(), .45)                       # sobem a escadaria correndo
A_(g + 2.2, crash(1.8), .6); A_(g + 2.2, hit(1.2), .5)                   # a parede vem abaixo
A_(g + 1.55, panico(GD['g_invade'] - 1.4 + 1.0), .45)
A_(L0(35) - .15, panico(L1(35) - L0(35) + .8), .28)                       # o hall vira um caos
for k_ in range(4): A_(L0(35) + .4 + k_ * 1.4, grasnado(R.uniform(.9, 1.2)), .15)
A_(L0(35) + 1.0, rugido(1.2), .2); A_(Wt('capturar', 176.39) - .1, barrito(1.2, 1.1), .22)
A_(Wt('deixando', 177.99) - .15, steps(12, .14), .3)
# --- cena 6
tC6 = Wt('comunicado', 183.18) - .3
for k_ in range(6): A_(tC6 + .2 + k_ * .5, caneta(.4), .9)                # escreve o comunicado
for k_ in range(6): A_(Wt('QUIETO', 198.2) + .45 + k_ * .22, caneta(.2), 1.0)   # escreve rapidinho
A_(L0(40) + .1, tv_liga(), .4); A_(Wt('enorme', 202.7) - .4, tv_liga(), .4)
A_(GS['g_telao'], murmurio(GD['g_telao'] + L1(42) - L0(41) + 1.5), 1.0)
A_(Wt('os', 217.05) + .1, mx(clang(600, .6), np.pad(clang(820, .6), (int(.45 * SR), 0))), .25)   # panelas e vassouras
# --- cena 7
A_(Wt('Até', 226.18) - .2, brilho(), .35)
g = GS['g_gus']
for k_, m in enumerate((72, 76, 79, 84, 88, 91, 96)): A_(g + k_ * .07, harp(m, 1.4), .35)   # a entrada do Gustavo
A_(g + .6, brilho(), .35); A_(g + 1.5, kiss(), .35)
A_(Wt('lindo', 237.97) - .2, brilho(.6), .25)
A_(L1(53) - .15, kiss(), .4)                                             # o beijinho no ar
g = GS['g_carga']
A_(g + .1, guerra(1.6), .6); A_(g + .5, steps(10, .13), .4)             # a carga
def briga(t0, t1, dens=1.0, g=1.0):   # a batalha: vassouradas, rugidos, barritos, grasnados e gritos espalhados
    t = t0
    while t < t1:
        k = R.random()
        if k < .45: A_(t, vassourada(), .35 * g)
        elif k < .6: A_(t, rugido(R.uniform(.8, 1.2), R.uniform(.9, 1.2)), .22 * g)
        elif k < .7: A_(t, barrito(1.0, R.uniform(.9, 1.1)), .2 * g)
        elif k < .85: A_(t, grasnado(R.uniform(.9, 1.3)), .2 * g)
        else: A_(t, grito(.6, 1.3), .15 * g)
        t += R.uniform(.35, .9) / dens
briga(GS['g_carga'] + 1.0, L0(56), 1.0, 1.0)
A_(L0(56) - .2, asas(L1(56) - L0(56) + .4, 8), .35)
tE7 = Wt('e', 274.78) - .1
A_(tE7 + .2, barrito(1.4, 1.1), .3)
for k_ in range(int((GS['g_crash'] + .2 - tE7) / .3)): A_(tE7 + .3 + k_ * .3, pisada(.8), .28)   # o elefante dispara
g = GS['g_crash']
A_(g + .2, crash(1.6), .7); A_(g + .2, thump(), .6); A_(g + .5, boing(.7), .35)                    # CATAPLOFT
A_(g + .6, birds(1.2) * 3, .5)                                                                      # passarinhos da tontura
briga(GE['g_crash'] + .3, L0(66), .45, .6)
tC7, tA7 = Wt('CUIDADO', 281.72) - .15, Wt('Ai,', 283.06) - .15
A_(tC7 + .3, rugido(1.2, 1.15), .3); A_(tC7 + .45, whoosh(.5), .35)      # a onca salta
A_(tA7, whoosh(.35), .35)                                                 # o Gustavo puxa o Itham
A_(L0(64) + 1.0, sibilo(.8), .25)
A_(GS['g_zecorre'], steps(10, .15), .4)
for k_ in range(3): A_(GS['g_zecorre'] + .2 + k_ * .5, vassourada(), .45)
A_(Wt('acabar', 316.56) - .05, brilho(), .4)                              # a ideia
A_(tES, hit(.8), .4); A_(tES + .5, crickets(2.2) * 2.5, .5)               # todos param (grilos)
# --- o acordo
A_(Wt('cama', 342.29) - .05, brilho(), .35)
tA8 = Wt('aceitar', 352.17)
A_(L0(72) + .1, tick(max(1, int((tA8 - L0(72) - .3) / .5)), .5), .35)    # pensando: tic-tac
A_(L0(73) + .2, barrito(1.8, 1.05), .45)                                  # a tromba para o alto
tV8 = Wt('VAMOS', 355.06) - .15; A_(tV8, vivas(L1(73) - tV8 + 2.2), .6)
A_(GS['g_paz'] + .2, birds(GD['g_paz'] + .5) * 1.5, .6)
# --- cena 8
A_(L0(74) - .2, murmurio(L1(74) - L0(74) + .4, 8), .8)
tT8 = Wt('todos', 370.29) - .15; A_(tT8, vivas(L1(75) - tT8 + 2.0), .6)
A_(L0(76) - .3, sibilo(.6), .25)
A_(Wt('ELA', 384.7) + .2, boing(.5), .25)                                 # o pulo do Seu Ze
tCa8, tPe8 = Wt('cama', 392.72) - .2, Wt('petiscos.', 394.2) - .3
A_(L0(82) + .1, mastiga(6, .25), .5)                                      # comendo
A_(tCa8 + .3, whoosh(.3), .25); A_(tCa8 + .7, ploft(), .35)               # pula na cama nova
A_(tPe8 + .2, brilho(), .35)
for k_ in range(4): A_(Wt('os', 397.62) + .2 + k_ * .85, pisada(.5), .2)  # o elefante passa na rua
A_(L0(83) - .45, asas(.6), .4); A_(L0(83) + .1, thump() * .3, .3)         # o papagaio pousa na janela
A_(Wt('CALMA,', 404.77) - .2, slidew(.35, up=True), .2)
A_(GS['g_sono'] + .3, ronco(2.4), .5); A_(L1(85) - .8, ronco(2.4), .35)
A_(Wt('pelo', 413.64) + .4, chime(96), .15)                               # abre o olho (sorrisinho)

# ================= onomatopeias e baloes (audio/eventos.json) =================
n_ = int(1.25 * SR)
grade = lambda: mx(filt(noise(n_), lo=300, hi=3500) * (.6 + .4 * np.sin(2 * np.pi * 28 * T(1.25)[:n_])) * bell(n_) * .35, np.pad(clang(380, .5) * .3, (int(1.0 * SR), 0)))
POP = {'FUUUSH!': (fogo_sobe, .7), 'BAM!': (lambda: thump() * .6, .4), 'CLIC!': (lambda: mx(click(2600), np.pad(creak(.6, 260), (int(.15 * SR), 0))), .5),
       'CREEEC...': (grade, .6), 'NHAC!': (lambda: crunch(2), .8), 'ploft': (ploft, .35), 'SLURP!': (slurp, .55), 'CLANC!': (lambda: clang(700, 1.0), .5),
       'BUM!': (lambda: mx(hit(1.0), doorbang(1.0) * .7), .7), 'CATAPLOFT!': (lambda: mx(crash(1.4), boing(.5) * .5), .4), 'PLOFT!': (lambda: mx(ploft(), boing(.5) * .4), .5),
       'TOC TOC!': (lambda: knock(2), .4)}
DT = 1 / 24; miss = set()
for t, k, txt in EV:
    if k == 'pop':
        if txt not in POP: miss.add(txt); continue
        f, gg = POP[txt]; A_(t - DT, f(), gg)
    elif k == 'balao': A_(t - DT, pop(), .45); A_(t + .05, brilho(.5), .2)
print('sem som:', sorted(miss))
# zooms rapidos (PUNCH_EP nos arquivos das cenas): um whoosh curto que chega com o zoom; com tremor, um baque
PU = []
for f_ in sorted(os.listdir('engine')):
    if f_.startswith('cena'): PU += re.findall(r"\[wtt\('([^']+)', ([\d.]+)\)(?: - ([\d.]+))?, (?:'\w+'|null), [\d.]+, \{([^}]*)\}\]", open('engine/' + f_).read())
for w, near, dt_, o in PU:
    t = tau(wtt(w, float(near)) - float(dt_ or 0), True)
    A_(t - .2, whoosh(.24, up=True), .3 if 'push' not in o else .15)
    if 'sh:' in o: A_(t - .01, thump(), .35)
print('zooms com som:', len(PU))
# rebobinar: o comeco do episodio (voz, efeitos e trilha) de tras para a frente, acelerado, embaixo do narrador
e_ = int(GE['g_voo'] * SR); src = voice[:e_].astype(float) + mus[:e_] * .5 + fx[:e_] * .6
rw = rebobina(src, GE['g_voo'] / (TIT - tP2)); tr_ = np.arange(len(rw)) / SR; rw *= np.minimum(1, tr_ / .2) * np.clip((tr_[-1] - tr_) / .2, 0, 1)
A_(tP2, rw, .28)

# ================= ambiente (pelo cenario de cada corte) =================
CUTS = [(e[0], e[2].split(' ')[1] if ' ' in e[2] else '') for e in EV if e[1] == 'corte']
def tipo(p, t):
    if t >= GS['g_sono'] - .3: return 'noite'
    if not p: return 'nada'
    if p.startswith('ep_'):
        if t < GS['g_tit'] + .5: return 'epico'
        if GS['g_carga'] <= t < L0(67): return 'batalha'
        return 'tarde'
    if p.startswith(('ca_', 'caf_', 'ze_')): return 'casa'
    if p.startswith('bn_'): return 'banheiro'
    if p.startswith('bc_'): return 'beco'
    if p.startswith('pf_'): return 'hall'
    if p.startswith(('pr_', 'pt_')): return 'praca'
    return 'rua'
KR = 100
TIPOS = ['epico', 'batalha', 'tarde', 'casa', 'banheiro', 'beco', 'hall', 'praca', 'rua', 'noite', 'nada']
ENV = {k: np.zeros(int(DUR * KR) + KR, np.float32) for k in TIPOS}
for i, (t, p) in enumerate(CUTS):
    t1 = CUTS[i + 1][0] if i + 1 < len(CUTS) else DUR; ENV[tipo(p, t)][int(t * KR):int(t1 * KR)] = 1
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
bed('epico', fit(lambda d: (wind(d, 2.2), multidao(d, 8) * .25, city(d))))
bed('batalha', fit(lambda d: (wind(d, 1.4), multidao(d, 10, 1.2) * .3, city(d))))
bed('tarde', fit(lambda d: (wind(d, 1.0), birds(d) * .4, city(d) * .6)))
bed('casa', fit(lambda d: (room(d, .6), birds(d) * .25)))
bed('banheiro', fit(lambda d: (room(d, .8),)))
bed('beco', fit(lambda d: (wind(d, 1.6), city(d) * 1.4)))
bed('hall', fit(lambda d: (room(d, 1.0), city(d) * .5)))
bed('praca', fit(lambda d: (wind(d, .8), birds(d) * .5, murmurio(d, 5) * .35, city(d) * .6)))
bed('rua', fit(lambda d: (wind(d, .7), birds(d) * .6, city(d) * .8)))
bed('noite', fit(lambda d: (crickets(d) * .6, wind(d, .4))))
for t0 in np.arange(L0(24) - .2, GS['g_beco'], 2.7): A_(t0 + R.uniform(0, .8), drip(), .12)   # torneira pingando no banheiro

# ================= mistura: a musica abaixa embaixo da voz =================
k = int(.12 * SR); ve = np.convolve(np.abs(voice), np.ones(k) / k, mode='same'); duck = 1 - .55 * np.clip(ve / .05, 0, 1)
duck = np.convolve(duck, np.ones(int(.2 * SR)) / int(.2 * SR), mode='same').astype(np.float32)
GM, GF, GA = float(os.environ.get('GM', .33)), float(os.environ.get('GF', .62)), float(os.environ.get('GA', .9))   # trilha 15 LU e efeitos 8 LU abaixo da voz
fin = np.clip((DUR - np.arange(N) / SR) / 3.0, 0, 1).astype(np.float32)   # o fim: tudo some nos ultimos 3 s
mix = voice * 1.0 + (mus * GM * duck + fx * GF + amb * GA) * fin
i0, i1 = int(A0 * SR), int(A1 * SR); out = mix[i0:i1]
if os.environ.get('STEMS'):   # conferencia e Short: cada parte da mistura separada (voz, trilha, efeitos, ambiente)
    for nm, x in (('voz', voice), ('trilha', mus * GM * duck), ('efeitos', fx * GF), ('ambiente', amb * GA)): sf.write(f'audio/stem_{nm}.wav', x[i0:i1].astype(np.float32), SR)
pk = np.max(np.abs(out)); print('pico antes do limite %.2f' % pk); out = out / pk * .89 if pk > .89 else out
name = 'audio/mix_final.wav' if len(sys.argv) <= 2 else 'audio/mix_trecho.wav'
sf.write(name, out, SR, subtype='PCM_16'); print(name, '%.2f s' % ((i1 - i0) / SR))
