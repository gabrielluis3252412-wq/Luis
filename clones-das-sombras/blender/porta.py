# PORTA DO QUARTO (dia 10). Parede azul do quarto com a porta no centro; fechada (luz do corredor vazando por
# baixo) ou aberta (corredor quente iluminando o chao). Caixas que o clone organiza, estante, planta, cabideiro.
import math, random
import kit
from kit import box, cyl, sph, lathe, plane, panel, tube, smooth_tube, solid, wood, plaster, fabric, metal, emissive, palette, poster

PI = math.pi


def build(open_=0, seed=11):
    rng = random.Random(seed)
    kit.reset()
    kit.MOOD[0] = 'dia'
    kit.layer('A')
    wall = plaster('parede_quarto', (.3, .5, .7), bump=.05)
    trim = solid('moldura', (.97, .95, .9), .38, var=.02)
    floor = wood('assoalho_q', (.74, .5, .3), (.5, .3, .16), rough=.38, planks=(1.1, .13), coat=.2)
    white = solid('laca_branca', (.93, .92, .89), .35, coat=.2)
    oak = wood('carvalho', (.78, .56, .34), (.52, .33, .18), rough=.42)
    plane(0, 0, -1, 12, 14, floor, name='piso')['catcher'] = 1
    kit.wall_openings(-3.6, -5.6, 5.6, 0, 3.3, .2, wall, holes=[(0, 1.06, 1.0, 2.12)], name='parede_fundo')
    kit.wall_openings(-5.6, -3.6, 5.0, 0, 3.3, .3, wall, holes=[(-1.2, 1.6, 1.6, 1.4)], axis='x')
    kit.wall_openings(5.6, -3.6, 5.0, 0, 3.3, .3, wall, axis='x')
    box(0, 1.65, 5.1, 11.5, 3.3, .3, wall, bev=0)
    box(0, 3.2, .7, 11.5, .2, 8.8, plaster('teto', (.95, .93, .9), rough=.9), bev=0)
    box(0, .07, -3.48, 11, .14, .04, trim)
    box(0, 3.06, -3.47, 11, .1, .1, trim, bev=.02)
    # batente e guarnicao da porta
    for dx in (-.56, .56):
        box(dx, 1.1, -3.46, .1, 2.2, .06, trim, bev=.008)
    box(0, 2.18, -3.46, 1.22, .1, .06, trim, bev=.008)
    for dx in (-.53, .53):
        box(dx, 1.06, -3.6, .06, 2.12, .2, trim)
    box(0, 2.15, -3.6, 1.06, .06, .2, trim)
    door = solid('porta', (.95, .94, .9), .35, coat=.25)
    knob = metal('macaneta', (.85, .65, .3), .25)

    def door_leaf(cx, cz, ry):
        c, s = math.cos(ry), math.sin(ry)
        box(cx, 1.07, cz, .98, 2.08, .045, door, bev=.006, ry=ry)
        for (u, y, h) in ((-.22, 1.55, .78), (.22, 1.55, .78), (-.22, .6, .88), (.22, .6, .88)):
            box(cx + u * c, y, cz - u * s + .026 * c, .34, h, .012, door, bev=.01, ry=ry)
        u = .38
        sph(cx + u * c, 1.0, cz - u * s + .06 * c, .035, knob)
        cyl(cx + u * c, 1.0, cz - u * s + .035 * c, .025, .025, .05, knob, rx=PI / 2, ry=ry)

    if open_:
        # porta aberta para dentro (dobradica a esquerda), corredor quente atras
        door_leaf(-.49 + .02, -3.5 + .49, -PI / 2 + .25)
    else:
        door_leaf(0, -3.55, 0)
    # corredor atras da porta
    hall = plaster('corredor', (.95, .82, .62))
    box(0, 1.65, -6.2, 4, 3.3, .2, hall, bev=0)
    box(-1.5, 1.65, -4.9, .2, 3.3, 2.6, hall, bev=0)
    box(1.5, 1.65, -4.9, .2, 3.3, 2.6, hall, bev=0)
    box(0, 2.6, -4.9, 3, .1, 2.6, hall, bev=0)
    plane(0, .001, -4.9, 3, 2.6, floor)
    box(-.6, 1.6, -6.08, .5, .4, .03, oak, bev=.006)
    panel(-.6, 1.6, -6.062, .42, .32, poster('arte_corr', (.95, .6, .35), (.98, .9, .6), (.3, .2, .2), kind=0, vax=1))
    kit.point_light((0, 2.3, -4.9), (1, .72, .42), 420 if open_ else 140, radius=.15, name='luz_corredor')
    sph(0, 2.52, -4.9, .08, emissive('lamp_bulb', (1, .78, .5), 30))
    # ---------------------------------------------- estante (esquerda), planta, poster, prateleira, cabideiro
    bookm = palette('livros', [(.75, .18, .2), (.18, .36, .7), (.92, .7, .2), (.2, .55, .38), (.55, .28, .6), (.92, .88, .78), (.15, .2, .3), (.88, .45, .25)], rough=.6, band=(.78, .84))
    ex, ew, eh = -2.2, 1.2, 1.9
    box(ex, eh / 2, -3.44, ew, eh, .02, oak, bev=0)
    for dx in (-ew / 2, ew / 2):
        box(ex + dx, eh / 2, -3.3, .04, eh, .32, white, bev=.005)
    ys = [.05 + i * (eh - .1) / 4 for i in range(5)]
    for y in ys:
        box(ex, y, -3.3, ew, .035, .32, white, bev=.004)
    for i, y in enumerate(ys[:-1]):
        if i == 1:
            for k in range(3):
                box(ex - .3 + k * .3, y + .12, -3.28, .22, .2, .26, palette('caixas_org', [(.95, .55, .35), (.35, .6, .8), (.95, .85, .4)], .6), bev=.01)
            continue
        kit.books_row(ex - ew / 2 + .04, ex + ew / 2 - .05, y + .018, -3.29, .24, (eh - .1) / 4 - .1, bookm, rng)
    kit.pot_plant(ex + .3, -3.28, .4, solid('vaso_branco', (.95, .94, .9), .35), kit.leaf('hera', (.2, .52, .28)), rng, y=eh + .02, kind='bush')
    kit.pot_plant(1.6, -3.1, .9, solid('vaso_terracota', (.78, .42, .26), .7), kit.leaf('palmeira', (.25, .55, .28)), rng, kind='tall')
    tape = solid('fita', (.95, .92, .8), .6)
    box(2.6, 2.0, -3.49, .6, .85, .006, poster('poster0', (.98, .55, .15), (.95, .25, .2), (1, 1, 1), kind=0, vax=2))
    for dx in (-1, 1):
        box(2.6 + dx * .27, 2.4, -3.485, .09, .03, .003, tape, rz=dx * .5)
    box(1.6, 1.25, -3.43, .5, .04, .25, oak, bev=.005)
    for k in range(3):
        box(1.45 + k * .07, 1.33, -3.43, .05, .12 + .02 * k, .15, bookm, bev=.003)
    sph(1.75, 1.32, -3.43, .05, solid('bolinha', (.95, .3, .3), .3))
    # cabideiro de parede com mochila e casaco (direita da porta)
    box(.95, 1.75, -3.47, .5, .06, .03, oak, bev=.006)
    for k in range(3):
        cyl(.8 + k * .15, 1.73, -3.43, .012, .012, .07, knob, rx=PI / 2 - .4)
    box(.82, 1.38, -3.38, .3, .42, .16, fabric('mochila', (.85, .3, .25), sheen=.3), bev=.06, seg=3, sub=1)
    box(1.1, 1.3, -3.42, .32, .65, .08, fabric('casaco', (.2, .3, .45), sheen=.3), bev=.04, sub=1, rz=.04)
    # interruptor
    box(-.85, 1.15, -3.49, .08, .12, .01, white, bev=.004)
    # tapete
    import sala
    plane(0, .008, -1.6, 2.6, 1.8, sala.rug_mat('tapete_q', (.2, .4, .7), (.92, .88, .78), (.12, .25, .5)), name='tapete')['catcher'] = 1
    # caixas de papelao (o clone esta organizando)
    card = solid('papelao', (.78, .58, .34), .85, var=.08, bump=.3, bscale=30)
    tapec = solid('fita_marrom', (.6, .42, .22), .5)
    for (x, y, z, w, h, d, ry) in ((1.55, .18, -2.0, .5, .36, .4, 0), (1.6, .5, -2.05, .42, .28, .34, .2), (-1.3, .12, -1.6, .6, .24, .45, -.1)):
        box(x, y, z, w, h, d, card, bev=.008, ry=ry)
        box(x, y + h / 2 + .001, z, w * .2, .004, d, tapec, ry=ry)
    # luz: janela lateral (fora de quadro) com sol entrando + preenchimento
    import exterior
    ts = (-.8, .45, .25)
    exterior.sky_for('d', ts)
    kit.sun(ts, (1, .88, .7), 7.5, angle=.8)
    kit.area_light((-5.4, 1.6, -1.2), (0, .8, -1.2), 1.6, 1.4, col=(.7, .8, 1), energy=110, name='ceu_janela')
    kit.area_light((2.5, 3.0, 4.0), (0, .8, -2.5), 4, 2.5, col=(.86, .9, 1), energy=150, name='preenchimento')
    if open_:
        kit.area_light((0, 1.2, -3.9), (0, .3, -1.0), .9, 1.9, col=(1, .7, .4), energy=260, name='porta_aberta')
    else:
        box(0, .012, -3.5, .96, .006, .03, emissive('fresta_luz', (1, .8, .5), 6), bev=0)
