# Audio do trailer vertical (engine/trailer.js, lista TRL): os trechos do episodio (voz, efeitos e ambiencia, tirados das
# trilhas separadas do audio.py, sem a musica do episodio) + uma trilha nova de trailer e efeitos de transicao.
# Gancho: zumbido grave, harmonico agudo e o coracao; um golpe quando a cabeca vira e o "braam" nos olhos.
# Misterio: ostinato de cordas graves, tremolo crescendo, tambores nos cortes. Projeto GWT: tique-taque, pulso eletronico,
# falhas de tela, cliques de camera. Suspense: a energia cai (tudo para), o escuro so com o coracao, as silhuetas com o
# braam e o ostinato acelerando ate 'estamos cercados?' -> corte seco no silencio. Final: um golpe por linha do texto.
# A narracao da chamada final (audio/vozes/0_trailer_cta.mp3, ElevenLabs) entra sozinha quando o arquivo existir.
# Precisa das trilhas separadas do episodio: STEMS=audio/stems.npz /opt/zv/bin/python audio.py  (ou TR_STEMS=caminho)
# Uso: /opt/zv/bin/python tools/trailer_audio.py -> audio/trailer.wav (estereo, 44,1 kHz)
import json, os, re, subprocess, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(31)
L = json.loads(re.search(r'const TRL = (\[.*?\n\]);', open('engine/trailer.js').read(), re.S).group(1))
t = 0.0
for c in L: c['t0'] = t; t += c['d']
DUR = t; N = int(round(DUR * SR)); C = {c['id']: c for c in L}
def T0(i): return C[i]['t0']
def T1(i): return C[i]['t0'] + C[i]['d']

# ---------------- geradores (os mesmos do audio.py) ----------------
def TT(d): return np.arange(int(d * SR)) / SR
def noise(n): return rng.standard_normal(n)
def filt(x, lo=None, hi=None, order=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones_like(f)
    if hi: g *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    if lo: g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    return np.fft.irfft(X * g, len(x))
def norm(x, p=1.0): m = np.max(np.abs(x)); return x / m * p if m > 0 else x
def dec(n, k): return np.exp(-np.linspace(0, k, n))
def bell(n): return np.sin(np.linspace(0, np.pi, n))
def osc(f, d, kind='sin'):
    t = TT(d); f = np.broadcast_to(f, t.shape); p = 2 * np.pi * np.cumsum(f) / SR
    if kind == 'sin': return np.sin(p)
    if kind == 'saw': return 2 * ((p / (2 * np.pi)) % 1) - 1
def reverb(x, d=1.6, mix=.3, hi=5000):
    n = int(d * SR); ir = filt(noise(n) * np.exp(-np.linspace(0, 7, n)), hi=hi)
    L_ = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, L_) * np.fft.rfft(ir, L_), L_); y = norm(y, np.max(np.abs(x)) * .9)
    out = np.zeros(L_); out[:len(x)] += x * (1 - mix); out += y * mix; return out
def pad(x, n): return x[:n] if len(x) >= n else np.pad(x, (0, n - len(x)))
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def whoosh(d=.6):
    n = int(d * SR); w = np.linspace(0, 1, n); return norm((filt(noise(n), lo=200, hi=1500) * (1 - w) + filt(noise(n), lo=700, hi=5000) * w) * bell(n) ** 1.5, .8)
def boom(d=3.0):
    n = int(d * SR); sub = osc(48 * np.exp(-np.linspace(0, 1.2, n)) + 22, d) * dec(n, 2.6)
    return norm(reverb(sub * 1.4 + filt(noise(n), hi=900) * dec(n, 9) * .7 + filt(noise(n), lo=3000) * dec(n, 40) * .25, 2.4, .4), 1)
def hit():
    d = 1.6; n = int(d * SR); return norm(reverb(osc(60 * np.exp(-np.linspace(0, 2, n)) + 30, d) * dec(n, 5) + filt(noise(n), hi=2000) * dec(n, 20) * .8, 1.4, .3), 1)
def taiko():
    d = .8; t = TT(d); n = len(t); return osc(60 * np.exp(-t * 6) + 38, d) * np.exp(-t * 7) + filt(noise(n), hi=700) * np.exp(-t * 30) * .5
def tick():
    d = .04; n = int(d * SR); return filt(noise(n), lo=4000) * dec(n, 30) * .4
def click():
    d = .06; n = int(d * SR); return norm(filt(noise(n), lo=2000) * dec(n, 40) + osc(2400, d) * dec(n, 50) * .5, .6)
