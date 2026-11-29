// Pixel characters for "Malam Keempat Puluh" (Horor Nusantara style), drawn per pixel and packed into atlases.
// Bayu: poses (walk, stand, frozen, kneel, sit) × expressions (neutral, scared, shut, down, grin, blank).
// Pak Darmo, two villagers, and the white figure. 3/4 view facing right; face(cam, flip) mirrors.
import * as THREE from 'three';
import { PX, ramp, hex, texOf, billboard, blob } from './px.js';

export const SPX = 1 / 30;   // character pixel → metres

const C = {
  skin: ramp(['#5e3a26', '#83553a', '#a8724c', '#c99066'], .22),
  oldskin: ramp(['#4e3424', '#70503a', '#8e6a4e', '#a88466'], .22),
  peci: ramp(['#08080c', '#15151c', '#25252f', '#3a3a46'], .22),
  oldpeci: ramp(['#16120e', '#2a241c', '#3e3628', '#544a38'], .22),
  hair: ramp(['#0a0808', '#171212', '#261d1b'], .22),
  grey: ramp(['#5a5854', '#86847e', '#aeaca4', '#d0cec6'], .22),
  lhair: ramp(['#08090c', '#15181e', '#262b33', '#3c434c', '#58616a'], .22),
  lurik: ramp(['#1e1712', '#33271c', '#4b3a28', '#665038'], .22),
  sarong: ramp(['#4a300a', '#7a5412', '#a8781e', '#cf9e2e', '#e8c04a'], .22),
  gsarong: ramp(['#141c14', '#22301f', '#33452c', '#46593a'], .22),
  koko: ramp(['#6a665a', '#8e897a', '#b0aa98', '#c8c2ae'], .22),
  brass: ramp(['#3e2a10', '#7a5a24', '#b88c3e', '#e6c26a'], .22),
  glass: ramp(['#ff8a1c', '#ffc14a', '#ffe79a', '#fffbe6'], .22),
  oil: ramp(['#203028', '#36503e', '#5a7a5e'], .22),
  dress: ramp(['#4a524c', '#7d877f', '#aeb8ae', '#d2d9cf', '#eef2ea'], .22),
  stain: ramp(['#3a3226', '#5a4a36', '#76644a'], .22),
  pale: ramp(['#6f7f74', '#98a89a', '#bccabd'], .22),
  scarf: ramp(['#1c2e2c', '#2c4644', '#406260', '#58807c'], .22),
  kebaya: ramp(['#5a4e3e', '#7e7058', '#a09072', '#bcac8a'], .22),
  jarik: ramp(['#24160c', '#3e2814', '#5a3c1e', '#76532c'], .22),
  bamboo: ramp(['#3a3018', '#5e5028', '#84743c', '#a8984e'], .22),
  kaos: ramp(['#1e2228', '#2e343c', '#424a54', '#5a6470'], .22),
};
const INK = hex('#120c10'), WHITE = hex('#e6dfcf'), SWEAT = hex('#a8cce0'), MOUTH = hex('#3a1814');

// —— Teplok ——
function teplok(P, E, x, y, lit = 1) {
  for (let j = 0; j < 7; j++) for (let i = 0; i < 3; i++) {
    const edge = i !== 1, fy = j - 3.6, f = lit * (1.3 - Math.abs(fy) * .28 - (edge ? .45 : 0));
    if (lit > .05 && f > .3) { const c = C.glass(Math.min(.99, f * .8), x + i, y + j); P.set(x + i, y + j, c); E && E.set(x + i, y + j, c); }
    else P.set(x + i, y + j, edge ? hex('#5a5048') : hex('#3a3430'));
  }
  P.rect(x - 1, y + 7, 5, 1, C.brass(.8, 0, 0));
  for (let j = 0; j < 3; j++) for (let i = -1; i < 4; i++) P.set(x + i, y + 8 + j, C.oil(.75 - j * .25 - (i === -1 ? .2 : 0), x + i, y + j));
  P.rect(x - 2, y + 11, 7, 1, C.brass(.55, 0, 0));
  P.set(x - 1, y + 12, C.brass(.3, 0, 0)); P.set(x + 3, y + 12, C.brass(.3, 0, 0));
}

