// "Berapa Lampu di Pohon Natal Ini?" Waktu di shot() dan at() = detik di rekaman asli (kerja/v30.mp4).
// ---------- pohon: baris ke-i punya i lampu ----------
const JARUM = []; // [baris, dx dalam satuan setengah lebar, sudut, panjang, warna 0-5]
for (let i = 1; i <= 40; i++) for (let k = 0, n = (26 + i * 7) * (i < 8 ? 3 : 1); k < n; k++) { const s = i * 517 + k; JARUM.push([i, R(s) * 2 - 1, (R(s + .3) - .5) * .7, .75 + R(s + .6) * .8, Math.floor(R(s + .9) * 6), R(s + .45)]); }
const HIJAU = ['#0c2b22', '#123a2b', '#184a34', '#1f5a3c', '#2b6d49', '#0a2320'], BIRU = ['#0c1c55', '#112a78', '#183a99', '#1c49b5', '#2a5fd0', '#091544'];
// pohon: (x,y) = lampu puncak; dx, dy = jarak lampu
function daun(c, x, y, dx, dy, n = 25, pal = HIJAU, a = 1) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a; c.lineCap = 'round';
  c.fillStyle = pal == HIJAU ? '#2a1a16' : '#0a1238'; c.fillRect(x - dx * 1.1, y + n * dy - dy, dx * 2.2, dy * 3.2);
  for (let i = n; i >= 1; i--) { // bawah dulu, dahan atas menutupi
    const hw = (i + 1.6) * dx / 2, yy = y + (i - 1) * dy; if (yy > H + 200 || yy + dy * 3 < -200) continue;
    const P = pal.map(() => new Path2D());
    for (let q = daun.idx[i]; q < daun.idx[i + 1]; q++) { const [, u, s, l, w, h] = JARUM[q], X0 = x + u * hw * .93, Y0 = yy - dy * .55 + h * dy * .8 + u * u * dy * .35, g = Math.PI / 2 - u * .75 + s, L = l * dy * 1.25; P[w].moveTo(X0, Y0); P[w].lineTo(X0 + Math.cos(g) * L, Y0 + Math.sin(g) * L); }
    c.lineWidth = Math.max(1.2, dy * (yy < y + 7.5 * dy ? .055 : .08)); [5, 0, 1, 2, 3, 4].forEach(w => { c.strokeStyle = pal[w]; c.stroke(P[w]); });
  }
  c.restore();
}
daun.idx = (() => { const o = []; JARUM.forEach((j, q) => o[j[0]] ??= q); o[41] = JARUM.length; return o; })();
const SPR = {}; for (const [k, h] of Object.entries({ [Y]: '255,214,60', [S]: '77,136,255', [Wh]: '255,240,214' })) { const c = mk(128, 128), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${h},.95)`); g.addColorStop(.22, `rgba(${h},.42)`); g.addColorStop(.55, `rgba(${h},.10)`); g.addColorStop(1, `rgba(${h},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); SPR[k] = c.canvas; }
// satu lampu: nyala 0..1
function lampu(c, x, y, r, on, col, f, id) {
  const kd = .82 + .18 * Math.sin(f * .21 + R(id) * 40), k = on * kd;
  c.fillStyle = '#3a3550'; c.beginPath(); c.arc(x, y, r * .8, 0, 7); c.fill(); if (on <= 0) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= k * .85; const g = r * 4.2; c.drawImage(SPR[col], x - g, y - g, 2 * g, 2 * g); c.restore();
  c.save(); c.globalAlpha *= cl(on * 1.5); c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = col == S ? '#dce8ff' : '#fffbe0'; c.beginPath(); c.arc(x - r * .12, y - r * .15, r * .52, 0, 7); c.fill(); c.restore();
}
const barisan = (n, cb) => { for (let i = 1; i <= n; i++) for (let j = 0; j < i; j++) cb(i, j); };
function pohon(c, f, x, y, dx, dy, { n = 25, r = dx * .27, on = () => 1, a = 1, pal = HIJAU, col = Y } = {}) {
  daun(c, x, y, dx, dy, n, pal, a);
  c.strokeStyle = '#05102055'; c.lineWidth = Math.max(1, dx * .05); for (let i = 2; i <= n; i++) { const hw = (i - 1) * dx / 2, yy = y + (i - 1) * dy; c.beginPath(); c.moveTo(x - hw, yy); c.quadraticCurveTo(x, yy + dy * .14, x + hw, yy); c.stroke(); }
  barisan(n, (i, j) => lampu(c, x + (j - (i - 1) / 2) * dx, y + (i - 1) * dy, r, on(i, j), col, f, i * 50 + j));
}
const kamera = (c, z, x, y, fn) => { c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-x, -y); fn(); c.restore(); };
const nyala = (f, t0, per = 1) => (i, j) => cl((f - t0 - i * per) / 3);
const tengah = (c, t, v, s, f, f0, y, o = {}, col = Wh, at = W / 2) => letters(c, t, f, f0, cx(t, v, s, at), y, s, v, col, o);

