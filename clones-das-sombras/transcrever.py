# Transcreve uma narracao com o tempo de cada palavra (faster-whisper, offline, CPU).
# Uso: python3 transcrever.py audio/narracao-parte1.mp3 /caminho/fw-medium audio/parte1.json
import sys, json, librosa
from faster_whisper import WhisperModel
a, _ = librosa.load(sys.argv[1], sr=16000)
m = WhisperModel(sys.argv[2], device='cpu', compute_type='int8', cpu_threads=4)
segs, _ = m.transcribe(a, language='pt', word_timestamps=True, beam_size=5, vad_filter=False)
fr, wd = [], []
for s in segs:
    fr.append([s.text.strip(), round(s.start, 2), round(s.end, 2)]); wd.append([[w.word.strip(), round(w.start, 2), round(w.end, 2)] for w in s.words])
    print(fr[-1], flush=True)
json.dump({'fonte': sys.argv[1], 'duracao': round(len(a) / 16000, 3), 'frases': fr, 'palavras': wd}, open(sys.argv[3], 'w'), ensure_ascii=False, indent=1)
