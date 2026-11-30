# =====================================================================
#  KIT DE CENARIOS 3D (Blender 5.3 / Cycles) — "Clones das Sombras"
#  Os cenarios sao escritos nas MESMAS coordenadas do sets.js (x direita, y para cima, z para a camera; piso y=0,
#  parede do fundo z=-3.6) e as cameras vem de cams.json (exportado do sets.js): os personagens 2D continuam
#  pisando exatamente no mesmo lugar. Camada A = fundo; camada B = primeiro plano (o que fica NA FRENTE de quem
#  esta sentado). A camada B some da camera no passe A, mas continua fazendo sombra e rebatendo luz.
# =====================================================================
import bpy, bmesh, math, random, os, json, time
import numpy as np
from mathutils import Vector, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
CAMS = json.load(open(os.path.join(HERE, 'cams.json')))
LAYER = 'A'
_M = {}
# MODO DESENHO (cartoon): sombreamento em 2 tons (Toon BSDF) + cor ambiente chapada, contorno de tinta (Freestyle),
# luz principal que modela tudo (as paredes laterais/teto nao fazem sombra nela) e mancha de sol da janela por spot.
TOON = True
TOONCFG = dict(amb=.56, tint=(.8, .78, 1.0), size=.62, smooth=.03, line=2.4, line_col=(.012, .006, .02), crease=134)
# humor da luz no desenho: luz ambiente (sombra) e luz principal por hora do dia
MOODS = {'dia': dict(amb=.56, tint=(.8, .78, 1.0), key=((-.42, .78, .62), (1, .95, .86), 1.15)),
         'tarde': dict(amb=.4, tint=(.9, .6, .75), key=((-.75, .35, .55), (1, .6, .32), 1.5)),
         'noite': dict(amb=.15, tint=(.42, .5, 1.0), key=((-.4, .75, .5), (.5, .62, 1.0), .5))}
MOOD = ['dia']


def V(x, y, z):
    """coordenadas do sets.js -> Blender (z para cima)"""
    return Vector((x, -z, y))


def reset():
    global _M, LAYER
    RAYS.clear()
    MOOD[0] = 'dia'
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _M = {}
    LAYER = 'A'
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    c = sc.cycles
    c.device = 'CPU'
    c.use_light_tree = True
    c.use_adaptive_sampling = True
    c.adaptive_threshold = .025
    c.adaptive_min_samples = 16
    c.use_denoising = True
    c.denoiser = 'OPENIMAGEDENOISE'
    c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    c.denoising_prefilter = 'ACCURATE'
    c.max_bounces = 8
    c.diffuse_bounces = 4
    c.glossy_bounces = 3
    c.transmission_bounces = 4
    c.transparent_max_bounces = 8
    c.volume_bounces = 0
    c.sample_clamp_indirect = 8
    c.blur_glossy = 1.0
    c.caustics_reflective = False
    c.caustics_refractive = False
    try:
        c.use_guiding = False   # no CPU deste projeto: 25% mais lento sem ganho visivel
    except Exception:
        pass
    sc.render.use_persistent_data = True
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Punchy'
    sc.view_settings.exposure = 0
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_depth = '16'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.film_transparent = False
    sc.render.resolution_percentage = 100
    return sc


def layer(L):
    global LAYER
    LAYER = L


# ---------------------------------------------------------------- nos de material
def _in(n, name):
    for s in n.inputs:
        if s.name == name and s.enabled:
            return s
    return n.inputs[name]


def _out(n, name):
    for s in n.outputs:
        if s.name == name and s.enabled:
            return s
    return n.outputs[name]


class NT:
    """construtor de arvore de nos"""

    def __init__(self, m):
        self.m = m
        self.t = m.node_tree
        self.bsdf = next(n for n in self.t.nodes if n.type == 'BSDF_PRINCIPLED')
        self.out = next(n for n in self.t.nodes if n.type == 'OUTPUT_MATERIAL')

    def n(self, typ, **kw):
        node = self.t.nodes.new(typ)
        for k, v in kw.items():
            if k.startswith('i_'):
                _in(node, k[2:].replace('_', ' ')).default_value = v
            else:
                setattr(node, k, v)
        return node

    def link(self, a, b):
        self.t.links.new(a, b)

    def coord(self, kind='Object'):
        return _out(self.n('ShaderNodeTexCoord'), kind)

    def mapping(self, vec, scale=(1, 1, 1), loc=(0, 0, 0), rot=(0, 0, 0)):
        m = self.n('ShaderNodeMapping')
        self.link(vec, _in(m, 'Vector'))
        _in(m, 'Scale').default_value = scale
        _in(m, 'Location').default_value = loc
        _in(m, 'Rotation').default_value = rot
        return _out(m, 'Vector')

    def noise(self, vec, scale=5, detail=4, rough=.5, dist=0):
        n = self.n('ShaderNodeTexNoise')
        self.link(vec, _in(n, 'Vector'))
        _in(n, 'Scale').default_value = scale
        _in(n, 'Detail').default_value = detail
        _in(n, 'Roughness').default_value = rough
        _in(n, 'Distortion').default_value = dist
        return n

    def ramp(self, fac, stops, interp='LINEAR'):
        r = self.n('ShaderNodeValToRGB')
        self.link(fac, _in(r, 'Fac'))
        cr = r.color_ramp
        cr.interpolation = interp
        while len(cr.elements) < len(stops):
            cr.elements.new(0.5)
        for e, (p, c) in zip(cr.elements, stops):
            e.position = p
            e.color = (*c[:3], 1) if len(c) == 3 else c
        return _out(r, 'Color')

    def mix(self, fac, a, b, blend='MIX'):
        m = self.n('ShaderNodeMix', data_type='RGBA', blend_type=blend)
        if isinstance(fac, (int, float)):
            _in(m, 'Factor').default_value = fac
        else:
            self.link(fac, _in(m, 'Factor'))
        for s, v in ((6, a), (7, b)):
            sock = m.inputs[s]
            if isinstance(v, (tuple, list)):
                sock.default_value = (*v[:3], 1)
            else:
                self.link(v, sock)
        return m.outputs[2]

    def math(self, op, a, b=0.0, c=None, clamp=False):
        m = self.n('ShaderNodeMath', operation=op, use_clamp=bool(clamp))
        for i, v in enumerate((a, b) if c is None else (a, b, c)):
            if isinstance(v, (int, float)):
                m.inputs[i].default_value = v
            else:
                self.link(v, m.inputs[i])
        return m.outputs[0]

    def sep(self, vec):
        s = self.n('ShaderNodeSeparateXYZ')
        self.link(vec, s.inputs[0])
        return s.outputs

    def comb(self, x=0.0, y=0.0, z=0.0):
        c = self.n('ShaderNodeCombineXYZ')
        for i, v in enumerate((x, y, z)):
            if isinstance(v, (int, float)):
                c.inputs[i].default_value = v
            else:
                self.link(v, c.inputs[i])
        return c.outputs[0]

    def bump(self, height, strength=.1, dist=.01, normal=None):
        b = self.n('ShaderNodeBump')
        self.link(height, _in(b, 'Height'))
        _in(b, 'Strength').default_value = strength
        _in(b, 'Distance').default_value = dist
        if normal is not None:
            self.link(normal, _in(b, 'Normal'))
        return _out(b, 'Normal')

    def set(self, name, v):
        s = _in(self.bsdf, name)
        if isinstance(v, (int, float)):
            s.default_value = v
        elif isinstance(v, (tuple, list)):
            s.default_value = (*v[:3], 1) if len(s.default_value) == 4 else v
        else:
            self.link(v, s)


