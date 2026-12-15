# SANTA ESPERANCA (cidade do Gabriel), estilo toon do supermercado, com a seca avancando:
#   CID=1 verde (Dia 1 a 15)   CID=2 seco (Dia 30 a 90)   CID=3 abandonada (Dia 210)
# Lugares no mesmo arquivo, longe um do outro (cada camera so ve o seu; so se constroi o que as cameras pedidas usam):
#   rua      x -60..75   rua de paralelepipedo, casas de platibanda; casa do Gabriel em x 0 e do Seu Ze em x 6.6 (lado de tras, y 10)
#   casa     x 500       casa do Gabriel por dentro: sala, cozinha, quarto (x 520) e quintal com a caixa d'agua (x 540)
#   casaze   x 600       sala do Seu Ze: cadeira de fio, radio, foto do peixe
#   merc     x 650       mercadinho: balcao, prateleiras com buracos
#   praca    x 1000      praca com a igreja, arvores caiadas, caminhao-pipa (sprite 'pipa') e banca da feira
#   acude    x 1500      acude seco: chao rachado, barco encalhado, pier sem agua, marca d'agua no paredao
#   roca     x 2000      milharal secando na saida da cidade
# Uso: CID=1 /opt/zv/bin/python blender/set_cidade.py [-- cam1 cam2 ...]   (sem nomes: todas as cameras do estagio)
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toon import *
import blib, toon
CID = int(os.environ.get('CID', 1))
ARGV = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
RES = tuple(int(v) for v in os.environ.get('RES', '2112x1188').split('x'))
blib.R.seed(21); R = blib.R
s = reset_toon(RES, samples=int(os.environ.get('SAMP', 18)), look=os.environ.get('LOOK', 'Medium High Contrast'))
toon.TEXVAR['v'] = float(os.environ.get('TEXV', .07))
import ne                      # os materiais do ne sao criados agora (depois do reset da cena)
from ne import *
ne.SECO['v'] = CID; culling()
P2 = math.pi / 2; D = math.radians

# cameras: nome -> (lugar, olho, alvo, lente, extras). O prefixo do estagio (c1_, c2_, c3_) entra no nome do arquivo.
CAMS_DEF = {
    'ceu':     ('rua', (-3, 3.2, 1.5), (1, 20, 13), 22, {}),                  # olhando o ceu por cima dos telhados (a camera "desce")
    'alto':    ('rua', (-24, 3.5, 13), (2, 9.5, 1.2), 26, {}),               # do alto: rua e casa do Gabriel
    'rua':     ('rua', (-9, 2.6, 1.65), (5, 9.6, 2.1), 24, {'sp': {'carsom': ('carsom',)}}),   # rua: casa do Gabriel e a igreja no fim
    'ze':      ('rua', (6.4, 4.4, 1.3), (6.6, 10.2, 1.05), 30, {}),          # calcada do Seu Ze, de frente
    'zerev':   ('rua', (4.3, 9.7, 1.42), (6.8, 3.2, 1.3), 30, {}),           # junto da fachada, para o outro lado (farmacia); Gabriel em (5.2, 8.1)
    'termo':   ('rua', (8.8, 4.4, 1.6), (13.2, -.9, 2.9), 36, {}),           # termometro da farmacia
    'rua2':    ('rua', (22, 3.0, 1.7), (2, 8.5, 1.8), 24, {}),               # rua vista do outro lado (lojas)
    'sala':    ('casa', (498.6, -3.2, 1.55), (497.6, 4.0, 1.2), 26, {}),     # sala: TV, rede, porta da rua
    'sala2':   ('casa', (496.0, 2.8, 1.6), (504.5, -1.0, 1.25), 24, {}),     # sala para a cozinha (Dona Lucia chega)
    'coz':     ('casa', (509.5, -3.0, 1.6), (508.0, 3.4, 1.0), 26, {'sp': {'baldes': ('baldes',)}}),  # cozinha (baldes do racionamento)
    'quarto':  ('casa', (520.6, -2.4, 1.5), (521.6, 2.6, 1.0), 26, {'sp': {'fan': ('fan',)}}),
    'quintal': ('casa', (538.0, -4.6, 1.6), (540.6, 2.4, 1.6), 26, {}),
    'casaze':  ('casaze', (601.2, -2.8, 1.5), (599.8, 3.0, 1.0), 26, {}),
    'merc':    ('merc', (650.6, -3.4, 1.6), (650.0, 3.5, 1.35), 28, {'fg': ['merc_fg']}),
    'merc2':   ('merc', (649.0, 3.0, 1.62), (651.0, -4.0, 1.3), 26, {'fg': ['merc_fg']}),
    'praca':   ('praca', (994, -14, 2.6), (1003, 14, 3.2), 24, {'sp': {'pipa': ('pipa',)}}),
    'fila':    ('praca', (1002.5, -6.2, 1.5), (996, 2.6, 1.2), 28, {'sp': {'pipa': ('pipa',)}}),
    'filarev': ('praca', (991.0, 3.4, 1.7), (1006, -2.0, 1.3), 24, {'sp': {'pipa': ('pipa',)}}),
    'feira':   ('praca', (1023.9, -2.9, 1.35), (1022.9, 1.2, 1.0), 30, {}),   # a banca de frente, as casas da praca atras
    'acude':   ('acude', (1488, -30, 7.0), (1502, 20, -1.0), 24, {}),
    'acude2':  ('acude', (1497, -12.5, 1.5), (1505, 0, .6), 26, {}),
    'acudechao': ('acude', (1500.5, -8.0, .32), (1503.2, 2.0, .6), 20, {}),
    'roca':    ('roca', (1994, -9, 1.7), (2003, 10, 1.4), 26, {}),
}
STAGE_CAMS = {1: ['ceu', 'alto', 'rua', 'ze', 'zerev', 'termo', 'sala', 'sala2', 'coz', 'quarto', 'quintal', 'casaze'],
              2: ['rua', 'ze', 'roca', 'feira', 'praca', 'fila', 'filarev', 'acude', 'acude2', 'acudechao', 'merc', 'merc2'],
              3: ['rua', 'rua2', 'sala', 'sala2']}
want = [c[3:] if c[:2] == 'c%d' % CID else c for c in ARGV] or STAGE_CAMS[CID]
LUGARES = {CAMS_DEF[c][0] for c in want}
print('CID', CID, 'cameras', want, 'lugares', LUGARES, flush=True)

pedra = M('pedra', (.7, .65, .58), .9, col2=(.6, .56, .5), pattern='checker', scale=3.2)
terra = soil_mat('terra%d' % CID, *({1: ((.86, .64, .42), (.8, .56, .36)), 2: ((.9, .7, .48), (.84, .62, .4)), 3: ((.9, .74, .55), (.84, .66, .48))}[CID]))
CORES = [((.33, .78, .76), (.98, .55, .2), (.95, .32, .3)), ((1, .8, .3), (.2, .62, .4), (.25, .45, .85)), ((.95, .55, .65), (.98, .95, .88), (.3, .5, .85)),
         ((.55, .82, .4), (.98, .95, .88), (.88, .3, .25)), ((.98, .62, .35), (.3, .5, .85), (.98, .95, .88)), ((.6, .7, .95), (.98, .82, .3), (.9, .35, .3)),
         ((.98, .9, .6), (.35, .65, .45), (.6, .35, .7)), ((.85, .45, .4), (.98, .95, .88), (.25, .55, .55))]

