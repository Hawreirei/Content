// HAWREIREI — Trik Jari: perkalian 6–10 pakai jari (realistic 3D hands, hands/*.png). 7 × 8 = 56, trap 6 × 6 = 36 (not 2016), 9 × 9 = 81. Challenge 7 × 6 (= 42).
// Subtract 5 from each number and raise that many fingers. Standing fingers add → tens; folded fingers multiply → add.
// VOICED: beats = audio time (vo/el/align.json) + 0.3. Safe space: text inside x 60–1020, y 220–1560, x ≤ 940 below y 1000.
const DUR = 88.2;
window.DUR = DUR;
const T = { pull0: 4.95, toBudi: 5.05, doubt: 9.6, aniUp: 13.55, toR1: 15.0, fist: 16.51, minusL: 18.81, poseL: 20.9, minusR: 22.8, poseR: 25.03, up: 27.06, sumUp: 28.68, fifty: 31.91, dn: 32.99, prod: 34.97, sum1: 37.75, res1: 39.26, save: 40.43, toR2: 41.85, pose2: 43.0, up2: 44.67, dn2: 48.03, glue: 51.5, salah: 55.81, res2: 61.13, toR3: 62.0, pose3: 64.6, up3: 65.79, dn3: 69.1, res3: 71.96, toBack: 73.0, win: 73.9, toBonus: 75.7, bonus: 76.39, hint: 77.72, hati: 79.53, comment: 81.95, cta: 83.55, out: 86.3, end: 87.4, join: 71.96 };   // voiced: audio + VO_OFF 0.3
let VO_OFF = 0.3;
const SAY = {
  v01: { s: [1], p: ["Lupa 7 × 8?", "Tenang, jawabannya ada di jarimu."] },
  v02: { s: [1, 2], p: ["Budi sedang mengerjakan PR.", "7 × 8… 54? Atau 56?", "Dia ragu."] },
  v03: { s: [1], p: ["Ani mengangkat kedua tangannya.", "Caranya: kurangi 5 dari setiap angka."] },
  v04: { s: [1], p: ["7 − 5 = 2. Angkat 2 jari di tangan kiri.", "8 − 5 = 3. Angkat 3 jari di tangan kanan."] },
  v05: { s: [1, 2], p: ["Hitung jari yang berdiri.", "2 + 3 = 5.", "Itu puluhan: 50."] },
  v06: { s: [1], p: ["Sekarang jari yang terlipat.", "3 dan 2. Kalikan: 6."] },
  v07: { s: [1, 2], p: ["50 + 6…", "56!", "Simpan dulu, biar nggak lupa."] },
  v08: { s: [1, 2, 3], p: ["Budi langsung coba 6 × 6.", "Jari berdiri, 1 + 1, 20.", "Jari terlipat, 4 × 4, 16.", "Tempel… 2016?"] },
  v09: { s: [1, 2], p: ["6 × 6 kok dua ribu?", "Salah! Dijumlahkan, bukan ditempel.", "20 + 16 = 36."] },
  v10: { s: [1, 2, 3], p: ["Sekarang yang paling besar: 9 × 9.", "Jari berdiri, 4 + 4, 80.", "Jari terlipat, 1 × 1, 1.", "81!"] },
  v11: { s: [], p: ["Dan sekarang, Budi tidak pernah ragu lagi."] },
  v12: { s: [1, 2], p: ["Sekarang giliranmu. 7 × 6, pakai jari.", "Hati-hati, ingat jebakan tadi!", "Tulis angkanya saja di komentar!"] },
  v13: { s: [], p: ["Follow untuk trik hitung cepat lainnya!"] },
};
const DRAFT = {
  v01: [0.35, 4.29, [2.22]],
  v02: [4.76, 11.44, [6.80, 10.75]],
  v03: [11.91, 16.71, [14.12]],
  v04: [17.18, 24.22, [20.77]],
  v05: [24.69, 29.64, [26.39, 28.09]],
  v06: [30.11, 33.71, [31.98]],
  v07: [34.18, 38.78, [35.88, 37.23]],
  v08: [39.25, 49.18, [41.64, 44.55, 47.46]],
  v09: [49.65, 56.84, [51.87, 54.08]],
  v10: [57.31, 67.24, [60.39, 63.47, 66.03]],
  v11: [67.71, 70.12, []],
  v12: [70.59, 77.95, [73.84, 76.06]],
  v13: [78.42, 80.32, []],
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
  [T.toR2, ...CAMP.r1], [T.toR2 + .9, ...CAMP.r2, 'io'], [T.toR3, ...CAMP.r2], [T.toR3 + 1.1, ...CAMP.trap, 'io'],
  [T.toBack, ...CAMP.trap], [T.toBack + 1.0, ...CAMP.budi, 'io'], [T.toBonus, ...CAMP.budi], [T.toBonus + 1.0, ...CAMP.bonus, 'io'], [T.cta - .5, ...CAMP.bonus], [T.cta + .4, ...CAMP.cta, 'io'],
  [T.out, ...CAMP.cta], [T.end, 1130, 2300, .29, 'io'], [DUR, 1130, 2300, .285, 'lin'],
];
function camAt(t) {
  let i = 1; while (i < CAM.length - 1 && t > CAM[i][0]) i++;
  const a = CAM[i - 1], b = CAM[i], u = EASE[b[4] || 'io'](clamp((t - a[0]) / (b[0] - a[0]), 0, 1));
  const f = [lerp(a[1], b[1], u), lerp(a[2], b[2], u)], z = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u));
  let sx = 0, sy = 0, sr = 0;
  for (const [t0, am] of [[T.res1, 5], [T.salah, 7], [T.res2, 6], [T.join, 4], [T.win, 5]]) { const s = shake(t, t0, am); sx += s[0]; sy += s[1]; sr += s[2]; }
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
// 3D cut-out kids (Budi, Ani): image parts from a parts sheet + meta.json pivots; 2-bone IK arms.
const K3 = { img: {}, meta: null };
async function loadKids3(base) {
  K3.meta = await fetch(base + 'meta.json').then(r => r.json());
  await Promise.all(Object.keys(K3.meta).map(async k => { const im = new Image(); im.src = base + k + '.png'; await im.decode(); K3.img[k] = im; }));
}
const R2D = 180 / Math.PI;
function limb(g, key, J, ang, s, mirror) {   // place pivot p at J, turn so p→d points along ang (radians)
  const m = K3.meta[key], im = K3.img[key]; if (!im) return;
  const vx = (m.d[0] - m.p[0]) * (mirror ? -1 : 1), vy = m.d[1] - m.p[1];
  g.save(); g.translate(J[0], J[1]); g.rotate(ang - Math.atan2(vy, vx)); const ks = s * (m.scale || 1); g.scale(mirror ? -ks : ks, ks); g.drawImage(im, -m.p[0], -m.p[1]); g.restore();
}
const llen = key => { const m = K3.meta[key]; return Math.hypot(m.d[0] - m.p[0], m.d[1] - m.p[1]) * (m.scale || 1); };
function ik2(S, H, L1, L2, bend) {   // returns [upper angle, fore angle]
  let dx = H[0] - S[0], dy = H[1] - S[1], D = Math.hypot(dx, dy); const Dm = Math.min(Math.max(D, Math.abs(L1 - L2) + 1), L1 + L2 - .5);
  const base = Math.atan2(dy, dx), a = Math.acos(clampK((L1 * L1 + Dm * Dm - L2 * L2) / (2 * L1 * Dm), -1, 1));
  const ua = base + bend * a, E = [S[0] + Math.cos(ua) * L1, S[1] + Math.sin(ua) * L1];
  return [ua, Math.atan2(H[1] - E[1], H[0] - E[0]), E];
}
function clampK(v, a, b) { return Math.max(a, Math.min(b, v)); }
// o: { head: 'n'|'worried'|'shout'|'wow', hA/hB: [x,y] hand targets (world) or null for rest, handA/handB: 'open'|'point'|'fist', headRot (deg), bob }
function drawKid3(g, who, x, yFoot, s, o = {}) {
  const T = K3.meta[who + '_torso'], legL = llen(who + '_leg_A') + 18;
  const T0 = [x - T.neck[0] * s, yFoot - (T.hipA[1] + legL) * s - (o.bob || 0)], J = p => [T0[0] + p[0] * s, T0[1] + p[1] * s];
  // legs
  limb(g, who + '_leg_A', J(T.hipA), (90 + (o.legA ?? 3)) / R2D, s, false);
  limb(g, who + '_leg_B', J(T.hipB), (90 - (o.legB ?? 3)) / R2D, s, false);
  const sides = { A: { sh: J(T.shA), rest: 103, ua: who + '_uarm_A' }, B: { sh: J(T.shB), rest: 77, ua: who + '_uarm_B' } };
  const plan = {};
  for (const sd of ['A', 'B']) {
    const S = sides[sd], kind = (sd === 'A' ? o.handA : o.handB) || 'open';
    const fk = who + '_farm_' + (kind === 'open' ? (sd === 'A' ? 'open' : 'open2') : kind), mir = kind !== 'open' && sd === 'A';
    const L1 = llen(S.ua) * s, L2 = llen(fk) * s, H = sd === 'A' ? o.hA : o.hB;
    let ua, fa, E;
    if (H) [ua, fa, E] = ik2(S.sh, H, L1, L2, sd === 'A' ? 1 : -1);
    else { ua = S.rest / R2D; E = [S.sh[0] + Math.cos(ua) * L1, S.sh[1] + Math.sin(ua) * L1]; fa = (S.rest + (sd === 'A' ? -6 : 6)) / R2D; }
    plan[sd] = { S, ua, fa, E, fk, mir };
  }
  for (const sd of ['A', 'B']) { const p = plan[sd]; limb(g, p.fk, p.E, p.fa, s, p.mir); }
  g.save(); g.drawImage(K3.img[who + '_torso'], T0[0], T0[1], T.w * s, T.h * s); g.restore();
  for (const sd of ['A', 'B']) { const p = plan[sd]; limb(g, p.S.ua, p.S.sh, p.ua, s, false); }
  // head: chin sits on the neck
  const hk = who + '_head_' + (o.head || 'n'), hm = K3.meta[hk], N = J(T.neck);
  g.save(); g.translate(N[0], N[1] + 34 * s); g.rotate((o.headRot || 0) / R2D); g.scale(s * (o.pop || 1), s * (o.pop || 1)); g.drawImage(K3.img[hk], -hm.chin[0], -hm.chin[1]); g.restore();
  return { neck: N, shA: sides.A.sh, shB: sides.B.sh, top: [N[0], N[1] - hm.chin[1] * s] };
}