// ---------- SOAL ----------
shot(1.95, 3.32, 'cut', 1, (c, f, at) => bicara(c, f, 1.95, { z: 1, x: 0, y: 0 }, {
  belakang: c => { pohon(c, f, 262, 250, 26, 42, { on: nyala(f, 0, .7) }); letters(c, 'Pohon', f, at(2.12), 440, 330, 210); letters(c, 'Natal ini', f, at(2.38), 500, 490, 170, 'serif', Y); } }));
bunyi(1.97, 'kerlip', .55);
shot(3.32, 5.05, 'cut', 1, (c, f, at) => bicara(c, f, 3.32, { z: 1.12, x: -65, y: 0 }, { garis: f > 1 ? 1 : 0,
  belakang: c => hero(c, '25', f, at(3.39), cx('25', 'sans', 800), 700, 800, { far: 1 }),
  depan: c => { letters(c, 'baris', f, at(3.97), 44, 930, 170); letters(c, 'lampu', f, at(4.31), 40, 1046, 120, 'sans'); } }));
bunyi(3.39, 'hentak'); bunyi(4.31, 'tik');

const DX = 34, DY = 46;
const puncak = (n, t0, t1, kata, z) => (c, f, at) => { // kamera dekat di baris ke-n
  const zz = z * (1 + f * .0016), ky = (n - 1) * DY - 22 - f * .06; ruang(c, f * .8, f * 1.2);
  kamera(c, zz, f * .05, ky, () => { pohon(c, f, 0, 0, DX, DY, { on: i => i < n ? .55 : i == n ? cl((f - at(t1) + 3) / 3) : 0 }); });
  vinyet(c); deret(c, f, 70, 340, [['baris', 'serif', 170, Wh, at(t0)], [kata, 'serif', 170, Y, at(t0 + .28)]]);
  hero(c, n + ' lampu', f, at(t1), cx(n + ' lampu', 'sans', 250), 590, 250, { fin: Wh });
  const w = (n * DX + 26) * zz, yy = H / 2 + ((n - 1) * DY - ky) * zz; mark(c, 'ring', f, at(t1) + 8, W / 2 - w / 2 - f * .05 * zz, yy - 105, w, 210, { dur: 12 });
};
shot(5.05, 7.08, 'left', 0, puncak(1, 5.27, 6.12, 'pertama', 4.6));
shot(7.08, 8.93, 'top', 0, puncak(2, 7.2, 7.91, 'kedua', 4.6));
bunyi(6.12, 'lonceng', 1); bunyi(7.91, 'lonceng', 2);
shot(8.93, 10.9, 'cut', 0, (c, f, at) => {
  const k = io(f / 34), z = mix(4.2, .8, k) * (1 + Math.max(0, f - 34) * .0012), ky = mix(60, 690, k), t0 = at(9.05), t1 = at(10.12); ruang(c, 0, -k * 160);
  const n = Math.floor(cl(3 + (f - t0) / (t1 - t0) * 22, 2, 25));
  if (f < at(10.08)) { const s = String(n); c.save(); c.globalAlpha = .9; c.font = FONT.sans(780); c.fillStyle = S; c.fillText(s, cx(s, 'sans', 780), 730); c.restore(); } else hero(c, '25', f, at(10.08), cx('25', 'sans', 780), 730, 780, {});
  kamera(c, z, 0, ky, () => pohon(c, f, 0, 0, DX, DY, { on: i => i < 3 ? .8 : cl((n - i + 1) * (f >= t0)) })); vinyet(c);
  caption(c, [['terus', at(9.01)], ['sampai', at(9.27)], ['baris', at(9.67)], ['ke-25', at(9.96)]], f, 1476, 78);
});
bunyi(9.05, 'naik'); bunyi(10.08, 'hentak');
shot(10.95, 12.15, 'whip', 1, (c, f, at) => bicara(c, f, 10.95, { z: 1.2, x: -130, y: -70, d: .03 }, { garis: f > 12 ? 2 : f > 1 ? 1 : 0,
  belakang: c => { letters(c, 'totalnya', f, at(11.08), 90, 330, 190); hero(c, 'berapa?', f, at(11.48), cx('berapa?', 'sans', 280), 565, 280, { fin: Wh }); } }));
