#!/usr/bin/env python3
"""Vlog Masking: film.json + klip → video.

  python3 vlog.py <proyek>                    out/video.mp4
  python3 vlog.py <proyek> --lembar           3 still per adegan (termasuk tengah transisinya)
  python3 vlog.py <proyek> --at 3.5,12        still ukuran penuh di beat itu
  python3 vlog.py <proyek> --kisi tangan,tas  klip di atas kisi 0..1 untuk membaca koordinat
  python3 vlog.py <proyek> --masker           semua masker di atas hijau
  python3 vlog.py <proyek> --hanya 0,14-17    render ulang adegan itu saja, sisanya dari render sebelumnya
  python3 vlog.py <proyek> --cepat            setengah ukuran, untuk mengecek gerak
"""
import argparse, json, multiprocessing as mp, os, subprocess, sys
import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bunyi, huruf  # noqa: E402
from klip import Klip, masks  # noqa: E402

clamp = lambda x: float(min(1, max(0, x)))
keluar = lambda x: 1 - (1 - clamp(x)) ** 3
masuk = lambda x: clamp(x) ** 3
mulus = lambda x: (lambda u: u * u * (3 - 2 * u))(clamp(x))
lenting = lambda x: 1 + 2.2 * (clamp(x) - 1) ** 3 + 1.2 * (clamp(x) - 1) ** 2


def campur(bg, fg, a): a = a[..., None] if a.ndim == 2 else a; return (bg * (1 - a) + fg * a).astype(np.uint8)


def inti(im, a):
    """warna tepi diambil dari dalam orang/benda, supaya latar lama tidak ikut jadi pinggiran"""
    s = 4; k = cv2.resize(im, None, fx=1 / s, fy=1 / s, interpolation=cv2.INTER_AREA).astype(np.float32); m = (cv2.resize(a, k.shape[1::-1], interpolation=cv2.INTER_AREA) > .93).astype(np.float32)
    w = cv2.blur(m, (9, 9)); f = cv2.blur(k * m[..., None], (9, 9)) / (w[..., None] + 1e-4); f = cv2.resize(f, im.shape[1::-1]); w = cv2.resize(w, im.shape[1::-1])
    t = (np.clip(1 - a, 0, 1) * np.clip(w * 8, 0, 1))[..., None]; return (im * (1 - t) + f * t).astype(np.uint8)


def geser(im, a, dx, dy, s=1., pusat=None, putar=0.):
    H, W = a.shape; px, py = pusat or (W / 2, H / 2); M = cv2.getRotationMatrix2D((float(px), float(py)), putar, float(s)); M[:, 2] += (dx, dy)
    return cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_LINEAR)


