"""Grading: satu foto = satu keluarga warna, hitam pekat, lampu tetap menyala."""
import cv2
import numpy as np
try: from .masks import hexrgb
except ImportError: from masks import hexrgb

# target = luma rata-rata, hi = luma persentil 95; keduanya dan warna shadow/high diukur dari video referensi.
PRESETS = {
    "blackout": dict(target=.05, hi=.24, black=.06, tone=.5, shadow="#000000", mid="#06180d", high="#37725f"),
    "emerald":  dict(target=.11, hi=.3, black=.03, tone=.7, shadow="#041006", mid="#17401a", high="#4f9a86"),
    "amber":    dict(target=.11, hi=.36, black=.03, tone=.55, shadow="#070c05", mid="#4a3c18", high="#c08a30"),
    "sunset":   dict(target=.20, hi=.5, black=.03, tone=.35, shadow="#071210", mid="#4c5a50", high="#e87b22"),
    "blue":     dict(target=.13, hi=.32, black=.03, tone=.7, shadow="#03131b", mid="#164a68", high="#2f86ae"),
    "olive":    dict(target=.32, hi=.6, black=.02, tone=.45, shadow="#142a22", mid="#5f6b45", high="#b8b074"),
    "midnight": dict(target=.07, hi=.2, black=.03, tone=.75, shadow="#00070d", mid="#0b2a3c", high="#2a5a66"),
    "none":     dict(),
}
LUMA = np.array([.299, .587, .114], np.float32)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)).astype(np.float32)


def _curve(L, e, g):
    x = np.clip((L * e - g["black"]) / (1 - g["black"]), 0, None) ** g["gamma"]
    k = .6  # di atas k highlight ditekuk, tidak dipotong
    return np.where(x > k, k + (1 - k) * (1 - np.exp(-(x - k) / (1 - k))), x).astype(np.float32)


def repaint(rgb, color, out, keep=None):
    """Cat ulang dinding merah: piksel = putih*m + merah*(R-m); 'merah' diganti color. out = alpha area yang boleh dicat."""
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]; m = np.minimum(G, B)
    k = max(1., rgb.shape[0] / 640); wt = cv2.GaussianBlur(out, (0, 0), k) + 1e-3   # kroma dihaluskan: blok JPEG tidak ikut tercetak
    Rb, Gb, Bb = (cv2.GaussianBlur(v * out, (0, 0), k) / wt for v in (R, G, B))
    sat = np.minimum((R - np.maximum(G, B)) / np.maximum(R, .04) + .05, (Rb - np.maximum(Gb, Bb)) / np.maximum(Rb, .04))
    w = smooth(.02, .10, sat) * smooth(.34, .16, (G - B) / np.maximum(R, .04)) * smooth(.03, .08, R) * out
    if keep is not None: w = w * (1 - keep)
    c = hexrgb(color); new = m[..., None] * (.5 + .5 * c) + (R - m)[..., None] * c * 1.25
    return rgb + (new - rgb) * w[..., None]


def gel(rgb, color, k=.86):
    """Lampu berwarna untuk ruangan yang dindingnya bukan merah: semua ikut warna lampu, terang-gelapnya tetap."""
    c = hexrgb(color); c = c / max(float(c @ LUMA), .18); L = (rgb @ LUMA)[..., None]; hot = smooth(.75, 1., L)   # yang putih menyala tidak ikut pekat
    return rgb + (np.clip(L * (c * .92 + .08), 0, 1) - rgb) * k * (1 - .6 * hot)


def merah(rgb):
    """Bagian foto yang berupa dinding merah pekat (0..1): > .2 berarti `paint` bisa dipakai, selain itu `gel`."""
    R = np.maximum(rgb[..., 0], .03); return float(((np.maximum(rgb[..., 1], rgb[..., 2]) / R < .5) & (R > .12)).mean())


