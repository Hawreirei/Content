"""Rangkai film 45 detik (1350 frame, 24 birama 128 BPM): rekaman asli dan 3D bergantian, tanpa narasi.
rangkai45.py <frame asli/> <3D lama/> <3D baru/> <keluar.mp4> <a> <b>      potongan video bisu
rangkai45.py <frame asli/> <3D lama/> <3D baru/> <keluar.jpg> foto n1 n2 ... lembar periksa"""
import sys, os, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
ASLI, TIGA, BARU, KELUAR = sys.argv[1:5]; W, H, FPS, N = 1080, 1920, 30, 1350; BR = 56.25; mulai = lambda b: int(round(b * BR + 1e-6)); KT = lambda k: k * BR / 4          # KT: ketuk -> frame
FD = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../renang-siluet/fonts"); fnt = lambda n, f="BagelFatOne": ImageFont.truetype(f"{FD}/{f}.ttf", n); KUNING, PUTIH, GELAP, KORAL, BIRU = (255, 214, 64), (255, 255, 255), (16, 44, 66), (255, 112, 98), (40, 178, 214)
ss = lambda a, b, t: (lambda q: q * q * (3 - 2 * q))(min(1, max(0, (t - a) / (b - a)))); pegas = lambda t: 1 - np.exp(-7.5 * t) * np.cos(15 * t) if t > 0 else 0.          # membal lalu diam
S_ = {k: mulai(b) for k, b in dict(duet=5, nyata=8, ciprat=9, senyum=12, potong=16, tos=18, akhir=21, foto=22).items()}
# ---- gambar dasar ----
def besar(a, tajam): a = cv2.resize(a, (W, H), interpolation=cv2.INTER_LANCZOS4).astype(np.float32); return a + tajam * (a - cv2.GaussianBlur(a, (0, 0), 2.2))
_c = {}
def simpan(k, f):
    if k not in _c:
        if len(_c) > 8: _c.pop(next(iter(_c)))
        _c[k] = f()
    return _c[k]
def warna(a): x = np.clip(a / 255, 0, 1); x = x + .10 * (x - .5) * (1 - abs(2 * x - 1)); l = x @ np.float32([.114, .587, .299]); x = l[..., None] + (x - l[..., None]) * 1.10; x[..., 2] *= 1.02; return x * 255
asli = lambda i: simpan(("a", i), lambda: warna(besar(cv2.imread(f"{ASLI}/{i:04d}.png"), .55)))
def tiga(d, i):
    i = max(0, i); p = f"{d}/{i:04d}.png"
    while not os.path.exists(p) and i > 0: i -= 1; p = f"{d}/{i:04d}.png"
    return simpan((d, i), lambda: warna(besar(cv2.imread(p), .45)))
