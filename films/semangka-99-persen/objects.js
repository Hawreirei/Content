// Sepuluh benda sehari-hari. Tiap benda: bentuk cetak (isi meleset sedikit dari garis) + lapisan matematika (garis merah, k 0->1).
const C = { paper: '#E8E5DE', ink: '#16120F', red: '#EF3B1D', yellow: '#F4B61A', cream: '#FBF3DF', teal: '#2F8F83', blue: '#3A6FD8', brown: '#8A5230', silver: '#C4C9CC', green: '#5C9A3C' };
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, d) => clamp((t - a) / d), smooth = x => (x = clamp(x), x * x * (3 - 2 * x)), outExpo = x => x >= 1 ? 1 : 1 - 2 ** (-10 * clamp(x));
const outBack = (x, s = 2.2) => (x = clamp(x), 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2), inQuad = x => clamp(x) ** 2;
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// garis tangan sebagian: pts [[x,y]..], k 0..1
function pl(g, pts, k, col, w, dash) {
  if (k <= 0) return; let L = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let left = L * clamp(k); g.beginPath(); g.moveTo(...pts[0]);
  for (let i = 1; i < pts.length && left > 0; i++) { const f = Math.min(1, left / (seg[i - 1] || 1)); g.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); left -= seg[i - 1]; }
  g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; if (dash) g.setLineDash(dash); g.stroke(); g.setLineDash([]);
}
const arcPts = (x, y, r, a0, a1, n = 40, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [x + r * Math.cos(a), y + ry * Math.sin(a)]; });
function label(g, s, x, y, size, k, col) {
  if (k <= 0) return; g.save(); g.translate(x, y); const z = outBack(k); g.scale(z, z); g.rotate(-.03); g.font = `${size}px Brush`; g.letterSpacing = .03 * size + 'px'; g.wordSpacing = '0px';   // jangan mewarisi jarak huruf dari wid()
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; if (window.__TXT) { const w = g.measureText(s).width; log(s, -w / 2, 0, size, k >= 1 ? 1 : k * .5, w); } g.fillText(s, 0, 0); g.restore();
}
// isi meleset 5 px dari garis luar, seperti cetak saring
function shape(g, path, fill, line, lw = 7) {
  if (fill) { g.save(); g.translate(5, 4); g.fillStyle = fill; g.fill(path); g.restore(); }
  g.strokeStyle = line; g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'; g.stroke(path);
}
const P = s => new Path2D(s), circ = (x, y, r, ry = r) => { const p = new Path2D(); p.ellipse(x, y, r, ry, 0, 0, TAU); return p; };

