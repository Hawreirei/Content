"""Lembar suara film ini: musik orisinal + suara dapur, dijatuhkan tepat di kejadian gambar.
Pakai: python3 mix.py [film.js] [keluaran.wav] [--cek]   (hanya numpy + ffmpeg untuk mengukur kekerasan)"""
import pathlib, sys
import numpy as np
here = pathlib.Path(__file__).resolve().parent
for p in (here / "tools", here.parent / "tools"): sys.path.insert(0, str(p))
import suara as S
from suara import seed, norm, curve, env, contacts

av = [a for a in sys.argv[1:] if not a.startswith("--")]; film = av[0] if av else here / "film.js"; dst = av[1] if len(av) > 1 else here / "out" / "audio.wav"
T0, LEN, DUR = S.shots(film); pathlib.Path(dst).parent.mkdir(parents=True, exist_ok=True); M = S.Mix(DUR)
at = lambda n, t=0.: T0[n - 1] + t                       # waktu lokal adegan n → waktu film
fx = lambda n, t, x, g=1., pan=0.: M.put("fx", at(n, t), x, g, pan)
potong = lambda n, t0, hz: [t0 + k / hz for k in range(9) if t0 + k / hz < LEN[n - 1] - .04]   # sama dengan irama() di film.js: pisau menyentuh papan pada t0 + k/hz

# ================= musik =================
# 10 birama + akor penutup tepat di adegan terakhir (meja tersaji)
BAR = T0[-1] / 10; B = BAR / 4; R = np.random.default_rng(4)
CH = [(43, 50, 59, 62, 66), (40, 52, 59, 62, 67), (48, 55, 59, 64, 67), (50, 57, 62, 64, 69), (47, 54, 57, 62, 66), (40, 52, 55, 62, 67), (45, 52, 60, 64, 67), (50, 57, 60, 64, 66), (48, 55, 62, 64, 67), (50, 57, 62, 66, 69)]
PAT = [(0, 0, 1), (1, 2, .62), (2, 3, .72), (3, 1, .50), (3.98, 4, .84), (5, 3, .56), (6, 2, .66), (7, 3, .52)]
hum = lambda k=.010: R.normal() * k
for b, c in enumerate(CH):
    t = b * BAR; full = b >= 1
    for e, i, v in PAT:
        M.put("gitar", t + e * B / 2 + hum(.006) + .012, S.gitar(c[i], 2.4, v * (.9 + .1 * R.random())), .30 * v, -.22 + .10 * (i - 2))
    M.put("pad", t - .35, S.pad([m + 12 if m < 52 else m for m in c[1:]], BAR + .95), .085 if full else .05)
    M.put("bas", t + .01, S.bas(c[0] - 12 if c[0] > 47 else c[0], 1.6), .15); M.put("bas", t + 2.5 * B, S.bas(c[0] - 12 if c[0] > 47 else c[0], .9, .7), .10)
    if b >= 2:
        for q in range(8): M.put("kocok", t + q * B / 2 + hum(.004), S.kocok(), (.030, .016, .042, .018)[q % 4], .35)
MEL = [[(0, 79), (1.5, 78), (2, 74), (3, 71)], [(0, 76), (1.5, 74), (2.5, 71)], [(.5, 76), (1, 79), (2, 78), (3, 76)], [(0, 74), (1, 69), (2.5, 74), (3, 76)], [(0, 79), (1.5, 83), (2, 81), (3, 79)],
       [(0, 78), (1, 76), (2.5, 71), (3, 74)], [(0, 76), (1, 72), (1.5, 76), (2, 79), (3, 81)], [(0, 78), (1.5, 74), (2.5, 76), (3, 78)], [(0, 79), (1, 76), (2, 72), (3, 74)], [(0, 76), (1, 78), (2, 81), (3, 78)]]
for b, bar in enumerate(MEL):
    for q, m in bar: v = .78 + .22 * (q == 0) + .06 * R.random(); M.put("kalimba", b * BAR + q * B + hum(), S.kalimba(m, 1.8, v), .20 * v, .20 + .12 * np.sin(m))
