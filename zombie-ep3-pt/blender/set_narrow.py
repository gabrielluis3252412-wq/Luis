# EPISODIO 3, A RUA ESTREITA (noite): rua de 6 m ao longo de +Y (x -3..3) entre predios altos, asfalto molhado, poste de
# luz amarela num braco de parede, neblina baixa. No fim (y=30) uma rua transversal; do outro lado, o predio de 3 andares
# com telhado plano (frente em y=34, borda do telhado em z=11,4) onde a criatura aparece. Os infectados ficam parados no
# meio da rua (y 14..26), todos olhando para o telhado.
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *
from ep2lib import *
from set_city import building
import blib

def build():
    reset(); into('set'); blib.R.seed(401); MM = M()
    box((0, 0, -.06), (300, 300, .1), MM['concd'], 0, name='ground')
    wet = mat('wetasph', (.05, .05, .055), .12, var=.35, scale=2, bump=.25)
    box((0, 12, -.005), (6, 40, .02), wet, 0, name='lane')
    box((0, 32, -.005), (60, 4, .02), wet, 0, name='cross')
    for sx in (-1, 1): box((sx * 3.3, 12, .07), (.6, 40, .14), MM['conc'], .01, name='curb')
    # predios dos dois lados (fachada para a rua)
    for sx, rot in ((-1, math.pi / 2), (1, -math.pi / 2)):
        y = -12
        while y < 29:
            w = R.uniform(7, 11); w = min(w, 30 - y) if 30 - y > 3 else w
            building(sx * (3.6 + 6), y + w / 2, w, 12, R.randint(4, 6), rot, style=R.randint(0, 6), store=R.random() < .4, broken=.35, lit=0, fire_escape=R.random() < .5)
            y += w + .1
    # o predio do fim (telhado da criatura) e vizinhos
    building(0, 40, 16, 12, 3, 0, style=1, store=True, broken=.3, lit=0)
    for (x, y) in ((-3, 43), (3.5, 42.5)): box((x, y, 11.9), (1.6, 1.2, 1.0), MM['metal'], .03, name='ac')
    cyl((5.5, 44, 12.9), 1.0, 2.0, mat('tank', (.3, .28, .26), .7, var=.3, bump=.2), 20)
    for x0 in (-26, 17):
        building(x0 + 8.5 * (1 if x0 > 0 else 1), 40, 16, 12, R.randint(4, 6), 0, style=R.randint(2, 6), store=True, broken=.3, lit=0)
    # escada de incendio, lixeiras, caixas, carro abandonado, cabos no alto
    for (x, y) in ((-2.6, 6), (2.5, 17.5)): box((x, y, .5), (.9, 1.6, 1.0), mat('dump', (.12, .22, .16), .6, var=.3, scale=4, bump=.3), .03)
    car((2.0, 21.5), math.pi / 2 + .05, (.22, .22, .25), 'sedan', dmg=2)
    building(0, -21, 22, 12, 4, math.pi, style=4, store=True, broken=.3, lit=0)   # fecha o fundo da viela (atras do trio)
    for k in range(12): trashbag((R.choice([-2.7, 2.7]) + R.uniform(-.3, .3), R.uniform(-3, 28), 0), R.uniform(.25, .42))
    debris_field(0, 12, 5.5, 36, 220, kinds=('paper', 'paper', 'paperb', 'can', 'rock', 'plank', 'bottle'))
    for y in (4, 12, 21): wires((-3.4, y, 8.5), (3.4, y + 1.5, 9.0), .7, 2)
    # poca d'agua (reflexo)
    for (x, y, r) in ((.8, 3.5, 1.2), (-1.0, 15, 1.6), (.6, 24, 1.3)): cyl((x, y, .006), r, .004, mat('puddle', (.02, .02, .025), .02, var=0, bump=0), 32)
    # ABERTURA FRIA (so as cameras nr_side e nr_low; y < 0 fica atras da camera nr_wide, os planos da historia nao mudam):
    # porta de aco entortada e meio aberta na parede esquerda (y -8,4..-5,6); embaixo dela, o vao preto (o lugar escuro)
    box((-3.42, -7.0, .72), (.04, 2.8, 1.44), mat('void', (.003, .003, .004), .95, var=0, bump=0), 0, name='void')
    box((-3.37, -7.0, 2.1), (.07, 2.8, 1.7), mat('shutter2', (.34, .35, .37), .55, metal=.6, kind='siding', var=.3, scale=1, bump=.6), .005, (math.radians(4), 0, 0), 'shut2')
    box((-3.33, -7.0, 1.28), (.1, 2.8, .07), MM['metal'], .01, (math.radians(4), 0, 0), 'shutbar')
    for y in (-8.5, -5.5): box((-3.34, y, 1.5), (.14, .14, 3.0), MM['metal'], .01, name='post')
    box((-3.34, -7.0, 3.02), (.16, 3.14, .16), MM['metal'], .01, name='lintel')
    trashbag((-2.6, -4.6, 0), .3)
    box((0, -14, -.0065), (6, 12.4, .02), wet, 0, name='lane2')
    for sx in (-1, 1): box((sx * 3.3, -14, .07), (.6, 12.2, .14), MM['conc'], .01, name='curb2')
    box((3.45, -6.2, 3.6), (.4, .08, .08), MM['black'], .01); sph((3.15, -6.2, 3.5), .1, emat('sodium', (1, .62, .25), 10), 1)
    point((3.05, -6.2, 3.3), 150, (1, .6, .28), .15, 'sodium2')
    # luz: noite, lua fria + poste amarelo na parede + brilho da cidade; neblina baixa
    sky('night', .5, .5, stars=1.0)
    sun((math.radians(58), 0, math.radians(200)), .35, (.62, .72, 1.0), .02)
    area((0, 14, 22), (0, 0, 0), 120, (.45, .55, .95), 20, 50, 'moonfill')
    box((3.4, 12.5, 4.6), (.5, .08, .08), MM['black'], .01); sph((3.0, 12.5, 4.5), .12, emat('sodium', (1, .62, .25), 12), 1)
    point((2.9, 12.5, 4.3), 260, (1, .6, .28), .15, 'sodium')
    area((0, 36, 6), (math.radians(90), 0, 0), 120, (.5, .6, 1.0), 16, 8, 'endfill')
    fogbox((0, 14, 1.5), (14, 44, 3), .012, (.7, .75, .9), .2, 'fog')
    blib.EXPO['v'] = float(os.environ.get('EXPN', .3))
    cam('nr_wide', (1.2, -3.0, 1.65), (0, 36, 6.5), 24)
    cam('nr_roof', (-.6, 9, 1.65), (0, 34, 11.8), 50)
    cam('nr_trio', (-1.2, 6.5, 1.45), (.6, 1.5, 1.3), 30)
    cam('nr_mob', (2.0, 8.0, 1.0), (-.5, 26, 3.5), 24)
    cam('nr_side', (2.5, -5.4, 1.1), (-3.6, -6.2, .95), 22)    # abertura fria: de lado, o vao preto da porta de aco
    cam('nr_low', (-2.0, -9.6, .25), (-3.45, -6.6, .55), 28)   # abertura fria: rente ao chao, a lanterna caida e o vao

if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    pv = 'pv' in a; only = [x for x in a if x != 'pv'] or None
    build()
    if pv: render_all(only, samples=12, scale=25)
    else: render_all(only, samples=32)
