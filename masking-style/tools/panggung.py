#!/usr/bin/env python3
"""Foto orang -> panggung siap edit: potongan bersih, ruangan kosong, stage.json, dan film.py (storyboard 30 detik).

  python3 panggung.py <proyek> [foto...] [--latar kamar.jpg | polos | susun]
  python3 panggung.py <proyek> --zoom "p01,725,1150,80;p04,490,1660,60"    perbesar titik (piksel) -> out/zoom.jpg

Aman diulang: potongan disimpan di .cache, stage.json dan film.py yang sudah ada tidak ditimpa.
Latar: foto kamar kosong (paling bagus), 'polos' = studio buatan, 'susun' = paksa menyusun kamar dari foto-foto orangnya.
Tanpa --latar: disusun sendiri kalau kameranya terkunci dan hampir seluruh ruangan pernah terlihat; selain itu studio polos.
Hasil: kerja/pNN.jpg + masks/pNN.png + kerja/ruang.png, dan lembar periksa di out/:
  potongan.jpg (di atas hijau) · curiga.jpg (kemungkinan sisa latar) · ruang.jpg (garis ruangan) · foto.jpg (kepala dan kaki)
koreksi.json (opsional, piksel foto kerja): {"p01": {"buang": [{"titik": [[x,y],...], "sisa": 0}], "bingkai": [[[x,y],...]]}}
  buang = hapus sisa latar (sisa .2 untuk kaca lensa) · bingkai = garis tipis yang ikut terpotong
"""
import argparse, glob, hashlib, json, os, shutil, sys
A0 = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(A0, "..", "engine"))
import cv2
import numpy as np
from PIL import Image, ImageOps
import grade
from masks import portrait, put, subject
from plate import fill_from   # sekaligus mendaftarkan pembaca HEIC

EXT = (".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"); TINGGI = 2400
K = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2)
G = lambda x, s: cv2.GaussianBlur(x, (0, 0), s)


def baca(p):
    im = ImageOps.exif_transpose(Image.open(p)).convert("RGB")
    if im.height > TINGGI: im = im.resize((round(im.width * TINGGI / im.height), TINGGI), Image.LANCZOS)
    return np.asarray(im).copy()


def tulis(p, im, q=95): cv2.imwrite(p, im[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, q]); return p


def potong(im, cache):
    """alpha orang; disimpan menurut isi foto"""
    p = os.path.join(cache, "potret-" + hashlib.sha1(im.tobytes()).hexdigest()[:16] + ".png")
    if not os.path.exists(p):
        m = subject(im) > .5; n, l, s, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8)); h, w = m.shape
        big = [i for i in range(1, n) if s[i, 4] > .02 * h * w]; e = round(.05 * h)
        box = (0, 0, w, h) if not big else (min(s[i, 0] for i in big) - e, min(s[i, 1] for i in big) - e, max(s[i, 0] + s[i, 2] for i in big) + e, max(s[i, 1] + s[i, 3] for i in big) + e)
        put(p, (portrait(im, tuple(int(v) for v in box)) * 255 + .5).astype(np.uint8))
    return cv2.imread(p, 0).astype(np.float32) / 255


def rapikan(m, kor):
    for q in kor.get("buang", []):
        z = np.zeros(m.shape, np.uint8); cv2.fillPoly(z, [np.int32(q["titik"])], 255)
        m = np.minimum(m, 1 - (1 - q.get("sisa", 0)) * G(z.astype(np.float32) / 255, .9))
    for q in kor.get("bingkai", []):
        z = np.zeros(m.shape, np.uint8); cv2.polylines(z, [np.int32(q)], False, 255, 2, cv2.LINE_AA); m = np.maximum(m, z.astype(np.float32) / 255)
    n, l, s, _ = cv2.connectedComponentsWithStats((m > .02).astype(np.uint8)); keep = [i for i in range(1, n) if s[i, 4] > .0007 * m.size]
    return np.isin(l, keep) * np.clip((m - .04) / .92, 0, 1).astype(np.float32)


