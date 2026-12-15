# Pecas do sertao nordestino no estilo toon (365 dias sem chuva): casas de platibanda, caixa d'agua, poste com fios,
# mandacaru, arvore da caatinga, juazeiro, cerca de varas, cadeira de fio, balde, galao, chao rachado, serra, ceu quente.
# Tudo e construido na origem e depois posto no lugar com place() (um empty pai com posicao e giro).
import bpy, math, os
from toon import *
import toon, blib

P2 = math.pi / 2; D = math.radians
R = blib.R

def M(name, col, rough=.85, *a, **k): return tmat(name, col, rough, *a, **k)
dark = M('dark', (.16, .15, .17), .6); white = M('white', (.97, .96, .93), .7)
wood = M('wood', (.62, .42, .26), .8); woodL = M('woodL', (.78, .6, .4), .85); woodD = M('woodD', (.42, .28, .18), .85)
metal = M('metal', (.72, .74, .78), .35, metal=.3); concrete = M('concrete', (.74, .73, .7), .9)
blueW = M('caixa', (.16, .5, .9), .45, .4); telha = M('telha', (.86, .42, .24), .8, col2=(.76, .34, .2), pattern='hstripes', scale=9)
interior = M('interior', (.2, .14, .12), .95)

class grp:
    """junta tudo o que for criado dentro do 'with' para mover de uma vez"""
    def __enter__(self): self.before = set(bpy.data.objects.keys()); return self
    def __exit__(self, *a): self.objs = [o for o in bpy.data.objects if o.name not in self.before]
def place(objs, loc, rotz=0., scale=1.):
    e = bpy.data.objects.new('grp', None); link(e)
    for o in objs:
        if o.parent is None: o.parent = e
    e.location = loc; e.rotation_euler = (0, 0, rotz); e.scale = (scale, scale, scale); return e

def no_line(fn):
    def w(*a, **k):
        prev = blib.CUR['c']; blib.CUR['c'] = bpy.data.collections['noline']
        try: return fn(*a, **k)
        finally: blib.CUR['c'] = prev
    return w

