// "Kue yang Tidak Pernah Habis" — format "Di dunia ini…", mode blok (block-figure story animation), silent draft.
// Naskah: vo/el/lines.txt; shot list: TREATMENT.md; fakta: FACTS.md.
// Four sets far apart: town (hook), Ibu's living room, pizza shop, the narrator's dining room (lines 5–14).
import { THREE, PAL, makeWorld, setMood, setCamera, spring, ramp, ease, lerp, fontsReady, mulberry32 } from './engine.js';
import { blokLook, skyTexture, part, plastic, blockFigure, setFace, exprAt, poseBlock, label, labelTex, showLabel } from './blok.js';

export const DURATION = 40.5;
const END = 40.0;                                   // hard cut to black after the twist hold

// spoken lines (estimate until the VO is recorded): [t0, t1, caption text as spoken, digits as digits]
const LINES = [
  [0.3, 4.9, 'Di dunia ini, kalau kamu berbagi, kamu wajib memberi tepat 1/2 dari yang kamu punya.'],
  [5.1, 7.8, 'Ibu punya 10 permen. Adik dapat 5.'],
  [8.1, 11.3, 'Tukang pizza punya 1 loyang. Pembeli pertama dapat setengahnya.'],
  [11.6, 12.9, 'Nggak ada yang protes.'],
  [13.1, 15.3, 'Masalahnya, aku cuma punya 1 kue.'],
  [15.6, 17.4, 'Dan temanku banyak sekali.'],
  [17.6, 19.4, 'Teman pertama dapat 1/2.'],
  [19.6, 20.9, 'Kedua, 1/4.'],
  [21.1, 23.9, 'Ketiga, 1/8. Keempat, 1/16.'],
  [24.1, 26.9, 'Antreannya makin panjang. Potongannya makin tipis.'],
  [27.1, 30.3, 'Teman kesepuluh dapat 1/1.024.'],
  [30.6, 33.3, 'Semua orang bilang, kuemu pasti sudah habis.'],
  [33.6, 35.8, 'Sudah 20 orang kebagian.'],
  [36.1, 37.7, 'Kueku masih ada.'],
];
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

