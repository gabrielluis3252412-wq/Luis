# SALA — base de operacoes dos clones. Mesma planta do sets.js (sofa ao fundo, mesa grande de trabalho em B,
# mesa de centro, estante com TV a direita, quadro de planejamento a esquerda, janela grande no fundo a esquerda),
# agora com arquitetura (rodape, lambri, sanca, vao da janela), jardim la fora e tres luzes: d (dia), e (fim de tarde),
# n (noite).
import math, random
import kit
from kit import box, cyl, sph, lathe, plane, panel, tube, smooth_tube, solid, wood, plaster, fabric, metal, emissive, palette, poster, NT, _in, _out

PI = math.pi


def rug_mat(name, base, border, accent):
    if name in kit._M:
        return kit._M[name]
    m = kit._new(name)
    t = NT(m)
    g = t.sep(t.coord('Generated'))
    u, v = g[0], g[1]
    du = t.math('ABSOLUTE', t.math('SUBTRACT', u, .5))
    dv = t.math('ABSOLUTE', t.math('SUBTRACT', v, .5))
    edge = t.math('MAXIMUM', t.math('MULTIPLY', du, 1.0), t.math('MULTIPLY', dv, 1.0))
    b1 = t.math('MULTIPLY', t.math('GREATER_THAN', edge, .40), t.math('LESS_THAN', edge, .455))
    dia = t.math('ADD', t.math('MULTIPLY', du, 1.7), dv)
    rings = t.math('GREATER_THAN', t.math('FRACT', t.math('MULTIPLY', dia, 7)), .78)
    rings = t.math('MULTIPLY', rings, t.math('LESS_THAN', edge, .36))
    c = t.mix(b1, base, border)
    c = t.mix(t.math('MULTIPLY', rings, .8), c, accent)
    nz = t.noise(t.coord('Object'), scale=220, detail=2)
    c = t.mix(t.math('MULTIPLY', _out(nz, 'Fac'), .25), c, (0, 0, 0), 'MULTIPLY')
    t.set('Base Color', c)
    t.set('Roughness', .95)
    t.set('Sheen Weight', .15)
    t.set('Normal', t.bump(_out(nz, 'Fac'), strength=.35, dist=.003))
    return m


def cork_mat():
    if 'cortica' in kit._M:
        return kit._M['cortica']
    m = kit._new('cortica')
    t = NT(m)
    co = t.coord('Object')
    vo = t.n('ShaderNodeTexVoronoi')
    t.link(co, _in(vo, 'Vector'))
    _in(vo, 'Scale').default_value = 160
    nz = t.noise(co, scale=90, detail=4)
    f = t.math('ADD', t.math('MULTIPLY', _out(vo, 'Distance'), .6), t.math('MULTIPLY', _out(nz, 'Fac'), .5))
    t.set('Base Color', t.ramp(f, [(.25, (.42, .26, .13)), (.7, (.72, .52, .31))]))
    t.set('Roughness', .9)
    t.set('Normal', t.bump(f, strength=.3, dist=.002))
    return m


