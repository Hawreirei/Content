// Mesin Talking Head 9:16. Semua gambar adalah fungsi murni dari nomor frame. Spesifikasi: ../STYLE.md
const W = 1080, H = 1920, FPS = 30;
const B = '#0A19CC', Y = '#F1E103', Wh = '#F7F5F3', S = '#4D88FD', N = '#04065D', D = '#151216';
const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); };
const R = s => { const t = Math.sin(s * 127.1 + 3.7) * 43758.5453; return t - Math.floor(t); };
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), out = k => 1 - (1 - cl(k)) ** 3, io = k => { k = cl(k); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;

// ---------- huruf ----------
const FONT = { sans: s => `900 ${s}px "League Spartan"`, serif: s => `italic 400 ${s}px "Instrument Serif"`, hand: s => `400 ${s}px Kalam`, pix: s => `400 ${s}px "Pixelify Sans"` };
const TR = { sans: -.03, serif: -.02, hand: .01, pix: 0 };
const wid = (t, v, s) => { MM.font = FONT[v](s); return MM.measureText(t).width + (t.length - 1) * TR[v] * s; }, MM = mk(8, 8);
const lay = (t, v, s) => { MM.font = FONT[v](s); return [...t].map((ch, i) => ({ ch, x: MM.measureText(t.slice(0, i)).width + i * TR[v] * s })); };
const cx = (t, v, s, at = W / 2) => at - wid(t, v, s) / 2;
const order = (n, s) => { const a = [...Array(n).keys()].sort((p, q) => R(p + s) - R(q + s)), o = []; a.forEach((v, i) => o[v] = i); return o; };

// Huruf kecil: urutan acak, tiap huruf memudar masuk ±5 frame sambil naik. end = frame mulai menghilang.
function letters(c, t, f, f0, x, y, size, v = 'serif', col = Wh, { rot = 0, seq = 0, end = 1e9 } = {}) {
  if (f < f0 || f >= end + 4) return;
  const L = lay(t, v, size), n = L.length, o = order(n, t.length * 7 + x), g = Math.min(2, 12 / n);
  c.save(); c.translate(x, y); c.rotate(-rot * Math.PI / 180); c.fillStyle = col; c.font = FONT[v](size); if (f >= end) c.globalAlpha *= 1 - (f - end + 1) / 5;
  const ga = c.globalAlpha;
  L.forEach((l, i) => { const k = (f - f0 - (seq ? i * 1.2 : o[i] * g) + 1) / 5; if (k <= 0) return; c.globalAlpha = ga * cl(k); c.fillText(l.ch, l.x, (1 - out(k)) * 20); });
  c.restore();
}

// Sebaris kata campur font: kata = [[teks, font, ukuran, warna, frame], …]; jarak dihitung dari lebar huruf.
function deret(c, f, x, y, kata, opt = {}, gap = .24) { for (const [t, v, s, col, f0] of kata) { letters(c, t, f, f0, x, y, s, v, col, opt); x += wid(t, v, s) + s * gap; } return x; }

// Kata hero: menyusut per 2 frame, pita warna menyapu dengan batas sobek, warna akhir terkunci di frame ke-14.
const M = mk(), M2 = mk(), LW = 270, LH = 480, CB = mk(LW, LH), rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), FAR = [4.6, 4.6, 2.67, 1.44, 1.13], NEAR = [1.6, 1.5, 1.2], HC = new Map();
function hero(c, t, f, f0, x, y, size, { v = 'sans', fin = Y, far = 0, end = 1e9 } = {}) {
  if (f < f0 || f >= end) return;
  const st = Math.floor((f - f0) / 2), key = [t, x | 0, y | 0, size, v, fin].join();
  if (st > 6 && HC.has(key)) return void c.drawImage(HC.get(key), 0, 0);
  const sc = (far ? FAR : NEAR)[st] ?? 1, w = wid(t, v, size), L = lay(t, v, size), o = order(L.length, t.length + size);
  M.clearRect(0, 0, W, H); M.save(); M.translate(x + w / 2, y - size * .3); M.scale(sc, sc); M.fillStyle = '#000'; M.font = FONT[v](size);
  L.forEach((l, i) => { M.globalAlpha = cl(st * .55 + 1 - o[i] / L.length * 1.6); if (M.globalAlpha > 0) M.fillText(l.ch, l.x - w / 2, size * .3); }); M.restore();
  M2.globalCompositeOperation = 'source-over'; M2.clearRect(0, 0, W, H);
  for (let i = 0; i < H; i += 4) M2.drawImage(M.canvas, 0, i, W, 4, (R(i) - .5) * 3, i, W, 4);
  M2.globalCompositeOperation = 'source-in';
  if (st > 6) { M2.fillStyle = fin; M2.fillRect(0, 0, W, H); } else {
    const P = (fin == Wh ? [B, Y, S, Y, B, Wh] : fin == Y ? [B, Y, S, Wh, B, Y] : [B, Y, S, Y, Wh, B]).map(rgb), im = CB.createImageData(LW, LH), a = .5 + size % 3 * .4, ca = Math.cos(a), sa = Math.sin(a);
    for (let j = 0, p = 0; j < LH; j++) for (let i = 0; i < LW; i++, p += 4) {
      const u = cl((i * 4 - x - w / 2) / (w * sc) * ca + (j * 4 - y + size * .3) / (size * sc) * sa, -.6, .6), q = st * .9 - .1 - u * 2.1 + (R(i * 3.1 + j * 17.7) - .5) * .13 + Math.sin(i * .11 + j * .07) * .1, k = P[cl(Math.floor(q), 0, 5)];
      im.data[p] = k[0]; im.data[p + 1] = k[1]; im.data[p + 2] = k[2]; im.data[p + 3] = 255;
    }
    CB.putImageData(im, 0, 0); M2.drawImage(CB.canvas, 0, 0, W, H);
  }
  M2.globalCompositeOperation = 'source-over'; c.drawImage(M2.canvas, 0, 0);
  if (st > 6) { const k = mk(); k.drawImage(M2.canvas, 0, 0); HC.set(key, k.canvas); }
}