def titik(m):
    """perkiraan dari bentuk potongan: kaki, kepala (kiri ke kanan), terpotong tepi bawah atau tidak"""
    b = m > .5; h, w = b.shape; ys, xs = np.where(b); y1 = ys.max(); cut = y1 >= h - 8; foot = b[max(0, int(y1 - .08 * h)):y1 + 1]
    x = np.where(b.any(0))[0]; H = y1 - ys.min(); fx = float(np.median(np.where(foot)[1])) if not cut else float(np.median(xs))
    top = np.full(w, h, float); top[x] = b.argmax(0)[x]; solid = cv2.morphologyEx(b.astype(np.uint8), cv2.MORPH_OPEN, K(max(3, int(.035 * H))))   # tangan/jari tidak dihitung kepala
    t = np.where(solid.any(0), solid.argmax(0), h).astype(float); t = np.convolve(np.pad(t, 9, mode="edge"), np.ones(19) / 19, "valid"); r = int(.11 * H); heads = []
    for i in range(w):
        if t[i] < h - 1 and t[i] <= t[max(0, i - r):i + r + 1].min() + 1e-6 and t[i] < ys.min() + .42 * H and all(abs(i - a) > r for a, _ in heads): heads.append((i, t[i]))
    return {"kaki": [round(fx / w, 3), round(min(1., (y1 + 1) / h), 3)], "kepala": [[round(a / w, 3), round((c + .10 * H) / h, 3)] for a, c in sorted(heads)[:6]] or [[round(fx / w, 3), round((ys.min() + .1 * H) / h, 3)]], "terpotong": bool(cut)}


# ---- ruangan
VP, BACK, LAYAR = [.5, .47], [.24, .22, .76, .79], [[.39, .245], [.61, .245], [.61, .338], [.39, .338]]
RAK = [(.27, .37, .47), (.63, .73, .47), (.27, .37, .62), (.63, .73, .62)]   # (kiri, kanan, y) papan rak studio polos
def polos(w=1568, h=2352):
    """studio kotak dengan dinding merah (supaya bisa dicat) dan lantai abu-abu; ukurannya cocok dengan VP dan BACK"""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); px, py = xx - VP[0] * w, yy - VP[1] * h; l, t, r, b = BACK[0] * w - VP[0] * w, BACK[1] * h - VP[1] * h, BACK[2] * w - VP[0] * w, BACK[3] * h - VP[1] * h
    q = np.stack([np.ones_like(px), px / r, px / l, py / b, py / t]); side = q.argmax(0); Z = 1 / q.max(0)
    shade = np.choose(side, [1., .72, .72, 1., .52]).astype(np.float32); light = .60 + .55 * np.exp(-((px / (.42 * w)) ** 2 + ((py + .08 * h) / (.36 * h)) ** 2))
    v = (shade * light * (.72 + .28 * Z))[..., None]; im = v * np.float32([.70, .115, .095])
    X, D = px / Z, 1 / np.maximum(Z, .05); papan = (np.floor(X / (.085 * w)) % 2) * .06 + (np.abs((X / (.085 * w)) % 1 - .5) > .485) * -.18; n = G(np.random.default_rng(4).normal(size=(h, w)).astype(np.float32), 1.1)
    im = np.where((side == 3)[..., None], (v * (.40 + papan + .03 * n)[..., None]) * np.float32([1., .97, .95]), im)
    for s in (1, 2, 3, 4): e = G((side == s).astype(np.float32), 9); im = im * (1 - .5 * (4 * e * (1 - e))[..., None])   # sudut ruangan sedikit gelap
    for x0, x1, y in RAK:
        a, b2, c = int(x0 * w), int(x1 * w), int(y * h); d = int(.0065 * h); m = np.zeros((h, w), np.float32); m[c + d:c + 5 * d, a:b2] = 1; im *= 1 - .5 * G(m, d)[..., None]; im[c:c + d, a:b2] = [.80, .77, .72]; im[c + d:c + int(1.5 * d), a:b2] = [.45, .42, .39]
    return (np.clip(im + .006 * n[..., None], 0, 1) * 255).astype(np.uint8)


