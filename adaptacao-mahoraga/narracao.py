# Narracao PROVISORIA (voz sintetizada offline: espeak-ng + MBROLA br3, portugues do Brasil) -- so serve de guia de tempo.
# Gera audio/narracao.wav e roteiro.json com o texto de cada frase, o tempo de cada frase
# e o tempo REAL de cada palavra (eventos de palavra do proprio espeak-ng, via libespeak-ng).
# Quando a narracao definitiva (ex.: ElevenLabs) estiver pronta, use alinhar_dtw.py.
import ctypes, json, os, subprocess, wave, numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
# (texto exato do roteiro [legenda], texto falado [pronuncia ajustada, mesmo numero de palavras], pausa depois em s)
R = [
 ("E se você tivesse o poder de adaptação do Mahoraga na vida real?", "E se você tivesse o poder de adaptação do Marrorága na vida real?", .6),
 ("Tudo começou quando você percebeu que seu corpo e sua mente podiam se adaptar a absolutamente qualquer coisa.", "Tudo começou quando você percebeu que seu corpo e sua mente podiam se adaptar a absolutamente qualquer coisa.", .55),
 ("Na escola, você sempre teve dificuldade para aprender.", "Na escola, você sempre teve dificuldade para aprender.", .4),
 ("Mas, durante uma prova extremamente difícil, a roda acima da sua cabeça começou a girar.", "Mas, durante uma prova extremamente difícil, a roda acima da sua cabeça começou a girar.", .45),
 ("Seu cérebro passou a analisar cada fórmula e cada questão.", "Seu cérebro passou a analisar cada fórmula e cada questão.", .35),
 ("Em poucos minutos, aquilo que parecia impossível se tornou fácil.", "Em poucos minutos, aquilo que parecia impossível se tornou fácil.", .45),
 ("Quando as notas saíram, você havia tirado a maior nota da turma.", "Quando as notas saíram, você havia tirado a maior nota da turma.", .45),
 ("Mas essa era apenas a primeira adaptação.", "Mas essa era apenas a primeira adaptação.", .6),
 ("Você decidiu testar seu poder em uma corrida.", "Você decidiu testar seu poder em uma corrida.", .45),
 ("Na largada, todos dispararam na sua frente.", "Na largada, todos dispararam na sua frente.", .4),
 ("Porém, a cada segundo, seu corpo analisava a velocidade dos adversários e aperfeiçoava seus movimentos.", "Porém, a cada segundo, seu corpo analisava a velocidade dos adversários e aperfeiçoava seus movimentos.", .45),
 ("Na última volta, você ultrapassou todos.", "Na última volta, você ultrapassou todos.", .5),
 ("Os atletas ficaram inconformados e começaram a tentar de tudo para vencer você.", "Os atletas ficaram inconformados e começaram a tentar de tudo para vencer você.", .45),
 ("Um deles começou a correr dando passos gigantes.", "Um deles começou a correr dando passos gigantes.", .35),
 ("Outro tentou correr de costas.", "Outro tentou correr de costas.", .35),
 ("Um terceiro começou a fazer movimentos exagerados com os braços, achando que conseguiria confundir sua adaptação.", "Um terceiro começou a fazer movimentos exagerados com os braços, achando que conseguiria confundir sua adaptação.", .45),
 ("Teve até um que começou a correr em zigue-zague, acreditando que você não conseguiria acompanhar sua trajetória.", "Teve até um que começou a correr em zigue-zague, acreditando que você não conseguiria acompanhar sua trajetória.", .45),
 ("Mas não adiantava.", "Mas não adiantava.", .4),
 ("A roda continuava girando, e seu corpo se adaptava até às estratégias mais ridículas.", "A roda continuava girando, e seu corpo se adaptava até às estratégias mais ridículas.", .6),
 ("Então chegou o desafio das lutas.", "Então chegou o desafio das lutas.", .45),
 ("Você entrou no ringue sem nenhuma experiência.", "Você entrou no ringue sem nenhuma experiência.", .4),
 ("No primeiro combate, mal conseguia acompanhar os movimentos do adversário.", "No primeiro combate, mal conseguia acompanhar os movimentos do adversário.", .4),
 ("Mas a roda começou a girar.", "Mas a roda começou a girar.", .45),
 ("No segundo confronto, você já desviava de golpes que nunca tinha visto.", "No segundo confronto, você já desviava de golpes que nunca tinha visto.", .4),
 ("No terceiro, seus movimentos pareciam os de um lutador profissional.", "No terceiro, seus movimentos pareciam os de um lutador profissional.", .45),
 ("Os adversários começaram a ficar desesperados e tentaram de tudo para superar você.", "Os adversários começaram a ficar desesperados e tentaram de tudo para superar você.", .45),
 ("Um deles começou a lutar pulando em uma perna só.", "Um deles começou a lutar pulando em uma perna só.", .35),
 ("Outro atacava de olhos fechados.", "Outro atacava de olhos fechados.", .35),
 ("Um terceiro fingia tropeçar para tentar confundir seus movimentos.", "Um terceiro fingia tropeçar para tentar confundir seus movimentos.", .4),
 ("Teve até um que começou a girar antes de atacar, achando que conseguiria deixá-lo tonto.", "Teve até um que começou a girar antes de atacar, achando que conseguiria deixá-lo tonto.", .45),
 ("Mas não adiantava.", "Mas não adiantava.", .4),
 ("A roda continuava girando, e você se adaptava até às estratégias mais absurdas.", "A roda continuava girando, e você se adaptava até às estratégias mais absurdas.", .6),
 ("Até que, no último combate, seu oponente perguntou:", "Até que, no último combate, seu oponente perguntou:", .4),
 ("“Como podemos derrotar alguém que aprende com tudo?”", "Como podemos derrotar alguém que aprende com tudo?", .5),
 ("E você respondeu:", "E você respondeu:", .45),
 ("“Vocês não estão enfrentando alguém que já sabe fazer tudo…", "Vocês não estão enfrentando alguém que já sabe fazer tudo...", .5),
 ("Estão enfrentando alguém que nunca para de se adaptar.”", "Estão enfrentando alguém que nunca para de se adaptar.", 0),
]
SPEED = int(os.environ.get('SPEED', 170)); LEAD = .18

