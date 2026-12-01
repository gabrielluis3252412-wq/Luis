# Confere o render quadro a quadro: luminancia media e diferenca entre quadros vizinhos.
# Aponta (1) flashes/escurecimentos de 1 quadro isolado, (2) saltos grandes dentro de um mesmo plano
# (fora dos cortes), (3) quadros faltando. Uso: python3 verificar.py [pasta=frames]
import json, os, subprocess, sys, numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)))
D = sys.argv[1] if len(sys.argv) > 1 else 'frames'
fs = sorted(f for f in os.listdir(D) if f.endswith('.jpg'))
ids = [int(f[:5]) for f in fs]; miss = sorted(set(range(ids[-1] + 1)) - set(ids))
print(len(fs), 'quadros; faltando:', miss[:20], '...' if len(miss) > 20 else '')
# cortes (inicio de cada plano) lidos do story.html
cuts = json.loads(subprocess.run(['node', '-e', """const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+process.cwd()+'/story.html');
 console.log(JSON.stringify(await p.evaluate(()=>SH.map(s=>s.t0))));await b.close()})()"""], capture_output=True, text=True, cwd=os.getcwd()).stdout)
cutf = set()
for t in cuts:
    for d in range(-3, 4): cutf.add(round(t * 60) + d)
L, prev, df = [], None, []
for f in fs:
    im = Image.open(os.path.join(D, f)); im.draft('L', (180, 320)); a = np.asarray(im.convert('L').resize((90, 160)), dtype=np.float32)
    L.append(a.mean()); df.append(0 if prev is None else np.abs(a - prev).mean()); prev = a
L, df = np.array(L), np.array(df)
fl = [(ids[i], round(L[i] - (L[i - 1] + L[i + 1]) / 2, 1)) for i in range(1, len(L) - 1) if abs(L[i] - (L[i - 1] + L[i + 1]) / 2) > 18 and ids[i] not in cutf]
jm = [(ids[i], round(df[i], 1)) for i in range(1, len(df)) if df[i] > 28 and ids[i] not in cutf]
print('flashes/escurecimentos isolados (fora dos cortes):', fl[:30])
print('saltos grandes dentro de planos:', jm[:40])
print('diferenca media entre quadros: %.2f (mediana %.2f)' % (df.mean(), np.median(df)))
np.save('_pv/lum.npy', np.stack([np.array(ids), L, df]))
