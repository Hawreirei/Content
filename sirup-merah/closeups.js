// Close-ups drawn flat per pixel (90×160, 9:16) and scaled up nearest-neighbour by ui.js: Laras's face, the glass of syrup,
// the rack of bottles with men's names, the DIMAS label, and the mirror with what stands behind his shoulder.
import { PX, ramp, hex, h2, fbm } from './px.js';

export const CW = 90, CH = 160;
const C = {
  skin: ramp(['#3e2418', '#5e3a26', '#83553a', '#a8724c', '#c99066', '#dcaa80'], .3),
  skinL: ramp(['#5a3626', '#7e5038', '#a26c4c', '#c48c64', '#dcaa80', '#f0c8a0'], .3),
  skinOld: ramp(['#1e1810', '#3a3022', '#544632', '#6e5e46', '#887658', '#a08e6e'], .3),
  hair: ramp(['#040304', '#0c0a0c', '#181416', '#262022'], .3),
  white: ramp(['#5a5a54', '#8a8a82', '#b4b2a8', '#d6d4ca', '#eeece4'], .3),
  daster: ramp(['#4a2e34', '#6e464e', '#946068', '#b47e86', '#d0a0a4'], .3),
  blue: ramp(['#141e2a', '#22324a', '#344a62', '#4a627a'], .3),
  red: ramp(['#3a0404', '#640808', '#960e0c', '#c81a14', '#f03020', '#ff7050'], .3),
  murky: ramp(['#1e0e08', '#3a1a0e', '#5a2c16', '#7a4020', '#94582e'], .3),
  wood: ramp(['#140c08', '#24160c', '#382212', '#4e321c', '#664428'], .35),
  glass: ramp(['#3a4440', '#6a7670', '#a0aaa4', '#d2dad4', '#f4faf6'], .3),
};
const INK = hex('#060406'), WHITE = hex('#e8e2d2');
function halo(P, cx, cy, r, col, k = 1) {
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const d = Math.hypot(x + .5 - cx, y + .5 - cy) / r; if (d > 1) continue;
    const a = Math.pow(1 - d, 2.2) * k, c = P.get(x, y) ?? [0, 0, 0], b = ((x * 7 + y * 13) % 4) / 4 * .25;
    P.set(x, y, c.map((v, i) => Math.min(255, v + col[i] * Math.max(0, a - b * a))));
  }
}
function tint(P, col, k, grad = true) {
  for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) { const c = P.get(x, y); if (!c) continue; const kk = k * (grad ? .4 + .6 * (1 - y / P.h) : 1); P.set(x, y, c.map((v, i) => Math.min(255, v * (1 - kk * .4) + col[i] * kk * (v / 255 + .1)))); }
}
function desat(P, k, cool = [0, 0, 0]) {
  for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) { const c = P.get(x, y); if (!c) continue; const l = c[0] * .3 + c[1] * .59 + c[2] * .11; P.set(x, y, c.map((v, i) => Math.max(0, Math.min(255, v + (l - v) * k + cool[i])))); }
}

