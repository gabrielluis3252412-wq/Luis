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
    # a abertura fria (antes do inicio original): os gritos do policial e, se houver, o narrador. Tempos medidos pelo
    # audio.py em audio/abertura.json ([quem, inicio, fim]); sem o arquivo, os tempos previstos no engine/cold.js
    AB = os.path.join(D, 'audio', 'abertura.json')
    tt = json.load(open(AB)) if os.path.exists(AB) else []
    if not any(x[0] == 'pol' for x in tt): tt = [['pol', .45, 1.25], ['pol', 5.75, 7.0], ['pol', 11.95, 12.75], ['pol', 12.85, 14.95]] + [x for x in tt if x[0] == 'narr']
    COLD = {'pt-BR': {'pol': ['Socorro!', 'Socorro! Alguém me ajuda!', 'Socorro!', 'Socorrooo!'],
                      'narr': ['Achávamos que os infectados eram a única coisa a temer... Mas outra coisa estava nos caçando.']},
            'en': {'pol': ['Help!', 'Help! Somebody help me!', 'Help!', 'Heeelp!'],
                   'narr': ['We thought the infected were the only things we had to fear... But something else was hunting us.']}}
    cc, k = [], {'pol': 0, 'narr': 0}
    for who, t0, t1 in tt:
        L = COLD[lang][who]
        if k[who] < len(L): cc.append([t0, max(t1, t0 + .8), L[k[who]]]); k[who] += 1
    cues = cc + cues
    for i in range(len(cues) - 1): cues[i][1] = min(cues[i][1], cues[i + 1][0] - .02)
    os.makedirs(os.path.join(D, 'out'), exist_ok=True)
    with open(os.path.join(D, 'out', f'zombie-ep3-pt_{lang}.srt'), 'w') as f:
        for i, (a, b, t) in enumerate(cues, 1): f.write(f'{i}\n{ts(a)} --> {ts(b)}\n{split(t)}\n\n')
    print('ok', lang, len(cues), 'legendas, ultima em', ts(cues[-1][1]))
