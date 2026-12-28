# Gaya Garis Merah

Gaya kinetik cetak saring untuk video matematika 9:16. Lahir dari film pesan `films/kapan-terakhir/`, disimpan sebagai gaya supaya bisa dipakai membahas soal. Contoh soal lengkap: `template/` ("Pukul 3.15, berapa sudut antara kedua jarumnya?", 49,5 dtk).

**Satu aturan yang tidak boleh hilang: garis merah = matematika yang tersembunyi di dalam benda.** Benda digambar tinta hitam. Begitu matematikanya ditemukan, ia digambar merah di atas benda itu (sudut, busur, jari-jari, juring, sumbu). Merah tidak dipakai sebagai hiasan benda.

## 1. Kapan dipakai

| Cocok | Pakai gaya lain |
|---|---|
| Satu soal pendek, satu jebakan, jawaban satu angka | Soal cerita dengan banyak tokoh atau kejadian → gaya rumah (`hawreirei-style/`) |
| Matematikanya bisa digambar **di atas satu benda nyata** | Tabel, silogisme, banyak data → mode CPNS |
| Ada tebakan yang terasa benar tapi salah | Ruang dan gerak 3D → `toon3d-style/` |

Uji cepat sebelum menulis: *benda apa? garis merahnya apa? tebakan salahnya berapa?* Kalau satu saja tidak terjawab, ganti soal atau ganti gaya.

## 2. Alur soal (40–50 dtk)

| Bagian | Isi | Latar | Kunci di `T` | Fungsi |
|---|---|---|---|---|
| **Soal** 0–5 | Frame 0 = soal utuh + benda (sampul sekaligus titik loop). Dua frame kilat merah/kuning, lalu soal dibangun baris demi baris. Yang dicari dilingkari merah, layar menyempit ke sana | kertas | `q cari lingkar iris` | `kata`, `loopy`, `tutup` |
| **Jebakan** 3–3,5 dtk | Tebakan yang wajar, dicoret, lalu "bukan." Host kaget | tinta | `nol bukan` | `kepala`, `silang`, `ketik` |
| **Kunci** 5 dtk | Satu kejadian di benda yang membantah tebakan. Kamera masuk, garis merah pertama muncul | kertas → kuning | `panjang … jalan` | `cam`, `juring`, `busur` |
| **Langkah** 13–15 dtk | Paling banyak 3 (paling mentok 5). Jari = nomor langkah + 1–3 kata (1,5 dtk), lalu gambar + rumus (3–4 dtk). Gambar langkah berikutnya **berangkat dari gambar sebelumnya**: kamera melesat 0,5 dtk dari jam ke juring 3–4 | tinta, lalu ganti-ganti | `l1 l2 l3` | `tangan`, `rumus`, `pecahan` |
| **Jawaban** 4 dtk | Satu tanda per ketuk, latar berganti tiap ketuk, lalu ditahan ≥ 2,5 dtk | 4 latar | `jawab` | `spiky`, `hentak()` |
| **Cek** 4 dtk | Hampir hening. Jawaban dihitung ulang **dengan cara lain** di benda yang sama | kertas, terbuka dari benda | `cek busur rumus` | `buka`, `centang` |
| **Tantangan** 5–7 dtk | "giliranmu." + **jebakannya dibalik** (kapan tebakan tadi benar?), satu contoh digambar, tombol "jawab di komentar" | kertas + kuning | `giliran kapan tulis` | `badan`, `pil` |
| **Loop** 1,5 dtk | Benda bergerak balik ke keadaan awal, soal kembali. Frame akhir = frame 0 | kertas | `keluar pulang soal` | `papan()` |

- Aturan pedagogis `/vmath` tetap berlaku: jangan menyebut cara yang sah "salah"; tiap video berdiri sendiri; jangan menjanjikan video lain; kunci jawaban tantangan ditaruh di `FACTS.md` untuk komentar yang di-pin.
- Tantangan harus lebih menantang dari soalnya, bukan angka yang diganti. Balikkan jebakannya: 3.15 bukan 0°, jadi *kapan saja* 0°? Tetap bisa dijawab dengan isi video itu (30° per jam, 360° sekali putar). Tulis batasnya di layar ("dalam 12 jam"), kalau tidak jawabannya tidak tunggal.
- Alasan tiap langkah harus terlihat di gambar. Contoh: langkah 2 menulis "3 ke 4 = satu jam", kalau tidak, ¼ tidak punya alasan.
- Cek tidak boleh berputar-putar: tampilkan asal angkanya ("3,25 × 30° = 97,5°"), jangan hanya hasilnya.
- Tanpa kartu TANTANGAN/KOMENTAR gaya rumah, tanpa kotak caption: narasinya sudah menjadi gambar.

## 3. Tampilan (terkunci)

