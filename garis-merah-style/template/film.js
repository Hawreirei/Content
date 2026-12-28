// Contoh gaya Garis Merah untuk SOAL: "Pukul 3.15, berapa sudut antara kedua jarumnya?" 24 fps, 120 BPM (1 ketuk = ,5 dtk = 12 frame).
// Semua waktu ada di T; mix.py dan vo/susun.py membaca T dan DUR dari berkas ini. Film baru: tulis ulang T, adegan, dan FILM; gaya.js + objects.js biarkan.
const DUR = 58.5;
const T = {
  q: [0, 1.75], jarum: [2.75, 3.25], cari: 4, iris: 6,       // SOAL      Pukul tiga lima belas, / berapa sudut antara kedua jarumnya?
  nol: 6.5, bukan: 9,                                        // JEBAKAN   Nol derajat? / Bukan.
  panjang: 11, tepat: 13, pendek: 14.75, jalan: 16,          // KUNCI     Jarum panjang tepat di angka tiga. / Jarum pendek sudah jalan.
  l1: [18.5, 20.5, 22.25, 24],                               // LANGKAH 1 Jarak antarangka: / 360 derajat / dibagi dua belas, / tiga puluh derajat.
  l2: [26, 26.5, 29.5, 31],                                 // LANGKAH 2 (kamera masuk) / Dari tiga ke empat, satu jam. / Lima belas menit / itu seperempat jam.
  l3: [33, 35.25, 36.75],                                    // LANGKAH 3 Berarti, seperempat dari tiga puluh: / tiga puluh dibagi empat, / (= ?)
  jawab: [38.5, 39, 39.5, 40],                               // JAWABAN   Tujuh / koma / lima / derajat.
  cek: 43, busur: [43.5, 44.5], rumus: 45.75,                // CEK       (hening, tanpa suara)
  giliran: 49, kapan: [50, 50.75, 51.5, 52.5], tulis: 54,    // TANTANGAN Giliranmu. / Kapan saja / sudut antara / kedua jarumnya / nol derajat? / Jawab di komentar.
  keluar: 56.9, pulang: 57, soal: 57.4,                      // LOOP      jam berjalan dari 12.00 ke 3.15, pertanyaannya kembali
};
const JAM = [540, 1130, 265], M0 = 195;                      // jam di papan soal; 3.15 = 195 menit
let S0;                                                      // ukuran huruf papan soal, diisi FILM.siap

