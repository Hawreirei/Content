"""Huruf: judul raksasa berglitch, kata campur font (swash + piksel), HUD vlog."""
import os
import cv2
import numpy as np
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../fonts")
KREM = (228, 250, 255)  # BGR
EMOJI = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"


@lru_cache(64)
def fon(nama, px, berat=None):
    f = ImageFont.truetype(os.path.join(D, nama), px)
    if berat: f.set_variation_by_axes([berat])
    return f


def _teks(s, f, rapat=0., stroke=0):
    """alpha teks dengan jarak huruf rapat (dalam px)"""
    x, X, a = 0., [], f.getmetrics()
    for i, c in enumerate(s): X.append(x); x += (f.getlength(s[i:i + 2]) - f.getlength(s[i + 1:i + 2]) if i + 1 < len(s) else f.getlength(c)) + rapat
    m = 4 + stroke; im = Image.new("L", (int(x) + 2 * m + int(f.size * .3), a[0] + a[1] + 2 * m)); d = ImageDraw.Draw(im)
    for c, q in zip(s, X):
        t = Image.new("L", im.size); ImageDraw.Draw(t).text((q + m, m), c, 255, font=f, stroke_width=stroke); im = Image.fromarray(np.maximum(np.array(im), np.array(t)))
    return np.array(im)


def _pas(a):
    y, x = np.where(a > 8); return a[y.min():y.max() + 1, x.min():x.max() + 1]


