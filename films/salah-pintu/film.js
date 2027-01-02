// HAWREIREI — "Jangan Salah Pintu!" 25 soal, pilih pintu kiri (Budi) atau kanan (Ani). 9:16, gaya rumah: satu dunia kertas
// berpetak, tapi dilihat dari dalam. Lorongnya perspektif yang dihitung sendiri di Canvas 2D; semua gambar hanya bergantung pada t.
const DUR = 62.0, B = .5;              // 120 bpm: 1 ketuk = 0,5 dtk = 12 frame
window.DURATION = DUR;
const T = {
  lari: 2.5, soal1: 4.0, akhir: 58.0, mendarat: 59.0, kartu: 58.75, balik: 61.55,
  buka: 1.5
};                                     // buka = detik setelah soal tampil ketika pintu yang benar terungkap (0,5 dtk sebelum lewat)
const W = 1080, H = 1920, C = { ink: '#2B2219', cream: '#FBF3DF', cap: '#F5E9C4', red: '#C8463A', yel: '#F2B632', blue: '#2D5F8A', green: '#5E9A5A', ani: '#E2A93B', budi: '#4F86B5' };
const BABAK = [
  { lantai: '#F1E9D6', dinding: '#EADBB5', langit: '#BFDDE0', grid: '95,147,166', pensil: '#F2B632' },
  { lantai: '#E6EFEA', dinding: '#A6CCD3', langit: '#F5E3B8', grid: '45,95,138', pensil: '#C8463A' },
  { lantai: '#F7E9DA', dinding: '#EDBFA4', langit: '#F8DFA6', grid: '170,90,70', pensil: '#4F86B5' },
  { lantai: '#EEF0DA', dinding: '#BBD1A2', langit: '#D3E6EC', grid: '80,130,90', pensil: '#F2B632' },
  { lantai: '#2C5B84', dinding: '#23496D', langit: '#142C47', grid: '200,225,245', pensil: '#F2B632', malam: 1 },
];
const OPS = ['plus', 'minus', 'kali', 'bagi', 'pangkat'];

// ---------------------------------------------------------------- alat
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, ramp = (t, a, b) => clamp((t - a) / (b - a));
const io = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, out = u => 1 - Math.pow(1 - u, 3), el = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-5.5 * u) * Math.cos(u * Math.PI * 3.1);
const twos = t => Math.floor(t * 12 + 1e-6) / 12;
function rng(s) { s >>>= 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const cv = document.getElementById('c'), MAIN = cv.getContext('2d'); let g = MAIN, NOW = 0, TK = 0, TXT = [];
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mix = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), u)).toString(16).padStart(2, '0')).join('');

// ---------------------------------------------------------------- jalan: gerbang, portal, dan posisi kamera
const LX = 1.38, WALL = 3.15, G = [], PORTAL = [], KEY = [[0, 0, .1], [T.lari, .3, .3]];   // KEY: [t, z, kecepatan/dtk]
{ let t = 3, z = 7; KEY.push([t, z, 22]);
  SOAL.forEach((b, r) => { PORTAL.push({ r, z: z + 9, t: 0 });
    b.q.forEach((q, i) => { const t0 = t + (i ? 0 : 1), Z = z + (i ? 14 : 31), pass = t0 + 2;
      if (!i) KEY.push([t0, Z - 9.5, 12]);
      KEY.push([t0 + .5, Z - 7.2, .6], [t0 + T.buka + .12, Z - 6.35, 1.2], [pass, Z, 24]);
      G.push({ r, i, n: G.length + 1, z: Z, t0, buka: t0 + T.buka, pass, s: q[0], kiri: q[1], kanan: q[2], jwb: q[3], sisi: q[1] === q[3] ? -1 : 1, tampil: i ? t0 : t }); t = pass; z = Z; }); });
}
const ZE = Math.ceil((KEY[KEY.length - 1][1] + 26) / 120) * 120;   // kelipatan 120 = pola dinding, umbul, dan petak berulang persis
 KEY.push([T.akhir + 1.2, ZE - .35, .1], [DUR, ZE, .1]);      // akhir = susunan yang sama dengan awal, supaya berputar
