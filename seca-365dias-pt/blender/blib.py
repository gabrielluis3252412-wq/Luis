# Biblioteca procedural de cenarios 3D (Blender 5.3 / Cycles).
# Tudo e gerado por codigo: casas, carros, moveis, arvores, ruas, ceu, fumaca.
import bpy, bmesh, math, random, json, os
from mathutils import Vector, Matrix, Euler

R = random.Random(11)
OUT = os.environ.get('PLATES_OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'plates')

# ------------------------------------------------------------------ cena
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'
    s.cycles.samples = 32; s.cycles.adaptive_threshold = 0.05; s.cycles.use_denoising = True
    s.cycles.max_bounces = 5; s.cycles.diffuse_bounces = 2; s.cycles.glossy_bounces = 2
    s.render.use_persistent_data = True
    try:
        s.cycles.use_fast_gi = True; s.cycles.fast_gi_method = 'ADD'; s.world_ao = None
    except Exception: pass
    s.cycles.transmission_bounces = 6; s.cycles.volume_bounces = 0; s.cycles.transparent_max_bounces = 8
    s.cycles.caustics_reflective = False; s.cycles.caustics_refractive = False
    s.cycles.blur_glossy = 1.0; s.cycles.sample_clamp_indirect = 6
    s.cycles.volume_step_rate = 4.0; s.cycles.volume_max_steps = 256
    s.render.resolution_x = 2112; s.render.resolution_y = 1188; s.render.resolution_percentage = 100
    s.render.film_transparent = False
    try:
        s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    except Exception:
        pass
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    s.world = bpy.data.worlds.new('W')
    return s

def coll(name):
    c = bpy.data.collections.get(name)
    if not c:
        c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c)
    return c

CUR = {'c': None}
def into(name): CUR['c'] = coll(name)

def link(o):
    c = CUR['c'] or bpy.context.scene.collection
    for u in list(o.users_collection): u.objects.unlink(o)
    c.objects.link(o); return o

# ------------------------------------------------------------------ materiais
MATS = {}
def _nodes(m):
    m.use_nodes = True; nt = m.node_tree; n = nt.nodes; l = nt.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputMaterial'); return nt, n, l, out

def mat(name, col=(.8, .8, .8), rough=.6, metal=0., var=.15, scale=6., bump=.15, kind=None, col2=None, emit=None, estr=0., alpha=1., trans=0., ior=1.45, sub=0.):
    key = name
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new(name); nt, n, l, out = _nodes(m)
    b = n.new('ShaderNodeBsdfPrincipled'); l.new(b.outputs[0], out.inputs[0])
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['IOR'].default_value = ior
    if trans: b.inputs['Transmission Weight'].default_value = trans
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if sub: b.inputs['Subsurface Weight'].default_value = sub
    c1 = (*col, 1); c2 = (*(col2 or [max(0, x * (1 - var * 2)) for x in col]), 1)
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); l.new(tc.outputs['Object'], mp.inputs[0])
    mp.inputs['Scale'].default_value = (scale, scale, scale)
    ramp = n.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = c2; ramp.color_ramp.elements[1].color = c1
    fac = None
    if kind == 'wood':      # assoalho / madeira: veios + tabuas
        bk = n.new('ShaderNodeTexBrick'); l.new(mp.outputs[0], bk.inputs['Vector'])
        bk.inputs['Scale'].default_value = 1.0; bk.inputs['Mortar Size'].default_value = .004
        bk.inputs['Brick Width'].default_value = 1.6; bk.inputs['Row Height'].default_value = .16
        bk.inputs['Color1'].default_value = c1; bk.inputs['Color2'].default_value = c2; bk.inputs['Mortar'].default_value = (.05, .03, .02, 1)
        wv = n.new('ShaderNodeTexWave'); l.new(mp.outputs[0], wv.inputs['Vector']); wv.inputs['Scale'].default_value = 3; wv.inputs['Distortion'].default_value = 8; wv.bands_direction = 'X'
        mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .35
        l.new(bk.outputs['Color'], mx.inputs[6]); l.new(wv.outputs['Color'], mx.inputs[7]); l.new(mx.outputs[2], b.inputs['Base Color'])
        fac = bk.outputs['Fac']
    elif kind in ('brick', 'tile'):
        bk = n.new('ShaderNodeTexBrick'); l.new(mp.outputs[0], bk.inputs['Vector'])
        if kind == 'tile':
            bk.inputs['Brick Width'].default_value = .3; bk.inputs['Row Height'].default_value = .3; bk.offset = 0; bk.inputs['Mortar Size'].default_value = .006
            bk.inputs['Mortar'].default_value = (.75, .74, .7, 1)
        else:
            bk.inputs['Brick Width'].default_value = .25; bk.inputs['Row Height'].default_value = .08; bk.inputs['Mortar Size'].default_value = .006
            bk.inputs['Mortar'].default_value = (.45, .42, .4, 1)
        bk.inputs['Scale'].default_value = 1; bk.inputs['Color1'].default_value = c1; bk.inputs['Color2'].default_value = c2
        l.new(bk.outputs['Color'], b.inputs['Base Color']); fac = bk.outputs['Fac']
    elif kind == 'siding':  # tabuas horizontais de casa americana
        wv = n.new('ShaderNodeTexWave'); l.new(mp.outputs[0], wv.inputs['Vector']); wv.wave_type = 'BANDS'; wv.bands_direction = 'Z'; wv.wave_profile = 'SAW'
        wv.inputs['Scale'].default_value = 1.0; wv.inputs['Distortion'].default_value = 0
        mp.inputs['Scale'].default_value = (1, 1, 1 / .18 / 6.28 * 6.28)
        nz = n.new('ShaderNodeTexNoise'); l.new(mp.outputs[0], nz.inputs['Vector']); nz.inputs['Scale'].default_value = 3
        l.new(nz.outputs['Fac'], ramp.inputs[0]); l.new(ramp.outputs[0], b.inputs['Base Color']); fac = wv.outputs['Fac']
    elif kind == 'stripes':  # papel de parede
        wv = n.new('ShaderNodeTexWave'); l.new(mp.outputs[0], wv.inputs['Vector']); wv.bands_direction = 'X'; wv.inputs['Scale'].default_value = 6
        mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[0].default_value = .5
        l.new(wv.outputs['Fac'], mx.inputs[0]); mx.inputs[6].default_value = c1; mx.inputs[7].default_value = c2
        l.new(mx.outputs[2], b.inputs['Base Color']); fac = None
    else:
        nz = n.new('ShaderNodeTexNoise'); l.new(mp.outputs[0], nz.inputs['Vector']); nz.inputs['Scale'].default_value = 2.5; nz.inputs['Detail'].default_value = 8
        nz2 = n.new('ShaderNodeTexNoise'); l.new(mp.outputs[0], nz2.inputs['Vector']); nz2.inputs['Scale'].default_value = 40; nz2.inputs['Detail'].default_value = 4
        mm = n.new('ShaderNodeMath'); mm.operation = 'MULTIPLY_ADD'; mm.inputs[1].default_value = .7
        l.new(nz.outputs['Fac'], mm.inputs[0]); l.new(nz2.outputs['Fac'], mm.inputs[2])
        rr = n.new('ShaderNodeMapRange'); rr.inputs['From Min'].default_value = .35; rr.inputs['From Max'].default_value = 1.1
        l.new(mm.outputs[0], rr.inputs[0]); l.new(rr.outputs[0], ramp.inputs[0]); l.new(ramp.outputs[0], b.inputs['Base Color'])
        fac = nz2.outputs['Fac']
        # sujeira / desgaste na rugosidade
        rg = n.new('ShaderNodeMapRange'); rg.inputs['To Min'].default_value = max(0, rough - .15); rg.inputs['To Max'].default_value = min(1, rough + .2)
        l.new(nz.outputs['Fac'], rg.inputs[0]); l.new(rg.outputs[0], b.inputs['Roughness'])
    if fac is not None and bump > 0:
        bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02
        l.new(fac, bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = estr
    MATS[key] = m; return m

def emat(name, col, s=5.):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); nt, n, l, out = _nodes(m)
    e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = s; l.new(e.outputs[0], out.inputs[0])
    MATS[name] = m; return m

def glass(name='glass', col=(.6, .7, .75), dirty=.0, rough=.03):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); nt, n, l, out = _nodes(m)
    b = n.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Transmission Weight'].default_value = 1; b.inputs['IOR'].default_value = 1.45
    l.new(b.outputs[0], out.inputs[0]); MATS[name] = m; return m

