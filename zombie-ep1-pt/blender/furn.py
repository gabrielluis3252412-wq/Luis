# Moveis e objetos extras para os interiores
import math
from blib import *

def P_(x, y, rot):
    c, s = math.cos(rot), math.sin(rot)
    return lambda dx, dy, dz: (x + dx * c - dy * s, y + dx * s + dy * c, dz)

def bed(x, y, rot=0, w=1.6, L=2.1, sheet=(.75, .75, .78), blanket=(.2, .3, .5), messy=True, kid=False):
    P = P_(x, y, rot); MM = M()
    if kid: w, L = 1.0, 1.9
    box(P(0, 0, .2), (w + .08, L + .08, .3), MM['wooddark'], .02, (0, 0, rot), 'bframe')
    box(P(0, L / 2 + .02, .55), (w + .1, .07, 1.0), MM['wooddark'], .02, (0, 0, rot), 'hboard')
    box(P(0, 0, .43), (w, L, .2), mat('mattress', sheet, .9, var=.08, scale=20, bump=.1), .06, (0, 0, rot), 'matt')
    bl = box(P(0, -.25, .55), (w + .12, L * .72, .07), mat('blank%.2f' % blanket[0], blanket, .95, var=.25, scale=25, bump=.3, kind='stripes' if kid else None, col2=tuple(c * .7 for c in blanket)), .03, (0, 0, rot), 'blanket')
    sb = bl.modifiers.new('s', 'SUBSURF'); sb.levels = 3; sb.render_levels = 3; sb.subdivision_type = 'SIMPLE'
    if messy: displace(bl, .07, .5)
    for k in ((-1, 1) if not kid else (0,)):
        p = box(P(k * w * .25, L / 2 - .3, .6), (w * .4 if not kid else .6, .4, .14), mat('pillow', (.85, .85, .88), .9, var=.05, bump=.05), .06, (0, 0, rot + (.08 * k if messy else 0)), 'pillow')
        sb = p.modifiers.new('s', 'SUBSURF'); sb.levels = 2; sb.render_levels = 2

def nightstand(x, y, rot=0):
    P = P_(x, y, rot); MM = M()
    box(P(0, 0, .3), (.5, .42, .6), MM['wood'], .015, (0, 0, rot), 'ns')
    box(P(0, -.215, .4), (.42, .01, .14), MM['wooddark'], .005, (0, 0, rot), 'nsd'); sph(P(0, -.23, .4), .015, MM['chrome'])

def dresser(x, y, rot=0, w=1.2):
    P = P_(x, y, rot); MM = M()
    box(P(0, 0, .45), (w, .5, .9), MM['wood'], .015, (0, 0, rot), 'dr')
    for k in range(3):
        box(P(0, -.255, .17 + k * .28), (w - .1, .01, .22), MM['wooddark'], .005, (0, 0, rot), 'drw')
        for sx in (-.25, .25): sph(P(sx * w, -.27, .17 + k * .28), .018, MM['chrome'])

def clock_wall(x, y, z, axis='y'):
    MM = M(); r = (math.pi / 2, 0, 0) if axis == 'y' else (0, math.pi / 2, 0)
    cyl((x, y, z), .17, .04, MM['black'], 32, rot=r); cyl((x, y - .021 if axis == 'y' else y, z) if axis == 'y' else (x + .021, y, z), .15, .01, mat('cface', (.9, .88, .82), .5, var=.05, bump=0), 32, rot=r)

def lantern(x, y, z, on=True, w=25):
    MM = M()
    cyl((x, y, z + .03), .07, .06, mat('lantb', (.1, .25, .12), .5, var=.1, bump=0), 16)
    cyl((x, y, z + .14), .055, .16, emat('langlow', (1, .72, .4), 6 if on else 0), 16)
    cyl((x, y, z + .25), .07, .05, mat('lantb', (.1, .25, .12), .5), 16)
    if on: point((x, y, z + .15), w, (1, .62, .32), .05, 'lantern')

def tv(x, y, z, axis='y', w=1.3):
    MM = M()
    box((x, y, z), (w, .06, w * .58) if axis == 'y' else (.06, w, w * .58), mat('tvb', (.01, .01, .012), .15, var=0, bump=0), .01, name='tv')

