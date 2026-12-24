# Masking Beat: gaya edit foto → video

Foto diam disusun menjadi satu perjalanan malam tanpa henti. Tidak ada fade, wipe, atau zoom transisi. **Yang berpindah adalah potongan benda**: benda dari foto berikutnya muncul keras tepat di ketukan, menumpuk di atas foto sekarang, lalu latarnya menyusul. Bukaan di dalam foto (kaca, layar, jendela, papan) menjadi pintu ke foto lain.

Dibedah dari satu video referensi (12,97 dtk, 389 frame, 30 fps, 9 foto). Angka "ukur" di bawah berasal dari pengukuran frame dan audionya.

## 1. Lima jurus

| | Jurus | Yang terjadi | Di `edit.json` |
|---|---|---|---|
| A | **Benda dulu, dunia menyusul** | Benda foto B muncul di atas foto A, di posisi akhirnya. Satu-dua ketukan kemudian latar B mengganti A; bendanya tidak bergeser sepiksel pun | `add {photo:B, mask:benda}` → `clear, add {photo:B}` |
| B | **Portal masuk** | Isi bukaan di foto A berganti jadi foto B | `add {photo:B, into:{photo:A, mask:kaca}}` |
| C | **Portal keluar** | Foto B datang mengelilingi, foto A masih hidup di jendela B; ketukan berikutnya jendela terisi interiornya sendiri | `clear, add [{photo:A}, {photo:B, hole:kaca}]` → `clear, add {photo:B}` |
| D | **Cicil** | Satu foto datang bertahap: gedung kiri, gedung kanan, langit. Satu bagian per ketukan | beberapa `add` dengan masker berbeda, lalu foto penuh |
| E | **Lampu menyala** | Tanpa ganti foto: jendela/layar berubah terang atau warna di ketukan | `fx: light` |

Pakai minimal 3 jurus berbeda dalam satu video, dan **jangan jurus yang sama lebih dari 2× berturut-turut**.

## 2. Irama

- Referensi: **148 BPM**, 32 beat = 2 kalimat musik × 16 beat. 30 fps → 12,16 frame per beat.
- Kejadian tiap 16 beat: **0 · 2 · 4 · 5 · 6 · 7 · 8 · 10 · (12) · 16**: lambat, lambat, *rentetan 5 potongan*, lalu **napas panjang** (beat 10–16) di foto terindah. Kalimat kedua mengulang irama yang sama.
- Potongan jatuh **2 frame sebelum** ketukan (`lead: 2`; ukur: 1,5–3 frame). Tepat di ketukan terasa telat.
- Setiap potongan 1 frame. Tidak pernah ada opacity.
- **Loop**: foto pertama kembali di akhir (beat 28) dengan foto terakhir di dalam bukaannya, lalu video berputar ke frame 0. Karena itu foto pembuka = foto dengan bukaan paling jelas.
- Jumlah foto: 6–9 untuk 32 beat; 3–5 untuk 16 beat.

## 3. Hidup di dalam foto

Kamera diam. Setiap foto cukup punya **satu** hal kecil yang bergerak:

| fx | Pakai untuk | Ukur |
|---|---|---|
| `flicker` | lampu/etalase berkedip | turun ke 77 % dalam 2 frame, naik 3 frame; 3 kedipan di pembuka |
| `light` | layar menyala, jendela jadi merah | seketika, di ketukan; layar boleh berkedip di antaranya |
| `pulse` | kamar hangat bernapas | ±17 %, periode 2 beat |
| `slide` | gambar di papan bergeser, bus melaju | 1,3 px/frame, tetap di dalam panelnya |
| `clouds` | langit timelapse | 0,3–3 px/frame |
| `drift` | paralaks gedung | 0,9 (jauh) – 2,3 (dekat) px/frame |

**Jam tidak diulang.** Bus di rambu terus melaju saat rambunya tinggal terlihat dari balik jendela foto berikutnya. Mesin melakukan ini otomatis; jangan memecah satu foto menjadi dua entri.

## 4. Warna

Satu foto = satu keluarga warna, dan **foto bersebelahan harus beda keluarga** supaya potongannya terbaca. Hitamnya pekat; yang terang hanya lampu, layar, langit, atau aksen.

