"""Bengkel suara cozyfood: alat musik hangat + suara dapur, semuanya dihitung dari rumus (hanya numpy).
Tidak ada sampel, tidak ada layanan suara luar. Setiap fungsi mengembalikan gelombang mono dengan puncak 1."""
import json, re, subprocess, wave
import numpy as np

SR = 48000
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
N = lambda d: max(1, int(round(d * SR)))
T = lambda d: np.arange(N(d)) / SR
norm = lambda x: x / (np.abs(x).max() + 1e-9)
_r = np.random.default_rng(11)
seed = lambda s: globals().__setitem__("_r", np.random.default_rng(s))


def band(x, lo=0, hi=0, o=3):
    """Saring lulus-pita tanpa geser fase (Butterworth di ranah frekuensi)."""
    n = len(x) + 2048; f = np.fft.rfftfreq(n, 1 / SR); H = np.ones_like(f)
    if lo: H /= np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * o))
    if hi: H /= np.sqrt(1 + (f / hi) ** (2 * o))
    return np.fft.irfft(np.fft.rfft(x, n) * H, n)[:len(x)]


noise = lambda d: _r.normal(size=N(d))
wob = lambda d, rate, lo=0., hi=1.: lo + (hi - lo) * np.interp(T(d) * rate, np.arange(int(d * rate) + 3), _r.random(int(d * rate) + 3))  # acak halus


def env(d, a=.01, r=.05):
    t = T(d); return np.clip(np.minimum(t / a, (d - t) / r), 0, 1) ** 1.5


def curve(d, *pts):
    return np.interp(T(d), [p[0] for p in pts], [p[1] for p in pts])


def modes(d, fs, dec, amp, hit=.0008):
    """Benda padat yang dipukul: beberapa nada yang padam sendiri-sendiri."""
    t = T(d); return sum(a * np.sin(2 * np.pi * f * t + i) * np.exp(-t / k) for i, (f, k, a) in enumerate(zip(fs, dec, amp))) * np.minimum(1, t / hit)