# ------------------------------------------------------------------ materiais especiais
def crack_mat(name, col, line=(.42, .26, .15), scale=.9, width=.04, rough=.95, fine=True, spec=.08, col2=None):
    """terra rachada: Voronoi (distancia ate a borda) deformado por ruido; duas escalas de rachadura"""
    if name in toon.TM: return toon.TM[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; l = nt.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputMaterial'); b = n.new('ShaderNodeBsdfPrincipled'); l.new(b.outputs[0], out.inputs[0])
    b.inputs['Roughness'].default_value = rough
    try: b.inputs['Specular IOR Level'].default_value = spec
    except Exception: pass
    tc = n.new('ShaderNodeTexCoord'); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale * 2.2
    l.new(tc.outputs['Object'], nz.inputs['Vector'])
    sub = n.new('ShaderNodeVectorMath'); sub.operation = 'SUBTRACT'; l.new(nz.outputs['Color'], sub.inputs[0]); sub.inputs[1].default_value = (.5, .5, .5)
    sc = n.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; l.new(sub.outputs[0], sc.inputs[0]); sc.inputs['Scale'].default_value = .5 / scale
    ad = n.new('ShaderNodeVectorMath'); ad.operation = 'ADD'; l.new(tc.outputs['Object'], ad.inputs[0]); l.new(sc.outputs[0], ad.inputs[1])
    def vor(s, wd):
        v = n.new('ShaderNodeTexVoronoi'); v.voronoi_dimensions = '2D'; v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = s
        l.new(ad.outputs[0], v.inputs['Vector'])
        mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0; mr.inputs['From Max'].default_value = wd; mr.clamp = True
        l.new(v.outputs['Distance'], mr.inputs['Value']); return mr.outputs['Result']
    f = vor(scale, width)
    if fine:
        f2 = vor(scale * 2.7, width * .55); mu = n.new('ShaderNodeMath'); mu.operation = 'MINIMUM'; l.new(f, mu.inputs[0]); l.new(f2, mu.inputs[1]); f = mu.outputs[0]
    base = (*col, 1)
    if col2:   # manchas largas de outra cor (terra mais clara/escura)
        n2 = n.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = .12; l.new(tc.outputs['Object'], n2.inputs['Vector'])
        mr2 = n.new('ShaderNodeMapRange'); mr2.inputs['From Min'].default_value = .45; mr2.inputs['From Max'].default_value = .58; l.new(n2.outputs['Fac'], mr2.inputs['Value'])
        m2 = n.new('ShaderNodeMix'); m2.data_type = 'RGBA'; l.new(mr2.outputs['Result'], m2.inputs[0]); m2.inputs[6].default_value = base; m2.inputs[7].default_value = (*col2, 1)
        basesock = m2.outputs[2]
    else: basesock = None
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; l.new(f, mx.inputs[0]); mx.inputs[6].default_value = (*line, 1)
    if basesock is not None: l.new(basesock, mx.inputs[7])
    else: mx.inputs[7].default_value = base
    l.new(toon._texvar(n, l, mx.outputs[2], .08, .25), b.inputs['Base Color'])
    toon.TM[name] = m; return m

def soil_mat(name, col, col2, sc=.08, rough=.95, spec=.15):
    """terra batida com manchas largas (sem rachadura)"""
    if name in toon.TM: return toon.TM[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; l = nt.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputMaterial'); b = n.new('ShaderNodeBsdfPrincipled'); l.new(b.outputs[0], out.inputs[0]); b.inputs['Roughness'].default_value = rough
    try: b.inputs['Specular IOR Level'].default_value = spec
    except Exception: pass
    tc = n.new('ShaderNodeTexCoord'); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = sc; nz.inputs['Detail'].default_value = 2
    l.new(tc.outputs['Object'], nz.inputs['Vector'])
    mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .42; mr.inputs['From Max'].default_value = .62; l.new(nz.outputs['Fac'], mr.inputs['Value'])
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; l.new(mr.outputs['Result'], mx.inputs[0]); mx.inputs[6].default_value = (*col, 1); mx.inputs[7].default_value = (*col2, 1)
    l.new(toon._texvar(n, l, mx.outputs[2], .06, 1.1), b.inputs['Base Color'])
    toon.TM[name] = m; return m

def world_ne(amb=(1, .97, .92), s=.32, horiz=(.99, .9, .74), top=(.36, .62, .95), mid=.32, clouds=None, cloud_s=1.0):
    """ceu do sertao: degrade quente no horizonte, azul limpo em cima (so a camera ve); luz ambiente uniforme.
    clouds = (escura, media, clara): ceu nublado em faixas de desenho"""
    w = bpy.context.scene.world; w.use_nodes = True; nt = w.node_tree; n = nt.nodes; l = nt.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputWorld'); am = n.new('ShaderNodeBackground'); am.inputs[0].default_value = (*amb, 1); am.inputs[1].default_value = s
    sk = n.new('ShaderNodeBackground'); sk.inputs[1].default_value = cloud_s
    tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Generated'], sp.inputs[0])
    rp = n.new('ShaderNodeValToRGB'); l.new(sp.outputs['Z'], rp.inputs[0])
    rp.color_ramp.elements[0].position = 0.0; rp.color_ramp.elements[0].color = (*horiz, 1)
    rp.color_ramp.elements[1].position = mid; rp.color_ramp.elements[1].color = (*top, 1)
    col = rp.outputs[0]
    if clouds:
        # nuvens num plano acima: (x/z, y/z) -> ruido -> 3 faixas de cinza (desenho)
        mz = n.new('ShaderNodeMath'); mz.operation = 'MAXIMUM'; l.new(sp.outputs['Z'], mz.inputs[0]); mz.inputs[1].default_value = .06
        dx = n.new('ShaderNodeMath'); dx.operation = 'DIVIDE'; l.new(sp.outputs['X'], dx.inputs[0]); l.new(mz.outputs[0], dx.inputs[1])
        dy = n.new('ShaderNodeMath'); dy.operation = 'DIVIDE'; l.new(sp.outputs['Y'], dy.inputs[0]); l.new(mz.outputs[0], dy.inputs[1])
        cb = n.new('ShaderNodeCombineXYZ'); l.new(dx.outputs[0], cb.inputs[0]); l.new(dy.outputs[0], cb.inputs[1])
        nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .9; nz.inputs['Detail'].default_value = 3; nz.inputs['Roughness'].default_value = .55
        l.new(cb.outputs[0], nz.inputs['Vector'])
        cr = n.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'; l.new(nz.outputs['Fac'], cr.inputs[0])
        e = cr.color_ramp.elements; e[0].position = 0; e[0].color = (*clouds[0], 1); e[1].position = .47; e[1].color = (*clouds[1], 1)
        e3 = e.new(.6); e3.color = (*clouds[2], 1)
        fz = n.new('ShaderNodeMapRange'); fz.inputs['From Min'].default_value = .0; fz.inputs['From Max'].default_value = .12; l.new(sp.outputs['Z'], fz.inputs['Value'])
        mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; l.new(fz.outputs['Result'], mx.inputs[0]); l.new(col, mx.inputs[6]); l.new(cr.outputs[0], mx.inputs[7])
        col = mx.outputs[2]
    l.new(col, sk.inputs[0])
    lp = n.new('ShaderNodeLightPath'); mx = n.new('ShaderNodeMixShader')
    l.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); l.new(am.outputs[0], mx.inputs[1]); l.new(sk.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])

