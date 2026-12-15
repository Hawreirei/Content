// "Digital Root = Sisa Bagi 9" (Toon 3D, ±2:20, silent draft until the creator's VO is aligned).
// Five sets, one idea each, hard cuts between them:
//  A study (hook on the chalkboard; at the end: challenge, FOLLOW, SKORIN, back to frame 0 for the loop)
//  B storehouse (10 = 9 + 1 …; the crates of 1176 throw their nines into the bin and leave 1, 1, 7, 6)
//  C workshop (11 × 12 tile board: the parts that touch 9 fall away, 2 × 3 = 6 stays)
//  D parlor (2 : 3 = 4 : 6 cards, ends arc and middles arc, 12 = 12)
//  E cellar (the trap: 9 × anything → 9; option C of the CPNS film passes falsely)
// All timing comes from vo/el/align.json (+VO_OFF) and the word positions in vo/el/lines.txt.
import {
  THREE, PAL, makeWorld, setMood, setCamera, card, pop, loadFigure, setMouth, poseFigure, box, cyl, face, textTexture,
  signpost, spring, ramp, ease, lerp, fontsReady, dust, toon, mesh,
} from './engine.js';
import * as P from './props.js';

const VO_OFF = 0.3;
const Y = PAL.yellow, I = PAL.ink, R = PAL.red, CH = PAL.chalk, CY = '#F6D262', CR = '#F08A7A', CB = '#9EC6EA';
export let DURATION = 140;

// ---------- timing from the alignment ----------
let ALIGN = [], LTXT = [];
const LA = i => ALIGN[i - 1].a + VO_OFF, LB = i => ALIGN[i - 1].b + VO_OFF;
function WD(i, needle, frac = 0) {
  const s = LTXT[i - 1], k = s.indexOf(needle); if (k < 0) throw new Error('needle "' + needle + '" not in line ' + i);
  const p = (k + needle.length * frac) / s.length, segs = ALIGN[i - 1].segs, tot = segs.reduce((a, g) => a + g[1] - g[0], 0);
  let left = p * tot; for (const g of segs) { const d = g[1] - g[0]; if (left <= d) return g[0] + left + VO_OFF; left -= d; }
  return LB(i);
}
const speaking = t => ALIGN.some(l => l.segs.some(g => t >= g[0] + VO_OFF && t < g[1] + VO_OFF));

// ---------- captions: narration as spoken, digits; split into 2–5 word chunks ----------
const SAY = [
  'Jumlah digit 1.176 itu 15, lalu 6.',
  'Sisa 1.176 dibagi 9, juga 6. Kebetulan?',
  'Bukan. Rahasianya: 10 itu 9 tambah 1.',
  '100, 99 tambah 1. 1.000, 999 tambah 1.',
  '9, 99, 999: semua habis dibagi 9.',
  'Sekarang bongkar 1.176.',
  '1.000: buang 999, sisa 1.',
  '100: buang 99, sisa 1.',
  'Tiap puluhan: buang 9, sisa 1. 7 puluhan, sisa 7.',
  'Satuannya 6, tetap 6.',
  'Sisanya 1, 1, 7, 6. Persis digit-digitnya!',
  'Jumlahnya 15. Buang 9 lagi, sisa 6.',
  'Jadi jumlah digit selalu sama dengan sisa bagi 9.',
  'Kenapa digital root boleh dikalikan? Lihat 11 × 12.',
  '11 itu 9 tambah 2. 12 itu 9 tambah 3.',
  'Bagian yang kena 9 pasti habis dibagi 9. Buang.',
  'Sisanya 2 × 3, 6. 132 dibagi 9, sisanya juga 6.',
  'Sekarang pasangan pembagian: 2 : 3 = 4 : 6.',
  'Ujung kali ujung, 2 × 6, 12. Tengah kali tengah, 3 × 4, 12.',
  'Kalau pasangannya benar, dua hasil kali itu sama. Jadi sisa bagi 9-nya juga sama.',
  'Maka kalau digital root-nya beda, pasangan itu pasti salah. Langsung coret.',
  'Tapi awas angka 9. 9 kali apa pun, digital root-nya 9.',
  '1.260 dan 1.440, dua-duanya kelipatan 9.',
  'Dua sisi jadi 9, lolos, padahal salah. Jadi digital root cuma bisa mencoret. Untuk memastikan, pakai cek selisih.',
  'Giliranmu: digital root 2.468 berapa? Tulis di komentar.',
  'Follow, kalau mau trik cepat soal CPNS lainnya!',
  'Kalau mau belajar persiapan CPNS, pakai SKORIN.',
  'Jadi tiap kamu menjumlahkan digit, sebenarnya kamu sedang membuang 9.',
];
function chunks(text) {
  const ws = text.split(' '), out = []; let cur = [];
  const flush = () => { if (cur.length) out.push(cur.join(' ')); cur = []; };
  for (const w of ws) {
    cur.push(w);
    const s = cur.join(' '), end = /[.?!:,]$/.test(w);
    if (cur.length >= 5 || s.length >= 24 || (end && cur.length >= 2 && s.length >= 10)) flush();
  }
  flush();
  // merge a lonely last word back
  if (out.length > 1 && out[out.length - 1].split(' ').length === 1 && out[out.length - 2].length < 22) { const l = out.pop(); out[out.length - 1] += ' ' + l; }
  return out;
}
const twoLines = s => { if (s.length <= 16) return s; const ws = s.split(' '); let best = s, bd = 1e9;
  for (let k = 1; k < ws.length; k++) { const a = ws.slice(0, k).join(' '), b = ws.slice(k).join(' '), d = Math.abs(a.length - b.length); if (d < bd) { bd = d; best = a + '\n' + b; } } return best; };
function buildCaps() {
  const caps = [];
  SAY.forEach((text, i) => {
    const li = i + 1, segs = ALIGN[i].segs, tot = segs.reduce((a, g) => a + g[1] - g[0], 0), cs = chunks(text), L = text.length;
    const at = p => { let left = p * tot; for (const g of segs) { const d = g[1] - g[0]; if (left <= d) return g[0] + left + VO_OFF; left -= d; } return LB(li); };
    let pos = 0;
    cs.forEach((c, k) => {
      const t0 = k === 0 ? LA(li) - 0.05 : at(pos / L);
      pos += c.length + 1;
      const t1 = k === cs.length - 1 ? Math.min(LB(li) + 0.35, i + 1 < ALIGN.length ? LA(li + 1) - 0.08 : LB(li) + 0.6) : at(Math.min(1, pos / L));
      caps.push({ t0, t1, text: twoLines(c) });
    });
  });
  return caps;
}
function setCaption(el, t, caps) {
  const c = caps.find(c => t >= c.t0 && t < c.t1);
  if (!c) { el.style.opacity = 0; return; }
  if (el.textContent !== c.text) el.textContent = c.text;
  el.style.opacity = Math.min(ramp(t, c.t0, c.t0 + 0.08), 1 - ramp(t, c.t1 - 0.06, c.t1));
}

