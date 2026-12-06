// HAWREIREI — Trik 2 Detik #7: × 5 kilat. Genap: bagi 2, tempel 0 (4628 × 5 = 23140; 68 × 5 = 340).
// Trap 47 × 5: 47 : 2 = 23 sisa 1 → "230" ✗ (7 × 5 = 35, the last digit must be 5) → ganjil: −1, bagi 2, tempel 5 → 235.
// Why: × 5 = × 10, lalu : 2 (470 : 2 = 235). Win 387 × 5 = 1935. Challenge 739 × 5 (= 3695). VOICED: beats = audio time (vo/el/align.json) + 0.3.
// Safe space: text inside x 60–1020, y 220–1560, x ≤ 940 below y 1000.
const DUR = 99.05;
window.DUR = DUR;
const T = { pull0: 7.43, toBudi: 7.53, guess: 9.8, simpan: 12.0, susun: 12.96, ani: 13.79, toR1: 16.6, head: 17.1, tA: 18.24, syA: 18.97, fA: 23.34, tB: 25.43, syB: 26.14, glue: 26.2, res: 26.9, save: 29.39, toR2: 30.76, h2: 32.05, tA2: 34.08, fA2: 35.05, tB2: 36.14, glue2: 36.6, toTrap: 38.18, h3: 40.09, tA3: 42.16, fA3: 43.47, sisa: 44.52, tB3: 45.59, glue3: 46.2, check: 48.86, salah: 53.4, odd: 54.37, odd2: 57.12, zero: 60.0, res3: 61.34, toWhy: 62.57, rect: 64.06, cut: 66.25, move: 67.7, join: 68.7, corner: 68.7, wres: 69.89, toBack: 71.1, w1: 76.42, w2: 79.88, win: 83.25, toBonus: 85.99, bonus: 86.69, hati: 90.46, comment: 92.58, cta: 94.2, out: 96.85, end: 98.15 };   // voiced: audio + VO_OFF 0.3
T.slow = T.susun; T.r2res = T.glue2; T.wrong = T.salah; T.fB = 1e9; T.fB2 = 1e9; T.fB3 = 1e9;
let VO_OFF = 0.3;
const SAY = {
  v01: { s: [1], p: ["4628 × 5 = ?", "Bisa jawab dalam 2 detik?"] },
  v02: { s: [1, 2], p: ["Budi mulai menghitung bersusun.", "8 × 5 = 40, simpan 4…", "Lama sekali."] },
  v03: { s: [1], p: ["Ani tertawa. Kali 5 itu gampang.", "Cukup dua langkah."] },
  v04: { s: [1], p: ["Pertama, bagi 2.", "4628 : 2 = 2314."] },
  v05: { s: [1, 2], p: ["Kedua, tempel 0.", "23140!", "Simpan dulu, biar nggak lupa."] },
  v06: { s: [1, 2], p: ["Coba lagi. 68 × 5.", "Dibagi 2, 34.", "Tempel 0, 340!"] },
  v07: { s: [1, 2], p: ["Budi coba sendiri: 47 × 5.", "Dibagi 2… 23, sisa 1.", "Tempel 0… 230?"] },
  v08: { s: [1, 2, 3, 4], p: ["Tunggu! 7 × 5 = 35.", "Ujungnya pasti 5, bukan 0. Salah!", "Kalau angkanya ganjil, kurangi 1 dulu.", "46 : 2 = 23.", "Lalu tempel 5. 235!"] },
  v09: { s: [1, 2], p: ["Kenapa bisa?", "Kali 5 sama dengan kali 10, lalu dibagi 2.", "470 : 2 = 235."] },
  v10: { s: [1, 2, 3], p: ["Dan sekarang, Budi juga bisa. 387 × 5.", "Ganjil, kurangi 1: 386.", "Bagi 2: 193.", "Tempel 5: 1935! Dalam 2 detik."] },
  v11: { s: [1, 2], p: ["Sekarang giliranmu. 739 × 5 = ?", "Hati-hati, ganjil atau genap?", "Tulis angkanya saja di komentar!"] },
  v12: { s: [], p: ["Follow untuk trik hitung cepat lainnya!"] },
};
const DRAFT = {"v01": [0.35, 5.26, [3.7]], "v02": [5.73, 12.2, [7.7, 11.34]], "v03": [12.67, 16.22, [15.36]], "v04": [16.69, 23.38, [18.18]], "v05": [23.85, 29.4, [25.16, 27.82]], "v06": [29.87, 37.18, [32.91, 35.08]], "v07": [37.65, 46.64, [41.03, 44.32]], "v08": [47.11, 61.58, [50.18, 52.9, 55.76, 58.8]], "v09": [62.05, 70.71, [63.17, 66.89]], "v10": [71.18, 86.95, [76.14, 79.9, 82.59]], "v11": [87.42, 95.74, [91.67, 93.84]], "v12": [96.21, 98.1, []]};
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
function kidSticker(g, key, x, fy, hgt, t, t0, ph) {
  const im = SPR['k_' + key]; if (!im) return; const s = hgt / im.height, u = t - t0;
  const pop = t0 > 0 && u >= 0 ? 1 + .09 * Math.exp(-u * 7) * Math.sin(Math.min(u, 3) * 18) : 1, sway = Math.sin(t * 1.9 + ph) * 1.6, bob = Math.abs(Math.sin(t * 2.6 + ph)) * 4;
  g.save(); g.translate(x, fy - bob); g.rotate(sway * D2R); g.scale(s * (2 - pop), s * pop); g.drawImage(im, -im.width / 2, -im.height); g.restore();
}

