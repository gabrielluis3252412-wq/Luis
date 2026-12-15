# Som do episodio: voz (com as pausas), trilha original sintetizada, efeitos de comedia e ambiente.
# Uso: /opt/zv/bin/python audio.py [inicio fim]   (tempo do episodio, em s; sem argumentos = episodio inteiro)
#      -> audio/mix_final.wav (ou audio/mix_trecho.wav com intervalo). O volume final (-14 LUFS) e feito no ffmpeg.
#      Com o corte.json, tambem audio/mix_corte.wav: o som da versao publicada, sem o trecho cortado. O mix_final.wav
#      continua no tempo do episodio inteiro, porque o Short (tools/short_audio.py) usa esse tempo.
# Os efeitos das onomatopeias saem de audio/eventos.json (node tools/eventos.js: instante de cada texto na tela,
# de cada carimbo de dia e de cada corte). Refaca o eventos.json sempre que mudar os planos.
import json, sys, os, re, numpy as np, soundfile as sf
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, 'tools')
from sfx import *
D = open('engine/data.js').read()
J = lambda k: json.loads(re.search(r'^const ' + k + r'=(.*);$', D, re.M).group(1))
GAPS, LINES, CAPW = J('GAPS'), J('LINES'), J('CAPW')
LT = lambda n: LINES[n][0]; LE = lambda n: LINES[n][1]
def tau(T, after=False): return T + sum(d for a, d, _ in GAPS if a < T or (after and a == T))   # tempo da voz -> episodio
GS = {g: tau(a) for a, d, g in GAPS}; GD = {g: d for a, d, g in GAPS}; GE = {g: GS[g] + GD[g] for g in GS}
L0 = lambda n: tau(LT(n), True); L1 = lambda n: tau(LE(n))   # inicio e fim de cada fala no tempo do episodio
def wtt(w, near):
    n = lambda s: re.sub(r'[^a-z0-9]', '', s.lower().replace('é', 'e').replace('ê', 'e').replace('á', 'a').replace('ú', 'u').replace('ç', 'c').replace('ã', 'a').replace('í', 'i').replace('ó', 'o'))
    c = [x for x in CAPW if n(x[0]) == n(w)]; return min(c, key=lambda x: abs(x[1] - near))[1] if c else near
W_ = lambda w, n: tau(wtt(w, (LT(n) + LE(n)) / 2), True)   # palavra da fala n, no tempo do episodio
v, sr = sf.read('audio/narracao.wav'); assert sr == SR
DUR = len(v) / SR + sum(d for a, d, _ in GAPS); N = int(DUR * SR) + SR
A0, A1 = (float(sys.argv[1]), float(sys.argv[2])) if len(sys.argv) > 2 else (0, DUR)
EV = json.load(open('audio/eventos.json'))
CORTE = json.load(open('corte.json')) if os.path.exists('corte.json') else None   # trecho tirado da versao publicada
CA, CB = (CORTE['quadros'][0] / CORTE['fps'], CORTE['quadros'][1] / CORTE['fps']) if CORTE else (None, None)

# ================= voz: silencio nas pausas + tratamentos (radio, abafado, de longe, mascara) =================
voice = np.zeros(N, np.float32); pos = 0; last = 0
for a, d, g in sorted(GAPS):
    i0, i1 = int(last * SR), int(a * SR); sg = v[i0:i1]; voice[pos:pos + len(sg)] = sg; pos += i1 - i0 + int(d * SR); last = a
sg = v[int(last * SR):]; voice[pos:pos + len(sg)] = sg
# o beijo do jantar (g_beijo) repete as falas 0 e 1 da abertura
seg = v[int(.3 * SR):int(8.11 * SR)]; i = int((GS['g_beijo'] + .2) * SR); voice[i:i + len(seg)] += seg
def treat(n, fn, pre=.05, post=.6):
    a, b = int((L0(n) - pre) * SR), int((L1(n) + post) * SR); x = voice[a:b].copy(); y = fn(x); voice[a:b] = y[:b - a]