def _new(name):
    if name in _M:
        return None
    m = bpy.data.materials.new(name)
    _M[name] = m
    return m


def _var(t, col, amt=.06, scale=2.5, vec=None):
    """leve variacao de cor (superficie nunca chapada)"""
    if amt <= 0:
        return col
    nz = t.noise(vec or t.coord('Object'), scale=scale, detail=2)
    f = t.math('MULTIPLY_ADD', _out(nz, 'Fac'), amt * 2, 1 - amt)
    m = t.n('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY')
    _in(m, 'Factor').default_value = 1
    m.inputs[6].default_value = (*col[:3], 1)
    c = t.comb(f, f, f)
    t.link(c, m.inputs[7])
    return m.outputs[2]


def solid(name, col, rough=.5, metal=0, coat=0, sheen=0, spec=.5, var=.05, bump=0, bscale=40, emit=None, estr=0):
    if name in _M:
        return _M[name]
    m = _new(name)
    t = NT(m)
    t.set('Base Color', _var(t, col, var) if var else col)
    rn = t.noise(t.coord('Object'), scale=6, detail=2)
    t.set('Roughness', t.math('MULTIPLY_ADD', _out(rn, 'Fac'), .16, rough - .08, clamp=True))
    t.set('Metallic', metal)
    t.set('Specular IOR Level', spec)
    if coat:
        t.set('Coat Weight', coat)
        t.set('Coat Roughness', .08)
    if sheen:
        t.set('Sheen Weight', sheen)
        t.set('Sheen Roughness', .5)
    if bump:
        bn = t.noise(t.coord('Object'), scale=bscale, detail=3)
        t.set('Normal', t.bump(_out(bn, 'Fac'), strength=bump, dist=.005))
    if emit:
        t.set('Emission Color', emit)
        t.set('Emission Strength', estr)
    return m


def wood(name, light, dark, rough=.42, scale=1.0, planks=None, axis='X', coat=.15, var=.08):
    """madeira: fibras esticadas ao longo do eixo + aneis suaves; planks=(comprimento, largura) -> tabuas com juntas"""
    if name in _M:
        return _M[name]
    m = _new(name)
    t = NT(m)
    co = t.coord('Object')
    sx, sy = (1, 18) if axis == 'X' else (18, 1)
    fib = t.noise(t.mapping(co, scale=(sx * 2 * scale, sy * 2 * scale, 18 * 2 * scale)), scale=3.0, detail=4, rough=.62, dist=.3)
    w = t.n('ShaderNodeTexWave', wave_type='BANDS', bands_direction='X' if axis == 'X' else 'Y', wave_profile='SIN')
    t.link(t.mapping(co, scale=(sx * .25 * scale, sy * .25 * scale, 4 * scale)), _in(w, 'Vector'))
    _in(w, 'Scale').default_value = 2.0
    _in(w, 'Distortion').default_value = 3.5
    _in(w, 'Detail').default_value = 2
    g = t.math('ADD', t.math('MULTIPLY', _out(fib, 'Fac'), .75), t.math('MULTIPLY', _out(w, 'Fac'), .25))
    if TOON:   # desenho: tabua chapada (sem veio), so a variacao de tom por tabua e as juntas
        dark = light
    col = t.ramp(g, [(.3, dark), (.7, light)])
    hgt = t.math('MULTIPLY', g, .3)
    if planks:
        L, Wd = planks
        p2 = t.sep(co)
        vec2 = t.comb(p2[0], p2[1], 0) if axis == 'X' else t.comb(p2[1], p2[0], 0)
        br = t.n('ShaderNodeTexBrick', offset=.5, offset_frequency=2)
        t.link(vec2, _in(br, 'Vector'))
        _in(br, 'Color1').default_value = (1, 1, 1, 1)
        _in(br, 'Color2').default_value = (.78, .74, .7, 1)
        _in(br, 'Mortar').default_value = (.25, .2, .16, 1)
        _in(br, 'Scale').default_value = 1
        _in(br, 'Mortar Size').default_value = .003
        _in(br, 'Mortar Smooth').default_value = .4
        _in(br, 'Bias').default_value = 0
        _in(br, 'Brick Width').default_value = L
        _in(br, 'Row Height').default_value = Wd
        col = t.mix(1, col, _out(br, 'Color'), 'MULTIPLY')
        seam = t.math('SUBTRACT', 1, _out(br, 'Fac'))
        hgt = t.math('ADD', t.math('MULTIPLY', g, .1), seam)
    t.set('Base Color', col)
    rn = t.noise(co, scale=3, detail=2)
    t.set('Roughness', t.math('MULTIPLY_ADD', _out(rn, 'Fac'), .16, rough - .08, clamp=True))
    t.set('Normal', t.bump(hgt, strength=.1 if planks else .04, dist=.004))
    if coat:
        t.set('Coat Weight', coat)
        t.set('Coat Roughness', .14)
    return m


def plaster(name, col, rough=.82, var=.035, bump=.06):
    if name in _M:
        return _M[name]
    m = _new(name)
    t = NT(m)
    co = t.coord('Object')
    t.set('Base Color', _var(t, col, var, 1.4))
    t.set('Roughness', rough)
    bn = t.noise(co, scale=55, detail=3, rough=.65)
    t.set('Normal', t.bump(_out(bn, 'Fac'), strength=bump, dist=.003))
    return m


def stripes(name, c1, c2, width=.16, axis=0, rough=.75):
    """papel de parede listrado (eixo 0 = X, 1 = Y do objeto)"""
    if name in _M:
        return _M[name]
    m = _new(name)
    t = NT(m)
    co = t.coord('Object')
    p = t.sep(co)
    f = t.math('FRACT', t.math('DIVIDE', p[axis], width))
    s = t.math('GREATER_THAN', f, .5)
    t.set('Base Color', _var(t, (1, 1, 1), .03, 1.5) if False else t.mix(s, c1, c2))
    t.set('Roughness', rough)
    bn = t.noise(co, scale=70, detail=3)
    t.set('Normal', t.bump(_out(bn, 'Fac'), strength=.05, dist=.003))
    return m


def tiles(name, col, grout, size=.15, rough=.18, plane='XZ', offset=0., var=.07, w=None):
    """azulejos / pisos: plane = eixos do objeto usados (XZ parede de frente, YZ parede lateral, XY piso)"""
    if name in _M:
        return _M[name]
    m = _new(name)
    t = NT(m)
    co = t.coord('Object')
    p = t.sep(co)
    ax = {'X': 0, 'Y': 1, 'Z': 2}
    vec = t.comb(p[ax[plane[0]]], p[ax[plane[1]]], 0)
    br = t.n('ShaderNodeTexBrick', offset=offset, offset_frequency=2)
    t.link(vec, _in(br, 'Vector'))
    _in(br, 'Color1').default_value = (*col, 1)
    _in(br, 'Color2').default_value = (*[c * (1 - var * 1.6) for c in col], 1)
    _in(br, 'Mortar').default_value = (*grout, 1)
    _in(br, 'Scale').default_value = 1
    _in(br, 'Mortar Size').default_value = size * .045
    _in(br, 'Mortar Smooth').default_value = .25
    _in(br, 'Brick Width').default_value = w or size
    _in(br, 'Row Height').default_value = size
    t.set('Base Color', _out(br, 'Color'))
    rr = t.math('MULTIPLY_ADD', _out(br, 'Fac'), .55, rough)
    t.set('Roughness', rr)
    t.set('Normal', t.bump(t.math('SUBTRACT', 1, _out(br, 'Fac')), strength=.35, dist=.004))
    return m


