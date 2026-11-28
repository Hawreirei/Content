// HAWREIREI — "Photo finish" (English). A beats B by 10 m, B beats C by 10 m in a 100 m race; by how much does A beat C? (SSC MTS 2022)
// Concept: two polaroid photo finishes pinned on the paper (Amy–Ben, Ben–Chloe) and an empty third frame "Amy vs Chloe?".
// Most say 20 → guess in 3 s → "take the third photo": all three run, the shutter clicks as Amy finishes → Ben 90, Chloe 81: 19 m.
// Where did 1 m go: Chloe is 10 m behind Ben only when Ben reaches the line; here Ben has run 90, so the gap is 9 m.
// 100 squares: Ben loses a row (10), Chloe a column of what's left (9) → 19; "20" counts the corner twice. Steady pace assumed.
// Back to the wall: the third polaroid fills in, credit SSC MTS 2022. Challenge 20 m + 10 m (= 28, pinned). Safe space: x 60–1020, y 220–1560, x ≤ 940 below y 1000.
const DUR = 79.5;
window.DUR = DUR;
const T = {   // film seconds, set from vo/el/align.json (voice segment + VO_OFF 0.3)
  pull0: 0.3, p1: 3.16, p2: 5.45, q: 7.8, ph: 8.8, most: 10.3, guess: 14.9, sw: 16.2,
  toRace: 19.4, go: 21.0, click: 24.85, tagB: 26.42, tagC: 28.6, gap19: 29.6,
  why1: 32.3, note1: 34.5, note2: 38.7, gap9: 42.9,
  toGrid: 44.4, gsq: 45.3, row: 47.13, col: 49.13, total: 53.9, corner: 54.7, note: 57.14,
  toAns: 59.8, photo3: 61.1, ssc: 62.0, ans: 64.97,
  toBonus: 66.15, bonus: 66.6, comment: 72.77, cta: 74.4, out: 76.6, end: 78.0,
};
let VO_OFF = 0.3;
const SAY = {
  v01: { s: [1, 2, 3], p: ['Two races, two photo finishes.', 'Amy beats Ben by 10 m.', 'Ben beats Chloe by 10 m.', 'So if Amy races Chloe, how far ahead is Amy?'] },
  v02: { s: [1], p: ['Most people say 20.', 'Ten plus ten. Sounds obvious.'] },
  v03: { s: [1], p: ['Before I show you,', 'make your guess. You’ve got three seconds.'] },
  v04: { s: [2], p: ['Let’s take the third photo. All three run together…', 'and the camera clicks the moment Amy crosses the line.'] },
  v05: { s: [3], p: ['Ben is at 90. And Chloe? 81.', 'Amy wins by 19, not 20!'] },
  v06: { s: [1, 2, 3], p: ['So where did one metre go?', 'Chloe ends 10 m behind Ben only when Ben reaches the line.', 'In this photo, Ben is still 10 m short.', 'Over his 90 m, Chloe drops back just 9.'] },
  v07: { s: [1, 2, 4, 6], p: ['Picture 100 squares for Amy’s run.', 'Ben loses one row of ten.', 'Chloe loses a column, but only nine squares are left in it.', 'Ten plus nine: nineteen.', 'Twenty counts this corner square twice.'] },
  v08: { p: ['This assumes everyone runs at a steady pace.'] },
  v09: { s: [1], p: ['This one appeared in India’s SSC MTS exam in 2022.', 'The answer: 19 m.'] },
  v10: { s: [1, 3, 4], p: ['Now you try.', 'Amy beats Ben by 20 m, Ben beats Chloe by 10.', 'How far ahead is Amy?', 'Drop just the number below!'] },
  v11: { p: ['Follow for more puzzles like this!'] },
};
const DRAFT = {
  v01: [.3, 13.3, [2.4, 5.3, 8.0]], v02: [13.7, 17.7, [15.6]], v03: [18.1, 22.1, [20.4]], v04: [22.5, 31.0, [26.4]], v05: [31.4, 37.8, [35.6]],
  v06: [38.2, 53.0, [40.4, 45.4, 49.0]], v07: [53.4, 67.6, [56.8, 59.4, 63.6, 65.4]], v08: [68.0, 71.6, []], v09: [72.0, 79.6, [77.4]],
  v10: [80.0, 89.8, [81.0, 84.2, 86.8]], v11: [90.2, 92.8, []],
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
const NAMES = ['Amy', 'Ben', 'Chloe'];
const SHEET = { x0: -140, y0: -1000, x1: 2400, y1: 6200 };
const YEL = '#F2B632', COLA = '#E2A93B', COLB = '#4F86B5', COLC = '#5E9A5A', RED = '#C8463A', PEN = '#2D5F8A', GRN = '#2D7A3E';
const RUNCOL = [COLA, COLB, COLC];
const P = { hook: [540, 1640], race: [540, 3600], grid: [540, 5200], bonus: [540, 150], cta: [1700, 150] };
const PAT = {};
const CAMP = { hook: [540, 2000, 1.0], race: [540, 3600, 1.0], grid: [540, 5160, 1.0], bonus: [540, 190, .85], cta: [1700, 190, .85] };
const SHF = { hook: 1040, race: 2640 };   // world y = screen y + SH[...] while the camera rests there
const CAM = [
  [0, ...CAMP.hook], [T.toRace, ...CAMP.hook], [T.toRace + 1.0, ...CAMP.race, 'io'], [T.toGrid, ...CAMP.race], [T.toGrid + 1.0, ...CAMP.grid, 'io'],
  [T.toAns, ...CAMP.grid], [T.toAns + .6, 540, 3600, .4, 'io'], [T.toAns + 1.3, ...CAMP.hook, 'io'],
  [T.toBonus, ...CAMP.hook], [T.toBonus + 1.0, ...CAMP.bonus, 'io'], [T.cta - .5, ...CAMP.bonus], [T.cta + .4, ...CAMP.cta, 'io'],
  [T.out, ...CAMP.cta], [T.end, 1130, 2300, .29, 'io'], [DUR, 1130, 2300, .285, 'lin'],
];
function camAt(t) {
  let i = 1; while (i < CAM.length - 1 && t > CAM[i][0]) i++;
  const a = CAM[i - 1], b = CAM[i], u = EASE[b[4] || 'io'](clamp((t - a[0]) / (b[0] - a[0]), 0, 1));
  const f = [lerp(a[1], b[1], u), lerp(a[2], b[2], u)], z = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u));
  let sx = 0, sy = 0, sr = 0;
  for (const [t0, am] of [[T.click, 6], [T.gap19, 4], [T.corner, 4], [T.ans, 4]]) { const s = shake(t, t0, am); sx += s[0]; sy += s[1]; sr += s[2]; }
  return { z, f, sx, sy, sr };
}
function viewOf(cam) { const hw = W / 2 / cam.z, hh = H / 2 / cam.z; return { x0: cam.f[0] - hw, x1: cam.f[0] + hw, y0: cam.f[1] - hh, y1: cam.f[1] + hh }; }
function near(v, k, r = 1000) { const [x, y] = P[k]; return x + r > v.x0 && x - r < v.x1 && y + r > v.y0 && y - r < v.y1; }
let FRL = .8;   // stacked fractions in Lilita lines: numerator/denominator size relative to the line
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
  const [, n, d] = s.match(/F\{(.*?)\}\{(.*?)\}/), fs = size * FRL;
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

