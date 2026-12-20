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
