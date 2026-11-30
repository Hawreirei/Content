// "Sirup Merah": the village set. The football field at dusk (grass worn bald in the middle, bamboo goals, coconut palms),
// Laras's wooden house at the field's edge, and its inside: plank walls with the pale marks of frames taken down,
// mirrors under white cloth, a rattan chair, a teplok lamp, a wall clock. All pixel textures at the base style's density.
import * as THREE from 'three';
import { PX, PPM, ramp, hex, h2, fbm, mulberry, texOf, billboard, glow, woodPlanks } from './px.js';
import { mat, mesh, box, windowQuad } from './kit.js';
import { genteng } from './nus_art.js';

// —— the field: worn grass, a bald dirt patch in the middle and at both goal mouths ——
export function fieldTex(w, h, o = {}) {
  const P = new PX(w, h), s = o.seed ?? 5;
  const G = ramp(['#1e2a12', '#2c3c18', '#3c5020', '#506628', '#687c34', '#80903e'], .3), D = ramp(['#3a2a1a', '#523c26', '#6a5034', '#826642', '#9a7c54'], .3);
  P.fill((x, y) => {
    const u = x / w, v = y / h;
    const bald = Math.max(1 - Math.hypot((u - .5) / .2, (v - .5) / .32), 1 - Math.hypot((u - .08) / .07, (v - .5) / .14), 1 - Math.hypot((u - .92) / .07, (v - .5) / .14));
    const m = bald + (fbm(x * .05, y * .05, s) - .5) * .9 + (fbm(x * .2, y * .2, s + 3) - .5) * .25;
    const n = fbm(x * .3, y * .3, s + 1);
    if (m > .35) { let val = .35 + n * .5; if (h2(x, y, s) > .97) val += .3; if (h2(x, y, s + 4) > .985) val -= .3; return D(val, x, y); }
    let val = .25 + n * .55 + (h2(x, y, s + 2) > .9 ? .2 : 0); return G(val, x, y);
  });
  return P.done();
}

// —— coconut palm: a leaning ringed trunk, a crown of drooping fronds, a cluster of nuts ——
export function coconut(seed = 1) {
  const w = 72, h = 150, P = new PX(w, h), R = mulberry(seed), lean = (R() - .5) * 18;
  const T = ramp(['#1a140e', '#2e2418', '#46382a', '#5e4c38', '#766248'], .3), F = ramp(['#0c1a0c', '#16301a', '#224a24', '#30622e', '#46783a'], .3), Y = ramp(['#3a3414', '#5a5020', '#7a6c2c'], .3);
  const topX = w / 2 + lean, topY = 34;
  for (let y = topY; y < h; y++) {
    const u = (y - topY) / (h - topY), cx = topX + (w / 2 - topX) * Math.pow(u, 1.6), hw = 2.2 + u * 1.4;
    for (let x = Math.floor(cx - hw); x <= cx + hw; x++) P.set(x, y, T(.55 - (x - cx) / hw * .25 + ((y % 5) === 0 ? -.25 : 0), x, y));
  }
  for (let i = 0; i < 4; i++) P.ellipse(topX + (i - 1.5) * 2.5, topY + 3 + (i % 2), 2.2, 2.2, (x, y, dx, dy) => Y(.6 - dy * .3, x, y));
  const nF = 15;
  for (let i = 0; i < nF; i++) {
    const a = -Math.PI * .95 + (i / (nF - 1)) * Math.PI * .9 + (R() - .5) * .2, len = 26 + R() * 12, dry = R() < .15;
    for (let s = 0; s < len; s += .5) {
      const u = s / len, x0 = topX + Math.cos(a) * s, y0 = topY + Math.sin(a) * s * .55 + u * u * 22;
      P.set(x0, y0, dry ? Y(.3, x0 | 0, y0 | 0) : F(.2, x0 | 0, y0 | 0));
      const leaf = (1 - u) * 6 + 1;
      for (let k = 1; k < leaf; k += .7) { const py = y0 + k * (.6 + u * .6); P.set(x0 - k * .25, py, dry ? Y(.45 - k * .03, x0 | 0, py | 0) : F(.55 - k * .05 + u * .2, x0 | 0, py | 0)); }
    }
  }
  P.outline(.45, [4, 6, 2]);
  return P.done();
}

