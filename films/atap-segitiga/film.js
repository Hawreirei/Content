// Matematika Receh #2: "Kenapa atap segitiga?" — stage 2 (3D stills per shot, storyboard v2).
// Set A gang kampung (origin): old pos ronda with a gable roof (Si Oren sleeps on the ridge), new pos ronda with
// a flat roof (Pak Darto on a ladder), houses, power pole, laundry, chickens; dusk → rain.
// Set B bengkel Pak Darto (x 20): frames of bolted bars on the workbench (square, triangle, braced square).
// Set C ujung gang after the rain (x 40): the new pos now has a gable roof, truss bridge + pylon glow yellow.
import {
  THREE, PAL, MOODS, makeWorld, setMood, setCamera, card, pop, loadFigure, makeFigure, setMouth, poseFigure, POSES,
  box, cyl, ball, mesh, face, toon, textTexture, signpost, ramp, ease, lerp, track, setCaption, fontsReady, dust, mulberry32,
} from './engine.js';
import * as P from './props.js';

export const DURATION = 44.4;
const CH = PAL.chalk, CY = '#F6D262', CR = '#F08A7A', CB = '#9CC3E6';
const OB = 20, OC = 40;

// ---------- story: shots (stage 2 = one still each; times follow the storyboard) ----------
export const SHOTS = [0, 2.2, 4.2, 6.2, 8.8, 12.2, 14.0, 17.0, 22.4, 27.4, 31.4, 35.0, 40.4];
export const STILLS = [0, 3.2, 5.4, 7.6, 11.0, 13.2, 16.0, 19.2, 25.0, 30.0, 34.0, 39.0, 43.0];
const CAPS = [
  { t0: 0.3, t1: 2.2, text: 'Kenapa atap\nharus segitiga?' },
  { t0: 2.2, t1: 4.2, text: 'Datar kan\nlebih simpel!' },
  { t0: 4.4, t1: 6.2, text: 'Hujaaan!' },
  { t0: 6.3, t1: 8.8, text: 'Atap miring: air\nlangsung turun.' },
  { t0: 8.8, t1: 10.5, text: 'Atap datar: jadi\nkolam renang.' },
  { t0: 10.5, t1: 12.2, text: 'Lengkap dengan\nbebeknya.' },
  { t0: 12.3, t1: 14.0, text: 'Lalu… bocor.' },
  { t0: 14.0, t1: 15.4, text: 'Tapi ada\nrahasia kedua.' },
  { t0: 15.4, t1: 17.0, text: 'Kita rakit kotak\ndari 4 batang.' },
  { t0: 17.0, t1: 18.6, text: 'Satu kucing saja…' },
  { t0: 18.6, t1: 19.8, text: 'mlenyot!' },
  { t0: 19.8, t1: 22.4, text: 'Sisinya sama,\nbentuknya berubah.' },
  { t0: 22.4, t1: 24.2, text: 'Sekarang segitiga,\n3 batang.' },
  { t0: 24.2, t1: 25.6, text: 'Ayo… gerak!' },
  { t0: 25.6, t1: 27.4, text: 'Nggak mau gerak.' },
  { t0: 27.4, t1: 29.4, text: 'Kalau 3 sisinya\ntetap,' },
  { t0: 29.4, t1: 31.4, text: 'bentuknya\ncuma ada satu.' },
  { t0: 31.4, t1: 33.2, text: 'Tambah 1\nbatang miring.' },
  { t0: 33.2, t1: 35.0, text: 'Jadi 2 segitiga.\nKaku!' },
  { t0: 35.0, t1: 37.0, text: 'Makanya atap,\njembatan,' },
  { t0: 37.0, t1: 38.6, text: 'menara listrik…' },
  { t0: 38.6, t1: 40.4, text: 'penuh segitiga.' },
  { t0: 40.4, t1: 42.6, text: 'Kalau segi-5,\nbutuh berapa batang?' },
  { t0: 42.6, t1: 44.4, text: 'Jawab di komentar!' },
];

// ---------- moods (outdoor dusk, rain, clear evening) ----------
MOODS.senja = { bg: '#3A3040', fog: ['#5A4A55', 14, 34], hemi: ['#FFD9B0', '#3A3040', 0.75], key: ['#FFD4B4', 2.6, [-5, 5, 4]], fill: ['#7F9BD6', 1.0, [5, 4, -2]],
  grade: { exposure: 1.5, contrast: 1.08, sat: 0.95, shadow: [0.84, 0.95, 1.16], high: [1.0, 1.0, 0.99] } };
MOODS.hujan = { bg: '#2E3440', fog: ['#4A5260', 7, 24], hemi: ['#C9D6E6', '#2A2E36', 0.8], key: ['#D6E2F0', 1.6, [-3, 7, 4]], fill: ['#7F9BD6', 1.1, [5, 4, -2]],
  grade: { exposure: 1.55, contrast: 1.06, sat: 1.12, shadow: [0.85, 0.96, 1.15], high: [1.0, 1.0, 1.02] } };
// bengkel: the Ep1 workshop mood (storehouse with a cooler fill), same room look across the series
MOODS.bengkel = { ...MOODS.storehouse, bg: '#241A16', hemi: ['#F2E4D6', '#2A2426', 0.6], key: ['#FFE6CE', 2.7, [-3, 7, 5]], fill: ['#7393C8', 1.4, [5, 3, -1]],
  grade: { ...MOODS.storehouse.grade, exposure: 1.68, sat: 0.84, shadow: [0.84, 0.96, 1.18], high: [0.99, 1.0, 1.01] } };
MOODS.cerah = { ...MOODS.senja, fog: ['#6A6478', 16, 40], key: ['#FFE0BE', 2.8, [-4, 6, 5]], fill: ['#86A6DA', 1.15, [5, 4, -2]], grade: { ...MOODS.senja.grade, exposure: 1.55, sat: 1.0, shadow: [0.84, 0.96, 1.18], high: [0.97, 1.0, 1.04] } };

// extra poses: [forward, out, elbow] per arm (L = screen right when facing camera), head [yaw, pitch]
Object.assign(POSES, {
  thumb: { L: [-1.7, 0.35, 1.3], R: [0.05, 0.14, 0.2], head: [0.1, -0.05] },
  hammer: { L: [-2.5, 0.3, 1.1], R: [-0.7, 0.25, 0.9], head: [0, -0.15] },
  run: { L: [0.7, 0.2, 0.9], R: [-0.8, 0.2, 0.9], head: [0, 0.05] },
  carry: { L: [-0.35, 2.3, 1.5], R: [-0.35, 2.3, 1.5], head: [0, -0.1] },
  bucket: { L: [-1.0, 0.3, 0.9], R: [-1.0, 0.3, 0.9], head: [0, -0.12] },
  facepalm: { L: [0.05, 0.14, 0.2], R: [-1.7, 0.15, 2.3], head: [0, 0.15] },
  push: { L: [-1.45, 0.25, 0.15], R: [-1.45, 0.25, 0.15], head: [0, 0.2] },
  umbrella: { L: [-1.0, 0.3, 1.7], R: [0.05, 0.14, 0.2], head: [0, -0.05] },
  scratch: { L: [0.05, 0.14, 0.2], R: [-2.6, 0.45, 2.1], head: [-0.15, 0.05] },
  hold: { L: [-1.2, 0.3, 1.3], R: [0.05, 0.14, 0.2], head: [0.15, 0] },
});

