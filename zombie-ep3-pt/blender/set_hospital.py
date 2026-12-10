# EPISODIO 3, O HOSPITAL ANTIGO (noite).
# 'ext': rua ao longo de X (y=0); o hospital no lado norte (x -20..20, frente em y=8, 5 andares, letreiro HOSPITAL SAO
#   LUCAS), ambulancia abandonada, barreiras e tendas; a PASSAGEM DE SERVICO a leste (x 20..26) com a porta de servico na
#   parede lateral (x=20, y=14). Do outro lado da rua, o PREDIO EM FRENTE (x 17..31, frente em y=-8, telhado em z=11,4)
#   com a casa de maquinas no telhado, onde aparecem as tres criaturas.
# 'int': o CORREDOR (x -1,3..1,3, y -12..12) e a SALA DE SEGURANCA (x 1,3..7,3, y -3..3; porta aberta em x=1,3, y=0):
#   mesa com o computador (monitor em (6,5, -0,6)), parede de monitores, bateria de carro, arquivos, a escrivaninha com
#   a gaveta (3,6, -2,4).
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
from ep2lib import *
from furn import *
from set_city import building
import blib

def ext():
    reset(); into('set'); blib.R.seed(501); MM = M()
    box((0, 0, -.06), (500, 500, .1), MM['concd'], 0, name='ground')
    road(0, 0, 220, 9)
    # hospital: concreto claro, 5 andares, entrada com marquise, letreiro no alto
    building(0, 20, 40, 24, 5, 0, style=5, store=False, broken=.3, lit=0, entrance=True)
    sm = mat('hsign', (.86, .88, .9), .4, var=.05, bump=0); bl = mat('hblue', (.1, .3, .6), .4, var=.05, bump=0)
    box((0, 7.7, 18.3), (16, .3, 1.6), bl, .02)
    label('HOSPITAL SÃO LUCAS', (0, 7.5, 18.3), 1.0, (math.pi / 2, 0, 0), sm, .05)
    box((0, 7.6, 3.9), (5.0, .25, .6), bl, .02); label('EMERGÊNCIA', (0, 7.45, 3.9), .38, (math.pi / 2, 0, 0), sm, .02)
    box_truck((-9.5, 4.6), .18, (.9, .9, .88), (.88, .88, .86), 'AMBULÂNCIA')
    for (x, y, r) in ((-4, 6.2, .3), (5, 5.8, -.2), (9, 6.6, .1), (-14, 6.0, .4)): barrier((x, y), r)
    tent((13, 4.4), 4, 3.2, 2.6, (.82, .84, .82), .1)
    fence((-20, 6.6), (-12, 6.6), 2.2); fence((14.5, 6.6), (19.8, 6.6), 2.2)
    for k in range(5): box((R.uniform(-15, 15), R.uniform(4.5, 7), .4), (.6, .9, .8), mat('crate2', (.4, .34, .26), .8, kind='wood', var=.3, scale=2), .01, (0, 0, R.uniform(0, 3)))
    # passagem de servico a leste e a porta de servico (parede lateral do hospital, x=20)
    building(32, 20, 24, 12, 4, -math.pi / 2, style=2, store=False, broken=.3, lit=0)
    box((23, 21, -.01), (6, 26, .04), mat('alley3', (.2, .2, .21), .9, var=.35, scale=2, bump=.3), 0)
    door = mat('servd', (.42, .45, .44), .5, metal=.4, var=.2, scale=3, bump=.25)
    box((20.03, 14, 1.12), (.08, 1.6, 2.24), door, .01, name='servdoor')
    box((20.06, 14, 2.5), (.12, 1.9, .14), MM['trimd'], .01)
    box((20.1, 14, 2.85), (.25, .5, .18), MM['black'], .02); sph((20.24, 14, 2.8), .06, emat('slamp3', (1, .8, .55), 5), 1)
    point((20.6, 14, 2.6), 25, (1, .78, .5), .08, 'servlamp')
    box((20.06, 15.6, 2.0), (.03, .9, .32), mat('ssign', (.9, .9, .86), .5), .005); label('ENTRADA DE SERVIÇO', (20.09, 15.6, 2.0), .075, (math.pi / 2, 0, math.pi / 2), MM['black'], .003)
    for (x, y) in ((25.2, 9), (25.3, 11)): box((x, y, .5), (.8, 1.4, 1.0), mat('bin3', (.18, .3, .45), .6, var=.25, scale=4, bump=.3), .03)
    for k in range(5): trashbag((R.uniform(20.6, 25.4), R.uniform(4, 30), 0), R.uniform(.25, .4))
    debris_field(23, 18, 5, 26, 120, kinds=('paper', 'paperb', 'can', 'bottle', 'plank'))
    # outros predios do lado norte
    xs = -80
    while xs < -20.5:
        w = min(R.uniform(9, 13), -20.4 - xs); building(xs + w / 2, 14, w, 12, R.randint(2, 4), 0, style=R.randint(0, 6), store=True, broken=.3, lit=0); xs += w + .1
    xs = 38.2
    while xs < 90:
        w = R.uniform(9, 13); building(xs + w / 2, 14, w, 12, R.randint(2, 4), 0, style=R.randint(0, 6), store=True, broken=.3, lit=0); xs += w + .1
    # lado sul: o predio em frente (3 andares, casa de maquinas no telhado) e vizinhos
    building(24, -14, 14, 12, 3, math.pi, style=3, store=True, broken=.3, lit=0)
    box((25.5, -10.8, 12.6), (3.6, 2.6, 2.4), mat('mroom', (.42, .4, .38), .85, var=.25, scale=3, bump=.2), .02, name='mroom')
    box((25.5, -9.47, 12.0), (.9, .06, 1.9), MM['rust'], .01)
    cyl((20.5, -12.5, 12.4), .9, 1.6, mat('tank', (.3, .28, .26), .7, var=.3, bump=.2), 20)
    xs = -80
    while xs < 16.8:
        w = min(R.uniform(9, 13), 16.9 - xs)
        if w < 3: break
        building(xs + w / 2, -14, w, 12, R.randint(2, 4), math.pi, style=R.randint(0, 6), store=True, broken=.3, lit=0); xs += w + .1
    xs = 31.1
    while xs < 90:
        w = R.uniform(9, 13); building(xs + w / 2, -14, w, 12, R.randint(2, 4), math.pi, style=R.randint(0, 6), store=True, broken=.3, lit=0); xs += w + .1
    car((-22, -2.4), .2, (.25, .3, .35), 'sedan', dmg=2); car((30, 2.3), math.pi + .3, (.5, .5, .5), 'suv', dmg=1); car((8, -2.5), -.25, (.15, .15, .17), 'sedan', dmg=3)
    for x in (-30, -6, 16, 40): streetlight((x, R.choice([-5.6, 5.6])), -math.pi / 2, on=False)
    debris_field(0, 0, 150, 9, 380, kinds=('paper', 'paper', 'paperb', 'can', 'rock', 'plank', 'bottle'))
    debris_field(0, 6.4, 150, 2.5, 120, z=.16, kinds=('paper', 'rock', 'plank'))
    # luz: noite; lua fria; brilho laranja do centro ao longe; luz da entrada de emergencia fraca
    sky('night', .55, .5, stars=1.2)
    sun((math.radians(60), 0, math.radians(160)), .4, (.62, .72, 1.0), .02)
    area((0, 0, 24), (0, 0, 0), 140, (.45, .55, .95), 100, 50, 'moonfill')
    area((-90, 0, 14), (0, math.radians(-90), 0), 1200, (1, .5, .25), 40, 30, 'citylight')
    point((0, 6.5, 3.4), 30, (.75, .9, 1), .2, 'entry')
    blib.EXPO['v'] = float(os.environ.get('EXPH', .35))
    cam('hp_wide', (-34, -5.5, 1.8), (2, 14, 9), 22)
    cam('hp_arrive', (-10, -6.5, 1.3), (6, 6, 2.0), 24)
    cam('hp_side', (25.0, 3.0, 1.6), (20.2, 14.5, 1.3), 26)
    cam('hp_exit', (23.2, 12.0, 1.15), (23.6, -14, 8.2), 22)
    cam('hp_look', (23.6, 6.2, 1.5), (21.4, 13.0, 1.45), 30)
    cam('hp_roof', (23.0, 7.5, 1.7), (24.5, -8.5, 12.2), 50)
    cam('hp_cctv', (25.4, 9.0, 4.6), (20.6, 14.2, .6), 17)   # abertura: camera de seguranca sobre a passagem de servico

