// HAWREIREI — cerita "Permen terakhir". 9:16, paper world, Ani, Budi, Pak Guru. Naskah: naskah.md. The trick is never explained: the viewers guess it.
// Timing: at('v03', 2) = the moment word 2 of line v03 starts, from vo/el/align.json when the voice exists, otherwise from a draft pace.
let VO_OFF = 0.3, ALIGN = null, CAPS = [], DUR = 0, T = {};
const LINES = {
  v01: 'Budi selalu kalah main ini. Coba tebak kenapa!',
  v02: 'Dua belas permen. Ambil satu sampai tiga. Yang ambil terakhir, menang!',
  v03: 'Aku duluan! Ani dua. Budi tiga. Ani tiga. Budi tiga.',
  v04: 'Ani... satu. Habis!',
  v05: 'Pantas menang, kamu duluan! Sekarang aku yang duluan!',
  v06: 'Budi dua. Ani dua. Budi satu. Ani tiga.',
  v07: 'Budi tiga. Ani... satu. Habis lagi!',
  v08: 'Akhirnya Ani membisikkan caranya. Oooh, begitu!',
  v09: 'Budi langsung menantang Pak Guru. Silakan, Bapak duluan!',
  v10: 'Boleh. Tapi Bapak tambah satu permen.',
  v11: 'Bapak satu. Budi tiga. Bapak satu. Budi dua.',
  v12: 'Bapak dua. Budi satu. Bapak... tiga. Habis!',
  v13: 'Kok aku masih kalah?!',
  v14: 'Kenapa Pak Guru tambah satu permen? Tulis di komentar, lalu follow!',
};
const SAY = {   // caption parts: [text, first word]
  v01: [['Budi selalu kalah main ini.', 0], ['Coba tebak kenapa!', 5]],
  v02: [['12 permen.', 0], ['Ambil 1 sampai 3.', 3], ['Yang ambil terakhir, menang!', 7]],
  v03: [['“Aku duluan!”', 0], ['Ani 2.', 2], ['Budi 3.', 4], ['Ani 3.', 6], ['Budi 3.', 8]],
  v04: [['Ani… 1.', 0], ['Habis!', 2]],
  v05: [['“Pantas menang, kamu duluan!', 0], ['Sekarang aku yang duluan!”', 4]],
  v06: [['Budi 2.', 0], ['Ani 2.', 2], ['Budi 1.', 4], ['Ani 3.', 6]],
  v07: [['Budi 3.', 0], ['Ani… 1.', 2], ['Habis lagi!', 4]],
  v08: [['Akhirnya Ani membisikkan caranya.', 0], ['“Oooh, begitu!”', 4]],
  v09: [['Budi langsung menantang Pak Guru.', 0], ['“Silakan, Bapak duluan!”', 5]],
  v10: [['“Boleh.', 0], ['Tapi Bapak tambah 1 permen.”', 1]],
  v11: [['Bapak 1.', 0], ['Budi 3.', 2], ['Bapak 1.', 4], ['Budi 2.', 6]],
  v12: [['Bapak 2.', 0], ['Budi 1.', 2], ['Bapak… 3.', 4], ['Habis!', 6]],
  v13: [['“Kok aku masih kalah?!”', 0]],
  v14: [['Kenapa Pak Guru tambah 1 permen?', 0], ['Tulis di komentar, lalu follow!', 6]],
};
const syl = w => /k-pop/i.test(w) ? 2 : Math.max(1, (w.toLowerCase().match(/[aiueo]/g) || []).length - (/(ai|au|oi)$/.test(w.toLowerCase().replace(/[^a-z]/g, '')) ? 1 : 0));
const wordsOf = id => LINES[id].split(/\s+/);
function draftAlign() {   // an unhurried storyteller: 6 syllables a second, long breaths before each turn
  const RATE = 6, GAP = { v02: .2, v04: .9, v05: .3, v06: .1, v07: .9, v08: .5, v10: .4, v11: .1, v12: 1, v13: .5 }, out = []; let t = 0;
  for (const id of Object.keys(LINES)) {
    const segs = []; let buf = 0;
    wordsOf(id).forEach(w => { buf += syl(w); if (/[.,:?!]$/.test(w)) { segs.push([t, t + buf / RATE]); t += buf / RATE + (/\.\.\.$/.test(w) ? .7 : /,$/.test(w) ? .22 : .45); buf = 0; } });
    const b = segs[segs.length - 1][1]; out.push({ id, a: segs[0][0], b, segs }); t = b + .6 + (GAP[id] || 0);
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
  T = { pull0: -1, toSatu: at('v02') - .45, toTeori: at('v05') - .35, toDua: at('v06') - .9, toBisik: at('v08') - .4, toTiga: at('v09') - .5, toKok: at('v13') - .3, toTanya: at('v14') - .4, btn: at('v14', 10), tap: e('v14') + .45 };
  DUR = Math.ceil((e('v14') + 2.1) * 24) / 24; window.DUR = DUR;
  CAPS = []; const ids = Object.keys(SAY);
  ids.forEach((id, i) => { const P = SAY[id], end = i + 1 < ids.length ? Math.min(at(ids[i + 1]) - .08, e(id) + 1.1) : e(id) + 1.2; P.forEach(([txt, w], k) => CAPS.push([at(id, w) - .06, k + 1 < P.length ? at(id, P[k + 1][1]) - .06 : end, txt])); });
  window.SUBS = CAPS;
}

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
function popRich(g, id, parts, x, y, size, t, t0) { const k = popIn(t, t0, .22); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); rich(g, id, parts, 0, 0, size); g.restore(); }
function watermark(g, t) {
  const a = clamp((t - T.pull0 + .3) / .6, 0, 1); if (a <= 0) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .4 * a; g.font = '40px Lilita'; g.letterSpacing = '10px'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#FBF3DF'; g.strokeText('HAWREIREI', W / 2 + 5, WM_Y); g.fillStyle = C.ink; g.fillText('HAWREIREI', W / 2 + 5, WM_Y);
  g.letterSpacing = '0px'; noteText(g, 'wm', 'HAWREIREI', W / 2 - 180, WM_Y - 24, W / 2 + 190, WM_Y + 24); TXT[TXT.length - 1].pass = true; g.restore();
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
const pulse = (t, t0, d = .7) => t > t0 && t < t0 + d ? Math.sin(Math.PI * (t - t0) / d) : 0;
const CAP_BOTTOM = 1480, WM_Y = 1530;
const SPR = {};
const POSE = { neutral: ['a', 0], palms: ['a', 1], cheer: ['a', 2], cheeks: ['a', 3], armsup: ['a', 4], present: ['a', 5],
  think: ['b', 1], idea: ['b', 2], pointyou: ['b', 3], confused: ['b', 4], wrong: ['b', 5], thumbs: ['b', 6], write: ['b', 7], wave: ['b', 14],
  walkA: ['b', 15], walkB: ['b', 16], shrug: ['b', 17], clap: ['b', 18], pointer: ['b', 21], crossed: ['b', 24] };
// ---------------------------------------------------------------- story: money, calendar, places. Every scene is one 1080 × 1920 panel; the camera walks from panel to panel.
const YEL = '#F2B632', COLA = '#E2A93B', COLB = '#4F86B5', RED = '#C8463A', PEN = '#2D5F8A', GRN = '#2D7A3E', CREAM = '#FBF3DF', UNGU = '#7B3FB5';
const PAT = {}, FLOOR = 1235, UNIT = 20;                       // UNIT: height of one bundle (Rp1 juta) in the piles and the race
const rp = n => 'Rp' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
let SC = [];                                                    // [name, start of the walk]
function buildCam() { SC = [['kalah', -9], ['satu', T.toSatu], ['teori', T.toTeori], ['dua', T.toDua], ['bisik', T.toBisik], ['tiga', T.toTiga], ['kok', T.toKok], ['tanya', T.toTanya]]; }
const GAPX = 1180, WALK = .85;
function sceneAt(t) { let i = SC.length - 1; while (i > 0 && t < SC[i][1]) i--; return i; }
function camAt(t) {
  const i = sceneAt(t), t0 = SC[i][1], u = i ? EASE.io(clamp((t - t0) / WALK, 0, 1)) : 1, end = i + 1 < SC.length ? SC[i + 1][1] : DUR;
  const zi = j => 1 + .045 * clamp((Math.min(t, j + 1 < SC.length ? SC[j + 1][1] : DUR) - Math.max(0, SC[j][1])) / Math.max(1, (j + 1 < SC.length ? SC[j + 1][1] : DUR) - Math.max(0, SC[j][1])), 0, 1);   // a slow push-in while a scene plays
  let sx = 0, sy = 0, sr = 0; for (const [a, m] of []) { const s = shake(t, a, m); sx += s[0]; sy += s[1]; sr += s[2]; }
  const z = i ? lerp(zi(i - 1), zi(i), u) : zi(0);
  return { z, f: [540 + GAPX * (i ? i - 1 + u : 0), 900], sx: sx, sy: sy - 60, sr };
}
function kid(g, key, x, fy, hgt, t, t0 = 0, ph = 0, o = {}) {
  const im = SPR['k_' + key], s = hgt / im.height, u = t - t0, pop = t0 > 0 && u >= 0 ? 1 + .09 * Math.exp(-u * 7) * Math.sin(Math.min(u, 3) * 18) : 1;
  const sway = Math.sin(t * 1.9 + ph) * 1.3, bob = Math.abs(Math.sin(t * (o.jump ? 7 : 2.6) + ph)) * (o.jump || 4) * hgt / 480;
  g.save(); g.translate(x, fy); g.fillStyle = 'rgba(30,18,6,.22)'; g.beginPath(); g.ellipse(0, -4, hgt * .2, hgt * .035, 0, 0, 7); g.fill();
  g.translate(0, -bob); g.rotate(sway * D2R); g.scale(s * (2 - pop) * (o.flip ? -1 : 1), s * pop); g.drawImage(o.im || im, -im.width / 2, -im.height); g.restore();
}
function pose(t, L) { let r = L[0]; for (const x of L) if (t >= x[1]) r = x; return r; }   // [[name, from], …]
function host(g, name, x, fy, hgt, t) { const [sh, i] = POSE[name], im = SPR[sh + i], k = hgt / im.height; g.save(); g.translate(x, fy); g.scale(k, k * (1 + .01 * Math.sin(t * 3))); g.drawImage(im, -im.width / 2, -im.height); g.restore(); }
function nameTag(g, id, text, x, y, col, size = 44) {
  g.save(); g.font = `${size}px Lilita`; const w = g.measureText(text).width + size * .9, h = size * 1.3; g.translate(x, y); g.fillStyle = col; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke();
  g.fillStyle = CREAM; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 3); noteText(g, 'tag-' + id, text, -w / 2, -h / 2, w / 2, h / 2); TXT[TXT.length - 1].pass = true; g.restore();
}
function balloon(g, id, lines, x, y, size, tail, t, t0, t1 = 1e9) {   // what a child says; tail = where the mouth is
  if (t > t1) return; const k = popIn(t, t0, .24); if (k <= 0) return;
  g.save(); g.font = `${size}px Lilita`; const w = Math.max(...lines.map(s => g.measureText(s).width)) + size * 1.1, h = lines.length * size * 1.2 + size * .7; g.translate(x, y); g.scale(k, k);
  const body = new Path2D(); body.roundRect(-w / 2, -h / 2, w, h, size * .6); const tx = tail[0] - x, ty = tail[1] - y, bx = clamp(tx, -w / 2 + 60, w / 2 - 60), tl = new Path2D(); tl.moveTo(bx - 28, h / 2 - 6); tl.lineTo(tx, ty); tl.lineTo(bx + 28, h / 2 - 6);
  g.lineWidth = 11; g.lineJoin = 'round'; g.strokeStyle = C.ink; g.stroke(body); g.stroke(tl); g.fillStyle = '#FFFDF6'; g.fill(body); g.fill(tl);
  lines.forEach((s, i) => rich(g, id + i, [[s, C.ink]], 0, -h / 2 + size * (1.12 + i * 1.2), size)); g.restore();
}
function room(g, wall, wall2, floor) { g.fillStyle = wall; g.fillRect(-60, -200, 1200, 2300); g.fillStyle = wall2; for (let x = -60; x < 1140; x += 120) g.fillRect(x, -200, 60, 1400); g.fillStyle = floor; g.fillRect(-60, 1150, 1200, 950); g.fillStyle = 'rgba(43,34,25,.5)'; g.fillRect(-60, 1146, 1200, 8);
  g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .45; g.fillStyle = PAT.paper; g.fillRect(-60, -200, 1200, 2300); g.restore(); }
