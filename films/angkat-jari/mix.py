"""Musik "Angkat Jarimu!": 120 bpm, tanpa narasi; nadanya ikut menghitung. Jari berdiri = tangga nada naik (marimba),
jari terlipat = nada rendah (kayu), puluhan dan satuan = lonceng, hasil = akor penuh + tepuk. Waktu dibaca dari soal.js.
python3 mix.py → out/musik.wav"""
from suara import *
J = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./soal.js')))"], cwd=HERE))
assert abs(DUR - J["SELESAI"]) < 1e-6

def marimba(m, d=.5): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + .35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 22)) * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .04)
def petik(m, d=.3): t = tt(d); f = hz(m); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (7 + 4 * k)) / k for k in range(1, 6)) * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .03)
def kayu(f=950): t = tt(.07); return np.sin(2 * np.pi * f * t) * np.exp(-t * 60) + .4 * np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-t * 90)
def suling(m, d): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t + .5 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .25)) + .22 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .08)
def alas(m, d): t = tt(d); f = hz(m); return sum(np.sin(2 * np.pi * f * q * t) for q in (.997, 1, 1.003)) / 3 * np.minimum(1, t / .2) * np.minimum(1, (d - t) / .2)

DASAR = [0, 2, 5]                                                        # nada dasar tiap babak (F, G, Bes)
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

bar(0, 0, 0, 1, 1.15)
for v in J["INTRO"]:                                                     # pemanasan: buka, kepal, buka, kepal + drum bergulir
    t, n = v["t"], DASAR[v["r"]]; bar(t, 3, n, v["r"], .75, 0, False); put("fx", t - .15, whoosh(.45), .35); put("fx", t, boom(.7), .28)
    for k in range(4): put("fx", t + k * .5, pop(700 if k % 2 == 0 else 420), .24); put("mus", t + k * .5, clap(), .2, .1, .2)
    for k in range(8): put("mus", t + 1 + k * .125, snap(), .05 + .02 * k, .2 * (-1) ** k)
SKALA = [0, 2, 4, 7, 9, 12, 14, 16]                                       # pentatonik: selalu selaras dengan akornya
for q in J["Q"]:
    r, n, t, E = q["r"], DASAR[q["r"]], q["t"], q["T"]; birama = int(round((q["habis"] - t) / 2))
    for b in range(birama): akhir = b == birama - 1; bar(t + 2 * b, (b + (q["n"] * 2 if birama == 2 else 0)) % 4 if not akhir else 0, n, r, 1 if r == 0 or akhir else .9, .55 if not akhir else 1)
    put("fx", t - .18, whoosh(.4), .32); put("fx", t, paper(.12), .25)
    if r == 0:
        for s, e in ((-.3, "kiri"), (.3, "kanan")): put("fx", E[e], pop(640), .3, s); put("fx", E[e], marimba(65 + n + (0 if s < 0 else 4)), .22, s, .2)
    else:                                                                # hitung mundur sampai tangan terungkap
        N = int(round((E["kiri"] - t) * 2)); [put("fx", t + k * .5, kayu(900 + (350 if k == N - 1 else 0)), .2, .1) for k in range(N)]
        if r == 2: [put("fx", E["kiri"] - .5 + k * .125, kayu(1100 + 80 * k), .12, .1) for k in range(4)]
        put("fx", E["kiri"], pop(640), .34, -.25); put("fx", E["kiri"], pop(760), .34, .25)
    if r < 2:
        x, y = q["x"], q["y"]
        for k in range(x + y): put("fx", E["hb"] + k * (q["dt"] or .0312), marimba(65 + n + SKALA[k], .4), .2 if r == 0 else .11, -.3 if k < x else .3, .2)
        for k in range(10 - x - y): put("fx", E["hl"] + k * (q["dt"] or .0312), kayu(520 + 40 * k), .24 if r == 0 else .14, -.3 if k < 5 - x else .3, .1)
        put("fx", E["pul"], bell(77 + n, 1.2), .15, -.25, .35); put("fx", E["pul"], paper(.1), .2); put("fx", E["sat"], bell(81 + n, 1.2), .15, .25, .35); put("fx", E["sat"], paper(.1), .2)
    h = E["hasil"]; [put("fx", h + k * .04, bell(65 + 12 + n + m, 1.5), .11, (k - 1.5) * .2, .4) for k, m in enumerate((0, 4, 7, 12))]; put("fx", h, boom(.5), .28); put("fx", h, clap(), .22); [put("fx", h + k * .125, clap(), .1, .3 * (-1) ** k, .2) for k in (2, 3, 4)]
A = J["AKHIR"]; put("fx", A - .18, whoosh(.45), .4); put("fx", A, boom(1.), .35)
for b, i in enumerate((3, 1, 0)): bar(A + 2 * b, i, 0, 1, 1)
[put("fx", A + k * .5, pop(700 if k % 2 == 0 else 420), .15) for k in range(10)]; [put("mus", A + k * .06, bell(77 + m, 2), .09, (k - 1.5) * .2, .5) for k, m in enumerate((0, 4, 7, 12))]
put("fx", J["BALIK"], paper(.14), .35); [put("mus", DUR - .5 + k * .125, marimba(65 + m), .18, rev=.2) for k, m in enumerate((7, 9, 11, 14))]
master()
