# Angkat Jarimu!

Latihan perkalian 6–9 pakai jari, gaya Hawreirei, 66 dtk, 9:16, 24 fps, loop, musik saja. Budi memegang angka kiri, Ani angka kanan, host memberi aba-aba.

**Caranya:** kurangi 5 dari tiap angka = jumlah jari yang diangkat. Jari berdiri dijumlah → puluhan. Jari terlipat dikali → satuan. Contoh 6 × 7: 1 dan 2 jari → 30; terlipat 4 × 3 = 12; 30 + 12 = 42.

| Babak | Bantuan | Soal |
|---|---|---|
| 1 Ikuti | semua langkah ditunjukkan, 6 dtk | 8×8, 7×8, 9×7 |
| 2 Kamu duluan | 1,5 dtk mengangkat jari dulu, lalu dicocokkan | 8×9, 7×7, 6×8, 9×9 |
| 3 Sendiri | 3 dtk tanpa bantuan | 9×6, 8×7, 6×6, 6×7 |

`soal.js` = soal dan jadwal (dipakai gambar dan musik sekaligus; kalau jumlah soal berubah, samakan `DUR` di `film.js`, `cek.cjs` memeriksanya). `mix.py` butuh numpy + scipy. Stiker, tangan (`hands3d`), dan font dibaca dari `hawreirei-style/`.

```
node cek.cjs && python3 mix.py && node render.mjs && sh jadi.sh
```
