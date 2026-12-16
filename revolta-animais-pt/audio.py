# Som do episodio "365 Dias Sem Chuva": voz (com as pausas), trilha nordestina sintetizada (baiao, xote, viola e pife),
# efeitos e ambiente do sertao (vento, cigarras, grilos, chuva, trovao).
# Uso: /opt/zv/bin/python audio.py [inicio fim]   (tempo do episodio, em s; sem argumentos = episodio inteiro)
#      -> audio/mix_final.wav (ou audio/mix_trecho.wav com intervalo). O volume final (-14 LUFS) e feito no ffmpeg.
#      STEMS=1 grava tambem as partes separadas (audio/stem_*.wav), usadas pelo Short.
# Os efeitos das onomatopeias, das folhinhas de dia e os ambientes saem de audio/eventos.json (node tools/eventos.js:
# instante de cada texto na tela, de cada folhinha e de cada corte, com o cenario). Refaca o eventos.json sempre que
# mudar os planos.
import json, sys, os, re, numpy as np, soundfile as sf
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, 'tools')
from sfx import *
from sfx_ne import *
D = open('engine/data.js').read()
J = lambda k: json.loads(re.search(r'^const ' + k + r'=(.*);$', D, re.M).group(1))
GAPS, LINES, CAPW = J('GAPS'), J('LINES'), J('CAPW')
LT = lambda n: LINES[n][0]; LE = lambda n: LINES[n][1]
def tau(T, after=False): return T + sum(d for a, d, _ in GAPS if a < T or (after and a == T))   # tempo da voz -> episodio
GS, GD = {}, {}
off = 0
for a, d, g in GAPS: GS[g] = a + off; GD[g] = d; off += d   # mesma ordem do motor (main.js): pausas no mesmo instante ficam em fila
GE = {g: GS[g] + GD[g] for g in GS}
L0 = lambda n: tau(LT(n), True); L1 = lambda n: tau(LE(n))   # inicio e fim de cada fala no tempo do episodio
def wtt(w, near):
    n = lambda s: re.sub(r'[^a-z0-9]', '', s.lower().replace('é', 'e').replace('ê', 'e').replace('á', 'a').replace('ú', 'u').replace('ç', 'c').replace('ã', 'a').replace('í', 'i').replace('ó', 'o').replace('â', 'a').replace('õ', 'o'))
    c = [x for x in CAPW if n(x[0]) == n(w)]; return min(c, key=lambda x: abs(x[1] - near))[1] if c else near
W_ = lambda w, n: tau(wtt(w, (LT(n) + LE(n)) / 2), True)   # palavra da fala n, no tempo do episodio
v, sr = sf.read('audio/narracao.wav', dtype='float32'); assert sr == SR
if v.ndim > 1: v = v.mean(1)
DUR = len(v) / SR + sum(d for a, d, _ in GAPS); N = int(DUR * SR) + SR
A0, A1 = (float(sys.argv[1]), float(sys.argv[2])) if len(sys.argv) > 2 else (0, DUR)
EV = json.load(open('audio/eventos.json'))

# ================= voz: silencio nas pausas + tratamentos (TV, radio) + as vozes da previa =================
voice = np.zeros(N, np.float32); pos = 0; last = 0
for a, d, g in sorted(GAPS, key=lambda x: x[0]):
    i0, i1 = int(last * SR), int(a * SR); sg = v[i0:i1]; voice[pos:pos + len(sg)] = sg; pos += i1 - i0 + int(d * SR); last = a
sg = v[int(last * SR):]; voice[pos:pos + len(sg)] = sg
def treat(n, fn, pre=.05, post=.6):
    a, b = int((L0(n) - pre) * SR), int((L1(n) + post) * SR); x = voice[a:b].astype(float); y = fn(x); voice[a:b] = y[:b - a]
