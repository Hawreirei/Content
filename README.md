# Hawreirei — Content

Aset dan mesin video matematika 9:16 channel **Hawreirei**.

## `hawreirei-style/` — gaya rumah (terkunci)

| Path | Isi |
|---|---|
| `STYLE.md` | Spesifikasi gaya: dunia kertas berpetak tanpa panel, host stiker, watermark, struktur cerita, audio, alur VO, jebakan |
| `template/` | Film contoh yang bisa langsung dirender (KPK "Ani & Budi ke perpustakaan"): mesin Canvas 2D, stiker host, font, mix |
| `tools/new_film.sh` | Salin template untuk film baru; argumen kedua memilih mode (`cpns-sketch`). `mix_silent.py` untuk draf bisu, `mix.py` untuk versi bersuara |
| `tools/voice_prep.py` | mp3 narasi → `full.wav` 48 kHz + `env.json` |
| `tools/check_sync.py` | Verifikasi posisi suara di mix (harus +0,300 dtk) |
| `tools/cut_stickers.py` | Potong sheet stiker baru menjadi sprite PNG |
| `refs/` | Sheet stiker sumber |
| `examples/` | Naskah dan subtitle film yang sudah jadi |
| `modes/cpns-sketch/` | **Mode CPNS** (Tablet Sketch Explainer): `MODE.md` + template (`engine.js`, `index.html`, `mix.py`, font Caveat). Contoh: `films/pasangan-sama-cpns` |

## `toon3d-style/` — gaya Toon 3D (v3, terkunci)

Diorama 3D kartun bergaya lukisan (three.js): ruang gelap berlampu hangat, garis tinta tangan, butir film, kamera rendah, host 3D, caption tanpa kotak.

| Path | Isi |
|---|---|
| `STYLE.md` | Spesifikasi gaya: tampilan, suasana, host 3D, tata letak, tipografi, target ukur, jebakan, riwayat versi |
| `template/` | Film demo "Lupa 7 × 8?" yang bisa langsung dirender: `engine.js`, `props.js`, `film.js`, `index.html`, `render.mjs`, three.js, font |
| `tools/new_film.sh` | Salin template untuk film baru |
| `tools/measure.py` | Ukur render terhadap target gaya (terang, area gelap, saturasi, hangat) |
| `tools/setup.sh` | Siapkan mesin untuk render (Playwright + Chromium, ffmpeg, numpy/Pillow) |
| `skill/toon3d.zip` | Skill `/toon3d` untuk diunggah ke akun claude.ai (chat dan Cowork) |
| `tools/blender/host.py` | Skrip Blender (`bpy`) yang membangun host 3D → `template/assets/host.glb` |
| `demo/sheet.jpg` | Still demo dari kedua set |
| `notes/referensi.md` | Bedah dua Shorts referensi yang jadi dasar tata bahasa visualnya |

```
sh /home/claude/content/toon3d-style/tools/new_film.sh /home/claude/<judul>
```

Render Toon 3D hanya butuh Node + Playwright (Chromium) + ffmpeg (`tools/setup.sh` memasangnya); audio memakai alat gaya rumah. Skill `/toon3d` memandu alur film baru: di Claude Code terbaca otomatis dari `.claude/skills/toon3d/`; untuk chat claude.ai/Cowork unggah `toon3d-style/skill/toon3d.zip` di Settings → Capabilities → Skills.

## `masking-style/` — gaya Masking Beat (foto → video)

Beberapa foto jadi satu video 9:16 yang berputar mulus. Foto tempat/benda: benda dari foto berikutnya muncul keras di ketukan, jendela dan layar jadi pintu ke foto lain. Foto orang: orangnya dipotong bersih lalu ditaruh di ruangan 3D yang dindingnya berganti warna (30 detik, musik disko).

| Path | Isi |
|---|---|
| `STYLE.md` | Lima jurus, irama, gerak di dalam foto, warna, format `edit.json`, jebakan |
| `engine/` | `render.py` (perintah utama), `masks.py` (SAM, benda utama, poligon, kunci warna), `plate.py` (crop + gerak), `grade.py` (7 preset), `music.py` (musik orisinal), `stage.py` (ruangan 3D dan kamera) |
| `tools/` | `setup.sh`, `new_edit.sh` (foto tempat → draf + peta koordinat), `panggung.py` (foto orang → potongan, ruangan, dan film siap render), `beats.py` (lagu sendiri) |
| `template/film.py` | Storyboard 30 detik untuk foto orang, jalan untuk 3 foto atau lebih |

Cara pakai: buka sesi Claude Code di repo ini, lampirkan foto, tulis `/masking`. Contoh jadi: `edits/kamar-kaset/`. Proyek disimpan di `edits/<slug>/`; foto dan render tidak ikut commit.

## `kilat-style/` — gaya Kilat (klip → video)

Tiga sampai enam klip berkamera diam jadi satu video ±14 detik yang berputar mulus. Setiap adegan dibangun di atas adegan sebelumnya: kisi 3×3, benda muncul satu per satu sambil latar kehilangan warna, zoom-blur mengitari benda yang sama di dua klip, sapuan kamera, kupasan, dan lajur negatif, semuanya di ¼ ketukan.

