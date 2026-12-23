# Kue yang Tidak Pernah Habis (format "Di dunia ini…", ±40 dtk, 9:16)

Premis 4 dari `riset/in-this-world-matematika.md`. Konsep: memberi setengah berulang,
1/2 + 1/4 + 1/8 + … tidak pernah mencapai 1. Jenjang SD 4–5.

**Format:** struktur "In This World" (aturan di detik 0 → dunia → "kecuali aku" → memuncak →
twist datar). Ini menggantikan struktur gaya rumah (hook → payoff → cara → jebakan): ceritanya
sendiri yang mengajar. **Akhirnya menggantung:** video selesai di "Kueku masih ada." Tidak ada
penjelasan, pertanyaan lanjutan, ajakan komentar, atau ajakan follow.

**Gaya:** mode **blok** (animasi cerita karakter balok, seperti video "In This World" yang
dibedah di `riset/in-this-world-roblox.md`), dibangun di atas mesin Toon 3D. Narator "aku" = host
Hawreirei versi balok: beskap hitam berpiping emas, kancing dan bros emas, sarung songket,
kacamata persegi, rambut belah samping. Warga = figur balok berwarna cerah dengan wajah 2D yang
berganti ekspresi, masing-masing dengan **label angka melayang di atas kepala**. Tanpa logo,
aset, atau karakter dari game mana pun.

File mode blok di folder ini: `blok.js` (figur balok, wajah, label, suasana terang), `engine.js`
(salinan mesin Toon 3D + kendali kekuatan garis tinta), `film.js` (cerita), `index.html`
(caption per potongan kata, angka kuning, layar hitam di akhir). Render: salin
`toon3d-style/template/` ke folder kerja, timpa dengan empat file ini, lalu `node render.mjs .`.

**Kue:** kue lapis legit **persegi** di atas nampan. Setiap potongan diambil berselang tegak/datar
(setengah kiri, seperempat atas, seperdelapan kanan, …). Bekas potongan tergambar sebagai garis
kuning di nampan, sehingga di akhir nampan menampilkan diagram klasik 1/2 + 1/4 + 1/8 + … mengisi
persegi, dengan satu kotak kecil kue yang tersisa di pojok.

Warna: kuning = sisa/angka kunci, biru = aturan (setengah), merah = keraguan ("pasti habis").

## Set

| Set | Suasana | Baris | Isi |
|---|---|---|---|
| A ruang tamu | study | 1–2 | Meja, lampu, jendela. Papan `signpost` "BERBAGI = ½" di dinding. Ibu, adik, toples permen. |
| B kedai pizza | storehouse | 3–4 | Meja kayu, peti, tong, papan "PIZZA". Tukang pizza, pembeli, loyang bundar. |
| C meja makan narator | study (dinding lain) | 5–14 | Meja panjang, kue lapis persegi di nampan, pintu di belakang tempat antrean masuk. |

## Naskah dan shot

Waktu adalah perkiraan (TTS ±2,5 kata/dtk + jeda). Setelah VO direkam, waktu final mengikuti `vo/el/align.json`.