// —— a face: oval cx,cy rx,ry; look 'soft' (open, kind) | 'stare' | 'grin' (wide, black teeth) | 'pale' (wide-eyed, mouth open) ——
function face(P, cx, cy, rx, ry, o = {}) {
  const u = rx / 13, lx = o.lx ?? -1, look = o.look ?? 'soft', S = o.skin ?? C.skin, H = o.hairC ?? C.hair;
  if (o.hair === 'long') P.ellipse(cx, cy + 2 * u, rx * 1.4, ry * 1.45, (x, y, dx, dy) => H(.42 - dy * .15 + (Math.abs(dx) > .8 ? -.15 : 0) + (((x * 3) % 7 === 0) ? .12 : 0), x, y));
  if (o.hair === 'thin') P.ellipse(cx, cy - 1 * u, rx * 1.25, ry * 1.2, (x, y, dx, dy) => ((x * 5 + y * 3) % 4 === 0 || dy < -.7) ? H(.6 - dy * .2, x, y) : null);
  for (let y = cy + ry * .7; y < cy + ry * 1.35; y++) for (let x = cx - rx * .42; x <= cx + rx * .42; x++) P.set(x, y, S(.32 + (x - cx) * lx * -.01, x, y));
  P.ellipse(cx, cy, rx, ry, (x, y, dx, dy) => { if (o.taper && dy > .25 && Math.abs(dx) > 1 - (dy - .25) * o.taper) return null; const r = Math.hypot(dx, dy); let v = .66 + dx * lx * .14 - dy * .12 - (r > .86 ? .14 : 0) - (dy > .55 ? (dy - .55) * .6 : 0); if (Math.abs(dx) > .42 && Math.abs(dx) < .7 && dy > .05 && dy < .3) v += .05; if (o.hollow && Math.abs(dx) > .4 && Math.abs(dx) < .75 && dy > 0 && dy < .5) v -= .18; return S(v, x, y); });
  const ey = cy - 2 * u, ex = [cx - 5.5 * u, cx + 5.5 * u];
  for (const e of ex) P.ellipse(e, ey, 4.4 * u, 2.6 * u, (x, y, dx, dy) => S(.42 + dx * lx * .08 - (dy < 0 ? .06 : 0) - (o.hollow ? .14 : 0), x, y));
  const browY = ey - 4 * u;
  for (const [i, e] of ex.entries()) for (let k = -3; k <= 3; k++) { const dy = look === 'pale' ? (i ? -k : k) * .3 - 1 : look === 'soft' ? -(1 - (k / 3.2) ** 2) * 1.1 - .8 : 0; P.set(e + k * u, browY + dy * u, (o.hair === 'thin' ? C.white : H)(look === 'soft' ? .62 : .45, 0, 0)); }
  for (const [i, e] of ex.entries()) {
    if (look === 'soft') {   // big kind eyes: white, a large dark iris with two glints, a lash line flicking up at the outer corner
      const w = 3.3 * u, h = 2.6 * u, sd = i ? 1 : -1;
      P.ellipse(e, ey, w, h * .62, WHITE);
      P.ellipse(e + (o.ix ?? 0), ey + .2 * u, 1.9 * u, 2.1 * u, (x, y, dx, dy) => Math.hypot(dx, dy) < .45 ? [10, 6, 6] : [62, 36, 26]);
      P.set(e - .8 * u, ey - .8 * u, [255, 250, 240]); P.set(e + .6 * u, ey + .5 * u, [220, 210, 200]);
      for (let x = -w - .5; x <= w + .5; x += .5) { const yy = ey - h * .62 * Math.sqrt(Math.max(0, 1 - (x / (w + .6)) ** 2)) - .4; P.set(e + x, yy, INK); if (u > 1.2) P.set(e + x, yy - .6, INK); }
      P.set(e + sd * (w + 1), ey - 1.6 * u, INK); P.set(e + sd * (w + 1.6), ey - 2.2 * u, INK);
      continue;
    }
    const w = 3.4 * u | 0, h = Math.max(2, (look === 'pale' ? 2.4 : 1.8) * u | 0);
    for (let y = 0; y < h; y++) for (let x = -w; x <= w; x++) if (Math.abs(x) < w - (y === 0 || y === h - 1 ? 1 : 0)) P.set(e + x, ey + y - 1, look === 'grin' ? [200, 190, 150] : WHITE);
    const ix = e + (o.ix ?? 0), ir = Math.max(1, (look === 'pale' ? 1 : 1.3) * u | 0);
    for (let y = -1; y < h - 1; y++) for (let x = -ir; x <= ir; x++) P.set(ix + x, ey + y, look === 'grin' ? [30, 26, 20] : [52, 32, 24]);
    P.set(ix, ey, INK);
    if (look !== 'pale') for (let x = -w - 1; x <= w; x++) P.set(e + x, ey - 2, INK);
    if (look === 'stare' || look === 'grin') for (let x = -w; x <= w; x++) P.set(e + x, ey - 1, S(.3, 0, 0));
    if (o.glint) P.set(ix - 1, ey - 1, o.glint);
    if (o.lash) { P.set(e + w, ey - 3, INK); P.set(e + w + 1, ey - 3, INK); }
  }
  for (let y = 0; y < (look === 'soft' ? 3 : 5) * u; y++) P.set(cx + lx * -1 * u, ey + (look === 'soft' ? 5 : 3) * u + y, S(look === 'soft' ? .5 : .38, 0, 0));
  P.set(cx - 1.5 * u, ey + 8 * u, S(.25, 0, 0)); P.set(cx + 1.5 * u, ey + 8 * u, S(.25, 0, 0));
  const my = cy + 9.5 * u;
  if (look === 'grin') {   // too wide, black teeth
    for (let k = -6; k <= 6; k++) { const yy = my - Math.abs(k) * .35 * u + 1; P.set(cx + k * u, yy - 1, [60, 20, 16]); for (let j = 0; j < 2.4 * u; j++) P.set(cx + k * u, yy + j, (k + 9) % 2 ? [24, 18, 14] : [44, 36, 26]); P.set(cx + k * u, yy + 2.4 * u, [70, 30, 24]); }
  } else if (look === 'pale') { P.ellipse(cx, my + 1 * u, 2.2 * u, 2.6 * u, [36, 14, 12]); }
  else if (look === 'soft') {   // a closed, kind smile: rose lips, the corners lifted
    for (let k = -4; k <= 4; k++) { const yy = my - (Math.abs(k) > 2.5 ? (Math.abs(k) - 2.5) * .7 : 0) * u; P.set(cx + k * u, yy, [150, 56, 60]); if (Math.abs(k) < 3.5) P.set(cx + k * u, yy - 1, [196, 92, 96]); }
    P.ellipse(cx, my + 1.6 * u, 3.2 * u, 1.3 * u, (x, y, dx, dy) => dy < -.2 ? null : [206, 108, 108]); P.set(cx - .8 * u, my + 1.6 * u, [236, 160, 150]);
  }
  else for (let k = -3; k <= 3; k++) P.set(cx + k * u, my, [96, 42, 40]);
  if (o.blush) for (const sd of [-1, 1]) P.ellipse(cx + sd * 7 * u, cy + 3.5 * u, 2.6 * u, 1.4 * u, (x, y) => ((x + y) % 2 ? [226, 140, 130] : null));
  if (o.wrinkles) {
    for (const sd of [-1, 1]) { for (let k = 0; k < 5; k++) P.set(cx + sd * (9.5 + k * .3) * u, ey + (k - 2) * u, S(.2, 0, 0)); for (let k = 0; k < 6; k++) P.set(cx + sd * (4 + k * .5) * u, my - 3 * u + k * u, S(.22, 0, 0)); }
    for (let k = -6; k <= 6; k++) { P.set(cx + k * u, browY - 3 * u + Math.sin(k) * .5, S(.28, 0, 0)); P.set(cx + k * u, browY - 5.5 * u + Math.cos(k) * .5, S(.3, 0, 0)); }
    for (let i = 0; i < 40; i++) { const a = h2(i, 1, 9) * 6.28, r = h2(i, 2, 9) * .9, x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r; if (P.get(x | 0, y | 0)) P.set(x, y, S(.25 + h2(i, 3, 9) * .2, 0, 0)); }
  }
  if (o.hair === 'long' && look === 'soft') {
    for (let x = cx - rx * 1.08; x <= cx + rx * 1.08; x++) { const d = (x - cx) / rx, bot = cy - ry * (1.02 - Math.pow(Math.abs(d), 1.6) * .8); for (let y = cy - ry - 2 * u; y < bot; y++) P.set(x, y, H(.5 - (y - cy + ry) * .02 + (Math.abs(x - cx) < u * .8 ? -.25 : 0) + (((x * 3 + y) % 7) === 0 ? .12 : 0), x, y)); }
  } else if (o.hair === 'long') {
    for (let x = cx - rx * 1.05; x <= cx + rx * 1.05; x++) { const d = (x - cx) / rx, hh = 4 * u + Math.sin(x * 1.3) * u * .6 - Math.abs(d) * 2 * u; for (let y = cy - ry - 1; y < cy - ry * .6 + hh; y++) P.set(x, y, H(.5 - (y - cy + ry) * .02 + (Math.abs(x - cx) < u ? -.2 : 0), x, y)); }   // centre parting
  }
  if (o.sweat) for (const [sx, sy] of [[-.7, -.5], [.75, -.3], [-.4, .2], [.55, .45]]) { const x = cx + sx * rx, y = cy + sy * ry; P.set(x, y, [176, 206, 226]); P.set(x, y + 1, [120, 160, 190]); }
}
// a braid over the shoulder
function braid(P, x0, y0, n, u = 1) { for (let k = 0; k < n; k++) { const x = x0 + Math.sin(k * .25) * 2 * u, y = y0 + k * 2.2 * u; P.ellipse(x, y, 2.6 * u, 1.6 * u, (xx, yy, dx, dy) => C.hair(.45 - dy * .2 + (k % 2 ? .1 : 0), xx, yy)); } P.rect(x0 - 2 * u, y0 + n * 2.2 * u, 4 * u, 2 * u, [140, 34, 30]); }
// the glass held up in front: gelas belimbing (faceted), red syrup, ice, condensation
function glassAt(P, cx, top, w, h, o = {}) {
  const R = o.murky ? C.murky : C.red, dark = o.dark ?? 0;
  for (let y = 0; y < h; y++) {
    const half = w / 2 * (1 - y / h * .12);
    for (let x = -half; x <= half; x++) {
      const facet = Math.floor((x + half) / (w / 6)) % 2, edge = Math.abs(x) > half - 1.2, X = cx + x, Y = top + y;
      if (y < h * .14) { P.set(X, Y, C.glass(edge ? .9 : .55 + facet * .15, X | 0, Y | 0)); continue; }
      let v = .62 - dark * .3 + facet * .1 - (x / half) * .15 - y / h * .15; if (edge) v += .25;
      P.set(X, Y, R(v, X | 0, Y | 0));
      if (h2(X | 0, Y | 0, 4) > .93 && !edge) P.set(X, Y, C.glass(.95, 0, 0));   // condensation
    }
  }
  for (let k = 0; k < 3; k++) { const ix = cx - w * .22 + k * w * .2, iy = top + h * .16 + (k % 2) * 2; P.rect(ix, iy, w * .18, w * .14, C.glass(.8 + (k % 2) * .1, 0, 0)); P.set(ix, iy, C.glass(.98, 0, 0)); }   // ice
  for (let y = 0; y < h; y++) P.set(cx + w * .3, top + y, C.glass(y % 3 ? .9 : .7, 0, 0));
  for (let x = -w / 2; x <= w / 2; x++) P.set(cx + x, top + h, C.glass(.4, 0, 0));
}

