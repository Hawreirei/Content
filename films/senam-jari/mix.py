"""Musik "Senam Jari!": 120 bpm, tanpa narasi. Tiap tangan berbunyi sebanyak jari yang berdiri: tangan kiri di telinga kiri (nada rendah),
tangan kanan di telinga kanan (nada tinggi), selalu dari akor yang sedang jalan. Tiap babak naik nada dan makin padat. Waktu dari soal.js.
python3 mix.py → out/musik.wav"""
from suara import *
J = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./soal.js')))"], cwd=HERE))
assert abs(DUR - J["SELESAI"]) < 1e-6

def marimba(m, d=.5): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + .35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 22)) * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .04)
def petik(m, d=.3): t = tt(d); f = hz(m); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (7 + 4 * k)) / k for k in range(1, 6)) * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .03)
def kayu(f=950): t = tt(.07); return np.sin(2 * np.pi * f * t) * np.exp(-t * 60) + .4 * np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-t * 90)
def suling(m, d): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t + .5 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .25)) + .22 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .08)
def alas(m, d): t = tt(d); f = hz(m); return sum(np.sin(2 * np.pi * f * q * t) for q in (.997, 1, 1.003)) / 3 * np.minimum(1, t / .2) * np.minimum(1, (d - t) / .2)

DASAR = [0, 2, 3, 5, 7]; LAPIS = [0, 1, 1, 2, 2]; KUAT = [1.15, 1.05, 1.05, 1., 1.05]
AK = [[0, 4, 7], [7, 11, 14], [-3, 0, 4], [5, 9, 12]]                     # I V vi IV, satu birama (2 dtk) per akor
LAGU = [[(0, 12, .5), (.5, 16, .25), (.75, 19, .5), (1.25, 16, .25), (1.5, 12, .5)], [(0, 14, .5), (.5, 19, .25), (.75, 23, .5), (1.25, 19, .25), (1.5, 14, .5)],
        [(0, 12, .5), (.5, 16, .25), (.75, 21, .5), (1.25, 19, .25), (1.5, 16, .5)], [(0, 17, .5), (.5, 21, .25), (.75, 19, .25), (1, 17, .5), (1.5, 14, .5)]]
def bar(t, i, naik, lv, g=1., lagu=1., tepuk=True):
    a = [n + naik - 7 for n in AK[i % 4]]
    for k in range(8):
        s = t + k * .25; put("mus", s, hat(.05 if k % 2 else .03), (.055 if k % 2 else .03) * g, .3); put("mus", s, marimba(60 + a[(0, 2, 1, 2, 0, 2, 1, 2)[k]] + (12 if k in (4,) else 0)), .11 * g, (-1) ** k * .3, .2)
        if k % 2 == 0: put("mus", s, kick(), .42 * g); put("mus", s, petik(36 + a[0] + (7 if k % 4 else 0) + 12 * (a[0] < 0)), .26 * g)
        if k % 2: [put("mus", s, petik(60 + n, .2), (.06, .07, .085)[lv] * g, .25, .1) for n in a]
        if k % 4 == 2 and tepuk: put("mus", s, clap(), .16 * g, .1, .15)
        if lv >= 1: put("mus", s, bass(36 + a[0] + 12 * (a[0] < 0) + (12 if k % 4 == 3 else 0), .22), (.22 if k % 2 == 0 else .12) * g)
        if lv >= 2: put("mus", s + .125, hat(.03), .032 * g, -.3)
    [put("mus", t, alas(60 + n, 2.05), .024 * g * (1 + .3 * lv), (j - 1) * .3, .3) for j, n in enumerate(a)]
    if lagu: [put("mus", t + dt, suling(53 + naik + n + 7 - 7, d * .95), .062 * g * lagu, -.15, .35) for dt, n, d in LAGU[i % 4]]


bar(0, 0, 0, 1, 1.15); put("mus", 2, kick(), .45); put("mus", 2.5, kick(), .45)
[put("mus", 2 + k * .25, marimba(65 + m), .2, rev=.2) for k, m in enumerate((7, 9, 11, 14))]; [put("mus", 2 + k * .125, snap(), .05 + .02 * k, .2 * (-1) ** k) for k in range(8)]; [put("mus", 2 + k * .5, petik(48 + 7 * k), .28) for k in range(2)]
SKALA = [0, 4, 7, 12, 16]
for v in J["INTRO"]:                                                      # kartu babak, 2 ketuk
    t, r = v["t"], v["r"]; n = DASAR[r]; put("fx", t - .12, whoosh(.4), .4); put("fx", t, boom(.8), .32); put("mus", t, kick(), .5); put("mus", t + .5, kick(), .45); put("mus", t, bell(77 + n, 1.2), .12, rev=.4)
    for k in range(4): put("mus", t + k * .25, petik(41 + n + (0, 0, 7, 7)[k]), .28); put("mus", t + k * .25, marimba(65 + n + SKALA[k]), .2, (k - 1.5) * .2, .3); put("mus", t + k * .25, hat(.04), .05, .3)
    for k in range(8): put("mus", t + k * .125, clap() if k > 4 else snap(), .05 + .018 * k, .15 * (-1) ** k, .1)
