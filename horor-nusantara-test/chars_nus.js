// Pixel characters for "Horor Nusantara": Bayu (sarong, peci, kerosene teplok lamp) and the white figure under the banyan.
// Drawn per pixel like the base style's chars.js (3/4 view facing right for Bayu, front view for the figure), packed into atlases.
import * as THREE from 'three';
import { PX, ramp, hex, texOf, billboard, blob } from './px.js';

export const SPX = 1 / 30;   // character pixel → metres

const C = {
  skin: ramp(['#5e3a26', '#83553a', '#a8724c', '#c99066'], .22),          // sawo matang
  peci: ramp(['#08080c', '#15151c', '#25252f', '#3a3a46'], .22),
  hair: ramp(['#0a0808', '#171212', '#261d1b'], .22),
  lhair: ramp(['#08090c', '#15181e', '#262b33', '#3c434c', '#58616a'], .22),   // the figure's hair: cold sheen so it reads in the dark
  lurik: ramp(['#1e1712', '#33271c', '#4b3a28', '#665038'], .22),        // dark striped lurik shirt
  sarong: ramp(['#4a300a', '#7a5412', '#a8781e', '#cf9e2e', '#e8c04a'], .22), // turmeric-yellow checked sarong
  brass: ramp(['#3e2a10', '#7a5a24', '#b88c3e', '#e6c26a'], .22),
  glass: ramp(['#ff8a1c', '#ffc14a', '#ffe79a', '#fffbe6'], .22),
  oil: ramp(['#203028', '#36503e', '#5a7a5e'], .22),
  dress: ramp(['#4a524c', '#7d877f', '#aeb8ae', '#d2d9cf', '#eef2ea'], .22),
  stain: ramp(['#3a3226', '#5a4a36', '#76644a'], .22),
  pale: ramp(['#6f7f74', '#98a89a', '#bccabd'], .22),
};
const INK = hex('#120c10');

// —— Teplok: brass foot + green kerosene reservoir + tall glass chimney with the flame inside ——
function teplok(P, E, x, y, lit = 1) {
  // chimney (3 px wide, 7 tall), y = top
  for (let j = 0; j < 7; j++) for (let i = 0; i < 3; i++) {
    const edge = i !== 1, fy = j - 3.6, f = lit * (1.3 - Math.abs(fy) * .28 - (edge ? .45 : 0));
    if (lit > .05 && f > .3) { const c = C.glass(Math.min(.99, f * .8), x + i, y + j); P.set(x + i, y + j, c); E && E.set(x + i, y + j, c); }
    else P.set(x + i, y + j, edge ? hex('#5a5048') : hex('#3a3430'));
  }
  P.rect(x - 1, y + 7, 5, 1, C.brass(.8, 0, 0));                 // collar
  for (let j = 0; j < 3; j++) for (let i = -1; i < 4; i++) P.set(x + i, y + 8 + j, C.oil(.75 - j * .25 - (i === -1 ? .2 : 0), x + i, y + j));
  P.rect(x - 2, y + 11, 7, 1, C.brass(.55, 0, 0));               // foot
  P.set(x - 1, y + 12, C.brass(.3, 0, 0)); P.set(x + 3, y + 12, C.brass(.3, 0, 0));
}

