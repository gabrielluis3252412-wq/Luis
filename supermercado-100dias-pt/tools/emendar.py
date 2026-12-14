# Monta a versao 2 do episodio publicado sem recodificar tudo: copia os GOPs do MP4 anterior que nao mudaram e
# recodifica so os GOPs com quadros refeitos pelo tools/refazer.js. Depois poe o som novo (out/som_publicado.m4a).
# Uso: python3 tools/emendar.py 1080p|2k   (antes: tools/refazer.js e o audio.py; o som_publicado.m4a sai do
#      comeco do tools/codificar.sh, ou com o mesmo comando ffmpeg de la)
# Entrada: out/supermercado-100dias_<v>_v1.mp4 (versao anterior, codificada pelo codificar.sh).
# Saida:   out/supermercado-100dias_<v>.mp4. Leva uns 10 min por versao, contra umas 3 h do codificar.sh.
#
# A emenda so funciona se os cabecalhos H.264 (SPS e PPS) dos trechos novos forem identicos aos do arquivo antigo:
# o x264 em duas passadas grava no PPS um QP inicial (pic_init_qp) que depende da media do filme (27 no 1080p, 26 no
# 2K). Em CRF ele grava o proprio valor do CRF, entao os trechos novos usam CRF 27/26. A "zona" (b=...) multiplica a
# taxa para a qualidade ficar igual a do arquivo antigo (medido num trecho: ~5,4 Mbps no 1080p, ~6,8 no 2K).
# O script confere SPS e PPS de cada trecho novo e para se nao baterem.
import json, os, re, subprocess as sp, sys, tempfile
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
V = sys.argv[1] if len(sys.argv) > 1 else '1080p'
OLD, NEW = f'out/supermercado-100dias_{V}_v1.mp4', f'out/supermercado-100dias_{V}.mp4'
X264 = {'1080p': '-vf scale=1920:1080:flags=lanczos -c:v libx264 -preset slow -crf 27 -x264-params zones=0,1000000,b=2.5 '
                 '-maxrate 9M -bufsize 18M -refs 4 -level 4.2 -pix_fmt yuv420p -g 120',
        '2k': '-c:v libx264 -preset slow -crf 26 -x264-params zones=0,1000000,b=1.75 -maxrate 12M -bufsize 24M -pix_fmt yuv420p -g 120'}[V]
C = json.load(open('corte.json')); CA, CB = C['quadros']; SH = CB - CA   # quadro publicado p = quadro do frames/ - SH (depois do corte)
run = lambda c: sp.run(c, shell=True, check=True, capture_output=True, text=True).stdout

# 1) trechos refeitos (quadros do frames/), pelo proprio refazer.js
out = run('LISTA=1 NODE_PATH=$(npm root -g) node tools/refazer.js')
R = [tuple(map(int, x.split('-'))) for x in re.search(r'quadros: (.*)', out).group(1).split()]
assert all(a >= CB for a, _ in R)
R = [(a - SH, z - SH) for a, z in R]   # no tempo publicado

# 2) quadros-chave (IDR) do arquivo antigo, em indice de quadro
pk = run(f'ffprobe -v error -select_streams v -show_entries packet=pts_time,flags -of csv=p=0 {OLD}').split()
NF = len(pk); K = sorted(round(float(l.split(',')[0]) * 60) for l in pk if 'K' in l.split(',')[1])
assert K[0] == 0
# 3) trechos a recodificar: do quadro-chave antes do inicio ao quadro-chave depois do fim
B = set()
for a, z in R:
    i = max(k for k in K if k <= a); j = min([k for k in K if k > z] + [NF]); B.add((i, j))
M = []
for i, j in sorted(B):
    if M and i <= M[-1][1]: M[-1] = (M[-1][0], max(M[-1][1], j))
    else: M.append((i, j))
cuts = sorted({x for ab in M for x in ab} - {0, NF})
print(V, len(M), 'trechos novos,', sum(j - i for i, j in M), 'de', NF, 'quadros')

T = tempfile.mkdtemp(dir='out')
# 4) o arquivo antigo cortado nos quadros-chave, sem recodificar
run(f'ffmpeg -y -v error -i {OLD} -map 0:v -c copy -f segment -segment_frames {",".join(map(str, cuts))} -reset_timestamps 1 {T}/s%04d.mp4')
edges = [0] + cuts + [NF]; segs = []
for n, (i, j) in enumerate(zip(edges, edges[1:])):
    f = f'{T}/s{n:04d}.mp4'
    if (i, j) in M:   # recodifica a partir dos quadros novos
        g = f'{T}/n{n:04d}.mp4'
        run(f'ffmpeg -y -v error -framerate 60 -start_number {i + SH} -i frames/%05d.jpg -frames:v {j - i} {X264} -video_track_timescale 15360 -an {g}'); f = g
    c = int(run(f'ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 {f}'))
    assert c == j - i, (f, c, j - i); segs.append(f)

# 5) cabecalhos iguais (senao a emenda estraga a imagem)
def hdr(f):
    b = sp.run(f'ffmpeg -v error -i {f} -c:v copy -frames:v 1 -bsf:v h264_mp4toannexb -f h264 -', shell=True, check=True, capture_output=True).stdout
    idx = [m.start() for m in re.finditer(b'\x00\x00\x01', b)]; h = {}
    for k, s in enumerate(idx):
        n = b[s + 3:(idx[k + 1] if k + 1 < len(idx) else len(b))].rstrip(b'\x00')
        if n[0] & 31 in (7, 8): h[n[0] & 31] = n.hex()
    return h
h0 = hdr(OLD)
for f in segs:
    if '/n' in f: assert hdr(f) == h0, ('cabecalho diferente', f, hdr(f), h0)

# 6) junta e poe o som novo
open(f'{T}/lista.txt', 'w').write(''.join(f"file '{os.path.abspath(f)}'\n" for f in segs))
run(f'ffmpeg -y -v error -f concat -safe 0 -i {T}/lista.txt -i out/som_publicado.m4a -map 0:v -map 1:a -c copy -movflags +faststart {NEW}')
n = int(run(f'ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 {NEW}'))
assert n == NF, (n, NF)
print(NEW, run(f'ffprobe -v error -show_entries format=duration,size -of csv=p=0 {NEW}').strip())
sp.run(f'rm -rf {T}', shell=True)
