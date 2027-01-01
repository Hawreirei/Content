// Scene kit: everything between "I have models" and "I have a shot". Sets, the camera and light of each set, the grips that hold tools, the film runner.
// A shot = add(seconds, () => ({ scene, tick(t, u), cam, light, bank, opt })). Scenes are built on first use, so render workers stay light.
// cam: [eye, look, fov, eye at the end, look at the end, fov at the end] · light: a name in LIGHT · bank: [x, y, z, scale] far shore · opt: passed to the renderer
import { THREE, V, makeWorld, aim, group, put, U, cel, mesh, merge, inst, rng, lerp, clamp, ramp, smooth, col } from './engine.js';
import * as P from './props.js'; import * as F from './food.js'; import * as X from './fx.js'; import * as S from './set.js';
import { hand, hold, gripRod } from './hand.js'; import * as C from './potong.js'; import * as Y from './sayur.js'; import { surf, tube, tint } from './shapes.js';
const PI = Math.PI, TAU = PI * 2; export const LV = P.LV;
export let CAM;                                                                     // the camera of the running film (live)

// ---------- small tools ----------
export const scene = (...o) => { const s = new THREE.Scene(); s.add(...o); return s; };
export const face = (...o) => o.forEach(q => q.quaternion.copy(CAM.quaternion));
export const hop = (t, t0, d) => { const u = ramp(t, t0, t0 + d); return u * u; };           // free fall 0→1
// smooth curve through keys: natural cubic spline in time, so speed never jumps
export const keys5 = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) return lerp(ks[i][1], ks[i + 1][1], C.ease(t, ks[i][0], ks[i + 1][0])); return ks[ks.length - 1][1]; };
export const tint3 = (g, k) => { const a = g.attributes.aCol.array; for (let i = 0; i < a.length; i += 3) a[i] = k; return g; };
export const from = (o, p) => o.localToWorld(V(...p));
// a second copy of a built model: same geometry and materials, own ink ids
export const salin = o => { const g = group(); o.updateMatrixWorld(true); const iv = o.matrixWorld.clone().invert(); o.traverse(q => { if (!q.isMesh) return; const m = q.isInstancedMesh ? q.clone() : mesh(q.geometry, q.material); m.matrix.copy(iv).multiply(q.matrixWorld); m.matrix.decompose(m.position, m.quaternion, m.scale); if (q.isInstancedMesh) m.onBeforeRender = q.onBeforeRender; g.add(m); }); return g; };
// head direction, back direction, place, size
export const pose = (p, head, back, at, k) => { P.basis(p, head, back, at, k); return p; };
export const palem = (h, sd) => { const R = rng(sd), L = [tint(tube([[0, 0, 0], [.10, h * .5, 0], [.02, h, 0]], [.075, .055, .05], { seg: 8, n: 12 }), [1, 1, 1], 0)]; for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + R() * .3, l = .85 + R() * .35, up = .75 + R() * .7; L.push(surf((u, v) => { const w = (u - .5) * .20 * Math.sin(PI * clamp(v * .93 + .05)) * (1 + .5 * Math.sin(v * 60)), x = v * l, y = up * x - 1.05 * x * x; return [Math.cos(a) * x + .02 - Math.sin(a) * w, h + y - Math.abs(w) * .5, Math.sin(a) * x + Math.cos(a) * w]; }, 4, 30)); } return mesh(merge(L), cel('#3E3A2A', { pat: 'none', line: false }), { shadow: false }); };

// ---------- light: [sun direction, sun colour, shade colour] + grade per situation ----------
export const LIGHT = {
  day:   { sun: [.58, .76, .26], lit: '#FFF1D8', sh: '#696771', opt: { lut: 'day', dap: .10, shafts: .018 } },
  close: { sun: [.54, .80, .28], lit: '#FFF2DC', sh: '#706C74', opt: { lut: 'close', dap: .14, shafts: .03 } },
  fire:  { sun: [.62, .74, -.12], lit: '#FFEBCB', sh: '#5E606C', opt: { lut: 'fire', dap: .20, bloom: 1.0, vig: .34 } },
  pot:   { sun: [.34, .84, .40], lit: '#FFF0D6', sh: '#6C6A72', opt: { lut: 'fire', dap: .05, bloom: .9, vig: .30 } },
  dusk:  { sun: [.52, .62, .52], lit: '#FFE3BE', sh: '#6C6872', opt: { lut: 'day', shafts: .012, sunC: '#FFC07A', haze: [12, .03, .10], hazeC: '#D9A071', dof: [5, 10, .30] } },
};

