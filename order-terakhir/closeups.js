// Close-up pixel art drawn flat (2D) and scaled with nearest-neighbour: what the motorbike mirror shows,
// and Sari's profile photo. These read better as hand-made pixel pictures than as tiny sprites in the 3D set.
import { PX, ramp, hex, h2, fbm } from './px.js';

const C = {
  skin: ramp(['#3e2418', '#5e3a26', '#83553a', '#a8724c', '#c99066', '#dcaa80'], .3),
  hair: ramp(['#040304', '#0c0a0c', '#181416', '#262022'], .3),
  hoodie: ramp(['#08090a', '#121416', '#1c1f22', '#2a2e32'], .3),
  mask: ramp(['#3a3e42', '#5a6066', '#80868c', '#a6acb0'], .3),
  road: ramp(['#05060a', '#0a0c10', '#12151a', '#1c2026'], .35),
  wall: ramp(['#0e100e', '#181a16', '#24261e', '#34362a'], .35),
  chrome: ramp(['#1a1c20', '#3a3c40', '#6a6e74', '#a4a8ae', '#dadde0'], .3),
};
const INK = hex('#060406'), WHITE = hex('#e8e2d2');

// halo: dithered additive light
function halo(P, cx, cy, r, col, k = 1) {
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const d = Math.hypot(x + .5 - cx, y + .5 - cy) / r; if (d > 1) continue;
    const a = Math.pow(1 - d, 2.2) * k, c = P.get(x, y) ?? [0, 0, 0], b = ((x * 7 + y * 13) % 4) / 4 * .25;
    P.set(x, y, c.map((v, i) => Math.min(255, v + col[i] * Math.max(0, a - b * a))));
  }
}

