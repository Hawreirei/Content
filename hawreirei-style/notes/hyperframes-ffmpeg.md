# Catatan belajar: HyperFrames + FFmpeg

Dibaca 13 Des 2026 dari `heygen-com/hyperframes` (commit 2a44177) dan `FFmpeg/FFmpeg` (commit e061d2c, rilis terbaru 9.1).
Tujuan: apa yang bisa dipakai untuk film 9:16 Hawreirei.

---

## 1. HyperFrames: apa itu

HTML + CSS + JS → MP4 deterministik. Timeline dijeda lalu di-*seek* frame demi frame, jadi setiap render identik.
CLI `npx hyperframes …` (Node ≥ 22.19 + FFmpeg). Lisensi Apache 2.0.

### Skill yang ada (9 terbit + 6 internal)

| Skill | Isi |
|---|---|
| `hyperframes` | Kontrak render, alur kerja, rujukan per jenis film (explainer, vertical, data, musik, 3D, karakter) |
| `hyperframes-cli` | Perintah per tugas: `init`, `check`, `snapshot`, `timeline`, `preview`, `render`, `cloud`, `lambda` |
| `hyperframes-registry` | ±450 blok/komponen siap pakai (`catalog --query`, `add <nama>`) |
| `media-use` | Musik, SFX, gambar, logo, VO (`tts` Kokoro lokal), `transcribe`, grade/LUT, mixing |
| `reverse-any-video` | Bangun ulang video jadi proyek yang bisa diedit (fitur Pro) |
| `style-sampling` | 5 gaya episode siap pakai (fitur Pro) |
| `slideshow`, `figma`, `remotion-to-hyperframes` | Sesuai permintaan |
| internal (`.claude/skills`) | `motion-doctrine`, `captions-overlay`, `seam-craft`, `cut-the-curve`, `oversized-cursor`, `changelog-video` |

### Kontrak (yang paling sering dilanggar)

1. Elemen bertiming: `class="clip"`, `data-start`, `data-duration` (detik). Tampil di `[start, start+dur)`: keadaan akhir harus mendarat *sebelum* ujungnya.
2. Panjang video = `data-duration` root.
3. Satu timeline GSAP per komposisi, dijeda, didaftarkan **terakhir**: `window.__timelines["<id>"] = tl`.
4. Dilarang: `Date.now()`, `Math.random()` tanpa seed (pakai mulberry32), fetch, timer, `repeat:-1`, `requestAnimationFrame` sebagai jam.
5. Jangan tween `display`/`visibility` pada `.clip`; animasikan anaknya.
6. Jangan `play()/pause()` media. `<video>` bersuara: `data-has-audio="true"`, selain itu `muted`. Setiap `<audio>` wajib `id`.
7. Font selain yang dibundel wajib `@font-face` ke `assets/fonts/`. Path aset `assets/...` tanpa `/`.
8. File adegan: semua di dalam `<template>`, root di-style sebagai `#root`. Pakai `fromTo`, bukan `from`.

**Canvas 2D (mesin kita) cocok:** gambar dari `e.detail.time` di listener `hf-seek` → `renderAt(t)`; jangan ada loop rAF. Mesin Lemo-Opuscar yang sudah berbasis waktu bisa dibungkus begini.

```html
<script>
  function renderAt(t) { /* gambar frame dari t saja */ }
  window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
  renderAt(0);
</script>
```

### Alur kerja

`doctor --json` → tulis → `lint` → `check --json` (perbaiki semua error) → `snapshot --review` (baca PNG-nya) → `preview --background` → `render --quality draft|looks|delivery -o out.mp4` → cek `ffprobe` durasi & ukuran.

### Angka terukur yang relevan untuk Hawreirei

