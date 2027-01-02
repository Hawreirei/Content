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
uji('4 soal biasa 10 detik lalu 1 campuran 15 detik, langsung berganti', () => {
  const k = baru(); k.mulai(); const t0 = T, ganti = []; let n = 1;
  while (ganti.length < 9) { T += 50; k.detak(); if (k.nomor !== n) { n = k.nomor; ganti.push((T - t0) / 1000); } }
  assert.deepStrictEqual(ganti, [10, 20, 30, 40, 55, 65, 75, 85, 95]);
});
uji('poin langsung masuk, satu kesempatan, batas telat', () => {
  const k = baru(); k.mulai(); const t0 = T, q = k.soal, j = '' + q.jawab, K = (i, x, d) => k.komentar(i, i, x, t0 + d);
  assert.equal(K('z', j, 1000).hasil, 'tutup');
  assert.deepStrictEqual(K('a', j, 3000), { hasil: 'benar', nomor: 1, poin: 100 });
  assert.equal(k.papan()[0].poin, 100, 'papan langsung berubah');
  assert.equal(K('b', j, 8000).poin, 75);
  assert.equal(K('e', '' + (q.jawab + 1), 4500).hasil, 'salah'); assert.equal(K('e', j, 4600).hasil, 'sudah jawab');
  assert.equal(K('f', 'halo', 4500).hasil, 'bukan angka'); assert.equal(K('a', j, 4700).hasil, 'sudah jawab');
  maju(k, 10.1); assert.equal(k.nomor, 2);
  assert.deepStrictEqual(K('c', j, 17000), { hasil: 'benar', nomor: 1, poin: 50 }, 'jawaban telat masuk ke soal lama');
  assert.equal(K('a', '' + k.soal.jawab, 14000).nomor, 2, 'soal baru tetap bisa dijawab'); assert.equal(k.hasil, null, 'kunci belum tampil selama jawaban masih diterima');
  maju(k, 8); assert.equal(k.hasil.nomor, 1); assert.equal(k.hasil.benar, 3); assert.equal(k.hasil.tercepat.id, 'a'); assert.notEqual(K('d', j, 18001).nomor, 1);
});
uji('soal yang terbuka bersamaan tidak pernah punya kunci sama', () => {
  for (const tingkat of ['mudah', 'sedang', 'sulit']) { const k = baru({ tingkat, delay: 8 }); k.mulai(); for (let i = 0; i < 20000; i++) { T += 500; k.detak(); const a = k.terbuka.map(q => q.jawab); assert.equal(new Set(a).size, a.length, tingkat + a); } }
});
uji('lewati membatalkan soal, akhiri tetap menerima jawaban telat', () => {
  const k = baru(); k.mulai(); k.lewati(); assert.equal(k.nomor, 1); assert.equal(k.terbuka.length, 1); const j = k.soal.jawab; k.akhiri(); assert.equal(k.komentar('a', 'A', '' + j, T + 5000).hasil, 'benar'); maju(k, 60); assert.equal(k.fase, 'selesai');
});
uji('follow sekali selamanya, juga setelah reset', () => {
  const k = baru(); assert.equal(k.follow(1, 'A'), 500); assert.equal(k.follow('1', 'A'), 0); k.reset(); assert.equal(k.follow(1, 'A'), 0);
  k.atur.pakaiFollow = false; assert.equal(k.follow(2, 'B'), 0);
});
uji('gift tiga tingkat, tiap tingkat sekali per orang, pesan kembar tidak dihitung dua kali', () => {
  const k = baru(); const G = (i, c, kode) => k.gift(i, i, c, kode);
  assert.equal(G('a', 1, 'x'), 100); assert.equal(G('a', 1, 'x'), 0, 'kembar'); assert.equal(G('a', 29, 'y'), 0, 'tingkat sama'); assert.equal(G('a', 30, 'z'), 500); assert.equal(G('a', 98, 'q'), 0); assert.equal(G('a', 99, 'r'), 1000); assert.equal(G('a', 29999, 's'), 0);
  assert.equal(k.papan()[0].poin, 1600); assert.equal(G('b', 5000, 't'), 1000); assert.equal(G('c', 0, 'u'), 0);
  const lama = baru(), d = JSON.parse(JSON.stringify(k.simpan())); d.pemain.forEach(p => delete p.dapatGift); assert(lama.muat(d)); assert.equal(lama.gift('b', 'b', 1, 'v'), 100, 'simpanan versi lama tetap jalan');
  const ulang = baru(); ulang.muat(JSON.parse(JSON.stringify(k.simpan()))); assert.equal(ulang.gift('b', 'b', 99, 'w'), 0, 'tetap sekali setelah dimuat ulang');
});
uji('poin sama: yang lebih banyak benar di atas, lalu yang lebih dulu', () => {
  const k = baru(); k.follow('x', 'X'); k.follow('w', 'W'); const p = k.ambil('y', 'Y'); p.benar = 1; k.tambah(p, 500);
  assert.deepStrictEqual(k.papan().map(p => p.id), ['y', 'x', 'w']);
});
uji('jeda, sembunyikan, simpan dan muat', () => {
  const k = baru(); k.mulai(); k.follow('x', 'X'); k.follow('q', 'Q'); k.jeda(); assert.equal(k.fase, 'jeda'); maju(k, 60); assert.equal(k.fase, 'jeda');
  const d = JSON.parse(JSON.stringify(k.simpan())); d.atur.toleransi = 4; d.atur.delay = 6; const b = baru(); assert(b.muat(d)); assert.deepStrictEqual([b.atur.toleransi, b.atur.delay], [5, 6]); assert.equal(b.papan().length, 2); assert.equal(b.fase, 'jeda'); assert.equal(b.follow('x', 'X'), 0);
  b.pemain.get('x').sembunyi = true; assert.deepStrictEqual(b.papan().map(p => p.id), ['q']); b.mulai(); assert.equal(b.nomor, 2);
});
uji('nama kasar dan kosong diganti', () => { assert.equal(bersihNama('b4bi', 12345), 'b4bi'); assert.equal(bersihNama('an.jing', 12345), 'Pemain 2345'); assert.equal(bersihNama('', 9), 'Pemain 9'); });
uji('200 penonton palsu, 30 menit: skor sama dengan hitungan terpisah', () => {
  const k = baru(), sim = new Simulasi(200, acak), cek = new Map(), add = (i, n) => cek.set(i, (cek.get(i) || 0) + n), fl = new Set(), gf = new Map(), dapat = new Set();
  let q = [], no = 0, benar = 0, hilang = 0, nyasar = 0; k.mulai(); const akhir = T + 30 * 60e3;
  while (T < akhir) {
    if (k.nomor !== no) { no = k.nomor; const s = k.soal; q.push(...sim.untukSoal(k).map(e => ({ ...e, s }))); q.sort((a, b) => a.t - b.t); }
    while (q.length && q[0].t <= T) { const e = q.shift(), id = e.o.id, s = e.s;
      if (e.jenis === 'komentar') {
        const r = k.komentar(id, e.o.nama, e.teks, e.t);
        if (r.hasil === 'benar') { const l = (e.t - (r.nomor === s.nomor ? s : k.terbuka.find(x => x.nomor === r.nomor)).mulai) / 1000, w = r.nomor === s.nomor ? s.waktu : k.terbuka.find(x => x.nomor === r.nomor).waktu;
          const kunci = id + '/' + r.nomor; assert(!dapat.has(kunci), 'dua kali'); dapat.add(kunci); add(id, 50 + Math.round(50 * (1 - Math.min(w, Math.max(0, l - 3)) / w))); if (r.nomor !== s.nomor) nyasar++; }
        if (parseInt(e.teks) === s.jawab) { benar++; if (!(r.hasil === 'benar' && r.nomor === s.nomor)) hilang++; }
      }
      if (e.jenis === 'follow') { k.follow(id, e.o.nama); if (!fl.has(id)) { fl.add(id); add(id, 500); } }
      if (e.jenis === 'gift') { k.gift(id, e.o.nama, e.koin, e.kode); const g = gf.get(id) || {}, t = e.koin >= 99 ? 1000 : e.koin >= 30 ? 500 : 100; if (!g[t]) add(id, t); g[t] = 1; gf.set(id, g); } }
    k.detak(); T += 50;
  }
  for (const p of k.pemain.values()) assert.equal(p.poin, cek.get(p.id) || 0, p.id);
  const top = k.papan(); assert.equal(top.length, 10); for (let i = 1; i < 10; i++) assert(top[i - 1].poin >= top[i].poin);
  console.log(`    ${k.nomor} soal, ${benar} jawaban benar, ${(100 * hilang / benar).toFixed(1)}% tidak dihitung, ${nyasar} tebakan salah yang kebetulan cocok soal lain, juara ${top[0].poin} poin`);
  assert(hilang / benar < .02);
});

