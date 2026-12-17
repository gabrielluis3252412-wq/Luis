# CENARIOS NOVOS de "40 Anos e uma Missao Impossivel: Sobreviva ao Exame!", no estilo toon do supermercado
# (cores chapadas e vivas, contorno preto do Freestyle). Lugares longe um do outro no mesmo arquivo (cada camera so ve o seu):
#   x ~ 0     CLINICA: sala de espera (cadeiras azuis, cartaz do Novembro Azul) e a PORTA DO CONSULTORIO com a placa
#   x ~ 20    CONSULTORIO: mesa do medico, quadro branco (os 3 passos sao desenhados no canvas), maca atras do biombo
#   x ~ 300   FEIRA livre: duas fileiras de barracas de lona listrada; a banca das melancias (as melancias sao 2D, caem)
#   x ~ 500   LADEIRA: no alto, o caminhao de mudancas e o mercadinho com carrinhos; a rua desce ate a piscina e a rua
#             do onibus (sprite 'bus', para poder sair andando)
#   x ~ 600   ONIBUS por dentro: corredor, bancos, catraca, motorista
#   x ~ 700   FACHADA da clinica: calcada, ponto de onibus (sprite 'bus2')
# A rua da casa do Itham (rd_casa, carro preto) e a cozinha (ca_*) vem do blender/set_casas.py.
# Uso: [RES=640x360 SAMP=6] /opt/zv/bin/python blender/set_exame.py [-- cam1 cam2 ...]
import sys, os, math, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toon import *
import blib, bpy

ARGV = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
RES = tuple(int(v) for v in os.environ.get('RES', '2112x1188').split('x'))
blib.R.seed(7); R = blib.R
s = reset_toon(RES, samples=int(os.environ.get('SAMP', 20)), look=os.environ.get('LOOK', 'Medium High Contrast'))
TEXVAR['v'] = float(os.environ.get('TEXV', .07))
P2 = math.pi / 2; D = math.radians
dark = tmat('dark', (.16, .17, .2), .6); white = tmat('white', (.97, .97, .96), .6); red = tmat('red', (.9, .24, .22), .5)
wood = tmat('wood', (.78, .52, .3), .7); yellow = tmat('yellow', (1, .84, .2), .6); metal = tmat('metal', (.75, .77, .8), .35, .5, metal=.3)
blue = tmat('blue', (.25, .5, .9), .5); green = tmat('green', (.3, .72, .4), .7); glassT = tmat('cglass', (.45, .62, .78), .2, .6)
asph = tmat('asph', (.42, .45, .5), .9); walk = tmat('walk', (.86, .85, .82), .9); grass = tmat('grass', (.42, .78, .32), .9)
txtD = tmat('txtD', (.1, .12, .2), .7); txtW = tmat('txtW', (1, 1, 1), .7)
GROUND = {}   # cenario -> caixas [x0, x1, y0, y1, altura] onde os bonecos pisam (calcadas)

def room(x0, x1, y0, y1, h, wallc, floorm, ceilc=(.98, .97, .94), base=(.97, .96, .92)):
    """sala aberta para a camera (y0): chao, teto, parede do fundo (y1) e laterais, rodape"""
    wm = tmat('w%.2f%.2f%.2f' % wallc, wallc, .9); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    box((cx, cy, -.05), (x1 - x0 + .2, y1 - y0 + .2, .1), floorm, 0, name='floor')
    box((cx, cy, h + .05), (x1 - x0 + .2, y1 - y0 + .2, .1), tmat('ceil%.2f' % ceilc[0], ceilc, .95), 0, name='ceil')
    box((cx, y1 + .05, h / 2), (x1 - x0 + .2, .1, h), wm, 0, name='wall')
    box((cx, y0 - .05, h / 2), (x1 - x0 + .2, .1, h), wm, 0, name='zfront')
    for x in (x0 - .05, x1 + .05): box((x, cy, h / 2), (.1, y1 - y0 + .2, h), wm, 0, name='wall')
    bm = tmat('base%.2f' % base[0], base, .7)
    box((cx, y1 - .01, .06), (x1 - x0, .03, .12), bm, 0, name='baseb')
    for x in (x0 + .01, x1 - .01): box((x, cy, .06), (.03, y1 - y0, .12), bm, 0, name='baseb')
    return wm

