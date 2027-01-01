"""Ruang Kenangan: 3 gambar -> drama 16:9 tanpa dialog, hanya caption.
python3 potong.py ; python3 musik.py ; python3 film.py [--at 1,8,20 | --lembar]"""
import os, sys, math, subprocess
import cv2, numpy as np
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, "../../masking-style/engine"))
W, H, FPS, DUR = 1920, 1080, 30, 25.0
SW, SH = 1672, 941
FONT = os.path.join(D, "../../talkinghead-style/engine/fonts/instrument-serif.woff2")
S2, S3, KILAT = 7.6, 15.2, 18.0          # awal scene 2, scene 3, jepretan
CAP = [(.9, 3.7, "Sore itu, kami masuk ke ruang penuh kenangan."),
       (4.1, 7.2, "Setiap raknya menyimpan cerita."),
       (8.3, 11.3, "Lalu, satu piringan hitam membuat kami berhenti."),
       (11.8, 14.8, "Seperti apa ya, bunyinya?"),
       (15.7, 17.9, "Sebelum pulang, satu foto dulu.")]
AKHIR = [(19.2, "Di antara koleksi musik dan kenangan masa lalu,"),
         (20.9, "selalu ada cerita sederhana yang menyenangkan untuk dikenang.")]

ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def ease(a, b, x): t = float(np.clip((x - a) / (b - a), 0, 1)); return t * t * t * (t * (6 * t - 15) + 10)

# ---- mata: (cx, cy, rx, ry, sudut, bulu mata)
MATA = {"1": {"w": [(611, 335, 26, 22, 5), (711, 355, 34, 20, 14)], "p": [(937, 220, 20, 22, 0), (1026, 184, 29, 23, -12)]},
        "2": {"w": [(636, 391, 38, 24, -10), (755, 357, 31, 24, -42)], "p": [(928, 272, 24, 22, 12), (1031, 234, 32, 24, -14)]},
        "3": {"p": [(858, 259, 28, 24, 5), (966, 206, 33, 26, -15)]}}
KEDIP = {"1": {"w": [2.6, 5.9], "p": [4.5, 6.9]}, "2": {"w": [9.6, 13.1], "p": [10.5, 13.7]}, "3": {"p": [16.5]}}
# ---- gerak lokal: (pusat x,y, radius, pivot x,y, putaran derajat, geser x,y, periode, fase)
GERAK = {"1": [(690, 330, 210, 690, 500, 1.3, 0, 2, 4.2, 0), (1010, 150, 210, 1070, 320, 1.2, 0, 2, 5.0, 1.7),
               (255, 430, 130, 330, 560, 2.4, -3, 0, 3.4, .6), (1100, 620, 260, 1100, 900, 0, 0, -3, 3.8, .4)],
         "2": [(660, 340, 210, 620, 520, 1.3, 0, 2, 4.0, .5), (1010, 190, 210, 1120, 330, 1.3, 0, 2, 4.8, 2.1),
               (840, 660, 250, 760, 800, 1.1, 0, -3, 3.6, 0)],
         "3": [(660, 400, 210, 650, 600, 1.4, 0, 2, 3.6, 0), (960, 190, 200, 1030, 340, 1.3, 0, 2, 4.2, 1.2),
               (500, 590, 120, 420, 760, 3.2, 0, 0, 1.5, 0), (1300, 320, 170, 1480, 620, 2.6, 0, 0, 1.7, .9)]}
DINDING = {"1": (400, 1265), "2": (385, 1330), "3": (310, 1310)}   # dinding belakang: kiri, kanan

