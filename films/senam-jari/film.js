// HAWREIREI — "Senam Jari!" atas perkalian, bawah tangannya; penonton menirukan sampai jarinya terbiasa. Tanpa narasi, tanpa pelajaran. 9:16, gaya rumah.
// Soal dan jadwal di soal.js (dipakai juga oleh mix.py); gambar hanya bergantung pada t.
const DUR = 65.0;
window.DURATION = DUR;
const T = {
  kosong: 0
};
const W = 1080, H = 1920, C = { ink: '#2B2219', cream: '#FBF3DF', cap: '#F5E9C4', red: '#C8463A', yel: '#F2B632', blue: '#2D5F8A', green: '#5E9A5A', ani: '#E2A93B', budi: '#4F86B5' };
const KERTAS = [['#F1E9D6', '95,147,166'], ['#DCEBEC', '45,95,138'], ['#F6DFCB', '170,90,70'], ['#DFE9CC', '80,130,90'], ['#2C5B84', '200,225,245']];

// ---------------------------------------------------------------- alat
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, ramp = (t, a, b) => clamp((t - a) / (b - a));
const io = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, out = u => 1 - Math.pow(1 - u, 3), el = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-5.5 * u) * Math.cos(u * Math.PI * 3.1);
const twos = t => Math.floor(t * 12 + 1e-6) / 12;
function rng(s) { s >>>= 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const cv = document.getElementById('c'), MAIN = cv.getContext('2d'); let g = MAIN, NOW = 0, TXT = [];
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mix = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), u)).toString(16).padStart(2, '0')).join('');

// ---------------------------------------------------------------- garis tinta tangan
const lama = () => Math.floor(NOW * 8);                                            // garis "mendidih" 8 kali per detik
function jalur(pts, seed = 1, amp = 1.6, tutup = true) { const r = rng(seed * 7919 + (lama() % 3) * 131 + 17); g.beginPath(); const n = pts.length;
  for (let i = 0; i < n + (tutup ? 1 : 0); i++) { const p = pts[i % n]; if (!i) { g.moveTo(p[0], p[1]); continue; } const a = pts[i - 1]; g.quadraticCurveTo((a[0] + p[0]) / 2 + (r() - .5) * amp * 3, (a[1] + p[1]) / 2 + (r() - .5) * amp * 3, p[0], p[1]); } if (tutup) g.closePath(); }
function kertas(pts, fill, lw = 5, seed = 1) { jalur(pts, seed); g.fillStyle = fill; g.fill(); if (lw) { g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = C.ink; g.stroke(); } }
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
function teks(s, x, y, size, col = C.ink, o = {}) { g.save(); g.font = `${size}px ${o.font || 'Lilita'}`; g.textAlign = o.align || 'center'; g.textBaseline = 'alphabetic'; if (o.sp) g.letterSpacing = o.sp + 'px';
  if (o.tepi) { g.lineJoin = 'round'; g.lineWidth = size * (o.tw || .15); g.strokeStyle = o.tepi; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); const w = g.measureText(s).width; g.restore();
  const M = g.getTransform(), k = Math.hypot(M.a, M.b), px = x - (o.align === 'left' ? 0 : w / 2), py = y - size * .8;
  if (size * k >= 36) TXT.push({ s, x: M.a * px + M.c * py + M.e, y: M.b * px + M.d * py + M.f, w: w * k, h: size * k, a: g.globalAlpha }); return w; }
// rumus: tiap potongan [teks, warna]
function rumus(parts, x, y, size) { g.save(); g.font = `${size}px Lilita`; const ws = parts.map(([s, , up]) => { g.font = `${up ? size * .58 : size}px Lilita`; return g.measureText(s).width; }); let cx = x - ws.reduce((a, b) => a + b, 0) / 2; g.restore();
  parts.forEach(([s, col, up], i) => { teks(s, cx, y - (up ? size * .42 : 0), up ? size * .58 : size, col, { align: 'left', tepi: col === C.ink ? null : C.ink }); cx += ws[i]; }); }
