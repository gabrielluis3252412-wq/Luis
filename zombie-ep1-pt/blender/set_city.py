# CIDADE: rua urbana abandonada (hora azul), predio de apartamentos com mochilas na entrada,
# e o horizonte da cidade com a enorme coluna de fumaca (noite).
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
from furn import backpack
import blib

FAC = [(.42, .17, .11), (.5, .45, .4), (.33, .3, .3), (.55, .3, .2), (.6, .56, .48), (.28, .2, .18)]

def building(x, y, w, d, floors, rot=0, style=0, store=True, broken=.25, lit=.04, entrance=False, fire_escape=False):
    """predio urbano: fachada de tijolo/concreto, grade de janelas, loja no terreo, cornija"""
    MM = M(); c, s = math.cos(rot), math.sin(rot)
    def P(dx, dy, dz): return (x + dx * c - dy * s, y + dx * s + dy * c, dz)
    fh = 3.2; H = fh * floors + 1.0
    fc = FAC[style % len(FAC)]
    fm = mat('fac%d' % style, fc, .85, kind='brick' if style % 2 == 0 else None, var=.3, scale=1 if style % 2 == 0 else 3, bump=.3)
    box(P(0, 0, H / 2), (w, d, H), fm, .01, (0, 0, rot), 'bld')
    trimc = mat('btrim%d' % (style % 3), [(.55, .52, .48), (.3, .28, .27), (.65, .6, .5)][style % 3], .7, var=.2, bump=.1)
    box(P(0, -d / 2 - .15, H - .2), (w + .3, .4, .4), trimc, .02, (0, 0, rot), 'corn')
    box(P(0, 0, H + .4), (w, d, .8), fm, .01, (0, 0, rot), 'parapet')
    box(P(0, -d / 2 - .08, 4.0), (w, .2, .25), trimc, .02, (0, 0, rot), 'band')
    nw = max(2, int(w / 2.4))
    for f in range(1, floors):
        z = 1.0 + f * fh + 1.0
        for k in range(nw):
            wx = -w / 2 + w / nw * (k + .5)
            r = R.random()
            window(*P(wx, -d / 2 - .02, z)[:3], 1.1, 1.6, rot, m=trimc, lit=r < lit, broken=r > 1 - broken, depth=.12)
    if fire_escape:
        for f in range(1, floors):
            z = 1.0 + f * fh + .1
            box(P(w * .15, -d / 2 - .7, z), (3.2, 1.2, .05), MM['rust'], 0, (0, 0, rot))
            box(P(w * .15, -d / 2 - 1.3, z + .5), (3.2, .04, .04), MM['rust'], 0, (0, 0, rot))
            for k in range(6): cyl(P(w * .15 - 1.5 + k * .6, -d / 2 - 1.3, z + .25), .015, .5, MM['rust'], 6)
    if store:
        sm = mat('store%d' % style, [(.08, .2, .25), (.3, .08, .06), (.15, .15, .17), (.1, .25, .12)][style % 4], .5, var=.15, bump=.05)
        box(P(0, -d / 2 - .05, 3.3), (w - .6, .2, .8), sm, .02, (0, 0, rot), 'sign')
        for k in range(max(1, int(w / 5))):
            sx = -w / 2 + .5 + (w - 1) / max(1, int(w / 5)) * (k + .5)
            sw = (w - 1) / max(1, int(w / 5)) - .4
            if R.random() < .5:   # porta de aco fechada
                box(P(sx, -d / 2 - .04, 1.45), (sw, .06, 2.8), mat('shutter', (.45, .45, .47), .5, metal=.6, kind='siding', var=.2, scale=1, bump=.6), 0, (0, 0, rot), 'shut')
            else:                 # vitrine quebrada e escura
                box(P(sx, -d / 2 + .1, 1.45), (sw, .06, 2.8), MM['black'], 0, (0, 0, rot), 'vit')
                for e in range(6):
                    poly([(0, 0, 0), (R.uniform(.1, .4), 0, R.uniform(.2, .7)), (R.uniform(-.3, .1), 0, R.uniform(.1, .5))], [(0, 1, 2)], glass('gbr', (.7, .75, .8)), 'sh', P(sx + R.uniform(-sw / 2, sw / 2), -d / 2 - .02, R.choice([.1, 2.6])), (0, 0, rot))
            # toldo
            aw = box(P(sx, -d / 2 - .7, 3.0), (sw, 1.3, .06), mat('awn%d' % (k % 3), [(.45, .1, .08), (.1, .25, .15), (.15, .2, .4)][k % 3], .9, var=.3, scale=6, bump=.2), .01, (math.radians(-18), 0, rot) if abs(rot) < .1 else (math.radians(18), 0, rot), 'awn')
    if entrance:
        # entrada do predio: degraus, porta dupla aberta, saguao escuro, marquise
        box(P(0, -d / 2 + .2, 1.6), (2.6, .6, 3.2), MM['black'], 0, (0, 0, rot), 'lobby')
        box(P(0, -d / 2 - .1, 3.35), (3.4, .3, .3), trimc, .02, (0, 0, rot), 'lintel')
        for sx in (-1, 1): box(P(sx * 1.45, -d / 2 - .1, 1.6), (.3, .3, 3.2), trimc, .02, (0, 0, rot), 'jamb')
        box(P(0, -d / 2 - 1.2, 3.6), (4.2, 2.4, .2), trimc, .03, (0, 0, rot), 'canopy')
        for k in range(3): box(P(0, -d / 2 - .4 - k * .35, .3 - k * .1), (3.4, .35, .2 + 0 * k), MM['conc'], .01, (0, 0, rot), 'stp')
        g = glass('lobglass', (.6, .7, .7), rough=.1)
        box(P(-.62, -d / 2 - .05, 1.3), (1.15, .05, 2.5), g, .01, (0, 0, rot), 'dl')
        box(P(.9, -d / 2 - .6, 1.3), (.05, 1.1, 2.5), g, .01, (0, 0, rot + 0.0), 'dr')  # porta aberta
        box(P(0, -d / 2 - .1, 3.0), (2.0, .08, .3), mat('aptsign', (.08, .08, .1), .4), .01, (0, 0, rot))
        point(P(0, -d / 2 + 1.5, 2.4), 6, (.4, .9, .5), .2, 'exitglow')       # luz verde de saida la dentro

