// HAWREIREI — Trik 2 Detik #5: belasan × belasan. 17 × 18 = 306. 9:16, one continuous paper world.
// Story: Budi only memorised the table up to 10 × 10. Ani: teens have a way. Easy one first: 13 × 14 → 13 + 4 = 17, 3 × 4 = 12,
// "tempel" with place value: 170 + 12 = 182. Budi tries 17 × 18 → 25 | 56 → 2556 ✗ (20 × 20 is only 400). 25 is tens: 250 + 56 = 306.
// Why: 13 × 14 grid, cut the bottom 4 rows, turn the 10-wide part and stick it on the side → 10 rows of 17 + a 3 × 4 corner.
// Challenge 16 × 19 (= 304, pinned). Safe space: text inside x 60–1020, y 220–1560, x ≤ 940 below y 1000.
const DUR = 77.5;
window.DUR = DUR;
const T = {   // voiced: beats = audio time (vo/el/align.json) + VO_OFF 0.3
  pull0: 3.9, toBudi: 4.0, tab: 6.35, only: 8.5, ani: 10.33,
  toR1: 13.6, head: 15.4, add1: 17.64, plus4: 20.2, j17: 20.84, mul1: 22.26, f12: 25.3, glue1: 26.3, res1: 26.8,
  toR2: 28.0, r2head: 28.6, add2: 30.42, f25: 31.9, mul2: 33.09, f56: 34.28, glue2: 35.4, check: 39.1, salah: 42.1, pul: 43.32, r250: 45.35, r56: 47.34, res2: 48.75,
  toWhy: 49.3, rect: 51.0, cut: 54.52, rot: 56.34, move: 57.06, join: 58.2, corner: 60.62, wres: 61.6,
  toBack: 62.2, win: 63.6, toBonus: 65.4, bonus: 66.0, hati: 69.47, comment: 70.93, cta: 72.4, out: 75.2, end: 76.6,
};
let VO_OFF = 0.3;
const SAY = {
  v01: { s: [1], p: ["17 × 18 = ?", "Bisa jawab dalam 2 detik?"] },
  v02: { s: [1, 2], p: ["Budi garuk-garuk kepala.", "Tabel perkalian yang dia hafal,", "cuma sampai 10 × 10."] },
  v03: { s: [1], p: ["Ani tersenyum. Untuk angka belasan, ada caranya.", "Kita coba yang mudah dulu: 13 × 14."] },
  v04: { s: [1], p: ["13, tambah satuan angka kedua, 4.", "Jadi 17."] },
  v05: { s: [1, 2], p: ["Lalu kalikan satuannya.", "3 × 4, 12.", "Tempel: 182!"] },
  v06: { s: [1, 2], p: ["Budi langsung coba soal tadi.", "17 + 8, 25. 7 × 8, 56.", "Tempel… 2556!"] },
  v07: { s: [1], p: ["Tunggu. 20 × 20 saja cuma 400.", "Salah!"] },
  v08: { s: [1, 2], p: ["25 itu puluhan.", "Jadi 250, tambah 56…", "306!"] },
  v09: { s: [1, 2, 3, 4], p: ["Kenapa bisa?", "Bayangkan 13 × 14 sebagai kotak-kotak.", "Potong 4 baris terbawah, putar, tempel di samping.", "Jadilah 10 baris berisi 17,", "ditambah kotak kecil 3 × 4."] },
  v10: { s: [], p: ["Dan sekarang, Budi juga bisa, dalam 2 detik."] },
  v11: { s: [1, 2, 3], p: ["Sekarang giliranmu.", "16 × 19 = ?", "Hati-hati simpanannya!", "Tulis angkanya saja di komentar!"] },
  v12: { s: [], p: ["Follow untuk trik hitung cepat lainnya!"] },
};
const DRAFT = {
  v01: [0.36, 4.12, [2.87]],
  v02: [4.52, 9.99, [6.35, 8.38]],
  v03: [10.33, 17.21, [14.02]],
  v04: [17.64, 22.01, [20.84]],
  v05: [22.26, 28.20, [24.18, 26.23]],
  v06: [28.46, 38.02, [30.42, 35.41]],
  v07: [38.41, 43.04, [42.10]],
  v08: [43.32, 49.66, [45.35, 48.75]],
  v09: [49.93, 62.76, [51.01, 54.52, 58.20, 60.62]],
  v10: [63.02, 65.99, []],
  v11: [66.27, 72.43, [67.64, 69.47, 70.93]],
  v12: [72.70, 74.95, []],
};