| Preset | Luma rata-rata | p95 | Watak | Cocok untuk |
|---|---|---|---|---|
| `blackout` | 0,05 | 0,24 | hampir hitam | foto pembuka dengan satu kotak terang |
| `emerald` | 0,11 | 0,30 | hijau malam | dinding, trotoar, lampu neon |
| `amber` | 0,11 | 0,36 | emas di gelap | gedung + langit senja |
| `sunset` | 0,20 | 0,50 | teal + oranye | langit (foto napas) |
| `blue` | 0,13 | 0,32 | biru malam | fasad, jendela |
| `olive` | 0,32 | 0,60 | krem-hijau | gedung terang; sekali saja, sebagai kejutan |
| `midnight` | 0,07 | 0,20 | nyaris biru-hitam | blok apartemen yang jendelanya akan menyala |

Mesin mengatur terang dan kontras otomatis ke angka itu, juga dari foto siang hari. Isi `lights` dengan masker lampu/jendela/layar supaya tetap menyala. Untuk foto berisi orang, turunkan `tone` ke 0,35–0,45 agar kulit tetap wajar. Bandingkan preset dengan `--grades`.

## 5. Memilih dan mengurutkan foto

- **Pintu**: kaca, jendela, layar HP/TV/ATM, etalase, papan, pintu, cermin, bingkai → jurus B/C.
- **Benda tegak bersiluet tegas**: rambu, tiang, gedung, orang berdiri, kendaraan → jurus A.
- **Langit/pemandangan luas** → foto napas.
- **Banyak jendela** → jurus E.
- Susun berselang: gelap ↔ terang, dekat ↔ jauh, dingin ↔ hangat. Benda B harus menutupi bagian yang *tidak* penting dari A, atau membingkainya. Geser dengan `crop`.
- Foto < 1080 px lebar akan tampak lembek; portrait paling aman. Minta file asli, bukan kiriman WhatsApp.

## 5b. Banyak foto dari satu kamera terkunci (photobooth)

Kalau latar semua fotonya sama persis, fotonya bukan lagi tempat berbeda, tetapi **satu panggung**. Untuk foto baru pakai `tools/panggung.py` (potongan + ruangan + `stage.json` + `film.py`); foto orang dari tempat yang berbeda-beda juga bisa, orangnya disamakan ukurannya dan ditaruh di studio polos. Contoh yang digarap tangan: `edits/kamar-kaset/` (`prep.py` → `build.py` → `film30.py`), khusus untuk 12 foto itu.

1. Buat **kamar kosong**. Terbaik: minta user satu foto latar tanpa orang, beri lewat `--latar`; `panggung.py` meluruskan dan menyamakan terangnya. Tanpa itu: median piksel yang tidak tertutup orang (`--latar susun`), tetapi bagian yang tak pernah terlihat jadi noda berbentuk orang. Lebih dari 3% begitu, `panggung.py` memilih studio polos.
2. Dari kamar kosong lahir enam trik: **hilang** (orang lenyap di ketukan), **pindah ke layar TV**, **versi mini** berdiri di atas barang, **pose melompat + dinding ganti cat** tiap ketukan, **datang satu-satu**, dan **kerumunan** diri sendiri.
3. Kunci kamera dan barangnya. Yang berubah hanya orang dan cat: potongan jadi terasa seperti sulap.
4. Tutup dengan zoom ke layar TV yang berisi frame pembuka.
5. Kulit dan pakaian tetap warna asli (`protect`), berapa pun warna dindingnya.

### Potongan orang yang bersih

SAM + model subjek sering menyisakan latar di sela dua kepala, di bawah lengan, dan di belakang bahu. Untuk orang pakai `masks.portrait(foto, kotak)`; SAM cukup untuk memisahkan siapa kiri/kanan dan menyusun kamar kosong.

1. **Periksa di atas hijau polos**, tiap foto setinggi ±1150 px, bukan di adegan jadi: latar merah di atas merah tidak kelihatan.
2. Cari sisa dengan angka: piksel di dalam masker yang mirip kamar kosong (selisih < 22) dan piksel setengah tembus yang jauh dari tepi. Lalu perbesar 3-5x dengan bayangan diangkat (`x ** .4`).
3. Celah yang terlalu gelap untuk model: poligon `buang` di `koreksi.json`. Bagian lensa kacamata yang memperlihatkan latar lama: alpha .2, bukan 0. Bingkai kacamata yang ikut hilang: garis tipis `bingkai`.
4. Memori 8 GB per proses: satu per satu, hasil disimpan di `.cache/`.