const SYp = (Y, sy) => Y - 960 + sy;
const GREY = '#A79C8C';

// ---------------------------------------------------------------- realistic 3D hands (hands/*.png, bottom-aligned at the wrist)
// poses: [[t, key], …] — the last key whose t has passed is shown; a switch pops with a small bounce and crossfade
function hand(g, poses, x, yb, s, t) {
  let i = 0; while (i + 1 < poses.length && t >= poses[i + 1][0]) i++;
  const [t0, key] = poses[i], prev = i > 0 ? poses[i - 1][1] : null, u = clamp((t - t0) / .16, 0, 1), k = 1 + .07 * Math.exp(-(t - t0) * 7) * Math.sin(clamp(t - t0, 0, 9) * 16) * (i > 0 ? 1 : 0);
  const draw = (kk, a) => { const im = SPR['h_' + kk]; if (!im) return; const w = im.width * s, h = im.height * s; g.save(); g.globalAlpha *= a; g.translate(x, yb); g.scale(-k, k);   // mirrored: each image becomes the other hand (thumbs outward)
    g.shadowColor = 'rgba(30,20,10,.25)'; g.shadowBlur = 14; g.shadowOffsetX = -6; g.shadowOffsetY = 8; g.drawImage(im, -w / 2, -h, w, h); g.restore(); };
  if (prev && u < 1) draw(prev, 1 - u); draw(key, prev ? u : 1);
}
function chip(g, id, text, x, y, col, t, t0) { if (t < t0) return; const k = popIn(t, t0, .22); g.save(); g.translate(x, y); g.scale(k, k); pill(g, id, text, 0, 0, 30, col); g.restore(); }
// one example: labels over the hands, chips under them, the two count rows and the sum
function example(g, id, t, [x, Y], o) {
  const sy = s => SYp(Y, s), XL = x - 220, XR = x + 220, YB = sy(965);
  mathSlip(g, id + '-h', o.q + ' = ?', x, sy(280), -1.5, t, o.head, { size: 64, dy: 60 });
  const lab = (side, n, up, tm) => { const lx = side ? XR : XL, col = side ? COLB : YEL;
    if (tm == null || t < tm) popRich(g, id + '-n' + side, [['' + n, col]], lx, sy(410), 84, t, o.head + .2);
    else popRich(g, id + '-m' + side, [['' + n, col], [' − 5 = ', C.ink], ['' + up, col]], lx, sy(410), 58, t, tm); };
  lab(0, o.a, o.a - 5, o.minusL); lab(1, o.b, o.b - 5, o.minusR);
  hand(g, o.posesL, XL, YB, 1.28, t); hand(g, o.posesR, XR, YB, 1.28, t);
  const ua = o.a - 5, ub = o.b - 5, da = 5 - ua, db = 5 - ub;
  if (t > o.up && t < o.dn) { chip(g, id + '-cl', ua + ' berdiri', XL, sy(1005), '#B8962E', t, o.up); chip(g, id + '-cr', ub + ' berdiri', XR, sy(1005), '#B8962E', t, o.up); }
  if (t > o.dn) { chip(g, id + '-dl', da + ' terlipat', XL, sy(1005), '#4F7FAE', t, o.dn); chip(g, id + '-dr', db + ' terlipat', XR, sy(1005), '#4F7FAE', t, o.dn); }
  if (t > o.rowU) popRich(g, id + '-ru', [['berdiri: ', '#B8962E'], [ua + ' + ' + ub + ' = ' + (ua + ub) + (t > o.tens ? ' → ' + (ua + ub) * 10 : ''), C.ink]], x, sy(1085), 52, t, o.rowU);
  if (t > o.rowD) popRich(g, id + '-rd', [['terlipat: ', '#4F7FAE'], [da + ' × ' + db + ' = ' + da * db, C.ink]], x, sy(1170), 52, t, o.rowD);
}

