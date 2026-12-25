# Vlog Masking: gaya vlog "day in my life" serba masking

Satu hari diringkas ±19 detik. **Setiap perpindahan adegan punya trik**: benda, orang, atau layar di klip sekarang menjadi pintu ke klip berikutnya. Yang menyatukan semuanya adalah HUD kecil yang tidak pernah pindah (`vlog / day in my life ★` di kiri, jam + kegiatan di kanan).

Dibedah frame demi frame dari satu video referensi (18,6 dtk, 558 frame, 30 fps, 16:9, ±25 klip). Angka "ukur" di bawah dari frame dan audionya.

## 1. Peta referensi

| Detik | Adegan | Trik | Di `film.json` |
|---|---|---|---|
| 0,0–0,5 | kamar kosong → orang muncul | ruangan kosong 2–3 frame, lalu orang berkedip sebagai siluet putih | `isi: kilat` + klip `kosong` |
| 0,1–1,5 | "DOMAIN" "EXPANSION" | judul raksasa **di belakang** orang, masuk dengan glitch magenta/hijau 4–5 frame | `isi: judul` |
| 0,9–3,0 | jari ditarik → bingkai tangan | celah jari jadi garis, garis jadi jendela ke klip berikutnya, jendela membuka penuh dalam ±6 frame | `masuk: portal` |
| 3,3–5,0 | "TOKYO" di 4 lokasi | huruf tersingkap di belakang orang yang berjalan; lokasi ganti tiap beat, **posisi orang di layar menyambung** | `isi: kata` |
| 5,0–6,6 | pakai sepatu → melangkah di gang | potong pada gerakan yang sama; kamera menengadah, cepat lalu melambat, kabur gerak | potong polos + `laju` |
| 6,1–7,3 | sarapan | piring + tangan masuk dari kiri, gelas dari atas, **latar menyusul**; benda berkilat putih 2–3 frame | `masuk: benda` |
| 7,3 | habis | potong ke piring kosong, kamera tidak bergeser | potong polos |
| 7,8–8,3 | taman | pohon tumbuh dari bawah, lalu gedung, terakhir langit | `masuk: benda`, `dari: bawah` |
| 8,6 | peron | kabur zoom 2 frame | `masuk: zoom` |
| 9,2–10,6 | dunia di belakang badan | kotak klip lain di belakang orang, 70 % → 80 % → 86 % layar, lalu penuh | `isi: panel`, lalu `isi: orang` |
| 11,0–11,8 | jajan | orang meledak jadi siluet putih bercahaya; dari situ jajanan membesar; bungkusnya mengempis stop motion | `masuk: siluet`, `isi: tempel` |
| 11,8–12,6 | minuman | tuang → minum, potong pada benda yang sama | potong polos |
| 12,5–14,3 | belanja | tas naik dari bawah, latar berganti, barang jatuh masuk satu-satu, tas membesar jadi tembus pandang | `masuk: prop`, `isi: belanja` |
| 14,4–15,5 | makan malam | makanan lenyap satu per satu tiap ±0,2 dtk | `stop` |
| 15,6–16,4 | mundur dari laptop | adegan tadi ternyata video di layar laptop | `masuk: layar` |
| 16,7–17,1 | siluet lewat | pose putih berkedip 2–3 frame, terakhir berbentuk pose adegan berikutnya | `isi: hantu`, `masuk: stiker` |
| 17,2–18,6 | lampu ditarik | gelap dalam 6 frame; "good ★ thank you for watching !! ★ night" diketik | `isi: gelap` + `penutup` |

## 2. Aturan yang membuat gayanya terasa

1. **Tidak ada dissolve antar-adegan.** Berpindah hanya lewat potongan, benda, atau siluet. Yang boleh pudar cuma tas belanja di akhir.
2. **Irama**: ±128 BPM, pembuka ±10 beat tanpa musik penuh, lalu musik masuk bersamaan dengan HUD. Potongan utama jatuh di ketukan (ukur: ±1 frame); 4–6 potongan sengaja di luar ketukan supaya tidak seperti metronom.
3. **Benda duluan, tempat menyusul.** Benda masuk 1–1,6 beat sebelum latarnya, langsung di posisi akhir.
4. **Kamera diam** di klip yang akan dipotong bendanya; kamera bergerak hanya di klip berjalan.
5. **HUD terkunci** di tengah tinggi layar, putih polos, tanpa kotak dan tanpa animasi. Jam dan kegiatannya ganti tepat di potongan.
6. Tiga suara huruf saja: judul padat tepi rontok (Anton) · kata kota campuran swash + piksel warna krem `#FFFAE4` (IM Fell Italic + Pixelify Sans) · HUD rapat (Arimo, jarak huruf −6 %).
7. Warna asli yang segar: hitam pekat (p5 ±0,05), terang bersih (p95 ±0,90), detail tegas. Malam boleh gelap sekali. Mesin mengaturnya otomatis (`warna`, bawaan 0,8; 0 = apa adanya).

