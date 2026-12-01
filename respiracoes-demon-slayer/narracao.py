# Narracao PROVISORIA com voz neural offline (Piper, voz "cadu" pt_BR, dados CC0) + tempo de cada palavra.
# Gera audio/narracao.wav (48 kHz), audio/roteiro.json e roteiro.js (frases, palavras, energia da voz por quadro).
# O tempo de cada palavra vem do faster-whisper (word_timestamps) frase por frase, casado com o texto exato.
# Uso: python3 narracao.py [pasta_dos_modelos]
#   modelos: pt_BR-cadu-medium.onnx(.json) e faster-whisper-small (baixados do Hugging Face se faltarem).
# Para trocar pela voz definitiva (ElevenLabs etc.), use alinhar.py com o MP3 novo (mesmo texto).
import json, os, subprocess, sys, wave, numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
MD = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('MODELOS', '/tmp/modelos-voz')
VOZ = os.path.join(MD, 'pt_BR-cadu-medium.onnx'); FW = os.path.join(MD, 'faster-whisper-small')
HF = 'https://huggingface.co'
def baixa(url, dst):
    if not os.path.exists(dst):
        os.makedirs(os.path.dirname(dst), exist_ok=True); subprocess.run(['curl', '-sL', '-o', dst, url], check=True)
baixa(f'{HF}/rhasspy/piper-voices/resolve/main/pt/pt_BR/cadu/medium/pt_BR-cadu-medium.onnx', VOZ)
baixa(f'{HF}/rhasspy/piper-voices/resolve/main/pt/pt_BR/cadu/medium/pt_BR-cadu-medium.onnx.json', VOZ + '.json')
for f in ['config.json', 'model.bin', 'tokenizer.json', 'vocabulary.txt']: baixa(f'{HF}/Systran/faster-whisper-small/resolve/main/{f}', os.path.join(FW, f))

# (texto exato do roteiro [legenda], texto falado [pronuncia ajustada], velocidade [length_scale: menor = mais rapido], pausa depois em s)
R = [
 ("E se você tentasse usar a Respiração da Concentração Total de Demon Slayer para cortar uma pedra ao meio com uma katana?",
  "E se você tentasse usar a Respiração da Concentração Total de Dêmon Slêier para cortar uma pedra ao meio com uma katana?", 0.748, 0.3),
 ("Primeiro, você tentaria respirar cada vez mais rápido para aumentar sua força.", None, 0.739, 0.2),
 ("Mas, em poucos segundos, começaria a sentir tontura!", None, 0.767, 0.12),
 ("Isso acontece porque respirar rápido demais elimina CO₂ em excesso do sangue, prejudicando o funcionamento normal do organismo.",
  "Isso acontece porque respirar rápido demais elimina CO dois em excesso do sangue, prejudicando o funcionamento normal do organismo.", 0.72, 0.28),
 ("Então você descobre que os caçadores não respiram desesperadamente.", None, 0.748, 0.1),
 ("Eles controlam a respiração para manter a concentração e coordenar os movimentos.", None, 0.748, 0.24),
 ("Você tenta novamente, mas a espada apenas bate na pedra!", None, 0.748, 0.3),
 ("É aí que você descobre algo sobre os antigos samurais:", None, 0.748, 0.1),
 ("eles valorizavam a concentração chamada Zanshin, que significa manter a atenção constante,", None, 0.748, 0.08),
 ("e o Kime, relacionado à concentração da técnica no momento decisivo.", "e o Kímê, relacionado à concentração da técnica no momento decisivo.", 0.748, 0.28),
 ("Agora você consegue controlar melhor seus movimentos.", None, 0.748, 0.16),
 ("Mas ainda falta alguma coisa...", None, 0.86, 0.32),
 ("Você pesquisa sobre o corpo humano e descobre que os músculos trabalham em conjunto,", None, 0.72, 0.06),
 ("e que a coordenação entre eles é essencial para produzir movimentos eficientes.", None, 0.72, 0.24),
 ("Além disso, descobre que a força de um golpe depende também da velocidade, da massa e da maneira como a energia é transferida.", None, 0.72, 0.28),
 ("Você começa a imaginar que está desbloqueando uma verdadeira Respiração da Concentração Total!", None, 0.748, 0.4),
 ("Finalmente, chega diante da pedra.", None, 0.86, 0.36),
 ("Sua respiração fica calma, sua mente está concentrada", None, 0.888, 0.16),
 ("e a katana começa a brilhar com um efeito parecido com a Respiração das Chamas.", None, 0.842, 3.0),   # campo de chamas (so musica)
 ("Você desfere o golpe...", None, 1.0, 0.63),
 ("A pedra treme...", None, 1.0, 0.45),
 ("Uma enorme rachadura aparece...", None, 1.0, 0.45),
 ("E então...", None, 1.0, 0.77),
 ("CRAAAAACK!", "Craaaaque!", 1.0, 0.41),
 ("A pedra se parte ao meio!", None, 0.94, 0.68),
 ("Agora me conta: qual Respiração de Demon Slayer você tentaria desbloquear na vida real?",
  "Agora me conta: qual Respiração de Dêmon Slêier você tentaria desbloquear na vida real?", 0.86, 0.0),
]
LEAD, TAIL, SR = .15, 1.2, 48000

