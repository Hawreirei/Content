# Siluet Uka dan Hariri

Video asli yang berubah jadi dunia siluet: ombak menyapu rekaman, lalu kolam yang sama muncul di waktu senja.
Semua gerak dihitung dari waktu (rangka sendi), bukan frame sisipan. Durasi 30 detik; urutan putaran dan momennya mengikuti rekaman. Pembuka (kacamata) diambil dari momen sebelum putaran 3.

| File | Isi |
|---|---|
| `tokoh.js` | Rangka dan bentuk tokoh: gaya bebas, Hariri membetulkan kacamata |
| `tokoh2.js` | Tokoh tampak depan di bibir kolam (dadah, lap kacamata, ngos-ngosan) dan perenang tampak atas; `uji.html` = lembar pose |
| `latar.js` | Joglo, pohon, lampu, bibir kolam (koordinat sama dengan rekaman asli) |
| `air.js` | Shader air, langit, pantulan, cahaya bawah air, kolam dari atas, sapuan ombak |
| `film.js` | Naskah waktu, kamera, teks, papan skor, cipratan, gelembung |
| `render.js` | Rekam ke foto atau potongan video lewat Chromium |
| `suara.py` | Musik dan efek suara, disintesis sendiri |

```bash
W=/folder/kerja      # W/asli/388..399.jpg (pembuka) dan 302..304.jpg (penutup) = bingkai video asli 1080x1920
for i in 0 1 2 3; do node render.js $W video $i 4 & done; wait      # lalu gabung bagian0-3.mkv dengan ffmpeg concat
python3 suara.py $W/suara.wav
```
