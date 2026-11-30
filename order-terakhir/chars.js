// Pixel characters for "Order Terakhir" (Horor Nusantara style, city night). 30 px per metre, side / 3/4 view facing right.
// Motor sprites carry their riders: Rudi alone, Rudi + the passenger (sitting, leaning in, stopped), Anto on his own motor.
// People on foot: the passenger at the minimarket (on her phone / looking back), Rudi at the warung with his phone; a kampung dog.
import * as THREE from 'three';
import { PX, ramp, hex, texOf, billboard, blob } from './px.js';

export const SPX = 1 / 30;
const C = {
  skin: ramp(['#5e3a26', '#83553a', '#a8724c', '#c99066'], .22),
  hair: ramp(['#060506', '#121012', '#201c1e', '#302a2a'], .22),
  jacket: ramp(['#1e1030', '#341c52', '#4e2c78', '#6a3e9c', '#8a5ac0'], .22),        // the (fictional) app's purple
  helmet: ramp(['#1a0e2a', '#30184c', '#4a2872', '#6a3e9c', '#9a74cc'], .22),
  visor: ramp(['#06080c', '#10161e', '#1e2a36', '#3a4c5c'], .22),
  pants: ramp(['#0e1014', '#1a1d24', '#262a33', '#343944'], .22),
  hoodie: ramp(['#0e1012', '#1a1d20', '#272b2f', '#363b40', '#474d52'], .22),
  mask: ramp(['#5a6066', '#80868c', '#a6acb0', '#c6cacc'], .22),
  tote: ramp(['#4a3e2a', '#6e5e40', '#94805a', '#b4a074'], .22),
  leather: ramp(['#08080a', '#141418', '#202228', '#30333a'], .22),
  ahelm: ramp(['#101214', '#1e2226', '#2e3338', '#454b52'], .22),
  tire: ramp(['#060607', '#0e0e10', '#1a1a1e'], .22),
  rim: ramp(['#2a2c30', '#4a4e54', '#767a80', '#a4a8ac'], .22),
  maroon: ramp(['#1e0a0c', '#3a1216', '#5a1c20', '#7c2a2c', '#9e3e3a'], .22),
  navy: ramp(['#0a1020', '#14203a', '#203258', '#2e4876', '#466294'], .22),
  seat: ramp(['#060606', '#121214', '#1e1e22'], .22),
  chrome: ramp(['#3a3c40', '#6a6e74', '#a4a8ae', '#dadde0'], .22),
  dog: ramp(['#2a1a0e', '#4a3018', '#6e4a26', '#92683a', '#b08850'], .22),
  shirt: ramp(['#2a2e34', '#40464e', '#5a626c'], .22),
};
const INK = hex('#0e0a0c'), WHITE = hex('#e6dfcf'), RED = hex('#c8281e'), SWEAT = hex('#a8cce0'), MOUTH = hex('#3a1814');

