# 12,5% × 640 dalam 2 detik

Trik 2 Detik, jalur SKD, ajakan komentar. Jadwal: Selasa 29 Desember 2026, 18.00 WIB. Draf visual 53 detik, kartu jawaban pertama jatuh di detik 14. Tempo santai: jeda satu detik sesudah tiap jawaban.

## Naskah rekaman

```
[curious] Dua belas koma lima persen dari enam ratus empat puluh. Bisa jawab dalam dua detik?
[confident] Dua belas koma lima persen itu seperdelapan. Jadi, bagi delapan saja.
[excited] Enam ratus empat puluh dibagi delapan... delapan puluh!
[playful] Coba lagi. Dua belas koma lima persen dari dua ratus empat puluh: tiga puluh!
[warmly] Kenapa bisa? Seratus persen dibelah dua, lima puluh. Belah lagi, dua puluh lima. Belah lagi, dua belas koma lima. Jadinya delapan bagian!
[serious] Tapi hati-hati, jangan dibagi empat. Seperempat itu dua puluh lima persen.
[curious] Ini berguna untuk TIU. Giliranmu: tiga puluh tujuh koma lima persen dari dua ratus empat puluh.
[warmly] Tulis jawabanmu di komentar!
```

## Naskah dan layar

| Detik | Narasi | Layar |
|---|---|---|
| 0–6 | Dua belas koma lima persen dari enam ratus empat puluh. Bisa jawab dalam dua detik? | Kartu pembuka utuh: TRIK 2 DETIK, 12,5% × 640 = ?, tanpa kalkulator, bisa dalam 2 detik? |
| 6–11 | Dua belas koma lima persen itu seperdelapan. Jadi, bagi delapan saja. | Kartu 12,5% turun dari soal dan membalik menjadi 1/8. 640 menyusul: "640 × 1/8", lalu tanda dan kartunya membalik bersamaan menjadi "640 : 8" |
| 12–16 | Enam ratus empat puluh dibagi delapan... delapan puluh! | Kartu hijau 80, lalu catatan "64 : 8 = 8, tempel 0" |
| 17–23 | Coba lagi. Dua belas koma lima persen dari dua ratus empat puluh: tiga puluh! | Kartu COBA LAGI, langkah yang sama lebih cepat: 240 : 8, kartu hijau 30 |
| 23–34 | Kenapa bisa? Seratus persen dibelah dua, lima puluh. Belah lagi, dua puluh lima. Belah lagi, dua belas koma lima. Jadinya delapan bagian! | Tembok pecahan: tiap baris adalah salinan baris di atasnya yang dibelah dua. 100%, 50%, 25%, lalu 8 kotak bernomor; satu kotak dilingkari, 12,5% = 1/8 |
| 35–41 | Tapi hati-hati, jangan dibagi empat. Seperempat itu dua puluh lima persen. | 640 : 4 disilang merah. Pita 4 kotak, 1/4 = 25%; pita 8 kotak, 1/8 = 12,5% |
| 42–48 | Ini berguna untuk TIU. Giliranmu: tiga puluh tujuh koma lima persen dari dua ratus empat puluh. | Kartu TIU SKD CPNS, lalu TANTANGAN: 37,5% × 240 = ? Petunjuk: 3 dari 8 kotak menyala, "3 × 12,5%" |
| 49–52 | Tulis jawabanmu di komentar! | Balon komentar dengan kursor berkedip, lalu stopwatch 2 detik |

## Kunci

- 12,5% × 640 = 640 : 8 = 80
- 12,5% × 240 = 30
- Tantangan: 37,5% × 240 = 3 × 30 = 90

## Caption

```
12,5% × 640 dalam 2 detik? Bisa! ⚡
Cara cepat persen tanpa kalkulator.

12,5% × 640 = 80:
1️⃣ 12,5% = 1/8
2️⃣ 640 : 8 = 80 ✅

Hati-hati, bukan dibagi 4. Itu 25%!

Giliranmu: 37,5% × 240 = ? Tulis jawabanmu di komentar 👇

#trikmatematika #hitungcepat #persen #tiucpns #belajarmatematika
```

Sematkan komentar "Kunci: 90" setelah 24 jam.

## Membangun

`film.js` memakai mesin dan folder rakitan yang sama dengan `films/kali-11-panjang`. Tanpa `vo/el/align.json`, waktunya mengikuti tempo draf.

```
node films/kuadrat-115/render_draf.mjs RAKITAN KELUARAN --cek   # cek teks
node films/kuadrat-115/render_draf.mjs RAKITAN KELUARAN
python3 films/kuadrat-115/suara_draf.py KELUARAN
```
