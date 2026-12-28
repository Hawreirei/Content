"""Musik 45 detik: 128 BPM, 24 birama, C mayor. Ukulele, siulan, kalimba, bas, tepuk, plus efek air tipis. Semua disintesis, tanpa narasi.
Ketukan terkunci ke gambar: jepret (ketuk 11), menyelam (13), waktu berhenti (38-45), senyum jadi (57), kedip (59, 60), tos (74).   python musik.py <keluar.wav>"""
import sys, wave, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
SR, B, DUR = 48000, 60 / 128, 45.; N = int(DUR * SR); rng = np.random.default_rng(11); T = lambda d: np.arange(int(d * SR)) / SR; hz = lambda m: 440 * 2 ** ((m - 69) / 12); TAU = 2 * np.pi
filt = lambda x, f, t="low", o=2: sosfilt(butter(o, np.array(f) / (SR / 2), t, output="sos"), x)
bus = {k: np.zeros((N + 4 * SR, 2)) for k in ("uke", "siul", "kal", "bas", "drum", "fx")}
def put(k, s, x, g=1., pan=0.):
    i = int(round(max(0, s) * SR)); x = x[:len(bus[k]) - i]
    for c, w in enumerate((np.cos, np.sin)): bus[k][i:i + len(x), c] += x * g * w((pan + 1) * np.pi / 4) * 1.414
# ---- alat musik ----
_s = {}
def senar(m, d=.9, br=.55, dec=.9950):          # petikan dawai nilon (Karplus-Strong) + badan kayu
    if (m, d, br) in _s: return _s[m, d, br]
    P = SR / hz(m) - .5; L = int(P); fr = P - L; ex = np.zeros(int(d * SR)); z = lfilter([br], [1, br - 1], rng.uniform(-1, 1, L)); z -= z.mean(); ex[:L] = z - np.roll(z, int(L * .2)) * .7
    a = np.zeros(L + 3); a[0] = 1; a[L] = -dec * .5 * (1 - fr); a[L + 1] = -dec * .5; a[L + 2] = -dec * .5 * fr; y = lfilter([1], a, ex); y = y + .5 * filt(y, [280, 620], "band") + .25 * filt(y, [1500, 3200], "band"); y *= np.minimum(1, (d - T(d)[:len(ex)]) / .05); y /= np.abs(y).max(); _s[m, d, br] = y; return y
def genjreng(b, ch, g=1., naik=False, redam=False):
    s = b * B + rng.normal(0, .003)
    for i, m in enumerate(ch[::-1] if naik else ch): x = senar(m, .16 if redam else .75, .6 if naik else .5); put("uke", s + i * (.007 if naik else .011), x * (np.exp(-T(len(x) / SR)[:len(x)] * 26) if redam else 1), g * (.88 + .12 * rng.random()), -.35 + .14 * i)
def petik(b, m, g=1., pan=-.2, d=1.): put("uke", b * B, senar(m, d, .65), g, pan)
def siul(b, urut, g=1.):                        # siulan: nada menyambung, getar pelan, sedikit napas
    tot = sum(d for _, d in urut) * B; n = int(tot * SR); f = np.zeros(n); amp = np.zeros(n); i = 0
    for m, d in urut:
        k = int(d * B * SR); k = min(k, n - i)
        if m: f[i:i + k] = m; e = np.minimum(1, np.arange(k) / (.022 * SR)) * np.minimum(1, (k - np.arange(k)) / (.05 * SR)); amp[i:i + k] = e * (.82 + .18 * np.exp(-np.arange(k) / (.12 * SR)))
        else: f[i:i + k] = f[i - 1] if i else 72
        i += k
    f = filt(np.concatenate([np.full(2000, f[0]), f]), 16, o=1)[2000:]; x = np.arange(n) / SR; f = f + .16 * np.sin(TAU * 5.6 * x) * np.clip(filt(amp, 4, o=1) * 1.4 - .4, 0, 1); ph = np.cumsum(hz(f)) / SR; y = np.sin(TAU * ph) + .10 * np.sin(TAU * 2 * ph) + .03 * np.sin(TAU * 3 * ph); nap = filt(rng.normal(size=n), [1500, 5200], "band") * .10; put("siul", b * B, (y + nap) * amp, g, .08)
