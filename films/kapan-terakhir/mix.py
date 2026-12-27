"""Musik + efek suara orisinal "Kapan terakhir" (120 BPM, F mayor), disintesis penuh. Berputar mulus.
python3 mix.py                      -> out/musik.wav (tanpa narasi)
python3 mix.py vo/el/susun.wav      -> out/mix.wav (narasi yang sudah disusun vo/susun.py, mulai di detik 0; musik turun otomatis)"""
import json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt, sosfiltfilt
HERE = Path(__file__).parent; SR = 48000; JS = (HERE / "film.js").read_text(); DUR = float(re.search(r"DUR = ([\d.]+)", JS).group(1)); N = int(DUR * SR); rng = np.random.default_rng(3)
src = re.search(r"const T = (\{.*?\n\});", JS, re.S).group(1)
T = json.loads(subprocess.check_output(["node", "-e", f"console.log(JSON.stringify({src}))"]))
bus = {k: np.zeros((N, 2)) for k in ("mus", "fx", "verb")}
tt = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda s, f, t="low", o=2: sosfilt(butter(o, np.array(f) / (SR / 2), t, output="sos"), s)

def put(b, t, s, g=1., pan=0., rev=0.):
    idx = (int(round(t * SR)) + np.arange(len(s))) % N                       # melingkar: ekor akhir masuk ke awal
    for c, p in ((0, min(1, 1 - pan)), (1, min(1, 1 + pan))):
        np.add.at(bus[b][:, c], idx, s * g * p)
        if rev: np.add.at(bus["verb"][:, c], idx, s * g * p * rev)

def piano(m, d=1.6, soft=1.):
    t = tt(d); f = hz(m); s = sum(np.sin(2 * np.pi * f * k * (1 + .0004 * k * k) * t) * np.exp(-t * (2.2 + 1.3 * k)) / k ** (1.3 + .5 * soft) for k in range(1, 8))
    return (s + .12 * filt(rng.normal(size=len(t)), 1800) * np.exp(-t * 70)) * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .05)
def bell(m, d=2.2): t = tt(d); f = hz(m); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-q * t) for r, q, a in ((1, 2.2, 1), (2.76, 4.5, .35), (5.4, 8, .15))) * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .05)
def bass(m, d): t = tt(d); f = hz(m); return np.tanh(1.7 * (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6))) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .03) * np.exp(-t * 1.6)
def kick(): t = tt(.36); return np.tanh(2.2 * np.sin(2 * np.pi * (48 * t + 4.6 * (1 - np.exp(-t * 38)))) * np.exp(-t * 9))
def boom(): t = tt(1.7); return np.tanh(2 * np.sin(2 * np.pi * (36 * t + 6 * (1 - np.exp(-t * 16)))) * np.exp(-t * 2.6)) + .3 * filt(rng.normal(size=len(t)), 900) * np.exp(-t * 16)
def clap(): t = tt(.24); return filt(rng.normal(size=len(t)), [900, 6500], "band") * (np.exp(-t * 24) + sum(np.exp(-((t - d) / .0024) ** 2) for d in (.004, .013, .022)))
def snap(): t = tt(.12); return filt(rng.normal(size=len(t)), [1500, 4500], "band", 3) * np.exp(-t * 60) * 2
def hat(d=.045): t = tt(d); return filt(rng.normal(size=len(t)), 7500, "high", 4) * np.exp(-t * 4 / d)
def tick(hi=1): t = tt(.06); return (np.sin(2 * np.pi * (2300 if hi else 1700) * t) + .6 * np.sin(2 * np.pi * 4100 * t)) * np.exp(-t * 95)
def pop(f=520): t = tt(.09); return np.sin(2 * np.pi * (f * t + f * 5 * t * t)) * np.exp(-t * 48)
def paper(d=.16): t = tt(d); return filt(rng.normal(size=len(t)), [1200, 7000], "band") * np.exp(-t * 22 / (d * 6)) * (1 + .8 * np.sin(2 * np.pi * 31 * t))
def scratch(d, n=5):  # spidol: beberapa goresan
    t = tt(d); env = np.abs(np.sin(np.pi * n * t / d)) ** .7; return filt(rng.normal(size=len(t)), [1800, 5200], "band") * env * (.7 + .3 * np.sin(2 * np.pi * 90 * t))
