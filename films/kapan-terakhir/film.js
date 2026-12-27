// "Kapan terakhir" — 43,5 dtk, 24 fps, 120 BPM (1 ketuk = 12 frame). Semua waktu film ada di T; mix.py membaca T yang sama dari berkas ini.
const W = 1080, H = 1920, FPS = 24, DUR = 43.5;
const T = { // dikunci ke suara kreator (vo/susun.py): tiap kata muncul saat diucapkan
  q: [0, .5, .75, 1, 1.25, 1.5], fokus: 3, iris: 3.5,           // Kapan / terakhir / kali / kamu / pakai / matematika?
  barusan: 4, ingat: [5.25, 5.5, 5.875, 7.25], rumus: 7.5, buka: 9,   // Barusan. / Waktu kamu mengira-ngira "kapan". / sekarang - dulu
  ring: 9.5, selalu: 10.25, star: 9.75, hop: .25,               // Matematika / selalu ada.   (bintang {10/3}: 10 lompatan)
  kata: [13, 16, 18.5], putar: [15.5, 18],                      // di takaran. / di irama. / di jarak.
  jari: [21, 21.5, 22.5, 22.875, 23.25],                        // Selama / ini / kamu / menyebutnya / (5)
  hidup: [24, 24.5, 25, 25.5, 26], hening: 27.25, star5: 28, eja: .4,   // h i d u p ("hidup" dibisikkan di huruf p); kupu-kupu terbang, lalu menarik garis bintang
  intro: 30.5, akun: [30.5, 31.5, 32.125], topik: [33.5, 34.75, 35.75, 36.75],   // Di akun ini / kita bahas / matematika. + 4 topik
  lain: 37.75, lagi: [0, .625, 1.25], ajak: 40.5, keluar: 41.95, runtuh: 42.25,  // dan berbagai / hal menarik / lainnya. / ikuti, ya!
};
const KATA = [['kopi', 'di takaran.'], ['musik', 'di irama.'], ['bola', 'di jarak.']];
const FLIP = [['jam', C.paper, C.ink, C.red], ['layang', C.ink, C.cream, C.red], ['bunga', C.red, C.ink, C.cream], ['payung', C.yellow, C.ink, C.red], ['kupu', C.ink, C.cream, C.red]];
const BLUR = [[.12, 9], [T.q[1], 6], [T.q[2], 6], [T.q[4], 7], [T.q[5], 18], [T.barusan - .02, 22], [T.ingat[0], 9], [T.ring, 14], [T.kata[0], 16], [T.putar[0], 14], [T.kata[1], 16], [T.putar[1], 14], [T.kata[2], 12], [T.jari[0], 14], [T.hidup[0], 9], [T.hidup[2], 7], [T.intro, 9], [T.runtuh + .15, 6]];

const cv = document.getElementById('c'), X = cv.getContext('2d'), L = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = L.getContext('2d');
const F = s => `800 ${s}px Jakarta`, IMG = {}, noise = [];
document.getElementById('defs').innerHTML = [0, 1, 2, 3].map(i => `<filter id="r${i}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="${i * 7 + 3}"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>`).join('');

function fill(col, t = 0) {
  g.fillStyle = col; g.fillRect(0, 0, W, H);
  const lx = 640 + 160 * Math.sin(t * 3 * TAU / DUR), ly = 620 + 120 * Math.cos(t * 2 * TAU / DUR), r = g.createRadialGradient(lx, ly, 100, lx, ly, 1500);
  const dark = col === C.ink; r.addColorStop(0, dark ? 'rgba(255,240,220,.05)' : 'rgba(255,255,255,.35)'); r.addColorStop(1, dark ? 'rgba(0,0,0,.35)' : 'rgba(40,30,20,.24)'); g.fillStyle = r; g.fillRect(0, 0, W, H);
}
const log = (s, x, y, size, a, w = 0) => { if (!window.__TXT) return; const m = g.getTransform(), z = Math.hypot(m.a, m.b); window.__TXT.push({ s, x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f, px: size * z, w: w * z, a }); };   // dibaca baca.mjs
function text(s, x, y, size, col, o = {}) {
  g.save(); g.globalAlpha *= o.a ?? 1; g.font = F(size); g.letterSpacing = -.04 * size + 'px'; g.wordSpacing = .1 * size + 'px'; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = col; if (o.tepi) { g.strokeStyle = o.tepi; g.lineWidth = 34; g.lineJoin = 'round'; g.strokeText(s, x, y); g.restore(); return; }
  log(s, x - (o.align ? g.measureText(s).width / 2 : 0), y, size, g.globalAlpha, g.measureText(s).width);
  if (o.sy || o.sx || o.rot) { g.translate(x, y); g.rotate(o.rot || 0); g.scale(o.sx || 1, o.sy || 1); g.fillText(s, 0, 0); } else g.fillText(s, x, y);
  g.restore();
}
const wid = (s, size) => (g.font = F(size), g.letterSpacing = -.04 * size + 'px', g.wordSpacing = .1 * size + 'px', g.measureText(s).width);
const burst = (x, y, r0, r1, n, col, w, seed) => { const R = rng(seed); for (let i = 0; i < n; i++) { const a = (i + R() * .6) * TAU / n, q = .75 + R() * .5; pl(g, [[x + r0 * q * Math.cos(a), y + r0 * q * Math.sin(a)], [x + r1 * q * Math.cos(a), y + r1 * q * Math.sin(a)]], 1, col, w); } };
const spiky = (x, y, R, r, n, rot, col) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r : R; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.closePath(); g.fillStyle = col; g.fill(); };
const loopy = (x, y, rx, ry, turns, seed, wob = .08) => { const R = rng(seed), p = R() * 6; return Array.from({ length: turns * 40 + 1 }, (_, i) => { const a = i / 40 * TAU, q = 1 + wob * Math.sin(a * 1.7 + p) + wob * .7 * Math.sin(a * .6 + p * 2); return [x + rx * q * Math.cos(a - 2), y + ry * q * Math.sin(a - 2)]; }); };

