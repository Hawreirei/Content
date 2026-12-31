// HAWREIREI — cerita "Satu pizza besar atau dua yang kecil?" (tahun baru 2027). 9:16, paper world, Ani, Budi and Kakek. Naskah: naskah.md.
// Diameters 30 and 20: a round pizza fills the same share of its square box, so areas compare as 30² = 900 against 2 × 20² = 800.
// Timing: at('v03', 3) = the moment word 3 of line v03 starts, from vo/el/align.json when the voice exists, otherwise from a slow draft pace.
let VO_OFF = 0.3, ALIGN = null, CAPS = [], DUR = 0, T = {};
const LINES = {
  v01: 'Pizza besar satu, atau pizza kecil dua? Harganya sama.',
  v02: 'Ani pilih yang besar. Budi... pilih dua yang kecil.',
  v03: 'Ani ketawa. Kamu rugi, Bud!',
  v04: 'Yang besar, lebarnya tiga puluh senti. Yang kecil, dua puluh senti.',
  v05: 'Rugi? Dua puluh tambah dua puluh, empat puluh! Lebih banyak, dong.',
  v06: 'Ani menggeleng. Pizza itu dihitung luasnya, Bud. Bukan lebarnya.',
  v07: 'Lihat kotaknya. Tiga puluh kali tiga puluh, sembilan ratus. Dua puluh kali dua puluh, empat ratus. Dua kotak... delapan ratus.',
  v08: 'Satu pizza besar, lebih banyak daripada dua pizza kecil!',
  v09: 'Budi cuma senyum. Aku tahu, kok. Tadi cuma bercanda.',
  v10: 'Lho? Terus, kenapa pilih dua?',
  v11: 'Budi menunjuk ke seberang jalan. Ada seorang kakek. Dari pagi... belum makan.',
  v12: 'Satu buat aku. Satu lagi... buat Kakek.',
  v13: 'Ani terdiam. Lalu... membuka pizzanya.',
  v14: 'Yang besar ini, buat kita bertiga! Budi... ambil duluan.',
  v15: 'Di hitungan, Budi memang rugi. Tapi malam itu, semuanya kenyang.',
  v16: 'Selamat tahun baru. Mari jadi lebih baik, di dua ribu dua puluh tujuh.',
};
const SAY = {   // caption parts: [text, first word]
  v01: [['Pizza besar satu, atau pizza kecil dua?', 0], ['Harganya sama.', 7]],
  v02: [['Ani pilih yang besar.', 0], ['Budi… pilih dua yang kecil.', 4]],
  v03: [['Ani ketawa.', 0], ['“Kamu rugi, Bud!', 2]],
  v04: [['Yang besar, lebarnya 30 cm.', 0], ['Yang kecil, 20 cm.”', 6]],
  v05: [['“Rugi?', 0], ['20 tambah 20, 40!', 1], ['Lebih banyak, dong.”', 8]],
  v06: [['Ani menggeleng.', 0], ['“Pizza itu dihitung luasnya, Bud.', 2], ['Bukan lebarnya.', 7]],
  v07: [['Lihat kotaknya.', 0], ['30 × 30, 900.', 2], ['20 × 20, 400.', 9], ['Dua kotak… 800.', 16]],
  v08: [['Satu pizza besar, lebih banyak daripada dua pizza kecil!”', 0]],
  v09: [['Budi cuma senyum.', 0], ['“Aku tahu, kok.', 3], ['Tadi cuma bercanda.”', 6]],
  v10: [['“Lho? Terus, kenapa pilih dua?”', 0]],
  v11: [['Budi menunjuk ke seberang jalan.', 0], ['Ada seorang kakek.', 5], ['Dari pagi… belum makan.', 8]],
  v12: [['“Satu buat aku.', 0], ['Satu lagi… buat Kakek.”', 3]],
  v13: [['Ani terdiam.', 0], ['Lalu… membuka pizzanya.', 2]],
  v14: [['“Yang besar ini, buat kita bertiga!”', 0], ['Budi… ambil duluan.', 6]],
  v15: [['Di hitungan, Budi memang rugi.', 0], ['Tapi malam itu, semuanya kenyang.', 5]],
  v16: [['Selamat tahun baru.', 0], ['Mari jadi lebih baik, di 2027.', 3]],
};
const syl = w => /k-pop/i.test(w) ? 2 : Math.max(1, (w.toLowerCase().match(/[aiueo]/g) || []).length - (/(ai|au|oi)$/.test(w.toLowerCase().replace(/[^a-z]/g, '')) ? 1 : 0));
const wordsOf = id => LINES[id].split(/\s+/);
function draftAlign() {   // an unhurried storyteller: 6 syllables a second, long breaths before each turn
  const RATE = 6, GAP = { v01: .4, v02: .4, v03: .4, v04: .5, v05: .5, v06: .4, v07: .5, v08: 1, v09: .6, v10: .7, v11: 1, v12: 1.4, v13: .7, v14: 1.2, v15: 1.4 }, out = []; let t = 0;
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
  T = { pull0: -1, toPesan: at('v02') - .7, toUkur: at('v04') - .65, toLuas: at('v06') - .65, toTimbang: at('v08') - .65, toSenyum: at('v09') - .75, toSeberang: at('v11') - .7, toBagi: at('v14') - .6, toHarap: at('v16') - 1, btn: e('v16') + .5, tap: e('v16') + 9 };
  DUR = Math.ceil((e('v16') + 3) * 24) / 24; window.DUR = DUR;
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
function buildCam() { SC = [['pilih', -9], ['pesan', T.toPesan], ['ukur', T.toUkur], ['luas', T.toLuas], ['timbang', T.toTimbang], ['senyum', T.toSenyum], ['seberang', T.toSeberang], ['bagi', T.toBagi], ['harap', T.toHarap]]; }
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
function belakang(g, x, y, k, ani, t) {   // a head seen from behind, close to the lens
  g.save(); g.translate(x, y + Math.sin(t * 2.2 + x) * 7); g.rotate(Math.sin(t * 1.3 + x) * .025); g.scale(k, k); const B = new Path2D(), H = new Path2D(), E = new Path2D(); B.roundRect(-190, 120, 380, 1500, 130); H.ellipse(0, -10, 168, 176, 0, 0, 7); if (ani) { H.moveTo(120, -90); H.bezierCurveTo(300, -170, 330, 90, 230, 210); H.bezierCurveTo(250, 80, 190, 10, 110, 10); } else for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; H.moveTo(Math.cos(a) * 160 + 52, Math.sin(a) * 165 - 10); H.arc(Math.cos(a) * 160, Math.sin(a) * 165 - 10, 48, 0, 7); } for (const q of [-170, 170]) { E.moveTo(q + 36, 30); E.arc(q, 30, 36, 0, 7); }
  g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = '#FFFFFF'; g.stroke(B); g.stroke(E); g.stroke(H); g.lineWidth = 9; g.strokeStyle = C.ink; g.stroke(B); g.stroke(E); g.stroke(H); g.fillStyle = '#FFFFFF'; g.fill(B); g.fillStyle = '#F2A875'; g.fill(E); g.fillRect(-52, 110, 104, 60); g.fillStyle = '#2A2422'; g.fill(H); if (ani) { g.fillStyle = RED; g.beginPath(); g.arc(128, -58, 40, 0, 7); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.arc(-10, -10, 120, 3.7, 4.6); g.stroke(); g.restore();
}
const hud = (g, f) => { g.save(); f(); g.restore(); };
// ---- pizzas, places and the old man of this story. Sizes on screen keep 30 : 20.
function pizza(g, x, y, r, rot = 0, gone = [], sl = 8) {   // from above; gone = slices already taken
  g.save(); g.translate(x, y); g.rotate(rot); const A = i => i * 2 * Math.PI / sl; g.shadowColor = 'rgba(20,10,5,.45)'; g.shadowBlur = 22; g.shadowOffsetY = 14; g.beginPath(); for (let i = 0; i < sl; i++) if (!gone.includes(i)) { g.moveTo(0, 0); g.arc(0, 0, r, A(i), A(i + 1)); g.closePath(); } g.fillStyle = '#D9953F'; g.fill(); g.shadowColor = 'transparent'; g.save(); g.clip(); g.fillStyle = '#C8463A'; g.beginPath(); g.arc(0, 0, r * .87, 0, 7); g.fill(); g.fillStyle = '#F7CE5B'; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i * Math.PI / 20; g.lineTo(Math.cos(a) * r * (.8 + .03 * Math.sin(i * 2.7)), Math.sin(a) * r * (.8 + .03 * Math.sin(i * 2.7))); } g.fill();
  for (let i = 0; i < sl; i++) for (const [d, o, q] of [[.6, .5, .115], [.34, .32, .085]]) { const a = A(i + o), X = Math.cos(a) * r * d, Y = Math.sin(a) * r * d; g.fillStyle = '#C4402F'; g.strokeStyle = '#8E2A1E'; g.lineWidth = r * .014; g.beginPath(); g.arc(X, Y, r * q, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(X - r * .03, Y - r * .03, r * .025, 0, 7); g.fill(); } g.fillStyle = '#4F8A48'; for (let i = 0; i < sl; i++) { const a = A(i + .85); g.save(); g.translate(Math.cos(a) * r * .62, Math.sin(a) * r * .62); g.rotate(a * 3); g.beginPath(); g.ellipse(0, 0, r * .06, r * .028, 0, 0, 7); g.fill(); g.restore(); } g.restore();
  g.lineWidth = Math.max(4, r * .024); g.strokeStyle = C.ink; g.lineJoin = 'round'; for (let i = 0; i < sl; i++) if (!gone.includes(i)) { g.beginPath(); g.arc(0, 0, r, A(i), A(i + 1)); g.stroke(); g.save(); g.globalAlpha *= .4; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(A(i)) * r, Math.sin(A(i)) * r); g.moveTo(0, 0); g.lineTo(Math.cos(A(i + 1)) * r, Math.sin(A(i + 1)) * r); g.stroke(); g.restore(); } g.restore();
}
function potong(g, x, y, k, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = C.ink; g.fillStyle = '#F7CE5B'; g.beginPath(); g.moveTo(0, 90); g.lineTo(-56, -50); g.quadraticCurveTo(0, -76, 56, -50); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#D9953F'; g.beginPath(); g.moveTo(-64, -46); g.quadraticCurveTo(0, -78, 64, -46); g.quadraticCurveTo(70, -76, 50, -82); g.quadraticCurveTo(0, -104, -50, -82); g.quadraticCurveTo(-70, -76, -64, -46); g.fill(); g.stroke(); g.fillStyle = '#C4402F'; for (const [a, b, r] of [[-18, -26, 15], [20, -14, 14], [0, 26, 13]]) { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); } g.restore(); }
function kotak(g, x, y, w, rot = 0) {   // a closed box, seen a little from above
  const h = w * .2; g.save(); g.translate(x, y); g.rotate(rot * D2R); g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = C.ink; g.fillStyle = '#F6E9CF'; g.beginPath(); g.moveTo(-w * .5, 0); g.lineTo(-w * .42, -h * 1.3); g.lineTo(w * .42, -h * 1.3); g.lineTo(w * .5, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = RED; g.beginPath(); g.roundRect(-w * .5, 0, w, h * .75, 6); g.fill(); g.stroke(); g.font = `${h * .8}px Lilita`; g.textAlign = 'center'; g.fillStyle = RED; g.fillText('PIZZA', 0, -h * .35); g.restore();
}
function kotakBuka(g, x, y, w, o, t) {   // the same box while its lid goes up, o 0..1
  if (o <= 0) return kotak(g, x, y, w); const h = w * .2, Y = -h * 1.3, L = lerp(0, Y - w * .3, o); g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = C.ink; const lid = () => { g.fillStyle = o > .5 ? '#E8CFA0' : '#F6E9CF'; g.beginPath(); g.moveTo(-w * .42, Y); g.lineTo(-w * .5, L); g.lineTo(w * .5, L); g.lineTo(w * .42, Y); g.closePath(); g.fill(); g.stroke(); }; if (L < Y) lid();
  g.fillStyle = '#E8CFA0'; g.beginPath(); g.moveTo(-w * .5, 0); g.lineTo(-w * .42, Y); g.lineTo(w * .42, Y); g.lineTo(w * .5, 0); g.closePath(); g.fill(); g.stroke(); g.save(); g.translate(0, Y * .5); g.scale(1, .31); pizza(g, 0, 0, w * .4, .39); g.restore(); if (L >= Y) lid(); g.fillStyle = RED; g.beginPath(); g.roundRect(-w * .5, 0, w, h * .75, 6); g.fill(); g.stroke();
  g.globalAlpha *= clamp(o * 2 - 1, 0, 1) * .6; g.strokeStyle = '#FFF'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = -1; i < 2; i++) { g.beginPath(); for (let k = 0; k < 9; k++) g.lineTo(i * w * .22 + Math.sin(k * .7 - t * 3 + i) * 7, Y * .6 - k * 9); g.stroke(); } g.restore();
}
function api(g, t, L) {   // fireworks: [x, y, radius, start, colour], each repeats every 2.6 s
  g.save(); g.lineCap = 'round'; for (const [x, y, r, t0, c] of L) { const q = ((t - t0) % 2.6 + 2.6) % 2.6; if (t < t0) continue; if (q < .5) { const u = q / .5; g.globalAlpha = .8; g.strokeStyle = '#FFE9B0'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, lerp(y + 700, y, u)); g.lineTo(x, lerp(y + 780, y + 40, u)); g.stroke(); continue; } const u = (q - .5) / 1.6; if (u > 1) continue; const e = EASE.o(u); g.globalAlpha = 1 - u * u; g.strokeStyle = c; g.shadowColor = c; g.shadowBlur = 18; for (let i = 0; i < 22; i++) { const a = i * Math.PI / 11 + x, R = r * (i % 2 ? 1 : .66); g.lineWidth = 9 * (1 - u) + 2; g.beginPath(); g.moveTo(x + Math.cos(a) * R * e * .72, y + Math.sin(a) * R * e * .72 + 70 * u * u); g.lineTo(x + Math.cos(a) * R * e, y + Math.sin(a) * R * e + 90 * u * u); g.stroke(); } g.shadowColor = 'transparent'; } g.restore();
}
const APIS = [[180, 250, 210, -2, '#FFD36B'], [860, 180, 240, -1.1, '#FF8FA0'], [540, 60, 200, -.4, '#8FE0FF'], [1400, 200, 240, -1.7, '#B6F09A'], [1950, 120, 230, -.7, '#FFD36B'], [-300, 160, 230, -.9, '#C9A6FF'], [2450, 240, 210, -1.3, '#FF8FA0']];
function toko(g, s, t) {   // inside the pizza shop on New Year's Eve
  lay(g, s, .55, () => { g.fillStyle = '#7C2F33'; g.fillRect(-900, -900, 2900, 2300); g.fillStyle = 'rgba(0,0,0,.13)'; for (let y = -900, k = 0; y < 1300; y += 62, k++) for (let x = -900 + (k % 2) * 80; x < 2000; x += 160) { g.fillRect(x, y, 150, 5); g.fillRect(x, y, 5, 62); };
    g.save(); g.beginPath(); g.roundRect(330, 330, 420, 420, 18); g.clip(); g.fillStyle = '#1B1E48'; g.fillRect(300, 300, 500, 500); api(g, t, [[440, 430, 100, -2, '#FFD36B'], [640, 480, 110, -.9, '#FF8FA0'], [560, 400, 90, -1.5, '#8FE0FF']]); g.fillStyle = '#0F1130'; for (let i = 0; i < 5; i++) g.fillRect(320 + i * 90, 660 - 60 * hash(i + 4), 84, 200); g.restore(); g.strokeStyle = '#4A2C1C'; g.lineWidth = 20; g.beginPath(); g.roundRect(330, 330, 420, 420, 18); g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(540, 330); g.lineTo(540, 750); g.stroke();
    g.fillStyle = '#2B2A28'; g.strokeStyle = '#4A2C1C'; g.lineWidth = 12; for (const [x, a, b] of [[60, 'BESAR', '1'], [830, 'KECIL', '2']]) { g.fillStyle = '#2B2A28'; g.beginPath(); g.roundRect(x, 400, 190, 190, 12); g.fill(); g.stroke(); g.textAlign = 'center'; g.font = '46px Lilita'; g.fillStyle = '#FFE28A'; g.fillText(a, x + 95, 470); g.font = '80px Lilita'; g.fillStyle = CREAM; g.fillText(b, x + 95, 558); }
    for (let i = 0; i < 21; i++) { const x = -300 + i * 86, y = 170 + 50 * Math.sin(i * .9); g.fillStyle = ['#FFD36B', '#FF8FA0', '#8FE0FF'][i % 3]; g.globalAlpha = .55 + .45 * Math.sin(t * 4 + i * 2); g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); } g.globalAlpha = 1; });
  lay(g, s, 1, () => { g.fillStyle = '#D9B98C'; g.fillRect(-900, 1160, 2900, 1700); g.fillStyle = 'rgba(124,47,51,.55)'; for (let r = 0; r < 9; r++) for (let c = -9; c < 9; c++) if ((r + c) % 2) { const y = r => 1160 + r * 60 + r * r * 16, x = (c, r) => 540 + c * (120 + r * 26); g.beginPath(); g.moveTo(x(c, r), y(r)); g.lineTo(x(c + 1, r), y(r)); g.lineTo(x(c + 1, r + 1), y(r + 1)); g.lineTo(x(c, r + 1), y(r + 1)); g.fill(); } g.fillStyle = 'rgba(43,34,25,.5)'; g.fillRect(-900, 1156, 2900, 7); });
}
function kain(g, s) { lay(g, s, 1, () => { g.fillStyle = '#F4E6C8'; g.fillRect(-900, -900, 2900, 3800); g.fillStyle = 'rgba(200,70,58,.32)'; for (let i = -7; i < 16; i++) { g.fillRect(i * 180, -900, 90, 3800); g.fillRect(-900, i * 180, 2900, 90); } }); }
function malam(g, s, t) {   // the street outside: shop at x ≈ 200, lamp and bench at x ≈ 1700
  lay(g, s, .2, () => { const q = g.createLinearGradient(0, -900, 0, 1150); q.addColorStop(0, '#0E1034'); q.addColorStop(.7, '#2C2A66'); q.addColorStop(1, '#6A4A86'); g.fillStyle = q; g.fillRect(-900, -1500, 3400, 3000); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,244,205,${.3 + .5 * Math.abs(Math.sin(t * 1.3 + i))})`; g.beginPath(); g.arc(-300 + hash(i) * 2000, -500 + hash(i + 90) * 1400, 2 + 3 * hash(i + 50), 0, 7); g.fill(); } }); lay(g, s, .35, () => api(g, t, APIS));
  lay(g, s, .55, () => { for (let i = 0; i < 17; i++) { const x = -700 + i * 190, h = 230 + 260 * hash(i + 5); g.fillStyle = i % 2 ? '#1A1C45' : '#23244F'; g.fillRect(x, 1150 - h, 180, h + 40); g.fillStyle = 'rgba(255,214,120,.8)'; for (let k = 0; k < 6; k++) if (hash(i * 7 + k) > .45) g.fillRect(x + 26 + (k % 2) * 76, 1150 - h + 34 + Math.floor(k / 2) * 74, 34, 42); } });
  lay(g, s, 1, () => { g.fillStyle = '#35335A'; g.fillRect(-900, 1130, 4400, 1800); g.fillStyle = '#57557C'; g.fillRect(-900, 1130, 4400, 26); g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 6; i++) { const x = 760 + i * 95; g.beginPath(); g.moveTo(x, 1160); g.lineTo(x + 52, 1160); g.lineTo(x + 40, 1900); g.lineTo(x - 40, 1900); g.fill(); }
    g.fillStyle = '#7C2F33'; g.strokeStyle = C.ink; g.lineWidth = 8; g.beginPath(); g.rect(-330, 380, 860, 760); g.fill(); g.stroke(); g.fillStyle = '#FFE3A0'; g.shadowColor = '#FFCF6B'; g.shadowBlur = 50; g.fillRect(-250, 640, 440, 330); g.fillRect(270, 600, 190, 540); g.shadowColor = 'transparent'; g.strokeRect(-250, 640, 440, 330); g.strokeRect(270, 600, 190, 540); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? CREAM : '#3F8A5C'; g.beginPath(); g.roundRect(-350 + i * 100, 540, 100, 74, [0, 0, 40, 40]); g.fill(); g.stroke(); } g.fillStyle = '#2B2A28'; g.beginPath(); g.roundRect(-150, 410, 500, 110, 20); g.fill(); g.stroke(); g.font = '84px Lilita'; g.textAlign = 'center'; g.fillStyle = Math.sin(t * 17) > -.95 ? '#FFD36B' : '#A8843C'; g.fillText('PIZZA', 100, 495);
    g.fillStyle = '#2B2A44'; g.fillRect(2032, 330, 20, 830); g.beginPath(); g.moveTo(2042, 330); g.quadraticCurveTo(2040, 250, 1930, 262); g.lineWidth = 18; g.strokeStyle = '#2B2A44'; g.stroke(); const L = g.createLinearGradient(0, 280, 0, 1240); L.addColorStop(0, 'rgba(255,226,140,.6)'); L.addColorStop(1, 'rgba(255,226,140,.05)'); g.fillStyle = L; g.beginPath(); g.moveTo(1880, 285); g.lineTo(1960, 285); g.lineTo(2240, 1260); g.lineTo(1330, 1260); g.fill(); g.fillStyle = '#FFF1B8'; g.beginPath(); g.ellipse(1920, 280, 52, 22, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,226,140,.2)'; g.beginPath(); g.ellipse(1780, 1250, 460, 70, 0, 0, 7); g.fill(); });
}
function bangku(g, x0, x1) { g.strokeStyle = C.ink; g.lineWidth = 7; g.fillStyle = '#6B4526'; for (const x of [x0 + 40, x1 - 60]) { g.beginPath(); g.rect(x, 1080, 22, 160); g.fill(); g.stroke(); } g.fillStyle = '#A96C3E'; for (const y of [880, 940]) { g.beginPath(); g.roundRect(x0, y, x1 - x0, 42, 10); g.fill(); g.stroke(); } g.beginPath(); g.roundRect(x0 - 10, 1056, x1 - x0 + 20, 40, 10); g.fill(); g.stroke(); }
function kakek(g, x, y, k, t, mood) {   // an old street sweeper, sitting; y = seat. mood: 0 tired, 1 happy
  g.save(); g.translate(x, y + Math.sin(t * 1.8) * 2); g.scale(k, k); const P = [], sh = (f, col, w = 8) => { const p = new Path2D(); f(p); P.push([p, col, w]); }, SK = '#D99A6C';
  sh(p => p.roundRect(-94, -20, 92, 170, 30), '#4A5568'); sh(p => p.roundRect(2, -20, 92, 170, 30), '#4A5568'); sh(p => p.roundRect(-112, 136, 104, 40, 20), '#6B4526'); sh(p => p.roundRect(8, 136, 104, 40, 20), '#6B4526'); sh(p => p.roundRect(-112, -240, 224, 260, 66), '#5E8C7A'); sh(p => { p.moveTo(-146, 0 - 300); p.arc(-134, -338, 34, 0, 7); p.moveTo(168, -338); p.arc(134, -338, 34, 0, 7); }, SK); sh(p => p.ellipse(0, -346, 138, 128, 0, 0, 7), SK); sh(p => { p.moveTo(-142, -392); p.quadraticCurveTo(-130, -520, 0, -522); p.quadraticCurveTo(130, -520, 142, -392); p.quadraticCurveTo(0, -430, -142, -392); }, '#6F6A5E');
  g.lineJoin = 'round'; for (const [p, , w] of P) { g.lineWidth = w + 18; g.strokeStyle = '#FFFFFF'; g.stroke(p); } for (const [p, c, w] of P) { g.lineWidth = w; g.strokeStyle = C.ink; g.stroke(p); g.fillStyle = c; g.fill(p); }
  g.fillStyle = '#EDEDEA'; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * 122, -372, 17, 34, q * .2, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); } g.fillStyle = 'rgba(226,110,80,.35)'; for (const q of [-84, 84]) { g.beginPath(); g.arc(q, -308, 24, 0, 7); g.fill(); }
  g.lineCap = 'round'; g.strokeStyle = '#F4F4F0'; g.lineWidth = 15; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 82, -384 + (mood ? 0 : 12)); g.quadraticCurveTo(q * 56, -404, q * 32, -388 - (mood ? 4 : 10)); g.stroke(); } g.strokeStyle = C.ink; if (mood) { g.lineWidth = 9; for (const q of [-56, 56]) { g.beginPath(); g.arc(q, -338, 20, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } } else { const bl = t % 3.4 < .14; g.fillStyle = C.ink; for (const q of [-56, 56]) { g.beginPath(); g.ellipse(q, -344, 13, bl ? 2 : 16, 0, 0, 7); g.fill(); if (!bl) { g.fillStyle = '#FFF'; g.beginPath(); g.arc(q + 5, -350, 5, 0, 7); g.fill(); g.fillStyle = C.ink; } } } g.lineWidth = 4; g.strokeStyle = 'rgba(90,50,25,.55)'; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 92, -350); g.lineTo(q * 108, -358); g.moveTo(q * 92, -338); g.lineTo(q * 108, -336); g.stroke(); }
  g.fillStyle = '#C98658'; g.beginPath(); g.ellipse(0, -318, 20, 14, 0, 0, 7); g.fill(); if (mood) { g.fillStyle = '#8E2A1E'; g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.arc(0, -276, 30, 0, Math.PI); g.closePath(); g.fill(); g.stroke(); } else { g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.arc(0, -240, 26, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); } g.fillStyle = '#F4F4F0'; g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -304); g.quadraticCurveTo(-60, -312, -72, -276); g.quadraticCurveTo(-34, -278, 0, -290); g.quadraticCurveTo(34, -278, 72, -276); g.quadraticCurveTo(60, -312, 0, -304); g.fill(); g.stroke();
  for (const q of [-1, 1]) { const a = new Path2D(); a.moveTo(q * 92, -200); a.quadraticCurveTo(q * 140, -100, q * 54, -56); g.lineWidth = 62; g.strokeStyle = C.ink; g.stroke(a); g.lineWidth = 48; g.strokeStyle = '#5E8C7A'; g.stroke(a); g.fillStyle = SK; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.arc(q * 44, -52, 27, 0, 7); g.fill(); g.stroke(); } g.restore();
}
function sapu(g, x, y) { g.save(); g.translate(x, y); g.rotate(.13); g.strokeStyle = C.ink; g.lineWidth = 6; g.fillStyle = '#C79A5B'; g.beginPath(); g.rect(-9, -560, 18, 420); g.fill(); g.stroke(); g.fillStyle = '#D9B24E'; g.beginPath(); g.moveTo(-24, -150); g.lineTo(24, -150); g.lineTo(76, 0); g.lineTo(-76, 0); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 4; for (let i = -3; i < 4; i++) { g.beginPath(); g.moveTo(i * 6, -140); g.lineTo(i * 20, -6); g.stroke(); } g.restore(); }
const kaca = g => { g.save(); const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, 'rgba(255,190,110,.10)'); q.addColorStop(1, 'rgba(60,40,120,.12)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.restore(); };
// 1. which one? from above
function pilihScene(g, t) {
  const k2 = at('v01', 3), h = at('v01', 7), s = shot(t, [[-9, 540, 800, 1, 0, 0], [.2, 540, 780, 1.1, -5, 1], [k2 - .1, 540, 880, 1.12, 5, .4], [h - .15, 540, 800, 1, 0, .35]]); kain(g, s);
  lay(g, s, 1, () => { pizza(g, 540, 700, 285 * (1 + .04 * pulse(t, at('v01'), .5)), t * .12); for (const [x, i] of [[330, 0], [750, 1]]) pizza(g, x, 1150, 190 * (1 + .06 * pulse(t, k2 + .2 + i * .15, .5)), -t * .15 + i); });
  popRich(g, 'p-t', [['1 BESAR', RED], [' atau ', C.ink], ['2 KECIL?', PEN]], 540, 320, 104, t, -9); if (t > h) stampel(g, 'p-h', 'HARGA SAMA', 540, 975, 96, t, h);
}
// 2. they choose
function pesanScene(g, t) {
  const a = at('v02', 2), b = at('v02', 5), r = at('v03', 2), l = at('v03'), s = shot(t, [[0, 540, 780, 1, 0, 0], [at('v02') - .1, 790, 900, 1.6, 4, .3], [at('v02', 4) - .1, 290, 900, 1.6, -4, .3], [l - .15, 540, 800, 1, 0, .3], [r - .1, 780, 900, 1.45, 5, .3]]); toko(g, s, t);
  lay(g, s, 1, () => { kid(g, 'budi_' + (t > b ? 'give' : 'think'), 260, FLOOR + 40, 560, t, b, 0, { jump: t > b && t < l ? 12 : 4 }); kid(g, 'ani_' + (t > l ? 'cheer' : t > a ? 'give' : 'idea'), 810, FLOOR + 40, 560, t, t > l ? l : a, 1.3, { jump: t > l ? 24 : 6 }); const u = EASE.o(clamp((t - a) / .3, 0, 1)), v = i => EASE.o(clamp((t - b - i * .25) / .3, 0, 1)); if (t > a) kotak(g, t > l ? 860 : 810, lerp(-200, t > l ? 1290 : 1130, u), 330); for (const i of [0, 1]) if (t > b + i * .25) kotak(g, 260, lerp(-200, 1130 - i * 54, v(i)), 220, i ? 4 : 0); if (s.z < 1.2) nameTag(g, 'b', 'Budi', 260, FLOOR + 80, COLB, 46); if (s.z < 1.2 && t < l) nameTag(g, 'a', 'Ani', 810, FLOOR + 90, COLA, 46); });
  balloon(g, 'q-1', ['Kamu rugi, Bud!'], 520, 380, 96, [620, 560], t, r);
}
const pita = (g, x0, x1, y, u, lab, col) => { const x = lerp(x0, x1, u); g.fillStyle = '#F2C832'; g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.rect(x0, y - 26, x - x0, 52); g.fill(); g.stroke(); g.lineWidth = 4; for (let q = x0 + 19; q < x - 4; q += 19) { g.beginPath(); g.moveTo(q, y - 26); g.lineTo(q, y - 26 + (Math.round((q - x0) / 19) % 5 ? 16 : 30)); g.stroke(); } if (u >= 1) { nameTag(g, lab, lab, (x0 + x1) / 2, y - 70, col, 60); } };   // tape measure, 19 px = 1 cm
// 3. the tape measure, and Budi's argument
function ukurScene(g, t) {
  const a = at('v04', 2), b = at('v04', 6), c = at('v05') - .12, j = at('v05', 6), d = at('v05', 8) - .1;
  if (t < c) { const s = shot(t, [[0, 540, 560, 1.4, 6, 0], [a, 540, 620, 1.3, 0, .8], [b - .1, 540, 1030, 1.35, -4, .4]]); kain(g, s); lay(g, s, 1, () => { pizza(g, 540, 620, 285, .2); pizza(g, 330, 1110, 190, .5); pizza(g, 750, 1110, 190, 1); if (t > a) pita(g, 255, 825, 620, EASE.io(clamp((t - a) / .7, 0, 1)), '30 cm', RED); if (t > b) for (const x of [330, 750]) pita(g, x - 190, x + 190, 1110, EASE.io(clamp((t - b) / .6, 0, 1)), '20 cm', PEN); }); return; }
  const s = shot(t, [[c, 540, 880, 1.8, -6, 0], [at('v05', 1) - .15, 540, 800, 1, 0, .25], [d, 540, 880, 1.5, 4, .2]]); g.fillStyle = '#4F86B5'; g.fillRect(0, 0, W, H); rays(g, 540, 900, t * 3, '#8FC0E8', .5);
  lay(g, s, 1, () => kid(g, 'budi_' + pose(t, [['wow', 0], ['idea', at('v05', 1)], ['cheer', j]])[0], 540, FLOOR + 40, 600, t, t > j ? j : c, 0, { jump: t > j ? 24 : 8 })); if (t > at('v05', 1) && t < d) hud(g, () => { const u = EASE.o(clamp((t - at('v05', 1)) / .3, 0, 1)), v = EASE.o(clamp((t - at('v05', 4)) / .3, 0, 1)); for (const [x, q, i] of [[150, u, 0], [540, v, 1]]) if (q > 0) { g.fillStyle = '#F2C832'; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.rect(x, 400, 390 * q, 74); g.fill(); g.stroke(); if (q >= 1) rich(g, 'u-' + i, [['20', C.ink]], x + 195, 460, 62); } if (t > j) stampel(g, 'u-40', '40 cm!', 540, 300, 118, t, j, PEN); });
  if (t > d) popRich(g, 'u-l', [['40', YEL], [' > ', CREAM], ['30', CREAM]], 540, 340, 160, t, d);
}
// 4. no: count the squares of the boxes
function luasScene(g, t) {
  const c = at('v07') - .15;
  if (t < c) { const s = shot(t, [[0, 700, 860, 1.3, -4, 0], [T.toLuas + .5, 790, 890, 1.65, 3, 1.4]]), n = t < at('v06', 2); toko(g, s, t); lay(g, s, 1, () => { kid(g, 'budi_scratch', 260, FLOOR + 40, 560, t); kid(g, 'ani_' + (n ? 'think' : 'idea'), 810 + (n ? Math.sin(t * 9) * 16 : 0), FLOOR + 40, 560, t, at('v06', 2), 1.3, { jump: 6 }); }); balloon(g, 'l-1', t > at('v06', 7) ? ['Bukan lebarnya!'] : ['Hitung LUASNYA!'], 520, 380, 92, [600, 560], t, t > at('v06', 7) ? at('v06', 7) : at('v06', 2), c); return; }
  const A = at('v07', 2), A9 = at('v07', 7), B = at('v07', 9), B4 = at('v07', 14), D = at('v07', 16), D8 = at('v07', 18), Q = 150, s = shot(t, [[c, 540, 560, 1.5, -8, 0], [A - .1, 540, 640, 1.25, 0, .6], [B - .15, 330, 1010, 1.45, 4, .4], [D - .1, 540, 1000, 1.2, -3, .35], [D8 - .1, 540, 800, 1, 0, .25]]);
  g.save(); lay(g, s, 1, () => { g.fillStyle = '#23405C'; g.fillRect(-900, -900, 2900, 3800); g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 3; for (let i = -18; i < 40; i++) { g.beginPath(); g.moveTo(i * 50, -900); g.lineTo(i * 50, 2900); g.moveTo(-900, i * 50); g.lineTo(2000, i * 50); g.stroke(); } }); g.restore();
  const box = (x, y, n, t0, col, lab) => { const w = n * Q; g.fillStyle = '#E8CFA0'; g.strokeStyle = C.ink; g.lineWidth = 9; g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 20; g.shadowOffsetY = 12; g.beginPath(); g.roundRect(x - w / 2 - 14, y - w / 2 - 14, w + 28, w + 28, 14); g.fill(); g.shadowColor = 'transparent'; g.stroke(); pizza(g, x, y, w / 2, .39); for (let i = 0; i < n * n; i++) { const k = popIn(t, t0 + i * (n > 2 ? .13 : .16), .18); if (k <= 0) continue; const X = x - w / 2 + (i % n + .5) * Q, Y = y - w / 2 + (Math.floor(i / n) + .5) * Q; g.save(); g.translate(X, Y); g.scale(k, k); g.globalAlpha = .82; g.fillStyle = col; g.lineWidth = 6; g.beginPath(); g.roundRect(-Q / 2 + 5, -Q / 2 + 5, Q - 10, Q - 10, 12); g.fill(); g.stroke(); g.globalAlpha = 1; g.font = '54px Lilita'; g.textAlign = 'center'; g.fillStyle = CREAM; g.fillText('100', 0, 19); g.restore(); } };
  lay(g, s, 1, () => { box(540, 640, 3, A, RED); box(330, 1090, 2, B, PEN); box(750, 1090, 2, D, PEN); if (t > A9) stampel(g, 'l-9', '900', 540, 894, 68, t, A9, RED); if (t > B4) stampel(g, 'l-4', '400', 330, 1275, 78, t, B4, PEN); if (t > D + .5) stampel(g, 'l-5', '400', 750, 1275, 78, t, D + .5, PEN); });
  if (t < A9) t > A && stampel(g, 'l-a', '30 × 30', 540, 290, 104, t, A, RED); else if (t > B && t < D) stampel(g, 'l-b', '20 × 20', 236, 470, 92, t, B, PEN); else if (t > D8) popRich(g, 'l-c', [['900', '#FF9A8C'], [' lawan ', CREAM], ['800', '#9CCBF0']], 540, 310, 116, t, D8);
}
// 5. the scale decides
function timbangScene(g, t) {
  const k = at('v08', 3), u = clamp((t - k) / .9, 0, 1), a = -.17 * (1 - Math.exp(-5 * u) * Math.cos(u * 11)) * (t > k), s = shot(t, [[0, 540, 900, 1.35, 3, 0], [T.toTimbang + .4, 540, 800, 1.02, 0, 1], [k, 500, 820, 1.08, -4, .4], [at('v08', 6), 540, 800, 1, 0, .5]]); g.fillStyle = '#E9A13B'; g.fillRect(0, 0, W, H); rays(g, 540, 620, t * 2, '#F7CE5B', .6); lay(g, s, 1, () => { g.fillStyle = '#B8702A'; g.fillRect(-900, 1190, 2900, 1700); g.fillStyle = 'rgba(43,34,25,.5)'; g.fillRect(-900, 1186, 2900, 7); g.strokeStyle = C.ink; g.lineWidth = 9; g.fillStyle = '#6E5A8C'; g.beginPath(); g.moveTo(400, 1230); g.lineTo(680, 1230); g.lineTo(640, 1170); g.lineTo(440, 1170); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.rect(518, 540, 44, 635); g.fill(); g.stroke();
    const L = [540 - 285 * Math.cos(a), 545 - 285 * Math.sin(a) * 1], R = [540 + 285 * Math.cos(a), 545 + 285 * Math.sin(a)]; g.lineCap = 'round'; for (const [w, c] of [[44, C.ink], [28, '#8D76B0']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(...L); g.lineTo(...R); g.stroke(); } g.strokeStyle = C.ink; g.lineWidth = 7; g.fillStyle = YEL; g.beginPath(); g.arc(540, 545, 34, 0, 7); g.fill(); g.stroke();
    for (const [p, big] of [[L, 1], [R, 0]]) { const y = p[1] + 380; g.lineWidth = 6; g.beginPath(); g.moveTo(p[0] - 175, y); g.lineTo(p[0], p[1]); g.lineTo(p[0] + 175, y); g.stroke(); if (big) { pizza(g, p[0], y - 165, 165, .3); } else { pizza(g, p[0] + 62, y - 200, 110, 1); pizza(g, p[0] - 62, y - 110, 110, .5); } g.fillStyle = '#6E5A8C'; g.lineWidth = 8; g.beginPath(); g.moveTo(p[0] - 185, y - 6); g.lineTo(p[0] + 185, y - 6); g.quadraticCurveTo(p[0] + 130, y + 76, p[0], y + 76); g.quadraticCurveTo(p[0] - 130, y + 76, p[0] - 185, y - 6); g.fill(); g.stroke(); rich(g, 't-' + big, [[big ? '900' : '800', CREAM]], p[0], y + 52, 58); } });
  if (t > k) stampel(g, 't-w', '1 BESAR MENANG!', 540, 310, 104, t, at('v08', 4), RED);
}
// 6. but Budi knew
function senyumScene(g, t) {
  const k = at('v09', 3), gu = at('v09', 6), l = at('v10'), q = at('v10', 2), s = shot(t, [[0, 400, 880, 1.25, 0, 0], [at('v09', 1), 270, 890, 1.95, -3, 2.2], [l - .1, 800, 890, 1.9, 5, 0], [q - .1, 540, 820, 1.08, 0, .5]]); toko(g, s, t); lay(g, s, 1, () => { kid(g, 'budi_' + (t > q ? 'idea' : t > gu ? 'cheer' : 'idle'), 260, FLOOR + 40, 560, t, t > gu ? gu : k, 0, { jump: says(t, 'v09', 3) }); kid(g, 'ani_' + (t > q ? 'scratch' : 'wow'), 810, FLOOR + 40, 560, t, l, 1.3, { jump: 8 }); kotak(g, 330, 1310, 220); kotak(g, 330, 1256, 220, 4); }); gelap(g, .55 * (t < l) * clamp((t - T.toSenyum) / 1, 0, 1)); balloon(g, 'n-1', ['Aku tahu, kok.'], 560, 330, 92, [580, 520], t, k, gu - .05); balloon(g, 'n-3', ['Cuma bercanda!'], 560, 330, 92, [580, 520], t, gu, l - .1); balloon(g, 'n-2', ['Kenapa pilih dua?'], 520, 330, 92, [720, 640], t, q);
}
const mulut = (s, x) => [540 + (x + 10 - s.x) * s.z, 800 + (735 - s.y) * s.z];   // just above Budi's hair, on screen
// 7. across the road, and what the second pizza was for
function seberangScene(g, t) {
  const kk = at('v11', 5), lp = at('v11', 8), sat = at('v12'), g2 = at('v12', 3), kasih = at('v12', 5), di = at('v13'), bk = at('v13', 2), s = shot(t, [[0, 300, 820, 1.15, 0, 0], [at('v11', 2), 1760, 820, 1.05, 0, Math.max(1.4, kk - at('v11', 2) + .3)], [lp - .1, 1800, 860, 1.75, 0, 2.4], [sat - .15, 1560, 820, 1.15, -2, .5], [kasih - .1, 1680, 860, 1.45, 2, 1], [di - .1, 1000, 880, 1.8, 0, 0], [bk, 1000, 880, 1.65, 0, .8]]);
  const jl = clamp((t - lp - .5) / Math.max(.6, sat - lp - .7), 0, 1), bx = lerp(420, 1450, EASE.io(jl)), mv = jl > 0 && jl < 1, u = EASE.io(clamp((t - kasih) / .6, 0, 1)); malam(g, s, t);
  lay(g, s, 1, () => { bangku(g, 1600, 2010); sapu(g, 2100, 1240); kakek(g, 1800, 1062, .86, t, t > kasih + .5 ? 1 : 0); kotak(g, lerp(bx + 10, 1800, u), lerp(1130, 1040, u) - 60 * Math.sin(Math.PI * u) - (mv ? Math.abs(Math.sin(t * 9)) * 18 : 0), 210); if (t < kasih) kotak(g, bx + 10, 1080 - (mv ? Math.abs(Math.sin(t * 9)) * 18 : 0), 210, 4); g.save(); if (mv) { g.translate(bx, FLOOR + 40); g.rotate(.06 * Math.sin(t * 9)); g.translate(-bx, -FLOOR - 40 - Math.abs(Math.sin(t * 9)) * 18); } kid(g, 'budi_' + (t < at('v11', 5) ? 'idea' : 'give'), bx, FLOOR + 40, 520, t, t > kasih ? kasih : 0); g.restore(); if (t < kasih) { kotak(g, bx + 10, 1140 - (mv ? Math.abs(Math.sin(t * 9)) * 18 : 0), 210); kotak(g, bx + 10, 1088 - (mv ? Math.abs(Math.sin(t * 9)) * 18 : 0), 210, 4); } else { kotak(g, bx + 10, 1140, 210); kotak(g, lerp(bx + 10, 1800, u), lerp(1088, 1040, u) - 60 * Math.sin(Math.PI * u), 210); }
    const ax = t < di - .1 ? 680 : 1000; kid(g, 'ani_' + pose(t, [['wow', 0], ['idle', lp], ['sad', di - .1], ['give', bk]])[0], ax, FLOOR + 40, 520, t, t > bk ? bk : 0, 1.3); kotakBuka(g, ax, 1140, 310, EASE.io(clamp((t - at('v13', 3) - .1) / .7, 0, 1)), t); }); gelap(g, .5 * (t > di - .1) * (t < bk)); kaca(g);
  if (t > sat && t < g2 - .05) balloon(g, 's-1', ['Satu buat aku.'], 520, 380, 88, mulut(s, bx), t, sat, g2); if (t > g2) balloon(g, 's-2', ['Satu lagi, buat Kakek.'], 540, 330, 84, mulut(s, bx), t, g2, di - .15);
}
// 8. the big one, open, for the three of them
function bagiScene(g, t) {
  const b = at('v14', 5), am = at('v14', 6), hi = at('v15') - .1, ky = at('v15', 8);
  if (t < am - .1) { const s = shot(t, [[0, 540, 800, 1.5, -10, 0], [T.toBagi + .1, 540, 800, 1.05, 4, 1.6]]), o = EASE.o(clamp((t - T.toBagi - .15) / .5, 0, 1)); lay(g, s, 1, () => { g.fillStyle = '#8A5530'; g.fillRect(-900, -900, 2900, 3800); g.fillStyle = 'rgba(43,34,25,.3)'; for (let y = -900; y < 2900; y += 190) g.fillRect(-900, y, 2900, 10); g.fillStyle = '#E8CFA0'; g.strokeStyle = C.ink; g.lineWidth = 10; g.beginPath(); g.roundRect(150, 400, 780, 780, 20); g.fill(); g.stroke(); const ro = .2 + (t - T.toBagi) * .03, amb = at('v14', 3), H3 = [[3, .9, '#FFFFFF', 0], [0, -.9, '#FFFFFF', .2], [1, 0, '#5E8C7A', .4]].map(([i, a, c, d]) => { const A = ro + (i + .5) * Math.PI / 4, u = EASE.o(clamp((t - amb - d) / .4, 0, 1)), v = EASE.io(clamp((t - amb - d - .5) / .8, 0, 1)), D = 900 * (1 - u) + 230 * v; return { i, a, c, u, v, ox: -Math.sin(a) * D, oy: Math.cos(a) * D, hx: 540 + Math.cos(A) * 340, hy: 790 + Math.sin(A) * 340 }; }), all = [0, 1, 2, 3, 4, 5, 6, 7];
      pizza(g, 540, 790, 360, ro, H3.filter(q => q.v > 0).map(q => q.i)); for (let i = 0; i < 4; i++) { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k < 14; k++) g.lineTo(330 + i * 140 + Math.sin(k * .5 - t * 3 + i) * 16, 760 - k * 22); g.stroke(); } if (o < 1) { g.save(); g.translate(0, 400); g.scale(1, 1 - 1.4 * o); g.fillStyle = RED; g.strokeStyle = C.ink; g.lineWidth = 10; g.beginPath(); g.roundRect(150, 0, 780, 780, 20); g.fill(); g.stroke(); g.restore(); }
      for (const q of H3) { if (q.u <= 0) continue; if (q.v > 0) pizza(g, 540 + q.ox, 790 + q.oy, 360, ro, all.filter(k => k !== q.i)); g.save(); g.translate(q.hx + q.ox, q.hy + q.oy); g.rotate(q.a); g.strokeStyle = C.ink; g.lineWidth = 9; g.fillStyle = q.c; g.beginPath(); g.roundRect(-60, 60, 120, 1100, 40); g.fill(); g.stroke(); g.fillStyle = q.i === 1 ? '#D99A6C' : '#F2A875'; g.beginPath(); g.ellipse(0, 20, 62, 74, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } }); popRich(g, 'g-1', [['Buat ', CREAM], ['BERTIGA!', YEL]], 540, 310, 128, t, b); return; }
  const s = shot(t, [[am - .1, 1560, 870, 1.45, -4, 0], [am + .9, 1550, 870, 1.55, -2, 1.2], [hi, 1720, 840, 1.02, 0, .8], [ky - .2, 1720, 780, 1.12, 0, 1.6]]), n = t > hi; malam(g, s, t); lay(g, s, 1, () => { bangku(g, 1330, 2120); sapu(g, 2190, 1240); kakek(g, 1740, 1062, .86, t, 1); const naik = (f, a) => Math.abs(Math.sin(t * 7 + f)) * a * 500 / 480; potong(g, 1328, 858 - naik(0, 16), .95, Math.PI - .5); if (n) potong(g, 2152, 858 - naik(1.3, 14), .95, Math.PI + .5); kid(g, 'budi_cheer', 1480, FLOOR + 40, 500, t, am, 0, { jump: 16 }); kid(g, 'ani_' + (n ? 'cheer' : 'wow'), 2000, FLOOR + 40, 500, t, am, 1.3, { jump: n ? 14 : 5 }); kotak(g, 1740, 1046, 180); if (n) potong(g, 1740, 930 + 4 * Math.sin(t * 5), .74, Math.PI); for (const q of [-1, 1]) { g.fillStyle = '#D99A6C'; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.arc(1740 + q * 38, 1000, 23, 0, 7); g.fill(); g.stroke(); } kotak(g, 1385, 1300, 180); kotak(g, 1740, 1290, 330); }); kaca(g);
  if (t > am && !n) popRich(g, 'g-2', [['Nyam!', YEL]], 360, 420, 130, t, am + .3); else if (n && t < at('v15', 5)) popRich(g, 'g-3', [['Rugi ', CREAM], ['100', '#FF9A8C'], ['?', CREAM]], 540, 320, 120, t, at('v15', 2)); else if (t > ky - .1) popRich(g, 'g-4', [['Semua ', CREAM], ['KENYANG', YEL]], 540, 320, 120, t, ky);
}
// 9. seen from behind, the sky says it
function harapScene(g, t) {
  const y = at('v16') + .1, m = at('v16', 3), s = shot(t, [[0, 540, 1000, 1.35, 0, 0], [T.toHarap + .2, 540, 800, 1, 0, 2.6]]); lay(g, s, .2, () => { const q = g.createLinearGradient(0, -400, 0, 1500); q.addColorStop(0, '#0B0D2C'); q.addColorStop(.7, '#2C2A66'); q.addColorStop(1, '#8A5A8C'); g.fillStyle = q; g.fillRect(-900, -900, 2900, 3800); for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(255,244,205,${.3 + .5 * Math.abs(Math.sin(t * 1.3 + i))})`; g.beginPath(); g.arc(-200 + hash(i) * 1500, -200 + hash(i + 90) * 1400, 2 + 3 * hash(i + 50), 0, 7); g.fill(); } });
  lay(g, s, .4, () => api(g, t, [[190, 760, 210, y - 1, '#FF8FA0'], [890, 720, 220, y - .3, '#8FE0FF'], [540, 850, 190, y + .4, '#B6F09A'], [110, 330, 170, y + .9, '#C9A6FF'], [970, 280, 180, y + 1.3, '#FFD36B']]));
  const u = clamp((t - y) / 1.1, 0, 1); if (u > 0) hud(g, () => { g.font = '330px Lilita'; g.textAlign = 'center'; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = Math.min(1, u * 2); const q = 1.15 - .15 * EASE.o(u); g.translate(540, 470); g.scale(q, q); g.shadowColor = '#FFC84A'; g.shadowBlur = 40; g.strokeStyle = '#FFE08A'; g.lineWidth = 15; g.setLineDash([1, 25]); g.lineDashOffset = -t * 12; g.strokeText('2027', 0, 0); g.setLineDash([]); g.shadowBlur = 0; g.fillStyle = `rgba(255,214,110,${.2 + .1 * Math.sin(t * 5)})`; g.fillText('2027', 0, 0); noteText(g, 'th', '2027', -340, -250, 340, 20); });
  lay(g, s, .6, () => { g.fillStyle = '#12143A'; for (let i = 0; i < 14; i++) { const h = 150 + 170 * hash(i + 21); g.fillRect(-500 + i * 150, 1240 - h, 146, h + 500); } }); lay(g, s, 1.05, () => { belakang(g, 215, 1290, .72, false, t); belakang(g, 865, 1300, .7, true, t); kakekB(g, 540, 1250, .82, t); });
  if (t > m) { popRich(g, 'z-1', [['Mari jadi ', CREAM], ['lebih baik', YEL]], 540, 620, 100, t, m); } const k = popIn(t, T.btn, .25); if (k > 0) { g.save(); g.translate(540, 760); g.scale(k, k); g.fillStyle = '#2F7DE1'; g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.roundRect(-230, -52, 460, 104, 30); g.fill(); g.stroke(); rich(g, 'z-f', [['+ Follow', CREAM]], 0, 23, 66); g.restore(); }
}
function kakekB(g, x, y, k, t) { g.save(); g.translate(x, y + Math.sin(t * 1.6) * 5); g.scale(k, k); const B = new Path2D(), E = new Path2D(), H1 = new Path2D(), K = new Path2D(), R = new Path2D(); R.moveTo(-168, -40); R.quadraticCurveTo(-172, 40, -140, 74); R.quadraticCurveTo(0, 128, 140, 74); R.quadraticCurveTo(172, 40, 168, -40); R.closePath(); B.roundRect(-210, 120, 420, 800, 140); for (const q of [-172, 172]) { E.moveTo(q + 38, 30); E.arc(q, 30, 38, 0, 7); } H1.ellipse(0, 0, 170, 172, 0, 0, 7); K.moveTo(-178, -30); K.quadraticCurveTo(-160, -210, 0, -212); K.quadraticCurveTo(160, -210, 178, -30); K.quadraticCurveTo(0, 10, -178, -30); g.lineJoin = 'round'; for (const p of [B, E, H1, K]) { g.lineWidth = 27; g.strokeStyle = '#FFF'; g.stroke(p); } for (const [p, c] of [[B, '#5E8C7A'], [E, '#D99A6C'], [H1, '#D99A6C'], [R, '#EDEDEA'], [K, '#6F6A5E']]) { g.lineWidth = 9; g.strokeStyle = C.ink; g.stroke(p); g.fillStyle = c; g.fill(p); } g.lineCap = 'round'; g.lineWidth = 6; g.strokeStyle = 'rgba(43,34,25,.35)'; g.restore(); }
const DRAW = { pilih: pilihScene, pesan: pesanScene, ukur: ukurScene, luas: luasScene, timbang: timbangScene, senyum: senyumScene, seberang: seberangScene, bagi: bagiScene, harap: harapScene };
const TRANS = { pesan: ['drop', .55], ukur: ['whip', .42], luas: ['zoom', .4], timbang: ['tear', .6], senyum: ['whipL', .42], seberang: ['zoom', .6], bagi: ['drop', .5], harap: ['iris', 1] };   // no two neighbours change alike
function renderFilm(t) {
  TXT = []; const g = MAIN, i = sceneAt(t), [ty, D] = TRANS[SC[i][0]] || ['', 1], u = i ? clamp((t - SC[i][1]) / D, 0, 1) : 1; let sx = 0, sy = 0; for (const [a, m] of [[at('v01', 7), 9], [at('v05', 6), 9], [at('v07', 7), 8], [at('v07', 18), 9], [at('v08', 4), 9]]) { const q = shake(t, a, m); sx += q[0]; sy += q[1]; }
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
  const q = 0; p('v01', 0, 'slap'); E(at('v01', 3) + .25, 'slapS'); E(at('v01', 3) + .4, 'slapS'); p('v01', 7, 'stamp'); E(at('v01', 7) + .05, 'chime', { m: 0 }); E(at('v02', 2) + .25, 'slap', { pan: .4 }); E(at('v02', 5) + .25, 'slapS', { pan: -.4 }); E(at('v02', 5) + .5, 'slapS', { pan: -.4 }); p('v03', 2, 'pop');
  for (const [a, b] of [[2, .7], [6, .6]]) for (let i = 0; i < 6; i++) E(at('v04', a) + b * i / 6, 'hop'); E(at('v04', 2) + .7, 'pop'); E(at('v04', 6) + .6, 'pop'); p('v05', 0, 'pop'); p('v05', 1, 'slapS'); p('v05', 4, 'slapS'); p('v05', 6, 'stamp'); p('v05', 8, 'pop'); p('v06', 0, 'wrong'); p('v06', 2, 'pop'); p('v06', 7, 'pop');
  for (let i = 0; i < 9; i++) E(at('v07', 2) + i * .13, 'note', { m: 60 + i * 2 }); p('v07', 7, 'stamp'); for (let i = 0; i < 4; i++) { E(at('v07', 9) + i * .16, 'note', { m: 64 + i * 2 }); E(at('v07', 16) + i * .16, 'note', { m: 66 + i * 2 }); } p('v07', 14, 'stamp'); p('v07', 18, 'pop'); p('v08', 3, 'swish', { d: .5 }); p('v08', 4, 'stamp'); E(at('v08', 4) + .05, 'chime', { m: 1 });
  p('v09', 3, 'pop'); p('v09', 6, 'pop'); p('v10', 0, 'pop'); p('v10', 2, 'pop'); for (let t = T.toSeberang + .5; t < DUR - 2; t += 2.7) if (t < T.toBagi || t > T.toBagi + 4) E(t, 'duar', { pan: Math.sin(t * 5) * .6 }); p('v12', 0, 'pop'); p('v12', 3, 'pop'); E(at('v12', 5) + .5, 'spark'); E(at('v13', 3) + .1, 'page'); E(T.toBagi + .4, 'slap'); for (let i = 0; i < 3; i++) E(at('v14', 3) + .5 + i * .2, 'pop'); E(at('v14', 5) + .1, 'chime', { m: 1 }); p('v14', 6, 'pop'); E(at('v14', 6) + .3, 'hop'); p('v15', 8, 'chime', { m: 1 }); E(at('v16') + .2, 'duar'); E(at('v16') + .25, 'chime', { m: 1 }); E(at('v16') + 1, 'duar', { pan: .5 }); p('v16', 3, 'spark'); E(T.btn, 'pop');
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