def siapkan(n):
    from plate import fill_from
    im = cv2.imread(f"{D}/photos/{n}.png").astype(np.float32); a = cv2.imread(f"{D}/kerja/{n}_alpha.png", 0).astype(np.float32) / 255
    y, x = np.mgrid[0:SH, 0:SW].astype(np.float32)
    l, r = DINDING[n]; d = .75 * np.maximum(np.clip((l - x) / l, 0, 1), np.clip((x - r) / (SW - r), 0, 1))
    meja = ss(.80, .86, y / SH) * ss(.30, .36, x / SW) if n == "2" else np.zeros_like(d)
    d = d * (1 - meja) + meja
    tebal = cv2.dilate((a > .03).astype(np.uint8), np.ones((15, 15))).astype(np.float32)
    isi = cv2.GaussianBlur(fill_from(im, 1 - tebal), (0, 0), 3)
    # dekat tepi: cerminkan tekstur latar melewati garis tepi, supaya celah paralaks berisi rak, bukan kabut
    from scipy.ndimage import distance_transform_edt
    jr, (iy, ix) = distance_transform_edt(tebal, return_indices=True)
    nx, ny = (cv2.GaussianBlur(v.astype(np.float32), (0, 0), 5) for v in (ix, iy)); mx, my = 2 * nx - x, 2 * ny - y
    cm = cv2.remap(im, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); sah = 1 - cv2.remap(tebal, mx, my, cv2.INTER_LINEAR, borderValue=1)
    sah = cv2.GaussianBlur(cv2.erode(sah, np.ones((5, 5))), (0, 0), 3) * (1 - ss(70, 120, jr)); isi = isi * (1 - sah[..., None]) + cm * sah[..., None]
    k = cv2.GaussianBlur(tebal, (0, 0), 1.5)[..., None] * (1 - meja[..., None]); bg = im * (1 - k) + isi * k
    # kelopak: kulit sekitar mata, lalu garis bulu mata
    tutup = {}
    for who, mt in MATA.get(n, {}).items():
        kulit = im.copy(); area = np.zeros((SH, SW), np.float32); lv = np.zeros((SH, SW), np.float32); garis = np.zeros((SH * 4, SW * 4), np.uint8)
        for cx, cy, rx, ry, ang in mt:
            x0, x1, y0, y1 = cx - 70, cx + 70, cy - 60, cy + 60; c = im[y0:y1, x0:x1]
            e = np.zeros((SH, SW), np.uint8); cv2.ellipse(e, (cx, cy), (rx, ry), ang, 0, 360, 255, -1, cv2.LINE_AA); e = e.astype(np.float32) / 255
            lab = cv2.cvtColor(c / 255, cv2.COLOR_BGR2LAB); ring = cv2.dilate(e, np.ones((9, 9)))[y0:y1, x0:x1] - e[y0:y1, x0:x1] > .5
            med = np.median(lab[ring], 0); ok = (np.linalg.norm(lab - med, axis=2) < 11) & (e[y0:y1, x0:x1] < .02)
            f = cv2.GaussianBlur(fill_from(c, ok.astype(np.float32)), (0, 0), 3)
            f *= (1 - .07 * np.clip(1 - np.hypot(x[y0:y1, x0:x1] - cx, y[y0:y1, x0:x1] - cy) / rx, 0, 1))[..., None]
            m = e[y0:y1, x0:x1, None]; kulit[y0:y1, x0:x1] = kulit[y0:y1, x0:x1] * (1 - m) + f * m
            area = np.maximum(area, e); t = math.radians(ang)
            v = (-(x - cx) * math.sin(t) + (y - cy) * math.cos(t)) / ry; lv = np.where(e > 0, v, lv)
            u = np.linspace(-.93, .93, 40); vv = .25 + .38 * (1 - u * u)
            px = cx + u * rx * math.cos(t) - vv * ry * math.sin(t); py = cy + u * rx * math.sin(t) + vv * ry * math.cos(t)
            for i in range(39):
                w = 4 * (1.6 + (2.4 if who == "w" else 1.3) * (1 - abs(u[i]) ** 2))
                cv2.line(garis, (int(px[i] * 4), int(py[i] * 4)), (int(px[i + 1] * 4), int(py[i + 1] * 4)), 255, int(w), cv2.LINE_AA)
        g = cv2.resize(garis, (SW, SH), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255
        kulit = kulit * (1 - g) + np.array([26, 24, 38], np.float32) * g; tutup[who] = (kulit, np.maximum(area, g[..., 0]), lv)
    bg2 = cv2.resize(bg, (SW * 2, SH * 2), interpolation=cv2.INTER_CUBIC)
    return dict(im=im, a=a, bg=bg2, d=d, tutup=tutup, memo={})

def orang(P, n, t):
    """Lapisan karakter dengan mata pada saat t (premultiplied, 2x)."""
    st = {w: max([float(np.clip(1.25 - abs(t - b) / .1, 0, 1)) for b in KEDIP.get(n, {}).get(w, [])] + [0]) for w in P["tutup"]}
    key = tuple(round(v, 2) for v in st.values())
    if key not in P["memo"]:
        im = P["im"].copy()
        for w, c in st.items():
            if c <= 0: continue
            kulit, area, lv = P["tutup"][w]; m = area if c >= 1 else area * np.clip((-1 + 1.7 * c - lv) * 10, 0, 1)
            im = im * (1 - m[..., None]) + kulit * m[..., None]
        q = np.dstack([im * P["a"][..., None], P["a"] * 255]); q = cv2.resize(q, (SW * 2, SH * 2), interpolation=cv2.INTER_CUBIC)
        b = cv2.GaussianBlur(q, (0, 0), 2.2); q = q + .45 * (q - b); q[..., 3] = np.clip(q[..., 3], 0, 255)
        if len(P["memo"]) > 3: P["memo"].pop(next(iter(P["memo"])))
        P["memo"][key] = q.astype(np.float32)
    return P["memo"][key]

LY, LX = np.mgrid[0:H // 4 + 1, 0:W // 4 + 1].astype(np.float32); LX *= 4; LY *= 4
def besar(m): return cv2.warpAffine(m, np.float32([[.25, 0, 0], [0, .25, 0]]), (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP)

_P = {}
def adegan(n, t, cam, beku=None):
    """cam = (cx, cy, zoom) dalam 0..1; gambar penuh = (.5, .5, 1)."""
    if n not in _P: _P[n] = siapkan(n)
    P = _P[n]; tg = t if beku is None else beku; cx, cy, z = cam; k = SW / W
    sx = cx * SW + (LX - W / 2) * k / z; sy = cy * SH + (LY - H / 2) * (SH / H) / z
    dep = cv2.remap(P["d"], sx, sy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    f = .97 + .03 * dep; zb = 1.03 + (z - 1.03) * f; bx, by = .5 + (cx - .5) * f, .5 + (cy - .5) * f
    gx = bx * SW + (LX - W / 2) * k / zb; gy = by * SH + (LY - H / 2) * (SH / H) / zb
    bg = cv2.remap(P["bg"], besar(gx) * 2 + .5, besar(gy) * 2 + .5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    dx = np.zeros_like(sx); dy = np.zeros_like(sy)
    for hx, hy, r, px, py, rot, tx, ty, per, ph in GERAK[n]:
        w = np.exp(-(((sx - hx) ** 2 + (sy - hy) ** 2) / (r * r)) ** 2); s = math.sin(2 * math.pi * tg / per + ph); s2 = math.sin(2 * math.pi * tg / per + ph + .9)
        a = math.radians(rot * s); dx += w * (-(sy - py) * a + tx * s2); dy += w * ((sx - px) * a + ty * s2)
    if n == "2": fade = 1 - ss(.80, .88, sy / SH) * ss(.30, .36, sx / SW); dx *= fade; dy *= fade
    fg = cv2.remap(orang(P, n, tg), besar(sx - dx) * 2 + .5, besar(sy - dy) * 2 + .5, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    al = np.clip(fg[..., 3:] / 255, 0, 1)
    return np.clip(fg[..., :3] + bg * (1 - al), 0, 255)

# ---- suasana
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = (1 - .34 * ss(.55, 1.15, np.hypot((XX - W / 2) / (W / 2), (YY - H / 2) / (H / 2)) / 1.15))[..., None]
BAWAH = (1 - .42 * ss(.72, 1.0, YY / H))[..., None]
R = np.random.default_rng(7); DEBU = [(R.random(), R.random(), R.uniform(2, 9), R.uniform(.006, .02), R.uniform(0, 6.28), R.uniform(.10, .36)) for _ in range(46)]
def suasana(im, t):
    g = np.zeros((H // 2, W // 2), np.float32)
    for x, y, r, v, ph, a in DEBU:
        px = ((x + .012 * math.sin(t * .6 + ph) + t * v * .5) % 1.1 - .05) * W / 2; py = ((y - t * v) % 1.1 - .05) * H / 2
        cv2.circle(g, (int(px * 16), int(py * 16)), int(r / 2 * 16), float(a * (.6 + .4 * math.sin(t * 1.3 + ph))), -1, cv2.LINE_AA, 4)
    g = cv2.resize(cv2.GaussianBlur(g, (0, 0), 1.3), (W, H))[..., None]
    sinar = np.exp(-(((XX - W * (.18 + .05 * math.sin(t * .25))) + (YY) * .55) / 420) ** 2)[..., None] * (1 - YY[..., None] / H * .8) * .13
    hangat = np.array([150, 215, 255], np.float32)
    im = im * np.array([.95, 1.0, 1.025], np.float32); im = 255 - (255 - im) * (1 - np.clip(g + sinar, 0, 1) * hangat / 255)
    return im * VIG

def bocor(im, t, c, w=.45):
    """Cahaya hangat menyapu saat pindah adegan."""
    k = math.exp(-((t - c) / w * 1.6) ** 2)
    if k < .01: return im
    x = W * (.5 + (t - c) / w * .7); g = (np.exp(-((XX - x + (YY - H / 2) * .4) / 620) ** 2) * k * .85)[..., None]
    return 255 - (255 - im) * (1 - g * np.array([.35, .62, 1.0], np.float32))

_F = {}
def font(s): return _F.setdefault(s, ImageFont.truetype(FONT, s))
def tulis(im, txt, size, y, t, t0, t1=None, jeda=.11):
    """Satu baris di tengah; kata muncul satu per satu."""
    if t < t0 or (t1 and t > t1): return im
    f = font(size); out = 1 if not t1 else 1 - ease(t1 - .35, t1, t); x = W / 2 - f.getlength(txt) / 2
    L = Image.new("L", (W, 190), 0); pos = 0
    for i, kata in enumerate(txt.split(" ")):
        p = ease(t0 + i * jeda, t0 + i * jeda + .45, t)
        if p > 0:
            q = Image.new("L", (W, 190), 0); ImageDraw.Draw(q).text((x + f.getlength(txt[:pos]), 120 + 14 * (1 - p)), kata, font=f, fill=int(255 * p * out), anchor="ls")
            L = Image.fromarray(np.maximum(np.asarray(L), np.asarray(q)))
        pos += len(kata) + 1
    a = np.asarray(L).astype(np.float32) / 255; y0 = int(y - 120); y1 = min(H, y0 + 190); a = a[:y1 - y0]
    sh = np.clip(cv2.GaussianBlur(a, (0, 0), 3) * .75 + cv2.GaussianBlur(a, (0, 0), 14) * .9, 0, .85)[..., None]; a = a[..., None]
    im[y0:y1] = im[y0:y1] * (1 - sh) * (1 - a) + np.array([228, 243, 255], np.float32) * a
    return im

def bidik(im, t):
    p = ease(S3 + .7, S3 + 1.1, t); m = 96 - 22 * p - 8 * ease(KILAT - .5, KILAT - .1, t); g = np.zeros((H, W), np.uint8); L = 74
    for x, y, sx, sy in [(m, m, 1, 1), (W - m, m, -1, 1), (m, H - m, 1, -1), (W - m, H - m, -1, -1)]:
        cv2.line(g, (int(x), int(y)), (int(x + sx * L), int(y)), 255, 4, cv2.LINE_AA); cv2.line(g, (int(x), int(y)), (int(x), int(y + sy * L)), 255, 4, cv2.LINE_AA)
    a = g[..., None].astype(np.float32) / 255 * .9 * p; return im * (1 - a) + 250 * a

def lerp(a, b, p): return tuple(x + (y - x) * p for x, y in zip(a, b))
def kamera1(t): return lerp((.2575, .40, 1.95), (.5, .485, 1.045), ease(.2, 6.6, t)) if t < 6.6 else (.5, .485, 1.045 + .006 * (t - 6.6))
def kamera2(t):
    a = lerp((.505, .66, 2.0), (.50, .485, 1.06), ease(S2 - .3, S2 + 3.4, t)); return lerp(a, (.66, .70, 1.66), ease(S2 + 3.7, S3 + .2, t))
def kamera3(t): return (.5, .49, 1.05 + .05 * ease(S3 - .3, KILAT + .3, t))

_K = {}
def foto_akhir():
    """Foto bingkai putih + latar ruangan buram."""
    if not _K:
        f = adegan("3", KILAT, kamera3(KILAT), KILAT); f = np.clip(f * np.array([.94, 1, 1.03], np.float32), 0, 255)
        b = cv2.GaussianBlur(cv2.resize(_P["3"]["bg"], (W, H)), (0, 0), 26) * .42
        bd = 34; c = cv2.copyMakeBorder(f, bd, bd, bd, bd, cv2.BORDER_CONSTANT, value=(232, 243, 250)); _K.update(c=c, b=b, bd=bd)
    return _K

def frame(i):
    t = i / FPS; X = .32
    if t < KILAT:
        if t < S2 - X: im = adegan("1", t, kamera1(t))
        elif t < S2 + X: p = ease(S2 - X, S2 + X, t); im = adegan("1", t, kamera1(t)) * (1 - p) + adegan("2", t, kamera2(t)) * p
        elif t < S3 - X: im = adegan("2", t, kamera2(t))
        elif t < S3 + X: p = ease(S3 - X, S3 + X, t); im = adegan("2", t, kamera2(t)) * (1 - p) + adegan("3", t, kamera3(t)) * p
        else: im = adegan("3", t, kamera3(t))
        im = bocor(bocor(suasana(im, t), t, S2), t, S3) * BAWAH
        if t > S3 + .7: im = bidik(im, t)
        for a, b, s in CAP: im = tulis(im, s, 84, 985, t, a, b)
    else:
        K = foto_akhir(); p = ease(KILAT + .25, KILAT + 1.25, t); s = (1 - p) * 1.0 + p * .575 + .003 * max(0, t - KILAT - 1.25)
        rot = -1.8 * p; y = H / 2 + (408 - H / 2) * p; bd = K["bd"]
        M = cv2.getRotationMatrix2D((W / 2 + bd, H / 2 + bd), rot, s); M[0, 2] += -bd; M[1, 2] += y - H / 2 - bd
        fl = cv2.INTER_AREA if s < .9 else cv2.INTER_LINEAR
        pra = cv2.GaussianBlur(K["c"], (0, 0), .01 + .55 * p) if p > .05 else K["c"]
        c = cv2.warpAffine(pra, M, (W, H), flags=cv2.INTER_CUBIC); a = cv2.warpAffine(np.ones(K["c"].shape[:2], np.float32), M, (W, H), flags=cv2.INTER_LINEAR)[..., None]
        sh = cv2.GaussianBlur(np.roll(a[..., 0], 18, 0), (0, 0), 22)[..., None] * .6
        im = suasana(K["b"] * (1 - sh), t) * (1 - a) + np.clip(c, 0, 255) * a
        for t0, s_ in AKHIR: im = tulis(im, s_, 70, 905 if t0 < 20 else 990, t, t0, None, .13)
    fl = max(0, 1 - (t - KILAT) / .55) ** 1.6 if t >= KILAT - .001 else 0
    im = im + (255 - im) * fl
    im = im * ease(0, .9, t) * (1 - ease(DUR - .75, DUR - .08, t))
    im = im + np.random.default_rng(i).normal(0, 2.2, (H // 2, W // 2, 1)).repeat(2, 0).repeat(2, 1)
    return np.clip(im + .5, 0, 255).astype(np.uint8)

def bagian(a):
    k, i0, i1 = a; cv2.setNumThreads(1); p = f"{D}/kerja/b{k}.mp4"
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "8", "-pix_fmt", "yuv444p", p], stdin=subprocess.PIPE)
    for i in range(i0, i1): ff.stdin.write(frame(i).tobytes())
    ff.stdin.close(); assert ff.wait() == 0; return p

def still(t): cv2.setNumThreads(1); return frame(int(round(t * FPS)))
if __name__ == "__main__":
    a = sys.argv[1:]; os.makedirs(f"{D}/out", exist_ok=True)
    if a and a[0] == "--at":
        for t in map(float, a[1].split(",")): cv2.imwrite(f"{D}/out/t{t:05.2f}.png", still(t))
    elif a and a[0] == "--lembar":
        ts = [.8, 2.6, 4.5, 6.5, 7.6, 8.6, 10.5, 12.5, 14.5, 15.3, 16.5, 17.6, 18.1, 18.7, 20.5, 23]
        with Pool(4) as p: s = p.map(still, ts, chunksize=1)
        s = [cv2.resize(x, (640, 360), interpolation=cv2.INTER_AREA) for x in s]
        cv2.imwrite(f"{D}/out/lembar.jpg", np.vstack([np.hstack(s[i:i + 4]) for i in range(0, 16, 4)]))
    else:
        N = int(DUR * FPS); n = 10; e = [round(N * i / n) for i in range(n + 1)]
        with Pool(4) as p: ps = p.map(bagian, [(i, e[i], e[i + 1]) for i in range(n)], chunksize=1)
        open(f"{D}/kerja/daftar.txt", "w").write("".join(f"file '{x}'\n" for x in ps))
        subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{D}/kerja/daftar.txt", "-i", f"{D}/kerja/musik.wav", "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-vf", "scale=out_color_matrix=bt709", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", str(DUR), f"{D}/out/ruang-kenangan-16x9.mp4"])
