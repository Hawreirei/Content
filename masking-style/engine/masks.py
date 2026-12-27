"""Masker: dari spesifikasi JSON menjadi alpha float32 0..1 seukuran foto asli.

Semua koordinat ternormalisasi 0..1 terhadap FOTO ASLI (bukan layar), jadi
mengubah crop tidak merusak masker.

  {"poly": [[x,y],...]}                         bentuk lurus: kaca, layar, papan
  {"box": [x0,y0,x1,y1]}                        persegi
  {"sam": {"box": [...], "points": [[x,y,1],[x,y,0]]}}   benda apa pun (1 = ambil, 0 = buang)
  {"auto": "subject"}                           benda utama, tanpa petunjuk
  {"color": "#ff2010", "tol": 0.25}             kunci warna: kabel, neon
  {"luma": [lo, hi]}                            kunci terang: lampu, jendela menyala
  {"spots": 0.12}                               titik terang kecil: lampu kota, jendela malam (nilai = beda terang dari sekitarnya)
  {"file": "masks/x.png"}
  {"any": [a,b]}  {"all": [a,b]}  {"minus": [a,b]}  {"not": a}     gabungan; string = nama masker lain
Tambahan di spec mana pun: "grow": px, "feather": px, "refine": true (tepi ikut foto),
"keep": 1 (hanya n bagian terbesar), "close": px (sambung celah), "fill": true (tutup lubang).
"""
import hashlib, json, os, threading
import cv2
import numpy as np

MODELS = os.environ.get("MASKING_MODELS", os.path.expanduser("~/.cache/masking-style"))
_sess, _lock = {}, threading.Lock()


def _session(name):
    with _lock:
        if name in _sess: return _sess[name]
        import onnxruntime as ort
        p = os.path.join(MODELS, name)
        if not os.path.exists(p):
            raise SystemExit(f"model {name} belum ada: jalankan masking-style/tools/setup.sh")
        o = ort.SessionOptions(); o.enable_cpu_mem_arena = o.enable_mem_pattern = False  # tanpa ini memori tertahan ±8 GB
        _sess[name] = ort.InferenceSession(p, o, providers=["CPUExecutionProvider"])
        return _sess[name]


class Sam:
    """Satu embedding per foto; petunjuk berikutnya murah."""

    def __init__(self, rgb8):
        self.h, self.w = rgb8.shape[:2]
        self.s = 1024 / max(self.h, self.w)
        size = (round(self.w * self.s), round(self.h * self.s))
        im = np.zeros((1024, 1024, 3), np.float32)
        im[:size[1], :size[0]] = cv2.resize(rgb8, size, interpolation=cv2.INTER_AREA)
        self.size = size
        self.emb = _session("sam_vit_b_01ec64.encoder.quant.onnx").run(None, {"input_image": im})[0]

    def __call__(self, spec):
        pts, lab = [], []
        for x, y, k in spec.get("points", []):
            pts.append([x * self.w, y * self.h]); lab.append(k)
        if "box" in spec:
            x0, y0, x1, y1 = spec["box"]
            pts += [[x0 * self.w, y0 * self.h], [x1 * self.w, y1 * self.h]]; lab += [2, 3]
        else:
            pts.append([0, 0]); lab.append(-1)
        dec = _session("sam_vit_b_01ec64.decoder.quant.onnx")
        low, has = np.zeros((1, 1, 256, 256), np.float32), 0.0
        for _ in range(2):  # putaran kedua memperhalus hasil pertama
            _m, _iou, low = dec.run(None, {
                "image_embeddings": self.emb,
                "point_coords": (np.array(pts, np.float32) * self.s)[None],
                "point_labels": np.array(lab, np.float32)[None],
                "mask_input": low, "has_mask_input": np.array([has], np.float32),
                "orig_im_size": np.array([1024, 1024], np.float32)})
            has = 1.0
        # pakai logit 256x256: keluaran 'masks' model ini dikunci ke tinggi 684 (melar 1,5x)
        m = cv2.resize(low[0, 0], (1024, 1024), interpolation=cv2.INTER_CUBIC)[:self.size[1], :self.size[0]]
        m = cv2.resize(m, (self.w, self.h), interpolation=cv2.INTER_CUBIC)
        return (1 / (1 + np.exp(-np.clip(m, -30, 30)))).astype(np.float32)


