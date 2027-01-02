# Live Math: kuis hitung cepat di TikTok Live

Penonton menjawab soal lewat komentar. Skor dihitung otomatis dan 10 pemain teratas tampil di layar.

Status: **tahap 1 selesai** (game dengan penonton palsu). Siaran memakai **satu HP Android** lewat mode **Mobile gaming** di TikTok.

## 1. Alur

```
Komentar, follow, gift di TikTok Live
        ↓  Euler Stream (wss://ws.eulerstream.com)
Halaman game di Chrome HP: soal, timer, skor, 10 besar
        ↓  TikTok Mobile gaming menyiarkan layar HP
Penonton
```

Halaman game tersambung langsung ke Euler Stream. Hanya ada satu fungsi kecil di internet yang menyimpan API key dan memberi tiket masuk sementara (JWT), supaya API key tidak ada di halaman.

## 2. Aturan permainan

| Hal | Aturan |
|---|---|
| Soal biasa (+, −, ×, ÷) | 5 detik |
| Soal campuran, misalnya `6 + 4 × 3` | 15 detik |
| Urutan | 4 soal biasa, lalu 1 campuran, berulang |
| Jawaban benar | 50 poin |
| Bonus cepat | 0 sampai 50 poin, turun sesuai waktu. Maksimal 100 poin per soal |
| Kesempatan | Satu kali per orang per soal |
| Jawaban salah | 0 poin, tidak dikurangi |
| Follow | +50, satu kali per akun selamanya (unfollow lalu follow lagi tidak dihitung) |
| Gift | 1 koin = 10 poin, maksimal +100 per orang per live |
| Poin sama | Yang jawaban benarnya lebih banyak di atas, lalu yang lebih dulu mencapai poin itu |
| Leaderboard | Mulai dari nol tiap live, riwayat tetap disimpan |

Angka-angka ini ada di `AWAL`, baris atas `app/inti.js`. Tingkat soal, bonus follow, bonus gift, suara, dan delay bisa diubah dari tombol **Atur**.

Komentar yang diterima: `12`, `12 kak!`, `=12`, `jawabannya 12`, `7+5=12`. Komentar tanpa angka diabaikan dan tidak menghabiskan kesempatan.

## 3. Masalah utama: delay siaran

Penonton melihat soal beberapa detik setelah tampil di HP Anda, lalu komentarnya butuh waktu untuk kembali. Kalau program menutup jawaban tepat 5 detik, hampir semua jawaban benar tertolak.

Hasil simulasi 200.000 jawaban yang diketik sebelum timer habis di HP penonton. Anggapan: delay 2 sampai 8 detik. Delay akun Anda harus diukur.

| Cara | Soal 5 detik | Soal 15 detik |
|---|---|---|
| Ditutup tepat waktu | 1% diterima | 66% diterima |
| Ditunggu 3 + 2 detik | 68% | 97% |
| Ditunggu 3 + 4 detik | 94% | 100% |

Solusinya (versi sekarang, tanpa jeda):

1. Begitu 5 atau 15 detik habis, soal **langsung berganti**.
2. Soal lama tetap menerima jawaban di belakang layar selama 8 detik (delay 3 + toleransi 5). Komentar dicocokkan ke soal yang kuncinya sama, jadi jawaban yang telat masuk ke soal yang benar.
3. Poin dan 10 besar berubah saat itu juga, begitu komentar diterima.
4. Soal yang masih terbuka tidak pernah punya kunci yang sama.
5. Kunci soal lama baru ditulis di bawah soal setelah 8 detik itu lewat, supaya tidak bisa disalin.
6. Kecepatan dihitung setelah dikurangi delay dasar (awalnya 3 detik). Di tahap 3 angka ini diukur dari HP kedua, lalu diisi di **Atur**.

Lajunya 5 soal per 35 detik, kira-kira 8 sampai 9 soal per menit. Dengan 200 penonton palsu (delay 2 sampai 7 detik) selama 30 menit, 99,5% jawaban benar terhitung.

Batasnya: delay tiap penonton berbeda dan tidak bisa diukur satu per satu. Yang internetnya lebih lambat tetap sedikit rugi di bonus cepat. Karena itu separuh poin diberikan untuk benar saja.

### Zona aman layar

Diukur dari layar live TikTok di HP Android (923 × 2000):

| Bagian tinggi layar | Isi TikTok | Isi game |
|---|---|---|
| 0–13% | Nama akun, Follow, Daily Ranking, Gallery | Kosong |
| 13,5–62% | Bebas | Soal, timer, 10 besar |
| 65–100% | Komentar, kolom ketik, tombol gift | Kosong untuk penonton, tombol host |

- Angkanya ada di `ZONA`, `app/layar.js`. Tombol **Pratinjau** menampilkan area yang tertutup.
- Jangan pasang stiker teks TikTok di atas game: stiker bisa menutupi soal.
- Saat live (tahap 2), tombol host disembunyikan sendiri dan muncul kalau bagian bawah layar diketuk.
- Di HP yang bentuk layarnya berbeda, TikTok mungkin memotong tepi siaran. Soal ditaruh di tengah supaya tetap aman; ini dicek saat uji live.

## 4. Yang perlu disiapkan

