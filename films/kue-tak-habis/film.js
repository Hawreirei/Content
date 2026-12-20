// "Kue yang Tidak Pernah Habis" — format "Di dunia ini…", mode blok (block-figure story animation), silent draft v2.
// Naskah: vo/el/lines.txt; shot list: TREATMENT.md; fakta: FACTS.md.
// v2: establishing long shots of the town and of the queue, close-ups of the people waiting, day turning to dusk,
// labels kept clear of faces, props and the caption.
// Sets far apart: town (hook), Ibu's living room, pizza shop, the narrator's house (inside + the street behind it).
import { THREE, PAL, MOODS, makeWorld, setMood, setCamera, spring, ramp, ease, lerp, fontsReady, mulberry32 } from './engine.js';
import { mergeGeometries } from './lib/addons/utils/BufferGeometryUtils.js';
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
const OT = new THREE.Vector3(0, 0, 0), OH = new THREE.Vector3(0, 0, 300), OP = new THREE.Vector3(60, 0, 300), OD = new THREE.Vector3(500, 0, 0);
const v = (o, x, y, z) => [o.x + x, o.y + y, o.z + z];

// ---------- the queue behind the narrator's house: out the back door, down the path, along the street ----------
const ROADZ = -7.8;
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

// every shot leaves air around the people: wide sets, full bodies, headroom; close-ups stop at the chest
const side = (i, t, { dx = 1.8, dz = -3.6, y = 1.65, ly = 1.42, lx = -0.4, cut = true, fov = 42 } = {}) => {   // a queue member, three-quarter front, from the kerb
  const p = q(i); return { t, pos: v(OD, p.x + dx, y, ROADZ + dz), look: v(OD, p.x + lx, ly, p.z), fov, cut };
};
const CAM = [
  // 1 · the rule: frame 0 = host + sign in the plaza, the street behind; the whole town from above; one pair
  { t: 0, pos: v(OT, 0.5, 1.75, 6.4), look: v(OT, 0, 1.75, 0), fov: 42 },
  { t: 1.7, pos: v(OT, 0.35, 1.72, 5.9), look: v(OT, 0, 1.75, 0), fov: 42 },
  { t: 1.7, pos: v(OT, 15, 16, 24), look: v(OT, -1, 0, -4), fov: 42, cut: true },
  { t: 3.3, pos: v(OT, 11, 13.5, 20), look: v(OT, -1.5, 0, -4), fov: 42 },
  { t: 3.3, pos: v(OT, -4.2, 1.45, 6.9), look: v(OT, -2.8, 1.3, 1.6), fov: 42, cut: true },
  { t: 5.0, pos: v(OT, -4.1, 1.45, 6.4), look: v(OT, -2.8, 1.3, 1.6), fov: 42 },
  // 2 · Ibu
  { t: 5.0, pos: v(OH, -0.5, 1.7, 5.6), look: v(OH, -0.3, 1.35, -0.2), fov: 42, cut: true },
  { t: 6.5, pos: v(OH, -0.35, 1.68, 5.2), look: v(OH, -0.25, 1.33, -0.2), fov: 42 },
  { t: 6.5, pos: v(OH, 0.9, 1.6, 6.0), look: v(OH, 0.1, 1.2, -0.2), fov: 42, cut: true },
  { t: 8.0, pos: v(OH, 1.1, 1.6, 5.8), look: v(OH, 0.2, 1.2, -0.2), fov: 42 },
  // 3–4 · pizza, then the town again: nobody protests
  { t: 8.0, pos: v(OP, -0.3, 1.8, 5.8), look: v(OP, 0.1, 1.4, -0.3), fov: 42, cut: true },
  { t: 9.7, pos: v(OP, -0.2, 1.75, 5.4), look: v(OP, 0.15, 1.38, -0.3), fov: 42 },
  { t: 9.7, pos: v(OP, 1.2, 1.65, 5.5), look: v(OP, 0.5, 1.25, 0.0), fov: 42, cut: true },
  { t: 11.5, pos: v(OP, 1.1, 1.65, 5.2), look: v(OP, 0.5, 1.25, 0.0), fov: 42 },
  { t: 11.5, pos: v(OP, 0.3, 2.0, 6.8), look: v(OP, 0.3, 1.3, -0.2), fov: 43, cut: true },
  { t: 12.2, pos: v(OP, 0.3, 2.05, 7.1), look: v(OP, 0.3, 1.3, -0.2), fov: 43 },
  { t: 12.2, pos: v(OT, -4.5, 5.5, 19), look: v(OT, 0.5, 1.0, -1), fov: 42, cut: true },
  { t: 13.0, pos: v(OT, -2.5, 5.0, 18), look: v(OT, 0.5, 1.0, -1), fov: 42 },
  // 5 · my house from across the street; inside: one cake
  { t: 13.0, pos: v(OD, 7.5, 2.0, -10.9), look: v(OD, -1.0, 2.5, -3.0), fov: 42, cut: true },
  { t: 13.9, pos: v(OD, 6.6, 2.0, -10.7), look: v(OD, -1.0, 2.5, -3.0), fov: 42 },
  { t: 13.9, pos: v(OD, 0.15, 1.55, 4.0), look: v(OD, 0.05, 1.4, -0.6), fov: 42, cut: true },
  { t: 15.5, pos: v(OD, 0.1, 1.5, 3.5), look: v(OD, 0.05, 1.38, -0.6), fov: 42 },
  // 6 · the door bursts open; the line down the street; faces waiting
  { t: 15.5, pos: v(OD, 0.9, 1.55, 3.6), look: v(OD, -1.3, 1.3, -1.8), fov: 42, cut: true },
  { t: 16.3, pos: v(OD, 0.7, 1.55, 3.3), look: v(OD, -1.3, 1.32, -1.8), fov: 42 },
  { t: 16.3, pos: v(OD, 13, 19, 9), look: v(OD, -13, 0, -9), fov: 42, cut: true },
  { t: 17.4, pos: v(OD, 11, 23, 7), look: v(OD, -16, 0, -9), fov: 42 },
  side(HOPE, 17.4, { dx: 2.5, dz: -4.3, y: 1.8 }), { ...side(HOPE, 18.05, { dx: 2.3, dz: -4.0, y: 1.78 }), cut: false },
  { t: 18.05, pos: v(OD, -4.7, 1.55, -3.2), look: v(OD, -1.35, 1.0, -5.05), fov: 42, cut: true },
  { t: 18.7, pos: v(OD, -4.5, 1.53, -3.3), look: v(OD, -1.35, 1.0, -5.05), fov: 42 },
  // 7–9 · the first four slices
  { t: 18.7, pos: v(OD, -0.5, 1.75, 4.6), look: v(OD, -0.5, 1.25, -0.2), fov: 42, cut: true },
  { t: 20.7, pos: v(OD, -0.5, 1.73, 4.3), look: v(OD, -0.5, 1.25, -0.2), fov: 42 },
  { t: 20.7, pos: v(OD, 1.0, 1.7, 1.7), look: v(OD, -0.95, 1.45, 0.0), fov: 42, cut: true },
  { t: 22.3, pos: v(OD, 0.9, 1.7, 1.55), look: v(OD, -0.95, 1.45, 0.0), fov: 42 },
  { t: 22.3, pos: v(OD, -0.2, 1.78, 4.5), look: v(OD, -0.5, 1.25, -0.2), fov: 42, cut: true },
  { t: 23.7, pos: v(OD, -0.22, 1.76, 4.2), look: v(OD, -0.5, 1.25, -0.2), fov: 42 },
  { t: 23.7, pos: v(OD, 1.05, 1.7, 1.75), look: v(OD, -0.95, 1.45, 0.0), fov: 42, cut: true },
  { t: 25.3, pos: v(OD, 0.95, 1.7, 1.6), look: v(OD, -0.95, 1.45, 0.0), fov: 42 },
  // 10 · dusk: the line reaches the end of the street; the slices get thin
  { t: 25.3, pos: v(OD, 12, 24, 7), look: v(OD, -24, 0, -10), fov: 42, cut: true },
  { t: 26.7, pos: v(OD, 10, 28, 6), look: v(OD, -30, 0, -10), fov: 42 },
  { t: 26.7, pos: v(OD, 0.55, 1.9, 1.35), look: v(OD, 0.05, 0.9, 0.0), fov: 42, cut: true },
  { t: 28.3, pos: v(OD, 0.5, 1.82, 1.2), look: v(OD, 0.08, 0.9, 0.0), fov: 42 },
  // 11 · friend ten: the crumb, the lens
  { t: 28.3, pos: v(OD, 0.25, 1.95, 0.75), look: v(OD, -0.6, 1.0, 0.02), fov: 40, cut: true },
  { t: 29.8, pos: v(OD, 0.18, 1.9, 0.68), look: v(OD, -0.62, 1.0, 0.02), fov: 40 },
  { t: 29.8, pos: v(OD, 1.5, 1.75, 1.5), look: v(OD, -0.95, 1.55, 0.0), fov: 42, cut: true },
  { t: 31.7, pos: v(OD, 1.35, 1.75, 1.35), look: v(OD, -0.95, 1.57, 0.0), fov: 42 },
  // 12 · outside at dusk, the waiting faces doubt; two whisper; then the whole street
  side(DOUBT1, 31.7, { dx: 2.5, dz: -4.3, y: 1.8 }), { ...side(DOUBT1, 32.6, { dx: 2.3, dz: -4.0, y: 1.78 }), cut: false },
  { t: 32.6, pos: v(OD, q(WH_A).x + 1.2, 1.95, ROADZ - 3.8), look: v(OD, q(WH_A).x - 0.4, 1.4, ROADZ), fov: 42, cut: true },
  { t: 33.5, pos: v(OD, q(WH_A).x + 1.1, 1.92, ROADZ - 3.6), look: v(OD, q(WH_A).x - 0.4, 1.4, ROADZ), fov: 42 },
  { t: 33.5, pos: v(OD, q(CROWD[0]).x + 7, 3.4, ROADZ - 6.5), look: v(OD, q(CROWD[1]).x - 1.5, 1.4, ROADZ), fov: 42, cut: true },
  { t: 34.7, pos: v(OD, q(CROWD[0]).x + 6.4, 3.2, ROADZ - 6.0), look: v(OD, q(CROWD[1]).x - 1.5, 1.4, ROADZ), fov: 42 },
  // 13 · back inside, the lamp light: twenty served
  { t: 34.7, pos: v(OD, 0.3, 1.85, 4.0), look: v(OD, 0.3, 1.6, -0.8), fov: 42, cut: true },
  { t: 37.0, pos: v(OD, 0.3, 1.82, 3.4), look: v(OD, 0.3, 1.62, -0.8), fov: 42 },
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

// ---------- the neighbourhood, at the scale of the people: a person 1.8 m, a door 2.1 m, a storey 3 m ----------
// Static pieces are baked (merged by material) so a whole street costs a few dozen draw calls.
const LIFE = [];                                    // per-frame updates of the moving things: { g, f(t) }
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

// when each friend gets a piece (the wall counter goes up then)
const T_CUT = [19.2, 21.15, 22.45, 23.95, 26.85, 27.13, 27.41, 27.69, 27.97, 28.25];
for (let k = 11; k <= N_CUTS; k++) T_CUT.push(32.1 + (k - 11) * 0.26);

// ---------- light: dusk outside, lamp light inside ----------
MOODS.dusk = { bg: '#E9A27A', fog: ['#E6A584', 55, 210], hemi: ['#FFD6B0', '#5E4658', 0.85], key: ['#FFB27A', 2.5, [-7, 4, 3]], fill: ['#8C7FE0', 0.65, [5, 3, -2]],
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
  MOODS.day.fog = ['#CFE8F8', 60, 230];
  camera.far = 260; camera.updateProjectionMatrix(); world.comp.uniforms.far.value = 260;
  const lampM = new THREE.MeshBasicMaterial({ color: '#FFF1C2' });
  const sky = skyTexture(), dusk = duskTexture(), roomBg = new THREE.Color(PAL.cream);
  const labels = [];
  const L = (lines, o) => { const lb = label(lines, o); scene.add(lb); world.noNormal.push(lb); labels.push(lb); return lb; };
  const host = blockFigure({ host: true, hair: 'host' }); scene.add(host);
  const sc = world.sun.shadow.camera;

  // ===== town: a plaza on a real street (houses, shophouses, a mosque, the skyline), traffic, birds, kites =====
  const T = new THREE.Group(); scene.add(T);
  ground(T, 400, '#7DBF58');
  street(T, { roadZ: -7.0, x0: -80, x1: 80, seed: 11, skipNear: [[-13, 13]], lampM, mosqueAt: 26 });
  { // the plaza: paving, a big shade tree, benches, flower beds, a notice board
    const pv = ctex('plaza', 128, 128, (c, w, h) => { c.fillStyle = '#E2D9C8'; c.fillRect(0, 0, w, h); c.fillStyle = '#D3C8B4'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) c.fillRect(i * 32, j * 32, 32, 32); }, [12, 6]);
    const pl = new THREE.Mesh(new THREE.BoxGeometry(26, 0.1, 13), plastic('#FFFFFF', { map: pv })); pl.position.set(0, 0.05, 5.1); pl.receiveShadow = true; T.add(pl);
    tree(T, -8.5, 5.5, 1.35, 0); tree(T, 11.0, 10.6, 1.15, 2); tree(T, -11.5, 9.5, 0.9, 1);
    for (const [x, z, ry] of [[-6.2, 3.4, 0.4], [6.8, 5.2, -0.5]]) { const b = new THREE.Group(); b.position.set(x, 0.1, z); b.rotation.y = ry; T.add(b);
      put(b, box(1.8, 0.08, 0.5, '#B9774A'), 0, 0.46, 0); put(b, box(1.8, 0.4, 0.06, '#B9774A'), 0, 0.75, -0.22); for (const sx of [-0.8, 0.8]) put(b, box(0.08, 0.46, 0.45, DARK), sx, 0.23, 0); }
    for (const [x, z] of [[-4.5, 10.2], [4.5, 10.2], [-11, 2.5], [11, 2.5]]) { put(T, box(3.0, 0.4, 1.0, '#C9C2B4'), x, 0.3, z); for (let k = 0; k < 6; k++) put(T, part(0.4, 0.35, 0.4, ['#E24B4B', '#F2B632', '#F07FB0', '#FFFFFF'][k % 4], { r: 0.12 }), x - 1.2 + k * 0.48, 0.65, z); }
    const nb = new THREE.Group(); nb.position.set(-11.2, 0.1, 0.4); T.add(nb); for (const sx of [-0.9, 0.9]) put(nb, box(0.1, 2.0, 0.1, DARK), sx, 1.0, 0);
    signBoard(nb, 'RT 04 / RW 07', 0, 1.75, 0, 2.0, 0.6, '#FFFFFF', '#2F7A4A');
    gerobak(T, 5.8, 1.2, -0.3);
    cat(T, -6.0, 0.62, 3.4, 1.2); cat(T, 12.4, 0.75, 2.5, -0.6, '#F4F1E6');
  }
  bake(T);
  traffic(T, -7.0, -80, 80, 5, { cars: 6, bikes: 4, walkers: [[-11.6, 5], [-2.9, 3]] });
  { // kids with a kite on the plaza, people sitting
    const kid1 = npc(900, { scale: 0.7 }), kid2 = npc(901, { scale: 0.68, hat: 'cap', capColor: '#E24B4B' }); kid1.position.set(-9.8, 0.1, 7.2); kid2.position.set(-10.6, 0.1, 6.4); kid1.rotation.y = 2.6; kid2.rotation.y = 2.3; T.add(kid1, kid2);
    const sit = npc(902); sit.position.set(6.8, 0.1, 5.15); sit.rotation.y = -0.5 + Math.PI; T.add(sit);
    const vendor = npc(903, { hat: 'cap', capColor: '#F4F1E6' }); vendor.position.set(6.7, 0.1, 1.9); vendor.rotation.y = -0.3 + Math.PI; T.add(vendor);
    kite(T, -16, 17, -14, '#E24B4B', 1); kite(T, 12, 21, -26, '#3D7DD8', 2); kite(T, 30, 19, -34, '#F2B632', 3);
    LIFE.push({ g: T, f: t => { poseBlock(kid1, t, [{ t: 0, pose: 'point' }], { look: [{ t: 0, v: [0, -0.5] }] }); poseBlock(kid2, t, [{ t: 0, pose: 'cheer' }], { look: [{ t: 0, v: [0, -0.4] }] });
      poseBlock(sit, t, [{ t: 0, pose: 'idle' }]); poseBlock(vendor, t, [{ t: 0, pose: 'idle' }], { look: [{ t: 0, v: [0.3, 0] }] }); } });
    birdFlock(T, 0, 18, -30, 7, 3); birdFlock(T, 40, 24, -45, 5, 4); clouds(T, 10, 5, 42, -90, 260);
  }
  const signRule = L([[{ text: 'DI DUNIA INI', color: INK }], [{ text: 'BERBAGI = ', color: INK }, { text: '1/2', color: BLUE }]], { w: 1.9, h: 0.79 });
  // pairs all over the street, each passing half of something; the first is the close-up pair
  const ITEMS = ['#D99A4E', '#E24B4B', '#F2B632', '#3FAE5A', '#9B59D0'];
  const PAIRS = [[-2.9, 1.6, 3.9], [3.2, 3.4, 2.0], [0.9, 7.2, 2.3], [-7.4, -2.6, 2.6], [8.6, -2.6, 2.8]].map(([x, z, tEx], i) => {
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
  wallWithDoor(H, -1.6, 9, 4.4, '#F2D7A6');
  for (const sx of [-1, 1]) { const w = part(0.1, 4.4, 9, '#EFCF98', { r: 0.01 }); w.position.set(sx * 4.5, 2.2, 2.9); H.add(w); }
  put(H, box(9, 0.14, 0.06, '#FFFFFF'), 0, 1.0, -1.53); put(H, box(9, 0.12, 0.08, '#FFFFFF'), 0, 4.3, -1.53);
  windowOn(H, 1.1, 1.85, -1.53, 1.2, 1.1);
  for (const sx of [-1, 1]) put(H, box(0.45, 1.6, 0.04, '#C8467A'), 1.1 + sx * 0.85, 1.95, -1.49);
  { // frames, a clock, a shelf with books and plants, a TV cabinet, a rug, a ceiling lamp, a calendar
    [[-2.9, 2.35, 0.9, 0.7, '#7FB2D3'], [-1.75, 2.55, 0.6, 0.8, '#F2B632'], [-0.6, 2.3, 0.7, 0.55, '#9BD08A'], [3.0, 2.4, 0.8, 1.0, '#F5CACA']].forEach(([x, y, w, h, c]) => {
      put(H, box(w + 0.12, h + 0.12, 0.05, '#8A5A36'), x, y, -1.53); put(H, box(w, h, 0.06, c), x, y, -1.51); put(H, box(w * 0.5, h * 0.3, 0.07, '#FFFFFF'), x - w * 0.12, y - h * 0.15, -1.5); });
    const ck = cyl(0.26, 0.26, 0.06, '#FFFFFF', 24); ck.rotation.x = Math.PI / 2; ck.position.set(-1.75, 3.45, -1.52); H.add(ck);
    put(H, box(0.03, 0.18, 0.02, '#1F2630'), -1.75, 3.5, -1.48); put(H, box(0.14, 0.03, 0.02, '#1F2630'), -1.69, 3.45, -1.48);
    put(H, box(1.6, 0.06, 0.35, '#8A5A36'), 3.0, 3.35, -1.4);
    for (let k = 0; k < 7; k++) put(H, box(0.12, 0.3 + (k % 3) * 0.05, 0.25, SHIRTS[k % SHIRTS.length]), 2.35 + k * 0.14, 3.55 + (k % 3) * 0.025, -1.4);
    plant(H, 3.55, -1.38, 0.5, 3.38);
    put(H, box(2.0, 0.6, 0.5, '#B9774A'), -2.9, 0.3, -1.3); put(H, box(1.4, 0.8, 0.08, '#262A30'), -2.9, 1.05, -1.32); put(H, box(1.3, 0.7, 0.02, '#3E6FB0'), -2.9, 1.05, -1.27);
    const rug = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.02, 2.4), plastic('#C8574A')); rug.position.set(0, 0.01, 0.4); rug.receiveShadow = true; H.add(rug);
    put(H, box(3.2, 0.025, 2.0, '#E9B44C'), 0, 0.02, 0.4);
    put(H, cyl(0.015, 0.015, 1.2, DARK, 6), 0, 3.8, 0.2); put(H, cyl(0.12, 0.35, 0.3, '#F2B632', 16), 0, 3.1, 0.2);
    plant(H, 4.0, 0.4, 1.2); plant(H, -4.0, -0.9, 1.0);
    signBoard(H, 'DESEMBER', 0.0, 2.6, -1.52, 0.6, 0.18, '#FFFFFF', '#E24B4B'); put(H, box(0.6, 0.55, 0.02, '#FFFFFF'), 0.0, 2.25, -1.53);
    const cat1 = cat(H, -1.6, 0.5, -1.1, 0.4, '#5A4632');
  }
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
  wallWithDoor(P, -1.5, 9, 4.4, '#E9C7A0');
  for (const sx of [-1, 1]) { const w = part(0.1, 4.4, 9, '#E2BC92', { r: 0.01 }); w.position.set(sx * 4.5, 2.2, 3.0); P.add(w); }
  { // menu board, shelves of boxes, a drinks fridge, stools, pendant lamps, a window to the street
    signBoard(P, 'MENU', -2.6, 3.4, -1.44, 1.6, 0.4, '#FFFFFF', '#2F3B35'); put(P, box(1.6, 1.0, 0.05, '#2F3B35'), -2.6, 2.7, -1.46);
    for (let k = 0; k < 4; k++) put(P, box(1.1, 0.05, 0.02, '#F4F1E6'), -2.75, 3.0 - k * 0.2, -1.42);
    for (let k = 0; k < 4; k++) put(P, box(0.25, 0.05, 0.02, '#F2B632'), -1.95, 3.0 - k * 0.2, -1.42);
    put(P, box(1.8, 0.06, 0.4, '#8A5A36'), 2.9, 1.9, -1.3); put(P, box(1.8, 0.06, 0.4, '#8A5A36'), 2.9, 2.6, -1.3);
    for (let k = 0; k < 5; k++) { put(P, box(0.32, 0.12, 0.32, '#F4F1E6'), 2.2 + k * 0.35, 1.99 + (k % 2) * 0.12, -1.3); put(P, box(0.3, 0.3, 0.2, ['#E24B4B', '#3FAE5A', '#F2B632'][k % 3]), 2.2 + k * 0.35, 2.78, -1.3); }
    const fr = new THREE.Group(); fr.position.set(3.7, 0, -1.0); P.add(fr); put(fr, part(0.9, 2.0, 0.7, '#E24B4B', { r: 0.04 }), 0, 1.0, 0); put(fr, box(0.75, 1.5, 0.05, '#CFEFFF'), 0, 1.15, 0.36);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) put(fr, cyl(0.06, 0.06, 0.25, ['#F2B632', '#3FAE5A', '#E24B4B', '#3D7DD8'][(r + k) % 4], 8), -0.25 + k * 0.17, 0.6 + r * 0.36, 0.1);
    for (const x of [-2.6, -3.4]) { put(P, cyl(0.22, 0.22, 0.06, '#E24B4B', 16), x, 0.75, 1.4); put(P, cyl(0.04, 0.04, 0.72, DARK, 6), x, 0.36, 1.4); }
    put(P, box(1.3, 0.05, 0.7, '#F2E3C8'), -3.0, 1.05, 2.2); put(P, cyl(0.05, 0.05, 1.0, DARK, 6), -3.0, 0.52, 2.2);
    for (const x of [-1.6, 1.8]) { put(P, cyl(0.015, 0.015, 1.4, DARK, 6), x, 3.7, 0.2); put(P, cyl(0.1, 0.3, 0.28, '#2F3B35', 16), x, 2.95, 0.2); }
    windowOn(P, 3.0, 3.6, -1.43, 1.3, 0.6);
    plant(P, -4.0, -0.9, 1.1);
  }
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
  { // green ground everywhere outside the house; the yard, the back fence with its gate, the path out
    const gm = plastic('#7DBF58');
    for (const [w, d, x, z] of [[400, 200, 0, -101.85], [200, 40, -106, 18.2], [200, 40, 106, 18.2], [12, 6, 0, 10]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), gm); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.004, z); m.receiveShadow = true; D.add(m); }
    put(D, box(1.1, 0.06, 4.3, '#CFC6B6'), -1.3, 0.03, -3.95); put(D, box(1.1, 0.2, 2.4, '#D8D2C4'), -1.3, 0.1, -7.3);
    fence(D, -6.0, 6.0, -6.15, [[-2.1, -0.5]]);
    put(D, box(13, 0.03, 4.3, '#8CCB64'), 0, 0.012, -3.95);
    plant(D, 1.0, -2.4, 1.1); plant(D, 2.2, -2.4, 0.9); plant(D, -3.2, -2.4, 1.0); tree(D, 5.0, -3.0, 0.9, 0); motorbike(D, 4.0, -5.2, 0.2, '#3D7DD8');
    const ac = part(0.8, 0.55, 0.3, '#ECEEF0', { r: 0.03 }); ac.position.set(3.2, 2.4, -2.0); D.add(ac);
    put(D, box(9.6, 0.12, 0.35, '#E9E2D2'), 0, 3.65, -2.0);
    cat(D, 4.6, 1.33, -6.15, 0.4);
  }
  const lineG = new THREE.Group(); lineG.userData.keep = true; lineG.position.set(1.6, 0, -3.6); D.add(lineG);
  { put(lineG, box(0.06, 1.9, 0.06, DARK), -1.4, 0.95, 0); put(lineG, box(0.06, 1.9, 0.06, DARK), 1.4, 0.95, 0);
    const cl = []; ['#E24B4B', '#FFFFFF', '#3D7DD8', '#F2B632', '#F07FB0'].forEach((c, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.02), plastic(c)); m.castShadow = true; m.position.set(-1.1 + i * 0.55, 1.58, 0); lineG.add(m); cl.push(m); });
    put(lineG, box(2.8, 0.02, 0.02, DARK), 0, 1.86, 0);
    LIFE.push({ g: lineG, f: t => cl.forEach((m, i) => (m.rotation.x = 0.18 * Math.sin(t * 2.2 + i))) }); }
  street(D, { roadZ: -12.0, x0: -110, x1: 40, seed: 23, skipNear: [[-7.5, 7.5]], lampM, mosqueAt: -46 });
  
  wallWithDoor(D, -1.8, 9, 3.6, '#CFE3D3', -1.3, 0.9, 2.1);
  for (const x of [-4.5, 4.5]) { const sw = part(0.1, 3.6, 9, '#CFE3D3', { r: 0.01 }); sw.position.set(x, 1.8, 2.7); D.add(sw); }
  windowOn(D, 1.6, 1.7, -1.73, 0.9, 0.75);
  { const f = part(0.98, 0.83, 0.06, '#FFFFFF', { r: 0.015 }); f.position.set(1.6, 1.7, -1.87); D.add(f); const gl = part(0.9, 0.75, 0.07, '#BFE6F7', { r: 0.01 }); gl.position.set(1.6, 1.7, -1.875); D.add(gl); }
  const roof = new THREE.Group(); roof.userData.keep = true; roof.position.set(0, 3.6, 2.7); D.add(roof);
  { const slab = part(9.4, 0.15, 9.4, '#E9E2D2', { r: 0.02 }); roof.add(slab);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 6.9, 2.2, 4, 1), plastic('#B5523B')); r.rotation.y = Math.PI / 4; r.position.y = 1.15; r.castShadow = true; roof.add(r); }
  const door = new THREE.Group(); door.userData.keep = true; door.position.set(-1.3 - 0.44, 0, -1.8); D.add(door);
  { const dp = part(0.86, 2.08, 0.05, '#8A5A36', { r: 0.015 }); dp.position.set(0.44, 1.04, 0); door.add(dp); const kn = part(0.05, 0.05, 0.06, PAL.gold, { r: 0.02 }); kn.position.set(0.76, 1.05, 0.04); door.add(kn); }
  table(D, 0, 0, 1.5, 0.85, '#E8E2D6', '#8A7A66');
  const LAMP = [];
  { const cord = part(0.02, 0.9, 0.02, '#3A3F48', { r: 0.005 }); cord.position.set(0, 3.15, 0); cord.userData.keep = true; D.add(cord); LAMP.push(cord);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 20, 1, true), plastic('#F2B632', { side: THREE.DoubleSide })); shade.position.set(0, 2.25, 0); shade.userData.keep = true; D.add(shade); LAMP.push(shade); }
  const tray = part(0.64, 0.025, 0.64, '#C9CDD3', { r: 0.01 }); tray.position.set(OD.x, 0.7925, OD.z); scene.add(tray);
  { const rim = (w, d, x, z) => { const m = part(w, 0.035, d, '#B8BCC4', { r: 0.008 }); m.position.set(OD.x + x, 0.81, OD.z + z); scene.add(m); };
    rim(0.66, 0.02, 0, -0.32); rim(0.66, 0.02, 0, 0.32); rim(0.02, 0.66, -0.32, 0); rim(0.02, 0.66, 0.32, 0); }
  const counterBoard = part(0.66, 0.42, 0.05, '#2F3B35', { r: 0.02 }); counterBoard.position.set(0.62, 2.02, -1.74); D.add(counterBoard);
  const cntTex = new Map(), counterMat = new THREE.MeshBasicMaterial();
  const counterFace = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.34), counterMat); counterFace.position.set(0.62, 2.02, -1.71); counterFace.userData.keep = true; D.add(counterFace);
  bake(D);
  traffic(D, -12.0, -110, 40, 9, { cars: 5, bikes: 3, walkers: [[-16.4, 5]], only: -1 });
  birdFlock(D, -20, 18, -35, 6, 7); clouds(D, 10, 8, 42, -95, 260);
  kite(D, -26, 18, -30, '#F2B632', 4); kite(D, 8, 21, -42, '#E24B4B', 5);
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
    T.visible = kind === 'T'; H.visible = kind === 'H'; P.visible = kind === 'P'; D.visible = inHouse;
    for (const l of LIFE) l.f(t);
    const duskOut = S.mood === 'dusk' || S.mood === 'roomDusk';
    scene.background = kind === 'H' || kind === 'P' ? roomBg : duskOut ? dusk : sky;
    if (kind === 'H') roomBg.set('#F3E6CF'); if (kind === 'P') roomBg.set('#F6E1C2');
    const outdoor = kind === 'T' || kind === 'X', big = S.aerial ? 48 : outdoor ? 20 : 6; if (sc.right !== big) { sc.left = sc.bottom = -big; sc.right = sc.top = big; sc.far = outdoor ? 160 : 30; sc.updateProjectionMatrix(); }
    const top = t >= TOP_T;
    camera.up.set(0, top ? 0 : 1, top ? -1 : 0);
    if (S.aerial) { world.sun.position.multiplyScalar(1); }
    setCamera(world, t, CAM, { sway: top ? 0 : 0.012 });
    if (outdoor) { const k = world.keyDir; world.sun.position.set(world.sun.target.position.x + k[0] * 6, k[1] * 6, world.sun.target.position.z + k[2] * 6); }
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
      signRule.position.set(0, 2.62, -0.25); showLabel(signRule, camera, t, -1, 1.7);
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
