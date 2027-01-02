"""Musik bawaan (orisinal, bebas dipakai): petikan kaca yang jatuh tepat di setiap kejadian visual, di atas bas, kick, dan pad."""
import wave
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22]  # pentatonik minor
ROOT = [45, 45, 41, 48, 45, 45, 41, 43]       # A A F C | A A F G, satu per 4 beat


def make(path, bpm, beats, offset, hits, close=None):
    b = 60 / bpm; n = int(beats * b * SR); rng = np.random.default_rng(3); bus = {k: np.zeros((n, 2)) for k in ("pluck", "low", "drum", "pad")}

    def put(k, beat, s, g=1., pan=0.):
        i = int((offset + beat * b) * SR) % n; j = np.arange(i, i + len(s)) % n  # ekor suara berputar ke awal: loop tanpa sambungan
        np.add.at(bus[k][:, 0], j, s * g * (1 - max(0, pan))); np.add.at(bus[k][:, 1], j, s * g * (1 + min(0, pan)))

    def pluck(m, d=.5):
        t = np.arange(int(d * SR)) / SR; f = hz(m); return np.sin(2 * np.pi * f * t + 2.2 * np.exp(-t * 26) * np.sin(2 * np.pi * 3.01 * f * t) + .8 * np.exp(-t * 12) * np.sin(2 * np.pi * f * t)) * np.exp(-t * 8) * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .03)

    end = close if close is not None else beats; t = np.arange(int(.32 * SR)) / SR; kick = np.tanh(2 * np.sin(2 * np.pi * (47 * t + 4.8 * (1 - np.exp(-t * 34)))) * np.exp(-t * 10))
    u = np.arange(int(.18 * SR)) / SR; nz = rng.normal(size=len(u)); hat = np.diff(np.diff(nz, prepend=0), prepend=0) * np.exp(-u * 75) * .3; snap = np.convolve(nz, [1, .3, -.5, -.5], "same") * (np.exp(-u * 30) + .7 * np.exp(-((u - .011) / .003) ** 2)) * .5
    last, up = None, 0
    for i, h in enumerate(hits):  # rentetan naik tangga; jeda mengembalikannya ke bawah
        up = up + 1 if last is not None and h - last <= .3 else 0; last = h; r = ROOT[int(h // 4) % 8]; m = r + 24 + SCALE[up % 10]
        put("pluck", h, pluck(m), .34, (-.45, .45)[i % 2]); put("pluck", h, pluck(m + 12, .3), .10, (.4, -.4)[i % 2])
        if up == 0: put("pluck", h, pluck(m - 12, .9), .22)
    for q in range(int(beats)):
        if q >= end: continue
        r = ROOT[q // 4 % 8] - 12
        if q >= 8 or q % 4 == 0: put("drum", q, kick, .8 if q >= 8 else .5)
        if q >= 8 and q % 2: put("drum", q, snap, .3, .1)
        for k in range(4 if q >= 8 else 0): put("drum", q + k / 4, hat, (.10, .05, .16, .06)[k], (-.3, .3)[k % 2])
        if q >= 4:
            for at, d in ((0, .45), (.75, .2), (1.5, .4)) if q % 2 == 0 else ():
                x = np.arange(int(d * b * SR)) / SR; put("low", q + at, np.tanh(1.6 * (np.sin(2 * np.pi * hz(r) * x) + .3 * np.sin(4 * np.pi * hz(r) * x))) * np.exp(-x * 3) * np.minimum(1, np.minimum(x / .004, (x[-1] - x) / .02 + 1e-3)), .42)
    for i in range(int(np.ceil(beats / 4))):
        x = np.arange(int(4 * b * SR * 1.08)) / SR; env = np.minimum(1, np.minimum(x / .25, (x[-1] - x) / .35)).clip(0)
        for j, iv in enumerate((0, 7, 12, 15 if ROOT[i % 8] == 45 else 16, 22 if ROOT[i % 8] == 45 else 23)):
            for c in (-1, 1): put("pad", i * 4, env * np.sin(2 * np.pi * hz(ROOT[i % 8] + 12 + iv) * (1 + c * .0025) * x + j) * .05, 1, c * .7)
    if close is not None:  # layar mengecil: sapuan turun
        x = np.arange(int(1.1 * b * SR)) / SR; put("pluck", close, sosfilt(butter(2, [400, 3000], "band", fs=SR, output="sos"), rng.normal(size=len(x))) * np.exp(-x * 5), .35)
    ir = rng.normal(size=(int(1.4 * SR), 2)) * np.exp(-np.arange(int(1.4 * SR)) / SR * 4.2)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
    def verb(s): y = np.stack([fftconvolve(s[:, i], ir[:, i]) for i in (0, 1)], 1); o = y[:n].copy(); e = y[n:2 * n]; o[:len(e)] += e; return o
    T = (np.arange(n) / SR - offset) / b; duck = 1 - .55 * np.exp(-(T % 1) * 6) * ((T >= 8) & (T < end))
    out = bus["drum"] + bus["low"] * duck[:, None] + bus["pluck"] + .45 * verb(bus["pluck"]) + (bus["pad"] + .5 * verb(bus["pad"])) * duck[:, None]
    out = sosfilt(butter(2, 32, "high", fs=SR, output="sos"), out, axis=0); out *= .16 / np.sqrt((out ** 2).mean()); out = np.tanh(out * 1.2) / 1.1
    with wave.open(path, "wb") as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(out, -.97, .97) * 32767).astype("<i2").tobytes())