// ---------------------------------------------------------------- hook (frame 1 = thumbnail)
function hookCard(g, t) {
  drawCard(g, PAT.hook, { c: P.hook, rot: -1.2, h: 0 });
  g.save(); g.translate(...P.hook); g.rotate(-1.2 * D2R);
  pill(g, 'h-pill', 'TRIK JARI', 0, -285, 44, RED);
  const k = 1 + .05 * Math.sin(Math.max(0, t) * 7) * Math.exp(-Math.max(0, t) * .6);
  g.save(); g.translate(0, -60); g.scale(k, k); rich(g, 'h-1', [['7', YEL], [' × ', C.ink], ['8', COLB], [' = ', C.ink], ['?', RED]], 0, 15, 150); g.restore();
  rich(g, 'h-2', [['lupa perkalian?', C.ink]], 0, 105, 60);
  rich(g, 'h-3', [['jawabannya ada di ', C.ink], ['jarimu!', RED]], 0, 215, 64);
  g.restore();
}

// ---------------------------------------------------------------- Budi's homework, Ani lifts her hands
function budiScene(g, t, cam) {
  const [cx, cy] = P.budi, ky = cy + 80, S = .7, m = S / .5, bx = cx - 300, ax = cx + 320, won = t > T.win, unsure = t > T.toBudi && !won && t < T.toR1 + 1;
  const fy = ky + 290, KS = .58, bobB = Math.abs(Math.sin(t * 2.6)) * 5, bobA = Math.abs(Math.sin(t * 2.6 + 1.3)) * 5, m3 = 1.4;
  drawLayer(g, cam, q => {
    drawKid3(q, 'budi', bx, fy, KS, won ? { head: 'wow', handA: 'fist', handB: 'fist', hA: [bx - 130, ky - 380 + Math.sin(t * 9) * 14], hB: [bx + 130, ky - 380 - Math.sin(t * 9) * 14] }
      : unsure ? { head: 'worried', headRot: -5, hB: [bx + 100 + Math.sin(t * 13) * 6, ky - 215] } : { head: 'n', bob: bobB });
    drawKid3(q, 'ani', ax, fy, KS, t > T.aniUp && t < T.toR1 + 1 ? { head: 'n', hA: [ax - 130, ky - 380], hB: [ax + 130, ky - 380] }
      : won ? { head: 'wow', hA: [ax - 130, ky - 380], hB: [ax + 130, ky - 380] } : { head: 'n', bob: bobA });
  });
  if (t < T.aniUp) { nameTag(g, 'budi', 'Budi', bx, ky - 365, COLB); nameTag(g, 'ani', 'Ani', ax, ky - 365, COLA); }
  const px = cx - 20, py = cy - 530, vis = t < T.cta - .4 || t > T.out;
  if (t > T.toBudi + .3 && vis) { const k = popIn(t, T.toBudi + .3, .25); g.save(); g.translate(px, py); g.rotate(2 * D2R); g.scale(k, k);
    g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 12; g.shadowOffsetX = 6; g.shadowOffsetY = 9; g.fillStyle = '#FBF8F0'; g.fillRect(-240, -200, 480, 400); g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(95,147,166,.45)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-230, -95 + i * 64); g.lineTo(230, -95 + i * 64); g.stroke(); }
    rich(g, 'b-head', [['PR matematika', '#7B6A57']], 0, -145, 44);
    const line = (id, s, y, col) => { g.save(); g.font = 'italic 52px OldStdIt'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(s, 0, y); g.restore(); noteText(g, id, s, -13 * s.length, y - 40, 13 * s.length, y + 6); };
    line('b-l1', '6 × 7 = 42', -42, PEN);
    if (won) line('b-l2', '7 × 8 = 56 ✓'.replace(' ✓', ''), 22, GRN);
    else { line('b-l2', '7 × 8 = ', 22, PEN); if (t > T.doubt) { const blink = Math.floor((t - T.doubt) * 2.2) % 2; line('b-l3', blink ? '54?' : '56?', 90, RED); } }
    g.restore(); }
  if (won && vis) stampWord(g, cx + 150, cy - 400, -6, t, T.win, 'YAKIN!', 54, GRN);
}

