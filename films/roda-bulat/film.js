// Matematika Receh #1: "Kenapa roda harus bulat?" (41.8 s, silent draft).
// Set A bengkel (storehouse mood): hook cart with square wheels lurches → later the origin corner (old wooden wheel,
// potter's wheel). Set B lintasan (study mood): a slate wall with 3 rails; triangle, square and circle roll and
// leave a chalk trail of their axle; then spokes show why (corner far vs. side near; circle all = radius).
// Set C jalan gelombang (workshop mood): the same square-wheeled cart rolls smoothly on a road of catenary arches.
import {
  THREE, PAL, MOODS, makeWorld, setMood, setCamera, card, pop, loadFigure, setMouth, poseFigure, box, cyl, ball, mesh, face,
  textTexture, toon, signpost, spring, ramp, ease, lerp, setCaption, fontsReady, dust, mulberry32,
} from './engine.js';
import * as P from './props.js';

export const DURATION = 41.8;

const CAPS = [
  { t0: 0.3, t1: 2.0, text: 'Kenapa roda\nharus bulat?' },
  { t0: 2.0, t1: 3.8, text: 'Kotak kan lebih\ngampang dibuat?' },
  { t0: 3.8, t1: 5.2, text: 'Oke, kita adu.' },
  { t0: 5.2, t1: 6.9, text: 'Segitiga:\ngedubrak!' },
  { t0: 6.9, t1: 8.6, text: 'Kotak:\ndugdug-dugdug.' },
  { t0: 8.6, t1: 10.2, text: 'Lingkaran:\nwuuus.' },
  { t0: 10.2, t1: 12.0, text: 'Lihat jejak\ntitik tengahnya.' },
  { t0: 12.0, t1: 13.8, text: 'Segitiga dan kotak\nnaik-turun.' },
  { t0: 13.8, t1: 15.4, text: 'Lingkaran?\nLurus rata.' },
  { t0: 15.4, t1: 17.4, text: 'Di kotak, pojoknya\nlebih jauh' },
  { t0: 17.4, t1: 19.0, text: 'dari titik tengah.' },
  { t0: 19.0, t1: 21.0, text: 'Di lingkaran,\nsemua jaraknya sama:' },
  { t0: 21.0, t1: 22.6, text: 'jari-jari.' },
  { t0: 22.6, t1: 24.4, text: 'Porosnya rata,\njalannya mulus.' },
  { t0: 24.4, t1: 26.4, text: 'Roda kayu tertua:\n5.000 tahun lebih.' },
  { t0: 26.4, t1: 28.2, text: 'Awalnya malah\nbuat bikin gerabah.' },
  { t0: 28.2, t1: 29.6, text: 'Tapi tunggu…' },
  { t0: 29.6, t1: 31.6, text: 'Roda kotak\nbisa mulus,' },
  { t0: 31.6, t1: 33.6, text: 'asal jalannya\nbergelombang pas.' },
  { t0: 33.6, t1: 35.4, text: 'Kuncinya\nbukan bulat,' },
  { t0: 35.4, t1: 37.4, text: 'tapi poros\nyang tetap rata.' },
  { t0: 37.4, t1: 39.6, text: 'Roda segitiga,\nbisa mulus juga?' },
  { t0: 39.6, t1: 41.8, text: 'Tulis di komentar!' },
];
const Y = PAL.yellow, I = PAL.ink, R = PAL.red, B = PAL.blue, CH = PAL.chalk, CY = '#F6D262', CR = '#F08A7A', CB = '#9CC3E6';
const CUT1 = 3.8, CUT2 = 24.4, CUT3 = 28.2;
const OB = new THREE.Vector3(20, 0, 0), OC = new THREE.Vector3(40, 0, 0);

// a warmer variant of the storehouse light for the road set
MOODS.workshop = { ...MOODS.storehouse, bg: '#241A16', key: ['#FFE4C8', 2.7, [-3, 7, 5]], fill: ['#7393C8', 1.3, [5, 3, -1]],
  grade: { ...MOODS.storehouse.grade, exposure: 1.68, high: [1.0, 1.0, 0.99] } };