PORTAL.push({ r: 0, z: ZE - 14, akhir: 1 });
function jalan(t) { let i = 1; while (i < KEY.length - 1 && t > KEY[i][0]) i++; const [a, p, m] = KEY[i - 1], [b, q, n] = KEY[i], h = b - a, u = clamp((t - a) / h), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * h * m + (-2 * u3 + 3 * u2) * q + (u3 - u2) * h * n; }
const tDi = z => { let a = 0, b = DUR; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; jalan(m) < z ? a = m : b = m; } return a; };
PORTAL.forEach(p => p.t = tDi(p.z));
const F = 1060, HY = 850, CAM = { x: 0, y: 1.85, z: 0, roll: 0, dy: 0 };
function kamera(t) { CAM.z = jalan(t); let x = 0, roll = 0, dy = 0;
  for (const q of G) { const u = t < q.pass ? io(ramp(t, q.buka + .1, q.pass - .04)) : 1 - io(ramp(t, q.pass + .04, q.pass + .5)); x += q.sisi * LX * u;
    if (t >= q.buka && t < q.pass + .5) roll += q.sisi * .05 * Math.sin(Math.PI * ramp(t, q.buka, q.pass + .25)); }
  const v = jalan(t + .02) - jalan(t - .02); dy = Math.sin(t * Math.PI * 4) * Math.min(.05, v * .04);
  for (const q of [T.mendarat]) if (t > q) dy += .05 * Math.exp(-(t - q) * 9) * Math.sin((t - q) * 60);
  Object.assign(CAM, { x, roll, dy }); }
const P = (x, y, z) => { const d = Math.max(.12, z - CAM.z), k = F / d; return [W / 2 + (x - CAM.x) * k, HY - (y - CAM.y - CAM.dy) * k, k]; };
const NEAR = .35, FAR = 62;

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
// rumus: tiap potongan [teks, warna]; '^' menaikkan potongan berikutnya
function rumus(parts, x, y, size) { g.save(); g.font = `${size}px Lilita`; const ws = parts.map(([s, , up]) => { g.font = `${up ? size * .58 : size}px Lilita`; return g.measureText(s).width; }); let cx = x - ws.reduce((a, b) => a + b, 0) / 2; g.restore();
  parts.forEach(([s, col, up], i) => { teks(s, cx, y - (up ? size * .42 : 0), up ? size * .58 : size, col, { align: 'left', tepi: col === C.ink ? null : C.ink }); cx += ws[i]; }); }
const potong = (s, akhir, warna) => { const [a, b] = s.split('^'); return b ? [[a, C.yel], [b, C.red, 1], [' = ', C.ink], [akhir, warna]] : [...s.split(' ').map((q, i) => [(i === 1 ? ' ' + q + ' ' : q), i === 1 ? C.ink : C.yel]), [' = ', C.ink], [akhir, warna]]; };
function pil(s, x, y, size, col) { g.save(); g.font = `${size}px Lilita`; g.letterSpacing = '3px'; const w = g.measureText(s).width + size * 1.2, h = size * 1.5; g.fillStyle = col; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill(); g.restore(); teks(s, x + 1, y + size * .35, size, C.cream, { sp: 3 }); return w; }

// ---------------------------------------------------------------- stiker
const IMG = {}, akar = '../../hawreirei-style/';
const HOST = { hai: ['template/sprites30/p14', 510], tantang: ['template/sprites30/p03', 510], pikir: ['template/sprites30/p01', 510], ide: ['template/sprites30/p02', 510], jempol: ['template/sprites30/p06', 510], tepuk: ['template/sprites30/p18', 510], sorak: ['template/sprites/hw_2', 361], tanya: ['template/sprites30/p17', 510], lari1: ['template/sprites30/p15', 510], lari2: ['template/sprites30/p16', 510] };
const ANAK = ['card', 'cheer', 'give', 'idea', 'idle', 'sad', 'scratch', 'think', 'wave', 'wow'];
function stiker(im, x, kaki, tinggi, o = {}) { if (!im) return; const k = tinggi / (o.badan || im.height), w = im.width * k, h = im.height * k; g.save(); g.translate(x, kaki); if (o.rot) g.rotate(o.rot); g.scale(o.sx || 1, o.sy || 1); g.drawImage(im, -w / 2, -h, w, h); g.restore(); }
function bayang(x, y, rx, a = .28) { g.save(); g.globalAlpha *= a; g.fillStyle = '#1E140A'; g.beginPath(); g.ellipse(x, y, rx, rx * .2, 0, 0, 7); g.fill(); g.restore(); }

// ---------------------------------------------------------------- dunia
const babakDi = z => { let r = 0; for (const p of PORTAL) if (z >= p.z) r = p.r; return r; };
function langit(t) { let r = 0, a = BABAK[0].langit; for (const p of PORTAL) { a = mix(a, BABAK[p.r].langit, ramp(t, p.t - .25, p.t + .05)); if (t > p.t - .1) r = p.r; }
  g.fillStyle = a; g.fillRect(-200, -200, W + 400, H + 400); const m = BABAK[r].malam, ox = -CAM.x * 30;
  if (m) { const q = rng(5); g.fillStyle = '#F5E9C4'; for (let i = 0; i < 60; i++) { const x = q() * W, y = q() * 820, s = 2 + q() * 4; g.globalAlpha = .5 + .5 * Math.sin(twos(t) * 3 + i); g.beginPath(); g.arc(x + ox, y, s, 0, 7); g.fill(); } g.globalAlpha = 1; }
  const sx = W / 2 + 190 + ox, sy = 560; jalur(Array.from({ length: 28 }, (_, i) => [sx + Math.cos(i * .2244) * 78, sy + Math.sin(i * .2244) * 78]), 3); g.fillStyle = m ? '#F5E9C4' : C.yel; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
  if (!m) for (const [x, y, s] of [[260, 610, 1], [470, 500, .7], [840, 700, .8]]) { g.beginPath(); for (const [dx, dy, r2] of [[-52, 8, 34], [-10, -14, 46], [44, 4, 38]]) { g.moveTo(x + ox + (dx + r2) * s, y + dy * s); g.arc(x + ox + dx * s, y + dy * s, r2 * s, 0, 7); } g.lineWidth = 10; g.strokeStyle = C.ink; g.stroke(); g.fillStyle = C.cream; g.fill(); } }
