// HAWREIREI — cerita "Rp1.000 yang hilang". 9:16, paper world, Ani, Budi and Pak Guru. Naskah: naskah.md.
// Paid 3 × 10.000 = 30.000; the bill is 25.000; of the 5.000 change each takes 1.000 and 2.000 goes to the parking man.
// 3 × 9.000 = 27.000 = 25.000 (bakso) + 2.000 (parking), so adding the 2.000 again is the mistake; 27.000 + 3.000 (change kept) = 30.000.
// Timing: at('v03', 3) = the moment word 3 of line v03 starts, from vo/el/align.json when the voice exists, otherwise from a slow draft pace.
let VO_OFF = 0.3, ALIGN = null, CAPS = [], DUR = 0, T = {};
const LINES = {
  v01: 'Uangnya hilang seribu. Siapa yang ambil?',
  v02: 'Ani, Budi, dan Pak Guru makan bakso. Masing-masing bayar sepuluh ribu. Jadi, tiga puluh ribu.',
  v03: 'Ternyata, harganya cuma dua puluh lima ribu. Kembali lima ribu!',
  v04: 'Masing-masing ambil seribu. Sisanya, dua ribu, buat tukang parkir.',
  v05: 'Lalu Budi iseng menghitung. Kita masing-masing jadi bayar sembilan ribu. Dikali tiga, dua puluh tujuh ribu.',
  v06: 'Ditambah parkir, dua ribu. Jadi... dua puluh sembilan ribu.',
  v07: 'Lho? Tadi kan tiga puluh ribu! Seribunya ke mana?',
  v08: 'Budi panik. Kolong meja? Nggak ada. Mangkuk bakso? Nggak ada. Budi melirik Pak Guru. Pak... jujur saja, Pak.',
  v09: 'Ani ketawa. Nggak ada yang hilang, Bud.',
  v10: 'Lihat dua puluh tujuh ribu itu. Dua puluh lima ribu buat bakso. Dua ribu buat parkir. Pas!',
  v11: 'Uang parkirnya sudah termasuk. Jangan ditambah lagi.',
  v12: 'Yang ditambah itu kembaliannya. Tiga ribu. Jadi tiga puluh ribu!',
  v13: 'Budi akhirnya paham. Tapi... kok masih di kolong meja?',
  v14: 'Ketemu! Lima ratus!',
  v15: 'Follow, besok Budi janji traktir satu kelas!',
};
const SAY = {   // caption parts: [text, first word]
  v01: [['Uangnya hilang Rp1.000.', 0], ['Siapa yang ambil?', 3]],
  v02: [['Ani, Budi, dan Pak Guru makan bakso.', 0], ['Masing-masing bayar Rp10.000.', 7], ['Jadi, Rp30.000.', 11]],
  v03: [['Ternyata, harganya cuma Rp25.000.', 0], ['Kembali Rp5.000!', 7]],
  v04: [['Masing-masing ambil Rp1.000.', 0], ['Sisanya, Rp2.000, buat tukang parkir.', 3]],
  v05: [['Lalu Budi iseng menghitung.', 0], ['“Kita masing-masing jadi bayar Rp9.000.', 4], ['Dikali 3, Rp27.000.', 10]],
  v06: [['Ditambah parkir, Rp2.000.', 0], ['Jadi… Rp29.000.”', 4]],
  v07: [['“Lho?', 0], ['Tadi kan Rp30.000!', 1], ['Seribunya ke mana?”', 6]],
  v08: [['Budi panik.', 0], ['Kolong meja?', 2], ['Nggak ada.', 4], ['Mangkuk bakso?', 6], ['Nggak ada.', 8], ['Budi melirik Pak Guru.', 10], ['“Pak… jujur saja, Pak.”', 14]],
  v09: [['Ani ketawa.', 0], ['“Nggak ada yang hilang, Bud.', 2]],
  v10: [['Lihat Rp27.000 itu.', 0], ['Rp25.000 buat bakso.', 6], ['Rp2.000 buat parkir.', 12], ['Pas!', 16]],
  v11: [['Uang parkirnya sudah termasuk.', 0], ['Jangan ditambah lagi.', 4]],
  v12: [['Yang ditambah itu kembaliannya.', 0], ['Rp3.000.', 4], ['Jadi Rp30.000!”', 6]],
  v13: [['Budi akhirnya paham.', 0], ['Tapi… kok masih di kolong meja?', 3]],
  v14: [['“Ketemu!', 0], ['Lima ratus!”', 1]],
  v15: [['Follow, besok Budi janji traktir satu kelas!', 0]],
};
const syl = w => /k-pop/i.test(w) ? 2 : Math.max(1, (w.toLowerCase().match(/[aiueo]/g) || []).length - (/(ai|au|oi)$/.test(w.toLowerCase().replace(/[^a-z]/g, '')) ? 1 : 0));
const wordsOf = id => LINES[id].split(/\s+/);
function draftAlign() {   // an unhurried storyteller: 6 syllables a second, long breaths before each turn
  const RATE = 6, GAP = { v01: 1.2, v02: .3, v03: .4, v04: .7, v05: .3, v06: .5, v07: .5, v08: 1, v09: .3, v10: .7, v11: .5, v12: 1.1, v13: .6, v14: 1.7 }, out = []; let t = 0;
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
  T = { pull0: -1, toBayar: at('v02') - .6, toKembali: at('v03') - .6, toParkir: at('v04', 3) - .55, toHitung: at('v05') - .7, toPanik: at('v07') - .12, toCari: at('v08', 2) - .45, toBukti: at('v09') - .7, toKolong: at('v13', 3) - .45, toFollow: at('v15') - .8, btn: at('v15') + .1, tap: e('v15') + .5 };
  DUR = Math.ceil((e('v15') + 2.6) * 24) / 24; window.DUR = DUR;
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
function buildCam() { SC = [['siapa', -9], ['bayar', T.toBayar], ['kembali', T.toKembali], ['parkir', T.toParkir], ['hitung', T.toHitung], ['panik', T.toPanik], ['cari', T.toCari], ['bukti', T.toBukti], ['kolong', T.toKolong], ['follow', T.toFollow]]; }
const GAPX = 1180, WALK = .85;
function sceneAt(t) { let i = SC.length - 1; while (i > 0 && t < SC[i][1]) i--; return i; }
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
function warung(g, s, t, n) {   // the bakso cart under string lights; n: 0 dusk … 1 deep night
  lay(g, s, .25, () => { const q = g.createLinearGradient(0, -300, 0, 1150), mix = (a, b) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], n))).join(',')})`; q.addColorStop(0, mix([92, 88, 160], [14, 16, 44])); q.addColorStop(.6, mix([240, 140, 110], [36, 38, 84])); q.addColorStop(1, mix([255, 206, 130], [66, 60, 110])); g.fillStyle = q; g.fillRect(-900, -900, 2900, 2300);
    g.save(); g.globalAlpha = clamp(n * 1.6 - .2, 0, 1); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,244,205,${.35 + .5 * Math.abs(Math.sin(t * 1.4 + i))})`; g.beginPath(); g.arc(-200 + hash(i) * 1500, -100 + hash(i + 80) * 900, 2 + 4 * hash(i + 40), 0, 7); g.fill(); } g.restore(); g.fillStyle = '#FFD36B'; g.beginPath(); g.arc(170 + 120 * n, 640 + 900 * n, 110, 0, 7); g.fill(); g.fillStyle = '#FFF6D8'; g.beginPath(); g.arc(860 - 640 * n, 1100 - 620 * n, 78, 0, 7); g.fill(); });
  lay(g, s, .5, () => { for (let i = 0; i < 12; i++) { const x = -500 + i * 190, h = 180 + 190 * hash(i + 3); g.fillStyle = n > .5 ? '#1E2145' : '#6B4A78'; g.fillRect(x, 1150 - h, 170, h + 40); g.fillStyle = 'rgba(255,214,120,.85)'; for (let k = 0; k < 4; k++) if (hash(i * 9 + k) > .35) g.fillRect(x + 26 + (k % 2) * 74, 1150 - h + 34 + Math.floor(k / 2) * 74, 36, 42); } });
  lay(g, s, 1, () => { g.fillStyle = n > .5 ? '#3A3350' : '#8C5D55'; g.fillRect(-900, 1140, 2900, 1700); g.fillStyle = 'rgba(255,214,120,.16)'; g.beginPath(); g.ellipse(540, 1260, 620, 100, 0, 0, 7); g.fill();
    g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(-500, 330); g.quadraticCurveTo(540, 640, 1600, 310); g.stroke(); for (let i = 0; i < 17; i++) { const q = i / 16, x = -500 * (1 - q) ** 2 + 1080 * q * (1 - q) + 1600 * q * q, y = 330 * (1 - q) ** 2 + 1280 * q * (1 - q) + 310 * q * q, on = Math.sin(t * 3 + i * 1.7) > -.6; g.fillStyle = on ? '#FFE28A' : '#C99A4A'; if (on) { g.shadowColor = '#FFD36B'; g.shadowBlur = 34; } g.beginPath(); g.arc(x, y + 24, 18, 0, 7); g.fill(); g.shadowColor = 'transparent'; g.shadowBlur = 0; } });
}
function gerobak(g, x, y, k, t) { g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = C.ink; g.lineWidth = 7; g.fillStyle = '#7A4E2C'; for (const q of [-190, 176]) g.fillRect(q, -560, 16, 330); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? CREAM : RED; g.beginPath(); g.roundRect(-234 + i * 78, -610, 78, 92, [0, 0, 38, 38]); g.fill(); } g.fillStyle = '#7A4E2C'; g.fillRect(-242, -630, 484, 26); g.fillStyle = 'rgba(190,225,235,.55)'; g.beginPath(); g.rect(-180, -400, 200, 150); g.fill(); g.stroke(); for (let i = 0; i < 7; i++) { g.fillStyle = '#A9795A'; g.beginPath(); g.arc(-150 + (i % 4) * 46, -272 - Math.floor(i / 4) * 40, 23, 0, 7); g.fill(); g.stroke(); } g.fillStyle = '#C9CDD2'; g.beginPath(); g.roundRect(50, -330, 120, 84, 12); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 12; g.lineCap = 'round'; for (const q of [75, 110, 145]) { g.beginPath(); for (let i = 0; i < 12; i++) g.lineTo(q + Math.sin(i * .6 - t * 3) * 11, -350 - i * 14); g.stroke(); } g.strokeStyle = C.ink; g.lineWidth = 7; g.fillStyle = '#3E7CB1'; g.beginPath(); g.roundRect(-210, -250, 420, 190, 14); g.fill(); g.stroke(); g.font = '92px Lilita'; g.textAlign = 'center'; g.fillStyle = CREAM; g.strokeText('BAKSO', 0, -122); g.fillText('BAKSO', 0, -122); for (const q of [-130, 130]) { g.fillStyle = '#2A2320'; g.beginPath(); g.arc(q, -40, 46, 0, 7); g.fill(); g.fillStyle = '#C9CDD2'; g.beginPath(); g.arc(q, -40, 16, 0, 7); g.fill(); } g.restore(); }
const hud = (g, f) => { g.save(); f(); g.restore(); };
// ---- money and places of this story
const NOTE = { 10000: ['#A583C4', '#6E4A93'], 2000: ['#B5BAC0', '#6C737B'], 1000: ['#D3D183', '#83812F'] }, rb = n => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function uang(g, x, y, k, val, rot = 0) {   // a plain paper note, 300 × 140
  const [a, b] = NOTE[val]; g.save(); g.translate(x, y); g.rotate(rot * D2R); g.scale(k, k); g.shadowColor = 'rgba(30,18,6,.4)'; g.shadowBlur = 12; g.shadowOffsetX = 5; g.shadowOffsetY = 9; g.fillStyle = a; g.beginPath(); g.roundRect(-150, -70, 300, 140, 12); g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
  g.lineWidth = 4; g.strokeStyle = b; g.beginPath(); g.roundRect(-136, -56, 272, 112, 8); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-84, 0, 38, 44, 0, 0, 7); g.fill(); g.stroke(); g.font = '40px Lilita'; g.textAlign = 'center'; g.fillStyle = b; g.fillText('Rp', -84, 14); g.font = `${val > 9999 ? 62 : 72}px Lilita`; g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = C.ink; g.fillStyle = CREAM; g.strokeText(rb(val), 48, 24); g.fillText(rb(val), 48, 24); g.restore();
}
function taplak(g, s, a, b) { lay(g, s, 1, () => { g.fillStyle = a; g.fillRect(-900, -900, 2900, 3800); g.fillStyle = b; g.globalAlpha *= .5; for (let i = -9; i < 20; i++) { g.fillRect(i * 150, -900, 75, 3800); g.fillRect(-900, i * 150, 2900, 75); } }); }   // a table seen from above
function dalam(g, s, t) {   // inside the bakso shop
  lay(g, s, .55, () => { g.fillStyle = '#F4C98B'; g.fillRect(-900, -900, 2900, 2200); g.fillStyle = '#FBF3DF'; g.fillRect(-900, 760, 2900, 600); g.strokeStyle = 'rgba(95,140,150,.35)'; g.lineWidth = 4; for (let x = -900; x < 2000; x += 90) { g.beginPath(); g.moveTo(x, 760); g.lineTo(x, 1300); g.stroke(); } for (let y = 760; y < 1300; y += 90) { g.beginPath(); g.moveTo(-900, y); g.lineTo(2000, y); g.stroke(); } g.fillStyle = '#4F8E86'; g.fillRect(-900, 744, 2900, 22);
    g.fillStyle = '#3B4A44'; g.strokeStyle = '#8A5A34'; g.lineWidth = 16; g.beginPath(); g.roundRect(40, 400, 330, 230, 10); g.fill(); g.stroke(); g.font = '58px Lilita'; g.textAlign = 'center'; g.fillStyle = '#FFE28A'; g.fillText('MENU', 205, 480); g.font = '42px Lilita'; g.fillStyle = CREAM; g.fillText('Bakso', 205, 540); g.fillText('Bakso lagi', 205, 594);
    g.fillStyle = '#A9DDF0'; g.save(); g.beginPath(); g.rect(740, 380, 320, 270); g.fill(); g.clip(); awan(g, 700 + (t * 22) % 460, 470, .7); g.fillStyle = '#7DB36A'; g.beginPath(); g.arc(820, 700, 120, 0, 7); g.arc(1000, 710, 110, 0, 7); g.fill(); g.restore(); g.strokeStyle = '#8A5A34'; g.lineWidth = 16; g.strokeRect(740, 380, 320, 270);
    for (const x of [300, 790]) { const r = Math.sin(t * 1.3 + x) * .05; g.save(); g.translate(x, -200); g.rotate(r); g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -300); g.lineTo(0, 330); g.stroke(); g.fillStyle = 'rgba(255,240,180,.3)'; g.beginPath(); g.arc(0, 410, 150, 0, 7); g.fill(); g.fillStyle = RED; g.lineWidth = 7; g.beginPath(); g.moveTo(-28, 320); g.lineTo(28, 320); g.lineTo(88, 400); g.lineTo(-88, 400); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FFF1B8'; g.beginPath(); g.arc(0, 406, 26, 0, 7); g.fill(); g.restore(); } });
}
function mejaMakan(g, s) { lay(g, s, 1, () => { g.fillStyle = '#C8463A'; g.fillRect(-900, 1070, 2900, 1700); g.fillStyle = 'rgba(255,255,255,.22)'; for (let i = -9; i < 20; i++) g.fillRect(i * 130, 1070, 65, 1700); for (let y = 1130; y < 2700; y += 130) g.fillRect(-900, y, 2900, 65); g.fillStyle = '#E2705F'; g.fillRect(-900, 1040, 2900, 40); g.strokeStyle = C.ink; g.lineWidth = 6; g.strokeRect(-900, 1040, 2900, 40); }); }
function motor(g, x, y, k, c) { g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = 7; for (const q of [-105, 105]) { g.fillStyle = '#2A2320'; g.beginPath(); g.arc(q, -44, 44, 0, 7); g.fill(); g.fillStyle = '#C9CDD2'; g.beginPath(); g.arc(q, -44, 18, 0, 7); g.fill(); } g.fillStyle = c; g.beginPath(); g.moveTo(-150, -110); g.quadraticCurveTo(-90, -170, -10, -140); g.lineTo(20, -70); g.lineTo(60, -70); g.lineTo(88, -210); g.lineTo(124, -206); g.quadraticCurveTo(150, -110, 120, -88); g.lineTo(70, -40); g.lineTo(-50, -40); g.quadraticCurveTo(-70, -96, -150, -96); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2A2320'; g.beginPath(); g.roundRect(-135, -172, 150, 34, 17); g.fill(); g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(102, -205); g.lineTo(76, -246); g.stroke(); g.fillStyle = '#FFE28A'; g.lineWidth = 5; g.beginPath(); g.arc(126, -186, 17, 0, 7); g.fill(); g.stroke(); g.restore(); }
function tukang(g, x, y, k, t, up) {   // the parking man, seen from behind: cap, orange vest, one arm that waves
  g.save(); g.translate(x, y); g.rotate(Math.sin(t * 2) * .02); g.scale(k, k); const O = '#F08A2C', ln = (p, f, w = 9) => { g.lineJoin = 'round'; g.lineWidth = w + 17; g.strokeStyle = '#FFFFFF'; g.stroke(p); g.lineWidth = w; g.strokeStyle = C.ink; g.stroke(p); g.fillStyle = f; g.fill(p); };
  g.save(); g.translate(-150, 200); g.rotate(lerp(.5, 2.35, up) + Math.sin(t * 9) * .14 * up); const arm = new Path2D(); arm.roundRect(-36, -20, 72, 250, 36); ln(arm, '#3E5C76'); const hd = new Path2D(); hd.arc(0, 250, 40, 0, 7); ln(hd, '#F2A875'); g.restore();
  const B = new Path2D(); B.roundRect(-180, 130, 360, 1300, 100); ln(B, O); g.fillStyle = '#FFF3B0'; g.fillRect(-176, 380, 352, 46); g.fillRect(-120, 150, 40, 230); g.fillRect(80, 150, 40, 230); g.font = '64px Lilita'; g.textAlign = 'center'; g.fillStyle = C.ink; g.fillText('PARKIR', 0, 510);
  const E = new Path2D(); for (const q of [-150, 150]) { E.moveTo(q + 30, 30); E.arc(q, 30, 30, 0, 7); } ln(E, '#F2A875'); const H = new Path2D(); H.ellipse(0, 10, 150, 150, 0, 0, 7); ln(H, '#2A2422'); const T1 = new Path2D(); T1.moveTo(-158, 10); T1.quadraticCurveTo(-150, -170, 0, -170); T1.quadraticCurveTo(150, -170, 158, 10); T1.closePath(); ln(T1, O); g.fillStyle = CREAM; g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.arc(0, 6, 44, Math.PI, 0); g.fill(); g.stroke(); g.restore();
}
const koin = (g, x, y, r, t) => { g.save(); g.translate(x, y); g.scale(Math.cos(Math.sin(t * 2.4) * .7), 1); g.fillStyle = '#E3E6E8'; g.strokeStyle = C.ink; g.lineWidth = r * .09; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke(); g.lineWidth = r * .04; g.beginPath(); g.arc(0, 0, r * .82, 0, 7); g.stroke(); g.font = `${r * .8}px Lilita`; g.textAlign = 'center'; g.fillStyle = C.ink; g.fillText('500', 0, r * .28); g.restore(); };
const trio = (g, t, b, p, a, o = {}) => { host(g, p, 540, 1300 - (o.jp || 0) * Math.abs(Math.sin(t * 7)), 740, t); kid(g, 'budi_' + b[0], 215, 1300, 570, t, b[1], 0, { jump: o.jb }); kid(g, 'ani_' + a[0], 865, 1300, 570, t, a[1], 1.3, { jump: o.ja }); };
// 1. the police line-up: who took it?
function siapaScene(g, t) {
  const q = at('v01', 3) - .1, n = (T.toBayar - q), s = shot(t, [[-9, 540, 800, 1, 0, 0], [0, 540, 810, 1.12, 0, 2], [q, 215, 940, 1.95, -5, .22], [q + .75, 540, 760, 1.75, 4, .22], [q + 1.5, 865, 940, 1.95, -4, .22], [q + 2.2, 540, 800, 1, 0, .3]]);
  lay(g, s, .75, () => { g.fillStyle = '#B9C7C4'; g.fillRect(-900, -900, 2900, 2200); for (let i = 0; i < 16; i++) { const y = 1160 - i * 70; g.fillStyle = i % 2 ? 'rgba(43,34,25,.5)' : 'rgba(43,34,25,.2)'; g.fillRect(-900, y, 2900, i % 2 ? 5 : 3); if (i % 2 && i < 10) { g.font = '34px Lilita'; g.textAlign = 'center'; g.fillStyle = 'rgba(43,34,25,.6)'; for (const x of [370, 710]) g.fillText(60 + i * 10, x, y - 8); } } });
  lay(g, s, 1, () => { g.fillStyle = '#5B6B6E'; g.fillRect(-900, 1190, 2900, 1700); g.fillStyle = 'rgba(43,34,25,.5)'; g.fillRect(-900, 1186, 2900, 7); g.save(); g.translate(540, 1420); g.rotate(-.06); g.scale(1, .62); g.strokeStyle = '#FFFFFF'; g.lineWidth = 9; g.setLineDash([26, 14]); g.beginPath(); g.roundRect(-250, -150, 500, 260, 20); g.stroke(); g.setLineDash([]); g.restore();
    host(g, t > q + .6 ? 'shrug' : 'neutral', 540, FLOOR, 660, t); kid(g, 'budi_' + (t > q ? 'wow' : 'scratch'), 215, FLOOR + 10, 490, t, q); kid(g, 'ani_' + (t > q + 1.4 ? 'idea' : 'idle'), 865, FLOOR + 10, 490, t, q + 1.4, 1.3); });
  lay(g, s, 1.3, () => { g.save(); g.translate(540, 1640); g.rotate(-.05); g.fillStyle = '#F2C832'; g.fillRect(-1200, -42, 2400, 84); g.fillStyle = C.ink; g.font = '52px Lilita'; g.textAlign = 'center'; for (let i = -3; i < 4; i++) g.fillText('JANGAN LEWAT', i * 440, 18); g.restore(); });
  if (t < q || t > q + 2.3) popRich(g, 's-t', t < q ? [['Rp1.000 ', RED], ['HILANG!', C.ink]] : [['Siapa?', RED]], 540, 330, 124, t, t < q ? -9 : q + 2.3);
  for (const f of [q + .1, q + .85, q + 1.6]) { const a = 1 - clamp((t - f) / .22, 0, 1); if (t > f && a > 0) { g.fillStyle = `rgba(255,255,255,${a * .65})`; g.fillRect(0, 0, W, H); } }
}
// 2. three around one table, then the money slaps down (from above)
function bayarScene(g, t) {
  const c = at('v02', 7) - .15, j = at('v02', 12), X = [[800, at('v02', 0)], [280, at('v02', 1)], [540, at('v02', 3)]];
  if (t < c) { const s = shot(t, [[0, 540, 800, 1.04, 0, 0], [X[0][1] - .1, 810, 900, 1.6, 4, .25], [X[1][1] - .1, 270, 900, 1.6, -4, .25], [X[2][1] - .15, 540, 800, 1.5, 0, .25], [at('v02', 5) - .1, 540, 810, 1, 0, .4]]), m = t > at('v02', 5); dalam(g, s, t); lay(g, s, 1, () => trio(g, t, [m ? 'cheer' : 'idea', at('v02', 5)], m ? 'cheer' : 'wave', [m ? 'cheer' : 'wave', at('v02', 5)], { jb: m ? 14 : 5, ja: m ? 14 : 5 })); mejaMakan(g, s); lay(g, s, 1, () => { [[865, 'Ani', COLA, 0], [215, 'Budi', COLB, 1], [540, 'Pak Guru', GRN, 2]].forEach(([x, n, col, i]) => { if (t > X[i][1]) nameTag(g, 'n' + i, n, x, 1215, col, 50); const k = popIn(t, at('v02', 5) + i * .12, .2); bowl(g, x, 1085, .6 * k, t, i); }); }); return; }
  const s = shot(t, [[c, 540, 700, 1.35, -7, 0], [c + .1, 540, 790, 1.02, -2, 1.8], [j - .05, 540, 780, 1.1, 2, .15]]); taplak(g, s, '#E9DFC2', '#5FA39A');
  lay(g, s, 1, () => { [['Budi', COLB, -420, 0], ['Pak Guru', GRN, 0, 1], ['Ani', COLA, 420, 2]].forEach(([n, col, dx, i]) => { const t0 = at('v02', 8) + i * .32 - .2, u = clamp((t - t0) / .28, 0, 1), y = 560 + i * 235; if (t < t0) return; uang(g, lerp(540 + (i % 2 ? 1300 : -1300), 610, EASE.o(u)), y, 1.4, 10000, [-4, 3, -2][i] + 30 * (1 - u)); if (u >= 1) nameTag(g, 'm' + i, n, 225, y, col, 54); }); });
  if (t > j) stampel(g, 'b-30', 'Rp30.000', 540, 320, 128, t, j, UNGU); else popRich(g, 'b-10', [['Masing-masing ', C.ink], ['10.000', UNGU]], 540, 330, 84, t, at('v02', 9));
}
// 3. the bill rolls out, change falls; everyone gets one
function kembaliScene(g, t) {
  const h = at('v03', 3), k5 = at('v03', 7), c = at('v04') - .15;
  if (t < c) { const s = shot(t, [[0, 540, 640, 1.3, 3, 0], [at('v03'), 540, 760, 1.2, -2, 1.2], [h - .1, 540, 700, 1.4, 0, .16], [k5 - .15, 540, 800, 1, 0, .4]]), u = EASE.io(clamp((t - T.toKembali - .3) / (h - T.toKembali - .4), 0, 1)); taplak(g, s, '#F0C987', '#D98A4A');
    lay(g, s, 1, () => { g.save(); g.beginPath(); g.rect(-400, 330, 1900, 2000); g.clip(); g.translate(540, 330 - 520 * (1 - u)); g.fillStyle = '#FFFDF6'; g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.moveTo(-240, 0); g.lineTo(-240, 500); for (let i = 0; i < 12; i++) g.lineTo(-240 + 40 * i + 20, i % 2 ? 500 : 520); g.lineTo(240, 500); g.lineTo(240, 0); g.fill(); g.stroke(); g.textAlign = 'center'; g.fillStyle = C.ink; g.font = '60px Lilita'; g.fillText('NOTA BAKSO', 0, 100); g.fillStyle = 'rgba(43,34,25,.35)'; for (const y of [150, 330]) g.fillRect(-200, y, 400, 5); for (let i = 0; i < 3; i++) bowl(g, -130 + i * 130, 255, .38, t, i); g.font = '46px Lilita'; g.fillStyle = C.ink; g.fillText('TOTAL', 0, 390); g.restore();
      g.fillStyle = '#3E5C76'; g.strokeStyle = C.ink; g.lineWidth = 8; g.beginPath(); g.roundRect(170, 210, 740, 140, 26); g.fill(); g.stroke(); g.fillStyle = '#1B2A36'; g.fillRect(270, 318, 540, 16); g.fillStyle = '#9BE0B4'; g.beginPath(); g.arc(850, 270, 14, 0, 7); g.fill(); g.font = '56px Lilita'; g.textAlign = 'center'; g.fillStyle = CREAM; g.fillText('KASIR', 540, 288);
      if (t > h) stampel(g, 'k-25', 'Rp25.000', 540, 832, 96, t, h, RED); for (let i = 0; i < 5; i++) { const q = clamp((t - k5 - i * .12) / .28, 0, 1); if (q > 0) uang(g, 220 + i * 160, lerp(-250, 1050 + Math.abs(i - 2) * 26, EASE.i(q)), .85, 1000, (i - 2) * 9 + 60 * (1 - q)); } });
    if (t > k5 + .6) stampel(g, 'k-5', 'Kembali 5.000', 540, 1235, 72, t, k5 + .6); return; }
  const s = shot(t, [[c, 540, 830, 1.25, 0, 0], [c + .1, 540, 810, 1.02, 2, 1.6]]), r = at('v04', 1); dalam(g, s, t); lay(g, s, 1, () => trio(g, t, ['give', r], 'palms', ['give', r + .3], { jb: 12, ja: 12 })); mejaMakan(g, s);
  lay(g, s, 1, () => [215, 540, 865].forEach((x, i) => { const q = clamp((t - r - i * .16) / .4, 0, 1); if (q > 0) uang(g, x, lerp(-200, 1130, EASE.i(q)) - (q >= 1 ? 26 * Math.exp(-(t - r - i * .16 - .4) * 6) * Math.abs(Math.sin((t - r) * 14)) : 0), .92, 1000, [-6, 3, 6][i] + 200 * (1 - q)); })); popRich(g, 'k-1', [['Satu orang ', C.ink], ['1.000', RED]], 540, 320, 100, t, r + .3);
}
// 4. outside: the parking man
function parkirScene(g, t) {
  const g2 = at('v04', 6), s = shot(t, [[0, 700, 830, 1.3, 3, 0], [T.toParkir + .5, 540, 800, 1, 0, 1.4], [g2 + .1, 580, 850, 1.18, -3, .6]]), u = EASE.io(clamp((t - g2) / .6, 0, 1));
  lay(g, s, .25, () => { const q = g.createLinearGradient(0, -200, 0, 1100); q.addColorStop(0, '#6FB9DE'); q.addColorStop(1, '#F8E3B0'); g.fillStyle = q; g.fillRect(-900, -900, 2900, 3800); awan(g, 200 + (t * 18) % 300, 380, 1.1); awan(g, 900 - (t * 9) % 200, 520, .8); });
  lay(g, s, .6, () => { for (let i = -2; i < 7; i++) { const x = i * 260 - 60, h = 300 + 140 * hash(i + 9); g.fillStyle = ['#D9A65B', '#8FB0A0', '#C97B63'][(i + 3) % 3]; g.fillRect(x, 1150 - h, 240, h); g.fillStyle = i % 2 ? RED : '#4F8E86'; g.fillRect(x - 8, 1010, 256, 46); g.fillStyle = 'rgba(43,34,25,.35)'; g.fillRect(x + 40, 1056, 160, 100); } });
  lay(g, s, 1, () => { g.fillStyle = '#8E8A86'; g.fillRect(-900, 1140, 2900, 1700); g.fillStyle = 'rgba(255,255,255,.65)'; for (let i = -4; i < 8; i++) { g.beginPath(); g.moveTo(i * 230, 1150); g.lineTo(i * 230 + 14, 1150); g.lineTo(i * 260 + 10, 1330); g.lineTo(i * 260 - 10, 1330); g.fill(); } [[60, RED], [300, COLB], [1010, '#5E9A5A']].forEach(([x, c]) => motor(g, x, 1190, 1, c)); g.fillStyle = '#6B6F75'; g.fillRect(912, 620, 20, 540); g.fillStyle = '#2F6DB5'; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.roundRect(842, 480, 160, 170, 20); g.fill(); g.stroke(); g.font = '130px Lilita'; g.textAlign = 'center'; g.fillStyle = CREAM; g.fillText('P', 922, 612);
    kid(g, 'budi_' + (t > g2 ? 'give' : 'idea'), 330, FLOOR + 30, 540, t, g2, 0, { jump: 6 }); });
  lay(g, s, 1.25, () => { tukang(g, 830, 930, 1, t, clamp((t - T.toParkir - .4) / .4, 0, 1) * (1 - u)); if (t < g2 + 1.4) uang(g, lerp(330, 690, u), lerp(1140, 1030, u) - 120 * Math.sin(Math.PI * u), .95, 2000, -8 + 16 * u); });
  if (t < g2) popRich(g, 'p-2', [['Sisa ', C.ink], ['2.000', RED]], 540, 330, 120, t, at('v04', 4)); else popRich(g, 'p-p', [['Priiit!', RED]], 640, 350, 120, t, g2 + .5);
}
// 5. Budi and the giant calculator
const TUTS = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '+', '0', '000', 'C', '='];
function hitungScene(g, t) {
  const c = at('v05', 4) - .15, A = at('v05', 8), X = at('v05', 10), P = at('v05', 12), R = at('v06', 0), D = at('v06', 2), J = at('v06', 5);
  if (t < c) { const s = shot(t, [[0, 400, 900, 1.3, 5, 0], [T.toHitung + .5, 360, 900, 1.6, -3, 2]]); dalam(g, s, t); lay(g, s, 1, () => trio(g, t, ['think', 1], 'neutral', ['idle', 1], {})); mejaMakan(g, s); lay(g, s, 1, () => { for (const x of [215, 540, 865]) bowl(g, x + 90, 1020, .6, t, x); }); balloon(g, 'h-1', ['Hmm… sebentar.'], 560, 380, 92, [520, 600], t, at('v05', 1), c); return; }
  const s = shot(t, [[c, 540, 1010, 1.55, -9, 0], [A - .1, 560, 850, 1.17, 6, .5], [P - .2, 540, 540, 1.3, -2, .35], [R - .1, 520, 850, 1.17, -6, .35], [J - .45, 540, 540, 1.3, 0, .4], [J, 540, 470, 1.55, 3, .16]]);
  const down = [[A, 2], [A + .25, 13], [X, 7], [X + .3, 10], [P - .12, 15], [R, 11], [D, 9], [D + .22, 13], [J - .12, 15]], cur = t > J ? '29.000' : t > D ? '2.000' : t > R ? '+' : t > P ? '27.000' : t > X + .3 ? '3' : t > X ? '×' : t > A ? '9.000' : '0', his = t > J ? '27.000 + 2.000 =' : t > R ? '27.000 +' : t > P ? '9.000 × 3 =' : t > X ? '9.000 ×' : '';
  taplak(g, s, '#6C5B95', '#8C79B8'); lay(g, s, 1, () => { g.shadowColor = 'rgba(20,10,30,.5)'; g.shadowBlur = 40; g.shadowOffsetY = 26; g.fillStyle = '#F3E9D2'; g.beginPath(); g.roundRect(120, 210, 840, 1260, 70); g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 9; g.strokeStyle = C.ink; g.stroke(); g.fillStyle = t > J ? '#F3B7A6' : '#BFD8B8'; g.beginPath(); g.roundRect(180, 290, 720, 300, 26); g.fill(); g.stroke(); g.textAlign = 'right'; g.fillStyle = 'rgba(43,34,25,.7)'; g.font = '62px Lilita'; g.fillText(his, 860, 375); g.fillStyle = C.ink; g.font = '170px Lilita'; g.fillText(cur, 860, 550); noteText(g, 'h-c', cur, 860 - g.measureText(cur).width, 420, 860, 560);
    TUTS.forEach((k, i) => { const x = 270 + (i % 4) * 180, y = 730 + Math.floor(i / 4) * 180, pr = down.some(([a, b]) => b === i && t > a && t < a + .2) ? 1 : 0; g.fillStyle = 'rgba(43,34,25,.55)'; g.beginPath(); g.roundRect(x - 72, y - 62, 144, 144, 30); g.fill(); g.fillStyle = pr ? YEL : i % 4 === 3 ? '#E07A4B' : k === 'C' ? RED : '#FFFDF6'; g.lineWidth = 6; g.beginPath(); g.roundRect(x - 72, y - 76 + 14 * pr, 144, 140, 30); g.fill(); g.stroke(); g.font = `${k.length > 1 ? 58 : 84}px Lilita`; g.textAlign = 'center'; g.fillStyle = i % 4 === 3 || k === 'C' ? CREAM : C.ink; g.fillText(k, x, y + 26 + 14 * pr); }); });
  lay(g, s, 1.2, () => { const L = down.filter(d => t > d[0] - .3), n = L.length ? L[L.length - 1] : down[0], p = L.length > 1 ? L[L.length - 2] : n, u = EASE.io(clamp((t - n[0] + .3) / .25, 0, 1)), q = i => [270 + (i % 4) * 180, 730 + Math.floor(i / 4) * 180], a = q(p[1]), b = q(n[1]), x = 540 + (lerp(a[0], b[0], u) - 540) / 1.2, y = 800 + (lerp(a[1], b[1], u) - 800) / 1.2 + 26 - 22 * pulse(t, n[0] - .08, .22) * -1; if (t < J - .1 && !(t > P && t < R - .4)) { g.save(); g.translate(x, y); g.rotate(-.35); g.fillStyle = '#F2A875'; g.strokeStyle = C.ink; g.lineWidth = 8; g.beginPath(); g.roundRect(-34, 0, 68, 420, 34); g.fill(); g.stroke(); g.fillStyle = '#FBD3B0'; g.beginPath(); g.roundRect(-20, 10, 40, 46, 18); g.fill(); g.fillStyle = CREAM; g.beginPath(); g.roundRect(-60, 330, 120, 500, 30); g.fill(); g.stroke(); g.restore(); } });
}
// 6. thirty is not twenty-nine
function panikScene(g, t) {
  const j = at('v07', 3), m = at('v07', 6), p = at('v08'), s = shot(t, [[0, 540, 760, 1.9, -7, 0], [T.toPanik + .15, 540, 770, 2.05, 6, 1], [j - .1, 540, 800, 1, 0, .18], [m - .1, 540, 850, 1.3, -4, .4], [p, 540, 800, 1, 0, .2]]), x = t > p ? 540 + 330 * Math.sin((t - p) * 6.5) : 540, dir = Math.cos((t - p) * 6.5) < 0;
  g.fillStyle = '#C8463A'; g.fillRect(0, 0, W, H); hud(g, () => rays(g, 540, 900, t * 4, '#F2B632', .55)); lay(g, s, 1, () => { g.fillStyle = 'rgba(43,34,25,.25)'; g.beginPath(); g.ellipse(540, 1250, 430, 60, 0, 0, 7); g.fill(); kid(g, 'budi_' + (t > m && t < p ? 'scratch' : 'wow'), x, FLOOR + 10, 660, t, m, 0, { jump: t > p ? 40 : 10, flip: t > p && dir }); });
  if (t > j - .02 && t < m) hud(g, () => { stampel(g, 'x-30', '30.000', 265, 330, 106, t, j, UNGU); { const k = popIn(t, j + .35, .22); g.save(); g.translate(540, 330); g.scale(k, k); g.lineCap = 'round'; for (const [w, c] of [[30, C.ink], [16, CREAM]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); for (const [a, b, d, e] of [[-34, -16, 34, -16], [-34, 18, 34, 18], [-22, 48, 22, -46]]) { g.moveTo(a, b); g.lineTo(d, e); } g.stroke(); } g.restore(); } stampel(g, 'x-29', '29.000', 815, 330, 106, t, j + .35, PEN); }); if (t > m && t < p - .1) popRich(g, 'x-1', [['1.000', YEL], ['-nya ke mana?', CREAM]], 540, 340, 112, t, m); if (t > p) for (let i = 0; i < 6; i++) { const q = (t * 1.6 + i / 6) % 1; g.save(); g.translate(x + (i % 2 ? 1 : -1) * (150 + 130 * q), 620 - 120 * Math.sin(Math.PI * q)); g.fillStyle = '#BFE6F5'; g.strokeStyle = C.ink; g.lineWidth = 4; g.globalAlpha = 1 - q; g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(24, 10, 0, 18); g.quadraticCurveTo(-24, 10, 0, -30); g.fill(); g.stroke(); g.restore(); }
}
// under the table: the lens lies on the floor
function kolongMeja(g, s, t, f) {
  lay(g, s, .6, () => { g.fillStyle = '#4A3A4E'; g.fillRect(-900, -900, 2900, 2200); g.fillStyle = '#5A4860'; for (let x = -900; x < 2000; x += 180) g.fillRect(x, -900, 90, 2200); }); lay(g, s, 1, () => { g.fillStyle = '#7A5A48'; g.fillRect(-900, 1130, 2900, 1700); g.strokeStyle = 'rgba(43,34,25,.35)'; g.lineWidth = 6; for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(540 + i * 100, 1130); g.lineTo(540 + i * 330, 2400); g.stroke(); } });
  lay(g, s, .9, () => { kid(g, 'ani_idle', 960, 1215, 1350, t * .3); host(g, 'neutral', 130, 1215, 1650, t * .3); }); lay(g, s, 1, () => { g.fillStyle = '#5C3A22'; g.strokeStyle = C.ink; g.lineWidth = 8; for (const x of [-20, 1040]) { g.beginPath(); g.rect(x, 300, 60, 1000); g.fill(); g.stroke(); } }); lay(g, s, 1, f);
  lay(g, s, 1.08, () => { g.fillStyle = '#7A4E2C'; g.fillRect(-900, -900, 2900, 1240); g.fillStyle = '#C8463A'; g.beginPath(); g.moveTo(-900, 250); for (let i = 0; i < 20; i++) { g.lineTo(-900 + i * 150, 330); g.quadraticCurveTo(-825 + i * 150, 440, -750 + i * 150, 330); } g.lineTo(2100, -900); g.lineTo(-900, -900); g.fill(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke(); });
}
// 7. three places to look
function cariScene(g, t) {
  const b = at('v08', 6) - .15, c = at('v08', 10) - .12, no1 = at('v08', 4), no2 = at('v08', 8), ak = at('v08', 14);
  if (t < b) { const s = shot(t, [[0, 540, 800, 1.06, 5, 0], [T.toCari + .4, 540, 790, 1.12, -4, 1.6]]), u = EASE.o(clamp((t - T.toCari - .35) / .4, 0, 1)), sw = Math.sin(t * 2.6) * .5; kolongMeja(g, s, t, () => { g.save(); g.translate(540, 760); g.rotate(sw); const q = g.createLinearGradient(0, 0, 0, 700); q.addColorStop(0, 'rgba(255,240,170,.75)'); q.addColorStop(1, 'rgba(255,240,170,.08)'); g.fillStyle = q; g.beginPath(); g.moveTo(-20, 0); g.lineTo(20, 0); g.lineTo(230, 640); g.lineTo(-230, 640); g.fill(); g.restore(); g.save(); g.translate(540, lerp(-300, 220, u)); g.rotate(Math.PI + Math.sin(t * 2.6) * .08); const im = SPR['k_budi_' + (t > no1 ? 'sad' : 'wow')], k = 680 / im.height; g.scale(k, k); g.drawImage(im, -im.width / 2, -im.height); g.restore(); }); gelap(g, .6); if (t > no1) stampel(g, 'c-1', 'NGGAK ADA', 540, 1160, 104, t, no1, RED); return; }
  if (t < c) { const s = shot(t, [[b, 540, 800, 1.25, 8, 0], [b + .05, 540, 790, 1.02, -4, 2]]); g.fillStyle = '#E8D9B4'; g.fillRect(0, 0, W, H); lay(g, s, .8, () => { g.save(); g.beginPath(); g.arc(540, 700, 470, 0, 7); g.clip(); g.fillStyle = '#F4C98B'; g.fillRect(0, 100, 1080, 1200); rays(g, 540, 300, t, '#FFE9B0', .6); const im = SPR['k_budi_' + (t > no2 ? 'sad' : 'wow')], k = 1500 / im.height; g.translate(540 + Math.sin(t * 2) * 34, 330 + Math.cos(t * 1.7) * 16); g.rotate(Math.sin(t * 1.6) * .07); g.scale(k, k); g.drawImage(im, -im.width / 2, 0); g.restore(); g.strokeStyle = CREAM; g.lineWidth = 74; g.beginPath(); g.arc(540, 700, 500, 0, 7); g.stroke(); g.strokeStyle = C.ink; g.lineWidth = 8; for (const r of [464, 538]) { g.beginPath(); g.arc(540, 700, r, 0, 7); g.stroke(); } g.strokeStyle = 'rgba(79,134,181,.8)'; g.lineWidth = 22; g.setLineDash([2, 62]); g.lineCap = 'round'; g.beginPath(); g.arc(540, 700, 620, 0, 7); g.stroke(); g.setLineDash([]); });
    lay(g, s, 1.3, () => { g.fillStyle = 'rgba(214,150,62,.92)'; g.beginPath(); g.moveTo(-600, 1230); for (let i = 0; i <= 24; i++) g.lineTo(-600 + i * 100, 1230 + Math.sin(i * .9 + t * 2.4) * 16); g.lineTo(1800, 2600); g.lineTo(-600, 2600); g.fill(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke(); for (const [x, y, r, p] of [[210, 1240, 130, 0], [860, 1260, 150, 2], [560, 1330, 110, 4]]) { const yy = y + Math.sin(t * 2.2 + p) * 16; g.fillStyle = '#A9795A'; g.beginPath(); g.arc(x, yy, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(x - r * .3, yy - r * .35, r * .2, 0, 7); g.fill(); } }); if (t > no2) stampel(g, 'c-2', 'NGGAK ADA', 540, 1165, 104, t, no2, RED); return; }
  const u = EASE.o(clamp((t - c) / .3, 0, 1)), v = EASE.o(clamp((t - at('v08', 12) + .1) / .3, 0, 1)), z = 1 + .03 * (t - c);   // the stare: two slanted frames
  const pan = (P, bg, dx, im, k, cx, cy) => { g.save(); g.beginPath(); P.forEach(p => g.lineTo(...p)); g.closePath(); g.clip(); g.fillStyle = bg; g.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(((i * 97 + t * 900 * Math.sign(dx)) % 1500 + 1500) % 1500 - 200, hash(i) * H, 260, 7); } g.translate(540 + dx, cy); g.scale(k * z, k * z); g.drawImage(im, -im.width * cx, 0); g.restore(); g.beginPath(); P.forEach(p => g.lineTo(...p)); g.closePath(); g.lineWidth = 16; g.strokeStyle = CREAM; g.stroke(); };
  g.fillStyle = C.ink; g.fillRect(0, 0, W, H); const bi = SPR['k_budi_' + (t > ak ? 'idea' : 'think')], hi = SPR[POSE[t > ak + .3 ? 'shrug' : 'neutral'].join('')]; pan([[-20, -20], [1100, -20], [1100, 640], [-20, 850]], '#E9A13B', -1200 * (1 - u), bi, 1500 / bi.height, .5, 210); if (v > 0) pan([[-20, 880], [1100, 670], [1100, 1940], [-20, 1940]], '#3E6FA3', 1200 * (1 - v), hi, 1380 / hi.height, .5, 800); balloon(g, 'c-3', ['Jujur saja, Pak.'], 540, 200, 84, [640, 330], t, at('v08', 15));
}
// 8. thirty notes on the table, every one accounted for
function buktiScene(g, t) {
  const c = at('v10') - .15, BK = at('v10', 6), PK = at('v10', 12), PAS = at('v10', 16), UP = at('v11'), NO = at('v11', 4), KB = at('v12', 3), K3 = at('v12', 4), OK = at('v12', 7), oh = at('v13') - .15;
  if (t < c) { const s = shot(t, [[0, 700, 900, 1.3, 4, 0], [T.toBukti + .5, 800, 900, 1.6, -3, 2.4]]); dalam(g, s, t); lay(g, s, 1, () => trio(g, t, ['scratch', 1], 'neutral', [t > at('v09', 2) ? 'idea' : 'cheer', at('v09', 2)], { ja: t < at('v09', 2) ? 22 : 8 })); mejaMakan(g, s); balloon(g, 'b-1', ['Nggak ada yang', 'hilang, Bud.'], 520, 370, 84, [620, 590], t, at('v09', 2), c); return; }
  if (t > oh) { const s = shot(t, [[oh, 540, 800, 1, 0, 0], [oh + .1, 540, 900, 1.12, 0, 1.6]]); dalam(g, s, t); lay(g, s, 1, () => { host(g, 'confused', 540, 1300, 740, t); kid(g, 'ani_wow', 865, 1300, 570, t, oh + .3, 1.3); }); mejaMakan(g, s); balloon(g, 'b-o', ['Oooh, paham!'], 345, 930, 84, [250, 1240], t, at('v13', 1)); return; }
  const X = i => 62 + i * 101, Y = r => 545 + r * 185, s = shot(t, [[c, 300, 700, 1.35, -7, 0], [c + .1, 540, 800, 1.02, 0, 1.6], [BK - .1, 430, 740, 1.25, -3, .5], [PK - .15, 740, 790, 1.35, 3, .4], [PAS - .1, 540, 800, 1, 0, .25], [UP, 740, 790, 1.33, -3, .8], [NO - .1, 540, 780, 1.04, 0, .3], [K3 - .2, 700, 760, 1.22, 3, .5], [OK - .1, 540, 800, 1, 0, .25]]);
  taplak(g, s, '#2F6B5E', '#3E8474'); lay(g, s, 1, () => { for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) { const n = r * 9 + i, t0 = i < 9 ? c + .1 + n * .035 : K3 + r * .22, u = clamp((t - t0) / .22, 0, 1); if (u <= 0) continue; const bk = i < 9 && n < 25, tc = i < 9 ? bk ? BK + n * .035 : PK + (n - 25) * .2 : t0, on = t > tc, pk = i < 9 && !bk; g.save(); g.translate(X(i) + (i === 9 ? 14 : 0), lerp(-300, Y(r), EASE.o(u)) - 24 * pulse(t, tc, .25) - (pk && t > UP && t < NO ? 14 * Math.abs(Math.sin(t * 7)) : 0)); g.rotate((hash(n + 3 * i) - .5) * .09 + (1 - u)); g.shadowColor = 'rgba(10,30,20,.45)'; g.shadowBlur = 10; g.shadowOffsetY = 7; g.fillStyle = !on ? '#D3D183' : i === 9 ? '#59B26B' : bk ? '#B9805A' : '#F08A2C'; g.beginPath(); g.roundRect(-45, -78, 90, 156, 12); g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); g.textAlign = 'center'; g.font = '34px Lilita'; g.fillStyle = on ? CREAM : '#5F5D20'; g.fillText('1.000', 0, -36); if (on && bk) { g.fillStyle = '#8A5A3C'; g.lineWidth = 4; g.beginPath(); g.arc(0, 22, 27, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(-9, 12, 6, 0, 7); g.fill(); } else { g.font = '66px Lilita'; g.fillText(!on ? 'Rp' : pk ? 'P' : '+', 0, 44); } g.restore(); } });
  const leg = (i, col, a, b, t0) => { const k = popIn(t, t0, .2); if (k <= 0) return; const x = [200, 540, 880][i]; g.save(); g.translate(x, 1175); g.scale(k, k); g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.roundRect(-160, -72, 320, 144, 24); g.fill(); g.stroke(); rich(g, 'g-' + i, [[a, CREAM]], 0, -12, 48); rich(g, 'h-' + i, [[b, CREAM]], 0, 50, 62); g.restore(); };
  leg(0, '#9A6340', 'Bakso', '25.000', BK + .6); leg(1, '#D9731C', 'Parkir', '2.000', PK + .4); leg(2, GRN, 'Kembalian', '3.000', K3 + .5);
  if (t < PAS) popRich(g, 'b-27', [['27.000', YEL], [' isinya apa?', CREAM]], 540, 330, 104, t, c + .3); else if (t < UP - .1) stampel(g, 'b-p', '27.000 PAS!', 540, 310, 124, t, PAS); else if (t < NO - .05) popRich(g, 'b-t', [['Parkir ', '#FFB067'], ['sudah di dalam', CREAM]], 540, 330, 96, t, UP + .1); else if (t < KB - .1) { popRich(g, 'b-x', [['27.000 + 2.000', CREAM]], 540, 335, 116, t, NO); const u = clamp((t - at('v11', 5)) / .22, 0, 1); if (u > 0) { g.lineCap = 'round'; for (const [w, col] of [[34, C.ink], [20, '#FF5A4A']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(560, 365); g.lineTo(560 + 400 * u, 365 - 125 * u); g.stroke(); } } } else if (t < OK) popRich(g, 'b-k', [['27.000 + ', CREAM], ['3.000', '#8FE3A0']], 540, 335, 116, t, KB); else { stampel(g, 'b-30', '= 30.000', 540, 310, 136, t, OK); flecks(g, t, OK, [540, 420], [YEL, RED, COLB, CREAM], 44, 1.8); }
}
// 9. still down there
function kolongScene(g, t) {
  const k = at('v14'), l = at('v14', 1), s = shot(t, [[0, 540, 830, 1.05, -3, 0], [T.toKolong + .5, 480, 900, 1.3, 2, 1.8], [k - .05, 540, 820, 1.02, 0, .15], [l - .05, 600, 760, 1.35, -4, .2]]), hit = t > k; if (hit) s.y += 14 * Math.exp(-(t - k) * 7) * Math.sin((t - k) * 50);
  kolongMeja(g, s, t, () => { if (hit) { rays(g, 700, 720, t * 3, '#FFE28A', .4); kid(g, 'budi_cheer', 540, 1250, 720, t, k, 0, { jump: 16 }); koin(g, 750, 640, 105, t); } else { const x = 500 + Math.sin(t * 1.8) * 130; g.save(); g.translate(x, 1240 - Math.abs(Math.sin(t * 5)) * 16); g.rotate(1.2 + Math.sin(t * 5) * .05); const im = SPR.k_budi_think, q = 640 / im.height; g.scale(q, q); g.drawImage(im, -im.width * .8, -im.height * .55); g.restore(); } }); if (!hit) gelap(g, .7);
  if (hit && t < l) popRich(g, 'o-1', [['KETEMU!', YEL]], 540, 330, 150, t, k); else if (hit) popRich(g, 'o-2', [['Rp500', YEL], ['…', CREAM]], 540, 330, 170, t, l); 
}
// 10. follow
function followScene(g, t) {
  const s = shot(t, [[0, 540, 800, 1.5, -3, 0], [T.toFollow + .5, 540, 800, 1, 0, .8]]); warung(g, s, t, .15); lay(g, s, .85, () => gerobak(g, 540, 1170, .95, t)); const done = t > T.tap; lay(g, s, 1, () => { host(g, done ? 'thumbs' : 'wave', 540, FLOOR + 30, 540, t); kid(g, 'budi_' + (done ? 'cheer' : 'idea'), lerp(-200, 215, EASE.o(clamp((t - T.toFollow - .9) / .6, 0, 1))), FLOOR + 40, 430, t, done ? T.tap : T.btn, 0, { jump: done ? 20 : 5 }); kid(g, 'ani_' + (done ? 'cheer' : 'wave'), lerp(1300, 865, EASE.o(clamp((t - T.toFollow - 1.1) / .6, 0, 1))), FLOOR + 40, 430, t, done ? T.tap : T.btn + .2, 1.3, { jump: done ? 20 : 5 }); });
  popRich(g, 'f-1', [['Besok, ', CREAM], ['Budi', '#9CCBF0'], [' janji', CREAM]], 540, 290, 104, t, T.toFollow + .7); popRich(g, 'f-2', [['traktir SEKELAS!', YEL]], 540, 410, 116, t, T.toFollow + .85);
  const k = popIn(t, T.btn, .25) * (1 + .04 * Math.sin((t - T.btn) * 6)); if (k > 0) { g.save(); g.translate(540, 535); g.scale(k * (1 - .1 * pulse(t, T.tap - .1, .3)), k); g.fillStyle = done ? GRN : '#2F7DE1'; g.beginPath(); g.roundRect(-270, -62, 540, 124, 34); g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); rich(g, 'f-b', [[done ? 'Diikuti!' : '+ Follow', CREAM]], 0, 27, 78); g.restore(); if (done) flecks(g, t, T.tap, [540, 535], [YEL, RED, COLB, CREAM], 34, 1.6); }
}
const DRAW = { siapa: siapaScene, bayar: bayarScene, kembali: kembaliScene, parkir: parkirScene, hitung: hitungScene, panik: panikScene, cari: cariScene, bukti: buktiScene, kolong: kolongScene, follow: followScene };
const TRANS = { bayar: ['zoom', .45], kembali: ['drop', .55], parkir: ['whip', .42], hitung: ['iris', .8], panik: ['zoom', .2], cari: ['whipL', .4], bukti: ['tear', .6], kolong: ['drop', .5], follow: ['iris', .8] };   // no two neighbours change alike
function renderFilm(t) {
  TXT = []; const g = MAIN, i = sceneAt(t), [ty, D] = TRANS[SC[i][0]] || ['', 1], u = i ? clamp((t - SC[i][1]) / D, 0, 1) : 1; let sx = 0, sy = 0; for (const [a, m] of [[at('v02', 12), 9], [at('v03', 3), 8], [at('v06', 5), 13], [at('v07', 3), 9], [at('v10', 16), 9], [at('v12', 7), 10], [at('v14'), 14]]) { const q = shake(t, a, m); sx += q[0]; sy += q[1]; }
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
  const q = at('v01', 3) - .1; E(.1, 'boom'); for (const d of [.1, .85, 1.6]) E(q + d, 'slapS'); p('v02', 0, 'pop'); p('v02', 1, 'pop'); p('v02', 3, 'pop'); for (let i = 0; i < 3; i++) { E(at('v02', 5) + i * .12, 'slapS'); E(at('v02', 8) + i * .32 + .05, 'slap'); } p('v02', 12, 'stamp');
  for (let i = 0; i < 6; i++) E(lerp(T.toKembali + .4, at('v03', 3) - .2, i / 6), 'page'); p('v03', 3, 'stamp'); for (let i = 0; i < 5; i++) E(at('v03', 7) + .25 + i * .12, 'slapS'); E(at('v03', 7) + .6, 'chime', { m: 0 }); for (let i = 0; i < 3; i++) E(at('v04', 1) + .38 + i * .16, 'coin', { pan: (i - 1) * .5 });
  p('v04', 4, 'pop'); E(at('v04', 6) + .5, 'whistle'); E(at('v04', 6) + .6, 'coin'); p('v05', 1, 'pop'); for (const [a, b, d] of [['v05', 8, 0], ['v05', 8, .25], ['v05', 10, 0], ['v05', 10, .3], ['v05', 12, -.12], ['v06', 0, 0], ['v06', 2, 0], ['v06', 2, .22], ['v06', 5, -.12]]) { E(at(a, b) + d, 'pop'); E(at(a, b) + d, 'note', { m: 79 }); } E(at('v05', 12), 'chime', { m: 0 }); p('v06', 5, 'wrong');
  p('v07', 0, 'boom'); p('v07', 3, 'stamp'); E(at('v07', 3) + .35, 'stamp'); E(at('v07', 6), 'wrong'); for (let i = 0; i < 5; i++) E(at('v08') + i * .22, 'hop', { pan: i % 2 ? .5 : -.5 }); p('v08', 4, 'stamp'); p('v08', 8, 'stamp'); E(at('v08', 10), 'swish', { d: .3 }); E(at('v08', 12), 'boom'); p('v08', 15, 'pop');
  p('v09', 2, 'pop'); for (let i = 0; i < 9; i++) E(at('v10') + i * .105, 'page'); for (let i = 0; i < 9; i++) E(at('v10', 6) + i * .1, 'note', { m: 60 + [0, 2, 4, 5, 7, 9, 11, 12, 14][i] }); p('v10', 12, 'coin'); E(at('v10', 12) + .2, 'coin'); p('v10', 16, 'stamp'); E(at('v10', 16) + .05, 'chime', { m: 1 });
  p('v11', 4, 'pop'); p('v11', 5, 'wrong'); for (let i = 0; i < 3; i++) E(at('v12', 4) + .1 + i * .22, 'coin'); p('v12', 7, 'stamp'); E(at('v12', 7) + .05, 'chime', { m: 1 }); p('v13', 1, 'pop'); p('v14', 0, 'boom'); E(at('v14') + .1, 'chime', { m: 1 }); p('v14', 1, 'coin'); E(at('v14', 1) + .5, 'wrong'); E(T.btn, 'pop'); E(T.tap, 'coin'); E(T.tap + .05, 'chime', { m: 0 });
  return ev.sort((a, b) => a.t - b.t);
}
async function boot() {
  await Promise.all([document.fonts.load('92px Lilita', 'TRIK 0123456789 ×≈…?!+'), document.fonts.load('40px Fell', 'Angka'), document.fonts.load('62px OldStdB', '0123456789'), document.fonts.load('62px OldStd', '0123456789'), document.fonts.load('italic 96px OldStdIt', '35'), document.fonts.load('52px FellSC', 'A')]);
  { const pc = canvas(1024, 1024); pc.getContext('2d').drawImage(makePaper(1024, 1024, 11), 0, 0); PAT.paper = MAIN.createPattern(pc, 'repeat'); }
  try { ALIGN = await fetch('vo/el/align.json').then(r => { if (!r.ok) throw 0; return r.json(); }); ALIGN.real = true; } catch (e) { ALIGN = draftAlign(); }
  wordTimes(); buildTimes(); buildCam(); window.EV = buildEvents(); window.TIMES = T; window.WORDS = WT;
  const load = async (key, src) => { const im = new Image(); im.src = src; await im.decode(); SPR[key] = im; }, P = ['idle', 'scratch', 'think', 'idea', 'wow', 'cheer', 'sad', 'wave', 'give'];
  await Promise.all([...[0, 1, 2, 3, 4, 5].map(i => load('a' + i, `sprites/hw_${i}.png`)), ...Array.from({ length: 30 }, (_, i) => load('b' + (i + 1), `sprites30/p${String(i + 1).padStart(2, '0')}.png`)), ...['ani', 'budi'].flatMap(w => P.map(p => load(`k_${w}_${p}`, `kids-sticker/${w}_${p}.png`)))]);

  PAT.board = bakeCard({ path: rectPath(1000, 900), bw: 1000, bh: 900, col: '#FBF8F0', seed: 61, dashed: false, rim: 9, print: g => { g.strokeStyle = 'rgba(95,147,166,.35)'; g.lineWidth = 2; for (let y = -330; y < 440; y += 64) { g.beginPath(); g.moveTo(-480, y); g.lineTo(480, y); g.stroke(); } } });
  window.render = t => renderFilm(t); window.READY = true;
}
boot();
window.__MOVING = t => { const i = sceneAt(t); return i > 0 && t < SC[i][1] + WALK + .4; };
window.TEXTS = t => { renderFilm(t); return TXT.filter(x => x.x1 > 0 && x.x0 < W && x.y1 > 0 && x.y0 < H).map(e => ({ id: e.id, text: e.text, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1 })); };
