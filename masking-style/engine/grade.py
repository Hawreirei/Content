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
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def _curve(L, e, g):
    x = np.clip((L * e - g["black"]) / (1 - g["black"]), 0, None) ** g["gamma"]
    k = .6  # di atas k highlight ditekuk, tidak dipotong
    return np.where(x > k, k + (1 - k) * (1 - np.exp(-(x - k) / (1 - k))), x).astype(np.float32)


def apply(rgb, spec, lights=None):
    """rgb float32 0..1; lights = alpha area yang harus tetap terang."""
    if isinstance(spec, str): spec = {"preset": spec}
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