function bidang(a, b, c, d, fill) { const q = [P(...a), P(...b), P(...c), P(...d)]; g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } return q; }
const WH = 3.5;
function simbol(k, s, y, z, r, col) {     // lambang hitung di poster dinding, digambar sebagai bidang supaya ikut perspektif
  const bx = (y0, z0, y1, z1) => bidang([s, y + y0 * r, z + z0 * r], [s, y + y1 * r, z + z0 * r], [s, y + y1 * r, z + z1 * r], [s, y + y0 * r, z + z1 * r], col), w = .17;
  if (k === 'plus' || k === 'minus' || k === 'bagi') bx(-w, -.75, w, .75); if (k === 'plus') bx(-.75, -w, .75, w); if (k === 'bagi') { bx(.38, -.18, .74, .18); bx(-.74, -.18, -.38, .18); }
  if (k === 'kali') for (const q of [1, -1]) bidang([s, y + .62 * r, z + q * .42 * r], [s, y + .42 * r, z + q * .62 * r], [s, y - .62 * r, z - q * .42 * r], [s, y - .42 * r, z - q * .62 * r], col);
  if (k === 'pangkat') for (const q of [1, -1]) bidang([s, y + .75 * r, z], [s, y + .32 * r, z], [s, y - .5 * r, z + q * .62 * r], [s, y - .5 * r, z + q * .95 * r], col); }
function lorong() { const z0 = CAM.z + NEAR, z1 = CAM.z + FAR, cuts = [z0, ...PORTAL.map(p => p.z).filter(z => z > z0 && z < z1), z1];
  for (let i = cuts.length - 1; i > 0; i--) { const a = cuts[i - 1], b = cuts[i], r = babakDi(a + .001), S = BABAK[r];
    bidang([-WALL, 0, a], [WALL, 0, a], [WALL, 0, b], [-WALL, 0, b], S.lantai);
    for (const s of [-WALL, WALL]) bidang([s, 0, a], [s, WH, a], [s, WH, b], [s, 0, b], s < 0 ? S.dinding : mix(S.dinding, '#2B2219', .07));
    const ln = (p, q, al, lw) => { g.strokeStyle = `rgba(${S.grid},${al})`; g.lineWidth = lw; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); };
    for (let j = -6; j <= 6; j++) { const x = j * .5; ln(P(x, 0, a), P(x, 0, b), j % 3 ? .3 : .55, j % 3 ? 2 : 3.2); }
    for (let y = .5; y < WH; y += .5) for (const s of [-WALL, WALL]) ln(P(s, y, a), P(s, y, b), .24, 2);
    for (let j = Math.ceil(a / .5); j * .5 < b; j++) { const z = j * .5, d = z - CAM.z, f = clamp(1.25 - d / 26); if (f <= 0) break; const big = j % 5 === 0; if (!big && d > 14) continue; const al = (big ? .6 : .3) * f, lw = Math.min(5, (big ? 16 : 9) / d + .8);
      ln(P(-WALL, 0, z), P(WALL, 0, z), al, lw); for (const s of [-WALL, WALL]) ln(P(s, 0, z), P(s, WH, z), al * .8, lw); }
    for (const s of [-WALL, WALL]) {                                                 // jendela, poster, lis penggaris
      for (let j = Math.floor(Math.min(b, CAM.z + 44) / 4); j * 4 > a - 4; j--) { const z = j * 4 + 2, jd = (j + (s > 0 ? 1 : 0)) % 2 === 0, h = jd ? 1.0 : .8; if (z - h < a || z + h > b) continue; const d = z - CAM.z, lw = clamp(26 / d, 1, 9);
        const fr = bidang([s, 1.35, z - h], [s, 2.95, z - h], [s, 2.95, z + h], [s, 1.35, z + h], jd ? S.langit : C.cream); g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = C.ink; jalur(fr, j + 3, 1); g.stroke();
        if (jd) { ln(P(s, 2.15, z - h), P(s, 2.15, z + h), 0, 1); g.strokeStyle = C.ink; g.lineWidth = lw * .7; for (const [p, q] of [[P(s, 2.15, z - h), P(s, 2.15, z + h)], [P(s, 1.35, z), P(s, 2.95, z)]]) { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); } }
        else simbol(OPS[r === 4 ? ((j % 5) + 5) % 5 : r], s, 2.15, z, .62, [C.red, C.blue, C.green][((j % 3) + 3) % 3]); }
      bidang([s, 0, a], [s, .22, a], [s, .22, b], [s, 0, b], '#D9B158'); g.strokeStyle = C.ink;
      for (const [y, lw] of [[.22, 3], [0, 4], [WH, 6]]) { const p = P(s, y, a), q = P(s, y, b); g.lineWidth = lw; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
      for (let j = Math.ceil(a / .25); j * .25 < Math.min(b, CAM.z + 11); j++) { const p = P(s, .22, j * .25), q = P(s, j % 4 ? .13 : .04, j * .25); g.lineWidth = 2; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); } } } }
