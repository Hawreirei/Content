"""Musik "Kurang satu": gamelan pelog sintetis, dihitung dari benturan bola. Tidak ada tempo tetap: bola yang menentukan ketukannya.
Tiap garis merah = satu senar, satu nada: TWK = 5, TIU = 6, TKP = 1 (nada pulang). Nada naik mengikuti tinggi bola; di skor 165 ia berhenti
120 sen di bawah nada pulang dan menggantung. Baru di 166 nadanya genap, dan gong besar berbunyi untuk pertama kalinya di nada 1.
python3 mix.py -> out/musik.wav   (perlu out/gerak.json dari alat/gerak.mjs)"""
import json, re, subprocess, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt
HERE = Path(__file__).parent; SR = 48000; JS = (HERE / "film.js").read_text(); DUR = float(re.search(r"DUR = ([\d.]+)", JS).group(1)); N = int(DUR * SR); rng = np.random.default_rng(7)
T = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify((()=>(%s))()))" % re.search(r"const T = (\{.*?\n\});", JS, re.S).group(1)])); GER = json.loads((HERE / "out/gerak.json").read_text())
kering, gema, gua = (np.zeros((N + 8 * SR, 2)) for _ in range(3)); TP = 2 * np.pi
tt = lambda d: np.arange(int(d * SR)) / SR
filt = lambda s, f, t="low", o=2: sosfilt(butter(o, np.array(f) / (SR / 2), t, output="sos"), s)
nz = lambda n: rng.normal(size=n)
SEN = {1: 0, 2: 125, 3: 265, 4: 540, 5: 680, 6: 800, 7: 955}                      # pelog, dalam sen
nada = lambda n, ok=0, sen=0: 146.8 * 2 ** (ok + (SEN[n] + sen) / 1200)
def taruh(t, s, g=1., pan=0., rev=.25, cave=0.):
    i = int(round(t * SR)); s = s[:max(0, len(kering) - i)]
    if i < 0: s, i = s[-i:], 0
    for c, p in ((0, np.cos((pan + 1) * np.pi / 4)), (1, np.sin((pan + 1) * np.pi / 4))):
        q = s * g * p * 1.414; kering[i:i + len(s), c] += q; gema[i:i + len(s), c] += q * rev; gua[i:i + len(s), c] += q * cave
ujung = lambda s, a=.002, z=.03: s * np.minimum(1, np.arange(len(s)) / (a * SR)) * np.minimum(1, (len(s) - np.arange(len(s))) / (z * SR))
# ---- alat musik (sintesis modal: tiap logam/bambu/kulit = kumpulan ragam getar yang meluruh sendiri-sendiri)
def saron(f, d=2.4, keras=1.): # bilah sepasang yang sengaja beda beberapa hertz: ombak khas gamelan
    t = tt(d); s = 0
    for r, a, q in ((1, 1, 1.7), (2.71, .42 * keras, 4.2), (5.15, .22 * keras, 8), (8.4, .10 * keras, 15)): s = s + a * np.exp(-q * t) * (np.sin(TP * f * r * t) + .75 * np.sin(TP * (f * r + 5.5) * t + 1))
    return ujung(s * .5 + .25 * keras * filt(nz(len(t)), [2500, 9000], "band") * np.exp(-t * 180), .001)
def bonang(f, d=1.3, redam=1.): t = tt(d); s = sum(a * np.exp(-q * redam * t) * np.sin(TP * f * r * t + i) for i, (r, a, q) in enumerate(((1, 1, 3.4), (1.51, .35, 6), (2.02, .5, 6.5), (2.58, .22, 11), (3.42, .14, 16)))); return ujung(s * .6 + .15 * filt(nz(len(t)), 1800) * np.exp(-t * 90), .001)
def gong(f, d=6., keras=1.):
    t = tt(d); turun = 1 + .012 * np.exp(-t * 3); ph = TP * f * np.cumsum(turun) / SR; s = 0
    for r, a, q, o in ((1, 1, .55, 1.6), (1.49, .30, .9, 2.3), (2.01, .55, .8, 2.7), (2.66, .25, 1.3, 1.9), (3.35, .2, 1.8, 3.1), (4.7, .12, 2.6, 2.2), (6.3, .08, 3.6, 4)): s = s + a * np.exp(-q * t) * (np.sin(r * ph) + .6 * np.sin(r * ph + TP * o * t))
    return ujung(np.tanh(s * .55 * keras) + .1 * keras * filt(nz(len(t)), [200, 1400], "band") * np.exp(-t * 9), .006, .4)