# ============================================================ RUA
def build_rua():
    into('set')
    chao(7, 4, 140, 8, pedra, 0, 'rua')                               # paralelepipedo
    chao(-80, 4, 1040, 2400, terra, -.06, 'terreno')                 # termina antes dos outros lugares (x > 440): sem sobrepor chao
    chao(-25, 40, 7, 60, terra, -.02, 'ruaterra')                     # rua de terra que sai para o fundo
    for x in range(-60, 75, 3):
        if CID >= 2 and R.random() < .5: sph((x + R.uniform(-1, 1), R.uniform(.5, 7.5), -.02), R.uniform(.4, 1.0), M('poeira', (.9, .74, .52), .95), 1, (1, .6, .04), name='poeira')
    box((7, 8.0, .1), (140, .14, .2), concrete, 0, name='meiofio'); box((7, 0, .1), (140, .14, .2), concrete, 0, name='meiofio')
    # lado de tras (y 10): casa do Gabriel (x 0) e do Seu Ze (x 6.6); as outras em volta
    fech = CID >= 3
    G = casa_ne(7.0, 3.3, (.36, .8, .76), (.98, .96, .9), (.25, .45, .85), (.98, .55, .22), orn=1, nwin=1, door_dx=-1.6, num=112, fechada=fech, ch=.24)
    place(G, (0, 10, 0))
    Z = casa_ne(6.0, 3.1, (1, .82, .32), (.98, .96, .9), (.2, .6, .4), (.2, .6, .4), orn=3, nwin=1, door_dx=-1.2, num=114, fechada=False if CID < 3 else 'meia', ch=.3)
    place(Z, (6.6, 10, 0))
    if CID < 3: cadeira_fio(6.5, 8.95, 0.12)                           # a cadeira do Seu Ze na calcada
    xs, x = [], 9.7
    k = 0
    while x < 62:
        w = R.choice([5.5, 6, 6.5, 7, 8]); c = CORES[k % len(CORES)]; k += 1
        loja = {1: 'MERCEARIA', 3: 'ARMARINHO', 5: 'BAR DO NEGO'}.get(k)
        place(casa_ne(w, R.choice([3.0, 3.2, 3.4]), c[0], c[1], c[2], c[2], orn=k % 4, nwin=2 if w > 6.4 else 1, loja=loja, lojac=c[2],
                      fechada=fech or (CID == 2 and k == 3), ch=R.choice([.16, .22, .3])), (x + w / 2, 10, 0)); x += w + .05
    x = -3.55
    while x > -60:
        w = R.choice([5.5, 6, 6.5, 7]); c = CORES[(k * 3) % len(CORES)]; k += 1
        if -29 < x - w / 2 < -21 or -29 < x < -21: x -= 8.5; continue        # esquina da rua de terra
        place(casa_ne(w, R.choice([3.0, 3.2, 3.4]), c[0], c[1], c[2], c[2], orn=k % 4, nwin=1, fechada=fech, ch=R.choice([.16, .22, .3])), (x - w / 2, 10, 0)); x -= w + .05
    # lado da camera (y -2, fachadas viradas para +y): farmacia com o termometro, padaria, casas
    x = -40; k = 2
    while x < 70:
        w = R.choice([6, 6.5, 7, 8]); c = CORES[(k * 5) % len(CORES)]; k += 1
        loja = {(9, 18): 'FARMÁCIA', (2, 9): 'PADARIA'}.get(next((kk for kk in ((9, 18), (2, 9)) if kk[0] <= x + w / 2 < kk[1]), None))
        lc = (.2, .62, .4) if loja == 'FARMÁCIA' else c[2]
        place(casa_ne(w, 3.4, (.98, .97, .92) if loja == 'FARMÁCIA' else c[0], c[1], c[2], c[2], orn=(k + 1) % 4, nwin=1, loja=loja, lojac=lc,
                      fechada=fech, ch=.18), (x + w / 2, -2, 0), math.pi); x += w + .05
    # termometro de rua na farmacia
    cyl((13.2, -.7, 1.6), .07, 3.2, metal, 10, name='termopost'); rbox((13.2, -.7, 3.25), (1.6, .2, .8), dark, .03, name='termo')
    if CID < 3:
        text3d('39°C', (13.2, -.59, 3.25), .5, (P2, 0, math.pi), temit('led', (1, .42, .12), 5.), .01, name='termotxt')
        if CID == 1:   # Dia 15: aviso do racionamento colado no poste
            pass
    # igreja no fim da rua (x 76, de frente para -x)
    into('set')
    ig = M('igreja', (.98, .97, .93), .8); igt = M('igrejaT', (.98, .78, .25), .7)
    rbox((80, 4, 5), (8, 9, 10), ig, .03, name='igreja')
    for dy in (-3.4, 3.4):
        rbox((76.6, 4 + dy, 7.5), (2.4, 2.4, 15), ig, .03, name='torre'); poly([(-1.3, -1.3, 0), (1.3, -1.3, 0), (1.3, 1.3, 0), (-1.3, 1.3, 0), (0, 0, 2.6)],
              [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], igt, 'cupula', (76.6, 4 + dy, 15))
        box((75.38, 4 + dy, 11.5), (.05, .9, 1.4), interior, 0)
    poly([(0, -3.2, 0), (0, 3.2, 0), (0, 0, 2.6)], [(0, 1, 2)], ig, 'fronto', (76, 4, 10)); box((75.9, 4, 10.05), (.3, 6.6, .25), igt, 0)
    box((75.95, 4, 1.8), (.06, 2.0, 3.6), M('portaIg', (.55, .32, .2), .7), 0, name='portaig'); box((75.97, 4, 1.85), (.05, 2.4, 3.9), igt, 0)
    box((75.9, 4, 12.4), (.1, .14, 1.2), igt, 0); box((75.9, 4, 12.6), (.1, .7, .14), igt, 0)
    for dy in (-2, 2): box((75.9, 4 + dy, 6.5), (.06, .9, 1.6), M('vitral', (.3, .55, .9), .3), 0)
    # postes e fios (lado de tras)
    px = list(range(-55, 72, 28)); [poste(x, 8.5) for x in px]; fios(px, 8.5)
    # arvores na calcada
    for x, y in ((-9, 8.6), (19, 8.7), (36, -.7), (-18, -.8), (52, 8.7)): arvore(x, y, 4.6)
    # serra e casas distantes no fundo (rua de terra)
    # cuidado: a serra girada atravessa x 420..540 (o quintal da casa); a camera do quintal so pode ser renderizada sem a rua
    serra(260, -400, 400, (34, 60))
    with grp() as G: serra(420, -500, 500, (40, 70), seed=7)
    place(G.objs, (0, 0, 0), -P2)                                     # serra tambem do lado do fim da rua
    for k in range(6):
        c = CORES[k]; place(casa_ne(6, 3.0, c[0], c[1], c[2], c[2], orn=k % 3, nwin=1, caixa=True, ch=.1), (-25 + (k % 2) * 14 - 7, 30 + k * 9, 0), -P2 if k % 2 else P2)
    # outros quarteiroes (vistos do alto) e a caatinga em volta da cidade
    for yy, rot in ((34, 0), (52, math.pi), (-24, 0), (-42, math.pi), (70, 0)):
        for k in range(12):
            if yy > 0 and -32 < -50 + k * 11 < -18: continue
            c = CORES[(k + yy) % 8]; place(casa_ne(R.choice([6, 7, 8]), 3.0, c[0], c[1], c[2], c[2], orn=k % 4, ch=.1, caixa=R.random() < .7), (-60 + k * 11 + R.uniform(-1, 1), yy, 0), rot)
    for k in range(60):
        x, y = R.uniform(-160, 180), R.uniform(-90, 200)
        if -70 < x < 85 and -50 < y < 80: continue
        r_ = R.random()
        if r_ < .45: arvore(x, y, R.uniform(3.5, 5))
        elif r_ < .75: mandacaru(x, y, R.uniform(2.5, 4))
        else: pau_seco(x, y, R.uniform(3, 5))
    # carro de som da prefeitura (sprite, Dia 15)
    into('carsom'); carro(1.0, 2.2, (.98, .98, .96), som=True); into('set')
    if CID < 3:   # carros e motos parados
        for x, col in ((-14, (.95, .3, .28)), (26, (.3, .55, .9))): carro(x, 6.9, col)
        for x in (-5.5, 16.5): moto(x, 7.3)
    if CID == 2:
        for x in (-7, 15, 30): sph((x, 6.5, .2), .35, M('capim', (.78, .66, .38), .9), 1, (1.2, 1, .5), name='macega')
    if CID == 3:   # abandonada: lixo, folhas secas e uma placa de vende-se
        for k in range(16): rbox((R.uniform(-15, 30), R.uniform(.5, 9.8), .02), (R.uniform(.15, .4), R.uniform(.1, .3), .02), M('lixo%d' % (k % 3), [(.9, .88, .8), (.7, .6, .45), (.85, .3, .25)][k % 3], .9), .0, (0, 0, R.uniform(0, 3)), 'lixo')
        rbox((22, 9.05, 1.6), (1.2, .04, .7), M('placaV', (.98, .9, .2), .6), .01, name='placa'); text3d('VENDE-SE', (22, 9.02, 1.6), .2, (P2, 0, 0), dark, .005)