def riser(d):
    n = int(d * SR); t = TT(d); u = t / d
    return norm((osc(90 * 2 ** (u * 2.2), d, 'saw') * .25 + filt(noise(n), lo=900, hi=7000) * u ** 2 * .7) * u ** 1.6, .9)
def stab():
    n = int(1.4 * SR); return norm(reverb(pad(taiko(), n) + pad(hit(), n) * .6 + filt(noise(n), lo=2000, hi=8000) * dec(n, 35) * .35, 1.6, .35), 1)
def heart(d):
    n = int(d * SR); x = np.zeros(n); t = 0
    while t < d - .3:
        for o, a in ((0, 1), (.2, .7)):
            L_ = int(.18 * SR); i = int((t + o) * SR); s = osc(55 * np.exp(-TT(.18) * 8) + 35, .18) * dec(L_, 10) * a; x[i:i + L_] += s[:len(x[i:i + L_])]
        t += .78
    return x
def static(d, k=1.0):
    n = int(d * SR); t = TT(d); g = .55 + .45 * (np.sin(2 * np.pi * 7 * t + 3 * np.sin(2 * np.pi * 1.3 * t)) > -.3)
    return filt(noise(n), lo=900, hi=5500) * g * .3 * k + filt(noise(n), lo=200, hi=900) * .06 * k
def spark():
    d = .5; n = int(d * SR); x = np.zeros(n)
    for k in range(6): L_ = int(.02 * SR); i = int((k * .035 + .01 * rng.random()) * SR); x[i:i + L_] += filt(noise(L_), lo=2500, hi=9000) * dec(L_, 25)
    return norm(x + osc(60, d) * dec(n, 8) * .2, .6)
def growl(d=1.6, p=1.0):
    n = int(d * SR); t = TT(d); f = (85 + 15 * np.sin(2 * np.pi * 2.3 * t)) * p
    x = osc(f, d, 'saw') * (.6 + .4 * np.sin(2 * np.pi * 31 * t)) + filt(noise(n), lo=200, hi=1800) * .5
    x = filt(x, lo=120, hi=1400) * bell(n) ** .6; return norm(reverb(x, .8, .25), .8)
def breath(d, rate=.42, k=1.0):
    n = int(d * SR); t = TT(d); ph = (t * rate) % 1; env = np.where(ph < .45, np.sin(np.pi * ph / .45), .55 * np.sin(np.pi * np.clip((ph - .5) / .45, 0, 1))) ** 2
    x = filt(noise(n), lo=90, hi=700) * env + osc(52 + 6 * np.sin(2 * np.pi * .3 * t), d, 'saw') * env * .05
    return norm(reverb(filt(x, hi=900), 1.0, .3), .7) * k
def spic(m, d=.16, k=1.0):
    t = TT(d); x = (osc(hz(m) * .996, d, 'saw') + osc(hz(m) * 1.004, d, 'saw')) / 2
    return filt(x, hi=700 + 1500 * k) * np.minimum(1, t / .004) * np.exp(-t * 16) * k
def trem(ms, d, rate=12.5, cres=1.6):
    t = TT(d); x = sum(filt((osc(hz(m) * .997, d, 'saw') + osc(hz(m) * 1.003, d, 'saw')) / 2, lo=350, hi=4200) for m in ms) / len(ms)
    am = .5 + .5 * np.abs(np.sin(np.pi * rate * t)) ** .6
    return x * am * np.minimum(1, t / .25) * (.3 + .7 * (t / d) ** cres) * np.minimum(1, np.maximum(0, d - t) / .06)
def braam(d=2.6, m=26, k=1.0):
    t = TT(d); n = len(t)
    x = np.tanh(sum(osc(hz(mm) * dt, d, 'saw') for mm in (m, m + 12, m + 19) for dt in (.994, 1.006)) / 6 * 2.4)
    op = np.minimum(1, t / .1) * np.exp(-t * 1.4); y = filt(x, hi=200) * (1 - op) + filt(x, hi=1700) * op
    return norm(y * np.minimum(1, t / .02) * np.exp(-t * 1.05 / k) + pad(taiko(), n) * .7, 1)
def whine(m, d):
    t = TT(d); f = hz(m); x = osc(f * (1 + .003 * np.sin(2 * np.pi * 5.5 * t)), d) + .25 * osc(2.003 * f, d)
    return x * (t / d) ** 1.6 * np.minimum(1, np.maximum(0, d - t) / .06)
def subp(d=.5):
    t = TT(d); return osc(52 * np.exp(-t * 3) + 30, d) * np.exp(-t * 9)
