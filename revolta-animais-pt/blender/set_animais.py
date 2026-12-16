# A REVOLTA DOS ANIMAIS: cenarios novos no estilo toon do supermercado (cores chapadas, contorno preto do Freestyle).
# Lugares no mesmo arquivo, longe um do outro (cada camera so ve o seu; so se constroi o que as cameras pedidas usam):
#   praca    x 0     praca da prefeitura: escadaria (8 degraus, y 10..13.6, topo 1,44 m), patamar, fachada com colunas
#                    (y 16), porta grande (2,8 x 3,4 m), telao (x -17), postes, arvores, predios em volta
#   hall     x 100   saguao da prefeitura: mesas, armarios, papeis; porta da frente no fundo (y 10) com parede inteira
#                    (colecao 'portaA') ou arrombada pelo elefante ('portaB')
#   gab      x 140   gabinete do prefeito: mesa, cadeira, bandeira, janela com a cidade, camera no tripe
#   sala     x 200   sala do Seu Ze: sofa (a chave e desenhada no canvas), porta do comodo (fundo), janela (esquerda)
#   banh     x 240   banheiro da loja: vaso, pia com ralo, espelho, porta aberta (esquerda)
#   beco     x 300   beco: paredes de tijolo, cacamba, latas, caixote, poste com luminaria, bueiro
# Luz: HORA=dia (comedia) ou HORA=tarde (abertura epica: por do sol atras da prefeitura, contraluz, entulho na praca).
# Uso: HORA=dia /opt/zv/bin/python blender/set_animais.py -- cam1 cam2 ...
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toon import *
import blib, toon
HORA = os.environ.get('HORA', 'dia')
ARGV = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
RES = tuple(int(v) for v in os.environ.get('RES', '2112x1188').split('x'))
blib.R.seed(31); R = blib.R
s = reset_toon(RES, samples=int(os.environ.get('SAMP', 18)), look=os.environ.get('LOOK', 'Medium High Contrast'))
toon.TEXVAR['v'] = float(os.environ.get('TEXV', .07))
import ne
from ne import *
culling()
P2 = math.pi / 2; D = math.radians

# cameras: nome -> (lugar, olho, alvo, lente, extras)
CAMS_DEF = {
    # abertura epica (HORA=tarde)
    'ep_wide':  ('praca', (0, -24, 2.4), (0, 6, 4.2), 24, {}),             # as duas tropas, a prefeitura atras, o sol
    'ep_anim':  ('praca', (3.5, -5, .55), (-10, 3, 3.4), 22, {}),          # contra-plongee: o exercito dos animais (elefante)
    'ep_hum':   ('praca', (-3.5, -5, .8), (10, 3, 1.7), 24, {}),           # os moradores com o Itham na frente
    'ep_ceu':   ('praca', (1.2, -7, .35), (-.5, 10, 14.5), 18, {}),        # olhando para o ceu: o salto (sol entre os dois)
    'ep_top':   ('praca', (0, -38, 19), (0, 4, 0), 26, {}),                # grua alta: a praca inteira em guerra
    # comedia (HORA=dia)
    'pr_wide':  ('praca', (0, -20, 2.0), (0, 8, 3.0), 24, {}),             # de frente: escadaria e prefeitura
    'pr_esc':   ('praca', (4.5, 2, 1.3), (-1, 12, 2.1), 26, {}),           # da praca subindo a escadaria
    'pr_top':   ('praca', (-1.6, 14.9, 3.15), (2, 2, .9), 24, {}),         # do patamar para a praca (Maranhao la em cima)
    'pr_side':  ('praca', (-13, -3, 1.6), (12, 2, 1.7), 24, {}),           # de lado: postes e arvores da direita
    'pr_telao': ('praca', (-3.5, -7, 1.55), (-17, 4.5, 4.4), 24, {}),      # por tras do Itham e do Seu Ze, o telao
    'pr_rev':   ('praca', (2, 12.5, 2.5), (0, -20, 1.3), 24, {}),          # da escadaria para a praca (moradores, predios)
    'pr_porta': ('praca', (2.6, 10.6, 2.2), (0, 16, 2.4), 26, {}),         # a porta da prefeitura (o elefante chegando)
    'pr_grp':   ('praca', (-3.0, 5.6, 1.5), (-7.4, 11.0, 1.3), 28, {}),   # final: o grupo ao pe da escadaria, o corrimao dourado da esquerda
    'pr_cor':   ('praca', (-6.5, 10.1, 1.85), (-8.45, 12.4, 1.6), 30, {}), # final: a Julia enrolada no corrimao dourado (de perto)
    # prefeitura por dentro
    'pf_porta': ('hall', (101.4, 2.6, 1.45), (100, 10, 1.9), 26, {'fg': ['portaA'], 'hide': ('portaB',)}),
    'pf_porta2': ('hall', (101.4, 2.6, 1.45), (100, 10, 1.9), 26, {'fg': ['portaB'], 'hide': ('portaA',)}),
    'pf_hall':  ('hall', (106.6, .6, 2.3), (97, 8, 1.1), 22, {'hide': ('portaA',)}),
    'gb_wide':  ('gab', (144.2, -.2, 2.0), (139.5, 5.2, 1.0), 24, {}),
    'gb_feed':  ('gab', (140, 1.75, 1.38), (140, 6, 1.22), 30, {}),        # o que a camera do tripe ve (vai para o telao)
    'gb_rev':   ('gab', (141.6, 7.1, 1.65), (139.3, 0, 1.15), 24, {}),
    # casa do Seu Ze
    'ze_sala':  ('sala', (200.2, -2.4, 1.6), (200, 5, 1.0), 24, {}),
    'ze_sofa':  ('sala', (200.9, 3.0, .95), (199.5, 6.3, .7), 30, {}),
    'ze_porta': ('sala', (201.0, 2.6, 1.05), (202.7, 7, 1.0), 28, {}),
    'ze_janela': ('sala', (200.2, 1.4, 1.25), (196, 3.8, 1.25), 26, {}),
    # banheiro da loja
    'bn_wide':  ('banh', (241.6, .35, 1.72), (239.4, 2.8, .7), 20, {}),
    'bn_vaso':  ('banh', (239.5, 1.35, .78), (239.0, 2.9, .42), 28, {}),
    'bn_pia':   ('banh', (240.4, 2.0, 1.3), (240.95, 3.0, .86), 32, {}),
    # beco
    'bc_wide':  ('beco', (300, -3, 1.7), (300, 14, 2.3), 24, {}),
    'bc_low':   ('beco', (299.2, 6.8, .42), (300.6, 10.2, 1.35), 24, {}),
    'bc_rev':   ('beco', (300.6, 16.5, 1.6), (300, 0, 2.2), 24, {}),
}
want = ARGV or [k for k in CAMS_DEF if k.startswith('ep_' if HORA == 'tarde' else 'pr_')]
LUGARES = {CAMS_DEF[c][0] for c in want}
print('HORA', HORA, 'cameras', want, 'lugares', LUGARES, flush=True)