def whoosh(d, up=True):
    t = tt(d); x = t / d; out = np.zeros(len(t)); nz = rng.normal(size=len(t))
    for i, f in enumerate((350, 700, 1400, 2800, 5000)): c = (i + .5) / 5; out += filt(nz, [f * .7, f * 1.4], "band") * np.exp(-(((x if up else 1 - x) - c) / .24) ** 2)
    return out * np.sin(np.pi * np.clip(x, 0, 1)) ** .8

# Semua waktu di bawah diturunkan dari T (film.js), jadi mengubah T cukup di satu tempat.
B, R0, K, P, J, H, I, Z = T["barusan"], T["ring"], T["kata"], T["putar"], T["jari"], T["hidup"], T["intro"], T["runtuh"]
# pertanyaan: tiap kata naik satu nada, berhenti di nada yang belum selesai
for i, (t, m) in enumerate(zip(T["q"], (53, 57, 60, 64, 65, 67))):
    put("mus", t, piano(m), .30, rev=.25); put("mus", t, piano(m - 12, 1.2), .20); put("fx", t, paper(), .16, (-.3, .3)[i % 2]); put("mus", t, kick(), .42 if i in (0, 1, 2, 4, 5) else 0)
for m in (55, 60, 64, 67, 71): put("mus", T["q"][5], piano(m, 2.4), .13, (m - 62) / 14, .4)
for k in range(3): put("fx", k / 24, paper(.05), .35)
put("fx", T["q"][3], scratch(.3, 3), .13); put("fx", T["q"][5] - .07, whoosh(.3), .22)
for i in range(10): put("fx", T["q"][5] + .02 + i * .035, pop(420 + 60 * i), .07, -.6 + .13 * i)
for q in np.arange(0, T["fokus"], .25): put("mus", q, hat(), .05 if q % .5 else .03, .3)
put("mus", T["fokus"] - .5, piano(55, 1.2), .12, rev=.4)
put("fx", T["fokus"], scratch(.45, 6), .16); put("fx", T["iris"] - .05, whoosh(.55)[::-1] * np.linspace(.2, 1, int(.55 * SR)), .30)
# barusan: hampir kosong, lalu jam; rumus "sekarang - dulu" mendapat dua nada tanya
put("fx", B, boom(), .62, rev=.25); put("fx", B, clap(), .30, rev=.5)
for m in (50, 57, 65): put("mus", B + .5, piano(m, 2.6), .12, rev=.6)
a0 = T["ingat"][0]
for i, t in enumerate(np.arange(a0, T["buka"], .25)): put("fx", t, tick(i % 2 == 0), .20 if t < T["rumus"] else .12, .45, .3)
for t in T["ingat"]: put("fx", t, paper(.1), .13)
for m, d in ((57, 0), (60, .5), (65, 1), (64, 1.5), (62, 2), (67, 2.5)): put("mus", a0 + d, piano(m, 1.8), .17, rev=.5)
put("fx", T["rumus"], scratch(.3, 4), .14); put("fx", T["rumus"] + .35, scratch(.3, 1), .12); put("fx", T["buka"] - .08, whoosh(.6), .34)
# cincin: nada lompatan ke-k = nomor benda 3k mod 10 pada tangga nada pentatonik
SCALE = (65, 67, 69, 72, 74, 77, 79, 81, 84, 86)
def groove(a, b, roots, k4=True, g=1.):
    for i, t in enumerate(np.arange(a, b - 1e-6, .5)):
        if k4 or i % 2 == 0: put("mus", t, kick(), .50 * g)
        if i % 2: put("mus", t, clap(), .15 * g, .1, .15)
        for j in range(4): put("mus", t + j * .125, hat(.05 if j != 2 else .11), (.05, .025, .07, .03)[j] * g, .3)
        r = roots[int((t - a) / 1) % len(roots)]; put("mus", t, bass(r, .3), .26 * g); put("mus", t + .25, bass(r + 12, .18), .17 * g)
