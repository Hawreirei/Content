// HAWREIREI — Trik 2 Detik #7: × 5 kilat. Genap: bagi 2, tempel 0 (4628 × 5 = 23140; 68 × 5 = 340).
// Trap 47 × 5: 47 : 2 = 23 sisa 1 → "230" ✗ (7 × 5 = 35, the last digit must be 5) → ganjil: −1, bagi 2, tempel 5 → 235.
// Why: × 5 = × 10, lalu : 2 (470 : 2 = 235). Win 387 × 5 = 1935. Challenge 739 × 5 (= 3695). VOICED: beats = audio time (vo/el/align.json) + 0.3.
// Safe space: text inside x 60–1020, y 220–1560, x ≤ 940 below y 1000.
const DUR = 99.05;
window.DUR = DUR;
const T = { pull0: 7.43, toBudi: 7.53, guess: 9.8, simpan: 12.0, susun: 12.96, ani: 13.79, toR1: 16.6, head: 17.1, tA: 18.24, syA: 18.97, fA: 23.34, tB: 25.43, syB: 26.14, glue: 26.2, res: 26.9, save: 29.39, toR2: 30.76, h2: 32.05, tA2: 34.08, fA2: 35.05, tB2: 36.14, glue2: 36.6, toTrap: 38.18, h3: 40.09, tA3: 42.16, fA3: 43.47, sisa: 44.52, tB3: 45.59, glue3: 46.2, check: 48.86, salah: 53.4, odd: 54.37, odd2: 57.12, zero: 60.0, res3: 61.34, toWhy: 62.57, rect: 64.06, cut: 66.25, move: 67.7, join: 68.7, corner: 68.7, wres: 69.89, toBack: 71.1, w1: 76.42, w2: 79.88, win: 83.25, toBonus: 85.99, bonus: 86.69, hati: 90.46, comment: 92.58, cta: 94.2, out: 96.85, end: 98.15 };   // voiced: audio + VO_OFF 0.3
T.slow = T.susun; T.r2res = T.glue2; T.wrong = T.salah; T.fB = 1e9; T.fB2 = 1e9; T.fB3 = 1e9;
let VO_OFF = 0.3;
const SAY = {
  v01: { s: [1], p: ["4628 × 5 = ?", "Bisa jawab dalam 2 detik?"] },
  v02: { s: [1, 2], p: ["Budi mulai menghitung bersusun.", "8 × 5 = 40, simpan 4…", "Lama sekali."] },
  v03: { s: [1], p: ["Ani tertawa. Kali 5 itu gampang.", "Cukup dua langkah."] },
  v04: { s: [1], p: ["Pertama, bagi 2.", "4628 : 2 = 2314."] },
  v05: { s: [1, 2], p: ["Kedua, tempel 0.", "23140!", "Simpan dulu, biar nggak lupa."] },
  v06: { s: [1, 2], p: ["Coba lagi. 68 × 5.", "Dibagi 2, 34.", "Tempel 0, 340!"] },
  v07: { s: [1, 2], p: ["Budi coba sendiri: 47 × 5.", "Dibagi 2… 23, sisa 1.", "Tempel 0… 230?"] },
  v08: { s: [1, 2, 3, 4], p: ["Tunggu! 7 × 5 = 35.", "Ujungnya pasti 5, bukan 0. Salah!", "Kalau angkanya ganjil, kurangi 1 dulu.", "46 : 2 = 23.", "Lalu tempel 5. 235!"] },
  v09: { s: [1, 2], p: ["Kenapa bisa?", "Kali 5 sama dengan kali 10, lalu dibagi 2.", "470 : 2 = 235."] },
  v10: { s: [1, 2, 3], p: ["Dan sekarang, Budi juga bisa. 387 × 5.", "Ganjil, kurangi 1: 386.", "Bagi 2: 193.", "Tempel 5: 1935! Dalam 2 detik."] },
  v11: { s: [1, 2], p: ["Sekarang giliranmu. 739 × 5 = ?", "Hati-hati, ganjil atau genap?", "Tulis angkanya saja di komentar!"] },
  v12: { s: [], p: ["Follow untuk trik hitung cepat lainnya!"] },
};
const DRAFT = {"v01": [0.35, 5.26, [3.7]], "v02": [5.73, 12.2, [7.7, 11.34]], "v03": [12.67, 16.22, [15.36]], "v04": [16.69, 23.38, [18.18]], "v05": [23.85, 29.4, [25.16, 27.82]], "v06": [29.87, 37.18, [32.91, 35.08]], "v07": [37.65, 46.64, [41.03, 44.32]], "v08": [47.11, 61.58, [50.18, 52.9, 55.76, 58.8]], "v09": [62.05, 70.71, [63.17, 66.89]], "v10": [71.18, 86.95, [76.14, 79.9, 82.59]], "v11": [87.42, 95.74, [91.67, 93.84]], "v12": [96.21, 98.1, []]};
