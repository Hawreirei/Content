# Senam Jari!

Cara hitung ditunjukkan sekali, pemanasan sekali, lalu senam jari: atas perkaliannya, bawah tangannya, penonton menirukan sampai jarinya terbiasa. Gaya Hawreirei, 65 dtk, 9:16, 24 fps, loop, musik saja.

Tangan kiri = angka pertama − 5, tangan kanan = angka kedua − 5 (6 × 7 → 1 jari dan 2 jari).

| Babak | Gerakan | Tempo |
|---|---|---|
| Begini caranya (7 × 8) | 1 | semua langkah: jari berdiri dijumlah → puluhan, jari terlipat dikali → satuan; 8 dtk |
| Pemanasan (6 × 7) | 1 | penonton mengangkat jari duluan, lalu langkahnya; 8 dtk |
| "Sudah bisa?" | | kartu tanya, 1 dtk |
| 1 Ayo ikuti | 4 | kiri, kanan, jawaban; 2 dtk |
| 2 Barengan | 3 | dua tangan sekaligus; 2 dtk |
| 3 Kamu duluan | 3 | 1 dtk menebak, lalu tangan muncul |
| 4 Cepat | 10 | 1 dtk |
| 5 Ngebut | 10 | 0,5 dtk |

Contoh, pemanasan, dan kelima babak bersama-sama memuat semua 25 pasangan 6–10. `soal.js` = soal dan jadwal, dipakai gambar dan musik sekaligus (`cek.cjs` memeriksa jari, pasangan, dan `DUR`). `mix.py` butuh numpy + scipy. Stiker, tangan, dan font dibaca dari `hawreirei-style/`.

```
node cek.cjs && python3 mix.py && node render.mjs && sh jadi.sh
```
