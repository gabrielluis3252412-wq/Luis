# Pecas novas do episodio 2: letreiros (texto 3D), posto de gasolina, loja de conveniencia (gondolas, geladeiras,
# balcao, produtos), caminhao de entregas, equipamentos de radio, cerca e barreiras do posto de controle, holofotes,
# torre de antena e pichacoes de pedido de ajuda. Tudo procedural, no mesmo estilo de blib.py.
import bpy, math
from blib import *
import blib

def label(txt, loc, size=.5, rot=(math.pi / 2, 0, 0), m=None, ext=.01, align='CENTER', name='lbl', spacing=1.0, bold=0.):
    """texto 3D (Bfont); rot padrao: de pe, legivel por quem olha de -Y para +Y. De +Y para -Y: (pi/2, 0, pi)"""
    c = bpy.data.curves.new(name, 'FONT'); c.body = txt; c.size = size; c.extrude = ext; c.align_x = align; c.align_y = 'CENTER'
    c.space_character = spacing; c.offset = bold
    o = bpy.data.objects.new(name, c); o.location = loc; o.rotation_euler = rot; link(o)
    if m: o.data.materials.append(m)
    return o

def P_(x, y, rot):
    c, s = math.cos(rot), math.sin(rot)
    return lambda dx, dy, dz: (x + dx * c - dy * s, y + dx * s + dy * c, dz)

# ------------------------------------------------------------------ produtos e prateleiras
PROD = [(.5, .14, .11), (.13, .26, .45), (.7, .56, .2), (.18, .36, .2), (.6, .34, .14), (.36, .2, .34), (.82, .8, .74), (.18, .18, .2), (.14, .4, .44), (.65, .62, .55)]
def prodmats():
    return [mat('prod%d' % i, c, .5, var=.35, scale=40, bump=.1) for i, c in enumerate(PROD)]

def gondola(x, y, rot=0, L=3.0, h=1.6, fill=.25, seed=0, floor_mess=6):
    """gondola de supermercado dupla face (eixo ao longo de x local), quase vazia"""
    P = P_(x, y, rot); MM = M(); R.seed(100 + seed)
    body = mat('gond', (.82, .82, .8), .4, var=.06, bump=.02); dark = mat('gondk', (.25, .26, .28), .5, var=.1, bump=0)
    box(P(0, 0, h / 2), (L, .08, h), body, .005, (0, 0, rot), 'gback')
    box(P(0, 0, .06), (L, .9, .12), dark, .01, (0, 0, rot), 'gbase')
    for k in (-1, 1): box(P(k * L / 2, 0, h / 2), (.05, .9, h), body, .005, (0, 0, rot), 'gend')
    pm = prodmats()
    for lv in range(4):
        z = .3 + lv * (h - .35) / 3.4
        for sd in (-1, 1):
            box(P(0, sd * .23, z), (L - .04, .42, .025), body, .003, (0, 0, rot), 'gshelf')
            box(P(0, sd * .44, z + .02), (L - .04, .01, .04), mat('gtag', (.75, .74, .7), .5, var=.05, bump=0), 0, (0, 0, rot), 'gtag')
            nx = int(L / .13)
            for i in range(nx):
                if R.random() > fill: continue
                px = -L / 2 + .1 + i * (L - .2) / nx; k = R.random()
                if k < .35: cyl(P(px, sd * R.uniform(.12, .32), z + .075), .033, .13, R.choice(pm), 10, name='pcan')
                elif k < .55: o = box(P(px, sd * R.uniform(.12, .32), z + .07), (.1, .07, .12), R.choice(pm), .02, (0, 0, rot), 'pbag'); displace(o, .015, .2)
                else:
                    w = R.uniform(.06, .1); hh = R.uniform(.08, .2); dd = R.uniform(.05, .14)
                    box(P(px, sd * R.uniform(.12, .32), z + .015 + hh / 2), (w, dd, hh), R.choice(pm), .004, (0, 0, rot + R.uniform(-.25, .25)), 'prod')
    # produtos derrubados no chao perto da gondola
    for i in range(floor_mess):
        px = R.uniform(-L / 2, L / 2); py = R.choice([-1, 1]) * R.uniform(.55, 1.2)
        if R.random() < .4: cyl(P(px, py, .035), .033, .13, R.choice(pm), 10, (math.pi / 2, 0, R.uniform(0, 3)), name='fcan')
        else:
            w = R.uniform(.06, .12); hh = R.uniform(.04, .08)
            box(P(px, py, hh / 2), (w, R.uniform(.08, .16), hh), R.choice(pm), .004, (R.uniform(-.2, .2), 0, rot + R.uniform(0, 3)), 'fprod')