for i in range(10): put("fx", R0 + i * .03, pop(500 + 45 * i), .06, .6 * np.sin(i * .63))
groove(R0, K[0], (41, 38, 34, 36))
for k in range(1, 11): i = 3 * k % 10; put("mus", T["star"] + k * T["hop"], bell(SCALE[i], 1.4), .13, .7 * np.sin(i * .628), .5); put("mus", T["star"] + k * T["hop"], piano(SCALE[i] - 12, .9), .14, .4 * np.sin(i * .628))
for m in (53, 60, 65, 69, 72): put("mus", T["star"] + 10 * T["hop"], piano(m, 1.4), .10, (m - 62) / 14, .4)
# tiga benda: akor di potongan, gema pelan tiap ketuk supaya jeda bacanya tidak kosong
for k, (t, e, ch, r) in enumerate(((K[0], P[0], (58, 62, 65, 69), 34), (K[1], P[1], (60, 64, 67, 70), 36), (K[2], J[0], (57, 60, 64, 67), 33))):
    put("fx", t, boom(), .30); put("fx", t, clap(), .22, rev=.3); put("mus", t, bass(r, 1.1), .34); put("mus", t + 1, bass(r, .5), .24); put("mus", t + 1.5, bass(r + 12, .3), .16)
    for i, m in enumerate(ch): put("mus", t + .02 * i, piano(m, 1.9), .14, -.4 + .27 * i, .35); put("mus", t + .5 + .25 * i, piano(m + 12, 1), .07, -.4 + .27 * i, .5)
    put("fx", t + (.35 if k < 2 else .4), scratch(.4, 4), .10); [put("mus", q, hat(), .035, .3) for q in np.arange(t + .25, e, .25)]; [put("mus", q, kick(), .30) for q in np.arange(t + 1, e, .5) if k != 1]
for t in P: put("fx", t - .04, whoosh(.5), .34, -.2); put("fx", t + .3, whoosh(.22), .2, .3); [put("mus", t + j * .125, hat(), .07) for j in range(4)]
for j in range(4): put("fx", K[0] + .2 + j * .07, pop(330 + 60 * j), .07)                                      # tuang air
for n, t in enumerate(np.arange(K[1], P[1], .25)): put("mus", t, snap(), .20 if n % 2 == 0 else .08, .15); n % 2 == 0 and put("mus", t, kick(), .46)
t = tt(1.15); q = t / 1.15; f = 330 + 4 * 520 * q * (1 - q); put("fx", K[2], np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * q) ** .5 * (1 + .15 * np.sin(2 * np.pi * 6 * t)), .085, rev=.5)  # siulan = tinggi bola
for k, g in ((0, .42), (.449, .22), (.898, .10)): put("fx", K[2] + 1.15 + k, np.sin(2 * np.pi * (95 * tt(.16) + 1.6 * (1 - np.exp(-tt(.16) * 60)))) * np.exp(-tt(.16) * 24), g, .4)
put("fx", K[2] + 1.15, scratch(.3, 1), .10); put("fx", J[0] - .28, whoosh(.32), .28)
# hitung jari, lalu H I D U P: ketukannya sama, hi-hat dua kali lebih rapat supaya tetap terasa memuncak
for i, (t, ch, r) in enumerate(zip(J, ((53, 57, 60), (55, 58, 62), (57, 60, 64), (58, 62, 65), (60, 64, 67)), (41, 43, 45, 46, 48))):
    put("mus", t, clap(), .34, rev=.35); put("mus", t, kick(), .55); put("mus", t, bass(r, .42), .30); [put("mus", t, piano(m, .8), .13, (m - 60) / 12, .2) for m in ch]; put("mus", t + .25, hat(.1), .09, .3); put("fx", t, pop(380 + 90 * i), .13)
