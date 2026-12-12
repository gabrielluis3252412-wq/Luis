# Transcreve a narracao com o tempo de cada palavra (faster-whisper, offline) -> audio/transcricao.json
import sys, json
from faster_whisper import WhisperModel
m = WhisperModel(sys.argv[2] if len(sys.argv) > 2 else 'medium.en', device='cpu', compute_type='int8', cpu_threads=4)
import librosa
a, _ = librosa.load(sys.argv[1], sr=16000)
segs, info = m.transcribe(a, language=sys.argv[3] if len(sys.argv) > 3 else 'en', word_timestamps=True, beam_size=5, vad_filter=False)
out = []
for s in segs:
    out.append({'t': s.text.strip(), 's': round(s.start, 2), 'e': round(s.end, 2), 'w': [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for w in s.words]})
    print(round(s.start, 1), s.text.strip(), flush=True)
json.dump({'dur': info.duration, 'seg': out}, open('audio/transcricao.json', 'w'), indent=0)
