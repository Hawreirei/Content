# Gaya Cozyfood — library animasi masak yang hangat (1.0)

Adegan masak pendek di dapur kayu tepi kolam: bahan segar, api, uap, tangan yang bekerja. Tampilannya seperti **sel anime di atas latar cat gouache**, tetapi setiap benda adalah model 3D yang dihitung kode. Karena itu bentuk, warna, dan jumlah benda tetap sama dari frame ke frame.

Lahir dari satu video referensi buatan AI (`notes/referensi.md`). Yang diambil: urutan masak, potongan cepat, sudut kamera dekat, suara ASMR. Yang diperbaiki: benda yang berubah bentuk, warna kuah yang loncat, garis yang berkedip, alat yang bergerak tanpa tangan.

## Isi library

| Path | Isi |
|---|---|
| `lib/` | Library-nya. Satu pintu: `import { … } from 'cozyfood'` |
| `KATALOG.md` | Gambar + kode 85 aset. **Lihat ini dulu sebelum membuat benda baru** |
| `template/film.js` | Film contoh yang disalin `new_film.sh`: sup tahu wortel, 9 adegan siap pakai, 9,6 dtk |
| `contoh/udang-galah/` | Film besar dengan adegan buatan sendiri: 30 adegan, 29,6 dtk |
| `demo/` | `sup-tahu.jpg` dan `sheet.jpg` (udang galah): satu still per adegan · `katalog-*.jpg` |
| `tools/` | `setup.sh`, `new_film.sh`, `render.mjs`, `mix.py`, `selesai.sh`, `cek.py`, `katalog.py`, `suara.py` |

Film hanya berisi `film.js`. Mesin dan aset tidak disalin, jadi perbaikan di `lib/` langsung dipakai semua film.

## Aturan tetap

1. **Tanpa ElevenLabs, dan tanpa layanan AI pembuat gambar, video, musik, atau suara.** Gambar dari `lib/*.js`, musik dan suara dapur dari `tools/suara.py`. Tidak ada sampel.
2. **Semuanya fungsi tertutup dari `t`.** Tidak ada jam, `Math.random`, atau keadaan yang menumpuk. Frame mana pun bisa dirender sendiri, dan hasilnya sama setiap kali.
3. **Tekstur garis dan kertas diam.** Tekanan pena dan serat kertas menempel di layar; tidak ada garis yang "mendidih".
4. **Setiap alat dipegang tangan**, atau diam. Kalau tangannya tidak muat di bingkai, buang alatnya.
5. **Warna berubah hanya karena dimasak**: `set(matang, gosong)` pada udang, `brown()` pada mentega, `uP` pada daging. Perubahannya terlihat di layar, bukan di antara potongan.

## Tampilan (nilai terkunci)

Urutan satu frame, semuanya di `lib/engine.js`:

bayangan matahari 2048² → tampak cermin untuk pantulan → warna + normal + kedalaman → bayangan sentuh (SSAO) → tinta → cairan → api, uap, percikan → cahaya volumetrik → kabur jarak → pendar → kabut, LUT warna, vinyet, serat kertas.

| Bagian | Nilai | Di mana |
|---|---|---|
| Bayangan | 3 nada dengan goyangan kuas, ditambah celah gelap di antara benda | `FRAG`, `AO` |
| Tinta | 1,12 px; warna = gelapnya permukaan itu sendiri + `#1A110E` | `COMP` |
| Kabur jarak | mulai 5 satuan dari titik fokus, penuh di 9, paling banyak 0,20 | `dof` |
| Kabut | mulai 11 satuan, 0,045 per satuan, paling banyak 0,09, `#B4D8CE` | `haze` |
| Bercak daun | `dap` 0,24 dapur · 0,14 dekat · 0,20 api. Lebih dari 0,3 membuat makanan kusam | `LIGHT` |
| Vinyet | 0,34 | `vig` |
| Render | 1080×1920, 60 fps, `ss` 1,5 lalu diperkecil | `render.mjs` |

### Enam teknik inti

