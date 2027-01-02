// HAWREIREI — Trik 2 Detik: 115² (kuadrat berakhiran 5, bagian 2). 9:16, one continuous paper world (hawreirei-style/STYLE.md).
// Naskah: naskah.md. Answer before second 15, a wrong turn (11 × 11), a big one (995²), the proof (115 × 115 → 110 × 120 + 5 × 5),
// challenge 125² (= 15625, pinned later) with one ask only: send it to a friend.
// Timing: every visual hangs on a word. at('v03', 4) = the moment word 4 of line v03 starts, read from vo/el/align.json when the
// voice exists, otherwise from the draft pace (6.42 syllables per second, measured on films/kuadrat-5).
let VO_OFF = 0.3, ALIGN = null, CAPS = [], DUR = 0, T = {};
const LINES = {
  v01: 'Seratus lima belas kuadrat. Bisa dalam dua detik?',
  v02: 'Tutup angka limanya, sisa sebelas.',
  v03: 'Kali dua belas, angka sesudahnya: seratus tiga puluh dua.',
  v04: 'Tempel dua puluh lima... tiga belas ribu dua ratus dua puluh lima!',
  v05: 'Tapi hati-hati, jangan sebelas kali sebelas. Salah! Harus kali dua belas.',
  v06: 'Angka besar juga bisa. Sembilan ratus sembilan puluh lima kuadrat: sembilan puluh sembilan kali seratus, sembilan ribu sembilan ratus.',
  v07: 'Tempel dua puluh lima... sembilan ratus sembilan puluh ribu dua puluh lima!',
  v08: 'Kenapa bisa? Geser satu pita, persegi ini jadi seratus sepuluh kali seratus dua puluh. Sisanya kotak kecil lima kali lima: dua puluh lima.',
  v09: 'Sekarang giliranmu. Seratus dua puluh lima kuadrat.',
  v10: 'Kirim ke temanmu, suruh jawab dalam dua detik!',
};
const SAY = {   // caption parts: [text, first word]
  v01: [['115^{2}. Bisa dalam 2 detik?', 0]],
  v02: [['Tutup angka 5-nya, sisa 11.', 0]],
  v03: [['Kali 12, angka sesudahnya:', 0], ['132.', 5]],
  v04: [['Tempel 25…', 0], ['13.225!', 4]],
  v05: [['Tapi hati-hati, jangan 11 × 11.', 0], ['Salah! Harus kali 12.', 6]],
  v06: [['Angka besar juga bisa.', 0], ['995^{2}: 99 × 100,', 4], ['9.900.', 15]],
  v07: [['Tempel 25…', 0], ['990.025!', 4]],
  v08: [['Kenapa bisa?', 0], ['Geser satu pita, persegi ini jadi 110 × 120.', 2], ['Sisanya kotak kecil 5 × 5: 25.', 14]],
  v09: [['Sekarang giliranmu. 125^{2}.', 0]],
  v10: [['Kirim ke temanmu, suruh jawab dalam 2 detik!', 0]],
};
const syl = w => Math.max(1, (w.toLowerCase().match(/[aiueo]/g) || []).length - (/(ai|au|oi)$/.test(w.toLowerCase().replace(/[^a-z]/g, '')) ? 1 : 0));
const wordsOf = id => LINES[id].split(/\s+/);
function draftAlign() {   // one segment per clause at the creator's own pace
  const RATE = 6.42, out = []; let t = .06;
  for (const id of Object.keys(LINES)) {
    const segs = []; let buf = 0;
    wordsOf(id).forEach(w => { buf += syl(w); if (/[.,:?!]$/.test(w)) { segs.push([t, t + buf / RATE]); t += buf / RATE + (/,$/.test(w) ? .22 : .34); buf = 0; } });
    const b = segs[segs.length - 1][1]; out.push({ id, a: segs[0][0], b, segs }); t = b + .35;
  }
  return out;
}
let WT = {};
function wordTimes() {   // words spread over the voiced time of their clause, weighted by syllables (align.json holds one segment per clause)
  for (const v of ALIGN) {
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
    pull: e('v01') + .02, cover: at('v02', 2), lift: at('v02', 3), mul: at('v03', 0), next: at('v03', 3), eq: at('v03', 5), paste: at('v04', 1), res: at('v04', 4),
    toTrap: e('v04') + .3, tpA: at('v05', 0) + .25, tpB: at('v05', 3), wrong: at('v05', 6), fix: at('v05', 8),
    toBig: e('v05') + .05, bigCard: at('v06', 0) + .15, bCover: at('v06', 7) + .1, bLift: at('v06', 10), bMul: at('v06', 13), bEq: at('v06', 15), bPaste: at('v07', 1), bRes: at('v07', 4),
    toWhy: e('v07') + .1, sq: at('v08', 0) + .5, strip: at('v08', 2) - .1, move: at('v08', 4) - .1, rect: at('v08', 7), r110: at('v08', 8), rest: at('v08', 14), c25: at('v08', 17), eqn: at('v08', 20),
    toBonus: Math.max(e('v08') + .15, at('v09') - .4), bonus: at('v09', 0) + .3, bonusQ: at('v09', 2), send: at('v10', 0), land: at('v10', 3), two: at('v10', 6),
  };
  DUR = Math.ceil((e('v10') + 1.6) * 24) / 24; window.DUR = DUR;
  CAPS = []; const ids = Object.keys(SAY);
  ids.forEach((id, i) => { const P = SAY[id], end = i + 1 < ids.length ? Math.min(at(ids[i + 1]) - .08, e(id) + 1) : e(id) + 1; P.forEach(([txt, w], k) => CAPS.push([at(id, w) - .06, k + 1 < P.length ? at(id, P[k + 1][1]) - .06 : end, txt])); });
  window.SUBS = CAPS;
  T.pull0 = T.pull;
}

