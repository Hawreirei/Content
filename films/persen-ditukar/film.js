// HAWREIREI — Trik 2 Detik: 16% × 25 (persen yang ditukar, jalur SKD). 9:16, one continuous paper world (hawreirei-style/STYLE.md).
// Naskah: naskah.md. 16 and 25 trade places while the % sign stays: 25% × 16 = 16 : 4 = 4 | 36% × 50 = 50% × 36 = 18 |
// why: a sheet of 16 × 25 squares turned on its side is 25 × 16, the same 400, and both are divided by 100 | swap only toward 25, 50 or 75 |
// challenge 12% × 75 (= 9, pinned later), a paper plane carries it to a friend.
// Built on films/persen-seperdelapan. Timing: at('v03', 3) = the moment word 3 of line v03 starts, from vo/el/align.json when the voice exists,
// otherwise from the draft pace (6 syllables per second and a breath after every answer).
let VO_OFF = 0.3, ALIGN = null, CAPS = [], DUR = 0, T = {};
const LINES = {
  v01: 'Enam belas persen dari dua puluh lima. Bisa jawab dalam dua detik?',
  v02: 'Tukar saja angkanya. Jadi dua puluh lima persen dari enam belas.',
  v03: 'Dua puluh lima persen itu seperempat. Enam belas dibagi empat...',
  v04: 'Empat!',
  v05: 'Coba lagi. Tiga puluh enam persen dari lima puluh. Tukar: lima puluh persen dari tiga puluh enam. Separuhnya, delapan belas!',
  v06: 'Kenapa boleh ditukar? Persen itu dibagi seratus. Enam belas kali dua puluh lima, atau dua puluh lima kali enam belas, hasilnya sama. Dibagi seratusnya juga sama.',
  v07: 'Tapi hati-hati. Tukar hanya kalau jadi lebih mudah: cari dua puluh lima, lima puluh, atau tujuh puluh lima.',
  v08: 'Ini berguna untuk TIU. Giliranmu: dua belas persen dari tujuh puluh lima.',
  v09: 'Kirim ke temanmu, suruh jawab dalam dua detik!',
};
const SAY = {   // caption parts: [text, first word]
  v01: [['16% dari 25. Bisa jawab dalam 2 detik?', 0]],
  v02: [['Tukar saja angkanya.', 0], ['Jadi 25% dari 16.', 3]],
  v03: [['25% itu F{1}{4}.', 0], ['16 dibagi 4…', 6]],
  v04: [['4!', 0]],
  v05: [['Coba lagi. 36% dari 50.', 0], ['Tukar: 50% dari 36.', 9], ['Separuhnya, 18!', 17]],
  v06: [['Kenapa boleh ditukar?', 0], ['Persen itu dibagi 100.', 3], ['16 × 25,', 7], ['atau 25 × 16,', 13], ['hasilnya sama.', 20], ['Dibagi 100-nya juga sama.', 22]],
  v07: [['Tapi hati-hati.', 0], ['Tukar hanya kalau jadi lebih mudah:', 2], ['cari 25, 50, atau 75.', 8]],
  v08: [['Ini berguna untuk TIU.', 0], ['Giliranmu: 12% dari 75.', 4]],
  v09: [['Kirim ke temanmu, suruh jawab dalam 2 detik!', 0]],
};
const syl = w => Math.max(1, (w.toLowerCase().match(/[aiueo]/g) || []).length - (/(ai|au|oi)$/.test(w.toLowerCase().replace(/[^a-z]/g, '')) ? 1 : 0));
const wordsOf = id => LINES[id].split(/\s+/);
function draftAlign() {   // one segment per clause at the creator's own pace
  const RATE = 6.0, GAP = { v04: 1.6, v05: 1.1, v06: 1.3, v07: 1.2, v08: .7 }, out = []; let t = 0;   // GAP: a breath so the finished sum can be read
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
    pull: e('v01') + .02, down: Math.max(e('v01') + .3, at('v02') - .25), swap: at('v02', 1), say25: at('v02', 4), say16: at('v02', 9), merge: at('v03') - .08, frac: at('v03', 5), n16: at('v03', 6), by4: at('v03', 8), say4: at('v03', 9), res: at('v04') + .04,
    toTwo: Math.max(e('v04') + .3, at('v05') - .6), twoCard: Math.max(e('v04') + .65, at('v05') - .25), say36: at('v05', 2) - .05, say50: at('v05', 7) - .05, down2: at('v05', 8), swap2: at('v05', 9) + .12, sw50: at('v05', 10) + .1, sw36: at('v05', 14), merge2: at('v05', 16), half: at('v05', 17), tRes: at('v05', 18) + .04,
    toWhy: Math.max(e('v05') + .2, at('v06') - .7), pct: at('v06', 3), by100: at('v06', 5), g1: at('v06', 7), g1b: at('v06', 10), g2: at('v06', 13), g2a: at('v06', 14) + .1, g2b: at('v06', 18), same: at('v06', 20), div: at('v06', 22), four: at('v06', 25),
    toTrap: Math.max(e('v06') + .9, at('v07') - .55), pill: at('v07') + .1, tq: at('v07', 2) - .05, tSwap: at('v07', 4), wrong: at('v07', 6), good: [at('v07', 9), at('v07', 12), at('v07', 15)],
    toBonus: Math.max(e('v07') + .1, at('v08') - .6), bonus: at('v08') + .1, tiu: at('v08', 1), turn: at('v08', 4), bonusQ: at('v08', 5), tip: at('v08', 8) + .1, send: at('v09'), land: at('v09', 3), two: at('v09', 6),
  };
  T.pull0 = T.pull; T.fix = T.good[0]; T.toBig = T.toTwo; T.bRes = T.tRes;   // pull0: watermark fades; fix, toBig, bRes: names the draft music uses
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
  for (const [t0, am] of [[T.res, 11], [T.tRes, 9], [T.wrong, 6], [T.four, 5], [T.bonus, 4]]) { const s = shake(t, t0, am); sx += s[0]; sy += s[1]; sr += s[2]; }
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

