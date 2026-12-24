"""Musik bawaan (orisinal, bebas dipakai): kick bertumpu di beat 0,2,4,5,6 dari tiap 8, pad gelap, detak kaca."""
import wave
import numpy as np

SR = 48000


def make(path, bpm, beats, offset=0, mood="dark"):
    if mood == "disco": return disco(path, bpm, beats)
    if mood == "retro": return retro(path, bpm, beats, offset)
    b = 60 / bpm; n = int((beats * b + offset) * SR); out = np.zeros((n, 2)); rng = np.random.default_rng(7)

    def put(t, s, g=1., pan=0.):
        i = int(t * SR); s = s[:max(0, n - i)]
        out[i:i + len(s), 0] += s * g * (1 - max(0, pan)); out[i:i + len(s), 1] += s * g * (1 + min(0, pan))

    t = np.arange(int(.55 * SR)) / SR
    kick = np.tanh(2.2 * np.sin(2 * np.pi * (46 * t + 5.2 * (1 - np.exp(-t * 32)))) * np.exp(-t * 6.5)) + .25 * rng.normal(size=len(t)) * np.exp(-t * 420)
    u = np.arange(int(.22 * SR)) / SR
    tick = sum(np.sin(2 * np.pi * f * u) * np.exp(-u * d) for f, d in ((2093, 42), (3322, 60), (5274, 95))) / 3
    air = np.diff(rng.normal(size=len(u) + 1)) * np.exp(-u * 38)
    clap = np.convolve(rng.normal(size=len(u)), [1, .4, -.6, -.4], "same") * (np.exp(-u * 24) + .6 * np.exp(-((u - .012) / .003) ** 2))
    kicks = []
    for bar in range(0, int(np.ceil(beats)), 8):
        for k in (0, 2, 4, 5, 6):
            if bar + k < beats: put(offset + (bar + k) * b, kick, .62); kicks.append(offset + (bar + k) * b)
        for k in (3, 7): put(offset + (bar + k) * b, clap, .09, .2)
        for i in range(16):
            put(offset + (bar + i / 2) * b, air, .05 if i % 2 else .025, -.3 if i % 4 < 2 else .3)
        for k in (1.5, 3.5, 6.5, 7.25): put(offset + (bar + k) * b, tick, .12, .4 if k > 4 else -.4)
    T = np.arange(n) / SR; pad = np.zeros((n, 2))
    roots = (55., 55., 43.65, 49.)  # A A F G
    for i in range(int(np.ceil(beats / 8))):
        a, z = int((offset + i * 8 * b) * SR), min(n, int((offset + (i + 1) * 8 * b) * SR)); x = T[a:z] - T[a]
        env = np.minimum(1, np.minimum(x / .08, (x[-1] - x) / .08 + 1e-3))
        for j, r in enumerate((1, 1.5, 2, 2.3784, 3)):
            for c, det in ((0, .997), (1, 1.003)):
                ph = 2 * np.pi * roots[i % 4] * r * det * x
                pad[a:z, c] += env * (np.sin(ph) + .35 * np.sin(2 * ph) + .15 * np.sin(3 * ph + j)) * (.5 if j else 1)
    duck = np.ones(n)
    for k in kicks:
        i = int(k * SR); m = min(n - i, int(.3 * SR)); duck[i:i + m] = np.minimum(duck[i:i + m], .25 + .75 * np.arange(m) / (.3 * SR))
    out += pad * .05 * duck[:, None]
    save(path, out)


def save(path, out):
    out = np.tanh(out * 1.3); out *= .56 / np.abs(out).max()  # ±-14 LUFS
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype("<i2").tobytes())


