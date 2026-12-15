# INTERIORES: casa do Arthur (sala, corredor, quarto), casa do Ethan (quarto, banheiro, entrada, cozinha)
# e casa da mae (sala, quarto das criancas, cozinha com vista para a cidade).
# Convencao: chao z=0, sala centrada na origem, parede do fundo em +Y, camera dentro da sala.
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
from furn import *
import blib

def outside(kind='dusk', y0=6, smoke=False):
    """o que se ve pelas janelas: gramado, casas vizinhas, arvores, ceu"""
    box((0, y0 + 30, -.05), (200, 60, .1), M()['grass'], 0, name='og')
    for k in range(-3, 4):
        house(k * 14 + 3, y0 + 22, 0 if k % 2 else 0, style=k % 7, floors=1 + (k % 2), porch=False, garage=False)
    for k in range(5): tree((k * 7 - 14 + R.uniform(-1, 1), y0 + 8 + R.uniform(0, 4)), 7, 2.6, autumn=.5)
    box((0, y0 + 14, .02), (200, 7, .04), M()['asph'], 0, name='oroad')
    if smoke:
        cyl((40, y0 + 260, 70), 16, 160, volmat('smokeO', 1.4, (.1, .09, .08), .4, {'scale': (1, 1, .25), 'ns': 3, 'lo': .4, 'hi': .8}, emit=((1, .35, .08), 8)), 32, r2=46)

def light_dusk(win_pos, win_rot, strength=1.):
    sky('dusk', .9 * strength, .8, elev=3)
    sun((math.radians(82), 0, math.radians(-150)), 2.2 * strength, (1, .52, .25), .04)
    area(win_pos, win_rot, 60 * strength, (1, .7, .5), 1.6, 1.4, 'winfill')

def light_night():
    sky('night', .5, .5, stars=1.5)
    sun((math.radians(50), 0, math.radians(160)), .35, (.45, .55, 1), .02)