def climb(d, m0, m1):
    t = TT(d); f = hz(m0) * (hz(m1) / hz(m0)) ** (t / d)
    return filt((osc(f, d, 'saw') + osc(f * 1.5, d, 'saw') * .4), hi=1400) * (t / d) ** 1.3 * np.minimum(1, np.maximum(0, d - t) / .05)
def drone(d, ms=(26, 33), hi=500, fi=1.0, fo=.6):   # tapete grave (serras desafinadas, filtradas)
    t = TT(d); x = sum(osc(hz(m) * dt, d, 'saw') for m in ms for dt in (.995, 1.005)) / (2 * len(ms))
    return filt(x, hi=hi) * np.minimum(1, t / fi) * np.minimum(1, np.maximum(0, d - t) / fo)
def powerdown(d=.9):   # a energia acaba: zumbido que despenca + estalos
    t = TT(d); f = 240 * np.exp(-t * 4.5) + 25
    x = filt(osc(f, d, 'saw'), hi=900) * np.exp(-t * 2.2) * .8 + filt(noise(len(t)), lo=1500, hi=6000) * np.exp(-t * 12) * .3
    return norm(reverb(x, 1.2, .3), .9)
def revswell(d=.7):   # prato ao contrario: sobe ate o corte
    n = int(d * SR); u = np.linspace(0, 1, n); return norm(filt(noise(n), lo=2500, hi=11000) * u ** 3.5 + filt(noise(n), lo=300, hi=2000) * u ** 4 * .4, .8)

mus = np.zeros(N + 4 * SR); sfx = np.zeros(N + 4 * SR)
def add(buf, t, s, g=1.0):
    i = int(round(max(0, t) * SR)); e = min(len(buf), i + len(s)); buf[i:e] += s[:e - i] * g
def ostin(t0, t1, pat, step=.2, k0=.6, k1=1.0, g=.5, acc=None):
    t, i = t0, 0
    while t < t1 - .02:
        u = (t - t0) / max(.01, t1 - t0); k = k0 + (k1 - k0) * u
        add(mus, t, spic(pat[i % len(pat)], min(.22, step * 1.25), k), g * (1.25 if i % 4 == 0 else 1))
        t += step if acc is None else step * (1 - acc * u); i += 1
PA = [38, 38, 50, 38, 38, 38, 51, 38]; PB = [38, 50, 38, 51, 38, 50, 38, 53]; PC = [38, 50, 51, 50, 38, 50, 51, 53]

# ---------------- trechos do episodio ----------------
stems = np.load(os.environ.get('TR_STEMS', 'audio/stems.npz'))
V, FX, AM = stems['v'], stems['f'], stems['a']
voice, fx, amb = np.zeros(N), np.zeros(N), np.zeros(N)
FXG = {'escuro': 1.8, 'hook': 1.3}   # o arranhado no teto do quarto escuro e o vento no telhado mais presentes
for i, c in enumerate(L):
    if 's' not in c: continue
    i0 = int(round(c['t0'] * SR)); n = int(round((c['t0'] + c['d']) * SR)) - i0; s0 = int(round(c['s'] * SR))
    pv, nx = (L[i - 1] if i else {}), (L[i + 1] if i + 1 < len(L) else {})
    cin = 's' in pv and abs(pv['s'] + pv['d'] - c['s']) < .03; cout = 's' in nx and abs(c['s'] + c['d'] - nx['s']) < .03
    for buf, stem, g, r in ((voice, V, c.get('v', 0), .01), (fx, FX, FXG.get(c['id'], 1.0), .008), (amb, AM, 1.0, .03)):
        x = stem[s0:s0 + n].astype(np.float64) * g; k = int(r * SR)
        if not cin: x[:k] *= np.linspace(0, 1, k)
        if not cout: x[-k:] *= np.linspace(1, 0, k)
        buf[i0:i0 + n] += x
print('trechos ok, %.2f s' % DUR)

