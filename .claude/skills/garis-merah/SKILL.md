---
name: garis-merah
description: Gunakan saat /garis-merah dipanggil, atau diminta membahas soal matematika dengan gaya "Garis Merah" / "seperti Kapan Terakhir" (kinetik cetak saring, kertas-tinta-merah-kuning, benda sehari-hari dengan garis merah sebagai matematika tersembunyi, host halftone, loop). Dari soal sampai video 9:16, memakai folder garis-merah-style/ di repo Hawreirei/Content.
---

# Garis Merah — satu soal, satu benda, satu garis merah

Saat /garis-merah dipanggil dengan soal atau topik, LANGSUNG kerjakan sampai draf bersuara musik jadi. Satu-satunya titik tunggu adalah rekaman narasi user. Kalau user hanya memberi topik, pilih sendiri soalnya dari STYLE.md bagian 5 dan sebutkan alasannya.

`G=$(git rev-parse --show-toplevel)/garis-merah-style`. Kalau belum di dalam repo, tambahkan `Hawreirei/Content` lalu clone. **Baca `$G/STYLE.md` sampai habis sebelum menulis apa pun.**

## 1. Uji soalnya
Jawab tiga hal: *benda apa, garis merahnya apa, tebakan salahnya berapa*. Hitung jawaban, tebakan, dan tantangan dengan Python; cek `films/` dan `garis-merah-style/template` supaya soalnya tidak berulang. Kalau tidak ada benda atau tebakan yang wajar, katakan dan sarankan gaya lain (STYLE.md bagian 1).

## 2. Siapkan
```bash
sh $G/tools/setup.sh
sh $G/tools/new_film.sh films/<slug>
```
Tulis `TREATMENT.md` (tabel detik/layar/narasi + audit 5 pertanyaan) dan `FACTS.md` (hitungan + kunci tantangan). Contohnya di `$G/template/`.

## 3. Tulis film
`film.js` salinan adalah contoh jam 3.15: tulis ulang `T`, adegan, dan `FILM`; ikuti delapan bagian di STYLE.md bagian 2. Jangan mengubah `gaya.js`. Benda baru ditambahkan ke `objects.js`, dan kalau berguna juga ke `$G/template/objects.js`. `mix.py` ditulis baru dengan motif dari bendanya. `vo/naskah.txt` mengikuti kunci `T`.

## 4. Cek (semua wajib)
- [ ] `--at` untuk tiap adegan: tidak ada yang menabrak atau terpotong, benda dan angka benar.
- [ ] `--baca`: 0 CEPAT (13 huruf per detik, utuh ≥ 1 dtk). `cek.py`: potongan tiap 2,5–4,5 dtk. Huruf diam, gambar hidup (STYLE.md bagian 6): tanpa blur, tapi jangan membuang sentakan, tangan besar, atau pergantian latar.
- [ ] `python3 cek.py out/<judul>.mp4`: LOLOS.
- [ ] Lihat lembar seluruh film: tiap ide ganti latar, garis merah selalu berarti matematika, jawaban ditahan ≥ 2,5 dtk.
- [ ] Soal dibaca tanpa gambar: tidak bermakna ganda.

## 5. Kirim
Draf bermusik + naskah bertag (satu blok) lewat SendUserFile. Setelah mp3 narasi datang: STYLE.md bagian 8, lalu kirim `<judul>-vo.mp4`, `.srt`, dan 3 caption (hook pertanyaan, edukatif ringkas, ajak komentar). Kamu tidak bisa mendengar audio; minta user mendengarkan sekali.

Commit sumber film tanpa mp4/wav/mp3. Perbaikan gaya yang disetujui user dicatat di STYLE.md dan template, bukan hanya di film.
