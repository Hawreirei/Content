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
uji('gift tiga tingkat, setiap gift menambah poin, pesan kembar tidak dihitung dua kali', () => {
  const k = baru(); const G = (i, c, kode, n) => k.gift(i, i, c, kode, n);
  assert.equal(G('a', 1, 'x'), 50); assert.equal(G('a', 1, 'x'), 0, 'kembar'); assert.equal(G('a', 1, 'y'), 50, 'Mawar kedua tetap dihitung'); assert.equal(G('a', 29, 'y2'), 50);
  assert.equal(G('a', 30, 'z'), 1500); assert.equal(G('a', 98, 'q'), 1500); assert.equal(G('a', 99, 'r'), 5000); assert.equal(G('a', 29999, 's'), 5000); assert.equal(k.papan()[0].poin, 13150);
  assert.equal(G('b', 1, 't', 30), 1500, '30 Mawar beruntun = 30 x 50'); assert.equal(G('b', 30, 't2', 2), 3000); assert.equal(G('c', 0, 'u'), 0);
  const ulang = baru(); assert(ulang.muat(JSON.parse(JSON.stringify(k.simpan())))); assert.equal(ulang.gift('b', 'b', 1, 't', 30), 0, 'kembar setelah dimuat ulang'); assert.equal(ulang.gift('b', 'b', 99, 'w'), 5000);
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
// Menjawab soal yang sedang tampil, 4 detik setelah muncul. Lalu maju ke soal berikutnya.
const jawab = (k, ...o) => { const s = k.soal, r = o.map(([id, ok]) => k.komentar(id, id, '' + (ok ? s.jawab : 99999), s.mulai + 4000)); while (k.soal === s && k.fase === 'soal') { T += 50; k.detak(); } return r; };
uji('power-up: benar 3x beruntun, hanya soal ke-4 yang dobel, lalu 5-6-7 membuka ke-8', () => {
  const k = baru(); k.mulai(); const d = []; for (let i = 1; i <= 13; i++) { assert.equal(k.daftarDobel().length, i % 4 === 0 ? 1 : 0, 'daftar ' + i); d.push(jawab(k, ['a', true])[0]); }
  assert.deepStrictEqual(d.map(r => !!r.dobel), [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0].map(Boolean)); assert.deepStrictEqual(d.slice(2, 5).map(r => r.poin), [95, 190, 97]);
  const b = baru(); b.mulai(); const pola = (x) => [...x].map(c => c === '-' ? (jawab(b), '-') : (r => r.hasil === 'salah' ? 'x' : r.dobel ? 'D' : 'b')(jawab(b, ['p', c === 'b'])[0])).join('');
  assert.equal(pola('bbxbbbb'), 'bbxbbbD', 'salah memutus'); assert.equal(pola('bb-bbbb'), 'bb-bbbD', 'tidak menjawab memutus');
  assert.equal(pola('bbbxbbbb'), 'bbbxbbbD', 'dobel hangus kalau soal ke-4 salah'); assert.equal(pola('bbb-bbbb'), 'bbb-bbbD', 'hangus kalau dilewatkan');
  k.pemain.get('a').sembunyi = true; assert.equal(k.daftarDobel().length, 0);
});
uji('power-up: jawaban telat dan soal yang diulang host tidak merusak hitungan', () => {
  const k = baru(); k.mulai(); jawab(k, ['a', true]); jawab(k, ['a', true]); const s3 = k.soal; maju(k, 11); assert.equal(k.nomor, 4);
  assert.equal(k.komentar('a', 'a', '' + s3.jawab, s3.mulai + 14000).hasil, 'benar'); assert.equal(k.daftarDobel()[0].id, 'a', 'jawaban soal 3 tiba saat soal 4'); 
  k.lewati(); assert.equal(k.nomor, 4); assert.equal(jawab(k, ['a', true])[0].dobel, true);
});
uji('sesi 450 soal: reset sendiri, juara jadi rekor, bonus di antara sesi tidak hilang', () => {
  const k = baru(), apa = []; k.mulai(); const t0 = T, lihat = () => { T += 50; const a = k.detak(); if (a === 'usai' || a === 'sesi') apa.push([a, k.nomor, k.sesi, Math.round((T - t0) / 1000)]); return a; };
  k.follow('a', 'Ana'); let n = 0, akhir; while (lihat() !== 'usai') { if (k.nomor !== n) { n = k.nomor; akhir = k.soal; if (n % 2) k.komentar('b', 'Budi', '' + k.soal.jawab, k.soal.mulai + 3000); } }
  assert.equal(k.fase, 'selesai'); assert.equal(k.komentar('c', 'Citra', '' + akhir.jawab, T + 5000).hasil, 'benar', 'jawaban telat soal 450'); const juara = k.papan(1)[0]; assert.equal(juara.nama, 'Budi'); assert.equal(juara.poin, 22500);
  assert.equal(k.follow('d', 'Dedi'), 500); assert.equal(k.gift('a', 'Ana', 30, 'g1'), 1500); assert.equal(k.papan(1)[0].poin, 22500);
  while (lihat() !== 'sesi'); assert.deepStrictEqual(apa, [['usai', 450, 1, 4950], ['sesi', 1, 2, 4960]]);
  assert.deepStrictEqual(k.papan().map(p => [p.nama, p.poin]), [['Ana', 1500], ['Dedi', 500]]); assert.equal(k.fase, 'soal'); assert.equal(k.follow('a', 'Ana'), 0); assert.equal(k.gift('a', 'Ana', 30, 'g1'), 0);
  assert.deepStrictEqual(k.rekor(), { id: 'b', nama: 'Budi', poin: 22500, sesi: 1 });
});
uji('rekor: hanya naik, bertahan setelah reset dan muat ulang, diberi tahu sekali', () => {
  const k = baru(); assert.equal(k.rekor(), null); k.mulai(); k.gift('a', 'Ana', 99, '1'); assert.equal(k.rekor().poin, 5000); assert.equal(k.cekRekor(), false, 'sesi pertama belum punya rekor lama');
  k.reset(); k.mulai(); k.gift('b', 'Budi', 30, '2'); assert.equal(k.rekor().nama, 'Ana'); assert.equal(k.cekRekor(), false); k.gift('b', 'Budi', 99, '3'); assert.equal(k.rekor().poin, 6500); assert.equal(k.cekRekor(), true); assert.equal(k.cekRekor(), false);
  const m = baru(); m.muat(JSON.parse(JSON.stringify(k.simpan()))); assert.deepStrictEqual([m.rekor().nama, m.sesi, m.cekRekor()], ['Budi', 2, false]); m.pemain.get('b').sembunyi = true; assert.equal(m.rekor().nama, 'Ana');
  m.hapusRekor(); assert.equal(m.rekor(), null);
  const lama = baru(), d = JSON.parse(JSON.stringify(k.simpan())); for (const i of ['sesi', 'rekor', 'pecah', 'titip']) delete d[i]; d.nomor = 700; assert(lama.muat(d)); assert.equal(lama.papan(1)[0].poin, 6500, 'data versi lama tetap terbaca'); lama.mulai(); assert.deepStrictEqual([lama.nomor, lama.sesi, lama.rekor().poin, lama.papan().length], [1, 2, 6500, 0]);
  const t = baru({ soalSesi: 1 }); t.mulai(); while (t.detak() !== 'usai') T += 50; t.follow('z', 'Zed'); const u = baru(); u.muat(JSON.parse(JSON.stringify(t.simpan()))); assert.deepStrictEqual([u.papan(1)[0].nama, u.nomor, u.fase], ['Zed', 0, 'jeda'], 'bonus titipan selamat');
});
uji('nama kasar dan kosong diganti', () => { assert.equal(bersihNama('b4bi', 12345), 'b4bi'); assert.equal(bersihNama('an.jing', 12345), 'Pemain 2345'); assert.equal(bersihNama('', 9), 'Pemain 9'); });
uji('200 penonton palsu, 30 menit: skor sama dengan hitungan terpisah', () => {
  const k = baru(), sim = new Simulasi(200, acak), cek = new Map(), add = (i, n) => cek.set(i, (cek.get(i) || 0) + n), fl = new Set(), dapat = new Set(), urut = new Map(); let ganda = 0;
  // hitungan dobel yang ditulis terpisah dari inti.js: tiga nomor sebelum soal ini benar semua, dan belum dipakai untuk dobel lain
  const dobel = (id, n) => { const u = urut.get(id) || { a: [], m: 0 }; urut.set(id, u); if (n < u.m) return 1; u.m = n; const t = u.a.slice(-3).join(); if (t === [n - 3, n - 2, n - 1].join()) { u.a = []; ganda++; return 2; } u.a.push(n); return 1; };
  let q = [], no = 0, benar = 0, hilang = 0, nyasar = 0; k.mulai(); const akhir = T + 30 * 60e3;
  while (T < akhir) {
    if (k.nomor !== no) { no = k.nomor; const s = k.soal; q.push(...sim.untukSoal(k).map(e => ({ ...e, s }))); q.sort((a, b) => a.t - b.t); }
    while (q.length && q[0].t <= T) { const e = q.shift(), id = e.o.id, s = e.s;
      if (e.jenis === 'komentar') {
        const r = k.komentar(id, e.o.nama, e.teks, e.t);
        if (r.hasil === 'benar') { const l = (e.t - (r.nomor === s.nomor ? s : k.terbuka.find(x => x.nomor === r.nomor)).mulai) / 1000, w = r.nomor === s.nomor ? s.waktu : k.terbuka.find(x => x.nomor === r.nomor).waktu;
          const kunci = id + '/' + r.nomor; assert(!dapat.has(kunci), 'dua kali'); dapat.add(kunci); add(id, dobel(id, r.nomor) * (50 + Math.round(50 * (1 - Math.min(w, Math.max(0, l - 3)) / w)))); if (r.nomor !== s.nomor) nyasar++; }
        if (parseInt(e.teks) === s.jawab) { benar++; if (!(r.hasil === 'benar' && r.nomor === s.nomor)) hilang++; }
      }
      if (e.jenis === 'follow') { k.follow(id, e.o.nama); if (!fl.has(id)) { fl.add(id); add(id, 500); } }
      if (e.jenis === 'gift') { k.gift(id, e.o.nama, e.koin, e.kode, e.jumlah); add(id, (e.koin >= 99 ? 5000 : e.koin >= 30 ? 1500 : 50) * e.jumlah); } }
    k.detak(); T += 50;
  }
  for (const p of k.pemain.values()) assert.equal(p.poin, cek.get(p.id) || 0, p.id);
  const top = k.papan(); assert.equal(top.length, 10); for (let i = 1; i < 10; i++) assert(top[i - 1].poin >= top[i].poin);
  console.log(`    ${k.nomor} soal, ${benar} jawaban benar, ${(100 * hilang / benar).toFixed(1)}% tidak dihitung, ${nyasar} tebakan salah yang kebetulan cocok soal lain, juara ${top[0].poin} poin, ${ganda} kali dobel`); assert(ganda > 500);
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
  assert.equal(b('WebcastGiftMessage', { ...mawar, repeatCount: 2, repeatEnd: 0 }), null); assert.equal(b('WebcastGiftMessage', { ...mawar, repeatCount: 3, repeatEnd: 1 }).jumlah, 3);
  assert.equal(b('WebcastGiftMessage', { giftId: 1, giftDetails: { giftType: 2, diamondCount: 99 }, repeatCount: 1 }).koin, 99);
  assert.equal(baca({ type: 'roomInfo', data: {} }, kini), null); assert.equal(baca(null, kini), null);
});
uji('delay siaran diperkirakan dari jawaban', () => {
  for (const d of [3, 6, 10]) { const k = baru(), q = []; k.mulai(); let n = 0; for (let i = 0; i < 4000; i++) { if (k.nomor !== n) { n = k.nomor; for (let j = 0; j < 8; j++) q.push([T + (d + acak() * 2 + 2.3 + acak() * 2) * 1000, j, k.soal.jawab]); q.sort((a, b) => a[0] - b[0]); } while (q.length && q[0][0] <= T) { const e = q.shift(); k.komentar(e[1], 'x', '' + e[2], e[0]); } k.detak(); T += 50; }
    const p = k.perkiraanDelay(); assert(Math.abs(p - d) <= 1, `${d} terbaca ${p}`); }
});