def outside(lt, rng):
    """jardim e vizinhanca vistos pela janela (fundo, sombras e luz coerentes com o sol)"""
    grass = solid('grama', (.24, .45, .16) if lt != 'n' else (.08, .12, .1), .9, var=.12, bump=.4, bscale=25)
    plane(-6, -.02, -18, 40, 30, grass, name='gramado')
    # muro / cerca de madeira
    fence = wood('cerca', (.78, .62, .45), (.55, .4, .28), rough=.6, coat=0)
    for i in range(26):
        x = -12 + i * .26
        box(x, .75, -8.2, .18, 1.5 + .08 * math.sin(i * 1.7), .04, fence, bev=.01)
    box(-8.6, 1.2, -8.15, 7, .08, .05, fence)
    box(-8.6, .4, -8.15, 7, .08, .05, fence)
    # casa vizinha
    walln = plaster('vizinha', (.86, .62, .5))
    box(-7.5, 2.2, -14, 6, 4.4, 5, walln, bev=.02)
    roof = solid('telhado_viz', (.55, .22, .18), .7, var=.1, bump=.3, bscale=12)
    box(-7.5, 4.65, -14, 6.6, .5, 5.6, roof, bev=.05)
    box(-7.5, 5.15, -14, 5.2, .5, 4.4, roof, bev=.05)
    wcol = (1, .78, .45) if lt == 'n' else (.55, .7, .85)
    win = emissive('janela_viz', wcol, .35 if lt == 'n' else .0, base=(.25, .3, .38) if lt != 'n' else (.35, .25, .15))
    for x in (-9.2, -5.8):
        for y in (1.3, 3.1):
            box(x, y, -11.48, .9, 1.0, .05, win, bev=0)
            box(x, y - .55, -11.4, 1.05, .08, .16, solid('peitoril_viz', (.95, .93, .9), .6))
    # arvores (copas arredondadas em tufos)
    trunk = wood('tronco', (.42, .3, .2), (.28, .19, .12), rough=.85, coat=0, axis='Y')
    lf = solid('copa', (.16, .38, .14) if lt != 'n' else (.06, .1, .08), .7, var=.2, bump=.9, bscale=18)
    for (x, z, s) in ((-6.6, -12.5, 1.25), (-.6, -12.5, 1.1), (2.4, -14, 1.5), (-11, -10.5, 1.2)):
        cyl(x, 1.5 * s, z, .12 * s, .18 * s, 3 * s, trunk, seg=12)
        for k in range(22):
            a = k * 2.4
            r = rng.uniform(.2, 1.0)
            sph(x + math.cos(a) * 1.1 * s * r, 3.2 * s + rng.uniform(-.7, .9) * s, z + math.sin(a) * .9 * s * r, rng.uniform(.45, .75) * s, lf, seg=14)
    # arbustos junto a cerca
    for i in range(7):
        sph(-9 + i * 1.1, .35, -7.7, rng.uniform(.4, .6), lf, seg=14, sy=.8)
    # fileira de arvores ao longe (horizonte) e morros
    far = solid('mata_longe', (.2, .36, .22) if lt != 'n' else (.04, .06, .07), .9, var=.15)
    for i in range(34):
        x = -40 + i * 2.6 + rng.uniform(-.8, .8)
        sph(x, rng.uniform(1.5, 3.2), -34 + rng.uniform(-2, 2), rng.uniform(1.8, 3.0), far, seg=12)
    hill = solid('morro', (.3, .45, .26) if lt != 'n' else (.04, .05, .08), .95, var=.1)
    for x, r in ((-30, 22), (8, 26), (40, 20)):
        sph(x, -r * .78, -70, r, hill, seg=24)


