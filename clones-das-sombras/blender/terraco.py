# TERRACO + CIDADE. A camera dos planos do terraco e ao vivo (orbitas, grua), entao o cenario vira 3 imagens por luz:
#   ter_<v>_cid.png  panorama equirretangular da cidade visto do centro do terraco (ceu transparente: o ceu
#                    animado continua desenhado ao vivo atras);
#   ter_<v>_piso.png luz que chega no piso do terraco (vista de cima, material branco) -> o piso e o parapeito sao
#                    desenhados em 3D (WebGL) com a textura de ladrilhos no proprio video, iluminados por este mapa;
#   ter_<v>_mur.png  luz na face interna do parapeito (panorama baixo, material branco).
# v = n (noite, hr 0), e (fim de tarde, hr .5, sol baixo atras do terraco), d (dia, hr .8).
import bpy
import math, random, os, sys, bmesh
import bpy
import kit
from kit import box, cyl, sph, lathe, plane, solid, emissive, V, NT, _in, _out

PI = math.pi
R_ROOF, R_OUT, H_PAR, GROUND = 9.0, 9.3, .7, -90.0


def to_sun(az, el):
    return (math.sin(az) * math.cos(el), math.sin(el), -math.cos(az) * math.cos(el))


SUNS = {'n': (to_sun(-.35, .42), (.5, .62, 1.0), .35), 'e': (to_sun(2.9, .05), (1, .5, .25), 4.5), 'd': (to_sun(-.1, .32), (1, .93, .82), 5.0)}
HAZE = {'n': ((.05, .06, .16), 380.), 'e': ((.95, .55, .42), 520.), 'd': ((.62, .74, .9), 650.)}


def haze(t, shader_out, v):
    """neblina por distancia no proprio material (perspectiva atmosferica)"""
    col, D = HAZE[v]
    cd = t.n('ShaderNodeCameraData')
    f = t.math('SUBTRACT', 1, t.math('EXPONENT', t.math('DIVIDE', t.math('MULTIPLY', _out(cd, 'View Distance'), -1), D)))
    f = t.math('MULTIPLY', f, .85)
    em = t.n('ShaderNodeEmission')
    _in(em, 'Color').default_value = (*col, 1)
    _in(em, 'Strength').default_value = .4 if v == 'n' else 1.0
    mx = t.n('ShaderNodeMixShader')
    t.link(f, mx.inputs[0])
    t.link(shader_out, mx.inputs[1])
    t.link(_out(em, 'Emission'), mx.inputs[2])
    t.link(mx.outputs[0], _in(t.out, 'Surface'))