// ---------- helpers ----------
// chalk written from the left: the plane's origin sits at its left edge, so the wipe grows rightward
const MC = document.createElement('canvas').getContext('2d');
// the plane is sized to the measured text (textTexture would shrink anything wider than 82 % of it);
// maxW caps the width: the letters get smaller instead of running off the board
function chalk(parent, segs, x, y, z, h = 0.17, seed = 1, maxW = 1.3) {
  MC.font = '400 100px Lilita';
  const px100 = segs.reduce((a, s) => a + MC.measureText(s.text).width, 0);
  let w = (px100 * 2.05 / 0.8 + 24) / 256 * h;
  if (w > maxW) { h *= maxW / w; w = maxW; }
  if (globalThis.__dbg) console.error('chalk', segs.map(s => s.text).join(''), px100.toFixed(0), w.toFixed(2), h.toFixed(3));
  const m = P.chalkText(segs, { w, h, texW: Math.min(2048, Math.round(256 * w / h)), seed });
  m.geometry.translate(w / 2, 0, 0); m.position.set(x, y, z); m.visible = false; parent.add(m); m.userData.w = w; return m;
}
function draw(m, t, t0, d = 0.55, tOut = Infinity) {
  const u = ease.out(ramp(t, t0, t0 + d)), v = t < tOut ? 1 : 1 - ramp(t, tOut, tOut + 0.25);
  m.visible = u > 0 && v > 0; m.scale.set(Math.max(u, 1e-4), Math.max(v, 1e-4), 1);
}
// a crate with a stencilled label on its front; several labels can be swapped (faces[i].visible)
function lcrate(size, labels, tint = '#FFFFFF', col = I) {
  const g = new THREE.Group(), k = P.crate(size, tint); g.add(k);
  g.userData.faces = labels.map((s, i) => {
    const f = face(textTexture([{ text: s, color: col }], { w: 256, h: 256, size: s.length > 3 ? 92 : s.length > 2 ? 112 : 140, bg: '#F2E6CC' }), size * 0.78, size * 0.78);
    f.position.set(0, 0, size / 2 + 0.004); f.visible = i === 0; g.add(f); return f;
  });
  return g;
}
// throw an object on an arc into the bin; it shrinks as it falls in
function fly(o, t, t0, d, p0, p1, arc = 0.5) {
  if (t < t0) { o.position.copy(p0); o.scale.setScalar(1); return; }
  const u = ease.inOut(ramp(t, t0, t0 + d));
  o.position.set(lerp(p0.x, p1.x, u), lerp(p0.y, p1.y, u) + arc * Math.sin(Math.PI * u), lerp(p0.z, p1.z, u));
  o.rotation.z = -u * 1.2; o.scale.setScalar(Math.max(1e-4, 1 - 0.65 * u)); o.visible = o.visible && t < t0 + d;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function chair(g, x, z, ry = 0.35) {
  const ch = new THREE.Group(); ch.position.set(x, 0, z); ch.rotation.y = ry; g.add(ch);
  const seat = box(0.46, 0.05, 0.44, '#5E3E28', { surf: 'wood' }); seat.position.y = 0.46; ch.add(seat);
  for (const xx of [-0.19, 0.19]) { const up = box(0.05, 0.95, 0.05, '#4E3322', { surf: 'wood' }); up.position.set(xx, 0.48, 0.2); ch.add(up); }
  for (const y of [0.72, 0.88]) { const rail = box(0.42, 0.07, 0.03, '#5E3E28', { surf: 'wood' }); rail.position.set(0, y, 0.2); ch.add(rail); }
  for (const xx of [-0.19, 0.19]) { const leg = box(0.05, 0.46, 0.05, '#4E3322', { surf: 'wood' }); leg.position.set(xx, 0.23, -0.18); ch.add(leg); }
}

// ================================================================ set A: study (hook + ending)
function setA(scene) {
  const g = new THREE.Group(); scene.add(g);
  const back = -1.6;
  g.add(P.floor(9, 9, P.plankTex([9, 9])));
  const w = P.wall(9, 4.2, { color: '#3F6B66' }); w.position.z = back; g.add(w);
  const ws = P.wainscot(9, 0.92); ws.position.z = back; g.add(ws);
  const sh = P.shelf(0.85, 1.3, 3, 5); sh.position.set(-1.25, 0.98, back + 0.12); g.add(sh);
  const board = P.chalkboard([[{ text: ' ', color: CH }]], { w: 1.6, h: 1.22, y: 2.0 }); board.position.set(0.32, 0, back); g.add(board);
  const pl = P.plant({ seed: 4, h: 1.0 }); pl.position.set(1.4, 0, back + 0.45); g.add(pl);
  const tb = P.table(2.4, 0.75, 0.78); tb.position.set(0, 0, 0.22); g.add(tb);
  const st = P.bookStack(4, 3); st.position.set(-0.95, 0.78, 0.12); g.add(st);
  const mg = P.mug('#C8463A'); mg.position.set(-0.6, 0.78, 0.2); g.add(mg);
  chair(g, -0.75, 1.55);
  const lp = P.lamp({ y: 2.75, top: 4.2 }); lp.position.set(0.1, 0, 0.1); g.add(lp);
  const z = back + 0.04, x0 = -0.28;
  const L = {
    title: chalk(g, [{ text: 'jumlah digit', color: CH }], x0, 2.47, z, 0.17, 3, 1.45),
    title2: chalk(g, [{ text: '= sisa bagi 9', color: CH }, { text: ' ?', color: CR }], x0, 2.27, z, 0.17, 2, 1.45),
    r1: chalk(g, [{ text: '1+1+7+6 = 15 → ', color: CH }, { text: '6', color: CY }], x0, 2.02, z, 0.17, 4, 1.45),
    r2: chalk(g, [{ text: '1176 : 9 = 130 sisa ', color: CH }, { text: '6', color: CY }], x0, 1.8, z, 0.17, 5, 1.45),
    r3: chalk(g, [{ text: 'kebetulan?', color: CR }], x0, 1.58, z, 0.17, 6, 1.45),
    c1: chalk(g, [{ text: 'digital root 2468 = ', color: CH }, { text: '?', color: CR }], x0, 2.0, z, 0.17, 7, 1.45),
    c2: chalk(g, [{ text: 'tulis di komentar', color: CY }], x0, 1.76, z, 0.16, 8, 1.45),
  };
  const follow = signpost([{ text: 'FOLLOW ', color: I }, { text: '@hawreirei', color: R }], { bw: 0.86, bh: 0.3, post: 0.42 });
  follow.position.set(0.55, 0.78, 0.25); g.add(follow);
  const sk = signpost([{ text: 'SKORIN', color: PAL.blue }, { text: '  skorin.pages.dev', color: I }], { bw: 0.86, bh: 0.3, post: 0.42 });
  sk.position.set(0.55, 0.78, 0.25); g.add(sk);
  return { L, follow, sk };
}

// ================================================================ set B: storehouse (casting out nines)
const OB = 20;
function setB(scene) {
  const g = new THREE.Group(); g.position.x = OB; scene.add(g);
  const back = -1.4;
  g.add(P.floor(10, 9, P.plankTex([7, 7], { base: '#5A3E2B', seed: 8 })));
  const w = P.wall(10, 4.4, { map: P.brickTex([10, 4.4 / 0.72]) }); w.position.z = back; g.add(w);
  const bm = P.beam(10); bm.position.set(0, 3.4, back + 0.3); g.add(bm);
  for (const x of [-2.2, 2.6]) { const post = box(0.16, 3.4, 0.16, '#4E3524', { surf: 'wood' }); post.position.set(x, 1.7, back + 0.3); g.add(post); }
  const bl = P.bulb({ y: 3.0, top: 3.35, light: ['#FFC27A', 3.4, 6] }); bl.position.set(0.4, 0, back + 0.6); g.add(bl);
  // B1: the chalkboard of identities (left)
  const bd = P.chalkboard([[{ text: ' ', color: CH }]], { w: 1.25, h: 1.25, y: 1.78 }); bd.position.set(-0.55, 0, back); g.add(bd);
  const zb = back + 0.04, xb = -1.1;
  const L = {
    i10: chalk(g, [{ text: '10 = ', color: CH }, { text: '9', color: CB }, { text: ' + ', color: CH }, { text: '1', color: CY }], xb, 2.2, zb, 0.17, 11),
    i100: chalk(g, [{ text: '100 = ', color: CH }, { text: '99', color: CB }, { text: ' + ', color: CH }, { text: '1', color: CY }], xb, 1.96, zb, 0.17, 12),
    i1000: chalk(g, [{ text: '1000 = ', color: CH }, { text: '999', color: CB }, { text: ' + ', color: CH }, { text: '1', color: CY }], xb, 1.72, zb, 0.17, 13),
    i9: chalk(g, [{ text: '9, 99, 999', color: CB }, { text: ' → habis : 9', color: CH }], xb, 1.4, zb, 0.15, 14),
  };
  // B2: the rack (right) and the bin
  const RX = 1.0, RW = 1.34, RZ = back + 0.36;
  for (const y of [0.25, 0.62, 0.99, 1.36]) { const pk = box(RW, 0.04, 0.34, '#6A4630', { surf: 'wood' }); pk.position.set(RX, y, RZ); g.add(pk); }
  for (const sx of [-1, 1]) { const up = box(0.05, 1.42, 0.05, '#4E3322', { surf: 'wood' }); up.position.set(RX + sx * (RW / 2 + 0.02), 0.71, RZ + 0.15); g.add(up); }
  const zw = back + 0.01;
  L.dec = chalk(g, [{ text: '1176 = 1000 + 100 + 7×10 + 6', color: CH }], RX - 0.66, 1.86, zw, 0.15, 15, 1.7);
  L.left = chalk(g, [{ text: 'sisa ', color: CH }, { text: '1 · 1 · 7 · 6', color: CY }, { text: ' = digitnya!', color: CH }], RX - 0.66, 2.07, zw, 0.17, 16, 1.7);
  L.sum = chalk(g, [{ text: '1+1+7+6 = 15', color: CH }], RX - 0.66, 2.29, zw, 0.17, 17);
  L.six = chalk(g, [{ text: '→ sisa ', color: CH }, { text: '6', color: CY }], RX + 0.45, 2.29, zw, 0.17, 18);
  L.rule = chalk(g, [{ text: 'jumlah digit = sisa bagi 9', color: CY }], RX - 0.66, 2.53, zw, 0.17, 19, 1.7);
  const bin = P.barrel(0.62); bin.position.set(2.0, 0, -0.25); g.add(bin);
  const bs = signpost([{ text: 'BUANG 9', color: CH }], { bw: 0.56, bh: 0.24, post: 0.92, slate: true }); bs.position.set(2.0, 0, -0.62); g.add(bs);
  [[-1.85, 0.3, 2, 1.0], [2.55, 0.5, 3, 0.95]].forEach(([x, zz, seed, s]) => { const k = P.sack({ seed, s }); k.position.set(x, 0, zz); g.add(k); });
  // crates in world space
  const W0 = OB, rowY = y => y + 0.02, cz = RZ;
  const binTop = V(W0 + 2.0, 0.66, -0.25);
  const k1000 = lcrate(0.32, ['1000', '999']), k100 = lcrate(0.26, ['100', '99']);
  k1000.position.set(W0 + RX - 0.35, rowY(1.36) + 0.16, cz); k100.position.set(W0 + RX - 0.35, rowY(0.99) + 0.13, cz);
  scene.add(k1000, k100);
  const tens = [], units = [], lefts = [];
  for (let i = 0; i < 7; i++) { const k = lcrate(0.14, ['10', '9']); k.position.set(W0 + RX - 0.5 + i * 0.165, rowY(0.62) + 0.07, cz); scene.add(k); tens.push(k); }
  for (let i = 0; i < 6; i++) { const k = lcrate(0.12, ['1']); k.position.set(W0 + RX - 0.5 + i * 0.15, rowY(0.25) + 0.06, cz); scene.add(k); units.push(k); }
  const yel = (x, y) => { const k = lcrate(0.12, ['1'], '#FFD45A'); k.position.set(x, y, cz + 0.04); scene.add(k); return k; };
  lefts.push(yel(W0 + RX - 0.35, rowY(1.36) + 0.06), yel(W0 + RX - 0.35, rowY(0.99) + 0.06));
  tens.forEach(k => lefts.push(yel(k.position.x, rowY(0.62) + 0.06)));
  const uy = units.map(k => { const y = lcrate(0.12, ['1'], '#FFD45A'); y.position.copy(k.position); scene.add(y); return y; });
  return { L, k1000, k100, tens, units, lefts, uy, binTop };
}

// ================================================================ set C: workshop (11 × 12 tiles)
const OC = 40;
function setC(scene) {
  const g = new THREE.Group(); g.position.x = OC; scene.add(g);
  const back = -1.4;
  g.add(P.floor(9, 9, P.plankTex([8, 8], { base: '#5F4634', seed: 12 })));
  const w = P.wall(9, 4.2, { color: '#4A5A62' }); w.position.z = back; g.add(w);
  const ws = P.wainscot(9, 0.7, { color: '#5E4430', seed: 9 }); ws.position.z = back; g.add(ws);
  const panel = box(1.66, 1.5, 0.03, PAL.slate, { surf: '' }); panel.position.set(0.12, 1.46, back + 0.015); g.add(panel);
  for (const [px, py, sw, shh] of [[0.12, 2.24, 1.78, 0.06], [0.12, 0.68, 1.78, 0.06], [-0.74, 1.46, 0.06, 1.6], [0.98, 1.46, 0.06, 1.6]]) { const f = box(sw, shh, 0.05, PAL.wood, { surf: 'wood' }); f.position.set(px, py, back + 0.025); g.add(f); }
  const lp = P.lamp({ y: 2.9, top: 4.2, color: '#5A3A2A' }); lp.position.set(0.3, 0, 0.0); g.add(lp);
  const bin = P.barrel(0.62); bin.position.set(1.55, 0, -0.35); g.add(bin);
  const bs = signpost([{ text: 'BUANG 9', color: CH }], { bw: 0.56, bh: 0.24, post: 0.92, slate: true }); bs.position.set(1.62, 0, -0.75); g.add(bs);
  const tb = P.table(1.0, 0.6, 0.78, '#6E4A30'); tb.position.set(-1.55, 0, 0.0); g.add(tb);
  const mg = P.mug('#2D5F8A'); mg.position.set(-1.5, 0.78, 0.05); g.add(mg);
  const PITCH = 0.11, GX = 0.12 - 5.5 * PITCH, GY = 0.86, z = back + 0.045;
  const mats = { c: toon('#EDE3CC', { surf: 'grain' }), b: toon('#6FA2D2', { surf: 'grain' }), y: toon('#F2C443', { surf: 'grain' }) };
  const tiles = [];
  for (let r = 0; r < 11; r++) for (let c = 0; c < 12; c++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.096, 0.024), mats.c); m.castShadow = true; m.receiveShadow = true;
    const x = OC + GX + c * PITCH, y = GY + r * PITCH + PITCH / 2; m.position.set(x, y, z); scene.add(m);
    tiles.push({ m, r, c, x, y, reg: r < 9 ? (c < 9 ? 0 : 1) : (c < 9 ? 2 : 3) });
  }
  const zc = back + 0.04, gx0 = GX, gx1 = GX + 12 * PITCH, gy1 = GY + 11 * PITCH;
  const dv = box(0.012, 11 * PITCH + 0.06, 0.01, CH, { surf: '' }); dv.position.set(gx0 + 9 * PITCH, GY + 5.5 * PITCH, back + 0.065); g.add(dv);
  const dh = box(12 * PITCH + 0.06, 0.012, 0.01, CH, { surf: '' }); dh.position.set(0.12, GY + 9 * PITCH, back + 0.065); g.add(dh);
  const L = {
    title: chalk(g, [{ text: '11 × 12 = 132', color: CH }], -0.5, 2.45, zc - 0.03, 0.18, 21),
    split: chalk(g, [{ text: '11 = ', color: CH }, { text: '9', color: CB }, { text: ' + 2   12 = ', color: CH }, { text: '9', color: CB }, { text: ' + 3', color: CH }], -0.72, 2.68, zc - 0.03, 0.16, 22),
    r9: chalk(g, [{ text: '9', color: CB }], gx0 - 0.15, GY + 4.5 * PITCH, zc, 0.15, 23), r2: chalk(g, [{ text: '2', color: CY }], gx0 - 0.15, GY + 10 * PITCH, zc, 0.15, 24),
    c9: chalk(g, [{ text: '9', color: CB }], gx0 + 4.5 * PITCH - 0.05, gy1 + 0.08, zc, 0.13, 25), c3: chalk(g, [{ text: '3', color: CY }], gx0 + 10.5 * PITCH - 0.05, gy1 + 0.08, zc, 0.13, 26),
    six: chalk(g, [{ text: '2 × 3 = ', color: CH }, { text: '6', color: CY }], gx0 + 0.1, GY + 6 * PITCH, zc + 0.01, 0.17, 27),
    rem: chalk(g, [{ text: '132 : 9 = 14 sisa ', color: CH }, { text: '6', color: CY }], gx0 + 0.1, GY + 3.6 * PITCH, zc + 0.01, 0.15, 28),
  };
  [dv, dh].forEach(o => (o.visible = false));
  return { tiles, mats, L, dv, dh };
}

