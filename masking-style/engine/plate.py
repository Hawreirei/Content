"""Plate = satu foto yang sudah di-crop, di-grade, dan 'hidup' (fx berjalan menurut jam foto itu sendiri).

Jam fx tidak pernah diulang: kalau foto muncul lagi di dalam jendela foto lain,
gerakannya melanjutkan yang tadi. Itu yang membuat potongan terasa satu dunia.
"""
import os
import cv2
import numpy as np
from PIL import Image, ImageOps
import grade
from masks import MaskSet, hexrgb
try:  # foto iPhone
    from pillow_heif import register_heif_opener; register_heif_opener()
except ImportError: pass

MAXSIDE = 3000


def shift(im, dx, dy, border=cv2.BORDER_REPLICATE):
    if not dx and not dy: return im
    M = np.float32([[1, 0, dx], [0, 1, dy]])
    return cv2.warpAffine(im, M, (im.shape[1], im.shape[0]), flags=cv2.INTER_CUBIC if im.ndim == 3 else cv2.INTER_LINEAR,
                          borderMode=border, borderValue=0)


def fill_from(rgb, m):
    """Isi area di luar m dengan warna sekitar (push-pull), untuk langit di balik gedung."""
    w = (m > .95).astype(np.float32); acc = rgb * w[..., None]
    levels = [(acc, w)]
    while min(levels[-1][1].shape) > 4:
        a, b = levels[-1]; size = (max(1, a.shape[1] // 2), max(1, a.shape[0] // 2))
        levels.append((cv2.resize(a, size, interpolation=cv2.INTER_AREA), cv2.resize(b, size, interpolation=cv2.INTER_AREA)))
    a, b = levels[-1]; cur = a / np.maximum(b[..., None], 1e-6) * (b[..., None] > 0)
    for a, b in reversed(levels[:-1]):
        up = cv2.resize(cur, (b.shape[1], b.shape[0]), interpolation=cv2.INTER_LINEAR)
        k = np.clip(b, 0, 1)[..., None]
        cur = a + up * (1 - k)
    return cur.astype(np.float32)


class Plate:
    def __init__(self, name, spec, W, H, root, clock):
        """clock(frame) -> beat; fx memakai beat mutlak."""
        self.name, self.spec, self.W, self.H, self.clock = name, spec, W, H, clock
        path = os.path.join(root, spec["file"])
        im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
        im.thumbnail((MAXSIDE, MAXSIDE), Image.LANCZOS)
        self.src = np.asarray(im)
        self.masks = MaskSet(self.src, spec.get("masks"), root, os.path.join(root, ".cache"),
                             [name, os.path.getsize(path), os.path.getmtime(path)])
        self.start = 0
        self._alpha, self._fg, self._fx, self._memo = {}, {}, None, (None, None)

    # ---- geometri
    def prepare(self, start, end):
        self.start = start
        d = self.spec.get("drift", [0, 0])
        n = max(0, end - start)
        self.drift = np.array(d, float)
        px, py = int(np.ceil(abs(d[0]) * n)) + (2 if d[0] else 0), int(np.ceil(abs(d[1]) * n)) + (2 if d[1] else 0)
        self.pad = (px, py); self.CW, self.CH = self.W + px, self.H + py
        self.org = (px if d[0] > 0 else 0, py if d[1] > 0 else 0)  # sisi yang akan terbuka
        h, w = self.src.shape[:2]; c = self.spec.get("crop", {})
        rot, flip = c.get("rotate", 0), c.get("flip", False)
        s = max(self.CW / w, self.CH / h) * c.get("zoom", 1)
        fx, fy = c.get("center", [.5, .5]); tx, ty = self.CW / 2, self.CH / 2
        if "at" in c: tx, ty = self.org[0] + c["at"][0] * self.W, self.org[1] + c["at"][1] * self.H
        th = np.deg2rad(rot); A = s * np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
        if flip: A = A @ np.diag([-1, 1])
        t = np.array([tx, ty]) - A @ [fx * w, fy * h]
        if not rot and not c.get("free"):  # jangan sampai ada tepi kosong
            for i, (S, C) in enumerate(((s * w, self.CW), (s * h, self.CH))):
                hi = S if (flip and i == 0) else 0
                t[i] = np.clip(t[i], C - S + hi, hi)
        self.M = np.hstack([A, t[:, None]])
        self.scale = s
        interp = cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC
        src = self.src.astype(np.float32) / 255
        if s < .7:  # warpAffine tidak menyaring; perkecil dulu
            r = cv2.resize(src, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
            sx, sy = r.shape[1] / w, r.shape[0] / h
            M = self.M.copy(); M[:, 0] /= sx; M[:, 1] /= sy
            self.canvas = cv2.warpAffine(r, M, (self.CW, self.CH), flags=cv2.INTER_CUBIC)
        else:
            self.canvas = cv2.warpAffine(src, self.M, (self.CW, self.CH), flags=interp if interp != cv2.INTER_AREA else cv2.INTER_LINEAR)
        self.canvas = np.clip(self.canvas, 0, 1)
        g = self.spec.get("grade", "none")
        lights = g.get("lights") if isinstance(g, dict) else None
        protect, keep = (g.get(k) if isinstance(g, dict) else None for k in ("protect", "nopaint"))
        lights, protect, keep = (self.alpha(m) if m is not None else None for m in (lights, protect, keep))
        self.canvas = grade.apply(self.canvas, g, lights, protect, grade.trim(self.canvas, keep) if keep is not None else None)
        self._prep_fx()

    def alpha(self, spec):
        k = repr(spec)
        if k not in self._alpha:
            m = self.masks.get(spec)
            if self.scale < .7: m = cv2.GaussianBlur(m, (0, 0), .35 / self.scale)
            self._alpha[k] = np.clip(cv2.warpAffine(m, self.M, (self.CW, self.CH), flags=cv2.INTER_LINEAR), 0, 1)
        return self._alpha[k]

    def quad(self, spec):
        """4 sudut (tl,tr,br,bl) di koordinat layar pada frame awal, untuk fit perspektif."""
        s = self.spec["masks"][spec] if isinstance(spec, str) else spec
        p = np.array(s.get("quad") or s["poly"], float)
        if len(p) != 4: raise SystemExit(f"fit quad butuh tepat 4 titik ({self.name}.{spec})")
        h, w = self.src.shape[:2]
        return (np.c_[p * [w, h], np.ones(4)] @ self.M.T - self.org).astype(np.float32)

    # ---- fx
    def _prep_fx(self):
        self._fx = []
        for f in self.spec.get("fx", []):
            f = dict(f); t = f["type"]
            if t in ("light", "flicker", "pulse"):
                f["m"] = self.alpha(f["mask"])
                if f.get("glow"):
                    f["halo"] = cv2.GaussianBlur(f["m"], (0, 0), 28)
            elif t == "clouds":
                m = f["m"] = self.alpha(f["mask"])
                f["sky"] = fill_from(self.canvas, m)
                yy, xx = np.mgrid[0:self.CH, 0:self.CW].astype(np.float32); f["grid"] = (xx, yy)
                rng = np.random.default_rng(f.get("seed", 3))
                n = lambda: cv2.resize(cv2.GaussianBlur(rng.normal(size=(24, 14)).astype(np.float32), (0, 0), 1.6),
                                       (self.CW, self.CH), interpolation=cv2.INTER_CUBIC)
                a, b = n(), n(); f["turb"] = (a / np.abs(a).max(), b / np.abs(b).max())
            elif t == "slide":
                o = f["m"] = self.alpha(f["mask"]); f["w"] = self.alpha(f["within"]) if "within" in f else np.ones_like(o)
                hole = cv2.dilate((o > .03).astype(np.uint8), np.ones((9, 9)))
                bg = (self.canvas * 255).astype(np.uint8)
                f["bg"] = cv2.inpaint(bg, hole, 7, cv2.INPAINT_TELEA).astype(np.float32) / 255
                k = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 1.5)[..., None]
                f["bg"] = self.canvas * (1 - k) + f["bg"] * k
            elif t == "spin":  # putar isi elips (label piringan hitam) di bidangnya; pantulan piringan tetap diam
                h, w = self.src.shape[:2]; th = np.deg2rad(f.get("tilt", 0)); a, b = np.array(f["axes"]) * w * self.scale
                c = self.M @ [f["center"][0] * w, f["center"][1] * h, 1]
                E = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]]) @ np.diag([a, b]); r = int(max(a, b) * 1.15) + 3
                x0, y0 = max(0, int(c[0]) - r), max(0, int(c[1]) - r); x1, y1 = min(self.CW, int(c[0]) + r), min(self.CH, int(c[1]) + r)
                yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32); u = np.stack([xx - c[0], yy - c[1]], -1) @ np.linalg.inv(E).T
                m = np.clip((1 - np.hypot(u[..., 0], u[..., 1])) * min(a, b) / 1.5, 0, 1)
                if "except" in f: m = m * (1 - self.alpha(f["except"])[y0:y1, x0:x1])
                f.update(E=E, c=c, u=u, box=(x0, y0, x1, y1), m=m.astype(np.float32))
            else: raise SystemExit(f"fx tidak dikenal: {t}")
            self._fx.append(f)

    def _amount(self, f, fr):
        b = self.clock(fr); t = f["type"]
        if t == "light":
            a = 0.0
            for on, off in f.get("spans") or [[f.get("at", 0), f.get("until", 1e9)]]:
                fade = f.get("fade", 0)
                if fade: a = max(a, float(np.clip((b - on) / fade, 0, 1) * np.clip((off - b) / fade, 0, 1)))
                elif on - 1e-6 <= b < off - 1e-6: a = 1.0
            return a
        if t == "flicker":  # turun 2 frame, naik 3 frame
            v = 0.0
            for h in f["beats"]:
                d = fr - self.clock.frame(h)
                if -2 <= d <= 3: v = max(v, 1 + d / 2 if d <= 0 else 1 - d / 3)
            return v
        return .5 - .5 * np.cos(2 * np.pi * (b - f.get("at", 0)) / f.get("period", 2)) if f.get("at", 0) <= b < f.get("until", 1e9) else 0.0

    def _moves(self, f, fr):
        s = self.clock.frame(f["at"]) if "at" in f else self.start
        e = self.clock.frame(f["until"]) if "until" in f else 1e9
        return max(0, min(fr, e) - s)

    def live(self, fr):
        """kanvas (dengan pad) pada frame fr"""
        key = []
        for f in self._fx:
            key.append(round(self._amount(f, fr), 4) if f["type"] in ("light", "flicker", "pulse") else self._moves(f, fr))
        if self._memo[0] == key: return self._memo[1]
        im = self.canvas
        for f, a in zip(self._fx, key):
            if not a: continue
            t = f["type"]
            if t == "clouds":
                vx, vy = f.get("speed", [0, -1]); wob = f.get("wobble", .35) * float(np.hypot(vx, vy))
                (xx, yy), (na, nb) = f["grid"], f["turb"]
                sky = cv2.remap(f["sky"], xx - a * (vx + wob * na), yy - a * (vy + wob * nb), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
                im = im + (sky - im) * f["m"][..., None]
            elif t == "spin":
                x0, y0, x1, y1 = f["box"]; th = np.deg2rad(-f.get("speed", 6) * a); R = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
                q = (f["u"] @ (f["E"] @ R).T + f["c"]).astype(np.float32); im = im.copy(); v = im[y0:y1, x0:x1]
                im[y0:y1, x0:x1] = v + (cv2.remap(im, q[..., 0], q[..., 1], cv2.INTER_LINEAR) - v) * f["m"][..., None]
            elif t == "slide":
                dx, dy = (float(v) * a for v in f["speed"])
                k = (shift(f["m"], dx, dy, cv2.BORDER_CONSTANT) * f["w"])[..., None]
                bg = im + (f["bg"] - im) * np.maximum(cv2.dilate(f["m"], np.ones((9, 9))), 0)[..., None]
                im = bg + (shift(self.canvas, dx, dy) - bg) * k
            else:
                if t == "light":
                    gain = f.get("gain", 1.5)
                    if f.get("tint"):
                        c = hexrgb(f["tint"]); L = (im @ grade.LUMA)[..., None]
                        lit = c * np.clip(L * gain / max(float(c @ grade.LUMA), .15), 0, 1.6)
                        lit = lit + np.clip(L * gain - .75, 0, 1) * .6
                    else: lit = im * gain
                else: lit = im * f.get("depth", .77 if t == "flicker" else 1.17)
                im = im + (lit - im) * (f["m"] * a)[..., None]
                if f.get("glow"):
                    c = hexrgb(f.get("tint", "#ffd9a0"))
                    im = im + c * (f["halo"] * (1 - f["m"]) * a * f["glow"])[..., None]
        im = np.clip(im, 0, 1).astype(np.float32)
        self._memo = (key, im)
        return im

    def _off(self, fr):
        d = self.drift * max(0, fr - self.start)
        return float(d[0]) - self.org[0], float(d[1]) - self.org[1]

    def _view(self, im, fr):
        dx, dy = self._off(fr)
        if self.pad == (0, 0): return im
        M = np.float32([[1, 0, dx], [0, 1, dy]])
        return cv2.warpAffine(im, M, (self.W, self.H), flags=cv2.INTER_CUBIC if im.ndim == 3 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)

    def frame(self, fr): return np.clip(self._view(self.live(fr), fr), 0, 1)

    def matte(self, spec, fr): return np.clip(self._view(self.alpha(spec), fr), 0, 1)

    def cut(self, spec, fr):
        """(warna, alpha) potongan; tepi dibersihkan dari warna latar aslinya."""
        k = repr(spec); a = self.alpha(spec)
        if k not in self._fg:
            try:
                from pymatting import estimate_foreground_ml
                self._fg[k] = estimate_foreground_ml(self.canvas.astype(np.float64), a.astype(np.float64)).astype(np.float32)
            except ImportError: self._fg[k] = fill_from(self.canvas, a)
        w = grade.smooth(.7, 1, a)[..., None]; im = self.live(fr)
        return np.clip(self._view(self._fg[k] + (im - self._fg[k]) * w, fr), 0, 1), self.matte(spec, fr)