def carro(x, y, col, som=False, rot=0.):
    """carrinho popular (hatch), de lado na rua; com som: corneta e faixa no teto"""
    cm = M('car%.2f' % sum(col), col, .35, .5); gl = M('cglass', (.45, .62, .78), .2, .6); tire = M('tire', (.1, .1, .12), .8)
    rbox((x, y, .6), (3.6, 1.6, .66), cm, .14, name='cbody'); rbox((x + .25, y, 1.15), (2.0, 1.45, .55), cm, .16, name='ccab')
    box((x + .25, y, 1.17), (1.8, 1.48, .38), gl, 0, name='cwin'); box((x + .25, y, 1.17), (.08, 1.52, .4), cm, 0)
    for dx in (-1.15, 1.15):
        for dy in (-.76, .76): cyl((x + dx, y + dy, .33), .33, .22, tire, 18, (P2, 0, 0), name='tire'); cyl((x + dx, y + dy * 1.02, .33), .16, .23, metal, 12, (P2, 0, 0))
    for dy in (-.5, .5): rbox((x - 1.79, y + dy, .7), (.05, .3, .16), M('hl', (1, .97, .8), .3, emit=.4), .02, name='hlight')
    if som:
        box((x + .25, y, 1.47), (1.6, 1.2, .06), dark, 0)
        for dy in (-.35, .35): cyl((x + .1, y + dy, 1.66), .1, .5, metal, 12, (0, -P2, 0), r2=.24, name='corneta')
        rbox((x + .25, y - .78, .62), (2.2, .02, .34), M('faixa', (.98, .85, .2), .6), .01, name='faixa')
        text3d('PREFEITURA', (x + .25, y - .8, .62), .18, (P2, 0, 0), M('faixaT', (.15, .35, .75), .6), .005)

def moto(x, y, col=(.9, .2, .2)):
    tire = M('tire', (.1, .1, .12), .8); mm = M('moto%.2f' % col[0], col, .4, .5)
    for dx in (-.65, .65): cyl((x + dx, y, .32), .3, .1, tire, 18, (P2, 0, 0), name='tire'); cyl((x + dx, y, .32), .14, .11, metal, 10, (P2, 0, 0))
    rbox((x + .05, y, .62), (.9, .3, .3), mm, .08, name='tanque'); rbox((x - .3, y, .82), (.7, .28, .1), dark, .04, name='banco')
    cyl((x + .62, y, .75), .03, .8, metal, 8, (0, D(-25), 0)); box((x + .78, y, 1.12), (.06, .7, .04), dark, 0, name='guidao'); rbox((x + .85, y, .95), (.12, .2, .16), M('farol', (1, .97, .8), .3), .03)

