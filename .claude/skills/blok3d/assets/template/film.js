const LANG = 'id';
// blok3d demo film: "Di dunia ini, berbagi = 1/2" (±12 s). Copy the patterns, replace the story.
// Build: sh make.sh [id|en]  →  film.js = lang_<L>.js + head.js + kit.js + scene.js (one ES module).
// head.js holds the story: narration, caption cards, shots, camera. scene.js builds the sets and animates them.
import { THREE, PAL, MOODS, makeWorld, setMood, setCamera, spring, ramp, ease, lerp, fontsReady, mulberry32 } from './engine.js';
import { mergeGeometries } from './lib/addons/utils/BufferGeometryUtils.js';
import { blokLook, skyTexture, part, plastic, blockFigure, setFace, exprAt, poseBlock, label, labelTex, showLabel } from './blok.js';

export const DURATION = 12.5;
const END = 12.0;                                    // hard cut to black

// ---------- narration ----------
// [t0, t1, text]: one spoken sentence group. " | " separates the phrase cards of the SRT; every card is a WHOLE phrase
// (never cut "Hari ini aku | ulang tahun"). The screen shows the words one at a time (in-this-town captions).
// Digits stay digits; the VO file spells them out. Pace: id ~2.3–2.5 words/s, en ~2.7.
const LINES = {
  id: [
    [0.3, 3.8, 'Di dunia ini, | kalau kamu berbagi, | kamu wajib memberi\ntepat 1/2.'],
    [4.4, 7.4, 'Hari ini Raka datang. | Kueku cuma 1.'],
    [7.8, 11.4, 'Jadi dia dapat 1/2. | Aturan tetap aturan.'],
  ],
  en: [
    [0.3, 3.8, 'In this world, | when you share, | you must give away\nexactly 1/2.'],
    [4.4, 7.4, 'Today Raka came over. | I had just 1 cake.'],
    [7.8, 11.4, 'So he gets 1/2. | Rules are rules.'],
  ],
};
// text inside the scenes, per language
const TX = {
  id: { rule: ['DI DUNIA INI', 'BERBAGI = '], banner: 'RUMAH RAKA' },
  en: { rule: ['IN THIS WORLD', 'SHARING = '], banner: "RAKA'S HOUSE" },
}[LANG];

// cards timed by length inside their sentence window. The cards make the SRT; the screen shows one word at a time.
const CHUNKS = [];
for (const [t0, t1, text] of LINES[LANG]) {
  const cards = text.split(' | '), len = cards.map(c => c.length + 6), tot = len.reduce((a, b) => a + b, 0);
  let t = t0; cards.forEach((c, i) => { const d = (t1 - t0) * len[i] / tot; CHUNKS.push({ t0: t, t1: i === cards.length - 1 ? t1 : t + d, text: c }); t += d; });
}
const WORDS = captionWords(CHUNKS);                  // (src/kit.js)
const cutAt = (word, n = 0) => wordAt(WORDS, word, n) - 0.08;   // cut 2–3 frames before the key word

const Y = PAL.yellow, INK = '#1F2630', BLUE = PAL.blue, RED = PAL.red;
// sets live far apart and are shown one at a time: T town, D the house (inside)
const OT = new THREE.Vector3(0, 0, 0), OD = new THREE.Vector3(500, 0, 0);
const v = (o, x, y, z) => [o.x + x, o.y + y, o.z + z];

// ---------- story clock ----------
const T_DOOR = 4.5, T_WALK = [4.7, 6.3], T_GIVE = 8.0;

// ---------- shots ----------
const SHOTS = [
  { t: 0, kind: 'T', mood: 'day' },
  { t: 4.2, kind: 'D', mood: 'room' },
];
const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t) s = x; return s; };

// ---------- camera: in-this-town rhythm, a cut about every 2 s, 2–3 frames before the key word ----------
// One slow move per shot. About half the shots wide (figures small, the world above them); close-ups only when a face changes.
// Words differ per language, so the cuts are placed on words of the current language.
const K = LANG === 'en' ? { s2: ['you', 1], s4: ['I'], s5: ['So'], s6: ['Rules'] }
                        : { s2: ['kamu', 1], s4: ['Kueku'], s5: ['Jadi'], s6: ['Aturan'] };
const C2 = cutAt(...K.s2), C4 = cutAt(...K.s4), C5 = cutAt(...K.s5), C6 = cutAt(...K.s6);
const CAM = [
  // 1 · wide street: the host small in a living town
  { t: 0, pos: v(OT, 2.0, 2.3, 10.2), look: v(OT, 0.0, 1.7, -1.5), fov: 42 },
  { t: C2, pos: v(OT, 1.6, 2.2, 9.0), look: v(OT, 0.0, 1.7, -1.3), fov: 42 },
  // 2 · medium on the host and the rule
  { t: C2, pos: v(OT, 1.0, 1.95, 4.4), look: v(OT, 0.0, 1.85, 0.0), fov: 42, cut: true },
  { t: 4.2, pos: v(OT, 0.8, 1.95, 3.9), look: v(OT, 0.0, 1.85, 0.0), fov: 42 },
  // 3 · the room, wide: Raka comes in through the door
  { t: 4.2, pos: v(OD, 0.6, 1.8, 4.6), look: v(OD, -0.45, 1.2, -0.7), fov: 42, cut: true },
  { t: C4, pos: v(OD, 0.5, 1.78, 4.25), look: v(OD, -0.45, 1.2, -0.65), fov: 42 },
  // 4 · the one cake, the host behind it
  { t: C4, pos: v(OD, 0.5, 1.6, 2.45), look: v(OD, 0.0, 1.25, -0.35), fov: 42, cut: true },
  { t: C5, pos: v(OD, 0.42, 1.58, 2.2), look: v(OD, 0.0, 1.25, -0.35), fov: 42 },
  // 5 · over the table: half the cake flies to his plate, the 1/2 pops up; drift toward Raka
  { t: C5, pos: v(OD, 1.55, 1.95, 3.7), look: v(OD, -0.45, 1.25, -0.3), fov: 42, cut: true },
  { t: C6, pos: v(OD, 1.25, 1.9, 3.2), look: v(OD, -0.6, 1.3, -0.2), fov: 42 },
  // 6 · close on the host: rules are rules
  { t: C6, pos: v(OD, 0.3, 1.68, 1.7), look: v(OD, 0.0, 1.5, -0.62), fov: 42, cut: true },
  { t: END, pos: v(OD, 0.25, 1.66, 1.4), look: v(OD, 0.0, 1.52, -0.62), fov: 42 },
];
// ---------- blok3d kit: the neighbourhood and the rooms, at human scale ----------
// Needs (from head.js): THREE, part, plastic, blockFigure, poseBlock, setFace, labelTex, mulberry32, mergeGeometries.
// Static pieces are baked per material with bake(group); mark moving things with userData.keep = true.

// ---------- the neighbourhood, at the scale of the people: a person 1.8 m, a door 2.1 m, a storey 3 m ----------
// Static pieces are baked (merged by material) so a whole street costs a few dozen draw calls.
const LIFE = [];                                    // per-frame updates of the moving things: { g, f(t) }

// ---------- captions: one word on screen at a time (in-this-town style) ----------
// The narration is written as whole-phrase cards (CHUNKS, " | " in LINES): those make the SRT.
// The screen shows their words one by one, yellow with a thick black edge, each popping in with a 6-frame bounce.
function captionWords(cards) {
  const out = [];
  for (const c of cards) {
    const ws = c.text.split(/\s+/).filter(Boolean), D = c.t1 - c.t0;
    // time by length, but every word stays at least 0.22 s (its 6-frame bounce plus a beat)
    const len = ws.map(w => w.length + 4), d = new Array(ws.length).fill(0), fixed = new Set();
    for (let pass = 0; pass < ws.length; pass++) {
      const free = ws.map((_, i) => i).filter(i => !fixed.has(i)), rest = D - fixed.size * 0.22, tot = free.reduce((a, i) => a + len[i], 0);
      let changed = false;
      for (const i of free) { d[i] = rest * len[i] / tot; if (d[i] < 0.22) { fixed.add(i); changed = true; } }
      if (!changed) break;
    }
    for (const i of fixed) d[i] = 0.22;
    if (fixed.size === ws.length) d.fill(D / ws.length);
    let t = c.t0;
    ws.forEach((w, i) => { out.push({ t0: t, t1: t + d[i], text: w.replace(/[.,;:]+$/, '') }); t += d[i]; });
  }
  return out;
}
// When the n-th (from 0) word equal to `text` starts. Cut 2–3 frames before it: { t: wordAt(WORDS, '1/2') - 0.08, cut: true }
function wordAt(words, text, n = 0) {
  const k = text.toLowerCase().replace(/[.,;:!?]+$/, ''), hits = words.filter(w => w.text.toLowerCase().replace(/[!?]+$/, '') === k);
  if (!hits[n]) throw new Error(`wordAt: no word "${text}" #${n}`);
  return hits[n].t0;
}
function drawCaption(cap, words, t, tEnd = Infinity) {
  const w = t < tEnd ? words.find(w => t >= w.t0 && t < w.t1) : null;
  if (!w) { cap.style.opacity = 0; return; }
  if (cap.textContent !== w.text) cap.textContent = w.text;
  const u = Math.min(1, (t - w.t0) / 0.2);                    // 6 frames at 30 fps
  const s = u < 0.55 ? 0.55 + 0.6 * ease.out(u / 0.55) : 1.15 - 0.15 * ease.inOut((u - 0.55) / 0.45);
  cap.style.opacity = 1; cap.style.transform = `translate(-50%, -50%) scale(${s.toFixed(3)})`;
}
const box = (w, h, d, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof mat === 'string' ? plastic(mat) : mat); m.castShadow = m.receiveShadow = true; return m; };
const put = (g, m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
const cyl = (rt, rb, h, mat, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof mat === 'string' ? plastic(mat) : mat); m.castShadow = m.receiveShadow = true; return m; };
const texCache = new Map();
function ctex(key, w, h, draw, rep) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  if (rep) { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(...rep); }
  texCache.set(key, tx); return tx;
}
// merge every untextured static mesh under g into one mesh per material
function bake(g) {
  g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), groups = new Map(), drop = [];
  g.traverse(o => {
    if (!o.isMesh || o.userData.keep || Array.isArray(o.material) || o.material.map || o.material.transparent) return;
    for (let p = o.parent; p && p !== g; p = p.parent) if (p.userData.keep) return;
    const geo = o.geometry.index ? o.geometry.clone() : o.geometry.clone();
    for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
    if (!geo.index) geo.setIndex([...Array(geo.attributes.position.count).keys()]);
    geo.clearGroups();
    geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const k = o.material.uuid; if (!groups.has(k)) groups.set(k, { mat: o.material, geos: [], shadow: o.castShadow }); groups.get(k).geos.push(geo); drop.push(o);
  });
  drop.forEach(o => o.parent.remove(o));
  for (const { mat, geos, shadow } of groups.values()) {
    const m = new THREE.Mesh(mergeGeometries(geos, false), mat); m.castShadow = shadow; m.receiveShadow = true; g.add(m);
    geos.forEach(x => x.dispose());
  }
}

