"""Musik orisinal + efek suara, semuanya disintesis di sini (bebas dipakai). 120 BPM, mengikuti potongan di edl.py.
Ukulele petik, bas, siulan, jentik jari, shaker. Musik berhenti sebentar saat 'Uka: sudah dari tadi.'"""
import sys, wave, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
from edl import BEATS, SCORE, LAPS
from text import CAPS

SR = 48000; B = .5; N = int(BEATS * B * SR); rng = np.random.default_rng(4)
hz = lambda m: 440 * 2 ** ((m - 69) / 12); T = lambda d: np.arange(int(d * SR)) / SR
filt = lambda x, f, t="low", o=2: sosfilt(butter(o, np.array(f) / (SR / 2), t, output="sos"), x)
bus = {k: np.zeros((N + SR * 3, 2)) for k in ("uke", "bass", "drum", "lead", "sfx", "amb")}


def put(k, sec, s, g=1., pan=0.):
    i = int(round(sec * SR)); s = s[:len(bus[k]) - i]
    bus[k][i:i + len(s), 0] += s * g * np.cos((pan + 1) * np.pi / 4) * 1.414; bus[k][i:i + len(s), 1] += s * g * np.sin((pan + 1) * np.pi / 4) * 1.414


_c = {}
def pluck(m, d=.9, br=.5, dec=.994):          # senar Karplus-Strong
    k = (m, d, br, dec)
    if k not in _c:
        f = hz(m); P = SR / f - .5; L = int(P); fr = P - L; n = int(d * SR); ex = np.zeros(n); z = rng.uniform(-1, 1, L); z = lfilter([br], [1, br - 1], z); z -= z.mean()
        pk = int(L * .18); ex[:L] = z - np.roll(z, pk) * .6; g = dec ** (1 if m > 55 else 1)
        a = np.zeros(L + 3); a[0] = 1; a[L] -= g * .5 * (1 - fr); a[L + 1] -= g * .5; a[L + 2] -= g * .5 * fr
        y = lfilter([1], a, ex); y *= np.minimum(1, (d - T(d)[:n]) / .03); _c[k] = y / (np.abs(y).max() + 1e-9)
    return _c[k]


def strum(sec, ch, g, up=False, d=.8, mute=False):
    for i, m in enumerate(ch[::-1] if up else ch):
        put("uke", sec + i * (.009 if up else .013), pluck(m, .12 if mute else d, .62 if up else .5, .97 if mute else .9945), g * (.8 if up else 1) * (.8 + .2 * rng.random()), -.25 + .1 * i)


def bass(sec, m, d, g=.5):
    x = T(d + .05); f = hz(m); s = sum(np.sin(2 * np.pi * f * k * x) / k ** 1.4 * np.exp(-x * (2.4 + 2.6 * k)) for k in (1, 2, 3, 4, 5))
    s = np.tanh(s * 1.3) * np.minimum(1, x / .004) * np.minimum(1, (d + .05 - x) / .04); s[:300] += filt(rng.normal(size=300), 900) * np.linspace(.25, 0, 300); put("bass", sec, s, g)


def whistle(sec, m, d, g=.2, slide=0.):
    x = T(d + .06); f = hz(m) * 2 ** ((slide * np.exp(-x * 22) + .16 * np.sin(2 * np.pi * 5.6 * x) * np.minimum(1, x / .22)) / 12); ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.minimum(1, x / .028) * np.minimum(1, (d + .06 - x) / .06); br = filt(rng.normal(size=len(x)), [hz(m) * .8, min(hz(m) * 1.6, 12000)], "band") * .18
    put("lead", sec, (np.sin(ph) + .07 * np.sin(2 * ph) + br) * env * (.9 + .1 * np.sin(2 * np.pi * 5.6 * x)), g, .12)


t = T(.26); KICK = np.sin(2 * np.pi * (52 * t + 2.6 * (1 - np.exp(-t * 38)))) * np.exp(-t * 13)
t = T(.16); SNAP = filt(rng.normal(size=len(t)), [1500, 5200], "band") * (np.exp(-t * 60) + .8 * np.exp(-((t - .008) / .002) ** 2)) + .35 * np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 95)
t = T(.22); CLAP = filt(rng.normal(size=len(t)), [800, 6500], "band") * (np.exp(-t * 26) + sum(np.exp(-((t - d) / .002) ** 2) for d in (.004, .012, .021)))
t = T(.07); SHK = filt(rng.normal(size=len(t)), 6500, "high") * np.minimum(1, t / .012) * np.exp(-t * 55)
t = T(.09); WOOD = (np.sin(2 * np.pi * 1180 * t) + .5 * np.sin(2 * np.pi * 2790 * t)) * np.exp(-t * 62)