from piper import PiperVoice, SynthesisConfig
voz = PiperVoice.load(VOZ)
def synth(txt, ls):
    pcm = b''.join(c.audio_int16_bytes for c in voz.synthesize(txt, syn_config=SynthesisConfig(length_scale=ls, noise_scale=.6, noise_w_scale=.7)))
    a = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768
    # 22,05 kHz -> 48 kHz (ffmpeg soxr)
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', '22050', '-ac', '1', '-i', '-', '-af', 'aresample=48000:resampler=soxr', '-f', 'f32le', '-'], input=a.tobytes(), capture_output=True, check=True)
    y = np.frombuffer(p.stdout, dtype=np.float32).copy()
    # corta silencio das pontas (deixa 30 ms)
    e = np.abs(y) > .01; i0 = max(0, np.argmax(e) - int(.03 * SR)); i1 = min(len(y), len(y) - np.argmax(e[::-1]) + int(.03 * SR))
    return y[i0:i1]

import librosa
from faster_whisper import WhisperModel
wm = WhisperModel(FW, device='cpu', compute_type='int8', cpu_threads=4)
import unicodedata, re
def nrm(s): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
def alinha(ref, hyp):
    # casa palavras do texto (ref) com as da transcricao (hyp: [palavra, ini, fim]) por programacao dinamica
    n, m = len(ref), len(hyp); D = np.zeros((n + 1, m + 1)); D[:, 0] = np.arange(n + 1); D[0, :] = np.arange(m + 1); B = {}
    def cost(a, b):
        a, b = nrm(a), nrm(b)
        if a == b: return 0
        if not a or not b: return 1
        import difflib; return 1 - difflib.SequenceMatcher(None, a, b).ratio()
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            D[i, j] = min(D[i - 1, j - 1] + cost(ref[i - 1], hyp[j - 1][0]), D[i - 1, j] + 1, D[i, j - 1] + 1)
    i, j, M = n, m, {}
    while i > 0 and j > 0:
        if D[i, j] == D[i - 1, j - 1] + cost(ref[i - 1], hyp[j - 1][0]): M.setdefault(i - 1, []).append(j - 1); i -= 1; j -= 1
        elif D[i, j] == D[i - 1, j] + 1: i -= 1
        else: M.setdefault(i, []).append(j - 1) if i < n else None; j -= 1
    return M
