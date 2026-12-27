"""Susun film: kamera, warna, teks di belakang atap, sapuan ombak, lalu kirim ke ffmpeg.
render.py <folder kerja> [bagian jumlah]      -> bagian video
render.py <folder kerja> still 10 200 ...     -> foto uji"""
import sys, os, math, subprocess, cv2, numpy as np
import text as T
from edl import SHOTS, BEAT, BEATS, LAPS, FPS, schedule
from interp import name

W = sys.argv[1]; OW, OH = 1080, 1920; SCH = schedule(); cv2.setNumThreads(1)
ss = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))
sm = lambda a, b, x: ss((x - a) / (b - a))
yy, xx = np.mgrid[0:OH, 0:OW].astype(np.float32)
VIG = (1 - .16 * np.clip(((xx - 540) / 760) ** 2 + ((yy - 980) / 1250) ** 2 - .35, 0, 1))[..., None]
GRAIN = [np.random.default_rng(i).normal(0, 1, (OH // 2, OW // 2)).astype(np.float32) for i in range(6)]
GRAIN = [cv2.resize(g, (OW, OH), interpolation=cv2.INTER_LINEAR)[..., None] * .0085 for g in GRAIN]
_plate = {}


def shot(n):
    return next((k, s) for k, s in enumerate(SHOTS) if s[0] * BEAT <= n < s[1] * BEAT)


def camera(n):
    k, (b0, b1, _, c0, c1) = shot(n); a, z = b0 * BEAT, b1 * BEAT; t = (n - a) / max(1, z - a - 1); t = .35 * t + .65 * ss(t)
    cx, cy, w = [p + (q - p) * t for p, q in zip(c0, c1)]
    w *= 1 - .035 * math.exp(-(n - a) / 3.2) if b0 else 1         # hentakan kecil tiap potongan
    if b0 == 84: w *= 1 - .05 * math.exp(-(n - a) / 4)
    h = w * OH / OW; x0 = min(max(cx - w / 2, 0), 576 - w); y0 = min(max(cy - h * .56, 0), 1024 - h); return x0, y0, w


def expo(k):       # terang tiap shot disamakan lewat gedung yang diam
    if k not in _plate:
        ref = np.median(cv2.imread(W + "/c/0397.png")[446:560, 130:380]); b0, b1 = SHOTS[k][:2]
        ids = sorted({SCH[i][0] for i in range(b0 * BEAT, b1 * BEAT)}); v = np.median([np.percentile(cv2.imread(f"{W}/c/{i:04d}.png")[446:560, 130:380], 60) for i in ids])
        r = np.percentile(cv2.imread(W + "/c/0397.png")[446:560, 130:380], 60); _plate[k] = float(np.clip((r / v) ** .8, .92, 1.4))
    return _plate[k]


def grade(x, g):
    L = x @ np.float32([.114, .587, .299]); x = x * (1 + (g - 1) * (1 - ss((L - .35) / .5)))[..., None]
    s = cv2.resize(x, (OW // 8, OH // 8), interpolation=cv2.INTER_AREA); l = s @ np.float32([.114, .587, .299])
    base = cv2.bilateralFilter(l, 9, .12, 7)
    ycc = cv2.cvtColor(np.clip(s, 0, 1), cv2.COLOR_BGR2YCrCb); skin = sm(.525, .56, ycc[..., 1]) * sm(.52, .49, ycc[..., 2]) * sm(.035, .08, l)
    skin = cv2.GaussianBlur(skin, (0, 0), 1.6); row = np.zeros_like(skin); row[OH // 8 * 28 // 100:OH // 8 * 72 // 100] = 1; skin *= row
    lift = 1 + .30 * np.exp(-(base / .2) ** 2) + .42 * skin * np.exp(-(base / .3) ** 2)
    x = x * cv2.resize(lift, (OW, OH), interpolation=cv2.INTER_CUBIC)[..., None]
    x = np.clip(x, 0, 1.2); x = np.where(x > .82, .82 + (x - .82) * .55, x)                     # sorot tidak terbakar
    x = x + .055 * np.sin((np.clip(x, 0, 1) - .5) * 2 * math.pi) * -1 * -.8                       # kontras tengah
    L = (x @ np.float32([.114, .587, .299]))[..., None]; sat = 1.13; x = L + (x - L) * sat
    x = x * np.float32([.985, 1.0, 1.025]) + (1 - np.clip(L, 0, 1)) ** 3 * np.float32([.012, .006, .0])   # sorot hangat, bayangan sejuk
    return np.clip(x, 0, 1)


def sky(x, y0, sc):          # langit = tempat teks bersembunyi; atap, pohon, kepala tetap di depan
    s = cv2.resize(x, (OW // 2, OH // 2), interpolation=cv2.INTER_AREA); b, g, r = cv2.split(s); lum = .114 * b + .587 * g + .299 * r
    m = sm(-.03, .02, b - r) * np.maximum(sm(.06, .13, b - r) * sm(.28, .4, lum), sm(.5, .62, lum))
    lim = (505 - y0) * sc / 2; m *= np.clip((lim - np.arange(OH // 2)) / 6, 0, 1)[:, None]
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9))); return cv2.resize(cv2.GaussianBlur(m, (0, 0), 1.2), (OW, OH))[..., None]


def caustic(n):              # jaring cahaya di air, digambar kecil lalu dibesarkan
    px, py = xx[::4, ::4] / 1080 * 8.4 - 250, yy[::4, ::4] / 1080 * 8.4 - 250 - n * .05; ix, iy = px, py; c = 1.
    for k in range(5):
        t = (n / 30 * .9 + 23) * (1 - 3.5 / (k + 1))
        ix, iy = px + np.cos(t - ix) + np.sin(t + iy), py + np.sin(t - iy) + np.cos(t + ix)
        c = c + 1 / np.hypot(px / (np.sin(ix + t) / .005), py / (np.cos(iy + t) / .005))
    c = np.clip(np.abs(1.17 - (c / 5) ** 1.4) ** 8, 0, 1).astype(np.float32); return cv2.resize(cv2.GaussianBlur(c, (0, 0), .8), (OW, OH), interpolation=cv2.INTER_CUBIC).clip(0, 1) * .5


def wave(x, n):              # sapuan ombak naik saat putaran baru dimulai
    for b in LAPS:
        d = n - b * BEAT
        if -9 <= d < 10:
            h = lambda t: OH * (1.12 - 1.32 * ss(t)); X = xx[0]
            w1 = 46 * np.sin(X / 128 + n * .5) + 20 * np.sin(X / 57 - n * .7)
            top = h((d + 9) / 10) + w1; bot = h((d - 0) / 10) + 46 * np.sin(X / 140 - n * .45) + 24 * np.sin(X / 63 + n * .6) if d >= 0 else np.full(OW, OH + 200.)
            m = np.clip((yy - top) / 2, 0, 1) * np.clip((bot - yy) / 2, 0, 1); dep = np.clip((yy - top) / 900, 0, 1)
            c = (1 - dep)[..., None] * np.float32([.93, .82, .22]) + dep[..., None] * np.float32([.70, .46, .05])
            c = c + (np.float32([1, .98, .86]) - c) * caustic(n)[..., None]
            foam = np.maximum(np.clip(1 - np.abs(yy - top - 13) / 13, 0, 1), np.clip(1 - np.abs(yy - top - 52 - 12 * np.sin(X / 38)) / 6, 0, 1) * .75)
            if d >= 0: foam = np.maximum(foam, np.clip(1 - np.abs(bot - yy - 10) / 10, 0, 1))
            c = c + (np.float32([1, .99, .96]) - c) * np.clip(foam * 1.6, 0, 1)[..., None]; x = x * (1 - m[..., None]) + c * m[..., None]
    return x


def frame(n):
    i, f = SCH[n]; k, s = shot(n); p = name(i, f); im = cv2.imread(p) if os.path.exists(p) else cv2.resize(cv2.imread(f"{W}/c/{i:04d}.png"), (1152, 2048), interpolation=cv2.INTER_CUBIC)
    x0, y0, w = camera(n); sc = OW / w; M = np.float32([[sc / 2, 0, -x0 * sc], [0, sc / 2, -y0 * sc]])
    x = cv2.warpAffine(im, M, (OW, OH), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).astype(np.float32) / 255
    key = sky(x, y0, sc); x = x + (x - cv2.GaussianBlur(x, (0, 0), 1.6)) * .35 * (1 - key); x = grade(x, expo(k)) * VIG + GRAIN[n % 6]
    if s[0] == 84:                          # bingkai beku: latar sedikit redup, kilat kamera
        d = n - 84 * BEAT; x = x + (1 - x) * .8 * math.exp(-d / 2.2)
    back = np.zeros((OH, OW, 4), np.float32); front = np.zeros((OH, OW, 4), np.float32)
    T.captions(back, n); T.scorebug(front, n); T.tags(front, n, (i, f), lambda a, b: ((a - x0) * sc, (b - y0) * sc)); T.ending(front, n)
    back *= key; x = x * (1 - back[..., 3:]) + back[..., 2::-1]
    fr = front[..., 3:]; x = x * (1 - fr) + front[..., 2::-1]; x = wave(x, n)
    return (np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)


if __name__ == "__main__":
    if sys.argv[2] == "still":
        os.makedirs(W + "/s", exist_ok=True)
        for n in map(int, sys.argv[3:]): cv2.imwrite(f"{W}/s/{n:04d}.jpg", frame(n), [1, 92])
    else:
        a, of = int(sys.argv[2]), int(sys.argv[3]); N = BEATS * BEAT; r = range(N * a // of, N * (a + 1) // of)
        ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{OW}x{OH}", "-r", str(FPS), "-i", "-",
                               "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-qp", "12", "-preset", "veryfast", "-threads", "1", f"{W}/part{a}.mkv"], stdin=subprocess.PIPE)
        for n in r: ff.stdin.write(frame(n).tobytes())
        ff.stdin.close(); sys.exit(ff.wait())