// —— a face, drawn per pixel: oval cx,cy rx,ry; o: { look: 'stare'|'away'|'smile'|'shout', mask, maskDown, hair: 'long'|'bob'|'helmet', lx } ——
function face(P, cx, cy, rx, ry, o = {}) {
  const u = rx / 13, lx = o.lx ?? -1, look = o.look ?? 'stare';
  const S = o.skin ?? C.skin, H = C.hair;
  // long hair / bob behind the face
  if (o.hair === 'long') P.ellipse(cx, cy + 2 * u, rx * 1.45, ry * 1.5, (x, y, dx, dy) => H(.42 - dy * .15 + (Math.abs(dx) > .8 ? -.15 : 0) + (((x * 3) % 7 === 0) ? .12 : 0), x, y));
  if (o.hair === 'bob') P.ellipse(cx, cy - 1 * u, rx * 1.38, ry * 1.15, (x, y, dx, dy) => H(.5 - dy * .2 + (((x * 5) % 9 === 0) ? .15 : 0), x, y));
  // neck
  for (let y = cy + ry * .7; y < cy + ry * 1.35; y++) for (let x = cx - rx * .42; x <= cx + rx * .42; x++) P.set(x, y, S(.32 + (x - cx) * lx * -.01, x, y));
  // the face
  P.ellipse(cx, cy, rx, ry, (x, y, dx, dy) => { const r = Math.hypot(dx, dy); let v = .66 + dx * lx * .14 - dy * .12 - (r > .86 ? .14 : 0) - (dy > .55 ? (dy - .55) * .6 : 0); if (Math.abs(dx) > .42 && Math.abs(dx) < .7 && dy > .05 && dy < .3) v += .05; return S(v, x, y); });
  const ey = cy - 2 * u, ex = [cx - 5.5 * u, cx + 5.5 * u];
  // sockets, brows
  for (const e of ex) { P.ellipse(e, ey, 4.4 * u, 2.6 * u, (x, y, dx, dy) => S(.42 + dx * lx * .08 - (dy < 0 ? .06 : 0), x, y)); }
  const browY = ey - 4 * u;
  for (const [i, e] of ex.entries()) for (let k = -3; k <= 3; k++) {
    let dy = look === 'shout' ? (i ? -k : k) * .35 - 1 : look === 'smile' ? Math.abs(k) * .25 - .5 : 0;     // shout: knitted up toward the middle
    P.set(e + k * u, browY + dy * u, H(.45, 0, 0)); if (u > 1.2) P.set(e + k * u, browY + dy * u + 1, H(.3, 0, 0));
  }
  // eyes
  for (const [i, e] of ex.entries()) {
    const w = 3.4 * u | 0, h = Math.max(2, 1.8 * u | 0);
    if (look === 'smile') { for (let k = -w; k <= w; k++) P.set(e + k, ey + Math.abs(k) * .25 - 1, INK); continue; }   // curved, closed: a smile
    for (let y = 0; y < h; y++) for (let x = -w; x <= w; x++) if (Math.abs(x) < w - (y === 0 || y === h - 1 ? 1 : 0)) P.set(e + x, ey + y - 1, look === 'shout' ? [214, 170, 160] : WHITE);
    const ix = look === 'away' ? e + w - 2 : e, ir = Math.max(1, 1.3 * u | 0);
    for (let y = -1; y < h - 1; y++) for (let x = -ir; x <= ir; x++) P.set(ix + x, ey + y, x === 0 && y === -1 ? [30, 24, 22] : [52, 32, 24]);
    P.set(ix, ey - 1 + (h > 2 ? 1 : 0), INK);
    if (look === 'stare') for (let x = -w; x <= w; x++) P.set(e + x, ey - 1, S(.3, 0, 0));                    // heavy lids: calm, unblinking
    for (let x = -w - 1; x <= w; x++) P.set(e + x, ey - 2, INK);                                              // upper lash line
    if (look === 'shout') { P.set(e - w, ey, [190, 40, 34]); P.set(e + w - 1, ey, [190, 40, 34]); P.set(e - w + 1, ey + h - 1, [190, 40, 34]); }   // bloodshot
    if (o.glint) P.set(ix - 1, ey - 1, o.glint);
  }
  // nose
  for (let y = 0; y < 5 * u; y++) P.set(cx + lx * -1 * u, ey + 3 * u + y, S(.38, 0, 0));
  P.set(cx - 1.5 * u, ey + 8 * u, S(.25, 0, 0)); P.set(cx + 1.5 * u, ey + 8 * u, S(.25, 0, 0)); P.set(cx, ey + 8.4 * u, S(.5, 0, 0));
  // mouth
  const my = cy + 9.5 * u;
  if (look === 'shout') { P.ellipse(cx, my + 1.5 * u, 4.5 * u, 3.4 * u, (x, y, dx, dy) => dy < -.55 ? [226, 220, 204] : [44, 14, 12]); }
  else if (look === 'smile') { for (let k = -4; k <= 4; k++) P.set(cx + k * u, my - Math.abs(k) * .3 * u + 1, k === -4 || k === 4 ? [120, 50, 44] : [236, 226, 210]); for (let k = -3; k <= 3; k++) P.set(cx + k * u, my + 2 - Math.abs(k) * .2 * u, [150, 66, 58]); }
  else { for (let k = -3; k <= 3; k++) { P.set(cx + k * u, my, [96, 42, 40]); P.set(cx + k * u, my + 1, S(.48, 0, 0)); } }
  if (o.stubble) P.ellipse(cx, cy + 9 * u, rx * .7, ry * .35, (x, y, dx, dy) => (x + y) % 2 && dy > -.3 ? C.hair(.3, 0, 0) : null);
  // cloth mask (up over the nose, or pulled down under the chin)
  if (o.mask) {
    const top = o.maskDown ? cy + 12 * u : ey + 5 * u;
    P.ellipse(cx, top + (o.maskDown ? 3 : 6.5) * u, rx * 1.02, (o.maskDown ? 4.5 : 8.5) * u, (x, y, dx, dy) => y >= top ? C.mask(.62 - dy * .2 + dx * lx * .12 + (((y - top) % Math.max(2, 3 * u | 0)) === 0 ? -.12 : 0), x, y) : null);
    for (let x = cx - rx; x <= cx + rx; x++) if (P.get(x | 0, top | 0)) P.set(x, top, C.mask(.85, 0, 0));
  }
  // fringe / hair over the forehead
  if (o.hair === 'long' || o.hair === 'bob') {
    for (let x = cx - rx * 1.05; x <= cx + rx * 1.05; x++) { const d = (x - cx) / rx, h = (o.hair === 'bob' ? 7 : 5) * u + Math.sin(x * 1.3) * u * .8 - Math.abs(d) * 2 * u; for (let y = cy - ry - 1; y < cy - ry * .55 + h; y++) P.set(x, y, H(.5 - (y - cy + ry) * .02, x, y)); }
    if (o.hair === 'long') for (const sd of [-1, 1]) for (let y = cy - ry * .5; y < cy + ry * 1.3; y++) for (let k = 0; k < 2.6 * u; k++) P.set(cx + sd * (rx * .92 - k + (y > cy + ry * .5 ? 2 * u : 0)), y, H(.38 + k * .03, 0, 0));   // strands down over the cheeks
  }
  if (o.hair === 'helmet') {   // open half-face helmet, visor flipped up
    const HC = ramp(['#06070a', '#101318', '#1c2026', '#2c3138', '#40464e'], .3);
    P.ellipse(cx, cy - 2 * u, rx * 1.35, ry * 1.18, (x, y, dx, dy) => (dy < -.42 || Math.abs(dx) > .78) ? HC(.55 - dy * .3 + dx * lx * .2 + (dy < -.85 ? .2 : 0), x, y) : null);
    for (let y = cy - ry - 4 * u; y < cy - ry + 1 * u; y++) for (let x = cx - rx * 1.1; x <= cx + rx * 1.1; x++) P.set(x, y, ramp(['#020304', '#0a1018', '#1a2836'], .3)(.4 + (y - cy + ry) * .03, x, y));
    for (let k = 0; k < 6 * u; k++) P.set(cx - rx * .6 + k, cy - ry - 3 * u, [90, 110, 130]);
  }
  if (o.sweat) for (const [sx, sy] of [[-.7, -.5], [.75, -.3], [-.4, .2], [.55, .45]]) { const x = cx + sx * rx, y = cy + sy * ry; P.set(x, y, [176, 206, 226]); P.set(x, y + 1, [120, 160, 190]); }
}