// ---------- shared sets ----------
// deck corner over the pond: weathered planks run away to the upper right, bamboo post and bench on the left
export function terrace({ post = [-.62, -2.9], at = [0, 0, -.2], ry = .62, n = 12, len = 9, bench = true, plants = true, water = -1.05, rocks = [[-1.1, -6.2, .42, 5], [1.7, -7.2, .34, 9]], seed = 6, c, pond = {} } = {}) {
  const g = group(put(S.deck({ n, len, seed, c }), at, [0, ry, 0])), pd = S.pond({ y: water, rocks, ...pond }); g.add(pd);
  if (post) { g.add(put(S.bamboo(8, .20), [post[0], water, post[1]], [0, 0, -.02]), put(S.bamboo(8, .17, 4), [post[0] - 1.35, water, post[1] - .9], [0, 0, -.06])); if (bench) g.add(put(S.bench(), [post[0] - 1.02, -.25, post[1] + .35], [0, .16, 0], .92), put(P.ketel(), [post[0] - .62, .86, post[1] + .30], [0, .3, 0], .9));
    if (plants) g.add(put(S.sprig(7, .95), [post[0] + .55, -.62, post[1] - .1]), put(S.sprig(3, .80), [post[0] - .35, -.30, post[1] - .55])); }
  g.userData.tick = pd.userData.tick; g.userData.pond = pd; g.userData.bankAt = pd.userData.bankAt; return g;
}
// chopping board with a corner toward the viewer
export const boardSet = ({ w = 4.4, d = 3.1, corner = [.40, 2.28], y = .06, ry = -.36, t: o = {}, stain = [.62, .60] } = {}) => { const t = terrace({ at: [0, 0, .62], ry: -.36, n: 8, len: 9, ...o }), c = Math.cos(ry), n = Math.sin(ry), cx = w / 2, cz = d / 2; /* the front-right corner of the slab points at the viewer */ const s = scene(t, put(P.board(w, d, .34, [w / 2 - stain[0], d / 2 - stain[1]]), [corner[0] - (c * cx + n * cz), y, corner[1] - (-n * cx + c * cz)], [0, ry, 0])); s.userData.t = t; return s; };
export const whitebowl = (r = .44) => P.bowl(r, r * .78, { out: '#C9D3D2', inn: '#DDE0DA' });
export const bluebowl = (r = .62, h = .72) => P.bowl(r, r * h, { out: '#7FA9BC', inn: '#CFC8B6', th: .06 });
export const darkbowl = (r = .95, k = .66) => P.bowl(r, r * k, { out: '#3E302F', inn: '#4A3836', lip: '#5A4644', th: .07, rough: .36, spec: .4 });
export const PR = (o = {}) => F.prawn(o);
// a prawn already opened and buttered
export function dressed(seed, o = {}) { const p = PR({ seed, claws: false, meat: true, bend: .55, ...o }), b = F.butter(p.userData.S, seed); p.add(b); p.userData.b = b; return p; }

export const BCAM = [[.05, 2.72, 5.35], [.02, .40, .20], 37, [.05, 2.69, 5.27], [.02, .405, .20], 36.8];
// ---------- the cutting station: one frame for every cut. z = 0 is the first knife plane, +z toward the viewer, y = 0 the board ----------
export const TOP = .40, RAJANG = [0, TOP, .78], YAW = .24;
// blade + fist, driven by an irama (rhythm). x0: heel
export function pisau(par, { x0 = -.98, L = 2.12, H = .76, tilt = -.012, band = .42, side = 'R' } = {}) { const k = C.golok(L, H, band), h = hand('fist', { side, arm: 2.4 }); par.add(k, h);
  // the tip stays by the board and the heel swings: q.y is the height of the edge over the thing being cut (x = 0)
  return (q, { rock = .30, dx = 0 } = {}) => { const th = q.th = rock * q.y / .5; put(k, [x0 + dx, q.y + .012 - x0 * Math.sin(th), q.z + .016], [.02, 0, tilt - th]); k.updateMatrix(); const c = V(-.03, H * .70, 0).applyMatrix4(k.matrix); hold(h, [c.x, c.y, c.z], [.46, -.84, .14], [.02, -.10, -1], .74); return k; }; }
export const qr = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));