def retro(path, bpm, beats, offset=0):
    """City-pop kecil: piano listrik maj7, bas melompat, kick-clap, gemerisik piringan hitam. Berputar mulus per 16 beat."""
    b = 60 / bpm; n = int((beats * b + offset) * SR); out = np.zeros((n, 2)); rng = np.random.default_rng(5); hz = lambda m: 440 * 2 ** ((m - 69) / 12)

    def put(beat, s, g=1., pan=0.):
        i = int((offset + beat * b) * SR)
        if i >= n or beat >= beats: return
        s = s[:n - i]; out[i:i + len(s), 0] += s * g * (1 - max(0, pan)); out[i:i + len(s), 1] += s * g * (1 + min(0, pan))

    def ep(m, d):  # FM lembut
        t = np.arange(int(d * SR)) / SR; f = hz(m); env = np.minimum(1, t / .004) * np.exp(-t * 2.6) * np.minimum(1, (d - t) / .03)
        return np.sin(2 * np.pi * f * t + 1.5 * np.exp(-t * 7) * np.sin(2 * np.pi * f * t) + .35 * np.exp(-t * 18) * np.sin(2 * np.pi * 14 * f * t)) * env

    def bass(m, d):
        t = np.arange(int(d * SR)) / SR; f = hz(m); env = np.minimum(1, t / .003) * np.exp(-t * 3.5) * np.minimum(1, (d - t) / .02)
        return np.tanh(1.8 * sum(np.sin(2 * np.pi * f * k * t) / k ** 1.5 * np.exp(-t * 3 * (k - 1)) for k in (1, 2, 3, 4))) * env

    t = np.arange(int(.4 * SR)) / SR
    kick = np.tanh(2 * np.sin(2 * np.pi * (48 * t + 4.5 * (1 - np.exp(-t * 34)))) * np.exp(-t * 9))
    u = np.arange(int(.2 * SR)) / SR; nz = rng.normal(size=len(u)); hat = np.diff(np.diff(nz, prepend=0), prepend=0) * np.exp(-u * 60) * .4
    clap = np.convolve(nz, [1, .3, -.5, -.5], "same") * (np.exp(-u * 26) + .7 * np.exp(-((u - .011) / .003) ** 2)) * .5
    chords = [(41, (57, 60, 64, 67)), (40, (55, 59, 62, 66)), (38, (53, 57, 60, 64)), (43, (53, 57, 59, 64))]  # Fmaj9 Em9 Dm9 G13
    for q in range(0, int(np.ceil(beats)), 4):
        root, ch = chords[q // 4 % 4]
        for at, d, g in ((0, 1.4, 1), (1.5, .4, .7), (2.75, 1.1, .85)):
            for i, m in enumerate(ch): put(q + at, ep(m, d * b), .085 * g, (-.35, -.1, .15, .4)[i])
        for at, m, d in ((0, 0, .7), (.75, 12, .2), (1.5, 7, .4), (2, 0, .45), (2.5, 12, .2), (3, 10, .3), (3.5, 7, .4)): put(q + at, bass(root + m - 0, d * b), .24)
    for q in range(0, int(np.ceil(beats)), 8):
        for k in (0, 2, 4, 5, 6): put(q + k, kick, .6)
        for k in (1, 3, 5, 7): put(q + k, clap, .16, .1)
        for i in range(32): put(q + i / 4, hat, (.05, .02, .09, .025)[i % 4], .25)
        for at, m in ((3, 76), (3.5, 79), (7, 84), (7.25, 83), (7.5, 79)): put(q + at, ep(m, .5 * b), .06, .3)
    cr = np.zeros(n); idx = rng.integers(0, n, n // 5200); cr[idx] = rng.normal(size=len(idx)) * .25
    cr = np.convolve(cr, np.exp(-np.arange(60) / 9) * np.cos(np.arange(60)), "same") + rng.normal(size=n) * .0022
    save(path, out + cr[:, None])


def disco(path, bpm, beats, parts=None):
    """Disco-house cerah, 128 BPM: kick lurus, tepuk, hi-hat terbuka di sela, bas oktaf, stab akor, lead petik, string. Ekornya melingkar, jadi putarannya mulus.
    parts: [(beat, "A"|"B"|"C"|"D"|"E")]: A groove, B +lead, C napas (tanpa kick), D menanjak (snare roll), E puncak."""
    from scipy.signal import butter, fftconvolve, sosfilt
    parts = parts or [(0, "A"), (16, "B"), (32, "C"), (40, "D"), (48, "E")]
    b = 60 / bpm; n = int(round(beats * b * SR)); rng = np.random.default_rng(11); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    bus = {k: np.zeros((n, 2)) for k in ("drum", "bass", "chord", "lead", "fx")}
    part = lambda q: [p for s, p in parts if s <= q + 1e-6][-1]
    filt = lambda s, f, t="low", o=2: sosfilt(butter(o, np.array(f) / (SR / 2), t, output="sos"), s, axis=0)

    def put(k, beat, s, g=1., pan=0.):
        i = int(round(beat * b * SR)); idx = (i + np.arange(len(s))) % n; B = bus[k]
        np.add.at(B[:, 0], idx, s * g * min(1, 1 - pan)); np.add.at(B[:, 1], idx, s * g * min(1, 1 + pan))

    def saw(f, d, bright, decay, det=0.):   # gergaji pita-terbatas; harmonik tinggi padam lebih dulu
        t = np.arange(int(d * SR)) / SR; out = np.zeros(len(t))
        for c in ((-det, 0, det) if det else (0,)):
            f1 = f * 2 ** (c / 1200); ph = rng.random() * 6.28 if det else 0
            for h in range(1, int(min(40, 14000 / f1)) + 1): out += np.sin(2 * np.pi * f1 * h * t + ph * h) / h * np.exp(-h * f1 / bright * (1 + decay * t))
        return out * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .012)

    T = lambda d: np.arange(int(d * SR)) / SR
    t = T(.34); kick = np.tanh(2.4 * np.sin(2 * np.pi * (50 * t + 4.6 * (1 - np.exp(-t * 42)))) * np.exp(-t * 8.5)); kick[:90] += np.linspace(.5, 0, 90)
    t = T(.28); nz = rng.normal(size=len(t)); clap = filt(nz, [900, 7500], "band") * (np.exp(-t * 19) + sum(1.1 * np.exp(-((t - d) / .0025) ** 2) for d in (.004, .013, .023)))
    snare = .6 * filt(nz, 1400, "high") * np.exp(-t * 24) + .7 * np.sin(2 * np.pi * (185 * t + 1.2 * (1 - np.exp(-t * 60)))) * np.exp(-t * 26)
    t = T(.05); hat = filt(rng.normal(size=len(t)), 8000, "high", 4) * np.exp(-t * 90)
    t = T(.2); ohat = filt(rng.normal(size=len(t)), 6500, "high", 4) * np.exp(-t * 13) * np.minimum(1, (.2 - t) / .02)
    t = T(2.2); crash = filt(rng.normal(size=len(t)), 4500, "high", 2) * np.exp(-t * 2.4)
    tamb = filt(rng.normal(size=int(.09 * SR)), [5500, 13000], "band") * np.exp(-T(.09) * 45)

    # Fmaj9 G6 Em7 Am9: progresi "royal road", terdengar cerah dan terus maju
    prog = [(41, (57, 60, 64, 67)), (43, (59, 62, 64, 67)), (40, (55, 59, 62, 67)), (45, (55, 60, 64, 71))]
    hook = [(0, 76), (.75, 79), (1.5, 81), (2.25, 79), (3, 76), (3.5, 74), (4, 74), (4.75, 76), (5.5, 79), (6.5, 74), (7, 71), (7.5, 74),
            (8, 76), (8.75, 79), (9.5, 83), (10.25, 81), (11, 79), (11.5, 76), (12, 72), (12.75, 76), (13.5, 79), (14.25, 81), (15, 84), (15.5, 83)]
    cache = {}
    def note(kind, m, d):
        k = (kind, m, round(d, 4))
        if k not in cache:
            if kind == "bass": cache[k] = np.tanh(1.6 * (saw(hz(m), d, 700, 9) + .7 * np.sin(2 * np.pi * hz(m) * T(d))[:int(d * SR)] * np.minimum(1, (d - T(d)) / .012)))
            elif kind == "stab": cache[k] = saw(hz(m), d, 3800, 5, 9) * np.exp(-T(d) * 5)
            elif kind == "pad": cache[k] = saw(hz(m), d, 1700, 0, 11) * np.minimum(1, T(d) / .08)
            elif kind == "string": cache[k] = saw(hz(m), d, 4200, 0, 13) * np.minimum(1, T(d) / .12)
            else:
                x = T(d); f = hz(m); cache[k] = (np.sin(2 * np.pi * f * x + 1.8 * np.exp(-x * 9) * np.sin(4 * np.pi * f * x)) + .35 * np.sin(4 * np.pi * f * x) * np.exp(-x * 6)) * np.exp(-x * 5) * np.minimum(1, x / .002) * np.minimum(1, (d - x) / .02)
        return cache[k]

    for q in range(int(beats)):
        p = part(q); root, ch = prog[q // 4 % 4]; k = q % 4; nxt = part(q + 1) if q + 1 < beats else "A"; last = nxt != p
        if p != "C" and not (p == "D" and q % 8 >= 6): put("drum", q, kick, .60)
        if k in (1, 3): put("drum", q, clap, .34 if p != "C" else .26, .05)
        for i in range(4):
            if p != "C" or i % 2 == 0: put("drum", q + i / 4, hat, (.10, .055, .0, .07)[i], .3)
            if p in "BE": put("drum", q + i / 4, tamb, (.03, .02, .07, .03)[i], -.4)
        if p != "C": put("drum", q + .5, ohat, .15, -.15)
        if last and p in "ABE":
            for i, g in ((.5, .2), (.75, .3)): put("drum", q + i, snare, g)
        if p != "C":
            for at, o, d in ((0, 0, .3), (.5, 12, .2), (.75, 12, .16)) if k != 3 else ((0, 0, .22), (.25, 7, .2), (.5, 12, .2), (.75, 10, .2)):
                m = root + o - (12 if root > 43 else 0); put("bass", q + at, note("bass", m, d * b * 1.5), .150 if p != "D" else .120)
        if k == 0:
            hits = ((0, .5), (.75, .4), (1.5, .4), (2.5, .5), (3.25, .35)) if p != "C" else ()
            for at, d in hits:
                for i, m in enumerate(ch): put("chord", q + at, note("stab", m + (12 if p == "E" and i == 0 else 0), d * b * 1.6), .075, (-.5, -.15, .2, .5)[i])
            if p in "CDE":
                for i, m in enumerate(ch): put("chord", q, note("pad", m, 4 * b), .034 if p != "E" else .022, (-.6, .3, -.3, .6)[i])
            if p in "BE": put("lead", q, note("string", ch[2] + 12, 4 * b), .028, .4); put("lead", q, note("string", ch[3] + 12, 4 * b), .022, -.4)
        if p in "CD":
            for i in range(4): put("lead", q + i / 4, note("pluck", ch[(q * 4 + i * 3) % 4] + 12 + (12 if (q + i) % 3 == 0 else 0), .3), .075 * (.6 + .4 * (q % 8) / 8), (-.5, .5)[i % 2])
        if p == "D":
            div = 2 if q % 8 < 4 else 4
            for i in range(div): put("drum", q + i / div, snare, .10 + .24 * ((q % 8) + i / div) / 8)
    for s, p in parts:
        if p in "BE":
            for at, m in hook: put("lead", s + at, note("pluck", m, .42), .20, .12); put("lead", s + at + .75, note("pluck", m, .42), .055, -.6); put("lead", s + at, note("pluck", m + 12, .3), .05, -.2)
        put("drum", s, crash, .16 if p != "C" else .08)
    for s, _ in parts[1:]:   # desis naik sebelum bagian baru
        L = 4 if part(s) in "BE" else 2; x = T(L * b); u = x / x[-1]; z = rng.normal(size=len(x)); r = np.zeros(len(x)); c = 24
        for i in range(c):
            a, e = i * len(x) // c, (i + 1) * len(x) // c; f0 = 500 * 14 ** (i / c); r[a:e] = filt(z[a:e], [f0, min(f0 * 2.2, 20000)], "band", 1)
        put("fx", s - L, r * u ** 2, .22)
    ir_t = T(1.1); ir = np.stack([rng.normal(size=len(ir_t)) * np.exp(-ir_t * 6) for _ in range(2)], 1); ir = filt(ir, 350, "high"); ir /= np.sqrt((ir ** 2).sum(0))
    def verb(x):
        y = np.stack([fftconvolve(x[:, i], ir[:, i]) for i in (0, 1)], 1); out = y[:n].copy(); out[:len(y) - n] += y[n:]; return out
    ph = (np.arange(n) / SR / b) % 1; on = np.array([part(int(q)) != "C" for q in np.arange(n) / SR / b // 1]) if n < 1 else np.repeat([part(q) != "C" for q in range(int(beats))], int(np.ceil(n / beats)))[:n]
    duck = 1 - .62 * np.exp(-ph * 5.5) * on
    # bagian D: akor disaring terbuka perlahan
    calm = np.repeat([1.9 if part(q) == "C" else 1. for q in range(int(beats))], int(np.ceil(n / beats)))[:n]; calm = np.convolve(np.r_[calm[-2400:], calm, calm[:2400]], np.ones(2400) / 2400, "same")[2400:-2400][:, None]
    bus["chord"] *= 2.5 * calm; bus["lead"] *= 1.75 * calm; hi = filt(bus["drum"], 3000, "high"); bus["drum"] += .9 * hi; bus["fx"] *= 1.2
    out = bus["drum"] + filt(bus["bass"], 2600) * duck[:, None] + (filt(bus["chord"], 180, "high") + .30 * verb(bus["chord"])) * (duck ** 1.2)[:, None] + (bus["lead"] + .32 * verb(bus["lead"])) * (.5 + .5 * duck)[:, None] + bus["fx"] * .8 + .08 * verb(bus["drum"])
    out = filt(out, 32, "high"); out *= .17 / np.sqrt((out ** 2).mean()); out = np.tanh(out * 1.35) / 1.15
    with wave.open(path, "wb") as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(out, -.98, .98) * 32767).astype("<i2").tobytes())