def radio(x): y = filt(x, lo=420, hi=3000, order=3); y = np.tanh(y * 3.5) / 2.2; return y + static(len(x) / SR, .5)[:len(x)] * .05
def muffle(x): return reverb(filt(x, hi=900, order=3) * 1.25, .5, .3)[:len(x)]
def far(x): return reverb(filt(x, hi=2400) * .7, 1.2, .4)[:len(x)]
def corridor(x): return reverb(x, .9, .22)[:len(x)]
def mask(x): return filt(x, lo=180, hi=3600) * 1.08
for n in (98, 150): treat(n, radio)
for n in (86, 125): treat(n, muffle)
treat(118, far)
for n in (119, 120): treat(n, corridor)
for n in (160, 163): treat(n, mask)
from scipy.signal import butter, sosfilt
voice = sosfilt(butter(2, 70, 'highpass', fs=SR, output='sos'), voice).astype(np.float32)   # corta o grave (em fluxo: pouca memoria)
mus = np.zeros(N, np.float32); fx = np.zeros(N, np.float32); amb = np.zeros(N, np.float32)

# ================= trilha: um tema por trecho, com entrada e saida suaves =================
def cue(fn, a, b, g=1.0, fi=.25, fo=.8, **kw):
    if b <= a: return
    L = b - a + fo; buf = np.zeros(int((L + 3) * SR)); fn(buf, 0, L, g, **kw)
    n = len(buf); t = np.arange(n) / SR; e = np.minimum(1, t / max(fi, .01)) * np.clip((L - t) / fo, 0, 1)
    add(mus, a, buf * e)
def sting(t, s, g=1.0): add(mus, t, s, g)
DIA = [e[0] for e in EV if e[1] == 'dia']
def nxt(t, kind, txt=None):   # primeiro evento depois de t
    c = [e[0] for e in EV if e[0] >= t - .01 and e[1] == kind and (txt is None or e[2] == txt)]; return c[0] if c else t

# --- abertura (flash-forward), jantar, titulo
add(fx, 0, riser(GE['g_cold'] + .1), .5)
for e in EV:
    if e[1] == 'corte' and e[0] < GE['g_cold'] + .05: add(fx, e[0] - .12, whoosh(.3, up=True), .45); add(fx, e[0], hit(.8), .4)