function pil(s, x, y, size, col) { g.save(); g.font = `${size}px Lilita`; g.letterSpacing = '3px'; const w = g.measureText(s).width + size * 1.2, h = size * 1.5; g.fillStyle = col; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill(); g.restore(); teks(s, x + 1, y + size * .35, size, C.cream, { sp: 3 }); return w; }

// ---------------------------------------------------------------- stiker dan tangan
const IMG = {}, akar = '../../hawreirei-style/';
const HOST = { tantang: ['template/sprites30/p03', 510], pikir: ['template/sprites30/p01', 510], ide: ['template/sprites30/p02', 510], jempol: ['template/sprites30/p06', 510], tepuk: ['template/sprites30/p18', 510], sorak: ['template/sprites/hw_2', 361], tanya: ['template/sprites30/p17', 510], angkat: ['template/sprites/hw_4', 361], silang: ['template/sprites30/p24', 510] };
// (titik b/l tidak dipakai di film ini) tangan kiri layar (ibu jari ke dalam); kanan = cermin. px = tengah pergelangan, b = ujung jari berdiri, l = jari terlipat (piksel gambar)
const TGN = [
  { f: 'fist_a', w: 207, h: 335, px: 92, b: [], l: [] },
  { f: 'one_a', w: 186, h: 397, px: 102, b: [[105, 26]], l: [[27, 182], [58, 166], [89, 148], [122, 182]] },
  { f: 'two_a', w: 173, h: 400, px: 91, b: [[40, 27], [145, 33]], l: [[27, 190], [58, 164], [108, 182]] },
  { f: 'three_b', w: 171, h: 412, px: 70, balik: 1, b: [[22, 46], [86, 27], [148, 46]], l: [[30, 192], [102, 208]] },
  { f: 'four_a', w: 200, h: 408, px: 111, b: [[19, 88], [64, 44], [117, 27], [170, 44]], l: [[142, 184]] },
  { f: 'open_a', w: 242, h: 404, px: 110, b: [], l: [] },
];
function stiker(im, x, kaki, tinggi, o = {}) { if (!im) return; const k = tinggi / (o.badan || im.height), w = im.width * k, h = im.height * k; g.save(); g.translate(x, kaki); if (o.rot) g.rotate(o.rot); g.scale(o.sx || 1, o.sy || 1); g.drawImage(im, -w / 2, -h, w, h); g.restore(); }
function bayang(x, y, rx, a = .28) { g.save(); g.globalAlpha *= a; g.fillStyle = '#1E140A'; g.beginPath(); g.ellipse(x, y, rx, rx * .2, 0, 0, 7); g.fill(); g.restore(); }

