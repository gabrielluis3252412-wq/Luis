# Audio do Short vertical (tools/short.js): recorta audio/mix_final.wav (linha do tempo do episodio) nos mesmos trechos
# de narracao do engine/short.js (SH_SEGS), pulando as pausas sem narracao, e fecha com o impacto da cartela final.
# Saida: audio/short.wav (estereo, 44.1 kHz). Rodar na pasta do projeto: /opt/zv/bin/python tools/short_audio.py
import json, re, wave
import numpy as np

SR = 44100
src = open('engine/short.js').read()
SEGS = json.loads(re.search(r'SH_SEGS = (\[\[.*?\]\])', src).group(1))      # trechos no tempo da voz
SH_END = float(re.search(r'SH_END = ([\d.]+)', src).group(1))               # cartela final (s)
GAPS = [tuple(g) for g in json.loads(re.search(r'^const GAPS=(.*);$', open('engine/data.js').read(), re.M).group(1))]   # (instante na voz, duracao, id)

w = wave.open('audio/mix_final.wav'); assert w.getframerate() == SR
mix = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).astype(np.float32) / 32768; w.close()
if mix.shape[1] == 1: mix = np.repeat(mix, 2, axis=1)

# pedacos continuos na linha do episodio: cada trecho e partido nas pausas que caem dentro dele
pieces = []
for a, b in SEGS:
    cuts = [a] + [g[0] for g in GAPS if a < g[0] < b] + [b]
    for x, y in zip(cuts, cuts[1:]):
        off = sum(d for at, d, _ in GAPS if at <= x)       # mesma conta do tinv() do engine
        pieces.append((x + off, y - x))

XF = int(.04 * SR)                                          # 40 ms de transicao entre pedacos
nar = sum(d for _, d in pieces); total = int(round((nar + SH_END) * SR))
out = np.zeros((total + XF, 2), np.float32); o = 0
for k, (t0, d) in enumerate(pieces):
    s0 = int(round(t0 * SR)); n = int(round((o / SR + d) * SR)) - o
    seg = mix[s0:s0 + n + XF].copy()                        # inclui a cauda para o cruzamento (sem encurtar o tempo)
    if k: seg[:XF] *= np.linspace(0, 1, XF)[:, None]
    if k < len(pieces) - 1: seg[n:] *= np.linspace(1, 0, len(seg) - n)[:, None]
    else: f = int(.12 * SR); seg = seg[:n]; seg[-f:] *= np.linspace(1, 0, f)[:, None]
    out[o:o + len(seg)] += seg; o += n
print('pedacos', len(pieces), 'narracao %.2f s' % (o / SR))

# cartela final: puxada de ar curta + impacto grave com cauda
rng = np.random.default_rng(7)
def filt(x, lo=None, hi=None, order=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones_like(f)
    if hi: g *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    if lo: g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    return np.fft.irfft(X * g, len(x))
def dec(n, r): return np.exp(-np.linspace(0, 1, n) * r)
def norm(x, p=1.0): m = np.max(np.abs(x)); return x / m * p if m > 0 else x
def reverb(x, d=1.6, mixr=.35):
    n = int(d * SR); ir = rng.standard_normal(n) * dec(n, 6); ir = filt(ir, hi=3500)
    y = np.fft.irfft(np.fft.rfft(x, len(x) + n) * np.fft.rfft(ir, len(x) + n))[:len(x)]
    return x + norm(y, np.max(np.abs(x))) * mixr
def osc(fr, d):
    return np.sin(2 * np.pi * np.cumsum(fr) / SR)
n = int(SH_END * SR); t = np.arange(n) / SR
sub = osc(55 * np.exp(-t * 1.6) + 24, SH_END) * dec(n, 3.2)
body = filt(rng.standard_normal(n), hi=700) * dec(n, 9) * .8 + filt(rng.standard_normal(n), lo=2500, hi=8000) * dec(n, 45) * .3
hitv = norm(reverb(sub * 1.4 + body, 1.6, .4), .85) * np.minimum(1, (n - np.arange(n)) / (.5 * SR))   # some no fim
m = int(.32 * SR); u = np.linspace(0, 1, m)
sw = norm(filt(rng.standard_normal(m), lo=600, hi=5000) * u ** 2.5, .35)            # ar subindo ate o corte
e = int(round(nar * SR)); out[e:e + n] += hitv[:, None]; out[e - m:e] += sw[:, None]

out = out[:total]; out = out / max(1, np.max(np.abs(out)) / .97)
w = wave.open('audio/short.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print('audio/short.wav %.2f s' % (len(out) / SR))