1. **Instancing prosedural.** Semua yang banyak jumlahnya memakai `inst(geo, mat, n, fn)`: rumput tepi kolam (3.200 helai), alang-alang, bunga, batu, atap gubuk, kerikil, arang, irisan bawang, cabai, lada, daun bawang, percikan. Satu bentuk, ribuan salinan, letaknya dari `rng`. Irisan yang jatuh digerakkan satu per satu lewat `userData.at(i, p, r, s)`.
2. **Tekstur PBR.** 13 bahan di `maps.js`: kayu dek, talenan, kulit kayu, tanah liat, batu, besi, tanah, bambu, anyaman, baja, cangkang, daun, kulit tangan. Tiap bahan punya warna, normal, kekasaran, tinggi, dan celah, dihitung sekali pada 1024² saat pertama dipakai. Tidak ada berkas gambar. Kilapnya GGX yang **dipotong tegas**, jadi tetap terlihat seperti anime.
3. **Pantulan datar.** Adegan dirender ulang dari kamera yang dicerminkan di permukaan air, paling banyak 3 cairan per adegan, setengah resolusi. Kuatnya mengikuti sudut pandang (Fresnel) dan bergelombang mengikuti riak. Pantulan kolam dicampur 62 % ke `#2A8C9A` supaya airnya tetap toska walau yang dipantulkan rumput kuning.
4. **Pendar dari yang menyala saja.** Kanal alfa menyimpan `glow`. Api, bara, dan kilau asli masuk ke piramida 5 tingkat; kain putih dan piring tidak ikut bersinar. Bagian yang terlalu terang dibulatkan, jadi api tetap oranye dan tidak menjadi putih.
5. **Cahaya volumetrik.** 26 langkah per piksel menembus bayangan matahari dan celah daun, pada seperempat resolusi. Cahaya api di dalam asap dihitung dengan rumus, bukan langkah. Nilainya kecil (`shafts` 0,03–0,045): terasa, tidak menutupi makanan.
6. **Color grading.** Satu LUT 33³ per suasana, dihitung di `grade.js`: lift/gamma/gain → kontras → warna bayangan dan terang → jenuh per rona. `vib` memberi **kontras warna**: kayu dan batu dibuat lebih tenang, makanan dan air lebih kuat. Itu yang memisahkan makanan dari latar; menaikkan `sat` saja membuat semuanya oranye.

### Suasana

| Nama | Dipakai untuk | Terang | Bayangan |
|---|---|---|---|
| `day` | dapur, meja | `#FFF1D8` | `#696771` |
| `close` | makanan dari dekat | `#FFF2DC` | `#706C74` |
| `fire` | kendi, panggangan | `#FFEBCB` | `#5E606C` |
| `dusk` | kebun, pembuka | `#FFE0B4` | `#776A72` |

### Sasaran warna

Diukur dari referensi. Bandingkan lembar still dengan angka ini sebelum render penuh.

| Terang rata-rata | Gelap (< 0,2) | Jenuh rata-rata | Piksel sangat jenuh | Toska |
|---|---|---|---|---|
| 0,37–0,45 | 11–27 % | 0,34–0,46 | 4–9 % | 10–15 % |

### Palet

Dunia dingin, makanan hangat: mata langsung jatuh ke makanan.

- **Dunia**: kolam `#115A68` → `#4A9EA6`, papan dek abu-cokelat `#A0947E`, bambu, gubuk jerami.
- **Alat**: tanah liat, tungku batu berbintik, besi hitam, enamel putih berlis merah-oranye.
- **Makanan**: hijau daun `#3F6E33`, batang `#93BE58`, udang mentah biru-hitam → oranye-merah, mentega krem → cokelat, kuah keruh `#C2A478`, sup bening `#98AE86`.

## Tata bahasa adegan

