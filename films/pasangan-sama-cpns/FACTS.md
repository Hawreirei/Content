# Fakta dan hitungan (diverifikasi dengan Python)

Soal TIU SKD model 1 (pasangan yang sama), No. 35. Konteks pembibitan: jumlah bibit = jumlah petak × bibit per petak.
| Pilihan | Kiri | Kanan | Cek satuan | Cek faktor prima |
|---|---|---|---|---|
| A. 24 × 36 vs 18 × 46 | 864 | 828 | 4 vs 8 → beda | — |
| B. 25 × 38 vs 20 × 46 | 950 | 920 | 0 vs 0 → lolos | 19 hanya di kiri (38 = 2 × 19) → beda |
| C. 32 × 28 vs 28 × 33 | 896 | 924 | 6 vs 4 → beda | — |
| D. 27 × 34 vs 30 × 32 | 918 | 960 | 8 vs 0 → beda | — |
| **E. 26 × 36 vs 24 × 39** | 936 | 936 | 6 vs 6 → lolos | 13 di kedua sisi; coret 13: 2 × 36 = 72 = 24 × 3 → **sama** |

- Satuan yang sama tidak menjamin hasilnya sama (B), jadi cek 1 hanya menyaring dan cek 2 memastikan.
- 26 × 36 = 2³ × 3² × 13 = 24 × 39.
- Bukti grid: dari 26 petak × 36 bibit, ambil 2 petak (72 bibit) lalu bagi ke 24 petak, masing-masing +3 → 24 × 39 = 936.
- Tantangan: A. 21 × 16 = 336 vs 14 × 25 = 350 (satuan 6 vs 0) · **B. 22 × 15 = 330 = 33 × 10** · C. 35 × 12 = 420 vs 28 × 16 = 448 (0 vs 8) · D. 26 × 15 = 390 vs 25 × 16 = 400 (satuan sama 0, tetapi 13 hanya di kiri) → kunci **B**.