def subject(rgb8):
    im = cv2.resize(rgb8, (1024, 1024), interpolation=cv2.INTER_AREA).astype(np.float32) / 255 - .5
    o = _session("isnet-general-use.onnx").run(["output_image"], {"input_image": im.transpose(2, 0, 1)[None]})[0][0, 0]
    o = (o - o.min()) / (np.ptp(o) + 1e-6); o = np.clip((o - .5) * 4 + .5, 0, 1)  # tidak ada potongan tembus pandang
    return cv2.resize(o, (rgb8.shape[1], rgb8.shape[0]), interpolation=cv2.INTER_LINEAR)


def portrait(rgb8, box):
    """Orang saja, tepi halus sampai jari dan bingkai kacamata (BiRefNet, 973 MB, ±17 dtk x 2, memori 8 GB: jangan paralel).
    box = kotak piksel (x0, y0, x1, y1) di sekitar orang. Dua lintasan: badan utuh + persegi atas yang lebih rinci."""
    x0, y0, x1, y1 = box; H, W = rgb8.shape[:2]; x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
    s = _session("BiRefNet-portrait-epoch_150.onnx"); n = s.get_inputs()[0].name
    def run(im):
        x = (cv2.resize(im, (1024, 1024), interpolation=cv2.INTER_AREA).astype(np.float32) / 255 - [.485, .456, .406]) / [.229, .224, .225]
        o = s.run(None, {n: x.transpose(2, 0, 1)[None].astype(np.float32)})[-1][0, 0]
        if o.min() < -.01 or o.max() > 1.01: o = 1 / (1 + np.exp(-o))
        return cv2.resize(o, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_CUBIC).clip(0, 1)
    m = np.zeros((H, W), np.float32); m[y0:y1, x0:x1] = run(rgb8[y0:y1, x0:x1]); e = y0 + x1 - x0
    if e < y1 - 160:
        t = np.zeros_like(m); t[y0:e, x0:x1] = run(rgb8[y0:e, x0:x1]); r = np.clip((e - 60 - np.arange(H)) / 160, 0, 1)[:, None].astype(np.float32); m = t * r + m * (1 - r)
    return m


def guided(guide, m, r, eps=1e-4):
    b = lambda x: cv2.blur(x, (2 * r + 1, 2 * r + 1))
    mg, mm = b(guide), b(m)
    a = (b(guide * m) - mg * mm) / (b(guide * guide) - mg * mg + eps)
    return np.clip(b(a) * guide + b(mm - a * mg), 0, 1)


