# Daftar Suara (Voice Cast) — Konten Horor Nusantara

Ini catatan tetap semua suara ElevenLabs yang dipakai. **Selalu pakai suara, model dan tag dasar yang sama di bawah ini**, supaya setiap tokoh terdengar sama di semua video. Versi yang bisa dibaca program ada di `voice-cast.json`.

## Pengaturan wajib (jangan diubah antar video)

| Pengaturan | Nilai |
|---|---|
| Layanan | ElevenLabs, Text to Speech |
| **Model** | **`eleven_v3`** (Eleven v3). Jangan ganti ke v4 atau Multilingual v2 di tengah seri, karena warna suaranya ikut berubah. |
| Bahasa teks | Indonesia, dengan sedikit istilah Jawa |
| Stability | Default (Natural) |
| Speed | Tidak ada slider di v3; tempo diatur lewat tag `[slowly]`, `[pause]` dan `…` |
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

## Suara acuan (untuk mencocokkan dengan telinga)

Kalau suatu saat ragu apakah suaranya masih sama, bandingkan hasil baru dengan file acuan ini:
- Bayu: `malam-keempat-puluh/voices/N02.mp3`
- Pak Darmo: `malam-keempat-puluh/voices/D01.mp3`
- Simbah: `malam-keempat-puluh/voices/S01.mp3`

## Supaya suara tidak hilang

Ketiga suara ini berasal dari **Voice Library**, artinya milik pengisi suara lain yang membagikannya. Pemiliknya bisa saja menariknya suatu hari. Untuk berjaga-jaga:
1. Di ElevenLabs, buka **Voice Library**, cari ketiga nama di atas, lalu klik **Add to My Voices**. Akun Anda baru memakai 2 dari 10 slot, jadi masih cukup.
2. Semua audio yang sudah jadi tersimpan permanen di repo ini (`malam-keempat-puluh/voices/`), jadi film yang sudah dibuat tidak akan terpengaruh.
3. Kalau ingin suara yang **100% milik sendiri**, buat suara baru dengan **Voice Design** di akun Anda. Suara itu tidak bisa ditarik orang lain, tapi warna suaranya akan sedikit berbeda dari yang sekarang.

## Riwayat pemakaian

| Video | Tanggal | Baris | Kredit |
|---|---|---|---|
| Malam Keempat Puluh | 29 Nov 2026 | 15 baris × 2 take (`malam-keempat-puluh/voices/`) | ±2.190 |
