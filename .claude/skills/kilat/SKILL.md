---
name: kilat
description: Gunakan saat /kilat dipanggil, atau saat user memberi beberapa klip video pendek (boleh dicampur foto) dan minta diedit jadi reel/TikTok dengan gaya "Kilat", "seperti reel cinev3sh", "kisi 3x3", "potongan negatif", atau "edit cinematic di ketukan": layar menyala petak demi petak, benda adegan berikut muncul satu per satu sementara latar kehilangan warna, zoom-blur mengitari benda yang sama di dua klip, sapuan kamera, huruf papan nama menyala bergantian, lajur negatif, lalu mengecil dan berputar mulus. Dari klip mentah sampai video jadi, memakai folder kilat-style/ di repo Hawreirei/Content. Untuk foto orang/photobooth pakai skill masking.
---

# Kilat: klip → video

Saat user memberi klip, LANGSUNG kerjakan sampai video jadi. Putuskan sendiri urutan, jangkar, dan warna; sebutkan pilihannya di akhir. Tanya hanya kalau bahannya kurang dari 3 klip/foto.

`R=$(git rev-parse --show-toplevel)`; mesin di `$R/kilat-style`. Kalau repo belum ada, tambahkan `Hawreirei/Content` lalu clone. **Baca `$R/kilat-style/STYLE.md` dulu**, dan pakai `kilat-style/template/contoh/edit.json` sebagai contoh lengkap. Repo ini publik: klip dan video tidak pernah di-commit (sudah di `.gitignore` selama proyeknya di `edits/<slug>`).

User belum punya bahan? Beri daftar rekam dari STYLE.md bagian 5, atau tunjukkan contoh dengan `tools/contoh.sh`.

## 1. Siapkan

```bash
sh $R/kilat-style/tools/setup.sh                                  # sekali per mesin
sh $R/kilat-style/tools/new_edit.sh $R/edits/<slug> <3-6 klip>    # draf + out/klip.jpg
```

Lihat `out/klip.jpg` (kisi 0..1) dan baca laporan kameranya. Lebih dari 6 klip: pilih 6 terbaik sendiri.

## 2. Rancang

`edit.json` draf hanya kerangka, **bukan hasil**. Untuk tiap klip catat: tulisan, rambu, lampu, jendela, siluet, langit, pohon/tiang di depan, dan apa yang bergerak. Lalu putuskan berurutan:

1. **Jangkar**: benda sejenis di dua klip (lampu, jam, bulan, logo, roda, cangkir). Ini menentukan klip mana yang bersebelahan. Tidak ada? Buang jurus `anchor`, jangan dipaksakan.
2. **Pembuka**: siluet atau benda paling jelas di petak tengah layar; geser dengan `crop`.
3. **Bangun**: klip dengan rambu/tulisan terbanyak. 4–7 benda, dari kecil ke besar, tiap ¼ ketukan.
4. **Kupas**: klip lama harus punya langit di atas dan pohon/tiang di pinggir.
5. **Urutan menyala**: tulisan → `split`; jendela → `masks`. Satu `fx` per adegan.
6. Klip bersebelahan beda waktu dan warna; sisakan 2 ketukan diam sesudah setiap rentetan.

Tulis ulang masker dan `scenes`. Benda bertepi lurus: `poly`. Benda lain: `sam`. Huruf: `luma`/`color` di dalam `box`. Lampu kota: `spots`.

## 3. Render dan periksa

```bash
python3 $R/kilat-style/engine/render.py <proyek> --masks           # semua masker benar dulu
python3 $R/kilat-style/engine/render.py <proyek> --sheet --draft   # satu still per kejadian
python3 $R/kilat-style/engine/render.py <proyek> --around 11       # tiap jangkar dan sapuan, frame demi frame
python3 $R/kilat-style/engine/render.py <proyek>                   # video penuh; jalankan di latar belakang
```

- [ ] Petak pertama langsung terbaca sebagai sesuatu.
- [ ] Tiap benda `build` terbaca dalam sekali lihat di atas latar lama; tepinya bersih.
- [ ] Benda jangkar tidak bergeser dan tidak berubah ukuran di kedua sisi potongan.
- [ ] Huruf menyala urut kiri ke kanan, satu huruf sekali nyala.
- [ ] Ada bagian diam ≥ 2 ketukan sesudah tiap rentetan.
- [ ] Frame terakhir = frame 0.
- [ ] Orang di rekaman tetap wajar: hanya warna dan potongan yang berubah.

## 4. Lagu dan kirim

- Lagu dari user: `python3 $R/masking-style/tools/beats.py <proyek> lagu.mp3 --start <dtk>` sebelum render (mengisi `bpm`).
- Lagu dari pustaka Instagram/TikTok: `"music": null` dan `bpm` lagu itu; beri tahu user detik mulai lagunya harus di ketukan kuat.
- Tanpa permintaan: `"music": "auto"`.

Kirim `out/video.mp4`, sebutkan urutan klip, jangkarnya, dan musiknya.
