// HAWREIREI — Pecahan senilai (1): kenapa 1/2 = 4/8? 9:16, one continuous paper world (see hawreirei-style/STYLE.md).
// Story: Ani and Budi share two equal chocolate bars. Budi gets 1/2 (one big piece), Ani 4/8 (four small) — "not fair!".
// Stack Ani's four pieces on Budi's: the same amount. Meaning: same amount, cut differently. Why the numbers change: halve every piece,
// Budi's pieces and all the pieces both double → 1/2 = 2/4 = 4/8 (×2 top and bottom). Number line: one point, many names.
// Trap (motivated): Budi wants more chocolate — 'if ×2 is allowed, +1 is too?' 1/2 → 2/3; chocolate check shows 2/3 > 1/2. Callback: Budi laughs. Challenge 3/4 = ?/12 (= 9, pinned later).
// Safe space for Instagram Reels: all text inside x 60–1020, y 220–1560, and x ≤ 940 below y 1000.
const DUR = 97.0;
window.DUR = DUR;
const T = {   // voiced: beats = audio time (vo/el/align.json) + VO_OFF 0.3
  pull0: 4.85, toMeja: 4.95, budiGet: 9.26, aniGet: 12.42, protest: 15.8, stack: 22.3, same: 26.12,
  toCut: 26.6, def1: 27.21, def2: 29.89, bar: 33.13, cut1: 34.89, c1: 37.24, f2: 40.6, cut2: 43.56, c2: 44.68, f3: 47.27, why: 50.74,
  toLine: 55.5, d1: 57.32, d2: 58.5, d3: 59.7, name: 62.68, trap: 64.93, tslip: 69.0, tmove: 72.03, choc: 73.13, more: 74.79, wrong: 77.71, rule: 78.71,
  toBack: 81.1, happy: 81.8, toBonus: 85.3, bonus: 86.0, comment: 90.09, cta: 91.75, out: 94.7, end: 96.0,
};
let VO_OFF = 0.3;
const SAY = {
  v01: { s: [1], p: ['F{1}{2}, atau F{4}{8}.', 'Mana yang lebih banyak?'] },
  v02: { s: [1, 2], p: ['Ani dan Budi berbagi cokelat batang yang sama besar.', 'Budi dapat F{1}{2}: satu potong besar.', 'Ani dapat F{4}{8}: empat potong kecil.'] },
  v03: { s: [1], p: ['Budi protes.', 'Ani dapat 4 potong, aku cuma 1! Nggak adil!'] },
  v04: { s: [1], p: ['Coba kita tumpuk. Empat potong Ani…', 'pas menutup satu potong Budi. Sama banyak!'] },
  v05: { s: [1], p: ['Jadi, pecahan senilai artinya:', 'jumlahnya sama, cara memotongnya yang berbeda.'] },
  v06: { s: [1, 2, 3], p: ['Kenapa angkanya bisa berubah?', 'Kita belah setiap potongan jadi dua.', 'Potongan Budi jadi 2, seluruh cokelat jadi 4.', 'F{1}{2} sama dengan F{2}{4}.'] },
  v07: { s: [1], p: ['Belah dua lagi. Budi punya 4, seluruhnya 8.', 'F{4}{8}.'] },
  v08: { s: [1, 2], p: ['Lihat: setiap kali dibelah,', 'angka atas dan bawah sama-sama dikali 2.', 'Karena keduanya menghitung potongan yang sama.'] },
  v09: { s: [1, 2], p: ['Di garis bilangan, F{1}{2}, F{2}{4}, dan F{4}{8}', 'jatuh di titik yang sama.', 'Satu bilangan, banyak nama.'] },
  v10: { s: [1, 2], p: ['Budi punya ide: kalau dikali boleh,', 'ditambah juga boleh dong?', 'F{1}{2}, tambah 1 di atas dan bawah: F{2}{3}.'] },
  v11: { s: [1, 2], p: ['Ani mengecek pakai cokelat.', 'F{2}{3} ternyata lebih banyak dari F{1}{2}! Salah!', 'Yang boleh hanya dikali atau dibagi.'] },
  v12: { p: ['Budi tertawa. Dari awal, cokelatnya memang sama banyak.'] },
  v13: { s: [1, 2], p: ['Sekarang giliranmu.', 'F{3}{4} sama dengan berapa per 12?', 'Tulis angkanya saja di komentar!'] },
  v14: { p: ['Follow untuk matematika sehari-hari lainnya!'] },
};
const DRAFT = {
  v01: [.3, 3.6, [2.0]], v02: [4.0, 13.4, [7.2, 10.3]], v03: [13.8, 18.8, [14.9]], v04: [19.2, 24.8, [22.4]], v05: [25.2, 30.2, [27.6]],
  v06: [30.6, 43.0, [32.4, 35.6, 40.4]], v07: [43.4, 48.1, [46.8]], v08: [48.5, 56.8, [50.4, 53.6]], v09: [57.2, 64.6, [60.4, 62.6]],
  v10: [65.0, 72.6, [67.6, 69.6]], v11: [73.0, 80.6, [74.8, 78.8]], v12: [81.0, 85.0, []], v13: [85.4, 92.0, [86.6, 90.0]], v14: [92.4, 95.0, []],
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
const SHEET = { x0: -140, y0: -1000, x1: 2400, y1: 6000 };
const YEL = '#F2B632', COLA = '#E2A93B', COLB = '#4F86B5', COLC = '#5E9A5A', RED = '#C8463A', PEN = '#2D5F8A', GRN = '#2D7A3E';
const CHOC = '#7B4A2D', CHOC2 = '#9A6340';
const P = { hook: [540, 1600], meja: [1700, 1600], cut: [540, 3300], line: [540, 4800], bonus: [540, 150], cta: [1700, 150] };
const PAT = {};
const CAMP = { meja: [1700, 1540, 1.0], cut: [540, 3300, 1.0], line: [540, 4800, 1.0], bonus: [540, 190, .85], cta: [1700, 190, .85] };

// ---------------------------------------------------------------- camera
const CAM = [
  [0, 540, 2000, 1.0], [T.pull0, 540, 2000, 1.0], [T.toMeja + .9, ...CAMP.meja, 'io'], [T.toCut, ...CAMP.meja], [T.toCut + 1.0, ...CAMP.cut, 'io'],
  [T.toLine, ...CAMP.cut], [T.toLine + .9, ...CAMP.line, 'io'], [T.toBack, ...CAMP.line], [T.toBack + .7, 1350, 3200, .3, 'io'], [T.toBack + 1.4, ...CAMP.meja, 'io'],
  [T.toBonus, ...CAMP.meja], [T.toBonus + 1.0, ...CAMP.bonus, 'io'], [T.cta - .5, ...CAMP.bonus], [T.cta + .4, ...CAMP.cta, 'io'],
  [T.out, ...CAMP.cta], [T.end, 1130, 2300, .29, 'io'], [DUR, 1130, 2300, .285, 'lin'],
];
function camAt(t) {
  let i = 1; while (i < CAM.length - 1 && t > CAM[i][0]) i++;
  const a = CAM[i - 1], b = CAM[i], u = EASE[b[4] || 'io'](clamp((t - a[0]) / (b[0] - a[0]), 0, 1));
  const f = [lerp(a[1], b[1], u), lerp(a[2], b[2], u)], z = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u));
  let sx = 0, sy = 0, sr = 0;
  for (const [t0, am] of [[T.same, 6], [T.cut1, 4], [T.cut2, 4], [T.wrong, 7]]) { const s = shake(t, t0, am); sx += s[0]; sy += s[1]; sr += s[2]; }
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

