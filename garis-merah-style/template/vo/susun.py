"""Susun narasi kreator ke waktu film. Suara tidak diregangkan: dipotong di jedanya, lalu tiap baris vo/naskah.txt ditaruh di waktu T-nya.
python3 vo/susun.py NARASI.mp3   -> vo/el/susun.wav, vo/el/align.json, out/<film>.srt; mencetak baris yang tidak muat dan berapa T harus digeser
python3 vo/susun.py --cek        -> cari tiap baris di out/mix.wav: selisih harus < 20 ms, suara sebaiknya >= 8 dB di atas musik
Pembagian jeda ke baris ditebak dari panjang teks; kalau meleset, tulis nomor segmen pertama tiap baris: --segmen 0,2,3,..."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, fftconvolve, sosfiltfilt
F = Path(__file__).parent.parent; EL = F / "vo/el"; JS = (F / "film.js").read_text(); DUR = float(re.search(r"DUR = ([\d.]+)", JS).group(1)); SR = 48000
T = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(%s))" % re.search(r"const T = (\{.*?\n\});", JS, re.S).group(1)]))
db = lambda s: 20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-9); env = lambda s: np.convolve(np.abs(s), np.ones(2400) / 2400, "same"); keras = lambda s: env(s) > .25 * env(s).max()
saring = lambda s, f, t: sosfiltfilt(butter(2, np.array(f) / (SR / 2), t, output="sos"), s)
def potong(x, a, b): s = x[max(0, int(a * SR)):int(b * SR)].copy(); n = int(.012 * SR); s[:n] *= np.linspace(0, 1, n); s[-n:] *= np.linspace(1, 0, n); return s
def waktu(k): v = T; [v := v[int(q) if q.isdigit() else q] for q in k.split(".")]; return float(v)

if "--cek" in sys.argv:
    x = saring(sf.read(EL / "full.wav")[0], 75, "high"); m, _ = sf.read(F / "out/mix.wav"); m = m.mean(1); buruk = 0
    for r in json.loads((EL / "align.json").read_text()):
        s = potong(x, r["a"], r["b"]); t0 = r["film"]; lo = max(0, int((t0 - .25) * SR)); c = fftconvolve(m[lo:int((t0 + r["b"] - r["a"] + .25) * SR)], s[::-1], "valid"); i = lo + int(np.argmax(c)); d = i / SR - t0
        q = m[i:i + len(s)]; s = s[:len(q)]; v = s * (q @ s) / (s @ s); k = keras(s); snr = db(saring(v, [300, 4000], "band")[k]) - db(saring(q - v, [300, 4000], "band")[k]); buruk += abs(d) > .02
        print(f"{r['teks'][:38]:40} di {t0:6.2f}  selisih {d * 1000:+6.1f} ms  suara di atas musik {snr:+5.1f} dB{'  PELAN' if snr < 8 else ''}")
    sys.exit(print("SINKRON" if not buruk else f"{buruk} baris meleset") or bool(buruk))

rows = [[q.strip() for q in l.split("|")] for l in (F / "vo/naskah.txt").read_text().splitlines() if l.strip() and l[0] != "#"]; EL.mkdir(exist_ok=True)
src = next((a for a in sys.argv[1:] if a.lower().endswith((".mp3", ".wav", ".m4a"))), None)
if src: subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", str(EL / "full.wav")], check=True)      # 48 kHz wajib
x = saring(sf.read(EL / "full.wav")[0], 75, "high"); h = SR // 100; e = np.array([db(x[i:i + h]) for i in range(0, len(x) - h, h)]); on = e > e.max() - 38
seg = []; [seg.append([i, i + 1]) if not seg or i - seg[-1][1] >= 14 else seg[-1].__setitem__(1, i + 1) for i in np.flatnonzero(on)]; seg = [(a / 100, b / 100) for a, b in seg if b - a >= 6]; n, S = len(rows), len(seg)
assert S >= n, f"hanya {S} potongan suara untuk {n} baris: gabungkan baris di naskah.txt"
E = np.array([len(r[1]) + 2 for r in rows], float); E *= sum(b - a for a, b in seg) / E.sum()                       # perkiraan lama tiap baris dari kecepatan bicara rekaman ini
if "--segmen" in sys.argv: awal = [int(v) for v in sys.argv[sys.argv.index("--segmen") + 1].split(",")]
else:  # DP: lama ucapan cocok dengan panjang teks, jeda panjang sebaiknya jatuh di antara baris
    lama = np.cumsum([0] + [b - a for a, b in seg]); jeda = [0] + [seg[i][0] - seg[i - 1][1] for i in range(1, S)]; D = np.full((n + 1, S + 1), 1e9); K = np.zeros((n + 1, S + 1), int); D[0, 0] = 0
    for k in range(1, n + 1):
        for j in range(k, S + 1):
            for i in range(k - 1, j): c = D[k - 1, i] + (lama[j] - lama[i] - E[k - 1]) ** 2 / E[k - 1] + .35 * sum(jeda[i + 1:j]); (c < D[k, j]) and (D.__setitem__((k, j), c), K.__setitem__((k, j), i))
    awal = [S]; [awal.insert(0, K[k, awal[0]]) for k in range(n, 0, -1)]; awal = awal[:-1]
batas = list(awal) + [S]; out = np.zeros(int(DUR * SR)); P = []
for (k, ucap, *sub), i, j in zip(rows, batas, batas[1:]): a, b = seg[i][0], seg[j - 1][1]; P.append(dict(kunci=k, teks=ucap, sub=sub[0] if sub and sub[0] else ucap, a0=a, b0=b, a=round(max(0, a - .07, (seg[i - 1][1] + a) / 2 if i else 0), 3), b=round(min(len(x) / SR, b + .12, (b + seg[j][0]) / 2 if j < S else 1e9), 3), jumlah=j - i))
L = [db((s := potong(x, p["a"], p["b"]))[keras(s)]) for p in P]; ref = float(np.median(L)); srt = []; muat = True
for q, (p, l) in enumerate(zip(P, L)):
    t = waktu(p["kunci"]) + .02; gain = .85 * (ref - l); s = potong(x, p["a"], p["b"]) * 10 ** (gain / 20); p["film"] = round(max(0, t - (p["a0"] - p["a"])), 4); i = round(p["film"] * SR); s = s[:len(out) - i]; out[i:i + len(s)] += s; akhir = t + p["b0"] - p["a0"]   # bisikan dinaikkan, tapi tetap lebih pelan
    nx = waktu(P[q + 1]["kunci"]) if q + 1 < n else DUR; kurang = akhir + .08 - nx; muat &= kurang <= 0
    print(f"{p['kunci']:>8} {t:6.2f}-{akhir:6.2f}  {p['jumlah']} segmen  {gain:+5.1f} dB  {p['teks'][:46]}" + (f"   TIDAK MUAT: beri {kurang:.2f} dtk lagi" if kurang > 0 else "")); srt.append((p["sub"], t, min(akhir + .25, nx - .02) if kurang <= 0 else akhir))
cap = lambda t: "%02d:%02d:%02d,%03d" % (t // 3600, t % 3600 // 60, t % 60, round(t % 1 * 1000) % 1000); (F / "out").mkdir(exist_ok=True)
(F / f"out/{F.name}.srt").write_text("\n".join(f"{i}\n{cap(a)} --> {cap(b)}\n{s}\n" for i, (s, a, b) in enumerate(srt, 1)))
sf.write(EL / "susun.wav", out / np.abs(out).max() * .9, SR, "PCM_16"); (EL / "align.json").write_text(json.dumps([{k: p[k] for k in ("kunci", "teks", "a", "b", "film")} for p in P], ensure_ascii=False, indent=0)); print("MUAT" if muat else "Longgarkan T di film.js, lalu jalankan lagi")
