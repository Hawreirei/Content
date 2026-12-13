---
name: toon3d
description: Gunakan saat /toon3d dipanggil atau diminta membuat video dengan gaya Toon 3D (diorama 3D kartun bergaya lukisan, host Hawreirei 3D berbeskap, three.js). Alur film baru dari naskah sampai render dan cek ukur, memakai folder toon3d-style/ di repo GitHub Hawreirei/Content.
---

# Toon 3D — video matematika 9:16 bergaya diorama 3D

Saat /toon3d dipanggil dengan sebuah topik, LANGSUNG jalankan alur di bawah. Jangan pakai gaya lain (vmath/Hawreirei kertas, CPNS) kecuali diminta. Hasil akhir: video 1080×1920 dengan host 3D berbeskap hitam, set ruangan yang padat, garis tinta, dan warna hangat lembut — sama dengan contoh "Lupa 7 × 8?" di repo.

## 1. Siapkan workspace

Semua aturan dan kode ada di repo GitHub `Hawreirei/Content`, folder `toon3d-style/`.

- **Kalau sudah di dalam repo** (sesi Claude Code; ada folder `toon3d-style/` di direktori kerja): pakai itu, `REPO=$(pwd)`.
- **Kalau belum** (chat claude.ai / Cowork): tambahkan repo dengan add_repo (`Hawreirei`/`Content`, akses push), lalu
  `git clone --depth 1 https://github.com/Hawreirei/Content /home/claude/content` dan `REPO=/home/claude/content`.
- Kalau `toon3d-style/` tidak ada di clone: cek branch lain (`git ls-remote`), jangan diganti gaya lain. Beri tahu user.

Lalu:

```bash
sh $REPO/toon3d-style/tools/setup.sh            # Playwright + Chromium, ffmpeg, numpy/Pillow (aman diulang)
sh $REPO/toon3d-style/tools/new_film.sh /home/claude/<slug>
```

`setup.sh` memakai Chromium yang sudah ada di mesin bila unduhan Playwright diblokir. Kalau tetap gagal ("playwright not found" / tidak ada Chromium), pasang Lemo-Opuscar deps seperti /vmath (`setup.sh deps`, membawa Chromium) lalu jalankan `setup.sh` toon3d lagi.

**Baca `$REPO/toon3d-style/STYLE.md` sampai habis sebelum menulis apa pun**, terutama *Prinsip visual*, *Tata letak layar*, *Nilai terkunci (v3)*, dan *Jebakan*. Aturan di sana menang atas ringkasan ini. Jangan mengubah nilai terkunci tanpa diminta.

## 2. Treatment, fakta, naskah

- `TREATMENT.md`: struktur sama dengan gaya rumah — hook di frame 0 → cerita diperagakan di set → payoff → cara → jebakan → tantangan → ajak komentar → penutup. Tentukan set per ide dan suasananya.
- `FACTS.md`: cek setiap angka/klaim (Python untuk hitungan, WebSearch untuk fakta).
- Naskah VO satu kalimat per baris di `vo/el/lines.txt`; setiap kalimat harus tergambar di layar.

## 3. Tulis cerita di `film.js`

`film.js` hasil salinan adalah contoh ("Lupa 7 × 8?"). Pertahankan pola dan kit-nya, ganti ceritanya:

- `CAPS`: caption = narasi persis, 2–5 kata, maks. 2 baris (`\n`), angka berupa digit.
- **Set**: satu ide = satu set ruangan padat dari `props.js` (dinding, lantai, 3–6 perabot, satu benda latar depan) dengan suasana sendiri (`MOODS` + `setMood`). Set berbeda diletakkan jauh (mis. x = 20) lalu dipotong keras (`cut: true`). Suasana baru: tambahkan ke `MOODS` lalu cek dengan `measure.py`.
- **Matematika jadi benda**: kartu (`card`), papan (`signpost`), tulisan kapur (`chalkboard`, `chalkText`), tumpukan benda (`crate`, …) yang tumbuh satu per satu.
- **Host**: `await loadFigure('./assets/host.glb')`, pose dengan `poseFigure(host, t, keys, { walk, look })`, mulut `setMouth`. Benda yang dipegang diletakkan dari `hand.getWorldPosition` setelah `scene.updateMatrixWorld()`. Jangan ganti host dengan figur primitif.
- **Kamera** `CAM`: rendah (1,3–1,7) dan dekat, FOV 42–44, selalu bergerak. Frame 0 = thumbnail (host + pertanyaan hook utuh).
- Layar 9:16 sempit: pada jarak 4,5 hanya ±1,9 unit lebar yang masuk. Konten penting di y 160–1380; caption sisi bawah y 1480, watermark y 1530.

## 4. Cek, render, ukur

```bash
cd /home/claude/<slug>
node render.mjs . --at 0,2,5,8                       # still + out/sheet.jpg
python3 $REPO/toon3d-style/tools/measure.py 'out/at_*.png'
node render.mjs .                                    # out/video.mp4, ±1 dtk/frame (13 dtk ≈ 6 menit) — di latar
python3 $REPO/toon3d-style/tools/measure.py out/video.mp4
```

Lihat sheet sendiri sebelum render penuh (crop close-up untuk wajah/tangan) dan bandingkan dengan `$REPO/toon3d-style/demo/sheet.jpg`: kalau tampilannya jauh beda (host kotak-kotak, tanpa garis tinta, warna pucat), ada yang salah di setup, bukan di gaya. Semua baris `measure.py` harus "ok".

## 5. Audio dan kirim

- Narasi, musik, mix memakai alat gaya rumah (`$REPO/hawreirei-style/STYLE.md` §6–8): VO +0,3 dtk, −14 LUFS, lalu `mux.sh`. Bila user belum merekam, kirim draf bisu dulu.
- SendUserFile: video + `.srt`, lalu 3 varian caption TikTok.
- Simpan sumber film ke repo di `films/<slug>/` (film.js, lines.txt, TREATMENT.md, FACTS.md; tanpa mp4/wav/png), commit, push ke `main`.

## Mengubah host

Host dibangun skrip Blender, bukan dipahat. Ubah `toon3d-style/tools/blender/host.py` (proporsi, `HAND`, lipatan `*_fold`, goresan `stroke`), lalu:

```bash
python3.11 -m venv bvenv && bvenv/bin/pip install bpy==5.0.1
bvenv/bin/python $REPO/toon3d-style/tools/blender/host.py -- $REPO/toon3d-style/template/assets/host.glb
```

Nama node (`body`, `hip_L/R`, `shoulder_L/R`, `elbow_L/R`, `hand_L/R`, `neck`, `eye_L/R`, `mouth`, `mouth_open`) dan nama material harus tetap. Warna akhir diatur di `loadFigure` (`engine.js`).
