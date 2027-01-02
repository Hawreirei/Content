"""Klip: video/foto → frame siap pakai (terpotong seukuran layar, laju bisa berubah) + masker orang, tangan, benda.

Semua waktu dalam detik sejak adegan pertama yang memakai klip itu; semua koordinat 0..1 terhadap LAYAR (sesudah crop).
"""
import hashlib, json, os, subprocess, sys
import cv2
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../masking-style/engine"))
import masks  # noqa: E402  SAM, benda utama, poligon, warna: dipakai bersama gaya Masking Beat

MODELS = masks.MODELS
FOTO = (".jpg", ".jpeg", ".png", ".webp", ".heic")


def info(p):
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_streams", "-show_format", "-of", "json", p], capture_output=True, check=True).stdout)
    s = j["streams"][0]; w, h = s["width"], s["height"]
    r = next((int(float(d["rotation"])) for d in s.get("side_data_list", []) if "rotation" in d), 0)
    a, b = map(int, s["avg_frame_rate"].split("/")); d = float(s.get("duration") or j["format"].get("duration") or 0)
    return dict(w=h if r % 180 else w, h=w if r % 180 else h, fps=a / b if b else 30., dur=d, trc=s.get("color_transfer", ""))


class Klip:
    def __init__(k, akar, nama, spec, W, H, fps, bpm):
        k.akar, k.nama, k.W, k.H, k.fps, k.bpm = akar, nama, W, H, fps, bpm
        k.s = {"file": spec} if isinstance(spec, str) else dict(spec)
        k.path = os.path.join(akar, k.s["file"])
        if not os.path.exists(k.path): raise SystemExit(f"klip '{nama}': {k.path} tidak ada")
        k.foto = k.path.lower().endswith(FOTO); k.mulai = k.s.get("mulai", 0.); k.masker = k.s.get("masker", {})
        k.lupakan(); k._kurva = None; k._still = {}; k._set = {}; k._quad = None
        key = [os.path.getmtime(k.path), k.path, k.mulai, k.s.get("crop"), W, H]
        k.kunci = hashlib.sha1(json.dumps(key).encode()).hexdigest()[:14]; k.cache = os.path.join(akar, ".cache", k.kunci)

    def lupakan(k):
        if getattr(k, "pipa", None): k.pipa.kill(); k.pipa.wait()
        k.buf, k.pipa, k.habis, k._rvm, k._warna = [], None, False, None, getattr(k, "_warna", None)

    # ---- frame ----------------------------------------------------------
    def _foto(k):
        if k.path.lower().endswith(".heic"):
            from pillow_heif import register_heif_opener; register_heif_opener()
        from PIL import Image, ImageOps
        return cv2.cvtColor(np.array(ImageOps.exif_transpose(Image.open(k.path)).convert("RGB")), cv2.COLOR_RGB2BGR)

    def asli(k): return k._foto().shape[1::-1]

    def _buka(k):
        c = k.s.get("crop", {}); z = c.get("zoom", 1.); cx, cy = c.get("center", (.5, .5))
        if k.foto: im = k._foto(); w, h = im.shape[1], im.shape[0]
        else: k.i = info(k.path); w, h = k.i["w"], k.i["h"]
        cw = min(w, h * k.W / k.H) / z; ch = cw * k.H / k.W; x = min(max(cx * w - cw / 2, 0), w - cw); y = min(max(cy * h - ch / 2, 0), h - ch)
        if k.foto:
            M = np.float32([[k.W / cw, 0, -x * k.W / cw], [0, k.W / cw, -y * k.W / cw]])
            if cw > k.W * 1.5: im = cv2.GaussianBlur(im, (0, 0), cw / k.W / 2.5)
            k.buf = [cv2.warpAffine(im, M, (k.W, k.H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)]; k.habis = True; k.sfps = k.fps; return
        k.sfps = k.i["fps"]; vf = f"crop={int(cw)}:{int(ch)}:{int(x)}:{int(y)},scale={k.W}:{k.H}:flags=lanczos,format=bgr24"
        k.pipa = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{k.mulai:.4f}", "-i", k.path, "-an", "-vf", vf, "-f", "rawvideo", "-"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, bufsize=k.W * k.H * 3)

    def mentah(k, i):
        """frame sumber ke-i sesudah `mulai`; lewat akhir klip = frame terakhir ditahan."""
        if not k.buf and not k.pipa: k._buka()
        n = k.W * k.H * 3
        while len(k.buf) <= i and not k.habis:
            b = k.pipa.stdout.read(n)
            if len(b) < n: k.habis = True; break
            k.buf.append(np.frombuffer(b, np.uint8).reshape(k.H, k.W, 3))
        if not k.buf: raise SystemExit(f"klip '{k.nama}': tidak ada frame sesudah detik {k.mulai}")
        return k.buf[min(max(i, 0), len(k.buf) - 1)]

    def posisi(k, t):
        """detik tayang → detik sumber. laju: angka, atau [[beat, laju], ...] (diinterpolasi)."""
        L = k.s.get("laju", 1.)
        if not isinstance(L, list): return t * L, L
        if k._kurva is None:
            x = np.arange(0, 60, 1 / 240); v = np.interp(x * k.bpm / 60, [a for a, _ in L], [b for _, b in L]); k._kurva = (x, np.r_[0, np.cumsum(v)[:-1] / 240], v)
        x, p, v = k._kurva; return float(np.interp(t, x, p)), float(np.interp(t, x, v))

    def indeks(k, t):
        p, _ = k.posisi(max(0, t)); k.mentah(0); return int(p * k.sfps + 1e-6)

    def frame(k, t, warna=True):
        p, v = k.posisi(max(0, t)); k.mentah(0); i = int(p * k.sfps + 1e-6); n = int(min(9, max(1, abs(v) * k.sfps / k.fps * .75)))
        if k.s.get("halus") and v < .95 and not k.foto: im = k._antara(i, p * k.sfps - i)
        else: im = k.mentah(i) if n < 2 or k.foto else np.mean([k.mentah(i + j).astype(np.float32) for j in range(n)], 0).astype(np.uint8)  # laju tinggi → kabur gerak
        return k.warnai(im) if warna else im

    def _antara(k, i, u):
        """gerak lambat halus: frame di antara dua frame sumber, dari aliran optiknya"""
        a, b = k.mentah(i), k.mentah(i + 1)
        if u < .04 or a is b: return a
        s = 480 / max(k.W, k.H); q = [cv2.cvtColor(cv2.resize(x, None, fx=s, fy=s, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY) for x in (a, b)]
        if getattr(k, "_dis", None) is None: k._dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); k._al = (None, None)
        if k._al[0] != i: k._al = (i, [cv2.resize(k._dis.calc(x, y, None), (k.W, k.H)) / s for x, y in (q, q[::-1])])
        X, Y = np.meshgrid(np.arange(k.W, dtype=np.float32), np.arange(k.H, dtype=np.float32)); A, B = k._al[1]
        o = [cv2.remap(x, X - f[..., 0] * w, Y - f[..., 1] * w, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) for x, f, w in ((a, A, u), (b, B, 1 - u))]
        return cv2.addWeighted(o[0], 1 - u, o[1], u, 0)

    def warnai(k, im):
        """Kontras tegas + warna segar seperti referensi (p5 ±.05, p95 ±.90), dihitung sekali per klip agar tidak berdenyut."""
        g = k.s.get("warna", .8)
        if not g: return im
        if k._warna is None:
            L = cv2.cvtColor(cv2.resize(k.mentah(0), (320, 180)), cv2.COLOR_BGR2GRAY) / 255.; lo, hi = np.percentile(L, (4, 96))
            lo, hi = min(lo, .16) * .75, max(hi, .72) ; x = np.linspace(0, 1, 256); y = np.clip((x - lo * g) / (hi + (1 - hi) * (1 - .55 * g) - lo * g), 0, 1)
            y = y ** (1 / k.s.get("terang", 1)); y = y * (1 - .28 * g) + (.5 - .5 * np.cos(np.pi * y)) * .28 * g; k._warna = (np.clip(y, 0, 1) * 255 + .5).astype(np.uint8)
        o = cv2.LUT(im, k._warna); kecil = cv2.resize(o, (k.W // 8, k.H // 8), interpolation=cv2.INTER_AREA)
        lo = cv2.resize(cv2.GaussianBlur(kecil, (0, 0), k.H / 8 / 45), (k.W, k.H)); o = cv2.addWeighted(o, 1 + .16 * g, lo, -.16 * g, 0)
        h = cv2.cvtColor(o, cv2.COLOR_BGR2HSV); s = h[..., 1].astype(np.float32) / 255; h[..., 1] = (np.clip(s * (1 + .30 * g * (1 - s)), 0, 1) * 255).astype(np.uint8)
        return cv2.cvtColor(h, cv2.COLOR_HSV2BGR)

    # ---- masker ---------------------------------------------------------
    def orang(k, t):
        """alpha orang (Robust Video Matting, berurutan, disimpan di .cache). Orang lain di latar dibuang: hanya bagian terbesar."""
        i = min(k.indeks(t), len(k.buf) - 1 if k.habis else 10 ** 9); k.mentah(i); i = min(i, len(k.buf) - 1)
        p = os.path.join(k.cache, f"o{i:05d}.png")
        if not os.path.exists(p):
            import onnxruntime as ort
            os.makedirs(k.cache, exist_ok=True); s = masks._session("rvm_mobilenetv3_fp32.onnx"); r = [np.zeros((1, 1, 1, 1), np.float32)] * 4; d = np.array([min(1, 460 / min(k.W, k.H))], np.float32)
            j0 = i if k.foto else 0
            for j in [j0] * 5 + list(range(j0 + 1, i + 1)) if k._rvm is None or k._rvm[0] > i else range(k._rvm[0] + 1, i + 1):
                if k._rvm is not None and k._rvm[0] <= i: r = k._rvm[1]
                x = cv2.cvtColor(k.mentah(j), cv2.COLOR_BGR2RGB).astype(np.float32).transpose(2, 0, 1)[None] / 255
                _, a, *r = s.run(None, {"src": x, "r1i": r[0], "r2i": r[1], "r3i": r[2], "r4i": r[3], "downsample_ratio": d})
                k._rvm = (j, r); masks.put(os.path.join(k.cache, f"o{j:05d}.png"), (np.clip((a[0, 0] - .06) / .86, 0, 1) * 255).astype(np.uint8))
        a = cv2.imread(p, 0)
        if k.s.get("utama", True):
            n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate((a > 60).astype(np.uint8), np.ones((9, 9))))
            if n > 2: a = np.where(cv2.dilate((lab == 1 + st[1:, 4].argmax()).astype(np.uint8), np.ones((9, 9))) > 0, a, 0).astype(np.uint8)
        return a.astype(np.float32) / 255

    def _langit(k, i, batas, luma=None):
        """alpha semua yang ada DI DEPAN langit (pohon, tiang, gedung, kabel); batas = garis cakrawala, di bawahnya bukan langit. luma [gelap, terang] = langit senja/mendung yang tidak biru"""
        im = k.mentah(i).astype(np.float32); b, gr, r = cv2.split(im); lo = lambda x, a, c: np.clip((x - a) / (c - a), 0, 1)
        s = lo(gr, *luma) if luma else lo(b, 150, 185) * lo(b - r, -14, -4) * lo(gr, 110, 140); y = np.arange(k.H)[:, None] / k.H; s = s * lo(-y, -batas, -batas + .02)
        n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx((s > .5).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((k.H // 200 * 2 + 1,) * 2)))
        ok = np.r_[False, (st[1:, 4] > k.W * k.H * .004) & (st[1:, 1] < k.H * .08)]; return 1 - s * cv2.dilate(ok[lab].astype(np.float32), np.ones((5, 5)))

    def gerak(k, a, i, i0):
        """matriks 2x3 gerak kamera di sekitar masker `a` (dari frame i0) sampai frame i, dilacak frame demi frame"""
        key = hashlib.sha1(a.tobytes()).hexdigest()[:12]; J = k.__dict__.setdefault("_jalur", {}); p = os.path.join(k.cache, f"g{i0}-{key}.npy")
        if key not in J: J[key] = list(np.load(p)) if os.path.exists(p) else [np.eye(3)]
        L = J[key]; n0 = len(L); s = 540 / k.W; ab = lambda j: cv2.cvtColor(cv2.resize(k.mentah(j), None, fx=s, fy=s, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
        while len(L) <= i - i0:
            j = i0 + len(L); x, y = ab(j - 1), ab(j); m = cv2.warpAffine(cv2.dilate(cv2.resize(a, x.shape[::-1]), np.ones((41, 41))), (np.diag([s, s, 1]) @ L[-1] @ np.diag([1 / s, 1 / s, 1]))[:2], x.shape[::-1])
            q = cv2.goodFeaturesToTrack(x, 300, .01, 5, mask=(m > .2).astype(np.uint8)); M = None
            if q is not None and len(q) > 7:
                r, ok, _ = cv2.calcOpticalFlowPyrLK(x, y, q, None, winSize=(31, 31), maxLevel=4); ok = ok.ravel() > 0
                if ok.sum() > 7: M, _ = cv2.estimateAffinePartial2D(q[ok], r[ok], ransacReprojThreshold=1.5)
            M = np.eye(3) if M is None else np.vstack([M, [0, 0, 1]]); L.append(np.diag([1 / s, 1 / s, 1]) @ M @ np.diag([s, s, 1]) @ L[-1])
        if len(L) > n0: os.makedirs(k.cache, exist_ok=True); np.save(p, np.array(L))
        return L[max(0, i - i0)][:2]

    def alpha(k, m, t=0.):
        """m: "orang", nama di `masker`, atau spec masking-style ({"sam":…}, {"poly":…}, {"auto":"subject"}); null = seluruh layar."""
        if m is None: return np.ones((k.H, k.W), np.float32)
        if m == "orang": return k.orang(t)
        sp = k.masker.get(m, m) if isinstance(m, str) else m
        if isinstance(sp, str): return k.alpha(sp, t)
        sp = dict(sp); k.mentah(0)
        if "langit" in sp: i = k.indeks(t); k.mentah(i); return k._langit(min(i, len(k.buf) - 1), sp["langit"], sp.get("luma"))
        if sp.pop("ikut", False):  # kamera digenggam: masker satu frame, digeser mengikuti kamera
            i0 = int(sp.get("pada", 0) * k.sfps); i = k.indeks(t); k.mentah(i); a = k.alpha(sp, 0); return cv2.warpAffine(a, k.gerak(a, min(i, len(k.buf) - 1), i0), (k.W, k.H))
        hidup = sp.pop("hidup", False); i = k.indeks(t) if hidup else int(sp.pop("pada", 0) * getattr(k, "sfps", k.fps)); k.mentah(i); i = min(i, len(k.buf) - 1)
        kk = (i, json.dumps(sp, sort_keys=True))
        if kk not in k._still:
            if len(k._still) > 6: k._still.pop(next(iter(k._still)))
            if i not in k._set:  # satu embedding SAM per frame, dipakai semua masker di frame itu
                lain = {a: b for a, b in k.masker.items() if isinstance(b, dict) and "hidup" not in b and "pada" not in b}
                k._set = {i: masks.MaskSet(cv2.cvtColor(k.mentah(i), cv2.COLOR_BGR2RGB), lain, k.akar, k.cache, [k.nama, k.kunci, i])}
            k._still[kk] = k._set[i].get(sp)
        return k._still[kk]

    def tangan(k, t, titik=None):
        """4 sudut bingkai jari (telunjuk kiri, telunjuk kanan, jempol kanan, jempol kiri) dalam piksel; None bila belum ada.
        titik: [[detik, [[x,y]×4]], …] untuk menggantikan deteksi otomatis."""
        if titik:
            T = [a for a, _ in titik]; Q = np.array([q for _, q in titik], np.float32) * [k.W, k.H]
            return np.stack([[np.interp(t, T, Q[:, a, b]) for b in (0, 1)] for a in range(4)]).astype(np.float32) if t >= T[0] else None
        if k._quad is None: k._quad = k._lacak()
        i = k.indeks(t); q = k._quad; return None if i >= len(q) and not len(q) else (q[min(i, len(q) - 1)] if np.isfinite(q[min(i, len(q) - 1)]).all() else None)

    def _lacak(k):
        satu = bool(k.s.get("jepit")); p = os.path.join(k.cache, "jepit.npy" if satu else "tangan.npy")
        if os.path.exists(p): return np.load(p) * np.float32([k.W, k.H])
        import mediapipe as mp
        from mediapipe.tasks.python import BaseOptions, vision
        o = vision.HandLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.path.join(MODELS, "hand_landmarker.task")), num_hands=1 if satu else 2, running_mode=vision.RunningMode.VIDEO,
                                         min_hand_detection_confidence=.3, min_tracking_confidence=.3, min_hand_presence_confidence=.3)
        Q = []; k.mentah(0); n = int(12 * k.sfps); s = 960 / max(k.W, k.H)
        with vision.HandLandmarker.create_from_options(o) as d:
            for i in range(n):
                k.mentah(i)
                if i >= len(k.buf): break
                im = cv2.cvtColor(cv2.resize(k.buf[i], None, fx=s, fy=s, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB)
                h = sorted([[(a.x, a.y) for a in q] for q in d.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=im), int(i * 1000 / k.sfps)).hand_landmarks], key=lambda q: q[9][0])
                if satu: Q.append([h[0][6], h[0][8], h[0][4], h[0][3]] if h else [[np.nan] * 2] * 4)  # celah telunjuk-jempol satu tangan
                else: Q.append([h[0][8], h[1][8], h[1][4], h[0][4]] if len(h) == 2 else [[np.nan] * 2] * 4)
        Q = np.array(Q, np.float32); ok = np.isfinite(Q).all((1, 2)); x = np.arange(len(Q))
        if ok.sum() < 5: raise SystemExit(f"klip '{k.nama}': kedua tangan tidak terdeteksi; isi `titik` di adegan itu")
        a, b = x[ok][0], x[ok][-1]
        for i in range(4):
            for j in range(2):
                v = np.interp(x, x[ok], Q[ok, i, j]); v = np.array([np.median(v[max(0, m - 1):m + 2]) for m in x]); Q[:, i, j] = np.convolve(np.pad(v, 1, "edge"), [.2, .6, .2], "valid")
        Q[:a] = np.nan; Q = Q[:b + 1]; os.makedirs(k.cache, exist_ok=True); np.save(p, Q); return Q * np.float32([k.W, k.H])