| # | Waktu | VO | Caption (2–5 kata) | Shot | Kamera |
|---|---|---|---|---|---|
| 1 | 0,0–5,0 | Di dunia ini, kalau kamu berbagi, kamu wajib memberi tepat setengah dari yang kamu punya. | Di dunia ini… / berbagi = beri ½ | **Frame 0 = thumbnail:** host memegang nampan kue, papan biru "BERBAGI = ½" di belakang, judul hook utuh di atas. Di kata "setengah", kartu biru "½" pop di atas kepala host. | Medium, rendah 1,4, push-in pelan |
| 2 | 5,0–8,0 | Ibu punya sepuluh permen. Adik dapat lima. | Ibu: 10 permen / Adik: 5 | Cut keras. Ibu menuang permen dari toples: 10 butir berjajar, 5 meluncur ke adik. Kartu "10" di kepala ibu turun jadi "5", kartu "5" muncul di kepala adik. | Two-shot, pan kiri ke kanan |
| 3 | 8,0–11,5 | Tukang pizza punya satu loyang. Pembeli pertama dapat setengahnya. | 1 loyang / Pembeli: ½ | Cut keras ke set B. Loyang dibelah dua, setengah digeser ke pembeli. Kartu "½" di kepala pembeli. | Dari bahu tukang pizza, lalu tilt ke pembeli |
| 4 | 11,5–13,0 | Nggak ada yang protes. | Nggak ada yang protes | Pembeli mengangguk puas, tukang pizza tersenyum. | Wide, sedikit mundur |
| 5 | 13,0–15,5 | Masalahnya, aku cuma punya satu kue. | Aku: 1 kue | Cut keras ke set C. Host duduk sendirian, satu kue persegi di nampan. Kartu kuning "1" di atas kue. | Close, rendah, setinggi meja |
| 6 | 15,5–17,5 | Dan temanku banyak sekali. | Temanku banyak | Pintu terbuka, antrean figur mengular keluar frame. | Whip ke pintu, lalu wide |
| 7 | 17,5–19,5 | Teman pertama dapat setengah. | Teman 1: ½ | Pisau membelah tegak, setengah kiri diangkat. Garis kuning tertinggal di nampan. Kartu "½" di kepala teman 1. | Top-down 3/4 ke nampan |
| 8 | 19,5–21,0 | Kedua, seperempat. | Teman 2: ¼ | Sisa dibelah datar, bagian atas diambil. Kartu "¼". | Sama, sedikit lebih dekat |
| 9 | 21,0–24,0 | Ketiga, seperdelapan. Keempat, seperenam belas. | Teman 3: ⅛ / Teman 4: 1/16 | Dua potongan cepat, berselang tegak/datar. | Push-in bertahap |
| 10 | 24,0–27,0 | Antreannya makin panjang. Potongannya makin tipis. | Antrean makin panjang / potongan makin tipis | Montase 1,5 dtk: antrean memanjang di pintu ↔ potongan makin kecil di piring tamu. | Potong tiap ±1,5 dtk |
| 11 | 27,0–30,5 | Teman kesepuluh dapat satu per seribu dua puluh empat. | Teman 10: 1/1.024 | Teman 10 menyipitkan mata, membawa kaca pembesar. Remah kecil di piringnya. Kartu "1/1.024". | Macro ke piring, lalu ke wajah |
| 12 | 30,5–33,5 | Semua orang bilang, kuemu pasti sudah habis. | "Pasti sudah habis" | Antrean menoleh ke host, kartu merah "0?" di atas beberapa kepala. Musik turun. | Over-the-shoulder dari antrean ke host |
| 13 | 33,5–36,0 | Sudah dua puluh orang kebagian. | 20 orang kebagian | Host menatap nampan. Penghitung kuning di dinding: "20". | Close, lambat, tanpa sway |
| 14 | 36,0–40,0 | Kueku masih ada. | Kueku masih ada. | **Twist, akhir.** Top-down penuh ke nampan: garis kuning membentuk diagram ½ + ¼ + ⅛ …, satu kotak kecil kue bersinar di pojok, kartu kuning "sisa 1/1.048.576". Host mengangkat alis. **Tahan ±2,5 dtk setelah kata terakhir, lalu potong keras ke hitam** (tanpa fade, tanpa musik penutup). | Top-down lurus, diam (satu-satunya shot diam) |

## Catatan arah

- Twist (baris 14) diucapkan **sama datarnya** dengan baris lain. Jangan diberi efek dramatis atau musik naik; heningnya yang membuat lucu.
- Baris 1–4 tidak boleh lewat 13 dtk: dunia harus cepat dipahami.
- Potongan ke-11 sampai ke-20 tidak diperagakan satu per satu. Montase baris 10 dan lompatan ke baris 13 sudah cukup.
- Kotak sisa harus tetap terlihat di baris 14. Skala visualnya boleh dilebihkan (kotak sungguhan 1/1.048.576 tak kasatmata); kartu angka yang menjaga ketepatannya.
- Akhir menggantung: jangan tambahkan caption, kartu tanya, atau ajakan setelah baris 14. Musik berhenti bersamaan dengan potongan ke hitam.

