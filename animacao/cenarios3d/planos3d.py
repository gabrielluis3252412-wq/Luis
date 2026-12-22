"""Pontos de vista: nome -> (cenario, estado, [(u, posicao, alvo)...], lente)
Cada ponto (chave) vira uma imagem + profundidade; o video anda em 3D entre as chaves (ver distorce.py)."""
def L(p, a, d=.32):   # par esquerda/direita, camera paralela
    return [(0, (p[0]-d, p[1], p[2]), (a[0]-d, a[1], a[2])), (1, (p[0]+d, p[1], p[2]), (a[0]+d, a[1], a[2]))]
def caminho(K, n):
    out = []
    for f in range(n):
        u = f/(n-1); i = max(j for j in range(len(K)-1) if K[j][0] <= u or j == 0); a, b = K[i], K[i+1]; v = min(1, (u-a[0])/(b[0]-a[0])); mix = lambda p, q: tuple(x+(y-x)*v for x, y in zip(p, q))
        out.append((u, mix(a[1], b[1]), mix(a[2], b[2])))
    return out
V = {
 'casa_geral':   ('house', '', L((0, -10.5, 1.9), (0, 0, 2.05), .5), 34),
 'casa_porta':   ('house', '', L((-1.6, -5.2, 1.35), (-1.6, 1, 1.35)), 34),
 'casa_janela':  ('house', '', L((1.6, -2.6, 1.55), (1.6, 2, 1.55), .2), 32),
 'casa_fechada': ('house', 'fechada', L((.2, -7, 1.5), (.2, 1, 1.5)), 34),
 'campo':        ('field', '', L((0, -7.5, 1.6), (0, 2, 1.6), .45), 32),
 'campo_celeiro':('field', 'celeiro', L((1.5, -9, 1.9), (1.5, 2, 1.9), .5), 30),
 'celeiro_dia':  ('barnext', 'aberto', L((0, -8.5, 1.5), (0, 1, 2.1), .4), 30),
 'cel_int':      ('barnint', 'coberto', L((0, -7, 1.7), (0, 1, 1.45), .4), 30),
 'cel_feno':     ('barnint', 'coberto', L((.6, -4.8, 1.6), (.6, .6, 1.0), .28), 32),
 'cel_fechado':  ('barnint', 'fechado', L((.6, -4.8, 1.6), (.6, .6, 1.0), .28), 32),
 'cel_aberto':   ('barnint', 'aberto', L((.6, -4.8, 1.6), (.6, .6, 1.0), .28), 32),
 'cel_buraco':   ('barnint', 'aberto', L((1.1, -1.5, 2.9), (1.1, .42, -.6), .12), 30),
 'bk_geral':     ('bunker', '', L((-3.2, -7.4, 1.7), (-3.2, 1, 1.6), .4), 30),
 'bk_geral_x':   ('bunker', 'marcado', L((-3.2, -7.4, 1.7), (-3.2, 1, 1.6), .4), 30),
 'bk_estante':   ('bunker', '', L((-5.9, -4.2, 1.5), (-5.9, 1, 1.42)), 30),
 'bk_mesa':      ('bunker', '', L((-.7, -3.9, 1.45), (-.7, 1, 1.4), .3), 30),
 'bk_mesa_x':    ('bunker', 'marcado', L((-.7, -3.9, 1.45), (-.7, 1, 1.4), .3), 30),
 'bk_mesa_antes':('bunker', 'semradio', L((-.7, -3.9, 1.45), (-.7, 1, 1.4), .3), 30),
 'bk_mesa_sem':  ('bunker', 'semradio marcado', L((-.7, -3.9, 1.45), (-.7, 1, 1.4), .3), 30),
 'bk_cama':      ('bunker', 'tv', L((2.6, -4.2, 1.45), (2.6, 1, 1.25)), 30),
 'bk_cama_semtv':('bunker', 'semtv', L((2.6, -4.2, 1.45), (2.6, 1, 1.25)), 30),
 'bk_cama_esc':  ('bunker', 'escuro', L((2.4, -4.2, 1.45), (2.4, 1, 1.25)), 30),
 'bk_tv':        ('bunker', 'tv', L((4.75, -1.1, 1.1), (4.75, 1.6, 1.08), .15), 34),
 'bk_fogao':     ('bunker', 'semtv', L((6.8, -4, 1.45), (6.8, 1, 1.3), .3), 30),
 'bk_banquete':  ('bunker', 'banquete semradio marcado', L((-.9, -4.6, 1.65), (-.9, 1, 1.3)), 30),
 'bk_tampa':     ('bunker', 'escuro', L((-2.7, -2.6, 1.3), (-2.7, 1.3, 2.75), .2), 28),
 'sala':         ('living', '', L((0, -6.6, 1.6), (0, 1, 1.5), .4), 30),
 'sala_sofa':    ('living', '', L((.9, -3.9, 1.4), (.9, 1, 1.25), .3), 30),
 'sala_tv':      ('living', '', L((-2.5, -3.5, 1.35), (-2.5, 1, 1.2), .3), 30),
 'sala_porta':   ('living', 'aberta', L((2.7, -5.4, 1.5), (2.7, 1, 1.4)), 30),
 'frio':         ('living', 'frio', L((0, -6.2, 1.6), (0, 1, 1.5), .4), 30),
 'frio_perto':   ('living', 'frio', L((-1.9, -4.2, 1.5), (-1.9, 1, 1.4), .3), 30),
 'frio_vazio':   ('living', 'frio vazio', L((-1.4, -4.6, 1.5), (-1.4, 1, 1.4), .3), 30),
 'estudio':      ('studio', '', L((0, -4.4, 1.6), (0, 1, 1.6), .25), 32),
 'corte':        ('cutaway', '', L((0, -16.5, -2.4), (0, 0, -2.4), .6), 32),
 'cel_noite':    ('barnext', 'noite', L((0, -8.5, 1.5), (0, 1, 2.1), .4), 30),
 'mv_titulo':  ('house', '', caminho([(0, (-3.5, -17, 5.5), (0, 2, 3)), (1, (0, -10.5, 1.9), (0, 0, 2.05))], 5), 34),
 'mv_escada':  ('shaft', '', caminho([(0, (0, -2.6, .3), (0, .6, -1)), (1, (0, -2.6, -8.6), (0, .6, -9.9))], 9), 26),
 'mv_estantes':('bunker', '', caminho([(0, (-8.0, -1.8, 2.2), (-7.4, 1.6, 2.0)), (.5, (-6.9, -1.7, 1.3), (-6.7, 1.6, 1.2)), (1, (-4.7, -1.8, 1.45), (-4.9, 1.6, 1.4))], 9), 28),
 'mv_passeio': ('bunker', 'semtv', caminho([(0, (2.3, -3.4, 1.5), (2.3, 1, 1.1)), (1, (10.6, -2.9, 1.4), (10.6, 1, 1.05))], 11), 30),
 'mv_corte':   ('cutaway', '', caminho([(0, (2.4, -5.4, -5.6), (2.5, 1, -5.8)), (1, (0, -16.5, -2.4), (0, 0, -2.4))], 6), 32),
 'mv_celeiro': ('barnext', 'noite', caminho([(0, (3.4, -11, 2.8), (.3, 1, 1.9)), (1, (.8, -7.6, .9), (0, 1, 1.9))], 5), 28),
}
