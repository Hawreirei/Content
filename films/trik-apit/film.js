// HAWREIREI — Trik 2 Detik #4: two numbers around a round one. 47 × 53 = 50² − 3² = 2491. 9:16, one continuous paper world.
// Story: Budi grinds the long multiplication (too slow); Ani: "look at the middle number". 47 and 53 are both 3 from 50 (same distance is the condition).
// Square the middle, subtract the square of the distance: 2500 − 9 = 2491. Again: 98 × 102 = 10000 − 4 = 9996. Trap: 2500 − 3 ✗ (square the distance).
// Why: cut a 3-wide strip off the 53 × 47 rectangle, move it to the bottom → a 50 × 50 square missing a 3 × 3 corner. Budi does it in 2 s.
// Challenge 38 × 42 (= 1596, pinned). Safe space: text inside x 60–1020, y 220–1560, x ≤ 940 below y 1000.
const DUR = 84.5;
window.DUR = DUR;
const T = {   // voiced: beats = audio time (vo/el/align.json) + VO_OFF 0.3
  pull0: 4.6, toBudi: 4.75, l1: 7.3, l2: 8.0, l3: 9.1, l4: 9.8, slow: 10.55, ani: 11.75,
  toR1: 15.5, head: 16.0, line: 16.3, arrows: 18.0, mid: 20.85, syarat: 24.6,
  tA: 31.37, tB: 33.85, fA: 32.44, fB: 34.73, minus: 35.52, res: 37.49, save: 39.72,
  toR2: 41.1, r2head: 41.9, r2line: 42.9, r2mid: 44.95, r2arr: 45.9, r2tiles: 47.0, r2res: 48.44,
  toTrap: 50.5, tp1: 54.57, wrong: 56.21, tp2: 57.11, tp3: 58.24,
  toWhy: 58.85, rect: 59.5, cut: 60.25, move: 65.33, join: 66.71, corner: 69.34, wres: 70.9,
  toBack: 71.3, win: 73.5, toBonus: 74.3, bonus: 74.9, comment: 78.36, cta: 80.0, out: 82.8, end: 84.0,
};
let VO_OFF = 0.3;
const SAY = {
  v01: { s: [1], p: ['47 × 53.', 'Bisa jawab dalam 2 detik?'] },
  v02: { s: [1, 2], p: ['Budi langsung menulis perkalian bersusun.', 'Tujuh kali tiga, 21, simpan dua…', 'Lama sekali!'] },
  v03: { s: [1], p: ['Ani cuma melirik, lalu bilang:', 'lihat dulu angka tengahnya.'] },
  v04: { s: [1, 2], p: ['47 dan 53 sama-sama berjarak 3 dari 50.', '50 ada tepat di tengah.', 'Syaratnya, jaraknya harus sama.'] },
  v05: { s: [1, 2], p: ['Triknya: kuadratkan angka tengahnya,', 'lalu kurangi kuadrat jaraknya.', '50^{2}, 2500. 3^{2}, 9.'] },
  v06: { s: [1], p: ['2500 − 9… 2491!', 'Simpan dulu, biar nggak lupa.'] },
  v07: { s: [1, 2], p: ['Coba lagi. 98 × 102.', 'Tengahnya 100, jaraknya 2.', '10000 − 4: 9996!'] },
  v08: { s: [1, 2], p: ['Tapi hati-hati. Jaraknya harus dikuadratkan.', '2500 − 3? Salah!', 'Kurangnya 9, bukan 3.'] },
  v09: { s: [1, 2, 3], p: ['Kenapa bisa? Potong pita selebar 3', 'dari persegi panjang 47 × 53.', 'Pindahkan ke bawah… jadilah persegi 50 × 50,', 'kurang satu kotak kecil 3 × 3.'] },
  v10: { p: ['Dan sekarang, Budi juga bisa, dalam 2 detik.'] },
  v11: { s: [1], p: ['Sekarang giliranmu. 38 × 42.', 'Tulis angkanya saja di komentar!'] },
  v12: { p: ['Follow untuk trik hitung cepat lainnya!'] },
};
const DRAFT = {
  v01: [.3, 4.9, [2.2]], v02: [5.3, 11.6, [7.8, 10.5]], v03: [12.0, 16.0, [14.0]], v04: [16.4, 26.4, [20.6, 24.4]], v05: [26.8, 37.7, [29.6, 33.0]],
  v06: [38.1, 45.6, [43.4]], v07: [46.0, 57.9, [50.4, 53.4]], v08: [58.3, 66.1, [61.0, 64.0]], v09: [66.5, 79.3, [69.4, 73.0, 77.2]],
  v10: [79.7, 82.5, []], v11: [82.9, 89.5, [87.3]], v12: [89.9, 92.4, []],
};
let CAPS = [], ALIGN = null;
function buildCaps() {
  CAPS = [];
  const ids = Object.keys(SAY);
  ids.forEach((id, i) => {
    const P = SAY[id].p; let a, b, cuts;
    if (ALIGN) {   // voiced: part boundaries at the given segment indices
      const v = ALIGN.find(x => x.id === id); if (!v) return; const nx = ALIGN.find(x => x.id === ids[i + 1]);
      a = v.a + VO_OFF - .1; b = Math.min(nx ? nx.a + VO_OFF - .08 : DUR - .3, v.b + VO_OFF + 1.0); cuts = (SAY[id].s || []).map(k => v.segs[k][0] + VO_OFF - .05);
    } else { [a, b, cuts] = DRAFT[id]; }
    const edges = [a, ...cuts, b]; P.forEach((txt, k) => CAPS.push([edges[k], edges[k + 1], txt]));
  });
  window.SUBS = CAPS;
}


