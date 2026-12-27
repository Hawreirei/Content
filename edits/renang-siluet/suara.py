"""Musik dan efek suara contoh siluet, semuanya disintesis di sini (bebas dipakai). 120 BPM, 7 detik, mengikuti film.js.
Kalimba, ukulele, bas hangat, ketukan lembut; efek: rana kamera, ombak, karet kacamata, cipratan, gelembung.
suara.py <keluar.wav>"""
import sys, wave, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
SR, B, DUR = 48000, .5, 7.; N = int(DUR * SR); rng = np.random.default_rng(8)
OMBAK, POTONG, JEPRET = 2.0, 4.5, 4.0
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

C, A7, DM, G7 = (67, 72, 76, 79), (67, 73, 76, 81), (69, 72, 77, 81), (67, 71, 74, 77)
AKOR = {4: (C, 36), 6: (A7, 33), 9: (DM, 38), 11: (G7, 31), 13: (C, 36)}
def akor(b): return AKOR[max(k for k in AKOR if k <= b)]
# pembuka tipis di atas video asli
for b, m in ((0, 72), (.5, 76), (1, 79), (2, 76), (2.5, 79), (3, 84)): put("nada", b*B, kalimba(m), .30, .2 if m % 2 else -.2)
for b in np.arange(4, 13, 1.):
    ch, r = akor(b); diam = 7.2 < b < 8
    if not diam: genjreng(b*B, ch, .13); genjreng((b+.58)*B, ch, .085, True, .4)
    bas(b*B, r if b % 2 == 0 or b in AKOR else r+7, .42, .52); put("drum", b*B, TENDANG, .50 if b % 2 == 0 or b >= 9 else .2)
    if b % 2 or b == 8: put("drum", b*B, TEPUK, .26 if b < 9 else .32, .1)
    for h in (0, .5): put("drum", (b+h+.08*(h > 0))*B, KOCOK, .10 if h == 0 else .17, .3)
for b, m in ((4, 84), (4.5, 79), (5, 76), (6, 85), (6.5, 81), (7, 76), (9, 81), (9.5, 84), (10, 86), (10.5, 84), (11, 83), (11.5, 79), (12, 86), (12.5, 83), (13, 84)): put("nada", b*B, kalimba(m), .36, .15)
genjreng(13*B, (60, 67, 72, 76, 79), .17, False, 1.2); bas(13*B, 36, .9, .55); put("drum", 13*B, TENDANG, .5)
# efek
x = T(.07); rana = filt(rng.normal(size=len(x)), [2200, 9000], "band")*(np.exp(-x*170)+.7*np.exp(-np.maximum(0, x-.028)*170)*(x > .028))
for k in range(0, 10): put("fx", k/6, rana, .11, .25)
put("fx", OMBAK-.75, desir(1.15, 220, 2600), .62); put("fx", OMBAK-.12, ciprat(1.2, 40), .30)
x = T(.55); f = 240+520*(x/.55)**1.6; put("fx", JEPRET-.6, np.sin(2*np.pi*np.cumsum(f)/SR + 1.6*np.sin(2*np.pi*31*x))*(x/.55)**1.2*np.minimum(1, (.55-x)/.03), .10, .2)      # karet ditarik
x = T(.16); put("fx", JEPRET, (filt(rng.normal(size=len(x)), [1100, 5200], "band")*np.exp(-x*85)*1.3 + np.sin(2*np.pi*(190*x-260*x*x))*np.exp(-x*26)), .52, .2)
x = T(1.1); put("fx", JEPRET+.05, (np.sin(2*np.pi*hz(96)*x)+.4*np.sin(2*np.pi*hz(103)*x))*np.exp(-x*5.5), .055, .2)
put("fx", POTONG-.05, ciprat(1.1, 34), .42)
for k in range(10, 14): put("fx", k*B+.02, ciprat(.6, 12), .20, .35)
for k in range(5, 9): put("fx", k*B+.02, ciprat(.4, 6), .045, -.3)
for _ in range(70): put("fx", rng.uniform(POTONG+.1, DUR-.15), gelembung(), rng.uniform(.015, .055), rng.uniform(-.6, .6))
x = np.arange(N)/SR; z = filt(rng.normal(size=N), [350, 2400], "band")*(.65+.35*np.sin(2*np.pi*.5*x)); put("alam", 0, z, .016, -.3); put("alam", 0, np.roll(z, SR//3), .016, .3)
r = filt(rng.normal(size=N), [70, 420], "band")*np.clip((x-POTONG)/.1, 0, 1); put("alam", 0, r, .05)

ir = T(1.1); IR = np.stack([filt(rng.normal(size=len(ir)), [280, 6500], "band")*np.exp(-ir*6) for _ in range(2)], 1); IR /= np.sqrt((IR**2).sum(0))
gema = lambda s: np.stack([fftconvolve(s[:, i], IR[:, i])[:len(s)] for i in (0, 1)], 1); hp = lambda s, f: np.stack([filt(s[:, i], f, "high") for i in (0, 1)], 1)
o = hp(bus["nada"], 160)*1.5 + .38*gema(bus["nada"]) + bus["bas"]*.62 + bus["drum"]*.85 + .06*gema(bus["drum"]) + bus["fx"] + .18*gema(bus["fx"]) + bus["alam"]
o = hp(o[:N], 35); o *= .14/np.sqrt((o**2).mean()); o = np.tanh(o*1.2)/1.15; f = int(.35*SR); o[-f:] *= np.linspace(1, 0, f)[:, None]**1.3; o[:200] *= np.linspace(0, 1, 200)[:, None]; o *= .68/np.abs(o).max()
with wave.open(sys.argv[1], "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o*32767).astype("<i2").tobytes())
