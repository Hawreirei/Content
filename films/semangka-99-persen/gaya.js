// Mesin gaya "Garis Merah": warna, huruf, host, transisi, tekstur cetak. Jangan taruh cerita di sini; cerita ada di film.js (memakai const DUR, T, FILM).
const W = 1080, H = 1920, FPS = 24;
const cv = document.getElementById('c'), X = cv.getContext('2d'), L = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = L.getContext('2d');
const F = s => `800 ${s}px Jakarta`, IMG = {}, noise = [];
document.getElementById('defs').innerHTML = [0, 1, 2, 3].map(i => `<filter id="r${i}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="${i * 7 + 3}"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>`).join('') + '<filter id="huruf" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="3.5" xChannelSelector="R" yChannelSelector="G"/></filter>';
const denyut = (t, a = .02) => 1 + a * Math.exp(-(t % .5) * 8);                              // gambar berdenyut di tiap ketuk; huruf tidak

// ---------- latar dan huruf
function fill(col, t = 0) {
  g.fillStyle = col; g.fillRect(-W, -H, 3 * W, 3 * H);
  const lx = 640 + 160 * Math.sin(t * 3 * TAU / DUR), ly = 620 + 120 * Math.cos(t * 2 * TAU / DUR), r = g.createRadialGradient(lx, ly, 100, lx, ly, 1500);
  const dark = col === C.ink; r.addColorStop(0, dark ? 'rgba(255,240,220,.05)' : 'rgba(255,255,255,.35)'); r.addColorStop(1, dark ? 'rgba(0,0,0,.35)' : 'rgba(40,30,20,.24)'); g.fillStyle = r; g.fillRect(-W, -H, 3 * W, 3 * H);
}
const log = (s, x, y, size, a, w = 0) => { if (!window.__TXT) return; const m = g.getTransform(), z = Math.hypot(m.a, m.b); window.__TXT.push({ s, x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f, px: size * z, w: w * z, a }); };   // dibaca render.mjs --baca
const gaya = size => { g.font = F(size); g.letterSpacing = -.04 * size + 'px'; g.wordSpacing = .1 * size + 'px'; };
const wid = (s, size) => (gaya(size), g.measureText(s).width);
function text(s, x, y, size, col, o = {}) { // o: a, align, rot, sx, sy, tepi (garis luar warna latar, dipanggil dulu bila huruf menimpa benda)
  g.save(); g.globalAlpha *= o.a ?? 1; gaya(size); g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = col;
  if (o.tepi) { g.strokeStyle = o.tepi; g.lineWidth = 34; g.lineJoin = 'round'; g.strokeText(s, x, y); g.restore(); return; }
  log(s, x - (o.align === 'center' ? g.measureText(s).width / 2 : 0), y, size, g.globalAlpha, g.measureText(s).width);
  if (o.sy || o.sx || o.rot) { g.translate(x, y); g.rotate(o.rot || 0); g.scale(o.sx || 1, o.sy || 1); g.fillText(s, 0, 0); } else g.fillText(s, x, y);
  g.restore();
}
// kata masuk: muncul keras pada waktunya, bergeser sedikit. baris: [[teks, warna, waktu], ...] ditumpuk rata kiri
const kata = (s, x, y, size, col, t, t0, o = {}) => { const k = prog(t, t0, .12); if (k > 0) text(s, x - 60 * (1 - outBack(k)), y, size, col, { ...o, a: Math.min(1, k * 4) }); };
const baris = (rows, x, y, size, t, lead = 1.08) => rows.forEach(([s, col, t0], i) => kata(s, x, y + i * size * lead, size, col, t, t0));
// kata dengan kursor ketik (satu benda, satu kata)
function ketik(s, x, y, size, col, u, f, bg) { if (u < 0) return; const w = wid(s, size), cw = lerp(w, 12, outExpo(prog(u, 0, .22))); if (bg) text(s, x, y, size, col, { tepi: bg }); text(s, x, y, size, col); if (u < .9 && (u < .3 || f % 12 < 7)) { g.fillStyle = col; g.fillRect(u < .22 ? x + w - cw : x + w + 16, y - size * .78, cw, size * .9); } }
// rumus: tiap suku punya warna dan waktu sendiri; lebarnya tetap sejak awal supaya tidak bergeser. bagian: [[teks, warna, waktu], ...]
function rumus(parts, x, y, size, t, o = {}) {
  const ws = parts.map(p => wid(p[0], size)), tot = ws.reduce((a, b) => a + b, 0); let cx = o.align === 'center' ? x - tot / 2 : x;
  parts.forEach(([s, col, t0], i) => { const k = prog(t, t0, .18); if (k > 0) { const q = outBack(k), mx = cx + ws[i] / 2, my = y - size * .35; g.save(); g.translate(mx, my); g.scale(q, q); g.translate(-mx, -my); text(s, cx, y, size, col, { a: Math.min(1, k * 1.5) }); g.restore(); } cx += ws[i]; }); return tot;
}
// pecahan bersusun; mengembalikan lebarnya
function pecahan(a, b, x, y, size, col, k = 1) { const s = size * .62, w = Math.max(wid(a, s), wid(b, s)) + size * .16; if (k <= 0) return w; const yb = y - size * .34; g.save(); g.globalAlpha *= Math.min(1, k * 1.5); text(a, x + w / 2, yb - size * .1, s, col, { align: 'center' }); text(b, x + w / 2, yb + s * .82, s, col, { align: 'center' }); pl(g, [[x + 4, yb], [x + w - 4, yb]], k, col, size * .07); g.restore(); return w; }