// ---------------------------------------------------------------- the world
const SHEET = { x0: -140, y0: -1000, x1: 2400, y1: 5600 };
const YEL = '#F2B632', COLA = '#E2A93B', COLB = '#4F86B5', COLC = '#5E9A5A', RED = '#C8463A', PEN = '#2D5F8A', GRN = '#2D7A3E';
const P = { hook: [540, 1600], budi: [1700, 1600], r1: [540, 3150], why: [1700, 3150], r2: [540, 4650], trap: [1700, 4650], bonus: [540, 150], cta: [1700, 150] };
const PAT = {};
const CAMP = { budi: [1700, 1640, .85], r1: [540, 3150, 1.0], why: [1700, 3190, .85], r2: [540, 4650, 1.0], trap: [1700, 4650, 1.0], bonus: [540, 190, .85], cta: [1700, 190, .85] };
const CAM = [
  [0, 540, 2000, 1.0], [T.pull0, 540, 2000, 1.0], [T.toBudi + .9, ...CAMP.budi, 'io'], [T.toR1, ...CAMP.budi], [T.toR1 + .9, ...CAMP.r1, 'io'],
  [T.toR2, ...CAMP.r1], [T.toR2 + .9, ...CAMP.r2, 'io'], [T.toTrap, ...CAMP.r2], [T.toTrap + .8, ...CAMP.trap, 'io'], [T.toWhy, ...CAMP.trap], [T.toWhy + 1.0, ...CAMP.why, 'io'],
  [T.toBack, ...CAMP.why], [T.toBack + 1.0, ...CAMP.budi, 'io'], [T.toBonus, ...CAMP.budi], [T.toBonus + 1.0, ...CAMP.bonus, 'io'], [T.cta - .5, ...CAMP.bonus], [T.cta + .4, ...CAMP.cta, 'io'],
  [T.out, ...CAMP.cta], [T.end, 1130, 2300, .29, 'io'], [DUR, 1130, 2300, .285, 'lin'],
];
function camAt(t) {
  let i = 1; while (i < CAM.length - 1 && t > CAM[i][0]) i++;
  const a = CAM[i - 1], b = CAM[i], u = EASE[b[4] || 'io'](clamp((t - a[0]) / (b[0] - a[0]), 0, 1));
  const f = [lerp(a[1], b[1], u), lerp(a[2], b[2], u)], z = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u));
  let sx = 0, sy = 0, sr = 0;
  for (const [t0, am] of [[T.slow, 6], [T.res, 6], [T.r2res, 4], [T.wrong, 7], [T.join, 4], [T.win, 5]]) { const s = shake(t, t0, am); sx += s[0]; sy += s[1]; sr += s[2]; }
  return { z, f, sx, sy, sr };
}
function viewOf(cam) { const hw = W / 2 / cam.z, hh = H / 2 / cam.z; return { x0: cam.f[0] - hw, x1: cam.f[0] + hw, y0: cam.f[1] - hh, y1: cam.f[1] + hh }; }
function near(v, k, r = 900) { const [x, y] = P[k]; return x + r > v.x0 && x - r < v.x1 && y + r > v.y0 && y - r < v.y1; }
// ---------------------------------------------------------------- the sheet
function drawSheet(g, v) {
  g.save(); g.shadowColor = 'rgba(20,12,4,.5)'; g.shadowBlur = 40; g.shadowOffsetX = 18; g.shadowOffsetY = 26;
  g.fillStyle = '#F1E9D6'; g.fillRect(SHEET.x0, SHEET.y0, SHEET.x1 - SHEET.x0, SHEET.y1 - SHEET.y0); g.restore();
  g.save(); g.beginPath(); g.rect(SHEET.x0, SHEET.y0, SHEET.x1 - SHEET.x0, SHEET.y1 - SHEET.y0); g.clip();
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = .5; g.fillStyle = PAT.paper; g.fillRect(Math.max(SHEET.x0, v.x0), Math.max(SHEET.y0, v.y0), Math.min(SHEET.x1, v.x1) - Math.max(SHEET.x0, v.x0), Math.min(SHEET.y1, v.y1) - Math.max(SHEET.y0, v.y0));
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const step = 60, gx0 = Math.floor(Math.max(SHEET.x0, v.x0) / step) * step, gy0 = Math.floor(Math.max(SHEET.y0, v.y0) / step) * step;
  for (let x = gx0; x < Math.min(SHEET.x1, v.x1); x += step) { g.strokeStyle = x % 300 === 0 ? 'rgba(95,147,166,.36)' : 'rgba(95,147,166,.18)'; g.lineWidth = x % 300 === 0 ? 2.4 : 1.4; g.beginPath(); g.moveTo(x, Math.max(SHEET.y0, v.y0)); g.lineTo(x, Math.min(SHEET.y1, v.y1)); g.stroke(); }
  for (let y = gy0; y < Math.min(SHEET.y1, v.y1); y += step) { g.strokeStyle = y % 300 === 0 ? 'rgba(95,147,166,.36)' : 'rgba(95,147,166,.18)'; g.lineWidth = y % 300 === 0 ? 2.4 : 1.4; g.beginPath(); g.moveTo(Math.max(SHEET.x0, v.x0), y); g.lineTo(Math.min(SHEET.x1, v.x1), y); g.stroke(); }
  g.restore();
}