# C A7 Dm7 G7: putaran akor ceria; voicing ukulele (g C E A)
CH = [((67, 72, 76, 79), 36), ((67, 73, 76, 81), 33), ((69, 72, 77, 81), 38), ((67, 71, 74, 77), 31)]
HOOK = [(0, 79, .45, 0), (.5, 76, .25, 0), (.75, 79, .25, 0), (1.5, 81, .4, -1), (2, 79, .9, 0), (3.5, 76, .4, 0),
        (4, 76, .45, 0), (4.5, 79, .4, 0), (5, 81, .7, -1), (6, 85, .4, 0), (6.5, 81, .4, 0), (7, 79, .7, 0)]
HOOK2 = [(0, 81, .4, -1), (.5, 84, .4, 0), (1, 81, .7, 0), (2, 77, .4, 0), (2.5, 81, .4, 0), (3, 74, .7, 0), (4, 79, .4, 0), (4.5, 77, .4, 0), (5, 79, .4, 0), (5.5, 83, .4, 0), (6, 86, .7, -1), (7, 83, .7, 0)]


def groove(b0, b1, lead=None, full=True, clap=False):
    b = b0
    while b < b1:
        q = b - b0; ch, rt = CH[(q // 4) % 4]; k = q % 4; s = b * B; last = b + 1 >= b1
        strum(s, ch, .15); strum(s + .25 * 1.16, ch, .10, True, .5)                      # ayunan ringan
        if k in (1, 3): strum(s + .125 * 1.2, ch, .05, False, .2, True)
        if k == 0: bass(s, rt, .42)
        elif k == 2: bass(s, rt + 7 if rt < 36 else rt - 5, .40)
        elif k == 3: bass(s + .25 * 1.16, rt + (4 if rt in (36, 31) else 3), .2, .34)
        if full:
            if k in (0, 2): put("drum", s, KICK, .52)
            if k == 2 and (q // 4) % 2: put("drum", s + .29, KICK, .34)
            put("drum", s, SHK, .10, .3); put("drum", s + .29, SHK, .16, .3)
        if k in (1, 3): put("drum", s, SNAP, .50, -.15)
        if clap and k in (1, 3): put("drum", s, CLAP, .30, .15)
        if last and full:
            for i in (0, .145, .29, .40): put("drum", s + i, WOOD, .10 + .06 * i, .25)
        b += 1
    if lead:
        L = [(0, HOOK), (8, HOOK2)]; q = 0
        while b0 + q < b1:
            for a, h in L:
                for at, m, d, sl in h:
                    if b0 + q + a + at + .2 < b1: whistle((b0 + q + a + at) * B + (.04 if at % 1 == .5 else 0), m + lead - 12 * (lead > 11), d * B, .15, sl)
            q += 16


groove(0, 8, None, False); groove(8, 15, 12); groove(15, 31, 12, True, False)
for i, (m, r) in enumerate(((67, 43), (66, 42), (65, 41), (64, 40))): put("uke", (31 + i) * B, pluck(m, .5), .26, -.1); bass((31 + i) * B, r - 7, .22, .34); put("drum", (31 + i) * B, WOOD, .17, .3)   # jeda jenaka
groove(35, 54, 12, True, False); groove(54, 66, 12, True, True); groove(66, 81, 12, True, True); groove(81, 84, None, False)
for i, q in enumerate((84, 84.75, 85.5)): strum(q * B, CH[(0, 3, 0)[i]][0], .2, i == 1, 1.); bass(q * B, (36, 31, 36)[i], .5); put("drum", q * B, KICK, .5); put("drum", q * B, CLAP, .28)
groove(86, 88, None, True, True)
for at, m, d, sl in ((86, 79, .4, 0), (86.5, 81, .4, 0), (87, 83, .4, 0), (87.5, 81, .4, 0), (88, 84, 1.6, -2)): whistle(at * B, m, d * B, .16, sl)
strum(88 * B, (60, 67, 72, 76, 79, 84), .22, False, 2.2); bass(88 * B, 36, 1.2, .55); put("drum", 88 * B, KICK, .55); put("drum", 88 * B, CLAP, .3)

# --- efek suara ---
def whoosh(d, lo, hi):
    x = T(d); z = rng.normal(size=len(x)); u = x / d; o = np.zeros_like(x); c = 30; h = len(x) // c
    for i in range(c + 1): a, e = i * h, min(len(x), (i + 2) * h); f = lo * (hi / lo) ** np.sin(np.pi * min(1, i / c) * .6); o[a:e] += filt(z[a:e], [f, min(f * 2.4, 20000)], "band", 1) * np.hanning(e - a) if e > a + 8 else 0
    return o * np.sin(np.pi * u) ** 1.5


def splash(d=1.1, g=1.):
    x = T(d); s = filt(rng.normal(size=len(x)), [500, 9000], "band") * np.minimum(1, x / .012) * np.exp(-x * 5.5) + .6 * filt(rng.normal(size=len(x)), [180, 900], "band") * np.exp(-x * 9)
    for _ in range(26):                                                       # tetes air
        a = .06 + rng.exponential(.22); y = T(.05); f = rng.uniform(700, 2400); w = np.sin(2 * np.pi * (f * y + f * 6 * y * y)) * np.exp(-y * 95); i = int(a * SR)
        if i + len(w) < len(s): s[i:i + len(w)] += w * rng.uniform(.05, .2)
    return s * g


def pop(m): x = T(.09); return np.sin(2 * np.pi * (hz(m) * x + hz(m) * 3 * x * x)) * np.exp(-x * 48) * np.minimum(1, x / .003)
def ding(ms):
    x = T(1.3); o = np.zeros_like(x)
    for j, m in enumerate(ms): y = np.maximum(0, x - j * .075); o += (np.sin(2 * np.pi * hz(m) * y) + .35 * np.sin(2 * np.pi * hz(m) * 2.76 * y) * np.exp(-y * 9)) * np.exp(-y * 4.2) * (x >= j * .075)
    return o
def peluit(d=.5): x = T(d); f = 2750 + 60 * np.sign(np.sin(2 * np.pi * 34 * x)); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * (.62 + .38 * np.sin(2 * np.pi * 34 * x)) + .12 * filt(rng.normal(size=len(x)), [2200, 5200], "band")) * np.minimum(1, x / .01) * np.minimum(1, (d - x) / .04)


for b in LAPS: put("sfx", b * B - .32, whoosh(.75, 260, 2600), .55); put("sfx", b * B - .02, splash(), .26)
put("sfx", 15 * B + .12, peluit(.42), .075); put("sfx", 66 * B + .12, peluit(.42), .075)
for b, v in SCORE.items(): put("sfx", b * B, ding((79, 84, 88) if v < 4 else (79, 84, 88, 91)), .10)
for a, *_ in CAPS[1:]:
    if a not in SCORE and a not in LAPS: put("sfx", a * B + .02, pop(74), .09)
for b, m in ((8.6, 72), (9.4, 76), (85.5, 76), (87, 79)): put("sfx", b * B, pop(m), .12)
for b, g in ((5.0, .16), (19.2, .12), (26.4, .24), (41.6, .15), (54.9, .2), (61.6, .24), (67, .15), (71.9, .2), (79.2, .28)): put("sfx", b * B, splash(1., 1), g)   # percik saat ada gerakan air di gambar
x = T(.12); shut = filt(rng.normal(size=len(x)), [1800, 9000], "band") * (np.exp(-x * 130) + .8 * np.exp(-np.maximum(0, x - .055) * 130) * (x > .055)); put("sfx", 84 * B, shut, .34)
x = np.arange(N) / SR; am = filt(rng.normal(size=N), [350, 2600], "band") * (.6 + .4 * np.sin(2 * np.pi * .43 * x) * np.sin(2 * np.pi * .17 * x + 1)); put("amb", 0, am, .012, -.3); put("amb", 0, np.roll(am, SR // 3), .012, .3)

ir = T(.8); IR = np.stack([filt(rng.normal(size=len(ir)), [300, 7000], "band") * np.exp(-ir * 8) for _ in range(2)], 1); IR /= np.sqrt((IR ** 2).sum(0))
verb = lambda s: np.stack([fftconvolve(s[:, i], IR[:, i])[:len(s)] for i in (0, 1)], 1)
hp = lambda s, f: np.stack([filt(s[:, i], f, "high") for i in (0, 1)], 1)
music = hp(bus["uke"], 170) * 2.5 + .4 * verb(bus["uke"]) + bus["bass"] * .62 + bus["drum"] * .85 + .07 * verb(bus["drum"]) + bus["lead"] * .75 + .26 * verb(bus["lead"])
out = music * .9 + bus["sfx"] * .95 + .16 * verb(bus["sfx"]) + bus["amb"]
out = out[:N]; out = hp(out, 35); out *= .13 / np.sqrt((out ** 2).mean()); out = np.tanh(out * 1.25) / 1.2
f = int(.5 * SR); out[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.4; out[:240] *= np.linspace(0, 1, 240)[:, None]; out *= .89 / np.abs(out).max()
with wave.open(sys.argv[1], "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype("<i2").tobytes())
if len(sys.argv) > 2:
    for k, v in bus.items(): r = np.sqrt((v[:N] ** 2).mean()); print(f"{k:5} rms {20*np.log10(r+1e-9):6.1f} dB  puncak {np.abs(v).max():.2f}")
