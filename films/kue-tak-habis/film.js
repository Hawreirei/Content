// "Kue yang Tidak Pernah Habis" — format "Di dunia ini…", mode blok (block-figure story animation), silent draft v2.
// Naskah: vo/el/lines.txt; shot list: TREATMENT.md; fakta: FACTS.md.
// v2: establishing long shots of the town and of the queue, close-ups of the people waiting, day turning to dusk,
// labels kept clear of faces, props and the caption.
// Sets far apart: town (hook), Ibu's living room, pizza shop, the narrator's house (inside + the street behind it).
import { THREE, PAL, MOODS, makeWorld, setMood, setCamera, spring, ramp, ease, lerp, fontsReady, mulberry32 } from './engine.js';
import { blokLook, skyTexture, part, plastic, blockFigure, setFace, exprAt, poseBlock, label, labelTex, showLabel } from './blok.js';

export const DURATION = 42.6;
const END = 42.1;                                   // hard cut to black after the twist hold

// spoken lines (estimate until the VO is recorded): [t0, t1, caption text as spoken, digits as digits]
const LINES = [
  [0.3, 4.9, 'Di dunia ini, kalau kamu berbagi, kamu wajib memberi tepat 1/2 dari yang kamu punya.'],
  [5.1, 7.8, 'Ibu punya 10 permen. Adik dapat 5.'],
  [8.1, 11.3, 'Tukang pizza punya 1 loyang. Pembeli pertama dapat setengahnya.'],
  [11.6, 12.9, 'Nggak ada yang protes.'],
  [13.1, 15.3, 'Masalahnya, aku cuma punya 1 kue.'],
  [15.6, 17.4, 'Dan temanku banyak sekali.'],
  [18.8, 20.6, 'Teman pertama dapat 1/2.'],
  [20.8, 22.1, 'Kedua, 1/4.'],
  [22.3, 25.1, 'Ketiga, 1/8. Keempat, 1/16.'],
  [25.3, 28.1, 'Antreannya makin panjang. Potongannya makin tipis.'],
  [28.3, 31.5, 'Teman kesepuluh dapat 1/1.024.'],
  [31.8, 34.5, 'Semua orang bilang, kuemu pasti sudah habis.'],
  [34.8, 37.0, 'Sudah 20 orang kebagian.'],
  [37.8, 39.4, 'Kueku masih ada.'],
];
const TWIST_CAP_END = 39.4;
// word chunks of ≤ 3 words, timed by length; the twist line stays whole
const CHUNKS = [];
for (const [t0, t1, text] of LINES) {
  const words = text.split(' '), groups = [];
  if (text.startsWith('Kueku')) groups.push(words);
  else for (let i = 0; i < words.length;) { let n = Math.min(3, words.length - i); if (words.length - i - n === 1) n = 2; groups.push(words.slice(i, i + n)); i += n; }
  const len = groups.map(g => g.join(' ').length + 4), tot = len.reduce((a, b) => a + b, 0);
  let t = t0; groups.forEach((g, i) => { const d = (t1 - t0) * len[i] / tot; CHUNKS.push({ t0: t, t1: i === groups.length - 1 ? t1 : t + d, text: g.join(' ') }); t += d; });
}

const Y = PAL.yellow, INK = '#1F2630', BLUE = PAL.blue, RED = PAL.red;
const OT = new THREE.Vector3(0, 0, 0), OH = new THREE.Vector3(40, 0, 0), OP = new THREE.Vector3(80, 0, 0), OD = new THREE.Vector3(120, 0, 0);
const v = (o, x, y, z) => [o.x + x, o.y + y, o.z + z];

// ---------- the queue behind the narrator's house: out the back door, down the path, along the street ----------
const ROADZ = -7.4;
const Q = [];
for (let i = 0; i < 7; i++) Q.push({ x: -1.3 + (i % 2 ? 0.07 : -0.05), z: -2.15 - i * 0.72, ry: 0 });
for (let j = 0; j < 55; j++) Q.push({ x: -2.05 - j * 0.75, z: ROADZ + (j % 2 ? 0.06 : -0.05), ry: Math.PI / 2 });
const KID = 4, HOPE = 9, DOUBT1 = 14, WH_A = 18, WH_B = 19, CROWD = [23, 26, 29, 32];
const q = i => Q[i];
// close-up camera on a queue member's face (they face along the line: +z on the path, +x on the street)
const faceCam = (i, t, { d = 0.85, side = 0.3, y = 1.62, ly = 1.58, cut = true, fov = 40 } = {}) => {
  const p = q(i), fx = Math.sin(p.ry), fz = Math.cos(p.ry), sx = Math.cos(p.ry), sz = -Math.sin(p.ry);
  return { t, pos: v(OD, p.x + fx * d + sx * side, y, p.z + fz * d + sz * side), look: v(OD, p.x, ly, p.z), fov, cut };
};

// ---------- shots: set, light, background; the camera keys follow ----------
// kind: T town, H Ibu, P pizza, D inside the house, X outside the house; aerial: wide shadow box; roof: the house gets its roof
const SHOTS = [
  { t: 0, kind: 'T', mood: 'day' },
  { t: 5.0, kind: 'H', mood: 'room' },
  { t: 8.0, kind: 'P', mood: 'shop' },
  { t: 12.2, kind: 'T', mood: 'day', aerial: true },
  { t: 13.0, kind: 'X', mood: 'day', roof: true },
  { t: 13.9, kind: 'D', mood: 'room' },
  { t: 15.5, kind: 'D', mood: 'room' },
  { t: 16.3, kind: 'X', mood: 'day', roof: true, aerial: true },
  { t: 17.4, kind: 'X', mood: 'day', roof: true },
  { t: 18.7, kind: 'D', mood: 'room' },
  { t: 25.3, kind: 'X', mood: 'dusk', roof: true, aerial: true },
  { t: 26.7, kind: 'D', mood: 'roomDusk' },
  { t: 31.7, kind: 'X', mood: 'dusk', roof: true },
  { t: 33.5, kind: 'X', mood: 'dusk', roof: true, aerial: true },
  { t: 34.7, kind: 'D', mood: 'roomDusk' },
];
const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t) s = x; return s; };