function pensil(s, z) { const S = BABAK[babakDi(z)], x = s * (WALL - .16), r = .15, a = P(x - r, 0, z), b = P(x + r, 3.55, z), k = a[2], lw = clamp(k * .018, 1.2, 9), w = b[0] - a[0]; if (k > 1500) return;
  kertas(rect(a[0], b[1], w, a[1] - b[1]), S.pensil, lw, z | 0); g.fillStyle = 'rgba(43,34,25,.16)'; g.fillRect(a[0] + w * .66, b[1], w * .34, a[1] - b[1]); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(a[0] + w * .12, b[1], w * .16, a[1] - b[1]);
  const m = (a[0] + b[0]) / 2, y = b[1]; kertas([[a[0], y], [b[0], y], [m, y - k * .42]], '#F0D2A0', lw, 2); kertas([[m - w * .17, y - k * .28], [m + w * .17, y - k * .28], [m, y - k * .42]], C.ink, 0, 2); }
function umbul(z, t) { const a = P(-WALL, 3.75, z), b = P(WALL, 3.75, z), k = a[2], n = 11; if (k > 900) return; const Y = u => a[1] + Math.sin(Math.PI * u) * k * .32; g.strokeStyle = C.ink; g.lineWidth = clamp(k * .012, 1, 6); g.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20; g.lineTo(lerp(a[0], b[0], u), Y(u)); } g.stroke();
  for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = lerp(a[0], b[0], u), y = Y(u), w = k * .19, sw = Math.sin(twos(t) * 5 + i) * k * .03; kertas([[x - w, y], [x + w, y], [x + sw, y + k * .42]], i % 2 ? C.cream : C.red, clamp(k * .012, 1, 5), i + 1); } }
function portal(p) { const a = P(-WALL, 0, p.z), k = a[2], lw = clamp(k * .022, 2, 14), top = P(0, 4.75, p.z)[1], b = P(WALL, 0, p.z), hx = P(0, 3.35, p.z)[1], tw = .62 * k, S = BABAK[p.r]; if (k > 2600) return;
  const col = p.akhir ? C.red : [C.red, C.blue, C.red, C.green, C.yel][p.r];
  kertas(rect(a[0] - .1 * k, hx, tw, a[1] - hx), S.dinding, lw, 21); kertas(rect(b[0] - tw + .1 * k, hx, tw, a[1] - hx), S.dinding, lw, 22);
  kertas(rect(a[0] - .25 * k, top, b[0] - a[0] + .5 * k, hx - top), col, lw, 23); g.save(); g.setLineDash([k * .07, k * .06]); g.lineWidth = lw * .5; g.strokeStyle = 'rgba(251,243,223,.75)'; g.strokeRect(a[0] - .1 * k, top + .13 * k, b[0] - a[0] + .2 * k, hx - top - .26 * k); g.restore();
  const m = (a[0] + b[0]) / 2; teks(p.akhir ? 'SELESAI!' : SOAL[p.r].nama, m, (top + hx) / 2 + k * .27, k * .8, p.r === 4 && !p.akhir ? C.cream : C.cream, { tepi: C.ink, sp: k * .03 }); }