// ---------------------------------------------------------------- printed type: Lilita, numbers yellow with an ink edge, F{a}{b} stacked
function fracL(g, s, x, y, size, col, draw) {   // a stacked fraction in Lilita; returns its width
  const [, n, d] = s.match(/F\{(.*?)\}\{(.*?)\}/), fs = size * .64;
  g.font = `${fs}px Lilita`; const wn = g.measureText(n).width, wd = g.measureText(d).width, fw = Math.max(wn, wd) + size * .16;
  if (draw) {
    const ax = y - size * .3, ink = (txt, tx, ty) => { if (col !== C.ink) { g.lineJoin = 'round'; g.lineWidth = fs * .16; g.strokeStyle = C.ink; g.strokeText(txt, tx, ty); } g.fillStyle = col; g.fillText(txt, tx, ty); };
    ink(n, x + (fw - wn) / 2, ax - size * .09); ink(d, x + (fw - wd) / 2, ax + size * .09 + fs * .74);
    g.lineCap = 'round'; g.strokeStyle = C.ink; g.lineWidth = size * .1; g.beginPath(); g.moveTo(x, ax); g.lineTo(x + fw, ax); g.stroke();
    if (col !== C.ink) { g.strokeStyle = col; g.lineWidth = size * .045; g.beginPath(); g.moveTo(x + size * .03, ax); g.lineTo(x + fw - size * .03, ax); g.stroke(); }
    g.font = `${size}px Lilita`;
  }
  g.font = `${size}px Lilita`; return fw;
}
function rich(g, id, parts, x, y, size, align = 'center') {
  g.save(); g.font = `${size}px Lilita`; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const isF = s => s.startsWith('F{');
  const ws = parts.map(([s]) => isF(s) ? fracL(g, s, 0, 0, size, C.ink, false) : (g.font = `${size}px Lilita`, g.measureText(s).width)), tw = ws.reduce((a, b) => a + b, 0);
  const lx = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x; let cx = lx;
  parts.forEach(([s, col], i) => {
    g.font = `${size}px Lilita`;
    if (isF(s)) fracL(g, s, cx, y, size, col || C.ink, true);
    else { if (col && col !== C.ink) { g.lineJoin = 'round'; g.lineWidth = size * .14; g.strokeStyle = C.ink; g.strokeText(s, cx, y); } g.fillStyle = col || C.ink; g.fillText(s, cx, y); }
    cx += ws[i];
  });
  const top = parts.some(([s]) => isF(s)) ? size * .95 : size * .8;
  noteText(g, id, parts.map(p => isF(p[0]) ? p[0].replace(/F\{(.*?)\}\{(.*?)\}/, '$1⁄$2') : p[0]).join(''), lx, y - top, lx + tw, y + size * .3);
  g.restore(); return tw;
}
function mathLine(g, id, expr, x, y, size, col = C.ink, t = 1, t0 = 0) {   // a printed formula (OldStd) that pops in at t0
  const k = popIn(t, t0, .22); if (k <= 0) return;
  g.save(); g.translate(x, y); g.scale(k, k); g.font = `${size}px OldStdB`; const nodes = mParse(expr), w = mWidth(g, nodes, size, 'OldStdB');
  g.fillStyle = col; g.textBaseline = 'alphabetic'; mDraw(g, nodes, -w / 2, 0, size, 'OldStdB');
  noteText(g, id, mPlain(expr), -w / 2, -size * .9, w / 2, size * .45); g.restore();
}
function pill(g, id, text, x, y, size = 44, col = C.ink) {
  g.save(); g.font = `${size}px Lilita`; g.letterSpacing = '4px'; const w = g.measureText(text).width + size * 1.4, h = size * 1.5;
  g.fillStyle = col; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill();
  g.fillStyle = '#FBF3DF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x + 2, y + size * .06); g.letterSpacing = '0px';
  noteText(g, id, text, x - w / 2 + 10, y - h / 2, x + w / 2 - 10, y + h / 2); g.restore();
}
function card(g, P, x, y, rot, t, t0, o = {}) {
  const u = t - t0; if (u < 0) return;
  const d = o.d || .22, a = clamp(u / d, 0, 1), h = 1 - EASE.i(a), k = (o.k || 1) * (1 + (a >= 1 ? wob(u, d, .05, 6, 10) : 0));
  drawCard(g, P, { c: [x, y - (o.dy ?? 200) * h], rot: rot + (o.rr ?? -10) * h, h, k });
}
function onCard(g, x, y, rot, t, t0, fn) {   // print on a card that was slapped down at t0 (follows its fall)
  if (t < t0) return; const a = clamp((t - t0) / .22, 0, 1), h = 1 - EASE.i(a);
  g.save(); g.translate(x, y - 200 * h); g.rotate((rot - 10 * h) * D2R); fn(); g.restore();
}
function stampFrame(g, x, y, rot, t, t0, size, col, label, drawIn) {   // a rubber stamp: falls, prints, stays
  const u = t - t0; if (u < -0.3) return;
  if (u < 0) { const k = 1 + (-u / .3) * .5; g.save(); g.translate(x, y - 300 * (-u / .3)); g.rotate(rot * D2R); g.scale(k * size / 90, k * size / 90);
    g.shadowColor = 'rgba(30,20,10,.4)'; g.shadowBlur = 30; g.shadowOffsetX = 30; g.shadowOffsetY = 40; g.fillStyle = '#7A4E2C'; g.fillRect(-60, -230, 120, 150);
    g.beginPath(); g.ellipse(0, -250, 90, 40, 0, 0, Math.PI * 2); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#3A2A20'; g.fillRect(-260, -80, 520, 80); g.restore(); return; }
  const a = clamp(u / .08, 0, 1);
  g.save(); g.translate(x, y); g.rotate(rot * D2R); g.globalAlpha *= .9 * a; g.strokeStyle = col; g.fillStyle = col;
  const { w, hh } = drawIn(g, true);
  g.lineWidth = size * .11; g.beginPath(); g.roundRect(-w / 2, -hh / 2, w, hh, size * .2); g.stroke(); g.lineWidth = size * .035; g.beginPath(); g.roundRect(-w / 2 + size * .16, -hh / 2 + size * .16, w - size * .32, hh - size * .32, size * .11); g.stroke();
  drawIn(g, false); noteText(g, 'stamp-' + label, label, -w / 2 + 20, -hh / 2 + 16, w / 2 - 20, hh / 2 - 16); g.restore();
}
function stampWord(g, x, y, rot, t, t0, word, size, col = '#B8392C') {
  stampFrame(g, x, y, rot, t, t0, size, col, word, (g, measure) => {
    g.font = `${size}px Lilita`; g.letterSpacing = '6px'; const w = g.measureText(word).width + size * .9, hh = size * 1.55;
    if (!measure) { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, size * .04, size * .07); } g.letterSpacing = '0px'; return { w, hh };
  });
}
function stampMath(g, x, y, rot, t, t0, expr, size, col = '#B8392C') {
  stampFrame(g, x, y, rot, t, t0, size, col, mPlain(expr), (g, measure) => {
    const nodes = mParse(expr), w0 = mWidth(g, nodes, size, 'OldStdB'), w = w0 + size * 1.0, hh = size * 2.0;
    if (!measure) { g.textBaseline = 'alphabetic'; mDraw(g, nodes, -w0 / 2, size * .3, size, 'OldStdB'); } return { w, hh };
  });
}
function fade(t, t1, d = .45) { return clamp(1 - (t - t1) / d, 0, 1); }

function tile(g, id, txt, x, y, o = {}) {   // a paper number card; o: col, k (scale), rot, flip (0..1 squash), glow, w
  const k = o.k ?? 1; if (k <= 0) return; const w = (o.w || 150), h = 180, col = o.col || C.ink;
  g.save(); g.translate(x, y); g.rotate((o.rot || 0) * D2R); g.scale(k * (o.flip ?? 1), k);
  g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 10 + (o.lift || 0) * 30; g.shadowOffsetX = 6 + (o.lift || 0) * 20; g.shadowOffsetY = 9 + (o.lift || 0) * 30;
  g.fillStyle = o.bg || '#FBF3DF'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 16); g.fill(); g.shadowColor = 'transparent';
  if (o.glow) { g.save(); g.globalAlpha = o.glow; g.strokeStyle = o.glowCol || YEL; g.lineWidth = 16; g.beginPath(); g.roundRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12, 20); g.stroke(); g.restore(); }
  g.lineWidth = 5; g.strokeStyle = C.ink; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 16); g.stroke();
  g.font = '124px Lilita'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  if (col !== C.ink) { g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = C.ink; g.strokeText(txt, 0, 46); }
  g.fillStyle = col; g.fillText(txt, 0, 46);
  noteText(g, id, txt, -w / 2 + 8, -h / 2 + 10, w / 2 - 8, h / 2 - 10); TXT[TXT.length - 1].pass = true;
  g.restore();
}

// ---------------------------------------------------------------- small helpers
function popRich(g, id, parts, x, y, size, t, t0) { const k = popIn(t, t0, .22); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); rich(g, id, parts, 0, 0, size); g.restore(); }
function stopwatch(g, x, y, r, secs, label) {
  g.save(); g.translate(x, y);
  g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 10; g.shadowOffsetX = 6; g.shadowOffsetY = 9;
  g.fillStyle = '#5E5A55'; g.fillRect(-r * .16, -r * 1.28, r * .32, r * .22); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#FBF3DF'; g.fill(); g.shadowColor = 'transparent';
  g.lineWidth = r * .1; g.strokeStyle = C.ink; g.stroke(); g.fillStyle = C.ink; g.fillRect(-r * .2, -r * 1.36, r * .4, r * .12);
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2; g.lineWidth = r * .045; g.beginPath(); g.moveTo(Math.cos(a) * r * .72, Math.sin(a) * r * .72); g.lineTo(Math.cos(a) * r * .86, Math.sin(a) * r * .86); g.stroke(); }
  const s = Math.min(secs, 2); g.fillStyle = 'rgba(200,70,58,.25)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * .68, -Math.PI / 2, -Math.PI / 2 + s / 10 * Math.PI * 2); g.closePath(); g.fill();
  const a = -Math.PI / 2 + secs / 10 * Math.PI * 2; g.strokeStyle = RED; g.lineWidth = r * .07; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * .74, Math.sin(a) * r * .74); g.stroke();
  g.fillStyle = C.ink; g.beginPath(); g.arc(0, 0, r * .09, 0, 7); g.fill();
  if (label) { g.font = `${r * .5}px Lilita`; g.textAlign = 'center'; g.fillStyle = RED; g.fillText(label, 0, r * 1.62); noteText(g, 'sw-' + label, label, -r, r * 1.2, r, r * 1.7); TXT[TXT.length - 1].pass = true; }
  g.restore();
}
const tw = s => 80 + 70 * s.length;   // card width for a number string

