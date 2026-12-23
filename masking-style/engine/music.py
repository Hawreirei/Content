"""Musik bawaan (orisinal, bebas dipakai): kick bertumpu di beat 0,2,4,5,6 dari tiap 8, pad gelap, detak kaca."""
import wave
import numpy as np

SR = 48000


def make(path, bpm, beats, offset=0, mood="dark"):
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