function face(g, x, y, r, i, t, run) {
  const bob = run ? Math.sin(t * 22 + i) * 4 : 0, rot = run ? Math.sin(t * 11 + i * 2) * .08 : 0;
  g.save(); g.translate(x, y + bob); g.rotate(rot);
  g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 8; g.shadowOffsetX = 4; g.shadowOffsetY = 6;
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = RUNCOL[i]; g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke();
  const s = r * .78; g.beginPath(); g.arc(0, 0, s, 0, 7); g.fillStyle = ['#C99467', '#B98055', '#D2A074'][i]; g.fill(); g.lineWidth = 3; g.stroke();
  g.fillStyle = '#231C18';
  if (i === 0) { g.beginPath(); g.arc(0, -s * .05, s, Math.PI * 1.05, Math.PI * 1.95); g.quadraticCurveTo(0, -s * .45, -s * .95, -s * .25); g.fill(); g.beginPath(); g.ellipse(s * .95, -s * .1, s * .22, s * .45, .3, 0, 7); g.fill(); }
  if (i === 1) { g.beginPath(); g.arc(0, 0, s, Math.PI * 1.08, Math.PI * 1.92); g.quadraticCurveTo(0, -s * .55, -s * .92, -s * .4); g.fill(); }
  if (i === 2) { g.beginPath(); g.arc(0, -s * .05, s, Math.PI * 1.05, Math.PI * 1.95); g.quadraticCurveTo(0, -s * .4, -s * .95, -s * .25); g.fill();
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * s * 1.05, s * .15, s * .2, s * .38, sx * .4, 0, 7); g.fill(); } g.fillStyle = RED; for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * s * .95, -s * .2, s * .12, 0, 7); g.fill(); } }
  g.fillStyle = '#231C18'; for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * s * .32, s * .12, s * .1, 0, 7); g.fill(); }
  g.strokeStyle = '#231C18'; g.lineWidth = 3; g.beginPath(); g.arc(0, s * .32, s * .25, .2, Math.PI - .2); g.stroke();
  g.restore();
}