// —— a low bush / clump of grass at the field's edge ——
export function bush(seed = 2, w = 40, h = 22) {
  const P = new PX(w, h), R = mulberry(seed), G = ramp(['#0e180a', '#1a2a12', '#283e1a', '#3a5424', '#506a30'], .3);
  for (let i = 0; i < 9; i++) { const cx = 5 + R() * (w - 10), cy = h - 4 - R() * (h * .5), r = 4 + R() * 6; P.ellipse(cx, cy, r * 1.2, r, (x, y, dx, dy) => G(.6 - dy * .3 - dx * .1 + (h2(x, y, seed) - .5) * .3, x, y)); }
  P.outline(.4, [4, 6, 2]);
  return P.done();
}

// —— bamboo goal: two posts and a crossbar ——
export function goal(scene, x, z, ry = 0) {
  const B = new THREE.MeshStandardMaterial({ color: '#8a7a48', roughness: .8 }), g = new THREE.Group();
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.055, .065, 2.0, 7).translate(0, 1.0, 0), B); p.position.set(0, 0, s * 2.4); p.castShadow = true; g.add(p); }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 4.95, 7).rotateX(Math.PI / 2), B); bar.position.y = 1.98; bar.castShadow = true; g.add(bar);
  g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g;
}

// —— weathered plank wall (horizontal boards), optionally with pale rectangles where frames once hung ——
export function plankWall(w, h, o = {}) {
  const P = new PX(w, h), s = o.seed ?? 3, R = ramp(o.cols ?? ['#2a1c12', '#3e2a1a', '#543a24', '#6a4a30', '#7e5a3a'], .35), bw = o.bw ?? 5;
  const marks = o.marks ?? [];
  P.fill((x, y) => {
    const row = Math.floor(y / bw), yy = y % bw;
    let v = .5 + (h2(row, 0, s) - .5) * .3 + (fbm(x * .08, row * 2 + yy * .1, s) - .5) * .35;
    if (yy === bw - 1) v = .08; else if (yy === 0) v += .1;
    for (const m of marks) if (x >= m[0] && x < m[0] + m[2] && y >= m[1] && y < m[1] + m[3]) { const edge = x === m[0] || y === m[1] || x === m[0] + m[2] - 1 || y === m[1] + m[3] - 1; v += edge ? .1 : .42; }
    for (const m of marks) if (x === m[0] + (m[2] >> 1) && y === m[1] - 3) v = .95;   // the nail it hung from
    return R(v, x, y);
  });
  return P.done();
}

// —— white cloth over a mirror: vertical folds, slightly yellowed, a hem ——
export function cloth(w, h, seed = 4) {
  const P = new PX(w, h), R = ramp(['#8a8478', '#a8a294', '#c4bdac', '#dcd6c4', '#ece6d6'], .3);
  P.fill((x, y) => {
    const fold = Math.sin(x * .55 + Math.sin(y * .05 + seed) * 1.2) * .18 + Math.sin(x * 1.7 + seed) * .05;
    let v = .62 + fold - (y / h) * .1 + (fbm(x * .2, y * .1, seed) - .5) * .1; if (y > h - 3) v -= .2;
    if (y < 2) v += .1;
    return R(v, x, y);
  });
  return P.done();
}
// —— the mirror once the cloth is off: dark, greenish, a highlight streak ——
export function mirrorGlass(w, h) {
  const P = new PX(w, h), R = ramp(['#0a100e', '#141e1a', '#1e2c26', '#2c3e36', '#4a5e54'], .3);
  P.fill((x, y) => { let v = .3 + (y / h) * .2 + (fbm(x * .1, y * .1, 7) - .5) * .2; if (Math.abs((x - y * .4) - w * .3) < 2) v += .4; return R(v, x, y); });
  return P.done();
}

