# Gaya Toon 3D — spesifikasi terkunci (v3)

Gaya ketiga channel, berdiri sendiri di samping **gaya rumah Hawreirei** (kertas berpetak 2D, `hawreirei-style/`) dan **gaya CPNS** (tablet sketsa, `hawreirei-style/modes/cpns-sketch/`).

Wujudnya diorama 3D kartun yang tampak **dilukis**: ruang gelap berlampu hangat, garis tinta tangan, bayangan sudut, butir film, dan debu di udara. Kamera rendah dan dekat menjelajahi set-set kecil yang padat, bersama host versi 3D.

Gaya ini mengambil **tata bahasa visual** dua Shorts referensi di `notes/referensi.md`: diorama padat dari bentuk sederhana, label berkode warna, kamera yang terus bergerak, dan caption tanpa kotak. Yang **tidak** diambil: tokoh, avatar, desain kartu akhir, mikrofon bernama, nama, atau gaya kredit kreator itu.

Identitas channel tetap dipakai: host (versi 3D), palet angka, font kartu Lilita One, dan watermark HAWREIREI.

Versi yang dikunci adalah **v3**: tampilan v2 + host Blender dengan semua penyempurnaan (leher, telinga, tangan, lipatan kain, warna beskap). Nilai-nilainya ada di *Nilai terkunci*. Perubahan gaya berikutnya dicatat sebagai versi baru di *Riwayat versi*; jangan mengubah tampilan diam-diam di film yang sedang berjalan.

Cara pakai cepat: skill `/toon3d` (`.claude/skills/toon3d/SKILL.md` di repo ini) memandu alur film baru dari awal sampai render.

## Ringkas: apa bedanya dengan gaya rumah

| | Gaya rumah (kertas berpetak 2D) | Gaya Toon 3D |
|---|---|---|
| Mesin | Canvas 2D (Lemo-Opuscar) | three.js (WebGL), `template/engine.js`; semua dari `t`, tanpa jam/rAF/acak tanpa seed |
| Tampilan | datar, kertas | **pasca-proses sendiri** (`world.render(t)`): pass normal → pass warna + depth → satu shader komposit: garis tinta dari tepi depth & normal (tebal tak rata, "mendidih" 8×/dtk), bayangan sudut/kontak, grade per suasana, vinyet, butir film |
| Permukaan | kertas | ramp toon lembut (bukan pita keras) + noise dunia per bahan: `grain`, `wood`, `plaster`, `skin` |
| Dunia | lembar kertas berpetak di meja, kartu ditempel | **set ruangan padat** dari `props.js`: dinding plester/bata, papan lantai, lis kayu, rak buku, papan tulis kapur, jendela, lampu gantung, peti, karung, tong. Satu set = satu ide; pindah ide = potong ke set lain. Lantai kertas berpetak (`paperFloor`) tetap ada untuk film yang butuh "dunia kertas" |
| Suasana | — | `MOODS` (`paper`, `study`, `storehouse`): warna latar, kabut, cahaya hemi/key/fill, grade (exposure, kontras, saturasi, bayangan dingin / sorot hangat). `setMood(world, nama)` per shot |
| Host | stiker 2D, pose berganti | host 3D **dimodelkan di Blender** (`loadFigure('./assets/host.glb')`, sumber `tools/blender/host.py`): wajah bulat berpipi, kacamata persegi berujung bulat, mata cokelat berkilau, alis, hidung kancing, telinga besar, rambut hitam bervolume dengan belahan samping, beskap hitam berkerah tegak dengan piping emas di bahu dan **lipatan kain** (tarikan dari ketiak, kerut pinggang, lipatan jatuh di ujung bawah, kerut siku dan pergelangan), lis kancing emas, bros bermahkota dengan rantai, manset emas, tangan berjari, sarung songket, celana hitam, sepatu bersol emas; kepala ±1/4 tinggi (dekat proporsi stiker). Mulut tersenyum atau terbuka (`setMouth`). Cadangan tanpa file: `makeFigure()` dari bentuk dasar. Pose `POSES`: idle, palms, pointL/R, pointDown, explain, holdUp, cheer, wow; `poseFigure` dengan jalan (`walk`), arah tatap (`look`), dan gerak hidup kecil saat diam. Figuran: `makeFigure({ apron, bald, hat:'peci', … })` |
| Kartu/label | kartu kertas | kartu angka berdiri (`card`), papan rambu (`signpost`, opsi `slate`), tulisan kapur di papan tulis/dinding (`chalkboard`, `chalkText`); angka kuning bertepi tinta, tanda tanya merah |
| Muncul | stempel, tempel | kartu & papan **pop dari kaki** (pegas); peti **jatuh bertumpuk** per tingkat; tulisan kapur **tergores** dari kiri |
| Kamera | geser, push, whip 2D | **rendah (setinggi mata host) dan dekat**, dolly/tilt/push terus-menerus + goyang tangan kecil (`sway`); potong keras saat pindah set |
| Cahaya | — | key hangat berbayangan + fill biru dari sisi lain + lampu titik dari lampu gantung; debu melayang (`dust`) |
| Caption | kotak krem bergaris tinta, IM Fell 56 | **tanpa kotak**: Montserrat ExtraBold 64 px putih, bayangan lembut, maks. 2 baris, sisi bawah `CAP_BOTTOM` |
| Watermark | Lilita 40, 40 % di bawah caption | sama (`#wm`, y 1530) |

