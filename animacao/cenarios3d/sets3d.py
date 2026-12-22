"""Cenarios 3D do episodio. Eixos: x direita, y profundidade, z altura. Personagens ficam perto de y=0."""
import math, random
from lib3d import *
R = random.Random(3)

def house(state=''):
    sky('#141a4d', '#5a5fc0', 1, '#7f8fe8', .35)
    ground(-30, 30, -14, 40, M('#e8f1ff', .6), .5, .3, 2, flat=(0, 1, 6, 4))
    rock_hills(36, ['#4b5aa8', '#5b6abb', '#44539c'], 2, 10)
    for i in range(16): pine(-24+i*3.2+R.uniform(-1, 1), 9+R.uniform(0, 9), R.uniform(4, 8), '#1f6e86')
    for x, y, h in ((-6.6, 2.5, 4.2), (6.7, 3, 4.8), (-9, 5, 6)): pine(x, y, h, '#238a8a')
    W = '#2fa39a'; D = '#23847f'
    # parede com vao da janela (x .3..2.9, z .85..2.3)
    def wall(x0, x1, z0, z1):
        z = z0
        while z < z1-.01:
            hh = min(.27, z1-z); box((x0+x1)/2, 2, z, x1-x0, .2, hh-.012, W if int(round(z/.27)) % 2 else '#2b978f', .03, fg='fachada'); z += .27
    wall(-4, .3, 0, 3.1); wall(2.9, 4, 0, 3.1); wall(.3, 2.9, 0, .81); wall(.3, 2.9, 2.3, 3.1)
    for x in (-4, 4): box(x, 1.95, 0, .3, .36, 3.15, '#fff1d6', .04, fg='fachada')
    # moldura
    for x in (.3, 2.9): box(x, 1.86, .8, .14, .12, 1.56, '#ffffff', .03, fg='fachada')
    for z in (.78, 2.28): box(1.6, 1.86, z, 2.76, .16, .13, '#ffffff', .03, fg='fachada')
    box(1.6, 1.75, .66, 3, .4, .12, '#ffffff', .04, fg='fachada'); snowcap(1.6, 1.72, .78, 2.9, .4, .1, 3, fg='fachada')
    door(-1.7, 1.88, 0, 1.15, 2.2, '#e0483e', fg='fachada')
    box(-1.7, 1.5, 0, 1.9, .9, .1, '#9a5a3c', .03); snowcap(-2.4, 1.3, .06, .8, .5, .08, 5)
    cyl(-.75, 1.75, 1.95, .1, .26, M('#ffcf66', .4, 7), n=16); cyl(-.75, 1.75, 2.2, .15, .1, '#3a2a4a', r2=.04, n=16)
    light('POINT', -.75, 1.35, 2, 110, '#ffb45a', .15)
    # telhado
    for s in (-1, 1):
        o = box(s*2.35, 3.2, 3.95, 5.7, 5, .22, '#a83a5c', .06, rot=(0, s*.42, 0), fg='fachada'); o = box(s*2.32, 3.15, 4.12, 5.8, 5.1, .32, M('#f4f9ff', .7), .15, rot=(0, s*.42, 0), fg='fachada')
    mesh([(-4, 2, 3.05), (4, 2, 3.05), (0, 2, 4.95)], [(0, 1, 2)], '#f7c04a', fg='fachada'); ball(0, 1.95, 3.85, .36, '#ffffff', (1, .2, 1), fg='fachada'); ball(0, 1.88, 3.85, .28, M('#ffcf66', .4, 2.5), (1, .2, 1), fg='fachada')
    box(3, 4, 4.2, .7, .7, 1.9, '#b5533f', .04); snowcap(3, 4, 6.1, .8, .8, .16, 9)
    for i in range(18): cyl(-4.6+i*.54, 1.0, 2.62+abs(-4.6+i*.54)*0-.02+.42*(4.6-abs(-4.6+i*.54))*.98, .045, R.uniform(.2, .5), M('#bfe6ff', .1), r2=.003, rot=(math.pi, 0, 0), n=8, bevel=0, fg='fachada')
    # interior quente
    box(1.6, 5, 0, 8, .1, 3.2, '#ff9d5c', 0); box(1.6, 3.6, -.05, 8, 3, .05, '#a8553a', 0)
    box(.9, 4.9, 1.5, .8, .08, .6, '#ffe08a', .02); box(.9, 4.85, 1.55, .68, .06, .5, '#7c4ad6', .01)
    box(2.4, 4.7, 0, 1.2, .5, 1.6, '#c95a4a', .04); box(2.4, 4.5, .1, .7, .3, .7, M('#ff7a1f', .5, 5), .05)
    light('AREA', 1.6, 3.2, 2.7, 130, '#ffb866', 2, (1.6, 3.4, 0)); light('POINT', 1.6, 2.6, 1.9, 25, '#ffd9a0', .4)
    if 'fechada' in state:
        for i in range(14): cyl(.45+i*.18, 2.12, .8, .1, 1.52, '#d6365a', n=12, fg='fachada')
    else:
        for i in range(3):
            for s in (0, 1): cyl((.42+i*.13) if s else (2.78-i*.13), 2.12, .8, .085, 1.52, '#d6365a', n=12, fg='fachada')
    for x, y, a, b, h in ((-3.6, 1.1, 1.4, .8, .5), (3.7, 1, 1.5, .9, .6), (1.3, 1.35, 1.2, .5, .28)): blob(x, y, 0, a, b, h, M('#f4f9ff', .7), .12, 1, x)
    for i in range(9): box(-9.5+i*.62, -.4+i*.12, 0, .13, .1, .95, '#d98a4a', .03)
    light('SUN', 0, 0, 10, 1.6, '#93a8ff', .06, (3, 6, 0)); light('AREA', -5, -7, 6, 260, '#a9b8ff', 6, (0, 1, 1))