// —— small props (billboards) ——
export function rattanChair() {
  const P = new PX(26, 30), R = ramp(['#2a1a0c', '#4a3018', '#6e4c26', '#8e6a38', '#a8844a'], .3);
  P.poly([[3, 2], [8, 2], [8, 17], [3, 17]], (x, y) => R(.55 + (((x + y) % 3) ? 0 : -.2), x, y));   // back
  P.poly([[3, 15], [23, 15], [23, 19], [3, 19]], (x, y) => R(.7 + (((x * 2 + y) % 3) ? 0 : -.2), x, y));   // seat
  for (const lx of [4, 21]) P.rect(lx, 19, 2, 11, R(.35, 0, 0));
  P.poly([[19, 9], [24, 9], [24, 16], [19, 16]], (x, y) => R(.5, x, y));   // arm
  P.outline(.35, [10, 6, 2]);
  return P.done();
}
export function table() {
  const P = new PX(34, 22), W = ramp(['#8a8476', '#aaa292', '#cac2ae', '#e2dcc8'], .3), Wd = ramp(['#1e120a', '#34200e', '#4a3018'], .3);
  P.rect(2, 4, 30, 2, W(.8, 0, 0));
  for (let x = 1; x < 33; x++) for (let y = 6; y < 11; y++) if (!((x + (y % 2) * 2) % 4 === 0 && y === 10)) P.set(x, y, W(.6 - (y - 6) * .06 + ((x + y) % 3 ? 0 : -.08), x, y));   // lace taplak
  for (let x = 1; x < 33; x += 2) P.set(x, 11, W(.5, 0, 0));
  for (const lx of [4, 28]) P.rect(lx, 11, 2, 11, Wd(.5, 0, 0));
  P.outline(.35, [10, 6, 2]);
  return P.done();
}
export function teplok() {   // returns {c, e}: glass chimney lamp
  const P = new PX(10, 18), E = new PX(10, 18), G = ramp(['#2a2418', '#5a4e30', '#8a7a48', '#b4a46a'], .3);
  P.ellipse(5, 15, 4, 2.5, (x, y, dx, dy) => G(.6 - dy * .3, x, y));       // brass reservoir
  for (let y = 4; y < 13; y++) for (let x = 3; x < 7; x++) { const c = y > 7 && y < 11 && x > 3 && x < 6 ? [255, 210, 120] : [180, 190, 170]; P.set(x, y, c); if (y > 7 && y < 11 && x > 3 && x < 6) E.set(x, y, [255, 200, 110]); }
  P.outline(.35, [10, 6, 2]);
  return { c: P.done(), e: E.done() };
}
export function clock() {
  const P = new PX(16, 16), F = ramp(['#1e120a', '#3a2412', '#5a3a1e'], .3);
  P.ellipse(8, 8, 7.5, 7.5, (x, y, dx, dy) => Math.hypot(dx, dy) > .8 ? F(.6 - dy * .3, x, y) : [214, 206, 186]);
  P.line(8, 8, 8, 3, [20, 14, 10]); P.line(8, 8, 11, 9, [20, 14, 10]);
  for (const [x, y] of [[8, 2], [14, 8], [8, 14], [2, 8]]) P.set(x, y, [60, 50, 40]);
  return P.done();
}
export function toples() {
  const P = new PX(10, 12), G = ramp(['#4a5048', '#6a7268', '#8e968a', '#b4bcae'], .3);
  P.rect(2, 1, 6, 2, [120, 40, 30]);
  P.ellipse(5, 7, 4, 4.5, (x, y, dx, dy) => (dy > -.2 && Math.abs(dx) < .7) ? [196, 150, 80] : G(.6 - dx * .3, x, y));   // kue inside
  P.outline(.3, [10, 6, 2]);
  return P.done();
}
// a pair of green flip-flops, seen from above (laid flat on the ground)
export function sandals(dusty = false) {
  const P = new PX(20, 16), G = ramp(dusty ? ['#163e22', '#205632', '#2c6c40', '#3e8252'] : ['#0e3a1c', '#16562a', '#22743a', '#34904c'], .3);
  for (const [ox, oy, a] of [[2, 1, .15], [10, 2, -.12]]) {
    P.ellipse(ox + 3.5, oy + 6.5, 3.2, 6.2, (x, y, dx, dy) => G(.6 - dy * .2 + dx * .1, x, y));
    P.line(ox + 3, oy + 2, ox + 1, oy + 6, [210, 210, 200]); P.line(ox + 4, oy + 2, ox + 6, oy + 6, [210, 210, 200]);
  }
  if (dusty) for (let i = 0; i < 12; i++) { const x = (h2(i, 1, 3) * 20) | 0, y = (h2(i, 2, 3) * 16) | 0; if (P.get(x, y)) P.set(x, y, [120, 104, 80]); }
  return P.done();
}

