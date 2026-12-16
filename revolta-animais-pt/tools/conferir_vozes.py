# Confere os MP3 do ElevenLabs contra o roteiro: descobre de qual personagem e o arquivo, e se cada fala esta la.
# Uso: /opt/zv/bin/python tools/conferir_vozes.py audio/vozes/ARQUIVO.mp3 [...]
# A transcricao (palavra por palavra, faster-whisper medium) fica em cache ao lado do MP3 (.json, mesmo formato do montar.py).
import json, os, re, subprocess, sys, unicodedata, difflib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vozes import ler_roteiro, VOZES
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def nrm(w): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', w.lower()).encode('ascii', 'ignore').decode())


_model = None
def transcrever(mp3):
    global _model
    js = os.path.splitext(mp3)[0] + '.json'
    if not os.path.exists(js):
        if _model is None:
            from faster_whisper import WhisperModel
            # o modelo baixado em /opt/whisper-medium evita o limite de acessos do huggingface.co
            _model = WhisperModel('/opt/whisper-medium' if os.path.isdir('/opt/whisper-medium') else 'medium', device='cpu', compute_type='int8', cpu_threads=4)
        a16 = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                                           capture_output=True).stdout, np.float32)
        segs, _ = _model.transcribe(a16, language='pt', word_timestamps=True, beam_size=5)
        json.dump([[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words],
                  open(js, 'w'), ensure_ascii=False)
    return [w for w in json.load(open(js)) if nrm(w[0])]


def casar(falas, W):
    """Casa as palavras do roteiro (falas de um personagem) com as transcritas. Devolve, por fala, (achadas, total, t0, t1)."""
    toks = [(i, nrm(w)) for i, t in enumerate(falas) for w in t.split() if nrm(w)]
    sm = difflib.SequenceMatcher(None, [t for _, t in toks], [nrm(w[0]) for w in W], autojunk=False)
    tm = [None] * len(toks); usadas = set()
    for b in sm.get_matching_blocks():
        for j in range(b.size): tm[b.a + j] = W[b.b + j]; usadas.add(b.b + j)
    res = []
    for i in range(len(falas)):
        ks = [k for k, (li, _) in enumerate(toks) if li == i]; got = [tm[k] for k in ks if tm[k]]
        res.append((len(got), len(ks), got[0][1] if got else None, got[-1][2] if got else None))
    return res, usadas


def main():
    rot = ler_roteiro()
    por_voz = {n: [t for _, nn, _, t in rot if nn == n] for n in VOZES}
    for mp3 in sys.argv[1:]:
        W = transcrever(mp3)
        dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3],
                                   capture_output=True, text=True).stdout)
        # qual personagem: o que tem mais palavras casadas, proporcional ao tamanho do texto transcrito
        notas = {}
        for n, falas in por_voz.items():
            res, _ = casar(falas, W)
            notas[n] = sum(r[0] for r in res) / max(1, len(W))
        quem = max(notas, key=notas.get)
        res, usadas = casar(por_voz[quem], W)
        achadas = sum(1 for a, t, *_ in res if t and a / t >= .6)
        print(f'\n=== {mp3}  ({dur:.1f} s, {len(W)} palavras transcritas)')
        print(f'personagem: {quem} ({VOZES[quem][0]})  {notas[quem]:.0%} das palavras casam com o roteiro')
        print(f'falas encontradas: {achadas} de {len(res)}')
        for i, (a, t, t0, t1) in enumerate(res):
            if t and a / t < .6:
                print(f'  FALTA ou diferente ({a}/{t}): {por_voz[quem][i]}')
        # trechos transcritos que nao casam com nenhuma fala (repeticoes, takes extras, palavras trocadas)
        sobra, cur = [], []
        for k, w in enumerate(W):
            if k in usadas:
                if len(cur) >= 3: sobra.append(cur)
                cur = []
            else: cur.append(w)
        if len(cur) >= 3: sobra.append(cur)
        for s in sobra:
            print(f'  texto a mais em {s[0][1]:.1f}-{s[-1][2]:.1f} s: {" ".join(w[0] for w in s)}')


if __name__ == '__main__':
    main()
