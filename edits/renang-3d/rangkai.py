"""Rangkai contoh: rekaman asli -> beku -> 3D -> gelembung -> rekaman asli -> ayun balik ke awal.  Judul, takarir karaoke, label.
rangkai.py <frame asli/> <frame 3D/> <narasi/> <campuran.wav> <keluar.mp4> [foto t1 t2 ...]"""
import sys, os, wave, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from waktu import *
ASLI, TIGA, NAR, WAV, KELUAR = sys.argv[1:6]; W, H = 1080, 1920; FT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../renang-siluet/fonts/BricolageGrotesque-800.ttf"); fnt = lambda n: ImageFont.truetype(FT, n); KUNING, PUTIH, ABU, GELAP = (255, 205, 40), (255, 255, 255), (158, 166, 178), (14, 18, 26)
ss = lambda a, b, t: (lambda q: q * q * (3 - 2 * q))(min(1, max(0, (t - a) / (b - a)))); balik = lambda q: 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2      # keluar sedikit melewati lalu kembali
def besar(a, tajam):
    a = cv2.resize(a, (W, H), interpolation=cv2.INTER_LANCZOS4).astype(np.float32); return a + tajam * (a - cv2.GaussianBlur(a, (0, 0), 2.2))
_c = {}
def simpan(k, f):
    if k not in _c:
        if len(_c) > 6: _c.pop(next(iter(_c)))
        _c[k] = f()
    return _c[k]
def warna(a):            # satu gradasi untuk rekaman dan 3D (BGR 0..255)
    x = np.clip(a / 255, 0, 1); x = x + .10 * (x - .5) * (1 - abs(2 * x - 1)); l = x @ np.float32([.114, .587, .299]); x = l[..., None] + (x - l[..., None]) * 1.08; x[..., 2] *= 1.02; return x * 255
asli = lambda i: simpan(("a", i), lambda: warna(besar(cv2.imread(f"{ASLI}/{i:04d}.png"), .55)))
def tiga(i):
    p = f"{TIGA}/{i:04d}.png"
    while not os.path.exists(p) and i > 0: i -= 1; p = f"{TIGA}/{i:04d}.png"
    return simpan(("t", i), lambda: warna(besar(cv2.imread(p), .45)))
