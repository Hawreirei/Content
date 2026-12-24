"""Panggung 3D dari foto kamera terkunci: kamar kosong = kotak 5 bidang, orang = potongan yang berdiri di kedalamannya.

Koordinat = piksel foto 0..1 (x, y). Kamera: dict
  c: [x,y] titik foto di tengah layar · zoom (1 = tinggi foto = tinggi layar) · roll derajat
  t: [tx,ty,tz] kamera bergeser di dalam kamar (satuan: jarak ke dinding belakang; tz + = maju)
Adegan: dict room, cam, items, tv, dim, vignette, spot, blur, flash, split, panels. Lihat edits/kamar-kaset/film30.py.
"""
import multiprocessing as mp, os, subprocess, sys
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import grade
from masks import MaskSet

clip = np.clip
def rgb(p): return cv2.imread(p)[..., ::-1].astype(np.float32) / 255


class Room:
    """vp = titik hilang; back = (kiri, atas, kanan, bawah) dinding belakang; semuanya 0..1."""
    def __init__(self, path, vp, back, nopaint=None, discs=(), gel=False):
        """gel=True: `paint` memakai lampu berwarna (dinding bukan merah)"""
        self.gel = gel; self.base = rgb(path); self.h, self.w = self.base.shape[:2]; S = np.array([self.w, self.h], float)
        self.S, self.vp = S, np.array(vp) * S
        l, t, r, b = back; self.l, self.r = l * self.w - self.vp[0], r * self.w - self.vp[0]; self.t, self.b = t * self.h - self.vp[1], b * self.h - self.vp[1]
        self.keep = MaskSet((self.base * 255).astype(np.uint8), None, ".", None, [path, os.path.getmtime(path)])._make(nopaint) if nopaint else None
        if nopaint: self.keep = grade.trim(self.base, self.keep)
        self.tex, self.discs = {}, []
        for c, ax, tilt, speed in discs:
            c = np.array(c, float); th = np.deg2rad(tilt); a, b = ax
            E = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]]) @ np.diag([a, b]); r = int(max(ax) * 1.1) + 3
            x0, y0 = int(c[0]) - r, int(c[1]) - r; yy, xx = np.mgrid[y0:y0 + 2 * r, x0:x0 + 2 * r].astype(np.float32)
            u = np.stack([xx - c[0], yy - c[1]], -1) @ np.linalg.inv(E).T; m = clip((1 - np.hypot(u[..., 0], u[..., 1])) * min(ax) / 1.5, 0, 1)
            self.discs.append((c, E, u, (x0, y0, r), m.astype(np.float32)[..., None], speed))

    def frame(self, poly, edge=.012):
        """gambar bingkai layar di dinding, untuk ruangan yang tidak punya TV/cermin/pigura"""
        q = np.array(poly, float) * self.S; c = q.mean(0); r = edge * self.h; big = c + (q - c) * (1 + 2 * r / np.ptp(q, 0))
        fill = lambda p, v: cv2.fillPoly(v, [np.round(p * 16).astype(np.int32)], 1., cv2.LINE_AA, 4)
        a = cv2.GaussianBlur(fill(big + [0, r * .8], np.zeros((self.h, self.w), np.float32)), (0, 0), r * .8)[..., None]; self.base = self.base * (1 - .6 * a)
        for p, col in ((big, [.13, .13, .14]), (c + (q - c) * (1 + .5 * r / np.ptp(q, 0)), [.05, .05, .055]), (q, [.02, .02, .025])):
            m = fill(p, np.zeros((self.h, self.w), np.float32))[..., None]; self.base = self.base * (1 - m) + np.float32(col) * m
        self.base = self.base.astype(np.float32)

    def paint(self, name, color=None):
        im = self.base if color is None else grade.gel(self.base, color) if self.gel else grade.apply(self.base, {"paint": color}, None, None, self.keep)
        self.tex[name] = (im.astype(np.float32).copy(), im)

    def texture(self, name, fr):
        t, src = self.tex[name]
        for c, E, u, (x0, y0, r), m, sp in self.discs:
            th = np.deg2rad(-sp * fr); R = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]]); q = (u @ (E @ R).T + c).astype(np.float32)
            v = src[y0:y0 + 2 * r, x0:x0 + 2 * r]; t[y0:y0 + 2 * r, x0:x0 + 2 * r] = v + (cv2.remap(src, q[..., 0], q[..., 1], cv2.INTER_LINEAR) - v) * m
        return t

    def depth(self, x, y):
        p = np.array([x, y]) * self.S - self.vp
        return 1 / max(1, p[0] / self.r, p[0] / self.l, p[1] / self.b, p[1] / self.t)

    def trace(self, px, py, T):
        """arah layar -> titik foto, dengan kamera digeser T"""
        L = self.b  # satuan geser = jarak lantai di dinding belakang
        tx, ty, tz = T[0] * L, T[1] * L, T[2]; safe = lambda v: np.where(v > 0, np.maximum(v, 1e-3), np.minimum(v, -1e-3))   # tepat di titik hilang: tandanya harus cocok dengan sisi yang dipilih
        Z = np.minimum(1, tz + np.where(px > 0, self.r - tx, self.l - tx) / safe(px))
        Z = np.minimum(Z, tz + np.where(py > 0, self.b - ty, self.t - ty) / safe(py)); Z = np.maximum(Z, tz + .05)
        k = (Z - tz) / Z
        return px * k + tx / Z + self.vp[0], py * k + ty / Z + self.vp[1]


