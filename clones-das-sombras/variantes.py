# Gera a versao desfocada (profundidade de campo) de cada cenario: plates/<cena>_<A|B>b.webp
# trocada por opacidade no video (bem mais rapido que filtro CSS a cada quadro).
# Em 1/2 da resolucao (cenarios 2560x1440 -> 1280x720): leve para o navegador trocar por opacidade a cada quadro.
# Uso: python3 variantes.py [cenas...]   (sem argumentos = todas)
import os, sys, glob, numpy as np
from PIL import Image, ImageFilter
os.chdir(os.path.dirname(os.path.abspath(__file__)))
BLURF = .003    # raio do desfoque como fracao da largura do cenario (profundidade de campo)
RED = 2         # o desfocado sai em 1/2 da resolucao (1280x720 para cenarios 2560x1440): ja e borrado
def blur(im, r):  # alfa pre-multiplicado (sem halo escuro nas bordas do primeiro plano)
    a = np.asarray(im).astype(np.float32) / 255; al = a[..., 3:4]
    pm = np.concatenate([a[..., :3] * al, al], -1)
    bl = np.asarray(Image.fromarray((pm * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
    rgb = bl[..., :3] / np.maximum(bl[..., 3:4], 1e-4)
    return Image.fromarray((np.concatenate([np.clip(rgb, 0, 1), bl[..., 3:4]], -1) * 255).astype(np.uint8))
ks = sys.argv[1:] or sorted({os.path.basename(f)[:-6] for f in glob.glob('plates/*_A.png') if not os.path.basename(f).startswith('ter_')})
for k in ks:
    for L in 'AB':
        src = Image.open(f'plates/{k}_{L}.png').convert('RGBA'); W0 = src.width; src = src.resize((max(16, src.width // RED), max(16, src.height // RED)), Image.LANCZOS); op = L == 'A' and np.asarray(src)[..., 3].min() == 255
        b = blur(src, BLURF * W0 / RED); (b.convert('RGB') if op else b).save(f'plates/{k}_{L}b.webp', 'WEBP', quality=88, method=4)
    print(k, 'ok')
