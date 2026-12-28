# Garis Merah × SKORIN (38 dtk, loop, tanpa narasi)

**Produk:** Cheatsheet Rumus Mutlak TIU, PDF, Rp10.500. **Tujuan tunggal:** penonton menekan **link di bio**.
**Satu ide:** cara panjang melelahkan, jalan pintasnya satu garis; garis itu ada 198, dan semuanya ada di satu PDF.
**Kenapa tanpa narasi bisa jalan:** warna, kamera, dan musik masing-masing membawa ceritanya sendiri, jadi dengan suara mati pun pesannya tetap sampai.

## Tiga hal yang bercerita

| | Babak tinta (0–6,5) | Babak merah (6,5–27) | Babak biru (27–38) |
|---|---|---|---|
| **Artinya** | cara panjang | jalan pintas | SKORIN |
| **Warna** | kertas, tinta, kuning. Tidak ada merah | garis merah pertama kali muncul, selalu berarti matematikanya | biru SKORIN muncul pertama kali tepat saat PDF jadi |
| **Kamera** | mundur, mundur, mundur: masalahnya membesar | tiap rumus satu gerakan yang *menjadi* rumusnya | mendekat ke barangnya, lalu berhenti di tombol |
| **Musik** | piano naik setengah nada tiap potongan, tidak pernah selesai | satu senar dipetik; tiap rumus menambah satu lapisan | semua lapisan main bersama, D mayor penuh |

## Daftar shot

| Detik | Layar | Kamera: jarak, sudut, gerak | Musik dan suara | Gunanya |
|---|---|---|---|---|
| 0–1,5 | Soal utuh: 2027² − 2026 × 2028 = ? "tanpa kalkulator" | Dekat, hampir tegak lurus, merayap maju | Detak jam, satu piano rendah | Hook: soal terbaca sejak frame 0 |
| 1,5–4 | Hitungan panjang ditulis, lembar kedua, lembar ketiga | Enam lompatan mundur, makin miring (pitch 20° → 52°) | Detak 4× → 8× → 16× per dtk, goresan pensil per baris, akor naik setengah nada | Lelahnya terasa |
| 4–4,5 | Tumpukan kertas, tokoh melotot di ujung meja | Paling jauh, sudut tinggi | Riser | Puncak masalah |
| 4,5–5,5 | "semua itu, cuma buat 1?" | **Crash zoom** 21× ke angka 1 | Bum, lalu satu "ting" kecil | Ironinya |
| 5,5–6,5 | Tokoh kaget, tumpukan mendekat di belakangnya | **Dolly zoom**: tokoh diam, latar meregang | Nada bawah turun, nada atas naik bersamaan | Pusing |
| 6,5–7 | Kertas kosong, garis merah ditarik | Dari samping, hampir sejajar garis | **Hening**, hanya gesekan jari di senar | Napas; perhatian pindah ke garis |
| 7–11 | Rumus 1: 2026, 2027, 2028; dua lompatan; = 1² = 1 | Menyusur garis dari samping lalu berputar ke depan | Senar dipetik: garis ikut bergetar. Dua jarak sama = dua nada sama | "Aha" pertama |
| 11–15 | Rumus 2: 36% dari 25 menjadi 25% dari 36 = 9 | **Mengitari 180°**: dari belakang, urutannya terbalik sendiri | Dua nada ditukar di atas akor yang sama; suara pindah kiri ke kanan | Rumusnya *adalah* gerak kameranya |
| 15–19 | Rumus 3: Ani 6 jam, Budi 12 jam, berdua 4 jam | **Drone** miring lalu tegak lurus dari atas; tepi buram seperti miniatur | Ani turun 6 nada per jam, Budi naik 3; bertemu di nada yang sama di jam ke-4 | Bertemu terdengar dan terlihat |
| 19–23 | Rumus 4: 100 → 130 → 91, "= turun 9%" | **Sudut rendah**, menempel di ujung garis: naik, jatuh, lalu mundur mendadak | Frekuensi benar-benar dikali 1,3 lalu 0,7; mendarat fals | Terdengar "tidak pulang" |
| 23–25 | "itu baru 4" | Mundur: keempat adegan tadi ternyata empat kartu | Empat petikan, empat kartu | Belokan ke produk |
| 25–27 | "masih ada 194 lagi." | **Mundur terus** sampai 11 × 18 = 198 kartu, lalu semuanya tersedot | Petikan mengikuti jumlah kartu yang muncul, makin rapat | Besarnya isi |
| 27–28,5 | Kartu menjadi PDF SKORIN, "semua di satu PDF." | Sampul berputar ke depan, lalu kamera menembusnya | Drop: seluruh band masuk | Jawabannya: produk ini |
| 28,5–30,5 | Halaman "Peta rumus"; garis merah menandai rumus 2 dan 3 yang baru ditonton | **Makro**, menyusur halaman, fokus sempit | Dua goresan, dua nada | Bukti: yang tadi memang ada di dalamnya |
| 30,5–32,5 | "bonus 35 soal + pembahasan." | Sudut samping, geser masuk | Melodi utama | Nilai tambah |
| 32,5–34,5 | Sampul, isi singkat, label "disusun dari kisi-kisi SKD", lalu **Rp10.500** distempel dan digarisi merah | Diam | Stempel, dua lonceng | Harga jelas |
| 34,5–37,25 | Garis merah menekuk ke tombol **link di bio** yang berdenyut | Diam: tidak ada yang mengalihkan | Satu ping tiap ketuk, seirama denyut tombol | Tujuan |
| 37,25–38 | Kembali ke soal | Terbang balik ke meja | Detak jam lagi | Loop tanpa sambungan |

## Teknis
- 1080 × 1920, 24 fps, 120 BPM; semua potongan jatuh di kelipatan 0,25 dtk.
- `kamera.js` (baru): kamera perspektif sungguhan di atas gaya cetak yang sama (WebGL2, tanpa pustaka). Lensa bisa berubah (dolly zoom), motion blur dari sub-frame, fokus sempit, dan `senar()` supaya garis bergetar seperti senar.
- Getar tepi cetak dikecilkan di babak biru (`FILM.getar`) karena halamannya berisi tulisan kecil.
- Area aman: isi penting x 60–940, y 160–1420; kolom tombol aplikasi di kanan dikosongkan.
- QR di poster sengaja tidak dipakai: penonton di HP tidak bisa memindai layarnya sendiri, dan dua ajakan melemahkan keduanya.

**Audit 5 pertanyaan:** berdiri sendiri ya; penasaran di 2 detik pertama ya (soalnya tampak mengerikan); satu ide ya; "aha" ya, empat kali; alasan memutar ulang ya (sesudah tahu rumusnya, soal di frame 0 terlihat mudah).

## Render
```bash
node render.mjs && python3 mix.py
ffmpeg -y -i out/video.mp4 -i out/musik.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart out/skorin-garis-merah.mp4
python3 cek.py out/skorin-garis-merah.mp4
```
