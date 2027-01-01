// HAWREIREI — cerita "Amplop rahasia (1.089)". 9:16, paper world, Ani, Budi, Pak Guru. Naskah: naskah.md.
// Any three digits whose first and last differ by at least 2: reverse and subtract, reverse and add = 1089 (checked for every such number).
// Timing: at('v03', 2) = the moment word 2 of line v03 starts, from vo/el/align.json when the voice exists, otherwise from a draft pace.
let VO_OFF = 0.3, ALIGN = null, CAPS = [], DUR = 0, T = {};
const LINES = {
  v01: 'Ani sudah menulis jawabannya. Padahal Budi belum memilih angka!',
  v02: 'Pilih tiga angka, bebas!',
  v03: 'Tujuh, empat, dua! Mustahil ketebak.',
  v04: 'Balik, lalu kurangi. Empat ratus sembilan puluh lima.',
  v05: 'Balik lagi, lalu tambahkan. Seribu delapan puluh sembilan!',
  v06: 'Ani buka amplop... Seribu delapan puluh sembilan! Kok sama?',
  v07: 'Kebetulan! Coba delapan, tiga, satu. Seribu delapan puluh sembilan lagi!',
  v08: 'Rahasianya, hasilnya selalu seribu delapan puluh sembilan. Asal angka depan dan belakang selisihnya minimal dua.',
  v09: 'Budi langsung menantang Pak Guru. Kalau salah, aku traktir bakso!',
  v10: 'Pak Guru pilih... Tiga, tiga, tiga.',
  v11: 'Hasilnya nol! Akhirnya Budi traktir juga.',
  v12: 'Follow, sebelum Budi bangkrut!',
};
const SAY = {   // caption parts: [text, first word]
  v01: [['Ani sudah menulis jawabannya.', 0], ['Padahal Budi belum memilih angka!', 4]],
  v02: [['“Pilih 3 angka, bebas!”', 0]],
  v03: [['“7, 4, 2!', 0], ['Mustahil ketebak.”', 3]],
  v04: [['Balik, lalu kurangi.', 0], ['495.', 3]],
  v05: [['Balik lagi, lalu tambahkan.', 0], ['1.089!', 4]],
  v06: [['Ani buka amplop…', 0], ['1.089!', 3], ['“Kok sama?!”', 7]],
  v07: [['“Ah, kebetulan!', 0], ['Coba 8, 3, 1.”', 1], ['1.089 lagi!', 5]],
  v08: [['Rahasianya, hasilnya selalu 1.089.', 0], ['Asal angka depan dan belakang selisihnya minimal 2.', 7]],
  v09: [['Budi langsung menantang Pak Guru.', 0], ['“Kalau salah, aku traktir bakso!”', 5]],
  v10: [['Pak Guru pilih…', 0], ['“3, 3, 3.”', 3]],
  v11: [['Hasilnya nol!', 0], ['Akhirnya Budi traktir juga.', 2]],
  v12: [['Follow, sebelum Budi bangkrut!', 0]],
};
const syl = w => /k-pop/i.test(w) ? 2 : Math.max(1, (w.toLowerCase().match(/[aiueo]/g) || []).length - (/(ai|au|oi)$/.test(w.toLowerCase().replace(/[^a-z]/g, '')) ? 1 : 0));
const wordsOf = id => LINES[id].split(/\s+/);
function draftAlign() {   // an unhurried storyteller: 6 syllables a second, long breaths before each turn
  const RATE = 6, GAP = { v03: .5, v05: .6, v06: .5, v07: .4, v08: 3, v09: .1, v10: .1, v11: .9 }, out = []; let t = 0;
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
  T = { pull0: -1, toHitung: at('v04') - .6, toBuka: at('v06') - .5, toLagi: at('v07') - .4, toRahasia: at('v08') - .5, toGuru: at('v09') - .5, toFollow: at('v12') - .6, btn: at('v12') + .1, tap: e('v12') + .35 };
  DUR = Math.ceil((e('v12') + 2.1) * 24) / 24; window.DUR = DUR;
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
function buildCam() { SC = [['janji', -9], ['hitung', T.toHitung], ['buka', T.toBuka], ['lagi', T.toLagi], ['rahasia', T.toRahasia], ['guru', T.toGuru], ['follow', T.toFollow]]; }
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
const SUPER = '#7B2D3B', tile = (g, x, y, d, sz, col = CREAM, rot = 0, k = 1) => { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.fillStyle = 'rgba(20,10,10,.3)'; g.beginPath(); g.roundRect(-sz * .46, -sz * .5 + 10, sz * .92, sz, sz * .16); g.fill(); g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = sz * .045; g.beginPath(); g.roundRect(-sz * .46, -sz * .5, sz * .92, sz, sz * .16); g.fill(); g.stroke(); g.font = `${sz * .84}px Lilita`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = col === CREAM || col === YEL ? C.ink : CREAM; g.fillText(d, 0, sz * .3); g.restore(); };
function amplop(g, x, y, k, o = {}) {   // the sealed envelope, 560 × 360, centre at x,y; open 0…1 lifts the flap, out 0…1 raises the card
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(k, k); g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = 9; const op = o.open || 0, flap = s => { g.beginPath(); g.moveTo(-280, -180); g.lineTo(0, -180 + 215 * s); g.lineTo(280, -180); g.closePath(); g.fillStyle = s < 0 ? '#C79A5A' : '#EBC27E'; g.fill(); g.stroke(); };
  g.fillStyle = '#B98746'; g.beginPath(); g.roundRect(-280, -180, 560, 360, 18); g.fill(); g.stroke(); if (op > .5) flap(1 - 2 * op);
  if (o.out > 0) { g.save(); g.translate(0, -20 - 250 * o.out); g.fillStyle = '#FFFDF6'; g.beginPath(); g.roundRect(-240, -150, 480, 300, 16); g.fill(); g.stroke(); g.font = '190px Lilita'; g.textAlign = 'center'; g.fillStyle = RED; g.fillText('1.089', 0, 55); noteText(g, 'kartu', '1.089', -220, -110, 220, 70); TXT[TXT.length - 1].pass = true; g.restore(); }
  g.fillStyle = '#E0B36C'; g.beginPath(); g.moveTo(-280, -172); g.lineTo(-20, 20); g.lineTo(20, 20); g.lineTo(280, -172); g.lineTo(280, 162); g.quadraticCurveTo(280, 180, 262, 180); g.lineTo(-262, 180); g.quadraticCurveTo(-280, 180, -280, 162); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(-272, 172); g.lineTo(-60, 0); g.moveTo(272, 172); g.lineTo(60, 0); g.stroke(); g.lineWidth = 9;
  if (op <= .5) { flap(1 - 2 * op); g.fillStyle = RED; g.beginPath(); g.arc(0, 32 - 200 * op, 56, 0, 7); g.fill(); g.stroke(); g.font = '78px Lilita'; g.textAlign = 'center'; g.fillStyle = CREAM; g.fillText('?', 0, 60 - 200 * op); } g.restore();
}
function panggung(g, s, t) {   // a little magic stage
  lay(g, s, .35, () => { g.fillStyle = '#4A1730'; g.fillRect(-900, -900, 2900, 3800); for (let i = -6; i < 17; i++) { const x = i * 100 + Math.sin(t * .8 + i) * 8, q = g.createLinearGradient(x, 0, x + 100, 0); q.addColorStop(0, '#8E2A3E'); q.addColorStop(.5, '#B33A4B'); q.addColorStop(1, '#6E1F34'); g.fillStyle = q; g.fillRect(x, -900, 101, 2500); } for (let i = -4; i < 14; i++) { g.fillStyle = i % 2 ? '#E2A93B' : '#C98B2B'; g.beginPath(); g.ellipse(i * 130, 40, 72, 92, 0, 0, Math.PI); g.fill(); } g.fillStyle = '#E2A93B'; g.fillRect(-900, -900, 2900, 944); g.fillStyle = '#C98B2B'; g.fillRect(-900, 30, 2900, 14); });
  lay(g, s, .6, () => { g.fillStyle = 'rgba(255,236,170,.17)'; for (const [a, b] of [[-150, .5], [1230, -.5]]) { g.beginPath(); g.moveTo(a - 30, -250); g.lineTo(a + 30, -250); g.lineTo(540 + b * 200 + 420 + Math.sin(t) * 50, 1500); g.lineTo(540 + b * 200 - 420 + Math.sin(t) * 50, 1500); g.fill(); } });
  lay(g, s, .8, () => { g.fillStyle = '#9B6A3C'; g.fillRect(-900, 1240, 2900, 1600); g.fillStyle = '#7A4E2C'; g.fillRect(-900, 1236, 2900, 10); g.fillStyle = 'rgba(255,236,170,.2)'; g.beginPath(); g.ellipse(540, 1330, 620, 80, 0, 0, 7); g.fill(); });
}
const bintang = (g, t, n, cx, cy, r) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + t * .3, q = r * (.6 + .5 * hash(i)), z = 9 + 15 * Math.abs(Math.sin(t * 3 + i)); g.save(); g.translate(cx + Math.cos(a) * q, cy + Math.sin(a) * q * .8); g.fillStyle = '#FFE28A'; g.beginPath(); for (let k = 0; k < 8; k++) { const w = k * Math.PI / 4, l = k % 2 ? z * .35 : z; g.lineTo(Math.cos(w) * l, Math.sin(w) * l); } g.fill(); g.restore(); } };
// 1. classroom: the envelope is there before the question
function janjiScene(g, t) {
  const bd = at('v01', 4) - .1, an = at('v02') - .12, bu = at('v03') - .12, mu = at('v03', 3) - .1, s = shot(t, [[-9, 540, 800, 1.12, -2, 0], [.1, 540, 800, 1.02, 0, .8], [at('v01', 2), 520, 860, 1.4, 2.5, 1], [bd, 850, 850, 1.7, -4, 0], [an, 250, 850, 1.65, 4, 0], [bu, 760, 820, 1.3, -3, .3], [mu, 830, 850, 1.75, 3, .3]]);
  kelas(g, s, t); if (t < bd) hud(g, () => rays(g, 540, 800, t, '#FFF1B8', .35));
  const b = pose(t, [['scratch', 0], ['wow', bd], ['think', an], ['cheer', bu], ['give', mu]]), a = pose(t, [['give', 0], ['idle', bd], ['idea', an], ['idle', bu]]);
  lay(g, s, 1, () => { kid(g, 'ani_' + a[0], 235, FLOOR, 540, t, a[1], 1.3, { jump: says(t, 'v02') || 5 }); kid(g, 'budi_' + b[0], 850, FLOOR, 540, t, b[1], 0, { jump: says(t, 'v03') || 5 }); if (t < an) { amplop(g, 540, 850 + Math.sin(t * 2.4) * 16, .62 * (1 + .1 * pulse(t, at('v01', 3), .6)), { rot: Math.sin(t * 1.7) * .07 }); bintang(g, t, 9, 540, 850, 260); } else amplop(g, 300, 1030, .28, { rot: -.1 }); }); meja(g, s);
  if (t < bd) rich(g, 'j-t', [['Jawabannya ', C.ink], ['SUDAH ADA?', RED]], 540, 310, 86); else if (t < an) popRich(g, 'j-b', [['Angkanya ', C.ink], ['BELUM!', RED]], 540, 310, 110, t, at('v01', 6));
  balloon(g, 'j-1', ['Pilih 3 angka,', 'BEBAS!'], 560, 370, 92, [520, 560], t, an + .05, bu); if (t > bu) [7, 4, 2].forEach((d, i) => { const k = popIn(t, at('v03', i), .2); tile(g, 340 + i * 200, 370, d, 190, [RED, CREAM, COLB][i], (i - 1) * .06 + .02 * Math.sin(t * 3 + i), k); });
}
// 2. on stage: digits swap places, the sum grows downwards, the lens follows
const ROW = [330, 510, 740, 920, 1150], PX = i => 455 + (i - 1) * 165;
function hitungScene(g, t) {
  const b1 = at('v04'), k1 = at('v04', 2), r1 = at('v04', 3), b2 = at('v05'), k2 = at('v05', 3), r2 = at('v05', 4), s = shot(t, [[0, 540, 560, 1.1, 0, 0], [k1 - .1, 540, 600, 1.14, -2, .5], [b2 - .25, 540, 960, 1.14, 2, .7], [k2, 540, 990, 1.1, -1, .5], [r2 - .05, 540, 1000, 1.2, 0, .2]]);
  panggung(g, s, t); if (t > r2) hud(g, () => rays(g, 540, 980, t, '#FFF1B8', .35));
  lay(g, s, 1, () => { const X = i => PX(i) + 90, line = (y, t0) => { const u = clamp((t - t0) / .3, 0, 1); if (u > 0) { g.strokeStyle = C.ink; g.lineCap = 'round'; g.lineWidth = 20; g.beginPath(); g.moveTo(230, y); g.lineTo(230 + 590 * u, y); g.stroke(); g.strokeStyle = CREAM; g.lineWidth = 10; g.stroke(); } }, op = (c, y, t0) => { const k = popIn(t, t0, .2); if (k > 0) { g.save(); g.translate(225, y); g.scale(k, k); rich(g, 'op' + c, [[c, YEL]], 0, 50, 150); g.restore(); } };
    const flip = (n, y0, y1, t0, c) => [...n].forEach((d, i) => { const u = clamp((t - t0 - i * .07) / .6, 0, 1); if (u <= 0) return; const e = EASE.io(u), q = Math.sin(Math.PI * u); tile(g, lerp(X(i), X(2 - i), e), lerp(y0, y1, e) - (i - 1) * 60 * q, d, 150, c[i], 0, 1 + .18 * q); });
    const A = [RED, CREAM, COLB], B = [GRN, CREAM, YEL]; [...'742'].forEach((d, i) => tile(g, X(i), ROW[0], d, 150, A[i])); flip('742', ROW[0], ROW[1], b1, A); op('−', ROW[1], k1); line(625, k1 + .15); [...'495'].forEach((d, i) => tile(g, X(i), ROW[2], d, 150, B[i], 0, popIn(t, r1 + i * .16, .2))); flip('495', ROW[2], ROW[3], b2, B); op('+', ROW[3], k2); line(1035, k2 + .15); [...'1089'].forEach((d, i) => tile(g, X(i - 1), ROW[4], d, 158, RED, .03 * Math.sin(t * 4 + i), popIn(t, r2 + i * .12, .2))); if (t > r2) bintang(g, t, 10, 540, ROW[4], 420); });
  const pa = t > r2 ? 'idea' : 'idle', pb = t > r2 ? 'wow' : t > r1 ? 'think' : 'cheer'; kid(g, 'ani_' + pa, 105, 1560, 330, t, r2, 1.3); kid(g, 'budi_' + pb, 975, 1560, 330, t, r2, 0);
}
// 3. the envelope opens
function bukaScene(g, t) {
  const o = at('v06', 1), r = at('v06', 3), op = EASE.io(clamp((t - o) / .7, 0, 1)), out = EASE.o(clamp((t - r + .12) / .45, 0, 1)), s = shot(t, [[0, 540, 800, 1, 3, 0], [T.toBuka + .3, 540, 900, 1.45, -2, Math.max(.8, r - T.toBuka - .7)], [r - .1, 540, 790, 1.04, 0, .2], [r + .8, 540, 760, 1.15, 1, 1]]);
  panggung(g, s, t); if (t > r - .1) hud(g, () => rays(g, 540, 700, t, '#FFF1B8', .5)); else gelap(g, .75);
  lay(g, s, 1, () => { const sh = t < r ? Math.sin(t * 38) * .012 * op : 0; amplop(g, 540, 980, 1.05, { open: op, out, rot: sh }); if (t > r) bintang(g, t, 14, 540, 720, 440); kid(g, 'ani_' + (t > r ? 'cheer' : 'idea'), 130, 1330, 440, t, t > r ? r : 0, 1.3, { jump: t > r ? 20 : 4 }); kid(g, 'budi_' + (t > r ? 'wow' : 'scratch'), 955, 1330, 440, t, t > r ? r : 0, 0); });
  if (t > r) { popRich(g, 'b-t', [['Kok ', CREAM], ['SAMA?!', YEL]], 540, 300, 140, t, at('v06', 7)); flecks(g, t, r, [540, 760], [YEL, RED, COLB, CREAM], 40, 1.8); }
}
// 4. Budi tries again: a tilted close-up, then the chalkboard does it in two lines
function lagiScene(g, t) {
  const c = at('v07', 1) - .1, n = at('v07', 2), z = at('v07', 4) + .3, r = at('v07', 5);
  if (t < c) { const s = shot(t, [[0, 540, 830, 1.5, -7, 0], [T.toLagi + .1, 540, 840, 1.75, -4, 1]]); kelas(g, s, t); lay(g, s, 1, () => kid(g, 'budi_give', 540, FLOOR, 560, t, at('v07'), 0, { jump: 9 })); balloon(g, 'l-b', ['Kebetulan!'], 540, 350, 110, [590, 500], t, at('v07')); return; }
  const s = shot(t, [[0, 540, 800, 1.18, 4, 0], [c + .05, 540, 800, 1.05, 0, .7], [r - .05, 540, 820, 1.12, -2, .18]]); lay(g, s, 1, () => { g.fillStyle = '#9B6A3C'; g.fillRect(-900, -900, 2900, 3800); g.fillStyle = '#2E5A4C'; g.strokeStyle = C.ink; g.lineWidth = 8; g.fillRect(20, 150, 1040, 1080); g.strokeRect(20, 150, 1040, 1080); g.save(); g.globalAlpha = .09; g.fillStyle = '#FFFFFF'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(120 + hash(i) * 840, 230 + hash(i + 9) * 880, 170, 36, -.3, 0, 7); g.fill(); } g.restore();
    [8, 3, 1].forEach((d, i) => tile(g, 360 + i * 180, 330, d, 165, [RED, CREAM, COLB][i], .02 * Math.sin(t * 3 + i), popIn(t, at('v07', 2 + i), .2)));
    const dt = Math.max(.12, (r - z) / 2); [['831 − 138 = ', '693', z], ['693 + 396 = ', '1.089', z + dt]].forEach(([a, b, t0], i) => { const u = clamp((t - t0) / .35, 0, 1); if (u <= 0) return; g.save(); g.beginPath(); g.rect(40, 440 + i * 150, 1000 * u, 150); g.clip(); rich(g, 'l-' + i, [[a, CREAM], [b, YEL]], 540, 550 + i * 150, 108); g.restore(); });
    kid(g, 'ani_' + (t > r ? 'cheer' : 'idle'), 170, 1330, 360, t, r, 1.3, { jump: t > r ? 18 : 4 }); kid(g, 'budi_' + (t > r ? 'wow' : t > n ? 'cheer' : 'idea'), 910, 1330, 360, t, r, 0); });
  if (t > r - .05) { stampel(g, 'l-s', '1.089 LAGI!', 540, 900, 130, t, r); flecks(g, t, r, [540, 900], [YEL, RED, COLB, CREAM], 30, 1.6); }
}
// 5. the secret under the lamp, then the recap card worth saving
function rahasiaScene(g, t) {
  const sel = at('v08', 2), as = at('v08', 7), dp = at('v08', 9), bl = at('v08', 11), mn = at('v08', 13), rk = WT.v08[15] + .15;
  if (t < as - .15) { const s = shot(t, [[0, 540, 820, 1.35, 3, 0], [T.toRahasia + .2, 540, 800, 1, 0, 1.4], [at('v08', 3), 540, 800, 1.1, -2, .5]]); sorot(g, s, t, 1); lay(g, s, 1, () => { kid(g, 'ani_idea', 300, FLOOR + 50, 560, t, at('v08'), 1.3, { jump: 8 }); kid(g, 'budi_' + (t > sel ? 'wow' : 'think'), 810, FLOOR + 50, 540, t, sel); }); ['742', '831', '963', '520'].forEach((n, i) => { const u = clamp((t - sel + .15 - i * .2) / .5, 0, 1); if (u > 0) { g.save(); g.globalAlpha = Math.min(1, u * 2); rich(g, 'r-' + i, [[n, CREAM], [' → ', CREAM], ['1.089', YEL]], lerp(1500, 540, EASE.o(u)), 235 + i * 108, 92); g.restore(); } }); return; }
  const s = shot(t, [[0, 540, 800, 1.12, -3, 0], [as + .2, 540, 800, 1, 0, .6], [rk, 540, 800, 1.03, 1, .4]]), sl = EASE.io(clamp((t - rk) / .45, 0, 1)); lay(g, s, .6, () => { g.fillStyle = '#5B8FA8'; g.fillRect(-900, -900, 2900, 3800); g.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(hash(i) * 1500 - 200, hash(i + 30) * 1900 - 100, 60 + 120 * hash(i + 60), 0, 7); g.fill(); } });
  lay(g, s, 1, () => { if (sl < 1) { g.save(); g.translate(-1200 * sl, 0); [7, 4, 2].forEach((d, i) => tile(g, 290 + i * 250, 560, d, 230, [RED, CREAM, COLB][i], 0, 1 + .12 * pulse(t, i === 0 ? dp : i === 2 ? bl : -9, .5))); const u = clamp((t - bl) / .4, 0, 1); if (u > 0) { g.strokeStyle = C.ink; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(290, 700); g.quadraticCurveTo(540, 860, 290 + 500 * u, 700 + 60 * Math.sin(Math.PI * u)); g.stroke(); } const k = popIn(t, at('v08', 12), .2); if (k > 0) { g.save(); g.translate(540, 905); g.scale(k, k); rich(g, 'r-s', [['7 − 2 = ', C.ink], ['5', RED]], 0, 0, 120); g.restore(); } stampel(g, 'r-m', 'minimal 2', 540, 1040, 104, t, mn); g.restore(); popRich(g, 'r-d', [['Depan & belakang', CREAM]], 540 - 1200 * sl, 350, 100, t, dp); }
    if (sl > 0) { g.save(); g.translate(1200 * (1 - sl), 0); g.fillStyle = 'rgba(20,10,10,.3)'; g.beginPath(); g.roundRect(88, 232, 920, 1010, 30); g.fill(); g.fillStyle = '#FFFDF6'; g.strokeStyle = C.ink; g.lineWidth = 9; g.beginPath(); g.roundRect(80, 215, 920, 1010, 30); g.fill(); g.stroke(); rich(g, 'k-t', [['Rahasia ', C.ink], ['1.089', RED]], 540, 335, 100); [['1', 'Pilih 3 angka', '742'], ['2', 'Balik, besar − kecil', '742 − 247 = 495'], ['3', 'Balik lagi, tambah', '495 + 594 = 1.089']].forEach(([n, a, b], i) => { const y = 480 + i * 205; g.fillStyle = [COLB, GRN, RED][i]; g.beginPath(); g.arc(170, y, 50, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); rich(g, 'k-n' + i, [[n, CREAM]], 170, y + 24, 66); rich(g, 'k-a' + i, [[a, C.ink]], 250, y + 4, 66, 'left'); rich(g, 'k-b' + i, [[b, C.ink]], 250, y + 82, 74, 'left'); }); rich(g, 'k-s', [['Depan & belakang beda minimal 2', C.ink]], 540, 1150, 56); g.restore(); } });
}
// 6. at the bakso cart: the teacher picks 333
function guruScene(g, t) {
  const sa = at('v09', 5), pg = at('v10') - .12, p3 = at('v10', 3), h = at('v11') - .1, no = at('v11', 1), ak = at('v11', 2), s = shot(t, [[0, 540, 800, 1.2, 4, 0], [T.toGuru + .1, 540, 800, 1, 0, .8], [sa - .12, 215, 850, 1.7, -5, 0], [pg, 620, 800, 1.35, 3, 0], [p3 + .3, 620, 810, 1.55, 0, 1.4], [h, 540, 800, 1, 0, .2], [no, 215, 850, 1.75, -4, .18], [ak - .05, 540, 800, .97, 0, .3]]);
  warung(g, s, t, 0); lay(g, s, .85, () => gerobak(g, 420, 1185, .95, t));
  const b = pose(t, [['idea', 1], ['cheer', sa], ['idle', pg], ['wow', no], ['sad', ak + .35]]); lay(g, s, 1, () => { kid(g, 'ani_' + (t > no ? 'cheer' : t > p3 ? 'wow' : 'idle'), 915, FLOOR, 470, t, t > no ? no : p3, 1.3, { jump: t > no ? 20 : 4 }); host(g, t > ak ? 'cheer' : t > h ? 'thumbs' : t > pg ? 'present' : t > sa ? 'neutral' : 'neutral', 630, FLOOR - 8, 620, t); kid(g, 'budi_' + b[0], 205, FLOOR, 500, t, b[1], 0, { jump: says(t, 'v09', 5) || 4 });
    if (t > ak) [[630, .62], [915, .55], [420, .6], [320, .5]].forEach(([x, k], i) => { const u = clamp((t - ak - .25 - i * .13) / .35, 0, 1); if (u > 0) bowl(g, x, lerp(-250, i < 2 ? [1000, 1030][i] : [1150, 1175][i - 2], EASE.i(u)), k, t, i); }); });
  balloon(g, 'g-b', ['Kalau salah,', 'aku TRAKTIR!'], 560, 335, 92, [610, 500], t, sa, pg); if (t > p3 - .05 && t < h) [3, 3, 3].forEach((d, i) => tile(g, 340 + i * 200, 320, d, 185, [RED, CREAM, COLB][i], .03 * Math.sin(t * 3 + i), popIn(t, at('v10', 3 + i), .2)));
  if (t > h && t < ak) popRich(g, 'g-n', [['333 − 333 = ', CREAM], ['0', YEL]], 540, 320, 124, t, h + .05); if (t > ak) popRich(g, 'g-t', [['Budi ', CREAM], ['TRAKTIR!', YEL]], 540, 310, 132, t, ak + .1);
}
// 7. follow
function followScene(g, t) {
  const s = shot(t, [[0, 540, 800, 1.3, 3, 0], [T.toFollow + .35, 540, 800, 1, 0, .8]]), done = t > T.tap; panggung(g, s, t); hud(g, () => rays(g, 540, 900, t, '#FFF1B8', .25));
  lay(g, s, 1, () => { host(g, done ? 'thumbs' : 'wave', 540, FLOOR, 510, t); kid(g, 'ani_' + (done ? 'cheer' : 'wave'), 855, FLOOR, 440, t, done ? T.tap : T.btn, 1.3, { jump: done ? 20 : 5 }); kid(g, 'budi_' + (done ? 'cheer' : 'sad'), 225, FLOOR, 440, t, done ? T.tap : T.btn, 0, { jump: done ? 20 : 4 }); if (!done) bowl(g, 225, FLOOR - 190, .46, t); });
  popRich(g, 'f-1', [['Selamatkan', CREAM]], 540, 270, 108, t, T.toFollow + .45); popRich(g, 'f-2', [['dompet BUDI!', YEL]], 540, 400, 124, t, T.toFollow + .6);
  const k = popIn(t, T.btn, .25) * (1 + .04 * Math.sin((t - T.btn) * 6)); if (k > 0) { g.save(); g.translate(540, 535); g.scale(k * (1 - .1 * pulse(t, T.tap - .1, .3)), k); g.fillStyle = done ? GRN : '#2F7DE1'; g.beginPath(); g.roundRect(-290, -66, 580, 132, 34); g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); rich(g, 'f-b', [[done ? 'Diikuti!' : '+ Follow', CREAM]], 0, 28, 82); g.restore(); if (done) flecks(g, t, T.tap, [540, 535], [YEL, RED, COLB, CREAM], 34, 1.6); }
}
const DRAW = { janji: janjiScene, hitung: hitungScene, buka: bukaScene, lagi: lagiScene, rahasia: rahasiaScene, guru: guruScene, follow: followScene };
const TRANS = { hitung: ['drop', .55], buka: ['zoom', .45], lagi: ['whip', .4], rahasia: ['iris', .7], guru: ['tear', .55], follow: ['whipL', .4] };
function renderFilm(t) {
  TXT = []; const g = MAIN, i = sceneAt(t), [ty, D] = TRANS[SC[i][0]] || ['', 1], u = i ? clamp((t - SC[i][1]) / D, 0, 1) : 1; let sx = 0, sy = 0; for (const [a, m] of [[at('v03'), 5], [at('v03', 1), 5], [at('v03', 2), 9], [at('v05', 4), 9], [at('v06', 3), 12], [at('v07', 5), 10], [at('v11', 1), 8]]) { const q = shake(t, a, m); sx += q[0]; sy += q[1]; }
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
  E(.1, 'spark'); p('v01', 3, 'pop'); p('v01', 6, 'slapS'); p('v02', 0, 'pop'); for (const k of [0, 1, 2]) p('v03', k, 'slap');
  for (const [v, a, b, c] of [['v04', 0, 2, 3], ['v05', 0, 3, 4]]) { for (let i = 0; i < 3; i++) E(at(v, a) + i * .1, 'hop'); p(v, b, 'slapS'); for (let i = 0; i < (v === 'v05' ? 4 : 3); i++) E(at(v, c) + i * .14, 'note', { m: [67, 72, 76, 79][i] }); } E(at('v05', 4) + .5, 'chime', { m: 0 });
  p('v06', 1, 'page'); for (let t = at('v06', 1) + .2; t < at('v06', 3) - .15; t += .16) E(t, 'slapS', { s: .3 }); p('v06', 3, 'stamp'); E(at('v06', 3) + .05, 'chime', { m: 1 }); E(at('v06', 3) + .4, 'spark');
  p('v07', 0, 'pop'); for (const k of [2, 3, 4]) p('v07', k, 'slapS'); E(at('v07', 4) + .3, 'page'); p('v07', 5, 'stamp'); E(at('v07', 5) + .05, 'chime', { m: 1 }); for (let i = 0; i < 4; i++) E(at('v08', 2) + i * .2, 'pop'); p('v08', 9, 'pop'); p('v08', 11, 'pop'); p('v08', 13, 'slapS'); E(WT.v08[15] + .2, 'page');
  p('v09', 5, 'pop'); for (const k of [3, 4, 5]) p('v10', k, 'slap'); p('v11', 1, 'wrong'); for (let i = 0; i < 4; i++) E(at('v11', 2) + .55 + i * .13, 'slapS'); E(T.btn, 'pop'); E(T.tap, 'coin'); E(T.tap + .05, 'chime', { m: 0 });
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