def fridges(x0, y, n=5, rot=0, open_k=(2,), empty=.7, seed=1):
    """geladeiras de porta de vidro encostadas na parede (fundo da loja); luz apagada (sem energia)"""
    MM = M(); R.seed(200 + seed); P = P_(x0, y, rot)
    fr = mat('frfr', (.12, .12, .13), .35, metal=.4, var=.05, bump=0); inside = mat('frin', (.55, .57, .6), .4, var=.08, bump=0)
    gl = glass('frglass', (.75, .82, .85), rough=.04)
    W = .8; H = 2.05; D = .75
    box(P(n * W / 2, .0, H / 2), (n * W + .1, .06, H + .1), inside, 0, (0, 0, rot), 'frback')
    box(P(n * W / 2, -D / 2, .05), (n * W + .1, D, .1), inside, 0, (0, 0, rot), 'frbot')
    box(P(n * W / 2, -D / 2, H + .05), (n * W + .1, D, .1), inside, 0, (0, 0, rot), 'frtopi')
    for i in range(n + 1): box(P(i * W, -D / 2, H / 2), (.06, D, H), fr, 0, (0, 0, rot), 'frside')
    box(P(n * W / 2, -.02, H + .2), (n * W + .1, D + .05, .3), fr, .01, (0, 0, rot), 'frtop')
    label('BEBIDAS GELADAS', P(n * W / 2, -D - .03, H + .2), .17, (math.pi / 2, 0, rot), emat('frsign', (.85, .95, 1), .6), .005)
    bot = [glass('bot%d' % i, c) for i, c in enumerate([(.6, .8, .95), (.3, .65, .3), (.7, .3, .2), (.85, .85, .9)])]
    for i in range(n):
        cx = W * (i + .5)
        for lv in range(5):
            z = .25 + lv * .38
            box(P(cx, -D / 2, z), (W - .06, D - .1, .02), MM['metal'], 0, (0, 0, rot), 'frsh')
            for j in range(6):
                if R.random() < empty: continue
                cyl(P(cx - .3 + j * .12, -D * .75 + R.uniform(0, .25), z + .14), .035, .26, R.choice(bot), 10, (0, 0, 0), name='bottle')
        # porta: moldura + vidro; aberta nas indicadas
        ang = .9 if i in open_k else 0.
        hx = cx - W / 2   # dobradica do lado esquerdo
        Q = P_(*P(hx, -D - .02, 0)[:2], rot - ang)
        box(Q(W / 2, 0, H / 2), (W - .02, .025, H - .04), gl, 0, (0, 0, rot - ang), 'frdoor')
        for dz, sz in ((H - .05, (W, .05, .06)), (.03, (W, .05, .06))): box(Q(W / 2, 0, dz), sz, fr, .005, (0, 0, rot - ang))
        for dx in (.02, W - .02): box(Q(dx, 0, H / 2), (.04, .05, H), fr, .005, (0, 0, rot - ang))
        box(Q(W - .1, -.04, 1.1), (.03, .04, .5), MM['chrome'], .01, (0, 0, rot - ang))

