# Renderiza os cenarios novos (Blender/Cycles) para ../plates/<chave>_A.png e _B.png
# Uso: python plates.py [--preview] [--res 3456x1944] [--spp 96] [--out pasta] chave...
#   --preview: 960x540, poucas amostras, imagem unica (A+B juntos) em --out, para revisar o cenario parado.
import sys, os, time, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
SETS = {'sal': ('sala', 'd'), 'salE': ('sala', 'e'), 'salN': ('sala', 'n'), 'qto': ('quarto', 'd'), 'qtoN': ('quarto', 'n'),
        'coz': ('cozinha', 'd'), 'por': ('porta', 0), 'porA': ('porta', 1), 'casaD': ('casa', 'd'), 'casaE': ('casa', 'e'), 'casaN': ('casa', 'n')}
TRANSP = {'casaD', 'casaE', 'casaN'}   # ceu transparente (o ceu animado e desenhado ao vivo no video)
a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
prev, res, spp, out, keys, tag = False, (2560, 1440), 28, os.path.join(kit.ROOT, 'plates'), [], ''
i = 0
while i < len(a):
    if a[i] == '--preview': prev = True; res = (960, 540); spp = 24
    elif a[i] == '--res': res = tuple(map(int, a[i + 1].split('x'))); i += 1
    elif a[i] == '--spp': spp = int(a[i + 1]); i += 1
    elif a[i] == '--out': out = a[i + 1]; i += 1
    elif a[i] == '--tag': tag = a[i + 1]; i += 1
    else: keys.append(a[i])
    i += 1
groups = {}
for k in keys:
    groups.setdefault(kit.CAMS[k]['set'], []).append(k)
T0 = time.time()
for st, ks in groups.items():
    mod, var = SETS[st]
    m = importlib.import_module(mod)
    t = time.time()
    m.build(var)
    print(f'[cena] {st}: {len(kit.bpy.data.objects)} objetos, montada em {time.time() - t:.1f} s', flush=True)
    for k in ks:
        kit.render(k, out, res=res, spp=spp, transparent_A=st in TRANSP, layers='F' if prev else 'AB', tag=tag, interior=st not in TRANSP)
print(f'[total] {time.time() - T0:.0f} s')
