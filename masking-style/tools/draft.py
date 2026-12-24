#!/usr/bin/env python3
"""Folder foto -> edit.json draf yang langsung bisa dirender, plus peta koordinat.

  python3 draft.py <proyek>      foto diambil dari <proyek>/photos, urut nama file

Hasil: <proyek>/edit.json (tidak menimpa yang sudah ada kecuali --force) dan
out/photos.jpg: semua foto dengan kisi 0..1 untuk membaca titik masker.
Draf hanya memakai jurus A (benda utama muncul, lalu fotonya penuh). Portal,
lampu, dan gerak ditulis tangan setelah melihat fotonya.
"""
import argparse, json, math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "engine"))
import cv2
import numpy as np
from plate import Plate
from masks import subject
from render import grid, tag, save

SLOTS = [0, 2, 4, 5, 6, 7, 8, 10]          # irama potongan referensi per 16 beat (10-16 = napas)
GRADES = ["amber", "blue", "sunset", "emerald", "olive", "midnight"]

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("project"); ap.add_argument("--force", action="store_true"); a = ap.parse_args()
root = os.path.abspath(a.project); src = os.path.join(root, "photos"); out = os.path.join(root, "out"); os.makedirs(out, exist_ok=True)
files = sorted(f for f in os.listdir(src) if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp", ".heic")))
if len(files) < 2: raise SystemExit("butuh minimal 2 foto di photos/ (ideal 6-9)")

photos, maps = {}, []
for i, f in enumerate(files):
    k = f"p{i + 1}"; P = Plate(k, {"file": f"photos/{f}"}, 1080, 1920, root, None); im = P.src; h, w = im.shape[:2]
    m = subject(im); xs = (m > .5).nonzero()[1]; area = (m > .5).mean()
    cx = float(np.median(xs)) / w if len(xs) else .5
    photos[k] = {"file": f"photos/{f}", "crop": {"center": [round(cx, 3), .5]}, "grade": GRADES[i % len(GRADES)],
                 "masks": {"subject": {"auto": "subject", "close": 6, "fill": True}}}
    s = 1000 / max(h, w); g = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA).copy(); gh, gw = g.shape[:2]
    for t in range(1, 10):
        for p, q in (((gw * t // 10, 0), (gw * t // 10, gh)), ((0, gh * t // 10), (gw, gh * t // 10))):
            cv2.line(g, p, q, (255, 230, 0) if t == 5 else (255, 255, 255), 1)
        for txt, pos in ((f".{t}", (gw * t // 10 + 3, 14)), (f".{t}", (3, gh * t // 10 - 4))):
            cv2.putText(g, txt, pos, 0, .5, (0, 0, 0), 3); cv2.putText(g, txt, pos, 0, .5, (255, 255, 0), 1)
    maps.append(tag(g, k)); print(f"{k}  {f}  {w}x{h}  benda utama {area:.0%} foto, pusat x {cx:.2f}" + ("   <- terlalu kecil, tulis masker sendiri" if area < .05 else ""))
save(os.path.join(out, "photos.jpg"), grid(maps, min(3, len(maps)), 640))

names = list(photos); beat = lambda n: 16 * (n // len(SLOTS)) + SLOTS[n % len(SLOTS)]
tl = [{"beat": 0, "add": [{"photo": names[0]}]}]; n = 1
for k in names[1:] + names[:1]:
    tl.append({"beat": beat(n), "add": [{"photo": k, "mask": "subject"}]})
    if k != names[0]: tl.append({"beat": beat(n + 1), "clear": True, "add": [{"photo": k}]})
    n += 2
E = {"bpm": 148, "offset": 0, "lead": 2, "beats": 8 * math.ceil((tl[-1]["beat"] + 2) / 8), "music": "auto", "photos": photos, "timeline": tl}
p = os.path.join(root, "edit.json")
if os.path.exists(p) and not a.force: raise SystemExit("edit.json sudah ada; pakai --force untuk menimpanya")
json.dump(E, open(p, "w"), indent=1, ensure_ascii=False); print(p)