def kabur_zoom(im, k, n=9):
    if k <= 0: return im
    H, W = im.shape[:2]; o = np.zeros(im.shape, np.float32)
    for i in range(n): o += cv2.warpAffine(im, cv2.getRotationMatrix2D((W / 2, H / 2), 0, 1 + k * i / n), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return (o / n).astype(np.uint8)


class Film:
    def __init__(F, akar, skala=1.):
        F.akar = akar; F.j = j = json.load(open(os.path.join(akar, "film.json"))); F.fps = j.get("fps", 30); F.bpm = j["bpm"]; F.lead = j.get("lead", 1)
        W, H = j.get("ukuran", [1920, 1080]); F.W, F.H = int(W * skala) // 2 * 2, int(H * skala) // 2 * 2
        uk = lambda s: [int(x * y) // 2 * 2 for x, y in zip((F.W, F.H), s.get("kotak", (1, 1)) if isinstance(s, dict) else (1, 1))]; F.klip = {n: Klip(akar, n, s, *uk(s), F.fps, F.bpm) for n, s in j["klip"].items()}; F.A = j["adegan"]; b = 0.
        for i, a in enumerate(F.A): a["i"], a["b0"] = i, b; b += a["lama"]; a["b1"] = b
        F.beat = b; F.n = round(b * 60 / bpm_(F) * F.fps); F.lahir = {}
        for a in F.A:
            a["f0"] = 0 if not a["i"] else F.f(a["b0"])
            for n in F.dipakai(a): F.lahir.setdefault(n, a["f0"])
            if isinstance(a.get("klip"), str) and not a.get("lanjut"): F.lahir[a["klip"]] = min(F.lahir[a["klip"]], a["f0"])
        F.acara = []; F.rencana_bunyi(); F._nx = F._lalu = F._jejak = F._tambal = (None, None)

    def dipakai(F, a):
        o = [a["klip"]] + [x for x in a.get("stop", []) if isinstance(x, str)]
        def telusur(d):
            for k, v in d.items():
                for x in v if isinstance(v, list) else [v]:
                    if isinstance(x, dict): telusur(x)
                    elif k in ("klip", "kosong", "lembar") and isinstance(x, str): o.append(x)
        for e in a.get("isi", []) + [a.get("masuk") or {}]: telusur(e)
        for x in o:
            if x not in F.klip: raise SystemExit(f"adegan {a['i']}: klip '{x}' belum ada di `klip`")
        return o

    def f(F, beat): return max(0, round(beat * 60 / F.bpm * F.fps) - F.lead)
    def d(F, beat): return beat * 60 / F.bpm * F.fps
    def t(F, nama, f): return max(0, f - F.lahir[nama]) / F.fps

    # ---- adegan ---------------------------------------------------------
    def dasar(F, a, f):
        """gambar dasar + detik klipnya; stop motion memakai deretan detik/klip"""
        S = a.get("stop"); lb = (f - a["f0"]) / F.d(1); k = F.klip[a["klip"]]
        if S:
            x = S[min(len(S) - 1, max(0, int((lb - a.get("stop_mulai", 0)) / a.get("tiap", .5) + 1e-6)))]
            if isinstance(x, str): k = F.klip[x]; t = 0.
            else: t = x
        else: t = F.t(a["klip"], f)
        return k.frame(t), k, t

    def adegan(F, a, f):
        im, k, t = F.dasar(a, f); lb = (f - a["f0"]) / F.d(1)
        for e in a.get("isi", []):
            b0, b1 = (e["beat"] if isinstance(e.get("beat"), list) and e["jenis"] not in F.BANYAK else (0, 99))[:2]
            if b0 <= lb + 1e-6 < b1: im = getattr(F, "isi_" + e["jenis"])(im, e, a, k, t, lb - b0, f)
        M = F.kamera(a, lb); return im if M is None else cv2.warpAffine(im, M, (F.W, F.H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)

    BANYAK = ("panel", "tumpuk")  # `beat`-nya satu angka per klip, bukan [mulai, selesai]

    def kamera(F, a, lb):
        """dorong (zoom pelan) + goyang (getaran tangan, supaya foto tidak terasa beku). Di frame pertama selalu diam"""
        z0, z1 = a.get("dorong", (1, 1)); z = z0 + (z1 - z0) * lb / a["lama"]; g = a.get("goyang", 0); g = .004 if g is True else g
        if z == 1 and not g: return None
        px, py = a.get("pusat", (.5, .5)); M = cv2.getRotationMatrix2D((px * F.W, py * F.H), 0, z)
        if g:
            t = lb * 60 / F.bpm; r = a["i"] * 1.7; n = lambda *w: sum(np.sin(2 * np.pi * v * t + r * v) - np.sin(r * v) for v in w) / len(w)
            M = cv2.getRotationMatrix2D((px * F.W, py * F.H), 70 * g * n(.9, 1.7), z * (1 + g * 1.5 * min(1, lb * 2))); M[:, 2] += (n(1.1, 2.3) * g * F.W, n(.8, 1.9) * g * F.W)
        return M

    def maskerkini(F, a, m, f, t=None):
        """alpha masker adegan `a` di frame f, sudah mengikuti kameranya"""
        al = F.klip[a["klip"]].alpha(m, F.t(a["klip"], f) if t is None else t); M = F.kamera(a, (f - a["f0"]) / F.d(1)); return al if M is None else cv2.warpAffine(al, M, (F.W, F.H))

    # isi: efek di dalam adegan ------------------------------------------
    def isi_judul(F, im, e, a, k, t, b, f):
        """kata raksasa DI BELAKANG orang, masuk dengan glitch"""
        w, h = int(F.W * e.get("lebar", .62 if F.W > F.H else .86)), int(F.H * e.get("tinggi", .38 if F.W > F.H else .17)); g = huruf.judul(e["teks"], w, h); n = round(F.d(b)); p = (1., 1., .9, .7, .35, .12)
        g = huruf.glitch(g, p[n] if n < len(p) else 0, n * 7 + len(e["teks"])) * (.35 if n == 0 else 1); o = np.zeros((F.H, F.W, 3), np.float32); y = int(F.H * e.get("y", .47) - g.shape[0] / 2); x = (F.W - g.shape[1]) // 2
        y0, x0 = max(0, y), max(0, x); s = g[y0 - y:, x0 - x:][:F.H - y0, :F.W - x0]; o[y0:y0 + s.shape[0], x0:x0 + s.shape[1]] = s
        if e.get("belakang", True): o *= 1 - k.alpha(e.get("masker", "orang"), t)[..., None]
        w = e.get("warna"); return (im * (1 - o) + (np.float32([int(w[i:i + 2], 16) for i in (5, 3, 1)]) if w else 252) * o).astype(np.uint8)

    def isi_kata(F, im, e, a, k, t, b, f):
        """kata tersingkap di belakang orang yang berjalan; adegan berikutnya melanjutkan kata yang sama"""
        lb = e.get("lebar", .76 if F.W > F.H else .88); L, cap, _ = huruf.kata(e["teks"], int(F.W * lb)); al = 0. if e.get("depan") else k.alpha(e.get("masker", "orang"), t); kn = e.get("arah", "kanan") == "kanan"
        s = e.get("sapu"); x = F.W * 2 if e.get("penuh") else F.W * (s[2] + (s[3] - s[2]) * mulus((b - s[0]) / (s[1] - s[0]))) if s else F.jejak(a, k, e.get("masker", "orang"), kn)[min(f - a["f0"], F.f(a["b1"]) - a["f0"] - 1)]; o = np.zeros((F.H, F.W), np.float32); X = int(F.W * (1 - lb) / 2); Y = int(F.H * e.get("y", .49) - max(g.shape[0] + y for g, _, y in L) / 2)
        for g, gx, gy in L:
            y0, x0 = max(0, Y + gy), max(0, X + gx); g = g[:F.H - y0, :F.W - x0]; r = o[y0:y0 + g.shape[0], x0:x0 + g.shape[1]]; np.maximum(r, g[:r.shape[0], :r.shape[1]], out=r)
        if s: o *= np.clip((x - np.arange(F.W)) * (1 if kn else -1) / (F.W * .02), 0, 1).astype(np.float32)
        elif not e.get("penuh"): o *= (np.arange(F.W) < x) if kn else (np.arange(F.W) > x)
        o = o * (1 - al)
        if e.get("bayang"): d = cv2.GaussianBlur(np.roll(o, (F.H // 200, F.H // 260), (0, 1)), (0, 0), F.H / 380) * (1 - al); im = (im * (1 - e["bayang"] * d[..., None])).astype(np.uint8)
        w = e.get("warna"); return campur(im, np.float32([int(w[i:i + 2], 16) for i in (5, 3, 1)] if w else huruf.KREM), o)

    def jejak(F, a, k, m, kn):
        """posisi x orang per frame adegan: belum datang = kata masih tersembunyi, sudah lewat = kata penuh, tidak pernah mundur"""
        if F._jejak[0] != a["i"]:
            X = []
            for f in range(a["f0"], F.f(a["b1"])):
                s = cv2.resize(k.alpha(m, F.t(a["klip"], f)), (F.W // 4, F.H // 4), interpolation=cv2.INTER_AREA).sum(0); X.append(float((s * np.arange(len(s))).sum() / s.sum()) * 4 if s.sum() > len(s) * .4 else np.nan)
            X = np.array(X); ok = np.where(np.isfinite(X))[0]; n = np.arange(len(X))
            if len(ok):
                v = np.interp(n, ok, X[ok]) if kn else F.W - np.interp(n, ok, X[ok]); v = np.maximum.accumulate(v); v[:ok[0]] = -9; v[ok[-1] + 1:] = F.W * 2; X = v if kn else F.W - v
            else: X = np.full(len(X), F.W * 2. if kn else -9.); print(f"\nadegan {a['i']} ({a['klip']}): tidak ada orang di layar, katanya langsung penuh. Geser `crop` atau `mulai`.", file=sys.stderr)
            F._jejak = (a["i"], X)
        return F._jejak[1]

    def isi_kilat(F, im, e, a, k, t, b, f):
        """pembuka: ruangan kosong → orang muncul berkedip sebagai siluet putih. null = ruangan kosong"""
        P = e.get("pola", [None, None, None, 1, 0, None, .45, .75, 1, .5, 0, .5, 1, .75, .5]); n = round(F.d(b)); v = P[n] if n < len(P) else 0
        F._kosong = v is None
        if v is None: return F.klip[e["kosong"]].frame(0) if e.get("kosong") else im
        return campur(im, np.float32([252, 249, 246]), k.alpha(e.get("masker", "orang"), t) * v) if v else im

    def isi_panel(F, im, e, a, k, t, b, f):
        """kotak dunia lain muncul DI BELAKANG orang, makin besar tiap potongan"""
        i = sum(1 for x in e["beat"] if x <= b + 1e-6) - 1
        if i < 0: return im
        K = F.klip[e["klip"][i]]; s = e.get("ukuran", [.70, .80, .86, .92])[min(i, 3)]; w, h = int(F.W * s), int(F.H * s); u = (b - e["beat"][i]) * 60 / F.bpm; p = K.frame(u); z = 1.0 + .03 * u
        q = cv2.warpAffine(p, cv2.getRotationMatrix2D((F.W / 2, F.H / 2), 0, z), (F.W, F.H), flags=cv2.INTER_LINEAR); q = cv2.resize(q, (w, h), interpolation=cv2.INTER_AREA); al = k.alpha(e.get("masker", "orang"), t); o = im.copy()
        x, y = (F.W - w) // 2, (F.H - h) // 2; o[y:y + h, x:x + w] = q; return campur(o, inti(im, al), al)

    def isi_orang(F, im, e, a, k, t, b, f):
        """orang dari klip lain (waktunya terus berjalan) berdiri di depan adegan ini"""
        K = F.klip[e["klip"]]; T = F.t(e["klip"], f) if e.get("lanjut", True) else F.d(b) / F.fps; p = K.frame(T); al = K.alpha(e.get("masker", "orang"), T); p = inti(p, al)
        if "skala" in e or "di" in e: p, al = geser(p, al, (e.get("di", [.5, 1])[0] - .5) * F.W, (e.get("di", [.5, 1])[1] - 1) * F.H, e.get("skala", 1), (F.W / 2, F.H)); 
        return campur(im, p, al)

    def isi_hantu(F, im, e, a, k, t, b, f):
        """pose-pose putih berkedip lewat, dari klip lain"""
        n = round(F.d(b)); g = e.get("sela", 6); i, r = divmod(n, g)
        if i >= len(e["waktu"]) or r >= e.get("nyala", 3): return im
        K = F.klip[e["klip"]]; T = e["waktu"][i]; p = K.frame(T).astype(np.float32); al = K.alpha(e.get("masker", "orang"), T); p = 255 - (255 - cv2.cvtColor(p.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)[..., None]) * .22
        p, al = geser(np.repeat(p, 3, 2), al, 0, 0, e.get("skala", 1), (F.W / 2, F.H)); return campur(im, p, al * .93)

    def benda(F, e, i=0):
        """(gambar, alpha, kotak) potongan benda dari klip/foto"""
        K = F.klip[e["lembar"][min(i, len(e["lembar"]) - 1)] if "lembar" in e else e["klip"]]; T = e.get("pada", 0); al = K.alpha(e.get("masker", {"auto": "subject"}), T); y, x = np.where(al > .4)
        if not len(x): raise SystemExit(f"benda '{K.nama}': maskernya kosong")
        return inti(K.frame(T), al), al, (x.min(), y.min(), x.max(), y.max())

    def taruh(F, im, B, di, tinggi, s=1., putar=0., al=1., batas=None):
        """benda setinggi `tinggi` layar, titik tengah-bawahnya di `di`"""
        p, a, (x0, y0, x1, y1) = B; z = tinggi * F.H / (y1 - y0) * s; cx, cy = (x0 + x1) / 2, y1; p, a = geser(p, a, di[0] * F.W - cx, di[1] * F.H - cy, z, (cx, cy), putar)
        if batas is not None: a[int(batas * F.H):] = 0
        return campur(im, p, a * al)

    def isi_tempel(F, im, e, a, k, t, b, f):
        """benda/tangan berisi makanan muncul membal; `lembar` + `tiap` = stop motion"""
        u = F.d(b); s = lenting(u / 7) if e.get("dari", "pop") == "pop" else 1; di = list(e.get("di", [.5, 1.]))
        if e.get("dari") == "bawah": di[1] += (1 - keluar(u / 9)) * 1.0
        return F.taruh(im, F.benda(e, int(b / e.get("tiap", .5))), di, e.get("tinggi", .5), max(.05, s))

    def isi_belanja(F, im, e, a, k, t, b, f):
        """barang jatuh satu-satu ke dalam tas; di akhir tasnya membesar jadi tembus pandang dan isinya tampak"""
        T = e["tas"]; di, h = T.get("di", [.5, 1.02]), T.get("tinggi", .36); tp = e.get("tiap", 1.); m0 = e.get("mulai", .5); mulut = di[1] - h * .96; ak = m0 + tp * len(e["barang"]); q = clamp((b - ak) / .8)
        for i, x in enumerate(e["barang"]):
            u = (b - m0 - i * tp) / (tp * .92); th = x.get("tinggi", .3)
            if q > 0: im = F.taruh(im, F.benda(x), [di[0] + (i - (len(e["barang"]) - 1) / 2) * .07, di[1] - .02 + .02 * i], th * 1.05, 1, (-9, 6, -4)[i % 3], mulus(q * 3))
            elif 0 <= u < 1: im = F.taruh(im, F.benda(x), [di[0] + x.get("x", 0), -.02 + (mulut + th + .06) * u ** 1.7], th, 1, (1 - u) * (14, -10, 8)[i % 3], 1, mulut + .015)
        g = max(0, 1 - abs((b - m0) % tp - tp * .9) / .12) if b < ak + .1 and b > m0 else 0  # tas berkedut saat barang masuk
        return F.taruh(im, F.benda(T), di, h, (1 + 1.3 * keluar(q)) * (1 + .03 * g), 0, 1 - mulus(q * 1.15)) if q < 1 else im

    def isi_paralaks(F, im, e, a, k, t, b, f):
        """foto terasa punya kedalaman: benda depan membesar/bergeser lebih cepat daripada latarnya"""
        u = b / (e["beat"][1] - e["beat"][0] if "beat" in e else a["lama"]); al = k.alpha(e.get("masker", "orang"), t); z0, z1 = e.get("skala", (1, 1.1)); dx, dy = e.get("geser", (0, 0)); px, py = e.get("pusat", (.5, 1))
        p, al = geser(inti(im, al), al, dx * u * F.W, dy * u * F.H, z0 + (z1 - z0) * u, (px * F.W, py * F.H)); return campur(im, p, al)

    def isi_jalan(F, im, e, a, k, t, b, f):
        """benda di foto benar-benar berjalan: dipotong, bekasnya ditambal dari bagian foto lain, lalu digerakkan sepanjang jalur [[beat, x, y, skala], …]"""
        al = k.alpha(e["masker"], t); y, x = np.where(al > .4); p = inti(im, al); key = (a["i"], e["masker"])
        if F._tambal[0] != key:
            m = cv2.dilate(al, np.ones((9, 9))); m = cv2.GaussianBlur(cv2.dilate(m, np.ones((F.W // 90,) * 2)), (0, 0), F.W / 200); dx, dy = e["tambal"]; F._tambal = (key, campur(im, geser(im, al, -dx * F.W, -dy * F.H)[0], np.clip(m * 1.5, 0, 1)))
        J = np.array(e["jalur"], np.float32); X, Y, z = (np.interp(b, J[:, 0], J[:, i]) for i in (1, 2, 3)); px, py = e.get("pegang", [(x.min() + x.max()) / 2 / F.W, y.min() / F.H])  # titik pegang = tempat ia menggantung
        p, al = geser(p, al, (X - px) * F.W, (Y - py) * F.H, z, (px * F.W, py * F.H)); return campur(F._tambal[1], p, al)

    def isi_tumpuk(F, im, e, a, k, t, b, f):
        """foto-foto mendatar masuk satu per satu sebagai baris yang memenuhi layar tegak (pakai `kotak` di klipnya)"""
        n = len(e["klip"]); im = im.copy()
        for i, (q, b0) in enumerate(zip(e["klip"], e["beat"])):
            if b < b0 - 1e-6: continue
            u = F.d(b - b0); K = F.klip[q]; p = K.frame(u / F.fps); z = 1 + .035 * min(1, u / F.d(4)); p = cv2.warpAffine(p, cv2.getRotationMatrix2D((K.W / 2, K.H / 2), 0, z), (K.W, K.H), flags=cv2.INTER_LINEAR); p = campur(p, np.float32([255, 255, 255]), np.full(p.shape[:2], (.75, .35, .1)[int(u)] if u < 3 else 0., np.float32))
            y0, y1 = round(F.H * i / n), round(F.H * (i + 1) / n); p = cv2.resize(p, (F.W, y1 - y0), interpolation=cv2.INTER_LINEAR) if p.shape[:2] != (y1 - y0, F.W) else p; dx = int(F.W * (1 - keluar((u + 1) / 6))) * (-1) ** i; L = F.W - abs(dx)
            if L > 0: im[y0:y1, max(0, dx):max(0, dx) + L] = p[:, max(0, -dx):max(0, -dx) + L]
        return im

    def isi_gelap(F, im, e, a, k, t, b, f): u = F.d(b); return (im * (1 if u < 1 else .25 * (1 - clamp((u - 1) / 6)) ** 1.5 + .015)).astype(np.uint8)
    def isi_penutup(F, im, e, a, k, t, b, f): return im

    # masuk: transisi ke adegan ini ---------------------------------------
    def pertama(F, a):
        if F._nx[0] != a["i"]: F._nx = (a["i"], F.adegan(a, a["f0"]))
        return F._nx[1]

    def m_portal(F, im, e, a, lalu, f, u, sisa):
        """bingkai jari = jendela ke adegan berikutnya, lalu terbuka penuh"""
        if F._kosong: return im
        k = F.klip[lalu["klip"]]; q = k.tangan(F.t(lalu["klip"], f), e.get("titik")); nx = F.pertama(a)
        if q is None: return im
        q = q.copy(); tebal = F.H * .013; v = (f - lalu["f0"] - F.d(e.get("mulai", 0))) / 6 if "mulai" in e else 1
        if v < 0: return im
        if v < 1: c = q.mean(0); q = c + (q - c) * lenting(v + .15)
        for i, j in ((0, 3), (1, 2)):
            if q[j, 1] - q[i, 1] < tebal: c = (q[i] + q[j]) / 2; q[i] = c - [0, tebal / 2]; q[j] = c + [0, tebal / 2]
        if q[1, 0] - q[0, 0] < F.W * .035: return im
        z = masuk(1 - sisa / e.get("buka", 6))
        if z > 0: q = q * (1 - z) + np.float32([[-8, -8], [F.W + 8, -8], [F.W + 8, F.H + 8], [-8, F.H + 8]]) * z
        m = np.zeros((F.H, F.W), np.uint8); cv2.fillConvexPoly(m, np.round(q * 16).astype(np.int32), 255, cv2.LINE_AA, 4); return campur(im, nx, m.astype(np.float32) / 255)

    def m_benda(F, im, e, a, lalu, f, u, sisa):
        """benda-benda adegan berikutnya masuk duluan ke posisi akhirnya, latarnya menyusul tepat di ketukan"""
        nx, K = F.pertama(a), F.klip[a["klip"]]; L = F.d(e.get("lama", 2)); n = u * L
        for b in e["benda"]:
            w = (n - F.d(b.get("mulai", 0))) / F.d(b.get("lama", .8))
            if w < 0: continue
            al = K.alpha(b["masker"], F.t(a["klip"], a["f0"])); d = b.get("dari", "bawah")
            if d == "pop": y, x = np.where(al > .4); p, al = geser(nx, al, 0, 0, max(.05, lenting(w)), ((x.min() + x.max()) / 2, y.max()))
            else:
                y, x = np.where(al > .4); j = 1 - (lenting(w) if b.get("lenting") else keluar(w)); X = {"kiri": -(x.max() + 9), "kanan": F.W - x.min() + 9}.get(d, 0); Y = {"atas": -(y.max() + 9), "bawah": F.H - y.min() + 9}.get(d, 0); p, al = geser(nx, al, X * j, Y * j)
            im = campur(im, inti(p, al), al)
        return im

    def m_zoom(F, im, e, a, lalu, f, u, sisa): return kabur_zoom(im, .35 * (u ** 2))
    def m_stiker(F, im, e, a, lalu, f, u, sisa): return campur(im, np.float32([250, 249, 248]), F.klip[a["klip"]].alpha(e.get("masker", "orang"), F.t(a["klip"], a["f0"])))

    def m_siluet(F, im, e, a, lalu, f, u, sisa):
        """orang di layar meledak jadi siluet putih bercahaya, lalu lenyap"""
        n = e.get("klip"); al = (F.klip[n].alpha(e.get("masker", "orang"), F.t(n, f))) if n else F.maskerkini(lalu, e.get("masker", "orang"), f)
        o = next((q for q in lalu.get("isi", []) if n and q["jenis"] == "orang" and q["klip"] == n), {})
        if "skala" in o or "di" in o: d = o.get("di", [.5, 1]); al = geser(im, al, (d[0] - .5) * F.W, (d[1] - 1) * F.H, o.get("skala", 1), (F.W / 2, F.H))[1]
        g = cv2.GaussianBlur(cv2.dilate(al, np.ones((15, 15))), (0, 0), F.H / 60); im = im + (255 - im) * (np.float32(e.get("cahaya", [90, 255, 190])) / 255 * np.clip(g * 1.3, 0, 1)[..., None]); return campur(im, np.float32([255, 255, 255]), np.clip(cv2.GaussianBlur(al, (0, 0), 2) * 1.5, 0, 1))

    def m_prop(F, im, e, a, lalu, f, u, sisa):
        """tas/benda naik dari bawah, lalu latar berganti di belakangnya"""
        x = next((q["tas"] for q in a.get("isi", []) if q["jenis"] == "belanja"), e.get("benda")); d = x.get("di", [.5, 1.02]); return F.taruh(im, F.benda(x), [d[0], d[1] + (1 - keluar(u)) * 1.1 * x.get("tinggi", .36)], x.get("tinggi", .36))

    def m_lubang(F, im, e, a, lalu, f, u, sisa):
        """benda di layar (tutup, piring, papan) jadi lubang ke adegan berikutnya, lalu melebar menelan layar"""
        al = F.maskerkini(lalu, e["masker"], f); nx = F.pertama(a); y, x = np.where(al > .5)
        if not len(x): return im
        c = np.float32([x.mean(), y.mean()])
        if e.get("selam"): return F.selam(im, nx, [al] + [F.maskerkini(lalu, m, f) for m in e.get("juga", [])], u)
        r = max(4, .8 * min(np.ptp(x), np.ptp(y)) / 2); R = max(np.hypot(c[0] - p, c[1] - q) for p in (0, F.W) for q in (0, F.H)); w = mulus((u - .2) / .8) ** 1.5
        z = np.exp(np.log(R / r) * w); M = cv2.getRotationMatrix2D([float(v) for v in c], 0, float(z)); m = cv2.warpAffine(al, M, (F.W, F.H)); return campur(im, nx, m)

    def selam(F, im, nx, A, u):
        """kamera menyelam masuk ke lubang (lensa, mulut gelas): adegan berikutnya tampak kecil utuh di dalamnya, lalu memenuhi layar"""
        w = mulus((u - .25) / .75) ** 1.4; o = None; tengah = np.float32([F.W / 2, F.H / 2])
        for i, al in enumerate(A):
            y, x = np.where(al > .5)
            if not len(x): continue
            c = np.float32([(x.min() + x.max()) / 2, (y.min() + y.max()) / 2]); s = 1.25 * max(np.ptp(x) / F.W, np.ptp(y) / F.H)
            if o is None: z = np.exp(-np.log(s) * w); g = (1 - 1 / z) / (1 - s) if s < 1 else w; C = c * (1 - g) + tengah * g; M = np.float32([[z, 0, C[0] - z * c[0]], [0, z, C[1] - z * c[1]]]); o = cv2.warpAffine(im, M, (F.W, F.H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            q = z * c + M[:, 2]; b = s * z; N = np.float32([[b, 0, q[0] - b * F.W / 2], [0, b, q[1] - b * F.H / 2]]); e = z * (1 + 1.6 * w ** 1.5 if not i else 1)
            m = cv2.warpAffine(al, np.float32([[e, 0, q[0] - e * c[0]], [0, e, q[1] - e * c[1]]]), (F.W, F.H), flags=cv2.INTER_CUBIC); v = clamp(u / .2) * .92 + .08 * w
            o = campur(o, cv2.warpAffine(nx, N, (F.W, F.H), flags=cv2.INTER_AREA if b < .5 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101), np.clip(m, 0, 1) * v)
        return im if o is None else o

    LAMA = {"lubang": 1., "portal": 99, "benda": 2, "zoom": .15, "stiker": .3, "siluet": .28, "prop": .4}

    def layar(F, im, e, a, f):
        """mundur dari layar laptop/HP/TV yang masih memutar adegan sebelumnya"""
        lalu = F.A[a["i"] - 1]; q0 = q = np.float32(e["layar"]) * [F.W, F.H]; K = F.klip[a["klip"]]; T = F.t(a["klip"], f)
        if e.get("ikut"): m = np.zeros((F.H, F.W), np.uint8); cv2.fillConvexPoly(m, np.int32(q), 1); K.mentah(0); G = K.gerak(m.astype(np.float32), K.indeks(T), 0); q0 = q @ G[:, :2].T + G[:, 2]
        if F._lalu[0] != a["i"]: F._lalu = (a["i"], F.adegan(lalu, a["f0"] - 1))
        lb = (f - a["f0"]) / F.d(1); u = mulus(lb / e.get("lama", 2)); c0 = q0.mean(0); R = np.float32([[0, 0], [F.W, 0], [F.W, F.H], [0, F.H]]); tengah = np.float32([F.W / 2, F.H / 2])
        z0 = max(F.W / np.ptp(q0[:, 0]), F.H / np.ptp(q0[:, 1])); z = np.exp(np.log(z0) * (1 - u)); w = (1 - 1 / z) / (1 - 1 / z0 + 1e-9)  # frame pertama = adegan lama persis, lalu miring perlahan mengikuti layarnya
        Q = (c0 * (1 - w) + tengah * w + z * ((q0 - c0) * u + (R - tengah) / z0 * (1 - u))).astype(np.float32); M = cv2.getPerspectiveTransform(q0.astype(np.float32), Q); uk = (F.W, F.H)
        o = cv2.warpPerspective(im, M, uk, flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) if u < 1 else im; kikis = [cv2.warpPerspective(K.alpha(d, T), M, uk) if u < 1 else K.alpha(d, T) for d in e.get("depan", [])]; led = (cv2.warpPerspective(K.alpha(e["masker"], T), M, uk) if u < 1 else K.alpha(e["masker"], T)) if e.get("masker") else 1.
        X = [(F._lalu[1], q0, R)]
        for x in e.get("lain", []):  # layar lain di dinding yang sama, isinya dipotong pas, tidak digepengkan
            v = np.float32(x["layar"]) * [F.W, F.H]; v = v @ G[:, :2].T + G[:, 2] if e.get("ikut") else v; r = np.linalg.norm(v[1] - v[0]) / np.linalg.norm(v[3] - v[0]) * F.H / F.W; p, h = (F.W, F.H / r) if r > 1 else (F.W * r, F.H); cx, cy = x.get("di", (.5, .5)); x0 = (F.W - p) * cx; y0 = (F.H - h) * cy
            X.append((F.klip[x["klip"]].frame(F.t(x["klip"], f)), v, np.float32([[x0, y0], [x0 + p, y0], [x0 + p, y0 + h], [x0, y0 + h]])))
        for i, (isi, v, r) in enumerate(X):
            if "sampai" in e and lb >= e["sampai"] + ((len(X) - i) % len(X)) * e.get("tiap", .25): continue  # padam satu per satu, tinggal layar aslinya
            v = cv2.perspectiveTransform(v.astype(np.float32)[None], M)[0] if u < 1 else v.astype(np.float32); m = np.zeros((F.H, F.W), np.uint8); cv2.fillConvexPoly(m, np.round(np.clip(v, -9e3, 9e3) * 16).astype(np.int32), 255, cv2.LINE_AA, 4); m = m.astype(np.float32) / 255 * (led if u > .02 else 1)
            for d in kikis: m = m * (1 - d)
            o = campur(o, cv2.warpPerspective(isi, cv2.getPerspectiveTransform(r, v), uk, flags=cv2.INTER_AREA), m)
        return o

    # ---- satu frame -----------------------------------------------------
    def di(F, f): return next(a for a in reversed(F.A) if f >= a["f0"])

    def bingkai(F, f):
        a = F.di(f); F._kosong = False; im = F.adegan(a, f); m = a.get("masuk") or {}; n = f - a["f0"]
        if m.get("jenis") == "layar": im = F.layar(im, m, a, f)
        if m.get("jenis") == "zoom" and n < 2: im = kabur_zoom(im, .10 / (n + 1))
        if m.get("jenis") == "benda" and n < m.get("kilat", 2):
            for b in m["benda"]: im = campur(im, np.float32([255, 255, 255]), F.klip[a["klip"]].alpha(b["masker"], F.t(a["klip"], a["f0"])) * (1 if n == 0 else .55)) if b.get("kilat", True) else im
        if a["i"] + 1 < len(F.A):
            b = F.A[a["i"] + 1]; m = b.get("masuk") or {}; j = m.get("jenis")
            if j in F.LAMA:
                L = min(F.d(m.get("lama", F.LAMA[j])), b["f0"] - a["f0"]); sisa = b["f0"] - f
                if sisa <= L: im = getattr(F, "m_" + j)(im, m, b, a, f, 1 - (sisa - 1) / max(1, L), sisa - 1)
        H = {**F.j.get("hud", {}), **(a["hud"] if isinstance(a.get("hud"), dict) else {})}; lb = (f - a["f0"]) / F.d(1); p = next((e for e in a.get("isi", []) if e["jenis"] == "penutup" and lb >= e["beat"][0]), None)
        if p: im = huruf.penutup(im.copy(), p.get("kiri", "good"), p.get("tengah", "★ thank you for watching !! ★"), p.get("kanan", "night"), int((lb - p["beat"][0]) * 60 / F.bpm * p.get("ketik", 44)), H.get("y", .49))
        elif a.get("hud") is not None and a["hud"] is not False: v = a["hud"]; im = huruf.hud(im.copy(), H.get("kiri", "vlog"), H.get("kecil", "day in my life ★"), *(v if isinstance(v, list) else (v.get("jam", ""), v.get("teks", ""))), H.get("y", .49), H.get("bayang", .3))
        return im

    def siapkan(F, hanya=None):
        """hitung semua masker sekali di muka (disimpan di .cache); proses render tinggal membaca"""
        T = []; ada = lambda n, m, t: T.append((n, m, t))
        for a in F.A:
            if hanya and not {a["i"], a["i"] - 1} & hanya: continue
            n, akh = a["klip"], F.f(a["b1"]) - 1; m = a.get("masuk") or {}; j = m.get("jenis"); lalu = F.A[a["i"] - 1] if a["i"] else None; f0 = F.t(n, a["f0"])
            for e in a.get("isi", []):
                k = e["jenis"]; o = e.get("masker", "orang")
                b1 = min(akh, a["f0"] + int(F.d(e["beat"][1]))) if isinstance(e.get("beat"), list) and k not in F.BANYAK else akh
                if k in ("judul", "kata", "kilat", "panel", "paralaks", "jalan"): ada(n, o, F.t(n, b1))
                if k == "orang": ada(e["klip"], o, F.t(e["klip"], b1) if e.get("lanjut", True) else (b1 - a["f0"]) / F.fps)
                if k == "hantu": [ada(e["klip"], o, t) for t in e["waktu"]]
                for x in [e] if k == "tempel" else [e["tas"], *e["barang"]] if k == "belanja" else []: [ada(q, x.get("masker", {"auto": "subject"}), x.get("pada", 0)) for q in x.get("lembar", [x.get("klip")])]
            if j == "portal" and not m.get("titik"): T.append((lalu["klip"], None, 0))
            if j == "benda": [ada(n, b["masker"], f0) for b in m["benda"]]
            if j == "stiker": ada(n, m.get("masker", "orang"), f0)
            if j == "siluet": q = m.get("klip", lalu["klip"]); ada(q, m.get("masker", "orang"), F.t(q, a["f0"]))
            if j == "prop" and "benda" in m: ada(m["benda"]["klip"], m["benda"].get("masker", {"auto": "subject"}), 0)
            if j == "layar": [ada(n, d, F.t(n, akh)) for d in m.get("depan", []) + [m["masker"]] * ("masker" in m)]
            if j == "lubang": [ada(lalu["klip"], q, F.t(lalu["klip"], a["f0"])) for q in [m["masker"], *m.get("juga", [])]]
        T.sort(key=lambda x: (x[0], str(x[1]), x[2]))
        for i, (n, m, t) in enumerate(T):
            K = F.klip[n]; print(f"\rmasker {i + 1}/{len(T)} ({n})   ", end="", flush=True)
            if m is None: K.tangan(0)
            else: K.alpha(m, t)
            if i + 1 == len(T) or T[i + 1][0] != n: K.lupakan(); K._still = {}; K._set = {}
        print("\r" + " " * 40 + "\r", end="")

    # ---- suara ----------------------------------------------------------
    def rencana_bunyi(F):
        B = lambda b, e, g=1.: F.acara.append((max(0, b * 60 / F.bpm - F.lead / F.fps), e, g))
        for a in F.A:
            m = a.get("masuk") or {}; j = m.get("jenis"); b = a["b0"]; L = m.get("lama", F.LAMA.get(j, 0))
            if j == "portal": B(b - .55, "whoosh", 1.2)
            if j == "benda": [B(b - L + x.get("mulai", 0) - .1, "pop" if x.get("dari") == "pop" else "whoosh", .8) for x in m["benda"]]; B(b, "jepret", .7)
            if j == "zoom": B(b - .45, "whoosh")
            if j == "lubang": B(b - L * .6, "whoosh", 1.1)
            if j in ("siluet", "stiker"): B(b - L, "jepret", .8)
            if j == "layar": B(b, "whoosh"); [B(b + m["sampai"] + i * m.get("tiap", .25), "klik", .8) for i in range(len(m.get("lain", [])) + 1) if "sampai" in m]
            if j == "prop": B(b - L, "whoosh", .7)
            if a.get("stop"): [B(b + a.get("stop_mulai", 0) + i * a.get("tiap", .5), "pop", .8) for i in range(1, len(a["stop"]))]
            for e in a.get("isi", []):
                s = e["beat"][0] if isinstance(e.get("beat"), list) else 0; k = e["jenis"]
                if k == "judul": B(b + s, "glitch", .8)
                if k in F.BANYAK: [B(b + s_, "jepret", .8) for s_ in e["beat"]]
                if k == "tempel": [B(b + s + i * e.get("tiap", .5), "pop") for i in range(len(e.get("lembar", [0])))]
                if k == "belanja": [B(b + s + e.get("mulai", .5) + (i + .85) * e.get("tiap", 1.), "pop") for i in range(len(e["barang"]))]; B(b + s + e.get("mulai", .5) + len(e["barang"]) * e.get("tiap", 1.), "whoosh", .7)
                if k == "hantu": [B(b + s + i * e.get("sela", 6) / F.d(1), "jepret", .5) for i in range(len(e["waktu"]))]
                if k == "gelap": B(b + s, "klik", 1.6)

    def suara(F, p):
        K = []
        for n, k in F.klip.items():
            g = k.s.get("suara")
            if g:
                t = F.lahir[n] / F.fps; a = next(a for a in F.A if n in F.dipakai(a)); K.append((k.path, k.mulai, t, (a["b1"] - a["b0"]) * 60 / F.bpm, float(g)))
        bunyi.campur(p, F.n / F.fps, F.acara, F.j.get("lagu", "auto"), F.akar, F.bpm, F.j.get("turun", 0), F.beat, K, F.j.get("efek", 1.))


def bpm_(F): return F.bpm


_F = None


def _siap(proyek, skala, n):
    global _F
    cv2.setNumThreads(max(1, os.cpu_count() // n)); _F = Film(proyek, skala)


def _lepas():
    for k in _F.klip.values(): k.lupakan(); k._still = {}; k._set = {}
    _F._nx = _F._lalu = _F._jejak = _F._tambal = (None, None)


def _still(x):
    i, fs = x; o = [(f, cv2.resize(_F.bingkai(f), (480, 480 * _F.H // _F.W), interpolation=cv2.INTER_AREA)) for f in fs]; _lepas(); return o


def _potong(x):
    i, a, b, p = x; W, H = _F.W, _F.H
    q = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(_F.fps), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p",
                          "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", p], stdin=subprocess.PIPE)
    for f in range(a, b): q.stdin.write(_F.bingkai(f).tobytes())
    q.stdin.close(); assert q.wait() == 0; _lepas(); return i


def _ukuran(p): r = cv2.VideoCapture(p); return tuple(int(r.get(x)) for x in (cv2.CAP_PROP_FRAME_WIDTH, cv2.CAP_PROP_FRAME_HEIGHT, cv2.CAP_PROP_FRAME_COUNT))


def kolam(proyek, skala, F, kerja, tugas, hanya=None):
    """satu tugas per adegan, dikerjakan beberapa proses; ±1,5 GB memori per proses di 1080p"""
    F.siapkan(hanya)
    gb = os.sysconf("SC_PAGE_SIZE") * os.sysconf("SC_AVPHYS_PAGES") / 2 ** 30; n = max(1, min(os.cpu_count() or 1, int(gb / 2.5), len(tugas)))
    with mp.get_context("spawn").Pool(n, _siap, (proyek, skala, n)) as P:
        for k, r in enumerate(P.imap(kerja, tugas, 1)): print(f"\r{k + 1}/{len(tugas)} adegan", end="", flush=True); yield r
    print("\r", end="")


def lembar(F, proyek, skala, keluar):
    T = [(a["i"], [min(F.n - 1, a["f0"] + int((F.f(a["b1"]) - a["f0"]) * x)) for x in (.12, .5, .93)]) for a in F.A]; o = []
    for r in kolam(proyek, skala, F, _still, T):
        for f, im in r:
            a = F.di(f); s = f"#{a['i']} {a['klip']}  beat {(f + F.lead) / F.d(1):.1f}"; cv2.putText(im, s, (6, 16), 0, .45, (0, 0, 0), 3, cv2.LINE_AA); cv2.putText(im, s, (6, 16), 0, .45, (0, 255, 255), 1, cv2.LINE_AA); o.append(im)
    kol = 6 if F.W >= F.H else 9; o += [np.zeros_like(o[0])] * (-len(o) % kol); cv2.imwrite(keluar, np.vstack([np.hstack(o[i:i + kol]) for i in range(0, len(o), kol)]), [1, 88])


def kisi(F, nama, keluar):
    for n in nama:
        K = F.klip[n]; im = K.frame(0).copy()
        for i in range(1, 20):
            x, y = F.W * i // 20, F.H * i // 20; c = (0, 255, 255) if i % 2 == 0 else (120, 120, 120); cv2.line(im, (x, 0), (x, F.H), c, 1); cv2.line(im, (0, y), (F.W, y), c, 1)
            if i % 2 == 0: cv2.putText(im, f".{i * 5:02d}", (x + 3, 20), 0, .6, c, 2); cv2.putText(im, f".{i * 5:02d}", (3, y - 4), 0, .6, c, 2)
        p = os.path.join(keluar, f"kisi-{n}.jpg"); cv2.imwrite(p, im); print(p)


def semua_masker(F, keluar):
    o = []
    for n, K in F.klip.items():
        pakai = list(K.masker) + (["orang"] if f'"{n}"' in json.dumps([[a.get("klip")] + [e.get("klip") for e in a.get("isi", []) if e["jenis"] in ("orang", "hantu")] for a in F.A if any(e["jenis"] in ("judul", "kata", "kilat", "panel", "orang", "hantu") for e in a.get("isi", []))]) else [])
        for m in pakai:
            for t in ((0., .4) if m == "orang" else (0.,)):
                im = campur(np.full((F.H, F.W, 3), (60, 200, 60), np.uint8), K.frame(t), K.alpha(m, t)); im = cv2.resize(im, (480, 480 * F.H // F.W), interpolation=cv2.INTER_AREA); cv2.putText(im, f"{n}: {m} @{t}", (6, 18), 0, .5, (0, 0, 0), 2, cv2.LINE_AA); o.append(im)
    if not o: return print("tidak ada masker")
    o += [np.zeros_like(o[0])] * (-len(o) % 4); cv2.imwrite(keluar, np.vstack([np.hstack(o[i:i + 4]) for i in range(0, len(o), 4)]))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); ap.add_argument("proyek"); ap.add_argument("--at"); ap.add_argument("--kisi"); ap.add_argument("--hanya")
    for x in ("lembar", "masker", "cepat"): ap.add_argument("--" + x, action="store_true")
    a = ap.parse_args(); skala = .5 if a.cepat or a.lembar else 1.; F = Film(a.proyek, skala); out = os.path.join(a.proyek, "out"); os.makedirs(out, exist_ok=True)
    if a.kisi: return kisi(F, a.kisi.split(","), out)
    if a.masker: semua_masker(F, os.path.join(out, "masker.jpg")); return print(os.path.join(out, "masker.jpg"))
    if a.lembar: lembar(F, a.proyek, skala, os.path.join(out, "lembar.jpg")); return print(os.path.join(out, "lembar.jpg"), f"{F.n / F.fps:.1f} dtk, {F.beat:g} beat")
    if a.at:
        for b in map(float, a.at.split(",")): p = os.path.join(out, f"at-{b:g}.png"); cv2.imwrite(p, F.bingkai(min(F.n - 1, F.f(b) + F.lead))); print(p)
        return
    wav = os.path.join(out, "suara.wav"); F.suara(wav); mp4 = os.path.join(out, "cepat.mp4" if a.cepat else "video.mp4")
    d = os.path.join(a.proyek, ".cache", "bagian"); os.makedirs(d, exist_ok=True); f = [q["f0"] for q in F.A] + [F.n]
    T = [(i, f[i], f[i + 1], os.path.join(d, f"{i:03d}.mp4")) for i in range(len(F.A)) if f[i + 1] > f[i]]
    S = {i for x in a.hanya.split(",") for i in range(int(x.split("-")[0]), int(x.split("-")[-1]) + 1)} if a.hanya else None
    if S: S |= {i for i, m, n, p in T if not os.path.exists(p) or _ukuran(p) != (F.W, F.H, n - m)}  # potongan lama yang tidak cocok ikut dirender
    list(kolam(a.proyek, skala, F, _potong, [t for t in T if not S or t[0] in S], S))
    daftar = os.path.join(d, "daftar.txt"); open(daftar, "w").writelines(f"file '{os.path.basename(t[3])}'\n" for t in T)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-i", daftar, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", mp4], check=True)
    print(f"{mp4}  {F.n / F.fps:.2f} dtk  {F.W}x{F.H}")


if __name__ == "__main__": main()