// ---------------------------------------------------------------- 7 × 8
function handsScene(g, t) {
  const [x, Y] = P.r1, sy = s => SYp(Y, s); if (t < T.toR1 - .6) return;
  example(g, 'r1', t, P.r1, { q: '7 × 8', a: 7, b: 8, head: T.toR1 + .6, minusL: T.minusL, minusR: T.minusR,
    posesL: [[0, 'open_a'], [T.fist, 'fist_a'], [T.poseL, 'two_a']], posesR: [[0, 'open_b'], [T.fist + .08, 'fist_b'], [T.poseR, 'three_b']],
    up: T.up, dn: T.dn, rowU: T.sumUp, tens: T.fifty, rowD: T.prod });
  if (t > T.sum1) popRich(g, 'r1-s', [['50 + 6 = ', C.ink], [t > T.res1 ? '56' : '…', GRN]], x, sy(1262), 62, t, T.sum1);
  if (t > T.res1) stampWord(g, x + 260, sy(1255), -6, t, T.res1, '56!', 56, GRN);
  if (t > T.save) { const k = popIn(t, T.save, .3); g.save(); g.translate(x + 400, sy(300)); g.rotate(6 * D2R); g.scale(k * .8, k * .8);
    g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 10; g.shadowOffsetX = 5; g.shadowOffsetY = 8; g.fillStyle = '#FBF3DF'; g.beginPath(); g.roundRect(-78, -82, 156, 164, 18); g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); g.fillStyle = RED; g.beginPath(); g.moveTo(-26, -58); g.lineTo(26, -58); g.lineTo(26, 18); g.lineTo(0, -2); g.lineTo(-26, 18); g.closePath(); g.fill(); g.lineWidth = 4; g.stroke();
    g.font = '34px Lilita'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = C.ink; g.fillText('SIMPAN', 0, 62); noteText(g, 'r1-save', 'SIMPAN', -60, 34, 60, 70); g.restore(); }
}

