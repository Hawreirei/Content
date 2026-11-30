# Daftar Suara (Voice Cast) — Konten Horor Nusantara

Ini catatan tetap semua suara ElevenLabs yang dipakai. **Selalu pakai suara, model dan tag dasar yang sama di bawah ini**, supaya setiap tokoh terdengar sama di semua video. Versi yang bisa dibaca program ada di `voice-cast.json`.

## Pengaturan wajib (jangan diubah antar video)

| Pengaturan | Nilai |
|---|---|
| Layanan | ElevenLabs, Text to Speech |
| **Model** | **Setiap tokoh tetap memakai model saat ia pertama dibuat.** Bayu, Pak Darmo dan Simbah memakai `eleven_v3`. Pemeran *Order Terakhir* (Rudi, Penumpang, Anto) dan *Sirup Merah* (Dimas, Laras, Riko) memakai `eleven_v4`. Jangan mengganti model seorang tokoh di tengah seri, karena warna suaranya ikut berubah. |
| Bahasa teks | Indonesia, dengan sedikit istilah Jawa |
| Stability | Default (Natural) |
| Speed | Tidak ada slider di v3 maupun v4; tempo diatur lewat tag `[slowly]`, `[pause]` dan `…` |
| Take | 2 per baris, lalu pilih yang terbaik |

## Tokoh dan suaranya

### 1. Bayu: narator (dan "Bayu yang lain")
- **Voice:** Samsul – Warm & Clear Narrator
- **voice_id:** `AfkBqzsATOuueGnLAvJi`
- **Sumber:** ElevenLabs Voice Library (professional, dibagikan oleh pemiliknya)
- **Karakter:** laki-laki muda Indonesia, hangat, bercerita pelan
- **Tag dasar:**
  - narasi: `[softly] [slowly]`
  - takut: `[nervous]`, `[trembling voice]`
  - berbisik: `[whispers] [breathless]`
  - capek: `[tired]`
- **"Bayu yang lain"** memakai voice yang sama, dengan tag `[calmly] [slowly]`: datar dan terlalu tenang.

### 2. Pak Darmo: tetangga tua
- **Voice:** A Serak – Deep, hoarse.
- **voice_id:** `LxiqOV1uxBCgYTeitAHf`
- **Sumber:** ElevenLabs Voice Library (professional)
- **Karakter:** laki-laki tua, berat, serak
- **Tag dasar:** `[elderly voice] [deep voice] [slowly]`; saat berbisik, `[elderly voice] [whispers]`

### 3. Simbah / suara gaib
- **Voice:** BunayaHorror
- **voice_id:** `dvWFQHCY2Y64dYruqGaE`
- **Sumber:** ElevenLabs Voice Library (professional), dibuat khusus untuk konten horor
- **Karakter:** perempuan tua, lirih, diseret
- **Tag dasar:** selalu `[elderly voice] [whispers] [slowly]`
- Efek jarak dan gema ditambahkan saat mixing, bukan di ElevenLabs.

### 4. Rudi: driver ojol, narator *Order Terakhir*
- **Voice:** Ucan – Warm Indonesian Storyteller
- **voice_id:** `9xbpr4eAs6X2XRr5hfZ3` · **model:** `eleven_v4`
- **Karakter:** laki-laki ± 35 tahun, hangat, capek, gaya Jakarta
- **Tag dasar:** narasi `[tired] [softly]`; takut `[nervous]`; dikejar `[breathless]`; berbisik `[whispers] [trembling voice]`

### 5. Penumpang ("Sari W."): *Order Terakhir*
- **Voice:** Dhawa – Storytelling, Calm & Cinematic
- **voice_id:** `XfCZjUv5sDvo6hkmjV6d` · **model:** `eleven_v4`
- **Karakter:** perempuan ± 25 tahun, pelan, intim
- **Tag dasar:** pura-pura takut `[nervous] [softly]` atau `[whispers] [nervous]`; wajah aslinya `[calmly] [slowly]`

### 6. Anto: suami Sari, *Order Terakhir*
- **Voice:** Rafandra – Casual, Warm and Expressive
- **voice_id:** `QyA8e1kNBFg3cIlYmwLn` · **model:** `eleven_v4`
- **Karakter:** laki-laki ± 30 tahun, panik, suara pecah
- **Tag dasar:** `[shouting]`, lalu `[crying]` saat suaranya pecah

