"""Musik dan efek suara film siluet, semuanya disintesis di sini (bebas dipakai). 120 BPM, 30 detik, mengikuti film.js.
Kalimba, ukulele, bas hangat, ketukan lembut; efek: rana kamera, ombak, karet kacamata, cipratan, gelembung.
suara.py <keluar.wav>"""
import sys, wave, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
SR, B, DUR = 48000, .5, 30.; N = int(DUR * SR); rng = np.random.default_rng(8)
OMBAK, POTONG, JEPRET, FINIS, OMBAK2 = 2.0, 4.5, 4.0, 23., 26.67
SKOR, AIR = (7.5, 13.5, 18., 23.), ((4.5, 7.), (18.5, 24.5))   # saat angka berubah; saat kamera di bawah air
hz = lambda m: 440 * 2 ** ((m - 69) / 12); T = lambda d: np.arange(int(d * SR)) / SR
filt = lambda x, f, t="low", o=2: sosfilt(butter(o, np.array(f) / (SR / 2), t, output="sos"), x)
bus = {k: np.zeros((N + 3 * SR, 2)) for k in ("nada", "bas", "drum", "fx", "alam")}

def put(k, s, x, g=1., pan=0.):
    i = int(round(s * SR)); x = x[:len(bus[k]) - i]
    for c, w in enumerate((np.cos, np.sin)): bus[k][i:i + len(x), c] += x * g * w((pan + 1) * np.pi / 4) * 1.414

def kalimba(m, d=1.5):
    x = T(d); f = hz(m); return (np.sin(2*np.pi*f*x) * np.exp(-x*3.4) + .28*np.sin(2*np.pi*f*2.01*x) * np.exp(-x*7) + .16*np.sin(2*np.pi*f*5.8*x) * np.exp(-x*26) + .05*filt(rng.normal(size=len(x)), 3000) * np.exp(-x*160)) * np.minimum(1, x/.002) * np.minimum(1, (d-x)/.05)

def senar(m, d=.8, br=.5, dec=.9945):
    P = SR / hz(m) - .5; L = int(P); fr = P - L; ex = np.zeros(int(d*SR)); z = lfilter([br], [1, br-1], rng.uniform(-1, 1, L)); z -= z.mean(); ex[:L] = z - np.roll(z, int(L*.18)) * .6
    a = np.zeros(L+3); a[0] = 1; a[L] = -dec*.5*(1-fr); a[L+1] = -dec*.5; a[L+2] = -dec*.5*fr; y = lfilter([1], a, ex) * np.minimum(1, (d - T(d)[:len(ex)]) / .03); return y / np.abs(y).max()

def genjreng(s, ch, g, naik=False, d=.7):
    for i, m in enumerate(ch[::-1] if naik else ch): put("nada", s + i*(.009 if naik else .013), senar(m, d, .6 if naik else .48), g*(.85+.15*rng.random()), -.3+.12*i)

def bas(s, m, d, g=.5):
    x = T(d+.05); f = hz(m); y = np.tanh(sum(np.sin(2*np.pi*f*k*x)/k**1.6*np.exp(-x*(2+2.4*k)) for k in (1, 2, 3, 4))*1.2); put("bas", s, y*np.minimum(1, x/.005)*np.minimum(1, (d+.05-x)/.04), g)

t = T(.28); TENDANG = np.sin(2*np.pi*(50*t + 2.7*(1-np.exp(-t*36))))*np.exp(-t*12)
t = T(.2); TEPUK = filt(rng.normal(size=len(t)), [900, 6500], "band")*(np.exp(-t*30)+sum(np.exp(-((t-d)/.002)**2) for d in (.004, .012, .021)))
t = T(.06); KOCOK = filt(rng.normal(size=len(t)), 7000, "high")*np.minimum(1, t/.01)*np.exp(-t*60)

def desir(d, lo, hi):   # sapuan pita frekuensi naik lalu turun
    n = int(d*SR); z = rng.normal(size=n); o = np.zeros(n); h = n//36
    for i in range(37):
        a, e = i*h, min(n, (i+2)*h); f = lo*(hi/lo)**np.sin(np.pi*min(1, i/36)*.75)
        if e > a+16: o[a:e] += filt(z[a:e], [f, min(f*2.6, 20000)], "band", 1)*np.hanning(e-a)
    return o*np.sin(np.pi*np.arange(n)/n)**1.3