// ---------------------------------------------------------------- dunia: lembar kertas bergeser tiap gerakan
const GESER = [...[...TUTOR, TANYA, ...INTRO].map(v => [v.t, 1200, .2]), ...Q.map(q => [q.t, 300, q.habis - q.t > .6 ? .2 : .14])];
GESER.push([AKHIR, 2400 - GESER.reduce((a, v) => a + v[1], 0) % 1200, .2]);                 // total kelipatan 1200 supaya kertas dan penggaris menyambung saat loop
const dunX = t => GESER.reduce((a, [v, d, w]) => a + d * io(ramp(t, v - w * .5, v + w)), 0);
function kertasDunia(t) { const X = dunX(t); let a = KERTAS[0][0], m = 0; INTRO.forEach((v, r) => { a = mix(a, KERTAS[r][0], ramp(t, v.t - .12, v.t + .2)); }); a = mix(a, KERTAS[0][0], ramp(t, AKHIR - .18, AKHIR + .27)); m = ramp(t, INTRO[4].t - .1, INTRO[4].t + .2) * (1 - ramp(t, AKHIR - .1, AKHIR + .2));
  g.fillStyle = '#7B5A3C'; g.fillRect(0, 1600, W, 320); for (let i = -1; i < 6; i++) { g.strokeStyle = 'rgba(43,24,10,.35)'; g.lineWidth = 3; g.beginPath(); const y = 1690 + i * 62; g.moveTo(0, y); g.bezierCurveTo(300, y + 14 * Math.sin(i), 700, y - 12, W, y + 6); g.stroke(); }
  g.save(); g.shadowColor = 'rgba(20,12,4,.5)'; g.shadowBlur = 30; g.shadowOffsetY = 16; g.fillStyle = a; g.fillRect(-60, 0, W + 120, 1640); g.restore();
  const gr = m > .5 ? KERTAS[4][1] : KERTAS[0][1]; for (let x = -(X % 300) - 300; x < W + 60; x += 60) { const b = Math.round((x + X % 300) / 60) % 5 === 0; g.strokeStyle = `rgba(${gr},${b ? .42 : .2})`; g.lineWidth = b ? 2.6 : 1.5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1640); g.stroke(); }
  for (let y = 20, i = 0; y < 1640; y += 60, i++) { g.strokeStyle = `rgba(${gr},${i % 5 === 0 ? .42 : .2})`; g.lineWidth = i % 5 ? 1.5 : 2.6; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  for (let x = -(X % 100) - 50; x < W + 100; x += 100) { g.fillStyle = 'rgba(43,34,25,.75)'; g.beginPath(); g.ellipse(x, 62, 15, 17, 0, 0, 7); g.fill(); g.lineCap = 'round'; g.lineWidth = 11; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(x, 62); g.quadraticCurveTo(x - 16, 10, x + 4, -20); g.stroke(); g.lineWidth = 6; g.strokeStyle = '#D9B158'; g.stroke(); g.lineCap = 'butt'; }
  // penggaris di tepi bawah kertas
  kertas(rect(-60, 1668, W + 120, 92), '#D9B158', 5, 4); for (let x = -(X % 300), i = 0; x < W + 20; x += 20, i++) { const b = i % 5 === 0; g.lineWidth = b ? 4 : 2; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(x, 1670); g.lineTo(x, b ? 1706 : 1690); g.stroke(); }
  for (let x = -(X % 1200), i = 0; x < W + 1200; x += 100, i++) if (x > -40 && x < W + 40) { g.font = '28px Lilita'; g.textAlign = 'center'; g.fillStyle = C.ink; g.fillText(String(i % 12), x + 2, 1742); } }
function kartu(w, h, rot, isi, x = KX, y = KY, sy = 1) { g.save(); g.translate(x, y); g.rotate(rot * Math.PI / 180); g.scale(1, sy); g.save(); g.shadowColor = 'rgba(30,20,10,.45)'; g.shadowBlur = 16; g.shadowOffsetX = 7; g.shadowOffsetY = 11; g.fillStyle = C.cream; g.fillRect(-w / 2, -h / 2, w, h); g.restore();
  g.save(); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip(); g.fillStyle = '#F6EEDB'; g.fillRect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18); g.strokeStyle = 'rgba(95,147,166,.22)'; g.lineWidth = 1.6; for (let i = -w / 2 + 40; i < w / 2; i += 40) { g.beginPath(); g.moveTo(i, -h / 2); g.lineTo(i, h / 2); g.stroke(); } for (let i = -h / 2 + 40; i < h / 2; i += 40) { g.beginPath(); g.moveTo(-w / 2, i); g.lineTo(w / 2, i); g.stroke(); } g.restore();
  jalur(rect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18), 51, 1); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); isi(); g.restore(); }
const KX = 612, KY = 300;
const masuk = (t, v, d = .3) => el(clamp((t - v) / d));

function gambarTangan(n, x, y, k, cermin, rot = 0) { const h = TGN[n]; g.save(); g.translate(x, y); g.rotate(rot); g.scale(cermin ? -k : k, k); g.shadowColor = 'rgba(30,18,6,.35)'; g.shadowBlur = 14; g.shadowOffsetX = 8; g.shadowOffsetY = 8; if (h.balik) { g.scale(-1, 1); g.drawImage(IMG[h.f], -(h.w - h.px), -h.h); } else g.drawImage(IMG[h.f], -h.px, -h.h); g.restore(); }