// —— Laras, close: kind smile, braid over the shoulder, the glass offered at the bottom of frame; light 'dusk' | 'lamp' ——
export function larasArt(o = {}) {
  const P = new PX(CW, CH), lamp = o.light === 'lamp';
  const BG = lamp ? ramp(['#0a0604', '#1a0e08', '#2e1a0e', '#46281a'], .4) : ramp(['#3a1e1a', '#6a3424', '#a4502a', '#d8803a', '#f0a850'], .4);
  P.fill((x, y) => BG(lamp ? .35 + (fbm(x * .05, y * .05, 3) - .5) * .4 - y / CH * .2 : .85 - y / CH * .8 + (fbm(x * .04, y * .04, 4) - .5) * .3, x, y));
  if (!lamp) { for (const [x, y, r] of [[18, 40, 9], [70, 28, 7], [60, 58, 6]]) halo(P, x, y, r, [255, 200, 120], .6); for (let x = 0; x < CW; x++) for (let y = 92 + Math.sin(x * .2) * 3; y < 100; y++) P.set(x, y, ramp(['#0e1408', '#1a2410'])(.5, x, y | 0)); }
  else halo(P, 74, 40, 22, [255, 170, 90], .8);
  P.ellipse(45, 150, 44, 36, (x, y, dx, dy) => C.daster(.6 - dy * .2 - dx * .15 + (((x * 7 + y * 5) % 13 === 0) ? .3 : 0), x, y));   // shoulders, flowered daster
  face(P, 45, 78, 20, 27, { look: 'soft', hair: 'long', taper: .9, skin: C.skinL, blush: 1, lx: lamp ? 1 : -1, glint: lamp ? [255, 220, 170] : [255, 230, 200] });
  braid(P, 63, 90, 12, 1.2);
  for (const sd of [-1, 1]) { P.set(45 + sd * 22, 84, [220, 200, 120]); }   // small earrings
  if (o.glass !== false) { P.ellipse(64, 152, 12, 9, (x, y, dx, dy) => C.skinL(.55 - dy * .2, x, y)); glassAt(P, 62, 124, 18, 28, { dark: o.dark }); }
  tint(P, lamp ? [255, 150, 70] : [255, 140, 60], lamp ? .35 : .25);
  return P.done();
}
// —— the glass on the tray, close ——
export function glassArt(o = {}) {
  const P = new PX(CW, CH), BG = ramp(['#2a140e', '#4a2416', '#7a3c1e', '#b0602a', '#e0943e'], .4);
  P.fill((x, y) => BG(.7 - y / CH * .5 + (fbm(x * .05, y * .05, 8) - .5) * .3, x, y));
  for (const [x, y, r] of [[16, 30, 10], [74, 22, 8]]) halo(P, x, y, r, [255, 200, 120], .5);
  P.ellipse(45, 128, 46, 12, (x, y, dx, dy) => ramp(['#2a2c30', '#5a5e64', '#9aa0a6', '#cdd0d4'], .3)(.7 - dy * .3 - dx * .2 + (((x + y * 2) % 9 === 0) ? .2 : 0), x, y));   // tray with a flower print
  glassAt(P, 45, 52, 38, 72, { dark: o.dark, murky: o.murky });
  tint(P, [255, 140, 60], .2);
  return P.done();
}