function nameTag(g, id, text, x, y, col) {
  g.save(); g.font = '40px Lilita'; const w = g.measureText(text).width + 36; g.translate(x, y);
  g.fillStyle = col; g.beginPath(); g.roundRect(-w / 2, -26, w, 52, 26); g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke();
  g.fillStyle = '#FBF3DF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 3);
  noteText(g, 'tag-' + id, text, -w / 2, -26, w / 2, 26); TXT[TXT.length - 1].pass = true; g.restore();
}

function bubble(g, id, x, y, w, h, parts, size, tail) {
  g.save(); g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 8; g.shadowOffsetX = 4; g.shadowOffsetY = 6; g.fillStyle = '#FBF8F0';
  g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 28); g.moveTo(x + tail[0], y + h / 2 - 2); g.lineTo(x + tail[1], y + h / 2 + 46); g.lineTo(x + tail[0] + 50, y + h / 2 - 2); g.fill();
  g.shadowColor = 'transparent'; g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke(); g.restore();
  rich(g, id, parts, x, y + size * .36, size);
}

// ---------------------------------------------------------------- hook (frame 1 = thumbnail)
function hookCard(g, t) {
  drawCard(g, PAT.hook, { c: P.hook, rot: -1.2, h: 0 });
  g.save(); g.translate(...P.hook); g.rotate(-1.2 * D2R);
  pill(g, 'h-pill', 'TRIK 2 DETIK', 0, -285, 44, RED);
  const k = 1 + .05 * Math.sin(Math.max(0, t) * 7) * Math.exp(-Math.max(0, t) * .6);
  g.save(); g.translate(0, -60); g.scale(k, k); rich(g, 'h-1', [['47', YEL], [' × ', C.ink], ['53', COLB], [' = ', C.ink], ['?', RED]], 0, 15, 140); g.restore();
  rich(g, 'h-2', [['tanpa kalkulator', C.ink]], 0, 105, 60);
  rich(g, 'h-3', [['bisa dalam ', C.ink], ['2 detik?', RED]], 0, 215, 66);
  g.restore();
  if (t < T.toBudi + 1) stopwatch(g, 300, 2235, 125, t % 2.6, null);
}

// ---------------------------------------------------------------- Budi does it the long way, Ani has a better idea
const LONG = [['    47', 'l1'], ['× 53', 'l1'], ['   141', 'l2'], ['235', 'l3'], ['  ????', 'l4']];
function budiScene(g, t, cam) {
  const [cx, cy] = P.budi, ky = cy + 80, S = .7, m = S / .5, bx = cx - 300, ax = cx + 320, won = t > T.win, slow = t > T.slow && !won && t < T.toR1 + 1;
  drawLayer(g, cam, q => {
    drawPuppet(q, 'bud', stand('bud', bx, ky, won ? { s: S, head: 'wow', hL: [bx - 110 * m, ky - 120 * m], hR: [bx + 110 * m, ky - 120 * m], bL: -1, bR: 1 }
      : slow ? { s: S, head: 'shout', hL: [bx - 100 * m, ky - 70 * m], hR: [bx + 100 * m, ky - 70 * m], bL: -1, bR: 1 } : { s: S, head: 'worried', hR: [bx + 90 * m, ky + 150 * m], hL: [bx - 80 * m, ky + 170 * m] }));
    drawPuppet(q, 'ani', stand('ani', ax, ky, won ? { s: S, head: 'wow', hL: [ax - 110 * m, ky - 120 * m], hR: [ax + 110 * m, ky - 120 * m], bL: -1, bR: 1 }
      : t > T.ani && t < T.toR1 + 1 ? { s: S, head: 'n', hL: [ax - 95 * m, ky - 140 * m], bL: -1 } : { s: S, head: 'n' }));
  });
  if (t < T.ani) { nameTag(g, 'budi', 'Budi', bx, ky - 290, COLB); nameTag(g, 'ani', 'Ani', ax, ky - 290, COLA); }
  // the long multiplication on scrap paper
  const px = cx - 20, py = cy - 440;
  if (t > T.toBudi + .3 && !won) { const k = popIn(t, T.toBudi + .3, .25); g.save(); g.translate(px, py); g.rotate(2 * D2R); g.scale(k, k);
    g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 12; g.shadowOffsetX = 6; g.shadowOffsetY = 9; g.fillStyle = '#FBF8F0'; g.fillRect(-220, -200, 440, 400); g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(95,147,166,.45)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-210, -95 + i * 64); g.lineTo(210, -95 + i * 64); g.stroke(); }
    rich(g, 'b-head', [['cara biasa', '#7B6A57']], 0, -145, 44);
    g.strokeStyle = PEN; g.lineWidth = 3; if (t > T.l1) { g.beginPath(); g.moveTo(-90, 8); g.lineTo(110, 8); g.stroke(); } if (t > T.l3) { g.beginPath(); g.moveTo(-90, 136); g.lineTo(110, 136); g.stroke(); }
    LONG.forEach(([s, key], i) => { if (t < T[key]) return; const u = clamp((t - T[key]) / .4, 0, 1), y = -105 + i * 64 + 44 - (i > 1 ? 0 : 0);
      g.save(); g.beginPath(); g.rect(-200, y - 48, 400 * u, 60); g.clip(); g.font = 'italic 50px OldStdIt'; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.fillStyle = PEN; g.fillText(s.trim(), i === 3 ? 72 : 100, y); g.restore();
      noteText(g, 'b-l' + i, s.trim(), 100 - 30 * s.trim().length, y - 38, 100, y + 4); });
    g.restore(); }
  const secs = t > T.toBack ? clamp(t - T.win + 2, 0, 2) : clamp(t - T.toBudi - .3, 0, 9) * 3.6;
  const vis = t < T.cta - .4 || t > T.out;
  if (vis) stopwatch(g, cx + 380, cy - 560, 76, secs, won ? '2 dtk' : t > T.slow && t < T.toBack ? '30 dtk' : null);
  if (slow && t < T.ani) stampWord(g, cx + 20, cy - 60, -5, t, T.slow, 'KELAMAAN!', 60);
  if (t > T.ani && t < T.toR1 + 1) { const k = popIn(t, T.ani, .25); g.save(); g.translate(cx + 110, cy - 170); g.scale(k, k); bubble(g, 'b-ani', 0, 0, 600, 120, [['lihat angka ', C.ink], ['tengahnya!', RED]], 50, [150, 220]); g.restore(); }
  if (won && vis) mathSlip(g, 'b-win', '47 × 53 = 2491', cx - 20, cy - 430, -2, t, T.win, { size: 70, dy: 60, check: true, bg: '#E3F0DC' });
}

