// HAWREIREI — Trik 2 Detik #6: puluhan sama, satuan berjumlah 10. 73 × 77 = 7·8 | 3·7 = 5621. Example 64 × 66 = 4224.
// Trap 91 × 99: 9·10 | 1·9 → "909" ✗ (90 × 100 is already 9000) → the back must be two digits: 09 → 9009. Why: 73 × 77 = 70 × 80 + 3 × 7.
// Challenge 61 × 69 (= 4209, the 09 trap again). VOICED: beats = audio time (vo/el/align.json) + 0.3.
// Safe space: text inside x 60–1020, y 220–1560, x ≤ 940 below y 1000.
const DUR = 99.0;
window.DUR = DUR;
const T = { pull0: 4.8, toBudi: 4.9, guess: 6.57, tepat: 8.65, susun: 10.44, ani: 13.22, toR1: 15.5, head: 15.9, syA: 16.0, syB: 18.64, tA: 25.1, fA: 29.03, tB: 30.84, fB: 33.42, glue: 34.42, res: 35.09, save: 37.41, toR2: 38.9, h2: 39.5, tA2: 42.33, fA2: 43.5, tB2: 44.57, fB2: 45.6, glue2: 46.65, toTrap: 48.4, h3: 49.2, tA3: 53.5, fA3: 54.93, tB3: 55.9, fB3: 56.98, glue3: 57.72, check: 59.31, salah: 63.0, zero: 67.3, res3: 68.53, toWhy: 69.8, rect: 71.28, cut: 75.29, move: 77.5, join: 78.76, corner: 81.2, wres: 82.5, toBack: 83.2, win: 84.0, toBonus: 86.2, bonus: 86.93, hati: 90.34, comment: 92.57, cta: 94.2, out: 96.9, end: 98.2, slow: 10.44, r2res: 46.65, wrong: 63.0 };   // voiced: audio + VO_OFF 0.3
let VO_OFF = 0.3;
const SAY = {
  v01: { s: [1], p: ["73 × 77 = ?", "Bisa jawab dalam 2 detik?"] },
  v02: { s: [1, 2], p: ["Budi langsung menebak: kira-kira 5000!", "Tapi berapa tepatnya?", "Budi mulai menghitung bersusun."] },
  v03: { s: [1, 2, 3], p: ["Ani tersenyum. Lihat dulu angkanya.", "Puluhannya sama, 7 dan 7.", "Satuannya, 3 + 7, pas 10.", "Kalau begitu, ada caranya."] },
  v04: { s: [1], p: ["Pertama, angka puluhan dikali angka sesudahnya.", "7 × 8 = 56."] },
  v05: { s: [1], p: ["Kedua, kalikan satuannya.", "3 × 7 = 21."] },
  v06: { s: [1], p: ["Tempel: 5621!", "Simpan dulu, biar nggak lupa."] },
  v07: { s: [1, 2], p: ["Coba lagi. 64 × 66.", "6 × 7 = 42. 4 × 6 = 24.", "4224!"] },
  v08: { s: [1, 2], p: ["Budi coba sendiri: 91 × 99.", "9 × 10 = 90. 1 × 9 = 9.", "Tempel… 909?"] },
  v09: { s: [1, 2, 3], p: ["90 × 100 saja sudah 9000!", "Salah! Bagian belakang harus dua angka.", "9 ditulis 09.", "9009!"] },
  v10: { s: [1, 2, 3, 4], p: ["Kenapa bisa?", "Bayangkan 73 × 77 sebagai kotak-kotak.", "Potong pita 3 × 70, pindahkan ke samping.", "Jadilah 70 × 80,", "ditambah kotak kecil 3 × 7."] },
  v11: { s: [], p: ["Dan sekarang, Budi juga bisa, dalam 2 detik."] },
  v12: { s: [1, 2], p: ["Sekarang giliranmu. 61 × 69 = ?", "Hati-hati, ingat jebakan tadi!", "Tulis angkanya saja di komentar!"] },
  v13: { s: [], p: ["Follow untuk trik hitung cepat lainnya!"] },
};
const DRAFT = {
  v01: [0.35, 4.81, [3.08]],
  v02: [5.28, 11.78, [8.36, 10.06]],
  v03: [12.25, 21.31, [14.64, 16.86, 19.59]],
  v04: [21.78, 27.28, [25.03]],
  v05: [27.75, 31.86, [29.79]],
  v06: [32.33, 36.96, [35.41]],
  v07: [37.43, 47.72, [40.85, 45.31]],
  v08: [48.19, 58.66, [52.65, 56.94]],
  v09: [59.13, 68.89, [62.73, 65.46, 67.51]],
  v10: [69.36, 83.39, [70.54, 75.00, 78.42, 81.15]],
  v11: [83.86, 86.62, []],
  v12: [87.09, 95.32, [91.21, 93.42]],
  v13: [95.79, 97.69, []],
};
