"""Musik dan efek "Jangan Salah Pintu!": 120 bpm, tiap babak naik nada, semua kejadian jatuh di ketukan.
python3 mix.py → out/musik.wav  |  python3 mix.py vo/full.wav → out/mix.wav (narasi 48 kHz, musik turun di bawah suara)."""
from suara import *
SOAL = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./soal.js').SOAL))"], cwd=HERE))

def marimba(m, d=.5): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + .35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 22)) * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .04)
def petik(m, d=.3): t = tt(d); f = hz(m); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (7 + 4 * k)) / k for k in range(1, 6)) * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .03)
def kayu(f=950): t = tt(.07); return np.sin(2 * np.pi * f * t) * np.exp(-t * 60) + .4 * np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-t * 90)

AK = [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]]                    # C Am F G, satu akor per soal
MEL = [[0, 7, 4, 7, 12, 7, 4, 2], [9, 16, 12, 16, 9, 12, 16, 12], [5, 12, 9, 12, 17, 12, 9, 5], [7, 14, 11, 14, 7, 11, 14, 17]]
def bar(t, i, naik, g=1., drum=True, bn=4):                               # satu soal = 4 ketuk
    a, m = AK[i % 4], MEL[i % 4]
    for k in range(bn * 2):
        s = t + k * .25
        put("mus", s, marimba(60 + naik + m[k % 8]), .17 * g, (-1) ** k * .2, .2)
        put("mus", s, hat(.05 if k % 2 else .03), (.04 if k % 2 else .025) * g, .3)
        if k % 2 == 0: put("mus", s, petik(36 + naik + a[0] + (7 if k % 4 else 0)), .30 * g); drum and put("mus", s, kick(), .42 * g)
        if k % 4 == 2 and drum: put("mus", s, clap(), .12 * g, .1, .15)
        if k % 2: [put("mus", s, petik(48 + naik + n, .2), .06 * g, .25) for n in a]

# pembuka
bar(0, 0, 0, .8, False); [put("mus", 2 + i * .25, petik(43 + i * 2), .3) for i in range(4)]
put("fx", T["lari"] - .05, whoosh(.5), .5); put("fx", T["lari"] + .45, pop(620), .3)
t, n = 3., 0
for r, b in enumerate(SOAL):
    naik = [0, 2, 3, 5, 7][r]
    put("fx", t, boom(.8), .30); put("fx", t + .02, paper(.16), .35); put("mus", t, bell(72 + naik), .12, rev=.4); put("mus", t + .25, bell(79 + naik), .10, rev=.4)   # kartu babak
    bar(t, 3, naik, .6, r > 0, 2); t += 1
    for i, q in enumerate(b["q"]):
        bar(t, i, naik); put("fx", t, paper(.12), .28); n += 1
        for k in (0, .5, 1.): put("fx", t + k, kayu(950 + 130 * r if k < 1 else 1250 + 130 * r), .16, .1)                          # hitung mundur
        v = t + T["buka"]; kiri = q[1] == q[3]; p = -.35 if kiri else .35
        put("fx", v, bell(76 + naik + AK[i][0] % 12 - 4, 1.2), .17, p, .35); put("fx", v + .07, bell(84 + naik, 1.), .11, p, .35); put("fx", v, pop(700), .22, p)   # pintu yang benar
        put("fx", v + .03, boom(.25), .16, -p); put("fx", v + .03, kayu(420), .25, -p)                                            # palang pintu yang salah
        put("fx", t + 1.68, whoosh(.55), .48, p); t += 2
# akhir
assert abs(t - T["akhir"]) < 1e-6 and n == 20
put("fx", t + .45, whoosh(.5, False), .3); m = T["mendarat"]; put("fx", m, boom(1.2), .42)
[put("mus", m + i * .06, bell(x, 2.), .11, (i - 2) * .15, .5) for i, x in enumerate((72, 76, 79, 84, 88))]; put("fx", T["kartu"], paper(.16), .35)
bar(m, 0, 0, .7, False); [put("mus", 51 + i * .25, petik(43 + (0, 2, 4, 5)[i]), .26) for i in range(4)]; put("fx", T["balik"], paper(.14), .35)
master()
