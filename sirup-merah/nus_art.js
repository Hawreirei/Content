// Nusantara props in the base style's pixel grammar: banana plant, bamboo fence, sesajen tray, clay roof tiles,
// joglo house (tiered roof on an open pendopo), banyan tree (clustered trunk + hanging aerial roots)
import * as THREE from 'three';
import { PX, ramp, hex, h2, fbm, mulberry, texOf, billboard, glow } from './px.js';
import { mat, mesh, box, windowQuad, mats } from './kit.js';
import { bark, canopy } from './forest_art.js';

// —— Banana plant: pseudostem + broad drooping leaves, some shredded, dry brown ones hanging ——
export function banana(seed = 1, o = {}) {
  const w = 64, h = 76, P = new PX(w, h), R = mulberry(seed);
  const G = ramp(o.cols ?? ['#0a1a10', '#163320', '#23502e', '#33703e', '#4a8c50'], .3), D = ramp(['#1e140a', '#3a2814', '#5a4020', '#76582e'], .3);
  const S = ramp(['#0c140c', '#1a2a18', '#2a4024', '#3c5632'], .3);
  for (let y = 34; y < h; y++) for (let x = 29; x < 35; x++) P.set(x, y, S(.35 + (x - 29) * .08 + (h2(x, y >> 2, seed) - .5) * .2, x, y));   // stem
  const nL = 7;
  for (let i = 0; i < nL; i++) {
    const side = i % 2 ? 1 : -1, ang = (.15 + R() * .9) * side, len = 22 + R() * 12, dry = R() < .22, torn = R() < .5;
    for (let s = 0; s < len; s += .5) {
      const u = s / len, droop = u * u * (10 + R() * .1), x0 = 32 + Math.sin(ang) * s * 1.2, y0 = 36 - Math.cos(ang) * s * .7 + droop;
      P.set(x0, y0, dry ? D(.3, x0 | 0, y0 | 0) : G(.25, x0 | 0, y0 | 0));   // midrib
      const half = Math.sin(Math.PI * Math.min(1, u * 1.15)) * 6;
      for (let k = 1; k < half; k++) {
        if (torn && ((s * 2 | 0) % 5 === 0) && k > 1.5) continue;               // shredded strips
        const px = x0 + Math.cos(ang) * k * .4 * side * 0, py0 = y0 - k, py1 = y0 + k * .8;
        const col = dry ? D(.45 + u * .3 - k * .03, px | 0, py0 | 0) : G(.5 + u * .25 - k * .05 + (h2(s * 2 | 0, k, seed) - .5) * .15, px | 0, py0 | 0);
        P.set(px, py0, col); P.set(px, py1, dry ? D(.3, 0, 0) : G(.32 - k * .03, px | 0, py1 | 0));
      }
    }
  }
  P.outline(.45, [2, 5, 3]);
  return P.done();
}

// —— Bamboo fence panel (gedek-style posts with two rails), alpha between poles ——
export function bambooFence(wM, hM, seed = 3) {
  const ppm = 24, w = Math.round(wM * ppm), h = Math.round(hM * ppm), P = new PX(w, h);
  const B = ramp(['#1a160c', '#33301a', '#504a28', '#6e6638', '#8c844a'], .3);
  let x = 0, i = 0;
  while (x < w) {
    const pw = 3 + (h2(i, 0, seed) * 2 | 0), top = (h2(i, 1, seed) * 5 | 0) + (i % 2 ? 2 : 0), node = 8 + (h2(i, 2, seed) * 6 | 0);
    for (let xx = 0; xx < pw && x + xx < w; xx++) for (let y = top; y < h; y++) {
      let v = .55 - xx / pw * .35 + (xx === 0 ? .2 : 0) + (fbm(x * .2, y * .1, seed) - .5) * .25;
      if ((y - top) % node === 0) v -= .3;   // bamboo nodes
      P.set(x + xx, y, B(v, x + xx, y));
    }
    x += pw + (h2(i, 3, seed) > .6 ? 1 : 0); i++;
  }
  for (const ry of [Math.round(h * .3), Math.round(h * .72)]) for (let xx = 0; xx < w; xx++) for (let k = 0; k < 2; k++) P.set(xx, ry + k, B(k ? .25 : .7 - (h2(xx >> 3, 9, seed) * .2), xx, ry));
  return P.done();
}

