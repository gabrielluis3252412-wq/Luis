# Estilo "toon" do 100 dias no supermercado (pedido do usuario, referencia do canal Ricks Clips):
# 3D limpo, cores chapadas e saturadas, luz clara e suave, sombras macias e CONTORNO PRETO nos objetos (Freestyle).
# Nada de textura suja, ruido ou desgaste: cada material e uma cor so (no maximo um xadrez/listra procedural).
# Usa as primitivas do blib (box, cyl, cam, render_all...) com materiais proprios.
import bpy, math, os
from blib import *
import blib

def reset_toon(res=(2112, 1188), samples=24, line=5.6, look=None):
    s = reset()
    s.cycles.samples = samples; s.cycles.adaptive_threshold = .06
    s.cycles.max_bounces = 4; s.cycles.diffuse_bounces = 3; s.cycles.glossy_bounces = 1
    s.render.resolution_x, s.render.resolution_y = res
    s.view_settings.view_transform = 'Standard'
    try: s.view_settings.look = look or 'None'   # 'Medium High Contrast' deixa as cores mais vivas (como as referencias)
    except Exception as e: print('look', e); s.view_settings.look = 'None'
    s.view_settings.exposure = 0; s.view_settings.gamma = 1
    # contorno preto: silhueta, bordas, dobras e troca de material; mais grosso perto da camera
    s.render.use_freestyle = True; s.render.line_thickness_mode = 'ABSOLUTE'; s.render.line_thickness = 1.0
    vl = bpy.context.view_layer; fs = vl.freestyle_settings; fs.crease_angle = math.radians(128)
    try: fs.as_render_pass = False
    except Exception: pass
    ls = fs.linesets[0] if len(fs.linesets) else fs.linesets.new('ink')
    ls.select_by_visibility = True; ls.select_by_edge_types = True
    ls.select_silhouette = True; ls.select_border = True; ls.select_crease = True; ls.select_material_boundary = True
    ls.select_contour = True; ls.select_external_contour = True
    if ls.linestyle is None: ls.linestyle = bpy.data.linestyles.new('ink')
    st = ls.linestyle; st.color = (.035, .035, .045); st.thickness = line; st.thickness_position = 'CENTER'
    st.caps = 'ROUND'; st.chaining = 'PLAIN'
    try:
        m = st.thickness_modifiers.new('dist', 'DISTANCE_FROM_CAMERA'); m.range_min = 1.5; m.range_max = 26; m.value_min = 1.0; m.value_max = .45
        m.mapping = 'LINEAR'; m.blend = 'MULTIPLY'
    except Exception as e: print('fs mod', e)
    # nao desenha linha nos objetos marcados com 'noline' (luzes de teto, chao xadrez...)
    nl = coll('noline'); th = bpy.data.collections.new('thin'); nl.children.link(th)   # 'thin' fica dentro de 'noline'
    ls.select_by_collection = True; ls.collection = nl; ls.collection_negation = 'EXCLUSIVE'
    # produtos pequenos (latas, caixas, garrafas, frutas): linha fina e cinza escura, para a prateleira nao ficar preta
    l2 = fs.linesets.new('thin'); l2.select_by_visibility = True; l2.select_by_edge_types = True
    l2.select_silhouette = True; l2.select_border = True; l2.select_crease = True; l2.select_material_boundary = False; l2.select_external_contour = True
    l2.select_by_collection = True; l2.collection = th; l2.collection_negation = 'INCLUSIVE'
    l2.linestyle = bpy.data.linestyles.new('thin'); st2 = l2.linestyle; st2.color = (.13, .12, .16); st2.thickness = line * .42; st2.caps = 'ROUND'
    try:
        m = st2.thickness_modifiers.new('dist', 'DISTANCE_FROM_CAMERA'); m.range_min = 1.5; m.range_max = 20; m.value_min = 1.0; m.value_max = .5; m.blend = 'MULTIPLY'
    except Exception as e: print('fs mod2', e)
    return s

def thin(fn):
    """decorador: tudo o que a funcao cria vai para a colecao 'thin' (linha fina)"""
    def w(*a, **k):
        prev = blib.CUR['c']; blib.CUR['c'] = bpy.data.collections['thin']
        try: return fn(*a, **k)
        finally: blib.CUR['c'] = prev
    return w

