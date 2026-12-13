# Matematika Receh — seri Toon 3D

Seri Shorts 9:16 (±40 dtk per episode) dalam gaya `/toon3d` v3 (`toon3d-style/STYLE.md`). Pertanyaannya receh, jawabannya matematika sungguhan.

**Rumus tiap episode:** pertanyaan receh → coba versi "salah" yang lucu (gedubrak) → lihat apa yang **diukur** → satu ide matematis yang kuat → twist yang menantang anggapan → tantangan komentar.

| # | Judul | Pertanyaan receh | Pesan matematis | Status |
|---|---|---|---|---|
| 1 | **Kenapa roda harus bulat?** (`films/roda-bulat/`) | Kotak kan lebih gampang dibuat? | Lingkaran = semua titik tepinya **berjarak sama** dari pusat (jari-jari), jadi poros tidak naik-turun. Twist: roda kotak bisa mulus di jalan **catenary**; yang penting **poros rata**, bukan "harus bulat". | film.js jadi, draf bisu dirender |
| 2 | **Kenapa atap segitiga?** (`films/atap-segitiga/`) | Atap datar kan lebih simpel? | **Segitiga itu kaku**: 3 sisi tetap → hanya 1 bentuk (SSS). Kotak bisa "mlenyot" jadi jajargenjang. Plus **kemiringan** mengalirkan hujan. | naskah + storyboard |
| 3 | **Kalau dunia tanpa matematika** (`films/dunia-tanpa-matematika/`) | Enak dong, nggak ada PR? | Matematika = **cara kita sepakat** soal berapa, seberapa besar, kapan, dan di mana. Tanpa ukuran bersama, hidup sehari-hari kacau. | naskah + storyboard |

## Aturan seri (di atas aturan gaya toon3d)

- **Hook = pertanyaan receh di papan tulis** + host + benda "salah" (roda kotak / atap datar / jam tanpa angka) di frame 0.
- **Humor dari fisika yang diperagakan**, bukan dari kata-kata: gedubrak, kolam di atap, kursi goyang. Setiap lelucon harus menunjukkan ukuran yang salah.
- **Satu warna = satu konsep sepanjang seri:** kuning = besaran yang tetap / jawaban (jari-jari, sudut, ukuran), merah = yang bermasalah (naik-turun, mlenyot, bocor), biru = aturan / kunci ("poros rata", "3 sisi = 1 bentuk").
- **Jejak kapur** adalah alat seri: benda bergerak meninggalkan jejak di dinding (jejak poros, jejak tetes air). Matematikanya kelihatan dari bentuk jejaknya.
- **Penutup = tantangan komentar** yang benar-benar bisa dijawab (dan jawabannya ada di `FACTS.md` untuk balasan komentar yang di-pin).
- Narasi santai, kalimat pendek, boleh bunyi-bunyian (gedubrak, wuuus, plung). Caption = narasi persis, 2–5 kata, angka berupa digit.

## Aset bersama (sudah ada di kit toon3d)

| Aset | Sumber | Dipakai di |
|---|---|---|
| Host 3D berbeskap | `assets/host.glb` (`loadFigure`) | semua |
| Papan tulis kapur, tulisan kapur di dinding | `P.chalkboard`, `P.chalkText` | semua |
| Kartu angka, papan rambu | `card`, `signpost` | semua |
| Ruang: dinding bata/plester, lantai papan, lis, rak, lampu, bohlam, jendela, tanaman, tong, karung, peti | `props.js` | semua |
| Suasana `study`, `storehouse` (+ `workshop` milik ep. 1) | `MOODS` | semua |

## Aset baru per episode (dibuat di film.js, dari bentuk dasar)

- **Ep. 1:** `polyWheel(n, r)` roda segi-n / lingkaran berhub merah; `makeCart(wb)` gerobak 4 roda; `rollFlat` (roda segi-n menggelinding di lantai datar); `rollCatenary` + jalan lengkung catenary (`ExtrudeGeometry`); `chalkTrail` (jejak kapur yang terbuka mengikuti roda lewat clipping plane); `stick` (jari-jari berwarna yang tumbuh dari pusat); roda kayu kuno (papan + hub persegi); roda gerabah berputar + gerabah (`LatheGeometry`).
- **Ep. 2:** rumah maket (dinding kotak + atap prisma segitiga / atap datar); hujan (garis tetes, `noNormal`); genangan + bebek karet; rangka batang-baut (kotak & segitiga) dengan engsel di tiap sudut; kuda-kuda atap; menara listrik siluet.
- **Ep. 3:** jam dinding tanpa angka (jarum berputar liar); uang kertas kosong; timbangan; resep kapur "garam: secukupnya × ?"; pintu kebesaran/kekecilan; kursi berkaki tidak sama panjang; deretan rumah tanpa nomor; penggaris/meteran.

## Urutan produksi

1. Ep. 1 sudah ada: rekam VO dari `films/roda-bulat/lines.txt` → mix gaya rumah §6–8 → `mux.sh`.
2. Ep. 2 dan 3: salin template (`sh toon3d-style/tools/new_film.sh …`), tulis `film.js` dari storyboard di `TREATMENT.md`, cek `render.mjs --at` + `measure.py`, lalu render.