// huruf coretan: tiap huruf = 3 garis x 24 titik, supaya HIDUP bisa berubah jadi KAPAN
const LET = {
  K: [[[0, 0], [.02, 1]], [[.95, 0], [.05, .55]], [[.2, .45], [1, 1]]], A: [[[0, 1], [.5, 0]], [[.5, 0], [1, 1]], [[.12, .68], [.9, .62]]],
  P: [[[.05, 0], [.05, 1]], [[.05, .02], [.7, .02], [1, .2], [.92, .42], [.6, .54], [.05, .55]], [[.05, .02], [.7, .02], [1, .2], [.92, .42], [.6, .54], [.05, .55]]], N: [[[0, 1], [.02, 0]], [[.02, 0], [.98, 1]], [[.98, 1], [1, 0]]],
  H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, .5], [1, .5]]], I: [[[.5, 0], [.5, 1]], [[.5, 0], [.5, 1]], [[.5, 0], [.5, 1]]],
  D: [[[0, 0], [0, 1]], [[0, 0], [.6, .04], [1, .3], [1, .7], [.6, .96], [0, 1]], [[0, 0], [.6, .04], [1, .3], [1, .7], [.6, .96], [0, 1]]], U: [[[0, 0], [0, .65], [.2, .95], [.5, 1]], [[1, 0], [1, .65], [.8, .95], [.5, 1]], [[0, .65], [.2, .95], [.5, 1], [.8, .95], [1, .65]]],
};
const sample = (p, n = 24) => Array.from({ length: n }, (_, i) => { const q = i / (n - 1) * (p.length - 1), j = Math.min(p.length - 2, Math.floor(q)); return [lerp(p[j][0], p[j + 1][0], q - j), lerp(p[j][1], p[j + 1][1], q - j)]; });
const STK = Object.fromEntries(Object.entries(LET).map(([k, v]) => [k, v.map(p => sample(p))]));
function scribble(a, b, k, box, seed, passes, lw, col) { // box: [x, y, w, h, rot]
  const [x, y, w, h, rot = 0] = box, c = Math.cos(rot), s = Math.sin(rot);
  for (let q = 0; q < passes; q++) for (let j = 0; j < 3; j++) {
    const R = rng(seed * 97 + q * 31 + j * 7 + 1), o = () => (R() - .5) * (passes > 1 ? .13 : 0), [ax, ay, bx, by] = [o(), o() * .6, o(), o() * .6], bend = o() * .8;
    const pts = STK[a][j].map((p, i) => { const e = STK[b][j][i], f = i / 23, u = lerp(p[0], e[0], k) - .5 + lerp(ax, bx, f) + bend * Math.sin(f * Math.PI), v = lerp(p[1], e[1], k) - .5 + lerp(ay, by, f); return [x + u * w * c - v * h * s, y + u * w * s + v * h * c]; });
    pl(g, pts, 1, col, lw * (passes > 1 ? .55 + R() * .8 : 1));
  }
}
const KBOX = i => [540 + (i - 2) * 178, 800 + [6, -14, 10, -4, 8][i], 118, [430, 370, 400, 360, 440][i], [-.05, .03, .02, -.04, .05][i]];
function kapan(f) { [...'KAPAN'].forEach((c, i) => scribble(c, c, 0, KBOX(i), i + 1 + f * 9, 5, 15, C.ink)); pl(g, [[120, 1060], [560, 1036], [930, 1022], [420, 1062], [700, 1052]], 1, C.red, 9); }

