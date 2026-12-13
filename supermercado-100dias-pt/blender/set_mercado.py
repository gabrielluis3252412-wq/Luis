# MERCADO DO SEU ZE por dentro, no estilo toon (cores chapadas, contorno preto, luz clara).
# Planta (metros): loja x -12..12, y 0..20 (frente de vidro em y=0, fundo em y=20), pe-direito 4,2.
#  - frente: portas automaticas em x -1.5..1.5, vitrines dos dois lados (estacionamento la fora, y<0)
#  - caixas perto da frente (y 2.6..3.4): tres caixas em x -9..-2; o do Seu Ze (com o radinho) em x=-3
#  - corredor central x -1.6..1.6 da porta ao fundo; gondolas em x = -9.6, -6.4, -3.2 | 3.2, 6.4, 9.6 (y 6..15)
#  - fundo: geladeiras de laticinios, letreiro MERCADO DO SEU ZE, porta DEPOSITO (x=8) e FUNCIONARIOS (x=-9)
#  - parede direita: hortifruti (caixotes de frutas); esquerda: pet (sacos de racao) e camping
# Uso: /opt/zv/bin/python blender/set_mercado.py [-- cam1 cam2 ...] (variante via MK=normal|barricada)
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toon import *
import blib

ARGV = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
VAR = os.environ.get('MK', 'normal')
RES = tuple(int(v) for v in os.environ.get('RES', '2112x1188').split('x'))
blib.R.seed(7); R = blib.R

s = reset_toon(RES, samples=int(os.environ.get('SAMP', 24)), look=os.environ.get('LOOK', 'Medium High Contrast'))
TEXVAR['v'] = float(os.environ.get('TEXV', .07))
into('set')
# ---------------- paleta ----------------
# cores vivas, como nas referencias (caixa: parede verde em cima e laranja embaixo, teto creme; escritorio: piso azul forte)
C = dict(floorA=(.97, .93, .80), floorB=(.16, .44, .9), wall=(.36, .7, .32), band=(.97, .56, .14), band2=(1, .84, .2), ceil=(.97, .9, .72),
         shelf=(.97, .96, .93), shelfB=(.88, .2, .2), tag=(1, .86, .2), counter=(1, .74, .12), belt=(.12, .12, .14), frame=(.96, .96, .94),
         logo=(.86, .16, .16), lintel=(.97, .94, .86))
PROD = [(.92, .22, .2), (1, .74, .12), (.18, .52, .9), (.25, .72, .35), (1, .5, .14), (.62, .32, .78), (.98, .96, .9), (.16, .72, .74),
        (.95, .42, .62), (.55, .33, .2), (.98, .88, .55), (.3, .3, .78)]
PM = [tmat('p%d' % i, c, .55, .35) for i, c in enumerate(PROD)]
LBL = tmat('plbl', (.99, .98, .95), .6)
floor = tmat('floor', C['floorA'], .42, .35, col2=C['floorB'], pattern='checker', scale=.83)
wall = tmat('wall', C['wall'], .9); band = tmat('band', C['band'], .7); band2 = tmat('band2', C['band2'], .7)
ceil = tmat('ceil', C['ceil'], .95); shelfm = tmat('shelf', C['shelf'], .5, .4); shelfB = tmat('shelfB', C['shelfB'], .6)
tagm = tmat('tag', C['tag'], .6); dark = tmat('dark', (.16, .17, .2), .6); white = tmat('white', (.97, .97, .97), .6)
glassm = tmat('glass', (.72, .88, .95), .05, .5); lintelm = tmat('lintel', C['lintel'], .9)
glassm.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .28   # vidro das portas transparente (ve-se quem esta la fora)

# ---------------- casca da loja ----------------
box((0, 10, -.05), (26, 22, .1), floor, 0, name='floor')
box((0, 10, 4.25), (26, 22, .1), ceil, 0, name='ceil')
# paredes: fundo, lados (com faixa verde embaixo e amarela fina)
for (cx, cy, sx, sy) in ((0, 20.05, 24.2, .1), (-12.05, 10, .1, 20.2), (12.05, 10, .1, 20.2)):
    box((cx, cy, 2.1), (sx, sy, 4.2), wall, 0, name='wall')
    box((cx, cy - (.02 if sy < 1 else 0) * 1, .55), (sx + (.0 if sy < 1 else .04), sy + (.04 if sy < 1 else 0), 1.1), band, 0, name='band')
    box((cx, cy, 1.14), (sx + (.0 if sy < 1 else .05), sy + (.05 if sy < 1 else 0), .08), band2, 0, name='band2')
