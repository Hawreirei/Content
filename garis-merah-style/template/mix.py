"""Musik + efek film ini (120 BPM, F mayor). Motifnya jam berdetak. Instrumen dan master ada di suara.py.
python3 mix.py                   -> out/musik.wav (tanpa narasi)
python3 mix.py vo/el/susun.wav   -> out/mix.wav (dengan narasi yang disusun vo/susun.py)"""
from suara import *
q, L1, L2, L3, J = T["q"], T["l1"], T["l2"], T["l3"], T["jawab"]
detak = lambda a, b, g=.16, d=.25: [put("fx", t, tick(i % 2 == 0), g, .3) for i, t in enumerate(np.arange(a, b - 1e-6, d))]

# SOAL: jarum berputar (detak makin rapat), tiap baris satu nada, berhenti di nada yang belum selesai
for k in range(3): put("fx", k / 24, paper(.05), .35)
akor(0, (53, 60, 65), .16); put("mus", 0, kick(), .45); put("fx", .2, whoosh(1.05), .2)
for i in range(16): x = i / 16; put("fx", .2 + 1.05 * x, tick(i % 2 == 0), .06 + .08 * np.sin(np.pi * x), .5 * np.sin(i))
put("mus", 1.25, bell(77, 1.6), .10, 0, .4); put("fx", 1.25, pop(620), .12)
for t, m in zip(q[1:], (57, 60, 64)): put("mus", t, piano(m), .30, rev=.25); put("mus", t, piano(m - 12, 1.2), .20); put("fx", t, paper(), .16); put("mus", t, kick(), .42)
put("fx", T["cari"], scratch(.35, 4), .12); put("mus", T["cari"], piano(67, 2), .16, .2, .4); detak(q[1], T["iris"], .10); [put("mus", t, hat(), .05, .3) for t in np.arange(q[1], T["iris"], .25)]
put("fx", T["lingkar"], scratch(.4, 6), .16); put("fx", T["iris"] - .05, whoosh(.55)[::-1] * np.linspace(.2, 1, int(.55 * SR)), .30)
# JEBAKAN: hampir kosong, lalu pukulan
akor(T["nol"], (50, 57, 65), .13, 2.4, .6); detak(T["nol"], T["bukan"], .20, .5); put("fx", T["nol"] + .05, scratch(.4, 3), .10); put("fx", T["nol"] + .12, pop(480), .12)
put("fx", T["bukan"], boom(), .62, rev=.25); put("fx", T["bukan"], clap(), .30, rev=.5); put("fx", T["bukan"] + .02, scratch(.14, 1), .22); akor(T["bukan"] + .5, (50, 56, 62), .10, 2, .6); put("fx", T["panjang"] - .3, whoosh(.32), .28)
# KUNCI: 15 detak = 15 menit; jarum pendek = nada meluncur pelan
A, B = T["panjang"], T["pendek"]; groove(A, B, (41, 38, 34), .55); akor(A, (57, 60, 65), .12)
for i in range(15): put("fx", A + .2 + 1.25 * (i + 1) / 15, tick(i % 2 == 0), .15, .4)
put("mus", T["tepat"] + .75, bell(81, 1.4), .13, .2, .4); put("fx", T["tepat"] + .75, scratch(.25, 1), .14)
put("fx", B - .05, whoosh(.5), .30); put("mus", B, bass(36, 1.6), .34); akor(B, (58, 62, 67), .12, 2.2, .4); put("mus", T["jalan"] - .5, geser(60, 67, 1.2), .10, 0, .6); detak(B + .5, L1[0], .10); put("fx", T["jalan"] + .6, pop(700), .16, .2); put("mus", T["jalan"] + .6, bell(79, 1.4), .09, .2, .5); put("fx", L1[0] - .28, whoosh(.32), .26)
# TIGA LANGKAH: jari = tepukan, gambar = groove yang naik satu tangga tiap langkah
for n, (L, g0, root, ch) in enumerate(((L1, 2, (41, 41, 38, 34), (57, 60, 65)), (L2, 1, (43, 43, 38), (58, 62, 67)), (L3, 3, (45, 48), (60, 64, 69)))):
    put("mus", L[0], clap(), .34, rev=.35); put("mus", L[0], kick(), .55); put("fx", L[0], pop(380 + 90 * n), .14); akor(L[0], ch, .13, .9, .2); put("mus", L[0], bass(root[0], .42), .30); [put("mus", t, hat(), .05, .3) for t in np.arange(L[0] + .25, L[g0], .25)]
    put("fx", L[g0] - .05, whoosh(.25), .16); groove(L[g0], (L2[0], L3[0], J[0])[n], root, .7 + .1 * n); akor(L[g0], [m + 12 for m in ch], .08)
    for t in L[1:]: put("fx", t, paper(.1), .15)