// —— Laras's house: plank walls on a low plinth, clay-tile gable roof, a front teras with two posts, a door (closed/open) ——
export function rumahKayu(o = {}) {
  const g = new THREE.Group(), W = o.w ?? 7, D = o.d ?? 5.5, H = 2.7;
  const wall = mat(plankWall(96, 96, { seed: 6, cols: ['#2a2a1e', '#3c3e2c', '#52563c', '#6a6e4e', '#808462'] }), { rough: .95 });   // old green paint over wood
  const beam = mat(woodPlanks(48, 48, { pw: 48, len: 96, seed: 6, nails: false, cols: ['#1a0f0b', '#2a1a12', '#3e2618', '#533420'] }));
  const tile = mat(genteng(96, 96, { seed: 7 }), { rough: .9 });
  const plinth = box(W + .4, .4, D + .4, mat(woodPlanks(48, 48, { seed: 9, cols: ['#2a2622', '#3c3832', '#4e4a42', '#625c52'] }))); g.add(plinth);
  const body = box(W, H, D, wall); body.position.y = .4; g.add(body);
  // gable roof (ridge along x)
  const rh = 1.7, ov = .55, sl = Math.hypot(D / 2 + ov, rh + ov * rh / (D / 2));
  for (const s of [-1, 1]) { const pg = new THREE.BoxGeometry(W + 1.0, .12, sl); pg.translate(0, 0, s * sl / 2); const m = mesh(pg, tile); m.rotation.x = s * Math.atan2(rh, D / 2); m.position.set(0, .4 + H + rh + .05, 0); g.add(m); }
  const tri = new THREE.Shape([new THREE.Vector2(-D / 2, 0), new THREE.Vector2(D / 2, 0), new THREE.Vector2(0, rh)]);
  for (const s of [-1, 1]) { const tg = new THREE.ShapeGeometry(tri); tg.rotateY(Math.PI / 2 * s); tg.translate(s * W / 2, .4 + H, 0); g.add(mesh(tg, wall)); }
  // teras: floor, two posts, a lean-to roof
  const tf = box(W, .35, 1.8, beam); tf.position.set(0, 0, D / 2 + .9); g.add(tf);
  for (const x of [-W / 2 + .2, W / 2 - .2]) { const p = box(.16, 2.5, .16, beam); p.position.set(x, .35, D / 2 + 1.65); g.add(p); }
  const tr = mesh(new THREE.BoxGeometry(W + .6, .1, 2.3), tile); tr.position.set(0, 2.95, D / 2 + 1.05); tr.rotation.x = .2; g.add(tr);
  // door (left of centre), windows
  const door = new THREE.Group(); door.position.set(-W * .18 - .5, .4, D / 2 + .03); g.add(door);
  const leaf = box(1.0, 2.0, .06, beam); leaf.position.x = .5; door.add(leaf);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.0), new THREE.MeshBasicMaterial({ color: '#0c0806' })); dark.position.set(-W * .18, 1.4, D / 2 + .01); g.add(dark);
  const wins = [];
  for (const x of [W * .2, W * .38]) { const q = windowQuad(.8, 1.0); q.position.set(x, 1.75, D / 2 + .02); g.add(q); wins.push(q); }
  g.position.set(o.x ?? 0, 0, o.z ?? 0); g.rotation.y = o.ry ?? 0;
  g.userData = { door, wins, doorAt: new THREE.Vector3(-W * .18, 0, D / 2 + .6) };
  return g;
}
