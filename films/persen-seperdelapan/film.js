// HAWREIREI — Trik 2 Detik: 12,5% × 640 (jalur SKD). 9:16, one continuous paper world (hawreirei-style/STYLE.md).
// Naskah: naskah.md. 12,5% flips into 1/8, then into ": 8", and 640 : 8 = 80 | 12,5% × 240 = 30 | why: a fraction wall, 100% halved three times = 8 parts |
// trap: dividing by 4 is 25% | challenge 37,5% × 240 (= 90, pinned later) with 3 of the 8 parts lit as the only hint.
// Built on films/kali-11-panjang. Timing: at('v03', 3) = the moment word 3 of line v03 starts, from vo/el/align.json when the voice exists,
// otherwise from the draft pace (6 syllables per second and a breath after every answer).
let VO_OFF = 0.3, ALIGN = null, CAPS = [], DUR = 0, T = {};
const LINES = {
  v01: 'Dua belas koma lima persen dari enam ratus empat puluh. Bisa jawab dalam dua detik?',
  v02: 'Dua belas koma lima persen itu seperdelapan. Jadi, bagi delapan saja.',
  v03: 'Enam ratus empat puluh dibagi delapan... delapan puluh!',
  v04: 'Coba lagi. Dua belas koma lima persen dari dua ratus empat puluh: tiga puluh!',
  v05: 'Kenapa bisa? Seratus persen dibelah dua, lima puluh. Belah lagi, dua puluh lima. Belah lagi, dua belas koma lima. Jadinya delapan bagian!',
  v06: 'Tapi hati-hati, jangan dibagi empat. Seperempat itu dua puluh lima persen.',
  v07: 'Ini berguna untuk TIU. Giliranmu: tiga puluh tujuh koma lima persen dari dua ratus empat puluh.',
  v08: 'Tulis jawabanmu di komentar!',
};
const SAY = {   // caption parts: [text, first word]
  v01: [['12,5% dari 640. Bisa jawab dalam 2 detik?', 0]],
  v02: [['12,5% itu F{1}{8}.', 0], ['Jadi, bagi 8 saja.', 7]],
  v03: [['640 dibagi 8…', 0], ['80!', 6]],
  v04: [['Coba lagi. 12,5% dari 240:', 0], ['30!', 12]],
  v05: [['Kenapa bisa?', 0], ['100% dibelah dua, 50%.', 2], ['Belah lagi, 25%.', 8], ['Belah lagi, 12,5%.', 13], ['Jadinya 8 bagian!', 19]],
  v06: [['Tapi hati-hati, jangan dibagi 4.', 0], ['F{1}{4} itu 25%.', 5]],
  v07: [['Ini berguna untuk TIU.', 0], ['Giliranmu: 37,5% dari 240.', 4]],
  v08: [['Tulis jawabanmu di komentar!', 0]],
};
const syl = w => Math.max(1, (w.toLowerCase().match(/[aiueo]/g) || []).length - (/(ai|au|oi)$/.test(w.toLowerCase().replace(/[^a-z]/g, '')) ? 1 : 0));
const wordsOf = id => LINES[id].split(/\s+/);
function draftAlign() {   // one segment per clause at the creator's own pace
  const RATE = 6.0, GAP = { v03: 1.7, v04: 1.1, v05: 1.2, v06: 1.4 }, out = []; let t = 0;   // GAP: a breath so the finished sum can be read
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
    pull: e('v01') + .02, ring: at('v02', 0) - .1, pct: at('v02', 2), eighth: at('v02', 6), n640: at('v02', 7), div: at('v02', 8), by8: at('v02', 9) - .1, say640: at('v03', 0), say8: at('v03', 5), res: at('v03', 6), hint: at('v03', 6) + .5,
    toTwo: Math.max(e('v03') + .3, at('v04') - .6), twoCard: Math.max(e('v03') + .65, at('v04') - .25), twoQ: at('v04', 2) - .1, two8: at('v04', 5), two240: at('v04', 8), tRes: at('v04', 12),
    toWhy: Math.max(e('v04') + .2, at('v05') - .7), full: at('v05', 2) - .05, cut1: at('v05', 4), half: at('v05', 6), cut2: at('v05', 8), quarter: at('v05', 10), cut3: at('v05', 13), part: at('v05', 15), count: at('v05', 19), eq: at('v05', 21),
    toTrap: Math.max(e('v05') + .15, at('v06') - .55), pill: at('v06') + .1, tq: at('v06', 2) - .1, wrong: at('v06', 4), quart: at('v06', 5), is25: at('v06', 7), right: at('v06', 10) + .15,
    toBonus: Math.max(e('v06') + .1, at('v07') - .6), bonus: at('v07') + .1, tiu: at('v07', 1), turn: at('v07', 4), bonusQ: at('v07', 5), lit: [at('v07', 6), at('v07', 7) + .1, at('v07', 9)], send: at('v08'), type: at('v08', 1), two: at('v08', 3),
  };
  T.pull0 = T.pull; T.fix = T.right; T.toBig = T.toTwo; T.bRes = T.tRes;   // pull0: watermark fades; fix, toBig, bRes: names the draft music uses
  DUR = Math.ceil((e('v08') + 2.2) * 24) / 24; window.DUR = DUR;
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
  for (const [t0, am] of [[T.res, 11], [T.tRes, 9], [T.wrong, 7], [T.eq, 4], [T.bonus, 4]]) { const s = shake(t, t0, am); sx += s[0]; sy += s[1]; sr += s[2]; }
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