// ------------------------------------------------------------ 0–4 pertanyaan
let QS, QL; const LINES = ['kapan', 'terakhir', 'kali kamu', 'pakai', 'matematika?'];
const lineY = i => 340 + i * QS * 1.13;
function cam(z, fx, fy) { g.translate(540, 800); g.scale(z, z); g.translate(-fx, -fy); }
function qCam(t) {
  const c = i => [QL[i].x + QL[i].w / 2, lineY(i) - QS * .3], K = [[0, 820 / QL[0].w, ...c(0)], [T.q[1], 860 / QL[1].w, ...c(1)], [T.q[2], 860 / QL[2].w, ...c(2)], [T.q[4], 660 / QL[3].w, ...c(3)], [T.q[5], 1, 540, lineY(2) + 20]];
  let i = K.findLastIndex(k => t >= k[0] - .07); i = Math.max(i, 0); if (!i) return K[0].slice(1).map((v, j) => j ? v : v * (1 + t * .05));
  const e = outExpo(prog(t, K[i][0] - .07, .38)); return [1, 2, 3].map(j => lerp(K[i - 1][j], K[i][j], e) * (j === 1 ? 1 + .02 * prog(t, K[i][0], i === 4 ? 2.5 : .5) : 1));
}
const DOOD = [['+', 170, 215, 190], ['=', 860, 330, 170], ['÷', 880, 1265, 190], ['×', 170, 1290, 190], ['π', 500, 180, 150], ['%', 540, 1290, 170], ['½', 880, 640, 150], ['√', 330, 1420, 160], ['x²', 730, 1430, 150], ['°', 720, 215, 170]];
function sym(s, x, y, size, col, a) {
  if (s === 'π' || s === '√') { const q = size * .4, p = s === 'π' ? [[[-1, -.7], [1, -.8]], [[-.45, -.7], [-.6, .8]], [[.4, -.75], [.4, .6], [.75, .75]]] : [[[-1, .1], [-.65, 0], [-.3, .9], [.15, -.9], [1.1, -.95]]]; p.forEach(l => pl(g, l.map(v => [x + v[0] * q, y + v[1] * q]), 1, col, size * .075)); return; }
  g.save(); g.translate(x, y); g.rotate(a); g.font = `${size}px Brush`; g.letterSpacing = '0px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, 0, 0); g.restore();
}
function sQ(t, f) {
  const base = f === 1 ? C.red : f === 2 ? C.yellow : t >= T.q[5] && f < T.q[5] * 24 + 2 ? C.yellow : C.paper; fill(base, t);
  if (f === 0) return kapan(0);
  if (f < 3) { const s = 820 / QL[0].w * QS; return f === 1 ? text('kapan', 540, 1500, s, C.ink, { align: 'center', sy: 3.4 }) : text('kapan', 540, 800 + s * .3, s, C.ink, { align: 'center' }); }
  const [z, fx, fy] = qCam(t), dim = 1 - .9 * smooth(prog(t, T.fokus, .3)); g.save(); cam(z, fx, fy);
  if (t < .62) for (const y of [lineY(0), lineY(0) - QS * .54]) pl(g, [[-300, y], [1500, y]], 1, C.ink, 2, [14, 12]);
  text('kapan', QL[0].x, lineY(0), QS, C.ink);
  g.globalAlpha = dim;
  if (t >= T.q[1] - .05) { text('terakhir', QL[1].x, lineY(1), QS, C.ink); const e = smooth(prog(t, T.q[1] + .08, .26)); if (e < 1) { g.fillStyle = C.ink; g.fillRect(QL[1].x - 8 + (QL[1].w + 16) * e, lineY(1) - QS * .86, (QL[1].w + 16) * (1 - e), QS * 1.12); } }
  if (t >= T.q[2]) text('kali', QL[2].x, lineY(2), QS, C.ink);
  if (t >= T.q[3]) { const x = QL[2].x + wid('kali ', QS), w = wid('kamu', QS); text('kamu', x, lineY(2), QS, C.ink); pl(g, loopy(x + w / 2, lineY(2) - QS * .3, w * .6, QS * .62, 2, 4), prog(t, T.q[3], .3), C.red, 6); }
  if (t >= T.q[4]) { const { x, w } = QL[3], y0 = lineY(3) - QS * .84, y1 = lineY(3) + QS * .32, e = outExpo(prog(t, T.q[4], .25)); text('pakai', x, lineY(3), QS, C.ink);
    if (t < T.q[5] + .1) { g.strokeStyle = C.ink; g.lineWidth = 3; g.strokeRect(x - 14, y0, (w + 28) * e, y1 - y0); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.fillStyle = C.paper; const px = x - 14 + (w + 28) * e * a, py = lerp(y0, y1, b); g.fillRect(px - 8, py - 8, 16, 16); g.strokeRect(px - 8, py - 8, 16, 16); } } }
  if (t >= T.q[5]) text('matematika?', QL[4].x, lineY(4), QS, C.ink);
  g.restore();
  if (t >= T.q[5]) { const o = outExpo(prog(t, T.q[5], .5)), out = inQuad(prog(t, T.fokus - .15, .4)); if (out < 1) DOOD.forEach(([s, x, y, z], i) => { const a = Math.sin(t * 2 + i) * .12 + (1 - o) * 3; sym(s, lerp(540, x, o) + out * (x - 540) * 1.6, lerp(800, y, o) + out * (y - 800) * 1.2, z * (.5 + .5 * o), i % 3 === 1 ? C.red : C.ink, a); }); }
  const k = prog(t, T.fokus, .45), kx = 540 + (QL[0].x + QL[0].w / 2 - fx) * z, ky = 800 + (lineY(0) - QS * .27 - fy) * z;
  if (k > 0) pl(g, loopy(kx, ky, QL[0].w * .66 * z, QS * .68 * z, 3, 11 + (f >> 2) % 2, .06), k, C.red, 9);
  if (t >= T.iris) { const e = prog(t, T.iris, .46), r = 1700 * (1 - inQuad(e) * .4 - .6 * outExpo(e * .7)) * (1 - e ** 6); g.save(); g.beginPath(); g.rect(0, 0, W, H); g.arc(kx, ky, Math.max(0, r), 0, TAU, true); g.fillStyle = C.ink; g.fill('evenodd'); g.beginPath(); g.arc(kx, ky, Math.max(0, r), 0, TAU); g.strokeStyle = C.red; g.lineWidth = 26; g.stroke(); g.restore(); }
}
// ------------------------------------------------------------ 4–8 barusan
const CLK = [828, 545];
function head(n, t, t0) { const im = IMG[n], e = outBack(prog(t, t0, .34), 1.6), w = 1030 * lerp(.86, 1, e), h = w * im.height / im.width; g.save(); g.translate(540, H + 68 + 260 * (1 - e)); g.rotate(.018 * Math.sin((t - t0) * 2.2)); g.drawImage(im, -w / 2, -h + 6 * Math.sin(t * 3), w, h); g.restore(); }
function sBarusan(t, f) {
  fill(C.ink, t);
  if (t < T.ingat[0]) {
    const b0 = T.barusan; if (f < b0 * 24 + 2) spiky(540, 1350, 1100, 500, 11, .2 + f, C.red); else if (t < b0 + .5) burst(540, 1330, 560 + 500 * outExpo(prog(t, b0 + .08, .4)), 700 + 620 * outExpo(prog(t, b0 + .08, .4)), 17, C.red, 14 * (1 - prog(t, b0 + .1, .4)), 5);
    head('kaget', t, b0); const e = prog(t, b0, .2), w = wid('barusan.', 212); text('barusan.', 80, 520, 212, C.cream); g.fillStyle = C.cream; const cw = lerp(w, 12, outExpo(e)); if (t < b0 + 1.1 && (t < b0 + .4 || f % 12 < 7)) g.fillRect(e < 1 ? 80 + w - cw + 14 * e : 80 + w + 18, 350, cw, 190);
    return;
  }
  head('mikir', t, T.ingat[0]); const S = 128;
  ['waktu', 'kamu', 'mengira-ngira', '“kapan”.'].forEach((s, i) => { if (t < T.ingat[i]) return; const x = i === 1 ? 80 + wid('waktu ', S) : 80, y = [250, 250, 385, 520][i]; text(s, x, y, S, i === 3 ? C.red : C.cream); });
  const k = prog(t, T.ingat[0] + .1, .5), [x, y] = CLK, r = 122; if (k > 0) {
    pl(g, arcPts(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * 1.03, 60), k, C.red, 11); const back = 1 - outExpo(prog(t, T.ingat[0] + .2, 1.3)), a0 = -Math.PI / 2;
    for (let i = 0; i < 12; i++) if (k > i / 12) { const a = i * TAU / 12; pl(g, [[x + r * .82 * Math.cos(a), y + r * .82 * Math.sin(a)], [x + r * .7 * Math.cos(a), y + r * .7 * Math.sin(a)]], 1, C.red, 7); }
    const m = a0 + back * TAU * 5, hh = back * TAU * 5 / 12; pl(g, [[x, y], [x + 86 * Math.cos(m), y + 86 * Math.sin(m)]], 1, C.cream, 10); pl(g, [[x, y], [x + 56 * Math.cos(hh), y + 56 * Math.sin(hh)]], 1, C.cream, 10);
  }
  label(g, 'sekarang − dulu = ?', 470, 742, 96, prog(t, T.rumus, .2), C.red); const gk = prog(t, T.rumus + .35, .3); pl(g, [[120, 806], [480, 794], [830, 788]], gk, C.red, 8);
}
// ------------------------------------------------------------ cincin benda + bintang {10/3}
const RC = [540, 800], RR = 372, ORDER = Array.from({ length: 11 }, (_, k) => 3 * k % 10);
const ringPos = (i, rot, R = RR, tilt = 1) => { const a = -Math.PI / 2 + i * TAU / 10 + rot; return [RC[0] + R * Math.cos(a), RC[1] + R * Math.sin(a) * tilt]; };
function sRing(t, f) {
  fill(C.paper, t); const r0 = T.ring, r9 = T.star + 10 * T.hop, rot = -.10 * (t - r0) - 1.2 * inQuad(prog(t, T.kata[0] - .2, .2)), jx = outBack(prog(t, r0, .4), 1.3);
  const pos = i => { const p = ringPos(i, rot, RR * (i ? outBack(prog(t, r0 + i * .03, .4), 1.5) : 1)); return i ? p : [lerp(CLK[0], p[0], jx), lerp(CLK[1], p[1], jx)]; };
  const nDone = (t - T.star) / T.hop, col = f >= r9 * 24 && f < r9 * 24 + 2 ? C.yellow : C.red;
  if (nDone > 0) { const pts = []; for (let k = 0; k <= Math.min(10, Math.floor(nDone)); k++) pts.push(pos(ORDER[k])); if (nDone < 10) { const k = Math.floor(nDone), a = pos(ORDER[k]), b = pos(ORDER[k + 1]), e = outExpo((nDone - k) * 1.05); pts.push([lerp(a[0], b[0], e), lerp(a[1], b[1], e)]); } if (nDone >= 10) { g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.fillStyle = 'rgba(239,59,29,.22)'; g.fill('evenodd'); } pl(g, pts, 1, C.red, nDone >= 10 ? 13 : 9); }
  RING.forEach((n, i) => { const land = T.star + T.hop * (i ? ORDER.indexOf(i) : 0), hit = t - land, bump = hit >= 0 ? .28 * Math.exp(-hit * 9) : 0, all = t >= r9 ? .22 * Math.exp(-(t - r9) * 8) : 0, [x, y] = pos(i), s = (i ? outBack(prog(t, r0 + i * .03, .35)) : lerp(1.7, 1, prog(t, r0, .4))) * .80;
    if (hit >= 0 && hit < .2) burst(x, y, 95 + 200 * hit, 130 + 330 * hit, 9, C.red, 8, i + 3);
    if (hit >= 0 && hit < .09) { g.fillStyle = C.yellow; g.beginPath(); g.arc(x, y, 118, 0, TAU); g.fill(); }
    obj(g, n, x, y, s * (1 + bump + all), { rot: .05 * Math.sin(t * 2 + i) + bump * .6, k: prog(t, land, .3), t }); });
  text('matematika', 540, 800 + (t < T.selalu ? 22 : -8), 68, C.ink, { align: 'center' }); if (t >= T.selalu) text('selalu ada.', 540, 866, 68, C.red, { align: 'center' });
}
function sPutar(t, t0, next, f) { // cincin miring berputar cepat, benda berikutnya maju ke depan
  fill(C.paper, t); const p = prog(t, t0, .5), e = outExpo(p * .9), tilt = lerp(.34, .5, p), i0 = RING.indexOf(next), rot = Math.PI - i0 * TAU / 10 - 3.6 * (1 - e);
  const R = 400, L0 = RING.map((n, i) => { const a = -Math.PI / 2 + i * TAU / 10 + rot; return [n, a, Math.sin(a)]; }).sort((a, b) => a[2] - b[2]);
  if (p < .5) { const q = rng(f); for (let i = 0; i < 7; i++) { const y = 420 + q() * 760, x = q() * 700; pl(g, [[x, y], [x + 160 + q() * 260, y]], 1, i % 2 ? C.red : C.ink, 4); } }
  for (const [n, a, d] of L0) { const near = n === next ? inQuad(prog(t, t0 + .3, .2)) : 0; obj(g, n, lerp(RC[0] + R * Math.cos(a), 540, near), lerp(760 + R * d * tilt, 740, near), lerp(.62 + .5 * (d + 1) / 2, 2.2, near), { k: 1, t }); }
}
// ------------------------------------------------------------ satu benda, satu kata
function sKata(i, t, f) {
  const t0 = T.kata[i], u = t - t0, [n, s] = KATA[i];
  if (i === 2) return sBola(t, u, f);
  const bg = i ? C.yellow : C.ink, line = i ? C.ink : C.cream, fr = f - Math.round(t0 * 24); fill(fr === 0 ? C.red : bg, t);
  const R = 640 * outExpo(prog(u, 0, .35)) * (1 - .25 * prog(u, .3, 1.2)); spiky(540, 720, R, R * .52, 9, u * .35, i ? C.cream : C.yellow);
  const e = outBack(prog(u, .02, .36), 1.8); obj(g, n, 540 + (i ? 0 : 52), 730, 2.75 * (1 + .015 * u), { sx: Math.max(.05, e), rot: -.05 + .05 * Math.sin(u * 3), line: C.ink, k: prog(u, .3, .5), t, math: C.red });
  const w = wid(s, 160); if (!i) text(s, 90, 1250, 160, line, { tepi: bg }); text(s, 90, 1250, 160, line); const cw = lerp(w, 12, outExpo(prog(u, 0, .22))); if (u < .9 && (u < .3 || f % 12 < 7)) { g.fillStyle = line; g.fillRect(u < .22 ? 90 + w - cw : 90 + w + 16, 1125, cw, 145); }
  label(g, i ? '4 ketuk, berulang' : '1 gram kopi, 15 gram air', i ? 330 : 440, 1345, 74, prog(u, .35, .2), i ? C.ink : C.red);
}
function sBola(t, u, f) {
  fill(C.paper, t); const x0 = 130, x1 = 880, y0 = 1010, top = 430, e = clamp(u / 1.15), px = q => lerp(x0, x1, q), py = q => y0 - 4 * (y0 - top) * q * (1 - q);
  pl(g, [[70, y0 + 92], [940, y0 + 92]], 1, C.ink, 8); const pts = Array.from({ length: 61 }, (_, i) => [px(i / 60), py(i / 60)]); pl(g, pts, e, C.red, 13, [30, 24]);
  for (let i = 1; i < 8; i++) if (e > i / 8) { const x = px(i / 8), yy = py(i / 8); pl(g, [[x, y0 + 80], [x, yy + 24]], prog(e, i / 8, .12), C.ink, 3, [6, 12]); g.fillStyle = C.red; g.beginPath(); g.arc(x, yy, 13, 0, TAU); g.fill(); }
  const land = u - 1.15, by = land > 0 ? -90 * Math.abs(Math.sin(land * 7)) * Math.exp(-land * 4) : 0, sq = land > 0 ? .25 * Math.exp(-land * 14) : 0;
  obj(g, 'bola', px(e), py(e) + by + 8, 1.05 * (1 + (u < .12 ? 1.1 * (1 - u / .12) : 0)), { rot: u * 4.5 * (land > 0 ? 1.15 / u : 1), sx: 1 + sq });
  if (land > 0 && land < .2) burst(x1, y0 + 80, 100 + 200 * land, 150 + 330 * land, 9, C.red, 8, 8);
  if (land > 0) { const k = prog(land, 0, .3), y = y0 + 128; pl(g, [[x1, y], [x0, y]], k, C.red, 9); for (const x of [x0, x1]) pl(g, [[x, y - 20], [x, y + 20]], x === x1 ? 1 : prog(k, .9, .1), C.red, 9); }
  if (e > .5) { pl(g, [[505, top - 70], [505, top - 120]], prog(e, .5, .1), C.red, 8); label(g, 'titik tertinggi', 505, top - 160, 66, prog(e, .52, .15), C.red); }
  text('di jarak.', 90, 1312, 160, C.ink); label(g, 'lintasannya hampir parabola', 468, 1405, 66, prog(u, .4, .2), C.red);
}
// ------------------------------------------------------------ hitung jari -> HIDUP
function sJari(t, f) {
  const n = T.jari.findLastIndex(a => t >= a), u = t - T.jari[n], fr = f - Math.round(T.jari[n] * 24); fill(fr === 0 ? (n === 4 ? C.yellow : C.red) : C.ink, t);
  const im = IMG['jari' + (n + 1)], e = outBack(prog(u, 0, .2), 2.4), s = lerp(.93, 1, e) * 1.02; if (n === 4 && u < .5) burst(560, 1180, 420 + 700 * u, 560 + 900 * u, 21, C.red, 15 * (1 - u * 1.6), 6);
  g.save(); g.translate(560, H + 40); g.rotate((n % 2 ? .035 : -.03) * (1 - .3 * e)); g.drawImage(im, -im.width * s / 2, -im.height * s, im.width * s, im.height * s); g.restore();
  const S = 860 / wid('menyebutnya', 100) * 100; [['selama', 0, 0], ['ini', 1, 0], ['kamu', 2, 1], ['menyebutnya', 3, 2]].forEach(([w, i, r]) => { if (n >= i) text(w, 90 + (i === 1 ? wid('selama ', S) : 0), 300 + r * S * 1.12, S, C.cream); });
  label(g, String(n + 1), n === 4 ? 880 : 850, 850, 300, prog(u, 0, .18), C.red);
}
const HX = i => 160 + i * 178, HY = 1290, HS = 200;
function sHidup(t, f) {
  const n = T.hidup.findLastIndex(a => t >= a), u = t - T.hidup[n], [o, bg, line, math] = FLIP[n]; fill(bg, t);
  const R = 560 * outExpo(prog(u, 0, .2)); if (n !== 0) spiky(540, 690, R, R * .62, 12, n + u * .4, n === 1 || n === 4 ? '#2A231C' : n === 2 ? '#C92C12' : C.cream);
  obj(g, o, 540, 700, 2.9 * lerp(1.18, 1, outExpo(prog(u, 0, .22))) * (1 + .03 * u), { sx: lerp(.4, 1, outExpo(prog(u, 0, .16))) * (n === 4 && u > .5 ? 1 - .3 * Math.sin((u - .5) * Math.PI * 4) ** 2 : 1), line, math, k: prog(u, -.02, .16), t, rot: -.06 + .06 * n * .5 });
  [...'HIDUP'].forEach((c, i) => { if (i <= n) text(c.toLowerCase(), HX(i), HY - (i === n ? 40 * (1 - outBack(prog(u, 0, .16))) : 0), HS, i === n && u < .09 ? (bg === C.red ? C.yellow : C.red) : line === C.cream || bg === C.red ? C.cream : C.ink, { align: 'center' }); });
}
// ------------------------------------------------------------ hening: bintang {5/2}, lalu HIDUP -> KAPAN
// huruf ke-i ditaruh di titik 2i mod 5, jadi garis bintang {5/2} mengeja h -> i -> d -> u -> p -> (h)
const PEN = i => { const a = -Math.PI / 2 + (2 * i % 5) * TAU / 5; return [540 + 330 * Math.cos(a), 800 + 330 * Math.sin(a)]; };
// kupu-kupu dari huruf terakhir: melingkari h, menarik garis h -> i -> d -> u -> p -> h, lalu terbang keluar
const ujung = s => { const n = clamp((s - T.star5) / T.eja, 0, 4.999), k = Math.floor(n), A = PEN(k), B = PEN((k + 1) % 5), q = 82 / Math.hypot(B[0] - A[0], B[1] - A[1]), v = lerp(q, 1 - q, smooth(n - k)); return [lerp(A[0], B[0], v), lerp(A[1], B[1], v)]; };
const bez = (P, p) => { while (P.length > 1) P = P.slice(1).map((b, i) => [lerp(P[i][0], b[0], p), lerp(P[i][1], b[1], p)]); return P[0]; };
function kupu(t) {
  const nd = (t - T.star5) / T.eja, a = prog(t, T.hening, T.star5 - T.hening), out = prog(t, T.star5 + 5 * T.eja, .5) ** 1.5; let x = 0, y = 0, rot = lerp(.06, 2.83, smooth(a));
  for (let j = -3; j <= 3; j++) { const p = ujung(t + j * .025); x += p[0] / 7; y += p[1] / 7; }
  if (a < 1) [x, y] = bez([[540, 700], [330, 330], [820, 180], ujung(T.star5)], smooth(a));
  for (let k = 1; k < 5; k++) rot += TAU * .4 * smooth(clamp((nd - k + .2) / .4));
  if (out > 0) { [x, y] = bez([ujung(T.star5 + 5 * T.eja), [250, 380], [800, -190]], out); rot += .5 * out; }
  return { x, y, s: lerp(3.009, .62, 1 - (1 - a) ** 2), rot, sx: .66 + .34 * Math.cos((t - T.hening) * TAU * 6), k: 1 - prog(t, T.hening, .2), on: out < 1 };
}
function sHening(t, f) {
  const buka = prog(t, T.hening, .6), ku = kupu(t);
  if (buka < 1) { // latar terang terbuka dari tubuh kupu-kupu; huruf dan kupu-kupu tidak pernah putus
    fill(C.ink, t); spiky(540, 690, 560 * (1 - buka), 347 * (1 - buka), 12, 4.5 + (t - T.hening) * .4, '#2A231C'); lapis(t, f, C.cream, ku);
    const r = 2100 * buka ** 2.2; g.save(); g.beginPath(); g.arc(ku.x, ku.y, r, 0, TAU); g.clip(); fill(C.paper, t); lapis(t, f, C.ink, ku); g.restore(); g.beginPath(); g.arc(ku.x, ku.y, r, 0, TAU); g.strokeStyle = C.red; g.lineWidth = 24 * clamp((r - 230) / 150); if (r > 230) g.stroke();   // cincin baru tampak setelah lebih lebar dari kupu-kupu
  } else { fill(C.paper, t); lapis(t, f, C.ink, ku); }
}
function lapis(t, f, tinta, ku) {
  const E = i => smooth(prog(t, T.hening + [0, .08, .03, .05, .1][i], .6)), c1 = inQuad(prog(t, T.runtuh, .4)), k2 = outExpo(prog(t, T.runtuh + .4, .33));
  const gk = outExpo(prog(t, T.intro - .08, .5)) * (1 - smooth(prog(t, T.keluar + .12, .26))), gs = lerp(1, .5, gk), gy = lerp(800, 335, gk);
  if (t >= T.intro && t < T.runtuh + .1) sIntro(t, f);
  const P0 = i => { const e = E(i), [x, y] = PEN(i), d = 9 * Math.sin(t * 1.4 + i * 2), q = 9 * Math.cos(t * 1.1 + i * 3), a = c1 * 2.4, X0 = lerp(HX(i), x + d, e), Y0 = lerp(HY - 70, y + q, e) + [0, 1, 0, 0, 2][i] * 480 * e * (1 - e), dx = (X0 - 540) * (1 - c1 * .82), dy = (Y0 - 800) * (1 - c1 * .82); return [540 + (dx * Math.cos(a) - dy * Math.sin(a)) * gs, gy + (dx * Math.sin(a) + dy * Math.cos(a)) * gs]; };
  const nd = (t - T.star5) / T.eja, gap = 82 * (1 - c1 * .7) * gs; if (nd > 0 && k2 < .3) for (let k = 0; k < Math.min(5, nd); k++) { // garis berhenti sebelum huruf
    const A = P0(k), B = P0((k + 1) % 5), d = Math.hypot(B[0] - A[0], B[1] - A[1]), q = gap / d, m = f => [lerp(A[0], B[0], f), lerp(A[1], B[1], f)]; pl(g, [m(q), m(1 - q)], smooth(nd - k), C.red, 7 * lerp(1, .8, gk)); }
  if (c1 > .2 && k2 < .97) pl(g, loopy(540, 800, 300 + 120 * k2, 260, 4, f, .3), prog(c1, .2, .8) * (1 - k2 * .75), C.red, 6);
  const R = rng(21); for (let i = 0; i < 6; i++) { const a = R() * TAU, r = 440 + R() * 90; g.save(); g.globalAlpha = (1 - gk) * prog(t, T.star5 - .2, .4); g.fillStyle = C.ink; g.beginPath(); g.arc(540 + r * gs * Math.cos(a + t * .1) * (1 - c1), gy + r * gs * 1.2 * Math.sin(a + t * .1) * (1 - c1), (5 + R() * 5) * gs, 0, TAU); g.fill(); g.restore(); }   // di luar lingkaran huruf, supaya tidak terbaca sebagai titik huruf i
  if (ku.on) obj(g, 'kupu', ku.x, ku.y, ku.s, { rot: ku.rot, sx: ku.sx, line: tinta, math: C.red, k: ku.k, t });
  [...'HIDUP'].forEach((c, i) => { const e = E(i), [x, y] = P0(i), rot = (i % 2 ? .25 : -.2) * e * (1 - c1);
    if (t < T.runtuh) { const u = t - (nd >= 5 && !i ? T.star5 + 5 * T.eja : T.star5 + T.eja * i), hit = u >= 0 ? .42 * Math.exp(-u * 8) : 0;   // huruf berdenyut saat garis tiba
      text(c.toLowerCase(), x + 38 * Math.sin(rot) * gs, y + lerp(70, 40 + 40 * hit, e) * gs, lerp(HS, 132 * (1 + hit), e) * gs, u >= 0 && u < .2 ? C.red : tinta, { align: 'center', rot }); }
    else { const b = KBOX(i); scribble(c, 'KAPAN'[i], k2, [lerp(x, b[0], k2), lerp(y, b[1], k2), lerp(74, b[2], k2), lerp(96, b[3], k2), lerp(c1 * 5 + i, b[4], k2)], i + 1 + (k2 > .97 ? 0 : (f >> 1) % 5) * 9, k2 > 0 ? 5 : 1, lerp(24, 15, k2), C.ink); } });
  if (k2 > .6) pl(g, [[120, 1060], [560, 1036], [930, 1022], [420, 1062], [700, 1052]], prog(k2, .6, .38), C.red, 9);
}
// ------------------------------------------------------------ pengenalan akun
const TOPIK = [['soal cerita', '?'], ['trik hitung', '×'], ['pecahan', '½'], ['logika', '⇒']]   // semuanya sudah punya film di films/;
const SEBAR = [[150, 185], [930, 185], [205, 405], [970, 372], [842, 508], [905, 668], [940, 822], [138, 1372], [286, 1370], [432, 1372]];   // tempat 10 benda cincin di "berbagai hal menarik lainnya"
function sIntro(t, f) {
  const a = outBack(prog(t, T.intro, .42), 1.3), z = inQuad(prog(t, T.keluar, .22)), im = IMG.halo, beat = Math.abs(Math.sin((t - T.intro) * Math.PI * 2)), h = 920, w = h * im.width / im.height;
  spiky(790, 1560, 545 * outExpo(prog(t, T.intro, .5)) * (1 - z), 385 * outExpo(prog(t, T.intro, .5)) * (1 - z), 13, t * .12, C.yellow);
  RING.forEach((n, i) => { const t0 = T.lain + T.lagi[1] + i * .07, k = prog(t, t0, .3), o = inQuad(prog(t, T.ajak - .22 + i * .01, .14)); if (k <= 0 || o >= 1) return; const [x, y] = SEBAR[i], b = .06 * Math.exp(-((t - T.lain) % .5) * 8); obj(g, n, x, y, .66 * outBack(k) * (1 - o) * (1 + b), { rot: .09 * Math.sin(t * 2.4 + i * 1.7), t }); if (k < .6) burst(x, y, 70 + 90 * k, 90 + 130 * k, 8, C.red, 6, i + 3); });
  g.save(); g.translate(752, H + 18 + 1100 * (1 - a) + 1200 * z); g.rotate(.022 * Math.sin((t - T.intro) * Math.PI * 2)); g.drawImage(im, -w / 2, -h - 10 * beat, w, h); g.restore();
  g.save(); g.translate(-1100 * z, 0);
  [['di akun ini', C.ink], ['kita bahas', C.ink], ['matematika.', C.red]].forEach(([s, c], i) => { const k = prog(t, T.akun[i], .16); if (k > 0) text(s, 80 - 40 * (1 - outBack(k)), 700 + i * 128, 132, c, { a: k }); });
  TOPIK.forEach(([s, m], i) => { const k = prog(t, T.topik[i], .22), o = inQuad(prog(t, T.lain - .2 + i * .03, .16)); if (k <= 0 || o >= 1) return; const W0 = wid(s, 52) + 124, y = 1070 + i * 104, q = outBack(k);
    g.save(); g.translate(80 - 620 * o, y); g.rotate([-.018, .014, -.01, .018][i]); g.scale(q, q); g.beginPath(); g.roundRect(0, -42, W0, 84, 42); g.fillStyle = C.ink; g.fill(); text(s, 94, 17, 52, C.cream);
    if (m === '⇒') { pl(g, [[34, -8], [66, -8]], 1, C.red, 7); pl(g, [[34, 8], [66, 8]], 1, C.red, 7); pl(g, [[58, -22], [78, 0], [58, 22]], 1, C.red, 7); } else label(g, m, 56, 2, 74, 1, C.red); g.restore(); });
  const lo = inQuad(prog(t, T.ajak - .2, .16)); if (t >= T.lain && lo < 1) { g.save(); g.translate(-640 * lo, 0);
    ['dan berbagai', 'hal menarik', 'lainnya.'].forEach((s, i) => { const d = T.lagi[i]; const k = prog(t, T.lain + d, .16); if (k > 0) text(s, 80 - 40 * (1 - outBack(k)), 1092 + i * 88, 76, C.ink, { a: k }); }); g.restore(); }
  const aj = prog(t, T.ajak, .22); if (aj > 0) { const s = 'ikuti, ya!', w = wid(s, 70) + 84, q = outBack(aj) * (1 + .035 * Math.exp(-((t - T.ajak) % .5) * 9));   // ajakan: panahnya menunjuk nama akun
    g.save(); g.translate(80 + w / 2, 1185); g.rotate(-.03); g.scale(q, q); g.beginPath(); g.roundRect(-w / 2, -60, w, 120, 60); g.fillStyle = C.red; g.fill(); text(s, -w / 2 + 42, 24, 70, C.cream); g.restore();
    const p = prog(t, T.ajak + .2, .3); pl(g, [[232, 1278], [226, 1350], [262, 1424], [330, 1474]], p, C.ink, 11); if (p >= 1) pl(g, [[272, 1488], [336, 1478], [318, 1416]], 1, C.ink, 11); }
  g.restore();
}
function scene(t, f) {
  const K = T.kata, P = T.putar;
  if (t < T.barusan) sQ(t, f); else if (t < T.ring) { sBarusan(t, f); if (t >= T.buka) { const e = prog(t, T.buka, .5), r = 2100 * e ** 2.2; g.save(); g.beginPath(); g.arc(...CLK, r, 0, TAU); g.clip(); fill(C.paper, t); g.restore(); g.beginPath(); g.arc(...CLK, r, 0, TAU); g.strokeStyle = C.red; g.lineWidth = 24; g.stroke(); obj(g, 'jam', ...CLK, 1.36, { t }); } }
  else if (t < K[0]) sRing(t, f); else if (t < P[0]) sKata(0, t, f); else if (t < K[1]) sPutar(t, P[0], 'musik', f); else if (t < P[1]) sKata(1, t, f); else if (t < K[2]) sPutar(t, P[1], 'bola', f); else if (t < T.jari[0]) sKata(2, t, f);
  else if (t < T.hidup[0]) sJari(t, f); else if (t < T.hening) sHidup(t, f); else sHening(t, f);
}
function wm(t) { const a = .4 * smooth(prog(t, T.ring + .3, .6)) * (1 - smooth(prog(t, T.keluar - .05, .3))) * (1 + 1.5 * smooth(prog(t, T.intro, .4))); if (a <= 0) return; X.save(); X.globalAlpha = Math.min(1, a); const n = t >= T.ajak + .5 ? 1 + .16 * Math.exp(-(t - T.ajak - .5) * 7) : 1; X.translate(545, 1516); X.scale(n, n); X.translate(-545, -1516); X.font = '40px Lilita'; X.letterSpacing = '10px'; X.textAlign = 'center'; X.lineJoin = 'round'; X.lineWidth = 7; X.strokeStyle = C.cream; X.fillStyle = C.ink; X.strokeText('HAWREIREI', W / 2 + 5, 1530); X.fillText('HAWREIREI', W / 2 + 5, 1530); X.restore(); }
function finish(f, blur, t) {
  X.drawImage(L, 0, 0);                                        // alas tanpa filter: tepi blur tidak bocor ke frame sebelumnya
  X.filter = `url(#r${(f >> 1) % 4})` + (blur > .4 ? ` blur(${blur.toFixed(1)}px)` : ''); X.drawImage(L, -16, -28, W + 32, H + 56); X.filter = 'none'; wm(t);
  const R = rng(f + 5); X.globalCompositeOperation = 'overlay'; X.globalAlpha = .30; X.drawImage(noise[f % 4], -Math.floor(R() * 200), -Math.floor(R() * 200), 1300, 2140); X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1;
  if (f % 5 < 2) for (let i = 0; i < 3; i++) { X.fillStyle = i ? 'rgba(20,14,10,.5)' : 'rgba(255,250,235,.55)'; X.beginPath(); X.ellipse(R() * W, R() * H, 2 + R() * 4, 1 + R() * 2, R() * 3, 0, TAU); X.fill(); }
}
window.renderAt = t => { const f = Math.round(t * FPS) % (DUR * FPS); t = f / FPS; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; let b = 0; for (const [a, v] of BLUR) if (t >= a - .001 && t < a + .2) b = Math.max(b, v * (1 - (t - a) / .2) ** 2); scene(t, f); finish(f, f < 3 ? 0 : b, t); };
window.renderCover = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; fill(C.ink, 1); spiky(540, 1640, 1020, 640, 15, .1, C.red); g.save(); g.translate(540, H + 20); g.scale(.86, .86); g.translate(-540, -H); head('kaget', 9, 1); g.restore();
  const S = 890 / wid('matematika?', 100) * 100; [['kapan', C.yellow], ['terakhir kali', C.cream], ['kamu pakai', C.cream], ['matematika?', C.cream]].forEach(([w, c], i) => text(w, 80, 330 + i * S * 1.08, S, c)); finish(8, 0, 0); };
window.DURATION = DUR; window.T = T; window.layoutAt = t => { window.__TXT = []; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; scene(t, Math.round(t * FPS)); const r = window.__TXT; window.__TXT = null; return r; };
(async () => {
  await Promise.all(['800 40px Jakarta', '40px Brush', '40px Lilita'].map(f => document.fonts.load(f, 'aπ')));
  await Promise.all(['kaget', 'mikir', 'jari1', 'jari2', 'jari3', 'jari4', 'jari5', 'halo'].map(n => new Promise((ok, no) => { const i = new Image(); i.onload = () => (IMG[n] = i, ok()); i.onerror = no; i.src = `assets/${n}.png`; })));
  QS = 890 / wid('matematika?', 100) * 100; QL = LINES.map(s => ({ x: 92, w: wid(s, QS) }));
  for (let n = 0; n < 4; n++) { const c = Object.assign(document.createElement('canvas'), { width: 650, height: 1070 }), q = c.getContext('2d'), d = q.createImageData(650, 1070), R = rng(n + 1); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (R() + R() - 1) * 105; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } q.putImageData(d, 0, 0); noise.push(c); }
  window.__ready = true;
})();