# forro: grade de placas (faixas finas) e luminarias
into('noline')
gm = tmat('grid', (.55, .47, .35), .8)
for x in range(-12, 13, 2): box((x, 10, 4.19), (.05, 20, .02), gm, 0, name='cg')
for y in range(0, 21, 2): box((0, y, 4.19), (24, .05, .02), gm, 0, name='cg')
lp = temit('lamp', (1, .99, .95), 3.0)
for x in (-8, -4, 0, 4, 8):
    for y in (3, 7, 11, 15, 18.5):
        box((x, y, 4.17), (1.2, .6, .03), lp, 0, name='lamp')
into('set')
for x in (-8, -4, 0, 4, 8):
    for y in (3, 7, 11, 15, 18.5):
        area((x, y, 4.0), (0, 0, 0), float(os.environ.get('AL', 38)), (1, .95, .86), 1.6, .9, 'al')

# ---------------- frente: vidro, portas, estacionamento ----------------
FR = tmat('frame', C['frame'], .4, .5)
def front_panel(x0, x1):
    box(((x0 + x1) / 2, 0, .2), (x1 - x0, .25, .4), band, 0, name='sill')
    box(((x0 + x1) / 2, 0, 3.4), (x1 - x0, .25, 1.6), wall, 0, name='lintel')
    n = max(1, round((x1 - x0) / 2.2))
    for k in range(n + 1):
        x = x0 + (x1 - x0) * k / n; box((x, 0, 1.5), (.12, .2, 2.6), FR, 0, name='mullion')
    box(((x0 + x1) / 2, 0, 2.6), (x1 - x0, .16, .1), FR, 0, name='transom')
front_panel(-12, -1.6); front_panel(1.6, 12)
box((0, 0, 3.4), (3.2, .25, 1.6), wall, 0, name='lintel'); box((0, -.05, 3.1), (3.4, .3, .14), band, 0, name='doorbar')
for sx in (-1.6, 1.6): box((sx, 0, 1.5), (.16, .3, 3.0), FR, 0, name='doorpost')
# portas automaticas (abertas um pouco: vidro + caixilho)
for sx, off in ((-1, -.55), (1, .55)):
    x = sx * .8 + off * (VAR in ('normal', 'resgate'))
    box((x, .06, 1.3), (1.5, .03, 2.5), glassm, 0, name='door')
    for dx in (-.73, .73): box((x + dx, .06, 1.3), (.06, .07, 2.5), FR, 0, name='dfr')
    box((x, .06, 2.53), (1.5, .07, .06), FR, 0, name='dfr'); box((x, .06, .07), (1.5, .07, .1), FR, 0, name='dfr')
# letreiro sobre a porta (dentro): ENTRADA / SAIDA
text3d('BEM-VINDO!', (0, .2, 3.45), .36, (math.pi / 2, 0, math.pi), band2, .02, name='welcome')
# estacionamento
into('out')
box((0, -30, -.06), (120, 60, .1), tmat('asph', (.42, .45, .5), .9), 0, name='lot')
box((0, -1.6, .06), (30, 3.0, .12), tmat('walk', (.8, .8, .78), .9), 0, name='sidewalk')
for x in range(-20, 21, 3): box((x, -8, .005), (.12, 5, .01), white, 0, name='pline')
CARS = [(-9, -8, (.2, .5, .9)), (-3, -8, (.95, .8, .2)), (6, -8, (.9, .3, .3)), (12, -8.3, (.95, .95, .95)), (-15, -14, (.3, .75, .5)), (3, -15, (.6, .4, .8))]
def toon_car(x, y, col, rot=0):
    cm = tmat('car%.2f' % sum(col), col, .35, .5); gl = tmat('cglass', (.35, .45, .55), .2, .6); tire = tmat('tire', (.1, .1, .12), .8)
    c, s_ = math.cos(rot), math.sin(rot); P = lambda dx, dy, dz: (x + dx * c - dy * s_, y + dx * s_ + dy * c, dz)
    rbox(P(0, 0, .6), (1.8, 4.2, .7), cm, .12, (0, 0, rot), 'cbody'); rbox(P(0, -.2, 1.15), (1.6, 2.2, .55), cm, .12, (0, 0, rot), 'ccab')
    box(P(0, -.2, 1.17), (1.64, 2.0, .38), gl, 0, (0, 0, rot), 'cwin')
    for dx in (-.85, .85):
        for dy in (-1.3, 1.3): cyl(P(dx, dy, .35), .35, .25, tire, 16, (0, math.pi / 2, rot), name='tire')