// ---------------------------------------------------------------- chocolate
function piece(g, x, y, w, h, own) {
  g.save();
  if (own) { g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 6; g.shadowOffsetX = 3; g.shadowOffsetY = 5; g.fillStyle = CHOC; g.beginPath(); g.roundRect(x, y, w, h, 8); g.fill();
    g.shadowColor = 'transparent'; g.fillStyle = CHOC2; const i = Math.min(10, w * .14); g.beginPath(); g.roundRect(x + i, y + i, w - 2 * i, h - 2 * i, 5); g.fill();
    g.lineWidth = 4; g.strokeStyle = C.ink; g.beginPath(); g.roundRect(x, y, w, h, 8); g.stroke(); }
  else { g.fillStyle = 'rgba(123,74,45,.10)'; g.beginPath(); g.roundRect(x, y, w, h, 8); g.fill(); g.setLineDash([10, 8]); g.lineWidth = 3; g.strokeStyle = 'rgba(43,34,25,.45)'; g.stroke(); }
  g.restore();
}
// n pieces side by side, the first `own` of them filled; cut = {from, to, t0}: knives draw the new cuts, then the bar becomes `to` pieces
function chocBar(g, x, y, w, h, n, own, t, cut, skip) {
  let N = n, O = own, p = 1;
  if (cut && t < cut.t0 + .5) { N = cut.from; O = Math.round(own * cut.from / n); p = clamp((t - cut.t0) / .5, 0, 1); }
  const gap = 6, pw = (w - gap * (N - 1)) / N, x0 = x - w / 2, y0 = y - h / 2;
  for (let i = 0; i < N; i++) if (!(skip && skip(i))) piece(g, x0 + i * (pw + gap), y0, pw, h, i < O);
  if (cut && t > cut.t0 && t < cut.t0 + .5) {
    const step = w / cut.to; g.save(); g.strokeStyle = RED; g.lineWidth = 5; g.setLineDash([12, 8]);
    for (let j = 1; j < cut.to; j++) { if (j % (cut.to / cut.from) === 0) continue; const cx = x0 + j * step; g.beginPath(); g.moveTo(cx, y0 - 14); g.lineTo(cx, y0 - 14 + (h + 28) * p); g.stroke(); }
    g.restore();
  }
  return { x0, pw: (w - gap * (n - 1)) / n, gap };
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
  pill(g, 'h-pill', 'PECAHAN SENILAI', 0, -285, 44, RED);
  const k = 1 + .05 * Math.sin(Math.max(0, t) * 7) * Math.exp(-Math.max(0, t) * .6);
  g.save(); g.translate(0, -50); g.scale(k, k); rich(g, 'h-1', [['F{1}{2}', COLB], ['  atau  ', C.ink], ['F{4}{8}', COLA]], 0, 45, 150); g.restore();
  rich(g, 'h-2', [['mana yang', C.ink]], 0, 145, 60);
  rich(g, 'h-3', [['lebih banyak?', RED]], 0, 245, 78);
  g.restore();
  chocBar(g, 330, 2180, 300, 90, 2, 1, t); chocBar(g, 330, 2290, 300, 90, 8, 4, t);
}