def kal(b, m, g=1., pan=.25, d=1.5): x = T(d); f = hz(m); put("kal", b * B, (np.sin(TAU*f*x)*np.exp(-x*3.6) + .30*np.sin(TAU*f*2.01*x)*np.exp(-x*8) + .14*np.sin(TAU*f*5.8*x)*np.exp(-x*30) + .04*filt(rng.normal(size=len(x)), 3500)*np.exp(-x*180)) * np.minimum(1, x/.002) * np.minimum(1, (d-x)/.05), g, pan)
def lonceng(b, m, g=1., pan=.3, d=1.1): x = T(d); f = hz(m); put("kal", b * B, np.sin(TAU*f*x + 1.6*np.exp(-x*9)*np.sin(TAU*f*3.5*x)) * np.exp(-x*4.6) * np.minimum(1, x/.002), g, pan)
def bas(b, m, d=.42, g=1.): x = T(d * B / .46875 + .04); f = hz(m); y = np.tanh(1.7 * (np.sin(TAU*f*x) + .42*np.sin(2*TAU*f*x)*np.exp(-x*7) + .16*np.sin(3*TAU*f*x)*np.exp(-x*12))) * np.exp(-x*2.6); put("bas", b * B, y * np.minimum(1, x/.005) * np.minimum(1, (x[-1]-x)/.04), g)
t = T(.30); TENDANG = np.sin(TAU*(49*t + 3*(1 - np.exp(-t*34)))) * np.exp(-t*11) + .15*filt(rng.normal(size=len(t)), 3000)*np.exp(-t*200); t = T(.22); TEPUK = [filt(rng.normal(size=len(t)), [950, 5200], "band") * (np.exp(-t*34) + sum(np.exp(-((t - d)/.0022)**2)*1.2 for d in (.003, .011 + .002*k, .020 + .001*k))) for k in range(4)]
t = T(.07); KOCOK = filt(rng.normal(size=len(t)), [5500, 14000], "band") * np.minimum(1, t/.012) * np.exp(-t*55); t = T(.12); KAYU = np.sin(TAU*(820*t)) * np.exp(-t*55) + .5*np.sin(TAU*1340*t)*np.exp(-t*70); t = T(.05); JENTIK = filt(rng.normal(size=len(t)), [1800, 7000], "band")*np.exp(-t*110)
def dr(b, x, g, pan=0.): put("drum", b * B, x, g * (.92 + .16 * rng.random()), pan)
# ---- harmoni: 1 akor per birama ----
C, G, AM, F, DM, E7 = (67, 60, 64, 72), (67, 62, 67, 71), (69, 60, 64, 69), (69, 60, 65, 69), (69, 62, 65, 69), (68, 62, 64, 71); DASAR = {C: 36, G: 31, AM: 33, F: 29, DM: 38, E7: 40}
AK = [C, C, AM, F,  C, AM, F, G,  C, AM, AM, F,  C, G, AM, F,  C, G, C, C,  F, G, C, C]       # 24 birama
def ritme(ba, pola="penuh", g=1.):
    ch = AK[ba]; b0 = 4 * ba; r = DASAR[ch]
    if pola in ("penuh", "ringan"):
        for q, naik, v in ((0, 0, 1.), (1, 0, .72), (1.5, 1, .62), (2.5, 1, .66), (3, 0, .80), (3.5, 1, .60)): genjreng(b0 + q, ch, g * v * .16, bool(naik))
        for q in (.75, 2.0): genjreng(b0 + q, ch, g * .10, False, True)
        for q, m in ((0, r), (1.5, r + 7), (2, r + 12), (3.5, r + 7)): bas(b0 + q, m + (12 if r < 33 else 0), .36, g * .42)
        for q in range(8): dr(b0 + q / 2 + (.04 if q % 2 else 0), KOCOK, .20 if q % 2 else .11, .35)
    if pola == "penuh":
        for q in (0, 2, 2.5): dr(b0 + q, TENDANG, .52 if q != 2.5 else .30)
        for q in (1, 3): dr(b0 + q, TEPUK[int(rng.integers(4))], .34, .12)
