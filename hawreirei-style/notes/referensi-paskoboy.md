# Referensi: dua Shorts 3D explainer (@paskoboy)

Dua video unggahan kreator, dibedah 13 Des 2026 dengan ffprobe/ffmpeg (contact sheet, deteksi potongan, ebur128, crop pita caption tiap 0,5 dtk).
Catatan ini analisis gaya saja; tokoh, aset, dan naskah tetap milik pembuatnya.

| | A: "Doctor Doom ijazahnya setara SMA" | B: "Teh lewat laut, cha lewat darat" |
|---|---|---|
| Durasi | 78,8 dtk | 97,4 dtk |
| Format | 720×1280, 24 fps, H.264, AAC 44,1 kHz | sama |
| Loudness | −14,1 LUFS, LRA 2,6, peak −0,5 dBFS | −14,1 LUFS, LRA 3,3, peak −0,5 dBFS |
| Potongan keras (scene > 0,25) | 11 | 14 |
| Rata-rata shot antar potongan | 6,6 dtk | 6,5 dtk |
| Kata narasi | ±180 (±2,3 kata/dtk) | ±230 (±2,4 kata/dtk) |
| Sunyi < −40 dB | tidak ada | tidak ada (musik dasar terus jalan) |

## Struktur cerita

**A (fakta mengejutkan → daftar lucu → balikan → penutup berlapis → CTA, berputar):**
1. 0,5 dtk "Ternyata Doctor Doom itu ijazahnya cuma sampe setara SMA." Fakta mengejutkan langsung di kalimat pertama.
2. Ketegangan: "Tapi gelar Doctor tetap dia pasang paling depan…"
3. Daftar komedi: Doktor Octopus, Evil, No, Doofenshmirtz (S3) / Master Yoda, Splinter, Shifu, Oogway (S2). Satu tokoh = satu caption = satu gambar, ±1 dtk tiap butir.
4. Pertanyaan kesimpulan palsu: "Berarti makin lama sekolah, makin jahat dong?"
5. Cerita asal: kuliah tak selesai, eksperimen meledak, ditendang dari kampus, tanpa wisuda.
6. Balikan: "Tapi lihat dia sekarang", memimpin negara, pasukan robot, mesin waktu.
7. Ironi: "yang bikin dia di-DO itu juga yang bikin dia jadi Doctor Doom."
8. Bonus "Dan belum selesai": aktornya juga tidak lulus SMA.
9. CTA berbagi: "Kirim ke teman kamu yang masih ngira Doctor Doom itu beneran doktor." Frame akhir kembali ke ruang takhta frame 0, jadi video berputar mulus.

**B (pertanyaan sehari-hari → satu asal → dua jalur → pengecualian → kembali ke penonton):**
1. "Kenapa kita bilang teh, orang Inggris bilang tea, tapi orang India bilang chai?" Tiga negara, tiga adegan dalam 6 dtk.
2. Satu asal: Tiongkok, satu huruf 茶 dibaca beda (cha / te Fujian).
3. Dua jalur: cha lewat darat (karavan unta → Persia chay, Rusia, Turki çay, Arab shay, India chai); te lewat laut (Belanda di Amoy → thee → tea, thé, Tee).
4. Pengecualian: Portugis lewat laut tapi via Makau → chá, Brasil sampai sekarang.
5. Kembali ke penonton: "Lalu bagaimana dengan kita?" Indonesia di jalur laut → teh.
6. Penutup puitis: "Jadi saat kamu memesan es teh, kamu sedang mengucapkan jejak kapal dari ratusan tahun lalu. Satu kata kecil, dengan peta dunia di dalamnya."
7. Kartu akhir 4 dtk: judul, tagline, **SUMBER** (WALS Bab 138, Wikipedia, ANTARA, Natural Earth), **CATATAN** (animasi ilustrasi, pola umum bukan aturan mutlak, asal kata di Indonesia belum pasti), kredit kreator.

## Bahasa visual

- **Host avatar kreator** (kacamata, ransel, mikrofon bertuliskan nama kreator) berjalan masuk ke setiap dunia sebagai reporter. Ia muncul di hook, transisi besar, dan penutup, bukan di setiap shot.
- **Satu dunia penghubung**: di B, lantai peta raksasa. Adegan-adegan (kebun teh, karavan, kapal, kedai) terasa seperti diorama di atas peta, dan kamera turun/naik ke peta di antaranya. Label papan (CHA oranye, TE hijau) menancap di peta seperti rambu dan terus bertambah. Itu pola "satu diagram yang tumbuh".
- **Kode warna konsisten**: CHA selalu oranye, TE selalu hijau, di peta, balon kata tokoh, dan legenda akhir.
- **Balon kata kecil** di atas kepala tokoh menampilkan kata yang diucapkan (TEA, THEE, TEE, CHAY).
- Gaya 3D toon low-poly, cahaya lembut, palet per dunia (A: hijau-emas gotik; B: krem-biru peta). Kamera hampir selalu bergerak pelan (dolly/orbit); potongan keras hanya saat pindah dunia.
- **Frame 0** sudah berisi host di dalam dunia (thumbnail). Caption pertama baru masuk di 0,5–1 dtk.

## Caption

- Montserrat ExtraBold/Black putih, bayangan gelap lembut, **tanpa kotak**. ±40 px di 720p (±60 px di 1080p).
- 2–5 kata per grup, maksimal 2 baris, ganti setiap ±1–2 dtk mengikuti frasa ucapan, tanpa animasi masuk yang menonjol.
- Posisi: pusat vertikal sekitar y 985 dari 1280 → **±y 1480 di 1080×1920**; sisi bawah ±y 1515–1545. Sama dengan posisi caption kita (y 1480); karena itu STYLE.md tetap memakai 1480, bukan batas HyperFrames y 1248.
- Teks caption = naskah ucapan persis, termasuk ragam lisan ("sampe", "nggak", "di-DO").

## Yang bisa diambil untuk Hawreirei

1. **Hook = fakta/pertanyaan yang menantang anggapan umum di kalimat pertama**, tanpa salam pembuka.
2. **Daftar ritmis 1 butir/dtk** untuk komedi atau penegasan pola (cocok untuk contoh soal beruntun).
3. **Balikan + ironi di 75 % durasi**, lalu "Dan belum selesai" sebagai bonus sebelum penutup.
4. **Akhiri kembali ke penonton** ("Jadi saat kamu…") dan, bila mungkin, ke frame pembuka agar video berputar.
5. **Kartu SUMBER + CATATAN** di akhir untuk konten fakta. Mengaku batas klaim menaikkan kepercayaan.
6. **Satu dunia penghubung + label berkode warna yang bertambah.** Untuk matematika: lembar kertas berpetak kita bisa berperan seperti peta di B.
7. CTA berbagi yang spesifik ("kirim ke teman yang masih ngira…") lebih tajam daripada "komentar di bawah".
8. Teknis: −14 LUFS dengan musik dasar terus jalan; 24 fps; caption tanpa kotak tetap terbaca karena bayangan dan latar yang tenang.