def jari(t, n, akor, kanan, naik, g=1.):                                       # n jari = n nada naik, cepat
    c = AK[akor]; c = [x - 12 * (c[0] >= 5) for x in c]; nada = (c + [c[0] + 12, c[1] + 12])[:n]; dasar, p = (77 + naik, .55) if kanan else (65 + naik, -.55)
    put("fx", t, kayu(1150 if kanan else 800), .22 * g, p)
    for k, x in enumerate(nada): put("fx", t + k * .0625, marimba(dasar + x), .24 * g, p, .15); put("fx", t + k * .0625, bell(dasar + x, .6), .07 * g, p, .3)
def nada_jari(akor, k): c = AK[akor]; return c[k % 3] - 12 * (c[0] >= 5) + 12 * (k // 3)
for q in J["TUTOR"]:                                                      # cara hitung: iringan tipis, tiap lencana satu nada naik
    t = q["t"]; put("fx", t - .12, whoosh(.4), .3); put("fx", t, paper(.14), .3)
    for b in range(4): bar(t + 2 * b, (0, 3, 1, 0)[b], 0, 0, .95, .4)
    for w, x, s in ((q["kiri"], q["x"], 0), (q["kanan"], q["y"], 1)): jari(w, x, 0, s, 0)
    for k in range(q["x"] + q["y"]): m = 65 + nada_jari(3, k); p = -.5 if k < q["x"] else .5; put("fx", q["hb"] + k * q["db"], marimba(m), .3, p, .15); put("fx", q["hb"] + k * q["db"], pop(620 + 50 * k), .12, p)
    L = 5 - q["x"]
    for k in range(L + 5 - q["y"]): m = 65 + nada_jari(1, k if k < L else k - L); p = -.5 if k < L else .5; put("fx", q["hl"] + k * q["dl"], marimba(m), .3, p, .15); put("fx", q["hl"] + k * q["dl"], kayu(700), .1, p)
    for w, ak, p in ((q["pul"], 3, -.25), (q["sat"], 1, .25)): put("fx", w, paper(.12), .3, p); [put("fx", w, bell(77 + nada_jari(ak, k), 1.), .07, p, .35) for k in range(3)]
    put("fx", q["buka"], pop(760), .2); [put("fx", q["buka"] + k * .0625, bell(77 + m, 1.4), .1, (k - 1.5) * .25, .45) for k, m in enumerate((0, 4, 7, 12))]
Y = J["TANYA"]["t"]; put("fx", Y - .12, whoosh(.4), .32); put("fx", Y, pop(520), .2); put("fx", Y + .25, pop(820), .2)         # "Sudah bisa?": dua nada bertanya
put("mus", Y, kick(), .5); put("mus", Y + .5, kick(), .5); [put("mus", Y + d, marimba(m), .3, rev=.3) for d, m in ((0, 65), (.25, 72), (.5, 70), (.75, 74))]; [put("mus", Y + k * .25, hat(.04), .05, .3) for k in range(4)]; [put("mus", Y + .5 * k, petik(48 + 2 * k), .28) for k in range(2)]
for v in J["INTRO"]:                                                      # iringan: satu birama per 2 dtk sepanjang babak
    r = v["r"]; qs = [q for q in J["Q"] if q["r"] == r]; n = DASAR[r]; t0 = v["habis"]; N = round((qs[-1]["habis"] - t0) / 2)
    for b in range(N): bar(t0 + 2 * b, 0 if b == N - 1 else b % 4, n, LAPIS[r], KUAT[r], .55)
    for q in qs:
        ak = lambda w: (lambda b: 0 if b == N - 1 else b % 4)(min(N - 1, int((w - t0) / 2 + 1e-6)))
        if r < 3: put("fx", q["t"] - .1, whoosh(.3), .2); put("fx", q["t"], kayu(900), .16)
        if r == 2: put("fx", q["t"] + .5, kayu(900), .16); put("fx", q["t"] + .75, kayu(1250), .1)
        for w, x, s in ((q["kiri"], q["x"], 0), (q["kanan"], q["y"], 1)): jari(w, x, ak(w), s, n, 1. if r < 4 else .85)
        if r < 4: [put("fx", q["buka"], bell(77 + n + x - 12 * (x > 9), 1.), .07, (k - 1) * .3, .4) for k, x in enumerate(AK[ak(q["buka"])])]; put("fx", q["buka"], pop(760), .16)
    if r == 4: [put("fx", qs[-1]["t"] + .5 + k * .125, clap() if k % 2 == 0 else snap(), .1 + .03 * k, .2 * (-1) ** k, .1) for k in range(4)]
A = J["AKHIR"]; put("fx", A - .12, whoosh(.45), .4); put("fx", A, boom(1.), .38); [put("mus", A + k * .06, bell(77 + m, 2), .1, (k - 1.5) * .2, .5) for k, m in enumerate((0, 4, 7, 12))]
bar(A, 3, 0, 1, 1.05); bar(A + 2, 1, 0, 1, 1.05); [put("fx", A + k * .5, pop(700 if k % 2 == 0 else 420), .15) for k in range(7)]
put("fx", J["BALIK"], paper(.14), .35); [put("mus", DUR - .5 + k * .125, marimba(65 + m), .2, rev=.2) for k, m in enumerate((7, 9, 11, 14))]
master()
