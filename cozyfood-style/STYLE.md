# Gaya Cozyfood — animasi masak yang hangat (v1)

Adegan masak pendek di dapur kayu tepi kolam: bahan segar, api, uap, tangan yang bekerja. Tampilannya seperti **sel anime di atas latar cat gouache**, tetapi setiap benda adalah model 3D yang dihitung kode. Karena itu bentuk, warna, dan jumlah benda tetap sama dari frame ke frame.

Lahir dari satu video referensi buatan AI (`notes/referensi.md`). Yang diambil: urutan masak, potongan cepat, sudut kamera dekat, suara ASMR. Yang diperbaiki: benda yang berubah bentuk, warna kuah yang loncat, garis yang berkedip, alat yang bergerak tanpa tangan.

## Aturan tetap

1. **Tanpa ElevenLabs, dan tanpa layanan AI pembuat gambar, video, musik, atau suara.** Gambar dari `template/*.js`, musik dan suara dapur dari `tools/suara.py`. Tidak ada sampel.
2. **Semuanya fungsi tertutup dari `t`.** Tidak ada jam, `Math.random`, atau keadaan yang menumpuk. Frame mana pun bisa dirender sendiri, dan hasilnya sama setiap kali.
3. **Tekstur garis dan kertas diam.** Tekanan pena dan serat kertas menempel di layar; tidak ada garis yang "mendidih".
4. **Setiap alat dipegang tangan**, atau diam. Kalau tangannya tidak muat di bingkai, buang alatnya.
5. **Warna berubah hanya karena dimasak**: `set(matang, gosong)` pada udang, `brown()` pada mentega, `uP` pada daging. Perubahannya terlihat di layar, bukan di antara potongan.

## Tampilan (nilai terkunci)

| Bagian | Nilai | Di mana |
|---|---|---|
| Bayangan | 3 nada: terang, bayangan, bayangan dalam; batas terang selebar 0,05 dengan goyangan kuas 0,10 | `FRAG` di `engine.js` |
| Sorot | satu bidang tegas, batas 0,62–0,66; kilap `spec` pangkat 38 | `FRAG` |
| Warna bayangan | warna benda × `sh`, dijenuhkan 1,18 + pantulan toska `sky` | `LIGHT` di `film.js` |
| Tinta | 1,4 px, tekanan 0,72–1,28; warna = campuran 55 % gelapnya permukaan itu sendiri + `#1B1210` | `COMP` |
| Garis muncul di | batas benda, lompatan kedalaman, lipatan > ±70° | `COMP` |
| Cahaya api | 2 lampu titik, dibulatkan 5 tingkat | `U.uFire` |
| Pendar | 0,8, hanya dari bagian yang memancar (api, bara) | `bloom` |
| Akhir | jenuh 1,08 · vinyet 0,32 · serat kertas 3 % | `FINAL` |
| Render | 1080×1920, 30 fps, `ss` 1,5 lalu diperkecil | `render.mjs` |

### Cahaya

| Nama | Dipakai untuk | Terang | Bayangan | Langit |
|---|---|---|---|---|
| `day` | dapur, panggangan | `#FFF6E2` | `#8D8792` | `#2F8F94` |
| `sunset` | kebun, pembuka | `#FFE6B8` | `#9A8088` | `#8A5A60` |
| `close` | makanan dari dekat | `#FFF6E4` | `#948D98` | `#2F8F94` |

### Palet

Dunia dingin, makanan hangat: mata langsung jatuh ke makanan.

- **Dunia**: kolam `#0D545C` → `#1B8488`, papan dek abu-kuning, bambu, gubuk jerami.
- **Alat**: tanah liat, tungku batu berbintik, besi hitam, enamel putih berlis merah-oranye.
- **Makanan**: hijau daun `#3F6E33`, batang `#93BE58`, udang mentah biru-hitam → oranye-merah, mentega krem → cokelat, kuah `#B4B88C`.

## Tata bahasa adegan

