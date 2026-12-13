---
name: toon3d
description: Gunakan saat /toon3d dipanggil atau diminta membuat video dengan gaya Toon 3D (diorama 3D kartun bergaya lukisan, host Hawreirei 3D, three.js). Memandu film baru dari naskah sampai render dan cek ukur, memakai toon3d-style/ di repo ini.
---

# Toon 3D — alur film baru

Gaya ketiga channel, di samping gaya rumah (`hawreirei-style/`) dan CPNS (`hawreirei-style/modes/cpns-sketch/`). Spesifikasi terkunci ada di `toon3d-style/STYLE.md` (v3). **Baca file itu dulu**, terutama *Prinsip visual*, *Tata letak layar*, *Nilai terkunci*, dan *Jebakan*. Jangan mengubah nilai terkunci tanpa diminta; kalau gaya diubah, catat versi baru di *Riwayat versi*.

## 1. Siapkan

```bash
sh toon3d-style/tools/new_film.sh /home/claude/<judul>
```

Butuh Node 22 + Playwright (Chromium) + ffmpeg. Di container cloud, Playwright global ada di `/opt/node22/lib/node_modules`; jalankan render dengan `NODE_PATH=/opt/node22/lib/node_modules`.

## 2. Tulis cerita di `film.js`

`film.js` hasil salinan adalah contoh ("Lupa 7 × 8?"). Pertahankan pola dan kit-nya, ganti ceritanya:

- `CAPS`: caption = narasi persis, 2–5 kata, maks. 2 baris (`\n`), angka berupa digit. Struktur cerita sama dengan gaya rumah §2 (hook → cerita → payoff → cara → jebakan → tantangan → komentar → penutup).
- **Set**: satu ide = satu set ruangan padat dari `props.js` (dinding, lantai, 3–6 perabot, satu benda latar depan) dengan suasana sendiri (`MOODS` + `setMood`). Set yang berbeda diletakkan jauh (mis. x = 20) lalu dipotong keras (`cut: true`). Suasana baru: tambahkan ke `MOODS` dan cek dengan `measure.py`.
- **Matematika jadi benda**: kartu (`card`), papan (`signpost`), tulisan kapur (`chalkboard`, `chalkText`), tumpukan benda (`crate`, …) yang tumbuh satu per satu.
- **Host**: `await loadFigure('./assets/host.glb')`, pose dengan `poseFigure(host, t, keys, { walk, look })`, mulut `setMouth`. Benda yang dipegang diletakkan dari `hand.getWorldPosition` setelah `scene.updateMatrixWorld()`.
- **Kamera** `CAM`: rendah (1,3–1,7) dan dekat, FOV 42–44, selalu bergerak. Frame 0 = thumbnail (host + pertanyaan hook utuh).
- Layar 9:16 sempit: pada jarak 4,5 hanya ±1,9 unit lebar yang masuk. Konten penting di y 160–1380; caption sisi bawah y 1480, watermark y 1530.

## 3. Cek, render, ukur

```bash
cd /home/claude/<judul>
node render.mjs . --at 0,2,5,8                      # still + out/sheet.jpg — lihat komposisinya
python3 <repo>/toon3d-style/tools/measure.py 'out/at_*.png'
node render.mjs .                                   # out/video.mp4, ±1 dtk/frame (13 dtk ≈ 6 menit)
python3 <repo>/toon3d-style/tools/measure.py out/video.mp4
```

Lihat still sendiri sebelum render penuh (crop close-up untuk wajah/tangan). Semua baris `measure.py` harus "ok". Render penuh jalankan di latar belakang.

## 4. Audio

Narasi, musik, dan mix memakai alat gaya rumah (`hawreirei-style/STYLE.md` §6–8): VO +0,3 dtk, −14 LUFS, lalu `mux.sh`.

## Mengubah host

Host dibangun skrip Blender, bukan dipahat. Ubah `toon3d-style/tools/blender/host.py` (proporsi di bagian *proportions*, `HAND`, lipatan `*_fold`, goresan `stroke`), lalu:

```bash
python3.11 -m venv bvenv && bvenv/bin/pip install bpy==5.0.1
bvenv/bin/python toon3d-style/tools/blender/host.py -- toon3d-style/template/assets/host.glb
```

Nama node (`body`, `hip_L/R`, `shoulder_L/R`, `elbow_L/R`, `hand_L/R`, `neck`, `eye_L/R`, `mouth`, `mouth_open`) dan nama material harus tetap, karena mesin memakainya. Warna akhir diatur di `loadFigure` (`engine.js`).