### 7. Dimas: pemuda desa, narator *Sirup Merah*
- **Voice:** Yoko – Warm, clear, Javanese Indonesian
- **voice_id:** `zb8waj9j5FkpmqwwbnTB` · **model:** `eleven_v4`
- **Karakter:** laki-laki ± 22 tahun, hangat, logat Jawa tipis, sedikit malu-malu
- **Tag dasar:** narasi `[softly] [warmly]`; jatuh cinta `[softly] [smiling]`; gelisah `[uneasy] [softly]`; takut `[nervous] [whispers]`

### 8. Laras: perempuan di pinggir lapangan, *Sirup Merah*
- **Voice:** Siti – Clean, chill, expressive, casual
- **voice_id:** `WAotVoK2Yv2ufjocfYYs` · **model:** `eleven_v4`
- **Karakter:** perempuan ± 25 tahun, lembut, manis, logat Jawa tipis. Jangan pernah terdengar jahat.
- **Tag dasar:** `[sweetly] [softly]` atau `[sweetly] [slowly]`
- **Wujud aslinya** memakai suara **Simbah** (BunayaHorror, `eleven_v3`) dengan tag `[elderly voice] [whispers] [slowly]`, dilapis 40 ms di belakang suara Laras muda.

### 9. Riko: teman bola Dimas, *Sirup Merah*
- **Voice:** Rijki – Warm, Calm and Clear
- **voice_id:** `UFHqTMrq8xJwvZqvLPBv` · **model:** `eleven_v4`
- **Karakter:** laki-laki ± 22 tahun, ceria, suka meledek, nadanya lebih tinggi dari Dimas
- **Tag dasar:** meledek `[teasing] [playfully]`; takut tapi menutupi `[nervous laugh] [uneasy]`; malu `[shy] [softly]`

## Suara acuan (untuk mencocokkan dengan telinga)

Kalau suatu saat ragu apakah suaranya masih sama, bandingkan hasil baru dengan file acuan ini:
- Bayu: `malam-keempat-puluh/voices/N02.mp3`
- Pak Darmo: `malam-keempat-puluh/voices/D01.mp3`
- Simbah: `malam-keempat-puluh/voices/S01.mp3`
- Rudi: `order-terakhir/voices/N02.mp3`
- Penumpang: `order-terakhir/voices/P03.mp3`
- Anto: `order-terakhir/voices/A01.mp3`
- Dimas: `sirup-merah/voices/N02.mp3`
- Laras: `sirup-merah/voices/L01.mp3`
- Riko: `sirup-merah/voices/R01.mp3`

## Supaya suara tidak hilang

Semua suara ini berasal dari **Voice Library**, artinya milik pengisi suara lain yang membagikannya. Pemiliknya bisa saja menariknya suatu hari. Untuk berjaga-jaga:
1. Di ElevenLabs, buka **Voice Library**, cari kesembilan nama di atas, lalu klik **Add to My Voices**.
2. Semua audio yang sudah jadi tersimpan permanen di repo ini (`malam-keempat-puluh/voices/`, `order-terakhir/voices/` dan `sirup-merah/voices/`), jadi film yang sudah dibuat tidak akan terpengaruh.
3. Kalau ingin suara yang **100% milik sendiri**, buat suara baru dengan **Voice Design** di akun Anda. Suara itu tidak bisa ditarik orang lain, tapi warna suaranya akan sedikit berbeda dari yang sekarang.

## Riwayat pemakaian

| Video | Tanggal | Baris | Kredit |
|---|---|---|---|
| Malam Keempat Puluh | 29 Nov 2026 | 15 baris × 2 take (`malam-keempat-puluh/voices/`, `order-terakhir/voices/` dan `sirup-merah/voices/`) | ±2.190 |
| Order Terakhir | 30 Nov 2026 | 9 baris × 2 take (`order-terakhir/voices/`) | ±1.520 |
| Sirup Merah | 30 Nov 2026 | 11 baris × 2 take (`sirup-merah/voices/`) | ±1.840 |