// ---------------------------------------------------------------- Ani, Budi and two equal bars
function mejaScene(g, t, cam) {
  const [cx, cy] = P.meja, ky = cy + 150, S = .7, m = S / .5, bx = cx - 290, ax = cx + 320, back = t > T.toBack;
  const BX = cx + 70, BW = 620, BH = 160, BY = cy - 560, AY = cy - 330;
  const angry = t > T.protest && t < T.stack + .5 && !back, happy = back && t > T.happy;
  const budi = happy ? { s: S, head: 'wow', hL: [bx - 110 * m, ky - 120 * m], hR: [bx + 110 * m, ky - 120 * m], bL: -1, bR: 1 }
    : angry ? { s: S, head: 'shout', hL: [bx - 70 * m, ky - 60 * m], hR: [bx + 95 * m, ky - 130 * m], bR: 1 } : { s: S, head: t > T.same && !back ? 'wow' : 'n' };
  const ani = happy ? { s: S, head: 'wow', hL: [ax - 110 * m, ky - 120 * m], hR: [ax + 110 * m, ky - 120 * m], bL: -1, bR: 1 } : { s: S, head: angry ? 'worried' : 'n' };
  drawLayer(g, cam, q => { drawPuppet(q, 'bud', stand('bud', bx, ky, budi)); drawPuppet(q, 'ani', stand('ani', ax, ky, ani)); });
  nameTag(g, 'budi', 'Budi', bx, ky - 300, COLB); nameTag(g, 'ani', 'Ani', ax, ky - 300, COLA);
  if (t < T.toMeja + .4) return;
  // the two bars: whole at first, then cut
  const kb = popIn(t, T.toMeja + .4, .25); g.save(); g.translate(BX, (BY + AY) / 2); g.scale(kb, kb); g.translate(-BX, -(BY + AY) / 2);
  const ownA = 4, flying = t > T.stack;
  chocBar(g, BX, BY, BW, BH, t > T.budiGet ? 2 : 1, 1, t, t > T.budiGet ? { from: 1, to: 2, t0: T.budiGet } : null);
  const A = chocBar(g, BX, AY, BW, BH, t > T.aniGet ? 8 : 1, t > T.aniGet ? 4 : 1, t, t > T.aniGet ? { from: 1, to: 8, t0: T.aniGet } : null, flying ? i => i < ownA : null);
  if (flying) for (let i = 0; i < ownA; i++) { const u = EASE.io(clamp((t - T.stack - i * .15) / .7, 0, 1)), px = A.x0 + i * (A.pw + A.gap);
    piece(g, px, AY - BH / 2 - (AY - BY) * u - Math.sin(Math.PI * u) * 60, A.pw, BH, true); }
  g.restore();
  if (t > T.budiGet) popRich(g, 'm-fb', [['F{1}{2}', COLB]], cx - 330, BY + 27, 90, t, T.budiGet + .4);
  if (t > T.aniGet) popRich(g, 'm-fa', [['F{4}{8}', COLA]], cx - 330, AY + 27, 90, t, T.aniGet + .4);
  if (angry && t > T.protest) { const k = popIn(t, T.protest, .25); g.save(); g.translate(cx - 20, cy - 130); g.scale(k, k); bubble(g, 'm-adil', 0, 0, 380, 110, [['Nggak adil!', RED]], 56, [-150, -190]); g.restore(); }
  if (t > T.same && !back) stampWord(g, BX, AY, -4, t, T.same, 'SAMA BANYAK!', 62, GRN);
  if (happy) { const k = popIn(t, T.happy, .25); g.save(); g.translate(cx - 20, cy - 130); g.scale(k, k); bubble(g, 'm-ok', 0, 0, 360, 110, [['Sama banyak!', GRN]], 54, [-150, -190]); g.restore(); }
}