# ============================================================ CASA DO GABRIEL (por dentro)
def build_casa():
    into('set')
    est = CID; ab = est >= 3
    piso = M('piso', (.74, .3, .22), .55, .35, col2=(.68, .26, .19), pattern='checker', scale=1.6)   # ceramica vermelha
    # ---------- SALA + COZINHA (x 494..512, y -4..4.6), divisoria com passagem em x 504
    W = room(494, 512, -4, 4.6, 2.9, (.98, .94, .82), piso, barc=(.4, .74, .62))
    wb = W[0]; hole(wb, (500.6, 4.65, 1.6), (1.1, .4, 1.2)); janela_in(500.6, 4.62, 1.6, 1.1, 1.2)
    wl = W[2]; hole(wl, (493.95, 1.0, 1.05), (.4, 1.0, 2.1))                    # porta da rua aberta (luz)
    box((493.92, 1.0, 1.1), (.05, 1.2, 2.25), white, 0, name='batente'); rbox((494.35, 1.62, 1.05), (.05, .95, 2.1), M('portaS', (.25, .45, .85), .7), .01, (0, 0, D(70)), 'portaS')
    dv = box((504, .3, 1.45), (.12, 8.6, 2.9), M('w%.2f%.2f' % (.98, .82), (.98, .94, .82), .9), 0, name='divisoria'); hole(dv, (504, 1.0, 1.05), (.4, 1.1, 2.1))
    box((503.94, .3, .55), (.02, 8.6, 1.1), M('bar%.2f%.2f' % (.4, .62), (.4, .74, .62), .85), 0); box((504.06, .3, .55), (.02, 8.6, 1.1), M('barK', (.98, .85, .5), .85), 0)
    for sd in (-.6, .6): box((504, 1.0 + sd, 1.08), (.16, .08, 2.16), white, 0)
    box((504, 1.0, 2.12), (.16, 1.28, .08), white, 0)
    # sala: TV de tubo no rack, sofa com manta, rede no canto, quadro da familia, folhinha
    rbox((497.4, 4.2, .3), (1.5, .55, .6), wood, .02, name='rack'); tv_tubo(497.4, 4.15, .91)
    box((497.4, 4.55, 1.95), (.36, .02, .48), M('santo', (.98, .9, .6), .7), 0, name='quadroS'); box((497.4, 4.54, 1.95), (.28, .01, .38), M('santoIn', (.35, .55, .85), .7), 0)
    rbox((498.6, .4, .3), (2.2, .9, .5), M('sofa', (.85, .5, .3), .9), .08, name='sofa'); rbox((498.6, .8, .7), (2.2, .25, .55), M('sofa', (.85, .5, .3), .9), .08)
    for sd in (-1, 1): rbox((498.6 + sd * 1.05, .4, .55), (.2, .9, .35), M('sofa', (.85, .5, .3), .9), .06)
    rbox((498.2, .55, .58), (.9, .7, .04), M('manta', (.95, .82, .25), .9, col2=(.9, .3, .3), pattern='stripes', scale=12), .01, name='manta')
    rede((494.05, 3.2, 2.0), (496.6, 4.55, 2.0), .95)
    rbox((502.6, 4.35, .45), (1.4, .45, .9), woodD, .02, name='comoda'); box((502.6, 4.12, .62), (1.3, .02, .02), dark, 0)
    for k, (c, dx) in enumerate((((.98, .9, .7), -.35), ((.95, .95, .95), .3))): rbox((502.6 + dx, 4.35, 1.08), (.3, .04, .36), M('pf%d' % k, c, .6), .01, (D(-8), 0, 0), name='portaretrato')
    rbox((496.0, 4.56, 1.85), (.42, .02, .55), white, .005, name='folhinha'); box((496.0, 4.55, 2.02), (.42, .01, .18), M('folhaT', (.9, .25, .2), .6), 0)
    box((499.3, 4.56, 2.1), (.5, .02, .4), M('moldura', (.6, .4, .25), .7), 0, name='quadroF'); box((499.3, 4.55, 2.1), (.42, .01, .32), M('fotoF', (.75, .85, .95), .7), 0)
    if ab:   # casa fechada ha meses: lencol sobre o sofa, poeira, cadeira caida
        rbox((498.6, .5, .62), (2.4, 1.1, .7), M('lencol', (.95, .94, .9), .95), .2, name='lencol')
        for k in range(10): rbox((R.uniform(495, 503), R.uniform(-3, 4), .005), (R.uniform(.2, .5), R.uniform(.2, .4), .01), M('poeiraP', (.86, .72, .55), .95), 0, (0, 0, R.uniform(0, 3)), 'poeira')
    # cozinha: fogao com botijao, geladeira, mesa com toalha xadrez, filtro de barro, panelas na parede, porta do quintal
    rbox((510.9, 4.2, .45), (.75, .65, .9), white, .03, name='fogao'); box((510.9, 4.2, .91), (.72, .62, .02), dark, 0)
    for dx in (-.17, .17):
        for dy in (-.15, .15): cyl((510.9 + dx, 4.2 + dy, .93), .08, .02, dark, 12)
    cyl((511.7, 4.25, .3), .17, .55, M('botijao', (.2, .45, .85), .4), 16, name='botijao')
    rbox((505.0, 4.15, .9), (.8, .7, 1.8), M('geladeira', (.97, .95, .88), .35, .4), .12, name='geladeira'); box((505.32, 3.79, 1.1), (.04, .03, .4), metal, 0)
    rbox((508.0, .8, .38), (1.6, .95, .76), wood, .02, name='mesa'); box((508.0, .8, .775), (1.7, 1.05, .02), M('toalha', (.95, .3, .28), .8, col2=(.98, .96, .92), pattern='checker', scale=8), 0, name='toalha')
    for dy in (-.75, .75): rbox((508.0, .8 + dy, .24), (1.3, .3, .04), wood, .02, name='banco')
    rbox((506.6, 4.3, .45), (.5, .45, .9), woodL, .02, name='estante'); cyl((506.6, 4.3, 1.12), .17, .42, M('barro', (.78, .42, .26), .85), 16, name='filtro'); cyl((506.6, 4.3, 1.48), .19, .3, M('barro', (.78, .42, .26), .85), 16)
    for k in range(4): cyl((508.6 + k * .42, 4.52, 1.75), .14, .1, metal, 18, (P2, 0, 0), name='panela')
    box((508.6 + .63, 4.55, 1.95), (1.8, .04, .03), wood, 0)
    wb2 = W[0]; hole(wb2, (510.0, 4.65, 1.9), (1.0, .4, .8)); janela_in(510.0, 4.62, 1.9, 1.0, .8, (.3, .65, .45))
    W3 = W[3]; hole(W3, (512.05, 2.0, 1.05), (.4, .95, 2.1)); box((512.0, 2.0, 1.1), (.05, 1.15, 2.25), white, 0)
    rbox((511.6, 2.55, 1.05), (.05, .9, 2.1), M('portaQ', (.3, .65, .45), .7), .01, (0, 0, D(-65)), 'portaQ')
    # baldes e galoes do racionamento (sprite: entram no Dia 15)
    into('baldes')
    for k, (dx, c) in enumerate(((0, (.2, .5, .92)), (.42, (.95, .35, .3)), (.84, (.98, .8, .2)), (1.26, (.2, .5, .92)))): balde(506.3 + dx, 2.9, 0, c, k % 2 == 0)
    for k in range(3): galao(507.9 + k * .38, 3.0, 0, (.3, .6, .95) if k != 1 else (.95, .95, .95))
    cyl((509.6, 3.0, .3), .32, .6, M('bacia', (.3, .7, .5), .5), 20, r2=.36, name='tambor')
    into('set')
    # luz: sol pela janela e porta, preenchimento suave
    area((503, -3.0, 2.4), (D(90), 0, 0), 260, (1, .97, .9), 16, 2.5, 'fillS'); area((503, 0, 2.8), (0, 0, 0), 120, (1, .95, .85), 12, 6, 'teto')
    # la fora (pela porta e janelas): muro, casa vizinha
    for p, sz, c in (((488, 1, 1.4), (.2, 8, 2.8), (.95, .8, .5)), ((500.6, 9, 2.0), (8, .2, 4), (.98, .7, .55)), ((510, 9, 2.0), (6, .2, 4), (.6, .85, .8))):
        box(p, sz, M('fora%.2f' % c[0], c, .85), 0, name='fora')
    chao(500, 4, 40, 30, terra, -.15, 'fora')
    # ---------- QUARTO (x 518..524, y -3..3)
    W = room(518, 524, -3.2, 3.0, 2.8, (.75, .85, .98), M('pisoQ', (.82, .55, .35), .6, col2=(.76, .5, .3), pattern='stripes', scale=2.4), barc=(.98, .85, .5))
    hole(W[0], (522.4, 3.05, 1.55), (1.1, .4, 1.2)); janela_in(522.4, 3.02, 1.55, 1.1, 1.2, (.9, .5, .25))
    rbox((520.0, 1.6, .25), (1.5, 2.1, .5), woodD, .03, name='cama'); rbox((520.0, 1.6, .58), (1.45, 2.0, .18), M('colcha', (.98, .55, .25), .9, col2=(.95, .3, .45), pattern='checker', scale=6), .06, name='colcha')
    rbox((520.0, 2.4, .72), (.9, .35, .14), white, .06, name='trav'); rbox((520.0, 2.72, .85), (1.6, .08, 1.0), woodD, .03, name='cabeceira')
    rbox((523.4, 2.5, 1.0), (1.0, .55, 2.0), woodL, .02, name='guardaroupa'); box((523.4, 2.21, 1.0), (.01, .02, 1.9), dark, 0)
    rbox((518.4, -.4, .45), (.45, .45, .04), wood, .01, name='cadeiraQ'); rbox((518.4, -.62, .75), (.45, .04, .6), wood, .01)
    rbox((518.4, -.4, .5), (.4, .4, .08), M('roupa', (.4, .6, .9), .9), .03)
    rbox((521.6, 3.0, 1.9), (.4, .02, .52), white, .005, name='folhinhaQ'); box((521.6, 2.99, 2.06), (.4, .01, .17), M('folhaT', (.9, .25, .2), .6), 0)
    into('fan')   # ventilador velho (sprite: chacoalha): pe, motor, grade redonda e tres pas azuis
    fb = M('fanb', (.3, .55, .85), .5); pa = M('pa', (.62, .84, .98), .4)
    cyl((521.3, .2, .025), .2, .05, fb, 20); cyl((521.3, .2, .55), .022, 1.0, metal, 8)
    sph((521.3, .36, 1.1), .12, fb, 2, (1, 1.5, 1), name='motor')
    cyl((521.3, .2, 1.1), .045, .1, white, 16, (P2, 0, 0), name='cubo')
    for k in range(3):
        a = k * 2.094 + .3
        o = sph((521.3 + math.cos(a) * .14, .19, 1.1 + math.sin(a) * .14), .13, pa, 2, (1, .12, .5), name='pas'); o.rotation_euler = (0, -a, 0)
    for yy in (.08, .3): cyl((521.3, yy, 1.1), .3, .02, metal, 32, (P2, 0, 0), cap=False, name='grade')
    for k in range(8):
        a = k * .785; box((521.3 + math.cos(a) * .15, .08, 1.1 + math.sin(a) * .15), (.3, .01, .01), metal, 0, (0, -a, 0), name='raio')
    into('set')
    area((521, -2.6, 2.2), (D(90), 0, 0), 120, (1, .97, .92), 6, 2, 'fillQ')
    box((522.4, 8, 2), (8, .2, 4), M('fora2', (.98, .82, .55), .85), 0, name='fora')
    # ---------- QUINTAL (x 534..546, y -2..4), aberto para o ceu
    chao(540, 1, 14, 10, M('cimento', (.8, .78, .74), .9), 0, 'cimento')
    for p, sz in (((540, 4.1, 1.1), (12, .2, 2.2)), ((546.1, 1, 1.1), (.2, 6.4, 2.2)), ((533.9, 1, 1.1), (.2, 6.4, 2.2))): box(p, sz, M('muro', (.98, .8, .55), .9), 0, name='muro')
    box((540, 4.0, .45), (12, .02, .9), M('muroB', (.85, .45, .35), .9), 0)
    for dx in (-.55, .55):
        for dy in (-.55, .55): box((541.5 + dx, 2.4 + dy, .9), (.3, .3, 1.8), M('tijolo', (.82, .42, .3), .9), 0, name='pilar')
    box((541.5, 2.4, 1.85), (1.5, 1.5, .12), concrete, 0, name='laje')
    cyl((541.5, 2.4, 2.45), .62, 1.1, blueW, 28, r2=.7, name='caixaQ'); cyl((541.5, 2.4, 3.02), .74, .08, M('caixaT', (.12, .4, .78), .5), 28, name='tampaQ')
    for k in range(7): box((540.55, 1.62, .25 + k * .38), (.5, .04, .04), metal, 0, name='degrau')
    for dx in (-.25, .25): box((540.55 + dx, 1.62, 1.35), (.04, .04, 2.8), metal, 0, (D(-12), 0, 0), name='escada')
    rbox((536.4, 3.6, .45), (1.0, .6, .9), concrete, .03, name='tanque'); cyl((536.4, 3.8, 1.1), .03, .25, metal, 8)
    for x in (535.0, 545.0): cyl((x, 0, 1.0), .04, 2.0, metal, 8)
    no_line(cyl)((540, 0, 1.95), .006, 10, M('fio', (.12, .12, .14), .6), 4, (0, P2, 0), name='varal')
    for k, c in enumerate(((.95, .35, .35), (.3, .6, .95), (.98, .85, .25), (.95, .95, .95))):
        rbox((536.6 + k * 1.1, 0, 1.55), (.6, .03, .8), M('roupa%d' % k, c, .9), .02, name='roupa')
    juazeiro(544.6, 3.2, .7, 1 if CID == 1 else 2)
    for k in range(3): cyl((535.0 + k * .5, 3.9, .15), .15, .3, M('vasoQ', (.8, .4, .25), .8), 12)
    box((540, 9, 3), (20, .2, 6), M('foraQ', (.95, .7, .55), .85), 0, name='fora')