## Prinsip visual

1. **Gelap dulu, lalu terangi yang penting.** Ruang gelap dan hangat; cahaya jatuh ke host dan benda yang sedang dibahas. Target ukur (dari referensi): luma rata-rata ±0,3–0,45, area gelap (< 0,2) 15–40 %.
2. **Set padat dari bentuk sederhana.** Tiap set terasa seperti tempat nyata (ruang belajar, gudang, pasar…), bukan benda di ruang kosong: dinding, lantai, 3–6 perabot, satu benda latar depan. Setiap set memakai suasana sendiri.
3. **Matematika jadi benda.** Angka adalah kartu di meja, perkalian adalah tumpukan peti 7 tingkat × 8 kolom, pecahan adalah potongan benda. Satu diagram yang tumbuh; jangan menaruh semuanya sekaligus.
4. **Label berkode warna yang bertambah.** Satu konsep = satu warna sepanjang film (mis. kuning = angka, merah = yang ditanyakan, biru = aturan). Label tetap di tempatnya sampai idenya selesai, lalu tenggelam (`pop(..., tOut)`).
5. **Bertumpuk vertikal untuk 9:16.** Host di belakang meja atau di samping tumpukan yang tinggi; susunan lebar dibangun ulang ke atas.
6. **Kamera dan host selalu bergerak.** Kamera push/tilt di dalam satu set; host berjalan masuk, menunjuk, memegang benda. Papan yang sudah mendarat diam di tempatnya.
7. **Frame 0 = thumbnail**: host + pertanyaan hook (mis. di papan tulis) utuh di layar, caption pertama masuk 0,3 dtk.

## Tata letak layar (1080×1920)

- `SHIFT = 0,1`: titik bidik kamera jatuh di y ±770 sehingga isi cerita ada di atas caption.
- Konten penting di y 160–1380 dan x 60–940; kanan (x > 900) kosong pada y 900–1500 (tombol TikTok). Caption sisi bawah y 1480 (`CAP_BOTTOM`), watermark y 1530, kosong di bawah y 1560 (sama dengan gaya rumah, `hawreirei-style/STYLE.md` §3).
- Satuan dunia: host ±1,9 unit tinggi; meja 0,78; kartu angka 0,24 × 0,3; peti 0,2.
- FOV 42–44. Kamera setinggi 1,3–1,7 (mata host). Shot medium host + papan: jarak ±4–4,5. Shot meja: ±4,3. Shot tumpukan: ±6. Lebar layar 9:16 sempit: pada jarak 4,5 hanya ±1,9 unit yang masuk, jadi hitung lebar susunan dulu.

