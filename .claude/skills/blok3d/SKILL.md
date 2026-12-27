---
name: blok3d
description: Gunakan saat /blok3d dipanggil, atau saat diminta membuat video cerita animasi bergaya blok (mirip animasi Roblox "In This World" / "Di dunia ini", tapi aset orisinal) dengan host Hawreirei sebagai tokoh utama. Gaya ini dipakai di film "Kue yang Tidak Pernah Habis". Isinya mesin three.js toon dengan figur blok, kota Indonesia berskala nyata, caption per kata, ritme potong sekitar 2 dtk, dan kamera ala seri In This Town, dua bahasa (id/en), serta render 9:16 tahan restart. Pakai juga bila user menyebut "gaya blok", "gaya kue tak habis", "seperti video In This World", premis "Di dunia ini, ...", ingin menganimasikan cerita dari skill in-this-town, atau ingin versi film blok yang lain, walau kata "blok3d" tidak disebut.
---

# blok3d: film cerita 9:16 bergaya figur blok

Saat skill ini dipanggil dengan sebuah premis atau topik, langsung jalankan alur di bawah sampai video jadi. Hasil akhirnya video 1080×1920 30 fps: figur blok plastik berwajah 2D, host Hawreirei berbeskap hitam sebagai narator, kota atau rumah Indonesia berskala nyata yang hidup, garis tinta tipis, warna cerah dengan vibrance, dan caption satu kata per tampilan (kuning #E0FC03 bertepi hitam). Jangan pakai logo, aset, karakter, atau UI Roblox. Figur dan dunianya milik kita sendiri.

`SK` = folder skill ini (yang berisi SKILL.md ini). Di repo Hawreirei/Content lokasinya `.claude/skills/blok3d`. Kalau skill diunggah ke claude.ai, lokasinya folder tempat skill itu dipasang.

## 0. Baca dulu

- `SK/references/STYLE.md`: wajib dibaca sampai habis sebelum menulis apa pun. Di sana ada skala, kamera, caption, mood, dan daftar jebakan yang benar-benar pernah terjadi. Aturan di sana menang atas ringkasan ini.
- `SK/references/format.md`: struktur cerita "In This World" untuk matematika (aturan → dunia → aku → memuncak → twist/menggantung).
- Contoh film penuh 104 detik ada di `SK/assets/example/kue-tak-habis/` (antrean, kerumunan, senja/malam, shot atas, persamaan bertahap).

## 1. Siapkan workspace

```bash
sh $SK/scripts/new_film.sh /tmp/<slug>      # salin template + bangun film.js (demo "berbagi = 1/2", 12,5 dtk)
cd /tmp/<slug> && node render.mjs . --at 0.5,5,9,11   # pastikan mesin jalan: lihat out/sheet.jpg
```

Kebutuhan: Node, Playwright + Chromium, ffmpeg, python3. Di kontainer cloud Claude Code semuanya sudah ada. Kalau `playwright not found`, jalankan `sh toon3d-style/tools/setup.sh` dari repo Hawreirei/Content. Kalau repo tidak ada, pasang dengan `npm i playwright && npx playwright install chromium`. Template membawa three.js, font, dan semua kodenya sendiri, jadi tidak perlu internet saat render.

## 2. Cerita, fakta, naskah

- `TREATMENT.md`: premis "Di dunia ini, …" dengan satu aturan dan satu celah, babak-babak dengan detiknya, daftar set dan mood, tokoh (host = "aku", teman bernama, figur otoritas). Durasi cerita penuh minimal 90 detik kecuali user minta short.
- `FACTS.md`: setiap angka dihitung dengan Python. Tulis juga format angka per bahasa.
- Kalimat VO, satu per baris, di `vo/el/lines.txt` (dan `lines_en.txt` untuk Inggris). Angka di VO ditulis dengan huruf.
- Kalau ceritanya untuk seri "In This Town" ("Di kota ini…"), susun ceritanya dengan skill `in-this-town` (enam babaknya terkunci, menu fungsi, `KOMBINASI.md`), lalu animasikan dengan alur blok3d ini. Struktur `format.md` hanya untuk film "Di dunia ini…" seperti Kue.
- Di kedua seri, narator dan tokoh utamanya host Hawreirei ("aku"). Di seri In This Town, host adalah warga kota itu, dengan satu sahabat bernama.
- Caption, ritme potong, roll kamera, dan warna per babak mengikuti aturan in-this-town di kedua seri. Rinciannya ada di STYLE.md §5–§6.
- Kalau user sudah memberi naskah atau ingin ending menggantung, ikuti. Jangan menambah ajakan komentar atau pertanyaan lanjutan.

## 3. Tulis film

Film dirakit dari potongan: `film.js = src/lang_<L>.js + src/head.js + src/kit.js [+ props tambahan] + src/scene.js` (`sh make.sh id|en`). Satu ES module; `import` diangkat otomatis.

- **`src/head.js`, ceritanya:**
  - `LINES = { id: [...], en: [...] }` berisi `[t0, t1, 'frasa | frasa | frasa']`. Layar menampilkan satu kata per tampilan; kartu frasa ` | ` dipakai untuk SRT, jadi setiap kartu harus satu frasa utuh.
  - Target kecepatan: Indonesia sekitar 2,3–2,5 kata/dtk, Inggris sekitar 2,7. `captions.mjs` melaporkannya.
  - `TX` untuk tulisan di dalam adegan per bahasa.
  - Jam cerita (`T_*`), `SHOTS` (set + mood per waktu, satu warna dominan per babak), dan `CAM` (kunci kamera, `cut: true` untuk shot baru, `roll` dalam radian hanya di babak krisis).
  - Potong sekitar tiap 2 dtk, 2–3 frame sebelum kata kunci: `{ t: cutAt('1/2'), …, cut: true }`.
  - Bahasa Inggris ditulis ulang sebagai frasa Inggris yang wajar, bukan dipotong dari terjemahan.
- **`src/scene.js`, dunianya:**
  - `build()` membuat set di titik asal yang berjauhan. Untuk kota pakai `street` + `traffic` + kehidupan; untuk ruangan pakai `plankFloor` + dinding + `roomDressing` + lampu.
  - Figur: `blockFigure({host:true,hair:'host'})` untuk host, `npc(seed,{...})` untuk yang lain.
  - Lalu `bake(set)`, dan `frame(t)` menggerakkan pose (`poseBlock`), wajah (`setFace` + `exprAt`), benda, label (`showLabel`), dan `LIFE`.
- **`src/kit.js`:** perlengkapan kota dan ruangan (daftar lengkap di STYLE.md §4/§12). Tambah fungsi baru di sana atau di file props baru (lihat `example/kue-tak-habis/cake.js`), jangan didefinisikan dua kali.
- **Tetap:** `engine.js`, `blok.js`, `render.mjs`, `index.html`. Ubah hanya kalau memang perlu, misalnya menambah mood atau pose, lalu catat di TREATMENT.

## 4. Cek sebelum render penuh

```bash
node render.mjs . --at 0.5,4,8,15,30,45,60,75,90,100   # 8–10 still, satu per shot → out/sheet.jpg
node $SK/scripts/captions.mjs . --srt out/<slug>.srt   # wajib "0 to fix": tidak ada kata yang terlalu lebar atau terlalu cepat
```

Lihat sheet-nya sendiri (crop kalau perlu). Periksa:
- Wajah terlihat, bukan belakang kepala.
- Tidak ada kamera di dalam kepala.
- Label tidak menutupi wajah dan tidak terpotong tepi.
- Ada ruang napas di sekitar subjek.
- Set lain tidak ikut terlihat.
- Frame 0 sudah menampilkan host dan aturannya.
- Rata-rata shot sekitar 2 dtk (`grep -c 'cut: true'` dibanding durasi), sekitar separuhnya lebar.
- Tulisan di dalam gambar tidak masuk pita caption (y sekitar 1330–1470).

Perbaiki dulu, baru render.

## 5. Render dan QC

```bash
bash $SK/scripts/render_chunks.sh . out/<slug>.mp4 30 13     # di latar (run_in_background); ±0,8 dtk/frame
ffmpeg -i out/<slug>.mp4 -vf "fps=1,scale=150:-1,tile=16x7" -frames:v 1 out/contact.jpg
```

Render per potongan 13 detik. Kalau kontainer restart, jalankan perintah yang sama lagi; potongan yang sudah jadi dilewati. Jangan menunggu dengan sleep: kerjakan VO, SRT, dan TREATMENT sambil render berjalan. Contact sheet 1 frame per detik dipakai untuk memeriksa seluruh film sebelum dikirim.

Versi bahasa lain: `sh make.sh en`, cek captions, lalu render ke file lain.

## 6. Kirim dan simpan

- SendUserFile: video bisu + `.srt` (satu cue per kartu) + `lines.txt` untuk VO. Kalau ada alat audio rumah (`hawreirei-style/STYLE.md` §6–8 di repo), narasi dan mix mengikuti itu. Kalau tidak, kirim draf bisu dulu.
- Simpan sumber ke repo `films/<slug>/`: `src/` atau film.js, TREATMENT.md, FACTS.md, lines, srt. Jangan simpan mp4, png, atau frames. Commit dan push ke branch kerja sesi; push ke `main` hanya kalau user mengizinkan.
- Revisi berikutnya: simpan salinan versi lama (`head_v2.js` …) di scratchpad, catat perubahan per versi di TREATMENT.md, dan kirim video baru dengan nama `-v2`, `-v3`.