def build_casaze():
    into('set')
    W = room(597, 603, -3.4, 3.2, 2.8, (.98, .72, .76), M('pisoZ', (.9, .75, .4), .6, col2=(.75, .55, .3), pattern='checker', scale=2.0), barc=(.45, .6, .9))
    hole(W[0], (601.6, 3.25, 1.55), (1.0, .4, 1.1)); janela_in(601.6, 3.22, 1.55, 1.0, 1.1, (.2, .6, .4))
    cadeira_fio(599.4, 1.2, D(15), s=1.05)
    rbox((600.5, 2.6, .35), (.6, .5, .7), woodD, .02, name='mesinha'); box((600.5, 2.6, .705), (.66, .56, .01), M('croche', (.98, .97, .93), .9), 0)
    rbox((600.5, 2.6, .86), (.42, .2, .28), M('radio', (.6, .35, .2), .6), .04, name='radio'); box((600.4, 2.49, .86), (.22, .01, .18), M('radioG', (.85, .75, .55), .7, col2=(.6, .5, .35), pattern='hstripes', scale=60), 0)
    cyl((600.65, 2.49, .9), .035, .02, M('gold', (.95, .78, .3), .4), 12, (P2, 0, 0)); cyl((600.65, 2.49, .8), .035, .02, M('gold', (.95, .78, .3), .4), 12, (P2, 0, 0))
    cyl((600.3, 2.62, 1.18), .006, .45, metal, 4, (D(-20), D(15), 0))
    box((598.6, 3.15, 1.75), (.8, .02, .55), M('moldZ', (.5, .32, .2), .7), 0, name='fotoPeixe'); box((598.6, 3.14, 1.75), (.7, .01, .45), M('fotoPeixeIn', (.6, .82, .95), .7), 0)
    cyl((599.9, 3.17, 2.2), .2, .04, white, 24, (P2, 0, 0), name='relogio'); cyl((599.9, 3.19, 2.2), .22, .03, M('relB', (.75, .3, .25), .5), 24, (P2, 0, 0))
    cyl((602.7, 3.1, 1.8), .02, .1, metal, 6, (P2, 0, 0)); cyl((602.7, 3.05, 1.68), .24, .08, M('palhaH', (.92, .8, .5), .9), 18, (P2, 0, 0), name='chapeu')
    rbox((597.5, -.6, .9), (.45, 1.4, 1.8), wood, .03, name='cristaleira')
    for k in range(5): cyl((598.0 + k * .9, 3.0, 2.6), .0, .0, white, 3)
    into('noline')
    for k in range(9):   # bandeirinhas de sao joao que ficaram
        x = 597.3 + k * .62; poly([(x, 3.12, 2.62), (x + .4, 3.12, 2.62), (x + .2, 3.12, 2.32)], [(0, 1, 2)], M('band%d' % (k % 4), [(.95, .3, .3), (.98, .82, .2), (.3, .6, .95), (.3, .75, .4)][k % 4], .8), 'band')
    into('set')
    area((600, -3.0, 2.2), (D(90), 0, 0), 160, (1, .97, .9), 7, 2.2, 'fillZ'); area((600, 0, 2.7), (0, 0, 0), 60, (1, .95, .85), 5, 5, 'tetoZ')
    box((601.6, 8, 2), (8, .2, 4), M('foraZ', (.6, .82, .8), .85), 0, name='fora')

