# Gaya Garis Merah

Gaya kinetik cetak saring untuk video matematika 9:16. Lahir dari film pesan `films/kapan-terakhir/`, disimpan sebagai gaya supaya bisa dipakai membahas soal. Contoh soal lengkap: `template/` ("Pukul 3.15, berapa sudut antara kedua jarumnya?", 58,5 dtk).

**Satu aturan yang tidak boleh hilang: garis merah = matematika yang tersembunyi di dalam benda.** Benda digambar tinta hitam. Begitu matematikanya ditemukan, ia digambar merah di atas benda itu (sudut, busur, jari-jari, juring, sumbu). Merah tidak dipakai sebagai hiasan benda.

## 1. Kapan dipakai

| Cocok | Pakai gaya lain |
|---|---|
| Satu soal pendek, satu jebakan, jawaban satu angka | Soal cerita dengan banyak tokoh atau kejadian → gaya rumah (`hawreirei-style/`) |
| Matematikanya bisa digambar **di atas satu benda nyata** | Tabel, silogisme, banyak data → mode CPNS |
| Ada tebakan yang terasa benar tapi salah | Ruang dan gerak 3D → `toon3d-style/` |

Uji cepat sebelum menulis: *benda apa? garis merahnya apa? tebakan salahnya berapa?* Kalau satu saja tidak terjawab, ganti soal atau ganti gaya.

## 2. Alur soal (50–60 dtk)

| Bagian | Isi | Latar | Kunci di `T` | Fungsi |
|---|---|---|---|---|
| **Soal** 0–6,5 | Frame 0 = soal utuh + benda (sampul sekaligus titik loop), dan **soalnya tidak pergi sampai habis dibaca**. Yang bergerak hanya penunjuk merah: benda yang disebut memerah, lalu yang dicari dilingkari | kertas | `q jarum cari iris` | `papan()`, `loopy`, `tutup` |
| **Jebakan** 4,5 dtk | Tebakan yang wajar, dicoret, lalu "bukan." Host kaget | tinta | `nol bukan` | `kepala`, `silang`, `ketik` |
| **Kunci** 7,5 dtk | Satu kejadian di benda yang membantah tebakan. Kamera **masuk pelan ke gambar yang sama** (±1 dtk, tanpa potongan), garis merah pertama muncul | kertas → kuning | `panjang … jalan` | `cam`, `juring`, `busur` |
| **Langkah** ±20 dtk | Paling banyak 3 (paling mentok 5), **semuanya di satu gambar yang tumbuh**: langkah berikutnya dimulai dari hasil langkah sebelumnya. Tangan kecil di kanan bawah = nomor langkah | satu warna per langkah | `l1 l2 l3` | `sLangkah`, `tangan(n, u, {s: .46})`, `rumus`, `pecahan` |
| **Jawaban** 4,5 dtk | Satu tanda per ketuk di latar yang tetap, lalu ditahan ≥ 2,5 dtk | kuning | `jawab` | `spiky`, `hentak()` |
| **Cek** 6 dtk | Hampir hening. Jawaban dihitung ulang **dengan cara lain** di benda yang sama | kertas, terbuka dari benda | `cek busur rumus` | `buka`, `centang` |
| **Tantangan** 8 dtk | "giliranmu." + **jebakannya dibalik** (kapan tebakan tadi benar?), satu contoh digambar, tombol "jawab di komentar" | kertas + kuning | `giliran kapan tulis` | `badan`, `pil` |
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
- **Tekstur** otomatis dari `finish()`: tepi cetak kasar, berganti sekali per ketuk, butir film tipis, isi benda meleset 5 px dari garis. Hurufnya tetap diam dan tajam.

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

`node render.mjs --baca` mengukur daftar `FILM.baca`. Setiap teks harus lolos dua syarat: **11 huruf per detik** sejak kata pertamanya muncul, dan **diam utuh ≥ 1,5 dtk**. Patokan lama (15 huruf per detik) hanya cukup untuk membaca, tidak untuk memahami. Kalau ada yang CEPAT, longgarkan `T`, jangan mengecilkan hurufnya.

### Tempo soal ≠ tempo film pesan

Draf pertama film contoh dibuat dengan tempo "Kapan terakhir" dan ditolak kreator: "blur sekali dan kurang jelas karena terlalu cepat". Yang dulu salah, jangan diulang:

| Dulu | Sekarang |
|---|---|
| Blur 14–20 px di tiap potongan, tepat saat teks muncul | Tanpa blur sama sekali |
| Tepi huruf bergetar tiap 2 frame, geser ±3,5 px | Tekstur tepi ±1,5 px, berganti sekali per ketuk |
| Gambar diperbesar 3% di `finish()` (lunak) | 1 : 1 |
| Kilat warna 1 frame di tiap potongan | Hanya di "bukan." |
| 17 potongan dalam 41,5 dtk (tiap 2,3 dtk) | 9 potongan dalam 58,5 dtk (tiap 5,8 dtk) |
| Tiap langkah: layar jari, potong, layar gambar | Satu gambar yang tumbuh untuk semua langkah |

Aturan: rata-rata jarak potongan ≥ 4 dtk (`cek.py` memeriksanya). Kalau ragu, tahan gambarnya lebih lama; jangan menambah gambar.

## 7. Suara

- `suara.py` = instrumen + pola (`santai` untuk bagian yang menjelaskan, `groove` untuk film pesan, `akor`, `hentak`, `lepas`, `mundur`) + `master`; `mix.py` = musik film ini, ditulis baru tiap film. Motifnya diambil dari bendanya (jam → detak; 15 menit = 15 detak).
- Tangga suasana: soal bertanya (nada tidak selesai) → jebakan hampir kosong → kunci → langkah naik satu nada tiap langkah → jawaban paling ramai → akor dilepas 0,9 dtk → cek hampir hening → tantangan → piano terbalik ke frame 0.
- Master −14 LUFS, puncak ≤ −1 dBFS. **AAC 320k**; di 192k puncaknya naik ±2 dB.

## 8. Narasi kreator

1. `vo/naskah.txt`: satu baris per potongan suara, `kunci T | ucapan | subtitle`. Kreator merekam sesuai urutan, dengan jeda jelas antarbaris.
2. `python3 vo/susun.py NARASI.mp3` memotong di jeda, menaruh tiap baris di waktu `T`-nya, menyamakan volume (bisikan tetap lebih pelan), dan menulis `.srt`. Baris yang tidak muat dilaporkan; longgarkan `T`.
3. `python3 mix.py vo/el/susun.wav`, lalu `python3 vo/susun.py --cek`.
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