# ---------------- trilha nova ----------------
# 1. gancho: a criatura no telhado, a cabeca vira (o zoom seco do plano), os olhos brilham
snap = T0('hook') + 166.52 - C['hook']['s']
add(mus, 0, drone(T1('olhos1') + .2, (26, 38), 420, .05, .3), .55)
add(mus, 0, whine(86, snap + .1), .16)
for k, tt in enumerate([0, .66, 1.26, 1.8]): add(mus, tt, subp(.5), .7 + .1 * k)
add(sfx, snap - 1.0, riser(1.0), .5); add(sfx, snap, stab(), .75)
add(mus, T0('olhos1'), braam(2.6, 26), 1.0); add(sfx, T0('olhos1'), boom(2.0), .55); add(sfx, T0('olhos1') + .15, growl(1.0, .75), .35)
add(sfx, T0('preto1') - .35, revswell(.35), .5); add(sfx, T0('preto1'), pad(taiko(), int(.8 * SR)), .9)
# 2. a criatura e o misterio: ostinato grave, tremolo crescendo, tambor nos cortes secos
s2, e2 = T0('observa'), T0('gwt')
add(sfx, s2 - .05, whoosh(.5), .35)
add(mus, s2, drone(e2 - s2 + .3, (26, 33), 520, .8, .4), .38)
ostin(s2 + .1, e2 - .05, PA, .2, .55, .95, .42)
add(mus, s2 + 5.5, trem([62, 63, 67], e2 - s2 - 5.5), .2)
for i in ('esconde', 'seguem'): add(sfx, T0(i) - .12, whoosh(.4), .22)
for i in ('todos', 'recua', 'influencia'): add(mus, T0(i), taiko(), .75); add(sfx, T0(i) - .15, whoosh(.35), .3)
add(sfx, e2 - 1.2, riser(1.2), .45)
# 3. Projeto GWT: tique-taque, pulso eletronico, falhas de tela, cliques de camera, a foto da criatura
s3, e3 = T0('gwt'), T0('energia')
for i in ('gwt', 'cameras'): add(sfx, T0(i), static(.22, 2.2), .6); add(sfx, T0(i), click(), .5); add(sfx, T0(i) + .07, click(), .35)
add(mus, s3, stab(), .6)
add(mus, s3, drone(e3 - s3 + 1.0, (26, 29), 480, .4, .3), .34)
tt = s3
while tt < e3 + .85: add(mus, tt, tick(), 1.2); tt += .25
tt = s3 + .5
while tt < e3 + .85: add(mus, tt, subp(.45), .45); tt += .5
for k in range(3): add(sfx, T0('cameras') + .3 + k * .28, click(), .45)
add(sfx, T0('foto'), hit(), .7); add(mus, T0('foto'), braam(2.2, 26, .7), .5); add(mus, T0('foto'), whine(88, 2.0), .14)
ostin(T0('foto') + .1, e3 + .88, PB, .2, .5, 1.0, .4)
add(mus, T0('marcos'), trem([62, 63, 66], e3 + .88 - T0('marcos')), .22)
add(mus, T0('marcos'), taiko(), .55); add(sfx, T0('marcos') + .86 * C['marcos']['d'] - .2, whoosh(.35), .3)
# 4. suspense: a energia cai e tudo para; o escuro so com o coracao; as silhuetas; 'estamos cercados?' e o silencio
off = T0('energia') + 228.86 - C['energia']['s']   # 'acabou'
add(sfx, off - .05, powerdown(1.0), .8); add(sfx, off + .1, spark(), .4)
a_, b_ = int((off + .02) * SR), int((off + .12) * SR); mus[a_:b_] *= np.linspace(1, 0, b_ - a_); mus[b_:int(T0('escuro') * SR)] = 0
s4 = T0('escuro')
add(mus, s4, heart(C['escuro']['d'] + .2), .9); add(mus, s4, whine(91, C['escuro']['d']), .1); add(mus, s4, drone(C['escuro']['d'], (21, 26), 160, .3, .2), .4)
add(sfx, T0('silhuetas') - .4, revswell(.4), .45)
a5, e5 = T0('silhuetas'), T1('cercados')
add(mus, a5, braam(2.8, 26), 1.0); add(sfx, a5, boom(2.2), .5)
add(mus, a5, trem([74, 75, 79], e5 - a5), .22); add(mus, a5, climb(e5 - a5, 38, 62), .16)
ostin(a5 + .25, e5 - .02, PC, .2, .65, 1.05, .48, acc=.35)
add(mus, T0('predio'), taiko(), .7); add(mus, T0('cercados'), taiko(), .85)
add(sfx, e5 - .5, revswell(.5), .5)
cut = int(e5 * SR); mus[cut:int(T0('olhos2') * SR)] = 0; sfx[cut:int(T0('olhos2') * SR)] = 0
add(sfx, e5, pad(boom(2.0), int(1.4 * SR)) * np.linspace(1, 0, int(1.4 * SR)), .45)   # o grave do corte soa no preto
add(mus, T0('olhos2'), drone(C['olhos2']['d'] + .3, (23, 26), 220, .3, .3), .4)
add(sfx, T0('olhos2') + .35, growl(.9, .7), .3); add(sfx, T0('olhos2'), breath(1.1, .9), .35)
add(sfx, T0('cta') - .55, revswell(.55), .55)
# 5. chamada final: um golpe por linha do texto e o pulso grave por baixo da narracao
c0, cd = T0('cta'), C['cta']['d']
add(mus, c0, braam(3.2, 26), 1.0); add(sfx, c0, boom(2.6), .55)
for dt, g in ((.25, .8), (.6, .8)): add(mus, c0 + dt, taiko(), g)
add(sfx, c0 + .95, stab(), .85)
add(mus, c0 + 1.1, drone(cd - 1.1, (26, 33), 520, .6, .5), .42)
ostin(c0 + 1.2, c0 + cd - 1.0, PB, .2, .5, .9, .44)
add(mus, c0 + 2.5, trem([62, 65, 69], cd - 3.4), .16)
add(mus, c0 + cd - 1.05, braam(1.3, 26, .5), .7)