// ---------------------------------------------------------------- helpers
const NM = arr => arr.map(s => [s, s === 'Amy' ? COLA : s === 'Ben' ? COLB : s === 'Chloe' ? COLC : C.ink]);
const fadeIn = (t, t0) => clamp((t - t0) / .3, 0, 1);
const HY = y => y + SHF.hook, RY = y => y + SHF.race;
function polaroid(g, x, y, w, h, rot, k, photo, cap, id, dashed) {
  if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot * D2R); g.scale(k, k);
  if (!dashed) { g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 16; g.shadowOffsetX = 6; g.shadowOffsetY = 10; g.fillStyle = '#FDFBF6'; g.fillRect(-w / 2, -h / 2, w, h); g.shadowColor = 'transparent';
    g.lineWidth = 3; g.strokeStyle = 'rgba(43,34,25,.5)'; g.strokeRect(-w / 2, -h / 2, w, h); }
  else { g.fillStyle = 'rgba(251,248,240,.55)'; g.fillRect(-w / 2, -h / 2, w, h); g.setLineDash([16, 10]); g.lineWidth = 5; g.strokeStyle = 'rgba(43,34,25,.55)'; g.strokeRect(-w / 2, -h / 2, w, h); g.setLineDash([]); }
  const pw = w - 36, ph = h - 120;
  g.save(); g.translate(-pw / 2, -h / 2 + 18); g.beginPath(); g.rect(0, 0, pw, ph); g.clip(); if (photo) photo(pw, ph); g.restore();
  if (!dashed) { g.lineWidth = 2; g.strokeStyle = 'rgba(43,34,25,.4)'; g.strokeRect(-pw / 2, -h / 2 + 18, pw, ph); }
  g.fillStyle = 'rgba(232,210,150,.75)'; g.save(); g.translate(0, -h / 2 + 4); g.rotate(-3 * D2R); g.fillRect(-60, -16, 120, 32); g.restore();   // tape
  if (cap) rich(g, id, cap, 0, h / 2 - 42, cap.size || 32);
  g.restore();
}
// a finish-line snapshot: only the last 30 m, lanes with runners, a gap bracket
function snap(g, pw, ph, lanes, br) {
  g.fillStyle = '#5B5F63'; g.fillRect(0, 0, pw, ph); const n = lanes.length, lh = ph / n, px = m => 16 + (m - 70) / 30 * (pw - 46);
  g.strokeStyle = 'rgba(251,243,223,.8)'; g.lineWidth = 3; for (let k = 1; k < n; k++) { g.beginPath(); g.moveTo(0, k * lh); g.lineTo(pw, k * lh); g.stroke(); }
  for (const m of [70, 80, 90]) { g.strokeStyle = 'rgba(251,243,223,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(px(m), 0); g.lineTo(px(m), ph); g.stroke(); }
  for (let i = 0; i < Math.ceil(ph / 14); i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#FBF3DF' : '#231C18'; g.fillRect(px(100) + j * 14 - 14, i * 14, 14, 14); }
  const r = Math.min(lh * .34, 40);
  lanes.forEach(([i, m], k) => face(g, px(m) - r, (k + .5) * lh, r, i, 0, false));
  if (br) { const [k, m0, label, col] = br, y = (k + .5) * lh + r + 10, x0 = px(m0), x1 = px(100) - 4; g.strokeStyle = col; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0, y - 9); g.lineTo(x0, y + 9); g.moveTo(x0, y); g.lineTo(x1, y); g.moveTo(x1, y - 9); g.lineTo(x1, y + 9); g.stroke();
    g.fillStyle = '#FBF8F0'; g.beginPath(); g.roundRect((x0 + x1) / 2 - 40, y - 46, 80, 32, 9); g.fill(); g.lineWidth = 3; g.stroke();
    g.font = '24px Lilita'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(label, (x0 + x1) / 2, y - 22); }
}

// ---------------------------------------------------------------- the wall of photos (frame 1 = thumbnail; also the answer)
function hookScene(g, t) {
  pill(g, 'h-pill', 'PHOTO FINISH', 540, HY(272), 44, RED);
  rich(g, 'h-q1', NM(['Amy', ' vs ', 'Chloe']), 540, HY(372), 74);
  rich(g, 'h-q2', [['how far ahead is Amy?', RED]], 540, HY(445), 52);
  const pulse = t0 => t > t0 && t < t0 + .6 ? 1 + .06 * Math.sin(Math.PI * (t - t0) / .6) : 1;
  polaroid(g, 280, HY(700), 440, 420, -4, pulse(T.p1), (pw, ph) => snap(g, pw, ph, [[0, 100], [1, 90]], [1, 90, '10 m', RED]), NM(['Amy', ' beats ', 'Ben', ' by 10 m']), 'h-c1');
  polaroid(g, 800, HY(712), 440, 420, 3, pulse(T.p2), (pw, ph) => snap(g, pw, ph, [[1, 100], [2, 90]], [1, 90, '10 m', RED]), NM(['Ben', ' beats ', 'Chloe', ' by 10 m']), 'h-c2');
  if (t < T.photo3) {
    polaroid(g, 540, HY(1105), 300, 300, 0, pulse(T.ph), null, null, null, true);
    g.save(); g.font = '120px Lilita'; g.textAlign = 'center'; g.fillStyle = 'rgba(43,34,25,.45)'; g.fillText('?', 540, HY(1130)); g.restore();
    rich(g, 'h-c3', NM(['Amy', ' vs ', 'Chloe']), 540, HY(1228), 30);
    if (t > T.most && t < T.toRace + 1) mathSlip(g, 'h-20', '10 + 10 = 20?', 540, HY(1085), -4, t, T.most, { size: 52, dy: 60, bg: '#FBE3DC' });
    if (t > T.sw && t < T.toRace + 1) stopwatch(g, 850, HY(1140), 62, clamp(t - T.sw, 0, 3) * 10 / 3, null);
  } else {
    const k = popIn(t, T.photo3, .35);
    polaroid(g, 540, HY(1100), 400, 340, -2, k, (pw, ph) => snap(g, pw, ph, [[0, 100], [2, 81]], [1, 81, '19 m', GRN]), NM(['Amy', ' beats ', 'Chloe', ' by 19 m']), 'h-c3b');
    if (t > T.ssc) { const kk = popIn(t, T.ssc, .25); g.save(); g.translate(800, HY(965)); g.rotate(6 * D2R); g.scale(kk, kk); pill(g, 'h-ssc', 'SSC MTS 2022', 0, 0, 30, '#2D5F8A'); g.restore(); }
    if (t > T.ans) stampWord(g, 835, HY(1185), -6, t, T.ans, '19 m ✓', 46, GRN);
  }
}

// ---------------------------------------------------------------- the third photo: a live race, left to right
const LY = [812, 932, 1052].map(RY), XS = 210, xm = m => XS + 7.4 * m;
function trackBase(g) {
  g.save(); g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 14; g.shadowOffsetY = 8; g.fillStyle = '#5B5F63'; g.fillRect(120, RY(752), 900, 360); g.restore();
  g.save(); for (let i = 0; i < 420; i++) { const sx = 120 + (i * 137.5) % 900, sy = RY(752) + (i * 89.3) % 360; g.fillStyle = i % 3 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.10)'; g.fillRect(sx, sy, 3, 3); } g.restore();
  g.save(); g.strokeStyle = 'rgba(251,243,223,.85)'; g.lineWidth = 4; for (let k = 0; k <= 3; k++) { g.beginPath(); g.moveTo(120, RY(752 + k * 120)); g.lineTo(1020, RY(752 + k * 120)); g.stroke(); }
  for (let m = 0; m <= 100; m += 10) { g.strokeStyle = m % 50 === 0 ? 'rgba(251,243,223,.9)' : 'rgba(251,243,223,.35)'; g.lineWidth = m % 50 === 0 ? 5 : 2; g.beginPath(); g.moveTo(xm(m), RY(752)); g.lineTo(xm(m), RY(1112)); g.stroke(); }
  for (let i = 0; i < 18; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#FBF3DF' : '#231C18'; g.fillRect(xm(100) + j * 20 - 20, RY(752 + i * 20), 20, 20); }
  g.restore();
}
function runner(g, i, m, t, moving) {
  const x = xm(m) - 50, y = LY[i]; face(g, x, y, 48, i, t, moving);
  g.save(); g.font = '26px Lilita'; const w = g.measureText(NAMES[i]).width + 20; g.translate(x - 50 - w / 2 - 6, y); g.fillStyle = RUNCOL[i]; g.beginPath(); g.roundRect(-w / 2, -18, w, 36, 18); g.fill();
  g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke(); g.fillStyle = '#FBF3DF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(NAMES[i], 0, 2); g.restore();
}
function gapBar(g, id, i, m0, m1, label, col, t, t0) {
  const u = clamp((t - t0) / .35, 0, 1); if (u <= 0) return; const x0 = xm(m0), x1 = xm(m1) - (m1 === 100 ? 6 : 0), y = LY[i] + 36;
  g.save(); g.globalAlpha = u; g.strokeStyle = col; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y - 12); g.lineTo(x0, y + 12); g.moveTo(x0, y); g.lineTo(x1, y); g.moveTo(x1, y - 12); g.lineTo(x1, y + 12); g.stroke();
  const w = 84, cx = (x0 + x1) / 2 - 6; g.fillStyle = '#FBF8F0'; g.beginPath(); g.roundRect(cx - w / 2, y - 60, w, 40, 10); g.fill(); g.lineWidth = 3; g.strokeStyle = col; g.stroke(); g.restore();
  g.save(); g.globalAlpha = u; rich(g, id, [[label, col]], cx, y - 29, 31); g.restore();
}
function raceU(t) { const s = clamp((t - T.go) / (T.click - T.go), 0, 1); return s < .6 ? s / .6 * .8 : .8 + .2 * EASE.o((s - .6) / .4); }
function raceScene(g, t) {
  if (t < T.toRace - .2) return;
  trackBase(g);
  for (let m = 0; m <= 100; m += 10) if (!(t > T.tagB && Math.abs(m - 90) < 5) && !(t > T.tagC && Math.abs(m - 80) < 5)) rich(g, 'tm' + m, [['' + m, '#7B6A57']], xm(m), RY(738), 30);
  const u = raceU(t), moving = t > T.go && t < T.click;
  [1, .9, .81].forEach((f, i) => runner(g, i, 100 * f * u, t, moving));
  // the photo frame that the shutter leaves behind
  if (t > T.click) { const k = clamp((t - T.click) / .3, 0, 1); g.save(); g.globalAlpha = k; g.strokeStyle = '#FDFBF6'; g.lineWidth = 22; g.strokeRect(108, RY(740), 924, 384);
    g.lineWidth = 3; g.strokeStyle = 'rgba(43,34,25,.5)'; g.strokeRect(97, RY(729), 946, 406); g.restore(); }
  if (t > T.tagB) { mk(g, 'kB', 1, 90, t, T.tagB, COLB, 686); }
  if (t > T.tagC) { mk(g, 'kC', 2, 81, t, T.tagC, RED, 736); }
  if (t > T.gap19 && t < T.why1) gapBar(g, 'g19', 2, 81, 100, '19 m', GRN, t, T.gap19);
  if (t > T.note2) { g.save(); g.globalAlpha = fadeIn(t, T.note2); g.strokeStyle = COLB; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(xm(90), LY[1]); g.lineTo(xm(90), LY[2] + 50); g.stroke(); g.restore(); }
  if (t > T.gap9) gapBar(g, 'g9', 2, 81, 90, '9 m', GRN, t, T.gap9);
  // notes on the paper above the track
  if (t > T.toGrid + 1.2) return;
  if (t < T.click) { pill(g, 'r-p', 'PHOTO 3 · ALL THREE', 540, RY(300), 44, '#2D5F8A'); return; }
  if (t < T.why1) {
    pill(g, 'r-p2', 'CLICK!', 540, RY(300), 50, RED);
    if (t > T.tagC) popRich(g, 'r-1', NM(['Ben', ' 90 m      ', 'Chloe', ' 81 m']), 540, RY(440), 58, t, T.tagC);
    if (t > T.gap19) popRich(g, 'r-2', [['Amy wins by ', C.ink], ['19 m', GRN]], 540, RY(570), 74, t, T.gap19);
    return;
  }
  pill(g, 'r-p3', 'WHERE DID 1 m GO?', 540, RY(300), 44, RED);
  if (t > T.note1) { popRich(g, 'r-3', NM(['Chloe', ' is 10 m behind ', 'Ben']), 540, RY(415), 46, t, T.note1); popRich(g, 'r-4', [['only when Ben reaches 100 m', '#7B6A57']], 540, RY(478), 42, t, T.note1 + .3); }
  if (t > T.note2) popRich(g, 'r-5', NM(['Here ', 'Ben', ' has run 90 m']), 540, RY(580), 50, t, T.note2);
  if (t > T.gap9) popRich(g, 'r-6', [['→ gap only ', C.ink], ['9 m', GRN]], 540, RY(660), 50, t, T.gap9);
}
function mk(g, id, i, m, t, t0, col, ty) {   // a distance flag on the scale above the track
  const k = popIn(t, t0, .25); if (k <= 0) return; const x = xm(m);
  g.save(); g.strokeStyle = col; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(x, RY(ty + 22)); g.lineTo(x, LY[i] - 50); g.stroke(); g.restore();
  g.save(); g.translate(x, RY(ty)); g.scale(k, k); g.fillStyle = col; g.beginPath(); g.roundRect(-46, -22, 92, 44, 12); g.fill(); g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke(); g.restore();
  rich(g, id, [[m + ' m', '#FBF3DF']], x, RY(ty + 12), 30);
}

// ---------------------------------------------------------------- 100 squares
function gridScene(g, t) {
  const [x, Y] = P.grid; if (t < T.toGrid) return;
  pill(g, 'q-pill', '100 SQUARES', x, Y - 700, 44, '#2D5F8A');
  const S = 66, X0 = x - 330, Y0 = Y - 540, rowU = clamp((t - T.row) / .6, 0, 1), colU = clamp((t - T.col) / .6, 0, 1);
  if (t < T.gsq) return;
  const k = popIn(t, T.gsq, .3); g.save(); g.translate(x, Y0 + 330); g.scale(k, k); g.translate(-x, -(Y0 + 330));
  for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) { const inRow = r === 9, inCol = c === 9 && r < 9, gone = inRow ? rowU : inCol ? colU : 0;
    g.fillStyle = `rgba(246,231,176,${1 - .75 * gone})`; g.fillRect(X0 + c * S, Y0 + r * S, S, S);
    if (gone > 0) { g.fillStyle = `rgba(${inRow ? '79,134,181' : '94,154,90'},${.25 * gone})`; g.fillRect(X0 + c * S, Y0 + r * S, S, S); } }
  g.strokeStyle = 'rgba(43,34,25,.35)'; g.lineWidth = 2; for (let i = 0; i <= 10; i++) { g.beginPath(); g.moveTo(X0 + i * S, Y0); g.lineTo(X0 + i * S, Y0 + 10 * S); g.stroke(); g.beginPath(); g.moveTo(X0, Y0 + i * S); g.lineTo(X0 + 10 * S, Y0 + i * S); g.stroke(); }
  g.lineWidth = 6; g.strokeStyle = C.ink; g.strokeRect(X0, Y0, 10 * S, 10 * S);
  if (t > T.corner) { const p = .5 + .5 * Math.sin((t - T.corner) * 8); g.fillStyle = `rgba(200,70,58,${.35 + .4 * p})`; g.fillRect(X0 + 9 * S, Y0 + 9 * S, S, S);
    g.save(); g.strokeStyle = RED; g.lineWidth = 6; g.setLineDash([12, 8]); g.strokeRect(X0 + 9 * S + 4, Y0 + 4, S - 8, 10 * S - 8); g.strokeRect(X0 + 4, Y0 + 9 * S + 4, 10 * S - 8, S - 8); g.restore(); }
  g.restore();
  if (t > T.row) popRich(g, 'q-r', [['−10', COLB]], X0 + 4.5 * S, Y0 + 9 * S + 50, 52, t, T.row + .3);
  if (t > T.col) popRich(g, 'q-c', [['−9', COLC]], X0 + 9.5 * S, Y0 + 4.5 * S + 18, 50, t, T.col + .3);
  if (t > T.corner) popRich(g, 'q-x', [['×2', '#FBF3DF']], X0 + 9.5 * S, Y0 + 9.5 * S + 17, 44, t, T.corner);
  if (t > T.corner + .3) popRich(g, 'q-2', [['twice?', RED]], X0 + 7.4 * S, Y0 + 8.5 * S + 16, 46, t, T.corner + .3);
  const parts = [['Amy ', COLA], ['100', C.ink]]; if (t > T.row) parts.push(['   Ben ', COLB], ['90', C.ink]); if (t > T.col) parts.push(['   Chloe ', COLC], ['81', C.ink]);
  popRich(g, 'q-n', parts, x, Y - 590, 54, t, T.gsq);
  if (t > T.total) stampWord(g, x, Y + 205, -3, t, T.total, 'lost: 10 + 9 = 19', 52, RED);
  if (t > T.note) mathSlip(g, 'q-note', '*steady pace for everyone', x, Y - 160, -1.5, t, T.note, { size: 42, dy: 60, fam: 'Fell' });
}