## Versi 2: mode blok, lebih dramatis (`film.js`; versi 1 di `film_v1.js`)

Revisi atas catatan: ada bagian yang tumpang tindih, dan adegan kurang dramatis. Versi 2 menambah long shot,
wide shot, close-up wajah orang yang mengantre, dan memperlihatkan lingkungan (kota, jalan, rumah, senja).
Durasi 42,6 dtk; potong ke hitam di 42,1. Waktu VO ada di `LINES` (`film.js`) dan `kue-tak-habis.srt`.

| Waktu | Shot | Isi |
|---|---|---|
| 0–1,7 | Medium, frame 0 | Host + nampan kue, papan hook "BERBAGI = ½" utuh di atas. |
| 1,7–3,3 | Aerial kota | Jalan, rumah, lima pasang warga saling memberi setengah. |
| 3,3–5,0 | Two-shot dekat | Dua tetangga bertukar roti, satu kartu "1/2". |
| 5,0–8,0 | Two-shot | Ibu dan adik, 10 permen, 5 meluncur. |
| 8,0–12,2 | Kedai pizza | Loyang dibelah, pembeli dapat ½. |
| 12,2–13,0 | Wide tinggi | Warga kota mengangguk, tak ada yang protes. |
| 13,0–13,9 | Eksterior rumah host | Rumah dengan jalan di belakangnya. |
| 13,9–15,5 | Close host | Satu kue di nampan, penghitung "0" di dinding. |
| 15,5–16,3 | Pintu terbuka | Teman pertama melambai di pintu. |
| 16,3–17,4 | Aerial antrean | Antrean dari pintu belakang mengular sepanjang jalan. |
| 17,4–18,7 | Close-up wajah | Wajah-wajah yang menunggu (berharap), lalu anak bertopi kuning. |
| 18,7–25,3 | Medium ↔ wajah teman | Potongan 1–4, kartu ½, ¼, ⅛, 1/16 di atas kepala penerima. |
| 25,3–26,7 | Aerial senja | Antrean sudah sampai ujung jalan. |
| 26,7–29,8 | Nampan + makro | Potongan makin tipis; irisan tipis di piring tamu. |
| 29,8–31,7 | Teman ke-10 | Kaca pembesar, kartu "1/1.024". |
| 31,7–33,5 | Wajah ragu + bisik-bisik | Antrean senja mulai ragu. |
| 33,5–34,7 | Wide kerumunan | Kartu merah besar "0?" di atas beberapa kepala. |
| 34,7–37,0 | Host + penghitung "20" | Cahaya lampu, wajah cemas. |
| 37,0–37,8 | Dari atas bahu host | Turun ke nampan. |
| 37,8–42,1 | Top-down diam | Diagram ½ + ¼ + …, sisa bersinar di pojok, kartu "sisa 1/1.048.576". Lalu hitam. |

Perbaikan tumpang tindih: kartu "½" tidak lagi menutupi papan hook; tetangga tidak saling tembus;
kartu "1 loyang" di atas pizza, bukan di topi koki; kartu "1 kue" dihapus (caption sudah menyebutnya);
teman tidak menutupi host; kartu "0?" tidak bertumpuk; kartu "sisa" di atas, jauh dari caption;
figur antrean yang berdiri di depan lensa disembunyikan saat close-up; lampu gantung disembunyikan di shot top-down.

## Versi 3: proporsi nyata, lingkungan hidup, ruang napas

Revisi atas catatan: rumah dan karakter tidak proporsional, lingkungan terlalu padat tapi tidak hidup,
shot terlalu dekat ke karakter.

