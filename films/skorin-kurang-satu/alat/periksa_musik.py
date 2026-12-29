"""Gambar spektrogram + kenyaringan per 0,25 dtk, dan cek apakah bunyi jatuh tepat di benturan. python3 alat/periksa_musik.py -> out/musik.png"""
import json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.signal import butter, sosfilt, stft
H = Path(__file__).parent.parent; f = wave.open(str(H / "out/musik.wav")); a = np.frombuffer(f.readframes(f.getnframes()), "<i2").reshape(-1, 2) / 32768.; m = a.mean(1); SR = 48000
js = (H / "film.js").read_text(); T = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify((()=>(%s))()))" % re.search(r"const T = (\{.*?\n\});", js, re.S).group(1)]))
hp = sosfilt(butter(4, 250 / 24000, "high", output="sos"), m); db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6)
if "--tabel" in sys.argv:
    for k in range(0, 45): print("%4d %s   HP: %s" % (k, " ".join("%6.1f" % db(m[int((k + j / 4) * SR):int((k + (j + 1) / 4) * SR)]) for j in range(4)), " ".join("%6.1f" % db(hp[int((k + j / 4) * SR):int((k + (j + 1) / 4) * SR)]) for j in range(4))), end="   |" if k % 2 == 0 else "\n")
    print()
# serangan bunyi: kenaikan energi pita tinggi per 5 ms
F, t, S = stft(m, SR, nperseg=1024, noverlap=1024 - 240); L = np.log1p(300 * np.abs(S)); fl = np.maximum(0, np.diff(L, axis=1)).sum(0); t = t[1:]
s1 = T["l1"][0] + .62 * (T["l1"][1] - T["l1"][0]); hit = {"lompat1": T["l1"][0], "garis TWK": s1, "lompat2": T["l2"][0], "garis TIU": sum(T["l2"]) / 2, "mendarat": T["l2"][1], "lompat3": T["l3"][0], "tembus": T["tembus"], **{f"pantul{i}": x for i, x in enumerate(T["dasar"][:3])}, "soal +1": T["pola"][1], **{f"kotak{i}": x for i, x in enumerate(T["cap"])}, **{f"dinding{i}": x for i, x in enumerate(T["dinding"][:3])}, **{f"tangga{i}": x for i, x in enumerate(T["tangga"])}, "tembus2": T["tembus2"], "garis2 TWK": T["m1"][0] + .56 * (T["m1"][1] - T["m1"][0]), "garis2 TIU": sum(T["m2"]) / 2, "166": T["lewat"], "masuk O": T["masuk"], **{f"papan{i}": x for i, x in enumerate(T["papan"])}}
med = np.median(fl); buruk = 0
for k, x in hit.items():
    j = np.where(abs(t - x) < .04)[0]; p = j[np.argmax(fl[j])]; geser = (t[p] - x) * 1000; kuat = fl[p] / med; ok = abs(geser) < 34 and kuat > 2; buruk += not ok
    if not ok or "-v" in sys.argv: print("%-12s %6.2f  geser %+4.0f ms  kuat %.1f %s" % (k, x, geser, kuat, "" if ok else "<-- cek"))
print(len(hit), "benturan dicek,", buruk, "meleset")
im = np.zeros((420, 1800)); D = 20 * np.log10(np.abs(S) + 1e-6)
for y in range(420): fr = 40 * (16000 / 40) ** ((419 - y) / 419); im[y] = D[min(int(fr / (SR / 1024)), D.shape[0] - 1)][np.linspace(0, D.shape[1] - 1, 1800).astype(int)]
g = Image.fromarray((np.clip((im + 95) / 75, 0, 1) * 255).astype("uint8")); d = ImageDraw.Draw(g)
for x in range(0, 46, 5): d.text((x * 40 + 2, 2), str(x), fill=255); d.line([(x * 40, 0), (x * 40, 420)], fill=90)
g.save(H / "out/musik.png")