def fabric(name, col, rough=.88, sheen=.7, var=.06, scale=1.):
    if name in _M:
        return _M[name]
    m = _new(name)
    t = NT(m)
    co = t.coord('Object')
    t.set('Base Color', _var(t, col, var, 3 * scale))
    t.set('Roughness', rough)
    t.set('Sheen Weight', sheen)
    t.set('Sheen Roughness', .45)
    t.set('Sheen Tint', tuple(min(1, c * 1.6 + .08) for c in col))
    bn = t.noise(t.mapping(co, scale=(scale, scale, scale)), scale=180, detail=2)
    t.set('Normal', t.bump(_out(bn, 'Fac'), strength=.12, dist=.002))
    return m


def metal(name, col, rough=.3):
    return solid(name, col, rough=rough, metal=1, var=.02, spec=.5)


def emissive(name, col, strength=4, base=None):
    if name in _M:
        return _M[name]
    m = _new(name)
    t = NT(m)
    t.set('Base Color', base or col)
    t.set('Emission Color', col)
    t.set('Emission Strength', strength)
    t.set('Roughness', .4)
    return m


def leaf(name, col, var=.12):
    if name in _M:
        return _M[name]
    m = _new(name)
    t = NT(m)
    co = t.coord('Object')
    c = _var(t, col, var, 4)
    t.set('Base Color', c)
    t.set('Roughness', .45)
    t.set('Specular IOR Level', .55)
    tr = t.n('ShaderNodeBsdfTranslucent')
    t.link(c, _in(tr, 'Color'))
    mx = t.n('ShaderNodeMixShader')
    _in(mx, 'Fac').default_value = .22
    t.link(_out(t.bsdf, 'BSDF'), mx.inputs[1])
    t.link(_out(tr, 'BSDF'), mx.inputs[2])
    t.link(mx.outputs[0], _in(t.out, 'Surface'))
    return m


def palette(name, cols, rough=.55, band=None, sheen=0):
    """cor aleatoria por objeto (livros, potes...) a partir de uma paleta; band = faixa clara (lombada)"""
    if name in _M:
        return _M[name]
    m = _new(name)
    t = NT(m)
    oi = t.n('ShaderNodeObjectInfo')
    n = len(cols)
    c = t.ramp(_out(oi, 'Random'), [(i / n, cols[i]) for i in range(n)], 'CONSTANT')
    if band:
        g = t.sep(t.coord('Generated'))
        b1 = t.math('GREATER_THAN', g[2], band[0])
        b2 = t.math('LESS_THAN', g[2], band[1])
        bm = t.math('MULTIPLY', b1, b2)
        c = t.mix(t.math('MULTIPLY', bm, .55), c, (1, .95, .82))
    t.set('Base Color', c)
    t.set('Roughness', rough)
    if sheen:
        t.set('Sheen Weight', sheen)
    return m


def poster(name, bg, shape, accent, kind=0, rough=.55, vax=1):
    """arte de quadro/poster: fundo + forma (circulo / faixas / montanhas) + linhas de 'texto'"""
    if name in _M:
        return _M[name]
    m = _new(name)
    t = NT(m)
    g = t.sep(t.coord('Generated'))
    u, v = g[0], g[vax]
    du = t.math('SUBTRACT', u, .5)
    dv = t.math('SUBTRACT', v, .58)
    if kind == 0:  # sol / circulo
        d = t.math('SQRT', t.math('ADD', t.math('MULTIPLY', du, du), t.math('MULTIPLY', dv, dv)))
        f = t.math('LESS_THAN', d, .26)
    elif kind == 1:  # montanhas
        f = t.math('LESS_THAN', v, t.math('ADD', .35, t.math('MULTIPLY', t.math('ABSOLUTE', t.math('SINE', t.math('MULTIPLY', u, 7.5))), .28)))
    else:  # faixas diagonais
        f = t.math('GREATER_THAN', t.math('FRACT', t.math('MULTIPLY', t.math('ADD', u, v), 3.0)), .55)
    c = t.mix(f, bg, shape)
    # linhas de texto na base
    ln = t.math('MULTIPLY', t.math('LESS_THAN', v, .2), t.math('GREATER_THAN', v, .07))
    ln = t.math('MULTIPLY', ln, t.math('GREATER_THAN', t.math('FRACT', t.math('MULTIPLY', v, 22)), .5))
    ln = t.math('MULTIPLY', ln, t.math('MULTIPLY', t.math('GREATER_THAN', u, .12), t.math('LESS_THAN', u, .88)))
    c = t.mix(t.math('MULTIPLY', ln, .85), c, accent)
    t.set('Base Color', c)
    t.set('Roughness', rough)
    return m


# ---------------------------------------------------------------- objetos
def _obj(name, bm, mat, loc, ry=0, rx=0, rz=0, bev=0., seg=2, sub=0, smooth=True, sharp=35, L=None, shadow=True):
    me = bpy.data.meshes.new(name)
    if smooth:
        for f in bm.faces:
            f.smooth = True
    bm.to_mesh(me)
    bm.free()
    if smooth:
        me.set_sharp_from_angle(angle=math.radians(sharp))
    if mat is not None:
        if isinstance(mat, (list, tuple)):
            for mm in mat:
                me.materials.append(mm)
        else:
            me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = V(*loc)
    ob.rotation_mode = 'XYZ'
    ob.rotation_euler = Euler((rx, -rz, ry), 'XYZ')
    ob['L'] = L or LAYER
    if bev > 0:
        md = ob.modifiers.new('bev', 'BEVEL')
        md.width = bev
        md.segments = seg
        md.limit_method = 'ANGLE'
        md.angle_limit = math.radians(40)
        md.harden_normals = True
    if sub:
        md = ob.modifiers.new('sub', 'SUBSURF')
        md.levels = sub
        md.render_levels = sub
    if not shadow:
        ob.visible_shadow = False
    return ob


def box(x, y, z, w, h, d, mat, bev=.006, seg=2, ry=0, rx=0, rz=0, sub=0, L=None, name='box', shadow=True):
    """caixa centrada em (x,y,z) com largura w (x), altura h (y), profundidade d (z) — igual ao Bx do sets.js"""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)
    bev = min(bev, w * .45, h * .45, d * .45)
    return _obj(name, bm, mat, (x, y, z), ry, rx, rz, bev, seg, sub, L=L, shadow=shadow)


def cyl(x, y, z, rt, rb, h, mat, seg=32, ry=0, rx=0, rz=0, bev=.003, L=None, name='cyl', caps=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=seg, radius1=rb, radius2=rt, depth=h)
    bev = min(bev, h * .4, max(rt, rb) * .4)
    return _obj(name, bm, mat, (x, y, z), ry, rx, rz, bev, 2, L=L, sharp=40)


