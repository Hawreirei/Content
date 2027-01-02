// node uji/uji.js
const assert = require('assert'), { Kuis, Simulasi, bacaJawaban, bersihNama, buatSoal } = require('../app/inti.js');
let s = 7; const acak = () => (s = (s * 16807) % 2147483647) / 2147483647;
const uji = (n, f) => { f(); console.log('ok  ' + n); };
let T = 1e6; const jam = () => T, baru = a => { T = 1e6; return new Kuis(a, jam, acak); };
const maju = (k, d) => { const e = T + d * 1000; while (T < e) { T += 50; k.detak(); } };

uji('membaca jawaban dari komentar', () => {
  for (const [t, n] of [['12', 12], [' 12 kak!', 12], ['=12', 12], ['jawabannya 12', 12], ['１２', 12], ['7+5=12', 12], ['-4', -4], ['12.', 12], ['12 13', null], ['halo', null], ['1.200', null], ['', null], [null, null]]) assert.strictEqual(bacaJawaban(t), n, t);
});
uji('kunci 300.000 soal benar, bulat, tidak negatif', () => {
  for (let i = 0; i < 3e5; i++) { const q = buatSoal(['tambah', 'kurang', 'kali', 'bagi', 'campuran'][i % 5], ['mudah', 'sedang', 'sulit'][i % 3], acak);
    const v = eval(q.teks.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')); assert(v === q.jawab && Number.isInteger(v) && v >= 0, q.teks); }
});
uji('4 soal biasa 5 detik lalu 1 campuran 15 detik', () => {
  const k = baru(); k.mulai(); const w = [];
  for (let i = 0; i < 10; i++) { w.push(k.soal.waktu); k.lewati === 0; k.nilai(); k.soalBaru(); }
  assert.deepStrictEqual(w, [5, 5, 5, 5, 15, 5, 5, 5, 5, 15]);
});
uji('urutan fase dan lamanya: 5 + 7 + 4 detik', () => {
  const k = baru(); k.mulai(); maju(k, 4.9); assert.equal(k.fase, 'soal'); maju(k, .2); assert.equal(k.fase, 'hitung');
  maju(k, 6.8); assert.equal(k.fase, 'hitung'); maju(k, .2); assert.equal(k.fase, 'buka'); maju(k, 4); assert.equal(k.fase, 'soal'); assert.equal(k.nomor, 2);
});
uji('poin benar dan cepat, batas telat, satu kesempatan', () => {
  const k = baru(); k.mulai(); const t0 = T, j = k.soal.jawab;
  assert.equal(k.komentar('z', 'Z', '' + j, t0 + 1000), 'soal lama');
  assert.equal(k.komentar('a', 'A', '' + j, t0 + 3000), 'diterima');
  assert.equal(k.komentar('b', 'B', '' + j, t0 + 5500), 'diterima');
  assert.equal(k.komentar('c', 'C', '' + j, t0 + 12000), 'diterima');
  assert.equal(k.komentar('d', 'D', '' + j, t0 + 12001), 'telat');
  assert.equal(k.komentar('e', 'E', '' + (j + 1), t0 + 4000), 'diterima');
  assert.equal(k.komentar('e', 'E', '' + j, t0 + 4100), 'sudah jawab');
  assert.equal(k.komentar('f', 'F', 'halo', t0 + 4100), 'bukan angka');
  assert.equal(k.papan().length, 0, 'papan tidak bocor sebelum kunci dibuka');
  k.nilai(); assert.deepStrictEqual(k.papan().map(p => [p.id, p.poin]), [['a', 100], ['b', 75], ['c', 50]]);
  assert.equal(k.hasil.tercepat.id, 'a'); assert.equal(k.komentar('g', 'G', '' + j), 'tutup');
});
uji('follow sekali selamanya, juga setelah reset', () => {
  const k = baru(); assert.equal(k.follow(1, 'A'), 50); assert.equal(k.follow('1', 'A'), 0); k.reset(); assert.equal(k.follow(1, 'A'), 0);
  k.atur.pakaiFollow = false; assert.equal(k.follow(2, 'B'), 0);
});
uji('gift maksimal 100 per orang, pesan kembar tidak dihitung dua kali', () => {
  const k = baru(); assert.equal(k.gift(1, 'A', 3, 'x'), 30); assert.equal(k.gift(1, 'A', 3, 'x'), 0); assert.equal(k.gift(1, 'A', 500, 'y'), 70); assert.equal(k.gift(1, 'A', 5, 'z'), 0); assert.equal(k.papan()[0].poin, 100);
});
uji('poin sama: yang lebih banyak benar di atas, lalu yang lebih dulu', () => {
  const k = baru(); k.follow('x', 'X'); k.follow('w', 'W'); const p = k.ambil('y', 'Y'); p.benar = 1; k.tambah(p, 50);
  assert.deepStrictEqual(k.papan().map(p => p.id), ['y', 'x', 'w']);
});
uji('jeda, sembunyikan, simpan dan muat', () => {
  const k = baru(); k.mulai(); k.follow('x', 'X'); k.follow('q', 'Q'); k.jeda(); assert.equal(k.fase, 'jeda'); maju(k, 60); assert.equal(k.fase, 'jeda');
  const b = baru(); assert(b.muat(JSON.parse(JSON.stringify(k.simpan())))); assert.equal(b.papan().length, 2); assert.equal(b.fase, 'jeda'); assert.equal(b.follow('x', 'X'), 0);
  b.pemain.get('x').sembunyi = true; assert.deepStrictEqual(b.papan().map(p => p.id), ['q']); b.mulai(); assert.equal(b.nomor, 1);
});
uji('nama kasar dan kosong diganti', () => { assert.equal(bersihNama('b4bi', 12345), 'b4bi'); assert.equal(bersihNama('an.jing', 12345), 'Pemain 2345'); assert.equal(bersihNama('', 9), 'Pemain 9'); });
uji('200 penonton palsu, 30 menit: skor sama dengan hitungan terpisah', () => {
  const k = baru(), sim = new Simulasi(200, acak), cek = new Map(), add = (i, n) => cek.set(i, (cek.get(i) || 0) + n), fl = new Set(), gf = new Map();
  let q = [], no = 0, soal = 0, masuk = 0, benar = 0, tepat = 0, terima = 0, J = new Map(); k.mulai(); const akhir = T + 30 * 60e3;
  while (T < akhir) {
    if (k.nomor !== no) { no = k.nomor; soal++; q.push(...sim.untukSoal(k)); q.sort((a, b) => a.t - b.t); J = new Map(); }
    while (q.length && q[0].t <= T) { const e = q.shift(), id = e.o.id;
      if (e.jenis === 'komentar') { masuk++; const r = k.komentar(id, e.o.nama, e.teks, e.t); if (r === 'diterima') { terima++; const l = (e.t - k.mulaiSoal) / 1000; if (parseInt(e.teks) === k.soal.jawab) J.set(id, 50 + Math.round(50 * (1 - Math.min(k.soal.waktu, Math.max(0, l - 3)) / k.soal.waktu))); } }
      if (e.jenis === 'follow') { k.follow(id, e.o.nama); if (!fl.has(id)) { fl.add(id); add(id, 50); } }
      if (e.jenis === 'gift') { k.gift(id, e.o.nama, e.koin, e.kode); const g = gf.get(id) || 0, n = Math.min(100 - g, e.koin * 10); gf.set(id, g + n); add(id, n); } }
    const f = k.fase; k.detak(); if (f === 'hitung' && k.fase === 'buka') { for (const [i, n] of J) add(i, n), benar++; }
    T += 50;
  }
  for (const p of k.pemain.values()) assert.equal(p.poin, cek.get(p.id) || 0, p.id);
  const top = k.papan(); assert.equal(top.length, 10); for (let i = 1; i < 10; i++) assert(top[i - 1].poin >= top[i].poin);
  console.log(`    ${soal} soal, ${masuk} komentar, ${terima} diterima (${(100 * terima / masuk).toFixed(0)}%), ${benar} benar, juara ${top[0].poin} poin`);
});
