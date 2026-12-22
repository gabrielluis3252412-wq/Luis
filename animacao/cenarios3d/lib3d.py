"""Pecas basicas dos cenarios 3D (Blender/bpy) - estilo desenho animado: formas arredondadas e cores vivas."""
import bpy, math, random
from mathutils import Vector, noise

MATS = {}
FG = []            # objetos do primeiro plano (vao para a camada B)

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c]

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear(); FG.clear(); random.seed(7)

def M(col, rough=.55, emit=0, metal=0, alpha=1, noise_amt=0, noise_scale=3):
    k = (col, rough, emit, metal, alpha, noise_amt, noise_scale)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True
    nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    c = srgb(col)
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = emit
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if noise_amt:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = noise_scale
        r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .65
        r.color_ramp.elements[0].color = (*[x*(1-noise_amt) for x in c], 1); r.color_ramp.elements[1].color = (*[min(1, x*(1+noise_amt)) for x in c], 1)
        nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color'])
    MATS[k] = m; return m

def fin(o, mat, bevel=0, seg=3, fg=False, smooth=True):
    if mat is not None: o.data.materials.append(M(mat) if isinstance(mat, str) else mat)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'
    if smooth and hasattr(o.data, 'polygons'):
        for p in o.data.polygons: p.use_smooth = True
        if bevel: w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True
    if fg: FG.append((fg, o))
    return o

def mesh(verts, faces, mat, loc=(0, 0, 0), rot=(0, 0, 0), bevel=0, fg=False, smooth=True):
    me = bpy.data.meshes.new('g'); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new('g', me); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    return fin(o, mat, bevel, fg=fg, smooth=smooth)

def box(x, y, z, w, d, h, mat, bevel=.03, rot=(0, 0, 0), fg=False):
    """x,y = centro; z = base; w,d,h = tamanho"""
    a, b, c = w/2, d/2, h/2
    v = [(-a,-b,-c),(a,-b,-c),(a,b,-c),(-a,b,-c),(-a,-b,c),(a,-b,c),(a,b,c),(-a,b,c)]
    f = [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    return mesh(v, f, mat, (x, y, z+c), rot, min(bevel, a*.9, b*.9, c*.9), fg)

def cyl(x, y, z, r, h, mat, r2=None, rot=(0, 0, 0), bevel=.02, n=32, fg=False):
    r2 = r if r2 is None else r2
    v = [(r*math.cos(i*2*math.pi/n), r*math.sin(i*2*math.pi/n), -h/2) for i in range(n)] + [(r2*math.cos(i*2*math.pi/n), r2*math.sin(i*2*math.pi/n), h/2) for i in range(n)]
    f = [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)] + [tuple(range(n-1, -1, -1)), tuple(range(n, 2*n))]
    return mesh(v, f, mat, (x, y, z+h/2), rot, min(bevel, h*.3, max(min(r, r2), .001)*.3) if min(r, r2) > .001 else 0, fg)

def tube(p, q, r, mat, fg=False):
    p, q = Vector(p), Vector(q); d = q-p
    o = cyl(0, 0, 0, r, d.length, mat, bevel=0, n=16, fg=fg); o.location = (p+q)/2
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); return o

def ball(x, y, z, r, mat, sc=(1, 1, 1), fg=False):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=32, ring_count=16, location=(x, y, z)); o = bpy.context.object; o.scale = sc
    return fin(o, mat, fg=fg)

def torus(x, y, z, R, r, mat, rot=(0, 0, 0), fg=False):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=(x, y, z), rotation=rot, major_segments=40, minor_segments=12)
    return fin(bpy.context.object, mat, fg=fg)

def blob(x, y, z, sx, sy, sz, mat, amp=.15, fr=1.2, seed=0, fg=False):
    """monte organico (neve, terra, feno)"""
    o = ball(x, y, z, 1, mat, fg=fg)
    for v in o.data.vertices:
        n = noise.noise(v.co*fr + Vector((seed*3.1, seed*1.7, seed))); v.co *= 1+amp*n*2
    o.scale = (sx, sy, sz); return o

