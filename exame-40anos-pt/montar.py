# Monta audio/narracao.wav a partir dos MP3 por voz do ElevenLabs (audio/vozes/), na ordem do roteiro_pt-BR.md.
# 1) cada voz pode vir em partes (_parte1, _parte2) e com falas refeitas (_extra1...): as partes sao emendadas;
#    um _extra substitui a fala que ele contem;
# 2) acha cada fala no arquivo da sua voz (difflib nas palavras transcritas; o cache .json vem do tools/conferir_vozes.py)
#    e corta no silencio em volta (recua mais quando a fala comeca com risada);
# 3) junta tudo na ordem do roteiro, com respiros curtos (comedia: conversa rapida).
# Saidas: audio/narracao.wav (44,1 kHz mono), audio/linhas.json ([n, falante, cena, texto, inicio, fim]),
#         audio/transcricao.json (palavras com tempo no audio montado, formato do transcrever.py)
import json, os, re, sys, glob, subprocess, difflib, numpy as np, soundfile as sf
os.chdir(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, 'tools')
from vozes import ler_roteiro, VOZES
from conferir_vozes import nrm as _nrm, transcrever
SR = 44100
ALIAS = {'itam': 'itham', 'itan': 'itham', 'ethan': 'itham', 'hahahaha': 'hahaha', 'haha': 'hahaha', 'ah': 'ah', 'aah': 'ah'}
# gritos esticados (MALDITOOOO, ITHAAAAAM, MÃEEEE, AAAAAAAAH): letras repetidas 3 vezes ou mais viram uma so, no roteiro e no Whisper
PLACEHOLDER = {}   # voz que ainda nao chegou: silencio com a duracao estimada (o tempo fica reservado)
def nrm(w): w = re.sub(r'(.)\1{2,}', r'\1', _nrm(w)); return ALIAS.get(w, w)
# palavras que o Whisper junta numa so ("Seusé"): divididas em duas, com o tempo repartido
SPLIT = {'seuse': ['Seu', 'Zé'], 'seuze': ['Seu', 'Zé']}
def split_words(W):
    out = []
    for w in W:
        k = _nrm(w[0])
        if k in SPLIT:
            ps = SPLIT[k]; d = (w[2] - w[1]) / len(ps)
            out += [[p, w[1] + i * d, w[1] + (i + 1) * d] for i, p in enumerate(ps)]
        else: out.append(w)
    return out

