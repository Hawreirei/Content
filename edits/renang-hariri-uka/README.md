# Renang: Uka vs Hariri (45 detik, 9:16)

Sumber: timelapse iPhone 25 detik tanpa suara (jarak antar frame ±0,5 detik nyata). Di film ini waktunya direntangkan
sampai gerakannya terasa normal/lambat, lalu disusun jadi balapan 4 putaran dengan papan skor.

| File | Isi |
|---|---|
| `edl.py` | Naskah potongan: shot, waktu sumber, kamera, skor, awal putaran. Jalankan langsung untuk cek durasi |
| `clean.py` | Buang blok kompresi di bagian yang diam |
| `interp.py` | Frame sisipan (RIFE v4.6) dan penjernih ringan (Real-ESRGAN animevideov3 2x, dicampur 55:45) |
| `text.py` | Teks langit, papan skor, label nama, layar akhir |
| `render.py` | Kamera, warna, teks di belakang atap, sapuan ombak, kirim ke ffmpeg |
| `audio.py` | Musik ukulele dan efek suara, semuanya disintesis di sini |

```bash
W=/folder/kerja                                   # isi W/f/%04d.png = frame sumber, mulai dari 0000
python3 clean.py $W
for p in 0 1 2 3; do python3 interp.py $W $p 4 & done; wait
for p in 0 1 2 3; do python3 render.py $W $p 4 & done; wait
python3 audio.py $W/audio.wav
```

Bobot model tidak disimpan di repo: RIFE v4.6 di `W/whl/models/rife-v4.6` (ada di paket npm
`@thinkable-labs/video-enhancer-darwin`), Real-ESRGAN di
`W/whl/resr/x/realesrgan_ncnn_py/models/` (ada di wheel PyPI `realesrgan-ncnn-py`).
Font: Bagel Fat One dan Bricolage Grotesque, lisensi OFL ikut di `fonts/`.
Video dan audio hasil tidak ikut commit.