def fridge(x, y, rot=0, open_=False):
    P = P_(x, y, rot); MM = M(); fm = mat('fridge', (.78, .78, .76), .3, metal=.5, var=.05, bump=.02)
    box(P(0, 0, .9), (.8, .72, 1.8), fm, .03, (0, 0, rot), 'fridge')
    if not open_:
        box(P(0, -.37, 1.25), (.78, .04, 1.05), fm, .02, (0, 0, rot), 'fdoor'); box(P(0, -.37, .35), (.78, .04, .62), fm, .02, (0, 0, rot), 'fdoor2')
        box(P(.3, -.42, 1.1), (.03, .04, .5), MM['chrome'], .01, (0, 0, rot), 'fh')
    else:
        box(P(0, -.32, 1.25), (.7, .02, 1.0), MM['black'], 0, (0, 0, rot), 'fin')
        box(P(0, -.3, 1.25), (.68, .01, .98), mat('fridgein', (.9, .9, .88), .4, var=.02, bump=0), 0, (0, 0, rot), 'fin2')
        for k in range(3): box(P(0, -.42, .9 + k * .3), (.66, .2, .01), glass('fglass'), 0, (0, 0, rot), 'shelf')
        dd = box(P(-.39 - .36 * math.cos(1.3), -.36 - .36 * math.sin(1.3), 1.25), (.78, .05, 1.0), fm, .02, (0, 0, rot + 1.3 + math.pi), 'fdoor')
        box(P(0, -.37, .35), (.78, .04, .62), fm, .02, (0, 0, rot), 'fdoor2')
        # comida e garrafas
        for k in range(5):
            box(P(-.25 + k * .12, -.45, .93 + (k % 2) * .3), (.09, .09, .14), mat('food%d' % k, [(.8, .2, .1), (.9, .8, .3), (.2, .5, .8), (.3, .6, .2), (.9, .9, .9)][k], .5, var=.2, bump=0), .01, (0, 0, rot))
        for k in range(4): cyl(P(-.25 + k * .15, -.47, 1.32), .035, .25, glass('bottlew', (.6, .8, .95)), 12)
        point(P(0, -.45, 1.55), 30, (.85, .92, 1), .1, 'fridgelight')

def counter(x, y, w, rot=0, top=(.25, .24, .23), body=(.85, .83, .78), upper=True, sink=False, stove=False):
    P = P_(x, y, rot); MM = M(); bm = mat('cab%.2f' % body[0], body, .55, var=.06, bump=.02); tm = mat('ctop%.2f' % top[0], top, .25, var=.4, scale=8, bump=.05)
    box(P(0, 0, .44), (w, .6, .88), bm, .01, (0, 0, rot), 'cab'); box(P(0, -.02, .9), (w + .04, .66, .04), tm, .005, (0, 0, rot), 'ctop')
    n = int(w / .6)
    for k in range(n):
        box(P(-w / 2 + .3 + k * .6, -.305, .45), (.56, .01, .76), bm, .005, (0, 0, rot), 'cdoor'); box(P(-w / 2 + .5 + k * .6, -.32, .7), (.12, .02, .02), MM['chrome'], .005, (0, 0, rot), 'ch')
        if upper:
            box(P(-w / 2 + .3 + k * .6, .15, 1.85), (.58, .35, .7), bm, .01, (0, 0, rot), 'ucab')
    if sink:
        box(P(0, 0, .9), (.6, .4, .03), MM['chrome'], .01, (0, 0, rot), 'sink'); cyl(P(0, .22, 1.05), .015, .3, MM['chrome'], 8)
    if stove:
        for dx in (-.15, .15):
            for dy in (-.12, .12): cyl(P(w / 2 - .4 + dx, dy, .925), .09, .01, MM['black'], 20)

