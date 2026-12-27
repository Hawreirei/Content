# Kapan terakhir (43,5 dtk, 9:16, loop)

**Pesan:** matematika selalu ada di dalam hidup kita; kita hanya menyebutnya "hidup".
**Kejutan:** pertanyaan "kapan terakhir kali kamu pakai matematika?" dijawab "barusan", karena mengira-ngira *kapan* berarti menaksir selisih waktu: sekarang − dulu.
**Satu aturan visual:** garis merah = matematika yang tersembunyi di benda itu. Di latar merah garisnya krem.
**Momen tanda:** satu garis merah melompat ke 10 benda di cincin dan membentuk bintang {10/3}. Nada tiap lompatan = nomor benda (3k mod 10) di tangga nada pentatonik.
**Loop:** HIDUP dan KAPAN sama-sama 5 huruf; garis hurufnya berubah dari yang satu ke yang lain.

| Detik | Layar | Narasi |
|---|---|---|
| 0–4 | Kata bertumpuk, simbol beterbangan, "kapan" dilingkari | Kapan terakhir kali kamu pakai matematika? |
| 4–5,25 | Host kaget, latar gelap, nyaris hening | Barusan. |
| 5,25–9,5 | Jam merah mundur ke pukul 3, "sekarang − dulu = ?" digarisbawahi | Waktu kamu mengira-ngira "kapan". |
| 9,5–13 | Cincin 10 benda + bintang {10/3} | Matematika selalu ada. |
| 13–15,5 | Kopi, 1 gram : 15 gram | Di takaran. |
| 16–18 | Headphone, gelombang, 4 ketuk | Di irama. |
| 18,5–21 | Bola melayang, parabola, garis jarak | Di jarak. |
| 21–24 | Jari 1-2-3-4-5 | Selama ini kamu menyebutnya… |
| 24–27,25 | H-I-D-U-P: jam 90°, layang-layang ⟂, biji 137,5°, busur payung, simetri kupu-kupu | Hidup. (dibisikkan tepat di huruf P) |
| 27,25–30,5 | Kupu-kupu dari huruf P terbang; latar terang terbuka dari tubuhnya; lalu ia menarik garis bintang {5/2} dan terbang keluar. Hampir hening, hanya kepak sayap dan lima denting. Hurufnya disusun supaya garisnya mengeja h → i → d → u → p, lalu menutup ke h | (tanpa suara) |
| 30,5–37,75 | Pengenalan akun: bintang mengecil ke atas, host melambai, 4 topik masuk satu per satu, nama akun menebal | Di akun ini, kita bahas matematika. Ada soal cerita, trik hitung, pecahan, logika… |
| 37,75–40,5 | Topik keluar; "dan berbagai hal menarik lainnya." + 10 benda cincin bermunculan lagi, supaya akunnya tidak terkesan hanya empat topik | …dan berbagai hal menarik lainnya. |
| 40,5–42 | Benda keluar, tombol merah "ikuti, ya!" + panah ke nama akun | Ikuti, ya. |
| 42–43,5 | Bintang kembali, huruf menjadi KAPAN dan ditahan 0,5 dtk | (tanpa suara) |

**Lama baca:** `node render.mjs --baca` mengukur berapa lama tiap teks utuh di layar. Patokan kita: 15 huruf per detik sejak kata pertama, dan utuh minimal 0,8 dtk. Versi 30 detik gagal di 6 teks (paling parah "sekarang − dulu = ?", 0,7 dtk); versi ini lolos semua. Teks merah tidak dipakai di atas kuning (kontras 2,2 : 1).

**Narasi:** rekaman kreator (28,4 dtk) lebih pendek daripada film, jadi suaranya dipotong di jeda dan ditaruh di adegannya (`vo/susun.py`), tidak diregangkan; tabel `T` lalu disetel ke awal tiap kata (`vo/kata.py`), selisih suara dan gambar terbesar 70 ms. Bisikan dinaikkan supaya terdengar di HP, tetapi tetap lebih pelan. Musik turun saat suara masuk, pita ucapan 300 Hz–4 kHz turun lebih dalam; suara 8–20 dB di atas musik. `check_sync.py` rumah tidak berlaku karena jaraknya diubah; gantinya `vo/susun.py --cek`.

**Gabung:** `ffmpeg -i out/video.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart <hasil>.mp4`. Jangan 192k: puncaknya naik dari −2,5 ke −0,2 dBFS; di 320k −2,2.

**Audit 5 pertanyaan:** berdiri sendiri ya; penasaran di 2 detik pertama ya; satu ide ya; momen "aha" ya ("barusan" dan "hidup"); alasan memutar ulang ya (loop menjawab dirinya sendiri).

**Hidup → bintang:** tidak boleh ada potongan keras di sini. Pembawanya kupu-kupu: benda terakhir di adegan "hidup" menjadi pena di adegan bintang, hurufnya terbang tanpa putus, dan akor dilepas 0,9 dtk (bukan dipotong).

**Pengenalan akun** diminta kreator. Letaknya sesudah hening supaya kejutan "hidup" tidak terpotong, dan sebelum huruf runtuh supaya loop tetap utuh. Keempat topik, dan "berbagai hal lainnya" (desimal, kuadrat, pangkat, akar digital), sudah punya film di `films/`, jadi bukan janji kosong.

**Beda dari STYLE.md rumah:** tanpa kartu TANTANGAN/KOMENTAR karena akan memutus loop (gantinya ajakan singkat "ikuti, ya!" 1,5 dtk di ujung pengenalan akun, diminta kreator), tanpa kotak caption karena narasinya sudah menjadi gambar, watermark baru muncul di 9,8 dtk supaya tidak menimpa wajah host.

## Bangun ulang
```
python3 duotone.py                      # aset host + tangan (numpy, scipy, Pillow)
node render.mjs --at 0,4.5,10.8         # still; --cover untuk sampul
node render.mjs                         # out/video.mp4 (±1 menit, 4 pekerja)
python3 mix.py                          # out/musik.wav; tanpa narasi (numpy, scipy)
python3 ../../hawreirei-style/tools/voice_prep.py NARASI.mp3 .   # vo/el/full.wav (soundfile)
python3 vo/susun.py && python3 mix.py vo/el/susun.wav && python3 vo/susun.py --cek   # out/mix.wav + out/kapan-terakhir.srt
```
