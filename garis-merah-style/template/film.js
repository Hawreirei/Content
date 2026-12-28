// Contoh gaya Garis Merah untuk SOAL: "Pukul 3.15, berapa sudut antara kedua jarumnya?" 24 fps, 120 BPM (1 ketuk = ,5 dtk = 12 frame).
// Semua waktu ada di T; mix.py dan vo/susun.py membaca T dan DUR dari berkas ini. Film baru: tulis ulang T, adegan, dan FILM; gaya.js + objects.js biarkan.
const DUR = 49.5;
const T = { // dikunci ke narasi kreator (vo/susun.py): tulisan muncul di kata yang sama
  q: [0, 2, 2.75, 3.375], cari: 3.375, lingkar: 4.5, iris: 5.5,  // SOAL      Pukul 3.15. / Berapa sudut / antara kedua / jarumnya?
  nol: 6, bukan: 8,                                          // JEBAKAN   Nol derajat, kan? / Bukan.
  panjang: 9.5, tepat: 10.5, pendek: 12.5, jalan: 13.875,    // KUNCI     Jarum panjang / tepat di tiga. / Jarum pendek / sudah jalan.
  l1: [15.5, 16, 17, 18.25, 19.5],                           // LANGKAH 1 Jarak / antarangka: / 360 / dibagi dua belas, / tiga puluh derajat.
  l2: [21.5, 23, 24.5],                                      // LANGKAH 2 Lima belas menit / (gambar) / itu seperempat jam.
  l3: [26.5, 27.25, 28.125, 29.5],                           // LANGKAH 3 Berarti... / seperempat / dari tiga puluh / (30 : 4 = ?)
  jawab: [31.5, 32, 32.375, 32.75],                          // JAWABAN   Tujuh / koma / lima / derajat.
  cek: 35.5, busur: [36, 36.75], rumus: 38,                  // CEK       (hening, tanpa suara)
  giliran: 40.5, kapan: [41.5, 42.5, 43.25, 44.5], tulis: 46, // TANTANGAN Giliranmu. / Kapan saja / sudut antara / kedua jarumnya / nol derajat? / Jawab di komentar.
  keluar: 47.9, pulang: 48, soal: 48.4,                      // LOOP      jam berjalan dari 12.00 ke 3.15, pertanyaannya kembali
};
const JAM = [540, 1130, 265], M0 = 195;                      // jam di papan soal; 3.15 = 195 menit
let S0;                                                      // ukuran huruf papan soal, diisi FILM.siap