const SYp = (Y, sy) => Y - 960 + sy;

// ---------------------------------------------------------------- hook (frame 1 = thumbnail)
function hookCard(g, t) {
  drawCard(g, PAT.hook, { c: P.hook, rot: -1.2, h: 0 });
  g.save(); g.translate(...P.hook); g.rotate(-1.2 * D2R);
  pill(g, 'h-pill', 'TRIK 2 DETIK', 0, -285, 44, RED);
  const k = 1 + .05 * Math.sin(Math.max(0, t) * 7) * Math.exp(-Math.max(0, t) * .6);
  g.save(); g.translate(0, -60); g.scale(k, k); rich(g, 'h-1', [['4628', YEL], [' × ', C.ink], ['5', COLB], [' = ', C.ink], ['?', RED]], 0, 15, 140); g.restore();
  rich(g, 'h-2', [['tanpa kalkulator', C.ink]], 0, 105, 60);
  rich(g, 'h-3', [['bisa dalam ', C.ink], ['2 detik?', RED]], 0, 215, 66);
  g.restore();
  if (t < T.toBudi + 1) stopwatch(g, 300, 2235, 125, t % 2.6, null);
}

// ---------------------------------------------------------------- Budi does it the long way; Ani laughs. Later: Budi does 387 × 5 alone.
function budiScene(g, t, cam) {
  const [cx, cy] = P.budi, ky = cy + 80, bx = cx - 300, ax = cx + 320, won = t > T.win, back = t > T.toBack - 1, fy = ky + 290, SH = 560, vis = t < T.cta - .4 || t > T.out;
  const bPose = won ? ['cheer', T.win] : back ? ['idea', T.toBack + .3] : t > T.susun ? ['sad', T.susun] : t > T.guess ? ['scratch', T.guess] : t > T.toBudi + .3 ? ['think', T.toBudi + .3] : ['idle', 0];
  const aPose = won ? ['wave', T.win + .15] : back ? ['idle', 0] : t > T.ani ? ['idea', T.ani] : ['idle', 0];
  drawLayer(g, cam, q => { kidSticker(q, 'budi_' + bPose[0], bx, fy, SH, t, bPose[1], 0); kidSticker(q, 'ani_' + aPose[0], ax, fy, SH, t, aPose[1], 1.3); });
  if (t < T.ani) { nameTag(g, 'budi', 'Budi', bx, ky - 305, COLB); nameTag(g, 'ani', 'Ani', ax, ky - 305, COLA); }
  const px = cx - 20, py = cy - 470;
  if (t > T.toBudi + .3 && vis) { const k = popIn(t, T.toBudi + .3, .25); g.save(); g.translate(px, py); g.rotate(2 * D2R); g.scale(k, k);
    g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 12; g.shadowOffsetX = 6; g.shadowOffsetY = 9; g.fillStyle = '#FBF8F0'; g.fillRect(-240, -200, 480, 400); g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(95,147,166,.45)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-230, -95 + i * 64); g.lineTo(230, -95 + i * 64); g.stroke(); }
    const line = (id, s, y, col, t0) => { if (t < t0) return; const u = clamp((t - t0) / .4, 0, 1); g.save(); g.beginPath(); g.rect(-230, y - 50, 460 * u, 64); g.clip(); g.font = 'italic 52px OldStdIt'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(s, 0, y); g.restore(); noteText(g, id, s, -13 * s.length, y - 40, 13 * s.length, y + 6); };
    rich(g, 'b-head', [['coretan Budi', '#7B6A57']], 0, -145, 44);
    if (!back) { line('b-l1', '4628 × 5 = ?', -42, PEN, T.toBudi + .5); line('b-l2', '8 × 5 = 40', 22, PEN, T.guess); line('b-l3', 'simpan 4 …', 86, RED, T.simpan); }
    else { line('b-w1', won ? '387 × 5 = 1935' : '387 × 5 = ?', -42, won ? GRN : PEN, T.toBack + .3); line('b-w2', 'ganjil: 386', 22, PEN, T.w1); line('b-w3', '386 : 2 = 193', 86, PEN, T.w2); }
    g.restore(); }
  if (won && vis) stampWord(g, cx + 175, cy - 280, -6, t, T.win, '2 DETIK!', 52, GRN);
}

