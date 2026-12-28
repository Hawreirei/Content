# Angka (dihitung ulang dengan Python)

- **Rumus 1.** 2027² = 4.108.729; 2026 × 2028 = 4.108.728; selisih **1** = 1². Umum: a² − (a − k)(a + k) = k². Semua hitungan panjang di meja juga benar, termasuk hasil per barisnya (14189, 40540, 4054000, …).
- **Rumus 2.** 36% × 25 = 25% × 36 = ¼ × 36 = **9**. Umum: a% dari b = b% dari a.
- **Rumus 3.** 6 × 12 ÷ (6 + 12) = 72 ÷ 18 = **4 jam**. Cek: dalam 4 jam Ani menyelesaikan 4/6, Budi 4/12, jumlahnya 1. Syarat: keduanya bekerja serentak dengan kecepatan tetap.
- **Rumus 4.** 100 × 1,3 × 0,7 = 91, turun **9%** = 30² ÷ 100. Umum: naik x% lalu turun x% (atau sebaliknya) = turun x²/100 persen.
- **198** = 4 rumus di film + 194 kartu = 11 × 18 kartu di layar.

# Klaim produk (dari carousel, dicek ke PDF aslinya)

198 rumus dan aturan · 35 soal + pembahasan · PDF, siap dicetak · Rp10.500

**"sesuai kisi-kisi SKD 2026"** (menggantikan kalimat penafian, permintaan pemilik produk). Sudah dicek ke PDF aslinya:

| Materi TIU 2026 | Rumus | Soal bonus |
|---|---|---|
| Verbal: silogisme, penalaran induktif, penalaran analitis | hal. 10 | 1–3, 4–6, 7–9 |
| Numerik: berhitung, deret, perbandingan kuantitatif, soal cerita | hal. 3–8 | 10–13, 14–17, 18–21, 22–24 |
| Figural: analogi gambar, deret gambar (serial), matriks | hal. 11 | 25–28, 29–32, 33–35 |

- Daftar materi 2026 diambil dari beberapa situs persiapan CPNS yang mengutip KepmenPANRB 674/2026; dokumen resminya belum terbaca dari sini.
- Halaman 9 (jarak dan bangun) adalah pelengkap di luar kisi-kisi, dan PDF-nya sendiri menuliskan itu.
- Jangan ditulis "soal resmi", "bocoran", atau "dari BKN". Kalimat penafian tetap ada di halaman terakhir PDF.
- **198:** dihitung per baris rumus atau aturan di hal. 3–11, isinya lebih dari 198, jadi angkanya aman. Sampul PDF menulis "190+".
- Letak empat rumus film di PDF: rumus 1 dan 2 di hal. 4, rumus 3 di hal. 8, rumus 4 di hal. 7.

# Catatan kejujuran

- Di video, 194 kartu ditulis ulang dari isi PDF (`isi-pdf.js`), dan sampul serta halamannya diambil langsung dari PDF (`assets/pdf/`). Keduanya **tidak di-commit**: repo ini publik, sedangkan PDF-nya berbayar.
- Tanpa kedua berkas itu film tetap bisa dirender memakai cadangan: `rumus198.js` (194 fakta matematika umum, bukan isi PDF) dan potongan carousel di `assets/`.
- Membuat ulang halamannya: `pdftoppm -f 1 -l 1 -singlefile -scale-to-x 1290 -scale-to-y -1 -png <pdf> assets/pdf/sampul`, lalu hal. 2 → `peta` (2000), hal. 14 → `soal` (1500), hal. 17 → `bahas` (1400).
- Kalau harga atau jumlah isinya berubah: ubah di `sJual`, `sLatihan`, dan `sMundur` (`film.js`), lalu render ulang.
