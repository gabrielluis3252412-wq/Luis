"""Voz PROVISORIA da Julia (Kokoro-82M, voz pf_dora, roda localmente). Substitua por audio/vozes/JULIA_01.mp3 ... JULIA_08.mp3"""
import json, re, numpy as np, onnxruntime as ort, espeakng_loader, wave, os
from huggingface_hub import hf_hub_download as h
from phonemizer.backend.espeak.wrapper import EspeakWrapper
from phonemizer import phonemize
EspeakWrapper.set_library(espeakng_loader.get_library_path())
try: EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
except AttributeError: os.environ['ESPEAK_DATA_PATH'] = espeakng_loader.get_data_path()
R = 'onnx-community/Kokoro-82M-v1.0-ONNX'
g = lambda f: h(R, f, local_files_only=True)
s = ort.InferenceSession(g('onnx/model.onnx')); voc = json.load(open(g('tokenizer.json')))['model']['vocab']
v = np.fromfile(g('voices/pf_dora.bin'), np.float32).reshape(-1, 1, 256)
ls = [l.strip().split('|')[1] for l in open('data/roteiro.txt', encoding='utf8') if l.startswith('JULIA')]
for i, t in enumerate(ls, 1):
    t = t.replace('?!', '?').replace('Itham', 'Itan')
    p = phonemize(t, language='pt-br', backend='espeak', preserve_punctuation=True, with_stress=True).strip()
    p = p.replace('ʲ', 'j').replace('r', 'ɾ').replace('x', 'x').replace('ɐ̃', 'ɐ̃')
    ids = [voc[c] for c in p if c in voc]
    a = s.run(None, {'input_ids': np.array([[0]+ids+[0]], np.int64), 'style': v[len(ids)], 'speed': np.array([1.08], np.float32)})[0].ravel()
    k = np.where(np.abs(a) > .01)[0]; a = a[max(0, k[0]-800):k[-1]+2400]; a = a/np.abs(a).max()*.9
    w = wave.open(f'audio/julia_provisoria/JULIA_{i:02d}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes((a*32767).astype(np.int16).tobytes()); w.close()
    print(i, round(len(a)/24000, 2), p)
