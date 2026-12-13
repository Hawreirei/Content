# Matematika Receh #1 — Kenapa roda harus bulat?

Gaya `/toon3d` v3 · 1080×1920 · 41,8 dtk · 24 fps · `film.js` di folder ini (draf bisu sudah dirender).

**Pesan matematis:** lingkaran adalah bentuk yang setiap titik tepinya **berjarak sama dari pusat** (jari-jari). Karena itu poros roda bulat tidak naik-turun. Roda segitiga dan kotak punya pojok yang **lebih jauh** dari pusat daripada sisinya, jadi porosnya naik-turun (gedubrak). Twistnya: syarat sebenarnya **poros rata**, bukan "harus bulat". Roda kotak bisa mulus di jalan bergelombang catenary.

**Kode warna:** kuning = jari-jari dan jejak yang rata · merah = jejak yang naik-turun, jarak ke pojok · biru = jarak ke sisi, kunci "poros rata".

## Naskah (VO, tag ElevenLabs)

| # | Waktu | Narasi | Tag |
|---|---|---|---|
| 1 | 0,3–2,0 | Kenapa roda harus bulat? | [curious] |
| 2 | 2,0–3,8 | Kotak kan lebih gampang dibuat? | [playful] |
| 3 | 3,8–5,2 | Oke, kita adu. | [excited] |
| 4 | 5,2–6,9 | Segitiga: gedubrak! | [laughs] |
| 5 | 6,9–8,6 | Kotak: dugdug-dugdug. | [playful] |
| 6 | 8,6–10,2 | Lingkaran: wuuus. | [relieved] |
| 7 | 10,2–12,0 | Lihat jejak titik tengahnya. | [curious] |
| 8 | 12,0–13,8 | Segitiga dan kotak naik-turun. | |
| 9 | 13,8–15,4 | Lingkaran? Lurus rata. | [impressed] |
| 10 | 15,4–17,4 | Di kotak, pojoknya lebih jauh | [explaining] |
| 11 | 17,4–19,0 | dari titik tengah. | |
| 12 | 19,0–21,0 | Di lingkaran, semua jaraknya sama: | |
| 13 | 21,0–22,6 | jari-jari. | [warmly] |
| 14 | 22,6–24,4 | Porosnya rata, jalannya mulus. | [satisfied] |
| 15 | 24,4–26,4 | Roda kayu tertua: lima ribu tahun lebih. | [storytelling] |
| 16 | 26,4–28,2 | Awalnya malah buat bikin gerabah. | [amused] |
| 17 | 28,2–29,6 | Tapi tunggu… | [whispers] |
| 18 | 29,6–31,6 | Roda kotak bisa mulus, | [excited] |
| 19 | 31,6–33,6 | asal jalannya bergelombang pas. | |
| 20 | 33,6–35,4 | Kuncinya bukan bulat, | [emphatic] |
| 21 | 35,4–37,4 | tapi poros yang tetap rata. | |
| 22 | 37,4–39,6 | Roda segitiga, bisa mulus juga? | [curious] |
| 23 | 39,6–41,8 | Tulis di komentar! | [cheerful] |

Baris polos (tanpa tag) untuk rekaman: `lines.txt`.

## Latar (set)

| Set | Lokasi di dunia | Suasana | Isi |
|---|---|---|---|
| **A — Bengkel roda** | origin (0, 0, 0), dinding z −1,6 | `storehouse` | dinding bata (base dingin `#6A4A44`), balok + 2 tiang, 2 bohlam, papan tulis "Roda harus bulat?", rak, tong, karung. Sudut kiri: roda kayu kuno bersandar di dinding (3 papan + hub persegi), roda gerabah berputar dengan gerabah tanah liat, papan rambu "5.000 thn+", kapur "gerabah". |
| **B — Lintasan uji** | x = 20 | `study` | dinding hijau-papan-tulis `#456052` + lis kayu rendah, lampu gantung hijau, jendela, rak buku, tanaman. 3 rel kayu bertingkat (y 2,0 / 1,4 / 0,8): segitiga, kotak, lingkaran. Jejak kapur poros di dinding, label kapur tiap lajur dan hasilnya ("naik-turun" merah, "rata" → "jari-jari" kuning). |
| **C — Jalan gelombang** | x = 40, dinding z −1,3 | `workshop` (baru: turunan `storehouse`, fill biru lebih kuat, exposure 1,68) | meja kerja panjang dengan jalan 14 lengkung catenary, gerobak roda kotak + cangkir biru, jejak kapur poros lurus kuning "poros: rata", papan tulis "jalan gelombang" → "roda segitiga?", roda segitiga + kartu "?", karung, tong. |