cue(romance, GE['g_cold'], L0(1) - .15, 1.0, fo=.15)
add(fx, L0(1) - .25, scratch(), .9); sting(L1(1) + .05, boing(), .7)
add(fx, GS['g_black'] + .4, whoosh(.6), .3)
cue(tension, L0(2) - .2, GS['g_title'], 1.0, fo=.1); add(fx, GS['g_title'] - 1.8, riser(1.8), .5)
add(fx, GS['g_title'], hit(1.4), 1.0); add(fx, GS['g_title'], cymbal(1.6), .8)
# --- Itham em casa, o telefonema, o quarto do Gustavo
cue(comedy, CB if CORTE else GS['g_title'] + .15, L0(5) - .1, .9, fi=.1 if CORTE else .25)   # com o corte, a musica comeca na cozinha
cue(romance, L0(5) - .1, L1(9) + .3, 1.0)
sting(L1(9) + .1, boing(), .5)
cue(villain, GS['g_enquanto'], GS['g_trovao'], 1.0)
add(fx, GS['g_trovao'], thunder(2.0), .5); add(fx, GS['g_trovao'], spray(1.1), .6)
add(fx, GS['g_trovao'] + 1.4, whoosh(.5), .35); add(fx, GS['g_trovao'] + 2.2, squeak(.3, False), .35)
add(fx, GS['g_trovao'] + 3.0, engine(1.4, rev=.5), .5); add(fx, GS['g_trovao'] + 3.8, squeak(.4, False), .45)
# --- o carro na porta, a avenida, o mercado
cue(comedy, GS['g_trovao'] + 1.4, W_('terrível', 18) - .1, .8, bpm=120)
add(amb, GS['g_trovao'] + 3.2, engine(GS['g_carro'] - GS['g_trovao'] - 3.2 + 1.0), .18)
add(fx, GS['g_carro'] + .15, bark(), .6); add(fx, GS['g_carro'] + .85, thump(), .5)
add(fx, GS['g_carro'] + .95, engine(1.6, rev=1.0), .7); add(fx, GS['g_carro'] + 1.8 + .9, whoosh(.7), .45)
add(fx, GS['g_carro'] + 1.8, steps(10, .14), .3)
add(amb, GS['g_carro'] + 4.0, engine(L0(18) + 5.2 - GS['g_carro'] - 4.0), .25)
sting(W_('terrível', 18), stinger(), .8)
# --- o ataque e a porta
cue(tension, W_('terrível', 18) + .4, GS['g_porta'] + 1.1, 1.1, bpm=126)
for k, t0 in enumerate(np.arange(GS['g_ataque'] + .3, GS['g_porta'], 1.7)): add(amb, t0, growl(1.4, .85 + .1 * (k % 3)), .3)
for t0 in np.arange(L0(19) + .5, GS['g_porta'], 1.9): add(fx, t0, glassbang(), .35)
# --- dentro do mercado: Seu Ze e as noticias
cue(tension, GE['g_porta'] + .3, GS['g_zoom26'], .55, bpm=88)
add(fx, GS['g_zoom26'] - .1, whoosh(.3, up=True), .6); add(fx, GS['g_zoom26'] + .2, hit(), .6)
add(fx, GS['g_assobio'] + .05, whistle(), .8)
cue(comedy, GS['g_assobio'] + .1, L1(30) + .4, .7)
cue(villain, L0(31) - .1, GS['g_bob32'], 1.0)
add(fx, GS['g_bob32'] + .2, dogrowl(.8), .45)
cue(comedy, L0(34) - .1, GS['g_dia1'], .7)
# --- Dia 1
cue(comedy, GS['g_dia1'] + .42, L0(43) - .3, 1.0)
for k, T0 in enumerate(np.arange(LT(35) + 1.5, LE(42), 6.5)): add(amb, tau(T0), growl(1.8, .8 + .1 * (k % 3)), .07)   # zumbis la fora
add(fx, W_('vacina', 37) + .02, pop(), .45); add(fx, L0(39) + .15, gulp(), .5)
CEM = W_('CEM', 41); add(fx, CEM - .26, whoosh(.28, up=True), .7); add(fx, CEM - .02, hit(), .85)
INF = W_('infectados', 42); add(fx, INF + .2, glassbang(), 1.0); add(fx, INF + .25, growl(1.4, 1.1), .25)
cue(romance, L0(43) - .2, GS['g_scratch'], 1.0, fo=.05)
for t0 in np.arange(L0(43) + .4, GS['g_scratch'], 1.35): add(fx, t0, chime(84 + int(t0 * 7) % 5), .12)
add(fx, GS['g_scratch'], scratch(), .9)
add(fx, GS['g_fim44'] + .1, crickets(1.6), .35)
cue(comedy, L0(45) - .1, GS['g_montagem'], .7)
cue(chase, GS['g_montagem'], GE['g_montagem'], .9, bpm=150)
for dt_ in (.12, .3): add(fx, GS['g_montagem'] + dt_, hammer(), .5)
cue(comedy, L0(46) - .1, L1(47) - 2.2, .8)
cue(sad, L1(47) - 2.2, GS['g_susto'], 1.2, fo=.1)
# --- Dia 3: o cafe da manha
cue(romance, nxt(GS['g_susto'], 'dia') + 1.3, GS['g_grilo'], 1.0)
add(fx, L1(51) + .02, boing(), .35)
add(fx, GS['g_grilo'], crickets(GD['g_grilo']), .5)
cue(comedy, L0(53) - .1, GS['g_compara'], .6)
cue(comedy, GS['g_compara'], nxt(GS['g_compara'], 'dia') - .1, .8, bpm=132)
# --- Dia 10: a nova ameaca (noite)
cue(tension, nxt(GS['g_compara'], 'dia') + 1.2, L0(59), .6, bpm=84)
add(fx, L0(59) + .3, harp(84, 1.4), .3)
cue(romance, L0(59), L1(59) + .3, .9, fo=.3)
cue(chase, L0(60), GE['g_deposito'], .9, bpm=160)
cue(comedy, L0(61) - .1, GS['g_bolacha'], .7)
add(fx, GS['g_bolacha'] + .5, crunch(3), .4)
cue(sad, GS['g_bolacha'] + .2, GS['g_dia20'], 1.2, fo=.2)
# --- Dia 20: o jantar romantico
cue(romance, nxt(GS['g_dia20'], 'dia') + 1.6, GS['g_olhar'], 1.1)
add(fx, GS['g_olhar'] + .1, crickets(1.0), .35)
cue(romance, GE['g_olhar'], GS['g_bob20'], .8)
cue(chase, GS['g_bob20'] + .3, L1(76) + .2, .7, bpm=150)
cue(romance, GS['g_beijo'] + .1, GS['g_beijo'] + LT(1) - .3, 1.1, fo=.1)
add(fx, GS['g_beijo'] + LT(1) - .35, scratch(), .85)
cue(serenade, GS['g_beijo'] + 11.8, GS['g_beijo'] + 13.8, 1.1, fo=.1)
cue(comedy, GS['g_beijo'] + 13.8, GE['g_beijo'] + .2, .8, bpm=124)
# --- Dia 35: Seu Ze desaparece
cue(comedy, L0(77) - .1, L0(82) - .2, .45)
cue(villain, L0(82) - .2, L1(83) + .5, .9)
add(fx, GS['g_relogio'] + .1, tick(5, .45), .6)
cue(villain, L0(85) - .2, GS['g_busca'], .8)
cue(tension, GS['g_busca'], GS['g_abre'] + .2, .75, bpm=96)
add(fx, GS['g_abre'] + .05, creak(1.1, 150), .6)
sting(L0(88) + .2, mx(strings(40, 2.5), clar(71, .5), np.pad(clar(70, .5), (int(.5 * SR), 0))), .5)
cue(villain, L1(88) - .3, nxt(GS['g_bob35'], 'dia') - .1, .9, fo=.2)
# --- Dia 50
cue(sad, nxt(GS['g_bob35'], 'dia') + 1.8, L0(90) - .1, 1.3)
cue(comedy, L0(90) - .1, GS['g_noite50'], .6)
cue(lullaby, GS['g_noite50'], L0(95), 1.2, fo=.5)
cue(villain, L0(95) - .1, GS['g_dia65'], 1.0, bpm=80)
# --- Dia 65: o radio
cue(comedy, nxt(GS['g_dia65'], 'dia') + 2.0, L0(98) - .2, .7, fo=.3)
add(amb, L0(98) - .3, static(L1(98) - L0(98) + .6), .25)
add(fx, L1(98) + .1, fanfare_hit(), .4)
cue(comedy, L0(99) - .1, L0(100) - .1, .7, fo=.2)
sting(L0(100) + .3, sadtromb(), .45)
cue(comedy, L0(102), L1(102) + .3, .6)
cue(villain, L0(103) - .2, GS['g_corda'] + 1.6, 1.0)
add(fx, GS['g_corda'] + .3, tape(.8), .35); add(fx, GS['g_corda'] + .5, rope(.6), .4)
# --- Dia 75: a prisao
cue(sad, L0(104) - .1, GS['g_silencio'], .9)
add(fx, GS['g_silencio'] + .2, heartbeat(2, 60), .35)
cue(sad, L0(109) - .1, W_('absurda', 109), 1.2, fo=.1)
sting(W_('absurda', 109) + .35, stinger(), .55)
cue(villain, L0(110) - .1, GS['g_leva'] + .3, 1.0, bpm=100)
cue(tension, GS['g_leva'], GS['g_3s'], .6, bpm=80)
cue(chase, L0(119) - .1, L1(121) + .3, .7, bpm=170)
cue(villain, GS['g_volta'] + .2, L1(124) + .5, .9)
add(fx, GS['g_vassoura'] + 1.3, thump(), .6)
# --- Dia 85
cue(romance, nxt(GS['g_dia85'], 'dia') + 1.8, GS['g_afrouxa'], .9)
add(fx, GS['g_afrouxa'] + .3, rope(.6), .45)
cue(romance, L0(130) - .1, GS['g_saltita'], .9)
cue(comedy, GS['g_saltita'], L0(134) - .2, 1.0, bpm=138)
cue(villain, GS['g_solta'] + 1.3, GS['g_espiao'], 1.0, bpm=100)
add(fx, GS['g_solta'] + .2, rope(.5), .45)
cue(villain, GS['g_espiao'], L0(137) - .1, 1.0, bpm=126)
add(fx, GS['g_espiao'] + .1, steps(8, .4, .7), .2)
cue(chase, L0(140) - .1, nxt(GS['g_perseguicao'], 'pop', 'CRAAASH!!') - .05, 1.0, fo=.05)
for t0 in np.arange(GS['g_perseguicao'], nxt(GS['g_perseguicao'], 'pop', 'CRAAASH!!'), .7): add(fx, t0, steps(4, .14), .35)
Z85 = [e[0] for e in EV if e[1] == 'pop' and e[2] == '!' and GS['g_perseguicao'] < e[0] < L0(141)]
if Z85: sting(Z85[0], stinger(), .8)
cue(tension, L0(141) - .2, GE['g_barricada85'] - 1.2, 1.0, bpm=132)
for k, t0 in enumerate(np.arange(L0(141), GE['g_barricada85'] - 1.5, 2.1)): add(amb, t0, growl(1.6, .8 + .1 * (k % 3)), .3)
def scrape(d):   # prateleira arrastada no piso
    n = int(d * SR); t = T(d); return norm(filt(noise(n), lo=200, hi=1800) * (.6 + .4 * np.sin(2 * np.pi * 11 * t)) * bell(n) ** .3 + osc(95 + 10 * np.sin(2 * np.pi * 3 * t), d, 'saw') * .1, .6)