const POSE = ['think', 'idea', 'give', 'idle', 'scratch'];
function gerbang(q, t) { const tq = twos(TK), u = tq - q.buka + 1e-4, k = P(0, 0, q.z)[2], lw = clamp(k * .02, 1.5, 16); if (k > F / NEAR) return; const al = clamp((F / k - NEAR) / .5);
  g.save(); g.globalAlpha = al;
  for (const s of [-1, 1]) { const ok = s === q.sisi, who = s < 0 ? 'budi' : 'ani', col = C[who], x = s * LX, L = P(x - 1.14, 0, q.z), R = P(x + 1.14, 0, q.z), y0 = L[1], yd = P(0, 2.62, q.z)[1], yt = P(0, 3.72, q.z)[1], pw = .17 * k, buka = ok ? out(ramp(t, q.buka, q.buka + .2)) : 0;
    g.fillStyle = s < 0 ? `rgba(79,134,181,${.34 * (1 - buka)})` : `rgba(226,169,59,${.34 * (1 - buka)})`; g.fillRect(L[0], yd, R[0] - L[0], y0 - yd);
    // anak di ambang pintu: yang benar minggir sambil bersorak, yang salah tetap mengadang
    const hop = ok ? out(ramp(u, 0, .22)) : 0, kx = P(x + s * hop * 1.35, 0, q.z)[0], lompat = ok ? Math.sin(Math.PI * ramp(u, 0, .22)) * .35 * k : 0, idle = Math.abs(Math.sin(tq * Math.PI * 2 + s)) * .03;
    const pose = u < 0 ? POSE[(q.n * 2 + 1) % 5] : ok ? 'cheer' : 'wow', pop = u < 0 ? 1 : 1 + .12 * Math.exp(-u * 9) * Math.cos(u * 26);
    const anak = () => { bayang(kx, y0, .42 * k); stiker(IMG[who + '_' + pose], kx, y0 + .02 * k - lompat, 2.05 * k, { badan: 495, sx: pop, sy: pop * (1 + idle) }); };
    if (!ok || u < 0) anak();
    kertas(rect(L[0], yd, pw, y0 - yd), col, lw, 31 + s); kertas(rect(R[0] - pw, yd, pw, y0 - yd), col, lw, 33 + s);
    const warna = u < 0 ? C.cream : ok ? C.green : '#D9CBB0', gk = u < 0 ? 1 : ok ? 1 + .14 * Math.exp(-u * 8) * Math.cos(u * 24) : 1, cx = (L[0] + R[0]) / 2, cy = (yd + yt) / 2, pwd = (R[0] - L[0]) / 2 + .03 * k, ph = (yd - yt) / 2;
    g.save(); g.translate(cx, cy); g.scale(gk, gk); g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = k * .05; g.shadowOffsetY = k * .04; kertas(rect(-pwd, -ph, pwd * 2, ph * 2), col, lw, 35 + s); g.shadowColor = 'transparent'; kertas(rect(-pwd + .09 * k, -ph + .09 * k, pwd * 2 - .18 * k, ph * 2 - .18 * k), warna, lw * .6, 37 + s);
    teks(String(s < 0 ? q.kiri : q.kanan), 0, .31 * k, .88 * k, u < 0 ? C.yel : ok ? C.cream : '#A59678', { tepi: C.ink }); g.restore();
    if (!ok && u >= 0) { const d = out(ramp(t, q.buka, q.buka + .1)); g.save(); g.translate(cx, (yd + y0) / 2 + .2 * k); g.scale(1.5 - .5 * d, 1.5 - .5 * d); for (const r of [.62, -.62]) { g.save(); g.rotate(r); kertas(rect(-1.28 * k, -.13 * k, 2.56 * k, .26 * k), C.red, lw, 41 + r); g.restore(); } g.restore(); }
    if (ok && u >= 0) anak(); }
  g.restore(); }
function papan(im, x, y, tinggi, s, col) { const k = tinggi / 495, by = im === 'ani' ? -250 : -246; stiker(IMG[im + '_card'], x, y, tinggi, { badan: 495 }); teks(s, x + (im === 'ani' ? 17 : 0) * k, y + (by + 24) * k, (im === 'ani' ? 33 : 44) * k, col); }
function pembuka(z, t, hostPose, akhir) {      // Budi dan Ani di garis mulai (dan garis akhir)
  const k = P(0, 0, z)[2]; if (k > 1300 || k < 60) return; const tq = twos(TK);
  for (const [who, s, lab, nama] of [['budi', -1, 'KIRI', 'Budi'], ['ani', 1, 'KANAN', 'Ani']]) { const [x, y] = P(s * 1.42, 0, z), h = 2.05 * k; bayang(x, y, .42 * k); const sorak = akhir && t > T.akhir && t < T.balik - .25, j = Math.abs(Math.sin(tq * Math.PI * 2)) * (sorak ? .16 : .03) * k;
    if (sorak) stiker(IMG[who + '_cheer'], x, y - j, h, { badan: 495 }); else papan(who, x, y - j, h, lab, C.ink);
    teks(nama, x, y + .3 * k, .24 * k, C[who], { tepi: C.ink }); } }