def window_pane(name='wpane', col=(.03, .035, .045), refl=.06):
    """vidro escuro de janela (reflete o ceu, sem transmissao: rapido)"""
    return mat(name, col, rough=refl, var=.05, bump=0)

def volmat(name, dens=.02, col=(.8, .8, .85), aniso=.3, noise=None, emit=None):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); nt, n, l, out = _nodes(m)
    v = n.new('ShaderNodeVolumePrincipled'); v.inputs['Color'].default_value = (*col, 1); v.inputs['Anisotropy'].default_value = aniso
    if noise:
        tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); l.new(tc.outputs['Object'], mp.inputs[0]); mp.inputs['Scale'].default_value = noise['scale']
        nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = noise.get('ns', 2.); nz.inputs['Detail'].default_value = 10; nz.inputs['Roughness'].default_value = .62
        l.new(mp.outputs[0], nz.inputs['Vector'])
        gr = n.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'; l.new(tc.outputs['Object'], gr.inputs[0])
        mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = noise.get('lo', .45); mr.inputs['From Max'].default_value = noise.get('hi', .75)
        l.new(nz.outputs['Fac'], mr.inputs[0])
        mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; l.new(mr.outputs[0], mu.inputs[0]); l.new(gr.outputs['Fac'], mu.inputs[1])
        mu2 = n.new('ShaderNodeMath'); mu2.operation = 'MULTIPLY'; mu2.inputs[1].default_value = dens; l.new(mu.outputs[0], mu2.inputs[0])
        l.new(mu2.outputs[0], v.inputs['Density'])
        if emit:
            v.inputs['Emission Color'].default_value = (*emit[0], 1)
            gz = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'], gz.inputs[0])
            me = n.new('ShaderNodeMapRange'); me.inputs['From Min'].default_value = -1; me.inputs['From Max'].default_value = -.55
            me.inputs['To Min'].default_value = emit[1]; me.inputs['To Max'].default_value = 0; l.new(gz.outputs['Z'], me.inputs[0])
            mu3 = n.new('ShaderNodeMath'); mu3.operation = 'MULTIPLY'; l.new(me.outputs[0], mu3.inputs[0]); l.new(mu.outputs[0], mu3.inputs[1])
            l.new(mu3.outputs[0], v.inputs['Emission Strength'])
    else:
        v.inputs['Density'].default_value = dens
    l.new(v.outputs[0], out.inputs['Volume']); MATS[name] = m; return m