// ---------- helpers ----------
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
function skyPlane(stops, { rainbow = false, seed = 3 } = {}) {
  const tx = canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const rnd = mulberry32(seed);
    for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(255,240,230,0.08)'; g.beginPath(); g.ellipse(rnd() * w, h * (0.15 + rnd() * 0.45), 60 + rnd() * 90, 12 + rnd() * 14, 0, 0, 7); g.fill(); }
    if (rainbow) ['#E0675A', '#F2B632', '#8CC084', '#6FA3D6'].forEach((c, i) => { g.strokeStyle = c; g.globalAlpha = 0.38; g.lineWidth = 9; g.beginPath(); g.arc(w * 0.55, h * 0.95, w * 0.62 - i * 9, Math.PI, 2 * Math.PI); g.stroke(); });
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(46, 16), new THREE.MeshBasicMaterial({ map: tx, fog: false }));
  m.position.set(0, 6.5, -10); return m;
}
// a bar between two points in the xy plane of its parent (wood, ink edges), bolts at the ends
const barGeo = new THREE.BoxGeometry(1, 0.055, 0.045);
function makeBar(color = '#C49A66') { const m = new THREE.Mesh(barGeo, toon(color, { surf: 'wood' })); m.castShadow = true; m.receiveShadow = true; return m; }
function setBar(m, a, b) { m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); m.scale.x = Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.05; }
function bolt() { const b = ball(0.028, PAL.gold, { surf: '' }, 12); b.scale.z = 0.8; return b; }
function frameGroup(n, color) {
  const g = new THREE.Group(), bars = [], bolts = [];
  for (let i = 0; i < n; i++) { const b = makeBar(color); g.add(b); bars.push(b); const k = bolt(); g.add(k); bolts.push(k); }
  g.userData.set = pts => { pts.forEach((p, i) => { setBar(bars[i], p, pts[(i + 1) % pts.length]); bolts[i].position.set(p[0], p[1], 0.03); }); };
  g.userData.bars = bars; return g;
}
const squarePts = (s, th) => [[-s / 2, 0], [s / 2, 0], [s / 2 + s * Math.cos(th), s * Math.sin(th)], [-s / 2 + s * Math.cos(th), s * Math.sin(th)]];

