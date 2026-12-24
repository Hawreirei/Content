---
name: masking
description: Gunakan saat /masking dipanggil, atau saat user memberi beberapa foto dan minta dijadikan video/reel/TikTok dengan gaya "Masking Beat" atau "seperti Kamar Kaset": orang/benda dipotong bersih dari foto lalu muncul keras di ketukan, layar/jendela jadi pintu ke adegan lain, kamera bergerak di dalam ruangan 3D, dinding ganti warna, musik disko, berputar mulus. Berlaku untuk foto orang (photobooth, selfie, foto acara) maupun foto tempat/benda. Dari foto mentah sampai video 9:16 jadi, memakai folder masking-style/ di repo Hawreirei/Content.
---

# Masking Beat: foto → video

Saat user memberi foto, LANGSUNG kerjakan sampai video jadi. Tidak perlu bertanya urutan, warna, atau lagu: putuskan sendiri dan sebutkan pilihannya di akhir. Tanya hanya kalau fotonya kurang dari 3.

Pilih jalur dari isi fotonya:

| Isi foto | Jalur | Hasil |
|---|---|---|
| **Orang** (photobooth, selfie, foto acara) | **A. Panggung** (bagian 1–2) | 30 dtk, kamera 3D, cat dinding berganti, kerumunan diri sendiri |
| **Tempat atau benda** (jalan, gedung, langit, kafe) | **B. Potongan** (bagian 3) | ±15 dtk, benda foto berikutnya muncul di ketukan |

`R=$(git rev-parse --show-toplevel)/masking-style`. Kalau repo belum ada, tambahkan `Hawreirei/Content` lalu clone. **Baca `$R/STYLE.md`** (jalur A cukup bagian 2 dan 5b). Repo ini publik: foto, potongan, dan video tidak pernah di-commit (sudah di `.gitignore`, jadi taruh proyek di `edits/<slug>`).

## 1. Jalur A: siapkan panggung

```bash
sh $R/tools/setup.sh potret                                   # sekali per mesin, ±1,3 GB
python3 $R/tools/panggung.py $R/../edits/<slug> <foto...>     # tambah --latar kamar.jpg bila user memberi foto ruangan kosong
```

±40 dtk per foto (jalankan di latar belakang, jangan dua sekaligus: 8 GB memori). Perintah ini memotong orangnya, menyiapkan ruangan kosong, dan menulis `stage.json` + `film.py`. Aman diulang.

Ruangannya: foto kosong dari user bila ada; kalau tidak, disusun dari foto-fotonya (kamera terkunci dan hampir semua bagian pernah terlihat); selain itu studio polos dengan rak dan layar. Kalau foto usernya photobooth tetapi jatuh ke studio polos, sebutkan di akhir bahwa satu foto ruangan tanpa orang akan membuat hasilnya jauh lebih khas.

Lalu **lihat keempat lembar di `out/`** dan perbaiki:

1. `potongan.jpg` dan `curiga.jpg`: ada sisa latar di sela kepala, bawah lengan, belakang bahu? Yang wajar di `curiga.jpg` abaikan. Perbesar dengan `--zoom "p01,725,1150,80"`, tulis poligonnya di `koreksi.json` (format di kepala `panggung.py`), jalankan ulang.
2. `foto.jpg`: lingkaran merah = kepala, titik hijau = kaki. Tebakan ini sering keliru (siku/tangan dikira kepala, kepala kedua terlewat): betulkan `kepala` di `stage.json`, urut kiri ke kanan. Kamera membidik titik itu.
3. `ruang.jpg` (hanya bila ruangannya foto asli): isi `ruang` di `stage.json` dalam 0..1.
   - `vp` titik hilang dan `back` [kiri, atas, kanan, bawah] dinding belakang, sampai garis birunya menempel di sudut ruangan.
   - `layar` = 4 titik TV/cermin/pigura/jendela, searah jarum jam; tidak ada → biarkan `null`, bingkai layar digambar otomatis di dinding.
   - `sorot` = 3–5 `[x, y, zoom]` barang menarik (zoom 2,3–3); `mini` = `[x, y, tinggi]` tempat versi mini berdiri: **tepi atas** barang, tinggi .12–.15, dan .25–.40 di lantai.
   - `barang` = poligon barang yang warnanya tidak boleh ikut dicat; `lubang` = bagian di dalamnya yang boleh.
   - `cat`: `dinding` hanya untuk dinding merah; selain itu `lampu` (seluruh ruangan disorot lampu berwarna).