def build_merc():
    into('set')
    W = room(645, 656, -4.5, 4.2, 3.2, (.98, .95, .85), M('pisoM', (.95, .93, .88), .6, col2=(.85, .82, .78), pattern='checker', scale=1.4), barc=(.95, .5, .3))
    hole(W[1], (651.0, -4.55, 1.4), (2.6, .4, 2.8))   # porta da rua (luz)
    fill = .45 if CID >= 2 else 1.0
    cols = [(.95, .3, .25), (.98, .8, .2), (.3, .6, .95), (.4, .75, .35), (.95, .55, .2), (.85, .4, .65)]
    for row in range(2):
        x0 = 646.2 + row * 5.2
        rbox((x0 + 2.0, 3.9, 1.3), (4.4, .5, 2.6), woodL, .02, name='prateleira')
        for z in (.35, .85, 1.35, 1.85, 2.35): box((x0 + 2.0, 3.72, z - .06), (4.4, .5, .04), woodD, 0)
        for z in (.35, .85, 1.35, 1.85, 2.35):
            x = x0 + .05
            while x < x0 + 4.0:
                w = R.uniform(.12, .26)
                if R.random() < fill:
                    c = R.choice(cols); thin(rbox)((x + w / 2, 3.72, z + .14), (w, .24, R.uniform(.18, .38)), M('prod%.2f' % sum(c), c, .6), .01, name='prod')
                x += w + .02
    rbox((646.2, 1.8, .4), (.6, .5, .8), M('saco', (.95, .92, .82), .9), .1, name='saco')
    if CID < 2: rbox((646.2, 1.2, .4), (.6, .5, .8), M('saco', (.95, .92, .82), .9), .1)
    text3d('MERCADINHO BOM PREÇO', (650.5, 4.12, 2.95), .26, (P2, 0, 0), M('mtxt', (.9, .25, .2), .6), .01)
    for k in range(4): rbox((648.0 + k * 1.6, 4.13, 2.65), (.5, .02, .3), M('preco', (.98, .9, .3), .7), .005, name='preco')
    into('merc_fg')   # balcao (camada B: o comerciante fica atras dele)
    rbox((650.0, 1.1, .55), (3.6, .7, 1.1), M('balcao', (.85, .45, .3), .7), .03, name='balcao'); rbox((650.0, 1.1, 1.12), (3.8, .8, .05), woodD, .02)
    rbox((649.0, 1.1, 1.3), (.45, .4, .32), M('caixaReg', (.4, .42, .46), .5), .04, name='registradora')
    cyl((651.2, 1.1, 1.18), .2, .04, metal, 18, name='balanca'); rbox((651.2, 1.1, 1.33), (.25, .2, .25), white, .04)
    for k, c in enumerate(((.95, .3, .3), (.98, .8, .2))): cyl((650.3 + k * .3, 1.0, 1.28), .1, .28, M('pote', (.85, .92, .98), .1, .6), 16); cyl((650.3 + k * .3, 1.0, 1.25), .08, .2, M('bala%d' % k, c, .6), 12)
    into('set')
    area((650.5, -4.0, 2.6), (D(90), 0, 0), 300, (1, .97, .9), 10, 3, 'fillM'); area((650.5, 0, 3.1), (0, 0, 0), 150, (1, .97, .9), 9, 7, 'tetoM')
    box((651, -10, 2), (14, .2, 5), M('foraM', (.98, .75, .5), .85), 0, name='fora'); chao(651, -8, 20, 8, terra, -.1, 'fora')

