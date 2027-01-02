# Live Math: kuis hitung cepat di TikTok Live

Penonton menjawab soal lewat komentar. Skor dihitung otomatis dan 10 pemain teratas tampil di layar.

Status: **tahap 2 terpasang** di https://live-math.arifhariri2.workers.dev, menunggu API key Euler Stream dan uji dengan live sungguhan. Siaran memakai **satu HP Android** lewat mode **Mobile gaming** di TikTok.

## 1. Alur

```
Komentar, follow, gift di TikTok Live
        ↓  Euler Stream (wss://ws.eulerstream.com)
Halaman game di Chrome HP: soal, timer, skor, 10 besar
        ↓  TikTok Mobile gaming menyiarkan layar HP
Penonton
```

Halaman game tersambung langsung ke Euler Stream. Server kecil di Cloudflare menyimpan API key dan memberi tiket masuk yang berlaku 60 detik, hanya untuk akun @bukanhawreirei. API key tidak pernah ada di halaman.

## 2. Aturan permainan

| Hal | Aturan |
|---|---|
| Soal biasa (+, −, ×, ÷) | 10 detik |
| Soal campuran, misalnya `6 + 4 × 3` | 15 detik |
| Urutan | 4 soal biasa, lalu 1 campuran, berulang |
| Jawaban benar | 50 poin |
| Bonus cepat | 0 sampai 50 poin, turun sesuai waktu. Maksimal 100 poin per soal |
| Kesempatan | Satu kali per orang per soal |
| Jawaban salah | 0 poin, tidak dikurangi |
| Follow | +500, satu kali per akun selamanya (unfollow lalu follow lagi tidak dihitung) |
| Gift | Tiga tingkat menurut harga satu gift: **Mawar** (1–29 koin) +50, **Donat** (30–98) +1.500, **Topi** (99 ke atas) +5.000. Setiap gift menambah poin tanpa batas, dan gift beruntun dihitung per buah (10 Mawar = +500) |
| Power-up | Benar 3 soal berturut-turut membuat satu soal berikutnya berpoin double (benar + cepat), lalu hitungan mulai dari nol lagi. Soal double yang salah atau terlewat hangus |
| Sesi | 450 soal, sekitar 83 menit. Juara tampil 10 detik, lalu skor direset dan sesi berikutnya mulai sendiri. Follow atau gift di jeda itu masuk ke sesi berikutnya |
| All time high | Skor tertinggi satu sesi sepanjang masa, termasuk poin gift dan follow. Bertahan setelah reset; dihapus lewat **Atur → Hapus rekor** |
| Poin sama | Yang jawaban benarnya lebih banyak di atas, lalu yang lebih dulu mencapai poin itu |
| Leaderboard | Mulai dari nol tiap live, riwayat tetap disimpan |

Angka-angka ini ada di `AWAL`, baris atas `app/inti.js`. Tingkat soal, bonus follow, bonus gift, efek suara, volume musik latar, dan delay bisa diubah dari tombol **Atur**.

Komentar yang diterima: `12`, `12 kak!`, `=12`, `jawabannya 12`, `7+5=12`. Komentar tanpa angka diabaikan dan tidak menghabiskan kesempatan.

## 3. Masalah utama: delay siaran

Penonton melihat soal beberapa detik setelah tampil di HP Anda, lalu komentarnya butuh waktu untuk kembali. Waktu itu soal biasa masih 5 detik. Kalau program menutup jawaban tepat 5 detik, hampir semua jawaban benar tertolak.

Hasil simulasi 200.000 jawaban yang diketik sebelum timer habis di HP penonton. Anggapan: delay 2 sampai 8 detik. Delay akun Anda harus diukur.

| Cara | Soal 5 detik | Soal 15 detik |
|---|---|---|
| Ditutup tepat waktu | 1% diterima | 66% diterima |
| Ditunggu 3 + 2 detik | 68% | 97% |
| Ditunggu 3 + 4 detik | 94% | 100% |