FR, WD, parts, t = [], [], [], LEAD
for txt, fal, ls, pausa in R:
    y = synth(fal or txt, ls); d = len(y) / SR
    a16 = librosa.resample(y, orig_sr=SR, target_sr=16000); ref = txt.split()
    # varias tentativas (sem/com texto de contexto, com/sem silencio antes): fica a que casa mais palavras com tempos sãos
    best = None
    for pr, pad in [(None, .3), (fal or txt, 0.), (None, 0.), (fal or txt, .3)]:
        segs, _ = wm.transcribe(np.concatenate([np.zeros(int(pad * 16000), np.float32), a16, np.zeros(8000, np.float32)]), language='pt', word_timestamps=True, beam_size=5, initial_prompt=pr)
        hyp = [[w.word.strip(), max(0, w.start - pad), max(0, w.end - pad)] for s in segs for w in s.words]
        M = alinha(ref, hyp); ok = sum(1 for k in range(len(ref)) if M.get(k))
        sane = all(hyp[j][2] - hyp[j][1] < 1.2 for js in M.values() for j in js)
        sc = ok / len(ref) + (0 if sane else -1)
        if best is None or sc > best[0]: best = (sc, hyp, M)
        if sc >= .9: break
    _, hyp, M = best; W = []
    for k, w in enumerate(ref):
        js = M.get(k)
        W.append([w, min(hyp[j][1] for j in js), max(hyp[j][2] for j in js)] if js else [w, None, None])
    # palavras sem par: interpola entre vizinhas; garante ordem e limites
    for k in range(len(W)):
        if W[k][1] is None:
            a = next((W[q][2] for q in range(k - 1, -1, -1) if W[q][2] is not None), 0)
            b = next((W[q][1] for q in range(k + 1, len(W)) if W[q][1] is not None), d)
            nn = next((q for q in range(k + 1, len(W)) if W[q][1] is not None), len(W)) - next((q for q in range(k - 1, -1, -1) if W[q][2] is not None), -1) - 1
            pos = k - next((q for q in range(k - 1, -1, -1) if W[q][2] is not None), -1) - 1
            W[k][1] = a + (b - a) * pos / max(1, nn); W[k][2] = a + (b - a) * (pos + 1) / max(1, nn)
    W[0][1] = min(W[0][1], .05); W[-1][2] = max(W[-1][2], d - .05)
    for k in range(1, len(W)): W[k][1] = max(W[k][1], W[k - 1][1] + .02)
    for k in range(len(W)): W[k][2] = max(W[k][2], W[k][1] + .04)
    FR.append([txt, round(t, 3), round(t + d, 3)]); WD.append([[w, round(t + a, 3), round(t + min(b, d), 3)] for w, a, b in W])
    print(f'{t:6.2f}-{t + d:6.2f}  {txt}  ||  {" ".join(h[0] for h in hyp)}', flush=True)
    parts.append((t, y)); t += d + pausa
TOTAL = t + TAIL
out = np.zeros(int(TOTAL * SR) + 1, np.float32)
for t0, y in parts: i = int(round(t0 * SR)); out[i:i + len(y)] += y
out *= .89 / max(1e-6, np.abs(out).max())
with wave.open('audio/narracao.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
json.dump({'fonte': 'Piper pt_BR-cadu-medium (provisoria)', 'duracao': round(TOTAL, 3), 'frases': FR, 'palavras': WD}, open('audio/roteiro.json', 'w'), ensure_ascii=False, indent=1)
# energia da voz por quadro (60 qps) para boca/legendas/ducking
hop = SR // 60; n = len(out) // hop; env = np.sqrt((out[:n * hop].reshape(n, hop) ** 2).mean(1)); env = np.minimum(1, env / (np.percentile(env[env > 1e-4], 95) + 1e-9))
open('roteiro.js', 'w').write('// gerado por narracao.py / alinhar.py: frases, palavras (tempo real) e energia da voz por quadro\n'
    f'const PHR={json.dumps(FR, ensure_ascii=False)};\nconst PWD={json.dumps(WD, ensure_ascii=False)};\nconst TOTAL_AUDIO={TOTAL:.3f};\n'
    f'const ENV=[{",".join(f"{v:.2f}".rstrip("0").rstrip(".") or "0" for v in env)}];\n')
print(f'TOTAL {TOTAL:.2f} s, fala {sum(len(y) for _, y in parts) / SR:.2f} s')
