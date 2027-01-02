# Senam Jari!

Video motorik, bukan pelajaran: atas perkaliannya, bawah tangannya, penonton menirukan sampai jarinya terbiasa. Gaya Hawreirei, 58 dtk, 9:16, 24 fps, loop, musik saja.

Tangan kiri = angka pertama − 5, tangan kanan = angka kedua − 5 (6 × 7 → 1 jari dan 2 jari).

| Babak | Gerakan | Tempo |
|---|---|---|
| 1 Ikuti | 5 | kiri, kanan, jawaban; 2 dtk |
| 2 Barengan | 5 | dua tangan sekaligus; 2 dtk |
| 3 Kamu duluan | 5 | 1 dtk menebak, lalu tangan muncul |
| 4 Cepat | 10 | 1 dtk |
| 5 Ngebut | 10 | 0,5 dtk |

Babak 1–4 memuat semua 25 pasangan 6–10; babak 5 mengulang 10 di antaranya. `soal.js` = soal dan jadwal, dipakai gambar dan musik sekaligus (`cek.cjs` memeriksa jari, pasangan, dan `DUR`). `mix.py` butuh numpy + scipy. Stiker, tangan, dan font dibaca dari `hawreirei-style/`.

```
node cek.cjs && python3 mix.py && node render.mjs && sh jadi.sh
```