// ---------------------------------------------------------------- 6 × 6: Budi glues 2016 ✗ → 20 + 16 = 36
function trapScene(g, t) {
  const [x, Y] = P.r2, sy = s => SYp(Y, s); if (t < T.toR2 - .6) return;
  example(g, 'r2', t, P.r2, { q: '6 × 6', a: 6, b: 6, head: T.toR2 + .5, minusL: T.pose2 - .3, minusR: T.pose2 - .3,
    posesL: [[0, 'fist_a'], [T.pose2, 'one_a']], posesR: [[0, 'fist_b'], [T.pose2 + .08, 'one_b']],
    up: T.up2, dn: T.dn2, rowU: T.up2, tens: T.up2 + .9, rowD: T.dn2 + .3 });
  const fixed = t > T.salah + .9;
  if (t > T.glue && !fixed) popRich(g, 'r2-g', [['20', '#B8962E'], ['16', '#4F7FAE'], [' ?', RED]], x - 60, sy(1262), 74, t, T.glue);
  if (t > T.salah && !fixed) stampWord(g, x + 240, sy(1255), -7, t, T.salah, 'SALAH!', 58);
  if (fixed) popRich(g, 'r2-f', [['20 + 16 = ', C.ink], [t > T.res2 ? '36' : '…', GRN]], x, sy(1262), 62, t, T.salah + .9);
}