class Cut:
    """Potongan orang: warna tepi dibersihkan, beberapa ukuran supaya versi mini tetap tajam."""
    def __init__(self, photo, mask):
        from pymatting import estimate_foreground_ml
        im, a = rgb(photo), cv2.imread(mask, 0).astype(np.float32) / 255; ys, xs = np.where(a > .02); p = 12
        self.y0, self.x0 = max(0, ys.min() - p), max(0, xs.min() - p); y1, x1 = ys.max() + p, xs.max() + p
        im, a = im[self.y0:y1, self.x0:x1], a[self.y0:y1, self.x0:x1]
        fg = estimate_foreground_ml(im.astype(np.float64), a.astype(np.float64)).astype(np.float32); w = grade.smooth(.7, 1, a)[..., None]
        c = np.dstack([(fg + (im - fg) * w) * a[..., None], a]); self.lv = [np.pad(c, ((1, 1), (1, 1), (0, 0)))]; self.x0 -= 1; self.y0 -= 1
        while min(self.lv[-1].shape[:2]) > 60: self.lv.append(cv2.resize(self.lv[-1], None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA))
        q = cv2.copyMakeBorder(cv2.resize(a, None, fx=.125, fy=.125, interpolation=cv2.INTER_AREA), 24, 24, 24, 24, cv2.BORDER_CONSTANT)
        self.sh = cv2.GaussianBlur(q, (0, 0), 5)


