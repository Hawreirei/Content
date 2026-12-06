// HAWREIREI — Trik 2 Detik #7: × 5 kilat. Genap: bagi 2, tempel 0 (4628 × 5 = 23140; 68 × 5 = 340).
// Trap 47 × 5: 47 : 2 = 23 sisa 1 → "230" ✗ (7 × 5 = 35, the last digit must be 5) → ganjil: −1, bagi 2, tempel 5 → 235.
// Why: × 5 = × 10, lalu : 2 (470 : 2 = 235). Win 387 × 5 = 1935. Challenge 739 × 5 (= 3695). SILENT DRAFT: beats estimated (~5.8 syl/s).
// Safe space: text inside x 60–1020, y 220–1560, x ≤ 940 below y 1000.
const DUR = 100.8;
window.DUR = DUR;
const T = { pull0: 5.28, toBudi: 5.38, guess: 7.7, susun: 11.34, ani: 12.67, toR1: 14.81, head: 15.3, tA: 16.69, syA: 16.69, fA: 21.4, tB: 23.85, syB: 23.85, glue: 25.16, res: 25.6, save: 27.82,
  toR2: 29.52, h2: 30.3, tA2: 32.91, fA2: 34.1, tB2: 35.08, glue2: 36.0, toTrap: 37.3, h3: 38.7, tA3: 41.03, fA3: 42.4, sisa: 43.2, tB3: 44.32, glue3: 45.4,
  check: 47.11, salah: 52.2, odd: 52.9, odd2: 55.76, zero: 59.4, res3: 60.6, toWhy: 61.6, rect: 63.17, cut: 65.4, move: 66.89, join: 67.9, corner: 67.9, wres: 69.0,
  toBack: 70.78, w0: 72.6, w1: 76.14, w2: 79.9, win: 83.5, toBonus: 86.72, bonus: 87.42, hati: 91.67, comment: 93.84, cta: 96.0, out: 98.6, end: 99.9 };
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