def culling():
    try: bpy.context.view_layer.freestyle_settings.use_culling = True
    except Exception as e: print('culling', e)

# ------------------------------------------------------------------ casa de platibanda (fachada em y=0, virada para -y)
SECO = {'v': 1}   # estagio da seca: 1 verde, 2 seco, 3 abandonado
def vaso(x, y, z=0., s=1.):
    est = SECO['v']
    if est >= 3: return
    cyl((x, y, z + .2 * s), .2 * s, .4 * s, M('vaso', (.78, .36, .2), .8), 14, r2=.15 * s, name='vaso')
    cl = (.25, .62, .25) if est == 1 else (.66, .55, .28)
    for k in range(5):
        a = k / 5 * 6.28; sph((x + math.cos(a) * .12 * s, y + math.sin(a) * .12 * s, z + (.5 + .12 * (k % 2)) * s), .16 * s, M('pl%d' % est, cl, .9), 1, (1, 1, .8), name='planta')

def janela(x, z, ww=1.0, wh=1.15, shut=(.2, .55, .8), trim=white, aberta=True, y=0.):
    sm = M('sh%.2f' % sum(shut), shut, .8, col2=tuple(c * .82 for c in shut), pattern='hstripes', scale=22)
    box((x, y - .005, z), (ww, .02, wh), interior, 0, name='winhole')
    for dx in (-ww / 2 - .05, ww / 2 + .05): box((x + dx, y - .04, z), (.1, .08, wh + .2), trim, 0, name='wfr')
    box((x, y - .04, z + wh / 2 + .05), (ww + .2, .08, .1), trim, 0, name='wfr'); box((x, y - .09, z - wh / 2 - .04), (ww + .34, .18, .08), trim, 0, name='sill')
    if aberta:
        for sd in (-1, 1): rbox((x + sd * (ww * .75 + .12), y - .05, z), (ww / 2, .04, wh), sm, .01, name='shutter')
        box((x, y - .02, z + .1), (ww - .1, .02, .5), M('cortina', (.98, .9, .7), .9), 0, name='curt')
    else:
        for sd in (-1, 1): rbox((x + sd * ww / 4, y - .045, z), (ww / 2 - .01, .05, wh - .02), sm, .01, name='shutterC')

def porta(x, doorc, trim=white, w=.95, h=2.1, aberta=False, tabuas=False, y=0.):
    dm = M('dr%.2f' % sum(doorc), doorc, .7); dd = M('drd%.2f' % sum(doorc), tuple(c * .8 for c in doorc), .7)
    box((x, y - .015, h / 2 + .05), (w + .2, .04, h + .15), trim, 0, name='dframe')
    if aberta: box((x, y - .03, h / 2), (w, .02, h), interior, 0, name='dopen')
    else:
        rbox((x, y - .03, h / 2), (w, .05, h), dm, .01, name='door')
        for dz in (.55, 1.45): rbox((x, y - .06, dz), (w * .72, .02, .62), dd, .01, name='dpanel')
        cyl((x + w * .36, y - .08, 1.0), .035, .05, M('gold', (.95, .78, .3), .4), 10, (P2, 0, 0), name='knob')
    if tabuas:
        for k, dz in enumerate((.6, 1.2, 1.75)): rbox((x, y - .09, dz), (w + .3, .04, .16), woodL, .01, (0, .12 * (-1) ** k, 0), name='tabua')