const GLASS = '#8FC8E8', FRAME = '#FFFFFF', DARK = '#3A3F48';
const WALLS = ['#F6E2B8', '#CFE6F2', '#F5CACA', '#D7EDC0', '#FBE7A6', '#E4D4F2', '#F7D6B4', '#FFFFFF', '#CDEBE3'];
const ROOFS = ['#C6533F', '#B04636', '#3E6FB0', '#4E8F6A', '#7A4FA0', '#D98A3A', '#8A5A3C'];
function win(g, x, y, z, w = 1.3, h = 1.2, ry = 0, o = {}) {
  const k = new THREE.Group(); k.position.set(x, y, z); k.rotation.y = ry; g.add(k);
  put(k, box(w + 0.14, h + 0.14, 0.08, FRAME), 0, 0, 0.02);
  put(k, box(w, h, 0.06, GLASS), 0, 0, 0.05);
  put(k, box(0.06, h, 0.08, FRAME), 0, 0, 0.07); put(k, box(w, 0.06, 0.08, FRAME), 0, h * 0.15, 0.07);
  put(k, box(w + 0.3, 0.08, 0.22, '#E9E2D2'), 0, -h / 2 - 0.08, 0.1);
  if (o.shade) put(k, box(w + 0.4, 0.06, 0.6, o.shade), 0, h / 2 + 0.32, 0.3).rotation.x = 0.25;
  if (o.curtain) { put(k, box(w * 0.28, h * 0.9, 0.02, o.curtain), -w * 0.33, 0, 0.03); put(k, box(w * 0.28, h * 0.9, 0.02, o.curtain), w * 0.33, 0, 0.03); }
  return k;
}
function doorAt(g, x, z, color = '#8A5A36', w = 0.95, h = 2.15) {
  put(g, box(w + 0.18, h + 0.1, 0.1, FRAME), x, h / 2 + 0.05, z);
  put(g, box(w, h, 0.08, color), x, h / 2, z + 0.03);
  put(g, box(w * 0.7, 0.5, 0.02, '#6A4428'), x, h * 0.72, z + 0.075);
  put(g, box(0.06, 0.06, 0.08, PAL.gold), x + w * 0.38, 1.05, z + 0.09);
  put(g, box(w + 0.5, 0.25, 0.09, '#9FD3E8'), x, h + 0.27, z);       // vent glass over the door
}
function plant(g, x, z, s = 1, y = 0) {
  const p = new THREE.Group(); p.position.set(x, y, z); p.scale.setScalar(s); g.add(p);
  put(p, cyl(0.22, 0.17, 0.4, '#B5623E', 10), 0, 0.2, 0);
  put(p, part(0.55, 0.5, 0.55, '#4FA64A', { r: 0.12 }), 0, 0.62, 0); put(p, part(0.35, 0.35, 0.35, '#62BA57', { r: 0.1 }), 0.12, 0.9, 0.05);
  return p;
}
function tree(g, x, z, s = 1, kind = 0) {
  const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); t.rotation.y = x * 1.7; g.add(t);
  if (kind === 1) {                                 // coconut palm
    const segs = 7; for (let i = 0; i < segs; i++) put(t, cyl(0.15, 0.18, 1.0, '#9A7552', 8), Math.sin(i * 0.25) * 0.25, 0.5 + i * 0.98, 0).rotation.z = -0.06;
    const top = new THREE.Group(); top.position.set(0.45, 7.0, 0); t.add(top);
    for (let i = 0; i < 8; i++) { const f = new THREE.Group(); f.rotation.y = i * Math.PI / 4; top.add(f); const leaf = box(2.6, 0.05, 0.55, '#3F9A47'); leaf.position.set(1.25, -0.45, 0); leaf.rotation.z = -0.38; f.add(leaf); }
    put(top, part(0.5, 0.45, 0.5, '#7A5A2A', { r: 0.15 }), 0, -0.3, 0);
    return t;
  }
  put(t, part(0.4, 2.6, 0.4, '#8A5A36', { r: 0.05 }), 0, 1.3, 0);
  put(t, part(0.18, 1.0, 0.18, '#8A5A36', { r: 0.04 }), 0.4, 2.6, 0).rotation.z = -0.6;
  const g1 = kind === 2 ? '#3F8F45' : '#4FA64A', g2 = kind === 2 ? '#4E9F4C' : '#5DB956';
  put(t, part(3.0, 1.7, 3.0, g1, { r: 0.3 }), 0, 3.2, 0);
  put(t, part(2.2, 1.3, 2.2, g2, { r: 0.3 }), 0.5, 4.2, 0.3);
  put(t, part(1.6, 1.1, 1.6, g1, { r: 0.28 }), -0.7, 3.9, -0.5);
  return t;
}
function fence(g, x0, x1, z, gaps = [], color = '#F2F2EE') {
  for (let x = x0; x < x1 - 0.01; x += 0.2) {
    if (gaps.some(([a, b]) => x > a && x < b)) continue;
    put(g, box(0.05, 1.15, 0.05, color), x + 0.1, 0.78, z);
  }
  const segs = [[x0, x1]]; gaps.forEach(([a, b]) => { const s = segs.pop(); segs.push([s[0], a], [b, s[1]]); });
  for (const [a, b] of segs) if (b - a > 0.05) {
    put(g, box(b - a, 0.55, 0.22, '#C9C2B4'), (a + b) / 2, 0.275, z);
    put(g, box(b - a, 0.06, 0.08, color), (a + b) / 2, 1.33, z);
    for (const px of [a, b]) put(g, box(0.3, 1.6, 0.3, '#E9E2D2'), px, 0.8, z);
  }
}
function motorbike(g, x, z, ry, color = '#D94A3A') {
  const m = new THREE.Group(); m.position.set(x, 0, z); m.rotation.y = ry; g.add(m);
  for (const wz of [-0.62, 0.62]) { const w = cyl(0.3, 0.3, 0.12, '#262A30', 14); w.rotation.z = Math.PI / 2; w.position.set(0, 0.3, wz); m.add(w); }
  put(m, part(0.3, 0.32, 1.1, color, { r: 0.08 }), 0, 0.62, 0.05);
  put(m, part(0.28, 0.12, 0.6, '#262A30', { r: 0.05 }), 0, 0.84, -0.12);
  put(m, part(0.08, 0.6, 0.08, '#9AA1AA', { r: 0.02 }), 0, 0.8, 0.6).rotation.x = -0.3;
  put(m, part(0.6, 0.05, 0.05, '#262A30', { r: 0.02 }), 0, 1.08, 0.5);
  put(m, part(0.14, 0.12, 0.06, '#FFF4C4', { r: 0.03 }), 0, 0.95, 0.72);
  return m;
}
function car(color, kind = 0) {
  const c = new THREE.Group();
  const L = kind ? 4.6 : 4.0, H = kind ? 1.25 : 0.8;
  put(c, part(1.75, H, L, color, { r: 0.15 }), 0, 0.35 + H / 2, 0);
  if (!kind) { put(c, part(1.6, 0.68, 2.2, color, { r: 0.15 }), 0, 1.45, -0.2); put(c, box(1.62, 0.5, 2.0, '#2E4E6A'), 0, 1.46, -0.2); }
  else { put(c, box(1.77, 0.55, L - 1.2, '#2E4E6A'), 0, 1.35, -0.3); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = cyl(0.34, 0.34, 0.26, '#262A30', 14); w.rotation.z = Math.PI / 2; w.position.set(sx * 0.8, 0.34, sz * L * 0.32); c.add(w); }
  for (const sx of [-1, 1]) { put(c, box(0.32, 0.16, 0.06, '#FFF4C4'), sx * 0.6, 0.85, L / 2); put(c, box(0.32, 0.14, 0.06, '#E24B4B'), sx * 0.62, 0.85, -L / 2); }
  put(c, box(1.0, 0.2, 0.04, '#F4F1E6'), 0, 0.55, L / 2 + 0.01);
  return c;
}
function signBoard(g, text, x, y, z, w, h, color, bg, ry = 0) {
  const tx = ctex('sign' + text + color + bg, 1024, Math.round(1024 * h / w), (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, H - 14, W, 14);
    let s = H * 0.66; c.font = `400 ${s}px Lilita`; while (c.measureText(text).width > W * 0.88) { s *= 0.92; c.font = `400 ${s}px Lilita`; }
    c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + s * 0.05);
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), [plastic(bg), plastic(bg), plastic(bg), plastic(bg), plastic('#FFFFFF', { map: tx }), plastic(bg)]);
  m.castShadow = true; m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m;
}