def int_():
    reset(); into('set'); blib.R.seed(507); MM = M()
    tile = mat('htile', (.62, .64, .62), .18, kind='tile', var=.12, scale=1.6, bump=.04)
    low = mat('hlow', (.42, .55, .5), .5, var=.12, scale=3, bump=.05); up = mat('hup', (.76, .74, .68), .8, var=.12, scale=3, bump=.05)
    ceil = mat('hceil', (.7, .7, .68), .9, var=.08, bump=.03)
    # corredor
    box((0, 0, -.05), (2.6, 24, .1), tile, 0, name='cfloor'); box((0, 0, 3.05), (2.8, 24, .1), ceil, 0)
    for sx in (-1, 1):
        for (y0, y1) in ((-12, -.7), (.7, 12)) if sx > 0 else ((-12, 12),):
            yc, L = (y0 + y1) / 2, y1 - y0
            box((sx * 1.36, yc, .6), (.12, L, 1.2), low, 0); box((sx * 1.36, yc, 2.1), (.12, L, 1.8), up, 0)
            box((sx * 1.28, yc, .95), (.05, L, .06), MM['metal'], .01)
    box((0, 12.06, 1.5), (2.8, .12, 3.0), up, 0); box((0, -12.06, 1.5), (2.8, .12, 3.0), up, 0)
    box((0, -11.98, 1.1), (1.6, .04, 2.2), mat('dbl', (.55, .6, .6), .4, var=.1, bump=0), .01)
    box((1.36, 0, 2.6), (.12, 1.4, .8), up, 0)   # verga da porta da sala
    for y, txt in ((-8.5, 'RAIO-X'), (-4.5, 'UTI'), (4.5, 'LABORATÓRIO'), (8.5, 'ARQUIVO')):
        for sx in (-1, 1):
            if sx > 0 and abs(y) < 3: continue
            int_door(sx * 1.3, y, w=1.1, h=2.15, axis='x', col=mat('hdoor', (.55, .62, .66), .5, var=.1, bump=.02))
            box((sx * 1.27, y, 2.45), (.02, .7, .18), mat('hsignb', (.15, .3, .55), .4), .005)
            label(txt, (sx * 1.25, y, 2.45), .09, (math.pi / 2, 0, -sx * math.pi / 2), mat('hsignt', (.92, .92, .9), .4), .002)
    box((1.27, 0, 2.38), (.02, .9, .18), mat('hsignb', (.15, .3, .55), .4), .005); label('SEGURANÇA', (1.25, 0, 2.38), .09, (math.pi / 2, 0, -math.pi / 2), mat('hsignt', (.92, .92, .9), .4), .002)
    for y in range(-10, 12, 4):
        box((0, y, 2.97), (.4, 1.3, .06), mat('flfix', (.85, .87, .88), .3, var=0, bump=0), .01)
        box((0, y, 2.935), (.3, 1.2, .01), emat('fltube', (.85, .95, 1), 2.5 if y == 2 else .05), 0)
    for y in (-6, 6): box((-1.29, y, 2.55), (.08, .22, .14), mat('embox', (.6, .4, .1), .4), .01); sph((-1.23, y, 2.55), .06, emat('amber', (1, .55, .1), .6), 1)
    # macas, cadeira de rodas, suporte de soro, papeis
    for (y, r) in ((-6.8, .08), (7.4, -.12)):
        box((-.75, y, .75), (.7, 2.0, .1), mat('gurn', (.82, .84, .86), .4, var=.05, bump=0), .03, (0, 0, r))
        box((-.75, y, .82), (.62, 1.9, .06), mat('gsheet', (.78, .82, .85), .9, var=.1, bump=.1), .02, (0, 0, r))
        for dx in (-.28, .28):
            for dy in (-.85, .85): cyl((-.75 + dx, y + dy, .36), .02, .72, MM['metal'], 8)
    cyl((.9, -3.5, .9), .015, 1.8, MM['metal'], 8); sph((.9, -3.5, 1.75), .08, glass('ivbag', (.8, .85, .9)), 1)
    cyl((-.95, 3.6, .45), .3, .05, MM['rubber'], 20, rot=(0, math.pi / 2, 0)); box((-.8, 3.6, .55), (.45, .45, .06), MM['black'], .01)
    pm = mat('paperm', (.75, .73, .68), .8, var=.1, bump=0)
    for k in range(60): plane((R.uniform(-1.2, 1.2), R.uniform(-11.5, 11.5), .012), R.uniform(.2, .3), R.uniform(.28, .34), pm, (0, 0, R.uniform(0, 6)))
    # sala de seguranca
    sw = mat('swall', (.48, .5, .52), .85, var=.12, scale=3, bump=.05)
    box((4.3, 0, -.05), (6.0, 6.0, .1), mat('sfloor', (.32, .33, .34), .6, kind='tile', var=.15, scale=1.3, bump=.05), 0)
    box((4.3, 0, 3.05), (6.2, 6.2, .1), ceil, 0)
    box((7.36, 0, 1.5), (.12, 6.2, 3.0), sw, 0); box((4.3, 3.06, 1.5), (6.2, .12, 3.0), sw, 0); box((4.3, -3.06, 1.5), (6.2, .12, 3.0), sw, 0)
    box((1.445, -1.85, 1.5), (.03, 2.3, 3.0), sw, 0); box((1.445, 1.85, 1.5), (.03, 2.3, 3.0), sw, 0)   # revestimento da sala (sem coincidir com a parede do corredor)
    desk = mat('sdesk', (.3, .3, .32), .5, var=.1, bump=0)
    box((6.75, 0, .74), (1.1, 3.6, .06), desk, .01); box((6.75, 0, .37), (1.0, 3.5, .7), mat('sdeskb', (.22, .22, .24), .6, var=.1, bump=0), .01)
    scr = mat('scrdark', (.015, .02, .025), .08, var=0, bump=0)
    box((6.85, -.6, 1.12), (.08, .62, .42), MM['black'], .01); box((6.8, -.6, 1.12), (.01, .56, .36), scr, 0, name='monitor')   # tela: x 6.795, y -.88..-.32, z .94..1.30
    box((6.9, -.6, .86), (.18, .1, .2), MM['black'], .01)
    box((6.45, -.6, .78), (.18, .5, .03), mat('kbd', (.1, .1, .11), .5), .005, (0, 0, 0))
    box((6.75, .5, .97), (.45, .2, .45), mat('tower', (.75, .74, .7), .5, var=.05, bump=0), .01)
    for i in range(3):
        for j in range(2): box((7.25, -1.2 + i * .9, 1.75 + j * .55), (.12, .8, .5), MM['black'], .01); box((7.18, -1.2 + i * .9, 1.75 + j * .55), (.01, .7, .4), scr, 0)
    box((6.3, 1.4, .17), (.35, .24, .2), mat('batt', (.12, .12, .13), .5, var=.1, bump=0), .01)
    for dx in (-.1, .1): cyl((6.3 + dx, 1.4, .3), .025, .05, mat('term', (.7, .5, .2), .3, metal=.8), 8)
    for k in range(4): box((2.0 + k * .62, 2.75, .7), (.55, .55, 1.4), mat('cabn', (.5, .52, .5), .5, metal=.3, var=.1, bump=0), .01)
    desk_drawer(3.6, -2.4, math.pi, open_=.32)
    dwi = mat('drawin', (.26, .18, .12), .6, kind='wood', var=.2, scale=1)   # corpo da gaveta aberta (fundo, lados, traseira)
    box((3.2, -1.92, .505), (.42, .30, .02), dwi, .002, name='drw_bot')
    for sx in (2.998, 3.402): box((sx, -1.92, .575), (.02, .30, .12), dwi, .002)
    box((3.2, -2.065, .575), (.42, .02, .12), dwi, .002)
    chair(5.5, 1.6, -math.pi / 2 - .7)
    for k in range(40): plane((R.uniform(1.6, 7.0), R.uniform(-2.8, 2.8), .012), R.uniform(.2, .3), R.uniform(.28, .34), pm, (0, 0, R.uniform(0, 6)))
    box((4.3, 3.0, 1.8), (1.6, .02, 1.0), mat('cork', (.5, .38, .25), .9, var=.3, scale=6, bump=.3), 0)
    for k in range(6): box((3.7 + k * .22, 2.98, 1.7 + (k % 2) * .25), (.18, .01, .24), pm, 0)
    # janela alta (luar) na sala, luz de emergencia fraca no corredor, preenchimento
    hole_w = box((5.5, 3.06, 2.4), (1.4, .3, .6), None, 0, name='cutw'); hidden(hole_w)
    area((5.5, 3.6, 2.4), (math.radians(90), 0, 0), 60, (.55, .65, 1.0), 1.4, .6, 'moon')
    area((4.3, 0, 2.95), (0, 0, 0), 18, (.6, .7, .9), 5, 5, 'sfill')
    area((0, 0, 2.95), (0, 0, 0), 14, (.6, .7, .9), 2.2, 22, 'cfill')
    point((0, 2, 2.7), 25, (.85, .95, 1), .3, 'flicker')
    for y in (-6, 6): point((-1.1, y, 2.5), 6, (1, .55, .15), .1, 'amberpt')
    sky('night', .1, .5)
    blib.EXPO['v'] = float(os.environ.get('EXPHI', 1.1))
    cam('hc_corr', (0, -11, 1.6), (0, 12, 1.25), 24)
    cam('hc_run', (.4, 11.2, 1.5), (0, -11, 1.2), 24)
    cam('hs_wide', (2.0, -2.6, 1.9), (6.6, 2.0, 1.0), 20)
    cam('hs_desk', (4.5, .8, 1.7), (6.8, -.55, 1.1), 26)
    cam('hs_drawer', (3.15, -1.2, 1.6), (3.2, -1.97, .5), 30)
    cam('hs_face', (6.4, -.45, 1.45), (4.6, -.45, 1.55), 30)
    cam('hc_cctv', (.8, 11.75, 2.62), (-.1, -3.0, -3.0), 14)   # abertura: camera de seguranca no teto do corredor

SETS = {'ext': ext, 'int': int_}
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    pv = 'pv' in a; names = [x for x in a if x in SETS] or list(SETS); only = [x for x in a if x != 'pv' and x not in SETS] or None
    for nm in names:
        blib.CAMS.clear(); blib.MATS.clear(); blib.LEAFSRC.clear(); blib.__dict__.pop('_M', None)
        SETS[nm]()
        if pv: render_all(only, samples=12, scale=25)
        else: render_all(only, samples=32)
