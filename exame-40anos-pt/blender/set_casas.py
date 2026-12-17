# CASAS E RUA, no mesmo estilo toon do mercado (cores chapadas e vivas, contorno preto).
# Quatro lugares longe um do outro no mesmo arquivo (cada camera so ve o seu):
#   x ~ 0    cozinha/sala do Itham (manha): pote vermelho do Bob, geladeira, janela, porta da rua
#   x ~ 40   quarto do Gustavo: parede de fotos do Itham (as fotos sao desenhadas no canvas), TV do plantao, cama, perfumes
#   x ~ 100  rua da casa do Itham (o carro do Gustavo chega: sprite 'car'); x ~ 72 avenida com lojas (carro e ambulancia)
#   x ~ 200  carro do Gustavo visto de frente, pelo para-brisa (camada B = carroceria)
# Uso: /opt/zv/bin/python blender/set_casas.py [-- cam1 cam2 ...]
# A REVOLTA DOS ANIMAIS: a cozinha do Itham e a casa do gato Maranhao (portinha do gato na porta, almofada velha no lugar da
# caminha do Bob). FINAL=1: a cama nova, o pote cheio de racao e a montanha de petiscos (cameras caf_*).
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toon import *
import blib

ARGV = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
RES = tuple(int(v) for v in os.environ.get('RES', '2112x1188').split('x'))
blib.R.seed(11); R = blib.R
s = reset_toon(RES, samples=int(os.environ.get('SAMP', 20)), look=os.environ.get('LOOK', 'Medium High Contrast'))
TEXVAR['v'] = float(os.environ.get('TEXV', .07))
P2 = math.pi / 2
dark = tmat('dark', (.16, .17, .2), .6); white = tmat('white', (.97, .97, .96), .6); red = tmat('red', (.9, .24, .22), .5)
wood = tmat('wood', (.78, .52, .3), .7); yellow = tmat('yellow', (1, .84, .2), .6); metal = tmat('metal', (.75, .77, .8), .35, .5, metal=.3)

def room(x0, x1, y0, y1, h, wallc, floorm, ceilc=(.98, .97, .94), base=(.97, .96, .92)):
    """sala aberta para a camera (y0): chao, teto, parede do fundo (y1) e laterais, rodape"""
    wm = tmat('w%.2f%.2f' % (wallc[0], wallc[2]), wallc, .9); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    box((cx, cy, -.05), (x1 - x0 + .2, y1 - y0 + .2, .1), floorm, 0, name='floor')
    box((cx, cy, h + .05), (x1 - x0 + .2, y1 - y0 + .2, .1), tmat('ceil%.2f' % ceilc[0], ceilc, .95), 0, name='ceil')
    box((cx, y1 + .05, h / 2), (x1 - x0 + .2, .1, h), wm, 0, name='wall')
    box((cx, y0 - .05, h / 2), (x1 - x0 + .2, .1, h), wm, 0, name='zfront')
    for x in (x0 - .05, x1 + .05): box((x, cy, h / 2), (.1, y1 - y0 + .2, h), wm, 0, name='wall')
    bm = tmat('base%.2f' % base[0], base, .7)
    box((cx, y1 - .01, .06), (x1 - x0, .03, .12), bm, 0, name='baseb')
    for x in (x0 + .01, x1 - .01): box((x, cy, .06), (.03, y1 - y0, .12), bm, 0, name='baseb')
    return wm

def window_in(x, y, z, w, h, curt=None, axis='y', sill=white):
    """janela aberta (sem vidro) com moldura branca, cruz e cortinas; o ceu do mundo aparece por ela"""
    if axis == 'y':
        for dx in (-w / 2, w / 2): box((x + dx, y, z), (.08, .16, h + .08), white, 0, name='wfr')
        for dz in (-h / 2, h / 2): box((x, y, z + dz), (w + .08, .16, .08), white, 0, name='wfr')
        box((x, y, z), (.05, .1, h), white, 0); box((x, y, z), (w, .1, .05), white, 0)
        box((x, y - .1, z - h / 2 - .04), (w + .25, .2, .05), sill, 0, name='sill')
        if curt:
            cm = tmat('curt%.2f' % sum(curt), curt, .9)
            for sd in (-1, 1): rbox((x + sd * (w / 2 + .12), y - .12, z + .05), (.32, .08, h + .35), cm, .03, name='curt')
            box((x, y - .14, z + h / 2 + .22), (w + .9, .04, .04), wood, 0, name='rod')
    else:   # parede lateral (normal em x)
        for dy in (-w / 2, w / 2): box((x, y + dy, z), (.16, .08, h + .08), white, 0, name='wfr')
        for dz in (-h / 2, h / 2): box((x, y, z + dz), (.16, w + .08, .08), white, 0, name='wfr')
        box((x, y, z), (.1, .05, h), white, 0); box((x, y, z), (.1, w, .05), white, 0)
        if curt:
            cm = tmat('curt%.2f' % sum(curt), curt, .9)
            for sd in (-1, 1): rbox((x + .12 * (1 if x < 0 or x < 50 else -1), y + sd * (w / 2 + .12), z + .05), (.08, .32, h + .35), cm, .03, name='curt')