// Caption piksel: words = [[kata, frame], …]; baris lengkap di tengah, kata bertambah.
function caption(c, words, f, y = 1470, size = 72, col = Wh) {
  c.font = FONT.pix(size); c.fillStyle = col; const x = W / 2 - c.measureText(words.map(w => w[0]).join(' ')).width / 2;
  c.fillText(words.filter(w => f >= w[1]).map(w => w[0]).join(' '), x, y);
}

// Coretan tangan, tergambar per 2 frame.
function mark(c, kind, f, f0, x, y, w, h = 0, { col = Y, dur = 10, lw = 9 } = {}) {
  if (f < f0) return; const k = cl((Math.floor((f - f0) / 2) * 2 + 2) / dur), n = 70;
  c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  for (let i = 0; i <= n * k; i++) {
    const u = i / n; let a, b;
    if (kind == 'ring') { const g = -2 + u * 13.4; a = x + w / 2 + Math.cos(g) * (w / 2 + Math.sin(g * .5) * 10); b = y + h / 2 + Math.sin(g) * (h / 2 + Math.cos(g * .7) * 10); }
    if (kind == 'under') { const g = u < .55 ? u / .55 : 1 - (u - .55) / .45 * .8; a = x + w * g; b = y + (u < .55 ? -g * 7 : 11 - g * 5); }
    if (kind == 'strike') { a = x + w * u; b = y + h * u + Math.sin(u * 5) * 11; }
    if (kind == 'zig') { a = x + w * u; b = y + (Math.floor(u * 8) % 2 ? 1 - u * 8 % 1 : u * 8 % 1) * h; }
    if (kind == 'brace') { b = y + h * u; a = x + Math.sin(u * 9) * 4 + (u < .04 || u > .96 ? 26 : 0); }
    i ? c.lineTo(a, b) : c.moveTo(a, b);
  }
  c.stroke(); c.restore();
}

