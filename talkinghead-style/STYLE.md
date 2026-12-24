# Talking Head: gaya edit wajah bicara + tipografi gerak

Seseorang bicara ke kamera, lalu suaranya terus jalan di atas b-roll. Kata-katanya hidup **di dalam** gambar: kata besar berdiri di belakang orangnya, huruf kecil datang berserakan, garis tangan menandai yang penting.

Dibedah dari satu video referensi (50,48 dtk, 1.262 frame, 25 fps, 1276×718). Angka di bawah hasil ukur frame dan audionya, kecuali yang ditandai **(saran)**. Peta shot lengkap: `notes/referensi.md`. Semua gerak bisa dilihat dan dimajukan per frame di `demo/index.html`.

Ukuran huruf = ukuran font dibagi tinggi frame (%T). Satuan px berlaku di lebar 1276.

## 1. Lima aturan yang membuat gaya ini

1. **Teks milik adegan, bukan tempelan.** Kata hero ada di belakang orang; kepala menutupi 1–2 huruf. Di b-roll teks ikut bergerak dan membesar bersama kamera. Di shot bicara teks diam.
2. **Satu kata hero per gagasan.** 14 kata hero dalam 50 dtk (±1 per 3,6 dtk). Sisanya kecil dan tenang.
3. **Campur minimal dua huruf dalam satu frasa.** Kata sambung tipis miring, kata makna tebal: *everyone's a* **DIRECTOR**.
4. **Gerak 12,5 fps di atas video 25 fps.** Hero, garis tepi, dan coretan berubah tiap 2 frame. Hanya huruf kecil yang bergerak tiap frame.
5. **Potongan ikut kalimat, bukan ketukan.** Jarak potongan ke ketukan 123 BPM nyaris sama dengan acak.

## 2. Huruf

| Suara | Font (OFL) | Tugas | Ukuran | Spasi huruf |
|---|---|---|---|---|
| Tegas | **League Spartan 900** | hero dan pernyataan | hero 16–60 %T, pendukung 6–11 %T | −0,03 s.d. −0,04 em |
| Rasa | **Instrument Serif Italic** | kata sambung, kata emosi | 10–12 %T, hero 32–40 %T | −0,02 em |
| Bisik | **Kalam 400** | catatan samping | 5–8 %T, sekali 12 %T | +0,01 em, miring naik 5–6° |
| Datar | **Pixelify Sans 400** | caption kalimat biasa | 6 %T | 0 |

- Font dicocokkan dengan menumpuk bentuk huruf ke frame (IoU: League Spartan 0,96; Kalam 0,87; Instrument Serif 0,70; Pixelify Sans 0,67; masing-masing tertinggi dari 6–8 kandidat).
- Huruf kecil semua. KAPITAL hanya untuk hero yang diteriakkan: DIRECTOR, ZERO, FLOODED, STOP, YOU.
- Baris ditumpuk rapat sampai hampir bersentuhan, baris kedua menjorok ke kanan. Tanda baca ikut: `sudden?`, `tool.`, `eye.`
- Tepi hero sedikit bergerigi, seperti cetakan kasar. Teks kecil tetap halus.
- Tidak ada kotak, bayangan, atau garis luar pada teks.
- Catatan samping tidak pernah diucapkan: "not kidding.", "taste > tools", "same thing, honestly".

## 3. Warna

| Hex | Dipakai untuk |
|---|---|
| `#0A19CC` biru | hero di atas langit pucat, dinding, pantai; garis tepi kedua |
| `#F1E103` kuning | garis tepi, lingkaran, garis bawah, coretan; sedikit kata (everyone, locked, tool., scrolling) |
| `#F7F5F3` putih tulang | semua kata sambung; hero di atas latar gelap |
| `#4D88FD` biru muda, `#04065D` biru tua | hanya di dalam sapuan warna hero |
| `#151216` hampir hitam | latar dinding kalender |

Baju biru bergaris si pembicara senada dengan palet. Gambarnya sinematik: bayangan dingin, sorot lembut, sudut frame gelap.

## 4. Kosakata gerak

### Hero masuk ("slam")
- Mulai jauh lebih besar dari layar lalu menyusut: **4,6× · 4,6× · 2,7× · 1,4× · 1,1× · 1×**, tiap angka ditahan 2 frame. Versi pendek: **1,5–1,75× · 1,2× · 1×**.
- Huruf muncul acak selama 3 langkah pertama.
- **Sapuan warna** berjalan bersamaan: biru → kuning → biru muda → kuning → putih → warna akhir. 2–3 pita terlihat sekaligus, batasnya sobek berbintik, arahnya miring. Warna akhir terkunci setelah **13–14 frame**. Bila warna akhirnya putih, pita sebelumnya biru.