// a house on its lot, front (door) facing +z; lot is w + 3 wide, 9.5 deep (house 6 deep, front yard 3.5)
function rumah(g, x, z, ry, r) {
  const pick = a => a[Math.floor(r() * a.length)];
  const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = ry; g.add(h);
  const W = 6.5 + Math.floor(r() * 3), D = 6, floors = r() < 0.4 ? 2 : 1, FH = 3.1, HT = FH * floors, wall = pick(WALLS), roofC = pick(ROOFS);
  put(h, box(W + 0.2, 0.35, D + 0.2, '#A39A8E'), 0, 0.175, 0);
  put(h, part(W, HT, D, wall, { r: 0.05 }), 0, HT / 2 + 0.3, 0);
  for (let f = 1; f < floors; f++) put(h, box(W + 0.06, 0.18, D + 0.06, '#E9E2D2'), 0, 0.3 + FH * f, 0);
  // roof: hip or gable, with a white fascia
  put(h, box(W + 1.3, 0.16, D + 1.3, FRAME), 0, HT + 0.38, 0);
  if (r() < 0.55) { const rf = cyl(0.01, 1, 1.9, roofC, 4); rf.rotation.y = Math.PI / 4; rf.scale.set((W + 1.3) / 1.414, 1, (D + 1.3) / 1.414); rf.position.y = HT + 1.41; h.add(rf); }
  else { const rf = cyl(1, 1, W + 1.4, roofC, 3); rf.rotation.set(-Math.PI / 2, 0, Math.PI / 2); rf.scale.set((D + 1.3) / 1.732, 1, 1.27); rf.position.y = HT + 1.09; h.add(rf); }
  // front: door, windows, porch
  const dx = (r() < 0.5 ? -1 : 1) * W * 0.18, fz = D / 2;
  doorAt(h, dx, fz + 0.01);
  const cur = pick(['#F2B632', '#E24B4B', '#3D7DD8', '#FFFFFF', '#9B59D0']);
  for (const wx of [-W * 0.36, W * 0.36]) if (Math.abs(wx - dx) > 1.3) win(h, wx, 1.75, fz + 0.01, 1.4, 1.25, 0, { curtain: cur });
  for (let f = 1; f < floors; f++) for (const wx of [-W * 0.25, W * 0.25]) win(h, wx, 0.3 + FH * f + 1.55, fz + 0.01, 1.3, 1.25, 0, { curtain: cur });
  if (floors === 2) { put(h, box(W * 0.5, 0.12, 1.1, '#E9E2D2'), 0, FH + 0.3, fz + 0.55); for (let bx = -W * 0.25; bx <= W * 0.25 + 0.01; bx += 0.25) put(h, box(0.04, 0.9, 0.04, DARK), bx, FH + 0.8, fz + 1.05); put(h, box(W * 0.5, 0.06, 0.06, DARK), 0, FH + 1.25, fz + 1.05); }
  const pw = W * 0.55, px = dx * 0.6;
  put(h, box(pw, 0.2, 1.9, '#D8CFC0'), px, 0.1, fz + 0.95);
  for (const sx of [-1, 1]) put(h, part(0.22, FH - 0.1, 0.22, FRAME, { r: 0.03 }), px + sx * (pw / 2 - 0.15), (FH - 0.1) / 2 + 0.2, fz + 1.75);
  put(h, box(pw + 0.3, 0.14, 2.1, floors === 2 ? '#E9E2D2' : roofC), px, FH + 0.12, fz + 1.0);
  plant(h, px - pw / 2 + 0.4, fz + 1.45, 0.9, 0.2); plant(h, px + pw / 2 - 0.4, fz + 1.45, 0.75, 0.2);
  if (r() < 0.6) { const ch = new THREE.Group(); ch.position.set(px + 0.3, 0.2, fz + 1.2); h.add(ch); put(ch, box(0.5, 0.06, 0.5, '#8A5A36'), 0, 0.45, 0); put(ch, box(0.5, 0.5, 0.06, '#8A5A36'), 0, 0.7, -0.24); for (const a of [-0.2, 0.2]) for (const b of [-0.2, 0.2]) put(ch, box(0.05, 0.45, 0.05, '#6A4428'), a, 0.22, b); }
  // side: AC unit, roof: water tank or dish
  const ac = new THREE.Group(); ac.position.set(W / 2 + 0.2, 2.3, -0.5); ac.rotation.y = Math.PI / 2; h.add(ac);
  put(ac, part(0.8, 0.55, 0.3, '#ECEEF0', { r: 0.03 }), 0, 0, 0); { const fan = cyl(0.2, 0.2, 0.04, '#9AA1AA', 16); fan.rotation.x = Math.PI / 2; fan.position.set(-0.12, 0, 0.16); ac.add(fan); }
  if (r() < 0.5) { const tk = new THREE.Group(); tk.position.set(-W * 0.25, HT + 0.4, -D * 0.25); h.add(tk); for (const a of [-0.4, 0.4]) for (const b of [-0.4, 0.4]) put(tk, box(0.08, 1.6, 0.08, DARK), a, 0.8, b); put(tk, box(1.0, 0.08, 1.0, DARK), 0, 1.6, 0); put(tk, cyl(0.55, 0.55, 1.2, pick(['#E58A2B', '#3D7DD8', '#3FAE5A']), 18), 0, 2.25, 0); }
  else if (r() < 0.6) { const dish = cyl(0.5, 0.08, 0.18, '#E9ECEF', 18); dish.rotation.x = -1.0; dish.position.set(W * 0.3, HT + 1.3, D * 0.1); h.add(dish); }
  // the lot: fence with a gate, yard, maybe a parked motorbike, a mango tree
  const LZ = fz + 3.5, LW = W + 3;
  put(h, box(LW, 0.03, LZ - fz, '#8CCB64'), 0, 0.015, fz + (LZ - fz) / 2);
  put(h, box(1.3, 0.05, LZ - fz - 1.9, '#CFC6B6'), dx, 0.03, fz + 1.9 + (LZ - fz - 1.9) / 2);
  const gx = dx; fence(h, -LW / 2, LW / 2, LZ, [[gx - 1.3, gx + 1.3]]);
  put(h, box(2.5, 1.35, 0.06, '#3A3F48'), gx + (r() < 0.5 ? 0.4 : 0), 0.85, LZ - 0.1);         // sliding gate, half open
  for (let k = 0; k < 6; k++) put(h, box(0.04, 1.2, 0.07, '#5A616C'), gx - 0.9 + k * 0.42, 0.85, LZ - 0.08);
  if (r() < 0.55) motorbike(h, -dx * 0.4 + (dx > 0 ? -1.4 : 1.4), fz + 2.6, Math.PI / 2 + 0.3, pick(['#D94A3A', '#3D7DD8', '#262A30', '#F2B632']));
  if (r() < 0.6) tree(h, (dx > 0 ? -1 : 1) * (W / 2 + 0.6), fz + 2.4, 0.75, 0);
  // house number plate
  put(h, box(0.35, 0.22, 0.03, '#2F5D8A'), dx + 0.9, 2.1, fz + 0.06);
  return h;
}
// a row of shophouses (ruko), 4.5 m a unit, 2–3 storeys, open shop fronts, awnings, signs
const SHOPS = [['TOKO KUE', '#E24B4B', '#FFF4D6'], ['WARUNG MAKAN', '#FFFFFF', '#2F7A4A'], ['APOTEK', '#FFFFFF', '#2E7CC2'], ['FOTOKOPI', '#1F2630', '#F2B632'],
  ['LAUNDRY', '#FFFFFF', '#5A8FD8'], ['BENGKEL', '#FFFFFF', '#D94A3A'], ['SEMBAKO', '#1F2630', '#F7D9A0'], ['BAKSO', '#E24B4B', '#FFFFFF'], ['PULSA', '#FFFFFF', '#9B59D0'], ['ROTI', '#7A3A1A', '#FCE6B8']];
