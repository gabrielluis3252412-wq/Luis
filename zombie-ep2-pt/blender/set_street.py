# RUA SUBURBANA (casas do Ethan e do Arthur) ao entardecer, 18h, apos o surto.
# Rua ao longo de X; casas dos dois lados, viradas para a rua.
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
import blib

def build(variant='dusk'):
    s = reset(); MM = M(); into('set')
    blib.R.seed(5)
    # chao geral
    box((0, 0, -.06), (400, 400, .1), mat('ground', (.13, .13, .08), .95, var=.4, scale=1.5, bump=.3), 0, name='ground')
    road(0, 0, 180, 8)
    # casas
    S = [(-34, 3), (-20, 1), (-6, 0), (8, 2), (22, 4), (36, 5)]          # lado sul (Ethan = -6, Arthur = 8)
    N = [(-27, 6), (-13, 3), (1, 5), (15, 1), (29, 2), (43, 0)]
    excl = {1: [], -1: []}
    for i, (x, st) in enumerate(S):
        house(x, -18.5, math.pi, style=st, floors=2 if st % 3 else 1, broken=(0,) if x == 22 else (), boarded=(1,) if x == -34 else (),
              open_door=(x == 36), lit=())
        excl[-1] += [(x + 1.62 - .7, x + 1.62 + .7), (x - 6.5 - 1.8, x - 6.5 + 1.8)]
    for i, (x, st) in enumerate(N):
        house(x, 18.5, 0, style=st, floors=1 if st % 2 else 2, broken=(1, 3) if x == 15 else (), open_door=(x == -13 and variant != 'morning'))
        excl[1] += [(x - 1.62 - .7, x - 1.62 + .7), (x + 6.5 - 1.8, x + 6.5 + 1.8)]
    # gramados (com recortes nos caminhos e garagens)
    for sd in (1, -1):
        iv = sorted(excl[sd]); x0 = -60
        for a, b in iv + [(70, 70)]:
            if a - x0 > .3: lawn((a + x0) / 2, sd * 10.4, a - x0, 8.3, density=.8)
            x0 = max(x0, b)
        # quintal entre as casas (atras da linha da frente) sem grama de particulas
    # arvores de rua e de quintal
    for x in range(-50, 60, 11):
        for sd in (1, -1):
            if R.random() < .75: tree((x + R.uniform(-2, 2), sd * (7.0 + R.uniform(0, 1.5))), h=R.uniform(6.5, 9), r=R.uniform(2.2, 3.0), autumn=R.uniform(.2, .8), dead=R.random() < .12)
    for x in (-41, 50): tree((x, -24), 10, 3.5, autumn=.5); tree((x + 3, 25), 9, 3.2, autumn=.3)
    # postes de luz (apagados: sem energia) e postes de fiacao
    for x in range(-44, 60, 18):
        streetlight((x, -6.6), math.pi / 2, on=False); streetlight((x + 9, 6.6), -math.pi / 2, on=False)
    P = [(-50, -7.6), (-28, -7.6), (-11, -7.6), (13.5, -7.6), (34, -7.6), (55, -7.6)]
    for p in P: pole(p)
    for a, b in zip(P, P[1:]): wires((a[0], a[1] - 1, 8.5), (b[0], b[1] - 1, 8.5), .9)
    # carros abandonados
    car((-14, -2.0), .25, (.18, .22, .3), 'sedan', open_door=True)
    car((19, 1.8), math.pi + .5, (.6, .58, .55), 'suv', dmg=1)
    car((40, -2.6), .9, (.45, .06, .05), 'sedan', dmg=2)
    car((-30, 2.4), math.pi - .05, (.12, .12, .12), 'suv')
    car((29, -11.5), math.pi / 2 + .02, (.35, .35, .38), 'sedan')       # na garagem do vizinho
    car((1.5, 11.5), -math.pi / 2, (.55, .45, .3), 'suv')
    hydrant((3, -6.4)); hydrant((-22, 6.4))
    for x in (-28, -9, 12, 31): trashcan((x, -6.8), fallen=R.random() < .6)
    for x in (-18, 5, 26): trashcan((x, 6.8), fallen=True)
    debris_field(0, 0, 100, 8, 260, kinds=('leaf', 'leaf', 'leaf', 'leaf', 'paper', 'paperb', 'bottle'))
    debris_field(0, -5.2, 100, 2, 90, z=.16, kinds=('leaf', 'leaf', 'paper'))
    debris_field(0, 5.2, 100, 2, 90, z=.16, kinds=('leaf', 'leaf', 'paper'))
    # sinais do caos nos gramados: roupas, malas, papeis
    for k in range(14):
        sd = R.choice([1, -1]); x = R.uniform(-40, 45)
        box((x, sd * R.uniform(7, 13), .06), (R.uniform(.3, .6), R.uniform(.3, .5), .05), mat('cloth%d' % (k % 4), [(.5, .1, .1), (.1, .2, .45), (.6, .55, .4), (.15, .3, .15)][k % 4], .95, var=.3, scale=20, bump=.3), .02, (0, 0, R.uniform(0, 6)))
    for x, y in ((-17, -3.4), (10.5, 5.2)):
        box((x, y, .22), (.7, .25, .45), mat('suitc', (.15, .12, .1), .5, var=.15, bump=.1), .03, (math.pi / 2 * (x > 0), 0, R.uniform(0, 3)))
    # brinquedo largado no gramado (bicicleta simplificada)
    m = mat('bike', (.1, .3, .7), .4, metal=.3, var=.1, bump=0)
    cyl((-1, -9, .04), .33, .03, MM['rubber'], 24); cyl((.1, -9.2, .04), .33, .03, MM['rubber'], 24); box((-.45, -9.1, .06), (1.1, .05, .05), m, .01, (0, 0, -.2))
    # fumaca no horizonte (coluna de incendio distante)
    o = cyl((160, 260, 60), 14, 140, volmat('smoke1', 1.2, (.12, .11, .1), .4, {'scale': (1, 1, .25), 'ns': 3, 'lo': .4, 'hi': .8}, emit=((1, .35, .08), 6)), 32, r2=40)
    o = cyl((-200, 240, 45), 9, 100, volmat('smoke2', .8, (.18, .17, .16), .4, {'scale': (1, 1, .3), 'ns': 3, 'lo': .45, 'hi': .8}), 32, r2=26)
    # horizonte: silhueta da cidade ao longe
    for k in range(40):
        x = -300 + k * 15 + R.uniform(-4, 4); h = R.uniform(10, 45)
        box((x, 330 + R.uniform(0, 40), h / 2), (R.uniform(8, 14), 10, h), mat('far', (.12, .12, .14), .9, var=.1, bump=0), 0)
    # neblina
    fogbox((0, 0, 8), (240, 120, 16), .006, (.85, .7, .6), .35)
    # luz
    if variant == 'morning':   # ep2: manha seguinte, sol baixo vindo do leste (+X)
        sky('morning', float(os.environ.get('SKYM', .45)), .7, elev=12, rotz=95)
        sun((math.radians(74), 0, math.radians(95)), float(os.environ.get('SUNM', 2.0)), (1, .82, .62), .04)
        blib.EXPO['v'] = float(os.environ.get('EXPM', -.2))
    elif variant == 'dusk':
        sky('dusk', 1.0, .8, elev=3, rotz=200)
        sun((math.radians(84), 0, math.radians(-75)), 2.6, (1, .55, .28), .05)
    else:
        sky('blue', .6, .7)
        sun((math.radians(80), 0, math.radians(-75)), .6, (.5, .55, .8), .1)
    if variant == 'morning':   # ep2: Ethan sai da casa da mae (porta x=-14.62, y=14.3) e vai embora pela rua
        cam('mn_mom', (-10.5, 3.2, 1.6), (-14.6, 14.5, 1.9), 24)
        cam('mn_look', (-11.2, 8.6, 1.55), (-14.8, 15.6, 1.85), 32)
        cam('mn_walk', (-24, -1.6, 1.5), (12, 1.2, 1.9), 26)
        cam('mn_wide', (-30, -2.5, 1.7), (40, 2, 3), 24)
        cam('mn_low', (25, -1.2, .35), (-30, 1.5, 2.5), 20)
        return
    # cameras  (personagens: Ethan sai de casa x=-6, y=-12; porta do Arthur x=8-1.62=6.38, y=-14.3)
    cam('st_wide', (-30, -2.5, 1.7), (40, 2, 3), 24)                       # gancho: rua deserta em perspectiva
    cam('st_low', (25, -1.2, .35), (-30, 1.5, 2.5), 20)                     # baixo, contra o por do sol
    cam('st_ethan', (-6, -1.5, 1.6), (-4.5, -14, 1.8), 24)                 # frente da casa do Ethan
    cam('st_lawn', (1, -1.0, 1.6), (1, -14, 1.4), 22)                       # travelling lateral: casa Ethan -> casa Arthur
    cam('st_porch', (4.6, -8.2, 1.5), (6.6, -14.6, 1.5), 30)               # porta do Arthur
    cam('st_mid', (-12, 3.5, 1.4), (6, -4, 1.5), 28)                        # Ethan na rua (mascara)
    cam('st_win', (-4.5, -13.8, 4.6), (15, 8, 1.5), 26)                     # vista da janela do quarto do Ethan
    cam('st_leave', (18, -3.5, 1.5), (-30, 2, 2.2), 30)                     # Ethan indo embora pela rua
    cam('st_sky', (-20, -3, 1.2), (60, 60, 14), 24)                          # horizonte com fumaca
    if variant == 'blue':   # anoitecer: casa da mae (porta aberta) e rua tranquila
        cam('st_mom', (-10.5, 3.2, 1.6), (-14.6, 14.5, 1.9), 24)
        cam('st_quiet', (22, -1.8, .6), (-30, 1.5, 2.2), 22)

if __name__ == '__main__':
    a0 = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    build('blue' if 'blue' in a0 else 'morning' if 'morning' in a0 else 'dusk')
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    pv = 'pv' in a; only = [x for x in a if x not in ('pv', 'blue', 'morning')] or None
    if pv: render_all(only, samples=12, scale=25)
    else: render_all(only)
