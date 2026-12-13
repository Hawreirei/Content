# Mode Toon 3D — Hawreirei × diorama 3D kartun

Gaya visual baru: dunia 3D kartun (toon shading, garis tepi tinta, bayangan lembut, kabut jarak) yang dijelajahi kamera, dengan host Hawreirei versi 3D. Mode ini mengambil **tata bahasa visual** dua Shorts referensi di `notes/referensi-paskoboy.md`: dunia penghubung, diorama di atasnya, label rambu berkode warna, kamera yang terus bergerak, dan caption tanpa kotak.

Yang **tidak** diambil: tokoh, avatar, desain kartu akhir, mikrofon bernama, nama atau gaya kredit kreator itu. Host, dunia kertas berpetak, palet, font kartu (Lilita One), dan watermark tetap milik Hawreirei.

Aturan rumah di `STYLE.md` tetap berlaku (struktur cerita, VO, sinkron +0,3 dtk, −14 LUFS, TANTANGAN/KOMENTAR, zona aman), kecuali yang diganti tabel di bawah.

## Apa yang berbeda

| | Gaya rumah (kertas berpetak 2D) | Mode Toon 3D |
|---|---|---|
| Mesin | Canvas 2D (Lemo-Opuscar) | three.js (WebGL), `template/engine.js`; semua dari `t`, tanpa jam/rAF/acak tanpa seed |
| Dunia | lembar kertas berpetak di meja, kartu ditempel | **lantai kertas berpetak raksasa** (sel 0,32 unit) sebagai dunia penghubung; diorama, papan, dan benda berdiri di atasnya |
| Host | stiker 2D, pose berganti | host 3D dari primitif (`makeHost`): kacamata, rambut hitam, beskap hitam berkancing emas + bros, sarung songket abu, celana hitam. Pose `POSES`: idle, palms, pointL/pointR, cheer, wow; kedip & napas kecil |
| Kartu/label | kartu kertas | **papan rambu** (`signpost`): tiang kayu + papan krem bertepi tinta; angka kuning `#F2B632` bertepi tinta, tanda tanya merah |
| Muncul | stempel, tempel | papan & benda **pop dari kaki** (pegas, redaman 0,55); kotak/benda **naik dari kertas** |
| Kamera | geser, push, whip 2D | dolly, crane, orbit pelan; potong keras hanya saat pindah "tempat" |
| Cahaya | — | hemisphere hangat + matahari `#FFE6C2` dengan bayangan lembut, kabut `#E7DCC4` mulai 14 unit, vinyet hangat |
| Caption | kotak krem bergaris tinta, IM Fell 56 | **tanpa kotak**: Montserrat ExtraBold 64 px putih, bayangan lembut, maks. 2 baris, sisi bawah `CAP_BOTTOM` |
| Watermark | Lilita 40, 40 % di bawah caption | sama (`#wm`, y 1530) |

## Prinsip visual

1. **Satu dunia penghubung, banyak diorama.** Semua adegan berdiri di lantai kertas berpetak yang sama, seperti peta di referensi. Pindah ide = pindah tempat di lantai; potong keras boleh, tapi dunianya tetap sama.
2. **Matematika jadi benda.** Angka adalah papan, perkalian adalah susunan kotak di sel kertas, pecahan adalah potongan benda. Satu diagram yang tumbuh; jangan menaruh semuanya sekaligus.
3. **Label rambu berkode warna yang bertambah.** Satu konsep = satu warna sepanjang film (mis. kuning = angka, merah = yang ditanyakan, biru = aturan). Label tetap di tempatnya sampai idenya selesai, lalu tenggelam (`pop(..., tOut)`).
4. **Bertumpuk vertikal untuk 9:16.** Host di belakang atau di atas benda, bukan di sampingnya; susunan lebar dibangun ulang ke atas.
5. **Kamera selalu sedikit bergerak** (push/orbit 3–5°/dtk) di dalam satu tempat. Judul/papan yang sudah mendarat diam total.
6. **Frame 0 = thumbnail**: host + papan hook utuh di layar, caption pertama masuk 0,3 dtk.

## Tata letak layar (1080×1920)