def counter_store(x, y, rot=0):
    """balcao do caixa com registradora, expositor de doces e prateleira de cigarros atras"""
    P = P_(x, y, rot); MM = M()
    wood = mat('cnt', (.45, .3, .2), .5, kind='wood', var=.2, scale=1); top = mat('cnttop', (.18, .18, .2), .25, var=.08, bump=0)
    box(P(0, 0, .5), (2.6, .7, 1.0), wood, .01, (0, 0, rot), 'cnt')
    box(P(0, 0, 1.02), (2.7, .78, .05), top, .01, (0, 0, rot), 'cnttop')
    box(P(-.6, .05, 1.15), (.45, .4, .2), mat('reg', (.15, .15, .16), .4, var=.05, bump=0), .02, (0, 0, rot - .2), 'reg')
    box(P(-.6, -.05, 1.33), (.35, .05, .22), mat('regscr', (.03, .04, .05), .1, var=0, bump=0), .01, (.3, 0, rot - .2), 'regscr')
    pm = prodmats()
    for i in range(10): box(P(.3 + (i % 5) * .16, .25 + (i // 5) * .12, 1.1), (.13, .1, .1), R.choice(pm), .004, (0, 0, rot + R.uniform(-.3, .3)))
    box(P(0, -1.0, 1.4), (2.4, .35, 2.4), mat('cigr', (.2, .17, .15), .5, var=.15, bump=.05), .01, (0, 0, rot), 'cigrack')
    for lv in range(4):
        for i in range(10):
            if R.random() < .55: box(P(-1.1 + i * .24, -.86, .65 + lv * .45), (.18, .06, .1), R.choice(pm), .003, (0, 0, rot))

# ------------------------------------------------------------------ posto
def pump(x, y, rot=0, col=(.1, .45, .35)):
    P = P_(x, y, rot); MM = M()
    body = mat('pump%.2f' % col[0], col, .35, var=.1, bump=.03); wh = mat('pumpw', (.9, .9, .88), .4, var=.05, bump=0)
    box(P(0, 0, .12), (1.3, .7, .24), MM['conc'], .03, (0, 0, rot), 'island')
    box(P(0, 0, 1.0), (.9, .45, 1.5), wh, .03, (0, 0, rot), 'pump')
    box(P(0, 0, 1.6), (.92, .47, .35), body, .03, (0, 0, rot), 'pumptop')
    for sd in (-1, 1):
        box(P(0, sd * .23, 1.25), (.5, .01, .25), mat('pumpscr', (.03, .04, .04), .1, var=0, bump=0), 0, (0, 0, rot))
        box(P(.3, sd * .25, .9), (.08, .06, .25), MM['black'], .01, (0, 0, rot))     # bico
        cyl(P(.38, sd * .3, .6), .015, .55, MM['rubber'], 6, (0, .3, rot))

def canopy(x, y, w, d, h=5.0, col=(.08, .4, .32), brand='POSTO ESTRELA'):
    MM = M(); white = mat('canw', (.92, .92, .9), .4, var=.05, bump=0); c = mat('canc', col, .4, var=.08, bump=0)
    box((x, y, h + .45), (w, d, .9), white, .02, name='canopy')
    for sd in (-1, 1):
        box((x, y + sd * (d / 2 + .02), h + .45), (w + .04, .04, .9), c, .005, name='fascia')
        box((x, y + sd * (d / 2 + .04), h + .2), (w + .05, .03, .12), white, 0)
        label(brand, (x, y + sd * (d / 2 + .07), h + .55), .42, (math.pi / 2, 0, 0 if sd < 0 else math.pi), white, .02)
    for sd in (-1, 1): box((x + sd * (w / 2 + .02), y, h + .45), (.04, d + .04, .9), c, .005)
    for px in (-w / 3, w / 3):
        box((x + px, y, h / 2), (.35, .35, h), white, .02, name='col')
    for i in range(6):   # luminarias apagadas sob a cobertura
        box((x - w / 2 + 1.2 + i * (w - 2.4) / 5, y, h - .02), (.9, .9, .04), mat('canlamp', (.85, .87, .9), .2, var=0, bump=0), .01)

def price_sign(x, y, h=6.5, rot=0):
    MM = M(); P = P_(x, y, rot); c = mat('canc2', (.08, .4, .32), .4, var=.08, bump=0); wh = mat('canw', (.92, .92, .9), .4, var=.05, bump=0)
    box(P(0, 0, h / 2), (.3, .3, h), MM['metal'], .01, (0, 0, rot))
    box(P(0, 0, h - .2), (1.8, .4, 2.6), c, .03, (0, 0, rot), 'psign')
    st = mat('star', (.98, .8, .15), .4, var=.05, bump=0)
    for sd in (-1, 1):
        rr = rot + (0 if sd < 0 else math.pi)
        label('ESTRELA', P(0, sd * .21, h + .75), .3, (math.pi / 2, 0, rr), wh, .01)
        for k, (nm, pr) in enumerate((('GASOLINA', '6,29'), ('ETANOL', '4,19'), ('DIESEL', '6,05'))):
            box(P(0, sd * .205, h + .25 - k * .5), (1.6, .01, .4), MM['black'], 0, (0, 0, rot))
            label(nm, P(-.38, sd * .22, h + .25 - k * .5), .14, (math.pi / 2, 0, rr), wh, .005)
            label(pr, P(.45, sd * .22, h + .25 - k * .5), .24, (math.pi / 2, 0, rr), emat('prc', (1, .55, .15), .4), .005)

def storefront_glass(x0, x1, y, z0, z1, door_x, door_ang=.5, flip=False):
    """fachada de vidro (frente em -Y ou +Y) com montantes e uma porta de vidro entreaberta"""
    MM = M(); fr = mat('sffr', (.25, .26, .28), .35, metal=.6, var=.05, bump=0); gl = glass('sfglass', (.8, .86, .88), rough=.03)
    n = int((x1 - x0) / 1.6)
    for i in range(n + 1):
        px = x0 + i * (x1 - x0) / n; box((px, y, (z0 + z1) / 2), (.08, .12, z1 - z0), fr, .005, name='mull')
    for z in (z0, z1, z0 + .45): box(((x0 + x1) / 2, y, z), (x1 - x0 + .08, .12, .08), fr, .005, name='trans')
    for i in range(n):
        a, b = x0 + i * (x1 - x0) / n, x0 + (i + 1) * (x1 - x0) / n
        if a - .1 < door_x < b + .1: continue
        box(((a + b) / 2, y, (z0 + .45 + z1) / 2), (b - a - .08, .012, z1 - z0 - .45), gl, 0, name='pane')
        box(((a + b) / 2, y, z0 + .22), (b - a - .08, .1, .44), fr, .005)
    # porta de vidro (abre para fora, dobradica a esquerda vista da rua)
    dw = 1.0; hx = door_x - dw / 2; sgn = 1 if flip else -1
    Q = P_(hx, y, sgn * door_ang)
    box(Q(dw / 2, 0, 1.08), (dw - .05, .02, 2.1), gl, 0, (0, 0, sgn * door_ang), 'gdoor')
    for dx in (.02, dw - .02): box(Q(dx, 0, 1.08), (.06, .06, 2.16), fr, .005, (0, 0, sgn * door_ang))
    for dz in (.03, 2.13): box(Q(dw / 2, 0, dz), (dw, .06, .07), fr, .005, (0, 0, sgn * door_ang))
    box(Q(dw - .15, sgn * .05, 1.05), (.03, .05, .7), MM['chrome'], .01, (0, 0, sgn * door_ang), 'gdh')
    # vao da porta (sem vidro)
    for i in range(n):
        a, b = x0 + i * (x1 - x0) / n, x0 + (i + 1) * (x1 - x0) / n
        if a - .1 < door_x < b + .1:
            for px, pw in ((a + (hx - a) / 2, hx - a), (b - (b - hx - dw) / 2, b - hx - dw)):
                if pw > .1: box((px, y, (z0 + .45 + z1) / 2), (pw - .04, .012, z1 - z0 - .45), gl, 0)
            box(((a + b) / 2, y, 2.4 + (z1 - 2.4) / 2), (b - a - .08, .03, z1 - 2.4), mat('transom', (.85, .84, .8), .6, var=.1, bump=0), 0)
            box(((a + b) / 2, y, 2.18), (b - a, .12, .08), fr, .005)

# ------------------------------------------------------------------ caminhao de entregas
def box_truck(loc, rot=0, col=(.92, .92, .9), cab=(.82, .83, .85), text='ENTREGAS RÁPIDAS'):
    """caminhao-bau: cabine + bau; chassi alto (da para ver pes por baixo)"""
    MM = M(); x, y = loc; P = P_(x, y, rot)
    paint = mat('tbox', col, .4, var=.12, scale=3, bump=.05); cp = mat('tcab', cab, .3, var=.1, bump=.05)
    box(P(-1.2, 0, 2.15), (5.0, 2.4, 2.6), paint, .05, (0, 0, rot), 'tbody')
    box(P(-1.2, 0, .78), (5.2, 1.2, .2), MM['black'], .02, (0, 0, rot), 'chassis')
    box(P(2.15, 0, 1.55), (1.7, 2.3, 1.9), cp, .12, (0, 0, rot), 'tcab')
    box(P(2.9, 0, 1.95), (.3, 2.0, .7), mat('cglass', (.02, .025, .03), .04, var=0, bump=0), .05, (0, -.25, rot), 'twind')
    for sd in (-1, 1): box(P(2.35, sd * 1.16, 1.95), (.8, .02, .6), mat('cglass', (.02, .025, .03), .04, var=0, bump=0), 0, (0, 0, rot))
    box(P(3.02, 0, .9), (.15, 2.35, .45), MM['rubber'], .03, (0, 0, rot), 'tbump')
    for wx in (2.3, -.8, -2.6):
        for sd in (-1, 1):
            cyl(P(wx, sd * 1.05, .5), .5, .32, MM['rubber'], 24, rot=(math.pi / 2, 0, rot))
            cyl(P(wx, sd * 1.22, .5), .27, .02, mat('hub', (.35, .35, .37), .45, metal=.8, var=.1, bump=0), 16, rot=(math.pi / 2, 0, rot))
    stripe = mat('tstripe', (.1, .35, .6), .4, var=.05, bump=0)
    for sd in (-1, 1):
        box(P(-1.2, sd * 1.215, 1.4), (4.9, .02, .25), stripe, 0, (0, 0, rot))
        if text: label(text, P(-1.2, sd * 1.23, 2.4), .36, (math.pi / 2, 0, rot + (math.pi if sd > 0 else 0)), stripe, .01)
    box(P(-3.72, 0, 2.15), (.04, 2.3, 2.5), mat('tdoor', (.8, .8, .78), .45, kind='siding', var=.1, scale=1, bump=.3), 0, (0, 0, rot), 'tback')
    plane(P(0, 0, .012), 7.2, 2.9, mat('cshadow', (.01, .01, .01), .9, var=0, bump=0), (0, 0, rot), 'tshadow')

# ------------------------------------------------------------------ radio
def console(x, y, rot=0, w=2.4):
    """mesa de som: tampo inclinado com faders e botoes, dois monitores, braco de microfone"""
    P = P_(x, y, rot); MM = M()
    desk = mat('desk', (.2, .18, .17), .5, var=.1, bump=.05); pnl = mat('pnl', (.12, .12, .13), .35, var=.05, bump=0)
    box(P(0, 0, .37), (w, .9, .74), desk, .02, (0, 0, rot), 'desk')
    o = box(P(0, -.05, .82), (w * .7, .55, .08), pnl, .01, (-.2, 0, rot), 'mixer')
    for i in range(16):
        box(P(-w * .32 + i * w * .64 / 15, -.15, .88), (.02, .12, .03), MM['metal'], 0, (-.2, 0, rot))
        for j in range(3): cyl(P(-w * .32 + i * w * .64 / 15, .05 + j * .07, .88 + j * .015), .012, .02, R.choice([MM['metal'], mat('knr', (.8, .2, .1), .4), mat('knb', (.2, .4, .8), .4)]), 8)
    for sd in (-1, 1):
        box(P(sd * w * .28, .3, 1.05), (.6, .05, .38), MM['black'], .01, (0, 0, rot + sd * .15), 'mon')
        box(P(sd * w * .28, .28, 1.05), (.55, .01, .32), mat('monscr', (.02, .03, .04), .08, var=0, bump=0), 0, (0, 0, rot + sd * .15))
    # microfone em braco articulado
    cyl(P(w * .42, .2, .9), .02, .35, MM['black'], 8)
    cyl(P(w * .3, 0, 1.15), .015, .5, MM['black'], 8, (0, 1.1, rot + .5))
    cyl(P(w * .15, -.15, 1.2), .05, .16, mat('mic', (.15, .15, .16), .3, metal=.5), 12, (1.2, 0, rot))
    # papeis espalhados no tampo
    for i in range(6): plane(P(R.uniform(-w / 2, w / 2), R.uniform(-.4, .4), .75), .21, .29, mat('paperm', (.75, .73, .68), .8, var=.1, bump=0), (0, 0, R.uniform(0, 6)))

def rack(x, y, rot=0, h=1.9):
    P = P_(x, y, rot); MM = M()
    box(P(0, 0, h / 2), (.6, .7, h), mat('rack', (.1, .1, .11), .4, var=.05, bump=0), .01, (0, 0, rot), 'rack')
    for i in range(int(h / .18)):
        z = .15 + i * .18
        box(P(0, -.36, z), (.54, .02, .14), mat('rku%d' % (i % 3), [(.2, .2, .22), (.3, .3, .32), (.15, .16, .2)][i % 3], .4, var=.05, bump=0), 0, (0, 0, rot))
        if i % 2: sph(P(-.2, -.375, z), .012, emat('led%d' % (i % 3), [(.1, 1, .2), (1, .5, .1), (1, .1, .1)][i % 3], 3), 1)

def desk_drawer(x, y, rot=0, open_=.0):
    P = P_(x, y, rot); MM = M(); wd = mat('ddesk', (.42, .3, .2), .5, kind='wood', var=.2, scale=1)
    box(P(0, 0, .74), (1.4, .7, .04), wd, .01, (0, 0, rot), 'dtop')
    for sd in (-1, 1): box(P(sd * .66, 0, .37), (.05, .66, .74), wd, .01, (0, 0, rot))
    box(P(.4, 0, .5), (.5, .62, .4), wd, .01, (0, 0, rot), 'dped')
    box(P(.4, -.32 - open_, .62), (.46, .05, .14), wd, .005, (0, 0, rot), 'drawer')
    box(P(.4, -.36 - open_, .62), (.12, .02, .02), MM['chrome'], .005, (0, 0, rot))

# ------------------------------------------------------------------ cidade: pichacoes, posto de controle
def graffiti(txt, loc, size=.6, rot=(math.pi / 2, 0, 0), col=(.85, .1, .06), name='graf'):
    m = mat('graf%.2f%.2f' % (col[0], col[1]), col, .8, var=.3, scale=8, bump=.1)
    o = label(txt, loc, size, rot, m, .0005, name=name, bold=.02); return o

def fence(a, b, h=2.4, m=None):
    """cerca de alambrado entre dois pontos do chao"""
    MM = M(); dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy); r = math.atan2(dy, dx)
    mesh = m or mat('chain', (.55, .57, .6), .4, metal=.7, var=.1, bump=0, alpha=.35)
    box(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, h / 2), (L, .02, h), mesh, 0, (0, 0, r), 'fmesh')
    n = max(1, int(L / 3))
    for i in range(n + 1):
        cyl((a[0] + dx * i / n, a[1] + dy * i / n, h / 2), .04, h, MM['metal'], 10)
    cyl(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, h), .03, L, MM['metal'], 8, (math.pi / 2, 0, r + math.pi / 2))

