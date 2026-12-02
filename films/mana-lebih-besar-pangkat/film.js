// HAWREIREI — Mana Lebih Besar? #1: 9^8 atau 8^9. 9:16, one continuous paper world. Family friendly (tebak-tebakan, traktir es krim).
// Race: each step multiply by your own number. Team 9 (Budi) leads every step up to step 8 (43 jt vs 16,7 jt) but has only 8 steps;
// team 8 (Ani) takes a 9th step ×8 → 134 jt, wins ~3×. Why: the lead is only ~2,5× but the extra step is ×8.
// General: 2^3 < 3^2 (lose), 2^4 = 4^2 (tie), 3^4 > 4^3, 4^5 > 5^4 … Rule: both ≥ 3 → small^big wins. Bonus 100^101 vs 101^100 (= 100^101).
// Safe space: text inside x 60–1020, y 220–1560, x ≤ 940 below y 1000. VO sped up ×1.08 (source_orig.mp3 kept) to stay ≈100 s.
const DUR = 100.0;
window.DUR = DUR;
const T = {   // voiced: beats = audio time (vo/el/align.json) + VO_OFF 0.3
  pull0: 4.95, toBudi: 5.05, ice: 8.81, bPick: 9.81, aPick: 13.96,
  toRace: 15.4, s1: 21.5, s1b: 22.3, s2: 24.15, s2b: 25.2, lead: 26.48, ff: 28.0, s8: 30.64, s8b: 31.9, smile: 33.36, extra: 34.98, dash: 35.4, x8: 38.41, s9: 39.46, win: 41.67,
  toWhy: 43.0, barA: 45.89, barB: 48.84, barB2: 50.07, wres: 50.5,
  toTable: 50.9, q: 51.5, t1L: 55.85, t1R: 57.81, t1b: 59.64, t2: 60.94, t2v: 63.15, t2b: 64.4, t3L: 65.14, t3R: 67.79, t3b: 69.38, t4: 70.3, t5: 71.32,
  toRule: 72.3, notAll: 73.9, exc: 74.78, cond: 76.57, law: 78.95, pasti: 81.83,
  toBack: 82.1, give: 82.7, balas: 84.16, toBonus: 87.2, bonus: 88.0, aturan: 92.17, comment: 93.27, cta: 95.75, out: 98.3, end: 99.3,
};
let VO_OFF = 0.3;
const SAY = {
  v01: { s: [1], p: ["9^{8}, atau 8^{9}.", "Mana yang lebih besar?"] },
  v02: { s: [1, 2, 3], p: ["Budi dan Ani main tebak-tebakan.", "Yang tebakannya salah, traktir es krim!", "Budi pilih 9^{8}.", "Sembilan kan lebih besar dari delapan!"] },
  v03: { s: [1, 2], p: ["Ani pilih 8^{9}.", "Kita adu seperti balapan.", "Setiap langkah, kalikan dengan angkanya sendiri."] },
  v04: { s: [1, 2], p: ["Langkah pertama: 9 lawan 8.", "Langkah kedua: 81 lawan 64.", "Tim 9 memimpin!"] },
  v05: { s: [1, 2], p: ["Sampai langkah kedelapan, 9 terus di depan.", "43 juta lawan 16 juta.", "Budi sudah senyum-senyum."] },
  v06: { s: [1, 2, 3], p: ["Tapi tim 8 masih punya satu langkah lagi.", "16 juta, kali 8…", "134 juta!", "Ani menang, 3 kali lipat!"] },
  v07: { s: [1, 2, 3], p: ["Kenapa bisa?", "Selama 8 langkah,", "keunggulan 9 cuma sekitar 2,5 kali lipat.", "Satu langkah tambahan, langsung kali 8."] },
  v08: { s: [1], p: ["Jadi, apakah pangkat yang lebih besar selalu menang?", "Kita cek dari angka kecil."] },
  v09: { s: [1, 2, 3], p: ["2^{3}, 8. 3^{2}, 9.", "Pangkat besar kalah!", "2^{4} dan 4^{2}, sama-sama 16.", "Seri!"] },
  v10: { s: [1, 2], p: ["Tapi 3^{4}, 81,", "mengalahkan 4^{3}, 64.", "Dan setelah itu, pangkat besar terus menang."] },
  v11: { s: [1, 2, 3], p: ["Kesimpulannya: tidak selalu.", "Angka 2 itu pengecualian.", "Tapi kalau kedua angkanya 3 atau lebih,", "angka kecil yang dipangkatkan angka besar, pasti menang."] },
  v12: { s: [1, 2], p: ["Budi traktir Ani es krim.", "Tapi dia punya tebak-tebakan balasan,", "dan angkanya jauh lebih besar."] },
  v13: { s: [1, 2], p: ["100^{101}, atau 101^{100}?", "Pakai aturan tadi.", "Tulis 100 atau 101 di komentar!"] },
  v14: { s: [], p: ["Follow untuk matematika seru lainnya!"] },
};
const DRAFT = {
  v01: [0.33, 5.15, [4.21]],
  v02: [5.46, 13.67, [7.57, 9.81, 11.82]],
  v03: [13.96, 20.19, [16.15, 17.81]],
  v04: [20.55, 27.71, [23.23, 26.48]],
  v05: [27.91, 34.74, [30.64, 33.36]],
  v06: [34.98, 43.27, [37.74, 39.46, 41.67]],
  v07: [43.50, 51.18, [44.52, 45.89, 48.84]],
  v08: [51.42, 55.58, [54.37]],
  v09: [55.85, 64.90, [59.64, 60.94, 64.40]],
  v10: [65.14, 72.60, [67.79, 70.30]],
  v11: [72.83, 82.19, [74.78, 76.57, 78.95]],
  v12: [82.46, 87.99, [84.16, 86.27]],
  v13: [88.23, 95.85, [92.17, 93.27]],
  v14: [96.08, 98.05, []],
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
  [0, 540, 2000, 1.0], [T.pull0, 540, 2000, 1.0], [T.toBudi + .9, ...CAMP.budi, 'io'], [T.toRace, ...CAMP.budi], [T.toRace + .9, ...CAMP.r1, 'io'],
  [T.toWhy, ...CAMP.r1], [T.toWhy + 1.0, ...CAMP.why, 'io'], [T.toTable, ...CAMP.why], [T.toTable + 1.0, ...CAMP.r2, 'io'], [T.toRule, ...CAMP.r2], [T.toRule + .8, ...CAMP.trap, 'io'],
  [T.toBack, ...CAMP.trap], [T.toBack + 1.0, ...CAMP.budi, 'io'], [T.toBonus, ...CAMP.budi], [T.toBonus + 1.0, ...CAMP.bonus, 'io'], [T.cta - .5, ...CAMP.bonus], [T.cta + .4, ...CAMP.cta, 'io'],
  [T.out, ...CAMP.cta], [T.end, 1130, 2300, .29, 'io'], [DUR, 1130, 2300, .285, 'lin'],
];
function camAt(t) {
  let i = 1; while (i < CAM.length - 1 && t > CAM[i][0]) i++;
  const a = CAM[i - 1], b = CAM[i], u = EASE[b[4] || 'io'](clamp((t - a[0]) / (b[0] - a[0]), 0, 1));
  const f = [lerp(a[1], b[1], u), lerp(a[2], b[2], u)], z = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u));
  let sx = 0, sy = 0, sr = 0;
  for (const [t0, am] of [[T.s9, 6], [T.win, 4], [T.t1b, 5], [T.t3b, 3], [T.pasti, 5]]) { const s = shake(t, t0, am); sx += s[0]; sy += s[1]; sr += s[2]; }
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