- **Kanvas** 1080 × 1920, 24 fps, 120 BPM: 1 ketuk = 0,5 dtk = 12 frame. Semua potongan di kelipatan 0,25 dtk.
- **Warna** (`C` di `objects.js`): kertas `#E8E5DE`, tinta `#16120F`, merah `#EF3B1D`, kuning `#F4B61A`, krem `#FBF3DF`. Warna lain hanya isi benda. Latar tiap ide berbeda dari sebelumnya.
- **Kontras:** teks merah hanya di atas kertas atau tinta. Di atas kuning pakai tinta (merah di kuning 2,2 : 1); di latar merah pakai krem.
- **Huruf:** Plus Jakarta Sans 800 huruf kecil semua (`text`), Caveat Brush untuk catatan spidol (`label`, ≥ 66 px), Lilita hanya untuk watermark. Belum ada di font: → √ π ⅓; pakai `panah()`, `sym()`, `pecahan()`.
- **Ukuran:** kalimat 128–165 px, jawaban selebar layar (±850 px), rumus 150–180 px.
- **Tata letak:** isi x 60–940, y 160–1420; watermark y 1530; di bawah y 1560 tidak ada yang penting; x > 900 pada y 900–1500 kosong (tombol aplikasi). Pola yang aman: benda di y 300–1100, kata atau rumus di y 1130–1400.
- **Tekstur** otomatis dari `finish()`: gambar bergetar tiap 2 frame seperti animasi tangan, butir film, isi benda meleset 5 px dari garis. **Huruf tidak ikut bergetar** (`finish()` menggambar ulang kotak tiap teks dengan satu tekstur tetap). Tanpa blur.

## 4. Host dan tangan

`assets/` dibuat `duotone.py` dari stiker kreator. Garis luarnya tinta utuh dan tidak ada pinggir putih.

| Pose | Dipakai untuk |
|---|---|
| `kepala('mikir')`, `kepala('ragu')` | tebakan yang dicurigai |
| `kepala('kaget')` | "bukan." |
| `kepala('tawa')` | jawaban yang lucu |
| `badan('giliran')` | tantangan (menunjuk penonton) |
| `badan('ide')`, `badan('bukan')`, `badan('mantap')`, `badan('halo')` | kunci, bantahan, benar, sapaan |
| `tangan(1..5)` | **nomor langkah**, bukan hiasan |

Pose baru: tambah satu baris di `duotone.py`, jalankan, lalu lihat di atas kertas **dan** tinta. Putih yang terkurung (sela lengan, bawah dagu) harus didaftarkan di `gaps`.

## 5. Benda dan soal yang bisa ditempelkan

Semua di `objects.js`; `k` 0 → 1 menggambar garis merahnya. `jamBesar(g, x, y, r, menit)` selalu menggambar jarum di posisi yang benar.

| Benda | Garis merah | Contoh soal (tebakan → jawaban) |
|---|---|---|
| `jam` | sudut | Sudut jarum pukul 3.15 (0° → 7,5°) — **sudah: template** |
| `semangka()` + `timbangan()`, `matahari()` | satu titik merah = bagian yang tetap (1 titik = 1 kg) | Semangka 100 kg, 99% air, dijemur sampai 98% (99 → 50 kg) — **sudah: `films/semangka-99-persen/`** |
| `koin` | keliling, π | Koin menggelinding mengelilingi koin yang sama besar: berapa putaran? (1 → 2) |
| `kopi` | batang rasio | Kopi : air = 1 : 15, airnya 300 gram: kopinya? (18,75 → 20 gram) |
| `bola` | lintasan | Jatuh dari 8 m, tiap pantulan setengahnya: total jarak? (16 → 24 m) |
| `layang` | diagonal ⟂ | Diagonal 20 dan 30 cm: luasnya? (600 → 300 cm²) |
| `musik` | gelombang, ketuk | Ketuk tiap 3 dan tiap 4: kapan bareng lagi? (7 → 12) |
| `hp` | rasio 9 : 16 | Lebar 1080 piksel: tingginya? (1920) |
| `payung` | busur, juring | Satu dari 8 juring: berapa derajat? (45°) |
| `bunga` | 137,5° | Pola, barisan Fibonacci |
| `kupu` | sumbu simetri | Simetri lipat |

Benda baru: `draw(g, garis, t)` + `math(g, k, merah, skala)` dalam kotak ±120 px di sekitar (0, 0).

## 6. Tempo baca

`node render.mjs --baca` mengukur daftar `FILM.baca`. Setiap teks harus lolos dua syarat: **13 huruf per detik** sejak kata pertamanya muncul, dan **utuh ≥ 1 dtk**. Kalimat kunci dan hasil hitungan ditahan ≥ 2 dtk. Kalau ada yang CEPAT, longgarkan `T`, jangan mengecilkan hurufnya.

