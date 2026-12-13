# Cek fakta — Kenapa roda harus bulat?

| Klaim di video | Status | Dasar |
|---|---|---|
| Titik tengah roda segitiga dan kotak naik-turun saat menggelinding di lantai datar; lingkaran tidak. | Benar (hitung) | Segi-n bersirkumradius r berputar mengelilingi pojoknya: tinggi poros = r·cos φ, φ ∈ [−π/n, π/n]. Untuk r = 0,16: segitiga 0,08–0,16, kotak 0,113–0,16. Lingkaran: tinggi = r tetap. |
| Di kotak, pojok lebih jauh dari titik tengah daripada sisi. | Benar | Pusat→pojok = r; pusat→tengah sisi = r·cos 45° ≈ 0,707 r. |
| Di lingkaran, semua jarak pusat ke tepi sama (jari-jari). | Benar | Definisi lingkaran. |
| "Roda kayu tertua: 5.000 tahun lebih." | Benar | Roda Rawa Ljubljana (Slovenia, ditemukan 2002): penanggalan radiokarbon ±5.100–5.350 tahun; Guinness: 5.170 tahun. [Wikipedia](https://en.wikipedia.org/wiki/Ljubljana_Marshes_Wheel), [Guinness](https://www.guinnessworldrecords.com/world-records/713722-oldest-wheel), [slovenia.si](https://slovenia.si/art-and-cultural-heritage/worlds-oldest-wheel-found-in-slovenia) |
| "Awalnya malah buat bikin gerabah." | Benar, dengan catatan | Roda gerabah (Mesopotamia, ±3500 SM atau lebih awal) mendahului roda kendaraan sekitar beberapa abad. [Wikipedia: Wheel](https://en.wikipedia.org/wiki/Wheel), [World History](https://worldhistory.org/article/1859/mesopotamian-inventions/). Catatan: penanggalan pasti masih diperdebatkan. Bunyi narasi "awalnya" aman untuk Shorts. Jangan menyebut "Mesopotamia menemukan roda kendaraan pertama". |
| Roda kotak bisa mulus di jalan bergelombang. | Benar (hitung + literatur) | Kotak bersisi 2a di jalan lengkung y = −a·cosh(x/a), periode 2a·asinh(1): poros tetap di ketinggian yang sama, tepat di atas titik sentuh (dicek numerik dengan Python, simpangan 0). Hall & Wagon, *Roads and Wheels* (1992). Sepeda roda kotak Stan Wagon (Macalester College) dan pameran Exploratorium. [Wikipedia: Square wheel](https://en.wikipedia.org/wiki/Square_wheel), [Hall](https://web.mst.edu/lmhall/Personal/RoadsWheels/roads.html) |

## Jawaban tantangan (untuk komentar yang di-pin)

**"Roda segitiga, bisa mulus juga?"** Di jalan catenary: **tidak**. Saat segitiga menggelinding di satu lengkung, pojoknya **menabrak lengkung berikutnya** ([Science News](https://www.sciencenews.org/article/riding-square-wheels)). Pada jalan lengkung catenary, roda segi-n baru mulus mulai dari n = 4. Bentuk lain (elips, kardioid, tetes air) punya jalannya sendiri. Jadi matematikanya tetap sama: **pilih jalan yang membuat poros rata.**

Contoh balasan: "Coba dulu di kertas! Spoiler: di jalan bergelombang kayak tadi, pojok segitiga nabrak gelombang berikutnya. Gedubrak lagi 😄"