for x, y, col in (CARS if VAR != 'resgate' else []): toon_car(x, y, col, R.uniform(-.05, .05))
def tree(x, y, h=4.0):
    cyl((x, y, h * .35), .18, h * .7, tmat('trunk', (.5, .33, .2), .9), 10, name='trunk')
    for dz, r in ((h * .75, 1.5), (h * .95, 1.1)): sph((x, y, dz), r, tmat('leaf', (.32, .72, .3), .9), 2, name='leaf')
for x in (-22, -12, 14, 24): tree(x, -20, 4.5)
for x in (-18, 18): cyl((x, -5, 2.5), .08, 5, tmat('pole', (.5, .52, .55), .6), 8, name='pole'); box((x, -5, 5), (.6, .25, .12), tmat('pole', (.5, .52, .55), .6), 0)
# predios baixos ao fundo
for k in range(9):
    x = -40 + k * 10; h = R.uniform(5, 11); col = R.choice([(.98, .85, .6), (.7, .85, .95), (.95, .7, .6), (.8, .9, .75), (.9, .88, .95)])
    rbox((x, -45, h / 2), (9, 6, h), tmat('bld%d' % k, col, .9), .05, name='bld')
    for wx in range(-3, 4, 2):
        for wz in range(2, int(h) - 1, 3): box((x + wx, -41.95, wz), (1.0, .05, 1.2), tmat('bwin', (.55, .7, .85), .3), 0)
into('set')

# ---------------- caixas (checkouts) ----------------
def checkout(x, y, ze=False):
    rbox((x, y, .45), (2.2, .75, .9), tmat('ck', C['counter'], .6), .03, name='ckbody')
    box((x, y, .91), (2.3, .8, .04), tmat('cktop', (.85, .86, .88), .4, .4), 0, name='cktop')
    box((x - .25, y, .94), (1.5, .55, .03), tmat('belt', C['belt'], .7), 0, name='belt')
    # caixa registradora e tela
    rbox((x + .75, y + .05, 1.05), (.42, .38, .25), dark, .02, name='reg'); box((x + .75, y - .08, 1.32), (.36, .04, .26), tmat('scr', (.3, .8, .9), .3, emit=.6), 0, name='scr')
    box((x + .75, y - .06, 1.2), (.06, .04, .2), dark, 0)
    # plaquinha com o numero do caixa
    cyl((x - 1.0, y, 1.5), .025, 1.2, dark, 8, name='ckpole'); rbox((x - 1.0, y, 2.35), (.45, .06, .45), band2, .02, name='cknum')
    if ze:   # radinho do Seu Ze
        rbox((x + .2, y + .2, 1.06), (.36, .16, .22), tmat('radio', (.85, .3, .25), .5), .03, name='radio')
        cyl((x + .1, y + .12, 1.06), .07, .02, dark, 16, (math.pi / 2, 0, 0), name='spk'); cyl((x + .36, y + .2, 1.3), .008, .4, dark, 6, (0, .3, 0), name='ant')
for i, x in enumerate((-9, -6, -3)):
    checkout(x, 3.0, ze=(x == -3))
    text3d(str(i + 1), (x - 1.0, 2.96, 2.35), .3, (math.pi / 2, 0, 0), dark, .01, name='ckn')
# lousa "COMIDA POR DIA" na parede da esquerda perto da frente
rbox((-11.9, 5.5, 2.1), (.08, 2.2, 1.3), tmat('board', (.16, .3, .24), .9), .02, (0, 0, 0), 'lousa')
box((-11.88, 5.5, 2.1), (.1, 2.35, 1.45), tmat('wood', (.7, .5, .3), .8), 0, name='lousaFr')
# carrinhos de compra perto da entrada
def cart(x, y, rot=0, col=(.92, .25, .22)):
    cm = tmat('cart', col, .5, .4); mm = tmat('cartm', (.75, .77, .8), .35, .6, metal=.3)
    c, s_ = math.cos(rot), math.sin(rot); P = lambda dx, dy, dz: (x + dx * c - dy * s_, y + dx * s_ + dy * c, dz)
    rbox(P(0, 0, .75), (.55, .85, .45), cm, .03, (0, 0, rot), 'cbask'); box(P(0, .46, 1.05), (.55, .04, .04), cm, 0, (0, 0, rot))
    for dx in (-.22, .22):
        for dy in (-.35, .35): cyl(P(dx, dy, .28), .02, .5, mm, 6, name='cleg'); cyl(P(dx, dy, .06), .055, .04, dark, 10, (math.pi / 2, 0, rot), name='cwh')