## 3. Daftar syuting

Rekam 5–8 detik per klip, 4K atau 1080p, 30/60 fps, semua dengan arah layar yang sama. Tripod/HP bersandar untuk yang bertanda ◆. **Wajib** = tanpa ini gayanya hilang; sisanya pilih 5–8.

| Klip | Cara merekam |
|---|---|
| **tangan** ◆ wajib | Duduk menghadap kamera. Ujung telunjuk + jempol kedua tangan bertemu di depan dada, tahan 1 dtk; tarik kiri-kanan (masih mencubit), tahan; buka jadi huruf L (bingkai), tahan 1 dtk; tarik kedua tangan keluar layar. Kedua tangan selalu terlihat, lengan baju jangan menutupi jari. Ucapkan judulnya sambil bergerak kalau mau suaranya dipakai |
| **kosong** ◆ | Kamera yang sama persis, orangnya keluar. 2 detik cukup |
| **lewat1–4** ◆ wajib | Berjalan menyamping dari kiri ke kanan melewati layar di 3–4 tempat berbeda, jarak kamera dan tinggi badan di layar sama. Latar beda warna (siang, sore, malam) |
| sepatu / langkah | Dari atas: memakai sepatu lalu mulai melangkah. Lalu di luar: kamera menunduk ke kaki yang melangkah, terus menengadah ke jalan |
| **sarapan / habis** ◆ wajib | Meja dari atas-depan: piring penuh (tangan memegang piring), jangan geser kamera, makan, rekam lagi saat kosong |
| **pemandangan** | Langit terang di atas, gedung/gunung di tengah, pohon di bawah. Tiga lapisan harus jelas batasnya |
| **peron** ◆ wajib | Membelakangi kamera, rapikan rambut, lalu berbalik ke kamera dan maju selangkah. Badan utuh sampai pinggang, latar kontras dengan baju |
| tempat1–3 | Tempat paling fotogenik, mana saja |
| jajan ◆ | Tangan memegang jajanan di tengah-bawah layar; satu klip utuh, satu setelah digigit/bungkusnya diremas |
| tuang / minum | Menuang di gelas, lalu meminum dari gelas yang sama |
| tas + barang | **Foto** tas dari depan dan 2–3 barang satu per satu, latar polos |
| makan ◆ | Kamera terkunci dari awal sampai piring kosong. Rekam terus; tangan keluar layar setiap habis satu suap |
| laptop ◆ | Laptop/HP/TV menyala, layarnya utuh terlihat |
| kamar ◆ | Duduk di kasur, meraih saklar atau tali lampu |

## 4. `film.json`

`template/film.json` = resep lengkap 40,5 beat yang sudah teruji. Waktu adegan memakai `lama` (beat), jadi adegan boleh dihapus tanpa menghitung ulang.

- **`ukuran`** `[1080, 1920]` atau `[1920, 1080]`. **`turun`** = beat saat musik masuk (bilangan bulat). **`lagu`** `"auto"` (musik orisinal bawaan) · berkas · `null`. **`efek`** 0–1 volume efek suara.
- **`klip`**: `"nama": "berkas"` atau `{file, mulai (dtk), laju, crop {center, zoom}, warna, suara (0–1, pakai suara aslinya), utama, masker}`.
  - `laju`: angka, atau `[[beat, laju], …]`. Di atas ±1,5 otomatis kabur gerak.
  - `masker`: nama → spec masking-style (`sam`, `poly`, `auto`, `not`, `minus`, …; lihat kepala `masking-style/engine/masks.py`). **Koordinat 0..1 terhadap layar** (baca dari `--kisi`). `pada: dtk` = ambil masker dari detik itu; `hidup: true` = dihitung ulang tiap frame (lambat).
  - `ikut: true` (+ `pada: dtk`) = masker satu frame yang mengikuti gerak kamera genggam. `{"langit": 0.42}` = semua yang ada di depan langit (pohon, tiang, gedung), dihitung tiap frame; angkanya garis cakrawala. Langit senja/mendung yang tidak biru: tambah `"luma": [150, 185]` (benda di bawah angka pertama, langit di atas angka kedua).
  - `halus: true` = gerak lambat dihaluskan (untuk `laju` di bawah 1). `jepit: true` = `portal` dari celah telunjuk-jempol SATU tangan.
  - `kotak: [lebar, tinggi]` (bagian layar) = klip dirender dengan bentuk lain, mis. `[1, 0.3333]` untuk baris `tumpuk`.
  - masker `"orang"` selalu tersedia (matting video, ikut bergerak). `utama: false` bila semua orang harus ikut.
  - Satu berkas boleh jadi beberapa klip dengan `mulai` berbeda.