// ---------------------------------------------------------------- the question card "16% × 25 = ?"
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
function slip(g, id, parts, x, y, size, o = {}) {   // a paper card with rich text: "25%", 1/4
  tile(g, id, '', x, y, o); const k = o.k ?? 1; if (k <= 0) return; g.save(); g.translate(x, y); g.rotate((o.rot || 0) * D2R); g.scale(k * (o.flip ?? 1), k); rich(g, id + 't', parts, 0, size * (parts[0][0].startsWith('F{') ? .3 : .36), size); g.restore();
}
const flipAt = (t, t0) => { const u = clamp((t - t0 + .1) / .24, 0, 1); return [u > .5, Math.max(.04, Math.abs(Math.cos(Math.PI * u)))]; };
// under the card: both numbers come down, trade places over a % sign that stays, then 25% flips into 1/4 and into the 4 of "16 : 4"
function swapScene(g, t, key, pos, o) {
  const [x, y] = pos, S = 1.2, wy = y + 690, XA = x - 258, XP = x - 96, XT = x + 50, XB = x + 214, XF = x - 172 + 46 * EASE.io(clamp((t - o.frac) / .24, 0, 1)), XN = x - 96, XC = x + 66, X8 = x + 214, L = numLayout(g, o.a + '%', o.b, o.size), cy = NUM_Y - o.size * .36, k0 = o.size / 124;
  if (t < o.down) return;
  g.save(); g.font = `${o.size}px Lilita`; const aC = L.x0 + g.measureText(o.a).width / 2; g.restore();
  const u = EASE.io(clamp((t - o.down) / .42, 0, 1)), v = EASE.io(clamp((t - o.swap) / .62, 0, 1)), m = o.by ? EASE.io(clamp((t - o.by + .22) / .38, 0, 1)) : 0, lift = Math.sin(Math.PI * u) * .8 + Math.sin(Math.PI * v) * .9, k = lerp(k0, S, u), gone = t > o.merge;
  const swing = pulse(t, o.swap - .05, .75), kp = popIn(t, o.down + .3, .2);
  if (kp > 0) {
    if (!gone) { g.save(); g.translate(XP, wy); g.scale(kp * (1 + .22 * swing), kp * (1 + .22 * swing)); rich(g, key + '-pc', [['%', RED]], 0, 46, 130); g.restore(); }   // the sign that does not move
    const [f, sq] = o.by ? flipAt(t, o.by) : [false, 1]; g.save(); g.translate(lerp(XT, XC, m), wy); g.scale(kp * sq, kp); rich(g, key + '-c', [[f ? ':' : '×', C.ink]], 0, f ? 50 : 46, f ? 170 : 140); g.restore();
  }
  if (!gone) { const p = v > 0 ? mixP([XB, wy], [XA, wy], v, -175) : mixP(toWorld(pos, [L.nc, cy]), [XB, wy], u, 30); tile(g, key + '-b', o.b, p[0], p[1], { k, lift, col: YEL, rot: -10 * swing, glow: pulse(t, o.sayB, .8) }); }
  else {   // number and sign become one card: 25%, then 1/4, then 4
    const [f1, s1] = flipAt(t, o.frac), [f2, s2] = o.by ? flipAt(t, o.by) : [false, 1], kk = S * (1 + wob(t, o.merge, .07, 6, 9)), p = mixP([XF, wy], [X8, wy], m, 60), q = { k: kk, lift: Math.sin(Math.PI * m) * .6 };
    if (f2) tile(g, key + '-8', o.byTxt, p[0], p[1], { ...q, col: YEL, flip: s2, glow: Math.max(pulse(t, o.by + .1), pulse(t, o.say4, .6)) });
    else if (f1) slip(g, key + '-f', [[o.fr, YEL]], p[0], p[1], 128, { ...q, w: 170, flip: Math.min(s1, s2), glow: pulse(t, o.frac + .1, .8) });
    else slip(g, key + '-p', [[o.b + '%', YEL]], p[0], p[1], 112, { ...q, w: 262, flip: s1, glow: pulse(t, o.merge + .05, .6) });
  }
  { const p = m > 0 ? mixP([XB, wy], [XN, wy], m, -60) : v > 0 ? mixP([XA, wy], [XB, wy], v, 175) : mixP(toWorld(pos, [aC, cy]), [XA, wy], u, 20); tile(g, key + '-a', o.a, p[0], p[1], { k, lift: lift + Math.sin(Math.PI * m) * .6, rot: 10 * swing, glow: Math.max(pulse(t, o.sayA, .8), pulse(t, o.sayA2 ?? 1e9, .7)), glowCol: COLB }); }
  banner(g, t, key, [x + 6, y + 196], o.res, o.res_txt, { w: 690, size: 216, big: o.big });
}
// ---------------------------------------------------------------- why: the same sheet of squares, standing or lying down
const CELL = 13, SQ = '#F7DC8E';
function sheetOf(g, x, y, rot, k = 1) {   // 16 rows of 25 squares, centred
  if (k <= 0) return; const w = 25 * CELL, h = 16 * CELL; g.save(); g.translate(x, y); g.rotate(rot * D2R); g.scale(k, k);
  g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 9; g.shadowOffsetX = 5; g.shadowOffsetY = 7; g.fillStyle = SQ; g.fillRect(-w / 2, -h / 2, w, h); g.shadowColor = 'transparent';
  g.strokeStyle = 'rgba(43,34,25,.42)'; g.lineWidth = 1.8; g.beginPath(); for (let i = 1; i < 25; i++) { g.moveTo(-w / 2 + i * CELL, -h / 2); g.lineTo(-w / 2 + i * CELL, h / 2); } for (let i = 1; i < 16; i++) { g.moveTo(-w / 2, -h / 2 + i * CELL); g.lineTo(w / 2, -h / 2 + i * CELL); } g.stroke();
  g.lineWidth = 6; g.strokeStyle = C.ink; g.strokeRect(-w / 2, -h / 2, w, h); g.restore();
}
function whyScene(g, t) {
  const [x, y] = P.why; card(g, PAT.why, x, y, .6, t, T.toWhy + .3);
  onCard(g, x, y, .6, t, T.toWhy + .3, () => {
    pill(g, 'w-pill', 'KENAPA BOLEH?', 0, -425, 46);
    popRich(g, 'w-p', [['%', RED]], -246, -284, 100, t, T.pct); popRich(g, 'w-p2', [['artinya ', C.ink], [': 100', COLB]], 66, -288, 82, t, T.by100);
    const A = [-205, -14], B = [232, -14], hw = 25 * CELL / 2, hh = 16 * CELL / 2;
    sheetOf(g, ...A, 0, popIn(t, T.g1, .24)); popRich(g, 'w-a', [['16', PEN]], A[0] - hw - 44, A[1] + 20, 62, t, T.g1 + .1); popRich(g, 'w-b', [['25', YEL]], A[0], A[1] - hh - 18, 62, t, T.g1b);
    if (t > T.g2) { const u = EASE.io(clamp((t - T.g2) / .62, 0, 1)), p = mixP(A, B, u, 40); sheetOf(g, p[0], p[1], 90 * u); }   // the very same sheet, turned on its side
    popRich(g, 'w-c', [['25', YEL]], B[0] - hh - 46, B[1] + 20, 62, t, Math.max(T.g2a, T.g2 + .55)); popRich(g, 'w-d', [['16', PEN]], B[0], B[1] - hw - 14, 62, t, T.g2b);
    popRich(g, 'w-e', [['400', C.ink]], A[0], 252, 96, t, T.same); popRich(g, 'w-f', [['400', C.ink]], B[0], 252, 96, t, T.same + .12); popRich(g, 'w-g', [['=', C.ink]], 14, 252, 96, t, T.same + .24);
    popRich(g, 'w-h', [[': 100', COLB]], A[0], 336, 66, t, T.div); popRich(g, 'w-i', [[': 100', COLB]], B[0], 336, 66, t, T.div + .12);
    popRich(g, 'w-j', [['4', GRN]], A[0], 448, 116, t, T.four - .1); popRich(g, 'w-k', [['4', GRN]], B[0], 448, 116, t, T.four + .02); popRich(g, 'w-l', [['=', C.ink]], 14, 444, 96, t, T.four + .14);
  });
}
// ---------------------------------------------------------------- the trap: a swap that does not help
function mark(g, x, y, r, ok, t, t0) {   // a round tick or cross
  const k = popIn(t, t0, .22); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k);
  g.fillStyle = ok ? GRN : RED; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
  g.strokeStyle = '#FBF3DF'; g.lineWidth = r * .26; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  if (ok) { g.moveTo(-r * .42, r * .02); g.lineTo(-r * .1, r * .36); g.lineTo(r * .46, -r * .34); } else { g.moveTo(-r * .34, -r * .34); g.lineTo(r * .34, r * .34); g.moveTo(r * .34, -r * .34); g.lineTo(-r * .34, r * .34); }
  g.stroke(); g.restore();
}
function trapScene(g, t) {
  const [x, y] = P.trap;
  { const k = popIn(t, T.pill, .22); if (k > 0) { g.save(); g.translate(x, y - 145); g.scale(k, k); pill(g, 't-pill', 'AWAS JEBAKAN', 0, 0, 54, RED); g.restore(); } }
  const bad = t > T.wrong, r = bad ? 4 * Math.sin((t - T.wrong) * 38) * Math.exp(-(t - T.wrong) * 4) : 0;
  popRich(g, 't-a', [['17%', C.ink], [' × ', C.ink], ['23', C.ink]], x, y + 62, 132, t, T.tq);
  const ka = popIn(t, T.tSwap, .22); if (ka > 0) { g.save(); g.translate(x, y + 120); g.scale(ka, ka); g.strokeStyle = COLB; g.fillStyle = COLB; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -18); g.lineTo(0, 26); g.stroke(); g.beginPath(); g.moveTo(-26, 20); g.lineTo(26, 20); g.lineTo(0, 56); g.closePath(); g.fill(); g.restore(); }
  { const k = popIn(t, T.tSwap + .15, .22); if (k > 0) { g.save(); g.translate(x, y + 290); g.rotate(r * D2R); g.scale(k, k); rich(g, 't-b', [['23%', bad ? RED : C.ink], [' × ', C.ink], ['17', bad ? RED : C.ink]], 0, 0, 132); g.restore(); } }
  if (bad) { mark(g, x + 330, y + 246, 50, false, t, T.wrong); popRich(g, 't-s', [['tetap sulit', RED]], x, y + 382, 70, t, T.wrong + .15); }
  [['25%', 'F{1}{4}'], ['50%', 'F{1}{2}'], ['75%', 'F{3}{4}']].forEach(([p, f], i) => {   // the three that are worth swapping for
    const t0 = T.good[i], k = popIn(t, t0, .22), cx = x - 262 + i * 285, cy = y + 545; if (k <= 0) return;
    slip(g, 't-g' + i, [[p, YEL]], cx, cy, 96, { k, w: 252, glow: pulse(t, t0 + .1, .6) }); popRich(g, 't-f' + i, [['= ', C.ink], [f, C.ink]], cx, cy + 196, 92, t, t0 + .3); });
}
// ---------------------------------------------------------------- challenge: what TIU asks, then a paper plane to a friend
function plane(g, x, y, rot, k) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.shadowColor = 'rgba(30,20,10,.4)'; g.shadowBlur = 12; g.shadowOffsetX = 10; g.shadowOffsetY = 18;
  g.lineJoin = 'round'; g.fillStyle = '#FBF8F0'; g.beginPath(); g.moveTo(90, 0); g.lineTo(-70, -58); g.lineTo(-34, 0); g.lineTo(-70, 58); g.closePath(); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = '#CFE3F5'; g.beginPath(); g.moveTo(90, 0); g.lineTo(-70, 58); g.lineTo(-34, 0); g.closePath(); g.fill();
  g.lineWidth = 6; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(90, 0); g.lineTo(-70, -58); g.lineTo(-34, 0); g.lineTo(-70, 58); g.closePath(); g.moveTo(90, 0); g.lineTo(-34, 0); g.stroke(); g.restore();
}
function bonusScene(g, t) {
  const [x, y] = P.bonus; card(g, PAT.bonus, x, y, -1.2, t, T.bonus - .2);
  onCard(g, x, y, -1.2, t, T.bonus - .2, () => {
    const q = t > T.turn; pill(g, 'b-pill', q ? 'TANTANGAN' : 'BERGUNA UNTUK', 0, -262, 46, q ? RED : PEN);
    if (!q) { popRich(g, 'b-tiu', [['TIU', YEL]], 0, 70, 260, t, T.tiu); popRich(g, 'b-skd', [['SKD CPNS', C.ink]], 0, 215, 84, t, T.tiu + .3); return; }
    popRich(g, 'b-1', [['12%', YEL], [' × ', C.ink], ['75', YEL], [' = ', C.ink], ['?', RED]], 0, 0, 156, t, T.bonusQ - .1);
    if (t < T.send) popRich(g, 'b-t', [['tukar dulu', COLB], [', baru hitung', C.ink]], 0, 200, 72, t, T.tip);
    if (t > T.send) popRich(g, 'b-2', [['kirim ke ', C.ink], ['temanmu', RED]], 0, 205, 84, t, T.send + .05);
  });
  if (t < T.send - .5) return;
  const bx = x + 300, fy = y + 880, k = popIn(t, T.send - .5, .25), im = SPR[t > T.two ? 'k_think' : t > T.land ? 'k_wow' : 'k_idle'], t0 = t > T.two ? T.two : t > T.land ? T.land : 0;
  { const s = 440 / 497, u = t - t0, pop = t0 ? 1 + .09 * Math.exp(-u * 7) * Math.sin(u * 18) : 1;
    g.save(); g.translate(bx, fy); g.rotate(Math.sin(t * 1.9) * 1.4 * D2R); g.scale(k * s * (2 - pop), k * s * pop); g.shadowColor = 'rgba(30,18,6,.4)'; g.shadowBlur = 16; g.shadowOffsetX = 9; g.shadowOffsetY = 11; g.drawImage(im, -im.width / 2, -im.height); g.restore(); }
  // the paper plane leaves the host's hand and lands with the friend
  const a = [x - 330, y + 650], b = [bx - 215, fy - 330], c = [(a[0] + b[0]) / 2 - 20, y + 330], pt = q => [(1 - q) ** 2 * a[0] + 2 * q * (1 - q) * c[0] + q * q * b[0], (1 - q) ** 2 * a[1] + 2 * q * (1 - q) * c[1] + q * q * b[1]];
  if (t > T.send) { const q = EASE.io(clamp((t - T.send) / (T.land - T.send), 0, 1));
    g.save(); g.setLineDash([4, 26]); g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = RED; g.beginPath(); for (let i = 0; i <= 40 * q; i++) { const w = pt(i / 40); i ? g.lineTo(...w) : g.moveTo(...w); } g.stroke(); g.restore();
    const w = pt(q), n = pt(Math.min(1, q + .02)), o = pt(Math.max(0, q - .02)); plane(g, w[0], w[1], Math.atan2(n[1] - o[1], n[0] - o[0]), .95); }
  if (t > T.two) { const kk = popIn(t, T.two, .25); g.save(); g.translate(x - 65, y + 745); g.scale(kk, kk); stopwatch(g, 0, 0, 98, Math.min(2, (t - T.two) * 1.3), '2 detik'); g.restore(); }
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
  const S = [[at('v01', 10), 'think'], [T.down, 'pointyou'], [T.swap, 'pointer'], [T.say25, 'cheer'], [T.merge, 'pointer'], [T.frac, 'idea'], [T.n16, 'thumbs'], [T.res, 'pointer'], [T.toTwo, 'cheer'],
    [T.down2, 'pointyou'], [T.half, 'pointer'], [T.tRes, 'idea'], [T.toWhy, 'cheer'], [T.pct, 'shrug'], [T.g1, 'idea'], [T.g2, 'pointer'], [T.same, 'present'], [T.div, 'thumbs'], [T.toTrap, 'pointer'],
    [T.tq, 'pointyou'], [T.wrong, 'crossed'], [T.good[0], 'wrong'], [T.toBonus, 'pointer'], [T.turn, 'thumbs'], [T.tip, 'pointyou'], [T.send, 'idea'], [T.two, 'present'], [DUR + 9, 'wave']];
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
    askCard(g, tq, 'h', P.hook, { p: '16%', n: '25', size: 156, pill: 'TRIK 2 DETIK', pillCol: RED, sub: [['bisa dalam ', C.ink], ['2 detik?', RED]], t0: null, still: T.pull, ringP: [T.down - .1, T.down + .45], ringN: [T.down - .1, T.down + .45] });
    const ks = 1 - EASE.i(clamp((tq - T.pull + .1) / .25, 0, 1)); if (ks > .01) { g.save(); g.translate(330, 2215); g.scale(ks, ks); stopwatch(g, 0, 0, 150, t % 2.4, null); g.restore(); }
    swapScene(g, tq, 'h', P.hook, { a: '16', b: '25', size: 156, down: T.down, swap: T.swap, sayB: T.say25, sayA: T.say16, sayA2: T.n16, merge: T.merge, frac: T.frac, fr: 'F{1}{4}', by: T.by4, byTxt: '4', say4: T.say4, res: T.res, res_txt: '4', big: true });
  }
  if (near(v, 'big')) {
    askCard(g, tq, 'g', P.big, { p: '36%', n: '50', size: 156, pill: 'COBA LAGI', pillCol: '#2D5F8A', t0: T.twoCard, still: T.say36, ringP: [T.say36, T.say36 + .6], ringN: [T.say50, T.say50 + .55] });
    swapScene(g, tq, 'g', P.big, { a: '36', b: '50', size: 156, down: T.down2, swap: T.swap2, sayB: T.sw50, sayA: T.sw36, merge: T.merge2, frac: T.half, fr: 'F{1}{2}', by: null, res: T.tRes, res_txt: '18' });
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
  const swapSnd = (d, sw, mg, fr) => { E(d, 'swish', { d: .4 }); E(d + .4, 'slapS'); E(sw, 'swish', { d: .6 }); E(sw + .6, 'slapS'); E(sw + .62, 'note', { m: 72 }); E(mg, 'pop'); E(fr - .1, 'swish', { d: .24 }); E(fr + .05, 'note', { m: 76 }); };
  swapSnd(T.down, T.swap, T.merge, T.frac); E(T.by4 - .2, 'swish', { d: .36 }); E(T.by4 + .15, 'slapS'); E(T.by4 + .1, 'note', { m: 79 }); E(T.res, 'stamp'); E(T.res + .03, 'chime', { m: 1 });
  move(T.toTwo, .75, .3); E(T.twoCard + .2, 'slap'); E(T.say36, 'pop'); E(T.say50, 'pop'); swapSnd(T.down2, T.swap2, T.merge2, T.half); E(T.tRes, 'stamp'); E(T.tRes + .03, 'chime', { m: 1 });
  move(T.toWhy, .8); E(T.toWhy + .5, 'slap'); E(T.pct, 'pop'); E(T.by100, 'pop'); E(T.g1, 'slapS', { pan: -.3 }); E(T.g1b, 'pop', { pan: -.3 }); E(T.g2, 'swish', { d: .6, pan: .2 }); E(T.g2 + .6, 'slapS', { pan: .3 }); E(T.g2b, 'pop', { pan: .3 });
  E(T.same, 'note', { m: 72 }); E(T.same + .12, 'note', { m: 72 }); E(T.div, 'tick', { pan: -.3 }); E(T.div + .12, 'tick', { pan: .3 }); E(T.four, 'note', { m: 84 }); E(T.four + .05, 'chime', { m: 0 });
  move(T.toTrap, .75, -.3); E(T.pill, 'pop'); E(T.tq, 'slapS'); E(T.tSwap, 'pop'); E(T.wrong, 'stamp'); T.good.forEach((a, i) => { E(a, 'slapS', { pan: -.3 + i * .3 }); E(a + .05, 'note', { m: [72, 76, 79][i] }); });
  move(T.toBonus, .75); E(T.bonus, 'slap'); E(T.tiu, 'pop'); E(T.turn, 'pop'); E(T.bonusQ, 'pop'); E(T.tip, 'pop'); E(T.send, 'swish', { d: T.land - T.send, pan: .2 }); E(T.land, 'slapS', { pan: .4 }); E(T.land + .05, 'chime', { m: 0 });
  for (let i = 0; i < 3; i++) E(T.two + i * .4, 'tick');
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
