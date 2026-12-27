"""Teks: huruf gembung di langit (di belakang atap dan kepala), papan skor, label nama, papan skor akhir."""
import math, os, cv2, numpy as np
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from edl import BEAT, SCORE, LAPS

D = os.path.dirname(os.path.abspath(__file__)) + "/fonts/"
FAT, SANS = D + "BagelFatOne.ttf", D + "BricolageGrotesque-700.ttf"
HEAVY = D + "BricolageGrotesque-800.ttf"
CREAM, NAVY, SUN, CORAL, DEEP = (255, 248, 232), (12, 36, 66), (255, 214, 64), (255, 148, 112), (20, 66, 120)
font = lru_cache(None)(lambda p, s: ImageFont.truetype(p, s))
COL = {"Uka": SUN, "Hariri": CORAL}

# (beat mulai, beat selesai, baris-baris, ukuran, y tengah, lapisan) lapisan 0 = di belakang atap/orang
CAPS = [
    (0, 4.6, ["Yang satu masih", "benerin kacamata..."], 118, 420, 0),
    (4.6, 8, ["...yang satu", "sudah berangkat."], 118, 420, 0),
    (8, 15, ["4 putaran.", "Siapa sampai duluan?"], 104, 380, 0),
    (15, 18.6, ["Uka jalan duluan."], 112, 470, 0),
    (18.6, 21, ["Hariri menyusul."], 112, 470, 0),
    (21, 24, ["Uka balik lagi..."], 112, 450, 0),
    (24, 26, ["Sampai!"], 150, 450, 0),
    (26, 28, ["Hariri baru muncul."], 104, 450, 0),
    (28, 31, ["Sempat dadah dulu."], 104, 450, 0),
    (31, 35, ["Uka nunggu", "dari tadi."], 116, 456, 0),
    (35, 37, ["Gas lagi."], 130, 450, 0),
    (37, 39, ["Uka lagi."], 140, 450, 0),
    (39, 43, ["Uka sudah santai,", "Hariri baru sampai."], 104, 458, 0),
    (43, 46, ["Istirahat dulu."], 118, 450, 0),
    (46, 49, ["Ngobrol sebentar,"], 108, 450, 0),
    (49, 52, ["bersihin kacamata,"], 104, 420, 0),
    (52, 54, ["pasang kacamata."], 108, 440, 0),
    (54, 56, ["Oke, serius."], 126, 450, 0),
    (56, 58, ["Kejar!"], 150, 450, 0),
    (58, 60, ["Tetap Uka."], 134, 450, 0),
    (60, 63, ["Hariri nyaris!"], 126, 440, 0),
    (63, 66, ["Tipis, tapi", "tetap tiga kosong."], 104, 456, 0),
    (66, 68, ["Terakhir!"], 140, 450, 0),
    (68, 71, ["Uka sudah jauh.", "Hariri?"], 108, 456, 0),
    (71, 73, ["Nah, jalan."], 130, 450, 0),
    (73, 75, ["Dikit lagi..."], 130, 450, 0),
    (75, 77, ["Uka finis!"], 146, 450, 0),
    (77, 81, ["Hariri finis juga.", "Ngos-ngosan."], 108, 456, 0),
    (81, 84, ["Yang penting sampai."], 98, 450, 0),
]


def ease_back(t):
    t = min(1, max(0, t)) - 1; return t * t * (2.6 * t + 1.6) + 1