| Path | Isi |
|---|---|
| `STYLE.md` | Enam jurus, irama, warna, cara merekam bahan, format `edit.json`, resep edit manual (CapCut/Premiere/AE), jebakan |
| `engine/` | `render.py` (perintah utama), `klip.py` (baca klip, HDR → SDR, kunci kamera), `warna.py` (6 preset), `pejalan.py` (orang lampu berjalan), `nada.py` (musik orisinal yang mengikuti kejadian). Masker memakai `masking-style/engine/masks.py` |
| `tools/` | `setup.sh`, `new_edit.sh` (klip → draf + peta koordinat), `contoh.sh` (contoh Jakarta) |
| `template/contoh/` | Enam klip contoh yang digambar kode, dan `edit.json` lengkapnya |
| `notes/referensi.md` | Bedah reel referensi per frame |
| `demo/sheet.jpg` | Still contoh, satu per kejadian |

Cara pakai: buka sesi Claude Code di repo ini, lampirkan klip, tulis `/kilat`. Proyek disimpan di `edits/<slug>/`; klip dan render tidak ikut commit.

## `vlog-style/` — gaya Vlog Masking (klip HP → vlog "day in my life")

±19 detik, setiap perpindahan adegan punya trik: bingkai jari jadi portal, nama kota tersingkap di belakang orang berjalan, piring masuk duluan lalu mejanya menyusul, dunia lain di belakang badan, belanjaan jatuh ke tas, makanan habis stop motion, mundur dari layar laptop. HUD `vlog` + jam terkunci di tengah layar.

| Path | Isi |
|---|---|
| `STYLE.md` | Bedah referensi per detik, aturan gaya, **daftar syuting**, format `film.json`, jebakan |
| `engine/` | `vlog.py` (perintah utama), `klip.py` (video, matting orang, pelacak tangan; masker benda dari `masking-style`), `huruf.py`, `bunyi.py` |
| `tools/` | `setup.sh`, `siap.py` (klip HP → proyek siap edit) |
| `template/film.json` | Resep lengkap 19 adegan |

Cara pakai: lampirkan klip, tulis `/vlog`.

## `talkinghead-style/` — gaya Talking Head (wajah bicara + tipografi gerak)

Orang bicara ke kamera lalu suaranya jalan di atas b-roll; kata besar berdiri di belakang orangnya, huruf kecil datang berserakan, garis tepi dan coretan tangan. Biru, kuning, putih tulang.

| Path | Isi |
|---|---|
| `STYLE.md` | Font, warna, resep gerak per frame, pindah shot, irama, tata letak 16:9 dan 9:16, bentuk naskah, jebakan |
| `notes/referensi.md` | Peta 30 shot video referensi dan angka ukurnya |
| `demo/index.html` | Semua gerak dibangun ulang di Canvas dengan tokoh pengganti; bisa dimajukan per frame |
| `engine/` | Mesin untuk rekaman asli, 9:16 30 fps: `align.py` (waktu tiap kata), `prep.py` (potongan orang + latar biru malam), `engine.js` (teks, garis tepi, coretan, pindah shot), `render.mjs`, `mix.py` (suara, musik, efek) |

Contoh jadi: `edits/lampu-pohon-natal/` (naskah, waktu kata, dan `film.js`). Rekaman, potongan orang, dan video tidak ikut commit. Langkahnya ada di `STYLE.md` bagian 11.

## `cozyfood-style/` — library Cozyfood (animasi masak yang hangat, 1.0)

Adegan masak ±1 detik di dapur kayu tepi kolam: garis tinta, bayangan sel, latar cat, api, uap, dan suara dapur dari dekat. Semua gambar, musik, dan suara dihitung kode. **Tanpa ElevenLabs dan tanpa layanan AI pembuat gambar, video, atau suara.** Dipanggil dengan skill `/cozyfood`.

| Path | Isi |
|---|---|
| `STYLE.md` | Aturan tetap, nilai tampilan terkunci, palet, tata bahasa adegan, gerak, suara, cara membuat film, adegan siap pakai, jebakan |
| `KATALOG.md` | Gambar + kode 85 aset: alat, 11 bahan siap iris, makanan, api dan uap, latar, tangan |
| `lib/` | Library satu pintu, `import { film, rajang, tuang, … } from 'cozyfood'`: mesin (PBR, pantulan, cahaya volumetrik, pendar, LUT), aset, dan 7 adegan siap pakai |
| `template/film.js` | Film contoh "Sup tahu wortel" (9 adegan, 9,6 dtk) |
| `contoh/udang-galah/` | Film besar "Udang galah mentega bawang + sup sawi daging" (30 adegan, 29,6 dtk) |
| `tools/` | `setup.sh`, `new_film.sh`, `render.mjs`, `selesai.sh` (render + suara → `out/final.mp4`), `mix.py` (suara dan musik otomatis), `suara.py`, `cek.py` (cari benda yang loncat), `katalog.py` |
| `notes/` | Bedah video referensi, perubahan v2 dan v3 |
| `skill/cozyfood.zip` | Skill untuk dipasang di claude.ai |