add(fx, GS['g_barricada85'] + 1.0, scrape(3.5), .55)
# --- Dia 95
cue(comedy, nxt(L0(144) - 1, 'dia') + 1.6, L0(145) - .2, .6, bpm=108)
add(fx, L0(144) + 3.0, scrape(.8), .3)
cue(comedy, L0(145) - .2, GS['g_barata'], .45, bpm=108)
add(fx, GS['g_barata'] + .2, skitter(1.0), .6)
add(amb, L0(150) - .2, static(L1(150) - L0(150) + .5), .25)
add(fx, L0(151) - .05, fanfare_hit(), .55)
cue(sad, L0(152) - .1, GS['g_bobcirc'], 1.3, fo=.1)
cue(chase, GS['g_bobcirc'], GS['g_bobcirc'] + 1.6, .9, fo=.1)
for t0 in (GS['g_bobcirc'] + .2, GS['g_bobcirc'] + .9): add(fx, t0, barks(2, .2), .5)
# --- Dia 100: sirenes, a novela, o resgate
add(amb, GS['g_bobcirc'] + 1.6, siren(GE['g_arromba'] - GS['g_bobcirc'] - 1.6 + .5), .09)
cue(comedy, GS['g_bobcirc'] + 1.7, L0(154) - .1, .7, bpm=126)
cue(novela, L0(154) - .1, L1(156) + .2, 1.4, fo=.2)
sting(L1(157) + .05, dundun(), .7)
cue(novela, L0(158) - .1, L1(158) + .3, 1.2, fo=.3)
add(fx, L1(159) - .1, scratch(), .6)
for dt_ in (0, .333, .667): add(fx, GS['g_arromba'] + dt_, doorbang(), .7)   # os BAM! do arrombamento (fora do eventos.json)
cue(triumph, GS['g_arromba'] + .9, L1(163) + .5, 1.4)
cue(comedy, GS['g_bobze'], L0(165) - .1, .7)
cue(triumph, L0(165) - .1, W_('mas', 165) - .1, 1.1, fo=.3)
cue(villain, W_('mas', 165) - .1, GS['g_cortina'] + 1.0, .9)
add(fx, GS['g_cortina'] + 1.15, kiss(), .6); cue(romance, GS['g_cortina'] + 1.0, GS['g_cortina'] + 1.9, .9, fo=.2)
add(fx, GS['g_cortina'] + 1.95, whoosh(.5), .55)
cue(comedy, L0(166) + .3, GS['g_fim'] + 1.1, .8, fo=.1)
add(fx, GS['g_fim'] + .1, whoosh(.3, up=True), .4)
sting(GS['g_fim'] + 1.1, tada(), .9)
cue(comedy, GS['g_fim'] + 1.6, DUR, .7, fo=1.2)