// ---------------------------------------------------------------- why the numbers change: cut every piece in two
function cutScene(g, t) {
  const [x, Y] = P.cut; if (t < T.toCut) return;
  pill(g, 'c-pill', 'PECAHAN SENILAI', x, Y - 700, 44, '#2D5F8A');
  if (t > T.def1) popRich(g, 'c-d1', [['jumlahnya ', C.ink], ['sama', GRN], [',', C.ink]], x, Y - 600, 62, t, T.def1);
  if (t > T.def2) popRich(g, 'c-d2', [['cara memotongnya ', C.ink], ['beda', RED]], x, Y - 515, 62, t, T.def2);
  if (t < T.bar) return;
  const n = t > T.cut2 ? 8 : t > T.cut1 ? 4 : 2, cut = t > T.cut2 ? { from: 4, to: 8, t0: T.cut2 } : t > T.cut1 ? { from: 2, to: 4, t0: T.cut1 } : null;
  const kb = popIn(t, T.bar, .25); g.save(); g.translate(x, Y - 300); g.scale(kb, kb); chocBar(g, 0, 0, 720, 190, n, n / 2, t, cut); g.restore();
  // 1/2 → 2/4 → 4/8 with ×2 on the top and on the bottom
  const pulse = t > T.why && t < T.why + 2.4 ? 1 + .12 * Math.abs(Math.sin((t - T.why) * 5)) : 1;
  popRich(g, 'c-f1', [['F{1}{2}', COLB]], 230, Y - 15, 110, t, T.bar + .3);
  const arrow = (ax, id, t0) => { if (t < t0) return; const u = clamp((t - t0) / .3, 0, 1); g.save(); g.globalAlpha = u; g.strokeStyle = C.ink; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(ax - 50, Y - 48); g.lineTo(ax + 50, Y - 48); g.lineTo(ax + 34, Y - 60); g.moveTo(ax + 50, Y - 48); g.lineTo(ax + 34, Y - 36); g.stroke(); g.restore();
    g.save(); g.translate(ax, Y - 105); g.scale(pulse, pulse); rich(g, id + 't', [['×2', RED]], 0, 0, 50); g.restore();
    g.save(); g.translate(ax, Y + 35); g.scale(pulse, pulse); rich(g, id + 'b', [['×2', RED]], 0, 0, 50); g.restore(); };
  arrow(385, 'c-a1', T.f2); arrow(695, 'c-a2', T.f3);
  if (t > T.f2) popRich(g, 'c-f2', [['F{2}{4}', YEL]], 540, Y - 15, 110, t, T.f2);
  if (t > T.f3) popRich(g, 'c-f3', [['F{4}{8}', COLA]], 850, Y - 15, 110, t, T.f3);
  // the two counts that both double
  if (t > T.bar + .6) { const a1 = t > T.c2 ? '1 → 2 → 4' : t > T.c1 ? '1 → 2' : '1', a2 = t > T.c2 ? '2 → 4 → 8' : t > T.c1 ? '2 → 4' : '2';
    if (t > T.why) { const u = clamp((t - T.why) / .3, 0, 1); g.save(); g.globalAlpha = u; g.fillStyle = 'rgba(242,182,50,.25)'; g.strokeStyle = YEL; g.lineWidth = 5; g.beginPath(); g.roundRect(150, Y + 95, 780, 175, 18); g.fill(); g.stroke(); g.restore(); }
    popRich(g, 'c-n1', [['potongan Budi: ', C.ink], [a1, COLB]], x, Y + 160, 48, t, T.bar + .6);
    popRich(g, 'c-n2', [['seluruh potongan: ', C.ink], [a2, RED]], x, Y + 235, 48, t, T.bar + .8); }
}