def barrier(loc, rot=0, col=(.9, .9, .88)):
    P = P_(loc[0], loc[1], rot)
    m = mat('jersey', col, .8, var=.2, scale=3, bump=.2)
    v = [(-1, -.3, 0), (1, -.3, 0), (1, .3, 0), (-1, .3, 0), (-1, -.1, .8), (1, -.1, .8), (1, .1, .8), (-1, .1, .8)]
    poly(v, [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m, 'jer', P(0, 0, 0), (0, 0, rot))
    box(P(0, -.21, .45), (2.0, .01, .12), mat('jstr', (.9, .55, .1), .6, var=.1, bump=0), 0, (0, -.0, rot))

def tent(loc, w=4, d=4, h=2.6, col=(.85, .85, .82), rot=0):
    P = P_(loc[0], loc[1], rot); m = mat('tent%.2f' % col[0], col, .9, var=.15, scale=4, bump=.2)
    box(P(0, 0, h / 2), (w, d, h), m, .05, (0, 0, rot), 'tent')
    v = [(-w / 2, -d / 2, 0), (w / 2, -d / 2, 0), (w / 2, d / 2, 0), (-w / 2, d / 2, 0), (0, -d / 2, .9), (0, d / 2, .9)]
    poly(v, [(0, 1, 4), (3, 5, 2), (0, 4, 5, 3), (1, 2, 5, 4)], m, 'troof', P(0, 0, h), (0, 0, rot))
    box(P(0, -d / 2 - .01, h * .4), (1.2, .02, h * .8), mat('tdoor2', (.1, .1, .1), .9), 0, (0, 0, rot))

def floodlight(loc, aim, on=False, h=6, w=3000):
    MM = M(); x, y = loc
    cyl((x, y, h / 2), .08, h, MM['metal'], 10)
    box((x, y, h), (1.2, .1, .1), MM['metal'], .01)
    for sd in (-.4, .4):
        box((x + sd, y, h + .15), (.35, .25, .3), MM['black'], .02)
        box((x + sd, y - .13, h + .15), (.3, .01, .25), emat('flood', (1, .95, .85), 30 if on else .2), 0)
    if on: spot((x, y - .3, h + .15), aim, w, (1, .95, .85), 1.0, .3)

def antenna_tower(x, y, z0, h=14):
    MM = M(); red = mat('twred', (.75, .15, .1), .5, var=.1, bump=0); wh = mat('twwh', (.9, .9, .88), .5, var=.1, bump=0)
    for i in range(int(h / 2)):
        m = red if i % 2 == 0 else wh; z = z0 + i * 2
        for a in range(3):
            ang = a * 2 * math.pi / 3; r = .45 * (1 - i / (h / 2) * .5)
            cyl((x + r * math.cos(ang), y + r * math.sin(ang), z + 1), .03, 2, m, 6)
    sph((x, y, z0 + h + .1), .12, emat('twlight', (1, .1, .05), 25), 1)