# birama 0: pembuka langsung bernada
petik(0, 72, .30); genjreng(0, C, .17); ritme(0, "penuh", .95); siul(0, [(79, .5), (76, .5), (79, .5), (81, .5), (79, 1), (76, .5), (72, .5)], .15)
ritme(1, "penuh"); siul(4, [(74, .5), (76, .5), (77, .5), (76, .5), (74, 1), (0, 1)], .15)
# birama 2: karet ditarik -> musik menahan napas -> jepret di ketuk 11
for q, m in ((8, 69), (8.5, 72), (9, 76), (9.5, 81)): petik(q, m, .26)
bas(8, 45, .5, .42); [dr(8 + q, KAYU, .10 + .03 * q, .3) for q in range(3)]; genjreng(11, C, .15, False, True); dr(12, TENDANG, .6)
for q, m in ((11.5, 84), (11.75, 88), (12, 91)): lonceng(q, m, .06)
# birama 3-7: di bawah air (disaring), arpeggio kalimba
pola = (0, 2, 3, 1, 2, 3, 2, 1)
for ba in range(3, 8):
    ch = sorted(AK[ba]); ritme(ba, "ringan", .85)
    for q in range(8): kal(4 * ba + q / 2, ch[pola[q]] + 12, .16 if q % 2 else .21, .3 * np.sin(q))
    if ba >= 5: dr(4 * ba, TENDANG, .45); dr(4 * ba + 2, TENDANG, .35); [dr(4 * ba + q, TEPUK[q % 4], .20) for q in (1, 3)]
for b, m in ((20, 84), (21.5, 88), (22, 86), (24, 81), (25.5, 84), (26, 88), (27, 91), (28, 89), (29, 88), (30, 86), (31, 83)): lonceng(b, m, .085, -.25)
# birama 8: rekaman asli, penuh
ritme(8); siul(32, [(84, .5), (79, .5), (81, .5), (79, .5), (76, 1), (79, 1)], .15)
# birama 9: ciprat -> ketuk 38 waktu berhenti; 10-11 melayang; 45 jatuh lagi
for q, m in ((36, 69), (36.5, 72), (37, 76), (37.5, 81)): petik(q, m, .24)
dr(36, TENDANG, .5); dr(37, TEPUK[0], .32); bas(36, 45, .4, .42)
for i, m in enumerate((93, 88, 84, 81, 86, 84, 81, 77, 84, 81, 88, 84, 89, 93)): kal(38 + i * .5, m, .15 - .003 * i, .7 * np.sin(i * 1.7), 2.2); lonceng(38.25 + i * .5, m - 12, .022, -.6 * np.sin(i), 1.6)
for m, g in ((57, .05), (64, .045), (69, .04), (72, .035)): x = T(3.4); put("kal", 38 * B, np.sin(TAU*hz(m)*x + .5*np.sin(TAU*.7*x)) * np.minimum(1, x/.5) * np.minimum(1, (3.4 - x)/.5), g, (m % 5 - 2) * .25)
for q in np.arange(45, 48, .5): genjreng(q, F, .10 + .02 * (q - 45), bool(q % 1)); dr(q, TEPUK[int(2 * q) % 4], .14 + .05 * (q - 45))
dr(45, TENDANG, .6); bas(45, 41, .5, .5); [dr(47 + q / 4, TEPUK[q % 4], .2 + .05 * q) for q in range(4)]
# birama 12-15: tema siulan (senyum dari atas)
TEMA = [(79, .5), (76, .5), (72, .5), (76, .5), (79, .5), (81, .5), (79, 1), (77, .5), (74, .5), (71, .5), (74, .5), (79, 1.5), (0, .5)]; siul(48, TEMA, .17); [ritme(b) for b in (12, 13)]
ritme(14); siul(56, [(84, 1), (81, .5), (79, .5), (0, 2)], .17); lonceng(57, 84, .12); lonceng(57, 91, .08)
for q, m in ((59, 96), (60, 100)): lonceng(q, m, .12, .4); dr(q, KAYU, .30, .4)               # mata berkedip
ritme(15); siul(61, [(77, .5), (79, .5), (81, .5), (83, .5), (84, 1)], .15)
# birama 16-17: potongan cepat, tepuk
for ba in (16, 17): ritme(ba); [dr(4 * ba + q + .5, TEPUK[q], .16, -.3) for q in range(4)]
siul(64, [(84, .5), (84, .5), (81, .5), (84, .5), (88, 1), (84, 1), (83, .5), (83, .5), (79, .5), (83, .5), (86, 1), (0, 1)], .16)
# birama 18: ancang-ancang -> tos di ketuk 74 -> melayang -> 78 jalan lagi
for q, m in ((72, 72), (72.5, 76), (73, 79), (73.5, 84)): petik(q, m, .26); dr(q, KAYU, .16)
genjreng(74, C, .20); genjreng(74, tuple(m + 12 for m in C), .10); dr(74, TENDANG, .65); dr(74, TEPUK[1], .55); bas(74, 48, .9, .5)
for i, m in enumerate((96, 91, 88, 84, 88, 91, 84)): kal(74.5 + i * .5, m, .14, .6 * np.sin(i * 2.1), 2.)
[dr(77 + q / 4, TEPUK[q % 4], .14 + .05 * q) for q in range(4)]; ch = C
for q, naik, v in ((78, 0, 1.), (78.5, 1, .7), (79, 0, .9), (79.5, 1, .7)): genjreng(q, C, .16 * v, bool(naik))
dr(78, TENDANG, .55); dr(79, TEPUK[2], .34); bas(78, 48, .4, .44); bas(79.5, 43, .3, .4)
[ritme(b) for b in (20, 21)]; siul(80, [(81, .5), (84, .5), (89, 1), (88, .5), (84, .5), (81, 1), (83, .5), (86, .5), (91, 1), (88, .5), (86, .5), (83, 1)], .17)
for b, m in ((80, 77), (82, 81), (84, 79), (86, 83)): lonceng(b, m + 12, .07)
# birama 22-23: penutup, menyambung ke awal
ritme(22); siul(88, [(84, .5), (79, .5), (76, .5), (79, .5), (84, 1.5), (0, .5)], .17); lonceng(88, 96, .08)
for q, m in ((92, 72), (92.5, 76), (93, 79), (93.5, 76)): petik(q, m, .26)
genjreng(92, C, .15); genjreng(94, G, .15); bas(92, 48, .5, .44); bas(94, 43, .5, .44); dr(92, TENDANG, .5); [dr(q, TEPUK[int(q) % 4], .3) for q in (93, 95)]; [dr(95 + q / 4, KOCOK, .2 + .04 * q, .3) for q in range(4)]; petik(94, 74, .24); petik(94.5, 77, .24); petik(95, 79, .26); petik(95.5, 83, .26)
# ---- efek air tipis, terkunci ke gambar ----
def ciprat(d=.9, tetes=22):
    x = T(d); s = filt(rng.normal(size=len(x)), [600, 9000], "band") * np.minimum(1, x/.01) * np.exp(-x*8) + .6*filt(rng.normal(size=len(x)), [160, 800], "band") * np.exp(-x*11)
    for _ in range(tetes):
        y = T(.05); f = rng.uniform(700, 2300); w = np.sin(TAU*(f*y + f*6*y*y)) * np.exp(-y*95); i = int((.05 + rng.exponential(.18)) * SR)
        if i + len(w) < len(s): s[i:i + len(w)] += w * rng.uniform(.05, .2)
    return s