def sph(x, y, z, r, mat, seg=24, sx=1, sy=1, sz=1, L=None, name='sph', ry=0, rx=0):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(8, seg // 2), radius=r)
    bmesh.ops.scale(bm, vec=(sx, sz, sy), verts=bm.verts)
    return _obj(name, bm, mat, (x, y, z), ry, rx, L=L, sharp=80)


def lathe(prof, x, y, z, mat, seg=40, L=None, name='lathe', cap_top=False, cap_bot=True):
    """perfil [(raio, altura), ...] de baixo para cima girado em torno do eixo vertical"""
    bm = bmesh.new()
    rings = []
    for r, h in prof:
        ring = []
        for i in range(seg):
            a = i / seg * 2 * math.pi
            ring.append(bm.verts.new((math.cos(a) * r, math.sin(a) * r, h)))
        rings.append(ring)
    for k in range(len(rings) - 1):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]))
    if cap_bot and prof[0][0] > 1e-4:
        bm.faces.new(list(reversed(rings[0])))
    if cap_top and prof[-1][0] > 1e-4:
        bm.faces.new(rings[-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _obj(name, bm, mat, (x, y, z), L=L, sharp=50)


def plane(x, y, z, w, d, mat, ry=0, rx=0, rz=0, L=None, name='plane'):
    """plano horizontal (w em x, d em z) na altura y; rx=pi/2 deixa em pe virado para a camera"""
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=.5)
    bmesh.ops.scale(bm, vec=(w, d, 1), verts=bm.verts)
    return _obj(name, bm, mat, (x, y, z), ry, rx, rz, smooth=False, L=L)


def panel(x, y, z, w, h, mat, ry=0, L=None, name='panel'):
    """plano vertical virado para +z (camera), centro (x,y,z)"""
    return plane(x, y, z, w, h, mat, ry=ry, rx=math.pi / 2, L=L, name=name)


def tube(pts, r, mat, L=None, name='tube', res=2):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = res
    cu.use_fill_caps = True
    sp = cu.splines.new('POLY')
    sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts):
        v = V(*q)
        p.co = (v.x, v.y, v.z, 1)
    ob = bpy.data.objects.new(name, cu)
    cu.materials.append(mat)
    bpy.context.scene.collection.objects.link(ob)
    ob['L'] = L or LAYER
    return ob


def smooth_tube(pts, r, mat, L=None, name='stube', n=12):
    """tubo por curva suave (catmull-rom amostrada). Pontos em coords do sets.js; Vector = ja convertido com V()"""
    P = [Vector((p.x, p.z, -p.y)) if isinstance(p, Vector) else Vector(p) for p in pts]
    out = []
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for k in range(n):
            s = k / n
            s2, s3 = s * s, s * s * s
            q = .5 * ((2 * p1) + (-p0 + p2) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s2 + (-p0 + 3 * p1 - 3 * p2 + p3) * s3)
            out.append(tuple(q))
    out.append(tuple(P[-1]))
    return tube(out, r, mat, L=L, name=name)


def join(obs, name='grupo'):
    """junta objetos (menos objetos = cena mais leve)"""
    obs = [o for o in obs if o is not None]
    if len(obs) < 2:
        return obs[0] if obs else None
    with bpy.context.temp_override(active_object=obs[0], selected_editable_objects=obs, selected_objects=obs):
        bpy.ops.object.join()
    obs[0].name = name
    return obs[0]


# ---------------------------------------------------------------- moveis / objetos reutilizaveis
def wall_openings(z, x0, x1, y0, y1, th, mat, holes=(), axis='z', name='parede', L=None):
    """parede (plano z constante, ou x constante se axis='x') com aberturas [(cx, cy, w, h)] (janelas/portas)"""
    xs = sorted({x0, x1, *[h[0] - h[2] / 2 for h in holes], *[h[0] + h[2] / 2 for h in holes]})
    parts = []
    for a, b in zip(xs[:-1], xs[1:]):
        mid = (a + b) / 2
        cut = [h for h in holes if h[0] - h[2] / 2 <= mid <= h[0] + h[2] / 2]
        ys = [y0, y1]
        for h in cut:
            ys += [h[1] - h[3] / 2, h[1] + h[3] / 2]
        ys = sorted(ys)
        for c, d in zip(ys[:-1], ys[1:]):
            ym = (c + d) / 2
            if any(h[1] - h[3] / 2 <= ym <= h[1] + h[3] / 2 for h in cut):
                continue
            if d - c < 1e-4 or b - a < 1e-4:
                continue
            if axis == 'z':
                parts.append(box(mid, ym, z, b - a, d - c, th, mat, bev=0, L=L, name=name))
            else:
                parts.append(box(z, ym, mid, th, d - c, b - a, mat, bev=0, L=L, name=name))
    return join(parts, name)


def window(x, y, z, w, h, frame, sill=None, mullions=1, depth=.3, axis='z', L=None, panes=2):
    """caixilho de janela (sem vidro: a luz entra limpa) no vao (x,y,w,h) de uma parede em z"""
    fw = .07
    obs = []
    if axis == 'z':
        obs += [box(x, y + h / 2 - fw / 2, z, w, fw, depth, frame), box(x, y - h / 2 + fw / 2, z, w, fw, depth, frame),
                box(x - w / 2 + fw / 2, y, z, fw, h, depth, frame), box(x + w / 2 - fw / 2, y, z, fw, h, depth, frame)]
        for i in range(1, panes):
            obs.append(box(x - w / 2 + w * i / panes, y, z, .05, h, .08, frame))
        for i in range(1, mullions + 1):
            obs.append(box(x, y - h / 2 + h * i / (mullions + 1), z, w, .035, .06, frame))
        # moldura externa e peitoril
        obs += [box(x, y + h / 2 + .05, z + depth / 2 + .01, w + .22, .1, .04, frame), box(x - w / 2 - .06, y, z + depth / 2 + .01, .1, h + .2, .04, frame),
                box(x + w / 2 + .06, y, z + depth / 2 + .01, .1, h + .2, .04, frame)]
        if sill is not False:
            obs.append(box(x, y - h / 2 - .03, z + depth / 2 + .06, w + .34, .06, .2, sill or frame, bev=.012))
    else:
        obs += [box(x, y + h / 2 - fw / 2, z, depth, fw, w, frame), box(x, y - h / 2 + fw / 2, z, depth, fw, w, frame),
                box(x, y, z - w / 2 + fw / 2, depth, h, fw, frame), box(x, y, z + w / 2 - fw / 2, depth, h, fw, frame)]
        for i in range(1, panes):
            obs.append(box(x, y, z - w / 2 + w * i / panes, .08, h, .05, frame))
    return join(obs, 'janela')