// —— Bayu —— (p: {step 0..3 | null, bob, lit, blink, look})
function drawBayu(P, E, p) {
  const by = p.bob || 0, top = 17 + by;
  // feet (bare, sandals)
  const st = p.step ?? -1;
  const feet = st < 0 ? [[13, 0], [18, 0]] : [[[11, 0], [20, -1]], [[14, -1], [17, 0]], [[20, -1], [11, 0]], [[17, 0], [14, -1]]][st];
  feet.forEach(([fx, fy], i) => { P.rect(fx, 45 + fy, 4, 2, C.skin(i ? .45 : .6, 0, 0)); P.rect(fx, 47 + fy, 5, 1, C.peci(.3, 0, 0)); });
  // sarong: waist to ankle, slight flare, checks
  const sT = top + 10, sB = 45, hem = st < 0 ? 0 : (st % 2 ? 1 : -1);
  P.poly([[11, sT], [22, sT], [24 + hem, sB], [10 - hem, sB]], (x, y) => {
    const u = (y - sT) / (sB - sT), l = 11 - (1 + hem) * u, r = 22 + (2 + hem) * u, s = (x - l) / (r - l);
    let v = .66 - s * .42 + (1 - u) * .08;
    const cx = ((x + 1) % 6), cy = ((y - sT) % 6);
    if (cx === 0 || cy === 0) v -= .3; else if (cx === 3 || cy === 3) v -= .12;   // checked weave
    if ((x + (y >> 1)) % 7 === 0 && u > .3) v -= .1;                               // folds
    return C.sarong(v, x, y);
  });
  P.rect(11, sT, 12, 2, C.sarong(.35, 0, 0)); P.set(20, sT + 2, C.sarong(.25, 0, 0)); P.set(20, sT + 3, C.sarong(.2, 0, 0));  // rolled waist knot
  // lurik shirt
  P.poly([[11, top], [22, top], [23, sT], [10, sT]], (x, y) => { const s = (x - 10) / 13; let v = .72 - s * .45; if (x % 3 === 0) v -= .2; return C.lurik(v, x, y); });
  P.set(21, top + 1, C.lurik(.1, 0, 0)); P.set(21, top + 4, C.brass(.7, 0, 0)); P.set(21, top + 7, C.brass(.7, 0, 0));
  // neck + head
  P.rect(15, top - 2, 4, 3, C.skin(.4, 0, 0));
  const hx = 17 + (p.look || 0), hy = 10 + by;
  P.ellipse(hx, hy, 5, 5.4, (x, y, dx, dy) => C.skin(.62 - dx * .12 - dy * .25 + (dx > .6 ? -.2 : 0), x, y));
  // peci: flat-topped black cap
  for (let y = hy - 6; y < hy - 1; y++) for (let x = hx - 5; x <= hx + 4; x++) { const edge = y === hy - 6 && (x === hx - 5 || x === hx + 4); if (!edge) P.set(x, y, C.peci(y === hy - 5 ? .85 : .45 - (x - hx) * .04, x, y)); }
  P.rect(hx - 5, hy - 2, 10, 1, C.peci(.15, 0, 0));
  // hair at the side and back of the head
  for (let y = hy - 1; y < hy + 3; y++) { P.set(hx - 5, y, C.hair(.5, 0, y)); P.set(hx - 4, y, C.hair(.3, 0, y)); }
  // eyes, brow, nose, mouth (3/4, facing right)
  const ey = hy + 1;
  if (p.blink) { P.set(hx + 2, ey, C.skin(.2, 0, 0)); P.set(hx - 1, ey, C.skin(.2, 0, 0)); }
  else { P.set(hx + 2, ey, INK); P.set(hx + 2, ey - 1, hex('#2a2020')); P.set(hx - 1, ey, INK); P.set(hx - 1, ey - 1, hex('#2a2020')); }
  P.rect(hx + 1, ey - 2, 3, 1, C.hair(.4, 0, 0));
  P.set(hx + 5, ey + 1, C.skin(.45, 0, 0)); P.set(hx + 2, ey + 3, C.skin(.15, 0, 0));
  // front arm holding the teplok out ahead
  const sl = pts => pts.forEach(([x, y]) => { P.set(x, y, C.lurik(.6, x, y)); P.set(x, y + 1, C.lurik(.3, x, y)); });
  sl([[22, top + 1], [23, top + 2], [24, top + 4], [25, top + 6], [26, top + 7]]);
  P.rect(26, top + 8, 2, 2, C.skin(.6, 0, 0));
  teplok(P, E, 27, top - 2, p.lit ?? 1);
  // back hand
  P.set(9, top + 9, C.skin(.35, 0, 0)); P.set(9, top + 10, C.skin(.25, 0, 0));
}

// —— The white figure —— long unbound hair over the face, white shroud-like dress, no feet, eyes that catch red
function drawFigure(P, E, p) {
  const red = p.red !== false;
  // dress: shoulders to the ground, ragged hem, stains near the hem
  const top = 15, bot = 55;
  P.poly([[13, top], [21, top], [24, top + 3], [27, bot], [7, bot], [10, top + 3]], (x, y) => {
    const u = (y - top) / (bot - top), l = 11 - 4 * u, r = 23 + 4 * u, s = (x - l) / (r - l);
    let v = .78 - Math.abs(s - .45) * .55 + (1 - u) * .05;
    if ((x + (y >> 2)) % 6 === 0 && u > .15) v -= .16;                                // long folds
    const c = (u > .7 && ((x * 13 + y * 7) % 11) < 3) ? C.stain(.5 + (x % 3) * .2, x, y) : C.dress(v, x, y);
    E && u < .9 && E.set(x, y, c);
    return c;
  });
  for (let y = bot - 2; y <= bot; y++) for (let x = 0; x < 34; x++) if ((x * 7 + y * 3) % 5 < 2) { P.set(x, y, [0, 0, 0], 0); E && E.set(x, y, [0, 0, 0], 0); }   // ragged hem
  // arms hanging, long pale fingers
  for (let y = top + 2; y < top + 20; y++) { P.set(10, y, C.dress(.55, 10, y)); P.set(24, y, C.dress(.35, 24, y)); }
  for (const x of [9, 10, 24, 25]) for (let y = top + 20; y < top + 23 + (x % 2); y++) P.set(x, y, C.pale(.5, x, y));
  // head (pale), mostly hidden by hair
  P.ellipse(17, 9, 5, 5.6, (x, y, dx, dy) => { const c = C.pale(.6 - dy * .2, x, y); E && E.set(x, y, c); return c; });
  // hair: from crown down past the waist, parted only by a narrow gap over the face
  for (let x = 11; x <= 23; x++) {
    const len = (x > 13 && x < 21 ? 22 : 31) + ((x * 5) % 6);
    for (let y = 2; y < len; y++) {
      const gap = x >= 16 && x <= 18 && y > 6 && y < 13;   // the slit where the face shows
      if (gap) continue;
      if (y < 4 && (x < 12 || x > 22)) continue;
      const strand = ((x * 3 + (y >> 2)) % 4 === 0);
      const edge = x === 11 || x === 23 || y === 2 || (y === 3 && (x < 13 || x > 21));
      const c = C.lhair(edge ? .85 : strand ? .62 : .18 + (y / len) * .15 + ((x + y) % 5 === 0 ? .15 : 0), x, y);
      P.set(x, y, c); if (E && (edge || strand)) E.set(x, y, c.map(v => v * .7 | 0));
    }
  }
  // eyes in the slit
  const eye = red ? [255, 36, 24] : [30, 24, 28];
  for (const ex of [16, 18]) { P.set(ex, 9, eye); if (red) E && E.set(ex, 9, eye); }
}