for k in range(4): cart(5.2 + k * .22, 2.0, 0, (.92, .25, .22))
cart(7.0, 2.4, .2, (.2, .55, .9))

# ---------------- gondolas cheias de produtos ----------------
@thin
def product(x, y, z, sd, kind, col, h):
    if kind == 0:   # caixa (cereal, biscoito): frente colorida + faixa branca
        w = R.uniform(.16, .22); d = .2
        box((x, y, z + h / 2), (w, d, h), col, 0, name='pbox'); box((x, y - sd * (d / 2 + .002), z + h * .62), (w * .8, .004, h * .26), LBL, 0, name='plbl')
    elif kind == 1:   # lata
        r = .05; cyl((x, y, z + h / 2), r, h, col, 14, name='pcan'); cyl((x, y, z + h * .5), r + .003, h * .4, LBL, 14, name='pcl')
    elif kind == 2:   # garrafa
        cyl((x, y, z + h * .35), .055, h * .7, col, 12, name='pbt'); cyl((x, y, z + h * .82), .025, h * .3, white, 8, name='pbn')
    else:   # pacote (arroz, feijao)
        rbox((x, y, z + h / 2), (.2, .14, h), col, .03, name='ppk'); box((x, y - sd * .072, z + h * .5), (.15, .004, h * .3), LBL, 0, name='plbl')
def gondola(x, y0, y1, h=1.7, theme=0, fill=1.0, seed=0):
    R.seed(500 + seed); L = y1 - y0; yc = (y0 + y1) / 2
    box((x, yc, h / 2), (.06, L, h), shelfm, 0, name='gback')
    rbox((x, yc, .07), (1.0, L, .14), shelfB, .01, name='gbase')
    for e in (y0, y1): box((x, e, h / 2), (1.0, .05, h), shelfm, 0, name='gend')
    rbox((x, yc, h + .05), (1.04, L + .04, .1), shelfB, .01, name='gtop')
    levels = [.14, .55, .95, 1.33]
    for sd in (-1, 1):
        for li, z in enumerate(levels):
            box((x + sd * .26, yc, z), (.48, L, .03), shelfm, 0, name='gsh')
            box((x + sd * .5, yc, z + .01), (.01, L, .06), tagm, 0, name='gtag')
            # produtos em blocos da mesma cor (como num mercado de verdade), um tipo por prateleira
            kind = (theme + li) % 4; yy = y0 + .12
            while yy < y1 - .12:
                col = PM[R.randrange(len(PM))]; nrun = R.randint(3, 7); hh = {0: R.uniform(.26, .32), 1: .13, 2: .3, 3: .22}[kind]
                for k in range(nrun):
                    if yy > y1 - .12: break
                    if R.random() < fill:
                        product(x + sd * R.uniform(.2, .26), yy, z + .015, sd, kind, col, hh)
                        if kind == 1 and R.random() < .8: product(x + sd * .2, yy, z + .015 + hh, sd, 1, col, hh)   # latas empilhadas
                    yy += {0: .22, 1: .115, 2: .13, 3: .23}[kind]
                yy += .03