def facade_mat(name, v, palette, lit_p, cell=(2.6, 3.2), win=(.5, .52), glass=False):
    """fachada com grade de janelas (acesas ao acaso por janela e por predio)"""
    if name in kit._M:
        return kit._M[name]
    m = kit._new(name)
    t = NT(m)
    co = t.coord('Object')
    p = t.sep(co)
    geo = t.n('ShaderNodeNewGeometry')
    nx = t.sep(_out(geo, 'Normal'))[0]
    side = t.math('GREATER_THAN', t.math('ABSOLUTE', nx), .5)
    mh = t.n('ShaderNodeMix', data_type='FLOAT')
    t.link(side, _in(mh, 'Factor'))
    t.link(p[0], mh.inputs[2])
    t.link(p[1], mh.inputs[3])
    u = mh.outputs[0]
    cu = t.math('DIVIDE', u, cell[0])
    cv = t.math('DIVIDE', p[2], cell[1])
    fu = t.math('FRACT', cu)
    fv = t.math('FRACT', cv)
    inx = t.math('LESS_THAN', t.math('ABSOLUTE', t.math('SUBTRACT', fu, .5)), win[0] / 2)
    iny = t.math('LESS_THAN', t.math('ABSOLUTE', t.math('SUBTRACT', fv, .45)), win[1] / 2)
    wmask = t.math('MULTIPLY', inx, iny)
    # sem janelas no topo (laje) nem nas faces horizontais
    nz = t.sep(_out(geo, 'Normal'))[2]
    wmask = t.math('MULTIPLY', wmask, t.math('LESS_THAN', t.math('ABSOLUTE', nz), .5))
    oi = t.n('ShaderNodeObjectInfo')
    wn = t.n('ShaderNodeTexWhiteNoise', noise_dimensions='4D')
    t.link(t.comb(t.math('FLOOR', cu), t.math('FLOOR', cv), t.math('MULTIPLY', side, 7.0)), _in(wn, 'Vector'))
    t.link(t.math('MULTIPLY', _out(oi, 'Random'), 100), _in(wn, 'W'))
    r = _out(wn, 'Value')
    on = t.math('LESS_THAN', r, t.math('MULTIPLY_ADD', _out(oi, 'Random'), lit_p * .8, lit_p * .6))
    lit = t.math('MULTIPLY', wmask, on)
    n = len(palette)
    dk = .45 if v == 'n' else 1.0
    base = t.ramp(_out(oi, 'Random'), [(i / n, tuple(c * dk for c in palette[i])) for i in range(n)], 'CONSTANT')
    glass_c = (.05, .07, .1) if v != 'd' else (.32, .42, .55)
    c = t.mix(wmask, base, glass_c)
    t.set('Base Color', c)
    t.set('Roughness', t.math('MULTIPLY_ADD', wmask, -.6, .75))
    t.set('Specular IOR Level', t.math('MULTIPLY_ADD', wmask, .5, .4))
    wc = t.ramp(_out(wn, 'Color') if False else r, [(0, (1, .72, .38)), (.55, (1, .86, .6)), (.85, (.75, .85, 1))])
    t.set('Emission Color', wc)
    wn2 = t.n('ShaderNodeTexWhiteNoise', noise_dimensions='4D')
    t.link(t.comb(t.math('FLOOR', cu), t.math('FLOOR', cv), 3.0), _in(wn2, 'Vector'))
    t.link(t.math('MULTIPLY', _out(oi, 'Random'), 37), _in(wn2, 'W'))
    bri = t.math('MULTIPLY_ADD', _out(wn2, 'Value'), 1.3, .25)
    t.set('Emission Strength', t.math('MULTIPLY', t.math('MULTIPLY', lit, bri), 1.7 if v == 'n' else (1.0 if v == 'e' else 0)))
    haze(t, _out(t.bsdf, 'BSDF'), v)
    return m


def hazed(name, col, v, rough=.7, emit=None, estr=0):
    if name in kit._M:
        return kit._M[name]
    m = kit._new(name)
    t = NT(m)
    t.set('Base Color', col)
    t.set('Roughness', rough)
    if emit:
        t.set('Emission Color', emit)
        t.set('Emission Strength', estr)
    haze(t, _out(t.bsdf, 'BSDF'), v)
    return m