red = M('red', (.9, .24, .22), .5); yellow = M('yellow', (1, .84, .2), .6); green = M('green', (.3, .68, .4), .7)
CORES = [(.98, .76, .4), (.5, .74, .95), (.95, .55, .45), (.6, .85, .55), (1, .65, .75), (.98, .9, .6), (.7, .6, .95), (.55, .85, .82)]
WALK = set()   # nomes de objetos em que se pisa (degraus, patamar): plates/ground.json

def tree_t(x, y, h=4.2, s=1.):
    cyl((x, y, h * .32 * s), .2 * s, h * .64 * s, M('trunk', (.5, .33, .2), .9), 10, r2=.14 * s, name='trunk')
    lm = M('leaf', (.32, .72, .3), .9)
    sph((x, y, h * .78 * s), 1.5 * s, lm, 2, (1, 1, .85), name='leaf'); sph((x + .7 * s, y - .3, h * .68 * s), 1.0 * s, lm, 2, name='leaf'); sph((x - .7 * s, y + .2, h * .7 * s), 1.05 * s, lm, 2, name='leaf')

def bench(x, y, rot=0.):
    bm = M('bench', (.85, .45, .25), .8)
    o1 = rbox((x, y, .45), (1.8, .45, .07), bm, .02, (0, 0, rot), name='banco'); o2 = rbox((x - math.sin(rot) * .22, y + math.cos(rot) * .22, .75), (1.8, .06, .4), bm, .02, (0, 0, rot), name='banco')
    for d_ in (-.75, .75): box((x + math.cos(rot) * d_, y + math.sin(rot) * d_, .22), (.08, .45, .44), dark, 0, (0, 0, rot))

def lamp_post(x, y, h=4.6, name='poste'):
    pm = M('ferroV', (.18, .32, .3), .5)
    cyl((x, y, .25), .2, .5, pm, 14, name=name + 'b'); cyl((x, y, h / 2), .085, h, pm, 12, name=name)
    box((x, y, h - .1), (.9, .08, .08), pm, 0)
    for d_ in (-.45, .45): sph((x + d_, y, h - .3), .2, M('globo', (.99, .97, .88), .3, emit=.4 if HORA == 'tarde' else 0), 2, name='globo'); cyl((x + d_, y, h - .08), .05, .14, pm, 8)

def building(x, y, w, d, h, col, face=-1, axis='y', win=(1.2, 1.4), shop=None):
    """predio colorido com janelas; face = lado da fachada (-1: para -y; +1: para +y); axis 'x' = fachada em x"""
    rbox((x, y, h / 2), (w, d, h) if axis == 'y' else (d, w, h), M('bld%.2f%.2f' % (col[0], col[1]), col, .9), .05, name='bld')
    wm = M('bwin', (.5, .7, .9), .3); fr = M('bframe', (.98, .97, .94), .7)
    nf = max(1, int((h - 1) / 3)); nw = max(1, int(w / 2.6))
    for f in range(nf):
        for k in range(nw):
            u = (k + .5) / nw - .5; z = 1.9 + f * 3 + (1.2 if shop and f == 0 else 0)
            if z + win[1] / 2 > h - .3: continue
            if axis == 'y':
                yy = y + face * (d / 2 + .01); box((x + u * w, yy, z), (win[0] + .16, .04, win[1] + .16), fr, 0); box((x + u * w, yy + face * .015, z), (win[0], .04, win[1]), wm, 0)
            else:
                xx = x + face * (d / 2 + .01); box((xx, y + u * w, z), (.04, win[0] + .16, win[1] + .16), fr, 0); box((xx + face * .015, y + u * w, z), (.04, win[0], win[1]), wm, 0)
    if shop:   # toldo listrado
        tm = M('toldo%.2f' % shop[0], shop, .8, col2=(.98, .97, .94), pattern='stripes', scale=5)
        if axis == 'y': rbox((x, y + face * (d / 2 + .5), 2.9), (w * .8, 1.0, .1), tm, .02, (face * D(18), 0, 0), name='toldo')
        else: rbox((x + face * (d / 2 + .5), y, 2.9), (1.0, w * .8, .1), tm, .02, (0, -face * D(18), 0), name='toldo')

