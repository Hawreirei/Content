"""Pustaka suara gaya Garis Merah: instrumen sintetis, groove, narasi, master. mix.py memakai `from suara import *`.
Semua waktu dibaca dari T dan DUR di film.js, jadi mengubah T cukup di satu tempat. Suara melingkar: ekor akhir masuk ke awal (loop)."""
import json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt, sosfiltfilt
HERE = Path(__file__).parent; SR = 48000; JS = (HERE / "film.js").read_text(); DUR = float(re.search(r"DUR = ([\d.]+)", JS).group(1)); N = int(DUR * SR); rng = np.random.default_rng(3)
T = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(%s))" % re.search(r"const T = (\{.*?\n\});", JS, re.S).group(1)]))
bus = {k: np.zeros((N, 2)) for k in ("mus", "fx", "verb")}
tt = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda s, f, t="low", o=2: sosfilt(butter(o, np.array(f) / (SR / 2), t, output="sos"), s)

def put(b, t, s, g=1., pan=0., rev=0.):  # b = "mus" (turun saat ada suara) atau "fx"
    idx = (int(round(t * SR)) + np.arange(len(s))) % N
    for c, p in ((0, min(1, 1 - pan)), (1, min(1, 1 + pan))):
        np.add.at(bus[b][:, c], idx, s * g * p)
        if rev: np.add.at(bus["verb"][:, c], idx, s * g * p * rev)

# ---- instrumen
def piano(m, d=1.6, soft=1.):
    t = tt(d); f = hz(m); s = sum(np.sin(2 * np.pi * f * k * (1 + .0004 * k * k) * t) * np.exp(-t * (2.2 + 1.3 * k)) / k ** (1.3 + .5 * soft) for k in range(1, 8))
    return (s + .12 * filt(rng.normal(size=len(t)), 1800) * np.exp(-t * 70)) * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .05)
def bell(m, d=2.2): t = tt(d); f = hz(m); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-q * t) for r, q, a in ((1, 2.2, 1), (2.76, 4.5, .35), (5.4, 8, .15))) * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .05)
def bass(m, d): t = tt(d); f = hz(m); return np.tanh(1.7 * (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6))) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .03) * np.exp(-t * 1.6)
def kick(): t = tt(.36); return np.tanh(2.2 * np.sin(2 * np.pi * (48 * t + 4.6 * (1 - np.exp(-t * 38)))) * np.exp(-t * 9))
def boom(d=1.7): t = tt(1.7); s = np.tanh(2 * np.sin(2 * np.pi * (36 * t + 6 * (1 - np.exp(-t * 16)))) * np.exp(-t * 2.6)) + .3 * filt(rng.normal(size=len(t)), 900) * np.exp(-t * 16); s = s[:int(d * SR)]; return s * np.minimum(1, (len(s) - np.arange(len(s))) / (.05 * SR))
def clap(): t = tt(.24); return filt(rng.normal(size=len(t)), [900, 6500], "band") * (np.exp(-t * 24) + sum(np.exp(-((t - d) / .0024) ** 2) for d in (.004, .013, .022)))
def snap(): t = tt(.12); return filt(rng.normal(size=len(t)), [1500, 4500], "band", 3) * np.exp(-t * 60) * 2
def hat(d=.045): t = tt(d); return filt(rng.normal(size=len(t)), 7500, "high", 4) * np.exp(-t * 4 / d)
def tick(hi=1): t = tt(.06); return (np.sin(2 * np.pi * (2300 if hi else 1700) * t) + .6 * np.sin(2 * np.pi * 4100 * t)) * np.exp(-t * 95)
def pop(f=520): t = tt(.09); return np.sin(2 * np.pi * (f * t + f * 5 * t * t)) * np.exp(-t * 48)
def paper(d=.16): t = tt(d); return filt(rng.normal(size=len(t)), [1200, 7000], "band") * np.exp(-t * 22 / (d * 6)) * (1 + .8 * np.sin(2 * np.pi * 31 * t))
def scratch(d, n=5): t = tt(d); env = np.abs(np.sin(np.pi * n * t / d)) ** .7; return filt(rng.normal(size=len(t)), [1800, 5200], "band") * env * (.7 + .3 * np.sin(2 * np.pi * 90 * t))   # spidol, n goresan
def whoosh(d, up=True):
    t = tt(d); x = t / d; out = np.zeros(len(t)); nz = rng.normal(size=len(t))
    for i, f in enumerate((350, 700, 1400, 2800, 5000)): c = (i + .5) / 5; out += filt(nz, [f * .7, f * 1.4], "band") * np.exp(-(((x if up else 1 - x) - c) / .24) ** 2)
    return out * np.sin(np.pi * np.clip(x, 0, 1)) ** .8
def geser(m0, m1, d): t = tt(d); f = hz(m0 + (m1 - m0) * (t / d) ** 2 * (3 - 2 * t / d)); return np.sin(2 * np.pi * np.cumsum(f) / SR + .4 * np.sin(2 * np.pi * 5.5 * t)) * np.sin(np.pi * t / d) ** .5   # nada meluncur

