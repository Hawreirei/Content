"""Clip = satu klip video (atau foto) yang sudah dikunci, di-crop, dan di-grade. Koordinat masker 0..1 terhadap frame asli."""
import glob, hashlib, json, os, subprocess, sys
import cv2
import numpy as np
from PIL import Image, ImageOps
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "masking-style", "engine"))
from masks import MaskSet
import warna
from warna import soft
try:
    from pillow_heif import register_heif_opener; register_heif_opener()
except ImportError: pass

VIDEO = (".mp4", ".mov", ".m4v", ".webm", ".mkv", ".avi")


def probe(p):
    o = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,color_transfer:format=duration:stream_side_data=rotation",
                        "-of", "json", p], capture_output=True, text=True, check=True).stdout
    o = json.loads(o); s = o["streams"][0]; w, h = s["width"], s["height"]
    if any(abs(int(d.get("rotation", 0))) % 180 == 90 for d in s.get("side_data_list", [])): w, h = h, w
    return w, h, float(o["format"].get("duration", 0)), s.get("color_transfer", "")


class Clip:
    def __init__(self, key, spec, W, H, fps, root):
        self.key, self.spec, self.W, self.H, self.fps, self.root = key, spec, W, H, fps, root
        self.path = os.path.join(root, spec["file"])
        if not os.path.exists(self.path): raise SystemExit(f"klip '{key}': {spec['file']} tidak ditemukan")
        self.video = self.path.lower().endswith(VIDEO); self._mat, self._last, self.grade = {}, (None, None), None

    def prepare(self, f0, f1):
        self.f0, self.f1 = f0, max(f1, f0 + 1); s = self.spec; cache = os.path.join(self.root, ".cache")
        zoom = s.get("crop", {}).get("zoom", 1)
        if self.video:
            w, h, dur, trc = probe(self.path); k = min(1, max(self.W / w, self.H / h) * zoom * 1.06); size = (round(w * k / 2) * 2, round(h * k / 2) * 2)
            start, speed = s.get("start", 0), s.get("speed", 1); need = (self.f1 - self.f0) / self.fps * speed
            if start >= dur: raise SystemExit(f"klip '{self.key}': start {start} melewati panjang klip ({dur:.1f} dtk)")
            sig = hashlib.sha1(json.dumps([self.path, os.path.getmtime(self.path), start, speed, round(need, 3), self.fps, size]).encode()).hexdigest()[:14]
            d = os.path.join(cache, f"{self.key}-{sig}")
            if not os.path.exists(os.path.join(d, "ok")):
                os.makedirs(d, exist_ok=True); vf = []
                if trc in ("arib-std-b67", "smpte2084"):  # HDR iPhone -> SDR
                    vf += ["zscale=t=linear:npl=100", "format=gbrpf32le", "zscale=p=bt709", "tonemap=hable:desat=0", "zscale=t=bt709:m=bt709:r=tv"]
                vf += [f"setpts=(PTS-STARTPTS)/{speed}", f"fps={self.fps}", f"scale={size[0]}:{size[1]}:flags=lanczos", "format=yuvj444p"]
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(start), "-t", f"{need + .2:.3f}", "-i", self.path, "-an", "-vf", ",".join(vf), "-q:v", "1",
                                os.path.join(d, "%05d.jpg")], check=True)
                open(os.path.join(d, "ok"), "w").close()
            self.files = sorted(glob.glob(os.path.join(d, "*.jpg")))
            if not self.files: raise SystemExit(f"klip '{self.key}': tidak ada frame yang terbaca")
            self.ref = self._read(0); self.fix = self._lock(os.path.join(d, "kunci.npy")) if s.get("lock", True) else None
        else:
            im = np.asarray(ImageOps.exif_transpose(Image.open(self.path)).convert("RGB")); h, w = im.shape[:2]; k = min(1, max(self.W / w, self.H / h) * zoom * 1.3)
            self.ref = cv2.resize(im, (round(w * k), round(h * k)), interpolation=cv2.INTER_AREA) if k < 1 else im; self.files, self.fix = None, None
        self.h, self.w = self.ref.shape[:2]
        self.masks = MaskSet(self.ref, s.get("masks"), self.root, cache, [self.key, os.path.getmtime(self.path), s.get("start", 0), self.w, self.h])
        self.push = s.get("push", 0 if self.video else .03)
        if not hasattr(self, "M"): self.place()

    # ---- letak di layar ----
    def place(self, anchor=None):
        """M: piksel frame asli -> layar. anchor = (titik asli 0..1, titik layar px, skala) dari jurus 'anchor'."""
        c = self.spec.get("crop", {}); W, H, w, h = self.W, self.H, self.w, self.h; cover = max(W / w, H / h); m = 1 + (self.margin if self.fix is not None else 0)
        if anchor:
            (px, py), (ax, ay), s = anchor; px, py = px * w, py * h
            s = max(s, cover, ax / px, ay / py, (W - ax) / max(1, w - px), (H - ay) / max(1, h - py)) * m
        else:
            s = cover * c.get("zoom", 1) * m; px, py = np.array(c.get("center", [.5, .5])) * [w, h]; ax, ay = np.array(c.get("at", [.5, .5])) * [W, H]
        tx, ty = ax - s * px, ay - s * py
        if not c.get("free"): tx, ty = min(0, max(tx, W - s * w)), min(0, max(ty, H - s * h))
        self.M = np.float32([[s, 0, tx], [0, s, ty]]); self.scale = s; self._mat, self._last, self.grade = {}, (None, None), None

    def cam(self, fr):
        z = 1 + self.push * np.clip((fr - self.f0) / (self.f1 - self.f0), 0, 1); return np.float32([[z, 0, self.W / 2 * (1 - z)], [0, z, self.H / 2 * (1 - z)]])

    def point(self, xy, fr):
        """titik foto 0..1 -> piksel layar pada frame fr"""
        p = self.M @ np.float32([xy[0] * self.w, xy[1] * self.h, 1]); return self.cam(fr) @ np.float32([p[0], p[1], 1])

    # ---- gambar ----
    def _read(self, i): return cv2.imread(self.files[i])[..., ::-1]

    def raw(self, fr):
        """frame ter-crop tanpa grade"""
        M = np.vstack([self.M, [0, 0, 1]]); src = self.ref
        if self.files:
            n = len(self.files); i = max(0, fr - self.f0) % max(1, 2 * n - 2); i = i if i < n else 2 * n - 2 - i  # klip kurang panjang: maju-mundur
            src = self._read(i)
            if self.fix is not None: M = M @ np.vstack([self.fix[i], [0, 0, 1]])
        M = (np.vstack([self.cam(fr), [0, 0, 1]]) @ M)[:2].astype(np.float32)
        if self.scale < .75: src = cv2.GaussianBlur(src, (0, 0), .4 / self.scale)
        return cv2.warpAffine(src, M, (self.W, self.H), flags=cv2.INTER_CUBIC if self.scale > 1 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32) / 255

    def base(self, fr):
        if self._last[0] != fr:
            if self.grade is None: self.grade = warna.fit(self.raw(self.f0), self.spec.get("grade", "auto"))
            self._last = (fr, warna.apply(self.raw(fr), self.grade))
        return self._last[1]

    def matte(self, mask, fr):
        k = json.dumps(mask, sort_keys=True); live = self.push != 0
        if k not in self._mat: self._mat[k] = np.clip(cv2.warpAffine(self.masks.get(mask), self.M, (self.W, self.H), flags=cv2.INTER_CUBIC if self.scale > 1 else cv2.INTER_AREA), 0, 1)
        return np.clip(cv2.warpAffine(self._mat[k], self.cam(fr), (self.W, self.H), flags=cv2.INTER_LINEAR), 0, 1) if live else self._mat[k]

    def bbox(self, mask):
        """kotak masker di frame asli, piksel"""
        ys, xs = np.where(self.masks.get(mask) > .5)
        if not len(xs): raise SystemExit(f"masker {mask} di klip '{self.key}' kosong")
        return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

    # ---- kunci kamera: klip genggam dibuat diam terhadap frame pertama, supaya masker tetap menempel ----
    def _lock(self, p):
        if os.path.exists(p): A = np.load(p)
        else:
            sm = 640 / max(self.ref.shape[:2]); g = lambda im: cv2.resize(cv2.cvtColor(im, cv2.COLOR_RGB2GRAY), None, fx=sm, fy=sm, interpolation=cv2.INTER_AREA)
            r = g(self.ref); p0 = cv2.goodFeaturesToTrack(r, 500, .01, 8); T = np.float32([[1, 0, 0], [0, 1, 0]]); A = []
            for i in range(len(self.files)):
                if i and p0 is not None and len(p0) > 12:
                    guess = cv2.transform(p0, cv2.invertAffineTransform(T)).astype(np.float32)
                    p1, st, _ = cv2.calcOpticalFlowPyrLK(r, g(self._read(i)), p0, guess, winSize=(25, 25), maxLevel=3, flags=cv2.OPTFLOW_USE_INITIAL_FLOW); ok = st.ravel() == 1
                    if ok.sum() > 12:
                        t, inl = cv2.estimateAffinePartial2D(p1[ok], p0[ok], ransacReprojThreshold=1.5)
                        if t is not None and inl.sum() > .3 * ok.sum(): T = t.astype(np.float32)
                a = T.copy(); a[:, 2] /= sm; A.append(a)
            A = np.array(A); np.save(p, A)
        h, w = self.ref.shape[:2]; q = np.float32([[0, 0], [w, 0], [0, h], [w, h]]).reshape(-1, 1, 2); d = max(np.abs((cv2.transform(q, a) - q) / [w, h]).max() for a in A); self.margin = 2 * d
        if d > .06: print(f"klip '{self.key}': kamera bergeser {d:.0%}, terlalu jauh untuk dikunci; pilih bagian lain ('start') atau klip lebih diam", file=sys.stderr); self.margin = 0; return None
        if d < .0015: self.margin = 0; return None
        return A