## Struktur cerita

Urutannya sama dengan gaya rumah (`hawreirei-style/STYLE.md` §2): hook → cerita → payoff → cara → jebakan → tantangan → komentar → penutup. Tiap bagian sebaiknya punya set sendiri (pindah ide = potong ke set lain). Tambahan dari referensi:

- Hook = **fakta atau pertanyaan yang menantang anggapan** di kalimat pertama, tanpa salam.
- Daftar ritmis 1 butir/dtk (satu papan per butir) untuk pola.
- Penutup **kembali ke penonton** ("Jadi saat kamu…") dan, bila bisa, ke komposisi frame 0 supaya video berputar.
- Konten fakta/sejarah: kartu **SUMBER + CATATAN** sebelum penutup (desain krem-tinta Hawreirei sendiri).

## Tipografi dan warna

- Caption: Montserrat ExtraBold 64 px putih, tanpa kotak, bayangan lembut; narasi persis seperti diucapkan, angka berupa digit, maks. 2 baris, sisi bawah y 1480.
- Kartu, papan, dan label: Lilita One. Angka kuning `#F2B632` bertepi tinta, bagian yang ditanyakan merah `#C8463A`, aturan biru `#2D5F8A`, label biasa tinta `#2B2219`.
- Tulisan kapur: putih kapur `#F4F1E6`, angka hasil kuning kapur `#F6D262`, tanda tanya merah kapur `#F08A7A`.
- Watermark HAWREIREI: Lilita 40 px, letterSpacing 10, tinta + tepi krem, opasitas 40 %, y 1530.

## Audio dan narasi

Sama dengan gaya rumah (`hawreirei-style/STYLE.md` §6–7): naskah bertag ElevenLabs, `voice_prep.py`, VO bergeser +0,3 dtk, musik turun di bawah suara, master −14 LUFS / true peak ≤ −1 dBTP. Alat-alatnya dipakai dari `hawreirei-style/tools/`.

## Template

`template/` = film demo "Lupa 7 × 8?" (13,2 dtk, bisu). Set 1 ruang belajar: papan tulis `7 × 8 = ?` → kartu 5, 6, 7, 8 pop di meja → bergeser jadi `5 6 = 7 × 8` → papan tulis berganti `= 56`. Potong ke set 2 gudang: host berjalan masuk, peti jatuh bertumpuk 7 tingkat × 8 kolom, angka kapur 1–8 dan 1–7 tergores di dinding, host mengangkat papan 56 lalu bersorak.

| File | Isi |
|---|---|
| `engine.js` | kit: material toon (ramp lembut + noise permukaan), pipeline pasca-proses (`makeWorld`, `world.render`), `MOODS`/`setMood`, kamera berkey (`setCamera`, `cut: true`, `sway`), `dust`, lantai kertas, `textTexture` (opsi `chalk`), `face`, `signpost`, `card`, `pop`, `spring`, `makeFigure` + `poseFigure`, `setCaption` |
| `props.js` | set dressing: tekstur bata/papan lantai/peti, `floor`, `wall`, `wainscot`, `table`, `shelf`, `books`, `bookStack`, `chalkboard`, `chalkText`, `windowFrame`, `lamp`, `bulb`, `plant`, `mug`, `crate`, `sack`, `barrel`, `beam` |
| `film.js` | cerita: `CAPS`, `CAM`, set (`study()`, `storehouse()`), dan `renderAt(t)` |
| `index.html` | panggung 1080×1920, caption & watermark DOM, listener `hf-seek` (kompatibel HyperFrames) |
| `render.mjs` | Playwright + ffmpeg: `--at 0,3,6` untuk still + `out/sheet.jpg`, tanpa `--at` untuk video 24 fps (`out/video.mp4`) |
| `assets/host.glb` | host hasil Blender (dibuat ulang dari `tools/blender/host.py`) |
| `lib/` | three.js r187 (MIT) + `addons/` (GLTFLoader) |
| `fonts/` | Montserrat ExtraBold (OFL), Lilita One (OFL) |