@lru_cache(8)
def judul(s, w, h):
    """kata raksasa memadat, sudut membulat, tepi sedikit rontok (0..1)"""
    a = cv2.resize(_pas(_teks(s.upper(), fon("Anton-Regular.ttf", 400), 2, 1)), (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    r = np.random.default_rng(3); p = int(h * .06); q = int(w * .06); a = cv2.copyMakeBorder(a, p, p, q, q, cv2.BORDER_CONSTANT); b = cv2.GaussianBlur(a, (0, 0), h * .011)
    n = cv2.resize(r.normal(size=(a.shape[0] // max(2, h // 60) + 1, a.shape[1] // max(2, h // 60) + 1)).astype(np.float32), a.shape[::-1], interpolation=cv2.INTER_NEAREST)
    return np.clip((b + cv2.GaussianBlur(n, (0, 0), h * .005) * .075 - .47) * 13 + .5, 0, 1)


def glitch(a, k, benih):
    """k 0..1 → tiga kanal BGR: magenta ke kiri, hijau ke kanan, potongan pita bergeser dan sebagian pudar"""
    if k <= 0: return np.repeat(a[..., None], 3, 2)
    r = np.random.default_rng(benih); H, W = a.shape; o = a.copy(); y = 0
    while y < H:
        t = int(H * r.uniform(.12, .38)); s = int(r.normal() * k * W * .022); o[y:y + t] = np.roll(a[y:y + t], s, 1) * (r.choice([1, 1, .3]) if k > .5 else 1); y += t
    d = int(W * .014 * k) + 1; L, R = np.roll(o, -d, 1), np.roll(o, d, 1)
    return np.stack([.4 * o + .6 * L, .4 * o + .6 * R, .4 * o + .6 * L], 2)


@lru_cache(8)
def kata(s, w):
    """[(alpha, x, y)] per huruf: swash miring dan piksel berselang; tinggi huruf besar disamakan. w = lebar total px"""
    P = 260; out = []; x = 0.; sw, px = fon("IMFeENit28P.ttf", P), fon("PixelifySans.ttf", int(P * 1.12), 480); cap = -sw.getbbox("H", anchor="ls")[1]
    for i, c in enumerate(s.upper()):
        if c == " ": x += P * .28; continue
        f = px if i % 2 else sw; b = f.getbbox(c, anchor="ls"); m = 6; im = Image.new("L", (b[2] - b[0] + 2 * m, b[3] - b[1] + 2 * m)); ImageDraw.Draw(im).text((m - b[0], m - b[1]), c, 255, font=f, anchor="ls", stroke_width=0 if i % 2 else 2)
        out.append((np.array(im), x + (0 if i % 2 else -P * .03), b[1] - m)); x += (b[2] - b[0]) * (.96 if i % 2 else .90)
    z = w / x; y0 = min(o[2] for o in out)
    return [(cv2.resize(a, None, fx=z, fy=z, interpolation=cv2.INTER_AREA).astype(np.float32) / 255, int(q * z), int((y - y0) * z)) for a, q, y in out], int((cap - 0) * z), int(-y0 * z)


def _bintang(d, x, y, r):
    p = [(x + r * (1 if i % 2 == 0 else .42) * np.sin(i * np.pi / 5), y - r * (1 if i % 2 == 0 else .42) * np.cos(i * np.pi / 5)) for i in range(10)]; d.polygon(p, fill=(255, 255, 255, 255))


def baris(s, px, berat=500, rapat=-.055, stroke=0, lebar=1.):
    """RGBA satu baris; ★ dan emoji ikut digambar"""
    f = fon("Arimo.ttf", px, berat); bag, buf = [], ""
    i = 0
    while i < len(s):
        c = s[i]
        if c == "★" or ord(c) > 0x2190:
            if buf: bag.append(buf); buf = ""
            j = i + 1
            while j < len(s) and s[j] in "️‍" or (j < len(s) and s[j - 1] == "‍"): j += 1
            bag.append(("★",) if c == "★" else (s[i:j],)); i = j; continue
        buf += c; i += 1
    if buf: bag.append(buf)
    A = f.getmetrics(); h = A[0] + A[1] + 2 * stroke + 8; pot = []
    for b in bag:
        if isinstance(b, str):
            n = len(b) - len(b.lstrip()), len(b) - len(b.rstrip()); b = b.strip(); a = _teks(b, f, rapat * px, stroke) if b else np.zeros((h, 1), np.uint8)
            if b: a = a[:, :np.where(a.max(0) > 8)[0].max() + 1]
            z = np.full((*a.shape, 4), 255, np.uint8); z[..., 3] = a; pot += [int(n[0] * px * .16), Image.fromarray(z), int(n[1] * px * .16)]
        elif b[0] == "★": t = Image.new("RGBA", (int(px * .8), h)); _bintang(ImageDraw.Draw(t), px * .4, 4 + A[0] - px * .34, px * .38); pot.append(t)
        elif os.path.exists(EMOJI):
            e = Image.new("RGBA", (140, 140)); ImageDraw.Draw(e).text((2, 4), b[0], font=ImageFont.truetype(EMOJI, 109), embedded_color=True); q = e.getbbox()
            if q: e = e.crop(q); e = e.resize((int(px * .86 * e.width / e.height), int(px * .86)), Image.LANCZOS); t = Image.new("RGBA", (e.width + 4, h)); t.paste(e, (2, int(4 + A[0] - px * .74))); pot.append(t)
    im = Image.new("RGBA", (max(1, sum(p if isinstance(p, int) else p.width for p in pot)), h)); x = 0
    for p in pot:
        if isinstance(p, int): x += p
        else: im.alpha_composite(p, (x, 0)); x += p.width
    return im.resize((max(1, int(im.width * lebar)), h), Image.LANCZOS) if lebar != 1 else im


def tempel(dst, im, x, y, gelap=.30):
    """RGBA PIL di atas BGR; bayangan sangat tipis supaya terbaca di latar putih"""
    a = np.array(im); H, W = dst.shape[:2]; p = 12; a = cv2.copyMakeBorder(a, p, p, p, p, cv2.BORDER_CONSTANT); x, y = int(x) - p, int(y) - p
    x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + a.shape[1]), min(H, y + a.shape[0])
    if x1 <= x0 or y1 <= y0: return dst
    a = a.astype(np.float32); al = a[..., 3:] / 255; sh = cv2.GaussianBlur(al[..., 0], (0, 0), 5)[..., None] * gelap; s = np.s_[y0 - y:y1 - y, x0 - x:x1 - x]
    d = dst[y0:y1, x0:x1].astype(np.float32) * (1 - sh[s]); dst[y0:y1, x0:x1] = (d * (1 - al[s]) + a[..., 2::-1][s] * al[s]).astype(np.uint8); return dst


@lru_cache(64)
def _b(*a, **k): return baris(*a, **dict(k))


def hud(im, kiri, kecil, atas, bawah, y=.49, gelap=.3):
    """`vlog / day in my life ★` di kiri, jam + kegiatan rata kanan, semuanya di garis tengah layar"""
    H, W = im.shape[:2]; u = min(W, H * 1.35) * 1.2 * (1 if W > H else 1.18); Y = y * H
    if kiri: b = _b(kiri, int(u * .083), 700, -.085, int(u * .0032)); tempel(im, b, W * .076, Y - b.height * .62, gelap)
    if kecil: b = _b(kecil, int(u * .024), 500, -.06); tempel(im, b, W * .053, Y + u * .030, gelap)
    if atas: b = _b(atas, int(u * .029), 500, -.075, 0, .92); tempel(im, b, W * .936 - b.width, Y - u * .034, gelap)
    if bawah: b = _b(bawah, int(u * .029), 500, -.075, 0, .92); tempel(im, b, W * .936 - b.width, Y - u * .010, gelap)
    return im


def penutup(im, kiri, tengah, kanan, n, y=.49):
    """good ★ thank you for watching !! ★ night: kata tengah diketik n huruf"""
    H, W = im.shape[:2]; u = min(W, H * 1.35) * 1.2 * (1 if W > H else 1.0); Y = y * H; a = _b(kiri, int(u * .083), 700, -.085, int(u * .0032)); b = _b(kanan, int(u * .083), 700, -.085, int(u * .0032))
    tempel(im, a, W * .076, Y - a.height * .62); tempel(im, b, W * .93 - b.width, Y - b.height * .62)
    if n > 0:
        yy = Y - u * .012 if W > H else Y + u * .09; full = _b(tengah, int(u * .029), 500, -.075, 0, .92); tempel(im, _b(tengah[:n], int(u * .029), 500, -.075, 0, .92), W / 2 - full.width / 2, yy)
    return im