// ---------------------------------------------------------------- the middle number: number line, square, subtract
const SYp = (Y, sy) => Y - 960 + sy;
function flipTile(g, id, a, b, x, y, t, tA, tF, colA, colB) {
  if (t < tA - .1) return; const f = clamp((t - tF + .12) / .24, 0, 1), txt = f > .5 ? b : a, w = lerp(tw(a), tw(b), EASE.io(f));
  tile(g, id, txt, x, y, { w, col: f > .5 ? colB : colA, flip: Math.max(.04, Math.abs(Math.cos(Math.PI * f))), k: popIn(t, tA, .22) });
}
function midRow(g, id, t, [x, Y], o) {
  if (t < o.head - .3) return;
  const sy = s => SYp(Y, s);
  mathSlip(g, id + '-h', o.q + ' = ?', x, sy(290), -1.5, t, o.head, { size: 64, dy: 60 });
  if (t < o.line) return;
  // number line: lo ← mid → hi
  const u = clamp((t - o.line) / .4, 0, 1), px = n => x + (n - o.mid) * o.ppu, ly = sy(520);
  g.save(); g.globalAlpha = u; g.strokeStyle = C.ink; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(px(o.lo) - 90, ly); g.lineTo(px(o.hi) + 90, ly); g.stroke();
  for (const n of [o.lo, o.mid, o.hi]) { g.beginPath(); g.moveTo(px(n), ly - 18); g.lineTo(px(n), ly + 18); g.stroke(); } g.restore();
  popRich(g, id + '-lo', [['' + o.lo, COLB]], px(o.lo), sy(615), 76, t, o.line);
  popRich(g, id + '-hi', [['' + o.hi, COLB]], px(o.hi), sy(615), 76, t, o.line + .2);
  if (t > o.mid_t) { const k = popIn(t, o.mid_t, .3); g.save(); g.translate(px(o.mid), ly); g.scale(k, k); g.fillStyle = 'rgba(200,70,58,.15)'; g.beginPath(); g.arc(0, 62, 82, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = RED; g.stroke(); g.restore();
    popRich(g, id + '-mid', [['' + o.mid, RED]], px(o.mid), sy(615), 84, t, o.mid_t); }
  else if (t > o.line + .4) { g.save(); g.globalAlpha = .45; rich(g, id + '-mid0', [['' + o.mid, C.ink]], px(o.mid), sy(615), 70); g.restore(); }
  if (t > o.arr) for (const [a, b, s] of [[o.mid, o.lo, 'l'], [o.mid, o.hi, 'r']]) { const v = clamp((t - o.arr - (s === 'r' ? .25 : 0)) / .35, 0, 1); if (v <= 0) continue;
    const x0 = px(a), x1 = lerp(px(a), px(b), v), ay = sy(450); g.save(); g.strokeStyle = GRN; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, ay); g.quadraticCurveTo((x0 + x1) / 2, ay - 40, x1, ay); g.stroke();
    if (v >= 1) { const dir = Math.sign(x1 - x0); g.beginPath(); g.moveTo(x1, ay); g.lineTo(x1 - dir * 18, ay - 14); g.moveTo(x1, ay); g.lineTo(x1 - dir * 20, ay + 8); g.stroke(); } g.restore();
    if (v >= 1) rich(g, id + '-d' + s, [['' + o.d, GRN]], (x0 + x1) / 2, ay - 38, 54); }
  if (o.syarat && t > o.syarat) popRich(g, id + '-sy', [['syarat: ', '#7B6A57'], ['jaraknya sama', GRN]], x, sy(715), 44, t, o.syarat);
  // square the middle, square the distance, subtract
  const ty = sy(850);
  flipTile(g, id + '-A', o.mid + '²', '' + o.mid * o.mid, x - 190, ty, t, o.tA, o.fA, C.ink, YEL);
  flipTile(g, id + '-B', o.d + '²', '' + o.d * o.d, x + 250, ty, t, o.tB, o.fB, C.ink, COLB);
  if (t > o.minus) popRich(g, id + '-m', [['−', C.ink]], x + 85, ty + 24, 100, t, o.minus);
  if (t > o.res) stampWord(g, x, sy(1050), -3, t, o.res, '= ' + o.ans, 70, GRN);
  if (o.save && t > o.save) { const k = popIn(t, o.save, .3); g.save(); g.translate(x + 290, sy(1040)); g.rotate(6 * D2R); g.scale(k * .8, k * .8);
    g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 10; g.shadowOffsetX = 5; g.shadowOffsetY = 8; g.fillStyle = '#FBF3DF'; g.beginPath(); g.roundRect(-78, -82, 156, 164, 18); g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); g.fillStyle = RED; g.beginPath(); g.moveTo(-26, -58); g.lineTo(26, -58); g.lineTo(26, 18); g.lineTo(0, -2); g.lineTo(-26, 18); g.closePath(); g.fill(); g.lineWidth = 4; g.stroke();
    g.font = '34px Lilita'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = C.ink; g.fillText('SIMPAN', 0, 62); noteText(g, id + '-save', 'SIMPAN', -60, 34, 60, 70); g.restore(); }
}

// ---------------------------------------------------------------- the trap: forgetting to square the distance
function trapScene(g, t) {
  const [x, Y] = P.trap, sy = s => SYp(Y, s); if (t < T.toTrap || t > T.toWhy + 1.1) return;
  pill(g, 't-pill', 'HATI-HATI!', x, sy(290), 46, RED);
  popRich(g, 't-0', [['jaraknya harus ', C.ink], ['dikuadratkan', RED]], x, sy(395), 52, t, T.toTrap + .5);
  if (t > T.tp1) mathSlip(g, 't-1', '2500 − 3 = 2497', x, sy(530), -1.5, t, T.tp1, { size: 66, dy: 60, bg: '#FBE3DC' });
  if (t > T.wrong) stampWord(g, x, sy(675), -6, t, T.wrong, 'SALAH!', 68);
  if (t > T.tp2) mathSlip(g, 't-2', '3^{2} = 9', x, sy(850), 1.5, t, T.tp2, { size: 62, dy: 60, bg: '#E3F0DC' });
  if (t > T.tp3) mathSlip(g, 't-3', '2500 − 9 = 2491', x, sy(1020), -1, t, T.tp3, { size: 62, dy: 60, check: true, bg: '#E3F0DC' });
}