Film baru: `sh cozyfood-style/tools/new_film.sh films/<slug>`. Butuh Node + Playwright (Chromium), Python + numpy, ffmpeg; `tools/setup.sh` memasangnya.

## `garis-merah-style/` — gaya Garis Merah (kinetik cetak saring, untuk membahas soal)

Satu soal, satu benda sehari-hari, satu garis merah: matematika yang tersembunyi di benda itu. Kertas, tinta, merah, kuning; host halftone; potongan di ketukan; berputar mulus. Lahir dari `films/kapan-terakhir/`.

| Path | Isi |
|---|---|
| `STYLE.md` | Kapan dipakai, alur soal (soal → jebakan → kunci → langkah → jawaban → cek → tantangan → loop), tampilan, benda + ide soal, tempo baca, suara, narasi, jebakan |
| `template/` | Film contoh "Pukul 3.15, berapa sudut antara kedua jarumnya?" yang bisa langsung dirender: `gaya.js` (mesin), `objects.js` (benda), `film.js`, `render.mjs`, `suara.py` + `mix.py`, `cek.py` |
| `template/vo/susun.py` | mp3 narasi → potongan suara di waktu yang tepat + `.srt`; `--cek` memeriksa posisinya |
| `template/duotone.py` | Stiker host → halftone merah-kuning tanpa pinggir putih |
| `tools/` | `setup.sh`, `new_film.sh` |
| `demo/sheet.jpg` | Still film contoh |

Cara pakai: buka sesi Claude Code di repo ini, tulis `/garis-merah <soal atau topik>`.

## `.claude/skills/in-this-town/` — cerita Roblox "In This Town"

Enam babak, ritme shot, dan aturan kamera tetap; fungsi di dalam tiap babak selalu kombinasi baru. Narator: host Hawreirei. Videonya dianimasikan dengan `/blok3d`. Kombinasi terpakai dicatat di `films/in-this-town/KOMBINASI.md`. Terbaca otomatis di Claude Code, atau panggil `/in-this-town <ide>`. Cerita jadi disimpan di `films/in-this-town/`.

## `.claude/skills/blok3d/` — gaya Blok 3D ("Di dunia ini…")

Film cerita bergaya figur blok (aset orisinal, terinspirasi format animasi "In This World") dengan host Hawreirei sebagai narator: kota Indonesia berskala nyata yang hidup, figur plastik berwajah 2D, garis tinta tipis, rim light, vibrance, caption per frasa dua bahasa. Dikembangkan lewat film `films/kue-tak-habis`.

| Path | Isi |
|---|---|
| `SKILL.md` | Alur `/blok3d`: premis → treatment/fakta → `src/head.js` + `src/scene.js` → cek still dan caption → render per potongan → kirim. Caption per kata, ritme potong ±2 dtk, dan roll babak krisis mengikuti `in-this-town` |
| `references/STYLE.md` | Tampilan, skala, tokoh, set, kamera 9:16, caption, gerak, bahasa, render, jebakan, API |
| `references/format.md` | Struktur cerita "In This World" untuk matematika (lengkapnya di `riset/in-this-world-roblox.md`) |
| `assets/template/` | Film demo "berbagi = 1/2" (12,5 dtk) yang bisa langsung dirender: `engine.js`, `blok.js`, `src/` (lang, head, kit, scene), `make.sh`, `render.mjs`, three.js, font |
| `assets/example/kue-tak-habis/` | Sumber film penuh 104 dtk sebagai contoh |
| `scripts/` | `new_film.sh`, `captions.mjs` (cek lebar dan durasi tiap kata + SRT), `render_chunks.sh` (render tahan restart) |
| `skill-packages/blok3d.skill` (di akar repo) | Paket skill untuk diunggah ke claude.ai (Settings → Capabilities → Skills) |

```
sh .claude/skills/blok3d/scripts/new_film.sh /tmp/<judul>
```

## `films/kapan-terakhir/` — film pesan 43,5 detik + pengenalan akun (kinetik, loop)

Hasil bedah reel "Visual Test 01 – Change": `BEDAH.md` (peta waktu dan tujuh aturan), `TREATMENT.md`, `FACTS.md`. Berdiri sendiri: Canvas 2D (`film.js`, `objects.js`), `render.mjs`, `mix.py`; tidak butuh Lemo-Opuscar.

Gaya rumah dan CPNS butuh pustaka [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) (MIT) di `/root/lemo-opuscar` untuk render, events, readcheck, dan instrumen musik.

```
git clone https://github.com/Hawreirei/Content /home/claude/content
sh /home/claude/content/hawreirei-style/tools/new_film.sh /home/claude/<judul>
```

Lisensi: kode mesin turunan Lemo-Opuscar (MIT); font OFL (lisensi di `template/fonts/` dan `vlog-style/fonts/`); stiker dan karakter Hawreirei milik kreator, tidak untuk dipakai ulang.