## Storyboard

| Shot | Waktu | Set | Kamera | Aksi | Layar |
|---|---|---|---|---|---|
| 1 **Hook / thumbnail** | 0–2,0 | A | medium, dorong pelan (z 4,3 → 4,0) | host menunjuk ke papan & gerobak beroda kotak | papan "Roda harus bulat?", gerobak di depan |
| 2 Gedubrak kecil | 2,0–3,8 | A | dorong ke gerobak, turun | host angkat bahu (`palms`) → gerobak berguling satu pojok, terantuk, cangkir merah bergoyang; host `wow` | |
| 3 Adu | 3,8–5,2 | B | potong keras, lebar 3 lajur | 3 roda menunggu di kiri rel; label kapur muncul | "segitiga" |
| 4 Segitiga | 5,2–6,9 | B | lajur atas | roda segitiga berguling 5 pojok, jejak kapur merah melengkung tinggi | |
| 5 Kotak | 6,9–8,6 | B | lajur tengah | roda kotak 6 pojok, jejak merah lebih landai | |
| 6 Lingkaran | 8,6–10,2 | B | lajur bawah | lingkaran meluncur, jejak kuning lurus | |
| 7 Bandingkan | 10,2–15,4 | B | mundur lebar, host masuk dari kiri | host menunjuk; "naik-turun" (merah) di 2 lajur atas, "rata" (kuning) di bawah | 3 jejak sekaligus |
| 8 Kenapa: kotak | 15,4–19,0 | B | close-up roda kotak | batang merah pusat→pojok tumbuh, lalu batang biru pusat→sisi (lebih pendek) | merah > biru |
| 9 Kenapa: lingkaran | 19,0–22,6 | B | turun ke roda bulat | 8 jari-jari kuning tumbuh satu per satu; "rata" diganti "jari-jari" | semua sama |
| 10 Payoff | 22,6–24,4 | B | mundur lebar | host `cheer` | |
| 11 Asal-usul | 24,4–28,2 | A (sudut kiri) | potong ke sudut | host menoleh kiri & menunjuk; rambu "5.000 thn+" pop; roda gerabah berputar, kapur "gerabah" | |
| 12 Twist | 28,2–33,6 | C | potong keras, ikuti gerobak | "Tapi tunggu…"; gerobak roda kotak melaju di jalan lengkung, bak tetap datar, jejak kapur poros lurus kuning; host `wow` | |
| 13 Kunci | 33,6–37,4 | C | mundur sedikit | host menjelaskan lalu mengangkat papan "poros rata" (biru); kapur "poros: rata" | |
| 14 Tantangan | 37,4–41,8 | C | geser ke kiri, dorong | papan → "roda segitiga?"; roda segitiga + kartu "?" pop di jalan; host menunjuk lalu `palms` | "Tulis di komentar!" |

## Detail teknis

- Roda segi-n di lantai datar: `rollFlat(n, r, s)`. Setiap sisi (panjang L = 2r·sin(π/n)) roda berputar 2π/n mengelilingi satu pojok; tinggi poros = r·cos φ, φ ∈ [−π/n, π/n]. Segitiga (r 0,16): poros 0,08–0,16; kotak: 0,113–0,16; lingkaran: tetap.
- Jalan catenary untuk kotak bersisi 2a (a = 0,12): lengkung y = H0 − a·cosh(u/a), periode 2a·asinh(1) = 0,2115. Poros berada tepat di atas titik sentuh, tinggi tetap H0 (dicek numerik). Kemiringan roda = −atan(sinh(u/a)). Jarak antarporos gerobak = 3 periode, jadi semua roda selalu sefase.
- Jejak kapur: tekstur kanvas jalur poros di dinding, dibuka dengan `clippingPlanes` (`renderer.localClippingEnabled = true`) sampai posisi roda.
- Pengukuran (`measure.py`, 13 still): luma 0,32 · gelap 22 % · saturasi 0,38 · hangat 0,14. Semua "ok".

## Caption TikTok (3 varian)

1. Roda kotak sebenarnya BISA jalan mulus… asal jalannya pas. 🛞📐 #matematika #faktaunik #belajardirumah
2. Kenapa roda bulat? Jawabannya bukan "biar bisa menggelinding". #matematikaseharihari #edukasi #fyp
3. Gedubrak vs wuuus: rahasia roda ada di jari-jari. Roda segitiga bisa mulus juga? Jawab di komentar 👇 #matematika #sains