def senar(f, d=2.2, kendur=0.): # garis merah yang dipetik
    t = tt(d); fr = f * (1 + .018 * np.exp(-t * 9) - kendur * t); ph = TP * np.cumsum(fr) / SR; s = sum(np.sin(np.pi * k * .19) / k ** .85 * np.exp(-t * (1.1 + .55 * k)) * np.sin(k * ph * (1 + .00012 * k * k)) for k in range(1, 22)); return ujung(np.tanh(s * 1.1) * .8, .0008)
def bambu(f, d=.34): t = tt(d); return ujung(np.sin(TP * f * t) * np.exp(-t * 17) + .45 * np.sin(TP * f * 3.93 * t) * np.exp(-t * 42) + .5 * filt(nz(len(t)), [f * .9, f * 1.25], "band", 1) * np.exp(-t * 30) + .28 * filt(nz(len(t)), [1200, 4200], "band") * np.exp(-t * 150), .0008)
def dung(f=82, d=.6, g=1.): t = tt(d); return ujung(np.tanh(1.8 * np.sin(TP * (f * t + f * .045 * (1 - np.exp(-t * 26)) * 1.4)) * np.exp(-t * 7.5)) + .25 * filt(nz(len(t)), 700) * np.exp(-t * 60) * g, .001)
def tak(d=.13): t = tt(d); return ujung(filt(nz(len(t)), [900, 4800], "band") * np.exp(-t * 52) * 1.3 + .6 * np.sin(TP * (410 * t + 2 * np.exp(-t * 60))) * np.exp(-t * 38), .0006)
def tong(d=.22, f=236): t = tt(d); return ujung(np.sin(TP * f * t) * np.exp(-t * 20) + .5 * np.sin(TP * f * 1.59 * t) * np.exp(-t * 30) + .3 * filt(nz(len(t)), 2400) * np.exp(-t * 110), .0008)
def bedug(d=1.8, f=44): t = tt(d); return ujung(np.tanh(2.4 * np.sin(TP * (f * t + 2.6 * (1 - np.exp(-t * 22)))) * np.exp(-t * 3.2)) + .45 * filt(nz(len(t)), 420) * np.exp(-t * 13), .001, .2)
def ceng(d=.10, a=1.): t = tt(d); return ujung(filt(nz(len(t)), 5200, "high", 3) * np.exp(-t * 3.6 / d) + .3 * sum(np.sin(TP * f * t) for f in (5210, 6870, 8430)) * np.exp(-t * 5 / d) * .4, .0008) * a
def suling(garis, d, napas=.32): # garis: [(waktu, nada_hz)], meluncur antarnada
    t = tt(d); ts, fs = zip(*garis); lf = np.interp(t, ts, np.log(fs)); k = int(.05 * SR); lf = np.convolve(np.pad(lf, k, "edge"), np.hanning(2 * k + 1) / np.hanning(2 * k + 1).sum(), "same")[k:-k]; vib = np.interp(t, [0, .5, d], [0, .3, 1]) * .011 * np.sin(TP * (4.6 + .5 * t / d) * t); f = np.exp(lf) * (1 + vib); ph = TP * np.cumsum(f) / SR
    n = nz(len(t)); fm = float(np.mean(fs)); br = filt(n, [fm * .8, fm * 1.35], "band") * 1.5 + .5 * filt(n, [1800, 6000], "band") * .4; amp = np.interp(t, [0, .10, d - .45, d], [0, 1, .8, 0]) * (1 + .12 * np.sin(TP * 4.6 * t)); return (np.sin(ph) + .32 * np.sin(2 * ph) + .10 * np.sin(3 * ph) + napas * br) * amp
def gesek(fs, d, a0=.2): # nada yang mengikuti tinggi bola: gesekan rebab
    t = tt(d); f = np.interp(t, np.linspace(0, d, len(fs)), fs) * (1 + .004 * np.sin(TP * 6.1 * t)); ph = TP * np.cumsum(f) / SR; s = sum(np.sin(k * ph + k) / k ** 1.25 for k in range(1, 9)); return ujung(s * np.linspace(a0, 1, len(t)) + .25 * filt(nz(len(t)), [900, 5000], "band") * np.linspace(a0, 1, len(t)), .03, .006)
