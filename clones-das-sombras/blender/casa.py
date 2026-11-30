# FACHADA DA CASA (passagem dos dias). Ceu transparente: o ceu animado (sol/lua/nuvens) e desenhado ao vivo atras.
# Casa de dois andares com telhado de telhas, chamine, venezianas, floreiras, varanda, cerca branca (camada B),
# vizinhos coloridos, rua com calcada, postes e arvores. Luzes: d (dia), e (fim de tarde), n (noite).
import bpy
import math, random, bmesh
import kit, exterior
from kit import box, cyl, sph, lathe, plane, panel, tube, smooth_tube, solid, wood, plaster, fabric, metal, emissive, palette, poster, V, _obj

PI = math.pi


def hip_roof(x, y, z, w, d, h, mat, over=.35):
    """telhado de quatro aguas"""
    bm = bmesh.new()
    W, D = w / 2 + over, d / 2 + over
    r = max(.01, W - D)
    p = [(-W, -D, 0), (W, -D, 0), (W, D, 0), (-W, D, 0), (-r, 0, h), (r, 0, h)]
    vs = [bm.verts.new(q) for q in p]
    for f in ((0, 1, 5, 4), (2, 3, 4, 5), (3, 0, 4), (1, 2, 5), (0, 3, 2, 1)):
        bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = _obj('telhado', bm, mat, (x, y, z), smooth=False)
    ob.modifiers.new('sol', 'SOLIDIFY').thickness = .1
    return ob