- **Panjang 0,55–1,5 dtk, rata-rata ±1 dtk.** Satu adegan = satu perbuatan yang selesai: jatuh, potong, tuang, balik.
- **Perbuatan sudah berjalan di frame pertama.** Jangan menunggu tangan masuk.
- **Kamera nyaris diam**: maju paling banyak 2 % selama adegan, tidak bergoyang. Potongan keras, tanpa transisi.
- **Sudut**: 40–50° dari atas untuk panci, piring, dan talenan; 15–25° untuk panggangan supaya apinya kelihatan. FOV 36–37.
- **Kolam selalu mengintip** di atas bingkai (15–35 % tinggi), kecuali saat makanan memenuhi layar. Tepi seberang jauh dan tipis (`bank` z −12 sampai −14, skala 0,56–0,66); kalau rumputnya mengisi latar, tepinya terlalu dekat.
- **9:16 itu sempit.** Pada jarak 7 satuan hanya ±2,6 satuan yang muat. Tiga udang butuh jarak antar-udang ≤ 0,75.
- **Semua benda panjang diletakkan diagonal**: papan dek, talenan, udang, panggangan, piring. Mendatar atau tegak lurus terlihat kaku.
- **Kendi**: bibirnya selebar bingkai, tungku hanya sepertiga bawah, dek di kanan atas, batu beriak di kiri atas.
- **Alat menghadap kamera di sisi yang bercerita**: cekungan sendok, sisi dalam tutup yang basah, mata pisau. Tidak pernah tipis dari samping.
- **Alur**: panen → tangkap → cuci → potong → masak hidangan 1 → siapkan hidangan 2 → bakar → tata → uap → meja tersaji.

## Gerak

- **Jatuh** memakai `hop` (percepatan gravitasi), 0,15–0,3 dtk, lalu ayunan kecil yang padam.
- **Semua perpindahan** memakai `C.ease(t, a, b)` atau `keys5` (*smootherstep*): kecepatan **dan** percepatan nol di kedua ujung. Kurva lain terlihat patah.
- **Pisau** memakai `irama({ t0, hz, z0, th, lift })` + `pisau()`: 2,55 Hz untuk batang, 2,8 Hz untuk bawang. Ujung bilah tetap di papan, tumitnya yang mengayun. Pisau menyentuh papan pada `t0 + k/hz`; `mix.py` memakai angka yang sama untuk bunyinya.
- **Air** (`stream`) keluar dari bibir wadah, menyempit saat jatuh, dan berakhir di buih datar + butiran (`splash`). Kuah kental memakai `strands` kecil (1,8); kalau besar, terlihat seperti sisir.
- **Benda tenggelam** benar-benar di bawah permukaan: cairan membiaskan dan menggelapkannya menurut kedalaman.
- **Uap** pelan, tepi lembut, menutupi garis di belakangnya.
- **Antena udang** berayun kecil lewat `sway(t, k)`, tidak pernah berganti jumlah.

## Memotong: utuh → potongan → detail

`rajang({ bahan })` sudah melakukan semua ini. Untuk bahan baru, semua alatnya ada di `lib/potong.js`. Urutannya selalu begini, jangan dibalik:

1. **Utuh.** Bahan didefinisikan sekali: `S(u, s)` (permukaan), `mid(s)` (sumbu), `face(u)` (koordinat penampang). Sumbunya searah z.
2. **Potongan.** `irisan(O, a, b)` mengambil bagian `a..b` dari permukaan yang sama dan menutup kedua mukanya. `bulat` melembutkan tepinya. Kalau semua irisan dikembalikan ke tempatnya, bendanya utuh lagi.
3. **Detail.** Cincin, serat, dan biji digambar di muka potong memakai koordinat penampang, jadi nyambung dari irisan ke irisan.
4. **Bidang pisau = bidang potong.** Pisau, benda, dan irisan ditaruh di satu grup "meja potong" (`RAJANG`, `YAW`). Potongan ke-k ada di z = `z0 − k·th`; muka potong menghadap penonton.
5. **Hidup satu irisan** dihitung `hidup()`: diam → ikut bilah → lepas → tumpukan, satu kurva tanpa lompatan. Tempat di tumpukan dihitung `tumpuk()` supaya tidak saling tembus.

Cek hasilnya di katalog: tiap bahan tampil utuh, lalu terurai menjadi irisan dari bentuk yang sama.

**Menambah bahan** = satu baris di `BAHAN` (`lib/bahan.js`): bentuk `O`, warna muka potong dan kulit `M`, tebal irisan `th`, ketukan pisau `hz`, dan cara jatuh `susun` (`kipas` rebah bertumpuk · `baris` tetap berjajar · `tumpuk` jadi gundukan). Setelah itu `rajang`, `B.utuh`, `B.satu`, `B.keping`, dan `tabur` langsung bisa memakainya. Tambahkan ke katalog dengan `python3 tools/katalog.py`.