// —— Sesajen: woven bamboo tray (tampah) on a banana leaf, flowers, incense sticks; returns {c, e} ——
export function sesajen() {
  const w = 34, h = 20, P = new PX(w, h), E = new PX(w, h);
  const L = ramp(['#0a1c0e', '#14361a', '#215426'], .3), T = ramp(['#3a2a12', '#5e4620', '#86662e', '#a8864a'], .3);
  P.ellipse(17, 14, 16, 5.5, (x, y) => L(.5 + (x % 4 ? 0 : -.2), x, y));                       // banana leaf
  P.ellipse(17, 13, 12, 4, (x, y, dx, dy) => T(.55 + (((x + y) % 3) ? 0 : -.18) - dy * .1, x, y));   // tampah weave
  P.ellipse(17, 13, 10, 3, (x, y) => T(.35, x, y));
  const flowers = [[11, 12, '#f2efe4'], [14, 13, '#e8d27a'], [18, 12, '#f2efe4'], [21, 13, '#d8c060'], [16, 14, '#f2efe4'], [23, 12, '#efe8d8'], [13, 11, '#e0d8c8']];
  for (const [x, y, c] of flowers) { P.set(x, y, c); P.set(x + 1, y, c); P.set(x, y - 1, hex(c).map(v => v * .8 | 0)); }
  for (const [x, y] of [[19, 13], [12, 14]]) P.set(x, y, [18, 60, 28]);                          // pandan leaves
  for (const sx of [9, 25]) { for (let y = 3; y < 12; y++) P.set(sx + ((y < 6) ? 1 : 0), y, [60, 40, 26]); P.set(sx + 1, 2, [255, 120, 40]); E.set(sx + 1, 2, [255, 120, 40]); }   // incense + embers
  P.outline(.35, [4, 8, 4]);
  return { c: P.done(), e: E.done() };
}

// —— Clay roof tiles (genteng): overlapping rounded rows ——
export function genteng(w, h, o = {}) {
  const P = new PX(w, h), s = o.seed ?? 4, R = ramp(o.cols ?? ['#140c0a', '#2a1610', '#43231a', '#5c3222', '#74432e'], .35);
  P.fill((x, y) => {
    const rh = 4, row = Math.floor(y / rh), yy = y % rh, cw = 6, xx = (x + (row % 2) * 3) % cw, id = h2(Math.floor((x + (row % 2) * 3) / cw), row, s);
    let v = .3 + id * .3 + (1 - Math.abs(xx - 2.5) / 3) * .25 + (yy === 0 ? .15 : 0); if (yy === rh - 1) v = .05;
    if (fbm(x * .1, y * .1, s) > .64) v -= .15;   // moss and soot
    return R(v, x, y);
  });
  return P.done();
}

// —— Gedek: woven split-bamboo wall, light enough that shadows read on it ——
export function gedek(w, h, seed = 2) {
  const P = new PX(w, h), R = ramp(['#6e5e3a', '#86744c', '#9c8a60', '#b09c70', '#c4b080'], .3);
  P.fill((x, y) => {
    const cx = Math.floor(x / 4), cy = Math.floor(y / 4), hor = (cx + cy) % 2 === 0, u = hor ? y % 4 : x % 4;
    let v = .6 - (u === 0 ? .16 : 0) + (h2(cx, cy, seed) - .5) * .08 + (fbm(x * .05, y * .05, seed) - .5) * .12;   // low contrast so shadows read
    return R(v, x, y);
  });
  return P.done();
}

// A rectangular frustum (for tiered roofs): bottom w0×d0, top w1×d1, height hh
function frustum(w0, d0, w1, d1, hh) {
  const g = new THREE.BoxGeometry(1, 1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const top = p.getY(i) > 0; p.setX(i, p.getX(i) * (top ? w1 : w0)); p.setZ(i, p.getZ(i) * (top ? d1 : d0)); p.setY(i, top ? hh : 0); }
  g.computeVertexNormals(); return g;
}