# ================= efeitos das onomatopeias e dos carimbos de dia (audio/eventos.json) =================
POP = {
    'TOSSE...': (lambda: cough(2), .5), 'SHHHHLIP!': (lambda: squeak(.4), .6), 'plic.': (drip, .5),
    'TRIM TRIM!': (lambda: ring(1.6), .55), 'COF! COF!': (lambda: cough(2, 1.2), .6), 'IÓÓÓN IÓÓÓN': (lambda: wail(2.2), .5, -.3),
    'BIP!': (horn, .6), 'AAAH!': (stinger, .5), 'CRASH!': (crash, .8), 'PLAFT!': (doorbang, 1.0), 'CREEEC...': (lambda: creak(1.2), .6),
    'AU! AU! AU!': (lambda: barks(3), .7), 'AU! AU!': (lambda: barks(2), .7), 'AU!': (bark, .8),
    'AI! MEUS OLHOS!': (boing, .5), 'GRRR!': (lambda: dogrowl(.9), .55), 'TOC! TOC!': (lambda: knock(2), .7),
    'TOC! TOC! TOC!': (lambda: knock(3), .7), 'TOC!': (hammer, .4), 'TUM!': (thump, .8), 'AI, AI, AI!': (boing, .6),
    'AAAAAH!': (stinger, .55), 'TCHARAM!': (fanfare_hit, .35), '♪ love... ♪': (lambda: chime(84), .4), 'SNIF SNIF': (lambda: sniff(2), .6),
    'RASGA!': (rip, .7), 'PUF!': (puff, .8), 'TCHAN!': (fanfare_hit, .3), '?': (pop, .3), 'CLANG!': (lambda: clang(400), .7),
    'R$ 0,00': (cashbeep, .5), 'grrraaah...': (lambda: growl(1.6, .9), .3), 'zzz': (lambda: snore(2), .45),
    'CHHHH...': (lambda: static(1.6), .5), 'FOOON!': (noseblow, .6), '!': (pop, .3), 'PLOFT!': (ploft, .8), 'CREC!': (lambda: rope(.5), .6),
    'SOCORROOO!': (lambda: whoosh(.5), .4), 'CRAAASH!!': (lambda: mx(crash(2.2), cans(18, 2.0) * .8), 1.0), 'BAM!': (doorbang, .55),
    'nhac!': (lambda: crunch(2), .6), 'ECA!': (boing, .4), 'CRAAACK!': (crack, 1.0), 'ATCHIM!': (sneeze, .7, -.42), 'MUAH!': (kiss, .7),
    'cri... cri...': (lambda: crickets(1.0), .0),
}
DT = 1 / 24   # os eventos foram medidos a 12 quadros/s: o meio do intervalo
miss = set()
for t, k, txt in EV:
    if k == 'pop':
        if txt not in POP: miss.add(txt); continue
        f, g, *o = POP[txt]
        if g > 0: add(fx, t - DT + (o[0] if o else 0), f(), g)
    elif k == 'dia':
        s = t - DT; add(fx, s + .02, whoosh(.45), .55); add(fx, s + .4, stamp(), 1.0); add(fx, s + .72, pop(), .6); add(fx, s + 1.25, whoosh(.5), .35)