FL = {4: [(0, 71, 3), (3, 74, 1)], 5: [(0, 76, 4)], 6: [(0, 72, 2), (2, 76, 2)], 7: [(0, 78, 3), (3, 74, 1)], 8: [(0, 76, 4)], 9: [(0, 78, 2), (2, 81, 2)]}
for b, l in FL.items():
    for q, m, d in l: M.put("suling", b * BAR + q * B, S.suling(m, d * B + .22), .055, -.35)
end = 10 * BAR  # akor penutup digulung
for i, m in enumerate((43, 50, 59, 62, 67, 71)): M.put("gitar", end + .022 * i, S.gitar(m, 1.6, .9), .27, -.3 + .1 * i)
M.put("kalimba", end + .02, S.kalimba(79, 1.4), .20, .2); M.put("kalimba", end + .16, S.kalimba(83, 1.3, .8), .13, .3); M.put("bas", end, S.bas(43, 1.2), .15); M.put("pad", end - .3, S.pad([55, 59, 62, 67], 1.9), .08)

# ================= suasana =================
seed(21); M.put("alam", 0, S.pond(DUR + .5), .052)
for t, k, g, p in [(.35, 0, .05, .6), (3.0, 1, .035, -.6), (8.4, 2, .022, .5), (13.3, 0, .035, -.5), (17.6, 1, .03, .6), (24.9, 0, .03, .5), (28.35, 2, .045, -.5)]: M.put("alam", t, S.bird(k), g, p)