def grains(d, rate, make, amp=lambda u: 1.):
    """Taburan bunyi kecil: rate = jumlah per detik (angka atau fungsi waktu 0..1)."""
    out = np.zeros(N(d) + SR // 2); mx = rate if np.isscalar(rate) else max(rate(u) for u in np.linspace(0, 1, 50)); t = 0
    while mx > 0:
        t += _r.exponential(1 / mx)
        if t >= d: break
        if not np.isscalar(rate) and _r.random() > rate(t / d) / mx: continue
        g = make() * amp(t / d) * min(3., _r.exponential(.7) + .15); i = int(t * SR); out[i:i + len(g)] += g[:len(out) - i]
    return out


def bubble(f=None, d=None):
    f = f or 380 * 2 ** (_r.random() * 2.4); d = d or .012 + 9 / f * (1 + _r.random()); t = T(d * 3)
    return np.sin(2 * np.pi * f * (t + (.5 + _r.random()) * t * t / d * .35)) * np.exp(-t / d) * np.minimum(1, t / .001)


tick = lambda lo=2000, hi=8000, k=.003: norm(band(noise(k * 6) * np.exp(-T(k * 6) / k), lo, hi, 2))

# ---------- dapur ----------
def knock(k=1.):          # mata pisau menyentuh talenan
    return norm(modes(.22, np.array([172, 318, 545, 905, 1480]) * k, [.050, .042, .026, .016, .010], [1, .75, .5, .3, .2]))
def crunch(wet=.5, n=16, d=.075):  # serat sayur yang patah
    x = grains(d, n / d, lambda: tick(1100 + _r.random() * 1500, 6500, .0016 + _r.random() * .003), lambda u: 1 - .7 * u); return norm(x[:N(d + .06)] + .25 * wet * np.r_[band(noise(d) * env(d, .002, .06), 300, 1600), np.zeros(N(d + .06) - N(d))])
def chop(k=1., veg=.7):
    x = knock(k) * .62; c = crunch() * veg; m = max(len(x), len(c) + N(.012)); o = np.zeros(m); o[:len(c)] += c; o[N(.012):N(.012) + len(x)] += x[:m - N(.012)]; return norm(o)
def pour(d, bright=1., thick=1.):  # air / kuah mengalir
    e = env(d, .05, .12); a = band(noise(d), 380 * thick, 5200 * bright) * wob(d, 28, .55, 1); b = grains(d, 120, bubble)[:N(d)]; return norm(norm(a) * .42 * e + norm(b) * .75 * e)
def drips(d, rate=14):
    return norm(grains(d, rate, lambda: bubble(700 * 2 ** (_r.random() * 1.7), .018)))
def splash(d=.5, body=1.):
    t = T(d); a = band(noise(d), 260, 6000) * np.exp(-t / .09) * np.minimum(1, t / .004); b = grains(d, lambda u: 130 * (1 - u) ** 2, bubble)[:N(d)]; return norm(norm(a) * .7 + norm(b) * .6 + body * .5 * modes(d, [96, 150], [.06, .05], [1, .6]))
def sizzle(d, e, fine=1.):  # minyak panas: desis + letupan halus
    a = band(noise(d), 2600, 11500) * wob(d, 55, .45, 1) * wob(d, 9, .7, 1); b = grains(d, 170 * fine, lambda: tick(1800, 9500, .0012 + _r.random() * .0022))[:N(d)]; return norm((norm(a) * .34 + norm(b) * .85) * e)
def fire(d):                # arang: gemuruh pelan + letikan
    a = band(noise(d), 45, 260) * wob(d, 6, .4, 1); b = grains(d, 11, lambda: tick(500 + _r.random() * 1800, 5500, .003 + _r.random() * .009))[:N(d)]; return norm(norm(a) * .42 + norm(b) * .8)
def boil(d):
    return norm(grains(d, 46, lambda: bubble(150 * 2 ** (_r.random() * 1.9), .03))[:N(d)] * env(d, .05, .08))
def plop(f=170):            # benda lunak jatuh ke kuah
    t = T(.30); return norm(np.sin(2 * np.pi * f * (t + 1.1 * t * t)) * np.exp(-t / .06) + .5 * splash(.30, .2))
def snip():                 # gunting: gesek lalu "cekrik"
    d = .13; a = band(noise(d), 3200, 11000) * curve(d, (0, 0), (.05, .5), (.085, 1), (.10, .1), (.13, 0)); m = np.zeros(N(d)); q = modes(d - .083, [2650, 4120, 6350], [.016, .013, .008], [1, .7, .5]); m[N(.083):N(.083) + len(q)] += q[:len(m) - N(.083)]; return norm(norm(a) * .8 + m * .45 + .0)
def crack():                # cangkang terbuka
    return norm(grains(.10, 260, lambda: tick(900, 5200, .003))[:N(.16)])
def clink(k=1.):            # keramik
    return norm(modes(.55, np.array([1830, 3170, 4890, 6720]) * k, [.13, .09, .05, .03], [1, .6, .35, .2]))
def clay(k=1.):             # tanah liat berat
    return norm(modes(.32, np.array([238, 462, 731, 1190]) * k, [.075, .055, .034, .020], [1, .7, .45, .25]))
def tongs():
    return norm(modes(.20, [1420, 2370, 3890, 5600], [.036, .028, .018, .012], [.8, 1, .5, .3]))
def scrape(d, lo=250, hi=2400, rate=60):
    return norm(band(noise(d), lo, hi) * wob(d, rate, .25, 1) * env(d, d * .25, d * .4))
def swish(d, lo=900, hi=5200):  # kuas / daun
    return norm(band(noise(d), lo, hi, 2) * env(d, d * .35, d * .55) * wob(d, 40, .6, 1))
def rustle(d=.35):
    return norm(grains(d, 190, lambda: tick(1500, 7500, .002 + _r.random() * .004), lambda u: np.sin(np.pi * u) ** .7)[:N(d + .02)])
def squish(d=.5):           # basah dan lengket
    return norm(grains(d, 65, lambda: bubble(260 * 2 ** (_r.random() * 1.8), .010))[:N(d)] * env(d, .05, .15) + .35 * norm(band(noise(d), 700, 3600) * wob(d, 34, 0, 1) ** 2 * env(d, .06, .15)))
def snap():
    x = crunch(.8, 22, .05); m = np.zeros(N(.14)); m[:len(x)] = x[:len(m)]; return norm(m + .6 * modes(.14, [410, 830, 1620], [.018, .012, .008], [1, .8, .5]))
def taburan(d=.62, lebat=70):  # butiran halus jatuh satu-satu
    return norm(grains(d, lambda u: lebat * (1 - u), lambda: tick(1400, 6000, .003)))
def hiss(d):                # uap
    return norm(band(noise(d), 1800, 8200, 2) * env(d, .10, d * .6))
def bird(kind=0):
    f = [(3300, 4300, .09), (2700, 2300, .16), (4100, 3500, .07)][kind % 3]; o = []
    for i in range([3, 2, 5][kind % 3]):
        t = T(f[2]); u = t / f[2]; o += [np.sin(2 * np.pi * np.cumsum(f[0] + (f[1] - f[0]) * u + 160 * np.sin(u * 19)) / SR) * np.sin(np.pi * u) ** 1.4, np.zeros(N(.05 + .02 * i))]
    return norm(np.concatenate(o))
def pond(d):                # air tenang, angin, serangga jauh
    a = norm(band(noise(d), 120, 900, 2) * wob(d, .9, .4, 1)); b = norm(band(noise(d), 1400, 5200, 1) * wob(d, .7, .3, 1)); c = norm(np.sin(2 * np.pi * 5150 * T(d)) * (np.sin(2 * np.pi * 23 * T(d)) > .2) * wob(d, 1.2, .1, 1)); return norm(a * .8 + b * .38 + band(c, 3500, 7000) * .10)

# ---------- alat musik ----------
def gitar(m, d=2.2, v=1.):  # senar nilon dipetik jari
    f = hz(m); t = T(d); x = np.zeros(len(t))
    for k in range(1, 22):
        q = f * k * (1 + .00012 * k * k)
        if q > 9000: break
        x += np.sin(np.pi * k * .19) / k ** 1.45 * np.sin(2 * np.pi * q * t + .3 * k) * np.exp(-t * (1.1 + .55 * k + f / 520)) * (1 if k < 3 else v)
    th = band(noise(.04) * np.exp(-T(.04) / .006), 180, 2600); x[:len(th)] += norm(th) * .10 * np.abs(x).max(); return norm(x * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .08)) * v