// ---------------------------------------------------------------- one example: step tiles → slide together → glued result
function gluePair(g, id, t, x, sy, o) {   // o: a, b (strings), tGlue, colA, colB, size, fromA, fromB
  if (t < o.tGlue) return; const u = EASE.io(clamp((t - o.tGlue) / .55, 0, 1)), S = o.size, k = popIn(t, o.tGlue + .5, .25);
  g.save(); g.font = `${S}px Lilita`; const wa = g.measureText(o.a).width, wb = g.measureText(o.b).width; g.restore();
  const xa = x - (wa + wb) / 2 + wa / 2, xb = x + (wa + wb) / 2 - wb / 2;
  const sc = u < 1 ? .6 + .4 * u : k;
  if (u >= 1) { g.save(); g.translate(x, sy); g.scale(sc, sc); rich(g, id + 'ab', [[o.a, o.colA], [o.b, o.colB]], 0, 0, S); g.restore(); return; }
  g.save(); g.translate(lerp(o.fromA[0], xa, u), lerp(o.fromA[1], sy, u)); g.scale(sc, sc); rich(g, id + 'a', [[o.a, o.colA]], 0, 0, S); g.restore();
  g.save(); g.translate(lerp(o.fromB[0], xb, u), lerp(o.fromB[1], sy, u)); g.scale(sc, sc); rich(g, id + 'b', [[o.b, o.colB]], 0, 0, S); g.restore();
}
function example(g, id, t, [x, Y], o) {
  const sy = s => SYp(Y, s), ax = x + (o.ax ?? -210), bx = x + (o.bx ?? 210);
  mathSlip(g, id + '-h', o.q + ' = ?', x, sy(280), -1.5, t, o.head, { size: 64, dy: 60 });
  if (o.sa && t > o.tsa) popRich(g, id + '-sa', o.sa, x, sy(420), 54, t, o.tsa);
  if (o.sb && t > o.tsb) popRich(g, id + '-sb', o.sb, x, sy(505), 54, t, o.tsb);
  const glued = t >= o.tGlue;
  if (!glued) { flipTile(g, id + '-A', o.A[0], o.A[1], ax, sy(680), t, o.tA, o.fA, C.ink, YEL); flipTile(g, id + '-B', o.B[0], o.B[1], bx, sy(680), t, o.tB, o.fB, COLB, COLB); }
  gluePair(g, id + '-g', t, x, sy(920), { a: o.A[1], b: o.gB || o.B[1], tGlue: o.tGlue, colA: o.wrong ? RED : YEL, colB: o.wrong ? RED : (o.colB || COLB), size: 150, fromA: [ax, sy(680)], fromB: [bx, sy(680)] });
}
const STEP1 = [['1. ', C.ink], ['bagi 2', YEL]], STEP2 = [['2. ', C.ink], ['tempel 0', COLB]];