# ================= suara dapur =================
seed(31)  # 1 panen: gesek daun, batang patah, tanah
fx(1, .02, S.rustle(.30), .26, -.2); fx(1, .30, S.snap(), .62); fx(1, .33, S.scrape(.16, 200, 1500), .16); fx(1, .48, S.rustle(.46), .30, .15)
seed(32)  # 2 bubu naik: air tumpah lalu menetes, udang mengentak
fx(2, 0, S.pour(.80, .8, .7) * curve(.80, (0, .55), (.45, 1), (.80, .25)), .46); fx(2, .12, S.splash(.5, .8), .34); fx(2, .60, S.drips(.55, 30), .30, .1)
for t, p in ((.52, -.2), (.60, .2), (.80, 0), (.95, .25)): fx(2, t, S.crack(), .22, p)
seed(33)  # 3 udang jatuh ke tampah anyaman: ketuk kering, gesek cangkang
for i in range(4): t = .34 + i * .045; fx(3, t, S.knock(1.25 + .08 * i), .30 - .03 * i, -.25 + .16 * i); fx(3, t, S.splash(.26, .5), .14, -.2 + .14 * i)
fx(3, .26, S.rustle(.40), .26); fx(3, .56, S.crack(), .22, .2); fx(3, .68, S.crack(), .16, -.2); fx(3, .10, S.scrape(.6, 300, 2600, 40), .08, -.3)
seed(34); fx(4, -.03, S.pour(.84, 1.15), .50); fx(4, .05, S.rustle(.6), .12)  # 4 cuci sayur
seed(35)  # 5 potong pangkal
fx(5, .18, S.crunch(.6, 26, .13), .52, .1); fx(5, .29, S.knock(.92), .60); fx(5, .40, S.scrape(.20, 400, 3000), .08, .2)
seed(36)  # 6 potong batang
for i, t in enumerate(potong(6, .20, 2.55)): fx(6, t - .035, S.chop(1 + .04 * (i % 3 - 1), .85), .62, .08 * (i % 2))
seed(37)  # 7 bawang merah
for i, t in enumerate(potong(7, .12, 2.8)): fx(7, t - .025, S.chop(1.08 + .03 * (i % 2), .5), .55)
seed(38)  # 8 bawang masuk minyak panas
fx(8, 0, S.sizzle(.78, curve(.78, (0, .16), (.28, .18), (.40, 1), (.60, .8), (.78, .65))), .50); fx(8, .02, S.scrape(.25, 900, 4000), .07, -.3)
for t in (.34, .40, .47): fx(8, t, S.plop(260), .12)
seed(39)  # 9 kuah: desis padam jadi tuangan
fx(9, -.02, S.sizzle(.40, curve(.40, (0, .8), (.12, 1), (.40, 0))), .36); fx(9, .02, S.pour(1.16, .85, .8), .52); fx(9, .05, S.hiss(.7), .08)
seed(40)  # 10 daging masuk
fx(10, 0, S.boil(.98), .22); fx(10, .47, S.splash(.5, 1.4), .52); fx(10, .47, S.plop(130), .44); fx(10, .56, S.drips(.35, 40), .20, .2)
seed(41); fx(11, 0, S.boil(.88), .34)  # 11 diaduk
for i, t in enumerate((.10, .55)): fx(11, t, S.squish(.34), .22, .2 * (-1) ** i); fx(11, t + .12, S.clay(1.5), .13, .3 * (-1) ** i)
seed(42)  # 12 batang masuk
fx(12, 0, S.boil(.88), .26); fx(12, .54, S.splash(.45, .8), .42); fx(12, .56, S.plop(210), .26); fx(12, .62, S.plop(240), .16, .2)
seed(43); fx(13, 0, S.boil(.93), .26); fx(13, .02, S.rustle(.30), .28); fx(13, .34, S.splash(.40, .3), .24); fx(13, .42, S.swish(.40, 500, 2600), .10)  # 13 daun
seed(44); fx(14, 0, S.boil(1.18), .24); fx(14, .08, S.pour(.86, .6, .65), .36); fx(14, .96, S.drips(.22, 16), .20); fx(14, .98, S.clink(.8), .07, .4)  # 14 kecap
seed(45); fx(15, -.02, S.pour(.84, 1.2, 1.1), .46); fx(15, .1, S.drips(.6, 34), .20, .3); fx(15, .30, S.clink(.5), .06, -.2)  # 15 bilas udang
seed(46)  # 16 gunting cangkang
for i, t in enumerate((.277, .647)): fx(16, t - .085, S.snip(), .42, .12); fx(16, t - .01, S.crack(), .36, .05)
seed(47); fx(17, .16, S.squish(1.1) * curve(1.1, (0, .3), (.55, 1), (1.0, .3), (1.1, 0)), .55); fx(17, 1.16, S.plop(420), .14); fx(17, .3, S.drips(.8, 9), .10, .3)  # 17 tarik urat
seed(48)  # 18 cincang bawang putih
for i, t in enumerate(potong(18, .16, 2.8)): fx(18, t - .02, S.chop(1.12 - .04 * (i % 2), .42), .56, -.06 + .06 * (i % 3))
seed(49); fx(19, 0, S.squish(.78), .24)  # 19 aduk mentega
for i, t in enumerate((.10, .30, .52, .70)): fx(19, t, S.clink(.86 + .05 * (i % 3)), .15, .3 * (-1) ** i); fx(19, t - .05, S.scrape(.16, 700, 3600), .09)
seed(50)  # 20 oles mentega: dua sapuan panjang
for i, (a, d) in enumerate(((.02, .52), (.90, .46))): fx(20, a, S.swish(d, 700, 4200), .28, (0, .3)[i]); fx(20, a + .04, S.squish(d), .24, (0, .3)[i])
seed(51)  # 21–24 panggangan: satu bara menyambung, desis naik turun
g0 = at(21); gd = at(25) - g0; d1 = at(22) - g0; d2 = at(23) - g0; d3 = at(24) - g0
M.put("fx", g0 - .02, S.fire(gd + .10), .30); M.put("fx", g0 - .02, S.sizzle(gd + .06, curve(gd + .06, (0, .40), (.08, .45), (.16, 1), (.45, .55), (.62, .55), (.72, 1), (1.0, .60), (d1 + .3, .42), (d2, .50), (d2 + .20, .95), (d2 + .55, .7), (d3 + .2, .62), (gd, .55), (gd + .06, 0))), .44)
fx(21, .09, S.clink(.35), .10, -.1); fx(21, .16, S.tongs(), .20, -.2); fx(21, .65, S.clink(.38), .10, .1); fx(21, .74, S.tongs(), .20, .3); [fx(22, t, S.swish(.42, 700, 4200), .16, -.3 + .2 * i) for i, t in enumerate((.16, .70))]; fx(23, .14, S.swish(.40, 700, 4200), .20)
seed(52)  # 25 ditata di piring
for i, t in enumerate((.36, .94)): fx(25, t + .02, S.clink(.62 + .04 * i), .20, .15 - .12 * i); fx(25, t + .01, S.knock(1.3), .20); fx(25, t + .10, S.tongs(), .16, -.2)
seed(53)  # 26 tutup kendi dibuka, uap keluar
M.put("fx", at(26) - .02, S.fire(1.34), .20); fx(26, .08, S.clay(.95), .42, -.1); fx(26, .10, S.scrape(.26, 240, 2000, 50), .22, -.1); fx(26, .20, S.hiss(1.1), .26); fx(26, .25, S.boil(1.08), .30)
seed(54); fx(27, .02, S.pour(1.06, .8, .75) * curve(1.06, (0, .4), (.3, 1), (.75, .8), (1.06, .35)), .50); fx(27, .46, S.plop(190), .26); fx(27, .53, S.plop(230), .20, .2); fx(27, .5, S.clay(1.7), .08, .3)  # 27 sendok kuah
seed(55)  # 28 daun bawang
fx(28, 0, S.norm(S.grains(.62, lambda u: 70 * (1 - u), lambda: S.tick(1400, 6000, .003))), .46); fx(28, .02, S.rustle(.36), .12, .2); fx(28, .42, S.swish(.4, 400, 2200), .05, .3)
seed(56); fx(29, 0, S.scrape(.44, 160, 1500, 70), .26, -.1); fx(29, .43, S.knock(1.15), .34, -.1); fx(29, .44, S.clink(.7), .12)  # 29 disajikan
seed(57); fx(30, 0, S.hiss(.8), .05)