def hole_wall(o, loc, size):
    """abre um buraco (janela) numa parede: boolean de diferenca"""
    import bpy
    c = box(loc, size, None, 0, name='cut'); c.display_type = 'WIRE'; c.hide_render = True
    m = o.modifiers.new('cut', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'
    return c

# ============================================================ 1. COZINHA DO ITHAM (x 0)
into('set')
floorI = tmat('floorI', (.95, .66, .34), .6, .3, col2=(.86, .55, .26), pattern='stripes', scale=2.2)
wallI = room(-4, 4, -4, 5, 2.9, (.5, .78, .95), floorI)
import bpy
backI = [o for o in bpy.data.objects if o.name.startswith('wall')][0]
hole_wall(backI, (1.7, 5.05, 1.6), (1.4, .4, 1.0))
window_in(1.7, 4.98, 1.6, 1.4, 1.0, curt=(1, .82, .25))
# la fora da janela: arvore e cerca
into('out'); sph((2.6, 7.5, 2.0), 1.3, tmat('leaf', (.32, .72, .3), .9), 2, name='leaf'); cyl((2.6, 7.5, .8), .15, 1.8, tmat('trunk', (.5, .33, .2), .9), 10)
box((1.7, 8.5, 0), (8, 3, .02), tmat('grass', (.42, .78, .32), .9), 0); box((1.7, 6.6, .6), (6, .05, 1.2), white, 0, name='fence')
into('set')
# cozinha no fundo a esquerda: armarios brancos, bancada de madeira, azulejo xadrez vermelho, geladeira vermelha
for x in (-2.75, -1.95, -1.15):
    rbox((x, 4.68, .45), (.78, .62, .9), white, .02, name='cab'); box((x + .22, 4.36, .62), (.05, .03, .2), red, 0, name='handle')
rbox((-1.95, 4.68, .93), (2.45, .66, .06), wood, .01, name='ctop')
box((-1.95, 4.97, 1.3), (2.4, .04, .66), tmat('tile', (.97, .95, .9), .5, .3, col2=(.92, .32, .28), pattern='checker', scale=6.5), 0, name='tiles')
for x in (-2.75, -1.95, -1.15): rbox((x, 4.8, 2.05), (.76, .38, .62), tmat('cabU', (.98, .9, .55), .7), .02, name='cabU')
cyl((-1.55, 4.6, .97), .18, .04, metal, 20, name='sink'); cyl((-1.55, 4.86, 1.12), .02, .3, metal, 8)
for dx in (-.18, .18): cyl((-2.55 + dx, 4.6, .97), .1, .02, dark, 16, name='burner')
cyl((-2.55, 4.6, 1.05), .13, .14, tmat('pot', (.25, .55, .9), .4), 18, name='pot')   # panela azul
rbox((-3.45, 4.55, .95), (.78, .72, 1.9), tmat('fridge', (.92, .28, .26), .35, .5), .06, name='fridge')
box((-3.45, 4.18, 1.32), (.7, .02, .02), dark, 0); box((-3.15, 4.17, 1.0), (.04, .04, .45), metal, 0); box((-3.15, 4.17, 1.6), (.04, .04, .25), metal, 0)
for k, c in enumerate(((1, .84, .2), (.3, .7, .95), (.95, .5, .7))): rbox((-3.6 + k * .16, 4.18, 1.55 + (k % 2) * .1), (.1, .02, .1), tmat('mag%d' % k, c, .6), .01)   # imas
# mesa redonda e cadeiras (direita)
cyl((2.75, 2.9, .74), .62, .05, tmat('tabtop', (.98, .96, .9), .6), 28, name='table'); cyl((2.75, 2.9, .37), .06, .72, dark, 10); cyl((2.75, 2.9, .02), .3, .04, dark, 20)
for dx, dy in ((-.8, -.1), (.1, .85)):
    x, y = 2.75 + dx, 2.9 + dy; rbox((x, y, .45), (.42, .42, .05), tmat('chair', (.3, .62, .9), .6), .02, name='chair')
    for ex in (-.17, .17):
        for ey in (-.17, .17): cyl((x + ex, y + ey, .22), .02, .45, dark, 6)
    box((x - .2 * (dx < 0) * 1 + .0, y + (.2 if dx > -.5 else 0), .75), (.42 if dx > -.5 else .05, .05 if dx > -.5 else .42, .6), tmat('chair', (.3, .62, .9), .6), 0)
cyl((2.75, 2.9, .82), .09, .12, tmat('mug', (1, .84, .2), .5), 16, name='mug')
# porta da rua (parede direita), quadro, relogio
rbox((3.96, 1.6, 1.05), (.06, 1.0, 2.1), tmat('doorI', (.88, .3, .26), .6), .02, name='door'); box((3.98, 1.6, 1.05), (.05, 1.15, 2.22), white, 0, name='dframe')
cyl((3.9, 1.2, 1.0), .035, .06, yellow, 10, (0, P2, 0), name='knob')
# portinha do gato (a aba que balanca e desenhada no canvas): moldura e o buraco escuro
box((3.92, 1.6, .2), (.03, .38, .36), tmat('flapF', (.95, .95, .92), .6), 0, name='flapframe'); box((3.905, 1.6, .2), (.02, .3, .28), tmat('flapH', (.08, .07, .08), .9), 0, name='flaphole')
rbox((-3.95, 1.6, 1.65), (.04, .9, .65), tmat('pic', (.98, .85, .5), .7), .02, name='pic'); box((-3.92, 1.6, 1.65), (.03, .7, .45), tmat('picin', (.4, .7, .95), .7), 0)
cyl((0, 4.96, 2.35), .25, .05, white, 28, (P2, 0, 0), name='clock'); cyl((0, 4.93, 2.35), .27, .03, dark, 28, (P2, 0, 0))
# tapete e cantinho do Bob: pote vermelho (vazio), caminha azul
cyl((0, 2.3, .005), 1.3, .01, tmat('rug', (1, .7, .3), .9), 40, name='rug')
FINAL = os.environ.get('FINAL') == '1'
if FINAL:   # pote cheio, cama nova (redonda, roxa, com almofada e travesseirinho), montanha de petiscos
    cyl((.55, 3.65, .06), .17, .12, tmat('bowl', (.92, .22, .2), .4, .4), 24, r2=.13, name='bowl')
    sph((.55, 3.65, .12), .13, tmat('racao', (.62, .38, .2), .9, col2=(.5, .3, .15), pattern='checker', scale=60), 2, (1, 1, .45), name='racao')
    cyl((-.9, 4.2, .06), .56, .12, tmat('camaN', (.62, .38, .86), .8), 32, name='camaN'); cyl((-.9, 4.2, .14), .42, .06, tmat('camaN2', (.98, .86, .95), .9), 32, name='camaN2')
    bpy.ops.mesh.primitive_torus_add(major_radius=.47, minor_radius=.12, location=(-.9, 4.2, .2), major_segments=40, minor_segments=14)
    tor = bpy.context.active_object; tor.name = 'camaAro'; tor.data.materials.append(tmat('camaN3', (.72, .48, .94), .8)); bpy.ops.object.shade_smooth()
    for cl in list(tor.users_collection): cl.objects.unlink(tor)
    bpy.data.collections['set'].objects.link(tor)
    rbox((-.95, 4.42, .24), (.36, .16, .1), tmat('trav', (1, .82, .3), .9), .05, name='trav')
    # montanha de petiscos: saquinhos e caixinhas coloridas empilhadas
    PET = [(-1.95, 4.45, .14, (.95, .3, .3)), (-1.62, 4.5, .14, (.3, .6, .95)), (-2.25, 4.3, .14, (.4, .8, .45)), (-1.7, 4.2, .14, (1, .55, .2)),
           (-2.0, 4.12, .14, (.95, .45, .7)), (-1.85, 4.36, .42, (1, .8, .2)), (-2.1, 4.28, .42, (.6, .4, .9)), (-1.6, 4.32, .42, (.3, .8, .8)), (-1.88, 4.3, .68, (.95, .3, .3))]
    for k, (x, y, z, c) in enumerate(PET):
        rbox((x, y, z), (.28, .2, .28), tmat('pet%d' % k, c, .6), .05, (0, 0, (k % 3 - 1) * .3), name='petisco')
        rbox((x, y - .101, z + .02), (.16, .01, .1), tmat('etq', (.98, .97, .92), .7), .01, (0, 0, (k % 3 - 1) * .3))
    for k in range(9): sph((-1.3 + (k % 3) * .12, 3.95 + (k // 3) * .1, .035), .045, tmat('bisc', (.78, .5, .25), .8), 1, (1.5, 1, .6), name='biscoito')
else:
    cyl((.55, 3.65, .06), .17, .12, tmat('bowl', (.92, .22, .2), .4, .4), 24, r2=.13, name='bowl')
    cyl((.55, 3.65, .11), .12, .01, tmat('bowlin', (.7, .14, .14), .5), 24)
    rbox((-.9, 4.3, .06), (.62, .5, .12), tmat('almV', (.62, .62, .66), .9), .06, name='almofadaVelha'); rbox((-.75, 4.25, .13), (.18, .14, .03), tmat('rem', (.5, .5, .55), .9), .02)

# luz
into('noline'); box((0, 2, 2.87), (1.0, 1.0, .02), temit('lampI', (1, .98, .92), 3.), 0, name='lamp'); into('set')
area((0, 2, 2.8), (0, 0, 0), 120, (1, .96, .88), 2.0, 2.0, 'alI')
area((0, -3.6, 2.0), (math.radians(90), 0, 0), 160, (.97, .98, 1), 7, 2.5, 'fillI')

# ============================================================ 2. QUARTO DO GUSTAVO (x 40)
X2 = 40
floorG = tmat('floorG', (.96, .8, .6), .6, .3, col2=(.9, .72, .52), pattern='stripes', scale=2.4)
wallG = room(X2 - 4, X2 + 4, -4, 5, 2.9, (1, .66, .82), floorG, ceilc=(1, .95, .97), base=(1, .97, .98))
box((X2 - .8, 4.96, 1.45), (4.2, .04, 2.9), tmat('accent', (.72, .52, .95), .9), 0, name='accent')   # parede roxa da galeria
# parede de fotos (4 x 3): molduras brancas; as fotos do Itham sao desenhadas no canvas (e viram de costas)
PH = dict(cx=X2 - .8, y=4.93, cz=1.72, w=.36, h=.44, gx=.46, gz=.54)
for r in range(3):
    for c in range(4):
        x = PH['cx'] + (c - 1.5) * PH['gx']; z = PH['cz'] + (1 - r) * PH['gz']
        rbox((x, PH['y'], z), (PH['w'], .03, PH['h']), tmat('pfr', (.99, .97, .9), .6), .01, name='pframe')
        box((x, PH['y'] - .017, z), (PH['w'] - .06, .005, PH['h'] - .06), tmat('pin', (.93, .9, .86), .9), 0, name='pin')
# coracao de neon rosa sobre a galeria
into('noline')
hv = [(math.sin(t) ** 3 * .34, 0, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16 * .34) for t in [i / 40 * 2 * math.pi for i in range(40)]]
for i in range(40):
    a, b = hv[i], hv[(i + 1) % 40]; mx_ = ((a[0] + b[0]) / 2, (a[2] + b[2]) / 2); L = math.hypot(b[0] - a[0], b[2] - a[2])
    cyl((PH['cx'] + mx_[0], 4.9, 2.72 + mx_[1]), .018, L + .01, temit('neon', (1, .35, .7), 6.), 8, (0, -math.atan2(b[2] - a[2], b[0] - a[0]) + P2, 0), name='neon')
into('set')
# TV no rack branco (tela preta: o plantao e desenhado no canvas)
TVc = (X2 + 2.45, 4.62, 1.2)
rbox((TVc[0], 4.7, .28), (1.3, .5, .56), white, .03, name='rack'); rbox((TVc[0], 4.8, TVc[2]), (1.2, .08, .72), dark, .03, name='tv')
box((TVc[0], 4.755, TVc[2]), (1.1, .01, .62), tmat('screen', (.05, .06, .08), .2, .4), 0, name='screen'); box((TVc[0], 4.78, .62), (.3, .15, .1), dark, 0)
for k in range(3): rbox((TVc[0] - .45 + k * .15, 4.6, .6 + k * .0), (.1, .1, .08), tmat('rk%d' % k, [(1, .84, .2), (.3, .7, .95), (.95, .4, .6)][k], .6), .02)
# cama (fundo a esquerda): cabeceira rosa capitone, edredom lilas, almofadas de coracao vermelhas
BX = X2 - 3.1
rbox((BX, 3.75, .25), (1.6, 2.3, .5), white, .03, name='bedbase'); rbox((BX, 3.75, .58), (1.55, 2.2, .2), tmat('duvet', (.8, .62, .98), .9), .08, name='duvet')
rbox((BX, 4.88, .95), (1.7, .14, 1.2), tmat('headb', (1, .45, .65), .8), .06, name='headb')
for dx in (-.38, .38):
    hp = [(math.sin(t) ** 3 * .22 + 0, 0, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16 * .22) for t in [i / 24 * 2 * math.pi for i in range(24)]]
    o = poly([(BX + dx + p[0], 4.62, .95 + p[2]) for p in hp] + [(BX + dx + p[0], 4.72, .95 + p[2]) for p in hp],
             [tuple(range(24)), tuple(range(47, 23, -1))] + [(i, (i + 1) % 24, 24 + (i + 1) % 24, 24 + i) for i in range(24)], tmat('heartP', (.92, .18, .3), .7), 'heartpil')
cyl((BX + .2, 2.95, .72), .16, .06, tmat('teddy', (.85, .6, .35), .8), 16, name='teddy'); sph((BX + .2, 2.95, .86), .13, tmat('teddy', (.85, .6, .35), .8), 2)
# penteadeira com espelho redondo e perfumes (parede direita)
VX = X2 + 3.6
rbox((VX, 1.6, .74), (.7, 1.3, .06), white, .02, name='vanity'); rbox((VX, 1.6, .36), (.6, 1.2, .7), tmat('vanb', (1, .8, .9), .7), .02)
cyl((X2 + 3.96, 1.6, 1.45), .42, .04, tmat('mframe', (1, .84, .2), .5), 32, (0, P2, 0), name='mirror'); cyl((X2 + 3.93, 1.6, 1.45), .37, .02, tmat('mglass', (.75, .9, 1.0), .1, .6), 32, (0, P2, 0))
for k, c in enumerate(((1, .45, .7), (.7, .45, .95), (1, .8, .3), (.5, .85, .95))):
    y = 1.25 + k * .22; cyl((VX - .05, y, .86), .055, .18 + (k % 2) * .05, tmat('perf%d' % k, c, .2, .6), 14, name='perf'); sph((VX - .05, y, .99 + (k % 2) * .05), .04, tmat('gold', (1, .82, .3), .3, .5), 1)
# janela lateral (esquerda) com cortinas roxas; tapete redondo pink
wl = [o for o in bpy.data.objects if o.name.startswith('wall')]
hole_wall(sorted(wl, key=lambda o: abs(o.location.x - (X2 - 4.05)))[0], (X2 - 4.05, 1.0, 1.6), (.4, 1.2, 1.0))
window_in(X2 - 3.98, 1.0, 1.6, 1.2, 1.0, curt=(.62, .35, .85), axis='x')
cyl((X2 - .5, 2.0, .005), 1.4, .01, tmat('rugG', (1, .42, .66), .9), 40, name='rug')
# luzes: calida e rosada
into('noline'); box((X2, 2, 2.87), (1.0, 1.0, .02), temit('lampG', (1, .96, .95), 3.), 0, name='lamp'); into('set')
area((X2, 2, 2.8), (0, 0, 0), 120, (1, .9, .93), 2.0, 2.0, 'alG')
area((X2, -3.6, 2.0), (math.radians(90), 0, 0), 160, (1, .96, .98), 7, 2.5, 'fillG')

# ============================================================ 3. RUA (x 50..130): casa do Itham em x 104, lojas em x 62..84
into('set')
asph = tmat('asph', (.42, .45, .5), .9); walk = tmat('walk', (.86, .85, .82), .9); grass = tmat('grass', (.42, .78, .32), .9)
box((100, 3.5, -.05), (100, 7, .1), asph, 0, name='road')
for x in range(52, 150, 4): box((x, 3.5, .005), (2.0, .14, .01), yellow, 0, name='dash')
box((100, -2.5, .06), (100, 5, .12), walk, 0, name='walkN'); box((100, 8.25, .06), (100, 2.5, .12), walk, 0, name='walkF')
box((100, 7.02, .06), (100, .06, .13), tmat('curb', (.7, .7, .72), .8), 0)
box((100, 20, -.04), (100, 23, .08), grass, 0, name='lawns'); box((100, 0, -.14), (100, 60, .1), tmat('ground', (.5, .55, .45), .9), 0, name='ground')
def house_toon(cx, wallc, roofc, doorc, w=7., d=6.5, y0=12.5, h=3.0):
    wm = tmat('hw%.2f' % sum(wallc), wallc, .85); rm = tmat('hr%.2f' % sum(roofc), roofc, .7)
    rbox((cx, y0 + d / 2, h / 2), (w, d, h), wm, .02, name='house')
    rh = 1.9; W2 = w / 2 + .35; D2 = d / 2 + .35
    poly([(-W2, -D2, 0), (W2, -D2, 0), (W2, 0, rh), (-W2, 0, rh), (-W2, D2, 0), (W2, D2, 0)], [(0, 1, 2, 3), (3, 2, 5, 4)], rm, 'roof', (cx, y0 + d / 2, h))
    for sd in (-1, 1): poly([(sd * w / 2, -d / 2, 0), (sd * w / 2, d / 2, 0), (sd * w / 2, 0, rh)], [(0, 1, 2)], wm, 'gable', (cx, y0 + d / 2, h))
    rbox((cx, y0 - .03, 1.05), (1.0, .08, 2.1), tmat('hd%.2f' % sum(doorc), doorc, .6), .02, name='hdoor'); box((cx, y0 - .01, 1.1), (1.2, .06, 2.25), white, 0)
    cyl((cx + .35, y0 - .1, 1.0), .04, .06, yellow, 10, (P2, 0, 0)); box((cx, y0 - .6, .05), (1.8, 1.2, .1), walk, 0, name='step')
    for sd in (-1, 1):
        wx = cx + sd * 2.1; box((wx, y0 - .03, 1.7), (1.2, .05, 1.0), tmat('hwin', (.55, .78, .95), .2, .5), 0, name='hwin')
        for dz in (-.5, .5): box((wx, y0 - .06, 1.7 + dz), (1.3, .08, .08), white, 0)
        for dx in (-.6, 0, .6): box((wx + dx, y0 - .06, 1.7), (.07, .08, 1.08), white, 0)
        for dx in (-.82, .82): rbox((wx + dx, y0 - .07, 1.7), (.32, .05, 1.1), tmat('shut%.2f' % sum(doorc), doorc, .7), .01, name='shutter')
        rbox((wx, y0 - .2, 1.08), (1.2, .28, .2), tmat('fbox', (.6, .4, .25), .8), .02, name='fbox')
        for k in range(6): sph((wx - .5 + k * .2, y0 - .2, 1.24), .09, tmat('flw%d' % (k % 3), [(1, .3, .4), (1, .85, .2), (.95, .5, .9)][k % 3], .7), 1, name='flower')
# casa do Itham (amarela, telhado vermelho, porta azul) e vizinhas
house_toon(104, (1, .88, .45), (.88, .28, .22), (.25, .5, .9))
house_toon(92, (.6, .9, .78), (.95, .55, .2), (.9, .3, .3))
house_toon(116, (1, .72, .6), (.4, .5, .7), (.3, .7, .45))
# cerca branca com portao (abertura em x 103.4..104.6)
for x0, x1 in ((88, 103.4), (104.6, 120)):
    n = int((x1 - x0) / .42)
    for k in range(n + 1): thin(box)((x0 + k * (x1 - x0) / n, 9.65, .45), (.14, .04, .9), white, 0, name='picket')
    for z in (.3, .7): box(((x0 + x1) / 2, 9.67, z), (x1 - x0, .03, .07), white, 0, name='rail')
box((104, 11, .02), (1.1, 3.0, .04), walk, 0, name='path')
cyl((102.7, 9.35, .55), .04, 1.1, dark, 8, name='mailpost'); rbox((102.7, 9.35, 1.15), (.28, .45, .26), tmat('mailbox', (.25, .5, .9), .5), .04, name='mailbox')
def tree_t(x, y, h=4.0, col=(.32, .72, .3)):
    cyl((x, y, h * .35), .16, h * .7, tmat('trunk', (.5, .33, .2), .9), 10, name='trunk')
    for dz, r in ((h * .72, 1.3), (h * .95, .95)): sph((x, y, dz), r, tmat('leaf%.2f' % col[1], col, .9), 2, name='leaf')
for x in (98, 110, 122, 86): tree_t(x, 11.2, 4.2)
def lamp_post(x, y):
    cyl((x, y, 2.3), .06, 4.6, dark, 10, name='lpost'); box((x, y - .35, 4.6), (.12, .8, .08), dark, 0); rbox((x, y - .75, 4.5), (.3, .4, .14), tmat('lhead', (1, .95, .7), .4), .03)
lamp_post(99.2, 8.9); lamp_post(111.5, 8.9)
# avenida com lojas (x 62..84): padaria, farmacia, loja de roupas
def shop(cx, w, col, awn, sign, signc=(1, 1, 1)):
    sm = tmat('sh%.2f' % sum(col), col, .85); am = tmat('aw%.2f' % sum(awn), awn, .7, col2=(1, 1, 1), pattern='stripes', scale=4)
    rbox((cx, 13.5, 2.5), (w, 6, 5.0), sm, .02, name='shop')
    box((cx, 10.47, 1.4), (w - 1.2, .05, 2.2), tmat('shwin', (.55, .78, .95), .2, .5), 0, name='shwin')
    for dx in (-(w - 1.2) / 2, 0, (w - 1.2) / 2): box((cx + dx, 10.44, 1.4), (.1, .08, 2.3), white, 0)
    poly([(-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, -1.4, -.6), (-w / 2, -1.4, -.6)], [(0, 1, 2, 3)], am, 'awning', (cx, 10.45, 3.0))
    rbox((cx, 10.42, 3.75), (w - .8, .1, .8), tmat('sgn%.2f' % sum(col), awn, .6), .03, name='sign')
    text3d(sign, (cx, 10.35, 3.75), .48, (P2, 0, 0), tmat('sgt%.2f' % sum(signc), signc, .6), .02, name='signt', bold=.01)
shop(64.5, 7, (.98, .82, .55), (.95, .55, .15), 'PADARIA'); shop(72, 7.5, (.7, .92, .85), (.2, .7, .4), 'FARMÁCIA'); shop(79.5, 7, (.72, .76, .98), (.9, .3, .5), 'MODAS')
lamp_post(68.2, 8.9); lamp_post(75.8, 8.9); tree_t(60, 9.4, 3.6); tree_t(84.5, 9.4, 3.6)
# predios ao fundo (para nao ver o vazio)
for k in range(12):
    x = 54 + k * 8; h = R.uniform(7, 13); col = R.choice([(.98, .76, .4), (.5, .74, .95), (.95, .55, .45), (.6, .85, .55), (.78, .66, .95)])
    rbox((x, 30, h / 2), (8, 5, h), tmat('bld%d' % k, col, .9), .05, name='bld')
    for wx in (-2.5, 0, 2.5):
        for wz in range(2, int(h) - 1, 3): box((x + wx, 27.45, wz), (1.2, .05, 1.3), tmat('bwin', (.55, .7, .85), .3), 0)
# carros que se mexem: carro lilas do Gustavo (frente para -x, faixa de cima) e ambulancia (frente para +x, faixa de baixo)
def toon_car(x, y, col, rot=0, cname='car', scale=1.0):
    into(cname)
    cm = tmat('car%.2f' % sum(col), col, .35, .5); gl = tmat('cglass', (.45, .62, .78), .2, .6); tire = tmat('tire', (.1, .1, .12), .8)
    c, s_ = math.cos(rot), math.sin(rot); P = lambda dx, dy, dz: (x + (dx * c - dy * s_) * scale, y + (dx * s_ + dy * c) * scale, dz * scale)
    rbox(P(0, 0, .62), (4.2 * scale, 1.8 * scale, .72 * scale), cm, .14, (0, 0, rot), 'cbody')
    rbox(P(.25, 0, 1.2), (2.3 * scale, 1.62 * scale, .6 * scale), cm, .16, (0, 0, rot), 'ccab')
    box(P(.25, 0, 1.22), (2.1 * scale, 1.66 * scale, .42 * scale), gl, 0, (0, 0, rot), 'cwin')
    box(P(.25, 0, 1.22), (.08 * scale, 1.7 * scale, .44 * scale), cm, 0, (0, 0, rot), 'cpil')
    for dx in (-1.35, 1.35):
        for dy in (-.86, .86): cyl(P(dx, dy, .36), .36 * scale, .24 * scale, tire, 18, (P2, 0, rot), name='tire'); cyl(P(dx, dy * 1.02, .36), .18 * scale, .25 * scale, metal, 14, (P2, 0, rot))
    for dy in (-.6, .6): rbox(P(-2.08, dy, .72), (.06 * scale, .34 * scale, .18 * scale), tmat('hl', (1, .97, .8), .3, emit=.4), .02, (0, 0, rot), 'hlight')
    for dy in (-.65, .65): rbox(P(2.09, dy, .75), (.05 * scale, .28 * scale, .16 * scale), red, .02, (0, 0, rot), 'tlight')
    rbox(P(-2.12, 0, .4), (.1 * scale, 1.7 * scale, .16 * scale), metal, .03, (0, 0, rot), 'bumper'); rbox(P(2.12, 0, .4), (.1 * scale, 1.7 * scale, .16 * scale), metal, .03, (0, 0, rot), 'bumper')
    for dx in (-.35, .85): box(P(dx, -.91, .85), (.2 * scale, .04 * scale, .05 * scale), dark, 0, (0, 0, rot), 'dhandle')
    into('set')
toon_car(100.6, 1.9, (.07, .07, .09), 0, 'car')          # carro PRETO do Dr. TJM Rabei, parado na frente da casa do Itham (sprite 'car' na rd_casa)
toon_car(72, 5.6, (.86, .52, .86), 0, 'car2')            # na avenida
def ambulance(x, y, cname='amb'):
    into(cname); wm = tmat('ambw', (.97, .97, .97), .5, .4); tire = tmat('tire', (.1, .1, .12), .8)
    rbox((x - .4, y, 1.45), (3.9, 2.0, 2.3), wm, .1, name='ambbox'); rbox((x + 2.0, y, 1.0), (1.5, 1.95, 1.4), wm, .12, name='ambcab')
    box((x + 2.2, y, 1.42), (1.0, 2.0, .5), tmat('cglass', (.45, .62, .78), .2, .6), 0); box((x - .4, y - 1.01, 1.3), (3.9, .02, .35), red, 0, name='ambstripe')
    for dz, w_ in ((1.5, .5), (1.5, .16)): box((x - .4, y - 1.02, 1.95), (w_, .02, .5 if w_ < .3 else .16), red, 0, name='cross')
    for dy in (-.5, .5): rbox((x + 1.5, y + dy, 2.65), (.35, .3, .18), tmat('siren%d' % (dy > 0), (.95, .2, .2) if dy < 0 else (.2, .45, .95), .3, emit=.8), .04, name='siren')
    for dx in (-1.6, 2.1):
        for dy in (-.95, .95): cyl((x + dx, y + dy, .4), .4, .26, tire, 18, (P2, 0, 0), name='tire')
    into('set')
ambulance(72.5, 1.8, 'amb')

# ============================================================ 4. CARRO VISTO DE FRENTE (x 200): para-brisa, Gustavo dirigindo
XC = 200
into('set')
box((XC, 40, -.05), (14, 90, .1), asph, 0, name='road2'); box((XC, 40, .005), (.14, 90, .01), yellow, 0)
for sd in (-1, 1): box((XC + sd * 8.5, 40, .06), (3, 90, .12), walk, 0, name='walk2')
for k in range(9):
    for sd in (-1, 1):
        y = 4 + k * 8; h = R.uniform(5, 11); col = R.choice([(.98, .76, .4), (.5, .74, .95), (.95, .55, .45), (.6, .85, .55), (1, .65, .75)])
        rbox((XC + sd * 14, y, h / 2), (8, 7.5, h), tmat('b2%d%d' % (k, sd), col, .9), .05, name='bld2')
        for wy in (-2, 1.5):
            for wz in range(2, int(h) - 1, 3): box((XC + sd * 9.97, y + wy, wz), (.05, 1.2, 1.2), tmat('bwin', (.55, .7, .85), .3), 0)
for k in range(5):
    for sd in (-1, 1): tree_t(XC + sd * 7.6, 8 + k * 14, 3.6)
# carro: carroceria (camada da frente) e bancos (atras dos personagens)
CC = tmat('carG', (.86, .52, .86), .35, .5); TR = tmat('trim', (.24, .22, .28), .6); SEAT = tmat('seat', (.45, .27, .6), .8)
into('car_body')
rbox((XC, -1.25, .66), (1.84, 1.7, .62), CC, .14, name='hood')                 # capo (y -2.1..-.4)
for sd in (-1, 1):
    rbox((XC + sd * .87, .6, .66), (.12, 2.6, .62), CC, .05, name='door')      # portas (laterais baixas)
    rbox((XC + sd * .87, 1.9, .7), (.12, 1.0, .72), CC, .05)
    o = cyl((XC + sd * .8, -.62, 1.2), .045, .62, CC, 10, (math.radians(-38), 0, 0), name='apil')   # coluna A inclinada
    rbox((XC + sd * .8, .7, 1.2), (.08, .08, .62), CC, .02, name='bpil')
rbox((XC, .55, 1.53), (1.72, 2.0, .08), CC, .04, name='roof')
rbox((XC, -.42, .98), (1.66, .32, .14), TR, .03, name='dash')
cyl((XC + .42, -.28, 1.05), .17, .03, TR, 24, (math.radians(60), 0, 0), name='wheel')
for sd in (-1, 1): rbox((XC + sd * .98, -.4, 1.12), (.06, .14, .1), CC, .02, name='mirror')
for dx in (-.55, .55): rbox((XC + dx, -2.12, .7), (.36, .06, .16), tmat('hl', (1, .97, .8), .3, emit=.4), .03, name='hlight')
rbox((XC, -2.16, .42), (1.8, .1, .16), metal, .03, name='bumper'); rbox((XC, -2.15, .6), (.6, .05, .12), TR, .02, name='grille')
into('car_seat')
for dx in (-.42, .42):
    rbox((XC + dx, .45, .85), (.56, .14, .75), SEAT, .06, name='seatb'); rbox((XC + dx, .45, 1.32), (.3, .1, .2), SEAT, .04, name='headrest')
rbox((XC, 1.55, .85), (1.5, .14, .7), SEAT, .06, name='rseat')
box((XC, 2.05, 1.1), (1.6, .05, .9), tmat('cglass2', (.6, .78, .92), .2, .5), 0, name='rearwin')
rbox((XC, 1.0, .38), (1.66, 2.6, .14), TR, .02, name='floorC')
into('set')

# ---------------- luz (sol da manha) ----------------
world_flat((.95, .97, 1.0), float(os.environ.get('WS', .22)), sky_top=(.42, .68, .98))
sun((math.radians(48), 0, math.radians(25)), float(os.environ.get('SUN', 1.1)), (1, .95, .85), .1)
area((102, -9, 6), (math.radians(70), 0, 0), 120, (1, .98, .95), 30, 6, 'streetfill')
area((XC, -6, 2.5), (math.radians(82), 0, 0), 500, (1, .98, .95), 6, 3, 'carfill')
area((72, -10, 6), (math.radians(70), 0, 0), 100, (1, .98, .95), 26, 6, 'avfill')
blib.EXPO['v'] = float(os.environ.get('EXPO', -.45))

# ---------------- cameras ----------------
PF = 'caf_' if FINAL else 'ca_'
cam(PF + 'coz', (0, -3.4, 1.55), (0, 3.0, 1.12), 24)                                # cozinha do Itham
cam(PF + 'pote', (1.7, 1.9, .5), (.4, 3.8, .3), 28)                                  # baixo, perto do pote (Maranhao de perto)
cam(PF + 'porta', (1.6, .2, .95), (3.96, 1.7, .55), 26)                              # a porta da rua com a portinha do gato
cam(PF + 'cama', (.3, 2.2, .75), (-1.1, 4.3, .25), 28)                               # o cantinho do gato (cama)
cam(PF + 'jan', (.2, 1.2, 1.2), (1.7, 5.0, 1.6), 26)                                 # a janela (o papagaio entra)
cam('gq_quarto', (X2 - .3, -3.4, 1.55), (X2 - .3, 3.0, 1.18), 24)                    # quarto do Gustavo
cam('rd_casa', (102.0, -4.6, 1.55), (102.3, 9.0, 1.9), 26); CAMS[-1]['hide'] = ('car', 'car2', 'amb'); CAMS[-1]['sprites'] = {'car': ('car',)}
cam('rd_av', (72, -6.0, 1.6), (72, 9.0, 2.3), 24); CAMS[-1]['hide'] = ('car', 'car2', 'amb'); CAMS[-1]['sprites'] = {'car2': ('car2',), 'amb': ('amb',)}
cam('car_front', (XC, -5.7, 1.66), (XC, .2, 1.2), 44, fg=['car_body']); CAMS[-1]['hide'] = ('car', 'car2', 'amb')
CAMS = blib.CAMS
render_toon(ARGV or None)