// ---------------------------------------------------------------- 4628 × 5
function mainScene(g, t) {
  const [x, Y] = P.r1, sy = s => SYp(Y, s); if (t < T.toR1 - .6) return;
  example(g, 'r1', t, P.r1, { q: '4628 × 5', head: T.head, sa: STEP1, tsa: T.syA, sb: STEP2, tsb: T.syB, A: ['4628 : 2', '2314'], B: ['0', '0'], ax: -90, bx: 340, tA: T.tA, fA: T.fA, tB: T.tB, fB: T.fB, tGlue: T.glue });
  if (t > T.res) popRich(g, 'r1-r', [['4628 × 5 = ', C.ink], ['23140', GRN]], x, sy(1110), 56, t, T.res + .3);
  if (t > T.save) { const k = popIn(t, T.save, .3); g.save(); g.translate(x + 400, sy(300)); g.rotate(6 * D2R); g.scale(k * .8, k * .8);
    g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 10; g.shadowOffsetX = 5; g.shadowOffsetY = 8; g.fillStyle = '#FBF3DF'; g.beginPath(); g.roundRect(-78, -82, 156, 164, 18); g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); g.fillStyle = RED; g.beginPath(); g.moveTo(-26, -58); g.lineTo(26, -58); g.lineTo(26, 18); g.lineTo(0, -2); g.lineTo(-26, 18); g.closePath(); g.fill(); g.lineWidth = 4; g.stroke();
    g.font = '34px Lilita'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = C.ink; g.fillText('SIMPAN', 0, 62); noteText(g, 'r1-save', 'SIMPAN', -60, 34, 60, 70); g.restore(); }
}
// ---------------------------------------------------------------- 68 × 5
function secondScene(g, t) {
  const [x, Y] = P.r2, sy = s => SYp(Y, s); if (t < T.toR2 - .6) return;
  example(g, 'r2', t, P.r2, { q: '68 × 5', head: T.h2, sa: STEP1, tsa: T.h2 + .5, sb: STEP2, tsb: T.h2 + .9, A: ['68 : 2', '34'], B: ['0', '0'], ax: -150, bx: 250, tA: T.tA2, fA: T.fA2, tB: T.tB2, fB: T.fB2, tGlue: T.glue2 });
  if (t > T.glue2 + .5) stampWord(g, x, sy(1110), -4, t, T.glue2 + .5, '340!', 60, GRN);
}
// ---------------------------------------------------------------- 47 × 5: "230" ✗ → ganjil: −1, bagi 2, tempel 5 → 235
function trapScene(g, t) {
  const [x, Y] = P.trap, sy = s => SYp(Y, s); if (t < T.toTrap - .6 || t > T.toWhy + 1.1) return;
  const fixed = t > T.zero;
  example(g, 'r3', t, P.trap, { q: '47 × 5', head: T.h3, A: ['47 : 2', '23'], B: ['0', '0'], ax: -150, bx: 250, gB: fixed ? '5' : '0', colB: fixed ? GRN : COLB, wrong: !fixed && t > T.salah,
    sa: [['ganjil: ', C.ink], ['47 − 1 = 46', RED]], tsa: T.odd, sb: [['46 : 2 = 23, ', C.ink], ['tempel 5', GRN]], tsb: T.odd2, tA: T.tA3, fA: T.fA3, tB: T.tB3, fB: T.fB3, tGlue: T.glue3 });
  if (t > T.sisa && t < T.glue3) popRich(g, 'r3-s', [['sisa 1', RED]], x - 150, sy(820), 46, t, T.sisa);
  if (t > T.check && !fixed) mathSlip(g, 'r3-c', '7 × 5 = 35 → ujung 5', x, sy(1100), 1.5, t, T.check, { size: 54, dy: 60, bg: '#FBF3DF' });
  if (t > T.salah && !fixed) stampWord(g, x + 300, sy(930), -8, t, T.salah, 'SALAH!', 56);
  if (t > T.res3) popRich(g, 'r3-r', [['47 × 5 = ', C.ink], ['235', GRN]], x, sy(1110), 56, t, T.res3);
}