TM = {}
TEXVAR = {'v': 0.}   # variacao leve de cor (textura pintada a mao, como nas referencias): 0 = cor chapada
def _texvar(n, l, sock, v, sc=1.4):
    """multiplica a cor por um ruido largo e suave (1-v .. 1+v)"""
    tc = n.new('ShaderNodeTexCoord'); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = sc; nz.inputs['Detail'].default_value = 1.5
    l.new(tc.outputs['Object'], nz.inputs['Vector'])
    mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7
    mr.inputs['To Min'].default_value = 1 - v; mr.inputs['To Max'].default_value = 1 + v; l.new(nz.outputs['Fac'], mr.inputs['Value'])
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
    if isinstance(sock, tuple): mx.inputs[6].default_value = sock
    else: l.new(sock, mx.inputs[6])
    l.new(mr.outputs['Result'], mx.inputs[7]); return mx.outputs[2]
def tmat(name, col, rough=.85, spec=.25, emit=0., col2=None, pattern=None, scale=1.0, metal=0., gloss=0.):
    """material chapado. pattern: 'checker' (piso), 'stripes' (listras verticais), 'hstripes' (horizontais)"""
    if name in TM: return TM[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; l = nt.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputMaterial'); b = n.new('ShaderNodeBsdfPrincipled'); l.new(b.outputs[0], out.inputs[0])
    b.inputs['Roughness'].default_value = rough if not gloss else gloss; b.inputs['Metallic'].default_value = metal
    try: b.inputs['Specular IOR Level'].default_value = spec
    except Exception: pass
    c1 = (*col, 1)
    if pattern:
        tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); l.new(tc.outputs['Object' if pattern != 'checker' else 'Generated'], mp.inputs[0])
        if pattern == 'checker':
            l.new(tc.outputs['Object'], mp.inputs[0])
            ck = n.new('ShaderNodeTexChecker'); ck.inputs['Scale'].default_value = 1.0; mp.inputs['Scale'].default_value = (scale, scale, scale)
            l.new(mp.outputs[0], ck.inputs['Vector']); ck.inputs['Color1'].default_value = c1; ck.inputs['Color2'].default_value = (*(col2 or col), 1)
            l.new(_texvar(n, l, ck.outputs['Color'], TEXVAR['v']) if TEXVAR['v'] else ck.outputs['Color'], b.inputs['Base Color'])
        else:
            wv = n.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'X' if pattern == 'stripes' else 'Z'; wv.wave_profile = 'SIN'
            wv.inputs['Scale'].default_value = scale; wv.inputs['Distortion'].default_value = 0; l.new(tc.outputs['Object'], wv.inputs['Vector'])
            st = n.new('ShaderNodeMath'); st.operation = 'GREATER_THAN'; st.inputs[1].default_value = .5; l.new(wv.outputs['Fac'], st.inputs[0])
            mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; l.new(st.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = c1; mx.inputs[7].default_value = (*(col2 or col), 1)
            l.new(_texvar(n, l, mx.outputs[2], TEXVAR['v']) if TEXVAR['v'] else mx.outputs[2], b.inputs['Base Color'])
    elif TEXVAR['v'] and not emit:
        l.new(_texvar(n, l, c1, TEXVAR['v']), b.inputs['Base Color'])
    else:
        b.inputs['Base Color'].default_value = c1
    if emit:
        b.inputs['Emission Color'].default_value = c1; b.inputs['Emission Strength'].default_value = emit
    TM[name] = m; return m

def temit(name, col, s=4.):
    if name in TM: return TM[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; l = nt.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = s; l.new(e.outputs[0], out.inputs[0])
    TM[name] = m; return m

def world_flat(col=(.95, .97, 1.0), s=.3, sky_top=(.45, .7, .98), sky_s=1.0):
    """mundo: luz ambiente fraca e uniforme para iluminar; para a camera (vitrines), ceu azul claro em degrade"""
    w = bpy.context.scene.world; w.use_nodes = True; nt = w.node_tree; n = nt.nodes; l = nt.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputWorld'); amb = n.new('ShaderNodeBackground'); amb.inputs[0].default_value = (*col, 1); amb.inputs[1].default_value = s
    sk = n.new('ShaderNodeBackground'); sk.inputs[1].default_value = sky_s
    tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Generated'], sp.inputs[0])
    rp = n.new('ShaderNodeValToRGB'); l.new(sp.outputs['Z'], rp.inputs[0])
    rp.color_ramp.elements[0].position = -.05; rp.color_ramp.elements[0].color = (.86, .93, 1.0, 1)
    rp.color_ramp.elements[1].position = .45; rp.color_ramp.elements[1].color = (*sky_top, 1)
    l.new(rp.outputs[0], sk.inputs[0])
    lp = n.new('ShaderNodeLightPath'); mx = n.new('ShaderNodeMixShader')
    l.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); l.new(amb.outputs[0], mx.inputs[1]); l.new(sk.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])