- **`adegan`**: `{klip, lama, hud: [jam, kegiatan], masuk, isi, stop + tiap, dorong: [1, 1.04], pusat: [x, y], goyang}`. `goyang: 0.004` = getaran tangan halus, wajib untuk foto supaya tidak terasa beku. Tanpa `hud` = HUD tidak tampil. `stop` = daftar detik atau nama klip.
- **`masuk`** (transisi ke adegan ini, digambar di atas ekor adegan sebelumnya):

| jenis | isi |
|---|---|
| `portal` | `buka` (6 frame), `titik: [[dtk, [[x,y]×4]], …]` bila deteksi tangan gagal: telunjuk kiri, telunjuk kanan, jempol kanan, jempol kiri |
| `lubang` | `masker` benda di adegan SEBELUMNYA (tutup, piring, papan): benda itu jadi lubang ke adegan ini lalu menelan layar; `lama`. `selam: true` = kamera ikut masuk ke lubangnya (lensa kacamata, lubang patung, logo bundar); `juga: [masker]` = lubang tambahan, mis. lensa kedua |
| `benda` | `lama`, `kilat` (frame), `benda: [{masker, dari: kiri/kanan/atas/bawah/pop, mulai, lama, lenting, kilat: false}]` (terakhir = paling depan) |
| `zoom` · `stiker` · `siluet` · `prop` | `siluet`: `klip` bila orangnya berasal dari `isi: orang`. `prop`: memakai `tas` dari `belanja`, atau `benda: {klip, masker, di, tinggi}` |
| `layar` | `layar: [[x,y]×4]` kiri-atas, kanan-atas, kanan-bawah, kiri-bawah; `lama`; `depan: [masker]` yang menutupi layar; `ikut: true` bila kameranya bergerak; `masker` = bagian layar yang tidak tertutup daun/tiang. `lain: [{klip, layar, di: [x, y]}]` = layar lain di dinding yang sama, isinya dipotong pas; `sampai: beat` + `tiap` = padam satu per satu, kembali ke tayangan aslinya |

- **`isi`** (efek di dalam adegan, `beat: [mulai, selesai]` dihitung dari awal adegan):

| jenis | isi |
|---|---|
| `judul` | `teks, lebar, tinggi, y, warna`. Langit putih menelan judul putih: pakai `"#16130F"`. Kata pendek terbaik (3–9 huruf) |
| `kata` | `teks` sama di semua adegan berurutan, `arah: kanan/kiri`, `penuh`, `warna: "#rrggbb"`, `bayang` 0–1 (langit terang), `sapu: [beat0, beat1, x0, x1]` (tersingkap sendiri, untuk foto tanpa orang lewat), `depan: true` (di depan segalanya) |
| `kilat` | `kosong` (klip ruangan kosong) |
| `panel` | `klip: […]`, `beat: […]` satu per kotak, `ukuran` |
| `orang` | `klip`, waktunya melanjutkan adegan sebelumnya; `skala, di` |
| `tempel` | `klip` atau `lembar + tiap` (stop motion), `masker`, `di` (tengah-bawah), `tinggi`, `dari: pop/bawah` |
| `belanja` | `tas {klip, masker, di, tinggi}`, `barang: [{klip, masker, tinggi}]`, `mulai`, `tiap` |
| `hantu` | `klip`, `waktu: [dtk, …]` |
| `paralaks` | `masker, skala: [1, 1.08], pusat, geser`: benda depan foto bergerak lebih cepat daripada latarnya |
| `jalan` | `masker, jalur: [[beat, x, y, skala], …], tambal: [dx, dy], pegang`: benda di foto benar-benar berjalan; bekasnya ditambal dari bagian foto sejauh `tambal`. Awali jalur dengan beat negatif bila adegan masuk lewat `lubang` |
| `tumpuk` | `klip: […], beat: […]`: foto mendatar masuk satu per satu sebagai baris (klipnya memakai `kotak`) |
| `gelap` · `penutup` | `penutup`: `kiri, tengah, kanan` |

### Kalau rekamannya seadanya

Terbukti dengan 8 klip jajanan (genggam, tanpa tripod, tanpa klip khusus). Cari pengganti di bahan yang ada, jangan memaksakan adegan "di rumah":

