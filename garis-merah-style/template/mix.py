"""Musik + efek film ini (120 BPM, F mayor). Motifnya jam berdetak. Instrumen dan master ada di suara.py.
python3 mix.py                   -> out/musik.wav (tanpa narasi)
python3 mix.py vo/el/susun.wav   -> out/mix.wav (dengan narasi yang disusun vo/susun.py)"""
from suara import *
L1, L2, L3, J, K = T["l1"], T["l2"], T["l3"], T["jawab"], T["kapan"]
detak = lambda a, b, g=.12, d=.5: [put("fx", t, tick(i % 2 == 0), g, .3) for i, t in enumerate(np.arange(a, b - 1e-6, d))]
nada = lambda t, m, g=.18: (put("mus", t, piano(m, 1.6), g, 0, .3), put("fx", t, paper(.1), .14))          # satu tulisan muncul = satu nada

# SOAL: satu akor, detak jam pelan, dua jarum memerah = dua nada yang belum selesai
akor(0, (53, 60, 65), .16, 2.6); put("mus", 0, kick(), .40); detak(.5, T["iris"], .11); akor(2, (50, 57, 65), .10, 2.4); akor(4, (46, 58, 62), .11, 2.4)
for t, m in zip(T["jarum"], (69, 64)): put("fx", t, scratch(.35, 1), .12); put("mus", t, bell(m + 12, 1.6), .08, .2, .4)
put("fx", T["cari"], scratch(.5, 6), .14); put("fx", T["iris"] - .05, whoosh(.55)[::-1] * np.linspace(.2, 1, int(.55 * SR)), .26)
# JEBAKAN: hampir kosong, lalu satu pukulan
akor(T["nol"], (50, 57, 65), .13, 2.4, .6); detak(T["nol"], T["bukan"], .16); put("fx", T["nol"] + .12, pop(480), .12)
put("fx", T["bukan"], boom(), .55, rev=.25); put("fx", T["bukan"], clap(), .26, rev=.5); put("fx", T["bukan"] + .02, scratch(.14, 1), .22); akor(T["bukan"] + .5, (50, 56, 62), .10, 2, .6)
# KUNCI: 15 detak = 15 menit; kamera masuk; jarum pendek = nada meluncur pelan
A, B, D = T["panjang"], T["pendek"], T["jalan"]; put("fx", A - .3, whoosh(.32), .22); akor(A, (57, 60, 65), .13, 2.4); santai(A, L1[0] - .5, (41, 38, 34, 36), .6)
for i in range(15): put("fx", A + .4 + (T["tepat"] - A - .4) * (i + 1) / 15, tick(i % 2 == 0), .15, .4)
put("mus", T["tepat"], bell(81, 1.4), .12, .2, .4); put("fx", B, whoosh(1.0), .20); akor(B, (58, 62, 67), .11, 2.2, .4); put("mus", D, geser(60, 67, 1.1), .10, 0, .6); put("mus", D + 1, bell(79, 1.4), .09, .2, .5); put("fx", D + 1, pop(700), .14, .2)
# TIGA LANGKAH: satu gambar yang tumbuh = satu alur santai, naik satu tangga tiap langkah
for n, (a, b, root, ch) in enumerate(((L1[0], L2[0], (41, 38), (57, 60, 65)), (L2[0], L3[0], (43, 38), (58, 62, 67)), (L3[0], J[0], (45, 48), (60, 64, 69)))):
    put("mus", a, clap(), .22, rev=.35); put("fx", a, pop(380 + 90 * n), .14); akor(a, ch, .13, 2.4, .3); santai(a, b, root, .75 + .08 * n); [akor(t, ch, .07, 2, .3) for t in np.arange(a + 2, b - 1, 2)]
put("fx", L1[1], scratch(1.15, 1), .09); nada(L1[1], 65); nada(L1[2], 69); nada(L1[3], 72, .2); put("mus", L1[3], bell(81, 1.6), .10, 0, .4)
for i in range(12): put("mus", L1[2] + i * .1, bell((65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89, 91)[i], .7), .045, .7 * np.sin(i * .52), .3)   # 12 jari-jari
put("fx", L2[0], whoosh(.9), .20); nada(L2[1], 67, .14); nada(L2[2], 70); put("mus", L2[2], geser(62, 69, 1.2), .08, 0, .5); nada(L2[3], 74, .2); put("mus", L2[3], bell(82, 1.6), .10, 0, .4); nada(L3[1], 72); nada(L3[2], 76, .16)
# JAWABAN: satu tanda per ketuk, lalu akor dilepas ke hening
for t, m, r in zip(J, (65, 69, 72, 77), (41, 45, 48, 41)): hentak(t, m, r, .85)
lepas(J[3], (41, 53, 57, 60, 65, 69, 72), T["cek"] - J[3]); [put("mus", J[3] + d, bell(m, 2), .05, .2, .3) for d, m in ((.5, 84), (1, 81), (1.5, 77))]
# CEK: dua busur, tiga suku, satu centang
put("fx", T["cek"], whoosh(.6), .18); [(put("fx", t, scratch(.8, 1), .06), put("fx", t + .6, bell(m, 2), .06, p, .8)) for t, m, p in zip(T["busur"], (65, 69), (-.3, .3))]
for i, m in enumerate((69, 65, 72)): put("fx", T["rumus"] + .25 * i, bell(m, 2), .06, -.3 + .3 * i, .8)
put("fx", T["rumus"] + 1, scratch(.25, 2), .10); put("fx", T["rumus"] + 1.1, bell(77, 1.8), .06, 0, .8)
# TANTANGAN dan LOOP: detak mundur sampai jarum menyatu, lalu jam berjalan lagi; piano terbalik mengantar ke frame pertama
G, E = T["giliran"], T["keluar"]; put("fx", G - .3, whoosh(.45), .24); put("fx", G, boom(), .24); santai(G, E - .4, (41, 38, 34, 36), .9); akor(G, (53, 60, 65, 69), .12, 2.4)
for t, m in zip(K, (65, 69, 72, 77)): nada(t, m, .20)
put("fx", K[0], pop(520), .14, -.3); [put("fx", K[2] + (K[3] - K[2]) * i / 13, tick(i % 2 == 0), .12, -.4) for i in range(13)]; put("mus", K[3], bell(89, 1.8), .13, -.2, .5); put("fx", K[3], clap(), .16, 0, .4); put("fx", K[3] + .75, scratch(.25, 3), .10, -.3); put("fx", T["tulis"], pop(620), .18, -.3); put("mus", T["tulis"], bell(84, 1.3), .10, -.2, .4); akor(T["tulis"], (57, 60, 65), .10, 2.2)
put("fx", E - .04, whoosh(.35), .24); [put("fx", T["pulang"] + .7 * i / 12, tick(i % 2 == 0), .12, -.4 + .07 * i) for i in range(12)]
for i, m in enumerate((53, 57, 60, 64)): put("mus", T["soal"] + i * .1, piano(m, 1), .12, 0, .2)
mundur(); master((T["cek"], G - .3))
