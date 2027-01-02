# Live Math: kuis hitung cepat di TikTok Live

Penonton menjawab soal lewat komentar. Skor dihitung otomatis dan 10 pemain teratas tampil di layar.

Status: **rencana**. Programnya belum dibuat. Contoh layar: `rancangan/layar.png`.

## 1. Alur

```
Komentar, follow, gift di TikTok Live
        ↓  tiktok-live-connector (lewat server Euler Stream)
Program di laptop: soal, timer, skor, data pemain
        ↓                       ↓
Layar game (1080×1920)      Panel host (hanya Anda yang lihat)
        ↓
OBS atau TikTok LIVE Studio → siaran
```

## 2. Aturan permainan

| Hal | Aturan |
|---|---|
| Soal biasa (+, −, ×, ÷) | 5 detik |
| Soal campuran, misalnya `6 + 4 × 3` | 15 detik |
| Urutan | 4 soal biasa, lalu 1 campuran, berulang |
| Jawaban benar | 50 poin |
| Bonus cepat | 0 sampai 50 poin, turun sesuai waktu. Maksimal 100 poin per soal |
| Kesempatan | Hanya angka pertama dari tiap orang yang dihitung |
| Jawaban salah | 0 poin, tidak dikurangi |
| Follow | +50, satu kali per akun selamanya (unfollow lalu follow lagi tidak dihitung) |
| Gift | 1 koin = 10 poin, maksimal +100 per orang per live |
| Poin sama | Yang jawaban benarnya lebih banyak di atas, lalu yang lebih dulu mencapai poin itu |
| Leaderboard | Mulai dari nol tiap live, riwayat tetap disimpan |

Semua angka ada di satu file `config.json`.

Komentar yang diterima: `12`, `12 kak!`, `=12`, `jawabannya 12`, `7+5=12`. Komentar tanpa angka diabaikan dan tidak menghabiskan kesempatan.

## 3. Masalah utama: delay siaran

Penonton melihat soal beberapa detik setelah tampil di laptop, lalu komentarnya butuh waktu untuk kembali. Kalau program menutup jawaban tepat 5 detik, hampir semua jawaban benar tertolak.

Hasil simulasi 200.000 jawaban yang diketik sebelum timer habis di HP penonton. Anggapan: delay 2 sampai 8 detik. Delay akun Anda harus diukur.

| Cara | Soal 5 detik | Soal 15 detik |
|---|---|---|
| Ditutup tepat waktu | 1% diterima | 66% diterima |
| Ditunggu 3 + 2 detik | 68% | 97% |
| Ditunggu 3 + 4 detik | 94% | 100% |

Solusinya:

1. Timer di layar tetap 5 atau 15 detik.
2. Setelah habis, layar menampilkan "Menghitung jawaban..." sekitar 7 detik. Kunci belum dibuka.
3. Kunci dan nama tercepat tampil 4 detik, lalu soal berikutnya.
4. Kecepatan dihitung setelah dikurangi delay dasar. Panel punya tombol **Ukur delay**: layar memunculkan angka, Anda mengetiknya dari HP kedua.

Satu putaran soal biasa jadi sekitar 16 detik, campuran 26 detik: kira-kira 3 sampai 4 soal per menit.

Batasnya: delay tiap penonton berbeda dan tidak bisa diukur satu per satu. Yang internetnya lebih lambat tetap sedikit rugi di bonus cepat. Karena itu separuh poin diberikan untuk benar saja.

## 4. Yang perlu disiapkan

- [ ] Akun TikTok yang sudah punya akses LIVE. Usia minimal 18 tahun (aturan resmi, berlaku juga untuk pengirim gift). Artikel berita menyebut minimal 1.000 follower. Cek di aplikasi: tombol **+**, lalu **LIVE**.
- [ ] Laptop atau PC. LIVE Studio hanya untuk Windows.
- [ ] Node.js versi 22 atau lebih baru.
- [ ] OBS Studio dan TikTok LIVE Studio.
- [ ] Akun Euler Stream (eulerstream.com) dan API key-nya. Paket Community gratis tanpa kartu kredit: 1.500 permintaan per hari dan 25 sambungan sekaligus. Satu live hanya memakai satu sambungan, jadi cukup.
- [ ] HP kedua dengan akun lain, untuk uji coba dan mengukur delay.

