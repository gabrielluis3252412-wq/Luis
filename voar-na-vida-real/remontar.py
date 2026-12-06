# Remonta audio/narracao.wav a partir de uma NOVA versao da voz acelerada (mesma duracao), com os mesmos cortes
# e as mesmas pausas da narracao atual: os tempos das palavras (roteiro.json/roteiro.js) e o video nao mudam.
# Uso: python3 remontar.py voz_nova.wav          (voz_nova.wav: a gravacao acelerada 1,08x, ex. rubberband -3)
#  1) acha, frase a frase, de onde a narracao atual foi copiada na voz acelerada atual (audio/narracao-1.08.wav);
#  2) acerta o atraso da voz nova em relacao a atual (envelope, 1 ms) e copia os mesmos trechos dela;
#  3) grava audio/narracao.wav (e copia a voz nova para audio/narracao-1.08.wav).
import json, os, subprocess, sys, wave, numpy as np
from scipy import signal
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
def load(f):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).astype(np.float64)
NOVA = load(sys.argv[1]); SRC = load('audio/narracao-1.08.wav'); FIN = load('audio/narracao.wav')
FR = json.load(open('audio/roteiro.json'))['frases']
assert abs(len(NOVA) - len(SRC)) < SR * .01, 'a voz nova precisa ter a mesma duracao da atual'
def env(x, h=48): m = len(x) // h; return np.sqrt((x[:m * h].reshape(m, h) ** 2).mean(1))
# grupos de frases coladas (sem pausa entre elas): copiados de uma vez
G = [[0]]
for i in range(1, len(FR)):
    if FR[i][1] - FR[i - 1][2] < .002: G[-1].append(i)
    else: G.append([i])
out = np.zeros(len(FIN)); f12 = int(.012 * SR)
EO, EN = (np.concatenate([np.zeros(15), env(x), np.zeros(15)]) for x in (SRC, NOVA))   # envelopes com folga nas pontas
for g in G:
    s, e = int(round(FR[g[0]][1] * SR)), int(round(FR[g[-1]][2] * SR))
    # 1) atraso exato final -> fonte (correlacao da forma de onda, trecho central de 0,6 s)
    c = (s + e) // 2; a = FIN[c - int(.3 * SR):c + int(.3 * SR)]
    xc = signal.correlate(SRC, a, mode='valid', method='fft')   # normalizada: a copia exata da ~1,0
    cs = np.concatenate([[0], np.cumsum(SRC ** 2)]); en2 = np.sqrt(np.maximum(cs[len(a):] - cs[:-len(a)], 1e-12))
    ncc = xc / (en2 * np.sqrt((a ** 2).sum())); L = (c - int(.3 * SR)) - int(np.argmax(ncc))
    assert ncc.max() > .98, 'trecho da frase %d nao encontrado na voz atual (%.3f)' % (g[0], ncc.max())
    # 2) atraso da voz nova x atual nesse trecho (envelope 1 ms, busca +-15 ms)
    P = 15; i0, i1 = (s - L) // 48 + P, (e - L) // 48 + P; eo, en = EO[i0:i1], EN
    d = max(range(-P, P + 1), key=lambda k: np.dot(eo - eo.mean(), en[i0 + k:i1 + k] - en[i0 + k:i1 + k].mean())) * 48
    assert s - L + d >= 0 and e - L + d <= len(NOVA)
    seg = NOVA[s - L + d:e - L + d].copy(); seg[:f12] *= np.linspace(0, 1, f12); seg[-f12:] *= np.linspace(1, 0, f12)
    out[s:s + len(seg)] = seg
    print('frases %-8s fonte %7.3f s  atraso da voz nova %+d ms' % ('-'.join(map(str, (g[0], g[-1]) if len(g) > 1 else g)), (s - L) / SR, d // 48))
out *= .89 / np.abs(out).max()
with wave.open('audio/narracao.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', sys.argv[1], '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_s16le', 'audio/narracao-1.08.wav'], check=True)
print('narracao remontada: %.3f s' % (len(out) / SR))