def casa_ne(w=6.5, h=3.2, wallc=(.4, .8, .78), trim=(.98, .96, .9), doorc=(.25, .45, .85), shut=(.95, .55, .2), d=9.,
            orn=0, nwin=1, door_dx=None, loja=None, lojac=(1, 1, 1), fechada=False, caixa=True, calc=None, ch=.2, num=None):
    """fachada nordestina: barra colorida embaixo, platibanda com cornija, janela de madeira de duas folhas, porta almofadada,
    calcada alta de ladrilho. Retorna a lista de objetos (para place)."""
    est = SECO['v']
    with grp() as G:
        wm = M('hw%.3f' % sum(wallc), wallc, .85); tm = M('ht%.3f' % sum(trim), trim, .75)
        bar = tuple(c * .78 for c in wallc) if not calc else calc
        rbox((0, d / 2, h / 2), (w, d, h), wm, .02, name='house')
        box((0, -.012, .5), (w - .02, .02, 1.0), M('hb%.3f' % sum(bar), bar, .8), 0, name='barra')
        ph = .75
        box((0, .1, h + ph / 2), (w, .2, ph), wm, 0, name='plati')
        box((0, -.02, h + .06), (w + .16, .26, .12), tm, 0, name='corn'); box((0, .1, h + ph + .04), (w + .1, .28, .08), tm, 0, name='cap')
        if orn == 1:
            box((0, .1, h + ph + .3), (w * .38, .2, .55), wm, 0, name='plati2'); box((0, .1, h + ph + .6), (w * .38 + .12, .28, .08), tm, 0)
        elif orn == 2:
            poly([(-w * .3, 0, 0), (w * .3, 0, 0), (0, 0, .7)], [(0, 1, 2)], wm, 'fronto', (0, -.0, h + ph + .08))
            poly([(-w * .3, .2, 0), (w * .3, .2, 0), (0, .2, .7)], [(2, 1, 0)], wm, 'fronto', (0, 0, h + ph + .08))
            for sd in (-1, 1): box((sd * w * .15, .1, h + ph + .43), (w * .33, .22, .07), tm, 0, (0, -sd * math.atan2(.7, w * .3), 0), name='frontoc')
        elif orn == 3:
            for sd in (-1, 1): box((sd * (w / 2 - .14), -.03, (h + ph) / 2), (.26, .08, h + ph), tm, 0, name='pilastra')
        for sd in (-1, 1): box((sd * (w / 2 - .02), .1, h + ph / 2), (.04, .2, ph), wm, 0)
        poly([(-w / 2, .3, h + ph - .15), (w / 2, .3, h + ph - .15), (w / 2, d, h - .2), (-w / 2, d, h - .2)], [(0, 1, 2, 3)], telha, 'roof')
        if caixa and est < 3 or caixa == 'sempre':
            cx_ = w * .22 * (1 if R.random() < .5 else -1); cyl((cx_, 1.6, h + .45), .5, .9, blueW, 24, r2=.56, name='caixa'); cyl((cx_, 1.6, h + .94), .6, .08, M('caixaT', (.12, .4, .78), .5), 24, name='caixaT')
        ddx = door_dx if door_dx is not None else (-w * .22 if nwin else 0)
        if loja:
            ow = min(3.2, w - 1.4)
            box((ddx, -.015, 1.3), (ow + .2, .04, 2.75), tm, 0, name='lframe')
            if fechada:
                box((ddx, -.03, 1.25), (ow, .03, 2.5), M('rolo', (.66, .68, .7), .5, col2=(.55, .57, .6), pattern='hstripes', scale=14), 0, name='rolo')
            else:
                box((ddx, -.01, 1.25), (ow, .02, 2.5), interior, 0, name='lopen'); box((ddx, -.05, 2.42), (ow, .1, .18), M('rolo', (.66, .68, .7), .5), 0)
            text3d(loja, (0, -.06, h + .38), .42, (P2, 0, 0), M('lt%.2f' % sum(lojac), lojac, .6), .02, name='ltxt')
        else:
            porta(ddx, doorc, tm, tabuas=fechada and est >= 3)
        xs = []
        if nwin == 1: xs = [w * .2]
        elif nwin == 2: xs = [w * .1, w * .34] if not loja else [w * .32]
        for x in xs:
            if loja and abs(x - ddx) < 2.2: continue
            janela(x, 1.6, 1.0, 1.15, shut, tm, aberta=not fechada and R.random() < .8)
        cm = M('cal%d' % int(ch * 100), (.88, .55, .45) if R.random() < .5 else (.85, .82, .76), .85, col2=(.95, .9, .82), pattern='checker', scale=3.0)
        box((0, -1.1, ch / 2), (w, 2.2, ch), M('calc%.2f' % ch, (.86, .8, .72), .9), 0, name='calcada')
        box((0, -1.1, ch + .005), (w - .04, 2.18, .01), cm, 0, name='ladrilho')
        if num: text3d(str(num), (ddx + .75, -.06, 2.1), .14, (P2, 0, 0), dark, .005, name='num')
        if est < 3 and R.random() < .6: vaso(ddx + (.85 if ddx < 0 else -.85), -.4, ch, .9)
    return G.objs