// ---------------------------------------------------------------- the number line: one point, many names — and the trap
function lineScene(g, t) {
  const [x, Y] = P.line; if (t < T.toLine) return;
  const X0 = 140, X1 = 940, LY = Y - 120, px = f => X0 + (X1 - X0) * f, trap = t > T.trap;
  g.save(); g.strokeStyle = C.ink; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(X0 - 20, LY); g.lineTo(X1 + 20, LY); g.stroke();
  for (let k = 0; k <= 8; k++) { const big = k % 4 === 0; g.lineWidth = big ? 6 : 3; g.beginPath(); g.moveTo(px(k / 8), LY - (big ? 22 : 12)); g.lineTo(px(k / 8), LY + (big ? 22 : 12)); g.stroke(); }
  g.restore();
  rich(g, 'l-0', [['0', C.ink]], px(0), LY + 75, 52); rich(g, 'l-1', [['1', C.ink]], px(1), LY + 75, 52);
  const fade = trap ? 1 - clamp((t - T.trap) / .4, 0, 1) : 1;
  if (fade > 0) { g.save(); g.globalAlpha = fade;
    [['F{1}{2}', COLB, T.d1, -250, Y - 430], ['F{2}{4}', YEL, T.d2, 0, Y - 500], ['F{4}{8}', COLA, T.d3, 250, Y - 430]].forEach(([f, col, t0, dx, ly], i) => { if (t < t0) return;
      const u = EASE.io(clamp((t - t0 - .2) / .5, 0, 1)), sx = px(.5) + dx, sy = ly + 55, ex = px(.5), ey = LY - 28;
      g.save(); g.strokeStyle = col; g.lineWidth = 5; g.lineCap = 'round'; g.setLineDash([12, 9]); g.beginPath(); g.moveTo(sx, sy);
      const qx = lerp(sx, (sx + ex) / 2, u), qy = lerp(sy, (sy + ey) / 2 + 20, u), rx = lerp(sx, ex, u), ry = lerp(sy, ey, u); g.quadraticCurveTo(qx, qy, rx, ry); g.stroke(); g.restore();
      popRich(g, 'l-f' + i, [[f, col]], sx, ly, 100, t, t0); });
    if (t > T.name) popRich(g, 'l-name', [['satu bilangan, ', C.ink], ['banyak nama', GRN]], x, Y + 70, 54, t, T.name);
    g.restore(); }
  if (t > T.d1) { g.save(); g.fillStyle = trap ? GRN : RED; g.beginPath(); g.arc(px(.5), LY, 16, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke(); g.restore(); }
  if (!trap) return;
  const ruled = t > T.rule;
  if (t > T.trap + .4 && !ruled) pill(g, 'l-ide', 'IDE BUDI', x, Y - 700, 46, RED);
  if (ruled) popRich(g, 'l-rule', [['yang boleh: ', C.ink], ['dikali atau dibagi', GRN]], x, Y - 690, 56, t, T.rule);
  if (t > T.tslip) mathSlip(g, 'l-slip', 'F{1 + 1}{2 + 1} = F{2}{3}', x, Y - 560, -1.5, t, T.tslip, { size: 80, dy: 60, bg: '#FBE3DC' });
  rich(g, 'l-h', [['F{1}{2}', GRN]], px(.5) - 10, LY + 100, 80);
  if (t > T.tmove) { const u = EASE.io(clamp((t - T.tmove) / .8, 0, 1)), qx = lerp(px(.5), px(2 / 3), u);
    g.save(); g.strokeStyle = RED; g.lineWidth = 5; g.beginPath(); g.moveTo(px(.5), LY - 30); g.quadraticCurveTo((px(.5) + qx) / 2, LY - 110, qx, LY - 30); g.stroke(); g.restore();
    g.save(); g.fillStyle = RED; g.beginPath(); g.arc(qx, LY, 16, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke(); g.restore();
    if (u >= 1) popRich(g, 'l-t', [['F{2}{3}', RED]], px(2 / 3) + 25, LY + 100, 80, t, T.tmove + .8); }
  // chocolate check: the same bar as 2 pieces (1 kept) and as 3 pieces (2 kept)
  const BX = 620, BW = 540, BH = 84;
  if (t > T.choc) { const k = popIn(t, T.choc, .3); g.save(); g.translate(BX, Y - 390); g.scale(k, k); chocBar(g, 0, 0, BW, BH, 2, 1, t); g.restore();
    popRich(g, 'l-c1', [['F{1}{2}', GRN]], 255, Y - 364, 64, t, T.choc); }
  if (t > T.choc + .5) { const k = popIn(t, T.choc + .5, .3); g.save(); g.translate(BX, Y - 290); g.scale(k, k); chocBar(g, 0, 0, BW, BH, 3, 2, t); g.restore();
    popRich(g, 'l-c2', [['F{2}{3}', RED]], 255, Y - 264, 64, t, T.choc + .5); }
  if (t > T.more) { const u = clamp((t - T.more) / .4, 0, 1), hx = BX;
    g.save(); g.strokeStyle = RED; g.lineWidth = 5; g.setLineDash([12, 8]); g.beginPath(); g.moveTo(hx, Y - 450); g.lineTo(hx, Y - 450 + 220 * u); g.stroke(); g.restore();
    if (u >= 1) { g.save(); g.fillStyle = 'rgba(200,70,58,.30)'; const pw = (BW - 12) / 3; g.fillRect(hx, Y - 290 - BH / 2, BX - BW / 2 + 2 * pw + 6 - hx, BH); g.restore(); } }
  if (t > T.wrong) stampWord(g, 600, Y + 200, -5, t, T.wrong, 'SALAH!', 66);
  if (t > T.more + .4) popRich(g, 'l-more', [['lebih banyak!', RED]], 600, Y + 85, 54, t, T.more + .4);

}

// ---------------------------------------------------------------- challenge and CTA
function bonusCard(g, t) {
  const [x, y] = P.bonus; card(g, PAT.bonus, x, y, -1.5, t, T.bonus - .2);
  onCard(g, x, y, -1.5, t, T.bonus - .2, () => {
    pill(g, 'b-pill', 'TANTANGAN', 0, -290, 44, RED);
    rich(g, 'b-1', [['F{3}{4}', YEL], [' = ', C.ink], ['F{?}{12}', RED]], 0, -20, 150);
    const k = t > T.comment ? 1 + .06 * Math.exp(-(t - T.comment) * 4) * Math.sin((t - T.comment) * 18) : 1;
    g.save(); g.translate(0, 150); g.scale(k, k); rich(g, 'b-2', [['tulis ', C.ink], ['angkanya saja', RED]], 0, 0, 58); g.restore();
    rich(g, 'b-3', [['di komentar ↓', C.ink]], 0, 240, 54);
  });
}
function ctaCard(g, t) {
  const [x, y] = P.cta; card(g, PAT.cta, x, y, 1.2, t, T.cta);
  onCard(g, x, y, 1.2, t, T.cta, () => {
    pill(g, 'c-pill2', 'FOLLOW', 0, -200, 44, '#2D5F8A');
    rich(g, 'c-1', [['Follow', RED]], 0, -70, 96);
    rich(g, 'c-2', [['untuk matematika', C.ink]], 0, 40, 56);
    rich(g, 'c-3', [['sehari-hari lainnya!', C.ink]], 0, 130, 56);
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
const HOSTK = [[0, ...HOME], [T.toMeja, ...HOME], [T.toMeja + .9, ...hostAtPlace('meja')],
  [T.toCut, ...hostAtPlace('meja')], [T.toCut + 1.0, ...hostAtPlace('cut')], [T.toLine, ...hostAtPlace('cut')], [T.toLine + .9, ...hostAtPlace('line')],
  [T.toBack, ...hostAtPlace('line')], [T.toBack + 1.4, ...hostAtPlace('meja')], [T.toBonus, ...hostAtPlace('meja')], [T.toBonus + 1.0, ...hostAtPlace('bonus')],
  [T.cta - .5, ...hostAtPlace('bonus')], [T.cta + .4, ...hostAtPlace('cta')], [DUR, ...hostAtPlace('cta')]];
function hostAt(t) {
  let i = 1; while (i < HOSTK.length - 1 && t > HOSTK[i][0]) i++;
  const a = HOSTK[i - 1], b = HOSTK[i], u = EASE.io(clamp((t - a[0]) / (b[0] - a[0]), 0, 1)), k = lerp(a[3], b[3], u);
  return [lerp(a[1], b[1], u), lerp(a[2], b[2], u) - (u > 0 && u < 1 && (a[1] !== b[1] || a[2] !== b[2]) ? Math.sin(Math.PI * u) * 260 * k : 0), k];
}
function hostPoseName(t) {
  if (t < 2.0) return 'think';                            // "1/2 atau 4/8"
  if (t < T.pull0) return 'pointyou';                     // "Mana yang lebih banyak?"
  if (t < T.protest) return 'present';                    // the bars
  if (t < T.stack) return 'confused';                     // "Nggak adil!"
  if (t < T.same) return 'pointer';
  if (t < T.toCut) return 'cheer';                        // "Sama banyak!"
  if (t < T.bar) return 'idea';                           // the meaning
  if (t < T.why) return 'pointer';                        // cutting
  if (t < T.toLine) return 'present';                     // ×2 top and bottom
  if (t < T.name) return 'pointer';
  if (t < T.trap) return 'thumbs';
  if (t < T.choc) return 'think';                         // Budi's idea
  if (t < T.wrong) return 'pointer';                     // chocolate check
  if (t < T.toBack) return 'wrong';
  if (t < T.toBonus) return 'clap';                       // Budi smiles
  if (t < T.comment) return 'pointyou';                   // "Sekarang giliranmu"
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
  if (near(v, 'meja')) mejaScene(g, tq, cam);
  if (near(v, 'cut')) cutScene(g, tq);
  if (near(v, 'line')) lineScene(g, tq);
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
  FRK = .9;   // bigger stacked fractions in captions
  const wOf = s => mWidth(g, mParse(s), size, fam);
  let lines = [tx];
  if (wOf(tx) > CAP_MAXW) { const ws = tx.split(' '); let best = null; for (let k = 1; k < ws.length; k++) { const A = ws.slice(0, k).join(' '), B = ws.slice(k).join(' '), m = Math.max(wOf(A), wOf(B)); if (!best || m < best.m) best = { m, L: [A, B] }; } lines = best.L; }   // safe space: box ≤ 800 wide (x 140–940)
  const u = EASE.o(clamp((t - a) / 0.14, 0, 1)), v = clamp((b - t) / 0.1, 0, 1);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const lh = tx.includes('F{') ? 100 : 74, w = Math.max(...lines.map(wOf)) + 84, h = lines.length * lh + 50, x = W / 2 - w / 2, y = CAP_BOTTOM - h + (1 - u) * 18 + (1 - v) * 10;
  g.globalAlpha = Math.min(u, v);
  g.shadowColor = 'rgba(30,20,10,.38)'; g.shadowBlur = 12; g.shadowOffsetX = 5; g.shadowOffsetY = 8;
  g.fillStyle = C.caption; g.fillRect(x, y, w, h); g.shadowColor = 'transparent';
  g.strokeStyle = C.ink; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, w - 4, h - 4);
  g.fillStyle = C.ink; g.textBaseline = 'alphabetic';
  lines.forEach((l, k) => mDraw(g, mParse(l), W / 2 - wOf(l) / 2, y + 26 + lh * (k + 0.74), size, fam));
  noteText(g, 'cap' + i, mPlain(tx), x + 30, y + 10, x + w - 30, y + h - 10);
  g.restore();
  FRK = .68;
}
window.TEXTS = t => { renderFilm(t); return TXT.filter(x => x.x1 > 0 && x.x0 < W && x.y1 > 0 && x.y0 < H).map(e => ({ id: e.id, text: e.text, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1, ...(e.pass ? { pass: true } : {}) })); };

function buildEvents() {
  const ev = [], E = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, pan: 0, ...o });
  [[0, 'intro'], [T.toMeja, 'go'], [T.toCut, 'run'], [T.cut1, 'meet'], [T.toLine, 'tree'], [T.trap, 'answer'], [T.bonus, 'bonus'], [T.cta, 'cta'], [T.out, 'end']].forEach(([t, name]) => E(t, 'sec', { name }));
  E(0, 'room', { d: DUR }); if (ALIGN) E(VO_OFF, 'vo', { id: 'full' });
  const move = (t0, d = 1.0, pan = 0) => { E(t0, 'swish', { d, pan }); E(t0 + .1, 'hop', { pan }); };
  E(.4, 'pop', { pan: -.2 }); E(.8, 'pop', { pan: .2 });
  move(T.toMeja, .9, .3); E(T.toMeja + .4, 'slap');
  E(T.budiGet, 'scribble', { d: .5, pan: -.2 }); E(T.budiGet + .4, 'pop', { pan: -.4 }); E(T.aniGet, 'scribble', { d: .5, pan: .2 }); E(T.aniGet + .4, 'pop', { pan: -.4 });
  E(T.protest, 'slapS', { pan: -.3 });
  for (let i = 0; i < 4; i++) { E(T.stack + i * .15, 'swish', { d: .6, pan: -.3 + i * .15 }); E(T.stack + i * .15 + .7, 'tick', { pan: -.3 + i * .15 }); }
  E(T.same - .3, 'swish', { d: .3 }); E(T.same, 'stamp'); E(T.same + .1, 'chime');
  move(T.toCut, 1.0, -.3); E(T.def1, 'slapS'); E(T.def2, 'slapS'); E(T.bar, 'pop');
  E(T.cut1, 'scribble', { d: .5 }); E(T.cut1 + .5, 'tick'); E(T.c1, 'pop'); E(T.f2, 'slapS'); E(T.f2 + .1, 'chime');
  E(T.cut2, 'scribble', { d: .5 }); E(T.cut2 + .5, 'tick'); E(T.c2, 'pop'); E(T.f3, 'slapS'); E(T.f3 + .1, 'chime'); E(T.why, 'dep', { key: 'A', m: 7 });
  move(T.toLine, .9, 0); E(T.d1, 'pop', { pan: -.1 }); E(T.d2, 'pop'); E(T.d3, 'pop', { pan: .1 }); E(T.name, 'chime');
  E(T.trap, 'slapS'); E(T.tslip, 'slapS'); E(T.tmove, 'swish', { d: .8, pan: .2 }); E(T.wrong - .3, 'swish', { d: .3 }); E(T.wrong, 'stamp'); E(T.choc, 'slapS'); E(T.choc + .5, 'slapS'); E(T.more, 'swish', { d: .4 }); E(T.more + .4, 'pop'); E(T.rule, 'slapS'); E(T.rule + .05, 'chime');
  E(T.toBack, 'swish', { d: 1.4 }); E(T.toBack + .1, 'hop'); E(T.happy, 'pop'); E(T.happy + .05, 'chime');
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
      PAT.bonus = bakeCard({ path: rectPath(1000, 760), bw: 1000, bh: 760, col: '#FBF3DF', seed: 62, dashed: false, rim: 9, print: g => { g.strokeStyle = 'rgba(184,57,44,.8)'; g.lineWidth = 5; g.setLineDash([22, 12]); g.strokeRect(-480, -360, 960, 720); } });
  PAT.cta = plain(900, 620, 83, 'rgba(45,95,138,.8)');
  window.render = t => renderFilm(t);
  window.READY = true;
}
boot();
window.__ALLTXT = () => TXT.map(e => ({ id: e.id, text: e.text, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1 }));
window.__HOST = () => window.__HB;
window.__MOVING = t => { const a = camAt(t), b = camAt(t - .15); return Math.abs(a.f[0] - b.f[0]) + Math.abs(a.f[1] - b.f[1]) > 2 || Math.abs(a.z - b.z) > .005; };