// ---------------------------------------------------------------- challenge and CTA
function bonusCard(g, t) {
  const [x, y] = P.bonus; card(g, PAT.bonus, x, y, -1.5, t, T.bonus - .2);
  onCard(g, x, y, -1.5, t, T.bonus - .2, () => {
    pill(g, 'b-pill', 'YOUR TURN', 0, -290, 44, RED);
    rich(g, 'b-1', NM(['Amy', ' beats ', 'Ben', ' by 20 m']), 0, -170, 60);
    rich(g, 'b-2', NM(['Ben', ' beats ', 'Chloe', ' by 10 m']), 0, -80, 60);
    rich(g, 'b-3', [['how far ahead is Amy?', RED]], 0, 30, 52);
    const k = t > T.comment ? 1 + .06 * Math.exp(-(t - T.comment) * 4) * Math.sin((t - T.comment) * 18) : 1;
    g.save(); g.translate(0, 175); g.scale(k, k); rich(g, 'b-4', [['drop ', C.ink], ['just the number', RED], [' below ↓', C.ink]], 0, 0, 48); g.restore();
  });
}
function ctaCard(g, t) {
  const [x, y] = P.cta; card(g, PAT.cta, x, y, 1.2, t, T.cta);
  onCard(g, x, y, 1.2, t, T.cta, () => {
    pill(g, 'c-pill2', 'FOLLOW', 0, -200, 44, '#2D5F8A');
    rich(g, 'c-1', [['Follow', RED]], 0, -70, 96);
    rich(g, 'c-2', [['for more puzzles', C.ink]], 0, 40, 56);
    rich(g, 'c-3', [['like this!', C.ink]], 0, 130, 56);
  });
}
// the camera flash (screen space)
function flash(g, t) { if (t < T.click || t > T.click + .5) return; g.save(); g.globalAlpha = 1 - (t - T.click) / .5; g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H); g.restore(); }
const CAP_BOTTOM = 1480, WM_Y = 1530;
function watermark(g, t) {
  const a = clamp((t - T.pull0 + .3) / .6, 0, 1); if (a <= 0) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .4 * a; g.font = '40px Lilita'; g.letterSpacing = '10px'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#FBF3DF'; g.strokeText('HAWREIREI', W / 2 + 5, WM_Y); g.fillStyle = C.ink; g.fillText('HAWREIREI', W / 2 + 5, WM_Y);
  g.letterSpacing = '0px'; noteText(g, 'wm', 'HAWREIREI', W / 2 - 180, WM_Y - 24, W / 2 + 190, WM_Y + 24); TXT[TXT.length - 1].pass = true; g.restore();
}