def barn_shape(x, y, s=1, open=0, fg=False):
    def B(px, py, pz, w, d, h, c, b=.04, rot=(0, 0, 0)): return box(x+px*s, y+py*s, pz*s, w*s, d*s, h*s, c, b*s, rot, fg)
    for i in range(20): B(-3.33+i*.35, 0, 0, .34, .2, 3.2, '#d8403a' if i % 2 else '#c93732', .03)
    B(0, 3, 0, 7, 5.8, 3.2, '#a82c2c')
    mesh([(x+a*s, y-.1*s, b*s) for a, b in ((-3.5, 3.2), (3.5, 3.2), (2.6, 4.7), (0, 5.7), (-2.6, 4.7))], [(0, 1, 2, 3, 4)], '#c93732', fg=fg)
    for sd in (-1, 1):
        B(sd*3.15, 2.8, 3.72, 1.95, 6.3, .28, M('#f4f9ff', .7), .1, (0, sd*1.03, 0)); B(sd*1.35, 2.8, 5.13, 3, 6.3, .3, M('#f4f9ff', .7), .1, (0, sd*.37, 0))
        B(sd*3.5, -.1, 0, .22, .3, 3.2, '#ffffff')
    B(0, -.14, 2.75, 3.3, .22, .2, '#ffffff'); 
    for sd in (-1, 1): B(sd*1.55, -.14, 0, .18, .16, 2.8, '#ffffff')
    if open: B(0, -.02, 0, 2.9, .3, 2.74, M('#3a1c16', 1), 0)
    for sd in (-1, 1):
        ox = sd*(.73+open*1.45); B(ox, -.17-open*.1, 0, 1.42, .1, 2.7, '#e8574a'); 
        for z in (.05, 2.5): B(ox, -.24-open*.1, z, 1.42, .06, .16, '#ffffff', .01)
        B(ox, -.24-open*.1, 1.28, 2.6, .036, .14, '#ffffff', .008, (0, 1.05, 0))
    B(0, -.16, 3.75, 1.1, .1, .95, '#ffffff'); B(0, -.2, 3.83, .9, .08, .8, '#2a1838')

def field(state=''):
    sky('#6f8fd8', '#d9e4ff', 1, '#b9ccff', .75)
    ground(-45, 45, -12, 60, M('#eef4ff', .6), 1.1, .13, 5, flat=(0, 0, 9, 3))
    rock_hills(52, ['#8fa3dd', '#a3b4e6', '#8296d4'], 4, 13, 90, 18)
    for i in range(26):
        x = -34+i*2.7+R.uniform(-1, 1); y = 14+R.uniform(0, 18)
        if abs(x-9) > 4.5: pine(x, y, R.uniform(3.5, 7), '#3a8fa0')
    for x, y, h in ((-5.5, 5, 4.4), (-8, 9, 6)): pine(x, y, h, '#2f8f98')
    for x, y, a, b, h in ((-3.6, 2.6, 1.6, .8, .55), (4.4, 3.4, 2, 1, .6), (1, 6, 2.6, 1.2, .5)): blob(x, y, 0, a, b, h, M('#f7fbff', .7), .12, 1, x)
    # arvore seca e cerca
    tube((4.6, 4, 0), (4.8, 4, 2.4), .16, '#6b4a6a'); 
    for a, b in (((4.75, 4, 1.7), (5.7, 4, 2.7)), ((4.78, 4, 2.2), (4, 4, 3.1)), ((4.8, 4, 2.4), (5, 4, 3.4)), ((5.3, 4, 2.28), (5.4, 4, 3))): tube(a, b, .07, '#6b4a6a')
    for i in range(7): box(-13+i*1.1, 4.5, 0, .16, .14, 1, '#b56a48', .03)
    for z in (.4, .75): box(-9.7, 4.45, z, 7.2, .08, .12, '#c97d55', .03)
    if 'celeiro' in state: barn_shape(9, 20, 1.15)
    light('SUN', 0, 0, 10, 2.2, '#fff0e0', .15, (5, 6, -4)); light('AREA', 0, -8, 7, 200, '#cfdcff', 8, (0, 2, 0))

def barnext(state=''):
    night = 'noite' in state
    if night: sky('#0d1038', '#3b3f94', 1, '#5a66c8', .22)
    else: sky('#6480cf', '#cfdcff', 1, '#aebff8', .6)
    ground(-30, 30, -14, 40, M('#e8f1ff', .6), .7, .25, 8, flat=(0, 1, 5, 5))
    rock_hills(40, ['#4b5aa8', '#5b6abb'] if night else ['#8fa3dd', '#a3b4e6'], 6, 11)
    for i in range(12):
        x = -20+i*3.6+R.uniform(-1, 1)
        pine(x, 10+R.uniform(0, 8), R.uniform(4, 8), '#1f6e86' if night else '#3a8fa0')
    for x, y, h in ((-6.4, 3, 4.6), (6.6, 2.4, 4), (8.6, 5, 6)): pine(x, y, h, '#238a8a')
    barn_shape(0, 3, 1.05, open=1 if 'aberto' in state else 0)
    for x, y, a, b, h in ((-3.5, 2.4, 1.6, .7, .55), (3.6, 2.3, 1.5, .7, .5), (-6, -1, 2, 1, .5), (6, -.5, 2, 1, .6)): blob(x, y, 0, a, b, h, M('#f7fbff', .7), .12, 1, x)
    cyl(2.35, 2.7, 2.6, .1, .24, M('#ffcf66', .4, 8), n=16); cyl(2.35, 2.7, 2.84, .16, .1, '#3a2a4a', r2=.04)
    light('POINT', 2.35, 2.2, 2.5, 160 if night else 60, '#ffb45a', .15)
    if night: light('SUN', 0, 0, 10, 1.1, '#8fa2ff', .05, (-3, 6, -5)); light('AREA', 6, -6, 6, 150, '#8fa0ff', 5, (0, 2, 1))
    else: light('SUN', 0, 0, 10, 2, '#fff0e0', .15, (4, 6, -4)); light('AREA', 0, -8, 7, 160, '#cfdcff', 8, (0, 2, 0))

