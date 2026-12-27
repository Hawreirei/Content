# Mode CPNS — Hawreirei × Tablet Sketch Explainer

Mode gaya untuk soal CPNS (TIU SKD: numerik, perbandingan, silogisme, dan sebagainya). Mode ini memakai dunia **Tablet Sketch Explainer** dari Lemo-Opuscar (`styles/ipad-sketch`) dengan semua aturan rumah Hawreirei. Film pertama: `films/pasangan-sama-cpns` (TIU model 1 "pasangan yang sama", soal No. 35).

## Apa yang berbeda dari gaya rumah biasa
| | Gaya rumah (kertas berpetak) | Mode CPNS (tablet sketch) |
|---|---|---|
| Dunia | lembar kertas berpetak di meja | satu kanvas krem tablet dengan butiran kertas, tanpa meja dan tanpa bezel |
| Muncul | kartu/stiker ditempel | garis pensil ditulis langsung (stroke demi stroke), blok warna bergeser dari garis dan sengaja tidak rapi |
| Kamera | geser, push, whip | gestur dua jari: geser, cubit, putar 1–4°, punch-in 0,15 dtk saat jawaban |
| Penanda | cap merah | coretan coral, lingkaran, burst ticks, blok mustard di bawah kata kunci |
| Huruf | Lilita / IM Fell | Caveat Bold (judul, soal) dan Medium (catatan); watermark tetap Lilita |
| Caption | kotak krem bergaris tinta | chip kertas (strip krem di atas blok gelap yang bergeser), wipe kiri→kanan, Caveat 62 px, maks. 2 baris, sisi bawah y 1480 |

Tetap sama: kartu soal utuh di frame 1 (y 240–1680), host stiker (sprites/, sprites30/) dengan peta pose, watermark HAWREIREI 40% di y 1530, kosong di bawah y 1560, kartu TANTANGAN lalu KOMENTAR, dan pull-back ke seluruh halaman.

**Akhir = awal (loop).** Setelah KOMENTAR: cubit keluar ke seluruh halaman, judul ditulis, lalu kamera kembali ke kartu soal. Ujung penghapus stylus menyapu kartu pita demi pita: tiap pita dihapus (OCC) lalu digambar ulang (`cardBand(i, t, ghost)` dengan seed per pita), sehingga kartu kembali persis seperti frame 1. Frame terakhir = frame 1: kamera hook, host BIG dengan pose palms, tanpa caption dan tanpa watermark (watermark memudar sebelum kembali). Baris VO terakhir menyambung ke baris pertama, mis. "Sekarang coba lagi, sepuluh detik saja." lalu "Jumlah bibit sama dengan…". Cek: selisih piksel frame 0 dan frame terakhir harus mendekati nol. Satu ide per video, tanpa teaser video lain.

## Ciri khas CPNS
- **CTA akhir = FOLLOW** (sejak Des 2026), menggantikan kartu KOMENTAR: pill biru FOLLOW, lalu "follow @hawreirei" (blok mustard + tanda plus coral) di atas, lalu "kalau mau trik cepat / soal CPNS lainnya". Ajakan follow selalu di depan. Baris VO: "Follow, kalau mau trik cepat soal CPNS lainnya!"
- **Iklan SKORIN menutup setiap film CPNS** (sejak Des 2026), tepat setelah kartu FOLLOW dan sebelum baris loop. Bentuknya mini-cerita ±12–15 dtk, bukan kartu statis; aturannya di bagian **Iklan SKORIN (mini-cerita)** di bawah. Ajakan menulis jawaban tantangan di komentar tetap ada di kartu TANTANGAN.
- **Kertas soal**: kartu soal dan kartu TANTANGAN menjadi lembar kertas di atas kanvas. Kanvas di sekitarnya diberi multiply sedikit lebih gelap, lalu bayangan lembut ke bawah dan garis tepi tipis (`drawPaperSheets`, default `DECO = 'p'`). Dekorasi lain sudah diuji dan ditolak karena terlalu ramai: cat air per area, grid tray, daun blur di depan, kecambah, daun potongan kertas. Kodenya masih tersedia lewat `?deco=a` atau `?deco=b`.
- **Pill label**: `TIU SKD · <MODEL>` dengan blok mustard.
- **Baris LJK** di bawah pilihan ("Jawab:" + gelembung A–E). Pilihan yang gugur dicoret di soal dan gelembungnya ikut digaris coral. Jawaban akhir diisi blok grafit seperti pensil 2B.
- **Stopwatch** dengan jarum coral yang berputar (DYN) untuk ketegangan waktu ("kelamaan!").
- **Kartu cek/trik** (`CEK 1`, `CEK 2`, …) di satu area halaman. Kamera bolak-balik antara kartu cek dan soal, lalu kembali ke kartu cek untuk rekap ("= saring cepat", "= memastikan").
- **Semua pilihan dibahas satu per satu** untuk tiap cek, termasuk yang lolos. Pilihan yang lolos diberi blok sage ("lolos"). Jawaban akhir diberi blok mustard dengan `replace: true` supaya sage tidak bercampur jadi zaitun.
- **Zoom satu per satu**: saat pilihan dicek, kamera mendekat ke baris itu (z 1,5, baseline di layar y 700, `rowShot`) dan baris lain memudar di bawah tabir kertas 62% (`FOCUS` → `drawFocus`). Untuk membandingkan dua pilihan, buka dua lubang. Host mengecil ke pojok (skala .55) selama zoom.
- **Catatan kecil di atas angka** (Caveat 48, coral), mis. `4×6=24` dengan digit terakhir dilingkari atau `2×19` dengan faktor dilingkari. Catatan lama dihapus (OCC lapisan coral) sebelum catatan baru di tempat yang sama.
- **Bukti visual** (opsional; default-nya tidak dipakai karena video jadi terlalu panjang): blok warna pecah menjadi keping yang dihitung kode lalu mendarat di tempat baru. Kodenya ada di riwayat git `films/pasangan-sama-cpns` (commit 2ac13ef).

