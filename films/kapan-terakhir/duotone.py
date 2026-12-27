"""Stiker host + foto tangan milik kreator -> cetak saring 4 tinta (halftone). Jalankan sekali: python3 duotone.py"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
HERE = Path(__file__).parent; ST = HERE.parent.parent / "hawreirei-style"; OUT = HERE / "assets"
INKS = np.array([[0x4A, 0x10, 0x14], [0xEF, 0x3B, 0x1D], [0xF4, 0xB6, 0x1A], [0xFB, 0xF3, 0xDF]], float)

def make(src, name, scale, erode, lo, hi, gamma=1.0, pitch=11):
    src_im = Image.open(ST / src).convert("RGBA")
    im = Image.new("RGBA", (src_im.width + 24, src_im.height + 24)); im.paste(src_im, (12, 12))   # bantalan: tepi gambar ikut terkikis
    if src.startswith("hands3d"):                                             # sisa putih di sela jari
        p = np.asarray(im).copy(); c = p[..., :3].astype(int); p[(c.min(2) > 205) & (c.max(2) - c.min(2) < 40), 3] = 0; im = Image.fromarray(p)
    a = im.getchannel("A")
    if erode: a = a.filter(ImageFilter.MinFilter(erode))                      # buang tepi putih stiker
    size = (int(im.width * scale), int(im.height * scale))
    g = np.asarray(im.convert("RGB").resize(size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2)), float) @ [.35, .5, .15]
    al = np.asarray(a.resize(size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2)), float) / 255
    v = np.clip((g - lo) / (hi - lo), 0, 1) ** gamma * 3                      # 0..3 = empat tinta
    y, x = np.mgrid[:size[1], :size[0]]; u, w = (x + y) / 2 ** .5, (x - y) / 2 ** .5
    dot = (np.cos(2 * np.pi * u / pitch) + np.cos(2 * np.pi * w / pitch)) / 4 + .5    # layar titik 45 derajat
    k = np.floor(v).clip(0, 2); f = v - k
    idx = (k + (f > dot * .96 + .02)).astype(int).clip(0, 3)
    rgb = np.asarray(Image.fromarray(INKS[idx].astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)))
    alpha = np.clip((al - .5) * 6 + .5, 0, 1) * 255
    Image.fromarray(np.dstack([rgb, alpha]).astype(np.uint8)).save(OUT / f"{name}.png", optimize=True); print(name, size)

for s, n in (("p27", "kaget"), ("p28", "mikir")): make(f"template/sprites30/{s}.png", n, 2.9, 17, 20, 225)
make("template/sprites30/p14.png", "halo", 2.1, 13, 20, 225, pitch=9)
for i, s in enumerate(("one2_b", "two_a", "three_b", "four_b", "open_b"), 1): make(f"hands3d/{s}.png", f"jari{i}", 2.7, 3, 95, 225, 1.15)