def tv(x): y = filt(x, lo=260, hi=4200, order=3) * 1.15; return reverb(y, .45, .18)[:len(x)]
def radio(x): y = filt(x, lo=420, hi=3000, order=3); y = np.tanh(y * 3.5) / 2.2; return y + static(len(x) / SR, .5)[:len(x)] * .05
treat(2, tv)          # a reporter do telejornal (Dia 1)
treat(136, radio)     # a noticia pelo radio (Dia 330)
# previa: cada corte com 'voz' leva a fala original daquele trecho (engine/abertura.js)
AB = open('engine/abertura.js').read()
TITLE_AT = float(re.search(r'const TITLE_AT = ([\d.]+)', AB).group(1))
COLD = [(float(a), r, l) for a, r, l in re.findall(r"^\s*\[([\d.]+),\s*\{ ref: ([^,]+),(.*)$", AB, re.M)]
for i, (a, r, l) in enumerate(COLD):
    m = re.search(r'LT\((\d+)\) - ([\d.]+)', r)
    if not m or 'voz: 1' not in l: continue
    b = COLD[i + 1][0] if i + 1 < len(COLD) else TITLE_AT; src = LT(int(m.group(1))) - float(m.group(2))
    seg = v[int(src * SR):int((src + b - a - .05) * SR)].copy(); f = int(.04 * SR); seg[:f] *= np.linspace(0, 1, f); seg[-f * 2:] *= np.linspace(1, 0, f * 2)
    add(voice, GS['g_cold'] + a, seg); print('previa: voz da fala', m.group(1), 'em', a)
from scipy.signal import butter, sosfilt
voice = sosfilt(butter(2, 70, 'highpass', fs=SR, output='sos'), voice).astype(np.float32)
mus = np.zeros(N, np.float32); fx = np.zeros(N, np.float32); amb = np.zeros(N, np.float32)

# ================= trilha: um tema por trecho, com entrada e saida suaves =================
def cue(fn, a, b, g=1.0, fi=.6, fo=1.2, **kw):
    if b <= a: return
    L = b - a + fo; buf = np.zeros(int((L + 3) * SR), np.float32); fn(buf, 0, L, g, **kw)
    n = len(buf); t = np.arange(n) / SR; e = np.minimum(1, t / max(fi, .01)) * np.clip((L - t) / fo, 0, 1)
    add(mus, a, buf * e)
