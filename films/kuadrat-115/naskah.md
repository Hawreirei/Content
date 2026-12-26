# 115² dalam 2 detik

Trik 2 Detik, jadwal tayang Senin 28 Desember 2026. Perkiraan ±50 detik, jawaban di detik ±15. Laju bicara dihitung dari 43 × 11.

## Naskah rekaman

```
[curious] Seratus lima belas kuadrat. Bisa dalam dua detik?
[confident] Tutup angka limanya, sisa sebelas.
[confident] Kali dua belas, angka sesudahnya: seratus tiga puluh dua.
[excited] Tempel dua puluh lima... tiga belas ribu dua ratus dua puluh lima!
[serious] Tapi hati-hati, jangan sebelas kali sebelas. Salah! Harus kali dua belas.
[playful] Angka besar juga bisa. Sembilan ratus sembilan puluh lima kuadrat: sembilan puluh sembilan kali seratus, sembilan ribu sembilan ratus.
[excited] Tempel dua puluh lima... sembilan ratus sembilan puluh ribu dua puluh lima!
[warmly] Kenapa bisa? Geser satu pita, persegi ini jadi seratus sepuluh kali seratus dua puluh. Sisanya kotak kecil lima kali lima: dua puluh lima.
[curious] Sekarang giliranmu. Seratus dua puluh lima kuadrat.
[warmly] Kirim ke temanmu, suruh jawab dalam dua detik!
```

## Naskah dan layar

| Detik | Narasi | Layar |
|---|---|---|
| 0–4 | Seratus lima belas kuadrat. Bisa dalam dua detik? | Kartu pembuka utuh sejak frame 1: TRIK 2 DETIK, 115² = ?, "bisa dalam 2 detik?". Tidak ada teks lain. |
| 4–6 | Tutup angka limanya, sisa sebelas. | Kertas biru menutup 5². Angka 11 melompat turun dari kartu soal. |
| 6–10 | Kali dua belas, angka sesudahnya: seratus tiga puluh dua. | 11 × 12 = 132 |
| 10–15 | Tempel dua puluh lima... tiga belas ribu dua ratus dua puluh lima! | Kertas biru tadi terbang turun, berbalik menjadi 25, dan menempel di belakang 132. Kartu hijau 13.225 jatuh saat kata "tiga belas ribu" dimulai. |
| 15–19 | Tapi hati-hati, jangan sebelas kali sebelas. Salah! Harus kali dua belas. | 11 × 11 dicap merah SALAH, lalu 11 × 12 bertanda centang. |
| 19–27 | Angka besar juga bisa. Sembilan ratus sembilan puluh lima kuadrat: sembilan puluh sembilan kali seratus, sembilan ribu sembilan ratus. | 995², angka 5 ditutup, 99 × 100 = 9.900 |
| 27–32 | Tempel dua puluh lima... sembilan ratus sembilan puluh ribu dua puluh lima! | Cap 990.025 dan guncangan kamera. Ini puncak kedua. |
| 32–42 | Kenapa bisa? Geser satu pita, persegi ini jadi seratus sepuluh kali seratus dua puluh. Sisanya kotak kecil lima kali lima: dua puluh lima. | Persegi 115 × 115. Pita 5 × 110 pindah ke samping, jadi 110 × 120. Kotak 5 × 5 tersisa di pojok. |
| 42–45 | Sekarang giliranmu. Seratus dua puluh lima kuadrat. | Kartu TANTANGAN: 125² = ? |
| 45–48 | Kirim ke temanmu, suruh jawab dalam dua detik! | Pesawat kertas terbang ke Budi, lalu stopwatch 2 detik berjalan. Tidak ada kartu KOMENTAR atau Follow. |

## Draf visual

`film.js` menggambar seluruh video. Setiap gerakan menempel pada satu kata, jadi begitu `vo/el/align.json` dari rekaman asli ada, waktunya ikut menyesuaikan. Tanpa rekaman, laju bicara memakai 6,42 suku kata per detik dari 35². Draf ini 51 detik: kartu jawaban jatuh di detik 12, dan ucapannya selesai sebelum detik 15.

```
B=<folder rakitan>; cp -r hawreirei-style/template/. $B; rm -rf $B/vo; cp films/kuadrat-115/{film.js,index.html} films/kali-11/mathtext.js $B; cp -r hawreirei-style/kids-sticker $B
node films/kuadrat-115/render_draf.mjs $B out --cek     # teks terpotong atau bertumpuk
node films/kuadrat-115/render_draf.mjs $B out           # out/video.mp4
python3 films/kuadrat-115/suara_draf.py out             # out/suara.wav (musik dan efek sementara)
```

## Kunci

115² = 13.225 (11 × 12 = 132). 995² = 990.025 (99 × 100 = 9.900). Tantangan: 125² = 15.625 (12 × 13 = 156).

Bukti gambar: 115² = 110 × 120 + 5 × 5 = 13.200 + 25.

## Caption

```
Cara cepat menghitung kuadrat angka berakhiran 5 ⚡

115² = 13.225, tanpa coret-coretan:
1️⃣ Tutup angka 5, sisa 11
2️⃣ 11 × 12 = 132
3️⃣ Tempel 25 → 13.225 ✅

Hati-hati, bukan 11 × 11!

Kirim ke temanmu: 125² = ? Suruh jawab dalam 2 detik 👇

#trikmatematika #hitungcepat #kuadrat #matematika #belajarmatematika
```

Sematkan komentar "Kunci: 15.625" setelah 24 jam.

## Beda dari 35²

- Jawaban di detik ±15, tanpa adegan Budi menghitung di awal.
- Satu ajakan saja, yaitu mengirim. Ajakan berkomentar dan kartu KOMENTAR sengaja dihilangkan untuk uji ini.
- Contoh kedua memakai 995², bukan bilangan dua angka.