def desir(d, lo, hi):
    n = int(d * SR); z = rng.normal(size=n); o = np.zeros(n); h = n // 36
    for i in range(37):
        a, e = i * h, min(n, (i + 2) * h); f = lo * (hi / lo) ** np.sin(np.pi * min(1, i / 36) * .75)
        if e > a + 16: o[a:e] += filt(z[a:e], [f, min(f * 2.6, 20000)], "band", 1) * np.hanning(e - a)
    return o * np.sin(np.pi * np.arange(n) / n) ** 1.3
def gel(): d = rng.uniform(.03, .08); x = T(d); f = rng.uniform(260, 900); return np.sin(TAU*(f*x + f*4*x*x)) * np.sin(np.pi*x/d) ** .7
fx = lambda s, x, g, p=0.: put("fx", s, x, g, p)
fx(2.3, desir(1.0, 200, 2200), .16); d = 1.3; x = T(d); f = 210 + 420*(x/d)**1.8; fx(5.156 - d, np.sin(TAU*np.cumsum(f)/SR + 1.7*np.sin(TAU*(18 + 16*x/d)*x)) * (x/d)**1.4 * np.minimum(1, (d-x)/.03), .06, .2)
x = T(.18); fx(5.156, (filt(rng.normal(size=len(x)), [1000, 5200], "band")*np.exp(-x*80)*1.4 + np.sin(TAU*(190*x - 260*x*x))*np.exp(-x*24)), .55, .2); x = T(.5); fx(5.17, np.sin(TAU*(150*x + 5*np.sin(TAU*13*x)*np.exp(-x*6)))*np.exp(-x*8), .12, .2)
fx(5.55, desir(.6, 300, 3000), .20); fx(6.05, ciprat(1.2, 40), .36)
for _ in range(170): fx(rng.uniform(6.2, 14.9), gel(), rng.uniform(.012, .045), rng.uniform(-.7, .7))
for c in (9.375, 15.0): fx(c - .35, desir(.7, 300, 5000), .20); [fx(c + rng.normal(-.05, .13), gel(), rng.uniform(.03, .09), rng.uniform(-.8, .8)) for _ in range(40)]
fx(15.05, ciprat(.8, 24), .18); fx(17.40, ciprat(1.1, 40), .42, -.1); x = T(.8); fx(17.80, np.sin(TAU*(95*x - 42*x*x))*np.exp(-x*4), .22); fx(17.9, desir(1.0, 180, 1700), .13); fx(19.3, desir(.9, 180, 1700), .11); fx(21.09, ciprat(1.2, 44), .46, .1); fx(21.90, ciprat(.9, 30), .34, .25); fx(22.2, desir(.6, 300, 4500), .20)
for k in range(12): fx(22.7 + k * .32, ciprat(.4, 8), .07, -.4 if k % 2 else .4)
fx(26.72, ciprat(1.2, 40), .32); fx(28.95, desir(1.0, 250, 4200), .24); fx(29.85, ciprat(.9, 26), .22)
for s in (30.0, 30.94, 31.875, 32.81): fx(s, ciprat(.6, 14), .11, rng.uniform(-.4, .4))
fx(34.69, ciprat(1.2, 46), .38); fx(36.5, desir(.8, 200, 2200), .14); fx(39.2, desir(.5, 300, 4200), .16); x = T(.07); [fx(q * B, filt(rng.normal(size=len(x)), [2200, 9000], "band")*(np.exp(-x*170) + .7*np.exp(-np.maximum(0, x - .028)*170)*(x > .028)), .42, p) for q, p in ((88, 0), (89, -.25), (90, .25))]; fx(44.35, desir(.6, 300, 4000), .20)
# ---- campur ----
x = np.arange(N + 4 * SR) / SR; basah = np.clip((x - 6.08)/.08, 0, 1) * np.clip((15.0 - x)/.12, 0, 1)
for k, fc, sisa in (("uke", 900, .35), ("bas", 700, .8), ("drum", 800, .30)):
    m = bus[k]; r = np.stack([filt(m[:, i], fc, o=3) for i in (0, 1)], 1) * 1.15 + m * sisa * .4; bus[k] = m * (1 - basah)[:, None] + r * basah[:, None]
