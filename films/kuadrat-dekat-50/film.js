// HAWREIREI — Trik 2 Detik: 47² (kuadrat angka dekat 50). 9:16, one continuous paper world (hawreirei-style/STYLE.md).
// Naskah: naskah.md. Hops on a number line from 50 to 47 (−3); front box 25 − 3 = 22, back box 3 × 3 = 09 | 58² = 3.364 (25 + 8, 8 × 8) |
// why 25: a 50 × 50 square is 25 hundreds, 3 rows and 3 columns take 3 hundreds, the 3 × 3 corner was cut twice | trap: 229 |
// it holds from 41 to 59 | challenge 46² (= 2.116, pinned later).
// Built on films/kali-dekat-100. Timing: at('v03', 3) = the moment word 3 of line v03 starts, from vo/el/align.json when the voice exists,
// otherwise from the draft pace (6 syllables per second and a breath after every answer).
let VO_OFF = 0.3, ALIGN = null, CAPS = [], DUR = 0, T = {};
const LINES = {
  v01: 'Empat puluh tujuh kuadrat. Bisa jawab dalam dua detik?',
  v02: 'Lihat jaraknya ke lima puluh: kurang tiga.',
  v03: 'Depannya, dua puluh lima kurang tiga. Belakangnya, tiga kali tiga.',
  v04: 'Dua ribu dua ratus sembilan!',
  v05: 'Coba lagi. Lima puluh delapan kuadrat: lebih delapan. Depannya, dua puluh lima tambah delapan. Belakangnya, delapan kali delapan. Tiga ribu tiga ratus enam puluh empat!',
  v06: 'Kenapa dua puluh lima? Lima puluh kali lima puluh itu dua puluh lima ratusan. Potong tiga baris dan tiga kolom: hilang tiga ratusan. Pojoknya terpotong dua kali, jadi kembalikan sembilan.',
  v07: 'Tapi hati-hati, jangan tulis dua ratus dua puluh sembilan. Belakangnya harus dua angka: nol sembilan!',
  v08: 'Berlaku dari empat puluh satu sampai lima puluh sembilan. Giliranmu: empat puluh enam kuadrat.',
  v09: 'Tulis jawabanmu di komentar!',
};
const SAY = {   // caption parts: [text, first word]
  v01: [['47². Bisa jawab dalam 2 detik?', 0]],
  v02: [['Lihat jaraknya ke 50:', 0], ['kurang 3.', 5]],
  v03: [['Depannya, 25 kurang 3.', 0], ['Belakangnya, 3 × 3.', 6]],
  v04: [['2.209!', 0]],
  v05: [['Coba lagi. 58²:', 0], ['lebih 8.', 6], ['Depannya, 25 tambah 8.', 8], ['Belakangnya, 8 × 8.', 14], ['3.364!', 18]],
  v06: [['Kenapa 25?', 0], ['50 × 50 itu 25 ratusan.', 4], ['Potong 3 baris dan 3 kolom:', 14], ['hilang 3 ratusan.', 20], ['Pojoknya terpotong dua kali,', 23], ['jadi kembalikan 9.', 27]],
  v07: [['Tapi hati-hati, jangan tulis 229.', 0], ['Belakangnya harus dua angka:', 9], ['09!', 13]],
  v08: [['Berlaku dari 41 sampai 59.', 0], ['Giliranmu: 46².', 9]],
  v09: [['Tulis jawabanmu di komentar!', 0]],
};
const syl = w => Math.max(1, (w.toLowerCase().match(/[aiueo]/g) || []).length - (/(ai|au|oi)$/.test(w.toLowerCase().replace(/[^a-z]/g, '')) ? 1 : 0));
const wordsOf = id => LINES[id].split(/\s+/);
function draftAlign() {   // one segment per clause at the creator's own pace
  const RATE = 6.0, GAP = { v04: .9, v05: .6, v06: 1.5, v07: 1.6, v08: .5 }, out = []; let t = 0;   // GAP: a breath so the finished sum can be read
  for (const id of Object.keys(LINES)) {
    const segs = []; let buf = 0;
    wordsOf(id).forEach(w => { buf += syl(w); if (/[.,:?!]$/.test(w)) { segs.push([t, t + buf / RATE]); t += buf / RATE + (/,$/.test(w) ? .22 : .4); buf = 0; } });
    const b = segs[segs.length - 1][1]; out.push({ id, a: segs[0][0], b, segs }); t = b + .5 + (GAP[id] || 0);
  }
  return out;
}
let WT = {};
function wordTimes() {   // words spread over the voiced time of their clause, weighted by syllables (align.json holds one segment per clause)
  for (const v of ALIGN) {
    if (v.w) { WT[v.id] = [...v.w, v.b].map(t => t + VO_OFF); continue; }   // word starts measured on the recording
    const cl = [[]]; wordsOf(v.id).forEach(w => { cl[cl.length - 1].push(w); if (/[.,:?!]$/.test(w)) cl.push([]); }); cl.pop();
    if (cl.length !== v.segs.length) throw new Error(`${v.id}: ${cl.length} clauses, ${v.segs.length} segments`);
    WT[v.id] = cl.flatMap((ws, i) => { const [a, b] = v.segs[i], tot = ws.reduce((s, w) => s + syl(w), 0); let acc = 0; return ws.map(w => { const t = a + (b - a) * acc / tot + VO_OFF; acc += syl(w); return t; }); });
    WT[v.id].push(v.b + VO_OFF);
  }
}
const at = (id, k = 0) => WT[id][k];
function buildTimes() {
  const e = id => WT[id][WT[id].length - 1];
  T = {
    pull: e('v01') + .02, lab: at('v02', 1), dA: at('v02', 5) - .1, dB: at('v02', 6), box: at('v03', 0) - .05, f0: at('v03', 1) - .1, f1: at('v03', 6) - .3, b0: at('v03', 7) - .1, b1: e('v03') + .02, merge: at('v04') - .12, res: at('v04') + .12,
    toTwo: Math.max(e('v04') + .3, at('v05') - .6), twoCard: Math.max(e('v04') + .65, at('v05') - .25), lab2: at('v05', 5) - .1, d2A: at('v05', 6) - .1, d2B: at('v05', 7) + .1, box2: at('v05', 8) - .05, f20: at('v05', 9) - .1, f21: at('v05', 14) - .3, b20: at('v05', 15) - .1, b21: at('v05', 18) - .38, merge2: at('v05', 18) - .12, tRes: at('v05', 18) + .12,
    toWhy: Math.max(e('v05') + .2, at('v06') - .7), sq: at('v06', 4), hun: at('v06', 10), rows: at('v06', 15), cols: at('v06', 18), lost: at('v06', 21) - .1, rest: at('v06', 22) + .3, corner: at('v06', 23), twice: at('v06', 25), back: at('v06', 28), six: at('v06', 29), sum: e('v06') + .15,
    toTrap: Math.max(e('v06') + 1.1, at('v07') - .55), pill: at('v07') + .1, tq: at('v07', 1), tSix: at('v07', 4), wrong: at('v07', 8) + .3, two: at('v07', 11), zero: at('v07', 13), right: at('v07', 14) + .1, nRes: at('v07', 14) + .4,
    toBonus: Math.max(e('v07') + .1, at('v08') - .6), bonus: at('v08') + .15, from: at('v08', 2), upto: at('v08', 8) + .1, turn: at('v08', 9) - .05, bonusQ: at('v08', 9) + .2, slots: at('v08', 13), send: at('v09'), watch: at('v09', 3),
  };
  T.pull0 = T.pull; T.fix = T.zero; T.toBig = T.toTwo; T.bRes = T.tRes;   // pull0: watermark fades; fix, toBig, bRes: names the draft music uses
  DUR = Math.ceil((e('v09') + 2.2) * 24) / 24; window.DUR = DUR;
  CAPS = []; const ids = Object.keys(SAY);
  ids.forEach((id, i) => { const P = SAY[id], end = i + 1 < ids.length ? Math.min(at(ids[i + 1]) - .08, e(id) + 1) : e(id) + 1; P.forEach(([txt, w], k) => CAPS.push([at(id, w) - .06, k + 1 < P.length ? at(id, P[k + 1][1]) - .06 : end, txt])); });
  window.SUBS = CAPS;
}