# ============================================================ PRACA (caminhao-pipa e feira)
def build_praca():
    into('set')
    chao(1000, 0, 120, 120, terra, -.06, 'terreno')
    chao(1003, 5.25, 34, 21.5, M('pracaP', (.84, .78, .68), .9, col2=(.76, .7, .6), pattern='checker', scale=1.1), 0, 'praca')   # sem encostar na rua (y -6)
    chao(1003, -9, 60, 6, pedra, .0, 'ruaP')
    ig = M('igreja', (.98, .97, .93), .8); igt = M('igrejaT', (.98, .78, .25), .7)
    rbox((1003, 22, 5), (9, 8, 10), ig, .03, name='igreja')
    for dx in (-3.6, 3.6):
        rbox((1003 + dx, 18.6, 7.5), (2.4, 2.4, 15), ig, .03, name='torre')
        poly([(-1.3, -1.3, 0), (1.3, -1.3, 0), (1.3, 1.3, 0), (-1.3, 1.3, 0), (0, 0, 2.6)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], igt, 'cupula', (1003 + dx, 18.6, 15))
    poly([(-3.4, 0, 0), (3.4, 0, 0), (0, 0, 2.6)], [(0, 1, 2)], ig, 'fronto', (1003, 17.95, 10)); box((1003, 17.95, 10.05), (7, .3, .25), igt, 0)
    box((1003, 17.94, 1.8), (2.0, .06, 3.6), M('portaIg', (.55, .32, .2), .7), 0); box((1003, 17.96, 1.85), (2.4, .05, 3.9), igt, 0)
    box((1003, 17.9, 12.4), (.14, .1, 1.2), igt, 0); box((1003, 17.9, 12.6), (.7, .1, .14), igt, 0)
    for k in range(3): box((1003, 17.6 - k * .45, .1 + k * .2), (6, .45, .2 + k * .4), concrete, 0, name='escadaria')
    for x, y in ((991, 6), (1015, 6), (991, -2), (1015, -2), (996, 12), (1010, 12)): arvore(x, y, 5.0, kind='caiada')
    for x, y, r in ((995, 2.5, 0), (1011, 2.5, 0), (1003, 9.5, 0)):
        rbox((x, y, .42), (1.8, .5, .08), concrete, .02, name='banco'); [rbox((x + dx, y, .2), (.15, .45, .4), concrete, .02) for dx in (-.7, .7)]
    for x in (989, 1003, 1017):
        cyl((x, -5.5, 2.0), .07, 4.0, M('ferro', (.2, .4, .3), .5), 10); sph((x, -5.5, 4.1), .25, M('globo', (.98, .97, .9), .3), 2)
    # casas em volta da praca
    for k in range(7):
        c = CORES[k % 8]; place(casa_ne(6.5, 3.2, c[0], c[1], c[2], c[2], orn=k % 4, nwin=1, ch=.18, loja='BAR' if k == 2 else None, lojac=c[2]), (975 + k * 6.6 if k < 3 else 1012 + (k - 3) * 6.6, 16 if k < 3 else 16, 0))
    for k in range(4):
        c = CORES[(k + 4) % 8]; place(casa_ne(7, 3.2, c[0], c[1], c[2], c[2], orn=k % 4, nwin=1, ch=.15), (1032, -4 + k * 7.2, 0), P2)
    px = list(range(975, 1040, 26)); [poste(x, -11.5) for x in px]; fios(px, -11.5)
    serra(240, 700, 1300, (30, 55))
    # banca da feira (Dia 30): lona, caixotes, melancias, abobora, bananas (o preco e desenhado no canvas)
    bx, by = 1022.5, 1.6
    for dx in (-1.2, 1.2):
        for dy in (-.6, .6): cyl((bx + dx, by + dy, 1.1), .04, 2.2, woodD, 6)
    rbox((bx, by, .8), (2.6, 1.3, .06), woodL, .01, name='bancada')
    poly([(-1.4, -.9, 0), (1.4, -.9, 0), (1.4, .8, .35), (-1.4, .8, .35)], [(0, 1, 2, 3)], M('lona', (.95, .35, .3), .8, col2=(.98, .9, .3), pattern='stripes', scale=4), 'lona', (bx, by, 2.2))
    for k in range(5): sph((bx - .9 + k * .45, by - .2, .98), .2, M('melancia', (.25, .6, .3), .7, col2=(.18, .45, .22), pattern='stripes', scale=24), 2, (1.25, 1, 1), name='melancia')
    sph((bx + .7, by + .3, .98), .22, M('abobora', (.95, .55, .15), .7), 2, (1, 1, .7)); sph((bx - .5, by + .35, .95), .17, M('cebola', (.75, .3, .45), .7), 2)
    for k in range(4): cyl((bx + .2 + k * .1, by + .3, 1.0), .03, .3, M('banana', (.98, .85, .25), .6), 8, (0, D(70), 0))
    rbox((bx + .6, by - .62, 1.1), (.5, .04, .36), M('lousa', (.15, .28, .2), .8), .01, name='lousa')
    for k in range(3): rbox((bx - 1.0 + k * .7, by - 1.0, .2), (.5, .35, .4), woodL, .01, name='caixote')
    # caminhao-pipa (sprite 'pipa'): parado na rua da frente, de frente para -x
    into('pipa'); caminhao_pipa(1006.5, -8.6); into('set')
    luz_dia()

def caminhao_pipa(x, y):
    cab = M('cabine', (.92, .25, .2), .4, .5); gl = M('cglass', (.45, .62, .78), .2, .6); tire = M('tire', (.1, .1, .12), .8)
    rbox((x - 3.2, y, 1.55), (1.8, 2.3, 2.1), cab, .12, name='cabine'); box((x - 4.06, y, 2.0), (.1, 2.0, .8), gl, 0, name='parabrisa')
    box((x - 3.2, y - 1.16, 2.0), (1.2, .03, .7), gl, 0); rbox((x - 4.15, y, .9), (.15, 2.3, .4), metal, .03)
    for dy in (-.8, .8): rbox((x - 4.16, y + dy, 1.2), (.06, .35, .2), M('hl', (1, .97, .8), .3, emit=.4), .02)
    box((x + .6, y, .75), (8.5, 1.6, .3), dark, 0, name='chassi')
    tk = M('tanque', (.97, .97, .95), .35, .5); cyl((x + 1.0, y, 2.0), 1.15, 6.0, tk, 32, (0, P2, 0), name='tanque')
    for dx in (-2.0, 1.0, 4.0): cyl((x + dx, y, 2.0), 1.18, .12, M('faixaP', (.15, .4, .85), .5), 32, (0, P2, 0))
    text3d('ÁGUA POTÁVEL', (x + 1.0, y - 1.17, 2.0), .38, (P2, 0, 0), M('pipaT', (.15, .4, .85), .6), .01, name='pipatxt')
    cyl((x + 4.1, y, 1.0), .06, .7, metal, 8, (0, P2, 0), name='mangueira'); cyl((x + 3.4, y, 3.25), .35, .12, metal, 16, name='boca')
    for dx in (-3.2, .2, 3.0):
        for dy in (-1.05, 1.05): cyl((x + dx, y + dy, .5), .5, .35, tire, 20, (P2, 0, 0), name='tire'); cyl((x + dx, y + dy * 1.03, .5), .24, .36, metal, 12, (P2, 0, 0))

