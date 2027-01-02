# Gaya cerita

Latar penuh, kamera berlapis, dan benda untuk cerita Ani & Budi. Aturan gayanya di `../STYLE.md` bagian 1b.

![Semua latar](contoh-latar.jpg)

| Berkas | Isi |
|---|---|
| `panggung.js` | mesin: waktu dari narasi, teks, tokoh, kamera, transisi, caption, render |
| `latar.js` | latar penuh dan benda |
| `contoh.js` | film contoh yang memakai semua latar dan semua transisi |
| `rakit.sh` | menyatukan library + film ke satu folder siap buka |
| `lihat.js` | lembar kontak pada detik tertentu, atau daftar waktu |

## Membuat film baru

```
mkdir films/judul && cp hawreirei-style/cerita/contoh.js films/judul/film.js      # lalu ganti isinya
sh hawreirei-style/cerita/rakit.sh films/judul /tmp/judul                         # ulangi setiap film.js berubah
node hawreirei-style/cerita/lihat.js /tmp/judul waktu                             # durasi dan waktu caption
node hawreirei-style/cerita/lihat.js /tmp/judul lembar.png 1 5 9 14               # lihat detik 1, 5, 9, 14
node films/kuadrat-115/render_draf.mjs /tmp/judul /tmp/judul-keluar --cek         # teks terpotong atau bertabrakan
node films/kuadrat-115/render_draf.mjs /tmp/judul /tmp/judul-keluar               # video.mp4 tanpa suara + events.json
```

Musik dan efek: salin `films/permen-terakhir/suara_draf.py`, sesuaikan bagian `tema(...)` dengan nama adegan, lalu jalankan dengan folder keluaran. Setelah rekaman ada, taruh `vo/el/align.json` di folder film; semua gambar mengikuti waktunya.

`film.js` harus berisi: `LINES`, `SAY`, `GAP`, `waktu`, `adegan`, `guncang`, `DRAW`, `TRANS`, `kejadian`, dan baris terakhir `boot();`.

## Latar

`s = shot(t, L)`; `L` berisi `[mulai, x, y, zoom, miring°, lama gerak]` (lama 0 = langsung).

| Panggilan | Tempat |
|---|---|
| `taman(g, s, t, n)` | taman sekolah; n 0 pagi … 1 sore |
| `kelas(g, s, t)` | ruang kelas, jendela, jam, bendera kecil |
| `warung(g, s, t, n)` | halaman warung dengan lampu; n 0 senja … 1 malam |
| `gerobak(g, x, y, k, t)` | gerobak bakso, dipasang di dalam `lay(g, s, .85, …)` |
| `sorot(g, s, t, 1)` | ruang gelap dengan satu lampu ayun |
| `latar(g, s, warna)` | latar polos; tambah `rays` untuk sinar |
| `bangku(g)` | meja taplak; gambar SETELAH tokoh agar mereka di belakangnya |
| `meja(g, s)` | meja dekat kamera dengan buku (kelas) |
| `gelap(g, a)` | menggelapkan tepi layar |

## Benda dan teks

| Panggilan | Benda |
|---|---|
| `permen(g, x, y, k, warna, putar)` | permen bungkus, lebar ±150 pada k = 1 |
| `toples(g, x, warna)` | toples kaca di atas meja; gambar SETELAH permen |
| `bowl(g, x, y, k, t)` | mangkuk bakso beruap |
| `tile(g, x, y, angka, ukuran, warna)` | ubin angka |
| `bintang(g, t, n, x, y, r)` | kelip bintang |
| `blok(g, teks, x, y, h, warna, putar, k)` | satu balok angka; `×`, `=`, `.` tampil tanpa kotak |
| `baris(g, [[teks, warna, ukuran, naik], …], x, y, h, t, fn)` | sebaris balok di tengah x; `fn(i)` mengatur gerak tiap balok |
| `jatuh(t, t0)`, `lompat(t, t0)` | gerak untuk `fn`: mendarat tepat di t0, atau melompat |
| `stopwatch(g, x, y, r, t, t0)` | stopwatch yang berputar 2 detik sejak t0 |
| `fly(M, t, tempat, rumah, k0, k1, g)` | permen melompat dari meja ke pemiliknya |
| `angka(g, M, t, posisi)` | jumlah yang baru diambil |
| `popRich`, `balloon`, `stampel`, `nameTag`, `pill` | judul, balon ucapan, stempel, label |

## Belum dipindahkan

Masih berada di film masing-masing: toko dan jalan malam, pizza, Kakek (`films/pizza-2027`); uang, koin, motor (`films/seribu-hilang`); kalender (`films/kalender-2027`); amplop dan panggung sulap (`films/amplop-1089`); panggung konser (`films/satu-rupiah`). Pindahkan ke `latar.js` saat dipakai lagi.