// ---------------------------------------------------------------- the host walks with the camera (screen x ~95, same screen size at every zoom)
const hostAtPlace = k => { const [cx, cy, z] = CAMP[k]; return [cx - 445 / z, cy + 330 / z, .72 * .85 / z]; };
const HOME = [870, 2330, 1];
const HOSTK = [[0, ...hostAtPlace('hook')], [T.toRace, ...hostAtPlace('hook')], [T.toRace + 1.0, ...hostAtPlace('race')], [T.toGrid, ...hostAtPlace('race')], [T.toGrid + 1.0, ...hostAtPlace('grid')],
  [T.toAns, ...hostAtPlace('grid')], [T.toAns + 1.3, ...hostAtPlace('hook')], [T.toBonus, ...hostAtPlace('hook')], [T.toBonus + 1.0, ...hostAtPlace('bonus')],
  [T.cta - .5, ...hostAtPlace('bonus')], [T.cta + .4, ...hostAtPlace('cta')], [DUR, ...hostAtPlace('cta')]];
function hostAt(t) {
  let i = 1; while (i < HOSTK.length - 1 && t > HOSTK[i][0]) i++;
  const a = HOSTK[i - 1], b = HOSTK[i], u = EASE.io(clamp((t - a[0]) / (b[0] - a[0]), 0, 1)), k = lerp(a[3], b[3], u);
  return [lerp(a[1], b[1], u), lerp(a[2], b[2], u) - (u > 0 && u < 1 && (a[1] !== b[1] || a[2] !== b[2]) ? Math.sin(Math.PI * u) * 260 * k : 0), k];
}
function hostPoseName(t) {
  if (t < T.q) return 'present';                          // the two photos
  if (t < T.most) return 'think';
  if (t < T.guess) return 'confused';                     // "most people say 20"
  if (t < T.toRace) return 'pointyou';                    // guess
  if (t < T.click) return 'pointer';                      // the race
  if (t < T.why1) return 'cheer';                         // 19!
  if (t < T.toGrid) return 'idea';                        // where did 1 m go
  if (t < T.corner) return 'pointer';                     // squares
  if (t < T.toAns) return 'think';
  if (t < T.toBonus) return 'thumbs';                     // the answer
  if (t < T.comment) return 'pointyou';                   // your turn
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
  if (near(v, 'hook')) hookScene(g, tq);
  if (near(v, 'race')) raceScene(g, tq);
  if (near(v, 'grid')) gridScene(g, tq);
  if (near(v, 'bonus')) bonusCard(g, tq);
  if (near(v, 'cta')) ctaCard(g, tq);
  drawHost(g, t);
  g.setTransform(1, 0, 0, 1, 0, 0);
  vignette(g, .14);
  flash(g, t);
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
  [[0, 'intro'], [T.guess, 'go'], [T.toRace, 'run'], [T.click, 'meet'], [T.toGrid, 'tree'], [T.toAns, 'answer'], [T.bonus, 'bonus'], [T.cta, 'cta'], [T.out, 'end']].forEach(([t, name]) => E(t, 'sec', { name }));
  E(0, 'room', { d: DUR }); if (ALIGN) E(VO_OFF, 'vo', { id: 'full' });
  const move = (t0, d = 1.0, pan = 0) => { E(t0, 'swish', { d, pan }); E(t0 + .1, 'hop', { pan }); };
  E(T.p1, 'pop', { pan: -.3 }); E(T.p2, 'pop', { pan: .3 }); E(T.ph, 'pop'); E(T.most, 'slapS'); for (let i = 0; i < 4; i++) E(T.sw + i, 'tick', { pan: .3 });
  move(T.toRace, 1.0, .2); E(T.go - .3, 'tick'); E(T.go, 'pop'); for (let s = T.go; s < T.click; s += .25) E(s, 'tick', { pan: Math.sin(s * 9) * .2 });
  E(T.click, 'slap'); E(T.click + .05, 'chime'); E(T.tagB, 'slapS'); E(T.tagC, 'slapS'); E(T.gap19, 'pop', { pan: .3 });
  E(T.why1, 'slap'); E(T.note1, 'slapS'); E(T.note2, 'slapS'); E(T.gap9, 'pop', { pan: .2 }); E(T.gap9 + .1, 'chime');
  move(T.toGrid, 1.0, -.2); E(T.gsq, 'pop'); E(T.row, 'swish', { d: .6 }); E(T.col, 'swish', { d: .6, pan: .3 }); E(T.total - .3, 'swish', { d: .3 }); E(T.total, 'stamp'); E(T.corner, 'dep', { key: 'A', m: 7 }); E(T.note, 'slapS');
  E(T.toAns, 'swish', { d: 1.3 }); E(T.toAns + .1, 'hop'); E(T.photo3, 'slap'); E(T.ssc, 'pop'); E(T.ans - .3, 'swish', { d: .3 }); E(T.ans, 'stamp'); E(T.ans + .1, 'chime');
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
  PAT.hook = bakeCard({ path: rectPath(1000, 820), bw: 1000, bh: 820, col: '#FBF8F0', seed: 61, dashed: false, rim: 9, print: g => {
    g.strokeStyle = 'rgba(95,147,166,.45)'; g.lineWidth = 2; for (let y = -280; y < 400; y += 75) { g.beginPath(); g.moveTo(-480, y); g.lineTo(480, y); g.stroke(); }
    g.strokeStyle = 'rgba(200,70,58,.5)'; g.beginPath(); g.moveTo(-440, -390); g.lineTo(-440, 390); g.stroke(); } });
      PAT.bonus = bakeCard({ path: rectPath(1000, 760), bw: 1000, bh: 760, col: '#FBF3DF', seed: 62, dashed: false, rim: 9, print: g => { g.strokeStyle = 'rgba(184,57,44,.8)'; g.lineWidth = 5; g.setLineDash([22, 12]); g.strokeRect(-480, -360, 960, 720); } });
  PAT.cta = plain(900, 620, 83, 'rgba(45,95,138,.8)');
  window.render = t => renderFilm(t);
  window.READY = true;
}
boot();
window.__ALLTXT = () => TXT.map(e => ({ id: e.id, text: e.text, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1 }));
window.__HOST = () => window.__HB;
window.__MOVING = t => { const a = camAt(t), b = camAt(t - .15); return Math.abs(a.f[0] - b.f[0]) + Math.abs(a.f[1] - b.f[1]) > 2 || Math.abs(a.z - b.z) > .005; };
