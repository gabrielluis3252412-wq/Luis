# Gera engine/data.js: envelope da voz (30 fps), palavras com tempo, blocos e cameras dos cenarios
import json, wave, os, glob, numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
T = json.load(open('audio/transcricao.json'))
W = [w for s in T['seg'] for w in s['w']]
# correcoes de transcricao
FIX = {'GWT.': 'GWT.', 'Episode': 'Episode'}
w = wave.open('audio/narracao.wav'); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
k = sr // 30; fr = [float(np.sqrt(np.mean(a[j*k:(j+1)*k]**2))) for j in range(len(a)//k)]
m = np.percentile(fr, 97) or 1; fr = [round(min(1, x / m), 3) for x in fr]
cams = {}
for f in glob.glob('plates/*.json'):
    cams[os.path.basename(f)[:-5]] = json.load(open(f))
B = json.load(open('blocos.json'))
open('engine/data.js', 'w').write('const ENV=' + json.dumps(fr) + ';\nconst WORDS=' + json.dumps(W) + ';\nconst BLOCKS=' + json.dumps(B) + ';\nconst DUR=' + str(round(len(a) / sr, 3)) + ';\nconst PLCAM=' + json.dumps(cams) + ';\n')
print('data.js ok', len(fr), 'quadros de envelope,', len(W), 'palavras,', len(cams), 'cameras')
