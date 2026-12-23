# Kue yang Tidak Pernah Habis — versi In This Town (2:15)

Penulisan ulang `films/kue-tak-habis` ke enam babak `in-this-town`, versi sederhana. Narator: host Hawreirei. Sahabat: Raka. Otoritas: Pak Wali Kota (the mayor).

Prinsip versi ini: satu benda (kue), satu tempat utama (rumah dan antrean), setiap kalimat menyebut hal yang terlihat di layar, tanpa istilah abstrak.

## 1. Kombinasi

| Babak | Kode | Fungsi |
|---|---|---|
| 1. Dunia dan aturan | 1I | Aturan rumus: setiap pemberian harus tepat setengah dari yang dimiliki (fungsi baru) |
| 2. Kejanggalan | 2B | Sahabat yang melihat (Raka: kok belum habis?), narator yang belum sadar |
| 3. Penyelidikan | 3I | Menguji aturan itu sendiri berulang-ulang untuk melihat ujungnya (fungsi baru) |
| 4. Kebenaran | 4H | Hal sepele yang diabaikan paling penting: potongan kecil di piring host |
| 5. Krisis | 5I | Aturan memaksa hal yang hampir mustahil di depan semua orang: membagi remah (fungsi baru) |
| 6. Twist | 6C | Berhasil, tapi harga kecil baru terlihat: satu teman lagi datang |

**Saling menyebabkan:** aturan "tepat setengah" (1) membuat kue tidak pernah habis (2). Pak Wali Kota mengujinya sendiri, dan hasilnya sama (3). Sebabnya: setengah selalu tertinggal di piring, dan semua potongan teman bila disatukan hampir jadi satu kue utuh (4). Karena aturan melarang memberi semuanya, host harus membagi remah di depan antrean (5). Saat semua sudah kebagian, satu teman lagi datang, jadi pemotongan tidak pernah selesai (6).

**Bahan twist di babak 1:** "aku mengundang semua temanku", ditambah tumpukan undangan di meja dan pintu rumah yang terlihat di shot babak 1.

**Angka** (dicek dengan Python): teman ke-n mendapat 1/2ⁿ dari kue. Teman ke-10 mendapat 1/1.024, sekitar 2 cm³ untuk kue 20 × 20 × 5 cm (sebesar dadu). Label di layar: 1/2, 1/4, 1/8, …, 1/1.024. Di babak 4: 1/2 + 1/4 + 1/8 + … = 1.

## 2. Naskah (EN 380 kata · ID 307 kata, dihitung dengan `wc -w`)

Dialog langsung: 2 kalimat (Raka di babak 2, teman di babak 5). Kalimat penutup 5 kata (ID) / 6 kata (EN), lalu langsung hitam.

### 1. Dunia dan aturan · 0–27 dtk · 20% · 1I · warna: siang hijau-kuning (`day`)

| English (73 kata) | Indonesia (66 kata) |
|---|---|
| In this town, there is one rule. When you share, you must give away exactly half of what you have. Not more. Not less. Mrs. Sari has ten oranges. Her neighbor gets five. Grandpa has two kites. His grandson gets one. The meatball seller has one bowl. His friend gets half a bowl. Everyone follows the rule. Today is my birthday. Mom made one cake. Just one. And I invited all my friends. | Di kota ini, ada satu aturan. Kalau kamu berbagi, kamu harus memberi tepat setengah dari yang kamu punya. Tidak boleh lebih. Tidak boleh kurang. Bu Sari punya sepuluh jeruk. Tetangganya dapat lima. Kakek punya dua layangan. Cucunya dapat satu. Tukang bakso punya satu mangkuk. Temannya dapat setengah. Semua orang menurut. Hari ini aku ulang tahun. Ibu membuat satu kue. Cuma satu. Dan aku mengundang semua temanku. |

### 2. Kejanggalan · 27–48 dtk · 16% · 2B · warna: oranye hangat pesta (`room`)

| English (68 kata) | Indonesia (48 kata) |
|---|---|
| Raka comes first. He gets half the cake. Half is left on my plate. My second friend gets half of what is left. So does the third. My cake gets smaller. The line goes past the gate. My tenth friend gets a piece the size of a dice. Then Raka asks, "Why isn't your cake gone yet?" I look at my plate. There is still a tiny piece. | Raka datang pertama. Dia dapat setengah kue. Di piringku tinggal setengah. Teman kedua dapat setengah dari sisanya. Teman ketiga juga. Kueku makin kecil. Antreannya sampai ke luar pagar. Teman kesepuluh dapat potongan sebesar dadu. Lalu Raka bertanya, "Kok kuemu belum habis?" Aku melihat piringku. Masih ada sepotong kecil. |

### 3. Penyelidikan · 48–69 dtk · 15% · 3I · warna: krem terang, fokus ke meja (`room`, lampu lebih terang)

| English (52 kata) | Indonesia (41 kata) |
|---|---|
| We want to know when it ends. The mayor of our town brings a small knife. All my friends watch. He tries it himself. Cut it in half. Still there. Cut it in half again. Still there. A third time. Still there. The piece gets smaller every time, but it never disappears. | Kami ingin tahu, kapan kue ini habis. Pak Wali Kota datang membawa pisau kecil. Semua teman ikut menonton. Dia mencoba sendiri. Potong setengah. Masih ada. Potong setengah lagi. Masih ada. Ketiga kalinya. Tetap masih ada. Potongannya makin kecil, tapi tidak pernah hilang. |