for i, (t, m, r) in enumerate(zip(H, (65, 69, 72, 76, 79), (41, 45, 48, 48, 41))):
    put("fx", t, boom()[:int(.3 * SR)] * np.linspace(1, 0, int(.3 * SR)), .32); put("mus", t, piano(m, 1.4), .22, rev=.35); put("mus", t, piano(m - 12, 1.2), .16); put("mus", t, bell(m, 1.2), .07, rev=.3); put("mus", t, clap(), .20); put("fx", t, paper(.08), .2)
    if i < 4: put("mus", t, kick(), .5); put("mus", t, bass(r, .42), .28); put("mus", t + .25, kick(), .34); [put("mus", t + j * .125, hat(), .05 + .012 * i + .02 * (j == 2), .3) for j in range(4)]
hold = T["hening"] - H[4] + .9; big = tt(hold); cut = np.clip((hold - big) / .9, 0, 1) ** 1.6                 # akor dilepas pelan 0,9 dtk: mengantar kupu-kupu ke hening, tidak putus
for m in (41, 53, 57, 60, 64, 67, 72): put("mus", H[4], piano(m, 2.6)[:len(big)] * cut, .16, (m - 58) / 20)
put("mus", H[4], (lambda b: b * np.minimum(1, (len(b) - np.arange(len(b))) / (.05 * SR)))(boom()[:int(1.25 * SR)]), .40)
for d, m in ((.5, 84), (.75, 81), (1, 77)): put("mus", H[4] + d, bell(m, 2)[:int((hold - d) * SR)] * cut[int(d * SR):][:int((hold - d) * SR)], .05, .2)
# hening: lima denting: nada H-I-D-U-P dari adegan sebelumnya, lalu pulang ke F
for k, m in enumerate((65, 69, 72, 76, 79, 77)): put("fx", T["star5"] + T["eja"] * k, bell(m, 2), .065, .5 * np.sin(k * 2 * 2 * np.pi / 5), .8)
put("fx", T["hening"], whoosh(.6), .22)                                                                          # latar terang terbuka
for j in range(int((T["star5"] + 5 * T["eja"] + .45 - T["hening"]) * 6)): put("fx", T["hening"] + j / 6, filt(rng.normal(size=int(.09 * SR)), [250, 1700], "band") * np.hanning(int(.09 * SR)), .16 if j < 5 else .085, .5 * np.sin(j * .9), .15)   # kepak sayap, 6 per detik
# pengenalan akun: irama cincin kembali, satu nada per kata dan per topik; lalu gulungan balik ke detik 0
put("fx", I - .3, whoosh(.45), .26); put("fx", I, boom(), .26); groove(I, T["ajak"], (41, 38, 34, 36, 41, 38, 34, 34, 36, 36), g=.85)
for t, m in zip(T["akun"], (60, 65, 69)): put("fx", t, paper(.1), .18); [put("mus", t, piano(m + d, 1.5), g, 0, .3) for d, g in ((0, .20), (-12, .12), (4 if m == 65 else 3, .09))]
for i, (t, m) in enumerate(zip(T["topik"], (72, 74, 77, 81))): put("fx", t, pop(420 + 70 * i), .15, -.3); put("mus", t, bell(m, 1.5), .12, -.25, .45); put("mus", t, piano(m - 12, 1.1), .16, -.1, .2)
V = T["lain"]; put("fx", V - .2, whoosh(.25), .16); put("fx", T["ajak"] - .2, paper(.12), .16)                      # berbagai hal lain: 10 benda = 10 nada cincin, naik berurutan
for d, m in zip(T["lagi"], (65, 69, 72)): put("fx", V + d, paper(.1), .16); put("mus", V + d, piano(m, 1.5), .17, -.2, .3)
for i in range(10): put("fx", V + T["lagi"][1] + i * .07, pop(480 + 45 * i), .09, .7 * np.sin(i * 1.9)); put("mus", V + T["lagi"][1] + i * .07, bell(SCALE[i], 1.1), .07, .7 * np.sin(i * 1.9), .45)
A = T["ajak"]; groove(A, A + 1.5, (41,), g=.85)                                                                   # ajakan: pulang ke F, goresan panah, denting di nama akun
for m in (53, 60, 65, 69, 72): put("mus", A, piano(m, 1.5), .11, (m - 62) / 14, .3)
put("fx", A - .2, whoosh(.25), .16); put("fx", A, pop(620), .18, -.3); put("fx", A + .2, scratch(.3, 2), .14); put("mus", A + .5, bell(84, 1.2), .11, 0, .4)
put("fx", T["keluar"] - .06, whoosh(.3), .26); put("fx", Z - .05, whoosh(.8), .30); put("fx", Z + .35, scratch(.42, 9), .26); put("fx", Z + .74, clap(), .10, rev=.3)
r = piano(53, 1.2)[::-1][-int(.5 * SR):]; put("mus", DUR - len(r) / SR, r * np.linspace(0, 1, len(r)) ** 2, .30)