# ------------------------------------------------------------------ rua
def poste(x, y, h=8.0):
    cyl((x, y, h / 2), .13, h, concrete, 10, r2=.08, name='poste'); box((x, y, h - .4), (.12, 1.6, .12), concrete, 0, name='cruzeta')
    for dy in (-.6, 0, .6): cyl((x, y + dy, h - .28), .04, .14, white, 8, name='isol')
    box((x, y - .6, h - 1.2), (.08, .9, .08), metal, 0, (math.radians(-12), 0, 0)); rbox((x, y - 1.1, h - 1.12), (.28, .4, .14), M('lumi', (.95, .94, .85), .4), .03, name='lumi')
@no_line
def fios(xs, y, h=8.0, sag=.45):
    """fios entre os postes (catenaria simples em 8 pedacos)"""
    fm = M('fio', (.12, .12, .14), .6)
    for dy, dz in ((-.6, -.28), (0, -.28), (.6, -.28)):
        for a, b in zip(xs[:-1], xs[1:]):
            pts = [(a + (b - a) * t / 8, y + dy, h + dz - sag * 4 * (t / 8) * (1 - t / 8)) for t in range(9)]
            for p, q in zip(pts[:-1], pts[1:]):
                L = math.dist(p, q); mid = tuple((u + v) / 2 for u, v in zip(p, q))
                cyl(mid, .012, L + .01, fm, 5, (0, P2 - math.atan2(q[2] - p[2], q[0] - p[0]), 0), name='fio')

def arvore(x, y, h=4.5, est=None, kind='algaroba', s=1.):
    """arvore de rua/caatinga: verde (1), amarelada e rala (2), seca so galho (3)"""
    est = SECO['v'] if est is None else est
    tr = M('tronco', (.48, .36, .26), .9)
    if kind == 'caiada': tr = M('troncoC', (.55, .42, .3), .9); cyl((x, y, .45 * s), .2 * s, .9 * s, white, 12, name='caiado')   # tronco pintado de branco (praca)
    cyl((x, y, h * .3 * s), .18 * s, h * .6 * s, tr, 10, r2=.13 * s, name='tronco')
    br = []
    for k in range(5):
        a = k / 5 * 6.28 + R.uniform(-.3, .3); L = R.uniform(1.0, 1.7) * s; el = R.uniform(.5, .9)
        bx, by, bz = x, y, h * .55 * s
        ex, ey, ez = bx + math.cos(a) * L * math.cos(el), by + math.sin(a) * L * math.cos(el), bz + L * math.sin(el)
        mid = ((bx + ex) / 2, (by + ey) / 2, (bz + ez) / 2); d = (ex - bx, ey - by, ez - bz)
        o = cyl(mid, .07 * s, L, tr, 7, r2=.035 * s, name='galho')
        from mathutils import Vector
        o.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler(); br.append((ex, ey, ez))
    if est == 1: lc, n_ = (.36, .66, .3), 1.0
    elif est == 2: lc, n_ = (.72, .62, .3), .55
    else: lc, n_ = None, 0
    if lc:
        lm = M('folha%.2f' % lc[0], lc, .9)
        for (ex, ey, ez) in br:
            if R.random() < n_: sph((ex, ey, ez + .15 * s), R.uniform(.7, 1.0) * s, lm, 2, (1, 1, .75), name='copa')
        if est == 1: sph((x, y, h * .78 * s), 1.3 * s, lm, 2, (1.1, 1.1, .7), name='copa')

def mandacaru(x, y, h=3.2, s=1.):
    cm = M('mandacaru', (.3, .58, .38), .8); cyl((x, y, h / 2 * s), .2 * s, h * s, cm, 9, name='manda'); sph((x, y, h * s), .2 * s, cm, 1, name='manda')
    for k, (a, z0, L, up) in enumerate(((0, .9, .55, 1.3), (3.0, 1.3, .5, 1.0), (1.6, 1.7, .4, .8))):
        if k == 2 and h < 2.6: continue
        dx, dy = math.cos(a), math.sin(a); z = z0 * s
        cyl((x + dx * L / 2 * s, y + dy * L / 2 * s, z), .14 * s, L * s, cm, 8, (P2, 0, a + P2), name='braco')
        cyl((x + dx * L * s, y + dy * L * s, z + up / 2 * s), .14 * s, up * s, cm, 8, name='braco'); sph((x + dx * L * s, y + dy * L * s, z + up * s), .14 * s, cm, 1)
        sph((x + dx * L * s, y + dy * L * s, z), .15 * s, cm, 1)

def xique(x, y, s=1.):
    cm = M('xique', (.38, .6, .36), .8)
    for k in range(6):
        a = k / 6 * 6.28; r = .25 * s; hh = R.uniform(.4, .8) * s
        cyl((x + math.cos(a) * r, y + math.sin(a) * r, hh / 2), .09 * s, hh, cm, 7, (math.cos(a) * .3, math.sin(a) * .3, 0), name='xique')

