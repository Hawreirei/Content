"""Cek kemulusan: cari benda yang "loncat" di dalam satu adegan (muncul/hilang tiba-tiba, bukan bergerak).
Pakai: python3 cek.py <folder film> [fps]   (fps folder frame, bawaan 30)   → daftar frame mencurigakan + out/loncat.jpg (sebelum | sesudah)"""
import glob, pathlib, subprocess, sys
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import suara as S

D = pathlib.Path(sys.argv[1]); FPS = int(sys.argv[2]) if len(sys.argv) > 2 else 30; w, h, B = 216, 384, 12
raw = subprocess.run(["ffmpeg", "-v", "error", "-framerate", str(FPS), "-i", str(D / "out/frames/%05d.jpg"), "-vf", f"scale={w}:{h}:flags=area", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(np.float32); T0, L, DUR = S.shots(D / "film.js"); print(len(F), "frame, seharusnya", round(DUR * FPS))
bad = []
for i, (t, l) in enumerate(zip(T0, L)):
    a, b = int(np.ceil(t * FPS - 1e-3)), int(np.ceil((t + l) * FPS - 1e-3)); f = F[a:b]; d = np.abs(np.diff(f, axis=0)).mean(3).reshape(len(f) - 1, h // B, B, w // B, B).mean((2, 4))  # perubahan per petak
    p = np.pad(d, ((2, 2), (0, 0), (0, 0)), mode="edge"); near = np.maximum.reduce([p[:-4], p[1:-3], p[3:-1], p[4:]]); k = d - 2.2 * near  # jauh lebih besar dari 2 frame sebelum dan sesudahnya
    s = (k > 14).sum((1, 2)); print("adegan %2d  frame %3d–%3d  gerak rata-rata %5.2f  puncak %5.1f  petak loncat %d" % (i + 1, a, b - 1, d.mean(), d.max(), s.sum()))
    if s.max() >= 2: bad.append((int(s.max()), a + int(s.argmax())))  # pasangan terburuk tiap adegan
bad = sorted(bad, reverse=True)[:16]; print("mencurigakan:", [(f"frame {j}→{j + 1}", v) for v, j in bad] or "tidak ada")
if bad:
    fs = [x for _, j in bad for x in (j, j + 1)]; n = len(fs); subprocess.run(["ffmpeg", "-v", "error", "-y", *sum((["-i", str(D / f"out/frames/{j:05d}.jpg")] for j in fs), []), "-filter_complex", ";".join(f"[{i}]scale=300:-1[s{i}]" for i in range(n)) + ";" + "".join(f"[s{i}]" for i in range(n)) + f"xstack=inputs={n}:fill=black:layout=" + "|".join(f"{i % 8 * 300}_{i // 8 * 534}" for i in range(n)), "-frames:v", "1", str(D / "out/loncat.jpg")], check=True)