// —— Faces (3/4, facing right): eye near = hx+2, eye far = hx-1, ey = eye row ——
function face(P, hx, hy, expr, skin = C.skin) {
  const ey = hy + 1, br = C.hair(.45, 0, 0);
  const nose = () => { P.set(hx + 5, ey + 1, skin(.45, 0, 0)); };
  nose();
  switch (expr) {
    case 'scared':   // wide eyes (white + pupil), brows up, mouth open
      P.set(hx + 2, ey, WHITE); P.set(hx + 3, ey, INK); P.set(hx + 2, ey - 1, WHITE); P.set(hx + 3, ey - 1, INK);
      P.set(hx - 1, ey, INK); P.set(hx - 1, ey - 1, INK);
      P.set(hx + 1, ey - 3, br); P.set(hx + 2, ey - 3, br); P.set(hx + 3, ey - 4, br); P.set(hx - 1, ey - 3, br);
      P.set(hx + 3, ey + 3, MOUTH); P.set(hx + 3, ey + 4, MOUTH); P.set(hx + 2, ey + 3, MOUTH);
      break;
    case 'shut':     // eyes squeezed shut, brows knotted, lips pressed, a bead of sweat
      P.set(hx + 1, ey, INK); P.set(hx + 2, ey, INK); P.set(hx + 3, ey, INK); P.set(hx - 2, ey, INK); P.set(hx - 1, ey, INK);
      P.set(hx + 1, ey - 2, br); P.set(hx + 2, ey - 1, br); P.set(hx + 3, ey - 2, br); P.set(hx - 1, ey - 2, br);
      P.set(hx + 2, ey + 3, MOUTH); P.set(hx + 3, ey + 3, MOUTH); P.set(hx + 4, ey + 3, MOUTH);
      P.set(hx - 3, ey - 1, SWEAT); P.set(hx - 3, ey, SWEAT);
      break;
    case 'down':     // eyes lowered, brows up in dread, mouth slack
      P.set(hx + 2, ey + 1, INK); P.set(hx - 1, ey + 1, INK); P.set(hx + 2, ey, skin(.25, 0, 0)); P.set(hx - 1, ey, skin(.25, 0, 0));
      P.set(hx + 1, ey - 2, br); P.set(hx + 2, ey - 3, br); P.set(hx + 3, ey - 3, br);
      P.set(hx + 3, ey + 4, MOUTH);
      break;
    case 'grin':     // the other Bayu: black eyes without whites, a smile too wide, teeth showing
      P.set(hx + 2, ey, INK); P.set(hx + 2, ey - 1, INK); P.set(hx + 3, ey, INK); P.set(hx - 1, ey, INK); P.set(hx - 1, ey - 1, INK);
      for (let x = hx - 1; x <= hx + 5; x++) P.set(x, ey + 3, x === hx - 1 || x === hx + 5 ? MOUTH : WHITE);
      for (let x = hx; x <= hx + 4; x++) P.set(x, ey + 4, MOUTH);
      P.set(hx - 2, ey + 2, MOUTH); P.set(hx + 6, ey + 2, MOUTH);
      break;
    case 'blank':    // the one left under the banyan: eyes open, empty, no brows, no mouth
      P.set(hx + 2, ey, hex('#2a3a34')); P.set(hx - 1, ey, hex('#2a3a34'));
      break;
    default:         // neutral, tired
      P.set(hx + 2, ey, INK); P.set(hx + 2, ey - 1, hex('#2a2020')); P.set(hx - 1, ey, INK); P.set(hx - 1, ey - 1, hex('#2a2020'));
      P.rect(hx + 1, ey - 2, 3, 1, br);
      P.set(hx + 2, ey + 3, skin(.15, 0, 0));
  }
}

function head(P, hx, hy, o = {}) {
  const skin = o.skin ?? C.skin;
  P.ellipse(hx, hy, 5, 5.4, (x, y, dx, dy) => skin(.62 - dx * .12 - dy * .25 + (dx > .6 ? -.2 : 0), x, y));
  const pc = o.peci ?? C.peci;
  for (let y = hy - 6; y < hy - 1; y++) for (let x = hx - 5; x <= hx + 4; x++) { const edge = y === hy - 6 && (x === hx - 5 || x === hx + 4); if (!edge) P.set(x, y, pc(y === hy - 5 ? .85 : .45 - (x - hx) * .04, x, y)); }
  P.rect(hx - 5, hy - 2, 10, 1, pc(.15, 0, 0));
  const hc = o.hairC ?? C.hair;
  for (let y = hy - 1; y < hy + 3; y++) { P.set(hx - 5, y, hc(.5, 0, y)); P.set(hx - 4, y, hc(.3, 0, y)); }
  face(P, hx, hy, o.expr, skin);
}

