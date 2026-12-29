# Kurang satu
Promosi tiga paket tryout SKORIN. 45,3 detik, 9:16, 30 fps, tanpa narasi, satu ambilan tanpa potongan.

**Tujuan:** orang sadar satu poin saja bisa menggugurkan, lalu mengetuk link di bio untuk mengecek skornya.
**Benda:** bola kuning = kamu = titik kuning di huruf O SKORIN. **Garis merah** = ambang batas. Tinggi bola = skor (1 satuan = 10 poin).
**Satu gagasan dari awal sampai akhir:** satu poin. "kurang 1" → +1 di pola soal → 4 ke 5 di TKP → 165 menjadi 166.

| Detik | Layar | Kamera | Musik |
|---|---|---|---|
| 0–1,8 | "skor SKD-mu lewat garis ini?" | Nempel tanah, menengadah | Garis digetarkan, gong di nada 5, jam menghitung |
| 1,8–5,5 | TWK 65 → 90, TIU 80 → 105 | Guling miring; lalu rebah menatap langit saat bola lewat di atas | Tiap garis satu nada: TWK = 5, TIU = 6 |
| 5,5–8,3 | TKP 166, bola naik di samping penggaris | Vertigo, lalu naik bersama bola | Kendang makin rapat, nada naik setinggi bola |
| 8,3–11,1 | 166 / kurang 1 / 165 | Makro, jarak tinggal setengah satuan | Hampir hening. Nada menggantung tepat di bawah nada pulang, jantung berdetak |
| 11,1–17 | Jatuh menembus kertas, "total 360", "tetap gugur.", dasar gelap | Menghadap lurus ke bawah, menembus lubang angka 0 | Nada merosot, kertas sobek, gua; pantulan makin rapat; suling sendirian |
| 17–24,6 | Sampul SKORIN menyala, soal no. 55, +1, pembahasan | Mundur, sudut semut di antara bentuk raksasa, lalu elang 90° | Bonang lirih, langkah mengendap, +1 selalu nada yang sama |
| 24,6–28,3 | Lorong tiga lembar jawaban: 110, 220, 330 soal | Berguling 120° tiap paket | Dua bambu saling mengisi kiri-kanan, tiap paket naik nada dan makin cepat |
| 28,3–32 | Tangga nilai TKP 1–5, "kenapa 5, bukan 4? dijelaskan." | Merayap naik dari kaki tangga | Tangga nada naik, tertahan di 4, lalu 5 |
| 32–35,9 | Terdorong menembus kertas, tiga gawang yang sama, lebih cepat | Dari atas, putaran penuh, terjun | Seluruh perangkat 6/8, garis 5 dan 6 berbunyi lagi |
| 35,9–37,5 | 165 … 166 | Waktu berhenti, mengitari bola, makro | Hening yang sama; kali ini nadanya merayap naik sampai genap |
| 37,5–39,3 | "lewat." menjawab pertanyaan pembuka, bola terbang | Mengejar bola | **Gong besar di nada pulang, untuk pertama kalinya** |
| 39,3–45,3 | Bola masuk ke O SKORIN, "cek skormu.", isi, harga, "link di bio" | Tiba lalu diam | Tiap baris satu pukulan, tangga nada sampai pulang |

## Sengaja berbeda dari film-film sebelumnya
| | Dulu | Sekarang |
|---|---|---|
| Ruang | 2D datar | 3D bertinta dan beraster (G-buffer + shader sendiri di `mesin.js`) |
| Sambungan | Potong di ketukan, iris lingkaran | Satu ambilan; berpindah dengan menembus kertas, lubang angka, dan kecepatan |
| Kamera | Datar atau rendah | Sudut pandang 38–116°, guling 360°, vertigo, semut, elang, makro, kejar |
| Musik | Piano, kick, clap, hat, BPM tetap | Gamelan pelog sintetis; ketukannya benturan bola, tanpa tempo tetap |
| Hening | – | Dua kali, sebagai puncak cerita |
| Akhir | Berputar (loop) | Tegas, di tombol |

## Merender
```bash
node render.mjs --workers 4 --frame-saja      # frame -> out/frames
node alat/gerak.mjs && python3 mix.py          # musik -> out/musik.wav
python3 alat/gabung.py                         # -> out/skorin-kurang-satu.mp4
```
`python3 alat/periksa_musik.py -v` mengecek bunyi tepat di benturan. `node render.mjs --at 8.9,37.2` membuat gambar contoh. `python3 alat/huruf.py` hanya perlu bila hurufnya bertambah.