## Iklan SKORIN (mini-cerita)

Diadaptasi dari format iklan bercerita (referensi: iklan aplikasi latihan bicara, 52 dtk, Des 2026): satu aturan dunia yang absurd dengan angka terlihat di atas kepala tokoh, tokoh gagal, ketemu produk, angkanya naik, lalu punchline berupa pertanyaan yang jawabannya nama produk. Versi kita dipadatkan jadi ±12–15 dtk dan tetap di dunia tablet sketch.

**Metafora: label skor = tinggi badan.** Host memakai chip kecil di atas kepala (kertas putih, tepi tinta, blok warna bergeser, Caveat Bold 52, mis. `TIU 90`). Angkanya berjalan dan **ukuran host ikut skor**: skala = skala dasar × skor/90, dibatasi 0,25–1,15. Chip berwarna sage di atas passing grade TIU (80) dan coral di bawahnya. Angka skor bersifat ilustrasi; jangan klaim kenaikan nyata.

| Beat | ±dtk | Layar | Baris VO (contoh) |
|---|---|---|---|
| 1 Aturan dunia | 3 | Pill DUNIA CPNS, "ragu = skor menyusut"; chip `TIU 90` muncul di "skormu" | "Di dunia CPNS, tiap kamu ragu, skormu menyusut." |
| 2 Gagal | 2,5 | Callback ke soal film ini: pecahan soal ditulis kecil + stopwatch berputar, chip turun 90 → 35, host menciut; caption diganti kata bunyi coral **SYUUT** | "Sepuluh detik mikir? Tinggal segini." |
| 3 Ketemu SKORIN | 3 | Ponsel digambar pensil; layarnya tangkapan layar asli skorin.pages.dev (taruh di `refs/skorin/`), atau sketsa sederhana (pill PERSIAPAN CPNS, timer, gelembung A–E) bila belum ada | "Makanya aku latihan di SKORIN. Satu soal, lalu satu tryout." |
| 4 Naik | 2,5 | Tiga tick cepat: gelembung terisi grafit, chip +20 tiap tick (35 → 55 → 75 → 95), host tumbuh; melewati 80 chip jadi sage + burst ticks | "Tiap soal kejawab, skorku tumbuh lagi." |
| 5 Punchline + kartu | 2 + 0,8 | Teman kecil digambar pensil (chip coral `TIU 35`); balon kata "Webnya apa?"; kartu SKORIN ditulis: pill sage PERSIAPAN CPNS, "SKORIN" besar di atas blok biru, tagline "satu web, semua latihan", "skorin.pages.dev" coral bergaris bawah + panah. Tahan ±0,8 dtk | "Temanku cuma nanya satu: webnya apa?" |

- **Callback ke film**: beat 2 memakai stopwatch dan kartu soal film itu sendiri, jadi iklan terasa lanjutan cerita, bukan sisipan. Kalimat VO beat 2 disesuaikan dengan soalnya.
- **Nama produk diucapkan sekali** (beat 3). Punchline berupa pertanyaan; jawabannya kartu di layar. URL tidak diucapkan.
- **Caption iklan** tetap chip kertas mode CPNS, tapi 2–3 kata per chip supaya temponya cepat seperti referensi. Kata bunyi (SYUUT) tampil di posisi caption, coral, tanpa chip.
- **Suara**: SFX menciut (turun nada) di beat 2, tick pensil di beat 4, pop kecil saat chip berganti warna. Musik tetap jalan; tidak ada jingle.
- **Area halaman**: x 1120–2160, y 2550–3900 (di bawah FOLLOW). Judul penutup ditulis setelah kartu SKORIN, di tampilan lebar.
- **Loop**: chip skor dan teman memudar bersama watermark sebelum kamera kembali ke kartu soal; frame terakhir tetap sama dengan frame 1 (host BIG, tanpa chip).
- **Implementasi acuan**: `films/nilai-mendekati-cpns` (blok "v17–v21", `SCORE`, `drawChip`, caption `chips` dengan kata bunyi `SFX`).
- **Anggaran waktu**: film tetap ≤ ±1:30. Iklan ini ±9–11 dtk lebih panjang dari kartu lama, jadi pembahasan dipangkas dengan cara di **Target durasi**.