def zum(a, k, cx=W/2, cy=H/2): return a if abs(k - 1) < 1e-4 else cv2.warpAffine(a, np.float32([[k, 0, cx - k * cx], [0, k, cy - k * cy]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
def kabur_zum(a, s, n=7, cx=W/2, cy=1150): return a if s < .002 else sum(zum(a, 1 + s * j / (n - 1), cx, cy) for j in range(n)) / n
def kabur_x(a, n): n = int(n) | 1; return a if n < 3 else cv2.blur(a, (n, 1))
# gelembung penutup layar
def _butir(n=256):      # satu gelembung: tengah bening, tepi terang, dua kilau
    y, x = np.mgrid[-1:1:n*1j, -1:1:n*1j].astype(np.float32); r = np.hypot(x, y); tepi = np.clip((1 - r) / .05, 0, 1); a = (.10 + .62 * np.clip(r, 0, 1) ** 5 + .16 * np.clip(-y, 0, 1)) * tepi
    a = np.maximum(a, .95 * np.exp(-(((x + .38) / .20) ** 2 + ((y + .46) / .12) ** 2))); return np.maximum(a, .55 * np.exp(-(((x - .42) / .13) ** 2 + ((y - .52) / .08) ** 2)) * tepi)
_b = _butir(); _r = np.random.default_rng(3); GB = [(_r.uniform(-40, W + 40), _r.uniform(-60, H + 420), 26 + 190 * _r.random() ** 2.2, _r.random(), _r.uniform(-140, 140)) for _ in range(230)]
def penutup(a, b, t):    # semburan gelembung kendangan kaki menutup lensa: a = 3D sebelum, b = asli sesudah
    d = t - KIPAS; q = ss(-.38, -.04, d) if d <= 0 else 1 - ss(.0, .34, d); return busa(a if d <= 0 else b, q, d)
def busa(dasar, q, d):   # q 0..1 = seberapa tertutup
    m = np.zeros((H // 2, W // 2), np.float32)
    for x, y, r, f, vx in GB:
        R = int(r * (.55 + .75 * q)); k = min(1, max(0, (q * 1.5 - f) * 4))
        if k <= 0 or R < 4: continue
        cx, cy = int((x + vx * d) / 2), int((y - (d + .38) * (380 + 900 * r / 216)) / 2); s_ = cv2.resize(_b, (R, R), interpolation=cv2.INTER_AREA); x0, y0 = cx - R // 2, cy - R // 2; X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(W // 2, x0 + R), min(H // 2, y0 + R)
        if X1 > X0 and Y1 > Y0: z = m[Y0:Y1, X0:X1]; z[:] = 1 - (1 - z) * (1 - k * .8 * s_[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0])
    m = cv2.GaussianBlur(m, (0, 0), .8 + 2.5 * q); m = cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR)[..., None]; dasar = cv2.GaussianBlur(dasar, (0, 0), 1 + 26 * q) if q > .02 else dasar
    y = np.linspace(0, 1, H)[:, None, None]; air = np.float32([246, 240, 196]) * (1 - y) + np.float32([214, 196, 92]) * y; dasar = dasar * (1 - .97 * ss(.35, .92, q)) + air * .97 * ss(.35, .92, q); return dasar + (np.float32([255, 254, 246]) - dasar) * np.clip(m, 0, 1)
# waktu kata: panjang kata dibobot suku kata
def kata():
    out = []
    for i, g in enumerate(CAPS):
        w = wave.open(f"{NAR}/n{i}.wav"); d = w.getnframes() / w.getframerate() - .05; rata = [k for c in g for k in c]; b = np.array([sum(ch in "aeiou" for ch in k.lower()) + .10 * len(k) + (.9 if k[-1] in ",?" else 0) for k in rata]); ujung = MULAI[i] + np.concatenate([[0], np.cumsum(b) / b.sum()]) * d; j = 0
        for c in g: out.append((ujung[j], ujung[j + len(c)] + (.22 if c is g[-1] else 0), [(k, ujung[j + a], ujung[j + a + 1]) for a, k in enumerate(c)])); j += len(c)
    return out
KATA = kata(); UK = ImageDraw.Draw(Image.new("L", (8, 8)))
def takarir(im, t):
    for a, b, ks in KATA:
        if not a <= t < b: continue
        f = fnt(74); sp = 24; ws = [UK.textlength(k, font=f) for k, _, _ in ks]; w = sum(ws) + sp * (len(ks) - 1); s = .90 + .10 * balik(min(1, (t - a) / .14 + .25)); L = Image.new("RGBA", (int(w + 110), 150), (0, 0, 0, 0)); d = ImageDraw.Draw(L); d.rounded_rectangle((4, 8, L.width - 5, 141), 40, fill=(*GELAP, 222)); x = 55
        for (k, p, q), wk in zip(ks, ws):
            aktif = p <= t < q or (k == ks[-1][0] and t >= p)
            if aktif: z = balik(min(1, (t - p) / .10 + .3)); d.rounded_rectangle((x - 16 * z, 75 - 50 * z, x + wk + 16 * z, 75 + 50 * z), 24, fill=(*KUNING, 255))
            d.text((x + wk / 2, 75), k, font=f, fill=(*GELAP, 255) if aktif else (*PUTIH, 255) if t >= q else (*ABU, 255), anchor="mm"); x += wk + sp
        L = L.resize((int(L.width * s), int(L.height * s)), Image.LANCZOS); im.alpha_composite(L, ((W - L.width) // 2, 1452 - L.height // 2)); return
def judul(im, t):
    a = (1 - ss(2.45, 2.75, t)) if t < 5 else ss(AYUN + .10, AYUN + .26, t)
    if a <= 0: return
    L = Image.new("RGBA", (W, 420), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for y, k, c in ((110, "Kenapa Hariri", PUTIH), (245, "selalu kalah?", KUNING)): f = fnt(128); d.text((W / 2 + 0, y + 6), k, font=f, fill=(0, 0, 0, 120), anchor="mm", stroke_width=10, stroke_fill=(0, 0, 0, 120)); d.text((W / 2, y), k, font=f, fill=(*c, 255), anchor="mm", stroke_width=7, stroke_fill=(*GELAP, 255))
    if a < 1: L.putalpha(L.getchannel("A").point(lambda v: int(v * a)))
    im.alpha_composite(L, (0, int(215 - 30 * (1 - a))))
def tanda(im, t):
    a = ss(BEKU + .12, BEKU + .35, t) * (1 - ss(KIPAS - .30, KIPAS - .10, t))
    if a <= 0: return
    f = fnt(34); w = UK.textlength("ILUSTRASI 3D", font=f); L = Image.new("RGBA", (int(w + 48), 62), (0, 0, 0, 0)); d = ImageDraw.Draw(L); d.rounded_rectangle((1, 1, L.width - 2, 60), 18, fill=(*GELAP, 150), outline=(255, 255, 255, 190), width=2); d.text((L.width / 2, 31), "ILUSTRASI 3D", font=f, fill=(255, 255, 255, 235), anchor="mm"); L.putalpha(L.getchannel("A").point(lambda v: int(v * a))); im.alpha_composite(L, (54, 190))
def label(im, t, K):
    for n, nama, px, lx, ly, t0, c in ((1, "Uka", (332, 662), 760, 960, FINIS + .10, KUNING), (2, "Hariri", (246, 664), 300, 1010, FINIS + .34, PUTIH)):
        q = min(1, max(0, (t - t0) / .20)); o = 1 - ss(LANJUT - .10, LANJUT + .02, t)
        if q <= .3 or o <= 0: continue
        z = balik(q); L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L); x, y = K(px[0] * W / 576, px[1] * H / 1024); f, g = fnt(72), fnt(60); w = UK.textlength(nama, font=f) + 150; ex, ey = lx + (x - lx) * q, ly + 58 + (y - ly - 58) * q; d.line((lx, ly + 50, ex, ey), fill=(*c, 255), width=7); d.ellipse((ex - 12, ey - 12, ex + 12, ey + 12), fill=(*c, 255), outline=(*GELAP, 255), width=4)
        d.rounded_rectangle((lx - w / 2 * z, ly - 58 * z, lx + w / 2 * z, ly + 58 * z), 34, fill=(*GELAP, 235), outline=(*c, 255), width=5)
        if q > .3: cx = lx - w / 2 + 58; d.ellipse((cx - 38, ly - 38, cx + 38, ly + 38), fill=(*c, 255)); d.text((cx, ly), str(n), font=g, fill=(*GELAP, 255), anchor="mm"); d.text((cx + 58, ly), nama, font=f, fill=(*PUTIH, 255), anchor="lm")
        if o < 1: L.putalpha(L.getchannel("A").point(lambda v: int(v * o)))
        im.alpha_composite(L)
A0, A1, F0, FX = 325, 396, 504, 522
def nyata_akhir(t):
    if t < FINIS: return asli(min(FX, max(F0, FX - round((FINIS - t) * FPS))))
    if t < LANJUT: return asli(FX)
    return asli(FX + 1 + round((t - LANJUT) * FPS))
def gambar(n):
    t = n / FPS; K = lambda x, y: (x, y); i3 = n - round(BEKU * FPS)
    if i3 < 0: a = asli(min(A1, A0 + n))
    elif t < KIPAS:
        a = tiga(min(257, i3))
        if i3 < 9: q = ss(1, 8, i3); s = .05 * np.sin(np.pi * min(1, i3 / 8)); a = kabur_zum(asli(A1) * (1 - q) + a * q, s) if i3 else asli(A1); a = a + 60 * np.exp(-i3 * .9)
        if t > KIPAS - .40: a = penutup(a, None, t)
        e = t - (BEKU + 154.5 / FPS)                     # kamera menembus permukaan air
        if -.10 < e < .30: a = busa(a, .80 * (ss(-.10, -.01, e) if e < 0 else 1 - ss(.0, .30, e)), e * 1.5 - .2)
    else:
        a = nyata_akhir(t)
        if t >= FINIS - .1: k = 1 + .16 * ss(FINIS - .1, FINIS + .55, t) * (1 - ss(LANJUT, LANJUT + .3, t)); cx, cy = 560, 1230; a = zum(a, k, cx, cy); K = lambda x, y: (cx + (x - cx) * k, cy + (y - cy) * k)
        if t < KIPAS + .42: a = penutup(None, a, t)
        if t > AYUN:           # ayunan samping: akhir menyambung ke gambar pertama
            q = (t - AYUN) / (DUR - AYUN); e = q * q * (3 - 2 * q); dx = int(W * e); v = 340 * np.sin(np.pi * min(1, q)) ** 1.2; b = asli(A0); a = np.roll(np.hstack([a, b[:, ::1]]), -dx, 1)[:, :W] if dx else a; a = kabur_x(a, v)
    yy = np.linspace(-1, 1, H)[:, None, None]; xx = np.linspace(-1, 1, W)[None, :, None]; a = a * (1 - .13 * np.clip(xx**2 * .5 + yy**2 * .75, 0, 1) ** 1.6); g = _g[n % 8]; a = a + g[..., None]
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)[..., ::-1]).convert("RGBA"); tanda(im, t); judul(im, t); label(im, t, K); takarir(im, t); return im.convert("RGB")
_g = [cv2.GaussianBlur(np.random.default_rng(i).normal(0, 3.4, (H, W)).astype(np.float32), (0, 0), .8) for i in range(8)]
if __name__ == "__main__":
    if len(sys.argv) > 6 and sys.argv[6] == "foto":
        P = [gambar(round(float(x) * FPS)).resize((360, 640), Image.LANCZOS) for x in sys.argv[7:]]; k = 6; S = Image.new("RGB", (360 * k, 640 * ((len(P) + k - 1) // k))); [S.paste(p, (360 * (i % k), 640 * (i // k))) for i, p in enumerate(P)]; S.save(KELUAR, quality=88); sys.exit()
    a, b = (int(x) for x in sys.argv[6:8]) if len(sys.argv) > 7 else (0, round(DUR * FPS)); p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-threads", "2", KELUAR], stdin=subprocess.PIPE)
    for n in range(a, b): p.stdin.write(gambar(n).tobytes())
    p.stdin.close(); sys.exit(p.wait())
