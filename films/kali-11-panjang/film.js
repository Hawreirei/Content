// HAWREIREI — Trik 2 Detik: 342 × 11 (lanjutan 43 × 11). 9:16, one continuous paper world (hawreirei-style/STYLE.md).
// Naskah: naskah.md. The outer digits drop into the outer boxes, each middle box is filled by its two neighbours: 3 | 3+4 | 4+2 | 2.
// Then a long one (12.345 × 11 = 135.795), why it works (3420 + 342 in columns), the carry trap (264 × 11), challenge 528 × 11 (= 5808, pinned later).
// Built on films/kuadrat-115. Timing: at('v03', 3) = the moment word 3 of line v03 starts, from vo/el/align.json when the voice exists,
// otherwise from the draft pace (6 syllables per second and a breath after every answer: kuadrat-115 felt rushed).
let VO_OFF = 0.3, ALIGN = null, CAPS = [], DUR = 0, T = {};
const LINES = {
  v01: 'Tiga ratus empat puluh dua kali sebelas. Bisa jawab dalam dua detik?',
  v02: 'Tulis dulu ujungnya: tiga... dan dua.',
  v03: 'Tengahnya, jumlahkan tetangganya. Tiga tambah empat, tujuh. Empat tambah dua, enam.',
  v04: 'Tiga ribu tujuh ratus enam puluh dua!',
  v05: 'Angka panjang juga bisa. Dua belas ribu tiga ratus empat puluh lima kali sebelas: satu, tiga, lima, tujuh, sembilan, lima.',
  v06: 'Seratus tiga puluh lima ribu tujuh ratus sembilan puluh lima!',
  v07: 'Kenapa bisa? Sebelas itu sepuluh tambah satu. Susun ke bawah, dan tiap angka bertemu tetangganya.',
  v08: 'Tapi hati-hati. Dua ratus enam puluh empat kali sebelas: tengahnya delapan, lalu sepuluh. Jangan ditulis sepuluh! Tulis nol, satunya naik ke delapan. Dua ribu sembilan ratus empat!',
  v09: 'Sekarang giliranmu. Lima ratus dua puluh delapan kali sebelas.',
  v10: 'Kirim ke temanmu, suruh jawab dalam dua detik!',
};
const SAY = {   // caption parts: [text, first word]
  v01: [['342 × 11. Bisa jawab dalam 2 detik?', 0]],
  v02: [['Tulis dulu ujungnya: 3… dan 2.', 0]],
  v03: [['Tengahnya, jumlahkan tetangganya.', 0], ['3 + 4 = 7.', 3], ['4 + 2 = 6.', 7]],
  v04: [['3.762!', 0]],
  v05: [['Angka panjang juga bisa.', 0], ['12.345 × 11:', 4], ['1, 3, 5, 7, 9, 5.', 14]],
  v06: [['135.795!', 0]],
  v07: [['Kenapa bisa? 11 itu 10 tambah 1.', 0], ['Susun ke bawah, dan tiap angka bertemu tetangganya.', 7]],
  v08: [['Tapi hati-hati. 264 × 11:', 0], ['tengahnya 8, lalu 10.', 9], ['Jangan ditulis 10!', 13], ['Tulis 0, satunya naik ke 8.', 16], ['2.904!', 22]],
  v09: [['Sekarang giliranmu. 528 × 11.', 0]],
  v10: [['Kirim ke temanmu, suruh jawab dalam 2 detik!', 0]],
};
const syl = w => Math.max(1, (w.toLowerCase().match(/[aiueo]/g) || []).length - (/(ai|au|oi)$/.test(w.toLowerCase().replace(/[^a-z]/g, '')) ? 1 : 0));
const wordsOf = id => LINES[id].split(/\s+/);
function draftAlign() {   // one segment per clause at the creator's own pace
  const RATE = 6.0, GAP = { v04: .8, v06: .8, v07: .5, v08: .4 }, out = []; let t = 0;   // GAP: a breath so the finished sum can be read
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
    pull: e('v01') + .02, slots: e('v01') + .5, put: [at('v02', 3), at('v03', 6), at('v03', 10), at('v02', 5)], chip: [0, at('v03', 3) - .05, at('v03', 7) - .05, 0], hint: at('v03', 0), merge: at('v04') - .32, res: at('v04'),
    toBig: Math.max(e('v04') + .2, at('v05') - .6), bigCard: Math.max(e('v04') + .55, at('v05') - .25), bSlots: at('v05', 4), bPut: [14, 15, 16, 17, 18, 19].map(k => at('v05', k)), bMerge: at('v06') - .3, bRes: at('v06'),
    toWhy: Math.max(e('v06') + .1, at('v07') - .7), w11: at('v07', 2), w10: at('v07', 4), w1: at('v07', 5), row1: at('v07', 7), row2: at('v07', 8) + .1, ends: at('v07', 10), col1: at('v07', 11), col2: at('v07', 13),
    toTrap: Math.max(e('v07') + .15, at('v08') - .55), pill: at('v08') + .1, tq: at('v08', 2) - .1, tEnds: at('v08', 7), t8: at('v08', 10) - .05, t10: at('v08', 12) - .05, wrong: at('v08', 13), zero: at('v08', 17) - .05, carry: at('v08', 18), nine: at('v08', 21), tRes: at('v08', 22),
    toBonus: Math.max(e('v08') + .1, at('v09') - .6), bonus: at('v09') + .3, bonusQ: at('v09', 2), send: at('v10'), land: at('v10', 3), two: at('v10', 6),
  };
  T.pull0 = T.pull; T.fix = T.zero; T.sum = T.col2 + .35;   // pull0: watermark fades, fix: the draft music breathes in
  DUR = Math.ceil((e('v10') + 1.6) * 24) / 24; window.DUR = DUR;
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
  CAM = [[0, 540, 1960, 1.0], [T.pull, 540, 1950, 1.035, 'lin'], [T.pull + .7, ...CAMP.hook, 'io'], [T.res, ...CAMP.hook], [T.res + .18, ...ZOOM.hook, 'o'], [T.toBig, ...ZOOM.hook], [T.toBig + .75, ...CAMP.big, 'io'],
    [T.bRes, ...CAMP.big], [T.bRes + .18, ...ZOOM.big, 'o'], [T.toWhy, ...ZOOM.big], [T.toWhy + .8, ...CAMP.why, 'io'], [T.toTrap, ...CAMP.why], [T.toTrap + .75, ...CAMP.trap, 'io'],
    [T.toBonus, ...CAMP.trap], [T.toBonus + .75, ...CAMP.bonus, 'io'], [DUR, ...CAMP.bonus]];
}
function camAt(t) {
  let i = 1; while (i < CAM.length - 1 && t > CAM[i][0]) i++;
  const a = CAM[i - 1], b = CAM[i], u = EASE[b[4] || 'io'](clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1));
  const f = [lerp(a[1], b[1], u), lerp(a[2], b[2], u)], z = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u));
  let sx = 0, sy = 0, sr = 0;
  for (const [t0, am] of [[T.res, 9], [T.bRes, 13], [T.wrong, 6], [T.nine, 5], [T.tRes, 8], [T.bonus, 4]]) { const s = shake(t, t0, am); sx += s[0]; sy += s[1]; sr += s[2]; }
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
const tw = s => 80 + 70 * s.length;   // card width for a number string