// ---------- soal. papan() = frame pertama DAN frame terakhir
const SOAL = ['pukul ', 'berapa sudut', 'antara kedua', 'jarumnya?'], barisY = i => 280 + i * S0 * 1.06;
function papan(t, menit, tk, kc = 1) { // tk = waktu muncul tiap baris
  fill(C.paper, t); const [x, y, r] = JAM; jamBesar(g, x, y, r * denyut(t), menit);
  SOAL.forEach((s, i) => { kata(s, 80, barisY(i), S0, C.ink, t, tk[i]); if (!i) { kata('3.15', 80 + wid(s, S0), barisY(0), S0, C.red, t, tk[0]); kata(',', 80 + wid(s + '3.15', S0), barisY(0), S0, C.ink, t, tk[0]); } });
  label(g, 'yang dicari: sudut terkecilnya', 540, 1460, 66, kc, C.red);
}
function sSoal(t, f) {
  if (f === 0) return papan(t, M0, [-1, -1, -1, -1]);
  const S = 860 / wid('3.15', 100) * 100, [x, y, r] = JAM;
  if (f < 3) { fill(f === 1 ? C.red : C.yellow, t); return f === 1 ? text('3.15', 540, 1500, S * .98, C.ink, { align: 'center', sy: 2.9 }) : text('3.15', 540, 1010, S, C.ink, { align: 'center' }); }
  const putar = smooth(prog(t, .2, 1.05)), m = M0 * putar;
  if (t < T.q[1]) { fill(C.paper, t); jamBesar(g, x, y, r * denyut(t, .03), m); text('pukul', 86, 330, 150, C.ink); text('3.15', 70, 330 + S * .86, S, C.red); return; }
  papan(t, M0, [-1, T.q[1], T.q[2], T.q[3]], prog(t, T.cari, .2));
  const [kx, ky] = kutub(x, y, r * .5, 93), k = prog(t, T.lingkar, .4); if (k > 0) pl(g, loopy(kx, ky, 165, 78, 3, 11 + (f >> 2) % 2, .06), k, C.red, 10);
  if (t >= T.iris) tutup(kx, ky, prog(t, T.iris, .46));
}
// ---------- jebakan
function sTebak(t, f) {
  const salah = t >= T.bukan; fill(kilat(f, T.bukan, C.red, C.ink), t); if (salah && t < T.bukan + .5) burst(540, 1330, 560 + 500 * outExpo(prog(t, T.bukan, .4)), 700 + 620 * outExpo(prog(t, T.bukan, .4)), 17, C.red, 14 * (1 - prog(t, T.bukan, .4)), 5);
  kepala(salah ? 'kaget' : 'mikir', t, salah ? T.bukan : T.nol);
  rumus([['0°', C.cream, T.nol], [salah ? '' : '?', C.cream, T.nol + .12]], 80, 480, 380, t); if (salah) silang(70, 215, wid('0°', 380) + 10, 270, prog(t, T.bukan, .14));
  if (!salah) label(g, 'kelihatannya menumpuk', 440, 645, 84, prog(t, T.nol, .12), C.red); else ketik('bukan.', 80, 700, 190, C.cream, t - T.bukan - .05, f);
}
// ---------- kunci: jarum pendek ikut jalan
function sKunci(t, f) {
  const dua = t >= T.pendek, x = 540, y = 680, r = 400 * (dua ? 1 : denyut(t)); fill(kilat(f, T.panjang, C.red, kilat(f, T.pendek, C.red, dua ? C.yellow : C.paper)), t);
  if (!dua) { // 15 detak: 3.00 -> 3.15
    const n = Math.floor(15 * prog(t, T.panjang + .2, 1.25) + 1e-6), b = prog(t, T.tepat + .75, .3); jamBesar(g, x, y, r, 180 + n);
    if (b > 0) { pl(g, [[x, y], kutub(x, y, r * .8, 90)], b, C.red, 17); burst(...kutub(x, y, r * .69, 90), 62, 62 + 60 * b, 9, C.red, 9 * (1 - b * .6), 4); }
    return baris([['jarum panjang', C.ink, T.panjang], ['tepat di 3.', C.ink, T.tepat]], 80, 1245, 128, t);
  }
  const m = 180 + 15 * smooth(prog(t, T.jalan - .5, 1.2)), k = smooth(prog(t, T.pendek, .45)), [fx, fy] = kutub(x, y, r * .5, 94); g.save(); cam(lerp(1, 2.7, k) * denyut(t, .012) * (1 + .012 * (t - T.pendek)), lerp(x, fx, k), lerp(y, fy, k), lerp(x, 500, k), lerp(y, 640, k));
  const a = m * .5; jamBesar(g, x, y, r, m, { lw: .55, rp: .60, isi: () => { if (a > 90.2) juring(g, x, y, r * .60, 90, a, C.red); } });
  if (a > 90.2) pl(g, busur(x, y, r * .60, 90, a), 1, C.red, 6); label(g, '?', x + r * .655, y + r * .165, 52, prog(t, T.jalan + .6, .2), C.red); g.restore();
  g.fillStyle = C.yellow; g.fillRect(0, 1105, W, H); pl(g, [[-20, 1105], [W + 20, 1099]], 1, C.ink, 9); baris([['jarum pendek', C.ink, T.pendek], ['sudah jalan.', C.ink, T.jalan]], 80, 1245, 128, t);
}
// ---------- tiga langkah: jari = nomor langkah, lalu gambar + rumus
function jariKata(n, t, f, t0, rows) { fill(kilat(f, t0, C.red, C.ink), t); tangan(n, t - t0); const S = Math.min(150, ...rows.map(([s]) => 860 / wid(s, 100) * 100)); rows.forEach(([s, a], i) => { if (t >= a - 1e-6) text(s, 80, 310 + i * S * 1.1, S, C.cream); }); }
function sL1(t, f) { // 360 : 12 = 30
  const [a0, a1, a2, a3, a4] = T.l1; if (t < a2) return jariKata(1, t, f, a0, [['jarak', a0], ['antarangka', a1]]);
  fill(kilat(f, a2, C.yellow, C.paper), t); const x = 540, y = 640, r = 375 * denyut(t), k = prog(t, a2 + .05, .9), n = prog(t, a3, .75) * 12, h = outBack(prog(t, a4, .3));
  jamBesar(g, x, y, r, 0, { jarum: false, angka: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], isi: () => { if (t >= a4) juring(g, x, y, r * .82 * h, 90, 120, C.yellow); } });
  pl(g, busur(x, y, r, 0, 360, 90), k, C.red, 17); for (let i = 0; i < 12; i++) pl(g, [[x, y], kutub(x, y, r * .55, (i + 3) * 30)], n - i, C.red, 8);
  if (t >= a4) { pl(g, busur(x, y, r * .36, 90, 120), prog(t, a4, .3), C.red, 12); }
  rumus([['360°', C.ink, a2], [' ÷ 12', C.ink, a3]], 80, 1230, 160, t); rumus([['= ', C.ink, a4], ['30°', C.red, a4]], 80, 1400, 160, t);
}
const BAJI = [140, 470, 700];                                // juring 3 -> 4 diperbesar
function baji(t, k, isi, garis, bagi, pos = BAJI) { const [x, y] = pos, r = pos[2] * denyut(t, .014); juring(g, x, y, r, 90, 120, isi); if (k > 0) juring(g, x, y, r, 90, 90 + 7.5 * k, C.red);
  for (let i = 1; i < 4; i++) pl(g, [[x, y], kutub(x, y, r, 90 + 7.5 * i)], bagi * 3 - i + 1, C.ink, 6, [20, 15]); pl(g, [kutub(x, y, r, 90), [x, y], kutub(x, y, r, 120)], 1, garis, 13); pl(g, busur(x, y, r, 90, 120), 1, garis, 13);
  if (pos === BAJI) [['3', 90], ['4', 120]].forEach(([s, d]) => { const [a, b] = kutub(x, y, r + 78, d); text(s, a, b + 38, 110, garis, { align: 'center' }); }); }
