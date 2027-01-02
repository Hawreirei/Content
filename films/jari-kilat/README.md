# Jari Kilat! (draf, tidak dipakai)

Game refleks: perkalian muncul, angkat jari sesuai kartu jawabannya. 25 soal, 5 babak, 62 dtk, musik saja. Diganti oleh `films/senam-jari/`.

Kalau mau dipakai lagi, betulkan dulu: nada bel jawaban di `mix.py` belum sesuai akor (geseran −7 terhitung dua kali), dan true peak hasil akhir −0,6 dBTP (batas −1; turunkan `limit` di `jadi.sh`).

```
node cek.cjs && python3 mix.py && node render.mjs && sh jadi.sh
```