// ---------------------------------------------------------------- tangan: kiri = angka pertama, kanan = angka kedua
// saat cara hitung, tangan mengecil dan naik supaya kartu langkah muat di bawahnya
const kecil = t => io(ramp(t, 2.9, 3.25)) * (1 - io(ramp(t, TANYA.t - .05, TANYA.t + .3)));
const TATA = t => { const k = kecil(t); return { k, HX: [lerp(300, 318, k), lerp(780, 762, k)], HK: lerp(1.56, 1.3, k), HB: lerp(1150, 1030, k) }; };
const POSE = [[[-9, 2]], [[-9, 3]]];
for (const s of [0, 1]) POSE[s].push([TANYA.t, 5], [TANYA.t + .5, 0]);
for (const v of INTRO) for (const s of [0, 1]) POSE[s].push([v.t, 5], [v.t + .5, 0]);
for (const q of [...TUTOR, ...Q]) { if (q.kiri > q.t) for (const s of [0, 1]) POSE[s].push([q.t, 0]); POSE[0].push([q.kiri, q.x]); POSE[1].push([q.kanan, q.y]); }
for (const s of [0, 1]) { for (let k = 0; k < 7; k++) POSE[s].push([AKHIR + k * .5, k % 2 ? 0 : 5]); POSE[s].push([BALIK, s + 2]); POSE[s].sort((a, b) => a[0] - b[0]); }
const kini = t => Q.find(q => t >= q.t && t < q.habis), babakKini = t => INTRO.find(v => t >= v.t && t < v.habis), tutorKini = t => TUTOR.find(v => t >= v.t && t < v.habis), tanyaKini = t => t >= TANYA.t && t < TANYA.habis;
function label(s, t) { const { HX, HB, k } = TATA(t), q = kini(t), tu = tutorKini(t), hook = t < 3 || t >= BALIK, y = HB + 14; let p;
  if (tu) p = [[`${s ? tu.c : tu.a} − 5 = `, C.ink], ...(t >= (s ? tu.kanan : tu.kiri) ? [[(s ? tu.y : tu.x) + '', C.yel], [' jari', C.ink]] : [['?', C.red]])];
  else if (hook || q) { const a = hook ? 7 + s : s ? q.c : q.a, buka = hook || t >= (s ? q.kanan : q.kiri); p = [[a + '', C.yel], [' → ', C.ink], ...(buka ? [[a - 5 + '', C.yel], [' jari', C.ink]] : [['?', C.red]])]; } else p = [[s ? 'kanan' : 'kiri', C.ink]];
  kertas(rect(HX[s] - 205, y - 54, 410, 108), C.cream, 6, 60 + s); g.fillStyle = s ? C.ani : C.budi; g.fillRect(HX[s] - 199, y - 48, 18, 96); g.fillRect(HX[s] + 181, y - 48, 18, 96); rumus(p, HX[s], y + 20, lerp(66, 54, k)); }
function lencana(x, y, s, col, u) { if (u <= 0) return; const k = el(u / .3); g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.arc(0, 0, 31, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); teks(String(s), 0, 15, 42, C.cream, { tepi: C.ink, tw: .16 }); g.restore(); }
function tangan(t) { const { HX, HK, HB } = TATA(t), tu = tutorKini(t), tq = Math.floor(t * 24 + 1e-4) / 24, q = kini(t) || tu, ayun = Math.abs(Math.sin(Math.PI * t * 2));
  for (const s of [0, 1]) { let p = POSE[s][0]; for (const v of POSE[s]) if (v[0] <= tq + 1e-4) p = v; const u = tq - p[0], tunggu = q && t < (s ? q.kanan : q.kiri), pop = p[0] < 0 ? 1 : 1 + .06 * Math.exp(-u * 10) * Math.cos(u * 26), naik = (p[0] < 0 ? 0 : 26 * Math.exp(-u * 11)) + ayun * (tunggu ? 20 : 9);
    if (p[0] >= 0 && u < .2 && p[1]) { g.save(); g.globalAlpha = 1 - u / .2; g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = s ? C.ani : C.budi; for (let i = 0; i < 9; i++) { const a = -Math.PI * (i + .5) / 9, r = 250 + u * 420; g.beginPath(); g.moveTo(HX[s] + Math.cos(a) * r * .8, HB - 260 + Math.sin(a) * r); g.lineTo(HX[s] + Math.cos(a) * (r + 46) * .8, HB - 260 + Math.sin(a) * (r + 46)); g.stroke(); } g.restore(); }   // garis hentak
    g.save(); g.beginPath(); g.rect(0, 0, W, HB - 4); g.clip(); g.translate(HX[s], HB + 40 - naik); g.scale(1, pop); const rot = .03 * Math.sin(t * Math.PI + s * 2); gambarTangan(p[1], 0, 0, HK, s === 1, rot); g.rotate(rot); g.scale(s ? -HK : HK, HK); const M = g.getTransform(), h = TGN[p[1]]; g.restore();
    if (tu && p[1]) { const pt = ([x, y]) => [M.a * (x - h.px) + M.c * (y - h.h) + M.e, M.b * (x - h.px) + M.d * (y - h.h) + M.f], urut = L => s ? [...L].reverse() : L;   // kanan dicermin: tetap dihitung dari kiri ke kanan
      urut(h.b).forEach((c, i) => lencana(...pt(c), (s ? tu.x : 0) + i + 1, C.yel, t - tu.hb - ((s ? tu.x : 0) + i) * tu.db)); urut(h.l).forEach((c, i) => lencana(...pt(c), i + 1, C.green, t - tu.hl - ((s ? 5 - tu.x : 0) + i) * tu.dl)); } }
  kertas(rect(70, HB - 4, 940, 36), '#B98B57', 5, 90); label(0, t); label(1, t); }