## Tata letak halaman (koordinat kanvas)
- A kartu soal: x 0–1080, y 0–1700. Pilihan di y 860 + 145k, ukuran 72. LJK di y 1615.
- Kartu cek: x 0–1080, mulai y ±2280. Harus cukup jauh di bawah LJK supaya shot pilihan tidak memperlihatkannya di atas caption.
- Area bukti: x 1160–2160, y 120–1000.
- TANTANGAN: x 1120–2160, y 1150–1950. FOLLOW: y 2050–2480. Iklan SKORIN: y 2550–3900. Judul ditulis terakhir di kolom kiri bawah.
- Setiap shot: konten di layar y 200–950, host di pojok kanan bawah (feet y 1290, skala .72), caption 1290–1480.

## Alur kerja
1. `cp -r hawreirei-style/modes/cpns-sketch/template /home/claude/<film>` lalu salin `sprites/` dan `sprites30/` dari `hawreirei-style/template/`.
2. Tulis `vo/el/lines.txt` (angka ditulis huruf, satu baris per blok VO), lalu jalankan `python3 tools_draft_align.py`. Hasilnya `align.json` sementara (±15 karakter/dtk) untuk draf bisu.
3. Di `index.html`, tulis ulang `SAY` (caption) dan `buildPage()`. Semua waktu memakai `WD(baris, 'kata')` (saat kata itu diucapkan), `LA`/`LB` (awal/akhir baris), jadi suara asli tinggal disejajarkan.
4. `./review.sh <detik…>` untuk contact sheet, lalu events → `mix.py` → video → mux (lihat STYLE.md §8). Pakai ffmpeg ≥ 7.
5. Setelah kreator mengirim mp3: `tools/voice_prep.py` → `vo/el/align.py` → render ulang. Tidak ada keyframe yang perlu diedit tangan karena semua waktu ikut `WD`.

## Jebakan
- Bagian yang berwarna di dalam `LINE` dengan `sp` (letter-spacing) harus memakai lebar × sp. Sudah ditangani di `LINE`.
- Caveat tidak punya ≠, →, ÷. Gambar ≠ sebagai "=" ditambah garis miring coral, tulis : untuk bagi, dan pakai `arrow()` untuk panah.
- Memori: buffer kanvas = (DW·S)×(DH·S) piksel × 8 lapis float. Pakai S 1,12 dan halaman ≤ 2560 × 4300.

## Target durasi
- Film CPNS maksimal ±1:30. Cara memangkas yang sudah disetujui (Pasangan Pembagian, Des 2026): opsi yang tersaring cepat cukup diucapkan hasil akhirnya ("C. Jauh sembilan, dekat sembilan. Lolos."), sementara perkaliannya tetap tampil di layar; langkah lengkap cukup dibacakan untuk contoh pertama, langkah berikutnya ditulis di slip; cek kedua hanya untuk kandidat jawaban (kalau pas, jawaban pasti benar, opsi lain tidak perlu dibuktikan salah).
- Draf memakai tempo suara kreator yang terukur: ±16,8 karakter/dtk (film 1).

## Penulisan pembagian
- Pembagian di layar (soal, langkah kerja, tantangan) ditulis sebagai **pecahan bertumpuk**: pembilang, garis, penyebut (helper `FRAC` di films/nilai-mendekati-cpns/index.html), bukan "a : b". Caption tetap memakai ":" karena caption satu baris.

## Pengiriman video final
- Setiap kali video final (bersuara kreator) dikirim, selalu sertakan sekaligus, tanpa menunggu diminta:
  1. MP4 + `.srt` (baris pertama SRT = kalimat hook film itu; `subs.mjs` lama menulis teks hook film lain, jadi ganti).
  2. Tiga caption **TikTok**: hook pertanyaan, edukatif ringkas, ajak komentar (hashtag Indonesia).
  3. Tiga caption **Reels**: versi lebih panjang dengan baris ajakan simpan/kirim, poin bernomor, ajakan follow @hawreirei; hashtag di akhir (boleh dipindah ke komentar pertama). Kunci tantangan tidak ditulis di caption.
  4. Teks komentar yang di-pin berisi kunci tantangan dan cara singkatnya.
- Angka desimal di naskah VO dibaca per digit: 3,10 = "tiga koma satu nol", 3,240 = "tiga koma dua empat nol".