# narracao da chamada final (ElevenLabs), quando existir
CTA = 'audio/vozes/0_trailer_cta.mp3'
if os.path.exists(CTA):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', CTA, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    nv = np.frombuffer(raw, np.float32).astype(np.float64); e = np.abs(nv) > .02 * np.max(np.abs(nv))
    nv = nv[max(0, np.argmax(e) - int(.03 * SR)):len(nv) - np.argmax(e[::-1]) + int(.12 * SR)]   # tira o silencio das pontas
    ref = np.sqrt(np.mean(voice[np.abs(voice) > .01] ** 2)); nv *= ref / np.sqrt(np.mean(nv[np.abs(nv) > .01] ** 2))
    at = c0 + min(.35, cd - .5 - len(nv) / SR); add(voice, at, nv)
    print('narracao final: %.2f s, de %.2f a %.2f' % (len(nv) / SR, at, at + len(nv) / SR))
else: print('sem narracao final (falta %s)' % CTA)

# ---------------- mixagem ----------------
mus = mus[:N]; sfx = sfx[:N]
k = int(.01 * SR); env = np.sqrt(np.convolve(voice ** 2, np.ones(k) / k, mode='same'))
on = (env > .02).astype(float); sm = np.zeros(N); p = 0.0; st = 64
for i in range(0, N, st): x = on[i]; p += (x - p) * (.35 if x > p else .02); sm[i:i + st] = p   # sobe rapido, solta devagar
def comp(x, thr=.08, ratio=3.5):
    e = np.sqrt(np.convolve(x ** 2, np.ones(k) / k, mode='same')) + 1e-6; s_ = np.zeros_like(e); p = 0.0
    for i in range(0, len(e), st): y = e[i]; p += (y - p) * (.5 if y > p else .01); s_[i:i + st] = p
    return x * np.where(s_ > thr, (s_ / thr) ** (1 / ratio - 1), 1.0)
Mu = norm(comp(norm(mus, 1)), 1) * .45 * (1 - .55 * sm); Sx = norm(np.tanh(sfx * .8), 1) * .42 * (1 - .25 * sm)
mix = voice * 1.0 + fx * 1.1 + amb * .8 + Mu + Sx
d = int(.012 * SR); SB = Mu + Sx * .6 + amb * .3; side = np.concatenate([np.zeros(d), SB[:-d]]) - SB
Lc, Rc = mix + .3 * side, mix - .3 * side
fo = int(.3 * SR); Lc[-fo:] *= np.linspace(1, 0, fo); Rc[-fo:] *= np.linspace(1, 0, fo)
pk = max(np.max(np.abs(Lc)), np.max(np.abs(Rc))); Lc /= pk / .97; Rc /= pk / .97
w = wave.open('audio/trailer.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.stack([Lc, Rc], 1) * 32767).astype(np.int16).tobytes()); w.close()
print('audio/trailer.wav %.2f s | pico antes %.2f' % (N / SR, pk))
if os.environ.get('TR_DBG'):   # conferencia: voz x trilha x efeitos em cada trecho (dB RMS)
    def r(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
    for c in L:
        a, b = int(c['t0'] * SR), int((c['t0'] + c['d']) * SR)
        print('%-11s %5.2f voz %6.1f trilha %6.1f sfx %6.1f efeitos %6.1f' % (c['id'], c['t0'], r(voice[a:b] / pk * .97), r(Mu[a:b] / pk * .97), r(Sx[a:b] / pk * .97), r((fx[a:b] * 1.1 + amb[a:b] * .8) / pk * .97)))
