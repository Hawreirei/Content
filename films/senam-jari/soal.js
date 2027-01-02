// Senam Jari: atas perkalian, bawah tangannya (angka − 5 = jumlah jari). Semua 25 pasangan 6–10, lalu 10 ulangan ngebut.
// lama = detik per gerakan; kiri/kanan/hasil = kapan tangan dan jawaban muncul (detik sejak soal tampil)
const BABAK = [
  { nama: 'IKUTI', cap: 'Tirukan tangannya!', lama: 2, kiri: .5, kanan: 1, hasil: 1.5, q: [[6, 7], [7, 8], [8, 9], [9, 6], [10, 7]] },
  { nama: 'BARENGAN', cap: 'Dua tangan sekaligus!', lama: 2, kiri: .5, kanan: .5, hasil: 1, q: [[7, 7], [8, 6], [9, 8], [6, 9], [7, 10]] },
  { nama: 'KAMU DULUAN', cap: 'Angkat sebelum muncul!', lama: 2, kiri: 1, kanan: 1, hasil: 1.5, q: [[8, 8], [6, 8], [9, 7], [7, 6], [8, 10]] },
  { nama: 'CEPAT', cap: 'Ganti tiap detik!', lama: 1, kiri: 0, kanan: 0, hasil: .5, q: [[10, 8], [6, 6], [10, 9], [8, 7], [10, 6], [9, 10], [7, 9], [6, 10], [9, 9], [10, 10]] },
  { nama: 'NGEBUT!', cap: 'Ikuti ketukannya!', lama: .5, kiri: 0, kanan: 0, hasil: 0, q: [[6, 9], [9, 6], [7, 8], [8, 7], [6, 8], [9, 7], [8, 6], [7, 9], [9, 8], [6, 7]] },
];
const Q = [], INTRO = []; let _t = 3;
BABAK.forEach((b, r) => { INTRO.push({ r, t: _t, habis: _t + 1 }); _t += 1; b.q.forEach(([a, c], i) => { const akhir = r === 4 && i === b.q.length - 1, lama = b.lama + (akhir ? 1 : 0); Q.push({ r, i, n: Q.length + 1, a, c, x: a - 5, y: c - 5, hasil: a * c, t: _t, kiri: _t + b.kiri, kanan: _t + b.kanan, buka: _t + b.hasil, habis: _t + lama }); _t += lama; }); });
const AKHIR = _t, BALIK = AKHIR + 3.5, SELESAI = AKHIR + 4;
if (typeof module !== 'undefined') module.exports = { BABAK, Q, INTRO, AKHIR, BALIK, SELESAI };