// ---------- orang ----------
const IMG = new Map();
async function muat(url) {
  if (IMG.has(url)) return; if (IMG.size > 90) for (const k of [...IMG.keys()].slice(0, 45)) { IMG.get(k).close(); IMG.delete(k); }
  const r = await fetch(url); if (!r.ok) throw new Error('tidak ada: ' + url); IMG.set(url, await createImageBitmap(await r.blob()));
}
const p4 = n => String(cl(n, 0, 99999)).padStart(4, '0'), bgU = n => `kerja/bg/${p4(n)}.jpg`, fgU = n => `kerja/fg/${p4(n)}.webp`;
const O = mk(W / 2, H / 2), O1 = mk(W / 2, H / 2);
const taruh = (c, img, v, k = 1) => c.drawImage(img, v.x * k, v.y * k, W * v.z * k, H * v.z * k);
function tepi(c, img, v, d, w, col) { // garis longgar d px di luar tubuh
  O1.clearRect(0, 0, W, H); taruh(O1, img, v, .5); O.globalCompositeOperation = 'source-over'; O.clearRect(0, 0, W, H);
  const ring = r => { for (let i = 0; i < 28; i++) O.drawImage(O1.canvas, Math.cos(i * .2244) * r / 2, Math.sin(i * .2244) * r / 2); };
  ring(d + w); O.globalCompositeOperation = 'source-in'; O.fillStyle = col; O.fillRect(0, 0, W, H); O.globalCompositeOperation = 'destination-out'; ring(d); O.drawImage(O1.canvas, 0, 0); c.drawImage(O.canvas, 0, 0, W, H);
}
// Shot bicara: ruangan -> belakang() -> garis tepi -> orang -> gelap bawah -> depan().
// v = {z, x, y}; v.d = dorongan pelan per detik; v.maks = detik rekaman terakhir yang dipakai (setelahnya gambar ditahan).
function bicara(c, f, src, v, { belakang, depan, garis = 0, col = Y, gelap = .3 } = {}) {
  const z = v.z * (1 + (v.d ?? .012) * f / FPS), k = { z, x: v.x - (z - v.z) * W * .59, y: v.y - (z - v.z) * H * .5 }, [bg, fg, g2] = perlu(src, f, v.maks).map(u => IMG.get(u));
  taruh(c, bg, k); belakang?.(c);
  if (garis) tepi(c, g2, k, 18, 4, col); if (garis > 1) { tepi(c, g2, k, 34, 8, B); tepi(c, g2, k, 54, 12, Y); }
  taruh(c, fg, k);
  if (gelap) { const g = c.createLinearGradient(0, 1300, 0, H); g.addColorStop(0, '#05062a00'); g.addColorStop(.45, `rgba(5,6,42,${gelap * .82})`); g.addColorStop(1, `rgba(5,6,42,${gelap})`); c.fillStyle = g; c.fillRect(0, 1300, W, H); }
  vinyet(c, .5); depan?.(c);
}
const perlu = (src, f, maks = 1e9) => { const a = Math.round(src * FPS), z = Math.round(maks * FPS), i = Math.min(z, a + f); return [bgU(i), fgU(i), fgU(Math.min(z, a + Math.max(0, Math.floor(f / 2) * 2 - 3)))]; }; // garis tepi sedikit terlambat