// ---------------------------------------------------------------- powers in Lilita: parts may hold 'P{base}{exp}'
const isP = s => /^P\{.*\}\{.*\}$/.test(s);
function richP(g, id, parts, x, y, size, align = 'center') {
  g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const es = size * .56, meas = s => { if (isP(s)) { const [, b, e] = s.match(/^P\{(.*)\}\{(.*)\}$/); g.font = `${size}px Lilita`; const wb = g.measureText(b).width; g.font = `${es}px Lilita`; return wb + g.measureText(e).width + size * .04; } g.font = `${size}px Lilita`; return g.measureText(s).width; };
  const ws = parts.map(([s]) => meas(s)), tw = ws.reduce((a, b) => a + b, 0);
  const lx = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x; let cx = lx;
  const put = (s, px, py, sz, col) => { g.font = `${sz}px Lilita`; if (col && col !== C.ink) { g.lineJoin = 'round'; g.lineWidth = sz * .14; g.strokeStyle = C.ink; g.strokeText(s, px, py); } g.fillStyle = col || C.ink; g.fillText(s, px, py); };
  parts.forEach(([s, col], i) => {
    if (isP(s)) { const [, b, e] = s.match(/^P\{(.*)\}\{(.*)\}$/); put(b, cx, y, size, col); g.font = `${size}px Lilita`; put(e, cx + g.measureText(b).width + size * .04, y - size * .42, es, col); }
    else put(s, cx, y, size, col);
    cx += ws[i];
  });
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  noteText(g, id, parts.map(([s]) => isP(s) ? s.replace(/^P\{(.*)\}\{(.*)\}$/, (m, b, e) => b + [...e].map(c => SUP[c] || c).join('')) : s).join(''), lx, y - size * .95, lx + tw, y + size * .3);
  g.restore(); return tw;
}
function popRichP(g, id, parts, x, y, size, t, t0) { const k = popIn(t, t0, .22); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); richP(g, id, parts, 0, 0, size); g.restore(); }
const fmt = n => n.toLocaleString('id-ID');
const SYp = (Y, sy) => Y - 960 + sy;
const GREY = '#A79C8C';

