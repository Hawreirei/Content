# Untuk Kalian Berdua

Mikro drama 9:16, 32,4 dtk, dari tiga gambar diam. Di ruang kaset, pasangan ini menemukan piringan "untuk kalian berdua". Piringan itu memutar kalimat yang baru saja mereka ucapkan, lalu kalimat yang belum. Dindingnya penuh kaset mereka: ini kunjungan ke-47.

- `film.js`: shot, rig wajah (kepala, kelopak, mulut lewat shader), teks, piringan, dan dinding kaset. Angka kunjungan adalah variabel di `index.html`.
- `tools/prep.py`: `photos/{A,B,C}.png` -> lapisan latar dan tokoh. Butuh `isnet-general-use.onnx` (`masking-style/tools/setup.sh`).
- `tools/lines.py`: dialog dan waktunya -> `lines.js`, dipakai bersama oleh mulut, teks, dan suara.
- `tools/sound.py`: gumaman tokoh, musik 100 bpm, efek; semua disintesis, tanpa layanan suara.
- Render: [huashu-motion](https://github.com/alchaincyf/huashu-motion), `om render . --silent`, lalu gabungkan `kerja/suara.wav` dengan ffmpeg.
- Foto, lapisan (`kerja/`), dan hasil (`out/`) tidak ikut commit.