def pau_seco(x, y, h=3.0, s=1., col=(.78, .74, .68)):
    """arvore morta da caatinga: tronco torto e galhos claros"""
    from mathutils import Vector
    tm_ = M('pauseco%.2f' % col[0], col, .9)
    def br(p, d, L, r, n):
        e = (p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L); mid = tuple((a + b) / 2 for a, b in zip(p, e))
        o = cyl(mid, r, L, tm_, 7, r2=r * .6, name='pau'); o.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler()
        if n > 0:
            for k in range(2):
                a = R.uniform(0, 6.28); nd = Vector((d[0] + math.cos(a) * .7, d[1] + math.sin(a) * .7, d[2] + .2)).normalized()
                br(e, tuple(nd), L * .65, r * .6, n - 1)
    br((x, y, 0), (R.uniform(-.15, .15), R.uniform(-.15, .15), 1), h * .45 * s, .14 * s, 3)

def juazeiro(x, y, s=1., est=1):
    tr = M('tronco', (.48, .36, .26), .9); cyl((x, y, 1.0 * s), .25 * s, 2.0 * s, tr, 10, r2=.18 * s, name='tronco')
    lc = {1: (.2, .52, .28), 2: (.28, .52, .26), 3: (.42, .52, .28), 4: (.22, .5, .3)}[est]
    lm = M('jua%d' % est, lc, .9); k = 4 if est < 3 else 3
    for i in range(k):
        a = i / k * 6.28; sph((x + math.cos(a) * 1.2 * s, y + math.sin(a) * 1.2 * s, 2.6 * s + R.uniform(-.2, .3) * s), 1.5 * s, lm, 2, (1, 1, .72), name='copa')
    sph((x, y, 3.2 * s), 1.7 * s, lm, 2, (1, 1, .7), name='copa')

def cerca_varas(x0, x1, y, h=1.3, falta=0., rot=0.):
    """cerca de varas (pau a pique), 'falta' = fracao final ainda sem varas (so as estacas)"""
    vm = M('vara', (.66, .52, .36), .9); n = int(abs(x1 - x0) / .3)
    c, s_ = math.cos(rot), math.sin(rot)
    for k in range(n + 1):
        t = k / n; xx = x0 + (x1 - x0) * t
        P = lambda dx, dy: (x0 + (dx - x0) * c - dy * s_, y + (dx - x0) * s_ + dy * c)
        if t > 1 - falta and k % 6: continue
        hh = h * R.uniform(.85, 1.1) if k % 6 else h * 1.15; px, py = P(xx, 0)
        (cyl if k % 6 == 0 else thin(cyl))((px, py, hh / 2), .05 if k % 6 else .08, hh, vm, 6, (R.uniform(-.04, .04), R.uniform(-.04, .04), 0), name='vara')
    for z in (.35, .9):
        L = abs(x1 - x0) * (1 - falta * .0); mx_, my_ = (x0 + (x0 + (x1 - x0) * (1 - falta)) ) / 2, 0
        a = x0; b = x0 + (x1 - x0) * (1 - falta)
        pa = (x0 + (a - x0) * c, y + (a - x0) * s_); pb = (x0 + (b - x0) * c, y + (b - x0) * s_)
        cyl(((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, z), .03, math.dist(pa, pb), vm, 6, (0, P2, rot), name='travessa')

def cerca_arame(pts, h=1.2):
    pm = M('estaca', (.6, .46, .32), .9); fm = M('arame', (.35, .35, .38), .5)
    for p in pts: cyl((p[0], p[1], h / 2), .06, h, pm, 7, name='estaca')
    for a, b in zip(pts[:-1], pts[1:]):
        L = math.dist(a, b); ang = math.atan2(b[1] - a[1], b[0] - a[0])
        for z in (.4, .75, 1.08): no_line(cyl)(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z), .008, L, fm, 4, (0, P2, ang), name='arame')

def cadeira_fio(x, y, rot=0., c1=(.15, .62, .45), c2=(.98, .82, .2), s=1.):
    """cadeira de fio (macarrao), a do Seu Ze: armacao de ferro e assento/encosto trancados em duas cores"""
    with grp() as G:
        fm = M('cadfer', (.2, .2, .22), .5); wv = M('cadfio%.2f' % c1[0], c1, .6, col2=c2, pattern='stripes', scale=26)
        rbox((0, 0, .44), (.5, .46, .04), wv, .01, name='assento')
        rbox((0, .25, .8), (.5, .04, .52), wv, .01, (math.radians(-12), 0, 0), name='encosto')
        for dx in (-.24, .24):
            for dy in (-.21, .21): cyl((dx, dy, .22), .016, .44, fm, 6, name='perna')
            cyl((dx, .27, .78), .016, .7, fm, 6, (math.radians(-12), 0, 0)); box((dx, .0, .62), (.03, .5, .03), fm, 0, name='braco')
    return place(G.objs, (x, y, 0), rot, s)

