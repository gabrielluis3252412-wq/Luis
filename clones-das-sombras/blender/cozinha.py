# COZINHA (manha). Mesma planta do sets.js: bancada no fundo com armarios altos, janela a direita, geladeira a
# esquerda, ilha com cooktop (camada B: quem cozinha fica atras) e mesinha redonda do cafe (camada B) com cadeiras.
import math, random
import kit, exterior
from kit import box, cyl, sph, lathe, plane, panel, tube, smooth_tube, solid, wood, plaster, fabric, metal, emissive, palette, poster, NT, _in, _out

PI = math.pi


def checker_floor(name, c1, c2, grout, size=.4):
    if name in kit._M:
        return kit._M[name]
    m = kit._new(name)
    t = NT(m)
    co = t.coord('Object')
    p = t.sep(co)
    vec = t.comb(p[0], p[1], 0)
    ck = t.n('ShaderNodeTexChecker')
    t.link(vec, _in(ck, 'Vector'))
    _in(ck, 'Color1').default_value = (*c1, 1)
    _in(ck, 'Color2').default_value = (*c2, 1)
    _in(ck, 'Scale').default_value = 1 / size * .5
    br = t.n('ShaderNodeTexBrick', offset=0, offset_frequency=1)
    t.link(vec, _in(br, 'Vector'))
    _in(br, 'Color1').default_value = (1, 1, 1, 1)
    _in(br, 'Color2').default_value = (.93, .93, .93, 1)
    _in(br, 'Mortar').default_value = (*grout, 1)
    _in(br, 'Scale').default_value = 1
    _in(br, 'Mortar Size').default_value = .006
    _in(br, 'Brick Width').default_value = size
    _in(br, 'Row Height').default_value = size
    c = t.mix(1, _out(ck, 'Color'), _out(br, 'Color'), 'MULTIPLY')
    nz = t.noise(co, scale=6, detail=2)
    c = t.mix(t.math('MULTIPLY', _out(nz, 'Fac'), .12), c, (.5, .45, .4), 'MULTIPLY')
    t.set('Base Color', c)
    t.set('Roughness', t.math('MULTIPLY_ADD', _out(br, 'Fac'), .5, .22))
    t.set('Normal', t.bump(t.math('SUBTRACT', 1, _out(br, 'Fac')), strength=.3, dist=.004))
    t.set('Coat Weight', .2)
    return m


def shaker(x, y, z, w, h, col_mat, handle, face=+1, axis='z', L=None, knob=False, frame=.055):
    """porta de armario estilo shaker: moldura + painel rebaixado + puxador"""
    f = frame
    if axis == 'z':
        zz = z + face * .012
        box(x, y + h / 2 - f / 2, zz, w, f, .024, col_mat, L=L, bev=.004)
        box(x, y - h / 2 + f / 2, zz, w, f, .024, col_mat, L=L, bev=.004)
        box(x - w / 2 + f / 2, y, zz, f, h - 2 * f, .024, col_mat, L=L, bev=.004)
        box(x + w / 2 - f / 2, y, zz, f, h - 2 * f, .024, col_mat, L=L, bev=.004)
        box(x, y, z + face * .004, w - 2 * f, h - 2 * f, .008, col_mat, L=L, bev=0)
        if knob:
            sph(x, y, zz + face * .025, .018, handle, L=L)
        else:
            box(x + w * .32, y, zz + face * .025, .02, min(.16, h * .4), .02, handle, bev=.006, L=L)


