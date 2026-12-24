"""Suara: efek kecil di tiap trik (dibuat sendiri), musik disko-house bawaan masking-style, suara asli klip bila diminta."""
import os, subprocess, sys, wave
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
T = lambda d: np.arange(int(d * SR)) / SR


def _saring(x, f, t="band", o=2): return sosfilt(butter(o, np.array(f) / (SR / 2), t, output="sos"), x)


def efek(nama, r=np.random.default_rng(4)):
    if nama == "whoosh":
        t = T(.42); z = r.normal(size=len(t)); o = np.zeros(len(t)); c = 20
        for i in range(c): a, e = i * len(t) // c, (i + 1) * len(t) // c; f = 350 * 12 ** np.sin(np.pi * i / c); o[a:e] = _saring(z, [f, f * 2.4], o=1)[a:e]
        return o * np.sin(np.pi * t / .42) ** 1.6 * .8
    if nama == "pop": t = T(.09); return np.sin(2 * np.pi * (260 * t + 11 * (1 - np.exp(-t * 60)))) * np.exp(-t * 42)
    if nama == "jepret": t = T(.12); z = r.normal(size=len(t)); return _saring(z, [1800, 9000]) * (np.exp(-t * 130) + .7 * np.exp(-((t - .055) / .006) ** 2))
    if nama == "klik": t = T(.05); return (np.sin(2 * np.pi * 2300 * t) + .5 * r.normal(size=len(t))) * np.exp(-t * 190)
    if nama == "glitch":
        t = T(.24); g = np.repeat(r.choice([0, 1, 1], 16), len(t) // 16 + 1)[:len(t)]; f = np.repeat(r.uniform(300, 2600, 16), len(t) // 16 + 1)[:len(t)]
        return (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .35 + .4 * r.normal(size=len(t))) * g * np.exp(-t * 7) * .7
    if nama == "naik": t = T(1.3); u = t / 1.3; return (_saring(r.normal(size=len(t)), 2500, "high") * .5 + .5 * np.sin(2 * np.pi * np.cumsum(180 * 7 ** u) / SR)) * u ** 2.2 * .55
    if nama == "dentum": t = T(1.1); return np.tanh(2 * np.sin(2 * np.pi * (38 * t + 5 * (1 - np.exp(-t * 26)))) * np.exp(-t * 3.6)) + .22 * r.normal(size=len(t)) * np.exp(-t * 11)
    raise SystemExit("efek suara tidak dikenal: " + nama)


def baca(p, mulai=0., lama=None):
    c = ["ffmpeg", "-v", "error", "-ss", f"{max(0, mulai):.4f}"] + (["-t", f"{lama:.4f}"] if lama else []) + ["-i", p, "-vn", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(c, capture_output=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)


def campur(keluar, lama, acara, lagu, akar, bpm, turun, total_beat, klip=(), efek_gain=1.):
    """acara: [(detik, efek, gain)]; lagu: "auto" | berkas | None, ketukan pertamanya di beat `turun`; klip: [(berkas, mulai, tayang, lama, gain)]"""
    n = int(lama * SR); o = np.zeros((n, 2)); ts = turun * 60 / bpm

    def taruh(x, t, g):
        i = int(t * SR); x = x if x.ndim == 2 else np.repeat(x[:, None], 2, 1); a = max(0, -i); i = max(0, i); x = x[a:a + max(0, n - i)]; o[i:i + len(x)] += x * g
    if lagu == "auto":
        sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../masking-style/engine")); import music
        p = os.path.join(akar, ".cache", "musik.wav"); os.makedirs(os.path.dirname(p), exist_ok=True); B = int(np.ceil((total_beat - turun) / 4) * 4) + 4
        q = max(4, min(16, B // 8 * 4)); music.disco(p, bpm, B, [(0, "B"), (q, "A")] + ([(q + 8, "E")] if q + 8 < B else [])); m = baca(p)
    else: m = baca(os.path.join(akar, lagu)) if lagu else None
    if m is not None:
        m = m[:max(0, n - int(ts * SR))]; e = min(len(m), int(.5 * SR)); m[len(m) - e:] *= np.linspace(1, 0, e)[:, None] ** 1.5; taruh(m, ts, .72)
        if ts > 1:  # sebelum `turun`: lagu yang sama teredam, seperti terdengar dari balik pintu
            L = int(np.ceil(turun) * 60 / bpm * SR); x = _saring(np.resize(m, (L, 2)).T, 420, "low").T * np.linspace(.35, 1, L)[:, None]; x[:2400] *= np.linspace(0, 1, 2400)[:, None]; x[-960:] *= np.linspace(1, 0, 960)[:, None]; taruh(x, ts - L / SR, .30)
            taruh(efek("naik"), ts - 1.3, .30 * efek_gain); taruh(efek("dentum"), ts, .30 * efek_gain)
    for t, e, g in acara: taruh(efek(e), t, g * .30 * efek_gain)
    for p, a, t, l, g in klip:
        x = baca(p, a, l); e = min(len(x) // 2, 960)
        if len(x): x[:e] *= np.linspace(0, 1, e)[:, None]; x[-e:] *= np.linspace(1, 0, e)[:, None]; taruh(x, t, g)
    k = np.abs(o).max(); o = np.tanh(o * 1.1) / max(1., np.tanh(k * 1.1) / .89) if k else o
    with wave.open(keluar, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(o, -.98, .98) * 32767).astype("<i2").tobytes())