// ---------- bentuk
const burst = (x, y, r0, r1, n, col, w, seed) => { const R = rng(seed); for (let i = 0; i < n; i++) { const a = (i + R() * .6) * TAU / n, q = .75 + R() * .5; pl(g, [[x + r0 * q * Math.cos(a), y + r0 * q * Math.sin(a)], [x + r1 * q * Math.cos(a), y + r1 * q * Math.sin(a)]], 1, col, w); } };
const spiky = (x, y, R, r, n, rot, col) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r : R; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.closePath(); g.fillStyle = col; g.fill(); };
const loopy = (x, y, rx, ry, turns, seed, wob = .08) => { const R = rng(seed), p = R() * 6; return Array.from({ length: turns * 40 + 1 }, (_, i) => { const a = i / 40 * TAU, q = 1 + wob * Math.sin(a * 1.7 + p) + wob * .7 * Math.sin(a * .6 + p * 2); return [x + rx * q * Math.cos(a - 2), y + ry * q * Math.sin(a - 2)]; }); };
const coret = (x, y, w, k, col = C.red, lw = 9) => pl(g, [[x, y + 6], [x + w * .5, y - 6], [x + w, y - 12]], k, col, lw);          // garis bawah spidol
const silang = (x, y, w, h, k, col = C.red, lw = 26) => pl(g, [[x, y + h], [x + w, y]], k, col, lw);                              // coret jawaban salah
const centang = (x, y, s, k, col = C.red) => pl(g, [[x, y], [x + s * .35, y + s * .35], [x + s, y - s * .55]], k, col, s * .16);
const panah = (pts, k, col, lw = 11) => { pl(g, pts, k, col, lw); if (k >= 1) { const [a, b] = pts.slice(-2), q = Math.atan2(b[1] - a[1], b[0] - a[0]); pl(g, [-2.5, 0, 2.5].map(d => d ? [b[0] + 62 * Math.cos(q + d), b[1] + 62 * Math.sin(q + d)] : b), 1, col, lw); } };
function sym(s, x, y, size, col, a) {
  if (s === 'π' || s === '√') { const q = size * .4, p = s === 'π' ? [[[-1, -.7], [1, -.8]], [[-.45, -.7], [-.6, .8]], [[.4, -.75], [.4, .6], [.75, .75]]] : [[[-1, .1], [-.65, 0], [-.3, .9], [.15, -.9], [1.1, -.95]]]; p.forEach(l => pl(g, l.map(v => [x + v[0] * q, y + v[1] * q]), 1, col, size * .075)); return; }
  g.save(); g.translate(x, y); g.rotate(a); g.font = `${size}px Brush`; g.letterSpacing = '0px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, 0, 0); g.restore();
}
function pil(s, cx, cy, k, t, t0, o = {}) { // tombol merah berdenyut di ketukan
  if (k <= 0) return; const size = o.size || 70, w = wid(s, size) + size * 1.2, q = outBack(k) * (1 + .035 * Math.exp(-((t - t0) % .5) * 9)); g.save(); g.translate(cx, cy); g.rotate(o.rot ?? -.03); g.scale(q, q); g.beginPath(); g.roundRect(-w / 2, -size * .86, w, size * 1.72, size * .86); g.fillStyle = o.bg || C.red; g.fill(); text(s, -w / 2 + size * .6, size * .34, size, o.col || C.cream); g.restore();
}