### Huruf diam, gambar hidup

Dua draf film contoh ditolak kreator dari dua arah. Yang pertama "blur sekali dan kurang jelas karena terlalu cepat"; yang kedua, tanpa kilat, tanpa tangan besar, potongan tiap 5,8 dtk, "terasa tidak hidup". Titik tengahnya:

| Untuk kejelasan | Untuk kehidupan |
|---|---|
| Tanpa blur, gambar 1 : 1 | Potongan keras di ketukan, tiap 2,5–4 dtk (`cek.py`) |
| Huruf diam sejak 0,16 dtk sesudah muncul | Huruf masuk dengan sentakan, gambar terus bergetar |
| Hasil hitungan ditahan ≥ 2 dtk | Selama ditahan, gambarnya berdenyut di tiap ketuk (`denyut(t)`), kepala host ikut mengangguk |
| Tiap langkah berangkat dari gambar sebelumnya | Tangan besar, latar gelap-terang bergantian, kilat 1 frame |

Kalau kurang jelas: tambah waktu tahan di kalimat itu saja. Jangan melambatkan seluruh film dan jangan membuang geraknya.

## 7. Suara

- `suara.py` = instrumen + pola (`groove`, `akor`, `hentak`, `lepas`, `mundur`) + `master`; `mix.py` = musik film ini, ditulis baru tiap film. Motifnya diambil dari bendanya (jam → detak; 15 menit = 15 detak).
- Tangga suasana: soal bertanya (nada tidak selesai) → jebakan hampir kosong → kunci → langkah naik satu nada tiap langkah → jawaban paling ramai → akor dilepas 0,9 dtk → cek hampir hening → tantangan → piano terbalik ke frame 0.
- Master −14 LUFS, puncak ≤ −1 dBFS. **AAC 320k**; di 192k puncaknya naik ±2 dB.

## 8. Narasi kreator

1. `vo/naskah.txt`: satu baris per potongan suara, `kunci T | ucapan | subtitle`. Versi bertagnya (`vo/naskah-bertag.txt`) satu tag per baris, mengikuti gambar di detik itu: soal penasaran, jebakan percaya diri lalu "Bukan." datar, kunci usil, langkah cepat dan puas di hasilnya, menahan napas sebelum jawaban, jawaban satu kata per ketuk, tantangan menggoda. Kreator merekam sesuai urutan, dengan jeda jelas antarbaris.
2. `python3 vo/susun.py NARASI.mp3` memotong di jeda, menaruh tiap baris di waktu `T`-nya, menyamakan volume (bisikan tetap lebih pelan), dan menulis `.srt`. Baris yang tidak muat dilaporkan; longgarkan `T`.
3. `python3 mix.py vo/el/susun.wav`, lalu `python3 vo/susun.py --cek`. Suara 9–21 dB di atas musik di pita ucapan; di atas itu musiknya terlalu tertekan dan filmnya terasa mati.
4. Suara tidak pernah diregangkan. Kata di dalam baris disetel dengan menggeser `T` (contoh kerja: `films/kapan-terakhir/vo/kata.py`).

Diuji dengan rekaman "Kapan terakhir": hasilnya berbeda paling banyak 0,03 dtk dari penempatan manual.

## 9. Perintah

```
sh garis-merah-style/tools/setup.sh                         # sekali per mesin
sh garis-merah-style/tools/new_film.sh films/<slug>
node render.mjs --at 0,5,8.5 --cols 6 --sheet out/x.jpg     # still
node render.mjs --baca                                      # lama baca
node render.mjs && python3 mix.py                           # out/video.mp4 (±1,5 mnt), out/musik.wav
ffmpeg -i out/video.mp4 -i out/musik.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart out/<judul>.mp4
python3 cek.py out/<judul>.mp4                              # frame, loop, potongan vs suara, kenyaringan
```

## 10. Jebakan yang sudah ditemukan

- Kata "sudut kedua jarumnya" bermakna ganda; tulis "sudut **antara** kedua jarumnya". Baca ulang soal seolah-olah tanpa gambar.
- Saat kamera masuk, jarum atau garis menimpa angka: pendekkan (`rp`) dan tipiskan (`lw`).
- Koma dan huruf berekor (j, g, p) turun ±0,2 × ukuran huruf: jangan taruh garis bawah atau watermark di sana.
- Host tidak boleh terpotong transisi dengan sisa putih; cek di kertas dan tinta.
- Catatan di kiri bawah menabrak watermark (x 410–670, y 1500–1535): berhenti di x 375.
- `burst` dengan tebal 0 tetap tergambar: batasi waktunya.
- Adegan hening tidak boleh terputus dari adegan sebelumnya: buka latar baru dari benda yang sama (`buka`).
- Film ini dibuat dengan kode oleh Claude; jangan menulis "tanpa AI" di caption.
