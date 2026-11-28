# Legendas coloridas (.ass) com o texto EXATO do roteiro, nos tempos reais da narracao
import json, re, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open('sfx.json'))
CY, AM, VM, RX, OU = 'FFF69F', '3FD2FF', '6D4DFF', 'FF6BC8', '2AB8FF'   # cores em BGR: ciano, amarelo, vermelho, roxo, ouro
KW = {'Mahoraga': OU, 'adaptação': OU, 'adaptação.': OU, 'adaptar': OU, 'adaptar.”': OU, 'adaptava': OU, 'roda': OU, 'girar.': OU, 'girando,': OU, 'girar': OU,
      'corpo': CY, 'mente': CY, 'cérebro': CY, 'qualquer': AM, 'coisa.': AM, 'dificuldade': VM, 'difícil,': VM, 'prova': AM, 'fácil.': CY, 'maior': AM, 'nota': AM,
      'primeira': OU, 'corrida.': AM, 'largada,': AM, 'analisava': CY, 'aperfeiçoava': CY, 'última': VM, 'volta,': VM, 'ultrapassou': AM, 'inconformados': VM,
      'gigantes.': RX, 'costas.': RX, 'braços,': RX, 'zigue-zague,': RX, 'adiantava.': VM, 'ridículas.': RX, 'lutas.': VM, 'ringue': AM, 'experiência.': VM,
      'desviava': CY, 'profissional.': AM, 'desesperados': VM, 'perna': RX, 'só.': RX, 'fechados.': RX, 'tropeçar': RX, 'tonto.': RX, 'absurdas.': RX,
      'último': VM, 'combate,': VM, 'tudo?”': AM, 'aprende': CY, 'nunca': OU}
def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f"{h}:{m:02d}:{s:05.2f}"
ev = []
RJ = json.load(open('roteiro.json')); PW = RJ.get('palavras')
for pi, (text, a, b) in enumerate(D['phrases']):
    w = text.split(); ch = []; cur = []
    for x in w:
        cur.append(x)
        if len(cur) >= 4 or (len(cur) >= 2 and re.search(r'[.,!?:…]["]?$', x)): ch.append(cur); cur = []
    if cur:
        if ch and len(cur) == 1 and len(ch[-1]) < 4: ch[-1] += cur
        else: ch.append(cur)
    L = [sum(len(x) + 1 for x in c) for c in ch]; tot = sum(L); t = a; wi = 0
    for c, l in zip(ch, L):
        e = t + (b - a) * l / tot
        if PW and pi < len(PW) and len(PW[pi]) == len(w):  # tempos reais das palavras
            t = PW[pi][wi][1]; wi += len(c); e = PW[pi][wi][1] if wi < len(w) else b
        s = ' '.join('{\\c&H%s&}%s{\\c&HFFFFFF&}' % (KW[x], x) if x in KW else x for x in c)
        ev.append((t, e + (.12 if c is ch[-1] else 0), s)); t = e
hdr = '''[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Cap,Poppins Black,76,&H00FFFFFF,&H00FFFFFF,&H00241018,&H96000000,0,0,0,0,100,100,0,0,1,9,4,2,90,90,330,1

[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
'''
body = ''.join(f"Dialogue: 0,{ts(a)},{ts(b)},Cap,,0,0,0,,{{\\fscx85\\fscy85\\t(0,90,\\fscx100\\fscy100)}}{t}\n" for a, b, t in ev)
open('legendas.ass', 'w', encoding='utf-8').write(hdr + body)
print(len(ev), 'legendas')