def ciprat(d=.9, tetes=22):
    x = T(d); s = filt(rng.normal(size=len(x)), [600, 9000], "band")*np.minimum(1, x/.01)*np.exp(-x*8) + .7*filt(rng.normal(size=len(x)), [160, 800], "band")*np.exp(-x*11)
    for _ in range(tetes):
        y = T(.05); f = rng.uniform(700, 2300); w = np.sin(2*np.pi*(f*y+f*6*y*y))*np.exp(-y*95); i = int((.05+rng.exponential(.18))*SR)
        if i+len(w) < len(s): s[i:i+len(w)] += w*rng.uniform(.05, .2)
    return s

def gelembung(): d = rng.uniform(.03, .08); x = T(d); f = rng.uniform(260, 900); return np.sin(2*np.pi*(f*x + f*4*x*x))*np.sin(np.pi*x/d)**.7

C, A7, DM, G7, AM, F = (67, 72, 76, 79), (67, 73, 76, 81), (69, 72, 77, 81), (67, 71, 74, 77), (69, 72, 76, 81), (69, 72, 77, 81)
AKOR = {4: (C, 36), 6: (A7, 33), 9: (DM, 38), 11: (G7, 31), 13: (C, 36), 16: (AM, 33), 18: (F, 41), 20: (DM, 38), 22: (G7, 31), 23: (C, 36), 25: (A7, 33), 27: (DM, 38), 28: (F, 41), 30: (G7, 31), 32: (C, 36), 34: (A7, 33), 36: (DM, 38),
        37: (AM, 33), 39: (F, 41), 41: (C, 36), 43: (G7, 31), 46: (C, 36), 48: (F, 41), 49: (DM, 38), 51: (G7, 31), 52: (F, 41), 53: (G7, 31), 54: (C, 36), 56: (F, 41), 57: (G7, 31), 58: (C, 36)}
def akor(b): return AKOR[max(k for k in AKOR if k <= b)]
NADA = """0 72 .5 76 1 79 2 76 2.5 79 3 84 4 84 4.5 79 5 76 6 85 6.5 81 7 76 9 81 9.5 84 10 86 10.5 84 11 83 11.5 79 12 86 12.5 83 13 84 14 88 14.5 84 15 79 15.5 84 16 81 16.5 84 17 88 18 89 18.5 84 19 81 19.5 84 20 86 20.5 81 21 77 22 83 22.5 86
23 84 23.5 79 24 76 24.5 79 25 85 25.5 81 26 76 26.5 81 27 86 27.5 89 28 84 29 81 29.5 77 30 79 31 83 31.5 86 32 84 32.5 79 33 76 33.5 79 34 85 34.5 81 35 88 35.5 85 36 86 36.5 89 37 88 37.5 84 38 81 38.5 84 39 89 39.5 84 40 81 40.5 84 41 88 41.5 84 42 79 42.5 84
43 86 43.5 83 44 86 44.5 89 46 91 46.5 88 47 84 47.5 88 48 89 48.5 84 49 86 49.5 81 50 77 51 83 51.5 86 52 84 53 83 53.5 86 54 88 54.5 84 55 79 55.5 84 56 81 56.5 84 57 83 57.5 86 58 84 58.25 88 58.5 91""".split()
for b, m in zip(map(float, NADA[::2]), map(int, NADA[1::2])): put("nada", b*B, kalimba(m), .30 if b < 4 else .40 if 46 <= b < 49 or b >= 54 else .36, .2 if m % 2 else -.1)
for b in range(4, 58):
    ch, r = akor(b); santai = 28 <= b < 32; kejar = 41 <= b < 45; pecah = 46 <= b < 49 or b >= 54
    if 7.2 < b < 8 or b == 45: continue                                                                  # jeda: sebelum karet dijepret dan sebelum menyentuh finis
    genjreng(b*B, ch, .10 if santai else .15 if pecah else .13); genjreng((b+.58)*B, ch, .06 if santai else .09, True, .4)
    bas(b*B, r if b % 2 == 0 or b in AKOR else r+7, .42, .40 if santai else .54)
    if santai: put("drum", (b+.5)*B, KOCOK, .14, .3); continue
    put("drum", b*B, TENDANG, .50 if b % 2 == 0 or b >= 9 else .2)
    if b % 2 or b == 8 or kejar: put("drum", b*B, TEPUK, .26 if b < 9 else .32, .1)
    if kejar and b >= 43: put("drum", (b+.5)*B, TEPUK, .22, -.1)
    for h in (0, .25, .5, .75) if kejar else (0, .5): put("drum", (b+h+.08*(h == .5 and not kejar))*B, KOCOK, .10 if h == 0 else .16, .3)