function sL2(t, f) { // 15 menit = 1/4 jam
  const [a0, a1, a2] = T.l2; if (t < a1) return jariKata(2, t, f, a0, [['15 menit', a0]]);
  fill(kilat(f, a1, C.red, C.yellow), t); const z = smooth(prog(t, a1, .5)), k = smooth(prog(t, a1 + .6, .8)), pos = z < 1 ? [540, 640, 375 * .82].map((v, i) => lerp(v, BAJI[i], z)) : BAJI, [x, y] = pos, r = pos[2] * denyut(t, .014);
  if (z < 1) { g.save(); g.globalAlpha = 1 - z; jamBesar(g, x, y, r / .82, 0, { jarum: false, angka: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }); g.restore(); }   // kamera melesat dari jam ke juring 3-4: gambarnya tetap gambar yang sama
  baji(t, k, C.cream, C.ink, prog(t, a1 + .4, .4), pos); pl(g, [[x, y], kutub(x, y, r * .86, 90 + 7.5 * k)], 1, C.ink, 20);
  label(g, '3 ke 4 = satu jam', 385, 885, 80, prog(t, a1 + .5, .2), C.ink);
  rumus([['15 menit', C.ink, a1 + .4]], 80, 1130, 160, t); const w = rumus([['= ', C.ink, a2]], 80, 1360, 160, t), q = pecahan('1', '4', 80 + w, 1360, 200, C.ink, prog(t, a2, .2)); kata('jam', 80 + w + q + 34, 1360, 160, C.ink, t, a2);
}
function sL3(t, f) { // 1/4 dari 30
  const [a0, k1, k2, a2] = T.l3; if (t < a2) return jariKata(3, t, f, a0, [['seperempat', k1], ['dari 30°', k2]]);
  fill(kilat(f, a2, C.red, C.ink), t); baji(t, 1, '#3A332B', C.cream, 0); const [x, y, r] = BAJI; label(g, '30°', x + 330, y + 118, 96, prog(t, a2 + .1, .2), C.cream); pl(g, busur(x, y, r * .34, 90, 120), prog(t, a2 + .1, .3), C.cream, 9);
  rumus([['30°', C.cream, a2], [' ÷ 4', C.cream, a2 + .25]], 80, 1130, 180, t); rumus([['= ', C.cream, a2 + .5], ['?', C.red, a2 + .5]], 80, 1335, 180, t);
}
// ---------- jawaban: satu tanda per ketuk, latar ikut berganti
const ANG = ['7', ',', '5', '°'], WARNA = [[C.paper, C.ink, C.yellow], [C.ink, C.cream, '#2A231C'], [C.red, C.cream, '#C92C12'], [C.yellow, C.ink, C.cream]];
function sJawab(t, f) {
  const n = T.jawab.findLastIndex(a => t >= a), u = t - T.jawab[n], [bg, ink, duri] = WARNA[n], S = 850 / wid('7,5°', 100) * 100, R = 640 * outExpo(prog(u, 0, .25)); fill(bg, t); spiky(540, 640, R, R * .6, 12, n + u * .3, duri);
  const x = 540, y = 640, r = 345 * lerp(1.14, 1, outExpo(prog(u, 0, .22))) * (1 + .012 * u) * denyut(t, .015); jamBesar(g, x, y, r, M0, { garis: bg === C.ink ? C.cream : C.ink, isi: () => juring(g, x, y, r * .8, 90, 97.5, C.red) });
  if (n === 3) { if (u < .5) burst(540, 1200, 420 + 500 * u, 560 + 700 * u, 21, C.red, 15 * (1 - u * 2), 6); }
  let cx = 95; ANG.forEach((s, i) => { if (i <= n) text(s, cx, 1345 - (i === n ? 44 * (1 - outBack(prog(u, 0, .16))) : 0), S, i === n && u < .09 ? (bg === C.red ? C.yellow : C.red) : ink); cx += wid(s, S); });
}
// ---------- cek, hampir hening: kedua jarum diukur dari angka 12
function sCek(t, f) {
  const isi = () => { fill(C.paper, t); const x = 540, y = 720, r = 285, [b1, b2] = T.busur; jamBesar(g, x, y, r, M0, { lw: .8, isi: () => juring(g, x, y, r * .8, 90, 97.5, C.red) });
    pl(g, [kutub(x, y, r + 14, 0), kutub(x, y, r + 150, 0)], prog(t, b1, .15), C.ink, 6); pl(g, busur(x, y, r + 50, 0, 90), smooth(prog(t, b1, .6)), C.ink, 11); pl(g, busur(x, y, r + 118, 0, 97.5), smooth(prog(t, b2, .7)), C.red, 11);
    label(g, '90°', ...kutub(x, y, r * .47, 45), 84, prog(t, b1 + .45, .2), C.ink); label(g, '97,5°', ...kutub(x, y, r + 212, 32), 92, prog(t, b2 + .5, .2), C.red);
    label(g, 'jarum pendek: 3,25 × 30° = 97,5°', 540, 1140, 68, prog(t, b2 + .3, .2), C.red);
    const S = 860 / wid('97,5° − 90° = 7,5°', 100) * 100; rumus([['97,5°', C.red, T.rumus], [' − 90°', C.ink, T.rumus + .25], [' = 7,5°', C.ink, T.rumus + .5]], 80, 1300, S, t); centang(410, 1410, 130, prog(t, T.rumus + 1, .3)); };
  const k = prog(t, T.cek, .5); if (k < 1) { sJawab(Math.min(t, T.cek - .001), f); buka(540, 640, k, isi); } else isi();
}
// ---------- giliranmu: jebakan dibalik (kapan 0° itu benar?). Jam mundur dari 3.15 ke 12.00, jarumnya menyatu jadi satu garis merah; lalu berjalan lagi ke soal
function sGiliran(t, f) {
  const p = smooth(prog(t, T.pulang, .7)), z = inQuad(prog(t, T.keluar, .22)), K = T.kapan, m = t < T.pulang ? M0 * (1 - smooth(prog(t, K[2], K[3] - K[2]))) : M0 * p, satu = t >= K[3] && t < T.pulang, [x, y, r] = JAM;
  if (t >= T.soal + .4) return papan(t, M0, [T.soal, T.soal + .1, T.soal + .2, T.soal + .3], prog(t, T.soal + .4, .16));
  fill(C.paper, t); badan('giliran', t, T.giliran, { h: 850, x: 775, keluar: T.keluar });
  g.save(); g.translate(-1150 * z, 0); const S = 860 / wid('kedua jarumnya', 100) * 100; kata('giliranmu.', 80, 310, 156, C.red, t, T.giliran); baris([['kapan saja', C.ink, K[0]], ['sudut antara', C.ink, K[1]], ['kedua jarumnya', C.ink, K[2]], ['0°?', C.red, K[3]]], 80, 465, S, t);
  label(g, 'dalam 12 jam', 530, 465 + S * 3.16, 80, prog(t, K[3] + .25, .2), C.ink); label(g, '12.00, lalu?', 224, 1510, 66, prog(t, K[3] + .75, .2), C.red); g.restore();
  g.save(); g.translate(-1150 * z, 0); pil('jawab di komentar', 385, 1000, prog(t, T.tulis, .22), t, T.tulis, { size: 62 }); g.restore();
  const j = outBack(prog(t, K[0], .3)), merah = satu ? C.red : C.ink; if (satu && t < K[3] + .42) burst(248, 1262, 190 + 60 * outExpo(prog(t, K[3], .4)), 215 + 120 * outExpo(prog(t, K[3], .4)), 13, C.red, 10 * (1 - prog(t, K[3], .45)), 7);
  if (j > 0) jamBesar(g, lerp(248, x, p), lerp(1262, y, p), lerp(178, r, p) * j, m, { panjang: merah, pendek: merah });
  if (satu) pl(g, [[248, 1262], kutub(248, 1262, 178 * .62, 0)], 1, C.red, 17);
  if (t >= T.soal) SOAL.forEach((s, i) => { kata(s, 80, barisY(i), S0, C.ink, t, T.soal + i * .1); if (!i) kata('3.15', 80 + wid(s, S0), barisY(0), S0, C.red, t, T.soal); });   // koma menyusul di papan()
}
const FILM = {
  gambar: ['mikir', 'kaget', 'giliran', 'jari1', 'jari2', 'jari3'], wm: [T.panjang + .3, T.keluar - .1], wmTebal: T.giliran,
  siap() { S0 = 860 / wid('antara kedua', 100) * 100; },
  scene(t, f) { (t < T.nol ? sSoal : t < T.panjang ? sTebak : t < T.l1[0] ? sKunci : t < T.l2[0] ? sL1 : t < T.l3[0] ? sL2 : t < T.jawab[0] ? sL3 : t < T.cek ? sJawab : t < T.giliran ? sCek : sGiliran)(t, f); },
  cover() { fill(C.ink, 1); spiky(540, 1640, 1020, 640, 15, .1, C.red); g.save(); g.translate(540, H + 20); g.scale(.8, .8); g.translate(-540, -H); kepala('mikir', 9, 1); g.restore(); text('pukul 3.15', 80, 330, 170, C.yellow); text('sudutnya', 80, 520, 170, C.cream); text('0°?', 80, 800, 300, C.cream); },
  baca: [['pukul |3.15|berapa sudut|antara kedua|jarumnya?', .2, T.nol], ['yang dicari: sudut terkecilnya', 1, T.nol], ['0°|?', T.nol, T.bukan], ['kelihatannya menumpuk', T.nol, T.bukan], ['bukan.', T.bukan, T.panjang], ['jarum panjang|tepat di 3.', T.panjang, T.pendek], ['jarum pendek|sudah jalan.', T.pendek, T.l1[0]],
    ['jarak|antarangka', T.l1[0], T.l1[2]], ['360°| ÷ 12|= |30°', T.l1[2], T.l2[0]], ['15 menit', T.l2[0], T.l3[0]], ['= |1|4|jam', T.l2[1], T.l3[0]], ['seperempat|dari 30°', T.l3[0], T.l3[3]], ['30°| ÷ 4|= |?', T.l3[3], T.jawab[0]], ['7|,|5|°', T.jawab[0], T.cek], ['3 ke 4 = satu jam', T.l2[1], T.l3[0]], ['90°|97,5°', T.cek, T.giliran], ['jarum pendek: 3,25 × 30° = 97,5°', T.cek, T.giliran], ['97,5°| − 90°| = 7,5°', T.rumus, T.giliran], ['giliranmu.|kapan saja|sudut antara|kedua jarumnya|0°?', T.giliran, T.pulang], ['dalam 12 jam', T.giliran, T.pulang], ['12.00, lalu?', T.giliran, T.pulang], ['jawab di komentar', T.giliran, T.pulang]],
};