def balde(x, y, z=0., col=(.2, .5, .92), cheio=False, s=1.):
    bm = M('balde%.2f' % sum(col), col, .5); cyl((x, y, z + .17 * s), .16 * s, .34 * s, bm, 18, r2=.13 * s, name='balde')
    cyl((x, y, z + .345 * s), .17 * s, .02 * s, bm, 18)
    if cheio: cyl((x, y, z + .3 * s), .155 * s, .01, M('aguaB', (.35, .65, .9), .1, .8), 18)
    else: cyl((x, y, z + .05 * s), .125 * s, .01, M('baldeIn', tuple(c * .6 for c in col), .6), 18)

def galao(x, y, z=0., col=(.3, .6, .95), s=1., rot=0.):
    gm = M('galao%.2f' % sum(col), col, .4, .4); rbox((x, y, z + .28 * s), (.3 * s, .22 * s, .56 * s), gm, .05, (0, 0, rot), name='galao')
    cyl((x, y, z + .6 * s), .06 * s, .08 * s, M('tampa', (.95, .3, .25), .5), 10, name='tampa')

def serra(y=320, x0=-500, x1=500, h=(40, 75), col=(.34, .3, .48), col2=(.45, .4, .58), seed=3):
    """morros ao fundo (sem contorno): duas camadas, a de tras mais clara"""
    import random as _r
    rr = _r.Random(seed); prev = blib.CUR['c']; blib.CUR['c'] = bpy.data.collections['noline']
    for layer, (yy, cc, hh) in enumerate(((y + 120, col2, h[1]), (y, col, h[0]))):
        n = 48; xs = [x0 + (x1 - x0) * i / n for i in range(n + 1)]
        tops = []; v = rr.uniform(.3, .7)
        for i in range(n + 1): v = min(1, max(.1, v + rr.uniform(-.18, .18))); tops.append(v)
        for _ in range(3): tops = [tops[0]] + [(tops[i - 1] + tops[i] * 2 + tops[i + 1]) / 4 for i in range(1, n)] + [tops[-1]]
        verts = [(x, yy, -2) for x in xs] + [(x, yy, hh * t) for x, t in zip(xs, tops)]
        faces = [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)]
        poly(verts, faces, M('serra%d%.2f' % (layer, cc[0]), cc, .95, spec=0.), 'serra')
    blib.CUR['c'] = prev

def chao(cx, cy, sx, sy, m, z=0., name='chao'): return box((cx, cy, z - .05), (sx, sy, .1), m, 0, name=name)

# ------------------------------------------------------------------ interiores
def room(x0, x1, y0, y1, h, wallc, floorm, barc=None, ceilc=(.97, .95, .9)):
    wm = M('w%.2f%.2f' % (wallc[0], wallc[2]), wallc, .9); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    box((cx, cy, -.05), (x1 - x0 + .2, y1 - y0 + .2, .1), floorm, 0, name='floor')
    box((cx, cy, h + .05), (x1 - x0 + .2, y1 - y0 + .2, .1), M('ceil%.2f' % ceilc[0], ceilc, .95), 0, name='ceil')
    walls = [box((cx, y1 + .05, h / 2), (x1 - x0 + .2, .1, h), wm, 0, name='wallB'), box((cx, y0 - .05, h / 2), (x1 - x0 + .2, .1, h), wm, 0, name='wallF'),
             box((x0 - .05, cy, h / 2), (.1, y1 - y0 + .2, h), wm, 0, name='wallL'), box((x1 + .05, cy, h / 2), (.1, y1 - y0 + .2, h), wm, 0, name='wallR')]
    if barc:   # barra pintada (meia parede) como nas casas do interior
        bm = M('bar%.2f%.2f' % (barc[0], barc[2]), barc, .85)
        box((cx, y1 - .005, .55), (x1 - x0, .02, 1.1), bm, 0, name='barraI'); box((x0 + .005, cy, .55), (.02, y1 - y0, 1.1), bm, 0, name='barraI'); box((x1 - .005, cy, .55), (.02, y1 - y0, 1.1), bm, 0, name='barraI')
    return walls