// ---------------------------------------------------------------- the world
const SHEET = { x0: -140, y0: 700, x1: 2580, y1: 8200 };
const YEL = '#F2B632', COLA = '#E2A93B', COLB = '#4F86B5', COLC = '#5E9A5A', RED = '#C8463A', PEN = '#2D5F8A', GRN = '#2D7A3E';
const P = { hook: [540, 1600], big: [1900, 1600], why: [1900, 3900], trap: [540, 3900], bonus: [540, 5900] };
const PAT = {};
const CAMP = { hook: [540, 2150, .86], big: [1900, 2150, .86], why: [1900, 4300, .86], trap: [540, 4440, .9], bonus: [540, 6450, .86] };
const ZOOM = { hook: [540, 2080, .93], big: [1900, 2075, .94] };
let CAM = [];
function buildCam() {
  CAM = [[0, 540, 1960, 1.0], [T.pull, 540, 1950, 1.035, 'lin'], [T.pull + .7, ...CAMP.hook, 'io'], [T.res, ...CAMP.hook], [T.res + .18, ...ZOOM.hook, 'o'], [T.toTwo, ...ZOOM.hook], [T.toTwo + .75, ...CAMP.big, 'io'],
    [T.tRes, ...CAMP.big], [T.tRes + .18, ...ZOOM.big, 'o'], [T.toWhy, ...ZOOM.big], [T.toWhy + .8, ...CAMP.why, 'io'], [T.toTrap, ...CAMP.why], [T.toTrap + .75, ...CAMP.trap, 'io'],
    [T.toBonus, ...CAMP.trap], [T.toBonus + .75, ...CAMP.bonus, 'io'], [DUR, ...CAMP.bonus]];
}
function camAt(t) {
  let i = 1; while (i < CAM.length - 1 && t > CAM[i][0]) i++;
  const a = CAM[i - 1], b = CAM[i], u = EASE[b[4] || 'io'](clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1));
  const f = [lerp(a[1], b[1], u), lerp(a[2], b[2], u)], z = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u));
  let sx = 0, sy = 0, sr = 0;
  for (const [t0, am] of [[T.res, 11], [T.tRes, 9], [T.wrong, 7], [T.nRes, 7], [T.bonus, 4]]) { const s = shake(t, t0, am); sx += s[0]; sy += s[1]; sr += s[2]; }
  return { z, f, sx, sy, sr };
}
function viewOf(cam) { const hw = W / 2 / cam.z, hh = H / 2 / cam.z; return { x0: cam.f[0] - hw, x1: cam.f[0] + hw, y0: cam.f[1] - hh, y1: cam.f[1] + hh }; }
function near(v, k, r = 1050) { const [x, y] = P[k]; return x + 640 > v.x0 && x - 640 < v.x1 && y + r > v.y0 && y - 700 < v.y1; }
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