def zum(a, k, cx=W/2, cy=H/2, put=0.): return a if abs(k - 1) < 1e-4 and not put else cv2.warpAffine(a, cv2.getRotationMatrix2D((cx, cy), put, k), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
def kabur_zum(a, s, n=7, cx=W/2, cy=1150): return a if s < .002 else sum(zum(a, 1 + s * j / (n - 1), cx, cy) for j in range(n)) / n
def kabur_x(a, n): n = int(n) | 1; return a if n < 3 else cv2.blur(a, (n, 1))
def _butir(n=256):
    y, x = np.mgrid[-1:1:n*1j, -1:1:n*1j].astype(np.float32); r = np.hypot(x, y); tepi = np.clip((1 - r) / .05, 0, 1); a = (.10 + .62 * np.clip(r, 0, 1) ** 5 + .16 * np.clip(-y, 0, 1)) * tepi
    a = np.maximum(a, .95 * np.exp(-(((x + .38) / .20) ** 2 + ((y + .46) / .12) ** 2))); return np.maximum(a, .55 * np.exp(-(((x - .42) / .13) ** 2 + ((y - .52) / .08) ** 2)) * tepi)
_b = _butir(); _r = np.random.default_rng(3); GB = [(_r.uniform(-40, W + 40), _r.uniform(-60, H + 420), 26 + 190 * _r.random() ** 2.2, _r.random(), _r.uniform(-140, 140)) for _ in range(230)]
def busa(dasar, q, d):   # q 0..1 = seberapa tertutup gelembung
    m = np.zeros((H // 2, W // 2), np.float32)
    for x, y, r, f, vx in GB:
        R = int(r * (.55 + .75 * q)); k = min(1, max(0, (q * 1.5 - f) * 4))
        if k <= 0 or R < 4: continue
        cx, cy = int((x + vx * d) / 2), int((y - (d + .38) * (380 + 900 * r / 216)) / 2); s_ = cv2.resize(_b, (R, R), interpolation=cv2.INTER_AREA); x0, y0 = cx - R // 2, cy - R // 2; X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(W // 2, x0 + R), min(H // 2, y0 + R)
        if X1 > X0 and Y1 > Y0: z = m[Y0:Y1, X0:X1]; z[:] = 1 - (1 - z) * (1 - k * .8 * s_[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0])
    m = cv2.GaussianBlur(m, (0, 0), .8 + 2.5 * q); m = cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR)[..., None]; dasar = cv2.GaussianBlur(dasar, (0, 0), 1 + 26 * q) if q > .02 else dasar
    y = np.linspace(0, 1, H)[:, None, None]; air = np.float32([246, 240, 196]) * (1 - y) + np.float32([214, 196, 92]) * y; dasar = dasar * (1 - .97 * ss(.35, .92, q)) + air * .97 * ss(.35, .92, q); return dasar + (np.float32([255, 254, 246]) - dasar) * np.clip(m, 0, 1)
# ---- tulisan dan coretan ----
UK = ImageDraw.Draw(Image.new("L", (8, 8)))
def tulis(im, teks, x, y, uk, warna_=PUTIH, skala=1., putar=0., tepi=GELAP, op=1.):
    if skala <= .04 or op <= 0: return
    f = fnt(uk); w = UK.textlength(teks, font=f); L = Image.new("RGBA", (int(w + 90), int(uk * 1.5 + 60)), (0, 0, 0, 0)); d = ImageDraw.Draw(L); c = (L.width / 2, L.height / 2); d.text((c[0], c[1] + uk * .06), teks, font=f, fill=(*tepi, 255), anchor="mm", stroke_width=int(uk * .11), stroke_fill=(*tepi, 255)); d.text(c, teks, font=f, fill=(*warna_, 255), anchor="mm", stroke_width=int(uk * .085), stroke_fill=(*tepi, 255)); d.text(c, teks, font=f, fill=(*warna_, 255), anchor="mm")
    L = L.resize((max(1, int(L.width * skala)), max(1, int(L.height * skala))), Image.LANCZOS).rotate(putar, Image.BICUBIC, expand=True)
    if op < 1: L.putalpha(L.getchannel("A").point(lambda v: int(v * op)))
    x0, y0 = int(x - L.width / 2), int(y - L.height / 2); im.alpha_composite(L.crop((max(0, -x0), max(0, -y0), L.width, L.height)), (max(0, x0), max(0, y0)))
def huruf(im, teks, x, y, uk, u, w_=PUTIH, jeda=1.3, lama=30, putar=0.):          # huruf demi huruf memantul masuk
    f = fnt(uk); lebar = [UK.textlength(c, font=f) for c in teks]; X = x - sum(lebar) / 2; keluar = 1 - ss(lama - 5, lama, u)
    for i, c in enumerate(teks):
        q = (u - i * jeda) / FPS
        if c != " " and q > 0: tulis(im, c, X + lebar[i] / 2, y - 70 * np.exp(-9 * q) * np.cos(14 * q) + 5 * np.sin(u * .22 + i * .8), uk, w_, min(1.25, pegas(q * 1.3 + .06)) * (.4 + .6 * keluar), putar + 5 * np.sin(i * 2.1), op=keluar)
        X += lebar[i]
def garis(d, P, w, c): P = [tuple(p) for p in P]; d.line(P, fill=c, width=w, joint="curve"); [d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=c) for x, y in (P[0], P[-1])]
def goyang(n, benih, k, j=3.): return np.random.default_rng(benih * 100 + n // 4).normal(0, j, (k, 2))          # garis "mendidih" 7,5 kali per detik
def coret(im, n, bentuk, x, y, r, w_, u, lama=26, benih=1):
    """bentuk: sinar | ombak | bintang | pusar. u = umur (frame)."""
    if not 0 <= u < lama: return
    q = min(1, u / 6 + .15); op = 1 - ss(lama - 4, lama, u); L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L); c = (*w_, int(255 * op)); g = (*GELAP, int(150 * op)); G = []
    if bentuk == "sinar": z = goyang(n, benih, 9); G = [[(x + np.cos(a) * r * (.62 + .1 * q) + z[i, 0], y + np.sin(a) * r * (.62 + .1 * q) + z[i, 1]), (x + np.cos(a) * r * (.62 + .45 * q) + z[i, 0], y + np.sin(a) * r * (.62 + .45 * q) + z[i, 1])] for i, a in enumerate(np.linspace(np.pi * 1.08, np.pi * 1.92, 9))]
    if bentuk == "ombak": z = goyang(n, benih, 41, 1.6); X = np.linspace(-1, -1 + 2 * q, 41); G = [np.stack([x + X * r, y + np.sin(X * 11 + n * .35) * r * .11 + o], 1) + z for o in (0, 40)]
    if bentuk == "bintang":
        for i in range(5): z = goyang(n, benih + i, 11, 2.2); a0 = i * 1.257 + .4; R = r * (.75 + .5 * q); cx, cy = x + np.cos(a0) * R, y + np.sin(a0) * R; rr = (26 + 16 * (i % 3)) * pegas(max(0, u - i) / FPS); G.append([(cx + np.cos(k * np.pi / 5 + i) * rr * (1 if k % 2 == 0 else .45) + z[k, 0], cy + np.sin(k * np.pi / 5 + i) * rr * (1 if k % 2 == 0 else .45) + z[k, 1]) for k in range(11)]); G[-1][-1] = G[-1][0]
    if bentuk == "pusar": z = goyang(n, benih, 60, 1.4); A = np.linspace(0, 5.2 * np.pi * q, 60); G = [np.stack([x + np.cos(A) * r * A / 17, y + np.sin(A) * r * A / 17], 1) + z]
    for k, w in ((g, 17), (c, 10)): [garis(d, P, w, k) for P in G]
    im.alpha_composite(L)
def nama(im, teks, x, y, u, lama, w_, ujung=None):       # papan nama kecil, melayang
    if not 0 <= u < lama: return
    k = pegas(u / FPS * 1.2 + .03) * (1 - ss(lama - 5, lama, u)); y += 7 * np.sin(u * .16); f = fnt(66); w = UK.textlength(teks, font=f) + 76
    if k < .1: return
    L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    if ujung and k > .5: garis(d, [(x, y), (x + (ujung[0] - x) * .55 + 16, y + (ujung[1] - y) * .5), ujung], 9, (*PUTIH, 255)); d.ellipse((ujung[0] - 13, ujung[1] - 13, ujung[0] + 13, ujung[1] + 13), fill=(*PUTIH, 255))
    d.rounded_rectangle((x - w / 2 * k, y - 56 * k, x + w / 2 * k, y + 56 * k), 50 * k, fill=(*w_, 255), outline=(*PUTIH, 255), width=7); im.alpha_composite(L); tulis_polos(im, teks, x, y - 2, int(66 * min(1, k)), GELAP)
def tulis_polos(im, teks, x, y, uk, w_):
    if uk > 8: ImageDraw.Draw(im).text((x, y), teks, font=fnt(uk), fill=(*w_, 255), anchor="mm")
def tanda(im, n):
    a = 0.
    for p, q in ((mulai(1), S_["nyata"]), (S_["ciprat"], S_["potong"]), (S_["tos"], S_["akhir"])): a = max(a, ss(p + 4, p + 11, n) * (1 - ss(q - 9, q - 3, n)))
    if a <= 0: return
    f = fnt(32, "BricolageGrotesque-800"); w = UK.textlength("ILUSTRASI 3D", font=f); L = Image.new("RGBA", (int(w + 46), 58), (0, 0, 0, 0)); d = ImageDraw.Draw(L); d.rounded_rectangle((1, 1, L.width - 2, 56), 28, fill=(*GELAP, 120), outline=(255, 255, 255, 170), width=2); d.text((L.width / 2, 29), "ILUSTRASI 3D", font=f, fill=(255, 255, 255, 235), anchor="mm"); L.putalpha(L.getchannel("A").point(lambda v: int(v * a))); im.alpha_composite(L, (54, 186))
# ---- foto cetak di penutup ----
FOTO = [(152, 128, 574, 446, 372, -7, 88, (545, 1010)), (533, 0, 432, 415, 372, 8, 89, (470, 1075)), (302, 10, 470, 424, 372, -3, 90, (560, 1040))]
def kartu(i, x0, x1, y0, _):
    w, h = 720, 600; s = w / (x1 - x0); a = cv2.imread(f"{ASLI}/{i:04d}.png")[y0:y0 + int(h / s), x0:x1]; a = cv2.resize(a, (w, h), interpolation=cv2.INTER_LANCZOS4).astype(np.float32) / 255; l = cv2.GaussianBlur(a.max(2), (0, 0), 14)[..., None]; a = np.clip(a * (1 + .75 * np.exp(-l * 5)), 0, 1) ** .94; K = Image.new("RGBA", (w + 76, h + 190), (0, 0, 0, 0)); d = ImageDraw.Draw(K); d.rounded_rectangle((0, 0, w + 75, h + 189), 10, fill=(253, 251, 244, 255)); K.paste(Image.fromarray((a[..., ::-1] * 255).astype(np.uint8)), (38, 38)); return K
_k = {}
def foto(im, n):
    for j, (i, x0, x1, y0, g, put, kt, (cx, cy)) in enumerate(FOTO):
        u = (n - KT(kt)) / FPS
        if u < 0: continue
        if i not in _k: _k[i] = kartu(i, x0, x1, y0, g); j == 2 and tulis_polos(_k[i], "Hariri & Uka", 398, 712, 84, GELAP)
        k = 1 + .55 * np.exp(-11 * u) * np.cos(13 * u); K = _k[i]; Z = K.resize((int(K.width * k), int(K.height * k)), Image.BILINEAR).rotate(put + 9 * np.exp(-9 * u) * (1 if j % 2 else -1), Image.BICUBIC, expand=True); b = Image.new("L", (Z.width + 80, Z.height + 80), 0); b.paste(Z.getchannel("A").point(lambda v: v * 95 // 255), (40, 40)); b = Image.fromarray(cv2.GaussianBlur(np.asarray(b), (0, 0), 15)); B = Image.new("RGBA", b.size, (*GELAP, 0)); B.putalpha(b)
        for L, dx, dy in ((B, -34, -14), (Z, 0, 0)): x, y = int(cx - Z.width / 2 + dx), int(cy - Z.height / 2 + dy); im.alpha_composite(L.crop((max(0, -x), max(0, -y), min(L.width, W - x), min(L.height, H - y))), (max(0, x), max(0, y)))
# ---- susunan ----
POT = [(8, 540, 1230), (160, 520, 1230), (244, 480, 1220), (516, 470, 1230)]          # awal potongan, pusat membal
def denyut(n, k=.035): u = (n % (BR / 4)) / FPS; return 1 + k * np.exp(-9 * u)
def pindah(a, b, n, m, lebar=9): d = (n - m) / FPS; q = ss(-.32, -.03, d) if d <= 0 else 1 - ss(0, .30, d); return busa(a if d <= 0 else b, q, d)          # lap gelembung di frame m
def masuk(a_, b, u, s=.05):         # beku asli -> 3D di titik kamera yang sama
    if u >= 9: return b
    q = ss(1, 8, u); return kabur_zum(a_ * (1 - q) + b * q, s * np.sin(np.pi * min(1, u / 8))) + 55 * np.exp(-u * .9)
def dasar(n):
    if n < mulai(1): return zum(asli(340 + n), 1 + .025 * np.exp(-((n % (BR / 4)) / FPS) * 9), 540, 1200)
    if n < S_["duet"]:
        u = n - mulai(1); a = masuk(asli(396), tiga(TIGA, u + 29) if u < 126 else tiga(f"{BARU}/selam", min(99, u - 126)), u); e = (u + 29 - 154.5) / FPS
        if -.10 < e < .30: a = busa(a, .80 * (ss(-.10, -.01, e) if e < 0 else 1 - ss(0, .30, e)), e * 1.5 - .2)
        j = (n - KT(11)) / FPS; a = zum(a, 1 + .06 * np.exp(-9 * j) * np.cos(30 * j), 760, 960) if 0 <= j < .5 else a; return pindah(a, a, n, S_["duet"])
    if n < S_["nyata"]: u = n - S_["duet"]; a = tiga(f"{BARU}/duet", u); a = pindah(a, a, n, S_["duet"]) if u < 11 else a; return pindah(a, a, n, S_["nyata"]) if u > 156 else a
    if n < S_["ciprat"]: u = n - S_["nyata"]; a = zum(asli(281 + u), denyut(n, .025), 540, 1200); return pindah(a, a, n, S_["nyata"]) if u < 11 else a
    if n < S_["senyum"]:
        u = n - S_["ciprat"]; a = masuk(asli(337), tiga(f"{BARU}/ciprat", u), u); j = (n - KT(45)) / FPS; a = zum(a, 1 + .05 * np.exp(-8 * j) * np.cos(28 * j)) if 0 <= j < .5 else a; return pindah(a, a, n, S_["senyum"]) if u > 156 else a
    if n < S_["potong"]:
        u = n - S_["senyum"]; a = tiga(f"{BARU}/senyum", u); a = pindah(a, a, n, S_["senyum"]) if u < 11 else a; return pindah(a, a, n, S_["potong"]) if u > 212 else a
    if n < S_["tos"]:
        u = n - S_["potong"]; j = min(3, int(u / 28.125)); v = u - int(np.ceil(j * 28.125)); f0, cx, cy = POT[j]; a = zum(asli(f0 + v), 1.10 + .10 * np.exp(-.22 * v) * np.cos(.5 * v) + .0015 * v, cx, cy, (1.6, -1.6, 1.4, -1.4)[j] * np.exp(-.10 * v)); a = kabur_zum(a, .10 * np.exp(-v * .8), cx=cx, cy=cy) if v < 5 else a; return pindah(a, a, n, S_["potong"]) if u < 11 else a
    if n < S_["akhir"]:
        u = n - S_["tos"]; a = tiga(f"{BARU}/tos", u); a = kabur_zum(a, .12 * np.exp(-u * .8)) if u < 5 else a; j = (n - KT(74)) / FPS; return zum(a, 1 + .06 * np.exp(-9 * j) * np.cos(30 * j), 540, 800) if 0 <= j < .5 else a
    if n < S_["foto"]:             # bumerang: maju, mundur, maju lagi, tepat di ketukan
        u = n - S_["akhir"]; i = 126 + u if u < 28 else 153 - (u - 28) if u < 42 else 139 + (u - 42); a = zum(asli(min(153, max(126, i))), 1.04 + .03 * np.exp(-9 * ((n % (BR / 4)) / FPS)), 560, 1200)
        if u < 9: q = ss(0, 8, u); a = kabur_zum(tiga(f"{BARU}/tos", 168) * (1 - q) + a * q, .04 * np.sin(np.pi * u / 8))
        return a
    u = n - S_["foto"]; b = simpan("latar", lambda: cv2.GaussianBlur(zum(asli(153), 1.2, 560, 1200), (0, 0), 24) * .90 + np.float32([40, 28, 8])); a = busa_tipis(b, u / FPS); return a + 200 * np.exp(-u * .55) if u < 12 else a
_rg = np.random.default_rng(8); GT = [(_rg.uniform(0, W), _rg.uniform(0, H), 30 + 110 * _rg.random() ** 2, _rg.uniform(90, 260)) for _ in range(46)]
def busa_tipis(a, t):
    m = np.zeros((H, W), np.float32)
    for x, y, r, v in GT:
        R = int(r); s_ = cv2.resize(_b, (R, R), interpolation=cv2.INTER_AREA); cx, cy = int(x + 18 * np.sin(t * 2 + x)), int((y - v * t) % (H + 200) - 100); X0, Y0, X1, Y1 = max(0, cx), max(0, cy), min(W, cx + R), min(H, cy + R)
        if X1 > X0 and Y1 > Y0: z = m[Y0:Y1, X0:X1]; z[:] = np.maximum(z, .75 * s_[Y0 - cy:Y1 - cy, X0 - cx:X1 - cx])
    return a + (255 - a) * m[..., None]
AYUN = 1331; GLOBAL = 0
def judul(im, n, u): huruf(im, "Main air bareng", W / 2, 330, 108, u, PUTIH, .55, 99); huruf(im, "Hariri & Uka", W / 2, 478, 150, u - 6, KUNING, .8, 99)
def hiasan(im, n):
    tanda(im, n)
    if n < 66: k = 1 - ss(56, 65, n); L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); judul(L, n, n + 22); k < 1 and L.putalpha(L.getchannel("A").point(lambda v: int(v * k))); im.alpha_composite(L, (0, 0))
    b = mulai(1) - 29                # frame 3D adegan pertama -> frame film
    nama(im, "Hariri", 300, 1430, n - (b + 84), 42, KUNING); nama(im, "Uka", 330, 1400, n - (b + 184), 60, KORAL)
    u = n - KT(11)
    if 0 <= u < 22: tulis(im, "jepret!", 540, 330, 190, KUNING, pegas(u / FPS * 1.5 + .05) * (1 - ss(17, 22, u)), 7 + 6 * np.exp(-u * .2) * np.cos(u)); coret(im, n, "sinar", 905, 850, 190, PUTIH, u, 18, 2)
    u = n - KT(45)
    if 0 <= u < 28: tulis(im, "byur!", 540, 400, 240, PUTIH, pegas(u / FPS * 1.4 + .05) * (1 - ss(22, 28, u)), -6 + 5 * np.exp(-u * .2) * np.cos(u), BIRU)
    for k in (59, 60): coret(im, n, "bintang", 800, 690, 150, KUNING, n - KT(k), 13, 4 + k)
    p = S_["potong"]
    for j, (bt, x, y, r, c) in enumerate((("bintang", 640, 760, 260, KUNING), ("sinar", 560, 1010, 330, PUTIH), ("ombak", 540, 1500, 340, PUTIH), ("pusar", 850, 700, 190, KORAL))): coret(im, n, bt, x, y, r, c, n - (p + int(np.ceil(j * 28.125)) + (3 if j else 9)), 25 if j else 19, 20 + j * 3)
    u = n - KT(74)
    if 0 <= u < 40: tulis(im, "tos!", 540, 330, 250, KUNING, pegas(u / FPS * 1.4 + .05) * (1 - ss(34, 40, u)), 6 * np.exp(-u * .15) * np.cos(u * .9) - 4)
    u = n - KT(80)
    if 0 <= u < 50: huruf(im, "dadah!", 540, 430, 190, u, PUTIH, 1.2, 50)
    if n >= S_["foto"]: foto(im, n); u = n - KT(91); u >= 0 and huruf(im, "Main air lagi, yuk!", W / 2, 400, 112, u, KUNING, .8, 999)
_g = [cv2.GaussianBlur(np.random.default_rng(i).normal(0, 3.0, (H, W)).astype(np.float32), (0, 0), .8) for i in range(8)]; _yy = np.linspace(-1, 1, H)[:, None, None]; _xx = np.linspace(-1, 1, W)[None, :, None]; VIN = 1 - .11 * np.clip(_xx**2 * .5 + _yy**2 * .75, 0, 1) ** 1.6
def lapis(n): a = dasar(n) * VIN + _g[n % 8][..., None]; im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)[..., ::-1]).convert("RGBA"); hiasan(im, n); return im.convert("RGB")
def gambar(n):
    if n < AYUN: return lapis(n)
    q = (n - AYUN) / (N - AYUN); e = q * q * (3 - 2 * q); dx = int(W * e); a = np.asarray(lapis(n), np.float32); b = np.asarray(simpan("awal", lambda: lapis(0)), np.float32); a = np.hstack([a, b])[:, dx:dx + W]; return Image.fromarray(np.clip(kabur_x(a, 340 * np.sin(np.pi * q) ** 1.2), 0, 255).astype(np.uint8))
if __name__ == "__main__":
    if sys.argv[5] == "foto":
        P = [gambar(int(x)).resize((270, 480), Image.LANCZOS) for x in sys.argv[6:]]; k = 7; S = Image.new("RGB", (270 * k, 480 * ((len(P) + k - 1) // k)))
        for i, p in enumerate(P): ImageDraw.Draw(p).text((6, 455), sys.argv[6 + i], font=fnt(20), fill=(255, 0, 0)); S.paste(p, (270 * (i % k), 480 * (i // k)))
        S.save(KELUAR, quality=88); sys.exit()
    a, b = int(sys.argv[5]), int(sys.argv[6]); p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-threads", "2", KELUAR], stdin=subprocess.PIPE)
    for n in range(a, b): p.stdin.write(gambar(n).tobytes())
    p.stdin.close(); sys.exit(p.wait())