- **Panjang 0,55–1,5 dtk, rata-rata ±1 dtk.** Satu adegan = satu perbuatan yang selesai: jatuh, potong, tuang, balik.
- **Perbuatan sudah berjalan di frame pertama.** Jangan menunggu tangan masuk.
- **Kamera nyaris diam**: maju 2–5 % selama adegan, tidak bergoyang. Potongan keras, tanpa transisi.
- **Sudut**: 40–50° dari atas untuk panci, piring, dan talenan; 15–25° untuk panggangan supaya apinya kelihatan. FOV 36–37.
- **Kolam selalu mengintip** di atas bingkai (15–35 % tinggi), kecuali saat makanan memenuhi layar.
- **9:16 itu sempit.** Pada jarak 7 satuan hanya ±2,6 satuan yang muat. Tiga udang butuh jarak antar-udang ≤ 0,75.
- **Alur**: panen → tangkap → cuci → potong → masak hidangan 1 → siapkan hidangan 2 → bakar → tata → uap → meja tersaji.

## Gerak

- **Jatuh** memakai `hop` (percepatan gravitasi), 0,15–0,3 dtk, lalu ayunan kecil yang padam.
- **Pisau** memakai `chop(t, hz, ph)`: 2,5 Hz untuk batang, 3–3,6 Hz untuk bawang. Bilah berhenti 10 % ketukan di talenan; di situlah bunyinya.
- **Air** adalah aliran tetap yang permukaannya mengalir, dengan percikan di titik jatuh. Percikan daging hanya butiran (`lobes: false`).
- **Uap** pelan, tepi lembut, menutupi garis di belakangnya.
- **Antena udang** berayun kecil lewat `sway(t, k)`, tidak pernah berganti jumlah.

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
python3 tools/cek.py .                                   # cari benda yang loncat → out/loncat.jpg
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
| `props.js` | dek, bambu, talenan, tungku, kendi + tutup, panggangan, baskom, baki, keranjang, mangkuk, piring, pisau, sendok, sendok kuah, kuas, penjepit, gunting, botol, wastafel |
| `food.js` | sawi, daun, batang, bawang merah, bawang putih, cabai, daging cincang, udang galah (mentah → matang → gosong), mentega, kuah |
| `hand.js` | tangan kiri/kanan dengan 6 genggaman: `relaxed`, `claw`, `fist`, `pinch`, `rim`, `flat` |
| `fx.js` | kolam, ladang senja, api, pendar, uap, aliran, tetes, percikan |
| `shapes.js`, `engine.js` | bentuk putar, tabung, bidang, SDF, 20-an pola permukaan |

`node render.mjs . --film katalog --at 0.5,1.5,2.5,3.5` menampilkan alat, udang, dan semua genggaman.

## Jebakan

- Jangan memunculkan benda dengan `visible` saat ia ada di bingkai. Bawa masuk dari luar layar, naikkan dari bawah kuah, atau tenggelamkan. `cek.py` menandai pasangan frame terburuk; pisau dan kuas yang cepat memang ikut tertandai, jadi lihat gambarnya.
- Bilah jatuh **di antara** sisa bahan dan irisannya. Bahan yang diiris punya bidang potong (`userData.clip`) dan irisannya jatuh ke arah kamera.
- Rumus acak bersudut emas + jari-jari emas membentuk spiral. Pakai `rng` untuk keduanya.
- `smoothstep(besar, kecil, x)` tidak terdefinisi di GLSL. Mesin menggantinya dengan `sstep`; pertahankan.
- Bayangan bawaan three.js berbintik. Pakai bayangan mesin ini.
- Daun, bilah, dan kertas tipis butuh `DoubleSide`.
- Benda transparan wajib `alpha`/`raw`, kalau tidak tinta di belakangnya tembus.
- Tidak ada GPU di sini: ±0,65 dtk per frame pada `ss` 1,5 dengan 4 proses, jadi 30 dtk film ≈ 10 menit. Periksa still pada `--ss 1` dulu.
- Render yang terputus dilanjutkan dari frame terakhir. **Setelah mengubah kode, pakai `--clean`**, atau frame lama ikut terpakai.

## Riwayat versi

- **v1**: film "Udang galah mentega bawang + sup sawi daging", 30 adegan, 29,6 dtk.
