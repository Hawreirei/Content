// HAWREIREI — Mana Lebih Besar? #1: 9^8 atau 8^9. 9:16, one continuous paper world. Family friendly (tebak-tebakan, traktir es krim).
// Race: each step multiply by your own number. Team 9 (Budi) leads every step up to step 8 (43 jt vs 16,7 jt) but has only 8 steps;
// team 8 (Ani) takes a 9th step ×8 → 134 jt, wins ~3×. Why: the lead is only ~2,5× but the extra step is ×8.
// General: 2^3 < 3^2 (lose), 2^4 = 4^2 (tie), 3^4 > 4^3, 4^5 > 5^4 … Rule: both ≥ 3 → small^big wins. Bonus 100^101 vs 101^100 (= 100^101).
// Safe space: text inside x 60–1020, y 220–1560, x ≤ 940 below y 1000. VO sped up ×1.08 (source_orig.mp3 kept) to stay ≈100 s.
const DUR = 100.0;
window.DUR = DUR;
const T = {   // voiced: beats = audio time (vo/el/align.json) + VO_OFF 0.3
  pull0: 4.95, toBudi: 5.05, ice: 8.81, bPick: 9.81, aPick: 13.96,
  toRace: 15.4, s1: 21.5, s1b: 22.3, s2: 24.15, s2b: 25.2, lead: 26.48, ff: 28.0, s8: 30.64, s8b: 31.9, smile: 33.36, extra: 34.98, dash: 35.4, x8: 38.41, s9: 39.46, win: 41.67,
  toWhy: 43.0, barA: 45.89, barB: 48.84, barB2: 50.07, wres: 50.5,
  toTable: 50.9, q: 51.5, t1L: 55.85, t1R: 57.81, t1b: 59.64, t2: 60.94, t2v: 63.15, t2b: 64.4, t3L: 65.14, t3R: 67.79, t3b: 69.38, t4: 70.3, t5: 71.32,
  toRule: 72.3, notAll: 73.9, exc: 74.78, cond: 76.57, law: 78.95, pasti: 81.83,
  toBack: 82.1, give: 82.7, balas: 84.16, toBonus: 87.2, bonus: 88.0, aturan: 92.17, comment: 93.27, cta: 95.75, out: 98.3, end: 99.3,
};
let VO_OFF = 0.3;
const SAY = {
  v01: { s: [1], p: ["9^{8}, atau 8^{9}.", "Mana yang lebih besar?"] },
  v02: { s: [1, 2, 3], p: ["Budi dan Ani main tebak-tebakan.", "Yang tebakannya salah, traktir es krim!", "Budi pilih 9^{8}.", "Sembilan kan lebih besar dari delapan!"] },
  v03: { s: [1, 2], p: ["Ani pilih 8^{9}.", "Kita adu seperti balapan.", "Setiap langkah, kalikan dengan angkanya sendiri."] },
  v04: { s: [1, 2], p: ["Langkah pertama: 9 lawan 8.", "Langkah kedua: 81 lawan 64.", "Tim 9 memimpin!"] },
  v05: { s: [1, 2], p: ["Sampai langkah kedelapan, 9 terus di depan.", "43 juta lawan 16 juta.", "Budi sudah senyum-senyum."] },
  v06: { s: [1, 2, 3], p: ["Tapi tim 8 masih punya satu langkah lagi.", "16 juta, kali 8…", "134 juta!", "Ani menang, 3 kali lipat!"] },
  v07: { s: [1, 2, 3], p: ["Kenapa bisa?", "Selama 8 langkah,", "keunggulan 9 cuma sekitar 2,5 kali lipat.", "Satu langkah tambahan, langsung kali 8."] },
  v08: { s: [1], p: ["Jadi, apakah pangkat yang lebih besar selalu menang?", "Kita cek dari angka kecil."] },
  v09: { s: [1, 2, 3], p: ["2^{3}, 8. 3^{2}, 9.", "Pangkat besar kalah!", "2^{4} dan 4^{2}, sama-sama 16.", "Seri!"] },
  v10: { s: [1, 2], p: ["Tapi 3^{4}, 81,", "mengalahkan 4^{3}, 64.", "Dan setelah itu, pangkat besar terus menang."] },
  v11: { s: [1, 2, 3], p: ["Kesimpulannya: tidak selalu.", "Angka 2 itu pengecualian.", "Tapi kalau kedua angkanya 3 atau lebih,", "angka kecil yang dipangkatkan angka besar, pasti menang."] },
  v12: { s: [1, 2], p: ["Budi traktir Ani es krim.", "Tapi dia punya tebak-tebakan balasan,", "dan angkanya jauh lebih besar."] },
  v13: { s: [1, 2], p: ["100^{101}, atau 101^{100}?", "Pakai aturan tadi.", "Tulis 100 atau 101 di komentar!"] },
  v14: { s: [], p: ["Follow untuk matematika seru lainnya!"] },
};
const DRAFT = {
  v01: [0.33, 5.15, [4.21]],
  v02: [5.46, 13.67, [7.57, 9.81, 11.82]],
  v03: [13.96, 20.19, [16.15, 17.81]],
  v04: [20.55, 27.71, [23.23, 26.48]],
  v05: [27.91, 34.74, [30.64, 33.36]],
  v06: [34.98, 43.27, [37.74, 39.46, 41.67]],
  v07: [43.50, 51.18, [44.52, 45.89, 48.84]],
  v08: [51.42, 55.58, [54.37]],
  v09: [55.85, 64.90, [59.64, 60.94, 64.40]],
  v10: [65.14, 72.60, [67.79, 70.30]],
  v11: [72.83, 82.19, [74.78, 76.57, 78.95]],
  v12: [82.46, 87.99, [84.16, 86.27]],
  v13: [88.23, 95.85, [92.17, 93.27]],
  v14: [96.08, 98.05, []],
};