- **Skala:** orang 1,8 m, pintu 2,1 m, satu lantai 3,1 m. Rumah 6,5–9,5 m lebar dengan teras, tiang,
  pagar besi, gerbang geser, halaman, motor parkir, AC, tandon air atau parabola. Jalan dua lajur 6,4 m,
  trotoar 2,4 m dengan kanstin dan saluran air.
- **Lingkungan lebih kompleks, kepadatan lebih longgar:** kavling 10 m; deretan ruko (TOKO KUE, WARUNG MAKAN,
  APOTEK, FOTOKOPI, LAUNDRY, BENGKEL, SEMBAKO, BAKSO, PULSA, ROTI) dengan tenda bergaris dan papan nama;
  masjid berkubah dan menara; baris rumah kedua; gedung-gedung di latar; tiang listrik dengan kabel,
  lampu jalan, zebra cross, polisi tidur, halte, pohon kelapa dan pohon peneduh.
- **Hidup:** mobil dan motor (dengan pengendara) lalu-lalang, pejalan kaki di trotoar, burung terbang,
  awan bergerak, layangan, uap gerobak bakso, jemuran bergoyang, kucing, anak-anak di lapangan.
- **Interior:** rumah Ibu (bingkai foto, jam dinding, rak buku, TV, karpet, lampu, kalender, tanaman);
  kedai pizza (papan menu, rak kotak, kulkas minuman, kursi bar, lampu gantung); rumah host dinding 3,6 m.
- **Ruang napas:** semua kamera mundur. Shot medium memperlihatkan badan utuh dengan ruang di atas kepala;
  close-up berhenti di dada; wajah antrean diambil dari tepi jalan, tiga-perempat depan, beberapa wajah sekaligus.

## Versi 4: cerita lebih hidup, 93 detik, berakhir dengan kesimpulan

Revisi atas catatan: cerita harus lebih menarik dan hidup, minimal 1 menit 30 detik, dan berakhir dengan
satu kesimpulan (bukan menggantung lagi).

**Alur baru**
1. *Dunia & aturan (0–17 s):* kota pagi, Ibu dan permen, tukang pizza, aerial kota: "aturan turun-temurun".
2. *Ulang tahun (17–29 s):* eksterior rumah berbalon, spanduk SELAMAT ULANG TAHUN!, kue lapis satu-satunya,
   satu kampung datang, wajah-wajah berharap.
3. *Pembagian (29–48 s):* Raka sahabatku dapat ½; ¼, ⅛, 1/16; senja, antrean sampai ujung jalan;
   teman kesepuluh dapat 1/1.024 dan perlu kaca pembesar.
4. *Keraguan (48–55 s):* bisik-bisik "0?", Pak RT berjalan di jalan dengan kalkulator, lalu masuk rumah.
5. *Malam (55–62 s):* 20 orang kebagian; tampak atas: kueku masih ada.
6. *Pertanyaan (62–68 s):* kalkulator Pak RT "0,999999…"; Pak RT dan host bingung: ke mana semua potongannya?
7. *Penyatuan (68–80 s):* semua teman kembali, potongan ½, ¼, ⅛, 1/16, … mendarat kembali di nampan,
   persamaan tersusun bertahap di layar.
8. *Kesimpulan (80–92,5 s):* semua bersorak; tampak atas kue utuh dengan kartu
   **½ + ¼ + ⅛ + … = 1**: "Satu kue utuh." Lalu hitam.

Karakter baru: Pak RT (peci, kemeja putih, kalkulator), muncul di kota sejak awal, menjadi penanya di akhir.
Suasana berganti pagi → siang → senja → malam (langit berbintang, jendela menyala).

## Versi 5: kesimpulan, lalu kebingungan (104 detik)

Revisi atas catatan: akhir dibuat seperti "sampai kapan aku harus memotongnya?". Setelah host tahu
½ + ¼ + ⅛ + … pasti sama dengan 1, host justru bingung.

