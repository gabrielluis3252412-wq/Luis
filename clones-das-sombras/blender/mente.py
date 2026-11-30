# ESPACO DA MENTE: fundo 3D (Cycles) com profundidade real para os planos "dentro da cabeca": neuronios que brilham
# a varias distancias (desfoque de lente de verdade), sinapses, nebulosas em camadas. A rede animada e os cartoes de
# lembranca continuam desenhados ao vivo por cima (fx.js MIND), e a cor de cada plano tinge o fundo.
import bpy
import math, random, os, sys
import kit
from kit import sph, plane, emissive, V, NT, _in, _out

PI = math.pi


def nebula(name, col, strength, scale, seed):
    if name in kit._M:
        return kit._M[name]
    m = kit._new(name)
    t = NT(m)
    co = t.coord('Object')
    nz = t.noise(co, scale=scale, detail=6, rough=.55, dist=.6)
    f = _out(nz, 'Fac')
    d = t.math('POWER', t.math('MAXIMUM', t.math('SUBTRACT', f, .45), 0), 1.6)
    g = t.sep(t.coord('Generated'))
    # borda suave do plano
    eu = t.math('MULTIPLY', t.math('SINE', t.math('MULTIPLY', g[0], PI)), t.math('SINE', t.math('MULTIPLY', g[1], PI)))
    a = t.math('MULTIPLY', t.math('MULTIPLY', d, eu), 6.0)
    em = t.n('ShaderNodeEmission')
    _in(em, 'Color').default_value = (*col, 1)
    t.link(t.math('MULTIPLY', a, strength), _in(em, 'Strength'))
    tr = t.n('ShaderNodeBsdfTransparent')
    ad = t.n('ShaderNodeAddShader')
    t.link(_out(em, 'Emission'), ad.inputs[0])
    t.link(_out(tr, 'BSDF'), ad.inputs[1])
    t.link(ad.outputs[0], _in(t.out, 'Surface'))
    return m


def build(seed=21):
    rng = random.Random(seed)
    kit.reset()
    sc = bpy.context.scene
    kit.world_color((.004, .008, .03), 1.0)
    sc.view_settings.look = 'AgX - Punchy'
    # nebulosas em camadas (planos de frente para a camera, bem ao fundo)
    cols = [(.15, .35, 1.0), (.35, .2, .95), (.1, .7, .9), (.2, .3, .8)]
    for i in range(7):
        z = -60 - i * 18
        w = 120 + i * 30
        p = plane(rng.uniform(-30, 30), rng.uniform(-10, 10), z, w, w * .6, nebula(f'neb{i}', cols[i % 4], .2 + .1 * (i % 2), rng.uniform(.012, .025), i), rx=PI / 2)
    # neuronios a varias distancias
    nodes = []
    pal = [(.55, .85, 1.0), (.3, .6, 1.0), (.8, .9, 1.0), (.5, .4, 1.0), (.3, .95, .9)]
    for i in range(260):
        z = -rng.uniform(2.5, 70)
        spread = .62 * (-z) + 2
        x = rng.uniform(-spread, spread) * 1.75
        y = rng.uniform(-spread, spread)
        r = rng.uniform(.025, .09) * (1 + (-z) / 25)
        c = pal[rng.randint(0, 4)]
        sph(x, y, z, r, emissive(f'neur{i % 5}', c, rng.choice((2.5, 3.5, 5))), seg=12)
        nodes.append((x, y, z))
        if rng.random() < .18:  # halo (soma maior, translucido)
            sph(x, y, z, r * 3.2, emissive(f'halo{i % 5}', c, .35), seg=16)
    # sinapses: curvas finas entre vizinhos proximos
    syn = emissive('sinapse', (.15, .45, 1.0), 1.1)
    for i, a in enumerate(nodes):
        near = sorted(nodes, key=lambda b: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2)[1:3]
        for b in near:
            dd = math.dist(a, b)
            if dd > 10 or rng.random() < .55:
                continue
            mid = ((a[0] + b[0]) / 2 + rng.uniform(-.6, .6), (a[1] + b[1]) / 2 + rng.uniform(-.6, .6), (a[2] + b[2]) / 2)
            kit.smooth_tube([V(*a), V(*mid), V(*b)], .006 * (1 + (-a[2]) / 14), syn, n=6)
    # poeira luminosa perto da camera (bokeh grande)
    for i in range(40):
        z = -rng.uniform(.8, 2.2)
        sph(rng.uniform(-1.6, 1.6) * (-z), rng.uniform(-.9, .9) * (-z), z, rng.uniform(.006, .015), emissive('poeira', (.7, .85, 1), 8), seg=8)
    # camera com profundidade de campo (foco onde ficam os personagens/cartoes)
    cd = bpy.data.cameras.new('mente')
    cd.sensor_fit = 'VERTICAL'
    cd.angle_y = .62
    cd.clip_end = 1000
    cd.dof.use_dof = True
    cd.dof.focus_distance = 9
    cd.dof.aperture_fstop = 1.2
    ob = bpy.data.objects.new('mente', cd)
    sc.collection.objects.link(ob)
    ob.location = V(0, 0, 0)
    ob.rotation_euler = (PI / 2, 0, 0)
    sc.camera = ob
    return sc


if __name__ == '__main__':
    sc = build()
    sc.render.resolution_x, sc.render.resolution_y = 2560, 1440
    sc.cycles.samples = 48
    out = os.path.join(kit.ROOT, 'plates')
    rp = os.path.join(out, '_raw', 'mente.png')
    os.makedirs(os.path.dirname(rp), exist_ok=True)
    sc.render.filepath = rp
    bpy.ops.render.render(write_still=True)
    kit.postfx(rp, os.path.join(out, 'mente.png'), bloom=.35, thr=.6, sat=1.1)
    print('[mente] ok', flush=True)