// ---------- soal. papan() = frame pertama DAN frame terakhir
const SOAL = ['pukul ', 'berapa sudut', 'antara kedua', 'jarumnya?'], barisY = i => 280 + i * S0 * 1.06;
function papan(t, menit, tk, kc = 1) { // tk = waktu muncul tiap baris
  fill(C.paper, t); const [x, y, r] = JAM; jamBesar(g, x, y, r, menit);
  SOAL.forEach((s, i) => { kata(s, 80, barisY(i), S0, C.ink, t, tk[i]); if (!i) { kata('3.15', 80 + wid(s, S0), barisY(0), S0, C.red, t, tk[0]); kata(',', 80 + wid(s + '3.15', S0), barisY(0), S0, C.ink, t, tk[0]); } });
  label(g, 'yang dicari: sudut terkecilnya', 540, 1460, 66, kc, C.red);
}
function sSoal(t) { // pertanyaannya utuh sejak frame 0 dan tidak pergi sampai habis dibaca; yang bergerak hanya penunjuk merah
  papan(t, M0, [-1, -1, -1, -1]); const [x, y, r] = JAM, [j1, j2] = T.jarum, [kx, ky] = kutub(x, y, r * .5, 93);
  pl(g, [[x, y], kutub(x, y, r * .8, 90)], prog(t, j1, .4), C.red, 13); pl(g, [[x, y], kutub(x, y, r * .5, 97.5)], prog(t, j2, .4), C.red, 21);
  const k = prog(t, T.cari, .5); if (k > 0) pl(g, loopy(kx, ky, 168, 82, 3, 11, .06), k, C.red, 9);
  if (t >= T.iris) tutup(kx, ky, prog(t, T.iris, .46));
}
// ---------- jebakan
function sTebak(t, f) {
  const salah = t >= T.bukan; fill(kilat(f, T.bukan, C.red, C.ink), t); if (salah && t < T.bukan + .5) burst(540, 1330, 560 + 500 * outExpo(prog(t, T.bukan, .4)), 700 + 620 * outExpo(prog(t, T.bukan, .4)), 17, C.red, 14 * (1 - prog(t, T.bukan, .4)), 5);
  kepala(salah ? 'kaget' : 'mikir', t, salah ? T.bukan : T.nol);
  rumus([['0°', C.cream, T.nol], [salah ? '' : '?', C.cream, T.nol + .12]], 80, 480, 380, t); if (salah) silang(70, 215, wid('0°', 380) + 10, 270, prog(t, T.bukan, .14));
  if (!salah) label(g, 'kelihatannya menumpuk', 440, 645, 84, prog(t, T.nol, .12), C.red); else ketik('bukan.', 80, 700, 190, C.cream, t - T.bukan - .05, f);
}
// ---------- kunci: satu gambar, kamera masuk ke celah di antara dua jarum
function sKunci(t) {
  const x = 540, y = 660, r = 380, k = smooth(prog(t, T.pendek, 1.1)), n = Math.floor(15 * prog(t, T.panjang + .4, T.tepat - T.panjang - .4) + 1e-6), b = prog(t, T.tepat, .4), a = 90 + 7.5 * smooth(prog(t, T.jalan, 1)), [fx, fy] = kutub(x, y, r * .5, 94);
  fill(C.paper, t); g.save(); cam(lerp(1, 2.8, k), lerp(x, fx, k), lerp(y, fy, k), lerp(x, 500, k), lerp(y, 620, k)); const rp = lerp(.80, .60, k);
  jamBesar(g, x, y, r, 180 + n, { lw: lerp(1, .55, k), rp, isi: () => { if (a > 90.2) juring(g, x, y, r * .60, 90, a, C.red); } });
  if (b > 0 && k < 1) { g.save(); g.globalAlpha = 1 - k; pl(g, [[x, y], kutub(x, y, r * rp, 90)], b, C.red, 17); g.restore(); }
  if (a > 90.2) pl(g, busur(x, y, r * .60, 90, a), 1, C.red, 6); label(g, '?', x + r * .655, y + r * .165, 52, prog(t, T.jalan + 1, .2), C.red); g.restore();
  if (t < T.pendek) return baris([['jarum panjang', C.ink, T.panjang], ['tepat di 3.', C.ink, T.tepat]], 80, 1245, 128, t);
  const by = lerp(H, 1105, outExpo(prog(t, T.pendek, .5))); g.fillStyle = C.yellow; g.fillRect(0, by, W, H); pl(g, [[-20, by], [W + 20, by - 6]], 1, C.ink, 9); baris([['jarum pendek', C.ink, T.pendek + .3], ['sudah jalan.', C.ink, T.jalan]], 80, 1245, 128, t);
}
// ---------- tiga langkah = SATU gambar yang tumbuh: jam -> kamera masuk ke juring 3-4 -> juring dibagi empat. Jari kecil di bawah = nomor langkah
const JL = [540, 590, 350], BAJI = [140, 400, 700], muat = (s, max) => Math.min(max, 860 / wid(s, 100) * 100);
function sLangkah(t) {
  const [L1, L2, L3] = [T.l1, T.l2, T.l3], n = t < L2[0] ? 1 : t < L3[0] ? 2 : 3, gelap = n === 3, k = smooth(prog(t, L2[0], .9)), garis = gelap ? C.cream : C.ink; fill([0, C.paper, C.yellow, C.ink][n], t);
  const [x, y, rw] = [0, 1, 2].map(i => lerp([JL[0], JL[1], JL[2] * .82][i], BAJI[i], k)), r = rw / .82, jj = outBack(prog(t, L1[3], .3));
  if (k < 1) { // jam: keliling 360, dua belas jari-jari, juring 3-4
    g.save(); g.globalAlpha = Math.max(0, 1 - k * 1.5); jamBesar(g, x, y, r, 0, { jarum: false, angka: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], isi: () => { if (t >= L1[3]) juring(g, x, y, rw * jj, 90, 120, C.yellow); } });
    pl(g, busur(x, y, r, 0, 360, 90), prog(t, L1[1], 1.2), C.red, 17); const q = prog(t, L1[2], 1.2) * 12; for (let i = 0; i < 12; i++) pl(g, [[x, y], kutub(x, y, r * .55, (i + 3) * 30)], q - i, C.red, 8);
    if (t >= L1[3]) pl(g, busur(x, y, r * .36, 90, 120), prog(t, L1[3], .4), C.red, 12); g.restore();
  }
  if (n > 1) { // juring yang sama, diperbesar; jarum pendek menempuh seperempatnya
    const u = gelap ? 1 : smooth(prog(t, L2[2], 1.2)), bagi = prog(t, L2[2] - .6, .5); g.save(); g.globalAlpha = Math.min(1, k * 2 + .01); juring(g, x, y, rw, 90, 120, gelap ? '#3A332B' : C.cream); if (u > 0) juring(g, x, y, rw, 90, 90 + 7.5 * u, C.red);
    for (let i = 1; i < 4; i++) pl(g, [[x, y], kutub(x, y, rw, 90 + 7.5 * i)], bagi * 3 - i + 1, gelap ? '#8A7F70' : C.ink, 6, [20, 15]); pl(g, [kutub(x, y, rw, 90), [x, y], kutub(x, y, rw, 120)], 1, garis, 13); pl(g, busur(x, y, rw, 90, 120), 1, garis, 13);
    if (!gelap) pl(g, [[x, y], kutub(x, y, rw * .86, 90 + 7.5 * u)], 1, C.ink, 20); if (k >= 1) [['3', 90], ['4', 120]].forEach(([s, d]) => { const [a, b] = kutub(x, y, rw + 78, d); text(s, a, b + 38, 110, garis, { align: 'center' }); }); g.restore();
  }
  tangan(n, t - [0, L1[0], L2[0], L3[0]][n], { x: 850, s: .46, angka: false, alas: gelap ? '#3A332B' : C.ink });
  if (n === 1) { const S = muat('360° ÷ 12 = 30°', 150); kata('jarak antarangka', 80, 1110, muat('jarak antarangka', 110), C.ink, t, L1[0]); rumus([['360°', C.ink, L1[1]], [' ÷ 12', C.ink, L1[2]], [' = ', C.ink, L1[3]], ['30°', C.red, L1[3]]], 80, 1290, S, t); }
  if (n === 2) { label(g, '3 ke 4 = satu jam', 385, 830, 84, prog(t, L2[1], .2), C.ink); rumus([['15 menit', C.ink, L2[2]]], 80, 1100, 150, t); const w = rumus([['= ', C.ink, L2[3]]], 80, 1300, 150, t), q = pecahan('1', '4', 80 + w, 1300, 190, C.ink, prog(t, L2[3], .2)); kata('jam', 80 + w + q + 34, 1300, 150, C.ink, t, L2[3]); }
  if (n === 3) { label(g, '30°', x + 330, y + 118, 96, prog(t, L3[0] + .2, .2), C.cream); pl(g, busur(x, y, rw * .34, 90, 120), prog(t, L3[0] + .2, .4), C.cream, 9); kata('seperempat dari 30°', 80, 1090, muat('seperempat dari 30°', 110), C.cream, t, L3[0]); rumus([['30°', C.cream, L3[1]], [' ÷ 4', C.cream, L3[1]], [' = ', C.cream, L3[2]], ['?', C.red, L3[2]]], 80, 1290, 165, t); }
}
// ---------- jawaban: satu tanda per ketuk di latar yang tetap, lalu ditahan
const ANG = ['7', ',', '5', '°'];
function sJawab(t) {
  const n = T.jawab.findLastIndex(a => t >= a), u = t - T.jawab[n], v = t - T.jawab[0], S = 850 / wid('7,5°', 100) * 100, R = 640 * outExpo(prog(v, 0, .35)), x = 540, y = 640, r = 345 * lerp(1.05, 1, outExpo(prog(u, 0, .25))); fill(C.yellow, t); spiky(540, 640, R, R * .6, 12, v * .05, C.cream);
  jamBesar(g, x, y, r, M0, { isi: () => juring(g, x, y, r * .8, 90, 97.5, C.red) }); if (n === 3 && u < .5) burst(540, 1200, 420 + 500 * u, 560 + 700 * u, 21, C.red, 15 * (1 - u * 2), 6);
  let cx = 95; ANG.forEach((s, i) => { if (i <= n) text(s, cx, 1345 - (i === n ? 30 * (1 - outBack(prog(u, 0, .16))) : 0), S, C.ink); cx += wid(s, S); });
}
// ---------- cek, hampir hening: kedua jarum diukur dari angka 12
function sCek(t, f) {
  const isi = () => { fill(C.paper, t); const x = 540, y = 720, r = 285, [b1, b2] = T.busur; jamBesar(g, x, y, r, M0, { lw: .8, isi: () => juring(g, x, y, r * .8, 90, 97.5, C.red) });
    pl(g, [kutub(x, y, r + 14, 0), kutub(x, y, r + 150, 0)], prog(t, b1, .15), C.ink, 6); pl(g, busur(x, y, r + 50, 0, 90), smooth(prog(t, b1, .8)), C.ink, 11); pl(g, busur(x, y, r + 118, 0, 97.5), smooth(prog(t, b2, .8)), C.red, 11);
    label(g, '90°', ...kutub(x, y, r * .47, 45), 84, prog(t, b1 + .6, .2), C.ink); label(g, '97,5°', ...kutub(x, y, r + 212, 32), 92, prog(t, b2 + .6, .2), C.red);
    label(g, 'jarum pendek: 3,25 × 30° = 97,5°', 540, 1140, 68, prog(t, b2 + .6, .2), C.red);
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
  scene(t, f) { (t < T.nol ? sSoal : t < T.panjang ? sTebak : t < T.l1[0] ? sKunci : t < T.jawab[0] ? sLangkah : t < T.cek ? sJawab : t < T.giliran ? sCek : sGiliran)(t, f); },
  cover() { fill(C.ink, 1); spiky(540, 1640, 1020, 640, 15, .1, C.red); g.save(); g.translate(540, H + 20); g.scale(.8, .8); g.translate(-540, -H); kepala('mikir', 9, 1); g.restore(); text('pukul 3.15', 80, 330, 170, C.yellow); text('sudutnya', 80, 520, 170, C.cream); text('0°?', 80, 800, 300, C.cream); },
  baca: [['pukul |3.15|berapa sudut|antara kedua|jarumnya?', 0, T.nol], ['yang dicari: sudut terkecilnya', 0, T.nol], ['0°|?', T.nol, T.bukan], ['kelihatannya menumpuk', T.nol, T.bukan], ['bukan.', T.bukan, T.panjang], ['jarum panjang|tepat di 3.', T.panjang, T.pendek], ['jarum pendek|sudah jalan.', T.pendek, T.l1[0]],
    ['jarak antarangka', T.l1[0], T.l2[0]], ['360°| ÷ 12| = |30°', T.l1[1], T.l2[0]], ['3 ke 4 = satu jam', T.l2[0], T.l3[0]], ['15 menit', T.l2[0], T.l3[0]], ['= |1|4|jam', T.l2[1], T.l3[0]], ['seperempat dari 30°', T.l3[0], T.jawab[0]], ['30°| ÷ 4| = |?', T.l3[1], T.jawab[0]], ['7|,|5|°', T.jawab[0], T.cek], ['90°|97,5°', T.cek, T.giliran], ['jarum pendek: 3,25 × 30° = 97,5°', T.cek, T.giliran], ['97,5°| − 90°| = 7,5°', T.rumus, T.giliran],
    ['giliranmu.|kapan saja|sudut antara|kedua jarumnya|0°?', T.giliran, T.pulang], ['dalam 12 jam', T.giliran, T.pulang], ['12.00, lalu?', T.giliran, T.pulang], ['jawab di komentar', T.giliran, T.pulang]],
};