### Panggung 3D (`engine/stage.py`)

Punya kamar kosong + potongan orang? Pakai `stage.py`, bukan `edit.json`. Kamar dihitung sebagai kotak (dinding belakang, lantai, langit-langit, dua sisi), tiap orang berdiri di kedalaman kakinya, jadi kamera boleh benar-benar bergerak. Contoh lengkap: `edits/kamar-kaset/film30.py` (`python3 film30.py --at 5,16.2` untuk still).

- Tentukan sekali per ruangan: `vp` (titik hilang: perpanjang garis lantai dan langit-langit) dan `back` (kotak dinding belakang).
- Kamera: `zoom`, `roll`, `c` atau `look [x,y,Z]` (bidik orang, tetap di tengah), `t [tx,ty,tz]` (geser di dalam kamar; |tx| ≤ .2, tz ≤ .26).
- **Kosakata gerak**: sentakan ke wajah tepat di ketukan (`keys`, mengendap ±.5 beat) · terbang antar barang dengan versi mini · masuk TV yang sudah menayangkan adegan berikutnya (`dive`) · mengitari sambil pose+cat berganti · putar 360° satu ketukan · layar terbagi (`panels`) · **vertigo** (`tz` +.26 → −.55, zoom dikompensasi: orang tetap, latar menyerbu) · kerumunan berlapis kedalaman.
- Satu bagian lagu = satu jenis gerak. Bagian napas hanya punya satu gerak lambat.
- Kilatan putih hanya di awal drop (maks 2 per video); warna penuh layar berganti paling cepat tiap ketukan.
- Orang yang kakinya terpotong foto: bingkai di atas batas potongnya, jangan diberi `hop` besar.

## 6. `edit.json`

```json
{
 "bpm": 148, "offset": 0, "lead": 2, "beats": 16, "music": "auto",
 "photos": {
  "etalase": {"file": "photos/1.jpg", "grade": {"preset": "blackout", "lights": "kaca"},
    "masks": {"kaca": {"poly": [[0.24,0.2],[0.72,0.2],[0.72,0.62],[0.24,0.62]]}},
    "fx": [{"type": "flicker", "mask": "kaca", "beats": [0.3, 0.6, 1.3]}]},
  "menara": {"file": "photos/2.jpg", "grade": "amber", "crop": {"center": [0.7, 0.5], "zoom": 1.1}, "drift": [0, -1.2],
    "masks": {"gedung": {"sam": {"points": [[0.3,0.5,1],[0.8,0.1,0]]}, "close": 14, "fill": true}, "langit": {"not": "gedung"}},
    "fx": [{"type": "clouds", "mask": "langit", "speed": [0.2, 0.8]}]}
 },
 "timeline": [
  {"beat": 0, "add": [{"photo": "etalase"}]},
  {"beat": 2, "add": [{"photo": "menara", "into": {"photo": "etalase", "mask": "kaca", "zoom": 2, "focus": [0.75, 0.3]}}]},
  {"beat": 4, "clear": true, "add": [{"photo": "menara"}]}
 ]
}
```