// ---------- camera: a cut every ~1.5 s in the gag sections; the twist shot is the only still one ----------
const CAM = [
  { t: 0, pos: v(OT, 0.15, 1.5, 3.7), look: v(OT, 0, 1.62, 0), fov: 42 },               // frame 0: host + rule sign
  { t: 2.5, pos: v(OT, 0.05, 1.45, 3.2), look: v(OT, 0, 1.6, 0), fov: 42 },
  { t: 2.5, pos: v(OT, -1.85, 1.5, 4.9), look: v(OT, -2.05, 1.3, 0.5), fov: 42, cut: true },   // two neighbours share bread
  { t: 5.0, pos: v(OT, -2.2, 1.45, 4.5), look: v(OT, -2.05, 1.3, 0.5), fov: 42 },
  { t: 5.0, pos: v(OH, -0.45, 1.45, 3.3), look: v(OH, -0.4, 1.3, -0.15), fov: 42, cut: true },   // Ibu, candies
  { t: 6.5, pos: v(OH, -0.35, 1.42, 3.05), look: v(OH, -0.35, 1.28, -0.15), fov: 42 },
  { t: 6.5, pos: v(OH, 0.0, 1.4, 4.1), look: v(OH, 0.0, 1.2, -0.15), fov: 42, cut: true },       // two-shot, pan right
  { t: 8.0, pos: v(OH, 0.3, 1.4, 4.0), look: v(OH, 0.25, 1.2, -0.15), fov: 42 },
  { t: 8.0, pos: v(OP, -0.2, 1.55, 3.4), look: v(OP, -0.15, 1.35, -0.2), fov: 42, cut: true },   // chef + pizza
  { t: 9.7, pos: v(OP, -0.1, 1.5, 3.15), look: v(OP, -0.1, 1.32, -0.2), fov: 42 },
  { t: 9.7, pos: v(OP, 0.45, 1.5, 4.2), look: v(OP, 0.45, 1.3, -0.1), fov: 42, cut: true },      // half to the customer
  { t: 11.5, pos: v(OP, 0.5, 1.48, 3.95), look: v(OP, 0.5, 1.3, -0.1), fov: 42 },
  { t: 11.5, pos: v(OP, 0.35, 1.7, 5.0), look: v(OP, 0.35, 1.3, -0.1), fov: 43, cut: true },     // wide: nobody protests
  { t: 13.0, pos: v(OP, 0.35, 1.75, 5.5), look: v(OP, 0.35, 1.3, -0.1), fov: 43 },
  { t: 13.0, pos: v(OD, 0.05, 1.12, 1.75), look: v(OD, 0.0, 1.12, -0.4), fov: 42, cut: true },   // alone with one cake
  { t: 15.5, pos: v(OD, 0.0, 1.15, 1.55), look: v(OD, 0.0, 1.12, -0.4), fov: 42 },
  { t: 15.85, pos: v(OD, 0.3, 1.4, 2.2), look: v(OD, -1.3, 1.2, -3.2), fov: 42 },              // whip to the door
  { t: 17.5, pos: v(OD, 0.7, 1.45, 2.7), look: v(OD, -1.3, 1.15, -3.8), fov: 42 },
  { t: 17.5, pos: v(OD, 0.45, 2.1, 3.2), look: v(OD, -0.4, 1.45, -0.05), fov: 42, cut: true },   // cut 1: 1/2
  { t: 19.5, pos: v(OD, 0.35, 2.05, 3.0), look: v(OD, -0.4, 1.43, -0.05), fov: 42 },
  { t: 19.5, pos: v(OD, 0.1, 2.15, 3.05), look: v(OD, -0.45, 1.4, -0.05), fov: 42, cut: true },   // cut 2: 1/4
  { t: 21.0, pos: v(OD, 0.0, 2.1, 2.9), look: v(OD, -0.45, 1.39, -0.05), fov: 42 },
  { t: 21.0, pos: v(OD, 0.6, 2.05, 3.0), look: v(OD, -0.35, 1.37, -0.05), fov: 42, cut: true },   // cuts 3, 4
  { t: 24.0, pos: v(OD, 0.45, 2.0, 2.7), look: v(OD, -0.35, 1.35, -0.05), fov: 42 },
  { t: 24.0, pos: v(OD, 2.6, 2.2, -4.6), look: v(OD, -1.3, 1.0, -8.5), fov: 42, cut: true },      // outside: the queue keeps growing
  { t: 25.5, pos: v(OD, 2.9, 2.35, -5.4), look: v(OD, -1.3, 1.0, -10.0), fov: 42 },
  { t: 25.5, pos: v(OD, 0.3, 1.6, 0.75), look: v(OD, 0.08, 0.92, 0.02), fov: 42, cut: true },     // slices getting thin
  { t: 27.0, pos: v(OD, 0.32, 1.5, 0.6), look: v(OD, 0.12, 0.92, 0.05), fov: 42 },
  { t: 27.0, pos: v(OD, -0.1, 1.62, 0.07), look: v(OD, -0.58, 1.0, 0.02), fov: 40, cut: true },   // macro: the crumb
  { t: 28.7, pos: v(OD, -0.16, 1.55, 0.08), look: v(OD, -0.6, 1.0, 0.02), fov: 40 },
  { t: 28.7, pos: v(OD, 0.75, 1.75, 0.45), look: v(OD, -0.9, 1.62, 0.02), fov: 42, cut: true },   // friend 10 with a lens
  { t: 30.5, pos: v(OD, 0.6, 1.75, 0.4), look: v(OD, -0.9, 1.64, 0.02), fov: 42 },
  { t: 30.5, pos: v(OD, 1.1, 1.85, 3.3), look: v(OD, -0.6, 1.72, -0.9), fov: 42, cut: true },     // the queue doubts, the host worries
  { t: 33.5, pos: v(OD, 0.95, 1.83, 3.0), look: v(OD, -0.6, 1.74, -0.9), fov: 42 },
  { t: 33.5, pos: v(OD, 0.36, 1.68, 2.05), look: v(OD, 0.33, 1.8, -0.8), fov: 42, cut: true },    // host + counter 20
  { t: 36.0, pos: v(OD, 0.35, 1.7, 1.8), look: v(OD, 0.33, 1.8, -0.8), fov: 42 },
  { t: 36.0, pos: v(OD, 0.0, 2.75, 0.13), look: v(OD, 0.0, 0.9, 0.13), fov: 42, cut: true, top: true },  // the twist: straight down, still
  { t: END, pos: v(OD, 0.0, 2.75, 0.13), look: v(OD, 0.0, 0.9, 0.13), fov: 42, top: true },
];
const TOP_T = 36.0;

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
// when each friend gets a piece (counter goes up then)
const T_CUT = [18.0, 19.95, 21.25, 22.75, 25.6, 25.88, 26.16, 26.44, 26.72, 27.0];
for (let k = 11; k <= N_CUTS; k++) T_CUT.push(30.9 + (k - 11) * 0.26);