// ---------------------------------------------------------------- 9 × 9
function nineScene(g, t) {
  const [x, Y] = P.trap, sy = s => SYp(Y, s); if (t < T.toR3 - .6) return;
  example(g, 'r3', t, P.trap, { q: '9 × 9', a: 9, b: 9, head: T.toR3 + .6, minusL: T.pose3 - .4, minusR: T.pose3 - .4,
    posesL: [[0, 'fist_a'], [T.pose3, 'four_a']], posesR: [[0, 'fist_b'], [T.pose3 + .08, 'four_b']],
    up: T.up3, dn: T.dn3, rowU: T.up3, tens: T.up3 + 1.0, rowD: T.dn3 + .3 });
  if (t > T.res3) popRich(g, 'r3-s', [['80 + 1 = ', C.ink], ['81', GRN]], x, sy(1262), 62, t, T.res3);
  if (t > T.res3) stampWord(g, x + 260, sy(1255), -6, t, T.res3 + .1, '81!', 56, GRN);
}

// ---------------------------------------------------------------- challenge
function bonusCard(g, t) {
  const [x, y] = P.bonus; card(g, PAT.bonus, x, y, -1.5, t, T.bonus - .2);
  onCard(g, x, y, -1.5, t, T.bonus - .2, () => {
    pill(g, 'b-pill', 'TANTANGAN', 0, -300, 44, RED);
    rich(g, 'b-1', [['7', YEL], [' × ', C.ink], ['6', COLB], [' = ', C.ink], ['?', RED]], 0, -158, 110);
    if (t > T.hint) popRich(g, 'b-2', [['pakai ', C.ink], ['jarimu!', RED]], 0, -44, 48, t, T.hint);
    hand(g, [[0, 'two2_a']], -120, 235, .62, t); hand(g, [[0, 'one2_b']], 120, 235, .62, t);
    if (t > T.hati && t < T.comment) popRich(g, 'b-4', [['hati-hati ', C.ink], ['simpanannya!', RED]], 0, 280, 40, t, T.hati);
    if (t > T.comment) { const k = 1 + .06 * Math.exp(-(t - T.comment) * 4) * Math.sin((t - T.comment) * 18);
      g.save(); g.translate(0, 335); g.scale(k, k); popRich(g, 'b-3', [['tulis ', C.ink], ['angkanya saja', RED], [' di komentar ↓', C.ink]], 0, 0, 46, t, T.comment); g.restore(); }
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
  [T.toR3, ...hostAtPlace('r2')], [T.toR3 + 1.1, ...hostAtPlace('trap')],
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
  if (t < T.aniUp) return 'confused';                     // 54 or 56?
  if (t < T.toR1) return 'idea';
  if (t < T.up) return 'present';                         // subtract 5, raise fingers
  if (t < T.res1) return 'pointer';
  if (t < T.toR2) return 'thumbs';
  if (t < T.glue) return 'present';                       // 6 × 6
  if (t < T.salah) return 'think';
  if (t < T.res2) return 'wrong';
  if (t < T.toR3) return 'pointer';
  if (t < T.res3) return 'present';
  if (t < T.toBack) return 'pointer';
  if (t < T.toBonus) return 'cheer';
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
  if (near(v, 'r1')) handsScene(g, tq);
  if (near(v, 'r2')) trapScene(g, tq);
  if (near(v, 'trap')) nineScene(g, tq);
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
  [[0, 'intro'], [T.toBudi, 'go'], [T.toR1, 'run'], [T.toR2, 'meet'], [T.salah, 'tree'], [T.toR3, 'answer'], [T.bonus, 'bonus'], [T.cta, 'cta'], [T.out, 'end']].forEach(([t, name]) => E(t, 'sec', { name }));
  E(0, 'room', { d: DUR }); if (ALIGN) E(VO_OFF, 'vo', { id: 'full' });
  const move = (t0, d = 1.0, pan = 0) => { E(t0, 'swish', { d, pan }); E(t0 + .1, 'hop', { pan }); };
  move(T.toBudi, .9, .3); E(T.toBudi + .3, 'slapS'); E(T.doubt, 'pop'); E(T.aniUp, 'pop', { pan: .3 });
  move(T.toR1, .9, -.3); E(T.toR1 + .6, 'slapS'); E(T.fist, 'pop'); E(T.minusL, 'slapS', { pan: -.3 }); E(T.poseL, 'pop', { pan: -.3 }); E(T.minusR, 'slapS', { pan: .3 }); E(T.poseR, 'pop', { pan: .3 });
  E(T.up, 'pop'); E(T.sumUp, 'slapS'); E(T.fifty, 'pop'); E(T.dn, 'pop'); E(T.prod, 'slapS'); E(T.sum1, 'slapS'); E(T.res1, 'stamp'); E(T.res1 + .1, 'chime'); E(T.save, 'pop', { pan: .3 });
  move(T.toR2, .9, .3); E(T.toR2 + .5, 'slapS'); E(T.pose2, 'pop'); E(T.up2, 'pop'); E(T.dn2, 'pop'); E(T.glue, 'slapS'); E(T.salah - .3, 'swish', { d: .3 }); E(T.salah, 'stamp'); E(T.salah + .9, 'slapS'); E(T.res2, 'chime');
  move(T.toR3, 1.1, .3); E(T.toR3 + .6, 'slapS'); E(T.pose3, 'pop'); E(T.up3, 'pop'); E(T.dn3, 'pop'); E(T.res3, 'stamp'); E(T.res3 + .1, 'chime');
  E(T.toBack, 'swish', { d: 1.0 }); E(T.toBack + .1, 'hop'); E(T.win, 'stamp'); E(T.win + .05, 'chime');
  move(T.toBonus, 1.0, -.3); E(T.bonus, 'slap'); E(T.hint, 'pop'); E(T.hati, 'pop'); E(T.comment, 'pop');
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
  buildPuppets(); LAYER = canvas(W, H); await loadKids3('kids/');
  const load = async (key, src) => { const im = new Image(); im.src = src; await im.decode(); SPR[key] = im; };
  await Promise.all([...['open_a', 'open_b', 'fist_a', 'fist_b', 'one_a', 'one_b', 'two_a', 'three_b', 'four_a', 'four_b', 'two2_a', 'one2_b'].map(k => load('h_' + k, `hands/${k}.png`)), ...[0, 1, 2, 3, 4, 5].map(i => load('a' + i, `sprites/hw_${i}.png`)), ...Array.from({ length: 30 }, (_, i) => load('b' + (i + 1), `sprites30/p${String(i + 1).padStart(2, '0')}.png`))]);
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
