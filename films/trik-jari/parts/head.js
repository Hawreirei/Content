// HAWREIREI — Trik Jari: perkalian 6–10 pakai jari (realistic 3D hands, hands/*.png). 7 × 8 = 56, trap 6 × 6 = 36 (not 2016), 9 × 9 = 81. Challenge 7 × 6 (= 42).
// Subtract 5 from each number and raise that many fingers. Standing fingers add → tens; folded fingers multiply → add.
// VOICED: beats = audio time (vo/el/align.json) + 0.3. Safe space: text inside x 60–1020, y 220–1560, x ≤ 940 below y 1000.
const DUR = 88.2;
window.DUR = DUR;
const T = { pull0: 4.95, toBudi: 5.05, doubt: 9.6, aniUp: 13.55, toR1: 15.0, fist: 16.51, minusL: 18.81, poseL: 20.9, minusR: 22.8, poseR: 25.03, up: 27.06, sumUp: 28.68, fifty: 31.91, dn: 32.99, prod: 34.97, sum1: 37.75, res1: 39.26, save: 40.43, toR2: 41.85, pose2: 43.0, up2: 44.67, dn2: 48.03, glue: 51.5, salah: 55.81, res2: 61.13, toR3: 62.0, pose3: 64.6, up3: 65.79, dn3: 69.1, res3: 71.96, toBack: 73.0, win: 73.9, toBonus: 75.7, bonus: 76.39, hint: 77.72, hati: 79.53, comment: 81.95, cta: 83.55, out: 86.3, end: 87.4, join: 71.96 };   // voiced: audio + VO_OFF 0.3
let VO_OFF = 0.3;
const SAY = {
  v01: { s: [1], p: ["Lupa 7 × 8?", "Tenang, jawabannya ada di jarimu."] },
  v02: { s: [1, 2], p: ["Budi sedang mengerjakan PR.", "7 × 8… 54? Atau 56?", "Dia ragu."] },
  v03: { s: [1], p: ["Ani mengangkat kedua tangannya.", "Caranya: kurangi 5 dari setiap angka."] },
  v04: { s: [1], p: ["7 − 5 = 2. Angkat 2 jari di tangan kiri.", "8 − 5 = 3. Angkat 3 jari di tangan kanan."] },
  v05: { s: [1, 2], p: ["Hitung jari yang berdiri.", "2 + 3 = 5.", "Itu puluhan: 50."] },
  v06: { s: [1], p: ["Sekarang jari yang terlipat.", "3 dan 2. Kalikan: 6."] },
  v07: { s: [1, 2], p: ["50 + 6…", "56!", "Simpan dulu, biar nggak lupa."] },
  v08: { s: [1, 2, 3], p: ["Budi langsung coba 6 × 6.", "Jari berdiri, 1 + 1, 20.", "Jari terlipat, 4 × 4, 16.", "Tempel… 2016?"] },
  v09: { s: [1, 2], p: ["6 × 6 kok dua ribu?", "Salah! Dijumlahkan, bukan ditempel.", "20 + 16 = 36."] },
  v10: { s: [1, 2, 3], p: ["Sekarang yang paling besar: 9 × 9.", "Jari berdiri, 4 + 4, 80.", "Jari terlipat, 1 × 1, 1.", "81!"] },
  v11: { s: [], p: ["Dan sekarang, Budi tidak pernah ragu lagi."] },
  v12: { s: [1, 2], p: ["Sekarang giliranmu. 7 × 6, pakai jari.", "Hati-hati, ingat jebakan tadi!", "Tulis angkanya saja di komentar!"] },
  v13: { s: [], p: ["Follow untuk trik hitung cepat lainnya!"] },
};
const DRAFT = {
  v01: [0.35, 4.29, [2.22]],
  v02: [4.76, 11.44, [6.80, 10.75]],
  v03: [11.91, 16.71, [14.12]],
  v04: [17.18, 24.22, [20.77]],
  v05: [24.69, 29.64, [26.39, 28.09]],
  v06: [30.11, 33.71, [31.98]],
  v07: [34.18, 38.78, [35.88, 37.23]],
  v08: [39.25, 49.18, [41.64, 44.55, 47.46]],
  v09: [49.65, 56.84, [51.87, 54.08]],
  v10: [57.31, 67.24, [60.39, 63.47, 66.03]],
  v11: [67.71, 70.12, []],
  v12: [70.59, 77.95, [73.84, 76.06]],
  v13: [78.42, 80.32, []],
};