ir = T(1.3); IR = np.stack([filt(rng.normal(size=len(ir)), [300, 6500], "band") * np.exp(-ir * 5) for _ in range(2)], 1); IR /= np.sqrt((IR ** 2).sum(0)); gema = lambda s: np.stack([fftconvolve(s[:, i], IR[:, i])[:len(s)] for i in (0, 1)], 1); hp = lambda s, f: np.stack([filt(s[:, i], f, "high") for i in (0, 1)], 1)
G_ = dict(uke=2.6, siul=1.0, kal=1.08, bas=.36, drum=1.0, fx=.95); BASAH = dict(uke=.13, siul=.34, kal=.40, bas=0., drum=.07, fx=.16); JALUR = {k: (hp(bus[k], 170 if k == "uke" else 30) + BASAH[k] * gema(bus[k])) * G_[k] for k in bus}; o = sum(JALUR.values())
o = hp(o[:N], 32); o *= .135 / np.sqrt((o ** 2).mean()); o = np.tanh(o * 1.25) / 1.18; o[:240] *= np.linspace(0, 1, 240)[:, None]; o[-2400:] *= np.linspace(1, 0, 2400)[:, None]; o *= .80 / np.abs(o).max()
if __name__ == "__main__":
    with wave.open(sys.argv[1], "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype("<i2").tobytes())
    e = [20 * np.log10(np.sqrt((o[int(k*4*B*SR):int((k+1)*4*B*SR)] ** 2).mean()) + 1e-9) for k in range(24)]; print("dB per birama:", [round(float(v), 1) for v in e])
    db = lambda x: round(float(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)), 1)
    for ba in (0, 4, 6, 10, 13, 16, 20): print("birama", ba, {k: (db(hp(v[int(ba*4*B*SR):int((ba+1)*4*B*SR)], 100)), db(hp(v[int(ba*4*B*SR):int((ba+1)*4*B*SR)], 350))) for k, v in JALUR.items()})          # (umum, speaker ponsel)
    print()
