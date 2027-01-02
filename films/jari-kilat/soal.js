// Jari Kilat: 5 babak × 5 perkalian, 2 dtk per soal. Pilihan = [jumlah jari, angka, tangan?]; 0 = kepal; tangan 'KI'/'KA' hanya di babak 4.
const BABAK = [
  { nama: '1 ATAU 2?', cap: 'Hitung, lalu angkat jarimu!', contoh: [[1, '?'], [2, '?']], q: [
    [5, 6, [[1, 30], [2, 36]]], [4, 8, [[1, 36], [2, 32]]], [7, 8, [[1, 54], [2, 56]]], [3, 9, [[1, 27], [2, 24]]], [5, 7, [[1, 30], [2, 35]]]] },
  { nama: 'DITUKAR!', cap: 'Awas, letaknya ditukar!', contoh: [[2, '?'], [1, '?']], q: [
    [6, 6, [[2, 36], [1, 32]]], [8, 9, [[2, 81], [1, 72]]], [7, 7, [[2, 49], [1, 48]]], [4, 6, [[2, 28], [1, 24]]], [9, 5, [[2, 54], [1, 45]]]] },
  { nama: '1, 2, 3!', cap: 'Sekarang tiga pilihan!', contoh: [[1, '?'], [2, '?'], [3, '?']], q: [
    [8, 8, [[1, 56], [2, 64], [3, 72]]], [6, 9, [[1, 45], [2, 63], [3, 54]]], [3, 7, [[1, 21], [2, 24], [3, 18]]], [9, 9, [[1, 72], [2, 90], [3, 81]]], [7, 4, [[1, 28], [2, 24], [3, 32]]]] },
  { nama: 'TANGAN MANA?', cap: 'Lihat kanan atau kirinya!', contoh: [[1, '?', 'KI'], [1, '?', 'KA']], q: [
    [5, 8, [[1, 45, 'KA'], [2, 40, 'KI']]], [9, 7, [[3, 63, 'KI'], [1, 56, 'KA']]], [6, 8, [[2, 48, 'KA'], [1, 42, 'KI']]], [12, 3, [[4, 32, 'KI'], [3, 36, 'KA']]], [11, 6, [[4, 66, 'KA'], [2, 60, 'KI']]]] },
  { nama: 'ACAK!', cap: 'Jumlah jarinya acak!', contoh: [[5, '?'], [0, '?'], [3, '?']], q: [
    [3, 8, [[4, 24], [1, 27], [3, 21]]], [12, 4, [[2, 44], [5, 48], [1, 42]]], [9, 4, [[0, 36], [3, 32], [2, 40]]], [15, 3, [[5, 35], [1, 50], [3, 45]]], [6, 7, [[2, 48], [5, 42], [0, 49]]]] },
];
const Q = [], INTRO = []; let _t = 3;
BABAK.forEach((b, r) => { INTRO.push({ r, t: _t }); _t += 1; b.q.forEach(([a, c, o], i) => { Q.push({ r, i, n: Q.length + 1, a, c, o, hasil: a * c, benar: o.findIndex(v => v[1] === a * c), t: _t, buka: _t + 1.5, habis: _t + 2 }); _t += 2; }); });
const AKHIR = _t, BALIK = AKHIR + 3.5, SELESAI = AKHIR + 4;
if (typeof module !== 'undefined') module.exports = { BABAK, Q, INTRO, AKHIR, BALIK, SELESAI };