// ---------------------------------------------------------------- hook (frame 1 = thumbnail)
function hookCard(g, t) {
  drawCard(g, PAT.hook, { c: P.hook, rot: -1.2, h: 0 });
  g.save(); g.translate(...P.hook); g.rotate(-1.2 * D2R);
  pill(g, 'h-pill', 'MANA LEBIH BESAR?', 0, -285, 44, RED);
  const k = 1 + .05 * Math.sin(Math.max(0, t) * 7) * Math.exp(-Math.max(0, t) * .6);
  g.save(); g.translate(0, -40); g.scale(k, k); richP(g, 'h-1', [['P{9}{8}', YEL], ['  atau  ', C.ink], ['P{8}{9}', COLB]], 0, 25, 150); g.restore();
  rich(g, 'h-2', [['tanpa kalkulator', C.ink]], 0, 120, 60);
  rich(g, 'h-3', [['mana yang ', C.ink], ['lebih besar?', RED]], 0, 228, 66);
  g.restore();
}

// ---------------------------------------------------------------- ice cream (the prize of the guessing game)
function iceCream(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 8; g.shadowOffsetY = 6;
  g.fillStyle = '#D9A35B'; g.beginPath(); g.moveTo(-42, 0); g.lineTo(42, 0); g.lineTo(0, 120); g.closePath(); g.fill(); g.shadowColor = 'transparent';
  g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
  g.strokeStyle = 'rgba(43,34,25,.35)'; g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 18 - 10, 4); g.lineTo(i * 18 + 22, 60); g.stroke(); }
  for (const [cx, cy, r, col] of [[-22, -18, 30, '#F4B8C8'], [22, -18, 30, '#FBF3DF'], [0, -52, 32, '#8C5A3C']]) { g.fillStyle = col; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); }
  g.fillStyle = RED; g.beginPath(); g.arc(0, -90, 11, 0, 7); g.fill(); g.lineWidth = 4; g.stroke();
  g.restore();
}
function pickCard(g, id, x, y, parts, t, t0, rot) {
  if (t < t0) return; const k = popIn(t, t0, .25); g.save(); g.translate(x, y); g.rotate(rot * D2R); g.scale(k, k);
  g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 10; g.shadowOffsetX = 5; g.shadowOffsetY = 8; g.fillStyle = '#FBF8F0'; g.fillRect(-130, -80, 260, 160); g.shadowColor = 'transparent';
  g.lineWidth = 5; g.strokeStyle = C.ink; g.strokeRect(-130, -80, 260, 160);
  richP(g, id, parts, 0, 40, 96); g.restore();
}