GX = (-9.6, -6.4, -3.2, 3.2, 6.4, 9.6)
FILL = {'normal': 1.0, 'barricada': .82, 'jantar': .8, 'vazio': .22, 'resgate': .22}.get(VAR, 1.0)
for i, x in enumerate(GX): gondola(x, 6.0, 15.0, theme=i, fill=FILL, seed=i)
# placas penduradas sobre os corredores
SIGNS = [('PET', (.95, .5, .15)), ('CAMPING', (.25, .65, .35)), ('MERCEARIA', (.9, .25, .25)), ('LIMPEZA', (.2, .55, .9)), ('BEBIDAS', (.62, .32, .78)), ('HORTIFRUTI', (.3, .72, .3))]
AX = (-11.0, -8.0, -4.8, 4.8, 8.0, 11.0)   # centro de cada corredor (entre as gondolas)
AX = (-8.0, -4.8, -1.6 - 1.2, 1.6 + 1.2, 4.8, 8.0)
for (t, col), x in zip(SIGNS, (-8.0, -4.8, -1.6, 1.6, 4.8, 8.0)):
    for k in (-1, 1): cyl((x + k * .55, 10.5, 3.75), .01, .9, dark, 6, name='sw')
    rbox((x, 10.5, 3.25), (1.6, .08, .5), tmat('sg' + t, col, .7), .04, name='sign')
    for sd in (-1, 1): text3d(t, (x, 10.5 + sd * .05, 3.24), .2 if len(t) > 8 else .24, (math.pi / 2, 0, 0 if sd < 0 else math.pi), white, .01, name='signt')
# pontas de gondola: pilhas de oferta (piramide de latas) e placa OFERTA
def can_pyramid(x, y, col, n=5):
    for lv in range(n):
        for i in range(n - lv):
            for j in range(2): product(x + (i - (n - lv - 1) / 2) * .105, y + (j - .5) * .105, lv * .13, -1, 1, col, .13)
def promo(x, y, z, txt='OFERTA!', rot=0):
    rbox((x, y, z), (.9, .05, .5), tmat('promo', (1, .85, .15), .7), .03, (0, 0, rot), 'promo')
    text3d(txt, (x, y - .04, z), .2, (math.pi / 2, 0, rot), tmat('promoT', (.85, .15, .15), .7), .015, name='promoT', bold=.01)
for i, x in enumerate(GX):
    rbox((x, 5.45, .25), (.95, .9, .5), tmat('pallet', (.85, .65, .4), .8), .02, name='endcap')
    can_pyramid(x, 5.45, PM[(i * 3) % len(PM)], 4)
    promo(x, 5.0, 1.15, 'OFERTA!' if i % 2 == 0 else 'LEVE 3!')
    cyl((x, 5.02, .9), .01, .5, dark, 6)
# ---------------- fundo da loja ----------------
# geladeiras (portas de vidro, interior claro com garrafas coloridas)
fin = tmat('frin', (.85, .93, 1.0), .5, emit=.35)
for k in range(8):
    x = -6 + k * 1.5
    rbox((x, 19.6, 1.1), (1.45, .8, 2.2), white, .02, name='fridge'); box((x, 19.18, 1.1), (1.3, .04, 1.9), fin, 0, name='frin')
    for z in (.4, .85, 1.3, 1.75):
        box((x, 19.17, z - .1), (1.3, .02, .02), white, 0)
        for j in range(6): thin(cyl)((x - .52 + j * .21, 19.1, z), .045, .26, PM[(k + j + int(z * 3)) % len(PM)], 10, name='fbt')
    box((x + .6, 19.11, 1.1), (.04, .05, .5), FR, 0, name='frh')
# letreiro do mercado na parede do fundo
rbox((0, 19.95, 3.35), (8.2, .1, .95), tmat('logoBg', C['logo'], .7), .05, name='logoBg')
text3d('MERCADO DO SEU ZÉ', (0, 19.88, 3.35), .62, (math.pi / 2, 0, 0), band2, .03, name='logo', bold=.015)
# portas: DEPOSITO (direita) e FUNCIONARIOS (esquerda), com plaquinhas
def door(x, txt, col):
    box((x, 19.98, 1.1), (1.25, .08, 2.25), tmat('dfr2', (.6, .62, .66), .5), 0, name='dframe')
    rbox((x, 19.92, 1.05), (1.05, .06, 2.1), tmat('door' + txt, col, .6), .02, name='door')
    box((x, 19.88, 1.4), (.5, .02, .25), white, 0); cyl((x + .4, 19.86, 1.0), .03, .1, dark, 8, (math.pi / 2, 0, 0))
    rbox((x, 19.9, 2.45), (1.2, .05, .3), band2, .02, name='dsign'); text3d(txt, (x, 19.86, 2.45), .15, (math.pi / 2, 0, 0), dark, .01, name='dtxt')