| Waktu (s) | Shot | Isi |
|---|---|---|
| 84,0–90,0 | Top-down | Kue utuh, kartu ½ + ¼ + ⅛ + … = 1, "Satu kue utuh." |
| 90,0–94,0 | Medium host, dorong pelan | Sorakan berhenti. Host berpikir (tangan di dagu): "Tapi tunggu. Hasilnya baru tepat 1 kalau aku memotong tanpa henti." Wajah berubah cemas. |
| 94,0–96,6 | Ke arah pintu | Teman ke-21 (topi hijau) masuk membawa piring kosong. Semua menoleh. "Tok, tok. Teman ke-21 datang." |
| 96,6–99,2 | Close-up pisau | Pisau turun ke pojok kecil yang bersinar, sisa yang tidak pernah habis. "Berarti aku harus memotong lagi." |
| 99,2–103,4 | Close-up host, dorong pelan | Host memegang pisau, wajah cemas: "Sampai kapan aku harus memotongnya?" Potong ke hitam. |

Logikanya: jumlah ½ + ¼ + … baru tepat 1 setelah potongan yang tak terhingga banyaknya. Setiap
pemotongan yang nyata selalu menyisakan 1/2ⁿ > 0. Kesimpulannya benar, tetapi pertanyaan host tetap terbuka.

## Versi 6: gerakan halus, detail, cahaya dan warna

Revisi atas catatan: gerakan dibuat lebih halus; detail tiap aset ditambah; pencahayaan, saturasi
dan vibrance diperkaya. Cerita dan timing sama dengan versi 5.

- **Gerakan:** 30 fps (sebelumnya 24). Pergantian pose dicampur selama ~0,5 detik dengan kurva smootherstep,
  tanpa lompatan. Langkah kaki masuk dan keluar perlahan, dengan bob tubuh yang lembut dan ayunan kiri-kanan.
  Saat diam, karakter bernapas dan memindahkan berat badan, masing-masing dengan fase sendiri supaya tidak serempak.
  Gerak kamera memakai kurva sinus yang lebih lembut daripada kubik. FXAA menghaluskan tepi yang bergerak.
- **Detail aset:** baju NPC kini punya kerah, plaket kancing, saku dan jahitan ujung; ada ikat pinggang
  bergesper dan sol sepatu. Rumah host diberi lantai papan kayu, wainscot dengan list putih, plint,
  gorden bertali, tiga foto berbingkai, jam dinding yang jarumnya berjalan, karpet, lemari kecil dan
  tanaman, serta bola lampu di bawah kap.
- **Cahaya:** lampu belakang (rim light) yang mengikuti kamera memisahkan karakter dari latar.
  Lampu gantung menjadi sumber cahaya nyata yang makin terang dari siang ke senja ke malam.
  Kilau plastik tipis di sudut-sudut balok dan bloom lembut pada lampu, jendela menyala, langit dan pojok kue.
- **Warna:** saturasi dinaikkan per suasana, ditambah vibrance (warna kusam diangkat lebih banyak,
  kulit tetap wajar), kontras kurva-S, dan split-toning (bayangan sedikit biru, sorotan hangat).

## English version ("The Endless Cake")

Same picture and timing as version 6, with the story told in English.
- Captions are hand-cut into whole phrases ("In this world, | when you share, | you must give away | exactly 1/2 | …"),
  with line breaks placed between phrases. No card wraps on its own; this was checked in the browser for all 59 cards.
- Text in the scenes is translated: IN THIS WORLD / SHARING = 1/2, DECEMBER, 1 pizza, HAPPY BIRTHDAY!,
  1/1,024, left 1/1,048,576, 0.999999…. Pak RT is "the neighborhood chief". Shop signs stay Indonesian
  because the story is set in an Indonesian town.
- Files: `film_en.js` (assembled with `LANG = 'en'`), `endless-cake-en.srt` (one cue per caption card),
  `vo/el/lines_en.txt` (numbers spelled out for the voice-over).
- `film.js` is the Indonesian build (`LANG = 'id'`) and `film_en.js` the English one. To render English, use `film_en.js` as the page's `film.js`.