function ruko(g, x, z, ry, n, r, shopIdx) {
  const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = ry; g.add(h);
  const UW = 4.5, D = 9, floors = 2 + (r() < 0.5 ? 1 : 0), G = 3.5, FH = 3.0, HT = G + FH * (floors - 1), W = UW * n;
  const wall = ['#F4EFE6', '#E9E2D2', '#F7E3C6', '#DDE8EE'][Math.floor(r() * 4)];
  put(h, box(W + 0.2, 0.25, D, '#A39A8E'), 0, 0.125, 0);
  put(h, part(W, HT, D, wall, { r: 0.04 }), 0, HT / 2 + 0.25, -0.3);
  put(h, box(W + 0.1, 0.8, 0.3, wall), 0, HT + 0.65, D / 2 - 0.45);              // parapet
  for (let u = 0; u < n; u++) {
    const ux = -W / 2 + UW / 2 + u * UW, [name, fg, bg] = SHOPS[(shopIdx + u) % SHOPS.length], fz = D / 2 - 0.3;
    for (const sx of [-1, 1]) put(h, box(0.3, HT, 0.35, '#FFFFFF'), ux + sx * (UW / 2 - 0.15), HT / 2 + 0.25, fz + 0.05);
    const open = r() < 0.75;
    if (open) {                                     // open shop: dark inside, a counter, shelves of goods
      put(h, box(UW - 0.6, G - 0.6, 0.05, '#4A3A30'), ux, (G - 0.6) / 2 + 0.25, fz - 1.6);
      for (let s = 0; s < 3; s++) { put(h, box(UW - 1.0, 0.06, 0.4, '#8A5A36'), ux, 0.9 + s * 0.7, fz - 1.4);
        for (let k = 0; k < 7; k++) put(h, box(0.3, 0.3 + (k % 3) * 0.08, 0.28, SHIRTS[(k * 3 + s + u) % SHIRTS.length]), ux - (UW - 1.4) / 2 + k * (UW - 1.4) / 6, 1.1 + s * 0.7, fz - 1.4); }
      put(h, part(UW * 0.55, 1.0, 0.6, bg === '#FFFFFF' ? '#D9D2C4' : bg, { r: 0.04 }), ux + 0.4, 0.75, fz - 0.4);
      put(h, box(UW * 0.5, 0.35, 0.45, '#BFE6F7'), ux + 0.4, 1.42, fz - 0.4);
      put(h, box(UW - 0.6, 0.04, 1.6, '#3A2E28'), ux, G + 0.22, fz - 0.8);
    } else {                                        // rolling shutter, half down
      const sh = ctex('shutter', 64, 256, (c, w, hh) => { for (let i = 0; i < 32; i++) { c.fillStyle = i % 2 ? '#B7BDC4' : '#9AA1AA'; c.fillRect(0, i * 8, w, 8); } });
      const m = new THREE.Mesh(new THREE.BoxGeometry(UW - 0.6, G - 0.4, 0.06), plastic('#FFFFFF', { map: sh })); m.position.set(ux, (G - 0.4) / 2 + 0.25, fz - 0.05); h.add(m);
    }
    // striped awning + sign board
    const aw = ctex('awn' + bg, 256, 32, (c, w, hh) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : (bg === '#FFFFFF' ? fg : bg); c.fillRect(i * 32, 0, 32, hh); } });
    const am = new THREE.Mesh(new THREE.BoxGeometry(UW - 0.4, 0.05, 1.5), plastic('#FFFFFF', { map: aw })); am.position.set(ux, G - 0.2, fz + 0.65); am.rotation.x = 0.32; am.castShadow = true; h.add(am);
    signBoard(h, name, ux, G + 0.55, fz + 0.25, UW - 0.7, 0.75, fg, bg);
    for (let f = 1; f < floors; f++) { win(h, ux - 0.95, G + 0.25 + (f - 1) * FH + 1.45, fz + 0.01, 1.2, 1.3); win(h, ux + 0.95, G + 0.25 + (f - 1) * FH + 1.45, fz + 0.01, 1.2, 1.3);
      if (r() < 0.5) { put(h, box(UW - 0.8, 0.1, 0.7, '#E9E2D2'), ux, G + 0.25 + (f - 1) * FH + 0.4, fz + 0.35); put(h, box(UW - 0.8, 0.7, 0.05, DARK), ux, G + 0.25 + (f - 1) * FH + 0.8, fz + 0.68); }
      if (r() < 0.4) put(h, part(0.8, 0.55, 0.3, '#ECEEF0', { r: 0.03 }), ux + 1.6, G + 0.25 + (f - 1) * FH + 0.6, fz + 0.2); }
    if (r() < 0.5) { const tk = cyl(0.55, 0.55, 1.2, ['#E58A2B', '#3D7DD8'][u % 2], 18); tk.position.set(ux, HT + 1.0, -1.5); h.add(tk); }
  }
  return h;
}
// tall buildings for the skyline: window grid texture
function gedung(g, x, z, w, d, ht, color, r) {
  const k = 'ged' + color + Math.round(w) + Math.round(ht);
  const tx = ctex(k, 256, 512, (c, W, H) => {
    c.fillStyle = color; c.fillRect(0, 0, W, H);
    const cols = Math.max(3, Math.round(w / 2.2)), rows = Math.round(ht / 3.2);
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      c.fillStyle = (i * 7 + j * 3) % 11 === 0 ? '#F7E6A8' : '#7FB2D3'; c.fillRect(j * W / cols + W / cols * 0.18, i * H / rows + H / rows * 0.22, W / cols * 0.64, H / rows * 0.55);
    }
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, ht, d), plastic('#FFFFFF', { map: tx })); m.position.set(x, ht / 2, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
  put(g, box(w + 0.4, 0.5, d + 0.4, '#E9E2D2'), x, ht + 0.25, z);
  if (r() < 0.6) put(g, box(0.15, 4, 0.15, DARK), x + w * 0.25, ht + 2.5, z);
  if (r() < 0.6) put(g, cyl(1.2, 1.2, 2.2, '#C9CDD3', 16), x - w * 0.2, ht + 1.6, z);
  return m;
}
function masjid(g, x, z, ry) {
  const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = ry; g.add(h);
  put(h, box(13, 0.5, 11, '#D8CFC0'), 0, 0.25, 0);
  put(h, part(10, 5, 9, '#F4F1E6', { r: 0.05 }), 0, 3.0, -0.5);
  for (let i = -2; i <= 2; i++) { put(h, part(1.1, 2.8, 0.1, '#2E7A5A', { r: 0.4 }), i * 1.9, 2.2, 4.02); }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), plastic('#2E8A64')); dome.position.set(0, 5.5, -0.5); dome.castShadow = true; h.add(dome);
  put(h, cyl(0.12, 0.12, 1.2, PAL.gold, 8), 0, 9.4, -0.5);
  const mn = new THREE.Group(); mn.position.set(6, 0, 3.5); h.add(mn);
  put(mn, cyl(0.7, 0.8, 14, '#F4F1E6', 12), 0, 7, 0); put(mn, cyl(1.0, 1.0, 0.4, '#2E8A64', 12), 0, 11, 0); put(mn, cyl(0.01, 0.75, 1.8, '#2E8A64', 12), 0, 14.9, 0);
  return h;
}
function gerobak(g, x, z, ry) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
  put(c, part(1.5, 0.9, 0.7, '#3D7DD8', { r: 0.04 }), 0, 0.85, 0);
  put(c, box(1.3, 0.5, 0.6, '#CFEFFF'), 0, 1.55, 0); put(c, box(1.5, 0.06, 0.72, '#FFFFFF'), 0, 1.83, 0);
  signBoard(c, 'BAKSO', 0, 0.9, 0.37, 1.1, 0.4, '#E24B4B', '#FFFFFF');
  for (const sx of [-1, 1]) { const w = cyl(0.3, 0.3, 0.08, '#262A30', 14); w.rotation.x = Math.PI / 2; w.rotation.z = Math.PI / 2; w.position.set(sx * 0.45, 0.3, -0.38); w.rotation.set(Math.PI / 2, 0, 0); c.add(w); }
  put(c, cyl(0.04, 0.04, 2.6, DARK, 6), -0.6, 1.3, 0);
  const um = cyl(0.02, 1.4, 0.55, '#F2B632', 8); um.position.set(-0.6, 2.75, 0); c.add(um);
  put(c, cyl(0.22, 0.22, 0.35, '#B8BCC4', 14), 0.45, 2.0, 0);
  const steam = [];
  for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.6, depthWrite: false })); s.userData.keep = true; c.add(s); steam.push(s); }
  LIFE.push({ g: c, f: t => steam.forEach((s, i) => { const u = (t * 0.6 + i / 4) % 1; s.position.set(0.45 + Math.sin(u * 6 + i) * 0.08, 2.2 + u * 1.1, 0); s.scale.setScalar(0.6 + u * 1.4); s.material.opacity = 0.55 * (1 - u); }) });
  return c;
}
function pole(g, x, z) {
  put(g, box(0.24, 8.5, 0.24, '#A7ABB0'), x, 4.25, z);
  put(g, box(0.12, 0.12, 1.8, '#7A7F86'), x, 8.0, z);
  for (const o of [-0.75, 0, 0.75]) put(g, cyl(0.05, 0.07, 0.18, '#E9ECEF', 8), x, 8.15, z + o);
  put(g, part(0.45, 0.7, 0.45, '#8A9097', { r: 0.05 }), x + 0.3, 6.6, z);           // transformer can
  return [x, 8.2, z];
}
function cable(g, a, b, sag = 0.7, mat) {
  const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector3(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u))); }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.025, 4), mat ?? plastic('#2B2F36')); m.castShadow = false; g.add(m); return m;
}
function streetLamp(g, x, z, ry, lampM) {
  const l = new THREE.Group(); l.position.set(x, 0, z); l.rotation.y = ry; g.add(l);
  put(l, cyl(0.07, 0.1, 5.6, '#4A505A', 8), 0, 2.8, 0);
  put(l, box(0.08, 0.08, 1.4, '#4A505A'), 0, 5.55, 0.65);
  const hd = box(0.32, 0.12, 0.6, '#4A505A'); put(l, hd, 0, 5.5, 1.3);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.5), lampM); bulb.position.set(0, 5.43, 1.3); bulb.userData.keep = true; l.add(bulb);
  return l;
}
function birdFlock(g, cx, cy, cz, n, seed) {
  const r = mulberry32(seed), birds = [], m = plastic('#2B2F36');
  const fl = new THREE.Group(); fl.userData.keep = true; g.add(fl);
  for (let i = 0; i < n; i++) { const b = new THREE.Group(); const wl = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.16), m), wr = wl.clone(); wl.position.x = -0.25; wr.position.x = 0.25; const pl = new THREE.Group(), pr = new THREE.Group(); pl.add(wl); pr.add(wr); b.add(pl, pr);
    b.userData = { pl, pr, o: [r() * 6 - 3, r() * 2, r() * 4 - 2], ph: r() * 6 }; fl.add(b); birds.push(b); }
  LIFE.push({ g: fl, f: t => birds.forEach(b => { const { o, ph, pl, pr } = b.userData; const x = ((cx + t * 3.2 + o[0] + 60) % 120) - 60;
    b.position.set(x, cy + o[1] + Math.sin(t * 1.3 + ph) * 0.4, cz + o[2]); b.rotation.y = Math.PI / 2; const a = Math.sin(t * 9 + ph) * 0.6; pl.rotation.z = a; pr.rotation.z = -a; }) });
}
function clouds(g, n, seed, y0, z0, span) {
  const r = mulberry32(seed), m = plastic('#FFFFFF'), all = [];
  for (let i = 0; i < n; i++) { const c = new THREE.Group(); c.userData.keep = true; const k = 3 + Math.floor(r() * 3);
    for (let j = 0; j < k; j++) { const p = part(3 + r() * 4, 1.6 + r() * 1.2, 2.5 + r() * 2, m, { r: 0.6 }); p.castShadow = false; p.position.set(j * 2.4 - k, r() * 0.8, r() * 1.5); c.add(p); }
    c.userData.x0 = -span / 2 + r() * span; c.position.set(c.userData.x0, y0 + r() * 8, z0 - r() * 20); g.add(c); all.push(c); }
  LIFE.push({ g, f: t => all.forEach(c => (c.position.x = ((c.userData.x0 + t * 0.6 + span * 1.5) % span) - span / 2)) });
}
function kite(g, x, y, z, color, seed) {
  const k = new THREE.Group(); k.userData.keep = true; k.position.set(x, y, z); g.add(k);
  const d = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), plastic(color, { side: THREE.DoubleSide })); d.rotation.z = Math.PI / 4; k.add(d);
  const tail = []; for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.3), plastic(i % 2 ? '#FFFFFF' : color, { side: THREE.DoubleSide })); k.add(t); tail.push(t); }
  LIFE.push({ g: k, f: t => { k.position.set(x + Math.sin(t * 0.7 + seed) * 0.8, y + Math.sin(t * 1.1 + seed) * 0.5, z); k.rotation.z = Math.sin(t * 1.3 + seed) * 0.2;
    tail.forEach((s, i) => s.position.set(Math.sin(t * 3 + i * 0.8 + seed) * 0.18 * (i + 1) * 0.4, -0.8 - i * 0.32, 0)); } });
  return k;
}
function cat(g, x, y, z, ry, color = '#E58A2B') {
  const c = new THREE.Group(); c.position.set(x, y, z); c.rotation.y = ry; g.add(c);
  put(c, part(0.22, 0.2, 0.42, color, { r: 0.05 }), 0, 0.14, 0); put(c, part(0.2, 0.18, 0.18, color, { r: 0.05 }), 0, 0.3, 0.2);
  for (const sx of [-1, 1]) put(c, box(0.05, 0.07, 0.04, color), sx * 0.06, 0.42, 0.2);
  put(c, box(0.04, 0.04, 0.3, color), 0, 0.22, -0.32).rotation.x = -0.6;
  return c;
}
// walkers and riders that keep the street alive (positions loop along x)
function traffic(g, roadZ, x0, x1, seed, { cars = 4, bikes = 3, walkers = [], only = 0 } = {}) {
  const r = mulberry32(seed), span = x1 - x0;
  const CC = ['#E24B4B', '#F4F1E6', '#3D7DD8', '#2B2F36', '#F2B632', '#3FAE5A', '#9AA1AA'];
  for (let i = 0; i < cars; i++) { const dir = only || (i % 2 ? 1 : -1), c = car(CC[Math.floor(r() * CC.length)], r() < 0.35 ? 1 : 0); c.userData.keep = true; g.add(c);
    const off = r() * span, sp = 5 + r() * 3, lane = roadZ + dir * 1.6;
    LIFE.push({ g: c, f: t => { const u = ((off + t * sp) % span); c.position.set(dir > 0 ? x0 + u : x1 - u, 0, lane); c.rotation.y = dir * Math.PI / 2; } }); }
  for (let i = 0; i < bikes; i++) { const dir = only || (i % 2 ? -1 : 1), b = motorbike(g, 0, 0, 0, CC[Math.floor(r() * CC.length)]); b.userData.keep = true;
    const rider = npc(700 + seed + i, { hat: 'cap', capColor: '#F4F1E6' }); rider.position.set(0, 0.42, -0.15); rider.userData.legs.L.rotation.x = -1.45; rider.userData.legs.R.rotation.x = -1.45; b.add(rider);
    for (const s of ['L', 'R']) rider.userData.arms[s].S.rotation.set(-1.1, 0, 0);
    const off = r() * span, sp = 7 + r() * 3, lane = roadZ + dir * 0.8;
    LIFE.push({ g: b, f: t => { const u = ((off + t * sp) % span); b.position.set(dir > 0 ? x0 + u : x1 - u, 0, lane); b.rotation.y = dir * Math.PI / 2; } }); }
  for (const [wz, n] of walkers) for (let i = 0; i < n; i++) { const dir = r() < 0.5 ? 1 : -1, f = npc(800 + seed * 3 + i + Math.round(wz * 7)); f.userData.keep = true; g.add(f);
    const off = r() * span, sp = 1.1 + r() * 0.4, ph = r() * 3;
    LIFE.push({ g: f, f: t => { const u = ((off + t * sp) % span); f.position.set(dir > 0 ? x0 + u : x1 - u, 0, wz + (i % 2) * 0.5); f.rotation.y = dir * Math.PI / 2;
      poseBlock(f, t + ph, [{ t: 0, pose: 'idle' }], { walk: [{ t0: -10, t1: 1e4 }] }); } }); }
}
// a whole street along x: road centred on roadZ, sidewalks, lots on both sides (front facing the road), poles, lamps, trees
function street(g, { roadZ, x0, x1, seed, skipNear = [], skipFar = [], nearLots = true, lampM, far2 = true, skyline = true, mosqueAt = null }) {
  const r = mulberry32(seed), RW = 6.4, SW = 2.4, span = x1 - x0, cx = (x0 + x1) / 2;
  const nearZ = roadZ + RW / 2, farZ = roadZ - RW / 2;
  const asphalt = ctex('asphalt', 256, 256, (c, w, h) => { c.fillStyle = '#5B616B'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); } }, [span / 8, 1]);
  const rd = new THREE.Mesh(new THREE.BoxGeometry(span, 0.04, RW), plastic('#FFFFFF', { map: asphalt })); rd.position.set(cx, 0.02, roadZ); rd.receiveShadow = true; g.add(rd);
  for (let x = x0; x < x1; x += 3) put(g, box(1.5, 0.02, 0.14, '#F4F1E6'), x, 0.045, roadZ);
  for (const s of [-1, 1]) put(g, box(span, 0.02, 0.1, '#F4F1E6'), cx, 0.045, roadZ + s * (RW / 2 - 0.25));
  const paving = ctex('paving', 128, 128, (c, w, h) => { c.fillStyle = '#D8D2C4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#C2BBAC'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 32); c.lineTo(w, i * 32); c.stroke(); } }, [span / 2, 1.2]);
  for (const [z, s] of [[nearZ + SW / 2, 1], [farZ - SW / 2, -1]]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(span, 0.18, SW), plastic('#FFFFFF', { map: paving })); sw.position.set(cx, 0.09, z); sw.receiveShadow = true; g.add(sw);
    put(g, box(span, 0.22, 0.18, '#B7B0A2'), cx, 0.11, z - s * (SW / 2 - 0.09));
    for (let x = x0 + 3; x < x1; x += 7.5) put(g, box(0.9, 0.2, 0.4, '#3F4650'), x, 0.1, z - s * (SW / 2 + 0.25));   // drain grates
  }
  // zebra crossing and a speed bump
  for (let k = 0; k < 8; k++) put(g, box(0.5, 0.02, RW - 0.6, '#F4F1E6'), cx + 6 + k * 0.9, 0.046, roadZ);
  put(g, part(0.5, 0.12, RW - 0.4, '#F2B632', { r: 0.05 }), cx - 9, 0.06, roadZ);
  // lots
  const lotsOn = (side, skip) => {
    let x = x0 + 4, k = 0;
    while (x < x1 - 4) {
      const kind = mosqueAt !== null && side < 0 && Math.abs(x - mosqueAt) < 7 ? 'm' : r() < 0.3 ? 'r' : 'h';
      const wlot = kind === 'm' ? 16 : kind === 'r' ? 9.5 : 10.5;
      const xc = x + wlot / 2;
      if (!skip.some(([a, b]) => xc + wlot / 2 > a && xc - wlot / 2 < b)) {
        const front = side > 0 ? nearZ + SW + 0.3 : farZ - SW - 0.3, ry = side > 0 ? Math.PI : 0;
        if (kind === 'h') rumah(g, xc, front - side * -1 * 0 + (side > 0 ? 6.5 : -6.5), ry, mulberry32(seed * 31 + k));
        else if (kind === 'r') ruko(g, xc, front + (side > 0 ? 4.5 : -4.5), ry, 2, mulberry32(seed * 17 + k), k * 3 + (side > 0 ? 5 : 0));
        else masjid(g, xc, front + (side > 0 ? 6 : -6), ry);
      }
      x += wlot + 0.5; k++;
    }
  };
  lotsOn(-1, skipFar); if (nearLots) lotsOn(1, skipNear);
  // second row behind the far side, then the skyline
  if (far2) for (let x = x0 + 2, k = 0; x < x1; x += 9 + r() * 3, k++) rumah(g, x, farZ - SW - 19, 0, mulberry32(seed * 7 + k + 99));
  if (skyline) for (let x = x0 - 10, k = 0; x < x1 + 10; x += 11 + r() * 8, k++) gedung(g, x, farZ - 48 - r() * 15, 8 + r() * 8, 8 + r() * 6, 14 + r() * 26, ['#F4EFE6', '#DDE8EE', '#E9D9C6', '#CFD8E3', '#F2E2D0'][k % 5], r);
  // poles + cables on the far sidewalk, lamps on the near, trees on both
  const tops = []; for (let x = x0 + 2; x < x1; x += 16) tops.push(pole(g, x, farZ - SW + 0.4));
  const cm = plastic('#2B2F36');
  for (let i = 0; i + 1 < tops.length; i++) for (const o of [-0.75, 0, 0.75]) cable(g, [tops[i][0], tops[i][1], tops[i][2] + o], [tops[i + 1][0], tops[i + 1][1], tops[i + 1][2] + o], 0.6, cm);
  for (let x = x0 + 6; x < x1; x += 18) if (!skipNear.some(([a, b]) => x > a - 1 && x < b + 1)) streetLamp(g, x, nearZ + 0.3, Math.PI, lampM);
  for (let x = x0 + 9; x < x1; x += 13) { tree(g, x + r() * 2, farZ - SW + 1.4, 0.8 + r() * 0.25, r() < 0.25 ? 1 : 0); const tx = x + 5 + r() * 2, s = 1.0 + r() * 0.2, k = r() < 0.2 ? 1 : 2; if (!skipNear.some(([a, b]) => tx > a - 2.5 && tx < b + 2.5)) tree(g, tx, nearZ + SW - 0.35, s, k); }
  // parked cars at the far curb, a bus stop
  for (let x = x0 + 14; x < x1; x += 23 + r() * 10) { const c = car(['#F4F1E6', '#E24B4B', '#3D7DD8', '#9AA1AA'][Math.floor(r() * 4)], r() < 0.3 ? 1 : 0); c.position.set(x, 0, farZ + 1.0); c.rotation.y = Math.PI / 2; g.add(c); }
  { const hs = new THREE.Group(); hs.position.set(cx - 16, 0.18, farZ - SW + 0.9); g.add(hs);
    for (const sx of [-1, 1]) put(hs, box(0.1, 2.5, 0.1, DARK), sx * 1.4, 1.25, 0.4); put(hs, box(3.2, 0.1, 1.5, '#2E7CC2'), 0, 2.55, 0); put(hs, box(2.6, 0.08, 0.5, '#8A5A36'), 0, 0.5, -0.3);
    signBoard(hs, 'HALTE', 0, 2.85, 0.5, 1.4, 0.45, '#FFFFFF', '#2E7CC2'); }
  return { nearZ, farZ, SW, RW };
}