// ---------------------------------------------------------------- why: 53 × 47 → 50 × 50 minus a 3 × 3 corner
function gridRect(g, x, y, w, h, fill, u) {
  g.save(); g.fillStyle = fill; g.fillRect(x, y, w, h); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.strokeStyle = 'rgba(43,34,25,.10)'; g.lineWidth = 1; for (let i = u; i < w; i += u) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i, y + h); g.stroke(); } for (let i = u; i < h; i += u) { g.beginPath(); g.moveTo(x, y + i); g.lineTo(x + w, y + i); g.stroke(); }
  g.restore(); g.save(); g.lineWidth = 5; g.strokeStyle = C.ink; g.strokeRect(x, y, w, h); g.restore();
}
function whyCard(g, t) {
  const [x, y] = P.why; card(g, PAT.why, x, y, 1, t, T.toWhy + .4);
  onCard(g, x, y, 1, t, T.toWhy + .4, () => {
    pill(g, 'w-pill', 'KENAPA BISA?', 0, -430, 44);
    if (t < T.rect) return;
    const U = 9, X0 = -240, Y0 = -290, A = 50 * U, D = 3 * U, H = 47 * U;   // 450, 27, 423
    const k = popIn(t, T.rect, .3); g.save(); g.scale(k, k);
    const e = 18 * EASE.io(clamp((t - T.cut) / .5, 0, 1)) * (1 - EASE.io(clamp((t - T.join - .4) / .4, 0, 1)));
    const mv = EASE.io(clamp((t - T.move) / 1.3, 0, 1));
    gridRect(g, X0, Y0, A, H, '#F6E7B0', U);
    { const c0 = [X0 + A + e + D / 2, Y0 + H / 2], c1 = [X0 + H / 2, Y0 + H + e + D / 2], cx = lerp(c0[0], c1[0], mv), cy = lerp(c0[1], c1[1], mv) - Math.sin(Math.PI * mv) * 120;
      g.save(); g.translate(cx, cy); g.rotate(mv * Math.PI / 2); gridRect(g, -D / 2, -H / 2, D, H, t > T.cut ? '#CFE3F5' : '#F6E7B0', U); g.restore(); }
    if (t > T.corner) { const p = .5 + .5 * Math.sin((t - T.corner) * 8); g.save(); g.fillStyle = `rgba(200,70,58,${.2 + .35 * p})`; g.fillRect(X0 + H, Y0 + H, D, D); g.strokeStyle = RED; g.lineWidth = 5; g.setLineDash([8, 6]); g.strokeRect(X0 + H, Y0 + H, D, D); g.restore(); }
    if (t < T.move) { const a = clamp((t - T.rect - .3) / .3, 0, 1); g.save(); g.globalAlpha = a;
      rich(g, 'w-53', [['53', C.ink]], X0 + (A + D) / 2, Y0 - 20, 48); rich(g, 'w-47', [['47', C.ink]], X0 - 48, Y0 + H / 2 + 16, 48);
      if (t > T.cut) rich(g, 'w-3', [['3', COLB]], X0 + A + e + D / 2, Y0 - 20, 48); g.restore(); }
    if (t > T.join) { const a = clamp((t - T.join) / .3, 0, 1); g.save(); g.globalAlpha = a; g.strokeStyle = RED; g.lineWidth = 6; g.setLineDash([16, 10]); g.strokeRect(X0 - 8, Y0 - 8, A + 16, A + 16); g.restore();
      rich(g, 'w-50t', [['50', RED]], X0 + A / 2, Y0 - 22, 50); rich(g, 'w-50l', [['50', RED]], X0 - 50, Y0 + A / 2 + 16, 50); }
    if (t > T.corner + .3) popRich(g, 'w-c', [['3 × 3', RED]], X0 + A + 75, Y0 + A - 2, 40, t, T.corner + .3);
    g.restore();
    if (t > T.wres) popRich(g, 'w-r', [['50² − 3² = ', C.ink], ['2491', GRN]], 0, 300, 62, t, T.wres);
  });
}

// ---------------------------------------------------------------- challenge and CTA
function bonusCard(g, t) {
  const [x, y] = P.bonus; card(g, PAT.bonus, x, y, -1.5, t, T.bonus - .2);
  onCard(g, x, y, -1.5, t, T.bonus - .2, () => {
    pill(g, 'b-pill', 'TANTANGAN', 0, -300, 44, RED);
    rich(g, 'b-1', [['38', YEL], [' × ', C.ink], ['42', COLB], [' = ', C.ink], ['?', RED]], 0, -60, 140);
    stopwatch(g, -280, 95, 58, ((t - T.bonus) % 2.6), null);
    rich(g, 'b-2', [['maksimal ', C.ink], ['2 detik', RED]], 70, 105, 58);
    const k = t > T.comment ? 1 + .06 * Math.exp(-(t - T.comment) * 4) * Math.sin((t - T.comment) * 18) : 1;
    g.save(); g.translate(0, 235); g.scale(k, k); rich(g, 'b-3', [['tulis ', C.ink], ['angkanya saja', RED], [' di komentar ↓', C.ink]], 0, 0, 50); g.restore();
  });
}
function ctaCard(g, t) {
  const [x, y] = P.cta; card(g, PAT.cta, x, y, 1.2, t, T.cta);
  onCard(g, x, y, 1.2, t, T.cta, () => {
    pill(g, 'c-pill', 'FOLLOW', 0, -200, 44, '#2D5F8A');
    rich(g, 'c-1', [['Follow', RED]], 0, -70, 96);
    rich(g, 'c-2', [['untuk trik hitung cepat', C.ink]], 0, 40, 56);
    rich(g, 'c-3', [['lainnya!', C.ink]], 0, 130, 56);
  });
}
const CAP_BOTTOM = 1480, WM_Y = 1530;
function watermark(g, t) {
  const a = clamp((t - T.pull0 + .3) / .6, 0, 1); if (a <= 0) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .4 * a; g.font = '40px Lilita'; g.letterSpacing = '10px'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#FBF3DF'; g.strokeText('HAWREIREI', W / 2 + 5, WM_Y); g.fillStyle = C.ink; g.fillText('HAWREIREI', W / 2 + 5, WM_Y);
  g.letterSpacing = '0px'; noteText(g, 'wm', 'HAWREIREI', W / 2 - 180, WM_Y - 24, W / 2 + 190, WM_Y + 24); TXT[TXT.length - 1].pass = true; g.restore();
}


// ---------------------------------------------------------------- the host walks with the camera (screen x ~95, same screen size at every zoom)
const hostAtPlace = k => { const [cx, cy, z] = k === 'home' ? [540, 2000, 1] : CAMP[k]; return [cx - 445 / z, cy + 330 / z, .72 * .85 / z]; };
const HOME = [870, 2330, 1];
const HOSTK = [[0, ...HOME], [T.toBudi, ...HOME], [T.toBudi + .9, ...hostAtPlace('budi')],
  [T.toR1, ...hostAtPlace('budi')], [T.toR1 + .9, ...hostAtPlace('r1')], [T.toR2, ...hostAtPlace('r1')], [T.toR2 + .9, ...hostAtPlace('r2')],
  [T.toTrap, ...hostAtPlace('r2')], [T.toTrap + .8, ...hostAtPlace('trap')], [T.toWhy, ...hostAtPlace('trap')], [T.toWhy + 1.0, ...hostAtPlace('why')],
  [T.toBack, ...hostAtPlace('why')], [T.toBack + 1.0, ...hostAtPlace('budi')], [T.toBonus, ...hostAtPlace('budi')], [T.toBonus + 1.0, ...hostAtPlace('bonus')],
  [T.cta - .5, ...hostAtPlace('bonus')], [T.cta + .4, ...hostAtPlace('cta')], [DUR, ...hostAtPlace('cta')]];
function hostAt(t) {
  let i = 1; while (i < HOSTK.length - 1 && t > HOSTK[i][0]) i++;
  const a = HOSTK[i - 1], b = HOSTK[i], u = EASE.io(clamp((t - a[0]) / (b[0] - a[0]), 0, 1)), k = lerp(a[3], b[3], u);
  return [lerp(a[1], b[1], u), lerp(a[2], b[2], u) - (u > 0 && u < 1 && (a[1] !== b[1] || a[2] !== b[2]) ? Math.sin(Math.PI * u) * 260 * k : 0), k];
}
function hostPoseName(t) {
  if (t < 2.4) return 'think';
  if (t < T.pull0) return 'pointyou';
  if (t < T.slow) return 'confused';                      // the long way
  if (t < T.ani) return 'wrong';                          // "Lama sekali!"
  if (t < T.toR1) return 'idea';                          // Ani's hint
  if (t < T.tA) return 'pointer';                         // the middle number
  if (t < T.res) return 'present';
  if (t < T.toR2) return 'thumbs';
  if (t < T.toTrap) return 'clap';
  if (t < T.wrong) return 'think';                        // "Tapi hati-hati"
  if (t < T.toWhy) return 'wrong';
  if (t < T.rect) return 'think';                         // "Kenapa bisa?"
  if (t < T.toBack) return 'pointer';
  if (t < T.toBonus) return 'cheer';                      // Budi does it
  if (t < T.comment) return 'pointyou';
  if (t < T.out) return 'present';
  return 'wave';
}