# =============================================================== ARTHUR: SALA
def arthur_living(broken=False):
    reset(); into('set'); blib.R.seed(21)
    wall = mat('arwall', (.55, .45, .35), .85, kind='stripes', var=.08, scale=1, col2=(.5, .41, .32))
    floor = mat('arfloor', (.36, .2, .1), .45, kind='wood', var=.3, scale=1)
    W = room(7, 6, 2.7, wall, floor, open_sides=())
    hole(W['back'], (-1.0, 3.06, 1.45), (1.6, .5, 1.4)); int_window(-1.0, 3.0, 1.45, 1.6, 1.4, broken=broken, curtains=(.42, .12, .1))
    hole(W['right'], (3.56, .8, 1.06), (.5, .96, 2.12)); int_door(3.47, .8, axis='x', knob=False, col=mat('fdoor', (.32, .14, .08), .45, kind='wood', var=.2, scale=1))
    hole(W['left'], (-3.56, 1.8, 1.06), (.5, .96, 2.12)); int_door(-3.47, 1.8, axis='x', knob=True)
    box((-5, 1.8, 1.3), (2.6, 3, 2.6), M()['black'], 0, name='hallblack')
    sofa(1.4, 2.35, 0, (.32, .36, .28)); armchair(-2.3, .1, -math.pi / 2, (.42, .22, .14))
    table(.3, .7, 1.2, .65, .45); lantern(.15, .7, .45, on=True, w=22)
    box((.55, .7, .47), (.25, .18, .03), mat('mag', (.7, .2, .15), .5, var=.4, scale=10, bump=0), .005, (0, 0, .3))
    cyl((.6, .55, .5), .04, .1, mat('mug', (.85, .85, .8), .3, var=.05, bump=0), 16)
    table(-2.4, 2.45, .5, .5, .7)                                   # mesinha onde fica o vaso (vaso e 2D)
    bookshelf(-3.25, -1.2, math.pi / 2 * -1 + math.pi, 1.4, 2.0)
    lamp(2.9, 2.55, on=False); lamp(-2.8, -.6 + 1.2, on=False)
    rug(.3, .6, 3.2, 2.4, (.45, .16, .12))
    tv(3.42, -1.2, 1.25, 'x', 1.1); box((3.25, -1.2, .3), (.4, 1.4, .6), M()['wooddark'], .01)
    for x, z in ((1.0, 1.7), (1.9, 1.75), (2.6, 1.6)): frame_pic(x, 2.98, z, .45, .55)
    frame_pic(-2.4, 2.98, 1.85, .4, .5); clock_wall(.1, 2.97, 2.1)
    ceiling_lamp(0, .5, 2.7)
    if broken:  # cacos de vidro no chao
        g = glass('wglass', (.85, .9, .92), rough=.02)
        for k in range(40):
            poly([(0, 0, 0), (R.uniform(.02, .08), R.uniform(-.03, .03), 0), (R.uniform(0, .05), R.uniform(.02, .07), 0)], [(0, 1, 2)], g, 'gs', (-1.0 + R.uniform(-1.2, 1.2), 2.9 - R.uniform(0, 1.8), .005), (0, 0, R.uniform(0, 6)))
        box((-1.6, 2.6, .05), (.4, .3, .08), mat('curtd', (.42, .12, .1), .9), .02, (0, 0, .5))
    outside('dusk', 3.2)
    light_dusk((-1.0, 3.6, 1.5), (math.radians(-90), 0, 0), 1.2)
    area((0, 0, 2.6), (0, 0, 0), 15, (.6, .7, 1.0), 4, 4, 'ambfill'); blib.EXPO['v'] = 0.8
    sfx = 'b' if broken else ''
    cam('arl_wide' + sfx, (-3.1, -2.75, 1.75), (1.8, 1.9, 1.0), 18)
    cam('arl_win' + sfx, (-.6, -.6, 1.5), (-1.0, 3, 1.35), 26)
    cam('arl_low' + sfx, (.6, -.6, .35), (-1.0, 3, 1.7), 17)
    if not broken:
        cam('arl_door', (1.0, .25, 1.45), (3.5, .85, 1.05), 32)
        cam('arl_two', (0, -2.75, 1.45), (.3, 1.6, 1.15), 24)
        cam('arl_cuA', (-.5, -.9, 1.5), (1.1, 1.5, 1.35), 40, dof=2.85, fstop=2.0)
        cam('arl_cuE', (1.4, 2.4, 1.5), (-.8, .2, 1.3), 38, dof=3.0, fstop=2.0)
    else:
        cam('arl_hdoor', (.6, .2, 1.5), (-3.5, 1.8, 1.15), 24)

# =============================================================== ARTHUR: CORREDOR + QUARTO
def arthur_hall():
    reset(); into('set'); blib.R.seed(22)
    wall = mat('hwall', (.5, .47, .4), .85, var=.08, scale=3, bump=.05)
    floor = mat('arfloor', (.36, .2, .1), .45, kind='wood', var=.3, scale=1)
    W = room(7, 2.4, 2.6, wall, floor, open_sides=())
    hole(W['back'], (-2.0, 1.26, 1.06), (.96, .5, 2.12)); int_door(-2.0, 1.17, open_ang=1.3)
    box((-2.0, 2.8, 1.2), (2, 2.5, 2.4), M()['black'], 0, name='roomblack')
    hole(W['right'], (3.56, 0, 1.06), (.5, .96, 2.12)); int_door(3.47, 0, axis='x', open_ang=-1.2)
    box((4.6, 0, 1.2), (1.5, 3, 2.4), M()['black'], 0, name='lr')
    point((4.3, 0, 1.4), 25, (1, .62, .32), .1, 'lrlight')
    for x in (-.6, 1.4): frame_pic(x, 1.18, 1.6, .5, .4)
    rug(0, 0, 5, 1.0, (.3, .18, .3))
    table(1.2, .95, .8, .35, .8); lantern(1.4, .95, .8, on=True, w=12)
    debris_field(.3, .2, 2, 1, 6, kinds=('paper',))
    sky('dusk', .3, .5)
    area((0, 0, 2.5), (0, 0, 0), 12, (.6, .7, 1.0), 6, 2, 'amb'); blib.EXPO['v'] = 0.9
    cam('arh_wide', (3.0, -.9, 1.55), (-2.6, .7, 1.0), 20)
    cam('arh_cu', (.9, -.85, .9), (-.6, .8, .6), 30, dof=2.2, fstop=2.2)
    cam('arh_end', (-3.0, -.3, 1.55), (3.5, .1, 1.1), 22)