def sting(t, s, g=1.0): add(mus, t, s, g)
def dcard(n): return GS['g_d%d' % n]   # inicio da folhinha do dia n
# (inicio, fim, tema, ganho, opcoes): no tempo do episodio
PLANO = [
    # previa e titulo
    (0, TITLE_AT - .2, tensao_seca, 1.0, {}),
    (TITLE_AT - .3, L0(0) + 1.0, tema, 1.0, {}),
    # DIA 1
    (L0(0) - .6, L0(2) - .2, sertao, .9, dict(maior=True)),
    (L0(2) - .3, L1(2) + .4, tensao_seca, .65, {}),
    (L1(2) + .2, L1(7) + .6, sertao, .6, dict(lead=False)),
    (L0(8) - .2, dcard(7), baiao, .8, dict(bpm=116)),
    # DIA 7
    (dcard(7) + .3, L1(13) + .3, tensao_seca, .55, {}),
    (L1(13) + .1, L1(19) + .4, baiao, .75, dict(bpm=124)),
    (L0(20) - .3, dcard(15), sertao, .7, {}),
    # DIA 15
    (dcard(15) + .3, L1(22) + .3, tensao_seca, .55, {}),
    (L1(22) + .1, L1(25) + .5, sertao, .55, dict(lead=False)),
    (L0(26) - .2, dcard(30), baiao, .75, dict(bpm=112)),
    # DIA 30
    (dcard(30) + .3, L0(31) - .2, tensao_seca, .6, {}),
    (L0(31) - .3, L1(35) + .6, sad, .9, {}),
    (L0(36) - .2, L1(38) + .4, baiao, .6, dict(bpm=108)),
    (L0(39) - .2, dcard(45), sertao, .8, {}),
    # DIA 45
    (dcard(45) + .3, L0(42) - .1, tensao_seca, .7, {}),
    (L0(42) - .2, L1(44) + .3, baiao, .6, dict(bpm=116)),
    (L0(45) - .1, dcard(60), tensao_seca, .9, {}),
    # DIA 60
    (dcard(60) + .3, L1(48) + .6, sertao, .9, {}),
    (L0(49) - .2, L1(51) + .4, baiao, .6, dict(bpm=104)),
    (L0(52) - .2, dcard(90), sertao, .9, {}),
    # DIA 90
    (dcard(90) + .3, L1(58) + .4, tensao_seca, .6, {}),
    (L0(59) - .3, L1(63) + .4, sertao, .8, {}),
    (L0(64) - .2, L1(68) + .5, baiao, .75, dict(bpm=120)),
    (L0(69) - .3, dcard(120), xote, .8, {}),
    # DIA 120
    (dcard(120) + .3, L0(71) - .1, xote, .9, {}),
    (L0(71) - .2, L1(75) + .4, baiao, .75, dict(bpm=122)),
    (L0(76) - .3, L1(81) + .5, xote, .7, dict(mel=False)),
    (L0(82) - .2, dcard(150), baiao, .7, dict(bpm=118)),
    # DIA 150
    (dcard(150) + .3, L0(85) - .1, xote, .9, {}),
    (L0(85) - .2, L1(88) + .4, baiao, .75, dict(bpm=128)),
    (L0(89) - .3, dcard(180), sertao, .8, dict(maior=True)),
    # DIA 180
    (dcard(180) + .3, L1(94) + .5, tensao_seca, .75, {}),
    (L0(95) - .3, dcard(210), sertao, .9, {}),
    # DIA 210
    (dcard(210) + .3, L1(99) + .4, sertao, .8, dict(lead=False)),
    (L0(100) - .2, L1(104) + .4, baiao, .6, dict(bpm=110)),
    (L0(105) - .3, GS['g_foto'], tensao_seca, .7, {}),
    (GS['g_foto'], dcard(240), sertao, .9, {}),
    # DIA 240
    (dcard(240) + .3, L1(112) + .6, tensao_seca, .85, {}),
    (L0(113) - .2, L1(117) + .5, baiao, .8, dict(bpm=132)),
    (L0(118) - .3, dcard(270), sertao, .8, {}),
    # DIA 270
    (dcard(270) + .3, dcard(300), xote, .75, {}),
    # DIA 300
    (dcard(300) + .3, L1(129) + .5, tensao_seca, .7, {}),
    (L0(130) - .3, dcard(330), sad, 1.0, {}),
    # DIA 330
    (dcard(330) + .3, L1(136) + .2, tensao_seca, .55, {}),
    (L0(137) - .15, L1(141) + .4, baiao, .8, dict(bpm=136)),
    (L0(142) - .2, dcard(364), baiao, .55, dict(bpm=120)),
    # DIA 364
    (dcard(364) + .3, dcard(365), noite, .9, {}),
    # DIA 365: suspense, os primeiros pingos, a chuva, o fim
    (dcard(365) + .3, GS['g_gotas'] + 1.0, tensao_seca, .7, {}),
    (L0(152) - .2, L1(155) + .4, tema, .9, {}),
    (L0(156) - .15, GE['g_chuva'] - 1.5, forro, 1.0, {}),
    (L0(157) - .1, L1(159) + .4, baiao, .5, dict(bpm=108)),
    (L0(160) - .5, DUR, tema, 1.15, {}),
]
for a, b, fn, g, kw in PLANO: cue(fn, a, b, g, **kw)
# piadas: um toque no fim da frase
sting(L1(17) + .05, sadtromb(), .4)                 # "Ele desistiu de viver!"
sting(L1(28) + .05, boing(), .35)                   # "...ja considero desperdicio!"
sting(L1(51) + .05, boing(), .35)                   # a picareta
sting(L1(68) + .05, fanfare_hit(), .3)              # "...viver sem cafe ja e pedir demais!"
sting(L1(75) + .05, boing(), .35)                   # "...ja estava sentado na janela!"
sting(L1(88) + .05, boing(), .35)                   # "...trabalhando menos!"
sting(L1(104) + .05, sadtromb(), .35)               # "E minha dignidade..."
sting(L1(115) + .05, stinger(), .45)                # "Acabou o cafe."
sting(L1(117) + .05, boing(), .35)                  # "Uma reuniao oficial?"
sting(L1(142) + .1, sadtromb(), .35)                # "aquilo parece algodao"
sting(L1(157) + .05, sadtromb(), .3)                # "Oxente... Ja acabou?"
sting(L1(161) + .1, tada(), .8)                     # a ultima piada do Seu Ze

# ================= efeitos =================
def nxt(t, kind, txt=None):   # primeiro evento depois de t
    c = [e[0] for e in EV if e[0] >= t - .01 and e[1] == kind and (txt is None or e[2] == txt)]; return c[0] if c else t
# previa: whoosh e impacto em cada corte; o titulo
add(fx, 0, riser(1.5), .4)
for e in EV:
    if e[1] == 'corte' and .05 < e[0] < GS['g_cold'] + TITLE_AT - .05: add(fx, e[0] - .12, whoosh(.3, up=True), .45); add(fx, e[0], hit(.8), .4)