// ---------------------------------------------------------------- lapisan layar: kartu soal, host, caption
const KX = 612, KY = 300;
function kartu(w, h, rot, isi, x = KX, y = KY, sy = 1) { g.save(); g.translate(x, y); g.rotate(rot * Math.PI / 180); g.scale(1, sy); g.save(); g.shadowColor = 'rgba(30,20,10,.45)'; g.shadowBlur = 16; g.shadowOffsetX = 7; g.shadowOffsetY = 11; g.fillStyle = C.cream; g.fillRect(-w / 2, -h / 2, w, h); g.restore();
  g.save(); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip(); g.fillStyle = '#F6EEDB'; g.fillRect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18); g.strokeStyle = 'rgba(95,147,166,.22)'; g.lineWidth = 1.6; for (let i = -w / 2 + 40; i < w / 2; i += 40) { g.beginPath(); g.moveTo(i, -h / 2); g.lineTo(i, h / 2); g.stroke(); } for (let i = -h / 2 + 40; i < h / 2; i += 40) { g.beginPath(); g.moveTo(-w / 2, i); g.lineTo(w / 2, i); g.stroke(); } g.restore();
  jalur(rect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18), 51, 1); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); isi(); g.restore(); }
function judul(sy, turun = 0) { kartu(930, 520, -1.5, () => { pil(G.length + ' SOAL · HITUNG CEPAT', 0, -178, 40, C.ink); teks('JANGAN', 0, -42, 122, C.ink); teks('SALAH PINTU!', 0, 90, 134, C.red, { tepi: C.ink, tw: .12 }); teks('Gerakkan kepalamu, kiri atau kanan!', 0, 190, 47, C.ink); }, 540, 440 - turun, sy); }
function kartuAkhir(sy) { kartu(930, 520, -1.5, () => { pil('KOMENTAR', 0, -178, 42, C.blue); teks('Berapa yang benar?', 0, -48, 94, C.ink); rumus([['? ', C.red], ['/ ' + G.length, C.yel]], 0, 92, 140); teks('tulis skormu di komentar ↓', 0, 192, 52, C.ink); }, 540, 440, sy); }
function hud(t) { const tq = twos(t);
  if (t < 3) judul(1, 950 * Math.pow(ramp(t, T.lari, T.lari + .4), 2));
  if (t >= 2.95 && t < T.akhir + .45) { const q = G.find(q => t < q.pass) || G[G.length - 1], last = t >= T.akhir, intro = t < q.t0, mulai = q.i ? q.t0 : intro ? q.tampil : q.t0, u = t - mulai, sy = q.n === 1 && intro ? 1 : lerp(.35, 1, el(ramp(u + .04, 0, .3)));
    const masuk = (q.n === 1 && intro ? (1 - el(ramp(t, 2.95, 3.35))) * 600 : 0) + Math.pow(ramp(t, T.akhir + .1, T.akhir + .45), 2) * 700, b = t >= q.buka, pr = last ? G.length : q.n - (b ? 0 : 1);
    kartu(740, 250, .8, () => { if (intro && !last) { teks('BABAK ' + (q.r + 1), 0, -28, 58, C.ink, { sp: 4 }); teks(SOAL[q.r].nama, 0, 82, 116, C.red, { tepi: C.ink, sp: 4, tw: .12 }); }
      else { const pk = b ? 1 + .1 * Math.exp(-(t - q.buka) * 9) * Math.cos((t - q.buka) * 26) : 1; g.save(); g.scale(pk, pk); const p = potong(q.s, b ? String(q.jwb) : '?', b ? '#7CC076' : C.red); rumus(p, 0, 46, q.s.includes('^') ? 158 : q.s.length > 6 ? 122 : 134); g.restore(); } }, KX, KY - masuk, sy);
    g.save(); g.translate(0, -masuk); pil(`${pr} / ${G.length}`, KX + 235, KY - 138, 38, C.ink); if (!intro || last) pil(SOAL[q.r].nama, KX - 235, KY - 138, 38, C.red);
    if (!intro && !last) { const v = 1 - ramp(t, q.t0 + .1, q.buka), w = 660; g.fillStyle = 'rgba(43,34,25,.25)'; g.beginPath(); g.roundRect(KX - w / 2, KY + 134, w, 22, 11); g.fill(); if (v > 0) { g.fillStyle = v < .35 ? C.red : C.yel; g.beginPath(); g.roundRect(KX - w / 2, KY + 134, Math.max(22, w * v), 22, 11); g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke(); } }
    g.restore(); }
  if (t >= T.kartu) { const m = T.balik, a = clamp((t - T.kartu) / .3); if (t < m) { g.save(); g.translate(0, (1 - el(a)) * -700); kartuAkhir(1 - ramp(t, m - .12, m)); g.restore(); } else judul(out(ramp(t, m, m + .22))); }
  host(t); }