4. `urutan` di `stage.json`: foto pertama = pembuka (wajah paling jelas), pose paling heboh di urutan 2–9. `tenang` = 2 foto untuk bagian napas, `penutup` = 1 foto; keduanya opsional.

## 2. Jalur A: film

```bash
cd $R/../edits/<slug>
python3 film.py --lembar         # 28 still, ±20 dtk
python3 film.py --at 7.5,42.4    # ukuran penuh
python3 film.py                  # video, ±4-6 menit di 4 inti
```

`film.py` milik proyek itu. Hasil bawaannya sudah layak kirim, tetapi **jangan berhenti di situ kalau fotonya punya sesuatu yang khas**: ubah atau ganti 1–2 adegan supaya memakai benda dan pose khas foto itu (kosakata gerak di STYLE.md 5b, contoh paling jauh: `edits/kamar-kaset/film30.py`).

Lagu dari user: `python3 $R/tools/beats.py <proyek> lagu.mp3 --start <dtk>` sebelum render (mengisi `bpm` dan `musik`). Selalu 64 ketukan, jadi 30 dtk hanya di 128 BPM (100 BPM = 38 dtk). Tanpa musik: `"musik": null`.

## 3. Jalur B: foto tempat/benda

```bash
sh $R/tools/setup.sh
sh $R/tools/new_edit.sh $R/../edits/<slug> <foto...>
```

1. Buka `out/photos.jpg` (kisi 0..1); buka foto aslinya satu per satu kalau detailnya kecil.
2. Untuk tiap foto catat: **pintu** (kaca/layar/jendela), **benda** bersiluet tegas, **langit**, **lampu**, dan satu hal yang bisa bergerak.
3. Tentukan urutan: pembuka = foto dengan pintu paling jelas, foto napas (beat 10–16) = langit/pemandangan terindah, warna bersebelahan beda keluarga.
4. Isi irama 0·2·4·5·6·7·8·10·(12)·16 dengan minimal 3 dari 5 jurus, dan tutup dengan foto pembuka yang pintunya berisi foto terakhir.

`edit.json` draf hanya berisi jurus A dengan masker otomatis. Itu titik awal, **bukan hasil**: tulis ulang masker, fx, grade, dan timeline-nya.

```bash
python3 $R/engine/render.py <proyek> --masks     # semua masker harus benar sebelum lanjut
python3 $R/engine/render.py <proyek> --sheet     # komposisi tiap potongan
python3 $R/engine/render.py <proyek> --at 5,8,14 # tepi potongan di ukuran penuh
python3 $R/engine/render.py <proyek>             # video
```

Lagu dari user: `python3 $R/tools/beats.py <proyek> lagu.mp3 --start <dtk>` sebelum render.

## 4. Periksa sebelum mengirim (kedua jalur)

- [ ] Masker: tidak bolong, tidak ikut latar, tepinya tidak berpinggir warna asing.
- [ ] Tiap potongan terbaca dalam sekali lihat di `--sheet`; benda baru tidak tenggelam di latar lama.
- [ ] Jalur A: wajah tidak terpotong tepi di `--lembar`, kaki menapak, tidak ada sisa latar lama di tepi orang.
- [ ] Benda jurus A tidak bergeser saat latarnya menyusul.
- [ ] Tiap foto punya satu gerakan kecil; `slide` tidak meninggalkan sisa.
- [ ] Frame terakhir dan frame 0 adalah foto yang sama.
- [ ] Orang di foto tetap wajar: jangan mengubah wajah, tubuh, atau pakaian; hanya warna dan potongan.

Kirim videonya (`out/video.mp4` atau `out/<judul>.mp4`), sebutkan urutan foto dan musiknya. Kalau user akan memakai lagu yang sedang tren, tawarkan versi tanpa musik dengan BPM lagu itu.