// ---------------------------------------------------------------- the question card "47² = ?"
const ROT = -1.2, NUM_Y = 10;
function numLayout(g, p, size) {   // left edge, the centre of the squared number and the question mark, card-local
  g.save(); g.font = `${size}px Lilita`; const w = s => g.measureText(s).width, wp = w(p), body = wp + w(' = '), q = w('?'), x0 = -(body + q) / 2; g.restore();
  return { x0, body, q, wp, pc: x0 + wp / 2 };
}
function hops(g, key, t, o) {   // a number line under the question: hops from 50 to the number, then the distance on a blue label
  const n = +o.n, d = n - 50, k = Math.abs(d), lo = Math.min(n, 50), step = o.step, X = v => (v - lo - k / 2) * step, ly = 238;
  const u = EASE.o(clamp((t - o.lab) / .35, 0, 1)); if (u <= 0) return; const xa = X(lo) - 60, xb = X(lo + k) + 60;
  g.save(); g.strokeStyle = C.ink; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(xa, ly); g.lineTo(lerp(xa, xb, u), ly); g.stroke();
  for (let v = lo; v <= lo + k; v++) if (lerp(xa, xb, u) > X(v)) { const big = v === 50 || v === n; g.lineWidth = big ? 9 : 6; g.beginPath(); g.moveTo(X(v), ly - (big ? 17 : 11)); g.lineTo(X(v), ly + (big ? 17 : 11)); g.stroke(); }
  g.strokeStyle = COLB; g.lineWidth = 9; const f = clamp((t - o.dA) / o.hop, 0, 1) * k, s = Math.sign(d);
  for (let i = 0; i < k; i++) { const p = clamp(f - i, 0, 1); if (p <= 0) break; const a = X(50 + s * i), b = X(50 + s * (i + 1)); g.beginPath(); for (let j = 0; j <= 14; j++) { const q = p * j / 14, x = lerp(a, b, q), y = ly - 12 - Math.sin(Math.PI * q) * 42; j ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.restore();
  popRich(g, key + '-l5', [['50', C.ink]], X(50), ly + 78, 58, t, o.lab + .12); popRich(g, key + '-ln', [[o.n, YEL]], X(n), ly + 78, 58, t, o.lab + .24);
  tag(g, key + '-ta', o.sign + k, 0, 128, t, o.dB, Math.max(pulse(t, o.f0 + .1, .8), pulse(t, o.b0 - .1, .75)));
}
function askCard(g, t, key, [x, y], o) {   // t0 null = printed from frame 1
  const draw = () => {
    pill(g, key + '-pill', o.pill, 0, -262, 46, o.pillCol);
    const L = numLayout(g, o.n + '²', o.size), u = t - (o.t0 ?? 0), a = 9 * Math.sin(u * 7) * clamp(u / .4, 0, 1) * (t < o.still ? 1 : 0);
    rich(g, key + '-n', [[o.n + '²', YEL], [' = ', C.ink]], L.x0, NUM_Y, o.size, 'left');
    g.save(); g.translate(L.x0 + L.body + L.q / 2, NUM_Y - o.size * .36); g.rotate(a * D2R); rich(g, key + '-q', [['?', RED]], 0, o.size * .36, o.size); g.restore();   // the question mark fidgets until the trick starts
    const sa = o.sub ? 1 - clamp((t - o.lab + .3) / .25, 0, 1) : 0; if (sa > 0) { g.save(); g.globalAlpha *= sa; rich(g, key + '-t', [['tanpa kalkulator', C.ink]], 0, 145, 60); rich(g, key + '-s', o.sub, 0, 240, 72); g.restore(); }   // the same two lines as 43 × 11, until the trick starts
    if (t < o.res) hops(g, key, t, o);
  };
  if (o.t0 == null) { drawCard(g, PAT.hook, { c: [x, y], rot: ROT, h: 0 }); g.save(); g.translate(x, y); g.rotate(ROT * D2R); draw(); g.restore(); }
  else { card(g, PAT.hook, x, y, ROT, t, o.t0); onCard(g, x, y, ROT, t, o.t0, draw); }
}
const mixP = (a, b, u, lift = 0) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(Math.PI * u) * lift];
const toWorld = ([x, y], [lx, ly]) => { const r = ROT * D2R; return [x + lx * Math.cos(r) - ly * Math.sin(r), y + lx * Math.sin(r) + ly * Math.cos(r)]; };
const pulse = (t, t0, d = .7) => t > t0 && t < t0 + d ? Math.sin(Math.PI * (t - t0) / d) : 0;

function banner(g, t, key, [x, y], t0, txt, o = {}) {   // the answer: a green slip slammed down
  if (t < t0 - .2) return; const u = clamp((t - t0 + .16) / .16, 0, 1), h = 1 - EASE.i(u), k = 1 + .45 * h + (u >= 1 ? wob(t, t0, .06, 6, 9) : 0), size = o.size || 196;
  g.save(); g.globalAlpha = clamp(u * 3, 0, 1); g.translate(x, y - 160 * h); g.rotate((-3 - 8 * h) * D2R); g.scale(k, k);
  g.font = `${size}px Lilita`; const w = Math.max(o.w || 860, g.measureText(txt).width + 120), hh = size * 1.14;
  g.shadowColor = 'rgba(30,20,10,.45)'; g.shadowBlur = 12 + 26 * h; g.shadowOffsetX = 8 + 26 * h; g.shadowOffsetY = 12 + 36 * h;
  g.fillStyle = GRN; g.beginPath(); g.roundRect(-w / 2, -hh / 2, w, hh, 26); g.fill(); g.shadowColor = 'transparent';
  g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); g.lineWidth = 4; g.strokeStyle = 'rgba(251,243,223,.65)'; g.beginPath(); g.roundRect(-w / 2 + 14, -hh / 2 + 14, w - 28, hh - 28, 16); g.stroke();
  rich(g, key + '-res', [[txt, '#FBF3DF']], 0, size * .357, size); g.restore();
  flecks(g, t, t0, [x, y], [YEL, RED, COLB, '#FBF3DF', GRN], o.big ? 44 : 26, o.big ? 2.1 : 1.5);
}
function slip(g, id, parts, x, y, size, o = {}) {   // a paper card with rich text: "25 − 3"
  tile(g, id, '', x, y, o); const k = o.k ?? 1; if (k <= 0) return; g.save(); g.translate(x, y); g.rotate((o.rot || 0) * D2R); g.scale(k * (o.flip ?? 1), k); rich(g, id + 't', parts, 0, size * (parts[0][0].startsWith('F{') ? .3 : .36), size); g.restore();
}
const flipAt = (t, t0) => { const u = clamp((t - t0 + .1) / .24, 0, 1); return [u > .5, Math.max(.04, Math.abs(Math.cos(Math.PI * u)))]; };
function tag(g, id, txt, x, y, t, t0, glow = 0) {   // the distance to 50 on a blue label
  const k = popIn(t, t0, .22); if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(-3 * D2R); g.scale(k, k); g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 8; g.shadowOffsetX = 4; g.shadowOffsetY = 6;
  g.fillStyle = COLB; g.beginPath(); g.roundRect(-72, -42, 144, 84, 20); g.fill(); g.shadowColor = 'transparent'; if (glow) { g.save(); g.globalAlpha = glow; g.strokeStyle = YEL; g.lineWidth = 15; g.beginPath(); g.roundRect(-78, -48, 156, 96, 24); g.stroke(); g.restore(); }
  g.lineWidth = 5; g.strokeStyle = C.ink; g.beginPath(); g.roundRect(-72, -42, 144, 84, 20); g.stroke(); rich(g, id, [[txt, '#FBF3DF']], 0, 24, 68); g.restore();
}
function slot(g, x, y, k, w, hot = 0) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = `rgba(251,243,223,${.45 + .5 * hot})`; g.beginPath(); g.roundRect(-w / 2, -90, w, 180, 16); g.fill(); g.setLineDash([16, 11]); g.lineWidth = 5 + 5 * hot; g.strokeStyle = hot > .05 ? COLB : 'rgba(43,34,25,.55)'; g.stroke(); g.restore(); }
// under the card: the front box always starts from 25, the back box is the distance times itself
function boxScene(g, t, key, pos, o) {
  const [x, y] = pos, cx = x + 26, S = 1.3, wy = y + 640, m = EASE.io(clamp((t - o.merge) / .22, 0, 1)), gap = lerp(34, 4, m), XF = cx - 137 - gap / 2, XK = cx + 137 + gap / 2, from = toWorld(pos, [0, 128]), k = Math.abs(o.n - 50), side = `25 ${o.sign} ${k}`;
  slot(g, XF, wy, popIn(t, o.box, .2) * S, 210, pulse(t, o.box + .05, .8)); slot(g, XK, wy, popIn(t, o.box + .08, .2) * S, 210, pulse(t, o.b0 - .35, .7));
  const work = (id, x1, t0, t1, parts, txt, plain) => { if (t < t0) return; const u = EASE.io(clamp((t - t0) / .42, 0, 1)), p = mixP(from, [x1, wy], u, 0), [f, sq] = flipAt(t, t1);
    if (f) tile(g, id, txt, x1, wy, { w: 210, k: S, col: YEL, flip: sq, glow: pulse(t, t1 + .1, .7) }); else slip(g, id + 'c', parts, p[0], p[1], 68, { w: lerp(270, 210, u), k: lerp(.9, S, u), flip: sq, lift: Math.sin(Math.PI * u) });
    if (f) popRich(g, id + 'l', plain, x1, wy - 142, 66, t, t1 + .08); };
  work(key + '-f', XF, o.f0, o.f1, [['25', C.ink], [` ${o.sign} ${k}`, COLB]], o.front, [[side, C.ink]]);
  work(key + '-k', XK, o.b0, o.b1, [[`${k} × ${k}`, COLB]], o.back, [[`${k} × ${k}`, C.ink]]);
  banner(g, t, key, [x + 6, y + 196], o.res, o.res_txt, { w: 760, big: o.big });
}
// ---------------------------------------------------------------- why 25: a 50 × 50 square is 25 hundreds; 3 rows and 3 columns take 3 hundreds; the corner was cut twice
function popSeq(g, id, parts, x, y, size, t) {   // [text, colour, t0] pieces of one centred line, each popping in its own place
  g.save(); g.font = `${size}px Lilita`; const ws = parts.map(p => g.measureText(p[0]).width); g.restore(); let cx = x - ws.reduce((a, b) => a + b, 0) / 2;
  parts.forEach(([s, c, t0], i) => { popRich(g, id + i, [[s, c]], cx + ws[i] / 2, y, size, t, t0); cx += ws[i]; });
}
function whyScene(g, t) {
  const [x, y] = P.why; card(g, PAT.why, x, y, .6, t, T.toWhy + .3);
  onCard(g, x, y, .6, t, T.toWhy + .3, () => {
    pill(g, 'w-pill', 'KENAPA 25?', 0, -425, 46);
    if (t < T.sq) { const a = clamp((T.sq - t) / .15, 0, 1); g.save(); g.globalAlpha *= a; popRich(g, 'w-q', [['25', YEL], [' dari mana?', C.ink]], 0, 40, 120, t, T.toWhy + .55); g.restore(); }   // the question, until the square lands
    const x0 = -378, y0 = -304, D = 520, cw = 96, x1 = x0 + D, y1 = y0 + D, k = popIn(t, T.sq, .26); if (k <= 0) return;
    const r = EASE.io(clamp((t - T.rows) / .4, 0, 1)), c = EASE.io(clamp((t - T.cols) / .4, 0, 1));
    g.save(); g.translate(x0 + D / 2, y0 + D / 2); g.scale(k, k); g.translate(-x0 - D / 2, -y0 - D / 2);
    g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 10; g.shadowOffsetX = 5; g.shadowOffsetY = 7; g.fillStyle = '#F7DC8E'; g.fillRect(x0, y0, D, D); g.shadowColor = 'transparent';
    if (r > 0) { g.fillStyle = '#E08A74'; g.fillRect(x0, y1 - cw, D * r, cw); }
    if (c > 0) { g.fillStyle = '#86AFD3'; g.fillRect(x1 - cw, y0, cw, D * c); if (D * c > D - cw) { g.fillStyle = '#8E7396'; g.fillRect(x1 - cw, y1 - cw, cw, D * c - D + cw); } }
    g.strokeStyle = 'rgba(251,243,223,.75)'; g.lineWidth = 3; for (const i of [1, 2]) { if (r > 0) { g.beginPath(); g.moveTo(x0, y1 - cw + cw / 3 * i); g.lineTo(x0 + D * r, y1 - cw + cw / 3 * i); g.stroke(); } if (c > 0) { g.beginPath(); g.moveTo(x1 - cw + cw / 3 * i, y0); g.lineTo(x1 - cw + cw / 3 * i, y0 + D * c); g.stroke(); } }
    g.strokeStyle = C.ink; g.lineWidth = 7; g.strokeRect(x0, y0, D, D); g.setLineDash([18, 12]); g.lineCap = 'round'; g.lineWidth = 6;
    if (r > 0) { g.beginPath(); g.moveTo(x0, y1 - cw); g.lineTo(x0 + D * r, y1 - cw); g.stroke(); } if (c > 0) { g.beginPath(); g.moveTo(x1 - cw, y0); g.lineTo(x1 - cw, y0 + D * c); g.stroke(); }
    g.restore();
    const top = y0 - 16, lx = x0 - 47, mid = (D - cw) / 2;   // side lengths: 50, then 47 | 3 both ways
    if (t < T.cols) popRich(g, 'w-dt', [['50', C.ink]], x0 + D / 2, top, 56, t, T.sq + .1); else { popRich(g, 'w-dt', [['47', C.ink]], x0 + mid, top, 56, t, T.cols); popRich(g, 'w-d2', [['3', COLB]], x1 - cw / 2, top, 56, t, T.cols + .15); }
    if (t < T.rows) popRich(g, 'w-dl', [['50', C.ink]], lx, y0 + D / 2 + 20, 56, t, T.sq + .25); else { popRich(g, 'w-dl', [['47', C.ink]], lx, y0 + mid + 20, 56, t, T.rows); popRich(g, 'w-d3', [['3', RED]], lx + 4, y1 - cw / 2 + 20, 56, t, T.rows + .15); }
    popRich(g, 'w-r', [['3 × 50 = 150', '#FBF3DF']], x0 + mid, y1 - cw / 2 + 19, 54, t, T.rows + .4);   // what each strip takes away
    if (t > T.cols + .4) { g.save(); g.translate(x1 - cw / 2, y0 + mid); g.rotate(-Math.PI / 2); popRich(g, 'w-k', [['3 × 50 = 150', '#FBF3DF']], 0, 19, 54, t, T.cols + .4); g.restore(); }
    popRich(g, 'w-in', [['47²', C.ink]], x0 + mid, y0 + mid + 42, 124, t, T.cols + .6);
    const RX = 318; popRich(g, 'w-1', [['25', YEL], [' ratusan', C.ink]], RX, -230, 60, t, T.hun); popRich(g, 'w-2', [['− 3', COLB], [' ratusan', C.ink]], RX, -126, 60, t, T.lost);
    const ul = EASE.io(clamp((t - T.rest + .25) / .25, 0, 1)); if (ul > 0) { g.save(); g.strokeStyle = C.ink; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(RX - 145, -88); g.lineTo(RX - 145 + 290 * ul, -88); g.stroke(); g.restore(); } popRich(g, 'w-4', [['22', YEL], [' ratusan', C.ink]], RX, 0, 60, t, T.rest);
    if (t > T.corner) {   // the corner: 3 × 3 little squares, under both colours
      const kk = popIn(t, T.corner, .22), px = x1 - cw / 2, py = y1 - cw / 2, z = 1 + .1 * pulse(t, T.twice, .5) + .1 * pulse(t, T.back, .5);
      g.save(); g.translate(px, py); g.scale(kk * z, kk * z); g.fillStyle = t > T.six ? YEL : '#6B4A6E'; g.fillRect(-cw / 2, -cw / 2, cw, cw); g.strokeStyle = '#FBF3DF'; g.lineWidth = 4; g.beginPath(); for (const i of [-1, 1]) { g.moveTo(i * cw / 6, -cw / 2); g.lineTo(i * cw / 6, cw / 2); g.moveTo(-cw / 2, i * cw / 6); g.lineTo(cw / 2, i * cw / 6); } g.stroke(); g.lineWidth = 9; g.strokeStyle = C.ink; g.strokeRect(-cw / 2, -cw / 2, cw, cw); g.restore();
      g.save(); g.globalAlpha = kk; g.strokeStyle = C.ink; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1 + 14, py + 4); g.lineTo(x1 + 44, py + 4); g.stroke(); g.restore(); popRich(g, 'w-c', [['3 × 3 = 9', C.ink]], RX + 12, py + 24, 62, t, T.corner + .1);
    }
    popSeq(g, 'w-s', [['2.200', C.ink, T.back - .25], [' + 9', YEL, T.six], [' = ', C.ink, T.sum], ['2.209', GRN, T.sum]], 0, 362, 108, t);
    { g.save(); g.globalAlpha = .6; rich(g, 'w-n', [['gambar tidak sesuai skala', C.ink]], 0, 452, 38); g.restore(); }
  });
}
// ---------------------------------------------------------------- the trap: 22 and 9 make 229, a digit short
function mark(g, x, y, r, ok, t, t0) {   // a round tick or cross
  const k = popIn(t, t0, .22); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k);
  g.fillStyle = ok ? GRN : RED; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
  g.strokeStyle = '#FBF3DF'; g.lineWidth = r * .26; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  if (ok) { g.moveTo(-r * .42, r * .02); g.lineTo(-r * .1, r * .36); g.lineTo(r * .46, -r * .34); } else { g.moveTo(-r * .34, -r * .34); g.lineTo(r * .34, r * .34); g.moveTo(r * .34, -r * .34); g.lineTo(-r * .34, r * .34); }
  g.stroke(); g.restore();
}
function trapScene(g, t) {
  const [x, y] = P.trap, S = 1.2, cx = x + 26, wy = y + 335;
  { const k = popIn(t, T.pill, .22); if (k > 0) { g.save(); g.translate(x, y - 145); g.scale(k, k); pill(g, 't-pill', 'AWAS JEBAKAN', 0, 0, 54, RED); g.restore(); } }
  popSeq(g, 't-q', [['3 × 3', COLB, T.tq], [' = ', C.ink, T.tq + .2], ['9', YEL, T.tq + .2]], x + 10, y + 95, 150, t);
  const [f, sq] = flipAt(t, T.zero), bad = t > T.wrong && !f, r = bad ? 5 * Math.sin((t - T.wrong) * 38) * Math.exp(-(t - T.wrong) * 4) : 0, w = lerp(150, 210, f ? 1 : 0), ka = popIn(t, T.tSix + .1, .22), kb = popIn(t, T.tSix + .2, .22);
  if (ka > 0) tile(g, 't-a', '22', cx - 130, wy, { k: ka * S, w: 210 });
  if (kb > 0) tile(g, 't-b', f ? '09' : '9', cx + (f ? 130 : 94), wy, { k: kb * S, w, col: bad ? RED : YEL, bg: bad ? '#FBE3DC' : '#FBF3DF', rot: r, flip: sq, glow: bad ? .9 : pulse(t, T.zero + .1, .8), glowCol: bad ? RED : YEL });
  if (bad) mark(g, cx + 190, wy - 108, 54, false, t, T.wrong); mark(g, cx + 262, wy - 108, 50, true, t, T.right);
  if (t > T.two) { const a = clamp((t - T.two) / .2, 0, 1), xx = cx + 130; g.save(); g.globalAlpha = a; g.strokeStyle = C.ink; g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(xx - 112, wy + 128); g.lineTo(xx - 112, wy + 148); g.lineTo(xx + 112, wy + 148); g.lineTo(xx + 112, wy + 128); g.stroke(); g.restore(); popRich(g, 't-l', [['dua ', RED], ['angka', C.ink]], xx, wy + 214, 72, t, T.two); }
  banner(g, t, 't', [x + 40, y + 700], T.nRes, '2.209', { w: 700, size: 170 });
}
// ---------------------------------------------------------------- where it holds (41 to 59), then the challenge: two empty boxes, the comment box waits
function bonusScene(g, t) {
  const [x, y] = P.bonus; card(g, PAT.bonus, x, y, -1.2, t, T.bonus - .2);
  onCard(g, x, y, -1.2, t, T.bonus - .2, () => {
    const q = t > T.turn; pill(g, 'b-pill', q ? 'TANTANGAN' : 'BERLAKU UNTUK', 0, -262, 46, q ? RED : PEN);
    if (!q) { for (let i = 0; i < 18; i++) { const n = i < 9 ? 41 + i : 42 + i, t0 = lerp(T.from, T.upto, i / 17), used = n === 47 || n === 58; tile(g, 'b-n' + n, String(n), -404 + 101 * (i % 9), i < 9 ? -48 : 194, { k: popIn(t, t0, .18) * .58, w: 158, col: used ? YEL : C.ink }); }
      popRich(g, 'b-lo', [['kurang', RED], [' dari 50', C.ink]], 0, -132, 52, t, T.from); popRich(g, 'b-hi', [['lebih', COLB], [' dari 50', C.ink]], 0, 110, 52, t, lerp(T.from, T.upto, 9 / 17)); return; }
    popRich(g, 'b-1', [['46²', YEL], [' = ', C.ink], ['?', RED]], 0, 10, 220, t, T.bonusQ - .1);
    if (t > T.send) popRich(g, 'b-2', [['tulis di ', C.ink], ['komentar', RED]], 0, 205, 84, t, T.send + .05);
  });
  [[-120, 'depan'], [120, 'belakang']].forEach(([dx, lab], i) => { const t0 = T.slots + i * .15, k = popIn(t, t0, .2); slot(g, x + 26 + dx, y + 490, k * .82, 250, pulse(t, t0 + .1, .8)); if (k > 0) popRich(g, 'b-s' + i, [[lab, C.ink]], x + 26 + dx, y + 620, 50, t, t0); });
  if (t < T.send - .05) return;
  { const k = popIn(t, T.send - .05, .25), bx = x + 66, by = y + 768, w = 470, h = 200;   // an empty comment, cursor blinking
    g.save(); g.translate(bx, by); g.scale(k, k); g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 12; g.shadowOffsetX = 7; g.shadowOffsetY = 10;
    g.fillStyle = '#FBF8F0'; g.beginPath(); g.moveTo(-w / 2 + 50, h / 2 - 8); g.lineTo(-w / 2 + 20, h / 2 + 62); g.lineTo(-w / 2 + 130, h / 2 - 8); g.closePath(); g.fill(); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 60); g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = 7; g.strokeStyle = C.ink; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-w / 2 + 128, h / 2); g.lineTo(w / 2 - 60, h / 2); g.arcTo(w / 2, h / 2, w / 2, 0, 60); g.arcTo(w / 2, -h / 2, 0, -h / 2, 60); g.arcTo(-w / 2, -h / 2, -w / 2, 0, 60); g.arcTo(-w / 2, h / 2, -w / 2 + 60, h / 2, 60); g.lineTo(-w / 2 + 20, h / 2 + 62); g.lineTo(-w / 2 + 128, h / 2); g.closePath(); g.stroke();
    g.save(); g.globalAlpha *= .42; rich(g, 'b-c', [['jawabanku', C.ink]], -34, 26, 72); g.restore(); if (((t - T.send) % .8) < .48) { g.fillStyle = RED; g.fillRect(150, -48, 13, 96); } g.restore(); }
  if (t > T.watch) { const kk = popIn(t, T.watch, .25); g.save(); g.translate(x + 432, y + 750); g.scale(kk, kk); stopwatch(g, 0, 0, 82, Math.min(2, (t - T.watch) * 1.1), '2 detik'); g.restore(); }
}
const CAP_BOTTOM = 1480, WM_Y = 1530;
function watermark(g, t) {
  const a = clamp((t - T.pull0 + .3) / .6, 0, 1); if (a <= 0) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .4 * a; g.font = '40px Lilita'; g.letterSpacing = '10px'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#FBF3DF'; g.strokeText('HAWREIREI', W / 2 + 5, WM_Y); g.fillStyle = C.ink; g.fillText('HAWREIREI', W / 2 + 5, WM_Y);
  g.letterSpacing = '0px'; noteText(g, 'wm', 'HAWREIREI', W / 2 - 180, WM_Y - 24, W / 2 + 190, WM_Y + 24); TXT[TXT.length - 1].pass = true; g.restore();
}