bunyi(11.48, 'hentak');

// ---------- JAWABAN ----------
shot(12.72, 14.98, 'cut', 1, (c, f, at) => bicara(c, f, 12.72, { z: 1, x: 0, y: 0 }, { garis: f > at(14.22) ? 1 : 0, col: S,
  belakang: c => { const s = 330, w = wid('25×26', 'sans', s) + 60, x = (W - w) / 2, a = wid('25', 'sans', s), b = wid('×', 'sans', s); letters(c, 'cukup', f, at(12.85), 100, 290, 170);
    hero(c, '25', f, at(13.25), x, 560, s); hero(c, '×', f, at(13.96), x + a + 30, 560, s, { fin: Wh }); hero(c, '26', f, at(14.22), x + a + b + 60, 560, s); } }));
bunyi(13.25, 'hentak'); bunyi(13.96, 'tik'); bunyi(14.22, 'hentak');
const pecahan = (c, f, y, s, t = {}) => { // 25 × 26 di atas garis, 2 di bawah
  const T = '25 × 26', x = cx(T, 'sans', s); c.font = FONT.sans(s); c.fillStyle = Wh; lay(T, 'sans', s).forEach(l => { c.fillStyle = l.ch == '×' ? Y : Wh; c.fillText(l.ch, x + l.x, y); }); return [x, wid(T, 'sans', s)]; };
shot(14.98, 16.5, 'top', 0, (c, f, at) => { ruang(c, f * .7, f * 1.5); kamera(c, 1 + f * .0016, W / 2, H / 2 + f * .5, () => {
  deret(c, f, 150, 420, [['lalu', 'serif', 190, Wh, at(15.2)], ['bagi', 'serif', 190, Y, at(15.62)]]);
  const [x, w] = pecahan(c, f, 800, 260); mark(c, 'under', f, at(15.5), x - 20, 890, w + 40, 0, { dur: 10, lw: 16 }); hero(c, '2', f, at(15.89), cx('2', 'sans', 520), 1360, 520, { far: 1 }); }); vinyet(c); });
bunyi(15.5, 'coret'); bunyi(15.89, 'hentak');
shot(16.5, 19.08, 'right', 0, (c, f, at) => { const k = io((f - at(17.45) + 4) / 12); ruang(c, -f * .6, f * 1.2 + k * 200); kamera(c, 1 + f * .0012, W / 2, H / 2, () => {
  letters(c, 'hasilnya', f, at(16.63), 110, 380, 190);
  c.save(); c.translate(400, 660); c.scale(.62, .62); c.translate(-W / 2, 0); const [x, w] = pecahan(c, f, 0, 260); mark(c, 'under', 99, 0, x - 20, 90, w + 40, 0, { lw: 16 }); c.font = FONT.sans(260); c.fillStyle = Wh; c.fillText('2', cx('2', 'sans', 260), 330); c.restore();
  if (f >= at(17.2)) letters(c, '=', f, at(17.2), 800, 770, 240, 'sans');
  hero(c, '325', f, at(17.45), cx('325', 'sans', 560), 1310, 560, { far: 1 }); letters(c, 'lampu', f, at(18.48), 560, 1520, 176); mark(c, 'under', f, at(18.55), 100, 1390, 440); }); vinyet(c); });
bunyi(17.45, 'besar'); bunyi(18.5, 'coret');

// ---------- ALASAN ----------
shot(19.82, 21.0, 'streak', 1, (c, f, at) => bicara(c, f, 19.82, { z: 1.12, x: -60, y: 0, d: .03 }, { garis: f > 4 ? 1 : 0, col: Y,
  belakang: c => { hero(c, 'kenapa', f, at(19.95), cx('kenapa', 'serif', 400), 440, 400, { v: 'serif', fin: Wh }); tengah(c, 'begitu?', 'sans', 220, f, at(20.27), 668, {}, Y, 440); } }));