def city(v, rng):
    pal = [(.55, .52, .5), (.62, .4, .32), (.78, .72, .62), (.35, .4, .48), (.7, .62, .55), (.45, .36, .34), (.85, .8, .72), (.3, .34, .4)]
    fac = facade_mat(f'fachada_{v}', v, pal, .2 if v == 'n' else (.14 if v == 'e' else 0))
    roof = hazed(f'laje_{v}', (.32, .32, .34), v, .85)
    tank = hazed(f'caixa_agua_{v}', (.5, .42, .35), v, .7)
    red = hazed(f'luz_vermelha_{v}', (1, .1, .1), v, .5, emit=(1, .08, .05), estr=12 if v != 'd' else 0)
    street = hazed(f'rua_{v}', (.09, .09, .1), v, .9)
    lamp = hazed(f'iluminacao_{v}', (1, .6, .3), v, .5, emit=(1, .48, .16), estr=2.2 if v == 'n' else (1.0 if v == 'e' else 0))
    neon_cols = [(1, .2, .6), (.2, .85, 1), (1, .8, .2), (.6, .3, 1), (.3, 1, .5)]
    plane(0, GROUND, 0, 1400, 1400, street, name='chao_cidade')
    B = 34.0
    # ruas: faixas de luz dos postes entre as quadras (vistas de cima parecem rios de luz)
    for i in range(-14, 14):
        c0 = (i + .5) * B
        for (x, z, w, d) in ((c0, 0, .6, 1000), (0, c0, 1000, .6)):
            box(x, GROUND + .05, z, w, .1, d, lamp, bev=0, name='rua_luz')
    n = 0
    for i in range(-13, 14):
        for j in range(-13, 14):
            cx, cz = i * B, j * B
            d = math.hypot(cx, cz)
            if d < 30 or d > 430:
                continue
            ang = math.atan2(cx, -cz)  # 0 = frente da camera padrao (-z)
            downtown = math.exp(-((ang) ** 2) / (2 * .55 ** 2)) * (1 if d > 70 else 0)
            for k in range(rng.randint(1, 3) if d < 260 else rng.randint(1, 2)):
                w = rng.uniform(9, 16)
                dd = rng.uniform(9, 16)
                x = cx + rng.uniform(-6, 6)
                z = cz + rng.uniform(-6, 6)
                if math.hypot(x, z) < 26:
                    continue
                if d < 120:      # vizinhos: bem abaixo do terraco (vistos de cima)
                    h = rng.uniform(15, 50)
                elif d < 260:    # meio: abaixo do horizonte
                    h = rng.uniform(30, 82)
                else:            # centro da cidade ao longe: silhueta baixa no horizonte, ceu livre acima
                    h = rng.uniform(45, 100) * (1 + .5 * downtown * rng.uniform(.5, 1))
                y0 = GROUND
                box(x, y0 + h / 2, z, w, h, dd, fac, bev=0, name='predio')
                n += 1
                top = y0 + h
                # recuo (escalonado) nos altos
                if h > 60 and rng.random() < .6:
                    h2 = h * rng.uniform(.18, .35)
                    box(x, top + h2 / 2, z, w * .7, h2, dd * .7, fac, bev=0, name='predio')
                    top += h2
                box(x, top + .15, z, w * (.7 if h > 60 else 1) + .3, .3, dd * (.7 if h > 60 else 1) + .3, roof, bev=0)
                if rng.random() < .45:
                    cyl(x + rng.uniform(-2, 2), top + 1.6, z + rng.uniform(-2, 2), 1.3, 1.3, 2.6, tank, seg=16, bev=0)
                    cyl(x, top + 3.3, z, .05, 1.4, .8, tank, seg=16, bev=0) if False else None
                if h > 45 and rng.random() < .7:
                    cyl(x, top + 4, z, .12, .12, 8, roof, seg=8, bev=0)
                    sph(x, top + 8.2, z, .45, red, seg=10)
                if v != 'd' and rng.random() < .16 and d < 260:
                    col = neon_cols[rng.randint(0, 4)]
                    nm = hazed(f'neon_{v}_{col}', col, v, .4, emit=col, estr=6 if v == 'n' else 3)
                    hh = rng.uniform(2.5, 5)
                    yy = y0 + h * rng.uniform(.55, .9)
                    if abs(z) > abs(x):
                        box(x, yy, z + math.copysign(dd / 2 + .15, -z), w * .6, hh, .2, nm, bev=0)
                    else:
                        box(x + math.copysign(w / 2 + .15, -x), yy, z, .2, hh, dd * .6, nm, bev=0)
    # marcos: torre de TV ao fundo e arranha-ceu com coroa iluminada
    tw = hazed(f'torre_{v}', (.75, .75, .78), v, .4)
    for (x, z, s) in ((-90, -420, 1.25),):
        cyl(x, GROUND + 80 * s, z, 2.2, 5.5, 160 * s, tw, seg=24, bev=0)
        sph(x, GROUND + 150 * s, z, 9, hazed(f'esfera_{v}', (.85, .8, .7), v, .3, emit=(1, .8, .55), estr=3 if v != 'd' else 0), seg=32)
        cyl(x, GROUND + 175 * s, z, .4, .8, 40, tw, seg=12, bev=0)
        sph(x, GROUND + 196 * s, z, 1.0, red, seg=12)
    crown = hazed(f'coroa_{v}', (.95, .9, .8), v, .3, emit=(1, .85, .6), estr=5 if v != 'd' else .0)
    box(110, GROUND + 90, -380, 34, 180, 34, fac, bev=0, name='arranhaceu')
    box(110, GROUND + 182, -380, 28, 4, 28, crown, bev=0)
    box(110, GROUND + 188, -380, 20, 8, 20, fac, bev=0)
    cyl(110, GROUND + 200, -380, .3, .3, 16, roof, seg=8, bev=0)
    sph(110, GROUND + 208.5, -380, .9, red, seg=10)
    print(f'[cidade] {n} predios')