def kalimba(m, d=1.7, v=1.):
    f = hz(m); t = T(d); x = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.9) + .16 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 6) + .10 * v * np.sin(2 * np.pi * 5.43 * f * t) * np.exp(-t * 26) + .05 * np.sin(2 * np.pi * f * 1.003 * t) * np.exp(-t * 2); return norm(x * np.minimum(1, t / .0018) * np.minimum(1, (d - t) / .1)) * v
def suling(m, d, v=1.):     # suling lembut di belakang
    f = hz(m); t = T(d); vb = 1 + .0045 * np.sin(2 * np.pi * 4.7 * t) * np.clip((t - .25) / .5, 0, 1); p = 2 * np.pi * np.cumsum(f * vb) / SR; e = np.clip(np.minimum(t / .14, (d - t) / .28), 0, 1) ** 1.3
    return norm((np.sin(p) + .22 * np.sin(2 * p) + .07 * np.sin(3 * p) + .05 * norm(band(noise(d), f * .9, f * 3.2))) * e) * v
def pad(ms, d):
    t = T(d); e = np.clip(np.minimum(t / .9, (d - t) / .9), 0, 1) ** 1.4; return norm(sum(np.sin(2 * np.pi * hz(m) * (1 + c * .0021) * t + 1.7 * i + c) + .18 * np.sin(4 * np.pi * hz(m) * (1 - c * .0016) * t + i) for i, m in enumerate(ms) for c in (-1, 1)) * e)
def bas(m, d=1.3, v=1.):
    f = hz(m); t = T(d); return norm((np.sin(2 * np.pi * f * t) + .30 * np.sin(4 * np.pi * f * t) * np.exp(-t * 4) + .10 * np.sin(6 * np.pi * f * t) * np.exp(-t * 8)) * np.exp(-t * 1.6) * np.minimum(1, t / .012) * np.minimum(1, (d - t) / .15)) * v
def kocok(v=1.): return norm(band(noise(.07) * curve(.07, (0, 0), (.018, 1), (.07, 0)) ** 2, 4200, 11000, 2)) * v