const CAM = [
  // 1 · the rule: frame 0 = host + sign; then the whole street sharing; then one pair up close
  { t: 0, pos: v(OT, 0.15, 1.5, 3.7), look: v(OT, 0, 1.62, 0), fov: 42 },
  { t: 1.7, pos: v(OT, 0.05, 1.45, 3.3), look: v(OT, 0, 1.6, 0), fov: 42 },
  { t: 1.7, pos: v(OT, 1.6, 7.2, 8.6), look: v(OT, 0.0, 0.3, -0.6), fov: 42, cut: true },
  { t: 3.3, pos: v(OT, 0.8, 6.4, 7.9), look: v(OT, -0.2, 0.3, -0.7), fov: 42 },
  { t: 3.3, pos: v(OT, -1.9, 1.5, 4.7), look: v(OT, -1.9, 1.32, 0.9), fov: 42, cut: true },
  { t: 5.0, pos: v(OT, -2.1, 1.45, 4.3), look: v(OT, -1.9, 1.32, 0.9), fov: 42 },
  // 2 · Ibu
  { t: 5.0, pos: v(OH, -0.45, 1.45, 3.3), look: v(OH, -0.4, 1.3, -0.15), fov: 42, cut: true },
  { t: 6.5, pos: v(OH, -0.35, 1.42, 3.05), look: v(OH, -0.35, 1.28, -0.15), fov: 42 },
  { t: 6.5, pos: v(OH, 0.0, 1.4, 4.1), look: v(OH, 0.0, 1.2, -0.15), fov: 42, cut: true },
  { t: 8.0, pos: v(OH, 0.3, 1.4, 4.0), look: v(OH, 0.25, 1.2, -0.15), fov: 42 },
  // 3–4 · pizza, then the town again: nobody protests
  { t: 8.0, pos: v(OP, 0.0, 1.55, 3.6), look: v(OP, 0.05, 1.35, -0.2), fov: 42, cut: true },
  { t: 9.7, pos: v(OP, 0.1, 1.5, 3.35), look: v(OP, 0.1, 1.32, -0.2), fov: 42 },
  { t: 9.7, pos: v(OP, 0.5, 1.5, 4.3), look: v(OP, 0.5, 1.3, -0.1), fov: 42, cut: true },
  { t: 11.5, pos: v(OP, 0.5, 1.5, 4.05), look: v(OP, 0.5, 1.3, -0.1), fov: 42 },
  { t: 11.5, pos: v(OP, 0.35, 1.75, 5.3), look: v(OP, 0.35, 1.3, -0.1), fov: 43, cut: true },
  { t: 12.2, pos: v(OP, 0.35, 1.8, 5.6), look: v(OP, 0.35, 1.3, -0.1), fov: 43 },
  { t: 12.2, pos: v(OT, -0.6, 3.6, 7.6), look: v(OT, 0.1, 0.95, -0.2), fov: 42, cut: true },
  { t: 13.0, pos: v(OT, 0.4, 3.3, 7.2), look: v(OT, 0.2, 0.95, -0.2), fov: 42 },
  // 5 · my house, alone; inside: one cake
  { t: 13.0, pos: v(OD, 3.4, 1.7, -9.6), look: v(OD, -0.3, 1.9, -1.8), fov: 42, cut: true },
  { t: 13.9, pos: v(OD, 3.0, 1.7, -8.9), look: v(OD, -0.3, 1.9, -1.8), fov: 42 },
  { t: 13.9, pos: v(OD, 0.05, 1.05, 1.9), look: v(OD, 0.0, 1.15, -0.4), fov: 42, cut: true },
  { t: 15.5, pos: v(OD, 0.0, 1.08, 1.6), look: v(OD, 0.0, 1.15, -0.4), fov: 42 },
  // 6 · the door bursts open; the line down the street; faces waiting
  { t: 15.5, pos: v(OD, -0.45, 1.05, 0.5), look: v(OD, -1.3, 1.4, -2.0), fov: 42, cut: true },
  { t: 16.3, pos: v(OD, -0.55, 1.0, 0.25), look: v(OD, -1.3, 1.45, -2.0), fov: 42 },
  { t: 16.3, pos: v(OD, 3.2, 5.6, -2.6), look: v(OD, -4.0, 0.2, -7.2), fov: 42, cut: true },
  { t: 17.4, pos: v(OD, 4.6, 8.6, -3.8), look: v(OD, -6.5, 0.0, -8.2), fov: 42 },
  faceCam(HOPE, 17.4, { d: 2.3, side: 0.5, y: 1.72, ly: 1.5 }), { ...faceCam(HOPE, 18.05, { d: 2.1, side: 0.45, y: 1.7, ly: 1.5 }), cut: false },
  faceCam(KID, 18.05, { d: 1.6, side: -1.05, y: 1.3, ly: 1.12 }), { ...faceCam(KID, 18.7, { d: 1.5, side: -0.98, y: 1.28, ly: 1.14 }), cut: false },
  // 7–9 · the first four slices
  { t: 18.7, pos: v(OD, -0.45, 1.6, 3.2), look: v(OD, -0.5, 1.3, -0.2), fov: 42, cut: true },
  { t: 20.7, pos: v(OD, -0.48, 1.58, 3.0), look: v(OD, -0.52, 1.3, -0.2), fov: 42 },
  { t: 20.7, pos: v(OD, 0.4, 1.62, 0.85), look: v(OD, -0.95, 1.6, 0.0), fov: 42, cut: true },
  { t: 22.3, pos: v(OD, 0.35, 1.62, 0.72), look: v(OD, -0.95, 1.6, 0.0), fov: 42 },
  { t: 22.3, pos: v(OD, -0.25, 1.62, 3.1), look: v(OD, -0.5, 1.3, -0.2), fov: 42, cut: true },
  { t: 23.7, pos: v(OD, -0.28, 1.6, 2.9), look: v(OD, -0.52, 1.3, -0.2), fov: 42 },
  { t: 23.7, pos: v(OD, 0.45, 1.6, 0.9), look: v(OD, -0.95, 1.6, 0.0), fov: 42, cut: true },
  { t: 25.3, pos: v(OD, 0.4, 1.6, 0.78), look: v(OD, -0.95, 1.6, 0.0), fov: 42 },
  // 10 · dusk: the line reaches the end of the street; the slices get thin
  { t: 25.3, pos: v(OD, 2.4, 10.5, -1.5), look: v(OD, -10.0, 0.0, -8.0), fov: 42, cut: true },
  { t: 26.7, pos: v(OD, 1.6, 12.5, -2.2), look: v(OD, -14.0, 0.0, -8.6), fov: 42 },
  { t: 26.7, pos: v(OD, 0.3, 1.6, 0.75), look: v(OD, 0.08, 0.92, 0.02), fov: 42, cut: true },
  { t: 28.3, pos: v(OD, 0.32, 1.5, 0.6), look: v(OD, 0.12, 0.92, 0.05), fov: 42 },
  // 11 · friend ten: the crumb, the lens
  { t: 28.3, pos: v(OD, 0.1, 1.8, 0.4), look: v(OD, -0.6, 1.0, 0.02), fov: 40, cut: true },
  { t: 29.8, pos: v(OD, 0.02, 1.72, 0.34), look: v(OD, -0.62, 1.0, 0.02), fov: 40 },
  { t: 29.8, pos: v(OD, 0.95, 1.8, 0.55), look: v(OD, -0.95, 1.7, 0.02), fov: 42, cut: true },
  { t: 31.7, pos: v(OD, 0.8, 1.8, 0.5), look: v(OD, -0.95, 1.72, 0.02), fov: 42 },
  // 12 · outside, the waiting faces doubt; then the whole street
  faceCam(DOUBT1, 31.7, { d: 2.3, side: 0.5, y: 1.72, ly: 1.52 }), { ...faceCam(DOUBT1, 32.6, { d: 2.1, side: 0.45, y: 1.7, ly: 1.52 }), cut: false },
  { t: 32.6, pos: v(OD, q(WH_A).x - 0.3, 1.75, ROADZ + 3.5), look: v(OD, q(WH_A).x - 0.38, 1.5, ROADZ), fov: 42, cut: true },
  { t: 33.5, pos: v(OD, q(WH_A).x - 0.32, 1.72, ROADZ + 3.2), look: v(OD, q(WH_A).x - 0.38, 1.5, ROADZ), fov: 42 },
  { t: 33.5, pos: v(OD, q(CROWD[0]).x + 3.4, 2.4, ROADZ + 3.6), look: v(OD, q(CROWD[1]).x - 0.6, 1.5, ROADZ), fov: 42, cut: true },
  { t: 34.7, pos: v(OD, q(CROWD[0]).x + 3.1, 2.3, ROADZ + 3.2), look: v(OD, q(CROWD[1]).x - 0.8, 1.5, ROADZ), fov: 42 },
  // 13 · back inside, the lamp light: twenty served
  { t: 34.7, pos: v(OD, 0.3, 1.75, 2.35), look: v(OD, 0.3, 1.78, -0.8), fov: 42, cut: true },
  { t: 37.0, pos: v(OD, 0.3, 1.76, 1.85), look: v(OD, 0.3, 1.8, -0.8), fov: 42 },
  // beat: over the host's shoulder, down to the tray
  { t: 37.0, pos: v(OD, 0.85, 2.35, -1.6), look: v(OD, 0.0, 0.88, 0.1), fov: 42, cut: true },
  { t: 37.8, pos: v(OD, 0.78, 2.3, -1.45), look: v(OD, 0.0, 0.88, 0.08), fov: 42 },
  // 14 · the twist: straight down, still
  { t: 37.8, pos: v(OD, 0.0, 2.75, 0.0), look: v(OD, 0.0, 0.9, 0.0), fov: 42, cut: true },
  { t: END, pos: v(OD, 0.0, 2.75, 0.0), look: v(OD, 0.0, 0.9, 0.0), fov: 42 },
];
const TOP_T = 37.8;