## 5. Yang akan dibuat

| File | Isi |
|---|---|
| `MULAI.bat` | Klik dua kali: program menyala, layar game dan panel terbuka |
| `config.json` | Username, waktu, poin, tingkat soal |
| `src/tiktok.js` | Membaca komentar, follow, gift, dan menyambung ulang saat putus |
| `src/game.js` | Urutan soal, timer, jeda tunggu, skor |
| `src/soal.js` | Pembuat soal dengan jawaban bulat dan tidak negatif |
| `src/simpan.js` | Simpan skor tiap perubahan, supaya aman saat program tertutup |
| `public/layar.html` | Layar yang disiarkan |
| `public/panel.html` | Mulai, jeda, lewati, koreksi poin, sembunyikan nama, ukur delay, reset |
| `src/simulasi.js` | Penonton palsu, untuk latihan tanpa live |

API key disimpan di `.env` dan tidak ikut ke GitHub.

## 6. Urutan pengerjaan

| Tahap | Selesai kalau |
|---|---|
| 1. Game + penonton palsu | 200 penonton palsu bermain 30 menit tanpa salah skor |
| 2. Sambungan TikTok | Komentar, follow, dan gift dari live sungguhan masuk ke panel |
| 3. Panel host | Semua tombol jalan, skor kembali setelah program ditutup paksa |
| 4. Uji live 10 menit | Delay terukur, soal terbaca di HP, leaderboard tidak tertutup komentar |
| 5. Live pertama | 30 menit, lalu aturan disesuaikan dari datanya |

Tahap 2 dan 4 harus dijalankan di laptop Anda saat akun Anda sedang live.

## 7. Cara pakai tiap live

**15 menit sebelum**
1. Klik dua kali `MULAI.bat`.
2. Di OBS: **Sources → + → Browser**, isi `http://localhost:3000/layar`, ukuran 1080 × 1920. Cukup sekali.
3. OBS: **Start Virtual Camera**. Di LIVE Studio, pilih kamera itu sebagai sumber, posisi tegak.
4. Tekan **Simulasi** di panel, lihat satu putaran, lalu **Reset**.

**Mulai**
1. Mulai siaran di LIVE Studio.
2. Di panel tekan **Sambungkan**, tunggu status hijau. Ini hanya bisa setelah live berjalan.
3. Komentar dari HP kedua, pastikan namanya muncul.
4. Tekan **Ukur delay**, lalu **Mulai**.

**Selama live:** tetap di depan kamera atau bicara, sapa pemain, dan sembunyikan nama yang tidak pantas.

**Selesai:** tekan **Akhiri**. Layar menampilkan 3 besar dan skor tersimpan.

**Kalau ada masalah**

| Gejala | Tindakan |
|---|---|
| Status merah | Program mencoba lagi otomatis. Soal dijeda, skor aman |
| Tidak bisa tersambung sama sekali | Cek username, cek live sudah berjalan, cek kuota Euler Stream |
| Komentar masuk tapi banyak yang telat | Ukur delay lagi |
| Layar hitam di LIVE Studio | Nyalakan ulang Virtual Camera di OBS |

## 8. Risiko

1. **Poin untuk gift dan follow bisa menurunkan jangkauan.** Pedoman Komunitas TikTok: *"Content that tries to manipulate people into giving gifts or inflating likes or follows isn't eligible for the FYF."* (FYF = halaman FYP). Pedoman itu tidak menyebut kuis berpoin secara khusus, jadi tidak ada jaminan aman. Karena itu: batas +100, tidak ada hadiah uang atau barang, tidak ada ajakan gift berulang, dan tulisan serta bonus follow dan gift bisa dimatikan dari panel. Sebelum live pertama, baca [LIVE Monetization Guidelines](https://www.tiktok.com/live/creators/en-US/rules_and_guidance/live_monetization_guidelines); isinya tidak bisa dibuka dari sini.
2. **Library tidak resmi.** `tiktok-live-connector` bukan buatan TikTok dan bisa berhenti bekerja saat TikTok berubah. Panel menyediakan input manual supaya live bisa lanjut.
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
- OBS Virtual Camera ke LIVE Studio di laptop Anda.