# ---- pola siap pakai
def groove(a, b, roots, g=1.):
    for i, t in enumerate(np.arange(a, b - 1e-6, .5)):
        put("mus", t, kick(), .50 * g)
        if i % 2: put("mus", t, clap(), .15 * g, .1, .15)
        for j in range(4): put("mus", t + j * .125, hat(.05 if j != 2 else .11), (.05, .025, .07, .03)[j] * g, .3)
        r = roots[int(t - a) % len(roots)]; put("mus", t, bass(r, .3), .26 * g); put("mus", t + .25, bass(r + 12, .18), .17 * g)
def santai(a, b, roots, g=1.):  # setengah tempo: untuk bagian yang menjelaskan, supaya musiknya tidak mendesak
    for i, t in enumerate(np.arange(a, b - 1e-6, 1.)):
        r = roots[(i // 2) % len(roots)]; put("mus", t, kick(), .40 * g); put("mus", t, bass(r, .8), .24 * g)
        if t + .5 < b: put("mus", t + .5, snap(), .10 * g, .1, .25); put("mus", t + .5, hat(.08), .05 * g, .3); put("mus", t + .75, bass(r + 12, .2), .10 * g)
        put("mus", t + .25, hat(), .025 * g, .3)
def akor(t, ms, g=.12, d=1.6, rev=.3, b="mus"): [put(b, t, piano(m, d), g, (m - 62) / 16, rev) for m in ms]
def hentak(t, m, r, g=1.): put("fx", t, boom(.3), .32 * g); put("mus", t, piano(m, 1.4), .22 * g, rev=.35); put("mus", t, piano(m - 12, 1.2), .16 * g); put("mus", t, bell(m, 1.2), .07 * g, rev=.3); put("mus", t, clap(), .20 * g); put("fx", t, paper(.08), .2 * g); put("mus", t, kick(), .5 * g); put("mus", t, bass(r, .42), .28 * g)   # satu tanda jawaban
def lepas(t, ms, hold, g=.16):  # akor puncak yang dilepas pelan 0,9 dtk ke hening
    q = tt(hold + .9); cut = np.clip((hold + .9 - q) / .9, 0, 1) ** 1.6; [put("mus", t, piano(m, hold + 1.5)[:len(q)] * cut, g, (m - 58) / 20) for m in ms]; put("mus", t, boom(1.25), .40)
def mundur(m=53): r = piano(m, 1.2)[::-1][-int(.5 * SR):]; put("mus", DUR - len(r) / SR, r * np.linspace(0, 1, len(r)) ** 2, .30)   # piano terbalik mengantar ke frame pertama

# ---- master
def master(hening=None):  # hening = (mulai, selesai): gema ikut turun
    t = tt(1.6); ir = np.stack([rng.normal(size=len(t)) * np.exp(-t * 4.2) for _ in (0, 1)], 1); wet = np.stack([fftconvolve(np.tile(filt(bus["verb"][:, c], 5000), 2), ir[:, c])[N:2 * N] for c in (0, 1)], 1) * .035
    if hening: q = np.ones(N); a, b, z = (int(v * SR) for v in (hening[0], hening[0] + .9, hening[1])); q[a:b] = np.linspace(1, .25, b - a); q[b:z] = .25; wet *= q[:, None]
    mus = bus["mus"] + wet; fx = bus["fx"] + (filt(rng.normal(size=N), [300, 5000], "band") * .0016)[:, None]; name = "musik.wav"      # desis ruang, supaya hening tidak mati
    if len(sys.argv) > 1:
        with wave.open(sys.argv[1]) as w: assert w.getframerate() == SR, "narasi harus 48 kHz (vo/susun.py)"; ch = w.getnchannels(); v = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, ch).mean(1) / 32768
        v = np.pad(v, (0, max(0, N - len(v))))[:N]; env = np.convolve(np.abs(v), np.ones(4800) / 4800, "same"); duck = 1 - .5 * np.clip(env / .02, 0, 1); v = v / np.sqrt(np.mean(v[env > .01] ** 2)) * .16
        ucap = lambda s: s - .45 * (2 - 2 * duck[:, None]) * sosfiltfilt(butter(2, np.array([300, 4000]) / (SR / 2), "band", output="sos"), s, axis=0); mus, fx = ucap(mus), ucap(fx)   # pita ucapan turun 5 dB lagi di bawah suara
        mus, fx, name = mus * duck[:, None] * 1.0, fx * (.5 + .5 * duck[:, None]) * .95 + v[:, None], "mix.wav"
    out = np.tanh((mus + fx) * 1.1); (HERE / "out").mkdir(exist_ok=True); tmp = HERE / "out/_raw.wav"; out[-480:] *= np.linspace(1, 0, 480)[:, None]; out[:96] *= np.linspace(0, 1, 96)[:, None]   # titik putar tanpa klik
    with wave.open(str(tmp), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out / np.abs(out).max() * .9, -1, 1) * 32767).astype("<i2").tobytes())
    m = json.loads(re.search(r"\{[^{}]*\}\s*$", subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "loudnorm=I=-14:TP=-1.2:LRA=20:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr).group(0)); gain = min(-14 - float(m["input_i"]), 6)   # satu gain + limiter: momen hening tidak ikut dinaikkan
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(tmp), "-af", f"volume={gain:.2f}dB,alimiter=limit=.79:attack=2:release=60:level=false", "-ar", str(SR), str(HERE / "out" / name)], check=True); tmp.unlink(); print(name, "gain %.1f dB" % gain)