add(fx, GS['g_cold'] + TITLE_AT, hit(1.4), .9); add(fx, GS['g_cold'] + TITLE_AT, cymbal(1.8), .6)
# Dia 1: o ventilador do quarto, o galo, a TV
add(fx, GS['g_acorda'] + .1, galo(), .5)
add(fx, GS['g_volume'] + .1, tv_liga(), .5)
for t0 in np.arange(L0(2) - .2, L1(2), 2.2): add(fx, t0, static(2.2, .4), .04)   # chiado da TV velha
# Dia 7: o ventilador do Seu Ze chacoalhando e parando
add(fx, GS['g_vent'], ventilador(GD['g_vent'] + 1.0), .9)
add(fx, L1(15) + .1, clang(700, .5), .4)
# Dia 7: a escada e a caixa d'agua
add(fx, GS['g_caixa'] + .1, creak(.7, 230), .4); add(fx, GS['g_caixa'] + .9, drip(), .5)
# Dia 15: o carro de som (motor e a vinheta no alto-falante)
CS = dcard(15); CS1 = L0(22) + 4.1
ce = engine(CS1 - CS); ce *= np.linspace(.3, 1, len(ce)) * np.clip((CS1 - CS - np.arange(len(ce)) / SR) / 1.5, 0, 1); add(amb, CS, ce, .22)
jingle = np.zeros(int((CS1 - CS) * SR) + SR, np.float32)
for k, m in enumerate([72, 76, 79, 76, 72, None, 74, 77, 81, 77, 74, None] * 4):
    if m and k * .32 < CS1 - CS - .5: add(jingle, k * .32, sanfona(m, .3), .5)
add(amb, CS, radio(jingle), .35)
add(fx, GS['g_zeporta'] + .05, creak(.8, 190), .35)
add(fx, GS['g_copo'] + .2, agua(1.3), .5); add(fx, GS['g_copo'] + 1.5, xicara(), .3)
# Dia 30: Gabriel chega em casa
add(fx, GS['g_chega30'] + .2, creak(.9, 160), .35); add(fx, GS['g_chega30'] + .5, passos_terra(4, .55, .9), .35)
# Dia 45: o caminhao-pipa (motor ligado durante a fila) e o povo na fila
P0, P1 = dcard(45), dcard(60)
add(amb, P0, engine(L1(46) - P0 + 1.0), .12)
for t0 in np.arange(P0 + .5, L1(46), 10): add(amb, t0, murmurio(min(10.5, L1(46) - t0 + .5)), .9)
add(amb, GS['g_agita'], murmurio(GD['g_agita'] + 1.0, 10), 1.8)
# Dia 60: o acude (vento forte, o silencio)
add(fx, GS['g_vento60'], wind(GD['g_vento60'] + 1.0, 4.0), 1.0)
# Dia 90: o radio do Seu Ze tocando baiao baixinho, em casa
R0, R1 = L0(64) - .5, dcard(120) - .3
rb = np.zeros(int((R1 - R0 + 2) * SR), np.float32); baiao(rb, 0, R1 - R0, 1.0, bpm=112)
add(amb, R0, radio(rb[:int((R1 - R0) * SR)]) * np.minimum(1, np.arange(int((R1 - R0) * SR)) / SR / .5), .16)
# Dia 120: a estrada e a chegada
for g_, k_ in (('g_estrada', 4), ('g_chegada', 5)): add(fx, GS[g_] + .1, passos_terra(k_ * 2, .26, 1.0), .35)
for t0 in np.arange(L0(70) + .5, L1(75), 3.0): add(fx, t0, passos_terra(6, .5, 1.0), .22)
add(amb, GS['g_chegada'], murmurio(L1(83) - GS['g_chegada'], 5), .45)
# Dia 150 e 270: a rega (pingos)
for g_ in ('g_ri150',):
    for t0 in np.arange(GS[g_] + .2, GE[g_], .4): add(fx, t0, drip(), .25)