t = tt(1.6); ir = np.stack([rng.normal(size=len(t)) * np.exp(-t * 4.2) for _ in (0, 1)], 1); wet = np.stack([fftconvolve(np.tile(filt(bus["verb"][:, c], 5000), 2), ir[:, c])[N:2 * N] for c in (0, 1)], 1) * .035
quiet = np.ones(N); a, b = int(T["hening"] * SR), int((T["hening"] + .9) * SR); quiet[a:b] = np.linspace(1, .25, b - a); quiet[b:int((T["intro"] - .3) * SR)] = .25
hiss = filt(rng.normal(size=N), [300, 5000], "band") * .0016                                                  # kertas dan ruang, supaya hening tidak mati
mus = bus["mus"] + wet * quiet[:, None]; fx = bus["fx"] + hiss[:, None]; name = "musik.wav"
if len(sys.argv) > 1:
    with wave.open(sys.argv[1]) as w: assert w.getframerate() == SR, "narasi harus 48 kHz (voice_prep.py)"; ch = w.getnchannels(); v = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, ch).mean(1) / 32768
    v = np.pad(v, (0, max(0, N - len(v))))[:N]; env = np.convolve(np.abs(v), np.ones(4800) / 4800, "same"); duck = 1 - .5 * np.clip(env / .02, 0, 1); v = v / np.sqrt(np.mean(v[env > .01] ** 2)) * .16
    ucap = lambda s: s - .6 * (2 - 2 * duck[:, None]) * sosfiltfilt(butter(2, np.array([300, 4000]) / (SR / 2), "band", output="sos"), s, axis=0); mus, fx = ucap(mus), ucap(fx)   # pita ucapan turun 8 dB lagi di bawah suara
    mus, fx, name = mus * duck[:, None] * .75, fx * (.5 + .5 * duck[:, None]) * .8 + v[:, None], "mix.wav"
out = np.tanh((mus + fx) * 1.1); (HERE / "out").mkdir(exist_ok=True); tmp = HERE / "out/_raw.wav"
out[-480:] *= np.linspace(1, 0, 480)[:, None]; out[:96] *= np.linspace(0, 1, 96)[:, None]                       # titik putar tanpa klik
with wave.open(str(tmp), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out / np.abs(out).max() * .9, -1, 1) * 32767).astype("<i2").tobytes())
m = json.loads(re.search(r"\{[^{}]*\}\s*$", subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "loudnorm=I=-14:TP=-1.2:LRA=20:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr).group(0))
gain = min(-14 - float(m["input_i"]), 6)                                                                       # satu gain tetap + limiter: momen hening tidak ikut dinaikkan
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(tmp), "-af", f"volume={gain:.2f}dB,alimiter=limit=.79:attack=2:release=60:level=false", "-ar", str(SR), str(HERE / "out" / name)], check=True); tmp.unlink(); print(name, "gain %.1f dB" % gain)
