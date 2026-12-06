# Gera engine/ground.js: superficies elevadas onde os personagens pisam (calcada, meio-fio, varanda, degraus),
# por cenario, para os pes ficarem na altura certa em vez de afundar nelas.
# Uso: /opt/zv/bin/python tools/ground.py
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', 'blender'))
import bpy, blib, set_street, set_city, set_interiors
from mathutils import Vector
WALK = ('sidewalk', 'curb', 'porch', 'step', 'stp', 'walk')
BUILDERS = [('street', lambda: set_street.build('dusk')), ('street', lambda: set_street.build('blue')), ('city', set_city.SETS['cty'])]
plates, boxes = {}, {}
for nm, fn in BUILDERS:
    blib.CAMS.clear(); blib.MATS.clear(); blib.LEAFSRC.clear(); blib.__dict__.pop('_M', None)
    fn(); bpy.context.evaluated_depsgraph_get()
    for C in blib.CAMS: plates.setdefault(C['name'], nm)
    B = []
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or not o.name.split('.')[0] in WALK: continue
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
        x0, x1 = min(v.x for v in bb), max(v.x for v in bb); y0, y1 = min(v.y for v in bb), max(v.y for v in bb); z1 = max(v.z for v in bb)
        if z1 < .05 or z1 > 1.2: continue
        B.append([round(x0, 3), round(x1, 3), round(y0, 3), round(y1, 3), round(z1, 3)])
    if nm == 'city': B.append([-1.3, 1.3, -11.0, -7.7, .4])   # piso do saguao escuro do predio (no nivel do ultimo degrau)
    boxes.setdefault(nm, sorted(B)); print(nm, len(B), flush=True)
    for k in list(bpy.data.objects): bpy.data.objects.remove(k, do_unlink=True)
open(os.path.join(D, '..', 'engine', 'ground.js'), 'w').write(
    '// gerado por tools/ground.py: caixas [x0,x1,y0,y1,altura do topo] por cenario e cenario de cada plano\n'
    f'const GPLATE = {json.dumps(plates)};\nconst GBOX = {json.dumps(boxes)};\n')
print('ok', len(plates))