// —— motor bebek, facing right; wheels at x 13 / 53, ground y = 53 ——
function motor(P, E, o = {}) {
  const body = o.body ?? C.maroon, lightOn = o.light !== false;
  for (const cx of [13, 53]) P.ellipse(cx, 44, 9, 9, (x, y, dx, dy) => { const r = Math.hypot(dx, dy); if (r > .72) return C.tire(.5 - dy * .3, x, y); if (r > .55) return C.rim(.75 - dy * .25, x, y); if (r < .16) return C.rim(.9, x, y); const a = Math.atan2(dy, dx) * 5 / Math.PI; return Math.abs(a - Math.round(a)) < .18 ? C.rim(.45, x, y) : C.tire(.2, x, y); });
  P.poly([[10, 41], [27, 41], [29, 45], [12, 46]], (x, y) => C.chrome(.5 - (y - 41) * .1, x, y));                 // exhaust
  P.poly([[6, 29], [31, 29], [33, 40], [11, 42]], (x, y) => body(.62 - (y - 29) * .035 + (y === 29 ? .2 : 0), x, y));   // rear body
  P.rect(5, 29, 2, 3, [240, 40, 30]); E && E.rect(5, 29, 2, 3, [255, 50, 30]);                                       // tail light
  P.poly([[7, 26], [31, 26], [32, 29], [7, 29]], (x, y) => C.seat(.6 - (y - 26) * .25, x, y));                       // seat
  P.poly([[30, 39], [40, 39], [40, 42], [30, 42]], (x, y) => C.seat(.4, x, y));                                      // floor
  P.poly([[36, 23], [43, 21], [47, 37], [39, 42], [33, 41]], (x, y) => body(.7 - (x - 33) * .03 - (y - 21) * .015, x, y));   // leg shield
  for (let k = 0; k < 2; k++) P.line(46 + k, 21, 53 + k, 44, C.chrome(.6 + k * .2, 0, 0));                         // fork
  P.poly([[46, 35], [58, 34], [60, 36], [47, 37]], (x, y) => body(.75, x, y));                                       // front fender
  P.poly([[45, 15], [53, 15], [56, 19], [55, 23], [46, 23]], (x, y) => body(.72 - (y - 15) * .03, x, y));         // headlight cowl
  if (lightOn) { P.rect(54, 17, 3, 3, [255, 248, 220]); E && E.rect(54, 17, 3, 3, [255, 250, 230]); } else P.rect(54, 17, 3, 3, [70, 70, 64]);
  P.rect(40, 15, 9, 1, C.seat(.6, 0, 0)); P.rect(40, 15, 2, 2, C.seat(.3, 0, 0));                                    // handlebar + grip
  P.line(47, 15, 49, 10, C.chrome(.5, 0, 0)); P.ellipse(49.5, 9, 2, 1.5, (x, y) => C.chrome(.7, x, y));             // mirror
  P.set(50, 8, [200, 220, 240]);
}
// a seated rider's head: helmet shell + visor; o.face 'mask' | 'open' (Anto, visor up)
function riderHead(P, hx, hy, o = {}) {
  const hel = o.helmet ?? C.helmet;
  P.ellipse(hx, hy, 5.2, 5.2, (x, y, dx, dy) => hel(.7 - dx * .1 - dy * .28 + (dx < -.5 ? -.2 : 0), x, y));
  if (o.open) {   // half-face, visor flipped up: the face shows
    for (let y = hy - 1; y <= hy + 4; y++) for (let x = hx + 1; x <= hx + 5; x++) P.set(x, y, C.skin(.55 - (y - hy) * .04, x, y));
    P.rect(hx + 1, hy - 5, 5, 2, C.visor(.7, 0, 0));
    P.set(hx + 4, hy, INK); P.set(hx + 3, hy, RED); P.set(hx + 4, hy - 1, INK);                                  // eye, red rim
    P.set(hx + 3, hy - 2, C.hair(.4, 0, 0)); P.set(hx + 4, hy - 2, C.hair(.4, 0, 0)); P.set(hx + 5, hy - 3, C.hair(.4, 0, 0));   // brow up
    P.set(hx + 4, hy + 3, MOUTH); P.set(hx + 5, hy + 3, MOUTH); P.set(hx + 4, hy + 4, MOUTH);                    // shouting
    P.set(hx + 1, hy + 1, SWEAT); P.set(hx + 1, hy + 2, SWEAT);
    return;
  }
  P.rect(hx + 1, hy - 2, 5, 3, C.visor(.55, 0, 0)); P.set(hx + 4, hy - 2, [120, 140, 160]);                       // visor + glint
  P.rect(hx + 2, hy + 1, 4, 3, o.maskC ?? C.mask(.55, 0, 0));                                                     // cloth mask
  P.set(hx + 4, hy, C.skin(.5, 0, 0)); P.set(hx + 4, hy - 1, INK);                                                  // eye under the visor edge
}
function rudi(P, E, o = {}) {
  const top = 12, stop = o.stop;
  // leg: thigh on the seat, shin to the footboard (or down to the road when stopped)
  P.poly([[22, 25], [33, 24], [34, 28], [23, 29]], (x, y) => C.pants(.55 - (y - 24) * .05, x, y));
  if (stop) { P.poly([[32, 25], [35, 26], [37, 51], [34, 51]], (x, y) => C.pants(.5, x, y)); P.rect(33, 51, 5, 2, C.seat(.5, 0, 0)); }
  else { P.poly([[31, 26], [34, 26], [35, 39], [32, 39]], (x, y) => C.pants(.45, x, y)); P.rect(31, 39, 6, 2, C.seat(.5, 0, 0)); }
  // torso, leaning forward
  P.poly([[19, 27], [28, 27], [31, top + 2], [22, top]], (x, y) => C.jacket(.66 - (x - 19) * .012 - (y - top) * .012, x, y));
  for (let x = 20; x < 30; x++) P.set(x, 20 + ((x - 20) * -.1 | 0), [196, 200, 160]);                                // reflective stripe
  P.rect(21, 23, 3, 2, C.jacket(.9, 0, 0));                                                                         // logo patch
  // arm to the grip
  for (let i = 0; i <= 10; i++) { const x = 29 + i, y = 15 + (i * .2 | 0); P.set(x, y, C.jacket(.55, x, y)); P.set(x, y + 1, C.jacket(.35, x, y)); }
  P.rect(40, 16, 2, 2, C.skin(.5, 0, 0));
  riderHead(P, 27, 7, {});
}
function passenger(P, E, o = {}) {
  const lean = o.lean ? 4 : 0, stare = o.stare;
  P.poly([[10, 27], [19, 27], [20, 31], [11, 31]], (x, y) => C.pants(.5, x, y));                                    // thigh
  P.poly([[17, 29], [20, 29], [21, 40], [18, 40]], (x, y) => C.pants(.4, x, y)); P.rect(17, 40, 5, 2, [30, 26, 24]); // shin, sandal
  P.poly([[6, 28], [15, 28], [17 + lean, 13], [9 + lean, 12]], (x, y) => C.hoodie(.6 - (x - 6) * .015 - (y - 12) * .01, x, y));
  // tote bag hugged between her and Rudi
  P.poly([[15, 16], [20, 15], [21, 25], [16, 26]], (x, y) => C.tote(.6 - (x - 15) * .04, x, y));
  for (let i = 0; i < 4; i++) P.set(16 + i, 18 + i, C.hoodie(.4, 0, 0));                                             // her arm around it
  P.set(18, 19, C.skin(.4, 0, 0));
  // head: long hair falling down the back, hood down at the neck, mask
  const hx = 13 + lean, hy = 8 + (lean ? 1 : 0);
  for (let y = hy; y < 23; y++) for (let x = hx - 6; x < hx - 2; x++) if (x < hx - 3 || y < hy + 6) P.set(x, y, C.hair(.45 - (y - hy) * .015, x, y));
  P.ellipse(hx, hy, 4.8, 5.2, (x, y, dx, dy) => dx < .15 ? C.hair(.5 - dy * .2, x, y) : C.skin(.58 - dy * .2, x, y));
  P.rect(hx - 3, hy - 5, 7, 2, C.hair(.55, 0, 0));
  P.rect(hx + 1, hy + 1, 4, 3, C.mask(.6, 0, 0));
  P.set(hx + 3, hy - 1, INK); if (stare) { P.set(hx + 3, hy - 2, INK); P.set(hx + 2, hy - 1, WHITE); }
  P.rect(hx - 4, hy + 4, 8, 2, C.hoodie(.3, 0, 0));                                                                  // hood bunched at the neck
}
function anto(P, E) {
  P.poly([[22, 25], [33, 24], [34, 28], [23, 29]], (x, y) => C.pants(.5, x, y));
  P.poly([[32, 25], [35, 26], [37, 51], [34, 51]], (x, y) => C.pants(.45, x, y)); P.rect(33, 51, 5, 2, C.seat(.5, 0, 0));   // foot down
  P.poly([[19, 27], [28, 27], [30, 13], [21, 12]], (x, y) => C.leather(.6 - (x - 19) * .015 - (y - 12) * .01, x, y));
  for (let i = 0; i <= 10; i++) { const x = 28 + i, y = 15 + (i * .25 | 0); P.set(x, y, C.leather(.6, x, y)); P.set(x, y + 1, C.leather(.35, x, y)); }
  P.rect(39, 17, 2, 2, C.skin(.5, 0, 0));
  riderHead(P, 26, 7, { open: true, helmet: C.ahelm });
}
// —— on foot ——
function womanStand(P, E, o = {}) {
  const look = o.look;
  P.rect(13, 46, 4, 2, [30, 26, 24]); P.rect(18, 46, 4, 2, [30, 26, 24]);
  P.poly([[13, 30], [21, 30], [22, 46], [12, 46]], (x, y) => C.pants(.5 - (x - 12) * .02, x, y));
  P.poly([[11, 15], [22, 15], [23, 31], [10, 31]], (x, y) => C.hoodie(.62 - (x - 10) * .02 - (y - 15) * .008, x, y));
  P.poly([[6, 22], [11, 20], [12, 32], [7, 33]], (x, y) => C.tote(.6 - (x - 6) * .04, x, y)); P.line(9, 20, 13, 15, C.tote(.4, 0, 0));   // tote on the shoulder
  // phone held at the chest, screen glow
  P.rect(21, 22, 2, 2, C.skin(.5, 0, 0)); P.rect(22, 19, 3, 4, [16, 16, 20]);
  if (!look) { P.rect(23, 19, 1, 3, [190, 170, 240]); E && E.rect(23, 19, 1, 3, [190, 170, 240]); }
  const hx = 17, hy = 9;
  for (let y = hy; y < 27; y++) for (let x = hx - 6; x < hx - 3; x++) P.set(x, y, C.hair(.4 - (y - hy) * .01, x, y));
  P.ellipse(hx, hy, 5, 5.4, (x, y, dx, dy) => (look ? dx > -.15 : dx < .15) ? C.hair(.5 - dy * .2, x, y) : C.skin(.58 - dy * .2, x, y));
  P.rect(hx - 4, hy - 5, 9, 2, C.hair(.55, 0, 0));
  if (look) { P.rect(hx - 5, hy + 1, 4, 3, C.mask(.6, 0, 0)); P.set(hx - 3, hy - 1, INK); P.set(hx - 2, hy - 1, WHITE); P.set(hx - 3, hy - 2, C.hair(.5, 0, 0)); }
  else { P.rect(hx + 1, hy + 1, 4, 3, C.mask(.6, 0, 0)); P.set(hx + 3, hy, INK); }
  P.rect(hx - 4, hy + 5, 9, 2, C.hoodie(.3, 0, 0));
  // screen light on her face from below (phone)
  if (!look) { P.set(hx + 2, hy + 4, [150, 130, 190]); }
}
function rudiSit(P, E, o = {}) {   // at the warung bench, helmet off, phone in both hands, looking down
  P.rect(22, 46, 5, 2, C.seat(.5, 0, 0));
  P.poly([[11, 31], [23, 31], [25, 35], [11, 35]], (x, y) => C.pants(.55, x, y));
  P.poly([[21, 33], [25, 33], [25, 46], [21, 46]], (x, y) => C.pants(.45, x, y));
  P.poly([[10, 16], [21, 16], [23, 32], [9, 32]], (x, y) => C.jacket(.62 - (x - 9) * .02 - (y - 16) * .008, x, y));
  for (let x = 10; x < 22; x++) P.set(x, 24, [196, 200, 160]);
  for (let i = 0; i < 6; i++) { P.set(20 + i, 19 + i, C.jacket(.5, 0, 0)); P.set(20 + i, 20 + i, C.jacket(.3, 0, 0)); }
  P.rect(25, 24, 3, 2, C.skin(.55, 0, 0)); P.rect(26, 21, 4, 3, [16, 16, 20]); P.rect(27, 21, 2, 2, [200, 190, 240]); E && E.rect(27, 21, 2, 2, [200, 190, 240]);
  const hx = 17, hy = 10;
  P.ellipse(hx, hy, 5, 5.4, (x, y, dx, dy) => C.skin(.6 - dx * .12 - dy * .25, x, y));
  for (let y = hy - 6; y < hy - 1; y++) for (let x = hx - 5; x <= hx + 4; x++) P.set(x, y, C.hair(.45 + (y === hy - 5 ? .3 : 0), x, y));
  for (let y = hy - 1; y < hy + 3; y++) { P.set(hx - 5, y, C.hair(.4, 0, 0)); P.set(hx - 4, y, C.hair(.3, 0, 0)); }
  P.set(hx + 2, hy + 1, INK); P.set(hx - 1, hy + 1, INK); P.rect(hx + 1, hy - 1, 3, 1, C.hair(.4, 0, 0));          // eyes down
  P.set(hx + 5, hy + 1, C.skin(.4, 0, 0)); P.set(hx + 3, hy + 4, MOUTH);
  for (let x = hx - 2; x <= hx + 3; x++) P.set(x, hy + 5, C.hair(.25, 0, 0));                                     // stubble
  P.set(hx + 6, hy + 8, [200, 190, 240]);                                                                             // screen light on the chin
}
function dog(P) {
  P.poly([[4, 8], [20, 8], [21, 13], [5, 14]], (x, y) => C.dog(.6 - (y - 8) * .05, x, y));
  for (const lx of [6, 9, 17, 20]) P.rect(lx, 14, 2, 5, C.dog(.4, 0, 0));
  P.poly([[19, 4], [25, 5], [26, 9], [20, 10]], (x, y) => C.dog(.65, x, y)); P.rect(19, 2, 2, 3, C.dog(.45, 0, 0));
  P.set(23, 6, INK); P.rect(24, 9, 3, 2, MOUTH); P.set(26, 8, WHITE);                                                // barking
  for (let i = 0; i < 4; i++) P.set(3 - (i >> 1), 7 - i, C.dog(.5, 0, 0));                                          // tail up
}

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
const drawMotor = (P, E, p) => {
  // riders behind the bike's far side would hide wheels; draw passenger first, then the bike, then Rudi (his leg in front)
  if (p.anto) { motor(P, E, { body: C.navy }); anto(P, E); return; }
  if (p.duo) passenger(P, E, p);
  motor(P, E, { body: C.maroon, light: p.light });
  if (p.rider !== false) rudi(P, E, p);
};
export const TABLES = {
  motor: { solo: {}, duo: { duo: 1 }, duoLean: { duo: 1, lean: 1 }, duoStop: { duo: 1, stop: 1 }, duoStare: { duo: 1, stop: 1, stare: 1 }, parked: { rider: false, light: false } },
  anto: { stop: { anto: 1 } },
  woman: { phone: {}, look: { look: 1 } },
  rudiSit: { a: {} },
  dog: { a: {} },
};
const DRAW = { motor: drawMotor, anto: drawMotor, woman: womanStand, rudiSit, dog };
const SIZE = { motor: [64, 54], anto: [64, 54], woman: [34, 50], rudiSit: [34, 50], dog: [28, 20] };
const CACHE = {};
export function atlasOf(kind) { if (!CACHE[kind]) { const [w, h] = SIZE[kind]; CACHE[kind] = atlas(TABLES[kind], DRAW[kind], w, h); } return CACHE[kind]; }