const sleeve = (P, pal, pts) => pts.forEach(([x, y]) => { P.set(x, y, pal(.6, x, y)); P.set(x, y + 1, pal(.3, x, y)); });
function sarongPoly(P, pal, pts, sT) {
  P.poly(pts, (x, y) => { let v = .62 - ((x - 10) / 16) * .38; const cx = (x + 1) % 6, cy = (y - sT) % 6; if (cx === 0 || cy === 0) v -= .3; else if (cx === 3 || cy === 3) v -= .12; return pal(v, x, y); });
}

// —— Bayu ——
function drawBayu(P, E, p) {
  const pose = p.pose ?? 'stand', lit = p.lit ?? 1, sar = p.sarong ?? C.sarong;
  if (pose === 'kneel') {   // kneeling at the sesajen, the teplok set on the ground before him
    const top = 26;
    P.rect(7, 45, 4, 2, C.skin(.4, 0, 0));                                        // feet tucked behind
    sarongPoly(P, sar, [[11, top + 9], [22, top + 9], [28, top + 17], [28, 47], [9, 47], [9, top + 17]], top + 9);
    P.poly([[11, top], [22, top], [23, top + 9], [10, top + 9]], (x, y) => C.lurik(.72 - (x - 10) / 13 * .45 - (x % 3 === 0 ? .2 : 0), x, y));
    P.rect(15, top - 2, 4, 3, C.skin(.4, 0, 0));
    head(P, 18, top - 6, { expr: p.expr ?? 'down' });
    sleeve(P, C.lurik, [[22, top + 1], [23, top + 3], [25, top + 5], [27, top + 7], [28, top + 9]]);   // reaching toward the cloth
    P.rect(29, top + 10, 2, 2, C.skin(.6, 0, 0));
    teplok(P, E, 30, 34, lit);
    return;
  }
  if (pose === 'sit') {     // sitting on the bench, hands on knees
    const top = 22;
    P.rect(11, 31, 13, 7, C.lurik(.2, 0, 0));
    sarongPoly(P, sar, [[11, 31], [22, 31], [28, 33], [28, 38], [11, 38]], 31);   // thighs
    sarongPoly(P, sar, [[23, 38], [28, 38], [28, 45], [23, 45]], 38);              // shins
    P.rect(23, 45, 6, 2, C.skin(.5, 0, 0)); P.rect(23, 47, 7, 1, C.peci(.3, 0, 0));
    P.poly([[11, top], [22, top], [23, 31], [10, 31]], (x, y) => C.lurik(.72 - (x - 10) / 13 * .45 - (x % 3 === 0 ? .2 : 0), x, y));
    P.rect(15, top - 2, 4, 3, C.skin(.4, 0, 0));
    head(P, 17 + (p.tilt ?? 0), top - 7 + (p.tilt ? 1 : 0), { expr: p.expr ?? 'grin' });
    sleeve(P, C.lurik, [[22, top + 2], [23, top + 4], [24, top + 6], [25, top + 8]]);
    P.rect(25, top + 10, 2, 2, C.skin(.6, 0, 0));
    return;
  }
  // stand / walk / frozen
  const frozen = pose === 'frozen', by = (p.bob || 0) + (frozen ? -1 : 0), top = 17 + by;
  const st = pose === 'walk' ? (p.step ?? 1) : -1;
  const feet = st < 0 ? [[13, 0], [18, 0]] : [[[11, 0], [20, -1]], [[14, -1], [17, 0]], [[20, -1], [11, 0]], [[17, 0], [14, -1]]][st];
  feet.forEach(([fx, fy], i) => { P.rect(fx, 45 + fy, 4, 2, C.skin(i ? .45 : .6, 0, 0)); P.rect(fx, 47 + fy, 5, 1, C.peci(.3, 0, 0)); });
  const sT = 27, hem = st < 0 ? 0 : (st % 2 ? 1 : -1);
  sarongPoly(P, sar, [[11, sT], [22, sT], [24 + hem, 45], [10 - hem, 45]], sT);
  P.rect(11, sT, 12, 2, sar(.35, 0, 0));
  P.poly([[11, top], [22, top], [23, sT], [10, sT]], (x, y) => C.lurik(.72 - (x - 10) / 13 * .45 - (x % 3 === 0 ? .2 : 0), x, y));
  if (frozen) { P.set(10, top, C.lurik(.5, 0, 0)); P.set(23, top, C.lurik(.3, 0, 0)); }   // shoulders hunched up
  P.rect(15, top - 2, 4, 3, C.skin(.4, 0, 0));
  head(P, 17 + (p.look || 0), 10 + by + (frozen ? 1 : 0), { expr: p.expr });
  if (p.noLamp) { P.set(23, top + 8, C.skin(.5, 0, 0)); P.set(9, top + 9, C.skin(.35, 0, 0)); return; }
  if (frozen) {   // lamp clutched close to the chest
    sleeve(P, C.lurik, [[22, top + 2], [23, top + 4], [23, top + 6]]);
    P.rect(22, top + 8, 2, 2, C.skin(.6, 0, 0)); teplok(P, E, 23, top + 1, lit);
  } else {
    sleeve(P, C.lurik, [[22, top + 1], [23, top + 2], [24, top + 4], [25, top + 6], [26, top + 7]]);
    P.rect(26, top + 8, 2, 2, C.skin(.6, 0, 0)); teplok(P, E, 27, top - 2, lit);
  }
  P.set(9, top + 9, C.skin(.35, 0, 0)); P.set(9, top + 10, C.skin(.25, 0, 0));
}