door(9.0, 'DEPÓSITO', (.25, .5, .8)); door(-9.0, 'FUNCIONÁRIOS', (.85, .55, .25))
# ---------------- laterais ----------------
# esquerda: secao pet (sacos de racao empilhados) e camping (barracas, colchonetes)
sack = tmat('sack', (.95, .6, .2), .8); sack2 = tmat('sack2', (.2, .6, .85), .8)
for i in range(4):
    for j in range(3):
        o = rbox((-11.3, 7.0 + i * .75, .2 + j * .3), (.6, .55, .28), sack if (i + j) % 2 == 0 else sack2, .1, name='sack')
        box((-11.0, 7.0 + i * .75, .2 + j * .3), (.01, .3, .14), white, 0)
for k in range(3):   # colchonetes enrolados e barraca de brinquedo
    cyl((-11.4, 12.5 + k * .5, .25), .22, .6, tmat('mat%d' % k, [(.2, .6, .9), (.95, .4, .2), (.3, .75, .4)][k], .8), 16, (0, math.pi / 2, 0), name='roll')
# direita: hortifruti (caixotes com frutas)
crate = tmat('crate', (.85, .62, .35), .8)
FRU = [(.92, .2, .2), (1, .6, .1), (.95, .85, .2), (.35, .75, .25), (.55, .2, .6)]
for i in range(5):
    y = 6.5 + i * 1.6; rbox((11.2, y, .45), (1.1, 1.3, .9), crate, .02, name='crate')
    fm = tmat('fru%d' % i, FRU[i], .45, .4)
    for a in range(5):
        for b in range(4): thin(sph)((10.8 + a * .2 - .0, y - .45 + b * .3, .95 + R.uniform(0, .05)), .09, fm, 2, name='fruit')
    promo(11.2, y - .67, 1.3, ['R$ 2,99', 'R$ 4,50', 'R$ 1,99', 'R$ 3,49', 'R$ 5,90'][i])
# posteres na parede direita
for i, (t, col) in enumerate((('SUPER OFERTA', (.9, .25, .25)), ('FRESQUINHO!', (.25, .65, .35)))):
    rbox((11.95, 4.5 + i * 9, 2.6), (.05, 1.8, 1.0), tmat('pst%d' % i, col, .7), .03, name='poster')
    text3d(t, (11.9, 4.5 + i * 9, 2.6), .22, (math.pi / 2, 0, -math.pi / 2), white, .01, name='pstT')
# pilha de sacos de racao do Bob perto do caixa
if VAR in ('normal', 'barricada', 'jantar'):
    for j in range(2): rbox((-5.0 + j * .04, 4.3, .16 + j * .3), (.7, .55, .28), sack, .1, name='bobsack')
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mercado_extra.py')).read())

# ---------------- luz ----------------
LUZ = globals().get('LUZ', {})   # a variante 'resgate' (amanhecer) troca o ceu e o sol (mercado_extra.py)
world_flat(LUZ.get('amb', (.95, .97, 1.0)), float(os.environ.get('WS', LUZ.get('ws', .3))), sky_top=LUZ.get('sky', (.42, .68, .98)))
sun(LUZ.get('rot', (math.radians(50), 0, math.radians(200))), float(os.environ.get('SUN', LUZ.get('sun', 1.6))), LUZ.get('col', (1, .95, .85)), .08)   # sol entrando pelas vitrines
area((0, -3, 2.5), (math.radians(90), 0, 0), float(os.environ.get('FF', 300)), (.95, .97, 1.0), 24, 3, 'frontfill')
blib.EXPO['v'] = float(os.environ.get('EXPO', 0))