| Trik referensi | Pengganti |
|---|---|
| bingkai dua tangan | satu tangan mencubit ke arah kamera (`jepit`) |
| kata di belakang orang berjalan | kata di langit, tersingkap saat kamera menyapu lewat pohon/tiang (`{"langit": …}` + `penuh` + `bayang`) |
| laptop | videotron, papan kosong, HP, kaca (`layar` + `ikut`) |
| makanan habis satu per satu | makanan **dirakit** satu per satu (`stop`) |
| potong pada benda yang sama | benda bundar/berwarna rata jadi `lubang` ke isinya |
| lampu dimatikan | tangan menutup mata, lalu `gelap` |

Kalau bahannya kebanyakan **foto** (perjalanan, 16 foto + 9 video pendek, sudah terbukti 22,7 dtk):

| Kebutuhan | Cara |
|---|---|
| foto terasa beku | `goyang` + `dorong` + `paralaks`, paling lama 3–4 beat per foto |
| pindah tempat | `lubang` + `selam`: lensa kacamata → bandara, lubang patung → kota berikutnya, logo gelas → pegunungan |
| orang sedikit | bendanya yang tampil: papan petunjuk, kursi, air terjun, patung, gelas (`benda`) |
| nama kota | `kata` + `sapu` di langit; bila langitnya sempit, satu kata di belakang gedung dan satu `depan` |
| foto rombongan mendatar | `tumpuk` tiga baris |
| penutup | dinding videotron yang memutar ulang semua tempat (`layar` + `lain` + `sampai`), lalu `gelap` |

HUD jatuh tepat di wajah atau tulisan penting: geser `crop` klipnya, jangan HUD-nya. Latar ramai: `"hud": {"bayang": 0.6}` di tingkat film.

Contoh lengkapnya `template/jajan.json` (19 adegan, 45 beat) dan `template/trip.json` (18 adegan, 48,5 beat, kebanyakan foto); `mulai`, `sam`, `poly`, dan `layar` harus disesuaikan dengan klipnya.

Kamera genggam aman untuk `benda`, `judul`, `panel`, `orang`; benda lain beri `ikut`. Orang yang sebagian tertutup meja jangan dipindah ke latar kosong: bagian yang tertutup akan bolong. Besarkan dengan `skala` sampai bolongnya keluar layar.

## 5. Alat

| Perintah | Guna |
|---|---|
| `sh tools/setup.sh` | sekali per mesin (±350 MB) |
| `python3 tools/siap.py <proyek> klip…` | rotasi, fps, HDR iPhone dibereskan; `out/klip.jpg` + dugaan peran; draf `film.json` |
| `python3 engine/vlog.py <proyek> --kisi a,b` | klip di atas kisi untuk membaca koordinat |
| `… --masker` · `--lembar` · `--at 5,12.5` · `--hanya 0,14-17` · `--cepat` | semua masker · 3 still per adegan · ukuran penuh · render ulang adegan itu saja · video setengah ukuran |
| `python3 engine/vlog.py <proyek>` | `out/video.mp4` H.264, ±−14 LUFS |
| `python3 ../masking-style/tools/beats.py <proyek> lagu.mp3 --start 42` | lagu sendiri: BPM terdeteksi, mulai tepat di `turun` |

Render pertama ±2 menit (masker dihitung sekali lalu disimpan di `.cache/`), berikutnya jauh lebih cepat. Uji 1280×720, 18 dtk, 4 inti: 1 mnt 40 dtk.

## 6. Jebakan

- **Jendela jari melompat** → jari keluar layar atau kabur. Pakai `titik`, atau geser `mulai`.
- **Kata langsung penuh** → orangnya tidak pernah masuk layar di adegan itu (mesin memberi peringatan). Geser `crop`/`mulai`.
- **Lapisan pohon/gedung bercelah saat naik** → masker lapisan belakang jangan dikurangi lapisan depan; biarkan ia memanjang di belakangnya.
- **Layar nyaris putih saat latar menyusul** → kilat jatuh di benda yang terlalu besar. Sisakan kilat di satu benda utama, sisanya `"kilat": false`.
- **Foto yang sama di dua adegan melompat** → samakan `dorong` dan `paralaks` awal adegan kedua dengan akhir adegan pertama.
- **Tas transparan/tali tipis** di tepi orang ikut pudar → wajar untuk 1–4 beat; kalau mengganggu pilih klip dengan latar lebih kontras.
- **Barang dari `auto: subject` salah ambil** → foto barangnya di latar polos, atau beri `sam` + `box`.
- Klip mendatar di video tegak: orang dan tangan di pinggir terpotong. Rekam sesuai arah akhirnya.
- Lagu yang sedang tren: lebih aman ditempel di aplikasi (`"lagu": null`, BPM disamakan) daripada ditanam di berkas.
- Merek, logo, dan wajah orang lain di latar: potong atau pilih klip lain.