// ---------- set dressing ----------
function ground(g, size, color) { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), plastic(color)); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; g.add(m); return m; }
function table(g, x, z, w, d, top = '#B9774A', leg = '#8A5536') {
  const tb = new THREE.Group(); tb.position.set(x, 0, z); g.add(tb);
  const tp = part(w, 0.06, d, top, { r: 0.02 }); tp.position.y = 0.75; tb.add(tp);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = part(0.07, 0.72, 0.07, leg, { r: 0.015 }); l.position.set(sx * (w / 2 - 0.08), 0.36, sz * (d / 2 - 0.08)); tb.add(l); }
  return tb;
}
function wallWithDoor(g, z, w, h, color, doorX = null, doorW = 0.78, doorH = 1.75) {
  if (doorX === null) { const m = part(w, h, 0.1, color, { r: 0.01 }); m.position.set(0, h / 2, z); g.add(m); return; }
  const lw = doorX - doorW / 2 + w / 2, rw = w / 2 - (doorX + doorW / 2);
  const l = part(lw, h, 0.1, color, { r: 0.01 }); l.position.set(-w / 2 + lw / 2, h / 2, z); g.add(l);
  const r = part(rw, h, 0.1, color, { r: 0.01 }); r.position.set(doorX + doorW / 2 + rw / 2, h / 2, z); g.add(r);
  const tp = part(doorW, h - doorH, 0.1, color, { r: 0.01 }); tp.position.set(doorX, doorH + (h - doorH) / 2, z); g.add(tp);
  for (const sx of [-1, 1]) { const f = part(0.06, doorH, 0.14, '#FFFFFF', { r: 0.01 }); f.position.set(doorX + sx * (doorW / 2 + 0.01), doorH / 2, z); g.add(f); }
  const ft = part(doorW + 0.14, 0.06, 0.14, '#FFFFFF', { r: 0.01 }); ft.position.set(doorX, doorH + 0.03, z); g.add(ft);
}
function windowOn(g, x, y, z, w = 0.8, h = 0.7) {
  const f = part(w + 0.08, h + 0.08, 0.06, '#FFFFFF', { r: 0.015 }); f.position.set(x, y, z); g.add(f);
  const gl = part(w, h, 0.07, '#BFE6F7', { r: 0.01 }); gl.position.set(x, y, z + 0.005); g.add(gl);
  const c = part(0.04, h, 0.075, '#FFFFFF', { r: 0.01 }); c.position.set(x, y, z + 0.01); g.add(c);
}
function wallSign(lines, w, h, opts) {   // a lit sign board on a wall (part of the scene, not a floating label)
  const tx = labelTex(lines, { w: 512, h: Math.round(512 * h / w), ...opts });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), plastic('#FFFFFF', { map: tx, transparent: true }));
  m.receiveShadow = true; return m;
}

