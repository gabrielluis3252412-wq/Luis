#!/usr/bin/env python3
"""Corta as falas dos arquivos de voz, alinha as palavras para as legendas
e monta data/timeline.json com o tempo de cada evento do episodio."""
import json, os, re, subprocess, unicodedata, difflib, glob
import numpy as np

ROOT = os.path.dirname(os.path.abspath(__file__))
FPS = 30
SR = 48000
VOZES = os.path.join(ROOT, "audio", "vozes")
FALAS = os.path.join(ROOT, "audio", "falas")
os.makedirs(FALAS, exist_ok=True)

CARD_DUR = {0: 3.6, 83: 4.0}
DEFAULT_CARD = 2.6
SFX_DUR = {"knock": 2.2}


def norm(w):
    w = unicodedata.normalize("NFD", w.lower())
    w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", w)


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR),
                          "-f", "s16le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def save(path, a):
    a = np.clip(a, -1, 1)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1",
                    "-i", "-", path], input=a.astype(np.float32).tobytes(), check=True)


# ---------- roteiro ----------
events = []
for line in open(os.path.join(ROOT, "data", "roteiro.txt"), encoding="utf-8"):
    line = line.rstrip("\n")
    if not line:
        continue
    parts = line.split("|")
    kind = parts[0]
    if kind == "CARD":
        events.append({"type": "card", "title": parts[1], "sub": parts[2] if len(parts) > 2 else ""})
    elif kind == "SFX":
        events.append({"type": "sfx", "name": parts[1]})
    else:
        events.append({"type": "line", "who": kind, "text": parts[1]})

transcripts = json.load(open(os.path.join(ROOT, "data", "transcripts.json"), encoding="utf-8"))
tx_by_who = {}
for name, d in transcripts.items():
    for who in ["ITHAM", "LUIS", "NARRADOR", "RADIO", "JORNALISTA", "VOZ", "JULIA"]:
        pass
MAP = {"Otto": "VOZ", "Slow__Confident": "ITHAM", "_4_": "LUIS", "_5_": "RADIO",
       "Fernando": "JORNALISTA", "Deep__Smooth": "NARRADOR", "JULIA": "JULIA"}
for name, d in transcripts.items():
    for k, who in MAP.items():
        if k in name:
            tx_by_who[who] = d["words"]

# ---------- alinhamento por personagem ----------
lines_by_who = {}
for i, e in enumerate(events):
    if e["type"] == "line":
        lines_by_who.setdefault(e["who"], []).append(i)