// ---------- set dressing ----------
function ground(g, size, color) { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), plastic(color)); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; g.add(m); return m; }
function house(g, x, z, body, roof, s = 1) {
  const h = new THREE.Group(); h.position.set(x, 0, z); h.scale.setScalar(s); g.add(h);
  const b = part(2.2, 1.7, 1.8, body, { r: 0.04 }); b.position.y = 0.85; h.add(b);
  const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1.5, 0.95, 4, 1), plastic(roof)); r.rotation.y = Math.PI / 4; r.scale.set(1.12, 1, 0.92); r.position.y = 2.17; r.castShadow = true; h.add(r);
  const d = part(0.42, 0.8, 0.05, '#8A5A36', { r: 0.02 }); d.position.set(0.45, 0.4, 0.91); h.add(d);
  for (const wx of [-0.55]) { const w = part(0.5, 0.42, 0.05, '#BFE6F7', { r: 0.02 }); w.position.set(wx, 1.0, 0.91); h.add(w);
    const f = part(0.58, 0.06, 0.08, '#FFFFFF', { r: 0.02 }); f.position.set(wx, 0.77, 0.92); h.add(f); }
  return h;
}
function tree(g, x, z, s = 1) {
  const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); g.add(t);
  const tr = part(0.18, 0.9, 0.18, '#8A5A36'); tr.position.y = 0.45; t.add(tr);
  const l1 = part(0.9, 0.6, 0.9, '#4FA64A', { r: 0.08 }); l1.position.y = 1.1; t.add(l1);
  const l2 = part(0.6, 0.45, 0.6, '#5DB956', { r: 0.07 }); l2.position.y = 1.55; t.add(l2);
  return t;
}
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

// ---------- the cake: lapis legit, halved again and again ----------
function lapisSide() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#F0C15A' : '#6A3418'; g.fillRect(0, i * 128 / 9, 64, 128 / 9 + 1); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
const CAKE = { s: 0.5, h: 0.13, y: 0.81 };                       // on the tray, tray top at y 0.81
const N_CUTS = 20;
// region k (1-based): odd k = the left half of what is left, even k = the far ("top" seen from above) half
function regions() {
  let x0 = -CAKE.s / 2, x1 = CAKE.s / 2, z0 = -CAKE.s / 2, z1 = CAKE.s / 2; const out = [];
  for (let k = 1; k <= N_CUTS; k++) {
    if (k % 2) { const xm = (x0 + x1) / 2; out.push({ x0, x1: xm, z0, z1, vertical: true }); x0 = xm; }
    else { const zm = (z0 + z1) / 2; out.push({ x0, x1, z0, z1: zm, vertical: false }); z0 = zm; }
    out[k - 1].rest = { x0, x1, z0, z1 };
  }
  return out;
}
const REG = regions();

// when each friend gets a piece (the wall counter goes up then)
const T_CUT = [19.2, 21.15, 22.45, 23.95, 26.85, 27.13, 27.41, 27.69, 27.97, 28.25];
for (let k = 11; k <= N_CUTS; k++) T_CUT.push(32.1 + (k - 11) * 0.26);

// ---------- light: dusk outside, lamp light inside ----------
MOODS.dusk = { bg: '#E9A27A', fog: ['#E6A584', 20, 75], hemi: ['#FFD6B0', '#5E4658', 0.85], key: ['#FFB27A', 2.5, [-7, 4, 3]], fill: ['#8C7FE0', 0.65, [5, 3, -2]],
  grade: { exposure: 1.05, contrast: 1.08, sat: 1.12, shadow: [0.9, 0.92, 1.1], high: [1.06, 0.99, 0.92] } };