export async function build(canvas) {
  await fontsReady();
  const world = makeWorld(canvas, { mood: 'day' }), { scene, camera } = world;
  blokLook(world);
  const sky = skyTexture(), roomBg = new THREE.Color(PAL.cream);
  const labels = [];
  const L = (lines, o) => { const lb = label(lines, o); scene.add(lb); world.noNormal.push(lb); labels.push(lb); return lb; };
  const host = blockFigure({ host: true, hair: 'host' }); scene.add(host);

  // ===== town =====
  const T = new THREE.Group(); scene.add(T);
  ground(T, 70, '#7DBF58');
  const road = part(70, 0.02, 1.5, '#5E6470', { r: 0.005 }); road.position.set(0, 0.01, -2.3); T.add(road);
  for (let x = -30; x < 30; x += 1.2) { const d = part(0.55, 0.025, 0.08, '#F4F1E6', { r: 0.005 }); d.position.set(x, 0.02, -2.3); T.add(d); }
  const walk = part(70, 0.05, 0.7, '#D8D2C4', { r: 0.01 }); walk.position.set(0, 0.025, -1.2); T.add(walk);
  [[-4.6, '#F6E2B8', '#D9584A'], [-1.9, '#BFE0F2', '#3E6FB0'], [0.9, '#F7C9C9', '#7A4FA0'], [3.7, '#D9EFC2', '#D98A3A'], [6.4, '#F6E2B8', '#3E8F6A']]
    .forEach(([x, b, r]) => house(T, x, -4.6, b, r));
  [[-3.2, -3.4], [2.3, -3.3], [-5.5, 1.5], [4.8, 1.0], [-0.6, -3.5]].forEach(([x, z], i) => tree(T, x, z, 0.9 + (i % 3) * 0.15));
  for (let x = -7; x <= 7; x += 0.5) { const p = part(0.07, 0.4, 0.07, '#FFFFFF', { r: 0.01 }); p.position.set(x, 0.2, -3.0); T.add(p); }
  const rail = part(14, 0.06, 0.05, '#FFFFFF', { r: 0.01 }); rail.position.set(0, 0.32, -3.0); T.add(rail);
  const signRule = L([[{ text: 'DI DUNIA INI', color: INK }], [{ text: 'BERBAGI = ', color: INK }, { text: '1/2', color: BLUE }]], { w: 1.45, h: 0.6 });
  const hostHalf = L([[{ text: '1/2', color: BLUE }]], { w: 0.42, h: 0.24 });
  // two neighbours share a loaf
  const nA = blockFigure({ shirt: '#E24B4B', pants: '#2C3E66', hair: 'spiky', hairColor: '#2B2420', skin: '#C98E6B' }); nA.position.set(-2.5, 0, 0.5); nA.rotation.y = 0.75; T.add(nA);
  const nB = blockFigure({ shirt: '#F2B632', pants: '#3A3A3A', hair: 'kerudung', hairColor: '#3FA7A0', skin: '#E2B596' }); nB.position.set(-1.6, 0, 0.5); nB.rotation.y = -0.75; T.add(nB);
  const breadM = [plastic('#D99A4E'), plastic('#D99A4E'), plastic('#E8B46A'), plastic('#C98A40'), plastic('#D99A4E'), plastic('#D99A4E')];
  const breadL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 0.13), breadM), breadR = breadL.clone(); breadL.castShadow = breadR.castShadow = true; scene.add(breadL, breadR);
  const bHalf = L([[{ text: '1/2', color: BLUE }]], { w: 0.42, h: 0.24 });
  // the cake tray the host carries in the town shot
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
  { const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 20), plastic('#BFE6F5', { transparent: true, opacity: 0.55 })); jar.position.set(-0.6, 0.89, 0.05); H.add(jar);
    const lid = part(0.21, 0.04, 0.21, '#E24B4B', { r: 0.015 }); lid.position.set(-0.6, 1.02, 0.05); H.add(lid); }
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
  const pizzaSign = wallSign([[{ text: 'PIZZA', color: RED }]], 1.1, 0.4); pizzaSign.position.set(0.3, 2.3, -1.44); P.add(pizzaSign);
  { const ct = part(1.9, 0.9, 0.6, '#C0533C', { r: 0.03 }); ct.position.set(0.1, 0.45, 0); P.add(ct); const tp = part(2.0, 0.05, 0.68, '#F2E3C8', { r: 0.02 }); tp.position.set(0.1, 0.925, 0); P.add(tp); }
  const chef = blockFigure({ shirt: '#FAFAF6', shirtTex: null, pants: '#3A3A3A', hair: 'short', hat: 'chef', skin: '#C98E6B', sleeve: false }); chef.position.set(-0.35, 0, -0.6); chef.rotation.y = 0.35; P.add(chef);
  const buyer = blockFigure({ shirt: '#3FAE5A', pants: '#1F5F8B', hair: 'long', hairColor: '#5A3A22', skin: '#F0C9A8' }); buyer.position.set(1.25, 0, 0.35); buyer.rotation.y = -0.85; P.add(buyer);
  const pizzaHalf = (start) => {
    const g = new THREE.Group();
    const crust = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.035, 24, 1, false, start, Math.PI), plastic('#E0A050')); crust.castShadow = true; g.add(crust);
    const sauce = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 24, 1, false, start, Math.PI), plastic('#D9452E')); g.add(sauce);
    const cut = part(0.44, 0.035, 0.004, '#E8B060', { r: 0.001 }); cut.rotation.y = start + Math.PI / 2; g.add(cut);
    const r = mulberry32(start > 1 ? 3 : 7);
    for (let i = 0; i < 4; i++) { const a = start + 0.3 + r() * 2.5, d = 0.06 + r() * 0.1; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.045, 12), plastic('#9E2A22')); p.position.set(Math.sin(a) * d, 0.002, Math.cos(a) * d); g.add(p); }
    scene.add(g); return g;
  };
  const pzL = pizzaHalf(Math.PI), pzR = pizzaHalf(0);     // pzR covers x > 0 (sin θ > 0)
  const chef1 = L([[{ text: '1', color: Y }]], { w: 0.26, h: 0.24 }), buyerHalf = L([[{ text: '1/2', color: BLUE }]], { w: 0.42, h: 0.24 });

  // ===== dining room =====
  const D = new THREE.Group(); D.position.copy(OD); scene.add(D);
  ground(D, 12, '#C9935E');
  { const out = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), plastic('#7DBF58')); out.rotation.x = -Math.PI / 2; out.position.set(0, 0.005, -17); out.receiveShadow = true; D.add(out);
    const path = part(0.9, 0.02, 15, '#D8D2C4', { r: 0.005 }); path.position.set(-1.3, 0.012, -9.4); D.add(path); }
  const skyB = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), new THREE.MeshBasicMaterial({ map: sky, fog: false })); skyB.position.set(OD.x, 12, OD.z - 30); scene.add(skyB); world.noNormal.push(skyB);
  [[-4, -6], [2.5, -7], [-6, -11], [1.2, -12], [4, -10]].forEach(([x, z], i) => tree(D, x, z, 1 + (i % 2) * 0.2));
  house(D, 4.5, -14, '#F7C9C9', '#3E6FB0'); house(D, -5.5, -16, '#D9EFC2', '#D9584A');
  wallWithDoor(D, -1.8, 9, 3.2, '#CFE3D3', -1.3);
  for (const x of [-4.5, 4.5]) { const sw = part(0.1, 3.2, 9, '#CFE3D3', { r: 0.01 }); sw.position.set(x, 1.6, 2.7); D.add(sw); }
  windowOn(D, 1.6, 1.7, -1.73, 0.9, 0.75);
  const door = new THREE.Group(); door.position.set(-1.3 - 0.39, 0, -1.8); D.add(door);
  { const dp = part(0.76, 1.72, 0.05, '#8A5A36', { r: 0.015 }); dp.position.set(0.38, 0.86, 0); door.add(dp); const kn = part(0.05, 0.05, 0.06, PAL.gold, { r: 0.02 }); kn.position.set(0.66, 0.9, 0.04); door.add(kn); }
  table(D, 0, 0, 1.5, 0.85, '#E8E2D6', '#8A7A66');
  const tray = part(0.64, 0.025, 0.64, '#C9CDD3', { r: 0.01 }); tray.position.set(OD.x, 0.7925, OD.z); scene.add(tray);
  { const rim = (w, d, x, z) => { const m = part(w, 0.035, d, '#B8BCC4', { r: 0.008 }); m.position.set(OD.x + x, 0.81, OD.z + z); scene.add(m); };
    rim(0.66, 0.02, 0, -0.32); rim(0.66, 0.02, 0, 0.32); rim(0.02, 0.66, -0.32, 0); rim(0.02, 0.66, 0.32, 0); }
  // the counter on the wall
  const counterBoard = part(0.66, 0.42, 0.05, '#2F3B35', { r: 0.02 }); counterBoard.position.set(0.62, 2.02, -1.74); D.add(counterBoard);
  const cntTex = new Map();
  const counterFace = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.34), plastic('#FFFFFF', {}));
  counterFace.position.set(0.62, 2.02, -1.71); D.add(counterFace);
  const counterMat = new THREE.MeshBasicMaterial({ transparent: false }); counterFace.material = counterMat;
  const counterTex = n => { if (!cntTex.has(n)) cntTex.set(n, labelTex([[{ text: String(n), color: Y }]], { w: 512, h: 300, bg: '#2F3B35', border: '#1B2420' })); return cntTex.get(n); };
  // the cake: the remaining block + the piece in flight + yellow outlines of every piece given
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
  // friends: the first ten take turns at the left side of the table; the rest queue out the door
  const SPOT = new THREE.Vector3(OD.x - 0.95, 0, OD.z + 0.02);
  const friends = Array.from({ length: 10 }, (_, i) => { const f = npc(i + 1); scene.add(f); return f; });
  const plateM = plastic('#FAFAF6');
  const plates = friends.map(() => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.02, 24), plateM); p.castShadow = true; scene.add(p); return p; });
  const QUEUE = [];
  { const pts = []; for (let z = -2.15; z > -15; z -= 0.72) pts.push([-1.3 + (QUEUE.length % 2 ? 0.08 : -0.06), z]);
    pts.forEach(([x, z], i) => { const f = npc(40 + i); f.position.set(OD.x + x, 0, OD.z + z); f.rotation.y = 0; scene.add(f); QUEUE.push({ f, i, z }); }); }   // facing up the line, toward the table
  const lens = new THREE.Group(); scene.add(lens);
  { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 10, 32), plastic('#2B2B30')); lens.add(ring);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.08, 32), new THREE.MeshBasicMaterial({ color: '#CFEFFF', transparent: true, opacity: 0.35, depthWrite: false })); lens.add(gl);
    const hd = part(0.03, 0.16, 0.03, '#2B2B30', { r: 0.01 }); hd.position.y = -0.16; lens.add(hd); }
  // labels in the dining room
  const cake1 = L([[{ text: '1 kue', color: INK }]], { w: 0.46, h: 0.22 });
  const FR = ['1/2', '1/4', '1/8', '1/16', '1/32', '1/64', '1/128', '1/256', '1/512', '1/1.024'];
  const frLab = FR.map(s => L([[{ text: s, color: Y }]], { w: s.length > 5 ? 0.62 : 0.42, h: 0.24 }));
  const doubt = [0, 1, 2, 3].map(() => L([[{ text: '0?', color: RED }]], { w: 0.34, h: 0.24 }));
  const sisa = L([[{ text: 'sisa', color: INK }], [{ text: '1/1.048.576', color: Y }]], { w: 0.5, h: 0.24 });

  const cap = document.getElementById('cap'), black = document.getElementById('black');
  const hp = new THREE.Vector3(), hq = new THREE.Vector3();
  const handPos = (fig, side, out) => { fig.userData.arms[side].hand.getWorldPosition(out); return out; };
  const above = (lb, fig, dy = 0.32) => { const p = fig.userData.head.getWorldPosition(hq); lb.position.set(p.x, p.y + dy, p.z); };
  const nCut = t => { let n = 0; for (const tc of T_CUT) if (t >= tc) n++; return n; };

  function renderAt(t) {
    t = Math.max(0, Math.min(DURATION - 1e-4, t));
    const set = t < 5 ? 'T' : t < 8 ? 'H' : t < 13 ? 'P' : 'D';
    setMood(world, set === 'T' ? 'day' : set === 'P' ? 'shop' : 'room');
    scene.background = set === 'T' ? sky : roomBg; if (set !== 'T') roomBg.set(set === 'P' ? '#F6E1C2' : '#F3E6CF');
    const top = t >= TOP_T;
    camera.up.set(0, top ? 0 : 1, top ? -1 : 0);
    setCamera(world, t, CAM, { sway: top ? 0 : 0.012 });
    for (const lb of labels) lb.visible = false;

    // --- host ---
    if (set === 'T') {
      host.position.set(0, 0, 0); host.rotation.y = 0;
      poseBlock(host, t, [{ t: 0, pose: 'hold' }]);
      setFace(host, exprAt([{ t: 0, e: 'neutral' }, { t: 1.6, e: 'smile' }], t), t, 2);
      host.visible = true;
    } else if (set === 'D') {
      host.visible = !top;
      host.position.set(OD.x, 0, OD.z - 0.62); host.rotation.y = 0;
      poseBlock(host, t, [{ t: 0, pose: 'idle' }, { t: 17.3, pose: 'cut' }, { t: 27.2, pose: 'idle' }, { t: 30.6, pose: 'shrug' }, { t: 33.4, pose: 'idle' }],
        { look: [{ t: 0, v: [0, 0] }, { t: 15.5, v: [0, 0] }, { t: 15.8, v: [0.6, 0] }, { t: 17.3, v: [0.3, 0.3] }, { t: 30.5, v: [0.35, 0] }, { t: 33.5, v: [0, 0.32] }] });
      setFace(host, exprAt([{ t: 0, e: 'flat' }, { t: 15.6, e: 'surprise' }, { t: 17.4, e: 'neutral' }, { t: 24, e: 'worried' }, { t: 27, e: 'flat' }, { t: 30.6, e: 'worried' }, { t: 33.5, e: 'flat' }], t), t, 2);
    } else host.visible = false;

    // --- town ---
    if (set === 'T') {
      carry.visible = true; scene.updateMatrixWorld();
      const a = handPos(host, 'L', hp), b = handPos(host, 'R', new THREE.Vector3());
      carry.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.06, (a.z + b.z) / 2 + 0.06);
      signRule.position.set(0, 2.28, -0.25); showLabel(signRule, camera, t, -1);
      above(hostHalf, host, 0.42); hostHalf.position.x += 0.5; showLabel(hostHalf, camera, t, 1.9, 2.5);
      poseBlock(nA, t, [{ t: 0, pose: 'give' }]); poseBlock(nB, t, [{ t: 0, pose: 'idle' }, { t: 3.3, pose: 'takeL' }]);
      setFace(nA, t < 3.4 ? 'neutral' : 'smile', t, 5); setFace(nB, t < 3.6 ? 'neutral' : 'smile', t, 6);
      scene.updateMatrixWorld();
      const ha = handPos(nA, 'R', hp), u = ease.inOut(ramp(t, 3.35, 3.9));
      breadL.visible = breadR.visible = true;
      breadL.position.set(ha.x + 0.02 - 0.04 * ramp(t, 3.3, 3.4), ha.y + 0.06, ha.z);
      const hb = handPos(nB, 'L', new THREE.Vector3());
      breadR.position.set(lerp(ha.x + 0.29, hb.x - 0.02, u), lerp(ha.y + 0.06, hb.y + 0.06, u) + 0.08 * Math.sin(Math.PI * u), lerp(ha.z, hb.z, u));
      above(bHalf, nB, 0.32); showLabel(bHalf, camera, t, 3.7);
    } else { carry.visible = breadL.visible = breadR.visible = false; }

    // --- Ibu ---
    if (set === 'H') {
      poseBlock(ibu, t, [{ t: 0, pose: 'idle' }, { t: 6.6, pose: 'give' }]); poseBlock(adik, t, [{ t: 0, pose: 'idle' }, { t: 7.1, pose: 'cheer' }]);
      setFace(ibu, exprAt([{ t: 0, e: 'smile' }, { t: 6.6, e: 'neutral' }], t), t, 8); setFace(adik, t < 7.0 ? 'neutral' : 'smile', t, 9);
      candies.forEach((c, i) => {
        c.visible = true; const x0 = -0.72 + i * 0.075, give = i >= 5, u = give ? ease.inOut(ramp(t, 6.7 + (i - 5) * 0.06, 7.2 + (i - 5) * 0.06)) : 0;
        const s = spring(t - (5.25 + i * 0.07), 0.5, 15); c.scale.setScalar(Math.max(s, 1e-4)); c.visible = s > 0.002;
        c.position.set(OH.x + x0 + u * 0.8, 0.81 + 0.06 * Math.sin(Math.PI * u), OH.z + 0.28 + u * 0.02);
      });
      scene.updateMatrixWorld();
      above(ibu10, ibu); showLabel(ibu10, camera, t, 5.45, 6.85);
      above(ibu5, ibu); showLabel(ibu5, camera, t, 6.95);
      above(adik5, adik, 0.28); showLabel(adik5, camera, t, 7.15);
    } else candies.forEach(c => (c.visible = false));

    // --- pizza ---
    if (set === 'P') {
      poseBlock(chef, t, [{ t: 0, pose: 'idle' }, { t: 9.9, pose: 'give' }, { t: 11.6, pose: 'hip' }], { nod: [{ t0: 11.7, t1: 12.5 }] });
      poseBlock(buyer, t, [{ t: 0, pose: 'idle' }, { t: 10.4, pose: 'takeL' }], { nod: [{ t0: 11.8, t1: 12.7 }] });
      setFace(chef, t < 11.5 ? 'neutral' : 'smile', t, 11); setFace(buyer, t < 10.5 ? 'neutral' : 'smile', t, 12);
      const u = ease.inOut(ramp(t, 10.0, 10.6)), sep = 0.03 * ramp(t, 9.8, 9.95);
      pzL.visible = pzR.visible = true;
      pzL.position.set(OP.x + 0.1 - sep, 0.97, OP.z);
      pzR.position.set(OP.x + 0.1 + sep + u * 0.62, 0.97 + 0.08 * Math.sin(Math.PI * u), OP.z + u * 0.12);
      scene.updateMatrixWorld();
      above(chef1, chef); showLabel(chef1, camera, t, 8.5, 9.75);
      above(buyerHalf, buyer); showLabel(buyerHalf, camera, t, 10.55);
    } else pzL.visible = pzR.visible = false;

    // --- dining room ---
    const inD = set === 'D';
    [rest, tray, knife, glow, halo, ...pieces, ...outlines, ...friends, ...plates, lens].forEach(o => (o.visible = inD));
    QUEUE.forEach(q => (q.f.visible = inD && (q.i < 12 || t >= 24.0 + (q.i - 12) * 0.12)));
    if (inD) {
      const n = nCut(t);
      // door opens on "teman banyak"
      door.rotation.y = -1.75 * ease.out(ramp(t, 15.55, 16.0));
      counterMat.map = counterTex(Math.min(n, 20)); counterMat.needsUpdate = true;
      // remaining block
      const R = n ? REG[n - 1].rest : { x0: -CAKE.s / 2, x1: CAKE.s / 2, z0: -CAKE.s / 2, z1: CAKE.s / 2 };
      const minS = 0.016, rw = Math.max(R.x1 - R.x0, minS), rd = Math.max(R.z1 - R.z0, minS);
      rest.scale.set(rw, 1, rd); rest.position.set(OD.x + R.x1 - rw / 2, CAKE.y + CAKE.h / 2, OD.z + R.z1 - rd / 2);
      // glowing leftover once it is tiny (lines 11–14)
      const lit = t >= 27.0;
      glow.visible = halo.visible = lit;
      if (lit) {
        const gs = 0.02 + (top ? 0.004 * Math.sin(t * 6) : 0);
        glow.scale.set(gs, CAKE.h * 0.5, gs); glow.position.set(OD.x + CAKE.s / 2 - 0.012, CAKE.y + CAKE.h * 0.25, OD.z + CAKE.s / 2 - 0.012);
        halo.scale.setScalar(top ? 0.075 + 0.012 * Math.sin(t * 6) : 0.045); halo.position.set(glow.position.x, CAKE.y + CAKE.h * 0.5 + 0.004, glow.position.z);
        rest.visible = false;
      }
      // friends at the spot: friend k holds a plate from its cut until the next cut
      friends.forEach((f, i) => {
        const on = t >= (i ? T_CUT[i] - 0.45 : 17.5) && (i === 9 || t < T_CUT[i + 1] - 0.45);
        f.visible = on && !top; plates[i].visible = on && !top;
        if (!on) return;
        f.position.copy(SPOT); f.rotation.y = Math.PI / 2;
        poseBlock(f, t, [{ t: 0, pose: 'hold' }, ...(i === 9 ? [{ t: 28.6, pose: 'lens' }] : [])], { look: [{ t: 0, v: [0, 0.25] }, { t: 28.6, v: [0, 0.05] }] });
        setFace(f, i === 9 ? (t < 28.6 ? 'neutral' : 'squint') : t < T_CUT[i] + 0.3 ? 'neutral' : 'smile', t, 20 + i);
      });
      scene.updateMatrixWorld();
      const cur = friends.findIndex(f => f.visible);
      friends.forEach((f, i) => {
        if (!f.visible) return;
        const a = handPos(f, 'L', hp), b = handPos(f, 'R', new THREE.Vector3());
        plates[i].position.set((a.x + b.x) / 2 + 0.04, (a.y + b.y) / 2 + 0.05, (a.z + b.z) / 2);
        if (i === 9 && t >= 28.6) plates[i].position.set(a.x + 0.06, a.y + 0.05, a.z);
      });
      // pieces: slice at T_CUT[k], fly to the plate of friend k, stay on it while the friend is there
      pieces.forEach((m, k) => {
        const r = REG[k], tc = T_CUT[k], w = Math.max(r.x1 - r.x0, 0.006), d = Math.max(r.z1 - r.z0, 0.006);
        m.scale.set(w, 1, d); m.rotation.x = k === 9 ? Math.PI / 2 * ease.inOut(ramp(t, tc + 0.3, tc + 0.55)) : 0;
        const fi = Math.min(k, 9), onPlate = k < 10 && friends[fi].visible;
        if (t < tc - 0.05 || (!onPlate && t > tc + 0.6) || k >= 10) { m.visible = false; return; }
        const c0 = new THREE.Vector3(OD.x + (r.x0 + r.x1) / 2, CAKE.y + CAKE.h / 2, OD.z + (r.z0 + r.z1) / 2);
        const pl = plates[fi].position, u = ease.inOut(ramp(t, tc + 0.08, tc + 0.55));
        m.visible = true;
        m.position.set(lerp(c0.x, pl.x, u), lerp(c0.y, pl.y + 0.01 + CAKE.h / 2 * m.scale.y, u) + 0.18 * Math.sin(Math.PI * u), lerp(c0.z, pl.z, u));
      });
      outlines.forEach((o, k) => { o.visible = t >= T_CUT[k] + 0.1; });
      // knife: drops along each visible cut line just before the cut
      const kc = T_CUT.findIndex(tc => t >= tc - 0.4 && t < tc + 0.1);
      knife.visible = kc >= 0 && kc < 10;
      if (knife.visible) {
        const r = REG[kc], u = ramp(t, T_CUT[kc] - 0.4, T_CUT[kc]);
        const cx = r.vertical ? r.x1 : (r.x0 + r.x1) / 2, cz = r.vertical ? (r.z0 + r.z1) / 2 : r.z1;
        knife.position.set(OD.x + cx, CAKE.y + CAKE.h + 0.12 - (CAKE.h + 0.1) * ease.inOut(Math.min(1, u * 1.4)), OD.z + cz);
        knife.rotation.set(0, r.vertical ? 0 : Math.PI / 2, 0);
      }
      // lens in friend 10's right hand
      lens.visible = friends[9].visible && t >= 28.6;
      if (lens.visible) { const h = handPos(friends[9], 'R', hp); lens.position.set(h.x + 0.12, h.y + 0.12, h.z); lens.rotation.set(0, Math.PI / 2, 0); }
      // labels
      cake1.position.set(OD.x, 1.2, OD.z + 0.05); showLabel(cake1, camera, t, 13.6, 15.45);
      if (cur >= 0 && cur < 10) { above(frLab[cur], friends[cur], cur === 9 ? 0.36 : 0.27); if (cur < 9) frLab[cur].position.x += 0.3; showLabel(frLab[cur], camera, t, T_CUT[cur] + 0.35, cur === 9 ? 30.5 : Infinity); }
      [QUEUE[0].f, QUEUE[1].f, QUEUE[2].f, friends[9]].forEach((f, i) => { if (!f.visible) return; above(doubt[i], f, 0.26); showLabel(doubt[i], camera, t, 31.0 + i * 0.18, 33.45); });
      sisa.position.set(OD.x + 0.02, 1.0, OD.z + 0.52); showLabel(sisa, camera, t, 36.6);
      // queue faces: curious, then doubtful
      QUEUE.forEach(q => { if (q.f.visible) { poseBlock(q.f, t, [{ t: 0, pose: 'idle' }, { t: 30.6, pose: q.i < 3 ? 'shrug' : 'idle' }]); setFace(q.f, t >= 30.6 && q.i < 4 ? 'skeptic' : 'neutral', t, 60 + q.i); } });
    }

    scene.updateMatrixWorld();
    for (const o of world.noNormal) o.userData.update?.(t);
    // caption: word chunks; digits and fractions in yellow; nothing after the twist line
    const c = CHUNKS.find(c => t >= c.t0 && t < c.t1);
    if (!c) cap.style.opacity = 0;
    else {
      const html = c.text.replace(/(\d[\d./]*)/g, '<b>$1</b>');
      if (cap.innerHTML !== html) cap.innerHTML = html;
      const u = ramp(t, c.t0, c.t0 + 0.09);
      cap.style.opacity = 1; cap.style.transform = `scale(${0.82 + 0.18 * ease.out(u)})`;
    }
    if (t >= 37.7) cap.style.opacity = 0;
    black.style.opacity = t >= END ? 1 : 0;
    world.render(t);
  }
  return renderAt;
}
