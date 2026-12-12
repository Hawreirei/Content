# Hawreirei v2: Dunia 3D

Gaya video sehari-hari 9:16: satu dunia 3D dengan kamera bergerak, host 3D bergaya chibi, garis tepi kartun.
Gaya lama (`../hawreirei-style/`, kertas berpetak) tetap ada dan tidak diubah.

## Aturan gaya
- Satu lokasi utuh; pindah fokus lewat gerak kamera (zoom/pan), bukan panel atau potongan kotak.
- Host: kacamata, rambut hitam tersisir naik, baju Melayu hitam berlis emas, bros berantai, songket, sepatu bergaris emas. Acuan: `refs/host-4-tampak.png`.
- Subtitle putih bergaris tepi, maksimal 2 baris, sekitar y=968-1028 (kanvas 720x1280).
- Watermark "Hawreirei" opasitas 40% di bawah.
- Label angka muncul saat disebut.
- Tanpa teaser video berikutnya. Jangan memakai contoh diskon.

## Berkas
| Berkas | Isi |
|---|---|
| `model.py` | Membangun host (Blender `bpy`) → `hero.glb` + `songket.png` |
| `lib.js` | Material toon, garis tepi, lampu, pemuat host |
| `scene.html` | Adegan contoh (tes pizza 12 detik): ruangan, properti, kamera, animasi, subtitle |
| `sheet.html` | Lembar 4 tampak untuk cek karakter |
| `render.py`, `shoot.py` | Render MP4 / cuplikan gambar |

## Cara pakai
```
npm ci
pip install bpy playwright opencv-python-headless   # lalu: playwright install chromium
python3 model.py                 # hanya jika karakter diubah
python3 shoot.py                 # sheet.png
python3 render.py 1.2 4.3 11.3   # cuplikan s0.jpg, s1.jpg, ...
python3 render.py                # tes-pizza.mp4 (12 dtk, 24 fps, tanpa suara)
```

## Belum selesai
- Serat rambut masih kasar; tekstur kain, motif songket, dan sepatu disederhanakan.
- Lengan belum punya siku.
- Belum ada alur suara/VO.