- [x] Akses LIVE dengan mode **Mobile gaming** (sudah muncul di akun Anda).
- [x] HP Android.
- [ ] Akun Euler Stream (eulerstream.com) dan API key-nya. Paket Community gratis tanpa kartu kredit: 1.500 permintaan per hari dan 25 sambungan sekaligus. Satu live memakai satu sambungan.
- [ ] Charger dan Wi-Fi stabil selama live.
- [ ] HP lain dengan akun berbeda, hanya untuk uji coba dan mengukur delay.

## 5. File

| File | Isi |
|---|---|
| `app/inti.js` | Aturan: soal, waktu, skor, follow, gift, 10 besar, penonton palsu |
| `app/layar.js`, `app/index.html`, `app/gaya.css` | Layar game dan tombol host |
| `uji/uji.js` | Uji aturan: `node uji/uji.js` |
| `app/tiktok.js` | Tahap 2: sambungan ke live, menyambung ulang saat putus |
| `tiket/` | Tahap 2: fungsi penjaga API key |

## 6. Urutan pengerjaan

| Tahap | Selesai kalau | Status |
|---|---|---|
| 1. Game dan penonton palsu | 200 penonton palsu bermain 30 menit tanpa salah skor | Selesai |
| 2. Sambungan TikTok | Komentar, follow, dan gift dari live sungguhan masuk ke game | Butuh API key Euler Stream |
| 3. Uji live 10 menit | Delay terukur, soal terbaca, 10 besar tidak tertutup komentar | Butuh Anda live |
| 4. Live pertama | 30 menit, lalu aturan disesuaikan dari datanya | |

## 7. Cara pakai tiap live (mulai tahap 3)

1. Isi baterai atau pasang charger. Nyalakan **Jangan Ganggu**, karena notifikasi ikut tersiar.
2. Buka link game di Chrome.
3. Buka TikTok → **+** → **LIVE** → **Mobile gaming** → **Go LIVE**, lalu izinkan rekam layar.
4. Kembali ke Chrome, tekan **Sambungkan** (hanya bisa setelah live berjalan), lalu **Mulai**.
5. Selama live: terus bicara dan sapa pemain. Ketuk nama di 10 besar untuk menyembunyikan atau mengoreksi poin.
6. Selesai: **Atur → Akhiri live**. Juara tampil di layar.

Selama live, jangan buka aplikasi lain: isinya ikut terlihat, dan game bisa terhenti saat tidak tampil.

| Gejala | Tindakan |
|---|---|
| Game tertutup atau dimuat ulang | Buka lagi link-nya. Skor tersimpan di HP, tekan **Lanjut** |
| Tidak bisa tersambung | Cek username, dan pastikan live sudah berjalan |
| Banyak jawaban dianggap telat | Naikkan **Delay siaran** di **Atur** |

## 8. Risiko

1. **Poin untuk gift dan follow bisa menurunkan jangkauan.** Pedoman Komunitas TikTok: *"Content that tries to manipulate people into giving gifts or inflating likes or follows isn't eligible for the FYF."* (FYF = halaman FYP). Pedoman itu tidak menyebut kuis berpoin secara khusus, jadi tidak ada jaminan aman. Karena itu: batas +100, tidak ada hadiah uang atau barang, tidak ada ajakan gift berulang, dan bonus follow dan gift bisa dimatikan dari **Atur**. Sebelum live pertama, baca [LIVE Monetization Guidelines](https://www.tiktok.com/live/creators/en-US/rules_and_guidance/live_monetization_guidelines); isinya tidak bisa dibuka dari sini.
2. **Library tidak resmi.** Euler Stream bukan buatan TikTok dan bisa berhenti bekerja saat TikTok berubah. Kalau putus, soal dijeda dan skor tetap tersimpan.
3. **Jawaban terlihat orang lain.** Penonton bisa menyalin komentar. Penyalin lebih lambat sehingga bonus cepatnya lebih kecil, tetapi tetap dapat 50 poin.
4. **Follower lama.** Event follow hanya muncul saat orang baru menekan follow. Follower lama tidak otomatis dapat +50.

5. **Nama pemain di layar.** TikTok menyatakan kreator bertanggung jawab atas komentar yang ditampilkan di layar lewat alat pihak ketiga. Jadi layar hanya menampilkan nama, bukan isi komentar, dengan saringan kata kasar dan tombol sembunyikan.

Sumber: [Accounts and Features](https://www.tiktok.com/safety/en/policies-and-engagement/accounts-features), [Integrity and Authenticity](https://www.tiktok.com/safety/en/policies-and-engagement/integrity-authenticity), [harga Euler Stream](https://www.eulerstream.com/pricing).

## 9. Yang sudah dan belum dicek

Sudah, dengan kode library v2.7.0 dan pesan buatan sendiri:

- Komentar, follow, dan gift masuk ke event yang benar.
- Isi komentar ada di `content`. Contoh di README library memakai `comment`, yang hasilnya kosong.
- Gift beruntun 3 mawar dihitung 3 koin, bukan 1 + 2 + 3 + 3.
- 200.000 soal acak: semua kunci benar, bulat, dan tidak negatif.
- Library tidak menyambung ulang sendiri, jadi harus dibuat.
- Library bisa mengenali akun yang sedang live (dicoba ke satu siaran berita publik).

Belum:

- Menerima komentar dari live sungguhan, dan delay aslinya. Jaringan tempat plan ini dibuat memblokir server penghubungnya; diuji di tahap 2.
- Isi LIVE Monetization Guidelines.
- Syarat jumlah follower langsung dari TikTok.
- Tampilan Mobile gaming di HP Anda: apakah suara game ikut tersiar, dan bagian layar mana yang tertutup.
