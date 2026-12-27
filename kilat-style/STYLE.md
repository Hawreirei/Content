# Kilat: gaya edit klip → video

Beberapa klip pendek berkamera diam disambung jadi satu video ±14 detik yang berputar mulus. **Tidak ada dissolve dan tidak ada potongan biasa**: setiap adegan *dibangun* di atas adegan sebelumnya, sepotong demi sepotong, satu potong per ¼ ketukan. Potongan yang baru datang berkedip **negatif** satu-dua frame lalu jadi normal. Itulah tanda tangan gayanya.

Dibedah dari satu reel (329 frame, 24 fps, 140 BPM). Semua angka "ukur" berasal dari frame dan audionya; bedahan per frame ada di `notes/referensi.md`.

Bedanya dengan Masking Beat: Masking memakai **foto**, benda muncul keras lalu latar menyusul. Kilat memakai **video**, dengan kisi, negatif, jangkar, sapuan, dan lajur.

## 1. Enam jurus datang

| | `move` | Yang terjadi | Ukur |
|---|---|---|---|
| 1 | `grid` **kisi** | Layar hitam dibagi 3×3; petak menyala satu per satu, mulai dari **tengah** lalu melompat-lompat. Garis kisi tetap ada 5 ketukan lagi, lalu lenyap | 9 petak × ¼ ketukan; garis ±3 px; 1 frame negatif/terang per petak |
| 2 | `build` **bangun** | Benda dari adegan berikut (rambu, huruf, logo) muncul melayang di adegan lama. Tiap benda datang, latar lama **kehilangan warna**. Terakhir dunianya datang penuh | jenuh 142 → 111 → 75 → 35 → 15 dalam 4 langkah |
| 3 | `anchor` **jangkar** | Zoom-blur mengitari satu benda yang ada di **kedua** adegan. Benda itu tidak bergerak dan tetap tajam; dunianya yang berganti | 4 frame, zoom 1,01 → 1,10 → 1,24 → 1,47, potong, 1 frame reda |
| 4 | `whip` **sapu** | Kamera menyapu ke samping. Satu benda dari adegan lama tetap tajam di atas blurnya | geser 1,5 % → 7 % → 22 % → 72 % → 100 % (diam, lalu meledak) |
| 5 | `peel` **kupas** | Bagian adegan lama hilang satu per satu: langit+atap, lalu semuanya kecuali pohon, lalu pohon | 3 langkah: 1 ketukan, lalu ¼ ketukan |
| 6 | `strips` **lajur** | Adegan baru datang sebagai lajur tegak dari kiri. Tiap lajur negatif 2 frame dulu | 8 lajur ±⅛ layar; ketukan 0 · ½ · 1 · 1½ · *(jeda)* · 3 · 4 · 4½ · 5 |

Penutup (`close`): layar mengecil lurus ke **petak tengah** dalam 7 frame di atas hitam, isinya berganti jadi pembuka (siluet dulu, langit menyusul), lalu berkedip negatif = frame 0. Video berputar tanpa sambungan.

**Jangan pakai jurus yang sama dua kali** dalam satu video. Kurang dari enam klip: buang jurusnya, jangan diulang.

## 2. Hidup di dalam adegan (`fx`)

Di antara dua kedatangan, satu hal kecil menyala mengikuti ketukan. Satu per adegan, tidak lebih.

| `fx` | Yang terjadi | Cocok untuk |
|---|---|---|
| `sequence` | Bagian-bagian menyala bergantian, satu per ¼ ketukan, lalu redup | huruf papan nama (`split`), jendela gedung (`masks`) |
| `twinkle` | Lampu kecil menyala serentak sesaat; terakhir kali tetap menyala | siluet kota saat senja |
| `blink` | Benda padam-nyala tiap ½ ketukan | lampu, neon, layar |
| `walker` | Orang-orangan lampu penyeberangan: berkedip, lalu **melangkah** dan ikut terbawa sapuan | lampu pejalan kaki sungguhan |

## 3. Irama (32 ketukan)

```
0         2              7  8        10 11    12 – 14   14 – 16  16        18 19  20   20¾ – 22  24           29 30   31
kisi 9×¼  garis kisi     ·  bangun   ·  jangkar kedip ½  langkah ¼ sapu, huruf  · kupas  jendela ¼  lajur        ·  kotak isi berganti
```