def build(lt='d', seed=3):
    rng = random.Random(seed)
    kit.reset()
    kit.MOOD[0] = {'d': 'dia', 'e': 'tarde', 'n': 'noite'}[lt]
    kit.layer('A')
    # ------------------------------------------------ materiais
    wall = plaster('parede_sala', (.93, .74, .55))
    wallp = kit.stripes('papel_sala', (.93, .72, .52), (.88, .66, .47), width=.09, axis=0)
    wains = plaster('lambri', (.18, .42, .44), rough=.55, bump=.03)
    trim = solid('moldura', (.97, .95, .9), .38, var=.02)
    floor = wood('assoalho', (.6, .35, .18), (.4, .21, .1), rough=.35, planks=(1.25, .145), coat=.25)
    ceil = plaster('teto', (.95, .93, .9), rough=.9)
    oak = wood('carvalho', (.78, .56, .34), (.52, .33, .18), rough=.42)
    walnut = wood('nogueira', (.52, .32, .18), (.3, .17, .09), rough=.4)
    sofa_c = fabric('veludo_azul', (.1, .2, .55), sheen=.8)
    # ------------------------------------------------ arquitetura
    plane(0, 0, -1, 12, 18, floor, name='piso')['catcher'] = 1
    kit.wall_openings(-3.6, -5.6, 5.6, 0, 3.3, .3, wallp, holes=[(-3.4, 1.7, 2.0, 1.9)], name='parede_fundo')
    kit.wall_openings(-5.6, -3.6, 7.2, 0, 3.3, .3, wall, holes=[], axis='x', name='parede_esq')
    kit.wall_openings(5.6, -3.6, 7.2, 0, 3.3, .3, wall, holes=[(.2, 1.1, 1.3, 2.2)], axis='x', name='parede_dir')
    box(0, 1.65, 7.3, 11.5, 3.3, .3, wall, bev=0, name='parede_frente')
    box(0, 3.2, 1.8, 11.5, .2, 11, ceil, bev=0, name='teto')
    # vigas de madeira no teto
    for z in (-2.2, .2, 2.6):
        box(0, 3.02, z, 11.2, .16, .2, walnut, bev=.01)
    # lambri (meia parede) com painéis, rodape e sanca
    for x0, x1 in ((-5.45, -4.55), (-2.25, 5.45)):
        w = x1 - x0
        box((x0 + x1) / 2, .5, -3.43, w, 1.0, .04, wains, bev=.004)
        n = max(1, round(w / .62))
        for i in range(n):
            cx = x0 + (i + .5) * w / n
            box(cx, .52, -3.405, w / n - .14, .62, .012, wains, bev=.006)
        box((x0 + x1) / 2, 1.0, -3.41, w, .05, .06, trim, bev=.01)
    box(-3.4, .37, -3.43, .1, .74, .04, wains)
    for x in (-5.43, 5.43):
        box(x, .5, -.2, .04, 1.0, 6.5, wains, bev=.004)
        box(x * .995, 1.0, -.2, .06, .05, 6.5, trim)
    box(0, .07, -3.42, 11, .14, .04, trim, bev=.006, name='rodape')
    box(0, 3.06, -3.41, 11, .1, .1, trim, bev=.02, name='sanca')
    for x in (-5.42, 5.42):
        box(x, .07, -.2, .04, .14, 6.5, trim)
        box(x, 3.06, -.2, .1, .1, 6.5, trim)
    # janela (vao real na parede: a luz do sol entra e desenha o chao)
    kit.window(-3.4, 1.7, -3.6, 2.0, 1.9, trim, sill=oak, mullions=1, depth=.32, panes=3)
    curt = fabric('cortina', (.24, .5, .55), sheen=.5)
    kit.curtain(-4.95, -4.25, 2.85, .1, -3.3, curt, folds=4, amp=.045, rod=metal('varao', (.15, .13, .12), .35))
    kit.curtain(-2.55, -1.95, 2.85, .1, -3.3, curt, folds=4, amp=.045)
    # vasinhos no peitoril
    for i, x in enumerate((-4.1, -3.75, -2.75)):
        pm = solid(f'vasinho{i}', [(.9, .45, .3), (.95, .9, .8), (.35, .55, .75)][i], .4)
        kit.pot_plant(x, -3.3, .45, pm, kit.leaf('suculenta', (.35, .6, .35)), rng, y=.78, kind='bush')
    # porta em arco para o corredor (parede direita) com luz quente la dentro
    box(5.6, 2.25, .2, .34, .1, 1.5, trim, bev=.01)
    box(5.6, 1.1, -.48, .34, 2.25, .1, trim, bev=.01)
    box(5.6, 1.1, .88, .34, 2.25, .1, trim, bev=.01)
    box(6.6, 1.65, .2, 1.7, 3.3, 3.0, wall, bev=0)  # corredor
    plane(6.2, .001, .2, 1.4, 1.6, floor)
    # ------------------------------------------------ sofa (mesma posicao: x .2, z -2.95)
    sx, sz = .2, -2.95
    leg = walnut
    for dx in (-1.2, 1.6):
        for dz in (-.38, .38):
            cyl(sx + dx * .95 - .02, .06, sz + dz, .025, .018, .12, leg, seg=12)
    box(sx, .25, sz, 2.6, .28, .92, sofa_c, bev=.05, seg=3, name='sofa_base')
    box(sx, .74, -3.32, 2.64, .72, .26, sofa_c, bev=.08, seg=4, name='sofa_encosto')
    for x in (-1.15, 1.55):
        box(x, .52, sz, .28, .58, .95, sofa_c, bev=.1, seg=4, name='braco')
    for i, x in enumerate((-.62, .2, 1.02)):
        box(x, .47, sz + .04, .8, .18, .82, sofa_c, bev=.07, seg=3, sub=1, name='assento')
        box(x, .82, -3.12, .78, .44, .2, sofa_c, bev=.08, seg=3, sub=1, rx=-.12, name='almofada_costas')
    pil = [fabric('almof_amarela', (.95, .7, .18)), fabric('almof_coral', (.92, .38, .32)), fabric('almof_menta', (.42, .76, .6))]
    for (x, ry, rz, m) in ((-.82, .25, .18, pil[0]), (1.18, -.3, -.15, pil[1]), (-.35, .1, -.05, pil[2])):
        box(x, .78, -2.95, .42, .4, .14, m, bev=.06, seg=3, sub=2, ry=ry, rz=rz, rx=-.25, name='almofada')
    # manta dobrada no braco direito
    manta = fabric('manta', (.95, .92, .84), sheen=.4)
    box(1.55, .84, -2.85, .34, .06, .7, manta, bev=.02, sub=1)
    box(1.42, .62, -2.85, .06, .45, .7, manta, bev=.02, sub=1)
    # ------------------------------------------------ quadros acima do sofa
    frame_c = walnut
    for (x, y, w, h, bg, sh, ac, k) in ((-.6, 2.15, .8, .6, (.2, .3, .55), (.98, .75, .3), (.95, .95, .9), 1), (.5, 2.25, .6, .8, (.95, .55, .35), (.98, .88, .6), (.3, .2, .2), 0),
                                         (1.3, 2.0, .45, .45, (.45, .72, .55), (.95, .95, .85), (.2, .3, .25), 2)):
        box(x, y, -3.42, w, h, .035, frame_c, bev=.006)
        box(x, y, -3.4, w - .07, h - .07, .02, solid('passepartout', (.97, .96, .93), .7))
        panel(x, y, -3.388, w - .16, h - .16, poster(f'arte{k}', bg, sh, ac, kind=k, vax=1))
    # arandelas (luminarias de parede) dos lados dos quadros
    for x in (-1.35, 1.85):
        box(x, 2.2, -3.42, .06, .14, .03, metal('latao', (.85, .62, .3), .3))
        lathe([(.03, 0), (.09, .14)], x, 2.2, -3.32, fabric('cupula_arandela', (.98, .93, .82)), cap_bot=False)
        if lt != 'd':
            kit.point_light((x, 2.27, -3.32), (1, .72, .45), 18 if lt == 'n' else 8, radius=.05)
    # ------------------------------------------------ estante grande com TV (x 3.6)
    ex, ez, ew, eh = 3.6, -3.3, 2.3, 2.45
    shelf_w = oak
    box(ex, eh / 2, ez - .14, ew, eh, .03, walnut, bev=0)
    for dx in (-ew / 2, -.62, .62, ew / 2):
        box(ex + dx, eh / 2, ez, .045, eh, .32, shelf_w, bev=.006)
    for y in (.05, .62, 1.62, 2.02, 2.43):
        box(ex, y, ez, ew + .02, .04, .32, shelf_w, bev=.006)
    # armario baixo (portas) sob a TV
    for dx in (-.95, .95):
        box(ex + dx * .48, .33, ez + .165, .5, .5, .02, solid('porta_armario', (.33, .52, .53), .5), bev=.006)
    box(ex, .33, ez + .165, .7, .5, .02, solid('porta_armario', (.33, .52, .53), .5), bev=.006)
    # TV
    tvm = solid('tv_moldura', (.04, .04, .05), .3, spec=.6)
    box(ex, 1.13, -3.16, 1.18, .68, .04, tvm, bev=.01)
    if lt == 'n':
        scr = emissive('tela_tv', (.2, .38, .9), .2, base=(.02, .02, .03))
    else:
        scr = solid('tela_tv_off', (.015, .015, .02), .08, spec=.8, var=0)
    panel(ex, 1.13, -3.138, 1.12, .62, scr)
    box(ex, .68, -3.2, .5, .05, .2, tvm)
    # livros e objetos nas prateleiras
    bookm = palette('livros', [(.75, .18, .2), (.18, .36, .7), (.92, .7, .2), (.2, .55, .38), (.55, .28, .6), (.92, .88, .78), (.15, .2, .3), (.88, .45, .25)], rough=.6, band=(.78, .84))
    for (x0, x1, y) in ((ex - 1.13, ex - .65, 2.04), (ex + .65, ex + 1.13, 2.04), (ex - 1.13, ex - .65, 1.64), (ex + .65, ex + 1.13, 1.64), (ex - 1.13, ex - .65, .64), (ex + .65, ex + 1.13, .64),
                      (ex - .6, ex + .2, 2.04)):
        kit.books_row(x0, x1, y, ez + .02, .22, .36, bookm, rng)
    vinil = solid('vinil', (.06, .06, .07), .25, spec=.8)
    for i in range(6):
        box(ex + .3 + i * .025, 2.21, ez + .03, .012, .32, .3, vinil if i % 2 else palette('capas', [(.9, .3, .2), (.2, .6, .8), (.95, .8, .3), (.3, .7, .4)], .5), bev=.002)
    glb = solid('globo', (.25, .5, .75), .35, var=.15)
    sph(ex - .88, 1.13, ez + .05, .13, glb)
    cyl(ex - .88, .97, ez + .05, .07, .09, .04, metal('latao', (.85, .62, .3), .3))
    kit.pot_plant(ex + .9, ez + .05, .55, solid('vaso_branco', (.95, .94, .9), .35), kit.leaf('hera', (.2, .52, .28)), rng, y=1.04, kind='bush')
    kit.pot_plant(ex + .3, ez + .05, .4, solid('vaso_terracota', (.78, .42, .26), .7), kit.leaf('hera', (.2, .52, .28)), rng, y=2.45, kind='tall')
    for i, c in enumerate(((.95, .55, .35), (.3, .55, .8))):
        box(ex - .9 + i * .14, 2.55, ez + .04, .12, .16 + i * .05, .2, solid(f'caixa{i}', c, .6), bev=.01)
    # ------------------------------------------------ quadro de planejamento (cortica) a esquerda do sofa
    qx, qy = -1.65, 1.65
    box(qx, qy, -3.44, 1.42, 1.07, .04, oak, bev=.01)
    box(qx, qy, -3.415, 1.3, .95, .02, cork_mat())
    notes = palette('postits', [(1, .9, .3), (1, .55, .7), (.55, .9, 1), (.6, 1, .6), (1, .7, .35)], rough=.7)
    paper = poster('folha', (.97, .97, .95), (.97, .97, .95), (.35, .38, .5), kind=0, vax=2)
    pins = []
    for (x, y, rz) in ((-2.0, 1.88, .05), (-1.7, 1.93, -.04), (-1.36, 1.86, .08), (-1.98, 1.52, -.06), (-1.55, 1.46, .03), (-1.25, 1.52, -.07), (-1.8, 1.25, .04)):
        box(x, y, -3.4, .17, .17, .004, notes, bev=0, rz=rz)
        pins.append((x, y + .06))
    box(-1.33, 1.24, -3.401, .26, .2, .003, paper, rz=-.05)
    box(-1.55, 1.98, -3.401, .2, .14, .003, paper, rz=.07)
    red = solid('pino', (.85, .15, .15), .3, var=0)
    for (x, y) in pins:
        sph(x, y, -3.39, .012, red, seg=10)
    linha = solid('barbante', (.8, .1, .12), .6, var=0)
    for a, b in ((0, 4), (4, 2), (1, 5), (3, 6)):
        (x0, y0), (x1, y1) = pins[a], pins[b]
        tube([(x0, y0, -3.387), (x1, y1, -3.387)], .0025, linha)
    # ------------------------------------------------ cantos: plantas grandes, luminaria de chao, aparador
    kit.pot_plant(-4.85, -2.8, 1.25, solid('vaso_cesto', (.72, .58, .4), .8, bump=.6, bscale=60), kit.leaf('costela', (.16, .45, .24)), rng, kind='mon')
    kit.pot_plant(2.25, -3.05, .9, solid('vaso_branco', (.95, .94, .9), .35), kit.leaf('palmeira', (.25, .55, .28)), rng, kind='tall')
    # luminaria de chao (arco) no canto esquerdo
    lx, lz = -4.25, -3.0
    cyl(lx, .02, lz, .16, .17, .04, metal('ferro', (.1, .1, .11), .35))
    cyl(lx, .95, lz, .015, .015, 1.85, metal('latao', (.85, .62, .3), .3))
    lamp_on = lt != 'd'
    kit.lamp_shade(lx, 1.72, lz, .22, .14, .3, fabric('cupula', (.98, .9, .75), sheen=.2), on=False)
    if lamp_on:
        kit.point_light((lx, 1.84, lz), (1, .68, .4), 55 if lt == 'n' else 28, radius=.08)
        sph(lx, 1.84, lz, .04, emissive('lamp_bulb', (1, .78, .5), 30))
    # mesinha lateral com abajur (direita do sofa)
    cyl(1.95, .3, -3.0, .22, .22, .03, oak)
    cyl(1.95, .15, -3.0, .025, .025, .3, metal('latao', (.85, .62, .3), .3))
    cyl(1.95, .006, -3.0, .14, .14, .012, metal('latao', (.85, .62, .3), .3))
    lathe([(.07, 0), (.09, .05), (.06, .2), (.02, .22)], 1.95, .315, -3.0, solid('ceramica', (.3, .55, .55), .25, coat=.5))
    kit.lamp_shade(1.95, .56, -3.0, .13, .09, .16, fabric('cupula', (.98, .9, .75), sheen=.2))
    if lamp_on:
        kit.point_light((1.95, .62, -3.0), (1, .72, .45), 25 if lt == 'n' else 10, radius=.05)
    # ------------------------------------------------ tapete e mesa de centro (redonda, baixa)
    plane(.2, .008, -1.8, 3.9, 2.3, rug_mat('tapete', (.62, .2, .12), (.92, .66, .35), (.36, .1, .08)), name='tapete')['catcher'] = 1
    cyl(.2, .37, -1.95, .48, .48, .05, oak, seg=48, bev=.01)
    cyl(.2, .2, -1.95, .4, .4, .02, oak, seg=48)
    for a in (0, 2.1, 4.2):
        cyl(.2 + math.cos(a) * .34, .18, -1.95 + math.sin(a) * .34, .025, .02, .36, walnut, seg=10)
    kit.books_row(-.05, .2, .395, -1.95, .2, .03, bookm, rng) if False else None
    for k in range(3):
        box(-.05, .41 + k * .035, -2.0, .26, .033, .19, bookm, bev=.003, ry=.25 * k - .2)
    lathe([(.045, 0), (.045, .1)], .45, .395, -1.85, solid('caneca', (.95, .94, .92), .25, coat=.4), cap_top=False)
    lathe([(.0, 0), (.14, .0), (.16, .05)], .35, .395, -2.1, solid('fruteira', (.3, .55, .55), .3, coat=.4))
    for k in range(3):
        sph(.32 + k * .05, .44, -2.1 + (k % 2) * .04, .035, solid(f'fruta{k}', [(.95, .7, .15), (.85, .2, .15), (.6, .8, .2)][k], .35))
    # ------------------------------------------------ mesa grande de trabalho (camada B) — x 0, z .1, 3.6 x 1.0
    kit.layer('B')
    tw = wood('tampo', (.76, .5, .28), (.5, .3, .15), rough=.38, coat=.35)
    box(0, .76, .1, 3.6, .06, 1.0, tw, bev=.012, seg=3, name='tampo')
    for a in (-1.68, 1.68):
        for b in (-.4, .4):
            box(a, .37, .1 + b, .07, .74, .07, walnut, bev=.008)
        box(a, .62, .1, .05, .06, .82, walnut)
    box(0, .66, .1 + .42, 3.25, .07, .03, walnut)
    alu = metal('aluminio', (.78, .79, .82), .32)
    for x in (-1.2, .15):
        box(x, .8, .15, .36, .018, .25, alu, bev=.004)
        box(x, .94, .03, .36, .25, .012, alu, bev=.004, rx=.18)
    for (x, z, n, ry) in ((1.25, .25, 3, .2), (-.55, .35, 2, -.15)):
        for k in range(n):
            box(x, .8 + k * .034, z, .24, .032, .18, bookm, bev=.003, ry=ry + .1 * k)
    for (x, z, c) in ((.85, .4, (.4, .75, .95)), (-1.65, .45, (.95, .4, .35))):
        lathe([(.042, 0), (.045, .1)], x, .79, z, solid(f'caneca_{x}', c, .3, coat=.4), cap_top=False)
    cyl(-1.6, .85, .3, .035, .035, .12, solid('porta_lapis', (.25, .25, .3), .4), seg=16)
    for k in range(3):
        cyl(-1.6 + (k - 1) * .012, .95, .3, .004, .004, .16, solid(f'lapis{k}', [(.95, .75, .2), (.2, .45, .9), (.9, .3, .3)][k], .5), rx=.12 * (k - 1), seg=6)
    box(.7, .795, .05, .3, .006, .22, solid('papel', (.97, .97, .95), .7), ry=.12)
    box(-.35, .795, .02, .28, .006, .2, solid('papel', (.97, .97, .95), .7), ry=-.2)
    kit.pot_plant(1.65, .25, .32, solid('vaso_terracota', (.78, .42, .26), .7), kit.leaf('suculenta', (.35, .6, .35)), rng, y=.79, kind='bush')
    # luminaria pendente sobre a mesa
    cyl(0, 2.88, .1, .006, .006, .45, metal('ferro', (.1, .1, .11), .35))
    pm = solid('pendente', (.92, .45, .2), .35, coat=.3)
    lathe([(.04, 0), (.06, .02), (.22, .2), (.24, .23)], 0, 2.42, .1, pm, cap_bot=False) if False else None
    sh = lathe([(.24, 0), (.22, .03), (.07, .2), (.04, .22)], 0, 2.43, .1, pm, cap_bot=False, cap_top=True, name='pendente')
    sh.modifiers.new('sol', 'SOLIDIFY').thickness = .008
    kit.layer('A')
    if lt != 'd':
        kit.point_light((0, 2.5, .1), (1, .72, .45), 60 if lt == 'n' else 30, radius=.06)
        sph(0, 2.5, .1, .045, emissive('lamp_bulb', (1, .78, .5), 30), L='B')
    # ------------------------------------------------ exterior e luzes
    outside(lt, rng)
    kit.area_light((-3.4, 1.7, -3.9), (-3.4, 1.7, 0), 2.0, 1.9, energy=0, portal=True, name='portal')
    if lt == 'd':
        kit.world_sky((-.55, .45, -.7), strength=1.0)
        kit.sun((-.55, .45, -.7), (1, .88, .7), 9.0, angle=.8)
        kit.area_light((3.5, 3.0, 5.5), (0, .8, -2.5), 4, 2.5, col=(.86, .9, 1), energy=190, name='preenchimento')
        kit.area_light((-3.4, 1.8, -2.9), (-2.4, .8, 0), 1.8, 1.7, col=(.7, .8, 1), energy=120, name='ceu_janela')
        kit.RAYS.append(([(-4.4, .75, -3.45), (-2.4, .75, -3.45), (-2.4, 2.65, -3.45), (-4.4, 2.65, -3.45)], (-.55, .45, -.7), .75, (1, .9, .72)))
        kit.area_light((5.9, 1.6, .2), (4, 1.2, .2), 1.1, 2, col=(1, .8, .55), energy=70, name='corredor')
    elif lt == 'e':
        ts = (-.88, .2, -.42)
        kit.world_sky(ts, strength=.85, air=1.8, dust=2.6)
        kit.sun(ts, (1, .52, .24), 7.5, angle=1.4)
        kit.area_light((3.5, 3.0, 5.5), (0, .8, -2.5), 4, 2.5, col=(1, .7, .6), energy=95, name='preenchimento')
        kit.area_light((-3.4, 1.8, -2.9), (-2.4, .8, 0), 1.8, 1.7, col=(1, .58, .45), energy=55, name='ceu_janela')
        kit.area_light((5.9, 1.6, .2), (4, 1.2, .2), 1.1, 2, col=(1, .66, .4), energy=60, name='corredor')
        kit.RAYS.append(([(-4.4, .75, -3.45), (-2.4, .75, -3.45), (-2.4, 2.65, -3.45), (-4.4, 2.65, -3.45)], ts, .8, (1, .62, .32)))
    else:
        kit.world_night(strength=1.0)
        kit.sun((-.5, .55, -.67), (.5, .62, 1.0), .45, angle=.6)
        kit.area_light((3.5, 3.0, 5.5), (0, .8, -2.5), 4, 2.5, col=(.5, .58, 1.0), energy=22, name='preenchimento')
        kit.area_light((-3.4, 1.8, -2.9), (-2.4, .8, 0), 1.8, 1.7, col=(.45, .55, 1.0), energy=22, name='ceu_janela')
        kit.area_light((5.9, 1.6, .2), (4, 1.2, .2), 1.1, 2, col=(1, .7, .42), energy=80, name='corredor')
        kit.area_light((3.6, 1.13, -2.95), (3.6, 1.0, 0), 1.1, .6, col=(.35, .5, 1.0), energy=10, name='tv_luz')
        kit.RAYS.append(([(-4.4, .75, -3.45), (-2.4, .75, -3.45), (-2.4, 2.65, -3.45), (-4.4, 2.65, -3.45)], (-.5, .55, -.67), .35, (.6, .72, 1)))