const OBJ = {
  kopi: { draw(g, l, t) {
    for (let i = 0; i < 3; i++) { const x = -48 + i * 32, s = Math.sin(t * 3 + i) * 8; g.beginPath(); g.moveTo(x, -62); g.bezierCurveTo(x - 16 + s, -80, x + 16 + s, -96, x + s, -116); g.strokeStyle = l; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(); }
    shape(g, circ(-10, 84, 96, 16), C.cream, l); shape(g, P('M56 -22 C104 -30 104 40 46 40'), null, l, 13);
    shape(g, P('M-78 -42 L-70 44 Q-66 80 -34 82 L16 82 Q46 80 50 44 L58 -42 Z'), C.cream, l); shape(g, circ(-10, -42, 68, 15), C.brown, l);
  }, math(g, k, m, s = 1) { // batang rasio menurut berat: 1 bagian kopi, 15 bagian air, digambar sesuai skala (122 / 16 = 7,6)
    const y1 = -42 + 122 / 16; pl(g, [[-120, -42], [-120, 80]], prog(k, 0, .6), m, 5); [-42, y1, 80].forEach((y, i) => pl(g, [[-130, y], [-108, y]], prog(k, i * .25, .2), m, 4));
    if (s > 1.5) label(g, '1', -148, -44, 44, prog(k, .3, .3), m); if (s > 1.5) label(g, '15', -162, 26, 46, prog(k, .6, .3), m);   // di cincin angkanya menabrak jam
  } },
  musik: { draw(g, l) {
    shape(g, P('M-86 26 C-104 -130 104 -130 86 26'), null, l, 15); shape(g, P('M-104 8 Q-104 -8 -88 -8 L-62 -8 L-62 84 L-88 84 Q-104 84 -104 68 Z'), C.teal, l); shape(g, P('M104 8 Q104 -8 88 -8 L62 -8 L62 84 L88 84 Q104 84 104 68 Z'), C.teal, l);
  }, math(g, k, m) { // satu gelombang sinus = satu birama 4 ketuk
    pl(g, Array.from({ length: 81 }, (_, i) => [-56 + i * 1.4, 38 - 40 * Math.sin(i / 80 * TAU * 2)]), prog(k, 0, .8), m, 8);
    for (let i = 0; i < 4; i++) { const q = prog(k, .15 + i * .2, .15); if (q > 0) { g.fillStyle = m; g.beginPath(); g.arc(-42 + i * 28, 104, 8 * outBack(q), 0, TAU); g.fill(); } }
  } },
  bola: { draw(g, l) {
    shape(g, circ(0, 0, 84), C.yellow, l); g.save(); g.clip(circ(0, 0, 84)); g.strokeStyle = l; g.lineWidth = 6;
    for (const d of ['M-90 0 L90 0', 'M0 -90 L0 90', 'M-66 -70 Q-14 0 -66 70', 'M66 -70 Q14 0 66 70']) g.stroke(P(d)); g.restore();
  }, math(g, k, m) { // lintasan parabola
    const f = x => -118 + (x / 128) ** 2 * 190; pl(g, Array.from({ length: 41 }, (_, i) => { const x = -140 + i * 7; return [x, f(x)]; }), k, m, 8, [16, 13]);
  } },
  jam: { draw(g, l) {
    shape(g, circ(0, 0, 90), C.cream, l, 9); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r = i % 3 ? 72 : 64; g.beginPath(); g.moveTo(80 * Math.cos(a), 80 * Math.sin(a)); g.lineTo(r * Math.cos(a), r * Math.sin(a)); g.strokeStyle = l === C.cream ? C.ink : l; g.lineWidth = i % 3 ? 5 : 9; g.stroke(); }
    const q = l === C.cream ? C.ink : l; pl(g, [[0, 0], [0, -56]], 1, q, 9); pl(g, [[0, 0], [40, 0]], 1, q, 9);
  }, math(g, k, m) { // pukul 3 = sudut 90 derajat
    pl(g, arcPts(0, 0, 30, -Math.PI / 2, 0, 14), prog(k, 0, .5), m, 8); pl(g, [[0, 0], [0, -128]], prog(k, .1, .5), m, 7); pl(g, [[0, 0], [128, 0]], prog(k, .1, .5), m, 7); label(g, '90°', 112, -92, 50, prog(k, .5, .4), m);
  } },
  layang: { draw(g, l) {
    shape(g, P('M0 -112 L74 -30 L0 92 L-74 -30 Z'), C.red, l); g.save(); g.clip(P('M0 -112 L74 -30 L0 92 L-74 -30 Z')); g.fillStyle = C.yellow; g.fill(P('M5 -108 L79 -26 L5 -26 Z')); g.fill(P('M5 -26 L5 96 L-69 -26 Z')); g.restore(); shape(g, P('M0 -112 L74 -30 L0 92 L-74 -30 Z'), null, l);
    shape(g, P('M0 92 Q30 108 6 122 Q-18 134 12 146'), null, l, 6);
  }, math(g, k, m) { // diagonal saling tegak lurus
    const c = m === C.red ? C.ink : m; pl(g, [[0, -112], [0, 92]], prog(k, 0, .4), c, 7); pl(g, [[-74, -30], [74, -30]], prog(k, .3, .4), c, 7); pl(g, [[20, -30], [20, -10], [0, -10]], prog(k, .7, .3), c, 6);
    pl(g, [[-100, -30], [-124, -30]], prog(k, .6, .2), m, 7); pl(g, [[100, -30], [124, -30]], prog(k, .6, .2), m, 7);
  } },
  bunga: { draw(g, l) {
    for (let i = 0; i < 13; i++) { g.save(); g.rotate(i * TAU / 13); shape(g, circ(0, -82, 17, 34), C.yellow, l, 6); g.restore(); }
    shape(g, circ(0, 0, 54), C.brown, l);
  }, math(g, k, m) { // biji bunga: tiap biji berputar 137,5 derajat
    const n = Math.floor(70 * k); g.fillStyle = m === C.red ? C.cream : m; for (let i = 0; i < n; i++) { const r = 5.7 * Math.sqrt(i), a = i * 137.508 * Math.PI / 180; g.beginPath(); g.arc(r * Math.cos(a), r * Math.sin(a), 3.1, 0, TAU); g.fill(); }
    pl(g, arcPts(0, 0, 130, -Math.PI / 2, -Math.PI / 2 + 137.5 * Math.PI / 180, 40), k, m, 8);
  } },
  koin: { draw(g, l) {
    shape(g, circ(0, 0, 86), C.silver, l, 9); shape(g, circ(0, 0, 68), null, l, 4);   // Rp500 yang masih berlaku berwarna perak (emisi 2003 dan 2016)
    g.fillStyle = l === C.cream ? C.ink : l; g.font = '800 54px Jakarta'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('500', 0, 4);
  }, math(g, k, m) { // keliling : diameter = pi
    pl(g, arcPts(0, 0, 86, Math.PI, Math.PI + TAU, 60), prog(k, 0, .7), m, 9); pl(g, [[-86, 116], [86, 116]], prog(k, .4, .3), m, 7); for (const x of [-86, 86]) pl(g, [[x, 104], [x, 128]], prog(k, .4, .2), m, 7); label(g, 'π', 0, 156, 60, prog(k, .6, .3), m);
  } },
  payung: { draw(g, l) {
    shape(g, P('M0 -20 L0 78 Q0 104 24 104 Q44 104 44 84'), null, l, 10); shape(g, P('M-108 -8 C-100 -120 100 -120 108 -8 Q90 -30 72 -8 Q54 -30 36 -8 Q18 -30 0 -8 Q-18 -30 -36 -8 Q-54 -30 -72 -8 Q-90 -30 -108 -8 Z'), C.blue, l);
    for (const x of [-36, 36]) shape(g, P(`M0 -92 Q${x * 1.1} -70 ${x} -8`), null, l, 5);
  }, math(g, k, m) { // busur lingkaran dan jari-jarinya
    pl(g, arcPts(0, 0, 124, Math.PI, TAU, 40), prog(k, 0, .6), m, 8); for (const a of [-3 * Math.PI / 4, -Math.PI / 4]) pl(g, [[0, 0], [124 * Math.cos(a), 124 * Math.sin(a)]], prog(k, .4, .4), m, 6, [14, 11]);
  } },
  hp: { draw(g, l) {
    shape(g, P('M-54 -84 Q-54 -100 -38 -100 L38 -100 Q54 -100 54 -84 L54 84 Q54 100 38 100 L-38 100 Q-54 100 -54 84 Z'), C.ink, l, 8); g.fillStyle = C.teal; g.fillRect(-40, -73, 84, 84 * 16 / 9); g.strokeStyle = l; g.lineWidth = 5; g.strokeRect(-42, -75, 84, 84 * 16 / 9);
  }, math(g, k, m) { // video ini 9 : 16; layar dan garis ukurnya digambar sesuai skala
    const c = C.cream; pl(g, [[-42, 74], [42, -75]], prog(k, 0, .5), c, 7); pl(g, [[-42, 122], [42, 122]], prog(k, .3, .3), m, 7); pl(g, [[76, -75], [76, 74]], prog(k, .3, .4), m, 7); label(g, '9', 0, 148, 44, prog(k, .6, .3), m); label(g, '16', 108, 0, 44, prog(k, .7, .3), m);
  } },
  kupu: { draw(g, l) {
    for (const s of [-1, 1]) { g.save(); g.scale(s, 1); shape(g, P('M6 -10 C30 -96 116 -108 108 -38 C104 0 50 12 6 6 Z'), C.yellow, l); shape(g, P('M6 8 C60 8 92 40 74 74 C52 104 14 62 6 22 Z'), C.red, l); shape(g, circ(74, -48, 13), C.cream, l, 5); shape(g, P('M3 -34 Q14 -72 34 -78'), null, l, 5); g.restore(); }
    shape(g, circ(0, 6, 9, 42), l === C.cream ? C.brown : C.ink, l, 5);
  }, math(g, k, m) { // simetri lipat
    pl(g, [[0, -126], [0, 126]], prog(k, 0, .5), m, 8, [18, 13]); for (const s of [-1, 1]) pl(g, [[0, -112], [s * 40, -112], [s * 28, -122]], prog(k, .5, .4), m, 6);
  } },
};
// jam yang selalu benar: menit = menit sejak pukul 12 (3.15 = 195). Jarum panjang 6 derajat per menit, jarum pendek 0,5 derajat per menit.
const sudutJam = menit => ({ panjang: menit * 6, pendek: menit * .5 }), kutub = (x, y, r, der) => [x + r * Math.sin(der * Math.PI / 180), y - r * Math.cos(der * Math.PI / 180)];
const busur = (x, y, r, d0, d1, n = 60) => Array.from({ length: n + 1 }, (_, i) => kutub(x, y, r, lerp(d0, d1, i / n)));     // busur dalam derajat jam (0 = angka 12, searah jarum jam)
const juring = (g, x, y, r, d0, d1, col) => { g.beginPath(); g.moveTo(x, y); busur(x, y, r, d0, d1).forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = col; g.fill(); };
function jamBesar(g, x, y, r, menit, o = {}) { // o: muka, garis, angka (daftar), lw, pendek, panjang (warna jarum), rp (panjang jarum menit), isi(g) digambar di atas muka dan di bawah jarum
  const { muka = C.cream, garis = C.ink, tinta = C.ink, angka = [12, 3, 6, 9], lw = 1, jarum = true, rp = .80 } = o, q = r / 300 * lw; shape(g, circ(x, y, r), muka, garis, 22 * q);
  for (let i = 0; i < 60; i++) { const b = i % 5 === 0; pl(g, [kutub(x, y, r * .93, i * 6), kutub(x, y, r * (b ? .84 : .89), i * 6)], 1, tinta, (b ? 9 : 4) * q); }
  o.isi?.(g); g.save(); g.font = `800 ${r * .19}px Jakarta`; g.letterSpacing = '0px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = tinta; for (const n of angka) g.fillText(String(n), ...kutub(x, y, r * .69, n * 30).map((v, i) => v + (i ? r * .012 : 0))); g.restore();
  if (jarum) { const { panjang, pendek } = sudutJam(menit); pl(g, [kutub(x, y, -r * .08, pendek), kutub(x, y, r * .50, pendek)], 1, o.pendek || tinta, 20 * q); pl(g, [kutub(x, y, -r * .1, panjang), kutub(x, y, r * rp, panjang)], 1, o.panjang || tinta, 11 * q); g.fillStyle = tinta; g.beginPath(); g.arc(x, y, 17 * q, 0, TAU); g.fill(); }
}
const RING = ['jam', 'kopi', 'layang', 'bola', 'bunga', 'koin', 'musik', 'payung', 'hp', 'kupu'];
function obj(g, name, x, y, s, o = {}) {
  const { rot = 0, sx = 1, line = C.ink, k = 0, math = C.red, t = 0 } = o; if (s <= .01) return;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * sx, s); OBJ[name].draw(g, line, t); if (k > 0) OBJ[name].math(g, k, math, s); g.restore();
}