- Pola napasnya: **rentetan ¼ ketukan → diam 2–5 ketukan → rentetan lagi**. Tanpa bagian diam, rentetannya tidak terasa.
- Potongan jatuh **tepat** di ketukan (ukur: ±0,6 frame), tidak dimajukan. Jangkar satu frame sesudahnya.
- 24 fps. Di 140 BPM, 32 ketukan = 329 frame = 13,7 dtk. Tempo lain boleh, 110–150 paling pas.

## 4. Warna

Film lembut: hitam terangkat sedikit, sorot membulat, cahaya lampu bocor, kabut tipis. Adegan bersebelahan **beda keluarga warna dan beda waktu** (senja → siang → malam → pagi → sore → senja).

| Preset | Terang rata-rata | Watak |
|---|---|---|
| `senja` | .21 | biru-jingga, siluet |
| `kota` | .25 | siang teduh, merah menonjol |
| `malam` | .17 | biru malam, lampu berpendar |
| `teduh` | .31 | hijau-krem |
| `bata` | .36 | hangat, bata merah |
| `danau` | .36 | ungu-persik |

`auto` memilih yang paling mirip; `asli` tidak menyentuh warna. Atur dengan `{"preset": "malam", "tone": 0.4, "glow": 1.5}`. Ada wajah di dekat kamera → `tone` ≤ 0,45.

## 5. Merekam bahannya

- **Tripod atau sandarkan HP**, 5–8 detik per klip, kamera diam total; biarkan orang, mobil, air, dan awan yang bergerak. Goyangan tangan kecil dikunci otomatis (sampai 6 % lebar), panning tidak.
- Cari **pasangan jangkar** sebelum pulang: benda yang sama di dua tempat (lampu penyeberangan, jam, bulan, lampu bulat, logo, cangkir).
- Cari **tulisan**: papan nama, rambu, spanduk. Bahan `build` dan `sequence`.
- Satu klip langit luas untuk pembuka, satu untuk penutup. Siluet yang menonjol taruh di **tengah layar**, karena petak tengah adalah frame pertama dan terakhir.
- 9:16 untuk Reels/TikTok, 16:9 kalau mau sinematik seperti referensi (`"size": [1920, 1080]`).
- Foto juga boleh; mesin memberi dorongan pelan supaya tidak mati (`push`).

## 6. `edit.json`

Contoh lengkap yang jalan: `template/contoh/edit.json`.

```json
{"size": [1080,1920], "fps": 24, "bpm": 140, "beats": 32, "music": "auto",
 "clips": {
  "toko": {"file": "klip/toko.mp4", "start": 2.5, "grade": "kota", "crop": {"center": [0.5,0.4], "zoom": 1.1},
           "masks": {"rambu": {"poly": [[0.27,0.17],[0.61,0.17],[0.61,0.22],[0.27,0.22]]}, "awning": {"sam": {"box": [0.5,0.2,1,0.4]}}}}},
 "scenes": [
  {"clip": "senja", "beat": 0, "move": {"type": "grid", "lines": 7}, "fx": [{"type": "twinkle", "mask": "lampu", "beats": [2.5,5,7], "stay": true}]},
  {"clip": "toko", "beat": 8, "move": {"type": "build", "full": 10, "objects": ["rambu", {"mask": "awning", "beat": 9.5}]}}],
 "close": {"beat": 30, "morph": 31}}
```

`beat` sebuah adegan = **kejadian pertamanya** (petak, benda, atau lajur pertama; untuk jangkar dan sapu = saat berganti).