// —— Pak Darmo: old, stooped, faded peci, grey stubble, off-white baju koko, dark green sarong ——
function drawDarmo(P, E, p) {
  const top = 19, hx = 18, hy = 12;
  P.rect(12, 45, 4, 2, C.oldskin(.5, 0, 0)); P.rect(18, 45, 4, 2, C.oldskin(.4, 0, 0)); P.rect(12, 47, 11, 1, C.peci(.3, 0, 0));
  sarongPoly(P, C.gsarong, [[11, 29], [22, 29], [23, 45], [10, 45]], 29);
  P.poly([[12, top], [23, top + 1], [23, 29], [10, 29]], (x, y) => C.koko(.7 - (x - 10) / 13 * .45, x, y));   // hunched: back higher than chest
  P.set(21, top + 3, C.koko(.2, 0, 0)); P.set(21, top + 6, C.koko(.2, 0, 0));
  P.rect(16, top - 2, 4, 3, C.oldskin(.4, 0, 0));
  P.ellipse(hx, hy, 5, 5.4, (x, y, dx, dy) => C.oldskin(.6 - dx * .12 - dy * .25 + (dx > .6 ? -.2 : 0), x, y));
  for (let y = hy - 6; y < hy - 1; y++) for (let x = hx - 5; x <= hx + 4; x++) P.set(x, y, C.oldpeci(y === hy - 5 ? .8 : .45, x, y));
  P.rect(hx - 5, hy - 2, 10, 1, C.oldpeci(.15, 0, 0));
  for (let y = hy - 1; y < hy + 3; y++) { P.set(hx - 5, y, C.grey(.7, 0, y)); P.set(hx - 4, y, C.grey(.45, 0, y)); }
  for (let x = hx - 2; x <= hx + 4; x++) for (let y = hy + 4; y <= hy + 5; y++) if ((x * 3 + y * 5) % 4 === 0) P.set(x, y, C.grey(.35, x, y));   // sparse grey stubble on the jaw
  const ey = hy + 1;
  P.rect(hx + 1, ey - 2, 4, 1, C.grey(.85, 0, 0)); P.set(hx - 2, ey - 2, C.grey(.85, 0, 0));          // heavy grey brows
  if (p.expr === 'glance') { P.set(hx + 3, ey, INK); P.set(hx + 2, ey, C.oldskin(.2, 0, 0)); P.set(hx, ey, INK); }   // eyes slid sideways
  else { P.set(hx + 2, ey, INK); P.set(hx - 1, ey, INK); }
  P.set(hx + 2, ey + 1, C.oldskin(.3, 0, 0)); P.set(hx - 1, ey + 1, C.oldskin(.3, 0, 0));              // bags under the eyes
  P.set(hx + 5, ey + 1, C.oldskin(.45, 0, 0));
  P.rect(hx + 2, ey + 3, 3, 1, hex('#2a1a14'));
  if (p.pose === 'whisper') {   // hand lifted beside the mouth
    sleeve(P, C.koko, [[22, top + 2], [23, top + 0], [24, top - 2]]); P.rect(24, top - 5, 2, 3, C.oldskin(.6, 0, 0));
  } else {                       // grip: arm out, holding Bayu's arm
    sleeve(P, C.koko, [[22, top + 2], [24, top + 3], [26, top + 4], [28, top + 5]]); P.rect(29, top + 5, 3, 2, C.oldskin(.6, 0, 0));
  }
  P.set(9, top + 10, C.oldskin(.35, 0, 0));
}