# ---- libespeak-ng direto (para receber os eventos de palavra com a posicao no audio) ----
L = ctypes.CDLL('libespeak-ng.so.1')
class EVID(ctypes.Union): _fields_ = [('number', ctypes.c_int), ('name', ctypes.c_char_p), ('string', ctypes.c_char * 8)]
class EV(ctypes.Structure): _fields_ = [('type', ctypes.c_int), ('unique_identifier', ctypes.c_uint), ('text_position', ctypes.c_int), ('length', ctypes.c_int),
                                       ('audio_position', ctypes.c_int), ('sample', ctypes.c_int), ('user_data', ctypes.c_void_p), ('id', EVID)]
CB = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(ctypes.c_short), ctypes.c_int, ctypes.POINTER(EV))
L.espeak_Initialize.restype = ctypes.c_int
L.espeak_Synth.argtypes = [ctypes.c_void_p, ctypes.c_size_t, ctypes.c_uint, ctypes.c_int, ctypes.c_uint, ctypes.c_uint, ctypes.c_void_p, ctypes.c_void_p]
base_sr = L.espeak_Initialize(2, 0, None, 0)  # AUDIO_OUTPUT_SYNCHRONOUS
BUF, EVS, RATE = [], [], [base_sr]
def _cb(wav, n, ev):
    if wav and n > 0: BUF.append(np.ctypeslib.as_array(wav, shape=(n,)).astype(np.float64) / 32768)
    i = 0
    while ev[i].type != 0:
        e = ev[i]
        if e.type in (1, 7): EVS.append((e.text_position, e.length, e.audio_position))  # palavra / fonema (MBROLA so manda fonemas)
        elif e.type == 8: RATE[0] = e.id.number
        i += 1
    return 0