print('sem som:', sorted(miss))
# depois do CRAAASH da perseguicao: a lata rolando no silencio
CR = nxt(GS['g_perseguicao'], 'pop', 'CRAAASH!!'); add(fx, CR + 1.0, cans(3, .8, 1.0), .25)
# zooms rapidos das piadas (engine/polish.js): um whoosh curto que chega junto com o zoom; nos grandes (tremor forte),
# um baque grave. Se ja ha um efeito de onomatopeia a menos de .35 s, fica so o whoosh, mais baixo.
PU = [(float(a), o) for a, o in re.findall(r"^\s*\[([\d.]+), (?:'\w+'|null), [\d.]+, \{([^}]*)\}\],", open('engine/polish.js').read(), re.M)]
for T0, o in PU:
    if 'push' in o: continue
    t = tau(T0, True); near = any(abs(e[0] - t) < .35 for e in EV if e[1] == 'pop' and e[2] in POP and POP[e[2]][1] > 0)   # so onomatopeia com som
    sh = float(re.search(r'sh: ([\d.]+)', o).group(1)) if 'sh:' in o else 0
    add(fx, t - .2, whoosh(.24, up=True), .22 if near else .34)
    if sh >= .8 and not near: add(fx, t - .01, thump(), .45)
print('zooms com som:', sum('push' not in o for _, o in PU), 'de', len(PU))