def load(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
def env10(a):
    h = SR // 100; n = len(a) // h; e = np.sqrt((a[:n * h].reshape(n, h) ** 2).mean(1)); return 20 * np.log10(e + 1e-9)

ROT = ler_roteiro()
L = [(VOZES[n][1], n, c, t) for c, n, _, t in ROT]   # (chave, nome, cena, texto)

# ---- audio de cada voz: partes emendadas (com 0,6 s de silencio) e palavras com o tempo deslocado
AUD, WRD, EXTRA = {}, {}, {}
for nome, (arq, sp) in VOZES.items():
    fs = sorted(glob.glob(f'audio/vozes/{arq}.mp3') + glob.glob(f'audio/vozes/{arq}_parte*.mp3'))
    if not fs:
        if not any(l[0] == sp for l in L): continue
        print(f'  AVISO: faltando audio/vozes/{arq}.mp3 -> silencio no lugar das falas'); PLACEHOLDER[sp] = 1; continue
    parts, words, t = [], [], 0.
    for f in fs:
        a = load(f); W = split_words(transcrever(f))
        words += [[w[0], w[1] + t, w[2] + t] for w in W]; parts += [a, np.zeros(int(.6 * SR))]; t += len(a) / SR + .6
    AUD[sp] = np.concatenate(parts); WRD[sp] = [w for w in words if nrm(w[0])]
    for f in sorted(glob.glob(f'audio/vozes/{arq}_extra*.mp3')):
        EXTRA.setdefault(sp, []).append((load(f), [w for w in split_words(transcrever(f)) if nrm(w[0])]))

def localizar(sp, idx, aud, W):
    """Acha as falas idx (indices de L) dentro de (aud, W). Devolve {i: (s0, s1, palavras, faltando)}."""
    toks = [(i, nrm(w)) for i in idx for w in L[i][3].split() if nrm(w)]
    sm = difflib.SequenceMatcher(None, [t for _, t in toks], [nrm(w[0]) for w in W], autojunk=False)
    tm = [None] * len(toks)
    for b in sm.get_matching_blocks():
        for j in range(b.size): tm[b.a + j] = W[b.b + j]
    db = env10(aud); floor = np.percentile(db, 95) - 38; out = {}
    for n, i in enumerate(idx):
        ks = [k for k, (li, _) in enumerate(toks) if li == i]; got = [tm[k] for k in ks if tm[k]]
        if not got:
            # fala sem palavra reconhecida: fica entre a fala anterior e a seguinte
            prev = out.get(idx[n - 1]) if n else None
            nxt = next((tm[k] for k, (li, _) in enumerate(toks) if li in idx[n + 1:] and tm[k]), None)
            if prev is None or nxt is None: raise SystemExit(f'fala nao encontrada: {sp}: {L[i][3]}')
            a0 = int(prev[1] * 100) + 5; a1 = int(nxt[1] * 100) - 5
            while a0 < a1 and db[a0] < floor: a0 += 1
            while a1 > a0 and db[a1] < floor: a1 -= 1
            if a1 - a0 < 10: raise SystemExit(f'fala nao encontrada: {sp}: {L[i][3]}')
            out[i] = (a0 / 100 - .03, a1 / 100 + .08, [], len(ks)); continue
        t0, t1 = got[0][1], got[-1][2]
        # risada no comeco (ou palavras iniciais nao reconhecidas): recua ate 2 s; senao 0,35 s
        first_ok = next(k for k in ks if tm[k]) == ks[0]
        back = 35 if first_ok and not re.match(r'\s*(ha|rá|hi|a{3})', L[i][3], re.I) else 200
        a0 = int(t0 * 100); prev_end = out[idx[n - 1]][1] * 100 if n and idx[n - 1] in out else 0
        while a0 > prev_end + 2 and (db[a0 - 1] > floor or (back > 35 and db[max(0, a0 - 25):a0].max() > floor)) and t0 * 100 - a0 < back: a0 -= 1
        a1 = int(t1 * 100)
        # risada no fim da fala ("meu xuxu! Hahaha!"): o Whisper nao transcreve a risada, entao avanca ate 2,5 s
        fwd = 250 if re.search(r'(ha){2,}!?\s*$', L[i][3], re.I) else 50
        nxt0 = next((tm[k][1] for k, (li, _) in enumerate(toks) if li in idx[n + 1:] and tm[k]), None)
        lim = int(nxt0 * 100) - 5 if nxt0 else len(db) - 1
        while a1 < min(len(db) - 1, lim) and (db[a1] > floor or (fwd > 50 and db[a1:a1 + 25].max() > floor)) and a1 - t1 * 100 < fwd: a1 += 1
        out[i] = (max(0, a0 / 100 - .03), min(len(aud) / SR, a1 / 100 + .06), got, len(ks) - len(got))
    return out

SEG = {}
for i, l in enumerate(L):
    if l[0] in PLACEHOLDER:
        d = len(l[3].split()) / 2.6 + .3; SEG[i] = (l[0], np.zeros(int(d * SR) + 10), 0., d, [])
for sp in AUD:
    idx = [i for i, l in enumerate(L) if l[0] == sp]
    for i, (s0, s1, got, miss) in localizar(sp, idx, AUD[sp], WRD[sp]).items():
        SEG[i] = (sp, AUD[sp], s0, s1, got)
        if miss: print(f'  aviso: {miss} palavra(s) sem par em {sp}: {L[i][3][:60]}')
    # falas refeitas: o _extra que casar melhor com uma fala a substitui
    for aud, W in EXTRA.get(sp, []):
        best = max(idx, key=lambda i: difflib.SequenceMatcher(None, [nrm(w) for w in L[i][3].split()], [nrm(w[0]) for w in W]).ratio())
        s0, s1, got, _ = localizar(sp, [best], aud, W)[best]
        SEG[best] = (sp, aud, s0, s1, got); print(f'  extra usado em {sp}: {L[best][3][:60]}')

def clip(aud, s0, s1):
    x = aud[int(s0 * SR):int(s1 * SR)].copy(); f = int(.012 * SR); r = np.linspace(0, 1, f)
    x[:f] *= r; x[-f:] *= r[::-1]; return x
def gap(prev, cur):
    if prev is None: return .3
    if prev[0] == cur[0]: return .4
    if 'narr' in (prev[0], cur[0]): return .45
    return .3

out, lines, seg, t, prev = [], [], [], 0., None
for i, l in enumerate(L):
    sp, aud, s0, s1, got = SEG[i]
    g = gap(prev, l); out.append(np.zeros(int(g * SR))); t += g
    x = clip(aud, s0, s1)
    lines.append([i, sp, l[2], l[3], round(t, 3), round(t + len(x) / SR, 3)])
    ws = [[w[0], round(w[1] - s0 + t, 3), round(min(w[2], s1) - s0 + t, 3)] for w in got]
    if ws: seg.append({'t': l[3], 's': ws[0][1], 'e': ws[-1][2], 'w': ws})
    out.append(x); t += len(x) / SR; prev = l
out.append(np.zeros(int(1.0 * SR)))
y = np.concatenate(out)
os.makedirs('audio', exist_ok=True)
sf.write('audio/narracao.wav', (np.clip(y, -1, 1) * 32767).astype(np.int16), SR, subtype='PCM_16')
json.dump(lines, open('audio/linhas.json', 'w'), ensure_ascii=False, indent=0)
json.dump({'dur': len(y) / SR, 'seg': seg}, open('audio/transcricao.json', 'w'), ensure_ascii=False, indent=0)
print('narracao.wav %.2f s (%.1f min), %d falas' % (len(y) / SR, len(y) / SR / 60, len(lines)))
if '-v' in sys.argv:
    for l in lines: print('%3d %7.2f %7.2f %-8s %s' % (l[0], l[4], l[5], l[1], l[3][:70]))