// ---------------------------------------------------------------- the world
const SHEET = { x0: -140, y0: 700, x1: 2580, y1: 8000 };
const YEL = '#F2B632', COLA = '#E2A93B', COLB = '#4F86B5', COLC = '#5E9A5A', RED = '#C8463A', PEN = '#2D5F8A', GRN = '#2D7A3E';
const P = { hook: [540, 1600], trap: [1900, 1600], big: [1900, 3900], why: [540, 3900], bonus: [540, 5700] };
const PAT = {};
const CAMP = { hook: [540, 2150, .86], trap: [1900, 2140, .9], big: [1900, 4450, .86], why: [540, 4260, .85], bonus: [540, 6250, .86] };
let CAM = [];
function buildCam() {
  CAM = [[0, 540, 1960, 1.0], [T.pull, 540, 1950, 1.035, 'lin'], [T.pull + .7, ...CAMP.hook, 'io'], [T.res, ...CAMP.hook], [T.res + .18, 540, 2080, .93, 'o'], [T.res + 1.6, 540, 2090, .925, 'lin'],
    [T.toTrap, 540, 2090, .925], [T.toTrap + .7, ...CAMP.trap, 'io'], [T.toBig, ...CAMP.trap], [T.toBig + .8, ...CAMP.big, 'io'], [T.bRes, ...CAMP.big], [T.bRes + .18, 1900, 4370, .95, 'o'], [T.toWhy, 1900, 4380, .945, 'lin'],
    [T.toWhy + .85, ...CAMP.why, 'io'], [T.toBonus, ...CAMP.why], [T.toBonus + .8, ...CAMP.bonus, 'io'], [DUR, ...CAMP.bonus]];
}
function camAt(t) {
  let i = 1; while (i < CAM.length - 1 && t > CAM[i][0]) i++;
  const a = CAM[i - 1], b = CAM[i], u = EASE[b[4] || 'io'](clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1));
  const f = [lerp(a[1], b[1], u), lerp(a[2], b[2], u)], z = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u));
  let sx = 0, sy = 0, sr = 0;
  for (const [t0, am] of [[T.cover + .16, 4], [T.res, 9], [T.wrong, 8], [T.bCover + .16, 3], [T.bRes, 13], [T.eqn, 4], [T.bonus, 4]]) { const s = shake(t, t0, am); sx += s[0]; sy += s[1]; sr += s[2]; }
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


