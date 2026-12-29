# Library konten Instagram

Katalog dan analisis reel @hawreirei. Versi yang enak dibaca di ponsel ada di halaman "Library konten Instagram" di claude.ai; sumbernya di `web/`.

| Berkas | Isi |
|---|---|
| `KATALOG.md` | 21 reel: tayangan, durasi, detik jawaban, kunci tantangan, catatan per video |
| `PANDUAN.md` | Cara Instagram menilai reel, delapan perbaikan, jadwal harian dan ujinya, cetakan naskah, bank ide |
| `data/catatan.json` | Tayangan dan catatan per video (disunting tangan) |
| `data/panduan.json` | Isi panduan (disunting tangan) |
| `data/layar-pertama.json` | Jumlah kata dan durasi dari render frame pertama |
| `data/konten.json` | Hasil bangunan, jangan disunting |
| `web/` | Halaman library: `index.html`, `konten.json`, gambar kartu pembuka |
| `alat/bangun.py` | Menghitung ulang semuanya |
| `alat/tarik_insight.py` | Menarik Insights lewat API resmi (hanya membaca) |
| `alat/unggah.py` | Mengunggah satu reel dalam dua langkah: `siapkan`, lalu `tayangkan` setelah kreator setuju. Tidak dipakai sejak 28 Desember 2026: dua video yang diunggah lewat sini tertahan dan penyebabnya belum pasti, jadi unggah manual dari aplikasi dulu |
| `rekam-28-31-desember.md` | Empat naskah untuk satu kali rekam |
| `web/insight.json`, `data/insight/` | Hasil tarikan, tidak masuk repo (lihat di bawah) |

## Temuan per 26 Desember 2026

- Trik 2 Detik membawa 88% tayangan: 371 ribu dari 422 ribu, dari 7 di antara 21 video. Median 24.600, dibanding 2.966 untuk soal & konsep dan 2.458 untuk TIU CPNS.
- Tidak satu pun dari 14 video lain melewati 7.300 tayangan. Formatnya juga bukan jaminan: 47 × 53 berhenti di 4.595.
- Enam unggahan terakhir semuanya CPNS. Tiga yang terbaru baru berumur 12, 33, dan 59 jam saat dicatat, jadi belum adil dibandingkan.
- Tidak ada naskah yang mengajak penonton mengirim video ke teman.

## Batas data

- Tayangan dan waktu tayang diambil dari API resmi Instagram. Katalog memuat 21 reel yang naskahnya ada di repo; postingan lain hanya muncul di tab Insights.
- **Repo ini publik, jadi angka Insights tidak disimpan di sini.** Jangkauan, waktu tonton, kiriman, simpanan, dan data penonton hanya ada di halaman library yang privat. Tanpa `web/insight.json`, tab Insights tersembunyi.
- Pengikut baru per reel tidak disediakan API.
- Hubungan durasi dan kecepatan jawaban dengan tayangan di dalam Trik 2 Detik lemah (n = 7).

## Memperbarui

1. Ubah `tayang` di `data/catatan.json`, atau tambahkan entri baru di urutan paling atas dengan `slug` = nama folder di `films/`. Video jadwal harian dicatat terpisah di bagian `uji` pada `data/catatan.json` (slug, judul, kelompok, kode, terbit, durasi) dan hanya butuh gambar `web/img/<slug>.jpg`. Angkanya tersimpan di halaman sebagai `angka/baru-<slug>` dan tidak ikut nilai tengah kelompok.
2. Untuk video baru di `konten`, tambahkan jumlah kata di layar pertama ke `data/layar-pertama.json` dan gambar `web/img/<slug>.jpg` (420 × 560, potongan 3:4 dari frame pertama).
3. Jalankan `python3 library-instagram/alat/bangun.py`.

Untuk menarik Insights, jalankan sesi di environment "Content", yang menyimpan token untuk `graph.facebook.com` sebagai network secret, lalu:

1. Isi `kode` (bagian akhir tautan reel) dan `terbit` untuk video baru di `data/catatan.json`.
2. Ambil `insight.json` terakhir dari halaman library ke `web/`, supaya temuan yang ditulis tangan ikut terbawa.
3. Jalankan `python3 library-instagram/alat/tarik_insight.py`, perbarui bagian `temuan` di `web/insight.json`, lalu perbarui halamannya.

Angka Insights yang dicatat lewat halaman tersimpan di halaman itu, bukan di repo.