put("fx", L1[2] + .05, scratch(.85, 1), .10)                                                        # keliling 360
for i in range(12): put("mus", L1[3] + i * .0625, bell((65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89, 91)[i], .7), .055, .7 * np.sin(i * .52), .3)   # 12 jari-jari
put("mus", L1[4], bell(81, 1.4), .11, 0, .4); put("mus", L2[1] + .15, geser(62, 69, .85), .08, 0, .5); put("mus", L2[2], bell(82, 1.4), .11, 0, .4); put("mus", L3[3] + .5, piano(76, 1.4), .16, .2, .5)
# JAWABAN: satu tanda per ketuk, lalu akor dilepas ke hening
for t, m, r in zip(J, (65, 69, 72, 77), (41, 45, 48, 41)): hentak(t, m, r, .85)
for t in np.arange(J[0], J[3], .125): put("mus", t, hat(), .06, .3)
lepas(J[3], (41, 53, 57, 60, 65, 69, 72), T["cek"] - J[3]); [put("mus", J[3] + d, bell(m, 2), .05, .2, .3) for d, m in ((.5, 84), (.75, 81), (1, 77))]
# CEK: dua busur, tiga suku, satu centang
put("fx", T["cek"], whoosh(.6), .20); [(put("fx", t, scratch(.6, 1), .06), put("fx", t + .5, bell(m, 2), .06, p, .8)) for t, m, p in zip(T["busur"], (65, 69), (-.3, .3))]
for i, m in enumerate((69, 65, 72)): put("fx", T["rumus"] + .25 * i, bell(m, 2), .06, -.3 + .3 * i, .8)
put("fx", T["rumus"] + 1, scratch(.25, 2), .10); put("fx", T["rumus"] + 1.1, bell(77, 1.8), .06, 0, .8)
# TANTANGAN dan LOOP: detak mundur sampai jarum menyatu, lalu jam berjalan lagi; piano terbalik mengantar ke frame pertama
G, E, K = T["giliran"], T["keluar"], T["kapan"]; put("fx", G - .3, whoosh(.45), .26); put("fx", G, boom(), .26); groove(G, E, (41, 38, 34, 36), .85); akor(G, (53, 60, 65, 69), .12)
for t, m in zip(K, (65, 69, 72, 77)): put("fx", t, paper(.1), .18); put("mus", t, piano(m, 1.5), .20, 0, .3)
put("fx", K[0], pop(520), .14, -.3); [put("fx", K[2] + (K[3] - K[2]) * i / 13, tick(i % 2 == 0), .12, -.4) for i in range(13)]; put("mus", K[3], bell(89, 1.8), .13, -.2, .5); put("fx", K[3], clap(), .16, 0, .4); put("fx", K[3] + .75, scratch(.25, 3), .10, -.3); put("fx", T["tulis"], pop(620), .18, -.3); put("mus", T["tulis"], bell(84, 1.3), .10, -.2, .4); akor(T["tulis"], (57, 60, 65), .10)
put("fx", E - .04, whoosh(.35), .26); [put("fx", T["pulang"] + .7 * i / 12, tick(i % 2 == 0), .12, -.4 + .07 * i) for i in range(12)]
for i, m in enumerate((53, 57, 60, 64)): put("mus", T["soal"] + i * .1, piano(m, 1), .13, 0, .2); put("fx", T["soal"] + i * .1, paper(.06), .13)
mundur(); master((T["cek"], G - .3))