### Huruf kecil ("scatter")
- Urutan acak. Tiap huruf ±5 frame: memudar masuk sambil naik 12 px, melambat di akhir. Satu kata selesai 10–14 frame.
- Frasa panjang: urut dari kiri mengikuti ucapan.
- Keluar: hilang saat potongan, atau memudar 3–4 frame.
- Variasi: melengkung di atas kepala (`separates`), miring mengikuti dinding (`is your own`), daftar bertangga 5 baris (`it / doesn't / really / matter / if you're`).

### Garis tepi orang
- Garis 2,2 px, ±10–15 px di luar tubuh, muncul 1–2 frame setelah potongan. Bentuknya longgar dan **sedikit terlambat** mengikuti gerak; jangan dirapikan.
- Kuning umumnya; biru di latar cerah atau hangat.
- Momen kunci: tiga lapis: kuning tipis, biru 4,4 px, kuning tebal 7,4 px. Hanya 2× dalam video.
- Tidak di semua shot. Shot bicara biasa sering tanpa garis.

### Coretan tangan
Semua kuning, ±6 px, tergambar 6–10 frame: garis bawah bolak-balik, coret kata (`agencies`, `degrees`), lingkaran dua putaran (`2027`, papan di bukit).

### Khusus, masing-masing sekali
- Garis biru mendatar mengisi siluet dari atas ke bawah (±12 frame).
- Gambar ditempel miring satu per satu di sekeliling kepala, 6 gambar dalam ±20 frame.
- **Dinding kalender** (3,6 dtk): kisi melengkung di ruang gelap, tiap kata punya satu klip yang membesar dari titik, kamera meluncur ke kata berikutnya.

### Caption
Kata bertambah satu per satu. Baris yang sudah lengkap berada di tengah, jadi tepi kirinya tetap. Garis dasar ±92 %T. Hanya untuk kalimat yang tidak punya teks besar.

## 5. Pindah shot (29 kali)

| Jenis | Jumlah | Resep |
|---|---|---|
| Potongan keras | 12 | bawaan; juga untuk crop lebih dekat dari shot bicara yang sama |
| **Dorong kilat** | 9 | 4 frame: gelap 55 % → terlalu terang 157 % → layar terbelah separuh lama/baru → shot baru mengendap dari blur. Datang dari kanan 4×, atas 3×, kiri 2× |
| Sabetan blur | 5 | 1–2 frame terseret; masuk/keluar bagian baru |
| Coretan | 2 | gulungan garis menutupi potongan 3–7 frame, sekali biru sekali kuning |
| Garis miring | 1 | garis putih tipis ±40°, 8 frame, tepat di kata "but" |

## 6. Irama dan suara

- 30 shot, rata-rata 1,7 dtk, terpendek 0,8 dtk. Wajah bicara 31 %, b-roll 62 %, dinding kalender 7 %.
- Shot bicara selalu kembali di titik penting: pembuka, balikan, klaim, CTA.
- Caption mengikuti suara (median 0,04 dtk lebih dulu). Sebagian besar hero mulai dalam 0,1 dtk dari ucapannya. Ketelitian penyelarasan suara ±0,3 dtk, jadi jangan dianggap presisi.
- Musik ±123 BPM, rata terus (LRA 1,5). Mix akhir −14,5 LUFS, puncak −0,6 dBFS. Banyak potongan disertai lonjakan bas dan desis, sesuai dengan efek whoosh/hit; dari audio campuran tidak bisa dipastikan mana efek dan mana musik.

## 7. Tata letak

**16:9 (referensi).** Orang di tengah, badan mengisi ±40 % lebar. Kata pembuka di kiri setinggi dahi, hero di kanan setinggi dagu, catatan samping kanan atas, caption bawah tengah. Hero selebar layar (61–72 %) berpusat di belakang orang.

**9:16 (dipakai di `edits/lampu-pohon-natal`, 1080×1920).** Ukuran font dalam px.