// —— 3×5 pixel font for handwritten labels ——
const F3 = { A: '010101111101101', B: '110101110101110', D: '110101101101110', E: '111100110100111', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', W: '101101111111101', Y: '101101010010010' };
function text3(P, s, x, y, col, k = 1) { for (const ch of s) { const g = F3[ch]; if (g) for (let i = 0; i < 15; i++) if (g[i] === '1') P.rect(x + (i % 3) * k, y + (i / 3 | 0) * k, k, k, col); x += 4 * k; } }

// —— the rack: three shelves of red-syrup bottles, each with a name; front = 'DIMAS' | 'RIKO'. Wider than the frame (pans) ——
export const RW = 160;
const NAMES = ['SLAMET', 'HARYONO', 'TEGUH', 'BUDI', 'JOKO', 'AGUS', 'WAWAN', 'SUPRI', 'YONO', 'DARMO', 'KUSNO', 'PAIMIN', 'GIMAN', 'TARNO', 'BAGUS', 'HENDRA', 'NUR', 'WIDODO'];
function bottle(P, x, y, w, h, o) {
  const R = o.old ? C.murky : C.red;
  for (let j = 0; j < h; j++) {
    const neck = j < h * .3, half = neck ? w * .2 : w / 2, top = j < 2;
    for (let i = -half; i <= half; i++) { const X = x + i, Y = y + j; if (top) { P.set(X, Y, [40, 30, 24]); continue; } let v = (neck ? .35 : .55) - (i / half) * .2 - (o.old ? .1 : 0); if (Math.abs(i) > half - 1) v += .2; if (neck && j < h * .3 && !o.full) { P.set(X, Y, C.glass(.4 + (i > 0 ? .2 : 0), X | 0, Y | 0)); continue; } P.set(X, Y, R(v, X | 0, Y | 0)); }
  }
  for (let j = h * .35; j < h * .95; j++) P.set(x - w * .3, y + j, C.glass(.95, 0, 0));
  const lw = w - 2, lh = 7, lx = x - lw / 2, ly = y + h * .5 | 0, paper = o.old ? ramp(['#6a5a3a', '#8a7650', '#a89068']) : ramp(['#b4b0a4', '#d4d0c4', '#eeeae0']);
  P.fill((X, Y) => (X >= lx && X < lx + lw && Y >= ly && Y < ly + lh) ? paper(.6 + (h2(X, Y, 2) - .5) * .3, X, Y) : null);
  const nm = o.name.slice(0, Math.max(1, Math.floor(lw / 4))); text3(P, nm, Math.round(x - nm.length * 2 + 1), ly + 1, o.old ? [60, 40, 24] : [30, 26, 40]);
  if (o.hair) for (let k = 0; k < 9; k++) P.set(x - 1 + Math.sin(k * .9) * 1.5, y + h - 3 - k * .6, [12, 8, 8]);
}
export function rackArt(front = 'DIMAS', o = {}) {
  const P = new PX(RW, CH), BG = ramp(['#06040a', '#0e0a0c', '#1a1210', '#2a1c14'], .4);
  P.fill((x, y) => BG(.35 + (fbm(x * .05, y * .05, 6) - .5) * .4, x, y));
  const shelves = [40, 82, 124];
  for (const sy of shelves) { for (let x = 0; x < RW; x++) for (let y = sy; y < sy + 4; y++) P.set(x, y, C.wood(y === sy ? .9 : .5, x, y)); for (let x = 0; x < RW; x++) P.set(x, sy + 4, [4, 2, 2]); }
  let n = 0;
  shelves.forEach((sy, si) => {
    for (let x = 7 + si * 3; x < RW - 6; x += 12) {
      const back = (n + si) % 3 === 0, isFront = si === 2 && Math.abs(x - RW / 2) < 6, second = si === 2 && Math.abs(x - (RW / 2 + 12)) < 6;
      let name = NAMES[n % NAMES.length], old = si < 2 || h2(n, 1, 3) > .4, full = true, hair = false;
      if (isFront) { name = front; old = false; hair = front === 'DIMAS'; }
      if (second && front === 'RIKO') { name = 'DIMAS'; old = true; hair = true; }
      bottle(P, x, sy - 30, 10, 30, { name, old, full, hair });
      n++;
    }
  });
  halo(P, RW / 2, 90, 60, [255, 150, 80], .35);
  for (let y = 0; y < CH; y++) for (let x = 0; x < RW; x++) { const c = P.get(x, y), d = Math.abs(x - RW / 2) / (RW / 2); P.set(x, y, c.map(v => v * (1 - d * .6))); }
  return P.done();
}
// —— one bottle, close: the new label in her handwriting, a hair settled in the syrup ——
export function labelArt(name = 'DIMAS') {
  const P = new PX(CW, CH), BG = ramp(['#06040a', '#0e0a0c', '#1a1210'], .4);
  P.fill((x, y) => BG(.4 + (fbm(x * .05, y * .05, 6) - .5) * .4, x, y));
  for (const bx of [8, 82]) bottle(P, bx, 30, 30, 110, { name: 'SL', old: true });
  const x = 45, y = 18, w = 40, h = 128;
  for (let j = 0; j < h; j++) { const neck = j < h * .28, half = neck ? w * .2 : w / 2; for (let i = -half; i <= half; i++) { let v = (neck ? .4 : .62) - (i / half) * .22; if (Math.abs(i) > half - 1.5) v += .25; P.set(x + i, y + j, j < 4 ? ramp(['#1a120c', '#3a2a1c'])(.6, 0, 0) : C.red(v, (x + i) | 0, y + j)); } }
  for (let j = h * .32; j < h * .96; j++) { P.set(x - w * .32, y + j, C.glass(.95, 0, 0)); P.set(x - w * .32 + 1, y + j, C.glass(.7, 0, 0)); }
  P.fill((X, Y) => (X >= x - 17 && X < x + 17 && Y >= y + 66 && Y < y + 86) ? ramp(['#c4c0b4', '#dcd8cc', '#f0ece2'])(.6 + (h2(X, Y, 5) - .5) * .25, X, Y) : null);
  text3(P, name, x - name.length * 4 + 1, y + 71, [40, 30, 50], 2);
  for (let k = 0; k < 40; k++) P.set(x - 6 + Math.sin(k * .35) * 5 + k * .2, y + h - 6 - k * .5, [14, 8, 8]);   // the hair, curled at the bottom
  halo(P, 60, 60, 40, [255, 140, 70], .3);
  return P.done();
}

// —— the mirror: Dimas, pale, in front; behind his shoulder what she really is, smiling, holding the glass ——
export function mirrorArt() {
  const P = new PX(CW, CH), fr = 6;
  P.fill((x, y) => { const inF = x < fr || x >= CW - fr || y < fr || y >= CH - fr; return inF ? C.wood(.55 + ((x < fr || y < fr) ? .15 : -.1) + (h2(x, y, 3) - .5) * .2, x, y) : null; });
  const Q = new PX(CW, CH);
  Q.fill((x, y) => ramp(['#020403', '#060a08', '#0c1410', '#16201a'], .4)(.4 + (fbm(x * .05, y * .05, 2) - .5) * .5 - y / CH * .2, x, y));
  halo(Q, 20, 50, 26, [255, 170, 90], .35);   // the teplok behind them
  // her: behind his right shoulder (our left), taller, leaning in
  Q.ellipse(30, 150, 30, 40, (x, y, dx, dy) => C.daster(.35 - dy * .2, x, y));
  face(Q, 31, 66, 15, 20, { look: 'grin', hair: 'thin', hairC: C.white, skin: C.skinOld, wrinkles: 1, hollow: 1, lx: 1 });
  glassAt(Q, 14, 96, 11, 18, { murky: true });
  for (let k = 0; k < 6; k++) Q.rect(9 + k, 112 + (k % 2), 2, 4, C.skinOld(.4, 0, 0));   // bony fingers around it
  // him: front, right of centre, pale, wide eyes
  Q.ellipse(56, 166, 34, 40, (x, y, dx, dy) => C.blue(.5 - dy * .3 + dx * .1, x, y));
  face(Q, 56, 98, 20, 26, { look: 'pale', skin: C.skin, lx: -1, sweat: 1 });
  Q.ellipse(56, 74, 21, 9, (x, y, dx, dy) => dy < .3 ? C.hair(.45 - dy * .2, x, y) : null);
  desat(Q, .55, [-6, 4, 0]); tint(Q, [120, 200, 150], .18, false);
  for (let k = 0; k < 30; k++) { const x = 10 + k * 2.2, y = 12 + k * 1.1; if (x < CW - fr && y < CH - fr) { const c = Q.get(x | 0, y | 0); if (c) Q.set(x, y, c.map(v => Math.min(255, v + 18))); } }   // a streak of glare
  P.fill((x, y) => P.get(x, y) ?? Q.get(x, y));
  return P.done();
}

// model sheet row
export async function sheetCloseups(g, x0, y0, W) {
  const items = [larasArt(), larasArt({ light: 'lamp' }), glassArt(), glassArt({ dark: 1 }), labelArt(), mirrorArt()];
  let x = x0; g.imageSmoothingEnabled = false;
  for (const c of items) { g.drawImage(c, x, y0, c.width * 1.8, c.height * 1.8); x += c.width * 1.8 + 8; }
  const r1 = rackArt('DIMAS'), r2 = rackArt('RIKO');
  g.drawImage(r1, x0, y0 + 300, r1.width * 2.5, r1.height * 2.5); g.drawImage(r2, x0 + r1.width * 2.6, y0 + 300, r2.width * 2.5, r2.height * 2.5);
}