Solusinya (versi sekarang, tanpa jeda):

1. Begitu 10 atau 15 detik habis, soal **langsung berganti**.
2. Soal lama tetap menerima jawaban di belakang layar selama 8 detik (delay 3 + toleransi 5). Komentar dicocokkan ke soal yang kuncinya sama, jadi jawaban yang telat masuk ke soal yang benar.
3. Poin dan 10 besar berubah saat itu juga, begitu komentar diterima.
4. Soal yang masih terbuka tidak pernah punya kunci yang sama.
5. Kunci soal lama baru ditulis di bawah soal setelah 8 detik itu lewat, supaya tidak bisa disalin.
6. Kecepatan dihitung setelah dikurangi delay dasar (awalnya 3 detik). Setelah 20 jawaban benar, **Atur** menampilkan perkiraan delay dari jawaban penonton. Tekan **Pakai** untuk memakainya.

Lajunya 5 soal per 55 detik, kira-kira 5 sampai 6 soal per menit. Dengan 200 penonton palsu (delay 2 sampai 7 detik) selama 30 menit, semua jawaban benar terhitung (164 soal).

Batasnya: delay tiap penonton berbeda dan tidak bisa diukur satu per satu. Yang internetnya lebih lambat tetap sedikit rugi di bonus cepat. Karena itu separuh poin diberikan untuk benar saja.

### Zona aman layar

Diukur dari layar live TikTok di HP Android (923 × 2000):

| Bagian tinggi layar | Isi TikTok | Isi game |
|---|---|---|
| 0–13% | Nama akun, Follow, Daily Ranking, Gallery | Langit dan bendera (hiasan) |
| 13,5–64% | Bebas | Baris poin, soal, timer, 10 besar, balon ajakan |
| 65–90% | Komentar di kiri, kanan biasanya bebas | Tokoh di kanan, papan tulis hiasan di kiri |
| 90–100% | Kolom ketik, tombol gift | Rumput, tombol host |

- Angkanya ada di `ZONA`, `app/layar.js`. Tombol **Pratinjau** menampilkan area yang tertutup.
- Jangan pasang stiker teks TikTok di atas game: stiker bisa menutupi soal.
- Saat live, tombol host disembunyikan sendiri dan muncul kalau bagian bawah layar diketuk.
- Di HP yang bentuk layarnya berbeda, TikTok mungkin memotong tepi siaran. Soal ditaruh di tengah supaya tetap aman; ini dicek saat uji live.

### Tokoh dan stiker

Host, Ani, dan Budi bergantian tiap 10 detik di kanan bawah. Pose ganti tiap 2,5 detik dan kalimat tiap 5 detik; semuanya ada di `TOKOH`, `app/layar.js`. Gambar berasal dari `hawreirei-style/kids-sticker` dan `template/sprites30`. Ani dan Budi di atas soal: berpikir saat soal berjalan, kaget di 3 detik terakhir, bersorak kalau ada yang benar, sedih kalau tidak ada. Kalau bonus follow atau gift dimatikan di **Atur**, keterangan dan ajakannya ikut hilang.

## 4. Yang perlu disiapkan

- [x] Akses LIVE dengan mode **Mobile gaming** (sudah muncul di akun Anda).
- [x] HP Android.
- [x] Akun Euler Stream (eulerstream.com) dan API key-nya. Paket Community gratis tanpa kartu kredit: 1.500 permintaan per hari dan 25 sambungan sekaligus. Satu live memakai satu sambungan.
- [x] API key dipasang di Cloudflare: Worker `live-math` → Settings → Variables and Secrets → Add → tipe **Secret**, nama `EULER_API_KEY` → Deploy.
- [ ] Link host dibuka sekali di Chrome HP. Kodenya tersimpan di HP dan hilang dari alamat. Jangan bagikan link itu.
- [ ] Aplikasi dipasang: setelah link host dibuka di Chrome, **Atur → Pasang sebagai aplikasi di HP** (atau menu ⋮ Chrome → Instal aplikasi). Terbuka layar penuh tanpa bar Chrome.
- [ ] Charger dan Wi-Fi stabil selama live.
- [ ] HP lain dengan akun berbeda, hanya untuk uji coba dan mengukur delay.