// gable roof: triangular prism facing ±z (the triangle reads from the camera), with tile ridges on both slopes
function gableRoof(w, h, d, color = '#B5523F') {
  const g = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2);
  g.add(mesh(geo, color, { surf: 'grain' }));
  const L = Math.hypot(w / 2, h), a = Math.atan2(h, w / 2);
  for (const sx of [-1, 1]) for (let i = 1; i < 5; i++) {
    const u = i / 5, r = box(0.025, 0.03, d + 0.01, '#8E3B2C', { surf: '' });
    r.position.set(sx * (w / 2) * (1 - u) + sx * 0.012, h * u + 0.012, 0); r.rotation.z = -sx * a; g.add(r);
  }
  const ridge = box(0.06, 0.06, d + 0.04, '#8E3B2C', { surf: '' }); ridge.position.y = h; ridge.rotation.z = Math.PI / 4; g.add(ridge);
  g.userData.L = L; return g;
}
// pos ronda: 4 posts, a bale (sitting platform), kentongan, gable or flat roof
function posRonda({ w = 1.4, d = 1.1, h = 2.0, roof = 'gable' } = {}) {
  const g = new THREE.Group();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = box(0.08, h, 0.08, '#6A4A30', { surf: 'wood' }); p.position.set(sx * (w / 2 - 0.05), h / 2, sz * (d / 2 - 0.05)); g.add(p); }
  const bale = box(w - 0.12, 0.06, d - 0.12, '#9C7048', { surf: 'wood' }); bale.position.y = 0.45; g.add(bale);
  for (let i = 0; i < 6; i++) { const s = box(0.012, 0.062, d - 0.12, '#6E4B30', { surf: '' }); s.position.set(-w / 2 + 0.12 + i * (w - 0.24) / 5, 0.452, 0); g.add(s); }
  const rail = box(w - 0.1, 0.05, 0.05, '#6A4A30', { surf: 'wood' }); rail.position.set(0, 0.9, -d / 2 + 0.05); g.add(rail);
  const ken = cyl(0.055, 0.055, 0.38, '#B07A45', { surf: 'wood' }, 12); ken.position.set(w / 2 - 0.05, 1.45, d / 2 + 0.02); g.add(ken);
  const slot = box(0.02, 0.24, 0.02, '#3A2A1C', { surf: '' }); slot.position.set(w / 2 - 0.05, 1.45, d / 2 + 0.075); g.add(slot);
  let pool = null;
  if (roof === 'gable') { const r = gableRoof(w + 0.4, 0.68, d + 0.35); r.position.y = h; g.add(r); }
  else {
    const slab = box(w + 0.3, 0.08, d + 0.3, '#A89A86', { surf: 'plaster' }); slab.position.y = h + 0.04; g.add(slab);
    for (const [x, z, sw, sd] of [[0, (d + 0.3) / 2, w + 0.3, 0.05], [0, -(d + 0.3) / 2, w + 0.3, 0.05], [(w + 0.3) / 2, 0, 0.05, d + 0.3], [-(w + 0.3) / 2, 0, 0.05, d + 0.3]]) {
      const lip = box(sw, 0.1, sd, '#9A8C78', { surf: 'plaster' }); lip.position.set(x, h + 0.13, z); g.add(lip);
    }
    pool = box(w + 0.2, 1, d + 0.2, '#5E8FC0', { surf: '' }); pool.position.y = h + 0.08; pool.scale.y = 0.001; g.add(pool);
  }
  g.userData = { pool, w, d, h }; return g;
}
function houseFront({ w = 2.2, h = 2.3, wall = '#C9B08A', lit = true, seed = 1 } = {}) {
  const g = new THREE.Group();
  const b = box(w, h, 1.2, wall, { surf: 'plaster' }); b.position.y = h / 2; g.add(b);
  const r = gableRoof(w + 0.35, 0.9, 1.5, '#8E3F30'); r.position.y = h; g.add(r);
  const door = box(0.5, 1.0, 0.04, '#5E3E28', { surf: 'wood' }); door.position.set(w * 0.18, 0.5, 0.61); g.add(door);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.42), new THREE.MeshBasicMaterial({ color: lit ? '#F6D262' : '#3A3F4A' })); win.position.set(-w * 0.22, 1.35, 0.615); g.add(win);
  for (const [x, y, sw, sh] of [[0, 0.24, 0.6, 0.05], [0, -0.24, 0.6, 0.05], [-0.28, 0, 0.05, 0.5], [0.28, 0, 0.05, 0.5]]) { const f = box(sw, sh, 0.05, '#E8DEC8', { surf: 'wood' }); f.position.set(-w * 0.22 + x, 1.35 + y, 0.62); g.add(f); }
  g.userData.win = win; return g;
}
function powerPole(h = 4.2) {
  const g = new THREE.Group();
  const p = cyl(0.07, 0.09, h, '#6E6660', { surf: 'plaster' }, 12); p.position.y = h / 2; g.add(p);
  const arm = box(1.2, 0.08, 0.08, '#5A5048', { surf: '' }); arm.position.y = h - 0.3; g.add(arm);
  for (const x of [-0.5, 0, 0.5]) { const w = cyl(0.008, 0.008, 14, '#1E1A17', { shadow: false, surf: '' }, 5); w.rotation.z = Math.PI / 2; w.position.set(0, h - 0.24, x * 0.2); g.add(w); }
  const birds = [];
  for (let i = 0; i < 4; i++) {
    const bd = new THREE.Group(); const body = ball(0.05, '#2A2622', { surf: '' }, 10); body.scale.set(1.3, 1, 1); bd.add(body);
    const hd = ball(0.03, '#2A2622', { surf: '' }, 8); hd.position.set(0.05, 0.04, 0); bd.add(hd);
    bd.position.set(-1.4 + i * 0.32 + (i > 1 ? 1.2 : 0), h - 0.18, 0); g.add(bd); birds.push(bd);
  }
  g.userData.birds = birds; return g;
}
function laundry(x0, x1, y) {
  const g = new THREE.Group(), cloth = [];
  for (const x of [x0, x1]) { const p = cyl(0.025, 0.03, y + 0.1, '#B8A070', { surf: 'wood' }, 8); p.position.set(x, (y + 0.1) / 2, 0); g.add(p); }
  const line = cyl(0.006, 0.006, x1 - x0, '#DDD', { shadow: false, surf: '' }, 5); line.rotation.z = Math.PI / 2; line.position.set((x0 + x1) / 2, y, 0); g.add(line);
  ['#C8463A', '#2D5F8A', '#F2C94C', '#E9E4DA', '#5E9A5A'].forEach((c, i) => {
    const pv = new THREE.Group(); pv.position.set(x0 + 0.2 + i * (x1 - x0 - 0.4) / 4, y, 0); g.add(pv);
    const cl = box(0.24, 0.32, 0.012, c, { surf: 'grain' }); cl.position.y = -0.17; pv.add(cl); cloth.push(pv);
  });
  g.userData.cloth = cloth; return g;
}
function ladder(h = 2.1) {
  const g = new THREE.Group();
  for (const x of [-0.17, 0.17]) { const r = box(0.045, h, 0.045, '#B07A45', { surf: 'wood' }); r.position.set(x, h / 2, 0); g.add(r); }
  for (let i = 1; i < 7; i++) { const r = box(0.34, 0.03, 0.03, '#B07A45', { surf: 'wood' }); r.position.set(0, i * h / 7, 0); g.add(r); }
  return g;
}
// Si Oren: three poses (sit, sleep, leap) built from balls; toggle with setCat
function makeCat() {
  const k = '#E8913A', K = { surf: 'grain' }, root = new THREE.Group(), v = {};
  const head = (g, x, y, z) => {
    const h = ball(0.1, k, K, 18); h.position.set(x, y, z); g.add(h);
    for (const sx of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(0.035, 0.07, 8), k, K); e.position.set(x + sx * 0.055, y + 0.09, z); e.rotation.z = -sx * 0.25; g.add(e);
      const eye = ball(0.014, '#1A1210', { surf: '' }, 8); eye.position.set(x + sx * 0.035, y + 0.015, z + 0.09); g.add(eye); }
    const n = ball(0.012, '#C8463A', { surf: '' }, 6); n.position.set(x, y - 0.02, z + 0.1); g.add(n);
    for (let i = 0; i < 3; i++) { const s = box(0.012, 0.05, 0.01, '#B86420', { surf: '' }); s.position.set(x + (i - 1) * 0.03, y + 0.07, z + 0.07); s.rotation.x = -0.6; g.add(s); }
    return h;
  };
  const tail = (g, pts) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); g.add(mesh(new THREE.TubeGeometry(c, 16, 0.022, 6), k, K)); };
  // sit
  v.sit = new THREE.Group(); { const g = v.sit; const b = ball(0.12, k, K, 18); b.scale.set(1, 1.3, 1.1); b.position.y = 0.15; g.add(b); head(g, 0, 0.36, 0.03);
    for (const sx of [-1, 1]) { const l = cyl(0.025, 0.025, 0.12, k, K, 8); l.position.set(sx * 0.05, 0.06, 0.09); g.add(l); }
    tail(g, [[0, 0.04, -0.1], [0.12, 0.03, -0.05], [0.17, 0.1, 0.05], [0.15, 0.2, 0.08]]); }
  // sleep: curled loaf
  v.sleep = new THREE.Group(); { const g = v.sleep; const b = ball(0.13, k, K, 18); b.scale.set(1.6, 0.75, 1); b.position.y = 0.09; g.add(b); const h = head(g, 0.17, 0.12, 0.02); h.scale.y = 0.9;
    tail(g, [[-0.2, 0.05, 0], [-0.18, 0.04, 0.12], [0, 0.03, 0.15], [0.1, 0.03, 0.14]]); }
  // leap: stretched, legs out
  v.leap = new THREE.Group(); { const g = v.leap; const b = ball(0.12, k, K, 18); b.scale.set(1.9, 0.75, 0.95); g.add(b); head(g, 0.25, 0.08, 0.0);
    for (const [x, a] of [[0.15, -0.9], [-0.15, 0.9]]) for (const z of [-0.05, 0.05]) { const l = cyl(0.022, 0.022, 0.16, k, K, 8); l.position.set(x + Math.sign(x) * 0.06, -0.06, z); l.rotation.z = a; g.add(l); }
    tail(g, [[-0.2, 0, 0], [-0.32, 0.06, 0], [-0.4, 0.16, 0]]); g.rotation.z = 0.25; }
  for (const g of Object.values(v)) root.add(g);
  root.userData.v = v; return root;
}
function setCat(cat, pose) { for (const [k, g] of Object.entries(cat.userData.v)) g.visible = k === pose; }
function makeDuck(kid = false) {
  const c = kid ? '#F6D262' : '#F4F1E6', g = new THREE.Group(), s = kid ? 0.55 : 1;
  const b = ball(0.1, c, { surf: 'grain' }, 16); b.scale.set(1.5, 0.9, 1); b.position.y = 0.08; g.add(b);
  const h = ball(0.06, c, { surf: 'grain' }, 14); h.position.set(0.12, 0.2, 0); g.add(h);
  const bk = mesh(new THREE.ConeGeometry(0.025, 0.07, 8), '#E39B2D'); bk.rotation.z = -Math.PI / 2; bk.position.set(0.19, 0.19, 0); g.add(bk);
  for (const z of [-0.03, 0.03]) { const e = ball(0.01, '#1A1210', { surf: '' }, 6); e.position.set(0.15, 0.22, z * 1.4); g.add(e); }
  const tl = mesh(new THREE.ConeGeometry(0.04, 0.08, 8), c); tl.rotation.z = Math.PI / 2 + 0.6; tl.position.set(-0.15, 0.12, 0); g.add(tl);
  g.scale.setScalar(s); return g;
}
function makeChicken() {
  const g = new THREE.Group(), c = '#C9A27A';
  const b = ball(0.1, c, { surf: 'grain' }, 14); b.scale.set(1.3, 1, 0.9); b.position.y = 0.16; g.add(b);
  const h = ball(0.055, c, { surf: 'grain' }, 12); h.position.set(0.1, 0.3, 0); g.add(h);
  const cm = box(0.05, 0.04, 0.012, '#C8463A', { surf: '' }); cm.position.set(0.1, 0.36, 0); g.add(cm);
  const bk = mesh(new THREE.ConeGeometry(0.018, 0.05, 6), '#E39B2D'); bk.rotation.z = -Math.PI / 2; bk.position.set(0.17, 0.3, 0); g.add(bk);
  for (const z of [-0.04, 0.04]) { const l = cyl(0.008, 0.008, 0.1, '#E39B2D', {}, 5); l.position.set(0, 0.05, z); g.add(l); }
  const tl = box(0.08, 0.1, 0.02, '#8E5A3A', { surf: '' }); tl.position.set(-0.13, 0.24, 0); tl.rotation.z = 0.5; g.add(tl);
  return g;
}
// rain: short streaks in a box, deterministic from t; not in the line pass
function makeRain(world, centre, size, n = 900, seed = 4) {
  const rnd = mulberry32(seed), base = [], pos = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) base.push([(rnd() - .5) * size[0], rnd(), (rnd() - .5) * size[2], 0.7 + rnd() * 0.6]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#D6E4F2', transparent: true, opacity: 0.55, depthWrite: false }));
  m.position.copy(centre); m.frustumCulled = false; world.scene.add(m); world.noNormal.push(m);
  m.userData.update = t => {
    for (let i = 0; i < n; i++) {
      const [x, y0, z, sp] = base[i], y = size[1] * (1 - ((y0 + t * 1.6 * sp) % 1));
      pos.set([x, y, z, x - 0.02, y - 0.16, z], i * 6);
    }
    geo.attributes.position.needsUpdate = true;
  };
  return m;
}
// a falling sheet of drops from a line (roof eave): vertical streaks between y0 and y1
function makeCurtain(world, a, b, y0, n = 160, seed = 6) {
  const rnd = mulberry32(seed), base = [], pos = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) base.push([rnd(), rnd(), rnd() * 0.5 + 0.75]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#BFD6EE', transparent: true, opacity: 0.7, depthWrite: false }));
  m.frustumCulled = false; world.scene.add(m); world.noNormal.push(m);
  m.userData.update = t => {
    for (let i = 0; i < n; i++) {
      const [u, ph, sp] = base[i], x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u), y = y0 * (1 - ((ph + t * 1.8 * sp) % 1));
      pos.set([x, y, z, x, Math.min(y0, y + 0.22), z], i * 6);
    }
    geo.attributes.position.needsUpdate = true;
  };
  return m;
}