def hay(x, y, z, sx, sy, sz, seed=0, n=60, fg=False):
    blob(x, y, z, sx, sy, sz, M('#f2b632', .85, noise_amt=.18, noise_scale=9), .16, 2, seed, fg)
    rr = random.Random(seed)
    for i in range(n):
        a = rr.uniform(0, 6.28); e = rr.uniform(.1, 1.3); p = Vector((x+sx*math.cos(a)*math.cos(e), y+sy*math.sin(a)*math.cos(e), z+sz*math.sin(e)))
        d = Vector((rr.uniform(-1, 1), rr.uniform(-1, 1), rr.uniform(-.2, .7))).normalized()*rr.uniform(.12, .24)
        tube(p-d*.5, p+d*.5, .009, rr.choice(['#ffd95c', '#ffcf45', '#d99a22']), fg)
def bale(x, y, z, rot=0, w=1.1):
    box(x, y, z, w, .62, .55, M('#eeb033', .85, noise_amt=.15, noise_scale=12), .07, (0, 0, rot))
    for k in (-.28, .28): box(x+k*math.cos(rot), y+k*math.sin(rot), z-.005, .05, .64, .565, '#a8552c', .02, (0, 0, rot))
def ladder(x, y, z0, z1, w=.6, col='#ffb52e', fg=False):
    for s in (-1, 1): box(x+s*w/2, y, z0, .08, .08, z1-z0, col, .02, fg=fg)
    z = z0+.25
    while z < z1: tube((x-w/2, y, z), (x+w/2, y, z), .035, col, fg); z += .3
def lantern(x, y, z, p=60, col='#ffa63d'):
    cyl(x, y, z, .11, .05, '#4a3350'); cyl(x, y, z+.05, .085, .2, M('#ffd27a', .3, 9), n=16); cyl(x, y, z+.25, .12, .08, '#4a3350', r2=.04); torus(x, y, z+.38, .07, .012, '#4a3350', (math.pi/2, 0, 0)); light('POINT', x, y-.3, z+.15, p, col, .12)

HX, HY = 1.1, .35      # alcapao
def barnint(state=''):
    sky('#2a1a48', '#2a1a48', .5)
    s = .62
    for x0, x1, y0, y1 in ((-7, HX-s, -6, 3.6), (HX+s, 7, -6, 3.6), (HX-s, HX+s, -6, HY-s), (HX-s, HX+s, HY+s, 3.6)): box((x0+x1)/2, (y0+y1)/2, -.12, x1-x0, y1-y0, .12, M('#a5653a', .8, noise_amt=.12, noise_scale=2), .005)
    for i in range(28): box(-6.8+i*.5, 3.5, 0, .48, .12, 5.2, ['#b06a3c', '#a35f35', '#bb7443'][i*7 % 3], .025)
    for z in (1.5, 3.6): box(0, 3.36, z, 14, .16, .22, '#7a4230', .04)
    for x in (-5, -1.7, 1.7, 5): box(x, 3.2, 0, .3, .3, 5.2, '#8a4c34', .05); box(x+.45, 3.2, 3.05, .16, .16, 1.1, '#8a4c34', .03, (0, .8, 0)); box(x-.45, 3.2, 3.05, .16, .16, 1.1, '#8a4c34', .03, (0, -.8, 0))
    box(0, 1.5, 4.7, 14, .35, .35, '#7a4230', .06)
    # janela
    box(-3.3, 3.42, 2.2, 1.5, .1, 1.2, M('#bcd2ff', .5, 3), 0)
    for a in ((-3.3, 2.12, 1.7, .12), (-3.3, 3.36, 1.7, .12)): box(a[0], 3.33, a[1], a[2], .18, a[3], '#fff1d6', .02)
    for x in (-4.08, -3.3, -2.52): box(x, 3.33, 2.12, .11, .14, 1.36, '#fff1d6', .02)
    hay(-5.4, 2.1, 0, 2.1, 1.4, 1.7, 3, 160); hay(5.6, 2, 0, 2, 1.4, 1.9, 5, 160)
    bale(-2.3, 1.7, 0); bale(-1.75, 2.3, 0, .2); bale(-2.1, 2, .55, -.1); bale(3.4, 2.5, 0, -.15); bale(3.2, 2.6, .55, .1, .9)
    # roda, garfo, barril, escada
    torus(3.9, 3.15, 2.45, .62, .07, '#7a4230', (math.pi/2, 0, 0)); [tube((3.9, 3.15, 2.45), (3.9+.6*math.cos(k*math.pi/4), 3.15, 2.45+.6*math.sin(k*math.pi/4)), .03, '#7a4230') for k in range(8)]
    tube((.55, 3, 0), (.75, 3.2, 1.9), .035, '#d98a4a'); 
    for k in (-.12, 0, .12): tube((.75+k, 3.2, 1.9), (.77+k, 3.22, 2.35), .015, '#8fa0b8')
    cyl(-.6, 2.7, 0, .36, .95, '#b8683a', bevel=.05); [torus(-.6, 2.7, z, .365, .025, '#5a6478') for z in (.2, .75)]
    lantern(-.6, 2.7, .95, 45); lantern(1.7, 2.75, 2.45, 95)
    rr = random.Random(9)
    for i in range(260):
        a = rr.uniform(0, 3.14); x, y = rr.uniform(-6, 6), rr.uniform(-3, 3.1)
        if abs(x-HX) < .7 and abs(y-HY) < .7: continue
        d = Vector((math.cos(a), math.sin(a), 0))*.1; tube((x-d.x, y-d.y, .012), (x+d.x, y+d.y, .012), .008, '#ffcf45')
    if 'coberto' in state: hay(HX, HY, 0, .95, .8, .38, 12, 120)
    if 'fechado' in state or 'coberto' in state: hatch_lid(HX, HY, .0)
    if 'aberto' in state:
        for sx, sy, w, d in ((-1, 0, .06, 1.3), (1, 0, .06, 1.3), (0, 1, 1.3, .06), (0, -1, 1.3, .06)): box(HX+sx*.64, HY+sy*.64, -4, w, d, 3.99, '#8a93a8', 0)
        ladder(HX, HY+.5, -4, .1); light('POINT', HX, HY-.2, -1.4, 160, '#ffd06a', .2); light('AREA', HX, HY, -.4, 130, '#ffd06a', .9, (HX, HY, 4))
        box(HX, HY+.78, .02, 1.3, .12, 1.3, '#8793ab', .04, (-.18, 0, 0)); torus(HX, HY+.62, .75, .13, .03, '#ffc02e', (math.pi/2-.18, 0, 0))
    light('AREA', -3.2, -3, 4.6, 380, '#ffe2c0', 3, (0, 1, .5)); light('AREA', 4, -4, 3.5, 110, '#a884ff', 3, (0, 1, 1)); light('SPOT', -3.3, 3, 3.6, 900, '#cfe0ff', .3, (-.2, -.6, 0), 40)