def build(lt='d', seed=13):
    rng = random.Random(seed)
    night, eve = lt == 'n', lt == 'e'
    kit.reset()
    kit.MOOD[0] = {'d': 'dia', 'e': 'tarde', 'n': 'noite'}[lt]
    kit.layer('A')
    grass = solid(f'grama{int(night)}', (.25, .5, .18) if not night else (.05, .09, .06), .9, var=.18, bump=.5, bscale=20)
    plane(0, 0, -20, 120, 60, grass, name='gramado')
    road = solid('asfalto', (.2, .2, .23) if not night else (.07, .07, .09), .75, var=.12, bump=.25, bscale=40)
    plane(0, .005, 6, 120, 5.5, road, name='rua')
    for x in range(-40, 41, 4):
        box(x, .012, 6, 1.8, .004, .14, solid('faixa', (1, .88, .35), .6), bev=0)
    side = kit.tiles('calcada', (.8, .78, .75), (.55, .53, .5), size=.5, rough=.75, plane='XY', var=.08)
    box(0, .06, 2.6, 120, .12, 1.9, side, bev=.01, name='calcada')
    box(0, .07, 3.6, 120, .14, .14, solid('meio_fio', (.85, .84, .8), .7), bev=.02)
    # ---------------------------------------------- casa principal
    wc = plaster('fachada', (.97, .86, .62), bump=.1)
    trimc = solid('acabamento', (.98, .97, .94), .45)
    roofm = kit.tiles('telha', (.75, .28, .2), (.45, .15, .1), size=.24, rough=.55, plane='XY', offset=.5, var=.14)
    box(0, 1.6, -2, 6.4, 3.2, 4, wc, bev=.03, name='casa')
    box(0, .12, -2, 6.6, .24, 4.2, solid('embasamento', (.62, .55, .5), .8, bump=.5, bscale=20), bev=.02)
    box(0, 1.62, -.0, 6.5, .1, .1, trimc, bev=.02)
    box(0, 3.22, -2, 6.6, .14, 4.2, trimc, bev=.02)
    for x in (-3.17, 3.17):
        box(x, 1.65, -.01, .16, 3.1, .08, trimc)
    hip_roof(0, 3.28, -2, 6.4, 4, 1.7, roofm)
    # chamine de tijolos
    brick = kit.tiles('tijolo', (.62, .28, .2), (.8, .76, .7), size=.075, rough=.8, plane='XZ', offset=.5, w=.2, var=.2)
    box(2.0, 4.6, -2.8, .55, 1.6, .55, brick, bev=.01)
    box(2.0, 5.42, -2.8, .65, .08, .65, solid('topo_chamine', (.5, .48, .46), .7))
    # janelas com venezianas e floreiras
    lit = emissive(f'janela_casa{lt}', (1, .74, .42), 4.0 if night else (.8 if eve else 0), base=(.95, .75, .45) if (night or eve) else (.3, .42, .55))
    shut = solid('veneziana', (.15, .5, .52), .45, coat=.2)
    flowers = palette('flores', [(.95, .3, .4), (1, .8, .2), (.9, .45, .7), (1, .55, .25), (.95, .95, .9)], .5)
    for (x, y) in ((-1.9, 2.4), (1.9, 2.4), (-1.9, 1.0), (1.9, 1.0), (0, 2.4)):
        box(x, y, -.02, .95, .9, .06, lit, bev=0)
        for (dx, dy, w, h) in ((0, .48, 1.08, .08), (0, -.48, 1.08, .08), (-.5, 0, .08, 1.0), (.5, 0, .08, 1.0), (0, 0, .05, .9), (0, .1, .95, .04)):
            box(x + dx, y + dy, .04, w, h, .08, trimc)
        box(x, y - .55, .12, 1.2, .07, .22, trimc, bev=.01)
        for s in (-1, 1):
            box(x + s * .72, y, .04, .34, 1.0, .04, shut, bev=.01)
            for k in range(7):
                box(x + s * .72, y - .4 + k * .13, .065, .3, .03, .01, shut)
        if y < 2:
            box(x, y - .72, .22, 1.0, .22, .28, wood('floreira', (.55, .35, .2), (.38, .22, .12)), bev=.02)
            for k in range(9):
                sph(x - .4 + k * .1 + rng.uniform(-.02, .02), y - .56 + rng.uniform(-.02, .04), .24 + rng.uniform(-.06, .06), .07, flowers, seg=10)
            for k in range(6):
                sph(x - .38 + k * .15, y - .6, .3, .08, solid('folhagem', (.2, .5, .22), .7), seg=10)
    # porta com janelinha redonda, varanda com colunas e telhadinho, luminaria
    box(0, 1.0, -.02, 1.05, 2.0, .1, solid('porta_casa', (.2, .42, .75), .35, coat=.3), bev=.02)
    cyl(0, 1.55, .04, .16, .16, .02, lit, rx=PI / 2, seg=32)
    cyl(0, 1.55, .045, .19, .19, .015, trimc, rx=PI / 2, seg=32)
    sph(.36, .95, .07, .04, metal('latao', (.85, .62, .3), .28))
    box(0, .1, .6, 1.8, .2, 1.2, solid('degrau', (.75, .72, .68), .7), bev=.02)
    box(0, .25, .25, 1.6, .1, .5, solid('degrau', (.75, .72, .68), .7), bev=.02)
    for x in (-.85, .85):
        cyl(x, 1.1, 1.05, .07, .08, 2.0, trimc, seg=20)
    box(0, 2.15, .55, 2.1, .1, 1.3, trimc, bev=.02)
    exterior.gable(0, 2.2, .55, 2.0, 1.2, .45, roofm, ry=PI / 2)
    box(-.75, 1.75, .05, .14, .26, .1, metal('ferro', (.1, .1, .11), .35))
    sph(-.75, 1.72, .14, .07, emissive('lanterna', (1, .78, .45), 6 if (night or eve) else 0, base=(.95, .9, .8)))
    # caminho de pedras ate o portao
    stone = solid('pedra', (.7, .68, .64), .8, var=.15, bump=.5, bscale=15)
    for k in range(5):
        cyl(rng.uniform(-.08, .08), .02, .95 + k * .32 * 1.0 + .15, .2, .2, .04, stone, seg=16)
    # jardim: arbustos, flores, arvores
    bush = solid('arbusto', (.18, .45, .2) if not night else (.04, .08, .05), .75, var=.2, bump=.7, bscale=12)
    for (x, z, r) in ((-3.6, .4, .6), (3.5, .4, .6), (-2.4, .6, .42), (2.5, .5, .45), (-1.2, .45, .3), (1.25, .45, .3)):
        sph(x, r * .75, z, r, bush, seg=18, sy=.85)
        for k in range(5):
            sph(x + rng.uniform(-r, r) * .7, r * 1.25 + rng.uniform(-.1, .1), z + rng.uniform(-.2, .3), .06, flowers, seg=8)
    for (x, z, s) in ((-6.0, -.6, 1.15), (6.3, -1.2, 1.25)):
        exterior.tree(x, 0, z, s, lt, rng)
    # caixa de correio
    box(1.4, 1.0, 1.75, .3, .22, .4, solid('correio', (.85, .2, .2), .35, coat=.5), bev=.06, seg=3)
    cyl(1.4, .45, 1.75, .03, .03, .9, wood('poste_correio', (.5, .32, .18), (.35, .2, .1)))
    # ---------------------------------------------- vizinhos coloridos
    for (x, w, h, wall, roof, kind) in ((-9.3, 5.2, 4.6, (.62, .76, .92), (.35, .38, .55), 'gable'), (9.4, 5.0, 4.2, (.96, .64, .55), (.4, .3, .5), 'hip'),
                                         (-16, 5, 5.2, (.85, .9, .6), (.55, .3, .22), 'gable'), (16, 5.4, 4.8, (.98, .86, .5), (.3, .45, .42), 'gable')):
        wm = plaster(f'viz_{x}', wall, bump=.1)
        rm = kit.tiles(f'telha_{x}', roof, tuple(c * .6 for c in roof), size=.24, rough=.6, plane='XY', offset=.5, var=.12)
        box(x, h / 2, -2.5, w, h, 4.5, wm, bev=.03)
        if kind == 'hip':
            hip_roof(x, h, -2.5, w, 4.5, 1.5, rm)
        else:
            exterior.gable(x, h, -2.5, w, 4.5, 1.6, rm, ry=0)
        for dx in (-1.3, 1.3):
            for y in (1.3, 3.0):
                box(x + dx, y, -.24, .85, .85, .05, lit if rng.random() < .7 else solid('jan_apagada', (.22, .28, .36), .15, spec=.8, var=0), bev=0)
                box(x + dx, y - .5, -.17, 1.0, .07, .14, trimc)
        box(x, .95, -.24, .9, 1.9, .06, solid(f'porta_viz{x}', [(.85, .3, .25), (.3, .55, .35), (.9, .7, .2), (.4, .3, .6)][int(abs(x)) % 4], .35, coat=.3), bev=.02)
    # casas e arvores ao fundo (aparecem por cima dos telhados)
    for k in range(6):
        x = -14 + k * 5.6 + rng.uniform(-1, 1)
        exterior.tree(x, 0, -9 - rng.uniform(0, 3), rng.uniform(1.4, 1.9), lt, rng, 'pine' if k % 3 == 1 else 'round')
    # postes de rua
    for x in (-5.2, 5.2):
        cyl(x, 1.9, 3.5, .06, .08, 3.8, metal('poste_rua', (.15, .16, .2), .4))
        smooth_tube([V(x, 3.75, 3.5), V(x, 3.95, 3.55), V(x - .45 * math.copysign(1, x), 3.95, 3.6)], .035, metal('poste_rua', (.15, .16, .2), .4))
        hx = x - .45 * math.copysign(1, x)
        lathe([(.2, 0), (.08, .12)], hx, 3.75, 3.6, metal('poste_rua', (.15, .16, .2), .4), cap_bot=False)
        sph(hx, 3.78, 3.6, .08, emissive('lampada_rua', (1, .8, .5), 15 if night else 0, base=(.95, .95, .9)))
        if night:
            kit.spot_light((hx, 3.7, 3.6), (hx, 0, 3.4), (1, .75, .45), 900, angle=110, blend=.8, radius=.1)
    # ---------------------------------------------- cerca branca (camada B) com portao aberto
    kit.layer('B')
    fence = solid('cerca_branca', (.97, .97, .95), .45, coat=.15)
    x = -4.6
    while x <= 4.6:
        if abs(x) > .9:
            box(x, .42, 1.6, .09, .84, .04, fence, bev=.006)
            box(x, .87, 1.6, .065, .065, .04, fence, rz=PI / 4)
        x += .3
    for s in (-1, 1):
        box(s * 2.75, .62, 1.62, 3.7, .07, .035, fence)
        box(s * 2.75, .25, 1.62, 3.7, .07, .035, fence)
        box(s * .95, .5, 1.6, .12, 1.0, .12, fence, bev=.01)
    kit.layer('A')
    # ---------------------------------------------- luz
    sc = bpy.context.scene
    if lt == 'd':
        ts = (.55, .7, .5)
        kit.world_sky(ts, strength=.28)
        kit.sun(ts, (1, .9, .74), 4.5, angle=1.0)
        sc.view_settings.exposure = -.5
    elif eve:
        ts = (-.85, .18, .4)
        kit.world_sky(ts, strength=.22, air=1.8, dust=2.6)
        kit.sun(ts, (1, .5, .22), 5.5, angle=1.4)
        sc.view_settings.exposure = -.3
        kit.point_light((-.75, 1.72, .3), (1, .72, .42), 15, radius=.06)
    else:
        kit.world_night(strength=1.6)
        kit.sun((-.4, .6, .5), (.5, .62, 1.0), .45, angle=.6)
        kit.point_light((-.75, 1.72, .3), (1, .72, .42), 40, radius=.06)
        for (x, y) in ((-1.9, 2.4), (1.9, 2.4), (-1.9, 1.0), (1.9, 1.0), (0, 2.4)):
            kit.area_light((x, y, .3), (x, y - .6, 3), .8, .8, col=(1, .72, .42), energy=25, name='luz_janela')