// ---------------------------------------------------------------- the question card "12,5% × n = ?"
const ROT = -1.2, NUM_Y = 10;
function numLayout(g, p, n, size) {   // left edge and the centres of the percent, the number and the question mark, card-local
  g.save(); g.font = `${size}px Lilita`; const w = s => g.measureText(s).width, wp = w(p), wx = w(' × '), wn = w(n), body = wp + wx + wn + w(' = '), q = w('?'), x0 = -(body + q) / 2; g.restore();
  return { x0, body, q, wp, wn, pc: x0 + wp / 2, nc: x0 + wp + wx + wn / 2 };
}
function askCard(g, t, key, [x, y], o) {   // t0 null = printed from frame 1
  const draw = () => {
    pill(g, key + '-pill', o.pill, 0, -262, 46, o.pillCol);
    const L = numLayout(g, o.p, o.n, o.size), u = t - (o.t0 ?? 0), a = 9 * Math.sin(u * 7) * clamp(u / .4, 0, 1) * (t < o.still ? 1 : 0);
    for (const [c, w, a0, b0] of [[L.pc, L.wp, ...o.ringP], [L.nc, L.wn, ...o.ringN]]) {   // a blue loop behind the part that is being talked about
      if (t < a0 || t > b0) continue; const k = popIn(t, a0, .18), hw = w / 2 + 14;
      g.save(); g.translate(c, NUM_Y - o.size * .36); g.scale(k, k); g.globalAlpha = clamp((b0 - t) / .15, 0, 1); g.fillStyle = 'rgba(79,134,181,.3)'; g.beginPath(); g.roundRect(-hw, -o.size * .6, hw * 2, o.size * 1.2, 34); g.fill(); g.lineWidth = 11; g.strokeStyle = COLB; g.stroke(); g.restore();
    }
    rich(g, key + '-n', [[o.p, YEL], [' × ', C.ink], [o.n, YEL], [' = ', C.ink]], L.x0, NUM_Y, o.size, 'left');
    g.save(); g.translate(L.x0 + L.body + L.q / 2, NUM_Y - o.size * .36); g.rotate(a * D2R); rich(g, key + '-q', [['?', RED]], 0, o.size * .36, o.size); g.restore();   // the question mark fidgets until the trick starts
    if (o.sub) { rich(g, key + '-t', [['tanpa kalkulator', C.ink]], 0, 145, 60); rich(g, key + '-s', o.sub, 0, 240, 72); }   // the same two lines as 43 × 11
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
function slip(g, id, parts, x, y, size, o = {}) {   // a paper card with rich text: "12,5%", 1/8, ": 8"
  tile(g, id, '', x, y, o); const k = o.k ?? 1; if (k <= 0) return; g.save(); g.translate(x, y); g.rotate((o.rot || 0) * D2R); g.scale(k * (o.flip ?? 1), k); rich(g, id + 't', parts, 0, size * (parts[0][0].startsWith('F{') ? .3 : .36), size); g.restore();
}
const flipAt = (t, t0) => { const u = clamp((t - t0 + .1) / .24, 0, 1); return [u > .5, Math.max(.04, Math.abs(Math.cos(Math.PI * u)))]; };
// under the card: 12,5% comes down, flips into 1/8, then into the 8 of "640 : 8"
function divScene(g, t, key, pos, o) {
  const [x, y] = pos, S = 1.2, wy = y + 690, XN = x - 122, XC = x + 88, X8 = x + 238, L = numLayout(g, '12,5%', o.n, o.size), cy = NUM_Y - o.size * .36, k0 = o.size / 124;
  if (t > o.pct) {
    const u = EASE.io(clamp((t - o.pct) / .42, 0, 1)), m = EASE.io(clamp((t - o.num + .2) / .36, 0, 1)), p0 = toWorld(pos, [L.pc, cy]), p = m > 0 ? mixP([x, wy], [X8, wy], m, 50) : mixP(p0, [x, wy], u, 20);
    const [f1, s1] = flipAt(t, o.eighth), [f2, s2] = flipAt(t, o.by8), q = { k: lerp(k0, S, u), lift: Math.sin(Math.PI * u) * .8 + Math.sin(Math.PI * m) * .6 };
    if (f2) tile(g, key + '-8', '8', p[0], p[1], { ...q, col: YEL, flip: s2, glow: Math.max(pulse(t, o.by8 + .1), pulse(t, o.say8, .6)) });
    else if (f1) slip(g, key + '-f', [['F{1}{8}', YEL]], p[0], p[1], 128, { ...q, w: 170, flip: Math.min(s1, s2), glow: pulse(t, o.eighth + .1, .8) });
    else slip(g, key + '-p', [['12,5%', YEL]], p[0], p[1], 112, { ...q, w: 330, flip: s1 });
  }
  if (t > o.num - .1) { const u = EASE.io(clamp((t - o.num + .1) / .42, 0, 1)), p = mixP(toWorld(pos, [L.nc, cy]), [XN, wy], u, 30);
    tile(g, key + '-num', o.n, p[0], p[1], { w: 262, k: lerp(k0, S, u), lift: Math.sin(Math.PI * u) * .8, glow: Math.max(pulse(t, o.num + .3, .5), pulse(t, o.sayN, .7)), glowCol: COLB }); }
  { const [f, sq] = flipAt(t, o.by8), k = popIn(t, o.num + .24, .2); if (k > 0) { g.save(); g.translate(XC, wy); g.scale(k * sq, k); rich(g, key + '-c', [[f ? ':' : '×', C.ink]], 0, f ? 50 : 46, f ? 170 : 140); g.restore(); } }   // never "640 : 1/8": the sign and the card turn over together
  if (o.hint) popRich(g, key + '-h', o.hintTxt, x + 40, y + 500, 70, t, o.hint);
  banner(g, t, key, [x + 6, y + 196], o.res, o.res_txt, { w: 620, size: 216, big: o.big });
}
// ---------------------------------------------------------------- why: a fraction wall. Every row is the row above, cut in half
const WX = 432, ROWH = 122;
function bar(g, x0, y0, w, h, col, a = 1) {
  g.save(); g.globalAlpha *= a; g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 8; g.shadowOffsetX = 4; g.shadowOffsetY = 6; g.fillStyle = col; g.beginPath(); g.roundRect(x0, y0, w, h, 14); g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); g.restore();
}
function strip(g, id, x, y, w, h, n, col, o = {}) {   // n equal parts, centred on x; o.lit(i) 0..1 colours a part
  const gap = o.gap ?? 8, cw = (w - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) { const x0 = x - w / 2 + i * (cw + gap), l = o.lit ? o.lit(i) : 1; bar(g, x0, y - h / 2, cw, h, '#FBF3DF'); if (l > 0) bar(g, x0, y - h / 2, cw, h, col, l);
    const s = o.lab && o.lab(i); if (s) { const k = o.labK ? o.labK(i) : 1; if (k > 0) { g.save(); g.translate(x0 + cw / 2, y); g.scale(k, k); rich(g, id + i, [[s, '#FBF3DF']], 0, o.size * .36, o.size); g.restore(); } } }
}
function whyScene(g, t) {
  const [x, y] = P.why; card(g, PAT.why, x, y, .6, t, T.toWhy + .3);
  onCard(g, x, y, .6, t, T.toWhy + .3, () => {
    pill(g, 'w-pill', 'KENAPA BISA?', 0, -425, 46);
    const Y = i => -290 + i * 146, W2 = WX * 2;
    const k0 = popIn(t, T.full, .24); if (k0 > 0) { g.save(); g.translate(0, Y(0)); g.scale(k0, k0); strip(g, 'w-r0', 0, 0, W2, ROWH, 1, PEN, { lab: () => '100%', size: 84 }); g.restore(); }
    for (const [r, n, cutT, say, col, lab, size] of [[1, 2, T.cut1, T.half, COLB, '50%', 80], [2, 4, T.cut2, T.quarter, COLC, '25%', 74], [3, 8, T.cut3, T.part, YEL, null, 70]]) {
      if (t < cutT) continue;
      const d = EASE.io(clamp((t - cutT) / .36, 0, 1)), o = EASE.o(clamp((t - Math.max(cutT + .36, say - .12)) / .2, 0, 1)), yy = lerp(Y(r - 1), Y(r), d);   // a copy of the row above slides down, then every piece is cut in two
      const m = o > 0 ? n : n / 2, prev = [PEN, COLB, COLC][r - 1];
      strip(g, 'w-r' + r, 0, yy, W2, ROWH, m, o > 0 ? col : prev, { gap: o > 0 ? lerp(0, 10, o) : 8, size, lab: i => o <= 0 ? null : r < 3 ? lab : t > T.count + i * .1 ? String(i + 1) : null, labK: i => r < 3 ? o : popIn(t, T.count + i * .1, .18) });
      if (d >= 1 && o < 1) for (let i = 0; i < n / 2; i++) { const cx = -WX + (i + .5) * W2 / (n / 2); g.save(); g.globalAlpha = 1 - o; g.strokeStyle = RED; g.lineWidth = 9; g.lineCap = 'round'; g.setLineDash([16, 14]); g.beginPath(); g.moveTo(cx, yy - ROWH * .7); g.lineTo(cx, yy + ROWH * .7); g.stroke(); g.restore(); }
    }
    if (t > T.part) {   // one part of the last row, named
      const k = popIn(t, T.part, .22), cw = W2 / 8, cx = -WX + cw / 2; g.save(); g.globalAlpha = k; g.lineWidth = 10; g.strokeStyle = RED; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.roundRect(cx - cw / 2 - 6, Y(3) - ROWH / 2 - 8, cw + 6, ROWH + 16, 18); g.stroke(); g.beginPath(); g.moveTo(cx, Y(3) + ROWH / 2 + 12); g.quadraticCurveTo(cx, 340, cx + 92 * k, 344); g.stroke(); g.restore();
      const full = t > T.eq - .05; popRich(g, 'w-p', [['12,5%', YEL]], full ? -108 : -108, 392, 138, t, T.part); if (full) popRich(g, 'w-e', [['= ', C.ink], ['F{1}{8}', RED]], 218, 392, 158, t, T.eq);
    }
  });
}
// ---------------------------------------------------------------- the trap: a neighbour sum of 10 carries
function mark(g, x, y, r, ok, t, t0) {   // a round tick or cross
  const k = popIn(t, t0, .22); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k);
  g.fillStyle = ok ? GRN : RED; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
  g.strokeStyle = '#FBF3DF'; g.lineWidth = r * .26; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  if (ok) { g.moveTo(-r * .42, r * .02); g.lineTo(-r * .1, r * .36); g.lineTo(r * .46, -r * .34); } else { g.moveTo(-r * .34, -r * .34); g.lineTo(r * .34, r * .34); g.moveTo(r * .34, -r * .34); g.lineTo(-r * .34, r * .34); }
  g.stroke(); g.restore();
}
function trapScene(g, t) {
  const [x, y] = P.trap, wy = y + 130;
  { const k = popIn(t, T.pill, .22); if (k > 0) { g.save(); g.translate(x, y - 145); g.scale(k, k); pill(g, 't-pill', 'AWAS JEBAKAN', 0, 0, 54, RED); g.restore(); } }
  const k = popIn(t, T.tq, .22), bad = t > T.wrong, r = bad ? 5 * Math.sin((t - T.wrong) * 38) * Math.exp(-(t - T.wrong) * 4) : 0, S = 1.16;
  if (k > 0) { tile(g, 't-n', '640', x - 135, wy, { k: k * S, w: 262 }); popRich(g, 't-c', [[':', C.ink]], x + 72, wy + 50, 170, t, T.tq + .1);
    const k4 = popIn(t, T.tq + .25, .22); tile(g, 't-4', '4', x + 215, wy, { k: k4 * S, col: bad ? RED : YEL, bg: bad ? '#FBE3DC' : '#FBF3DF', rot: r, glow: bad ? .9 : 0, glowCol: RED }); if (bad) mark(g, x + 312, wy - 108, 54, false, t, T.wrong); }
  // the same bar in four parts and in eight parts: one part of each
  const row = (id, n, cy, t0, tl, col, parts, ok) => { const u = popIn(t, t0, .24); if (u <= 0) return; g.save(); g.translate(x - 145, cy); g.scale(u, u); strip(g, id, 0, 0, 520, 112, n, col, { gap: 7, lit: i => i ? 0 : 1 }); g.restore(); popRich(g, id + 'l', parts, x + 335, cy + 28, 84, t, tl); if (ok) mark(g, x - 408, cy - 54, 38, true, t, tl + .1); };
  row('t-r4', 4, y + 390, T.quart, T.is25, RED, [['F{1}{4}', C.ink], [' = ', C.ink], ['25%', RED]]);
  row('t-r8', 8, y + 570, T.right, T.right + .15, YEL, [['F{1}{8}', C.ink], [' = ', C.ink], ['12,5%', YEL]], true);
}
// ---------------------------------------------------------------- challenge: 3 of the 8 parts are lit, the comment box waits
function bonusScene(g, t) {
  const [x, y] = P.bonus; card(g, PAT.bonus, x, y, -1.2, t, T.bonus - .2);
  onCard(g, x, y, -1.2, t, T.bonus - .2, () => {
    const q = t > T.turn; pill(g, 'b-pill', q ? 'TANTANGAN' : 'BERGUNA UNTUK', 0, -262, 46, q ? RED : PEN);
    if (!q) { popRich(g, 'b-tiu', [['TIU', YEL]], 0, 70, 260, t, T.tiu); popRich(g, 'b-skd', [['SKD CPNS', C.ink]], 0, 215, 84, t, T.tiu + .3); return; }
    popRich(g, 'b-1', [['37,5%', YEL], [' × ', C.ink], ['240', YEL], [' = ', C.ink], ['?', RED]], 0, 0, 134, t, T.bonusQ - .1);
    if (t > T.send) popRich(g, 'b-2', [['tulis di ', C.ink], ['komentar', RED]], 0, 190, 84, t, T.send + .05);
  });
  { const k = popIn(t, T.bonusQ + .15, .24); if (k > 0) { g.save(); g.translate(x + 10, y + 476); g.scale(k, k); strip(g, 'b-s', 0, 0, 800, 104, 8, YEL, { gap: 8, lit: i => i < 3 ? clamp((t - T.lit[i]) / .12, 0, 1) : 0 }); g.restore(); }
    if (t > T.lit[2]) { const a = clamp((t - T.lit[2]) / .2, 0, 1), x0 = x + 10 - 400, w = 300; g.save(); g.globalAlpha = a; g.strokeStyle = C.ink; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x0 + 4, y + 540); g.lineTo(x0 + 4, y + 558); g.lineTo(x0 + w - 6, y + 558); g.lineTo(x0 + w - 6, y + 540); g.stroke(); g.restore(); popRich(g, 'b-l', [['3 × ', C.ink], ['12,5%', YEL]], x0 + w / 2 + 6, y + 632, 72, t, T.lit[2]); } }
  if (t < T.send - .05) return;
  { const k = popIn(t, T.send - .05, .25), bx = x + 66, by = y + 768, w = 470, h = 200;   // an empty comment, cursor blinking
    g.save(); g.translate(bx, by); g.scale(k, k); g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 12; g.shadowOffsetX = 7; g.shadowOffsetY = 10;
    g.fillStyle = '#FBF8F0'; g.beginPath(); g.moveTo(-w / 2 + 50, h / 2 - 8); g.lineTo(-w / 2 + 20, h / 2 + 62); g.lineTo(-w / 2 + 130, h / 2 - 8); g.closePath(); g.fill(); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 60); g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = 7; g.strokeStyle = C.ink; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-w / 2 + 128, h / 2); g.lineTo(w / 2 - 60, h / 2); g.arcTo(w / 2, h / 2, w / 2, 0, 60); g.arcTo(w / 2, -h / 2, 0, -h / 2, 60); g.arcTo(-w / 2, -h / 2, -w / 2, 0, 60); g.arcTo(-w / 2, h / 2, -w / 2 + 60, h / 2, 60); g.lineTo(-w / 2 + 20, h / 2 + 62); g.lineTo(-w / 2 + 128, h / 2); g.closePath(); g.stroke();
    g.save(); g.globalAlpha *= .42; rich(g, 'b-c', [['jawabanku', C.ink]], -34, 26, 72); g.restore(); if (((t - T.send) % .8) < .48) { g.fillStyle = RED; g.fillRect(150, -48, 13, 96); } g.restore(); }
  if (t > T.two) { const kk = popIn(t, T.two, .25); g.save(); g.translate(x + 432, y + 750); g.scale(kk, kk); stopwatch(g, 0, 0, 82, Math.min(2, (t - T.two) * 1.1), '2 detik'); g.restore(); }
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
  const S = [[at('v01', 10), 'think'], [T.pull, 'pointyou'], [T.pct, 'pointer'], [T.eighth, 'idea'], [T.n640, 'present'], [T.by8, 'idea'], [T.say640, 'thumbs'], [T.res, 'pointer'], [T.toTwo, 'cheer'],
    [T.twoQ, 'pointyou'], [T.tRes, 'pointer'], [T.toWhy, 'cheer'], [T.full, 'shrug'], [T.cut2, 'pointer'], [T.cut3, 'idea'], [T.count, 'pointer'], [T.toTrap, 'present'],
    [T.tq, 'pointyou'], [T.wrong, 'crossed'], [T.quart, 'wrong'], [T.right, 'pointer'], [T.toBonus, 'thumbs'], [T.turn, 'idea'], [T.lit[0], 'pointyou'], [T.send, 'pointer'], [T.two, 'write'], [DUR + 9, 'wave']];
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
    askCard(g, tq, 'h', P.hook, { p: '12,5%', n: '640', size: 134, pill: 'TRIK 2 DETIK', pillCol: RED, sub: [['bisa dalam ', C.ink], ['2 detik?', RED]], t0: null, still: T.pull, ringP: [T.ring, T.pct + .25], ringN: [T.n640 - .1, T.n640 + .5] });
    const ks = 1 - EASE.i(clamp((tq - T.pull + .1) / .25, 0, 1)); if (ks > .01) { g.save(); g.translate(330, 2215); g.scale(ks, ks); stopwatch(g, 0, 0, 150, t % 2.4, null); g.restore(); }
    divScene(g, tq, 'h', P.hook, { n: '640', size: 134, pct: T.pct, eighth: T.eighth, num: T.n640, div: T.div, by8: T.by8, sayN: T.say640, say8: T.say8, res: T.res, res_txt: '80', big: true, hint: T.hint, hintTxt: [['64 : 8 = 8', C.ink], [', tempel ', C.ink], ['0', RED]] });
  }
  if (near(v, 'big')) {
    askCard(g, tq, 'g', P.big, { p: '12,5%', n: '240', size: 134, pill: 'COBA LAGI', pillCol: '#2D5F8A', t0: T.twoCard, still: T.twoQ, ringP: [T.twoQ, T.twoQ + .55], ringN: [T.two240 - .2, T.two240 + .4] });
    divScene(g, tq, 'g', P.big, { n: '240', size: 134, pct: T.twoQ + .3, eighth: T.two8 - .1, num: T.two240, div: T.two240 + .35, by8: T.two240 + .85, sayN: 1e9, say8: 1e9, res: T.tRes, res_txt: '30' });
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
  move(T.pull, .7); E(T.ring, 'pop'); E(T.pct, 'swish', { d: .4 }); E(T.pct + .4, 'slapS'); E(T.eighth - .1, 'swish', { d: .24 }); E(T.eighth + .05, 'note', { m: 72 }); E(T.n640 - .1, 'swish', { d: .4 }); E(T.n640 + .3, 'slapS', { pan: -.3 }); E(T.n640 + .24, 'pop'); E(T.by8 - .1, 'swish', { d: .24, pan: .2 }); E(T.by8 + .05, 'note', { m: 76 });
  E(T.say640, 'tick', { pan: -.3 }); E(T.say8, 'tick', { pan: .3 }); E(T.res, 'stamp'); E(T.res + .03, 'chime', { m: 1 }); E(T.hint, 'pop');
  move(T.toTwo, .75, .3); E(T.twoCard + .2, 'slap'); E(T.twoQ + .3, 'swish', { d: .4 }); E(T.two8, 'note', { m: 72 }); E(T.two240 + .3, 'slapS', { pan: -.3 }); E(T.two240 + .9, 'note', { m: 76 }); E(T.tRes, 'stamp'); E(T.tRes + .03, 'chime', { m: 1 });
  move(T.toWhy, .8); E(T.toWhy + .5, 'slap'); E(T.full, 'pop');
  [[T.cut1, T.half, 72], [T.cut2, T.quarter, 76], [T.cut3, T.part, 79]].forEach(([c, h, m]) => { E(c, 'swish', { d: .36 }); E(Math.max(c + .36, h - .12), 'slapS'); E(Math.max(c + .4, h - .08), 'note', { m }); });
  for (let i = 0; i < 8; i++) E(T.count + i * .1, 'tick', { pan: -.4 + i * .11 }); E(T.eq, 'note', { m: 84 }); E(T.eq + .05, 'chime', { m: 0 });
  move(T.toTrap, .75, -.3); E(T.pill, 'pop'); E(T.tq, 'slapS'); E(T.tq + .25, 'pop', { pan: .2 }); E(T.wrong, 'stamp'); E(T.quart, 'slapS'); E(T.is25, 'pop', { pan: .3 }); E(T.right, 'slapS'); E(T.right + .25, 'chime', { m: 0 });
  move(T.toBonus, .75); E(T.bonus, 'slap'); E(T.tiu, 'pop'); E(T.turn, 'pop'); E(T.bonusQ, 'pop'); T.lit.forEach((a, i) => E(a, 'note', { m: [72, 76, 79][i] })); E(T.send, 'slapS', { pan: .2 }); E(T.send + .05, 'chime', { m: 0 });
  for (let i = 0; i < 4; i++) E(T.two + i * .45, 'tick', { pan: .3 });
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