def kosongkan(I, M):
    """kamera terkunci: median piksel yang tidak tertutup orang; n = berapa foto yang memperlihatkannya"""
    H = I[0].shape[0]; r = max(4, H // 160); V = np.stack([cv2.dilate((m > .1).astype(np.uint8), K(r)) == 0 for m in M]); n = V.sum(0); out = np.zeros(I[0].shape, np.float32)
    for y in range(0, H, 160):
        a = np.stack([np.where(v[y:y + 160, :, None], i[y:y + 160], np.nan) for i, v in zip(I, V)]).astype(np.float32)
        import warnings
        with warnings.catch_warnings(): warnings.simplefilter("ignore"); out[y:y + 160] = np.nanmedian(a, 0)
    return np.nan_to_num(out), n


def luruskan(U, B, n, total):
    """foto kamar kosong -> diluruskan dan disamakan terangnya dengan foto-foto orang; None kalau bukan kamar yang sama"""
    H, W = n.shape; seen = cv2.erode((n >= min(3, total)).astype(np.uint8), K(max(6, H // 100))); U = cv2.resize(U, (W, H), interpolation=cv2.INTER_CUBIC)
    g = lambda x: cv2.createCLAHE(3, (8, 8)).apply(cv2.cvtColor(np.clip(x, 0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY)); s = cv2.SIFT_create(8000, contrastThreshold=.02)
    (ka, da), (ku, du) = s.detectAndCompute(g(B), seen), s.detectAndCompute(g(U), None)
    if da is None or du is None or len(ka) < 8 or len(ku) < 8: return None
    m = [q[0] for q in cv2.BFMatcher().knnMatch(da, du, k=2) if len(q) == 2 and q[0].distance < .75 * q[1].distance]
    if len(m) < 20: return None
    P, ok = cv2.findHomography(np.float32([ku[j.trainIdx].pt for j in m]), np.float32([ka[j.queryIdx].pt for j in m]), cv2.RANSAC, 6)
    print(f"latar: {int(ok.sum())}/{len(m)} titik cocok")
    if P is None or ok.sum() < 20: return None
    U = cv2.warpPerspective(U, P, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(np.float32); lum = lambda x: G(x.mean(2), 9)
    for _ in range(2):
        sf = seen.astype(np.float32); lo = lambda x: G(x * sf[..., None], 40) / (G(sf, 40)[..., None] + 1e-4); gain = np.clip((lo(B) + 6) / (lo(U) + 6), .6, 1.35)
        gain = G(fill_from(gain.astype(np.float32) / 2, sf) * 2, 30); sh = lum(B) + 3 < .84 * (lum(U * gain) + 3)   # bayangan orang di dinding: pakai foto kosongnya
        seen = seen * (cv2.dilate((sh & (n < total)).astype(np.uint8), K(16)) == 0).astype(np.uint8)
    f = np.clip(cv2.distanceTransform(seen, cv2.DIST_L2, 5) / 34, 0, 1); f = (f * f * (3 - 2 * f))[..., None]
    return np.clip(U * gain * (1 - f) + B * f, 0, 255).astype(np.uint8)


# ---- lembar periksa
def label(im, s, x=8, y=26, k=.8): cv2.putText(im, s, (x, y), 0, k, (0, 0, 0), 5, cv2.LINE_AA); cv2.putText(im, s, (x, y), 0, k, (255, 255, 0), 2, cv2.LINE_AA); return im
HIJAU = np.float32([60, 230, 90])
def petak(I, m, x, y, r, nama, terang=.5):
    h, w = m.shape; x0, y0 = int(np.clip(x - r, 0, max(0, w - 2 * r))), int(np.clip(y - r, 0, max(0, h - 2 * r))); A = (I[y0:y0 + 2 * r, x0:x0 + 2 * r] / 255.) ** terang * 255; a = m[y0:y0 + 2 * r, x0:x0 + 2 * r, None]; t = []
    for o in (A, A * a + HIJAU * (1 - a)):
        o = cv2.resize(o.astype(np.uint8), (380, 380), interpolation=cv2.INTER_AREA if r > 190 else cv2.INTER_CUBIC); st = next(s for s in (10, 20, 40, 100, 200) if 2 * r / s <= 9 or s == 200)
        for v in range(0, max(h, w), st):
            for u, ax in ((v - x0, 0), (v - y0, 1)):
                p = int(u * 190 / r)
                if 0 < p < 380: cv2.line(o, (p, 0) if ax == 0 else (0, p), (p, 6) if ax == 0 else (6, p), (255, 255, 255), 1); cv2.putText(o, str(v), (p - 11, 17) if ax == 0 else (8, p + 4), 0, .36, (255, 255, 0), 1, cv2.LINE_AA)
        t.append(o)
    return cv2.copyMakeBorder(label(np.hstack(t), f"{nama} {x},{y}", 8, 370, .55), 2, 2, 2, 2, cv2.BORDER_CONSTANT)


def susun(T, kol):
    h, w = max(t.shape[0] for t in T), max(t.shape[1] for t in T); T = [cv2.copyMakeBorder(t, 0, h - t.shape[0], 0, w - t.shape[1], cv2.BORDER_CONSTANT) for t in T]; T += [T[0] * 0] * (-len(T) % kol)
    return np.vstack([np.hstack(T[i:i + kol]) for i in range(0, len(T), kol)])


def curiga(I, m, R):
    """titik yang mungkin sisa latar: tembus pandang jauh dari tepi, atau mirip kamar kosong"""
    k = max(4, m.shape[0] // 500); semi = (m > .12) & (m < .88) & (cv2.dilate((m > .95).astype(np.uint8), K(k)) == 0) & (cv2.erode((m > .05).astype(np.uint8), K(k)) > 0); c = semi
    if R is not None: c = c | ((np.abs(G(I.astype(np.float32), 1.5) - G(R.astype(np.float32), 1.5)).max(2) < 22) & (R.max(2) > 55) & (m > .4))
    n, l, s, p = cv2.connectedComponentsWithStats(cv2.morphologyEx(c.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)))
    return sorted(((int(s[i, 4]), int(p[i][0]), int(p[i][1])) for i in range(1, n) if s[i, 4] > 60), reverse=True)[:3]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("proyek"); ap.add_argument("foto", nargs="*"); ap.add_argument("--latar"); ap.add_argument("--zoom"); a = ap.parse_args()
    fotos = [os.path.abspath(f) for f in a.foto]; latar = a.latar if a.latar in (None, "polos", "susun") else os.path.abspath(a.latar)
    for d in ("photos", "kerja", "masks", "out", ".cache"): os.makedirs(os.path.join(a.proyek, d), exist_ok=True)
    os.chdir(a.proyek)
    if a.zoom:
        T = []
        for q in a.zoom.split(";"):
            n, x, y, r = q.split(","); T.append(petak(cv2.imread(f"kerja/{n}.jpg")[..., ::-1], cv2.imread(f"masks/{n}.png", 0) / 255., int(x), int(y), int(r), n))
        return print(tulis("out/zoom.jpg", susun(T, 3)))
    for f in fotos:
        t = os.path.join("photos", os.path.basename(f))
        if not (os.path.exists(t) and os.path.samefile(f, t)): shutil.copy(f, t)
    if latar and latar not in ("polos", "susun"):
        for q in glob.glob("photos/latar.*"):
            if os.path.abspath(q) != latar: os.remove(q)
        t = "photos/latar" + os.path.splitext(latar)[1].lower()
        if os.path.abspath(t) != latar: shutil.copy(latar, t)
    F = sorted(f for f in os.listdir("photos") if f.lower().endswith(EXT) and not f.startswith("latar."))
    if len(F) < 3: raise SystemExit("butuh minimal 3 foto orang (ideal 6-12)")
    I = [baca(os.path.join("photos", f)) for f in F]; N = [f"p{i + 1:02d}" for i in range(len(F))]; kor = json.load(open("koreksi.json")) if os.path.exists("koreksi.json") else {}
    try: mem = int(next(x for x in open("/proc/meminfo") if x.startswith("MemAvailable")).split()[1]) / 1e6
    except (OSError, StopIteration): mem = 99
    if mem < 8.5: print(f"PERINGATAN: memori bebas {mem:.1f} GB, pemotong butuh ±8 GB")
    M = []
    for n, f, im in zip(N, F, I): M.append(potong(im, ".cache")); print(f"{n}  {f}  {im.shape[1]}x{im.shape[0]}  orang {(M[-1] > .5).mean():.0%} foto", flush=True)
    kosong = [n for n, m in zip(N, M) if (m > .5).mean() < .01]
    if kosong: raise SystemExit(f"tidak ada orang yang terpotong di {', '.join(kosong)}: keluarkan fotonya")
    # satu kamera terkunci?
    kunci = len({im.shape for im in I}) == 1
    if kunci:
        s = [cv2.resize(G(im.astype(np.float32), 6), None, fx=.1, fy=.1) for im in I]; o = [cv2.resize(m, None, fx=.1, fy=.1) < .02 for m in M]
        o = [cv2.erode(x.astype(np.uint8), K(4)) > 0 for x in o]; d = [np.median(np.abs(s[i] - s[j]).max(2)[o[i] & o[j]]) for i in range(len(s)) for j in range(i) if (o[i] & o[j]).sum() > 200]
        kunci = bool(d) and float(np.median(d)) < 14
    L = glob.glob("photos/latar.*") if latar not in ("polos", "susun") else []; R = None
    if kunci:
        B, n = kosongkan(I, M); buta = float((n == 0).mean())
        if L: R = luruskan(baca(L[0]), B, n, len(I)); print("latar diluruskan ke foto" if R is not None else "PERINGATAN: latar tidak cocok dengan foto; dipakai apa adanya")
        elif latar == "susun" or (latar is None and buta < .03): R = np.clip(np.where((n > 0)[..., None], B, G(fill_from(B / 255, (n > 0).astype(np.float32)) * 255, 12)), 0, 255).astype(np.uint8); print(f"kamar kosong disusun dari foto; {buta:.0%} tidak pernah terlihat, diisi warna sekitarnya")
        elif latar is None: print(f"{buta:.0%} ruangan selalu tertutup orang -> dipakai studio polos. Punya foto ruangan tanpa orang? Ulangi dengan --latar foto.jpg")
    sama = R is not None   # orang dan ruangan memakai koordinat yang sama
    if R is None: R = baca(L[0]) if L else polos()
    M = [rapikan(m, kor.get(n, {})) for n, m in zip(N, M)] if sama else M
    if not sama:   # foto dari tempat berbeda: samakan ukuran badan dan taruh di lantai ruangan
        H, W = R.shape[:2]
        for i, (n, im, m) in enumerate(zip(N, I, M)):
            ys, xs = np.where(m > .5); cut = ys.max() >= m.shape[0] - 8; s = (.64 if cut else .60) * H / (np.ptp(ys) + 1); s = min(s, .86 * min(W, H * .62) / (np.ptp(xs) + 1))
            y1 = H if cut else .955 * H; A = np.float32([[s, 0, W / 2 - s * (xs.min() + xs.max()) / 2], [0, s, y1 - s * (ys.max() + 1)]]); fl = cv2.INTER_AREA if s < .7 else cv2.INTER_CUBIC
            if s < .7: im = cv2.resize(im, None, fx=s, fy=s, interpolation=fl); m = cv2.resize(m, (im.shape[1], im.shape[0]), interpolation=fl); A[:, :2] = np.float32([[1, 0], [0, 1]])
            I[i] = cv2.warpAffine(im, A, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); M[i] = rapikan(cv2.warpAffine(m, A, (W, H), flags=cv2.INTER_LINEAR).clip(0, 1), kor.get(n, {}))
            if s > 1.6: print(f"PERINGATAN: {n} diperbesar {s:.1f}x, wajahnya akan lembek; minta file aslinya")
    for n, im, m in zip(N, I, M): tulis(f"kerja/{n}.jpg", im); put(f"masks/{n}.png", (m * 255 + .5).astype(np.uint8))
    tulis("kerja/ruang.png", R); T = {n: titik(m) for n, m in zip(N, M)}
    # stage.json
    asal = "foto" if L else "susun" if sama else "polos"
    if os.path.exists("stage.json") and json.load(open("stage.json"))["ruang"].get("asal") != asal: os.replace("stage.json", "stage.lama.json"); print("latar berganti: stage.json ditulis ulang, yang lama jadi stage.lama.json")
    if os.path.exists("stage.json"): S = json.load(open("stage.json")); baru = [n for n in N if n not in S["foto"]]; S["foto"].update({n: T[n] for n in baru}); S["foto"] = {n: S["foto"][n] for n in N}
    else:
        std = not sama and not L
        S = {"judul": os.path.basename(os.path.abspath(".")), "bpm": 128, "beats": 64, "musik": "auto",
             "ruang": {"asal": asal, "vp": VP, "back": BACK, "cat": "dinding" if grade.merah(R / 255.) > .2 else "lampu", "layar": LAYAR if std else None, "bingkai_layar": std, "barang": [], "lubang": [], "piringan": [],
                       "sorot": [[.32, .43, 2.8], [.50, .27, 2.6], [.68, .43, 2.8], [.32, .58, 2.8], [.68, .58, 2.4]] if std else [],
                       "mini": [[.32, .47, .12], [.44, .235, .11], [.68, .47, .12], [.32, .62, .13], [.68, .62, .13], [.56, .235, .11], [.20, .90, .36], [.80, .90, .36]] if std else []},
             "warna": ["#12b5b0", "#f2a81d", "#8a4be0", "#35b24a", "#ff5fa2", "#2b62f0"], "urutan": N, "foto": T}
    json.dump(S, open("stage.json", "w"), indent=1, ensure_ascii=False)
    if not os.path.exists("film.py"): shutil.copy(os.path.join(A0, "..", "template", "film.py"), "film.py")
    # lembar periksa
    s = 900 / R.shape[0]; T1, T2, T3 = [], [], []
    for n, im, m in zip(N, I, M):
        ys, xs = np.where(m > .05); x0, x1, y0, y1 = max(0, xs.min() - 20), xs.max() + 20, max(0, ys.min() - 20), ys.max() + 20; c = (im * m[..., None] + HIJAU * (1 - m[..., None]))[y0:y1, x0:x1].astype(np.uint8); k = 1100 / c.shape[0]
        T1.append(label(cv2.resize(c, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC), n)); T2 += [petak(im, m, x, y, 80, n) for _, x, y in curiga(im, m, R if sama else None)]
        g = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA).copy(); h, w = g.shape[:2]; P = S["foto"][n]
        for t in range(1, 10): cv2.line(g, (w * t // 10, 0), (w * t // 10, h), (255, 255, 255), 1); cv2.line(g, (0, h * t // 10), (w, h * t // 10), (255, 255, 255), 1); label(g, f".{t}", w * t // 10 + 2, 14, .42); label(g, f".{t}", 2, h * t // 10 - 3, .42)
        for q in P["kepala"]: cv2.circle(g, (int(q[0] * w), int(q[1] * h)), 14, (255, 0, 0), 3)
        cv2.circle(g, (int(P["kaki"][0] * w), min(h - 8, int(P["kaki"][1] * h))), 10, (0, 255, 0), -1); T3.append(label(g, n, 40, 40))
    for i in range(0, len(T1), 6): tulis(f"out/potongan{'' if i == 0 else i // 6 + 1}.jpg", susun(T1[i:i + 6], 3)); tulis(f"out/foto{'' if i == 0 else i // 6 + 1}.jpg", susun(T3[i:i + 6], 3), 88)
    if T2: tulis("out/curiga.jpg", susun(T2, 3))
    g = R.copy(); h, w = R.shape[:2]; q = S["ruang"]; vx, vy = q["vp"][0] * w, q["vp"][1] * h; l, t, r, b = (int(v * d) for v, d in zip(q["back"], (w, h, w, h))); cv2.rectangle(g, (l, t), (r, b), (0, 255, 255), 4)
    for x, y in ((l, t), (r, t), (l, b), (r, b)): cv2.line(g, (x, y), (int(vx + (x - vx) * 4), int(vy + (y - vy) * 4)), (0, 255, 255), 4)
    cv2.circle(g, (int(vx), int(vy)), 12, (255, 0, 255), -1)
    if q["layar"]: cv2.polylines(g, [np.int32(np.array(q["layar"]) * [w, h])], True, (0, 255, 0), 5)
    for t in range(1, 20):
        for p0, p1, pos in (((w * t // 20, 0), (w * t // 20, h), (w * t // 20 + 3, 22)), ((0, h * t // 20), (w, h * t // 20), (4, h * t // 20 - 5))): cv2.line(g, p0, p1, (255, 255, 255), 1 + (t % 2 == 0)); label(g, f"{t / 20:.2f}"[1:], *pos, .6)
    tulis("out/ruang.jpg", g, 90)
    print("satu kamera terkunci" if kunci else "foto dari tempat berbeda", "·", "dinding merah: bisa dicat" if q["cat"] == "dinding" else "dinding bukan merah: pakai lampu berwarna"); print("lihat out/: potongan, curiga, foto, ruang -> perbaiki stage.json/koreksi.json -> python3 film.py --lembar")


if __name__ == "__main__": main()
