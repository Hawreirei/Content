// HAWREIREI — cerita "Budi janji traktir (kalender 2027)". 9:16, paper world, Ani and Budi (hawreirei-style/kids-sticker). Naskah: naskah.md.
// Every month page is computed from the real 2027 calendar: 4/4, 6/6, 8/8, 10/10 and 12/12 are Sundays; 17 August is a Tuesday, 25 December a Saturday; February has 28 days.
// Timing: at('v03', 3) = the moment word 3 of line v03 starts, from vo/el/align.json when the voice exists, otherwise from a slow draft pace.
let VO_OFF = 0.3, ALIGN = null, CAPS = [], DUR = 0, T = {};
const LINES = {
  v01: 'Ani bilang, dia hafal kalender dua ribu dua puluh tujuh. Semuanya!',
  v02: 'Budi nggak percaya. Masa sih? Coba, tujuh belas Agustus!',
  v03: 'Ani merem sebentar... Selasa.',
  v04: 'Budi buru-buru buka kalender. Benar, Selasa!',
  v05: 'Ah, kebetulan! Kalau dua puluh lima Desember? Sabtu. Benar lagi!',
  v06: 'Budi mulai curiga. Kamu nyontek, ya?',
  v07: 'Ani ketawa. Aku cuma hafal lima tanggal, kok.',
  v08: 'Empat bulan empat. Enam bulan enam. Delapan bulan delapan. Sepuluh bulan sepuluh. Dua belas bulan dua belas. Di dua ribu dua puluh tujuh, semuanya hari Minggu!',
  v09: 'Jadi, tujuh belas Agustus? Mulai dari delapan Agustus, Minggu. Tambah tujuh, tanggal lima belas, Minggu lagi. Maju dua hari... Selasa!',
  v10: 'Budi kagum. Oke, kamu menang. Aku traktir bakso satu kelas!',
  v11: 'Asyik! Kapan?',
  v12: 'Tanggal tiga puluh Februari.',
  v13: 'Ani merem lagi. Menghitung... menghitung... kok nggak ketemu?',
  v14: 'Ani baru sadar. Februari cuma sampai dua puluh delapan.',
  v15: 'Budi... sudah kabur.',
  v16: 'Follow, besok ada cerita Budi lagi!',
};
const SAY = {   // caption parts: [text, first word]
  v01: [['Ani bilang, dia hafal kalender 2027.', 0], ['Semuanya!', 10]],
  v02: [['Budi nggak percaya.', 0], ['“Masa sih?', 3], ['Coba, 17 Agustus!”', 5]],
  v03: [['Ani merem sebentar…', 0], ['“Selasa.”', 3]],
  v04: [['Budi buru-buru buka kalender.', 0], ['Benar, Selasa!', 4]],
  v05: [['“Ah, kebetulan!', 0], ['Kalau 25 Desember?”', 2], ['“Sabtu.”', 7], ['Benar lagi!', 8]],
  v06: [['Budi mulai curiga.', 0], ['“Kamu nyontek, ya?”', 3]],
  v07: [['Ani ketawa.', 0], ['“Aku cuma hafal 5 tanggal, kok.”', 2]],
  v08: [['4 bulan 4.', 0], ['6 bulan 6.', 3], ['8 bulan 8.', 6], ['10 bulan 10.', 9], ['12 bulan 12.', 12], ['Di 2027, semuanya hari Minggu!', 17]],
  v09: [['Jadi, 17 Agustus?', 0], ['Mulai dari 8 Agustus, Minggu.', 4], ['Tambah 7, tanggal 15, Minggu lagi.', 9], ['Maju 2 hari…', 16], ['Selasa!', 19]],
  v10: [['Budi kagum.', 0], ['“Oke, kamu menang.', 2], ['Aku traktir bakso satu kelas!”', 5]],
  v11: [['“Asyik! Kapan?”', 0]],
  v12: [['“Tanggal 30 Februari.”', 0]],
  v13: [['Ani merem lagi.', 0], ['Menghitung… menghitung…', 3], ['kok nggak ketemu?', 5]],
  v14: [['Ani baru sadar.', 0], ['Februari cuma sampai 28.', 3]],
  v15: [['Budi…', 0], ['sudah kabur.', 1]],
  v16: [['Follow, besok ada cerita Budi lagi!', 0]],
};
const syl = w => /k-pop/i.test(w) ? 2 : Math.max(1, (w.toLowerCase().match(/[aiueo]/g) || []).length - (/(ai|au|oi)$/.test(w.toLowerCase().replace(/[^a-z]/g, '')) ? 1 : 0));
const wordsOf = id => LINES[id].split(/\s+/);
function draftAlign() {   // an unhurried storyteller: 6 syllables a second, long breaths before each turn
  const RATE = 6, GAP = { v01: .3, v02: .5, v03: .7, v04: .5, v05: .8, v06: .4, v07: .8, v08: 1, v09: 1, v10: .2, v11: .6, v12: 1.3, v13: 1.1, v14: 1, v15: 1.6 }, out = []; let t = 0;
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
  T = { pull0: -1, toCek: at('v04') - .75, toCuriga: at('v06') - .75, toLima: at('v08') - .95, lima: [0, 3, 6, 9, 12].map(k => at('v08', k)), minggu: at('v08', 25), toCara: at('v09') - .8, toJanji: at('v10') - .75, toHitung: at('v13') - .8, toKabur: at('v15') - .85, toFollow: at('v16') - .8, btn: at('v16') + .1, tap: e('v16') + .5 };
  DUR = Math.ceil((e('v16') + 2.6) * 24) / 24; window.DUR = DUR;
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
function buildCam() { SC = [['klaim', -9], ['cek', T.toCek], ['curiga', T.toCuriga], ['lima', T.toLima], ['cara', T.toCara], ['janji', T.toJanji], ['hitung', T.toHitung], ['kabur', T.toKabur], ['follow', T.toFollow]]; }
const GAPX = 1180, WALK = .85;
function sceneAt(t) { let i = SC.length - 1; while (i > 0 && t < SC[i][1]) i--; return i; }
function camAt(t) {
  const i = sceneAt(t), t0 = SC[i][1], u = i ? EASE.io(clamp((t - t0) / WALK, 0, 1)) : 1, end = i + 1 < SC.length ? SC[i + 1][1] : DUR;
  const zi = j => 1 + .045 * clamp((Math.min(t, j + 1 < SC.length ? SC[j + 1][1] : DUR) - Math.max(0, SC[j][1])) / Math.max(1, (j + 1 < SC.length ? SC[j + 1][1] : DUR) - Math.max(0, SC[j][1])), 0, 1);   // a slow push-in while a scene plays
  let sx = 0, sy = 0, sr = 0; for (const [a, m] of [[at('v04', 4), 7], [at('v05', 8), 8], [T.minggu, 8], [at('v10', 8), 7], [at('v14', 3), 8]]) { const s = shake(t, a, m); sx += s[0]; sy += s[1]; sr += s[2]; }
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
const BULAN = ['', 'JANUARI', 'FEBRUARI', 'MARET', 'APRIL', 'MEI', 'JUNI', 'JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DESEMBER'];
const dow = (m, d) => new Date(Date.UTC(2027, m - 1, d)).getUTCDay(), panjang = m => new Date(Date.UTC(2027, m, 0)).getUTCDate();   // Sunday = 0, taken from the real calendar
const CW = 122, CH = 92, cell = (m, d) => { const k = dow(m, 1) + d - 1; return [(k % 7 - 3) * CW, -108 + Math.floor(k / 7) * CH]; };
function monthPage(g, m, o = {}) {   // one leaf of the 2027 calendar, centre at 0,0: 900 × 680
  g.save(); g.shadowColor = 'rgba(30,18,6,.4)'; g.shadowBlur = 18; g.shadowOffsetX = 8; g.shadowOffsetY = 13; g.fillStyle = '#FFFDF6'; g.beginPath(); g.roundRect(-450, -340, 900, 680, 26); g.fill(); g.shadowColor = 'transparent';
  g.save(); g.clip(); g.fillStyle = RED; g.fillRect(-450, -340, 900, 118); g.restore();
  if (o.col !== undefined) { g.fillStyle = 'rgba(242,182,50,.42)'; g.beginPath(); g.roundRect((o.col - 3) * CW - 58, -216, 116, 546, 18); g.fill(); }
  g.lineWidth = 7; g.strokeStyle = C.ink; g.beginPath(); g.roundRect(-450, -340, 900, 680, 26); g.stroke(); g.fillStyle = C.ink; for (const x of [-260, 260]) { g.beginPath(); g.roundRect(x - 10, -368, 20, 56, 10); g.fill(); }
  g.textAlign = 'center'; g.fillStyle = CREAM; g.font = '76px Lilita'; g.fillText(BULAN[m] + ' 2027', 0, -254); noteText(g, 'bulan', BULAN[m] + ' 2027', -300, -320, 300, -245);
  g.font = '38px Lilita'; ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'].forEach((s, i) => { g.fillStyle = i ? C.ink : RED; g.fillText(s, (i - 3) * CW, -174); }); g.fillStyle = 'rgba(43,34,25,.25)'; g.fillRect(-420, -158, 840, 4);
  for (const [d, c, k] of o.circ || []) if (k > 0) { const [x, y] = cell(m, d); g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = c; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); g.restore(); }
  g.font = '58px Lilita'; for (let d = 1; d <= panjang(m); d++) { const [x, y] = cell(m, d), on = (o.circ || []).some(q => q[0] === d && q[2] > .5); g.save(); if (o.dim && !on) g.globalAlpha *= 1 - .78 * o.dim; g.fillStyle = on ? CREAM : dow(m, d) ? C.ink : RED; g.fillText(d, x, y + 20); g.restore(); }
  if (o.ghost > 0) for (const d of [29, 30]) { const [x, y] = cell(m, d); g.save(); g.translate(x, y); g.scale(o.ghost, o.ghost); g.setLineDash([10, 8]); g.lineWidth = 5; g.strokeStyle = RED; g.beginPath(); g.roundRect(-52, -40, 104, 80, 14); g.stroke(); g.setLineDash([]); g.font = '46px Lilita'; g.fillStyle = 'rgba(200,70,58,.75)'; g.fillText(d + '?', 0, 16); g.restore(); }
  g.restore();
}
function yearPoster(g, x, y, k) {   // the whole year, small: what Ani claims to know
  g.save(); g.translate(x, y); g.scale(k, k); g.shadowColor = 'rgba(30,18,6,.4)'; g.shadowBlur = 14; g.shadowOffsetX = 6; g.shadowOffsetY = 10; g.fillStyle = '#FFFDF6'; g.beginPath(); g.roundRect(-205, -290, 410, 580, 20); g.fill(); g.shadowColor = 'transparent'; g.save(); g.clip(); g.fillStyle = RED; g.fillRect(-205, -290, 410, 104); g.restore(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke();
  g.textAlign = 'center'; g.fillStyle = CREAM; g.font = '92px Lilita'; g.fillText('2027', 0, -206); noteText(g, 'th', '2027', -110, -285, 110, -195);
  for (let m = 1; m <= 12; m++) { const cx = -132 + (m - 1) % 3 * 132, cy = -150 + Math.floor((m - 1) / 3) * 110; g.font = '20px Lilita'; g.fillStyle = PEN; g.fillText(BULAN[m].slice(0, 3), cx, cy); g.font = '10px Lilita'; for (let d = 1; d <= panjang(m); d++) { const q = dow(m, 1) + d - 1; g.fillStyle = q % 7 ? C.ink : RED; g.fillText(d, cx + (q % 7 - 3) * 16, cy + 17 + Math.floor(q / 7) * 13); } }
  g.restore();
}
function cloud(g, x, y, k, tail) { g.save(); g.fillStyle = '#FFFDF6'; g.strokeStyle = C.ink; g.lineWidth = 7; for (const [a, b, r] of tail) { g.beginPath(); g.arc(a, b, r * k, 0, 7); g.fill(); g.stroke(); } g.translate(x, y); g.scale(k, k); const p = new Path2D(); for (const [a, b, r] of [[-230, 10, 90], [-130, -60, 110], [20, -80, 125], [165, -50, 110], [245, 25, 90], [120, 75, 100], [-60, 85, 105], [-180, 70, 80]]) { p.moveTo(a + r, b); p.arc(a, b, r, 0, 7); } g.lineWidth = 14; g.stroke(p); g.fill(p); g.restore(); }
function bowl(g, x, y, k, t, ph = 0) {   // bakso
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 10; for (const q of [-45, 0, 45]) { g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(q + Math.sin(i * .7 + t * 4 + ph + q) * 9, -95 - i * 8); g.stroke(); }
  g.strokeStyle = C.ink; g.lineWidth = 6; g.fillStyle = '#E9B96A'; g.beginPath(); g.ellipse(0, -40, 128, 34, 0, 0, 7); g.fill(); g.stroke(); for (const [a, b, r] of [[-62, -52, 30], [8, -62, 36], [70, -50, 29]]) { g.fillStyle = '#A9795A'; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(a - r * .3, b - r * .35, r * .22, 0, 7); g.fill(); } g.fillStyle = '#5E9A5A'; for (const [a, b] of [[-22, -34], [40, -28], [-84, -34], [88, -30]]) g.fillRect(a, b, 18, 8);
  const p = new Path2D(); p.moveTo(-132, -38); p.bezierCurveTo(-122, 50, -70, 78, -52, 80); p.lineTo(52, 80); p.bezierCurveTo(70, 78, 122, 50, 132, -38); p.bezierCurveTo(90, 4, -90, 4, -132, -38); g.fillStyle = '#FBF3DF'; g.fill(p); g.stroke(p); g.fillStyle = COLB; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-70 + i * 35, 34, 10, 0, 7); g.fill(); } g.restore();
}
const dua = (g, t, b, a, h = 500, o = {}) => { kid(g, 'budi_' + b[0], 205, FLOOR, h, t, b[1], 0, o.b); kid(g, 'ani_' + a[0], 875, FLOOR, h, t, a[1], 1.3, o.a); nameTag(g, 'b', 'Budi', 205, FLOOR + 24, COLB); nameTag(g, 'a', 'Ani', 875, FLOOR + 24, COLA); };
const stampel = (g, id, s, x, y, size, t, t0, col = GRN) => { const u = t - t0; if (u < 0) return; const w = clamp(u / .16, 0, 1), k = 1 + .7 * (1 - w); g.save(); g.globalAlpha *= clamp(w * 2, 0, 1); g.translate(x, y); g.rotate(-5 * D2R); g.scale(k, k); g.font = `${size}px Lilita`; const ww = g.measureText(s).width + size * .8; g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.roundRect(-ww / 2, -size * .72, ww, size * 1.44, size * .32); g.fill(); g.stroke(); rich(g, id, [[s, CREAM]], 0, size * .36, size); g.restore(); };
// 1. the claim, the first question
function klaimScene(g, t) {
  room(g, '#F1E6CB', '#EDE0C0', '#D9B98A'); const q = at('v02', 6), j = at('v03', 3);
  if (t < q - .1) rich(g, 'k-t', [['Hafal ', C.ink], ['SEMUA?', RED]], 540, 305, 132); else if (t < j) popRich(g, 'k-q', [['17 Agustus', RED], ['?', C.ink]], 540, 305, 132, t, q); else stampel(g, 'k-j', 'SELASA', 540, 262, 132, t, j);
  yearPoster(g, 540, 730, 1 + .05 * pulse(t, at('v01', 4), .8));
  const b = pose(t, [['scratch', 0], ['cheer', at('v02') + .1], ['idea', q], ['idle', at('v03')], ['wow', j + .3]]), a = pose(t, [['idea', 0], ['cheer', at('v01', 10)], ['idle', at('v02')], ['merem', at('v03', 1)], ['idea', j]]);
  dua(g, t, b, a, 480); balloon(g, 'k-1', ['Semuanya!'], 850, 660, 56, [850, 765], t, at('v01', 10), at('v02', 3)); balloon(g, 'k-2', ['Masa sih?'], 200, 660, 56, [215, 765], t, at('v02', 3), at('v03'));
  if (t > at('v03', 1) && t < j) for (let i = 0; i < 3; i++) { const k = popIn(t, at('v03', 1) + i * .22, .2); g.fillStyle = C.ink; g.beginPath(); g.arc(815 + i * 42, 690 - 8 * Math.max(0, Math.sin(t * 6 - i)), 13 * k, 0, 7); g.fill(); }
}
// 2. Budi checks the real calendar, twice
function cekScene(g, t) {
  room(g, '#CFE0D2', '#C6D9CA', '#C79C69'); const k1 = at('v04', 5), f = at('v05', 2), q = at('v05', 3), j = at('v05', 7), ok = at('v05', 8), fl = clamp((t - f) / .45, 0, 1), page = (m, o) => { g.save(); g.translate(540, 625); monthPage(g, m, o); g.restore(); };
  page(12, { circ: [[25, t > ok ? GRN : PEN, popIn(t, q + .4, .2)]], ...(t > ok ? { col: 6 } : {}) });
  if (fl < 1) { g.save(); g.translate(540 - 1150 * EASE.i(fl), -160 * EASE.i(fl)); g.rotate(-.5 * EASE.i(fl)); g.translate(-540, 0); page(8, { circ: [[17, GRN, popIn(t, k1 - .5, .2)]], ...(t > k1 - .1 ? { col: 2 } : {}) }); g.restore(); }
  if (t < f) stampel(g, 'c-1', 'BENAR!', 800, 960, 88, t, at('v04', 4)); stampel(g, 'c-2', 'BENAR LAGI!', 540, 985, 88, t, ok);
  const b = pose(t, [['scratch', 1], ['wow', at('v04', 4)], ['idea', at('v05')], ['think', q + .4], ['wow', ok]]), a = pose(t, [['idle', 1], ['cheer', k1], ['merem', q + .4], ['idea', j]]);
  kid(g, 'budi_' + b[0], 170, 1335, 330, t, b[1]); kid(g, 'ani_' + a[0], 910, 1335, 330, t, a[1], 1.3);
  balloon(g, 'c-b', ['Ah, kebetulan!'], 410, 1080, 48, [255, 1125], t, at('v05'), f); balloon(g, 'c-a', ['Sabtu.'], 700, 1130, 60, [835, 1125], t, j, ok);
}
// 3. suspicion
function curigaScene(g, t) {
  room(g, '#E9DDC0', '#E4D5B3', '#C99F6C'); const n = at('v06', 3), k = at('v07'), five = at('v07', 5);
  const b = pose(t, [['think', 1], ['scratch', n], ['idle', k], ['wow', five]]), a = pose(t, [['idle', 1], ['cheer', k], ['idea', at('v07', 2)]]);
  dua(g, t, b, a, 640, { a: { jump: t > k && t < at('v07', 2) ? 16 : 0 } }); balloon(g, 'u-1', ['Kamu nyontek, ya?'], 440, 470, 68, [265, 610], t, n, k);
  if (t > five - .1) { popRich(g, 'u-5', [['cuma ', C.ink], ['5', RED], [' tanggal', C.ink]], 540, 440, 124, t, five); }
}
// 4. the five dates
function limaScene(g, t) {
  room(g, '#F1E6CB', '#EDE0C0', '#D9B98A'); card(g, PAT.board, 540, 640, .4, t, T.toLima + .3); const S = T.lima, m = T.minggu;
  onCard(g, 540, 640, .4, t, T.toLima + .3, () => { pill(g, 't-p', 'HAFALKAN 5 TANGGAL INI', 0, -378, 50, RED);
    [4, 6, 8, 10, 12].forEach((n, i) => { const y = -250 + i * 138, on = t > S[i], sun = t > m + i * .09; g.fillStyle = on ? sun ? '#F9D9D2' : '#F8E7B4' : '#EFE8D6'; g.beginPath(); g.roundRect(-440, y - 58, 880, 116, 24); g.fill(); g.lineWidth = 5; g.strokeStyle = on ? C.ink : 'rgba(43,34,25,.35)'; g.stroke(); if (!on) return;
      popRich(g, 'l-a' + i, [[`${n}`, RED], [' / ', C.ink], [`${n}`, RED]], -305, y + (n > 9 ? 26 : 30), n > 9 ? 70 : 90, t, S[i]); popRich(g, 'l-b' + i, [[`${n} ${BULAN[n][0] + BULAN[n].slice(1).toLowerCase()}`, C.ink]], 0, y + 20, 54, t, S[i] + .12);
      const q = popIn(t, m + i * .09, .2); if (q > 0) { g.save(); g.translate(300, y); g.scale(q, q); g.fillStyle = RED; g.beginPath(); g.roundRect(-118, -38, 236, 76, 38); g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); rich(g, 'l-m' + i, [['MINGGU', CREAM]], 0, 18, 52); g.restore(); } }); });
  const a = pose(t, [['idea', 1], ['cheer', m]]), b = pose(t, [['think', 1], ['wow', m]]); kid(g, 'ani_' + a[0], 960, 1335, 270, t, a[1], 1.3); kid(g, 'budi_' + b[0], 120, 1335, 270, t, b[1]);
}
// 5. from 8 August to the 17th
function caraScene(g, t) {
  room(g, '#CFE0D2', '#C6D9CA', '#C79C69'); const a8 = at('v09', 6), m8 = at('v09', 8), p7 = at('v09', 9), a15 = at('v09', 12), p2 = at('v09', 16), end = at('v09', 19), P = d => { const [x, y] = cell(8, d); return [540 + x, 625 + y]; };
  g.save(); g.translate(540, 625); monthPage(g, 8, { circ: [[8, RED, popIn(t, a8, .2)], [15, RED, popIn(t, a15, .2)], [16, YEL, popIn(t, p2 + .45, .2)], [17, GRN, popIn(t, end - .1, .25)]], dim: clamp((t - p7) / .3, 0, 1), ...(t > end - .1 ? { col: 2 } : t > m8 ? { col: 0 } : {}) }); g.restore();
  const lompat = (d0, d1, t0, dt, lab, dx, dy) => { const u = EASE.io(clamp((t - t0) / dt, 0, 1)); if (u <= 0) return; const [x0, y0] = P(d0), [x1, y1] = P(d1); popRich(g, 'c-' + lab, [[lab, RED]], (x0 + x1) / 2 + dx, (y0 + y1) / 2 + dy, 66, t, t0); };
  if (t < p2) lompat(8, 15, p7, .5, '+7', 112, 24); lompat(15, 17, p2, .6, '+2', 0, 104);
  if (t < p7 || t > end) popRich(g, 'c-q', [['17 Agustus', RED], [t > end ? ' = Selasa!' : ' = ?', t > end ? GRN : C.ink]], 540, 1078, t > end ? 82 : 92, t, t > end ? end : at('v09', 1));
  else popRich(g, 'c-r', [[t > p2 ? '15 → 16 → 17' : '8 + 7 = 15', C.ink]], 540, 1075, 88, t, t > p2 ? p2 : p7);
  const a = pose(t, [['idea', 1], ['cheer', end]]), b = pose(t, [['think', 1], ['wow', end]]); kid(g, 'budi_' + b[0], 140, 1335, 260, t, b[1]); kid(g, 'ani_' + a[0], 940, 1335, 260, t, a[1], 1.3);
}
// 6. the promise
function janjiScene(g, t) {
  room(g, '#F1E6CB', '#EDE0C0', '#D9B98A'); const w = at('v10', 2), tr = at('v10', 5), bk = at('v10', 7), kl = at('v10', 8), asy = at('v11'), kap = at('v11', 1), feb = at('v12', 1);
  if (t < tr) popRich(g, 'j-0', [['Ani ', COLA], ['menang!', GRN]], 540, 330, 128, t, w); else if (t < asy) popRich(g, 'j-1', [['Traktir ', C.ink], ['bakso!', RED]], 540, 330, 124, t, tr); else if (t > feb) { const [k] = [popIn(t, feb, .25)]; g.save(); g.translate(540, 330); g.scale(k * 1.25, k * 1.25); calendarLeaf(g, 'FEBRUARI', '30'); g.restore(); } else popRich(g, 'j-k', [['Kapan?', PEN]], 540, 345, 150, t, kap);
  const b = pose(t, [['wow', 1], ['idle', w], ['idea', tr], ['cheer', kl], ['idle', asy], ['give', feb]]), a = pose(t, [['idle', 1], ['cheer', kl], ['idea', kap], ['idle', feb]]);
  bowl(g, 540, 1160, 1.12 * popIn(t, bk, .25), t); [[430, 960], [650, 960], [540, 800]].forEach(([x, y], i) => bowl(g, x, y, .72 * popIn(t, kl + i * .16, .22), t, i));
  dua(g, t, b, a, 500, { b: { jump: t > kl && t < asy ? 14 : 0 }, a: { jump: t > asy && t < kap ? 20 : 0 } });
  balloon(g, 'j-b', ['Oke, kamu', 'menang!'], 300, 590, 58, [225, 745], t, w, tr); balloon(g, 'j-c', ['30 Februari.'], 285, 630, 62, [225, 745], t, feb); if (t > kl) flecks(g, t, kl, [540, 850], [YEL, RED, COLB, CREAM], 34, 1.6);
}
function calendarLeaf(g, top, n) { g.shadowColor = 'rgba(30,18,6,.35)'; g.shadowBlur = 12; g.shadowOffsetY = 8; g.fillStyle = '#FFFDF6'; g.beginPath(); g.roundRect(-140, -110, 280, 220, 20); g.fill(); g.shadowColor = 'transparent'; g.save(); g.clip(); g.fillStyle = RED; g.fillRect(-140, -110, 280, 68); g.restore(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); g.textAlign = 'center'; g.font = '48px Lilita'; g.fillStyle = CREAM; g.fillText(top, 0, -58); g.font = '138px Lilita'; g.fillStyle = C.ink; g.fillText(n, 0, 82); noteText(g, 'daun', top + ' ' + n, -135, -105, 135, 90); }
// 7. she counts, and counts
function hitungScene(g, t) {
  room(g, '#E9DDC0', '#E4D5B3', '#C99F6C'); const h = at('v13', 3), no = at('v13', 5), sad = at('v14', 2), fb = at('v14', 3), g28 = at('v14', 6), drop = EASE.o(clamp((t - fb + .45) / .5, 0, 1));
  const a = pose(t, [['think', 1], ['merem', at('v13', 1)], ['scratch', no], ['wow', sad]]); if (drop < 1) { g.save(); g.globalAlpha = 1 - drop; const k = popIn(t, at('v13', 1), .3); if (k > 0) { cloud(g, 600, 420, k, [[640, 690, 16], [685, 640, 26]]); g.save(); g.translate(600, 420); g.scale(k, k); rich(g, 'h-q', [['30 Februari', RED]], 0, -28, 74); rich(g, 'h-r', [['= hari ', C.ink], ['?', PEN]], 0, 62, 76); g.restore(); }
    if (t > h) for (let i = 0; i < 9; i++) { const q = t * .9 + i * .7, r = 1 - clamp((t - no) / .6, 0, 1); g.save(); g.globalAlpha *= .8 * r * clamp((t - h) / .4, 0, 1); g.translate(540 + Math.cos(q) * 430, 860 + Math.sin(q) * 150); g.font = '64px Lilita'; g.textAlign = 'center'; g.fillStyle = [RED, PEN, GRN][i % 3]; g.fillText([7, 14, 21, 28, '+2', '+3', 4, 6, '?'][i], 0, 0); g.restore(); } g.restore(); }
  const big = lerp(620, 400, drop); kid(g, 'ani_' + a[0], 540, lerp(FLOOR, 1335, drop), big, t, a[1], 1.3);
  if (drop > 0) { g.save(); g.translate(540, lerp(-500, 580, drop)); g.scale(.95, .95); monthPage(g, 2, { circ: [[28, GRN, popIn(t, g28, .25)]], ghost: popIn(t, g28 + .5, .25) }); g.restore(); }
}
// 8. gone
function kaburScene(g, t) {
  g.fillStyle = '#BFE0EA'; g.fillRect(-60, -200, 1200, 1500); g.fillStyle = '#FFFFFF'; for (const [x, y, r] of [[200, 330, 60], [270, 310, 78], [350, 335, 56], [760, 440, 48], [820, 425, 62], [885, 445, 44]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = '#8DB77A'; g.beginPath(); g.ellipse(250, 1190, 620, 190, 0, 0, 7); g.ellipse(900, 1200, 520, 150, 0, 0, 7); g.fill(); g.fillStyle = '#D9B98A'; g.fillRect(-60, 1130, 1200, 1000); g.fillStyle = 'rgba(43,34,25,.4)'; g.fillRect(-60, 1127, 1200, 6);
  g.fillStyle = '#B98A5A'; g.strokeStyle = C.ink; g.lineWidth = 5; for (let i = 0; i < 9; i++) { g.beginPath(); g.roundRect(-40 + i * 135, 1000, 34, 135, 8); g.fill(); g.stroke(); } g.beginPath(); g.rect(-60, 1035, 1200, 24); g.fill(); g.stroke();
  const go = at('v15', 0) + .15, end = at('v15', 2) + .9, u = clamp((t - go) / (end - go), 0, 1), x = lerp(520, 1330, u * u * .55 + u * .45), y = 1235 - Math.abs(Math.sin(t * 13)) * 46 * (t > go);
  for (let i = 0; i < 7; i++) { const v = u - .05 - i * .07; if (v > 0) { const q = clamp((u - v) * 2.2, 0, 1), px = lerp(520, 1330, v * v * .55 + v * .45); g.fillStyle = `rgba(255,248,232,${.95 * (1 - q)})`; g.strokeStyle = `rgba(43,34,25,${.5 * (1 - q)})`; g.lineWidth = 4; g.beginPath(); g.arc(px - 60, 1215 - i * 6, 26 + 40 * q, 0, 7); g.fill(); g.stroke(); } }
  g.save(); g.translate(x, y); g.rotate(t > go ? .2 : 0); g.translate(-x, -y); kid(g, t > go ? 'budi_cheer' : 'budi_idle', x, y, 480, t, 0); g.restore(); if (t > go && u < .95) { g.strokeStyle = 'rgba(43,34,25,.55)'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x - 190 - i * 14, y - 380 + i * 90); g.lineTo(x - 300 - i * 22, y - 380 + i * 90); g.stroke(); } }
  const a = pose(t, [['wow', 1], ['sad', end + .3]]); kid(g, 'ani_' + a[0], 215, FLOOR + 20, 500, t, a[1], 1.3); balloon(g, 'b-1', ['BUDIII!'], 330, 600, 96, [265, 765], t, at('v15', 2)); popRich(g, 'b-2', [['Baksonya mana?', RED]], 540, 380, 104, t, end + .15);
}
// 9. follow
function followScene(g, t) {
  room(g, '#F1E6CB', '#EDE0C0', '#D9B98A'); popRich(g, 'f-1', [['Besok, ', C.ink], ['Budi', COLB], [' kena', C.ink]], 540, 330, 110, t, T.toFollow + .5); popRich(g, 'f-2', [['apa lagi?', RED]], 540, 460, 130, t, T.toFollow + .65);
  const k = popIn(t, T.btn, .25) * (1 + .04 * Math.sin((t - T.btn) * 6)), done = t > T.tap; if (k > 0) { g.save(); g.translate(540, 595); g.scale(k * (1 - .1 * pulse(t, T.tap - .1, .3)), k); g.shadowColor = 'rgba(30,18,6,.4)'; g.shadowBlur = 14; g.shadowOffsetY = 10; g.fillStyle = done ? GRN : '#2F7DE1'; g.beginPath(); g.roundRect(-300, -72, 600, 144, 34); g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); rich(g, 'f-b', [[done ? 'Diikuti!' : '+ Follow', CREAM]], 0, 30, 88); g.restore(); if (done) flecks(g, t, T.tap, [540, 595], [YEL, RED, COLB, CREAM], 30, 1.6); }
  host(g, 'wave', 540, FLOOR - 14, 490, t); kid(g, 'budi_wave', 235, FLOOR, 430, t, T.btn); kid(g, 'ani_wave', 845, FLOOR, 430, t, T.btn + .2, 1.3);
}
const DRAW = { klaim: klaimScene, cek: cekScene, curiga: curigaScene, lima: limaScene, cara: caraScene, janji: janjiScene, hitung: hitungScene, kabur: kaburScene, follow: followScene };
function renderFilm(t) {
  TXT = []; const g = MAIN, tq = twos(t), cam = camAt(t), i = sceneAt(t); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'transparent'; g.globalAlpha = 1; g.fillStyle = '#5B4A3E'; g.fillRect(0, 0, W, H); applyCam(g, cam);
  for (const j of [i - 1, i]) { if (j < 0 || (j < i && t > SC[i][1] + WALK)) continue; g.save(); g.translate(j * GAPX, 0); g.beginPath(); g.rect(-50, -200, 1181, 2300); g.clip(); DRAW[SC[j][0]](g, j < i ? tq : t); g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0); vignette(g, .16); watermark(g, t); caption(t);
}