// ---------- sets ----------
function gang(scene) {
  const g = new THREE.Group(); scene.add(g);
  g.add(P.floor(18, 16, P.brickTex([14, 12], { base: '#7D6E60', mortar: '#463C34', seed: 21 })));
  const skyA = skyPlane([[0, '#4E5F92'], [0.55, '#C98A7A'], [1, '#F0A868']]); g.add(skyA);
  const skyR = skyPlane([[0, '#2F4262'], [1, '#61748E']], { seed: 8 }); g.add(skyR);
  const houses = [[-2.6, '#C9B08A', 1], [0.1, '#B9A07E', 2], [2.7, '#D2B894', 3]].map(([x, wall, seed]) => { const hf = houseFront({ wall, seed }); hf.position.set(x, 0, -4.2); g.add(hf); return hf; });
  const lama = posRonda({ roof: 'gable' }); lama.position.set(-1.3, 0, -0.5); g.add(lama);
  const baru = posRonda({ roof: 'flat' }); baru.position.set(1.4, 0, -1.7); g.add(baru);
  const lad = ladder(2.15); lad.position.set(0.95, 0, -0.62); lad.rotation.x = -0.2; g.add(lad);
  const pole = powerPole(); pole.position.set(-0.3, 0, -2.9); g.add(pole);
  const jem = laundry(-0.9, 0.7, 1.95); jem.position.z = -2.5; g.add(jem);
  const rt = signpost([{ text: 'Atap harus segitiga', color: CH }, { text: '?', color: CR }], { bw: 0.92, bh: 0.4, post: 1.52, slate: true, texW: 640 });
  rt.position.set(0.46, 0, 0.55); rt.rotation.y = -0.12; g.add(rt);
  const hens = [[-0.45, 0.95, 0.4], [-0.75, 1.25, -0.7], [2.2, -0.2, 2.6]].map(([x, z, ry]) => { const c = makeChicken(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); return c; });
  const warungSmoke = []; for (let i = 0; i < 5; i++) { const s = ball(0.12, '#BDB4AA', { surf: '', shadow: false }, 10); s.position.set(2.5 + i * 0.05, 2.6 + i * 0.25, -3.5); g.add(s); warungSmoke.push(s); }
  const bucket = new THREE.Group(); { const b = cyl(0.25, 0.18, 0.32, '#B9C4CC', { surf: '' }, 20); bucket.add(b); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.018, 6, 24), toon('#6E7A84', { surf: '' })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.16; bucket.add(rim); const w = cyl(0.23, 0.23, 0.02, '#5E8FC0', { surf: '' }, 20); w.position.y = 0.13; bucket.add(w); } scene.add(bucket);
  const drops = []; for (let i = 0; i < 3; i++) { const d = ball(0.028, '#8FBCE8', { surf: '' }, 8); d.scale.y = 1.6; scene.add(d); drops.push(d); }
  const ducks = [makeDuck(), makeDuck(true), makeDuck(true), makeDuck(true)]; ducks.forEach(d => scene.add(d));
  return { skyA, skyR, houses, lama, baru, lad, pole, jem, rt, hens, warungSmoke, bucket, drops, ducks };
}
function bengkel(scene) {
  const g = new THREE.Group(); g.position.x = OB; scene.add(g);
  const back = -1.3;
  g.add(P.floor(9, 9, P.plankTex([7, 7], { base: '#4F3D32', seed: 8 })));
  const w = P.wall(9, 4.2, { map: P.brickTex([9, 4.2 / 0.72], { base: '#5C4A4E' }) }); w.position.z = back; g.add(w);
  const bm = P.beam(9); bm.position.set(0, 2.9, back + 0.3); g.add(bm);
  const bl = P.bulb({ y: 2.35, top: 2.85 }); bl.position.set(0.1, 0, back + 0.9); g.add(bl);
  const win = P.windowFrame({ w: 0.6, h: 0.75, y: 1.75, sky: '#8C99AA' }); win.position.set(-1.25, 0, back); g.add(win);
  for (let i = 0; i < 9; i++) { const s = box(0.006, 0.16, 0.004, '#DDE8F4', { surf: '', shadow: false }); s.position.set(-1.5 + (i * 0.061) % 0.5, 1.5 + (i * 0.37) % 0.5, back + 0.012); s.rotation.z = 0.12; g.add(s); }
  const peg = box(0.9, 0.6, 0.03, '#8A6A4A', { surf: 'wood' }); peg.position.set(1.05, 1.75, back + 0.02); g.add(peg);
  [[0.75, 0.2, '#B9B4AA'], [0.95, 0.28, '#C8463A'], [1.15, 0.22, '#B9B4AA'], [1.32, 0.3, '#2D5F8A']].forEach(([x, h, c]) => { const t = box(0.04, h, 0.03, c, { surf: '' }); t.position.set(x, 1.78, back + 0.05); g.add(t); });
  const sh = P.shelf(0.7, 0.9, 2, 7); sh.position.set(1.55, 0.95, back + 0.15); g.add(sh);
  const tb = P.table(2.2, 0.8, 0.82); tb.position.set(0, 0, 0); g.add(tb);
  for (let i = 0; i < 14; i++) { const s = box(0.03, 0.006, 0.02, '#D9B88A', { surf: '', shadow: false }); s.position.set(-0.9 + (i * 0.37) % 1.8, 0.823, -0.3 + (i * 0.23) % 0.6); s.rotation.y = i; g.add(s); }
  const spare = [0, 1, 2].map(i => { const b = makeBar(); setBar(b, [0, 0], [0.62, 0]); b.position.set(-0.75, 0.85 + i * 0.05, 0.22 - i * 0.02); b.rotation.set(Math.PI / 2, 0, 0.2 * i); g.add(b); return b; });
  const sq = frameGroup(4); sq.position.set(OB + 0.05, 0.85, 0.05); scene.add(sq);
  const tri = frameGroup(3); tri.position.set(OB + 0.05, 0.85, 0.05); scene.add(tri);
  const triY = frameGroup(3, PAL.yellow); triY.position.copy(tri.position); scene.add(triY);
  const brace = makeBar('#5A8CC8'); brace.position.z = 0.03; sq.add(brace);
  const chalk = (segs, x, y, w, h, seed) => { const m = P.chalkText(segs, { w, h, texW: 512, seed }); m.position.set(x, y, back + 0.005); g.add(m); return m; };
  const cRed1 = chalk([{ text: '4 sisi =', color: CR }], -0.15, 2.12, 0.7, 0.18, 81), cRed2 = chalk([{ text: 'banyak bentuk', color: CR }], -0.15, 1.92, 1.0, 0.18, 82);
  const cBlue = chalk([{ text: '3 sisi = 1 bentuk', color: CB }], 0.0, 2.2, 1.3, 0.2, 83);
  const cY = chalk([{ text: '2 segitiga', color: CY }], 0.42, 2.3, 0.85, 0.2, 84);
  const abc = ['a', 'b', 'c'].map((s, i) => { const m = P.chalkText([{ text: s, color: CY }], { w: 0.14, h: 0.16, texW: 128, seed: 90 + i }); scene.add(m); return m; });
  const towel = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 8, 20, Math.PI * 1.3), toon('#ECE6DA', { surf: 'grain' })); scene.add(towel);
  return { sq, tri, triY, brace, cRed1, cRed2, cBlue, cY, abc, towel };
}
function ujung(scene) {
  const g = new THREE.Group(); g.position.x = OC; scene.add(g);
  g.add(P.floor(18, 16, P.brickTex([14, 12], { base: '#85766A', mortar: '#4A4038', seed: 22 })));
  const sky = skyPlane([[0, '#5A84D4'], [0.55, '#9FB8DC'], [1, '#E0D0B4']], { seed: 5 }); sky.position.z = -12; g.add(sky);
  // after-rain rainbow: four half-rings in front of the sky
  const rb = [];
  ['#E0675A', '#F2B632', '#8CC084', '#6FA3D6'].forEach((c, k) => {
    const r = new THREE.Mesh(new THREE.RingGeometry(5.2 - k * 0.32 - 0.3, 5.2 - k * 0.32, 72, 1, 0, Math.PI),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.5, fog: false, depthWrite: false }));
    r.position.set(1.6, 1.2, -11.5); g.add(r); rb.push(r); });
  const bank = box(18, 0.4, 3, '#4E6A5A', { surf: 'grain' }); bank.position.set(0, 0.2, -6.5); g.add(bank);
  const water = box(18, 0.05, 2, '#5E7FA0', { surf: '' }); water.position.set(0, 0.03, -4.4); g.add(water);
  const wall = box(9, 0.55, 0.22, '#A08A74', { surf: 'plaster' }); wall.position.set(0, 0.275, -2.4); g.add(wall);
  // truss footbridge across the river, and a pylon behind it
  const steel = '#5E6670', bars = [];
  const add = (a, b, z) => { const m = makeBar(steel); setBar(m, a, b); m.position.z = z; m.scale.y = m.scale.z = 1.3; g.add(m); bars.push(m); };
  const bx0 = -3, bw = 6, by = 0.75, bh = 0.6, nb = 8;
  for (const z of [-4.1, -4.7]) {
    add([bx0, by], [bx0 + bw, by], z); add([bx0, by + bh], [bx0 + bw, by + bh], z);
    for (let i = 0; i < nb; i++) { const x = bx0 + i * bw / nb; add([x, by], [x + bw / nb / 2, by + bh], z); add([x + bw / nb / 2, by + bh], [x + bw / nb, by], z); }
  }
  const deck = box(bw, 0.05, 0.7, '#6A5A4E', { surf: 'wood' }); deck.position.set(bx0 + bw / 2, by, -4.4); g.add(deck);
  const tower = new THREE.Group(); tower.position.set(2.4, 0.4, -8); g.add(tower);
  const tbars = [];
  const tadd = (a, b) => { const m = makeBar(steel); setBar(m, a, b); m.scale.y = m.scale.z = 1.6; tower.add(m); tbars.push(m); };
  const TH = 4.2, TW = 0.9;
  for (let i = 0; i < 5; i++) { const y0 = i * TH / 5, y1 = (i + 1) * TH / 5, w0 = TW * (1 - y0 / TH * 0.8), w1 = TW * (1 - y1 / TH * 0.8);
    tadd([-w0, y0], [-w1, y1]); tadd([w0, y0], [w1, y1]); tadd([-w0, y0], [w1, y1]); tadd([w0, y0], [-w1, y1]); tadd([-w1, y1], [w1, y1]); }
  tadd([-1.2, TH * 0.78], [1.2, TH * 0.78]);
  const baru = posRonda({ roof: 'gable' }); baru.position.set(1.5, 0, -1.2); g.add(baru);
  const jem = laundry(-2.4, -1.0, 1.95); jem.position.z = -1.9; g.add(jem);
  const ducks = [makeDuck(), makeDuck(true), makeDuck(true), makeDuck(true)]; ducks.forEach((d, i) => { d.position.set(-1.25 + i * 0.22, 0, 0.75 + i * 0.05); d.rotation.y = 0.3; g.add(d); });
  const penta = frameGroup(5); scene.add(penta);
  penta.userData.set([0, 1, 2, 3, 4].map(i => [0.24 * Math.cos(Math.PI / 2 + i * 2 * Math.PI / 5), 0.24 * Math.sin(Math.PI / 2 + i * 2 * Math.PI / 5)]));
  const q = card([{ text: '?', color: PAL.red }]); q.position.set(OC + 0.95, 0.55, -2.28); scene.add(q);
  return { glow: [...bars, ...tbars], penta, q, jem, rb };
}