// ---------------------------------------------------------------- Budi and Ani's guessing game (and the callback)
function budiScene(g, t, cam) {
  const [cx, cy] = P.budi, ky = cy + 80, S = .7, m = S / .5, bx = cx - 300, ax = cx + 320, back = t > T.toBack, picks = t < T.toRace + 1;
  const bArm = picks && t > T.bPick, aArm = picks && t > T.aPick;
  drawLayer(g, cam, q => {
    drawPuppet(q, 'bud', stand('bud', bx, ky, back ? (t > T.balas ? { s: S, head: 'shout', hR: [bx + 70 * m, ky - 230 * m], bR: 1 } : { s: S, head: 'n', hR: [bx + 120 * m, ky - 40 * m] })
      : bArm ? { s: S, head: 'shout', hL: [bx - 60 * m, ky - 230 * m], hR: [bx + 60 * m, ky - 230 * m], bL: -1, bR: 1 } : { s: S, head: 'n' }));
    drawPuppet(q, 'ani', stand('ani', ax, ky, back ? (t > T.give + .6 ? { s: S, head: 'wow', hL: [ax - 120 * m, ky - 60 * m], hR: [ax + 110 * m, ky - 120 * m], bR: 1 } : { s: S, head: 'n' })
      : aArm ? { s: S, head: 'n', hL: [ax - 60 * m, ky - 230 * m], hR: [ax + 60 * m, ky - 230 * m], bL: -1, bR: 1 } : { s: S, head: 'n' }));
  });
  if (t < T.bPick) { nameTag(g, 'budi', 'Budi', bx, ky - 290, COLB); nameTag(g, 'ani', 'Ani', ax, ky - 290, COLA); }
  if (picks) { pickCard(g, 'b-c9', bx, cy - 420, [['P{9}{8}', YEL]], t, T.bPick, -3); pickCard(g, 'b-c8', ax, cy - 420, [['P{8}{9}', COLB]], t, T.aPick, 3); }
  // the ice cream: prize in the middle, later handed to Ani
  const vis = t < T.cta - .4 || t > T.out;
  if (t > T.ice && vis) { const k = popIn(t, T.ice, .3), u = EASE.io(clamp((t - T.give) / .8, 0, 1)), x = lerp(cx + 10, ax - 120 * m * .52, u), y = lerp(cy - 330, ky - 60 * m * .5 - 70, u) - Math.sin(Math.PI * u) * 80;
    iceCream(g, x, y, k * lerp(1, .8, u)); }
  if (back && t > T.balas && vis) pickCard(g, 'b-q', bx, cy - 470, [['?', RED]], t, T.balas, -4);
}