function buildEvents() {
  const ev = [], E = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, pan: 0, ...o }); if (ALIGN.real) E(VO_OFF, 'vo', { id: 'full' });
  for (const [, t] of SC.slice(1)) E(t, 'swish', { d: WALK });
  const p = (id, k, ty, o) => E(at(id, k), ty, o);
  p('v01', 4, 'slap'); p('v01', 10, 'pop'); p('v02', 3, 'pop'); p('v02', 6, 'slapS'); for (let i = 0; i < 3; i++) E(at('v03', 1) + i * .22, 'tick'); p('v03', 3, 'stamp');
  p('v04', 4, 'stamp'); E(at('v04', 4) + .05, 'chime', { m: 0 }); p('v05', 0, 'pop'); p('v05', 2, 'page'); p('v05', 7, 'pop'); p('v05', 8, 'stamp'); E(at('v05', 8) + .05, 'chime', { m: 1 });
  p('v06', 3, 'pop'); p('v07', 5, 'slapS'); T.lima.forEach((t, i) => { E(t, 'slapS'); E(t + .05, 'note', { m: 60 + [0, 4, 7, 12, 16][i] }); }); for (let i = 0; i < 5; i++) E(T.minggu + i * .09, 'pop'); E(T.minggu + .1, 'chime', { m: 1 });
  p('v09', 6, 'pop'); p('v09', 9, 'hop'); p('v09', 12, 'pop'); p('v09', 16, 'hop'); E(at('v09', 16) + .45, 'pop'); p('v09', 19, 'stamp'); E(at('v09', 19) + .05, 'chime', { m: 1 });
  p('v10', 2, 'pop'); p('v10', 7, 'slap'); for (let i = 0; i < 3; i++) E(at('v10', 8) + i * .16, 'pop'); E(at('v10', 8) + .3, 'chime', { m: 1 }); p('v11', 1, 'pop'); p('v12', 1, 'slapS');
  for (let t = at('v13', 3); t < at('v13', 5) - .1; t += .4) E(t, 'tick'); p('v13', 5, 'wrong'); E(at('v14', 3) - .2, 'slap'); p('v14', 6, 'pop'); E(at('v14', 6) + .5, 'wrong');
  for (let i = 0; i < 9; i++) E(at('v15', 0) + .2 + i * .2, 'hop', { pan: Math.min(.8, i * .1) }); p('v15', 2, 'pop'); E(T.btn, 'pop'); E(T.tap, 'coin'); E(T.tap + .05, 'chime', { m: 0 });
  return ev.sort((a, b) => a.t - b.t);
}
async function boot() {
  await Promise.all([document.fonts.load('92px Lilita', 'TRIK 0123456789 ×≈…?!+'), document.fonts.load('40px Fell', 'Angka'), document.fonts.load('62px OldStdB', '0123456789'), document.fonts.load('62px OldStd', '0123456789'), document.fonts.load('italic 96px OldStdIt', '35'), document.fonts.load('52px FellSC', 'A')]);
  { const pc = canvas(1024, 1024); pc.getContext('2d').drawImage(makePaper(1024, 1024, 11), 0, 0); PAT.paper = MAIN.createPattern(pc, 'repeat'); }
  try { ALIGN = await fetch('vo/el/align.json').then(r => { if (!r.ok) throw 0; return r.json(); }); ALIGN.real = true; } catch (e) { ALIGN = draftAlign(); }
  wordTimes(); buildTimes(); buildCam(); window.EV = buildEvents(); window.TIMES = T; window.WORDS = WT;
  const load = async (key, src) => { const im = new Image(); im.src = src; await im.decode(); SPR[key] = im; }, P = ['idle', 'scratch', 'think', 'idea', 'wow', 'cheer', 'sad', 'wave', 'give'];
  await Promise.all([...[0, 1, 2, 3, 4, 5].map(i => load('a' + i, `sprites/hw_${i}.png`)), ...Array.from({ length: 30 }, (_, i) => load('b' + (i + 1), `sprites30/p${String(i + 1).padStart(2, '0')}.png`)), ...['ani', 'budi'].flatMap(w => P.map(p => load(`k_${w}_${p}`, `kids-sticker/${w}_${p}.png`)))]);
  { const im = SPR.k_ani_think, c = canvas(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); for (const [x, y, a, b] of [[131, 139, 23, 25], [201, 124, 20, 25]]) { g.fillStyle = '#FDBE8C'; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); g.strokeStyle = '#17120F'; g.lineCap = 'round'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(x - a * .85, y + 1); g.quadraticCurveTo(x, y + 17, x + a * .85, y + 1); g.stroke(); } SPR.k_ani_merem = c; }   // eyes shut: the thinking pose with lids drawn over

  PAT.board = bakeCard({ path: rectPath(1000, 900), bw: 1000, bh: 900, col: '#FBF8F0', seed: 61, dashed: false, rim: 9, print: g => { g.strokeStyle = 'rgba(95,147,166,.35)'; g.lineWidth = 2; for (let y = -330; y < 440; y += 64) { g.beginPath(); g.moveTo(-480, y); g.lineTo(480, y); g.stroke(); } } });
  window.render = t => renderFilm(t); window.READY = true;
}
boot();
window.__MOVING = t => { const i = sceneAt(t); return i > 0 && t < SC[i][1] + WALK + .4; };
window.TEXTS = t => { renderFilm(t); return TXT.filter(x => x.x1 > 0 && x.x0 < W && x.y1 > 0 && x.y0 < H).map(e => ({ id: e.id, text: e.text, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1 })); };
