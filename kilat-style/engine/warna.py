"""Warna: film lembut (hitam sedikit terangkat, sorot membulat, cahaya bocor). Angka preset = ukuran enam adegan referensi."""
import cv2
import numpy as np

#            terang  jenuh  bayangan (r,g,b)      sorot (r,g,b)        kontras  cahaya
PRESETS = {
    "senja": (.21, .36, (-.010, .004, .022), (.050, .010, -.040), 1.06, .30),   # langit biru-jingga, siluet
    "kota":  (.25, .32, (.004, .000, .004), (.012, .004, -.008), 1.14, .22),    # siang teduh, merah menonjol
    "malam": (.17, .32, (-.006, .002, .026), (.020, .010, -.004), 1.04, .55),   # biru malam, lampu berpendar
    "teduh": (.31, .30, (-.004, .008, .002), (.018, .014, -.020), 1.08, .25),   # hijau-krem
    "bata":  (.36, .40, (.014, .000, -.006), (.018, .006, -.010), 1.06, .30),   # hangat, bata merah
    "danau": (.36, .32, (-.004, .000, .022), (.034, .008, -.016), 1.00, .30),   # ungu-persik
}
Y = np.float32([.2126, .7152, .0722])


def fit(im, g):
    """g = nama preset, 'auto', 'asli', atau {preset, tone 0..1, sat, lift, glow}"""
    g = {"preset": g} if isinstance(g, str) else dict(g); s = cv2.resize(im, (180, 180 * im.shape[0] // im.shape[1]), interpolation=cv2.INTER_AREA); L = s @ Y
    name = g.get("preset", "auto")
    if name == "asli": return None
    if name == "auto":  # adegan referensi yang paling mirip
        r, _, b = s.reshape(-1, 3).mean(0); warm = r - b; m = L.mean()
        name = "malam" if m < .16 else "senja" if m < .27 and s[:len(s) // 2, :, 2].mean() > s[len(s) // 2:, :, 2].mean() else "bata" if warm > .08 else "danau" if warm < -.02 and m > .3 else "teduh" if m > .33 else "kota"
    mean, sat, sh, hi, con, glow = PRESETS[name]; tone = g.get("tone", .7)
    lo, up = .5, 2.2
    for _ in range(18):
        mid = (lo + up) / 2
        if (np.clip(L, 0, 1) ** mid).mean() > mean: lo = mid
        else: up = mid
    gam = 1 + (np.clip(mid, .62, 1.9) - 1) * tone; t = s ** gam; mx = t.max(2); now = ((mx - t.min(2)) / (mx + 1e-3)).mean()
    return dict(name=name, gam=gam, sat=1 + (np.clip(sat / (now + 1e-3), .65, 1.25) - 1) * tone * g.get("sat", 1), sh=np.float32(sh) * tone, hi=np.float32(hi) * tone,
                con=1 + (con - 1) * tone, lift=g.get("lift", .022), glow=glow * g.get("glow", 1), piv=mean)


def soft(im, sig):
    h, w = im.shape[:2]; k = max(1, int(sig / 3)); s = cv2.resize(im, (w // k, h // k), interpolation=cv2.INTER_AREA)
    return cv2.resize(cv2.GaussianBlur(s, (0, 0), sig / k), (w, h), interpolation=cv2.INTER_LINEAR)


def apply(im, G):
    if G is None: return im
    im = cv2.pow(np.clip(im, 0, 1), G["gam"]); s, c, p = G["sat"], G["con"], G["piv"]; q = np.clip(cv2.transform(im, Y[None]), 0, 1)[..., None]
    M = np.float32((np.eye(3) * s + (1 - s) * Y[None].repeat(3, 0)) * c); im = cv2.transform(im, np.c_[M, np.full(3, p * (1 - c), np.float32)])  # jenuh + kontras sekaligus
    im += G["sh"] * (1 - q) ** 2; im += G["hi"] * (q * (2 - q))
    r = im.shape[1] / 1080; im = cv2.addWeighted(im, .9, soft(im, 5 * r), .1, 0)  # filter kabut tipis
    if G["glow"]: im += soft(np.maximum(im - .62, 0), 26 * r) * (G["glow"] * np.float32([1.05, 1, .92]))
    d = np.maximum(im - .78, 0); im += d / (1 + d / .22) - d  # sorot membulat, tidak terpotong
    return np.clip(G["lift"] * np.float32([.95, 1, 1.25]) + im * (1 - G["lift"]), 0, 1).astype(np.float32)
