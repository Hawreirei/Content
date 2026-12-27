// Tokoh siluet: rangka sendi + tungkai bervolume. Semua gerak dihitung dari waktu, jadi halus di fps berapa pun.
const TAU = Math.PI * 2, D2R = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix2 = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
const pol = (p, deg, r) => [p[0] + Math.cos(deg * D2R) * r, p[1] + Math.sin(deg * D2R) * r];
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Kurva berulang lewat titik kunci [[fase, nilai], ...]; naik = kenaikan nilai tiap satu putaran
function siklus(K, ph, naik = 0) {
  const n = K.length, k0 = Math.floor(ph); ph -= k0; let i = n - 1; while (i > 0 && K[i][0] > ph) i--;
  const g = j => { const q = Math.floor(j / n), m = j - q * n; return [K[m][0] + q, K[m][1] + q * naik]; };
  if (K[0][0] > ph) i = -1;
  const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], h = c[0] - b[0], t = (ph - b[0]) / h;
  const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * c[1] + (t3 - t2) * m2 + k0 * naik;
}
function profil(R, u) { // tebal tungkai: kurva halus tanpa undakan
  let i = 0; while (i < R.length - 2 && R[i + 1][0] < u) i++; const a = R[Math.max(0, i - 1)], b = R[i], c = R[i + 1], d = R[Math.min(R.length - 1, i + 2)], h = c[0] - b[0], t = clamp((u - b[0]) / h);
  const m = (p, q, r) => { const s1 = (q[1] - p[1]) / (q[0] - p[0] || 1), s2 = (r[1] - q[1]) / (r[0] - q[0] || 1); return p === q ? s2 : q === r ? s1 : s1 * s2 <= 0 ? 0 : 2 * s1 * s2 / (s1 + s2); };
  const m1 = m(a, b, c) * h, m2 = m(b, c, d) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * c[1] + (t3 - t2) * m2;
}

// Tungkai: rantai sendi yang membulat di siku/lutut, tebalnya mengikuti profil otot
function tungkai(c, P, R, warna, tepi, bulat = .28) {
  const S = [], px = c.getTransform().a ** 2 + c.getTransform().b ** 2, unit = 1.1 / Math.sqrt(px);
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t0 = i ? bulat : 0, t1 = i < P.length - 2 ? 1 - bulat : 1, n = Math.max(2, Math.ceil(L * (t1 - t0) / unit));
    for (let k = 0; k <= n; k++) { const t = lerp(t0, t1, k / n); S.push([...mix2(a, b, t), i + t]); }
    if (i < P.length - 2) { const p0 = mix2(a, b, 1 - bulat), p2 = mix2(b, P[i + 2], bulat), m = Math.max(3, Math.ceil(L * bulat * 2 / unit)); for (let k = 1; k < m; k++) { const s = k / m; S.push([...mix2(mix2(p0, b, s), mix2(b, p2, s), s), i + 1 - bulat + 2 * bulat * s]); } }
  }
  const isi = (w, tambah) => { c.fillStyle = w; c.beginPath(); for (const [x, y, u] of S) { const r = profil(R, u) + tambah(u); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); };
  if (tepi) isi(tepi[0], u => tepi[1] * ss(tepi[2] ?? .1, (tepi[2] ?? .1) + .4, u)); isi(warna, () => 0);
}
function mulus(c, P, tutup = true) { // garis lengkung lewat semua titik
  const n = P.length, g = i => tutup ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]; c.beginPath(); c.moveTo(...P[0]);
  for (let i = 0; i < (tutup ? n : n - 1); i++) { const [a, b, d, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)], k = 1 / 6; c.bezierCurveTo(b[0] + (d[0] - a[0]) * k, b[1] + (d[1] - a[1]) * k, d[0] - (e[0] - b[0]) * k, d[1] - (e[1] - b[1]) * k, d[0], d[1]); }
  if (tutup) c.closePath();
}
function siku(S, W, a, b, sisi) { // sendi tengah dari dua panjang tulang
  const dx = W[0] - S[0], dy = W[1] - S[1], d = Math.min(Math.hypot(dx, dy), (a + b) * .999), k = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - k * k)), L = Math.hypot(dx, dy) || 1;
  return [S[0] + dx / L * k - dy / L * h * sisi, S[1] + dy / L * k + dx / L * h * sisi];
}

