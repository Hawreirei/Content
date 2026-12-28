"""Musik + efek film ini (120 BPM, C mayor). Motifnya tetes air: air yang menguap = nada yang naik, sedangkan 1 kg yang bukan air = satu nada G yang tidak pernah berubah walau akornya berganti. Instrumen dan master ada di suara.py.
python3 mix.py                   -> out/musik.wav (tanpa narasi)
python3 mix.py vo/el/susun.wav   -> out/mix.wav (dengan narasi yang disusun vo/susun.py)"""
from suara import *
q, L1, L2, L3, J, K = T["q"], T["l1"], T["l2"], T["l3"], T["jawab"], T["kapan"]
TANGGA = (60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91)
satu = lambda t, g=.12: (put("mus", t, bell(79, 2), g, 0, .45), put("mus", t, piano(67, 1.6), g * .8, 0, .3))                                    # nada "1 kg"
tetes = lambda t, m, g=.10, pan=0.: (put("fx", t, pop(260 + 9 * (m - 48)), g, pan, .35), put("mus", t, bell(m, .6), g * .42, pan, .4))              # satu tetes air
def naik(a, d, n, g=.09, m0=0): [tetes(a + d * i / n, TANGGA[m0 + i % (len(TANGGA) - m0)], g * (1 - .4 * i / n), .6 * np.sin(i * 1.7)) for i in range(n)]

# SOAL: 100 kg jatuh di timbangan, airnya menetes, matahari datang, berhenti di nada yang belum selesai
for k in range(3): put("fx", k / 24, paper(.05), .35)
put("fx", .1, boom(), .40); akor(0, (48, 55, 60, 64), .15); put("mus", 0, kick(), .5); [put("mus", t, hat(), .05, .3) for t in np.arange(.5, q[1], .25)]; put("mus", .5, clap(), .12); put("mus", 1, kick(), .4); tetes(1, 72, .08)
put("fx", q[1] - .05, whoosh(.25), .16); put("mus", q[1], kick(), .55); put("mus", q[1], clap(), .22, rev=.3); akor(q[1], (45, 57, 60, 64), .15, 2.2); naik(q[1] + .1, .85, 12); put("fx", q[1] + .75, scratch(.3, 4), .10); groove(q[1] + .5, q[2], (33, 33, 29), .5)
put("fx", q[2] - .05, whoosh(.3), .20); put("mus", q[2], kick(), .55); put("mus", q[2], clap(), .22, rev=.3); akor(q[2], (53, 57, 60, 65), .14, 2); groove(q[2], q[3], (41, 41, 38), .6); put("mus", q[2] + .5, geser(60, 72, 1.6), .07, 0, .5); naik(q[2] + .5, 1.8, 8, .06, 5)
put("mus", q[3], kick(), .5); akor(q[3], (43, 55, 59, 65), .16, 2); put("fx", q[3], paper(), .2); put("fx", T["lingkar"], scratch(.4, 6), .16); [put("fx", t, tick(i % 2 == 0), .10) for i, t in enumerate(np.arange(q[3] + .25, T["iris"], .25))]
put("fx", T["iris"] - .05, whoosh(.55)[::-1] * np.linspace(.2, 1, int(.55 * SR)), .30)
# JEBAKAN: hampir kosong, lalu pukulan
akor(T["nol"], (45, 57, 60, 67), .13, 2.4, .6); [tetes(t, 64, .07, .3) for t in np.arange(T["nol"] + .5, T["bukan"], .5)]; put("fx", T["nol"] + .05, scratch(.4, 3), .10); put("fx", T["nol"] + .12, pop(480), .12)
put("fx", T["bukan"], boom(), .62, rev=.25); put("fx", T["bukan"], clap(), .30, rev=.5); put("fx", T["bukan"] + .02, scratch(.14, 1), .22); akor(T["bukan"] + .5, (45, 51, 57), .10, 2, .6); put("fx", T["uap"] - .3, whoosh(.32), .28)
# KUNCI: tetes naik satu per satu; lalu semuanya redup dan tinggal satu nada
A, B = T["uap"], T["kering"]; groove(A, B, (36, 33, 41), .6); akor(A, (60, 64, 67), .12); naik(A + .1, 2.3, 18, .10)
put("fx", B - .05, whoosh(.5), .28); put("mus", B, bass(41, 1.6), .34); put("mus", B, kick(), .5); akor(B, (57, 60, 65), .12, 2.2, .4); [put("mus", t, hat(), .04, .3) for t in np.arange(B + .5, L1[0], .25)]; put("mus", B + 1.5, kick(), .4)
put("fx", T["tetap"], scratch(.35, 3), .14); put("fx", T["tetap"], clap(), .16, 0, .4); satu(T["tetap"], .20); satu(T["tetap"] + .5, .09); put("fx", L1[0] - .28, whoosh(.32), .26)
# TIGA LANGKAH: jari = tepukan, gambar = groove; akornya naik tiap langkah, nada "1 kg" tetap G
for n, (L, g0, root, ch) in enumerate(((L1, 1, (36, 36, 33), (60, 64, 67)), (L2, 1, (41, 41, 38), (60, 65, 69)), (L3, 2, (43, 43), (62, 67, 71)))):
    put("mus", L[0], clap(), .34, rev=.35); put("mus", L[0], kick(), .55); put("fx", L[0], pop(380 + 90 * n), .14); akor(L[0], ch, .13, .9, .2); put("mus", L[0], bass(root[0], .42), .30); [put("mus", t, hat(), .05, .3) for t in np.arange(L[0] + .25, L[g0], .25)]; put("mus", L[0] + 1, kick(), .4)
    put("fx", L[g0] - .05, whoosh(.25), .16); groove(L[g0], (L2[0], L3[0], J[0])[n], root, .7 + .1 * n); akor(L[g0], [m + 12 for m in ch], .08)
    for t in L[1:]: put("fx", t, paper(.1), .15)