@lru_cache(None)
def word(s, size, color, path=FAT, ext=True):
    """Satu kata: isi warna, tebal ke bawah (seperti pelampung), bayangan lembut."""
    f = font(path, size); x0, y0, x1, y1 = f.getbbox(s, anchor="ls"); p = 34; k = max(3, size // 17) if ext else 0
    w, h = x1 - x0 + 2 * p, int(size * 1.2) + 2 * p; at = (p - x0, p + int(size * .86))
    sh = Image.new("L", (w, h), 0); ds = ImageDraw.Draw(sh); ds.text((at[0], at[1] + k + 5), s, 190, f, "ls", features=["-liga"]); sh = sh.filter(ImageFilter.GaussianBlur(11))
    im = Image.new("RGBA", (w, h), (8, 34, 70, 0)); im.putalpha(sh); d = ImageDraw.Draw(im)
    if ext:
        for i in range(k, 0, -1): d.text((at[0], at[1] + i), s, DEEP + (255,), f, "ls", stroke_width=3, stroke_fill=DEEP + (255,), features=["-liga"])
        d.text(at, s, color + (255,), f, "ls", stroke_width=3, stroke_fill=DEEP + (255,), features=["-liga"])
    d.text(at, s, color + (255,), f, "ls", features=["-liga"])
    a = np.asarray(im).astype(np.float32) / 255; a[..., :3] *= a[..., 3:]
    return a, x1 - x0, p, at[1]


def stamp(dst, src, cx, cy, ax, ay, sc=1., rot=0., op=1.):
    """Tempel src (premultiplied) ke dst; titik (ax, ay) milik src jatuh di (cx, cy)."""
    if op <= .01 or sc <= .02: return
    c, s = math.cos(rot) * sc, math.sin(rot) * sc; M = np.float32([[c, -s, 0], [s, c, 0]])
    h, w = src.shape[:2]; P = np.float32([[0, 0], [w, 0], [w, h], [0, h]]) - (ax, ay); Q = P @ M[:, :2].T + (cx, cy)
    x0, y0 = np.floor(Q.min(0)).astype(int) - 1; x1, y1 = np.ceil(Q.max(0)).astype(int) + 1
    X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(dst.shape[1], x1), min(dst.shape[0], y1)
    if X1 <= X0 or Y1 <= Y0: return
    M[:, 2] = np.float32([cx, cy]) - M[:, :2] @ np.float32([ax, ay]) - (X0, Y0)
    r = cv2.warpAffine(src, M, (X1 - X0, Y1 - Y0), flags=cv2.INTER_LINEAR) * op
    b = dst[Y0:Y1, X0:X1]; b *= 1 - r[..., 3:]; b += r


@lru_cache(None)
def _fit(lines, size, wide):
    return min(size, int(size * wide / max(font(FAT, size).getlength(l) for l in lines)))


fit = lambda lines, size, wide=900: _fit(tuple(lines), size, wide)


def captions(dst, n):
    t = n / BEAT
    for a, z, lines, size, cy, _ in CAPS:
        if not a <= t < z: continue
        out = min(1, (z - t) * BEAT / 4) if z not in (8,) else 1; k = n - a * BEAT; idx = 0; size = fit(lines, size); gap = size * 1.14
        bob = math.sin(n / 30 * 2.3) * 5
        for li, line in enumerate(lines):
            ws = line.split(" "); f = font(FAT, size); sp = f.getlength(" ") + 2
            L = [f.getlength(w) for w in ws]; x = 540 - (sum(L) + sp * (len(ws) - 1)) / 2; y = cy + (li - (len(lines) - 1) / 2) * gap
            for w, l in zip(ws, L):
                key = w.strip(".,:!?"); im, iw, p, base = word(w, size, COL.get(key, CREAM))
                first = 0 if a == 0 else 1; g = (k - idx * 2 - first * 0) / 7 if a else 1 + k   # kata pertama video langsung tampil
                e = ease_back(g); op = min(1, max(0, g * 2.5)) * out
                stamp(dst, im, x + l / 2, y + bob + (1 - min(1, max(0, g))) * 46 - (1 - out) * 26 + math.sin(n / 30 * 2.3 + idx * .9) * 3,
                      p + iw / 2, base - size * .34, .55 + .45 * e, math.sin(n / 30 * 1.7 + idx) * .011, op)
                x += l + sp; idx += 1


def pill(w, h, color, r=None, sh=True):
    p = 30; S = 3; im = Image.new("L", ((w + 2 * p) * S, (h + 2 * p) * S), 0)
    ImageDraw.Draw(im).rounded_rectangle((p * S, p * S, (p + w) * S, (p + h) * S), (r or h / 2) * S, 255); m = im.resize((w + 2 * p, h + 2 * p), Image.LANCZOS)
    a = np.zeros((h + 2 * p, w + 2 * p, 4), np.float32)
    if sh:
        s = np.asarray(m.filter(ImageFilter.GaussianBlur(10))).astype(np.float32) / 255 * .42; s = np.roll(s, 6, 0); a[..., :3] = np.array([8, 34, 70]) / 255 * s[..., None]; a[..., 3] = s
    c = np.zeros_like(a); v = np.asarray(m).astype(np.float32) / 255; c[..., :3] = np.array(color) / 255 * v[..., None]; c[..., 3] = v
    return a * (1 - v[..., None]) + c


def put(a, s, x, y, size, color, path=FAT, anchor="mm", op=1.):
    im = Image.new("L", (a.shape[1], a.shape[0]), 0); ImageDraw.Draw(im).text((x, y), s, 255, font(path, size), anchor)
    v = np.asarray(im).astype(np.float32) / 255 * op; a *= 1 - v[..., None]; a[..., :3] += np.array(color) / 255 * v[..., None]; a[..., 3] += v


@lru_cache(None)
def bug(uka, prev, fr, lap):
    """Papan skor kecil. fr = kemajuan angka bergulir 0..1."""
    w, h, p = 640, 96, 30; a = pill(w, h, SUN)
    v = np.asarray(Image.fromarray((pill(w, h, CORAL, sh=False)[..., 3] * 255).astype(np.uint8))).astype(np.float32) / 255
    half = np.zeros_like(v); half[:, p + w // 2:] = 1; v = (v * half)[..., None]
    a = a * (1 - v) + np.concatenate([np.ones_like(a[..., :3]) * np.array(CORAL) / 255, np.ones_like(a[..., :1])], -1) * v
    m = p + h // 2
    put(a, "Uka", p + 98, m, 54, NAVY); put(a, "Hariri", p + w - 122, m, 54, NAVY)
    b = pill(180, h - 16, NAVY, 26, False); x0, y0 = p + w // 2 - 90 - 30, p + 8 - 30
    num = np.zeros((h - 16, 180, 4), np.float32)
    if fr < 1: put(num, str(prev), 46, 39 - 80 * fr, 62, SUN, HEAVY)
    put(num, str(uka), 46, 39 + 80 * (1 - fr), 62, SUN, HEAVY); put(num, "–", 90, 37, 44, CREAM, HEAVY); put(num, "0", 134, 39, 62, CORAL, HEAVY)
    q = b[30:-30, 30:-30]; mask = q[..., 3:].copy(); q *= 1 - num[..., 3:]; q += num * mask
    r = a[y0:y0 + b.shape[0], x0:x0 + b.shape[1]]; r *= 1 - b[..., 3:]; r += b
    return a


@lru_cache(None)
def laptag(l):
    a = pill(296, 60, NAVY, sh=False); a *= .86; put(a, f"Putaran {l} dari 4", 178, 59, 36, CREAM, SANS); return a


def scorebug(dst, n):
    t = n / BEAT
    if not 15 <= t < 84: return
    s = max([0] + [v for b, v in SCORE.items() if t >= b]); b0 = max([0] + [b for b in SCORE if t >= b]); k = n - b0 * BEAT if b0 else 99
    fr = round(min(1, k / 7), 2); fr = fr * fr * (3 - 2 * fr); lap = max(v for b, v in LAPS.items() if t >= b)
    a = bug(s, max(0, s - 1), round(fr, 3), lap); inn = ease_back((n - 15 * BEAT - 4) / 10); out = min(1, (84 * BEAT - n) / 6)
    sc = 1 + .13 * math.exp(-k / 5) * math.cos(k / 2.6) if b0 else 1.
    if b0 and k < 22:                      # percikan kecil saat angka naik
        for i in range(12):
            an = -math.pi * (i + .5) / 12 if i % 2 else math.pi * (i + .5) / 12; r = 70 + 230 * (1 - math.exp(-k / 6)) * (.6 + .4 * ((i * 7) % 5) / 4)
            x, y = 540 + math.cos(an) * r * 1.5, 196 + math.sin(an) * r * .55 + .35 * k * k * .5; q = max(0, 1 - k / 22)
            cv2.circle(dst, (int(x * 8), int(y * 8)), int((5 + (i * 5) % 7) * q * 8), (.9 * q, .98 * q, 1. * q, q), -1, cv2.LINE_AA, 3)
    stamp(dst, laptag(lap), 540, 196 + 84 + (1 - inn) * -150, 178, 60, min(1., inn), 0, min(1, max(0, inn)) * out)
    stamp(dst, a, 540, 196 + (1 - inn) * -160, a.shape[1] / 2, a.shape[0] / 2, sc, 0, out)


@lru_cache(None)
def nametag(s):
    f = font(FAT, 50); w = int(f.getlength(s)) + 56; h = 74; a = pill(w, h, COL[s], 30); a = np.pad(a, ((0, 26), (0, 0), (0, 0)))
    cx = a.shape[1] // 2; m = np.zeros(a.shape[:2], np.uint8)
    cv2.fillPoly(m, [np.int32([[cx - 17, 30 + h - 3], [cx + 17, 30 + h - 3], [cx, 30 + h + 22]])], 255, cv2.LINE_AA); v = (m.astype(np.float32) / 255)[..., None]
    a = a * (1 - v) + np.concatenate([np.ones_like(a[..., :3]) * np.array(COL[s]) / 255, np.ones_like(v)], -1) * v
    put(a, s, cx, 30 + h // 2 + 1, 50, NAVY); return a


# label nama: (beat mulai, selesai, nama, [(frame sumber, x, y kepala)])
TAGS = [
    (8.6, 14.9, "Uka", [(302, 122, 636), (307, 124, 636)]),
    (9.4, 14.9, "Hariri", [(302, 326, 622), (303, 316, 632), (304, 372, 580), (305, 330, 498), (306, 380, 498), (307, 446, 514)]),
]


def tags(dst, n, src, cam):
    t = n / BEAT
    for a, z, s, keys in TAGS:
        if not a <= t < z: continue
        i, f = src; u = i + f; ks = np.array(keys, float); x, y = np.interp(u, ks[:, 0], ks[:, 1]), np.interp(u, ks[:, 0], ks[:, 2])
        X, Y = cam(x, y); im = nametag(s); e = ease_back((n - a * BEAT) / 8); out = min(1, (z * BEAT - n) / 4)
        stamp(dst, im, X, Y - 16 + math.sin(n / 30 * 3 + a) * 4, im.shape[1] / 2, 30 + 74 + 22, max(.01, e), 0, out)


@lru_cache(None)
def board():
    w, h = 900, 250; a = pill(w, h, CREAM, 54); p = 30
    put(a, "Skor akhir", p + w // 2, p + 47, 46, NAVY, SANS)
    b = pill(420, 132, SUN, 40, False); c = pill(420, 132, CORAL, 40, False)
    for q, x in ((b, p + 22 - 30), (c, p + w - 442 - 30)):
        r = a[p + 92 - 30:p + 92 - 30 + q.shape[0], x:x + q.shape[1]]; r *= 1 - q[..., 3:]; r += q
    put(a, "Uka", p + 148, p + 157, 72, NAVY); put(a, "4", p + 362, p + 156, 112, NAVY, HEAVY)
    put(a, "Hariri", p + w - 268, p + 157, 72, NAVY); put(a, "0", p + w - 90, p + 156, 112, NAVY, HEAVY); return a


def ending(dst, n):
    t = n / BEAT
    if t < 84: return
    a = board(); e = ease_back((n - 84 * BEAT) / 9); stamp(dst, a, 540, 330, a.shape[1] / 2, a.shape[0] / 2, .6 + .4 * e, -.02 * (1 - e), min(1, (n - 84 * BEAT + 1) / 3))
    for b, s, size, y, col in ((85.5, "Kacamata: bersih.", 88, 536, CREAM), (87, "Kamu tim siapa?", 112, 676, SUN)):
        if t < b: continue
        ws = s.split(" "); f = font(FAT, size); sp = f.getlength(" ") + 2; L = [f.getlength(w) for w in ws]; x = 540 - (sum(L) + sp * (len(ws) - 1)) / 2
        for i, (w, l) in enumerate(zip(ws, L)):
            im, iw, p, base = word(w, size, col); g = (n - b * BEAT - i * 2) / 7
            stamp(dst, im, x + l / 2, y + (1 - min(1, max(0, g))) * 40 + math.sin(n / 30 * 2.3 + i) * 4, p + iw / 2, base - size * .34, .55 + .45 * ease_back(g), 0, min(1, max(0, g * 2.5))); x += l + sp
