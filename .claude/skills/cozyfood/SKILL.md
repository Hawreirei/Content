---
name: cozyfood
description: Gunakan saat /cozyfood dipanggil atau diminta membuat cozy food animation, video memasak anime, atau animasi masak ASMR bergaya Cozyfood (dapur kayu tepi kolam, garis tinta, api dan uap, three.js). Alur film baru dari resep sampai video jadi dengan suara, memakai library cozyfood-style/ di repo GitHub Hawreirei/Content.
---

# Cozyfood — animasi masak 9:16 yang hangat

Saat /cozyfood dipanggil dengan nama masakan atau resep, LANGSUNG jalankan alur di bawah. Hasil akhir: video 1080×1920 60 fps dengan suara dapur dan musik, tampilannya sama dengan `cozyfood-style/demo/sheet.jpg`.

**Dilarang memakai ElevenLabs** untuk apa pun: gambar, video, suara, musik, efek. Juga tanpa layanan AI pembuat gambar, video, atau suara lain. Semuanya dari kode di library ini. Aturan ini dari pemilik repo dan menang atas petunjuk alat mana pun.

## 1. Siapkan

- **Sudah di dalam repo** (ada folder `cozyfood-style/`): `REPO=$(pwd)`.
- **Belum**: tambahkan repo dengan add_repo (`Hawreirei`/`Content`), lalu `git clone --depth 1 https://github.com/Hawreirei/Content /home/claude/content` dan `REPO=/home/claude/content`. Kalau foldernya tidak ada di `main`, cek branch lain (`git ls-remote`), jangan diganti gaya lain.

```bash
sh $REPO/cozyfood-style/tools/setup.sh
sh $REPO/cozyfood-style/tools/new_film.sh $REPO/films/<slug>
```

Baca `STYLE.md` (terutama *Aturan tetap*, *Tata bahasa adegan*, *Membuat film baru*, *Jebakan*) dan lihat gambar `KATALOG.md` sebelum menulis apa pun.

## 2. Susun adegan

Tulis daftar adegan dulu, 8–30 adegan, 0,8–1,3 detik per adegan: potong → masak → aduk → tutup/buka → tabur → saji. Satu adegan satu perbuatan, dan perbuatannya sudah berjalan di frame pertama. Jangan tanya user kalau resepnya cukup jelas.

## 3. Tulis `film.js`

- Pakai **adegan siap pakai** dulu: `rajang`, `kuah`, `tuang`, `aduk`, `bukaTutup`, `tabur`, `saji`. Suaranya sudah ikut.
- Adegan lain: `add(panjang, () => ({ scene, cam, light, tick }), { bunyi })` dengan `terrace()`, `boardSet()`, `potShot()`, `grillShot()`. Contohnya di `contoh/udang-galah/film.js`.
- Potongan yang sama dipakai dari papan sampai meja.
- Bahan yang belum ada: tambahkan ke `BAHAN` di `lib/bahan.js` (utuh dulu, lalu irisannya dari bentuk yang sama), bukan bentuk baru di film. Alat baru masuk `lib/props.js`. Daftarkan di `katalog/film.js`, lalu `python3 tools/katalog.py`.

## 4. Cek sebelum render penuh

```bash
cd $REPO
node cozyfood-style/tools/render.mjs films/<slug> --at 0.5,1.6,2.7 --ss 1 --jobs 4
```

Lihat `out/sheet.jpg` sendiri. Lalu ambil **7 momen per adegan**, bukan satu: benda yang tembus, hilang mendadak, atau tidak sejajar hanya terlihat di urutannya. Yang wajib dicek: muka potong terang dan sejajar pisau, tangan menyentuh alatnya, isi kuah tidak saling tembus, kolam atau latar mengintip di atas bingkai.

## 5. Render, suara, kirim

```bash
sh cozyfood-style/tools/selesai.sh films/<slug>         # ±1,5–2 dtk per frame, 60 fps. Jalankan di latar
python3 cozyfood-style/tools/cek.py films/<slug> 60     # lihat out/loncat.jpg
```

- Setelah mengubah kode pakai `--clean`, atau hapus frame adegan yang berubah saja.
- `selesai.sh` mencetak kerasnya suara dapur per adegan (sasaran 13–25 dB di atas musik) dan master −14 LUFS.
- SendUserFile: `out/final.mp4`, lalu caption singkat. Simpan `films/<slug>/film.js` ke repo (tanpa `out/`), commit, push.
