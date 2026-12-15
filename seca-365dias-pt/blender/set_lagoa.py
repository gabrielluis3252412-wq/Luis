# LAGOA NOVA (povoado com o poco comunitario) e a ESTRADA DE TERRA, estilo toon, com a seca avancando:
#   LG=1 chegada (Dia 120-150: roca ainda verde, poco com agua)   LG=2 seco (Dia 180-330)
#   LG=3 fim de tarde do Dia 364 (laranja)                       LG=4 Dia 365: ceu nublado, chao molhado (chuva)
# Lugares (cada camera so ve o seu):
#   povo    x 0     poco no meio do terreiro, casas de taipa caiadas, capela, juazeiro, a casa da familia com alpendre e banco
#   roca    x 300   roca do Antonio: fileiras de feijao/milho, cerca de varas pela metade, alpendre de palha
#   int     x 500   casa por dentro: fogao a lenha, mesa, pote, rede, janela para o ceu
#   est     x 1000  estrada de terra: mandacaru, xique-xique, arvores secas, placa de Lagoa Nova
# Uso: LG=1 /opt/zv/bin/python blender/set_lagoa.py [-- cam1 cam2 ...]
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toon import *
import blib, toon
LG = int(os.environ.get('LG', 1))
ARGV = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
RES = tuple(int(v) for v in os.environ.get('RES', '2112x1188').split('x'))
blib.R.seed(31); R = blib.R
s = reset_toon(RES, samples=int(os.environ.get('SAMP', 18)), look=os.environ.get('LOOK', 'Medium High Contrast'))
toon.TEXVAR['v'] = float(os.environ.get('TEXV', .07))
import ne
from ne import *
ne.SECO['v'] = {1: 1, 2: 2, 3: 2, 4: 2}[LG]; culling()
D = math.radians; P2 = math.pi / 2
MOLHADO = LG == 4

CAMS_DEF = {
    'chegada': ('povo', (-17, -17.5, 1.8), (0, 5, 1.5), 26, {}),             # chegada: placa, caminho e o povoado ao fundo
    'poco':    ('povo', (-4.6, -6.4, 1.65), (.4, 1.6, 1.1), 30, {'fg': ['poco_fg']}),   # poco com gente em volta
    'pococlose': ('povo', (1.6, -2.4, 1.25), (-.2, .4, .9), 34, {'fg': ['poco_fg']}),
    'pocodent': ('povo', (.0, .78, 1.9), (0, 1.04, -9), 30, {}),         # dentro da boca do poco, olhando a agua la embaixo (a corda e desenhada no motor)
    'praca':   ('povo', (9, -9, 1.65), (-4, 6, 1.6), 24, {'sp': {'carroca': ('carroca',)}}),   # terreiro: familia indo embora
    'ext':     ('povo', (10.5, 9.0, 1.5), (14.5, 15.6, 1.3), 26, {}),       # casa da familia: alpendre e banco
    'banco':   ('povo', (13.8, 11.3, 1.15), (14.4, 15.0, .95), 34, {}),     # banco do alpendre (close)
    'porta':   ('povo', (17.2, 10.2, 1.5), (13.4, 14.8, 1.4), 30, {}),      # porta da casa (Dona Lucia na porta)
    'ceu':     ('povo', (12.5, 12.8, 1.0), (-30, -40, 18), 22, {}),         # baixo, olhando o ceu e o horizonte
    'alto':    ('povo', (34, -30, 15), (4, 10, 0), 28, {}),                 # do alto e de longe: o povoado inteiro e o ceu (afastamento final)
    'roca':    ('roca', (292, -9, 1.7), (302, 6, 1.0), 26, {}),
    'cerca':   ('roca', (303.6, -3.6, 1.3), (300.0, 2.4, .9), 30, {}),
    'rega':    ('roca', (293.8, 2.7, 1.05), (299.5, 4.6, .45), 30, {}),    # dentro da roca, entre as fileiras (a cerca fica atras)
    'int':     ('int', (502.5, -2.6, 1.5), (500.6, 3.0, 1.1), 26, {}),
    'int2':    ('int', (498.2, 2.4, 1.55), (503.0, -2.6, 1.3), 26, {}),
    'estlong': ('est', (1000, -30, 1.7), (1001, 40, 2.6), 26, {}),         # estrada vindo para a camera
    'estlado': ('est', (1012, -2, 1.5), (996, 4, 1.4), 24, {}),             # de lado: caminhada (pan)
    'estbaixo': ('est', (1003.2, -8, .45), (999.6, 6, 1.9), 20, {'fg': ['est_fg']}),
    'estplaca': ('est', (1003.5, 36, 1.6), (996.5, 48, 1.6), 28, {}),
}
STAGE_CAMS = {1: ['chegada', 'poco', 'pococlose', 'ext', 'roca', 'cerca', 'rega', 'int', 'int2', 'estlong', 'estlado', 'estbaixo', 'estplaca'],
              2: ['poco', 'pococlose', 'pocodent', 'praca', 'ext', 'roca', 'cerca', 'rega', 'int', 'int2', 'ceu', 'banco'],
              3: ['ext', 'banco', 'ceu'],
              4: ['ext', 'banco', 'porta', 'ceu', 'alto', 'praca']}