| Topik | HyperFrames | Aturan rumah kita | Catatan |
|---|---|---|---|
| Zona aman 9:16 | y 288–1248, x 120–888 (x ≤ 780 di bawah y 840) | caption bawah ≤ y 1480 | HyperFrames lebih ketat: bawah caption ≤ y 1248 |
| Frame 0 | thumbnail + hook; jangan hitam/logo | hook zoom ≥ 1,9 | sejalan |
| Teks terbaca | ≥ 28 px; tahan 0,5 dtk + 0,3 dtk/kata; baris terakhir ≥ 2 dtk | readcheck | rumus bisa dipakai di readcheck |
| VO | ±2,2 kata/dtk; ±19 kata/adegan (9 dtk) | — | batas naskah per adegan |
| Ritme vertikal | shot 1–2 dtk, beat baru tiap 2–4 dtk | — | |
| Musik di bawah VO | volume ±0,14 | VO ±10 dB di atas musik | setara |
| Loudness | −16…−14 LUFS, true peak ≤ −1 dBTP | −14 LUFS | tambah batas TP −1 |
| SFX | transien pertama mendarat 1 frame **setelah** gambar; 3–6 dB di atas bed; rotasi 2–3 take | — | |
| Grid beat | frame/beat = fps × 60 / BPM; hitung dari indeks, jangan dijumlah | — | 24 fps: hati-hati drift |
| Gerak | masuk 0,3–0,6 dtk ease-out panjang (`expo.out`/`power4.out`); keluar 40–50 % lebih pendek; stagger kata 60–120 ms | — | |
| Pola "terlihat generik" | judul terus mengambang/berdenyut setelah mendarat; semua masuk fade+slide-up | — | judul yang sudah mendarat diam total |

### Caption & transkripsi

- `npx hyperframes transcribe` default `small.en` **menerjemahkan** ke Inggris. Untuk Bahasa Indonesia: `--model small --language id`.
- Whisper mengarang "Thank you." di ujung sunyi: buang kata yang mulai di sunyi akhir (`silencedetect=noise=-35dB:d=0.6`).
- Grup 2–3 kata (energi tinggi), satu grup tampil sekaligus, tutup dengan `tl.set(group,{opacity:0,visibility:"hidden"},end)`.

---

## 2. FFmpeg: yang perlu diketahui

- **Versi:** kontainer ini ffmpeg **6.1.1**; STYLE.md meminta **≥ 7**; upstream sudah **9.1**. Pastikan PATH memakai build ≥ 7 sebelum `mux.sh`.
- Filter baru di upstream: `whisper` (8.0, transkripsi langsung di ffmpeg, perlu `--enable-whisper` + model whisper.cpp), `drawvg` (8.1, grafik vektor via Cairo). Keduanya **tidak ada** di 6.1.1.
- Dokumentasi: `doc/filters.texi` (35 rb baris) adalah rujukan utama; `doc/ffmpeg.texi` untuk opsi CLI.

### Resep (diuji di 6.1.1)

```bash
# VO → 48 kHz mono (sama dengan voice_prep.py)
ffmpeg -i narasi.mp3 -ac 1 -ar 48000 -c:a pcm_s16le full.wav

# Geser VO +0,300 dtk, duck musik dengan VO sebagai sidechain, mix, normalisasi −14 LUFS / TP −1
ffmpeg -i full.wav -i musik.wav -filter_complex \
 "[0]adelay=300:all=1,asplit[vo][sc];[1][sc]sidechaincompress=threshold=0.05:ratio=8:attack=20:release=300[bed];\
  [vo][bed]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1:LRA=11" -ar 48000 mix.wav

# Ukur hasil (Integrated LUFS + true peak)
ffmpeg -nostats -i final.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -12

# Cari jeda di VO (untuk titik potong/keyframe)
ffmpeg -i full.wav -af silencedetect=noise=-35dB:d=0.3 -f null - 2>&1 | grep silence_

# Encode untuk Shorts/Reels/TikTok
ffmpeg -i video.mp4 -i mix.wav -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p \
 -profile:v high -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest final.mp4

# Contact sheet (1 frame / 2 dtk, 6×4)
ffmpeg -i final.mp4 -vf "fps=1/2,scale=270:-1,tile=6x4" -frames:v 1 sheet.jpg

# Transisi antar klip (offset = durasi klip A − durasi transisi)
ffmpeg -i a.mp4 -i b.mp4 -filter_complex "xfade=transition=fade:duration=0.4:offset=4.6" out.mp4
```

`loudnorm` satu pass cukup untuk draf; untuk final pakai dua pass (`print_format=json`, lalu isi `measured_I/TP/LRA/thresh` + `linear=true`).