const GELAP = "#0a0f2c", JAUH = "#1b2a60", TEPI = "rgba(112,150,226,.55)";
const LENSA = { uka: ["#ffd640", "#fff3b8"], hariri: ["#ff8a5c", "#ffd9c4"] };
// Profil kepala tegak menghadap kanan, tinggi dagu-ubun = 1, pusat dekat telinga
const KEPALA = {
  hariri: [[-.30, .62], [-.31, .40], [-.385, .20], [-.425, -.02], [-.415, -.22], [-.35, -.39], [-.20, -.495], [.03, -.525], [.21, -.50], [.315, -.42], [.355, -.28], [.37, -.13], [.352, -.055], [.40, .05], [.462, .13], [.43, .172], [.39, .192], [.412, .245], [.388, .283], [.402, .325], [.368, .365], [.39, .43], [.34, .50], [.20, .49], [.07, .42], [.02, .62]],
  uka: [[-.36, .66], [-.42, .42], [-.475, .16], [-.485, -.10], [-.42, -.34], [-.25, -.51], [0, -.565], [.21, -.52], [.335, -.40], [.385, -.24], [.375, -.12], [.35, -.05], [.40, .045], [.435, .11], [.40, .15], [.375, .172], [.392, .218], [.372, .25], [.384, .288], [.35, .325], [.355, .39], [.31, .465], [.22, .54], [.16, .70]],
};
// kepala di titik p, tinggi h, putar deg (0 = tegak menghadap kanan). tarik = karet kacamata ditarik ke belakang
function kepala(c, siapa, p, h, deg, o = {}) {
  c.save(); c.translate(...p); c.rotate(deg * D2R); c.scale(h, h);
  c.fillStyle = GELAP; mulus(c, KEPALA[siapa]); c.fill();
  if (siapa === "hariri") { // daun telinga
    c.strokeStyle = TEPI; c.lineWidth = .016; c.beginPath(); c.arc(-.035, .06, .075, -2.3, 1.5); c.stroke();
  } else { c.strokeStyle = "rgba(112,150,226,.38)"; c.lineWidth = .015; mulus(c, [[.31, -.40], [.23, -.24], [.215, -.02], [.24, .2], [.31, .38]], false); c.stroke(); mulus(c, [[-.40, .30], [-.22, .40], [.04, .50], [.2, .5]], false); c.stroke(); }
  const naik = o.naik || 0, tr = o.tarik || 0, by = -.055 - naik, w = LENSA[siapa];   // naik > 0 = kacamata di dahi
  c.strokeStyle = w[0]; c.lineCap = "round"; c.lineWidth = .042; c.beginPath(); c.moveTo(.27, by); c.quadraticCurveTo(-.05, by - .03, -.43 - tr * .2, by + .02 + (o.tarikY || 0) * .5);
  if (tr) c.lineTo(-.43 - tr, by + .02 + (o.tarikY || 0)); c.stroke();
  c.fillStyle = w[0]; c.beginPath(); c.roundRect(.215, by - .088, .195, .178, [.07, .05, .05, .085]); c.fill();
  c.fillStyle = "#0d1436"; c.beginPath(); c.roundRect(.262, by - .056, .125, .112, .045); c.fill();
  c.fillStyle = w[1]; c.globalAlpha = .9; c.beginPath(); c.ellipse(.345, by - .022, .022, .03, .3, 0, TAU); c.fill(); c.globalAlpha = 1; c.restore();
}

// ---- perenang gaya bebas, dilihat dari samping, maju ke kanan. (x, y) = bahu, s = tinggi badan dalam piksel ----
// lintasan siku, pergelangan, ujung jari relatif ke bahu (siku tinggi saat mengayun di udara, seperti perenang sungguhan)
const AYUN = [[0, .150, -.066, .288, -.030, .374, .008], [.10, .166, -.016, .315, -.008, .406, .008], [.22, .168, .002, .316, .024, .404, .046], [.34, .150, .064, .224, .186, .232, .278], [.46, .082, .134, .062, .278, .026, .362],
  [.56, -.088, .124, -.130, .258, -.186, .326], [.66, -.156, .044, -.282, .104, -.366, .132], [.74, -.142, -.082, -.252, -.004, -.334, .022], [.82, -.066, -.160, -.140, -.052, -.186, .006], [.90, .056, -.160, .124, -.072, .176, -.010]];
const JALUR = [1, 2, 3, 4, 5, 6].map(j => AYUN.map(r => [r[0], r[j]]));
function lengan(B, ph, ang = 0) { const v = JALUR.map(K => siklus(K, ph)), f = ((ph % 1) + 1) % 1, q = ang * ss(.70, .84, f) * (1 - ss(.92, 1, f)); v[1] -= q * .02; v[2] += q * .075; v[3] -= q * .19; v[4] += q * .15; v[5] -= q * .235;   // ang = lengan lebih terangkat (untuk tokoh kecil di kejauhan)
  return [B, [B[0] + v[0], B[1] + v[1]], [B[0] + v[2], B[1] + v[3]], [B[0] + v[4], B[1] + v[5]]]; }