// ---------- stove, pot and fire on the landing: one set reused by every pot shot ----------
export function fireplace({ at = [0, 0, 0], ring = 1 } = {}) { // front-left mouth, two split logs, embers, licks under the pot
  const M = [Math.cos(P.MOUTH), Math.sin(P.MOUTH)], b = group(P.stove(), put(P.pot(), [0, P.POTY, 0], [0, -.42, 0])), lg = (len, r, sd, d, side, y, yaw, tilt) => { const l = P.log(len, r, sd, [.0, len * .36]); put(l, [M[0] * d - M[1] * side, y, M[1] * d + M[0] * side]); l.rotation.set(0, PI - P.MOUTH + yaw, tilt); b.add(l); };
  lg(1.75, .215, 2, 1.22, .16, .27, .16, .15); lg(1.25, .135, 5, 1.20, -.27, .19, -.16, .14); lg(1.0, .10, 8, .84, -.02, .42, .40, .10);
  const fl = [[1.00, .16, .80, .66], [1.10, -.06, .74, .74], [.86, .00, 1.10, .50], [1.18, -.22, .58, .56], [.94, .40, .66, .48], [.90, -.42, .62, .50]].map(([d, sd, w, h], i) => put(X.flame(w, h, i * 1.7, 1.20), [M[0] * d - M[1] * sd, .20, M[1] * d + M[0] * sd])), fr = put(X.fireRing(1.02, .26, ring * .62, .10, PI / 2 - P.MOUTH), [0, .60, 0]), gl = put(X.glow(2.0, 1.1, '#FF7A22', .26), [M[0] * 1.02, .34, M[1] * 1.02]), em = put(X.embers(20, { box: [.7, .1, .5], rise: 1.1, size: .010 }), [M[0] * 1.05, .30, M[1] * 1.05]);
  b.add(...fl, fr, gl, em); const o = put(b, at); o.userData.tick = t => { const q = b.getWorldQuaternion(new THREE.Quaternion()).invert(); [...fl, gl].forEach(f => f.quaternion.copy(q).multiply(CAM.quaternion)); const k = 1 + .06 * Math.sin(t * 8.1) * Math.sin(t * 5.3), a = b.localToWorld(V(M[0] * .98, .40, M[1] * .98)); U.uFire.value[0].set(a.x, a.y, a.z, 1.15 * k); const c = b.localToWorld(V(-.10, .60, 1.10)); U.uFire.value[1].set(c.x, c.y, c.z, .20 * k); }; return o; }
let _pot;
export function potSet() { if (_pot) return _pot; const pd = S.pond({ y: -.75, rocks: [[-.18, -3.75, .27, 5]], sz: [-9, -1], stones: 90, glints: 1.0 }), fp = fireplace(), s = scene(pd, fp, put(S.deck({ n: 6, len: 3.6, seed: 4, pw: .60 }), [2.35, -.10, -2.95], [0, -.42, 0]), put(S.deck({ n: 9, len: 6, seed: 9, c: '#8E7A58' }), [-.75, 0, 1.55], [0, .75, 0]));
  s.add(inst(S.rockGeo(3), cel('#5A524C', { map: 'stone', tri: true, ms: .8 }), 26, (i, r) => ({ p: [.9 + r() * .9, .01, 1.0 + r() * 1.1], s: .015 + r() * r() * .05, r: [r() * 3, r() * 6, 0] }))); _pot = { s, acts: [], tick(t) { pd.userData.tick(t); fp.userData.tick(t); } }; return _pot; }
export const potCam = [[-.02, 5.45, 4.02], [-.02, 1.22, .22], 36.5, [-.02, 5.40, 3.98], [-.02, 1.225, .22], 36.3];
export function potShot(make) { const P0 = potSet(), act = group(); P0.s.add(act); P0.acts.push(act); act.visible = false; const f = make(act), sm = f.steam === 0 ? [] : [0, 1].map(i => put(X.steam(1.5, 2.3, { a: f.steam ?? .16, seed: i * 3 + 1 }), [-.35 + i * .7, LV + .02, -.55 + i * .15])); if (sm.length) act.add(...sm);
  return { scene: P0.s, light: 'pot', cam: f.cam || potCam, opt: { look: [0, .8, 0], dap: .05, shafts: .0, haze: [9, .05, .14], ...f.opt }, tick: (t, u) => { P0.acts.forEach(a => a.visible = a === act); P0.tick(t); face(...sm); f.tick(t, u); } }; }