- `SHIFT = 0,1`: titik bidik kamera jatuh di y ±770 sehingga isi cerita ada di atas caption.
- Konten penting di y 160–1380 dan x 60–940; kanan (x > 900) kosong pada y 900–1500 (tombol TikTok). Caption sisi bawah y 1480 (`CAP_BOTTOM`), watermark y 1530, kosong di bawah y 1560 (sama dengan `STYLE.md` §3).
- Satuan dunia: host ±1,9 unit tinggi; sel kertas 0,32 unit; papan angka 0,42 × 0,42.
- FOV 40–46. Shot medium host: jarak ±5,5. Shot susunan: jarak ±6–8, tinggi kamera ±5.

## Struktur cerita

Tetap `STYLE.md` §2 (hook → cerita → payoff → cara → jebakan → tantangan → komentar → penutup). Tambahan dari referensi:

- Hook = **fakta atau pertanyaan yang menantang anggapan** di kalimat pertama, tanpa salam.
- Daftar ritmis 1 butir/dtk (satu papan per butir) untuk pola.
- Penutup **kembali ke penonton** ("Jadi saat kamu…") dan, bila bisa, ke komposisi frame 0 supaya video berputar.
- Konten fakta/sejarah: kartu **SUMBER + CATATAN** sebelum penutup (desain krem-tinta Hawreirei sendiri).

## Template

`template/` = film demo "Lupa 7 × 8?" (13,2 dtk, bisu): papan hook → papan 5, 6, 7, 8 pop → bergeser jadi `5 6 = 7 × 8` → potong ke 7 × 8 kotak naik dari kertas → papan 56 → host bersorak.

| File | Isi |
|---|---|
| `engine.js` | kit: material toon 4 pita + garis tepi inverted hull, dunia & cahaya, kamera berkey (`setCamera`, `cut: true` untuk potong keras), lantai kertas, `signpost`, `pop`, `spring`, host + `poseHost`, `setCaption` |
| `film.js` | cerita: `CAPS`, `CAM`, benda, dan `renderAt(t)` |
| `index.html` | panggung 1080×1920, caption & watermark DOM, listener `hf-seek` (kompatibel HyperFrames) |
| `render.mjs` | Playwright + ffmpeg: `--at 0,3,6` untuk still + `out/sheet.jpg`, tanpa `--at` untuk video 24 fps (`out/video.mp4`) |
| `lib/` | three.js r187 (MIT) |
| `fonts/` | Montserrat ExtraBold (OFL), Lilita One (OFL) |

Hasil render demo: `demo/sheet.jpg` (frame 0, 5, 10, 12,9 dtk). File `demo/lupa-7x8-draft.mp4` tidak masuk git (`*.mp4` di `.gitignore`); buat ulang dengan `node template/render.mjs template`.

```
sh hawreirei-style/tools/new_film.sh /home/claude/<judul> toon3d
cd /home/claude/<judul>
node render.mjs . --at 0,2,5,8        # cek komposisi
node render.mjs .                     # video bisu → out/video.mp4 (±0,3 dtk/frame di CPU)
sh $LIB/core/render/mux.sh out/video.mp4 out/mix.wav <judul>.mp4 24 1   # STYLE.md §8
```

## Jebakan yang sudah ditemukan

- Papan dengan teks panjang meluber: `textTexture` mengecilkan huruf otomatis sampai lebar teks ≤ 82 % papan; tetap pilih papan yang cukup lebar.
- Rantai bros berbentuk U terbaca sebagai senyum di dada. Pakai bros + dua rantai lurus pendek.
- Susunan lebar (8 kolom) di samping host terpotong di 9:16. Taruh host di belakang susunan.
- Lengan pose `cheer` yang menekuk ke dada melintang di wajah dari kamera tinggi; tangan kedua dibiarkan di samping.
- Papan label di tepi depan masuk ke area caption saat kamera mendorong masuk: tenggelamkan label sebelum push akhir.
- Kotak bergeometri `BoxGeometry` memakai hull berskala (normalnya terpisah); bentuk bulat memakai dorongan normal.
- Render memakai SwiftShader (CPU): ±0,3 dtk/frame pada 1080×1920. Bayangan 2048 px cukup; jangan naikkan tanpa alasan.
