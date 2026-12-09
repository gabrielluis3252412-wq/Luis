# Episodio 3: monta audio/narracao.wav a partir dos arquivos por voz do ElevenLabs (audio/vozes/1_narrador.mp3 ... 7_voz_automatica.mp3).
# 1) transcreve cada arquivo palavra por palavra (cache em audio/vozes/*.json);
# 2) acha cada fala do roteiro dentro do arquivo da voz (difflib nas palavras) e corta no silencio em volta;
# 3) junta tudo na ordem do roteiro, com respiros naturais entre as falas.
# A abertura e a primeira frase da gravacao da Margaret (flash-forward), antes do titulo.
# Saidas: audio/narracao.wav (44,1 kHz mono), audio/linhas.json ([falante, texto, inicio, fim] de cada fala)
import json, os, re, subprocess, unicodedata, difflib, numpy as np, soundfile as sf
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
FILES = {'narr': '1_narrador', 'ethan': '2_ethan', 'daniel': '3_daniel', 'marcos': '4_marcos', 'clara': '5_clara', 'margaret': '6_margaret', 'auto': '7_voz_automatica'}

# roteiro na ordem: (falante, texto). 'N' agrupa frases seguidas do narrador num mesmo trecho.
L = [
 ('narr', 'Acordei em um mundo dominado por zumbis... Episódio 3. Eles estão nos observando.'),
 ('narr', 'As sirenes continuavam tocando pela cidade. Ethan e Daniel estavam escondidos atrás de um caminhão, observando a criatura que havia aparecido no telhado.'),
 ('daniel', 'Ethan... ela ainda está olhando para nós.'),
 ('ethan', 'O que é aquela coisa?'),
 ('daniel', 'Não sei. Mas tenho certeza de que ela não é como os outros infectados.'),
 ('narr', 'Ethan percebeu algo estranho. A criatura não estava tentando atacar. Apenas observava, como se estivesse estudando cada movimento deles.'),
 ('ethan', 'Precisamos sair daqui.'),
 ('narr', 'Os dois abandonaram o esconderijo e seguiram por uma rua lateral. Depois de alguns minutos, encontraram um prédio onde algumas pessoas estavam escondidas. Um homem chamado Marcos abriu a porta.'),
 ('marcos', 'Quem são vocês?'),
 ('daniel', 'Sobreviventes. Estamos procurando informações.'),
 ('narr', 'Dentro do prédio, conheceram Clara e outros sobreviventes.'),
 ('clara', 'Vocês estão indo para o centro da cidade?'),
 ('ethan', 'Minha esposa e meus filhos estão lá. Preciso encontrá-los.'),
 ('narr', 'Clara ficou séria.'),
 ('clara', 'Então tome cuidado. Algumas pessoas são levadas para aquele lugar e nunca mais voltam.'),
 ('ethan', 'O que fazem com elas?'),
 ('marcos', 'Ninguém sabe. Dizem que estão sendo transferidas para instalações de segurança.'),
 ('narr', 'Clara entregou um mapa a Ethan.'),
 ('clara', 'Meu irmão desapareceu depois de investigar o hospital antigo. Ele marcou uma passagem de serviço neste mapa. Talvez vocês encontrem alguma resposta lá.'),
 ('narr', 'Ethan pegou o mapa, mas percebeu que Daniel e Marcos trocaram olhares estranhos. Os três seguiram pelo caminho indicado no mapa. Ao entrarem em uma rua estreita, encontraram vários infectados parados, todos olhando na mesma direção. No alto de um prédio estava a criatura. Um dos infectados começou a caminhar até ela. A criatura recuou lentamente e os outros infectados começaram a segui-la.'),
 ('daniel', 'Isso não é normal...'),
 ('ethan', 'O que está acontecendo?'),
 ('daniel', 'Acho que aquela coisa consegue influenciar os outros.'),
 ('narr', 'De repente, a criatura virou a cabeça e olhou diretamente para Ethan. Depois, desapareceu atrás do telhado.'),
 ('marcos', 'Não podemos ficar aqui!'),
 ('narr', 'Os três correram em direção ao hospital. Finalmente, chegaram ao antigo hospital. O lugar estava abandonado, mas alguns equipamentos ainda funcionavam. Seguindo o mapa, encontraram uma passagem lateral que levava a uma sala de segurança. Ethan conseguiu ligar um computador conectado a uma bateria de emergência. Na tela, apareceu uma pasta. Projeto GWT. Registros de observação.'),
 ('ethan', 'Daniel, venha ver isso!'),
 ('narr', 'Os arquivos mostravam fotografias de infectados e criaturas desconhecidas. Até que Ethan encontrou a imagem da mesma criatura que os estava observando.'),
 ('marcos', 'Então eles já conheciam essa coisa...'),
 ('daniel', 'Esse hospital estava envolvido no projeto.'),
 ('narr', 'Ethan tentou abrir outro arquivo, mas a energia acabou. A tela ficou preta. Enquanto procurava alguma coisa que pudesse ajudá-los, Ethan encontrou um gravador e um cartão de memória dentro de uma gaveta. Ao reproduzir o arquivo, reconheceu imediatamente a voz. Era sua mãe, Margaret.'),
 ('margaret', 'Ethan... se você estiver ouvindo isso, alguma coisa deu muito errado. Disseram que nossa família estaria protegida. Prometeram segurança, comida e abrigo. Mas estavam escondendo a verdade.'),
 ('narr', 'Ethan se aproximou do aparelho.'),
 ('margaret', 'Encontre Emily e as crianças. Não confie no centro de evacuação. O GWT não está apenas transformando pessoas. Algumas criaturas estão mudando... estão aprendendo.'),
 ('narr', 'A gravação apresentou uma interferência.'),
 ('margaret', 'Ethan... não deixe que levem sua família para o laboratório.'),
 ('narr', 'A gravação terminou.'),
 ('ethan', 'Minha família está envolvida nisso?'),
 ('daniel', 'Ethan, precisamos sair. Agora!'),
 ('narr', 'Um alarme começou a tocar pelos corredores. Uma mensagem automática foi reproduzida pelos alto-falantes.'),
 ('auto', 'Atenção, sobreviventes. Dirijam-se ao ponto de evacuação mais próximo. O transporte será realizado em breve.'),
 ('narr', 'Ethan guardou o gravador e o cartão de memória.'),
 ('ethan', 'Vamos encontrar esse laboratório. Preciso descobrir o que fizeram com minha família.'),
 ('narr', 'Os três correram para a saída. Mas antes de deixar o hospital, Ethan olhou para o prédio em frente. No telhado estava a criatura. Desta vez, havia outras duas silhuetas semelhantes atrás dela. Marcos também percebeu.'),
 ('marcos', 'Ethan... estamos cercados?'),
 ('narr', 'As três criaturas desapareceram atrás da estrutura do telhado. Naquela noite, Ethan descobriu que o GWT escondia muito mais do que uma epidemia. Existia um laboratório. Existiam criaturas desconhecidas. E sua família parecia estar no centro de tudo. Mas uma pergunta não saía de sua cabeça. Se aquelas criaturas estavam aprendendo a observar os humanos, o que aconteceria quando começassem a caçá-los?'),
 ('ethan', 'Eu vou encontrar minha família. Não importa o que exista naquele laboratório.'),
 ('narr', 'Ethan ainda não sabia, mas aquela criatura já havia começado a segui-los. Fim do episódio 3.'),
]