Hasil render demo: `demo/sheet.jpg` (still dari kedua set) dan `demo/host-closeup.jpg` (wajah host).

Ukuran demo dibanding referensi (frame 2 fps, area di atas caption, skrip yang sama):

| | luma | gelap < 0,2 | saturasi | hangat R−B | gerak/0,5 dtk | blok datar |
|---|---|---|---|---|---|---|
| referensi A | 0,30 | 38 % | 0,46 | 0,08 | 0,124 | 25 % |
| referensi B | 0,44 | 15 % | 0,40 | 0,11 | 0,112 | 34 % |
| toon3d v1 | 0,79 | 5 % | 0,32 | 0,27 | 0,051 | 42 % |
| toon3d v2 | 0,32 | 29 % | 0,46 | 0,14 | 0,106 | 22 % |
| toon3d v2.1 (host Blender) | 0,31 | 30 % | 0,46 | 0,14 | 0,100 | 23 % |
| **toon3d v3** | 0,31 | 29 % | 0,45 | 0,14 | 0,101 | 22 % |

File `demo/lupa-7x8-draft.mp4` tidak masuk git (`*.mp4` di `.gitignore`); buat ulang dengan `node toon3d-style/template/render.mjs toon3d-style/template` (hasil di `template/out/`).

```
sh toon3d-style/tools/new_film.sh /home/claude/<judul>
cd /home/claude/<judul>
node render.mjs . --at 0,2,5,8        # cek komposisi → out/sheet.jpg
python3 <repo>/toon3d-style/tools/measure.py 'out/at_*.png'      # cek target terang/gelap/warna
node render.mjs .                     # video bisu → out/video.mp4 (±1 dtk/frame)
python3 <repo>/toon3d-style/tools/measure.py out/video.mp4       # semua baris harus "ok"
sh $LIB/core/render/mux.sh out/video.mp4 out/mix.wav <judul>.mp4 24 1   # audio: gaya rumah §8
```

Kebutuhan: Node 22 + Playwright (Chromium) + ffmpeg. Blender (`bpy`) hanya perlu kalau host diubah; `assets/host.glb` sudah ada di template.

## Nilai terkunci (v3)

| Bagian | Nilai |
|---|---|
| Garis tinta (`makeWorld`) | warna `#241A14`, opasitas 0,9, `lineW` 2,4 px, `wob` 1,6 px, mendidih 8×/dtk, memudar 16–30 % jarak `far` |
| Bayangan sudut | `aoR` 34 px, `aoAmt` 0,55 |
| Akhir | vinyet 0,42 (pusat 0,5 / 0,45), butir 0,05 |
| Suasana `study` | latar `#2E2620`, kabut 9–22, hemi 0,7, key `#FFE2C0` 3,0, fill `#7FA6D6` 0,7; exposure 1,6, kontras 1,08, saturasi 0,82 |
| Suasana `storehouse` | latar `#1E1715`, kabut 8–20, hemi 0,6, key `#FFE0BE` 2,5, fill `#6F8FC4` 1,1; exposure 1,55, kontras 1,1, saturasi 0,78 |
| Kamera | FOV 42–44, tinggi 1,3–1,7, `SHIFT` 0,1, `sway` 0,012 |
| Host: proporsi (`host.py`) | tinggi ±1,9; kepala `HR` (0,2; 0,18; 0,19) di `HEAD_C` z 0,212 di atas leher; `HAND` 1,2 |
| Host: warna (`loadFigure`) | kulit `#E2B596`, rambut `#1C1A1A`, beskap `#1F1E24` + `sheen` 0,18, goresan lipatan `#56535E`, celana `#232022` + `sheen` 0,2, emas `#D8A93A`, iris `#5A3A24`, rangka kacamata `#3B342F` |
| Host: lipatan | beskap: jatuh 0,014, pinggang 0,006, ketiak 0,009; lengan 0,008–0,009; sarung 0,009 + tumpukan 0,009; celana 0,007 (meter, radial) |
| Target ukur | luma 0,30–0,45; gelap 15–40 %; saturasi 0,38–0,48; hangat R−B ≤ 0,15 (`tools/measure.py`) |