export const RB = .885, broth = (c = '#CDAE7C', p = [.30, .3, .15], o) => put(F.soup(RB, c, p, o), [0, LV, 0]);
// things that ride the broth, half sunk: [object, radius, angle, yaw, tilt, depth]. one slow drift, no jitter
export function floaters(par, list) { list.forEach(o => par.add(o[0])); return (t, sp = .12, y = LV, push = 0) => list.forEach(([m, r, a, ry = 0, tilt = 0, sink = 0], i) => { const q = a - t * sp * (1.4 - r), k = r + push * (.86 - r); m.position.set(Math.cos(q) * k, y - sink + .006 * Math.sin(t * 2.2 + i * 1.7), Math.sin(q) * k); m.rotation.set(tilt, ry - q + a, .03 * Math.sin(t * 1.8 + i), 'YXZ'); }); }
export const clump = (r, seed, n = 13) => { const m = F.mince(r, n, seed, .78); m.userData.set = c => { m.material.uniforms.uP.value.x = c; }; return m; };
export const dome = r => { const m = F.mince(r, 84, 3, .88, .016, .90, .075); m.userData.set = c => { m.material.uniforms.uP.value.x = c; }; return m; };
export const stick = (r, l, seed = 0) => mesh(tint3(C.irisan(C.batang(0, 0, r), -l / 2, l / 2, { nu: 22, nv: 4 }), .4 + (seed * .37) % .6), C.batangM());
export const crescent = (r = .13) => put(mesh(C.irisan(C.merah(r, .3), -.035, 0, { nu: 40, nv: 2 }), C.merahM()), null, [-PI / 2 + .1, 0, 0]);
export const pork = (g, n = 11, sd = 30, r0 = .115) => { const L = []; for (let i = 0; i < n; i++) { const o = clump(r0 + (i % 3) * .012, sd + i, 9); o.userData.set(1); L.push([o, .64 + (i % 2) * .08, i / n * TAU, i, 0, .045]); } return floaters(g, L); };
export const garnish = (n = 6, sd = 0) => [...Array(n)].map((_, i) => { const st = i % 2, o = group(st ? stick(.040, .30, i) : crescent(.13)); return [o, .70 + (i % 3) * .05, i * TAU / n + sd, i * 2.1, 0, st ? .008 : .030]; });
// ten stalks, bundled; on release they fan apart a little
export const bundle = (n = 11) => { const g = group(), R = rng(12), L = []; for (let i = 0; i < n; i++) { const m = stick(.052 + R() * .008, .78 + R() * .12, i); g.add(m); L.push([m, (i - (n - 1) / 2), R(), R()]); } g.userData.set = (fan) => L.forEach(([m, k, a, b]) => { const tight = [k * .048, ((Math.abs(k * 7) | 0) % 3) * .075, (a - .5) * .06], wide = [k * .098, .012 + (Math.abs(k) % 2) * .012, (a - .5) * .16]; m.position.set(...tight.map((v, i) => lerp(v, wide[i], fan))); m.rotation.set(0, lerp(k * .01, (b - .5) * .22 + k * .02, fan), 0); }); g.userData.set(0); return g; };
// the cooked bed: scalloped leaves shingled to the right, their stalks together on the left
export const greens = () => { const g = group(), R = rng(21); [[.10, .035, -.42, .34, .1], [.16, .030, .44, -.42, .3], [.34, .055, -.20, .20, .2], [.32, .060, .26, -.18, .15], [.06, .085, -.18, .16, .45], [.10, .095, .20, -.10, .55], [-.08, .125, .02, .04, .8]].forEach(([x, y, z, a, h], i) => { const lf = mesh(Y.daunGeo({ L: .74, W: .34, droop: -.10, seed: 30 + i, hue: h, cup: -.05, wave: .035, lobes: 6 }), Y.daunM()); lf.rotation.set(-PI / 2, 0, -PI / 2); const st = mesh(Y.tub([[-.62, .0, 0], [-.30, .022, .01], [.02, .024, 0], [.20, .02, 0]], [.052, .046, .032, .016]), Y.tangkaiM()); lf.position.set(-.04, .016, 0); g.add(put(group(st, lf), [x - .10, y, z], [0, a, .01])); }); return g; };
export const RIMSTICK = g => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3; if (Math.cos(a) < -.75) continue; g.add(put(stick(.042, .34, i), [Math.cos(a) * .73, LV + .008, Math.sin(a) * .73], [0, -a + .2, 0])); } };