// ================================================================ set D: parlor (ends × ends = middles × middles)
const OD = 60;
function setD(scene) {
  const g = new THREE.Group(); g.position.x = OD; scene.add(g);
  const back = -1.6;
  g.add(P.floor(9, 9, P.plankTex([9, 9], { base: '#6A4632', seed: 15 })));
  const w = P.wall(9, 4.2, { color: '#6B4E3E' }); w.position.z = back; g.add(w);
  const ws = P.wainscot(9, 0.92, { color: '#5A3A28', seed: 11 }); ws.position.z = back; g.add(ws);
  const board = P.chalkboard([[{ text: ' ', color: CH }]], { w: 1.5, h: 1.1, y: 2.1 }); board.position.set(0.05, 0, back); g.add(board);
  const win = P.windowFrame({ w: 0.6, h: 0.9, y: 1.9 }); win.position.set(1.45, 0, back); g.add(win);
  const sh = P.shelf(0.7, 1.1, 2, 9); sh.position.set(-1.45, 0.98, back + 0.12); g.add(sh);
  const tb = P.table(2.3, 0.75, 0.78, '#7B5135'); tb.position.set(0, 0, 0.22); g.add(tb);
  chair(g, 0.95, 1.5, -0.3);
  const lp = P.lamp({ y: 2.95, top: 4.2, color: '#6A2E2A' }); lp.position.set(0.0, 0, 0.1); g.add(lp);
  const z = back + 0.04, x0 = -0.62;
  const L = {
    u: chalk(g, [{ text: 'ujung: 2 × 6 = ', color: CY }, { text: '12', color: CY }], x0, 2.46, z, 0.15, 31),
    m: chalk(g, [{ text: 'tengah: 3 × 4 = ', color: CB }, { text: '12', color: CB }], x0, 2.26, z, 0.15, 32),
    same: chalk(g, [{ text: 'sama → sisanya sama', color: CH }], x0, 2.04, z, 0.15, 33, 1.4),
    diff: chalk(g, [{ text: 'root beda → salah', color: CR }], x0, 1.84, z, 0.15, 34, 1.4),
    ex: chalk(g, [{ text: 'opsi B: ', color: CH }, { text: '3', color: CY }, { text: ' ≠ ', color: CH }, { text: '9', color: CR }, { text: ' → coret', color: CR }], x0, 1.64, z, 0.15, 35, 1.4),
  };
  return { L };
}