## Host dari Blender

Host dibangun lewat skrip, bukan dipahat tangan: bagian-bagian halus (subdivisi) digantung pada *empty* bernama sama dengan rig mesin (`body`, `hip_L/R`, `shoulder_L/R`, `elbow_L/R`, `hand_L/R`, `neck`, `eye_L/R`, `mouth`, `mouth_open`). Karena itu `poseFigure` (pose, jalan, tatap, kedip) menggerakkannya tanpa perubahan. Nama material Blender (`skin`, `hair`, `jacket`, `gold`, `songket`, …) diganti material toon oleh mesin, jadi warna akhir tetap diatur di `engine.js`.

```
python3.11 -m venv bvenv && bvenv/bin/pip install bpy==5.0.1          # Blender sebagai modul Python, ±375 MB
bvenv/bin/python toon3d-style/tools/blender/host.py -- toon3d-style/template/assets/host.glb
```

Lipatan kain dibuat dua lapis: (1) bentuk — `lathe(..., disp=…)` menggeser permukaan beskap, lengan, sarung, dan celana (`jacket_fold`, `upper_fold`, `fore_fold`, `sarong_fold`, `trouser_fold`); (2) goresan — tabung tipis meruncing (`stroke`, material `fold`) yang menempel di lembah lipatan, seperti garis lipatan pada ilustrasi. Beskap diberi kilau kain (`sheen`) di mesin.

Ubah proporsi di bagian `proportions` skrip (`HEAD_C`, `HR`, `head_shape`, `hairline`), ekspor ulang, lalu cek dengan still close-up (`render.mjs --at`). Model buatan tangan (`.glb`) bisa menggantikannya selama nama node dan materialnya sama.

## Jebakan yang sudah ditemukan