function perenang(c, siapa, x, y, s, ph, o = {}) {
  const uka = siapa === "uka", w = ph * TAU, gul = Math.sin(w + .6), pit = (o.pitch ?? 3) + Math.sin(w * 2) * .8, tebal = uka ? .92 : 1.06;
  c.save(); c.translate(x, y + Math.sin(w * 2 + 1) * s * .006); c.rotate(-pit * D2R); c.scale(s, s);
  const bD = [.004, -.004 - gul * .020], bJ = [.014, .004 + gul * .020], RL = [[0, .040 * tebal], [.45, .036 * tebal], [1, .0245 * tebal], [1.35, .0265 * tebal], [2, .0155], [2.4, .0205], [2.8, .017], [3, .0085]];
  const LJ = lengan(bJ, ph + .5, o.angkat), LD = lengan(bD, ph, o.angkat);
  const kaki = (sg, jauh) => {
    const z = w * 3 + (sg > 0 ? 0 : Math.PI), H = [-.305, .004 + sg * .006], a = 178 + Math.sin(z) * 10.5, K = pol(H, a, .238), g = a + 7 - Math.sin(z - 1.05) * 13, A = pol(K, g, .232), F = pol(A, g + 6 - Math.sin(z - 1.9) * 22, .105);
    tungkai(c, [H, K, A, F], uka ? [[0, .066], [.6, .056], [1, .042], [1.4, .042], [1.95, .026], [2.12, .023], [2.5, .021], [3, .008]] : [[0, .064], [.5, .056], [1, .0385], [1.35, .041], [2, .0195], [2.25, .022], [2.6, .02], [3, .008]], jauh ? JAUH : GELAP, jauh ? null : [TEPI, .0022, .45], .22); return F;
  };
  const F1 = kaki(-1, true); tungkai(c, LJ, RL, JAUH);
  // badan
  tungkai(c, [[.055, -.004], [-.03, 0], [-.13, .004], [-.215, .002], [-.315, .006]], uka ? [[0, .040], [1, .066], [2, .062], [3, .055], [4, .068]] : [[0, .046], [1, .076], [2, .068], [3, .057], [4, .064]], GELAP, null, .4);
  const F2 = kaki(1, false);
  if (uka) { // tunik mengombak di pinggul
    const k = i => Math.sin(w * 3 - i * 1.3) * .010 * i; mulus(c, [[-.18, -.052], [-.30, -.068], [-.40, -.070 + k(1)], [-.485, -.062 + k(2)], [-.500, -.02 + k(2.2)], [-.470, .034 + k(1.8)], [-.39, .062 + k(1)], [-.29, .068], [-.18, .052]]); c.fillStyle = GELAP; c.fill();
    c.strokeStyle = "rgba(112,150,226,.35)"; c.lineWidth = .0028; mulus(c, [[-.470, -.055 + k(2)], [-.485, -.02 + k(2.1)], [-.455, .028 + k(1.8)]], false); c.stroke();
  }
  // kepala: menatap dasar kolam, menoleh ambil napas tiap dua kayuhan
  const nap = o.napas ?? ss(.55, .72, (ph / 2) % 1) * (1 - ss(.86, .98, (ph / 2) % 1));
  if (uka) { const k = Math.sin(w * 2 - .8) * .012; mulus(c, [[.12, -.055], [.05, -.067], [-.02, -.076], [-.09, -.071], [-.15, -.06], [-.10, -.03], [.09, .04], [.12, .03]]); c.fillStyle = GELAP; c.fill(); }
  kepala(c, siapa, [.128, .002 - nap * .012], uka ? .148 : .142, 60 - nap * 24);
  tungkai(c, LD, RL, GELAP, [TEPI, .0026, .15]);
  if (!uka) { const q = mix2(LD[1], LD[2], .9); c.fillStyle = "#ff8a5c"; c.beginPath(); c.arc(q[0], q[1], .0125, 0, TAU); c.fill(); }
  const M = c.getTransform(), inv = o.dasar || new DOMMatrix(); c.restore();
  const kel = p => { const q = inv.inverse().multiply(M).transformPoint(new DOMPoint(p[0], p[1])); return [q.x, q.y]; };
  return { tanganDekat: kel(LD[3]), tanganJauh: kel(LJ[3]), kaki: kel(F2), kaki2: kel(F1), mulut: kel([.17, .05]) };
}