# ================= ambiente =================
def bed(a, b, s, g=1.0):   # ambiente continuo, gerado em pedacos de 20 s com cruzamento (pouca memoria)
    t, X = a, .25
    while t < b:
        d = min(20, b - t); x = s(d + X); n = len(x); e = np.ones(n)
        if t > a: e[:int(X * SR)] = np.linspace(0, 1, int(X * SR))
        else: e[:int(.4 * SR)] = np.linspace(0, 1, int(.4 * SR))
        if t + d < b: e[-int(X * SR):] = np.linspace(1, 0, int(X * SR))
        add(amb, t, x * e, g); t += d
bed(GE['g_cold'], GS['g_black'], room)
bed(L0(2) - .2, GS['g_title'], lambda d: wind(d))
bed(CB if CORTE else GE['g_title'], GS['g_trovao'], lambda d: room(d, .6))
bed(GS['g_trovao'] + 1.4, GS['g_carro'] + 4.0, lambda d: wind(d) + birds(d))
bed(GS['g_carro'] + 4.0, GE['g_porta'], lambda d: wind(d, .8))
bed(GE['g_porta'], L0(165) - .1, room)
for k, t0 in enumerate(np.arange(GE['g_porta'] + 8, L0(165) - 3, 9.5)): add(amb, t0, growl(1.8, .8 + .1 * (k % 4)), .05)   # zumbis la fora, ao longe
bed(L0(165) - .1, DUR, lambda d: wind(d) + birds(d))
add(amb, L0(165), siren(GS['g_fim'] + 1.0 - L0(165)), .05)

# ================= mistura: a musica abaixa embaixo da voz =================
k = int(.12 * SR); ve = np.convolve(np.abs(voice), np.ones(k) / k, mode='same'); duck = 1 - .55 * np.clip(ve / .05, 0, 1)
duck = np.convolve(duck, np.ones(int(.2 * SR)) / int(.2 * SR), mode='same')
mix = voice * 1.0 + mus * .21 * duck + fx * .5 + amb * .6
i0, i1 = int(A0 * SR), int(A1 * SR); out = mix[i0:i1]
if os.environ.get('STEMS'):   # conferencia: cada parte da mistura separada (voz, trilha, efeitos, ambiente)
    for nm, x in (('voz', voice), ('trilha', mus * .21 * duck), ('efeitos', fx * .5), ('ambiente', amb * .6)): sf.write(f'audio/stem_{nm}.wav', x[i0:i1].astype(np.float32), SR)
pk = np.max(np.abs(out)); print('pico antes do limite %.2f' % pk); out = out / pk * .89 if pk > .89 else out
name = 'audio/mix_final.wav' if len(sys.argv) <= 2 else 'audio/mix_trecho.wav'
sf.write(name, out, SR, subtype='PCM_16'); print(name, '%.2f s' % ((i1 - i0) / SR))
if CORTE and len(sys.argv) <= 2:   # versao publicada: tira o trecho do corte, com um cruzamento de 15 ms
    a, b, f = int(CA * SR), int(CB * SR), int(.015 * SR); r = np.linspace(1, 0, f)
    cut = np.concatenate([out[:a - f], out[a - f:a] * r + out[b:b + f] * (1 - r), out[b + f:]])
    sf.write('audio/mix_corte.wav', cut, SR, subtype='PCM_16'); print('audio/mix_corte.wav', '%.2f s' % (len(cut) / SR))