// —— the mirror: a chrome-rimmed oval; kinds 'road' | 'gang' | 'stare' | 'away' ——
export const MW = 128, MH = 84;
export function mirrorArt(kind, o = {}) {
  const P = new PX(MW, MH), cx = MW / 2, cy = MH / 2 - 3, rx = MW / 2 - 4, ry = MH / 2 - 8;
  const inside = (x, y) => { const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry; return dx * dx + dy * dy <= 1; };
  const tint = o.tint ?? null;
  const Q = new PX(MW, MH);   // the reflected scene, clipped to the glass afterwards
  if (kind === 'road' || kind === 'gang') {
    const vx = cx + 8, vy = cy - 5, gang = kind === 'gang';
    Q.fill((x, y) => {
      if (gang && Math.abs(x - vx) > Math.max(2, (y - vy + 6) * 1.6)) return C.wall(.3 + fbm(x * .15, y * .15, 3) * .45 - (Math.abs(x - vx) > 50 ? .15 : 0), x, y);
      if (y < vy) return C.road(.12 + (vy - y) * .003, x, y);
      return C.road(.28 + (y - vy) * .016 + (fbm(x * .25, y * .4, 2) - .5) * .2, x, y);
    });
    if (!gang) { halo(Q, cx - 40, vy - 12, 12, [255, 150, 60], .9); halo(Q, cx + 44, vy - 14, 10, [255, 150, 60], .7); halo(Q, vx - 8, vy - 4, 5, [255, 150, 60], .5); for (let y = vy - 30; y < vy; y++) { Q.set(cx - 40, y + 14, [30, 30, 32]); } }
    else halo(Q, vx - 18, vy - 14, 8, [255, 200, 120], .8);
    const hx = vx - (gang ? 2 : 5), hy = vy + (gang ? 10 : 5), hr = gang ? 18 : 10;
    halo(Q, hx, hy, hr, [255, 250, 230], 1.25);
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) Q.set(hx + x, hy + y, [255, 255, 245]);
    for (let y = hy + 2; y < MH; y++) { const w = (y - hy) * .4; for (let x = hx - w; x <= hx + w; x++) if ((x + y) & 1) { const c = Q.get(x | 0, y) ?? [0, 0, 0]; Q.set(x, y, c.map(v => Math.min(255, v + 24))); } }
    Q.fill((x, y) => { const d = Math.hypot((x - 8) / 30, (y - MH) / 46); return d < 1 ? (d > .8 ? C.hair(.5, x, y) : C.hoodie(.45 - d * .3, x, y)) : null; });   // her shoulder and hair at the edge of the glass
  } else {   // her face fills the mirror
    Q.fill((x, y) => C.road(.1 + (fbm(x * .08, y * .08, 5) - .5) * .1, x, y));
    const fx = kind === 'stare' ? cx + 2 : cx + 10, fy = cy + 6;
    Q.ellipse(fx, fy + 20, 50, 50, (x, y, dx, dy) => C.hoodie(.48 - dy * .2 + (dx > .5 ? -.15 : 0), x, y));   // hood
    face(Q, fx, fy, 19, 25, { look: kind === 'stare' ? 'stare' : 'away', hair: 'long', mask: true, maskDown: kind === 'stare', lx: kind === 'stare' ? 1 : -1, glint: kind === 'stare' ? [150, 255, 190] : null });
  }
  if (tint) for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const c = Q.get(x, y); if (!c) continue; const k = (o.tintK ?? .35) * (.35 + .65 * x / MW); Q.set(x, y, c.map((v, i) => Math.min(255, v * (1 - k * .35) + tint[i] * k * (v / 255 + .12)))); }
  P.fill((x, y) => inside(x, y) ? Q.get(x, y) : null);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const dx = (x + .5 - cx) / (rx + 4), dy = (y + .5 - cy) / (ry + 4), r = dx * dx + dy * dy;
    if (r <= 1 && !inside(x, y)) P.set(x, y, C.chrome(.75 - dy * .4 - dx * .15 + (r > .94 ? -.35 : 0), x, y));
  }
  for (let y = cy + ry + 3; y < MH; y++) for (let x = cx - 4; x <= cx + 4; x++) P.set(x, y, C.chrome(.55 - (x - cx) * .06, x, y));
  for (let i = 0; i < 12; i++) { const x = cx - 38 + i, y = cy - 18 + i; if (inside(x, y)) { const c = P.get(x, y); if (c) P.set(x, y, c.map(v => Math.min(255, v + 36))); } }
  return P.done();
}