// —— Joglo: stone plinth, open pendopo with four soko guru pillars, closed dalem behind, two-tier roof ——
let _gedek = null; const gedekMat = () => _gedek ?? (_gedek = mat(gedek(96, 96), { rough: .95 }));
export function joglo(o = {}) {
  const g = new THREE.Group(), MM = mats();
  const tile = mat(genteng(96, 96, { seed: o.seed ?? 4 }), { rough: .9 });
  const W = o.w ?? 8, D = o.d ?? 6.5;
  g.add(box(W + .6, .45, D + .6, MM.beam));                                               // plinth
  const dalem = box(W - .6, 2.7, D * .5, gedekMat()); dalem.position.set(0, .45, -D * .22); g.add(dalem);
  for (const [x, z] of [[-W / 2 + .3, D / 2 - .3], [W / 2 - .3, D / 2 - .3], [-W / 6, D / 2 - .3], [W / 6, D / 2 - .3]]) { const p = box(.22, 2.75, .22, MM.beam); p.position.set(x, .45, z); g.add(p); }
  const win = windowQuad(.9, 1.1); win.position.set(W * .22, 1.85, -D * .22 + D * .25 + .02); g.add(win);
  const door = box(1.2, 2.0, .1, MM.beam); door.position.set(-W * .12, .45, -D * .22 + D * .25 + .03); g.add(door);
  const r1 = mesh(frustum(W + 1.4, D + 1.4, W * .5, D * .42, 1.25), tile); r1.position.y = 3.15; g.add(r1);   // penanggap
  const r2 = mesh(frustum(W * .5, D * .42, W * .3, .25, 2.2), tile); r2.position.y = 4.38; g.add(r2);        // brunjung
  g.position.set(o.x ?? 0, 0, o.z ?? 0); g.rotation.y = o.ry ?? 0; g.userData.window = win;
  return g;
}

// —— Banyan: clustered trunk, flaring roots, heavy canopy, many hanging aerial roots ——
export function beringin(scene, x, z, o = {}) {
  const R = mulberry(o.seed ?? 7), g = new THREE.Group();
  const barkM = mat(bark(48, 48, 11, o.barkCols), { rough: .95 }); barkM.color.set(o.barkTint ?? '#ffffff');
  for (let k = 0; k < 6; k++) {
    const r = .35 + R() * .35, hh = 4.6 + R() * 1.2, a = k / 6 * Math.PI * 2, d = k ? .45 + R() * .3 : 0;
    const geo = new THREE.CylinderGeometry(r * .7, r * 1.15, hh, 9, 4); geo.translate(0, hh / 2, 0); geo.rotateZ((R() - .5) * .18); geo.rotateX((R() - .5) * .18);
    const m = mesh(geo, barkM); m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); g.add(m);
  }
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + R() * .4, rg = new THREE.ConeGeometry(.2, 2.6, 6); rg.rotateZ(Math.PI / 2 + 1.25); rg.rotateY(a); rg.translate(Math.cos(a) * 1.1, .3, -Math.sin(a) * 1.1); g.add(mesh(rg, barkM)); }
  const cols = o.canopyCols ?? ['#020504', '#060d09', '#0b1610', '#112116', '#1a301e', '#24402a'];
  const cTex = [0, 1, 2].map(i => texOf(canopy(150, 104, 40 + i * 9, { n: 10, cols })));
  for (let k = 0; k < 9; k++) {
    const s = 6 + R() * 3, c = billboard(cTex[k % 3], s, s * .69, { ay: .5 });
    c.position.set((R() - .5) * 7.5, 4.4 + R() * 1.4, (R() - .5) * 3); g.add(c);
  }
  // aerial roots: thin dark strands from the canopy, a few reaching the ground
  const rootM = new THREE.MeshStandardMaterial({ color: o.rootCol ?? '#2a2620', roughness: 1 });
  for (let k = 0; k < 46; k++) {
    const rx = (R() - .5) * 6.5, rz = (R() - .5) * 3, top = 4.3 + R() * .6, len = R() < .3 ? top : 1.2 + R() * 2.6, rr = .015 + R() * .03;
    const geo = new THREE.CylinderGeometry(rr * .6, rr, len, 4); geo.translate(0, top - len / 2, 0);
    const m = new THREE.Mesh(geo, rootM); m.position.set(rx, 0, rz); m.rotation.z = (R() - .5) * .06; m.castShadow = true; g.add(m);
  }
  g.position.set(x, 0, z); scene.add(g); return g;
}