// ---------------------------------------------------------------- the question card "n × 11 = ?"
const ROT = -1.2, NUM_Y = 10;
function numLayout(g, n, size) {   // left edge and the centre of every glyph of n, card-local
  g.save(); g.font = `${size}px Lilita`; const w = s => g.measureText(s).width, body = w(n) + w(' × ') + w('11') + w(' = '), q = w('?'), x0 = -(body + q) / 2;
  const cx = [...n].map((c, i) => x0 + (w(n.slice(0, i)) + w(n.slice(0, i + 1))) / 2), gw = [...n].map(c => w(c)); g.restore(); return { x0, body, q, cx, gw };
}
function digitsOf(g, shown, size) { const L = numLayout(g, shown, size), keep = [...shown].map((c, i) => c === '.' ? -1 : i).filter(i => i >= 0); return { ...L, cx: keep.map(i => L.cx[i]), gw: keep.map(i => L.gw[i]) }; }   // skips the thousands dot
function askCard(g, t, key, [x, y], o) {   // t0 null = printed from frame 1
  const draw = () => {
    pill(g, key + '-pill', o.pill, 0, -262, 46, o.pillCol);
    const L = numLayout(g, o.n, o.size), u = t - (o.t0 ?? 0), a = 9 * Math.sin(u * 7) * clamp(u / .4, 0, 1) * (t < o.still ? 1 : 0);
    const D = digitsOf(g, o.n, o.size), m = D.cx.length;
    for (let i = 1; i < m; i++) {   // a blue loop behind the two neighbours that are being added
      const p = o.put[i], a0 = o.chip ? o.chip[i] : p - .12, b0 = p + (o.chip ? .35 : .3); if (t < a0 || t > b0) continue; const k = popIn(t, a0, .18), l = D.cx[i - 1] - D.gw[i - 1] / 2 - 10, r = D.cx[i] + D.gw[i] / 2 + 10;
      g.save(); g.translate((l + r) / 2, NUM_Y - o.size * .36); g.scale(k, k); g.globalAlpha = clamp((b0 - t) / .15, 0, 1); g.fillStyle = 'rgba(79,134,181,.3)'; g.beginPath(); g.roundRect(-(r - l) / 2, -o.size * .56, r - l, o.size * 1.12, 34); g.fill(); g.lineWidth = 11; g.strokeStyle = COLB; g.stroke(); g.restore();
    }
    rich(g, key + '-n', [[o.n, YEL], [' × ', C.ink], ['11', YEL], [' = ', C.ink]], L.x0, NUM_Y, o.size, 'left');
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
function chipTile(g, id, txt, x, y, k, o = {}) {   // a card that still shows the little sum: "3 + 4"
  tile(g, id, '', x, y, { ...o, k }); g.save(); g.translate(x, y); g.rotate((o.rot || 0) * D2R); g.scale(k * (o.flip ?? 1), k); rich(g, id + 't', [[txt, C.ink]], 0, 20, 58); g.restore();
}
// boxes under the card: the outer digits drop straight down, every middle box is filled by its two neighbours
function elevenScene(g, t, key, pos, o) {
  const [x, y] = pos, d = [...o.n].map(Number), N = d.length + 1, S = o.S, wy = y + 690, L = digitsOf(g, o.shown || o.n, o.size), cy = NUM_Y - o.size * .36;
  const um = EASE.io(clamp((t - o.merge) / .24, 0, 1)), step = 150 * S + lerp(o.gap, 2, um), X = i => x + o.dx + (i - (N - 1) / 2) * step, val = i => i === 0 ? d[0] : i === N - 1 ? d[N - 2] : d[i - 1] + d[i];
  for (let i = 0; i < N; i++) {   // empty boxes, waiting
    const k = popIn(t, o.slots + i * .06, .2); if (k <= 0 || t > o.put[i] + .3) continue; const mid = i > 0 && i < N - 1, hot = mid && o.hint ? pulse(t, o.hint, 1.3) : 0;
    g.save(); g.translate(X(i), wy); g.scale(k * S, k * S); g.fillStyle = `rgba(251,243,223,${.45 + .5 * hot})`; g.beginPath(); g.roundRect(-75, -90, 150, 180, 16); g.fill(); g.setLineDash([16, 11]); g.lineWidth = 5 + 5 * hot; g.strokeStyle = hot > .05 ? COLB : 'rgba(43,34,25,.55)'; g.stroke(); g.restore();
  }
  for (let i = 0; i < N; i++) {
    const p1 = [X(i), wy], end = i === 0 || i === N - 1, t1 = o.put[i];
    if (end) { if (t < t1 - .14) continue; const u = EASE.io(clamp((t - t1 + .14) / .42, 0, 1)), c = i === 0 ? 0 : N - 2, p0 = toWorld(pos, [L.cx[c], cy]), p = mixP(p0, p1, u, 30);
      tile(g, key + '-d' + i, String(val(i)), p[0], p[1], { w: lerp(L.gw[c] / (o.size / 178) + 26, 150, u), k: lerp(o.size / 178, S, u), lift: Math.sin(Math.PI * u) * .8, glow: pulse(t, t1 + .22, .5), glowCol: COLB }); }
    else if (o.fast) { const k = popIn(t, t1 - .05, .2); if (k > 0) { tile(g, key + '-d' + i, String(val(i)), p1[0], p1[1], { k: k * S, col: YEL, glow: pulse(t, t1 + .1, .5) }); } }
    else { const c = o.chip[i]; if (t < c + .16) continue; const u = EASE.io(clamp((t - c - .16) / .42, 0, 1)), p0 = toWorld(pos, [(L.cx[i - 1] + L.cx[i]) / 2, cy]), p = mixP(p0, p1, u, 20), f = clamp((t - t1 + .1) / .24, 0, 1), fl = Math.max(.04, Math.abs(Math.cos(Math.PI * f)));
      if (f < .5) chipTile(g, key + '-c' + i, `${d[i - 1]} + ${d[i]}`, p[0], p[1], lerp(1.05, S, u), { w: lerp(210, 150, u), flip: fl, lift: Math.sin(Math.PI * u) });
      else tile(g, key + '-d' + i, String(val(i)), p1[0], p1[1], { k: S, col: YEL, flip: fl, glow: pulse(t, t1 + .1, .6) }); }
    if (o.fast && !end && t < o.merge) popRich(g, key + '-l' + i, [[`${d[i - 1]}+${d[i]}`, C.ink]], p1[0], wy - 116, 60, t, t1);
  }
  banner(g, t, key, [x + 6, y + 196], o.res, o.res_txt, { big: o.big });
}
// ---------------------------------------------------------------- why: × 11 is × 10 and × 1 stacked in columns
function whyScene(g, t) {
  const [x, y] = P.why; card(g, PAT.why, x, y, .6, t, T.toWhy + .3);
  onCard(g, x, y, .6, t, T.toWhy + .3, () => {
    pill(g, 'w-pill', 'KENAPA BISA?', 0, -425, 46);
    popRich(g, 'w-11', [['11', YEL], [' =', C.ink]], -195, -256, 124, t, T.w11); popRich(g, 'w-10', [['10', COLB]], 18, -256, 124, t, T.w10); popRich(g, 'w-1', [['+  ', C.ink], ['1', RED]], 196, -256, 124, t, T.w1);
    const CX = [-330, -160, 10, 180], row = (id, digits, base, t0, col, lab, labCol) => digits.forEach((c, i) => { if (c !== '') popRich(g, id + i, [[c, col]], CX[i], base, 168, t, t0 + i * .05); if (i === 3) popRich(g, id + 'l', [[lab, labCol]], 368, base - 18, 72, t, t0 + .2); });
    for (const [j, t0, col] of [[1, T.col1, COLB], [2, T.col2, COLB]]) { const k = popIn(t, t0 - .05, .2); if (k <= 0) continue; g.save(); g.translate(CX[j], 25); g.scale(k, k); g.fillStyle = 'rgba(79,134,181,.2)'; g.beginPath(); g.roundRect(-72, -190, 144, 352, 30); g.fill(); g.lineWidth = 10; g.strokeStyle = col; g.stroke(); g.restore(); }
    row('w-a', ['3', '4', '2', '0'], -20, T.row1, C.ink, '× 10', COLB); row('w-b', ['', '3', '4', '2'], 160, T.row2, C.ink, '× 1', RED);
    const ul = EASE.io(clamp((t - T.row2 - .25) / .3, 0, 1)); if (ul > 0) { g.save(); g.strokeStyle = C.ink; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(-410, 214); g.lineTo(-410 + 680 * ul, 214); g.stroke(); g.restore(); popRich(g, 'w-plus', [['+', C.ink]], 300 - 610 - 105, 175, 96, t, T.row2 + .25); }
    [['3', T.ends], ['7', T.col1 + .25], ['6', T.col2 + .3], ['2', T.ends + .1]].forEach(([c, t0], i) => popRich(g, 'w-s' + i, [[c, i === 1 || i === 2 ? YEL : C.ink]], CX[i], 392, 188, t, t0));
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
  const [x, y] = P.trap, S = 1.2, wy = y + 335, X = i => x + 26 + (i - 1.5) * 206;
  { const k = popIn(t, T.pill, .22); if (k > 0) { g.save(); g.translate(x, y - 145); g.scale(k, k); pill(g, 't-pill', 'AWAS JEBAKAN', 0, 0, 54, RED); g.restore(); } }
  popRich(g, 't-q', [['264', YEL], [' × ', C.ink], ['11', YEL]], x + 10, y + 95, 168, t, T.tq);
  const f = (t0) => clamp((t - t0 + .1) / .22, 0, 1), sq = u => Math.max(.04, Math.abs(Math.cos(Math.PI * u)));
  for (let i = 0; i < 4; i++) { const k = popIn(t, T.tq + .35 + i * .06, .2); if (k <= 0 || t > [T.tEnds, T.t8, T.t10, T.tEnds][i] + .3) continue; g.save(); g.translate(X(i), wy); g.scale(k * S, k * S); g.fillStyle = 'rgba(251,243,223,.45)'; g.beginPath(); g.roundRect(-75, -90, 150, 180, 16); g.fill(); g.setLineDash([16, 11]); g.lineWidth = 5; g.strokeStyle = 'rgba(43,34,25,.55)'; g.stroke(); g.restore(); }
  [['2', 0], ['4', 3]].forEach(([c, i]) => { const k = popIn(t, T.tEnds + i * .06, .22); if (k > 0) tile(g, 't-' + i, c, X(i), wy, { k: k * S }); });
  { const k = popIn(t, T.t8, .22), u = f(T.nine); if (k > 0) { tile(g, 't-1', u > .5 ? '9' : '8', X(1), wy, { k: k * S, col: YEL, flip: sq(u), glow: Math.max(pulse(t, T.t8 + .1), pulse(t, T.nine, .8)) }); u > .5 ? popRich(g, 't-l1', [['8 + ', C.ink], ['1', COLB]], X(1), wy + 172, 58, t, T.nine) : popRich(g, 't-l1', [['2 + 6', C.ink]], X(1), wy + 172, 58, t, T.t8 + .05); } }
  { const k = popIn(t, T.t10, .22), u = f(T.zero), bad = t > T.wrong && u < .5, r = bad ? 5 * Math.sin((t - T.wrong) * 38) * Math.exp(-(t - T.wrong) * 4) : 0;
    if (k > 0) { tile(g, 't-2', u > .5 ? '0' : '10', X(2), wy, { k: k * S, w: u > .5 ? 150 : 164, col: u > .5 ? YEL : bad ? RED : YEL, bg: bad ? '#FBE3DC' : '#FBF3DF', rot: r, flip: sq(u), glow: bad ? .9 : pulse(t, T.t10 + .1), glowCol: bad ? RED : YEL }); popRich(g, 't-l2', [['6 + 4', C.ink]], X(2), wy + 172, 58, t, T.t10 + .05);
      if (t > T.wrong && u < .5) mark(g, X(2) + 98, wy - 112, 54, false, t, T.wrong); } }
  if (t > T.zero && t < T.nine + .06) {   // the 1 of the 10 climbs over to its neighbour
    const u = EASE.io(clamp((t - T.carry) / (T.nine - T.carry), 0, 1)), p = mixP([X(2) - 20, wy - 165], [X(1), wy - 70], u, 90), k = popIn(t, T.zero, .2);
    tile(g, 't-c', '1', p[0], p[1], { k: k * .72, w: 120, col: '#FBF3DF', bg: COLB, rot: -14 * Math.sin(Math.PI * u), lift: .5 }); }
  mark(g, X(1) + 88, wy - 112, 50, true, t, T.nine + .12);
  banner(g, t, 't', [x + 40, y + 665], T.tRes, '2.904', { w: 760, size: 180 });
}
// ---------------------------------------------------------------- challenge: one ask, send it to a friend
function plane(g, x, y, rot, k) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.shadowColor = 'rgba(30,20,10,.4)'; g.shadowBlur = 12; g.shadowOffsetX = 10; g.shadowOffsetY = 18;
  g.lineJoin = 'round'; g.fillStyle = '#FBF8F0'; g.beginPath(); g.moveTo(90, 0); g.lineTo(-70, -58); g.lineTo(-34, 0); g.lineTo(-70, 58); g.closePath(); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = '#CFE3F5'; g.beginPath(); g.moveTo(90, 0); g.lineTo(-70, 58); g.lineTo(-34, 0); g.closePath(); g.fill();
  g.lineWidth = 6; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(90, 0); g.lineTo(-70, -58); g.lineTo(-34, 0); g.lineTo(-70, 58); g.closePath(); g.moveTo(90, 0); g.lineTo(-34, 0); g.stroke(); g.restore();
}
function bonusScene(g, t) {
  const [x, y] = P.bonus; card(g, PAT.bonus, x, y, -1.2, t, T.bonus - .2);
  onCard(g, x, y, -1.2, t, T.bonus - .2, () => {
    pill(g, 'b-pill', 'TANTANGAN', 0, -262, 46, RED);
    popRich(g, 'b-1', [['528', YEL], [' × ', C.ink], ['11', YEL], [' = ', C.ink], ['?', RED]], 0, 0, 166, t, T.bonusQ - .1);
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
  HOSTK = [[0, ...HOME], [T.pull, ...HOME], [T.pull + .7, ...hostAtPlace('hook')], [T.res, ...hostAtPlace('hook')], [T.res + .18, ...hostAtCam(...ZOOM.hook)], [T.toBig, ...hostAtCam(...ZOOM.hook)], [T.toBig + .75, ...hostAtPlace('big')],
    [T.bRes, ...hostAtPlace('big')], [T.bRes + .18, ...hostAtCam(...ZOOM.big)], [T.toWhy, ...hostAtCam(...ZOOM.big)], [T.toWhy + .8, ...hostAtPlace('why')], [T.toTrap, ...hostAtPlace('why')], [T.toTrap + .75, ...hostAtPlace('trap')],
    [T.toBonus, ...hostAtPlace('trap')], [T.toBonus + .75, ...hostAtPlace('bonus')], [DUR, ...hostAtPlace('bonus')]];
}
function hostAt(t) {
  let i = 1; while (i < HOSTK.length - 1 && t > HOSTK[i][0]) i++;
  const a = HOSTK[i - 1], b = HOSTK[i], u = EASE.io(clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1)), k = lerp(a[3], b[3], u);
  return [lerp(a[1], b[1], u), lerp(a[2], b[2], u) - (u > 0 && u < 1 && Math.hypot(a[1] - b[1], a[2] - b[2]) > 150 ? Math.sin(Math.PI * u) * 240 * k : 0), k];
}
function hostPoseName(t) {
  const S = [[at('v01', 7), 'think'], [T.pull, 'pointyou'], [T.hint, 'pointer'], [T.chip[1], 'idea'], [T.put[1], 'pointer'], [T.chip[2], 'thumbs'], [T.put[2], 'pointer'], [T.res, 'present'], [T.toBig, 'cheer'],
    [T.bSlots, 'idea'], [T.bPut[0], 'pointer'], [T.bRes, 'present'], [T.toWhy, 'armsup'], [T.w11, 'shrug'], [T.row1, 'idea'], [T.ends, 'present'], [T.toTrap, 'pointer'],
    [T.tq, 'pointyou'], [T.wrong, 'pointer'], [T.zero, 'wrong'], [T.nine, 'idea'], [T.tRes, 'thumbs'], [T.toBonus, 'clap'], [T.send, 'pointyou'], [T.two, 'present'], [DUR + 9, 'wave']];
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
    askCard(g, tq, 'h', P.hook, { n: '342', size: 172, pill: 'TRIK 2 DETIK', pillCol: RED, sub: [['bisa dalam ', C.ink], ['2 detik?', RED]], t0: null, still: T.pull, put: T.put, chip: T.chip });
    const ks = 1 - EASE.i(clamp((tq - T.pull + .1) / .25, 0, 1)); if (ks > .01) { g.save(); g.translate(330, 2215); g.scale(ks, ks); stopwatch(g, 0, 0, 150, t % 2.4, null); g.restore(); }
    elevenScene(g, tq, 'h', P.hook, { n: '342', size: 172, S: 1.2, gap: 22, dx: 26, slots: T.slots, hint: T.hint, put: T.put, chip: T.chip, merge: T.merge, res: T.res, res_txt: '3.762' });
  }
  if (near(v, 'big')) {
    askCard(g, tq, 'g', P.big, { n: '12.345', size: 142, pill: 'ANGKA PANJANG', pillCol: '#2D5F8A', t0: T.bigCard, still: T.bPut[0] - .1, put: T.bPut });
    elevenScene(g, tq, 'g', P.big, { n: '12345', shown: '12.345', size: 142, S: .93, gap: 9, dx: 30, slots: T.bSlots, put: T.bPut, merge: T.bMerge, res: T.bRes, res_txt: '135.795', fast: true, big: true });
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
  move(T.pull, .7); for (let i = 0; i < 4; i++) E(T.slots + i * .06, 'tick', { pan: -.3 + i * .2 });
  for (const i of [0, 3]) { E(T.put[i] - .14, 'swish', { d: .35 }); E(T.put[i] + .26, 'slapS', { pan: i ? .3 : -.3 }); E(T.put[i] + .26, 'note', { m: i ? 74 : 72 }); }
  for (const i of [1, 2]) { E(T.chip[i], 'pop'); E(T.chip[i] + .16, 'swish', { d: .4 }); E(T.put[i] - .05, 'swish', { d: .2 }); E(T.put[i] + .05, 'note', { m: i === 1 ? 79 : 77 }); }
  E(T.merge + .2, 'slapS'); E(T.res, 'stamp'); E(T.res + .03, 'chime', { m: 1 });
  move(T.toBig, .75, .3); E(T.bigCard + .2, 'slap'); for (let i = 0; i < 6; i++) { E(T.bSlots + i * .06, 'tick', { pan: -.4 + i * .16 }); E(T.bPut[i], 'pop', { pan: -.4 + i * .16 }); E(T.bPut[i] + .02, 'note', { m: [72, 76, 79, 83, 86, 88][i] }); }
  E(T.bMerge + .2, 'slapS'); E(T.bRes, 'stamp'); E(T.bRes + .03, 'chime', { m: 1 });
  move(T.toWhy, .8); E(T.toWhy + .5, 'slap'); E(T.w11, 'pop'); E(T.w10, 'pop'); E(T.w1, 'pop', { pan: .2 }); E(T.row1, 'slapS'); E(T.row2, 'slapS'); E(T.row2 + .25, 'swish', { d: .3 }); E(T.ends, 'pop'); E(T.col1 + .25, 'note', { m: 79 }); E(T.col2 + .3, 'note', { m: 84 }); E(T.col2 + .35, 'chime', { m: 0 });
  move(T.toTrap, .75, -.3); E(T.pill, 'pop'); E(T.tq, 'slapS'); for (const i of [0, 1]) E(T.tEnds + i * .06, 'tick', { pan: i ? .3 : -.3 }); E(T.t8, 'pop', { pan: -.1 }); E(T.t10, 'pop', { pan: .1 }); E(T.wrong, 'stamp'); E(T.zero, 'swish', { d: .2 }); E(T.carry, 'swish', { d: T.nine - T.carry, pan: -.1 }); E(T.nine, 'slapS'); E(T.nine + .12, 'chime', { m: 0 }); E(T.tRes, 'stamp'); E(T.tRes + .03, 'chime', { m: 1 });
  move(T.toBonus, .75); E(T.bonus, 'slap'); E(T.bonusQ, 'pop'); E(T.send - .5, 'pop', { pan: .3 }); E(T.send, 'swish', { d: T.land - T.send, pan: .2 }); E(T.land, 'slapS', { pan: .4 }); E(T.land + .05, 'chime', { m: 0 });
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
