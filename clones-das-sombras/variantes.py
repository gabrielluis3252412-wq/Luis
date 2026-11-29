# Gera a versao desfocada (profundidade de campo) de cada cenario: plates/<cena>_<A|B>b.webp
# trocada por opacidade no video (bem mais rapido que filtro CSS a cada quadro).
# Em 1/4 da resolucao: com 8 imagens cheias (troca de luz + desfoque) o navegador redecodificava tudo a cada quadro.
# Uso: python3 variantes.py [cenas...]   (sem argumentos = todas)
import os, sys, glob, numpy as np
from PIL import Image, ImageFilter
os.chdir(os.path.dirname(os.path.abspath(__file__)))
BLUR = 13.0 / 4  # pixels na imagem reduzida (13 px na 6336x3564)
RED = 4        # o desfocado sai em 1/4 da resolucao (1584x891): ja e borrado, e cabe no cache de imagens do navegador
def blur(im):  # alfa pre-multiplicado (sem halo escuro nas bordas do primeiro plano)
    a = np.asarray(im).astype(np.float32) / 255; al = a[..., 3:4]
    pm = np.concatenate([a[..., :3] * al, al], -1)
    bl = np.asarray(Image.fromarray((pm * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(BLUR))).astype(np.float32) / 255
    rgb = bl[..., :3] / np.maximum(bl[..., 3:4], 1e-4)
    return Image.fromarray((np.concatenate([np.clip(rgb, 0, 1), bl[..., 3:4]], -1) * 255).astype(np.uint8))
ks = sys.argv[1:] or sorted({os.path.basename(f)[:-6] for f in glob.glob('plates/*_A.png')})
for k in ks:
    for L in 'AB':
        src = Image.open(f'plates/{k}_{L}.png').convert('RGBA'); src = src.resize((src.width // RED, src.height // RED), Image.LANCZOS); op = L == 'A' and np.asarray(src)[..., 3].min() == 255
        b = blur(src); (b.convert('RGB') if op else b).save(f'plates/{k}_{L}b.webp', 'WEBP', quality=88, method=4)
    print(k, 'ok')
