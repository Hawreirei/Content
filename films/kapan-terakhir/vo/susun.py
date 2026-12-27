"""Susun narasi kreator ke waktu film. Suara tidak diregangkan: hanya dipotong di jeda, lalu ditaruh di adegannya.
python3 vo/susun.py        -> vo/el/susun.wav (48 kHz, sepanjang film), vo/el/align.json, out/kapan-terakhir.srt
python3 vo/susun.py --cek  -> cari tiap potongan di out/mix.wav; selisihnya harus di bawah 20 ms
Sebelumnya: python3 ../../hawreirei-style/tools/voice_prep.py NARASI.mp3 .  (menulis vo/el/full.wav)"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, fftconvolve, sosfiltfilt
F = Path(__file__).parent.parent; JS = (F / "film.js").read_text(); DUR = float(re.search(r"DUR = ([\d.]+)", JS).group(1))
T = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(%s))" % re.search(r"const T = (\{.*?\n\});", JS, re.S).group(1)]))
x, SR = sf.read(F / "vo/el/full.wav"); assert SR == 48000
# (awal, akhir di rekaman, detik kata jangkar di rekaman, detik film, teks subtitle [(teks, awal kata, akhir) di rekaman])
P = [
    (0, 2.40, .00, T["q"][0] + .03, [("Kapan terakhir kali kamu pakai matematika?", .03, 2.24)]),
    (2.78, 3.64, 2.86, T["barusan"] + .04, [("Barusan.", 2.86, 3.48)]),
    (4.38, 7.10, 4.45, T["ingat"][0], [("Waktu kamu mengira-ngira “kapan”.", 4.45, 6.90)]),
    (7.60, 9.56, 7.68, T["ring"] + .02, [("Matematika selalu ada.", 7.68, 9.38)]),
    (9.75, 10.90, 9.83, T["kata"][0] + .02, [("Di takaran.", 9.83, 10.75)]),
    (11.09, 12.15, 11.17, T["kata"][1] + .02, [("Di irama.", 11.17, 12.00)]),
    (12.36, 13.14, 12.45, T["kata"][2] + .02, [("Di jarak.", 12.45, 12.99)]),
    (13.51, 14.95, 13.60, T["jari"][0] + .02, [("Selama ini", 13.60, 14.81)]),
    (15.10, 16.60, 15.18, T["jari"][2] + .02, [("kamu menyebutnya", 15.18, 16.42)]),
    (16.84, 17.46, 16.92, T["hidup"][4] + .04, [("hidup.", 16.92, 17.33)]),
    (17.92, 23.25, 18.01, T["intro"] + .02, [("Di akun ini, kita bahas matematika.", 18.01, 20.33), ("Ada soal cerita, trik hitung,", 20.78, 23.13)]),
    (23.27, 27.30, 23.39, T["topik"][2] + .02, [("pecahan, logika,", 23.39, 25.00), ("dan berbagai hal menarik lainnya.", 25.33, 27.10)]),
    (27.42, 28.36, 27.50, T["ajak"] + .02, [("Ikuti, ya.", 27.50, 28.18)]),
]
hp = sosfiltfilt(butter(2, 75 / (SR / 2), "high", output="sos"), x); env = lambda s: np.convolve(np.abs(s), np.ones(2400) / 2400, "same"); aktif = lambda s: s[env(s) > .25 * env(s).max()]
db = lambda s: 20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-9)
pita = lambda s: sosfiltfilt(butter(2, np.array([300, 4000]) / (SR / 2), "band", output="sos"), s)
def potong(a, b): s = hp[int(a * SR):int(b * SR)].copy(); n = int(.012 * SR); s[:n] *= np.linspace(0, 1, n); s[-n:] *= np.linspace(1, 0, n); return s
if "--cek" in sys.argv:
    m, r = sf.read(F / "out/mix.wav"); m = m.mean(1); buruk = 0
    for a, b, j, t, _ in P:
        s = potong(a, b); t0 = t - (j - a); lo = max(0, int((t0 - .25) * SR)); c = fftconvolve(m[lo:int((t0 + b - a + .25) * SR)], s[::-1], "valid"); d = (lo + int(np.argmax(c))) / SR - max(0, t0); buruk += abs(d) > .02
        i = round((max(0, t0) + d) * SR); q = m[i:i + len(s)]; s = s[:len(q)]; v = s * (q @ s) / (s @ s); k = env(s) > .25 * env(s).max(); snr = db(pita(v)[k]) - db(pita(q - v)[k])   # suara vs sisanya di pita ucapan
        print(f"{_[0][0][:34]:36} harus {t0:6.3f}  selisih {d * 1000:+6.1f} ms   suara di atas musik {snr:+5.1f} dB")
    sys.exit(print("SINKRON" if not buruk else f"{buruk} potongan meleset"))
out = np.zeros(int(DUR * SR)); L = [db(aktif(potong(a, b))) for a, b, *_ in P]; ref = np.median(L); akhir = 0; srt, al = [], []
cap = lambda t: "%02d:%02d:%02d,%03d" % (t // 3600, t % 3600 // 60, t % 60, round(t % 1 * 1000) % 1000)
for (a, b, j, t, sub), l in zip(P, L):
    g = .85 * (ref - l); assert np.isfinite(g), sub; s = potong(a, b) * 10 ** (g / 20); i = max(0, round((t - (j - a)) * SR)); s = s[:len(out) - i]; out[i:i + len(s)] += s                 # bisikan dinaikkan, tapi tetap lebih pelan
    assert t - (j - a) >= akhir - .13, ("tumpang tindih", sub); akhir = t - (j - a) + b - a
    print(f"{t:6.2f}  {l:6.1f} dB {g:+5.1f}  " + " / ".join(q[0] for q in sub)); al.append({"a": a, "b": b, "film": round(t - (j - a), 3), "gain_dB": round(g, 1), "teks": [q[0] for q in sub]})
    srt += [(q[0], q[1] - j + t, q[2] - j + t + .25) for q in sub]
srt = [(s, a, min(b, srt[i + 1][1] - .02) if i + 1 < len(srt) else b) for i, (s, a, b) in enumerate(srt)]
(F / "out").mkdir(exist_ok=True); (F / "out/kapan-terakhir.srt").write_text("\n".join(f"{i}\n{cap(a)} --> {cap(b)}\n{s}\n" for i, (s, a, b) in enumerate(srt, 1)))
sf.write(F / "vo/el/susun.wav", out / np.abs(out).max() * .9, SR, "PCM_16"); (F / "vo/el/align.json").write_text(json.dumps(al, ensure_ascii=False, indent=0))