// ================================================================ set E: cellar (the trap of 9)
const OE = 80;
function setE(scene) {
  const g = new THREE.Group(); g.position.x = OE; scene.add(g);
  const back = -1.4;
  g.add(P.floor(9, 9, P.plankTex([7, 7], { base: '#4E3626', seed: 21 })));
  const w = P.wall(9, 4.2, { map: P.brickTex([9, 4.2 / 0.72], { base: '#5E3A2E', seed: 7 }) }); w.position.z = back; g.add(w);
  const bl = P.bulb({ y: 2.9, top: 3.4, light: ['#FFC27A', 3.4, 6] }); bl.position.set(-0.2, 0, back + 0.6); g.add(bl);
  const board = P.chalkboard([[{ text: ' ', color: CH }]], { w: 1.45, h: 1.38, y: 1.86 }); board.position.set(0.15, 0, back); g.add(board);
  const br = P.barrel(); br.position.set(-1.75, 0, back + 0.5); g.add(br);
  [[1.75, 0.6, 5, 1.0]].forEach(([x, zz, seed, s]) => { const k = P.sack({ seed, s }); k.position.set(x, 0, zz); g.add(k); });
  const z = back + 0.04, x0 = -0.5;
  const L = {
    a: chalk(g, [{ text: '9 × apa pun → ', color: CH }, { text: '9', color: CR }], x0, 2.36, z, 0.16, 41),
    b: chalk(g, [{ text: '9 × 7 = 63 → 6+3 = ', color: CH }, { text: '9', color: CR }], x0, 2.14, z, 0.15, 42),
    c: chalk(g, [{ text: '9 × 12 = 108 → ', color: CH }, { text: '9', color: CR }], x0, 1.94, z, 0.15, 43),
    p: chalk(g, [{ text: '1260 : 28 = 1440 : 30', color: CH }], x0, 2.36, z, 0.16, 44),
    k: chalk(g, [{ text: '1260 → ', color: CH }, { text: '9', color: CR }, { text: '   1440 → ', color: CH }, { text: '9', color: CR }], x0, 2.14, z, 0.15, 45),
    pass: chalk(g, [{ text: 'ujung 9, tengah 9 → lolos', color: CY }], x0, 1.94, z, 0.15, 46),
    no: chalk(g, [{ text: 'padahal 45 ≠ 48  ✗', color: CR }], x0, 1.74, z, 0.15, 47),
    dr: chalk(g, [{ text: 'digital root = mencoret', color: CB }], x0, 1.52, z, 0.15, 48),
    cs: chalk(g, [{ text: 'cek selisih = memastikan', color: CY }], x0, 1.32, z, 0.15, 49),
  };
  // a block of 9 crates (3 × 3) on the floor, right
  const nine = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const k = P.crate(0.19); const x = OE + 0.5 + (c - 1) * 0.2, y = 0.1 + r * 0.2; k.position.set(x, y, -0.55); scene.add(k); nine.push({ k, y, at: r * 0.12 + c * 0.04 }); }
  const n9 = chalk(g, [{ text: '9', color: CR }], 0.4, 0.86, back + 0.01, 0.22, 50);
  return { L, nine, n9 };
}