// ---------------------------------------------------------------- frame
function renderFilm(t) {
  TXT = [];
  const g = MAIN, tq = twos(t), cam = camAt(t), v = viewOf(cam);
  g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'transparent'; g.globalAlpha = 1;
  g.fillStyle = tablePat; g.fillRect(0, 0, W, H);
  applyCam(g, cam);
  drawSheet(g, v);
  if (near(v, 'hook')) hookCard(g, tq);
  if (near(v, 'budi')) budiScene(g, tq, cam);
  if (near(v, 'r1')) midRow(g, 'r1', tq, P.r1, { q: '47 × 53', lo: 47, mid: 50, hi: 53, d: 3, ppu: 110, ans: 2491, head: T.head, line: T.line, arr: T.arrows, mid_t: T.mid, syarat: T.syarat, tA: T.tA, tB: T.tB, fA: T.fA, fB: T.fB, minus: T.minus, res: T.res, save: T.save });
  if (near(v, 'r2')) midRow(g, 'r2', tq, P.r2, { q: '98 × 102', lo: 98, mid: 100, hi: 102, d: 2, ppu: 165, ans: 9996, head: T.r2head, line: T.r2line, arr: T.r2arr, mid_t: T.r2mid, tA: T.r2tiles, tB: T.r2tiles + .3, fA: T.r2tiles + .7, fB: T.r2tiles + 1.0, minus: T.r2tiles + 1.2, res: T.r2res });
  if (near(v, 'trap')) trapScene(g, tq);
  if (near(v, 'why')) whyCard(g, tq);
  if (near(v, 'bonus')) bonusCard(g, tq);
  if (near(v, 'cta')) ctaCard(g, tq);
  drawHost(g, t);
  g.setTransform(1, 0, 0, 1, 0, 0);
  vignette(g, .14);
  watermark(g, t);
  caption(t);
}
const SPR = {}; let VOENV = [];
const BODY_H = 380, SHEET_BODY = { a: 361, b: 510 };
const POSE = { neutral: ['a', 0], palms: ['a', 1], cheer: ['a', 2], cheeks: ['a', 3], armsup: ['a', 4], present: ['a', 5],
  think: ['b', 1], idea: ['b', 2], pointyou: ['b', 3], confused: ['b', 4], wrong: ['b', 5], thumbs: ['b', 6], write: ['b', 7], wave: ['b', 14],
  walkA: ['b', 15], walkB: ['b', 16], shrug: ['b', 17], clap: ['b', 18], pointer: ['b', 21], crossed: ['b', 24] };
function drawHost(g, t) {
  const [x, fy, kk] = hostAt(t), name = hostPoseName(t), [sh, i] = POSE[name], im = SPR[sh + i]; if (!im) return;
  let t0 = t; for (let k = 0; k < 40; k++) { if (hostPoseName(t0 - .05) !== name) break; t0 -= .05; }
  const pop = 1 + .12 * Math.exp(-(t - t0) * 9) * Math.cos((t - t0) * 26);
  const fi = Math.floor((t - VO_OFF) * 24), talk = !VOENV.length || fi < 0 || fi >= VOENV.length ? 0 : VOENV[fi];
  const k = BODY_H * kk / SHEET_BODY[sh], w = im.width * k, h = im.height * k, breathe = 1 + .012 * Math.sin(t * 3.1) + .03 * talk;
  g.save(); g.translate(x, fy); g.scale(pop, pop * breathe);
  g.shadowColor = 'rgba(30,18,6,.4)'; g.shadowBlur = 16; g.shadowOffsetX = 10 * kk; g.shadowOffsetY = 12 * kk;
  g.drawImage(im, -w / 2, -h, w, h);
  { const M = g.getTransform(), p = [[-w * .4, -h * .96], [w * .4, 0]].map(([a, b]) => [M.a * a + M.c * b + M.e, M.b * a + M.d * b + M.f]); window.__HB = { x0: p[0][0], y0: p[0][1], x1: p[1][0], y1: p[1][1] }; }
  g.restore();
}

const CAP_MAXW = 716;
function caption(t) {
  const i = CAPS.findIndex(([a, b]) => t >= a && t < b); if (i < 0 || t < T.pull0 || CAPS[i][0] < T.pull0 - .05) return;   // the hook card is the opening caption
  const [a, b, tx] = CAPS[i], g = MAIN, size = 56, fam = 'Fell';
  const wOf = s => mWidth(g, mParse(s), size, fam);
  let lines = [tx];
  if (wOf(tx) > CAP_MAXW) { const ws = tx.split(' '); let best = null; for (let k = 1; k < ws.length; k++) { const A = ws.slice(0, k).join(' '), B = ws.slice(k).join(' '), m = Math.max(wOf(A), wOf(B)); if (!best || m < best.m) best = { m, L: [A, B] }; } lines = best.L; }   // safe space: box ≤ 800 wide (x 140–940)
  const u = EASE.o(clamp((t - a) / 0.14, 0, 1)), v = clamp((b - t) / 0.1, 0, 1);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const lh = 74, w = Math.max(...lines.map(wOf)) + 84, h = lines.length * lh + 50, x = W / 2 - w / 2, y = CAP_BOTTOM - h + (1 - u) * 18 + (1 - v) * 10;
  g.globalAlpha = Math.min(u, v);
  g.shadowColor = 'rgba(30,20,10,.38)'; g.shadowBlur = 12; g.shadowOffsetX = 5; g.shadowOffsetY = 8;
  g.fillStyle = C.caption; g.fillRect(x, y, w, h); g.shadowColor = 'transparent';
  g.strokeStyle = C.ink; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, w - 4, h - 4);
  g.fillStyle = C.ink; g.textBaseline = 'alphabetic';
  lines.forEach((l, k) => mDraw(g, mParse(l), W / 2 - wOf(l) / 2, y + 26 + lh * (k + 0.74), size, fam));
  noteText(g, 'cap' + i, mPlain(tx), x + 30, y + 10, x + w - 30, y + h - 10);
  g.restore();
}
window.TEXTS = t => { renderFilm(t); return TXT.filter(x => x.x1 > 0 && x.x0 < W && x.y1 > 0 && x.y0 < H).map(e => ({ id: e.id, text: e.text, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1, ...(e.pass ? { pass: true } : {}) })); };

