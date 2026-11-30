// Pixel people for "Sirup Merah" (Horor Nusantara style, village at dusk / lamp-lit house). 30 px per metre, side view facing right.
// Dimas (faded blue football shirt no. 7), Laras (pink flowered daster, a long braid, a tray with ONE glass of red syrup),
// Riko (mustard sleeveless shirt), the other players (running). Red syrup is the only saturated colour on anyone.
import * as THREE from 'three';
import { PX, ramp, hex, texOf, billboard, blob } from './px.js';

export const SPX = 1 / 30;
const C = {
  skin: ramp(['#4e2e1c', '#74482e', '#9a6640', '#bc8458', '#d6a274'], .22),
  skinL: ramp(['#6a4430', '#946446', '#b8845e', '#d6a47c', '#ecc49c'], .22),   // Laras as Dimas sees her: lighter, smoother
  hair: ramp(['#060506', '#121012', '#201c1e', '#302a2a'], .22),
  blue: ramp(['#1a2634', '#283a4e', '#3a5068', '#52687e', '#6a8094'], .22),
  mustard: ramp(['#3a2e10', '#5a4818', '#7a6424', '#968034', '#ae9848'], .22),
  shorts: ramp(['#0c0e12', '#181b22', '#242832', '#323844'], .22),
  daster: ramp(['#5a3a40', '#7e525a', '#a06c74', '#c08890', '#d8a8ac'], .22),
  tray: ramp(['#3a3c40', '#6a6e74', '#a4a8ae', '#cdd0d4'], .22),
  red: ramp(['#5a0808', '#8a0e0e', '#b81a14', '#e02a1e', '#ff5a3a'], .22),
  white: ramp(['#7a7a76', '#a8a8a2', '#d2d0c8', '#f0eee6'], .22),
  maroon: ramp(['#2a0c0e', '#46161a', '#622226', '#7e3030'], .22),
  green: ramp(['#0e2a16', '#184424', '#225e32', '#2e7840'], .22),
};
const INK = hex('#0e0a0c'), MOUTH = hex('#5a2420');

function glass(P, x, y, E) {   // a gelas belimbing of red syrup: 3×6 px, ice at the top, a highlight
  for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) P.set(x + i, y + j, j === 0 ? C.white(.8, 0, 0) : C.red(.75 - j * .06 - i * .08, x + i, y + j));
  P.set(x, y + 1, C.white(.95, 0, 0)); P.set(x + 2, y + 5, C.red(.3, 0, 0));
}
function head(P, hx, hy, o = {}) {
  const S = o.skin ?? C.skin;
  P.ellipse(hx, hy, 4.8, 5.4, (x, y, dx, dy) => S(.62 - dy * .2 - (dx < -.3 ? .12 : 0), x, y));
  P.set(hx + 5, hy + 1, S(.5, 0, 0));                                                                    // nose
  if (o.hair === 'braid') {
    P.ellipse(hx - 1, hy - 2, 5.4, 4.6, (x, y, dx, dy) => (dy < .1 || dx < -.2) ? C.hair(.5 - dy * .2 + (dx > .4 ? .1 : 0), x, y) : null);
    for (let k = 0; k < 15; k++) { const bx = hx - 5 - (k > 8 ? 1 : 0), by = hy + 2 + k; P.set(bx, by, C.hair(k % 3 === 0 ? .2 : .5, 0, 0)); P.set(bx + 1, by, C.hair(k % 3 === 1 ? .25 : .45, 0, 0)); }
    P.set(hx - 5, hy + 17, [150, 40, 40]);                                                                // the braid's tie
  } else if (o.hair === 'spiky') {
    P.ellipse(hx - 1, hy - 3, 5.2, 3.6, (x, y, dx, dy) => (dy < .2 || dx < -.4) ? C.hair(.45 - dy * .2, x, y) : null);
    for (const [x, y] of [[hx - 3, hy - 8], [hx, hy - 9], [hx + 2, hy - 8]]) P.set(x, y, C.hair(.4, 0, 0));
  } else {
    P.ellipse(hx - 1, hy - 3, 5.2, 3.4, (x, y, dx, dy) => (dy < .25 || dx < -.45) ? C.hair(.5 - dy * .2, x, y) : null);
  }
  const ey = hy - (o.tilt ? 1 : 0);
  P.set(hx + 3, ey, INK); if (o.lash) P.set(hx + 3, ey - 1, INK);
  if (o.smile) { P.set(hx + 3, hy + 3, MOUTH); P.set(hx + 4, hy + 2, MOUTH); } else P.set(hx + 4, hy + 3, MOUTH);
  if (o.blush) P.set(hx + 2, hy + 2, [214, 130, 120]);
}

