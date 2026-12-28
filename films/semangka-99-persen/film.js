// Garis Merah: "Semangka 100 kg, 99% air. Dijemur sampai 98% air. Beratnya?" -> 50 kg. 24 fps, 120 BPM (1 ketuk = ,5 dtk = 12 frame).
// Semua waktu ada di T; mix.py dan vo/susun.py membaca T dan DUR dari berkas ini. Tiap titik = 1 kg, titik merah = 1 kg yang bukan air (tidak pernah berubah).
const DUR = 50;
const T = {
  q: [0, 1.5, 3.75, 6.25], lingkar: 6.5, iris: 7.25,         // SOAL      Semangka 100 kg, / 99% air. / Dijemur sampai 98%. / Beratnya jadi berapa?
  nol: 7.75, bukan: 10,                                      // JEBAKAN   99 kilo, kan? / Bukan.
  uap: 11.5, airnya: 12.25, kering: 14, tetap: 15,           // KUNCI     Yang menguap / cuma airnya. / Yang bukan air / tetap.
  l1: [16.5, 18, 20.25],                                     // LANGKAH 1 Bukan air: / 1% dari 100 kg, / 1 kg.
  l2: [22.25, 23.75, 26.25],                                 // LANGKAH 2 Sesudah dijemur, / bukan airnya jadi 2%, / tapi tetap 1 kg.
  l3: [28.5, 29.25, 30.75],                                  // LANGKAH 3 Dua persen / itu satu kilo. / Berarti, seratus persennya?
  jawab: [33, 33.5, 34],                                     // JAWABAN   Lima / puluh / kilo.
  cek: 37, hitung: [37.5, 38.25], rumus: 39.25,              // CEK       (hening, tanpa suara)
  giliran: 41.5, kapan: [42.5, 43.25, 45], tulis: 46.75,     // TANTANGAN Giliranmu. / Kalau tinggal / 25 kg, / airnya berapa persen? / Jawab di komentar.
  keluar: 48.4, pulang: 48.5, soal: 48.9,                    // LOOP      semangkanya kembali 100 kg, pertanyaannya kembali
};
const MEJA = [450, 1176, 300, 520];                          // semangka di papan soal: x, permukaan timbangan, R, lebar timbangan
let S0;                                                      // ukuran huruf papan soal, diisi FILM.siap
const muat = (s, w = 860) => w / wid(s, 100) * 100;
function diTimbang([x, alas, R, w], n, teks, t, o = {}) { const q = R * denyut(t, .015); timbangan(g, x, alas, w, teks, o); semangka(g, x, alas + 6 - q * .82 * Math.sqrt(n / 100), q, { n, ...o }); }
const menguap = (t, t0, d, a, b) => ({ n: lerp(a, b, smooth(prog(t, t0 + .2, d))), tampil: a, lepas: i => i < b ? 0 : prog(t, t0 + (a - 1 - i) / (a - b) * d * .85, .9) });   // a -> b kg: titik luar naik satu per satu, titik dalam diam
const embun = (x, y, R, t, n, col) => { for (let i = 0; i < n; i++) { const p = (t * .9 + i * .618) % 1, a = -2.75 + (i * .37 % 1) * 2.35; g.save(); g.globalAlpha = Math.min(1, p * 6) * (1 - p); g.fillStyle = col; g.beginPath(); g.arc(x + R * 1.02 * Math.cos(a) + 14 * Math.sin(p * 7 + i), y + R * .84 * Math.sin(a) - p * R * .75, 15 - 6 * p, 0, TAU); g.fill(); g.restore(); } };

