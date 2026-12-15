# ESTACAO DE RADIO por dentro (tarde, sem energia): estudio (x -4..4, y -3..3) com mesa de som, microfones, racks,
# papeis espalhados e a escrivaninha com a gaveta do caderno; janela do estudio para o CORREDOR (x -6.2..-4.2) por
# onde entram os homens de uniforme (entrada no fim do corredor, y=-8); PORTA LATERAL do estudio para o beco (x=+4).
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
from furn import *
from ep2lib import *
import blib

def build():
    reset(); into('set'); blib.R.seed(91); MM = M()
    wall = mat('rwall', (.47, .45, .42), .85, var=.1, scale=3, bump=.05)
    floor = mat('rfloor', (.26, .25, .24), .5, kind='tile', var=.15, scale=1.2, bump=.05)
    W = room(8, 6, 2.8, wall, floor, open_sides=())
    # janela do estudio para o corredor (parede esquerda) e porta do estudio
    hole(W['left'], (-4.06, -.3, 1.45), (.5, 2.4, 1.1)); int_window(-4.0, -.3, 1.45, 2.4, 1.1, axis='x', blinds=False)
    hole(W['left'], (-4.06, 2.2, 1.06), (.5, .96, 2.12)); int_door(-4.0, 2.2, axis='x', open_ang=-.35, col=mat('sdr', (.3, .3, .32), .5, var=.1, bump=0))
    # porta lateral (para o beco) na parede direita, com janelinha
    hole(W['right'], (4.06, -1.6, 1.06), (.5, .96, 2.12)); int_door(4.0, -1.6, axis='x', col=mat('ldoor', (.45, .48, .45), .5, metal=.3, var=.2, scale=3, bump=.2))
    box((4.03, -1.6, 2.35), (.06, .4, .14), emat('exit', (.2, 1, .4), 1.2), 0); label('SAÍDA', (3.99, -1.6, 2.35), .08, (math.pi / 2, 0, math.pi / 2), MM['black'], .002)
    # janela alta no fundo (luz da tarde)
    hole(W['back'], (1.5, 3.06, 2.3), (2.6, .5, .6)); int_window(1.5, 3.0, 2.3, 2.6, .6)
    # espuma acustica nas paredes
    foam = mat('foam', (.16, .16, .18), .95, var=.2, scale=40, bump=1.0)
    for i in range(6):
        for j in range(2): box((-2.6 + i * 1.0, 2.94, 1.2 + j * .95), (.9, .06, .85), foam, .01)
    for i in range(4): box((3.94, .6 + i * .55 - 0.0, 1.5), (.06, .5, .9), foam, .01)
    console(.0, 1.9, math.pi, 3.0)
    for (x, y) in ((3.4, 1.8), (3.4, 1.1)): rack(x, y, math.pi / 2, 1.9)
    desk_drawer(2.7, -2.25, math.pi, open_=.0)
    chair(.0, .9, math.pi, fallen=False); chair(-1.6, -1.6, .6, fallen=True)
    for i in range(3): box((-3.4 + i * .5, -2.6, .5), (.45, .45, 1.0), mat('cab%d' % i, (.35, .36, .38), .5, metal=.3, var=.1, bump=0), .01)
    bookshelf(-3.55, -1.8, math.pi / 2, 1.2, 2.0)
    box((-.8, 2.96, 2.45), (.8, .04, .22), mat('onairbox', (.15, .02, .02), .4, var=0, bump=0), .01); label('NO AR', (-.8, 2.93, 2.45), .12, (math.pi / 2, 0, math.pi), mat('onairt', (.5, .1, .08), .5), .003)
    frame_pic(2.2, -2.96, 1.75, .9, .6, 'y'); frame_pic(-1.4, -2.96, 1.8, .6, .8, 'y')
    pm = mat('paperm', (.75, .73, .68), .8, var=.1, bump=0)
    for k in range(70): plane((R.uniform(-3.7, 3.7), R.uniform(-2.7, 2.6), .012), R.uniform(.2, .3), R.uniform(.28, .34), pm, (0, 0, R.uniform(0, 6)))
    for k in range(10): box((R.uniform(-3.5, 3.5), R.uniform(-2.5, 2.5), .05), (.3, .22, .08), mat('cdbox', (.2, .2, .25), .4, var=.3, bump=0), .01, (0, 0, R.uniform(0, 3)))
    cyl((-2.4, .2, .15), .12, .3, mat('bin2', (.2, .2, .22), .5), 16)
    # ---------------- corredor
    cw = mat('cwall', (.55, .55, .52), .85, var=.1, scale=3, bump=.05)
    box((-5.2, -1.5, -.05), (2.2, 13.5, .1), floor, 0, name='cfloor')
    box((-6.35, -1.5, 1.4), (.15, 13.5, 2.8), cw, 0, name='cwl')
    box((-5.2, -1.5, 2.85), (2.4, 13.5, .1), mat('ceil', (.75, .74, .7), .9, var=.05, bump=.02), 0)
    box((-5.2, 5.25, 1.4), (2.4, .15, 2.8), cw, 0)
    box((-4.1, -5.65, 1.4), (.2, 5.3, 2.8), cw, 0, name='cwr1'); box((-4.1, 4.1, 1.4), (.2, 2.3, 2.8), cw, 0, name='cwr2')   # lado do estudio fora da sala
    for y in (-5.5, 4.0): int_door(-6.24, y, axis='x', col=mat('cdoor', (.5, .45, .38), .5, kind='wood', var=.2, scale=1), frame=True)
    # entrada no fim do corredor: porta de vidro (luz da rua)
    box((-5.2, -8.3, 1.4), (2.4, .15, 2.8), cw, 0, name='cend')
    box((-5.2, -8.22, 1.1), (1.0, .03, 2.15), emat('street', (1, .92, .8), 1.6), 0, name='edoorlight')
    for dx in (-.55, .55): box((-5.2 + dx, -8.2, 1.1), (.1, .12, 2.2), MM['metal'], .01)
    box((-5.2, -8.2, 2.25), (1.2, .12, .1), MM['metal'], .01)
    for y in (-6, -2, 2): box((-5.2, y, 2.78), (.5, .5, .04), mat('lfix', (.9, .9, .92), .2, var=0, bump=0), .01)
    for k in range(25): plane((R.uniform(-6.1, -4.3), R.uniform(-7.5, 4.5), .012), .21, .29, pm, (0, 0, R.uniform(0, 6)))
    frame_pic(-6.26, -1.2, 1.6, .9, .7, 'x'); frame_pic(-6.26, 1.2, 1.6, .7, .9, 'x')
    label('ESTÚDIO 1', (-4.27, 2.2, 2.35), .12, (math.pi / 2, 0, -math.pi / 2), mat('st1', (.9, .9, .88), .5), .003)
    # luz: tarde entrando pela janela alta e pela porta; preenchimento suave (sem energia)
    sky('day', .25, .6, elev=20, rotz=230)
    sun((math.radians(66), 0, math.radians(200)), 2.0, (1, .85, .65), .03)
    area((1.5, 3.6, 2.3), (math.radians(90), 0, 0), 140, (1, .85, .65), 2.6, .6, 'winA')
    area((0, 0, 2.7), (0, 0, 0), 45, (.85, .9, 1), 7, 5, 'fillA')
    area((-5.2, -7.6, 1.6), (math.radians(-90), 0, 0), 35, (1, .92, .8), 1.2, 2.2, 'entA')
    area((-5.2, 0, 2.7), (0, 0, 0), 10, (.85, .9, 1), 1.6, 10, 'fillC')
    blib.EXPO['v'] = float(os.environ.get('EXPR', .95))
    cam('rad_wide', (3.5, -2.6, 1.95), (-3.0, 2.0, 1.0), 17)
    cam('rad_desk', (1.85, -.45, 1.5), (2.35, -2.0, .62), 30)
    cam('rad_win', (1.6, .2, 1.4), (-5.4, -.6, 1.35), 24)
    cam('rad_side', (-1.6, 1.4, 1.5), (4.0, -1.7, 1.15), 26)
    cam('rad_two', (-2.6, -2.4, 1.05), (1.6, 1.0, 1.0), 22)
    cam('rdc_wide', (-5.25, 4.6, 1.65), (-5.2, -8.0, 1.3), 24)
    cam('rdc_door', (-5.0, -3.2, 1.5), (-5.2, -8.2, 1.2), 26)

if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    pv = 'pv' in a; only = [x for x in a if x != 'pv'] or None
    build()
    if pv: render_all(only, samples=12, scale=25)
    else: render_all(only, samples=32)