naik(L1[1] + .15, .9, 14, .05); satu(L1[2], .16); put("mus", L2[1] + .2, geser(60, 72, .45), .08, 0, .4); put("fx", L2[1] + .65, pop(520), .14); put("fx", L2[1] + 1, scratch(.25, 2), .14); put("mus", L2[1] + 1, bell(81, 1.2), .10, 0, .4)
put("mus", L2[2], clap(), .2, rev=.3); satu(L2[2] + .1, .11); satu(L2[2] + .25, .11); satu(L2[2] + .5, .16); satu(L3[1], .14); naik(L3[2] + .15, 1.35, 25, .07); put("mus", L3[2] + .75, piano(74, 1.4), .16, .2, .5); [put("mus", t, clap(), .05 + .05 * i, 0, .1) for i, t in enumerate(np.arange(J[0] - .5, J[0] - .01, .125))]
# JAWABAN: satu tanda per ketuk, lalu akor dilepas ke hening
for t, m, r in zip(J, (67, 72, 79), (36, 43, 36)): hentak(t, m, r, .85)
for t in np.arange(J[0], J[2], .125): put("mus", t, hat(), .06, .3)
lepas(J[2], (36, 48, 55, 60, 64, 67, 72), T["cek"] - J[2]); put("fx", J[2] + .75, pop(560), .12); put("fx", J[2] + 1.25, scratch(.35, 3), .10); [put("mus", J[2] + d, bell(m, 2), .05, .2, .3) for d, m in ((.5, 84), (.75, 79), (1.25, 76))]
# CEK: air dihitung titik demi titik, lalu satu nada tetap, tiga suku, satu centang
put("fx", T["cek"], whoosh(.6), .20); a, b = T["hitung"]; [put("fx", a + i * .05, bell(TANGGA[i], 1.2), .028, .5 * np.sin(i), .7) for i in range(12)]; put("fx", b, bell(79, 2.2), .08, 0, .8)
for i, m in enumerate((72, 67, 76)): put("fx", T["rumus"] + .25 * i, bell(m, 2), .06, -.3 + .3 * i, .8)
put("fx", T["rumus"] + 1, scratch(.25, 2), .10); put("fx", T["rumus"] + 1.1, bell(84, 1.8), .06, 0, .8)
# TANTANGAN dan LOOP: semangkanya menyusut (nada turun), lalu membesar lagi; piano terbalik mengantar ke frame pertama
G, E = T["giliran"], T["keluar"]; put("fx", G - .3, whoosh(.45), .26); put("fx", G, boom(), .26); groove(G, E, (36, 33, 41, 43), .85); akor(G, (55, 60, 64, 67), .12)
for t, m in zip((K[0], K[1], K[2], K[2] + .3), (64, 67, 71, 76)): put("fx", t, paper(.1), .18); put("mus", t, piano(m, 1.5), .20, 0, .3)
put("fx", K[0], pop(520), .14, -.3); [tetes(K[1] + .6 * i / 8, TANGGA[9 - i], .07, -.4) for i in range(8)]; put("fx", K[1] + .4, scratch(.25, 3), .10, .3); put("fx", K[2], clap(), .14, 0, .4); put("fx", T["tulis"], pop(620), .18, -.3); put("mus", T["tulis"], bell(84, 1.3), .10, -.2, .4); akor(T["tulis"], (60, 64, 67), .10)
put("fx", E - .04, whoosh(.35), .26); [tetes(T["pulang"] + .7 * i / 9, TANGGA[i], .07, -.4 + .09 * i) for i in range(9)]
for i, m in enumerate((55, 60, 64, 67)): put("mus", T["soal"] + i * .1, piano(m, 1), .13, 0, .2); put("fx", T["soal"] + i * .1, paper(.06), .13)
mundur(55); master((T["cek"], G - .3))