def hole(o, loc, size):
    c = box(loc, size, None, 0, name='cut'); c.display_type = 'WIRE'; c.hide_render = True
    m = o.modifiers.new('cut', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'; return c

def janela_in(x, y, z, w=1.1, h=1.2, shut=(.25, .5, .85), axis='y', sd=-1):
    """janela de madeira aberta para fora (ceu); folhas abertas para dentro, encostadas na parede"""
    sm = M('shI%.2f' % sum(shut), shut, .8, col2=tuple(c * .82 for c in shut), pattern='hstripes', scale=22)
    if axis == 'y':
        for dx in (-w / 2, w / 2): box((x + dx, y, z), (.1, .2, h + .1), white, 0, name='wfr')
        for dz in (-h / 2, h / 2): box((x, y, z + dz), (w + .1, .2, .1), white, 0, name='wfr')
        for s_ in (-1, 1): rbox((x + s_ * (w / 2 + .3), y + sd * .1, z), (.55, .04, h), sm, .01, (0, 0, s_ * D(-60) * sd), name='folha')
    else:
        for dy in (-w / 2, w / 2): box((x, y + dy, z), (.2, .1, h + .1), white, 0, name='wfr')
        for dz in (-h / 2, h / 2): box((x, y, z + dz), (.2, w + .1, .1), white, 0, name='wfr')
        for s_ in (-1, 1): rbox((x + sd * .1, y + s_ * (w / 2 + .3), z), (.04, .55, h), sm, .01, (0, 0, s_ * D(60) * sd), name='folha')

def tv_tubo(x, y, z, rot=0.):
    with grp() as G:
        rbox((0, 0, 0), (.8, .62, .6), M('tvcorpo', (.3, .3, .33), .5), .06, name='tv'); box((0, -.315, .02), (.6, .01, .44), M('tela', (.08, .1, .12), .2, .5), 0, name='tela')
        for k in range(2): cyl((.33, -.32, -.12 - k * .1), .03, .02, metal, 10, (P2, 0, 0))
        cyl((-.15, .1, .38), .01, .5, metal, 6, (D(25), 0, 0)); cyl((.15, .1, .38), .01, .5, metal, 6, (D(25), 0, D(40)))
        box((0, 0, -.31), (.9, .5, .02), M('croche', (.98, .97, .93), .9), 0, name='croche')
    return place(G.objs, (x, y, z), rot)

def rede(p1, p2, sag=.9, w=.9, c1=(.95, .3, .3), c2=(.98, .82, .25)):
    """rede de dormir pendurada entre dois ganchos (faixa curva listrada)"""
    rm = M('rede%.2f' % c1[0], c1, .9, col2=c2, pattern='stripes', scale=9)
    N = 14; verts = []; faces = []
    import mathutils
    d = mathutils.Vector(p2) - mathutils.Vector(p1); side = mathutils.Vector((-d.y, d.x, 0)).normalized()
    for i in range(N + 1):
        t = i / N; p = mathutils.Vector(p1) + d * t; p.z -= sag * 4 * t * (1 - t)
        ww = w * (.15 + .85 * math.sin(math.pi * t)); cz = -.12 * math.sin(math.pi * t)
        verts += [tuple(p - side * ww / 2 + mathutils.Vector((0, 0, -cz))), tuple(p + mathutils.Vector((0, 0, cz * 1.6))), tuple(p + side * ww / 2 + mathutils.Vector((0, 0, -cz)))]
    for i in range(N):
        a = i * 3; faces += [(a, a + 3, a + 4, a + 1), (a + 1, a + 4, a + 5, a + 2)]
    o = poly(verts, faces, rm, 'rede', smooth=True); s_ = o.modifiers.new('sol', 'SOLIDIFY'); s_.thickness = .02
    for p in (p1, p2): cyl(p, .03, .08, metal, 8)


# ------------------------------------------------------------------ chao onde se pisa (calcada, alpendre, degraus)
WALK = ('calcada', 'pisoAlp', 'escadaria')
def export_ground(camnames):
    """grava plates/ground.json: {camera: [[x0,x1,y0,y1,topo], ...]} (tools/ground_js.py monta o engine/ground.js)"""
    import json
    from mathutils import Vector
    bpy.context.view_layer.update(); B = []
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or o.name.split('.')[0] not in WALK: continue
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
        z1 = max(v.z for v in bb)
        if z1 < .05 or z1 > 1.5: continue
        B.append([round(min(v.x for v in bb), 3), round(max(v.x for v in bb), 3), round(min(v.y for v in bb), 3), round(max(v.y for v in bb), 3), round(z1, 3)])
    p = os.path.join(blib.OUT, 'ground.json'); G = json.load(open(p)) if os.path.exists(p) else {}
    for c in camnames: G[c] = B
    json.dump(G, open(p, 'w'))