def ground(x0, x1, y0, y1, mat, amp=.15, fr=.35, seed=0, n=90, flat=None, z=0):
    v, f = [], []
    for j in range(n+1):
        for i in range(n+1):
            x = x0+(x1-x0)*i/n; y = y0+(y1-y0)*j/n
            h = amp*noise.noise(Vector((x*fr, y*fr, seed)))
            if flat: h *= min(1, max(0, (math.hypot((x-flat[0])/flat[2], (y-flat[1])/flat[3])-1)))
            v.append((x, y, z+h))
    for j in range(n):
        for i in range(n): a = j*(n+1)+i; f.append((a, a+1, a+n+2, a+n+1))
    return mesh(v, f, mat)

def text(s, x, y, z, size, mat, rot=(math.pi/2, 0, 0), ext=.01, fg=False):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = s; cu.size = size; cu.extrude = ext; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    try: cu.font = bpy.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', check_existing=True)
    except Exception: pass
    o = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = rot
    cu.materials.append(M(mat) if isinstance(mat, str) else mat)
    if fg: FG.append((fg, o))
    return o

def light(kind, x, y, z, power, col='#ffffff', size=1, target=None, spot=60, blend=.6):
    L = bpy.data.lights.new('l', kind); L.energy = power; L.color = srgb(col)
    if kind == 'AREA': L.size = size
    elif kind == 'SUN': L.angle = size
    else: L.shadow_soft_size = size
    if kind == 'SPOT': L.spot_size = math.radians(spot); L.spot_blend = blend
    o = bpy.data.objects.new('l', L); bpy.context.collection.objects.link(o); o.location = (x, y, z)
    if target: o.rotation_euler = (Vector(target)-o.location).to_track_quat('-Z', 'Y').to_euler()
    if kind == 'AREA': o.visible_camera = False
    return o

def sky(top, bot, strength=1, light_col=None, light_str=None):
    """ceu em degrade; opcionalmente ilumina com outra cor"""
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position = .0; r.color_ramp.elements[0].color = (*srgb(bot), 1); r.color_ramp.elements[1].position = .45; r.color_ramp.elements[1].color = (*srgb(top), 1)
    bg = nt.nodes.new('ShaderNodeBackground'); bg.inputs[1].default_value = strength
    out = nt.nodes.new('ShaderNodeOutputWorld'); L = nt.links.new
    L(tc.outputs['Generated'], sp.inputs[0]); L(sp.outputs[2], r.inputs[0]); L(r.outputs[0], bg.inputs[0])
    if light_col:
        b2 = nt.nodes.new('ShaderNodeBackground'); b2.inputs[0].default_value = (*srgb(light_col), 1); b2.inputs[1].default_value = light_str
        lp = nt.nodes.new('ShaderNodeLightPath'); mx = nt.nodes.new('ShaderNodeMixShader')
        L(lp.outputs['Is Camera Ray'], mx.inputs[0]); L(b2.outputs[0], mx.inputs[1]); L(bg.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
    else: L(bg.outputs[0], out.inputs[0])

def camera(loc, look, lens=35):
    c = bpy.data.cameras.new('c'); c.lens = lens; c.clip_end = 400; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o)
    aim(o, loc, look); bpy.context.scene.camera = o; return o