// ---------- people ----------
const SHIRTS = ['#E24B4B', '#3D7DD8', '#3FAE5A', '#F2B632', '#9B59D0', '#F07FB0', '#2BB6B0', '#F08A3C', '#6C8CF0', '#D94A8A'];
const PANTS = ['#2C3E66', '#3A3A3A', '#5A4632', '#1F5F8B', '#4A4A6A'];
const HAIR = ['short', 'long', 'spiky', 'kerudung', 'short', 'long'];
const HAIRC = ['#1C1A1A', '#5A3A22', '#2B2420', '#8A5A2B'];
const KER = ['#3FA7A0', '#C8467A', '#6A5ACD', '#E7A33C', '#4C8BD6'];
const SKIN = ['#E2B596', '#C98E6B', '#F0C9A8', '#B97E5B'];
function npc(seed, o = {}) {
  const r = mulberry32(seed * 977 + 13), pick = a => a[Math.floor(r() * a.length)];
  const hair = pick(HAIR);
  return blockFigure({ shirt: pick(SHIRTS), pants: pick(PANTS), skin: pick(SKIN), hair, hairColor: hair === 'kerudung' ? pick(KER) : pick(HAIRC),
    hat: r() < 0.15 ? 'cap' : undefined, capColor: pick(SHIRTS), ...o });
}


