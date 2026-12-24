"""Waktu tiap kata dari rekaman + teks yang diucapkan (semua bahasa beraksara Latin, jalan di CPU, tanpa internet setelah unduhan pertama).

  python3 align.py <rekaman.mp4> <ucapan.json> <kata.json>
ucapan.json: [[mulai, selesai, "teks persis yang terucap, angka ditulis dengan huruf"], …], satu baris per jeda.
Cari jedanya dengan: ffmpeg -i rekaman.mp4 -af silencedetect=noise=-33dB:d=0.18 -f null -
Skor dekat 0 = cocok; di bawah -1 = teksnya kemungkinan beda dari yang diucapkan.
"""
import json, os, re, subprocess, sys, tarfile, urllib.request
import numpy as np, onnxruntime as ort

NAMA = "sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-int8-2025-11-12"; C = os.path.expanduser("~/.cache/talkinghead"); M = f"{C}/x-{NAMA}/{NAMA}"
if not os.path.exists(f"{M}/model.int8.onnx"):
    os.makedirs(f"{C}/x-{NAMA}", exist_ok=True); t = f"{C}/m.tar.bz2"; urllib.request.urlretrieve(f"https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/{NAMA}.tar.bz2", t); tarfile.open(t).extractall(f"{C}/x-{NAMA}", filter="data"); os.remove(t)
rekaman, ucapan, keluar = sys.argv[1:4]
A = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", rekaman, "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, "f4")
tok = {}
for l in open(f"{M}/tokens.txt", encoding="utf8"): k, v = l.rstrip("\n").rsplit(" ", 1); tok[k] = int(v)
s = ort.InferenceSession(f"{M}/model.int8.onnx"); hasil = []
for a, b, teks in json.load(open(ucapan)):
    teks = re.sub(r"[^a-z' ]", "", teks.lower()); x = A[int(a * 16000):int(b * 16000)]; x = (x - x.mean()) / (x.std() + 1e-7)
    L = s.run(None, {s.get_inputs()[0].name: x[None]})[0][0]; m = L.max(1, keepdims=True); L = L - m - np.log(np.exp(L - m).sum(1, keepdims=True))
    T = len(L); g = L.argmax(1); bl = max((0, 1), key=lambda k: (g == k).sum()); Q = np.array([bl] + [z for c in teks for z in (tok[c], bl)]); n = len(Q)
    D = np.full((T, n), -1e9); P = np.zeros((T, n), int); D[0, :2] = L[0, Q[:2]]
    for t in range(1, T):
        for j in range(n):
            pil = [(D[t - 1, j], j)] + ([(D[t - 1, j - 1], j - 1)] if j else []) + ([(D[t - 1, j - 2], j - 2)] if j > 1 and Q[j] != bl and Q[j] != Q[j - 2] else [])
            v, P[t, j] = max(pil); D[t, j] = v + L[t, Q[j]]
    j = n - 1 if D[-1, n - 1] > D[-1, n - 2] else n - 2; jalur = [j]
    for t in range(T - 1, 0, -1): j = P[t, j]; jalur.append(j)
    jalur = jalur[::-1]; h = (b - a) / T; pos = 0; W = []
    for w in teks.split(" "):
        fr = [t for t, j in enumerate(jalur) if j % 2 and pos <= (j - 1) // 2 < pos + len(w)]; W.append([w, round(a + fr[0] * h, 2), round(a + (fr[-1] + 1) * h, 2)]); pos += len(w) + 1
    print(f"{D[-1].max() / T:6.2f}", " ".join(f"{w}@{t}" for w, t, _ in W)); hasil += W
json.dump(hasil, open(keluar, "w"))
