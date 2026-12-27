# Referensi: reel @cinev3sh (26 Des 2026)

https://www.instagram.com/reel/DhbbpT4MC5X/ · dibedah 27 Des 2026 dengan ffprobe/ffmpeg, OpenCV, dan librosa.
Catatan ini analisis gaya saja; rekaman dan editnya milik pembuatnya. Tidak ada bagian videonya di repo ini.

| | |
|---|---|
| Format | 1276×718 (lanskap), 24 fps, 329 frame, 13,7 dtk |
| Musik | Koloto, "Cedar Shed", 140 BPM; ketukan ke-n = frame 1,3 + 10,286 n; 32 ketukan = 329 frame, jadi loop-nya presisi |
| Klip | 6 klip kamera diam di New York: siluet kota senja, toko suvenir, jalan malam, restoran, bangunan merah, danau |

## Per frame

| Frame | Ketukan | Yang terjadi |
|---|---|---|
| 0–21 | 0–2 | Petak 3×3 menyala: tengah, kiri atas, kanan bawah, kiri tengah, kiri bawah, kanan tengah, kanan atas, tengah atas, tengah bawah. Kilatan 1 frame: negatif, terang, negatif, –, negatif, terang, terang, negatif, terang |
| 26, 54, 73 | 2½, 5, 7 | Lampu gedung menyala 3–4 frame; di frame 73 menetap dan garis kisi hilang |
| 83–97 | 8–9¼ | Lampu pejalan kaki, rambu ONE WAY (negatif 2 frame), papan jalan, "I", hati, "NY", satu per ¼ ketukan. Jenuh latar 142 → 111 → 75 → 35 → 15. Huruf dibuat putih selama melayang |
| 99, 104 | 9½, 10 | Awning + tiang, lalu seluruh jalan (video hidup) |
| 111–115 | 10¾–11 | Zoom-blur berpusat di lampu pejalan: 1,01 / 1,10 / 1,24 / 1,47×; frame 115 sudah jalan malam, orang lampunya di titik yang sama |
| 125–144 | 12–14 | Orang lampu berkedip tiap ½ ketukan: penuh 2 frame, .8, .2, 0 |
| 145–162 | 14–15¾ | Orang lampu berjalan, 4 pose, ±2 frame per pose, sambil setengah redup di sela |
| 163–167 | 15¾–16 | Sapuan ke kiri: 1,5 / 7 / 22 / 72 / 100 %. Orang lampu tetap tajam, terbawa ±0,8× sapuan |
| 168–186 | 16¼–18 | Delapan huruf papan nama menyala bergantian, ¼ ketukan |
| 197, 207, 210 | 19, 20, 20¼ | Langit+atap diganti; lalu semua kecuali pohon; lalu pohon |
| 215–228 | 20¾–22 | Enam jendela menyala bergantian: 1 frame penuh, ½, ¼ |
| 228–248 | 22–24 | Napas: hanya orang dan mobil lewat |
| 248–301 | 24–29 | Delapan lajur dari kiri, tepi di 0 · .125 · .25 · .375 · .54 · .627 · .754 · .88 · 1; ketukan 0 · ½ · 1 · 1½ · 3 · 4 · 4½ · 5; negatif 2 frame |
| 310–316 | 30 | Layar mengecil linear ±10 % per frame sampai petak tengah |
| 320–325 | 31 | Isi petak: siluet kota muncul dulu, langitnya menyusul |
| 328 | 32 | Negatif, menyambung ke frame 0 |

## Yang membuatnya berhasil

1. Setiap perpindahan memakai benda yang **memang ada** di rekamannya (lampu, rambu, huruf, jendela, pohon), jadi terasa menemukan, bukan menempel efek.
2. Lampu pejalan kaki dipakai tiga kali: benda yang dibangun, jangkar, lalu tokoh yang berjalan.
3. Rentetan cepat selalu diikuti bagian diam; klipnya tetap hidup karena orang dan awan bergerak sendiri.
4. Frame pertama hanya satu petak kecil di layar hitam: orang menunggu sisanya.

## Uji mesin

Referensinya disusun ulang dengan `engine/render.py` dari potongan bersih klipnya (uji lokal, tidak disimpan): selisih rata-rata 2,6 % per piksel di 160×90, terbesar 6 % di frame potongan jangkar (beda pembulatan satu frame).