## 5. File

| File | Isi |
|---|---|
| `app/suara.js`, `app/musik.ogg` | Musik latar dan efek suara. Musiknya dibuat dari nada di `alat/lagu.js` lewat `node alat/buat-musik.cjs` |
| `app/ucapan/` | 12 ucapan terima kasih untuk popup follow dan gift (ElevenLabs, suara Rara dan Rafandra). Teksnya di `UCAPAN`, `app/suara.js` |
| `android/` | Aplikasi Android: menampilkan game dari situsnya, tetapi suaranya diputar aplikasi sendiri lewat jalur suara game supaya bisa direkam TikTok. Dibangun dengan `android/bangun.sh` setelah `alat/buat-musik.cjs`, hasilnya `app/kuis-live.apk`. Kunci tanda tangannya tidak ada di repo |
| `app/pasang.html` | Halaman untuk mengunduh aplikasi dan memindahkan kode host ke dalamnya |
| `app/inti.js` | Aturan: soal, waktu, skor, follow, gift, 10 besar, penonton palsu |
| `app/layar.js`, `app/index.html`, `app/gaya.css` | Layar game dan tombol host |
| `uji/uji.js` | Uji aturan: `node uji/uji.js` |
| `app/tiktok.js` | Sambungan ke live, menyambung ulang saat putus |
| `server/worker.js`, `server/wrangler.jsonc` | Server Cloudflare: menyajikan `app/` dan menjaga API key. Secret: `EULER_API_KEY`, `KODE_HOST` |

## 6. Urutan pengerjaan

| Tahap | Selesai kalau | Status |
|---|---|---|
| 1. Game dan penonton palsu | 200 penonton palsu bermain 30 menit tanpa salah skor | Selesai |
| 2. Sambungan TikTok | Komentar, follow, dan gift dari live sungguhan masuk ke game | Terpasang. Follow dan Mawar asli dari live publik terbaca benar; belum diuji di live sendiri |
| 3. Uji live 10 menit | Delay terukur, soal terbaca, 10 besar tidak tertutup komentar | Butuh Anda live |
| 4. Live pertama | 30 menit, lalu aturan disesuaikan dari datanya | |

## 7. Cara pakai tiap live (mulai tahap 3)

1. Isi baterai atau pasang charger. Nyalakan **Jangan Ganggu**, karena notifikasi ikut tersiar.
2. Buka aplikasi **Kuis Live**. Pastikan **Mode latihan** di **Atur** mati.
3. Buka TikTok → **+** → **LIVE** → **Mobile gaming**. Atur siaran ke **tegak** lewat tombol **Landscape/Portrait** (di atas **Settings**), lalu **Go LIVE** dan izinkan rekam layar.
4. Kembali ke **Kuis Live**, tekan **Sambungkan**, tunggu tulisan *Tersambung ke @bukanhawreirei*, lalu tekan **Mulai**.
5. Tombol hilang sendiri setelah 5 detik. Ketuk layar untuk memunculkannya. Selama live: terus bicara dan sapa pemain. Ketuk nama di 10 besar untuk menyembunyikan atau mengoreksi poin.
6. Selesai: **Atur → Akhiri live**. Juara tampil di layar.

Selama live, jangan buka aplikasi lain: isinya ikut terlihat, dan game bisa terhenti saat tidak tampil.

