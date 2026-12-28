"""Musik dan efek "Garis Merah × SKORIN" (120 BPM, D mayor). Tanpa narasi, jadi musiknya yang bercerita: garis merah = satu SENAR.
python3 mix.py -> out/musik.wav. Semua waktu dibaca dari T di film.js; instrumen dasar dan master ada di suara.py.
  Babak tinta : detak, goresan pensil, piano naik setengah nada tiap kamera mundur (tidak pernah selesai), lalu hening total setengah detik.
  Rumus 1     : senar sendirian. Jaraknya sama → dua petikan dengan nada yang sama.
  Rumus 2     : dua nada ditukar urutannya di atas akor yang sama: urutan berubah, nilainya tidak. Suaranya ikut memutar dari kiri ke kanan.
  Rumus 3     : 36 semiton = satu pekerjaan. Ani turun 6 semiton per jam dari D6, Budi naik 3 semiton per jam dari D3; keduanya bertemu di D4 pada jam ke-4.
  Rumus 4     : frekuensinya sendiri dikali 1,3 lalu 0,7. Nadanya mendarat di 0,91 D: terdengar kurang, tidak pulang.
  198 kartu   : tiap kartu satu petikan, makin rapat, makin tinggi, lalu ditarik balik.
  Biru        : semua lapisan main bersama, D mayor penuh. Tombol link = satu ping tiap ketuk."""
from suara import *
from scipy.signal import lfilter
_K = {}
def petik(m, d=1.6, terang=.55, f=None):  # senar dipetik (Karplus-Strong); terang 0..1. f = frekuensi bebas
    key = (m, d, terang, f)
    if key not in _K:
        fr = f or hz(m); n = int(d * SR); per = SR / fr - .5; Np = int(per); fr_ = per - Np; r = np.random.default_rng(int(m * 10) + 1); ex = np.zeros(n); q = r.uniform(-1, 1, Np + 1); q = filt(q, 1200 + 9000 * terang, "low", 1); ex[:Np + 1] = q; c = int(Np * .17) + 1; ex[c:] -= .8 * ex[:-c].copy()
        g = .5 ** (1 / (fr * (.55 + .5 * (1 - terang) + 40 / fr))); a = np.zeros(Np + 3); a[0] = 1; s = .5; a[Np] -= g * (1 - fr_) * s; a[Np + 1] -= g * ((1 - fr_) * (1 - s) + fr_ * s); a[Np + 2] -= g * fr_ * (1 - s); y = lfilter([1], a, ex); y += .35 * filt(y, [170, 420], "band") ; y /= np.abs(y).max() + 1e-9; _K[key] = np.tanh(1.3 * y) * np.minimum(1, (d - tt(d)[:n]) / .06)
    return _K[key]
