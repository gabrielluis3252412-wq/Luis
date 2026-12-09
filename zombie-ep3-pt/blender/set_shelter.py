# EPISODIO 3, O ABRIGO: rua lateral a noite (rua ao longo de X em y=0, predio do abrigo no lado norte com a frente em y=8 e a
# porta de aco em x=0) e o terreo do predio por dentro (sala x -5.5..5.5, y -4..4: colchoes, velas, lampiao na mesa central,
# janelas tapadas com tabuas, prateleiras de mantimentos; a porta da rua fica na parede da frente em x=-3.5).
# Variantes: 'ext' (rua) e 'int' (dentro).
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
from ep2lib import *
from furn import *
from set_city import building
import blib

def planks(cx, y, cz, w, h, axis='y', seed=0):
    """tabuas pregadas tapando uma janela (frente em y, normal -Y)"""
    pm = mat('plank', (.33, .24, .15), .8, kind='wood', var=.35, scale=1.5)
    blib.R.seed(seed)
    for k in range(4):
        z = cz - h / 2 + h * (k + .5) / 4
        box((cx + R.uniform(-.05, .05), y - .05 - k * .012, z), (w + .3, .035, .17), pm, .005, (0, R.uniform(-.12, .12), 0), 'plank')

def ext():
    reset(); into('set'); blib.R.seed(301); MM = M()
    box((0, 0, -.06), (400, 400, .1), MM['concd'], 0, name='ground')
    road(0, 0, 160, 9)
    # predio do abrigo: 3 andares, terreo sem loja; porta de aco com visor; janelas do terreo tapadas
    building(0, 14, 14, 12, 3, 0, style=5, store=False, broken=.15, lit=0)
    door = mat('sdoorm', (.24, .26, .27), .45, metal=.6, var=.25, scale=3, bump=.35)
    box((0, 7.97, 1.12), (1.1, .1, 2.24), door, .01, name='shdoor')
    box((0, 7.9, 1.62), (.32, .04, .1), emat('slot', (1, .62, .3), 2.2), 0, name='slot')      # visor: luz de vela por dentro
    for sx in (-.62, .62): box((sx, 7.93, 1.17), (.12, .14, 2.4), MM['trimd'], .01)
    box((0, 7.93, 2.4), (1.36, .14, .12), MM['trimd'], .01)
    box((0, 7.5, .08), (1.8, 1.0, .16), MM['conc'], .02)
    for wx in (-3.8, 3.8, -6.0, 5.9):
        box((wx, 7.98, 1.7), (1.3, .06, 1.5), MM['black'], 0); planks(wx, 7.95, 1.7, 1.3, 1.5, seed=int(wx * 10) + 50)
    # janelas de cima tapadas com papelao; uma com a luz fraca de vela
    card = mat('cardb2', (.45, .36, .24), .9, var=.3, scale=5, bump=.2)
    for f, z in ((1, 5.2), (2, 8.4)):
        for k in range(5):
            wx = -7 + 14 / 5 * (k + .5)
            box((wx, 7.93, z), (1.0, .02, 1.5), emat('candle2', (1, .55, .25), 1.6) if (f, k) == (1, 3) else card, 0)
    graffiti('PESSOAS AQUI', (2.6, 7.915, 2.6), .38, (math.pi / 2, 0, 0), (.85, .85, .8))
    graffiti('X', (-2.0, 7.915, 2.5), .9, (math.pi / 2, 0, 0), (.85, .42, .08))
    # vizinhanca
    xs = -60
    while xs < 60:
        w = R.uniform(8, 12)
        if xs + w > -7.2 and xs < 7.2: xs = 7.3; continue
        building(xs + w / 2, 14, w, 12, R.randint(2, 4), 0, style=R.randint(0, 6), store=R.random() < .6, broken=.3, lit=0, fire_escape=R.random() < .3); xs += w + .1
    xs = -60
    while xs < 60:
        w = R.uniform(8, 12); building(xs + w / 2, -14, w, 12, R.randint(2, 4), math.pi, style=R.randint(0, 6), store=R.random() < .6, broken=.3, lit=0); xs += w + .1
    car((-9, 2.5), math.pi + .2, (.3, .32, .35), 'sedan', dmg=2)
    car((24, -3.0), .3, (.5, .45, .35), 'suv', dmg=1)
    car((26, 2.2), math.pi - .3, (.15, .2, .3), 'sedan', dmg=3)
    for x in (-20, 4, 22): streetlight((x, R.choice([-5.6, 5.6])), -math.pi / 2, on=False)
    for x in (-14, 8): trashcan((x, 6.2), fallen=x > 0)
    for x in range(-40, 40, 5): trashbag((x + R.uniform(-2, 2), R.choice([-6.5, 6.5]), 0), R.uniform(.25, .4))
    debris_field(0, 0, 90, 9, 260, kinds=('paper', 'paper', 'paperb', 'can', 'rock', 'plank', 'bottle'))
    debris_field(0, 6.4, 90, 2.5, 90, z=.16, kinds=('paper', 'rock', 'plank'))
    # luz: noite com lua; brilho do centro ao fundo (oeste); lampada de rua quebrada
    sky('night', .55, .5, stars=1.2)
    sun((math.radians(62), 0, math.radians(140)), .35, (.62, .72, 1.0), .02)
    area((0, -2, 20), (0, 0, 0), 90, (.45, .55, .95), 80, 40, 'moonfill')
    area((-70, 0, 12), (0, math.radians(-90), 0), 900, (1, .5, .25), 30, 30, 'citylight')
    point((0, 7.6, 1.65), 3, (1, .6, .3), .05, 'slotglow')
    blib.EXPO['v'] = float(os.environ.get('EXPS', -.35))
    cam('sh_wide', (-16, -3.0, 1.7), (2, 7.5, 2.6), 24)
    cam('sh_door', (3.0, 3.4, 1.55), (-.3, 8.0, 1.3), 28)
    cam('sh_walk', (16.5, -.6, 1.5), (-6, 5.2, 1.6), 26)