def trim(rgb, keep, reach=.016):
    """Rapikan garis pelindung barang: tepi yang sebenarnya dinding merah (warna sama dengan dinding di dekatnya, menyambung
    ke luar garis, paling jauh reach x tinggi) dilepas supaya ikut dicat. Jadi garis barang boleh digambar longgar."""
    n = max(1, round(rgb.shape[0] * reach)); K = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2)
    im = cv2.GaussianBlur(rgb, (0, 0), .8); R = np.maximum(im[..., 0], .03); g, b = im[..., 1] / R, im[..., 2] / R; k8 = (keep > .3).astype(np.uint8)
    wall = (cv2.dilate(k8, K(2)) == 0) & (np.maximum(g, b) < .82) & (R > .08)
    f = wall.astype(np.float32); wt = cv2.GaussianBlur(f, (0, 0), n) + 1e-4; near = lambda v: cv2.GaussianBlur(v * f, (0, 0), n) / wt
    same = (np.abs(g - near(g)) < .19) & (np.abs(b - near(b)) < .19) & (np.maximum(g, b) < .82) & (R < near(R) * 1.4 + .04) & (R > .05) & (wt > .02)
    out = (1 - k8); lim = cv2.dilate(out, K(n)); grow = out.copy(); ok = ((same & (lim > 0)) | (out > 0)).astype(np.uint8)
    for _ in range(n * 2):
        new = cv2.dilate(grow, K(1)) & ok
        if (new == grow).all(): break
        grow = new
    cut = cv2.dilate(cv2.morphologyEx(grow, cv2.MORPH_OPEN, K(1)) & k8, K(1)) | (out & cv2.dilate(k8, K(2)))
    return keep * (1 - cv2.GaussianBlur(cut.astype(np.float32), (0, 0), .7))


def apply(rgb, spec, lights=None, protect=None, keep=None):
    """rgb float32 0..1; lights = area yang harus tetap terang; protect = orang: tidak ikut dicat/diredupkan; keep = barang yang tidak dicat."""
    if isinstance(spec, str): spec = {"preset": spec}
    free = 1 - protect if protect is not None else np.ones(rgb.shape[:2], np.float32)
    if "paint" in spec: rgb = repaint(rgb, spec["paint"], free, keep)
    if "dim" in spec or "vignette" in spec:
        h, w = rgb.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        r = np.hypot((xx / w - .5) / .75, (yy / h - .48) / .62)
        k = spec.get("dim", 1) * (1 - spec.get("vignette", 0) * smooth(.35, 1.05, r))
        rgb = rgb * (1 + (k - 1) * free)[..., None]
    if "gain" in spec or "sat" in spec and spec.get("preset", "none") == "none":
        rgb = np.clip(rgb * spec.get("gain", 1), 0, 1); L = (rgb @ LUMA)[..., None]; rgb = np.clip(L + (rgb - L) * spec.get("sat", 1), 0, 1)
    rgb = rgb.astype(np.float32)
    g = {**PRESETS[spec.get("preset", "none")], **{k: v for k, v in spec.items() if k != "preset"}}
    if "shadow" not in g: return rgb
    L = rgb @ LUMA
    soft = cv2.GaussianBlur(L, (0, 0), max(L.shape) / 60)
    L2 = np.clip(L * (1 + g.get("clarity", .35) * np.clip((L - soft) / np.maximum(soft, .08), -1, 1)), 0, 1)
    small = cv2.resize(L2, None, fx=.2, fy=.2, interpolation=cv2.INTER_AREA)

    def expo(gam):
        lo, hi = .02, 12.0
        for _ in range(16):
            e = (lo * hi) ** .5
            lo, hi = (e, hi) if _curve(small, e, {**g, "gamma": gam}).mean() < g["target"] else (lo, e)
        return e
    if "gamma" not in g:  # kontras dicari sampai highlight mencapai 'hi' tanpa mengubah terang rata-rata
        a, b = .6, 4.0
        for _ in range(10):
            m = (a + b) / 2
            a, b = (m, b) if np.percentile(_curve(small, expo(m), {**g, "gamma": m}), 95) < g["hi"] else (a, m)
        g["gamma"] = m
    e = expo(g["gamma"])
    y = _curve(L2, e, g)
    out = rgb * (y / np.maximum(L, 1e-3))[..., None]
    out = y[..., None] + (out - y[..., None]) * g.get("sat", 1.15)
    ramp = np.stack([hexrgb(g[k]) for k in ("shadow", "mid", "high")])
    ry = ramp @ LUMA
    ry = np.maximum.accumulate(ry + np.arange(3) * 1e-3)
    T = np.stack([np.interp(y, ry, ramp[:, c]) for c in range(3)], -1).astype(np.float32)
    T *= (y / np.maximum(T @ LUMA, 1e-3))[..., None]
    chroma = rgb.max(2) - rgb.min(2)
    amt = g["tone"] * (1 - g.get("keep", .6) * smooth(.30, .65, chroma))  # aksen jenuh dibiarkan
    out += (T - out) * amt[..., None]
    if lights is not None:
        lit = rgb * g.get("light_gain", 1.1)
        out += (lit - out) * lights[..., None]
    over = out.max(2, keepdims=True)
    yy = np.clip(out @ LUMA, 0, 1)[..., None]
    out = np.where(over > 1, yy + (out - yy) * np.clip((1 - yy) / np.maximum(over - yy, 1e-3), 0, 1), out)
    return np.clip(out, 0, 1).astype(np.float32)
