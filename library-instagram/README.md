# Library konten Instagram

Katalog dan analisis reel @hawreirei. Versi yang enak dibaca di ponsel ada di halaman "Library konten Instagram" di claude.ai; sumbernya di `web/`.

| Berkas | Isi |
|---|---|
| `KATALOG.md` | 21 reel: tayangan, durasi, detik jawaban, kunci tantangan, catatan per video |
| `PANDUAN.md` | Cara Instagram menilai reel, delapan perbaikan, jadwal uji, cetakan naskah, bank ide |
| `data/catatan.json` | Tayangan dan catatan per video (disunting tangan) |
| `data/panduan.json` | Isi panduan (disunting tangan) |
| `data/layar-pertama.json` | Jumlah kata dan durasi dari render frame pertama |
| `data/konten.json` | Hasil bangunan, jangan disunting |
| `web/` | Halaman library: `index.html`, `konten.json`, gambar kartu pembuka |
| `alat/bangun.py` | Menghitung ulang semuanya |

## Temuan per 26 Desember 2026

- Trik 2 Detik membawa 88% tayangan: 371 ribu dari 422 ribu, dari 7 di antara 21 video. Median 24.600, dibanding 2.966 untuk soal & konsep dan 2.458 untuk TIU CPNS.
- Tidak satu pun dari 14 video lain melewati 7.300 tayangan. Formatnya juga bukan jaminan: 47 × 53 berhenti di 4.595.
- Enam unggahan terakhir semuanya CPNS. Tiga yang terbaru berumur paling lama 16, 31, dan 57 jam saat dicatat, jadi belum adil dibandingkan.
- Tidak ada naskah yang mengajak penonton mengirim video ke teman.

## Batas data

- Tayangan berasal dari dua tangkapan layar profil. Waktu tonton, kiriman, simpanan, dan pengikut baru belum ada.
- Profil mencatat 34 postingan (26 Desember 2026); yang masuk katalog 21 reel. Reel "Keliling Bumi", carousel lama, dan postingan lain yang angkanya tidak terlihat di tangkapan layar belum masuk.
- Halaman publik Instagram tidak menampilkan tayangan per reel tanpa login. Data lengkapnya perlu API resmi dengan token pemilik akun.
- Umur video dihitung dari commit sinkronisasi suara, jadi hanya batas atas.
- Hubungan durasi dan kecepatan jawaban dengan tayangan di dalam Trik 2 Detik lemah (Spearman −0,21 dan −0,39, n = 7).

## Memperbarui

1. Ubah `tayang` di `data/catatan.json`, atau tambahkan entri baru di urutan paling atas dengan `slug` = nama folder di `films/`.
2. Untuk video baru, tambahkan jumlah kata di layar pertama ke `data/layar-pertama.json` dan gambar `web/img/<slug>.jpg` (420 × 560, potongan 3:4 dari frame pertama).
3. Jalankan `python3 library-instagram/alat/bangun.py`.

Angka Insights yang dicatat lewat halaman tersimpan di halaman itu, bukan di repo.