// —— Anto, close: visor up, bloodshot, sweating, shouting ——
export function antoArt(o = {}) {
  const P = new PX(90, 120), BG = ramp(['#0a0405', '#180808', '#2a0e0c'], .4);
  P.fill((x, y) => BG(.4 + (fbm(x * .06, y * .06, 9) - .5) * .5 + (x / 90) * .2, x, y));
  P.ellipse(45, 128, 50, 34, (x, y, dx, dy) => ramp(['#040405', '#0c0c0e', '#18181c', '#26262c'], .3)(.5 - dy * .2 + dx * .2, x, y));   // jacket, shoulders
  face(P, 45, 62, 22, 28, { look: 'shout', hair: 'helmet', stubble: true, sweat: true, lx: 1, skin: C.skin });
  if (o.tint) for (let y = 0; y < 120; y++) for (let x = 0; x < 90; x++) { const c = P.get(x, y); const k = .32 * (.3 + .7 * (1 - x / 90)); P.set(x, y, c.map((v, i) => Math.min(255, v * (1 - k * .3) + o.tint[i] * k * (v / 255 + .1)))); }
  return P.done();
}

// —— Sari's profile photo: short bob, smiling, warm indoor background ——
export function avatar() {
  const N = 48, P = new PX(N, N), BG = ramp(['#5a3e30', '#7a5a46', '#9a785e', '#b49478'], .35), TOP = ramp(['#4a6a7a', '#6a8a9a', '#8aaab8', '#a8c4d0'], .3);
  P.fill((x, y) => BG(.55 + (fbm(x * .12, y * .12, 4) - .5) * .5 - y * .004, x, y));
  P.ellipse(24, 52, 20, 14, (x, y, dx, dy) => TOP(.6 - dx * .2 - dy * .1, x, y));
  face(P, 24, 22, 11, 14, { look: 'smile', hair: 'bob', lx: -1 });
  P.set(14, 27, [220, 200, 120]); P.set(34, 27, [220, 200, 120]);   // small earrings
  return P.done();
}
// model sheet row
export async function drawCloseups(g, x0, y0, w) {
  g.fillStyle = '#e9e4d6'; g.font = '400 36px "IM Fell English"'; g.fillText('Close-up: spion & foto profil', x0, y0 + 30);
  const items = [[mirrorArt('road'), 'Spion · satu lampu', 'jaraknya selalu sama'], [mirrorArt('gang'), 'Spion · di mulut gang', 'lebih dekat'], [mirrorArt('away', { tint: [255, 40, 30] }), 'Spion · lampu merah', 'ia tidak menoleh ke Anto'], [mirrorArt('stare', { tint: [60, 255, 130] }), 'Spion · lampu hijau', 'menatap lurus ke mata Rudi'], [avatar(), 'Foto profil "Sari W."', 'rambut pendek, tersenyum'], [antoArt({ tint: [255, 40, 30] }), 'Anto · close-up', 'mata merah, berteriak']];
  let x = x0; const top = y0 + 50; g.imageSmoothingEnabled = false;
  for (const [c, label, note] of items) {
    const s = c.width === 48 ? 4 : c.width === 90 ? 1.6 : 1.8, cw = c.width * s, ch = c.height * s;
    g.fillStyle = '#161a20'; g.fillRect(x, top, 220, 200); g.drawImage(c, x + (220 - cw) / 2, top + (200 - ch) / 2, cw, ch);
    g.fillStyle = '#e9e4d6'; g.font = '400 23px "IM Fell English"'; g.fillText(label, x + 4, top + 232);
    g.fillStyle = '#9a9484'; g.font = 'italic 400 20px "IM Fell English"'; g.fillText(note, x + 4, top + 258);
    x += 228;
  }
}