def build(lt='d', seed=7):
    rng = random.Random(seed)
    kit.reset()
    kit.MOOD[0] = 'dia'
    kit.layer('A')
    wall = plaster('parede_coz', (.97, .9, .76))
    trim = solid('moldura', (.97, .95, .9), .38, var=.02)
    teal = solid('armario_teal', (.12, .42, .45), .42, coat=.15, var=.04)
    brass = metal('latao', (.85, .62, .3), .28)
    butcher = wood('bancada_madeira', (.8, .55, .3), (.55, .33, .16), rough=.35, coat=.4)
    ceil = plaster('teto', (.95, .93, .9), rough=.9)
    # ---------------------------------------------- arquitetura
    plane(0, 0, -1, 12, 18, checker_floor('piso_xadrez', (.92, .88, .8), (.55, .25, .18), (.5, .45, .4), size=.4), name='piso')['catcher'] = 1
    kit.wall_openings(-3.6, -5.6, 5.6, 0, 3.3, .3, wall, holes=[(1.1, 1.95, 1.4, 1.0)], name='parede_fundo')
    kit.wall_openings(-5.6, -3.6, 7.4, 0, 3.3, .3, wall, axis='x')
    kit.wall_openings(5.6, -3.6, 7.4, 0, 3.3, .3, wall, holes=[(.4, 1.1, 1.0, 2.2)], axis='x')
    box(0, 1.65, 7.5, 11.5, 3.3, .3, wall, bev=0)
    box(0, 3.2, 1.9, 11.5, .2, 11.4, ceil, bev=0, name='teto')
    box(0, .07, -3.42, 11, .14, .04, trim)
    box(0, 3.06, -3.41, 11, .1, .1, trim, bev=.02)
    # azulejos (metro branco-menta) atras da bancada
    tile = kit.tiles('azulejo_metro', (.82, .93, .9), (.62, .66, .64), size=.075, rough=.12, plane='XZ', offset=.5, w=.15)
    box(-.6, 1.45, -3.442, 5.3, .98, .01, tile, bev=0, name='azulejos')
    # ---------------------------------------------- bancada do fundo (x -3.2..2.0) + gabinetes shaker
    box(-.6, .47, -3.15, 5.2, .82, .6, teal, bev=.004, name='gabinete')
    box(-.6, .04, -2.87, 5.2, .08, .04, solid('rodape_escuro', (.08, .2, .22), .5))
    n = 8
    for i in range(n):
        x = -3.2 + (i + .5) * 5.2 / n
        if abs(x - 1.1) < .4:  # pia: portas duplas sem gaveta
            shaker(x, .45, -2.85, 5.2 / n - .02, .7, teal, brass)
            continue
        shaker(x, .37, -2.85, 5.2 / n - .02, .52, teal, brass)
        shaker(x, .76, -2.85, 5.2 / n - .02, .16, teal, brass)
    box(-.6, .9, -3.13, 5.32, .045, .68, butcher, bev=.006, name='bancada')
    # armarios altos (esquerda) com portas shaker
    box(-1.4, 2.3, -3.3, 3.4, .7, .34, teal, bev=.004)
    for i in range(4):
        shaker(-3.1 + (i + .5) * .85, 2.3, -3.13, .83, .68, teal, brass, knob=True)
    # prateleiras abertas na parede da direita (pratos, potes, planta)
    shelf = butcher
    for y in (1.45, 1.9):
        box(2.65, y, -3.3, .95, .035, .25, shelf, bev=.004)
        for dx in (-.4, .4):
            box(2.65 + dx, y - .06, -3.4, .03, .1, .06, brass)
    plate = solid('prato', (.96, .95, .92), .2, coat=.5)
    for k in range(5):
        cyl(2.35 + k * .05, 1.57, -3.32, .1, .1, .015, plate, rx=PI / 2 - .25, seg=32)
    jars = palette('potes', [(.95, .8, .4), (.85, .45, .3), (.55, .7, .4), (.95, .92, .85)], .3)
    for k in range(3):
        lathe([(.05, 0), (.055, .14), (.045, .16)], 2.55 + k * .13, 1.92, -3.3, jars)
        cyl(2.55 + k * .13, 2.09, -3.3, .047, .047, .02, butcher, seg=16)
    kit.pot_plant(2.88, -3.3, .32, solid('vaso_branco', (.95, .94, .9), .35), kit.leaf('hera', (.2, .52, .28)), rng, y=1.47, kind='bush')
    # trilho com panelas/utensilios pendurados
    cyl(-1.6, 1.78, -3.4, .008, .008, 1.4, brass, rz=PI / 2)
    for k, (dx, kind) in enumerate(((-.5, 'esp'), (-.25, 'con'), (0, 'esp'), (.3, 'pan'))):
        x = -1.6 + dx
        cyl(x, 1.74, -3.39, .003, .003, .08, brass)
        if kind == 'pan':
            cyl(x, 1.52, -3.36, .14, .14, .02, metal('cobre', (.85, .45, .3), .3), rx=PI / 2, seg=32)
            box(x, 1.71, -3.38, .025, .18, .012, metal('cobre', (.85, .45, .3), .3))
        else:
            box(x, 1.6, -3.39, .03, .22, .01, wood('cabo', (.6, .4, .22), (.4, .25, .12)))
            sph(x, 1.47, -3.385, .04 if kind == 'con' else .03, metal('aco', (.8, .8, .82), .25), sz=.3)
    # ---------------------------------------------- objetos na bancada
    # cafeteira
    box(-.8, 1.1, -3.25, .26, .34, .26, solid('cafeteira', (.12, .12, .14), .35, coat=.4), bev=.03)
    lathe([(.0, 0), (.08, 0), (.085, .12), (.06, .15)], -.8, .93, -3.12, solid('jarra', (.4, .25, .15), .1, spec=.9))
    # torradeira vermelha
    box(-1.35, 1.02, -3.25, .3, .2, .18, solid('torradeira', (.85, .18, .15), .25, coat=.6), bev=.05, seg=3)
    # chaleira
    lathe([(.0, 0), (.1, 0), (.12, .08), (.09, .17), (.03, .2)], -2.1, .925, -3.2, solid('chaleira', (.95, .92, .85), .2, coat=.6))
    # potes
    for x, c in ((-2.9, (.95, .75, .2)), (-2.7, (.4, .75, .4)), (-2.5, (.9, .4, .2))):
        lathe([(.06, 0), (.065, .18), (.05, .2)], x, .925, -3.3, solid(f'pote{x}', c, .3, coat=.3))
        cyl(x, 1.135, -3.3, .052, .052, .025, butcher, seg=16)
    # tabua de cortar encostada + fruteira
    box(-1.9, 1.12, -3.38, .32, .42, .025, butcher, bev=.02, rx=-.2)
    lathe([(.0, 0), (.13, 0), (.16, .07)], .2, .925, -3.15, solid('fruteira', (.3, .55, .55), .3, coat=.4))
    for k in range(4):
        sph(.15 + (k % 2) * .09, .99 + (k // 2) * .05, -3.15 + (k % 2) * .03, .045, solid(f'fruta{k}', [(.95, .7, .15), (.85, .2, .15), (.6, .8, .2), (.95, .5, .1)][k], .35))
    # pia sob a janela (cuba + torneira)
    box(1.1, .9, -3.13, .62, .045, .44, metal('inox', (.85, .86, .88), .22), bev=.006)
    box(1.1, .82, -3.13, .52, .14, .36, metal('inox_dentro', (.6, .62, .65), .3), bev=.02)
    tf = metal('cromo', (.85, .85, .88), .12)
    cyl(1.1, 1.0, -3.36, .018, .022, .16, tf)
    smooth_tube([kit.V(1.1, 1.07, -3.36), kit.V(1.1, 1.17, -3.33), kit.V(1.1, 1.15, -3.22)], .013, tf)
    # ---------------------------------------------- janela (direita) + cortininha + vasinhos no peitoril
    kit.window(1.1, 1.95, -3.6, 1.4, 1.0, trim, sill=trim, mullions=0, depth=.3, panes=2)
    curt = fabric('cortina_coz', (.98, .82, .3), sheen=.4)
    kit.curtain(.3, 1.9, 2.55, 2.2, -3.32, curt, folds=10, amp=.025, rod=brass)
    for i, x in enumerate((.6, 1.55)):
        kit.pot_plant(x, -3.32, .4, solid(f'vasinho_c{i}', [(.9, .45, .3), (.35, .55, .75)][i], .4), kit.leaf('erva', (.3, .6, .3)), rng, y=1.48, kind='bush')
    # ---------------------------------------------- geladeira retro (esquerda)
    fr = solid('geladeira', (.62, .85, .8), .25, coat=.6, var=.02)
    box(-3.9, 1.05, -3.1, .9, 2.1, .75, fr, bev=.06, seg=4, name='geladeira')
    box(-3.9, 1.38, -2.72, .86, .015, .02, solid('fresta', (.3, .3, .3), .5))
    for y, hh in ((1.62, .4), (.95, .5)):
        box(-3.53, y, -2.69, .04, hh, .05, metal('cromo', (.85, .85, .88), .12), bev=.015)
    mags = palette('imas', [(.95, .4, .3), (.3, .6, .95), (.95, .8, .2), (.5, .85, .5)], .4)
    for (x, y) in ((-4.1, 1.6), (-3.8, 1.3), (-4.15, 1.1), (-3.95, .8)):
        box(x, y, -2.71, .12, .12, .012, mags, bev=.01)
    box(-3.95, 1.7, -2.715, .2, .26, .004, poster('desenho', (.98, .98, .95), (.95, .6, .2), (.3, .5, .9), kind=1, vax=2), rz=.06)
    # ---------------------------------------------- relogio, quadro, calendario
    cyl(2.65, 2.5, -3.42, .2, .2, .04, solid('relogio_aro', (.85, .3, .25), .3), rx=PI / 2, seg=40)
    cyl(2.65, 2.5, -3.4, .18, .18, .01, solid('relogio_face', (.98, .97, .94), .5), rx=PI / 2, seg=40)
    box(2.65, 2.55, -3.39, .012, .11, .004, solid('ponteiro', (.1, .1, .1), .4), rz=-.4)
    box(2.69, 2.5, -3.388, .1, .012, .004, solid('ponteiro', (.1, .1, .1), .4))
    box(3.9, 1.8, -3.43, .64, .84, .03, wood('nogueira', (.52, .32, .18), (.3, .17, .09)), bev=.006)
    panel(3.9, 1.8, -3.412, .56, .76, poster('arte_coz', (.98, .65, .45), (.98, .9, .55), (.35, .25, .2), kind=0, vax=1))
    kit.pot_plant(4.4, -3.15, 1.0, solid('vaso_terracota', (.78, .42, .26), .7), kit.leaf('costela', (.16, .45, .24)), rng, kind='mon')
    # cadeiras amarelas (A) da mesinha do cafe
    ch = solid('cadeira_am', (.95, .72, .15), .35, coat=.4)
    for (x, z, ry) in ((2.0, -1.35, PI), (3.2, -.7, -PI / 2)):
        c, s = math.cos(ry), math.sin(ry)
        box(x, .46, z, .44, .045, .44, ch, bev=.015, ry=ry)
        bx, bz = x + s * .2, z + c * .2
        box(bx, .8, bz, .42, .32, .035, ch, bev=.015, ry=ry)
        for a in (-1, 1):
            for b in (-1, 1):
                box(x + a * .18, .23, z + b * .18, .03, .46, .03, ch)
    # luminarias pendentes
    for (x, z) in ((-1.2, -.9), (2.0, -.8)):
        cyl(x, 2.88, z, .006, .006, .45, metal('ferro', (.1, .1, .11), .35))
        sh = lathe([(.2, 0), (.18, .03), (.06, .18), (.035, .2)], x, 2.45, z, solid('pendente_coz', (.95, .45, .2), .35, coat=.3), cap_bot=False, cap_top=True)
        sh.modifiers.new('sol', 'SOLIDIFY').thickness = .008
    # ---------------------------------------------- ilha (camada B) com cooktop
    kit.layer('B')
    box(-1.2, .45, -.9, 2.2, .82, .8, teal, bev=.004, name='ilha')
    for i in range(4):
        x = -2.3 + (i + .5) * 2.2 / 4
        shaker(x, .43, -.49, 2.2 / 4 - .02, .66, teal, brass)
    box(-1.2, .04, -.49, 2.2, .08, .02, solid('rodape_escuro', (.08, .2, .22), .5))
    box(-1.2, .9, -.9, 2.32, .05, .9, butcher, bev=.006, name='tampo_ilha')
    box(-1.55, .93, -.95, .7, .012, .5, solid('cooktop', (.03, .03, .04), .08, spec=.9, var=0), bev=.004)
    for (x, z) in ((-1.72, -1.07), (-1.38, -1.07), (-1.72, -.83), (-1.38, -.83)):
        cyl(x, .937, z, .075, .075, .002, solid('boca_fogao', (.25, .25, .28), .3), seg=32, caps=True)
    # tabua com legumes e um pote de utensilios
    box(-.6, .935, -.95, .4, .025, .26, butcher, bev=.008)
    for k, c in enumerate(((.95, .45, .1), (.3, .7, .25), (.85, .15, .15))):
        sph(-.72 + k * .1, .97, -.95, .04, solid(f'legume{k}', c, .4), sx=1.4 if k == 0 else 1)
    cyl(-2.05, 1.0, -.95, .06, .06, .16, solid('pote_utensilios', (.95, .93, .88), .3, coat=.3), seg=20)
    for k in range(3):
        box(-2.05 + (k - 1) * .02, 1.15, -.95, .015, .2, .01, wood('cabo', (.6, .4, .22), (.4, .25, .12)), rz=(k - 1) * .2)
    kit.pot_plant(-.4, -.7, .45, solid('vasinho_ilha', (.95, .94, .9), .35), kit.leaf('erva', (.3, .6, .3)), rng, y=.925, kind='bush')
    # mesinha redonda do cafe (camada B) com notebook, caneca e pratinho
    cyl(2.0, .74, -.7, .62, .62, .04, butcher, seg=64, bev=.01)
    cyl(2.0, .38, -.7, .05, .05, .7, metal('ferro', (.1, .1, .11), .35))
    cyl(2.0, .02, -.7, .3, .32, .04, metal('ferro', (.1, .1, .11), .35))
    alu = metal('aluminio', (.78, .79, .82), .32)
    box(2.0, .77, -.8, .36, .018, .25, alu, bev=.004)
    box(2.0, .9, -.66, .36, .25, .012, alu, bev=.004, rx=.3)
    lathe([(.042, 0), (.045, .1)], 2.35, .76, -.45, solid('caneca_az', (.4, .75, .95), .3, coat=.4), cap_top=False)
    cyl(1.65, .765, -.45, .1, .1, .01, plate, seg=32)
    box(1.65, .785, -.45, .09, .02, .08, solid('torrada', (.85, .6, .3), .7, bump=.5), bev=.01)
    kit.layer('A')
    # ---------------------------------------------- exterior (terreo: jardim) e luzes da manha
    exterior.bairro(lt, rng, y0=0, zmin=-9, side=1.1)
    kit.area_light((1.1, 1.95, -3.9), (1.1, 1.95, 0), 1.4, 1.0, energy=0, portal=True, name='portal')
    ts = (.5, .5, -.7)
    exterior.sky_for('d', ts)
    kit.sun(ts, (1, .88, .7), 9.0, angle=.8)
    kit.area_light((-3.0, 3.0, 5.5), (0, .8, -2.5), 4, 2.5, col=(.86, .9, 1), energy=200, name='preenchimento')
    kit.area_light((1.1, 1.95, -2.9), (.3, .8, 0), 1.3, 1.0, col=(.7, .8, 1), energy=90, name='ceu_janela')
    kit.RAYS.append(([(.4, 1.45, -3.45), (1.8, 1.45, -3.45), (1.8, 2.45, -3.45), (.4, 2.45, -3.45)], ts, .7, (1, .9, .72)))
