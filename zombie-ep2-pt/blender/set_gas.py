# POSTO DE GASOLINA + LOJA DE CONVENIENCIA (manha, sol claro). Rua ao longo de X em y=0; o posto fica ao sul.
# Loja: x -8..8, frente de vidro em y=-21 (virada para a rua), fundo em y=-31. Porta de vidro entreaberta em x=2.2.
# Dentro: gondolas quase vazias (corredores de frente para o fundo), geladeiras no fundo, caixa a esquerda.
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
from ep2lib import *
from furn import backpack
import blib

YF, YB, XL, XR, HS = -21., -31., -8., 8., 3.8      # frente, fundo, lados e altura da loja
DOOR_X = 2.2

def build(part='ext'):
    reset(); into('set'); blib.R.seed(71); MM = M()
    box((0, 0, -.06), (600, 600, .1), mat('field', (.2, .19, .1), .95, var=.45, scale=1.2, col2=(.12, .11, .05), bump=.4), 0, name='ground')
    road(0, 0, 260, 8)
    # patio de concreto do posto
    lot = mat('lot', (.5, .49, .46), .8, kind='tile', var=.22, scale=.25, bump=.15)
    box((0, -19.5, -.02), (46, 27, .06), lot, 0, name='lot')
    for k in range(9):   # manchas de oleo
        plane((R.uniform(-10, 10), R.uniform(-17, -7), .015), R.uniform(.6, 1.6), R.uniform(.4, 1.0), mat('oil', (.03, .03, .03), .3, var=.4, bump=0), (0, 0, R.uniform(0, 3)))
    canopy(0, -11, 15, 8.5, 5.0)
    pump(-3.6, -11); pump(3.6, -11)
    price_sign(-14, -7.5, 6.5, 0)
    # ---------------- loja
    wallm = mat('swall', (.86, .84, .78), .85, var=.12, scale=2, bump=.1); trim = mat('strim', (.08, .4, .32), .4, var=.08, bump=0)
    box((0, (YF + YB) / 2, -.0), (XR - XL, YF - YB, .04), mat('sfloor', (.78, .77, .74), .35, kind='tile', var=.12, scale=1.6, bump=.05), 0, name='sfloor')
    box((XL - .1, (YF + YB) / 2, HS / 2), (.2, YF - YB + .2, HS), wallm, 0, name='wl')
    box((XR + .1, (YF + YB) / 2, HS / 2), (.2, YF - YB + .2, HS), wallm, 0, name='wr')
    box((0, YB - .1, HS / 2), (XR - XL + .4, .2, HS), wallm, 0, name='wb')
    box((0, (YF + YB) / 2, HS + .1), (XR - XL + .4, YF - YB + .4, .2), mat('sceil', (.8, .8, .78), .8, kind='tile', var=.05, scale=1.2, bump=.05), 0, name='sceil')
    for i in range(4):   # luminarias apagadas
        for j in range(2): box((-4.5 + i * 3, -24 - j * 4, HS - .03), (1.2, .3, .04), mat('lfix', (.9, .9, .92), .2, var=0, bump=0), .01)
    storefront_glass(XL + .3, XR - .3, YF, 0, 2.9, DOOR_X, .55, flip=True)
    box((0, YF, 3.35), (XR - XL + .4, .2, .9), trim, .01, name='fascia')
    label('CONVENIÊNCIA', (0, YF + .12, 3.35), .5, (math.pi / 2, 0, math.pi), mat('signw', (.95, .95, .92), .4, var=0, bump=0), .03)
    box((0, YF + 1.2, 3.0), (XR - XL + 1.4, 2.4, .12), trim, .02, name='marquee')
    # dentro: gondolas, geladeiras, caixa, produtos pelo chao
    for k, gx in enumerate((-2.4, .6, 5.4)): gondola(gx, -26.6, math.pi / 2, 4.6, 1.6, fill=.22, seed=k, floor_mess=7)
    fridges(4.4, YB + .1, 11, math.pi, open_k=(3, 8), seed=3)
    counter_store(-5.6, -23.4, 0)
    pm = prodmats()
    for k in range(34):
        x, y = R.uniform(XL + .5, XR - .5), R.uniform(YB + 1.2, YF - .6)
        if -6.9 < x < -4.3 and y > -24.2: continue
        if R.random() < .4: cyl((x, y, .035), .033, .13, R.choice(pm), 10, (math.pi / 2, 0, R.uniform(0, 3)))
        else: box((x, y, .03), (R.uniform(.07, .14), R.uniform(.08, .16), R.uniform(.04, .07)), R.choice(pm), .004, (R.uniform(-.2, .2), 0, R.uniform(0, 3)))
    debris_field(0, -26, 14, 9, 40, z=.02, kinds=('paper', 'paperb', 'can', 'bottle'))
    for k in range(30):   # cacos de vidro perto da porta
        poly([(0, 0, 0), (R.uniform(.02, .08), R.uniform(-.03, .03), 0), (R.uniform(0, .05), R.uniform(.02, .07), 0)], [(0, 1, 2)], glass('wglass', (.85, .9, .92), rough=.02), 'gs', (DOOR_X + R.uniform(-1.5, 1.5), YF + R.uniform(-1.4, 1.4), .025), (0, 0, R.uniform(0, 6)))
    backpack((-6.6, -28.5), .4, (.45, .1, .1), True, True)
    box((-7.6, -27, .6), (.6, 1.6, 1.2), mat('icebox', (.85, .87, .9), .3, var=.05, bump=0), .03, name='freezer')
    # cartazes na vitrine (lado de dentro)
    for px, txt in ((-5.2, 'PROMOÇÃO'), (5.4, 'ABERTO 24H')):
        box((px, YF - .05, 1.9), (1.3, .01, .5), mat('poster%d' % (px > 0), (.95, .85, .2) if px < 0 else (.9, .9, .88), .6, var=.1, bump=0), 0)
        label(txt, (px, YF - .02, 1.9), .2, (math.pi / 2, 0, math.pi), mat('ptxt', (.7, .1, .08), .5, var=0, bump=0), .003)
    # ---------------- arredores
    box((-11.5, -26, 1.1), (3.0, 2.0, 2.2), mat('cage', (.55, .57, .6), .4, metal=.6, var=.1, bump=0, alpha=.5), .02, name='gascage')
    box((10.8, -24, .75), (2.2, 1.6, 1.5), mat('dump', (.12, .3, .2), .6, var=.25, scale=4, bump=.3), .04, name='dumpster')
    trashcan((-1.2, -18.5), fallen=True); trashcan((7.5, -19.8), fallen=False)
    car((3.6, -8.7), 0, (.55, .56, .6), 'sedan', open_door=True)          # abandonado na bomba
    car((-34, 1.6), math.pi + .15, (.12, .2, .35), 'suv', dmg=1)
    car((26, -2.3), .6, (.5, .08, .06), 'sedan', dmg=2)
    debris_field(0, -13, 30, 12, 120, kinds=('paper', 'paperb', 'can', 'bottle', 'leaf', 'leaf'))
    debris_field(0, 0, 120, 8, 180, kinds=('leaf', 'leaf', 'paper', 'paperb', 'can'))
    P = [(-60, 5.8), (-35, 5.8), (-10, 5.8), (15, 5.8), (40, 5.8), (65, 5.8)]
    for p in P: pole(p)
    for a, b in zip(P, P[1:]): wires((a[0], a[1] - 1, 8.5), (b[0], b[1] - 1, 8.5), .9)
    for x in (-30, -2, 28): streetlight((x, 4.6), -math.pi / 2, on=False)
    # do outro lado da rua: campo, arvores, outdoor desbotado, casas ao longe
    for k in range(18): tree((R.uniform(-80, 80), R.uniform(14, 60)), R.uniform(6, 10), R.uniform(2.3, 3.6), autumn=R.uniform(0, .5), dead=R.random() < .15)
    box((12, 16, 5.5), (9, .3, 4), mat('bboard', (.75, .7, .6), .7, var=.35, scale=3, bump=.2), .02, name='billboard')
    label('BEM-VINDO', (12, 15.82, 6.2), .9, (math.pi / 2, 0, 0), mat('bbtxt', (.15, .3, .5), .6, var=.3, scale=4, bump=0), .01)
    for px in (9, 15): box((px, 16.2, 1.8), (.25, .25, 3.6), MM['wooddark'], .01)
    for k in range(9): house(-70 + k * 18 + R.uniform(-3, 3), 70 + R.uniform(0, 20), R.uniform(-.2, .2), style=k, floors=1 + k % 2, porch=False, garage=False)
    for k in range(10): tree((R.uniform(-60, 60), R.uniform(-60, -40)), R.uniform(7, 11), R.uniform(2.5, 4), autumn=.2)
    # luz: manha clara, sol vindo do norte (entra pela vitrine)
    sky('day', float(os.environ.get('SKYS', .2)), .55, elev=32, rotz=170)
    sun((math.radians(56), 0, math.radians(195)), float(os.environ.get('SUNS', 1.6)), (1, .93, .82), .03)
    if part == 'ext':
        blib.EXPO['v'] = float(os.environ.get('EXPE', -.6))
        cam('gas_wide', (-17, 6.0, 1.7), (2, -16, 2.4), 22)
        cam('gas_door', (6.8, -14.2, 1.6), (1.4, -21, 1.5), 26)
        cam('gas_road', (19, -2.6, .45), (-30, 1.2, 2.0), 20)
        cam('gas_arrive', (-6, -4.6, 1.5), (4, -18, 1.6), 24)
    else:
        area((0, -26, HS - .2), (0, 0, 0), 120, (1, .97, .92), 14, 9, 'ifill')     # luz rebatida do dia dentro da loja
        area((0, YF + .8, 1.6), (math.radians(90), 0, 0), 260, (1, .96, .9), 15, 2.6, 'vitrine')
        blib.EXPO['v'] = float(os.environ.get('EXPI', .85))
        cam('gin_wide', (6.6, -30.2, 2.4), (-2.2, -22.0, 1.0), 18)
        cam('gin_fridge', (2.9, -27.8, 1.55), (.2, -30.6, 1.15), 24)
        cam('gin_door', (2.4, -29.6, 1.5), (2.3, -21, 1.35), 30)
        cam('gin_win', (-3.4, -27.6, 1.35), (-2.6, -21.2, 1.05), 22)
        cam('gin_out', (-.8, -22.4, 1.15), (-2.5, 4, 1.3), 28)
        cam('gin_floor', (3.2, -24.6, .9), (-3.0, -25.6, .7), 22)
        cam('gin_cuD', (1.6, -25.4, 1.6), (2.5, -22.4, 1.45), 40, dof=3.1, fstop=2.2)
        cam('gin_cuE', (2.5, -23.4, 1.6), (1.4, -26.8, 1.45), 40, dof=3.5, fstop=2.2)

SETS = {'gas': lambda: build('ext'), 'gin': lambda: build('int')}

if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    pv = 'pv' in a; names = [x for x in a if x != 'pv' and x in SETS] or list(SETS)
    only = [x for x in a if x != 'pv' and x not in SETS] or None
    for nm in names:
        blib.CAMS.clear(); blib.MATS.clear(); blib.LEAFSRC.clear(); blib.__dict__.pop('_M', None)
        SETS[nm]()
        if pv: render_all(only, samples=12, scale=25)
        else: render_all(only, samples=32)