| Gejala | Tindakan |
|---|---|
| Game tertutup atau dimuat ulang | Buka lagi aplikasinya. Skor tersimpan di HP, tekan **Sambungkan**, lalu **Lanjut** |
| Siaran tampil mendatar, game kecil di tengah | Akhiri live, ubah arah ke tegak di layar persiapan TikTok, lalu mulai lagi. Kalau tetap mendatar, pilih game tegak di **Select topic** |
| *Menunggu Anda mulai live…* | Live belum terbaca. Biarkan, dicoba lagi tiap 15 detik |
| *Terputus, menyambung lagi…* | Biarkan. Soal dijeda dan lanjut sendiri |
| *API key belum dipasang* atau *ditolak* | Periksa `EULER_API_KEY` di Cloudflare |
| *Link host salah* | Buka lagi link host yang lengkap |
| *Live ini dibatasi* | Matikan batasan penonton (misalnya khusus 18+) di pengaturan live |
| Banyak jawaban dianggap telat | Naikkan **Delay siaran** di **Atur** |

## 8. Risiko

1. **Poin untuk gift dan follow bisa menurunkan jangkauan.** Pedoman Komunitas TikTok: *"Content that tries to manipulate people into giving gifts or inflating likes or follows isn't eligible for the FYF."* (FYF = halaman FYP). Pedoman itu tidak menyebut kuis berpoin secara khusus, jadi tidak ada jaminan aman. Karena itu: tidak ada hadiah uang atau barang, tidak ada ajakan gift berulang, dan bonus follow dan gift bisa dimatikan dari **Atur**. Sebelum live pertama, baca [LIVE Monetization Guidelines](https://www.tiktok.com/live/creators/en-US/rules_and_guidance/live_monetization_guidelines); isinya tidak bisa dibuka dari sini.
2. **Library tidak resmi.** Euler Stream bukan buatan TikTok dan bisa berhenti bekerja saat TikTok berubah. Kalau putus, soal dijeda dan skor tetap tersimpan.
3. **Jawaban terlihat orang lain.** Penonton bisa menyalin komentar. Penyalin lebih lambat sehingga bonus cepatnya lebih kecil, tetapi tetap dapat 50 poin.
4. **Follower lama.** Event follow hanya muncul saat orang baru menekan follow. Follower lama tidak otomatis dapat +500.

5. **Nama pemain di layar.** TikTok menyatakan kreator bertanggung jawab atas komentar yang ditampilkan di layar lewat alat pihak ketiga. Jadi layar hanya menampilkan nama, bukan isi komentar, dengan saringan kata kasar dan tombol sembunyikan.

Sumber: [Accounts and Features](https://www.tiktok.com/safety/en/policies-and-engagement/accounts-features), [Integrity and Authenticity](https://www.tiktok.com/safety/en/policies-and-engagement/integrity-authenticity), [harga Euler Stream](https://www.eulerstream.com/pricing).

## 9. Yang sudah dan belum dicek

Sudah, versi live dengan server Cloudflare lokal dan tiruan Euler Stream:

- Komentar, follow ganda, gift beruntun, dan komentar host sendiri dihitung benar.
- Putus di tengah soal: dijeda, tersambung ulang, lanjut sendiri, skor tetap.
- Server menolak permintaan tiket tanpa kode host.
- Format permintaan tiket diterima server Euler Stream asli (ditolak hanya karena kuncinya palsu).

Sudah, dengan kode library v2.7.0 dan pesan buatan sendiri:

- Komentar, follow, dan gift masuk ke event yang benar.
- Isi komentar ada di `comment` (skema v2, dipakai sekarang) atau `content` (v3). Game membaca keduanya.
- Gift beruntun 3 mawar dihitung 3 gift, bukan 1 + 2 + 3 + 3.
- 200.000 soal acak: semua kunci benar, bulat, dan tidak negatif.
- Library tidak menyambung ulang sendiri, jadi harus dibuat.
- Library bisa mengenali akun yang sedang live (dicoba ke satu siaran berita publik).

Belum:

- Menerima komentar dari live sungguhan, dan delay aslinya. Butuh API key terpasang dan akun Anda sedang live.
- Isi LIVE Monetization Guidelines.
- Syarat jumlah follower langsung dari TikTok.
- Tampilan Mobile gaming di HP Anda: apakah suara game ikut tersiar, dan bagian layar mana yang tertutup.
