"""Campuran suara contoh 3D: narasi (n0..n5.wav) + musik + efek yang semuanya disintesis di sini.  suara.py <folder narasi> <keluar.wav>"""
import sys, wave, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
from waktu import *
SR = 48000; N = int(DUR * SR); rng = np.random.default_rng(5); T = lambda d: np.arange(int(d * SR)) / SR; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda x, f, t="low", o=2: sosfilt(butter(o, np.array(f) / (SR / 2), t, output="sos"), x)
bus = {k: np.zeros((N + 3 * SR, 2)) for k in ("musik", "fx", "vo")}
def put(k, s, x, g=1., pan=0.):
    i = int(round(max(0, s) * SR)); x = x[:len(bus[k]) - i]
    for c, w in enumerate((np.cos, np.sin)): bus[k][i:i + len(x), c] += x * g * w((pan + 1) * np.pi / 4) * 1.414
def desir(d, lo, hi, puncak=.75):
    n = int(d * SR); z = rng.normal(size=n); o = np.zeros(n); h = n // 36
    for i in range(37):
        a, e = i * h, min(n, (i + 2) * h); f = lo * (hi / lo) ** np.sin(np.pi * min(1, i / 36) * puncak)
        if e > a + 16: o[a:e] += filt(z[a:e], [f, min(f * 2.6, 20000)], "band", 1) * np.hanning(e - a)
    return o * np.sin(np.pi * np.arange(n) / n) ** 1.3
def ciprat(d=.9, tetes=22):
    x = T(d); s = filt(rng.normal(size=len(x)), [600, 9000], "band") * np.minimum(1, x / .01) * np.exp(-x * 8) + .7 * filt(rng.normal(size=len(x)), [160, 800], "band") * np.exp(-x * 11)
    for _ in range(tetes):
        y = T(.05); f = rng.uniform(700, 2300); w = np.sin(2 * np.pi * (f * y + f * 6 * y * y)) * np.exp(-y * 95); i = int((.05 + rng.exponential(.18)) * SR)
        if i + len(w) < len(s): s[i:i + len(w)] += w * rng.uniform(.05, .2)
    return s