- Papan dengan teks panjang meluber: `textTexture` mengecilkan huruf otomatis sampai lebar teks ≤ 82 % papan; tetap pilih papan yang cukup lebar.
- Rantai bros berbentuk U terbaca sebagai senyum di dada. Pakai bros + dua rantai lurus pendek.
- Susunan lebar (8 kolom) di samping host terpotong di 9:16. Taruh host di belakang susunan.
- Lengan pose `cheer` yang menekuk ke dada melintang di wajah dari kamera tinggi; tangan kedua dibiarkan di samping.
- Papan label di tepi depan masuk ke area caption saat kamera mendorong masuk: tenggelamkan label sebelum push akhir.
- Garis tinta berasal dari tepi depth/normal, jadi teks di atas bidang datar tidak bergaris; bidang tulisan harus menempel ±0,005–0,03 di depan permukaannya.
- Benda yang tidak boleh bergaris (partikel debu) masuk `world.noNormal` dan tidak menulis depth.
- `toon()` dengan `map` tidak di-cache (kunci cache tidak boleh men-serialisasi tekstur).
- Lampu kuning hangat + saturasi tinggi membuat semuanya oranye (kulit, bata, peti sewarna). Turunkan saturasi grade, gelapkan bata, buat peti lebih pucat, dan beri fill biru dari sisi lain.
- Lantai kosong di separuh bawah: naikkan titik bidik ke ±1,2 untuk shot meja dan beri satu benda latar depan (kursi).
- Benda yang dipegang tangan host (papan 56) diletakkan di ruang dunia tiap frame dari `hand.getWorldPosition` setelah `scene.updateMatrixWorld()`, bukan ditempel ke tangan (rotasi lengan akan memutarnya).
- Grade pertama (exposure 0,92, saturasi 1,15) kebablasan: luma 0,20, area gelap 58 %, saturasi 0,75. Exposure ±1,55–1,6 dengan saturasi 0,8 masuk rentang referensi. Ukur dulu sebelum render penuh.
- Rambut host: volume rambut memakai `smooth(a, b, z)` dengan a < b. Kalau batas bawah lebih tinggi dari batas atas, kulit rambut terdorong keluar menembus wajah (pita hitam di tengah muka).
- Rambut sebaiknya tidak dipotong (hapus verteks) di garis rambut: tepinya bergerigi. Benamkan bagian di bawah garis rambut ke dalam kepala, supaya tepinya jadi garis potong yang halus.
- Volume rambut hanya di bagian atas; kalau rata, rambut jadi helm mangkuk dan telinga tertutup.
- Leher tampak panjang kalau dagu berada di atas kerah dan kerah punya celah depan lebar. Turunkan kepala (`HEAD_C` z 0,212) sampai dagu menyentuh kerah, tebalkan tenggorokan, dan sempitkan celah kerah (`gap` 0,07 rad).
- Telinga tertutup rambut kalau garis rambut samping lebih rendah dari puncak telinga. Garis rambut samping dinaikkan (`hairline` +0,045 di sisi), telinga dibesarkan dan diputar ±0,42 rad ke depan.
- Tangan seukuran tangan orang dewasa terlihat kecil pada karikatur berkepala besar. Telapak dan jari dibesarkan ±1,3×, lalu seluruh tangan diskalakan lagi dari pergelangan (`HAND = 1.2` di skrip).
- Lipatan kain yang hanya berupa bentuk tidak terlihat di beskap hitam: perbedaan terang-gelapnya nyaris nol dan lipatan lembut tidak memicu garis tinta. Tambahkan goresan lipatan abu terang (`stroke`), dan beri `sheen` secukupnya. Warna beskap `#2A2830` (dicoba di v2.2 awal) terbaca abu; yang dipakai `#1F1E24` dengan `sheen` 0,18: tetap hitam, goresan lipatan masih terlihat.
- Tiga bulatan emas kecil di atas bros terbaca sebagai jejak kaki kucing. Pakai kipas kelopak memanjang.
- Render memakai SwiftShader (CPU), tiga pass per frame: ±0,9 dtk/frame (13 dtk video ≈ 5 menit). Bayangan 2048 px cukup; jangan naikkan tanpa alasan.

## Riwayat versi

- **v1** (13 Des 2026): lantai kertas berpetak, toon 4 pita + garis tepi inverted hull, kamera tinggi. Terlalu terang dan datar dibanding referensi (lihat tabel ukur).
- **v2** (13 Des 2026): pasca-proses garis tinta + bayangan sudut + grade + butir film, set ruangan padat (`props.js`), suasana per set, kamera rendah, host berjalan dan memegang benda.
- **v2.1** (13 Des 2026): host dimodelkan di Blender (`tools/blender/host.py` → `assets/host.glb`), dimuat dengan `loadFigure`; mulut terbuka sungguhan (`setMouth`).
- **v2.2** (13 Des 2026): leher tertutup kerah, telinga terlihat, tangan lebih besar, lipatan kain (bentuk + goresan) dan kilau kain pada beskap.
- **v3** (13 Des 2026, terkunci): semua penyempurnaan host digabung dan dikunci — beskap `#1F1E24` dengan kilau 0,18, tangan `HAND` 1,2; skrip ukur `tools/measure.py`; skill `/toon3d`.
