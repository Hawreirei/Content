"""Musik dan efek "Jangan Salah Pintu!": 120 bpm, tanpa narasi, jadi musiknya membawa cerita sendiri.
Tiap babak naik nada dan menambah lapisan: marimba → tepuk → bas → akor lompat → penuh di CAMPUR. Tiap soal = 1 birama:
tiga ketuk menegang (jam kayu), ketuk ke-4 jawaban (lonceng di nada akor), lalu desir lewat pintu.   python3 mix.py → out/musik.wav"""
from suara import *
SOAL = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./soal.js').SOAL))"], cwd=HERE))

def marimba(m, d=.5): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + .35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 22)) * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .04)
def petik(m, d=.3): t = tt(d); f = hz(m); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (7 + 4 * k)) / k for k in range(1, 6)) * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .03)
def kayu(f=950): t = tt(.07); return np.sin(2 * np.pi * f * t) * np.exp(-t * 60) + .4 * np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-t * 90)
def suling(m, d): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t + .5 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .25)) + .22 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .08)
def alas(m, d): t = tt(d); f = hz(m); return sum(np.sin(2 * np.pi * f * q * t) for q in (.997, 1, 1.003)) / 3 * np.minimum(1, t / .2) * np.minimum(1, (d - t) / .2)

# satu babak = 5 birama: C Am F G C. Melodi suling dua frasa, bertanya lalu menjawab; nada di ketuk ke-4 selalu nada akor.
AK = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14], [0, 4, 7]]
OST = [[0, 7, 4, 7, 12, 7, 4, 7], [-3, 4, 0, 4, 9, 4, 0, 4], [5, 12, 9, 12, 17, 12, 9, 12], [7, 14, 11, 14, 19, 14, 11, 14], [0, 7, 4, 7, 12, 7, 4, 7]]
LAGU = [[(0, 16, .5), (.5, 14, .25), (.75, 12, .25), (1, 14, .5), (1.5, 16, .5)], [(0, 12, .5), (.5, 9, .25), (.75, 12, .25), (1, 14, .5), (1.5, 12, .5)], [(0, 17, .5), (.5, 16, .25), (.75, 14, .25), (1, 12, .5), (1.5, 17, .5)], [(0, 14, .25), (.25, 16, .25), (.5, 17, .5), (1, 16, .25), (1.25, 17, .25), (1.5, 19, .5)], [(0, 24, .5), (.5, 19, .25), (.75, 16, .25), (1, 19, .5), (1.5, 24, .5)]]
def bar(t, i, naik, lv, g=1.):                                            # lv 0..4 = banyaknya lapisan
    a = [n + naik for n in AK[i]]
    for k in range(8):
        s = t + k * .25; put("mus", s, marimba(60 + naik + OST[i][k]), (.17 if lv < 4 else .13) * g, (-1) ** k * .25, .2)
        put("mus", s, hat(.05 if k % 2 else .03), (.05 if k % 2 else .03) * g, .3)
        if lv >= 3: put("mus", s + .125, hat(.03), .028 * g, -.3)
        if k % 2 == 0: put("mus", s, petik(36 + a[0] + (7 if k % 4 else 0)), (.30 if lv < 2 else .18) * g); put("mus", s, kick(), (.36 if lv < 1 else .46) * g)
        if k % 4 == 2 and lv >= 1: put("mus", s, clap(), .15 * g, .1, .15)
        if k % 2: [put("mus", s, petik(48 + n, .2), (.06 if lv < 3 else .09) * g, .25, .1) for n in a]
        if lv >= 2: put("mus", s, bass(36 + a[0] + (12 if k % 2 else 0), .22), (.24 if k % 2 == 0 else .15) * g)
    [put("mus", t, alas(60 + n, 2.05), .022 * g * (1 + .25 * lv), (j - 1) * .3, .3) for j, n in enumerate(a)]
    for dt, n, d in LAGU[i]:
        put("mus", t + dt, suling(60 + naik + n, d * .95), (.055, .06, .065, .07, .075)[lv] * g, -.15, .35)
        if lv == 4: put("mus", t + dt, bell(72 + naik + n, .7), .05 * g, .25, .3)
def isian(t, naik, lv):                                                   # pergantian babak: 2 ketuk, drum bergulir naik
    put("fx", t, boom(.8), .32); put("fx", t + .02, paper(.16), .3)
    for k in range(8): put("mus", t + k * .125, clap() if k % 2 == 0 or k > 4 else snap(), .05 + .018 * k, .15 * (-1) ** k, .1)
    for k, n in enumerate((0, 4, 7, 12)): put("mus", t + k * .25, marimba(67 + naik + n), .2, (k - 1.5) * .2, .3); put("mus", t + k * .25, petik(43 + naik + (0, 0, 2, 4)[k]), .28); put("mus", t + k * .25, hat(.04), .04, .3)
    put("mus", t, kick(), .5); put("mus", t, bell(79 + naik, 1.2), .12, rev=.4)

[bar(s, i, 0, 1, 1.25) for s, i in ((0, 0),)]; put("mus", 2, kick(), .4); [put("mus", 2 + i * .25, petik(43 + i * 2), .3) for i in range(4)]; [put("mus", 2 + i * .25, marimba(67 + i * 2), .17, rev=.2) for i in range(4)]
put("fx", T["lari"] - .05, whoosh(.5), .5); put("fx", T["lari"] + .45, pop(620), .3)
t, n = 3., 0
for r, b in enumerate(SOAL):
    naik = [0, 2, 3, 5, 7][r]; isian(t, naik, r); t += 1
    for i, q in enumerate(b["q"]):
        bar(t, i, naik, r, (1.1, 1.05, 1, .92, 1.08)[r]); put("fx", t, paper(.12), .22); n += 1
        for k in (0, .5, 1.): put("fx", t + k, kayu(950 + 80 * r if k < 1 else 1250 + 80 * r), .14, .1)            # hitung mundur
        v = t + T["buka"]; p = -.35 if q[1] == q[3] else .35; a = AK[i]
        put("fx", v, bell(72 + naik + a[1], 1.2), .17, p, .35); put("fx", v + .0625, bell(72 + naik + a[2], 1.2), .13, p, .35); put("fx", v, pop(700), .2, p)   # pintu yang benar
        put("fx", v + .03, boom(.25), .14, -p); put("fx", v + .03, kayu(420), .22, -p)                            # palang pintu yang salah
        put("fx", t + 1.68, whoosh(.55), .45, p); t += 2
assert abs(t - T["akhir"]) < 1e-6 and n == 25, (t, n)
isian(t, 7, 4); put("fx", t + .45, whoosh(.5, False), .3); m = T["mendarat"]; put("fx", m, boom(1.2), .42); put("fx", T["kartu"], paper(.16), .35)   # mendarat, kembali ke C untuk loop
[put("mus", m + i * .06, bell(x, 2.), .11, (i - 2) * .15, .5) for i, x in enumerate((72, 76, 79, 84, 88))]
bar(m, 4, 0, 1, .9); [put("mus", DUR - 1 + i * .25, petik(43 + (0, 2, 4, 5)[i]), .28) for i in range(4)]; [put("mus", DUR - 1 + i * .25, marimba(67 + (0, 2, 4, 7)[i]), .18, rev=.2) for i in range(4)]; put("mus", DUR - 1, kick(), .4); put("fx", T["balik"], paper(.14), .35)
master()