FONT = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
def text3d(txt, loc, size=.5, rot=(math.pi / 2, 0, 0), m=None, ext=.012, align='CENTER', name='txt', bold=0., font=FONT, line=False):
    c = bpy.data.curves.new(name, 'FONT'); c.body = txt; c.size = size; c.extrude = ext; c.align_x = align; c.align_y = 'CENTER'; c.offset = bold
    if font:
        try: c.font = bpy.data.fonts.load(font, check_existing=True)
        except Exception as e: print('font', e)
    o = bpy.data.objects.new(name, c); o.location = loc; o.rotation_euler = rot
    if line: link(o)
    else: coll('noline').objects.link(o)   # texto sem contorno (fica legivel)
    if m: o.data.materials.append(m)
    return o

def rbox(loc, size, m, r=.02, rot=None, name='rb'):
    """caixa com cantos levemente arredondados (bevel de 2 segmentos: le como desenho, sem linha dupla)"""
    o = box(loc, size, m, 0, rot, name)
    if r > 0:
        b = o.modifiers.new('bv', 'BEVEL'); b.width = r; b.segments = 2; b.limit_method = 'ANGLE'
    return o

def render_toon(only=None, fg_samples=16):
    """como blib.render_all, mas a camada B (primeiro plano) EXCLUI as colecoes que nao estao em fg (em vez de holdout):
    assim o vidro da vitrine fica transparente na B e quem anda la fora (zumbis) aparece entre a A e a B"""
    s = bpy.context.scene; os.makedirs(blib.OUT, exist_ok=True); s.view_settings.exposure = blib.EXPO['v']
    import time
    for C in blib.CAMS:
        if only and C['name'] not in only: continue
        o = C['obj']; s.camera = o; t = time.time(); s.render.film_transparent = False; s.view_settings.exposure = C.get('expo', blib.EXPO['v'])
        for cl in bpy.context.view_layer.layer_collection.children: cl.exclude = cl.name in C.get('hide', ())   # hide: colecoes fora da A (carro que entra, etc.)
        s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 93; s.render.image_settings.color_mode = 'RGB'
        s.render.filepath = os.path.join(blib.OUT, C['name'] + '_A.jpg'); bpy.ops.render.render(write_still=True)
        export_cam(o, os.path.join(blib.OUT, C['name'] + '.json')); print('PLATE', C['name'], round(time.time() - t, 1), flush=True)
        if C['fg']:
            smp = s.cycles.samples; s.cycles.samples = fg_samples; s.render.film_transparent = True
            for cl in bpy.context.view_layer.layer_collection.children: cl.exclude = cl.name not in C['fg']
            s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
            s.render.filepath = os.path.join(blib.OUT, C['name'] + '_B.png'); bpy.ops.render.render(write_still=True)
            for cl in bpy.context.view_layer.layer_collection.children: cl.exclude = False
            s.render.film_transparent = False; s.cycles.samples = smp
            print('PLATE-FG', C['name'], round(time.time() - t, 1), flush=True)
        # sprites: objetos que se mexem no canvas (carro, ambulancia), renderizados sozinhos, com fundo transparente, pela
        # mesma camera do cenario -> plates/NOME_sprite.png (o motor desloca a imagem na tela)
        for sp, cls in C.get('sprites', {}).items():
            smp = s.cycles.samples; s.cycles.samples = fg_samples; s.render.film_transparent = True
            for cl in bpy.context.view_layer.layer_collection.children: cl.exclude = cl.name not in cls
            s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
            s.render.filepath = os.path.join(blib.OUT, C['name'] + '_' + sp + '.png'); bpy.ops.render.render(write_still=True)
            for cl in bpy.context.view_layer.layer_collection.children: cl.exclude = False
            s.render.film_transparent = False; s.cycles.samples = smp
            print('PLATE-SP', C['name'], sp, round(time.time() - t, 1), flush=True)