function atlas(table, draw, FW, FH) {
  const names = Object.keys(table), n = names.length;
  const P = new PX(FW * n, FH), E = new PX(FW * n, FH);
  names.forEach((k, i) => {
    const p1 = new PX(FW, FH), e1 = new PX(FW, FH);
    draw(p1, e1, table[k]); p1.outline(.3, [12, 8, 12]);
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const c = p1.get(x, y); if (c) P.set(i * FW + x, y, c); const e = e1.get(x, y); if (e) E.set(i * FW + x, y, e); }
  });
  const tex = texOf(P.done()), em = texOf(E.done());
  for (const t of [tex, em]) t.repeat.set(1 / n, 1);
  return { tex, em, names, n };
}

const BAYU = {
  idle0: {}, idle1: { bob: 1 }, blink: { blink: 1 },
  w0: { step: 0 }, w1: { step: 1, bob: -1 }, w2: { step: 2 }, w3: { step: 3, bob: -1 },
  dim: { lit: .35 }, out: { lit: 0 },
};
const FIG = { stand: {}, standDark: { red: false } };

export function makeBayu() {
  const FW = 34, FH = 50, A = atlas(BAYU, drawBayu, FW, FH);
  const mesh = billboard(A.tex, FW * SPX, FH * SPX, { em: A.em, emCol: '#ffffff', emI: 2.2 });
  const root = new THREE.Group(); root.add(mesh); root.userData.char = 'bayu';
  const sh = blob(.42, .55); sh.position.y = .015; root.add(sh);
  return {
    root, mesh,
    frame(name) { const i = A.names.indexOf(name); if (i < 0) throw new Error('frame ' + name); A.tex.offset.x = A.em.offset.x = i / A.n; },
    face(cam) { root.rotation.y = Math.atan2(cam.position.x - root.position.x, cam.position.z - root.position.z); },
    lampPos(name) {   // chimney centre of the teplok, in world space
      const p = BAYU[name] || {}, lx = (28.5 - FW / 2) * SPX, ly = (FH - (17 + (p.bob || 0) + 1.5)) * SPX;
      const v = new THREE.Vector3(lx, ly, .08); v.applyAxisAngle(new THREE.Vector3(0, 1, 0), root.rotation.y); return v.add(root.position);
    },
  };
}

// The figure: faint pale emissive (seen in the dark), casts no shadow, hovers a hand's width above the ground
export function makeFigure(o = {}) {
  const FW = 34, FH = 58, A = atlas(FIG, drawFigure, FW, FH);
  const mesh = billboard(A.tex, FW * SPX, FH * SPX, { em: A.em, emCol: o.emCol ?? '#c9dccd', emI: o.emI ?? .35, shadow: false });
  const root = new THREE.Group(); root.add(mesh); root.userData.char = 'figure';
  mesh.position.y = .1;
  return {
    root, mesh,
    frame(name) { const i = A.names.indexOf(name); A.tex.offset.x = A.em.offset.x = i / A.n; },
    face(cam) { root.rotation.y = Math.atan2(cam.position.x - root.position.x, cam.position.z - root.position.z); },
    eyePos() { const v = new THREE.Vector3(0, .1 + (FH - 9.5) * SPX, .05); v.applyAxisAngle(new THREE.Vector3(0, 1, 0), root.rotation.y); return v.add(root.position); },
  };
}