// ---------------------------------------------------------------- kartu soal dan ketukan
const muncul = (t, v, d = .22) => lerp(.35, 1, el(ramp(t + .04, v, v + d + .04)));
function langkah(sx, judul, kecil, besar, col, t, v, hasil) { if (t < v) return; const k = masuk(t, v), p = t >= hasil ? 1 + .08 * Math.exp(-(t - hasil) * 8) * Math.cos((t - hasil) * 24) : 1; g.save(); g.translate(sx, 1222); g.scale(k * p, k * p); g.save(); g.shadowColor = 'rgba(30,20,10,.4)'; g.shadowBlur = 12; g.shadowOffsetX = 5; g.shadowOffsetY = 8; g.fillStyle = C.cream; g.fillRect(-160, -122, 320, 244); g.restore(); kertas(rect(-160, -122, 320, 244), C.cream, 5, 70 + sx);
  g.fillStyle = col; g.fillRect(-157, -119, 314, 62); g.lineWidth = 4; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(-158, -57); g.lineTo(158, -57); g.stroke(); teks(judul, 0, -74, 38, C.cream, { tepi: C.ink, tw: .14, sp: 2 }); teks(kecil, 0, -8, 44, C.ink); teks(String(besar), 0, 102, 112, col, { tepi: C.ink, tw: .13 }); g.restore(); }
function hitung(q, t) { langkah(365, 'PULUHAN', `${q.x} + ${q.y} = ${q.x + q.y}`, (q.x + q.y) * 10, C.yel, t, q.pul, q.buka); langkah(715, 'SATUAN', `${5 - q.x} × ${5 - q.y}`, (5 - q.x) * (5 - q.y), C.green, t, q.sat, q.buka);
  if (t >= q.sat) { const k = masuk(t, q.sat + .05); g.save(); g.translate(540, 1222); g.scale(k, k); g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fillStyle = C.red; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); teks('+', 0, 21, 62, C.cream); g.restore(); } }