def hexrgb(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255


def put(p, im):
    """Tulis cache secara atomik: beberapa render boleh jalan bersamaan."""
    t = f"{p[:-4]}.{os.getpid()}.{threading.get_ident()}.png"; cv2.imwrite(t, im); os.replace(t, p)


class MaskSet:
    def __init__(self, rgb8, specs, root, cache, key):
        self.rgb8, self.specs, self.root, self.cache, self.key = rgb8, specs or {}, root, cache, key
        self._sam, self._mem = None, {}

    def _digest(self, spec, trail=()):
        def expand(s):
            if isinstance(s, str):
                if s in trail: raise SystemExit(f"masker '{s}' menunjuk dirinya sendiri")
                if s not in self.specs: raise SystemExit(f"masker '{s}' tidak ada di foto {self.key[0]}")
                return self._digest(self.specs[s], trail + (s,))
            if isinstance(s, dict):
                d = {k: ([expand(v) for v in s[k]] if k in ("any", "all", "minus") else
                         expand(s[k]) if k == "not" else s[k]) for k in s}
                if "file" in s: d["mtime"] = os.path.getmtime(os.path.join(self.root, s["file"]))
                return d
            return s
        return hashlib.sha1(json.dumps([self.key, expand(spec)], sort_keys=True).encode()).hexdigest()[:16]

    def get(self, spec):
        k = self._digest(spec)
        if k not in self._mem:
            p = os.path.join(self.cache, k + ".png")
            if os.path.exists(p):
                self._mem[k] = cv2.imread(p, 0).astype(np.float32) / 255
            else:
                m = self._make(self.specs[spec] if isinstance(spec, str) else spec)
                os.makedirs(self.cache, exist_ok=True)
                put(p, (m * 255 + .5).astype(np.uint8))
                self._mem[k] = m
        return self._mem[k]

    def _make(self, s):
        if isinstance(s, str): return self.get(s)
        h, w = self.rgb8.shape[:2]
        refine = s.get("refine", "sam" in s or s.get("auto") is not None)
        if "poly" in s or "box" in s:
            p = s.get("poly") or [[s["box"][0], s["box"][1]], [s["box"][2], s["box"][1]],
                                  [s["box"][2], s["box"][3]], [s["box"][0], s["box"][3]]]
            m = np.zeros((h, w), np.uint8)
            cv2.fillPoly(m, [np.round(np.array(p) * [w, h] * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
            m = m.astype(np.float32) / 255
        elif "sam" in s:
            self._sam = self._sam or Sam(self.rgb8)
            m = self._sam(s["sam"])
        elif "auto" in s: m = subject(self.rgb8)
        elif "color" in s:
            lab = cv2.cvtColor(self.rgb8.astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
            c = cv2.cvtColor(hexrgb(s["color"])[None, None], cv2.COLOR_RGB2LAB)[0, 0]
            d = np.linalg.norm((lab - c) * [.5, 1, 1], axis=2) / 100
            t = s.get("tol", .25)
            m = np.clip((t - d) / (t * .35) + .5, 0, 1).astype(np.float32)
        elif "luma" in s:
            L = cv2.cvtColor(self.rgb8, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255
            lo, hi = s["luma"]
            m = np.clip((L - lo) / .06 + .5, 0, 1) * np.clip((hi - L) / .06 + .5, 0, 1)
        elif "spots" in s:
            L = cv2.cvtColor(self.rgb8, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255; r = max(5, max(h, w) // 90) | 1
            m = np.clip((L - cv2.morphologyEx(L, cv2.MORPH_OPEN, np.ones((r, r))) - s["spots"]) / .06 + .5, 0, 1)
        elif "file" in s:
            m = cv2.imread(os.path.join(self.root, s["file"]), 0)
            m = cv2.resize(m, (w, h)).astype(np.float32) / 255
        elif "any" in s: m = np.maximum.reduce([self._make(a) for a in s["any"]])
        elif "all" in s: m = np.minimum.reduce([self._make(a) for a in s["all"]])
        elif "minus" in s: m = self._make(s["minus"][0]) * (1 - np.maximum.reduce([self._make(a) for a in s["minus"][1:]]))
        elif "not" in s: m = 1 - self._make(s["not"])
        else: raise SystemExit(f"spec masker tidak dikenal: {s}")

        if s.get("keep"):
            n, lab, st, _ = cv2.connectedComponentsWithStats((m > .5).astype(np.uint8))
            top = 1 + np.argsort(-st[1:, 4])[:s["keep"]]
            m = m * cv2.dilate(np.isin(lab, top).astype(np.float32), np.ones((5, 5)))
        if s.get("close"):
            r = s["close"]; b = cv2.copyMakeBorder(m.astype(np.float32), r, r, r, r, cv2.BORDER_REPLICATE)
            b = cv2.morphologyEx(b, cv2.MORPH_CLOSE, np.ones((2 * r + 1,) * 2)); m = b[r:-r, r:-r]
        if s.get("fill"):
            cs, _ = cv2.findContours((m > .5).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
            f = np.zeros((h, w), np.uint8); cv2.drawContours(f, cs, -1, 1, -1); m = np.maximum(m, f)
        if refine:
            g = cv2.cvtColor(self.rgb8, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255
            m = guided(g, m.astype(np.float32), max(2, round(max(h, w) / 500)))
            m = np.clip((m - .5) / .5 + .5, 0, 1)  # tepi tetap tegas seperti potongan gunting
        if s.get("grow"):
            r = abs(s["grow"]); k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2)
            m = (cv2.dilate if s["grow"] > 0 else cv2.erode)(m, k)
        if s.get("feather"): m = cv2.GaussianBlur(m, (0, 0), s["feather"])
        return m.astype(np.float32)