function buildEvents() {
  const ev = [], E = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, pan: 0, ...o });
  [[0, 'intro'], [T.toBudi, 'go'], [T.toR1, 'run'], [T.toR2, 'meet'], [T.toTrap, 'tree'], [T.toWhy, 'answer'], [T.bonus, 'bonus'], [T.cta, 'cta'], [T.out, 'end']].forEach(([t, name]) => E(t, 'sec', { name }));
  E(0, 'room', { d: DUR }); if (ALIGN) E(VO_OFF, 'vo', { id: 'full' });
  const move = (t0, d = 1.0, pan = 0) => { E(t0, 'swish', { d, pan }); E(t0 + .1, 'hop', { pan }); };
  for (let i = 0; i < 4; i++) E(.4 + i * .5, 'tick', { pan: -.3 });
  move(T.toBudi, .9, .3); E(T.toBudi + .3, 'slapS'); [T.l1, T.l2, T.l3, T.l4].forEach(t0 => E(t0, 'scribble', { d: .4 })); for (let i = 0; i < 6; i++) E(T.toBudi + .5 + i * .5, 'tick', { pan: .4 });
  E(T.slow - .3, 'swish', { d: .3 }); E(T.slow, 'stamp'); E(T.ani, 'pop', { pan: .3 });
  const row = (head, line, arr, mid, tA, tB, fA, fB, minus, res) => { E(head, 'slapS'); E(line, 'swish', { d: .4 }); E(arr, 'tick', { pan: -.3 }); E(arr + .25, 'tick', { pan: .3 }); E(mid, 'pop'); E(mid + .05, 'chime');
    E(tA, 'pop', { pan: -.2 }); E(tB, 'pop', { pan: .2 }); E(fA - .1, 'swish', { d: .25, pan: -.2 }); E(fB - .1, 'swish', { d: .25, pan: .2 }); E(minus, 'slapS'); E(res - .3, 'swish', { d: .3 }); E(res, 'stamp'); E(res + .1, 'chime'); };
  move(T.toR1, .9, -.3); row(T.head, T.line, T.arrows, T.mid, T.tA, T.tB, T.fA, T.fB, T.minus, T.res); E(T.syarat, 'slapS'); E(T.save, 'pop', { pan: .3 });
  move(T.toR2, .9, 0); row(T.r2head, T.r2line, T.r2arr, T.r2mid, T.r2tiles, T.r2tiles + .3, T.r2tiles + .7, T.r2tiles + 1.0, T.r2tiles + 1.2, T.r2res);
  move(T.toTrap, .8, .3); E(T.tp1, 'slapS'); E(T.wrong - .3, 'swish', { d: .3 }); E(T.wrong, 'stamp'); E(T.tp2, 'slapS'); E(T.tp3, 'slapS'); E(T.tp3 + .1, 'chime');
  move(T.toWhy, 1.0, -.3); E(T.toWhy + .4, 'slap'); E(T.rect, 'pop'); E(T.cut, 'tick'); E(T.move, 'swish', { d: 1.3 }); E(T.move + 1.3, 'dep', { key: 'A', m: 7 }); E(T.join, 'slapS'); E(T.corner, 'pop'); E(T.wres, 'slapS'); E(T.wres + .1, 'chime');
  E(T.toBack, 'swish', { d: 1.0 }); E(T.toBack + .1, 'hop'); for (let i = 0; i < 3; i++) E(T.win - 2 + i * .7, 'tick', { pan: .4 }); E(T.win, 'slapS'); E(T.win + .05, 'chime');
  move(T.toBonus, 1.0, -.3); E(T.bonus, 'slap'); E(T.comment, 'pop');
  E(T.cta - .5, 'swish', { d: .8 }); E(T.cta - .4, 'hop', { pan: .3 }); E(T.cta + .2, 'slap');
  E(T.out, 'pageout', { d: 1.6 });
  return ev.sort((a, b) => a.t - b.t);
}

// ---------------------------------------------------------------- boot
async function boot() {
  await Promise.all([document.fonts.load('92px Lilita', 'TRIK 0123456789 ×→…²?!−'), document.fonts.load('40px Fell', 'Angka'), document.fonts.load('62px OldStdB', '0123456789±–×=°/−+…?'),
    document.fonts.load('62px OldStd', '0123456789'), document.fonts.load('italic 96px OldStdIt', '35 ×'), document.fonts.load('52px FellSC', 'A')]);
  paperTex = makePaper(W * MS, H * MS, 7);
  { const pc = canvas(1024, 1024), pg = pc.getContext('2d'); pg.drawImage(makePaper(1024, 1024, 11), 0, 0); PAT.paper = MAIN.createPattern(pc, 'repeat');
    const tb = canvas(1024, 1024), bg = tb.getContext('2d'); bg.fillStyle = C.table; bg.fillRect(0, 0, 1024, 1024); bg.globalCompositeOperation = 'overlay'; bg.globalAlpha = .7; bg.drawImage(makePaper(1024, 1024, 33), 0, 0);
    tablePat = MAIN.createPattern(tb, 'repeat'); }
  try { ALIGN = await fetch('vo/el/align.json').then(r => { if (!r.ok) throw 0; return r.json(); }); VOENV = await fetch('vo/el/env.json').then(r => r.json()); }
  catch (e) { ALIGN = null; VOENV = []; VO_OFF = 0; }
  buildCaps(); window.EV = buildEvents();
  buildPuppets(); LAYER = canvas(W, H);
  const load = async (key, src) => { const im = new Image(); im.src = src; await im.decode(); SPR[key] = im; };
  await Promise.all([...[0, 1, 2, 3, 4, 5].map(i => load('a' + i, `sprites/hw_${i}.png`)), ...Array.from({ length: 30 }, (_, i) => load('b' + (i + 1), `sprites30/p${String(i + 1).padStart(2, '0')}.png`))]);
  const plain = (w, h, seed, col) => bakeCard({ path: rectPath(w, h), bw: w, bh: h, col: '#FBF3DF', seed, dashed: false, rim: 9, print: g => { g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); } });
  PAT.hook = bakeCard({ path: rectPath(1000, 720), bw: 1000, bh: 720, col: '#FBF8F0', seed: 61, dashed: false, rim: 9, print: g => {
    g.strokeStyle = 'rgba(95,147,166,.45)'; g.lineWidth = 2; for (let y = -230; y < 340; y += 64) { g.beginPath(); g.moveTo(-480, y); g.lineTo(480, y); g.stroke(); }
    g.strokeStyle = 'rgba(200,70,58,.5)'; g.beginPath(); g.moveTo(-420, -340); g.lineTo(-420, 340); g.stroke(); } });
    PAT.why = plain(1000, 900, 64, 'rgba(43,34,25,.8)');
  PAT.why = plain(1000, 1000, 64, 'rgba(43,34,25,.8)');
  PAT.bonus = bakeCard({ path: rectPath(1000, 760), bw: 1000, bh: 760, col: '#FBF3DF', seed: 62, dashed: false, rim: 9, print: g => { g.strokeStyle = 'rgba(184,57,44,.8)'; g.lineWidth = 5; g.setLineDash([22, 12]); g.strokeRect(-480, -360, 960, 720); } });
  PAT.cta = plain(900, 620, 83, 'rgba(45,95,138,.8)');
  window.render = t => renderFilm(t);
  window.READY = true;
}
boot();
window.__ALLTXT = () => TXT.map(e => ({ id: e.id, text: e.text, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1 }));
window.__HOST = () => window.__HB;
window.__MOVING = t => { const a = camAt(t), b = camAt(t - .15); return Math.abs(a.f[0] - b.f[0]) + Math.abs(a.f[1] - b.f[1]) > 2 || Math.abs(a.z - b.z) > .005; };
