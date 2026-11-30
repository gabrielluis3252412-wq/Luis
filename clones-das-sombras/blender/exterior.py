# Vizinhanca vista pelas janelas: casas com telhado de duas aguas, arvores, morros e ceu (dia, tarde, noite).
import bpy
import math, random, bmesh
import kit
from kit import box, cyl, sph, plane, solid, wood, plaster, emissive, V, _obj


def gable(x, y, z, w, d, h, mat, ry=0, over=.25, L=None):
    """telhado de duas aguas (prisma triangular) com beiral; cumeeira ao longo de x"""
    bm = bmesh.new()
    W, D = w / 2 + over, d / 2 + over
    p = [(-W, -D, 0), (W, -D, 0), (W, D, 0), (-W, D, 0), (-W, 0, h), (W, 0, h)]
    vs = [bm.verts.new(q) for q in p]
    for f in ((0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5), (0, 3, 2, 1)):
        bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = _obj('telhado', bm, mat, (x, y, z), ry=ry, smooth=False, L=L)
    md = ob.modifiers.new('sol', 'SOLIDIFY')
    md.thickness = .08
    return ob


def house(x, y0, z, w, d, h, wall, roof, lt, rng, ry=0, floors=2):
    wl = plaster(f'casa_{wall}', wall, rough=.8, bump=.08)
    rf = kit.tiles(f'telha_{roof}', roof, tuple(c * .6 for c in roof), size=.22, rough=.6, plane='XY', offset=.5, var=.12)
    box(x, y0 + h / 2, z, w, h, d, wl, bev=.02, ry=ry)
    gable(x, y0 + h, z, w, d, h * .45, rf, ry=ry)
    night = lt == 'n'
    lit = emissive(f'jan_acesa{int(night)}', (1, .74, .42), 1.6 if night else 0, base=(.95, .72, .45) if night else (.22, .28, .36))
    dark = solid('jan_apagada', (.08, .1, .16) if night else (.22, .28, .36), .15, spec=.8, var=0)
    trim = solid('jan_moldura', (.96, .95, .92), .5)
    c, s = math.cos(ry), math.sin(ry)
    nx = max(1, int(w / 1.6))
    for f in range(floors):
        for i in range(nx):
            u = (i + .5) / nx - .5
            lx, lz = u * w, d / 2 + .02
            wx, wz = x + lx * c + lz * s, z - lx * s + lz * c
            m = lit if (night and rng.random() < .55) else dark
            box(wx, y0 + 1.3 + f * h / floors * .95, wz, .8, .95, .05, m, bev=0, ry=ry)
            box(wx, y0 + .78 + f * h / floors * .95, wz + .02 * c, 1.0, .07, .14, trim, ry=ry)
    return


def tree(x, y0, z, s, lt, rng, kind='round'):
    trunk = wood('tronco', (.42, .3, .2), (.28, .19, .12), rough=.85, coat=0, axis='Y')
    night = lt == 'n'
    cols = [(.16, .4, .15), (.22, .48, .18), (.13, .33, .14)] if not night else [(.04, .07, .06), (.05, .09, .07), (.03, .06, .05)]
    lf = solid(f'copa{rng.randint(0, 2)}{int(night)}', cols[rng.randint(0, 2)], .75, var=.25, bump=.6, bscale=14)
    cyl(x, y0 + 1.4 * s, z, .1 * s, .17 * s, 2.8 * s, trunk, seg=12)
    if kind == 'pine':
        for k in range(4):
            kit.cyl(x, y0 + (2.2 + k * .9) * s, z, .05 * s, (1.3 - k * .27) * s, 1.4 * s, lf, seg=14)
        return
    for k in range(20):
        a = k * 2.4
        r = rng.uniform(.2, 1.0)
        sph(x + math.cos(a) * 1.1 * s * r, y0 + 3.2 * s + rng.uniform(-.7, .9) * s, z + math.sin(a) * .9 * s * r, rng.uniform(.45, .78) * s, lf, seg=14)


def sky_for(lt, to_sun):
    if lt == 'd':
        kit.world_sky(to_sun, strength=1.0)
    elif lt == 'e':
        kit.world_sky(to_sun, strength=.85, air=1.8, dust=2.6)
    else:
        kit.world_night(strength=1.0)


def bairro(lt, rng, y0=0., zmin=-9., side=0., low=False):
    """terreno + casas + arvores + morros atras da parede do fundo (z < zmin)"""
    night = lt == 'n'
    grass = solid(f'grama{int(night)}', (.22, .42, .15) if not night else (.04, .07, .05), .9, var=.15, bump=.4, bscale=25)
    plane(side, y0 - .01, zmin - 30, 90, 60, grass, name='terreno')
    street = solid('asfalto', (.16, .16, .18) if not night else (.05, .05, .07), .8, var=.1, bump=.2, bscale=60)
    plane(side, y0, zmin - 9, 90, 5, street, name='rua')
    cols = [(.95, .78, .6), (.62, .76, .92), (.96, .66, .55), (.85, .9, .7), (.98, .88, .55), (.8, .7, .9)]
    roofs = [(.62, .25, .2), (.35, .38, .55), (.55, .3, .22), (.3, .45, .4)]
    k = 0
    for row, zz in enumerate((zmin - 4.5, zmin - 15)):
        x = side - 22 + rng.uniform(-2, 2)
        while x < side + 22:
            w = rng.uniform(5, 7.5)
            fl = 1 if low else 2
            h = rng.uniform(2.8, 3.4) if low else rng.uniform(3.8, 5.6)
            house(x + w / 2, y0, zz - rng.uniform(0, 2) - row, w, 5, h, cols[k % len(cols)], roofs[k % len(roofs)], lt, rng, ry=0, floors=fl)
            k += 1
            x += w + rng.uniform(1.5, 4)
            if rng.random() < .7:
                tree(x - 1.2, y0, zz + rng.uniform(1, 3), rng.uniform(.9, 1.4), lt, rng, 'pine' if rng.random() < .25 else 'round')
    for i in range(10):
        tree(side - 20 + i * 4.4 + rng.uniform(-1, 1), y0, zmin - rng.uniform(.5, 2.5), rng.uniform(1.0, 1.5), lt, rng)
    far = solid(f'mata_longe{int(night)}', (.2, .36, .22) if not night else (.03, .05, .06), .9, var=.15)
    for i in range(40):
        sph(side - 50 + i * 2.6 + rng.uniform(-.8, .8), y0 + rng.uniform(1.5, 3.2), zmin - 40 + rng.uniform(-2, 2), rng.uniform(1.8, 3.0), far, seg=12)
    hill = solid(f'morro{int(night)}', (.3, .45, .26) if not night else (.03, .04, .07), .95, var=.1)
    for x, r in ((-30, 22), (8, 26), (40, 20)):
        sph(side + x, y0 - r * .78, zmin - 75, r, hill, seg=24)
    if night:  # postes acesos na rua
        for i in range(6):
            px = side - 15 + i * 6
            cyl(px, y0 + 2, zmin - 7, .05, .07, 4, solid('poste', (.1, .1, .12), .4))
            sph(px, y0 + 4, zmin - 7, .14, emissive('luz_poste', (1, .8, .5), 12))
            kit.point_light((px, y0 + 3.9, zmin - 7), (1, .75, .45), 120, radius=.15)