def P(t, m, g=.3, d=1.6, pan=0., rev=.35, te=.55, okt=False): put("mus", t, petik(m, d, te), g, pan, rev); okt and put("mus", t, petik(m - 12, d, te * .7), g * .6, pan, rev)
def petikan(t, ms, g=.16, d=1.8, jarak=.012, rev=.35): [P(t + i * jarak, m, g, d, (m - 62) / 26, rev) for i, m in enumerate(ms)]   # satu genjrengan
def ketuk_kayu(f=820): t = tt(.09); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.7 * t)) * np.exp(-t * 60)
def jari(d, naik=True): t = tt(d); x = t / d; nz = rng.normal(size=len(t)); return (filt(nz, [2200, 5200], "band") * (x if naik else 1 - x) + .3 * filt(nz, [600, 1500], "band")) * np.sin(np.pi * x) ** .6   # jari menggeser senar
def kaset(t0, sig, g, dari, ke, n=24): m = len(sig) // n; [put("fx", t0 + i * m / SR, sig[i * m:(i + 1) * m], g, lerp(dari, ke, i / (n - 1))) for i in range(n)]   # suara yang berpindah kiri → kanan
lerp = lambda a, b, k: a + (b - a) * k
def riser(d, f0=300, f1=6000): t = tt(d); x = t / d; nz = rng.normal(size=len(t)); return sum(filt(nz, [f, f * 1.5], "band") * np.exp(-((np.log(f0 * (f1 / f0) ** x) - np.log(f * 1.2)) / .45) ** 2) for f in (300, 500, 850, 1400, 2300, 3800, 6000)) * x ** 1.6
def nada_f(fs, d): t = tt(d); f = np.interp(t / d, np.linspace(0, 1, len(fs)), fs); ph = 2 * np.pi * np.cumsum(f) / SR; return np.tanh(1.2 * (np.sin(ph) + .4 * np.sin(2 * ph) + .22 * np.sin(3 * ph))) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .04)
def stempel(t, g=1.): put("fx", t, boom(.45), .42 * g); put("fx", t, clap(), .22 * g, rev=.3); put("fx", t, ketuk_kayu(430), .3 * g)
def irama(a, b, g=1., bas=None, tepuk=True, hh=True, penuh=True):  # bas: daftar akar, satu per 2 ketuk
    for i, t in enumerate(np.arange(a, b - 1e-6, .5)):
        put("mus", t, kick(), .5 * g)
        if tepuk and i % 2: put("mus", t, clap(), .17 * g, .08, .15); put("mus", t, snap(), .10 * g, -.2, .2)
        if hh:
            for j in range(4): put("mus", t + j * .125, hat(.05 if j != 2 else .12), (.045, .022, .07, .03)[j] * g, .3)
        if bas: r = bas[i // 2 % len(bas)]; put("mus", t, bass(r, .32), .27 * g); penuh and put("mus", t + .25, bass(r + (12 if i % 2 else 7), .18), .16 * g)
def arp(a, b, akor_, g=.11, d=.7, langkah=.25, te=.6): [P(t, akor_[int(round((t - a) / 1)) // 1 % len(akor_)][i % 4], g, d, .35 * np.sin(i * 1.3), .25, te) for i, t in enumerate(np.arange(a, b - 1e-6, langkah))]
D, G_, A_, Bm = (62, 66, 69, 74), (62, 67, 71, 74), (61, 64, 69, 73), (62, 66, 71, 78)

# ================= BABAK TINTA
detak = lambda ts, g=.17: [put("fx", t, tick(i % 2 == 0), g, .3) for i, t in enumerate(ts)]
put("mus", 0, kick(), .5); put("fx", 0, paper(.08), .3); put("mus", 0, piano(50, 1.4), .22, rev=.3); put("mus", 0, piano(57, 1.4), .14, rev=.3); detak(np.arange(0, 1.5, .25), .15); put("mus", .5, piano(63, 1.6), .12, .2, .5); put("mus", 1, piano(62, 1.2), .10, .2, .5); [put("mus", t, kick(), .22) for t in (.5, .62, 1, 1.12)]   # detak jantung
LG = [T["hitung"], 2, T["h2"], 3, T["h3"], T["tumpuk"]]                                              # enam kali kamera mundur
for i, t in enumerate(LG):
    m = 50 + i; put("fx", t, boom(.4), .30 + .035 * i); put("fx", t - .03, whoosh(.24), .15 + .02 * i); put("mus", t, kick(), .5); [put("mus", t, piano(k, .9), .15 + .012 * i, (k - 60) / 20, .2) for k in (m, m + 6, m + 11)]; [put("mus", t + .25, piano(k, .5), .09 + .01 * i, .2, .2) for k in (m + 12, m + 13)]
for i in range(9): put("fx", T["hitung"] + .11 * i, scratch(.10, 1 + i % 2), .15, -.15 + .04 * (i % 5))        # tiap baris hitungan satu goresan
for i in range(9): put("fx", T["h2"] + .1 + .1 * i, scratch(.09, 1 + i % 2), .16, .3)
for i in range(4): put("fx", T["h3"] + .08 + .07 * i, scratch(.07, 1), .17, -.35)
for i in range(1, 6): t = T["h3"] + .125 * i; put("fx", t, paper(.12), .34, .5 * (-1) ** i); put("fx", t, ketuk_kayu(250 + 30 * i), .16); [put("fx", t + .045 * j, scratch(.05, 1), .07, .4 * (-1) ** (i + j)) for j in range(6)]
put("fx", T["h2"], paper(.12), .3, .3); put("fx", T["h3"], paper(.12), .3, -.3)
detak(np.arange(1.5, 2.5, .25)); detak(np.arange(2.5, 3.5, .125), .15); detak(np.arange(3.5, 4.5, .0625), .12); r = riser(1.1); put("fx", T["satu"] - 1.1, r, .30)
S1 = T["satu"]; put("fx", S1 - .02, whoosh(.3), .4); put("fx", S1 + .22, boom(), .62, rev=.3); put("fx", S1 + .22, clap(), .24, 0, .5); put("mus", S1 + .34, bell(86, 1.6), .13, 0, .7)   # semua itu → satu "ting" kecil
put("mus", T["buat"], piano(50, .9), .2); put("mus", T["buat"], piano(56, .9), .16, .1, .4); put("fx", T["buat"], ketuk_kayu(300), .2); put("mus", T["buat"] + .25, piano(55, .9), .14, .1, .4)
Kg = T["kaget"]; put("fx", Kg, boom(.9), .42); [put("mus", Kg, geser(a, b, .98), .10, p, .3) for a, b, p in ((50, 38, 0), (62, 74.5, -.4), (68, 80, .4), (74, 87, 0))]; put("fx", Kg, riser(.98, 400, 5000), .34)   # dolly zoom: nada bawah turun, nada atas naik
# ================= HENING, lalu senar pertama
H = T["hening"]; put("fx", H + .06, jari(.42), .07, -.3)
P(T["f1"], 50, .50, 3.2, 0, .6, .7); P(T["f1"], 62, .20, 3.0, .1, .6, .7); P(T["f1"] + .02, 38, .34, 3., 0, .3, .5)
for t, m in ((.25, 69), (.5, 66)): P(T["f1"] + t, m, .15, 1.6, .2, .5, .5)
P(T["lihat"], 64, .15, 1.6, -.1, .5); [(P(t, 74, .30, 1.6, p, .55, .8), put("fx", t, jari(.18), .04, p)) for t, p in zip(T["busur"], (-.55, .55))]                     # jarak sama = nada sama
for t, ms in zip(T["eq1"], ((62, 67), (64, 69), (62, 66, 74))): petikan(t, ms, .2); put("mus", t, kick(), .34)
P(T["eq1"][2], 38, .34, 1.5, 0, .2, .6); put("mus", T["eq1"][2], bell(86, 1.6), .10, 0, .6); put("fx", T["eq1"][2], pop(620), .14); [put("mus", t, snap(), .09, .2, .3) for t in (9.5, 10, 10.5)]; [P(t, m, .12, .8, .2, .4) for t, m in ((10.25, 69), (10.5, 71), (10.75, 73))]
# ================= RUMUS 2: menukar urutan. + kick dan jentikan
A, B, Cc = T["f2"], T["putar"], T["sampai"]; put("fx", A, clap(), .26, 0, .3); put("fx", A - .15, whoosh(.2), .16); irama(A, B, .72, tepuk=False, hh=False); [put("mus", t, snap(), .13, .25, .3) for t in (11.5, 12.5)]; [put("mus", t, bass(43, .4), .24) for t in (11, 11.5, 12, 12.25)]
MOT = lambda a, b, t, g=.26: (P(t, a, g, 1.3, -.4, .35, .75), P(t + .25, b, g, 1.3, .4, .35, .75))
MOT(67, 74, A); MOT(67, 74, A + .75, .16); P(A + 1.25, 71, .13, .8, 0, .4)
kaset(B - .05, whoosh(Cc - B + .1), .42, -.9, .9); kaset(B, jari(Cc - B), .10, .9, -.9); put("mus", B, geser(55, 67, Cc - B), .08, 0, .4); [put("fx", B + .75 * i / 8, tick(i % 2), .09, lerp(-.8, .8, i / 7)) for i in range(8)]
stempel(Cc, .7); irama(Cc, T["f3"], .8, (43, 43, 45), tepuk=False); MOT(74, 67, Cc, .28); petikan(T["eq2"][1], (67, 71, 74, 79), .16); put("mus", T["eq2"][1], bell(91, 1.4), .09, .1, .5); put("fx", T["eq2"][1], pop(700), .15); MOT(74, 67, 14.5, .16)
# ================= RUMUS 3: dua suara menuju nada yang sama. + bass
A, B, M = T["f3"], T["kerja"], T["ketemu"]; put("fx", A - .12, whoosh(.2), .16); put("fx", A, whoosh(1.0, False), .22); put("mus", A, bass(38, .9), .30); put("mus", A, kick(), .5); petikan(A, (62, 65, 69), .13); [put("mus", t, hat(), .05, .3) for t in np.arange(A, B, .25)]; [put("mus", t, snap(), .12, .2, .3) for t in (15.5,)]; P(15.5, 81, .12, .7, .5, .4); P(15.75, 45, .2, .7, -.4, .3)
n = 16; [P(B + i / n, 86 - 24 * i / n, .10 + .10 * i / n, .5, .6 * (1 - i / n), .3, .8) for i in range(0, n, 2)]; [P(B + i / n, 50 + 12 * i / n, .16 + .10 * i / n, .6, -.6 * (1 - i / n), .3, .6) for i in range(0, n, 4)]                      # Ani 8 petikan turun, Budi 4 petikan naik
for i in range(4): put("mus", B + .25 * i, kick(), .42); put("fx", B + .25 * i, tick(1), .16, 0); put("fx", B + .25 * i, jari(.2), .05, .3 * (-1) ** i)
put("fx", M - .5, riser(.5), .18); stempel(M, .9); P(M, 62, .42, 2.0, 0, .5, .8, True); petikan(M + .02, (57, 62, 66, 69), .13); put("mus", M, bell(86, 1.6), .10, 0, .5)
irama(M, T["f4"], .88, (38, 43), tepuk=True); arp(M + .5, T["f4"], (D, G_), .10); put("fx", T["eq3"], paper(.1), .2); petikan(T["eq3"], (66, 69, 74), .12)
# ================= RUMUS 4: 100 → 130 → 91 dibunyikan apa adanya. + tepuk, lalu lubang tepat sebelum jatuh
A, Nk, Tr, J = T["f4"], T["naik"], T["turun"], T["jatuh"]; put("fx", A - .12, whoosh(.2), .16); put("fx", A, boom(.5), .3); irama(A, Tr, .9, (38, 38), tepuk=True); petikan(A, (62, 69, 74), .16); f0 = hz(62)
nk = np.linspace(0, 1, 30); put("mus", Nk + .1, nada_f(f0 * (1 + .3 * nk ** 2 * (3 - 2 * nk)), .7), .13, 0, .4); put("mus", Nk + .8, nada_f([f0 * 1.3, f0 * 1.3], .4), .12, 0, .4); [P(Nk + .1 + .1 * i, 62 + [0, 1, 2, 3, 4, 4.5, 4.54][i], .13, .4, -.3 + .1 * i, .3, .8) for i in range(7)]
put("mus", Tr + .2, nada_f(f0 * 1.3 * (1 - .3 * nk ** 2), .3), .17, .1, .4); put("fx", Tr + .2, whoosh(.32, False), .34)
stempel(J, 1.1); put("fx", J, boom(1.2), .3); put("mus", J, petik(60.4, 1.8, .8, f0 * .91), .34, .1, .5); put("mus", J, bass(38, .9), .28); put("mus", J + .5, petik(60.4, 1.0, .8, f0 * .91), .16, .1, .5)
irama(J + .5, T["mundur"], .7, (38, 40, 45), tepuk=True); [petikan(t, ms, .13) for t, ms in zip(T["eq4"], ((64, 67), (64, 67, 73)))]; put("fx", T["eq4"][0], pop(420), .16); put("fx", T["eq4"][1], scratch(.2, 3), .1); arp(22, 23, ((61, 64, 67, 69),), .10)
# ================= MUNDUR: 4, lalu 198
A, L_, Gn, I_ = T["mundur"], T["lagi"], T["genap"], T["isap"]; put("fx", A, whoosh(.7, False), .34); put("mus", A, bass(38, 1.6), .3); put("mus", A, kick(), .55); petikan(A, (50, 57, 62, 66), .18, 2.4)
for i, m in enumerate((62, 67, 69, 74)): P(A + .12 + .09 * i, m, .20, 1.4, -.5 + .33 * i, .5, .8)                                                                          # empat kartu = empat petikan
put("fx", T["baru"], pop(560), .16); P(T["baru"], 74, .20, 1.6, 0, .6, .8); put("mus", T["baru"], bell(86, 1.6), .08, 0, .5); [put("mus", t, snap(), .11, .2, .4) for t in (24, 24.5)]; [P(t, m, .13, .9, .2, .5) for t, m in ((24.25, 69), (24.5, 67), (24.75, 64))]; put("mus", 24, bass(43, .9), .24); [put("mus", t, kick(), .3) for t in (24, 24.5)]
SK_ = [m + 12 * o for o in range(4) for m in (50, 52, 54, 57, 59)] + [98]; js = lambda x: x * x * (3 - 2 * x); kini = 0
for i in range(int((Gn - L_) * 48)):                                                                                                                             # petikan mengikuti jumlah kartu yang benar-benar muncul
    n_ = round(194 * js(i / ((Gn - L_) * 48)) ** 1.1)
    if n_ - kini >= 5: kini = n_; t = L_ + i / 48; k = n_ / 194; P(t, SK_[int(k * (len(SK_) - 1))], .10 + .06 * k, .45, .8 * np.sin(n_ * .7), .3, .8); put("fx", t, paper(.04), .10 + .08 * k, .7 * np.sin(n_)); put("fx", t, tick(n_ % 2), .05)
put("fx", L_, whoosh(1.1, False), .28); [put("mus", t, kick(), .4) for t in np.arange(L_, Gn, .25)]; put("mus", L_, bass(45, 1.0), .28); put("fx", L_, riser(2.0), .30)
petikan(Gn, (57, 64, 69, 73, 76), .17, 1.2); put("fx", Gn, clap(), .2, 0, .4); put("mus", Gn, kick(), .5); put("mus", Gn, bass(45, .7), .3); [put("mus", t, clap(), .05 + .15 * i / 7, .1, .2) for i, t in enumerate(np.linspace(Gn, I_ - .05, 8))]
put("fx", I_, whoosh(.3)[::-1] * np.linspace(.2, 1, int(.3 * SR)), .42); put("mus", I_ - .1, petik(69, 1.0, .8)[::-1][-int(.4 * SR):] * np.linspace(0, 1, int(.4 * SR)) ** 2, .3)
# ================= BIRU: semuanya main bersama
A, Pt, Lt, Jl, Hg, Lk, Pl = (T[k] for k in ("pdf", "peta", "latihan", "jual", "harga", "link", "pulang")); stempel(A, 1.35); put("fx", A, boom(), .5, rev=.2); petikan(A, (38, 50, 57, 62, 66, 69, 74), .20, 2.6); put("mus", A, bell(86, 2), .12, 0, .5); put("mus", A, bell(81, 2), .08, .3, .5)
irama(A, Jl, 1.0, (38, 43, 45, 38, 43)); MEL = [(0, 74), (.5, 74), (.75, 76), (1, 78), (1.5, 74), (2, 71), (2.5, 74), (2.75, 76), (3, 74), (3.5, 69), (4, 71), (4.5, 73), (4.75, 76), (5, 78), (5.25, 76)]
for d, m in MEL: P(A + d, m, .24, 1.1, .1, .35, .85); P(A + d, m - 12, .10, .9, -.3, .3, .6)
arp(A, Jl, (D, D, G_, A_, D, G_), .07, .5, .25, .7)
put("fx", Pt - .3, whoosh(.32), .28); [(put("fx", t, scratch(.32, 1), .20, 0), P(t, m, .2, 1.4, .2, .5, .9)) for t, m in zip(T["baris"], (81, 86))]; put("fx", T["baris"][1] - .3, whoosh(.3, False), .16); put("fx", Lt - .05, whoosh(.36), .30); put("fx", T["bahas"], paper(.16), .36, .4); put("fx", T["bahas"], ketuk_kayu(260), .2, .4)
# ajakan: sampul masuk, harga distempel, garis merah menunjuk, tombol berdenyut
put("fx", Jl - .1, whoosh(.3), .26); stempel(Jl, .8); petikan(Jl, (43, 55, 62, 67, 71), .18, 2.); irama(Jl, Hg, .8, (43,), tepuk=False); [P(Jl + d, m, .14, .8, -.3 + .3 * i, .4, .8) for i, (d, m) in enumerate(((.05, 67), (.25, 71), (.5, 74)))]; [put("fx", Jl + d, pop(480 + 90 * i), .12) for i, d in enumerate((.5, .65, .8))]
stempel(Hg, 1.3); petikan(Hg, (45, 57, 64, 69, 73), .18, 1.6); [put("mus", Hg + .02 + .05 * i, bell(m, 1.8), .09, .3, .4) for i, m in enumerate((88, 93))]; irama(Hg, Lk, .9, (45,)); put("fx", Hg + .35, scratch(.4, 1), .20); P(Hg + .75, 76, .20, 1.2, 0, .5, .9); kaset(Lk - .3, jari(.36), .12, .3, -.6)
stempel(Lk, 1.2); petikan(Lk, (38, 50, 57, 62, 66, 69, 74), .20, 2.6); irama(Lk, Pl - .25, 1.0, (38, 43, 38)); [put("mus", t, bell(86 if i % 2 == 0 else 90, .9), .10, .1, .3) for i, t in enumerate(np.arange(Lk, Pl - .25, .5))]
for d, m in ((0, 74), (.5, 74), (.75, 76), (1, 78), (1.5, 81), (2, 78), (2.25, 76), (2.5, 74)): P(Lk + d, m, .24, 1.2, .1, .4, .85); P(Lk + d, m - 12, .10, .9, -.3, .3, .6)
# pulang: kamera kembali ke meja, detak lagi
put("fx", Pl - .06, whoosh(.6, False), .34); detak(np.arange(Pl + .25, DUR - .01, .125), .13); mundur(50)
for b in bus.values(): b[:int(H * SR)] *= .80                                                           # babak tinta sedikit di bawah puncak biru
master((H, T["f1"] - .02))