def gelembung(): d = rng.uniform(.03, .08); x = T(d); f = rng.uniform(260, 900); return np.sin(2 * np.pi * (f * x + f * 4 * x * x)) * np.sin(np.pi * x / d) ** .7
def petik(m, d=.55): x = T(d); f = hz(m); return (np.sin(2*np.pi*f*x) * np.exp(-x*7) + .35*np.sin(2*np.pi*f*2*x) * np.exp(-x*12) + .12*np.sin(2*np.pi*f*4.02*x) * np.exp(-x*30)) * np.minimum(1, x / .003)
def bas(m, d=.30): x = T(d); f = hz(m); return np.tanh(1.5 * (np.sin(2*np.pi*f*x) + .35*np.sin(4*np.pi*f*x))) * np.exp(-x*5) * np.minimum(1, x/.004) * np.minimum(1, (d-x)/.03)
t = T(.26); TENDANG = np.sin(2*np.pi*(48*t + 2.6*(1-np.exp(-t*36)))) * np.exp(-t*13); t = T(.05); KOCOK = filt(rng.normal(size=len(t)), 7000, "high") * np.exp(-t*70); t = T(.09); KLIK = filt(rng.normal(size=len(t)), [1500, 6000], "band") * np.exp(-t*55)
# musik: denyut ringan 112 BPM, berhenti waktu tali dijepret, teredam di bawah air
B = 60 / 112; AK = ((57, 64, 69, 72), (53, 60, 69, 72), (60, 64, 67, 72), (55, 62, 67, 71)); q = 0
for k in range(int(DUR / (B / 2)) + 1):
    s = k * B / 2; bar = int(k // 8) % 4; ch = AK[bar]
    if JEPRET - .35 < s < SELAM_IN - .1: continue
    if k % 2 == 0: put("musik", s, bas(ch[0] - 12 - (12 if ch[0] > 57 else 0)), .42 if k % 4 == 0 else .26)
    if k % 8 in (0, 5): put("musik", s, TENDANG, .42)
    if k % 4 == 2: put("musik", s, KLIK, .16, .15)
    put("musik", s, KOCOK, .10 if k % 2 else .05, .3)
    if k % 8 in (0, 3, 6, 7): put("musik", s, petik(ch[(k * 3 + bar) % 3 + 1] + 12), .15, -.25)
m = bus["musik"]; x = np.arange(len(m)) / SR; basah = np.clip((x - SELAM_IN) / .08, 0, 1) * np.clip((KIPAS + .1 - x) / .15, 0, 1); r = np.stack([filt(m[:, i], 520, o=4) * 1.5 for i in (0, 1)], 1); bus["musik"] = m * (1 - basah)[:, None] + r * basah[:, None]
# efek terkunci gambar
for a in (0., .55, 1.1, 1.7): put("fx", a, ciprat(.7, 14), .10, rng.uniform(-.5, .5))
x = T(.07); rana = filt(rng.normal(size=len(x)), [2200, 9000], "band") * (np.exp(-x*170) + .7*np.exp(-np.maximum(0, x-.028)*170) * (x > .028)); put("fx", BEKU, rana, .5)
x = T(.7); put("fx", BEKU, np.sin(2*np.pi*(70*x - 28*x*x)) * np.exp(-x*5), .34)                                    # waktu berhenti
put("fx", 3.75, desir(1.15, 160, 2400), .30, -.1); x = T(.4); put("fx", 4.82, np.sin(2*np.pi*(52*x + 3*(1-np.exp(-x*22)))) * np.exp(-x*9), .36)
d = 1.35; x = T(d); f = 210 + 420 * (x/d)**1.8; put("fx", JEPRET - d, np.sin(2*np.pi*np.cumsum(f)/SR + 1.7*np.sin(2*np.pi*(18 + 16*x/d)*x)) * (x/d)**1.4 * np.minimum(1, (d-x)/.03), .085, .25)      # karet melar
x = T(.18); put("fx", JEPRET, (filt(rng.normal(size=len(x)), [1000, 5200], "band") * np.exp(-x*80) * 1.4 + np.sin(2*np.pi*(190*x - 260*x*x)) * np.exp(-x*24)), .62, .2); x = T(.5); put("fx", JEPRET + .02, np.sin(2*np.pi*(150*x + 5*np.sin(2*np.pi*13*x)*np.exp(-x*6))) * np.exp(-x*8), .12, .2)
put("fx", 6.95, desir(.62, 300, 3000), .32); put("fx", SELAM_IN - .03, ciprat(1.2, 40), .34); x = T(.8); put("fx", SELAM_IN, filt(rng.normal(size=len(x)), [60, 420], "band") * np.minimum(1, x/.02) * np.exp(-x*4), .45)
for _ in range(110): put("fx", rng.uniform(SELAM_IN + .05, KIPAS + .15), gelembung(), rng.uniform(.02, .07), rng.uniform(-.7, .7))
for k in range(6): put("fx", SELAM_IN + .45 + k * .49, filt(ciprat(.5, 4), 700), .22, (-.3, .3)[k % 2])          # kayuhan dari bawah air
z = T(KIPAS - SELAM_IN); put("fx", SELAM_IN, filt(rng.normal(size=len(z)), [60, 340], "band") * np.minimum(1, z/.1) * np.minimum(1, (z[-1]-z)/.1), .07)
for _ in range(70): put("fx", KIPAS + rng.normal(-.05, .13), gelembung(), rng.uniform(.05, .14), rng.uniform(-.8, .8))
put("fx", KIPAS - .40, desir(.70, 300, 5200), .26); put("fx", KIPAS + .0, ciprat(.8, 30), .20)
put("fx", FINIS, rana, .5); lon = lambda m, d=1.: (np.sin(2*np.pi*hz(m)*T(d)) + .4*np.sin(2*np.pi*hz(m+7)*T(d))) * np.exp(-T(d)*5.5) * np.minimum(1, T(d)/.002)
for a, n in ((FINIS + .12, 84), (FINIS + .24, 88), (FINIS + .55, 76)): put("fx", a, lon(n), .09, .1)
for a in (LANJUT, LANJUT + .4): put("fx", a, ciprat(.8, 20), .22, .3)
put("fx", AYUN - .12, desir(.5, 300, 4200), .28)
# narasi: potong rendah, rapatkan dinamika, sedikit ruang
for i, s in enumerate(MULAI):
    w = wave.open(f"{sys.argv[1]}/n{i}.wav"); a = np.frombuffer(w.readframes(w.getnframes()), "<i2") / 32768.; a = resample_poly(a, SR, w.getframerate()); a = filt(a, 95, "high"); e = np.sqrt(filt(a * a, 18, o=1).clip(1e-9)); a = a * np.minimum(3., (e / .12 + .05) ** -.38) ; a = a + .28 * filt(a, 3200, "high"); a *= .115 / np.sqrt((a[abs(a) > .02] ** 2).mean()); put("vo", s, a, 1.)
ir = T(.5); IR = np.stack([filt(rng.normal(size=len(ir)), [300, 6000], "band") * np.exp(-ir*13) for _ in range(2)], 1); IR /= np.sqrt((IR**2).sum(0)); gema = lambda s: np.stack([fftconvolve(s[:, i], IR[:, i])[:len(s)] for i in (0, 1)], 1)
v = bus["vo"]; e = filt(np.abs(v).max(1), 7, o=1); duck = 1 / (1 + np.clip(e / .05, 0, 1.3)); vo_ = v + .05 * gema(v); lain = (bus["musik"] * .40 + .05 * gema(bus["musik"])) * duck[:, None] + (bus["fx"] * .62 + .10 * gema(bus["fx"])) * (.45 + .55 * duck)[:, None]; o = vo_ + lain
for i, s in enumerate(MULAI): a, b = int(s * SR), int((s + wave.open(f"{sys.argv[1]}/n{i}.wav").getnframes() / 22050) * SR); print(f"n{i} {s:.2f}-{b/SR:.2f} dtk: narasi di atas latar", round(20*np.log10(np.sqrt((vo_[a:b]**2).mean()) / np.sqrt((lain[a:b]**2).mean())), 1), "dB")
o = o[:N]; o = np.stack([filt(o[:, i], 35, "high") for i in (0, 1)], 1); o = np.tanh(o * 1.5) / 1.3; o[-960:] *= np.linspace(1, 0, 960)[:, None]; o[:200] *= np.linspace(0, 1, 200)[:, None]; o *= .8 / np.abs(o).max()
with wave.open(sys.argv[2], "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype("<i2").tobytes())