// ---------------------------------------------------------------- the race: every step multiply by your own number
const R9 = [9, 81, 729, 6561, 59049, 531441, 4782969, 43046721], R8 = [8, 64, 512, 4096, 32768, 262144, 2097152, 16777216, 134217728];
function raceScene(g, t) {
  const [x, Y] = P.r1, sy = s => SYp(Y, s); if (t < T.toRace - .6) return;
  const at9 = [T.s1, T.s2, T.ff, T.ff + .4, T.ff + .8, T.ff + 1.2, T.ff + 1.6, T.s8], at8 = [T.s1b, T.s2b, T.ff + .2, T.ff + .6, T.ff + 1.0, T.ff + 1.4, T.ff + 1.8, T.s8b, T.s9];
  const n9 = at9.filter(a => t > a).length, n8 = at8.filter(a => t > a).length;
  // track: two asphalt lanes, the 9-lane ends at step 8, the 8-lane at step 9
  const TX = s => 170 + s * 88, L9 = sy(300), L8 = sy(392);
  g.save(); g.fillStyle = '#5B5F63'; g.beginPath(); g.roundRect(110, sy(250), 900, 190, 18); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; g.setLineDash([22, 16]); g.beginPath(); g.moveTo(125, sy(346)); g.lineTo(995, sy(346)); g.stroke(); g.setLineDash([]);
  for (const [lx, ly] of [[TX(8), L9], [TX(9), L8]]) { for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#FBF3DF' : C.ink; g.fillRect(lx + 34 + j * 10, ly - 30 + i * 10, 10, 10); } }
  for (let s = 1; s <= 9; s++) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(TX(s) - 1, sy(258), 2, 174); }
  g.restore();
  const tok = (lx, ly, d, col, bob) => { g.save(); g.translate(lx, ly + bob); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 5; g.fillStyle = col; g.beginPath(); g.arc(0, 0, 32, 0, 7); g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
    g.font = '40px Lilita'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = C.ink; g.fillText(d, 0, 3); g.restore(); };
  const posOf = (arr, n) => { if (n === 0) return TX(0); const a = arr[n - 1], u = EASE.io(clamp((t - a) / .35, 0, 1)); return lerp(TX(n - 1), TX(n), u); };
  tok(posOf(at9, n9), L9, '9', YEL, n9 < 8 && t > T.s1 ? -Math.abs(Math.sin(t * 9)) * 6 : 0);
  tok(posOf(at8, n8), L8, '8', COLB, n8 < 9 && t > T.s1 ? -Math.abs(Math.sin(t * 9 + 1)) * 6 : 0);
  // scoreboard
  const XL = 350, XR = 750, XS = 556, RY = k => sy(560 + (k - 1) * 70), lead = t > T.lead ? 1 + .12 * Math.exp(-(t - T.lead) * 5) * Math.sin((t - T.lead) * 20) : 1;
  g.save(); g.translate(XL, sy(492)); g.scale(lead, lead); richP(g, 'r-h9', [['Budi ', YEL], ['P{9}{8}', YEL]], 0, 0, 50); g.restore();
  richP(g, 'r-h8', [['Ani ', COLB], ['P{8}{9}', COLB]], XR, sy(492), 50);
  g.save(); g.strokeStyle = 'rgba(43,34,25,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(170, sy(514)); g.lineTo(930, sy(514)); g.stroke(); g.restore();
  for (let k = 1; k <= 9; k++) {
    const shown9 = k <= n9, shown8 = k <= n8; if (!shown9 && !shown8 && !(k === 9 && t > T.dash)) continue;
    if (!(k === 9 && t > T.x8 && t < T.s9 + .2)) rich(g, 'r-s' + k, [['' + k, GREY]], XS, RY(k), 34);
    const both = k <= 8 && shown9 && shown8, w9 = both && R9[k - 1] > R8[k - 1];
    if (shown9) popRich(g, 'r-a' + k, [[fmt(R9[k - 1]), both ? (w9 ? YEL : GREY) : YEL]], XL, RY(k), 52, t, at9[k - 1]);
    if (k <= 8 && shown8) popRich(g, 'r-b' + k, [[fmt(R8[k - 1]), both ? (w9 ? GREY : COLB) : COLB]], XR, RY(k), 52, t, at8[k - 1]);
  }
  if (t > T.dash) popRich(g, 'r-a9', [['habis', GREY]], XL, RY(9), 44, t, T.dash);
  if (t > T.x8 && t < T.s9 + .2) popRich(g, 'r-x8', [['× 8', RED]], XS, RY(9), 40, t, T.x8);
  if (t > T.s9) { const k = popIn(t, T.s9, .3); g.save(); g.translate(XR, RY(9)); g.scale(k * 1.12, k * 1.12); rich(g, 'r-b9', [[fmt(R8[8]), GRN]], 0, 0, 52); g.restore(); }
  if (t > T.win) stampWord(g, 560, sy(1238), -4, t, T.win, 'ANI MENANG!', 60, GRN);
}

// ---------------------------------------------------------------- why: the lead is only ×2,5, the extra step is ×8
function bar(g, x, y, w, h, col, u) {
  g.save(); g.fillStyle = col; g.beginPath(); g.roundRect(x, y - h / 2, Math.max(1, w), h, 10); g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
  g.strokeStyle = 'rgba(43,34,25,.35)'; g.lineWidth = 2; for (let i = u; i < w - 4; i += u) { g.beginPath(); g.moveTo(x + i, y - h / 2 + 6); g.lineTo(x + i, y + h / 2 - 6); g.stroke(); } g.restore();
}
function whyCard(g, t) {
  const [x, y] = P.why; card(g, PAT.why, x, y, 1, t, T.toWhy + .4);
  onCard(g, x, y, 1, t, T.toWhy + .4, () => {
    pill(g, 'w-pill', 'KENAPA BISA?', 0, -430, 44);
    const U = 95, X0 = -420;
    if (t > T.barA - .2) { popRich(g, 'w-la', [['keunggulan ', C.ink], ['9', YEL], [' selama 8 langkah', C.ink]], 0, -290, 46, t, T.barA - .2);
      const w = 2.5 * U * EASE.io(clamp((t - T.barA) / .9, 0, 1)); bar(g, X0, -200, w, 70, YEL, U);
      if (t > T.barA + .9) popRich(g, 'w-va', [['× 2,5', YEL]], X0 + 2.5 * U + 95, -182, 56, t, T.barA + .9); }
    if (t > T.barB - .2) { popRich(g, 'w-lb', [['langkah tambahan ', C.ink], ['8', COLB]], 0, -50, 46, t, T.barB - .2);
      const w = 8 * U * EASE.io(clamp((t - T.barB) / 1.1, 0, 1)); bar(g, X0, 40, w, 70, COLB, U);
      if (t > T.barB2) popRich(g, 'w-vb', [['× 8', COLB]], X0 + 8 * U + 75, 58, 56, t, T.barB2); }
    if (t > T.wres) popRichP(g, 'w-r', [['P{8}{9}', COLB], [' menang!', GRN]], 0, 250, 84, t, T.wres);
  });
}