export async function build(canvas) {
  await fontsReady();
  const world = makeWorld(canvas, { mood: 'senja' }), { scene } = world;
  const A = gang(scene), B = bengkel(scene), C = ujung(scene); world.noNormal.push(...C.rb);
  dust(world, new THREE.Vector3(OB, 0, 0), { n: 260, size: [3.4, 2.8, 3], seed: 7 });
  const rain = makeRain(world, new THREE.Vector3(0, 0, -0.5), [7, 4.2, 6]);
  const curtL = makeCurtain(world, [-2.15, -1.25], [-2.15, 0.25], 2.0), curtR = makeCurtain(world, [-0.45, -1.25], [-0.45, 0.25], 2.0, 160, 9);

  const host = await loadFigure('./assets/host.glb'); scene.add(host);
  const darto = makeFigure({ jacket: '#D9762E', trousers: '#3D5A80', skin: '#C98E68', glasses: false, sarong: false, beskap: false, hat: 'peci' }); scene.add(darto);
  const nisa = makeFigure({ jacket: '#F2C94C', trousers: '#E2B596', glasses: false, sarong: false, beskap: false, scale: 0.68 }); scene.add(nisa);
  { const skirt = cyl(0.25, 0.31, 0.26, '#C8463A', { surf: 'grain' }, 24); skirt.position.y = 0.66; nisa.userData.body.add(skirt);
    for (const sx of [-1, 1]) { const p = ball(0.07, PAL.hair, { surf: 'grain' }, 12); p.position.set(sx * 0.27, 0.44, -0.02); nisa.userData.neck.add(p); } }
  const cat = makeCat(); scene.add(cat);
  // props held in hands
  const hammer = new THREE.Group(); { const h = box(0.03, 0.3, 0.03, '#8A6A4A', { surf: 'wood' }); hammer.add(h); const hd = box(0.13, 0.05, 0.05, '#6E6E72', { surf: '' }); hd.position.y = 0.15; hammer.add(hd); } scene.add(hammer);
  const umb = new THREE.Group(); { const s = cyl(0.01, 0.01, 0.75, '#3A2A20', {}, 6); s.position.y = 0.37; umb.add(s);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.22, 16, 1, true), toon('#C8463A', { side: THREE.DoubleSide, surf: 'grain' })); c.position.y = 0.8; c.castShadow = true; umb.add(c); } scene.add(umb);
  const heldBar = makeBar(); setBar(heldBar, [-0.31, 0], [0.31, 0]); scene.add(heldBar);
  const hp = new THREE.Vector3(), np = new THREE.Vector3();
  const cap = document.getElementById('cap');

  // per shot: camera (start → end), set, rain, and where everyone is
  const SH = [
    { set: 'A', cam: [[-0.22, 1.55, 5.4], [-0.15, 1.6, -0.8], [-0.17, 1.55, 5.0]], fov: 44 },
    { set: 'A', cam: [[1.9, 1.55, 2.7], [0.95, 1.8, -1.1], [1.85, 1.57, 2.5]] },
    { set: 'A', rain: true, cam: [[0.1, 1.35, 4.8], [0.1, 1.75, -1.2], [0.1, 1.4, 4.6]], fov: 44 },
    { set: 'A', rain: true, cam: [[-1.3, 1.5, 4.6], [-1.3, 1.45, -0.5], [-1.3, 1.5, 4.3]], fov: 44 },
    { set: 'A', rain: true, cam: [[1.4, 2.7, 2.3], [1.4, 1.75, -1.7], [1.35, 2.65, 2.1]] },
    { set: 'A', rain: true, cam: [[1.15, 1.6, 1.75], [1.35, 1.45, -1.5], [1.15, 1.58, 1.6]] },
    { set: 'B', cam: [[OB, 1.5, 4.4], [OB, 1.25, -0.4], [OB + 0.05, 1.48, 4.2]], fov: 44 },
    { set: 'B', cam: [[OB - 0.15, 1.45, 3.0], [OB - 0.15, 1.3, -0.2], [OB - 0.15, 1.43, 2.8]] },
    { set: 'B', cam: [[OB + 0.05, 1.45, 3.2], [OB + 0.05, 1.25, -0.3], [OB + 0.05, 1.42, 3.0]] },
    { set: 'B', cam: [[OB - 0.1, 1.4, 2.9], [OB - 0.05, 1.3, -0.3], [OB - 0.1, 1.38, 2.75]] },
    { set: 'B', cam: [[OB + 0.05, 1.6, 3.3], [OB + 0.05, 1.45, -0.3], [OB + 0.05, 1.57, 3.1]] },
    { set: 'C', cam: [[OC, 1.3, 5.8], [OC + 0.2, 1.75, -2.5], [OC, 1.35, 5.6]], fov: 44 },
    { set: 'C', cam: [[OC + 0.1, 1.45, 3.7], [OC + 0.1, 1.35, -0.6], [OC + 0.1, 1.45, 3.4]] },
  ];
  const CAM = [];
  SH.forEach((s, i) => { const t0 = SHOTS[i], t1 = SHOTS[i + 1] ?? DURATION; const [p0, look, p1] = s.cam;
    CAM.push({ t: t0, pos: p0, look, fov: s.fov ?? 42, cut: i > 0 }, { t: t1 - 0.01, pos: p1, look, fov: s.fov ?? 42 }); });

  const put = (fig, x, z, ry, y = 0) => { fig.visible = true; fig.position.set(x, y, z); fig.rotation.set(0, ry, 0); };

  function renderAt(t) {
    t = Math.max(0, Math.min(DURATION - 1e-4, t));
    let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1]) i++;
    const s = SH[i], lt = t - SHOTS[i];
    const mood = s.set === 'A' ? (s.rain ? 'hujan' : 'senja') : s.set === 'B' ? 'bengkel' : 'cerah';
    setMood(world, mood);
    // lightning in shot 3
    world.comp.uniforms.exposure.value = MOODS[mood].grade.exposure * (i === 2 ? 1 + 0.9 * Math.max(0, 1 - Math.abs(lt - 0.25) / 0.12) : 1);
    setCamera(world, t, CAM);

    // ----- set A state
    A.skyA.visible = !s.rain; A.skyR.visible = !!s.rain;
    rain.material.visible = !!s.rain && s.set === 'A'; curtL.material.visible = curtR.material.visible = i === 3 || i === 2;
    A.houses.forEach((h, k) => { h.userData.win.material.color.set(s.rain && k === 1 ? '#F6D262' : k === 1 ? '#3A3F4A' : '#F6D262'); });
    A.jem.userData.cloth.forEach((c, k) => { c.rotation.x = (s.rain ? 0.5 : 0.15) * Math.sin(t * (s.rain ? 6 : 2.2) + k); });
    C.jem.userData.cloth.forEach((c, k) => { c.rotation.x = 0.12 * Math.sin(t * 2 + k); });
    A.pole.userData.birds.forEach((b, k) => { const fly = i >= 2 && s.set === 'A'; b.position.y = 3.9 + (fly ? 0.6 + k * 0.25 : 0); b.position.x = -1.4 + k * 0.32 + (k > 1 ? 1.2 : 0) + (fly ? (k - 1.5) * 0.4 : 0); b.rotation.z = fly ? 0.3 : 0; });
    A.hens.forEach((h, k) => { h.visible = !s.rain || k === 2; h.rotation.x = 0.15 * Math.max(0, Math.sin(t * 5 + k)); });
    const pool = A.baru.userData.pool; pool.scale.y = i >= 4 && i <= 5 ? 0.12 : 0.001;
    const roofY = A.baru.userData.h + 0.08 + pool.scale.y;
    A.ducks.forEach((d, k) => { d.visible = i === 4 || i === 5; d.position.set(1.4 - 0.45 + k * 0.28, roofY - 0.04 + 0.01 * Math.sin(t * 3 + k), -1.7 + 0.2 * Math.sin(k * 2.1)); d.rotation.y = 0.4 * Math.sin(t * 0.8 + k) - 0.3; });
    A.lad.visible = i <= 5;
    A.bucket.visible = i === 5;
    A.drops.forEach((d, k) => { d.visible = i === 5; d.position.set(1.36, 2.0 - ((lt * 1.4 + k / 3) % 1) * 0.12 - ((lt * 1.4 + k / 3) % 1) * 0.0, -1.38); d.position.y = 1.98 - ((lt * 0.9 + k / 3) % 1) * 0.0 - ((lt + k * 0.33) % 1) * 0.0; });

    // ----- characters per shot
    host.visible = darto.visible = nisa.visible = cat.visible = true; hammer.visible = umb.visible = heldBar.visible = false; B.towel.visible = false;
    C.penta.visible = false;
    let hp_ = 'idle', dp = 'idle', np_ = 'idle', hm = false, dm = false, nm = false;
    if (i === 0) { put(host, -0.1, 0.45, 0.1); hp_ = 'pointL'; hm = lt > 0.3 && lt < 1.6; put(darto, 0.95, -0.82, Math.PI, 0.86); dp = 'hammer'; hammer.visible = true; put(nisa, 0, 0, 0); nisa.visible = false; put(cat, -1.3, -0.15, 0.6, 2.62); setCat(cat, 'sleep'); }
    if (i === 1) { put(host, -0.35, 0.6, 0.35); host.visible = false; hp_ = 'palms'; put(darto, 0.95, -0.8, 0.45, 0.86); dp = 'thumb'; dm = true; hammer.visible = false; nisa.visible = false; put(cat, -1.3, -0.15, 0.6, 2.62); setCat(cat, 'sleep'); }
    if (i === 2) { put(host, -0.75, 0.3, -1.2); hp_ = 'run'; hm = true; put(nisa, 0.35, 0.7, 0.5); np_ = 'umbrella'; nm = true; umb.visible = true; put(darto, 1.2, -0.1, 1.3); dp = 'run'; dm = true; put(cat, -1.25, -0.2, 0.3, 2.62); setCat(cat, 'sit'); }
    if (i === 3) { put(host, -1.45, -0.35, 0.25); hp_ = 'pointL'; hm = lt > 0.2 && lt < 1.6; put(cat, -0.85, -0.25, -0.4, 0.48); setCat(cat, 'sit'); darto.visible = nisa.visible = false; }
    if (i === 4) { put(darto, 1.45, -1.35, -0.15); dp = 'palms'; dm = true; host.visible = false; nisa.visible = false; cat.visible = false; }
    if (i === 5) { put(darto, 1.36, -1.02, -0.2); dp = 'bucket'; dm = true; host.visible = false; nisa.visible = false; cat.visible = false; }
    if (i === 6) { put(darto, OB - 0.7, -0.45, 0.35); dp = 'idle'; B.towel.visible = true; put(host, OB + 0.62, -0.75, -0.2); hp_ = 'pointL'; hm = true; put(nisa, OB - 0.35, 0.5, 0.4); np_ = 'hold'; nm = true; heldBar.visible = true; put(cat, OB + 0.62, 0.2, -0.5, 0.82); setCat(cat, 'sit'); }
    if (i === 7) { host.visible = false; put(darto, OB - 0.3, -0.6, 0.1); dp = 'wow'; dm = true; B.towel.visible = true; put(nisa, OB + 0.5, 0.45, -0.4); np_ = 'facepalm'; }
    if (i === 8) { host.visible = false; put(darto, OB + 0.05, -0.55, 0); dp = 'push'; dm = true; B.towel.visible = true; put(nisa, OB + 0.42, 0.3, -0.2); np_ = 'cheer'; nm = true; put(cat, OB + 1.45, -1.05, -0.3, 1.38); setCat(cat, 'sit'); }
    if (i === 9) { put(host, OB - 0.75, -0.15, 0.35); hp_ = 'pointL'; hm = true; put(darto, OB + 0.85, -0.2, -0.4); dp = 'explain'; B.towel.visible = true; nisa.visible = false; cat.visible = false; }
    if (i === 10) { host.visible = false; put(darto, OB + 0.82, -0.15, -0.35); dp = 'hammer'; hammer.visible = true; B.towel.visible = true; put(nisa, OB - 0.75, 0.25, 0.3); np_ = 'cheer'; nm = true; put(cat, OB - 0.2, 0.05, 0.05, 1.47); setCat(cat, 'sit'); }
    if (i === 11) { put(host, OC - 0.55, 0.45, 0.15); hp_ = 'cheer'; hm = true; put(darto, OC + 0.35, 0.2, -0.1); dp = 'cheer'; dm = true; put(nisa, OC + 0.8, 0.55, -0.2); np_ = 'cheer'; nm = true; put(cat, OC + 1.5, -1.0, 0.5, 2.62); setCat(cat, 'sleep'); }
    if (i === 12) { put(host, OC - 0.6, 0.3, 0.3); hp_ = 'pointL'; hm = lt > 2.2; put(nisa, OC + 0.15, 0.45, -0.1); np_ = 'hold'; nm = lt < 2.2; C.penta.visible = true; put(darto, OC + 0.85, 0.1, -0.35); dp = 'scratch'; put(cat, OC + 1.5, -1.0, 0.5, 2.62); setCat(cat, 'sleep'); }
    poseFigure(host, t, [{ t: 0, pose: hp_ }], { blinkSeed: 3 }); setMouth(host, hm);
    poseFigure(darto, t, [{ t: 0, pose: dp }], { blinkSeed: 5, walk: dp === 'run' ? [{ t0: SHOTS[i], t1: SHOTS[i + 1] }] : [] }); setMouth(darto, dm);
    poseFigure(nisa, t, [{ t: 0, pose: np_ }], { blinkSeed: 9, walk: i === 2 ? [{ t0: SHOTS[i], t1: SHOTS[i + 1] }] : [] }); setMouth(nisa, nm);
    if (hp_ === 'run') poseFigure(host, t, [{ t: 0, pose: 'run' }], { walk: [{ t0: SHOTS[i], t1: SHOTS[i + 1] }] });

    // ----- set B frames
    const th = i === 7 ? lerp(Math.PI / 2, Math.PI - 0.42, ease.inOut(ramp(lt, 0.6, 3.0))) : Math.PI / 2;
    B.sq.visible = i === 6 || i === 7 || i === 10; B.sq.userData.set(squarePts(0.62, th));
    if (i === 7) { const ju = ease.out(ramp(lt, 0.2, 0.75)), top = 0.85 + 0.62 * Math.sin(th);
      put(cat, OB + 0.05 + lerp(0.75, 0.62 * Math.cos(th), ju), 0.05, -0.2 + 0.2 * ju, lerp(2.1, top + 0.02, ju) + 0.25 * Math.sin(Math.PI * ju));
      setCat(cat, ju < 1 ? 'leap' : 'sit'); }
    B.brace.visible = i === 10; setBar(B.brace, [-0.31, 0], [0.31, 0.62]); B.brace.position.z = 0.035;
    B.tri.visible = i === 8; B.triY.visible = i === 9;
    const tp = [[-0.36, 0], [0.36, 0], [0, 0.62]]; B.tri.userData.set(tp); B.triY.userData.set(tp);
    B.tri.rotation.z = i === 8 ? 0.004 * Math.sin(t * 40) : 0;
    B.cRed1.visible = B.cRed2.visible = i === 7 && lt > 2.4; B.cBlue.visible = i === 9; B.cY.visible = i === 10;
    B.abc.forEach((m, k) => { m.visible = i === 9; const [a, b] = [tp[k], tp[(k + 1) % 3]]; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      m.position.set(OB + 0.05 + mx * 1.35 + (k === 0 ? 0 : 0), 0.85 + (k === 0 ? 0.09 : my + 0.05), 0.12); });

    // ----- set C glow
    const glowU = i === 11 ? ramp(lt, 0.6, 4.0) : 0;
    C.glow.forEach((m, k) => { const on = (k / C.glow.length) < glowU; m.material = on ? glowMat : steelMat; });

    scene.updateMatrixWorld();
    const L = f => { f.userData.arms.L.hand.getWorldPosition(hp); return hp; };
    if (hammer.visible) { L(darto); hammer.position.copy(hp); hammer.rotation.set(0, 0, 0.6 * Math.sin(t * 9)); }
    if (umb.visible) { L(nisa); umb.position.set(hp.x, hp.y - 0.3, hp.z); }
    if (heldBar.visible) { L(nisa); heldBar.position.set(hp.x - 0.05, hp.y, hp.z + 0.05); heldBar.rotation.set(0, 0, 1.2); }
    if (C.penta.visible) { L(nisa); C.penta.position.set(nisa.position.x + 0.02, 0.58, nisa.position.z + 0.28); C.penta.rotation.set(0, -0.1, 0.05 * Math.sin(t * 2)); }
    if (B.towel.visible) { darto.userData.neck.getWorldPosition(np); B.towel.position.set(np.x, np.y - 0.02, np.z + 0.02); B.towel.rotation.set(Math.PI / 2 - 0.25, 0, darto.rotation.y + Math.PI * 0.85); }
    if (A.bucket.visible) { const hr = new THREE.Vector3(); darto.userData.arms.L.hand.getWorldPosition(hp); darto.userData.arms.R.hand.getWorldPosition(hr);
      A.bucket.position.set((hp.x + hr.x) / 2, (hp.y + hr.y) / 2 - 0.05, (hp.z + hr.z) / 2 + 0.05); A.bucket.rotation.set(0, 0, 0); A.bucket.scale.setScalar(0.82);
      darto.userData.neck.getWorldPosition(np);
      // two drips land in the bucket, the third keeps hitting Darto's nose
      A.drops.forEach((d, k) => { const u = (lt * 1.1 + k / 3) % 1, nose = k === 2;
        const tx = nose ? np.x + 0.02 : A.bucket.position.x + (k - 0.5) * 0.08, ty = nose ? np.y + 0.3 : A.bucket.position.y + 0.12, tz = nose ? np.z + 0.24 : A.bucket.position.z;
        d.position.set(tx, lerp(1.96, ty, u), tz); }); }

    for (const o of world.noNormal) o.userData.update?.(t);
    setCaption(cap, t, CAPS);
    world.render(t);
  }
  const steelMat = toon('#5E6670', { surf: 'wood' }), glowMat = toon('#F2B632', { surf: '' });
  glowMat.emissive = new THREE.Color('#F2B632'); glowMat.emissiveIntensity = 0.6;
  return renderAt;
}