// ---------------------------------------------------------------- the host walks with the camera
const hostAtCam = (cx, cy, z) => [cx - 440 / z, cy + 335 / z, .72 * .85 / z];
const hostAtPlace = k => { const [cx, cy, z] = CAMP[k]; return [cx - 445 / z, cy + 335 / z, .72 * .85 / z]; };
const HOME = [850, 2390, 1.02];
let HOSTK = [];
function buildHost() {
  HOSTK = [[0, ...HOME], [T.pull, ...HOME], [T.pull + .7, ...hostAtPlace('hook')], [T.res, ...hostAtPlace('hook')], [T.res + .18, ...hostAtCam(...ZOOM.hook)], [T.toTwo, ...hostAtCam(...ZOOM.hook)], [T.toTwo + .75, ...hostAtPlace('big')],
    [T.tRes, ...hostAtPlace('big')], [T.tRes + .18, ...hostAtCam(...ZOOM.big)], [T.toWhy, ...hostAtCam(...ZOOM.big)], [T.toWhy + .8, ...hostAtPlace('why')], [T.toTrap, ...hostAtPlace('why')], [T.toTrap + .75, ...hostAtPlace('trap')],
    [T.toBonus, ...hostAtPlace('trap')], [T.toBonus + .75, ...hostAtPlace('bonus')], [DUR, ...hostAtPlace('bonus')]];
}
function hostAt(t) {
  let i = 1; while (i < HOSTK.length - 1 && t > HOSTK[i][0]) i++;
  const a = HOSTK[i - 1], b = HOSTK[i], u = EASE.io(clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1)), k = lerp(a[3], b[3], u);
  return [lerp(a[1], b[1], u), lerp(a[2], b[2], u) - (u > 0 && u < 1 && Math.hypot(a[1] - b[1], a[2] - b[2]) > 150 ? Math.sin(Math.PI * u) * 240 * k : 0), k];
}
function hostPoseName(t) {
  const S = [[at('v01', 4), 'think'], [T.pull, 'pointyou'], [T.dA, 'pointer'], [T.box, 'idea'], [T.f1, 'pointer'], [T.b0, 'present'], [T.res, 'pointer'], [T.toTwo, 'cheer'],
    [T.lab2, 'pointyou'], [T.box2, 'pointer'], [T.b20, 'idea'], [T.tRes, 'present'], [T.toWhy, 'cheer'], [T.sq, 'shrug'], [T.rows, 'present'], [T.lost, 'pointer'], [T.corner, 'thumbs'], [T.back, 'idea'], [T.sum, 'pointer'], [T.toTrap, 'clap'],
    [T.tSix, 'pointyou'], [T.wrong, 'crossed'], [T.two, 'wrong'], [T.nRes, 'idea'], [T.toBonus, 'thumbs'], [T.turn, 'present'], [T.send, 'pointyou'], [T.watch, 'write'], [DUR + 9, 'wave']];
  for (const [e, p] of S) if (t < e) return p;
}