# ---------------- cameras ----------------
# nome = prefixo da variante + base (mk_wide no normal, mkb_wide na barricada, mkv_wide no vazio...)
PFX = {'normal': 'mk', 'barricada': 'mkb', 'jantar': 'mkj', 'vazio': 'mkv', 'resgate': 'mkr'}[VAR]
FG = ['set', 'noline']   # camada B: tudo menos o estacionamento (quem esta la fora fica entre a A e a B)
FGX = ['veh']   # de fora: a camada B so tem os veiculos (quem esta dentro deles ou atras deles)
CAMDEF = [
    ('wide', (-10.5, 1.0, 3.6), (1.0, 13.0, .6), 20, None, 'normal barricada vazio'),            # a loja inteira vista do canto da frente
    ('caixa', (1.2, 6.8, 1.45), (-3.2, 2.6, 1.15), 26, FG, 'normal barricada vazio'),              # caixa do Seu Ze, vitrines atras
    ('ots', (-3.9, 1.05, 1.55), (-2.3, 6.5, 1.2), 28, None, 'normal'),                             # contraplano de tras do balcao
    ('aisle', (0.0, 3.6, 1.35), (0.0, 14.0, 1.25), 24, None, 'normal barricada vazio'),            # corredor central olhando para o fundo
    ('aisle2', (-4.8, 4.2, 1.4), (-4.8, 14.0, 1.2), 26, None, 'normal vazio'),                     # corredor da mercearia
    ('front', (-.5, 12.5, 1.5), (-1.0, 1.0, 1.3), 24, FG, 'normal vazio'),                         # do fundo para a frente (vitrines)
    ('door', (2.6, 6.2, 1.6), (-.4, 0.0, 1.25), 24, FG, 'normal barricada vazio'),                 # portas da frente vistas de dentro
    ('low', (-4.3, 8.2, .42), (-4.9, 13.0, 1.75), 20, None, 'normal'),                             # vilao: corredor escuro, camera baixa
    ('corner', (10.9, 5.2, 2.2), (9.9, 2.5, .3), 24, None, 'barricada vazio'),                    # cantinho de dormir (frente direita), de frente para os colchoes
    ('lousa', (-9.3, 4.9, 1.7), (-11.9, 5.45, 1.95), 30, None, 'barricada vazio'),                 # lousa COMIDA POR DIA
    ('lousa2', (-7.6, 3.3, 1.65), (-11.9, 5.75, 1.4), 22, None, 'barricada vazio'),              # lousa mais aberta: espaco na frente para duas pessoas
    ('back', (-5.4, 15.6, 1.55), (-8.6, 19.9, 1.15), 24, None, 'barricada vazio'),                # porta FUNCIONARIOS (banheiro)
    ('dinner', (0, 13.5, 1.45), (0, 17.4, .85), 26, None, 'jantar'),                               # jantar romantico do Dia 20
    ('dpwide', (9, 20.75, 1.6), (9.2, 26.5, 1.1), 20, None, 'normal barricada'),                  # deposito inteiro, da porta
    ('dpwide', (9.3, 21.25, 1.7), (9.5, 26.5, 1.1), 20, None, 'vazio'),                          # no vazio a estante (rack2) fica na frente da porta: camera um pouco para dentro
    ('dpdoor', (9.4, 26.7, 1.6), (9.0, 20.2, 1.15), 22, None, 'vazio'),                            # deposito: a porta vista do fundo
    ('dpbench', (10.3, 24.0, 1.45), (12.6, 25.6, 1.0), 28, None, 'vazio'),                         # bancada com o radio velho
    ('dpwin', (9.6, 24.4, 1.0), (10.5, 27.4, 2.1), 24, None, 'barricada'),                         # janelinha gradeada (vista de baixo)
    ('exlot', (3.4, -.5, 1.7), (-4.0, -13.0, 1.1), 24, None, 'normal'),                            # de fora, na porta: o estacionamento
    ('exfront', (3.0, -11.5, 1.7), (-1.0, 0.0, 2.0), 24, FGX, 'normal vazio resgate'),            # do estacionamento: a fachada
    ('extruck', (-5.6, -9.6, 1.95), (-8.0, -7.0, 1.9), 30, FGX, 'resgate'),                        # janela do caminhao de resgate
    ('exviat', (6.4, -8.4, 1.25), (7.7, -6.0, 1.15), 30, FGX, 'resgate'),                         # janela de tras da viatura
]
for base, eye, tgt, lens, fg, vv in CAMDEF:
    if VAR in vv.split():
        cam(PFX + '_' + base, eye, tgt, lens, fg=fg)
        CAMS[-1]['hide'] = ('rack', 'rack2', 'crash')   # objetos que se mexem: so como sprite, na camera deles
        if base.startswith('ex'): CAMS[-1]['expo'] = float(os.environ.get('EXPOX', -.5))   # de fora: sol forte, exposicao menor
        if base == 'dpwide' and VAR == 'barricada': CAMS[-1]['sprites'] = {'rack': ('rack',)}
        if base == 'dpdoor': CAMS[-1]['sprites'] = {'rack2': ('rack2',)}
        if base == 'exlot': CAMS[-1]['sprites'] = {'crash': ('crash',)}
render_toon(ARGV or None)
