# DISTRITO COMERCIAL ANTIGO: rua principal ao longo de X (y=0) com lojas abandonadas, pichacoes pedindo ajuda,
# carros destruidos; a ESTACAO DE RADIO no lado sul (x 20..33, frente em y=-8) com torre de antena no telhado;
# o BECO a leste da radio (x 34.5..40.5, de y=-8 ate -42) com a porta lateral e o CAMINHAO DE ENTREGAS;
# o predio de telhado plano no lado norte (x -4..10) onde aparece a criatura. O centro da cidade fica a oeste (-X).
# Variantes: 'day' (tarde) e 'dusk' (anoitecer, luzes de emergencia).
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
from ep2lib import *
from set_city import building
from furn import backpack
import blib

RX0, RX1, RYF, RYB, RH = 20., 33., -8., -22., 8.2     # radio: x, frente, fundo, altura
AX0, AX1 = 34.5, 40.5                                   # beco

def build(variant='day'):
    reset(); into('set'); blib.R.seed(83); MM = M()
    box((0, 0, -.06), (900, 900, .1), MM['concd'], 0, name='ground')
    road(0, 0, 260, 9)
    # ---------------- lado norte: lojas antigas (2-3 andares)
    xs = -70; k = 0
    while xs < 80:
        if -4.5 < xs < 10:   # predio do telhado (criatura): telhado plano com caixa d'agua e maquinas
            building(3.0, 14.0, 14, 12, 3, 0, style=5, store=True, broken=.35, lit=0); xs = 10.2; k += 1
            for (x, y) in ((0, 17), (6, 16)): box((x, y, 11.6), (1.6, 1.2, 1.0), MM['metal'], .03, name='ac')
            cyl((-1.5, 19, 12.6), 1.1, 2.0, mat('tank', (.3, .28, .26), .7, var=.3, bump=.2), 20)
            for px in (-2.5, -.5): box((px, 19, 11.6), (.12, .12, 1.0), MM['rust'], 0)
            continue
        w = R.uniform(8, 13); fl = R.randint(2, 3)
        if xs < -4.0 < xs + w + 2.5: w = -4.0 - xs
        building(xs + w / 2, 14, w, 12, fl, 0, style=k + 1, store=True, broken=.35, lit=0, fire_escape=k % 4 == 2); xs += w + R.uniform(0, .3); k += 1
    # pichacoes e cartazes nas fachadas do lado norte (frente em y ~ 8.4)
    GR = [('SOCORRO', -38, 1.7, .9, (.8, .12, .07)), ('ESTAMOS VIVOS', -22, 2.1, .55, (.12, .25, .7)), ('PRECISAMOS DE ÁGUA', 14, 1.9, .42, (.85, .2, .08)),
          ('SOCORRO', 30, 2.3, .8, (.85, .85, .8)), ('NÃO ENTRE', -55, 1.5, .5, (.8, .12, .07)), ('3 PESSOAS AQUI', 47, 2.0, .42, (.15, .15, .15)), ('AJUDA', 62, 2.2, .7, (.8, .5, .05))]
    for txt, x, z, sz, col in GR: graffiti(txt, (x, 7.915, z), sz, (math.pi / 2, 0, 0), col)
    paper = mat('flyer', (.88, .86, .8), .8, var=.2, bump=0)
    for k in range(26):   # cartazes de desaparecidos colados
        x = R.uniform(-60, 70); z = R.uniform(1.2, 2.1)
        box((x, 7.92, z), (.32, .006, .42), paper, 0, (0, R.uniform(-.15, .15), 0))
        box((x, 7.914, z + .06), (.18, .004, .16), mat('photo', (.35, .3, .28), .7, var=.3, bump=0), 0)
    # ---------------- lado sul: lojas + estacao de radio + beco
    xs = -70; k = 0; SB = []
    while xs < RX0 - .3:
        w = min(R.uniform(8, 13), RX0 - .2 - xs)
        if w < 3: break
        yy = -14 - R.uniform(0, .6); SB.append((xs + w / 2, yy + 6, w))
        building(xs + w / 2, yy, w, 12, R.randint(2, 3), math.pi, style=k + 3, store=True, broken=.35, lit=0, fire_escape=k % 3 == 1); xs += w + .1; k += 1
    # estacao de radio: predio de concreto claro, 2 andares, letreiro, porta de vidro, janela do estudio, torre
    rw = mat('radw', (.62, .6, .56), .8, var=.18, scale=2, bump=.15); rt = mat('radt', (.12, .2, .32), .5, var=.1, bump=0)
    box(((RX0 + RX1) / 2, (RYF + RYB) / 2, RH / 2), (RX1 - RX0, RYB - RYF if RYB > RYF else RYF - RYB, RH), rw, .01, name='radio')
    F = (math.pi / 2, 0, math.pi)
    box(((RX0 + RX1) / 2, RYF + .1, RH - .2), (RX1 - RX0 + .3, .3, .4), rt, .01)
    box(((RX0 + RX1) / 2, RYF + .12, 3.6), (RX1 - RX0 - 1, .25, .9), rt, .01, name='rsignb')
    label('RÁDIO CIDADE 98.7 FM', ((RX0 + RX1) / 2, RYF + .26, 3.6), .55, F, mat('rsign', (.92, .9, .85), .4, var=0, bump=0), .03)
    for k in range(5):   # janelas do segundo andar
        window(RX0 + 1.5 + k * 2.5, RYF + .02, 5.9, 1.4, 1.5, math.pi, broken=k == 3)
    # porta de entrada (fechada no cenario; abre na animacao) + vitrines escuras
    box((24.5, RYF + .02, 1.15), (1.1, .1, 2.3), mat('rdoor', (.2, .22, .25), .4, metal=.5, var=.08, bump=0), .01, name='rdoor')
    box((24.5, RYF + .08, 1.4), (.8, .02, 1.3), glass('rdglass', (.5, .55, .6), rough=.05), 0)
    box((24.05, RYF + .1, 1.1), (.04, .06, .35), MM['chrome'], .01)
    box((24.5, RYF + .7, .08), (2.2, 1.2, .16), MM['conc'], .02)
    for px in (21.9, 28.6):
        box((px, RYF + .03, 1.6), (2.4, .04, 1.8), MM['trimd'], .01); box((px, RYF + .07, 1.6), (2.2, .02, 1.6), window_pane('rpane'), 0)
        box((px, RYF + .09, 1.6), (.06, .03, 1.6), MM['trimd'], 0)
    box((24.5, RYF + .4, 2.55), (1.8, .8, .1), rt, .02)
    label('NO AR', (28.6, RYF + .1, 2.6), .22, F, emat('onair', (1, .3, .15), .3), .01)
    antenna_tower(30.0, -18.0, RH, 16)
    for (x, y) in ((22, -12), (26, -19)): box((x, y, RH + .5), (1.5, 1.2, 1.0), MM['metal'], .03)
    box((23, -16, RH + .5), (1.4, 1.0, 1.0), MM["metal"], .03, name="ac")   # maquina de ar no telhado
    # porta lateral da radio (no beco) e muro do outro lado do beco
    box((RX1 + .02, -15.0, 1.1), (.08, 1.0, 2.2), mat('sdoor', (.45, .48, .45), .5, metal=.3, var=.2, scale=3, bump=.2), .01, name='sdoor')
    box((RX1 + .03, -15.0, 2.35), (.1, 1.2, .1), MM['trimd'], .01)
    box((RX1 + .1, -15.0, 2.6), (.3, .5, .2), MM['black'], .02)
    sph((RX1 + .28, -15.0, 2.55), .06, emat('slamp', (1, .8, .5), 0.1 if variant == 'day' else 6), 1)
    building(AX1 + 6, -22, 28, 12, 3, -math.pi / 2, style=3, store=False, broken=.2, lit=0)        # predio do outro lado do beco (fachada para o beco)
    box(((AX0 + AX1) / 2, (RYF + -42) / 2, -.01), (AX1 - AX0, 34, .04), mat('alley', (.2, .2, .21), .9, var=.35, scale=2, bump=.3), 0, name='alleyfl')
    box((RX0 + (RX1 - RX0) / 2, -29, 1.4), (RX1 - RX0 + 1, .3, 2.8), MM['brick'], .01, name='backwall')
    box_truck((37.2, -27.0), -math.pi / 2)
    for (x, y) in ((35.4, -20), (35.3, -21.2)): box((x, y, .45), (.7, 1.0, .9), mat('bin', (.15, .25, .18), .6, var=.25, scale=4, bump=.3), .03)
    for (x, y) in ((35.2, -11.5), (39.8, -36)): trashbag((x, y, 0), .38)
    for k in range(6): box((35.0 + R.uniform(0, .5), -32 + k * .5, .25), (.5, .4, .5), mat('cardb', (.55, .42, .26), .85, var=.3, scale=6, bump=.2), .01, (0, 0, R.uniform(-.3, .3)))
    debris_field((AX0 + AX1) / 2, -25, 5, 30, 90, kinds=('paper', 'paperb', 'can', 'bottle', 'plank'))
    for z in (2.5, 5.5): box((RX1 + .06, -22, z), (.08, 12, .08), MM['rust'], 0)          # canos na parede
    # ---------------- carros destruidos, lixo, postes
    car((-12, -2.2), .15, (.45, .45, .48), 'sedan', dmg=2, open_door=True)
    car((-7, 2.4), math.pi + .4, (.08, .08, .08), 'sedan', dmg=3)
    car((-30, 1.8), math.pi - .2, (.6, .55, .45), 'suv', dmg=1)
    car((18, -2.6), .5, (.2, .25, .35), 'suv', dmg=2)
    car((44, 1.2), math.pi + .9, (.5, .1, .08), 'sedan', dmg=3)
    car((-48, -2.5), 1.0, (.25, .3, .2), 'sedan', dmg=1)
    for x in (-40, -14, 12, 38, 60): streetlight((x, R.choice([-5.6, 5.6])), -math.pi / 2, on=False)
    for x in (-25, -2, 22, 50): trashcan((x, R.choice([-6, 6])), fallen=True)
    for x in range(-60, 70, 6): trashbag((x + R.uniform(-2, 2), R.choice([-6.6, 6.6]), 0), R.uniform(.25, .4))
    debris_field(0, 0, 150, 9, 420, kinds=('paper', 'paper', 'paperb', 'can', 'rock', 'plank', 'bottle'))
    debris_field(0, -6.4, 150, 2.5, 160, z=.16, kinds=('paper', 'rock', 'plank', 'paperb'))
    debris_field(0, 6.4, 150, 2.5, 160, z=.16, kinds=('paper', 'rock', 'plank', 'paperb'))
    backpack((-8, 6.8), 1.0, (.3, .3, .35), True, True)
    # centro da cidade ao longe (oeste): torres altas
    for k in range(60):
        y = R.uniform(-160, 160); x = -320 - R.uniform(0, 260); cen = math.exp(-(y / 80) ** 2); h = R.uniform(25, 60) + cen * R.uniform(40, 150)
        box((x, y, h / 2), (R.uniform(12, 24), R.uniform(12, 24), h), mat('twr%d' % (k % 3), [(.1, .105, .12), (.13, .125, .12), (.09, .1, .11)][k % 3], .5, var=.15, bump=0), 0)
        for j in range(int(h / 8)):
            if R.random() < .12: box((x + 8, y + R.uniform(-5, 5), R.uniform(4, h - 4)), (.2, 1.6, 1.0), emat('wl', (1, .75, .45), 2.5), 0)
    box((-380, 5, 130), (26, 26, 260), mat('twrC', (.1, .11, .13), .3, var=.1, bump=0), 0); sph((-380, 5, 262), 1.5, emat('red', (1, .05, .02), 40))
    # luz
    if variant == 'day':
        sky('day', .2, .6, elev=24, rotz=230)
        sun((math.radians(64), 0, math.radians(-25)), 1.7, (1, .88, .72), .03)
        blib.EXPO['v'] = -.5
        cam('dst_wide', (-42, 2.0, 1.8), (40, -1, 4.5), 22)
        cam('dst_track', (-24, -2.2, 1.5), (-24, 8, 2.2), 22)
        cam('dst_wall', (-38.5, 3.2, 1.55), (-38.5, 8, 1.75), 26)
        cam('rad_ext', (24.5, 6.2, 1.5), (26.5, -9, 5.6), 20)
        cam('rad_door', (23.2, -3.4, 1.6), (24.9, -8.1, 1.4), 30)
        cam('alley_wide', (37.6, -8.6, 1.75), (37.4, -30, 1.3), 24)
        cam('alley_hide', (39.9, -33.8, .95), (36.2, -16.5, 1.25), 22)
        cam('alley_under', (39.9, -27.4, .26), (34.5, -18.5, .32), 22)
        cam('alley_door', (39.6, -13.0, 1.5), (34.4, -15.6, 1.25), 26)
    else:
        if variant == 'night':   # ep3: logo depois do anoitecer (hora azul): o caminhao na rua em frente ao predio da criatura
            box_truck((13.0, -1.6), 0, (.78, .8, .78), (.7, .72, .74), 'TRANSPORTES SOUZA')
            sky('blue', float(os.environ.get('SKYS', .55)), .7, elev=-2, rotz=270, stars=.6)
            sun((math.radians(94), 0, math.radians(-90)), .5, (1, .45, .25), .05)
            area((0, -2, 18), (0, 0, 0), float(os.environ.get('FILLD', 70)), (.5, .58, 1.0), 70, 40, 'skyfill')
            area((-60, 0, 10), (0, math.radians(-90), 0), 600, (1, .5, .25), 30, 30, 'citylight')   # brilho do centro (oeste)
            blib.EXPO['v'] = float(os.environ.get('EXPD', -.75))
        else:
            sky('dusk', float(os.environ.get('SKYS', .5)), .8, elev=1.5, rotz=float(os.environ.get('SROT', 270)))
            sun((math.radians(87), 0, math.radians(-90)), float(os.environ.get('SUNS', 2.2)), (1, .42, .18), .05)
            area((0, -2, 16), (0, 0, 0), float(os.environ.get('FILLD', 40)), (.45, .5, .9), 60, 30, 'skyfill')
            blib.EXPO['v'] = float(os.environ.get('EXPD', -.75))
        # luzes de emergencia nas fachadas (acesas fracas; o 2D faz piscar): posicoes salvas para o motor
        BEA = [(x, 7.86, 3.7) for x in (-47, -31, -13, 7.5, 19, 37, 55)] + [(bx + R.uniform(-2, 2), by + .14, 3.5) for (bx, by, bw) in SB if bw > 6][::2]
        BEA += [(RX0 + 2, RYF + .14, 6.9), (RX1 - 2, RYF + .14, 6.9), (-2.2, 7.86, 9.2)]
        for (bx, by, bz) in BEA:
            box((bx, by, bz), (.32, .14, .2), MM['black'], .02)
            sph((bx, by + (-.09 if by > 0 else .09), bz), .07, emat('beacon', (1, .55, .12), 6), 1)
        import json; os.makedirs(blib.OUT, exist_ok=True); json.dump([[round(v, 3) for v in b] for b in BEA], open(os.path.join(blib.OUT, 'beacons_dusk.json'), 'w'))
        if variant == 'night':
            cam('n1_wide', (24, -6.2, 2.6), (4, 9, 8), 22)                   # abertura: o caminhao, o predio, o telhado
            cam('n1_hide', (12.5, -7.2, 1.2), (7.44, 1.44, 3.14), 24)          # atras dos dois, olhando o telhado
            cam('n1_faces', (5.6, -.6, 1.05), (9.2, -3.6, .95), 30)          # os rostos espiando pela traseira do caminhao
            cam('n1_roof', (5.0, -6.0, 1.6), (2.4, 8.4, 13.2), 50)
            cam('n1_up', (4.0, -2.5, 1.1), (2.0, 9.6, 12.8), 20)
            cam('n1_exit', (-3.0, -5.6, 1.4), (22, -4.4, 1.6), 24)           # saindo do esconderijo pela calcada
            return
        cam('dsk_street', (-22, -1.2, 1.6), (30, 1.5, 3.2), 22)
        cam('dsk_up', (4.0, -2.5, 1.1), (2.0, 9.6, 12.8), 20)
        cam('dsk_roof', (5.0, -6.0, 1.6), (2.4, 8.4, 13.2), 50)
        cam('dsk_two', (4.6, 5.2, .55), (3.6, -6.0, 2.9), 24)
        cam('dsk_city', (-34, -.8, 1.7), (-400, 6, 40), 30)
        cam('dsk_alley', (37.6, -8.6, 1.75), (37.4, -30, 1.3), 24)

SETS = {'district': lambda: build('day'), 'dusk': lambda: build('dusk'), 'night': lambda: build('night')}

if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    pv = 'pv' in a; names = [x for x in a if x != 'pv' and x in SETS] or list(SETS)
    only = [x for x in a if x != 'pv' and x not in SETS] or None
    for nm in names:
        blib.CAMS.clear(); blib.MATS.clear(); blib.LEAFSRC.clear(); blib.__dict__.pop('_M', None)
        SETS[nm]()
        if pv: render_all(only, samples=12, scale=25)
        else: render_all(only, samples=32)