# Dia 180 e 240: o balde descendo no poco
add(fx, GS['g_corda'] + .1, rope(GD['g_corda']), .4); add(fx, GS['g_corda'] + 1.9, splash_poco(), .5)
add(fx, L0(109) - .1, rope(3.0), .35); add(fx, L0(109) - .15 + 2.1, splash_poco(), .45)
# Dia 210: a cidade vazia (vento forte; uma folha de zinco batendo ao longe) e a foto tirada da parede
for t0 in (GS['g_cidade'] + .6, L0(105) + 2.5): add(fx, t0, clang(180, 1.0), .08)
for t0 in np.arange(L0(99) + .5, L1(104), 3.0): add(fx, t0, passos_terra(6, .5, 1.0), .2)
add(fx, GS['g_foto'] + .2, passos_terra(3, .45, .9), .3); add(fx, GS['g_foto'] + 2.0, creak(.35, 320), .3)
# Dia 240: a carroca indo embora; o Seu Ze entra correndo; o cafe
add(fx, GS['g_carroca'], rodas(GD['g_carroca'] + 2.5), .7)
add(fx, L0(109) + 3.6, rodas(L1(112) - L0(109) - 3.6), .3)
add(fx, L0(113) - .7, steps(6, .14), .45); add(fx, L0(114), xicara(), .35)
add(fx, GS['g_senta240'] + .3, creak(.5, 140), .3)
# Dia 300: Antonio parte com a mochila
add(fx, GS['g_casa300'] + .1, passos_terra(5, .5, 1.05), .35)
# Dia 330: o radio (sintonia, chiado durante a noticia); Gabriel corre; os dois saem
add(fx, L0(135) + 2.0, radio_sintonia(1.3), .4); add(amb, L0(136) - .3, static(L1(136) - L0(136) + .8, .6), .2)
add(fx, GS['g_corre'], steps(5, .15), .5); add(fx, L0(137) - .3, creak(.4, 200), .3)
add(fx, GS['g_saem'] + .1, passos_terra(6, .3, 1.0), .4)
add(fx, W_('Como', 138) + .3, thump(), .5)   # o pulo do Seu Ze
# Dia 365: a porta, os raios e trovoes, os primeiros pingos, a mao na chuva
add(fx, dcard(365) + 2.4 + .2, creak(.8, 210), .35)
RAIO = [GS['g_trovao'] + .45, GS['g_trovao'] + 1.55]
add(fx, RAIO[0] + .35, trovao(5.5, 0), .9); add(fx, RAIO[1] + .25, trovao(4.5, 1), .75)
add(fx, dcard(365) + 1.0, trovao(4.0, 2) * .4, .5)   # trovao longe, antes de tudo
for i, t0 in enumerate(np.sort(rng.uniform(GS['g_gotas'] + .2, GE['g_gotas'] - .2, 9))): add(fx, t0, pingo_seco(i), .5)
for t0 in np.arange(GS['g_mao365'] + .2, GE['g_mao365'], .3): add(fx, t0, pingo_seco(3), .35)
add(fx, GS['g_chuva'] + 2.0, trovao(5.0, 3), .5)
add(fx, L0(156) - .6, steps(6, .14), .4)   # o Seu Ze chega correndo

# ================= onomatopeias e folhinhas de dia (audio/eventos.json) =================
POP = {'FSSSS!': (lambda: chiado_quente(1.0), .6), 'BI-BIII!': (lambda: mx(horn(.25), np.pad(horn(.5), (int(.3 * SR), 0))), .5),
       'TOC! TOC!': (lambda: mx(picareta(), np.pad(picareta(), (int(.42 * SR), 0))), .7), '?': (pop, .35)}
DT = 1 / 24
miss = set()
for t, k, txt in EV:
    if k == 'pop':
        if txt not in POP: miss.add(txt); continue
        f, g = POP[txt]; add(fx, t - DT, f(), g)
    elif k == 'dia':   # a folhinha: sobe, arranca a folha de ontem, o numero estala, a caneta faz o circulo, e sai
        s = t - DT; n_ = int(txt); d_ = GD.get('g_d%d' % n_, 2.4)
        add(fx, s + .02, whoosh(.4), .5); add(fx, s + .08, rip(.4), .45); add(fx, s + .33, pop(), .55)
        add(fx, s + .55, caneta(.42), .9); add(fx, s + max(.9, (d_ if n_ != 365 else 2.4) - .4), whoosh(.45), .3)
print('sem som:', sorted(miss))
# zooms rapidos das piadas (PUNCH_SECA em engine/parte5.js): um whoosh curto que chega junto com o zoom
PU = re.findall(r"^\s*\[wtt\('([^']+)', ([\d.]+)\)(?: - ([\d.]+))?, [^\n]*?\{([^}]*)\}\],", open('engine/parte5.js').read(), re.M)
for w, near, dt_, o in PU:
    T0 = wtt(w, float(near)) - float(dt_ or 0); t = tau(T0, True)
    add(fx, t - .2, whoosh(.24, up=True), .3 if 'push' not in o else .15)
    if 'sh:' in o: add(fx, t - .01, thump(), .35)
print('zooms com som:', len(PU))

