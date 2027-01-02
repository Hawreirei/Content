// Senam Jari: cara hitung 1×, pemanasan 1×, "Sudah bisa?", lalu senamnya: atas perkalian, bawah tangannya (angka − 5 = jumlah jari).
// lama = detik per gerakan; kiri/kanan/hasil = kapan tangan dan jawaban muncul (detik sejak soal tampil)
const BABAK = [
  { nama: 'AYO IKUTI!', cap: 'Tirukan tangannya!', lama: 2, kiri: .5, kanan: 1, hasil: 1.5, q: [[8, 9], [9, 6], [10, 7], [7, 7]] },
  { nama: 'BARENGAN', cap: 'Dua tangan sekaligus!', lama: 2, kiri: .5, kanan: .5, hasil: 1, q: [[8, 6], [9, 8], [7, 10]] },
  { nama: 'KAMU DULUAN', cap: 'Angkat sebelum muncul!', lama: 2, kiri: 1, kanan: 1, hasil: 1.5, q: [[8, 8], [6, 8], [9, 7]] },
  { nama: 'CEPAT', cap: 'Ganti tiap detik!', lama: 1, kiri: 0, kanan: 0, hasil: .5, q: [[10, 8], [6, 6], [10, 9], [8, 7], [10, 6], [9, 10], [7, 9], [6, 10], [9, 9], [10, 10]] },
  { nama: 'NGEBUT!', cap: 'Ikuti ketukannya!', lama: .5, kiri: 0, kanan: 0, hasil: 0, q: [[6, 9], [7, 6], [8, 10], [9, 7], [7, 8], [8, 6], [6, 8], [7, 9], [9, 6], [6, 7]] },
];
// cara hitung, 8 dtk per soal: hb/hl = mulai menghitung jari berdiri/terlipat (selang db/dl), pul/sat = kartu puluhan/satuan
const TUTOR = [
  { a: 7, c: 8, t: 3, pil: 'BEGINI CARANYA', cap: 'Kurangi lima, angkat!', kiri: .5, kanan: 1, hb: 2, db: .25, pul: 3.5, hl: 4, dl: .25, sat: 5.5, hasil: 6.5 },
  { a: 6, c: 7, t: 11, pil: 'PEMANASAN', cap: 'Coba kamu duluan!', kiri: 1, kanan: 1, hb: 2, db: .25, pul: 3, hl: 4, dl: .125, sat: 5, hasil: 6.5 },
].map((v, n) => ({ ...v, n, r: -1, x: v.a - 5, y: v.c - 5, kiri: v.t + v.kiri, kanan: v.t + v.kanan, hb: v.t + v.hb, pul: v.t + v.pul, hl: v.t + v.hl, sat: v.t + v.sat, buka: v.t + v.hasil, habis: v.t + 8, hasil: v.a * v.c }));
const TANYA = { t: 19, habis: 20 };
const Q = [], INTRO = []; let _t = TANYA.habis;
BABAK.forEach((b, r) => { INTRO.push({ r, t: _t, habis: _t + 1 }); _t += 1; b.q.forEach(([a, c], i) => { const akhir = r === 4 && i === b.q.length - 1, lama = b.lama + (akhir ? 1 : 0); Q.push({ r, i, n: Q.length + 1, a, c, x: a - 5, y: c - 5, hasil: a * c, t: _t, kiri: _t + b.kiri, kanan: _t + b.kanan, buka: _t + b.hasil, habis: _t + lama }); _t += lama; }); });
const AKHIR = _t, BALIK = AKHIR + 3.5, SELESAI = AKHIR + 4;
if (typeof module !== 'undefined') module.exports = { BABAK, TUTOR, TANYA, Q, INTRO, AKHIR, BALIK, SELESAI };