genjreng(46*B, (60, 67, 72, 76, 79), .16, False, 1.2); genjreng(58*B, (60, 67, 72, 76, 79, 84), .19, False, 1.7); bas(58*B, 36, 1.2, .58); put("drum", 58*B, TENDANG, .55); put("drum", 58*B, TEPUK, .3)

# ---- efek, terkunci ke gambar ----
x = T(.07); rana = filt(rng.normal(size=len(x)), [2200, 9000], "band")*(np.exp(-x*170)+.7*np.exp(-np.maximum(0, x-.028)*170)*(x > .028))
for k in range(0, 10): put("fx", k/6, rana, .11, .25)
for o in (OMBAK, OMBAK2): put("fx", o-.75, desir(1.15, 220, 2600), .62); put("fx", o-.12, ciprat(1.2, 40), .30)
put("fx", 26.9, rana, .42); put("fx", 26.98, rana, .2)                                                    # foto asli dijepret
x = T(.55); f = 240+520*(x/.55)**1.6; put("fx", JEPRET-.6, np.sin(2*np.pi*np.cumsum(f)/SR + 1.6*np.sin(2*np.pi*31*x))*(x/.55)**1.2*np.minimum(1, (.55-x)/.03), .10, .2)      # karet ditarik
x = T(.16); put("fx", JEPRET, (filt(rng.normal(size=len(x)), [1100, 5200], "band")*np.exp(-x*85)*1.3 + np.sin(2*np.pi*(190*x-260*x*x))*np.exp(-x*26)), .52, .2)
lonceng = lambda m, d=1.1: (np.sin(2*np.pi*hz(m)*T(d))+.4*np.sin(2*np.pi*hz(m+7)*T(d)))*np.exp(-T(d)*5.5)*np.minimum(1, T(d)/.002)
put("fx", JEPRET+.05, lonceng(96), .055, .2)
for i, s in enumerate(SKOR): put("fx", s, lonceng(84+(0, 2, 4, 7)[i]), .10, -.2); put("fx", s+.09, lonceng(91+(0, 2, 4, 5)[i]), .10, -.1)
put("fx", POTONG-.05, ciprat(1.1, 34), .42)
for s, g, p in ((7.08, .46, 0), (9.06, .48, -.2), (24.56, .50, .3)): put("fx", s, ciprat(1.1, 36), g, p)     # muncul dari air
for k in range(10, 14): put("fx", k*B+.02, ciprat(.6, 12), .20, .35)
for k in range(5, 9): put("fx", k*B+.02, ciprat(.4, 6), .045, -.3)
x = T(.12); kibas = filt(rng.normal(size=len(x)), [500, 2600], "band")*np.sin(np.pi*x/.12)**2
for k in range(6): put("fx", 9.55+k*np.pi/11, kibas, .10, -.4)                                             # melambai
for a, m in ((11.5, .5), (16., .5)):                                                                     # dari atas: kayuhan dan sentuh dinding
    for k in range(5): put("fx", a+.05+k*m, ciprat(.4, 8), .13, -.35); put("fx", a+.28+k*m*.91, ciprat(.4, 8), .11, .35)
for s, p in ((12.5, -.35), (13.5, -.35), (13.04, .35), (17., -.35), (18., -.3), (17.16, .35), (18.2, .35)): put("fx", s, ciprat(.6, 14), .24, p)
for k in range(5):                                                                                      # kacamata digosok: mencicit pelan
    d = .11; x = T(d); f = (980, 1180)[k % 2] + 420*np.sin(np.pi*x/d); put("fx", 14.1+k*np.pi/17, (np.sin(2*np.pi*np.cumsum(f)/SR)+.3*np.sin(4*np.pi*np.cumsum(f)/SR))*np.sin(np.pi*x/d)**1.5, .035, .2)