_c = CB(_cb); L.espeak_SetSynthCallback(_c)
if L.espeak_SetVoiceByName(b'mb-br3') != 0: raise SystemExit('voz mb-br3 nao encontrada (apt-get install espeak-ng mbrola mbrola-br3)')
L.espeak_SetParameter(1, SPEED, 0); L.espeak_SetParameter(3, 38, 0); L.espeak_SetParameter(7, 2, 0)
def synth(text):
    BUF.clear(); EVS.clear(); b = text.encode('utf-8') + b'\0'
    L.espeak_Synth(b, len(b), 0, 1, 0, 1, None, None); L.espeak_Synchronize()
    return (np.concatenate(BUF) if BUF else np.zeros(10)), list(EVS), RATE[0]

def tokens(s):  # palavras (separadas por espaco) com a posicao do 1o caractere
    out, i = [], 0
    for w in s.split(' '):
        if w: out.append((w, i))
        i += len(w) + 1
    return out
def ff(a, sr_in, af):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr_in), '-ac', '1', '-i', '-', '-af', af, '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'],
                       input=a.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).astype(np.float64)
AF = ('rubberband=pitch=0.94:formant=preserved,highpass=f=70,equalizer=f=180:t=q:w=1:g=3,equalizer=f=3200:t=q:w=1.2:g=2,'
      'acompressor=threshold=-20dB:ratio=3:attack=5:release=80')
parts, ph, pw, t = [np.zeros(int(LEAD * SR))], [], [], LEAD
for txt, spk, gap in R:
    raw, ev, sr = synth(spk); a = ff(raw, sr, AF)
    env = np.convolve(np.abs(a), np.ones(441) / 441, 'same'); on = np.where(env > .012 * env.max())[0]
    i0, i1 = (on[0], on[-1] + 1) if len(on) else (0, len(a)); a = a[i0:i1]; off = i0 / SR; dur = len(a) / SR
    a = a / max(1e-6, np.max(np.abs(a))) * .85
    st = [max(0., e[2] / 1000 - off) for e in ev]
    dw, sw = txt.split(), [w for w, _ in tokens(spk)]
    if len(dw) != len(sw): raise SystemExit(f'numero de palavras diferente: {txt!r} x {spk!r}')
    toks = tokens(spk); ws = [None] * len(toks)
    for (tp, ln, ap), s0 in zip(ev, st):   # 1o evento cuja posicao no texto e o inicio da palavra
        for j, (w, c) in enumerate(toks):
            if tp == c + 1 and ws[j] is None: ws[j] = s0
    for j in range(len(ws)):               # palavras sem evento: interpola
        if ws[j] is None: ws[j] = ws[j - 1] + .12 if j else 0.
    ws[0] = 0.
    for j in range(1, len(ws)): ws[j] = min(max(ws[j], ws[j - 1] + .05), dur - .05)
    words = [[dw[j], round(t + ws[j], 3), round(t + (ws[j + 1] - .02 if j + 1 < len(ws) else dur), 3)] for j in range(len(ws))]
    ph.append([txt, round(t, 3), round(t + dur, 3)]); pw.append(words)
    parts += [a, np.zeros(int(gap * SR))]; t += dur + gap
v = np.concatenate(parts)
os.makedirs('audio/provisoria', exist_ok=True)
for f in ('audio/narracao.wav', 'audio/provisoria/narracao.wav'):
    w = wave.open(f, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(v, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
R2 = {'fonte': 'provisoria (espeak-ng mb-br3)', 'duracao': round(len(v) / SR, 3), 'frases': ph, 'palavras': pw}
for f in ('roteiro.json', 'audio/provisoria/roteiro.json'): json.dump(R2, open(f, 'w'), ensure_ascii=False, indent=1)
for (p, a, b), ws in zip(ph, pw): print(f'{a:6.2f}-{b:6.2f}  {p}')
print('narracao', round(len(v) / SR, 2), 's,', len(ph), 'frases | eventos de palavra ok')
