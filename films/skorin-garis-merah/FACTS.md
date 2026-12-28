# Angka (dihitung ulang dengan Python)

- **Rumus 1.** 2027² = 4.108.729; 2026 × 2028 = 4.108.728; selisih **1** = 1². Umum: a² − (a − k)(a + k) = k². Semua hitungan panjang di meja juga benar, termasuk hasil per barisnya (14189, 40540, 4054000, …).
- **Rumus 2.** 36% × 25 = 25% × 36 = ¼ × 36 = **9**. Umum: a% dari b = b% dari a.
- **Rumus 3.** 6 × 12 ÷ (6 + 12) = 72 ÷ 18 = **4 jam**. Cek: dalam 4 jam Ani menyelesaikan 4/6, Budi 4/12, jumlahnya 1. Syarat: keduanya bekerja serentak dengan kecepatan tetap.
- **Rumus 4.** 100 × 1,3 × 0,7 = 91, turun **9%** = 30² ÷ 100. Umum: naik x% lalu turun x% (atau sebaliknya) = turun x²/100 persen.
- **198** = 4 rumus di film + 194 kartu = 11 × 18 kartu di layar.

# Klaim produk (semuanya dari materi carousel yang dikirim)

198 rumus dan aturan · 35 soal + pembahasan · PDF, siap dicetak · Rp10.500

**"disusun dari kisi-kisi SKD"** (permintaan pemilik produk, menggantikan kalimat penafian). Dasarnya: judul bagian di halaman "Peta rumus" (berhitung, deret, perbandingan kuantitatif, soal cerita, verbal) dan bagian figural di halaman soal sama dengan pembagian materi TIU di kisi-kisi SKD.
- Jangan ditulis "soal resmi", "bocoran", atau "dari BKN": kisi-kisi hanya memuat daftar materi, bukan rumus atau soal.
- Jangan menyebut tahun sebelum isinya dicek. Menurut beberapa situs persiapan CPNS, kisi-kisi 2026 (KepmenPANRB 674/2026) mengganti analogi kata dengan **penalaran induktif** dan ketidaksamaan gambar dengan **penalaran matriks**. Dokumen aslinya belum saya baca, dan kedua materi itu tidak terlihat di halaman carousel.

# Catatan kejujuran

- `rumus198.js` berisi 194 fakta matematika yang benar dan tidak berulang, tetapi itu **ilustrasi**, bukan salinan isi PDF. Fungsinya menunjukkan jumlahnya.
- `assets/peta.png`, `soal.png`, `bahas.png` dipotong dari carousel. Sampul di `skorin.js` digambar ulang dari poster.
- Kalau harga atau jumlah isinya berubah: ubah di `sJual`, `sLatihan`, dan `sMundur` (`film.js`), lalu render ulang.