bunyi(19.95, 'hentak');
const tx = 19.4, ty = 33, T0 = 640;
function dua(c, f, k = {}) { // k: masuk, putar, geser, luruh, mati
  const { masuk = 1, putar = 1, geser = 0, kotak = 0, mati = 0, nyalaB = 1 } = k, sp = 34, xA = mix(288, 540 - 6.5 * tx, geser), xB = mix(792, 540 + 6.5 * tx, geser) + (1 - masuk) * 700, cyB = T0 + 12 * ty, a = 1 - cl(kotak * 1.6);
  if (a > 0) { daun(c, xA, T0, tx, ty, 25, HIJAU, a); c.save(); c.translate(xB, cyB); c.rotate(Math.PI * putar); c.translate(-xB, -cyB); daun(c, xB, T0, tx, ty, 25, BIRU, a * (1 - mati)); c.restore(); }
  const kx = W / 2 - 12.5 * sp, ky = T0 - 10;
  barisan(25, (i, j) => lampu(c, mix(xA + (j - (i - 1) / 2) * tx, kx + j * sp, kotak), mix(T0 + (i - 1) * ty, ky + (i - 1) * sp, kotak), mix(6.2, 9.5, kotak), 1, Y, f, i * 50 + j));
  const co = Math.cos(Math.PI * putar), si = Math.sin(Math.PI * putar);
  if (mati < 1) barisan(25, (i, j) => { const u = (j - (i - 1) / 2) * tx, v = (i - 13) * ty, bx = xB + u * co - v * si, by = cyB + u * si + v * co, I = 26 - i, J = 25 - j; c.globalAlpha = 1 - mati; lampu(c, mix(bx, kx + J * sp, kotak), mix(by, ky + (I - 1) * sp, kotak), mix(6.2, 9.5, kotak), nyalaB, S, f, i * 61 + j); c.globalAlpha = 1; });
}
shot(21.0, 24.72, 'left', 0, (c, f, at) => {
  const e = at(23.62), p = io((f - at(22.85)) / 11), g = io((f - e) / 7), q = io((f - at(24.05)) / 14); ruang(c, f * .8, f * .5); kamera(c, 1 + f * .0004, W / 2, H / 2, () => {
    dua(c, f, { masuk: out((f - at(21.85)) / 9), putar: p, geser: g, kotak: q });
    deret(c, f, 70, 330, [['gabungkan', 'serif', 148, Wh, at(21.19)], ['dengan', 'serif', 148, Wh, at(21.61)]], { end: e }, .2); letters(c, 'pohon kembarnya', f, at(21.9), 70, 480, 126, 'sans', S, { end: at(22.8) });
    if (f >= at(22.85) && f < e) { c.save(); const w = wid('dibalik', 'sans', 210); c.translate(W / 2, 445); c.rotate(Math.PI * (1 + p)); c.font = FONT.sans(210); c.fillStyle = Y; lay('dibalik', 'sans', 210).forEach(l => c.fillText(l.ch, l.x - w / 2, 62)); c.restore(); }
    deret(c, f, 70, 420, [['setiap baris', 'serif', 180, Wh, at(23.78)], ['jadi', 'serif', 180, Y, at(24.58)]]);
    if (q >= 1) mark(c, 'ring', f, at(24.05) + 14, 78, 612, 924, 48, { dur: 10, lw: 7 });
  }); vinyet(c); });
bunyi(21.85, 'desis', .5); bunyi(22.85, 'putar', .3); bunyi(23.85, 'tempel'); bunyi(24.1, 'naik2');
shot(24.72, 26.12, 'cut', 0, (c, f, at) => { ruang(c, f * .5, -f); kamera(c, 1 + f * .0015, W / 2, H / 2, () => { // lima baris pertama direnggangkan
  hero(c, '26', f, at(24.99), 60, 690, 620, { fin: Wh, far: 1 }); letters(c, 'lampu', f, at(25.59), 734, 690, 100, 'sans', Y);
  for (let i = 1; i <= 5; i++) { const y = 830 + (i - 1) * 132, k = f - (i - 1) * 3; for (let j = 0; j < 26; j++) lampu(c, 90 + j * 36, y + (1 - out((k - j * .2) / 6)) * 30, 11, cl((k - j * .2) / 4), j < i ? Y : S, f, i * 40 + j);
    letters(c, `${i}`, f, 4 + (i - 1) * 3, 84, y + 76, 58, 'hand', Y); letters(c, `+ ${26 - i} = 26`, f, 6 + (i - 1) * 3, 84 + Math.max(60, i * 36), y + 76, 58, 'hand', '#b9ceff'); } }); vinyet(c, .4); });