// ---------------------------------------------------------------- frame
function renderFilm(t) {
  TXT = [];
  const g = MAIN, tq = twos(t), cam = camAt(t), v = viewOf(cam);
  g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'transparent'; g.globalAlpha = 1;
  g.fillStyle = tablePat; g.fillRect(0, 0, W, H);
  applyCam(g, cam);
  drawSheet(g, v);
  if (near(v, 'hook')) {
    askCard(g, tq, 'h', P.hook, { n: '47', sign: '−', size: 236, step: 150, hop: .55, pill: 'TRIK 2 DETIK', pillCol: RED, sub: [['bisa dalam ', C.ink], ['2 detik?', RED]], t0: null, still: T.pull, lab: T.lab, dA: T.dA, dB: T.dB, f0: T.f0, b0: T.b0, res: T.res });
    const ks = 1 - EASE.i(clamp((tq - T.pull + .1) / .25, 0, 1)); if (ks > .01) { g.save(); g.translate(330, 2215); g.scale(ks, ks); stopwatch(g, 0, 0, 150, t % 2.4, null); g.restore(); }
    boxScene(g, tq, 'h', P.hook, { n: 47, sign: '−', front: '22', back: '09', box: T.box, f0: T.f0, f1: T.f1, b0: T.b0, b1: T.b1, merge: T.merge, res: T.res, res_txt: '2.209', big: true });
  }
  if (near(v, 'big')) {
    askCard(g, tq, 'g', P.big, { n: '58', sign: '+', size: 236, step: 78, hop: .8, pill: 'COBA LAGI', pillCol: '#2D5F8A', t0: T.twoCard, still: T.lab2, lab: T.lab2, dA: T.d2A, dB: T.d2B, f0: T.f20, b0: T.b20, res: T.tRes });
    boxScene(g, tq, 'g', P.big, { n: 58, sign: '+', front: '33', back: '64', box: T.box2, f0: T.f20, f1: T.f21, b0: T.b20, b1: T.b21, merge: T.merge2, res: T.tRes, res_txt: '3.364' });
  }
  if (near(v, 'why')) whyScene(g, tq);
  if (near(v, 'trap')) trapScene(g, tq);
  if (near(v, 'bonus')) bonusScene(g, tq);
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
  g.drawImage(im, -w / 2, -h, w, h); g.restore();
}

