# Extras do mercado (executado dentro do set_mercado.py, com as mesmas variaveis): fachada de fora, variantes
# (barricada, jantar, vazio, resgate), cantinho de dormir, jantar do Dia 20, relogio, planta de emergencia,
# baguncca do chao, DEPOSITO (sala atras da porta DEPOSITO, x 5..13, y 20.1..27.6) e os veiculos do resgate.
BOARDED = VAR in ('barricada', 'jantar', 'vazio', 'resgate')
EMPTY = VAR in ('vazio', 'resgate')
plank = tmat('plank', (.86, .62, .36), .8); plank2 = tmat('plank2', (.76, .52, .3), .8)
cardb = tmat('cardb', (.84, .64, .4), .85)
P2 = math.pi / 2

def hole_wall(o, loc, size):
    c = box(loc, size, None, 0, name='cut'); c.display_type = 'WIRE'; c.hide_render = True
    m = o.modifiers.new('cut', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'
    return c

into('set')
# ---------------- fachada (de fora): letreiro, marquise, platibanda ----------------
rbox((0, -.24, 3.55), (9.0, .1, 1.05), tmat('logoBg', C['logo'], .7), .05, name='xsign')
text3d('MERCADO DO SEU ZÉ', (0, -.3, 3.55), .66, (P2, 0, 0), band2, .03, name='xlogo', bold=.015)
box((0, -1.05, 2.8), (24.3, 2.1, .12), band, 0, name='marquise')
box((0, -2.08, 2.8), (24.3, .06, .3), band2, 0, name='marqEdge')
rbox((0, -.05, 4.55), (24.4, .35, .7), band2, .03, name='parapet')

# ---------------- tabuas nas vitrines (por dentro) ----------------
if BOARDED:
    R.seed(77)
    for x0, x1 in ((-12, -1.6), (1.6, 12)):
        n = max(1, round((x1 - x0) / 2.2))
        for k in range(n):
            a, b = x0 + (x1 - x0) * k / n, x0 + (x1 - x0) * (k + 1) / n
            for z in (.72, 1.22, 1.72, 2.22):
                zz = z + R.uniform(-.06, .06); tilt = R.uniform(-.09, .09)
                rbox(((a + b) / 2 + R.uniform(-.05, .05), .2, zz), (b - a + .3, .05, .22), plank if R.random() < .5 else plank2, .01, (0, tilt, 0), 'board')
            if R.random() < .45:   # uma tabua na diagonal
                rbox(((a + b) / 2, .25, 1.5), (math.hypot(b - a, 1.6) * .95, .05, .2), plank2, .01, (0, math.atan2(1.6, b - a) * R.choice((-1, 1)), 0), 'boardD')
    # grade de enrolar baixada do lado de fora das portas (resgate: levantada) e carrinho/estante travando a porta
    gate = tmat('gate', (.74, .76, .8), .5, .3, col2=(.58, .6, .65), pattern='hstripes', scale=9)
    rbox((0, -.4, 3.02), (3.5, .32, .3), tmat('gatebox', (.6, .62, .66), .5), .03, name='gatebox')
    if VAR != 'resgate':
        box((0, -.3, 1.45), (3.3, .05, 2.9), gate, 0, name='gate')
        cart(1.0, .85, .35, (.92, .25, .22))
        rbox((-.85, 1.05, .8), (1.7, .5, 1.6), shelfm, .02, name='blockshelf'); rbox((-.85, 1.05, .07), (1.75, .55, .14), shelfB, .01)
        for z in (.45, .9, 1.35): box((-.85, 1.05, z), (1.6, .45, .03), shelfm, 0)

# ---------------- relogio (parede do fundo) e planta de emergencia (parede esquerda) ----------------
cyl((-6.4, 19.97, 2.75), .38, .04, tmat('clockRim', (.88, .2, .2), .5), 32, (P2, 0, 0), name='clock')
cyl((-6.4, 19.94, 2.75), .33, .03, white, 32, (P2, 0, 0), name='clockF')
rbox((-11.93, 2.6, 1.75), (.04, .95, .7), white, .02, name='map'); box((-11.9, 2.6, 1.75), (.03, .82, .56), tmat('mapIn', (.75, .88, .98), .7), 0)
box((-11.9, 2.6, 2.06), (.04, .82, .1), tmat('mapTop', (.2, .65, .35), .7), 0)

# ---------------- cantinho de dormir (frente a direita) ----------------
if BOARDED and VAR != 'resgate':
    for k in range(5): rbox((8.05, .95 + k * .74, .3), (.55, .7, .6), cardb, .02, name='cbox')
    for k in range(3): rbox((8.05, 1.25 + k * 1.1, .85), (.5, .6, .5), cardb, .02, name='cbox2')
    for k in range(3): rbox((9.2 + k * .8, .55, .3), (.7, .5, .6), cardb, .02, name='cbox3')
    for x, col in ((9.0, (.95, .45, .2)), (9.95, (.25, .6, .92)), (10.9, (.32, .75, .42))):
        rbox((x, 2.75, .05), (.78, 1.95, .1), tmat('colch%.1f' % x, col, .8), .04, name='colch')
        rbox((x, 3.5, .15), (.52, .32, .1), tmat('pillow', (.98, .97, .94), .8), .05, name='pillow')
    rbox((10.4, 2.2, .12), (.9, 1.0, .04), tmat('blanket', (.9, .3, .45), .9), .02, name='blanket')
    cyl((8.7, 4.3, .14), .09, .22, tmat('lantern', (1, .84, .2), .5), 14, name='lantern'); sph((8.7, 4.3, .3), .06, tmat('lantG', (1, .97, .8), .3, emit=.5), 1)

# ---------------- jantar romantico do Dia 20 (fundo, entre as gondolas e as geladeiras) ----------------
if VAR == 'jantar':
    crate = tmat('crate', (.85, .62, .35), .8)
    rbox((0, 17.3, .28), (.95, .62, .56), crate, .02, name='dtable')
    box((0, 17.3, .575), (1.15, .8, .02), tmat('cloth', (.93, .2, .22), .8, col2=(.98, .97, .95), pattern='checker', scale=7.5), 0, name='cloth')
    for sd in (-1, 1): rbox((sd * .9, 17.3, .2), (.5, .48, .4), crate, .02, name='dseat')
    corn = tmat('corn', (1, .86, .18), .45, .4); cornL = tmat('cornL', (.25, .62, .3), .6)
    for dx in (-.2, .22):
        thin(cyl)((dx, 17.2, .655), .055, .14, corn, 16, name='corncan'); thin(cyl)((dx, 17.2, .655), .057, .06, cornL, 16)
    thin(rbox)((.02, 17.45, .615), (.24, .1, .05), tmat('cookie', (.35, .55, .95), .6), .01, name='cookies')
    thin(cyl)((-.02, 17.42, .66), .025, .14, white, 10, name='candle')
    rbox((.85, 17.95, .12), (.34, .16, .22), tmat('radio', (.85, .3, .25), .5), .03, name='dradio')

# ---------------- bagunca no chao (dias 50 a 100) ----------------
if EMPTY:
    R.seed(321)
    spots = [(-8.0, (4.5, 15)), (-4.8, (4.5, 15)), (4.8, (4.5, 15)), (8.0, (4.5, 15)), (0, (11.5, 17)), (-6, (16, 18.5)), (6, (16, 18.5))]
    for k in range(70):
        ax, (y0, y1) = R.choice(spots); x = ax + R.uniform(-.75, .75); y = R.uniform(y0, y1)
        kind = R.random()
        if kind < .55: thin(cyl)((x, y, .05), .05, .13, PM[R.randrange(len(PM))], 12, (P2, 0, R.uniform(0, 6.3)), name='floorcan')
        elif kind < .8: thin(rbox)((x, y, .09), (.22, .2, .18), PM[R.randrange(len(PM))], .01, (0, 0, R.uniform(0, 6.3)), 'floorbox')
        else: thin(box)((x, y, .005), (.28, .2, .006), white, 0, (0, 0, R.uniform(0, 6.3)), 'paper')
    for k in range(6): rbox((R.choice((-6.4, 6.4, -3.2, 3.2)) + R.uniform(-.8, .8), R.uniform(5.5, 15), .15), (.6, .45, .3), cardb, .02, (0, 0, R.uniform(0, 3)), 'flatbox')

# ---------------- DEPOSITO ----------------
DX0, DX1, DY0, DY1, DH = 5.0, 13.0, 20.1, 27.6, 3.6
DC = ((DX0 + DX1) / 2, (DY0 + DY1) / 2)
dfloor = tmat('dfloor', (.74, .76, .8), .8); dwall = tmat('dwall', (.98, .87, .6), .9); steel = tmat('steel', (.3, .48, .78), .5, .4)
sboard = tmat('sboard', (.88, .89, .9), .6)
box((DC[0], DC[1], -.05), (DX1 - DX0 + .2, DY1 - DY0 + .2, .1), dfloor, 0, name='dfloor')
box((DC[0], DC[1], DH + .05), (DX1 - DX0 + .2, DY1 - DY0 + .2, .1), tmat('dceil', (.95, .94, .9), .9), 0, name='dceil')
dback = box((DC[0], DY1 + .05, DH / 2), (DX1 - DX0 + .2, .1, DH), dwall, 0, name='dback')
for x in (DX0 - .05, DX1 + .05): box((x, DC[1], DH / 2), (.1, DY1 - DY0 + .2, DH), dwall, 0, name='dside')
box((DC[0], 20.13, DH / 2), (DX1 - DX0, .04, DH), dwall, 0, name='dfront')
box((DC[0], DY1 - .02, .55), (DX1 - DX0, .03, 1.1), tmat('dband', (.95, .55, .2), .8), 0, name='dband')
# porta (vista de dentro)
rbox((9.0, 20.19, 1.05), (1.05, .06, 2.1), tmat('doorDEP', (.25, .5, .8), .6), .02, name='ddoor'); box((9.0, 20.16, 1.1), (1.25, .04, 2.25), tmat('dfr2', (.6, .62, .66), .5), 0)
cyl((8.6, 20.24, 1.0), .03, .1, dark, 8, (P2, 0, 0))
# janelinha alta gradeada (fundo, x 10.5)
WX, WZ = 10.5, 2.15
hole_wall(dback, (WX, DY1 + .05, WZ), (1.0, .4, .6))
for dz in (-.33, .33): box((WX, DY1 - .01, WZ + dz), (1.12, .12, .07), white, 0, name='wfr')
for dx in (-.53, .53): box((WX + dx, DY1 - .01, WZ), (.07, .12, .72), white, 0, name='wfr')
for dx in (-.3, -.1, .1, .3): cyl((WX + dx, DY1 + .03, WZ), .018, .62, dark, 8, name='bar')
into('out'); box((WX, DY1 + 1.2, 1.0), (6, .1, 4), tmat('outwall', (.55, .6, .7), .9), 0, name='alley'); into('set')
if EMPTY:   # depois do Dia 10: tabuas pregadas na janelinha
    for dz in (-.15, .12): rbox((WX, DY1 - .12, WZ + dz), (1.25, .04, .18), plank, .01, (0, R.uniform(-.1, .1), 0), 'wboard')
# estantes de aco com caixas e sacos de racao
sack = tmat('sack', (.95, .6, .2), .8); sack2 = tmat('sack2', (.2, .6, .85), .8)
def srack(cx, cy, L, along='y', h=2.4, d=.6, fill=1.0, seed=0, sacks=True):
    R.seed(900 + seed); ax = along == 'y'
    for e in (-L / 2, L / 2):
        for f in (-d / 2, d / 2):
            box((cx + (f if ax else e), cy + (e if ax else f), h / 2), (.05, .05, h), steel, 0, name='rpost')
    for z in (.18, .78, 1.38, 1.98):
        box((cx, cy, z), (d if ax else L, L if ax else d, .04), sboard, 0, name='rshelf')
        t = -L / 2 + .2
        while t < L / 2 - .2:
            if R.random() < fill:
                if sacks and R.random() < .45:
                    w = .55; thin(rbox)((cx + (0 if ax else t + w / 2), cy + (t + w / 2 if ax else 0), z + .16), (.5 if ax else w, w if ax else .5, .28), sack if R.random() < .6 else sack2, .08, None, 'rsack')
                else:
                    w = R.uniform(.35, .5); hh = R.uniform(.25, .45); thin(rbox)((cx + (0 if ax else t + w / 2), cy + (t + w / 2 if ax else 0), z + .02 + hh / 2), (.48 if ax else w, w if ax else .48, hh), cardb, .01, None, 'rbox')
            else: w = .4
            t += w + .06
DF = .35 if EMPTY else 1.0
srack(5.42, 23.5, 4.6, 'y', fill=DF, seed=1)
srack(12.58, 22.3, 2.4, 'y', fill=DF, seed=2)
# estante solta (empurrada para a janelinha no Dia 10): normal = encostada na parede do fundo a esquerda; barricada = sprite
if VAR == 'barricada': into('rack')
srack(WX if VAR != 'normal' else 7.6, DY1 - .35, 1.8, 'x', h=2.5, d=.5, fill=DF, seed=3, sacks=False)
into('set')
if VAR == 'vazio':   # estante na frente da porta do deposito (Dia 85): sprite na camera do fundo
    into('rack2'); srack(9.0, 20.6, 1.9, 'x', h=2.3, d=.5, fill=.5, seed=4, sacks=False); into('set')
# bancada com o radio velho (direita, no fundo)
rbox((12.5, 25.5, .44), (.85, 2.1, .88), tmat('bench', (.72, .5, .3), .8), .02, name='bench'); box((12.5, 25.5, .9), (.95, 2.2, .05), tmat('benchT', (.8, .58, .36), .7), 0)
rbox((12.6, 25.35, 1.1), (.38, .58, .36), tmat('radioOld', (.55, .32, .18), .6), .04, name='oldradio')
box((12.4, 25.25, 1.12), (.02, .3, .22), tmat('grill', (.95, .85, .6), .8), 0, name='grill')
cyl((12.4, 25.53, 1.15), .06, .02, tmat('dial', (1, .9, .5), .4, emit=.15), 16, (0, P2, 0), name='dial')
for dz in (-.08, .06): cyl((12.4, 25.53 + .0, 1.15 + dz * 0), .03, .03, dark, 10, (0, P2, 0))
cyl((12.7, 25.55, 1.45), .008, .5, metal if 'metal' in dir() else dark, 6, (0, -.4, 0), name='ant')
thin(cyl)((12.5, 26.2, .95), .03, .25, tmat('tools', (.9, .3, .25), .6), 8, (P2, 0, .5), name='tool')
# pilha de sacos de racao no canto do fundo esquerdo (Dia 1)
NS = 3 if EMPTY else 7
for i in range(NS):
    a, b = divmod(i, 3); rbox((6.0 + b * .62, 26.9 - a * .02, .16 + a * .3), (.58, .5, .28), sack if (i % 2 == 0) else sack2, .09, name='psack')
    thin(box)((6.0 + b * .62, 26.64, .16 + a * .3), (.3, .01, .14), white, 0)
rbox((6.0, 21.0, .22), (.42, .42, .44), tmat('bucket', (1, .84, .2), .5), .04, name='bucket')
cyl((6.05, 21.0, 1.0), .015, 1.4, tmat('mop', (.7, .5, .3), .7), 6, (0, .15, 0))
for k in range(3): rbox((12.2, 20.8 + k * .02, .25 + k * .45), (.6, .5, .45), cardb, .02, name='dbox')
into('noline'); sph((9.0, 23.8, 3.05), .09, temit('bulb', (1, .95, .8), 6.), 2, name='bulb'); into('set')
cyl((9.0, 23.8, 3.35), .008, .5, dark, 6, name='cord')
area((9.0, 23.8, 3.4), (0, 0, 0), 150, (1, .93, .8), 3.0, 3.0, 'dlight')
area((9.0, 20.6, 2.2), (math.radians(90), 0, 0), 70, (1, .96, .9), 3, 2, 'dfill')

# ---------------- carro que bate no poste (Dia 0, sprite 'crash' na camera exlot) ----------------
into('out'); cyl((-3.85, -16.2, 2.5), .09, 5, tmat('pole', (.5, .52, .55), .6), 8, name='cpole'); into('set')
if VAR == 'normal':
    into('crash'); toon_car(-6.1, -16.2, (.25, .7, .55), P2); into('set')

# ---------------- veiculos do resgate (amanhecer) ----------------
if VAR == 'resgate':
    LUZ = {'sky': (.98, .74, .66), 'amb': (1, .9, .86), 'ws': .32, 'rot': (math.radians(76), 0, math.radians(-60)), 'sun': 1.5, 'col': (1, .74, .48)}
    vw = tmat('vw', (.97, .97, .96), .45, .4); vo = tmat('vo', (.96, .48, .14), .6); vin = tmat('vin', (.2, .22, .28), .8); tire = tmat('tire', (.1, .1, .12), .8)
    def panels_side(x0, x1, y, zlo, zhi, wins, m, frame_m=None):
        """lado de um veiculo com janelas vazadas: faixa de baixo, faixa de cima e colunas entre as janelas"""
        box(((x0 + x1) / 2, y, (zlo + wins[0][2]) / 2), (x1 - x0, .06, wins[0][2] - zlo), m, 0, name='vlow')
        box(((x0 + x1) / 2, y, (wins[0][3] + zhi) / 2), (x1 - x0, .06, zhi - wins[0][3]), m, 0, name='vtop')
        xs = [x0] + [v for w in wins for v in w[:2]] + [x1]
        for a, b in zip(xs[0::2], xs[1::2]):
            if b > a: box(((a + b) / 2, y, (wins[0][2] + wins[0][3]) / 2), (b - a, .06, wins[0][3] - wins[0][2]), m, 0, name='vpil')
    # van de resgate (branca, faixa laranja), de lado para a camera extruck; Itham na 2a janela (x -8)
    into('veh')
    VY0, VY1 = -7.15, -4.85
    panels_side(-11.4, -5.4, VY0, .55, 3.3, [(-10.5, -9.3, 1.55, 2.3), (-8.65, -7.35, 1.55, 2.3), (-6.7, -5.75, 1.55, 2.3)], vw)
    box((-8.4, VY0 - .035, 1.15), (6.0, .02, .35), vo, 0, name='vstripe')
    text3d('RESGATE', (-8.4, VY0 - .05, 2.75), .45, (P2, 0, 0), vo, .02, name='vtxt', bold=.01)
    rbox((-8.4, (VY0 + VY1) / 2, 3.32), (6.1, 2.35, .1), vw, .03, name='vroof')
    for x in (-11.4, -5.4): box((x, (VY0 + VY1) / 2, 1.9), (.06, 2.3, 2.8), vw, 0, name='vend')
    for dx in (-10.2, -6.6):
        for y in (VY0 - .02, VY1 + .02): cyl((dx, y, .45), .42, .28, tire, 18, (P2, 0, 0), name='tire')
    rbox((-4.7, -6.0, 1.15), (1.5, 2.25, 1.3), vw, .1, name='vcab'); box((-4.35, -6.0, 1.55), (.8, 2.28, .45), tmat('cglass', (.45, .62, .78), .2, .6), 0)
    for dy in (-.6, .6): rbox((-5.0, -6.0 + dy, 3.42), (.3, .28, .16), tmat('siren%d' % (dy > 0), (.95, .2, .2) if dy < 0 else (.2, .45, .95), .3, emit=.8), .03, name='vsiren')
    into('vehin')
    box((-8.4, VY1 + .05, 1.9), (6.0, .06, 2.8), vin, 0, name='vback'); box((-8.4, -6.0, .58), (6.0, 2.3, .06), vin, 0, name='vfloor')
    for x in (-9.9, -8.0, -6.2): rbox((x, VY1 - .35, .95), (.8, .5, .7), tmat('vseat', (.3, .5, .85), .7), .05, name='vseat')
    # viatura (branca com portas pretas, giroflex): Gustavo no banco de tras (janela x 6.2..7.3)
    into('veh')
    PY0, PY1 = -6.5, -4.7
    pw = tmat('pw', (.98, .98, .98), .4, .5); pb = tmat('pb', (.12, .13, .18), .5, .4)
    box((7.2, PY0, .65), (4.6, .06, .7), pb, 0, name='plow'); box((7.2, PY1, .65), (4.6, .06, .7), pb, 0)
    rbox((7.2, -5.6, .4), (4.7, 1.86, .28), pw, .05, name='pbody'); rbox((4.6, -5.6, .72), (.8, 1.86, .6), pw, .1, name='pnose'); rbox((9.7, -5.6, .72), (.6, 1.86, .6), pw, .1, name='ptail')
    for x in (5.95, 7.35, 8.55):
        for y in (PY0, PY1): box((x, y, 1.27), (.1, .06, .55), pw, 0, name='ppil')
    for y in (PY0, PY1): box((7.25, y, 1.0), (2.7, .06, .06), pw, 0)
    rbox((7.25, -5.6, 1.57), (2.75, 1.86, .08), pw, .03, name='proof')
    for dy in (-.35, .35): rbox((7.25, -5.6 + dy, 1.7), (.6, .32, .14), tmat('pgir%d' % (dy > 0), (.95, .2, .2) if dy < 0 else (.2, .45, .95), .3, emit=.8), .03, name='pgiro')
    text3d('POLÍCIA', (7.9, PY0 - .05, .66), .22, (P2, 0, 0), white, .01, name='ptxt', bold=.01)
    for x in (5.6, 8.9):
        for y in (PY0 - .02, PY1 + .02): cyl((x, y, .36), .36, .24, tire, 18, (P2, 0, 0), name='tire')
    into('vehin')
    box((7.25, PY1 + .05, 1.2), (2.7, .04, .8), vin, 0, name='pfar')
    rbox((6.7, -5.4, .85), (.6, 1.6, .55), tmat('pseat', (.25, .25, .3), .7), .05, name='pseat')
    into('veh')
    # ambulancia la atras a direita
    rbox((11.0, -10.5, 1.45), (3.9, 2.0, 2.3), vw, .1, name='ambbox'); rbox((13.0, -10.5, 1.0), (1.5, 1.95, 1.4), vw, .12, name='ambcab')
    box((11.0, -11.51, 1.3), (3.9, .02, .35), red if 'red' in dir() else tmat('red', (.9, .24, .22), .5), 0)
    for dx in (9.6, 12.9):
        for y in (-11.5, -9.5): cyl((dx, y, .4), .4, .26, tire, 18, (P2, 0, 0), name='tire')
    into('set')