def roof_geo(v, white=False):
    """terraco: piso (disco), parapeito (anel) com capa, torre (cilindro) e varal de luzes em postes"""
    conc = solid('concreto_ter', (.55, .54, .52), .9) if not white else None
    m = conc
    bm = bmesh.new()
    bmesh.ops.create_circle(bm, cap_ends=True, segments=128, radius=R_ROOF + .05)
    ob = kit._obj('piso_ter', bm, m, (0, 0, 0), smooth=False)
    ob['ter'] = 'piso'
    # parapeito: anel entre R_ROOF e R_OUT, altura H_PAR
    bm = bmesh.new()
    seg = 128
    rings = []
    for (r, y) in ((R_ROOF, 0), (R_ROOF, H_PAR), (R_OUT, H_PAR), (R_OUT, -40)):
        rings.append([bm.verts.new((math.cos(i / seg * 2 * PI) * r, math.sin(i / seg * 2 * PI) * r, y)) for i in range(seg)])
    for a in range(3):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((rings[a][i], rings[a][j], rings[a + 1][j], rings[a + 1][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = kit._obj('parapeito', bm, m, (0, 0, 0), smooth=True, sharp=45)
    ob['ter'] = 'mur'
    return ob


LIGHTS = []  # posicoes das lampadinhas do varal (coords sets.js), exportadas para o video


def string_lights(v):
    """varal de luzes em postes junto ao parapeito (so a noite e no fim de tarde)"""
    LIGHTS.clear()
    npost = 12
    posts = []
    for i in range(npost):
        a = i / npost * 2 * PI + .13
        posts.append((math.cos(a) * (R_ROOF - .15), math.sin(a) * (R_ROOF - .15)))
    for i in range(npost):
        x0, z0 = posts[i]
        x1, z1 = posts[(i + 1) % npost]
        for k in range(1, 8):
            s = k / 8
            x, z = x0 + (x1 - x0) * s, z0 + (z1 - z0) * s
            y = 2.3 - .45 * math.sin(PI * s)
            LIGHTS.append((round(x, 3), round(y, 3), round(z, 3)))
            if v != 'd' and k % 2 == 0:
                kit.point_light((x, y, z), (1, .72, .4), 7 if v == 'n' else 3, radius=.05)
    return posts


def build(v='n', seed=17, part='cid'):
    rng = random.Random(seed)
    kit.reset()
    kit.MOOD[0] = {'n': 'noite', 'e': 'tarde', 'd': 'dia'}[v]
    sc = bpy.context.scene
    ts, scol, sstr = SUNS[v]
    if v == 'n':
        kit.world_night(strength=.55)
    elif v == 'e':
        kit.world_sky(ts, strength=1.0, air=1.8, dust=2.6)
    else:
        kit.world_sky(ts, strength=1.0)
    kit.sun(ts, scol, sstr, angle=1.0)
    if part == 'cid':
        city(v, rng)
    else:
        roof_geo(v)
        posts = string_lights(v)
        # cidade simplificada em volta so para rebater luz/fazer sombra no piso (sem detalhes)
        city(v, rng)
    return sc


def pano_camera(y, lat0, lat1, res_w):
    cd = bpy.data.cameras.new('pano')
    cd.type = 'PANO'
    cd.panorama_type = 'EQUIRECTANGULAR'
    cd.latitude_min, cd.latitude_max = math.radians(lat0), math.radians(lat1)
    cd.longitude_min, cd.longitude_max = -PI, PI
    cd.clip_start, cd.clip_end = .05, 3000
    ob = bpy.data.objects.new('pano', cd)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = V(0, y, 0)
    # camera olhando para o horizonte (-z do sets.js): longitude 0 = frente
    ob.rotation_euler = (PI / 2, 0, 0)
    sc = bpy.context.scene
    sc.camera = ob
    sc.render.resolution_x = res_w
    sc.render.resolution_y = int(round(res_w * (lat1 - lat0) / 360))
    return ob


def ortho_camera(size, res):
    cd = bpy.data.cameras.new('topo')
    cd.type = 'ORTHO'
    cd.ortho_scale = size
    cd.clip_start, cd.clip_end = .1, 200
    ob = bpy.data.objects.new('topo', cd)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = V(0, 40, 0)
    ob.rotation_euler = (0, 0, 0)
    sc = bpy.context.scene
    sc.camera = ob
    sc.render.resolution_x = sc.render.resolution_y = res
    return ob


def white_override():
    mo = bpy.data.materials.get('_branco') or bpy.data.materials.new('_branco')
    nb = next(n for n in mo.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    nb.inputs['Base Color'].default_value = (.8, .8, .8, 1)
    nb.inputs['Roughness'].default_value = 1
    nb.inputs['Specular IOR Level'].default_value = 0
    return mo


def render_all(v, out, res_pano=8192, spp=20, quick=False):
    import json
    os.makedirs(out, exist_ok=True)
    # 1) panorama da cidade (sem o terraco), ceu transparente
    sc = build(v, part='cid')
    if kit.TOON:
        kit.toonize(interior=False)
        sc.view_settings.view_transform = 'Standard'
        sc.view_settings.look = 'None'
        sc.cycles.diffuse_bounces = 0
        sc.render.use_freestyle = False
    sc.cycles.samples = spp
    sc.render.film_transparent = True
    pano_camera(1.4, -62, 38, res_pano if not quick else 2048)
    sc.render.filepath = os.path.join(out, '_raw', f'ter_{v}_cid.png')
    bpy.ops.render.render(write_still=True)
    kit.postfx(sc.render.filepath, os.path.join(out, f'ter_{v}_cid.png'), bloom=.25, thr=.82, sat=1.1, alpha=True)
    print(f'[ter] {v} cidade ok', flush=True)
    # 2) luz no piso e no parapeito (material branco), com a cidade presente (sombra/rebatimento)
    sc = build(v, part='ter')
    sc.cycles.samples = spp
    vl = bpy.context.view_layer
    vl.material_override = white_override()
    for ob in sc.objects:
        if ob.type == 'MESH' and not ob.get('ter'):
            ob.visible_camera = False
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.view_settings.exposure = -1   # folga: o shader multiplica por 2
    sc.render.film_transparent = False
    ortho_camera(2 * R_OUT + .4, 2048 if not quick else 512)
    sc.render.image_settings.color_depth = '16'
    sc.render.filepath = os.path.join(out, '_raw', f'ter_{v}_piso.png')
    bpy.ops.render.render(write_still=True)
    kit.postfx(sc.render.filepath, os.path.join(out, f'ter_{v}_piso.png'), bloom=0, sat=1, alpha=False)
    pano_camera(.35, -4, 4, 4096 if not quick else 1024)
    sc.render.filepath = os.path.join(out, '_raw', f'ter_{v}_mur.png')
    bpy.ops.render.render(write_still=True)
    kit.postfx(sc.render.filepath, os.path.join(out, f'ter_{v}_mur.png'), bloom=0, sat=1, alpha=False)
    vl.material_override = None
    json.dump({'luzes': LIGHTS, 'R': R_ROOF, 'Ro': R_OUT, 'H': H_PAR, 'chao': GROUND}, open(os.path.join(out, 'ter_geo.json'), 'w'))
    print(f'[ter] {v} piso/mureta ok', flush=True)


if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    quick = '--quick' in a
    out = kit.ROOT + '/plates' if not quick else a[a.index('--out') + 1]
    for v in [x for x in a if x in ('n', 'e', 'd')]:
        render_all(v, out, quick=quick)
