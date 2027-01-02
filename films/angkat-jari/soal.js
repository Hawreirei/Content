// Soal + jadwal, dipakai bersama oleh film.js (gambar) dan mix.py (musik). 120 bpm: 1 ketuk = 0,5 dtk.
const BABAK = [
  { nama: 'IKUTI', ketuk: 12, q: [[8, 8], [7, 8], [9, 7]] },
  { nama: 'KAMU DULUAN', ketuk: 8, q: [[8, 9], [7, 7], [6, 8], [9, 9]] },
  { nama: 'SENDIRI', ketuk: 8, q: [[9, 6], [8, 7], [6, 6], [6, 7]] },
];
// ketukan tiap kejadian di dalam satu soal, per babak: tangan kiri/kanan, hitung jari berdiri, puluhan, hitung jari terlipat, satuan, hasil
const POLA = [
  { kiri: 2, kanan: 3, hb: 4, pul: 6, hl: 6.5, sat: 8, hasil: 10, dt: .125 },
  { kiri: 3, kanan: 3, hb: 3.25, pul: 4, hl: 4.5, sat: 5, hasil: 6, dt: 0 },
  { kiri: 6, kanan: 6, hb: 6, pul: 6, hl: 6, sat: 6, hasil: 6, dt: 0 },
];
// soal terakhir (6 × 7, yang ditanyakan di pembuka) ditahan 2 dtk lebih lama
const Q = [], INTRO = [];
let _t = 2; BABAK.forEach((b, r) => { INTRO.push({ r, t: _t }); _t += 2;
  b.q.forEach(([a, c], i) => { const p = POLA[r], t = _t, x = a - 5, y = c - 5, o = { r, i, n: Q.length + 1, a, c, x, y, pul: (x + y) * 10, sat: (5 - x) * (5 - y), hasil: a * c, dt: p.dt, t, habis: t + b.ketuk / 2 + (r === 2 && i === 3 ? 2 : 0), T: {} };
    for (const k of ['kiri', 'kanan', 'hb', 'pul', 'hl', 'sat', 'hasil']) o.T[k] = t + p[k] / 2; Q.push(o); _t = o.habis; }); });
const AKHIR = _t, BALIK = AKHIR + 5.5, SELESAI = AKHIR + 6;      // kartu akhir 5,5 dtk, lalu kartu pembuka lagi (loop)
if (typeof module !== 'undefined') module.exports = { BABAK, Q, INTRO, AKHIR, BALIK, SELESAI };