# ---------- meja campur ----------
class Mix:
    def __init__(s, dur): s.n = N(dur); s.dur = dur; s.bus = {}
    def put(s, bus, t, x, g=1., pan=0.):
        b = s.bus.setdefault(bus, np.zeros((s.n + SR * 3, 2))); i = max(0, int(round(t * SR))); x = x[:len(b) - i]; a = (pan + 1) * np.pi / 4; b[i:i + len(x), 0] += x * g * np.cos(a) * 1.414; b[i:i + len(x), 1] += x * g * np.sin(a) * 1.414
    def verb(s, bus, wet=.2, d=1.6, hi=4200):
        x = s.bus[bus]; r = np.random.default_rng(5); ir = r.normal(size=(N(d), 2)) * np.exp(-T(d) * 5.2 / d)[:, None]; ir[:N(.012)] = 0; n = len(x) + len(ir)
        for c in (0, 1): q = band(ir[:, c], 220, hi, 1); q /= np.sqrt((q ** 2).sum()); x[:, c] += wet * np.fft.irfft(np.fft.rfft(x[:, c], n) * np.fft.rfft(q, n), n)[:len(x)]
    def duck(s, bus, key, k=.35, a=.02, r=.22):
        e = np.abs(s.bus[key]).max(1); q = 240; p = e[:len(e) // q * q].reshape(-1, q).max(1); g = np.zeros(len(p)); y = 0
        for i, v in enumerate(p): y += (v - y) * (1 - np.exp(-q / SR / (a if v > y else r))); g[i] = y
        s.bus[bus] *= (1 - k * np.clip(np.interp(np.arange(len(e)), np.arange(len(p)) * q, g), 0, 1))[:, None]
    def master(s, path, lufs=-14., peak=-2.8, fade=.35):
        x = sum(s.bus.values())[:s.n]; x = np.stack([band(x[:, c], 32, 0) for c in (0, 1)], 1); f = np.minimum(1, (s.n - np.arange(s.n)) / (fade * SR))[:, None]; x *= np.minimum(1, np.arange(s.n) / (.006 * SR))[:, None] * f
        x /= np.abs(x).max(); g = 0.
        for _ in range(7):  # naikkan sampai target, tahan puncak dengan pembatas, ukur lagi
            y = limit(x * 10 ** (g / 20), 10 ** (peak / 20)); write(path, y); I, tp = loud(path)
            if abs(I - lufs) < .12: break
            g += lufs - I
        return I, tp


def limit(x, ceil, look=.004, rel=.09):
    """Pembatas puncak; intip nilai antar-sampel (4x) supaya puncak asli ikut tertahan."""
    n = len(x); F = np.fft.rfft(x, axis=0); up = np.fft.irfft(np.r_[F, np.zeros((n * 2 + 1 - len(F), 2))], n * 4, axis=0) * 4; pk = np.abs(up[:n * 4]).max(1).reshape(n, 4).max(1); g = np.minimum(1, ceil / np.maximum(pk, 1e-9)); L = N(look)
    q = np.lib.stride_tricks.sliding_window_view(np.r_[np.ones(L), g, np.ones(L)], 2 * L + 1).min(1); k = np.exp(-1 / (rel * SR)); y = 1.; o = np.empty(n)
    for i, v in enumerate(q.tolist()): y = v if v < y else v + (y - v) * k; o[i] = y
    w = np.hanning(L + 2)[1:-1]; w /= w.sum(); o = np.convolve(np.r_[np.full(L, o[0]), o, np.full(L, o[-1])], w, "same")[L:-L]; d = -20 * np.log10(np.clip(o, 1e-3, 1)); globals()["GR"] = (d.max(), d.mean()); return x * np.minimum(o, 1)[:, None]
def write(path, x):
    with wave.open(str(path), "wb") as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
def loud(path):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr; return float(re.search(r"I:\s+(-?[\d.]+) LUFS", e)[1]), float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", e)[1])
def shots(film_js):
    """Panjang tiap adegan: dari out/lembar.json bila ada (ditulis render.mjs), kalau tidak dari baris add( di film.js."""
    import pathlib; J = pathlib.Path(film_js).parent / "out/lembar.json"
    if J.exists(): q = json.loads(J.read_text()); return [a["t0"] for a in q["adegan"]], [a["len"] for a in q["adegan"]], float(q["durasi"])
    L = [float(v) for v in re.findall(r"^add\(([\d.]+),", open(film_js).read(), re.M)]; t = np.r_[0, np.cumsum(L)]; return t[:-1].tolist(), L, float(t[-1])
def contacts(d, hz, ph):
    """Saat pisau menyentuh talenan untuk chop(t, hz, ph) di film.js."""
    return [t for t in ((k + .45 - ph) / hz for k in range(-1, 20)) if 0 <= t < d - .02]