def city_street(variant='blue'):
    reset(); into('set'); blib.R.seed(51)
    MM = M()
    box((0, 0, -.06), (500, 500, .1), MM['concd'], 0, name='ground')
    road(0, 0, 220, 10)
    xs = -80; k = 0
    while xs < 110:   # lado norte
        w = R.uniform(9, 15); fl = R.randint(3, 6)
        building(xs + w / 2, 14 + R.uniform(0, 1), w, 12, fl, 0, style=k, fire_escape=k % 3 == 0); xs += w + R.uniform(0, .3); k += 1
    xs = -80
    while xs < 110:   # lado sul (predio de apartamentos em x=0)
        if -8 < xs + 7 < 8 and not getattr(city_street, 'apt', False):
            building(0, -14, 16, 12, 7, math.pi, style=1, store=False, entrance=True, fire_escape=True, broken=.3, lit=.06); city_street.apt = True; xs = 8.2; k += 1; continue
        w = R.uniform(9, 15); fl = R.randint(3, 5)
        if xs < 8 and xs + w > -8: w = max(4, -8.2 - xs)
        building(xs + w / 2, -14 - R.uniform(0, 1), w, 12, fl, math.pi, style=k + 2, fire_escape=k % 4 == 1); xs += w + R.uniform(0, .3); k += 1
    city_street.apt = False
    # carros abandonados, um onibus, carro queimado
    into('car')
    car((-1.6, -3.2), .12, (.55, .55, .58), 'suv', dmg=1)                         # Ethan se esconde atras deste
    into('set')
    car((9, -2.6), .35, (.1, .15, .25), 'sedan', open_door=True)
    car((-14, 1.5), math.pi + .6, (.5, .08, .06), 'sedan', dmg=2)
    car((22, 2.6), math.pi - .1, (.8, .78, .7), 'suv')
    car((-30, -2.5), 1.2, (.2, .2, .2), 'sedan', dmg=1)
    car((-45, 2.0), math.pi + .2, (.25, .3, .2), 'suv')
    car((35, -1.0), 2.3, (.6, .45, .1), 'sedan', dmg=2)
    bus = box((-58, 2.2, 1.7), (11, 2.6, 3.0), mat('bus', (.75, .55, .1), .4, var=.2, bump=.1), .15, (0, 0, -.1))
    burnt = mat('burnt', (.04, .035, .03), .9, var=.5, scale=6, bump=.6)
    car((50, 1.0), 2.8, (.05, .05, .05), 'sedan', dmg=3)
    for x, y in ((10, 5.4), (-6, -5.6), (25, -5.8), (-20, 5.6)): streetlight((x, y), math.pi / 2 if y < 0 else -math.pi / 2, on=False)
    for x in (-25, -5, 18, 40): trashcan((x, R.choice([-5.9, 5.9])), fallen=True)
    debris_field(0, 0, 140, 10, 380, kinds=('paper', 'paper', 'paperb', 'can', 'rock', 'plank', 'bottle'))
    debris_field(0, -6.2, 140, 2, 140, z=.16, kinds=('paper', 'rock', 'plank', 'paperb'))
    debris_field(0, 6.2, 140, 2, 140, z=.16, kinds=('paper', 'rock', 'plank', 'paperb'))
    for x in range(-60, 90, 7): trashbag((x + R.uniform(-2, 2), R.choice([-6.4, 6.4]), 0), R.uniform(.25, .4))
    # mochilas na frente do predio
    for (bx, by, r, cc, o) in ((-2.6, -6.9, .3, (.2, .25, .15), False), (-3.4, -7.5, 2.0, (.45, .1, .1), False), (2.7, -7.2, -.5, (.12, .18, .35), False), (-4.2, -6.6, 1.2, (.5, .4, .2), False), (3.5, -6.5, .8, (.15, .15, .15), True)):
        backpack((bx, by), r, cc, True, o)
    # fumaca ao longe e brilho de incendio
    cyl((80, 300, 70), 20, 160, volmat('smokeC', 1.2, (.1, .09, .085), .4, {'scale': (1, 1, .25), 'ns': 3, 'lo': .4, 'hi': .8}, emit=((1, .35, .08), 8)), 32, r2=50)
    cyl((-150, 260, 50), 12, 110, volmat('smokeC2', .9, (.15, .14, .13), .4, {'scale': (1, 1, .3), 'ns': 3, 'lo': .45, 'hi': .8}), 32, r2=30)
    for k in range(50):
        x = -260 + k * 11 + R.uniform(-3, 3); h = R.uniform(20, 90)
        box((x, 220 + R.uniform(0, 60), h / 2), (R.uniform(8, 14), 10, h), mat('far2', (.05, .055, .07), .8, var=.1, bump=0), 0)
    point((48, 1.2, 1.2), 90, (1, .45, .12), .4, 'carfire')
    fogbox((0, 0, 10), (260, 60, 20), .008, (.6, .65, .8), .3)
    if variant == 'blue':
        sky('blue', 1.8, .7); sun((math.radians(78), 0, math.radians(-60)), 1.3, (.75, .78, 1), .1); blib.EXPO['v'] = .9
    else:
        sky('dusk', 1.0, .8, elev=2); sun((math.radians(86), 0, math.radians(-75)), 2.0, (1, .5, .25), .05)
    cam('cty_wide', (-36, -3.5, 2.2), (30, 3, 5), 22)
    cam('cty_track', (14, 4.0, 1.5), (14, -14, 3.0), 22)
    cam('cty_hook', (40, 2.0, 1.2), (-40, -1, 4), 18)
    cam('apt_wide', (6.5, 2.5, 1.7), (-.5, -8, 2.6), 22)
    cam('apt_ent', (.8, -3.2, .5), (0, -8.5, 3.2), 18)
    cam('apt_car', (-3.6, 1.6, 1.05), (.6, -8, 1.3), 24, fg=['car'])
    cam('apt_bp', (2.4, -4.6, 1.25), (3.4, -6.6, .2), 30, dof=2.3, fstop=2.0)
    cam('apt_horde', (6.5, -1.5, 1.3), (-.8, -8, 2.0), 24)
    cam('cty_run', (20, -.5, 1.4), (-20, .5, 1.6), 30)