// ---------------------------------------------------------------- why: × 5 = × 10, lalu : 2
function whyCard(g, t) {
  const [x, y] = P.why; card(g, PAT.why, x, y, 1, t, T.toWhy + .4);
  onCard(g, x, y, 1, t, T.toWhy + .4, () => {
    pill(g, 'w-pill', 'KENAPA BISA?', 0, -430, 44);
    if (t < T.rect) return;
    const bw = 160, bh = 110, xs = [-360, -180, 0, 180, 360], mv = EASE.io(clamp((t - T.move) / 1.0, 0, 1));
    for (let r = 0; r < 2; r++) xs.forEach((bxx, i) => {
      const n = r * 5 + i, k = popIn(t, T.rect + n * .06, .2); if (k <= 0) return;
      const yy = (r ? -150 : -280) + (r ? mv * 40 : 0);
      g.save(); g.globalAlpha = r ? 1 - .8 * mv : 1; g.translate(bxx, yy); g.scale(k, k);
      g.fillStyle = r ? '#CFE3F5' : '#F6E7B0'; g.beginPath(); g.roundRect(-bw / 2, -bh / 2, bw, bh, 12); g.fill();
      g.lineWidth = r === 0 && mv > 0 ? 5 + 3 * mv : 5; g.strokeStyle = r === 0 && mv > 0 ? GRN : C.ink; g.stroke();
      rich(g, 'w-b' + n, [['47', C.ink]], 0, 22, 62); g.restore();
    });
    if (t > T.cut) { const u = clamp((t - T.cut) / .4, 0, 1); g.save(); g.globalAlpha = 1 - mv; g.strokeStyle = RED; g.lineWidth = 6; g.setLineDash([18, 12]); g.beginPath(); g.moveTo(-460, -215); g.lineTo(-460 + 920 * u, -215); g.stroke(); g.restore(); }
    if (t > T.rect + .7) popRich(g, 'w-1', [['47 × 10 = ', C.ink], ['470', '#B8962E']], 0, 60, 58, t, T.rect + .7);
    if (t > T.cut) popRich(g, 'w-2', [['lalu ', C.ink], [': 2', RED]], 0, 160, 58, t, T.cut);
    if (t > T.wres) popRich(g, 'w-3', [['470 : 2 = ', C.ink], ['235', GRN]], 0, 270, 60, t, T.wres);
    if (t > T.wres + .6) popRich(g, 'w-4', [['jadi 47 × 5 = ', C.ink], ['235', GRN]], 0, 370, 52, t, T.wres + .6);
  });
}

