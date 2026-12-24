---
name: masking
description: Gunakan saat /masking dipanggil, atau saat user memberi beberapa foto dan minta dijadikan video/reel/TikTok dengan gaya "Masking Beat" (masking transition: benda dari foto berikutnya muncul keras di ketukan, jendela/kaca/layar jadi pintu ke foto lain, warna malam pekat, berputar mulus). Dari foto mentah sampai video 9:16 jadi, memakai folder masking-style/ di repo Hawreirei/Content.
---

# Masking Beat: foto → video

Saat user memberi foto, LANGSUNG kerjakan sampai video jadi. Tidak perlu bertanya urutan, warna, atau lagu: putuskan sendiri dan sebutkan pilihannya di akhir. Tanya hanya kalau fotonya kurang dari 3.

## 1. Siapkan

Di dalam repo: `R=$(git rev-parse --show-toplevel)/masking-style`. Kalau repo belum ada, tambahkan `Hawreirei/Content` lalu clone.

```bash
sh $R/tools/setup.sh   # + argumen `potret` bila fotonya berisi orang yang harus dipotong bersih
sh $R/tools/new_edit.sh $R/../edits/<slug> <foto...>
```

**Baca `$R/STYLE.md` sampai habis.** Foto dan hasil render tidak di-commit (sudah di `.gitignore`); hanya `edit.json`.

## 2. Lihat fotonya, lalu rancang

1. Buka `out/photos.jpg` (kisi 0..1); buka foto aslinya satu per satu kalau detailnya kecil.
2. Untuk tiap foto catat: **pintu** (kaca/layar/jendela), **benda** bersiluet tegas, **langit**, **lampu**, dan satu hal yang bisa bergerak.
3. Tentukan urutan: pembuka = foto dengan pintu paling jelas, foto napas (beat 10–16) = langit/pemandangan terindah, warna bersebelahan beda keluarga.
4. Isi irama 0·2·4·5·6·7·8·10·(12)·16 dengan minimal 3 dari 5 jurus, dan tutup dengan foto pembuka yang pintunya berisi foto terakhir.

**Semua foto berlatar sama (photobooth, tripod)?** Pakai alur panggung di STYLE.md bagian 5b, dengan `edits/kamar-kaset/` sebagai contoh; untuk kamera yang bergerak di dalam ruangan pakai `engine/stage.py` (contoh `film30.py`).

`edit.json` draf hanya berisi jurus A dengan masker otomatis. Itu titik awal, **bukan hasil**: tulis ulang masker, fx, grade, dan timeline-nya.

## 3. Kerjakan bertahap, lihat tiap tahap

```bash
python3 $R/engine/render.py <proyek> --masks     # semua masker harus benar sebelum lanjut
python3 $R/engine/render.py <proyek> --sheet     # komposisi tiap potongan
python3 $R/engine/render.py <proyek> --at 5,8,14 # tepi potongan di ukuran penuh
python3 $R/engine/render.py <proyek>             # video
```

Lagu dari user: `python3 $R/tools/beats.py <proyek> lagu.mp3 --start <dtk>` sebelum render.

## 4. Periksa sebelum mengirim

- [ ] Masker: tidak bolong, tidak ikut latar, tepinya tidak berpinggir warna asing.
- [ ] Tiap potongan terbaca dalam sekali lihat di `--sheet`; benda baru tidak tenggelam di latar lama.
- [ ] Benda jurus A tidak bergeser saat latarnya menyusul.
- [ ] Tiap foto punya satu gerakan kecil; `slide` tidak meninggalkan sisa.
- [ ] Frame terakhir dan frame 0 adalah foto yang sama.
- [ ] Orang di foto tetap wajar: jangan mengubah wajah, tubuh, atau pakaian; hanya warna dan potongan.

Kirim `out/video.mp4`, sebutkan urutan foto dan musiknya. Kalau user akan memakai lagu yang sedang tren, tawarkan versi `"music": null` dengan BPM lagu itu.
