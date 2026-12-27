#!/usr/bin/env python3
"""Lagu sendiri -> music.wav yang mulai tepat di ketukan + bpm di edit.json, stage.json, atau film.json (vlog-style).

  python3 beats.py <proyek> lagu.mp3 [--start 42.5] [--bpm 148]
"""
import argparse, json, os, subprocess
import numpy as np
from scipy.signal import butter, sosfilt

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("project"); ap.add_argument("audio"); ap.add_argument("--start", type=float, default=0.); ap.add_argument("--bpm", type=float)
a = ap.parse_args(); p = next((q for q in (os.path.join(a.project, n) for n in ("stage.json", "film.json", "edit.json")) if os.path.exists(q)), None)
if not p: raise SystemExit("belum ada stage.json/film.json/edit.json di " + a.project)
E = json.load(open(p)); SR = 22050
raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(a.start), "-t", "45", "-i", a.audio, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32); hop = 110
flux = 0
for band, g in ((butter(4, 150, "low", fs=SR, output="sos"), 1.), (butter(4, 2000, "high", fs=SR, output="sos"), .3)):
    y = sosfilt(band, x)[:len(x) // hop * hop].reshape(-1, hop); e = np.log1p(200 * np.sqrt((y ** 2).mean(1)))
    d = np.maximum(0, e[2:] - e[:-2]); flux = flux + g * d / (d.max() + 1e-9)
fr = SR / hop; T = np.arange(len(flux)) / fr
def fit(bpm):  # fasa Fourier onset pada tempo ini dan kelipatannya
    c = [np.sum(flux * np.exp(-2j * np.pi * T * bpm / 60 * h)) for h in (1, 2)]
    return abs(c[0]) + .5 * abs(c[1]), (-np.angle(c[0]) / (2 * np.pi) % 1) * 60 / bpm
bpms = [a.bpm] if a.bpm else np.arange(80, 180, .1)
sc = np.array([fit(b)[0] * np.exp(-.5 * (np.log2(b / 130) / .6) ** 2) for b in bpms]); bpm = float(bpms[int(sc.argmax())])
if not a.bpm: bpm = float(max(np.arange(bpm - .3, bpm + .3, .02), key=lambda b: fit(b)[0]))
_, off = fit(bpm); bpm = round(bpm, 2)
beat = 60 / bpm; near = lambda t: flux[max(0, int((t - .03) * fr)):int((t + .03) * fr) + 1].max(initial=0)
off = max((off + i * beat for i in range(8)), key=near)  # mulai dari ketukan terkuat di 8 beat pertama
i0 = max(0, int((off - .045) * fr)); off = (i0 + 1 + int(flux[i0:int((off + .045) * fr) + 1].argmax())) / fr  # tepat di serangannya
dur = (E["beats"] if "beats" in E else sum(q["lama"] for q in E["adegan"]) - E.get("turun", 0)) * beat; wav = os.path.join(a.project, "music.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{a.start + off:.4f}", "-t", f"{dur:.4f}", "-i", a.audio, "-ar", "48000", "-ac", "2", wav], check=True)
E.update({"bpm": bpm, "musik": "music.wav"} if p.endswith("stage.json") else {"bpm": bpm, "lagu": "music.wav"} if p.endswith("film.json") else {"bpm": bpm, "offset": 0, "music": "music.wav"}); json.dump(E, open(p, "w"), indent=1, ensure_ascii=False)
print(f"bpm {bpm}  mulai {a.start + off:.3f} dtk  durasi {dur:.2f} dtk -> {wav}")
