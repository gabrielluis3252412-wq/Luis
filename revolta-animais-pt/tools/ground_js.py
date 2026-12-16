# Monta engine/ground.js a partir de plates/ground.json (gravado pelos scripts do Blender: calcadas, alpendre, degraus).
# Uso: python3 tools/ground_js.py
import json, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
G = json.load(open(os.path.join(D, 'plates', 'ground.json')))
open(os.path.join(D, 'engine', 'ground.js'), 'w').write(
    '// gerado por tools/ground_js.py: caixas [x0,x1,y0,y1,altura do topo] por cenario\n'
    f'const GPLATE = {json.dumps({k: k for k in G})};\nconst GBOX = {json.dumps(G)};\n')
print('ground.js ok', len(G))