# ============================================================ PRACA DA PREFEITURA (x 0)
def build_praca():
    into('set')
    pav = M('pracaP', (.86, .72, .6), .9, col2=(.76, .6, .5), pattern='checker', scale=.9)
    chao(0, -10, 80, 50, pav, 0, 'praca')
    chao(0, -45, 140, 20, M('rua', (.42, .42, .46), .9), -.01, 'rua')
    grass = M('grama', (.45, .78, .35), .9)
    for x in (-20, 20):
        for y in (-12, 0): cyl((x, y, .06), 3.2, .12, grass, 32, name='canteiro'); cyl((x, y, .06), 3.35, .1, M('meiofio', (.95, .94, .9), .7), 32, name='mfio')
    # escadaria: 8 degraus (espelho 18 cm, piso 45 cm) de y 10 a 13.6; patamar ate a fachada (y 16)
    stone = M('pedra', (.95, .93, .87), .8); stone2 = M('pedra2', (.88, .85, .78), .8)
    for k in range(8):
        y0 = 10 + k * .45; o = box((0, (y0 + 16) / 2, (k + 1) * .09), (16, 16 - y0, (k + 1) * .18), stone if k % 2 == 0 else stone2, 0, name='degrau%d' % k); WALK.add('degrau%d' % k)
    box((0, 14.8, .72), (16, 2.4, 1.44), stone, 0, name='patamar'); WALK.add('patamar')
    # muretas laterais em rampa (acompanham os degraus), com o corrimao dourado no topo (a Julia se enrola nele no final)
    cm = M('corrimao', (.92, .72, .3), .4, metal=.4)
    prof = [(9.6, 0), (16.1, 0), (16.1, 2.04), (13.6, 2.04), (9.6, .6)]
    for sx in (-8.45, 8.45):
        V = [(dx, y, z) for dx in (-.45, .45) for (y, z) in prof]
        F = [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)] + [(i, (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)]
        poly(V, F, stone2, 'mureta', (sx, 0, 0))
        a = math.atan2(1.44, 4.0); rbox((sx, 11.6, 1.32 + .06), (.62, math.hypot(4, 1.44), .12), cm, .04, (a, 0, 0), name='corrimao')
        rbox((sx, 14.85, 2.1), (.62, 2.5, .12), cm, .04, name='corrimao')
    # prefeitura: corpo, colunas, frontao, letreiro, porta grande, janelas
    wall = M('prefW', (.99, .93, .78), .85); trim = M('prefT', (.98, .98, .96), .7); roofm = M('prefR', (.45, .62, .85), .7)
    rbox((0, 22, 6), (34, 12, 12), wall, .05, name='prefeitura')
    for x in range(-15, 16, 6):
        if abs(x) < 8: continue
        for z in (3.6, 8.2): box((x, 15.98, z), (1.6, .05, 2.0), M('pwin', (.5, .7, .9), .3), 0); box((x, 15.99, z), (1.8, .03, 2.2), trim, 0)
    box((0, 15.98, 1.44 + 3.4 / 2 + .02), (3.3, .04, 3.55), trim, 0, name='dframe')
    box((0, 15.95, 1.44 + 1.7), (2.8, .04, 3.4), M('portaP', (.5, .3, .18), .7), 0, name='porta')
    box((0, 15.92, 1.44 + 1.7), (.05, .03, 3.3), M('portaP2', (.36, .2, .12), .7), 0)
    for dx in (-.25, .25): cyl((dx, 15.86, 1.44 + 1.6), .05, .12, M('gold', (.95, .78, .3), .4), 10, (P2, 0, 0))
    for x in (-6.8, -4.1, -1.8, 1.8, 4.1, 6.8): cyl((x, 15.2, 1.44 + 3.6), .38, 7.2, trim, 18, name='coluna'); cyl((x, 15.2, 1.44 + .15), .55, .3, trim, 18); cyl((x, 15.2, 1.44 + 7.1), .5, .3, trim, 18)
    box((0, 15.3, 1.44 + 7.6), (15.4, 1.6, .7), trim, 0, name='friso')
    poly([(-8, 0, 0), (8, 0, 0), (0, 0, 2.6)], [(0, 1, 2)], trim, 'frontao', (0, 14.55, 1.44 + 7.95))
    poly([(-8.2, 0, 0), (8.2, 0, 0), (0, 0, 2.7), (-8.2, 1.7, 0), (8.2, 1.7, 0), (0, 1.7, 2.7)], [(0, 1, 2), (3, 4, 5), (0, 2, 5, 3), (1, 2, 5, 4)], roofm, 'telhadoF', (0, 14.45, 1.44 + 8.0))
    text3d('PREFEITURA', (0, 14.48, 1.44 + 7.6), .5, m=M('letra', (.2, .3, .55), .6), name='letreiro')
    box((0, 22, 12.2), (34.4, 12.4, .4), trim, 0)
    # relogio na torre
    rbox((0, 24, 14), (5, 5, 4), wall, .04, name='torre'); poly([(-2.8, -2.8, 0), (2.8, -2.8, 0), (2.8, 2.8, 0), (-2.8, 2.8, 0), (0, 0, 2.6)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], roofm, 'cupula', (0, 24, 16))
    cyl((0, 21.46, 14.2), 1.3, .1, trim, 32, (P2, 0, 0), name='relogio'); cyl((0, 21.42, 14.2), 1.4, .06, dark, 32, (P2, 0, 0))
    box((0, 21.38, 14.5), (.1, .05, .7), dark, 0); box((.25, 21.38, 14.2), (.55, .05, .08), dark, 0)
    # mastros e bandeiras
    for x, c in ((-10.5, (.3, .62, .9)), (10.5, (.25, .7, .4))):
        cyl((x, 8.6, 4), .07, 8, M('mastro', (.85, .86, .9), .3, metal=.4), 10); sph((x, 8.6, 8.05), .12, M('gold', (.95, .78, .3), .4), 2)
        rbox((x + .9, 8.6, 7.2), (1.8, .03, 1.15), M('band%.1f' % c[0], c, .8), .01, name='bandeira')
    # telao (a imagem e desenhada no canvas sobre a tela: cantos em TELAO)
    tm = M('telaoF', (.16, .17, .2), .5)
    rbox((-17.2, 4.5, 5.0), (.5, 7.8, 4.6), tm, .06, name='telao')
    box((-16.93, 4.5, 5.0), (.04, 7.2, 4.0), M('telaoT', (.06, .07, .1), .2), 0, name='tela')
    for dy in (-2.6, 2.6): cyl((-17.3, 4.5 + dy, 1.4), .16, 2.8, tm, 12)
    rbox((-17.3, 4.5, .15), (1.2, 7, .3), tm, .03)
    # postes, arvores, bancos, lixeiras
    for x, y in ((11, 2), (14, -2.5), (-11, 2), (-14, -2.5), (11, -12), (-11, -12)): lamp_post(x, y)
    for x, y in ((20, -6), (-20, -6), (22, 8), (-22, 8)): tree_t(x, y, 4.6)
    for x, y in ((-20, -12), (20, -12), (-20, 0), (20, 0)): tree_t(x, y, 3.6, .8)
    for x, y, r in ((6.5, -9, 0), (-6.5, -9, 0), (16.5, 3.5, 0), (-16.5, -3, P2)): bench(x, y, r)
    for x, y in ((9, 4.5), (-9, 4.5)): cyl((x, y, .45), .3, .9, M('lixeira', (.95, .55, .2), .6), 16, name='lixeira')
    # predios em volta (laterais e atras da camera)
    for k in range(6):
        c = CORES[k % 8]; h = R.uniform(7, 12)
        building(-29, -24 + k * 8.2, 8, 7, h, c, 1, 'x', shop=CORES[(k + 3) % 8] if k % 2 == 0 else None)
        c = CORES[(k + 4) % 8]; h = R.uniform(7, 12)
        building(29, -24 + k * 8.2, 8, 7, h, c, -1, 'x', shop=CORES[(k + 5) % 8] if k % 2 else None)
    for k in range(8):
        c = CORES[(k + 2) % 8]; building(-28 + k * 8, -40, 7.6, 7, R.uniform(7, 13), c, 1, 'y', shop=CORES[(k + 1) % 8] if k % 3 == 0 else None)
    for x in (-24, 24): building(x, 22, 10, 10, 9, CORES[3 if x < 0 else 6], -1, 'y')
    if HORA == 'tarde':   # a praca depois da batalha: entulho, pedras soltas, banco quebrado, coluna caida
        into('ruina'); rm = M('ruina', (.9, .86, .78), .9); rm2 = M('ruina2', (.8, .74, .66), .9)
        for k in range(30):
            x = R.uniform(-15, 15); y = R.uniform(-14, 9); sz = R.uniform(.25, .7)
            rbox((x, y, sz * .35), (sz * R.uniform(.8, 1.6), sz, sz * .7), rm if k % 2 else rm2, .03, (R.uniform(-.4, .4), R.uniform(-.4, .4), R.uniform(0, 3)), name='pedra')
        cyl((-4.5, -1, .4), .38, 3.4, M('prefT', (.98, .98, .96), .7), 18, (P2, 0, D(30)), name='colunaC')
        for x, y in ((3, -2), (-7, 3), (8, -5)): rbox((x, y, .12), (1.6, 1.1, .24), rm2, .02, (0, 0, R.uniform(0, 3)), name='laje')
        into('set')

def luz_praca():
    if HORA == 'tarde':
        world_ne((1, .7, .55), .2, (1, .56, .26), (.5, .3, .62), .34, clouds=((.86, .36, .4), (.98, .55, .38), (1, .78, .5)), cloud_s=1.0)
        sun((D(80), D(0), D(172)), float(os.environ.get('SUN', 3.2)), (1, .58, .3), .05)    # sol baixo atras da prefeitura (contraluz)
        area((0, -24, 7), (D(72), 0, 0), 55, (1, .62, .5), 40, 8, 'fillT')
        blib.EXPO['v'] = float(os.environ.get('EXPO', -.75))
    else:
        world_ne((1, .97, .92), .3, (.99, .92, .8), (.36, .62, .96), .32, clouds=None)
        sun((D(38), D(10), D(-28)), float(os.environ.get('SUN', 1.6)), (1, .92, .78), .06)
        area((0, -24, 7), (D(72), 0, 0), 180, (1, .98, .95), 40, 8, 'fillD')
        blib.EXPO['v'] = float(os.environ.get('EXPO', -.7))

# ============================================================ SAGUAO DA PREFEITURA (x 100)
def build_hall():
    into('set'); X0 = 100
    floor = M('hallF', (.95, .9, .8), .5, col2=(.82, .72, .6), pattern='checker', scale=1.4)
    walls = ne.room(X0 - 8, X0 + 8, 0, 10, 4.2, (.95, .8, .58), floor, ceilc=(.98, .97, .94))
    for o in walls:
        if o.name.startswith('wallB'): bpy.data.objects.remove(o, do_unlink=True)   # o fundo e a parede da porta (portaA/B)
    trim = M('hallT', (.98, .98, .96), .7)
    # parede da porta: inteira (portaA) ou arrombada (portaB); la fora, o patamar ensolarado e o ceu
    wm = M('hallW', (.95, .8, .58), .9)
    def door_wall(cname, broken):
        into(cname)
        if not broken:
            box((X0 - 4.8, 10.05, 2.1), (6.4, .1, 4.2), wm, 0, name='wallP'); box((X0 + 4.8, 10.05, 2.1), (6.4, .1, 4.2), wm, 0, name='wallP')
            box((X0, 10.05, 3.8), (3.2, .1, .8), wm, 0, name='wallP')
            for dx in (-1.5, 1.5): box((X0 + dx, 9.98, 1.7), (.2, .14, 3.4), trim, 0, name='batente')
            box((X0, 9.98, 3.45), (3.2, .14, .2), trim, 0, name='batente')
        else:   # buraco maior e torto, batente caido no chao, rachaduras
            box((X0 - 5.6, 10.05, 2.1), (4.8, .1, 4.2), wm, 0, name='wallP'); box((X0 + 5.6, 10.05, 2.1), (4.8, .1, 4.2), wm, 0, name='wallP')
            box((X0, 10.05, 4.05), (6.4, .1, .3), wm, 0, name='wallP')
            for dx, h in ((-2.9, .9), (2.7, 1.3), (-2.6, .4)): box((X0 + dx, 10.05, 3.9 - h / 2), (.8, .1, h), wm, 0, (0, D(8 * dx), 0), name='lasca')
            rbox((X0 - 1.6, 8.6, .1), (.2, 3.4, .14), trim, .01, (0, 0, D(20)), name='batenteC'); rbox((X0 + 1.4, 8.9, .1), (2.8, .2, .14), trim, .01, (0, 0, D(-12)), name='batenteC')
            rbox((X0 - 2.4, 8.0, .05), (1.3, .06, 3.2), M('portaP', (.5, .3, .18), .7), .01, (P2 - .08, 0, D(28)), name='folhaC')
            rbox((X0 + 2.6, 8.4, .05), (1.3, .06, 3.2), M('portaP', (.5, .3, .18), .7), .01, (P2 - .05, 0, D(-35)), name='folhaC')
            for k in range(18): rbox((X0 + R.uniform(-3, 3), R.uniform(7.5, 9.8), .06), (R.uniform(.1, .35),) * 2 + (.12,), wm, .02, (0, 0, R.uniform(0, 3)), name='caco')
        into('set')
    door_wall('portaA', False); door_wall('portaB', True)
    into('out'); box((X0, 11.8, -.05), (20, 3.6, .1), M('pedra', (.95, .93, .87), .8), 0)
    box((X0, 32, -1.55), (80, 36, .1), M('pracaP', (.93, .82, .64), .9, col2=(.86, .72, .55), pattern='checker', scale=.9), 0)
    for k in range(6): building(X0 - 15 + k * 6, 40, 5.5, 5, R.uniform(7, 12), CORES[k % 8], -1, 'y')
    box((X0, 55, 6), (100, .2, 30), M('ceuL', (.62, .8, .98), .9), 0)
    for dx in (-6, -2.6, 2.6, 6): cyl((X0 + dx, 11.0, 4.0), .35, 6, M('prefT', (.98, .98, .96), .7), 16)
    into('set')
    # balcao de atendimento, mesas com computador e papeis, armarios, plantas, quadro, bandeira
    desk = M('mesaH', (.7, .48, .3), .7)
    rbox((X0 + 4.6, 6.6, .55), (3.4, .8, 1.1), M('balcao', (.35, .55, .8), .7), .04, name='balcao'); rbox((X0 + 4.6, 6.6, 1.12), (3.6, .95, .06), desk, .01)
    text3d('ATENDIMENTO', (X0 + 4.6, 6.18, .7), .22, m=trim, name='plaq')
    for x, y in ((X0 - 4.5, 4.0), (X0 - 4.5, 7.0), (X0 + 1.5, 3.0)):
        rbox((x, y, .74), (1.6, .8, .05), desk, .01, name='mesa'); [box((x + dx, y + dy, .36), (.06, .06, .72), dark, 0) for dx in (-.72, .72) for dy in (-.34, .34)]
        rbox((x - .3, y + .1, .98), (.5, .05, .36), dark, .01, name='monitor'); box((x - .3, y + .08, .98), (.44, .02, .3), M('tela', (.55, .8, .95), .3), 0)
        for k in range(3): box((x + .35 + k * .08, y - .1, .78 + k * .02), (.3, .4, .02), trim, 0, (0, 0, k * .2), name='papel')
        rbox((x, y + .8, .5), (.5, .5, .08), M('cadeira', (.2, .5, .75), .7), .02); cyl((x, y + .8, .25), .04, .5, dark, 8)
    for k, x in enumerate((X0 - 7.55, X0 - 7.55)):
        rbox((x, 2.5 + k * 1.4, 1.0), (.6, 1.2, 2.0), M('armario', (.75, .78, .82), .5, metal=.2), .02, name='armario')
        for dz in (.4, 1.0, 1.6): box((x + .31, 2.5 + k * 1.4, dz), (.02, 1.0, .02), dark, 0)
    for x in (X0 - 7.2, X0 + 7.2): ne.vaso(x, 9.2, 0, 1.4)
    rbox((X0 + 7.95, 3.5, 2.3), (.04, 1.4, 1.0), M('quadro', (.9, .8, .5), .7), .01); box((X0 + 7.92, 3.5, 2.3), (.03, 1.2, .8), M('quadroI', (.5, .75, .6), .7), 0)
    cyl((X0 + 6.8, 9.3, 1.4), .04, 2.8, M('mastro', (.85, .86, .9), .3, metal=.4), 8); rbox((X0 + 7.3, 9.3, 2.4), (.9, .02, .6), M('band0.3', (.3, .62, .9), .8), .01)
    into('noline')
    for x in (X0 - 4, X0 + 4): box((x, 5, 4.17), (1.6, 1.6, .03), temit('lampH', (1, .98, .92), 3.), 0)
    into('set')
    area((X0, 5, 4.0), (0, 0, 0), 170, (1, .96, .88), 10, 6, 'alH'); area((X0, -3, 2.2), (D(90), 0, 0), 110, (.97, .98, 1), 12, 3, 'fillH')
    area((X0, 12, 3), (D(-90), 0, 0), 300, (1, .95, .85), 6, 4, 'sunH')

# ============================================================ GABINETE DO PREFEITO (x 140)
def build_gab():
    into('set'); X0 = 140
    floor = M('gabF', (.62, .4, .25), .6, col2=(.55, .35, .2), pattern='stripes', scale=2.4)
    walls = ne.room(X0 - 5, X0 + 5, -1, 8, 3.3, (.62, .78, .62), floor, ceilc=(.98, .97, .94))
    back = [o for o in walls if o.name.startswith('wallB')][0]
    ne.hole(back, (X0 + 1.9, 8.05, 1.75), (2.2, .4, 1.6))
    trim = M('gabT', (.98, .97, .92), .7)
    for dx in (-1.1, 1.1): box((X0 + 1.9 + dx, 7.98, 1.75), (.1, .2, 1.7), trim, 0)
    for dz in (-.8, .8): box((X0 + 1.9, 7.98, 1.75 + dz), (2.3, .2, .1), trim, 0)
    box((X0 + 1.9, 7.98, 1.75), (.06, .1, 1.6), trim, 0)
    for sd in (-1, 1): rbox((X0 + 1.9 + sd * 1.45, 7.86, 1.85), (.35, .08, 2.1), M('cortG', (.75, .22, .25), .9), .03)
    into('out')   # a cidade la fora
    box((X0, 30, 0), (80, 40, .1), M('grama', (.45, .78, .35), .9), 0)
    for k in range(9): building(X0 - 14 + k * 3.6, 18 + (k % 3) * 2.5, 3, 3, R.uniform(4, 11), CORES[k % 8], -1, 'y')
    box((X0, 45, 10), (100, .2, 30), M('ceuL', (.62, .8, .98), .9), 0)
    into('set')
    # mesa grande, cadeira de couro, papeis, caneta, telefone, placa
    desk = M('mesaG', (.5, .3, .17), .6)
    rbox((X0, 5.0, .76), (2.4, 1.1, .08), desk, .02, name='mesaG'); rbox((X0, 5.25, .38), (2.3, .5, .72), desk, .02); [rbox((X0 + dx, 5.0, .38), (.5, 1.0, .72), desk, .02) for dx in (-.9, .9)]
    rbox((X0, 4.5, .815), (.5, .02, .12), M('placa', (.95, .8, .3), .4, metal=.4), .005, (D(-70), 0, 0), name='placa')
    for k in range(4): box((X0 - .55 + k * .05, 4.85, .81 + k * .006), (.42, .55, .006), trim, 0, (0, 0, k * .12), name='papel')
    rbox((X0 + .8, 5.1, .85), (.35, .25, .1), dark, .02, name='telefone')
    cyl((X0 + .55, 5.3, .86), .07, .12, M('caneca', (.95, .95, .95), .5), 14, name='cafe')
    rbox((X0, 6.05, .55), (.85, .75, .14), M('couro', (.25, .18, .14), .5), .05, name='cadeiraG'); rbox((X0, 6.4, 1.05), (.85, .16, 1.05), M('couro', (.25, .18, .14), .5), .06)
    cyl((X0, 6.05, .25), .05, .45, dark, 8)
    # bandeira, estante, retrato, tapete, planta
    cyl((X0 - 2.4, 7.4, 1.25), .035, 2.5, M('mastro', (.85, .86, .9), .3, metal=.4), 8); sph((X0 - 2.4, 7.4, 2.52), .06, M('gold', (.95, .78, .3), .4), 2)
    rbox((X0 - 2.0, 7.4, 2.0), (.8, .02, .55), M('band0.3', (.3, .62, .9), .8), .01, (0, 0, .1), name='bandeira')
    rbox((X0 - 4.75, 3.5, 1.1), (.45, 2.4, 2.2), desk, .02, name='estante')
    for k in range(4):
        for j in range(7): rbox((X0 - 4.6, 2.5 + j * .3, .35 + k * .5), (.18, .2, .36), M('livro%d' % ((j + k) % 4), CORES[(j + k) % 8], .8), .01, name='livro')
    rbox((X0 - .3, 7.96, 2.35), (.8, .03, .9), M('quadro', (.9, .8, .5), .7), .01); box((X0 - .3, 7.93, 2.35), (.64, .02, .74), M('quadroP', (.7, .6, .5), .8), 0)
    rbox((X0, 4.0, .005), (4, 3, .01), M('tapeteG', (.6, .2, .22), .9), .01)
    ne.vaso(X0 + 4.4, 7.4, 0, 1.6)
    # camera no tripe (filmando o prefeito): corpo, lente, tripe; a luz "AO VIVO" e desenhada no canvas
    cm = M('camC', (.18, .18, .2), .4)
    for a in (0, 2.1, 4.2): o = cyl((X0 + math.sin(a) * .25, 1.2 + math.cos(a) * .25, .6), .02, 1.25, cm, 6, (math.cos(a) * .2, -math.sin(a) * .2, 0), name='tripe')
    rbox((X0, 1.2, 1.25), (.32, .5, .3), cm, .03, name='camera'); cyl((X0, 1.5, 1.25), .1, .2, cm, 16, (P2, 0, 0), name='lente'); cyl((X0, 1.61, 1.25), .08, .02, M('vidroL', (.3, .45, .7), .2), 16, (P2, 0, 0))
    into('noline'); box((X0, 3.5, 3.27), (1.4, 1.4, .03), temit('lampG', (1, .98, .92), 3.), 0); into('set')
    area((X0, 3.5, 3.2), (0, 0, 0), 160, (1, .96, .88), 4, 4, 'alG'); area((X0, -2, 2.2), (D(90), 0, 0), 120, (.97, .98, 1), 6, 2.5, 'fillG')
    area((X0 + 1.9, 10, 2), (D(-90), 0, 0), 160, (1, .96, .9), 2.5, 2, 'winG')

# ============================================================ SALA DO SEU ZE (x 200)
def build_sala():
    into('set'); X0 = 200
    floor = M('salaF', (.86, .6, .38), .6, col2=(.78, .52, .32), pattern='stripes', scale=2.2)
    walls = ne.room(X0 - 4, X0 + 4, -3, 7, 2.8, (.98, .82, .55), floor, ceilc=(.98, .97, .94))
    left = [o for o in walls if o.name.startswith('wallL')][0]
    ne.hole(left, (X0 - 4.05, 3.8, 1.45), (.4, 1.3, 1.2))
    white2 = M('white2', (.98, .97, .95), .7)
    for dy in (-.65, .65): box((X0 - 3.98, 3.8 + dy, 1.45), (.16, .1, 1.3), white2, 0)
    for dz in (-.6, .6): box((X0 - 3.98, 3.8, 1.45 + dz), (.16, 1.4, .1), white2, 0)
    box((X0 - 3.86, 3.8, .82), (.3, 1.6, .06), white2, 0, name='peitoril')
    for sd in (-1, 1): rbox((X0 - 3.86, 3.8 + sd * .95, 1.6), (.06, .4, 1.7), M('cortZ', (.95, .5, .35), .9), .03)
    into('out'); box((X0 - 9, 3.8, 0), (10, 14, .1), M('grama', (.45, .78, .35), .9), 0); sph((X0 - 8, 4.5, 2.4), 1.6, M('leaf', (.32, .72, .3), .9), 2)
    box((X0 - 6.5, 3.8, .6), (.05, 10, 1.2), white2, 0); box((X0 - 16, 3.8, 6), (.2, 30, 14), M('ceuL', (.62, .8, .98), .9), 0); into('set')
    # porta do comodo (fundo, x 202.7): fechada (o motor abre/fecha com doorSwing); moldura branca
    box((X0 + 2.7, 6.97, 1.05), (1.05, .04, 2.12), white2, 0, name='dframe')
    rbox((X0 + 2.7, 6.94, 1.02), (.9, .05, 2.04), M('portaZ', (.55, .78, .9), .6), .01, name='porta')
    for dz in (.55, 1.45): rbox((X0 + 2.7, 6.91, dz), (.62, .02, .62), M('portaZ2', (.46, .68, .82), .6), .01)
    cyl((X0 + 2.38, 6.89, 1.0), .035, .05, M('gold', (.95, .78, .3), .4), 10, (P2, 0, 0), name='knob'); box((X0 + 2.38, 6.9, .9), (.04, .02, .06), dark, 0, name='fechadura')
    # sofa verde de 3 lugares (fundo-esquerda, de frente para a camera); braco direito em x 200.25
    sm = M('sofa', (.35, .62, .45), .9); sm2 = M('sofa2', (.3, .55, .4), .9)
    rbox((X0 - 1.0, 6.3, .25), (2.5, .9, .3), sm2, .06, name='sofaB'); rbox((X0 - 1.0, 6.65, .7), (2.5, .26, .8), sm, .1, name='sofaE')
    for dx in (-1.375, 1.375): rbox((X0 - 1.0 + dx, 6.3, .48), (.25, .95, .55), sm, .1, name='sofaBr')   # braco direito em x 200.375 (a Julia)
    for k in range(3): rbox((X0 - 1.8 + k * .8, 6.22, .47), (.76, .78, .16), sm, .07, name='almof')
    rbox((X0 - 1.6, 6.5, .75), (.42, .14, .38), M('almofY', (1, .82, .3), .9), .06, (D(-12), 0, D(8)), name='almofY')
    # mesinha de centro, tapete, TV na estante (direita), abajur, quadros, planta, terrario vazio (a casinha da Julia)
    rbox((X0 - .9, 4.6, .4), (1.2, .6, .05), M('mesaZ', (.72, .5, .3), .7), .02, name='mesinha'); [cyl((X0 - .9 + dx, 4.6 + dy, .2), .03, .4, dark, 6) for dx in (-.5, .5) for dy in (-.24, .24)]
    cyl((X0 - .9, 4.6, .48), .1, .12, M('xic', (.95, .4, .35), .5), 12)
    cyl((X0 - .7, 4.4, .005), 1.6, .01, M('tapeteZ', (.95, .75, .45), .9), 36, name='tapete')
    rbox((X0 + 3.7, 2.6, .35), (.5, 1.6, .7), M('rack', (.72, .5, .3), .7), .02); rbox((X0 + 3.7, 2.6, 1.0), (.08, 1.2, .7), dark, .02, name='tv'); box((X0 + 3.65, 2.6, 1.0), (.02, 1.1, .6), M('telaZ', (.15, .2, .3), .3), 0)
    cyl((X0 - 3.3, 6.4, .6), .04, 1.2, dark, 8); cyl((X0 - 3.3, 6.4, 1.25), .22, .32, M('abaj', (1, .9, .6), .7, emit=.3), 16, r2=.14)
    rbox((X0 - .9, 6.96, 1.75), (.7, .03, .5), M('quadro', (.9, .8, .5), .7), .01); box((X0 - .9, 6.93, 1.75), (.56, .02, .36), M('quadroIZ', (.5, .78, .9), .7), 0)
    rbox((X0 + 1.0, 6.96, 1.85), (.4, .03, .5), M('quadro', (.9, .8, .5), .7), .01); box((X0 + 1.0, 6.93, 1.85), (.3, .02, .38), M('quadroIZ2', (.95, .7, .6), .7), 0)
    ne.vaso(X0 - 3.4, 1.0, 0, 1.3)
    rbox((X0 + 3.7, 5.6, .6), (.5, 1.0, .04), M('mesaZ', (.72, .5, .3), .7), .01); box((X0 + 3.7, 5.6, .85), (.45, .9, .45), M('vidroT', (.75, .9, .85), .2), 0, name='terrario')
    into('noline'); box((X0, 3, 2.77), (1.0, 1.0, .02), temit('lampZ', (1, .98, .92), 3.), 0); into('set')
    area((X0, 3, 2.7), (0, 0, 0), 120, (1, .96, .88), 2, 2, 'alZ'); area((X0, -2.6, 2.0), (D(90), 0, 0), 150, (.97, .98, 1), 7, 2.5, 'fillZ')
    area((X0 - 6, 3.8, 1.6), (0, D(-90), 0), 140, (1, .95, .85), 1.4, 1.4, 'winZ')

# ============================================================ BANHEIRO DA LOJA (x 240)
def build_banh():
    into('set'); X0 = 240
    floor = M('banF', (.95, .95, .97), .4, col2=(.55, .75, .92), pattern='checker', scale=3.4)
    walls = ne.room(X0 - 2.2, X0 + 2.2, -.4, 3.3, 2.6, (.55, .8, .92), floor, ceilc=(.95, .95, .94))
    left = [o for o in walls if o.name.startswith('wallL')][0]
    ne.hole(left, (X0 - 2.25, .8, 1.05), (.4, .95, 2.1))
    tile = M('azulejo', (.92, .96, .98), .3, col2=(.62, .82, .95), pattern='checker', scale=7)
    box((X0, 3.29, .7), (4.4, .02, 1.4), tile, 0, name='azul'); box((X0 + 2.19, 1.45, .7), (.02, 3.7, 1.4), tile, 0, name='azul')
    box((X0 - 2.19, 2.5, .7), (.02, 1.6, 1.4), tile, 0, name='azul')
    for dy in (-.52, .52): box((X0 - 2.17, .8 + dy, 1.05), (.1, .1, 2.15), M('white2', (.98, .97, .95), .7), 0, name='dframeB')
    box((X0 - 2.17, .8, 2.15), (.1, 1.14, .1), M('white2', (.98, .97, .95), .7), 0, name='dframeB')
    into('out'); box((X0 - 4, .8, 0), (3.6, 3, .1), M('corrF', (.95, .9, .8), .6), 0); box((X0 - 5.8, .8, 1.5), (.1, 3, 3), M('corrW', (.98, .92, .7), .9), 0)
    rbox((X0 - 2.5, .1, 1.0), (.05, .9, 2.0), M('portaB', (.95, .55, .35), .6), .01, (0, 0, D(-70))); into('set')
    # vaso sanitario (tampa levantada) em x 239.0, y 2.9; caixa acoplada
    pm = M('loucaB', (.99, .99, .99), .25)
    cyl((X0 - 1.0, 2.88, .2), .2, .4, pm, 24, r2=.16, name='vasoP'); cyl((X0 - 1.0, 2.82, .42), .24, .07, pm, 28, name='vasoA')
    cyl((X0 - 1.0, 2.82, .45), .17, .02, M('agua', (.5, .78, .95), .1, emit=.05), 24, name='agua')
    rbox((X0 - 1.0, 3.1, .76), (.5, .2, .42), pm, .04, name='caixa'); box((X0 - .82, 3.0, .92), (.08, .04, .03), M('metalB', (.8, .82, .86), .3, metal=.4), 0)
    rbox((X0 - 1.0, 2.96, .74), (.46, .05, .55), pm, .1, (D(-8), 0, 0), name='tampa')
    # pia com coluna, ralo, torneira, espelho, sabonete
    cyl((X0 + .95, 3.08, .4), .08, .8, pm, 14, name='coluna'); rbox((X0 + .95, 2.95, .86), (.6, .42, .12), pm, .06, name='pia')
    cyl((X0 + .95, 2.93, .9), .2, .04, M('agua2', (.88, .94, .98), .2), 24); cyl((X0 + .95, 2.93, .925), .035, .01, dark, 16, name='ralo')
    cyl((X0 + .95, 3.15, 1.0), .02, .16, M('metalB', (.8, .82, .86), .3, metal=.4), 8); box((X0 + .95, 3.08, 1.08), (.03, .16, .03), M('metalB', (.8, .82, .86), .3, metal=.4), 0)
    rbox((X0 + .95, 3.27, 1.55), (.55, .03, .7), M('moldE', (.95, .7, .3), .6), .02); box((X0 + .95, 3.25, 1.55), (.48, .02, .62), M('espelho', (.8, .9, .96), .1, gloss=1), 0, name='espelho')
    rbox((X0 + .6, 2.98, .94), (.1, .06, .04), M('sabon', (1, .6, .75), .5), .015)
    cyl((X0 - 1.6, 3.2, .8), .06, .12, M('papel', (.99, .99, .97), .9), 14, (0, P2, 0), name='papelH'); box((X0 - 1.6, 3.27, .8), (.2, .02, .03), M('metalB', (.8, .82, .86), .3, metal=.4), 0)
    cyl((X0 + 1.9, 2.9, .2), .14, .4, M('lixoB', (.4, .7, .9), .6), 14)
    into('noline'); box((X0, 1.5, 2.57), (.8, .8, .02), temit('lampB', (1, .99, .96), 3.), 0); into('set')
    area((X0, 1.5, 2.5), (0, 0, 0), 22, (1, .98, .94), 1.2, 1.2, 'alB'); area((X0 + .5, -.2, 1.8), (D(90), 0, 0), 14, (.97, .98, 1), 2.5, 1.5, 'fillB')

# ============================================================ BECO (x 300)
def build_beco():
    into('set'); X0 = 300
    asf = M('asfB', (.5, .5, .54), .9)
    chao(X0, 12, 12, 40, asf, 0, 'beco')
    brick = M('tijolo', (.82, .45, .35), .9, col2=(.74, .38, .3), pattern='hstripes', scale=10)
    brick2 = M('tijolo2', (.62, .55, .7), .9, col2=(.55, .48, .62), pattern='hstripes', scale=10)
    box((X0 - 4.1, 12, 5), (.2, 40, 10), brick, 0, name='paredeE'); box((X0 + 4.1, 12, 4), (.2, 40, 8), brick2, 0, name='paredeD')
    for y in (2, 9, 16, 23):
        box((X0 - 3.98, y, 3.5), (.04, 1.1, 1.3), M('bwin', (.5, .7, .9), .3), 0); box((X0 - 3.97, y, 3.5), (.04, 1.26, 1.46), M('bframe', (.98, .97, .94), .7), 0)
        box((X0 + 3.98, y + 3, 3.0), (.04, 1.0, 1.2), M('bwin', (.5, .7, .9), .3), 0); box((X0 + 3.97, y + 3, 3.0), (.04, 1.16, 1.36), M('bframe', (.98, .97, .94), .7), 0)
    # escada de incendio (direita)
    fe = M('escadaI', (.2, .22, .26), .6)
    for z in (3.0, 5.6):
        box((X0 + 3.5, 12, z), (.9, 3, .06), fe, 0); box((X0 + 3.05, 12, z + .5), (.04, 3, .04), fe, 0)
        for k in range(7): box((X0 + 3.05, 10.6 + k * .45, z + .25), (.03, .03, .5), fe, 0)
    # cacamba verde, latas, sacos, caixote (o palanque do Maranhao), bueiro, poste com luminaria, poca
    rbox((X0 - 3.1, 7.0, .65), (1.4, 2.4, 1.3), M('cacamba', (.25, .6, .42), .6), .04, name='cacamba'); rbox((X0 - 3.1, 7.0, 1.36), (1.5, 2.5, .1), M('cacambaT', (.2, .5, .35), .6), .02, (0, D(-8), 0))
    for y in (3.0, 3.7): cyl((X0 + 3.4, y, .45), .3, .9, M('lata', (.7, .72, .76), .4, metal=.3), 16, name='lata'); cyl((X0 + 3.4, y, .92), .32, .06, M('lata', (.7, .72, .76), .4, metal=.3), 16)
    for x, y in ((X0 + 3.2, 4.6), (X0 - 2.2, 9.0)): sph((x, y, .3), .35, M('saco', (.15, .15, .18), .5), 2, (1, 1, .85), name='saco')
    wood_ = M('caixote', (.85, .62, .35), .8)
    rbox((X0 + .6, 10.2, .32), (.75, .65, .64), wood_, .02, name='caixote'); rbox((X0 + 1.5, 10.6, .25), (.6, .55, .5), wood_, .02, (0, 0, .3), name='caixote')
    for dz in (.12, .32, .52): box((X0 + .6, 9.86, dz), (.75, .02, .06), M('caixoteD', (.7, .48, .25), .8), 0)
    cyl((X0 - 1.0, 5.0, .005), .45, .02, M('bueiro', (.3, .3, .34), .5, metal=.3), 24, name='bueiro')
    for k in range(4): box((X0 - 1.0, 5.0 - .3 + k * .2, .02), (.7, .04, .01), dark, 0)
    lamp_post(X0 + 3.3, 13.5, 4.4, 'posteB')
    cyl((X0 + .8, 3.0, .003), .9, .006, M('poca', (.5, .65, .8), .1, gloss=1), 24, name='poca')
    # fim do beco: a rua com predios ensolarados
    for k in range(4): building(X0 - 9 + k * 6, 37, 5.5, 5, R.uniform(6, 12), CORES[(k + 2) % 8], -1, 'y', shop=CORES[k % 8] if k % 2 else None)
    chao(X0, 34, 40, 8, M('rua', (.42, .42, .46), .9), -.01, 'ruaB')
    # varais de roupa entre as paredes
    for y, c in ((6, (.95, .4, .4)), (15, (.4, .6, .95))):
        cyl((X0, y, 6.0), .01, 8.2, dark, 5, (0, P2, 0))
        for k in range(4): rbox((X0 - 2.4 + k * 1.5, y, 5.6), (.6, .02, .7), M('roupa%d' % k, CORES[(k * 3) % 8], .9), .01)
    area((X0, 6, 8), (0, 0, 0), 400, (1, .97, .9), 8, 30, 'alBc'); area((X0, -6, 3), (D(80), 0, 0), 200, (.97, .98, 1), 8, 4, 'fillBc')

if 'praca' in LUGARES: build_praca()
if 'hall' in LUGARES: build_hall()
if 'gab' in LUGARES: build_gab()
if 'sala' in LUGARES: build_sala()
if 'banh' in LUGARES: build_banh()
if 'beco' in LUGARES: build_beco()
if 'praca' in LUGARES: luz_praca()
else:
    world_ne((1, .97, .92), .3, (.99, .92, .8), (.36, .62, .96), .32)
    sun((D(40), D(10), D(-30)), float(os.environ.get('SUN', 1.6)), (1, .92, .78), .06)
    blib.EXPO['v'] = float(os.environ.get('EXPO', -.4))

REN = os.environ.get('RENAME')   # ex.: RENAME=pr_:pt_ grava as cameras da praca com outro nome (a praca no fim da tarde, cenas 6 a 8)
for nm in want:
    lug, eye, tgt, lens, ex = CAMS_DEF[nm]
    cam(nm.replace(*REN.split(':')) if REN else nm, eye, tgt, lens, fg=ex.get('fg'))
    CAMS[-1]['hide'] = ex.get('hide', ()) + (('ruina',) if HORA != 'tarde' else ())
    if lug != 'praca' and lug != 'beco': CAMS[-1]['expo'] = float(os.environ.get('EXPOI', -.2))

# chao em que se pisa (degraus e patamar): plates/ground.json, como no seca (tools/ground_js.py monta o engine/ground.js)
import json
from mathutils import Vector
bpy.context.view_layer.update(); B = []
for o in bpy.context.scene.objects:
    if o.type != 'MESH' or o.name.split('.')[0] not in WALK: continue
    bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
    B.append([round(min(v.x for v in bb), 3), round(max(v.x for v in bb), 3), round(min(v.y for v in bb), 3), round(max(v.y for v in bb), 3), round(max(v.z for v in bb), 3)])
p = os.path.join(blib.OUT, 'ground.json'); G = json.load(open(p)) if os.path.exists(p) else {}
for C in CAMS:
    if B: G[C['name']] = B
json.dump(G, open(p, 'w'))
render_toon(None)
