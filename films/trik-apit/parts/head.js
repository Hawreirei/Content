// HAWREIREI — Trik 2 Detik #4: two numbers around a round one. 47 × 53 = 50² − 3² = 2491. 9:16, one continuous paper world.
// Story: Budi grinds the long multiplication (too slow); Ani: "look at the middle number". 47 and 53 are both 3 from 50 (same distance is the condition).
// Square the middle, subtract the square of the distance: 2500 − 9 = 2491. Again: 98 × 102 = 10000 − 4 = 9996. Trap: 2500 − 3 ✗ (square the distance).
// Why: cut a 3-wide strip off the 53 × 47 rectangle, move it to the bottom → a 50 × 50 square missing a 3 × 3 corner. Budi does it in 2 s.
// Challenge 38 × 42 (= 1596, pinned). Safe space: text inside x 60–1020, y 220–1560, x ≤ 940 below y 1000.
const DUR = 84.5;
window.DUR = DUR;
const T = {   // voiced: beats = audio time (vo/el/align.json) + VO_OFF 0.3
  pull0: 4.6, toBudi: 4.75, l1: 7.3, l2: 8.0, l3: 9.1, l4: 9.8, slow: 10.55, ani: 11.75,
  toR1: 15.5, head: 16.0, line: 16.3, arrows: 18.0, mid: 20.85, syarat: 24.6,
  tA: 31.37, tB: 33.85, fA: 32.44, fB: 34.73, minus: 35.52, res: 37.49, save: 39.72,
  toR2: 41.1, r2head: 41.9, r2line: 42.9, r2mid: 44.95, r2arr: 45.9, r2tiles: 47.0, r2res: 48.44,
  toTrap: 50.5, tp1: 54.57, wrong: 56.21, tp2: 57.11, tp3: 58.24,
  toWhy: 58.85, rect: 59.5, cut: 60.25, move: 65.33, join: 66.71, corner: 69.34, wres: 70.9,
  toBack: 71.3, win: 73.5, toBonus: 74.3, bonus: 74.9, comment: 78.36, cta: 80.0, out: 82.8, end: 84.0,
};
let VO_OFF = 0.3;
const SAY = {
  v01: { s: [1], p: ['47 × 53.', 'Bisa jawab dalam 2 detik?'] },
  v02: { s: [1, 2], p: ['Budi langsung menulis perkalian bersusun.', 'Tujuh kali tiga, 21, simpan dua…', 'Lama sekali!'] },
  v03: { s: [1], p: ['Ani cuma melirik, lalu bilang:', 'lihat dulu angka tengahnya.'] },
  v04: { s: [1, 2], p: ['47 dan 53 sama-sama berjarak 3 dari 50.', '50 ada tepat di tengah.', 'Syaratnya, jaraknya harus sama.'] },
  v05: { s: [1, 2], p: ['Triknya: kuadratkan angka tengahnya,', 'lalu kurangi kuadrat jaraknya.', '50^{2}, 2500. 3^{2}, 9.'] },
  v06: { s: [1], p: ['2500 − 9… 2491!', 'Simpan dulu, biar nggak lupa.'] },
  v07: { s: [1, 2], p: ['Coba lagi. 98 × 102.', 'Tengahnya 100, jaraknya 2.', '10000 − 4: 9996!'] },
  v08: { s: [1, 2], p: ['Tapi hati-hati. Jaraknya harus dikuadratkan.', '2500 − 3? Salah!', 'Kurangnya 9, bukan 3.'] },
  v09: { s: [1, 2, 3], p: ['Kenapa bisa? Potong pita selebar 3', 'dari persegi panjang 47 × 53.', 'Pindahkan ke bawah… jadilah persegi 50 × 50,', 'kurang satu kotak kecil 3 × 3.'] },
  v10: { p: ['Dan sekarang, Budi juga bisa, dalam 2 detik.'] },
  v11: { s: [1], p: ['Sekarang giliranmu. 38 × 42.', 'Tulis angkanya saja di komentar!'] },
  v12: { p: ['Follow untuk trik hitung cepat lainnya!'] },
};
const DRAFT = {
  v01: [.3, 4.9, [2.2]], v02: [5.3, 11.6, [7.8, 10.5]], v03: [12.0, 16.0, [14.0]], v04: [16.4, 26.4, [20.6, 24.4]], v05: [26.8, 37.7, [29.6, 33.0]],
  v06: [38.1, 45.6, [43.4]], v07: [46.0, 57.9, [50.4, 53.4]], v08: [58.3, 66.1, [61.0, 64.0]], v09: [66.5, 79.3, [69.4, 73.0, 77.2]],
  v10: [79.7, 82.5, []], v11: [82.9, 89.5, [87.3]], v12: [89.9, 92.4, []],
};