def hatch_lid(x, y, z):
    box(x, y, z-.02, 1.34, 1.34, .1, '#8793ab', .04); box(x, y, z+.07, 1.12, 1.12, .035, '#a4b0c8', .02)
    for a in (-1, 1):
        for b in (-1, 1): ball(x+a*.58, y+b*.58, z+.085, .045, M('#d6deec', .3, metal=.7))
    tube((x-.2, y-.2, z+.08), (x-.2, y-.2, z+.24), .035, '#ffc02e'); tube((x+.2, y-.2, z+.08), (x+.2, y-.2, z+.24), .035, '#ffc02e'); tube((x-.23, y-.2, z+.24), (x+.23, y-.2, z+.24), .04, '#ffc02e')

def shaft(state=''):
    sky('#1a1430', '#1a1430', .3)
    for i in range(12):
        z = -.95-i; c = '#7f8bb0' if i % 2 else '#7683a8'
        box(0, 1.1, z, 3, .2, .96, c, .04); box(-1.5, 0, z, .2, 2.4, .96, c, .04); box(1.5, 0, z, .2, 2.4, .96, c, .04)
        if i % 3 == 1:
            box(1.36, .4, z+.35, .08, .2, .3, M('#ffd27a', .4, 7), .02); light('POINT', 1.15, .1, z+.5, 26, '#ffb95e', .1)
    for x in (-1.05, 1.1): tube((x, .92, -12), (x, .92, .2), .07, '#e0683c')
    ladder(0, .85, -12, .3, .8)
    box(0, 0, -12.1, 6, 6, .1, '#c98a4a', 0); light('AREA', 0, -.3, -10.9, 420, '#ffcf73', 2, (0, .2, -5)); light('AREA', 0, -1.6, .6, 40, '#a9c4ff', 1.5, (0, .6, -4))
    for i in range(9): blob(R.uniform(-1.2, 1.2), .95, -.4-R.uniform(0, 1), .1, .06, .2, M('#f4f9ff', .7), .1, 1, i)

def shelf(x, y, w, h, items, tag=False):
    c = '#c2703a'
    for s in (-1, 1): box(x+s*w/2, y, 0, .09, .5, h, '#a85a30', .02)
    box(x, y+.24, 0, w, .04, h, '#8c4a34', .01); n = len(items); st = (h-.15)/n
    for i, it in enumerate(items):
        z = .12+i*st; box(x, y, z-.06, w, .52, .07, c, .02); px = x-w/2+.16
        while px < x+w/2-.1:
            if it == 'lata':
                col = R.choice(['#e8483e', '#2fae5a', '#ff9a2e', '#3a7be0', '#b04ad0']); can(px, y-.05, z+.01, col); can(px, y-.05, z+.215, R.choice(['#e8483e', '#2fae5a', '#ff9a2e'])); can(px+.03, y+.12, z+.01, col); px += .175
            elif it == 'arroz': bag(px+.06, y-.05, z+.01, '#fbf6ea', '#3a7be0', 'ARROZ', 1.15); px += .33
            elif it == 'feijao': bag(px+.06, y-.05, z+.01, '#8c4a34', '#ffb52e', 'FEIJÃO', 1.1); px += .32
            elif it == 'macarrao': carton(px+.05, y-.05, z+.01, .2, .38, '#ffd04a', '#e8483e', 'MASSA'); px += .225
            elif it == 'farinha': bag(px+.06, y-.05, z+.01, '#ffffff', '#e8483e', 'FARINHA', 1.1); px += .33
            elif it == 'biscoito': carton(px+.12, y-.05, z+.01, .34, .2, '#ffa62e', '#7a3a24', 'BISCOITO'); carton(px+.12, y-.05, z+.215, .34, .2, '#ff7a9c', '#7a3a24', 'BISCOITO'); px += .37
            elif it == 'agua': bottle(px, y-.08, z+.01, 1.05); bottle(px+.05, y+.1, z+.01, 1.05); px += .15
            elif it == 'choco': choco(px+.1, y-.05, z+.01); choco(px+.1, y-.05, z+.165); px += .33

def lamp(x, y, z, p=130, on=True):
    tube((x, y, z), (x, y, 4), .015, '#3a2a4a'); cyl(x, y, z-.18, .3, .2, '#e0483e', r2=.08); ball(x, y, z-.18, .1, M('#ffe6a6', .4, 12 if on else .1))
    if on: light('SPOT', x, y, z-.25, p*6, '#ffcf8a', .15, (x, y, 0), 130, .9)