| Bagian | Letak | Ukuran |
|---|---|---|
| Kata sambung (serif) | garis dasar y 230–340, kiri x 70–100 | 112–190 |
| Hero di belakang kepala | garis dasar y 440–700, lebar maks ±1.000 | 280–800 |
| Kata pendamping | kolom kiri di samping kepala, x 34–400, y 900–1.050 | 120–170 |
| Caption | garis dasar y 1.476, dan **di bawah dagu** | 78–92 |
| Isi b-roll | y 480–1.480 | |

- Teks tidak boleh lewat mulut atau dagu. Kepala di rekaman ponsel biasanya sampai y ±1.350, jadi hampir semua teks naik ke atas kepala atau ke kolom samping.
- Zoom ke atas (`y: 0`, `z` 1,12–1,2) justru menambah ruang di atas kepala.
- Pohon atau gambar pendukung berdiri di kolom kiri, juga di belakang orangnya.

## 8. Bentuk naskah

1. 0–3 dtk: pertanyaan yang menyebut perasaan penonton.
2. 3–9 dtk: dilebihkan jadi daftar, satu sebutan per shot.
3. 9–20 dtk: balikan "tapi", lalu sebabnya. Contoh satu kata di dinding kalender.
4. 20–24 dtk: jebakannya; layar penuh gambar.
5. 24–33 dtk: klaim utama.
6. 33–43 dtk: jawabannya dalam tiga bagian, ditutup satu kata raksasa.
7. 43–50 dtk: tawaran, satu kalimat isi, lalu "comment …" yang dilingkari.

## 9. Bahan dari pembicara (saran)

- Satu klip bicara 40–60 dtk, suara bersih, latar polos, ada ruang kosong di kiri atau kanan kepala.
- 8–14 klip b-roll 2–4 dtk dengan satu sisi kosong.
- Baju polos/bergaris berwarna kuat.

## 10. Jebakan

- Hero di depan wajah merusak seluruh gaya. Butuh masker orang per frame; rambut dan tangan ikut diperiksa.
- Semua kata dibuat besar = tidak ada yang besar.
- Biru `#0A19CC` tenggelam di latar malam; pakai putih atau kuning.
- Kilat 157 % cukup satu frame. Jangan beruntun: aman bagi penonton peka cahaya bila ≤3 kilatan per detik.
- Yang ditiru tata bahasanya. Naskah, rekaman, dan wajah referensi milik pembuatnya dan tidak disimpan di repo.

## 11. Dari rekaman ke video

Butuh: ffmpeg, Node + Playwright, dan `pip install numpy scipy opencv-python-headless onnxruntime`. Model diunduh sendiri saat pertama dipakai (±480 MB, ke `~/.cache/talkinghead`).

1. Buat `edits/<slug>/kerja/`, salin `index.html` dari `edits/lampu-pohon-natal/`.
2. Cari jeda bicara (`silencedetect`), tulis `ucapan.json` sesuai yang **benar-benar terucap**, lalu `align.py` → waktu tiap kata.
3. `python3 talkinghead-style/engine/prep.py rekaman.mp4 edits/<slug>/kerja`. ±1 dtk per frame. Untuk mempercepat, jalankan beberapa rentang `--dari/--sampai` sekaligus.
4. Tulis `film.js`: tiap `shot(mulai, selesai, transisi, 1 bila ada wajah, gambar)` memakai detik rekaman asli. Daftar shot sekaligus menjadi daftar potongan suara, jadi jeda panjang hilang dengan sendirinya.
5. `node talkinghead-style/engine/render.mjs edits/<slug> --at 12,85,300` untuk still; tanpa `--at` untuk film bisu (34 dtk video ≈ 80 dtk).
6. `python3 talkinghead-style/engine/mix.py edits/<slug> rekaman.mp4` → `out/<slug>.mp4`, −14 LUFS. `--tanpa-musik` bila lagunya dipasang di aplikasi.

Latar ruangan apa pun dipetakan ke biru malam (`latar()` di `prep.py`), supaya pintu, tirai, dan dinding tidak bertengkar dengan teks. Orangnya tetap warna asli, hanya kontras sedikit.

Yang sudah pernah salah:
- Tangan yang bergerak cepat jadi tembus pandang di matte → `tangan()` memulihkannya dari warna kulit, hanya di sisi kiri bawah. Bila pembicara memakai tangan kanan layar, sesuaikan batasnya.
- Filter suara menunda 30 ms → `mix.py` mengukur dan menggeser balik.
- JPEG dari browser memakai matriks warna BT.601 → `render.mjs` mengubahnya ke BT.709; tanpa itu kuning jadi oranye.