function bowl(g, x, y, k, t, ph = 0) {   // bakso
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 10; for (const q of [-45, 0, 45]) { g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(q + Math.sin(i * .7 + t * 4 + ph + q) * 9, -95 - i * 8); g.stroke(); }
  g.strokeStyle = C.ink; g.lineWidth = 6; g.fillStyle = '#E9B96A'; g.beginPath(); g.ellipse(0, -40, 128, 34, 0, 0, 7); g.fill(); g.stroke(); for (const [a, b, r] of [[-62, -52, 30], [8, -62, 36], [70, -50, 29]]) { g.fillStyle = '#A9795A'; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(a - r * .3, b - r * .35, r * .22, 0, 7); g.fill(); } g.fillStyle = '#5E9A5A'; for (const [a, b] of [[-22, -34], [40, -28], [-84, -34], [88, -30]]) g.fillRect(a, b, 18, 8);
  const p = new Path2D(); p.moveTo(-132, -38); p.bezierCurveTo(-122, 50, -70, 78, -52, 80); p.lineTo(52, 80); p.bezierCurveTo(70, 78, 122, 50, 132, -38); p.bezierCurveTo(90, 4, -90, 4, -132, -38); g.fillStyle = '#FBF3DF'; g.fill(p); g.stroke(p); g.fillStyle = COLB; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-70 + i * 35, 34, 10, 0, 7); g.fill(); } g.restore();
}
const stampel = (g, id, s, x, y, size, t, t0, col = GRN) => { const u = t - t0; if (u < 0) return; const w = clamp(u / .16, 0, 1), k = 1 + .7 * (1 - w); g.save(); g.globalAlpha *= clamp(w * 2, 0, 1); g.translate(x, y); g.rotate(-5 * D2R); g.scale(k, k); g.font = `${size}px Lilita`; const ww = g.measureText(s).width + size * .8; g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.roundRect(-ww / 2, -size * .72, ww, size * 1.44, size * .32); g.fill(); g.stroke(); rich(g, id, [[s, CREAM]], 0, size * .36, size); g.restore(); };
// ---- camera: every scene has a shot list [start, x, y, zoom, roll°, move seconds (0 = cut)]; the point x,y of the scene sits at 540,800 of the screen. Layers follow it by their depth p.
const shot = (t, L) => { let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; const A = L[i], P = i ? L[i - 1] : A, u = A[5] ? EASE.io(clamp((t - A[0]) / A[5], 0, 1)) : 1, dr = s => 1 + .014 * clamp(s, 0, 5), m = k => lerp(P[k], A[k], u); return { x: m(1), y: m(2), z: lerp(P[3] * dr(A[0] - P[0]), A[3], u) * dr(t - A[0]), r: m(4) }; };
const lay = (g, s, p, f) => { g.save(); g.translate(540, 800); g.rotate(s.r * D2R * Math.min(1, .4 + .6 * p)); const z = 1 + (s.z - 1) * p; g.scale(z, z); g.translate(-540 - (s.x - 540) * p, -800 - (s.y - 800) * p); f(); g.restore(); };
const says = (t, id, a = 0, b) => t > at(id, a) - .05 && t < (b === undefined ? WT[id][WT[id].length - 1] : at(id, b)) ? 9 : 0;   // a speaker bounces while speaking
const awan = (g, x, y, k) => { g.fillStyle = '#FFFFFF'; for (const [a, b, r] of [[-70, 8, 46], [0, -12, 64], [72, 8, 44]]) { g.beginPath(); g.arc(x + a * k, y + b * k, r * k, 0, 7); g.fill(); } g.fillRect(x - 90 * k, y + 8 * k, 180 * k, 44 * k); };
const rays = (g, x, y, t, col, a) => { g.save(); g.translate(x, y); g.rotate(t * .12); g.fillStyle = col; g.globalAlpha *= a; for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(-130, -1900); g.lineTo(130, -1900); g.fill(); } g.restore(); };
const gelap = (g, a) => { if (a > 0) { const q = g.createRadialGradient(540, 760, 240, 540, 760, 1150); q.addColorStop(0, 'rgba(15,12,32,0)'); q.addColorStop(1, `rgba(15,12,32,${a})`); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = q; g.fillRect(0, 0, W, H); g.restore(); } };
function kelas(g, s, t) {   // the classroom: window with moving sky, bunting, wainscot, clock, a desk close to the lens
  lay(g, s, .55, () => { g.fillStyle = '#F6E3B4'; g.fillRect(-900, -700, 2900, 2000); g.fillStyle = '#8FBFB0'; g.fillRect(-900, 860, 2900, 420); g.fillStyle = '#6FA394'; g.fillRect(-900, 850, 2900, 14); for (let x = -900; x < 2000; x += 96) { g.fillStyle = 'rgba(43,34,25,.12)'; g.fillRect(x, 864, 4, 400); }
    g.save(); g.fillStyle = '#A9DDF0'; g.beginPath(); g.rect(-60, 330, 330, 420); g.fill(); g.clip(); awan(g, -160 + (t * 26) % 620, 450, .8); awan(g, -260 + (t * 17 + 300) % 640, 590, .6); g.fillStyle = '#7DB36A'; g.beginPath(); g.arc(60, 800, 130, 0, 7); g.arc(220, 820, 120, 0, 7); g.fill(); g.restore(); g.strokeStyle = '#8A5A34'; g.lineWidth = 18; g.strokeRect(-60, 330, 330, 420); g.lineWidth = 9; g.beginPath(); g.moveTo(105, 330); g.lineTo(105, 750); g.moveTo(-60, 540); g.lineTo(270, 540); g.stroke();
    g.save(); g.globalAlpha = .22; g.fillStyle = '#FFF6CF'; g.beginPath(); g.moveTo(-50, 340); g.lineTo(265, 340); g.lineTo(860, 1300); g.lineTo(330, 1300); g.fill(); g.restore();
    g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(-300, 50); g.quadraticCurveTo(540, 190, 1400, 40); g.stroke(); for (let i = 0; i < 15; i++) { const x = -250 + i * 112, q = (x + 300) / 1700, y = 50 * (1 - q) ** 2 + 380 * q * (1 - q) + 40 * q * q; g.save(); g.translate(x, y); g.rotate(Math.sin(t * 2 + i) * .1); g.fillStyle = [RED, YEL, COLB, '#5E9A5A'][i % 4]; g.beginPath(); g.moveTo(-34, 0); g.lineTo(34, 0); g.lineTo(0, 62); g.fill(); g.restore(); }
    g.save(); g.translate(985, 560); g.fillStyle = CREAM; g.strokeStyle = C.ink; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fill(); g.stroke(); g.lineWidth = 8; g.lineCap = 'round'; for (const [a, l] of [[t * .6, 48], [t * .05 + 2, 32]]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * l, -Math.cos(a) * l); g.stroke(); } g.restore(); });
  lay(g, s, 1, () => { g.fillStyle = '#D29A62'; g.fillRect(-900, 1160, 2900, 1600); g.strokeStyle = 'rgba(90,50,20,.28)'; g.lineWidth = 5; for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(540 + i * 90, 1160); g.lineTo(540 + i * 300, 2400); g.stroke(); } g.fillStyle = 'rgba(43,34,25,.45)'; g.fillRect(-900, 1156, 2900, 7); });
}
function meja(g, s) { lay(g, s, 1.35, () => { g.fillStyle = '#8A5530'; g.fillRect(-700, 1610, 2500, 900); g.fillStyle = '#A96C3E'; g.fillRect(-700, 1580, 2500, 46); g.strokeStyle = C.ink; g.lineWidth = 6; g.strokeRect(-700, 1580, 2500, 46); for (const [x, w, c, y] of [[60, 220, RED, 1548], [80, 190, COLB, 1514], [820, 230, '#5E9A5A', 1548]]) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, 34, 7); g.fill(); g.stroke(); g.fillStyle = CREAM; g.fillRect(x + w - 26, y + 7, 22, 20); } }); }
function sorot(g, s, t, on) {   // interrogation: one swinging lamp
  g.fillStyle = '#141629'; g.fillRect(0, -200, 1080, 2400); lay(g, s, .7, () => { for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(255,255,255,.03)'; g.fillRect(-500 + i * 240, -400, 120, 2000); } g.fillStyle = '#0D0F1E'; g.fillRect(-900, 1200, 2900, 1500); });
  lay(g, s, 1, () => { g.save(); g.translate(540, -120); g.rotate(Math.sin(t * 2.1) * .13); g.strokeStyle = '#4A4D66'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, -400); g.lineTo(0, 330); g.stroke(); const q = g.createLinearGradient(0, 380, 0, 1500); q.addColorStop(0, `rgba(255,232,150,${.7 * on})`); q.addColorStop(1, 'rgba(255,232,150,0.04)'); g.fillStyle = q; g.beginPath(); g.moveTo(-70, 390); g.lineTo(70, 390); g.lineTo(640, 1500); g.lineTo(-640, 1500); g.fill(); g.fillStyle = '#C8463A'; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.moveTo(-34, 320); g.lineTo(34, 320); g.lineTo(108, 400); g.lineTo(-108, 400); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FFF1B8'; g.beginPath(); g.arc(0, 408, 34, 0, 7); g.fill(); g.restore(); g.fillStyle = 'rgba(255,232,150,.22)'; g.beginPath(); g.ellipse(540, 1240, 560, 90, 0, 0, 7); g.fill(); });
}
function warung(g, s, t, n) {   // the bakso cart under string lights; n: 0 dusk … 1 deep night
  lay(g, s, .25, () => { const q = g.createLinearGradient(0, -300, 0, 1150), mix = (a, b) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], n))).join(',')})`; q.addColorStop(0, mix([92, 88, 160], [14, 16, 44])); q.addColorStop(.6, mix([240, 140, 110], [36, 38, 84])); q.addColorStop(1, mix([255, 206, 130], [66, 60, 110])); g.fillStyle = q; g.fillRect(-900, -900, 2900, 2300);
    g.save(); g.globalAlpha = clamp(n * 1.6 - .2, 0, 1); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,244,205,${.35 + .5 * Math.abs(Math.sin(t * 1.4 + i))})`; g.beginPath(); g.arc(-200 + hash(i) * 1500, -100 + hash(i + 80) * 900, 2 + 4 * hash(i + 40), 0, 7); g.fill(); } g.restore(); g.fillStyle = '#FFD36B'; g.beginPath(); g.arc(170 + 120 * n, 640 + 900 * n, 110, 0, 7); g.fill(); g.fillStyle = '#FFF6D8'; g.beginPath(); g.arc(860 - 640 * n, 1100 - 620 * n, 78, 0, 7); g.fill(); });
  lay(g, s, .5, () => { for (let i = 0; i < 12; i++) { const x = -500 + i * 190, h = 180 + 190 * hash(i + 3); g.fillStyle = n > .5 ? '#1E2145' : '#6B4A78'; g.fillRect(x, 1150 - h, 170, h + 40); g.fillStyle = 'rgba(255,214,120,.85)'; for (let k = 0; k < 4; k++) if (hash(i * 9 + k) > .35) g.fillRect(x + 26 + (k % 2) * 74, 1150 - h + 34 + Math.floor(k / 2) * 74, 36, 42); } });
  lay(g, s, 1, () => { g.fillStyle = n > .5 ? '#3A3350' : '#8C5D55'; g.fillRect(-900, 1140, 2900, 1700); g.fillStyle = 'rgba(255,214,120,.16)'; g.beginPath(); g.ellipse(540, 1260, 620, 100, 0, 0, 7); g.fill();
    g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(-500, 330); g.quadraticCurveTo(540, 640, 1600, 310); g.stroke(); for (let i = 0; i < 17; i++) { const q = i / 16, x = -500 * (1 - q) ** 2 + 1080 * q * (1 - q) + 1600 * q * q, y = 330 * (1 - q) ** 2 + 1280 * q * (1 - q) + 310 * q * q, on = Math.sin(t * 3 + i * 1.7) > -.6; g.fillStyle = on ? '#FFE28A' : '#C99A4A'; if (on) { g.shadowColor = '#FFD36B'; g.shadowBlur = 34; } g.beginPath(); g.arc(x, y + 24, 18, 0, 7); g.fill(); g.shadowColor = 'transparent'; g.shadowBlur = 0; } });
}
function gerobak(g, x, y, k, t) { g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = C.ink; g.lineWidth = 7; g.fillStyle = '#7A4E2C'; for (const q of [-190, 176]) g.fillRect(q, -560, 16, 330); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? CREAM : RED; g.beginPath(); g.roundRect(-234 + i * 78, -610, 78, 92, [0, 0, 38, 38]); g.fill(); } g.fillStyle = '#7A4E2C'; g.fillRect(-242, -630, 484, 26); g.fillStyle = 'rgba(190,225,235,.55)'; g.beginPath(); g.rect(-180, -400, 200, 150); g.fill(); g.stroke(); for (let i = 0; i < 7; i++) { g.fillStyle = '#A9795A'; g.beginPath(); g.arc(-150 + (i % 4) * 46, -272 - Math.floor(i / 4) * 40, 23, 0, 7); g.fill(); g.stroke(); } g.fillStyle = '#C9CDD2'; g.beginPath(); g.roundRect(50, -330, 120, 84, 12); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 12; g.lineCap = 'round'; for (const q of [75, 110, 145]) { g.beginPath(); for (let i = 0; i < 12; i++) g.lineTo(q + Math.sin(i * .6 - t * 3) * 11, -350 - i * 14); g.stroke(); } g.strokeStyle = C.ink; g.lineWidth = 7; g.fillStyle = '#3E7CB1'; g.beginPath(); g.roundRect(-210, -250, 420, 190, 14); g.fill(); g.stroke(); g.font = '92px Lilita'; g.textAlign = 'center'; g.fillStyle = CREAM; g.strokeText('BAKSO', 0, -122); g.fillText('BAKSO', 0, -122); for (const q of [-130, 130]) { g.fillStyle = '#2A2320'; g.beginPath(); g.arc(q, -40, 46, 0, 7); g.fill(); g.fillStyle = '#C9CDD2'; g.beginPath(); g.arc(q, -40, 16, 0, 7); g.fill(); } g.restore(); }
const hud = (g, f) => { g.save(); f(); g.restore(); };
const tile = (g, x, y, d, sz, col = CREAM, rot = 0, k = 1) => { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.fillStyle = 'rgba(20,10,10,.3)'; g.beginPath(); g.roundRect(-sz * .46, -sz * .5 + 10, sz * .92, sz, sz * .16); g.fill(); g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = sz * .045; g.beginPath(); g.roundRect(-sz * .46, -sz * .5, sz * .92, sz, sz * .16); g.fill(); g.stroke(); g.font = `${sz * .84}px Lilita`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = col === CREAM || col === YEL ? C.ink : CREAM; g.fillText(d, 0, sz * .3); g.restore(); };
const bintang = (g, t, n, cx, cy, r) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + t * .3, q = r * (.6 + .5 * hash(i)), z = 9 + 15 * Math.abs(Math.sin(t * 3 + i)); g.save(); g.translate(cx + Math.cos(a) * q, cy + Math.sin(a) * q * .8); g.fillStyle = '#FFE28A'; g.beginPath(); for (let k = 0; k < 8; k++) { const w = k * Math.PI / 4, l = k % 2 ? z * .35 : z; g.lineTo(Math.cos(w) * l, Math.sin(w) * l); } g.fill(); g.restore(); } };
function permen(g, x, y, k, col = YEL, rot = 0) {   // a wrapped sweet, about 150 wide at k = 1
  if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = 7; g.fillStyle = 'rgba(20,10,10,.2)'; g.beginPath(); g.ellipse(0, 50, 58, 13, 0, 0, 7); g.fill();
  g.fillStyle = col; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(36 * s, 0); g.lineTo(80 * s, -32); g.lineTo(70 * s, 0); g.lineTo(80 * s, 32); g.closePath(); g.fill(); g.stroke(); } g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 13; for (const q of [-34, 0, 34]) { g.beginPath(); g.moveTo(q - 26, 50); g.quadraticCurveTo(q + 16, 0, q + 10, -50); g.stroke(); } g.restore(); g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-16, -20, 11, 7, -.6, 0, 7); g.fill(); g.restore();
}
function taman(g, s, t, n = 0) {   // the school garden; n: 0 morning … 1 late afternoon
  const mix = (a, b) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], n))).join(',')})`;
  lay(g, s, .2, () => { const q = g.createLinearGradient(0, -200, 0, 1100); q.addColorStop(0, mix([118, 200, 236], [236, 130, 104])); q.addColorStop(1, mix([226, 246, 240], [255, 222, 150])); g.fillStyle = q; g.fillRect(-900, -900, 2900, 2500); g.fillStyle = mix([255, 224, 110], [255, 190, 90]); g.beginPath(); g.arc(860, 420 + 260 * n, 92, 0, 7); g.fill(); g.save(); g.globalAlpha = .9 - .35 * n; awan(g, -250 + (t * 20) % 1600, 330, 1.1); awan(g, -250 + (t * 13 + 800) % 1600, 540, .8); g.restore(); });
  lay(g, s, .45, () => { g.fillStyle = mix([150, 205, 130], [170, 140, 96]); for (const [x, r] of [[-40, 420], [500, 520], [1120, 460]]) { g.beginPath(); g.ellipse(x, 1180, r, r * .62, 0, 0, 7); g.fill(); } g.fillStyle = '#8A5A34'; g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.moveTo(60, 1160); g.lineTo(80, 760); g.lineTo(140, 760); g.lineTo(165, 1160); g.fill(); g.stroke(); g.fillStyle = mix([86, 158, 92], [132, 120, 62]); for (const [x, y, r] of [[10, 690, 120], [200, 670, 130], [105, 560, 140]]) { g.beginPath(); g.arc(x + Math.sin(t * .9) * 6, y, r, 0, 7); g.fill(); } });
  lay(g, s, .7, () => { g.fillStyle = CREAM; g.strokeStyle = C.ink; g.lineWidth = 5; for (const y of [985, 1075]) { g.fillRect(-900, y, 2900, 26); g.strokeRect(-900, y, 2900, 26); } for (let i = -7; i < 19; i++) { const x = i * 105; g.beginPath(); g.moveTo(x, 1180); g.lineTo(x, 955); g.lineTo(x + 28, 920); g.lineTo(x + 56, 955); g.lineTo(x + 56, 1180); g.closePath(); g.fill(); g.stroke(); } });
  lay(g, s, 1, () => { g.fillStyle = mix([122, 184, 98], [150, 130, 74]); g.fillRect(-900, 1150, 2900, 1700); g.fillStyle = mix([104, 166, 84], [132, 112, 62]); for (let i = 0; i < 40; i++) { const x = -500 + hash(i) * 2100, y = 1190 + hash(i + 40) * 700; g.beginPath(); g.moveTo(x - 16, y); g.lineTo(x - 8, y - 26); g.lineTo(x, y); g.lineTo(x + 8, y - 30); g.lineTo(x + 18, y); g.fill(); } for (let i = 0; i < 14; i++) { const x = -300 + hash(i + 7) * 1700, y = 1330 + hash(i + 90) * 480; g.fillStyle = [RED, CREAM, UNGU][i % 3]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 12, y + Math.sin(k * 1.26) * 12, 9, 0, 7); g.fill(); } g.fillStyle = YEL; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); } });
}
function bangku(g) {   // the garden table the children stand behind
  g.strokeStyle = C.ink; g.lineWidth = 7; g.fillStyle = '#7A4E2C'; for (const x of [120, 900]) { g.fillRect(x, 1090, 60, 210); g.strokeRect(x, 1090, 60, 210); } g.fillStyle = '#FFFDF6'; g.beginPath(); g.moveTo(30, 1040); g.lineTo(1050, 1040); g.lineTo(1050, 1130); for (let i = 0; i < 10; i++) g.quadraticCurveTo(1050 - i * 102 - 51, 1185, 1050 - (i + 1) * 102, 1130); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(79,134,181,.45)'; for (let i = 0; i < 11; i++) g.fillRect(40 + i * 96, 1030, 46, 170); g.fillRect(0, 1092, 1080, 30); g.restore(); g.stroke(); g.fillStyle = '#C68B52'; g.beginPath(); g.roundRect(10, 1006, 1060, 44, 14); g.fill(); g.stroke();
}
const latar = (g, s, col) => lay(g, s, .6, () => { g.fillStyle = col; g.fillRect(-900, -900, 2900, 3800); g.fillStyle = 'rgba(255,255,255,.1)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(hash(i) * 1500 - 200, hash(i + 30) * 1900 - 100, 60 + 120 * hash(i + 60), 0, 7); g.fill(); } });
// The three matches: [who, how many, when]; the last one wins. 1: Ani plays at random until she can leave four. 2: she always completes Budi's move to four.
// 3: Budi knows that now and lets the teacher start, but the teacher first adds a thirteenth sweet, takes one, and Budi is the one who starts from twelve. Never explained in the film.
const M1 = () => [['a', 2, at('v03', 3)], ['b', 3, at('v03', 5)], ['a', 3, at('v03', 7)], ['b', 3, at('v03', 9)], ['a', 1, at('v04', 1)]];
const M2 = () => [['b', 2, at('v06', 1)], ['a', 2, at('v06', 3)], ['b', 1, at('v06', 5)], ['a', 3, at('v06', 7)], ['b', 3, at('v07', 1)], ['a', 1, at('v07', 3)]];
const M3 = () => [['a', 1, at('v11', 1)], ['b', 3, at('v11', 3)], ['a', 1, at('v11', 5)], ['b', 2, at('v11', 7)], ['a', 2, at('v12', 1)], ['b', 1, at('v12', 3)], ['a', 3, at('v12', 5)]];   // 'a' sits on the right: here the teacher
const skor = (g, n, y, t, t0) => popRich(g, 'skor' + n, [['Ani ', COLB], [n + ' – 0', C.ink], [' Budi', RED]], 540, y, 92, t, t0), babak = (g, n, y, t, t0, t1) => { const k = popIn(t, t0, .2); if (k <= 0 || t > t1) return; g.save(); g.translate(540, y); g.scale(k, k); g.fillStyle = C.ink; g.beginPath(); g.roundRect(-125, -42, 250, 76, 38); g.fill(); rich(g, 'bb' + n, [['MAIN ' + n, CREAM]], 0, 16, 54); g.restore(); };
const ACAK = [5, 2, 8, 0, 11, 7, 9, 3, 1, 10, 6, 4];   // the order the sweets leave the cloth, scattered
function fly(M, t, slot, home, k0, k1, g) {   // every taken sweet hops from its slot to its owner's place
  const own = { a: 0, b: 0 }, top = []; let id = 0;
  M.forEach(([q, n, a]) => { for (let j = 0; j < n; j++) { const m = own[q]++, i = id++, u = EASE.io(clamp((t - a + .3 - j * .12) / .5, 0, 1)), [x0, y0, r0, p, cl] = slot(i), [x1, y1] = home(q, m); top.push([u, () => permen(g, lerp(x0, x1, u), lerp(y0, y1, u) - 170 * Math.sin(Math.PI * u), p * (lerp(k0, k1, u) + .25 * Math.sin(Math.PI * u)), cl || YEL, lerp(r0, .12 * Math.sin(i * 2), u) + Math.sin(Math.PI * u) * 2)]); } });
  top.sort((A, B) => (A[0] > 0) - (B[0] > 0)).forEach(([, f]) => f());
}
const angka = (g, M, t, px) => M.forEach(([q, n, a], i) => { const nx = M[i + 1] ? M[i + 1][2] + .25 : 1e9; if (t > a - .05 && t < nx) tile(g, px[q][0], px[q][1], n, 135, q === 'b' ? RED : COLB, .05 * Math.sin(t * 4), popIn(t, a, .2)); });
// 1. the hook: first every time, and he still loses
function kalahScene(g, t) {
  const b = at('v01', 5) - .1, s = shot(t, [[-9, 540, 800, 1.16, 2, 0], [.1, 540, 800, 1, 0, .8], [at('v01', 2) - .1, 330, 840, 1.45, -3, .35], [b, 540, 830, 1.12, 2, .5], [at('v01', 7), 340, 840, 1.6, 4, .4]]);
  taman(g, s, t); lay(g, s, 1, () => { kid(g, 'budi_' + (t > b ? 'scratch' : t > at('v01', 2) - .1 ? 'sad' : 'idle'), 250, 1260, 560, t, t > b ? b : at('v01', 2), 0); kid(g, 'ani_cheer', 830, 1260, 560, t, 0, 1.3, { jump: 15 }); bangku(g); for (let i = 0; i < 12; i++) permen(g, 385 + (i % 5) * 70 + (i > 4) * 35 + (i > 8) * 35 - (i > 8 ? 0 : 0), 972 - (i > 4) * 62 - (i > 8) * 62, .62, [YEL, RED, COLB, GRN][i % 4], Math.sin(i * 2.3) * .25); });
  if (t < b) rich(g, 'k-1', [['Kok ', C.ink], ['KALAH', RED], [' terus?', C.ink]], 540, 300, 104); else popRich(g, 'k-2', [['Coba ', C.ink], ['TEBAK!', RED]], 540, 300, 128, t, at('v01', 6));
}
// 2. first match, from above
function satuScene(g, t) {
  const M = M1(), r1 = at('v02', 3), r2 = at('v02', 7), du = at('v03'), g5 = at('v04', 2), L = [[0, 540, 800, 1.25, -5, 0], [T.toSatu + .1, 540, 720, 1.04, 0, .9], [r1, 540, 740, 1, 2, .5], [r2, 560, 720, 1.07, -2, .5], [du, 590, 740, 1.03, 3, .35]]; M.forEach(([q, , a], i) => L.push([a - .5, q === 'b' ? 510 : 570, 770, 1.02 + .012 * i, q === 'b' ? -3 : 3, .35])); L.push([g5 - .05, 560, 800, 1.05, 0, .3]); const s = shot(t, L), K = i => popIn(t, T.toSatu + .35 + i * .06, .2);
  lay(g, s, 1, () => { g.fillStyle = '#F7F3E3'; g.fillRect(-900, -900, 2900, 3800); g.fillStyle = 'rgba(94,154,130,.42)'; for (let i = -7; i < 16; i++) { g.fillRect(i * 140, -900, 70, 3800); g.fillRect(-900, i * 140, 2900, 70); }
    for (const [x, c] of [[235, RED], [845, COLB]]) { g.fillStyle = 'rgba(20,10,10,.2)'; g.beginPath(); g.ellipse(x, 972, 205, 88, 0, 0, 7); g.fill(); g.fillStyle = '#FFFDF6'; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.ellipse(x, 955, 202, 86, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.ellipse(x, 955, 168, 64, 0, 0, 7); g.stroke(); }
    fly(M, t, i => { const c = ACAK[i]; return [285 + (c % 4) * 170 + 46 * (hash(c + 5) - .5), 420 + Math.floor(c / 4) * 145 + 40 * (hash(c + 50) - .5), (hash(c + 9) - .5) * 1.3, K(c) * (i === 11 && t > r2 && t < du ? 1.12 + .1 * Math.sin(t * 8) : 1)]; }, (q, m) => [(q === 'b' ? 235 : 845) + (m % 3 - 1) * 108, 960 - Math.floor(m / 3) * 72], .82, .74, g); if (t < g5) angka(g, M, t, { b: [440, 905], a: [640, 905] });
    const last = M.filter(m => t > m[2] - .45).pop(), gr = t > g5; kid(g, 'budi_' + (gr ? 'wow' : last && last[0] === 'b' ? 'give' : 'think'), 165, 1355, 330, t, gr ? g5 : last ? last[2] : 0, 0, { jump: last && last[0] === 'b' && !gr ? 9 : 4 }); kid(g, 'ani_' + (gr ? 'cheer' : !last ? (t > du ? 'cheer' : 'idea') : last[0] === 'a' ? 'give' : 'idle'), 915, 1355, 330, t, gr ? g5 : last ? last[2] : du, 1.3, { jump: gr ? 20 : last && last[0] === 'a' ? 9 : 5 }); });
  if (t < r1) popRich(g, 's-0', [['12 ', RED], ['permen', C.ink]], 540, 265, 124, t, at('v02')); else if (t < r2) popRich(g, 's-1', [['Ambil ', C.ink], ['1–3', RED]], 540, 265, 124, t, r1); else if (t < du) popRich(g, 's-4', [['Terakhir = ', C.ink], ['MENANG', RED]], 540, 265, 104, t, r2 + .2); else if (t < M[0][2] - .4) popRich(g, 's-2', [['Ani ', COLB], ['duluan', C.ink]], 540, 318, 124, t, du); else if (t > g5) { popRich(g, 's-3', [['Ani ', C.ink], ['MENANG!', RED]], 540, 285, 138, t, g5); skor(g, 1, 420, t, g5 + .35); flecks(g, t, g5, [540, 600], [YEL, RED, COLB, CREAM], 44, 1.8); }
  babak(g, 1, 172, t, du, M[0][2] - .4);
}
// 3. his theory
function teoriScene(g, t) {
  const b = at('v05', 4) - .1, s = shot(t, [[0, 540, 810, 1.25, 3, 0], [T.toTeori + .1, 540, 800, 1.02, 0, .8], [b, 290, 850, 1.6, -5, .3]]); taman(g, s, t); lay(g, s, 1, () => { kid(g, 'ani_' + (t > b ? 'idle' : 'cheer'), 800, FLOOR, 540, t, b, 1.3, { jump: 9 }); kid(g, 'budi_' + (t > b ? 'idea' : 'scratch'), 290, FLOOR, 550, t, b, 0, { jump: says(t, 'v05', 4) || 4 }); });
  balloon(g, 't-1', ['Pantas menang,', 'kamu DULUAN!'], 540, 330, 88, [360, 500], t, at('v05'), b); balloon(g, 't-2', ['Sekarang AKU', 'yang DULUAN!'], 540, 330, 96, [560, 490], t, b + .05);
}
// 4. second match, from the front, in the classroom: a row, the jars fill up
const toples = (g, x, c) => { g.fillStyle = 'rgba(220,240,246,.35)'; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.roundRect(x - 105, 792, 210, 214, 34); g.fill(); g.stroke(); g.fillStyle = c; g.beginPath(); g.roundRect(x - 92, 772, 184, 28, 10); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 76, 840); g.lineTo(x - 76, 940); g.stroke(); };
function duaScene(g, t) {
  const M = M2(), w = at('v07', 4), L = [[0, 540, 800, 1.3, -4, 0], [T.toDua + .1, 540, 800, 1, 0, .8]]; M.forEach(([q, , a], i) => L.push([a - .5, i === 5 ? 720 : i === 0 ? 500 : q === 'b' ? 420 : 660, i === 5 ? 870 : 840, [1.06, 1.18, 1.2, 1.2, 1.25, 1.5][i], q === 'b' ? 2.5 : -2.5, .4])); L.push([w, 540, 800, 1.04, 0, .3]); const s = shot(t, L), K = i => popIn(t, T.toDua + .3 + i * .05, .2); kelas(g, s, t);
  const last = M.filter(m => t > m[2] - .45).pop(), dn = t > w; lay(g, s, 1, () => { kid(g, 'budi_' + (dn ? 'wow' : !last ? 'cheer' : last[0] === 'b' ? 'give' : t > M[4][2] - .5 ? 'scratch' : 'think'), 355, 1230, 560, t, dn ? w : last ? last[2] : 0, 0, { jump: last && last[0] === 'b' ? 10 : 4 }); kid(g, 'ani_' + (dn ? 'cheer' : last && last[0] === 'a' ? 'give' : 'idle'), 735, 1230, 560, t, last ? last[2] : 0, 1.3, { jump: last && last[0] === 'a' ? 10 : 4 }); bangku(g);
    const F = () => fly(M, t, i => [540 + [-5.5, 5.5, -4.5, 4.5, -3.5, 3.5, -2.5, 2.5, -1.5, 1.5, -.5, .5][i] * 56, 978, Math.sin(i * 1.9) * .15, K(i)], (q, m) => [(q === 'b' ? 110 : 970) + (m % 2 ? 42 : -42), 966 - Math.floor(m / 2) * 58], .46, .44, g); F(); toples(g, 110, RED); toples(g, 970, COLB); });
  if (t < w) angka(g, M, t, { b: [330, 330], a: [750, 330] }); if (t < M[0][2] - .2) popRich(g, 'd-1', [['Budi ', RED], ['duluan', C.ink]], 540, 318, 124, t, T.toDua + .35);
  if (dn) { popRich(g, 'd-2', [['Ani ', C.ink], ['LAGI!', RED]], 540, 300, 150, t, w); skor(g, 2, 430, t, w + .35); flecks(g, t, w, [540, 620], [YEL, RED, COLB, CREAM], 44, 1.8); } babak(g, 2, 172, t, T.toDua + .35, M[0][2] - .2);
}
// 5. she whispers it, and only he hears
function bisikScene(g, t) {
  const o = at('v08', 4) - .08, s = shot(t, [[0, 540, 800, 1.1, -3, 0], [T.toBisik + .1, 540, 830, 1.45, 2, 1.4], [o, 450, 830, 1.75, -4, .25]]); taman(g, s, t, .45); if (t > o) hud(g, () => rays(g, 450, 850, t, '#FFF1B8', .5));
  lay(g, s, 1, () => { kid(g, 'budi_' + (t > o ? 'wow' : 'think'), 400, FLOOR, 540, t, t > o ? o : 0, 0, { jump: t > o ? 16 : 3 }); g.save(); g.translate(690, FLOOR); g.rotate(t > o ? 0 : -.1 + .02 * Math.sin(t * 9)); kid(g, 'ani_' + (t > o ? 'cheer' : 'idea'), 0, 0, 530, t, t > o ? o : 0, 1.3, { jump: 4 }); g.restore(); });
  if (t < o) { const k = popIn(t, at('v08', 1), .2); if (k > 0) { g.save(); g.translate(540, 330); g.scale(k, k); g.fillStyle = '#FFFDF6'; g.strokeStyle = C.ink; g.lineWidth = 7; g.setLineDash([26, 16]); g.beginPath(); g.roundRect(-330, -95, 660, 180, 60); g.fill(); g.stroke(); g.setLineDash([]); rich(g, 'w-1', [['psst psst'.slice(0, 4 + Math.floor((t * 5) % 6)) + '...', C.ink]], 0, 28, 100); g.restore(); } } else popRich(g, 'w-2', [['OOOH, ', C.ink], ['BEGITU!', RED]], 540, 320, 122, t, o + .08);
}
// 6. third match, by the bakso cart at dusk: the teacher slips in one more
function tigaScene(g, t) {
  const M = M3(), sl = at('v09', 5) - .1, bo = at('v10') - .1, tb = at('v10', 1) + .1, ad = at('v10', 4), w = at('v12', 6), dn = t > w, L = [[0, 540, 800, 1.25, 4, 0], [T.toTiga + .1, 540, 800, 1, 0, .8], [sl, 250, 840, 1.6, -5, .25], [bo, 800, 780, 1.5, 3, .25], [tb, 540, 810, 1.04, 0, .4]]; M.forEach(([q, , a], i) => L.push([a - .45, q === 'b' ? 530 : 550, 810 + i * 6, 1.01 + i * .005, q === 'b' ? 1.5 : -1.5, .3])); L.push([w, 540, 800, 1, 0, .25]); const s = shot(t, L), last = M.filter(m => t > m[2] - .4).pop();
  warung(g, s, t, .25); lay(g, s, .85, () => gerobak(g, 480, 1100, .72, t));
  const b = pose(t, [['cheer', 0], ['give', sl], ['idle', bo], ['wow', ad], ['think', M[0][2] - .4]]); lay(g, s, 1, () => { kid(g, 'ani_' + (dn ? 'wow' : t > ad && t < M[0][2] ? 'wow' : 'idle'), 500, 1255, 560, t, dn ? w : ad, 1.3, { jump: 4 }); kid(g, 'budi_' + (dn ? 'wow' : last && last[0] === 'b' ? 'give' : last && t > M[5][2] ? 'sad' : b[0]), 205, 1262, 600, t, dn ? w : last ? last[2] : b[1], 0, { jump: says(t, 'v09', 5) || (last && last[0] === 'b' ? 10 : 4) }); host(g, dn ? 'cheer' : t > ad ? 'palms' : t > bo ? 'thumbs' : 'neutral', 830, 1262, 680, t); bangku(g);
    const P = [11, 0, 1, 2, 10, 3, 4, 9, 8, 5, 12, 7, 6], u = clamp((t - ad + .3) / .35, 0, 1); g.fillStyle = '#FFFDF6'; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.roundRect(138, 932, 804, 84, 34); g.fill(); g.stroke(); g.strokeStyle = COLB; g.lineWidth = 4; g.beginPath(); g.roundRect(150, 944, 780, 60, 24); g.stroke(); const TK = M.flatMap(([, n, a]) => Array.from({ length: n }, (_, j) => a + j * .1));   // what is left always closes up to the middle, clear of both piles
    fly(M, t, i => { const c = P[i], tt = Math.min(t, TK[i] - .1); let x = 180 + c * 60; TK.forEach((a, k) => { if (k !== i) { const v = clamp((tt - a - .1) / .3, 0, 1); x += (P[k] < c ? -30 : 30) * v * v * (3 - 2 * v); } }); return [x, (c === 12 ? lerp(250, 976, u * u) : 976) - 34 * pulse(t, ad + .3 + c * .07, .3), Math.sin(c * 1.9) * .15, c === 12 ? (u > 0 ? 1 : 0) : popIn(t, T.toTiga + .25 + c * .04, .2), c === 12 ? RED : YEL]; }, (q, m) => [(q === 'b' ? 92 : 988) + (m % 2 ? 1 : -1) * (q === 'b' ? -28 : 28), 975 - Math.floor(m / 2) * 50], .46, .46, g); });
  if (t > M[0][2] - .05 && !dn) angka(g, M, t, { b: [330, 330], a: [750, 330] }); balloon(g, 'g-b', ['Silakan, Bapak', 'DULUAN!'], 560, 335, 92, [500, 490], t, sl + .05, bo); if (t > ad && t < M[0][2] - .35) { popRich(g, 'g-n', [['Jadi ', CREAM], ['13!', YEL]], 540, 310, 150, t, ad + .1); stampel(g, 'g-s', '+1', 945, 430, 96, t, ad + .05, RED); } if (t < sl) { babak(g, 3, 172, t, T.toTiga + .3, sl); popRich(g, 'g-0', [['Lawan ', CREAM], ['PAK GURU', YEL]], 540, 318, 108, t, T.toTiga + .4); }
  if (dn) { popRich(g, 'g-w', [['Pak Guru ', CREAM], ['MENANG!', YEL]], 540, 310, 112, t, w); flecks(g, t, w, [540, 620], [YEL, RED, COLB, CREAM], 44, 1.8); }
}
// 7. but I knew the trick
function kokScene(g, t) {
  const s = shot(t, [[0, 540, 830, 1.5, 7, 0], [T.toKok + .05, 540, 840, 1.85, -5, 1.1]]); latar(g, s, '#D98A5B'); hud(g, () => rays(g, 540, 850, t, '#FFE2B0', .4)); lay(g, s, 1, () => kid(g, 'budi_' + (t > at('v13', 3) + .5 ? 'sad' : 'wow'), 540, FLOOR, 560, t, T.toKok, 0, { jump: 10 })); popRich(g, 'o-1', [['MASIH ', C.ink], ['KALAH?!', RED]], 540, 300, 132, t, at('v13', 2));
}
// 8. over to the viewers
function tanyaScene(g, t) {
  const c = at('v14', 6) - .05, s = shot(t, [[0, 540, 800, 1.3, -4, 0], [T.toTanya + .2, 540, 800, 1, 0, .9], [c, 540, 800, 1.04, 1, .5]]), done = t > T.tap; latar(g, s, '#E9B44C'); hud(g, () => rays(g, 540, 1000, t, '#FFF1B8', .35));
  lay(g, s, .8, () => { for (let i = 0; i < 9; i++) permen(g, 70 + hash(i + 3) * 940, (hash(i + 20) * 1900 + t * 60) % 2000 - 60, .55, [YEL, RED, COLB, GRN][i % 4], t * .6 + i); }); lay(g, s, 1, () => { g.fillStyle = 'rgba(60,35,10,.2)'; g.beginPath(); g.ellipse(540, FLOOR + 6, 460, 40, 0, 0, 7); g.fill(); host(g, done ? 'thumbs' : 'palms', 540, FLOOR, 500, t); kid(g, 'budi_' + (done ? 'cheer' : 'scratch'), 215, FLOOR, 430, t, done ? T.tap : T.toTanya, 0, { jump: done ? 20 : 4 }); kid(g, 'ani_' + (done ? 'cheer' : 'idea'), 865, FLOOR, 430, t, done ? T.tap : T.toTanya, 1.3, { jump: done ? 20 : 6 }); });
  popRich(g, 'q-1', [['Kenapa ', C.ink], ['TAMBAH 1?', RED]], 540, 300, 106, t, at('v14')); const k = popIn(t, c, .25); if (k > 0) { const n = Math.floor(clamp((t - c - .3) * 14, 0, 17)); g.save(); g.translate(540, 455); g.scale(k, k); g.fillStyle = '#FFFDF6'; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.roundRect(-430, -62, 860, 124, 62); g.fill(); g.stroke(); rich(g, 'q-2', [['Karena...'.slice(0, n) + (Math.sin(t * 9) > 0 ? '|' : ' '), C.ink]], -370, 24, 66, 'left'); g.restore(); }
  const f = popIn(t, T.btn, .25) * (1 + .04 * Math.sin((t - T.btn) * 6)); if (f > 0) { g.save(); g.translate(540, 630); g.scale(f * (1 - .1 * pulse(t, T.tap - .1, .3)), f); g.fillStyle = done ? GRN : '#2F7DE1'; g.beginPath(); g.roundRect(-290, -66, 580, 132, 34); g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); rich(g, 'f-b', [[done ? 'Diikuti!' : '+ Follow', CREAM]], 0, 28, 82); g.restore(); if (done) flecks(g, t, T.tap, [540, 630], [YEL, RED, COLB, CREAM], 34, 1.6); }
}
const DRAW = { kalah: kalahScene, satu: satuScene, teori: teoriScene, dua: duaScene, bisik: bisikScene, tiga: tigaScene, kok: kokScene, tanya: tanyaScene };
const TRANS = { satu: ['zoom', .45], teori: ['tear', .5], dua: ['whipL', .4], bisik: ['iris', .6], tiga: ['drop', .5], kok: ['whip', .3], tanya: ['tear', .5] };
function renderFilm(t) {
  TXT = []; const g = MAIN, i = sceneAt(t), [ty, D] = TRANS[SC[i][0]] || ['', 1], u = i ? clamp((t - SC[i][1]) / D, 0, 1) : 1; let sx = 0, sy = 0; for (const [a, m] of [[at('v04', 2), 9], [at('v07', 4), 9], [at('v10', 4) + .05, 12], [at('v12', 6), 10]]) { const q = shake(t, a, m); sx += q[0]; sy += q[1]; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'transparent'; g.globalAlpha = 1; g.fillStyle = '#17131F'; g.fillRect(0, 0, W, H);
  const draw = (j, f) => { g.save(); g.translate(sx, sy); f && f(); g.beginPath(); g.rect(0, 0, W, H); if (f) g.clip(); DRAW[SC[j][0]](g, t); g.restore(); }, e = EASE.io(u), dir = ty === 'whipL' ? -1 : 1;
  if (u >= 1) draw(i);
  else if (ty.startsWith('whip')) { draw(i - 1, () => g.translate(-dir * e * W, 0)); draw(i, () => g.translate(dir * (1 - e) * W, 0)); g.strokeStyle = `rgba(255,255,255,${.5 * Math.sin(Math.PI * u)})`; for (let k = 0; k < 26; k++) { g.lineWidth = 3 + 12 * hash(k); const y = hash(k + 50) * H; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
  else if (ty === 'zoom') { draw(i); g.save(); g.globalAlpha = 1 - e; draw(i - 1, () => { g.translate(540, 800); g.scale(1 + 1.6 * e, 1 + 1.6 * e); g.translate(-540, -800); }); g.restore(); }
  else if (ty === 'iris') { const r = Math.abs(1 - 2 * u); g.save(); g.beginPath(); g.arc(540, 800, 1280 * r * r + .1, 0, 7); g.clip(); draw(u < .5 ? i - 1 : i); g.restore(); }
  else if (ty === 'drop') { draw(i - 1); const y = 1 - EASE.o(u) + .03 * Math.sin(Math.PI * u * 3) * (1 - u); draw(i, () => g.translate(0, -y * H)); }
  else { draw(i); draw(i - 1, () => { g.translate(-1500 * EASE.i(u), 260 * u * u); g.rotate(-.7 * EASE.i(u)); }); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .3; g.fillStyle = PAT.paper; g.fillRect(0, 0, W, H); g.restore(); vignette(g, .16); watermark(g, t); caption(t);
}

function buildEvents() {
  const ev = [], E = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, pan: 0, ...o }); if (ALIGN.real) E(VO_OFF, 'vo', { id: 'full' });
  for (const [, t] of SC.slice(1)) E(t, 'swish', { d: WALK });
  const p = (id, k, ty, o) => E(at(id, k), ty, o);
  E(.1, 'spark'); p('v01', 2, 'wrong'); p('v01', 6, 'slapS'); for (let i = 0; i < 12; i++) { E(T.toSatu + .35 + i * .06, 'pop'); E(T.toDua + .3 + i * .05, 'pop'); E(T.toTiga + .25 + i * .04, 'pop'); } p('v02', 3, 'slapS'); p('v02', 7, 'slapS'); p('v03', 0, 'pop');
  for (const M of [M1(), M2(), M3()]) M.forEach(([q, n, a]) => { for (let j = 0; j < n; j++) E(a + .15 + j * .12, 'note', { m: (q === 'b' ? 67 : 72) + j * 4 }); E(a, 'slapS'); });
  for (const a of [at('v04', 2), at('v07', 4), at('v12', 6)]) { E(a, 'chime', { m: 1 }); E(a + .2, 'spark'); } p('v05', 0, 'pop'); p('v05', 4, 'pop'); for (let i = 0; i < 5; i++) E(at('v08', 1) + i * .22, 'hop'); p('v08', 4, 'chime', { m: 0 }); p('v09', 5, 'pop'); p('v10', 4, 'stamp'); E(at('v10', 4) + .1, 'coin'); p('v13', 2, 'wrong'); p('v14', 0, 'pop'); p('v14', 6, 'page'); E(T.btn, 'pop'); E(T.tap, 'coin'); E(T.tap + .05, 'chime', { m: 0 });
  return ev.sort((a, b) => a.t - b.t);
}
async function boot() {
  await Promise.all([document.fonts.load('92px Lilita', 'TRIK 0123456789 ×≈…?!+'), document.fonts.load('40px Fell', 'Angka'), document.fonts.load('62px OldStdB', '0123456789'), document.fonts.load('62px OldStd', '0123456789'), document.fonts.load('italic 96px OldStdIt', '35'), document.fonts.load('52px FellSC', 'A')]);
  { const pc = canvas(1024, 1024); pc.getContext('2d').drawImage(makePaper(1024, 1024, 11), 0, 0); PAT.paper = MAIN.createPattern(pc, 'repeat'); }
  try { ALIGN = await fetch('vo/el/align.json').then(r => { if (!r.ok) throw 0; return r.json(); }); ALIGN.real = true; } catch (e) { ALIGN = draftAlign(); }
  wordTimes(); buildTimes(); buildCam(); window.EV = buildEvents(); window.TIMES = T; window.WORDS = WT;
  const load = async (key, src) => { const im = new Image(); im.src = src; await im.decode(); SPR[key] = im; }, P = ['idle', 'scratch', 'think', 'idea', 'wow', 'cheer', 'sad', 'wave', 'give'];
  await Promise.all([...[0, 1, 2, 3, 4, 5].map(i => load('a' + i, `sprites/hw_${i}.png`)), ...Array.from({ length: 30 }, (_, i) => load('b' + (i + 1), `sprites30/p${String(i + 1).padStart(2, '0')}.png`)), ...['ani', 'budi', 'chella'].flatMap(w => P.map(p => load(`k_${w}_${p}`, `kids-sticker/${w}_${p}.png`)))]);
  { const im = SPR.k_chella_think, c = canvas(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); for (const [x, y, a, b] of [[102, 136, 24, 28], [174, 131, 23, 28]]) { g.fillStyle = '#FECBA6'; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); g.strokeStyle = '#17120F'; g.lineCap = 'round'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(x - a * .85, y + 1); g.quadraticCurveTo(x, y + 17, x + a * .85, y + 1); g.stroke(); } SPR.k_chella_merem = c; } { const im = SPR.k_ani_think, c = canvas(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); for (const [x, y, a, b] of [[131, 139, 23, 25], [201, 124, 20, 25]]) { g.fillStyle = '#FDBE8C'; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); g.strokeStyle = '#17120F'; g.lineCap = 'round'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(x - a * .85, y + 1); g.quadraticCurveTo(x, y + 17, x + a * .85, y + 1); g.stroke(); } SPR.k_ani_merem = c; }   // eyes shut: the thinking pose with lids drawn over

  PAT.board = bakeCard({ path: rectPath(1000, 900), bw: 1000, bh: 900, col: '#FBF8F0', seed: 61, dashed: false, rim: 9, print: g => { g.strokeStyle = 'rgba(95,147,166,.35)'; g.lineWidth = 2; for (let y = -330; y < 440; y += 64) { g.beginPath(); g.moveTo(-480, y); g.lineTo(480, y); g.stroke(); } } });
  window.render = t => renderFilm(t); window.READY = true;
}
boot();
window.__MOVING = t => { const i = sceneAt(t); return i > 0 && t < SC[i][1] + WALK + .4; };
window.TEXTS = t => { renderFilm(t); return TXT.filter(x => x.x1 > 0 && x.x0 < W && x.y1 > 0 && x.y0 < H).map(e => ({ id: e.id, text: e.text, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1 })); };