// ---- Hariri berdiri membetulkan kacamata, menghadap kiri. Koordinat = piksel rekaman asli (bingkai 396) ----
function kepal(c, W, arah, s, tepi = TEPI) { // tangan mengepal menjepit tali: telunjuk lurus, jari lain menekuk, jempol di sisi
  c.save(); c.translate(...W); c.rotate(arah); c.scale(s, s); c.fillStyle = GELAP; c.strokeStyle = tepi; c.lineWidth = 1.2; c.lineCap = "round";
  mulus(c, [[-7, -7.6], [3, -9.4], [12, -12.4], [21, -12.6], [27, -9], [36, -8.6], [38.5, -5.6], [36, -2.8], [28.5, -2.2], [29.6, 2], [27, 5.4], [26.6, 9.2], [22, 12], [12, 11.4], [3, 9], [-7, 7.8]]); c.stroke(); c.fill();
  for (const L of [[[27, -2.2], [21, -3], [16, -2]], [[27.5, 4.6], [21, 4], [16.5, 4.8]]]) { mulus(c, L, false); c.stroke(); }
  mulus(c, [[4, -8], [12, -14.4], [22, -16.6], [31, -13.4], [33, -10], [29, -8.4], [19, -9.6], [11, -6]]); c.stroke(); c.fill(); c.restore();
}
function haririKacamata(c, t, o = {}) {
  const napas = Math.sin(t * 2.2), g = o.gerak ?? 1, goy = (Math.sin(t * 7.3) * .6 + Math.sin(t * 11.9 + 1) * .4) * g, tr = o.tarik || 0;
  const tund = -15 + Math.sin(t * 1.7) * 2.4 * g + goy * .9 + tr * 7, P = [414 + goy * .7 + tr * 4, 536 + napas * .8 - tr * 2];
  const Hd = (dx, dy) => { const a = tund * D2R; return [P[0] + dx * Math.cos(a) - dy * Math.sin(a), P[1] + dx * Math.sin(a) + dy * Math.cos(a)]; };
  c.save();
  if (o.kaki) for (const [H, K, A, F, w] of [[[418, 716], [410, 832], [424, 936], [392, 948], JAUH], [[450, 716], [446, 836], [466, 940], [430, 952], GELAP]])
    tungkai(c, [H, K, A, F], [[0, 37], [.5, 32], [1, 22], [1.4, 22], [2, 12], [2.4, 12], [3, 8]], w, w === GELAP ? [TEPI, 1.2, .3] : null, .16);
  // lengan jauh
  const Wj = Hd(-37 + goy * .5, 31), Ej = siku([424, 596 + napas], Wj, 74, 86, -1);
  tungkai(c, [[424, 596 + napas], Ej, Wj, Hd(-33, 5)], [[0, 19], [.7, 15], [1, 12.5], [1.4, 12], [2, 7], [2.45, 9.5], [3, 5]], JAUH);
  // badan
  c.fillStyle = GELAP; const n = napas * 1.1;
  mulus(c, [[434, 552], [452, 554 + n], [470, 560 + n], [487, 570 + n], [498, 588 + n], [503, 612], [500, 636], [492, 656], [486, 676], [484, 700], [486, 724], [470, 730], [430, 731], [394, 730], [380, 722], [383, 700], [390, 680], [396, 660], [398, 636], [396 - n, 612], [402 - n, 590 + n], [414, 574 + n], [424, 562]]); c.fill();
  kepala.cermin = true; c.save(); c.translate(...P); c.scale(-1, 1); c.translate(-P[0], -P[1]); kepala(c, "hariri", P, 94, -tund, { tarik: tr * .34, tarikY: -.02 }); c.restore();
  // lengan dekat: jari di tali kacamata, menarik lalu melepas
  const Wd = Hd(4 + tr * 36 + goy * 1.2, 36 - tr * 10 + Math.sin(t * 7.3 + .6) * 1.6 * g), Sd = [470, 590 + n], Ed = siku(Sd, Wd, 78, 92, -1);
  tungkai(c, [Sd, Ed, Wd, Hd(6 + tr * 35, 28 - tr * 8)], [[0, 25], [.55, 21], [.62, 17], [1, 15.5], [1.35, 14.5], [2, 8.6], [3, 8.4]], GELAP, [TEPI, 1.25, .2]);
  { const u = Hd(7 + tr * 35, -6 - tr * 1); kepal(c, Wd, Math.atan2(u[1] - Wd[1], u[0] - Wd[0]) - .06, 1.06); }
  const lg = Math.atan2(Wd[1] - Ed[1], Wd[0] - Ed[0]), q = mix2(Ed, Wd, .93); c.translate(...q); c.rotate(lg); c.fillStyle = "#ff8a5c"; c.beginPath(); c.roundRect(-3.6, -10.5, 7.2, 21, 2.5); c.fill(); c.fillStyle = "#ffe0cd"; c.beginPath(); c.roundRect(-3, -4, 6, 8, 1.6); c.fill();
  c.restore(); return { lensa: Hd(-32, -4), tali: Hd(42 + tr * 32, -6) };
}