// —— Villagers (morning) ——
function drawWargaPr(P) {   // woman: headscarf, kebaya, batik jarik, a bamboo basket on the hip
  const top = 19, hx = 17, hy = 12;
  P.rect(13, 46, 4, 1, C.skin(.5, 0, 0)); P.rect(17, 46, 4, 1, C.skin(.4, 0, 0)); P.rect(12, 47, 10, 1, C.peci(.3, 0, 0));
  P.poly([[11, 30], [22, 30], [22, 46], [11, 46]], (x, y) => { let v = .55 - (x - 11) / 11 * .3; if ((x * 3 + y * 5) % 7 < 2) v += .3; if ((x + y) % 4 === 0) v -= .2; return C.jarik(v, x, y); });
  P.poly([[11, top], [22, top], [23, 32], [10, 32]], (x, y) => C.kebaya(.7 - (x - 10) / 13 * .45, x, y));
  P.ellipse(hx - 1, hy - 1, 6.5, 7, (x, y, dx, dy) => C.scarf(.6 - dx * .2 - dy * .2, x, y));          // headscarf
  for (let y = hy + 4; y < top + 4; y++) for (let x = hx - 6; x <= hx + 3; x++) P.set(x, y, C.scarf(.45, x, y));
  P.ellipse(hx + 1.5, hy + 1, 3.8, 4.2, (x, y, dx, dy) => C.skin(.62 - dx * .12 - dy * .25, x, y));      // face in the scarf's opening
  P.set(hx + 2, hy + 1, INK); P.set(hx - 1, hy + 1, INK); P.set(hx + 5, hy + 2, C.skin(.45, 0, 0));
  P.set(hx + 1, hy + 4, MOUTH); P.set(hx + 2, hy + 4, MOUTH); P.set(hx + 3, hy + 3, MOUTH);   // smile
  P.ellipse(25, 31, 4.5, 3.5, (x, y, dx, dy) => C.bamboo(.6 - dy * .3 + ((x + y) % 2 ? 0 : -.15), x, y));   // bakul
  sleeve(P, C.kebaya, [[22, top + 2], [23, top + 5], [23, top + 8]]); P.rect(22, top + 10, 2, 2, C.skin(.6, 0, 0));
}
function drawWargaLk(P) {   // man: caping hat, faded t-shirt, shorts, hoe on the shoulder, waving
  const top = 19, hx = 17, hy = 13;
  for (const lx of [13, 18]) { P.rect(lx, 38, 3, 8, C.skin(.5 - (lx - 13) * .02, 0, 0)); P.rect(lx, 46, 4, 1, C.skin(.4, 0, 0)); P.rect(lx, 47, 5, 1, C.peci(.3, 0, 0)); }
  P.rect(11, 31, 12, 7, C.kaos(.25, 0, 0));
  P.poly([[11, top], [22, top], [23, 32], [10, 32]], (x, y) => C.kaos(.7 - (x - 10) / 13 * .45, x, y));
  P.ellipse(hx, hy, 5, 5.4, (x, y, dx, dy) => C.skin(.62 - dx * .12 - dy * .25, x, y));
  P.poly([[hx - 9, hy - 3], [hx + 8, hy - 3], [hx, hy - 9]], (x, y) => C.bamboo(.7 - (y - hy + 9) * .06 + ((x + y) % 3 ? 0 : -.15), x, y));   // caping
  P.set(hx + 2, hy + 1, INK); P.set(hx - 1, hy + 1, INK); P.set(hx + 5, hy + 2, C.skin(.45, 0, 0));
  for (let x = hx + 1; x <= hx + 3; x++) P.set(x, hy + 4, MOUTH); P.set(hx + 4, hy + 3, MOUTH);
  P.line(4, 15, 15, 26, C.jarik(.5, 0, 0)); P.rect(2, 12, 4, 3, C.grey(.4, 0, 0));                      // hoe over the far shoulder
  sleeve(P, C.kaos, [[22, top + 1], [23, top - 1], [24, top - 3], [25, top - 5]]); P.rect(25, top - 8, 3, 3, C.skin(.6, 0, 0));   // waving
}