const { baca } = require('../app/tiktok.js');
uji('pesan TikTok (skema v2 dan v3) dibaca benar', () => {
  const kini = 1.8e12, u = { userId: '77', uniqueId: 'budi_r', nickname: 'Budi' }, c = { msgId: '5', createTime: String(kini - 900) }, b = (type, d, h) => baca({ type, data: { user: u, common: c, ...d } }, kini, h);
  assert.deepStrictEqual(b('WebcastChatMessage', { comment: '12' }), { id: '77', nama: 'Budi', t: kini, kode: '5', jenis: 'komentar', teks: '12' });
  assert.equal(baca({ type: 'WebcastChatMessage', data: { user: { id: '8', displayId: 'x', nickname: '' }, content: '9' } }, kini).teks, '9');
  assert.equal(b('WebcastChatMessage', { comment: '12' }, 'Budi_R'), null, 'komentar host diabaikan');
  assert.equal(b('WebcastChatMessage', { comment: '12', common: { msgId: '1', createTime: String(kini / 1000 - 300) } }), null, 'riwayat lama');
  assert.equal(b('WebcastSocialMessage', { common: { ...c, displayText: { displayType: 'pm_main_follow_message_viewer_2' } } }).jenis, 'follow');
  assert.equal(b('WebcastSocialMessage', { common: { ...c, displayText: { displayType: 'pm_mt_guidance_share' } }, action: '3' }), null);
  const mawar = { giftId: 5655, groupId: '99', giftDetails: { giftType: 1, diamondCount: 1 } };
  assert.equal(b('WebcastGiftMessage', { ...mawar, repeatCount: 2, repeatEnd: 0 }), null); assert.equal(b('WebcastGiftMessage', { ...mawar, repeatCount: 3, repeatEnd: 1 }).koin, 3);
  assert.equal(b('WebcastGiftMessage', { giftId: 1, giftDetails: { giftType: 2, diamondCount: 99 }, repeatCount: 1 }).koin, 99);
  assert.equal(baca({ type: 'roomInfo', data: {} }, kini), null); assert.equal(baca(null, kini), null);
});
uji('delay siaran diperkirakan dari jawaban', () => {
  for (const d of [3, 6, 10]) { const k = baru(), q = []; k.mulai(); let n = 0; for (let i = 0; i < 4000; i++) { if (k.nomor !== n) { n = k.nomor; for (let j = 0; j < 8; j++) q.push([T + (d + acak() * 2 + 2.3 + acak() * 2) * 1000, j, k.soal.jawab]); q.sort((a, b) => a[0] - b[0]); } while (q.length && q[0][0] <= T) { const e = q.shift(); k.komentar(e[1], 'x', '' + e[2], e[0]); } k.detak(); T += 50; }
    const p = k.perkiraanDelay(); assert(Math.abs(p - d) <= 1, `${d} terbaca ${p}`); }
});