// ---------------------------------------------------------------- the question card: its number is drawn glyph by glyph so the "5²" can be covered
const ROT = -1.2, NUM_Y = 10;
function numLayout(g, a, size) {   // "a5² = ?" centred on x 0
  g.save(); g.font = `${size}px Lilita`; const wa = g.measureText(a).width, w5 = g.measureText('5²').width, we = g.measureText(' = ').width, wq = g.measureText('?').width, tot = wa + w5 + we + wq; g.restore();
  return { x0: -tot / 2, xa: -tot / 2 + wa / 2, x5: -tot / 2 + wa + w5 / 2, wa, w5, we, wq };
}
function askCard(g, t, key, [x, y], o) {   // o: a, size, pill, pillCol, sub, t0 (null = printed from frame 1)
  const draw = () => {
    pill(g, key + '-pill', o.pill, 0, -262, 46, o.pillCol);
    const L = numLayout(g, o.a, o.size), w0 = L.wa + L.w5 + L.we, u = t - (o.t0 ?? 0), a = 9 * Math.sin(u * 7) * clamp(u / .4, 0, 1) * (t < o.still ? 1 : 0);
    rich(g, key + '-n', [[o.a + '5²', YEL], [' = ', C.ink]], L.x0, NUM_Y, o.size, 'left');
    g.save(); g.translate(L.x0 + w0 + L.wq / 2, NUM_Y - o.size * .36); g.rotate(a * D2R); rich(g, key + '-q', [['?', RED]], 0, o.size * .36, o.size); g.restore();   // the question mark fidgets until the trick starts
    if (o.sub) rich(g, key + '-s', o.sub, 0, 205, 84);
  };
  if (o.t0 == null) { drawCard(g, PAT.hook, { c: [x, y], rot: ROT, h: 0 }); g.save(); g.translate(x, y); g.rotate(ROT * D2R); draw(); g.restore(); }
  else { card(g, PAT.hook, x, y, ROT, t, o.t0); onCard(g, x, y, ROT, t, o.t0, draw); }
}
const mixP = (a, b, u, lift = 0) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(Math.PI * u) * lift];
const toWorld = ([x, y], [lx, ly]) => { const r = ROT * D2R; return [x + lx * Math.cos(r) - ly * Math.sin(r), y + lx * Math.sin(r) + ly * Math.cos(r)]; };
const pulse = (t, t0, d = .7) => t > t0 && t < t0 + d ? Math.sin(Math.PI * (t - t0) / d) : 0;
// cover the 5² → lift what is left → × the next number → stick 25 (the cover itself turns over and becomes the 25)
function trickScene(g, t, key, pos, o) {
  const [x, y] = pos, S = 1.28, wy = y + 690, L = numLayout(g, o.a, o.size), cy = NUM_Y - o.size * .36;
  const coverAt = toWorld(pos, [L.x5 + 15, cy]), aAt = toWorld(pos, [L.xa, cy]);
  const wA = tw(o.a), wB = tw(o.b), wP = tw(o.prod), gap = 92;
  // row positions (world), scale S
  const rowW = (wA + gap + wB) * S, xA2 = x - rowW / 2 + wA * S / 2, xB2 = x + rowW / 2 - wB * S / 2, xop = xA2 + (wA / 2 + gap / 2) * S;
  const totD = (wP + 10 + tw('25')) * S, xP3 = x - totD / 2 + wP * S / 2, x25 = x + totD / 2 - tw('25') * S / 2;
  const uL = EASE.io(clamp((t - o.lift + .12) / .42, 0, 1)), uM = EASE.io(clamp((t - o.mul + .1) / .3, 0, 1)), uE = EASE.io(clamp((t - o.eq + .1) / .3, 0, 1)), uP = EASE.io(clamp((t - o.paste + .05) / .3, 0, 1));
  // "the next number": a hop from a to a + 1
  if (t > o.next && t < o.eq + .05) { const u = clamp((t - o.next) / .35, 0, 1), a0 = [xA2 + 10, wy - 135], b0 = [xB2 - 6, wy - 135], ap = -118;
    g.save(); g.strokeStyle = RED; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i <= 24 * u; i++) { const q = i / 24, px = lerp(a0[0], b0[0], q), py = a0[1] + ap * Math.sin(Math.PI * q) * .9; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
    if (u >= 1) { g.beginPath(); g.moveTo(b0[0] - 34, b0[1] - 26); g.lineTo(b0[0], b0[1]); g.lineTo(b0[0] + 12, b0[1] - 42); g.stroke(); } g.restore();
    popRich(g, key + '-plus', [['+1', RED]], (a0[0] + b0[0]) / 2, wy - 158, 66, t, o.next + .2); }
  if (t > o.lift - .12) {
    if (uE < 1) {   // a, then × b beside it; both slide into one card that turns over into the product
      const pA = uM > 0 ? [lerp(x, xA2, uM), wy] : mixP(aAt, [x, wy], uL, 60), kA = lerp(.95, S, uL), sq = Math.max(.04, 1 - uE);
      if (t > o.mul) { const k = popIn(t, o.mul, .2);
        if (uE <= 0) { g.save(); g.translate(xop, wy); g.scale(k, k); rich(g, key + '-x', [['×', C.ink]], 0, 34, 118); g.restore(); }
        tile(g, key + '-b', o.b, lerp(xB2, x, uE), wy, { w: wB, k: k * S, flip: sq, glow: pulse(t, o.next + .3) }); }
      tile(g, key + '-a', o.a, lerp(pA[0], x, uE), pA[1], { w: wA, k: kA, flip: sq, glow: pulse(t, o.lift + .15), lift: Math.sin(Math.PI * uL) * .8 });
    }
    if (t > o.eq + .02) { const f = clamp((t - o.eq - .02) / .16, 0, 1); tile(g, key + '-p', o.prod, lerp(x, xP3, uP), wy, { w: wP, col: YEL, k: S, flip: Math.max(.04, f), glow: pulse(t, o.eq + .15) }); }
  }
  // the cover: slapped on the card, later it flies down, turns over and is the 25
  if (t > o.cover - .16) {
    const uc = clamp((t - o.cover + .16) / .16, 0, 1), h = 1 - EASE.i(uc), uf = EASE.io(clamp((t - o.paste + .12) / .42, 0, 1));
    const p = mixP(coverAt, [x25, wy], uf, 40), kc = lerp(o.size / 178, S, uf), fl = Math.abs(Math.cos(Math.PI * uf)), w = lerp(L.w5 / (o.size / 178) + 14, tw('25'), uf);
    g.save(); g.globalAlpha = clamp(uc * 3, 0, 1);
    tile(g, key + '-c', uf > .5 ? '25' : '', p[0], p[1] - 190 * h, { w, k: kc * (1 + .3 * h), rot: lerp(5, 0, uf) - 14 * h, col: '#FBF3DF', bg: COLB, flip: Math.max(.05, fl), lift: Math.max(h, Math.sin(Math.PI * uf)), glow: pulse(t, o.paste + .3, .5) });
    g.restore();
  }
  // the answer lands on the card
  if (t > o.res - .2) { const u = clamp((t - o.res + .16) / .16, 0, 1), h = 1 - EASE.i(u), k = 1 + .45 * h + (u >= 1 ? wob(t, o.res, .06, 6, 9) : 0);
    g.save(); g.globalAlpha = clamp(u * 3, 0, 1); g.translate(x + 6, y + 196 - 160 * h); g.rotate((-3 - 8 * h) * D2R); g.scale(k, k);
    g.font = '196px Lilita'; const w = Math.max(860, g.measureText(o.res_txt).width + 120);
    g.shadowColor = 'rgba(30,20,10,.45)'; g.shadowBlur = 12 + 26 * h; g.shadowOffsetX = 8 + 26 * h; g.shadowOffsetY = 12 + 36 * h;
    g.fillStyle = GRN; g.beginPath(); g.roundRect(-w / 2, -112, w, 224, 26); g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); g.lineWidth = 4; g.strokeStyle = 'rgba(251,243,223,.65)'; g.beginPath(); g.roundRect(-w / 2 + 14, -98, w - 28, 196, 16); g.stroke();
    rich(g, key + '-res', [[o.res_txt, '#FBF3DF']], 0, 70, 196); g.restore();
    flecks(g, t, o.res, [x, y + 172], [YEL, RED, COLB, '#FBF3DF', GRN], o.big ? 44 : 26, o.big ? 2.1 : 1.5); }
}
// ---------------------------------------------------------------- the trap: 11 × 11 against 11 × 12
function mark(g, x, y, r, ok, t, t0) {   // a round tick or cross
  const k = popIn(t, t0, .22); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k);
  g.fillStyle = ok ? GRN : RED; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
  g.strokeStyle = '#FBF3DF'; g.lineWidth = r * .26; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  if (ok) { g.moveTo(-r * .42, r * .02); g.lineTo(-r * .1, r * .36); g.lineTo(r * .46, -r * .34); } else { g.moveTo(-r * .34, -r * .34); g.lineTo(r * .34, r * .34); g.moveTo(r * .34, -r * .34); g.lineTo(-r * .34, r * .34); }
  g.stroke(); g.restore();
}
function trapScene(g, t) {
  const [x, y] = P.trap, S = 1.5, w = tw('11') * S, dx = 215;
  if (t > T.tpA - .1) { const k = popIn(t, T.tpA - .1, .22); g.save(); g.translate(x, y - 145); g.scale(k, k); pill(g, 't-pill', 'AWAS JEBAKAN', 0, 0, 54, RED); g.restore(); }
  const row = (id, yy, b, t0, op, col, bg) => { if (t < t0) return; const k1 = popIn(t, t0, .22), k2 = popIn(t, t0 + op, .22);
    tile(g, id + 'a', '11', x - dx, yy, { w: tw('11'), k: k1 * S }); if (k2 > 0) { g.save(); g.translate(x, yy); g.scale(k2, k2); rich(g, id + 'x', [['×', C.ink]], 0, 40, 130); g.restore(); tile(g, id + 'b', b, x + dx, yy, { w: tw(b), k: k2 * S, col, bg }); } };
  const dim = t > T.fix ? .45 : 1; g.save(); g.globalAlpha = dim; row('t1', y + 140, '11', T.tpB, .22, C.ink, '#FBF3DF'); g.restore();
  stampWord(g, x + 10, y + 140, -8, t, T.wrong, 'SALAH!', 150);
  row('t2', y + 590, '12', T.fix, .26, YEL, '#FBF3DF'); mark(g, x + dx + w / 2 + 6, y + 590 - 130, 56, true, t, T.fix + .55);
  flecks(g, t, T.fix + .55, [x + dx, y + 590], [YEL, GRN, COLB], 14, 1.2);
}
// ---------------------------------------------------------------- why: the 115 × 115 square → 110 × 120 and a 5 × 5 left over (true to scale)
const U = 6.6;
function gridRect(g, x, y, w, h, fill, edge = 5) {
  g.save(); g.fillStyle = fill; g.fillRect(x, y, w, h); g.beginPath(); g.rect(x, y, w, h); g.clip();
  for (const [st, c, lw] of [[5 * U, 'rgba(43,34,25,.12)', 1.4], [10 * U, 'rgba(43,34,25,.26)', 2]]) { g.strokeStyle = c; g.lineWidth = lw;
    for (let i = st; i < w - 1; i += st) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i, y + h); g.stroke(); } for (let i = st; i < h - 1; i += st) { g.beginPath(); g.moveTo(x, y + i); g.lineTo(x + w, y + i); g.stroke(); } }
  g.restore(); g.save(); g.lineWidth = edge; g.strokeStyle = C.ink; g.strokeRect(x, y, w, h); g.restore();
}
function whyScene(g, t) {
  const [x, y] = P.why; card(g, PAT.why, x, y, .6, t, T.toWhy + .35);
  onCard(g, x, y, .6, t, T.toWhy + .35, () => {
    pill(g, 'w-pill', 'KENAPA BISA?', 20, -506, 44);
    if (t < T.sq) return; const X = -350, Y = -385, A = 110 * U, s = 5 * U, k = popIn(t, T.sq, .3);
    g.save(); g.translate(20, -40); g.scale(k, k); g.translate(-20, 40);
    const u = EASE.io(clamp((t - T.move) / 1.15, 0, 1)), hot = clamp((t - T.strip) / .2, 0, 1), after = t > T.rect;
    gridRect(g, X, Y, A + s, A, '#F6E7B0');                                         // 110 high, 115 wide
    const c5 = [X + A, Y + A]; gridRect(g, c5[0], c5[1], s, s, t > T.rest ? '#E8897B' : hot > 0 && t < T.rect ? '#F7C9C0' : '#F6E7B0');            // the 5 × 5 corner never moves
    { const c0 = [X + A / 2, Y + A + s / 2], c1 = [X + A + s + s / 2, Y + A / 2], p = mixP(c0, c1, u, -150); // the bottom strip, 110 × 5, swings to the side
      const lift = Math.sin(Math.PI * u); g.save(); g.translate(p[0], p[1]); g.rotate(-u * Math.PI / 2); g.shadowColor = 'rgba(30,20,10,.4)'; g.shadowBlur = 26 * lift; g.shadowOffsetX = 18 * lift; g.shadowOffsetY = 26 * lift;
      g.fillStyle = '#F6E7B0'; g.fillRect(-A / 2, -s / 2, A, s); g.shadowColor = 'transparent'; g.globalAlpha = 1; gridRect(g, -A / 2, -s / 2, A, s, hot > 0 ? '#8FC0E8' : '#F6E7B0'); g.restore(); }
    const lab = (id, parts, lx, ly, t0, size = 50) => popRich(g, id, parts, lx, ly, size, t, t0);
    if (t < T.move + .2) { lab('w-115t', [['115', C.ink]], X + (A + s) / 2, Y - 18, T.sq + .15); g.save(); g.translate(X - 24, Y + (A + s) / 2); g.rotate(-Math.PI / 2); lab('w-115l', [['115', C.ink]], 0, 0, T.sq + .15); g.restore(); }
    if (after) { g.save(); g.globalAlpha = clamp((t - T.rect) / .25, 0, 1); g.strokeStyle = RED; g.lineWidth = 9; g.strokeRect(X - 7, Y - 7, A + 2 * s + 14, A + 14); g.restore();
      lab('w-120', [['120', RED]], X + (A + 2 * s) / 2, Y - 22, at('v08', 11), 58); g.save(); g.translate(X - 26, Y + A / 2); g.rotate(-Math.PI / 2); lab('w-110', [['110', RED]], 0, 0, T.r110, 58); g.restore();
      if (t > T.r110) { const kk = popIn(t, T.r110, .25); g.save(); g.translate(X + A / 2 + s, Y + A / 2); g.scale(kk, kk); g.fillStyle = 'rgba(251,243,223,.94)'; g.beginPath(); g.roundRect(-250, -92, 500, 184, 24); g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
        rich(g, 'w-a', [['110 × 120', C.ink]], 0, -12, 74); if (t > at('v08', 11)) popRich(g, 'w-a2', [['= 13.200', YEL]], 0, 66, 74, t, at('v08', 11) + .2); g.restore(); } }
    if (t > T.rest) { const a = 1 + .12 * Math.sin((t - T.rest) * 9); g.save(); g.strokeStyle = RED; g.lineWidth = 8; g.beginPath(); g.arc(c5[0] + s / 2, c5[1] + s / 2, 44 * a, 0, 7); g.stroke(); g.restore(); }
    if (t > T.c25) popRich(g, 'w-25', t > T.eqn ? [['5 × 5 = ', C.ink], ['25', RED]] : [['5 × 5', C.ink]], X + A - 215, Y + A + 78, 64, t, T.c25);
    if (t > T.eqn) popRich(g, 'w-eq', [['13.200', YEL], [' + ', C.ink], ['25', RED], [' = ', C.ink], ['13.225', GRN]], 20, Y + A + 172, 80, t, T.eqn + .25);
    g.restore();
  });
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
    popRich(g, 'b-1', [['125²', YEL], [' = ', C.ink], ['?', RED]], 0, 10, 212, t, T.bonusQ - .1);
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


// ---------------------------------------------------------------- the host walks with the camera (screen x ~95, same screen size at every zoom)
const hostAtCam = (cx, cy, z) => [cx - 440 / z, cy + 335 / z, .72 * .85 / z];
const hostAtPlace = k => { const [cx, cy, z] = CAMP[k]; return [cx - 445 / z, cy + 335 / z, .72 * .85 / z]; };
const HOME = [850, 2390, 1.02];
let HOSTK = [];
function buildHost() {
  HOSTK = [[0, ...HOME], [T.pull, ...HOME], [T.pull + .7, ...hostAtPlace('hook')], [T.res, ...hostAtPlace('hook')], [T.res + .18, ...hostAtCam(540, 2080, .93)], [T.toTrap, ...hostAtCam(540, 2090, .925)], [T.toTrap + .7, ...hostAtPlace('trap')], [T.toBig, ...hostAtPlace('trap')], [T.toBig + .8, ...hostAtPlace('big')],
    [T.bRes, ...hostAtPlace('big')], [T.bRes + .18, ...hostAtCam(1900, 4370, .95)], [T.toWhy, ...hostAtCam(1900, 4380, .945)], [T.toWhy + .85, ...hostAtPlace('why')], [T.toBonus, ...hostAtPlace('why')], [T.toBonus + .8, ...hostAtPlace('bonus')], [DUR, ...hostAtPlace('bonus')]];
}
function hostAt(t) {
  let i = 1; while (i < HOSTK.length - 1 && t > HOSTK[i][0]) i++;
  const a = HOSTK[i - 1], b = HOSTK[i], u = EASE.io(clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1)), k = lerp(a[3], b[3], u);
  return [lerp(a[1], b[1], u), lerp(a[2], b[2], u) - (u > 0 && u < 1 && Math.hypot(a[1] - b[1], a[2] - b[2]) > 150 ? Math.sin(Math.PI * u) * 240 * k : 0), k];
}
function hostPoseName(t) {
  const S = [[at('v01', 4), 'think'], [T.pull, 'pointyou'], [T.cover, 'pointer'], [T.mul, 'idea'], [T.eq, 'pointer'], [T.paste, 'thumbs'], [T.res, 'present'], [T.toTrap, 'cheer'],
    [T.wrong, 'pointyou'], [T.fix, 'wrong'], [T.toBig, 'thumbs'], [T.bCover, 'armsup'], [T.bEq, 'pointer'], [T.bPaste, 'thumbs'], [T.bRes, 'present'], [T.toWhy, 'cheeks'],
    [T.strip, 'shrug'], [T.rect, 'pointer'], [T.rest, 'idea'], [T.eqn, 'present'], [T.toBonus, 'clap'], [T.send, 'pointyou'], [T.two, 'present'], [DUR + 9, 'wave']];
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
    askCard(g, tq, 'h', P.hook, { a: '11', size: 222, pill: 'TRIK 2 DETIK', pillCol: RED, sub: [['bisa dalam ', C.ink], ['2 detik?', RED]], t0: null, still: T.pull });
    const ks = 1 - EASE.i(clamp((tq - T.pull + .1) / .25, 0, 1)); if (ks > .01) { g.save(); g.translate(330, 2215); g.scale(ks, ks); stopwatch(g, 0, 0, 150, t % 2.4, null); g.restore(); }
    trickScene(g, tq, 'h', P.hook, { a: '11', b: '12', prod: '132', size: 222, cover: T.cover, lift: T.lift, mul: T.mul, next: T.next, eq: T.eq, paste: T.paste, res: T.res, res_txt: '13.225' });
  }
  if (near(v, 'trap')) trapScene(g, tq);
  if (near(v, 'big')) {
    askCard(g, tq, 'g', P.big, { a: '99', size: 222, pill: 'ANGKA BESAR', pillCol: '#2D5F8A', t0: T.bigCard, still: T.bCover - .1 });
    trickScene(g, tq, 'g', P.big, { a: '99', b: '100', prod: '9900', size: 222, cover: T.bCover, lift: T.bLift, mul: T.bMul, next: T.bMul + .08, eq: T.bEq, paste: T.bPaste, res: T.bRes, res_txt: '990.025', big: true });
  }
  if (near(v, 'why')) whyScene(g, tq);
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
  [[0, 'hook'], [T.pull, 'go'], [T.res, 'ans1'], [T.toTrap, 'trap'], [T.toBig, 'big'], [T.bRes, 'ans2'], [T.toWhy, 'why'], [T.toBonus, 'bonus'], [DUR - 1.2, 'end']].forEach(([t, name]) => E(t, 'sec', { name }));
  if (ALIGN.real) E(VO_OFF, 'vo', { id: 'full' });
  const move = (t0, d = .8, pan = 0) => { E(t0, 'swish', { d, pan }); E(t0 + .1, 'hop', { pan }); };
  for (let i = 0; i < 6; i++) E(.2 + i * .5, 'tick', { pan: -.3 });
  const trick = (c, l, m, n, q, p, r) => { E(c, 'slap', { pan: .1 }); E(l, 'swish', { d: .35 }); E(l + .3, 'pop'); E(m, 'pop', { pan: .2 }); E(n, 'tick'); E(n + .3, 'tick', { pan: .2 }); E(q, 'slapS'); E(q + .1, 'pop'); E(p - .1, 'swish', { d: .4, pan: .2 }); E(p + .3, 'slapS', { pan: .2 }); E(r, 'stamp'); E(r + .03, 'chime', { m: 1 }); };
  move(T.pull, .7); trick(T.cover, T.lift, T.mul, T.next, T.eq, T.paste, T.res);
  move(T.toTrap, .7, .3); E(T.tpA, 'pop'); E(T.tpB, 'pop', { pan: -.2 }); E(T.tpB + .22, 'pop', { pan: .2 }); E(T.wrong, 'stamp'); E(T.fix, 'pop', { pan: -.2 }); E(T.fix + .26, 'pop', { pan: .2 }); E(T.fix + .55, 'chime', { m: 0 });
  move(T.toBig, .8); E(T.bigCard + .2, 'slap'); trick(T.bCover, T.bLift, T.bMul, T.bMul + .08, T.bEq, T.bPaste, T.bRes);
  move(T.toWhy, .85, -.3); E(T.toWhy + .55, 'slap'); E(T.sq, 'pop'); E(T.strip, 'tick'); E(T.move, 'swish', { d: 1.1, pan: .2 }); E(T.move + 1.15, 'slapS', { pan: .3 }); E(T.r110, 'pop'); E(T.rest, 'tick', { pan: .3 }); E(T.c25, 'pop', { pan: .3 }); E(T.eqn + .25, 'slapS'); E(T.eqn + .3, 'chime', { m: 0 });
  move(T.toBonus, .8); E(T.bonus, 'slap'); E(T.bonusQ, 'pop'); E(T.send - .5, 'pop', { pan: .3 }); E(T.send, 'swish', { d: T.land - T.send, pan: .2 }); E(T.land, 'slapS', { pan: .4 }); E(T.land + .05, 'chime', { m: 0 });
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
  await Promise.all([...[0, 1, 2, 3, 4, 5].map(i => load('a' + i, `sprites/hw_${i}.png`)), ...Array.from({ length: 30 }, (_, i) => load('b' + (i + 1), `sprites30/p${String(i + 1).padStart(2, '0')}.png`)), ...['idle', 'wow', 'think'].map(n => load('k_' + n, `kids-sticker/budi_${n}.png`))]);
  PAT.hook = bakeCard({ path: rectPath(1000, 720), bw: 1000, bh: 720, col: '#FBF8F0', seed: 61, dashed: false, rim: 9, print: g => {
    g.strokeStyle = 'rgba(95,147,166,.45)'; g.lineWidth = 2; for (let y = -230; y < 340; y += 64) { g.beginPath(); g.moveTo(-480, y); g.lineTo(480, y); g.stroke(); }
    g.strokeStyle = 'rgba(200,70,58,.5)'; g.beginPath(); g.moveTo(-440, -340); g.lineTo(-440, 340); g.stroke(); } });
  PAT.why = bakeCard({ path: rectPath(1000, 1160), bw: 1000, bh: 1160, col: '#FBF3DF', seed: 64, dashed: false, rim: 9, print: g => { g.strokeStyle = 'rgba(43,34,25,.8)'; g.lineWidth = 5; g.strokeRect(-480, -560, 960, 1120); } });
  PAT.bonus = bakeCard({ path: rectPath(1000, 720), bw: 1000, bh: 720, col: '#FBF3DF', seed: 62, dashed: false, rim: 9, print: g => { g.strokeStyle = 'rgba(184,57,44,.8)'; g.lineWidth = 5; g.setLineDash([22, 12]); g.strokeRect(-480, -340, 960, 680); } });
  window.render = t => renderFilm(t);
  window.READY = true;
}
boot();
window.__ALLTXT = () => TXT.map(e => ({ id: e.id, text: e.text, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1 }));
window.__MOVING = t => { const a = camAt(t), b = camAt(t - .15); return Math.abs(a.f[0] - b.f[0]) + Math.abs(a.f[1] - b.f[1]) > 6 || Math.abs(a.z - b.z) > .01; };