def arthur_bed():
    reset(); into('set'); blib.R.seed(23)
    wall = mat('abwall', (.38, .45, .5), .85, var=.08, scale=3, bump=.05)
    floor = mat('arfloor', (.36, .2, .1), .45, kind='wood', var=.3, scale=1)
    W = room(4.6, 4.2, 2.6, wall, floor, open_sides=())
    hole(W['back'], (1.1, 2.16, 1.5), (1.3, .5, 1.3)); int_window(1.1, 2.1, 1.5, 1.3, 1.3, curtains=(.2, .25, .35))
    bed(-.9, 1.0, 0, sheet=(.8, .78, .72), blanket=(.3, .2, .15), messy=False); nightstand(.35, 1.75)
    dresser(1.6, -1.2, -math.pi / 2); frame_pic(-.9, 2.08, 1.65, .7, .5)
    # armario aberto com equipamento
    box((-2.05, -1.0, 1.0), (.5, 1.4, 2.0), M()['wooddark'], .01)
    box((-1.8, -1.0, 1.0), (.04, 1.3, 1.9), M()['black'], 0)
    rug(-.6, -.3, 2, 1.4, (.2, .3, .35))
    outside('dusk', 2.4)
    light_dusk((1.1, 2.8, 1.5), (math.radians(-90), 0, 0), .9)
    area((0, 0, 2.5), (0, 0, 0), 10, (.6, .7, 1.0), 4, 4, 'amb'); blib.EXPO['v'] = 0.9; lantern(.35, 1.75, .6, on=True, w=10)
    cam('arb_wide', (1.6, -1.8, 1.6), (-.9, 1.0, .6), 22)

# =============================================================== ETHAN: QUARTO
def ethan_bed():
    reset(); into('set'); blib.R.seed(31)
    wall = mat('ebwall', (.32, .4, .45), .85, var=.08, scale=3, bump=.05)
    floor = mat('ebfloor', (.42, .26, .14), .45, kind='wood', var=.3, scale=1)
    W = room(5, 4.6, 2.6, wall, floor, open_sides=())
    hole(W['right'], (2.56, .4, 1.45), (.5, 1.4, 1.4)); int_window(2.5, .4, 1.45, 1.4, 1.4, axis='x', blinds=True)
    bed(-.6, 1.15, 0, blanket=(.15, .22, .38)); nightstand(.6, 2.0); nightstand(-1.8, 2.0)
    lamp(-1.8, 2.0, .6, on=False, h=.5)
    dresser(-1.9, -1.4, math.pi / 2)
    for x, c in ((-.6, (.2, .3, .5)), (.4, (.6, .3, .2))): frame_pic(x, 2.28, 1.75, .5, .7, col=c)
    for k in range(4):  # roupas no chao
        box((R.uniform(-1, 1.5), R.uniform(-1.6, -.2), .03), (R.uniform(.3, .6), R.uniform(.25, .4), .04), mat('cloth%d' % (k % 3), [(.15, .25, .5), (.1, .1, .12), (.6, .55, .45)][k % 3], .95, var=.3, scale=20, bump=.3), .02, (0, 0, R.uniform(0, 3)))
    rug(-.3, -.4, 2.2, 1.5, (.3, .3, .32))
    outside('dusk', 3)
    sky('dusk', .9, .8, elev=3)
    sun((math.radians(80), 0, math.radians(100)), 3.2, (1, .5, .22), .03)
    area((3.4, .4, 1.5), (0, math.radians(-90), 0), 50, (1, .7, .45), 1.4, 1.4)
    area((0, 0, 2.5), (0, 0, 0), 8, (.6, .7, 1.0), 4, 4, 'amb'); blib.EXPO['v'] = 0.9
    cam('etb_wide', (-2.1, -2.0, 1.65), (.7, 1.2, .8), 20)
    cam('etb_bed', (.2, -.6, 1.35), (-.6, 1.6, .65), 30, dof=2.3, fstop=2.4)
    cam('etb_win', (-1.5, -1.3, 1.55), (2.5, .5, 1.45), 26)