def bunker(state=''):
    dark = 'escuro' in state; sky('#1c1838', '#1c1838', .5)
    for i in range(14):
        for j in range(3): box(-10+i*1.7, 2.3, j*1.25, 1.68, .15, 1.23, '#35a7a4' if (i+j) % 2 else '#2f9c9b', .04)
    for i in range(24): box(-10.5+i, 2.2, .02, 1, .05, .2, '#ffc02e' if i % 2 else '#33284a', .01)
    for i in range(15):
        for j in range(5): box(-10.5+i*1.6, 1.5-j*1.6, -.1, 1.59, 1.59, .1, '#7d6fb0' if (i+j) % 2 else '#8779ba', .015)
    box(1, 0, 3.72, 24, 5, .2, '#2b7f86', .02)
    for z, c in ((3.45, '#ff8a3a'), (3.25, '#e0483e')): tube((-11, 2.05, z), (13, 2.05, z), .075, c)
    for i in range(12): torus(-10+i*2, 2.05, 3.45, .09, .03, '#5a6478', (0, math.pi/2, 0))
    shelf(-7.1, 1.75, 2, 2.95, ['farinha', 'macarrao', 'feijao', 'arroz', 'lata', 'lata']); shelf(-4.9, 1.75, 2, 2.95, ['agua', 'lata', 'arroz', 'choco', 'biscoito', 'agua'])
    box(-6, 1.55, 3.02, 1.7, .08, .32, '#33284a', .04); text('COMIDA', -6, 1.49, 3.18, .24, M('#ffd34d', .4, 1.5))
    if 'caixas' not in state:
        box(-8.6, 1.4, 0, .8, .8, .65, '#c98a4a', .03); box(-8.6, 1.4, .65, .6, .6, .5, '#d99a58', .03); text('ARROZ', -8.6, .98, .33, .16, '#7a3a24')
    ladder(-2.7, 1.85, 0, 3.75, .7)
    box(-2.7, 1.5, 3.5, 1.35, 1.35, .16, '#8793ab', .04, fg='tampa'); torus(-2.7, 1.2, 3.46, .16, .035, '#ffc02e', (0, 0, 0), fg='tampa')
    # mesa, radio, calendario
    box(-.9, 1.65, .82, 1.7, .75, .08, '#d9823f', .03); [box(-.9+a*.75, 1.65+b*.28, 0, .09, .09, .82, '#a85a30', .02) for a in (-1, 1) for b in (-1, 1)]
    if 'semradio' not in state: radio3d(-.55, 1.6, .9)
    lantern(-1.45, 1.7, .9, 8)
    box(-.95, 2.18, 1.65, .8, .04, .95, '#ffffff', .02); box(-.95, 2.15, 2.38, .8, .05, .24, '#e8483e', .02); text('DEZEMBRO', -.95, 2.11, 2.5, .1, '#ffffff', ext=.003)
    for i in range(5):
        for j in range(4): box(-1.25+i*.15, 2.15, 1.72+j*.155, .12, .02, .12, '#dfe6f5', .004)
    if 'marcado' in state:
        for a in (.75, -.75): box(-1.25, 2.12, 2.185, .16, .02, .03, '#e8483e', .004, (0, a, 0))
    # cama
    box(2.3, 1.35, .12, 2.5, 1.25, .28, '#a85a30', .04); box(2.3, 1.35, .4, 2.42, 1.2, .24, '#ffffff', .1)
    box(1.05, 1.35, 0, .14, 1.35, 1.35, '#c2703a', .06); box(3.57, 1.35, 0, .12, 1.35, .75, '#c2703a', .05)
    blob(1.5, 1.45, .74, .34, .5, .17, M('#fff3d6', .8), .05, 1.5, 2)
    o = box(2.62, 1.3, .5, 1.8, 1.36, .27, '#e8486a', .11, fg='cobertor'); box(1.8, 1.3, .57, .3, 1.38, .235, '#ffd9e4', .09, fg='cobertor')
    for i in range(4): box(2.2+i*.4, .612, .51, .1, .02, .22, '#ff7a9c', .005, fg='cobertor')
    cyl(2.3, -.3, 0, 1.25, .03, '#e0567a', n=48); cyl(2.3, -.3, .01, .95, .03, '#ffb52e', n=48); cyl(2.3, -.3, .02, .65, .03, '#e0567a', n=48)
    box(3.2, 2.17, 1.75, .8, .05, .62, '#ffd34d', .02); box(3.2, 2.13, 1.8, .68, .04, .52, '#6f4ad6', .01); ball(3.2, 2.1, 2.05, .14, '#ffd34d', (1, .15, 1))
    # tv (so aparece na segunda metade do episodio)
    if 'semtv' in state:
        box(4.5, 1.7, 0, .8, .7, .6, '#c98a4a', .03); box(4.55, 1.7, .6, .6, .55, .45, '#d99a58', .03); text('MANTAS', 4.5, 1.335, .3, .14, '#7a3a24'); box(5.25, 1.7, 0, .55, .6, .45, '#d99a58', .03)
    else:
        box(4.75, 1.7, 0, 1.3, .55, .6, '#8a4fc0', .05); box(4.75, 1.65, .66, 1.36, .16, .86, '#2a1f3d', .05); box(4.75, 1.555, .74, 1.2, .02, .7, M('#1b1530' if 'tv' not in state else '#5ab0ff', .3, 0 if 'tv' not in state else 1.2), .005)
        if 'tv' in state: light('AREA', 4.75, 1.4, 1.1, 40, '#7ac0ff', 1, (2.2, 0, .8))
    # fogao com panelas
    box(6.4, 1.65, 0, 1.05, .75, .98, '#ffffff', .05); box(6.4, 1.26, .18, .82, .04, .5, '#33284a', .03); box(6.4, 1.24, .22, .7, .03, .4, M('#ff8a2e', .4, 2.2), .03); tube((6.05, 1.2, .74), (6.75, 1.2, .74), .025, '#c9d2e4')
    for i in range(4): cyl(6.05+i*.23, 1.27, .84, .05, .05, '#e8483e', rot=(math.pi/2, 0, 0), n=16)
    cyl(6.15, 1.65, 1, .22, .26, '#e8483e'); cyl(6.15, 1.65, 1.26, .23, .04, '#ff7a5c'); ball(6.15, 1.65, 1.33, .045, '#33284a'); cyl(6.68, 1.6, 1, .19, .08, '#33284a'); tube((6.8, 1.5, 1.05), (7.1, 1.25, 1.08), .025, '#33284a')
    # aquecedor
    box(7.65, 1.75, .12, .85, .35, .85, '#ff8a3a', .08); [box(7.65-.27+i*.18, 1.56, .25, .09, .05, .58, M('#ffb52e', .4, 6), .02) for i in range(4)]; [box(7.65+s*.3, 1.75, 0, .1, .3, .14, '#33284a', .02) for s in (-1, 1)]; light('AREA', 7.65, 1.3, .6, 45, '#ff8a3a', .6, (7.65, -2, .4))
    door(9.05, 2.15, 0, 1.05, 2.25, '#6f8ff0', frame='#fff1d6'); box(9.05, 1.93, 1.62, .5, .04, .26, '#ffffff', .03); text('WC', 9.05, 1.9, 1.75, .19, '#e8483e')
    # gerador
    box(10.7, 1.5, .15, 1.35, .85, .85, '#ffc02e', .08); box(10.45, 1.06, .32, .65, .04, .5, '#33284a', .02); [box(10.2+i*.12, 1.03, .36, .05, .03, .42, '#5a6478', .005) for i in range(5)]; cyl(11.05, 1.08, .72, .1, .05, M('#4be07a', .4, 3), rot=(math.pi/2, 0, 0)); torus(11.05, 1.05, .45, .12, .03, '#e8483e', (math.pi/2, 0, 0)); tube((10.9, 1.7, 1), (10.9, 2, 3.4), .07, '#5a6478'); [cyl(10.7+a*.5, 1.2, 0, .13, .08, '#33284a', rot=(math.pi/2, 0, 0)) for a in (-1, 1)]; text('GERADOR', 10.7, 1.06, .9, .1, '#33284a')
    if 'banquete' in state:
        box(-.9, .1, .78, 2.6, .9, .09, '#ffffff', .03, fg='mesa'); box(-.9, -.36, .42, 2.6, .02, .4, '#e8486a', .01, fg='mesa')
        for x, c in ((-1.75, '#fffaf0'), (-1.2, '#7a3a24'), (-.6, '#e0683c'), (0, '#ffd04a')): cyl(x, 0, .87, .23, .025, '#dfe6f5', r2=.25, fg='mesa'); blob(x, 0, .89, .18, .16, .13, c, .1, 2, x, fg='mesa')
        cyl(.3, -.12, .87, .05, .24, M('#6fd0ff', .1, .2), fg='mesa'); [cyl(x, .3, .87, .035, .25, '#fff3d6', fg='mesa') for x in (-1.5, -.3)]; [ball(x, .3, 1.17, .035, M('#ffcf4a', .4, 14), (1, 1, 1.7), fg='mesa') for x in (-1.5, -.3)]
    for x in (-9.3, -7.6, -4.4, -1.8, .6, 3.4, 5.6, 8.2, 10.6): lamp(x, .7, 3.2, 34 if dark else 78)
    if not dark: light('AREA', -5, -5, 4, 560, '#fff0dc', 5, (-5, 1, 1)); light('AREA', 2.5, -5, 4, 560, '#fff0dc', 5, (2.5, 1, 1)); light('AREA', 9, -5, 4, 520, '#fff0dc', 5, (9, 1, 1))
    else: light('AREA', 0, -5, 3.5, 150, '#7c7cff', 6, (0, 1, 1)); light('AREA', 6, -5, 3.5, 120, '#7c7cff', 6, (4, 1, 1))