## Suara

Musik lembut di bawah, suara dapur di depan.

- **Musik** dipasang otomatis: jumlah biramanya dihitung supaya akor penutup jatuh tepat di awal adegan terakhir. Pilih di `film({ musik: { lagu, tempo, nada, keras, alam } })`: `lagu` `'teras'` (G mayor, terang) atau `'senja'` (E minor, pelan), `nada` menggeser setengah nada, `alam` kerasnya suara kolam dan burung.
- **Suara dapur** menempel di adegan. Adegan siap pakai sudah membawanya. Untuk adegan sendiri: `add(1.2, adegan, { bunyi: [[0.3, 'clink', { k: .7, g: .14, pan: .2 }]] })`: detik di adegan, nama fungsi di `suara.py`, lalu `g` keras, `pan` kiri–kanan, dan argumen fungsinya. Adegan dipindah atau dipanjangkan, bunyinya ikut.
- Yang tersedia: `chop`, `knock`, `crunch`, `snip`, `crack`, `scrape`, `swish`, `rustle`, `squish`, `snap`, `taburan`, `pour`, `drips`, `splash`, `plop`, `boil`, `sizzle`, `hiss`, `fire`, `clink`, `clay`, `tongs`. Argumennya ada di `suara.py`; nama yang salah langsung ditolak dengan daftar yang benar.
- **Imbangan**: puncak suara dapur 13–25 dB di atas rata-rata musik; musik turun sedikit setiap ada suara dapur. `selesai.sh` mencetaknya per adegan (`mix.py <film> --cek`).
- **Master**: −14 LUFS, puncak asli ≤ −1 dBTP **setelah jadi AAC**. WAV-nya dibatasi −2,8 karena AAC menaikkan puncak pisau dan gunting ±1,5 dB.

## Membuat film baru

```bash
sh cozyfood-style/tools/setup.sh                                            # sekali per mesin
sh cozyfood-style/tools/new_film.sh films/<slug>                            # → films/<slug>/film.js
node cozyfood-style/tools/render.mjs films/<slug> --at 0.5,1.4,2.2 --ss 1   # still → out/sheet.jpg
sh cozyfood-style/tools/selesai.sh films/<slug>                             # render + suara → out/final.mp4
python3 cozyfood-style/tools/cek.py films/<slug> 60                         # cari benda yang loncat → out/loncat.jpg
```

Foldernya boleh di mana saja, juga di luar repo.

### Adegan siap pakai

```js
import { film, rajang, tuang, aduk, saji, semangkuk, B, P } from 'cozyfood';
const { add, selesai } = film({ musik: { lagu: 'teras', tempo: 84 } });
add(1.2, rajang({ bahan: 'timun' }));
add(1.0, tuang({ isi: () => [...Array(8)].map(() => B.satu('timun', { s: .6 })) }));
export const { build, DURATION, SHOTS } = selesai();
```

| Fungsi | Perbuatan | Pilihan utama |
|---|---|---|
| `rajang` | mengiris di talenan | `bahan`, `lama` (jumlah irisan yang sudah ada), `hz`, `th`, `gap`, `sudut: 'atas' \| 'dekat'`, `tambah` |
| `kuah` | menuang kuah ke kendi, permukaannya naik | `isi`, `warna` |
| `tuang` | isi mangkuk jatuh ke kuah | `isi` (yang jatuh), `sudah` (yang mengapung), `wadah`, `warna` |
| `aduk` | sendok berputar, isi terdorong dan saling memberi tempat | `isi`, `warna`, `cepat` |
| `bukaTutup` | tutup diangkat, uap keluar | `isi: () => permukaan({ r: RB, isi })` |
| `tabur` | tangan menabur di atas mangkuk | `mangkuk: () => semangkuk({ … })`, `butir`, `n`, `ukuran` |
| `saji` | hidangan di meja, kendi di belakang | `benda: () => [[benda, [x, y, z], putar, skala], …]`, `uap`, `geser`, `kendi` |