// ---------- rooms ----------
// wooden plank floor of size×size centred on the group
function plankFloor(D, size = 12) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = mulberry32(9);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const k = 0.9 + r() * 0.2; g.fillStyle = `rgb(${201 * k | 0},${147 * k | 0},${94 * k | 0})`; g.fillRect(j * 128 + (i % 2) * 64, i * 64, 128, 64); }
    g.fillStyle = 'rgb(201,147,94)'; g.fillRect(0, 0, 64, 64); g.fillRect(0, 128, 64, 64);
    for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(90,55,25,${0.05 + r() * 0.08})`; g.lineWidth = 1; const y = r() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + r() * 6 - 3, 170, y + r() * 6 - 3, 256, y); g.stroke(); }
    g.fillStyle = 'rgba(70,40,20,.5)'; for (let i = 0; i <= 4; i++) g.fillRect(0, i * 64 - 1, 256, 2);
    for (let i = 0; i < 4; i++) { const x = (i % 2) * 64; for (const xx of [x, x + 128]) g.fillRect(xx - 1, i * 64, 2, 64); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(size / 1.8, size / 1.8); tx.anisotropy = 8;
    const tx2 = tx; tx2.repeat.set(size / 1.8, size / 1.8);
    const fl = ground(D, size, '#FFFFFF'); fl.material = plastic('#FFFFFF', { map: tx2 });
  return fl;
}
// dressing for a room whose back wall stands at z = -1.8 (door gap x -1.76…-0.84) and side walls at x = ±4.5:
// skirting, wainscot with a rail, curtains for a window at x 1.6, framed photos, a ticking clock, a rug, a cabinet with a plant
function roomDressing(D) {
    const WZ = -1.74, segs = [[-4.45, -1.76], [-0.84, 4.45]];
    for (const [a, b] of segs) { const w = b - a, x = (a + b) / 2;
      put(D, part(w, 0.95, 0.025, '#B9D6C2', { r: 0.005 }), x, 0.475, WZ + 0.01);
      put(D, part(w, 0.05, 0.05, '#FFFFFF', { r: 0.01 }), x, 0.95, WZ + 0.02);
      put(D, part(w, 0.12, 0.04, '#7A5A3E', { r: 0.008 }), x, 0.06, WZ + 0.025);
      for (let px = a + 0.45; px < b - 0.2; px += 0.75) put(D, part(0.5, 0.55, 0.012, '#C6DFCC', { r: 0.004 }), px, 0.47, WZ + 0.03); }
    for (const sx of [-1, 1]) { put(D, part(0.04, 0.12, 9, '#7A5A3E', { r: 0.008 }), sx * 4.43, 0.06, 2.7); put(D, part(0.025, 0.95, 9, '#B9D6C2', { r: 0.005 }), sx * 4.44, 0.475, 2.7); put(D, part(0.05, 0.05, 9, '#FFFFFF', { r: 0.01 }), sx * 4.42, 0.95, 2.7); }
    put(D, part(1.5, 0.03, 0.03, '#8A6A4A', { r: 0.01 }), 1.6, 2.2, -1.66);
    for (const sx of [-1, 1]) { const cu = part(0.24, 1.15, 0.05, '#E8735A', { r: 0.02 }); cu.position.set(1.6 + sx * 0.58, 1.6, -1.65); D.add(cu);
      for (let k = -1; k <= 1; k++) put(D, part(0.012, 1.1, 0.055, '#C95A44', { r: 0.004, shadow: false }), 1.6 + sx * 0.58 + k * 0.07, 1.6, -1.65);
      put(D, part(0.26, 0.05, 0.07, '#F2B632', { r: 0.01, shadow: false }), 1.6 + sx * 0.58, 1.35, -1.64); }
    const photo = (x, y, w, h, cols) => { put(D, part(w + 0.08, h + 0.08, 0.035, '#5A3E2A', { r: 0.01 }), x, y, WZ + 0.02);
      const c = document.createElement('canvas'); c.width = 128; c.height = Math.round(128 * h / w); const g = c.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]); g.fillStyle = gr; g.fillRect(0, 0, 128, c.height);
      g.fillStyle = cols[2]; g.beginPath(); g.arc(64, c.height * 0.62, c.height * 0.2, 0, 7); g.fill(); g.fillRect(64 - c.height * 0.24, c.height * 0.78, c.height * 0.48, c.height * 0.3);
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx })); m.position.set(x, y, WZ + 0.04); D.add(m); };
    photo(-2.55, 1.75, 0.42, 0.52, ['#9FD3F2', '#E8F4FB', '#3B5A7A']); photo(-3.2, 1.55, 0.36, 0.3, ['#F2C27A', '#F8E6C2', '#7A4A2A']); photo(3.05, 1.75, 0.5, 0.4, ['#8FD08A', '#E2F2D2', '#2F6A3A']);
    { const ck = new THREE.Group(); ck.position.set(-2.55, 2.55, WZ + 0.03); D.add(ck);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 28), plastic('#2B2F36')); rim.rotation.x = Math.PI / 2; ck.add(rim);
      const fc = new THREE.Mesh(new THREE.CircleGeometry(0.17, 28), new THREE.MeshBasicMaterial({ color: '#FBF7EE' })); fc.position.z = 0.03; ck.add(fc);
      for (let k = 0; k < 12; k++) { const tk = part(0.012, 0.03, 0.005, '#2B2F36', { r: 0.002, shadow: false }); const a = k / 12 * Math.PI * 2; tk.position.set(Math.sin(a) * 0.145, Math.cos(a) * 0.145, 0.032); tk.rotation.z = -a; ck.add(tk); }
      const hh = part(0.014, 0.09, 0.006, '#2B2F36', { r: 0.003, shadow: false }); hh.geometry.translate(0, 0.04, 0); hh.position.z = 0.036; hh.rotation.z = -2.3; ck.add(hh);
      const mh = part(0.01, 0.13, 0.006, '#2B2F36', { r: 0.003, shadow: false }); mh.geometry.translate(0, 0.06, 0); mh.position.z = 0.038; ck.add(mh);
      const sh = part(0.005, 0.14, 0.004, '#E24B4B', { r: 0.002, shadow: false }); sh.geometry.translate(0, 0.06, 0); sh.position.z = 0.04; ck.add(sh);
      ck.userData.keep = true; LIFE.push({ g: ck, f: t => { sh.rotation.z = -Math.floor(t) / 60 * Math.PI * 2; mh.rotation.z = -(t / 3600 + 0.1) * Math.PI * 2; } }); }
    { const c = document.createElement('canvas'); c.width = 256; c.height = 180; const g = c.getContext('2d');
      g.fillStyle = '#7C93A6'; g.fillRect(0, 0, 256, 180); g.fillStyle = '#E9DFC8'; g.fillRect(8, 8, 240, 164); g.fillStyle = '#8CA2B4'; g.fillRect(16, 16, 224, 148);
      g.strokeStyle = 'rgba(233,223,200,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(128, 46); g.lineTo(188, 90); g.lineTo(128, 134); g.lineTo(68, 90); g.closePath(); g.stroke();
      g.fillStyle = 'rgba(233,223,200,.5)'; for (let x = 24; x < 236; x += 14) { g.fillRect(x, 20, 6, 4); g.fillRect(x, 156, 6, 4); }
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), plastic('#FFFFFF', { map: tx })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.006, 0.1); rug.receiveShadow = true; D.add(rug); }
    put(D, part(1.1, 0.8, 0.42, '#9C6B45', { r: 0.02 }), 3.4, 0.4, -1.5); put(D, part(1.12, 0.04, 0.44, '#7E5536', { r: 0.01 }), 3.4, 0.82, -1.5);
    for (const sx of [-1, 1]) put(D, part(0.5, 0.6, 0.012, '#AE7A52', { r: 0.006 }), 3.4 + sx * 0.27, 0.4, -1.285);
    plant(D, 3.75, -1.5, 0.55);
}
// ---------- light: dusk outside, lamp light inside ----------
MOODS.dusk = { bg: '#E9A27A', fog: ['#E6A584', 55, 210], hemi: ['#FFD6B0', '#5E4658', 0.85], key: ['#FFB27A', 2.5, [-7, 4, 3]], fill: ['#8C7FE0', 0.65, [5, 3, -2]],
  rim: ['#FFC89A', 1.0], grade: { exposure: 1.05, contrast: 1.12, sat: 1.18, vib: 0.4, bloom: 0.4, shadow: [0.88, 0.9, 1.12], high: [1.08, 0.99, 0.9] } };
MOODS.roomDusk = { bg: '#D9BC98', fog: ['#D9BC98', 14, 50], hemi: ['#FFE0BC', '#5E4A3E', 0.7], key: ['#FFC88C', 2.3, [2, 7, 4]], fill: ['#8E9AD8', 0.5, [-5, 3, -1]],
  rim: ['#FFD2A0', 0.8], grade: { exposure: 1.0, contrast: 1.1, sat: 1.08, vib: 0.32, bloom: 0.4, shadow: [0.86, 0.9, 1.12], high: [1.08, 1.0, 0.91] } };
MOODS.night = { bg: '#1B2546', fog: ['#1E2850', 60, 220], hemi: ['#5A6EB0', '#141826', 0.4], key: ['#9FB4FF', 0.75, [-6, 9, 4]], fill: ['#FFB46A', 0.45, [5, 3, -2]],
  rim: ['#8FA8FF', 0.7], grade: { exposure: 0.92, contrast: 1.12, sat: 1.14, vib: 0.45, bloom: 0.55, shadow: [0.84, 0.9, 1.18], high: [1.06, 1.0, 0.92] } };
MOODS.roomNight = { bg: '#3A3550', fog: ['#3A3550', 14, 50], hemi: ['#FFD2A0', '#2E2430', 0.5], key: ['#FFBE70', 1.9, [1, 7, 3]], fill: ['#7D8CD8', 0.45, [-5, 3, -1]],
  rim: ['#9DAEFF', 0.65], grade: { exposure: 0.98, contrast: 1.1, sat: 1.06, vib: 0.32, bloom: 0.5, shadow: [0.86, 0.9, 1.14], high: [1.08, 1.0, 0.9] } };
function nightTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#0E1530'); gr.addColorStop(0.6, '#25356A'); gr.addColorStop(1, '#4C4A7C');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512); const r = mulberry32(5);
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,240,${0.4 + r() * 0.6})`; g.fillRect(r() * 256, r() * 300, 1.6, 1.6); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
function duskTexture() {
  const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#4E4A9A'); gr.addColorStop(0.45, '#C4709A'); gr.addColorStop(0.75, '#F2946A'); gr.addColorStop(1, '#FFD08A');
  g.fillStyle = gr; g.fillRect(0, 0, 8, 256);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}