function caption(t) {
  const i = CAPS.findIndex(([a, b]) => t >= a && t < b); if (i < 0 || t < T.pull0 || CAPS[i][0] < T.pull0 - .05) return;   // the hook card is the opening caption
  const [a, b, tx] = CAPS[i], g = MAIN, size = 56, fam = 'Fell';
  const wOf = s => mWidth(g, mParse(s), size, fam);
  let lines = [tx];
  if (wOf(tx) > 900) { const ws = tx.split(' '); let best = null; for (let k = 1; k < ws.length; k++) { const A = ws.slice(0, k).join(' '), B = ws.slice(k).join(' '), m = Math.max(wOf(A), wOf(B)); if (!best || m < best.m) best = { m, L: [A, B] }; } lines = best.L; }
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
  if (ALIGN.real) E(VO_OFF, 'vo', { id: 'full' });
  const move = (t0, d = .75, pan = 0) => { E(t0, 'swish', { d, pan }); E(t0 + .1, 'hop', { pan }); };
  for (let i = 0; i < 6; i++) E(.2 + i * .5, 'tick', { pan: -.3 });
  move(T.pull, .7);
  for (const [a, da, db, n, h, bx, f0, f1, b0, b1, m, r] of [[T.lab, T.dA, T.dB, 3, .55, T.box, T.f0, T.f1, T.b0, T.b1, T.merge, T.res], [T.lab2, T.d2A, T.d2B, 8, .8, T.box2, T.f20, T.f21, T.b20, T.b21, T.merge2, T.tRes]]) {
    E(a, 'swish', { d: .35 }); for (let i = 1; i <= n; i++) E(da + h * i / n, 'tick', { pan: (n > 3 ? 1 : -1) * .25 * i / n }); E(db, 'note', { m: 74 }); E(bx, 'tick', { pan: -.2 }); E(bx + .08, 'tick', { pan: .2 });
    E(f0, 'swish', { d: .4 }); E(f1 + .05, 'note', { m: 79 }); E(b0, 'swish', { d: .4 }); E(b1 + .05, 'note', { m: 77 }); E(m + .2, 'slapS'); E(r, 'stamp'); E(r + .03, 'chime', { m: 1 }); }
  move(T.toTwo, .75, .3); E(T.twoCard + .2, 'slap'); move(T.toWhy, .8); E(T.toWhy + .5, 'slap'); E(T.sq, 'slapS'); E(T.hun, 'pop', { pan: .3 }); E(T.rows, 'swish', { d: .4 }); E(T.rows + .4, 'note', { m: 72 }); E(T.cols, 'swish', { d: .4, pan: .2 }); E(T.cols + .4, 'note', { m: 74 }); E(T.lost, 'pop', { pan: .3 }); E(T.rest, 'pop', { pan: .3 });
  E(T.corner, 'slapS', { pan: .1 }); E(T.twice, 'tick'); E(T.back, 'tick'); E(T.six, 'note', { m: 79 }); E(T.sum, 'note', { m: 84 }); E(T.sum + .05, 'chime', { m: 0 });
  move(T.toTrap, .75, -.3); E(T.pill, 'pop'); E(T.tq, 'slapS'); E(T.tSix + .1, 'pop'); E(T.tSix + .2, 'pop', { pan: .2 }); E(T.wrong, 'stamp'); E(T.two, 'pop', { pan: .2 }); E(T.zero - .1, 'swish', { d: .24 }); E(T.right, 'chime', { m: 0 }); E(T.nRes, 'stamp'); E(T.nRes + .03, 'chime', { m: 1 });
  move(T.toBonus, .75); E(T.bonus, 'slap'); for (let i = 0; i < 18; i++) E(lerp(T.from, T.upto, i / 17), 'tick', { pan: -.4 + .1 * (i % 9) }); E(T.turn, 'pop'); E(T.bonusQ, 'pop'); E(T.slots, 'tick', { pan: -.2 }); E(T.slots + .15, 'tick', { pan: .2 }); E(T.send, 'slapS', { pan: .2 }); E(T.send + .05, 'chime', { m: 0 });
  for (let i = 0; i < 4; i++) E(T.watch + i * .45, 'tick', { pan: .3 });
  return ev.sort((a, b) => a.t - b.t);
}

