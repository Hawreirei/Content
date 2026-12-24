"""Suara rekaman (dipotong sesuai shot) + musik orisinal + efek -> video akhir.

  python3 mix.py <folder edit> <rekaman.mp4> [--musik -15] [--efek -6] [--tanpa-musik] [--out x.mp4]
Membaca kerja/edl.json dan kerja/bisu.mp4 dari render.mjs. Musik: "Jingle Bells" (1857, domain publik), disintesis di sini,
temponya disetel supaya 16 birama = panjang video.
"""
import argparse, json, os, re, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

p = argparse.ArgumentParser(); p.add_argument("edit"); p.add_argument("rekaman"); p.add_argument("--musik", type=float, default=-15); p.add_argument("--efek", type=float, default=-6)
p.add_argument("--tanpa-musik", action="store_true"); p.add_argument("--out"); a = p.parse_args()
K = f"{a.edit}/kerja"; E = json.load(open(f"{K}/edl.json")); SR, FPS = 48000, E["fps"]; N = int(E["total"] / FPS * SR); rng = np.random.default_rng(4)
ff = lambda *x: subprocess.run(["ffmpeg", "-hide_banner", "-y", *x], check=True, capture_output=True, text=True).stderr
lufs = lambda f: float(re.findall(r"I:\s+(-?[\d.]+) LUFS", ff("-i", f, "-af", "ebur128", "-f", "null", "-"))[-1])
def simpan(f, x): wavfile.write(f, SR, x.astype("f4")); return f
db = lambda v: 10 ** (v / 20)

# suara: bersihkan, ratakan, lalu potong sesuai shot
ff("-i", a.rekaman, "-vn", "-ac", "1", "-ar", str(SR), "-af", "highpass=f=85,afftdn=nr=14:nf=-42,equalizer=f=260:t=q:w=1:g=-2,equalizer=f=3400:t=q:w=1.1:g=3,acompressor=threshold=-26dB:ratio=3:attack=6:release=120:makeup=4,alimiter=limit=.9", "-c:a", "pcm_f32le", f"{K}/suara.wav")
src = wavfile.read(f"{K}/suara.wav")[1]
ff("-i", a.rekaman, "-vn", "-ac", "1", "-ar", str(SR), "-c:a", "pcm_f32le", f"{K}/asli.wav"); asli = wavfile.read(f"{K}/asli.wav")[1]  # filter menambah jeda: ukur lalu geser balik
m = 1 << int(np.ceil(np.log2(2 * len(asli)))); c = np.fft.irfft(np.fft.rfft(src, m) * np.conj(np.fft.rfft(asli, m)), m)[:SR // 5]; telat = int(c.argmax()); src = np.r_[src[telat:], np.zeros(telat)]
suara = np.zeros(N); fade = int(.012 * SR); R = np.linspace(0, 1, fade)
S = E["shots"]
for i, s in enumerate(S):
    x0 = round(s["a"] * FPS) / FPS; n = int(s["len"] / FPS * SR); seg = src[int(x0 * SR):int(x0 * SR) + n].copy(); seg = np.pad(seg, (0, max(0, n - len(seg)))); o = int(s["s"] / FPS * SR)
    nyambung = lambda p, q: abs(p["b"] - q["a"]) < 1e-6
    if i == 0 or not nyambung(S[i - 1], s): seg[:fade] *= R
    if i == len(S) - 1 or not nyambung(s, S[i + 1]): seg[-fade:] *= R[::-1]
    suara[o:o + n] = seg[:max(0, N - o)]
g = db(-16 - lufs(simpan(f"{K}/v.wav", suara))); suara *= g

# alat bunyi
T = lambda d: np.arange(int(d * SR)) / SR
def pita(x, lo, hi): return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def genta(f, d=1.1): t = T(d); return sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) * v for r, k, v in ((1, 3.4, 1), (2.76, 6, .35), (5.4, 11, .16))) * np.minimum(1, t / .002)
def whoosh(d, lo=350, hi=4200, balik=False):
    t = T(d); n = rng.normal(size=len(t)); e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2; m = np.clip(t / d, 0, 1); m = 1 - m if balik else m
    return (pita(n, lo, lo * 3) * (1 - m) + pita(n, hi * .45, hi) * m) * e * .9