function atas(t) { const tu = tutorKini(t), q = kini(t) || tu, v = babakKini(t);
  if (tu) hitung(tu, t); if (tanyaKini(t)) return kartu(740, 250, .8, () => teks('SUDAH BISA?', 0, 38, 104, C.red, { tepi: C.ink, tw: .12 }), KX, KY, muncul(t, TANYA.t));
  if (t < 3) return judul(1); if (t >= BALIK) return judul(muncul(t, BALIK)); if (t >= AKHIR) return penutup(muncul(t, AKHIR));
  if (v) { const s = BABAK[v.r].nama; return kartu(740, 250, .8, () => { teks('BABAK ' + (v.r + 1), 0, -28, 58, C.ink, { sp: 4 }); teks(s, 0, 80, s.length > 9 ? 94 : 114, C.red, { tepi: C.ink, tw: .12, sp: 2 }); }, KX, KY, muncul(t, v.t)); }
  const b = t >= q.buka, u = t - q.buka, k = b && q.r < 4 ? 1 + .12 * Math.exp(-u * 9) * Math.cos(u * 26) : 1, lebar = q.a > 9 && q.c > 9 ? 122 : q.a > 9 || q.c > 9 ? 136 : 150;
  kartu(740, 250, .8, () => { g.save(); g.scale(k, k); rumus([[q.a + '', C.yel], [' × ', C.ink], [q.c + '', C.yel], [' = ', C.ink], [b ? q.hasil + '' : '?', b ? '#7CC076' : C.red]], 0, 48, lebar); g.restore(); }, KX, KY, muncul(t, q.t, q.r === 4 ? .12 : .22));
  if (tu) return pil(tu.pil, KX, KY - 138, 40, C.blue);
  pil(BABAK[q.r].nama, KX - 200, KY - 138, 38, C.red); pil(`${q.n} / ${Q.length}`, KX + 245, KY - 138, 38, C.ink); }
function ketukan(t) { if (t < INTRO[0].t || t >= AKHIR) return; const v = INTRO.filter(v => t >= v.t - 1e-4).pop(), k = (Math.floor((t - v.habis) * 2 + 1e-4) + 8) % 4, u = (t * 2) % 1, m = t > INTRO[4].t; for (let i = 0; i < 4; i++) { const on = i === k, r = on ? 21 + 9 * Math.exp(-u * 5) : 15; g.beginPath(); g.arc(W / 2 - 102 + i * 68, 1302, r, 0, 7); g.fillStyle = on ? C.red : m ? '#7FA3C2' : '#CDBE9C'; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); } }
function judul(sy) { kartu(930, 340, -1, () => { pil('ATAS SOALNYA · BAWAH JARINYA', 0, -108, 38, C.ink); teks('SENAM JARI!', 0, 42, 150, C.red, { tepi: C.ink, tw: .12 }); rumus([['7', C.yel], [' × ', C.ink], ['8', C.yel], [' = ', C.ink], ['56', '#7CC076']], 0, 140, 88); }, 540, 300, sy); }
function penutup(sy) { kartu(930, 340, -1, () => { pil('KOMENTAR', 0, -108, 40, C.blue); teks('Jarimu kuat sampai', 0, -6, 84, C.ink); teks('babak berapa?', 0, 82, 92, C.red, { tepi: C.ink, tw: .12 }); teks('tulis di komentar ↓', 0, 146, 46, C.ink); }, 540, 300, sy); }

// ---------------------------------------------------------------- tokoh
function papan(im, x, y, tinggi, s, col, px = 74) { const k = tinggi / 495; stiker(IMG[im + '_card'], x, y, tinggi, { badan: 495 }); teks(s, x + (im === 'ani' ? 17 : 0) * k, y - (im === 'ani' ? 250 : 246) * k + (16 + px * .18) * k, px * k, col); }
function anak(t) { const tq = twos(t), q = kini(t) || tutorKini(t), v = tanyaKini(t) ? TANYA : babakKini(t), ayun = Math.abs(Math.sin(tq * Math.PI * 2)); for (const [who, s] of [['budi', 0], ['ani', 1]]) { const x = s ? 950 : 130, y = 1478, h = 260; let pose, t0 = -9, angka = '';
    if (v || (t >= AKHIR && t < BALIK)) { pose = 'cheer'; t0 = v ? v.t : AKHIR; } else if (q && q.r < 3) { if (tq >= q.buka - 1e-4) { pose = 'cheer'; t0 = q.buka; } else { angka = s ? q.c : q.a; t0 = q.t; } } else if (q) { const b = Math.floor(tq * 2 + 1e-4); pose = (b + s) % 2 ? 'cheer' : 'wow'; t0 = b / 2; } else angka = 7 + s;
    const u = tq - t0, pop = t0 < 0 ? 1 : 1 + .1 * Math.exp(-u * 9) * Math.cos(u * 26), dy = ayun * (pose ? 20 : 6); bayang(x, y, 58); g.save(); g.translate(x, y); g.scale(pop, pop); g.translate(-x, -y); if (pose) stiker(IMG[who + '_' + pose], x, y - dy, h, { badan: 495 }); else papan(who, x, y - dy, h, String(angka), C.ink, 80); g.restore(); } }
