---
name: vlog
description: Gunakan saat /vlog dipanggil, atau saat user memberi beberapa klip video keseharian/jalan-jalan dan minta diedit seperti gaya "Vlog Masking" / "day in my life" / "Domain Expansion": bingkai jari jadi portal, kata kota muncul di belakang orang berjalan, piring dan gelas masuk duluan lalu latarnya menyusul, dunia lain di belakang badan, belanjaan jatuh ke tas, stop motion makanan habis, mundur dari layar laptop, HUD jam di tengah layar. Dari klip mentah HP sampai video jadi, memakai folder vlog-style/ di repo Hawreirei/Content.
---

# Vlog Masking: klip → video

`R=$(git rev-parse --show-toplevel)/vlog-style`. **Baca `$R/STYLE.md` dulu.** Repo ini publik: klip dan render tidak pernah di-commit (sudah di `.gitignore`), jadi taruh proyek di `edits/<slug>`.

Belum ada klip? Beri daftar syuting (STYLE.md bagian 3), sesuaikan dengan harinya user, jangan lebih dari 12 klip. Ada klip? LANGSUNG kerjakan sampai video jadi; kata, jam, dan urutan diputuskan sendiri dan disebutkan di akhir. Tanya hanya kalau klipnya kurang dari 5.

## 1. Siapkan

```bash
sh $R/tools/setup.sh
python3 $R/tools/siap.py $R/../edits/<slug> <klip dan foto...>
```

Lihat `out/klip.jpg`. Untuk tiap klip catat: perannya di resep, detik terbaiknya (`mulai`), dan benda yang bisa dipotong. Dugaan peran di lembar itu hanya petunjuk.

## 2. Susun

Salin adegan dari `$R/template/film.json` ke `film.json` proyek; buang yang klipnya tidak ada, jangan memaksakan klip ke trik yang tidak cocok. Minimal: 1 pembuka, `kata` berjalan, 4 trik `masuk` berbeda, penutup. **Trik yang sama tidak dua kali berturut-turut.** Tidak ada klip tangan → pembukanya `judul` di belakang orang + `kilat`, lalu `zoom` atau potong.

**Klipnya seadanya (genggam, tanpa klip khusus)?** Jangan minta syuting ulang dulu: baca "Kalau rekamannya seadanya" di STYLE.md, mulai dari `$R/template/jajan.json` (kebanyakan video) atau `$R/template/trip.json` (kebanyakan foto, perjalanan), dan cari pengganti tiap trik di klip yang ada.

**Bahannya di Google Drive?** Konektornya hanya mengunduh berkas di bawah 10 MB. Kerjakan dulu dengan yang bisa diambil, lalu sebutkan berkas yang tidak terambil dan minta dilampirkan di chat.

- `judul`: 1–2 kata yang diucapkan atau maksud videonya. `kata`: nama kota/tempat, 4–7 huruf.
- HUD: jam naik terus sepanjang video dan masuk akal dengan cahayanya; kegiatan 1–3 kata.
- Klip `kata`: sambungkan posisi orang. Akhir klip 1 di x = 0,25 berarti `mulai` klip 2 saat orangnya di x ≈ 0,25.
- `turun` = jumlah `lama` semua adegan sebelum HUD pertama.

```bash
python3 $R/engine/vlog.py <proyek> --kisi sarapan,taman,laptop   # baca koordinat masker dan layar
python3 $R/engine/vlog.py <proyek> --masker                      # semua masker harus benar sebelum lanjut
python3 $R/engine/vlog.py <proyek> --lembar                      # 3 still per adegan
python3 $R/engine/vlog.py <proyek> --at 4.8,13.5                 # tepi potongan di ukuran penuh
python3 $R/engine/vlog.py <proyek>                               # video
python3 $R/engine/vlog.py <proyek> --hanya 0,14-17               # sesudah perbaikan: adegan yang berubah saja
```

Lagu dari user: `python3 $R/../masking-style/tools/beats.py <proyek> lagu.mp3 --start <dtk>` sebelum render.

## 3. Periksa sebelum mengirim

- [ ] Portal menempel di ujung jari dari garis tipis sampai terbuka; tidak ada lompatan.
- [ ] Huruf `kata` tersingkap tepat di belakang badan, dan lengkap di adegan terakhirnya.
- [ ] Benda `masuk` tidak bergeser saat latarnya menyusul; tidak ada celah antar lapisan.
- [ ] Tidak ada sisa latar lama di tepi orang pada `panel` dan `orang`.
- [ ] HUD terbaca di semua adegan, jamnya berurutan, dan tidak menutupi wajah.
- [ ] Lihat frame-frame di sekitar tiap transisi (tiap 2 frame), bukan hanya `--lembar`.
- [ ] Kode QR, nomor telepon, pelat nomor, dan wajah orang lewat tidak jadi pusat perhatian; geser `crop`/`mulai` atau sebutkan ke user.
- [ ] Orangnya tetap wajar: jangan mengubah wajah, tubuh, atau pakaian. Latar pengganti di `panel`/`orang` memakai tempat dari klip user sendiri.

Kirim `out/video.mp4`, sebutkan trik yang dipakai, klip yang tidak terpakai, dan satu klip tambahan yang paling menaikkan hasilnya.