class Stage:
    def __init__(self, room, cuts, tv, rows=None, W=1080, H=1920):
        """tv = poligon layar TV; rows = (atas, bawah) baris yang seluruh lebar tengahnya layar; kosong = dicari sendiri"""
        if rows is None:   # kotak 9:16 terbesar di tengah layar
            q = np.array(tv, np.float32) * np.float32(room.S); cx = (q[:, 0].min() + q[:, 0].max()) / 2; best = (0, 0, 0)
            for y0 in np.linspace(q[:, 1].min(), q[:, 1].max(), 60):
                for h in np.linspace(8, q[:, 1].max() - y0, 60) if q[:, 1].max() - y0 > 8 else ():
                    x = h * W / H / 2
                    if h > best[0] and all(cv2.pointPolygonTest(q, (float(a), float(b)), False) >= 0 for a, b in ((cx - x, y0), (cx + x, y0), (cx - x, y0 + h), (cx + x, y0 + h))): best = (h, y0, y0 + h)
            if not best[0]: raise SystemExit("poligon layar terlalu kecil atau titiknya tidak berurutan")
            rows = (best[1] / room.h, best[2] / room.h)
        self.room, self.cuts, self.W, self.H = room, cuts, W, H; self.k0 = H / room.h; self.tv = np.array(tv, float) * room.S; self.tvy = [r * room.h for r in rows]
        rng = np.random.default_rng(1); self.grain = [cv2.GaussianBlur(rng.normal(size=(H, W, 1)).astype(np.float32), (0, 0), .7)[..., None] * .012 for _ in range(6)]

    def view(self, cam, w, h):
        """afin: (titik foto, sebelum paralaks) -> layar"""
        s = self.k0 * cam.get("zoom", 1); th = np.deg2rad(cam.get("roll", 0)); A = s * np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
        c = np.array(cam.get("c", [.5, .5])) * self.room.S
        if "look" in cam:  # bidik satu titik yang berdiri di kedalaman Z: tetap di tengah walau kamera mengitarinya
            x, y, Z = cam["look"]; c = self.shift(Z, cam.get("t", (0, 0, 0))) @ [x * self.room.w, y * self.room.h, 1]
        return np.hstack([A, (np.array([w / 2, h / 2]) - A @ c)[:, None]])

    def shift(self, Z, T):
        """afin paralaks untuk bidang tegak di kedalaman Z"""
        R = self.room; k = Z / (Z - T[2]); d = R.vp * (1 - k) - np.array(T[:2]) * R.b / (Z - T[2])
        return np.array([[k, 0, d[0]], [0, k, d[1]]])

    def scene(self, S, fr, w, h, fine=True):
        R, cam = self.room, S["cam"]; T = cam.get("t", (0, 0, 0)); V = self.view(cam, w, h); I = np.linalg.inv(np.vstack([V, [0, 0, 1]]))
        st = 4; gx, gy = np.meshgrid(np.arange(0, w + st, st, np.float32), np.arange(0, h + st, st, np.float32))
        px, py = I[0, 0] * gx + I[0, 1] * gy + I[0, 2] - R.vp[0], I[1, 0] * gx + I[1, 1] * gy + I[1, 2] - R.vp[1]
        mx, my = R.trace(px, py, T); gw, gh = gx.shape[1], gx.shape[0]
        up = lambda m: cv2.warpAffine(m.astype(np.float32), np.float32([[st, 0, 0], [0, st, 0]]), (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        out = cv2.remap(R.texture(S["room"], fr), up(mx), up(my), cv2.INTER_CUBIC if fine else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        if S.get("blur"): out = self.soft(out, S["blur"])
        d = S.get("dim", 1); v = S.get("vignette", .5)
        yy, xx = (np.arange(h) / h - .5)[:, None], (np.arange(w) / w - .5)[None]
        out *= (d * (1 - v * grade.smooth(.3, 1.0, np.hypot(xx * 1.25, yy * 1.5))))[..., None].astype(np.float32)
        for it in S.get("spot", []):  # lampu sorot: x, y, r (foto), warna, kuat
            c = V[:, :2] @ (np.array(it["at"]) * R.S) + V[:, 2]; r = it["r"] * R.h * self.k0 * cam.get("zoom", 1)
            g = np.exp(-((np.arange(w) - c[0]) ** 2)[None] / (2 * r * r) - ((np.arange(h) - c[1]) ** 2)[:, None] / (2 * (r * it.get("tall", 1.5)) ** 2)).astype(np.float32)[..., None]
            out *= 1 + g * np.float32(it.get("gain", [1.6, 1.3, 1.0]))
        if S.get("tv") is not None: out = self.screen(out, S, fr, V, T, w, h)   # sesudah dim/vignette: layar menyala sendiri
        for it in sorted(S.get("items", []), key=lambda i: -i.get("Z", R.depth(*i["at"]))): self.person(out, it, V, T, w, h, fine)
        return np.minimum(out, 1.0)

    @staticmethod
    def soft(im, r):
        k = max(1, int(r / 2)); s = cv2.resize(im, None, fx=1 / k, fy=1 / k, interpolation=cv2.INTER_AREA)
        return cv2.resize(cv2.GaussianBlur(s, (0, 0), r / k), (im.shape[1], im.shape[0]), interpolation=cv2.INTER_LINEAR)

    def person(self, out, it, V, T, w, h, fine):
        """it: cut, at [x,y] kaki di kamar, foot [x,y] kaki di foto asal, z skala, hop, tilt, shadow, bright"""
        C = self.cuts[it["cut"]]; R = self.room; Z = it.get("Z") or R.depth(*it["at"]); z = it.get("z", 1.); f = np.array(it["foot"]) * R.S; g = np.array(it["at"]) * R.S
        th = np.deg2rad(it.get("tilt", 0)); A = z * np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]]); three = lambda M: np.vstack([M, [0, 0, 1]])
        hop = it.get("hop", 0) * R.h * z; W = three(V) @ three(self.shift(Z, T))
        put = lambda dy, sx=1.: W @ three(np.hstack([A, (g - A @ f - [0, dy])[:, None]])) @ np.array([[1 / sx, 0, C.x0], [0, 1 / sx, C.y0], [0, 0, 1]])
        s = abs(np.linalg.det(put(0)[:2, :2])) ** .5
        if it.get("shadow", .5):
            M = put(-.006 * R.h, .125) @ np.array([[1, 0, -24], [0, 1, -24], [0, 0, 1]]); q = np.diag([.25, .25, 1]) @ M
            sh = cv2.warpAffine(C.sh, q[:2], (w // 4 + 1, h // 4 + 1), flags=cv2.INTER_LINEAR)
            if sh.max() > .01: out *= 1 - it.get("shadow", .5) * cv2.resize(sh, (w, h))[..., None]
        n = 0
        while s * 2 ** (n + 1) <= 1.05 and n + 1 < len(C.lv): n += 1
        L = C.lv[n]; M = put(hop) @ np.array([[2 ** n, 0, (2 ** n - 1) / 2], [0, 2 ** n, (2 ** n - 1) / 2], [0, 0, 1]])
        q = M[:2, :2] @ np.array([[0, L.shape[1], 0, L.shape[1]], [0, 0, L.shape[0], L.shape[0]]]) + M[:2, 2:]
        x0, y0 = np.maximum(0, np.floor(q.min(1)) - 1).astype(int); x1, y1 = np.minimum([w, h], np.ceil(q.max(1)) + 1).astype(int)
        if x1 <= x0 or y1 <= y0: return
        M[0, 2] -= x0; M[1, 2] -= y0
        c = cv2.warpAffine(L, M[:2], (int(x1 - x0), int(y1 - y0)), flags=cv2.INTER_CUBIC if fine else cv2.INTER_LINEAR); a = clip(c[..., 3:], 0, 1)
        v = out[y0:y1, x0:x1]; v *= 1 - a; v += np.maximum(c[..., :3], 0) * it.get("bright", 1.)

    # ---- layar TV
    def tvrect(self):
        """kotak 9:16 setinggi layar TV: (kiri, atas, tinggi) piksel foto"""
        x = (self.tv[:, 0].min() + self.tv[:, 0].max()) / 2; y0, y1 = self.tvy; h = y1 - y0
        return x - h * self.W / self.H / 2, y0, h

    def screen(self, out, S, fr, V, T, w, h):
        """tv: 'noise' | gambar | adegan (dirender hidup). Selalu tajam karena digambar langsung ke layar akhir."""
        t = S["tv"]; W = np.vstack([V, [0, 0, 1]]) @ np.vstack([self.shift(1., T), [0, 0, 1]]); x, y, H = self.tvrect()
        s = H / self.H * abs(np.linalg.det(W[:2, :2])) ** .5
        if isinstance(t, str):
            g = np.random.default_rng(fr).random((56, 32, 1)).astype(np.float32) * .85; im = cv2.resize(np.repeat(g, 3, 2) * np.float32([.8, .95, 1.1]), (self.W, self.H), interpolation=cv2.INTER_NEAREST)
        elif isinstance(t, dict): im = self.picture(t, fr, small=s < .45)
        else: im = t
        ih, iw = im.shape[:2]; pad = iw; big = cv2.copyMakeBorder(im, 0, 0, pad, pad, cv2.BORDER_REFLECT)
        k = clip((abs(np.arange(3 * iw) - 1.5 * iw) - iw / 2) / (iw * .05), 0, 1)[None, :, None].astype(np.float32); big = big * (1 - k) + self.soft(big, iw * .04) * .45 * k
        e = H / ih; M = W @ np.array([[e, 0, x - pad * e], [0, e, y], [0, 0, 1]]); r = e * abs(np.linalg.det(W[:2, :2])) ** .5
        if r < .8: big = cv2.GaussianBlur(big, (0, 0), .42 / r)
        c = cv2.warpAffine(big, M[:2], (w, h), flags=cv2.INTER_CUBIC if r > .5 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        p = (W[:2, :2] @ self.tv.T + W[:2, 2:]).T; m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.round(clip(p, -30000, 30000) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
        m = m.astype(np.float32) / 255; glow = self.soft(m, max(6, 40 * s * 4)) * (1 - m) if s < 1 else m * 0
        return out * (1 - m[..., None]) + c * m[..., None] + glow[..., None] * np.float32([.55, .72, 1.]) * .28 * S.get("glow", 1)

    def dive(self, start, e):
        """kamera antara `start` dan 'layar TV memenuhi bingkai' (e 0..1): skala tetap terasa rata."""
        x, y, H = self.tvrect(); C1 = np.array([x + H * self.W / self.H / 2, y + H / 2]); z1 = self.room.h / H
        z0 = start.get("zoom", 1); C0 = np.array(start.get("c", [.5, .5])) * self.room.S; r = z1 / z0; q = (C1 * r - C0) / (r - 1); k = r ** e
        T = np.array(start.get("t", (0, 0, 0)), float) * (1 - e) ** 2
        return {"zoom": z0 * k, "c": (q + (C0 - q) / k) / self.room.S, "roll": start.get("roll", 0) * (1 - e) ** 2, "t": T}

    # ---- bingkai
    def picture(self, S, fr, small=False, fine=True):
        W, H = (self.W // 2, self.H // 2) if small else (self.W, self.H)
        if small: k0, self.k0 = self.k0, self.k0 / 2
        if "panels" in S:
            if S.get("under"): out = self.scene(S["under"], fr, W, H, fine)
            else: out = np.zeros((H, W, 3), np.float32); out[:] = S.get("gap", [.05, .04, .04])
            for (x0, y0, x1, y1), P in S["panels"]:
                a, b, c, d = (int(round(v)) for v in (x0 * W, y0 * H, x1 * W, y1 * H))
                X0, Y0, X1, Y1 = max(a, 0), max(b, 0), min(c, W), min(d, H)
                if X1 - X0 > 4 and Y1 - Y0 > 4: out[Y0:Y1, X0:X1] = self.scene(P, fr, c - a, d - b, fine)[Y0 - b:Y1 - b, X0 - a:X1 - a]
        else: out = self.scene(S, fr, W, H, fine)
        if small: self.k0 = k0
        return out


class Movie:
    """shots: [(beat, fungsi(beat) -> adegan)]; potongan keras `lead` frame sebelum ketukan."""
    def __init__(self, stage, shots, bpm, beats, fps=30, lead=2):
        self.st, self.shots, self.beats, self.fps, self.lead = stage, sorted(shots, key=lambda s: s[0]), beats, fps, lead
        self.b = fps * 60 / bpm; self.n = int(round(beats * self.b))

    def beat(self, fr): return (fr + self.lead) / self.b

    def at(self, b): return [f for s, f in self.shots if s <= b + 1e-6][-1](b)

    def frame(self, fr):
        b = self.beat(fr); S = self.at(b); k = 1; start = max(s for s, _ in self.shots if s <= b + 1e-6)
        if "panels" not in S:  # kabur gerak: rana 180 derajat, hanya saat kamera cepat
            q = b - .5 / self.b; C = np.array([[0, 0, 1], [self.st.W, 0, 1], [0, self.st.H, 1], [self.st.W, self.st.H, 1], [self.st.W / 2, self.st.H / 2, 1.]]).T
            if q >= start:
                V0, V1 = (self.st.view(self.at(x)["cam"], self.st.W, self.st.H) for x in (q, b))
                v = abs(V1 @ np.linalg.inv(np.vstack([V0, [0, 0, 1]])) @ C - C[:2]).max(); k = int(clip(np.ceil(v / 9), 1, 20))
        if k == 1: out = self.st.picture(S, fr)
        else: out = sum(self.st.picture(self.at(b - .5 / self.b * (1 - (i + .5) / k)), fr, fine=False) for i in range(k)) / k
        if S.get("split"):  # geser kanal warna sesaat
            d = S["split"]; out = np.dstack([cv2.warpAffine(out[..., i], np.float32([[1, 0, o], [0, 1, 0]]), (self.st.W, self.st.H), borderMode=cv2.BORDER_REPLICATE) for i, o in ((0, d), (1, 0), (2, -d))])
        if S.get("flash"): out = out + (1 - out) * S["flash"]
        return out

    def rgb8(self, fr):
        out = self.frame(fr); out = out + self.st.grain[fr % 6] * (.35 + out.mean(2, keepdims=True))
        return (clip(out, 0, 1) * 255 + .5).astype(np.uint8)

    def write(self, dst, wav, crf=18):
        global _M
        _M = self; cv2.setNumThreads(1)
        cmd = ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{self.st.W}x{self.st.H}", "-r", str(self.fps), "-i", "-", *(["-i", wav, "-c:a", "aac", "-b:a", "256k"] if wav else []),
               "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "medium", "-crf", str(crf), "-aq-mode", "3", "-pix_fmt", "yuv420p",
               "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-t", f"{self.n / self.fps}", "-movflags", "+faststart", dst]
        ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        with mp.get_context("fork").Pool(os.cpu_count()) as pool:
            for i, f in enumerate(pool.imap(_one, range(self.n), chunksize=3)):
                ff.stdin.write(f)
                if i % 100 == 0: print(f"{i}/{self.n}", flush=True)
        ff.stdin.close()
        if ff.wait(): raise SystemExit("ffmpeg gagal")


_M = None
def _one(fr): return _M.rgb8(fr).tobytes()