function host(t) { const tq = twos(t), atas = [128, 448, 300], bawah = [540, 1484, 262], q = kini(t) || tutorKini(t), v = babakKini(t), a = io(ramp(t, 2.7, 3.2)), b = io(ramp(t, AKHIR - .1, AKHIR + .4)), e = b > 0 ? 1 - b : a; let pose, t0 = -1;
  if (e < 1) { pose = e > 0 ? 'sorak' : t < 3 || t >= BALIK ? 'tantang' : 'tanya'; t0 = e > 0 || t < 3 ? -1 : t >= BALIK ? BALIK : AKHIR + .4; } else if (tanyaKini(t)) { pose = 'tanya'; t0 = TANYA.t; } else if (v) { pose = ['sorak', 'ide', 'tantang', 'sorak', 'angkat'][v.r]; t0 = v.t; } else if (q && q.r > 2) { const b = Math.floor(tq * 2 + 1e-4); pose = ['sorak', 'tepuk', 'jempol', 'angkat'][b % 4]; t0 = b / 2; } else if (q) { const sel = t >= q.buka; pose = sel ? ['jempol', 'tepuk', 'sorak'][q.n % 3] : 'ide'; t0 = sel ? q.buka : q.t; } else pose = 'sorak';
  const p = [0, 1, 2].map(i => lerp(bawah[i], atas[i], e)); if (e > 0 && e < 1) p[1] -= Math.sin(Math.PI * e) * 160; const [f, badan] = HOST[pose], u = Math.max(0, tq - t0), pop = t0 < 0 ? 1 : 1 + .12 * Math.exp(-u * 9) * Math.cos(u * 26); if (e === 0) bayang(p[0], p[1] - 4, 80); stiker(IMG[f], p[0], p[1], p[2], { badan, sx: pop, sy: pop * (1 + .012 * Math.sin(t * Math.PI * 2)), rot: Math.sin(Math.PI * e) * -.2 }); }

// ---------------------------------------------------------------- petunjuk di bawah, serpih kertas, watermark
const CAPS = [...TUTOR.flatMap(v => [[v.t + .1, v.hb, v.cap], [v.hb, v.hl, 'Jari berdiri: dijumlah'], [v.hl, v.buka - .5, 'Jari terlipat: dikali'], [v.buka - .5, v.habis - .1, 'Lalu gabungkan!']]), ...INTRO.map(v => [v.t + .1, v.t + 2.5, BABAK[v.r].cap])];
function caption(t) { const c = CAPS.find(([a, b]) => t >= a && t < b); if (c) { const [a, b, s] = c, u = out(ramp(t, a, a + .12)), v = ramp(b - t, 0, .08); g.save(); g.globalAlpha = Math.min(u, v); g.font = '54px Fell'; const w = g.measureText(s).width + 64, h = 100, x = W / 2 - w / 2, y = 1480 - h + (1 - u) * 16; g.shadowColor = 'rgba(30,20,10,.38)'; g.shadowBlur = 12; g.shadowOffsetX = 5; g.shadowOffsetY = 8; g.fillStyle = C.cap; g.fillRect(x, y, w, h); g.shadowColor = 'transparent'; g.strokeStyle = C.ink; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, w - 4, h - 4); teks(s, W / 2, y + 66, 54, C.ink, { font: 'Fell' }); g.restore(); }
  const a = .4 * ramp(t, 3, 3.5) * (1 - ramp(t, DUR - .6, DUR - .1)), m = t > INTRO[4].t && t < AKHIR; if (a > 0) { g.save(); g.globalAlpha = a; teks('HAWREIREI', W / 2 + 5, 1548, 40, m ? C.cream : C.ink, { tepi: m ? C.ink : C.cream, tw: .18, sp: 10 }); g.restore(); } }
