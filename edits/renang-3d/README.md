# Renang Hariri & Uka: rekaman asli + rekonstruksi 3D

Film 45 detik (1080x1920, 30 fps, 24 birama 128 BPM), hanya gambar dan musik, tanpa narasi. Rekaman asli dibekukan di momen kunci, kamera masuk ke versi 3D tempat yang sama untuk memperlihatkan yang tidak terekam, lalu kembali ke rekaman asli. Nadanya bermain bersama, bukan lomba.

| Birama | Detik | Isi |
| --- | --- | --- |
| 0 | 0,0 | asli: judul, lalu beku |
| 1-4 | 1,9 | 3D: Hariri memasang kacamata (jepret!), lalu `selam`: Uka berenang gaya dada di bawah air |
| 5-7 | 9,4 | 3D `duet`: berenang berdua, berputar saling melilit, melambai |
| 8 | 15,0 | asli: berdua di tepi kolam |
| 9-11 | 16,9 | 3D `ciprat`: waktu berhenti, kamera mengitari butir air (byur!), Hariri membalas |
| 12-15 | 22,5 | 3D `senyum`: dari atas, jejak renang menjadi wajah tersenyum yang berkedip |
| 16-17 | 30,0 | asli: empat potongan cepat |
| 18-20 | 33,8 | 3D `tos`: tos!, lalu melambai |
| 21-23 | 39,4 | asli: bumerang, tiga foto cetak, ayun balik ke awal |

| Berkas | Isi |
| --- | --- |
| `orang.py` | tokoh 3D: tubuh, tulang, ekspresi, gigi, rambut, baju renang, kacamata |
| `dunia.py` | kamera rekaman, latar dari pelat foto, air, bak kolam, cahaya |
| `adegan.py` | adegan pertama (kacamata; bagian menyelam lamanya diganti `selam`) |
| `adegan2.py` | lima adegan bermain: `selam`, `duet`, `ciprat`, `senyum`, `tos` |
| `musik.py` | musik dan efek 45 detik, semuanya disintesis |
| `rangkai45.py` | penyuntingan: peralihan, tulisan, coretan, foto cetak |
| `uji_wajah.py`, `uji_orang.py` | lembar periksa ekspresi dan tokoh |
| `waktu.py`, `suara.py`, `rangkai.py` | contoh awal 13,8 detik dengan narasi (tidak dipakai film 45 detik) |

## Jalankan

1. `python -m venv v && v/bin/pip install bpy==5.1.2 numpy opencv-python-headless scipy`
2. Data tubuh: paket npm `makehuman-data@0.0.2`; `export MH=<folder package>`
3. `UKURAN=540,960,8 v/bin/python adegan.py <3d/> plat.png video 0 158` (hanya frame 29-154 yang dipakai)
4. `UKURAN=540,960,8 v/bin/python adegan2.py <3d2/>/duet plat.png duet video 0 169` (juga `selam 100`, `ciprat 169`, `tos 169`, `senyum 225`; bisa dilanjutkan bila terputus)
5. `python musik.py musik.wav`
6. `python rangkai45.py <frame asli/> <3d/> <3d2/> bagian.mp4 0 1350`, lalu gabungkan dengan `musik.wav` lewat ffmpeg

`plat.png` adalah rekaman tanpa orang (median banyak frame) dan `plat_kabur.png` versi kaburnya. Rekaman asli dan frame tidak disimpan di repo.

## Lisensi

- Tokoh 3D: data MakeHuman. Tokoh generik, bukan tiruan wajah orang asli; bagian 3D selalu diberi tanda "ILUSTRASI 3D".
- Narasi, hanya di contoh awal: Piper `id_ID-news_tts-medium`, data latihnya CC BY-NC-SA 4.0 (nonkomersial). Untuk tayangan komersial, ganti dengan rekaman suara sendiri.
- Musik dan efek dibuat oleh `musik.py` (film 45 detik) dan `suara.py` (contoh awal).
- Huruf: Bagel Fat One dan Bricolage Grotesque (OFL), dari `../renang-siluet/fonts`.