for s, m in ((15.05, 100), (15.18, 103), (15.34, 107)): put("fx", s, lonceng(m, .8), .045, .3)              # kinclong
for k in range(37, 45): put("fx", k*B+.02, ciprat(.6, 12), .18, .2)
for k in range(9, 24):
    s = 18+(k/2-.12)/1.5
    if 19.6 < s < 22.4: put("fx", s, ciprat(.5, 12), .26 if 20.95 < s < 21.98 else .06+.045*(s-19.6), .1 if 20.95 < s < 21.98 else -.4)
x = T(.6); put("fx", 22.4, filt(rng.normal(size=len(x)), [120, 900], "band")*(x/.6)**2*np.minimum(1, (.6-x)/.02), .5); f = 200+500*(x/.6)**2; put("fx", 22.4, np.sin(2*np.pi*np.cumsum(f)/SR)*(x/.6)**2*np.minimum(1, (.6-x)/.02), .05)   # tahan napas sebelum finis
x = T(.5); put("fx", FINIS, np.sin(2*np.pi*(46*x+4.2*(1-np.exp(-x*26))))*np.exp(-x*8), .62); put("fx", FINIS, ciprat(1.3, 46), .62, .2)
for k, g in ((0, 1), (.05, .7), (.13, .6)): x = T(.05); put("fx", 24.42+k, filt(rng.normal(size=len(x)), [700, 5000], "band")*np.exp(-x*90), .34*g, k*4-.3)       # konfeti
for k in range(5):                                                                                      # ngos-ngosan
    for o, lo, hi, g in ((0, 500, 1900, .20), (.33, 900, 3200, .13)): x = T(.27); put("fx", 24.72+k*2*np.pi/9.5/1. + o, filt(rng.normal(size=len(x)), [lo, hi], "band")*np.sin(np.pi*x/.27)**2, g*(1-ramp if (ramp := .12*k) else 1), .3)
for s in (27., 28., 28.5): x = T(.12); put("fx", s, np.sin(2*np.pi*(420*x+900*x*x))*np.sin(np.pi*x/.12)**.8*np.exp(-x*14), .16)
for a, z in AIR:
    for _ in range(int(28*(z-a))): put("fx", rng.uniform(a+.1, z-.15), gelembung(), rng.uniform(.015, .055), rng.uniform(-.6, .6))
x = np.arange(N)/SR; z = filt(rng.normal(size=N), [350, 2400], "band")*(.65+.35*np.sin(2*np.pi*.5*x)); put("alam", 0, z, .016, -.3); put("alam", 0, np.roll(z, SR//3), .016, .3)
r = filt(rng.normal(size=N), [70, 420], "band")*sum(np.clip((x-a)/.1, 0, 1)*np.clip((z-x)/.1, 0, 1) for a, z in AIR); put("alam", 0, r, .05)

ir = T(1.1); IR = np.stack([filt(rng.normal(size=len(ir)), [280, 6500], "band")*np.exp(-ir*6) for _ in range(2)], 1); IR /= np.sqrt((IR**2).sum(0))
gema = lambda s: np.stack([fftconvolve(s[:, i], IR[:, i])[:len(s)] for i in (0, 1)], 1); hp = lambda s, f: np.stack([filt(s[:, i], f, "high") for i in (0, 1)], 1)
o = hp(bus["nada"], 160)*1.5 + .38*gema(bus["nada"]) + bus["bas"]*.62 + bus["drum"]*.85 + .06*gema(bus["drum"]) + bus["fx"] + .18*gema(bus["fx"]) + bus["alam"]
o = hp(o[:N], 35); o *= .14/np.sqrt((o**2).mean()); o = np.tanh(o*1.2)/1.15; f = int(.5*SR); o[-f:] *= np.linspace(1, 0, f)[:, None]**1.3; o[:200] *= np.linspace(0, 1, 200)[:, None]; o *= .74/np.abs(o).max()
with wave.open(sys.argv[1], "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o*32767).astype("<i2").tobytes())