// ---------- charcoal grill: its near corner points at the viewer; prawns lie tail to the lower left, head to the upper right ----------
export const GR = -.55; let _gr; function grillSet() { if (_gr) return _gr; const tr = terrace({ post: [-.98, -2.35], at: [0, -.02, .2], ry: -.42, len: 8, rocks: [[-.2, -5.2, .30, 5], [1.7, -7.2, .4, 9]] }), G = P.grill(3.0, 1.95, .82), g = put(group(G), [-.16, .80, 0], [0, GR, 0]), s = scene(tr, g), R = rng(2), fl = []; for (let i = 0; i < 10; i++) { const f = put(X.flame(.40 + R() * .26, .34 + R() * .24, 40 + i, .85), [-1.2 + i * .26, .44, (R() - .5) * 1.3]); g.add(f); fl.push(f); }
  const gl = put(X.glow(2.8, 1.4, '#FF7A22', .14), [0, .62, .2]), em = put(X.embers(24, { box: [2.4, .1, 1.4], rise: 1.7, size: .010 }), [0, .62, 0]), sm = [0, 1, 2].map(i => put(X.steam(1.6, 2.5, { a: .26, seed: i * 3 + 1, c: '#DCE6E2' }), [-.7 + i * .7, .92, -.2])); g.add(gl, em, ...sm);
  _gr = { s, g, tr, top: G.userData.top, sm, fl, acts: [], tick(t) { tr.userData.tick(t); const iq = g.quaternion.clone().invert(); [...fl, gl, ...sm].forEach(o => o.quaternion.copy(iq).multiply(CAM.quaternion)); const k = 1 + .07 * Math.sin(t * 8) * Math.sin(t * 5.1); U.uFire.value[0].set(-.45, 1.28, .30, .50 * k); U.uFire.value[1].set(.40, 1.28, .30, .42 * k); } }; return _gr; }
export function grillShot(cam, make) { const G = grillSet(), act = group(); G.g.add(act); G.acts.push(act); act.visible = false; const f = make(act, G); return { scene: G.s, light: 'pot', bank: [.25, -1.05, -13.2, .66], cam, opt: { look: [.1, 1.2, 0], dap: .05, haze: [9, .04, .12], hazeC: '#A9D2C8', smoke: .012, ...f.opt }, tick: (t, u) => { G.acts.forEach(a => a.visible = a === act); G.fl.forEach(o => o.scale.setScalar(1)); G.tick(t); G.sm.forEach(o => o.userData.a.value = f.smoke ?? .20); f.tick(t, u); } }; }
// place a prawn on the bars. x: position along the grill, z: across; the back leans a little away so the near flank shows
export const GY = .25, HD = [.90, .02, -.42], lay = (p, x, z, y, k = .74, roll = 0) => { const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -GR), h = V(.80, .03 + roll, -.60).applyQuaternion(q), b = V(-.16, .96, -.22).applyQuaternion(q); return pose(p, [h.x, h.y, h.z], [b.x, b.y, b.z], [x, y, z], k); }, ROW = [[-.92, -.10], [-.10, -.02], [.72, .06]];
export const cook3 = (g, G, k = .74) => ROW.map(([x, z], i) => { const p = lay(dressed(80 + i), x, z, G.top + GY * k / .74, k); g.add(p); return p; });
export const tongHold = (to, h, dir, up, at, k, open, s = .62) => { P.basis(to, dir, up, at, k); to.userData.open(open); to.updateMatrix(); const e = V(2.15, 0, 0).applyMatrix4(to.matrix), dr = V(1, 0, 0).applyQuaternion(to.quaternion); gripRod(h, [e.x, e.y, e.z], [-dr.x, -dr.y, -dr.z], [.75, .35, .45], s); };