### 4. Kebenaran · 69–97 dtk · 21% · 4H · warna: keemasan senja (`roomDusk`)

| English (85 kata) | Indonesia (71 kata) |
|---|---|
| Then I understand. Every time I share, I only give away half. The other half always stays on my plate. However small it gets, half always stays behind. So my cake will never be gone. The mayor collects all my friends' pieces. Half, plus a quarter, plus an eighth, and so on. Put back together, they make one cake. Almost whole. The only thing missing is the tiny piece on my plate. If I keep sharing forever, their pieces make one whole cake. Exactly one. | Lalu aku paham. Setiap kali berbagi, aku hanya memberi setengah. Setengahnya lagi selalu tinggal di piringku. Sekecil apa pun, selalu ada setengah yang tertinggal. Jadi kueku tidak akan pernah habis. Pak Wali Kota mengumpulkan semua potongan teman-teman. Setengah, ditambah seperempat, ditambah seperdelapan, dan seterusnya. Disatukan lagi, jadilah satu kue. Hampir utuh. Kurangnya cuma potongan kecil di piringku. Kalau aku terus membagi tanpa berhenti, potongan mereka akan jadi satu kue utuh. Tepat satu. |

### 5. Krisis · 97–122 dtk · 19% · 5I · warna: ungu-merah malam, horizon miring (`roomNight` + mood krisis)

| English (71 kata) | Indonesia (56 kata) |
|---|---|
| But the line is not over. More friends are still waiting. My piece is now as small as a crumb. The knife can barely cut it. My friends start to complain. "Where is my share?" A rule is a rule. I am not allowed to give it all away. I may only give half. The night gets late. The clock is past ten. I cut the crumb slowly, with shaking hands. | Tapi antrean belum selesai. Masih ada teman yang menunggu. Potonganku sekarang sebesar remah. Pisau hampir tidak bisa memotongnya. Teman-teman mulai protes. "Mana bagianku?" Aturan tetap aturan. Aku tidak boleh memberi semuanya. Aku hanya boleh memberi setengah. Malam makin larut. Jam dinding sudah lewat pukul sepuluh. Raka memegangi piringku. Aku memotong remah itu pelan-pelan, dengan tangan gemetar. |

### 6. Twist · 122–134 dtk · 9% · 6C · warna: biru gelap, pintu diketuk (`roomNight`)

| English (31 kata) | Indonesia (25 kata) |
|---|---|
| At last, the final friend gets his share. I sigh with relief. Then, knock, knock. Someone is at the door. One more friend has come. How long do I keep cutting? | Akhirnya, teman terakhir dapat bagiannya. Aku menarik napas lega. Lalu, tok, tok. Ada yang mengetuk pintu. Satu teman lagi datang. Sampai kapan aku harus memotongnya? |

## Video (blok3d, versi Inggris saja)

Sumber: `films/kue-tak-habis-kota/` (`src/`, `make.sh`, shot list lengkap di `TREATMENT.md`, SRT `endless-cake-town-en.srt`).

Waktu sebenarnya per babak, diukur dari VO ElevenLabs (`inthistown1.mp3`, narasi 137,8 dtk, lalu langsung hitam):

| Babak | Waktu | Warna dominan (mood) |
|---|---|---|
| 1 Dunia & aturan | 0–29,3 | siang: langit biru, alun-alun hijau, ruang krem (`day`, `room`) |
| 2 Kejanggalan | 29,3–50,9 | oranye hangat pesta sore (`party`, `afternoon`) |
| 3 Penyelidikan | 50,9–69,7 | senja merah muda-keemasan (`roomDusk`) |
| 4 Kebenaran | 69,7–100,8 | ruang biru malam, lampu emas (`roomNight`) |
| 5 Krisis | 100,8–123,3 | merah-magenta, lampu berkedip, horizon miring 5–11° bergantian (`crisis`, `crisisOut`) |
| 6 Twist | 123,3–137,8 | biru dingin larut malam, horizon datar, hening sebelum ketukan (`roomLate`) |

Aturan In This Town yang dipakai:
- 68 shot, rata-rata 2,03 dtk. Dua shot panjang: #0 (babak 1, 5,1 dtk) dan #48 (babak 4, persamaan, 5,3 dtk).
- Potongan 0,08 dtk sebelum kata kunci. Satu gerak kamera pelan per shot. Close-up wajah hanya saat emosi berubah.
- Pola tatap: Raka menoleh → kamera ikut → nampan; aku menunduk → kamera turun → remah.
- Shot rumah dari jalan di babak 1 (#10) diulang malam hari di babak 5 (#49).
- Roll hanya di babak 5.
- 3 set: alun-alun, dalam rumah, dan rumah dari luar.
- Caption satu kata.
- Perubahan kecil dari rencana: rumah memakai meja panjang dengan talenan di samping nampan. Pak Wali Kota menyusun kembali potongan teman-teman di talenan, jadi lubang 1/8.192 terlihat. Remah tetap di nampanku.

## Audio

- VO: dibuat di ElevenLabs v3 dari `films/kue-tak-habis-kota/VO_ELEVENLABS.md`. Caption, potongan kamera, dan aksi mengikuti waktu VO. Waktunya diukur dengan `audio/align_vo.py` (forced alignment espeak-ng + DTW).
- Backsound: musik dari YouTube, diulang dengan crossfade 2 dtk dan diredam (ducking) di bawah suara narator. Lihat `audio/mix.sh`. File audio tidak disimpan di repo.