// ---------- wheel maths ----------
// regular n-gon (circumradius r) rolling on flat ground by s: pivots on a corner each side length.
// returns centre offset [dx, height] from the start centre and the roll angle (clockwise = negative)
function rollFlat(n, r, s) {
  if (n === 0) return [s, r, -s / r];                        // circle
  const L = 2 * r * Math.sin(Math.PI / n), k = Math.floor(s / L), f = s / L - k;
  const phi = -Math.PI / n + f * 2 * Math.PI / n;
  return [(k + 0.5) * L + r * Math.sin(phi) - L / 2, r * Math.cos(phi), -(k * 2 * Math.PI / n + phi + Math.PI / n)];
}
// square (half side a) on a road of inverted catenary arches y = H0 - a·cosh(u/a), arch period p = 2a·asinh(1):
// the axle stays at H0 straight above the contact point; the tilt follows the road slope.
const RH = 0.55, CA = 0.12, CP = 2 * CA * Math.asinh(1), H0 = 0.03 + CA * Math.SQRT2;
function rollCatenary(x, x0) {
  const k = Math.round((x - x0) / CP), u = x - x0 - k * CP;
  return -Math.atan(Math.sinh(u / CA)) - k * Math.PI / 2;
}

// ---------- props ----------
function polyWheel(n, r, { color = '#B98A5A', thick = 0.05, hub = R } = {}) {
  const g = new THREE.Group();
  let geo;
  if (n === 0) { geo = new THREE.CylinderGeometry(r, r, thick, 48); geo.rotateX(Math.PI / 2); }
  else {
    const sh = new THREE.Shape();
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + Math.PI / n + i * 2 * Math.PI / n; i ? sh.lineTo(r * Math.cos(a), r * Math.sin(a)) : sh.moveTo(r * Math.cos(a), r * Math.sin(a)); }
    sh.closePath(); geo = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false }); geo.translate(0, 0, -thick / 2);
  }
  g.add(mesh(geo, color, { surf: 'wood' }));
  const rim = n === 0 ? mesh(new THREE.TorusGeometry(r - 0.012, 0.012, 8, 48), '#6B4A2E') : null;
  if (rim) { rim.position.z = thick / 2; g.add(rim); }
  const h = ball(0.022, hub, { surf: '' }, 14); h.position.z = thick / 2 + 0.006; h.scale.z = 0.6; g.add(h);
  return g;
}
// cart: origin at the axle centre; wheels on both sides, all in the same phase (wheelbase = whole sides/arches)
function makeCart(wb, { len = 0.88 } = {}) {
  const g = new THREE.Group(), wheels = [];
  const bed = box(len, 0.05, 0.42, '#8A5E3A', { surf: 'wood' }); bed.position.y = 0.06; g.add(bed);
  for (const z of [-0.2, 0.2]) { const s = box(len, 0.16, 0.03, '#9C6B43', { surf: 'wood' }); s.position.set(0, 0.16, z); g.add(s); }
  for (const x of [-len / 2, len / 2]) { const s = box(0.03, 0.16, 0.42, '#9C6B43', { surf: 'wood' }); s.position.set(x, 0.16, 0); g.add(s); }
  for (const z of [-0.12, 0.12]) { const hd = box(0.42, 0.03, 0.03, '#7A5232', { surf: 'wood' }); hd.position.set(-len / 2 - 0.19, 0.2, z); hd.rotation.z = -0.25; g.add(hd); }
  for (const x of [-wb / 2, wb / 2]) {
    const ax = cyl(0.015, 0.015, 0.56, '#3A2C22', {}, 8); ax.rotation.x = Math.PI / 2; ax.position.x = x; g.add(ax);
    for (const z of [-0.25, 0.25]) { const w = polyWheel(4, CA * Math.SQRT2, { color: '#A8794C' }); w.position.set(x, 0, z); g.add(w); wheels.push(w); }
  }
  g.userData.wheels = wheels; return g;
}
// thin coloured stick from the wheel centre (spokes), grows along +x of a pivot rotated to `ang`
function stick(len, ang, color) {
  const pv = new THREE.Group(); pv.rotation.z = ang;
  const s = box(len, 0.014, 0.01, color, { surf: '' }); s.position.x = len / 2; pv.add(s);
  return pv;
}
function grow(pv, t, t0) { const u = ease.out(ramp(t, t0, t0 + 0.25)); pv.visible = u > 0; pv.scale.set(Math.max(u, 1e-4), 1, 1); }
// chalk marks appear like they're drawn: a quick wipe in scale
function draw(m, t, t0, tOut = Infinity) {
  let u = ease.out(ramp(t, t0, t0 + 0.2)); if (t >= tOut) u *= 1 - ramp(t, tOut, tOut + 0.2);
  m.visible = u > 0; m.scale.set(Math.max(u, 1e-4), 1, 1);
}
// chalk trail of an axle on the wall, revealed up to the wheel by a clipping plane
function chalkTrail(pts, { x0, x1, y0, y1, color, seed = 3 }) {
  const w = x1 - x0, h = y1 - y0, cw = 1024, chh = Math.round(cw * h / w), c = document.createElement('canvas');
  c.width = cw; c.height = chh; const g = c.getContext('2d'), rnd = mulberry32(seed);
  const X = x => (x - x0) / w * cw, Yp = y => (1 - (y - y0) / h) * chh;
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = color;
  for (const [lw, al, j] of [[9, 0.75, 0], [5, 0.5, 1.5], [4, 0.4, -1.5]]) {
    g.globalAlpha = al; g.lineWidth = lw; g.beginPath();
    pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Yp(y) + j) : g.moveTo(X(x), Yp(y) + j)); g.stroke();
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(0,0,0,${0.3 + rnd() * 0.5})`; g.fillRect(rnd() * cw, rnd() * chh, 2 + rnd() * 3, 1 + rnd() * 2); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const plane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), -1000);
  const mat = toon('#FFFFFF', { map: tx, transparent: true, alphaTest: 0.05, depthWrite: false, surf: '' }); mat.clippingPlanes = [plane];
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.receiveShadow = true;
  m.userData.clip = plane; return m;
}

// ---------- sets ----------
function workshop(scene) {
  const g = new THREE.Group(); scene.add(g);
  const back = -1.6;
  g.add(P.floor(9, 9, P.plankTex([7, 7], { base: '#5A3E2B', seed: 8 })));
  const w = P.wall(9, 4.2, { map: P.brickTex([9, 4.2 / 0.72], { base: '#6A4A44' }) }); w.position.z = back; g.add(w);
  const bm = P.beam(9); bm.position.set(0, 2.95, back + 0.3); g.add(bm);
  for (const x of [-2.3, 1.75]) { const post = box(0.16, 2.95, 0.16, '#4E3524', { surf: 'wood' }); post.position.set(x, 1.475, back + 0.3); g.add(post); }
  const bl = P.bulb({ y: 2.45, top: 2.9 }); bl.position.set(0.1, 0, back + 0.6); g.add(bl);
  const bl2 = P.bulb({ y: 2.4, top: 2.9, light: ['#FFC27A', 2.0, 4] }); bl2.position.set(-1.4, 0, back + 0.6); g.add(bl2);
  const board = P.chalkboard([
    [{ text: 'Roda harus bulat', color: CH }, { text: '?', color: CR }],
  ], { w: 1.3, h: 0.62, y: 2.0 }); board.position.set(0.42, 0, back); g.add(board);
  const sh = P.shelf(0.7, 1.1, 2, 9); sh.position.set(1.3, 1.0, back + 0.12); g.add(sh);
  const br = P.barrel(); br.position.set(1.35, 0, back + 0.5); g.add(br);
  const sk = P.sack({ seed: 2, s: 0.95 }); sk.position.set(1.1, 0, back + 0.95); g.add(sk);
  // origin corner: the old solid wheel (planks + square hub) leaning on the wall, and a potter's wheel
  const old = new THREE.Group(); old.position.set(-1.7, 0.4, back + 0.16); old.rotation.x = -0.12; g.add(old);
  const disk = cyl(0.38, 0.38, 0.07, '#7A5638', { surf: 'wood' }, 40); disk.rotation.x = Math.PI / 2; old.add(disk);
  for (const x of [-0.13, 0.13]) { const seam = box(0.012, 0.7, 0.01, '#3E2A1C', { surf: '' }); seam.position.set(x, 0, 0.037); old.add(seam); }
  const hubB = box(0.11, 0.11, 0.1, '#5A3E28', { surf: 'wood' }); old.add(hubB);
  for (const y of [-0.22, 0.22]) { const bat = box(0.6, 0.05, 0.02, '#6A4A30', { surf: 'wood' }); bat.position.set(0, y, 0.045); old.add(bat); }
  const sign = signpost([{ text: '5.000', color: Y }, { text: ' thn+', color: I }], { bw: 0.62, bh: 0.3, post: 1.0 });
  sign.position.set(-1.55, 0, back + 0.55); sign.rotation.y = 0.15; g.add(sign);
  const pot = new THREE.Group(); pot.position.set(-1.0, 0, 0.0); g.add(pot);
  for (const a of [0, 2.1, 4.2]) { const leg = cyl(0.02, 0.025, 0.55, '#4E3524', { surf: 'wood' }, 8); leg.position.set(0.13 * Math.cos(a), 0.275, 0.13 * Math.sin(a)); pot.add(leg); }
  const plate = cyl(0.2, 0.2, 0.04, '#6E4E36', { surf: 'wood' }, 32); plate.position.y = 0.57; pot.add(plate);
  const spin = new THREE.Group(); spin.position.y = 0.59; pot.add(spin);
  const disc = cyl(0.21, 0.21, 0.035, '#8E6A48', { surf: 'wood' }, 32); disc.position.y = 0.017; spin.add(disc);
  const prof = [[0.0, 0], [0.09, 0], [0.12, 0.05], [0.13, 0.11], [0.1, 0.17], [0.065, 0.2], [0.07, 0.235], [0.06, 0.24]].map(([x, y]) => new THREE.Vector2(x, y));
  const clay = mesh(new THREE.LatheGeometry(prof, 28), '#B5652F', { surf: 'plaster' }); clay.position.y = 0.035; spin.add(clay);
  const mark = box(0.05, 0.012, 0.012, '#E9C9A0', { surf: '' }); mark.position.set(0.17, 0.04, 0); spin.add(mark);
  const potLabel = P.chalkText([{ text: 'gerabah', color: CH }], { w: 0.6, h: 0.18, texW: 512, seed: 71 }); potLabel.position.set(-1.0, 1.55, back + 0.005); g.add(potLabel);
  return { board, sign, spin, potLabel };
}

const LANES = [{ n: 3, r: 0.16, y: 2.0, t0: 5.2, t1: 6.8, label: 'segitiga' }, { n: 4, r: 0.16, y: 1.4, t0: 6.9, t1: 8.5, label: 'kotak' },
  { n: 0, r: 0.14, y: 0.8, t0: 8.6, t1: 10.1, label: 'lingkaran' }];
const LX0 = -0.68;
function track(scene) {
  const g = new THREE.Group(); g.position.copy(OB); scene.add(g);
  const back = -1.2, zW = back + 0.12;
  g.add(P.floor(9, 9, P.plankTex([9, 9])));
  const w = P.wall(9, 4.2, { color: '#456052' }); w.position.z = back; g.add(w);
  const ws = P.wainscot(9, 0.42); ws.position.z = back; g.add(ws);
  const lp = P.lamp({ y: 2.75, top: 4.2 }); lp.position.set(0.0, 0, 0.3); g.add(lp);
  const win = P.windowFrame({ w: 0.6, h: 0.9, y: 1.75 }); win.position.set(1.55, 0, back); g.add(win);
  const sh = P.shelf(0.75, 1.4, 3, 12); sh.position.set(-2.0, 0.6, back + 0.12); g.add(sh);
  const pl = P.plant({ seed: 6, h: 0.9 }); pl.position.set(1.3, 0, back + 0.4); g.add(pl);
  const st = P.bookStack(5, 4); st.position.set(-1.7, 0, back + 0.4); g.add(st);
  const lanes = LANES.map((L, i) => {
    const rail = box(1.72, 0.045, 0.16, '#7B5135', { surf: 'wood' }); rail.position.set(0.05, L.y - 0.0225, zW); g.add(rail);
    for (const x of [-0.6, 0.7]) { const br = box(0.04, 0.1, 0.12, '#4E3322', { surf: 'wood' }); br.position.set(x, L.y - 0.095, zW - 0.01); g.add(br); }
    const wh = polyWheel(L.n, L.r); scene.add(wh);
    // axle path for the chalk trail (world x, local y)
    const S = L.n === 0 ? 1.36 : (L.n === 3 ? 5 : 6) * 2 * L.r * Math.sin(Math.PI / L.n);
    const pts = []; for (let k = 0; k <= 400; k++) { const [dx, hh] = rollFlat(L.n, L.r, S * k / 400); pts.push([LX0 + dx, L.y + hh]); }
    const tr = chalkTrail(pts, { x0: LX0 - 0.05, x1: LX0 + S + 0.05, y0: L.y + 0.02, y1: L.y + 0.22, color: L.n ? CR : CY, seed: 30 + i });
    tr.position.set(OB.x + LX0 + S / 2, L.y + 0.12, OB.z + back + 0.006); scene.add(tr);
    const lab = P.chalkText([{ text: L.label, color: CH }], { w: 0.56, h: 0.15, texW: 512, seed: 50 + i }); lab.position.set(-0.45, L.y + 0.42, back + 0.005); g.add(lab);
    const res = P.chalkText([{ text: L.n ? 'naik-turun' : 'rata', color: L.n ? CR : CY }], { w: 0.6, h: 0.15, texW: 512, seed: 60 + i }); res.position.set(0.42, L.y + 0.42, back + 0.005); g.add(res);
    return { ...L, wh, S, tr, lab, res, z: OB.z + zW };
  });
  const rr = P.chalkText([{ text: 'jari-jari', color: CY }], { w: 0.6, h: 0.15, texW: 512, seed: 70 }); rr.position.set(0.42, 0.8 + 0.42, back + 0.005); g.add(rr);
  // spokes: square = corner (far, red) vs side (near, blue); circle = 8 radii (yellow), all the same
  const sq = lanes[1], ci = lanes[2];
  const far = stick(sq.r, Math.PI * 5 / 4, R), near = stick(sq.r * Math.cos(Math.PI / 4), Math.PI, B);
  for (const s of [far, near]) { s.position.z = 0.04; sq.wh.add(s); }
  const radii = []; for (let k = 0; k < 8; k++) { const s = stick(ci.r - 0.01, k * Math.PI / 4 + 0.2, Y); s.position.z = 0.04; ci.wh.add(s); radii.push(s); }
  return { lanes, far, near, radii, rr };
}

function road(scene) {
  const g = new THREE.Group(); g.position.copy(OC); scene.add(g);
  const back = -1.3;
  g.add(P.floor(9, 9, P.plankTex([7, 7], { base: '#604230', seed: 12 })));
  const w = P.wall(9, 4.2, { map: P.brickTex([9, 4.2 / 0.72], { base: '#664642', seed: 5 }) }); w.position.z = back; g.add(w);
  const bm = P.beam(9); bm.position.set(0, 2.95, back + 0.3); g.add(bm);
  for (const x of [-1.9, 2.1]) { const post = box(0.16, 2.95, 0.16, '#4E3524', { surf: 'wood' }); post.position.set(x, 1.475, back + 0.3); g.add(post); }
  const bl = P.bulb({ y: 2.5, top: 2.9 }); bl.position.set(-0.2, 0, back + 0.7); g.add(bl);
  const board = P.chalkboard([
    [{ text: 'jalan ', color: CH }, { text: 'gelombang', color: CY }],
    [{ text: 'roda segitiga', color: CH }, { text: '?', color: CR }],
  ], { w: 1.2, h: 0.5, y: 2.05 }); board.position.set(-0.55, 0, back); g.add(board);
  [[1.55, -0.75, 1, 1.0], [-1.6, -0.6, 3, 1.05]].forEach(([x, z, seed, s]) => { const k = P.sack({ seed, s }); k.position.set(x, 0, z); g.add(k); });
  const br = P.barrel(); br.position.set(1.6, 0, back + 0.35); g.add(br);
  // the road: 14 catenary arches, extruded across both wheel tracks
  const x0 = -7 * CP, sh = new THREE.Shape(); sh.moveTo(x0, 0);
  for (let k = 0; k < 14; k++) for (let i = 0; i <= 16; i++) { const u = -CP / 2 + CP * i / 16; sh.lineTo(x0 + CP / 2 + k * CP + u, H0 - CA * Math.cosh(u / CA)); }
  sh.lineTo(-x0, 0); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.66, bevelEnabled: false, curveSegments: 4 }); geo.translate(0, 0, -0.33);
  const rd = mesh(geo, '#A27A52', { surf: 'wood' }); rd.position.set(0, RH, 0.15); g.add(rd);
  const bench = box(3.1, RH - 0.03, 0.8, '#5E3E28', { surf: 'wood' }); bench.position.set(0, (RH - 0.03) / 2, 0.15); g.add(bench);
  const top = box(3.2, 0.04, 0.86, '#7B5135', { surf: 'wood' }); top.position.set(0, RH - 0.02, 0.15); g.add(top);
  const pts = []; for (let k = 0; k <= 20; k++) pts.push([-1.4 + 2.8 * k / 20, 0]);
  const trail = chalkTrail(pts, { x0: -1.45, x1: 1.45, y0: -0.08, y1: 0.08, color: CY, seed: 81 });
  trail.position.set(OC.x, RH + H0 + 0.05, OC.z + back + 0.006); scene.add(trail);
  const flat = P.chalkText([{ text: 'poros: rata', color: CY }], { w: 0.7, h: 0.16, texW: 512, seed: 82 }); flat.position.set(1.0, RH + H0 + 0.22, back + 0.005); g.add(flat);
  // a triangle wheel waiting at the start of the road (the challenge)
  const tri = polyWheel(3, 0.16, { color: '#C49A66' }); tri.position.set(x0 + CP * 3.5 + OC.x, RH + H0 - CA + 0.081, OC.z + 0.4); scene.add(tri);
  return { board, x0: x0 + CP / 2 + OC.x, tri, trail, flat };
}

export async function build(canvas) {
  await fontsReady();
  const world = makeWorld(canvas, { mood: 'storehouse' }), { scene } = world;
  world.renderer.localClippingEnabled = true;
  const A = workshop(scene), Bt = track(scene), C = road(scene);
  dust(world, new THREE.Vector3(0, 0, 0.2), { n: 240, size: [4, 2.8, 3], seed: 5 });
  dust(world, new THREE.Vector3(OB.x, 0, 0), { n: 220, size: [3.4, 2.8, 3], seed: 7 });
  dust(world, new THREE.Vector3(OC.x, 0, 0), { n: 260, size: [3.4, 2.8, 3], seed: 9 });

  const host = await loadFigure('./assets/host.glb'); scene.add(host);

  // carts: the hook one stands on the flat floor (wheelbase 3 sides), the road one on the arches (3 arches)
  const cartA = makeCart(3 * 2 * CA); scene.add(cartA);
  const cartC = makeCart(3 * CP); scene.add(cartC);
  const mugC = P.mug('#2D5F8A'); mugC.position.set(0.18, 0.085, 0); cartC.add(mugC);
  const mugA = P.mug('#C8463A'); mugA.position.set(0.18, 0.085, 0); cartA.add(mugA);

  // the "poros rata" board the host raises
  const bp = new THREE.Group(); scene.add(bp);
  const bb = box(0.62, 0.3, 0.04, PAL.wood, { surf: 'wood' }); bb.position.y = 0.19; bp.add(bb);
  const bf = face(textTexture([{ text: 'poros rata', color: B }], { w: 512, h: 248, size: 120 }), 0.58, 0.26); bf.position.set(0, 0.19, 0.022); bp.add(bf);
  // question card by the triangle wheel
  const q = card([{ text: '?', color: R }]); q.position.set(C.tri.position.x + 0.32, RH, OC.z + 0.4); scene.add(q);
  const hp = new THREE.Vector3();
  const cap = document.getElementById('cap');

  const CAM = [
    { t: 0, pos: [0.05, 1.5, 4.3], look: [0.05, 1.2, -0.7], fov: 42 },          // frame 0: host + board + cart
    { t: 2.0, pos: [0.15, 1.45, 4.0], look: [0.15, 1.1, -0.5], fov: 42 },
    { t: CUT1 - 0.01, pos: [0.35, 1.35, 3.5], look: [0.4, 0.95, -0.4], fov: 42 },  // push on the lurching cart
    { t: CUT1, pos: [OB.x - 0.1, 1.5, 4.9], look: [OB.x, 1.45, -1.0], fov: 44, cut: true },   // all three lanes
    { t: 5.1, pos: [OB.x + 0.0, 1.7, 3.7], look: [OB.x + 0.05, 2.0, -1.1], fov: 42 },       // top lane: triangle
    { t: 6.8, pos: [OB.x + 0.1, 1.6, 3.6], look: [OB.x + 0.05, 1.95, -1.1], fov: 42 },
    { t: 7.0, pos: [OB.x + 0.0, 1.5, 3.7], look: [OB.x + 0.05, 1.42, -1.1], fov: 42 },      // middle: square
    { t: 8.5, pos: [OB.x + 0.1, 1.45, 3.6], look: [OB.x + 0.05, 1.38, -1.1], fov: 42 },
    { t: 8.7, pos: [OB.x + 0.0, 1.35, 3.7], look: [OB.x + 0.05, 0.85, -1.1], fov: 42 },     // bottom: circle
    { t: 10.1, pos: [OB.x + 0.1, 1.35, 3.6], look: [OB.x + 0.05, 0.85, -1.1], fov: 42 },
    { t: 11.0, pos: [OB.x - 0.45, 1.5, 5.9], look: [OB.x - 0.45, 1.4, -1.0], fov: 44 },     // pull back: trails + host
    { t: 15.2, pos: [OB.x - 0.4, 1.55, 5.6], look: [OB.x - 0.4, 1.4, -1.0], fov: 44 },
    { t: 16.0, pos: [OB.x + 0.55, 1.5, 1.6], look: [OB.x + 0.6, 1.45, -1.1], fov: 42 },     // close on the square wheel
    { t: 18.8, pos: [OB.x + 0.6, 1.45, 1.45], look: [OB.x + 0.65, 1.42, -1.1], fov: 42 },
    { t: 19.5, pos: [OB.x + 0.55, 1.3, 1.6], look: [OB.x + 0.62, 0.95, -1.1], fov: 42 },    // circle wheel
    { t: 22.4, pos: [OB.x + 0.5, 1.3, 1.75], look: [OB.x + 0.55, 0.98, -1.1], fov: 42 },
    { t: 23.2, pos: [OB.x - 0.45, 1.5, 5.8], look: [OB.x - 0.45, 1.4, -1.0], fov: 44 },
    { t: CUT2 - 0.01, pos: [OB.x - 0.45, 1.55, 5.6], look: [OB.x - 0.45, 1.4, -1.0], fov: 44 },
    { t: CUT2, pos: [-1.05, 1.5, 3.4], look: [-1.25, 1.1, -0.8], fov: 42, cut: true },     // origin corner
    { t: CUT3 - 0.01, pos: [-1.25, 1.4, 2.9], look: [-1.35, 0.95, -0.6], fov: 42 },
    { t: CUT3, pos: [OC.x - 0.75, 1.55, 3.9], look: [OC.x - 0.7, 1.15, -0.3], fov: 42, cut: true },   // road on the bench
    { t: 29.6, pos: [OC.x - 0.7, 1.5, 3.7], look: [OC.x - 0.65, 1.1, -0.3], fov: 42 },
    { t: 33.6, pos: [OC.x + 0.3, 1.55, 3.9], look: [OC.x + 0.35, 1.15, -0.3], fov: 42 },
    { t: 35.4, pos: [OC.x + 0.3, 1.6, 4.4], look: [OC.x + 0.3, 1.35, -0.5], fov: 43 },
    { t: 37.3, pos: [OC.x + 0.05, 1.6, 4.4], look: [OC.x + 0.0, 1.3, -0.5], fov: 43 },
    { t: 39.6, pos: [OC.x - 0.3, 1.5, 3.9], look: [OC.x - 0.35, 1.2, -0.4], fov: 42 },   // triangle + question
    { t: 41.8, pos: [OC.x - 0.35, 1.45, 3.5], look: [OC.x - 0.4, 1.15, -0.4], fov: 42 },
  ];

  function renderAt(t) {
    t = Math.max(0, Math.min(DURATION - 1e-4, t));
    const set = t < CUT1 ? 'A' : t < CUT2 ? 'B' : t < CUT3 ? 'A' : 'C';
    setMood(world, set === 'A' ? 'storehouse' : set === 'B' ? 'study' : 'workshop');
    setCamera(world, t, CAM);

    // ---- host
    if (t < CUT1) {
      host.position.set(-0.55, 0, -0.45); host.rotation.y = 0.2;
      poseFigure(host, t, [{ t: 0, pose: 'pointL' }, { t: 1.9, pose: 'palms' }, { t: 2.9, pose: 'wow' }],
        { look: [{ t: 0, v: [0, 0] }, { t: 2.0, v: [0.2, 0.2] }] });
      setMouth(host, (t > 0.3 && t < 1.3) || t > 2.9);
    } else if (t < CUT2) {
      host.position.set(OB.x - 1.45, 0, -0.5); host.rotation.y = 0.4;
      poseFigure(host, t, [{ t: 0, pose: 'pointL' }, { t: 13.8, pose: 'explain' }, { t: 22.6, pose: 'cheer' }],
        { blinkSeed: 5, look: [{ t: CUT1, v: [0.2, -0.1] }, { t: 13.8, v: [0, 0] }] });
      setMouth(host, t > 22.6);
    } else if (t < CUT3) {
      host.position.set(-0.45, 0, -0.5); host.rotation.y = lerp(0.2, -0.45, ease.inOut(ramp(t, CUT2, CUT2 + 0.5)));
      poseFigure(host, t, [{ t: 0, pose: 'pointR' }, { t: 26.4, pose: 'explain' }], { blinkSeed: 8, look: [{ t: CUT2, v: [0, 0] }, { t: 26.4, v: [-0.3, 0.1] }] });
      setMouth(host, false);
    } else {
      host.position.set(OC.x + 0.3, 0, -0.75); host.rotation.y = -0.1;
      poseFigure(host, t, [{ t: 0, pose: 'idle' }, { t: 30.0, pose: 'wow' }, { t: 33.6, pose: 'explain' }, { t: 35.3, pose: 'holdUp' },
        { t: 37.4, pose: 'pointR' }, { t: 39.6, pose: 'palms' }],
        { blinkSeed: 11, look: [{ t: CUT3, v: [0.3, 0.3] }, { t: 30.0, v: [0.5, 0.25] }, { t: 33.5, v: [0, 0] }] });
      setMouth(host, (t > 30.0 && t < 31.2) || t > 39.6);
    }

    // ---- set A: hook cart lurches one corner forward (gedubrak), the mug wobbles
    {
      const s = 0.24 * ease.inOut(ramp(t, 2.3, 3.1));
      const [dx, hh, rot] = rollFlat(4, CA * Math.SQRT2, s);
      const bump = t > 3.1 ? 0.02 * Math.exp(-(t - 3.1) * 9) * Math.sin((t - 3.1) * 40) : 0;
      cartA.position.set(0.45 + dx, hh + Math.abs(bump), -0.05);
      for (const w of cartA.userData.wheels) w.rotation.z = rot;
      mugA.rotation.z = 0.25 * Math.sin(t * 18) * Math.exp(-Math.max(0, t - 2.3) * 2) * (t > 2.3 ? 1 : 0);
      cartA.visible = set === 'A';
    }
    pop(A.sign, t, CUT2 + 0.25); A.sign.visible &&= set === 'A';
    A.spin.rotation.y = t * 5;
    draw(A.potLabel, t, 26.5);

    // ---- set B: three lanes
    for (const L of Bt.lanes) {
      const u = ramp(t, L.t0, L.t1), [dx, hh, rot] = rollFlat(L.n, L.r, L.S * u);
      L.wh.position.set(OB.x + LX0 + dx, L.y + hh, L.z); L.wh.rotation.z = rot;
      L.tr.userData.clip.constant = t > L.t0 ? OB.x + LX0 + dx : -1000;
      draw(L.lab, t, L.t0 - 0.9 + (L.n === 3 ? 0.5 : 0));
      draw(L.res, t, L.n ? (L.n === 3 ? 12.1 : 12.5) : 14.0, L.n ? Infinity : 20.9);
    }
    grow(Bt.far, t, 15.8); grow(Bt.near, t, 16.6);
    Bt.radii.forEach((s, k) => grow(s, t, 19.2 + k * 0.12));
    draw(Bt.rr, t, 21.0);

    // ---- set C: the square-wheeled cart on the arches
    {
      const X = OC.x + lerp(-0.95, 0.5, ease.inOut(ramp(t, 29.6, 33.4)));
      cartC.position.set(X, RH + H0, OC.z + 0.15);
      C.trail.userData.clip.constant = t > 29.6 ? X : -1000;
      const rot = rollCatenary(X - 1.5 * CP, C.x0);
      for (const w of cartC.userData.wheels) w.rotation.z = rot;
      cartC.visible = set === 'C';
    }
    draw(C.flat, t, 35.5);
    C.board.userData.faces[0].visible = t < 37.4; C.board.userData.faces[1].visible = t >= 37.4;
    pop(C.tri, t, 37.5); C.tri.visible &&= set === 'C';
    pop(q, t, 37.8); q.visible &&= set === 'C';

    scene.updateMatrixWorld();
    host.userData.arms.L.hand.getWorldPosition(hp);
    bp.position.set(hp.x + 0.03, hp.y + 0.02, hp.z + 0.08); bp.rotation.set(0, -0.1, 0.05 * Math.sin(t * 3));
    pop(bp, t, 35.5, 37.3); bp.visible &&= set === 'C';

    for (const o of world.noNormal) o.userData.update?.(t);
    setCaption(cap, t, CAPS);
    world.render(t);
  }
  return renderAt;
}