export function makeSprite(kind, o = {}) {
  const A = atlasOf(kind), tex = A.tex.clone(), em = A.em.clone(); tex.needsUpdate = em.needsUpdate = true;
  const mesh = billboard(tex, A.FW * SPX, A.FH * SPX, { em, emCol: '#ffffff', emI: o.emI ?? 2.4, shadow: o.shadow ?? true });
  mesh.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = min(outgoingLight, diffuseColor.rgb * 1.35 + totalEmissiveRadiance);\n#include <opaque_fragment>'); };
  mesh.material.customProgramCacheKey = () => 'cap';
  const root = new THREE.Group(); root.add(mesh);
  let sh = null; if (o.blob !== false) { sh = blob(A.FW * SPX * .55, .6); sh.position.y = .015; root.add(sh); }
  const S = {
    root, mesh, kind, blob: sh,
    frame(name) { const i = A.names.indexOf(name); if (i < 0) throw new Error(kind + ' frame ' + name); tex.offset.x = em.offset.x = i / A.n; return S; },
    face(cam, flip = false) { root.rotation.y = Math.atan2(cam.position.x - root.position.x, cam.position.z - root.position.z); mesh.scale.x = flip ? -1 : 1; return S; },
    at(px, py) { const v = new THREE.Vector3((px - A.FW / 2) * SPX * mesh.scale.x, (A.FH - py) * SPX, .08); v.applyAxisAngle(new THREE.Vector3(0, 1, 0), root.rotation.y); return v.add(root.position); },
  };
  return S;
}
// headlight / tail light pixel per motor frame (all frames share the bike)
export const HEAD_PX = [55.5, 18.5], TAIL_PX = [6, 30.5];
