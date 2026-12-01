# Troca a narracao provisoria pela definitiva (ex.: ElevenLabs, voz "Will") mantendo o video preso as palavras.
# Uso: python3 alinhar.py audio/narracao-elevenlabs.mp3 [pasta_dos_modelos] [pasta_de_saida]
#  1) transcreve a gravacao com o tempo de cada palavra (faster-whisper, offline);
#  2) casa as palavras transcritas com as do roteiro (programacao dinamica, tolera erros de transcricao);
#  3) corta cada frase da gravacao e remonta a narracao com as MESMAS pausas do video (narracao.py, lista R),
#     inclusive os 3 s so de musica na cena das chamas;
#  4) grava audio/narracao.wav, audio/roteiro.json e roteiro.js. Depois: python3 audio.py && node build.js e o render.
import ast, json, os, re, subprocess, sys, unicodedata, wave, difflib, numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1]; MD = sys.argv[2] if len(sys.argv) > 2 else os.environ.get('MODELOS', '/tmp/modelos-voz'); OUT = sys.argv[3] if len(sys.argv) > 3 else '.'
FW = os.path.join(MD, 'faster-whisper-small')
for f in ['config.json', 'model.bin', 'tokenizer.json', 'vocabulary.txt']:
    p = os.path.join(FW, f)
    if not os.path.exists(p): os.makedirs(FW, exist_ok=True); subprocess.run(['curl', '-sL', '-o', p, f'https://huggingface.co/Systran/faster-whisper-small/resolve/main/{f}'], check=True)
src = open('narracao.py').read(); R = ast.literal_eval(src[src.index('R = [') + 4:src.index('\n]', src.index('R = [')) + 2])
LEAD, TAIL, SR = .15, 1.2, 48000
def load(f, sr):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True); return np.frombuffer(p.stdout, dtype=np.float32).copy()
y48 = load(SRC, SR); y16 = load(SRC, 16000)
from faster_whisper import WhisperModel
wm = WhisperModel(FW, device='cpu', compute_type='int8', cpu_threads=4)
segs, _ = wm.transcribe(y16, language='pt', word_timestamps=True, beam_size=5)
hyp = [[w.word.strip(), w.start, w.end] for s in segs for w in s.words]
def nrm(s): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
ref = [(i, w) for i, r in enumerate(R) for w in r[0].split()]
n, m = len(ref), len(hyp); D = np.zeros((n + 1, m + 1)); D[:, 0] = np.arange(n + 1); D[0, :] = np.arange(m + 1)
def cost(a, b):
    a, b = nrm(a), nrm(b); return 0 if a == b else 1 if not a or not b else 1 - difflib.SequenceMatcher(None, a, b).ratio()
for i in range(1, n + 1):
    for j in range(1, m + 1): D[i, j] = min(D[i - 1, j - 1] + cost(ref[i - 1][1], hyp[j - 1][0]), D[i - 1, j] + 1, D[i, j - 1] + 1)
i, j, MT = n, m, {}
while i > 0 and j > 0:
    if D[i, j] == D[i - 1, j - 1] + cost(ref[i - 1][1], hyp[j - 1][0]): MT[i - 1] = j - 1; i -= 1; j -= 1
    elif D[i, j] == D[i - 1, j] + 1: i -= 1
    else: j -= 1
print(f'{len(MT)} de {n} palavras casadas')
# tempo de cada palavra do roteiro (interpola as que nao casaram)
tw = [[hyp[MT[k]][1], hyp[MT[k]][2]] if k in MT else None for k in range(n)]
for k in range(n):
    if tw[k] is None:
        a = next((tw[q][1] for q in range(k - 1, -1, -1) if tw[q]), 0.); b = next((tw[q][0] for q in range(k + 1, n) if tw[q]), len(y16) / 16000)
        tw[k] = [a, a + (b - a) * .9]
# monta: cada frase recortada da gravacao + a pausa do video
FR, WD, parts, t, k0 = [], [], [], LEAD, 0
for fi, (txt, fal, ls, pausa) in enumerate(R):
    nw = len(txt.split()); W = tw[k0:k0 + nw]; k0 += nw
    a, b = max(0, W[0][0] - .05), W[-1][1] + .08
    seg = y48[int(a * SR):int(b * SR)].astype(np.float64); f = int(.01 * SR); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    d = len(seg) / SR; FR.append([txt, round(t, 3), round(t + d, 3)])
    WD.append([[w, round(t + max(0, s - a), 3), round(t + min(d, e - a), 3)] for w, (s, e) in zip(txt.split(), W)])
    parts.append((t, seg)); t += d + pausa
TOT = t + TAIL; out = np.zeros(int(TOT * SR) + 1)
for t0, s in parts: i = int(round(t0 * SR)); out[i:i + len(s)] += s
out *= .89 / max(1e-6, np.abs(out).max())
os.makedirs(os.path.join(OUT, 'audio'), exist_ok=True)
with wave.open(os.path.join(OUT, 'audio/narracao.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
json.dump({'fonte': SRC, 'duracao': round(TOT, 3), 'frases': FR, 'palavras': WD}, open(os.path.join(OUT, 'audio/roteiro.json'), 'w'), ensure_ascii=False, indent=1)
hop = SR // 60; nn = len(out) // hop; env = np.sqrt((out[:nn * hop].reshape(nn, hop) ** 2).mean(1)); env = np.minimum(1, env / (np.percentile(env[env > 1e-4], 95) + 1e-9))
open(os.path.join(OUT, 'roteiro.js'), 'w').write('// gerado por narracao.py / alinhar.py: frases, palavras (tempo real) e energia da voz por quadro\n'
    f'const PHR={json.dumps(FR, ensure_ascii=False)};\nconst PWD={json.dumps(WD, ensure_ascii=False)};\nconst TOTAL_AUDIO={TOT:.3f};\n'
    f'const ENV=[{",".join(f"{v:.2f}".rstrip("0").rstrip(".") or "0" for v in env)}];\n')
print(f'narracao alinhada: {TOT:.2f} s (fala {sum(len(s) for _, s in parts) / SR:.2f} s)')