// —— standing / walking / reaching / holding: body centre x 17, ground y 51 ——
function standing(P, E, p) {
  const shirt = p.shirt, legs = p.pose;
  const pants = p.pants ?? C.shorts, sk = p.skin ?? C.skin;
  // legs (and feet)
  const L = legs === 'walk1' ? [[[14, 33], [18, 33], [14, 49], [10, 49]], [[16, 33], [20, 33], [24, 49], [20, 49]]]
    : legs === 'walk2' ? [[[14, 33], [18, 33], [17, 49], [13, 49]], [[16, 33], [20, 33], [20, 49], [16, 49]]]
    : [[[13, 33], [17, 33], [16, 49], [13, 49]], [[17, 33], [21, 33], [21, 49], [17, 49]]];
  L.forEach((q, i) => {
    P.poly(q, (x, y) => (p.dress ? sk(.5 - i * .05, x, y) : (y < 41 ? pants(.55 - i * .1, x, y) : sk(.5 - i * .08, x, y))));
    const fx = Math.round(q[3][0]), fy = 49; P.rect(fx, fy, 5, 2, p.dress ? C.maroon(.5, 0, 0) : sk(.35, 0, 0));
  });
  // torso (shirt) or daster down to the shin
  if (p.dress) P.poly([[11, 17], [22, 17], [24 + (legs === 'walk1' ? 2 : 0), 45], [9, 45]], (x, y) => C.daster(.62 - (x - 9) * .012 - (y - 17) * .006 + (((x * 7 + y * 3) % 11 === 0) ? .3 : 0), x, y));
  else {
    P.poly([[11, 17], [22, 17], [22, 35], [11, 35]], (x, y) => shirt(.62 - (x - 11) * .015 - (y - 17) * .008, x, y));
    if (p.number) { for (const [x, y] of [[12, 21], [13, 21], [14, 21], [14, 22], [13, 23], [13, 24]]) P.set(x, y, C.white(.85, 0, 0)); }
  }
  // the arm in front, by pose
  const sleeve = p.sleeveless ? sk : (p.dress ? C.daster : shirt);
  const arm = (pts, handX, handY) => { for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n, c = i === 0 && k < n * .6 ? sleeve : sk; P.set(x, y, c(.55, x | 0, y | 0)); P.set(x + 1, y, c(.4, x | 0, y | 0)); P.set(x, y + 1, c(.4, x | 0, y | 0)); } } P.rect(handX, handY, 2, 2, sk(.55, 0, 0)); };
  if (p.carry === 'tray') {
    arm([[18, 19], [19, 26], [25, 27]], 25, 26);
    P.ellipse(27, 28, 6.5, 1.3, (x, y, dx) => C.tray(.75 - dx * .2, x, y));
    glass(P, 26, 21);
  } else if (p.carry === 'glass') {
    arm([[18, 19], [19, 27], [23, 26]], 23, 25); glass(P, 24, 20);
  } else if (p.pose === 'reach') {
    arm([[18, 19], [24, 17], [30, 14]], 30, 13);
  } else if (p.pose === 'walk1') arm([[18, 19], [21, 26], [22, 32]], 22, 32);
  else if (p.pose === 'walk2') arm([[17, 19], [16, 26], [14, 31]], 13, 31);
  else if (p.hands) { arm([[17, 19], [17, 26], [19, 30]], 19, 29); }
  else arm([[18, 19], [18, 26], [18, 32]], 18, 32);
  head(P, 17 + (p.leanH ?? 0), 10, { hair: p.hair, smile: p.smile, skin: p.headSkin ?? sk, lash: p.dress, blush: p.dress });
}
// —— crouching to offer the glass (Laras) ——
function crouch(P, E, p) {
  P.poly([[9, 37], [25, 37], [26, 48], [8, 48]], (x, y) => C.daster(.6 - (y - 37) * .015 + (((x * 7 + y * 3) % 11 === 0) ? .3 : 0), x, y));   // folded legs under the daster
  P.rect(9, 48, 5, 2, C.maroon(.5, 0, 0)); P.rect(20, 48, 5, 2, C.maroon(.5, 0, 0));
  P.poly([[10, 25], [20, 25], [21, 40], [10, 40]], (x, y) => C.daster(.62 - (x - 10) * .012, x, y));
  for (let k = 0; k <= 10; k++) { const x = 18 + k * .9, y = 28 + k * .3; P.set(x, y, C.skinL(.55, 0, 0)); P.set(x, y + 1, C.skinL(.4, 0, 0)); }
  P.rect(27, 30, 2, 2, C.skinL(.55, 0, 0)); glass(P, 27, 24);
  head(P, 16, 19, { hair: 'braid', smile: true, skin: C.skinL, lash: true, blush: true });
}
// —— sitting on the ground, legs out to the right (Dimas, Riko); butt at x 12, ground y 51 ——
function sitting(P, E, p) {
  const sk = C.skin, shirt = p.shirt, lean = p.lean ?? 0;
  P.poly([[10, 44], [22, 45], [22, 50], [10, 51]], (x, y) => C.shorts(.55 - (y - 44) * .04, x, y));
  P.poly([[22, 46], [32, 47], [32, 50], [22, 50]], (x, y) => sk(.5 - (y - 46) * .05, x, y));
  P.rect(32, 43, 3, 7, sk(.45, 0, 0)); P.set(34, 43, sk(.6, 0, 0));
  P.poly([[8, 44], [17, 44], [17 + lean, 27], [9 + lean, 26]], (x, y) => shirt(.62 - (x - 8) * .015 - (y - 26) * .008, x, y));
  if (p.number) for (const [x, y] of [[10, 30], [11, 30], [12, 30], [12, 31], [11, 32], [11, 33]]) P.set(x + lean, y, C.white(.85, 0, 0));
  const sleeve = p.sleeveless ? sk : shirt;
  const line = (x0, y0, x1, y1, c0 = .5) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n, c = k < n * .35 ? sleeve : sk; P.set(x, y, c(c0, 0, 0)); P.set(x + 1, y, c(c0 - .12, 0, 0)); } };
  const sx = 14 + lean, sy = 28;
  if (p.hold === 'drink') { line(sx, sy, sx + 2, sy + 6); line(sx + 2, sy + 6, sx + 5, sy - 4); glass(P, sx + 5, sy - 11); }
  else if (p.hold) { line(sx, sy, sx + 1, sy + 7); line(sx + 1, sy + 7, sx + 7, sy + 6); glass(P, sx + 7, sy); }
  else { line(sx, sy, sx + 5, sy + 13); P.rect(sx + 5, sy + 13, 2, 2, sk(.55, 0, 0)); }
  head(P, 13 + lean, 20 - (p.hold === 'drink' ? 1 : 0), { hair: p.hair, smile: p.smile, tilt: p.hold === 'drink' });
  if (p.laugh) { P.set(18 + lean, 23, MOUTH); P.set(17 + lean, 23, MOUTH); }
}
// —— a running player ——
function runner(P, E, p) { standing(P, E, { ...p, pose: p.f ? 'walk1' : 'walk2' }); }

