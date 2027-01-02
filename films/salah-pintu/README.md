# Jangan Salah Pintu!

Film tantangan gaya Hawreirei, 62 dtk, 9:16, 24 fps, berputar mulus. 25 soal dalam 5 babak (tambah, kurang, kali, bagi, lalu campur semua termasuk pangkat); penonton menggerakkan kepala ke pintu kiri (Budi) atau kanan (Ani). Host memberi soal dan meminta skor di komentar.

Mekanik "hindari dengan kepalamu" terinspirasi reel @mochiarrows; tokoh, dunia, judul, gambar, dan musik semuanya milik Hawreirei.

| File | Isi |
|---|---|
| `soal.js` | 25 soal, dua pilihan, jawaban, asal jebakan, caption tiap babak. Ganti soal di sini |
| `cek.cjs` | `node cek.cjs`: hitung ulang semua jawaban, cek imbang kiri/kanan |
| `film.js` | Lorong kertas berpetak (perspektif di Canvas 2D), pintu, kartu, host, waktu (`T`) |
| `mix.py` + `suara.py` | Musik dan efek 120 bpm, tanpa narasi; lapisan musik bertambah tiap babak. Butuh numpy + scipy |
| `render.mjs` | `--at 0,5.6` untuk still, `--baca` untuk cek lama baca, tanpa opsi untuk video |
| `jadi.sh` | Gabungkan video + suara |

Tiap soal 2 dtk: 1,5 dtk menghitung, lalu jawaban terungkap dan kamera melesat lewat pintu yang benar.

```
node cek.cjs && python3 mix.py && node render.mjs && sh jadi.sh
```

Stiker dan font dibaca langsung dari `hawreirei-style/`. Film ini tidak butuh Lemo-Opuscar.