// ---------- semangka: tiap titik = 1 kg. Letak titik ke-i tidak bergantung jumlahnya (pola biji bunga matahari), jadi saat titik luar menguap titik dalam tidak bergeser dan luas semangka selalu sebanding beratnya
const TITIK_MERAH = 4, titikDi = (i, R) => { const r = R * .086 * Math.sqrt(i + .5), a = i * 2.399963 + 1; return [r * Math.cos(a), r * .82 * Math.sin(a)]; };
function semangka(g, x, y, R, o = {}) { // R = setengah lebar saat 100 kg; o: n (berat, kg), titik (true = tembus pandang), tampil (jumlah titik), redup (0..1 untuk titik biru), nyala(i), lepas(i) 0..1, garis, lw
  const rx = R * Math.sqrt((o.n ?? 100) / 100), ry = rx * .82, l = o.garis || C.ink, lw = o.lw || 9, badan = circ(x, y, rx, ry);
  pl(g, Array.from({ length: 13 }, (_, i) => { const a = i / 12; return [x - rx * (.985 + .17 * Math.sin(a * 2.6)), y - rx * (.01 + .25 * a * a)]; }), 1, l, lw * 1.5);   // tangkai
  if (!o.titik) {
    g.save(); g.translate(5, 4); g.fillStyle = C.green; g.fill(badan); g.clip(badan); g.lineJoin = 'miter'; g.strokeStyle = '#2C5A2A'; g.lineWidth = rx * .085;
    for (const j of [-.95, -.63, -.31, .02, .35, .67, .97]) { g.beginPath(); for (let s = 0; s <= 22; s++) { const a = Math.PI * (1 - s / 22); g.lineTo(x + rx * Math.cos(a), y + ry * j * Math.sin(a) + (s % 2 ? 1 : -1) * rx * .032); } g.stroke(); }
    g.restore(); pl(g, arcPts(x, y, rx * .8, Math.PI * 1.14, Math.PI * 1.36, 14, ry * .8), 1, 'rgba(251,243,223,.6)', rx * .05); g.strokeStyle = l; g.lineWidth = lw; g.stroke(badan); return;
  }
  g.save(); g.translate(4, 3); g.fillStyle = C.green; g.fill(badan); g.restore(); g.fillStyle = C.cream; g.fill(circ(x, y, rx * .94, ry * .94)); g.strokeStyle = l; g.lineWidth = lw; g.stroke(badan);
  const c = R * .086, m = o.tampil ?? Math.ceil(o.n ?? 100);
  for (let i = m - 1; i >= 0; i--) { const k = o.lepas ? o.lepas(i) : 0; if (k >= 1) continue; const [a, b] = titikDi(i, R), merah = i === TITIK_MERAH, v = o.nyala ? o.nyala(i) : 1; if (v <= 0) continue;
    g.save(); g.globalAlpha *= (merah ? 1 : 1 - (o.redup || 0)) * (1 - k) * Math.min(1, v); g.fillStyle = merah ? C.red : C.blue; g.beginPath(); g.arc(x + a + Math.sin(k * 7 + i) * R * .07 * k, y + b - k * k * R * 1.5 - k * R * .2, c * (merah ? .72 : .54) * (1 - .45 * k) * (o.nyala ? .4 + .6 * outBack(v) : 1), 0, TAU); g.fill(); g.restore(); }
}
const bayangSemangka = (g, x, y, R, col, k = 1, lw = 7) => pl(g, arcPts(x, y, R, -2.6, -2.6 + TAU, 90, R * .82), k, col, lw, [22, 20]);   // garis putus-putus: ukuran semula
function matahari(g, x, y, r, t, k = 1, isi = C.yellow, l = C.ink) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.rotate(t * .25); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, q = 1 + .06 * Math.sin(t * 6 + i * 2); pl(g, [[r * 1.24 * Math.cos(a), r * 1.24 * Math.sin(a)], [r * (i % 2 ? 1.5 : 1.7) * q * Math.cos(a), r * (i % 2 ? 1.5 : 1.7) * q * Math.sin(a)]], 1, l, r * .1); } shape(g, circ(0, 0, r), isi, l, Math.max(6, r * .09)); g.restore(); }
function timbangan(g, x, y, w, teks, o = {}) { // y = permukaan piringan; badannya setinggi .44 w
  const l = o.garis || C.ink, lw = o.lw || 9, kotak = (a, b, p, q, r) => { const d = new Path2D(); d.roundRect(a, b, p, q, r); return d; };
  shape(g, P(`M${x - w * .36} ${y + w * .12} L${x + w * .36} ${y + w * .12} L${x + w * .46} ${y + w * .44} L${x - w * .46} ${y + w * .44} Z`), o.isi || C.silver, l, lw); shape(g, kotak(x - w * .5, y, w, w * .07, w * .03), C.cream, l, lw); g.fillStyle = l; g.fillRect(x - w * .06, y + w * .07, w * .12, w * .05);
  g.fillStyle = C.ink; g.fill(kotak(x - w * .27, y + w * .165, w * .54, w * .22, w * .035)); text(teks, x, y + w * .335, w * .165, C.cream, { align: 'center' });
}
