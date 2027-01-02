"""Musik "Jari Kilat!": 120 bpm, tanpa narasi. Tiap soal 1 birama: tiga ketukan kayu, lalu di ketuk ke-4 jawaban terungkap dengan
bunyi sebanyak jumlah jarinya (kepal = satu dentum). Tiap babak naik nada dan makin padat. Waktu dibaca dari soal.js.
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
SKALA = [0, 4, 7, 12, 16]                                                 # satu nada per jari
for v in J["INTRO"]:                                                      # kartu babak, 2 ketuk
    t, r = v["t"], v["r"]; n = DASAR[r]; put("fx", t - .12, whoosh(.4), .4); put("fx", t, boom(.8), .32); put("mus", t, kick(), .5); put("mus", t + .5, kick(), .45); put("mus", t, bell(77 + n, 1.2), .12, rev=.4)
    for k in range(4): put("mus", t + k * .25, petik(41 + n + (0, 0, 7, 7)[k]), .28); put("mus", t + k * .25, marimba(65 + n + SKALA[k]), .2, (k - 1.5) * .2, .3); put("mus", t + k * .25, hat(.04), .05, .3)
    for k in range(8): put("mus", t + k * .125, clap() if k > 4 else snap(), .05 + .018 * k, .15 * (-1) ** k, .1)
for q in J["Q"]:
    r = q["r"]; n = DASAR[r]; t = q["t"]; v = q["buka"]; bar(t, q["i"] if q["i"] < 4 else 0, n, LAPIS[r], KUAT[r], .9); put("fx", t - .1, whoosh(.3), .26); put("fx", t, paper(.12), .25)
    for k in range(len(q["o"])): put("fx", t + .06 * k, pop(520 + 90 * k), .13, (k / (len(q["o"]) - 1) - .5) * .6)
    for k in range(3): put("fx", t + k * .5, kayu((900, 900, 1250)[k] + 50 * r), .17, .1)
    jari = q["o"][q["benar"]][0]; p = (q["benar"] / (len(q["o"]) - 1) - .5) * .7; a = AK[q["i"] if q["i"] < 4 else 0][0] - 7
    put("fx", v, pop(700), .24, p); put("fx", v + .02, kayu(420), .2, -p)
    if jari == 0: put("fx", v, boom(.5), .42); put("fx", v, bell(65 + n + a, 1.), .14, p, .3)
    for k in range(jari): m = 77 + n + a + SKALA[k] + 12 * (a < -5); put("fx", v + k * .0625, bell(m - 12 * (m > 92), .9), .16, p, .3); put("fx", v + k * .0625, marimba(m - 12), .15, p)
A = J["AKHIR"]; put("fx", A - .12, whoosh(.45), .4); put("fx", A, boom(1.), .38); [put("mus", A + k * .06, bell(77 + m, 2), .1, (k - 1.5) * .2, .5) for k, m in enumerate((0, 4, 7, 12))]
bar(A, 3, 0, 1, 1.05); bar(A + 2, 1, 0, 1, 1.05); [put("fx", A + k * .5, pop(700 if k % 2 == 0 else 420), .15) for k in range(7)]
put("fx", J["BALIK"], paper(.14), .35); [put("mus", DUR - .5 + k * .125, marimba(65 + m), .2, rev=.2) for k, m in enumerate((7, 9, 11, 14))]
master()