def radio3d(x, y, z, s=1):
    box(x, y, z, .52*s, .2*s, .32*s, '#e0483e', .04); cyl(x-.12*s, y-.1*s, z+.06*s, .1*s, .03*s, '#33284a', rot=(math.pi/2, 0, 0)); box(x+.13*s, y-.1*s, z+.18*s, .18*s, .02*s, .08*s, M('#ffe6a6', .4, 2), .005); [cyl(x+.08*s+i*.1*s, y-.1*s, z+.07*s, .03*s, .03*s, '#ffd34d', rot=(math.pi/2, 0, 0), n=16) for i in range(2)]; tube((x+.2*s, y, z+.3*s), (x+.36*s, y, z+.72*s), .01*s, '#c9d2e4')

def living(state=''):
    fr = 'frio' in state
    sky('#3a3f94', '#7a86d8', .6)
    W = '#3a8fe0' if not fr else '#5a86c8'
    for i in range(18): box(-6.4+i*.76, 2.6, .9, .75, .12, 3.4, W if i % 2 else shade(W, .94), .02)
    box(0, 2.53, 0, 14, .14, .9, '#ffe3ec' if not fr else '#cfe0f5', .02); box(0, 2.46, .86, 14, .12, .1, '#ffffff', .02); box(0, 2.42, 0, 14, .1, .16, '#ffffff', .02)
    for i in range(16): box(-6.3+i*.85, -1.2, -.1, .84, 7.6, .1, ['#c9688f', '#b95a82', '#d0739a'][i*5 % 3] if not fr else ['#8a7fb8', '#7f75ac'][i % 2], .008)
    # janela
    box(-.2, 2.52, 1.35, 1.9, .06, 1.35, M('#28348c' if not fr else '#9fbcf5', .4, 1.2), 0); ball(.25, 2.47, 2.25, .2, M('#fff6d6', .5, 2), (1, .1, 1)) if not fr else None
    for x in (-1.15, -.2, .75): box(x, 2.44, 1.3, .1, .12, 1.45, '#ffc8e6', .02)
    for z in (1.27, 2.7): box(-.2, 2.44, z, 2, .14, .12, '#ffc8e6', .02)
    for s in (-1, 1): [cyl(-.2+s*(1.02+k*.13), 2.36, .55, .075, 2.4, '#ff4a6e', n=12) for k in range(3)]
    tube((-1.75, 2.36, 2.98), (1.35, 2.36, 2.98), .04, '#ffd34d')
    # sofa
    c = '#ff5238' if not fr else '#c9605f'
    box(1.0, 1.55, .42, 2.9, .4, .85, c, .13); box(1.0, 1.05, .1, 2.6, 1, .42, c, .08); [box(1.0+s*.62, .98, .48, 1.2, .9, .16, shade(c, 1.1), .07) for s in (-1, 1)]; [box(1.0+s*1.45, 1.1, .08, .34, 1.15, .72, shade(c, .94), .1) for s in (-1, 1)]
    box(-.05, 1.28, .62, .5, .2, .42, '#ffc02e', .08, (-.25, .15, 0)); box(2.1, 1.28, .62, .5, .2, .42, '#3a7be0', .08, (-.25, -.15, 0))
    # tv e rack
    box(-3.1, 1.75, 0, 1.9, .6, .55, '#8a4fc0', .05); [box(-3.1+s*.45, 1.43, .1, .8, .03, .36, '#a468da', .02) for s in (-1, 1)]
    box(-3.1, 1.75, .6, 1.8, .16, 1.1, '#2a1f3d', .05); box(-3.1, 1.655, .69, 1.62, .02, .93, M('#1b1530' if fr else '#3a86ff', .3, 0 if fr else .9), .004)
    if not fr: light('AREA', -3.1, 1.4, 1.2, 30, '#7ac0ff', 1.2, (0, -.5, .8))
    # quadro, luminaria, planta, tapete
    box(2.1, 2.47, 1.75, 1, .06, .75, '#ffd34d', .02); box(2.1, 2.43, 1.82, .84, .04, .61, '#b02ae0', .01); ball(2.0, 2.4, 2.12, .15, '#ff5f8a', (1, .1, 1)); ball(2.2, 2.4, 2.12, .15, '#ff5f8a', (1, .1, 1)); 
    tube((3.0, 1.9, 0), (3.0, 1.9, 1.7), .03, '#ffd34d'); cyl(3.0, 1.9, 0, .2, .05, '#ffd34d'); cyl(3.0, 1.9, 1.6, .33, .42, M('#ffb045', .6, 0 if fr else 2.2), r2=.18)
    if not fr: light('POINT', 3.0, 1.6, 1.75, 65, '#ffa63d', .25)
    cyl(-4.7, 2, 0, .24, .42, '#ff8a3a', r2=.3)
    for k in range(9): a = k*.7; tube((-4.7, 2, .4), (-4.7+.42*math.cos(a), 2+.2*math.sin(a), 1.05+.18*(k % 3)), .035, '#2fae5a' if not fr else '#7aa8a0'); ball(-4.7+.42*math.cos(a), 2+.2*math.sin(a), 1.05+.18*(k % 3), .13, '#38c46a' if not fr else '#8fbab0', (1, .5, 1.3))
    cyl(.4, -.1, 0, 1.7, .025, '#ffd34d' if not fr else '#a8aed8', n=56); cyl(.4, -.1, .008, 1.4, .025, '#6f4ad6' if not fr else '#7a7fc0', n=56)
    door(4.45, 2.42, 0, 1.15, 2.3, '#e0483e', open=1 if 'aberta' in state else 0)
    if fr:
        # armario quase vazio, gelo e neve
        box(-3.1, 2.3, 2.25, 1.9, .4, .06, '#c2703a', .02); 
        if 'vazio' not in state: carton(-3.6, 2.25, 2.31, .34, .22, '#ffa62e', '#7a3a24', 'BISCOITO'); carton(-3.15, 2.25, 2.31, .34, .22, '#ffa62e', '#7a3a24', 'BISCOITO'); can(-2.6, 2.25, 2.31, '#ffd04a', 1.25)
        rr = random.Random(4)
        for i in range(46): cyl(-5.8+i*.26, 2.3-rr.uniform(0, .3), 3.95-rr.uniform(.0, .1), .05, rr.uniform(.2, .75), M('#c9ecff', .08), r2=.004, rot=(math.pi, 0, 0), n=8, bevel=0)
        for x, y, a, b, h in ((-5.4, 1.6, 1.2, .8, .5), (4.9, 1, 1.1, .7, .4), (-1.6, 2, .8, .4, .3), (3.4, 2, .6, .4, .25)): blob(x, y, 0, a, b, h, M('#f4f9ff', .7), .12, 1, x)
        snowcap(1.0, 1.55, 1.25, 2.6, .4, .09, 4); snowcap(-3.1, 1.75, 1.68, 1.7, .3, .08, 6)
        light('AREA', -2, -5, 4, 270, '#9fb8ff', 5, (0, 1, 1)); light('AREA', 3, -4, 3.6, 120, '#c9b0ff', 4, (1, 1, 1)); light('AREA', -.2, 2.2, 2, 90, '#bcd4ff', 1.6, (0, -2, .3))
    else: light('AREA', -1.5, -5, 4.2, 330, '#ffd6b8', 5, (0, 1, 1)); light('AREA', 4, -4, 3.6, 130, '#ff9ae0', 4, (1, 1, 1))