// host: berdiri di garis mulai, melompat ke samping kartu soal, lalu kembali ke lorong di akhir
function host(t) { const tq = twos(t), atas = [128, 448, 300], di = z => { const [x, y, k] = P(0, 0, z); return [x, y, 1.98 * k]; }; let p, pose, t0 = 0, rot = 0;
  const q = G.find(q => t < q.pass), a = ramp(t, T.lari - .1, T.lari + .45), b = ramp(t, T.akhir + .45, T.mendarat);
  if (b > 0) { const d = di(ZE + 4.5), D = [540, d[1] , Math.min(d[2], 480)], e = io(b); p = [0, 1, 2].map(i => lerp(atas[i], D[i], e)); p[1] -= Math.sin(Math.PI * e) * 260; if (b >= 1) p = d; rot = Math.sin(Math.PI * b) * .25; pose = b < 1 ? 'sorak' : t < T.kartu + .1 ? 'sorak' : t < T.balik ? 'tanya' : 'tantang'; t0 = b < 1 ? T.akhir : t < T.kartu + .1 ? T.mendarat : t < T.balik ? T.kartu + .1 : T.balik; }
  else if (a < 1) { const D = di(4.5), e = io(a), d = a > 0 ? [540, 1290, 470] : D; p = [0, 1, 2].map(i => lerp(d[i], atas[i], e)); p[1] -= Math.sin(Math.PI * e) * 200; rot = -Math.sin(Math.PI * a) * .3; pose = a > 0 ? 'sorak' : 'tantang'; t0 = a > 0 ? T.lari : -1; }
  else { p = atas; if (!q || t < q.t0) { pose = q ? 'ide' : 'sorak'; t0 = q ? q.t0 - 1 : T.akhir; } else if (t >= q.buka) { pose = ['jempol', 'tepuk', 'sorak'][q.n % 3]; t0 = q.buka; } else { pose = 'pikir'; t0 = q.t0; } }
  const [f, badan] = HOST[pose], u = tq - t0, pop = t0 < 0 ? 1 : 1 + .12 * Math.exp(-Math.max(0, u) * 9) * Math.cos(Math.max(0, u) * 26);
  if (p !== atas && (a === 0 || b >= 1)) bayang(p[0], p[1], p[2] * .2); stiker(IMG[f], p[0], p[1], p[2], { badan, rot, sx: pop, sy: pop * (1 + .012 * Math.sin(t * Math.PI * 2)) }); }
const CAPS = [...SOAL.map((b, r) => [G.find(q => q.r === r).tampil + .15, G.find(q => q.r === r).pass - .1, b.cap])];
function caption(t) { const c = CAPS.find(([a, b]) => t >= a && t < b); if (c) { const [a, b, s] = c, u = out(ramp(t, a, a + .14)), v = ramp(b - t, 0, .1); g.save(); g.globalAlpha = Math.min(u, v); g.font = '56px Fell'; const wOf = q => g.measureText(q).width;
    let L = [s]; if (wOf(s) > 816) { const ws = s.split(' '), lebar = L => Math.max(...L.map(wOf)); L = ws.slice(1).map((_, i) => [ws.slice(0, i + 1).join(' '), ws.slice(i + 1).join(' ')]).sort((p, q) => lebar(p) - lebar(q))[0]; }
    const w = Math.max(...L.map(wOf)) + 84, h = L.length * 72 + 40, x = W / 2 - w / 2, y = 1480 - h + (1 - u) * 18; g.shadowColor = 'rgba(30,20,10,.38)'; g.shadowBlur = 12; g.shadowOffsetX = 5; g.shadowOffsetY = 8; g.fillStyle = C.cap; g.fillRect(x, y, w, h); g.shadowColor = 'transparent'; g.strokeStyle = C.ink; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, w - 4, h - 4); L.forEach((q, i) => teks(q, W / 2, y + 74 + i * 72, 56, C.ink, { font: 'Fell' })); g.restore(); }
  const a = .4 * ramp(t, 3, 3.5) * (1 - ramp(t, DUR - .6, DUR - .1)); if (a > 0) { g.save(); g.globalAlpha = a; const m = t > PORTAL[4].t && t < PORTAL[5].t; teks('HAWREIREI', W / 2 + 5, 1544, 40, m ? C.cream : C.ink, { tepi: m ? C.ink : C.cream, tw: .18, sp: 10 }); g.restore(); } }
function serpih(t) { for (const q of G) { const u = t - q.pass + .06; if (u < 0 || u > .5) continue; const r = rng(q.n * 77); for (let i = 0; i < 16; i++) { const a = r() * 6.28, v = 500 + r() * 900, x = W / 2 + Math.cos(a) * (120 + v * u), y = HY + Math.sin(a) * (120 + v * u) + 700 * u * u, s = 14 + r() * 18; g.save(); g.globalAlpha = 1 - ramp(u, .3, .5); g.translate(x, y); g.rotate(a + u * 12); g.fillStyle = [C.yel, C.red, C.green, C.budi, C.cream][i % 5]; g.fillRect(-s / 2, -s / 3, s, s * .66); g.lineWidth = 3; g.strokeStyle = C.ink; g.strokeRect(-s / 2, -s / 3, s, s * .66); g.restore(); } } }