// ---------- kamera dan transisi
function cam(z, fx, fy, sx = 540, sy = 800) { g.translate(sx, sy); g.scale(z, z); g.translate(-fx, -fy); }                          // titik dunia (fx, fy) jatuh di layar (sx, sy)
function kamera(K, t, d = .45) { let i = Math.max(0, K.findLastIndex(k => t >= k[0])); if (!i) return K[0].slice(1); const e = smooth(prog(t, K[i][0], d)); return [1, 2, 3].map(j => lerp(K[i - 1][j], K[i][j], e)); }   // K: [[waktu, z, fx, fy], ...]
function buka(x, y, k, isi) { if (k <= 0) return; const r = 2100 * k ** 2.2; g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); isi(); g.restore(); if (k < 1) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = C.red; g.lineWidth = 24; g.stroke(); } }   // adegan baru terbuka dari satu titik
function tutup(x, y, k) { const r = 1700 * (1 - inQuad(k) * .4 - .6 * outExpo(k * .7)) * (1 - k ** 6); g.save(); g.beginPath(); g.rect(-W, -H, 3 * W, 3 * H); g.arc(x, y, Math.max(0, r), 0, TAU, true); g.fillStyle = C.ink; g.fill('evenodd'); g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.strokeStyle = C.red; g.lineWidth = 26; g.stroke(); g.restore(); }   // layar menyempit ke satu titik
const kilat = (f, t0, a, b) => f === Math.round(t0 * FPS) ? a : b;                                                                  // satu frame warna lain di potongan

// ---------- host (assets dari duotone.py)
function kepala(n, t, t0, o = {}) { const im = IMG[n], e = outBack(prog(t, t0, .34), 1.6), w = (o.w || 1030) * lerp(.86, 1, e), h = w * im.height / im.width; g.save(); g.translate(o.x ?? 540, H + 68 + 260 * (1 - e)); g.rotate(.018 * Math.sin((t - t0) * 2.2)); g.drawImage(im, -w / 2, -h + 6 * Math.sin(t * 3) - 16 * Math.exp(-(t % .5) * 7), w, h); g.restore(); }
function badan(n, t, t0, o = {}) { const im = IMG[n], a = outBack(prog(t, t0, .42), 1.3), z = inQuad(prog(t, o.keluar ?? 1e9, .22)), h = o.h || 920, w = h * im.width / im.height, x = o.x ?? 752, s = outExpo(prog(t, t0, .5)) * (1 - z); spiky(x + 38, 1560, 545 * s, 385 * s, 13, t * .12, o.bg || C.yellow);
  g.save(); g.translate(x, H + 18 + 1100 * (1 - a) + 1200 * z); g.rotate(.022 * Math.sin((t - t0) * Math.PI * 2)); g.drawImage(im, -w / 2, -h - 10 * Math.abs(Math.sin((t - t0) * Math.PI * 2)), w, h); g.restore(); }