// ---------------------------------------------------------------- is the bigger exponent always the winner? check small numbers
const BADGE = { KALAH: RED, SERI: '#7B6A57', MENANG: GRN };
function tableScene(g, t) {
  const [x, Y] = P.r2, sy = s => SYp(Y, s); if (t < T.q - .3) return;
  popRich(g, 't-q', [['pangkat besar ', C.ink], ['selalu menang?', RED]], x, sy(300), 58, t, T.q);
  if (t > T.t1L - .3) { rich(g, 't-hl', [['pangkat besar', '#7B6A57']], 290, sy(410), 36); rich(g, 't-hr', [['basis besar', '#7B6A57']], 660, sy(410), 36); }
  const row = (k, L, R, tL, tR, tb, badge, ys) => {
    if (t > tL) popRichP(g, 't-l' + k, L, 290, sy(ys), 58, t, tL);
    if (t > tL + .1 && t > tR - .4) popRich(g, 't-v' + k, [['vs', GREY]], 478, sy(ys), 36, t, Math.max(tL, tR - .4));
    if (t > tR) popRichP(g, 't-r' + k, R, 660, sy(ys), 58, t, tR);
    if (t > tb) { const k2 = popIn(t, tb, .3); g.save(); g.translate(895, sy(ys) - 18); g.rotate(-5 * D2R); g.scale(k2, k2); pill(g, 't-b' + k, badge, 0, 0, 32, BADGE[badge]); g.restore(); }
  };
  row(1, [['P{2}{3}', YEL], [' = 8', C.ink]], [['P{3}{2}', COLB], [' = 9', C.ink]], T.t1L, T.t1R, T.t1b, 'KALAH', 530);
  row(2, [['P{2}{4}', YEL], [t > T.t2v ? ' = 16' : '', C.ink]], [['P{4}{2}', COLB], [t > T.t2v ? ' = 16' : '', C.ink]], T.t2, T.t2 + 1.0, T.t2b, 'SERI', 670);
  row(3, [['P{3}{4}', YEL], [' = 81', C.ink]], [['P{4}{3}', COLB], [' = 64', C.ink]], T.t3L, T.t3R, T.t3b, 'MENANG', 810);
  row(4, [['P{4}{5}', YEL], [' = 1024', C.ink]], [['P{5}{4}', COLB], [' = 625', C.ink]], T.t4, T.t4 + .25, T.t4 + .5, 'MENANG', 950);
  if (t > T.t5) popRich(g, 't-5', [['… dan seterusnya: ', C.ink], ['MENANG', GRN]], x, sy(1080), 46, t, T.t5);
}

// ---------------------------------------------------------------- conclusion
function ruleScene(g, t) {
  const [x, Y] = P.trap, sy = s => SYp(Y, s); if (t < T.toRule) return;
  pill(g, 'k-pill', 'KESIMPULAN', x, sy(290), 44);
  if (t > T.notAll) stampWord(g, x, sy(430), -3, t, T.notAll, 'TIDAK SELALU!', 66, RED);
  if (t > T.exc) popRichP(g, 'k-2', [['angka ', C.ink], ['2', RED], [' itu pengecualian', C.ink]], x, sy(570), 50, t, T.exc);
  if (t > T.cond) { const k = popIn(t, T.cond, .3); g.save(); g.translate(x, sy(820)); g.scale(k, k);
    g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 12; g.shadowOffsetX = 6; g.shadowOffsetY = 9; g.fillStyle = '#FBF3DF'; g.beginPath(); g.roundRect(-430, -170, 860, 340, 22); g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = 6; g.strokeStyle = GRN; g.stroke();
    rich(g, 'k-3', [['kalau kedua angka ', C.ink], ['3 atau lebih,', GRN]], 0, -85, 50);
    if (t > T.law) { rich(g, 'k-4', [['angka kecil pangkat angka besar', C.ink]], 0, 5, 48); richP(g, 'k-5', [['contoh: ', GREY], ['P{3}{4}', YEL], [' > ', C.ink], ['P{4}{3}', COLB]], 0, 100, 50); }
    g.restore(); }
  if (t > T.pasti) stampWord(g, x, sy(1080), -4, t, T.pasti, 'PASTI MENANG!', 62, GRN);
}