def sobek(d=.5): t = tt(d); g = np.repeat(rng.random(int(d * 90) + 2) ** 2.2, SR // 90)[:len(t)]; return filt(nz(len(t)), [900, 8500], "band") * g * np.exp(-t * 4.5) * 2.2
def sapu(d, naik=True, f0=300, f1=5200): # desir
    t = tt(d); x = t / d if naik else 1 - t / d; out = np.zeros(len(t)); n = nz(len(t))
    for i in range(6): f = f0 * (f1 / f0) ** (i / 5); out += filt(n, [f * .72, min(f * 1.38, 20000)], "band") * np.exp(-((x - i / 5) / .17) ** 2)
    return out * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .7
kaca = lambda f0, f1, d: (lambda t: ujung((np.sin(TP * np.cumsum(np.interp(t, [0, d], [f0, f1])) / SR) + .5 * np.sin(TP * np.cumsum(np.interp(t, [0, d], [f0, f1]) + 2.2) / SR) + .16 * np.sin(TP * np.cumsum(np.interp(t, [0, d], [f0, f1]) * 2.01) / SR)), .25, .05))(tt(d))
def mulus(t0, t1, r0, r1, fn): # pukulan yang makin rapat
    t = t0
    while t < t1 - .02: x = (t - t0) / (t1 - t0); fn(t, x); t += r0 * (r1 / r0) ** x
s1 = T["l1"][0] + .62 * (T["l1"][1] - T["l1"][0]); s2 = sum(T["l2"]) / 2; s3 = T["m1"][0] + .56 * (T["m1"][1] - T["m1"][0]); s4 = sum(T["m2"]) / 2
def garis(t, n, ok=1, g=1.): f = nada(n, ok); taruh(t, senar(f / 2, 2.4), .42 * g, -.12, .5); taruh(t, senar(f, 1.6), .20 * g, .2, .5); taruh(t, saron(f, 2.2), .22 * g, .1, .6); taruh(t, ceng(.3), .05 * g, .4, .4)
injak = lambda t, g=1., f=82: (taruh(t, dung(f), .60 * g, 0, .12), taruh(t, tak(), .12 * g, .2, .2))

# 0  PERTANYAAN: garis merah digetarkan, gong di nada 5 (belum pulang), kajar menghitung
taruh(0, bedug(), .55, 0, .2); taruh(0, gong(nada(5, -2), 4.5), .36, 0, .4); taruh(.02, senar(nada(5, -1), 3), .34, 0, .5)
for i in range(4): taruh(.55 * i, bonang(nada(5, 1), .3, 4), .16 * (1.25 if i % 2 == 0 else .8), .25, .3)
for i, (a, n) in enumerate(((.275, 4), (.825, 5), (1.1 + .18, 6), (1.1 + .366, 4))): taruh(a, bambu(nada(n, 1)), .16, -.35, .3)
R = T["rebah"]; taruh(R + .1, sapu(.7, False, 200, 2600), .20, 0, .2)
for i in range(9): taruh(R + .52 + .035 * i + .01 * rng.random(), bambu(nada((5, 4, 3, 2, 1, 5, 3, 2, 1)[i], 0) * (.8 + .1 * rng.random())), .17, -.5 + .12 * i, .3)
taruh(R + .80, bedug(1.0, 52), .30, 0, .3)
# 1  TWK, TIU: tiga ketuk tiap lompatan, garis berbunyi saat dilewati
for a, b, s, n in ((*T["l1"], s1, 5), (*T["l2"], s2, 6)):
    q = (b - a) / 6; injak(a); taruh(a, sapu(.45, True, 400, 3500), .10, 0, .2)
    for k, p in enumerate((None, "t", "o", "d", "t", "o")): t = a + k * q; p and taruh(t, {"t": tak(), "o": tong(), "d": dung(98, .4)}[p], {"t": .16, "o": .20, "d": .26}[p], .25 * (-1) ** k, .2)
    for k in range(6): taruh(a + k * q, bambu(nada((1, 5, 4, 6, 5, 4)[k] if n == 5 else (2, 6, 5, 7, 6, 5)[k], 1 if k % 2 else 0)), .13, .5 * (-1) ** k, .25); taruh(a + (k + .5) * q, ceng(.05), .035, .5, .1)
    garis(s, n); taruh(a, gong(nada(4 if n == 5 else 5, -2), 2.2, .7), .20, 0, .25)
# 2  TKP: diam, menarik napas, kendang makin rapat, lalu nada naik setinggi bola
a, b = T["l2"][1], T["l3"][0]; injak(a, 1.15, 70); taruh(a, bedug(1.4), .42, 0, .35)
mulus(a + .3, b, .19, .045, lambda t, x: taruh(t, tong(.14, 190 + 120 * x), .05 + .20 * x, .4 * np.sin(t * 40), .2)); taruh(a + .25, sapu(.9, True, 120, 1800), .16, 0, .3)
P = nada(1, 2); BAWAH = P * 2 ** (-120 / 1200)
def naik(a, b, g): u = np.linspace(0, 1, 200); h = 1 - (1 - u) ** 2.6; taruh(a, gesek(P / 7 * (BAWAH / (P / 7)) ** h, b - a), .15 * g, 0, .35); taruh(a, sapu(b - a, True, 200, 7000), .22 * g, 0, .3); taruh(a, bedug(), .60 * g, 0, .25); injak(a, 1.2)
naik(*T["l3"], 1.)
mulus(T["l3"][0] + .25, T["l3"][1], .13, .05, lambda t, x: taruh(t, bambu(nada((1, 2, 4, 5, 6)[int(x * 24) % 5], int(x * 2.2))), .07 + .07 * x, .7 * np.sin(t * 25), .3))
# 3  KURANG 1: hampir hening. Nada kaca menggantung 120 sen di bawah nada pulang, jantung berdetak
F = T["l3"][1]; taruh(F, tak(), .25, 0, .8); taruh(F, kaca(BAWAH, BAWAH, T["lepas"] - F + .1), .035, 0, .5); taruh(T["makro"] + .05, sapu(.62, True, 200, 6500)[:: 1], .20, 0, .15)
jantung = lambda t, g=1.: (taruh(t, dung(62, .4, 0), .30 * g, 0, .1), taruh(t + .19, dung(55, .4, 0), .20 * g, 0, .1))
for t in (T["selisih"] - .02, T["selisih"] + .82, T["selisih"] + 1.52): jantung(t)
taruh(T["selisih"], bonang(nada(7, 0), .5, 3), .26, 0, .3); taruh(T["selisih"] + .02, tak(), .12, 0, .3)
# 4  JATUH: senarnya kendur, kertas sobek, lalu gua
L, M = T["lepas"], T["tembus"]; u = np.linspace(0, 1, 120); taruh(L, gesek(BAWAH * 2 ** (-3.4 * u ** 1.7), M - L, .7), .15, 0, .4); taruh(L, senar(nada(6, 0), 1.4, .28), .24, 0, .4); taruh(L + .05, sapu(M - L, False, 160, 4200), .26, 0, .3)
taruh(M, bedug(2.2, 38), .80, 0, .3, .5); taruh(M, sobek(.55), .30, 0, .3, .4); taruh(M + .02, tak(), .3, 0, .3, .4)
D0 = T["dasar"][0]; q = tt(D0 - M + .2); dr = sum(np.sin(TP * f * q + i) * a for i, (f, a) in enumerate(((nada(7, -3), 1), (nada(7, -3) * 1.012, .8), (nada(4, -2), .35), (nada(4, -2) * 1.01, .3)))); taruh(M, ujung(dr * np.interp(q, [0, .5, D0 - M, D0 - M + .2], [0, 1, .8, 0]), .02, .1), .10, 0, .3, .5)
for i, n in enumerate((6, 5, 4)): taruh(T["total"] - .32 + .16 * i, saron(nada(n, 1), 1.6), .12, -.4 + .4 * i, .2, .7)                    # 90, 105, 165
taruh(T["total"] + .16, saron(nada(5, 0), 2), .17, 0, .2, .7); taruh(T["total"] + .16, bonang(nada(2, 1), 1.4), .15, .3, .2, .7); taruh(T["total"] + .16, dung(74), .4, 0, .1, .4)
taruh(T["gugur"] - .72, sapu(.62, True, 150, 3800), .30, 0, .2, .5)                                                                      # menembus angka nol
taruh(T["gugur"] - .02, gong(nada(7, -3), 3.2), .42, 0, .2, .4); taruh(T["gugur"] - .02, bedug(1.6, 40), .45, 0, .2, .4); taruh(T["gugur"] + .02, saron(nada(7, -1, -40), 2), .14, .2, .2, .6)
for i, (t, g) in enumerate(zip(T["dasar"], (1, .55, .32, .18, .1))): taruh(t, dung(64 + 5 * i, .6), .75 * g, 0, .2, .8); taruh(t, tak(), .12 * g, 0, .3, .7)
# 5  DASAR: seruling sendirian menanyakan nada yang sama; cahaya biru = bonang lirih
S = T["dasar"][4] + .12; taruh(S, suling([(0, nada(5, 1)), (.75, nada(5, 1)), (.86, nada(6, 1)), (1.5, nada(6, 1)), (1.62, nada(4, 1)), (1.95, nada(4, 1)), (2.05, nada(5, 1)), (2.6, nada(5, 1))], 2.5), .115, -.1, .8, .35)
for i, n in enumerate((2, 3, 5, 6, 2, 3, 5, 6, 2)): taruh(T["terang"] + .18 + .11 * i, bonang(nada(n, 1 + i // 4), 1.2), .035 + .008 * i, -.7 + .17 * i, .9)
taruh(T["mundur"] + .9, saron(nada(5, 1), 2.4), .10, 0, .8); taruh(T["mundur"] + .9, saron(nada(2, 1), 2.4), .07, .3, .8)
# 6  SOAL: buku dibuka, tiang-tiang tumbuh, langkah mengendap; lalu naik dan semuanya jelas
B, Hh = T["buka"], T["halaman"]; taruh(B, dung(96, .4), .35, 0, .2); taruh(B - .02, sapu(.7, True, 500, 6000), .26, -.3, .3); taruh(B + .1, sobek(.3), .05, -.4, .2); injak(Hh)
for i in range(12): taruh(T["tiang"] + .1 + .035 * i, bambu(nada((1, 2, 3, 4, 5, 6, 7, 1, 2, 3, 4, 5)[i], -1 + i // 7)), .20, .7 * np.sin(i * 2.4), .4)
for i, t in enumerate(np.arange(Hh + .42, T["naik"] + .2, .21)): taruh(t, (tak, tong, tak, tong, tong)[i % 5](), .10, .5 * (-1) ** i, .4); taruh(t, bambu(nada((3, 2, 4, 2, 3, 1, 4)[i % 7], 0)), .12, -.3, .4)
K = T["naik"]; taruh(K + .02, sapu(1.0, True, 250, 7500), .52, 0, .3)
for i in range(10): taruh(K + .28 + .062 * i, saron(nada((1, 2, 4, 5, 6)[i % 5], i // 5), 1), .08 + .014 * i, -.6 + .13 * i, .6)
Q, CP = T["pola"], T["cap"]; injak(Q[0], .9); [taruh(t, saron(nada(n, ok), 1.5), g, p, .5) for t, n, ok, g, p in ((Q[0], 4, 1, .16, -.4), (Q[0] + .15, 5, 1, .16, .4), (Q[2], 4, 1, .15, -.4))]
for t in (Q[1], Q[3]): garis(t, 6, 0, .62); taruh(t, bonang(nada(6, 1), 1), .14, 0, .4)                                                  # +1 selalu nada yang sama
for i, t in enumerate(np.arange(Q[0], CP[0] - .05, .25)): taruh(t, (dung(92, .35), tak(), tong(), tak())[i % 4], (.36, .13, .20, .13)[i % 4], .2 * (-1) ** i, .2); taruh(t + .125, bambu(nada((5, 6, 4, 5)[i % 4], 1)), .09, .5, .3)
for i, (t, n) in enumerate(zip(CP, (2, 4, 5, 6))): injak(t, .7, 96 + 8 * i); taruh(t, saron(nada(n, 1), 1.4), .19, -.3 + .2 * i, .5); taruh(t, bonang(nada(n, 0), .9), .14, .3, .3)
# 7  LORONG: tiga paket, tiga dinding. Satu baris bulatan = satu pukulan; dua bambu saling mengisi kiri-kanan (kotekan), makin cepat
d = T["dinding"]; taruh(T["lorong"] - .45, sapu(.9, True, 200, 6500), .34, 0, .3)
for k in range(3):
    q = (d[k + 1] - d[k]) / 11; taruh(d[k], gong(nada((4, 5, 7)[k], -2), 1.8, .9), .32, 0, .2); taruh(d[k], bedug(.9, 50), .40, 0, .15); taruh(d[k], saron(nada((4, 5, 7)[k], 1), 1.2), .17, 0, .4)
    for j in range(22):
        t = d[k] + j * q / 2; pol = (1, 2, 4, 2, 5, 4, 1, 4, 2, 5, 4)[j % 11]; taruh(t, bambu(nada(pol, 1 + (j % 3 == 2)) * 2 ** (k * 135 / 1200)), .13 + .03 * k, -.75 if j % 2 else .75, .18)
        if j % 2 == 0: taruh(t, (dung(100, .25), tak(), tong(.15), tak(), dung(88, .25), tong(.15, 260))[(j // 2) % 6], (.34, .15, .22, .15, .30, .20)[(j // 2) % 6] * (1 + .12 * k), 0, .12)
        taruh(t, ceng(.04), .030 + .012 * k, .55, .1)
    if k: taruh(d[k] - .16, sapu(.34, True, 400, 5000), .22, (-1) ** k * .5, .2)
taruh(d[3], ceng(1.6), .16, 0, .5); taruh(d[3], bedug(1.2), .45, 0, .3); taruh(d[3] - .05, sapu(.4, False, 300, 5000), .22, 0, .3)
# 8  TANGGA: 1 2 3 4 ... jeda ... 5
G = T["tangga"]
for i, (t, n) in enumerate(zip(G[:4], (2, 3, 4, 5))): injak(t, .85, 80 + 9 * i); taruh(t, saron(nada(n, 1), 1.6), .20, -.3 + .2 * i, .5, .2); taruh(t, bambu(nada(n, 0)), .2, 0, .3)
for i, t in enumerate(np.arange(G[3] + .4, G[4] - .15, .2)): taruh(t, bonang(nada(5, 1), .25, 5), .06 + .02 * (i % 2), .3, .4)
garis(T["satu"] + .08, 6, 0, .62); taruh(T["satu"] + .08, bonang(nada(6, 1), 1), .14, 0, .4)
injak(G[4], 1.1, 116); taruh(G[4], bedug(1.2, 50), .42, 0, .3); [taruh(G[4], saron(nada(n, ok), 2), g, p, .5) for n, ok, g, p in ((6, 1, .22, 0), (3, 1, .13, -.4), (6, 0, .13, .4))]
mulus(G[4] + .3, T["dorong"], .14, .04, lambda t, x: taruh(t, tong(.13, 200 + 150 * x), .06 + .2 * x, .4 * np.sin(t * 50), .2))
# 9  BANGKIT
W, Z = T["dorong"], T["tembus2"]; taruh(W, bedug(), .65, 0, .3); taruh(W, sapu(Z - W, True, 200, 8000), .36, 0, .3, .2); taruh(W, gesek(nada(1, -1) * 2 ** (3 * np.linspace(0, 1, 60) ** 1.2), Z - W), .13, 0, .4)
mulus(W, Z, .075, .04, lambda t, x: taruh(t, bambu(nada((1, 2, 4, 5, 6)[int(x * 15) % 5], int(3 * x))), .10 + .08 * x, .7 * (-1) ** int(x * 15), .2))
taruh(Z, bedug(2.0, 46), .75, 0, .3); taruh(Z, sobek(.5), .26, 0, .3); taruh(Z, ceng(1.4), .20, 0, .4); taruh(Z, gong(nada(4, -2), 2.4), .34, 0, .3)
# 10 PERCOBAAN KEDUA: 6/8 penuh, seluruh perangkat
def penuh(a, b, q, akar, g=1.): # q = seperdelapan
    n = int(round((b - a) / q))
    for i in range(n):
        t = a + i * q; k = i % 6; taruh(t, (dung(86, .4), tak(), tong(), dung(104, .3), tong(.2, 260), tak())[k], (.50, .16, .24, .36, .24, .18)[k] * g, .15 * (-1) ** i, .14); taruh(t, ceng(.07 if k % 3 else .16), (.05, .035, .04)[i % 3] * g, .5, .15)
        for h in range(2): m = (i * 2 + h) % 12; taruh(t + h * q / 2, bambu(nada((1, 2, 4, 2, 5, 4, 1, 4, 2, 5, 4, 6)[m], 1 + (m % 3 == 2))), .115 * g, -.7 if h else .7, .2)
        if k % 3 == 0: r = akar[(i // 3) % len(akar)]; taruh(t, gong(nada(r, -2), .9, .7), .22 * g, 0, .1); taruh(t, bonang(nada(r, 0), .8), .14 * g, -.3, .3)
e = (T["m1"][1] - T["m1"][0]) / 6; penuh(Z + e, T["m1"][0], e, (4, 5)); penuh(T["m1"][0], T["m3"][0], e, (4, 4, 5, 5))
for t in (T["m1"][0], T["m1"][1]): injak(t, 1.1); taruh(t, sapu(.35, True, 400, 6000), .16, 0, .2)
garis(s3, 5, 1, 1.15); garis(s4, 6, 1, 1.25)
naik(*T["m3"], 1.15); penuh(T["m3"][0], T["m3"][1], e, (6, 7), .7)
# 11 165: hening yang sama. Kali ini nadanya merayap naik sampai genap
F2, SM, LW = T["m3"][1], T["sama"], T["lewat"]; taruh(F2, tak(), .25, 0, .9); taruh(F2, ceng(.9), .07, 0, .9); taruh(F2, kaca(BAWAH, BAWAH, SM - .4 - F2 + .05), .038, 0, .5); taruh(SM - .4, kaca(BAWAH, P, .42), .045, 0, .5); taruh(SM, kaca(P, P, LW - SM), .055, 0, .5)
for t in (F2 + .28, T["lagi"] + .12): jantung(t, .9)
taruh(SM, bonang(P / 2, .6, 2), .20, 0, .5); taruh(SM, bambu(P), .16, 0, .5); taruh(SM + .1, senar(nada(1, 0), .5), .05, 0, .2)
# 12 166: nada pulang. Gong besar, untuk pertama kalinya di nada 1
taruh(LW, gong(nada(1, -2), 7, 1.2), .62, 0, .35); taruh(LW, bedug(2.2, 40), .80, 0, .3); garis(LW, 1, 2, 1.0); taruh(LW, senar(nada(1, 0), 3), .5, 0, .4); taruh(LW, ceng(2.2), .20, 0, .5); [taruh(LW, saron(nada(n, ok), 3), .14, p, .6) for n, ok, p in ((1, 1, -.5), (5, 1, .5), (1, 2, 0), (3, 1, .2))]
MS, PP = T["masuk"], T["papan"]; taruh(LW + .05, sapu(1.1, True, 300, 7000), .16, 0, .4)
taruh(LW + .3, suling([(0, nada(5, 1)), (.28, nada(5, 1)), (.33, nada(6, 1)), (.60, nada(6, 1)), (.66, nada(1, 2)), (1.6, nada(1, 2))], 1.55, .22), .13, -.15, .7)         # tiga nada garis, akhirnya utuh
x8 = .125; [taruh(LW + .5 + i * x8, bambu(nada((1, 2, 4, 5, 6, 5, 4, 2)[i % 8], 1 + i % 2)), .07 + .006 * i, .7 * (-1) ** i, .3) for i in range(8)]
taruh(MS - .42, sapu(.42, False, 300, 5000), .22, 0, .2); injak(MS, 1.3, 74); taruh(MS, bonang(nada(1, 1), 1.6), .30, 0, .5); taruh(MS, saron(nada(1, 1), 2.4), .20, 0, .5); taruh(MS, gong(nada(1, -1), 2.5, .8), .28, 0, .3)
# 13 PENUTUP: tiap baris menara jatuh = satu nada, tangga nada lengkap sampai pulang
def penutup(a, b, q): # empat per ketuk, ringan
    for i in range(int(round((b - a) / q))):
        t = a + i * q; k = i % 8; taruh(t, bambu(nada((1, 5, 2, 5, 4, 5, 2, 6)[k], 1 + (k % 3 == 1))), .095, .7 * (-1) ** i, .22)
        if k in (0, 3, 6): taruh(t, dung(84, .35), .36, 0, .12)
        if k in (2, 5, 7): taruh(t, tak(), .12, .2, .2)
        if k == 4: taruh(t, tong(), .2, -.2, .2)
        taruh(t, ceng(.05), .028, .5, .1)
        if k == 0: r = (1, 4, 5, 1)[(i // 8) % 4]; taruh(t, gong(nada(r, -2), 1.2, .7), .22, 0, .15)
penutup(PP[0], PP[4] + 2.4, .1)
garis(PP[0], 5, 1, .8); taruh(PP[1], bonang(nada(6, 1), 1.2), .24, 0, .4); taruh(PP[1], bedug(.8, 54), .34, 0, .2); [(taruh(PP[2] + .1 * i, bonang(nada((2, 3, 5)[i], 1), 1), .20, -.4 + .4 * i, .4), taruh(PP[2] + .1 * i, dung(90 + 10 * i, .3), .34, 0, .15)) for i in range(3)]
taruh(PP[3], bonang(nada(6, 1), 1.2), .22, 0, .4); taruh(PP[3], bedug(.8, 54), .32, 0, .2); taruh(PP[4], saron(nada(7, 1), 1.6), .22, 0, .4); taruh(PP[4], bedug(1, 50), .42, 0, .2)
z = PP[4] + .4; taruh(z, gong(nada(1, -2), 3), .40, 0, .3); taruh(z, bedug(1.4, 46), .45, 0, .2); [taruh(z, saron(nada(n, ok), 2.6), .15, p, .5) for n, ok, p in ((1, 2, 0), (5, 1, .4), (1, 1, -.4))]
z = PP[4] + 2.4; taruh(z, gong(nada(1, -2), 5.5, 1.1), .52, 0, .4); garis(z, 1, 1, .8); taruh(z, saron(nada(1, 2), 3), .13, 0, .6); taruh(z, bedug(1.6, 42), .4, 0, .3); [taruh(z + .16 + .11 * i, bonang(nada(n, 1), 1.4), .08 - .01 * i, -.5 + .25 * i, .7) for i, n in enumerate((5, 6, 1, 5, 6))]
# 14 ANGIN: kecepatan kamera, diukur dari filmnya sendiri
v, w = np.array(GER["v"]), np.array(GER["w"]); k = np.hanning(7) / np.hanning(7).sum(); laju = np.clip(np.convolve(v, k, "same") / 42 + np.convolve(w, k, "same") / 9, 0, 1.25); tn = np.arange(N) / SR; env = np.interp(tn, np.arange(len(laju)) / 30, laju); sum_ = np.zeros((N, 2))
for c in (0, 1):
    n = nz(N)
    for i, f in enumerate((180, 420, 950, 2100, 4600)): sum_[:, c] += filt(n, [f * .7, f * 1.4], "band") * env ** 1.4 * np.exp(-((env - .12 - i * .21) / .34) ** 2)
kering[:N] += sum_ * .42
# ---- ruang dan master
def ruang(b, lama, redup): t = tt(lama); return np.stack([fftconvolve(filt(b[:, c], redup), nz(len(t)) * np.exp(-t * 6.9 / lama) * np.minimum(1, t / .012))[:N] for c in (0, 1)], 1)
out = kering[:N] + ruang(gema, 1.7, 6500) * .030 + ruang(gua, 3.6, 3200) * .013 + np.stack([filt(nz(N), [200, 6000], "band") for _ in (0, 1)], 1) * .0009
FADER = [(0, 1), (F - .02, 1), (F + .10, .34), (L - .05, .42), (L + .1, .95), (M, .95), (D0, .8), (T["terang"], .85), (T["buka"], 1), (Z - .02, 1), (Z, 1.05), (F2 - .01, 1.05), (F2 + .08, .26), (LW - .012, .30), (LW, 1.25), (LW + 1, 1.1), (MS, 1), (DUR, 1)]   # jatuh ke hening secara tiba-tiba, dua kali
out *= np.interp(tn, *zip(*FADER))[:, None]
out = np.stack([filt(out[:, c], 28, "high") for c in (0, 1)], 1); out *= np.interp(tn, [DUR - .5, DUR - .02], [1, 0])[:, None]; out = np.stack([out[:, c] - .56 * filt(out[:, c], 170, 'low', 1) + .75 * filt(out[:, c], [600, 5200], 'band', 1) for c in (0, 1)], 1)   # speaker HP: badan bunyi di tengah, bukan di bawah
e = np.sqrt(np.convolve((out ** 2).mean(1), np.ones(4800) / 4800, "same")); out *= (1 / (1 + np.maximum(0, e / np.percentile(e, 97) - .8) * .8))[:, None]; out = np.tanh(out / np.percentile(np.abs(out), 99.95) * 1.15)
(HERE / "out").mkdir(exist_ok=True); raw = HERE / "out/_raw.wav"
with wave.open(str(raw), "wb") as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((out / np.abs(out).max() * .89 * 32767).astype("<i2").tobytes())
ukur = lambda p, r=re.compile(r"\{[^{}]*\}\s*$", re.S): json.loads(r.search(subprocess.run(["ffmpeg", "-hide_banner", "-i", str(p), "-af", "loudnorm=I=-14:TP=-1.5:LRA=20:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr).group(0)); g = 0.; hasil = HERE / "out/musik.wav"
for _ in range(3): # satu gain + limiter, supaya hening tetap hening
    g += -14 - float(ukur(hasil if g else raw)["input_i"]); subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(raw), "-af", f"volume={g:.2f}dB,alimiter=limit=.80:attack=1.5:release=80:level=false", "-ar", str(SR), str(hasil)], check=True)
raw.unlink(); m = ukur(hasil); print("gain %.1f dB, %s LUFS, puncak %s dBTP, LRA %s" % (g, m["input_i"], m["input_tp"], m["input_lra"]))
