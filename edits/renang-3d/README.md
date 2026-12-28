# Renang Hariri & Uka: rekaman asli + rekonstruksi 3D

Contoh 13,8 detik (1080x1920, 30 fps) dengan bahasa gambar video penjelas: rekaman asli dibekukan di momen kunci, kamera masuk ke versi 3D tempat yang sama untuk memperlihatkan yang tidak terekam, lalu kembali ke rekaman asli.

| Berkas | Isi |
| --- | --- |
| `waktu.py` | garis waktu bersama untuk gambar dan suara |
| `orang.py` | tokoh 3D: tubuh, tulang, ekspresi, rambut, baju renang, kacamata |
| `dunia.py` | kamera rekaman, latar dari pelat foto, air, bak kolam, cahaya |
| `adegan.py` | gerak tokoh dan lintasan kamera, render Cycles |
| `suara.py` | musik dan efek (disintesis), campuran narasi |
| `rangkai.py` | penyuntingan: peralihan, judul, takarir karaoke, label |

## Jalankan

1. `python -m venv v && v/bin/pip install bpy==5.1.2 numpy opencv-python-headless scipy`
2. Data tubuh: paket npm `makehuman-data@0.0.2`; `export MH=<folder package>`
3. `UKURAN=540,960,8 v/bin/python adegan.py <3d/> plat.png video 0 258` (bisa dibagi beberapa rentang)
4. `python suara.py <narasi/> campur.wav`
5. `python rangkai.py <frame asli/> <3d/> <narasi/> campur.wav out/contoh.mp4`

`plat.png` adalah rekaman tanpa orang (median banyak frame) dan `plat_kabur.png` versi kaburnya. Rekaman asli, frame, dan narasi tidak disimpan di repo.

## Lisensi

- Tokoh 3D: data MakeHuman. Tokoh generik, bukan tiruan wajah orang asli; bagian 3D selalu diberi tanda "ILUSTRASI 3D".
- Suara contoh: Piper `id_ID-news_tts-medium`, data latihnya CC BY-NC-SA 4.0 (nonkomersial). Untuk tayangan komersial, ganti dengan rekaman suara sendiri.
- Musik dan efek dibuat oleh `suara.py`.
- Huruf: Bricolage Grotesque (OFL), dari `../renang-siluet/fonts`.