def nrm(w): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', w.lower()).encode('ascii', 'ignore').decode())
def load(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)

AUD, WRD = {}, {}
model = None
for sp, fn in FILES.items():
    mp3 = f'audio/vozes/{fn}.mp3'; js = f'audio/vozes/{fn}.json'; AUD[sp] = load(mp3)
    if not os.path.exists(js):
        if model is None:
            from faster_whisper import WhisperModel
            model = WhisperModel('medium', device='cpu', compute_type='int8', cpu_threads=4)
        a16 = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
        segs, _ = model.transcribe(a16, language='pt', word_timestamps=True, beam_size=5)
        json.dump([[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words], open(js, 'w'), ensure_ascii=False)
    WRD[sp] = [w for w in json.load(open(js)) if nrm(w[0])]

def env10(a):   # energia a cada 10 ms (dB)
    h = SR // 100; e = np.array([np.sqrt(np.mean(a[i*h:(i+1)*h]**2)) for i in range(len(a) // h)]); return 20 * np.log10(e + 1e-9)

# localiza cada fala no arquivo da sua voz
SEG = []
for sp in FILES:
    idx = [i for i, (s, _) in enumerate(L) if s == sp]
    toks = [(i, nrm(w)) for i in idx for w in L[i][1].split() if nrm(w)]
    W = WRD[sp]; sm = difflib.SequenceMatcher(None, [t for _, t in toks], [nrm(w[0]) for w in W], autojunk=False)
    tm = [None] * len(toks)
    for b in sm.get_matching_blocks():
        for j in range(b.size): tm[b.a + j] = W[b.b + j]
    db = env10(AUD[sp]); floor = np.percentile(db, 95) - 38
    for i in idx:
        ks = [k for k, (li, _) in enumerate(toks) if li == i]; got = [tm[k] for k in ks if tm[k]]
        if not got: raise SystemExit(f'fala nao encontrada: {sp}: {L[i][1]}')
        t0, t1 = got[0][1], got[-1][2]
        # recua ate o silencio antes da primeira palavra (max .35 s) e avanca ate o silencio depois da ultima (max .5 s)
        a0 = int(t0 * 100)
        while a0 > 0 and db[a0 - 1] > floor and t0 * 100 - a0 < 35: a0 -= 1
        a1 = int(t1 * 100)
        while a1 < len(db) - 1 and db[a1] > floor and a1 - t1 * 100 < 50: a1 += 1
        s0, s1 = max(0, a0 / 100 - .03), min(len(AUD[sp]) / SR, a1 / 100 + .06)
        SEG.append((i, sp, s0, s1))
        miss = len(ks) - sum(1 for k in ks if tm[k])
        if miss: print(f'  aviso: {miss} palavra(s) sem par em {sp}: {L[i][1][:50]}')
SEG.sort()

def clip(sp, s0, s1):
    x = AUD[sp][int(s0 * SR):int(s1 * SR)].copy(); f = int(.012 * SR); r = np.linspace(0, 1, f)
    x[:f] *= r; x[-f:] *= r[::-1]; return x
def gap(prev, cur):   # respiro entre falas: conversa rapida entre personagens, um pouco mais quando o narrador entra ou sai
    if prev is None: return 0
    if prev == cur: return .45
    if 'narr' in (prev, cur): return .42
    return .32

# flash-forward: a primeira frase da Margaret
mi = next(k for k, s in enumerate(SEG) if s[1] == 'margaret')
_, _, m0, _ = SEG[mi]; mw = [w for w in WRD['margaret'] if w[1] >= m0 - .05]; mend = next(w[2] for w in mw if nrm(w[0]) == 'errado')
teaser = clip('margaret', m0, mend + .25)
out = [np.zeros(int(.35 * SR)), teaser, np.zeros(int(.9 * SR))]; t = sum(len(x) for x in out) / SR
lines = [['margaret_t', 'Ethan... se você estiver ouvindo isso, alguma coisa deu muito errado.', .35, round(.35 + len(teaser) / SR, 3)]]
PLACE = [('margaret', m0, mend + .25, .35, lines[0][1])]
prev = None
for i, sp, s0, s1 in SEG:
    g = gap(prev, sp); out.append(np.zeros(int(g * SR))); t += g
    x = clip(sp, s0, s1); lines.append([sp, L[i][1], round(t, 3), round(t + len(x) / SR, 3)]); PLACE.append((sp, s0, s1, t, L[i][1])); out.append(x); t += len(x) / SR; prev = sp
out.append(np.zeros(int(1.2 * SR)))
y = np.concatenate(out); sf.write('audio/narracao.wav', (np.clip(y, -1, 1) * 32767).astype(np.int16), SR, subtype='PCM_16')
json.dump(lines, open('audio/linhas.json', 'w'), ensure_ascii=False, indent=0)
# transcricao do audio montado: as palavras de cada arquivo, deslocadas para a posicao da fala (mesmo formato do transcrever.py)
seg = []
for sp, s0, s1, t0, txt in PLACE:
    ws = [[w[0], round(w[1] - s0 + t0, 3), round(min(w[2], s1) - s0 + t0, 3)] for w in WRD[sp] if w[1] >= s0 - .02 and w[1] < s1]
    seg.append({'t': txt, 's': ws[0][1], 'e': ws[-1][2], 'w': ws})
json.dump({'dur': len(y) / SR, 'seg': seg}, open('audio/transcricao.json', 'w'), ensure_ascii=False, indent=0)
print('narracao.wav %.2f s, %d falas' % (len(y) / SR, len(lines)))
for l in lines: print('%7.2f %7.2f %-10s %s' % (l[2], l[3], l[0], l[1][:70]))
