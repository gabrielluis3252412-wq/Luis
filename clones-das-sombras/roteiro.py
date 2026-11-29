# Junta as duas narracoes (ElevenLabs, voz "Will") numa linha do tempo unica e grava roteiro.js:
#   abertura sem voz (ABERTURA s) + parte 1 + pausa + parte 2 + encerramento.
# As frases e palavras vem da transcricao (transcrever.py -> audio/parte1.json, audio/parte2.json).
# Os titulos "Dia 3/5/6/8/11/12" sao falados mas o Whisper os pulou: aqui eles sao achados pela
# energia da voz dentro da pausa entre as frases e inseridos com o tempo real.
# Tambem grava audio/narracao.wav (a voz ja posicionada na linha do tempo) e env.js (energia da voz).
import json, subprocess, numpy as np
ABERTURA, PAUSA = 9.0, 1.2
SR = 16000
def load(f, sr=SR):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32)
TIT = {3: 'Cinco versões de você', 5: 'O começo dos seus projetos', 6: 'Aprender um idioma mais rápido',
       8: 'Quando as experiências se acumulam', 11: 'O que realmente importa', 12: 'A verdadeira vantagem'}
FALTA = {'parte1': [(177.82, 181.30, 3), (325.92, 330.36, 5), (403.98, 408.32, 6)],
         'parte2': [(62.28, 66.30, 8), (250.26, 253.86, 11), (328.44, 332.42, 12)]}
def voiced(y, a, b):
    seg = y[int(a * SR):int(b * SR)]; n = len(seg) // 400; r = np.sqrt((seg[:n * 400].reshape(n, 400) ** 2).mean(1)); on = r > .02
    segs = []; i = 0
    while i < n:
        if on[i]:
            j = i
            while j < n and (on[j] or (j + 6 < n and on[j:j + 6].any())): j += 1   # junta pausas < 0,15 s
            segs.append([a + i * .025, a + j * .025]); i = j
        else: i += 1
    return segs
FR, WD, DIAS = [], [], []
dur = {}
for parte, off in [('parte1', ABERTURA), ('parte2', None)]:
    d = json.load(open(f'audio/{parte}.json')); y = load(f'audio/narracao-{parte}.mp3'); dur[parte] = len(y) / SR
    if off is None: off = ABERTURA + dur['parte1'] + PAUSA
    dur[parte + '_off'] = off
    itens = [(t, a, b, ws) for (t, a, b), ws in zip(d['frases'], d['palavras'])]
    for a, b, n in FALTA[parte]:
        sg = voiced(y, a, b); s0, s1 = sg[0][0], sg[-1][1]
        # "Dia N" = primeiro bloco de voz; o titulo = o resto
        k = 1
        while k < len(sg) and sg[k][0] - sg[k - 1][1] < .3: k += 1
        d1 = sg[k - 1][1]; t0 = sg[k][0] if k < len(sg) else d1
        itens.append((f'Dia {n}', s0, d1, [[f'Dia', s0, (s0 + d1) / 2], [str(n), (s0 + d1) / 2, d1]]))
        itens.append((TIT[n] + '.', t0, s1, [[w, t0 + (s1 - t0) * i / len(TIT[n].split()), t0 + (s1 - t0) * (i + 1) / len(TIT[n].split())] for i, w in enumerate(TIT[n].split())]))
    itens.sort(key=lambda x: x[1])
    for t, a, b, ws in itens:
        FR.append([t, round(a + off, 3), round(b + off, 3)]); WD.append([[w, round(p + off, 3), round(q + off, 3)] for w, p, q in ws])
# correcoes de texto (so para legenda/consulta)
FIX = {'Kagebunshin': 'Kage Bunshin', 'kagebunshin': 'Kage Bunshin', 'Então, crie algumas': 'Então, cria algumas', 'No 12º dia': 'No décimo segundo dia',
       'DIA 7 – O PREÇO DE TER TANTO TEMPO': 'Dia 7. O preço de ter tanto tempo.', 'Dia 4.': 'Dia 4', 'Uma pesquisa, ferramentas': 'Uma pesquisa ferramentas', 'E outra, tenta': 'E outra tenta'}
for f in FR:
    for a, b in FIX.items(): f[0] = f[0].replace(a, b)
for i, f in enumerate(FR):
    if f[0].startswith('Dia ') and len(f[0]) <= 6: DIAS.append([int(f[0][4:]), f[1], i])
    elif f[0].startswith('Dia 7.'): DIAS.append([7, f[1], i])
    elif f[0].startswith('Dia 9.') or f[0].startswith('Dia 10.'): DIAS.append([int(f[0].split('.')[0][4:]), f[1], i])
DIAS.sort()
TOTAL = round(FR[-1][2] + 8.5, 3)
open('roteiro.js', 'w').write('// gerado por roteiro.py\nconst PHR=' + json.dumps(FR, ensure_ascii=False) + ';\nconst PWD=' + json.dumps(WD, ensure_ascii=False) +
                              f';\nconst DIAS={json.dumps(DIAS)};\nconst TOTAL_AUDIO={TOTAL},OFF1={ABERTURA},OFF2={dur["parte2_off"]:.3f};\n')
# voz posicionada na linha do tempo (48 kHz) + energia por quadro (60 por segundo)
R = 48000; out = np.zeros(int(TOTAL * R) + R, dtype=np.float32)
for parte in ['parte1', 'parte2']:
    y = load(f'audio/narracao-{parte}.mp3', R); o = int(dur[parte + '_off'] * R); out[o:o + len(y)] += y
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', 'audio/narracao.wav'], input=out.tobytes(), check=True)
n = len(out) // 800; e = np.sqrt((out[:n * 800].reshape(n, 800) ** 2).mean(1)); e = np.clip(e / np.percentile(e[e > 1e-3], 97), 0, 1)
open('env.js', 'w').write('const ENV=[' + ','.join(f'{v:.2f}'.rstrip('0').rstrip('.') if v > 0 else '0' for v in e) + '];\n')
print('frases', len(FR), 'dias', [d[0] for d in DIAS], 'total', TOTAL, 'off2', dur['parte2_off'])
for f in FR:
    if f[0].startswith('Dia') or len(f[0]) < 40 and f[0][0].isupper() and f in FR[:0]: print(f)