// ---------------------------------------------------------------- challenge and CTA
function bonusCard(g, t) {
  const [x, y] = P.bonus; card(g, PAT.bonus, x, y, -1.5, t, T.bonus - .2);
  onCard(g, x, y, -1.5, t, T.bonus - .2, () => {
    pill(g, 'b-pill', 'TANTANGAN', 0, -300, 44, RED);
    richP(g, 'b-1', [['P{100}{101}', YEL], ['  atau  ', C.ink], ['P{101}{100}', COLB]], 0, -70, 104);
    rich(g, 'b-0', [['mana yang lebih besar?', C.ink]], 0, 40, 50);
    if (t > T.aturan) popRich(g, 'b-2', [['pakai ', C.ink], ['aturan tadi!', GRN]], 0, 135, 54, t, T.aturan);
    if (t > T.comment) { const k = 1 + .06 * Math.exp(-(t - T.comment) * 4) * Math.sin((t - T.comment) * 18);
      g.save(); g.translate(0, 250); g.scale(k, k); popRich(g, 'b-3', [['tulis ', C.ink], ['100', YEL], [' atau ', C.ink], ['101', COLB], [' di komentar ↓', C.ink]], 0, 0, 48, t, T.comment); g.restore(); }
  });
}
function ctaCard(g, t) {
  const [x, y] = P.cta; card(g, PAT.cta, x, y, 1.2, t, T.cta);
  onCard(g, x, y, 1.2, t, T.cta, () => {
    pill(g, 'c-pill', 'FOLLOW', 0, -200, 44, '#2D5F8A');
    rich(g, 'c-1', [['Follow', RED]], 0, -70, 96);
    rich(g, 'c-2', [['untuk matematika seru', C.ink]], 0, 40, 56);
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
  [T.toRace, ...hostAtPlace('budi')], [T.toRace + .9, ...hostAtPlace('r1')], [T.toWhy, ...hostAtPlace('r1')], [T.toWhy + 1.0, ...hostAtPlace('why')],
  [T.toTable, ...hostAtPlace('why')], [T.toTable + 1.0, ...hostAtPlace('r2')], [T.toRule, ...hostAtPlace('r2')], [T.toRule + .8, ...hostAtPlace('trap')],
  [T.toBack, ...hostAtPlace('trap')], [T.toBack + 1.0, ...hostAtPlace('budi')], [T.toBonus, ...hostAtPlace('budi')], [T.toBonus + 1.0, ...hostAtPlace('bonus')],
  [T.cta - .5, ...hostAtPlace('bonus')], [T.cta + .4, ...hostAtPlace('cta')], [DUR, ...hostAtPlace('cta')]];
function hostAt(t) {
  let i = 1; while (i < HOSTK.length - 1 && t > HOSTK[i][0]) i++;
  const a = HOSTK[i - 1], b = HOSTK[i], u = EASE.io(clamp((t - a[0]) / (b[0] - a[0]), 0, 1)), k = lerp(a[3], b[3], u);
  return [lerp(a[1], b[1], u), lerp(a[2], b[2], u) - (u > 0 && u < 1 && (a[1] !== b[1] || a[2] !== b[2]) ? Math.sin(Math.PI * u) * 260 * k : 0), k];
}
function hostPoseName(t) {
  if (t < 2.4) return 'think';
  if (t < T.toBudi) return 'pointyou';
  if (t < T.toRace) return 'present';                     // the guessing game
  if (t < T.lead) return 'pointer';                       // the race starts
  if (t < T.extra) return 'confused';                     // 9 leads all the way
  if (t < T.win) return 'idea';                           // one more step
  if (t < T.toWhy) return 'cheer';
  if (t < T.toTable) return 'pointer';
  if (t < T.t1b) return 'think';                          // is it always?
  if (t < T.t2b + .5) return 'wrong';                     // lose, tie
  if (t < T.toRule) return 'thumbs';
  if (t < T.pasti) return 'present';
  if (t < T.toBonus) return 'clap';                       // ice cream for Ani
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
  if (near(v, 'r1')) raceScene(g, tq);
  if (near(v, 'why')) whyCard(g, tq);
  if (near(v, 'r2')) tableScene(g, tq);
  if (near(v, 'trap')) ruleScene(g, tq);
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
  [[0, 'intro'], [T.toBudi, 'go'], [T.toRace, 'run'], [T.toWhy, 'meet'], [T.toTable, 'tree'], [T.toRule, 'answer'], [T.bonus, 'bonus'], [T.cta, 'cta'], [T.out, 'end']].forEach(([t, name]) => E(t, 'sec', { name }));
  E(0, 'room', { d: DUR }); if (ALIGN) E(VO_OFF, 'vo', { id: 'full' });
  const move = (t0, d = 1.0, pan = 0) => { E(t0, 'swish', { d, pan }); E(t0 + .1, 'hop', { pan }); };
  move(T.toBudi, .9, .3); E(T.ice, 'pop'); E(T.bPick, 'slapS', { pan: -.3 }); E(T.aPick, 'slapS', { pan: .3 });
  move(T.toRace, .9, -.3);
  [T.s1, T.s2, T.ff, T.ff + .4, T.ff + .8, T.ff + 1.2, T.ff + 1.6, T.s8].forEach(t0 => E(t0, 'tick', { pan: -.3 }));
  [T.s1b, T.s2b, T.ff + .2, T.ff + .6, T.ff + 1.0, T.ff + 1.4, T.ff + 1.8, T.s8b].forEach(t0 => E(t0, 'tick', { pan: .3 }));
  E(T.lead, 'pop', { pan: -.3 }); E(T.dash, 'dep', { key: 'A', m: 7 }); E(T.x8, 'swish', { d: .4 }); E(T.s9, 'stamp'); E(T.s9 + .1, 'chime'); E(T.win, 'slapS');
  move(T.toWhy, 1.0, .3); E(T.toWhy + .4, 'slap'); E(T.barA, 'swish', { d: .9 }); E(T.barB, 'swish', { d: 1.1 }); E(T.barB2, 'pop'); E(T.wres, 'slapS'); E(T.wres + .1, 'chime');
  move(T.toTable, 1.0, -.3); E(T.q, 'slapS');
  [T.t1L, T.t1R, T.t2, T.t2 + 1.0, T.t3L, T.t3R, T.t4, T.t4 + .25].forEach(t0 => E(t0, 'pop'));
  E(T.t1b, 'stamp'); E(T.t2b, 'slapS'); E(T.t3b, 'slapS'); E(T.t3b + .05, 'chime'); E(T.t4 + .5, 'slapS'); E(T.t5, 'pop');
  move(T.toRule, .8, .3); E(T.notAll, 'stamp'); E(T.exc, 'slapS'); E(T.cond, 'slap'); E(T.law, 'pop'); E(T.pasti, 'stamp'); E(T.pasti + .1, 'chime');
  move(T.toBack, 1.0, -.3); E(T.give, 'swish', { d: .8 }); E(T.give + .8, 'chime'); E(T.balas, 'pop');
  move(T.toBonus, 1.0, -.3); E(T.bonus, 'slap'); E(T.aturan, 'pop'); E(T.comment, 'pop');
  E(T.cta - .5, 'swish', { d: .8 }); E(T.cta - .4, 'hop', { pan: .3 }); E(T.cta + .2, 'slap');
  E(T.out, 'pageout', { d: 1.6 });
  return ev.sort((a, b) => a.t - b.t);
}

// ---------------------------------------------------------------- boot
async function boot() {
  await Promise.all([document.fonts.load('92px Lilita', 'TRIK MANA LEBIH BESAR 0123456789 ×→…²?!−.,'), document.fonts.load('40px Fell', 'Angka'), document.fonts.load('62px OldStdB', '0123456789±–×=°/−+…?'),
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
