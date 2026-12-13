# Hawreirei — Content

Aset dan mesin video matematika 9:16 channel **Hawreirei**.

## `hawreirei-style/` — gaya rumah (terkunci)

| Path | Isi |
|---|---|
| `STYLE.md` | Spesifikasi gaya: dunia kertas berpetak tanpa panel, host stiker, watermark, struktur cerita, audio, alur VO, jebakan |
| `template/` | Film contoh yang bisa langsung dirender (KPK "Ani & Budi ke perpustakaan"): mesin Canvas 2D, stiker host, font, mix |
| `tools/new_film.sh` | Salin template untuk film baru; argumen kedua memilih mode (`cpns-sketch`, `toon3d`). `mix_silent.py` untuk draf bisu, `mix.py` untuk versi bersuara |
| `tools/voice_prep.py` | mp3 narasi → `full.wav` 48 kHz + `env.json` |
| `tools/check_sync.py` | Verifikasi posisi suara di mix (harus +0,300 dtk) |
| `tools/cut_stickers.py` | Potong sheet stiker baru menjadi sprite PNG |
| `refs/` | Sheet stiker sumber |
| `examples/` | Naskah dan subtitle film yang sudah jadi |
| `modes/cpns-sketch/` | **Mode CPNS** (Tablet Sketch Explainer): `MODE.md` + template (`engine.js`, `index.html`, `mix.py`, font Caveat). Contoh: `films/pasangan-sama-cpns` |
| `modes/toon3d/` | **Mode Toon 3D** (diorama 3D kartun bergaya lukisan, three.js): `MODE.md` + template (`engine.js`, `props.js`, `film.js`, `render.mjs`). Film demo "Lupa 7 × 8?" ada di template |

Butuh pustaka [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) (MIT) di `/root/lemo-opuscar` untuk render, events, readcheck, dan instrumen musik.

```
git clone https://github.com/Hawreirei/Content /home/claude/content
sh /home/claude/content/hawreirei-style/tools/new_film.sh /home/claude/<judul>
```

Lisensi: kode mesin turunan Lemo-Opuscar (MIT); font OFL (lisensi di `template/fonts/`); stiker dan karakter Hawreirei milik kreator, tidak untuk dipakai ulang.
