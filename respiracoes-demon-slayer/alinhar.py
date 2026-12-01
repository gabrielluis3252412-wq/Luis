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
FW = os.path.join(MD, os.environ.get('WHISPER', 'faster-whisper-medium'))   # medium: tempos e texto mais precisos que o small
for f in ['config.json', 'model.bin', 'tokenizer.json', 'vocabulary.txt']:
    p = os.path.join(FW, f)
    if not os.path.exists(p): os.makedirs(FW, exist_ok=True); subprocess.run(['curl', '-sL', '-o', p, f'https://huggingface.co/Systran/{os.path.basename(FW)}/resolve/main/{f}'], check=True)
src = open('narracao.py').read(); R = ast.literal_eval(src[src.index('R = [') + 4:src.index('\n]', src.index('R = [')) + 2])
LEAD, TAIL, SR = .15, 1.2, 48000
def load(f, sr):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True); return np.frombuffer(p.stdout, dtype=np.float32).copy()
y48 = load(SRC, SR); y16 = load(SRC, 16000)
from faster_whisper import WhisperModel
wm = WhisperModel(FW, device='cpu', compute_type='int8', cpu_threads=4)
segs, _ = wm.transcribe(y16, language='pt', word_timestamps=True, beam_size=5, condition_on_previous_text=False)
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
# conferencia: frase a frase, o que foi ouvido x roteiro (palavras com diferenca marcadas com *)
k0 = 0
for fi, r in enumerate(R):
    ws = r[0].split(); ouv = []
    for q, w in enumerate(ws):
        k = k0 + q; h = hyp[MT[k]][0] if k in MT else '—'; ouv.append(h if cost(w, h) < .34 else '*' + h + '*')
    k0 += len(ws); print(f'{fi:2d} | ' + ' '.join(ouv))
# envelope de energia (10 ms) para cortar no silencio real entre as frases
H = SR // 100; nE = len(y48) // H; Edb = 10 * np.log10((y48[:nE * H].reshape(nE, H) ** 2).mean(1) + 1e-12)
THR = np.percentile(Edb, 95) - 38
# pausas: a natural da gravacao (limitada a 0,1-0,4 s, ritmo de Short); as dramaticas do video (lista R, >= 0,45 s)
# valem como minimo; MIN_PAUSA da mais tempo onde a imagem precisa (frase -> s). Onde a fala e colada (sem
# silencio entre as frases), corta no vale de energia e emenda sem pausa e sem fade: soa continuo.
MIN_PAUSA = {10: .75}   # "Seus movimentos melhoram," -> o bambu precisa de tempo para cair
def emenda(t1, t2):   # fim da ultima palavra, inicio da proxima -> (corte_fim, corte_ini, silencio_s) ou colada
    i1, i2 = int(t1 * 100) - 5, int(t2 * 100) + 6; seg = Edb[i1:i2]; sil = seg <= THR
    best, run, st = (0, 0), 0, 0
    for k, v in enumerate(sil):
        if v: run += 1; best = max(best, (run, k - run + 1))
        else: run = 0
    if best[0] >= 6:   # >= 60 ms de silencio
        s0 = (i1 + best[1]) / 100; s1 = s0 + best[0] / 100; return min(s1, s0 + .05), max(s0, s1 - .04), best[0] / 100
    v = (i1 + int(np.argmin(seg))) / 100; return v, v, 0.
nf = len(R); bord = []; k0 = 0
for fi in range(nf):
    nw = len(R[fi][0].split()); bord.append((k0, k0 + nw - 1)); k0 += nw
ini = [max(0, tw[0][0] - .25)] + [0] * (nf - 1); fim = [0] * nf; pz = [0.] * nf; cola = [False] * nf
for fi in range(nf - 1):
    a1, b1, sl = emenda(tw[bord[fi][1]][1], tw[bord[fi + 1][0]][0]); fim[fi], ini[fi + 1] = a1, b1
    if sl == 0: cola[fi] = True; pz[fi] = 0.
    else: pz[fi] = max(min(max(sl - .07, .1), .4), R[fi][3] if R[fi][3] >= .45 else 0, MIN_PAUSA.get(fi, 0))
i = int(tw[-1][1] * 100)
while i < nE - 1 and not all(Edb[i:i + 7] <= THR): i += 1
fim[-1] = min(len(y48) / SR, i / 100 + .05)
# monta
FR, WD, parts, t = [], [], [], LEAD
for fi, (txt, fal, ls, pausa) in enumerate(R):
    W = tw[bord[fi][0]:bord[fi][1] + 1]; a, b = ini[fi], fim[fi]
    seg = y48[int(round(a * SR)):int(round(b * SR))].astype(np.float64); f = int(.012 * SR)
    if not (fi > 0 and cola[fi - 1]): seg[:f] *= np.linspace(0, 1, f)
    if not cola[fi]: seg[-f:] *= np.linspace(1, 0, f)
    d = len(seg) / SR; FR.append([txt, round(t, 3), round(t + d, 3)])
    WD.append([[w, round(t + max(0, s - a), 3), round(t + min(d, e - a), 3)] for w, (s, e) in zip(txt.split(), W)])
    parts.append((t, seg)); t += d + pz[fi]
print('pausas (s): ' + ' '.join(('cola' if cola[fi] else '%.2f' % pz[fi]) for fi in range(nf - 1)))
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