audio_cache = {}
for who, idxs in lines_by_who.items():
    src = os.path.join(VOZES, who + ".mp3")
    words = tx_by_who.get(who)
    if not os.path.exists(src) or not words:
        for n_, i in enumerate(idxs):
            e = events[i]
            # arquivo por fala: audio/vozes/JULIA_01.mp3 ... (definitivo) ou audio/julia_provisoria/JULIA_01.wav
            cand = [os.path.join(VOZES, f"{who}_{n_+1:02d}.mp3"), os.path.join(VOZES, f"{who}_{n_+1:02d}.wav"),
                    os.path.join(ROOT, "audio", who.lower() + "_provisoria", f"{who}_{n_+1:02d}.wav")]
            f = next((c for c in cand if os.path.exists(c)), None)
            if f:
                seg = load(f); k = np.where(np.abs(seg) > .012)[0]; seg = seg[max(0, k[0] - 3000):k[-1] + 9000]
                rms = np.sqrt(np.mean(seg[np.abs(seg) > .02] ** 2)); seg = np.clip(seg * .17 / rms, -1, 1)
                clip = os.path.join(FALAS, f"{i:03d}_{who}.wav"); save(clip, seg)
                e["clip"] = os.path.relpath(clip, ROOT); e["dur"] = round(len(seg) / SR, 3)
                toks = e["text"].split(); pes = np.array([len(norm(w)) + 1.2 + (2.5 if w[-1] in ".!?," else 0) for w in toks])
                lim = .06 + np.concatenate([[0], np.cumsum(pes) / pes.sum()]) * (e["dur"] - .2)
                e["words"] = [[w, round(float(lim[k]), 3), round(float(lim[k + 1]), 3)] for k, w in enumerate(toks)]
                hop = SR // FPS; env = np.array([np.sqrt(np.mean(seg[q * hop:(q + 1) * hop] ** 2)) for q in range(int(np.ceil(len(seg) / hop)))])
                e["env"] = [round(float(x), 3) for x in np.clip(env / np.percentile(env, 95), 0, 1)]
                e["provisoria"] = "provisoria" in f
                continue
            n = len(e["text"])
            e["dur"] = round(0.45 + n / 15.0, 2)
            e["clip"] = None
            toks = e["text"].split()
            step = (e["dur"] - 0.3) / max(1, len(toks))
            e["words"] = [[w, 0.15 + k * step, 0.15 + (k + 1) * step] for k, w in enumerate(toks)]
            e["env"] = None
            e["placeholder"] = True
        continue
    audio = load(src)
    # tokens do roteiro (com indice da linha)
    stoks = []
    for i in idxs:
        for w in events[i]["text"].split():
            if norm(w):
                stoks.append((i, w))
    wt = [(norm(w[2]), w[0], w[1]) for w in words if norm(w[2])]
    sm = difflib.SequenceMatcher(None, [norm(w) for _, w in stoks], [w[0] for w in wt], autojunk=False)
    times = [None] * len(stoks)
    for op, a0, a1, b0, b1 in sm.get_opcodes():
        if op == "equal" or (op == "replace" and a1 - a0 == b1 - b0):
            for k in range(a1 - a0):
                times[a0 + k] = (wt[b0 + k][1], wt[b0 + k][2])
        elif op == "replace":
            t0, t1 = wt[b0][1], wt[b1 - 1][2]
            n = a1 - a0
            for k in range(n):
                times[a0 + k] = (t0 + (t1 - t0) * k / n, t0 + (t1 - t0) * (k + 1) / n)
    # interpola faltantes
    for k in range(len(times)):
        if times[k] is None:
            prev = next((times[j][1] for j in range(k - 1, -1, -1) if times[j]), 0.0)
            nxt = next((times[j][0] for j in range(k + 1, len(times)) if times[j]), prev + 0.4)
            times[k] = (prev, max(prev + 0.05, min(nxt, prev + 0.4)))
    # agrupa por linha
    per_line = {}
    for (i, w), tt in zip(stoks, times):
        per_line.setdefault(i, []).append([w, tt[0], tt[1]])
    order = idxs
    for n_, i in enumerate(order):
        ws = per_line[i]
        start = ws[0][1]
        end = ws[-1][2]
        # limites: nao invadir a fala seguinte/anterior
        prev_end = per_line[order[n_ - 1]][-1][2] if n_ > 0 else 0
        next_start = per_line[order[n_ + 1]][0][1] if n_ + 1 < len(order) else len(audio) / SR
        a = max(prev_end, start - 0.12)
        b = min(next_start - 0.02, end + 0.35)
        if b - a < 0.3:
            b = a + 0.3
        seg = audio[int(a * SR):int(b * SR)].copy()
        fade = int(0.012 * SR)
        seg[:fade] *= np.linspace(0, 1, fade)
        seg[-fade:] *= np.linspace(1, 0, fade)
        clip = os.path.join(FALAS, f"{i:03d}_{who}.wav")
        save(clip, seg)
        e = events[i]
        e["clip"] = os.path.relpath(clip, ROOT)
        e["dur"] = round(len(seg) / SR, 3)
        e["words"] = [[w, round(t0 - a, 3), round(t1 - a, 3)] for w, t0, t1 in ws]
        # envelope para sincronia labial
        hop = SR // FPS
        nfr = int(np.ceil(len(seg) / hop))
        env = []
        for f in range(nfr):
            ch = seg[f * hop:(f + 1) * hop]
            env.append(float(np.sqrt(np.mean(ch ** 2))) if len(ch) else 0.0)
        env = np.array(env)
        if env.max() > 0:
            env = np.clip(env / np.percentile(env, 95), 0, 1)
        e["env"] = [round(float(x), 3) for x in env]

# ---------- linha do tempo ----------
pads = {}
pp = os.path.join(ROOT, "data", "pads.json")
if os.path.exists(pp):
    pads = {int(k): v for k, v in json.load(open(pp)).items()}

t = 0.0
prev_who = None
for i, e in enumerate(events):
    if e["type"] == "card":
        e["dur"] = CARD_DUR.get(i, DEFAULT_CARD)
    elif e["type"] == "sfx":
        e["dur"] = SFX_DUR.get(e["name"], 1.5)
    gap = 0.0 if i == 0 else (0.42 if e.get("who") != prev_who else 0.3)
    if e["type"] != "line" or events[i - 1]["type"] != "line":
        gap = 0.15
    gap += pads.get(i, 0.0)
    t += gap
    e["i"] = i
    e["start"] = round(t, 3)
    t += e["dur"]
    prev_who = e.get("who")
total = round(t + 1.0, 3)
json.dump({"fps": FPS, "total": total, "events": events}, open(os.path.join(ROOT, "data", "timeline.json"), "w"),
          ensure_ascii=False)
print("eventos:", len(events), "duracao total: %.1fs" % total)
for e in events:
    print(f'{e["i"]:3d} {e["start"]:7.2f} {e["dur"]:6.2f} {e.get("who", e["type"]):10s} '
          f'{"(sem audio)" if e.get("placeholder") else ""} {(e.get("text") or e.get("title", e.get("name","")))[:60]}')