// ---------------------------------------------------------------- challenge and CTA
function bonusCard(g, t) {
  const [x, y] = P.bonus; card(g, PAT.bonus, x, y, -1.5, t, T.bonus - .2);
  onCard(g, x, y, -1.5, t, T.bonus - .2, () => {
    pill(g, 'b-pill', 'TANTANGAN', 0, -300, 44, RED);
    stopwatch(g, 330, -285, 54, ((t - T.bonus) % 2.6), null);
    rich(g, 'b-1', [['739', YEL], [' × ', C.ink], ['5', COLB], [' = ', C.ink], ['?', RED]], 0, -60, 140);
    if (t > T.hati) popRich(g, 'b-2', [['hati-hati: ', C.ink], ['ganjil', RED], [' atau ', C.ink], ['genap?', COLB]], 0, 100, 54, t, T.hati);
    if (t > T.comment) { const k = 1 + .06 * Math.exp(-(t - T.comment) * 4) * Math.sin((t - T.comment) * 18);
      g.save(); g.translate(0, 250); g.scale(k, k); popRich(g, 'b-3', [['tulis ', C.ink], ['angkanya saja', RED], [' di komentar ↓', C.ink]], 0, 0, 48, t, T.comment); g.restore(); }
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
function flipTile(g, id, a, b, x, y, t, tA, tF, colA, colB) {
  if (t < tA - .1) return; const f = clamp((t - tF + .12) / .24, 0, 1), txt = f > .5 ? b : a, w = lerp(tw(a), tw(b), EASE.io(f));
  tile(g, id, txt, x, y, { w, col: f > .5 ? colB : colA, flip: Math.max(.04, Math.abs(Math.cos(Math.PI * f))), k: popIn(t, tA, .22) });
}
function gridRect(g, x, y, w, h, fill, u) {
  g.save(); g.fillStyle = fill; g.fillRect(x, y, w, h); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.strokeStyle = 'rgba(43,34,25,.10)'; g.lineWidth = 1; for (let i = u; i < w; i += u) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i, y + h); g.stroke(); } for (let i = u; i < h; i += u) { g.beginPath(); g.moveTo(x, y + i); g.lineTo(x + w, y + i); g.stroke(); }
  g.restore(); g.save(); g.lineWidth = 5; g.strokeStyle = C.ink; g.strokeRect(x, y, w, h); g.restore();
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
  if (near(v, 'r1')) mainScene(g, tq);
  if (near(v, 'r2')) secondScene(g, tq);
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
  move(T.toBudi, .9, .3); E(T.toBudi + .3, 'slapS'); E(T.guess, 'scribble', { d: .4 }); E(T.susun + .2, 'scribble', { d: .4 }); E(T.ani, 'pop', { pan: .3 });
  const ex = (head, tA, fA, tB, fB, glue) => { E(head, 'slapS'); E(tA, 'pop', { pan: -.2 }); E(fA - .1, 'swish', { d: .25, pan: -.2 }); E(tB, 'pop', { pan: .2 }); E(fB - .1, 'swish', { d: .25, pan: .2 }); E(glue, 'swish', { d: .5 }); E(glue + .5, 'slapS'); };
  move(T.toR1, .9, -.3); ex(T.head, T.tA, T.fA, T.tB, T.fB, T.glue); E(T.syA, 'pop'); E(T.syB, 'pop'); E(T.res, 'chime'); E(T.res + .3, 'pop'); E(T.save, 'pop', { pan: .3 });
  move(T.toR2, .9, 0); ex(T.h2, T.tA2, T.fA2, T.tB2, T.fB2, T.glue2); E(T.glue2 + .5, 'stamp'); E(T.glue2 + .6, 'chime');
  move(T.toTrap, .9, .3); ex(T.h3, T.tA3, T.fA3, T.tB3, T.fB3, T.glue3); E(T.check, 'slapS'); E(T.salah - .3, 'swish', { d: .3 }); E(T.salah, 'stamp'); E(T.zero, 'pop'); E(T.res3, 'slapS'); E(T.res3 + .1, 'chime');
  move(T.toWhy, 1.0, -.3); E(T.toWhy + .4, 'slap'); E(T.rect, 'pop'); E(T.cut, 'tick'); E(T.move, 'swish', { d: 1.0 }); E(T.move + 1.0, 'slapS'); E(T.join, 'pop'); E(T.corner, 'pop'); E(T.wres, 'slapS'); E(T.wres + .1, 'chime');
  E(T.toBack, 'swish', { d: 1.0 }); E(T.toBack + .1, 'hop'); for (let i = 0; i < 3; i++) E(T.win - 2 + i * .7, 'tick', { pan: .4 }); E(T.win, 'stamp'); E(T.win + .05, 'chime');
  move(T.toBonus, 1.0, -.3); E(T.bonus, 'slap'); E(T.hati, 'pop'); E(T.comment, 'pop');
  E(T.cta - .5, 'swish', { d: .8 }); E(T.cta - .4, 'hop', { pan: .3 }); E(T.cta + .2, 'slap');
  E(T.out, 'pageout', { d: 1.6 });
  E(T.sisa, 'pop', { pan: -.2 }); E(T.odd, 'pop'); E(T.odd2, 'pop'); E(T.w1, 'scribble', { d: .4 }); E(T.w2, 'scribble', { d: .4 });
  return ev.filter(e => e.t < DUR - .05).sort((a, b) => a.t - b.t);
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
  await Promise.all([...['idle', 'scratch', 'think', 'idea', 'wow', 'cheer', 'sad', 'card', 'wave', 'give'].flatMap(p => ['budi', 'ani'].map(w => load('k_' + w + '_' + p, `stickers/${w}_${p}.png`))), ...[0, 1, 2, 3, 4, 5].map(i => load('a' + i, `sprites/hw_${i}.png`)), ...Array.from({ length: 30 }, (_, i) => load('b' + (i + 1), `sprites30/p${String(i + 1).padStart(2, '0')}.png`))]);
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
