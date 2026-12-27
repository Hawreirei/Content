#!/usr/bin/env python3
"""Klip dari HP → proyek siap edit: tegak, fps tetap, HDR iPhone jadi SDR; plus lembar klip dan draf film.json.

  python3 siap.py <proyek> video_atau_foto... [--ukuran 1080x1920]     (bawaan: ikut arah klip terbanyak)

Hasil: klip/<nama>.mp4, out/klip.jpg (8 cuplikan per klip + detik + dugaan peran), film.json bila belum ada.
"""
import argparse, json, os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../engine"))
from klip import FOTO, MODELS, Klip, info, masks  # noqa: E402

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("proyek"); ap.add_argument("berkas", nargs="*"); ap.add_argument("--ukuran"); a = ap.parse_args()
D = os.path.join(a.proyek, "klip"); os.makedirs(D, exist_ok=True); os.makedirs(os.path.join(a.proyek, "out"), exist_ok=True)


def ubah(x):
    p, n = x; e = os.path.splitext(p)[1].lower()
    if e in FOTO: o = os.path.join(D, n + e); os.path.abspath(p) != os.path.abspath(o) and shutil.copy(p, o); return n, o
    i = info(p); o = os.path.join(D, n + ".mp4"); fps = 60 if i["fps"] > 45 else 30; s = min(1, 2560 / max(i["w"], i["h"]))
    vf = [f"scale={round(i['w'] * s / 2) * 2}:{round(i['h'] * s / 2) * 2}:flags=lanczos"]
    if i["trc"] in ("arib-std-b67", "smpte2084"): vf = ["zscale=t=linear:npl=203", "format=gbrpf32le", "zscale=p=bt709", "tonemap=tonemap=mobius:desat=0", "zscale=t=bt709:m=bt709:r=tv", "format=yuv420p"] + vf
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", p, "-map", "0:v:0", "-map", "0:a:0?", "-vf", ",".join(vf + [f"fps={fps}"]), "-c:v", "libx264", "-crf", "15", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", o], check=True)
    return n, o


pakai, X = {f.rsplit(".", 1)[0] for f in os.listdir(D)}, []
for p in a.berkas:
    n = m = re.sub(r"[^a-z0-9]+", "-", os.path.splitext(os.path.basename(p))[0].lower()).strip("-") or "klip"; k = 2
    while m in pakai: m = f"{n}-{k}"; k += 1
    pakai.add(m); X.append((p, m))
with ThreadPoolExecutor(2) as P:
    for n, o in P.map(ubah, X): print("siap", o, flush=True)
K = {f.rsplit(".", 1)[0]: "klip/" + f for f in sorted(os.listdir(D)) if f.lower().endswith((".mp4",) + FOTO)}
if not K: raise SystemExit("belum ada klip")


def bentuk(f):
    p = os.path.join(a.proyek, f)
    if f.endswith(".mp4"): i = info(p); return i["w"], i["h"], i["dur"]
    return (*Klip(a.proyek, "", f, 64, 64, 30, 120).asli(), 0)


B = {n: bentuk(f) for n, f in K.items()}; tegak = sum(h > w for w, h, _ in B.values()) * 2 > len(B)
fj = os.path.join(a.proyek, "film.json"); ada = json.load(open(fj)) if os.path.exists(fj) else None
W, H = map(int, a.ukuran.lower().split("x")) if a.ukuran else ada["ukuran"] if ada else ((1080, 1920) if tegak else (1920, 1080))

import mediapipe as mp  # noqa: E402
from mediapipe.tasks.python import BaseOptions, vision  # noqa: E402
tg = vision.HandLandmarker.create_from_options(vision.HandLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.path.join(MODELS, "hand_landmarker.task")), num_hands=2, min_hand_detection_confidence=.4))
rvm = masks._session("rvm_mobilenetv3_fp32.onnx"); nol = [np.zeros((1, 1, 1, 1), np.float32)] * 4; baris = []
for n, f in K.items():
    w, h, d = B[n]; th = 230; tw = round(th * W / H); im8, ors, dua = [], [], 0
    for t in np.linspace(.02, .97, 8) * max(0, d - .08) if d else [0]:
        k = Klip(a.proyek, n, {"file": f, "mulai": float(t), "warna": 0}, W // 3, H // 3, 30, 120); im = k.frame(0); k.lupakan(); rgb = cv2.cvtColor(im, cv2.COLOR_BGR2RGB)
        r = nol; x = rgb.astype(np.float32).transpose(2, 0, 1)[None] / 255
        for _ in range(3): _, al, *r = rvm.run(None, {"src": x, "r1i": r[0], "r2i": r[1], "r3i": r[2], "r4i": r[3], "downsample_ratio": np.array([1.], np.float32)})
        al = al[0, 0]; ors.append((float(al.mean()), float((al.sum(0) * np.linspace(0, 1, al.shape[1])).sum() / (al.sum() + 1e-6)))); dua += len(tg.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(rgb))).hand_landmarks) == 2
        s = cv2.resize(im, (tw, th), interpolation=cv2.INTER_AREA); cv2.putText(s, f"{t:.1f}s", (5, th - 8), 0, .5, (0, 0, 0), 3, cv2.LINE_AA); cv2.putText(s, f"{t:.1f}s", (5, th - 8), 0, .5, (0, 255, 255), 1, cv2.LINE_AA); im8.append(s)
    isi = [q for q in ors if q[0] > .03]; gerak = (max(q[1] for q in isi) - min(q[1] for q in isi)) if len(isi) > 1 else 0
    peran = "bingkai jari?" if dua >= 3 else "orang melintas?" if gerak > .35 else "orang" if len(isi) >= max(1, len(ors) // 2) else "tempat/benda"
    ket = f"{n}   {w}x{h}   " + (f"{d:.1f} dtk" if d else "foto") + f"   {peran}"; print(ket, flush=True)
    b = np.hstack(im8 + [np.zeros((th, tw, 3), np.uint8)] * (8 - len(im8))); j = np.zeros((26, b.shape[1], 3), np.uint8); cv2.putText(j, ket, (6, 18), 0, .55, (255, 255, 255), 1, cv2.LINE_AA); baris += [j, b]
cv2.imwrite(os.path.join(a.proyek, "out/klip.jpg"), np.vstack(baris), [1, 86]); print(os.path.join(a.proyek, "out/klip.jpg"))
if not ada:
    json.dump({"ukuran": [W, H], "fps": 30, "bpm": 128, "lagu": "auto", "turun": 0, "hud": {"kiri": "vlog", "kecil": "day in my life ★"}, "klip": K,
               "adegan": [{"klip": n, "lama": 2, "hud": ["", ""]} for n in K]}, open(fj, "w"), indent=1, ensure_ascii=False); print("draf:", fj, "(baru potongan polos; susun dengan resep di STYLE.md)")
