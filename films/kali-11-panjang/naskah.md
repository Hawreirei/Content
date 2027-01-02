# 342 × 11 dalam 2 detik

Trik 2 Detik, lanjutan 43 × 11. Tayang: Minggu 27 Desember 2026, 18.01 WIB, Trial Reel. Durasi 64 detik; kartu jawaban jatuh di detik 15. Suara kreator, 27 Desember, dengan jeda tambahan 7 detik (`vo/jeda.json`).

## Naskah rekaman

```
[curious] Tiga ratus empat puluh dua kali sebelas. Bisa jawab dalam dua detik?
[confident] Tulis dulu ujungnya: tiga... dan dua.
[confident] Tengahnya, jumlahkan tetangganya. Tiga tambah empat, tujuh. Empat tambah dua, enam.
[excited] Tiga ribu tujuh ratus enam puluh dua!
[playful] Angka panjang juga bisa. Dua belas ribu tiga ratus empat puluh lima kali sebelas: satu, tiga, lima, tujuh, sembilan, lima.
[excited] Seratus tiga puluh lima ribu tujuh ratus sembilan puluh lima!
[warmly] Kenapa bisa? Sebelas itu sepuluh tambah satu. Susun ke bawah, dan tiap angka bertemu tetangganya.
[serious] Tapi hati-hati. Dua ratus enam puluh empat kali sebelas: tengahnya delapan, lalu sepuluh. Jangan ditulis sepuluh! Tulis nol, satunya naik ke delapan. Dua ribu sembilan ratus empat!
[curious] Sekarang giliranmu. Lima ratus dua puluh delapan kali sebelas.
[warmly] Kirim ke temanmu, suruh jawab dalam dua detik!
```

## Naskah dan layar

| Detik | Narasi | Layar |
|---|---|---|
| 0–4 | Tiga ratus empat puluh dua kali sebelas. Bisa jawab dalam dua detik? | Kartu pembuka utuh sejak frame 1: TRIK 2 DETIK, 342 × 11 = ?, "tanpa kalkulator, bisa dalam 2 detik?". |
| 5–8 | Tulis dulu ujungnya: tiga... dan dua. | Angka 3 dan 2 turun dari kartu soal ke dua kotak paling luar. Dua kotak di tengah masih kosong. |
| 8–15 | Tengahnya, jumlahkan tetangganya. Tiga tambah empat, tujuh. Empat tambah dua, enam. | Busur menghubungkan 3–4, lalu 4–2. Hasilnya jatuh ke kotak kosong: 3 7 6 2. |
| 15–17 | Tiga ribu tujuh ratus enam puluh dua! | Keempat kotak merapat, lalu kartu hijau 3.762 jatuh menutup baris kedua kartu soal. |
| 18–28 | Angka panjang juga bisa. Dua belas ribu tiga ratus empat puluh lima kali sebelas: satu, tiga, lima, tujuh, sembilan, lima. | 12.345 × 11. Enam kotak menyala satu per satu mengikuti ucapan: 1 3 5 7 9 5. |
| 28–31 | Seratus tiga puluh lima ribu tujuh ratus sembilan puluh lima! | Kartu hijau 135.795 jatuh, kamera berguncang. Ini puncak kedua. |
| 33–40 | Kenapa bisa? Sebelas itu sepuluh tambah satu. Susun ke bawah, dan tiap angka bertemu tetangganya. | 3420 di atas 342, disusun per kolom. Kolom 4 + 3 dan 2 + 4 menyala, hasilnya 3762. |
| 41–54 | Tapi hati-hati. Dua ratus enam puluh empat kali sebelas: tengahnya delapan, lalu sepuluh. Jangan ditulis sepuluh! Tulis nol, satunya naik ke delapan. Dua ribu sembilan ratus empat! | Kotak 2, 8, 10, 4. Kotak 10 disilang merah. Angka 1 melompat ke kotak 8, menjadi 9. Hasil 2.904. |
| 55–59 | Sekarang giliranmu. Lima ratus dua puluh delapan kali sebelas. | Kartu TANTANGAN: 528 × 11 = ? |
| 60–63 | Kirim ke temanmu, suruh jawab dalam dua detik! | Pesawat kertas terbang ke Ani, lalu stopwatch 2 detik berjalan. |

## Kunci

- 342 × 11 = 3.762 (3 | 3 + 4 | 4 + 2 | 2)
- 12.345 × 11 = 135.795 (1 | 3 | 5 | 7 | 9 | 5, tanpa menyimpan)
- 264 × 11 = 2.904 (2 | 8 | 10 | 4, satunya naik ke 8)
- Tantangan: 528 × 11 = 5.808 (5 | 7 | 10 | 8, satunya naik ke 7)

Bukti: 342 × 11 = 3.420 + 342.

## Caption

```
342 × 11 dalam 2 detik? Bisa! ⚡
Cara cepat perkalian 11 untuk angka panjang.

342 × 11 = 3.762, tanpa bersusun:
1️⃣ Tulis ujungnya: 3 … 2
2️⃣ Tengahnya: 3 + 4 = 7, 4 + 2 = 6
3️⃣ Jadinya 3.762 ✅

Kalau jumlahnya 10, tulis 0 dan simpan 1 ke angka di depannya!

Kirim ke temanmu: 528 × 11 = ? Suruh jawab dalam 2 detik 👇

#trikmatematika #hitungcepat #perkalian #matematika #belajarmatematika
```

Sematkan komentar "Kunci: 5.808" setelah 24 jam.

## Beda dari 43 × 11

- Angka tiga digit, jadi ada dua jumlah di tengah.
- Contoh kedua 12.345 × 11, bukan 52 × 11.
- Jebakan ditaruh tepat sebelum tantangan, karena 528 × 11 memakainya.
- Satu ajakan saja: mengirim, menggantikan "Jawab di komentar" dan "Mau trik apa lagi?".

## Membangun

`film.js` memakai mesin `films/kuadrat-115`. Salin `template/`, `films/kali-11/mathtext.js`, `kids-sticker/` (Ani), lalu berkas folder ini ke satu folder rakitan, kemudian:

```
node films/kuadrat-115/render_draf.mjs RAKITAN KELUARAN --cek   # cek teks
node films/kuadrat-115/render_draf.mjs RAKITAN KELUARAN
python3 films/kuadrat-115/suara_draf.py KELUARAN
```

Suara sudah masuk: `vo/align.json` menyimpan waktu mulai tiap kata, `vo/env.json` gerak badan host. Salin keduanya ke `vo/el/` di folder rakitan. Rekamannya sendiri tidak disimpan di repo. Musik akhir:

```
LIB=<lemo-opuscar> python3 films/kali-11-panjang/mix.py KELUARAN SUARA.wav
```