# =============================================================== ETHAN: BANHEIRO
def ethan_bath():
    reset(); into('set'); blib.R.seed(32)
    tile = mat('btile', (.82, .84, .84), .25, kind='tile', var=.08, scale=1.4, bump=.15)
    floor = mat('bfloor', (.3, .32, .33), .3, kind='tile', var=.1, scale=.9, bump=.15)
    W = room(3.2, 2.8, 2.5, tile, floor, open_sides=())
    shower(.9, .8, 1.2, 1.1); toilet(-.3, 1.15); bsink(-1.2, 1.15)
    towel(1.58, -.4, 1.3, (.85, .45, .35), 'x'); box((1.58, -.4, 1.62), (.04, .6, .03), M()['chrome'], .01)
    hole(W['left'], (-1.66, -.3, 1.8), (.5, .6, .5)); int_window(-1.6, -.3, 1.8, .6, .5, axis='x')
    point((0, 0, 2.3), 0, (1, 1, 1))
    sky('dusk', .6, .8)
    area((-2.0, -.3, 1.8), (0, math.radians(90), 0), 20, (1, .7, .5), .6, .5)
    area((0, 0, 2.4), (0, 0, 0), 14, (.7, .78, 1.0), 2.5, 2.5, 'amb'); blib.EXPO['v'] = 0.9
    fogbox((0, 0, 1.25), (3.2, 2.8, 2.5), .05, (.95, .95, .95), .2, 'steam')
    cam('etw', (-1.2, -1.2, 1.6), (.7, .8, 1.2), 22)

# =============================================================== ETHAN: ENTRADA
def ethan_entry(openf=False):
    reset(); into('set'); blib.R.seed(33)
    wall = mat('ewall', (.6, .55, .48), .85, var=.08, scale=3, bump=.05)
    floor = mat('ebfloor', (.42, .26, .14), .45, kind='wood', var=.3, scale=1)
    W = room(4.5, 4, 2.6, wall, floor, open_sides=())
    hole(W['back'], (0, 2.06, 1.06), (1.0, .5, 2.12)); int_door(0, 1.97, open_ang=1.25 if openf else 0, col=mat('fdoorE', (.12, .2, .3), .45, var=.1, bump=.05))
    switch(.85, 1.98, 1.25)
    table(-1.5, 1.7, .9, .35, .85); lamp(-1.7, 1.7, .85, on=False, h=.5)
    cyl((1.6, 1.6, .9), .02, 1.8, M()['wooddark'], 8)
    for k in range(3): box((1.6 + R.uniform(-.1, .1), 1.6, 1.4 - k * .1), (.35, .2, .6), mat('coat%d' % k, [(.3, .2, .1), (.1, .15, .3), (.4, .1, .1)][k], .95, var=.2, scale=20, bump=.3), .04)
    frame_pic(-1.5, 1.98, 1.6, .6, .45); rug(0, .2, 1.4, 2.6, (.4, .2, .15))
    # escada para o andar de cima
    for k in range(10): box((-1.9, -1.6 + k * .26, .1 + k * .2), (.9, .28, .2), M()['wood'], .01)
    outside('dusk', 2.2)
    sky('dusk', .9, .8, elev=3); sun((math.radians(80), 0, math.radians(180)), 2.0, (1, .5, .25), .04)
    area((0, 2.6, 1.1), (math.radians(-90), 0, 0), 15 if not openf else 40, (1, .7, .5), 1, 2)
    area((0, 0, 2.5), (0, 0, 0), 8, (.6, .7, 1.0), 3, 3, 'amb'); blib.EXPO['v'] = 0.9
    cam('ete_open' if openf else 'ete', (.4, -1.85, 1.55), (0, 2, 1.15), 22)

