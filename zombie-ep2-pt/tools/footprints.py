# Lista os obstaculos (moveis, carros, degraus) de um cenario com a pegada no chao: nome x0 x1 y0 y1 z0 z1
# Uso: /opt/zv/bin/python tools/footprints.py SET [xmin xmax ymin ymax]
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'blender'))
import bpy, blib, set_street, set_city, set_interiors
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
nm = a[0]; box = [float(v) for v in a[1:5]] if len(a) >= 5 else None
B = {'street-dusk': lambda: set_street.build('dusk'), 'street-blue': lambda: set_street.build('blue'), 'city': set_city.SETS['cty']}
B.update({'int-' + k: f for k, f in set_interiors.SETS.items()})
B[nm](); bpy.context.evaluated_depsgraph_get()
for o in sorted(bpy.context.scene.objects, key=lambda o: o.name):
    if o.type != 'MESH': continue
    bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
    x0, x1 = min(v.x for v in bb), max(v.x for v in bb); y0, y1 = min(v.y for v in bb), max(v.y for v in bb); z0, z1 = min(v.z for v in bb), max(v.z for v in bb)
    if z1 < .12 or z0 > 1.2 or (x1 - x0 > 6 and y1 - y0 > 6) or max(x1 - x0, y1 - y0) < .15 or o.name.startswith(('book', 'chim', 'corner', 'wf', 'win', 'curt', 'pic', 'frame')): continue
    if box and (x1 < box[0] or x0 > box[1] or y1 < box[2] or y0 > box[3]): continue
    print(f"{o.name:16s} x[{x0:6.2f},{x1:6.2f}] y[{y0:6.2f},{y1:6.2f}] z[{z0:5.2f},{z1:5.2f}]")