Semua menerima `cam` untuk mengganti kamera. `isi`, `sudah`, `wadah`, `mangkuk`, dan `benda` boleh ditulis langsung atau sebagai fungsi `() => …`; bentuk fungsi lebih hemat karena bendanya baru dibuat saat adegannya tampil. Isi daftarnya bebas: `B.satu`, `B.lembar`, `B.telurBelah`, `clump`, `bakso`, `PR`, apa saja dengan `userData.r` (jari-jari) dan `.t` (tebal). Benda disebar tanpa saling tembus oleh `pisahkan()`.

Pakai potongan yang sama dari papan sampai meja, supaya penonton mengenali bahannya (lihat `wortel()` dan `tahu()` di `template/film.js`).

### Adegan sendiri

Satu adegan adalah satu `add(panjang, () => ({ scene, cam, light, tick }), { bunyi })`:

```js
add(1.0, () => { // telur jatuh ke nasi
  const e = B.ceplok(.5), g = group(put(B.nasi(.7, .4), [0, .2, 0]), P.bowl(.8, .5), e), s = scene(terrace(), put(g, [0, 0, .6]));
  return { scene: s, light: 'close', cam: [[0, 3.6, 4.6], [0, .3, .5], 37, [0, 3.5, 4.5], [0, .3, .5], 36.5],   // awal → akhir
    tick: t => { e.position.y = lerp(2.4, .66, hop(t, .1, .22)); } };
}, { bunyi: [[.32, 'plop', { g: .5 }]] });
```

Set yang sudah jadi: `terrace()` (dek + kolam), `boardSet()` (talenan), `potShot(act => tick)` (kendi di atas api, dipakai bersama supaya hemat), `grillShot(cam, act => tick)` (panggangan). `light`: `day` · `close` · `fire` · `pot` · `dusk`. Contoh lengkap semua bentuk adegan ada di `contoh/udang-galah/film.js`; filmnya punya `mix.py` sendiri, dan `selesai.sh` memakai itu bila ada.

### Berkas di `lib/`

| Berkas | Nama | Isi |
|---|---|---|
| `siap.js` | langsung | adegan siap pakai, `semangkuk`, `permukaan`, `sebar`, `pisahkan` |
| `adegan.js` | langsung | `film()`, set, cahaya, udang, panggangan, kamera |
| `bahan.js` | `B` | 11 bahan siap iris, telur, nasi, daun |
| `props.js` | `P` | alat masak dan wadah |
| `food.js` | `F` | kuah, air, udang galah (mentah → matang → gosong), mentega, daging, bumbu |
| `sayur.js` | `Y` | sawi utuh dan terpotong, daun, kembang |
| `potong.js` | `C` | irisan, pisau, irama, tumpukan, `ease` |
| `fx.js` | `X` | api, bara, uap, aliran, percikan |
| `set.js` | `S` | kolam, tepi seberang, dek, bambu, tanaman |
| `hand.js` | langsung | tangan kiri/kanan, 7 genggaman; `hold()` di satu titik, `gripRod()` melingkari gagang |
| `shapes.js`, `engine.js` | langsung | bentuk dasar, `cel`, `inst`, `liquid`, semua lintasan render |
| `maps.js`, `grade.js` | `MAPDEF`, `LOOKS` | 13 bahan PBR, LUT warna |

## Jebakan