export async function build(canvas) {
  await fontsReady();
  const world = makeWorld(canvas, { mood: 'day' }), { scene, camera } = world;
  blokLook(world);
  MOODS.day.fog = ['#CFE8F8', 60, 230];                       // outdoor sets are big: push the fog back
  camera.far = 260; camera.updateProjectionMatrix(); world.comp.uniforms.far.value = 260;
  const lampM = new THREE.MeshBasicMaterial({ color: '#FFF1C2' });
  const sky = skyTexture(), duskSky = duskTexture(), nightSky = nightTexture(), roomBg = new THREE.Color('#F3E6CF');
  const labels = [];
  const L = (lines, o) => { const lb = label(lines, o); scene.add(lb); world.noNormal.push(lb); labels.push(lb); return lb; };
  const host = blockFigure({ host: true, hair: 'host' }); scene.add(host);
  const sc = world.sun.shadow.camera;

  // ===== T: a plaza on a living street =====
  const T = new THREE.Group(); scene.add(T);
  ground(T, 400, '#7DBF58');
  street(T, { roadZ: -8, x0: -70, x1: 70, seed: 11, skipNear: [[-8, 8]], lampM, mosqueAt: -30 });
  put(T, box(16, 0.05, 5.6, '#E8DCC4'), 0, 0.025, 0.4);                      // plaza paving
  for (let x = -7.5; x <= 7.5; x += 1.5) put(T, box(0.04, 0.052, 5.6, '#D6C8AE'), x, 0.026, 0.4);
  tree(T, -5.2, -1.2, 1.1, 0); tree(T, 5.6, -1.4, 1.0, 2); plant(T, -2.6, -1.9, 0.9); plant(T, 2.8, -2.0, 1.0);
  gerobak(T, 3.4, -0.6, -0.4); cat(T, -1.9, 0.05, 1.2, 0.6);
  kite(T, -6, 11, -14, '#E24B4B', 2); kite(T, 7, 13, -20, '#3D7DD8', 5);
  birdFlock(T, 0, 16, -24, 7, 3); clouds(T, 10, 4, 34, -90, 220);
  traffic(T, -8, -70, 70, 4, { cars: 5, bikes: 4, walkers: [[-3.9, 3], [-12.1, 3]] });
  const chat = [npc(21), npc(22)]; chat[0].position.set(-3.4, 0, 0.6); chat[0].rotation.y = 0.9; chat[1].position.set(-2.6, 0, 1.1); chat[1].rotation.y = -2.2;
  chat.forEach((f, i) => { f.userData.keep = true; T.add(f); LIFE.push({ g: f, f: t => { poseBlock(f, t, [{ t: 0, pose: i ? 'idle' : 'give' }], { nod: [{ t0: 1.5 + i, t1: 2.2 + i }] }); setFace(f, 'smile', t, 30 + i); } }); });
  bake(T);
  const rule = L([[{ text: TX.rule[0], color: INK }], [{ text: TX.rule[1], color: INK }, { text: '1/2', color: BLUE }]], { w: 1.9, h: 0.79 });

  // ===== D: inside the house =====
  const D = new THREE.Group(); D.position.copy(OD); scene.add(D);
  plankFloor(D, 12);
  { const gm = plastic('#7DBF58'); const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), gm); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.004, -21.9); m.receiveShadow = true; D.add(m); }
  wallWithDoor(D, -1.8, 9, 3.6, '#CFE3D3', -1.3, 0.9, 2.1);
  for (const x of [-4.5, 4.5]) put(D, part(0.1, 3.6, 9, '#CFE3D3', { r: 0.01 }), x, 1.8, 2.7);
  windowOn(D, 1.6, 1.7, -1.73, 0.9, 0.75);
  table(D, 0, 0, 1.5, 0.85, '#E8E2D6', '#8A7A66');
  roomDressing(D);
  { const bn = signBoard(D, TX.banner, 0.1, 3.0, -1.72, 2.2, 0.4, '#FFFFFF', '#3D7DD8'); bn.userData.keep = true; }
  const door = new THREE.Group(); door.userData.keep = true; door.position.set(-1.3 - 0.44, 0, -1.8); D.add(door);
  { const dp = part(0.86, 2.08, 0.05, '#8A5A36', { r: 0.015 }); dp.position.set(0.44, 1.04, 0); door.add(dp); const kn = part(0.05, 0.05, 0.06, PAL.gold, { r: 0.02 }); kn.position.set(0.76, 1.05, 0.04); door.add(kn); }
  // pendant lamp: a real light source plus the shade and bulb
  const lampLight = new THREE.PointLight('#FFC870', 0, 7, 1.3); lampLight.position.set(OD.x, 2.08, OD.z); scene.add(lampLight);
  { const cord = part(0.02, 0.9, 0.02, '#3A3F48', { r: 0.005 }); cord.position.set(0, 3.15, 0); cord.userData.keep = true; D.add(cord);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 20, 1, true), plastic('#F2B632', { side: THREE.DoubleSide })); shade.position.set(0, 2.25, 0); shade.userData.keep = true; D.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), new THREE.MeshBasicMaterial({ color: '#FFF4D0' })); bulb.position.set(0, 2.17, 0); bulb.userData.keep = true; D.add(bulb); }
  bake(D);

  // the cake: two halves of a lapis on a tray
  const CK = { s: 0.5, h: 0.13, y: 0.81 };
  const tray = part(0.64, 0.025, 0.64, '#C9CDD3', { r: 0.01 }); tray.position.set(OD.x, 0.7925, OD.z); scene.add(tray);
  const lapis = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
    for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#F0C15A' : '#6A3418'; g.fillRect(0, i * 128 / 9, 64, 128 / 9 + 1); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return plastic('#FFFFFF', { map: tx }); })();
  const topM = plastic('#5A2A12');
  const halves = [-1, 1].map(sx => { const m = new THREE.Mesh(new THREE.BoxGeometry(CK.s / 2 - 0.004, CK.h, CK.s), [lapis, lapis, topM, topM, lapis, lapis]); m.castShadow = true;
    m.position.set(OD.x + sx * CK.s / 4, CK.y + CK.h / 2, OD.z); scene.add(m); return m; });
  // Raka, his plate, the label
  const raka = npc(3, { shirt: '#2BB6B0', hair: 'short', hat: 'cap', capColor: '#F2B632' }); scene.add(raka);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.02, 24), plastic('#FAFAF6')); plate.castShadow = true; scene.add(plate);
  const half = L([[{ text: '1/2', color: Y }]], { w: 0.38, h: 0.21 });

  const cap = document.getElementById('cap'), black = document.getElementById('black');
  window.__CHUNKS = CHUNKS; window.__WORDS = WORDS;          // for scripts/captions.mjs (word width check + SRT)
  const hp = new THREE.Vector3(), hq = new THREE.Vector3(), h2 = new THREE.Vector3();
  const handPos = (fig, side, out) => { fig.userData.arms[side].hand.getWorldPosition(out); return out; };
  const above = (lb, fig, dy = 0.3) => { const p = fig.userData.head.getWorldPosition(hq); lb.position.set(p.x, p.y + dy, p.z); };

  function renderAt(t) {
    t = Math.max(0, Math.min(DURATION - 1e-4, t));
    const S = shotAt(t), kind = S.kind, outdoor = kind === 'T';
    setMood(world, S.mood);
    lampLight.intensity = kind === 'D' ? ({ room: 0.6, roomDusk: 1.3, roomNight: 2.0 }[S.mood] ?? 0) : 0;
    T.visible = kind === 'T'; D.visible = kind === 'D';
    for (const l of LIFE) l.f(t);
    const night = S.mood === 'night' || S.mood === 'roomNight', duskOut = S.mood === 'dusk' || S.mood === 'roomDusk';
    scene.background = kind === 'D' ? roomBg : night ? nightSky : duskOut ? duskSky : sky;
    { const gm = plastic(GLASS); gm.emissive.set(night ? '#FFC870' : duskOut ? '#F5B26A' : '#000000'); gm.emissiveIntensity = night ? 0.9 : duskOut ? 0.3 : 0; }
    const big = outdoor ? 20 : 6; if (sc.right !== big) { sc.left = sc.bottom = -big; sc.right = sc.top = big; sc.far = outdoor ? 160 : 30; sc.updateProjectionMatrix(); }
    camera.up.set(0, 1, 0);
    setCamera(world, t, CAM, { sway: 0.012 });
    if (outdoor) { const k = world.keyDir; world.sun.position.set(world.sun.target.position.x + k[0] * 6, k[1] * 6, world.sun.target.position.z + k[2] * 6); }
    for (const lb of labels) lb.visible = false;
    [tray, ...halves, raka, plate].forEach(o => (o.visible = kind === 'D'));

    // --- host ---
    if (outdoor) {
      host.position.set(OT.x, 0, OT.z); host.rotation.y = 0;
      poseBlock(host, t, [{ t: 0, pose: 'idle' }, { t: 0.9, pose: 'wave' }, { t: 2.1, pose: 'idle' }], { wave: t > 0.9 && t < 2.1, look: [{ t: 0, v: [0, 0.05] }] });
      setFace(host, 'smile', t, 2);
      above(rule, host, 0.62); showLabel(rule, camera, t, 0.6);
    } else {
      host.position.set(OD.x, 0, OD.z - 0.62); host.rotation.y = 0;
      poseBlock(host, t, [{ t: 0, pose: 'idle' }, { t: T_DOOR + 0.3, pose: 'wave' }, { t: T_DOOR + 1.4, pose: 'idle' }, { t: T_GIVE - 0.4, pose: 'cut' }, { t: T_GIVE + 0.9, pose: 'idle' }],
        { wave: t > T_DOOR + 0.3 && t < T_DOOR + 1.4, nod: [{ t0: 10.3, t1: 11.0 }],
          look: [{ t: 0, v: [0, 0.1] }, { t: T_DOOR, v: [0, 0.1] }, { t: T_DOOR + 0.25, v: [0.6, 0] }, { t: T_WALK[1], v: [0.35, 0.3] }, { t: 9.8, v: [0, 0.05] }] });
      setFace(host, exprAt([{ t: 0, e: 'neutral' }, { t: T_DOOR + 0.1, e: 'surprise' }, { t: T_DOOR + 0.8, e: 'smile' }], t), t, 2);
    }

    // --- Raka: in through the door, to the table, holds out his plate ---
    if (kind === 'D') {
      door.rotation.y = -1.75 * ease.out(ramp(t, T_DOOR, T_DOOR + 0.35));
      const u1 = ease.inOut(ramp(t, T_WALK[0], 5.5)), u2 = ease.inOut(ramp(t, 5.5, T_WALK[1]));
      raka.position.set(OD.x - 1.3 + 0.35 * u2, 0, OD.z - 2.7 + 1.5 * u1 + 1.22 * u2);
      raka.rotation.y = Math.PI / 2 * ease.inOut(ramp(t, T_WALK[1] - 0.1, T_WALK[1] + 0.4));
      poseBlock(raka, t, [{ t: 0, pose: 'idle' }, { t: 6.5, pose: 'hold' }], { walk: [{ t0: T_WALK[0], t1: T_WALK[1] }], look: [{ t: 0, v: [0, 0.05] }, { t: 6.6, v: [0, 0.25] }, { t: T_GIVE + 0.6, v: [0, 0] }] });
      setFace(raka, exprAt([{ t: 0, e: 'smile' }, { t: T_GIVE + 0.5, e: 'surprise' }, { t: T_GIVE + 1.0, e: 'smile' }], t), t, 9);
      plate.visible = t >= 6.6;
      if (plate.visible) { const a = handPos(raka, 'L', hp), b = handPos(raka, 'R', h2); plate.position.set((a.x + b.x) / 2 + 0.04, (a.y + b.y) / 2 + 0.05, (a.z + b.z) / 2); }
      // the left half flies over in an arc and lands on his plate
      const u = ease.inOut(ramp(t, T_GIVE, T_GIVE + 0.55)), c0x = OD.x - CK.s / 4, c0y = CK.y + CK.h / 2, c0z = OD.z;
      const px = plate.position.x, py = plate.position.y + 0.01 + CK.h / 2, pz = plate.position.z;
      halves[0].position.set(lerp(c0x, px, u), lerp(c0y, py, u) + 0.2 * Math.sin(Math.PI * u), lerp(c0z, pz, u));
      halves[0].rotation.y = Math.PI / 2 * u;
      above(half, raka, 0.3); showLabel(half, camera, t, T_GIVE + 0.6);
    }

    scene.updateMatrixWorld();
    for (const o of world.noNormal) o.userData.update?.(t);
    drawCaption(cap, WORDS, t, END);                         // one word at a time (src/kit.js)
    black.style.opacity = t >= END ? 1 : 0;
    world.render(t);
  }
  return renderAt;
}