// ---------- soup: a clear broth with everything half under the surface ----------
export const bakso = (r, seed) => { const m = F.mince(r, 15, seed, .86, undefined, .80, .20); m.material.uniforms.uP.value.x = 1; return m; };
export const pangkal = (L, w, seed) => { const g = group(), R = rng(seed); for (let i = 0; i < 3; i++) { const k = i - 1; g.add(put(mesh(Y.tub([[-L / 2, 0, 0], [0, .02, k * .02], [L / 2, .01, k * .06]], [w * (1 - Math.abs(k) * .25), w * .95, w * .72, w * .5]), Y.tangkaiM()), [R() * .05, Math.abs(k) * -.03, k * w * 1.15], [k * .3, 0, 0])); } return g; };
export function soupTop(r = .85, seed = 1, { c = '#A3AE84', herbs = 0, y = 0 } = {}) {
  const g = group(put(F.soup(r, c, [.18, .10, .30], { tint: '#E2E8C4', dens: 4.2, refl: 1.2, bump: .24 }), [0, y, 0])), R = rng(seed), q = r / .85;
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3 + R() * .3, lf = mesh(Y.daunGeo({ L: .62 * q, W: .40 * q, droop: .25, seed: seed + i, hue: .1 + R() * .4, cup: -.04, wave: .05, lobes: 6 }), Y.daunM()); lf.rotation.set(-PI / 2, 0, 0); g.add(put(group(lf), [Math.cos(a) * r * .74, y - .018 + (i % 2) * .016, Math.sin(a) * r * .74], [.06, -a + 1.9 + R() * .5, 0])); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .75 + R() * .3; g.add(put(pangkal((.50 + R() * .10) * q, .070 * q, seed + i), [Math.cos(a) * r * .66, y + .012, Math.sin(a) * r * .66], [0, -a + 1.45 + R() * .4, 0])); }
  for (let i = 0; i < 13; i++) { const a = i * 2.4, d = i ? r * .115 * Math.sqrt(i) : 0; g.add(put(bakso(r * (.125 + .018 * (i % 3)), seed * 10 + i), [Math.cos(a) * d, y - .035 + (i < 5 ? .060 * q : 0), Math.sin(a) * d], [0, a, 0])); }
  if (herbs) { const H = [...Array(herbs)].map((_, i) => { const a = i * 2.4, d = r * .44 * Math.sqrt((i + .5) / herbs); return { p: [Math.cos(a) * d, y + (.150 - d * .16) * q + (i % 3) * .006, Math.sin(a) * d], r: [R() * 3, R() * 3, R() * 3], s: [.026 * q, .040 * q, .026 * q], c: [.9 + R() * .2, .9 + R() * .2, .9] }; }), m = F.stems(herbs, i => H[i], '#3F8436', { seed }); m.userData.L = H; g.add(m); g.userData.herbs = m; }
  return g;
}

// ---------- film runner ----------
// const { add, selesai } = film({ musik }); add(...); export const { build, DURATION, SHOTS } = selesai();
// add(len, make, { bunyi, nama }) or add(len, shot) with shot = { make, bunyi, nama } from siap.js. bunyi: [[time in the shot, sound, options]…] → tools/mix.py
export function film({ musik = {} } = {}) {
  const SH = [], add = (len, make, o = {}) => { if (typeof make !== 'function') { const B = b => typeof b === 'function' ? b(len) : b || []; o = { ...make, ...o, bunyi: [...B(make.bunyi), ...B(o.bunyi)] }; make = make.make; } SH.push({ len, make, bunyi: o.bunyi || [], nama: o.nama || '' }); };
  const selesai = () => { let T0 = 0, BANK; for (const s of SH) { s.t0 = T0; T0 += s.len; s.t1 = T0; } const DURATION = Math.round(T0 * 30) / 30;
    if (typeof window !== 'undefined') { window.SHOTS = SH; window.LEMBAR = { durasi: DURATION, musik, adegan: SH.map(({ t0, len, nama, bunyi }) => ({ nama, t0, len, bunyi })) }; }
    return { DURATION, SHOTS: SH, async build(canvas, o) {
      const W = makeWorld(canvas, o); CAM = W.camera;
      return t => { const s = SH.find(q => t < q.t1 - 1e-4) || SH[SH.length - 1], k = clamp(t - s.t0, 0, s.len), u = k / s.len; if (!s.r) s.r = s.make(s.len); const r = s.r, L = LIGHT[r.light || 'day'];
        U.uSun.value.set(...(r.sun || L.sun)).normalize(); U.uLit.value.copy(col(L.lit)); U.uShT.value.copy(col(L.sh)); for (const f of U.uFire.value) f.w = 0;
        if (r.bank) { BANK = BANK || S.bank(); r.scene.add(put(BANK, r.bank.slice(0, 3), null, r.bank[3] || 1)); }
        const [p0, l0, f0, p1 = p0, l1 = l0, f1 = f0] = typeof r.cam === 'function' ? r.cam(k) : r.cam, e = u * .8 + .2 * smooth(u, 0, 1); aim(W, p0.map((v, i) => lerp(v, p1[i], e)), l0.map((v, i) => lerp(v, l1[i], e)), lerp(f0, f1, e)); U.uTime.value = t; r.scene.updateMatrixWorld(true); r.tick && r.tick(k, u); W.render(r.scene, t, { ...L.opt, ...r.opt }); };
    } }; };
  return { add, selesai };
}
