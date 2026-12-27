# Kapan terakhir (30 dtk, 9:16, loop)

**Pesan:** matematika selalu ada di dalam hidup kita; kita hanya menyebutnya "hidup".
**Kejutan:** pertanyaan "kapan terakhir kali kamu pakai matematika?" dijawab "barusan", karena mengira-ngira *kapan* berarti menaksir selisih waktu: sekarang − dulu.
**Satu aturan visual:** garis merah = matematika yang tersembunyi di benda itu. Di latar merah garisnya krem.
**Momen tanda:** satu garis merah melompat ke 10 benda di cincin dan membentuk bintang {10/3}. Nada tiap lompatan = nomor benda (3k mod 10) di tangga nada pentatonik.
**Loop:** HIDUP dan KAPAN sama-sama 5 huruf; garis hurufnya berubah dari yang satu ke yang lain.

| Detik | Layar | Narasi |
|---|---|---|
| 0–4 | Kata bertumpuk, simbol beterbangan, "kapan" dilingkari | Kapan terakhir kali kamu pakai matematika? |
| 4–5,5 | Host kaget, latar gelap, nyaris hening | Barusan. |
| 5,5–8 | Jam merah mundur ke pukul 3, "sekarang − dulu = ?" | Waktu kamu mengira-ngira "kapan". |
| 8–11 | Cincin 10 benda + bintang {10/3} | Matematika selalu ada. |
| 11–12,5 | Kopi, 1 gram : 15 gram | Di takaran. |
| 13–14,5 | Headphone, gelombang, 4 ketuk | Di irama. |
| 15–17 | Bola melayang, parabola, garis jarak | Di jarak. |
| 17–19,5 | Jari 1-2-3-4-5 | Selama ini kamu menyebutnya… |
| 19,5–21,25 | H-I-D-U-P: jam 90°, layang-layang ⟂, biji 137,5°, busur payung, simetri kupu-kupu | Hidup. |
| 21,25–23,5 | Hening, bintang {5/2}: hurufnya disusun supaya garisnya mengeja h → i → d → u → p, lalu menutup ke h | (tanpa suara) |
| 23,5–29 | Pengenalan akun: bintang mengecil ke atas, host melambai, 4 topik masuk satu per satu, nama akun menebal | Di akun ini, kita bahas matematika. Dari soal cerita, trik hitung, pecahan, sampai logika. |
| 29–30 | Bintang kembali, huruf menjadi KAPAN | (tanpa suara) |

**Audit 5 pertanyaan:** berdiri sendiri ya; penasaran di 2 detik pertama ya; satu ide ya; momen "aha" ya ("barusan" dan "hidup"); alasan memutar ulang ya (loop menjawab dirinya sendiri).

**Pengenalan akun** diminta kreator. Letaknya sesudah hening supaya kejutan "hidup" tidak terpotong, dan sebelum huruf runtuh supaya loop tetap utuh. Keempat topik sudah punya film di `films/`, jadi bukan janji kosong.

**Beda dari STYLE.md rumah:** tanpa kartu TANTANGAN/KOMENTAR karena akan memutus loop (ajakan pindah ke caption), tanpa kotak caption karena narasinya sudah menjadi gambar, watermark baru muncul di 8,3 dtk supaya tidak menimpa wajah host.

## Bangun ulang
```
python3 duotone.py                      # aset host + tangan (numpy, scipy, Pillow)
node render.mjs --at 0,4.5,10.8         # still; --cover untuk sampul
node render.mjs                         # out/video.mp4 (±1 menit, 4 pekerja)
python3 mix.py                          # out/musik.wav; python3 mix.py vo/full.wav -> out/mix.wav (numpy, scipy)
```