# =============================================================== ETHAN: COZINHA
def ethan_kitchen(open_=False):
    reset(); into('set'); blib.R.seed(34)
    wall = mat('kwall', (.75, .72, .62), .8, var=.06, scale=3, bump=.05)
    floor = mat('kfloor', (.55, .52, .48), .35, kind='tile', var=.12, scale=.7, bump=.15)
    W = room(5, 4.4, 2.6, wall, floor, open_sides=())
    hole(W['back'], (-.8, 2.26, 1.55), (1.3, .5, 1.0)); int_window(-.8, 2.2, 1.55, 1.3, 1.0)
    counter(-.8, 1.9, 3.0, 0, sink=True, upper=False); counter(-2.2, 0, 2.4, math.pi / 2 * 0 + math.pi / 2, stove=True)
    for k in range(3): box((-.8 + (k - 1) * .8 + .4, 2.05, 2.1), (.6, .3, .6), mat('cab%.2f' % .85, (.85, .83, .78), .55), .01)
    fridge(1.75, 1.85, 0, open_)
    table(.5, -.2, 1.3, .85, .76); [chair(.5 + dx, -.2 + dy, r) for dx, dy, r in ((-.4, -.6, math.pi), (.4, -.6, math.pi), (-.4, .6, 0))]
    chair(1.3, -.4, 2.0, fallen=False)
    for k in range(3): cyl((-1.5 + k * .3, 1.95, .98), .04, .14, mat('jar%d' % k, [(.8, .3, .2), (.9, .8, .4), (.3, .5, .3)][k], .4), 12)
    box((.4, -.2, .8), (.35, .25, .06), mat('bag', (.7, .6, .45), .9, var=.2, bump=.2), .02, (0, 0, .4))
    clock_wall(.9, 2.17, 2.0)
    outside('dusk', 2.6)
    sky('dusk', .9, .8, elev=3); sun((math.radians(82), 0, math.radians(200)), 2.0, (1, .5, .25), .04)
    area((-.8, 2.9, 1.55), (math.radians(-90), 0, 0), 30, (1, .68, .45), 1.3, 1)
    area((0, 0, 2.5), (0, 0, 0), 10, (.6, .7, 1.0), 4, 4, 'amb'); blib.EXPO['v'] = 0.9
    sfx = 'o' if open_ else ''
    cam('etk_wide' + sfx, (-1.9, -2.0, 1.65), (1.2, 1.6, .95), 20)
    cam('etk_fridge' + sfx, (.3, -.2, 1.45), (1.75, 2.0, 1.05), 28)