bunyi(24.99, 'besar'); for (let i = 0; i < 5; i++) bunyi(24.76 + i * .1, 'tik');
shot(26.12, 27.85, 'top', 0, (c, f, at) => { ruang(c, -f * .6, f * .6); kamera(c, 1 + f * .0008, W / 2, H / 2, () => {
  c.save(); c.translate(38, 0); dua(c, f, { geser: 1, kotak: 1 }); c.restore();
  letters(c, 'dan ada', f, at(26.25), 70, 290, 150); hero(c, '25', f, at(26.76), 60, 560, 350); letters(c, 'baris', f, at(27.28), 500, 560, 230, 'sans');
  mark(c, 'brace', f, at(26.6), 78, 618, 0, 840, { dur: 16, lw: 8 }); const n = Math.min(25, Math.floor((f - at(26.45)) * .9)); if (n > 0) { c.save(); c.globalAlpha = .35; c.fillStyle = Wh; c.globalCompositeOperation = 'overlay'; c.fillRect(134, 612 + (n - 1) * 34, 900, 34); c.restore(); }
  letters(c, '26 × 25 = 650', f, at(27.35), 560, 300, 62, 'hand', Wh, { rot: 5 }); }); vinyet(c, .4); });
bunyi(26.76, 'hentak'); bunyi(26.6, 'coret');
shot(28.3, 29.28, 'cut', 1, (c, f, at) => bicara(c, f, 28.3, { z: 1.06, x: -40, y: -112, d: .02 }, { gelap: .8,
  depan: c => caption(c, [['jadi', at(28.42)], ['karena', at(28.82)], ['itu', at(29.1)]], f, 1476, 92) }));
shot(29.28, 32.35, 'right', 0, (c, f, at) => { const m = io((f - at(31.2)) / 10), u = 1 - io((f - at(29.3)) / 14); ruang(c, f * .6, f * .6); kamera(c, 1 + f * .0008, W / 2, H / 2, () => {
  dua(c, f, { geser: u, kotak: u, mati: m * .92, nyalaB: 1 - m }); const e = at(30.2);
  letters(c, 'ada', f, at(29.31), 70, 330, 170, 'serif', Wh, { end: e }); letters(c, 'dua pohon', f, at(29.49), 70, 500, 200, 'sans', Y, { end: e });
  letters(c, 'maka hasilnya', f, at(30.25), 70, 330, 160); letters(c, 'dibagi', f, at(30.94), 70, 540, 200, 'serif', Y); hero(c, '2', f, at(31.26), 575, 592, 360, { fin: Wh });
  mark(c, 'strike', f, at(31.26), 610, 1290, 420, -640, { dur: 8, lw: 15 }); letters(c, '650 : 2 = 325', f, at(31.4), 545, 1456, 70, 'hand', Wh, { rot: 4 }); }); vinyet(c, .4); });
bunyi(29.35, 'desis'); bunyi(31.26, 'hentak'); bunyi(31.3, 'coret');

// ---------- PENUTUP ----------
shot(32.85, 34.72, 'whip', 1, (c, f, at) => bicara(c, f, 32.85, { z: 1, x: 0, y: 0 }, {
  belakang: c => { pohon(c, f, 250, 230, 16, 29, { n: 40, on: nyala(f, -4, .8) }); letters(c, 'kalau pohonnya', f, at(32.96), 372, 250, 112); hero(c, '40', f, at(33.77), 362, 530, 350, { far: 1, fin: Wh }); }, depan: c => letters(c, 'baris', f, at(34.2), 768, 530, 136, 'serif', Y) }));
bunyi(32.9, 'kerlip'); bunyi(33.77, 'hentak');
shot(34.72, 35.95, 'cut', 1, (c, f, at) => bicara(c, f, 34.72, { z: 1.2, x: -130, y: -70, d: .03 }, { garis: f > 14 ? 2 : f > 1 ? 1 : 0,
  belakang: c => { letters(c, 'lampunya', f, at(34.87), 90, 330, 190); hero(c, 'berapa?', f, at(35.26), cx('berapa?', 'sans', 280), 565, 280); } }));
bunyi(35.26, 'hentak');
shot(35.95, 38.35, 'scribble', 37.65, (c, f, at) => bicara(c, f, 35.95, { z: 1, x: 0, y: 0, d: .02, maks: 37.65 }, {
  belakang: c => { letters(c, 'tulis di', f, at(36.15), 90, 230, 160); hero(c, 'komen', f, at(36.52), cx('komen', 'sans', 310), 530, 310, { fin: Y }); mark(c, 'ring', f, at(36.52) + 13, 46, 262, 988, 350, { dur: 14, col: Wh, lw: 10 }); },
  depan: c => letters(c, '40 baris = ?', f, at(36.9), 600, 225, 60, 'hand', Wh, { rot: 4 }) }));
bunyi(36.52, 'besar'); bunyi(37.0, 'coret');