def shower(x, y, w=1.0, d=1.0):
    MM = M(); tile = mat('btile', (.82, .84, .84), .25, kind='tile', var=.08, scale=1.4, bump=.15)
    box((x, y, .05), (w, d, .1), mat('stray', (.9, .9, .9), .3, var=.03, bump=0), .02)
    for sx in (-1,):
        box((x + sx * w / 2, y, 1.1), (.02, d, 2.0), glass('sglass', (.9, .93, .95), rough=.08), 0)
    box((x, y - d / 2, 1.1), (w, .02, 2.0), glass('sglass', (.9, .93, .95), rough=.08), 0)
    box((x, y + d / 2 - .04, 2.0), (.04, .25, .04), MM['chrome'], .01); cyl((x, y + d / 2 - .18, 1.95), .1, .02, MM['chrome'], 20)
    for k in range(2): cyl((x - .15 + k * .3, y + d / 2 - .05, 1.1), .03, .05, MM['chrome'], 12, rot=(math.pi / 2, 0, 0))

def toilet(x, y, rot=0):
    P = P_(x, y, rot); pm = mat('porc', (.92, .92, .9), .15, var=.02, bump=0)
    cyl(P(0, 0, .2), .2, .4, pm, 24, r2=.15); box(P(0, .25, .55), (.42, .18, .35), pm, .04, (0, 0, rot))
    cyl(P(0, -.03, .41), .22, .04, pm, 24)

def bsink(x, y, z=.85, rot=0):
    P = P_(x, y, rot); pm = mat('porc', (.92, .92, .9), .15); MM = M()
    box(P(0, 0, z / 2), (.7, .45, z), MM['wood'], .01, (0, 0, rot)); box(P(0, 0, z + .03), (.6, .4, .06), pm, .03, (0, 0, rot))
    cyl(P(0, .15, z + .15), .015, .2, MM['chrome'], 8)
    box(P(0, .24, z + .65), (.6, .02, .8), mat('mirror', (.9, .92, .95), .02, metal=1, var=0, bump=0), 0, (0, 0, rot))

def towel(x, y, z, col=(.9, .5, .4), axis='y'):
    t = box((x, y, z), (.5, .03, .6) if axis == 'y' else (.03, .5, .6), mat('towel%.1f' % col[0], col, .98, var=.2, scale=40, bump=.4), .02)
    return t

def toys(cx, cy, n=8):
    for k in range(n):
        c = [(.9, .2, .2), (.2, .5, .9), (.95, .8, .2), (.3, .8, .3)][k % 4]
        box((cx + R.uniform(-.8, .8), cy + R.uniform(-.6, .6), .06), (.12, .12, .12), mat('toy%d' % (k % 4), c, .4, var=.1, bump=0), .01, (0, 0, R.uniform(0, 3)))
    # urso de pelucia
    fm = mat('teddy', (.45, .28, .14), 1, var=.2, scale=40, bump=.5)
    sph((cx + .3, cy - .2, .15), .14, fm, 2, (1, .9, 1.1)); sph((cx + .3, cy - .2, .36), .1, fm, 2)
    for sx in (-1, 1): sph((cx + .3 + sx * .07, cy - .2, .44), .035, fm, 1)

def ceiling_lamp(x, y, h):
    cyl((x, y, h - .05), .2, .08, mat('clamp', (.9, .88, .85), .3, var=.02, bump=0), 24, r2=.25)

def switch(x, y, z, axis='y'):
    box((x, y, z), (.08, .015, .12) if axis == 'y' else (.015, .08, .12), mat('sw', (.9, .9, .88), .4, var=.02, bump=0), .005)

def backpack(loc, rot=0, col=(.2, .25, .15), fallen=True, openb=False):
    P = P_(loc[0], loc[1], rot); bm = mat('bp%.2f' % col[0], col, .85, var=.25, scale=30, bump=.4)
    if fallen:
        b = box(P(0, 0, .14), (.48, .32, .26), bm, .08, (0, 0, rot), 'bp')
        box(P(0, -.18, .1), (.3, .06, .16), bm, .03, (0, 0, rot), 'bpp')
        if openb: box(P(0, 0, .27), (.3, .2, .01), M()['black'], 0, (0, 0, rot))
    else:
        b = box(P(0, 0, .25), (.34, .22, .5), bm, .08, (0, 0, rot), 'bp')
    displace(b, .03, .3)