# ================= ruang + master =================
for b, w in (("gitar", .22), ("kalimba", .40), ("suling", .55), ("pad", .30)): M.verb(b, w, 2.0)
M.verb("fx", .07, .5, 5200)
for b in ("gitar", "kalimba", "suling", "pad", "bas"): M.duck(b, "fx", .26)
MUSIK, FX = .56, 1.0
for b in M.bus: M.bus[b] *= FX if b in ("fx", "alam") else MUSIK
rms = lambda x: 20 * np.log10(np.sqrt((x[:M.n] ** 2).mean()) + 1e-9); mus = sum(M.bus[b] for b in M.bus if b not in ("fx", "alam"))
print("musik %.1f dB · dapur %.1f dB · alam %.1f dB" % (rms(mus), rms(M.bus["fx"]), rms(M.bus["alam"])))
if "--cek" in sys.argv:  # tiap adegan: puncak suara dapur dibanding musik di bawahnya
    for i, (t, l) in enumerate(zip(T0, LEN)): a, b = int(t * S.SR), int((t + l) * S.SR); print("adegan %2d  dapur puncak %6.1f rms %6.1f | musik rms %6.1f" % (i + 1, 20 * np.log10(np.abs(M.bus["fx"][a:b]).max()), 20 * np.log10(np.sqrt((M.bus["fx"][a:b] ** 2).mean())), 20 * np.log10(np.sqrt((mus[a:b] ** 2).mean()))))
I, tp = M.master(dst); print("pembatas menahan paling banyak %.1f dB, rata-rata %.2f dB" % S.GR); print("master %.1f LUFS · puncak %.1f dBTP · %.2f s → %s" % (I, tp, DUR, dst))