want = [c[4:] if c[:3] == 'l%d_' % LG else c for c in ARGV] or STAGE_CAMS[LG]
LUGARES = {CAMS_DEF[c][0] for c in want}
print('LG', LG, 'cameras', want, flush=True)

# ---------------------------------------------------------------- materiais por estagio
if MOLHADO:
    chaoM = soil_mat('chaoMolhado', (.62, .42, .3), (.56, .37, .26), rough=.45, spec=.5)
else:
    chaoM = crack_mat('chaoLG%d' % LG, *({1: ((.8, .54, .32), (.55, .33, .2)), 2: ((.84, .58, .36), (.54, .32, .19)), 3: ((.84, .58, .36), (.54, .32, .19))}[LG]), .7, .03, col2=(.74, .49, .29), spec=.05)
cal = M('cal', (.97, .95, .9), .9)
TAIPA = [((.97, .95, .9), (.25, .5, .85), (.85, .4, .3)), ((.98, .85, .55), (.3, .6, .4), (.6, .35, .7)), ((.95, .7, .6), (.98, .95, .9), (.25, .5, .85)),
         ((.75, .88, .8), (.85, .4, .3), (.98, .82, .3)), ((.97, .95, .9), (.9, .55, .2), (.3, .6, .4))]

def casa_taipa(w=6, d=5, h=2.6, wallc=(.97, .95, .9), barc=(.25, .5, .85), doorc=(.85, .4, .3), alpendre=False, janelas=1, fechada=False):
    """casinha do sitio: paredes caiadas, barra colorida, telhado de duas aguas de telha, porta e janela de madeira"""
    with grp() as G:
        wm = M('tw%.3f' % sum(wallc), wallc, .9); bm = M('tb%.3f' % sum(barc), barc, .85)
        rbox((0, d / 2, h / 2), (w, d, h), wm, .03, name='casa'); box((0, -.012, .4), (w - .02, .02, .8), bm, 0, name='barra')
        rh = 1.5; ov = .5
        poly([(-w / 2 - ov, -ov, h), (w / 2 + ov, -ov, h), (w / 2 + ov, d / 2, h + rh), (-w / 2 - ov, d / 2, h + rh)], [(0, 1, 2, 3)], telha, 'telhado')
        poly([(-w / 2 - ov, d / 2, h + rh), (w / 2 + ov, d / 2, h + rh), (w / 2 + ov, d + ov, h), (-w / 2 - ov, d + ov, h)], [(0, 1, 2, 3)], telha, 'telhado')
        for sd in (-1, 1): poly([(sd * w / 2, 0, h), (sd * w / 2, d, h), (sd * w / 2, d / 2, h + rh)], [(0, 1, 2)], wm, 'oitao')
        box((0, d / 2, h + rh + .04), (w + 2 * ov, .25, .1), M('cumeeira', (.7, .32, .2), .8), 0)
        porta(-w * .2, doorc, white, .9, 2.0, aberta=False, tabuas=fechada)
        for k in range(janelas): janela(w * .22 + k * 1.4 - (janelas - 1) * .7, 1.45, .8, .9, doorc, white, aberta=not fechada)
        if alpendre:   # varanda com esteios de madeira e telhado
            for dx in (-w / 2 + .2, 0, w / 2 - .2): cyl((dx, -2.2, (h - .25) / 2), .09, h - .25, woodD, 8, name='esteio')
            poly([(-w / 2 - .3, -2.5, h - .3), (w / 2 + .3, -2.5, h - .3), (w / 2 + .3, -ov, h), (-w / 2 - .3, -ov, h)], [(0, 1, 2, 3)], telha, 'alpendre')
            box((0, -2.2, h - .3), (w + .4, .14, .12), woodD, 0)
            box((0, -1.2, .06), (w + .4, 2.6, .12), M('piso%d' % MOLHADO, (.8, .52, .38) if not MOLHADO else (.66, .4, .3), .7 if not MOLHADO else .35), 0, name='pisoAlp')
    return G.objs