def curtain(x0, x1, ytop, ybot, z, mat, folds=7, amp=.05, rod=None, L=None):
    """cortina com dobras (plano ondulado)"""
    bm = bmesh.new()
    nx, ny = 64, 6
    vs = []
    for j in range(ny + 1):
        row = []
        for i in range(nx + 1):
            s = i / nx
            xx = x0 + (x1 - x0) * s
            yy = ybot + (ytop - ybot) * j / ny
            zz = z + amp * math.sin(s * folds * 2 * math.pi) * (1 + .25 * (1 - j / ny))
            row.append(bm.verts.new(V(xx, yy, zz)))
        vs.append(row)
    for j in range(ny):
        for i in range(nx):
            bm.faces.new((vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = _obj('cortina', bm, mat, (0, 0, 0), sharp=89, L=L)
    md = ob.modifiers.new('sol', 'SOLIDIFY')
    md.thickness = .012
    if rod:
        cyl((x0 + x1) / 2, ytop + .04, z, .018, .018, abs(x1 - x0) + .3, rod, rz=math.pi / 2, L=L)
    return ob


def books_row(x0, x1, y, z, depth, hmax, mat, rng, lean_end=True, L=None, gap=.003):
    """fileira de livros de pe (lombadas para a camera), alturas e espessuras variadas"""
    x = x0
    obs = []
    while x < x1 - .03:
        t = rng.uniform(.022, .055)
        if x + t > x1:
            break
        hh = hmax * rng.uniform(.72, 1)
        d = depth * rng.uniform(.8, 1)
        obs.append(box(x + t / 2, y + hh / 2, z - (depth - d) / 2, t, hh, d, mat, bev=.0025, L=L, name='livro'))
        x += t + gap
        if rng.random() < .06 and x < x1 - .25:  # pilha deitada
            for k in range(rng.randint(2, 4)):
                tt = rng.uniform(.025, .04)
                obs.append(box(x + .1, y + tt / 2 + k * tt, z, .2, tt, depth * .9, mat, bev=.0025, ry=rng.uniform(-.15, .15), L=L, name='livro'))
            x += .22
    return obs


def pot_plant(x, z, s, pot_mat, leaf_mat, rng, y=0., kind='bush', L=None, soil=None):
    """vaso com planta estilizada: 'bush' (folhas ovais em tufos), 'tall' (folhas longas), 'mon' (costela-de-adao)"""
    obs = [lathe([(.13 * s, 0), (.16 * s, .03 * s), (.185 * s, .30 * s), (.2 * s, .31 * s), (.2 * s, .345 * s), (.17 * s, .345 * s)], x, y, z, pot_mat, L=L, name='vaso')]
    obs.append(cyl(x, y + .32 * s, z, .17 * s, .17 * s, .02, soil or solid('terra', (.18, .11, .07), .95), L=L))
    yb = y + .33 * s
    n = {'bush': 26, 'tall': 16, 'mon': 9}[kind]
    for i in range(n):
        a = rng.uniform(0, 2 * math.pi)
        if kind == 'tall':
            el = rng.uniform(.9, 1.35)
            ln = rng.uniform(.45, .75) * s
            wd = .07 * s
        elif kind == 'mon':
            el = rng.uniform(.5, 1.1)
            ln = rng.uniform(.35, .5) * s
            wd = .2 * s
        else:
            el = rng.uniform(.2, 1.2)
            ln = rng.uniform(.18, .3) * s
            wd = .1 * s
        dx, dz = math.cos(a), math.sin(a)
        stem = ln * (1.2 if kind == 'mon' else .5)
        px, py, pz = x + dx * math.cos(el) * stem * .5, yb + math.sin(el) * stem, z + dz * math.cos(el) * stem * .5
        if kind == 'mon':
            smooth_tube([V(x, yb, z), V(x + dx * .05 * s, yb + stem * .5, z + dz * .05 * s), V(px, py, pz)], .008 * s, leaf_mat, L=L)
        obs.append(_leaf(px, py, pz, ln, wd, a, el, leaf_mat, L, rng, kind))
    return obs


def _leaf(x, y, z, ln, wd, az, el, mat, L, rng, kind):
    """folha: elipse curvada (bmesh) apontando para fora"""
    bm = bmesh.new()
    nu, nv = 8, 4
    vs = []
    for i in range(nu + 1):
        s = i / nu
        half = wd * .5 * math.sin(math.pi * s) ** (.8 if kind != 'tall' else 1.4)
        row = []
        for j in range(nv + 1):
            tt = j / nv * 2 - 1
            px = s * ln
            py = tt * half
            pz = -(s * s) * ln * .35 + abs(tt) * half * .25
            row.append(bm.verts.new((px, py, pz)))
        vs.append(row)
    for i in range(nu):
        for j in range(nv):
            f = (vs[i][j], vs[i + 1][j], vs[i + 1][j + 1], vs[i][j + 1])
            try:
                bm.faces.new(f)
            except ValueError:
                pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    ob = _obj('folha', bm, mat, (x, y, z), sharp=89, L=L)
    ob.rotation_euler = Euler((rng.uniform(-.3, .3), -el, -az), 'XYZ')
    md = ob.modifiers.new('sol', 'SOLIDIFY')
    md.thickness = .004
    return ob


def lamp_shade(x, y, z, r0, r1, h, mat_shade, on=False, col=(1, .78, .5), energy=40, L=None, inner=None):
    obs = [lathe([(r0, 0), (r1, h)], x, y, z, mat_shade, cap_bot=False, L=L, name='cupula')]
    md = obs[0].modifiers.new('sol', 'SOLIDIFY')
    md.thickness = .006
    if on:
        point_light((x, y + h * .45, z), col, energy, radius=.04)
        obs.append(sph(x, y + h * .45, z, .035, emissive('lamp_bulb', col, 30), L=L))
    return obs


# ---------------------------------------------------------------- luzes
def _light(name, typ, loc, col, energy, rot=None):
    ld = bpy.data.lights.new(name, typ)
    ld.color = col[:3]
    ld.energy = energy
    ob = bpy.data.objects.new(name, ld)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = V(*loc) if loc is not None else (0, 0, 0)
    if rot is not None:
        ob.rotation_euler = rot
    return ob


def _aim(src, dst):
    d = V(*dst) - V(*src)
    return d.to_track_quat('-Z', 'Y').to_euler()


def sun(to_sun, col=(1, .95, .85), strength=3., angle=1.2):
    """to_sun: vetor (coords do sets.js) apontando PARA o sol"""
    d = -V(*to_sun).normalized()
    ob = _light('sol', 'SUN', None, col, strength, d.to_track_quat('-Z', 'Y').to_euler())
    ob.data.angle = math.radians(angle)
    return ob


def area_light(loc, target, w, h=None, col=(1, 1, 1), energy=100, portal=False, spread=180, name='area', visible=False):
    ob = _light(name, 'AREA', loc, col, energy, _aim(loc, target))
    ob.data.shape = 'RECTANGLE'
    ob.data.size = w
    ob.data.size_y = h or w
    ob.data.spread = math.radians(spread)
    if portal:
        ob.data.cycles.is_portal = True
    ob.visible_camera = visible
    return ob


def point_light(loc, col=(1, .8, .55), energy=50, radius=.05, name='ponto'):
    ob = _light(name, 'POINT', loc, col, energy)
    ob.data.shadow_soft_size = radius
    return ob


def spot_light(loc, target, col=(1, .85, .6), energy=200, angle=60, blend=.4, radius=.05, name='spot'):
    ob = _light(name, 'SPOT', loc, col, energy, _aim(loc, target))
    ob.data.spot_size = math.radians(angle)
    ob.data.spot_blend = blend
    ob.data.shadow_soft_size = radius
    return ob


def world_sky(to_sun, strength=1., sky='MULTIPLE_SCATTERING', elev=None, air=1., dust=1., ozone=1., tint=None, sat=1.):
    w = bpy.data.worlds.new('mundo')
    bpy.context.scene.world = w
    t = w.node_tree
    bg = next(n for n in t.nodes if n.type == 'BACKGROUND')
    sk = t.nodes.new('ShaderNodeTexSky')
    sk.sky_type = sky
    sk.sun_disc = False
    d = V(*to_sun).normalized()
    sk.sun_elevation = elev if elev is not None else math.asin(max(-1, min(1, d.z)))
    sk.sun_rotation = math.atan2(d.x, d.y) if False else (math.atan2(-d.x, d.y) + math.pi) % (2 * math.pi)
    try:
        sk.air_density, sk.aerosol_density, sk.ozone_density = air, dust, ozone
    except Exception:
        pass
    out = sk.outputs[0]
    if tint is not None or sat != 1:
        hs = t.nodes.new('ShaderNodeHueSaturation')
        hs.inputs['Saturation'].default_value = sat
        t.links.new(out, hs.inputs['Color'])
        out = hs.outputs[0]
        if tint is not None:
            mx = t.nodes.new('ShaderNodeMix')
            mx.data_type = 'RGBA'
            mx.blend_type = 'MULTIPLY'
            mx.inputs[0].default_value = 1
            t.links.new(out, mx.inputs[6])
            mx.inputs[7].default_value = (*tint, 1)
            out = mx.outputs[2]
    t.links.new(out, bg.inputs['Color'])
    bg.inputs['Strength'].default_value = strength
    return w


def world_night(top=(.006, .012, .045), hor=(.04, .06, .16), strength=1., stars=True):
    """ceu noturno: degrade do horizonte ao zenite + estrelas"""
    w = bpy.data.worlds.new('mundo')
    bpy.context.scene.world = w
    t = w.node_tree
    bg = next(n for n in t.nodes if n.type == 'BACKGROUND')
    tc = t.nodes.new('ShaderNodeTexCoord')
    sp = t.nodes.new('ShaderNodeSeparateXYZ')
    t.links.new(tc.outputs['Generated'], sp.inputs[0])
    r = t.nodes.new('ShaderNodeValToRGB')
    t.links.new(sp.outputs[2], r.inputs[0])
    r.color_ramp.elements[0].position = .5
    r.color_ramp.elements[0].color = (*hor, 1)
    r.color_ramp.elements[1].position = .8
    r.color_ramp.elements[1].color = (*top, 1)
    out = r.outputs[0]
    if stars:
        vo = t.nodes.new('ShaderNodeTexVoronoi')
        vo.inputs['Scale'].default_value = 420
        t.links.new(tc.outputs['Generated'], vo.inputs['Vector'])
        m = t.nodes.new('ShaderNodeMath')
        m.operation = 'LESS_THAN'
        m.inputs[1].default_value = .035
        t.links.new(vo.outputs['Distance'], m.inputs[0])
        m2 = t.nodes.new('ShaderNodeMath')
        m2.operation = 'MULTIPLY'
        m2.inputs[1].default_value = 1.5
        t.links.new(m.outputs[0], m2.inputs[0])
        ad = t.nodes.new('ShaderNodeMix')
        ad.data_type = 'RGBA'
        ad.blend_type = 'ADD'
        t.links.new(m2.outputs[0], ad.inputs[0])
        t.links.new(out, ad.inputs[6])
        ad.inputs[7].default_value = (.8, .85, 1, 1)
        out = ad.outputs[2]
    t.links.new(out, bg.inputs['Color'])
    bg.inputs['Strength'].default_value = strength
    return w


def world_color(col, strength=1.):
    w = bpy.data.worlds.new('mundo')
    bpy.context.scene.world = w
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs['Color'].default_value = (*col, 1)
    bg.inputs['Strength'].default_value = strength
    return w


# ---------------------------------------------------------------- camera e render
def camera(key):
    c = CAMS[key]
    if 'cam_' + key in bpy.data.objects:
        ob = bpy.data.objects['cam_' + key]
        bpy.context.scene.camera = ob
        return ob
    cd = bpy.data.cameras.new('cam_' + key)
    cd.sensor_fit = 'VERTICAL'
    cd.angle_y = c['fov']
    cd.clip_start = .05
    cd.clip_end = 3000
    ob = bpy.data.objects.new('cam_' + key, cd)
    bpy.context.scene.collection.objects.link(ob)
    eye, tg = V(*c['eye']), V(*c['tg'])
    ob.location = eye
    ob.rotation_euler = (tg - eye).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = ob
    return ob


def _vis(L):
    """A: so a camada A (B nem existe: sem sombra dela no fundo); B: tudo existe, so B aparece; F: tudo"""
    for ob in bpy.context.scene.objects:
        if ob.type in ('MESH', 'CURVE', 'FONT'):
            lay = ob.get('L', 'A')
            ob.hide_render = (L == 'A' and lay == 'B')
            ob.visible_camera = (L == 'F') or (lay == L) or (L == 'A' and lay == 'A')
            ob.is_shadow_catcher = False


def _shadow_pass(rp):
    """sombra de contato da camada B no piso (catcher), so com luz de ceu uniforme: vai junto com B no video"""
    sc = bpy.context.scene
    keep = []
    for ob in sc.objects:
        if ob.type == 'LIGHT':
            keep.append((ob, ob.hide_render))
            ob.hide_render = True
        elif ob.type in ('MESH', 'CURVE', 'FONT'):
            keep.append((ob, ob.hide_render))
            lay = ob.get('L', 'A')
            if lay == 'A':
                ob.hide_render = not ob.get('catcher')
                ob.is_shadow_catcher = bool(ob.get('catcher'))
                ob.visible_camera = True
    w0 = sc.world
    w = bpy.data.worlds.new('branco')
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs['Color'].default_value = (1, 1, 1, 1)
    bg.inputs['Strength'].default_value = 1
    sc.world = w
    spp = sc.cycles.samples
    sc.cycles.samples = max(8, spp // 2)
    sc.render.film_transparent = True
    sc.render.filepath = rp
    fsw = sc.render.use_freestyle
    sc.render.use_freestyle = False
    mo = bpy.data.materials.get('_fosco') or bpy.data.materials.new('_fosco')
    nb = next(n for n in mo.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    nb.inputs['Roughness'].default_value = 1
    nb.inputs['Specular IOR Level'].default_value = 0
    vl = bpy.context.view_layer
    vl.material_override = mo
    bpy.ops.render.render(write_still=True)
    vl.material_override = None
    sc.render.use_freestyle = fsw
    sc.cycles.samples = spp
    sc.world = w0
    for ob, h in keep:
        ob.hide_render = h
        if ob.type != 'LIGHT':
            ob.is_shadow_catcher = False


def _compose_shadow(bp, sp, k=.9):
    import cv2
    b = cv2.imread(bp, cv2.IMREAD_UNCHANGED).astype(np.float32) / 65535.
    s = cv2.imread(sp, cv2.IMREAD_UNCHANGED).astype(np.float32) / 65535.
    sa = np.clip(s[..., 3:4] * k, 0, 1)
    ba = b[..., 3:4]
    a = ba + sa * (1 - ba)
    rgb = (b[..., :3] * ba) / np.maximum(a, 1e-5)
    out = np.concatenate([rgb, a], 2)
    cv2.imwrite(bp, np.clip(out * 65535 + .5, 0, 65535).astype(np.uint16))


def has_B():
    return any(ob.get('L') == 'B' for ob in bpy.context.scene.objects if ob.type in ('MESH', 'CURVE'))


def screen_pts(key, pts, res):
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene
    cam = camera(key)
    bpy.context.view_layer.update()
    out = []
    for p in pts:
        co = world_to_camera_view(sc, cam, V(*p))
        out.append((co.x * res[0], (1 - co.y) * res[1], co.z))
    return out


RAYS = []   # [(poligono 3D da abertura, vetor para o sol, intensidade, cor)]


_TOONED = [None]


def render(key, outdir, res=(2560, 1440), spp=28, transparent_A=False, bloom=.14, thr=.88, sat=1.08, raw=None, layers='AB', post=True, tag='', interior=True, key_light=None):
    sc = bpy.context.scene
    if TOON and not sc.get('desenho'):
        toonize(interior, key_light)
        sc['desenho'] = 1
        sc.view_settings.view_transform = 'Standard'
        sc.view_settings.look = 'None'
        sc.cycles.diffuse_bounces = 0
        sc.cycles.glossy_bounces = 1
        sc.cycles.max_bounces = 3
    if TOON:
        spp = min(spp, 14)
        bloom, thr = bloom * .6, max(thr, .9)
    camera(key)
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.cycles.samples = spp
    raw = raw or os.path.join(outdir, '_raw')
    os.makedirs(raw, exist_ok=True)
    os.makedirs(outdir, exist_ok=True)
    out = {}
    for L in layers:
        if L == 'B' and not has_B():
            _empty(os.path.join(outdir, f'{key}_B.png'), res)
            continue
        _vis(L)
        if TOON:
            freestyle(L, res[0])
        sc.render.film_transparent = (L == 'B') or transparent_A
        rp = os.path.join(raw, f'{key}{tag}_{L}.png')
        sc.render.filepath = rp
        t = time.time()
        bpy.ops.render.render(write_still=True)
        if L == 'B' and any(o.get('catcher') for o in sc.objects):
            sp = rp.replace('.png', 'S.png')
            _shadow_pass(sp)
            _compose_shadow(rp, sp)
        dt = time.time() - t
        op = os.path.join(outdir, f'{key}{tag}_{L}.png')
        if post:
            rays = []
            if L in 'AF' and not TOON:
                for poly, ts, k, col in RAYS:
                    sp = screen_pts(key, poly, res)
                    c = [sum(p[i] for p in poly) / len(poly) for i in range(3)]
                    lp = screen_pts(key, [tuple(c[i] + ts[i] * 40 for i in range(3))], res)[0]
                    if all(p[2] > 0 for p in sp):
                        rays.append(([(p[0], p[1]) for p in sp], lp, k, col))
            postfx(rp, op, bloom=bloom, thr=thr, sat=sat, alpha=(L == 'B' or transparent_A), rays=rays)
        out[L] = dt
        print(f'[render] {key}{tag}_{L} {res[0]}x{res[1]} {spp} amostras: {dt:.0f} s', flush=True)
    _vis('A')
    return out


def _empty(path, res):
    import cv2
    cv2.imwrite(path, np.zeros((16, 16, 4), np.uint8))


def godrays(rgb, poly, light, k, col):
    """luz volumetrica: o brilho dentro da abertura (janela) e arrastado para longe da posicao do sol na tela"""
    import cv2
    h, w = rgb.shape[:2]
    q = 4
    hs, ws = h // q, w // q
    small = cv2.resize(rgb, (ws, hs), interpolation=cv2.INTER_AREA)
    mask = np.zeros((hs, ws), np.float32)
    cv2.fillPoly(mask, [np.array([[p[0] / q, p[1] / q] for p in poly], np.int32)], 1.0)
    lum = small[..., 0] * .0722 + small[..., 1] * .7152 + small[..., 2] * .2126
    src = (np.clip((lum - .55) / .45, 0, 1) * mask)[..., None] * np.array(col, np.float32)
    lx, ly = light[0] / q, light[1] / q
    yy, xx = np.mgrid[0:hs, 0:ws].astype(np.float32)
    acc = np.zeros_like(src)
    n = 40
    for i in range(n):
        t = i / n * .55
        mx = xx + (lx - xx) * t
        my = yy + (ly - yy) * t
        acc += cv2.remap(src, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT) * (.965 ** i)
    acc = cv2.GaussianBlur(acc / n, (0, 0), 2.0)
    acc = cv2.resize(acc, (w, h), interpolation=cv2.INTER_LINEAR) * k
    return 1 - (1 - rgb) * (1 - np.clip(acc, 0, 1))


def toonize(interior=True, key=None):
    """converte a cena para desenho: materiais toon, sem chanfros, luz principal e mancha de sol da janela"""
    mood = MOODS[MOOD[0]]
    cfg = dict(TOONCFG, amb=mood['amb'], tint=mood['tint'])
    sc = bpy.context.scene
    for m in list(bpy.data.materials):
        if m.name.startswith('_') or not m.node_tree:
            continue
        nt = m.node_tree
        for p in [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED']:
            if not p.outputs['BSDF'].links:
                continue
            def src(sock):
                return sock.links[0].from_socket if sock.is_linked else None
            bc = p.inputs['Base Color']
            tb = nt.nodes.new('ShaderNodeBsdfToon')
            tb.component = 'DIFFUSE'
            tb.inputs['Size'].default_value = cfg['size']
            tb.inputs['Smooth'].default_value = cfg['smooth']
            mx = nt.nodes.new('ShaderNodeMix')
            mx.data_type = 'RGBA'
            mx.blend_type = 'MULTIPLY'
            mx.inputs[0].default_value = 1
            mx.inputs[7].default_value = (*cfg['tint'], 1)
            gm = nt.nodes.new('ShaderNodeGamma')
            gm.inputs['Gamma'].default_value = 2.2
            if src(bc):
                nt.links.new(src(bc), gm.inputs['Color'])
            else:
                gm.inputs['Color'].default_value = bc.default_value
            nt.links.new(gm.outputs[0], tb.inputs['Color'])
            nt.links.new(gm.outputs[0], mx.inputs[6])
            em = nt.nodes.new('ShaderNodeEmission')
            nt.links.new(mx.outputs[2], em.inputs['Color'])
            em.inputs['Strength'].default_value = cfg['amb']
            ad = nt.nodes.new('ShaderNodeAddShader')
            nt.links.new(tb.outputs[0], ad.inputs[0])
            nt.links.new(em.outputs[0], ad.inputs[1])
            out = ad.outputs[0]
            es, ec = p.inputs['Emission Strength'], p.inputs['Emission Color']
            if es.is_linked or es.default_value > 0:
                e2 = nt.nodes.new('ShaderNodeEmission')
                g2 = nt.nodes.new('ShaderNodeGamma')
                g2.inputs['Gamma'].default_value = 2.2
                if src(ec):
                    nt.links.new(src(ec), g2.inputs['Color'])
                else:
                    g2.inputs['Color'].default_value = ec.default_value
                nt.links.new(g2.outputs[0], e2.inputs['Color'])
                if src(es):
                    nt.links.new(src(es), e2.inputs['Strength'])
                else:
                    e2.inputs['Strength'].default_value = es.default_value
                a2 = nt.nodes.new('ShaderNodeAddShader')
                nt.links.new(out, a2.inputs[0])
                nt.links.new(e2.outputs[0], a2.inputs[1])
                out = a2.outputs[0]
            if p.inputs['Metallic'].default_value > .5 or p.inputs['Coat Weight'].default_value > .3:
                tg = nt.nodes.new('ShaderNodeBsdfToon')
                tg.component = 'GLOSSY'
                tg.inputs['Size'].default_value = .12
                tg.inputs['Smooth'].default_value = .05
                tg.inputs['Color'].default_value = (.35, .35, .35, 1)
                a3 = nt.nodes.new('ShaderNodeAddShader')
                nt.links.new(out, a3.inputs[0])
                nt.links.new(tg.outputs[0], a3.inputs[1])
                out = a3.outputs[0]
            for l in list(p.outputs['BSDF'].links):
                nt.links.new(out, l.to_socket)
    # sem chanfro (aresta viva = contorno limpo)
    for ob in sc.objects:
        if any(m.type == 'SUBSURF' for m in ob.modifiers):
            continue
        for md in [m for m in ob.modifiers if m.type == 'BEVEL']:
            ob.modifiers.remove(md)
    # ceu: aparece igual para a camera, mas quase nao ilumina (a luz e desenhada)
    w = sc.world
    if w and w.node_tree:
        t = w.node_tree
        bg = next((n for n in t.nodes if n.type == 'BACKGROUND'), None)
        ow = next((n for n in t.nodes if n.type == 'OUTPUT_WORLD'), None)
        if bg and ow:
            lp = t.nodes.new('ShaderNodeLightPath')
            b2 = t.nodes.new('ShaderNodeBackground')
            b2.inputs['Color'].default_value = (.5, .55, .7, 1)
            b2.inputs['Strength'].default_value = .15
            ms = t.nodes.new('ShaderNodeMixShader')
            t.links.new(lp.outputs['Is Camera Ray'], ms.inputs[0])
            t.links.new(b2.outputs[0], ms.inputs[1])
            t.links.new(bg.outputs[0], ms.inputs[2])
            t.links.new(ms.outputs[0], ow.inputs['Surface'])
    if interior:
        # paredes laterais, da frente e teto nao bloqueiam a luz principal (como num palco)
        for ob in sc.objects:
            if ob.type != 'MESH':
                continue
            bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
            xs, ys, zs = [b.x for b in bb], [b.y for b in bb], [b.z for b in bb]
            cx, cy, cz = sum(xs) / 8, sum(ys) / 8, sum(zs) / 8
            dx, dz = max(xs) - min(xs), max(zs) - min(zs)
            if (dx < .5 and abs(cx) > 5.2 and dz > 2.5) or (-cy > 5.5 and dz > 2.5) or (min(zs) > 3.0 and dx > 6):
                ob.visible_shadow = False
        suns = [o for o in sc.objects if o.type == 'LIGHT' and o.data.type == 'SUN']
        scol = tuple(suns[0].data.color) if suns else (1, .95, .85)
        sstr = suns[0].data.energy if suns else 3
        for o in suns:
            bpy.data.objects.remove(o, do_unlink=True)
        for o in [o for o in sc.objects if o.type == 'LIGHT' and o.name.split('.')[0] in ('preenchimento', 'ceu_janela', 'portal')]:
            bpy.data.objects.remove(o, do_unlink=True)
        night = MOOD[0] == 'noite'
        k = key or mood['key']
        ks = sun(k[0], k[1], k[2], angle=2.5)
        ks.name = 'luz_principal'
        # mancha de sol pela janela: spot de fora para dentro (a parede do fundo recorta)
        for poly, ts, kk, col in RAYS:
            c = [sum(p[i] for p in poly) / len(poly) for i in range(3)]
            d = Vector(ts).normalized()
            pos = tuple(c[i] + d[i] * 7 for i in range(3))
            tgt = tuple(c[i] - d[i] * 3 for i in range(3))
            spot_light(pos, tgt, col=scol, energy=(5200 if not night else 900) * (sstr / 9 if not night else 1), angle=34, blend=.05, radius=.02, name='sol_janela')


def freestyle(L, res_x):
    """contorno de tinta (Freestyle); na camada B so os objetos de B"""
    sc = bpy.context.scene
    vl = bpy.context.view_layer
    sc.render.use_freestyle = True
    sc.render.line_thickness_mode = 'ABSOLUTE'
    sc.render.line_thickness = 1.0
    vl.use_freestyle = True
    fs = vl.freestyle_settings
    fs.crease_angle = math.radians(TOONCFG['crease'])
    ls = fs.linesets[0] if len(fs.linesets) else fs.linesets.new('tinta')
    ls.select_by_visibility = True
    ls.visibility = 'VISIBLE'
    ls.select_by_edge_types = True
    ls.select_silhouette = True
    ls.select_border = True
    ls.select_crease = True
    ls.select_external_contour = True
    ls.select_material_boundary = False
    if ls.linestyle is None:
        ls.linestyle = bpy.data.linestyles.get('tinta') or bpy.data.linestyles.new('tinta')
    st = ls.linestyle
    st.color = TOONCFG['line_col']
    st.alpha = .92
    st.thickness = TOONCFG['line'] * res_x / 2560
    st.thickness_position = 'CENTER'
    if L == 'B':
        cb = bpy.data.collections.get('camadaB')
        if cb is None:
            cb = bpy.data.collections.new('camadaB')
            sc.collection.children.link(cb)
            sc.view_layers[0].layer_collection.children['camadaB'].exclude = False
            for ob in sc.objects:
                if ob.get('L') == 'B' and ob.type in ('MESH', 'CURVE'):
                    cb.objects.link(ob)
        ls.select_by_collection = True
        ls.collection = cb
        ls.collection_negation = 'INCLUSIVE'
    else:
        ls.select_by_collection = False


def postfx(src, dst, bloom=.14, thr=.88, sat=1.08, alpha=False, rays=()):
    """brilho (bloom) em 3 escalas, leve saturacao e pontilhado na conversao para 8 bits"""
    import cv2
    im = cv2.imread(src, cv2.IMREAD_UNCHANGED).astype(np.float32) / 65535.
    a = im[..., 3:4] if im.shape[2] == 4 else np.ones(im.shape[:2] + (1,), np.float32)
    rgb = im[..., :3] * a  # pre-multiplicado
    h, w = rgb.shape[:2]
    for poly, lp, k, col in rays:
        rgb = godrays(rgb, poly, lp, k, col)
    lum = rgb[..., 0] * .0722 + rgb[..., 1] * .7152 + rgb[..., 2] * .2126
    if bloom > 0:
        hi = rgb * np.clip((lum - thr) / (1 - thr), 0, 1)[..., None]
        acc = np.zeros_like(rgb)
        for s, k in ((.003, .55), (.01, .3), (.028, .18)):
            sig = max(1., w * s)
            small = cv2.resize(hi, (max(8, w // 4), max(8, h // 4)), interpolation=cv2.INTER_AREA)
            b = cv2.GaussianBlur(small, (0, 0), sig / 4)
            acc += k * cv2.resize(b, (w, h), interpolation=cv2.INTER_LINEAR)
        acc *= bloom
        rgb = 1 - (1 - rgb) * (1 - np.clip(acc * np.array([.92, .97, 1.0], np.float32), 0, 1))
        if alpha:
            al = acc[..., 0] * .0722 + acc[..., 1] * .7152 + acc[..., 2] * .2126
            a = np.maximum(a, np.clip(al, 0, 1)[..., None])
    if sat != 1:
        l = (rgb[..., 0] * .0722 + rgb[..., 1] * .7152 + rgb[..., 2] * .2126)[..., None]
        rgb = np.clip(l + (rgb - l) * sat, 0, None)
    rgb = np.where(a > 1e-4, rgb / np.maximum(a, 1e-4), 0)
    noise = (np.random.default_rng(7).random(rgb.shape[:2] + (1,), np.float32) - .5) / 255.
    rgb8 = np.clip((rgb + noise) * 255 + .5, 0, 255).astype(np.uint8)
    if alpha:
        a8 = np.clip(a * 255 + .5, 0, 255).astype(np.uint8)
        cv2.imwrite(dst, np.concatenate([rgb8, a8], 2), [cv2.IMWRITE_PNG_COMPRESSION, 6])
    else:
        cv2.imwrite(dst, rgb8, [cv2.IMWRITE_PNG_COMPRESSION, 6])


def project(key, p, res=(1920, 1080)):
    """projecao de um ponto (coords sets.js) na tela 1920x1080 com a camera do Blender (para conferir)"""
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = res
    cam = camera(key)
    bpy.context.view_layer.update()
    co = world_to_camera_view(sc, cam, V(*p))
    return (co.x * res[0], (1 - co.y) * res[1], co.z)