// ---------------------------------------------------------------- satu frame
let TEX = [];
function dunia(t) { kamera(t); NOW = t; const c = CAM.z; g.save(); g.translate(W / 2, HY); g.rotate(-CAM.roll); g.scale(1.04, 1.04); g.translate(-W / 2, -HY); langit(t); lorong();
  const L = [], ada = z => z > c + NEAR && z < c + FAR - 4, tambah = (z, f) => ada(z) && L.push([z, f]);
  for (let j = Math.floor((c + 40) / 4); j * 4 > c; j--) { tambah(j * 4, () => { pensil(-1, j * 4); pensil(1, j * 4); }); if (j % 2 && !G.some(q => [0, ZE].some(o => q.z + o > j * 4 && q.z + o < j * 4 + 7.8))) tambah(j * 4 + .1, () => umbul(j * 4 + .1, t)); }
  for (const o of [0, ZE]) { PORTAL.forEach(p => { if (!o || p.r === 0 && !p.akhir) tambah(p.z + o, () => portal({ ...p, z: p.z + o })); }); G.forEach(q => { if (!o || q.n < 3) tambah(q.z + o, () => gerbang(o ? { ...q, z: q.z + o, buka: 1e3 } : q, t)); }); tambah(4.3 + o, () => pembuka(4.3 + o, t, null, o > 0)); }
  L.sort((a, b) => b[0] - a[0]).forEach(q => q[1]()); g.restore(); }
const LAP = mk(W, H), LG = LAP.getContext('2d');
function renderAt(t) { TXT = []; TK = t;      // TK: waktu tokoh, sama untuk semua sub-frame supaya tidak berbayang
  const v = jalan(t + .02) - jalan(t - .02), n = v > .9 ? 12 : v > .2 ? 6 : 1;      // kabur gerak: rata-rata 6-12 sub-frame saat melesat
  for (let i = 0; i < n; i++) { g = n > 1 ? LG : MAIN; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; dunia(Math.max(0, t + (i - (n - 1) / 2) * .018 / n)); if (n > 1) { MAIN.globalAlpha = 1 / (i + 1); MAIN.drawImage(LAP, 0, 0); MAIN.globalAlpha = 1; } }
  g = MAIN; kamera(t); NOW = t; serpih(t); hud(t); caption(t);
  g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .5; g.drawImage(TEX[Math.floor(t * 8) % TEX.length], 0, 0); g.restore();
  const gr = g.createRadialGradient(W / 2, H * .46, 620, W / 2, H * .46, 1250); gr.addColorStop(0, 'rgba(30,18,6,0)'); gr.addColorStop(1, 'rgba(30,18,6,.3)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
window.renderCover = () => renderAt(0); window.layoutAt = t => { TXT = []; TK = t; g = MAIN; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; dunia(t); hud(t); caption(t); return TXT; };   // tanpa kabur gerak, untuk cek baca
window.BACA = [...G.map(q => [[q.kiri, q.kanan].join('|'), q.t0, q.buka]), ['JANGAN|SALAH PINTU!|Gerakkan kepalamu, kiri atau kanan!', 0, 3], ['Berapa yang benar?|tulis skormu di komentar ↓', T.akhir, DUR], ...CAPS.map(c => [c[2], c[0], c[1]])];
function tekstur(seed) { const c = mk(W, H), q = c.getContext('2d'), r = rng(seed); q.fillStyle = '#808080'; q.fillRect(0, 0, W, H);
  for (let i = 0; i < 700; i++) { const x = r() * W, y = r() * H, a = 20 + r() * 150, v = r() < .5 ? 0 : 255, h = q.createRadialGradient(x, y, 0, x, y, a); h.addColorStop(0, `rgba(${v},${v},${v},.045)`); h.addColorStop(1, `rgba(${v},${v},${v},0)`); q.fillStyle = h; q.fillRect(x - a, y - a, a * 2, a * 2); }
  for (let i = 0; i < 6000; i++) { const x = r() * W, y = r() * H, a = r() * 6.28, l = 4 + r() * 20, v = r() < .55 ? 40 : 230; q.strokeStyle = `rgba(${v},${v},${v},${.04 + r() * .07})`; q.lineWidth = .6 + r() * .9; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke(); }
  const d = q.getImageData(0, 0, W, H), p = d.data; for (let i = 0; i < p.length; i += 4) { const n = (r() - .5) * 22; p[i] += n; p[i + 1] += n; p[i + 2] += n; } q.putImageData(d, 0, 0); return c; }
(async () => { const load = (k, u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[k] = i; ok(); }; i.onerror = () => no(new Error(u)); i.src = akar + u + '.png'; });
  await Promise.all([document.fonts.load('40px Lilita'), document.fonts.load('40px Fell'), ...Object.values(HOST).map(([f]) => load(f, f)), ...['ani', 'budi'].flatMap(w => ANAK.map(p => load(w + '_' + p, 'kids-sticker/' + w + '_' + p)))]);
  TEX = [1, 2, 3].map(tekstur); renderAt(0); window.__ready = true; })();
