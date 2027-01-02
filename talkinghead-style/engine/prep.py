"""Rekaman bicara -> latar bergradasi (jpg) + potongan orang (webp transparan), 30 fps.

  python3 prep.py <rekaman.mp4> <folder kerja> [--dari N --sampai N] [--utas 2]
Hasil: kerja/bg/0000.jpg, kerja/fg/0000.webp, kerja/v30.mp4. Model RVM diunduh sekali (107 MB).
"""
import argparse, os, subprocess, urllib.request
import cv2, numpy as np, onnxruntime as ort

p = argparse.ArgumentParser(); p.add_argument("video"); p.add_argument("kerja")
p.add_argument("--dari", type=int, default=0); p.add_argument("--sampai", type=int, default=10**9); p.add_argument("--utas", type=int, default=4)
p.add_argument("--matte", help="folder matte png yang sudah ada"); p.add_argument("--lompat", type=int, default=1)
a = p.parse_args(); K = a.kerja
for d in ("bg", "fg", "matte"): os.makedirs(f"{K}/{d}", exist_ok=True)
V = f"{K}/v30.mp4"
if not os.path.exists(V):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.video, "-an", "-vf", "fps=30,scale=720:-2", "-c:v", "libx264", "-qp", "0", "-preset", "ultrafast", V], check=True)
W = np.array([.114, .587, .299], "f4")
lerp = lambda x, xs, ys: np.interp(x, xs, ys).astype("f4")


def latar(f):
    """Ruangan jadi biru malam: terang asli dipetakan ke navy -> biru -> biru pucat, sedikit kabur."""
    g = cv2.GaussianBlur(f, (0, 0), 3.2).astype("f4") / 255; L = g @ W; q = [0, .25, .6, 1]
    duo = np.stack([lerp(L, q, [.10, .27, .56, .82]), lerp(L, q, [.024, .055, .17, .38]), lerp(L, q, [.022, .036, .085, .22])], -1)
    return np.clip((duo * .86 + g * .10) * 255, 0, 255).astype("u1")


def orang(f):
    """Orang tetap warna asli: kontras sedikit, bayangan dingin, sorot hangat."""
    x = f.astype("f4") / 255; L = (x @ W)[..., None]
    x = lerp(x, [0, .12, .5, .85, 1], [0, .09, .56, .92, 1])
    return np.clip((x + (1 - L) ** 3 * np.array([.030, .004, -.012], "f4") + L ** 2 * np.array([-.02, .004, .014], "f4")) * 255, 0, 255).astype("u1")


def bersihkan(f, m):
    """Warna tepi diambil dari piksel dalam terdekat supaya dinding putih tidak ikut menempel."""
    inti = cv2.erode((m > 242).astype("u1"), np.ones((3, 3), "u1"))
    jarak, lab = cv2.distanceTransformWithLabels(1 - inti, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(inti); peta = np.zeros((lab.max() + 1, 2), int); peta[lab[ys, xs]] = np.stack([ys, xs], 1)
    n = f[peta[lab][..., 0], peta[lab][..., 1]]; n = cv2.GaussianBlur(n, (0, 0), 1.6)
    return np.where((inti > 0)[..., None] | (jarak > 9)[..., None], f, n)


def saring(m):
    """Buang bercak lepas (engsel pintu, motif tirai): sisakan badan dan tangan yang cukup besar."""
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > 90).astype("u1")); 
    if n < 2: return m
    A = st[1:, 4]; ok = np.zeros(n, "u1"); ok[1:][(A == A.max()) | (A > 5000)] = 1
    z = cv2.dilate(ok[lab], cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))
    return (m * cv2.GaussianBlur(z.astype("f4"), (0, 0), 3)).astype("u1")


def tangan(f, m):
    """Tangan yang bergerak cepat sering jadi tembus pandang: pulihkan dari warna kulit/baju di area itu."""
    a = m.astype("f4") / 255; semi = ((m > 8) & (m < 236)).astype("u1")
    tebal = cv2.morphologyEx(semi, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21)))
    h, w = m.shape; batas = np.clip((w * .40 - np.arange(w)) / 30, 0, 1) * np.clip((np.arange(h)[:, None] - h * .42) / 30, 0, 1)  # hanya kiri bawah: di kanan ada tirai sewarna kulit, di atas ada rambut
    tebal = (tebal * (batas > .5)).astype("u1")
    if tebal.sum() < 1200: return m
    z = cv2.dilate(tebal, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (81, 81))).astype("f4") * batas
    x = cv2.GaussianBlur(f, (0, 0), 2).astype("f4") / 255; B, G, R = x[..., 0], x[..., 1], x[..., 2]; L = x @ W
    kulit = np.clip((R - B - .05) / .05, 0, 1) * np.clip((L - .25) / .07, 0, 1); baju = np.clip(((R + B) / 2 - G - .035) / .04, 0, 1) * np.clip((L - .3) / .1, 0, 1)
    k = cv2.morphologyEx(np.maximum(np.maximum(kulit, baju) * (z > 0), a), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (45, 45)))
    dinding = np.clip((B - R + .06) / .05, 0, 1) * np.clip((L - .38) / .1, 0, 1) * (np.arange(w) > w * .27); k *= 1 - dinding  # dinding putih kebiruan bukan tangan
    k = np.maximum(a, k * z); luar = (k < .55).astype("u1"); _, lab = cv2.connectedComponents(luar); lubang = (luar > 0) & ~np.isin(lab, np.unique(lab[0]))  # lubang di telapak: tidak tersambung ke atas layar
    k[lubang & (L > .16) & (z > 0) & (dinding < .5)] = 1
    return (np.maximum(a, cv2.GaussianBlur(k, (0, 0), 2) * (z > 0)) * 255).astype("u1")


s = None; r = [np.zeros((1, 1, 1, 1), "f4")] * 4
if not a.matte:
    M = os.path.expanduser("~/.cache/talkinghead/rvm_resnet50_fp32.onnx"); os.makedirs(os.path.dirname(M), exist_ok=True)
    if not os.path.exists(M): urllib.request.urlretrieve("https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_resnet50_fp32.onnx", M)
    o = ort.SessionOptions(); o.intra_op_num_threads = a.utas; s = ort.InferenceSession(M, o)
cap = cv2.VideoCapture(V); i = max(0, a.dari - 12); cap.set(1, i)
while i < a.sampai:
    ok, f = cap.read()
    if not ok: break
    if s:
        _, m, *r = s.run(None, dict(src=f[:, :, ::-1].astype("f4").transpose(2, 0, 1)[None] / 255, r1i=r[0], r2i=r[1], r3i=r[2], r4i=r[3], downsample_ratio=np.array([.4], "f4")))
        m = (m[0, 0] * 255).round().astype("u1")
    if i >= a.dari and (i - a.dari) % a.lompat == 0:
        if not s: m = cv2.imread(f"{a.matte}/{i:04d}.png", 0)
        else: cv2.imwrite(f"{K}/matte/{i:04d}.png", m)
        m = np.clip((m.astype("f4") - 18) * 255 / 225, 0, 255).astype("u1")
        m = saring(tangan(f, m))
        if not os.path.exists(f"{K}/bg/{i:04d}.jpg"): cv2.imwrite(f"{K}/bg/{i:04d}.jpg", latar(f), [1, 92])
        cv2.imwrite(f"{K}/fg/{i:04d}.webp", np.dstack([orang(bersihkan(f, m)), m]), [cv2.IMWRITE_WEBP_QUALITY, 93])
    i += 1