def leafmat(name, col):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); nt, n, l, out = _nodes(m)
    b = n.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = .55
    b.inputs['Subsurface Weight'].default_value = .0
    tc = n.new('ShaderNodeTexCoord'); nz = n.new('ShaderNodeTexVoronoi'); nz.inputs['Scale'].default_value = 14; l.new(tc.outputs['Object'], nz.inputs['Vector'])
    ramp = n.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (*[c * .35 for c in col], 1); ramp.color_ramp.elements[1].color = (*col, 1)
    l.new(nz.outputs['Distance'], ramp.inputs[0]); l.new(ramp.outputs[0], b.inputs['Base Color'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .6; l.new(nz.outputs['Distance'], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    l.new(b.outputs[0], out.inputs[0]); MATS[name] = m; return m

def asphalt(name='asphalt', col=(.085, .085, .09)):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); nt, n, l, out = _nodes(m)
    b = n.new('ShaderNodeBsdfPrincipled'); l.new(b.outputs[0], out.inputs[0])
    tc = n.new('ShaderNodeTexCoord')
    fine = n.new('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value = 120; fine.inputs['Detail'].default_value = 6; l.new(tc.outputs['Object'], fine.inputs['Vector'])
    big = n.new('ShaderNodeTexNoise'); big.inputs['Scale'].default_value = .35; big.inputs['Detail'].default_value = 6; l.new(tc.outputs['Object'], big.inputs['Vector'])
    vo = n.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = .18; vo.inputs['Randomness'].default_value = 1
    dsn = n.new('ShaderNodeTexNoise'); dsn.inputs['Scale'].default_value = .8; dsn.inputs['Detail'].default_value = 8; l.new(tc.outputs['Object'], dsn.inputs['Vector'])
    dv = n.new('ShaderNodeMix'); dv.data_type = 'VECTOR'; dv.inputs[0].default_value = .35; l.new(tc.outputs['Object'], dv.inputs[4]); l.new(dsn.outputs['Color'], dv.inputs[5]); l.new(dv.outputs[1], vo.inputs['Vector'])
    vr = n.new('ShaderNodeMapRange'); vr.inputs['From Min'].default_value = 0; vr.inputs['From Max'].default_value = .004; l.new(vo.outputs['Distance'], vr.inputs[0])
    ramp = n.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (col[0] * .55, col[1] * .55, col[2] * .55, 1); ramp.color_ramp.elements[1].color = (col[0] * 1.6, col[1] * 1.6, col[2] * 1.5, 1)
    ramp.color_ramp.elements[0].position = .35; ramp.color_ramp.elements[1].position = .7
    l.new(big.outputs['Fac'], ramp.inputs[0])
    m1 = n.new('ShaderNodeMix'); m1.data_type = 'RGBA'; m1.blend_type = 'MULTIPLY'; m1.inputs[0].default_value = 1
    l.new(ramp.outputs[0], m1.inputs[6]); l.new(vr.outputs[0], m1.inputs[7])
    m2 = n.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'OVERLAY'; m2.inputs[0].default_value = .4
    l.new(m1.outputs[2], m2.inputs[6]); l.new(fine.outputs['Color'], m2.inputs[7]); l.new(m2.outputs[2], b.inputs['Base Color'])
    rr = n.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = .55; rr.inputs['To Max'].default_value = .95; l.new(big.outputs['Fac'], rr.inputs[0]); l.new(rr.outputs[0], b.inputs['Roughness'])
    mh = n.new('ShaderNodeMath'); mh.operation = 'MULTIPLY'; l.new(fine.outputs['Fac'], mh.inputs[0]); l.new(vr.outputs[0], mh.inputs[1])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .02; l.new(mh.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    MATS[name] = m; return m

# ------------------------------------------------------------------ primitivas
def _fin(o, m, bev, rot):
    if rot: o.rotation_euler = rot
    if m: o.data.materials.append(m)
    if bev:
        b = o.modifiers.new('bv', 'BEVEL'); b.width = bev; b.segments = 2; b.limit_method = 'ANGLE'; b.harden_normals = False
    link(o); return o

def box(loc, size, m=None, bev=.01, rot=None, name='box'):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); o.location = loc
    return _fin(o, m, bev, rot)

def cyl(loc, r, h, m=None, seg=24, rot=None, r2=None, bev=0, name='cyl', cap=True):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=cap, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); o.location = loc
    for p in me.polygons: p.use_smooth = True
    return _fin(o, m, bev, rot)

def sph(loc, r, m=None, sub=2, scale=None, name='sph', smooth=True):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); o.location = loc
    if scale: o.scale = scale
    for p in me.polygons: p.use_smooth = smooth
    return _fin(o, m, 0, None)

def poly(verts, faces, m=None, name='poly', loc=(0, 0, 0), rot=None, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new(name, me); o.location = loc
    for p in me.polygons: p.use_smooth = smooth
    return _fin(o, m, 0, rot)

def plane(loc, sx, sy, m=None, rot=None, name='pl'):
    return poly([(-sx / 2, -sy / 2, 0), (sx / 2, -sy / 2, 0), (sx / 2, sy / 2, 0), (-sx / 2, sy / 2, 0)], [(0, 1, 2, 3)], m, name, loc, rot)

def displace(o, strength=.1, scale=1., sub=0, kind='CLOUDS'):
    if sub:
        s = o.modifiers.new('sub', 'SUBSURF'); s.levels = sub; s.render_levels = sub
    t = bpy.data.textures.new('dt', kind);
    try: t.noise_scale = scale
    except Exception: pass
    d = o.modifiers.new('dp', 'DISPLACE'); d.texture = t; d.strength = strength; d.texture_coords = 'GLOBAL'; return o

def inst(o, loc, rot=None, scale=None):
    n = o.copy(); n.location = loc
    if rot: n.rotation_euler = rot
    if scale: n.scale = scale
    link(n); return n

# ------------------------------------------------------------------ luzes
def sun(rot, strength=3, col=(1, .8, .6), angle=.02):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = strength; l.color = col; l.angle = angle
    o = bpy.data.objects.new('sun', l); o.rotation_euler = rot; link(o); return o

def point(loc, w=100, col=(1, .8, .6), r=.1, name='pt'):
    l = bpy.data.lights.new(name, 'POINT'); l.energy = w; l.color = col; l.shadow_soft_size = r
    o = bpy.data.objects.new(name, l); o.location = loc; link(o); return o

def spot(loc, rot, w=300, col=(1, .9, .8), size=.6, blend=.4, r=.05):
    l = bpy.data.lights.new('spot', 'SPOT'); l.energy = w; l.color = col; l.spot_size = size; l.spot_blend = blend; l.shadow_soft_size = r
    o = bpy.data.objects.new('spot', l); o.location = loc; o.rotation_euler = rot; link(o); return o

def area(loc, rot, w=100, col=(1, 1, 1), sx=1, sy=1, name='area', vis_cam=False):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = w; l.color = col; l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy
    o = bpy.data.objects.new(name, l); o.location = loc; o.rotation_euler = rot; o.visible_camera = False; link(o); return o

# ------------------------------------------------------------------ ceu
def sky(kind='dusk', strength=1.0, cloud=.6, tint=None, elev=4., rotz=0., stars=0.):
    """Ceu fisico (Nishita/Multiple Scattering) + nuvens procedurais por cima."""
    w = bpy.context.scene.world; w.use_nodes = True; nt = w.node_tree; n = nt.nodes; l = nt.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputWorld'); bg = n.new('ShaderNodeBackground'); l.new(bg.outputs[0], out.inputs[0])
    st = n.new('ShaderNodeTexSky')
    try: st.sky_type = 'MULTIPLE_SCATTERING'
    except Exception:
        try: st.sky_type = 'NISHITA'
        except Exception: pass
    try:
        st.sun_elevation = math.radians(elev); st.sun_rotation = math.radians(rotz); st.sun_intensity = .6; st.air_density = 1.4; st.aerosol_density = 3.0 if hasattr(st, 'aerosol_density') else 0
    except Exception: pass
    try: st.dust_density = 4.0
    except Exception: pass
    tc = n.new('ShaderNodeTexCoord')
    # nuvens: ruido na direcao do olhar, projetado no "domo"
    sep = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Generated'], sep.inputs[0])
    vm = n.new('ShaderNodeVectorMath'); vm.operation = 'DIVIDE'; l.new(tc.outputs['Generated'], vm.inputs[0])
    ad = n.new('ShaderNodeMath'); ad.operation = 'ADD'; ad.inputs[1].default_value = .12; l.new(sep.outputs['Z'], ad.inputs[0])
    cmb = n.new('ShaderNodeCombineXYZ'); l.new(ad.outputs[0], cmb.inputs[0]); l.new(ad.outputs[0], cmb.inputs[1]); l.new(ad.outputs[0], cmb.inputs[2])
    l.new(cmb.outputs[0], vm.inputs[1])
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 12; nz.inputs['Roughness'].default_value = .62
    l.new(vm.outputs[0], nz.inputs['Vector'])
    cr = n.new('ShaderNodeMapRange'); cr.inputs['From Min'].default_value = .62 - cloud * .25; cr.inputs['From Max'].default_value = .78
    l.new(nz.outputs['Fac'], cr.inputs[0])
    hz = n.new('ShaderNodeMapRange'); hz.inputs['From Min'].default_value = -.02; hz.inputs['From Max'].default_value = .25; l.new(sep.outputs['Z'], hz.inputs[0])
    mk = n.new('ShaderNodeMath'); mk.operation = 'MULTIPLY'; l.new(cr.outputs[0], mk.inputs[0]); l.new(hz.outputs[0], mk.inputs[1])
    T = {'dusk': ((.55, .32, .28), (.95, .55, .3)), 'overcast': ((.35, .36, .4), (.6, .6, .62)), 'day': ((.62, .64, .7), (.97, .97, .98)), 'morning': ((.68, .62, .6), (1, .92, .84)), 'night': ((.015, .02, .04), (.05, .05, .09)), 'blue': ((.1, .13, .22), (.25, .28, .4))}[kind]
    cl = n.new('ShaderNodeMix'); cl.data_type = 'RGBA'; l.new(nz.outputs['Fac'], cl.inputs[0]); cl.inputs[6].default_value = (*T[0], 1); cl.inputs[7].default_value = (*T[1], 1)
    base = st.outputs[0]
    if kind in ('night', 'blue'):
        gr = n.new('ShaderNodeValToRGB'); l.new(sep.outputs['Z'], gr.inputs[0])
        gr.color_ramp.elements[0].position = .45; gr.color_ramp.elements[1].position = .75
        a, b = ((.05, .045, .06), (.004, .006, .015)) if kind == 'night' else ((.32, .3, .42), (.03, .05, .12))
        if tint: a = tint
        gr.color_ramp.elements[0].color = (*a, 1); gr.color_ramp.elements[1].color = (*b, 1); base = gr.outputs[0]
        if stars:
            vo = n.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 400; l.new(tc.outputs['Generated'], vo.inputs['Vector'])
            sr = n.new('ShaderNodeMapRange'); sr.inputs['From Min'].default_value = .0; sr.inputs['From Max'].default_value = .06; sr.inputs['To Min'].default_value = stars; sr.inputs['To Max'].default_value = 0
            l.new(vo.outputs['Distance'], sr.inputs[0])
            ad2 = n.new('ShaderNodeMix'); ad2.data_type = 'RGBA'; ad2.blend_type = 'ADD'; l.new(sr.outputs[0], ad2.inputs[0]); l.new(base, ad2.inputs[6]); ad2.inputs[7].default_value = (1, 1, 1, 1); base = ad2.outputs[2]
    elif tint:
        tm = n.new('ShaderNodeMix'); tm.data_type = 'RGBA'; tm.blend_type = 'MULTIPLY'; tm.inputs[0].default_value = 1; l.new(st.outputs[0], tm.inputs[6]); tm.inputs[7].default_value = (*tint, 1); base = tm.outputs[2]
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; l.new(mk.outputs[0], mx.inputs[0]); l.new(base, mx.inputs[6]); l.new(cl.outputs[2], mx.inputs[7])
    l.new(mx.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = strength

def fogbox(center, size, dens=.01, col=(.8, .75, .7), aniso=.2, name='fog', force=False):
    if not force: return None
    o = box(center, size, volmat(name + 'm', dens, col, aniso), bev=0, name=name)
    o.visible_shadow = False
    return o

# ------------------------------------------------------------------ espalhar
def scatter(objs, n, area_fn, zrot=True, scale=(1, 1), name='sc', tilt=0.):
    out = []
    for i in range(n):
        o = R.choice(objs); x, y, z = area_fn()
        s = R.uniform(*scale); r = (R.uniform(-tilt, tilt), R.uniform(-tilt, tilt), R.uniform(0, 6.28) if zrot else 0)
        out.append(inst(o, (x, y, z), r, (s, s, s)))
    return out

def hidden(o):
    o.hide_render = True; o.hide_viewport = True; return o

# ------------------------------------------------------------------ assets: exterior
WHITE = None
def M():
    """paleta de materiais compartilhados"""
    g = globals()
    if g.get('_M'): return g['_M']
    d = dict(
        trim=mat('trim', (.82, .8, .76), .5, var=.08, bump=.05),
        trimd=mat('trimd', (.55, .53, .5), .6, var=.15, bump=.05),
        roof=mat('roof', (.16, .15, .15), .85, kind='brick', var=.35, scale=.55, bump=.5),
        roofb=mat('roofb', (.26, .17, .13), .85, kind='brick', var=.35, scale=.55, bump=.5),
        conc=mat('conc', (.46, .45, .43), .85, var=.25, scale=3, bump=.25),
        concd=mat('concd', (.33, .32, .31), .9, var=.3, scale=3, bump=.3),
        asph=asphalt(),
        grass=mat('grassm', (.16, .22, .08), .9, var=.45, scale=2, col2=(.1, .09, .04), bump=.4),
        dirt=mat('dirt', (.2, .15, .1), .95, var=.4, scale=3, bump=.5),
        bark=mat('bark', (.13, .09, .07), .9, var=.4, scale=12, bump=.8),
        wood=mat('woodm', (.35, .2, .1), .5, kind='wood', var=.3, scale=1),
        wooddark=mat('wooddark', (.16, .09, .05), .45, kind='wood', var=.3, scale=1),
        door=mat('doorm', (.28, .07, .06), .45, var=.1, bump=.05),
        metal=mat('metal', (.6, .6, .62), .35, metal=1, var=.1, bump=.05),
        rust=mat('rust', (.3, .14, .07), .8, metal=.4, var=.4, scale=8, bump=.4),
        black=mat('blackm', (.02, .02, .02), .5, var=.05, bump=0),
        rubber=mat('rubber', (.03, .03, .03), .85, var=.05, bump=0),
        pane=window_pane('pane'), panelit=mat('panelit', (.3, .22, .1), .1, emit=(1, .6, .25), estr=3.0, bump=0),
        brick=mat('brickm', (.42, .16, .1), .85, kind='brick', var=.3, scale=1, bump=.3),
        chrome=mat('chrome', (.9, .9, .9), .12, metal=1, var=0, bump=0),
        paper=mat('paperm', (.75, .73, .68), .8, var=.1, bump=0),
        trash=mat('trashm', (.03, .03, .035), .35, var=.1, bump=.2),
    )
    g['_M'] = d; return d

SIDING = [(.55, .6, .62), (.78, .74, .64), (.5, .55, .48), (.72, .66, .58), (.45, .5, .58), (.8, .78, .74), (.62, .5, .42)]

def gable_roof(cx, cy, z, w, d, h, m, ov=.35, rotz=0):
    """telhado de duas aguas (cumeeira paralela a X)"""
    W = w / 2 + ov; D = d / 2 + ov; t = .12
    v = [(-W, -D, 0), (W, -D, 0), (W, 0, h), (-W, 0, h), (-W, D, 0), (W, D, 0),
         (-W, -D, -t), (W, -D, -t), (W, 0, h - t), (-W, 0, h - t), (-W, D, -t), (W, D, -t)]
    f = [(0, 1, 2, 3), (3, 2, 5, 4), (6, 9, 8, 7), (9, 10, 11, 8), (0, 6, 7, 1), (4, 5, 11, 10), (0, 3, 9, 6), (3, 4, 10, 9), (1, 7, 8, 2), (2, 8, 11, 5)]
    o = poly(v, f, m, 'roof', (cx, cy, z), (0, 0, rotz))
    # empena (triangulo da parede)
    return o

def window(x, y, z, w, h, facing, m=None, lit=False, broken=False, shutters=None, depth=.08):
    """janela com moldura, peitoril, vidro; facing = angulo z (0: normal para -Y)"""
    MM = M(); grp = []
    rot = (0, 0, facing)
    c, s = math.cos(facing), math.sin(facing)
    def P(dx, dy, dz): return (x + dx * c - dy * s, y + dx * s + dy * c, z + dz)
    pane = MM['panelit'] if lit else MM['pane']
    if broken: pane = MM['black']
    grp.append(box(P(0, .02, 0), (w, .04, h), pane, 0, rot, 'pane'))
    fw = .07
    for dx, dz, sw, sh in [(0, h / 2, w + fw * 2, fw), (0, -h / 2, w + fw * 2, fw), (-w / 2, 0, fw, h), (w / 2, 0, fw, h), (0, 0, w, .035)]:
        grp.append(box(P(dx, -.02, dz), (sw, depth, sh), m or MM['trim'], .005, rot, 'wf'))
    grp.append(box(P(0, -.06, -h / 2 - .05), (w + .2, .14, .05), m or MM['trim'], .005, rot, 'sill'))
    if broken:  # cacos na moldura
        for k in range(5):
            a = R.uniform(0, 6.28); grp.append(poly([(0, 0, 0), (R.uniform(.05, .2), 0, R.uniform(.1, .3)), (R.uniform(-.2, .05), 0, R.uniform(.05, .25))], [(0, 1, 2)], glass('gbr', (.7, .75, .8)), 'shard', P(R.choice([-1, 1]) * w * .42, 0, R.choice([-1, 1]) * h * .4), (0, 0, facing)))
    if shutters:
        for sx in (-1, 1): grp.append(box(P(sx * (w / 2 + .22), -.03, 0), (.32, .04, h + .05), shutters, .005, rot, 'shut'))
    return grp

def house(x, y, rot=0, style=0, w=9., d=8., floors=2, open_door=False, broken=(), boarded=(), lit=(), dmg=0, porch=True, garage=True, col=None):
    """Casa suburbana americana de 1-2 andares. Frente voltada para -Y local."""
    MM = M(); c, s = math.cos(rot), math.sin(rot)
    def P(dx, dy, dz=0): return (x + dx * c - dy * s, y + dx * s + dy * c, dz)
    sc = col or SIDING[style % len(SIDING)]
    wall = mat('siding%d' % style, sc, .7, kind='siding', var=.12, scale=1, bump=.25)
    fh = 2.9; H = fh * floors
    box(P(0, 0, .3), (w + .3, d + .3, .6), MM['conc'], .02, (0, 0, rot), 'found')
    box(P(0, 0, .6 + H / 2), (w, d, H), wall, .01, (0, 0, rot), 'walls')
    for k in range(floors - 1): box(P(0, 0, .6 + fh * (k + 1)), (w + .06, d + .06, .14), MM['trim'], .005, (0, 0, rot), 'band')
    for sx in (-1, 1):
        for sy in (-1, 1): box(P(sx * w / 2, sy * d / 2, .6 + H / 2), (.16, .16, H), MM['trim'], .005, (0, 0, rot), 'corner')
    rf = MM['roof'] if style % 2 == 0 else MM['roofb']
    gable_roof(*P(0, 0)[:2], .6 + H, w, d, 2.6, rf, .45, rot)
    # empenas laterais
    for sx in (-1, 1):
        poly([(0, -d / 2, 0), (0, d / 2, 0), (0, 0, 2.55)], [(0, 1, 2)], wall, 'gab', P(sx * w / 2, 0, .6 + H), (0, 0, rot))
    box(P(w * .25, d * .15, .6 + H + 2.2), (.7, .7, 1.6), MM['brick'], .01, (0, 0, rot), 'chim')
    # calha
    box(P(0, -d / 2 - .45, .6 + H - .05), (w + .9, .14, .14), MM['trim'], .01, (0, 0, rot), 'gut')
    # porta
    dx = -w * .18
    box(P(dx, -d / 2 - .02, .6 + 1.08), (1.25, .12, 2.3), MM['trim'], .01, (0, 0, rot), 'dframe')
    if open_door:
        box(P(dx, -d / 2 + .02, .6 + 1.05), (1.0, .06, 2.12), MM['black'], 0, (0, 0, rot), 'dhole')
        dd = box(P(dx - .48 + .03, -d / 2 - .4, .6 + 1.05), (.06, .9, 2.1), MM['door'], .01, (0, 0, rot - .25), 'door')
    else:
        box(P(dx, -d / 2 - .05, .6 + 1.05), (1.0, .08, 2.1), MM['door'], .01, (0, 0, rot), 'door')
        for pz in (.55, 1.45):
            for px in (-.22, .22): box(P(dx + px, -d / 2 - .1, .6 + pz), (.36, .03, .6), MM['door'], .01, (0, 0, rot), 'dpanel')
        sph(P(dx + .38, -d / 2 - .13, .6 + 1.0), .04, MM['chrome'])
    # janelas
    idx = 0
    for fl in range(floors):
        for wx in ([w * .2, w * .38] if fl == 0 else [-w * .3, 0, w * .3]):
            if fl == 0 and garage and wx > 0 and False: continue
            k = idx; idx += 1
            window(*P(wx, -d / 2 - .02, .6 + fl * fh + 1.55)[:3], 1.1, 1.4, rot, lit=k in lit, broken=k in broken,
                   shutters=mat('shut%d' % (style % 3), [(.1, .14, .1), (.08, .1, .16), (.2, .08, .06)][style % 3], .6, var=.1, bump=.05))
            if k in boarded:
                for b in range(3): box(P(wx, -d / 2 - .12, .6 + fl * fh + 1.1 + b * .42), (1.4, .04, .2), mat('plank', (.42, .3, .18), .9, var=.35, scale=8, bump=.4), .005, (0, 0, rot + R.uniform(-.15, .15) * 0), 'board')
    # janelas laterais
    for fl in range(floors):
        for sx in (-1, 1):
            for wy in (-d * .2, d * .22):
                window(*P(sx * (w / 2 + .02), wy, .6 + fl * fh + 1.55)[:3], 1.0, 1.3, rot + sx * math.pi / 2, lit=False)
    # varanda
    if porch:
        pw = 3.6
        box(P(dx, -d / 2 - 1.1, .45), (pw, 2.2, .3), MM['conc'], .02, (0, 0, rot), 'porch')
        box(P(dx, -d / 2 - 1.1, 3.2), (pw + .2, 2.4, .16), MM['trim'], .02, (0, 0, rot), 'proof')
        for px in (-pw / 2 + .15, pw / 2 - .15): cyl(P(dx + px, -d / 2 - 2.05, 1.85), .09, 2.6, MM['trim'], 16)
        for k in range(3): box(P(dx, -d / 2 - 2.35 - k * .3, .4 - k * .13), (1.6, .32, .14), MM['conc'], .01, (0, 0, rot), 'step')
        sph(P(dx + 1.2, -d / 2 - .1, 2.6), .1, emat('porchl_off', (1, .8, .5), 0.0))
        for k in range(9):  # grade
            cyl(P(dx + pw / 2 - .1 - k * .13 * 0 + 0, -d / 2 - .2 - k * .2, 1.0), .025, .8, MM['trim'], 8)
        box(P(dx + pw / 2 - .1, -d / 2 - 1.1, 1.4), (.06, 2.0, .06), MM['trim'], .005, (0, 0, rot), 'rail')
    # garagem
    if garage:
        gx = w / 2 + 2.0
        box(P(gx, -d * .1, .6 + 1.5), (3.8, d * .8, 3.0), wall, .01, (0, 0, rot), 'gar')
        gable_roof(*P(gx, -d * .1)[:2], 3.6, 3.8, d * .8, 1.2, rf, .3, rot)
        for sx2 in (-1, 1): poly([(0, -d * .4, 0), (0, d * .4, 0), (0, 0, 1.18)], [(0, 1, 2)], wall, 'gab', P(gx + sx2 * 1.9, -d * .1, 3.6), (0, 0, rot))
        gd = mat('gdoor', (.75, .73, .7), .5, kind='siding', var=.05, scale=1, bump=.6)
        box(P(gx, -d * .5 - .03, .6 + 1.15), (3.0, .08, 2.3), gd, .01, (0, 0, rot), 'gdoor')
        box(P(gx, -d * .5 - 4, .03), (3.4, 8, .06), MM['conc'], .01, (0, 0, rot), 'drive')
    # caminho
    box(P(dx, -d / 2 - 5.5, .03), (1.2, 6.5, .06), MM['conc'], .01, (0, 0, rot), 'walk')
    # caixa de correio
    cyl(P(dx + 2.5, -d / 2 - 8.3, .55), .04, 1.1, MM['wooddark'], 8)
    box(P(dx + 2.5, -d / 2 - 8.3, 1.15), (.24, .45, .25), mat('mbox', (.1, .12, .1), .4, metal=.6, bump=.05), .03, (0, 0, rot), 'mail')
    # arbustos
    for k in range(5):
        bush(P(dx + 1.2 + k * .9 + (w * .1), -d / 2 - .55, 0), R.uniform(.45, .7))
        bush(P(dx - 1.4 - k * .7, -d / 2 - .55, 0), R.uniform(.4, .6))

LEAFSRC = {}
def leafobj(col, size=.09):
    k = (round(col[0], 2), round(col[1], 2), round(col[2], 2), size)
    if k in LEAFSRC: return LEAFSRC[k]
    v = [(0, 0, 0), (size * .5, size * .28, 0), (size, 0, 0), (size * .5, -size * .28, 0)]
    o = poly(v, [(0, 1, 2, 3)], leafmat('lf%.2f%.2f%.2f' % col, col), 'leaf', (0, 0, -80))
    LEAFSRC[k] = o; return o

def foliage(o, col, n=1500, size=.09):
    lf = leafobj(col, size)
    ps = o.modifiers.new('lv', 'PARTICLE_SYSTEM'); p = ps.particle_system.settings
    p.type = 'HAIR'; p.count = n; p.hair_length = 1; p.render_type = 'OBJECT'; p.instance_object = lf
    p.use_advanced_hair = True; p.use_rotations = True; p.rotation_mode = 'NOR'; p.rotation_factor_random = 1.0; p.phase_factor_random = 2.0
    p.particle_size = 1; p.size_random = .6; p.emit_from = 'FACE'; p.use_emit_random = True
    ps.particle_system.seed = R.randint(0, 999)
    return o

def bush(loc, r, dead=False):
    col = (.05, .1, .03) if not dead else (.14, .11, .05)
    o = sph((loc[0], loc[1], r * .7), r, leafmat('bushin', (.02, .04, .015)), 2, (1, 1, .75))
    displace(o, r * .35, .25, sub=1)
    foliage(o, col, int(900 * r * r), .07)
    return o

def tree(loc, h=7., r=2.6, dead=False, col=(.08, .13, .04), autumn=0.):
    MM = M(); x, y = loc[0], loc[1]
    cyl((x, y, h * .3), .18 * h / 7, h * .6, MM['bark'], 10, r2=.12 * h / 7)
    for k in range(4):
        a = k * 1.7 + R.uniform(0, 1); L = h * .3
        cyl((x + math.cos(a) * L * .35, y + math.sin(a) * L * .35, h * .55 + k * .3), .07, L, MM['bark'], 6, rot=(math.cos(a) * .9, math.sin(a) * .9 * -1, 0)[::1] and (0, .9, a), r2=.04)
    if dead: return
    lc = tuple(col[i] * (1 - autumn) + (.35, .14, .03)[i] * autumn for i in range(3))
    lm = leafmat('leaf%.2f%.2f' % (lc[0], autumn), lc)
    inner = leafmat('treein', tuple(c * .3 for c in lc))
    for k in range(6):
        a = R.uniform(0, 6.28); rr = R.uniform(.2, .55) * r
        o = sph((x + math.cos(a) * rr, y + math.sin(a) * rr, h * .7 + R.uniform(-.4, .9)), r * R.uniform(.55, .75), inner, 2, (1, 1, .8))
        displace(o, r * .5, .35, sub=1)
        cc = tuple(min(1, max(0, lc[i] * R.uniform(.8, 1.25))) for i in range(3))
        foliage(o, cc, int(700 * r * r * .6), .16)

def car(loc, rot=0, col=(.5, .05, .05), kind='sedan', dmg=0, open_door=False, lights=False):
    """carro estilizado-realista: carroceria chanfrada, cabine envidracada, rodas"""
    MM = M(); x, y = loc[0], loc[1]; c, s = math.cos(rot), math.sin(rot)
    def P(dx, dy, dz): return (x + dx * c - dy * s, y + dx * s + dy * c, dz)
    paint = mat('paint%.2f%.2f%.2f%d' % (*col, dmg), col, .25 if not dmg else .5, var=.08 + dmg * .2, bump=.03 + dmg * .2, scale=4)
    L, W = (4.6, 1.85) if kind == 'sedan' else (4.9, 2.0)
    hb = .75 if kind == 'sedan' else 1.0
    b = box(P(0, 0, .35 + hb / 2), (L, W, hb), paint, .12, (0, 0, rot), 'body')
    # cabine trapezoidal
    ch = .62 if kind == 'sedan' else .75; cl = L * (.5 if kind == 'sedan' else .62); off = -.15 if kind == 'sedan' else -.4
    t = .32
    v = [(-cl / 2, -W / 2 + .06, 0), (cl / 2, -W / 2 + .06, 0), (cl / 2, W / 2 - .06, 0), (-cl / 2, W / 2 - .06, 0),
         (-cl / 2 + t * 1.6, -W / 2 + .16, ch), (cl / 2 - t, -W / 2 + .16, ch), (cl / 2 - t, W / 2 - .16, ch), (-cl / 2 + t * 1.6, W / 2 - .16, ch)]
    f = [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
    cab = poly(v, f, mat('cglass', (.02, .025, .03), .04, var=0, bump=0), 'cab', P(off, 0, .35 + hb), (0, 0, rot))
    bv = cab.modifiers.new('bv', 'BEVEL'); bv.width = .05; bv.segments = 2
    roof = box(P(off - .05, 0, .35 + hb + ch - .02), (cl - t * 2.6 + .1, W - .3, .06), paint, .03, (0, 0, rot), 'croof')
    for k in (-1, 1):  # colunas
        for px in (-cl / 2 + .55, .05, cl / 2 - .38):
            box(P(off + px, k * (W / 2 - .1), .35 + hb + ch / 2), (.08, .06, ch), paint, .01, (0, 0, rot), 'pil')
    for wx in (-L / 2 + .85, L / 2 - .85):
        for k in (-1, 1):
            cyl(P(wx, k * (W / 2 - .05), .36), .36, .26, MM['rubber'], 24, rot=(math.pi / 2, 0, rot))
            cyl(P(wx, k * (W / 2 + .08), .36), .2, .02, mat('hub', (.35, .35, .37), .45, metal=.8, var=.1, bump=0), 16, rot=(math.pi / 2, 0, rot))
    for k in (-1, 1):  # farois e lanternas
        box(P(L / 2 + .01, k * (W / 2 - .3), .35 + hb * .65), (.04, .38, .16), emat('hl%d' % lights, (1, .95, .85), 20 if lights else .3) if lights else MM['chrome'], .02, (0, 0, rot), 'hl')
        box(P(-L / 2 - .01, k * (W / 2 - .3), .35 + hb * .7), (.04, .38, .14), emat('tl', (1, .05, .02), 1.5), .02, (0, 0, rot), 'tl')
    box(P(L / 2 + .04, 0, .45), (.1, W, .2), MM['rubber'], .04, (0, 0, rot), 'bump')
    box(P(-L / 2 - .04, 0, .45), (.1, W, .2), MM['rubber'], .04, (0, 0, rot), 'bump')
    box(P(-L / 2 - .02, 0, .35 + hb * .45), (.02, .5, .12), mat('plate', (.85, .85, .8), .4, var=.05, bump=0), 0, (0, 0, rot), 'pl')
    if open_door:
        box(P(.4, -W / 2 - .45, .35 + hb / 2 + .1), (1.1, .06, hb + .2), paint, .03, (0, 0, rot + .7), 'odoor')
    if dmg:
        for k in range(dmg * 3): sph(P(R.uniform(-L / 2, L / 2), R.choice([-1, 1]) * W / 2, R.uniform(.5, .9)), R.uniform(.08, .18), mat('dent', (.09, .07, .06), .8, var=.3, bump=.3), 2, (1, .3, 1))
    sh = plane(P(0, 0, .012), L + .6, W + .5, mat('cshadow', (.01, .01, .01), .9, var=0, bump=0), (0, 0, rot), 'cshadow')
    return b

def streetlight(loc, rot=0, on=False):
    MM = M(); x, y = loc[0], loc[1]
    cyl((x, y, 3.2), .09, 6.4, MM['metal'], 12, r2=.06)
    c, s = math.cos(rot), math.sin(rot)
    box((x + c * .8, y + s * .8, 6.35), (1.7, .1, .1), MM['metal'], .02, (0, 0, rot))
    box((x + c * 1.55, y + s * 1.55, 6.25), (.55, .26, .14), MM['metal'], .03, (0, 0, rot))
    box((x + c * 1.55, y + s * 1.55, 6.17), (.45, .2, .02), emat('slamp%d' % on, (1, .75, .4), 15 if on else .0), 0, (0, 0, rot))
    if on: point((x + c * 1.55, y + s * 1.55, 6.0), 600, (1, .7, .4), .3)

def pole(loc, h=9):
    MM = M(); x, y = loc[0], loc[1]
    cyl((x, y, h / 2), .14, h, mat('polew', (.22, .16, .11), .9, var=.4, scale=10, bump=.6), 10)
    box((x, y, h - .5), (.12, 2.0, .12), mat('polew', (.22, .16, .11), .9), .01)

def wires(a, b, sag=.8, n=3, m=None):
    """cabos eletricos curvos entre dois postes"""
    m = m or M()['black']
    for k in range(n):
        cu = bpy.data.curves.new('w', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .012
        sp = cu.splines.new('POLY'); N = 16; sp.points.add(N - 1)
        for i in range(N):
            t = i / (N - 1); off = (k - 1) * .6
            p = Vector(a).lerp(Vector(b), t) + Vector((0, off, -sag * 4 * t * (1 - t)))
            sp.points[i].co = (*p, 1)
        o = bpy.data.objects.new('wire', cu); o.data.materials.append(m); link(o)

def hydrant(loc):
    m = mat('hyd', (.55, .08, .04), .5, var=.2, bump=.1)
    cyl((loc[0], loc[1], .35), .13, .7, m, 16); sph((loc[0], loc[1], .72), .14, m, 2); cyl((loc[0], loc[1], .45), .06, .4, m, 8, rot=(math.pi / 2, 0, 0))

def trashcan(loc, fallen=False):
    m = mat('tcan', (.12, .2, .14), .5, var=.2, bump=.1)
    if fallen:
        cyl((loc[0], loc[1], .32), .32, 1.0, m, 18, rot=(math.pi / 2, 0, R.uniform(0, 6)))
        for k in range(5): trashbag((loc[0] + R.uniform(-.8, .8), loc[1] + R.uniform(-.8, .8), 0), .25)
    else:
        cyl((loc[0], loc[1], .5), .32, 1.0, m, 18, r2=.28); cyl((loc[0], loc[1], 1.03), .36, .08, m, 18)

def trashbag(loc, r=.35):
    o = sph((loc[0], loc[1], r * .7), r, M()['trash'], 2, (1, 1.1, .8)); displace(o, r * .3, .2, 1); return o

def debris_field(cx, cy, w, d, n=60, z=0, kinds=('paper', 'can', 'rock', 'plank')):
    MM = M()
    src = {
        'paper': plane((0, 0, -50), .25, .32, mat('paper2', (.8, .78, .72), .8, var=.15, bump=0)),
        'paperb': plane((0, 0, -50), .2, .28, mat('paper3', (.55, .5, .42), .8, var=.2, bump=0)),
        'can': cyl((0, 0, -50), .035, .12, mat('canm', (.6, .1, .08), .3, metal=.8, var=.2, bump=0), 10, rot=(math.pi / 2, 0, 0)),
        'rock': displace(sph((0, 0, -50), .08, MM['concd'], 1), .03, .1),
        'plank': box((0, 0, -50), (.9, .12, .03), mat('plank', (.42, .3, .18), .9, var=.35, scale=8, bump=.4), .005),
        'leaf': poly([(0, 0, 0), (.05, .03, 0), (.1, 0, 0), (.05, -.03, 0)], [(0, 1, 2, 3)], mat('leafd', (.35, .18, .05), .8, var=.4, bump=0)),
        'bottle': cyl((0, 0, -50), .04, .25, glass('bottle', (.2, .5, .25)), 10, rot=(math.pi / 2, 0, 0)),
    }
    objs = [src[k] for k in kinds]
    for o in src.values(): hidden(o)
    for o in objs: o.hide_render = False; o.hide_viewport = False; o.location = (0, 0, -50)
    res = scatter(objs, n, lambda: (cx + R.uniform(-w / 2, w / 2), cy + R.uniform(-d / 2, d / 2), z + .012), scale=(.7, 1.4), tilt=.08)
    return res

def lawn(cx, cy, w, d, dead=.3, density=1.0):
    """gramado com particulas de fios de grama (hair)"""
    o = plane((cx, cy, .02), w, d, M()['grass'], name='lawn')
    ps = o.modifiers.new('grass', 'PARTICLE_SYSTEM'); p = ps.particle_system.settings
    p.type = 'HAIR'; p.count = int(w * d * 60 * density); p.hair_length = .13; p.render_type = 'PATH'
    p.child_type = 'INTERPOLATED'; p.child_percent = 12; p.rendered_child_count = 12; p.clump_factor = .2; p.roughness_2 = .25; p.roughness_endpoint = .05
    p.use_advanced_hair = True; p.brownian_factor = .02; p.length_random = .6
    p.root_radius = .012 if hasattr(p, 'root_radius') else 0
    try:
        p.radius_scale = .012; p.root_radius = 1; p.tip_radius = 0
    except Exception: pass
    hm = bpy.data.materials.new('hairgrass'); hm.use_nodes = True; nt = hm.node_tree; n = nt.nodes
    pb = n.get('Principled BSDF') or n.new('ShaderNodeBsdfPrincipled')
    hi = n.new('ShaderNodeHairInfo'); rp = n.new('ShaderNodeValToRGB'); nt.links.new(hi.outputs['Random'], rp.inputs[0])
    rp.color_ramp.elements[0].color = (.06, .09, .02, 1); rp.color_ramp.elements[1].color = (.25, .22, .08, 1)
    nt.links.new(rp.outputs[0], pb.inputs['Base Color']); pb.inputs['Roughness'].default_value = .7
    o.data.materials.append(hm); p.material = 2
    return o

def road(cx, cy, length, width=8., rot=0, cracks=True):
    MM = M()
    o = box((cx, cy, 0), (length, width, .04), MM['asph'], 0, (0, 0, rot), 'road')
    c, s = math.cos(rot), math.sin(rot)
    lm = mat('lanepaint', (.75, .62, .2), .6, var=.3, scale=6, bump=0)
    for k in range(int(length / 6)):
        dx = -length / 2 + 3 + k * 6
        box((cx + dx * c, cy + dx * s, .025), (3, .12, .01), lm, 0, (0, 0, rot), 'lane')
    for sd in (-1, 1):  # meio-fio + calcada
        ox, oy = -s * sd * (width / 2 + .1), c * sd * (width / 2 + .1)
        box((cx + ox, cy + oy, .08), (length, .2, .18), MM['conc'], .02, (0, 0, rot), 'curb')
        ox, oy = -s * sd * (width / 2 + 1.2), c * sd * (width / 2 + 1.2)
        sw = box((cx + ox, cy + oy, .08), (length, 2.0, .16), mat('sidew', (.5, .49, .46), .85, kind='tile', var=.2, scale=.6, bump=.3), 0, (0, 0, rot), 'sidewalk')
    return o

# ------------------------------------------------------------------ assets: interior
def room(w, d, h, wallm, floorm, ceilm=None, open_sides=('front',), base=True, crown=True):
    """sala: chao, paredes (fundo, esquerda, direita), teto. Frente (-Y) aberta para a camera."""
    MM = M()
    box((0, 0, -.05), (w, d, .1), floorm, 0, name='floor')
    walls = {}
    walls['back'] = box((0, d / 2 + .06, h / 2), (w + .24, .12, h), wallm, 0, name='wback')
    walls['left'] = box((-w / 2 - .06, 0, h / 2), (.12, d, h), wallm, 0, name='wleft')
    walls['right'] = box((w / 2 + .06, 0, h / 2), (.12, d, h), wallm, 0, name='wright')
    if 'front' not in open_sides: walls['front'] = box((0, -d / 2 - .06, h / 2), (w + .24, .12, h), wallm, 0, name='wfront')
    box((0, 0, h + .05), (w + .3, d + .3, .1), ceilm or mat('ceil', (.75, .74, .7), .9, var=.05, bump=.02), 0, name='ceil')
    if base:
        for nm, (loc, sz) in {'b': ((0, d / 2 - .01, .06), (w, .03, .12)), 'l': ((-w / 2 + .01, 0, .06), (.03, d, .12)), 'r': ((w / 2 - .01, 0, .06), (.03, d, .12))}.items():
            box(loc, sz, MM['trim'], .003, name='baseb')
    if crown:
        for loc, sz in [((0, d / 2 - .03, h - .04), (w, .08, .08)), ((-w / 2 + .03, 0, h - .04), (.08, d, .08)), ((w / 2 - .03, 0, h - .04), (.08, d, .08))]:
            box(loc, sz, MM['trim'], .01, name='crown')
    return walls

def hole(wall, loc, size):
    """recorta abertura (janela/porta) numa parede com boolean"""
    cut = box(loc, size, None, 0, name='cut'); cut.display_type = 'WIRE'
    b = wall.modifiers.new('hole', 'BOOLEAN'); b.object = cut; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'
    hidden(cut); cut.hide_viewport = False; return cut

def int_window(x, y, z, w, h, axis='y', broken=False, curtains=None, blinds=False, outside=True):
    """janela embutida em parede (plano normal ao eixo); vidro transparente fino"""
    MM = M(); g = []
    rot = (0, 0, 0) if axis == 'y' else (0, 0, math.pi / 2)
    if not broken:
        g.append(box((x, y, z), (w, .01, h) if axis == 'y' else (.01, w, h), glass('wglass', (.85, .9, .92), rough=.02), 0, name='wglass'))
    else:
        for k in range(9):
            sx = R.choice([-1, 1]) * w * .5; sz = R.uniform(-h / 2, h / 2)
            v = [(0, 0, 0), (-sx * R.uniform(.2, .5), 0, R.uniform(-.1, .1)), (-sx * R.uniform(.05, .3), 0, R.uniform(.15, .3) * R.choice([-1, 1]))]
            o = poly(v, [(0, 1, 2)], glass('wglass', (.85, .9, .92), rough=.02), 'shard', (x + (sx if axis == 'y' else 0), y + (sx if axis != 'y' else 0), z + sz), rot)
    fw = .08
    for dx, dz, sw, sh in [(0, h / 2, w + fw * 2, fw), (0, -h / 2, w + fw * 2, fw), (-w / 2, 0, fw, h), (w / 2, 0, fw, h), (0, 0, w, .04), (0, 0, .04, h)]:
        sz = (sw, .14, sh) if axis == 'y' else (.14, sw, sh)
        g.append(box((x + (dx if axis == 'y' else 0), y + (dx if axis != 'y' else 0), z + dz), sz, MM['trim'], .005, name='wfr'))
    g.append(box((x, y - .1 if axis == 'y' else y, z - h / 2 - .06) if axis == 'y' else (x - .1, y, z - h / 2 - .06), (w + .25, .22, .05) if axis == 'y' else (.22, w + .25, .05), MM['trim'], .01, name='sill'))
    if curtains:
        cm = mat('curt%.2f' % curtains[0], curtains, .9, var=.2, scale=20, bump=.3, sub=.0)
        for sd in (-1, 1):
            if axis == 'y':
                o = box((x + sd * (w / 2 + .25), y - .15, z + .1), (.45, .05, h + .9), cm, 0, name='curt')
            else:
                o = box((x - .15, y + sd * (w / 2 + .25), z + .1), (.05, .45, h + .9), cm, 0, name='curt')
            sb = o.modifiers.new('s', 'SUBSURF'); sb.levels = 3; sb.render_levels = 3; sb.subdivision_type = 'SIMPLE'
            t = bpy.data.textures.new('ct', 'WOOD'); t.wood_type = 'BANDNOISE'; t.noise_scale = .08 if hasattr(t, 'noise_scale') else .1
            dp = o.modifiers.new('d', 'DISPLACE'); dp.texture = t; dp.strength = .06; dp.direction = 'Y' if axis == 'y' else 'X'
        box((x, y - .17, z + h / 2 + .4) if axis == 'y' else (x - .17, y, z + h / 2 + .4), (w + 1.3, .04, .04) if axis == 'y' else (.04, w + 1.3, .04), MM['metal'], .01, name='rod')
    if blinds:
        bm = mat('blind', (.8, .78, .72), .6, var=.05, bump=0)
        for k in range(int(h / .09)):
            zz = z - h / 2 + .05 + k * .09
            box((x, y - .1, zz) if axis == 'y' else (x - .1, y, zz), (w, .006, .07) if axis == 'y' else (.006, w, .07), bm, 0, rot=(.9, 0, 0) if axis == 'y' else (0, .9, 0), name='slat')
    return g

def int_door(x, y, w=.95, h=2.1, axis='y', open_ang=0., col=None, frame=True, knob=True, hole_into=None):
    MM = M(); dm = col or mat('idoor', (.72, .7, .66), .5, var=.06, bump=.03)
    if frame:
        for dx, dz, sw, sh in [(0, h + .05, w + .2, .1), (-w / 2 - .05, h / 2, .1, h + .1), (w / 2 + .05, h / 2, .1, h + .1)]:
            box((x + (dx if axis == 'y' else 0), y + (dx if axis != 'y' else 0), dz), (sw, .2, sh) if axis == 'y' else (.2, sw, sh), MM['trim'], .01, name='dfr')
    if axis == 'y':
        piv = (x - w / 2, y)
        d = box((piv[0] + w / 2 * math.cos(open_ang), piv[1] - w / 2 * math.sin(open_ang), h / 2), (w, .05, h), dm, .01, (0, 0, -open_ang), 'door')
    else:
        piv = (x, y - w / 2)
        d = box((piv[0] - w / 2 * math.sin(open_ang), piv[1] + w / 2 * math.cos(open_ang), h / 2), (.05, w, h), dm, .01, (0, 0, -open_ang), 'door')
    for k in range(2):
        for j in range(2):
            pass
    if knob and open_ang == 0:
        if axis == 'y': sph((x + w / 2 - .1, y - .05, 1.0), .035, MM['chrome'])
        else: sph((x - .05, y + w / 2 - .1, 1.0), .035, MM['chrome'])
    return d

def sofa(x, y, rot=0, col=(.35, .3, .25), w=2.2, seats=3):
    c, s = math.cos(rot), math.sin(rot)
    def P(dx, dy, dz): return (x + dx * c - dy * s, y + dx * s + dy * c, dz)
    fm = mat('fab%.2f%.2f' % col[:2], col, .95, var=.2, scale=30, bump=.25)
    box(P(0, 0, .22), (w, .9, .3), fm, .05, (0, 0, rot), 'sbase')
    box(P(0, .36, .62), (w, .22, .6), fm, .08, (0, 0, rot), 'sback')
    for sd in (-1, 1): box(P(sd * (w / 2 - .1), 0, .45), (.22, .9, .38), fm, .08, (0, 0, rot), 'sarm')
    cw = (w - .4) / seats
    for k in range(seats):
        box(P(-w / 2 + .2 + cw * (k + .5), -.05, .43), (cw - .02, .78, .16), fm, .06, (0, 0, rot), 'cush')
        box(P(-w / 2 + .2 + cw * (k + .5), .2, .72), (cw - .04, .16, .42), fm, .07, (0 - .15, 0, rot), 'bcush')
    for sx in (-1, 1):
        for sy in (-1, 1): cyl(P(sx * (w / 2 - .1), sy * .35, .04), .03, .08, M()['wooddark'], 8)

def armchair(x, y, rot=0, col=(.3, .2, .15)):
    sofa(x, y, rot, col, 1.0, 1)

def table(x, y, w=1.2, d=.7, h=.45, rot=0, m=None, glass_top=False):
    m = m or M()['wood']; c, s = math.cos(rot), math.sin(rot)
    def P(dx, dy, dz): return (x + dx * c - dy * s, y + dx * s + dy * c, dz)
    box(P(0, 0, h - .02), (w, d, .04), m, .01, (0, 0, rot), 'ttop')
    for sx in (-1, 1):
        for sy in (-1, 1): box(P(sx * (w / 2 - .06), sy * (d / 2 - .06), (h - .04) / 2), (.05, .05, h - .04), m, .005, (0, 0, rot), 'tleg')

def chair(x, y, rot=0, m=None, fallen=False):
    m = m or M()['wood']; c, s = math.cos(rot), math.sin(rot)
    def P(dx, dy, dz): return (x + dx * c - dy * s, y + dx * s + dy * c, dz)
    if fallen:
        box((x, y, .25), (.45, .04, .45), m, .005, (math.pi / 2, 0, rot), 'cseat'); box((x, y + .3, .05), (.45, .5, .04), m, .005, (0, 0, rot), 'cback'); return
    box(P(0, 0, .45), (.45, .45, .04), m, .005, (0, 0, rot), 'cseat')
    box(P(0, .21, .72), (.45, .04, .5), m, .005, (0, 0, rot), 'cback')
    for sx in (-1, 1):
        for sy in (-1, 1): box(P(sx * .19, sy * .19, .22), (.04, .04, .44), m, .002, (0, 0, rot), 'cleg')

def lamp(x, y, z=0, on=False, h=1.6, warm=(1, .75, .45), w=40):
    MM = M(); cyl((x, y, z + .02), .16, .04, MM['metal'], 16); cyl((x, y, z + h / 2), .015, h, MM['metal'], 8)
    sh = cyl((x, y, z + h), .18, .3, mat('shade', (.85, .78, .62), .8, var=.1, bump=0, trans=.0), 20, r2=.12, cap=False)
    if on: point((x, y, z + h - .05), w, warm, .08)

def bookshelf(x, y, rot=0, w=1.2, h=2.0):
    MM = M(); c, s = math.cos(rot), math.sin(rot)
    def P(dx, dy, dz): return (x + dx * c - dy * s, y + dx * s + dy * c, dz)
    box(P(0, .15, h / 2), (w, .04, h), MM['wooddark'], 0, (0, 0, rot), 'shb')
    for sd in (-1, 1): box(P(sd * w / 2, 0, h / 2), (.04, .34, h), MM['wooddark'], .005, (0, 0, rot), 'shs')
    for k in range(5):
        z = .05 + k * h / 5; box(P(0, 0, z), (w, .34, .03), MM['wooddark'], .005, (0, 0, rot), 'shf')
        if k == 4: continue
        xx = -w / 2 + .05
        while xx < w / 2 - .1:
            bw = R.uniform(.03, .07); bh = R.uniform(.2, .32)
            bc = R.choice([(.35, .08, .06), (.1, .15, .3), (.12, .25, .12), (.5, .42, .3), (.25, .2, .15), (.6, .55, .45)])
            if R.random() < .1: xx += .12; continue
            box(P(xx + bw / 2, 0, z + .02 + bh / 2), (bw, .24, bh), mat('book%.2f' % bc[0], bc, .7, var=.2, bump=0), .003, (0, 0, rot + (R.uniform(-.1, .1) if R.random() < .1 else 0)), 'book')
            xx += bw + .004

def frame_pic(x, y, z, w=.5, h=.4, axis='y', col=None):
    MM = M(); col = col or (R.uniform(.2, .6), R.uniform(.2, .5), R.uniform(.2, .4))
    box((x, y, z), (w, .03, h) if axis == 'y' else (.03, w, h), MM['wooddark'], .005, name='pfr')
    box((x, y - .02, z) if axis == 'y' else (x + .02, y, z), (w - .08, .01, h - .08) if axis == 'y' else (.01, w - .08, h - .08), mat('pic%.2f' % col[0], col, .4, var=.5, scale=8, bump=0), 0, name='pic')

def rug(x, y, w, d, col):
    return box((x, y, .006), (w, d, .012), mat('rug%.2f' % col[0], col, .95, var=.35, scale=20, bump=.2, kind='stripes', col2=tuple(c * .6 for c in col)), .003, name='rug')

def plant(x, y, z=0, s=1.):
    pot = cyl((x, y, z + .18 * s), .16 * s, .36 * s, mat('pot', (.45, .2, .12), .8, var=.2, bump=.2), 16, r2=.12 * s)
    lm = leafmat('pleaf', (.06, .16, .05))
    for k in range(7):
        a = k / 7 * 6.28; o = sph((x + math.cos(a) * .12 * s, y + math.sin(a) * .12 * s, z + (.5 + R.uniform(0, .25)) * s), .16 * s, lm, 1, (1, .45, .35))
        o.rotation_euler = (R.uniform(-.6, .6), R.uniform(-.6, .6), a)
    return pot

# ------------------------------------------------------------------ cameras + render
CAMS = []
def cam(name, eye, target, lens=32, dof=None, fstop=2.8, fg=None, shift=(0, 0)):
    c = bpy.data.cameras.new(name); c.lens = lens; c.sensor_width = 36; c.clip_start = .05; c.clip_end = 2000
    c.shift_x, c.shift_y = shift
    o = bpy.data.objects.new(name, c); o.location = eye
    d = Vector(target) - Vector(eye); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if dof:
        c.dof.use_dof = True; c.dof.focus_distance = dof; c.dof.aperture_fstop = fstop
    bpy.context.scene.collection.objects.link(o)
    CAMS.append({'name': name, 'obj': o, 'fg': fg}); return o

def export_cam(o, path):
    s = bpy.context.scene; dg = bpy.context.evaluated_depsgraph_get()
    P = o.calc_matrix_camera(dg, x=s.render.resolution_x, y=s.render.resolution_y)
    V = o.matrix_world.inverted(); VP = P @ V
    json.dump({'vp': [list(r) for r in VP], 'w': s.render.resolution_x, 'h': s.render.resolution_y, 'eye': list(o.location)}, open(path, 'w'))

EXPO = {'v': 0.0}
def render_all(only=None, samples=None, scale=100, fg_samples=24):
    s = bpy.context.scene; os.makedirs(OUT, exist_ok=True)
    s.view_settings.exposure = EXPO['v']
    s.render.resolution_percentage = scale
    import time
    for C in CAMS:
        if only and C['name'] not in only: continue
        o = C['obj']; s.camera = o; t = time.time()
        if samples: s.cycles.samples = samples
        s.render.film_transparent = False
        for cl in bpy.context.view_layer.layer_collection.children: cl.holdout = False; cl.exclude = False
        s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 93; s.render.image_settings.color_mode = 'RGB'
        s.render.filepath = os.path.join(OUT, C['name'] + '_A.jpg'); bpy.ops.render.render(write_still=True)
        export_cam(o, os.path.join(OUT, C['name'] + '.json'))
        print('PLATE', C['name'], round(time.time() - t, 1), flush=True)
        if C['fg']:
            s.render.film_transparent = True; s.cycles.samples = fg_samples
            for cl in bpy.context.view_layer.layer_collection.children:
                cl.holdout = cl.name not in C['fg']
            s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
            s.render.filepath = os.path.join(OUT, C['name'] + '_B.png'); bpy.ops.render.render(write_still=True)
            for cl in bpy.context.view_layer.layer_collection.children: cl.holdout = False
            s.render.film_transparent = False
            print('PLATE-FG', C['name'], round(time.time() - t, 1), flush=True)
