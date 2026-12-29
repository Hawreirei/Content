# 47² dalam 2 detik

Trik 2 Detik, jalur Umum, ajakan komentar. Jadwal: Rabu 30 Desember 2026, 18.00 WIB. Video 69 detik, kartu jawaban pertama jatuh di detik 15. Tempo santai: jeda satu detik sesudah tiap jawaban.

## Naskah rekaman

```
[curious] Empat puluh tujuh kuadrat. [playful] Bisa jawab dalam dua detik? [pause]
[confident] [slowly] Lihat jaraknya ke lima puluh: kurang tiga. [pause]
[confident] [slowly] Depannya, dua puluh lima kurang tiga. [pause] Belakangnya, tiga kali tiga. [pause]
[excited] Dua ribu dua ratus sembilan! [pause]
[playful] Coba lagi. Lima puluh delapan kuadrat: [slowly] lebih delapan. [pause] [confident] Depannya, dua puluh lima tambah delapan. [pause] Belakangnya, delapan kali delapan. [pause] [excited] Tiga ribu tiga ratus enam puluh empat! [pause]
[curious] Kenapa dua puluh lima? [warmly] [slowly] Lima puluh kali lima puluh itu dua puluh lima ratusan. [pause] Potong tiga baris dan tiga kolom: hilang tiga ratusan. [pause] [curious] Pojoknya terpotong dua kali, [warmly] jadi kembalikan sembilan. [pause]
[serious] Tapi hati-hati, [slowly] jangan tulis dua ratus dua puluh sembilan. [pause] [confident] Belakangnya harus dua angka: nol sembilan! [pause]
[excited] Berlaku dari empat puluh satu sampai lima puluh sembilan. [pause] [curious] Giliranmu: [slowly] empat puluh enam kuadrat. [pause]
[warmly] Tulis jawabanmu di komentar!
```

## Naskah dan layar

Detik mengikuti draf; di video jadi sedikit lebih lambat.

| Detik | Narasi | Layar |
|---|---|---|
| 0–4 | Empat puluh tujuh kuadrat. Bisa jawab dalam dua detik? | Kartu pembuka utuh: TRIK 2 DETIK, 47² = ?, tanpa kalkulator, bisa dalam 2 detik? |
| 5–7 | Lihat jaraknya ke lima puluh: kurang tiga. | Garis bilangan 47 sampai 50; tiga lompatan dari 50 ke 47, label −3 |
| 8–12 | Depannya, dua puluh lima kurang tiga. Belakangnya, tiga kali tiga. | "25 − 3" jatuh ke kotak depan dan membalik jadi 22; "3 × 3" jatuh ke kotak belakang dan membalik jadi 09 |
| 13–15 | Dua ribu dua ratus sembilan! | Kartu hijau 2.209 |
| 16–28 | Coba lagi. Lima puluh delapan kuadrat: lebih delapan. Depannya, dua puluh lima tambah delapan. Belakangnya, delapan kali delapan. Tiga ribu tiga ratus enam puluh empat! | 58²: delapan lompatan dari 50 ke 58, label +8; 25 + 8 = 33, 8 × 8 = 64; kartu hijau 3.364 |
| 29–43 | Kenapa dua puluh lima? Lima puluh kali lima puluh itu dua puluh lima ratusan. Potong tiga baris dan tiga kolom: hilang tiga ratusan. Pojoknya terpotong dua kali, jadi kembalikan sembilan. | "25 dari mana?", lalu persegi 50 × 50 (tidak sesuai skala) = 25 ratusan. Tiga baris merah 150 dan tiga kolom biru 150: 25 − 3 = 22 ratusan. Pojok 3 × 3 terkena dua warna, lalu kembali: 2.200 + 9 = 2.209 |
| 44–52 | Tapi hati-hati, jangan tulis dua ratus dua puluh sembilan. Belakangnya harus dua angka: nol sembilan! | Kotak 22 dan 9 disilang merah, "dua angka", 9 membalik jadi 09 dan dicentang, kartu hijau 2.209 |
| 53–59 | Berlaku dari empat puluh satu sampai lima puluh sembilan. Giliranmu: empat puluh enam kuadrat. | Semua angka 41–49 dan 51–59 menyala satu per satu, lalu TANTANGAN: 46² = ? dengan dua kotak kosong |
| 60–64 | Tulis jawabanmu di komentar! | Balon komentar kosong berkedip, lalu stopwatch 2 detik |

## Kunci

- 47² = 2.209 (25 − 3 = 22, 3 × 3 = 09)
- 58² = 3.364 (25 + 8 = 33, 8 × 8 = 64)
- Bukti: 2.500 − 150 − 150 + 9 = 2.209
- Berlaku untuk 41 sampai 59, karena jaraknya paling jauh 9 dan kuadratnya paling banyak dua angka
- Tantangan: 46² = 2.116 (25 − 4 = 21, 4 × 4 = 16)

## Caption

```
47² dalam 2 detik? Bisa! ⚡
Cara cepat kuadrat angka dekat 50.

47² = 2.209:
1️⃣ Jarak ke 50: kurang 3
2️⃣ Depan: 25 − 3 = 22
3️⃣ Belakang: 3 × 3 = 09 ✅

Berlaku dari 41 sampai 59. Kalau lebih dari 50, 25-nya ditambah!

Giliranmu: 46² = ? Tulis jawabanmu di komentar 👇

#trikmatematika #hitungcepat #kuadrat #matematika #belajarmatematika
```

Sematkan komentar "Kunci: 2.116" setelah 24 jam.

## Membangun

`film.js` memakai mesin dan folder rakitan yang sama dengan `films/kali-dekat-100`. Tanpa `vo/el/align.json`, waktunya mengikuti tempo draf.

```
node films/kuadrat-115/render_draf.mjs RAKITAN KELUARAN --cek   # cek teks
node films/kuadrat-115/render_draf.mjs RAKITAN KELUARAN
python3 films/kuadrat-115/suara_draf.py KELUARAN
```

## Video jadi

69 detik. Rekaman asli 60 detik, ditambah 7 detik jeda (`vo/jeda.json`), paling lama sesudah jawaban. Musik dan bunyi: `mix.py`. Diunggah manual dari aplikasi Instagram.