// ---------- soal. papan() = frame pertama DAN frame terakhir
const SOAL = [[['semangka ', 0], ['100 kg', 1], [',', 0]], [['99%', 1], [' air. dijemur', 0]], [['sampai ', 0], ['98%', 1], [' air.', 0]], [['beratnya?', 0]]], barisY = i => 262 + i * S0 * 1.09;
const soalBaris = (t, tk) => SOAL.forEach((r, i) => { let x = 80; for (const [s, m] of r) { kata(s, x, barisY(i), S0, m ? C.red : C.ink, t, tk[i]); x += wid(s, S0); } });
function papan(t, tk, n = 100) { fill(C.paper, t); matahari(g, 838, 790, 58, t); diTimbang(MEJA, n, '? kg', t); soalBaris(t, tk); }
function sSoal(t, f) {
  if (f === 0) return papan(t, [-1, -1, -1, -1]);
  const S = muat('99%'), [q0, q1, q2, q3] = T.q;
  if (f < 3) { fill(f === 1 ? C.red : C.yellow, t); return f === 1 ? text('99%', 540, 1500, S * .98, C.ink, { align: 'center', sy: 2.6 }) : text('99%', 540, 1080, S, C.ink, { align: 'center' }); }
  if (t < q1) { // 100 kg
    fill(C.paper, t); const Z = muat('100 kg'); text('semangka', 86, 320, 150, C.ink); text('100 kg', 70, 320 + Z * .9, Z, C.red); return diTimbang([540, 1205, 318, 560], 100, '100 kg', t);
  }
  if (t < q2) { // 99% air: tembus pandang
    fill(kilat(f, q1, C.red, C.ink), t); const Z = 330, u = t - q1; semangka(g, 540, 850, 420 * denyut(t), { titik: true, garis: C.cream, nyala: i => prog(u, .1 + Math.abs(i - 4) * .008, .25) });
    kata('99%', 70, 430, Z, C.red, t, q1); kata('air', 90 + wid('99%', Z), 430, 170, C.cream, t, q1 + .4); return label(g, 'dari beratnya', 540, 1330, 104, prog(t, q1 + .75, .2), C.cream);
  }
  if (t < q3) { // dijemur sampai 98%
    fill(kilat(f, q2, C.red, C.yellow), t); const u = t - q2, n = 100 - 8 * smooth(prog(u, .5, 2)), r = 330 * Math.sqrt(n / 100); matahari(g, 770, 330, 120, t * 2, outBack(prog(t, q2, .3)), C.cream); embun(470, 830, r, t, 15, C.blue); semangka(g, 470, 830, 330 * denyut(t, .03), { n });
    kata('dijemur', 80, 330, 128, C.ink, t, q2); kata('sampai 98%', 80, 1265, muat('sampai 98%'), C.ink, t, q2 + .5); return kata('air.', 80, 1410, 128, C.ink, t, q2 + 1.25);
  }
  papan(t, [-1, -1, -1, q3]); const [x, alas, , w] = MEJA, ky = alas + w * .275, k = prog(t, T.lingkar, .4); if (k > 0) pl(g, loopy(x, ky, 205, 92, 3, 11 + (f >> 2) % 2, .05), k, C.red, 10);
  if (t >= T.iris) tutup(x, ky, prog(t, T.iris, .46));
}
// ---------- jebakan
function sTebak(t, f) {
  const salah = t >= T.bukan, S = 300; fill(kilat(f, T.bukan, C.red, C.ink), t); if (salah && t < T.bukan + .5) burst(540, 1330, 560 + 500 * outExpo(prog(t, T.bukan, .4)), 700 + 620 * outExpo(prog(t, T.bukan, .4)), 17, C.red, 14 * (1 - prog(t, T.bukan, .4)), 5);
  kepala(salah ? 'kaget' : 'mikir', t, salah ? T.bukan : T.nol);
  rumus([['99 kg', C.cream, T.nol], [salah ? '' : '?', C.cream, T.nol + .12]], 75, 430, S, t); if (salah) silang(65, 215, wid('99 kg', S) + 20, 235, prog(t, T.bukan, .14));
  if (!salah) label(g, 'airnya cuma turun 1%', 480, 625, 88, prog(t, T.nol + .1, .15), C.red); else ketik('bukan.', 80, 700, 190, C.cream, t - T.bukan - .05, f);
}
// ---------- kunci: airnya pergi, titik merahnya tinggal
const SEM = [540, 690, 400], TM = titikDi(TITIK_MERAH, SEM[2]), MX = SEM[0] + TM[0], MY = SEM[1] + TM[1];
const lingkari = (x, y, r, k, f, w = 9) => pl(g, loopy(x, y, r, r, 2, 7 + (f >> 2) % 2, .06), k, C.red, w);
function sKunci(t, f) {
  const dua = t >= T.kering, [x, y, R] = SEM; fill(kilat(f, T.uap, C.red, kilat(f, T.kering, C.red, dua ? C.yellow : C.paper)), t);
  if (!dua) {
    matahari(g, 822, 240, 88, t * 2, outBack(prog(t, T.uap, .3))); semangka(g, x, y, R * denyut(t), { titik: true, ...menguap(t, T.uap + .1, 2.6, 100, 70) });
    return baris([['yang menguap', C.ink, T.uap], ['cuma airnya.', C.ink, T.airnya]], 80, 1245, 128, t);
  }
  const k = smooth(prog(t, T.kering, .9)), z = lerp(1, 2.7, k) * denyut(t, .012) * (1 + .012 * (t - T.kering)); g.save(); cam(z, lerp(x, MX, k), lerp(y, MY, k), 540, lerp(y, 590, k));
  semangka(g, x, y, R, { titik: true, ...menguap(t, T.kering, 2.2, 70, 60), redup: .72 * prog(t, T.tetap - .5, .4) }); if (t >= T.tetap) lingkari(MX, MY, 52, prog(t, T.tetap, .35), f, 6); g.restore();
  if (t >= T.tetap && t < T.tetap + .45) burst(540, 590, 190, 190 + 170 * outExpo(prog(t, T.tetap, .4)), 14, C.red, 12 * (1 - prog(t, T.tetap, .45)), 8);
  g.fillStyle = C.yellow; g.fillRect(0, 1105, W, H); pl(g, [[-20, 1105], [W + 20, 1099]], 1, C.ink, 9); baris([['yang bukan air', C.ink, T.kering], ['tetap.', C.ink, T.tetap]], 80, 1245, 122, t);
}
// ---------- tiga langkah: jari = nomor langkah, lalu gambar + rumus
function jariKata(n, t, f, t0, rows) { fill(kilat(f, t0, C.red, C.ink), t); tangan(n, t - t0); const S = Math.min(150, ...rows.map(([s]) => muat(s))); rows.forEach(([s, a], i) => { if (t >= a - 1e-6) text(s, 80, 310 + i * S * 1.1, S, C.cream); }); }
function sL1(t, f) { // 1% x 100 kg = 1 kg
  const [a0, a1, a2] = T.l1; if (t < a1) return jariKata(1, t, f, a0, [['yang', a0], ['bukan air', a0]]);
  fill(kilat(f, a1, C.yellow, C.paper), t); const [x, y0, R] = SEM, y = y0 - 80, my = MY - 80, k = 1 - smooth(prog(t, a1, .4)), h = prog(t, a2, .3); g.save(); cam(lerp(1, 2.7, k) * denyut(t, .014), lerp(x, MX, k), lerp(y, my, k), 540, lerp(y, 590, k));
  semangka(g, x, y, R, { titik: true, redup: .7 * h, nyala: i => i === TITIK_MERAH ? 1 : prog(t, a1 + .1 + i * .009, .2) }); lingkari(MX, my, 50 + 16 * outBack(h), 1, f, 8); g.restore();
  label(g, '1 titik = 1 kg', 540, 1010, 92, prog(t, a1 + .6, .2), C.ink);
  rumus([['1%', C.red, a1 + .35], [' × 100 kg', C.ink, a1 + .75]], 80, 1190, 150, t); rumus([['= ', C.ink, a2], ['1 kg', C.red, a2]], 80, 1370, 170, t);
}
// batang 100%: semangka yang sama dibentangkan, lalu kamera masuk ke ujung kirinya. Irisan merah = bukan air; satu garis kecil = 1% (pp piksel)
function batang(x, y, h, pp, p, isi, k = 1) { // k: 0 = semangka bulat, 1 = batang
  const w = pp * 100, W0 = SEM[2] * 2, H0 = W0 * .82, bw = lerp(W0, w, k), bh = lerp(H0, h, k), bx = lerp(SEM[0] - W0 / 2, x, k), by = lerp(SEM[1] - 80 - H0 / 2, y, k), rx = lerp(W0 / 2, 24, k), ry = lerp(H0 / 2, 24, k), sudut = d => { const q = new Path2D(); q.roundRect(bx + d, by + d, bw - 2 * d, bh - 2 * d, [{ x: rx - d * k, y: ry - d * k }]); return q; }, x0 = bx + 12;
  shape(g, sudut(0), C.green, C.ink, 9); g.save(); g.clip(sudut(lerp(22, 12, k))); g.fillStyle = C.cream; g.fillRect(bx, by, bw, bh); g.globalAlpha = .25 + .75 * k; g.fillStyle = C.blue; g.fillRect(bx, by, bw, bh); g.globalAlpha = 1; g.fillStyle = C.red; g.fillRect(bx, by, 12 * k + pp * p * k, bh); g.restore();
  if (pp > 60) for (let i = 1; i < 9; i++) pl(g, [[x0 + i * pp, by + bh - 14], [x0 + i * pp, by + bh - (i < p ? 26 : 48)]], 1, C.cream, 6); if (isi) { text(isi[0], x0 + pp * p / 2, y + h / 2 + isi[2] * .35, isi[2], C.cream, { align: 'center' }); text(isi[1], 640, y + h / 2 + 24, 92, C.cream, { align: 'center' }); }
}
function sL2(t, f) { // 1% -> 2%, beratnya sama
  const [a0, a1, a2] = T.l2; if (t < a1) return jariKata(2, t, f, a0, [['sesudah', a0], ['dijemur', a0 + .25]]);
  const kg = t >= a2, k = smooth(prog(t, a1, .3)), z = smooth(prog(t, a1 + .25, .4)), q = outBack(prog(t, a1 + 1, .3)), X = 72, H1 = 170, pp = 8.6 * (128 / 8.6) ** z, d = denyut(t, .02); fill(kilat(f, a1, C.red, kilat(f, a2, C.red, kg ? C.paper : C.yellow)), t);
  batang(X, 285, H1, pp, 1, z >= 1 && ['1%', '99% air', 66], k); label(g, 'sebelum', 640, 225, 92, prog(t, a1 + .5, .2), C.ink);
  if (t >= a1 + .65) { const b = outBack(prog(t, a1 + .65, .2)); g.save(); g.translate(0, 70 * (1 - b)); batang(X, 655, H1, 128, lerp(1, 2, q), q < .5 ? ['1%', '99% air', 66] : ['2%', '98% air', 112 * d]); g.restore(); label(g, 'sesudah', 640, 595, 92, prog(t, a1 + .65, .2), C.ink); }
  if (!kg) return baris([['bukan airnya', C.ink, a1 + .5], ['jadi 2%', C.ink, a1 + 1]], 80, 1060, 140, t);
  label(g, '1 kg', 152, 512, 88, prog(t, a2 + .1, .2), C.red); label(g, '1 kg', 214, 882, 88, prog(t, a2 + .25, .2), C.red);
  kata('tetap', 80, 1090, 150, C.ink, t, a2); rumus([['1 kg', C.red, a2 + .5]], 74, 1350, 280, t);
}
function sL3(t, f) { // tiap titik 2%, sampai penuh 100%
  const [a0, k1, a2] = T.l3; if (t < a2) return jariKata(3, t, f, a0, [['2% itu', a0], ['1 kg', k1]]);
  fill(kilat(f, a2, C.red, C.ink), t); const c = Math.max(1, Math.min(50, Math.round(1 + 49 * prog(t, a2 + .15, 1.35)))), R = 520, x = 540, y = 650; bayangSemangka(g, x, y, R * Math.sqrt(.5), C.cream, 1, 7);
  semangka(g, x, y, R * denyut(t, .02), { n: Math.max(4, c), tampil: 50, titik: true, garis: C.cream, nyala: i => { const j = i === TITIK_MERAH ? 0 : i < TITIK_MERAH ? i + 1 : i; return j < c ? 1 : 0; } });
  text(2 * c + '%', 80, 300, 170, C.cream); label(g, 'tiap titik 2%', 540, 1015, 92, prog(t, a2 + .1, .2), C.red);
  rumus([['100%', C.cream, a2 + .2], [' itu', C.cream, a2 + .2]], 80, 1200, 150, t); rumus([['?', C.red, a2 + .75], [' kg', C.cream, a2 + .75]], 80, 1390, 190, t);
}
// ---------- jawaban: satu tanda per ketuk, latar ikut berganti
const ANG = ['5', '0', ' kg'], WARNA = [[C.paper, C.ink, C.yellow], [C.red, C.cream, '#C92C12'], [C.yellow, C.ink, C.cream]], TENGAH = [540, 640];
function sJawab(t, f) {
  const n = T.jawab.findLastIndex(a => t >= a), u = t - T.jawab[n], [bg, ink, duri] = WARNA[n], S = muat('50 kg', 850), R = 640 * outExpo(prog(u, 0, .25)), [x, y] = TENGAH; fill(bg, t); spiky(x, y, R, R * .6, 12, n + u * .3, duri);
  const r = 400 * lerp(1.14, 1, outExpo(prog(u, 0, .22))) * (1 + .01 * u) * denyut(t, .018); bayangSemangka(g, x, y, r, bg === C.red ? C.cream : C.red, 1, 11); semangka(g, x, y, r, { n: 50 });
  if (n === 2) { if (u < .5) burst(540, 1200, 420 + 500 * u, 560 + 700 * u, 21, C.red, 15 * (1 - u * 2), 6); label(g, '50 × 1 kg', 690, 1060, 100, prog(u, .75, .2), C.ink); label(g, 'tinggal separuhnya', 480, 225, 100, prog(u, 1.25, .2), C.ink); }
  let cx = 95; ANG.forEach((s, i) => { if (i <= n) text(s, cx, 1345 - (i === n ? 44 * (1 - outBack(prog(u, 0, .16))) : 0), S, i === n && u < .09 ? (bg === C.red ? C.yellow : C.red) : ink); cx += wid(s, S); });
}
// ---------- cek, hampir hening: airnya dihitung lagi dari semangka 50 kg
function sCek(t, f) {
  const isi = () => { fill(C.paper, t); const [x, y] = TENGAH, R = 400, [b1, b2] = T.hitung, m = titikDi(TITIK_MERAH, R); bayangSemangka(g, x, y, R, 'rgba(22,18,15,.35)', 1, 6);
    semangka(g, x, y, R, { n: 50, titik: true, nyala: i => i === TITIK_MERAH ? 1 : .001 + prog(t, b1 + i * .011, .15) }); lingkari(x + m[0], y + m[1], 44, prog(t, b2, .3), f, 7);
    label(g, 'air: 49 kg', 330, 235, 104, prog(t, b1 + .3, .2), C.ink); panah([[330, 300], [400, 430]], prog(t, b1 + .3, .2), C.ink, 9);
    label(g, 'bukan air: 1 kg', 610, 1040, 92, prog(t, b2, .2), C.red); pl(g, [[600, 985], [x + m[0] + 14, y + m[1] + 48]], prog(t, b2, .25), C.red, 8);
    const S = muat('49 ÷ 50 = 98%'); rumus([['49', C.ink, T.rumus], [' ÷ 50', C.ink, T.rumus + .25], [' = ', C.ink, T.rumus + .5], ['98%', C.red, T.rumus + .5]], 80, 1270, S, t); label(g, 'air', 80 + wid('49', S) / 2, 1345, 72, prog(t, T.rumus + .1, .2), C.ink); label(g, 'berat', 80 + wid('49 ÷ ', S) + wid('50', S) / 2, 1345, 72, prog(t, T.rumus + .35, .2), C.ink); centang(620, 1400, 130, prog(t, T.rumus + 1, .3)); };
  const k = prog(t, T.cek, .5); if (k < 1) { sJawab(Math.min(t, T.cek - .001), f); buka(...TENGAH, k, isi); } else isi();
}
// ---------- giliranmu: arahnya dibalik (beratnya diketahui, persennya dicari). Semangka menyusut 50 -> 25 kg, lalu kembali 100 kg ke papan soal
const KECIL = [238, 1352, 178, 290];
function sGiliran(t, f) {
  const p = smooth(prog(t, T.pulang, .7)), z = inQuad(prog(t, T.keluar, .22)), K = T.kapan, n = lerp(50, 25, smooth(prog(t, K[1], .6))), pulang = t >= T.pulang;
  if (t >= T.soal + .4) return papan(t, [T.soal, T.soal + .1, T.soal + .2, T.soal + .3]);
  fill(C.paper, t); badan('giliran', t, T.giliran, { h: 850, x: 775, keluar: T.keluar });
  g.save(); g.translate(-1150 * z, 0); const S = muat('airnya berapa', 850); kata('giliranmu.', 80, 310, 156, C.red, t, T.giliran); baris([['kalau tinggal', C.ink, K[0]], ['25 kg,', C.red, K[1]], ['airnya berapa', C.ink, K[2]], ['persen?', C.ink, K[2] + .3]], 80, 465, S, t);
  label(g, 'semangka tadi', 700, 465 + S * .8, 80, prog(t, K[1] + .4, .2), C.ink); pil('jawab di komentar', 385, 1000, prog(t, T.tulis, .22), t, T.tulis, { size: 62 }); g.restore();
  const j = outBack(prog(t, K[0], .3)), pos = KECIL.map((v, i) => lerp(v, MEJA[i], p)); pos[2] *= j; pos[3] *= Math.max(.01, j);
  if (j > 0) { if (!pulang) bayangSemangka(g, pos[0], pos[1] + 6 - pos[2] * .82, pos[2], C.red, prog(t, K[0] + .2, .5), 6); diTimbang(pos, pulang ? lerp(25, 100, p) : n, pulang ? '? kg' : n > 25.5 ? '50 kg' : '25 kg', t); }
  if (t >= T.soal) { matahari(g, 838, 790, 58, t, outBack(prog(t, T.soal, .3))); soalBaris(t, [0, 1, 2, 3].map(i => T.soal + i * .1)); }
}
const FILM = {
  gambar: ['mikir', 'kaget', 'giliran', 'jari1', 'jari2', 'jari3'], wm: [T.uap + .3, T.keluar - .1], wmTebal: T.giliran,
  siap() { S0 = Math.min(...SOAL.map(r => muat(r.map(q => q[0]).join('')))); },
  scene(t, f) { (t < T.nol ? sSoal : t < T.uap ? sTebak : t < T.l1[0] ? sKunci : t < T.l2[0] ? sL1 : t < T.l3[0] ? sL2 : t < T.jawab[0] ? sL3 : t < T.cek ? sJawab : t < T.giliran ? sCek : sGiliran)(t, f); },
  cover() { fill(C.yellow, 1); spiky(540, 1640, 1020, 640, 15, .1, C.red); g.save(); g.translate(540, H + 20); g.scale(.72, .72); g.translate(-540, -H); kepala('mikir', 9, 1); g.restore(); text('semangka 100 kg', 80, 290, muat('semangka 100 kg'), C.ink); text('air 99% jadi 98%', 80, 410, muat('air 99% jadi 98%'), C.ink); text('beratnya?', 80, 610, muat('beratnya?'), C.ink); semangka(g, 540, 910, 270); },
  baca: [['semangka|100 kg', .1, T.q[1]], ['99%|air', T.q[1], T.q[2]], ['dari beratnya', T.q[1], T.q[2]], ['dijemur|sampai 98%|air.', T.q[2], T.q[3]], ['beratnya?', T.q[3], T.nol], ['99 kg|?', T.nol, T.bukan], ['airnya cuma turun 1%', T.nol, T.bukan], ['bukan.', T.bukan, T.uap], ['yang menguap|cuma airnya.', T.uap, T.kering], ['yang bukan air|tetap.', T.kering, T.l1[0]],
    ['yang|bukan air', T.l1[0], T.l1[1]], ['1%| × 100 kg|= |1 kg', T.l1[1], T.l2[0]], ['1 titik = 1 kg', T.l1[1], T.l2[0]], ['sesudah|dijemur', T.l2[0], T.l2[1]], ['sebelum|1%|99% air', T.l2[1], T.l2[2]], ['sesudah|2%|98% air', T.l2[1], T.l3[0]], ['bukan airnya|jadi 2%', T.l2[1], T.l2[2]], ['tetap|1 kg', T.l2[2], T.l3[0]], ['2% itu|1 kg', T.l3[0], T.l3[2]], ['tiap titik 2%', T.l3[2], T.jawab[0]], ['100%| itu|?| kg', T.l3[2], T.jawab[0]],
    ['5|0| kg', T.jawab[0], T.cek], ['50 × 1 kg', T.jawab[2], T.cek], ['tinggal separuhnya', T.jawab[2], T.cek], ['air: 49 kg|bukan air: 1 kg', T.cek, T.giliran], ['49| ÷ 50| = |98%', T.rumus, T.giliran], ['giliranmu.|kalau tinggal|25 kg,|airnya berapa|persen?', T.giliran, T.pulang], ['semangka tadi', T.giliran, T.pulang], ['jawab di komentar', T.giliran, T.pulang]],
};