# =============================================================== MAE: SALA COM A PORTA ABERTA
def mom_living():
    reset(); into('set'); blib.R.seed(41)
    wall = mat('mwall', (.62, .55, .5), .85, kind='stripes', var=.06, scale=1, col2=(.56, .5, .45))
    floor = mat('mfloor', (.4, .24, .14), .45, kind='wood', var=.3, scale=1)
    W = room(6.5, 5.5, 2.7, wall, floor, open_sides=())
    hole(W['back'], (-.6, 2.81, 1.06), (1.0, .5, 2.12)); int_door(-.6, 2.72, open_ang=1.35, col=mat('fdoorM', (.45, .12, .1), .45, var=.1, bump=.05))
    hole(W['back'], (1.7, 2.81, 1.5), (1.4, .5, 1.3)); int_window(1.7, 2.75, 1.5, 1.4, 1.3, curtains=(.7, .65, .5))
    hole(W['left'], (-3.31, .5, 1.06), (.5, .96, 2.12)); box((-4.0, .5, 1.2), (1.2, 2, 2.4), M()['black'], 0, name='dk')
    sofa(1.4, 1.6, math.pi * 0, (.55, .45, .35)); armchair(-2.2, -1.0, -math.pi / 2 + .4, (.35, .25, .4))
    chair(-1.2, .8, 0, fallen=True); table(.2, .2, 1.1, .6, .45)
    bookshelf(3.05, -1, math.pi / 2, 1.4, 2.0)
    for k in range(6): box((R.uniform(-2, 2), R.uniform(-1.8, 1.8), .02), (.25, .32, .005), mat('paper2', (.8, .78, .72), .8), 0, (0, 0, R.uniform(0, 3)))
    backpack((.8, -1.2), .6, (.5, .2, .3)); box((-2.6, 1.9, .25), (.6, .25, .5), mat('suitc', (.15, .12, .1), .5), .03, (0, 0, .2))
    frame_pic(1.0, 2.73, 2.0, .5, .4); frame_pic(2.4, 2.73, 2.05, .4, .5); rug(0, 0, 3, 2.2, (.25, .3, .4))
    lamp(2.7, 2.3, on=False)
    outside('night', 3.0)
    light_night()
    area((-.6, 3.6, 1.2), (math.radians(-90), 0, 0), 25, (.5, .6, 1), 1, 2.1)
    area((1.7, 3.6, 1.5), (math.radians(-90), 0, 0), 20, (.5, .6, 1), 1.4, 1.3)
    area((0, 0, 2.6), (0, 0, 0), 10, (.5, .6, 1.0), 4, 4, 'amb'); blib.EXPO['v'] = 0.9
    cam('mml_wide', (-2.9, -2.5, 1.7), (1.0, 2.0, 1.0), 18)
    cam('mml_door', (.6, -1.0, 1.45), (-.6, 2.8, 1.15), 26)

def mom_kid():
    reset(); into('set'); blib.R.seed(42)
    wall = mat('kidwall', (.75, .6, .68), .85, var=.06, scale=3, bump=.05)
    floor = mat('mfloor', (.4, .24, .14), .45, kind='wood', var=.3, scale=1)
    W = room(4.4, 4, 2.6, wall, floor, open_sides=())
    hole(W['back'], (.9, 2.06, 1.5), (1.1, .5, 1.1)); int_window(.9, 2.0, 1.5, 1.1, 1.1, curtains=(.9, .6, .7))
    bed(-1.2, .9, 0, blanket=(.85, .45, .6), kid=True); bed(1.5, -.4, math.pi / 2, blanket=(.3, .5, .85), kid=True, messy=True)
    toys(.0, -.5, 10); dresser(-1.6, -1.5, math.pi / 2, 1.0)
    for x, c in ((-.6, (.9, .7, .2)), (-1.6, (.3, .6, .9))): frame_pic(x, 1.98, 1.8, .4, .5, col=c)
    outside('night', 2.4)
    light_night(); area((.9, 2.8, 1.5), (math.radians(-90), 0, 0), 20, (.5, .6, 1), 1.1, 1.1)
    area((0, 0, 2.5), (0, 0, 0), 8, (.5, .6, 1.0), 3, 3, 'amb'); blib.EXPO['v'] = 0.9
    cam('mmk', (-1.6, -1.8, 1.55), (.6, 1.2, .7), 20)