def hole_wall(o, loc, size):
    c = box(loc, size, None, 0, name='cut'); c.display_type = 'WIRE'; c.hide_render = True
    m = o.modifiers.new('cut', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'
    return c

def wall_near(x=None, y=None):
    wl = [o for o in bpy.data.objects if o.name.startswith('wall')]
    return sorted(wl, key=lambda o: abs(o.location.x - x) if x is not None else abs(o.location.y - y))[0]

def window_y(x, y, z, w, h, curt=None):
    """janela aberta na parede do fundo (normal em y), moldura branca e cortinas"""
    for dx in (-w / 2, w / 2): box((x + dx, y, z), (.08, .16, h + .08), white, 0, name='wfr')
    for dz in (-h / 2, h / 2): box((x, y, z + dz), (w + .08, .16, .08), white, 0, name='wfr')
    box((x, y, z), (.05, .1, h), white, 0); box((x, y, z), (w, .1, .05), white, 0)
    box((x, y - .1, z - h / 2 - .04), (w + .25, .2, .05), white, 0, name='sill')
    if curt:
        cm = tmat('curt%.2f' % sum(curt), curt, .9)
        for sd in (-1, 1): rbox((x + sd * (w / 2 + .12), y - .12, z + .05), (.32, .08, h + .35), cm, .03, name='curt')
        box((x, y - .14, z + h / 2 + .22), (w + .9, .04, .04), wood, 0, name='rod')

def window_x(x, y, z, w, h, inward=1):
    """janela na parede lateral (normal em x) com persiana horizontal"""
    for dy in (-w / 2, w / 2): box((x, y + dy, z), (.16, .08, h + .08), white, 0, name='wfr')
    for dz in (-h / 2, h / 2): box((x, y, z + dz), (.16, w + .08, .08), white, 0, name='wfr')
    bl = tmat('blind', (.96, .95, .9), .7)
    for k in range(7): box((x + inward * .09, y, z + h / 2 - .1 - k * .1), (.02, w, .05), bl, 0, name='blind')

def tree_t(x, y, h=4.0, col=(.32, .72, .3), z0=0):
    cyl((x, y, z0 + h * .35), .16, h * .7, tmat('trunk', (.5, .33, .2), .9), 10, name='trunk')
    for dz, r in ((h * .72, 1.3), (h * .95, .95)): sph((x, y, z0 + dz), r, tmat('leaf%.2f' % col[1], col, .9), 2, name='leaf')

def lamp_post(x, y, z0=0, side=-1):
    cyl((x, y, z0 + 2.3), .06, 4.6, dark, 10, name='lpost'); box((x - side * .35, y, z0 + 4.6), (.8, .12, .08), dark, 0)
    rbox((x - side * .75, y, z0 + 4.5), (.4, .3, .14), tmat('lhead', (1, .95, .7), .4), .03)

def bld_row(x0, x1, y, hmin, hmax, face=-1, zb=0, seed=0):
    """predios ao fundo (para nao ver o vazio), janelas na face voltada para a camera"""
    k = 0; x = x0
    while x < x1:
        w = R.uniform(5, 8); h = R.uniform(hmin, hmax); col = R.choice([(.98, .76, .4), (.5, .74, .95), (.95, .55, .45), (.6, .85, .55), (.78, .66, .95), (1, .65, .75)])
        rbox((x + w / 2, y, zb + h / 2), (w, 5, h), tmat('bld%d_%d' % (seed, k), col, .9), .05, name='bld')
        for wx in (-w / 4, w / 4):
            for wz in range(2, int(h) - 1, 3): box((x + w / 2 + wx, y + face * 2.53, zb + wz), (1.1, .05, 1.2), tmat('bwin', (.55, .7, .85), .3), 0)
        x += w + .1; k += 1

def toon_car(x, y, col, rot=0, cname='car', scale=1.0):
    into(cname)
    cm = tmat('car%.2f' % sum(col), col, .35, .5); tire = tmat('tire', (.1, .1, .12), .8)
    c, s_ = math.cos(rot), math.sin(rot); P = lambda dx, dy, dz: (x + (dx * c - dy * s_) * scale, y + (dx * s_ + dy * c) * scale, dz * scale)
    rbox(P(0, 0, .62), (4.2 * scale, 1.8 * scale, .72 * scale), cm, .14, (0, 0, rot), 'cbody')
    rbox(P(.25, 0, 1.2), (2.3 * scale, 1.62 * scale, .6 * scale), cm, .16, (0, 0, rot), 'ccab')
    box(P(.25, 0, 1.22), (2.1 * scale, 1.66 * scale, .42 * scale), glassT, 0, (0, 0, rot), 'cwin')
    for dx in (-1.35, 1.35):
        for dy in (-.86, .86): cyl(P(dx, dy, .36), .36 * scale, .24 * scale, tire, 18, (P2, 0, rot), name='tire'); cyl(P(dx, dy * 1.02, .36), .18 * scale, .25 * scale, metal, 14, (P2, 0, rot))
    into('set')

def bus(x, y, z0=0, cname='bus', sign='CENTRO'):
    """onibus urbano (frente para +x), lado direito (portas) para -y"""
    into(cname)
    bw = tmat('busw', (.97, .97, .95), .5, .4); bstripe = tmat('busst', (.15, .55, .85), .5); byel = tmat('busy', (1, .78, .15), .5); tire = tmat('tire', (.1, .1, .12), .8)
    L, Wd, Hh = 11.0, 2.5, 2.9
    rbox((x, y, z0 + .45 + Hh / 2), (L, Wd, Hh), bw, .18, name='busbody')
    box((x, y - Wd / 2 - .005, z0 + 1.0), (L - .4, .02, .45), bstripe, 0, name='busstripe')
    box((x, y - Wd / 2 - .006, z0 + 1.35), (L - .4, .02, .1), byel, 0, name='busstripe2')
    for k in range(7):   # janelas laterais
        box((x - 4.4 + k * 1.35, y - Wd / 2 - .01, z0 + 2.3), (1.15, .02, .9), glassT, 0, name='buswin')
    box((x + L / 2 + .005, y, z0 + 2.2), (.02, Wd - .3, 1.3), glassT, 0, name='buswind')   # para-brisa
    rbox((x + L / 2 + .01, y, z0 + 3.05), (.04, 1.7, .32), dark, .02, name='bussign')
    text3d(sign, (x + L / 2 + .04, y, z0 + 3.05), .22, (P2, 0, P2), tmat('busled', (1, .65, .1), .5, emit=1.5), .005, name='busled')
    for dx in (-3.6, 3.2):   # portas (lado -y)
        box((x + dx, y - Wd / 2 - .012, z0 + 1.7), (1.1, .02, 2.2), tmat('busdoor', (.35, .5, .62), .3, .5), 0, name='busdoor')
        box((x + dx, y - Wd / 2 - .014, z0 + 1.7), (.04, .02, 2.2), dark, 0)
    for dx in (-3.4, 3.4):
        for dy in (-Wd / 2, Wd / 2): cyl((x + dx, y + dy * .98, z0 + .5), .5, .3, tire, 20, (P2, 0, 0), name='tire'); cyl((x + dx, y + dy * 1.0, z0 + .5), .25, .31, metal, 14, (P2, 0, 0))
    for dy in (-.8, .8): rbox((x + L / 2 + .02, y + dy, z0 + .9), (.05, .32, .2), tmat('hl', (1, .97, .8), .3, emit=.4), .02, name='hlight')
    into('set')

# ============================================================ 1. CLINICA: sala de espera e porta do consultorio (x 0)
into('set')
floorC = tmat('floorC', (.95, .97, .98), .5, .3, col2=(.66, .84, .93), pattern='checker', scale=1.6)
wallC = room(-6, 6, -4, 6, 2.9, (.74, .92, .87), floorC, base=(.4, .62, .78))
# janela (fundo, a esquerda, acima das cadeiras): la fora arvore e ceu (passarinho e desenhado no canvas)
hole_wall(wall_near(y=6.05), (-3.0, 6.05, 1.85), (1.6, .4, .9))
window_y(-3.0, 5.98, 1.85, 1.6, .9, curt=(.98, .98, .95))
into('out'); sph((-2.4, 9.0, 2.2), 1.5, tmat('leafC', (.36, .74, .34), .9), 2, name='leaf'); cyl((-2.4, 9.0, .9), .16, 1.9, tmat('trunk', (.5, .33, .2), .9), 10)
box((-3, 10, 0), (12, 6, .02), grass, 0); into('set')
# PORTA DO CONSULTORIO (fundo, a direita): porta de madeira clara, batente branco, macaneta, placa azul (texto 3D)
DOOR = dict(x=3.2, y=5.95, w=.95, h=2.1)
rbox((DOOR['x'], 5.97, DOOR['h'] / 2), (DOOR['w'], .06, DOOR['h']), tmat('doorC', (.88, .66, .42), .6), .015, name='door')
for dx in (-.53, .53): box((DOOR['x'] + dx, 5.96, 1.1), (.1, .08, 2.22), white, 0, name='dframe')
box((DOOR['x'], 5.96, 2.21), (1.16, .08, .1), white, 0, name='dframe')
cyl((DOOR['x'] + .34, 5.9, 1.0), .035, .07, metal, 12, (P2, 0, 0), name='knob'); sph((DOOR['x'] + .34, 5.86, 1.0), .045, metal, 1)
rbox((DOOR['x'], 5.93, 1.6), (.62, .02, .26), tmat('plaque', (.18, .42, .8), .4, .4), .01, name='plaque')
box((DOOR['x'], 5.922, 1.6), (.56, .005, .2), tmat('plaquein', (.97, .98, 1.0), .5), 0)
text3d('CONSULTÓRIO', (DOOR['x'], 5.915, 1.64), .07, (P2, 0, 0), txtD, .002, name='ptxt')
text3d('DR. TJM RABEI', (DOOR['x'], 5.915, 1.555), .05, (P2, 0, 0), tmat('txtB', (.18, .42, .8), .6), .002, name='ptxt')
# cadeiras de espera (fileira de 4 no fundo e 3 na parede esquerda)
seatC = tmat('seatC', (.22, .55, .92), .5)
def chair_row(x0, y, n, axis='x', face=1):
    for k in range(n):
        if axis == 'x':
            x = x0 + k * .62; rbox((x, y, .45), (.54, .5, .07), seatC, .03, name='chairseat'); rbox((x, y + .24 * face, .78), (.54, .06, .55), seatC, .03, name='chairback')
        else:
            yy = y + k * .62; rbox((x0, yy, .45), (.5, .54, .07), seatC, .03, name='chairseat'); rbox((x0 - .24 * face, yy, .78), (.06, .54, .55), seatC, .03, name='chairback')
    if axis == 'x':
        box((x0 + (n - 1) * .31, y, .38), ((n - 1) * .62 + .54, .08, .05), metal, 0)
        for xx in (x0 - .2, x0 + (n - 1) * .62 + .2): box((xx, y, .2), (.05, .4, .4), metal, 0)
    else:
        box((x0, y + (n - 1) * .31, .38), (.08, (n - 1) * .62 + .54, .05), metal, 0)
        for yy in (y - .2, y + (n - 1) * .62 + .2): box((x0, yy, .2), (.4, .05, .4), metal, 0)
chair_row(-4.4, 5.55, 5, 'x', 1)
chair_row(-5.55, 1.6, 3, 'y', 1)
# mesinha com revistas, planta, bebedouro, relogio, cartaz do Novembro Azul
rbox((-5.2, 4.5, .25), (.6, .6, .5), white, .02, name='mtable')
for k, c in enumerate(((.95, .4, .4), (.4, .7, .95), (1, .8, .3))): rbox((-5.25 + k * .05, 4.45 + k * .04, .51 + k * .012), (.3, .22, .01), tmat('mag%d' % k, c, .6), .003, (0, 0, k * .4))
cyl((4.6, 5.55, .25), .25, .5, tmat('potC', (.95, .55, .3), .7), 18, r2=.2, name='pot')
for k in range(7): sph((4.6 + math.cos(k) * .2, 5.55 + math.sin(k) * .2, .8 + (k % 3) * .2), .26, tmat('leafP', (.3, .7, .35), .9), 1, name='leaf')
rbox((5.6, 3.6, .55), (.36, .36, 1.1), white, .03, name='cooler'); cyl((5.6, 3.6, 1.32), .16, .44, tmat('water', (.5, .78, .98), .15, .5), 16, name='galao')
cyl((-1.2, 5.96, 2.35), .24, .05, white, 28, (P2, 0, 0), name='clock'); cyl((-1.2, 5.93, 2.35), .26, .03, dark, 28, (P2, 0, 0))
rbox((1.15, 5.96, 1.55), (.8, .02, 1.1), tmat('poster', (.2, .45, .85), .7), .01, name='poster')
text3d('NOVEMBRO', (1.15, 5.945, 1.88), .11, (P2, 0, 0), txtW, .002, name='ptxt'); text3d('AZUL', (1.15, 5.945, 1.72), .17, (P2, 0, 0), txtW, .002, name='ptxt')
bpy.ops.mesh.primitive_torus_add(major_radius=.13, minor_radius=.035, location=(1.15, 5.94, 1.38), rotation=(P2, 0, 0))   # laco azul claro
tor = bpy.context.active_object; tor.data.materials.append(tmat('laco', (.6, .82, 1.0), .6)); link(tor)
text3d('CUIDE-SE!', (1.15, 5.945, 1.12), .08, (P2, 0, 0), txtW, .002, name='ptxt')
# recepcao (parede direita, na frente)
rbox((5.3, 1.2, .55), (1.1, 2.2, 1.1), tmat('recep', (.98, .96, .92), .6), .03, name='recep'); rbox((5.3, 1.2, 1.12), (1.2, 2.3, .05), wood, .01)
rbox((4.74, 1.2, .75), (.02, 1.4, .34), tmat('recepS', (.22, .55, .92), .5), .01, name='recepS')
text3d('RECEPÇÃO', (4.72, 1.2, .75), .13, (P2, 0, -P2), txtW, .002, name='ptxt')
# porta de entrada (vidro, parede esquerda, na frente)
box((-5.97, -1.6, 1.1), (.04, 1.4, 2.2), tmat('glassdoor', (.6, .82, .95), .1, .5), 0, name='glassdoor')
for dy in (-.72, .72): box((-5.96, -1.6 + dy, 1.1), (.08, .06, 2.24), metal, 0)
# luz de teto (paineis) e preenchimento
into('noline')
for x in (-3, 3): box((x, 2, 2.87), (1.2, .6, .02), temit('lampC', (1, 1, .97), 3.), 0, name='lamp')
into('set')
area((-3, 2, 2.8), (0, 0, 0), 110, (1, 1, .96), 1.4, 1.0, 'alC1'); area((3, 2, 2.8), (0, 0, 0), 110, (1, 1, .96), 1.4, 1.0, 'alC2')
area((0, -3.6, 2.0), (D(90), 0, 0), 190, (.98, 1, 1), 9, 2.5, 'fillC')

# ============================================================ 2. CONSULTORIO (x 20)
X2 = 20
floorD = tmat('floorD', (.93, .8, .62), .6, .3, col2=(.86, .72, .54), pattern='stripes', scale=2.4)
wallD = room(X2 - 4, X2 + 4, -4, 5, 2.9, (.84, .91, .99), floorD, base=(.97, .97, .98))
# quadro branco (fundo, a esquerda): os 3 passos sao desenhados no canvas
rbox((X2 - 2.3, 4.96, 1.5), (1.7, .05, 1.05), tmat('wbframe', (.75, .77, .8), .4, .4), .02, name='wboard'); box((X2 - 2.3, 4.93, 1.5), (1.6, .01, .95), tmat('wb', (.99, .99, .99), .3), 0, name='wbin')
box((X2 - 2.3, 4.88, .95), (1.4, .1, .04), metal, 0)
for k, c in enumerate(((.9, .2, .2), (.2, .4, .9), (.2, .7, .3))): cyl((X2 - 2.7 + k * .12, 4.86, .985), .015, .12, tmat('mk%d' % k, c, .5), 8, (0, P2, 0))
# diplomas atras da mesa
for k, dx in enumerate((-.3, .45)):
    rbox((X2 + 1.1 + dx, 4.96, 1.9 - k * .05), (.55, .03, .42), tmat('dipf', (.55, .35, .18), .6), .01, name='diploma'); box((X2 + 1.1 + dx, 4.94, 1.9 - k * .05), (.45, .005, .32), tmat('dip', (.99, .97, .9), .8), 0)
# mesa do medico, computador, cadeiras
rbox((X2 + 1.1, 3.3, .75), (1.7, .85, .05), tmat('desk', (.98, .98, .97), .5), .02, name='desk')
for dx in (-.8, .8): box((X2 + 1.1 + dx, 3.3, .37), (.06, .8, .74), tmat('deskleg', (.6, .62, .66), .5), 0)
rbox((X2 + 1.1, 3.62, .42), (1.5, .04, .6), tmat('desk', (.98, .98, .97), .5), .01)
rbox((X2 + 1.72, 3.45, 1.02), (.5, .04, .36), dark, .02, (0, 0, .5), name='monitor'); box((X2 + 1.72, 3.48, .82), (.06, .06, .12), dark, 0)
rbox((X2 + 1.55, 3.1, .79), (.42, .14, .02), tmat('kb', (.9, .9, .92), .5), .005, name='kb')
rbox((X2 + .55, 3.2, .8), (.22, .18, .07), tmat('phone', (.95, .3, .25), .5), .02, name='phonebase')   # base do telefone (o fone e 2D)
rbox((X2 + .75, 3.35, .78), (.2, .28, .03), tmat('folder', (1, .8, .3), .7), .005, (0, 0, .2))
rbox((X2 + 1.1, 4.05, .5), (.52, .5, .08), dark, .03, name='dchair'); rbox((X2 + 1.1, 4.32, .9), (.52, .07, .7), dark, .03); cyl((X2 + 1.1, 4.05, .25), .04, .45, metal, 8)
rbox((X2 + 1.0, 2.35, .45), (.48, .46, .06), tmat('pchair', (.3, .6, .9), .6), .02, name='pchair'); rbox((X2 + 1.0, 2.12, .75), (.48, .05, .5), tmat('pchair', (.3, .6, .9), .6), .02)
for ex in (-.2, .2):
    for ey in (-.2, .2): cyl((X2 + 1.0 + ex, 2.35 + ey, .22), .02, .44, dark, 6)
# biombo (esconde a maca, a direita) e a maca atras dele
for k in range(3): rbox((X2 + 2.55 + k * .5, 2.2 + k * .1, .95), (.5, .03, 1.7), tmat('screenB', (.75, .9, .98), .8), .02, (0, 0, (k - 1) * .25), name='biombo')
rbox((X2 + 3.2, 3.9, .7), (.7, 1.9, .14), tmat('maca', (.4, .72, .9), .6), .04, name='maca'); box((X2 + 3.2, 3.9, .78), (.5, 1.9, .01), white, 0)
for ex in (-.3, .3):
    for ey in (-.8, .8): cyl((X2 + 3.2 + ex, 3.9 + ey, .32), .025, .62, metal, 8)
# armario de vidro (esquerda) com caixas; porta para o corredor na parede esquerda; janela com persiana na direita
rbox((X2 - 3.6, 3.6, 1.0), (.6, 1.2, 2.0), white, .02, name='cabinet'); box((X2 - 3.29, 3.6, 1.3), (.02, 1.0, 1.1), glassT, 0)
for k, c in enumerate(((.95, .5, .5), (.5, .8, .95), (1, .85, .4), (.6, .9, .6))): rbox((X2 - 3.55, 3.3 + k * .2, 1.0 + (k % 2) * .38), (.3, .14, .16), tmat('cx%d' % k, c, .6), .01)
DOORD = dict(x=X2 - 3.97, y=1.0)
rbox((DOORD['x'], DOORD['y'], 1.05), (.06, .95, 2.1), tmat('doorC', (.88, .66, .42), .6), .015, name='door'); box((X2 - 3.98, DOORD['y'], 1.1), (.05, 1.12, 2.22), white, 0, name='dframe')
cyl((X2 - 3.9, DOORD['y'] - .34, 1.0), .035, .07, metal, 12, (0, P2, 0), name='knob')
hole_wall(wall_near(x=X2 + 4.05), (X2 + 4.05, 1.2, 1.6), (.4, 1.3, 1.0)); window_x(X2 + 3.98, 1.2, 1.6, 1.3, 1.0, -1)
into('out'); box((X2 + 7, 1.2, 1.5), (.1, 8, 5), tmat('skyD', (.6, .82, 1.0), .9), 0); into('set')
# planta, cesto
cyl((X2 - 3.4, -1.2, .22), .22, .44, tmat('potC', (.95, .55, .3), .7), 18, r2=.18, name='pot')
for k in range(6): sph((X2 - 3.4 + math.cos(k) * .18, -1.2 + math.sin(k) * .18, .72 + (k % 3) * .18), .22, tmat('leafP', (.3, .7, .35), .9), 1, name='leaf')
into('noline'); box((X2, 2, 2.87), (1.0, 1.0, .02), temit('lampD', (1, .99, .96), 3.), 0, name='lamp'); into('set')
area((X2, 2, 2.8), (0, 0, 0), 120, (1, .98, .95), 2.0, 2.0, 'alD'); area((X2, -3.6, 2.0), (D(90), 0, 0), 170, (.98, .99, 1), 7, 2.5, 'fillD')

# ============================================================ 3. FEIRA (x 300): rua fechada com barracas dos dois lados
XF = 300
box((XF, 15, -.05), (40, 60, .1), asph, 0, name='road')
for sd in (-1, 1): box((XF + sd * 9.5, 15, .06), (3, 60, .12), walk, 0, name='walk')
bld_row(XF - 22, XF + 24, 40, 7, 13, -1, 0, 1)
for sd in (-1, 1):
    for k in range(8):
        y = -4 + k * 7.0; h = R.uniform(6, 10); col = R.choice([(.98, .76, .4), (.5, .74, .95), (.95, .55, .45), (.6, .85, .55), (1, .65, .75)])
        rbox((XF + sd * 14, y, h / 2), (6, 6.8, h), tmat('fb%d%d' % (k, sd), col, .9), .05, name='bld')
        for wy in (-1.6, 1.6):
            for wz in range(2, int(h) - 1, 3): box((XF + sd * 10.97, y + wy, wz), (.05, 1.1, 1.2), tmat('bwin', (.55, .7, .85), .3), 0)
LONAS = [((.95, .3, .3), (1, 1, 1)), ((.25, .55, .95), (1, 1, 1)), ((1, .78, .2), (.95, .45, .2)), ((.3, .75, .4), (1, 1, 1)), ((.95, .5, .75), (1, 1, 1))]
FRUTA = [(1, .55, .1), (.9, .15, .15), (.55, .82, .25), (1, .86, .2), (.6, .25, .65)]
def barraca(cx, cy, face, k, goods=True, sign=None):
    """banca: mesa, 4 varas, lona listrada inclinada; face = lado para onde a banca olha (+1: +x, -1: -x)"""
    lc, lc2 = LONAS[k % len(LONAS)]
    rbox((cx, cy, .84), (1.1, 2.4, .06), tmat('mesa', (.86, .62, .38), .7), .01, name='banca')
    box((cx, cy, .45), (1.0, 2.3, .78), tmat('saia%d' % (k % 5), lc, .9), 0, name='saia')
    for dx in (-.55, .55):
        for dy in (-1.2, 1.2): cyl((cx + dx, cy + dy, 1.1 + (.2 if dx * face < 0 else 0)), .03, 2.2 + (.4 if dx * face < 0 else 0), metal, 8, name='vara')
    lm = tmat('lona%d' % (k % 5), lc, .8, col2=lc2, pattern='stripes', scale=4.5)
    poly([(-.7, -1.35, 0), (.7, -1.35, 0), (.7, 1.35, 0), (-.7, 1.35, 0)], [(0, 1, 2, 3)], lm, 'lona', (cx, cy, 2.3), (0, -face * D(16), 0))
    if goods:
        for j in range(3):
            y = cy - .75 + j * .75; col = FRUTA[(k + j) % 5]
            rbox((cx, y, .93), (.6, .6, .14), tmat('caixote', (.82, .6, .35), .8), .01, name='caixote')
            for q in range(6): thin(sph)((cx - .18 + (q % 3) * .18, y - .1 + (q // 3) * .2, 1.04), .085, tmat('fr%d' % ((k + j) % 5), col, .6), 1, name='fruta')
    if sign:
        rbox((cx + face * .6, cy, 1.95), (.04, 1.4, .34), white, .01, name='placa')
        text3d(sign, (cx + face * .63, cy, 1.95), .2, (P2, 0, face * P2), tmat('txtR', (.85, .15, .15), .6), .003, name='ptxt')
k = 0
for j in range(6):
    y = 1 + j * 3.6
    barraca(XF - 3.8, y, 1, k, sign=['FRUTAS', 'LEGUMES', 'PASTEL', None, 'BANANA', None][j]); k += 1
    if j == 1:   # banca das melancias (direita, perto da camera): mesa vazia (as melancias sao 2D), placa MELANCIA
        barraca(XF + 3.8, y, -1, 2, goods=False, sign='MELANCIA')
    else:
        barraca(XF + 3.8, y, -1, k + 2, sign=[None, None, 'TOMATE', None, 'LARANJA', None][j]); k += 1
# faixa "FEIRA LIVRE" atravessando a rua, la no fundo
for sd in (-1, 1): cyl((XF + sd * 6.5, 24, 2.3), .05, 4.6, metal, 8)
rbox((XF, 24, 4.0), (12.6, .05, .8), tmat('faixa', (1, .84, .2), .8), .01, name='faixa'); text3d('FEIRA LIVRE', (XF, 23.95, 4.0), .5, (P2, 0, 0), tmat('txtR', (.85, .15, .15), .6), .004, name='ptxt')
for sd in (-1, 1): tree_t(XF + sd * 9, 30, 4.4)
GROUND['fe_'] = []

# ============================================================ 4. LADEIRA (x 500): alto plano (y < 0), descida ate y = 40 (z -10), piscina e rua do onibus
XL = 500; YS, YE, ZB = 0., 40., -10.
def zr(y): return 0 if y <= YS else ZB if y >= YE else ZB * (y - YS) / (YE - YS)
ANG = math.atan2(-ZB, YE - YS); LEN = math.hypot(YE - YS, ZB)
def slab(x, w, y0, y1, z0, z1, m, t=.1, name='slab', lift=0):
    """laje inclinada de (y0, z0) a (y1, z1), largura w em x"""
    L_ = math.hypot(y1 - y0, z1 - z0); a = math.atan2(z1 - z0, y1 - y0)
    return box((x, (y0 + y1) / 2, (z0 + z1) / 2 - t / 2 + lift), (w, L_ + .02, t), m, 0, (a, 0, 0), name)
# rua: alto, descida, baixo; faixa central amarela tracejada
slab(XL, 7, -30, YS, 0, 0, asph, name='road'); slab(XL, 7, YS, YE, 0, ZB, asph, name='road'); slab(XL, 30, YE, 75, ZB, ZB, asph, name='road')
for y in range(-28, 40, 4): slab(XL, .14, y, y + 2, zr(y), zr(y + 2), yellow, .01, name='dash', lift=.012)
# calcadas dos dois lados (seguem a rua)
for sd in (-1, 1):
    for (a, b) in ((-30, YS), (YS, YE)): slab(XL + sd * 4.5, 2, a, b, zr(a), zr(b), walk, .12, name='walk', lift=.12)
GROUND['lb_'] = [[XL - 5.5, XL - 3.5, -30, 0, .12], [XL + 3.5, XL + 5.5, -30, 0, .12]]
# casas dos dois lados, descendo em degraus (fundacao de concreto ate o chao da rua)
CASAS = [(1, .88, .45), (.6, .9, .78), (1, .72, .6), (.72, .76, .98), (.98, .82, .55), (.7, .92, .85), (1, .7, .82)]
TELHA = [(.88, .28, .22), (.95, .55, .2), (.4, .5, .7), (.85, .35, .3)]
def casa(cx, cy, face, k, w=6.0, d=6.0, h=3.0):
    z0 = zr(cy + w / 2) if True else 0; z0 = min(zr(cy - w / 2), zr(cy + w / 2))
    wm = tmat('cw%d' % (k % 7), CASAS[k % 7], .85); rm = tmat('cr%d' % (k % 4), TELHA[k % 4], .7)
    rbox((cx, cy, z0 + h / 2), (d, w, h), wm, .02, name='house')
    box((cx, cy, z0 - 2.5), (d - .1, w - .1, 5.0), tmat('fund', (.78, .76, .72), .9), 0, name='fund')
    rh = 1.8; D2 = d / 2 + .35; W2 = w / 2 + .3
    poly([(-D2, -W2, 0), (-D2, W2, 0), (0, W2, rh), (0, -W2, rh), (D2, -W2, 0), (D2, W2, 0)], [(0, 1, 2, 3), (3, 2, 5, 4)], rm, 'roof', (cx, cy, z0 + h))
    for sd in (-1, 1): poly([(-d / 2, sd * w / 2, 0), (d / 2, sd * w / 2, 0), (0, sd * w / 2, rh)], [(0, 1, 2)], wm, 'gable', (cx, cy, z0 + h))
    fx = cx + face * (d / 2 + .02)
    rbox((fx, cy, z0 + 1.05), (.08, 1.0, 2.1), tmat('hd%d' % (k % 4), [(.25, .5, .9), (.9, .3, .3), (.3, .7, .45), (.95, .6, .2)][k % 4], .6), .02, name='hdoor')
    for dy in (-1.8, 1.8):
        box((fx, cy + dy, z0 + 1.7), (.05, 1.2, 1.0), tmat('hwin', (.55, .78, .95), .2, .5), 0, name='hwin')
        for dz in (-.5, .5): box((fx + face * .02, cy + dy, z0 + 1.7 + dz), (.08, 1.3, .08), white, 0)
        box((fx + face * .02, cy + dy, z0 + 1.7), (.08, .07, 1.08), white, 0)
for j, y in enumerate((-22, -15, 8, 15, 22, 29, 36)):     # lado esquerdo (x < 494): frente para +x
    if y == -15: continue
    casa(XL - 9, y, 1, j)
for j, y in enumerate((-22, 4, 11, 31, 38)):              # lado direito: deixa um terreno vazio em y 14..26 (camera de lado)
    casa(XL + 9, y, -1, j + 3)
# terreno vazio a direita: grama inclinada, arvore e banco
slab(XL + 9, 7, 14, 27, zr(14), zr(27), grass, .1, name='lot'); tree_t(XL + 12.5, 26.0, 4.0, z0=zr(26.0))
# mercadinho no alto (esquerda), com carrinhos vermelhos na frente
rbox((XL - 9.5, -14.5, 2.2), (6, 8, 4.4), tmat('merc', (.98, .95, .85), .8), .03, name='mercadinho')
box((XL - 6.48, -14.5, 1.3), (.05, 5, 2.0), tmat('mvit', (.55, .78, .95), .2, .5), 0, name='vitrine')
poly([(0, -4, 0), (0, 4, 0), (1.3, 4, -.5), (1.3, -4, -.5)], [(0, 1, 2, 3)], tmat('toldo', (.2, .65, .35), .7, col2=(1, 1, 1), pattern='stripes', scale=4), 'toldo', (XL - 6.45, -14.5, 3.0))
rbox((XL - 6.4, -14.5, 3.75), (.1, 6.5, .7), tmat('mplaca', (.2, .65, .35), .6), .02, name='mplaca'); text3d('MERCADINHO', (XL - 6.33, -14.5, 3.75), .45, (P2, 0, P2), txtW, .004, name='ptxt')
def cart3d(x, y, rot=0):
    cm = tmat('cartR', (.9, .26, .2), .5)
    rbox((x, y, .75), (.55, .85, .45), cm, .02, (0, 0, rot), name='cart'); box((x, y, .35), (.04, .7, .5), metal, 0, (0, 0, rot))
    for dx in (-.22, .22):
        for dy in (-.35, .35): cyl((x + dx, y + dy, .07), .07, .05, dark, 10, (0, P2, rot))
for k in range(3): cart3d(XL - 5.6, -17.3 + k * .3)
# CAMINHAO DE MUDANCAS no alto (direita), traseira para -y (rampa no chao), cabine para +y
TK = dict(x=XL + 2.2, y=-6.0)
into('truck')
bau = tmat('bau', (.97, .97, .95), .6); cabT = tmat('cabT', (.95, .5, .15), .5, .4); tire = tmat('tire', (.1, .1, .12), .8)
rbox((TK['x'], TK['y'], 2.15), (2.5, 6.0, 2.9), bau, .06, name='bau')
for sd in (-1, 1):
    box((TK['x'] + sd * 1.26, TK['y'], 2.1), (.02, 5.6, .7), cabT, 0, name='baust')
    text3d('MUDANÇAS', (TK['x'] + sd * 1.28, TK['y'] + .2, 2.1), .42, (P2, 0, sd * P2), txtW, .004, name='ptxt')
    text3d('RÁPIDAS', (TK['x'] + sd * 1.28, TK['y'] + .2, 1.55), .26, (P2, 0, sd * P2), tmat('txtO', (.95, .5, .15), .6), .004, name='ptxt')
# traseira aberta: o vao escuro (o interior e outro cenario) e as duas portas abertas encostadas nas laterais
box((TK['x'], TK['y'] - 3.0, 2.15), (2.2, .04, 2.6), tmat('bauin', (.18, .15, .13), .9), 0, name='bauhole')
for sd in (-1, 1): rbox((TK['x'] + sd * 1.32, TK['y'] - 3.0 - .55 + .0, 2.15), (.05, 1.1, 2.6), bau, .02, (0, 0, -sd * D(80)), name='baudoor')
box((TK['x'], TK['y'] - 3.0, .62), (2.5, .2, .2), dark, 0)
slab(TK['x'], 1.5, TK['y'] - 5.2, TK['y'] - 3.05, 0.02, .75, tmat('rampa', (.6, .62, .66), .5, .4), .06, name='rampa')
rbox((TK['x'], TK['y'] + 3.9, 1.5), (2.4, 1.8, 2.2), cabT, .12, name='cab'); box((TK['x'], TK['y'] + 4.81, 1.9), (2.0, .02, .8), glassT, 0)
for sd in (-1, 1): box((TK['x'] + sd * 1.21, TK['y'] + 4.0, 1.9), (.02, 1.0, .7), glassT, 0)
for dy in (-2.0, .6, 3.9):
    for sd in (-1, 1): cyl((TK['x'] + sd * 1.15, TK['y'] + dy, .5), .5, .35, tire, 20, (0, P2, 0), name='tire'); cyl((TK['x'] + sd * 1.33, TK['y'] + dy, .5), .25, .05, metal, 14, (0, P2, 0))
into('set')
# piscina no pe da ladeira (deck, agua, escada, guarda-sol) e a rua do onibus atras
ZP = ZB
box((XL, 44.5, ZP + .15), (12, .5, .3), tmat('mureta', (.95, .93, .88), .8), 0, name='mureta')       # mureta onde o carrinho bate
box((XL, 50, ZP + .06), (16, 11, .12), tmat('deck', (.95, .88, .72), .8), 0, name='deck')
box((XL, 50, ZP + .1), (10.4, 6.4, .06), tmat('borda', (.97, .97, .97), .6), 0, name='borda')
into('noline'); box((XL, 50, ZP + .135), (10, 6, .02), tmat('agua', (.35, .78, .95), .1, .6, col2=(.5, .88, 1.0), pattern='checker', scale=1.2), 0, name='agua'); into('set')
for dx in (-.25, .25): cyl((XL + 4.2 + dx, 47.2, ZP + .6), .03, .9, metal, 8)
cyl((XL - 6.5, 48, ZP + 1.25), .04, 2.5, white, 8); poly([(math.cos(a) * 1.4, math.sin(a) * 1.4, 0) for a in [i / 8 * 2 * math.pi for i in range(8)]] + [(0, 0, .5)],
    [(i, (i + 1) % 8, 8) for i in range(8)], tmat('gsol', (.95, .3, .3), .7, col2=(1, 1, 1), pattern='stripes', scale=6), 'gsol', (XL - 6.5, 48, ZP + 2.2))
for k in range(2): rbox((XL - 6 + k * 1.2, 52.5, ZP + .3), (.6, 1.6, .12), tmat('espre', (.3, .65, .95), .6), .03, (D(-8), 0, 0), name='espreguicadeira')
box((XL, 56, ZP + .5), (16, .08, 1.0), white, 0, name='cerca')
for x in range(-8, 9): cyl((XL + x, 56, ZP + .5), .03, 1.0, white, 6)
text3d('CLUBE', (XL - 4.5, 55.95, ZP + .55), .35, (P2, 0, 0), tmat('txtB', (.18, .42, .8), .6), .004, name='ptxt', line=False)
box((XL, 66.5, ZP + .06), (40, 3, .12), walk, 0, name='walk'); bld_row(XL - 20, XL + 22, 71, 6, 11, -1, ZB, 2)
bus(XL + 1.0, 61.6, ZP, 'bus', 'CLÍNICA')
cyl((XL + 7.5, 65.6, ZP + 1.25), .05, 2.5, dark, 8); rbox((XL + 7.5, 65.55, ZP + 2.4), (.6, .04, .4), tmat('pplaca', (.2, .45, .85), .6), .02)
GROUND['lb_pool'] = [[XL - 8, XL + 8, 44.5, 55.5, ZP + .12]]

# ============================================================ 5. ONIBUS POR DENTRO (x 600): corredor ao longo de +y, motorista na frente (y ~ 10.4, a esquerda)
XO = 600
floorO = tmat('floorO', (.45, .47, .52), .8); seatO = tmat('seatO', (.2, .45, .8), .7); poleO = tmat('poleO', (1, .82, .2), .4, .4)
box((XO, 5.5, -.05), (2.6, 13, .1), floorO, 0, name='floor'); box((XO, 5.5, 2.35), (2.6, 13, .1), tmat('ceilO', (.93, .93, .9), .9), 0, name='ceil')
for sd in (-1, 1):
    box((XO + sd * 1.3, 5.5, .45), (.1, 13, .9), tmat('busside', (.92, .92, .9), .8), 0, name='wall')
    box((XO + sd * 1.3, 5.5, 2.15), (.1, 13, .4), tmat('busside', (.92, .92, .9), .8), 0, name='wall')
    for k in range(9): box((XO + sd * 1.3, k * 1.3, 1.35), (.12, .12, 1.0), tmat('busside', (.92, .92, .9), .8), 0, name='wall')
box((XO, -.6, 1.2), (2.6, .1, 2.4), tmat('busside', (.92, .92, .9), .8), 0, name='wall')
for k in range(6):   # bancos duplos dos dois lados (de frente para +y)
    y = 1.2 + k * 1.25
    for sd in (-1, 1):
        rbox((XO + sd * .78, y, .48), (.85, .48, .1), seatO, .04, name='seat'); rbox((XO + sd * .78, y - .22, .85), (.85, .08, .7), seatO, .04, name='seatback')
        cyl((XO + sd * .36, y - .25, 1.2), .022, 2.4, poleO, 8, name='pole')
for sd in (-1, 1): cyl((XO + sd * .42, 5.5, 2.05), .02, 13, poleO, 8, (P2, 0, 0), name='rail')
# catraca e motorista: cabine na frente a esquerda, catraca a direita
rbox((XO + .65, 9.2, .5), (.5, .5, 1.0), tmat('catraca', (.7, .72, .76), .4, .4), .03, name='catraca')
for k in range(3): cyl((XO + .25, 9.2, .95), .02, .5, metal, 8, (0, P2, D(k * 120)))
rbox((XO - .65, 10.5, .5), (.6, .6, .1), dark, .03, name='dseat'); rbox((XO - .65, 10.25, .9), (.6, .08, .8), dark, .03)
cyl((XO - .65, 11.1, 1.05), .22, .04, dark, 24, (D(55), 0, 0), name='wheel'); rbox((XO, 11.5, .75), (2.5, .5, .5), tmat('dash', (.3, .3, .34), .7), .03, name='dash')
box((XO, 11.8, 1.6), (2.4, .05, 1.3), tmat('wind', (.65, .85, .98), .15, .5), 0, name='windshield')
into('out'); bld_row(XO - 30, XO + 30, 40, 6, 12, -1, 0, 3)
for sd in (-1, 1): box((XO + sd * 9, 5.5, 3), (.1, 40, 6), tmat('busout%d' % sd, (.62, .84, .99), .9), 0, name='skyO')
box((XO, 20, -.06), (40, 60, .1), asph, 0); into('set')
into('noline')
for y in (2.5, 5.5, 8.5): box((XO, y, 2.29), (.5, 1.6, .02), temit('lampO', (1, 1, .96), 2.5), 0, name='lamp')
into('set')
area((XO, 5.5, 2.2), (0, 0, 0), 160, (1, .99, .95), 1.2, 9, 'alO'); area((XO, -.3, 1.6), (D(-90), 0, 0), 60, (1, 1, 1), 2, 1.5, 'fillO')

# ============================================================ 6. FACHADA DA CLINICA (x 700)
XC = 700
box((XC, 3.5, -.05), (60, 7, .1), asph, 0, name='road'); box((XC, -2.5, .06), (60, 5, .12), walk, 0, name='walkN')
box((XC, 8.25, .06), (60, 2.5, .12), walk, 0, name='walkF'); box((XC, 7.02, .06), (60, .06, .13), tmat('curb', (.7, .7, .72), .8), 0)
for x in range(XC - 28, XC + 30, 4): box((x, 3.5, .005), (2.0, .14, .01), yellow, 0, name='dash')
GROUND['fc_'] = [[XC - 30, XC + 30, 7.0, 9.5, .12], [XC - 30, XC + 30, -5, 0, .12]]
rbox((XC, 13.5, 3.0), (14, 8, 6.0), tmat('clin', (.95, .97, 1.0), .8), .03, name='clinica')
box((XC, 9.48, 1.3), (2.2, .05, 2.4), tmat('cvidro', (.6, .82, .95), .15, .5), 0, name='cdoor'); box((XC, 9.46, 1.3), (.06, .06, 2.4), metal, 0)
for dx in (-4.5, -2.6, 2.6, 4.5): box((XC + dx, 9.48, 1.7), (1.4, .05, 1.2), tmat('hwin', (.55, .78, .95), .2, .5), 0, name='cwin')
for dx in (-4.5, -2.6, 2.6, 4.5): box((XC + dx, 9.48, 4.3), (1.4, .05, 1.2), tmat('hwin', (.55, .78, .95), .2, .5), 0, name='cwin')
rbox((XC, 9.4, 3.1), (7.5, .15, .9), tmat('cplaca', (.18, .42, .8), .5), .03, name='cplaca')
text3d('CLÍNICA DR. TJM RABEI', (XC, 9.3, 3.1), .5, (P2, 0, 0), txtW, .004, name='ptxt')
rbox((XC - 3.2, 9.1, .9), (.03, .03, .03), white, 0)
cyl((XC + 1.6, 9.0, .5), .08, 1.0, white, 8); box((XC + 1.6, 8.95, 1.15), (.3, .04, .5), tmat('cruz', (.9, .2, .2), .6), 0); box((XC + 1.6, 8.95, 1.15), (.5, .04, .16), tmat('cruz', (.9, .2, .2), .6), 0)
for sd in (-1, 1): rbox((XC + sd * 10.5, 13.5, 2.5), (6.5, 7.5, 5.0), tmat('viz%d' % sd, (1, .8, .55) if sd < 0 else (.7, .9, .8), .85), .03, name='bld')
bld_row(XC - 28, XC + 30, 24, 7, 13, -1, 0, 4)
# ponto de onibus (abrigo) a esquerda da clinica
for dx in (-1.2, 1.2): cyl((XC - 6 + dx, 8.9, 1.2), .05, 2.4, metal, 8)
box((XC - 6, 9.2, 2.45), (2.8, 1.0, .06), tmat('abrigo', (.2, .45, .85), .6), 0); box((XC - 6, 9.5, 1.3), (2.6, .04, 1.6), tmat('abv', (.7, .88, .98), .15, .4), 0)
rbox((XC - 6, 9.0, .45), (2.2, .4, .06), wood, .02)
tree_t(XC + 9, 8.8, 4.2); lamp_post(XC - 10, 8.9)
bus(XC - 10.5, 4.6, 0, 'bus2', 'CLÍNICA')

# ============================================================ 7. CAMINHAO POR DENTRO (x 800): bau de madeira, caixas, sofa;
# a traseira (y ~ -2.9) tem o vao aberto: as portas fechadas e a luz sao desenhadas no canvas; la fora, a rua no alto da
# ladeira um pouco abaixo do piso do bau (z -.8)
XT = 800
plyw = tmat('plyw', (.78, .6, .4), .8, col2=(.72, .54, .35), pattern='stripes', scale=3)
box((XT, 0, -.05), (2.4, 6.0, .1), tmat('tkfloor', (.55, .42, .3), .8), 0, name='floor')
box((XT, 0, 2.65), (2.4, 6.0, .1), plyw, 0, name='ceil')
for sd in (-1, 1): box((XT + sd * 1.2, 0, 1.3), (.1, 6.0, 2.6), plyw, 0, name='wall')
box((XT, 3.0, 1.3), (2.4, .1, 2.6), plyw, 0, name='wall')
for sd in (-1, 1): box((XT + sd * 1.05, -3.0, 1.3), (.35, .12, 2.6), plyw, 0, name='wall')   # batentes da traseira
box((XT, -3.0, 2.45), (2.4, .12, .4), plyw, 0, name='wall')
for k in range(4): box((XT - 1.14, -2 + k * 1.4, 1.2), (.03, .08, 2.2), tmat('ripa', (.5, .38, .26), .8), 0)
caixaM = tmat('caixaM', (.8, .62, .4), .9)
for (x, y, z, sx, sy, sz) in ((-.75, 2.4, .3, .6, .6, .6), (-.75, 2.4, .9, .55, .55, .55), (-.8, 1.6, .25, .5, .7, .5), (.8, 2.5, .35, .7, .6, .7),
                              (.85, 1.7, .25, .5, .5, .5), (.8, 2.5, 1.0, .5, .5, .6), (-.85, .6, .2, .45, .45, .4)):
    rbox((XT + x, y, z), (sx, sy, sz), caixaM, .01, name='caixa'); box((XT + x, y - sy / 2 - .005, z + sz * .1), (sx * .9, .01, .06), tmat('fita', (.85, .75, .55), .7), 0)
text3d('FRÁGIL', (XT - .75, 2.09, .32), .11, (P2, 0, 0), tmat('txtR', (.85, .15, .15), .6), .002, name='ptxt')
# sofa de lado (encostado a direita), tapete enrolado, abajur e um quadro embalado
sofaM = tmat('sofa', (.35, .62, .55), .8)
rbox((XT + .8, -.3, .25), (.75, 1.8, .45), sofaM, .08, name='sofa'); rbox((XT + 1.08, -.3, .65), (.2, 1.8, .7), sofaM, .06)
for dy in (-1.0, .4): rbox((XT + .8, -.3 + dy * .95, .5), (.75, .2, .55), sofaM, .06)
cyl((XT - .9, -.9, .18), .18, 1.6, tmat('tapete', (.85, .35, .3), .9, col2=(1, .85, .4), pattern='stripes', scale=6), 16, (P2, 0, 0), name='tapete')
cyl((XT - .85, -1.9, .02), .16, .04, dark, 16); cyl((XT - .85, -1.9, .6), .02, 1.2, metal, 8); cyl((XT - .85, -1.9, 1.25), .2, .3, tmat('abaj', (1, .9, .55), .6), 16, r2=.12)
rbox((XT + .9, -2.0, .6), (.08, .9, 1.1), tmat('embal', (.8, .82, .86), .5, .5), .02, name='quadro')
# la fora (atras da traseira): a rua no alto da ladeira, casas, ceu (mais baixa que o piso do bau)
into('out')
box((XT, -14, -.85), (30, 22, .1), asph, 0); box((XT + 3.5, -14, -.73), (2, 22, .12), walk, 0)
for k, x in enumerate((-5.5, 5.8)): rbox((XT + x, -12, .9), (5, 6, 3.4), tmat('cw%d' % k, CASAS[k + 2], .85), .02, name='house')
tree_t(XT + 2.8, -9.5, 4.0, z0=-.8)
into('set')
into('noline'); box((XT, .5, 2.58), (.4, 1.2, .02), temit('lampT', (1, .92, .75), 2.0), 0, name='lamp'); into('set')
area((XT, .5, 2.5), (0, 0, 0), 35, (1, .85, .6), .8, 2.0, 'alT')

# ---------------- luz (sol da manha) ----------------
world_flat((.95, .97, 1.0), float(os.environ.get('WS', .22)), sky_top=(.42, .68, .98))
sun((D(48), 0, D(25)), float(os.environ.get('SUN', 1.1)), (1, .95, .85), .1)
area((XF, -10, 6), (D(70), 0, 0), 140, (1, .98, .95), 30, 6, 'feirafill')
area((XL, -16, 6), (D(70), 0, 0), 120, (1, .98, .95), 24, 6, 'ladfill'); area((XL, 30, 2), (D(60), 0, 0), 160, (1, .98, .95), 26, 8, 'ladfill2')
area((XC, -9, 6), (D(70), 0, 0), 120, (1, .98, .95), 30, 6, 'fcfill')
blib.EXPO['v'] = float(os.environ.get('EXPO', -.45))

# ---------------- cameras ----------------
cam('cl_porta', (DOOR['x'], 1.7, 1.45), (DOOR['x'], 6.0, 1.22), 32)                    # a porta do consultorio (camera do lado de fora)
cam('cl_espera', (.4, -3.3, 1.6), (-.2, 6.0, 1.05), 24)                                  # sala de espera: cadeiras e a porta a direita
cam('cl_sogro', (.2, 1.6, 1.3), (-1.8, 6.0, .9), 28)                                  # o sogro sentado, mais perto
cam('cs_wide', (X2 + .2, -3.0, 1.6), (X2 + .2, 4.0, 1.1), 24)                            # consultorio inteiro
cam('cs_mesa', (X2 + 1.0, .9, 1.35), (X2 + 1.1, 4.4, 1.2), 30)                           # o medico na mesa (telefone)
cam('cs_quadro', (X2 + .6, 1.2, 1.45), (X2 - 2.2, 4.9, 1.35), 28)                        # o quadro branco
cam('cs_porta', (X2 + 1.6, 3.2, 1.5), (X2 - 4.0, .9, 1.15), 28)                          # a porta do consultorio vista de dentro
cam('fe_wide', (XF, -6.0, 2.2), (XF, 14, 1.0), 26)                                       # o corredor da feira
cam('fe_side', (XF - 1.4, 1.6, 1.5), (XF + 3.8, 5.0, .95), 28)                           # a banca das melancias
cam('fe_rev', (XF + .3, 26, 2.0), (XF, 6, 1.0), 26)                                      # contraplano: o Itham foge de bicicleta, o feirante grita
cam('lb_truck', (XL - 3.5, -15.5, 1.7), (TK['x'], -7.5, 1.3), 28)                        # a traseira do caminhao, a rampa e o mercadinho
cam('lb_top', (XL - .8, -4.0, 3.2), (XL, 26, -7.0), 26); CAMS[-1]['hide'] = ('truck',)     # do alto: a ladeira inteira, a piscina e o onibus la embaixo
cam('lb_side', (XL + 11.5, 21, zr(21) + 2.0), (XL, 19, zr(19) + .8), 30)                 # de lado: o carrinho cruzando a descida
cam('lb_pool', (XL - .5, 33, zr(33) + 2.4), (XL, 52, ZB + 1.0), 28); CAMS[-1]['hide'] = ('bus',); CAMS[-1]['sprites'] = {'bus': ('bus',)}
cam('on_int', (XO, -.2, 1.6), (XO, 10, 1.25), 24)                                        # onibus: corredor ate o motorista
cam('on_mot', (XO + .45, 11.45, 1.55), (XO - .55, 9.6, 1.0), 26)                          # o motorista e a catraca
cam('fc_ext', (XC - 1.5, -6.5, 1.7), (XC - 2.5, 9.0, 2.1), 26); CAMS[-1]['hide'] = ('bus2',); CAMS[-1]['sprites'] = {'bus2': ('bus2',)}
cam('tk_in', (XT + .25, 2.75, 1.5), (XT - .1, -3.0, 1.0), 24)                         # dentro do bau, olhando a traseira
cam('tk_door', (XT + .1, .4, 1.25), (XT, -3.0, 1.15), 30)                               # a traseira de perto (as portas abrem)
CAMS = blib.CAMS
# chao dos bonecos (calcadas) por camera: plates/ground.json
gj = os.path.join(blib.OUT, 'ground.json'); G = json.load(open(gj)) if os.path.exists(gj) else {}
for C in CAMS:
    for pre, B in GROUND.items():
        if C['name'].startswith(pre) or C['name'] == pre: G[C['name']] = B
json.dump(G, open(gj, 'w'))
render_toon(ARGV or None)