// ---------- ruang ----------
function vinyet(c, a = .6) { const g = c.createRadialGradient(W / 2, H * .46, 560, W / 2, H * .5, 1250); g.addColorStop(0, '#0000'); g.addColorStop(1, `rgba(2,2,20,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function ruang(c, x = 0, y = 0) { // dinding kalender: biru malam dengan kisi melengkung
  const g = c.createRadialGradient(W / 2, H * .42, 80, W / 2, H * .5, 1250); g.addColorStop(0, '#141d78'); g.addColorStop(.5, '#0a0d47'); g.addColorStop(1, '#05051c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#8fa8ff24'; c.lineWidth = 2.5; const q = (v, m) => ((v % m) + m) % m;
  for (let i = -1; i < 6; i++) { const u = i * 270 + q(-x, 270), b = (u - W / 2) * .16; c.beginPath(); c.moveTo(u + b, -10); c.quadraticCurveTo(u - b, H / 2, u + b, H + 10); c.stroke(); }
  for (let i = -1; i < 9; i++) { const u = i * 270 + q(-y, 270), b = (u - H / 2) * .12; c.beginPath(); c.moveTo(-10, u + b); c.quadraticCurveTo(W / 2, u - b, W + 10, u + b); c.stroke(); }
}
const GR = [0, 1, 2].map(s => { const c = mk(270, 480), im = c.createImageData(270, 480); for (let i = 0; i < im.data.length; i += 4) { const v = R(i * .37 + s * 91) * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } c.putImageData(im, 0, 0); return c.canvas; });

// ---------- pindah shot ----------
let X; const A1 = mk(), A2 = mk();
const seret = (src, dx, dy, n = 11) => { for (let i = 0; i < n; i++) { X.globalAlpha = 1 / (i + 1); X.drawImage(src, dx * (i / (n - 1) - .5), dy * (i / (n - 1) - .5)); } X.globalAlpha = 1; };
const goresan = a => { X.save(); X.globalAlpha = a; X.strokeStyle = '#fff'; for (let i = 0; i < 26; i++) { const x = R(i + 5) * W * 1.5 - 400, y = R(i + 40) * H * 1.1, l = 200 + R(i + 9) * 520; X.lineWidth = 1.5 + R(i) * 5; X.beginPath(); X.moveTo(x, y); X.lineTo(x + l, y - l * .84); X.stroke(); } X.restore(); };
const SH = []; let TOT = 0;
const shot = (a, b, tr, need, draw) => { const len = Math.round(b * FPS) - Math.round(a * FPS); SH.push({ a, b, tr, need, draw, s: TOT, len, at: t => Math.round((t - a) * FPS) - 1 }); TOT += len; };
const SFX = []; const bunyi = (t, k, g = 1) => SFX.push([t, k, g]);
async function siap(F) {
  const i = SH.findIndex(s => F < s.s + s.len), s = SH[i], f = F - s.s, mk_ = q => q.need === 1 ? 1e9 : q.need, u = s.need ? perlu(s.a, f, mk_(s)) : []; if (f == 0 && i && SH[i - 1].need) u.push(...perlu(SH[i - 1].a, SH[i - 1].len - 1, mk_(SH[i - 1])));
  for (const x of u) await muat(x);
}
function gambar(ctx, F) {
  X = ctx; const i = SH.findIndex(s => F < s.s + s.len), s = SH[i], f = F - s.s, nx = SH[i + 1], left = s.len - f;
  A1.clearRect(0, 0, W, H); s.draw(A1, f, s.at); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.drawImage(A1.canvas, 0, 0);
  const push = { right: [1, 0], left: [-1, 0], top: [0, -1] };
  if (nx && push[nx.tr]) { if (left == 2) { X.fillStyle = 'rgba(0,0,0,.45)'; X.fillRect(0, 0, W, H); } if (left == 1) { X.globalCompositeOperation = 'lighter'; X.globalAlpha = .5; X.drawImage(A1.canvas, 0, 0); X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; } }
  if (nx && nx.tr == 'whip' && left <= 2) seret(A1.canvas, left == 1 ? 260 : 60, left == 1 ? 60 : 14);
  if (nx && nx.tr == 'streak') { if (left == 1) seret(A1.canvas, 170, -142); if (left <= 4) goresan((5 - left) * .2); }
  if (nx && nx.tr == 'scribble' && left <= 5) { if (left > 1) mark(X, 'ring', 9, 0, 90, 460, 900, 900, { dur: (left - 1) * 3 + 6, lw: 46 }); else { X.fillStyle = Y; X.beginPath(); X.ellipse(540, 910, 640, 700, 0, 0, 7); X.fill(); } }
  if (push[s.tr] && f < 3) {
    const [dx, dy] = push[s.tr];
    if (f == 0) { const p = SH[i - 1]; A2.clearRect(0, 0, W, H); p.draw(A2, p.len - 1, p.at); X.fillStyle = D; X.fillRect(0, 0, W, H); X.drawImage(A2.canvas, -dx * W / 2, -dy * H / 2); X.drawImage(A1.canvas, dx * W / 2, dy * H / 2); }
    else seret(A1.canvas, Math.abs(dx) * 110 / f, Math.abs(dy) * 110 / f);
  }
  if (s.tr == 'whip' && f < 2) seret(A1.canvas, f ? 70 : 260, f ? 18 : 60);
  if (s.tr == 'streak') { if (f < 1) seret(A1.canvas, 170, -142); if (f < 4) goresan(.9 - f * .2); }
  X.save(); X.globalCompositeOperation = 'overlay'; X.globalAlpha = .07; X.drawImage(GR[(F >> 1) % 3], 0, 0, W, H); X.restore();
}
