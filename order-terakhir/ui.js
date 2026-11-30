// Overlay for 9:16: subtitles, dialogue box, title, and the 2D close-ups: the phone (app screens, chat), the motorbike
// mirror, the rider's-eye handlebar. Safe areas for vertical feeds: nothing above y ≈ 230 or below y ≈ H − 380.
import { PX, ramp } from './px.js';
import { mirrorArt, avatar, antoArt } from './closeups.js';

export async function uiReady() {
  await Promise.all(['400 40px "IM Fell English"', 'italic 400 40px "IM Fell English"', '400 30px "Fredoka"', '500 30px "Fredoka"', '600 30px "Fredoka"', '700 30px "Fredoka"'].map(f => document.fonts.load(f)));
}
function wrap(g, text, maxW) { const ws = text.split(' '), out = []; let cur = ''; for (const w of ws) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width > maxW && cur) { out.push(cur); cur = w; } else cur = n; } out.push(cur); return out; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const PUR = '#6a3e9c', PUR2 = '#4a2872', INK = '#16131c', PAPER = '#f4f1ea';
let _av = null, _anto = null; const AV = () => _av ?? (_av = avatar());
const _mir = {}; const MIR = (k, tint) => _mir[k + tint] ?? (_mir[k + tint] = mirrorArt(k, tint ? { tint: tint === 'red' ? [255, 40, 30] : [60, 255, 130], tintK: .4 } : {}));

function star(g, cx, cy, r, col) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr_ = i % 2 ? r * .45 : r; g.lineTo(cx + Math.cos(a) * rr_, cy + Math.sin(a) * rr_); } g.closePath(); g.fillStyle = col; g.fill(); }
function photo(g, x, y, s) { g.imageSmoothingEnabled = false; g.drawImage(AV(), x, y, s, s); }