// ---------------------------------------------------------------- boot
async function boot() {
  await Promise.all([document.fonts.load('92px Lilita', 'TRIK 0123456789 ×→…²?!+'), document.fonts.load('40px Fell', 'Angka'), document.fonts.load('62px OldStdB', '0123456789±–×=°/−+…?'),
    document.fonts.load('62px OldStd', '0123456789'), document.fonts.load('italic 96px OldStdIt', '35 ×'), document.fonts.load('52px FellSC', 'A')]);
  paperTex = makePaper(W * MS, H * MS, 7);
  { const pc = canvas(1024, 1024), pg = pc.getContext('2d'); pg.drawImage(makePaper(1024, 1024, 11), 0, 0); PAT.paper = MAIN.createPattern(pc, 'repeat');
    const tb = canvas(1024, 1024), bg = tb.getContext('2d'); bg.fillStyle = C.table; bg.fillRect(0, 0, 1024, 1024); bg.globalCompositeOperation = 'overlay'; bg.globalAlpha = .7; bg.drawImage(makePaper(1024, 1024, 33), 0, 0);
    tablePat = MAIN.createPattern(tb, 'repeat'); }
  try { ALIGN = await fetch('vo/el/align.json').then(r => { if (!r.ok) throw 0; return r.json(); }); VOENV = await fetch('vo/el/env.json').then(r => r.json()); ALIGN.real = true; }
  catch (e) { ALIGN = draftAlign(); VOENV = []; }
  wordTimes(); buildTimes(); buildCam(); buildHost(); window.EV = buildEvents(); window.TIMES = T; window.WORDS = WT;
  const load = async (key, src) => { const im = new Image(); im.src = src; await im.decode(); SPR[key] = im; };
  await Promise.all([...[0, 1, 2, 3, 4, 5].map(i => load('a' + i, `sprites/hw_${i}.png`)), ...Array.from({ length: 30 }, (_, i) => load('b' + (i + 1), `sprites30/p${String(i + 1).padStart(2, '0')}.png`)), ...['idle', 'wow', 'think'].map(n => load('k_' + n, `kids-sticker/ani_${n}.png`))]);
  PAT.hook = bakeCard({ path: rectPath(1000, 720), bw: 1000, bh: 720, col: '#FBF8F0', seed: 61, dashed: false, rim: 9, print: g => {
    g.strokeStyle = 'rgba(95,147,166,.45)'; g.lineWidth = 2; for (let y = -230; y < 340; y += 64) { g.beginPath(); g.moveTo(-480, y); g.lineTo(480, y); g.stroke(); }
    g.strokeStyle = 'rgba(200,70,58,.5)'; g.beginPath(); g.moveTo(-440, -340); g.lineTo(-440, 340); g.stroke(); } });
  PAT.why = bakeCard({ path: rectPath(1000, 1000), bw: 1000, bh: 1000, col: '#FBF3DF', seed: 64, dashed: false, rim: 9, print: g => { g.strokeStyle = 'rgba(43,34,25,.8)'; g.lineWidth = 5; g.strokeRect(-480, -480, 960, 960); } });
  PAT.bonus = bakeCard({ path: rectPath(1000, 720), bw: 1000, bh: 720, col: '#FBF3DF', seed: 62, dashed: false, rim: 9, print: g => { g.strokeStyle = 'rgba(184,57,44,.8)'; g.lineWidth = 5; g.setLineDash([22, 12]); g.strokeRect(-480, -340, 960, 680); } });
  window.render = t => renderFilm(t);
  window.READY = true;
}
boot();
window.__ALLTXT = () => TXT.map(e => ({ id: e.id, text: e.text, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1 }));
window.__MOVING = t => { const a = camAt(t), b = camAt(t - .15); return Math.abs(a.f[0] - b.f[0]) + Math.abs(a.f[1] - b.f[1]) > 6 || Math.abs(a.z - b.z) > .01; };
