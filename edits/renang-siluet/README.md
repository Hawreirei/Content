# Siluet Uka dan Hariri

Video asli yang berubah jadi dunia siluet: ombak menyapu rekaman, lalu kolam yang sama muncul di waktu senja.
Semua gerak dihitung dari waktu (rangka sendi), bukan frame sisipan. Status: contoh 7 detik.

| File | Isi |
|---|---|
| `tokoh.js` | Rangka dan bentuk tokoh: gaya bebas, Hariri membetulkan kacamata |
| `latar.js` | Joglo, pohon, lampu, bibir kolam (koordinat sama dengan rekaman asli) |
| `air.js` | Shader air, langit, pantulan, cahaya bawah air, sapuan ombak |
| `film.js` | Naskah waktu, kamera, teks, cipratan, gelembung |
| `render.js` | Rekam ke foto atau potongan video lewat Chromium |
| `suara.py` | Musik dan efek suara, disintesis sendiri |

```bash
W=/folder/kerja      # W/asli/388.jpg .. 399.jpg = bingkai video asli 1080x1920
for i in 0 1 2; do node render.js $W video $i 3 & done; wait
python3 suara.py $W/suara.wav
```