# ================= ambiente (pelo cenario de cada corte) =================
CUTS = [(e[0], e[2].split(' ')[1] if ' ' in e[2] else '') for e in EV if e[1] == 'corte']
def tipo(p, t):
    if not p: return 'ext'
    if p.startswith('l4_'): return 'pos' if t > GE['g_chuva'] - 2.5 else 'nublado'
    if p.startswith('l3_'): return 'noite' if t >= GS['g_noite'] - .5 else 'tarde'
    if any(k in p for k in ('_quarto', '_sala', '_coz', '_casaze', '_int', '_merc')): return 'dentro'
    if 'acude' in p or p.startswith('c3_') or 'est' in p[3:6]: return 'vento'
    return 'ext'
KR = 100   # envelopes a 100 Hz
TIPOS = ['ext', 'dentro', 'vento', 'tarde', 'noite', 'nublado', 'pos']
ENV = {k: np.zeros(int(DUR * KR) + KR, np.float32) for k in TIPOS}
for i, (t, p) in enumerate(CUTS):
    t1 = CUTS[i + 1][0] if i + 1 < len(CUTS) else DUR; ENV[tipo(p, t)][int(t * KR):int(t1 * KR)] = 1
ENV['ext'][:int(GS['g_cold'] * KR + TITLE_AT * KR)] *= .5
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
bed('ext', lambda d: wind(d) + cigarra(d, rng.uniform(0, 6)))
bed('dentro', lambda d: wind(d, .35) + cigarra(d, rng.uniform(0, 6)) * .25)
bed('vento', lambda d: wind(d, 2.6) + cigarra(d) * .3)
bed('tarde', lambda d: wind(d, .7) + cigarra(d) * .35 + crickets(d) * .15)
bed('noite', lambda d: crickets(d) * .55 + wind(d, .5))
bed('nublado', lambda d: wind(d, 1.8))
bed('pos', lambda d: passarinhos(d) + wind(d, .5), 1.3)
# a chuva: intensidade que segue a tela (parte5.js: .18 na fala 154 ate a forte do g_chuva, que para)
RK = [(GS['g_gotas'] + GD['g_gotas'] * .6, 0), (L0(154) - .2, .25), (L0(155), .45), (L0(156), .6), (GS['g_chuva'], .55), (GS['g_chuva'] + 3.5, 1.0),
      (GS['g_chuva'] + 6.5, 1.0), (GS['g_chuva'] + 9.8, 0.0), (L0(157) + 1.2, 0)]
t, k = RK[0][0], 0
while t < RK[-1][0]:
    d = min(20, RK[-1][0] - t + .5); x = chuva(d, k); tt = t + np.arange(len(x)) / SR
    add(amb, t, x * np.interp(tt, [a for a, _ in RK], [b for _, b in RK]), 1.0); t += d; k += 1

# ================= mistura: a musica abaixa embaixo da voz =================
k = int(.12 * SR); ve = np.convolve(np.abs(voice), np.ones(k) / k, mode='same'); duck = 1 - .55 * np.clip(ve / .05, 0, 1)
duck = np.convolve(duck, np.ones(int(.2 * SR)) / int(.2 * SR), mode='same').astype(np.float32)
GM, GF, GA = float(os.environ.get('GM', .33)), float(os.environ.get('GF', .62)), float(os.environ.get('GA', .6))   # trilha 15 LU e efeitos 8 LU abaixo da voz, como no supermercado
fin = np.clip((DUR - np.arange(N) / SR) / 4.0, 0, 1).astype(np.float32)   # o fim: tudo some devagar nos ultimos 4 s
mix = voice * 1.0 + (mus * GM * duck + fx * GF + amb * GA) * fin
i0, i1 = int(A0 * SR), int(A1 * SR); out = mix[i0:i1]
if os.environ.get('STEMS'):   # conferencia e Short: cada parte da mistura separada (voz, trilha, efeitos, ambiente)
    for nm, x in (('voz', voice), ('trilha', mus * GM * duck), ('efeitos', fx * GF), ('ambiente', amb * GA)): sf.write(f'audio/stem_{nm}.wav', x[i0:i1].astype(np.float32), SR)
pk = np.max(np.abs(out)); print('pico antes do limite %.2f' % pk); out = out / pk * .89 if pk > .89 else out
name = 'audio/mix_final.wav' if len(sys.argv) <= 2 else 'audio/mix_trecho.wav'
sf.write(name, out, SR, subtype='PCM_16'); print(name, '%.2f s' % ((i1 - i0) / SR))
