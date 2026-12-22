"""uso: render3d.py saida largura altura amostras nome...  -> saida/nome_k.exr (cor linear + profundidade) e saida/nome.json (cameras)"""
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, lib3d, sets3d
from planos3d import V
import numpy as np, OpenEXR, cv2
out, W, H, spp, names = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5:]
names = names or list(V); os.makedirs(out, exist_ok=True)
SOBRA = 1.12     # margem em volta do quadro
def setup():
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .05; c.denoising_prefilter = 'FAST'; c.denoising_quality = 'BALANCED'
    c.use_denoising = True; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transparent_max_bounces = 6; c.sample_clamp_indirect = 4; c.caustics_reflective = c.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y = W, H; s.render.use_persistent_data = True
    bpy.context.view_layer.use_pass_z = True; im = s.render.image_settings
    if hasattr(im, 'media_type'): im.media_type = 'MULTI_LAYER_IMAGE'
    im.file_format = 'OPEN_EXR_MULTILAYER'; im.color_depth = '32'; return s
def convert(path, dst):
    ch = {k: v for p in OpenEXR.File(path, separate_channels=True).parts for k, v in p.channels.items()}; g = lambda e: next(v.pixels for k, v in ch.items() if k.endswith(e))
    rgb = np.clip(np.stack([g('Combined.B'), g('Combined.G'), g('Combined.R')], -1), 0, 1)
    s = np.where(rgb <= .0031308, rgb*12.92, 1.055*np.power(np.maximum(rgb, 1e-6), 1/2.4)-.055)
    s = s+(np.random.default_rng(1).random(s.shape)-.5)/255     # evita faixas no degrade
    cv2.imwrite(dst+'.jpg', np.clip(s*255+.5, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 96])
    z = g('Depth.Z') if any(k.endswith('Depth.Z') for k in ch) else g('Depth.V'); np.save(dst+'.npy', np.minimum(z, 200).astype(np.float16)); os.remove(path)
cur = None
for n in sorted(names, key=lambda n: V[n][:2]):
    d = V[n]; t = time.time()
    if os.path.exists(f'{out}/{n}.json'): continue
    if d[:2] != cur: lib3d.reset(); sets3d.R.seed(3); getattr(sets3d, d[0])(d[1]); cur = d[:2]; cam = lib3d.camera((0, -5, 1), (0, 0, 1)); s = setup()
    cam.data.lens = d[3]/SOBRA; keys = []
    for k, (u, p, a) in enumerate(d[2]):
        lib3d.aim(cam, p, a); dst = f'{out}/{n}_{k}'
        if not os.path.exists(dst+'.npy'): s.render.filepath = dst+'.exr'; bpy.ops.render.render(write_still=True); convert(dst+'.exr', dst)
        keys.append({'u': u, 'pos': p, 'alvo': a})
    json.dump({'lente': d[3], 'f': d[3]/SOBRA/36, 'w': W, 'h': H, 'keys': keys}, open(f'{out}/{n}.json', 'w'))
    print('##', n, len(keys), round(time.time()-t, 1), 's', flush=True)