def skyline():
    reset(); into('set'); blib.R.seed(61)
    box((0, 0, -.06), (3000, 3000, .1), mat('sg', (.03, .035, .03), .9, var=.3, bump=.2), 0)
    for k in range(220):
        a = R.uniform(-1, 1); dist = R.uniform(250, 520); x = a * 380; y = dist
        cen = math.exp(-(x / 140) ** 2)
        h = R.uniform(15, 60) + cen * R.uniform(40, 160)
        lit = R.random() < .15
        box((x, y, h / 2), (R.uniform(10, 22), R.uniform(10, 22), h), mat('twr%d' % (k % 4), [(.05, .055, .07), (.07, .07, .08), (.04, .05, .06), (.08, .075, .07)][k % 4], .5, var=.15, bump=0), 0)
        if R.random() < .35:  # janelas acesas esparsas (geradores)
            for j in range(int(h / 6)):
                if R.random() < .2: box((x + R.uniform(-4, 4), y - 11.2, R.uniform(3, h - 3)), (1.6, .2, 1.0), emat('wl', (1, .75, .45), 3), 0)
    # torre-marco do centro (com luz vermelha no topo)
    box((5, 360, 120), (24, 24, 240), mat('twrC', (.05, .055, .07), .3, var=.1, bump=0), 0); sph((5, 360, 244), 1.5, emat('red', (1, .05, .02), 40))
    # coluna de fumaca gigante + incendio na base
    cyl((-60, 330, 140), 26, 300, volmat('smokeS', 1.6, (.09, .08, .075), .4, {'scale': (1, 1, .2), 'ns': 3, 'lo': .4, 'hi': .8}, emit=((1, .32, .06), 14)), 40, r2=110)
    point((-60, 320, 8), 9e5, (1, .38, .1), 20, 'fireS')
    # colinas e suburbio em primeiro plano
    for k in range(26):
        house(R.uniform(-160, 160), R.uniform(60, 180), R.uniform(-.3, .3), style=k, floors=1, porch=False, garage=False)
    for k in range(22): tree((R.uniform(-170, 170), R.uniform(40, 200)), R.uniform(7, 11), R.uniform(2.5, 4), autumn=.4)
    fogbox((0, 280, 40), (900, 500, 80), .0025, (.5, .5, .6), .3)
    sky('night', .6, .6, tint=(.16, .09, .07), stars=1.0)
    sun((math.radians(60), 0, math.radians(150)), .25, (.4, .5, .9), .02)
    cam('sky_smoke', (0, 0, 14), (-30, 400, 95), 28)
    cam('sky_center', (20, 120, 30), (5, 360, 110), 40)
    cam('sky_wide', (60, -10, 25), (-20, 400, 70), 22)

SETS = {'cty': lambda: city_street('blue'), 'sky': skyline}

if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    pv = 'pv' in a; names = [x for x in a if x != 'pv' and x in SETS] or list(SETS)
    only = [x for x in a if x != 'pv' and x not in SETS] or None
    for nm in names:
        blib.CAMS.clear(); blib.MATS.clear(); blib.LEAFSRC.clear(); blib.__dict__.pop('_M', None)
        SETS[nm]()
        if pv: render_all(only, samples=12, scale=25)
        else: render_all(only, samples=32)