def mom_kitchen():
    reset(); into('set'); blib.R.seed(43)
    wall = mat('mkwall', (.7, .68, .58), .8, var=.06, scale=3, bump=.05)
    floor = mat('kfloor', (.55, .52, .48), .35, kind='tile', var=.12, scale=.7, bump=.15)
    W = room(5, 4.4, 2.6, wall, floor, open_sides=())
    hole(W['back'], (-.3, 2.26, 1.5), (1.6, .5, 1.3)); int_window(-.3, 2.2, 1.5, 1.6, 1.3, curtains=(.8, .75, .6))
    counter(2.0, .6, 2.6, -math.pi / 2, upper=True, sink=True); fridge(2.0, -1.5, -math.pi / 2)
    table(-.4, .1, 1.3, .85, .76); chair(-.8, -.5, math.pi); chair(0, -.5, math.pi); chair(-1.3, .5, -math.pi / 2, fallen=True)
    cyl((-.1, .3, .84), .05, .14, mat('mug2', (.8, .3, .2), .3), 16)
    clock_wall(1.0, 2.17, 2.0)
    # cidade com a coluna de fumaca vista pela janela
    box((0, 60, -.05), (300, 120, .1), mat('dg', (.04, .05, .04), .9), 0)
    for k in range(-3, 4): house(k * 14 + 2, 14, 0, style=k % 7, floors=1, porch=False, garage=False)
    for k in range(4): tree((k * 7 - 10, 8 + R.uniform(0, 3)), 7, 2.6)
    for k in range(60):
        x = -160 + k * 5.5 + R.uniform(-2, 2); h = R.uniform(15, 70) * (1.6 if abs(x - 10) < 40 else 1)
        bx = box((x, 260 + R.uniform(0, 40), h / 2), (R.uniform(4, 9), 8, h), mat('tower', (.06, .065, .08), .6, var=.1, bump=0), 0)
    cyl((10, 300, 90), 18, 200, volmat('smokeK', 1.4, (.1, .09, .08), .4, {'scale': (1, 1, .22), 'ns': 3, 'lo': .4, 'hi': .8}, emit=((1, .35, .08), 10)), 32, r2=60)
    point((10, 290, 6), 200000, (1, .4, .1), 8, 'fire')
    light_night(); area((-.3, 2.9, 1.5), (math.radians(-90), 0, 0), 15, (.5, .6, 1), 1.6, 1.3)
    area((0, 0, 2.5), (0, 0, 0), 10, (.5, .6, 1.0), 4, 4, 'amb'); blib.EXPO['v'] = 0.9
    cam('mmc_wide', (1.4, -2.0, 1.65), (-1.0, 1.4, .9), 20)
    cam('mmc_table', (-.3, -1.3, 1.6), (-.4, .4, .75), 30, dof=1.8, fstop=2.4)
    cam('mmc_win', (.3, -1.0, 1.45), (-.3, 3, 1.75), 24)
    cam('mmc_view', (-.3, 2.6, 1.6), (12, 300, 40), 32)

SETS = {'arl': lambda: arthur_living(False), 'arlb': lambda: arthur_living(True), 'arh': arthur_hall, 'arb': arthur_bed,
        'etb': ethan_bed, 'etw': ethan_bath, 'ete': lambda: ethan_entry(False), 'eteo': lambda: ethan_entry(True),
        'etk': lambda: ethan_kitchen(False), 'etko': lambda: ethan_kitchen(True), 'mml': mom_living, 'mmk': mom_kid, 'mmc': mom_kitchen}

if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    pv = 'pv' in a; names = [x for x in a if x != 'pv'] or list(SETS)
    for nm in names:
        blib.CAMS.clear(); blib.MATS.clear(); blib.LEAFSRC.clear(); blib.__dict__.pop('_M', None)
        SETS[nm]()
        if pv: render_all(None, samples=12, scale=25)
        else: render_all(None, samples=40)