def studio(state=''):
    sky('#101a4d', '#101a4d', .5)
    box(0, 3, 0, 14, .2, 6, '#1f4fc0', 0); box(0, 0, -.1, 14, 10, .1, M('#2a2f7a', .15), 0)
    for i in range(9): box(-5.6+i*1.4, 2.85, 0, .1, .1, 5, M('#4ad0ff', .4, 2.5), .02)
    box(1.75, 2.6, 1.15, 2.6, .15, 1.75, '#ffffff', .06); box(1.75, 2.51, 1.23, 2.42, .05, 1.59, M('#2a7fe8', .4, .6), .02)
    for k in range(3):
        a = k*math.pi/3; dx, dz = .55*math.cos(a), .55*math.sin(a); tube((1.75-dx, 2.42, 2.02-dz), (1.75+dx, 2.42, 2.02+dz), .045, M('#ffffff', .4, 1.4))
        for s in (-1, 1):
            for t in (-.6, .6): tube((1.75+s*dx*.62, 2.42, 2.02+s*dz*.62), (1.75+s*dx*.62+s*.2*math.cos(a+t), 2.42, 2.02+s*dz*.62+s*.2*math.sin(a+t)), .035, M('#ffffff', .4, 1.4))
    ball(-3.3, 2.5, 2.1, .75, '#2fae9a', (1, .4, 1)); torus(-3.3, 2.4, 2.1, .95, .04, M('#ffd34d', .4, 1.5), (math.pi/2, .4, 0))
    box(0, -.2, 0, 4.6, .9, .92, '#e8483e', .1, fg='bancada'); box(0, -.25, .92, 4.9, 1.1, .1, '#ffffff', .04, fg='bancada'); box(0, -.67, .3, 2.6, .05, .4, M('#ffffff', .4, .6), .02, fg='bancada'); text('NEVE NEWS', 0, -.71, .5, .3, '#e8483e', fg='bancada')
    for i in range(3): box(-.95+i*.02, -.4, 1.02+i*.01, .42, .3, .01, '#ffffff', 0, (0, 0, i*.1), fg='bancada')
    cyl(1.3, -.35, 1.02, .09, .18, '#ffd34d', fg='bancada')
    light('AREA', -3, -5, 5, 420, '#ffffff', 3, (0, 0, 1.4)); light('AREA', 4, -4, 4, 200, '#8fc0ff', 3, (0, 0, 1.4)); light('AREA', 0, 2, 4.8, 120, '#6fe0ff', 2, (0, 0, 1))