def banco_madeira(x, y, rot=0., L=1.8):
    with grp() as G:
        rbox((0, 0, .45), (L, .38, .07), woodL if not MOLHADO else wood, .02, name='banco')
        for dx in (-L / 2 + .15, L / 2 - .15): rbox((dx, 0, .22), (.08, .34, .44), woodD, .01)
    return place(G.objs, (x, y, 0), rot)

def poco(x, y, nivel):
    """poco comunitario: boca de pedra, dois esteios, travessa com roldana, corda e balde; agua la embaixo (nivel em metros)"""
    st = M('pedraP', (.78, .74, .68), .9, col2=(.68, .64, .58), pattern='checker', scale=5.)
    outer = cyl((x, y, .45), 1.05, .9, st, 32, name='bocaPoco'); inner = cyl((x, y, -4.0), .8, 10.0, None, 32, name='cut'); inner.hide_render = True
    m = outer.modifiers.new('cut', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = inner; m.solver = 'EXACT'
    tube = cyl((x, y, -6.0), .82, 12.0, M('pocoIn', (.45, .38, .3), .95), 32, name='pocoTubo', cap=False)
    for p in tube.data.polygons: p.flip()
    bd = cyl((x, y, .91), 1.08, .06, concrete, 32, name='bordaPoco')   # borda de concreto: anel (o buraco e o mesmo da boca)
    m = bd.modifiers.new('cut', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = inner; m.solver = 'EXACT'
    cyl((x, y, -nivel), .8, .02, M('aguaPoco', (.15, .35, .5), .08, .9), 32, name='aguaPoco')
    for dx in (-1.25, 1.25): cyl((x + dx, y, 1.3), .1, 2.6, woodD, 8, name='esteioP')
    cyl((x, y, 2.5), .07, 2.7, woodD, 8, (0, P2, 0), name='travessa'); cyl((x, y, 2.38), .18, .1, metal, 18, (0, P2, 0), name='roldana')
    prev = blib.CUR['c']; into('baldepoco')   # corda e balde numa colecao propria: no plano de dentro do poco o motor desenha a corda descendo
    no_line(cyl)((x, y - .17, 2.38 - 1.0), .015, 2.0, M('corda', (.85, .72, .5), .9), 5, name='corda')
    balde(x + .0, y - .17, 1.05, (.55, .55, .58), s=.9)
    blib.CUR['c'] = prev
    rbox((x + 2.4, y + .6, .3), (1.6, .6, .6), concrete, .04, name='cocho'); box((x + 2.4, y + .6, .55), (1.4, .45, .02), M('aguaCocho', (.3, .55, .75), .1, .8) if LG == 1 or MOLHADO else M('cochoSeco', (.6, .56, .5), .9), 0)
    return inner

def carroca(x, y, rot=0.):
    """carroca de mao carregada (familia indo embora): duas rodas, grades, colchao, trouxas, cadeiras, galoes"""
    with grp() as G:
        rbox((0, 0, .85), (2.2, 1.3, .1), woodL, .02, name='leito')
        for sd in (-1, 1): rbox((0, sd * .62, 1.05), (2.2, .06, .35), wood, .01, name='grade')
        for sd in (-1, 1):
            cyl((.1, sd * .78, .55), .55, .08, woodD, 24, (P2, 0, 0), name='roda'); cyl((.1, sd * .78, .55), .12, .12, metal, 12, (P2, 0, 0))
        for sd in (-1, 1): cyl((-1.7, sd * .5, .85), .04, 1.6, woodD, 6, (0, P2, 0), name='varal')
        rbox((.2, 0, 1.05), (1.9, 1.1, .25), M('colchao', (.95, .85, .55), .9, col2=(.85, .4, .35), pattern='stripes', scale=10), .08, name='colchao')
        for k, c in enumerate(((.9, .35, .4), (.3, .55, .85), (.98, .8, .3))): sph((-.5 + k * .5, R.uniform(-.3, .3), 1.4), .3, M('trouxa%d' % k, c, .9), 2, (1, .9, .7), name='trouxa')
        galao(.7, .35, 1.15, (.3, .6, .95), .9); galao(.7, -.3, 1.15, (.95, .95, .95), .9)
        cadeira_fio(.3, .1, 0, s=.7).location.z = 1.15
    return place(G.objs, (x, y, 0), rot)

# ---------------------------------------------------------------- POVOADO
def build_povo():
    into('set')
    chao(-275, 20, 850, 1400, chaoM, 0, 'terreiro')
    if MOLHADO:   # pocas d'agua da chuva
        for k in range(16):
            cyl((R.uniform(-14, 22), R.uniform(-12, 18), .01), R.uniform(.4, 1.3), .01, M('poca', (.5, .6, .7), .05, .9), 24, name='poca').scale = (1, R.uniform(.5, .9), 1)
    nivel = {1: 3.0, 2: 6.5, 3: 8.5, 4: 8.0}[LG]
    into('poco_fg'); cut = poco(0, 1.0, nivel); into('set')
    m = bpy.data.objects['terreiro'].modifiers.new('poco', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = cut; m.solver = 'EXACT'   # o chao tem o buraco do poco (plano de dentro)
    # casas em volta do terreiro
    spots = [(-10, 7.5, D(12)), (-3.2, 10, 0), (4.2, 10.5, D(-6)), (-13, -1.5, D(70)), (17.5, 2, D(-80)), (-8, 18, 0), (6, 20, D(-10))]
    for k, (x, y, r) in enumerate(spots):
        c = TAIPA[k % 5]; fech = (LG >= 2 and k in (3, 5)) or (LG == 4 and k == 3)
        place(casa_taipa(R.choice([5.5, 6, 6.5]), 5, 2.6, c[0], c[1], c[2], janelas=1, fechada=fech), (x, y, 0), r)
    # a casa da familia (Gabriel, Dona Lucia e Seu Ze): alpendre com banco
    place(casa_taipa(7, 5.5, 2.7, (.98, .9, .62), (.3, .55, .4), (.25, .45, .8), alpendre=True, janelas=1), (14.5, 16.0, 0))
    banco_madeira(14.3, 14.55, 0); cadeira_fio(16.9, 14.6, D(-20))
    if LG == 1: balde(12.4, 14.7, .12, (.2, .5, .92), True)
    # capela
    cm = M('capela', (.98, .97, .94), .85); ct = M('capelaT', (.3, .55, .9), .7)
    rbox((-1, 30, 2.5), (5, 7, 5), cm, .03, name='capela'); poly([(-2.6, 0, 0), (2.6, 0, 0), (0, 0, 2.2)], [(0, 1, 2)], cm, 'frontao', (-1, 26.45, 5))
    box((-1, 26.45, 5.02), (5.4, .2, .14), ct, 0); box((-1, 26.42, 1.3), (1.2, .06, 2.4), ct, 0, name='portaC')
    rbox((-1, 26.5, 7.6), (.9, .5, 1.2), cm, .02, name='sineira'); box((-1, 26.45, 8.5), (.12, .1, .9), ct, 0); box((-1, 26.45, 8.7), (.5, .1, .12), ct, 0)
    # juazeiro grande (fica verde quase ate o fim), mandacarus, cerca, pedras
    juazeiro(-7, 2.5, 1.15, {1: 1, 2: 2, 3: 3, 4: 4}[LG])
    for x, y, h in ((-20, 6, 3.4), (24, 8, 2.8), (-21, -10, 3.0), (27, -6, 3.6), (-24, 22, 3.2), (6, -16, 2.6)): mandacaru(x, y, h)
    for x, y in ((-18, -8), (22, 22), (-26, 14), (30, 14)): pau_seco(x, y, R.uniform(3.5, 5))
    for k in range(6): xique(R.uniform(-25, 30), R.uniform(-18, -10))
    cerca_varas(-30, -14, -6, 1.3); cerca_varas(20, 34, -4, 1.3)
    for k in range(10): sph((R.uniform(-25, 30), R.uniform(-15, 25), 0), R.uniform(.2, .5), M('pedraL', (.72, .68, .62), .9), 1, (1, 1, .55), name='pedra')
    # placa na entrada (camera da chegada)
    cyl((-12.5, -12.2, .9), .07, 1.8, woodD, 8); rbox((-12.5, -12.2, 1.8), (1.7, .08, .55), woodL, .02, (0, 0, D(-35)), 'placa')
    text3d('LAGOA NOVA', (-12.5 - .03, -12.26, 1.8), .26, (P2, 0, D(-35)), M('placaT', (.15, .12, .1), .6), .005)
    # cisternas de placa (brancas, redondas) ao lado das casas
    for x, y in ((-14.5, 5.5), (8.5, 13.5)):
        cyl((x, y, .7), 1.5, 1.4, M('cisterna', (.96, .95, .92), .8), 32, name='cisterna'); cyl((x, y, 1.45), 1.55, .1, M('cisternaT', (.85, .84, .8), .8), 32, r2=1.2)
        box((x, y - 1.0, 1.52), (.5, .5, .06), M('tampaC', (.3, .5, .85), .6), 0)
    for k in range(5): balde(R.uniform(1.6, 2.8), R.uniform(-1.6, -.8), 0, [(.2, .5, .92), (.95, .35, .3), (.98, .8, .2)][k % 3], LG == 1 or MOLHADO, .95) if LG <= 2 or MOLHADO else None
    # roca ao fundo e serra
    for r in range(4):
        for c in range(26):
            x = -40 + c * 1.1; y = 40 + r * 1.3; hh = R.uniform(.5, 1.1) * (1 if LG == 1 else .7)
            thin(cyl)((x, y, hh / 2), .05, hh, M('ro%d' % LG, (.45, .6, .3) if LG == 1 else (.8, .68, .4), .9), 5, name='rocinha')
    serra(230, -500, 500, (38, 66), col=(.62, .58, .72) if LG != 3 else (.75, .52, .55), col2=(.74, .66, .76) if LG != 3 else (.88, .62, .58))
    into('carroca'); carroca(3.5, -4.5, D(180)); into('set')

# ---------------------------------------------------------------- ROCA DO ANTONIO
def build_roca():
    into('set')
    chao(300, 20, 300, 400, chaoM, 0, 'roca')
    for r in range(7):
        for c in range(20):
            x = 292 + c * .75 + R.uniform(-.06, .06); y = 1.2 + r * 1.0
            if LG == 1: hh = R.uniform(.45, .8); cl = (.35, .62, .3) if R.random() < .8 else (.6, .62, .3)
            else: hh = R.uniform(.3, .55); cl = (.72, .62, .35) if R.random() < .7 else (.5, .55, .3)
            if c % 2: continue
            thin(sph)((x, y, hh * .55), .3 * (hh / .6), M('pe%.2f' % cl[0], cl, .9), 2, (1, .8, .62), name='feijao')
    for r in range(8): box((299.5, 1.2 + r * 1.0, .02), (15.5, .35, .04), M('leira', (.7, .5, .32), .95), 0, name='leira')
    # cerca de varas pela metade (Dia 150) e o monte de varas
    cerca_varas(296.0, 304.5, .0, 1.3, falta=.45 if LG == 1 else 0.)
    for k in range(9): cyl((302.8 + R.uniform(-.3, .3), -.8 + R.uniform(-.2, .2), .08 + k * .03), .04, 1.6, M('vara', (.66, .52, .36), .9), 6, (0, P2, R.uniform(-.3, .3)), name='monte')
    cyl((301.6, -.55, .25), .25, .5, woodD, 12, name='toco')
    # alpendre de palha com tambor d'agua e ferramentas
    for dx, dy in ((-1.5, -1.2), (1.5, -1.2), (-1.5, 1.2), (1.5, 1.2)): cyl((289 + dx, 4 + dy, 1.2), .08, 2.4, woodD, 8, name='esteio')
    poly([(-2.0, -1.7, 2.4), (2.0, -1.7, 2.4), (2.0, 1.7, 2.6), (-2.0, 1.7, 2.6)], [(0, 1, 2, 3)], M('palha', (.92, .8, .45), .95, col2=(.82, .68, .38), pattern='stripes', scale=12), 'palha', (289, 4, 0))
    cyl((289.8, 4.6, .45), .35, .9, M('tambor', (.25, .5, .8), .5), 18, name='tambor')
    for k in range(3): cyl((288.3 + k * .3, 5.2, .8), .025, 1.6, woodL, 6, (D(12), 0, 0), name='cabo')
    balde(290.6, 3.3, 0, (.2, .5, .92), LG == 1); balde(291.0, 3.0, 0, (.95, .35, .3), False)
    juazeiro(313, 9, 1.0, {1: 1, 2: 2, 3: 3, 4: 4}[LG])
    for x, y, h in ((285, 12, 3.4), (310, -6, 2.6), (318, 4, 3.0)): mandacaru(x, y, h)
    place(casa_taipa(6, 5, 2.6, *TAIPA[1]), (281, 16, 0), D(25))
    serra(220, -200, 800, (36, 60), seed=5)

# ---------------------------------------------------------------- CASA POR DENTRO (x 500)
def build_int():
    into('set')
    x0, x1, y0, y1, h = 497, 504, -3.2, 3.4, 2.7
    wm = M('taipaI', (.95, .86, .7), .95); fl = M('pisoI', (.72, .45, .3), .8, col2=(.66, .4, .27), pattern='checker', scale=1.0)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    box((cx, cy, -.05), (x1 - x0 + .2, y1 - y0 + .2, .1), fl, 0)
    walls = [box((cx, y1 + .05, h / 2), (x1 - x0 + .2, .1, h), wm, 0, name='wallB'), box((cx, y0 - .05, h / 2), (x1 - x0 + .2, .1, h), wm, 0, name='wallF'),
             box((x0 - .05, cy, h / 2), (.1, y1 - y0 + .2, h), wm, 0, name='wallL'), box((x1 + .05, cy, h / 2), (.1, y1 - y0 + .2, h), wm, 0, name='wallR')]
    bm = M('barI', (.3, .55, .45), .85)
    box((cx, y1 - .005, .4), (x1 - x0, .02, .8), bm, 0); box((x0 + .005, cy, .4), (.02, y1 - y0, .8), bm, 0); box((x1 - .005, cy, .4), (.02, y1 - y0, .8), bm, 0)
    # teto de telha com caibros aparentes
    box((cx, cy, h + .3), (x1 - x0 + .4, y1 - y0 + .4, .05), M('telhaI', (.72, .38, .24), .9, col2=(.62, .32, .2), pattern='hstripes', scale=8), 0)
    for k in range(9): box((x0 + .3 + k * .8, cy, h + .2), (.08, y1 - y0, .1), woodD, 0, name='caibro')
    box((cx, cy, h + .12), (x1 - x0, .14, .14), woodD, 0, name='linha')
    # janela no fundo (ceu) e porta lateral aberta
    hole(walls[0], (501.8, y1 + .05, 1.5), (1.0, .4, 1.0)); janela_in(501.8, y1 + .02, 1.5, 1.0, 1.0, (.3, .55, .4))
    hole(walls[3], (x1 + .05, 1.6, 1.0), (.4, .9, 2.0)); box((x1, 1.6, 1.05), (.05, 1.1, 2.15), woodD, 0)
    # fogao a lenha de tijolo com chapa de ferro e fogo
    rbox((498.6, 2.7, .45), (2.2, .9, .9), M('tijoloF', (.85, .42, .3), .9, col2=(.78, .38, .27), pattern='checker', scale=7), .02, name='fogao')
    box((498.6, 2.7, .91), (2.0, .75, .04), M('chapa', (.18, .17, .18), .5), 0, name='chapa')
    box((498.0, 2.24, .45), (.5, .02, .35), temit('fogo', (1, .5, .15), 6.) if LG != 4 or True else dark, 0, name='boca')
    for dx, c in ((-.5, (.55, .3, .2)), (.25, (.6, .6, .62))): cyl((498.6 + dx, 2.75, 1.05), .22, .25, M('panela%.2f' % c[0], c, .5, .4), 18, name='panela')
    cyl((499.6, 3.25, 1.9), .12, 1.8, M('chamine', (.85, .42, .3), .9), 10, name='chamine')
    for k in range(6): cyl((497.5 + (k % 3) * .1, 2.0 - k // 3 * .12, .07 + (k // 3) * .1), .05, .8, woodD, 6, (0, P2, D(80)), name='lenha')
    # mesa com banco, pote de barro na forquilha, rede, oratorio, folhinha, candeeiro
    rbox((501.6, .2, .38), (1.6, .8, .06), woodL, .01, name='mesa'); [rbox((501.6 + dx, .2 + dy, .19), (.07, .07, .38), woodD, .01) for dx in (-.7, .7) for dy in (-.32, .32)]
    rbox((501.6, -.55, .23), (1.5, .3, .05), woodL, .01, name='banco'); [rbox((501.6 + dx, -.55, .11), (.06, .26, .22), woodD, .01) for dx in (-.6, .6)]
    cyl((501.4, .25, .47), .09, .12, M('caneca', (.9, .9, .92), .5), 14); cyl((501.9, .1, .45), .14, .08, M('prato', (.95, .95, .95), .5), 18)
    cyl((503.4, 2.9, .45), .05, .9, woodD, 6); sph((503.4, 2.9, 1.08), .3, M('pote', (.78, .42, .26), .85), 2, (1, 1, 1.1), name='pote'); cyl((503.4, 2.9, 1.42), .09, .12, M('pote', (.78, .42, .26), .85), 12)
    rede((497.05, -1.6, 2.0), (499.6, -3.15, 2.0), .9, .9, (.35, .55, .9), (.98, .95, .88))
    rbox((503.9, -.6, 1.7), (.06, .5, .5), M('oratorio', (.3, .5, .85), .7), .02, name='oratorio'); box((503.86, -.6, 1.7), (.02, .36, .36), M('santoI', (.98, .88, .6), .7), 0)
    rbox((500.5, 3.37, 1.75), (.42, .02, .55), white, .005, name='folhinhaL'); box((500.5, 3.36, 1.93), (.42, .01, .17), M('folhaT', (.9, .25, .2), .6), 0)
    cyl((502.9, 3.3, 1.6), .02, .1, metal, 6, (P2, 0, 0)); cyl((502.9, 3.2, 1.45), .06, .2, M('candeeiro', (.75, .6, .3), .4, .5), 10)
    for k in range(3): galao(497.4 + k * .35, -2.8, 0, (.3, .6, .95) if k != 1 else (.95, .95, .95), .85)
    rbox((503.5, -2.5, .4), (.7, .5, .8), wood, .02, name='bau')
    box((cx, 9, 2), (20, .2, 6), M('foraI', (.95, .82, .6), .85), 0, name='fora'); chao(cx, 6, 30, 12, chaoM, -.1, 'fora')
    area((cx, y0 + .4, 2.2), (D(90), 0, 0), 140, (1, .95, .85), 6, 2, 'fillI'); point((498.1, 2.0, .5), 60, (1, .55, .2), .2, 'fogoL')

# ---------------------------------------------------------------- ESTRADA DE TERRA (x 1000)
def build_est():
    into('set')
    chao(1000, 50, 800, 1400, crack_mat('caatinga', (.8, .54, .32), (.55, .33, .2), .8, .025, col2=(.74, .49, .29), spec=.05), -.04, 'caatinga')
    # estrada que vem do fundo fazendo curva (faixa de terra clara com trilhas de roda)
    est = soil_mat('estrada', (.88, .66, .44), (.84, .6, .4)); pts = []
    for i in range(41):
        t = i / 40; y = -40 + t * 160; x = 1000 + math.sin(t * 3.2) * 6 * t + t * 4; pts.append((x, y))
    verts, faces = [], []
    for i, (x, y) in enumerate(pts):
        w = 3.4; verts += [(x - w, y, 0), (x + w, y, 0)]
        if i: faces.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    poly(verts, faces, est, 'estrada', (0, 0, .005))
    for i in range(0, 40):
        for dx in (-1.0, 1.0):
            (x, y), (x2, y2) = pts[i], pts[i + 1]
            no_line(box)(((x + x2) / 2 + dx, (y + y2) / 2, .012), (.35, math.dist((x, y), (x2, y2)) + .05, .01), M('trilha', (.78, .56, .36), .95), 0, (0, 0, -math.atan2(x2 - x, y2 - y)), 'trilha')
    for k in range(40):
        y = R.uniform(-20, 110); side = R.choice((-1, 1)); x = 1000 + side * R.uniform(6, 30)
        if abs(y - 0) < 8 and abs(x - 1000) < 9: continue
        rr = R.random()
        if rr < .35: mandacaru(x, y, R.uniform(2.4, 4.0))
        elif rr < .65: pau_seco(x, y, R.uniform(3, 5.5))
        elif rr < .85: xique(x, y, R.uniform(.8, 1.3))
        else: sph((x, y, 0), R.uniform(.5, 1.4), M('lajedo', (.74, .7, .64), .9), 2, (1.4, 1, .55), name='lajedo')
    mandacaru(1006.5, -1.5, 3.6); pau_seco(992.5, 3, 4.8); xique(994.5, -2.5)
    for x, y in ((1004.5, 2.5), (996, 9)): sph((x, y, 0), .9, M('lajedo', (.74, .7, .64), .9), 2, (1.5, 1, .5))
    cerca_arame([(1007, -20), (1007, -10), (1007.5, 0), (1008, 10), (1009, 20), (1010, 30)])
    # placa de Lagoa Nova (perto do fim)
    cyl((1001.5, 44, .9), .07, 1.8, woodD, 8); rbox((1001.5, 44, 1.8), (1.9, .08, .55), woodL, .02, (0, 0, D(-25)), 'placaE')
    text3d('LAGOA NOVA 3 km', (1001.5 - .02, 43.95, 1.8), .2, (P2, 0, D(-25)), M('placaT', (.15, .12, .1), .6), .005)
    # caveira de boi na estaca (seca) e primeiro plano da camera baixa
    rbox((1009, 10, 1.28), (.35, .25, .22), M('osso', (.95, .93, .86), .8), .06, name='caveira')
    for sd in (-1, 1): cyl((1009 + sd * .3, 10, 1.42), .04, .45, M('osso', (.95, .93, .86), .8), 6, (0, sd * D(60), 0), r2=.01)
    into('est_fg'); xique(1002.6, -6.2, 1.1); mandacaru(1004.2, -5.6, 1.8, .8); into('set')
    serra(260, 600, 1400, (44, 70), seed=9)

if 'povo' in LUGARES: build_povo()
if 'roca' in LUGARES: build_roca()
if 'int' in LUGARES: build_int()
if 'est' in LUGARES: build_est()

# ---------------------------------------------------------------- luz por estagio
LUZ = {1: dict(amb=(1, .97, .92), ws=.3, horiz=(.99, .9, .74), top=(.36, .62, .95), sun=2.2, scol=(1, .9, .74), rot=(D(28), D(8), D(35))),
       2: dict(amb=(1, .95, .86), ws=.32, horiz=(1, .9, .72), top=(.46, .66, .93), sun=2.4, scol=(1, .88, .68), rot=(D(26), D(8), D(35))),
       3: dict(amb=(1, .82, .66), ws=.3, horiz=(1, .62, .3), top=(.5, .45, .72), mid=.4, sun=2.0, scol=(1, .62, .32), rot=(D(76), 0, D(-120))),
       4: dict(amb=(.86, .9, .95), ws=.5, horiz=(.82, .84, .86), top=(.55, .58, .64), sun=.25, scol=(.9, .92, 1), rot=(D(30), 0, D(40)),
               clouds=((.42, .45, .52), (.58, .61, .67), (.74, .76, .8)))}[LG]
world_ne(LUZ['amb'], float(os.environ.get('WS', LUZ['ws'])), LUZ['horiz'], LUZ['top'], LUZ.get('mid', .32), LUZ.get('clouds'))
sun(LUZ['rot'], float(os.environ.get('SUN', LUZ['sun'])), LUZ['scol'], .06 if LG < 4 else .5)
for cx in (0, 300, 1000): area((cx, -18, 7), (D(70), 0, 0), 150 if LG < 4 else 260, (1, .98, .95), 40, 8, 'fill')
blib.EXPO['v'] = float(os.environ.get('EXPO', {1: -.55, 2: -.6, 3: -.35, 4: -.65}[LG]))
for nm in want:
    lug, eye, tgt, lens, ex = CAMS_DEF[nm]
    cam('l%d_%s' % (LG, nm), eye, tgt, lens, fg=ex.get('fg'))
    CAMS[-1]['hide'] = ('carroca', 'baldepoco', 'noline') if nm == 'pocodent' else ('carroca',)
    if ex.get('sp'): CAMS[-1]['sprites'] = ex['sp']
    if lug == 'int': CAMS[-1]['expo'] = float(os.environ.get('EXPOI', {1: -.2, 2: -.25, 3: -.1, 4: .1}[LG]))
export_ground([C['name'] for C in CAMS])
render_toon(None)
