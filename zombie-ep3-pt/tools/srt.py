# Legendas (.srt) para o YouTube no tempo do episodio (voz + pausas sem narracao).
# Uso: python3 tools/srt.py  ->  out/zombie-ep3-pt_pt-BR.srt (portugues) e out/zombie-ep3-pt_en.srt (traducao em ingles)
import json, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
BP = json.load(open(os.path.join(D, 'blocos.json')))              # [inicio, fim, texto pt] no tempo da voz
BE = json.load(open(os.path.join(D, 'blocos_en.json')))           # o mesmo bloco traduzido para o ingles
FIX = {'e nunca mais voltam. O que fazem com elas?': 'e nunca mais voltam. — O que fazem com elas?',
       'Isso não é normal... O que está acontecendo?': 'Isso não é normal... — O que está acontecendo?',
       'observando. Então eles já conheciam essa coisa...': 'observando. — Então eles já conheciam essa coisa...',
       'a caçá-los? Eu vou encontrar minha família.': 'a caçá-los? — Eu vou encontrar minha família.'}
G = [tuple(g) for g in json.load(open(os.path.join(D, 'audio', 'gaps_adj.json')))]
def ep(T, incl): return T + sum(d for a, d, _ in G if a < T or (incl and a <= T))
def ts(t): ms = int(round(t * 1000)); return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'
def split(txt, n=42):   # no maximo duas linhas
    if len(txt) <= n: return txt
    if ' — ' in txt: return txt.replace(' — ', '\n— ', 1)
    w = txt.split(); best = min(range(1, len(w)), key=lambda i: abs(len(' '.join(w[:i])) - len(' '.join(w[i:]))))
    return ' '.join(w[:best]) + '\n' + ' '.join(w[best:])
for lang in ('pt-BR', 'en'):
    cues = []
    for i, (s, e, txt) in enumerate(BP):
        for a, d, _ in G:
            if s < a < e:
                if a - s < .5: s = a
                elif e - a < .5: e = a
        t0, t1 = ep(s, True), ep(e, False)
        txt = txt.strip(); cues.append([t0, max(t1, t0 + .8), BE[i].strip() if lang == 'en' else FIX.get(txt, txt)])
    # a narracao da abertura fria (antes do inicio original; tempos medidos pelo audio.py em audio/abertura.json)
    AB = os.path.join(D, 'audio', 'abertura.json'); tt = json.load(open(AB)) if os.path.exists(AB) else [[11.9, 15.7], [17.2, 19.5]]
    COLD = {'pt-BR': ['Achávamos que os infectados eram a única coisa a temer...', 'Mas outra coisa estava nos caçando.'],
            'en': ['We thought the infected were the only things we had to fear...', 'But something else was hunting us.']}
    cues = [[t0, t1, txt] for (t0, t1), txt in zip(tt, COLD[lang])] + cues
    for i in range(len(cues) - 1): cues[i][1] = min(cues[i][1], cues[i + 1][0] - .02)
    os.makedirs(os.path.join(D, 'out'), exist_ok=True)
    with open(os.path.join(D, 'out', f'zombie-ep3-pt_{lang}.srt'), 'w') as f:
        for i, (a, b, t) in enumerate(cues, 1): f.write(f'{i}\n{ts(a)} --> {ts(b)}\n{split(t)}\n\n')
    print('ok', lang, len(cues), 'legendas, ultima em', ts(cues[-1][1]))