MOODS.roomDusk = { bg: '#D9BC98', fog: ['#D9BC98', 14, 50], hemi: ['#FFE0BC', '#5E4A3E', 0.7], key: ['#FFC88C', 2.3, [2, 7, 4]], fill: ['#8E9AD8', 0.5, [-5, 3, -1]],
  grade: { exposure: 1.0, contrast: 1.1, sat: 1.05, shadow: [0.88, 0.92, 1.1], high: [1.06, 1.0, 0.93] } };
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
  const sky = skyTexture(), dusk = duskTexture(), roomBg = new THREE.Color(PAL.cream);
  const labels = [];
  const L = (lines, o) => { const lb = label(lines, o); scene.add(lb); world.noNormal.push(lb); labels.push(lb); return lb; };
  const host = blockFigure({ host: true, hair: 'host' }); scene.add(host);
  const sc = world.sun.shadow.camera;

  // ===== town =====
  const T = new THREE.Group(); scene.add(T);
  ground(T, 80, '#7DBF58');
  const road = part(80, 0.02, 1.5, '#5E6470', { r: 0.005 }); road.position.set(0, 0.01, -2.3); T.add(road);
  for (let x = -30; x < 30; x += 1.2) { const d = part(0.55, 0.025, 0.08, '#F4F1E6', { r: 0.005 }); d.position.set(x, 0.02, -2.3); T.add(d); }
  const walk = part(80, 0.05, 0.7, '#D8D2C4', { r: 0.01 }); walk.position.set(0, 0.025, -1.2); T.add(walk);
  [[-4.6, '#F6E2B8', '#D9584A'], [-1.9, '#BFE0F2', '#3E6FB0'], [0.9, '#F7C9C9', '#7A4FA0'], [3.7, '#D9EFC2', '#D98A3A'], [6.4, '#F6E2B8', '#3E8F6A']]
    .forEach(([x, b, r]) => house(T, x, -4.6, b, r));
  [[-7.3, '#D9EFC2', '#7A4FA0'], [-4.4, '#F7C9C9', '#3E8F6A'], [3.8, '#BFE0F2', '#D9584A'], [6.7, '#F6E2B8', '#3E6FB0']].forEach(([x, b, r]) => { const h = house(T, x, 5.4, b, r); h.rotation.y = Math.PI; });
  [[-3.2, -3.4], [2.3, -3.3], [-5.5, 1.5], [4.8, 1.0], [-0.6, -3.5], [2.8, 3.6], [-2.6, 3.7]].forEach(([x, z], i) => tree(T, x, z, 0.9 + (i % 3) * 0.15));
  for (let x = -9; x <= 9; x += 0.5) { const p = part(0.07, 0.4, 0.07, '#FFFFFF', { r: 0.01 }); p.position.set(x, 0.2, -3.0); T.add(p); }
  const rail = part(18, 0.06, 0.05, '#FFFFFF', { r: 0.01 }); rail.position.set(0, 0.32, -3.0); T.add(rail);
  const signRule = L([[{ text: 'DI DUNIA INI', color: INK }], [{ text: 'BERBAGI = ', color: INK }, { text: '1/2', color: BLUE }]], { w: 1.45, h: 0.6 });
  // pairs all over the street, each passing half of something; the first is the close-up pair
  const ITEMS = ['#D99A4E', '#E24B4B', '#F2B632', '#3FAE5A', '#9B59D0'];
  const PAIRS = [[-1.9, 0.9, 3.9], [1.9, 1.3, 2.0], [0.7, -1.3, 2.3], [2.55, -1.25, 2.6]].map(([x, z, tEx], i) => {
    const r = mulberry32(300 + i), pick = a => a[Math.floor(r() * a.length)];
    const giver = npc(100 + i * 2), taker = npc(101 + i * 2);
    giver.position.set(x - 0.5, 0, z); giver.rotation.y = 0.85; taker.position.set(x + 0.5, 0, z); taker.rotation.y = -0.85; T.add(giver, taker);
    const m = plastic(ITEMS[i]), mk = () => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.14), m); b.castShadow = true; scene.add(b); return b; };
    const lab = L([[{ text: '1/2', color: BLUE }]], i ? { w: 0.75, h: 0.42 } : { w: 0.42, h: 0.24 });
    return { giver, taker, a: mk(), b: mk(), tEx, lab, seed: 120 + i };
  });
  const carry = new THREE.Group(); scene.add(carry);
  { const tr = part(0.64, 0.025, 0.64, '#C9CDD3', { r: 0.01 }); carry.add(tr);
    const ck = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.13, 0.5), [0, 0, 1, 1, 0, 0].map(i => i ? plastic('#5A2C14') : plastic('#FFFFFF', { map: lapisSide() })));
    ck.position.y = 0.078; ck.castShadow = true; carry.add(ck); }

  // ===== Ibu's living room =====
  const H = new THREE.Group(); H.position.copy(OH); scene.add(H);
  ground(H, 12, '#D9B48A');
  wallWithDoor(H, -1.6, 9, 3.2, '#F2D7A6');
  windowOn(H, 1.1, 1.75, -1.53);
  { const s = part(1.5, 0.45, 0.6, '#C8574A', { r: 0.06 }); s.position.set(-1.6, 0.25, -1.15); H.add(s); const b = part(1.5, 0.5, 0.18, '#B84A3E', { r: 0.06 }); b.position.set(-1.6, 0.65, -1.4); H.add(b); }
  table(H, 0, 0.1, 1.6, 0.7, '#E8E2D6', '#8A7A66');
  const ibu = blockFigure({ shirt: '#F0A23B', pants: '#6A3E2A', hair: 'kerudung', hairColor: '#C8467A', skin: '#E2B596' }); ibu.position.set(-0.6, 0, -0.55); ibu.rotation.y = 0.3; H.add(ibu);
  const adik = blockFigure({ shirt: '#5BB0E8', pants: '#2C3E66', hair: 'short', hat: 'cap', capColor: '#F2B632', skin: '#E2B596', scale: 0.7 }); adik.position.set(0.65, 0, -0.3); adik.rotation.y = -0.45; H.add(adik);
  { const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 20), plastic('#BFE6F5', { transparent: true, opacity: 0.55 })); jar.position.set(-0.75, 0.89, -0.12); H.add(jar);
    const lid = part(0.21, 0.04, 0.21, '#E24B4B', { r: 0.015 }); lid.position.set(-0.75, 1.02, -0.12); H.add(lid); }
  const CANDY = ['#E24B4B', '#3D7DD8', '#3FAE5A', '#F2B632', '#9B59D0'];
  const candies = [];
  for (let i = 0; i < 10; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 10), plastic(CANDY[i % 5])); c.castShadow = true; scene.add(c); candies.push(c); }
  const ibu10 = L([[{ text: '10', color: Y }]], { w: 0.36, h: 0.24 }), ibu5 = L([[{ text: '5', color: Y }]], { w: 0.3, h: 0.24 }), adik5 = L([[{ text: '5', color: Y }]], { w: 0.3, h: 0.24 });

  // ===== pizza shop =====
  const P = new THREE.Group(); P.position.copy(OP); scene.add(P);
  { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#F4EFE6' : '#2F3A4A'; g.fillRect(i * 32, j * 32, 32, 32); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(6, 6);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), plastic('#FFFFFF', { map: tx })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; P.add(f); }
  wallWithDoor(P, -1.5, 9, 3.2, '#E9C7A0');
  { const ov = part(1.0, 1.1, 0.6, '#B5523B', { r: 0.06 }); ov.position.set(-1.45, 0.95, -1.15); P.add(ov); const mo = part(0.55, 0.3, 0.05, '#2A1A14', { r: 0.1 }); mo.position.set(-1.45, 0.95, -0.84); P.add(mo);
    const leg = part(1.0, 0.4, 0.6, '#7A3A2A', { r: 0.02 }); leg.position.set(-1.45, 0.2, -1.15); P.add(leg); }
  const pizzaSign = wallSign([[{ text: 'PIZZA', color: RED }]], 1.1, 0.4); pizzaSign.position.set(1.15, 2.45, -1.44); P.add(pizzaSign);
  { const ct = part(1.9, 0.9, 0.6, '#C0533C', { r: 0.03 }); ct.position.set(0.1, 0.45, 0); P.add(ct); const tp = part(2.0, 0.05, 0.68, '#F2E3C8', { r: 0.02 }); tp.position.set(0.1, 0.925, 0); P.add(tp); }
  const chef = blockFigure({ shirt: '#FAFAF6', pants: '#3A3A3A', hair: 'short', hat: 'chef', skin: '#C98E6B', sleeve: false }); chef.position.set(-0.45, 0, -0.6); chef.rotation.y = 0.3; P.add(chef);
  const buyer = blockFigure({ shirt: '#3FAE5A', pants: '#1F5F8B', hair: 'long', hairColor: '#5A3A22', skin: '#F0C9A8' }); buyer.position.set(1.15, 0, 0.45); buyer.rotation.y = -0.8; P.add(buyer);
  const pizzaHalf = (start) => {
    const g = new THREE.Group();
    const crust = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.035, 24, 1, false, start, Math.PI), plastic('#E0A050')); crust.castShadow = true; g.add(crust);
    const sauce = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 24, 1, false, start, Math.PI), plastic('#D9452E')); g.add(sauce);
    const cut = part(0.44, 0.035, 0.004, '#E8B060', { r: 0.001 }); cut.rotation.y = start + Math.PI / 2; g.add(cut);
    const r = mulberry32(start > 1 ? 3 : 7);
    for (let i = 0; i < 4; i++) { const a = start + 0.3 + r() * 2.5, d = 0.06 + r() * 0.1; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.045, 12), plastic('#9E2A22')); p.position.set(Math.sin(a) * d, 0.002, Math.cos(a) * d); g.add(p); }
    scene.add(g); return g;
  };
  const pzL = pizzaHalf(Math.PI), pzR = pizzaHalf(0);
  const pizza1 = L([[{ text: '1 loyang', color: INK }]], { w: 0.62, h: 0.22 }), buyerHalf = L([[{ text: '1/2', color: BLUE }]], { w: 0.42, h: 0.24 });

  // ===== the narrator's house and the street behind it =====
  const D = new THREE.Group(); D.position.copy(OD); scene.add(D);
  ground(D, 12, '#C9935E');
  { const out = new THREE.Mesh(new THREE.PlaneGeometry(110, 46), plastic('#7DBF58')); out.rotation.x = -Math.PI / 2; out.position.set(-30, 0.004, -25); out.receiveShadow = true; D.add(out);
    const path = part(0.9, 0.02, 6.1, '#D8D2C4', { r: 0.005 }); path.position.set(-1.3, 0.012, -4.85); D.add(path);
    const walk2 = part(48, 0.03, 0.95, '#D8D2C4', { r: 0.005 }); walk2.position.set(-24.6, 0.015, ROADZ); D.add(walk2);
    const rd = part(110, 0.02, 1.7, '#5E6470', { r: 0.005 }); rd.position.set(-30, 0.01, ROADZ - 1.4); D.add(rd);
    for (let x = -80; x < 20; x += 1.3) { const d = part(0.6, 0.025, 0.08, '#F4F1E6', { r: 0.005 }); d.position.set(x, 0.022, ROADZ - 1.4); D.add(d); } }
  const PAL_H = [['#F6E2B8', '#D9584A'], ['#BFE0F2', '#3E6FB0'], ['#F7C9C9', '#7A4FA0'], ['#D9EFC2', '#D98A3A'], ['#F6E2B8', '#3E8F6A']];
  for (let k = 0; k < 13; k++) house(D, 3 - k * 3.6, -12.6, ...PAL_H[k % 5]);
  for (let k = 0; k < 9; k++) { const h = house(D, -7.5 - k * 4.4, -3.6, ...PAL_H[(k + 2) % 5]); h.rotation.y = Math.PI; }
  for (let k = 0; k < 16; k++) tree(D, 1.5 - k * 3.1, -10.6, 0.95 + (k % 3) * 0.12);
  [[2.5, -4.5], [3.8, -7.5], [-4.5, -5.3]].forEach(([x, z]) => tree(D, x, z, 1.1));
  for (let k = 0; k < 14; k++) { const lp = new THREE.Group(); lp.position.set(-3 - k * 3.4, 0, ROADZ - 0.6); D.add(lp);
    const p = part(0.07, 2.2, 0.07, '#3A3F48', { r: 0.01 }); p.position.y = 1.1; lp.add(p); const hd = part(0.26, 0.1, 0.18, '#3A3F48', { r: 0.02 }); hd.position.set(0, 2.2, 0); lp.add(hd); }
  wallWithDoor(D, -1.8, 9, 3.2, '#CFE3D3', -1.3);
  for (const x of [-4.5, 4.5]) { const sw = part(0.1, 3.2, 9, '#CFE3D3', { r: 0.01 }); sw.position.set(x, 1.6, 2.7); D.add(sw); }
  windowOn(D, 1.6, 1.7, -1.73, 0.9, 0.75);
  { const f = part(0.98, 0.83, 0.06, '#FFFFFF', { r: 0.015 }); f.position.set(1.6, 1.7, -1.87); D.add(f); const gl = part(0.9, 0.75, 0.07, '#BFE6F7', { r: 0.01 }); gl.position.set(1.6, 1.7, -1.875); D.add(gl); }
  const roof = new THREE.Group(); roof.position.set(0, 3.2, 2.7); D.add(roof);
  { const slab = part(9.4, 0.15, 9.4, '#E9E2D2', { r: 0.02 }); roof.add(slab);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 6.9, 2.2, 4, 1), plastic('#B5523B')); r.rotation.y = Math.PI / 4; r.position.y = 1.15; r.castShadow = true; roof.add(r); }
  const door = new THREE.Group(); door.position.set(-1.3 - 0.39, 0, -1.8); D.add(door);
  { const dp = part(0.76, 1.72, 0.05, '#8A5A36', { r: 0.015 }); dp.position.set(0.38, 0.86, 0); door.add(dp); const kn = part(0.05, 0.05, 0.06, PAL.gold, { r: 0.02 }); kn.position.set(0.66, 0.9, 0.04); door.add(kn); }
  table(D, 0, 0, 1.5, 0.85, '#E8E2D6', '#8A7A66');
  const LAMP = [];
  { const cord = part(0.02, 0.9, 0.02, '#3A3F48', { r: 0.005 }); cord.position.set(0, 2.75, 0); D.add(cord); LAMP.push(cord);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 20, 1, true), plastic('#F2B632', { side: THREE.DoubleSide })); shade.position.set(0, 2.25, 0); D.add(shade); LAMP.push(shade); }
  const tray = part(0.64, 0.025, 0.64, '#C9CDD3', { r: 0.01 }); tray.position.set(OD.x, 0.7925, OD.z); scene.add(tray);
  { const rim = (w, d, x, z) => { const m = part(w, 0.035, d, '#B8BCC4', { r: 0.008 }); m.position.set(OD.x + x, 0.81, OD.z + z); scene.add(m); };
    rim(0.66, 0.02, 0, -0.32); rim(0.66, 0.02, 0, 0.32); rim(0.02, 0.66, -0.32, 0); rim(0.02, 0.66, 0.32, 0); }
  const counterBoard = part(0.66, 0.42, 0.05, '#2F3B35', { r: 0.02 }); counterBoard.position.set(0.62, 2.02, -1.74); D.add(counterBoard);
  const cntTex = new Map(), counterMat = new THREE.MeshBasicMaterial();
  const counterFace = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.34), counterMat); counterFace.position.set(0.62, 2.02, -1.71); D.add(counterFace);
  const counterTex = n => { if (!cntTex.has(n)) cntTex.set(n, labelTex([[{ text: String(n), color: Y }]], { w: 512, h: 300, bg: '#2F3B35', border: '#1B2420' })); return cntTex.get(n); };
  // the cake: the remaining block + pieces + yellow outlines of every piece given
  const sideM = plastic('#FFFFFF', { map: lapisSide() }), topM = plastic('#5A2C14');
  const cakeMats = [sideM, sideM, topM, topM, sideM, sideM];
  const rest = new THREE.Mesh(new THREE.BoxGeometry(1, CAKE.h, 1), cakeMats); rest.castShadow = true; scene.add(rest);
  const pieces = REG.map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, CAKE.h, 1), cakeMats); m.castShadow = true; scene.add(m); return m; });
  const lineM = new THREE.MeshBasicMaterial({ color: Y });
  const outlines = REG.slice(0, 14).map(r => {
    const g = new THREE.Group(), th = 0.006, w = r.x1 - r.x0, d = r.z1 - r.z0;
    for (const [x, z, ww, dd] of [[(r.x0 + r.x1) / 2, r.z0, w, th], [(r.x0 + r.x1) / 2, r.z1, w, th], [r.x0, (r.z0 + r.z1) / 2, th, d], [r.x1, (r.z0 + r.z1) / 2, th, d]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(ww + th, 0.003, dd + th), lineM); m.position.set(x, 0, z); g.add(m);
    }
    g.position.set(OD.x, CAKE.y + 0.002, OD.z); scene.add(g); world.noNormal.push(g); return g;
  });
  const glow = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#FFE27A' })); scene.add(glow);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#FFE27A', transparent: true, opacity: 0.55, depthWrite: false })); halo.rotation.x = -Math.PI / 2; scene.add(halo); world.noNormal.push(halo);
  const knife = new THREE.Group(); scene.add(knife);
  { const bl = part(0.008, 0.1, 0.34, '#E2E6EC', { r: 0.003 }); bl.position.y = 0.05; knife.add(bl); const hd = part(0.03, 0.05, 0.14, '#2B2B30', { r: 0.01 }); hd.position.set(0, 0.07, 0.24); knife.add(hd); }
  // friends: the first ten take turns at the left side of the table
  const SPOT = new THREE.Vector3(OD.x - 0.95, 0, OD.z + 0.02);
  const friends = Array.from({ length: 10 }, (_, i) => { const f = npc(i + 1); scene.add(f); return f; });
  const plateM = plastic('#FAFAF6');
  const plates = friends.map(() => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.02, 24), plateM); p.castShadow = true; scene.add(p); return p; });
  // the queue
  const QF = Q.map((p, i) => { const f = npc(40 + i, i === KID ? { scale: 0.72, hair: 'short', hat: 'cap', capColor: '#F2B632' } : {}); f.position.set(OD.x + p.x, 0, OD.z + p.z); f.rotation.y = p.ry; scene.add(f); return f; });
  const hopePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.02, 24), plateM); hopePlate.castShadow = true; scene.add(hopePlate);
  const lens = new THREE.Group(); scene.add(lens);
  { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 10, 32), plastic('#2B2B30')); lens.add(ring);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.08, 32), new THREE.MeshBasicMaterial({ color: '#CFEFFF', transparent: true, opacity: 0.35, depthWrite: false })); lens.add(gl);
    const hd = part(0.03, 0.16, 0.03, '#2B2B30', { r: 0.01 }); hd.position.y = -0.16; lens.add(hd); }
  // labels in the house and the street
  const cake1 = L([[{ text: '1 kue', color: INK }]], { w: 0.4, h: 0.2 });
  const FR = ['1/2', '1/4', '1/8', '1/16', '1/32', '1/64', '1/128', '1/256', '1/512', '1/1.024'];
  const frLab = FR.map(s => L([[{ text: s, color: Y }]], { w: s.length > 5 ? 0.5 : 0.38, h: 0.21 }));
  const doubt = Array.from({ length: 7 }, (_, i) => L([[{ text: '0?', color: RED }]], i >= 3 ? { w: 0.6, h: 0.42 } : { w: 0.3, h: 0.21 }));
  const sisa = L([[{ text: 'sisa ', color: INK }, { text: '1/1.048.576', color: Y }]], { w: 0.62, h: 0.15 });

  const cap = document.getElementById('cap'), black = document.getElementById('black');
  const hp = new THREE.Vector3(), hq = new THREE.Vector3(), h2 = new THREE.Vector3();
  const handPos = (fig, side, out) => { fig.userData.arms[side].hand.getWorldPosition(out); return out; };
  const above = (lb, fig, dy = 0.3) => { const p = fig.userData.head.getWorldPosition(hq); lb.position.set(p.x, p.y + dy, p.z); };
  const nCut = t => { let n = 0; for (const tc of T_CUT) if (t >= tc) n++; return n; };

  function renderAt(t) {
    t = Math.max(0, Math.min(DURATION - 1e-4, t));
    const S = shotAt(t), kind = S.kind, inHouse = kind === 'D' || kind === 'X';
    setMood(world, S.mood);
    const duskOut = S.mood === 'dusk' || S.mood === 'roomDusk';
    scene.background = kind === 'H' || kind === 'P' ? roomBg : duskOut ? dusk : sky;
    if (kind === 'H') roomBg.set('#F3E6CF'); if (kind === 'P') roomBg.set('#F6E1C2');
    const big = S.aerial ? 22 : 6; if (sc.right !== big) { sc.left = sc.bottom = -big; sc.right = sc.top = big; sc.far = S.aerial ? 60 : 30; sc.updateProjectionMatrix(); }
    const top = t >= TOP_T;
    camera.up.set(0, top ? 0 : 1, top ? -1 : 0);
    if (S.aerial) { world.sun.position.multiplyScalar(1); }
    setCamera(world, t, CAM, { sway: top ? 0 : 0.012 });
    if (S.aerial) { const k = world.keyDir; world.sun.position.set(world.sun.target.position.x + k[0] * 3, k[1] * 3, world.sun.target.position.z + k[2] * 3); }
    for (const lb of labels) lb.visible = false;
    roof.visible = !!S.roof;

    // --- host ---
    if (kind === 'T') {
      host.visible = true; host.position.set(0, 0, 0); host.rotation.y = 0;
      poseBlock(host, t, [{ t: 0, pose: 'hold' }], { nod: [{ t0: 12.3, t1: 12.9 }] });
      setFace(host, exprAt([{ t: 0, e: 'neutral' }, { t: 1.2, e: 'smile' }], t), t, 2);
    } else if (inHouse) {
      host.visible = !top;
      host.position.set(OD.x, 0, OD.z - 0.62); host.rotation.y = 0;
      poseBlock(host, t, [{ t: 0, pose: 'idle' }, { t: 18.5, pose: 'cut' }, { t: 28.4, pose: 'idle' }, { t: 34.6, pose: 'idle' }],
        { look: [{ t: 0, v: [0, 0.05] }, { t: 15.5, v: [0, 0] }, { t: 15.7, v: [0.65, -0.05] }, { t: 18.5, v: [0.3, 0.3] }, { t: 34.6, v: [0, 0.05] }, { t: 36.8, v: [0, 0.12] }, { t: 37.3, v: [0, 0.5] }] });
      setFace(host, exprAt([{ t: 0, e: 'flat' }, { t: 15.6, e: 'surprise' }, { t: 18.6, e: 'neutral' }, { t: 26.7, e: 'worried' }, { t: 28.4, e: 'flat' }, { t: 34.7, e: 'worried' }, { t: 36.2, e: 'flat' }], t), t, 2);
    } else host.visible = false;

    // --- town ---
    const inT = kind === 'T';
    carry.visible = inT; PAIRS.forEach(p => (p.a.visible = p.b.visible = inT));
    if (inT) {
      scene.updateMatrixWorld();
      const a = handPos(host, 'L', hp), b = handPos(host, 'R', h2);
      carry.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.06, (a.z + b.z) / 2 + 0.06);
      signRule.position.set(0, 2.28, -0.25); showLabel(signRule, camera, t, -1, 1.7);
      PAIRS.forEach((p, i) => {
        poseBlock(p.giver, t, [{ t: 0, pose: 'give' }, { t: p.tEx + 0.7, pose: 'idle' }], { nod: [{ t0: 12.25 + i * 0.07, t1: 12.95 }] });
        poseBlock(p.taker, t, [{ t: 0, pose: 'idle' }, { t: p.tEx - 0.3, pose: 'takeL' }], { nod: [{ t0: 12.3 + i * 0.05, t1: 12.95 }] });
        setFace(p.giver, t < p.tEx ? 'neutral' : 'smile', t, p.seed); setFace(p.taker, t < p.tEx + 0.2 ? 'neutral' : 'smile', t, p.seed + 50);
      });
      scene.updateMatrixWorld();
      PAIRS.forEach((p, i) => {
        const ha = handPos(p.giver, 'R', hp), hb = handPos(p.taker, 'L', h2), u = ease.inOut(ramp(t, p.tEx, p.tEx + 0.5)), split = 0.03 * ramp(t, p.tEx - 0.1, p.tEx);
        const mx = (ha.x + hb.x) / 2, my = Math.max(ha.y, hb.y) + 0.05, mz = (ha.z + hb.z) / 2;
        const a0 = new THREE.Vector3(lerp(ha.x, mx, 0.7) - 0.1 - split, my, lerp(ha.z, mz, 0.7)), b0 = new THREE.Vector3(lerp(ha.x, mx, 0.7) + 0.1 + split, my, lerp(ha.z, mz, 0.7));
        const after = t > p.tEx + 0.6;
        p.a.position.copy(a0); if (after) p.a.position.set(ha.x, ha.y + 0.06, ha.z);
        p.b.position.set(lerp(b0.x, hb.x, u), lerp(b0.y, hb.y + 0.06, u) + 0.08 * Math.sin(Math.PI * u), lerp(b0.z, hb.z, u));
        above(p.lab, p.taker, i ? 0.5 : 0.3);
        showLabel(p.lab, camera, t, p.tEx + 0.3, 5.0); if (t >= 12.2) showLabel(p.lab, camera, t, 12.25 + i * 0.06);
      });
    }

    // --- Ibu ---
    if (kind === 'H') {
      poseBlock(ibu, t, [{ t: 0, pose: 'idle' }, { t: 6.6, pose: 'give' }]); poseBlock(adik, t, [{ t: 0, pose: 'idle' }, { t: 7.1, pose: 'cheer' }]);
      setFace(ibu, exprAt([{ t: 0, e: 'smile' }, { t: 6.6, e: 'neutral' }], t), t, 8); setFace(adik, t < 7.0 ? 'neutral' : 'smile', t, 9);
      candies.forEach((c, i) => {
        const x0 = -0.62 + i * 0.075, give = i >= 5, u = give ? ease.inOut(ramp(t, 6.7 + (i - 5) * 0.06, 7.2 + (i - 5) * 0.06)) : 0;
        const s = spring(t - (5.25 + i * 0.07), 0.5, 15); c.scale.setScalar(Math.max(s, 1e-4)); c.visible = s > 0.002;
        c.position.set(OH.x + x0 + u * 0.75, 0.81 + 0.06 * Math.sin(Math.PI * u), OH.z + 0.3 + u * 0.02);
      });
      scene.updateMatrixWorld();
      above(ibu10, ibu); showLabel(ibu10, camera, t, 5.45, 6.85);
      above(ibu5, ibu); showLabel(ibu5, camera, t, 6.95);
      above(adik5, adik, 0.3); showLabel(adik5, camera, t, 7.15);
    } else candies.forEach(c => (c.visible = false));

    // --- pizza ---
    if (kind === 'P') {
      poseBlock(chef, t, [{ t: 0, pose: 'idle' }, { t: 9.9, pose: 'give' }, { t: 11.6, pose: 'hip' }], { nod: [{ t0: 11.7, t1: 12.2 }] });
      poseBlock(buyer, t, [{ t: 0, pose: 'idle' }, { t: 10.4, pose: 'takeL' }], { nod: [{ t0: 11.75, t1: 12.2 }] });
      setFace(chef, t < 11.5 ? 'neutral' : 'smile', t, 11); setFace(buyer, t < 10.5 ? 'neutral' : 'smile', t, 12);
      const u = ease.inOut(ramp(t, 10.0, 10.6)), sep = 0.03 * ramp(t, 9.8, 9.95);
      pzL.visible = pzR.visible = true;
      pzL.position.set(OP.x + 0.1 - sep, 0.97, OP.z);
      pzR.position.set(OP.x + 0.1 + sep + u * 0.5, 0.97 + 0.08 * Math.sin(Math.PI * u), OP.z + u * 0.15);
      scene.updateMatrixWorld();
      pizza1.position.set(OP.x + 0.1, 1.28, OP.z + 0.05); showLabel(pizza1, camera, t, 8.5, 9.75);
      above(buyerHalf, buyer, 0.3); showLabel(buyerHalf, camera, t, 10.55);
    } else pzL.visible = pzR.visible = false;

    // --- the house, inside and out ---
    [rest, tray, knife, glow, halo, ...pieces, ...outlines, ...friends, ...plates, lens, hopePlate].forEach(o => (o.visible = inHouse));
    const qn = t < 15.5 ? 0 : t < 25.3 ? 42 : Math.min(Q.length, 42 + Math.floor((t - 25.3) * 14));
    QF.forEach((f, i) => (f.visible = inHouse && i < qn));
    if (inHouse) {
      const n = nCut(t);
      door.rotation.y = -1.75 * ease.out(ramp(t, 15.55, 15.85));
      counterMat.map = counterTex(Math.min(n, 20)); counterMat.needsUpdate = true;
      const R = n ? REG[n - 1].rest : { x0: -CAKE.s / 2, x1: CAKE.s / 2, z0: -CAKE.s / 2, z1: CAKE.s / 2 };
      const minS = 0.016, rw = Math.max(R.x1 - R.x0, minS), rd = Math.max(R.z1 - R.z0, minS);
      rest.scale.set(rw, 1, rd); rest.position.set(OD.x + R.x1 - rw / 2, CAKE.y + CAKE.h / 2, OD.z + R.z1 - rd / 2);
      const lit = t >= 28.25;
      glow.visible = halo.visible = lit;
      if (lit) {
        const gs = 0.02 + (top ? 0.004 * Math.sin(t * 6) : 0);
        glow.scale.set(gs, CAKE.h * 0.5, gs); glow.position.set(OD.x + CAKE.s / 2 - 0.012, CAKE.y + CAKE.h * 0.25, OD.z + CAKE.s / 2 - 0.012);
        halo.scale.setScalar(top ? 0.075 + 0.012 * Math.sin(t * 6) : 0.045); halo.position.set(glow.position.x, CAKE.y + CAKE.h * 0.5 + 0.004, glow.position.z);
        rest.visible = false;
      }
      // friends at the table: friend k holds a plate from its cut until the next friend steps up
      friends.forEach((f, i) => {
        const on = t >= (i ? T_CUT[i] - 0.45 : 18.7) && (i === 9 || t < T_CUT[i + 1] - 0.45) && t < 34.7;
        f.visible = on && !top; plates[i].visible = f.visible;
        if (!f.visible) return;
        f.position.copy(SPOT); f.rotation.y = Math.PI / 2;
        poseBlock(f, t, [{ t: 0, pose: 'hold' }, ...(i === 9 ? [{ t: 29.7, pose: 'lens' }] : [])], { look: [{ t: 0, v: [0, 0.25] }, { t: 29.7, v: [0, 0.05] }] });
        setFace(f, i === 9 ? (t < 29.7 ? 'neutral' : 'squint') : t < T_CUT[i] + 0.3 ? 'surprise' : 'smile', t, 20 + i);
      });
      // the queue: hopeful by day, tired at dusk, doubtful at the end
      QF.forEach((f, i) => {
        if (!f.visible) return;
        const lean = i === WH_A ? [{ t: 0, v: [0, 0] }, { t: 32.7, v: [-1.2, 0.05] }] : [{ t: 0, v: [0, 0] }];
        poseBlock(f, t, [{ t: 0, pose: i === HOPE ? 'hold' : 'idle' }, ...(i === 0 ? [{ t: 15.6, pose: 'wave' }, { t: 17.0, pose: 'idle' }] : []),
          ...(t >= 31.7 && i % 3 === 1 ? [{ t: 31.7, pose: 'shrug' }] : [])], { look: lean, wave: i === 0 && t < 17 });
        if (i === KID) f.userData.body.position.y = 0.04 * Math.abs(Math.sin(t * 6));
        if (i === WH_B) f.userData.body.rotation.x = t >= 32.6 ? 0.12 : 0;
        const e = t < 25.3 ? (i === KID ? (t < 18.3 ? 'surprise' : 'smile') : i % 4 === 3 ? 'neutral' : 'smile')
          : t < 31.7 ? (i % 3 === 0 ? 'worried' : i % 3 === 1 ? 'neutral' : 'sad')
          : (i === WH_B ? 'flat' : i % 2 === 0 ? 'skeptic' : 'worried');
        setFace(f, e, t, 60 + i);
      });
      scene.updateMatrixWorld();
      { const a = handPos(QF[HOPE], 'L', hp), b = handPos(QF[HOPE], 'R', h2); hopePlate.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.05, (a.z + b.z) / 2); hopePlate.visible = QF[HOPE].visible; }
      const cur = friends.findIndex(f => f.visible);
      friends.forEach((f, i) => {
        if (!f.visible) return;
        const a = handPos(f, 'L', hp), b = handPos(f, 'R', h2);
        plates[i].position.set((a.x + b.x) / 2 + 0.04, (a.y + b.y) / 2 + 0.05, (a.z + b.z) / 2);
        if (i === 9 && t >= 29.7) plates[i].position.set(a.x + 0.06, a.y + 0.05, a.z);
      });
      pieces.forEach((m, k) => {
        const r = REG[k], tc = T_CUT[k], w = Math.max(r.x1 - r.x0, 0.006), d = Math.max(r.z1 - r.z0, 0.006);
        m.scale.set(w, 1, d); m.rotation.x = k === 9 ? Math.PI / 2 * ease.inOut(ramp(t, tc + 0.3, tc + 0.55)) : 0;
        const fi = Math.min(k, 9), onPlate = k < 10 && friends[fi].visible;
        if (t < tc - 0.05 || (!onPlate && t > tc + 0.6) || k >= 10 || top) { m.visible = false; return; }
        const c0 = new THREE.Vector3(OD.x + (r.x0 + r.x1) / 2, CAKE.y + CAKE.h / 2, OD.z + (r.z0 + r.z1) / 2);
        const pl = plates[fi].position, u = ease.inOut(ramp(t, tc + 0.08, tc + 0.55));
        m.visible = true;
        m.position.set(lerp(c0.x, pl.x, u), lerp(c0.y, pl.y + 0.01 + CAKE.h / 2, u) + 0.18 * Math.sin(Math.PI * u), lerp(c0.z, pl.z, u));
      });
      outlines.forEach((o, k) => { o.visible = t >= T_CUT[k] + 0.1; });
      const kc = T_CUT.findIndex(tc => t >= tc - 0.4 && t < tc + 0.1);
      knife.visible = kc >= 0 && kc < 10;
      if (knife.visible) {
        const r = REG[kc], u = ramp(t, T_CUT[kc] - 0.4, T_CUT[kc]);
        const cx = r.vertical ? r.x1 : (r.x0 + r.x1) / 2, cz = r.vertical ? (r.z0 + r.z1) / 2 : r.z1;
        knife.position.set(OD.x + cx, CAKE.y + CAKE.h + 0.12 - (CAKE.h + 0.1) * ease.inOut(Math.min(1, u * 1.4)), OD.z + cz);
        knife.rotation.set(0, r.vertical ? 0 : Math.PI / 2, 0);
      }
      lens.visible = friends[9].visible && t >= 29.7;
      if (lens.visible) { const h = handPos(friends[9], 'R', hp); lens.position.set(h.x + 0.12, h.y + 0.12, h.z); lens.rotation.set(0, Math.PI / 2, 0); }
      // labels: kept off faces and off each other
      cake1.visible = false; LAMP.forEach(m => (m.visible = t < 37.0));
      if (cur >= 0) { above(frLab[cur], friends[cur], 0.3); frLab[cur].position.z += 0.02; showLabel(frLab[cur], camera, t, T_CUT[cur] + 0.35, cur === 9 ? 31.7 : Infinity); }
      doubt[0].visible = false;
      above(doubt[1], QF[WH_A], 0.3); doubt[1].position.x += 0.1; showLabel(doubt[1], camera, t, 32.85, 33.5);
      above(doubt[2], QF[WH_B], 0.3); doubt[2].position.x -= 0.1; showLabel(doubt[2], camera, t, 33.0, 33.5);
      CROWD.forEach((ci, j) => { above(doubt[3 + j], QF[ci], 0.5); showLabel(doubt[3 + j], camera, t, 33.65 + j * 0.15, 34.7); });
      sisa.position.set(OD.x, 1.0, OD.z - 0.43); showLabel(sisa, camera, t, 38.4);
      // no head right at the lens: hide queue figures standing within reach of the camera
      if (t >= 18.05 && t < 18.7) { QF[KID - 1].visible = false; QF[KID - 2].visible = false; }
      QF.forEach(f => { if (f.visible && Math.hypot(f.position.x - camera.position.x, f.position.z - camera.position.z) < 0.95) f.visible = false; });
    }

    scene.updateMatrixWorld();
    for (const o of world.noNormal) o.userData.update?.(t);
    // caption: word chunks; digits and fractions in yellow; nothing after the twist line
    const c = CHUNKS.find(c => t >= c.t0 && t < c.t1);
    if (!c || t >= TWIST_CAP_END) cap.style.opacity = 0;
    else {
      const html = c.text.replace(/(\d[\d./]*)/g, '<b>$1</b>');
      if (cap.innerHTML !== html) cap.innerHTML = html;
      const u = ramp(t, c.t0, c.t0 + 0.09);
      cap.style.opacity = 1; cap.style.transform = `scale(${0.82 + 0.18 * ease.out(u)})`;
    }
    black.style.opacity = t >= END ? 1 : 0;
    world.render(t);
  }
  return renderAt;
}
