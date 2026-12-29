# Gaya Cozyfood — animasi masak yang hangat (v3)

Adegan masak pendek di dapur kayu tepi kolam: bahan segar, api, uap, tangan yang bekerja. Tampilannya seperti **sel anime di atas latar cat gouache**, tetapi setiap benda adalah model 3D yang dihitung kode. Karena itu bentuk, warna, dan jumlah benda tetap sama dari frame ke frame.

Lahir dari satu video referensi buatan AI (`notes/referensi.md`). Yang diambil: urutan masak, potongan cepat, sudut kamera dekat, suara ASMR. Yang diperbaiki: benda yang berubah bentuk, warna kuah yang loncat, garis yang berkedip, alat yang bergerak tanpa tangan.

## Aturan tetap

1. **Tanpa ElevenLabs, dan tanpa layanan AI pembuat gambar, video, musik, atau suara.** Gambar dari `template/*.js`, musik dan suara dapur dari `tools/suara.py`. Tidak ada sampel.
2. **Semuanya fungsi tertutup dari `t`.** Tidak ada jam, `Math.random`, atau keadaan yang menumpuk. Frame mana pun bisa dirender sendiri, dan hasilnya sama setiap kali.
3. **Tekstur garis dan kertas diam.** Tekanan pena dan serat kertas menempel di layar; tidak ada garis yang "mendidih".
4. **Setiap alat dipegang tangan**, atau diam. Kalau tangannya tidak muat di bingkai, buang alatnya.
5. **Warna berubah hanya karena dimasak**: `set(matang, gosong)` pada udang, `brown()` pada mentega, `uP` pada daging. Perubahannya terlihat di layar, bukan di antara potongan.

## Tampilan (nilai terkunci)

Urutan satu frame, semuanya di `engine.js`:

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

Semua ada di `potong.js`. Urutannya selalu begini, jangan dibalik:

1. **Utuh.** Bahan didefinisikan sekali: `S(u, s)` (permukaan), `mid(s)` (sumbu), `face(u)` (koordinat penampang). Sumbunya searah z.
2. **Potongan.** `irisan(O, a, b)` mengambil bagian `a..b` dari permukaan yang sama dan menutup kedua mukanya. `bulat` melembutkan tepinya. Kalau semua irisan dikembalikan ke tempatnya, bendanya utuh lagi.
3. **Detail.** Cincin, serat, dan biji digambar di muka potong memakai koordinat penampang, jadi nyambung dari irisan ke irisan.
4. **Bidang pisau = bidang potong.** Pisau, benda, dan irisan ditaruh di satu grup "meja potong" (`RAJANG`, `YAW`). Potongan ke-k ada di z = `z0 − k·th`; muka potong menghadap penonton.
5. **Hidup satu irisan** dihitung `hidup()`: diam → ikut bilah → lepas → tumpukan, satu kurva tanpa lompatan. Tempat di tumpukan dihitung `tumpuk()` supaya tidak saling tembus.

Cek hasilnya di `node render.mjs . --film aset --at 0.5,1.5,2.5,3.5,4.5,5.5`: tiap bahan tampil utuh, teriris rapat, dan terurai.

## Suara

Musik lembut di bawah, suara dapur di depan.

- **Musik**: 10 birama, temponya dihitung supaya akor penutup jatuh tepat di adegan terakhir (film ini ±83 bpm, G mayor). Gitar nilon, kalimba, suling, bas lembut.
- **Suara dapur**: `chop`, `pour`, `sizzle`, `fire`, `boil`, `snip`, `clink`, dan lainnya di `suara.py`. Waktunya dibaca dari panjang adegan di `film.js`, jadi tidak bergeser saat adegan diubah.
- **Imbangan**: puncak suara dapur 13–25 dB di atas rata-rata musik; musik turun sedikit setiap ada suara dapur. Cek dengan `mix.py --cek`.
- **Master**: −14 LUFS, puncak asli ≤ −1 dBTP **setelah jadi AAC**. WAV-nya dibatasi −2,8 karena AAC menaikkan puncak pisau dan gunting ±1,5 dB.

## Membuat film baru

```bash
sh cozyfood-style/tools/new_film.sh films/<slug>
cd films/<slug>
# tulis ulang adegan di film.js, lalu lembar suaranya di mix.py
node render.mjs . --at 0.5,1.4,2.2 --ss 1 --sheet cek   # still → out/cek.jpg
sh selesai.sh                                            # render + musik → out/final.mp4
python3 tools/cek.py . 60                                # cari benda yang loncat → out/loncat.jpg
```

Satu adegan adalah satu `add(panjang, () => ({ scene, cam, tick }))`:

```js
add(1.0, () => { // bawang jatuh ke minyak
  const s = scene(terrace(), P.pot()), b = F.garlic(.1); s.add(b);
  return { scene: s, cam: [[0, 5, 5], [0, 1, 0], 37, [0, 4.9, 4.86], [0, 1, 0], 36.5],   // awal → akhir
    tick: t => { b.position.y = lerp(3, 1.5, hop(t, .1, .2)); } };
});
```

Yang sudah ada untuk dipakai lagi:

| Berkas | Isi |
|---|---|
| `props.js` | kendi, tutup, tungku, arang, kayu bakar, panggangan, wajan, baskom, tampah, keranjang, mangkuk, baki, talenan, pisau, sendok, sendok kuah, kuas, penjepit, gunting, botol, wastafel |
| `potong.js` | pisau, irama, irisan, tumpukan, batang, bawang merah, bawang putih, cabai |
| `sayur.js` | sawi utuh dan terpotong, daun, tangkai, kembang |
| `food.js` | kuah + air, sawi, daun, batang, bawang merah, bawang putih, cabai, lada, daging cincang, udang galah (mentah → matang → gosong), mentega |
| `hand.js` | tangan kiri/kanan dengan 6 genggaman; `hold()` meletakkan tangan di satu titik, `gripRod()` melingkarkannya di gagang |
| `set.js` | kolam, tepi seberang + gubuk + pisang, dek, bambu, bangku, tanaman dekat |
| `fx.js` | api, bara, pendar, uap, aliran, percikan, tetes, langit senja |
| `maps.js`, `grade.js` | 13 bahan PBR, 4 LUT warna |
| `shapes.js`, `engine.js` | bentuk putar, tabung, bidang, potongan, SDF, `inst`, `liquid`, semua lintasan render |

`node render.mjs . --film katalog --at 0.5,1.5,2.5,3.5` menampilkan alat, udang, dan semua genggaman.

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

## Riwayat versi

- **v3**: bahan dibuat utuh lalu diiris dari bentuk yang sama, pisau mengayun, semua gerak *smootherstep*, 60 fps, 30 adegan disusun ulang mendekati acuan. Daftar kekurangannya ada di `notes/v3.md`.
- **v2**: mesin baru (instancing, PBR, pantulan datar, pendar terpilih, cahaya volumetrik, LUT), semua benda dimodel ulang, 30 adegan disusun ulang. Alasannya ada di `notes/v2.md`.
- **v1**: film "Udang galah mentega bawang + sup sawi daging", 30 adegan, 29,6 dtk.