function tangan(n, u, o = {}) { // o: x, s, angka (false = tanpa nomor), alas (warna cakram di belakang tangan kecil)
  const im = IMG['jari' + n], e = outBack(prog(u, 0, .2), 2.4), s = lerp(.93, 1, e) * (o.s || 1.02), hx = o.x ?? 560; if (o.alas) { g.beginPath(); g.arc(hx, H - 60, 285, 0, TAU); g.fillStyle = o.alas; g.fill(); } g.save(); g.translate(hx, H + 40); g.rotate((n % 2 ? -.03 : .035) * (1 - .3 * e)); g.drawImage(im, -im.width * s / 2, -im.height * s, im.width * s, im.height * s); g.restore(); if (o.angka !== false) label(g, String(n), n === 5 ? 880 : 850, 850, 300, prog(u, 0, .18), C.red); }   // hitungan langkah 1..5

// ---------- keluaran
function wm(t) { const [a0, a1] = FILM.wm, a = .4 * smooth(prog(t, a0, .6)) * (1 - smooth(prog(t, a1, .3))) * (1 + 1.5 * smooth(prog(t, FILM.wmTebal ?? 1e9, .4))); if (a <= 0) return; X.save(); X.globalAlpha = Math.min(1, a); X.font = '40px Lilita'; X.letterSpacing = '10px'; X.textAlign = 'center'; X.lineJoin = 'round'; X.lineWidth = 7; X.strokeStyle = C.cream; X.fillStyle = C.ink; X.strokeText('HAWREIREI', W / 2 + 5, 1530); X.fillText('HAWREIREI', W / 2 + 5, 1530); X.restore(); }
function finish(f, t) { // tajam: tanpa blur, ukuran 1:1. Gambar bergetar seperti animasi tangan (tiap 2 frame), HURUF diam: kotak tiap teks digambar ulang dengan satu tekstur tetap
  X.drawImage(L, 0, 0); X.filter = `url(#r${(f >> 1) % 4})`; X.drawImage(L, 0, 0); const K = window.__TXT || [];
  if (K.length) { X.save(); X.beginPath(); for (const q of K) X.rect(q.x - 14, q.y - q.px * 1.02, q.w + 28, q.px * 1.62); X.clip(); X.filter = 'none'; X.drawImage(L, 0, 0); X.filter = 'url(#huruf)'; X.drawImage(L, 0, 0); X.restore(); } X.filter = 'none'; wm(t);
  const R = rng(f + 5); X.globalCompositeOperation = 'overlay'; X.globalAlpha = .20; X.drawImage(noise[f % 4], -Math.floor(R() * 200), -Math.floor(R() * 200), 1300, 2140); X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1;
  if (f % 12 < 2) for (let i = 0; i < 2; i++) { X.fillStyle = i ? 'rgba(20,14,10,.5)' : 'rgba(255,250,235,.55)'; X.beginPath(); X.ellipse(R() * W, R() * H, 2 + R() * 4, 1 + R() * 2, R() * 3, 0, TAU); X.fill(); }
}
const bersih = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; };
window.renderAt = t => { const f = Math.round(t * FPS) % Math.round(DUR * FPS); t = f / FPS; bersih(); window.__TXT = []; FILM.scene(t, f); finish(f, t); window.__TXT = null; };
window.renderCover = () => { bersih(); FILM.cover(); finish(8, 0); };
window.layoutAt = t => { window.__TXT = []; bersih(); FILM.scene(t, Math.round(t * FPS)); const r = window.__TXT; window.__TXT = null; return r; };
addEventListener('load', async () => {
  window.DURATION = DUR; window.BACA = FILM.baca;
  await Promise.all(['800 40px Jakarta', '40px Brush', '40px Lilita'].map(f => document.fonts.load(f, 'a7°')));
  await Promise.all(FILM.gambar.map(n => new Promise((ok, no) => { const i = new Image(); i.onload = () => (IMG[n] = i, ok()); i.onerror = () => no(new Error('gambar tidak ada: ' + n)); i.src = `assets/${n}.png`; })));
  for (let n = 0; n < 4; n++) { const c = Object.assign(document.createElement('canvas'), { width: 650, height: 1070 }), q = c.getContext('2d'), d = q.createImageData(650, 1070), R = rng(n + 1); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (R() + R() - 1) * 105; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } q.putImageData(d, 0, 0); noise.push(c); }
  FILM.siap?.(); window.__ready = true;
});
