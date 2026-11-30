# QUARTO DO PROTAGONISTA (andar de cima). Mesma planta do sets.js: janela a esquerda no fundo, estante alta,
# comoda baixa, escrivaninha de frente para a camera (camada B) com cadeira atras, cama a direita, guarda-roupa,
# tapete. Luzes: d (manha) e n (noite: luminaria da mesa, abajur, varal de luzes e luar azul).
import math, random
import kit, exterior
from kit import box, cyl, sph, lathe, plane, panel, tube, smooth_tube, solid, wood, plaster, fabric, metal, emissive, palette, poster

PI = math.pi


def build(lt='d', seed=5):
    rng = random.Random(seed)
    night = lt == 'n'
    kit.reset()
    kit.MOOD[0] = 'noite' if night else 'dia'
    kit.layer('A')
    wall = plaster('parede_quarto', (.3, .5, .7), bump=.05)
    wall2 = plaster('parede_quarto2', (.42, .62, .8), bump=.05)
    trim = solid('moldura', (.97, .95, .9), .38, var=.02)
    floor = wood('assoalho_q', (.74, .5, .3), (.5, .3, .16), rough=.38, planks=(1.1, .13), coat=.2)
    ceil = plaster('teto', (.95, .93, .9), rough=.9)
    oak = wood('carvalho', (.78, .56, .34), (.52, .33, .18), rough=.42)
    white = solid('laca_branca', (.93, .92, .89), .35, coat=.2)
    # ---------------------------------------------- arquitetura
    plane(0, 0, -1, 12, 16, floor, name='piso')['catcher'] = 1
    kit.wall_openings(-3.6, -5.6, 5.6, 0, 3.3, .3, wall, holes=[(-2.9, 1.85, 1.5, 1.4)], name='parede_fundo')
    kit.wall_openings(-5.6, -3.6, 6.4, 0, 3.3, .3, wall2, axis='x', name='parede_esq')
    kit.wall_openings(5.6, -3.6, 6.4, 0, 3.3, .3, wall2, axis='x', name='parede_dir')
    box(0, 1.65, 6.5, 11.5, 3.3, .3, wall2, bev=0)
    box(0, 3.2, 1.4, 11.5, .2, 10.2, ceil, bev=0, name='teto')
    box(0, .07, -3.42, 11, .14, .04, trim, bev=.006, name='rodape')
    box(0, 3.06, -3.41, 11, .1, .1, trim, bev=.02, name='sanca')
    for x in (-5.42, 5.42):
        box(x, .07, -.2, .04, .14, 6.5, trim)
        box(x, 3.06, -.2, .1, .1, 6.5, trim)
    # janela + cortinas laranja + varao
    kit.window(-2.9, 1.85, -3.6, 1.5, 1.4, trim, sill=white, mullions=1, depth=.32, panes=2)
    curt = fabric('cortina_q', (.92, .4, .16), sheen=.5)
    kit.curtain(-4.0, -3.55, 2.8, .12, -3.3, curt, folds=4, amp=.04, rod=metal('varao', (.15, .13, .12), .35))
    kit.curtain(-2.25, -1.8, 2.8, .12, -3.3, curt, folds=4, amp=.04)
    # luminaria de teto (plafon)
    cyl(0, 3.07, -1.3, .26, .3, .06, white)
    cyl(0, 3.02, -1.3, .24, .24, .02, emissive('plafon', (1, .95, .85), .0 if not night else 0, base=(.97, .96, .93)))
    # ---------------------------------------------- estante alta (esquerda)
    bookm = palette('livros', [(.75, .18, .2), (.18, .36, .7), (.92, .7, .2), (.2, .55, .38), (.55, .28, .6), (.92, .88, .78), (.15, .2, .3), (.88, .45, .25)], rough=.6, band=(.78, .84))
    ex, ew, eh, ed = -4.75, 1.35, 2.3, .34
    box(ex, eh / 2, -3.44, ew, eh, .02, oak, bev=0)
    for dx in (-ew / 2, ew / 2):
        box(ex + dx, eh / 2, -3.27, .04, eh, ed, white, bev=.005)
    ys = [.05 + i * (eh - .1) / 5 for i in range(6)]
    for y in ys:
        box(ex, y, -3.27, ew, .035, ed, white, bev=.004)
    for i, y in enumerate(ys[:-1]):
        if i == 2:
            sph(ex - .35, y + .14, -3.25, .12, solid('globo', (.25, .5, .75), .35, var=.15))
            kit.pot_plant(ex + .3, -3.25, .45, solid('vaso_branco', (.95, .94, .9), .35), kit.leaf('hera', (.2, .52, .28)), rng, y=y + .02, kind='bush')
            continue
        kit.books_row(ex - ew / 2 + .04, ex + ew / 2 - .05, y + .018, -3.26, .24, (eh - .1) / 5 - .1, bookm, rng)
    # ---------------------------------------------- comoda baixa (centro-esquerda) com objetos
    cx = -.6
    box(cx, .5, -3.25, 1.15, 1.0, .42, white, bev=.012, name='comoda')
    for r in range(3):
        box(cx, .2 + r * .3, -3.03, 1.07, .26, .02, solid('gaveta', (.36, .6, .72), .45), bev=.006)
        box(cx, .2 + r * .3, -3.01, .22, .025, .02, metal('puxador', (.8, .65, .35), .3), bev=.004)
    kit.pot_plant(cx - .35, -3.25, .55, solid('vaso_terracota', (.78, .42, .26), .7), kit.leaf('costela', (.16, .45, .24)), rng, y=1.0, kind='mon')
    # abajur da comoda
    lathe([(.07, 0), (.08, .03), (.05, .2), (.03, .24)], cx + .38, 1.0, -3.28, solid('ceramica_am', (.95, .75, .25), .25, coat=.5))
    kit.lamp_shade(cx + .38, 1.24, -3.28, .13, .09, .16, fabric('cupula', (.98, .9, .75), sheen=.2))
    # caixinha de som e porta-retrato
    box(cx + .05, 1.08, -3.3, .16, .16, .12, solid('caixa_som', (.15, .15, .18), .5), bev=.02)
    box(cx - .02, 1.1, -3.1, .14, .18, .02, oak, bev=.005, rx=-.15)
    box(cx - .02, 1.1, -3.088, .1, .13, .005, poster('foto', (.55, .75, .95), (.98, .85, .5), (.3, .3, .35), kind=1, vax=2), rx=-.15)
    # ---------------------------------------------- parede do fundo: posteres, quadro, relogio
    tape = solid('fita', (.95, .92, .8), .6)
    for (x, y, w, h, bg, sh, ac, k) in ((.9, 2.1, .75, 1.0, (.98, .55, .15), (.95, .25, .2), (1, 1, 1), 0), (1.85, 2.2, .6, .8, (.15, .2, .45), (.4, .85, 1), (1, 1, 1), 2)):
        box(x, y, -3.442, w, h, .006, poster(f'poster{k}', bg, sh, ac, kind=k, vax=2))
        for dx, dy in ((-1, 1), (1, 1)):
            box(x + dx * (w / 2 - .03), y + dy * (h / 2 - .03), -3.437, .09, .03, .003, tape, rz=dx * .5)
    box(-1.5, 2.3, -3.43, .52, .42, .03, oak, bev=.006)
    panel(-1.5, 2.3, -3.412, .44, .34, poster('arte_q', (.4, .7, .5), (.98, .9, .6), (.2, .3, .25), kind=1, vax=1))
    # relogio de parede
    cyl(-.6, 2.6, -3.42, .2, .2, .04, solid('relogio_aro', (.15, .15, .18), .3), rx=PI / 2, seg=40)
    cyl(-.6, 2.6, -3.4, .18, .18, .01, solid('relogio_face', (.98, .97, .94), .5), rx=PI / 2, seg=40)
    box(-.6, 2.65, -3.39, .012, .11, .004, solid('ponteiro', (.1, .1, .1), .4), rz=.5)
    box(-.57, 2.6, -3.388, .1, .012, .004, solid('ponteiro', (.1, .1, .1), .4))
    # violao encostado na parede (lado livre)
    vio = wood('violao', (.85, .55, .25), (.6, .35, .15), rough=.3, coat=.6, axis='Y')
    sph(1.3, .38, -3.28, .2, vio, sx=1, sy=1.05, sz=.45, rx=-.12)
    sph(1.3, .66, -3.31, .15, vio, sx=1, sy=1.0, sz=.45, rx=-.12)
    cyl(1.3, .52, -3.24, .055, .055, .01, solid('boca', (.1, .07, .05), .6), rx=PI / 2 - .12)
    box(1.3, 1.08, -3.37, .055, .62, .03, wood('braco_vio', (.35, .2, .1), (.2, .1, .05), rough=.4), rx=-.12)
    box(1.3, 1.42, -3.42, .09, .16, .03, wood('braco_vio', (.35, .2, .1), (.2, .1, .05), rough=.4), rx=-.12)
    # ---------------------------------------------- cama (x 3.3, z -2.4)
    bx, bz = 3.3, -2.4
    box(bx, .2, bz, 1.62, .22, 2.3, oak, bev=.02, name='estrado')
    for dx in (-.74, .74):
        for dz in (-1.08, 1.08):
            box(bx + dx, .05, bz + dz, .08, .1, .08, oak)
    box(bx, .44, bz, 1.5, .26, 2.2, solid('colchao', (.96, .96, .97), .8), bev=.06, seg=3)
    box(bx, .67, -2.98, 1.42, .14, .95, fabric('lencol', (.97, .97, 1.0), sheen=.3), bev=.05, sub=1)
    duvet = fabric('edredom', (.95, .45, .2), sheen=.6)
    box(bx, .63, -1.95, 1.62, .16, 1.55, duvet, bev=.07, seg=3, sub=1, name='edredom')
    box(bx, .7, -2.62, 1.62, .1, .3, duvet, bev=.05, sub=1, rx=.1)
    for dx in (-.36, .36):
        box(bx + dx, .8, -3.2, .62, .17, .38, fabric('travesseiro', (.98, .98, 1.0), sheen=.3), bev=.08, seg=3, sub=2, rx=-.35)
    box(bx + .1, .85, -3.0, .4, .3, .12, fabric('almofada_q', (.3, .65, .8), sheen=.5), bev=.06, sub=2, rx=-.3, ry=.15)
    # cabeceira estofada
    box(bx, .95, -3.47, 1.75, 1.15, .1, fabric('cabeceira', (.22, .35, .55), sheen=.6), bev=.05, seg=3, name='cabeceira')
    # varal de luzes acima da cabeceira
    fio = solid('fio', (.08, .08, .08), .5)
    pts = []
    for i in range(41):
        s = i / 40
        x = 2.0 + 2.6 * s
        y = 2.25 - .28 * math.sin(math.pi * s) - .05 * math.sin(3 * math.pi * s) ** 2
        pts.append((x, y, -3.4))
    tube(pts, .004, fio)
    bulb = emissive('lampadinha', (1, .72, .38), 9 if night else 0, base=(1, .95, .85))
    for i in range(1, 40, 3):
        x, y, z = pts[i]
        sph(x, y - .03, z + .01, .022, bulb, seg=10)
    if night:
        for i in (6, 20, 34):
            x, y, z = pts[i]
            kit.point_light((x, y - .05, z + .05), (1, .7, .38), 6, radius=.05)
    # criado-mudo + abajur azul
    box(2.15, .28, -3.15, .5, .56, .45, white, bev=.012)
    box(2.15, .38, -2.92, .44, .2, .02, solid('gaveta', (.36, .6, .72), .45), bev=.006)
    lathe([(.08, 0), (.1, .04), (.07, .18), (.03, .22)], 2.15, .56, -3.2, solid('ceramica_az', (.25, .62, .72), .25, coat=.5))
    kit.lamp_shade(2.15, .78, -3.2, .15, .1, .17, fabric('cupula', (.98, .9, .75), sheen=.2))
    box(2.02, .6, -3.02, .12, .07, .06, solid('despertador', (.9, .3, .3), .4), bev=.02)
    lathe([(.03, 0), (.033, .1)], 2.3, .56, -3.0, solid('copo', (.85, .92, 1), .1, spec=.9), cap_top=False)
    # guarda-roupa (direita)
    box(4.95, 1.1, -.8, .6, 2.2, 1.6, white, bev=.015)
    box(4.64, 1.1, -.8, .02, 2.1, .015, solid('fresta', (.3, .3, .3), .5))
    for dz in (-.08, .08):
        box(4.63, 1.15, -.8 + dz, .02, .25, .025, metal('puxador', (.8, .65, .35), .3))
    # pufe / poltrona saco no canto da janela
    sph(-3.4, .28, -2.55, .42, fabric('pufe', (.95, .78, .25), sheen=.6), sx=1, sy=.68, sz=1, seg=28)
    kit.pot_plant(-2.2, -3.1, .75, solid('vaso_cesto', (.72, .58, .4), .8, bump=.6, bscale=60), kit.leaf('palmeira', (.25, .55, .28)), rng, kind='tall')
    # tapete
    plane(.6, .008, -1.2, 3.4, 2.4, rug_q(), name='tapete')['catcher'] = 1
    # cadeira de escritorio atras da escrivaninha (de frente para a camera)
    chx, chz = -1.9, -1.75
    seat = fabric('cadeira', (.82, .2, .2), sheen=.4)
    box(chx, .48, chz, .48, .09, .46, seat, bev=.03, seg=3)
    box(chx, .88, chz - .22, .46, .6, .08, seat, bev=.04, seg=3, rx=.1)
    cyl(chx, .3, chz, .028, .028, .34, metal('cromo', (.75, .75, .78), .2))
    for k in range(5):
        a = k * 2 * PI / 5
        box(chx + math.cos(a) * .16, .07, chz + math.sin(a) * .16, .3, .03, .04, solid('base_cadeira', (.12, .12, .14), .4), ry=-a)
        sph(chx + math.cos(a) * .3, .03, chz + math.sin(a) * .3, .03, solid('rodinha', (.08, .08, .09), .4))
    # ---------------------------------------------- escrivaninha (camada B): x -1.9, z -1.1, 1.6 de largura
    kit.layer('B')
    dx0, dz0, dw = -1.9, -1.1, 1.6
    top = wood('tampo_q', (.8, .58, .36), (.55, .36, .2), rough=.38, coat=.3)
    box(dx0, .74, dz0, dw, .05, .7, top, bev=.01, seg=3)
    for a in (-1, 1):
        for b in (-1, 1):
            box(dx0 + a * (dw / 2 - .05), .36, dz0 + b * .3, .05, .72, .05, white)
    box(dx0 + dw / 2 - .3, .57, dz0 + .02, .5, .28, .62, white, bev=.01)
    box(dx0 + dw / 2 - .3, .57, dz0 + .335, .46, .24, .02, solid('gaveta', (.36, .6, .72), .45), bev=.006)
    box(dx0 + dw / 2 - .3, .57, dz0 + .35, .14, .02, .02, metal('puxador', (.8, .65, .35), .3))
    alu = metal('aluminio', (.78, .79, .82), .32)
    box(-1.95, .775, -1.0, .36, .018, .25, alu, bev=.004)
    box(-1.95, .9, -.86, .36, .25, .012, alu, bev=.004, rx=.3)
    # monitor (de costas para a camera, inclinado)
    mon = solid('monitor', (.08, .08, .1), .4)
    box(-2.45, 1.08, -1.3, .62, .38, .04, mon, bev=.01, ry=PI - .64)
    cyl(-2.42, .85, -1.33, .025, .025, .18, mon)
    box(-2.42, .77, -1.33, .22, .012, .16, mon)
    # luminaria articulada
    lm = solid('luminaria', (.95, .78, .2), .3, coat=.4)
    cyl(-2.62, .775, -1.0, .07, .08, .025, lm)
    smooth_tube([kit.V(-2.62, .78, -1.0), kit.V(-2.66, 1.05, -1.06), kit.V(-2.5, 1.22, -1.08)], .012, lm)
    lh = lathe([(.03, 0), (.08, .12)], -2.45, 1.08, -1.08, lm, cap_bot=False, name='cabeca_lum')
    lh.rotation_euler = (math.radians(180 - 25), 0, 0)
    lh.modifiers.new('sol', 'SOLIDIFY').thickness = .006
    lh.visible_shadow = False
    bookm2 = bookm
    for k in range(3):
        box(-1.35, .785 + k * .034, -1.0, .24, .032, .18, bookm2, bev=.003, ry=.15 * k - .1)
    lathe([(.042, 0), (.045, .1)], -1.55, .765, -.92, solid('caneca_am', (.95, .85, .3), .3, coat=.4), cap_top=False)
    cyl(-1.18, .83, -1.25, .035, .035, .12, solid('porta_lapis', (.25, .25, .3), .4), seg=16)
    for k in range(3):
        cyl(-1.18 + (k - 1) * .012, .93, -1.25, .004, .004, .16, solid(f'lapis{k}', [(.95, .75, .2), (.2, .45, .9), (.9, .3, .3)][k], .5), rx=.12 * (k - 1), seg=6)
    notes = palette('postits', [(1, .9, .3), (1, .55, .7), (.55, .9, 1), (.6, 1, .6)], rough=.7)
    for k, (x, z) in enumerate(((-2.2, -.85), (-1.7, -.82))):
        box(x, .768, z, .08, .004, .08, notes, ry=.3 * k)
    # fones de ouvido sobre a mesa
    hp = solid('fone', (.95, .35, .5), .35, coat=.3)
    cyl(-2.25, .8, -.95, .05, .05, .04, hp, rx=PI / 2)
    cyl(-2.05, .8, -.95, .05, .05, .04, hp, rx=PI / 2)
    smooth_tube([kit.V(-2.25, .82, -.95), kit.V(-2.15, .88, -.95), kit.V(-2.05, .82, -.95)], .012, hp)
    kit.layer('A')
    # ---------------------------------------------- exterior (andar de cima: telhados e copas) e luzes
    exterior.bairro(lt, rng, y0=-3.4, zmin=-13, side=-2.9, low=True)
    kit.area_light((-2.9, 1.85, -3.9), (-2.9, 1.85, 0), 1.5, 1.4, energy=0, portal=True, name='portal')
    if not night:
        ts = (-.5, .55, -.67)
        exterior.sky_for('d', ts)
        kit.sun(ts, (1, .88, .7), 9.0, angle=.8)
        kit.area_light((3.5, 3.0, 5.0), (0, .8, -2.5), 4, 2.5, col=(.86, .9, 1), energy=170, name='preenchimento')
        kit.area_light((-2.9, 1.9, -2.9), (-2.0, .8, 0), 1.4, 1.3, col=(.7, .8, 1), energy=90, name='ceu_janela')
        kit.RAYS.append(([(-3.65, 1.15, -3.45), (-2.15, 1.15, -3.45), (-2.15, 2.55, -3.45), (-3.65, 2.55, -3.45)], ts, .75, (1, .9, .72)))
    else:
        ts = (-.45, .5, -.74)
        exterior.sky_for('n', ts)
        kit.sun(ts, (.5, .62, 1.0), .5, angle=.6)
        # lua no ceu
        sph(-9, 7, -38, 1.5, emissive('lua', (.9, .93, 1), 6))
        kit.area_light((3.5, 3.0, 5.0), (0, .8, -2.5), 4, 2.5, col=(.5, .58, 1.0), energy=6, name='preenchimento')
        kit.area_light((-2.9, 1.9, -2.9), (-2.0, .8, 0), 1.4, 1.3, col=(.45, .55, 1.0), energy=12, name='ceu_janela')
        # luminaria da mesa (spot quente) + lampada
        kit.spot_light((-2.45, 1.04, -1.07), (-1.9, .76, -1.0), (1, .72, .42), 70, angle=95, blend=.6, radius=.03, name='lum_mesa')
        sph(-2.45, 1.05, -1.07, .025, emissive('lamp_bulb', (1, .78, .5), 30), L='B')
        # abajures
        kit.point_light((2.15, .86, -3.2), (1, .7, .42), 22, radius=.05)
        kit.point_light((cx + .38, 1.32, -3.28), (1, .72, .45), 14, radius=.04)
        # brilho das telas (de costas para a camera) iluminando a cadeira e a parede
        kit.area_light((-1.95, .95, -1.05), (-1.95, .95, -3), .35, .22, col=(.55, .7, 1.0), energy=6, name='tela_notebook')
        kit.area_light((-2.45, 1.08, -1.35), (-2.0, 1.0, -3), .5, .3, col=(.55, .7, 1.0), energy=6, name='tela_monitor')
        kit.RAYS.append(([(-3.65, 1.15, -3.45), (-2.15, 1.15, -3.45), (-2.15, 2.55, -3.45), (-3.65, 2.55, -3.45)], ts, .3, (.6, .72, 1)))


def rug_q():
    import sala
    return sala.rug_mat('tapete_q', (.2, .4, .7), (.92, .88, .78), (.12, .25, .5))
