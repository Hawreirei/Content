// HAWREIREI — cerita "Budi janji traktir (kalender 2027)". 9:16, paper world, Ani, Budi and guest Chella (hawreirei-style/kids-sticker). Naskah: naskah.md.
// Every month page is computed from the real 2027 calendar: 4/4, 6/6, 8/8, 10/10 and 12/12 are Sundays; 17 August is a Tuesday, 25 December a Saturday; February has 28 days.
// Timing: at('v03', 3) = the moment word 3 of line v03 starts, from vo/el/align.json when the voice exists, otherwise from a slow draft pace.
let VO_OFF = 0.3, ALIGN = null, CAPS = [], DUR = 0, T = {};
const LINES = {
  v01: 'Sebut tanggal berapa saja di dua ribu dua puluh tujuh. Kak Chella tahu harinya!',
  v02: 'Budi nggak percaya. Masa sih? Coba, tujuh belas Agustus!',
  v03: 'Chella merem sebentar... Selasa.',
  v04: 'Ani buru-buru buka kalender. Benar, Selasa!',
  v05: 'Ah, kebetulan! Kalau dua puluh lima Desember? Sabtu... Benar lagi!',
  v06: 'Budi mulai curiga. Kakak nyontek, ya?',
  v07: 'Chella ketawa. Aku cuma hafal lima tanggal, kok.',
  v08: 'Tanggal empat bulan empat. Enam bulan enam. Delapan bulan delapan. Sepuluh bulan sepuluh. Dua belas bulan dua belas. Di dua ribu dua puluh tujuh, semuanya hari Minggu!',
  v09: 'Ani coba tujuh belas Agustus. Dari delapan Agustus, Minggu. Tambah tujuh, tanggal lima belas, Minggu lagi. Maju dua hari... Selasa!',
  v10: 'Budi kagum. Oke, Kakak menang. Aku traktir bakso satu kelas!',
  v11: 'Asyik! Kapan?',
  v12: 'Tanggal tiga puluh Februari.',
  v13: 'Ani ikut merem. Menghitung... menghitung... kok nggak ketemu?',
  v14: 'Chella ketawa. Februari cuma sampai dua puluh delapan!',
  v15: 'Ani buka mata. Tuh, yang janji traktir malah lari!',
  v16: 'Ani langsung mengejar. Budiii! Baksoku mana?',
  v17: 'Sudah, sudah. Sini, Kakak aja yang traktir bakso!',
  v18: 'Follow, kalau mau ditraktir bakso sama Kak Chella!',
};
const SAY = {   // caption parts: [text, first word]
  v01: [['Sebut tanggal berapa saja di 2027.', 0], ['Kak Chella tahu harinya!', 10]],
  v02: [['Budi nggak percaya.', 0], ['“Masa sih?', 3], ['Coba, 17 Agustus!”', 5]],
  v03: [['Chella merem sebentar…', 0], ['“Selasa.”', 3]],
  v04: [['Ani buru-buru buka kalender.', 0], ['Benar, Selasa!', 4]],
  v05: [['“Ah, kebetulan!', 0], ['Kalau 25 Desember?”', 2], ['“Sabtu.”', 7], ['Benar lagi!', 8]],
  v06: [['Budi mulai curiga.', 0], ['“Kakak nyontek, ya?”', 3]],
  v07: [['Chella ketawa.', 0], ['“Aku cuma hafal 5 tanggal, kok.”', 2]],
  v08: [['Tanggal 4 bulan 4.', 0], ['6 bulan 6.', 4], ['8 bulan 8.', 7], ['10 bulan 10.', 10], ['12 bulan 12.', 13], ['Di 2027, semuanya hari Minggu!', 18]],
  v09: [['Ani coba 17 Agustus.', 0], ['Dari 8 Agustus, Minggu.', 5], ['Tambah 7, tanggal 15, Minggu lagi.', 9], ['Maju 2 hari…', 16], ['Selasa!', 19]],
  v10: [['Budi kagum.', 0], ['“Oke, Kakak menang.', 2], ['Aku traktir bakso satu kelas!”', 5]],
  v11: [['“Asyik! Kapan?”', 0]],
  v12: [['“Tanggal 30 Februari.”', 0]],
  v13: [['Ani ikut merem.', 0], ['Menghitung… menghitung…', 3], ['kok nggak ketemu?', 5]],
  v14: [['Chella ketawa.', 0], ['“Februari cuma sampai 28!”', 2]],
  v15: [['Ani buka mata.', 0], ['“Tuh, yang janji traktir malah lari!”', 3]],
  v16: [['Ani langsung mengejar.', 0], ['“Budiii! Baksoku mana?”', 3]],
  v17: [['“Sudah, sudah.', 0], ['Sini, Kakak aja yang traktir bakso!”', 2]],
  v18: [['Follow, kalau mau ditraktir bakso sama Kak Chella!', 0]],
};
const syl = w => /k-pop/i.test(w) ? 2 : Math.max(1, (w.toLowerCase().match(/[aiueo]/g) || []).length - (/(ai|au|oi)$/.test(w.toLowerCase().replace(/[^a-z]/g, '')) ? 1 : 0));
const wordsOf = id => LINES[id].split(/\s+/);
function draftAlign() {   // an unhurried storyteller: 6 syllables a second, long breaths before each turn
  const RATE = 6, GAP = { v01: .3, v02: .5, v03: .4, v04: .5, v05: 1.3, v06: .4, v07: .5, v08: 1.5, v09: 1.7, v10: .2, v11: .6, v12: .9, v13: .7, v14: .8, v15: .2, v16: .9, v17: 1.7 }, out = []; let t = 0;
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
  T = { pull0: -1, toCek: at('v04') - .75, toCuriga: at('v06') - .75, toLima: at('v08') - .7, lima: [0, 4, 7, 10, 13].map((k, i) => at('v08', k) - (i ? 0 : .2)), minggu: at('v08', 24), toCara: at('v09') - .8, toJanji: at('v10') - .75, toHitung: at('v13') - .8, toKabur: at('v15', 3) - .2, traktir: at('v17') - .1, toFollow: at('v18') - .6, btn: at('v18') + .1, tap: e('v18') + .3 };
  DUR = Math.ceil((e('v18') + 2.6) * 24) / 24; window.DUR = DUR;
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
  let sx = 0, sy = 0, sr = 0; for (const [a, m] of [[at('v04', 4), 7], [at('v05', 8), 8], [T.minggu, 8], [at('v10', 8), 7], [at('v14', 5), 8]]) { const s = shake(t, a, m); sx += s[0]; sy += s[1]; sr += s[2]; }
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
const CW = 122, cell = (m, d) => { const k = dow(m, 1) + d - 1, six = dow(m, 1) + panjang(m) > 35; return [(k % 7 - 3) * CW, (six ? -118 : -108) + Math.floor(k / 7) * (six ? 80 : 92)]; };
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
function bowl(g, x, y, k, t, ph = 0) {   // bakso
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 10; for (const q of [-45, 0, 45]) { g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(q + Math.sin(i * .7 + t * 4 + ph + q) * 9, -95 - i * 8); g.stroke(); }
  g.strokeStyle = C.ink; g.lineWidth = 6; g.fillStyle = '#E9B96A'; g.beginPath(); g.ellipse(0, -40, 128, 34, 0, 0, 7); g.fill(); g.stroke(); for (const [a, b, r] of [[-62, -52, 30], [8, -62, 36], [70, -50, 29]]) { g.fillStyle = '#A9795A'; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(a - r * .3, b - r * .35, r * .22, 0, 7); g.fill(); } g.fillStyle = '#5E9A5A'; for (const [a, b] of [[-22, -34], [40, -28], [-84, -34], [88, -30]]) g.fillRect(a, b, 18, 8);
  const p = new Path2D(); p.moveTo(-132, -38); p.bezierCurveTo(-122, 50, -70, 78, -52, 80); p.lineTo(52, 80); p.bezierCurveTo(70, 78, 122, 50, 132, -38); p.bezierCurveTo(90, 4, -90, 4, -132, -38); g.fillStyle = '#FBF3DF'; g.fill(p); g.stroke(p); g.fillStyle = COLB; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-70 + i * 35, 34, 10, 0, 7); g.fill(); } g.restore();
}
const stampel = (g, id, s, x, y, size, t, t0, col = GRN) => { const u = t - t0; if (u < 0) return; const w = clamp(u / .16, 0, 1), k = 1 + .7 * (1 - w); g.save(); g.globalAlpha *= clamp(w * 2, 0, 1); g.translate(x, y); g.rotate(-5 * D2R); g.scale(k, k); g.font = `${size}px Lilita`; const ww = g.measureText(s).width + size * .8; g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.roundRect(-ww / 2, -size * .72, ww, size * 1.44, size * .32); g.fill(); g.stroke(); rich(g, id, [[s, CREAM]], 0, size * .36, size); g.restore(); };
function calendarLeaf(g, top, n) { g.shadowColor = 'rgba(30,18,6,.35)'; g.shadowBlur = 12; g.shadowOffsetY = 8; g.fillStyle = '#FFFDF6'; g.beginPath(); g.roundRect(-140, -110, 280, 220, 20); g.fill(); g.shadowColor = 'transparent'; g.save(); g.clip(); g.fillStyle = RED; g.fillRect(-140, -110, 280, 68); g.restore(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); g.textAlign = 'center'; g.font = '48px Lilita'; g.fillStyle = CREAM; g.fillText(top, 0, -58); g.font = '138px Lilita'; g.fillStyle = C.ink; g.fillText(n, 0, 82); noteText(g, 'daun', top + ' ' + n, -135, -105, 135, 90); }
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
function belakang(g, x, y, k, ani, t) {   // a head seen from behind, close to the lens
  g.save(); g.translate(x, y + Math.sin(t * 2.2 + x) * 7); g.rotate(Math.sin(t * 1.3 + x) * .025); g.scale(k, k); const B = new Path2D(), H = new Path2D(), E = new Path2D(); B.roundRect(-190, 120, 380, 700, 130); H.ellipse(0, -10, 168, 176, 0, 0, 7); if (ani) { H.moveTo(120, -90); H.bezierCurveTo(300, -170, 330, 90, 230, 210); H.bezierCurveTo(250, 80, 190, 10, 110, 10); } else for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; H.moveTo(Math.cos(a) * 160 + 52, Math.sin(a) * 165 - 10); H.arc(Math.cos(a) * 160, Math.sin(a) * 165 - 10, 48, 0, 7); } for (const q of [-170, 170]) { E.moveTo(q + 36, 30); E.arc(q, 30, 36, 0, 7); }
  g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = '#FFFFFF'; g.stroke(B); g.stroke(E); g.stroke(H); g.lineWidth = 9; g.strokeStyle = C.ink; g.stroke(B); g.stroke(E); g.stroke(H); g.fillStyle = '#FFFFFF'; g.fill(B); g.fillStyle = '#F2A875'; g.fill(E); g.fillRect(-52, 110, 104, 60); g.fillStyle = '#2A2422'; g.fill(H); if (ani) { g.fillStyle = RED; g.beginPath(); g.arc(128, -58, 40, 0, 7); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.arc(-10, -10, 120, 3.7, 4.6); g.stroke(); g.restore();
}
const hud = (g, f) => { g.save(); f(); g.restore(); };
// 1. classroom: wide → Ani → Budi → both → closer and closer while she shuts her eyes
function klaimScene(g, t) {
  const q = at('v02', 6), j = at('v03', 3), se = at('v01', 10), s = shot(t, [[-9, 540, 800, 1, 0, 0], [at('v01', 1), 610, 790, 1.24, 2, 1.3], [at('v01', 5), 560, 800, 1.1, -1.5, 1], [se - .12, 800, 850, 1.75, 4, 0], [at('v02') - .1, 285, 850, 1.75, -4, 0], [q - .15, 540, 800, 1.06, 0, .45], [at('v03') - .1, 770, 860, 1.5, 0, 1.2], [at('v03', 2), 800, 850, 2.05, 3, 1.6], [j - .05, 740, 850, 1.45, -3, .16]]);
  kelas(g, s, t); lay(g, s, .75, () => { g.save(); g.translate(540, 640); const k = 1 + .05 * pulse(t, at('v01', 4), .8); g.scale(k, k); g.fillStyle = '#7A4E2C'; g.strokeStyle = C.ink; g.lineWidth = 8; g.beginPath(); g.roundRect(-262, -192, 524, 384, 14); g.fill(); g.stroke(); g.fillStyle = '#2E5A4C'; g.fillRect(-236, -166, 472, 332); g.font = '150px Lilita'; g.textAlign = 'center'; g.fillStyle = '#FBF8EE'; g.fillText('2027', 0, 36); g.strokeStyle = 'rgba(251,248,238,.6)'; g.lineWidth = 6; g.setLineDash([16, 8]); g.beginPath(); g.moveTo(-160, 82); g.lineTo(160, 78); g.stroke(); g.restore(); });
  const b = pose(t, [['scratch', 0], ['think', at('v02') - .1], ['give', at('v02', 3)], ['idea', at('v02', 5)], ['idle', at('v03')], ['wow', j + .3]]), a = pose(t, [['idea', 0], ['cheer', se], ['idle', at('v02')], ['merem', at('v03', 1)], ['idea', j]]), n = pose(t, [['idle', 0], ['wow', se + .2], ['think', at('v02')], ['wow', j + .2]]);
  lay(g, s, 1, () => { kid(g, 'ani_' + n[0], 455, FLOOR, 460, t, n[1], .6); kid(g, 'budi_' + b[0], 190, FLOOR, 480, t, b[1], 0, { jump: says(t, 'v02', 3) }); kid(g, 'chella_' + a[0], 850, FLOOR, 540, t, a[1], 1.3, { jump: t > se && t < at('v02') - .1 ? 22 : says(t, 'v03', 3) }); if (s.z < 1.1) { nameTag(g, 'b', 'Budi', 190, FLOOR + 24, COLB); nameTag(g, 'a', 'Ani', 455, FLOOR + 24, COLA); nameTag(g, 'c', 'Kak Chella', 850, FLOOR + 24, GRN); } }); meja(g, s); gelap(g, .75 * EASE.io(clamp((t - at('v03', 1)) / 1, 0, 1)) * (t < j));
  if (t > j) hud(g, () => rays(g, 740, 800, t, '#FFF1B8', .25 * (1 - clamp((t - j) / 1.4, 0, 1))));
  if (t < se - .12) for (let i = 0; i < 6; i++) { const a = -.45 + i * .42, u = (t - a) / .95; if (u <= 0 || u >= 1) continue; const e = EASE.i(u), k = (.62 + .25 * Math.sin(Math.PI * u)) * (1 - .75 * clamp((u - .75) / .25, 0, 1)); g.save(); g.translate(lerp([330, 560, 400, 640, 320, 600][i], 740, e), lerp([700, 1130, 600, 660, 1130, 640][i], 850, e) - 60 * Math.sin(Math.PI * u)); g.rotate((i % 2 ? .5 : -.5) * (1 - u) + .12); g.scale(k, k); calendarLeaf(g, ...[['MEI', '3'], ['JULI', '9'], ['NOVEMBER', '30'], ['APRIL', '21'], ['FEBRUARI', '14'], ['OKTOBER', '28']][i]); g.restore(); }
  if (t < se - .12) rich(g, 'k-t', [['Hafal ', C.ink], ['SEMUA?', RED]], 540, 305, 132); else if (t > q && t < at('v03', 1)) popRich(g, 'k-q', [['17 Agustus', RED], ['?', C.ink]], 540, 305, 132, t, q); else stampel(g, 'k-j', 'SELASA', 540, 290, 140, t, j);
  balloon(g, 'k-1', ['Aku tahu!'], 500, 420, 84, [600, 590], t, se, at('v02') - .1); balloon(g, 'k-2', ['Masa sih?'], 640, 420, 84, [520, 590], t, at('v02', 3), q - .15);
}
// 2. over their shoulders: the pages fly, the lens dives to the date; cut to Budi's face
function cekScene(g, t) {
  const f0 = at('v04', 1), k1 = at('v04', 4), kb = at('v05') - .1, f = at('v05', 2), q = at('v05', 5), j = at('v05', 7), ok = at('v05', 8), cb = ok - .22, P = (m, d) => { const [x, y] = cell(m, d); return [540 + x, 620 + y]; }, A = P(8, 17), D = P(12, 25);
  const s = shot(t, [[0, 540, 800, 1, -2, 0], [k1 - .3, A[0] + 60, A[1] + 60, 1.75, -5, .5], [cb - .02, 560, 790, 1.06, 2, 0], [ok - .05, D[0] - 60, D[1] + 20, 1.5, 4, .3], [ok + .75, 600, 770, 1.14, -2, .4]]);
  if (t > kb && t < cb) { const mv = Math.min(j - .75, at('v05', 6) + .45), her = t > mv, c = shot(t, [[kb, 540, 800, 1.55, -6, 0], [kb + .1, 540, 820, 1.7, -3, 1.4], [f - .05, 540, 820, 1.45, 3, .3], [mv, 540, 830, 1.45, 0, 0], [mv + .05, 540, 830, 1.8, -2, 1], [j - .03, 540, 810, 1.4, 3, .14]]); kelas(g, c, t); if (her && t > j) hud(g, () => rays(g, 540, 800, t, '#FFF1B8', .3));
    lay(g, c, 1, () => her ? kid(g, 'chella_' + (t > j ? 'idea' : 'merem'), 540, FLOOR, 600, t, t > j ? j : 0, 1, { jump: says(t, 'v05', 7, 8) }) : kid(g, 'budi_' + pose(t, [['wow', 1], ['give', at('v05', 1)], ['idea', f]])[0], 540, FLOOR, 560, t, t > f ? f : at('v05', 1), 0, { jump: says(t, 'v05', 0, 7) })); if (her && t < j) gelap(g, .7);
    balloon(g, 'c-b', ['Ah, kebetulan!'], 540, 340, 88, [600, 520], t, at('v05'), f - .05); if (t > at('v05', 3) && !her) popRich(g, 'c-d', [['25 Desember', RED], ['?', C.ink]], 540, 330, 122, t, at('v05', 3)); if (her) stampel(g, 'c-s', 'SABTU', 540, 290, 140, t, j); return; }
  lay(g, s, .5, () => { g.fillStyle = '#5B8FA8'; g.fillRect(-900, -900, 2900, 3800); g.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(hash(i) * 1500 - 200, hash(i + 30) * 1900 - 100, 60 + 120 * hash(i + 60), 0, 7); g.fill(); } });
  const seq = t < cb ? [1, 8, f0, (k1 - .45 - f0) / 7] : [12, 12, cb, .16], n = clamp(Math.floor((t - seq[2]) / seq[3]) + 1, 0, seq[1] - seq[0]), m = seq[0] + n, u = n ? clamp((t - seq[2] - (n - 1) * seq[3]) / Math.max(.2, seq[3]), 0, 1) : 1;
  lay(g, s, 1, () => { const page = (m, o) => { g.save(); g.translate(540, 620); monthPage(g, m, o); g.restore(); }; page(m, m === 8 && t < f ? { circ: [[17, GRN, popIn(t, k1 - .25, .2)]], ...(t > k1 ? { col: 2 } : {}) } : m === 12 ? { circ: [[25, GRN, popIn(t, ok - .02, .2)]], ...(t > ok ? { col: 6 } : {}) } : {}); if (u < 1) { g.save(); g.translate(0, -1000 * EASE.i(u)); g.translate(540, 280); g.rotate(-.35 * u); g.scale(1, 1 - .5 * u); g.translate(-540, -280); page(m - 1, {}); g.restore(); } });
  lay(g, s, 1.2, () => { belakang(g, 235, 1340, 1, false, t); belakang(g, 790, 1385, .86, true, t); });
  if (t < f) stampel(g, 'c-1', 'BENAR!', 560, 1130, 120, t, k1); stampel(g, 'c-2', 'BENAR LAGI!', 540, 1085, 110, t, ok); 
}
// 3. interrogation, until the lights come on
function curigaScene(g, t) {
  const n = at('v06', 3), k = at('v07') - .08, five = at('v07', 5), s = shot(t, [[0, 540, 800, 1, 0, 0], [T.toCuriga + .6, 540, 820, 1.12, -2, 1.5], [n - .1, 330, 800, 1.65, -8, 0], [k, 700, 850, 1.5, 4, 0], [at('v07', 2), 640, 830, 1.25, 0, .5]]), on = t > k;
  if (on) kelas(g, s, t); else sorot(g, s, t, Math.sin(t * 23) > -.96 ? 1 : .35);
  const b = pose(t, [['think', 1], ['scratch', at('v06', 1)], ['idea', n], ['wow', five]]), a = pose(t, [['idle', 1], ['wow', n], ['cheer', k], ['idea', at('v07', 2)]]);
  lay(g, s, 1, () => { const lean = clamp((t - T.toCuriga - .5) / 2, 0, 1); kid(g, 'ani_' + (on ? t > five ? 'wow' : 'idle' : t > n ? 'think' : 'idle'), 545, FLOOR - 10, 450, t, n, .6); kid(g, 'chella_' + a[0], 835, FLOOR, 580, t, a[1], 1.3, { jump: on && t < at('v07', 2) ? 20 : says(t, 'v07', 2) }); kid(g, 'budi_' + b[0], lerp(200, 330, on ? 0 : lean), FLOOR + 30, 640, t, b[1], 0, { jump: says(t, 'v06', 3) }); });
  if (on) { meja(g, s); const w = 1 - clamp((t - k) / .3, 0, 1); if (w > 0) { g.fillStyle = `rgba(255,250,225,${w})`; g.fillRect(0, 0, W, H); } } else gelap(g, .7);
  balloon(g, 'u-1', ['Kakak nyontek, ya?'], 560, 330, 92, [600, 500], t, n, k); if (t > five - .1) popRich(g, 'u-5', [['cuma ', C.ink], ['5', RED], [' tanggal!', C.ink]], 540, 350, 124, t, five);
}
// 4. the chalkboard: the lens rides from line to line, then pulls out
function limaScene(g, t) {
  const S = T.lima, m = T.minggu, Y = i => 350 + i * 150, s = shot(t, [[0, 440, 540, 1.2, -2.5, 0], ...S.slice(1).map((q, i) => [q - .3, 450 + (i % 2 ? 0 : 20), clamp(Y(i + 1) + 30, 560, 715), 1.17, i % 2 ? -2 : 2, .5]), [at('v08', 18) - .3, 540, 800, .97, 0, .8], [m - .05, 540, 780, 1.07, 0, .18]]);
  lay(g, s, 1, () => { g.fillStyle = '#9B6A3C'; g.fillRect(-900, -900, 2900, 3800); g.fillStyle = '#2E5A4C'; g.fillRect(-10, 130, 1100, 1090); g.strokeStyle = C.ink; g.lineWidth = 8; g.strokeRect(-10, 130, 1100, 1090); g.save(); g.globalAlpha = .1; g.fillStyle = '#FFFFFF'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(hash(i) * 1080, 200 + hash(i + 9) * 900, 190, 40, -.3, 0, 7); g.fill(); } g.restore(); g.fillStyle = '#7A4E2C'; g.fillRect(-10, 1220, 1100, 40); for (const [x, c] of [[500, '#FFFFFF'], [580, '#FFD36B'], [660, '#F29BA0']]) { g.fillStyle = c; g.beginPath(); g.roundRect(x, 1204, 60, 18, 8); g.fill(); }
    rich(g, 'l-t', [['Hafalkan 5 ini:', '#FFE28A']], 540, 236, 72);
    [4, 6, 8, 10, 12].forEach((n, i) => { const y = Y(i), u = clamp((t - S[i]) / .75, 0, 1); if (u <= 0) return; const tip = lerp(80, 760, u); g.save(); g.beginPath(); g.rect(-40, y - 100, tip + 40, 170); g.clip(); g.font = '118px Lilita'; g.textAlign = 'left'; g.fillStyle = '#FBF8EE'; g.fillText(`${n}/${n}`, 80, y + 40); g.font = '58px Lilita'; g.fillStyle = '#FFE28A'; g.fillText(`${n} ${BULAN[n][0] + BULAN[n].slice(1).toLowerCase()}`, 435, y + 22); g.strokeStyle = 'rgba(251,248,238,.5)'; g.lineWidth = 5; g.setLineDash([14, 7]); g.beginPath(); g.moveTo(80, y + 62); g.lineTo(745, y + 60); g.stroke(); g.restore(); noteText(g, 'l-' + i, `${n}/${n} ${BULAN[n]}`, 80, y - 50, 720, y + 45); TXT[TXT.length - 1].pass = true;
      if (u < 1) { g.save(); g.translate(tip, y + 10 + Math.sin(t * 40) * 22); g.rotate(.6); g.fillStyle = '#FFFFFF'; g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.roundRect(-8, -70, 22, 76, 8); g.fill(); g.stroke(); g.restore(); }
      const q = popIn(t, m + i * .09, .2); if (q > 0) { g.save(); g.translate(898, y + 2); g.rotate(-4 * D2R); g.scale(q, q); g.fillStyle = RED; g.beginPath(); g.roundRect(-120, -44, 240, 88, 44); g.fill(); g.lineWidth = 6; g.strokeStyle = '#FBF8EE'; g.stroke(); rich(g, 'l-m' + i, [['MINGGU', CREAM]], 0, 18, 53); g.restore(); } }); });
  const z = EASE.o(clamp((t - at('v08', 18) + .1) / .5, 0, 1)); if (z > 0) lay(g, s, 1.15, () => { kid(g, 'ani_' + (t > m ? 'wow' : 'think'), 330, 1335 + 500 * (1 - z), 265, t, m, .6); kid(g, 'chella_' + (t > m ? 'cheer' : 'idea'), 925, 1335 + 500 * (1 - z), 300, t, m, 1.3, { jump: t > m ? 18 : 6 }); kid(g, 'budi_' + (t > m ? 'wow' : 'think'), 130, 1335 + 500 * (1 - z), 275, t, m); });
}
// 5. August as a board game on the floor: Ani jumps it
function caraScene(g, t) {
  const a8 = at('v09', 6), p7 = at('v09', 9), a15 = at('v09', 12), p2 = at('v09', 16), end = at('v09', 19), k = r => .74 + r * .125, py = r => 560 + r * 96 + r * r * 9, C0 = (d, dy = .5) => { const q = d - 1, r = Math.floor(q / 7) + dy; return [540 + (q % 7 - 3) * 114 * k(r), py(r), k(r)]; };
  const L = [[8, a8 - .45], [15, p7 + .15], [16, p2 + .1], [17, Math.min(end - .15, p2 + .75)]]; let i = 0; while (i < 3 && t >= L[i + 1][1]) i++; const J = .5, u = clamp((t - L[i][1]) / J, 0, 1), from = i ? C0(L[i - 1][0], .2) : [C0(8)[0], -300, k(1)], to = C0(L[i][0], .2), e = i ? EASE.io(u) : EASE.i(u), ax = lerp(from[0], to[0], e), ay = lerp(from[1], to[1], e) - (i ? 110 * Math.sin(Math.PI * u) : 0), ak = lerp(from[2], to[2], e), land = u >= 1 ? 1 - .12 * Math.exp(-(t - L[i][1] - J) * 9) * Math.cos((t - L[i][1] - J) * 22) : 1.06;
  const w = EASE.io(clamp((t - a8 + .5) / .7, 0, 1)) * (1 - EASE.io(clamp((t - end + .05) / .35, 0, 1))), c0 = i ? from : to, s = { x: lerp(540, lerp(c0[0], to[0], e) + 130, w), y: lerp(790, lerp(c0[1], to[1], e) - 20, w), z: lerp(1, 1.45 + .15 * (i > 1), w) * (t > end ? 1 + .012 * (t - end) : 1), r: w * (i === 1 ? 3 : -3) * (i === 1 && u < 1 ? 2 * e - 1 : i === 2 && u < 1 ? 2 * e - 1 : 1) };   // the lens walks along with her
  lay(g, s, .3, () => { const q = g.createLinearGradient(0, -200, 0, 900); q.addColorStop(0, '#7FC8E8'); q.addColorStop(1, '#D9F0E4'); g.fillStyle = q; g.fillRect(-900, -900, 2900, 3800); awan(g, 150 + (t * 14) % 300, 300, 1.2); awan(g, 900 - (t * 10) % 260, 420, .9); }); lay(g, s, .6, () => { g.fillStyle = '#8CC07A'; g.beginPath(); g.ellipse(200, 800, 700, 280, 0, 0, 7); g.ellipse(1000, 820, 640, 250, 0, 0, 7); g.fill(); }); 
  lay(g, s, 1, () => { g.fillStyle = '#6FAF66'; g.fillRect(-900, 540, 2900, 2500); const quad = (c, r, col, ed = 5) => { g.beginPath(); for (const [a, b] of [[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]]) g.lineTo(540 + (c + a) * 114 * k(r + b), py(r + b)); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = ed; g.strokeStyle = C.ink; g.stroke(); };
    g.save(); g.translate(0, 26); g.fillStyle = 'rgba(30,18,6,.35)'; g.beginPath(); g.moveTo(540 - 402 * k(0), py(0)); g.lineTo(540 + 402 * k(0), py(0)); g.lineTo(540 + 406 * k(5), py(5)); g.lineTo(540 - 406 * k(5), py(5)); g.fill(); g.restore();
    const sd = i > 0 || u >= 1 ? L.slice(0, i + (u >= 1 ? 1 : 0)).map(x => x[0]) : []; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const d = r * 7 + c + 1, hit = sd.includes(d); quad(c - 3, r, d > 31 ? '#C9B98E' : hit ? d === 17 ? GRN : d === 16 ? YEL : RED : t > end && c === 2 ? '#F6D77C' : t > at('v09', 8) && t < end && !c ? '#F7C6BE' : (r + c) % 2 ? '#FFFDF6' : '#F5EAD0'); if (d < 32) { const [x, y, q] = C0(d); g.save(); g.translate(x, y); g.scale(q, q * .74); g.font = '66px Lilita'; g.textAlign = 'center'; g.fillStyle = hit ? CREAM : c ? C.ink : RED; g.fillText(d, 0, 28); g.restore(); } }
    ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'].forEach((w, c) => { const x = 540 + (c - 3) * 114 * k(0); g.fillStyle = '#7A4E2C'; g.fillRect(x - 5, 505, 10, 58); g.fillStyle = c === 0 ? RED : c === 2 && t > end ? GRN : PEN; g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.roundRect(x - 40, 458, 80, 52, 11); g.fill(); g.stroke(); g.font = '33px Lilita'; g.textAlign = 'center'; g.fillStyle = CREAM; g.fillText(w, x, 496); });
    kid(g, 'budi_' + (t > end ? 'wow' : 'scratch'), 975, 1345, 300, t, end); kid(g, 'chella_' + (t > end ? 'cheer' : 'idle'), 62, 1400, 340, t, end, 2); if (t <= L[0][1]) { const q = EASE.i(clamp((t - L[0][1] + .5) / .5, 0, 1)); kid(g, 'ani_' + (t > at('v09', 1) ? 'idea' : 'idle'), lerp(560, ax, q), 1345 - 1500 * q, 400, t, at('v09', 1), 1.3, { jump: says(t, 'v09', 0, 4) }); }
    if (t > L[0][1]) { g.save(); g.translate(ax, ay + 12); g.scale(1, land); g.translate(-ax, -ay - 12); kid(g, 'ani_' + (t > end ? 'cheer' : i && u < 1 ? 'cheer' : 'idea'), ax, ay + 12, 330 * ak, t, 0, 1.3, { jump: t > end ? 16 : 1 }); g.restore(); }
    if (i === 1 || (i === 0 && t > p7)) stampel(g, 'c-7', '+7', C0(8)[0] + 215, C0(8)[1] - 150, 74, t, p7); if (t > p2 && t < end) stampel(g, 'c-2', t > L[3][1] ? '+2' : '+1', ax + 190, ay - 190, 74, t, t > L[3][1] ? L[3][1] : L[2][1]); });
  if (t > end) { stampel(g, 'c-e', '17 AGUSTUS = SELASA', 540, 290, 84, t, end); flecks(g, t, end, [540, 500], [YEL, RED, COLB, CREAM], 40, 1.8); } else if (t < a8 - .4) popRich(g, 'c-q', [['17 Agustus', RED], [' hari apa?', C.ink]], 540, 300, 92, t, at('v09', 1));
}
// 6. at the bakso cart: low hero angle, the bowl lands, the sly close-up
function janjiScene(g, t) {
  const w = at('v10', 2), tr = at('v10', 5), bk = at('v10', 7), kl = at('v10', 8), asy = at('v11'), kap = at('v11', 1), v = at('v12') - .15, feb = at('v12', 1), s = shot(t, [[0, 540, 800, 1, 0, 0], [w - .1, 300, 840, 1.6, -7, 0], [tr - .1, 540, 810, 1.08, 2, .5], [bk - .08, 540, 965, 1.5, 0, .15], [kl - .05, 540, 790, .98, 0, .35], [asy - .1, 800, 850, 1.55, 5, 0], [kap, 810, 840, 1.95, 2, .35], [v, 260, 850, 1.7, 0, 0], [feb - .2, 262, 850, 2.35, -5, 2.2]]);
  warung(g, s, t, 0); lay(g, s, .85, () => gerobak(g, 540, 1190, 1, t)); const b = pose(t, [['wow', 1], ['idle', w - .1], ['idea', tr], ['cheer', kl], ['idle', asy], ['give', feb]]), a = pose(t, [['idle', 1], ['cheer', kl], ['idea', kap], ['idle', v]]);
  if (t > w - .1 && t < tr - .1) hud(g, () => rays(g, 540, 800, t, '#FFF1B8', .3));
  lay(g, s, 1, () => { kid(g, 'chella_' + (t > kl && t < asy ? 'cheer' : t > asy ? 'idle' : t > w ? 'idea' : 'idle'), 655, FLOOR - 15, 545, t, t > kl ? kl : w, 2); kid(g, 'budi_' + b[0], 215, FLOOR, 500, t, b[1], 0, { jump: t > kl && t < asy ? 16 : says(t, 'v10', 2) || says(t, 'v12') }); kid(g, 'ani_' + a[0], 865, FLOOR, 500, t, a[1], 1.3, { jump: t > asy - .1 && t < kap ? 34 : says(t, 'v11', 1) }); if (t > bk - .3) { const u = clamp((t - bk + .3) / .3, 0, 1); bowl(g, 540, lerp(300, 1190, EASE.i(u)), 1.15, t); } if (t > kl && t < asy - .1) for (let i = 0; i < 8; i++) { const q = clamp((t - kl - i * .09) / .35, 0, 1); if (q > 0) bowl(g, [370, 710, 450, 640, 330, 750, 540, 540][i], lerp(-200, [1250, 1250, 1050, 1050, 930, 930, 925, 790][i], EASE.i(q)), .6, t, i); } });
  if (t > v) gelap(g, .85 * clamp((t - feb + .3) / 1, 0, 1));
  balloon(g, 'j-b', ['Oke, Kakak menang!'], 560, 330, 88, [600, 510], t, w, tr - .1); if (t > tr && t < asy - .1) popRich(g, 'j-1', [['Traktir ', CREAM], [t > kl ? 'SEKELAS!' : 'bakso!', YEL]], 540, 310, 116, t, t > kl ? kl : tr); balloon(g, 'j-k', ['Kapan?'], 420, 400, 120, [560, 560], t, kap, v);
  if (t > feb) { const k = popIn(t, feb, .25); g.save(); g.translate(790, 390); g.rotate(6 * D2R); g.scale(k * 1.3, k * 1.3); calendarLeaf(g, 'FEBRUARI', '30'); g.restore(); }
}
// 7. she counts until the moon is up; then February falls in
function hitungScene(g, t) {
  const h = at('v13', 3), no = at('v13', 5), sd = at('v14') - .15, sad = at('v14', 2) - .12, fb = at('v14', 2) + .25, g28 = at('v14', 5), op = at('v15') - .7, mt = at('v15', 1), n = EASE.io(clamp((t - h + .3) / (no - h + .2), 0, 1)), drop = EASE.o(clamp((t - fb + .4) / .45, 0, 1)) * (1 - EASE.io(clamp((t - op) / .45, 0, 1))), low = 330 * drop + 520 * EASE.io(clamp((t - g28 + .1) / .6, 0, 1)) * drop, wob = Math.sin((t - h) * .9) * 5 * clamp((t - h) / .5, 0, 1) * (t < no), P = d => { const [x, y] = cell(2, d); return [540 + x, 600 + y]; }, Z = P(29);
  const s = shot(t, [[0, 505, 820, .96, 0, 0], [h + .35, 480, 850, 1.45, 0, 1.5], [no - .1, 480, 850, 1.7, 0, .3], [sd, 890, 850, 1.65, -4, 0], [sad, 660, 840, 1.25, 0, .25], [fb - .45, 540, 820, 1, 0, .3], [g28 - .1, Z[0] + 20, Z[1] + 40, 1.75, 4, .7], [op, 480, 850, 1.7, 0, .5], [mt, 480, 840, 1.95, 4, .14]]); s.r += wob;
  warung(g, s, t, n); lay(g, s, .85, () => gerobak(g, 760, 1180, .8, t));
  if (t > h - .1 && t < sd) hud(g, () => { g.globalAlpha = clamp((t - h) / .3, 0, 1); for (let i = 0; i < 10; i++) { const q = t * 1.5 + i * .63; g.save(); g.translate(540 + Math.cos(q) * 440, 760 + Math.sin(q) * 330); g.rotate(Math.sin(q * 2) * .3); g.font = `${70 + 26 * Math.sin(q)}px Lilita`; g.textAlign = 'center'; g.lineWidth = 12; g.lineJoin = 'round'; g.strokeStyle = C.ink; g.fillStyle = [YEL, '#FF9BA0', '#9BE0B4'][i % 3]; const x = String([7, 14, 21, 28, '+2', '+3', 4, 6, '?', '?'][i]); g.strokeText(x, 0, 0); g.fillText(x, 0, 0); g.restore(); }
    g.translate(880, 330); g.fillStyle = CREAM; g.strokeStyle = C.ink; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 88, 0, 7); g.fill(); g.stroke(); g.lineCap = 'round'; for (const [q, l] of [[n * 44, 62], [n * 44 / 12 + 5, 40]]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(q) * l, -Math.cos(q) * l); g.stroke(); } });
  lay(g, s, 1, () => { const go = clamp((t - T.toHitung - .5) / 3.7, 0, 1); if (go < 1) { g.save(); g.translate(lerp(225, -330, go), FLOOR - 30 - Math.abs(Math.sin(go * 26)) * 22); g.rotate(-.1 + .07 * Math.sin(go * 26)); kid(g, 'budi_' + (go > 0 ? 'idle' : 'give'), 0, 0, 440, t); g.restore(); }
    kid(g, 'chella_' + (t > sad && t < op ? 'idea' : t > at('v13', 1) ? 'cheer' : 'idle'), 895, FLOOR + low, 560, t, t > sad ? sad : at('v13', 1), 2, { jump: t > at('v13', 1) ? 13 : 4 }); kid(g, 'ani_' + (t > mt ? 'wow' : t > at('v13', 1) ? 'merem' : 'think'), 480, FLOOR + low, 540, t, t > mt ? mt : 0, 1.3); });
  balloon(g, 'h-s', ['Ssst…'], 210, 610, 74, [205, 735], t, T.toHitung + .55, h - .1);
  if (t > at('v13', 1) && t < sd) popRich(g, 'h-q', [['30 Februari', YEL], [' = ?', CREAM]], 420, 330, 84, t, at('v13', 1));
  if (drop > 0) lay(g, s, 1, () => { g.save(); g.translate(540, lerp(-800, 600, drop)); g.rotate((1 - drop) * .3 + .02 * Math.sin(t * 3)); monthPage(g, 2, { circ: [[28, GRN, popIn(t, g28, .25)]], ghost: popIn(t, g28 + .45, .25) }); g.restore(); });
}
// 8. at the cart: Budi is a small runner in the distance, Ani dashes past Chella, Chella laughs, then treats her
function kaburScene(g, t) {
  const c = at('v16'), bd = at('v16', 3), mn = at('v16', 4), tr = at('v17'), si = at('v17', 2), ka = at('v17', 3), bk = at('v17', 7), CX = 800, k = T.toKabur;
  const s = shot(t, [[0, 1080, 900, 1.35, -3, 0], [c - .15, 540, 810, 1.04, 1.5, .3], [bd, 610, 810, 1.12, -2, .6], [mn - .05, 800, 850, 1.5, 3, 0], [tr - .1, 560, 810, 1.08, 0, 0], [ka - .1, 640, 830, 1.3, -2, .4], [bk + .1, 560, 820, 1.2, 0, .6]]);
  warung(g, s, t, 1); const step = (a, f) => Math.abs(Math.sin(t * f)) * a;
  const far = (key, x, h, dir, f) => { const y = 1172; for (let i = 0; i < 6; i++) { const q = (t * 3 + i / 6) % 1; g.fillStyle = `rgba(255,248,232,${.7 * (1 - q)})`; g.beginPath(); g.arc(x - dir * (40 + q * 170), y - 10 - 22 * q, 9 + 24 * q, 0, 7); g.fill(); } g.save(); g.translate(x, y - step(h * .1, f)); g.rotate(dir * (.2 + .07 * Math.sin(t * f))); kid(g, key, 0, 0, h, 0, 0, 0, { flip: dir < 0 }); g.restore(); };
  lay(g, s, 1, () => { if (t < c + .5) far('budi_cheer', lerp(930, 1560, (t - k) / (c + .3 - k)), 285, 1, 15); if (t > mn - .05 && t < tr) { const x = lerp(1190, 330, (t - mn + .05) / (tr - mn)); far('budi_cheer', x, 200, -1, 15); far('ani_wow', x + 260, 200, -1, 16); } });
  lay(g, s, .85, () => gerobak(g, 530, 1180, .85, t));
  if (t > ka) hud(g, () => rays(g, 620, 800, t, '#FFF1B8', .16 * clamp((t - ka) / .4, 0, 1)));
  const run = clamp((t - c - .1) / (mn - c - .2), 0, 1), back = EASE.o(clamp((t - tr + .1) / 1.1, 0, 1)), given = EASE.io(clamp((t - bk - .15) / .55, 0, 1)), got = given >= 1;
  lay(g, s, 1, () => {
    const near = Math.max(0, 1 - Math.abs(lerp(280, 1420, EASE.i(run) * .5 + run * .5) - CX) / 260) * (t < mn && run > 0), cp = pose(t, [['idea', k], ['cheer', c], ['wave', si], ['give', ka]]);
    g.save(); g.translate(CX, FLOOR); g.rotate(near * .07); kid(g, 'chella_' + cp[0], 0, 0, 560, t, cp[1], 2, { jump: t > c && t < si ? 18 : says(t, 'v17', 2) || (t < c ? says(t, 'v15', 3) : 5) }); g.restore();
    if (t < mn) { const x = lerp(280, 1420, EASE.i(run) * .5 + run * .5), go = run > 0; if (go) for (let i = 0; i < 8; i++) { const q = (t * 3.2 + i / 8) % 1; g.fillStyle = `rgba(255,248,232,${.85 * (1 - q)})`; g.beginPath(); g.arc(x - 80 - q * 300, FLOOR + 14 - 30 * q - (i % 3) * 12, 16 + 42 * q, 0, 7); g.fill(); } g.save(); g.translate(x, FLOOR + 38 - (go ? step(50, 14) : 0)); g.rotate(go ? .16 + .05 * Math.sin(t * 14) : 0); g.scale(go ? 1 + .04 * Math.sin(t * 28) : 1, 1); kid(g, 'ani_wow', 0, 0, 540, go ? 0 : t); g.restore(); }
    if (t > tr - .1) { const p = pose(t, [['sad', tr], ['wow', ka], ['give', bk]]), w = back < 1; g.save(); g.translate(lerp(-160, 385, back), FLOOR + 14 - (w ? step(16, 8) : 0)); kid(g, 'ani_' + p[0], 0, 0, 500, t, p[1], 1.3, { jump: t > bk + .85 ? 26 : 4 }); g.restore(); }
    if (t > ka) bowl(g, lerp(CX, 385, given), lerp(FLOOR - 238, FLOOR - 215, given) - 130 * Math.sin(Math.PI * given) - (got ? 6 * Math.abs(Math.sin(t * 5)) : 0), .52 * popIn(t, ka, .25), t); });
  if (t < c - .1) popRich(g, 'b-1', [['Budi ', CREAM], ['LARI!', YEL]], 540, 320, 132, t, at('v15', 7)); balloon(g, 'b-2', ['BUDIII!'], 420, 370, 116, [560, 520], t, bd, mn - .05); if (t > mn - .05 && t < tr - .1) popRich(g, 'b-3', [['Baksoku ', CREAM], ['MANA?', '#FF8A78']], 540, 320, 122, t, mn); if (t > at('v17', 6)) popRich(g, 'b-4', [['Kak Chella ', CREAM], ['TRAKTIR!', YEL]], 540, 320, 108, t, at('v17', 6));
}
// 9. follow: bakso for whoever follows; Budi comes back as well
function followScene(g, t) {
  const s = shot(t, [[0, 540, 800, 1.35, 3, 0], [T.toFollow + .35, 540, 800, 1, 0, .8]]), done = t > T.tap, u = EASE.o(clamp((t - T.tap - .15) / .5, 0, 1)); warung(g, s, t, 1); lay(g, s, .85, () => gerobak(g, 540, 1175, .8, t)); hud(g, () => rays(g, 540, 900, t, '#FFF1B8', .16));
  lay(g, s, 1, () => { kid(g, 'ani_' + (done ? 'cheer' : 'wave'), 205, FLOOR, 440, t, done ? T.tap : T.btn, 1.3, { jump: done ? 20 : 5 }); if (u > 0) kid(g, 'budi_give', lerp(1350, 880, u), FLOOR, 440, t, T.tap + .5, 0, { jump: 20 }); kid(g, 'chella_give', 540, FLOOR + 10, 500, t, T.btn, 2, { jump: 7 }); bowl(g, 540, FLOOR - 205, .5, t); });
  popRich(g, 'f-1', [['Mau ditraktir', CREAM]], 540, 270, 104, t, T.toFollow + .5); popRich(g, 'f-2', [['BAKSO?', YEL]], 540, 405, 136, t, T.toFollow + .65); balloon(g, 'f-3', ['Aku juga!'], 850, 690, 64, [885, 785], t, T.tap + .45);
  const k = popIn(t, T.btn, .25) * (1 + .04 * Math.sin((t - T.btn) * 6)); if (k > 0) { g.save(); g.translate(540, 535); g.scale(k * (1 - .1 * pulse(t, T.tap - .1, .3)), k); g.fillStyle = done ? GRN : '#2F7DE1'; g.beginPath(); g.roundRect(-290, -66, 580, 132, 34); g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); rich(g, 'f-b', [[done ? 'Diikuti!' : '+ Follow', CREAM]], 0, 28, 82); g.restore(); if (done) flecks(g, t, T.tap, [540, 535], [YEL, RED, COLB, CREAM], 34, 1.6); }
}
const DRAW = { klaim: klaimScene, cek: cekScene, curiga: curigaScene, lima: limaScene, cara: caraScene, janji: janjiScene, hitung: hitungScene, kabur: kaburScene, follow: followScene };
const TRANS = { cek: ['zoom', .5], curiga: ['iris', .9], lima: ['whip', .42], cara: ['drop', .6], janji: ['tear', .6], hitung: ['whipL', .42], kabur: ['zoom', .4], follow: ['whip', .42] };   // no two neighbours change alike
function renderFilm(t) {
  TXT = []; const g = MAIN, i = sceneAt(t), [ty, D] = TRANS[SC[i][0]] || ['', 1], u = i ? clamp((t - SC[i][1]) / D, 0, 1) : 1; let sx = 0, sy = 0; for (const [a, m] of [[at('v03', 3), 9], [at('v04', 4), 8], [at('v05', 8), 10], [T.minggu, 9], [at('v09', 19), 9], [at('v10', 7), 16], [at('v14', 2) - .1, 6]]) { const q = shake(t, a, m); sx += q[0]; sy += q[1]; }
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
  for (let i = 0; i < 6; i++) if (i) E(.05 + i * .42, 'pop'); p('v01', 10, 'pop'); p('v02', 3, 'pop'); p('v02', 6, 'slapS'); for (let i = 0; i < 3; i++) E(at('v03', 1) + i * .22, 'tick'); p('v03', 3, 'stamp');
  p('v04', 4, 'stamp'); E(at('v04', 4) + .05, 'chime', { m: 0 }); p('v05', 0, 'pop'); for (let i = 0; i < 7; i++) E(lerp(at('v04', 1), at('v04', 4) - .45, i / 7), 'page'); E(at('v05', 8) - .25, 'page'); p('v05', 3, 'pop'); p('v05', 7, 'stamp'); p('v05', 8, 'stamp'); E(at('v05', 8) + .05, 'chime', { m: 1 });
  p('v06', 3, 'pop'); p('v07', 5, 'slapS'); T.lima.forEach((t, i) => { E(t, 'slapS'); E(t + .05, 'note', { m: 60 + [0, 4, 7, 12, 16][i] }); }); for (let i = 0; i < 5; i++) E(T.minggu + i * .09, 'pop'); E(T.minggu + .1, 'chime', { m: 1 });
  p('v09', 6, 'pop'); p('v09', 9, 'hop'); p('v09', 12, 'pop'); p('v09', 16, 'hop'); E(at('v09', 16) + .45, 'pop'); p('v09', 19, 'stamp'); E(at('v09', 19) + .05, 'chime', { m: 1 });
  p('v10', 2, 'pop'); p('v10', 7, 'boom', { s: .4 }); for (let i = 0; i < 8; i++) E(at('v10', 8) + .35 + i * .09, 'pop'); E(at('v10', 8) + .3, 'chime', { m: 1 }); p('v11', 1, 'pop'); p('v12', 1, 'slapS');
  for (let t = at('v13', 3); t < at('v13', 5) - .1; t += .4) E(t, 'tick'); p('v13', 5, 'wrong'); p('v14', 0, 'pop'); E(at('v14', 2) + .05, 'slap'); p('v14', 5, 'pop'); E(at('v14', 5) + .5, 'wrong'); for (let i = 0; i < 6; i++) E(at('v13') + .3 + i * .38, 'tick', { pan: -.3 - i * .1 });
  p('v15', 1, 'pop'); for (let i = 0; i < 11; i++) E(at('v15', 3) + i * .2, 'hop', { pan: Math.min(.8, i * .08) }); p('v15', 7, 'slapS');
  for (let i = 0; i < 12; i++) E(at('v16') + .15 + i * .16, 'hop', { pan: -.6 + i * .12 }); E(at('v16', 2), 'swish', { d: .6 }); p('v16', 3, 'pop'); p('v16', 4, 'slapS'); for (let i = 0; i < 8; i++) E(at('v16', 4) + i * .17, 'hop', { pan: .7 - i * .18 });
  p('v17', 3, 'pop'); p('v17', 6, 'slapS'); E(at('v17', 7) + .7, 'chime', { m: 1 }); E(T.tap + .5, 'pop'); E(T.btn, 'pop'); E(T.tap, 'coin'); E(T.tap + .05, 'chime', { m: 0 });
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