# ============================================================ ACUDE SECO
def build_acude():
    into('set')
    rach = crack_mat('rachado', (.82, .62, .42), (.42, .27, .16), .55, .045, col2=(.76, .55, .36))
    chao(1500, 30, 160, 140, rach, 0, 'fundo')
    # barranco em volta (terra mais clara, um anel inclinado)
    bm = soil_mat('barranco', (.9, .74, .5), (.84, .66, .44))
    import bmesh
    N = 40; verts = []; faces = []
    for i in range(N + 1):
        a = math.pi * i / N; rx, ry = 70, 60
        for r, z in ((1.0, 0), (1.35, 7.0), (2.4, 9.0)):
            verts.append((1500 + math.cos(a) * rx * r, 30 + math.sin(a) * ry * r, z))
    for i in range(N):
        for j in range(2): a = i * 3 + j; faces.append((a, a + 3, a + 4, a + 1))
    poly(verts, faces, bm, 'barranco')
    # paredao do acude (fundo a esquerda) com a marca da agua antiga
    rbox((1470, 70, 4), (60, 4, 8), concrete, .05, name='paredao')
    box((1470, 67.95, 5.2), (60, .05, .5), M('marcaA', (.55, .52, .45), .9), 0, name='marca')
    box((1470, 67.94, 2.4), (60, .05, 5.0), M('limo', (.62, .66, .52), .9), 0, name='limo')
    # o que sobrou: poca de lama la no meio
    cyl((1508, 26, .02), 6.0, .02, M('lama', (.42, .38, .3), .3, .5), 40, name='poca'); cyl((1508, 26, .03), 3.2, .02, M('aguaSuja', (.45, .55, .5), .12, .7), 40, name='aguaSuja')
    # barco de madeira encalhado (inclinado)
    barco(1503.2, 1.6, D(25))
    # pier velho que agora termina no seco
    for k in range(9):
        y = -16 + k * 2.0
        for dx in (-.8, .8): cyl((1494 + dx, y, .9), .1, 2.4, woodD, 8, name='estacaP')
        if k < 8: rbox((1494, y + 1.0, 2.05), (2.0, 2.0, .1), M('tabuaP', (.72, .55, .38), .85, col2=(.62, .46, .3), pattern='stripes', scale=6), .01, name='pier')
    # troncos mortos que estavam debaixo d'agua, pedras, ossada de peixe
    for x, y, h in ((1512, 8, 3.5), (1485, 14, 4.0), (1520, 30, 5.0), (1480, 40, 4.5), (1530, 12, 3.2)): pau_seco(x, y, h, 1., (.5, .42, .34))
    for k in range(14): sph((1500 + R.uniform(-30, 30), R.uniform(-6, 50), 0), R.uniform(.2, .7), M('pedraA', (.7, .66, .6), .9), 1, (1, 1, .5), name='pedra')
    for x, y, h in ((1460, -2, 3.6), (1540, 0, 3.0), (1470, -10, 2.4), (1535, -14, 2.8)): mandacaru(x, y, h)
    for k in range(8): pau_seco(1500 + R.uniform(-60, 60), R.uniform(-25, -12), R.uniform(3, 5))
    serra(200, 1200, 1800, (36, 62))
    luz_dia()

def barco(x, y, rot):
    """barco de pesca de madeira, meio enterrado e torto"""
    with grp() as G:
        hm = M('casco', (.35, .6, .75), .7); hm2 = M('casco2', (.95, .95, .9), .7); N = 10; L = 4.2; verts = []; faces = []
        for i in range(N + 1):
            t = i / N; xx = (t - .5) * L; w = .85 * math.sin(math.pi * (.08 + .84 * t)) ** .7; dz = .1 * (2 * t - 1) ** 2 * 3
            for a in range(7):
                ang = math.pi * a / 6; verts.append((xx, -math.cos(ang) * w, .75 + dz - math.sin(ang) * .6 * (w / .85) ** .5))
        for i in range(N):
            for a in range(6): b = i * 7 + a; faces.append((b, b + 7, b + 8, b + 1))
        o = poly(verts, faces, hm, 'casco', smooth=True); s_ = o.modifiers.new('sol', 'SOLIDIFY'); s_.thickness = .06
        box((0, 0, .72), (L * .9, .06, .05), hm2, 0); [rbox((dx, 0, .6), (.25, 1.4, .05), woodL, .01, name='banco') for dx in (-.8, .6)]
        cyl((1.9, .4, .35), .03, 2.4, woodD, 6, (D(80), 0, D(20)), name='remo')
    e = place(G.objs, (x, y, -.12), rot); e.rotation_euler = (D(6), D(-9), rot)

# ============================================================ ROCA (milho secando)
def build_roca():
    into('set')
    chao(2000, 20, 140, 140, crack_mat('roca', (.86, .66, .42), (.6, .42, .26), .9, .03, col2=(.8, .6, .38)), 0, 'roca')
    for r in range(9):
        for c in range(22):
            x = 1985 + c * .9 + R.uniform(-.1, .1); y = -2 + r * 1.3
            seco_ = R.random() < .75
            sc = (.85, .72, .4) if seco_ else (.6, .62, .3)
            hh = R.uniform(1.4, 2.0); thin(cyl)((x, y, hh / 2), .03, hh, M('caule%d' % seco_, sc, .9), 6, (R.uniform(-.12, .12), R.uniform(-.12, .12), 0), name='milho')
            for k in range(3):
                a = R.uniform(0, 6.28); z = hh * (.35 + k * .2)
                o = thin(cyl)((x + math.cos(a) * .25, y + math.sin(a) * .25, z - .12), .02, .6, M('folhaM%d' % seco_, sc, .9), 4, (math.cos(a) * 1.2, math.sin(a) * 1.2 + .4, a), name='folhaM')
    cerca_arame([(1982, -4.5), (1990, -4.5), (1998, -4.5), (2006, -4.5), (2014, -4.5)])
    place(casa_ne(6, 3.0, (.98, .9, .7), (.85, .45, .35), (.3, .55, .8), (.3, .55, .8), orn=0, nwin=1, ch=.1), (2016, 22, 0), D(-20))
    for x, y in ((1975, 15), (2030, 8), (2025, 30)): pau_seco(x, y, 4.2)
    mandacaru(2009, -6.5, 2.8); xique(1979, -6, 1.)
    serra(220, 1600, 2400, (34, 58))
    luz_dia()

# ============================================================ luz e cameras
def luz_dia():
    pass

if 'rua' in LUGARES: build_rua()
if 'casa' in LUGARES: build_casa()
if 'casaze' in LUGARES: build_casaze()
if 'merc' in LUGARES: build_merc()
if 'praca' in LUGARES: build_praca()
if 'acude' in LUGARES: build_acude()
if 'roca' in LUGARES: build_roca()

LUZ = {1: dict(amb=(1, .97, .92), ws=.3, horiz=(.99, .9, .74), top=(.34, .6, .95), sun=2.1, scol=(1, .9, .74)),
       2: dict(amb=(1, .95, .86), ws=.32, horiz=(1, .9, .72), top=(.45, .66, .93), sun=2.3, scol=(1, .88, .68)),
       3: dict(amb=(1, .94, .84), ws=.34, horiz=(.98, .88, .7), top=(.55, .68, .86), sun=2.0, scol=(1, .87, .7))}[CID]
world_ne(LUZ['amb'], float(os.environ.get('WS', LUZ['ws'])), LUZ['horiz'], LUZ['top'])
sun((D(28), D(8), D(35)), float(os.environ.get('SUN', LUZ['sun'])), LUZ['scol'], .06)     # sol alto e forte
area((10, -14, 7), (D(70), 0, 0), 180, (1, .98, .95), 40, 8, 'streetfill')
area((1003, -20, 7), (D(70), 0, 0), 180, (1, .98, .95), 40, 8, 'pracafill')
blib.EXPO['v'] = float(os.environ.get('EXPO', -.55))
for nm in want:
    lug, eye, tgt, lens, ex = CAMS_DEF[nm]
    cam('c%d_%s' % (CID, nm), eye, tgt, lens, fg=ex.get('fg'))
    hide = ('carsom', 'baldes', 'fan', 'pipa')
    CAMS[-1]['hide'] = hide
    if ex.get('sp'): CAMS[-1]['sprites'] = ex['sp']
    if lug in ('casa', 'casaze', 'merc'): CAMS[-1]['expo'] = float(os.environ.get('EXPOI', -.15))
export_ground([C['name'] for C in CAMS])
render_toon(None)
