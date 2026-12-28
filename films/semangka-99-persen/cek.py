"""Cek film sebelum dikirim (±15 dtk). python3 cek.py [out/hasil.mp4]
Potongan gambar vs serangan suara, titik loop, frame hitam, ukuran, dan kenyaringan. Lama baca teks: node render.mjs --baca. Posisi narasi: python3 vo/susun.py --cek."""
import re, subprocess, sys, wave
from pathlib import Path
import numpy as np
F = Path(__file__).parent; JS = (F / "film.js").read_text(); DUR = float(re.search(r"DUR = ([\d.]+)", JS).group(1)); n = round(DUR * 24)
mp4 = Path(sys.argv[1]) if len(sys.argv) > 1 else F / "out/video.mp4"; buruk = []
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp4), "-vf", "scale=90:160", "-pix_fmt", "gray", "-f", "rawvideo", "-"], capture_output=True).stdout; g = np.frombuffer(raw, np.uint8).reshape(-1, 160, 90).astype(float)
d = np.abs(np.diff(g, axis=0)).mean((1, 2)); cuts = [(i + 1) / 24 for i in range(len(d)) if d[i] > 25 and d[i] == d[max(0, i - 2):i + 3].max()]
print(f"frame {len(g)} (harus {n}), hitam {(g.mean((1, 2)) < 6).sum()}, loop: beda akhir->awal {np.abs(g[-1] - g[0]).mean():.1f} (gerak biasa {np.median(d[-10:]):.1f})")
jarak = len(g) / 24 / (len(cuts) + 1); print(f"tempo: {len(cuts)} potongan, rata-rata tiap {jarak:.1f} dtk (soal: 2,5 sampai 4; di bawah itu tidak terbaca, di atas itu tidak hidup)")
if jarak < 2.4: buruk.append("terlalu banyak potongan untuk soal")
if jarak > 4.5: buruk.append("terlalu sedikit potongan, terasa tidak hidup")
if len(g) != n: buruk.append("jumlah frame")
if (g.mean((1, 2)) < 6).any(): buruk.append("frame hitam")
if np.abs(g[-1] - g[0]).mean() > 6: buruk.append("loop melompat")
with wave.open(str(F / "out/musik.wav")) as w: x = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, 2).mean(1) / 32768
e = np.array([np.sqrt((x[i:i + 480] ** 2).mean()) for i in range(0, len(x) - 480, 480)]); on = np.maximum(0, np.diff(np.log(e + 1e-3))); L = []
for c in cuts: a = int(c * 100); s = max(0, a - 8); L.append(round(((np.argmax(on[s:a + 9]) + s + 1) / 100 - c) * 1000))
print("potongan (dtk: selisih suara ms):", " ".join(f"{c:.2f}:{v:+d}" for c, v in zip(cuts, L))); print(f"  {sum(abs(v) <= 45 for v in L)} dari {len(L)} dalam satu frame")
if subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", str(mp4)], capture_output=True, text=True).stdout.strip():
    t = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(mp4), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; i, p = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", t)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+)", t)[-1]); print(f"suara {i} LUFS, puncak {p} dBFS")
    if not -15.5 < i < -12.5: buruk.append("kenyaringan")
    if p > -1: buruk.append("puncak terlalu tinggi")
print("LOLOS" if not buruk else "PERBAIKI: " + ", ".join(buruk)); sys.exit(bool(buruk))