def cutaway(state=''):
    sky('#10143f', '#4a50a8', 1, '#6f7fe0', .35)
    rock_hills(40, ['#3f4c98', '#4d5bab'], 3, 12)
    ground(-30, 30, .02, 40, M('#e8f1ff', .6), .5, .25, 3, flat=(0, 4, 7, 5))
    for i in range(12): pine(-19+i*3.4+R.uniform(-1, 1), 8+R.uniform(0, 8), R.uniform(3.5, 6.5), '#1f6e86')
    pine(-6, 3.4, 4, '#238a8a'); pine(6.4, 3, 4.6, '#238a8a')
    barn_shape(0, 2.4, .8)
    # terra em camadas com recorte
    for z, h, c in ((-1.1, 1.1, '#b5683f'), (-2.6, 1.5, '#9a5438'), (-7.2, 4.6, '#7d4236'), (-12, 4.8, '#633536')):
        if z == -7.2:
            box(-15.33, 2, z, 21, 4, h, c, .02); box(15.33, 2, z, 21, 4, h, c, .02); box(0, 3.7, z, 11, .6, h, '#2f9c9b', 0)
        elif z < -7: box(0, 2, z, 61, 4, h, c, .02)
        else:
            for s in (-1, 1): box(s*15.5, 2, z, 30, 4, h, c, .02)
            box(0, 3.4, z, 1.2, 1, h, '#7683a8', 0)
    for s in (-1, 1): box(s*.56, .3, -2.6, .14, .7, 2.6, '#a4b0c8', .03)
    ladder(0, .9, -6.9, 0, .7); snowcap(-15.6, .3, -.02, 30, .9, .2, 3); snowcap(15.6, .3, -.02, 30, .9, .2, 8)
    for i in range(70):
        x, z = R.uniform(-13, 13), R.uniform(-11.5, -.5)
        if abs(x) < 5.6 and z < -2.4 and z > -7.4 or abs(x) < 1: continue
        ball(x, .02, z, R.uniform(.08, .28), R.choice(['#c98a64', '#8c5a52', '#d9a37a']), (1.3, .4, 1))
    box(0, 1.95, -7.3, 10.2, 4, .14, '#8779ba', .02); box(0, 1.95, -2.68, 10.2, 4, .12, '#ffc02e', .02); [box(s*4.75, 1.98, -7.2, .14, 4, 4.6, '#ffc02e', .02) for s in (-1, 1)]
    import bpy
    def grp(fn, dx, dy, dz):
        b = set(bpy.data.objects); fn(); [setattr(o, 'location', o.location+Vector((dx, dy, dz))) for o in set(bpy.data.objects)-b]
    grp(lambda: shelf(0, 0, 1.8, 2.9, ['farinha', 'arroz', 'choco', 'lata', 'agua']), -3.4, 2.2, -7.15)
    grp(lambda: shelf(0, 0, 1.4, 2.9, ['lata', 'biscoito', 'lata', 'macarrao', 'agua']), -1.6, 2.2, -7.15)
    def bd():
        box(0, 0, .12, 2.5, 1.2, .28, '#a85a30', .04); box(0, 0, .4, 2.42, 1.15, .24, '#ffffff', .1); box(-1.25, 0, 0, .14, 1.3, 1.3, '#c2703a', .06); blob(-.8, 0, .74, .34, .45, .17, '#fff3d6', .05); box(.32, -.05, .5, 1.8, 1.3, .27, '#e8486a', .11, fg='cobertor'); box(-.5, -.05, .57, .3, 1.32, .235, '#ffd9e4', .09, fg='cobertor')
    grp(bd, 2.9, 1.3, -7.15)
    lampz = [(-2.6, 1.2), (2.6, 1.2)]
    for x, y in lampz: cyl(x, y, -3.35, .32, .2, '#e0483e', r2=.08); ball(x, y, -3.35, .11, M('#ffe6a6', .4, 14)); tube((x, y, -3.1), (x, y, -2.6), .015, '#33284a'); light('POINT', x, y-.3, -3.8, 190, '#ffc06a', .2)
    light('SUN', 0, 0, 10, 1.1, '#93a8ff', .06, (3, 6, -5)); light('AREA', 0, -13, -3, 1500, '#cfc4ff', 9, (0, 1, -4))