// —— The white figure ——
function drawFigure(P, E, p) {
  const top = 15, bot = 55;
  P.poly([[13, top], [21, top], [24, top + 3], [27, bot], [7, bot], [10, top + 3]], (x, y) => {
    const u = (y - top) / (bot - top), l = 11 - 4 * u, r = 23 + 4 * u, s = (x - l) / (r - l);
    let v = .78 - Math.abs(s - .45) * .55 + (1 - u) * .05;
    if ((x + (y >> 2)) % 6 === 0 && u > .15) v -= .16;
    const c = (u > .7 && ((x * 13 + y * 7) % 11) < 3) ? C.stain(.5 + (x % 3) * .2, x, y) : C.dress(v, x, y);
    E && u < .9 && E.set(x, y, c); return c;
  });
  for (let y = bot - 2; y <= bot; y++) for (let x = 0; x < 34; x++) if ((x * 7 + y * 3) % 5 < 2) { P.set(x, y, [0, 0, 0], 0); E && E.set(x, y, [0, 0, 0], 0); }
  for (let y = top + 2; y < top + 20; y++) { P.set(10, y, C.dress(.55, 10, y)); P.set(24, y, C.dress(.35, 24, y)); }
  for (const x of [9, 10, 24, 25]) for (let y = top + 20; y < top + 23 + (x % 2); y++) P.set(x, y, C.pale(.5, x, y));
  P.ellipse(17, 9, 5, 5.6, (x, y, dx, dy) => { const c = C.pale(.6 - dy * .2, x, y); E && E.set(x, y, c); return c; });
  for (let x = 11; x <= 23; x++) {
    const len = (x > 13 && x < 21 ? 22 : 31) + ((x * 5) % 6);
    for (let y = 2; y < len; y++) {
      if (x >= 16 && x <= 18 && y > 6 && y < 13) continue;
      if (y < 4 && (x < 12 || x > 22)) continue;
      const strand = ((x * 3 + (y >> 2)) % 4 === 0), edge = x === 11 || x === 23 || y === 2 || (y === 3 && (x < 13 || x > 21));
      const c = C.lhair(edge ? .85 : strand ? .62 : .18 + (y / len) * .15 + ((x + y) % 5 === 0 ? .15 : 0), x, y);
      P.set(x, y, c); if (E && (edge || strand)) E.set(x, y, c.map(v => v * .7 | 0));
    }
  }
  const eye = [255, 36, 24];
  for (const ex of [16, 18]) { P.set(ex, 9, eye); E && E.set(ex, 9, eye); }
}

// —— Atlases ——
function atlas(table, draw, FW, FH) {
  const names = Object.keys(table), n = names.length;
  const P = new PX(FW * n, FH), E = new PX(FW * n, FH);
  names.forEach((k, i) => {
    const p1 = new PX(FW, FH), e1 = new PX(FW, FH);
    draw(p1, e1, table[k]); p1.outline(.3, [12, 8, 12]);
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const c = p1.get(x, y); if (c) P.set(i * FW + x, y, c); const e = e1.get(x, y); if (e) E.set(i * FW + x, y, e); }
  });
  const canvas = P.done(), tex = texOf(canvas), em = texOf(E.done());
  for (const t of [tex, em]) t.repeat.set(1 / n, 1);
  return { tex, em, names, n, canvas, FW, FH };
}

