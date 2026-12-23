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

Gaya rumah dan CPNS butuh pustaka [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) (MIT) di `/root/lemo-opuscar` untuk render, events, readcheck, dan instrumen musik.

```
git clone https://github.com/Hawreirei/Content /home/claude/content
sh /home/claude/content/hawreirei-style/tools/new_film.sh /home/claude/<judul>
```

Lisensi: kode mesin turunan Lemo-Opuscar (MIT); font OFL (lisensi di `template/fonts/`); stiker dan karakter Hawreirei milik kreator, tidak untuk dipakai ulang.