function serpih(t) { for (const q of [...TUTOR, ...Q].filter(q => q.r < 3 || q.n === Q.length)) { const u = t - q.buka; if (u < 0 || u > .6) continue; const r = rng(q.n * 77); for (let i = 0; i < 26; i++) { const a = r() * 6.28, v = 350 + r() * 900, x = KX + Math.cos(a) * (400 + v * .6 * u), y = KY + Math.sin(a) * (150 + v * .6 * u) + 900 * u * u, s = 16 + r() * 18; g.save(); g.globalAlpha = 1 - ramp(u, .35, .6); g.translate(x, y); g.rotate(a + u * 12); g.fillStyle = [C.yel, C.red, C.green, C.budi, C.cream][i % 5]; g.fillRect(-s / 2, -s / 3, s, s * .66); g.lineWidth = 3; g.strokeStyle = C.ink; g.strokeRect(-s / 2, -s / 3, s, s * .66); g.restore(); } } }

// ---------------------------------------------------------------- satu frame
let TEX = [];
function gambar(t) { NOW = t; g = MAIN; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; kertasDunia(t); const b = (t * 2) % 1; if (t > INTRO[3].t && t < AKHIR) g.translate(0, 7 * Math.exp(-b * 7) * Math.cos(b * 20));   // dunia ikut berdentum di babak cepat
  serpih(t); tangan(t); atas(t); ketukan(t); anak(t); host(t); caption(t); }
function renderAt(t) { TXT = []; gambar(t); g.setTransform(1, 0, 0, 1, 0, 0);
  g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .5; g.drawImage(TEX[Math.floor(t * 8) % TEX.length], 0, 0); g.restore();
  const gr = g.createRadialGradient(W / 2, H * .44, 650, W / 2, H * .44, 1280); gr.addColorStop(0, 'rgba(30,18,6,0)'); gr.addColorStop(1, 'rgba(30,18,6,.3)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
window.renderCover = () => renderAt(0); window.layoutAt = t => { TXT = []; gambar(t); return TXT; };
window.BACA = [['SENAM JARI!|ATAS SOALNYA · BAWAH JARINYA', 0, 3], ...CAPS.map(c => [c[2], c[0], c[1]]), ...TUTOR.map(v => ['PULUHAN|SATUAN', v.sat, v.habis]), ['SUDAH BISA?', TANYA.t, TANYA.habis], ['AYO IKUTI!', INTRO[0].t, INTRO[0].habis], ['Jarimu kuat sampai|babak berapa?|tulis di komentar ↓', AKHIR, DUR]];
function tekstur(seed) { const c = mk(W, H), q = c.getContext('2d'), r = rng(seed); q.fillStyle = '#808080'; q.fillRect(0, 0, W, H);
  for (let i = 0; i < 700; i++) { const x = r() * W, y = r() * H, a = 20 + r() * 150, v = r() < .5 ? 0 : 255, h = q.createRadialGradient(x, y, 0, x, y, a); h.addColorStop(0, `rgba(${v},${v},${v},.045)`); h.addColorStop(1, `rgba(${v},${v},${v},0)`); q.fillStyle = h; q.fillRect(x - a, y - a, a * 2, a * 2); }
  for (let i = 0; i < 6000; i++) { const x = r() * W, y = r() * H, a = r() * 6.28, l = 4 + r() * 20, v = r() < .55 ? 40 : 230; q.strokeStyle = `rgba(${v},${v},${v},${.04 + r() * .07})`; q.lineWidth = .6 + r() * .9; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke(); }
  const d = q.getImageData(0, 0, W, H), p = d.data; for (let i = 0; i < p.length; i += 4) { const n = (r() - .5) * 22; p[i] += n; p[i + 1] += n; p[i + 2] += n; } q.putImageData(d, 0, 0); return c; }
(async () => { const load = (k, u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[k] = i; ok(); }; i.onerror = () => no(new Error(u)); i.src = akar + u + '.png'; });
  await Promise.all([document.fonts.load('40px Lilita'), document.fonts.load('40px Fell'), ...Object.values(HOST).map(([f]) => load(f, f)), ...TGN.map(h => load(h.f, 'hands3d/' + h.f)), ...['ani', 'budi'].flatMap(w => ['card', 'cheer', 'wow'].map(p => load(w + '_' + p, 'kids-sticker/' + w + '_' + p)))]);
  TEX = [1, 2, 3].map(tekstur); renderAt(0); window.__ready = true; })();