def hentak(k=1.): t = T(.55 * k); return np.tanh(2.2 * np.sin(2 * np.pi * (44 * t + 4.6 * (1 - np.exp(-t * 30)))) * np.exp(-t * 8 / k)) * .9 + pita(rng.normal(size=len(t)), 700, 3800) * np.exp(-t * 55) * .7
def tik(f=1250): t = T(.09); return np.sin(2 * np.pi * f * t) * np.exp(-t * 70) * .6
def coret(d=.34): t = T(d); return pita(rng.normal(size=len(t)), 1800, 6500) * (.45 + .55 * np.abs(np.sin(2 * np.pi * 9 * t))) * np.minimum(1, np.minimum(t / .02, (d - t) / .05)) * .55
C = [523.25, 587.33, 659.26, 783.99, 880.]; tangga = [C[i % 5] * 2 ** (i // 5) for i in range(15)]
def deret(n, d, m=0): x = np.zeros(int((d + 1) * SR)); [x.__setitem__(slice(o := int(i / n * d * SR), o + len(q := genta(tangga[min(14, m + i * 13 // n)], .7) * .3)), x[o:o + len(q)] + q) for i in range(n)]; return x
KIT = {"hentak": lambda g: hentak(), "besar": lambda g: besar(), "tik": lambda g: tik(),
       "lonceng": lambda g: ganda(int(g)), "naik": lambda g: deret(23, 1.05), "naik2": lambda g: deret(10, .32, 4) * .7, "coret": lambda g: coret(), "desis": lambda g: whoosh(.4) * .8, "putar": lambda g: whoosh(.5, 300, 5200),
       "tempel": lambda g: np.concatenate([tik(900) * 1.2, np.zeros(200), hentak(.7) * .8]), "kerlip": lambda g: deret(6, .4, 8) * .7}
def besar(): x = np.zeros(int(1.5 * SR)); h = hentak(1.5); x[:len(h)] += h; [x.__iadd__(np.pad(genta(f, 1.4), (0, len(x)))[:len(x)] * .14) for f in (523.25, 659.26, 783.99, 1046.5)]; return x
def ganda(n): x = np.zeros(int(1.6 * SR)); [x.__setitem__(slice(o := int(i * .13 * SR), o + len(q := genta(1318.5, 1.1) * .5)), x[o:o + len(q)] + q) for i in range(n)]; return x

efek = np.zeros(N + 3 * SR)
def taruh(t, x, g=1.): o = max(0, int(t * SR)); efek[o:o + len(x)] += x[:len(efek) - o] * g
def keluar(t):  # detik rekaman -> detik video
    for s in S:
        if s["a"] - 1e-6 <= t < s["b"]: return s["s"] / FPS + t - s["a"]
    raise SystemExit(f"efek di {t} jatuh di luar shot")
for t, k, g in E["sfx"]: taruh(keluar(t), KIT[k](g), 1 if k == "lonceng" else g)
for s in S[1:]:
    if s["tr"] != "cut": taruh(s["s"] / FPS - .16, whoosh(.36), .75)
efek = efek[:N]

# musik: 16 birama 4/4
musik = np.zeros(N + 3 * SR); b = N / SR / 64; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def main(beat, x, g): o = int(beat * b * SR); musik[o:o + len(x)] += x[:len(musik) - o] * g
def kotak_musik(m, d): t = T(min(1.6, d * b + .5)); f = hz(m); return (np.sin(2 * np.pi * f * t + .8 * np.exp(-t * 9) * np.sin(2 * np.pi * 3 * f * t)) * np.exp(-t * 3.2) + .25 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 9)) * np.minimum(1, t / .003)
def petik(m): t = T(.5); f = hz(m); return np.tanh(1.5 * sum(np.sin(2 * np.pi * f * k * t) / k ** 1.4 * np.exp(-t * (5 + 3 * k)) for k in (1, 2, 3))) * np.minimum(1, t / .003)
def giring(): t = T(.16); return pita(rng.normal(size=len(t)), 5200, 11000) * np.exp(-t * 26) + sum(np.sin(2 * np.pi * f * t) for f in (4210, 5330, 6470)) * np.exp(-t * 34) * .06
def tepuk(): t = T(.3); return np.sin(2 * np.pi * (50 * t + 3 * (1 - np.exp(-t * 30)))) * np.exp(-t * 11)
e, f_, g_, c, d = 76, 77, 79, 72, 74
A = [(e, 1), (e, 1), (e, 2), (e, 1), (e, 1), (e, 2), (e, 1), (g_, 1), (c, 1.5), (d, .5), (e, 4), (f_, 1), (f_, 1), (f_, 1.5), (f_, .5), (f_, 1), (e, 1), (e, 1), (e, .5), (e, .5)]
lagu = A + [(e, 1), (d, 1), (d, 1), (e, 1), (d, 2), (g_, 2)] + A + [(g_, 1), (g_, 1), (f_, 1), (d, 1), (c, 4)]
q = 0
for m, L in lagu: main(q, kotak_musik(m, L), .20); q += L
assert q == 64
CH = {"C": (48, (60, 64, 67)), "F": (41, (60, 65, 69)), "D": (50, (62, 66, 69)), "G": (43, (59, 62, 67))}
for i, h in enumerate("CCCCFCDG" + "CCCCFCGC"):
    r, ch = CH[h]; [main(i * 4 + k, petik(r + s), .34) for k, s in ((0, 0), (1.5, 7), (2, 12), (3, 7))]; [main(i * 4 + k, petik(m), .07) for k in (1, 3) for m in ch]
    main(i * 4, tepuk(), .5); main(i * 4 + 2, tepuk(), .4); [main(i * 4 + k / 2, giring(), .16 if k % 2 == 0 else .09) for k in range(8)]
musik = musik[:N] * np.minimum(1, (N - np.arange(N)) / (.25 * SR))

# mix: musik turun saat bicara
env = np.sqrt(np.convolve(suara ** 2, np.ones(4800) / 4800, "same")); env = np.clip(env / (env.max() * .25), 0, 1); k = np.convolve(env, np.ones(9600) / 9600, "same")
def set_lufs(x, target, f): return x * db(target - lufs(simpan(f"{K}/{f}.wav", np.stack([x, x], 1))))
musik = set_lufs(musik, -16 + a.musik + 4, "m") * db(-4 * k) if not a.tanpa_musik else np.zeros(N)
puncak = lambda x: np.percentile(np.abs(x[np.abs(x) > 1e-3]), 99.5) if (np.abs(x) > 1e-3).any() else 1
efek *= puncak(suara) / puncak(efek) * db(a.efek)
mix = np.tanh((suara + musik + efek) * 1.1) / 1.1; simpan(f"{K}/mix.wav", np.stack([mix, mix], 1))
j = json.loads(re.search(r"\{[^{}]*\}\s*$", ff("-i", f"{K}/mix.wav", "-af", "loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json", "-f", "null", "-")).group())
ln = f"loudnorm=I=-14:TP=-1.2:LRA=11:linear=true:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']},aresample={SR}"
o = a.out or f"{a.edit}/out/{os.path.basename(os.path.normpath(a.edit))}.mp4"; os.makedirs(os.path.dirname(o), exist_ok=True)
ff("-i", f"{K}/bisu.mp4", "-i", f"{K}/mix.wav", "-map", "0:v", "-map", "1:a", "-af", ln, "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "14M", "-bufsize", "24M", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", o)
print(o, f"geser suara {telat / SR * 1000:.0f} ms", f"{N / SR:.2f} dtk", f"tempo {60 / b:.1f} BPM", ff("-i", o, "-af", "ebur128=peak=true", "-f", "null", "-").split("Summary:")[1].split("LRA low")[0].split())
