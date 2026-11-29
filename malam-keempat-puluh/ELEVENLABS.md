# Malam Keempat Puluh — Teks Siap Tempel ke ElevenLabs

> **Sudah digenerate** (29 Nov 2026). Hasil pilihan ada di `voices/`, pilihan take di `voices/picks.json`, dan suara yang dipakai di `../VOICE_CAST.md`. Untuk generate ulang, pakai voice_id dan model dari `VOICE_CAST.md` supaya suaranya tetap sama.

**Model:** pilih **Eleven v3** (atau Eleven v4 kalau tersedia di akun Anda). Tag dalam kurung siku `[...]` hanya bekerja di model ini. Di Multilingual v2, Flash atau Turbo, tag itu malah ikut dibacakan.

**Bahasa:** Indonesia. Tag sengaja ditulis dalam bahasa Inggris karena ElevenLabs membacanya sebagai arahan, bukan sebagai teks.

**Cara pakai:**
1. Salin **satu blok** (satu ID) ke ElevenLabs, dengan voice yang sesuai tabel di bawah.
2. Generate dua sampai tiga kali, lalu pilih take terbaik.
3. Download dan beri nama file sesuai ID, misalnya `N01.mp3`. Nama file ini yang saya pakai untuk mencocokkan suara dengan adegan.

**Pengaturan:**
- **Stability:** pilih **Natural**. Kalau bisikannya kurang terasa, coba **Creative**.
- **Speed:** tidak ada slider speed di v3. Tempo diatur lewat tag `[slowly]`, `[pause]` dan tanda `…`.

| Voice | Baris | Cari voice yang… |
|---|---|---|
| **Bayu** | N01–N10, S03 | Laki-laki muda, Indonesia, suara rendah dan hangat, cocok untuk bercerita |
| **Pak Darmo** | D01–D02 | Laki-laki tua, berat, agak serak |
| **Simbah** | S01–S02 | Perempuan tua, lirih |

S03 memakai **voice Bayu yang sama**. Itu memang twist-nya: yang menjawab terdengar persis seperti Bayu.

Gema, jarak dan efek seram (misalnya suara Simbah dari belakang, atau S03 dari arah rumah) saya tambahkan saat mixing. Jangan menambah efek di ElevenLabs.

---

## Voice: Simbah

**S01**
```
[elderly voice] [whispers] [slowly] Le… Bayu…
```

**S02**
```
[elderly voice] [whispers] [slowly] Le… [long pause] Bayu…
```

---

## Voice: Bayu (narator)

**N01**
```
[whispers] [breathless] Jangan menoleh.
```

**N02**
```
[softly] [slowly] Malam keempat puluh setelah Simbah meninggal… Pak Darmo menitipkan dua pesan.
```

**N03**
```
[nervous] [softly] Jam sebelas malam, teplok di rumah-rumah tetangga padam. [pause] Satu per satu.
```

**N04**
```
[whispers] Lalu berhenti… [short pause] tepat di rumah sebelah.
```

**N05**
```
[nervous] [breathless] Minyakku hampir habis. Jeriken di teras… hilang.
```

**N06**
```
[trembling voice] Lalu aku melihatnya. [pause] [whispers] Di bawah beringin.
```

**N07**
```
[whispers] [breathless] Jangan menoleh… jangan jawab.
```

**N08**
```
[trembling voice] Aku tidak menjawab. [pause] [whispers] Tapi ada yang menjawab… dengan suaraku.
```

**N09**
```
[tired] [softly] Paginya, semua orang bilang aku pulang dengan selamat.
```

**N10**
```
[whispers] [slowly] Padahal sampai sekarang… [pause] aku masih di bawah beringin ini.
```

**S03** (suara Bayu yang lain: tenang, terlalu tenang)
```
[calmly] [slowly] Dalem, Mbah. [short pause] Aku di sini.
```

---

## Voice: Pak Darmo

**D01**
```
[elderly voice] [deep voice] [slowly] Teplok di teras… jangan sampai mati sampai subuh.
```

**D02**
```
[elderly voice] [whispers] Dan kalau ada yang manggil pakai suara simbahmu… [pause] jangan dijawab.
```

---

## Urutan dalam film

S01 · N01 · *(judul)* · N02 · D01 · D02 · N03 · N04 · N05 · N06 · S02 · N07 · S03 · N08 · N09 · N10

## Kalau hasilnya kurang pas

| Masalah | Coba ini |
|---|---|
| Bisikan terdengar terlalu keras | Ganti Stability ke **Creative**, lalu generate ulang |
| "Le" dibaca seperti bahasa Inggris "Lee" | Tulis `Leh…` sebagai gantinya |
| Terlalu cepat | Tambahkan `[pause]` atau `…` di tengah kalimat |
| Simbah terdengar kurang tua | Ganti voice-nya; tag `[elderly voice]` hanya membantu sedikit |
| Ada kata yang salah ucap | Kabari saya katanya, nanti saya tuliskan ejaan pengucapannya |