export const TABLES = {
  bayu: {
    stand: { pose: 'stand' }, walk: { pose: 'walk', step: 1, bob: -1, expr: 'scared' }, standScared: { pose: 'stand', expr: 'scared' },
    walkDim: { pose: 'walk', step: 1, bob: -1, expr: 'scared', lit: .4 }, standDim: { pose: 'stand', expr: 'scared', lit: .45 },
    frozen: { pose: 'frozen', expr: 'shut', lit: .9 }, kneel: { pose: 'kneel', expr: 'down', lit: .35 },
    noLamp: { pose: 'stand', noLamp: true }, other: { pose: 'sit', expr: 'grin', tilt: 1 },
    wd0: { pose: 'walk', step: 0, expr: 'scared', lit: .45 }, wd1: { pose: 'walk', step: 1, bob: -1, expr: 'scared', lit: .45 }, wd2: { pose: 'walk', step: 2, expr: 'scared', lit: .45 }, wd3: { pose: 'walk', step: 3, bob: -1, expr: 'scared', lit: .45 },
    wdDark: { pose: 'walk', step: 1, bob: -1, expr: 'scared', lit: .06 }, frozenDark: { pose: 'frozen', expr: 'shut', lit: .05 },
    lost: { pose: 'stand', expr: 'blank', lit: 0 },
  },
  darmo: { grip: { pose: 'grip' }, glance: { pose: 'grip', expr: 'glance' }, whisper: { pose: 'whisper', expr: 'glance' } },
  wargaPr: { a: {} }, wargaLk: { a: {} },
  figure: { a: {} },
};
const DRAW = { bayu: drawBayu, darmo: drawDarmo, wargaPr: drawWargaPr, wargaLk: drawWargaLk, figure: drawFigure };
const SIZE = { figure: [34, 58] };
const CACHE = {};
export function atlasOf(kind) { if (!CACHE[kind]) { const [w, h] = SIZE[kind] ?? [34, 50]; CACHE[kind] = atlas(TABLES[kind], DRAW[kind], w, h); } return CACHE[kind]; }

// A sprite in the world. Each call clones the textures so several copies can show different frames.
export function makeSprite(kind, o = {}) {
  const A = atlasOf(kind), tex = A.tex.clone(), em = A.em.clone(); tex.needsUpdate = em.needsUpdate = true;
  const mesh = billboard(tex, A.FW * SPX, A.FH * SPX, { em, emCol: o.emCol ?? '#ffffff', emI: o.emI ?? 2.2, shadow: o.shadow ?? true });
  if (o.lift) mesh.position.y = o.lift;
  // cap received light (lamp held right against the sprite)
  mesh.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = min(outgoingLight, diffuseColor.rgb * 1.35 + totalEmissiveRadiance);\n#include <opaque_fragment>'); };
  mesh.material.customProgramCacheKey = () => 'cap';
  const root = new THREE.Group(); root.add(mesh); root.userData.char = kind;
  let sh = null; if (o.blob !== false) { sh = blob(.42, .55); sh.position.y = .015; root.add(sh); }
  let cur = A.names[0];
  const S = {
    root, mesh, kind, blob: sh,
    frame(name) { const i = A.names.indexOf(name); if (i < 0) throw new Error(kind + ' frame ' + name); tex.offset.x = em.offset.x = i / A.n; cur = name; return S; },
    face(cam, flip = false) { root.rotation.y = Math.atan2(cam.position.x - root.position.x, cam.position.z - root.position.z); mesh.scale.x = flip ? -1 : 1; return S; },
    // world position of a pixel (px, py) in the current frame
    at(px, py) { const v = new THREE.Vector3((px - A.FW / 2) * SPX * mesh.scale.x, (A.FH - py) * SPX + mesh.position.y, .08); v.applyAxisAngle(new THREE.Vector3(0, 1, 0), root.rotation.y); return v.add(root.position); },
  };
  return S;
}
// teplok chimney centre per Bayu frame, in frame pixels
export const LAMP_PX = { wd0: [28.5, 18.5], wd1: [28.5, 17.5], wd2: [28.5, 18.5], wd3: [28.5, 17.5], wdDark: [28.5, 17.5], frozenDark: [24.5, 20], stand: [28.5, 19], walk: [28.5, 18], standScared: [28.5, 19], walkDim: [28.5, 18], standDim: [28.5, 19], frozen: [24.5, 20], kneel: [31.5, 37] };