- **Koordinat masker** 0..1 terhadap foto asli (baca dari kisi `out/photos.jpg`), jadi `crop` boleh diubah kapan saja. Jenis masker: komentar di atas `engine/masks.py`.
- **crop**: `center` (titik foto yang ke tengah layar) atau `center` + `at` (titik layar tujuan 0..1), `zoom`, `rotate`, `flip`; `free: true` mengizinkan tepi kosong untuk foto yang hanya dipakai potongannya.
- **grade**: nama preset, atau `{preset, target, hi, tone, sat, lights, light_gain, …}`.
- **layer**: `photo`, `mask` | `hole` | `into {photo, mask, fit: cover|aligned|quad, zoom, focus, glass}`, `id`. `quad` = ikut perspektif (masker `poly` 4 titik: kiri-atas, kanan-atas, kanan-bawah, kiri-bawah). `aligned` = ukuran 1:1. `glass: 0.3` = sisakan pantulan kaca.
- **event**: `beat`, `clear` (hapus semua layer), `remove: [id]`, `add: [...]` (terakhir = paling depan).
- **fx**: `light {mask, at, until | spans, gain, tint, glow}`, `flicker {mask, beats, depth}`, `pulse {mask, at, until, period, depth}`, `slide {mask, within, speed, at, until}`, `clouds {mask, speed, wobble}`. Waktu dalam beat video, kecepatan dalam px/frame.
- **fx `spin`** `{center, axes, tilt, speed, except}`: putar isi elips di bidangnya (label piringan hitam); `axes` = jari-jari ÷ lebar foto, `speed` derajat/frame.
- **garis barang (`nopaint`) boleh digambar longgar**: `grade.trim` melepas tepi yang warnanya sama dengan dinding di dekatnya. Lubang tembus (tengah piringan, sela gagang) dan kaca yang memantulkan dinding: kurangi dengan `minus`.
- **grade cat**: `{paint: "#12b5b0", protect: "orang", nopaint: {...}, dim, vignette}` mengecat ulang dinding **merah** tanpa menyentuh orang; `dim`/`vignette` hanya meredupkan latar.
- **layer tambahan**: `shadow: 0.55, shadow_px` (bayangan lembut agar potongan menapak); `photo: "@noise"` + `into` = semut TV.
- **zoom** (tingkat atas): `{photo, mask, on, from, ease}`: kamera masuk ke `mask` (layar TV) yang berisi frame 0, sehingga akhir = awal.
- **mood**: `dark` (bawaan) `retro` (city-pop, ±124 BPM), atau `disco` (disco-house cerah, 128 BPM, 64 beat = tepat 30 dtk) untuk `music: auto`.
- **music**: `auto` (musik orisinal bawaan), nama file, atau `null` (bisu, untuk menempel lagu di TikTok/Instagram; pakai BPM lagunya).

## 7. Alat

| Perintah | Guna |
|---|---|
| `sh tools/setup.sh` | pasang pustaka + model segmentasi (sekali per mesin); `setup.sh potret` menambah BiRefNet-portrait (973 MB) untuk memotong orang |
| `sh tools/new_edit.sh <proyek> foto…` | salin foto, draf `edit.json`, peta koordinat `out/photos.jpg` |
| `python3 tools/panggung.py <proyek> foto… [--latar kamar.jpg]` | foto orang → potongan bersih, ruangan kosong, `stage.json`, `film.py` |
| `python3 film.py --lembar` · `--at 5,8` · (kosong) | di folder proyek panggung: 28 still · still ukuran penuh · video 30 dtk |
| `python3 tools/beats.py <proyek> lagu.mp3 --start 42` | potong lagu tepat di ketukan, isi `bpm` |
| `python3 engine/render.py <proyek> --masks` | semua masker di atas fotonya |
| `… --grades p3` · `--sheet` · `--at 5,8` | preset warna · satu still per potongan · still ukuran penuh |
| `python3 engine/render.py <proyek>` | `out/video.mp4` 1080×1920, 30 fps, H.264 |

## 8. Jebakan

- **Gedung/papan bolong** di jendela gelapnya → `"close": 14, "fill": true`.
- **SAM mengambil terlalu banyak/sedikit** → tambah titik 0 di yang salah, titik 1 di bagian yang hilang; untuk benda utuh pakai `box`. Bentuk lurus selalu lebih rapi dengan `poly`.
- **Pinggiran warna langit** pada potongan → `"grow": -1` atau `-2`.
- **`slide` meninggalkan sisa** → masker benda terlalu sempit: longgarkan, `"grow": 1`. Bercak di tempat lain → masker terlalu luas.
- **Kabel/pagar tipis** tidak tertangkap SAM → `color` atau `luma`.
- **Potongan melayang**: benda yang aslinya terpotong tepi foto harus menempel di tepi layar juga; benda utuh boleh melayang (mesin ATM di referensi melayang, dan itu bagus).
- Tulisan/wajah penting jangan ditaruh di y > 1480 atau x > 900 (tombol aplikasi).