- Jangan memunculkan benda dengan `visible` saat ia ada di bingkai. Bawa masuk dari luar layar, naikkan dari bawah kuah, atau tenggelamkan. `cek.py` menandai pasangan frame terburuk; pisau dan kuas yang cepat memang ikut tertandai, jadi lihat gambarnya.
- Bilah jatuh **di antara** sisa bahan dan irisannya, dan irisannya jatuh ke arah kamera. Irisan yang ikut naik terlalu tinggi terlihat seperti dua keping; kecilkan `ikut`.
- Lebar garis di shader (`smoothstep(tebal, tipis, jarak)`) jangan sampai `tebal` lebih kecil dari `tipis`. Hasilnya terbalik: seluruh permukaan memutih, lalu hilang mendadak satu frame kemudian. Ini pernah terjadi pada riak kolam; `cek.py` yang menemukannya.
- Benda yang muncul bertahap (`grow`, `clip`) tetap menjatuhkan bayangan penuh. Matikan `castShadow` pada bagian itu; kalau tidak, permukaan di bawahnya mendadak gelap (adegan 5 dan 20).
- Api berada di lintasan partikel dan bisa menembus kendi. Tinggi lidah api di bawah kendi ≤ 0,45.
- Peta `leaf` tidak berulang, jadi jangan digeser acak per benda; hasilnya garis-garis di seluruh daun. Mesin sudah melewatinya lewat `MAPOFF`.
- Mesh buatan tangan yang memakai `raw({ blend })` wajib `layers.set(2)` dan `castShadow = false`.
- `liquid` memotret apa yang sudah digambar. Benda tembus pandang di bawah air tidak akan terlihat.
- Rumus acak bersudut emas + jari-jari emas membentuk spiral. Pakai `rng` untuk keduanya.
- `smoothstep(besar, kecil, x)` tidak terdefinisi di GLSL. Mesin menggantinya dengan `sstep`; pertahankan.
- Bayangan bawaan three.js berbintik. Pakai bayangan mesin ini.
- Daun, bilah, dan kertas tipis butuh `DoubleSide`.
- Benda transparan wajib `alpha`/`raw`, kalau tidak tinta di belakangnya tembus.
- Tidak ada GPU di sini: ±2 dtk per frame pada `ss` 1,5 dengan 4 proses, jadi 30 dtk film pada 60 fps ≈ 1 jam. Pratinjau: `--fps 15 --ss 1`, ≈ 10 menit. Periksa still pada `--ss 1` dulu.
- Render yang terputus dilanjutkan dari frame terakhir. **Setelah mengubah kode, pakai `--clean`**, atau frame lama ikut terpakai.
- Yang berubah hanya beberapa adegan? Hapus frame adegan itu saja dari `out/frames`, lalu render tanpa `--clean`.
- Gambar diam per adegan tidak cukup. Sejajarkan ±7 momen per adegan dengan acuan: benda yang hilang atau muncul mendadak hanya terlihat di urutannya. Benda yang masuk harus mulai dari luar layar, dan yang diganti harus tenggelam dulu di balik benda lain.
- Alat yang lewat dekat benda terang (kuas di atas mentega) jangan menjatuhkan bayangan; warnanya terbaca sebagai kotoran.

- `isi` yang berupa kotak (tahu) lebih lebar dari lingkarannya. `userData.r` untuk benda kotak diisi setengah diagonal, kalau tidak sudutnya saling tembus.
- Alat yang masuk ke kuah harus dianggap padat: beri `pisahkan(…, halang)` letak dan jari-jarinya, dan putar isi kuah searah alatnya. Tanpa itu potongan menembus sendok.
- Muka potong harus terang. Kalau satu sisi irisan kelabu, arah segitiganya terbalik dari arah normalnya (`balik` di `irisan`).
- Mengubah `lib/` mengubah semua film. Sebelum dan sesudahnya, render still yang sama dari `contoh/udang-galah` dan bandingkan.

## Riwayat versi

- **Library 1.0**: mesin, aset, dan alat dipisah dari film (`lib/`, satu pintu `cozyfood`); 11 bahan siap iris, 7 adegan siap pakai, suara menempel di adegan, musik otomatis, katalog, film contoh baru. Muka irisan yang tadinya gelap di satu sisi dibetulkan; selebihnya film udang galah tetap sama.

- **v3**: bahan dibuat utuh lalu diiris dari bentuk yang sama, pisau mengayun, semua gerak *smootherstep*, 60 fps, 30 adegan disusun ulang mendekati acuan. Daftar kekurangannya ada di `notes/v3.md`.
- **v2**: mesin baru (instancing, PBR, pantulan datar, pendar terpilih, cahaya volumetrik, LUT), semua benda dimodel ulang, 30 adegan disusun ulang. Alasannya ada di `notes/v2.md`.
- **v1**: film "Udang galah mentega bawang + sup sawi daging", 30 adegan, 29,6 dtk.