def aim(o, loc, look):
    o.location = loc; o.rotation_euler = (Vector(look)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

# ---------- pecas reutilizaveis ----------
def pine(x, y, h, col='#1f7a78', snow=True):
    cyl(x, y, 0, h*.05, h*.25, '#6b3d2a')
    for i in range(4):
        r = h*(.27-.055*i); z = h*(.16+.19*i)
        cyl(x, y, z, r, h*.3, M(col, .7), r2=r*.12, n=20)
        if snow: cyl(x, y, z+h*.1, r*.74, h*.215, M('#eef6ff', .6), r2=r*.1, n=20)

def rock_hills(y, cols, seed=1, h=9, x=70, n=14):
    r = random.Random(seed)
    for i in range(n):
        px = -x+2*x*i/(n-1)+r.uniform(-3, 3); hh = h*r.uniform(.6, 1.25)
        cyl(px, y+r.uniform(-4, 4), -1, hh*1.05, hh, M(cols[i % len(cols)], .9), r2=hh*.05, n=7, bevel=.3)
        cyl(px, y+r.uniform(-4, 4)-.3, hh*.52, hh*.47, hh*.5, M('#f3f8ff', .8), r2=hh*.04, n=7, bevel=.2)

def door(x, y, z, w, h, col, knob='#ffd34d', open=0, fg=False, frame='#ffffff'):
    box(x, y, z, w+.24, .14, h+.12, frame, .03, fg=fg)
    if open: box(x, y-.03, z, w, .12, h, M('#120b1c'), .01, fg=fg)
    a = math.radians(open*80); cx = x-w/2+math.cos(a)*w/2; cy = y-.1-math.sin(a)*w/2
    r = (0, 0, -a)
    box(cx, cy, z, w, .08, h, col, .02, rot=r, fg=fg)
    def at(u, v): return (x-w/2+math.cos(a)*u+math.sin(-a)*v*-1*0+math.sin(a)*0-math.sin(a)*v*0, 0)
    ux, uy = math.cos(a), -math.sin(a); nx, ny = -math.sin(a), -math.cos(a)
    dark = shade(col, .82)
    for zz, hh in ((z+h*.08, h*.36), (z+h*.52, h*.4)):
        box(x-w/2+ux*w/2+nx*.045, y-.1+uy*w/2+ny*.045, zz, w*.68, .04, hh, dark, .015, rot=r, fg=fg)
    ball(x-w/2+ux*w*.88+nx*.09, y-.1+uy*w*.88+ny*.09, z+h*.47, .055, M(knob, .25, metal=.6), fg=fg)

def shade(h, k):
    h = h.lstrip('#'); return '#'+''.join('%02x' % max(0, min(255, int(int(h[i:i+2], 16)*k))) for i in (0, 2, 4))

def can(x, y, z, col, s=1):
    cyl(x, y, z, .075*s, .2*s, M('#d5dde6', .25, metal=.7), n=20, bevel=.006); cyl(x, y, z+.03*s, .078*s, .14*s, M(col, .4), n=20, bevel=0)
def bag(x, y, z, col, band, txt, s=1):
    o = blob(x, y, z+.16*s, .13*s, .08*s, .17*s, M(col, .7), amp=.06, fr=1.5, seed=x*3)
    box(x, y-.055*s, z+.1*s, .2*s, .06*s, .11*s, band, .02); text(txt, x, y-.09*s, z+.155*s, .05*s, '#ffffff', ext=.002)
def bottle(x, y, z, s=1):
    cyl(x, y, z, .055*s, .25*s, M('#6fd0ff', .1, .15), n=18); cyl(x, y, z+.25*s, .055*s, .06*s, M('#6fd0ff', .1, .15), r2=.025*s, n=18, bevel=0); cyl(x, y, z+.3*s, .03*s, .04*s, '#2459d6', n=14); cyl(x, y, z+.09*s, .057*s, .08*s, '#ffffff', n=18, bevel=0)
def carton(x, y, z, w, h, col, band, txt='', d=.16):
    box(x, y, z, w, d, h, col, .012); box(x, y, z+h*.36, w+.006, d+.006, h*.3, band, .003)
    if txt: text(txt, x, y-d/2-.008, z+h*.51, h*.22, '#ffffff', ext=.002)
def choco(x, y, z):
    box(x, y, z, .3, .2, .15, '#d42a4f', .015); box(x, y, z, .04, .206, .154, '#ffd34d', .003); box(x, y, z+.055, .306, .206, .035, '#ffd34d', .003)

def snowcap(x, y, z, w, d, h=.12, seed=0, fg=False):
    return blob(x, y, z, w/2*1.04, d/2*1.08, h, M('#f4f9ff', .7), amp=.12, fr=1.4, seed=seed, fg=fg)