// —— phone screens (drawn into a w×h screen rect at x, y; sizes relative to w) ——
function statusBar(g, x, y, w, time, dark) {
  const u = w / 100; g.fillStyle = dark ? '#e8e8e8' : INK; g.font = `600 ${4.2 * u}px Fredoka`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(time, x + 6 * u, y + 4 * u);
  for (let i = 0; i < 4; i++) g.fillRect(x + w - 26 * u + i * 2.2 * u, y + (5 - i) * u, 1.4 * u, (i + 1) * u);
  g.strokeStyle = g.fillStyle; g.lineWidth = .5 * u; g.strokeRect(x + w - 15 * u, y + 2.4 * u, 8 * u, 3.6 * u); g.fillRect(x + w - 14.3 * u, y + 3.1 * u, 3 * u, 2.2 * u);   // battery: low
}
function appHeader(g, x, y, w, title) {
  const u = w / 100; g.fillStyle = PUR; g.fillRect(x, y, w, 15 * u);
  g.fillStyle = '#fff'; g.font = `700 ${6.6 * u}px Fredoka`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('narik', x + 6 * u, y + 7.8 * u);
  g.font = `500 ${4 * u}px Fredoka`; g.textAlign = 'right'; g.fillText(title, x + w - 6 * u, y + 8 * u);
}
const SCREENS = {
  order(g, x, y, w, h, o) {
    const u = w / 100; g.fillStyle = '#ece8f2'; g.fillRect(x, y, w, h); statusBar(g, x, y, w, '01.04'); appHeader(g, x, y + 8 * u, w, 'Driver · Online');
    g.fillStyle = '#fff'; rr(g, x + 5 * u, y + 28 * u, 90 * u, 34 * u, 4 * u); g.fill();
    g.fillStyle = '#6a6474'; g.font = `500 ${4.4 * u}px Fredoka`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText('Target hari ini', x + 10 * u, y + 38 * u);
    g.fillStyle = INK; g.font = `700 ${11 * u}px Fredoka`; g.fillText('19/20', x + 10 * u, y + 51 * u);
    g.fillStyle = '#ddd6e8'; rr(g, x + 10 * u, y + 54 * u, 80 * u, 3.4 * u, 1.7 * u); g.fill(); g.fillStyle = PUR; rr(g, x + 10 * u, y + 54 * u, 76 * u, 3.4 * u, 1.7 * u); g.fill();
    g.fillStyle = PUR2; g.font = `600 ${4.4 * u}px Fredoka`; g.textAlign = 'right'; g.fillText('Bonus Rp80.000', x + 90 * u, y + 47 * u);
    // the incoming order, sliding over everything
    const pk = o?.popup ?? 1; if (pk <= 0) return; g.save(); g.globalAlpha = Math.min(1, pk * 1.5); g.translate(0, (1 - pk) * h * .5);
    const cy = y + 68 * u; g.fillStyle = 'rgba(20,10,30,.35)'; g.fillRect(x, y + 64 * u, w, h - 64 * u);
    g.fillStyle = '#fff'; rr(g, x + 4 * u, cy, 92 * u, 92 * u, 5 * u); g.fill();
    g.fillStyle = PUR; rr(g, x + 4 * u, cy, 92 * u, 14 * u, 5 * u); g.fill(); g.fillRect(x + 4 * u, cy + 8 * u, 92 * u, 6 * u);
    g.fillStyle = '#fff'; g.font = `700 ${5.6 * u}px Fredoka`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('ORDER BARU · 01.04', x + 10 * u, cy + 7.4 * u);
    const row = (lab, val, yy) => { g.fillStyle = '#8a8494'; g.font = `500 ${3.8 * u}px Fredoka`; g.fillText(lab, x + 10 * u, yy); g.fillStyle = INK; g.font = `600 ${4.8 * u}px Fredoka`; g.fillText(val, x + 10 * u, yy + 6 * u); };
    row('Jemput', 'SERBA 24, Jl. Kenanga', cy + 22 * u); row('Antar', 'Perum Griya Asri, Blok F', cy + 37 * u);
    photo(g, x + 10 * u, cy + 50 * u, 13 * u); g.fillStyle = INK; g.font = `600 ${5 * u}px Fredoka`; g.fillText('Sari W.', x + 27 * u, cy + 55 * u);
    g.fillStyle = '#8a8494'; g.font = `500 ${3.8 * u}px Fredoka`; g.fillText('Tunai · Rp18.000', x + 27 * u, cy + 61 * u);
    g.fillStyle = PUR; rr(g, x + 10 * u, cy + 70 * u, 80 * u, 14 * u, 7 * u); g.fill(); g.fillStyle = '#fff'; g.font = `700 ${6 * u}px Fredoka`; g.textAlign = 'center'; g.fillText('TERIMA', x + 50 * u, cy + 77.4 * u);
    g.restore();
  },
  profile(g, x, y, w, h) {
    const u = w / 100; g.fillStyle = '#ece8f2'; g.fillRect(x, y, w, h); statusBar(g, x, y, w, '01.09'); appHeader(g, x, y + 8 * u, w, 'Penjemputan');
    g.fillStyle = '#e4f4e8'; g.fillRect(x, y + 23 * u, w, 10 * u); g.fillStyle = '#1e7a3a'; g.font = `600 ${4.4 * u}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Penumpang sudah di lokasi', x + w / 2, y + 28 * u);
    photo(g, x + 25 * u, y + 40 * u, 50 * u);
    g.fillStyle = INK; g.font = `700 ${8 * u}px Fredoka`; g.fillText('Sari W.', x + w / 2, y + 100 * u);
    star(g, x + 33 * u, y + 110 * u, 2.6 * u, '#e8b020'); g.fillStyle = '#6a6474'; g.font = `500 ${4.4 * u}px Fredoka`; g.textAlign = 'left'; g.fillText('4.9 · 212 perjalanan', x + 37 * u, y + 110.4 * u);
    g.fillStyle = '#fff'; rr(g, x + 5 * u, y + 120 * u, 90 * u, 30 * u, 4 * u); g.fill();
    g.fillStyle = '#8a8494'; g.font = `500 ${3.8 * u}px Fredoka`; g.fillText('Jemput', x + 10 * u, y + 127 * u); g.fillStyle = INK; g.font = `600 ${4.8 * u}px Fredoka`; g.fillText('SERBA 24, Jl. Kenanga', x + 10 * u, y + 133 * u);
    g.fillStyle = '#8a8494'; g.font = `500 ${3.8 * u}px Fredoka`; g.fillText('Antar', x + 10 * u, y + 140 * u); g.fillStyle = INK; g.font = `600 ${4.8 * u}px Fredoka`; g.fillText('Perum Griya Asri, Blok F', x + 10 * u, y + 146 * u);
    for (const [i, t] of [[0, 'Chat'], [1, 'Telepon']]) { g.fillStyle = i ? PUR : '#fff'; rr(g, x + (5 + i * 47) * u, y + 158 * u, 43 * u, 13 * u, 6.5 * u); g.fill(); g.strokeStyle = PUR; g.lineWidth = .6 * u; g.stroke(); g.fillStyle = i ? '#fff' : PUR; g.font = `600 ${5 * u}px Fredoka`; g.textAlign = 'center'; g.fillText(t, x + (26.5 + i * 47) * u, y + 164.6 * u); }
  },
  zoom(g, x, y, w, h) {   // the profile photo pinched to full screen: short hair, smiling
    const u = w / 100; g.fillStyle = '#000'; g.fillRect(x, y, w, h); photo(g, x - 10 * u, y + 30 * u, 120 * u);
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x, y + h - 30 * u, w, 30 * u);
    g.fillStyle = '#fff'; g.font = `700 ${7 * u}px Fredoka`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Sari W.', x + 6 * u, y + h - 19 * u);
    g.font = `500 ${4 * u}px Fredoka`; g.fillStyle = '#ccc'; g.fillText('Foto profil', x + 6 * u, y + h - 10 * u); statusBar(g, x, y, w, '01.21', true);
  },
  rating(g, x, y, w, h) {   // morning lock screen: the rating, and the group chat underneath
    const u = w / 100; const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#2a3448'); gr.addColorStop(1, '#141820'); g.fillStyle = gr; g.fillRect(x, y, w, h);
    statusBar(g, x, y, w, '', true); g.fillStyle = '#f0f0f0'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `500 ${18 * u}px Fredoka`; g.fillText('06.12', x + w / 2, y + 36 * u);
    g.font = `500 ${4.4 * u}px Fredoka`; g.fillText('Rabu, 3 Desember', x + w / 2, y + 44 * u);
    const card = (cy, ch) => { g.fillStyle = 'rgba(240,240,245,.92)'; rr(g, x + 4 * u, cy, 92 * u, ch, 4.5 * u); g.fill(); };
    card(y + 54 * u, 34 * u); g.fillStyle = PUR; rr(g, x + 8 * u, y + 58 * u, 7 * u, 7 * u, 1.6 * u); g.fill(); g.fillStyle = '#fff'; g.font = `700 ${4.6 * u}px Fredoka`; g.textAlign = 'center'; g.fillText('n', x + 11.5 * u, y + 63.4 * u);
    g.textAlign = 'left'; g.fillStyle = '#6a6474'; g.font = `600 ${3.6 * u}px Fredoka`; g.fillText('NARIK · sekarang', x + 18 * u, y + 63 * u);
    g.fillStyle = INK; g.font = `600 ${4.8 * u}px Fredoka`; g.fillText('Kamu dapat', x + 8 * u, y + 73 * u); for (let i = 0; i < 5; i++) star(g, x + (37 + i * 6) * u, y + 71.4 * u, 2.6 * u, '#e8b020'); g.fillText('dari Sari W.', x + 68 * u, y + 73 * u);
    g.fillStyle = '#3a3440'; g.font = `500 italic ${4.6 * u}px Fredoka`; g.fillText('“Makasih Pak, sudah ngerti.”', x + 8 * u, y + 82 * u);
    card(y + 92 * u, 24 * u); g.fillStyle = '#2a8a5a'; rr(g, x + 8 * u, y + 96 * u, 7 * u, 7 * u, 1.6 * u); g.fill();
    g.fillStyle = '#6a6474'; g.font = `600 ${3.6 * u}px Fredoka`; g.fillText('Grup Driver Sektor 7 · 2 mnt lalu', x + 18 * u, y + 101 * u);
    g.fillStyle = INK; g.font = `500 ${4.4 * u}px Fredoka`; g.fillText('Bang Jali: Foto · DICARI, tolong sebar…', x + 8 * u, y + 110 * u);
  },
  chat(g, x, y, w, h) {   // the group chat, the poster
    const u = w / 100; g.fillStyle = '#e8e2d8'; g.fillRect(x, y, w, h); statusBar(g, x, y, w, '06.13');
    g.fillStyle = '#245a44'; g.fillRect(x, y + 8 * u, w, 15 * u); g.fillStyle = '#fff'; g.font = `600 ${5 * u}px Fredoka`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Grup Driver Sektor 7', x + 8 * u, y + 13.6 * u);
    g.font = `500 ${3.4 * u}px Fredoka`; g.fillStyle = '#cfe8dc'; g.fillText('84 anggota', x + 8 * u, y + 19 * u);
    const bx = x + 6 * u, by = y + 30 * u, bw = 78 * u; g.fillStyle = '#fff'; rr(g, bx, by, bw, 120 * u, 4 * u); g.fill();
    g.fillStyle = '#b4542a'; g.font = `600 ${3.8 * u}px Fredoka`; g.fillText('Bang Jali', bx + 4 * u, by + 5 * u);
    // the poster: white paper, red DICARI, the same photo
    const px = bx + 4 * u, py = by + 10 * u, pw = bw - 8 * u, ph = 92 * u; g.fillStyle = PAPER; g.fillRect(px, py, pw, ph); g.strokeStyle = '#c8c0b0'; g.lineWidth = .4 * u; g.strokeRect(px, py, pw, ph);
    g.fillStyle = '#b81e16'; g.fillRect(px, py, pw, 15 * u); g.fillStyle = '#fff'; g.font = `700 ${10 * u}px Fredoka`; g.textAlign = 'center'; g.fillText('DICARI', px + pw / 2, py + 8 * u);
    photo(g, px + pw / 2 - 20 * u, py + 19 * u, 40 * u);
    g.fillStyle = INK; g.font = `700 ${6 * u}px Fredoka`; g.fillText('SARI WULANDARI', px + pw / 2, py + 66 * u);
    g.font = `500 ${4 * u}px Fredoka`; g.fillStyle = '#3a3440'; g.fillText('Hilang sejak Senin malam', px + pw / 2, py + 74 * u); g.fillText('terakhir sekitar Jl. Kenanga', px + pw / 2, py + 80 * u);
    g.fillStyle = '#b81e16'; g.font = `600 ${3.8 * u}px Fredoka`; g.fillText('Hubungi keluarga / pos polisi terdekat', px + pw / 2, py + 87 * u);
    g.fillStyle = INK; g.font = `500 ${4.2 * u}px Fredoka`; g.textAlign = 'left'; g.fillText('Tolong bantu sebar, rekan-rekan.', bx + 4 * u, by + 110 * u);
    g.fillStyle = '#8a8494'; g.font = `500 ${3.2 * u}px Fredoka`; g.textAlign = 'right'; g.fillText('06.10', bx + bw - 4 * u, by + 116 * u);
  },
  dark(g, x, y, w, h, o) {   // screen gone dark: his own face in the black glass
    const u = w / 100; g.fillStyle = '#050507'; g.fillRect(x, y, w, h);
    const P = new PX(24, 28), S = ramp(['#0c0a0a', '#1a1414', '#2a2020', '#3a2c28'], .3);
    P.ellipse(12, 13, 8, 10, (xx, yy, dx, dy) => S(.6 - dx * .2 - dy * .3, xx, yy)); for (let xx = 5; xx < 20; xx++) for (let yy = 3; yy < 8; yy++) P.set(xx, yy, [6, 5, 6]);
    for (const ex of [9, 15]) { P.set(ex, 12, [2, 2, 2]); P.set(ex, 11, [2, 2, 2]); } P.rect(9, 18, 7, 1, [8, 6, 6]);
    P.ellipse(12, 30, 13, 7, [20, 12, 30]);
    g.globalAlpha = (o?.refl ?? 1) * .55; g.imageSmoothingEnabled = false; g.drawImage(P.done(), x + 14 * u, y + 40 * u, 72 * u, 84 * u); g.globalAlpha = 1;
    const gl = g.createLinearGradient(x, y, x + w, y + h); gl.addColorStop(.3, 'rgba(255,255,255,0)'); gl.addColorStop(.5, 'rgba(255,255,255,.05)'); gl.addColorStop(.7, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(x, y, w, h);
  },
};

// —— the phone in a hand (close-up) or in the handlebar holder (POV) ——
function drawPhone(g, cx, top, w, screen, o = {}) {
  const h = w * 2.05, x = cx - w / 2, r = w * .11, bz = w * .035;
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; g.fillStyle = '#0a0a0c'; rr(g, x, top, w, h, r); g.fill(); g.restore();
  g.strokeStyle = '#3a3a42'; g.lineWidth = 3; rr(g, x + 1.5, top + 1.5, w - 3, h - 3, r); g.stroke();
  g.save(); rr(g, x + bz, top + bz, w - bz * 2, h - bz * 2, r * .75); g.clip();
  SCREENS[screen](g, x + bz, top + bz, w - bz * 2, h - bz * 2, o);
  if (o.dim) { g.fillStyle = `rgba(0,0,0,${o.dim})`; g.fillRect(x, top, w, h); }
  g.restore();
  g.fillStyle = '#000'; rr(g, cx - w * .1, top + bz + w * .02, w * .2, w * .045, w * .022); g.fill();   // camera notch
  if (o.hand) {   // thumb and fingers: a pixel hand under the phone
    const P = new PX(60, 46), SK = ramp(['#4e301e', '#6e4630', '#8e6044', '#a87656'], .3), SL = ramp(['#1e1030', '#341c52', '#4e2c78', '#6a3e9c'], .3);
    P.ellipse(30, 30, 26, 14, (xx, yy, dx, dy) => SK(.6 - dy * .3 - Math.abs(dx) * .2, xx, yy));
    for (let k = 0; k < 4; k++) P.ellipse(4 + k * 3, 14 + k * 6, 4, 3, (xx, yy) => SK(.55, xx, yy));                 // fingers on the left edge
    P.ellipse(56, 18, 4, 10, (xx, yy) => SK(.65, xx, yy));                                                          // thumb
    P.rect(12, 40, 36, 6, SL(.5, 0, 0)); for (let xx = 12; xx < 48; xx++) P.set(xx, 40, SL(.8, 0, 0));
    if (o.shake) for (let k = 0; k < 5; k++) P.set(10 + k * 9, 26 + (k % 2), [200, 150, 120]);
    g.imageSmoothingEnabled = false; g.drawImage(P.done(), x - w * .12, top + h - w * .55, w * 1.24, w * .95);
  }
}

// —— rider's eye: handlebar, hands, speedometer, the phone in its clamp ——
function drawPOV(g, W, H, screen, po = {}) {
  const S = 8, P = new PX(W / S | 0, H / S | 0), w = P.w, h = P.h, B = ramp(['#050506', '#0e0e10', '#1a1a1e', '#2a2a30'], .3), SL = ramp(['#1a0e2a', '#30184c', '#4a2872', '#6a3e9c'], .3), GL = ramp(['#0a0a0c', '#16161a', '#24242a'], .3);
  const by = h - 52;
  P.poly([[w * .5 - 34, by + 4], [w * .5 + 34, by + 4], [w * .5 + 24, h], [w * .5 - 24, h]], (x, y) => B(.55 - (y - by) * .012, x, y));    // headlight cowl / dash
  P.ellipse(w * .5, by + 20, 11, 8, (x, y, dx, dy) => Math.hypot(dx, dy) > .8 ? B(.8, x, y) : [16, 14, 10]);                       // speedometer
  for (let i = 0; i < 6; i++) P.set(w * .5 - 6 + i * 2.4, by + 16 + Math.abs(i - 2.5) * .8, [180, 140, 60]); P.line(w * .5, by + 22, w * .5 - 5, by + 17, [255, 120, 40]);
  for (let x = 0; x < w; x++) { const y = by + Math.abs(x - w / 2) * -.06 + 6; P.set(x, y, B(.6, x, 0)); P.set(x, y + 1, B(.35, x, 0)); P.set(x, y + 2, B(.2, x, 0)); }   // handlebar
  for (const sx of [-1, 1]) {   // gloves on the grips, sleeves coming in from the bottom corners
    const gx = w / 2 + sx * (w / 2 - 14);
    P.ellipse(gx, by + 6, 9, 6, (x, y, dx, dy) => GL(.6 - dy * .3, x, y));
    P.poly([[gx - 8, by + 9], [gx + 8, by + 9], [gx + sx * 16 + 10, h], [gx + sx * 16 - 14, h]], (x, y) => SL(.6 - (y - by) / 60, x, y));
    P.line(gx - sx * 4, by + 2, gx - sx * 8, by - 26, B(.6, 0, 0)); P.ellipse(gx - sx * 9, by - 32, 8, 6, (x, y, dx, dy) => Math.hypot(dx, dy) > .78 ? B(.8, x, y) : [30, 26, 22]);   // mirror stalks + backs
  }
  g.imageSmoothingEnabled = false; g.drawImage(P.done(), 0, 0, P.w * S, P.h * S);
  // phone in the clamp, above the speedometer
  const pw = W * .34, top = (by - 4) * S - pw * 2.05;
  g.fillStyle = '#101012'; g.fillRect(W / 2 - pw * .08, top + pw * 2.0, pw * .16, (by + 6) * S - (top + pw * 2.0)); g.fillRect(W / 2 - pw * .58, top + pw * .9, pw * 1.16, pw * .14);
  drawPhone(g, W / 2, top, pw, screen, po);
}

function drawMirror(g, W, H, kind, tint, a = 1) {
  const c = MIR(kind, tint), S = Math.round(W * .86 / c.width), mw = c.width * S, mh = c.height * S, x = (W - mw) / 2, y = H * .5 - mh * .62;
  g.save(); g.globalAlpha = a; g.imageSmoothingEnabled = false;
  g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 50; g.drawImage(c, x, y, mw, mh); g.shadowBlur = 0;
  // the stalk down to the handlebar, a gloved hand on the grip
  const P = new PX(40, 30), B = ramp(['#050506', '#101012', '#1e1e22', '#34343a'], .3), GL = ramp(['#08080a', '#141418', '#22222a'], .3), SL = ramp(['#1a0e2a', '#30184c', '#4a2872'], .3);
  P.rect(18, 0, 4, 14, B(.6, 0, 0)); for (let x = 0; x < 40; x++) { P.set(x, 14 + (x >> 4), B(.7, x, 0)); P.set(x, 15 + (x >> 4), B(.4, x, 0)); P.set(x, 16 + (x >> 4), B(.2, x, 0)); }
  P.ellipse(8, 17, 8, 5, (xx, yy, dx, dy) => GL(.6 - dy * .3, xx, yy)); P.poly([[0, 19], [10, 19], [4, 30], [0, 30]], (xx, yy) => SL(.5, xx, yy));
  g.drawImage(P.done(), W / 2 - 20 * S * .5, y + mh - 2, 40 * S * .5, 30 * S * .5);
  g.restore();
}

export function drawUI(cv, s) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  g.clearRect(0, 0, W, H); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.save(); g.translate(s.jx ?? 0, s.jy ?? 0);
  if (s.pov) drawPOV(g, W, H, s.pov, { popup: s.popup });
  if (s.closeup === 'anto') { const c = _anto ?? (_anto = antoArt({ tint: [255, 40, 30] })), k = Math.max(W / c.width, H / c.height); g.save(); g.globalAlpha = s.cuA ?? 1; g.imageSmoothingEnabled = false; g.drawImage(c, (W - c.width * k) / 2, (H - c.height * k) / 2, c.width * k, c.height * k); g.restore(); }
  if (s.mirror) drawMirror(g, W, H, s.mirror, s.tint, s.mirA ?? 1);
  if (s.phone) { g.save(); g.globalAlpha = s.phA ?? 1; drawPhone(g, W * (s.phX ?? .5), s.phY ?? 300, W * (s.phW ?? .56), s.phone, { hand: !!s.hand, shake: s.shake, dim: s.dim, refl: s.refl, popup: s.popup }); g.restore(); }
  g.restore();
  if (s.title) {
    g.save(); g.globalAlpha = s.titleA ?? 1; g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#e9e4d6'; g.font = '400 100px "IM Fell English"'; g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 18;
    g.fillText('ORDER', W / 2, H * .44); g.fillText('TERAKHIR', W / 2, H * .44 + 110);
    g.shadowBlur = 0; g.fillStyle = 'rgba(150,26,20,.95)'; g.fillRect(W / 2 - 50, H * .44 + 152, 100, 3);
    g.font = 'italic 400 34px "IM Fell English"'; g.fillStyle = '#b8b2a2'; g.fillText('Arsip Seram #02', W / 2, H * .44 + 214);
    g.restore();
  }
  if (s.sub) {
    g.save(); g.globalAlpha = s.subA ?? 1; g.textAlign = 'center'; g.font = 'italic 400 56px "IM Fell English"';
    const lines = wrap(g, s.sub.text, W - 170), lh = 70, y1 = s.subY ?? H - 440, y0 = y1 - (lines.length - 1) * lh, tw = Math.max(...lines.map(l => g.measureText(l).width));
    const sh = g.createLinearGradient(0, y0 - 80, 0, y1 + 45); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(.5, 'rgba(0,0,0,.55)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh; g.fillRect(W / 2 - tw / 2 - 140, y0 - 80, tw + 280, y1 - y0 + 125);
    g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 10; g.shadowOffsetY = 2; g.fillStyle = '#e9e4d6';
    lines.forEach((l, i) => g.fillText(l, W / 2, y0 + i * lh)); g.restore();
  }
  if (s.dlg) {
    const bw = W - 110, x = 55, lines = (() => { g.font = '400 50px "IM Fell English"'; return wrap(g, s.dlg.text, bw - 110); })();
    const bh = 90 + lines.length * 64, y = H - 400 - bh + (1 - (s.dlgA ?? 1)) * 14;
    g.save(); g.globalAlpha = s.dlgA ?? 1;
    const bg = g.createLinearGradient(0, y, 0, y + bh); bg.addColorStop(0, 'rgba(14,12,18,.9)'); bg.addColorStop(1, 'rgba(7,6,9,.94)');
    g.fillStyle = bg; g.fillRect(x, y, bw, bh);
    g.strokeStyle = 'rgba(140,34,26,.9)'; g.lineWidth = 2; g.strokeRect(x + .5, y + .5, bw - 1, bh - 1);
    g.strokeStyle = 'rgba(233,228,214,.18)'; g.lineWidth = 1; g.strokeRect(x + 8.5, y + 8.5, bw - 17, bh - 17);
    g.font = '400 40px "IM Fell English"'; const nw = g.measureText(s.dlg.who).width + 56;
    g.fillStyle = 'rgba(8,8,10,.96)'; g.fillRect(x + 36, y - 30, nw, 58); g.strokeStyle = 'rgba(140,34,26,.9)'; g.lineWidth = 1.5; g.strokeRect(x + 36.5, y - 29.5, nw - 1, 57);
    g.fillStyle = '#e9e4d6'; g.textBaseline = 'middle'; g.fillText(s.dlg.who, x + 64, y - 1);
    g.font = '400 50px "IM Fell English"'; g.fillStyle = '#f0ebdc'; g.textBaseline = 'alphabetic';
    let k = s.dlgShown ?? 1e9;
    lines.forEach((l, i) => { g.fillText(l.slice(0, Math.max(0, k)), x + 56, y + 96 + i * 64); k -= l.length + 1; });
    g.restore();
  }
  if (s.black) { g.fillStyle = `rgba(0,0,0,${Math.min(1, s.black)})`; g.fillRect(0, 0, W, H); }
  if (s.end) {
    g.save(); g.globalAlpha = s.endA ?? 1; g.textAlign = 'center'; g.fillStyle = '#e9e4d6'; g.font = 'italic 400 44px "IM Fell English"';
    g.fillText('Fiksi, terinspirasi dari kejadian nyata.', W / 2, H * .46);
    g.font = 'italic 400 36px "IM Fell English"'; g.fillStyle = '#b8b2a2'; g.fillText('Kalau kamu dalam bahaya di jalan,', W / 2, H * .46 + 80); g.fillText('hubungi 110.', W / 2, H * .46 + 128);
    g.fillStyle = 'rgba(150,26,20,.95)'; g.fillRect(W / 2 - 40, H * .46 + 170, 80, 3);
    g.font = '400 40px "IM Fell English"'; g.fillStyle = '#e9e4d6'; g.fillText('ARSIP SERAM', W / 2, H * .46 + 240);
    g.restore();
  }
}
