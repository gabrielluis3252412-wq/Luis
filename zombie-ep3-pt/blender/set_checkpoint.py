# POSTO DE CONTROLE da "zona de evacuacao" (flashback do Daniel; a cor sepia e aplicada no 2D).
# Rua ao longo de X; o portao fica em x=0 (cerca alambrada atravessando a rua), quem chega vem de -X.
# Depois do portao: tenda de triagem, tres corredores cercados (A, B, C) e, ao fundo, o acampamento e a cidade.
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
from ep2lib import *
from furn import backpack
from set_city import building
import blib

F_X = (math.pi / 2, 0, -math.pi / 2)        # texto legivel por quem olha de -X para +X

def build():
    reset(); into('set'); blib.R.seed(123); MM = M()
    box((0, 0, -.06), (900, 900, .1), mat('field', (.2, .19, .12), .95, var=.4, scale=1.2, col2=(.12, .11, .06), bump=.4), 0, name='ground')
    road(-60, 0, 130, 10)
    lot = mat('lot', (.27, .27, .27), .85, var=.25, scale=.6, bump=.15)
    box((45, 0, -.02), (90, 64, .06), lot, 0, name='lot')
    for k in range(14):
        plane((R.uniform(2, 80), R.uniform(-28, 28), .012), R.uniform(.8, 2), R.uniform(.5, 1.4), mat('oil', (.05, .05, .05), .4, var=.4, bump=0), (0, 0, R.uniform(0, 3)))
    # ---------------- cerca do portao e perimetro
    fence((0, -32), (0, -3.2)); fence((0, 3.2), (0, 32))
    fence((0, -32), (88, -32)); fence((0, 32), (88, 32))
    for y in (-3.6, 3.6): barrier((-.8, y), math.pi / 2)
    barrier((-5, -1.4), .25); barrier((-8.5, 1.5), -.2)                 # chicana na chegada
    # portico com a faixa
    for y in (-5.4, 5.4): box((.6, y, 2.6), (.3, .3, 5.2), MM['metal'], .02)
    box((.6, 0, 4.85), (.25, 11.2, 1.1), mat('banner', (.92, .92, .9), .7, var=.06, scale=3, bump=.05), .02, name='banner')
    box((.46, 0, 4.85), (.02, 11.0, .12), mat('bstripe', (.1, .32, .55), .4, var=0, bump=0), 0)
    label('ZONA DE EVACUAÇÃO', (.45, 0, 5.1), .62, F_X, mat('btxt', (.1, .25, .45), .5, var=.05, bump=0), .01)
    label('POSTO DE CONTROLE  7', (.45, 0, 4.5), .32, F_X, mat('btxt2', (.15, .15, .15), .5, var=.05, bump=0), .01)
    # guarita
    box((2.6, -6.4, 1.3), (2.2, 2.2, 2.6), mat('booth', (.75, .76, .74), .6, var=.1, bump=.05), .05, name='booth')
    box((1.48, -6.4, 1.55), (.02, 1.6, .9), mat('cglass', (.05, .06, .07), .05, var=0, bump=0), 0)
    box((2.6, -6.4, 2.68), (2.5, 2.5, .15), MM['metal'], .02)
    # ---------------- triagem: tenda aberta com mesas
    for (x, y) in ((6, -12), (6, 12)): tent((x, y), 5, 4, 2.7, (.82, .83, .8), math.pi / 2)
    cover = mat('canvas', (.85, .86, .84), .85, var=.1, scale=3, bump=.1)
    box((7.5, 0, 2.9), (4.4, 9, .06), cover, .02, name='tcover')
    for x in (5.5, 9.5):
        for y in (-4.3, 4.3): cyl((x, y, 1.45), .05, 2.9, MM['metal'], 8)
    for y in (-2.4, 2.4):
        box((7.4, y, .74), (1.0, 2.4, .05), mat('ttop', (.8, .8, .78), .5, var=.05, bump=0), .01)
        for dy in (-1, 1):
            for dx in (-.4, .4): cyl((7.4 + dx, y + dy, .37), .02, .74, MM['metal'], 6)
        for k in range(5): plane((7.4 + R.uniform(-.3, .3), y + R.uniform(-1, 1), .77), .21, .29, mat('paperm', (.8, .78, .72), .8), (0, 0, R.uniform(-.3, .3)))
    # ---------------- tres corredores cercados (A, B, C) para separar as pessoas
    for y in (-8.5, -2.8, 2.8, 8.5): fence((12, y), (40, y), 2.1)
    for y, t in ((5.65, 'A'), (0, 'B'), (-5.65, 'C')):
        box((12.2, y, 2.9), (.12, 1.4, 1.2), mat('lsign', (.92, .9, .85), .6, var=.05, bump=0), .02)
        for dy in (-.6, .6): cyl((12.2, y + dy, 1.5), .04, 3.0, MM['metal'], 8)
        label(t, (12.12, y, 2.88), .9, F_X, mat('ltxt', (.12, .12, .14), .5, var=0, bump=0), .01)
    # pertences deixados no chao
    for k in range(18):
        x, y = R.uniform(-6, 30), R.uniform(-9, 9)
        if R.random() < .5: box((x, y, .2), (R.uniform(.5, .75), .22, .4), mat('suit%d' % (k % 3), [(.15, .12, .1), (.2, .25, .35), (.35, .1, .08)][k % 3], .5, var=.15, bump=.1), .03, (math.pi / 2 * (R.random() < .3), 0, R.uniform(0, 3)))
        else: backpack((x, y), R.uniform(0, 6), [(.3, .3, .35), (.2, .25, .15), (.4, .3, .2)][k % 3], True, False)
    debris_field(10, 0, 50, 40, 160, kinds=('paper', 'paperb', 'can', 'bottle'))
    # ---------------- acampamento ao fundo
    for i in range(6):
        for j in range(5):
            if R.random() < .85: tent((48 + i * 7, -22 + j * 9 + R.uniform(-.6, .6)), 5, 4.2, 2.6, [(.82, .83, .8), (.7, .72, .68)][(i + j) % 2], math.pi / 2)
    for k, (x, y) in enumerate(((30, -18), (36, 18), (24, 22))): box_truck((x, y), [0, math.pi, -.3][k], (.32, .34, .33), (.28, .3, .3), '')
    for (x, y) in ((8, -18), (34, -14), (8, 18), (34, 14), (60, 26), (60, -26)):
        floodlight((x, y), (0, 0, 0), on=False, h=7)
    # barracas de agua/comida empilhadas
    for k in range(12): box((18 + (k % 4) * 1.3, 14 + (k // 4) * 1.3, .45), (1.1, 1.1, .9), mat('crate', (.4, .33, .22), .8, kind='wood', var=.2, scale=2), .02)
    # ---------------- rua de fora: predios dos dois lados
    for k in range(5):
        building(-14 - k * 15, 16, 14, 12, 3 + k % 3, 0, style=k, lit=0)
        building(-14 - k * 15, -16, 14, 12, 2 + (k + 1) % 3, math.pi, style=k + 2, lit=0)
    car((-20, -3.0), .12, (.25, .28, .32), 'sedan', open_door=True)
    car((-34, 2.6), math.pi - .1, (.55, .55, .5), 'suv')
    car((-46, -2.8), .3, (.15, .15, .17), 'sedan')
    debris_field(-40, 0, 70, 10, 200, kinds=('paper', 'paperb', 'can', 'leaf', 'bottle'))
    for x in (-12, -30, -48): streetlight((x, -5.8), math.pi / 2, on=False)
    # cidade ao fundo (+X): o centro
    for k in range(50):
        y = R.uniform(-200, 200); x = 160 + R.uniform(0, 260); cen = math.exp(-(y / 90) ** 2); h = R.uniform(25, 60) + cen * R.uniform(30, 130)
        box((x, y, h / 2), (R.uniform(12, 24), R.uniform(12, 24), h), mat('twr%d' % (k % 3), [(.2, .21, .24), (.26, .26, .27), (.18, .19, .22)][k % 3], .5, var=.15, bump=0), 0)
    fogbox((300, 0, 40), (260, 500, 80), .002, (.85, .85, .88), .2)
    # luz: dia nublado claro (o flashback leva tom sepia no 2D)
    sky('day', float(os.environ.get('SKYC', .22)), .8, elev=38, rotz=200)
    sun((math.radians(52), 0, math.radians(215)), float(os.environ.get('SUNC', 1.2)), (1, .92, .8), .08)
    blib.EXPO['v'] = float(os.environ.get('EXPC', -.9))
    cam('ck_wide', (-26, -7.0, 1.8), (10, 1.0, 3.2), 24)
    cam('ck_gate', (-7.5, 4.6, 1.6), (3, -1.2, 2.5), 24)
    cam('ck_lanes', (10.5, -8.2, 2.1), (24, 4.0, 1.0), 22)
    cam('ck_tents', (22, 11.0, 1.7), (56, -6, 2.2), 24)

if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    pv = 'pv' in a; only = [x for x in a if x != 'pv'] or None
    build()
    if pv: render_all(only, samples=12, scale=25)
    else: render_all(only, samples=32)