def int_():
    reset(); into('set'); blib.R.seed(307); MM = M()
    wall = mat('shwall', (.5, .46, .4), .85, var=.18, scale=2, bump=.12)
    floor = mat('shfloor', (.3, .27, .24), .6, kind='tile', var=.2, scale=1.4, bump=.06)
    Wl = room(11, 8, 3.0, wall, floor, open_sides=())
    # porta da rua (parede da frente, x=-3.5) e janelas tapadas com tabuas (frestas de luz azul)
    hole(Wl['front'], (-3.5, -4.06, 1.1), (1.1, .5, 2.2)); int_door(-3.5, -4.0, w=1.05, h=2.2, open_ang=0, col=mat('sdi', (.24, .26, .27), .45, metal=.6, var=.25, scale=3, bump=.35))
    for wx in (.6, 3.6):
        hole(Wl['front'], (wx, -4.06, 1.7), (1.3, .5, 1.5)); planks(wx, -3.9, 1.7, 1.3, 1.5, seed=int(wx * 10))
        area((wx, -5.2, 1.7), (math.radians(-90), 0, 0), 60, (.55, .65, 1.0), 1.3, 1.5, 'moonwin')
    # colchoes e cobertores (esquerda), velas em caixas
    blk = [(.25, .3, .45), (.45, .2, .18), (.3, .35, .25), (.5, .45, .35)]
    for k, (x, y) in enumerate([(-4.4, -1.2), (-4.4, 1.0), (-2.4, 2.9), (-.2, 3.0)]):
        rot = 0 if k < 2 else math.pi / 2
        box((x, y, .1), (1.9, .9, .2) if rot == 0 else (.9, 1.9, .2), mat('matt', (.75, .73, .66), .9, var=.2, scale=4, bump=.2), .05)
        o = box((x + .2, y, .24), (1.3, .95, .08) if rot == 0 else (.95, 1.3, .08), mat('blk%d' % k, blk[k], .95, var=.3, scale=8, bump=.4), .04); displace(o, .04, 2.)
        box((x - .75, y, .27), (.35, .6, .14) if rot == 0 else (.6, .35, .14), mat('pillow', (.8, .8, .78), .9, var=.1, bump=.1), .06)
    cm = mat('candlew', (.92, .9, .82), .6, var=.05, bump=0, sub=.3)
    for (x, y, z) in [(-5.1, .0, .42), (-1.3, 3.6, .55), (4.9, 3.5, .95), (1.9, -3.5, .5)]:
        box((x, y, z / 2), (.45, .45, z), mat('crate', (.45, .34, .22), .8, kind='wood', var=.3, scale=2), .01)
        for dx in (0, .1): cyl((x + dx, y, z + .06), .025, .12, cm, 12); sph((x + dx, y, z + .14), .012, emat('flame', (1, .6, .25), 30), 1)
        point((x, y, z + .3), 9, (1, .58, .28), .05, 'candle')
    # mesa central com o lampiao (o mapa entra no 2D), cadeiras
    table(.5, .6, 1.8, 1.0, .76, 0, mat('tablew', (.35, .25, .17), .55, kind='wood', var=.3, scale=1))
    lantern(.95, .75, .78, on=True, w=60)
    for (x, y, r) in [(-.7, .6, math.pi / 2), (1.7, .5, -math.pi / 2), (.4, -.3, 0), (.6, 1.6, math.pi)]: chair(x, y, r)
    # prateleiras de mantimentos (fundo), agua, latas, radio
    shm = mat('shelf', (.45, .45, .47), .5, metal=.5, var=.15, bump=.05)
    for x in (2.4, 4.2):
        for z in (.3, .9, 1.5, 2.1): box((x, 3.7, z), (1.6, .5, .04), shm, 0)
        for dx in (-.78, .78): box((x + dx, 3.7, 1.1), (.04, .5, 2.2), shm, 0)
        for z in (.34, .94, 1.54):
            for k in range(6):
                if R.random() < .7: cyl((x - .65 + k * .26, 3.65, z + .1), .07, .2, mat('can%d' % (k % 3), [(.7, .2, .1), (.2, .3, .6), (.8, .7, .2)][k % 3], .4, metal=.6, var=.1, bump=0), 12)
    for k in range(9): cyl((-4.9 + (k % 3) * .2, -3.5 + (k // 3) * .2, .17), .08, .34, glass('bottle', (.6, .75, .85), rough=.05), 12)
    backpack((3.1, -2.9), 2.0, (.25, .3, .2), True, False)
    # papeis na parede (desaparecidos), mapa da cidade pregado, cortina no fundo
    pm = mat('note', (.85, .83, .76), .85, var=.1, bump=0)
    for k in range(14): box((R.uniform(-2.0, 1.0), 3.94, R.uniform(1.2, 2.2)), (.21, .01, .28), pm, 0, (0, R.uniform(-.2, .2), 0))
    box((-1.5, -3.94, 1.6), (.9, .01, .65), mat('wmap', (.78, .74, .62), .8, var=.15, bump=0), 0)
    box((5.45, 1.2, 1.1), (.04, 1.4, 2.2), mat('curtsh', (.35, .2, .15), .95, var=.3, scale=10, bump=.3), 0)
    for k in range(30): plane((R.uniform(-5, 5), R.uniform(-3.6, 3.5), .012), R.uniform(.15, .3), R.uniform(.2, .3), pm, (0, 0, R.uniform(0, 6)))
    # luz: lampiao e velas (quentes), frestas de lua (frias), preenchimento suave
    area((0, 0, 2.9), (0, 0, 0), 30, (.6, .65, .85), 9, 6, 'fill')
    sky('night', .2, .5)
    blib.EXPO['v'] = float(os.environ.get('EXPI', 1.0))
    cam('si_door', (-3.2, -3.1, 1.65), (1.6, 3.0, 1.15), 22)
    cam('si_table', (3.7, -2.7, 1.55), (.2, 1.0, 1.0), 30)
    cam('si_two', (-1.9, -2.6, 1.5), (2.4, 1.8, 1.3), 30)
    cam('si_wide', (4.9, 3.3, 2.2), (-2.4, -2.2, .9), 20)

SETS = {'ext': ext, 'int': int_}
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    pv = 'pv' in a; names = [x for x in a if x in SETS] or list(SETS); only = [x for x in a if x != 'pv' and x not in SETS] or None
    for nm in names:
        blib.CAMS.clear(); blib.MATS.clear(); blib.LEAFSRC.clear(); blib.__dict__.pop('_M', None)
        SETS[nm]()
        if pv: render_all(only, samples=12, scale=25)
        else: render_all(only, samples=32)