// ================================================================ build
export async function build(canvas) {
  await fontsReady(); 
  ALIGN = await (await fetch('./vo/el/align.json')).json();
  LTXT = (await (await fetch('./vo/el/lines.txt')).text()).split('\n').map(s => s.trim()).filter(Boolean);
  const NL = ALIGN.length;
  DURATION = LB(NL) + 1.6; window.DURATION = DURATION;
  const CAPS = buildCaps();

  const world = makeWorld(canvas, { mood: 'study' }), { scene } = world;
  const A = setA(scene), B = setB(scene), C = setC(scene), D = setD(scene), E = setE(scene);
  dust(world, V(0, 0, 0.2), { n: 200, size: [3, 2.8, 3], seed: 5 });
  dust(world, V(OB + 0.4, 0, 0), { n: 260, size: [4, 3, 3.4], seed: 9 });
  dust(world, V(OC, 0, 0), { n: 200, size: [3, 2.8, 3], seed: 13 });
  dust(world, V(OD, 0, 0.2), { n: 200, size: [3, 2.8, 3], seed: 17 });
  dust(world, V(OE, 0, 0), { n: 260, size: [3, 2.8, 3.4], seed: 23 });
  const host = await loadFigure('./assets/host.glb'); scene.add(host);

  // set D cards + arcs
  const CARDS = [['2', Y], [':', I], ['3', Y], ['=', I], ['4', Y], [':', I], ['6', Y]].map(([s, col], i) => {
    const c = card([{ text: s, color: col }]); c.position.set(OD - 0.72 + i * 0.24, 0.78, 0.36); c.rotation.y = -(i - 3) * 0.03; scene.add(c); return c;
  });
  function arc(x0, x1, h, color) {
    const cv = new THREE.QuadraticBezierCurve3(V(x0, 1.16, 0.38), V((x0 + x1) / 2, 1.16 + h, 0.42), V(x1, 1.16, 0.38));
    const m = new THREE.Mesh(new THREE.TubeGeometry(cv, 48, 0.014, 8, false), toon(color, { surf: '' })); scene.add(m);
    m.userData.n = m.geometry.index.count; m.geometry.setDrawRange(0, 0); return m;
  }
  const arcU = arc(OD - 0.72, OD + 0.72, 0.55, Y), arcM = arc(OD - 0.24, OD + 0.24, 0.26, PAL.blue);
  const growArc = (m, t, t0, d = 0.6) => { const u = ease.inOut(ramp(t, t0, t0 + d)); m.visible = u > 0 && t < LB(19) + 0.5; m.geometry.setDrawRange(0, Math.floor(u * m.userData.n / 6) * 6); };
  const xD = [0, 6].map(i => { const c = box(0.012, 0.012, 0.012, R); return c; });

  // the set boundaries (hard cuts)
  const cutB = LA(3) - 0.25, cutC = LA(14) - 0.25, cutD = LA(18) - 0.25, cutE = LA(22) - 0.25, cutA2 = LA(25) - 0.25;
  const setAt = t => t < cutB ? 'A' : t < cutC ? 'B' : t < cutD ? 'C' : t < cutE ? 'D' : t < cutA2 ? 'E' : 'A2';
  const MOOD = { A: 'study', B: 'storehouse', C: 'workshop', D: 'parlor', E: 'cellar', A2: 'study' };

  // ---------- camera ----------
  const A0 = { pos: [0.1, 1.62, 3.75], look: [0.08, 1.62, -0.9], fov: 42 };
  const CAM = [
    { t: 0, ...A0 },
    { t: LA(1) + 0.8, pos: [0.2, 1.72, 3.2], look: [0.18, 1.8, -0.9], fov: 42 },
    { t: LB(2), pos: [0.26, 1.75, 2.95], look: [0.22, 1.85, -0.9], fov: 42 },
    // B1 identities
    { t: cutB, pos: [OB - 0.75, 1.55, 3.9], look: [OB - 0.7, 1.62, -1.0], fov: 43, cut: true },
    { t: LB(5) - 0.2, pos: [OB - 0.6, 1.6, 3.5], look: [OB - 0.6, 1.7, -1.0], fov: 43 },
    // B2 rack: whole, then row by row
    { t: LA(6) + 0.3, pos: [OB + 1.05, 1.4, 4.8], look: [OB + 1.05, 1.25, -0.9], fov: 44 },
    { t: LA(7) + 0.1, pos: [OB + 1.1, 1.65, 3.6], look: [OB + 1.05, 1.5, -0.9], fov: 43 },
    { t: LB(7) + 0.2, pos: [OB + 1.15, 1.6, 3.6], look: [OB + 1.1, 1.48, -0.9], fov: 43 },
    { t: LA(8) + 0.3, pos: [OB + 1.05, 1.3, 3.6], look: [OB + 1.05, 1.12, -0.9], fov: 43 },
    { t: LA(9) + 0.3, pos: [OB + 1.1, 1.0, 3.7], look: [OB + 1.1, 0.78, -0.9], fov: 43 },
    { t: LB(9), pos: [OB + 1.15, 0.98, 3.7], look: [OB + 1.15, 0.76, -0.9], fov: 43 },
    { t: LA(10) + 0.3, pos: [OB + 1.0, 0.85, 3.6], look: [OB + 1.0, 0.5, -0.9], fov: 43 },
    { t: LA(11) + 0.3, pos: [OB + 1.05, 1.55, 4.8], look: [OB + 1.05, 1.42, -0.9], fov: 44 },
    { t: WD(12, 'Buang') - 0.2, pos: [OB + 1.2, 1.6, 4.9], look: [OB + 1.2, 1.42, -0.9], fov: 44 },
    { t: LB(12), pos: [OB + 1.25, 1.55, 5.0], look: [OB + 1.25, 1.4, -0.9], fov: 44 },
    { t: LB(13), pos: [OB + 1.0, 1.95, 4.2], look: [OB + 1.0, 2.0, -0.9], fov: 43 },
    // C tiles
    { t: cutC, pos: [OC - 0.15, 1.6, 4.6], look: [OC - 0.1, 1.55, -1.0], fov: 43, cut: true },
    { t: LB(15), pos: [OC + 0.05, 1.65, 4.2], look: [OC + 0.1, 1.6, -1.0], fov: 43 },
    { t: LB(16), pos: [OC + 0.2, 1.5, 4.4], look: [OC + 0.2, 1.45, -1.0], fov: 43 },
    { t: LB(17), pos: [OC + 0.1, 1.55, 3.9], look: [OC + 0.15, 1.55, -1.0], fov: 43 },
    // D cards
    { t: cutD, pos: [OD - 0.05, 1.35, 4.4], look: [OD - 0.05, 1.2, 0.0], fov: 43, cut: true },
    { t: LB(18), pos: [OD + 0.05, 1.4, 4.2], look: [OD + 0.0, 1.25, 0.0], fov: 43 },
    { t: LA(19) + 0.6, pos: [OD, 1.75, 4.6], look: [OD - 0.05, 1.7, -0.6], fov: 43 },
    { t: LB(21), pos: [OD + 0.05, 1.85, 4.1], look: [OD, 1.9, -0.9], fov: 43 },
    // E trap
    { t: cutE, pos: [OE + 0.3, 1.45, 4.6], look: [OE + 0.35, 1.3, -0.9], fov: 44, cut: true },
    { t: LB(22), pos: [OE + 0.2, 1.6, 4.0], look: [OE + 0.2, 1.75, -1.0], fov: 43 },
    { t: LB(23), pos: [OE + 0.1, 1.7, 3.8], look: [OE + 0.1, 1.95, -1.0], fov: 43 },
    { t: LB(24), pos: [OE + 0.05, 1.55, 3.9], look: [OE + 0.05, 1.65, -1.0], fov: 43 },
    // A2 ending: board challenge, follow / SKORIN signs on the table, then home to frame 0
    { t: cutA2, pos: [0.22, 1.72, 3.2], look: [0.2, 1.82, -0.9], fov: 42, cut: true },
    { t: LB(25), pos: [0.2, 1.62, 3.5], look: [0.18, 1.72, -0.9], fov: 42 },
    { t: LA(26) + 0.4, pos: [0.4, 1.4, 3.6], look: [0.45, 1.3, -0.3], fov: 42 },
    { t: LB(27) + 0.3, pos: [0.35, 1.42, 3.5], look: [0.4, 1.32, -0.3], fov: 42 },
    { t: LB(28) + 0.2, ...A0 },
    { t: DURATION, ...A0 },
  ];

  const cap = document.getElementById('cap');
  const hp = new THREE.Vector3();

  function renderAt(t) {
    t = Math.max(0, Math.min(DURATION - 1e-4, t));
    const S = setAt(t);
    setMood(world, MOOD[S]);
    setCamera(world, t, CAM);

    // ---------- host ----------
    const look0 = [{ t: 0, v: [0, 0] }];
    if (S === 'A' || S === 'A2') {
      host.position.set(-0.62, 0, -0.45); host.rotation.y = 0.2;
      poseFigure(host, t, [
        { t: 0, pose: 'pointL' }, { t: LA(1) + 1.2, pose: 'explain' }, { t: WD(2, 'Kebetulan'), pose: 'palms' },
        { t: cutA2, pose: 'pointL' }, { t: WD(25, 'Tulis'), pose: 'explain' }, { t: LA(26), pose: 'pointL' }, { t: LA(27), pose: 'pointL' }, { t: LA(28), pose: 'palms' },
        { t: LB(28) + 0.2, pose: 'pointL' },
      ], { look: look0, blinkSeed: 3 });
    } else if (S === 'B') {
      const walkT0 = LA(6) - 0.1, walkT1 = LA(6) + 1.3;
      const x = lerp(OB - 1.55, OB - 0.15, ease.inOut(ramp(t, walkT0, walkT1)));
      host.position.set(x, 0, -0.3);
      host.rotation.y = t < walkT0 ? 0.25 : t < walkT1 ? lerp(Math.PI / 2, 0.3, ease.inOut(ramp(t, walkT1 - 0.4, walkT1))) : 0.3;
      poseFigure(host, t, [
        { t: 0, pose: 'pointL' }, { t: LA(4), pose: 'explain' }, { t: LA(5), pose: 'pointL' }, { t: walkT0, pose: 'idle' },
        { t: walkT1, pose: 'pointL' }, { t: LA(10), pose: 'pointDown' }, { t: LA(11), pose: 'explain' }, { t: WD(11, 'Persis'), pose: 'wow' },
        { t: LA(12), pose: 'pointL' }, { t: LA(13), pose: 'cheer' },
      ], { walk: [{ t0: walkT0, t1: walkT1 }], blinkSeed: 7, look: look0 });
    } else if (S === 'C') {
      host.position.set(OC - 1.05, 0, -0.35); host.rotation.y = 0.35;
      poseFigure(host, t, [
        { t: 0, pose: 'explain' }, { t: LA(15), pose: 'pointL' }, { t: LA(16), pose: 'explain' }, { t: WD(16, 'Buang'), pose: 'pointL' },
        { t: LA(17), pose: 'pointL' }, { t: WD(17, 'sisanya juga'), pose: 'cheer' },
      ], { blinkSeed: 11, look: look0 });
    } else if (S === 'D') {
      host.position.set(OD - 1.0, 0, -0.5); host.rotation.y = 0.3;
      poseFigure(host, t, [
        { t: 0, pose: 'pointDown' }, { t: LA(19), pose: 'explain' }, { t: LA(20), pose: 'pointL' }, { t: LA(21), pose: 'explain' }, { t: WD(21, 'coret'), pose: 'pointL' },
      ], { blinkSeed: 13, look: look0 });
    } else {
      host.position.set(OE - 0.85, 0, -0.4); host.rotation.y = 0.3;
      poseFigure(host, t, [
        { t: 0, pose: 'palms' }, { t: WD(22, 'Sembilan kali'), pose: 'pointL' }, { t: LA(23), pose: 'explain' }, { t: LA(24), pose: 'wow' },
        { t: WD(24, 'cuma bisa'), pose: 'explain' }, { t: WD(24, 'Untuk memastikan'), pose: 'pointL' },
      ], { blinkSeed: 17, look: look0 });
    }
    setMouth(host, speaking(t) && Math.sin(t * 23) > -0.2);

    // ---------- A: hook + ending ----------
    const inA = S === 'A' || S === 'A2';
    const L = A.L;
    // frame 0: the title question is already on the board (thumbnail); it stays through the hook and comes back at the end
    draw(L.title, t, -1, 0.1, Infinity); draw(L.title2, t, -1, 0.1, Infinity);
    draw(L.r1, t, WD(1, 'Jumlah') + 0.1, 1.2, cutA2); draw(L.r2, t, WD(2, 'Sisa') + 0.1, 1.2, cutA2); draw(L.r3, t, WD(2, 'Kebetulan') - 0.1, 0.4, cutA2);
    draw(L.c1, t, cutA2 + 0.3, 0.9, LA(28)); draw(L.c2, t, WD(25, 'Tulis') - 0.1, 0.6, LA(28));
    pop(A.follow, t, LA(26) - 0.1, LA(27) - 0.25); pop(A.sk, t, LA(27) - 0.05, LA(28) + 0.3);

    // ---------- B: casting out nines ----------
    const BL = B.L;
    draw(BL.i10, t, WD(3, 'sepuluh'), 0.7); draw(BL.i100, t, WD(4, 'Seratus'), 0.7); draw(BL.i1000, t, WD(4, 'Seribu'), 0.8);
    draw(BL.i9, t, LA(5) + 0.2, 1.4);
    // the crates arrive with "bongkar"
    const tIn = WD(6, 'bongkar');
    pop(B.k1000, t, tIn); pop(B.k100, t, tIn + 0.18);
    B.tens.forEach((k, i) => pop(k, t, tIn + 0.36 + i * 0.05)); B.units.forEach((k, i) => pop(k, t, tIn + 0.75 + i * 0.05));
    draw(BL.dec, t, WD(6, 'seribu') - 0.1, 1.3);
    const t1000 = WD(7, 'buang'), t100 = WD(8, 'buang'), tTen = WD(9, 'buang'), tTenEnd = WD(9, 'Tujuh puluhan') + 0.6;
    const binP = B.binTop;
    const shed = (k, ts, tf, d = 0.75) => {   // label turns into its nines at ts, the crate is thrown at tf
      k.userData.faces[0].visible = t < ts; if (k.userData.faces[1]) k.userData.faces[1].visible = t >= ts;
      const p0 = k.userData.home ??= k.position.clone();
      fly(k, t, tf, d, p0, binP, 0.45);
    };
    shed(B.k1000, t1000, WD(7, 'sisa satu') - 0.35, 0.8); shed(B.k100, t100, WD(8, 'sisa satu') - 0.35, 0.8);
    const tenAt = i => tTen + 0.05 + i * (tTenEnd - tTen) / 7;
    B.tens.forEach((k, i) => shed(k, tenAt(i), tenAt(i) + 0.3, 0.55));
    // the ones left behind: they pop in as the big crate leaves …
    const leftIn = [WD(7, 'sisa satu') + 0.15, WD(8, 'sisa satu') + 0.15, ...B.tens.map((_, i) => tenAt(i) + 0.45)];
    const tAll = WD(12, 'Buang');   // … and later all 9 of them go into the bin, one by one
    B.lefts.forEach((k, i) => {
      pop(k, t, leftIn[i]);
      const p0 = k.userData.home ??= k.position.clone();
      if (t >= tAll + i * 0.13) fly(k, t, tAll + i * 0.13, 0.5, p0, binP, 0.5);
    });
    // the six units turn yellow ("tetap 6")
    const tSix = WD(10, 'tetap');
    B.units.forEach((k, i) => { k.visible = k.visible && t < tSix + i * 0.08; });
    B.uy.forEach((k, i) => pop(k, t, tSix + i * 0.08));
    draw(BL.left, t, LA(11) + 0.15, 1.4); draw(BL.sum, t, WD(12, 'Jumlahnya'), 0.8); draw(BL.six, t, WD(12, 'sisa enam') - 0.1, 0.6);
    draw(BL.rule, t, WD(13, 'jumlah digit'), 1.0);

    // ---------- C: tiles ----------
    const tT = WD(14, 'Lihat');
    const fallAt = [WD(16, 'Bagian') + 0.2, WD(16, 'pasti') + 0.1, WD(16, 'dibagi') + 0.1], dropAt = WD(16, 'Buang');
    for (const o of C.tiles) {
      const tin = tT + o.r * 0.09 + o.c * 0.012;
      let mat = C.mats.c;
      if (o.reg < 3 && t >= fallAt[o.reg]) mat = C.mats.b;
      if (o.reg === 3 && t >= WD(17, 'Sisanya')) mat = C.mats.y;
      o.m.material = mat;
      const s = Math.max(1e-4, spring(t - tin, 0.6, 14)); o.m.scale.setScalar(s); o.m.visible = t >= tin;
      if (o.reg < 3) {
        const td = dropAt + o.reg * 0.25 + ((o.r * 7 + o.c * 3) % 9) * 0.035;
        if (t >= td) { const u = t - td; o.m.position.y = o.y - 2.2 * u * u - 0.1 * u; o.m.rotation.z = u * ((o.c % 3) - 1) * 2; o.m.visible = o.m.visible && o.m.position.y > 0.05; }
        else { o.m.position.y = o.y; o.m.rotation.z = 0; }
      }
    }
    const CL = C.L;
    draw(CL.title, t, WD(14, 'sebelas'), 0.7);
    draw(CL.split, t, LA(15) + 0.1, 1.5);
    C.dv.visible = C.dh.visible = t >= WD(15, 'Dua belas') && S === 'C';
    draw(CL.r9, t, WD(15, 'sembilan'), 0.25); draw(CL.r2, t, WD(15, 'dua.'), 0.25);
    draw(CL.c9, t, WD(15, 'sembilan tambah tiga'), 0.25); draw(CL.c3, t, WD(15, 'tiga.'), 0.25);
    draw(CL.six, t, WD(17, 'dua kali'), 0.7); draw(CL.rem, t, WD(17, 'Seratus'), 1.0);

    // ---------- D: cards and arcs ----------
    const tc = LA(18) + 0.15;
    CARDS.forEach((c, i) => pop(c, t, tc + i * 0.16, LB(19) + 0.5 + i * 0.03));
    growArc(arcU, t, WD(19, 'Ujung'), 0.7); growArc(arcM, t, WD(19, 'Tengah'), 0.5);
    const DL = D.L;
    draw(DL.u, t, WD(19, 'dua kali enam'), 0.8); draw(DL.m, t, WD(19, 'tiga kali empat'), 0.8);
    draw(DL.same, t, WD(20, 'Jadi'), 0.9); draw(DL.diff, t, WD(21, 'beda'), 0.9); draw(DL.ex, t, WD(21, 'Langsung'), 0.8);
    xD.forEach(o => (o.visible = false));

    // ---------- E: the trap ----------
    const EL = E.L, t9 = WD(22, 'Sembilan kali');
    // the block only illustrates "9 × anything"; it sinks before the camera tilts up to the board (it would sit behind the caption)
    for (const { k, y, at } of E.nine) { const ta = t9 - 0.2 + at, out = ease.in(ramp(t, LA(23) - 0.3 + at, LA(23) + at)); k.visible = t >= ta && out < 1; k.position.y = y + 0.5 * (1 - spring(t - ta, 0.55, 16)); k.scale.setScalar(Math.max(1e-4, 1 - out)); }
    draw(E.n9, t, t9 + 0.5, 0.3, LA(23) - 0.2);
    const swapE = LA(23) - 0.05;
    draw(EL.a, t, t9 - 0.1, 0.7, swapE); draw(EL.b, t, WD(22, 'digital root') - 0.4, 0.7, swapE); draw(EL.c, t, WD(22, 'digital root') + 0.3, 0.6, swapE);
    draw(EL.p, t, swapE + 0.2, 0.9); draw(EL.k, t, WD(23, 'kelipatan'), 0.8);
    draw(EL.pass, t, LA(24) + 0.1, 0.8); draw(EL.no, t, WD(24, 'padahal'), 0.6);
    draw(EL.dr, t, WD(24, 'cuma bisa'), 0.8); draw(EL.cs, t, WD(24, 'Untuk memastikan'), 0.8);

    // set visibility: only the current set's moving parts are shown (static rooms sit far apart)
    const show = (o, on) => { if (!on) o.visible = false; };
    [B.k1000, B.k100, ...B.tens, ...B.units, ...B.lefts, ...B.uy].forEach(o => show(o, S === 'B'));
    C.tiles.forEach(o => show(o.m, S === 'C'));
    [...CARDS, arcU, arcM].forEach(o => show(o, S === 'D'));
    E.nine.forEach(o => show(o.k, S === 'E'));
    if (!inA) { A.follow.visible = A.sk.visible = false; }

    for (const o of world.noNormal) o.userData.update?.(t);
    setCaption(cap, t, CAPS);
    world.render(t);
  }
  return renderAt;
}