- **clips**: `file` (video/foto), `start` dtk, `speed`, `crop` {`center`, `at`, `zoom`}, `grade`, `masks`, `lock: false` (matikan pengunci kamera), `push` (dorongan foto, bawaan .03).
- **masks**: koordinat 0..1 terhadap **frame asli**; jenisnya di kepala `masking-style/engine/masks.py` (`poly`, `box`, `sam`, `auto`, `color`, `luma`, `spots`, `file`, dan gabungan `any`/`all`/`minus`/`not`).
- **grid**: `step`, `order`, `lines` (beat garis kisi hilang).
- **build**: `objects` = nama masker, atau {`mask`, `beat`, `flash`: neg/bright/"", `tint`: "#f4efe4"}. `tint` mewarnai huruf gelap jadi terang selama masih melayang di latar gelap. `color` = sisa warna latar.
- **anchor**: `old`, `new` = masker, titik `[x,y]`, atau `[x,y,tinggi]`. Adegan baru otomatis digeser dan diperbesar supaya jangkarnya bertumpuk. `zoom`, `twist` derajat.
- **whip**: `dir` left/right/up/down, `hold` = masker adegan lama atau `"walker"`.
- **peel**: `regions` = `[[beat, masker adegan LAMA], ...]`, `full`.
- **strips**: `edges`, `beats` (relatif), `neg` frame, `dir: "y"` (baris), `reverse`.
- **fx sequence**: `split` (satu masker dipecah otomatis per huruf; `order` x/y/snake) atau `masks` [..], `from`, `step`, `hold`/`decay` frame, `rest` (sisa nyala), `keep`, `tint`.
- **fx walker**: `replace` (masker orang lampu di klip, dihapus lalu diganti) atau `at` + `h`; `blink` [a,b], `walk` [a,b], `dx`.
- **music**: `auto` (petikan orisinal yang jatuh di setiap kejadian visual), nama file, atau `null` (bisu, untuk lagu dari Instagram/TikTok).

## 7. Alat

| Perintah | Guna |
|---|---|
| `sh tools/setup.sh` | sekali per mesin (model pemotong dipakai bersama gaya Masking) |
| `sh tools/new_edit.sh <proyek> klip…` | 3–6 klip/foto → bagian paling diam dicari, draf `edit.json`, kisi koordinat `out/klip.jpg` |
| `sh tools/contoh.sh <proyek>` | buat contoh Jakarta (gambar buatan kode) untuk mencoba mesin |
| `python3 engine/render.py <proyek> --masks` · `--sheet` | semua masker · satu still per kejadian |
| `… --around 11` · `--at 2,24` · `--grades toko` | 12 frame di sekitar satu beat · still penuh · semua preset |
| `… --draft` | setengah ukuran, ±20 dtk |
| `python3 engine/render.py <proyek>` | `out/video.mp4`, ±1–2 menit di 4 inti |
| `python3 ../masking-style/tools/beats.py <proyek> lagu.mp3 --start 42` | potong lagu di ketukan, isi `bpm` |

## 8. Kalau diedit manual (CapCut, Premiere, After Effects)

1. Proyek 24 fps, pasang lagu, tandai tiap ¼ ketukan (140 BPM: 0,107 dtk).
2. Kisi: gandakan klip 9×, masker persegi tiap petak, geser awalnya ¼ ketukan. Efek *Invert* 1 frame di awal petak ganjil.
3. Bangun: masker benda dari klip berikut di trek atas; klip bawah diberi keyframe *Saturation* 100 → 75 → 50 → 25 → 10 (hold, bukan halus).
4. Jangkar: samakan posisi benda di kedua klip, keyframe skala 100 → 147 % dengan titik jangkar di benda itu, *Radial blur* mode zoom.
5. Sapu: dua klip berdampingan, geser dengan kurva yang meledak di akhir, *Directional blur*; benda yang dipegang di trek atas tanpa blur.
6. Lajur: masker persegi ⅛ lebar, *Invert* 2 frame, jeda setelah lajur keempat.
7. Penutup: skala 100 → 33,3 % linear 7 frame, lalu isinya diganti klip pembuka.

## 9. Jebakan

- **Benda `build` tidak terbaca** di latar lama: tulisan hitam di langit gelap → `tint`; benda kecil → pilih yang lain. Minimal 4 benda supaya warna latar luntur bertahap.
- **Jangkar melompat**: benda di dekat tepi layar memaksa adegan baru diperbesar. Pilih jangkar di sepertiga tengah.
- **Masker bergeser dari bendanya**: kamera bergerak. Cek pesan "terlalu jauh untuk dikunci", ganti `start`.
- **`peel` memakai masker klip LAMA**, bukan yang baru. Pohon/tiang yang tertinggal terakhir membuat jurusnya terbaca.
- **Huruf menempel** di `split` → naikkan ambang `luma`, atau tulis `masks` satu per satu.
- **Kilatan negatif** hanya 1–2 frame dan hanya di bagian kecil layar. Jangan pernah seluruh layar, jangan berulang cepat di tempat yang sama: tidak nyaman, dan berisiko bagi penonton yang peka cahaya.
- Hal penting jangan di y > .77 atau x > .83 (tombol aplikasi).
