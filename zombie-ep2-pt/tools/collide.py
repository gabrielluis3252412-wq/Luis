# Auditoria de colisao: monta cada cenario do Blender e testa as posicoes registradas por tools/paths.js
# (personagem dentro de um objeto, atravessando um objeto entre dois quadros, ou flutuando acima do piso).
# Uso: /opt/zv/bin/python tools/collide.py paths.json saida.json
import sys, os, json, collections, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'blender'))
import bpy, blib
from mathutils import Vector
from mathutils.bvhtree import BVHTree
R = json.load(open(sys.argv[1])); OUT = sys.argv[2]
byplate = collections.defaultdict(list)
for r in R:
    if not r[7]: byplate[r[2].split('~')[0]].append(r)   # 'ck_wide~s' (lembranca em sepia) usa a camera ck_wide
import set_street, set_interiors, set_gas, set_district, set_radio, set_checkpoint
BUILDERS = [('street-morning', lambda: set_street.build('morning')), ('gas', set_gas.SETS['gas']), ('gin', set_gas.SETS['gin']),
            ('district', set_district.SETS['district']), ('dusk', set_district.SETS['dusk']), ('radio', set_radio.build),
            ('checkpoint', set_checkpoint.build)] + [('int-' + k, f) for k, f in set_interiors.SETS.items() if k.startswith('m')]
done, report = set(), []
def world_bvh(pts, margin=6.0):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; x0, x1, y0, y1 = min(xs) - margin, max(xs) + margin, min(ys) - margin, max(ys) + margin
    dg = bpy.context.evaluated_depsgraph_get(); V, F, names = [], [], []
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or o.hide_render: continue
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
        if max(v.x for v in bb) < x0 or min(v.x for v in bb) > x1 or max(v.y for v in bb) < y0 or min(v.y for v in bb) > y1: continue
        oe = o.evaluated_get(dg); me = oe.to_mesh(); mw = o.matrix_world; b = len(V)
        V += [mw @ v.co for v in me.vertices]
        for p in me.polygons: F.append([b + i for i in p.vertices]); names.append(o.name)
        oe.to_mesh_clear()
    return BVHTree.FromPolygons(V, F, all_triangles=False), names
for nm, fn in BUILDERS:
    blib.CAMS.clear(); blib.MATS.clear(); blib.LEAFSRC.clear(); blib.__dict__.pop('_M', None)
    fn(); cams = {C['name'] for C in blib.CAMS}
    plates = [p for p in byplate if p in cams and p not in done]
    if not plates: continue
    t0 = time.time(); bvh, names = world_bvh([(r[4], r[5]) for p in plates for r in byplate[p]])
    def cast(o, d, dist):
        loc, nor, idx, dd = bvh.ray_cast(Vector(o), Vector(d), dist)
        return (loc, names[idx]) if loc is not None else None
    for p in plates:
        done.add(p); last = {}
        for r in sorted(byplate[p], key=lambda r: (r[1], r[3], r[0])):
            t, sid, _, ch, x, y, z, _, walk = r
            # 1) dentro de algo: raios verticais no corpo (centro + 4 lados)
            for dx, dy in ((0, 0), (.1, 0), (-.1, 0), (0, .1), (0, -.1)):
                h = cast((x + dx, y + dy, z + 1.45), (0, 0, -1), 1.25)
                if h and h[0].z > z + .2: report.append({'plate': p, 'shot': sid, 'ch': ch, 't': t, 'kind': 'inside', 'obj': h[1], 'h': round(h[0].z - z, 2), 'pos': [x, y, z]}); break
            # 2) flutuando: o piso deve estar logo abaixo dos pes
            if z > .05:
                h = cast((x, y, z + .15), (0, 0, -1), .45)
                if not h: report.append({'plate': p, 'shot': sid, 'ch': ch, 't': t, 'kind': 'float', 'obj': '', 'h': z, 'pos': [x, y, z]})
            # 3) atravessou algo entre duas amostras seguidas
            k = (sid, ch); q = last.get(k)
            if q and q[0] < t and t - q[0] < .25:
                d = Vector((x - q[1], y - q[2], 0)); L = d.length
                if L > .01:
                    for hh in (.35, 1.0):
                        h = cast((q[1], q[2], q[3] + hh), d.normalized(), L)
                        if h: report.append({'plate': p, 'shot': sid, 'ch': ch, 't': t, 'kind': 'cross', 'obj': h[1], 'h': hh, 'pos': [x, y, z]}); break
            last[k] = (t, x, y, z)
    print('SET', nm, plates, len(report), round(time.time() - t0, 1), flush=True)
    json.dump(report, open(OUT, 'w'))
print('missing plates:', [p for p in byplate if p not in done])
json.dump(report, open(OUT, 'w')); print('DONE', len(report), flush=True)