// —— atlases ——
function atlas(table, draw, FW, FH) {
  const names = Object.keys(table), n = names.length;
  const P = new PX(FW * n, FH), E = new PX(FW * n, FH);
  names.forEach((k, i) => {
    const p1 = new PX(FW, FH), e1 = new PX(FW, FH);
    draw(p1, e1, table[k]); p1.outline(.3, [10, 8, 14]);
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const c = p1.get(x, y); if (c) P.set(i * FW + x, y, c); const e = e1.get(x, y); if (e) E.set(i * FW + x, y, e); }
  });
  const canvas = P.done(), tex = texOf(canvas), em = texOf(E.done());
  for (const t of [tex, em]) t.repeat.set(1 / n, 1);
  return { tex, em, names, n, canvas, FW, FH };
}
const D = { shirt: C.blue, number: 1 }, Rk = { shirt: C.mustard, sleeveless: 1, hair: 'spiky' };
const Lr = { dress: 1, hair: 'braid', skin: C.skinL, smile: 1 };
const drawPerson = (P, E, p) => (p.kind === 'sit' ? sitting : p.kind === 'crouch' ? crouch : standing)(P, E, p);
export const TABLES = {
  dimas: { sit: { ...D, kind: 'sit' }, sitHold: { ...D, kind: 'sit', hold: 1, smile: 1 }, sitDrink: { ...D, kind: 'sit', hold: 'drink' }, sitWait: { ...D, kind: 'sit', lean: 1 },
    stand: { ...D, pose: 'stand' }, walk1: { ...D, pose: 'walk1' }, walk2: { ...D, pose: 'walk2' }, reach: { ...D, pose: 'reach' } },
  riko: { sit: { ...Rk, kind: 'sit' }, sitTease: { ...Rk, kind: 'sit', lean: 2, smile: 1 }, sitLaugh: { ...Rk, kind: 'sit', laugh: 1 }, sitHold: { ...Rk, kind: 'sit', hold: 1, smile: 1 } },
  laras: { walk1: { ...Lr, pose: 'walk1', carry: 'tray' }, walk2: { ...Lr, pose: 'walk2', carry: 'tray' }, crouch: { ...Lr, kind: 'crouch' }, stand: { ...Lr, pose: 'stand', hands: 1 },
    standGlass: { ...Lr, pose: 'stand', carry: 'glass' }, walkIn1: { ...Lr, pose: 'walk1' }, walkIn2: { ...Lr, pose: 'walk2' } },
  pemain: { a1: { shirt: C.maroon, f: 1 }, a2: { shirt: C.maroon }, b1: { shirt: C.green, f: 1 }, b2: { shirt: C.green }, c1: { shirt: ramp(['#3a3a36', '#5a5a52', '#7a7a70', '#9a9a8e']), f: 1, sleeveless: 1 }, c2: { shirt: ramp(['#3a3a36', '#5a5a52', '#7a7a70', '#9a9a8e']), sleeveless: 1 } },
};
const DRAW = { dimas: drawPerson, riko: drawPerson, laras: drawPerson, pemain: runner };
const SIZE = { dimas: [40, 52], riko: [40, 52], laras: [40, 52], pemain: [34, 52] };
const CACHE = {};
export function atlasOf(kind) { if (!CACHE[kind]) { const [w, h] = SIZE[kind]; CACHE[kind] = atlas(TABLES[kind], DRAW[kind], w, h); } return CACHE[kind]; }

export function makeSprite(kind, o = {}) {
  const A = atlasOf(kind), tex = A.tex.clone(), em = A.em.clone(); tex.needsUpdate = em.needsUpdate = true;
  const mesh = billboard(tex, A.FW * SPX, A.FH * SPX, { em, emCol: '#ffffff', emI: o.emI ?? 2.4, shadow: o.shadow ?? true });
  mesh.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = min(outgoingLight, diffuseColor.rgb * 1.35 + totalEmissiveRadiance);\n#include <opaque_fragment>'); };
  mesh.material.customProgramCacheKey = () => 'cap';
  const root = new THREE.Group(); root.add(mesh);
  let sh = null; if (o.blob !== false) { sh = blob(A.FW * SPX * .45, .55); sh.position.y = .015; root.add(sh); }
  const S = {
    root, mesh, kind, blob: sh,
    frame(name) { const i = A.names.indexOf(name); if (i < 0) throw new Error(kind + ' frame ' + name); tex.offset.x = em.offset.x = i / A.n; return S; },
    face(cam, flip = false) { root.rotation.y = Math.atan2(cam.position.x - root.position.x, cam.position.z - root.position.z); mesh.scale.x = flip ? -1 : 1; return S; },
  };
  return S;
}
