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

## `.claude/skills/in-this-town/` — cerita Roblox "In This Town"

Enam babak, ritme shot, dan aturan kamera tetap; fungsi di dalam tiap babak selalu kombinasi baru. Kombinasi terpakai dicatat di `films/in-this-town/KOMBINASI.md`. Terbaca otomatis di Claude Code, atau panggil `/in-this-town <ide>`. Cerita jadi disimpan di `films/in-this-town/`.

Gaya rumah dan CPNS butuh pustaka [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) (MIT) di `/root/lemo-opuscar` untuk render, events, readcheck, dan instrumen musik.

```
git clone https://github.com/Hawreirei/Content /home/claude/content
sh /home/claude/content/hawreirei-style/tools/new_film.sh /home/claude/<judul>
```

Lisensi: kode mesin turunan Lemo-Opuscar (MIT); font OFL (lisensi di `template/fonts/`); stiker dan karakter Hawreirei milik kreator, tidak untuk dipakai ulang.
