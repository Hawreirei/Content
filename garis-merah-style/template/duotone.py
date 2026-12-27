"""Stiker host + foto tangan milik kreator -> cetak saring 4 tinta (halftone).
python3 duotone.py [folder hawreirei-style]   menulis assets/. Pose baru: tambah barisnya di bawah; gaps = titik di putih yang terkurung (sela lengan)."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
HERE = Path(__file__).parent; ST = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent.parent / "hawreirei-style"; OUT = HERE / "assets"
INKS = np.array([[0x4A, 0x10, 0x14], [0xEF, 0x3B, 0x1D], [0xF4, 0xB6, 0x1A], [0xFB, 0xF3, 0xDF]], float)

def cut(src, scale, gaps=()):
    """Stiker: buang putih dari luar sampai GARIS LUAR gambar (bukan dikikis rata). gaps = titik (x, y) di sprite untuk putih yang terkurung."""
    s = Image.open(ST / src).convert("RGBA"); im = Image.new("RGBA", (s.width + 24, s.height + 24), "white"); im.alpha_composite(s, (12, 12))
    im = im.convert("RGB").resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS); p = np.asarray(im).astype(int)
    lab, _ = nd.label((p.min(2) > 140) & (p.max(2) - p.min(2) < 70)); out = lab == lab[0, 0]
    for x, y in gaps: k = lab[int((y + 12) * scale), int((x + 12) * scale)]; assert k, "titik celah tidak di area putih"; out |= lab == k
    keep, n = nd.label(~out); keep = keep == 1 + np.argmax(nd.sum(~out, keep, range(1, n + 1)))      # satu badan saja, bintik lepas dibuang
    al = np.clip((nd.gaussian_filter(keep.astype(float), 1.6) - .56) * 3.2 + .5, 0, 1)                # kontur halus, sedikit ke dalam
    i = nd.distance_transform_edt(~nd.binary_erosion(keep, iterations=3), return_distances=False, return_indices=True)
    return Image.fromarray(p[i[0], i[1]].astype(np.uint8)), al                                       # warna tepi diambil dari garis luar: tidak ada pinggir putih

def photo(src, scale, erode):
    src_im = Image.open(ST / src).convert("RGBA")
    im = Image.new("RGBA", (src_im.width + 24, src_im.height + 24)); im.paste(src_im, (12, 12))   # bantalan: tepi gambar ikut terkikis
    if src.startswith("hands3d"):                                             # sisa putih di sela jari
        p = np.asarray(im).copy(); c = p[..., :3].astype(int); p[(c.min(2) > 205) & (c.max(2) - c.min(2) < 40), 3] = 0; im = Image.fromarray(p)
    a = im.getchannel("A")
    if erode: a = a.filter(ImageFilter.MinFilter(erode))                      # buang tepi foto
    size = (int(im.width * scale), int(im.height * scale))
    g = np.asarray(im.convert("RGB").resize(size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2)), float) @ [.35, .5, .15]
    al = np.asarray(a.resize(size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2)), float) / 255; al = np.clip((al - .5) * 6 + .5, 0, 1)
    return g, al, size

def make(src, name, scale, erode, lo, hi, gamma=1.0, pitch=11, gaps=None):
    if gaps is not None: rgb0, al = cut(src, scale, gaps); size = rgb0.size; g = np.asarray(rgb0.filter(ImageFilter.GaussianBlur(1.2)), float) @ [.35, .5, .15]; g[nd.distance_transform_edt(al > .5) < 3.5] = lo   # garis luar selalu tinta utuh, tidak dipecah titik
    else: g, al, size = photo(src, scale, erode)
    v = np.clip((g - lo) / (hi - lo), 0, 1) ** gamma * 3                      # 0..3 = empat tinta
    y, x = np.mgrid[:size[1], :size[0]]; u, w = (x + y) / 2 ** .5, (x - y) / 2 ** .5
    dot = (np.cos(2 * np.pi * u / pitch) + np.cos(2 * np.pi * w / pitch)) / 4 + .5    # layar titik 45 derajat
    k = np.floor(v).clip(0, 2); f = v - k
    idx = (k + (f > dot * .96 + .02)).astype(int).clip(0, 3)
    rgb = np.asarray(Image.fromarray(INKS[idx].astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)))
    alpha = al * 255
    Image.fromarray(np.dstack([rgb, alpha]).astype(np.uint8)).save(OUT / f"{name}.png", optimize=True); print(name, size)

HERE.joinpath("assets").mkdir(exist_ok=True)
for s, n in (("p27", "kaget"), ("p28", "mikir"), ("p29", "ragu"), ("p26", "tawa")): make(f"template/sprites30/{s}.png", n, 2.9, 0, 20, 225, gaps=())                       # kepala besar
for s, n, gp in (("p14", "halo", [(248, 316)]), ("p03", "giliran", [(89, 209)]), ("p02", "ide", []), ("p05", "bukan", []), ("p06", "mantap", [])): make(f"template/sprites30/{s}.png", n, 2.1, 0, 20, 225, pitch=9, gaps=gp)   # badan utuh
for i, s in enumerate(("one2_b", "two_a", "three_b", "four_b", "open_b"), 1): make(f"hands3d/{s}.png", f"jari{i}", 2.7, 3, 95, 225, 1.15)
