// Kitchen and garden props. Origin at the base centre unless noted. Pot radius ≈ 1 is the scale reference.
import { THREE, V, cel, mesh, merge, group, put, sdf, smin, rcone, xf, rng, lerp, clamp, newId, PAT } from './engine.js';
import { lathe, tube, surf, slab, extrude, chunk, tint } from './shapes.js';
const once = {}; const mat = (k, f) => once[k] || (once[k] = f());
export const wood = (c, p = 'wood') => mat('w' + c + p, () => cel(c, { pat: p }));
export const steel = () => mat('steel', () => cel('#8A8F96', { pat: 'metal', spec: .8 }));
export const darkwood = () => wood('#6B3F26');

// ---------- places ----------
export function deck({ w = 9, n = 8, pw = .62, len = 6, seed = 2, c = '#B08C58', gap = .035 } = {}) {
  const r = rng(seed), L = []; for (let i = 0; i < n; i++) { const g = slab(len + (r() - .5) * .3, .16, pw - gap, { r: .03, b: .018, grain: 1, pid: i % 7 }); xf(g, { p: [(r() - .5) * .25, -.16 + (r() - .5) * .012, (i - (n - 1) / 2) * pw] }); const k = .84 + r() * .26; tint(g, [k, r(), 1]); L.push(g);
    for (const x of [-1, 1]) { const q = new THREE.CylinderGeometry(.028, .028, .012, 10); L.push(tint(xf(merge([q]), { p: [x * (len / 2 - .28), .004, (i - (n - 1) / 2) * pw] }), [.3, 0, 1], i % 7)); } }
  const m = cel(c, { pat: 'wood', extra: 'base *= vC.r;' }); return mesh(merge(L), m);
}
export function bamboo(h = 6, r = .22) { const L = []; let y = 0, i = 0; while (y < h) { const s = .95 + (i % 3) * .12; L.push(tint(lathe([[r * .97, y], [r, y + s * .1], [r * .985, y + s * .5], [r * 1.0, y + s * .93], [r * 1.12, y + s * .965], [r * 1.10, y + s * .99], [r * .97, y + s]], { seg: 30, n: 26 }), [1, 1, 1], i % 2)); y += s; i++; } return mesh(merge(L), mat('bam', () => cel('#CDA653', { pat: 'bamboo', spec: .5 }))); }
export function bench() { const m = wood('#8A8372'), g = group(mesh(slab(2.4, .16, .8, { grain: 1 }), m)); g.children[0].position.y = 1.1; for (const x of [-.9, .9]) g.add(put(mesh(slab(.18, 1.1, .5), m), [x, 0, 0])); return g; }

// ---------- pot & stove ----------
const POT = [[0, .0], [.45, .0], [.72, .05], [.93, .26], [1.015, .52], [1.0, .72], [.965, .80], [1.03, .845], [1.075, .90], [1.055, .965], [.985, .985], [.91, .965], [.872, .915], [.862, .84], [.885, .68], [.86, .42], [.70, .17], [.4, .07], [0, .055]];
export function pot() {
  const m = mat('pot', () => cel('#A26A3C', { pat: 'clay', p: [.86, .34, 0, 0], spec: .2 })), id = newId(8), g = group(mesh(lathe(POT, { seg: 110, n: 110 }), m, { id }));
  for (const s of [-1, 1]) g.add(mesh(tube([[s * .93, .70, -.30], [s * 1.14, .75, -.29], [s * 1.29, .78, -.12], [s * 1.30, .78, .12], [s * 1.15, .75, .29], [s * .93, .70, .30]], [.105, .095, .085, .085, .095, .105], { n: 30, flat: 1.15 }), m, { id: id + 1 }));
  return g;
}
export function lid() { const m = mat('lid', () => cel('#B87743', { pat: 'clay', p: [-9, -10, 0, 0], spec: .3 })), id = newId(8);
  return group(mesh(lathe([[.99, .0], [1.01, .03], [.99, .07], [.93, .10], [.80, .19], [.55, .30], [.25, .37], [.16, .385], [0, .39]], { seg: 90, n: 60 }), m, { id }), mesh(lathe([[.93, .06], [.80, .14], [.55, .25], [.25, .32], [0, .34]], { seg: 60, n: 30 }), cel('#8A5630', { pat: 'clay', p: [-9, -10, 0, 0] }), { id: id + 2 }), mesh(lathe([[.13, .37], [.125, .43], [.19, .47], [.215, .52], [.19, .565], [.10, .58], [0, .585]], { seg: 40, n: 40 }), m, { id: id + 1 })); }
export function stove() {
  const f = (x, y, z) => { const r = Math.hypot(x, z), R = 1.10 + y * .10; let d = Math.max(r - R, Math.abs(y - .42) - .42); d = Math.max(d, -(r - (R - .27)));
    const a = Math.atan2(z, x) - 2.02, ox = Math.sin(a) * r, oz = Math.cos(a) * r; const o = Math.max(Math.abs(ox) - .50, y - .56 + ox * ox * .5, -oz); d = -smin(-d, o, .06); return d; };
  const g = group(mesh(sdf(f, [-1.4, -.06, -1.4], [1.4, .94, 1.4], .042), mat('stove', () => cel('#7D7671', { pat: 'stone' }))));
  const im = mat('blk', () => cel('#3A3537', { pat: 'iron' })); for (const a of [.62, 2.75, 4.75]) { const b = mesh(slab(.24, .30, .42, { r: .05, b: .03 }), im); b.position.set(Math.cos(a) * 1.02, .80, Math.sin(a) * 1.02); b.rotation.y = -a; g.add(b); }
  const ash = mesh(lathe([[0, .10], [.5, .12], [.9, .05]], { seg: 40, n: 12 }), mat('ash', () => cel('#5A4A44', { pat: 'coal' })), { shadow: false }); g.add(ash); return g;
}
export function log(len = 1.7, r = .17, seed = 1, hot = [.35, .95]) { // x: outer end −, burning end +
  const R = rng(seed), k = [...Array(9)].map(() => .86 + R() * .25), g = surf((u, v) => { const a = u * 6.2832, q = u * 9, i = Math.floor(q) % 9, w = lerp(k[i], k[(i + 1) % 9], q % 1), rr = r * w * (1 - .12 * v); return [(v - .5) * len, Math.sin(a) * rr, Math.cos(a) * rr]; }, 36, 20, (u, v) => [v * 1.5, u]);
  const cap = new THREE.CircleGeometry(r * .97, 22); cap.rotateY(-Math.PI / 2); cap.translate(-len / 2, 0, 0);
  return group(mesh(g, cel('#A8683A', { pat: 'log', p: [hot[0], hot[1], 0, 0] })), mesh(cap, mat('logcap', () => cel('#D09A5C', { pat: 'none', extra: 'float r=length(vUv*2.-1.); base*=1.-.2*smoothstep(.4,.6,sin(r*26.+2.*fb(vUv*5.)));' }))));
}

// ---------- bowls, basin, tray ----------
export function bowl(r = .7, h = .45, { out = '#8FB4C2', inn = '#D9CFBB', foot = .42, th = .045, pat = 'enamel', lip } = {}) {
  const o = [[0, .0], [r * foot * .9, 0], [r * foot, .015], [r * foot * .98, h * .10], [r * .72, h * .28], [r * .92, h * .62], [r, h * .97]], i = [[r - th * .3, h * 1.0], [r - th, h * .96], [r * .90 - th, h * .62], [r * .68 - th * .5, h * .30], [r * .35, h * .16], [0, h * .13]], id = newId(8);
  return group(mesh(lathe(o, { seg: 84, n: 50 }), mat('bo' + out + pat, () => cel(out, { pat, spec: .5 })), { id }), mesh(lathe([[r, h * .965], [r + .004, h * .99], [r - th * .5, h * 1.012], [r - th, h * .955]], { seg: 84, n: 10 }), mat('bl' + (lip || inn), () => cel(lip || inn, { pat: 'enamel', spec: .6 })), { id: id + 1 }), mesh(lathe(i, { seg: 84, n: 40 }), mat('bi' + inn, () => cel(inn, { pat: 'enamel', spec: .3 })), { id: id + 2 }));
}
export function basin(r = 1.5, h = .62) {
  const id = newId(8), wh = mat('bw', () => cel('#C9D6DA', { pat: 'enamel', spec: .5 }));
  return group(mesh(lathe([[0, 0], [r * .62, 0], [r * .70, .03], [r * .86, h * .5], [r * .95, h * .94]], { seg: 110, n: 40 }), wh, { id }), mesh(lathe([[r * .93, h * .94], [r * .84, h * .5], [r * .68, .08], [r * .55, .05], [0, .05]], { seg: 110, n: 40 }), mat('bwi', () => cel('#DCE8EA', { pat: 'enamel' })), { id: id + 1 }), mesh(lathe([[r * .925, h * .93], [r * .945, h * 1.0], [r * .985, h * 1.03], [r * 1.03, h * 1.0], [r * 1.035, h * .95], [r * .95, h * .90]], { seg: 120, n: 28 }), mat('bor', () => cel('#E8603C', { pat: 'enamel', spec: .8 })), { id: id + 2 }));
}
export function tray(r = 1.25, h = .42) { const m = mat('tr', () => cel('#C99C58', { pat: 'weave', p: [70, 9, 0, 0] })), id = newId(8), wrap = [];
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; const q = new THREE.TorusGeometry(.078, .02, 7, 16); q.rotateY(-a); q.translate(Math.cos(a) * r, h, Math.sin(a) * r); wrap.push(tint(merge([q]), [1, 1, 1])); }
  const rim = new THREE.TorusGeometry(r, .062, 12, 110); rim.rotateX(Math.PI / 2); rim.translate(0, h, 0);
  return group(mesh(lathe([[r * .62, 0], [r * .74, .03], [r * .93, h * .5], [r, h]], { seg: 110, n: 24 }), m, { id }), mesh(lathe([[r * .97, h], [r * .90, h * .5], [r * .72, .06], [r * .4, .05], [0, .05]], { seg: 110, n: 30 }), mat('tri', () => cel('#D9B26C', { pat: 'weave', p: [46, 16, 0, 0] })), { id: id + 1 }), mesh(merge([rim]), wood('#B98A48', 'plain'), { id: id + 2 }), mesh(merge(wrap), wood('#D3AC68', 'plain'), { id: id + 3 })); }
// open lattice basket; r at rim, rb at the bottom hoop
export function basket(r = 1.25, rb = 1.12, h = 1.15) {
  const T = [], n = 30; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const a0 = i / n * 6.2832, P = []; for (let k = 0; k <= 10; k++) { const v = k / 10, a = a0 + s * v * .92, R = lerp(rb, r, v) + Math.sin(v * Math.PI) * .05 + s * .012; P.push([Math.cos(a) * R, v * h, Math.sin(a) * R]); } T.push(tint(tube(P, .021, { seg: 6, n: 14, cap: false, flat: .6 }), [1, 1, 1], s > 0 ? 1 : 0)); }
  for (let i = 0; i < 9; i++) { const q = i / 8 * 2 - 1, L = Math.sqrt(Math.max(0, 1 - q * q)) * rb; for (const d of [0, 1]) T.push(tint(tube(d ? [[-L, -.02, q * rb], [0, -.13 * (1 - q * q), q * rb], [L, -.02, q * rb]] : [[q * rb, -.02, -L], [q * rb, -.13 * (1 - q * q), 0], [q * rb, -.02, L]], .02, { seg: 6, n: 8, cap: false }), [1, 1, 1], d)); }
  const hoop = (R, y, t) => { const g = new THREE.TorusGeometry(R, t, 12, 110); g.rotateX(Math.PI / 2); g.translate(0, y, 0); return merge([g]); }, wrap = []; for (const [R, y, t, m] of [[r, h, .07, 16], [rb, 0, .055, 14]]) for (let i = 0; i < m; i++) for (const o of [-.03, .03]) { const a = i / m * 6.283 + o, q = new THREE.TorusGeometry(t * 1.12, .017, 6, 16); q.rotateY(-a); q.translate(Math.cos(a) * R, y, Math.sin(a) * R); wrap.push(merge([q])); }
  const id = newId(8); return group(mesh(merge(T), wood('#8E6A40', 'plain'), { id }), mesh(merge([hoop(r, h, .07), hoop(rb, 0, .055)]), wood('#A9793F', 'plain'), { id: id + 3 }), mesh(merge(wrap), wood('#D0A766', 'plain'), { id: id + 4 }));
}
export function plate(w = 2.7, d = 1.6) { const e = (u, v) => { const a = u * 6.2832, n = 5, c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), -1 / n); const R = [[0, .035], [.80, .035], [.86, .06], [.93, .13], [1.0, .15], [1.015, .135], [.96, .10], [.86, .0], [0, 0]], x = v * (R.length - 1), i = Math.min(R.length - 2, Math.floor(x)), f = x - i, q = lerp(R[i][0], R[i + 1][0], f), y = lerp(R[i][1], R[i + 1][1], f); return [c * k * q * w / 2, y, s * k * q * d / 2]; };
  return mesh(surf(e, 120, 40), mat('plate', () => cel('#E2E0D2', { pat: 'enamel', spec: .6, extra: 'base = mix(base, vec3(.62,.36,.22), smoothstep(.022,.012,abs(vUv.y-.555))); base = mix(base,vec3(.80,.80,.74),smoothstep(.02,.01,abs(vUv.y-.27))*.7);' }))); }
export function board(w = 2.7, d = 1.9, h = .24) { return mesh(slab(w, h, d, { r: .12, b: .035, grain: 1.2 }), mat('board', () => cel('#CB8D4E', { pat: 'board', spec: .12 }))); }

// ---------- tools ----------
// chef knife in XY: edge on y=0, heel at x=0, tip at +x; handle toward −x
export function knife(L = 2.5, hgt = .66) {
  const P = [[0, 0]]; for (let i = 0; i <= 16; i++) { const u = i / 16; P.push([L * (.12 + .88 * u), hgt * .52 * Math.pow(u, 3.1)]); } for (let i = 1; i <= 10; i++) { const u = i / 10; P.push([L * (1 - .62 * u), hgt * (.52 + .48 * Math.pow(u, .62))]); } P.push([0, hgt], [-.02, hgt * .5]);
  const g = extrude(P, .012, .008), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), u = clamp((x / L - .12) / .88); uv.setXY(i, x / L, clamp((p.getY(i) - hgt * .52 * Math.pow(u, 3.1)) / hgt)); }
  const id = newId(8), h = sdf((x, y, z) => { let d = rcone(x, y * .74, z * 1.5, [-.14, hgt * .80 * .74, 0], [-1.05, hgt * .70 * .74, 0], .115, .12); return smin(d, rcone(x, y * .74, z * 1.5, [-1.0, hgt * .68 * .74, 0], [-1.16, hgt * .60 * .74, 0], .12, .11), .1); }, [-1.4, .1, -.2], [.05, .8, .2], .03, { uvs: (x, y) => [x, y] });
  const riv = [-.35, -.65, -.95].map(x => { const q = new THREE.CylinderGeometry(.03, .03, .20, 12); q.rotateX(Math.PI / 2); q.translate(x, hgt * .74, 0); return merge([q]); });
  return group(mesh(g, mat('blade', () => cel('#90959C', { pat: 'metal', p: [1, 0, 0, 0] })), { id }), mesh(h, darkwood(), { id: id + 1 }), mesh(merge(riv), steel(), { id: id + 2 }), put(mesh(slab(.10, hgt * .5, .07, { r: .02, b: .01 }), steel(), { id: id + 3 }), [-.05, hgt * .5, 0]));
}
export function spoon(L = 2.3, r = .30, { deep = .5, c = '#8A512D' } = {}) { // bowl at origin (opening +y), handle toward +x and up
  const f = (x, y, z) => { const e = (rx, ry, rz, oy) => { const k = Math.hypot(x / rx, (y - oy) / ry, z / rz); return (k - 1) * Math.min(rx, ry, rz); }; let o = Math.max(e(r * 1.15, r * deep * 2, r, .02), y - .02); o = Math.max(o, -e(r * 1.02, r * deep * 1.72, r * .86, .045)); const h = rcone(x, y * 1.35, z, [r * .98, .0, 0], [L, L * .16 * 1.35, 0], .072, .062); return smin(o, h, .13); };
  return mesh(sdf(f, [-r * 1.4, -r * deep * 2.3, -r * 1.2], [L + .2, L * .16 + .25, r * 1.2], .032, { uvs: (x, y, z) => [x, z * 1.3 + .5] }), wood(c));
}
export function ladle(r = .52) { const f = (x, y, z) => { const q = Math.hypot(x, y * 1.12, z); let o = Math.max(q - r, y - .05); o = Math.max(o, -(q - r * .86)); return smin(o, rcone(x, y, z * .8, [r * .92, -.02, 0], [2.5, .95, 0], .105, .085), .14); }; return mesh(sdf(f, [-r * 1.2, -r * 1.2, -r * 1.2], [2.7, 1.2, r * 1.2], .036, { uvs: (x, y, z) => [x, z + .5] }), wood('#9A5C34')); }
export function brush() { // bristle tip at origin, handle up +y
  const id = newId(8), br = surf((u, v) => { const a = u * 6.2832, w = lerp(.30, .235, v), d = lerp(.075, .085, v), y = v * .46 + (v < .02 ? .03 * Math.sin(a * 9) : 0); return [Math.cos(a) * w + (1 - v) * (1 - v) * .05, y, Math.sin(a) * d]; }, 60, 10), cap = new THREE.CircleGeometry(1, 30); cap.rotateX(Math.PI / 2); cap.scale(.30, 1, .075); cap.translate(.05, .01, 0);
  const h = sdf((x, y, z) => { let d = rcone(x, y, z * 1.6, [0, .72, 0], [0, .95, 0], .235, .17); d = smin(d, rcone(x, y, z * 1.6, [0, .95, 0], [.02, 1.5, 0], .10, .085), .22); return smin(d, rcone(x, y, z * 1.6, [.02, 1.5, 0], [.04, 2.2, 0], .085, .13), .15); }, [-.35, .4, -.2], [.35, 2.5, .2], .032, { uvs: (x, y) => [y, x + .5] });
  return group(mesh(merge([br, cap]), mat('bris', () => cel('#CDBE93', { pat: 'none', extra: 'float s = fb(vec2(vLP.x*42.,vLP.y*2.)); base *= 1.-.38*smoothstep(.50,.60,s); base = mix(base, vec3(.98,.92,.70), smoothstep(.20,.06,vLP.y)*.75); flat_=.6;' })), { id }), put(mesh(slab(.54, .27, .20, { r: .05, b: .025 }), mat('fer', () => cel('#A3A8AE', { pat: 'metal', spec: .7, extra: 'base *= 1.-.45*smoothstep(.014,.006,abs(abs(vLP.y-.135)-.075));' })), { id: id + 1 }), [0, .43, 0]), mesh(h, wood('#A9683A'), { id: id + 2 }));
}
export function tongs(open = .32) { // tips at origin, arms run toward +x; opens in z
  const o = group(), m = steel(), id = newId(8); o.userData.arms = []; for (const s of [-1, 1]) { const P = []; const edge = []; for (let i = 0; i <= 14; i++) { const u = i / 14; edge.push([lerp(-.18, .46, u), -.095 - .022 * Math.abs(Math.sin(u * 15))]); } P.push(...edge, [.75, -.055], [3.0, -.045], [3.0, .045], [.75, .055], ...edge.slice().reverse().map(([x, y]) => [x, -y])); const g = group(mesh(extrude(P, .035, .016), m, { id: id + (s > 0 ? 1 : 0) })); g.userData.s = s; o.add(g); o.userData.arms.push(g); }
  o.userData.open = k => { for (const g of o.userData.arms) { g.position.set(3.0, 0, 0); g.children[0].position.set(-3, 0, 0); g.rotation.y = -g.userData.s * k; } }; o.userData.open(open * .33); return o;
}
export function bottle() { const id = newId(8); return group(mesh(lathe([[0, 0], [.30, 0], [.34, .04], [.34, .85], [.31, 1.0], [.15, 1.22], [.115, 1.34], [.11, 1.5]], { seg: 50, n: 50 }), mat('sauce', () => cel('#3A1C12', { pat: 'none', spec: 1 })), { id }), mesh(lathe([[.105, 1.46], [.15, 1.47], [.16, 1.52], [.15, 1.60], [.12, 1.62], [.085, 1.60], [.08, 1.5]], { seg: 40, n: 24 }), mat('bcap', () => cel('#C98C3C', { pat: 'plain', spec: .5 })), { id: id + 1 }), mesh(lathe([[.345, .18], [.346, .72]], { seg: 50, sharp: true }), mat('blab', () => cel('#D9542C', { pat: 'none', extra: 'float a=abs(vUv.x-.5); base = mix(base, vec3(.98,.80,.36), step(abs(vUv.y-.5),.30)*step(fract(vUv.x*3.),.72)); base = mix(base, vec3(.60,.14,.10), ln(abs(vUv.y-.5)-.40,.03));' })), { id: id + 2 })); }
export function scissors() { const id = newId(8), o = group(), P = [[0, .0], [1.55, .09], [1.62, .13], [1.5, .20], [.35, .34], [0, .30], [-.30, .20], [-.30, .06]]; o.userData.b = [];
  for (const s of [-1, 1]) { const g = group(mesh(extrude(P.map(([x, y]) => [x, s * (y - .16)]), .02, .012), mat('scb', () => cel('#A9AEB4', { pat: 'metal', p: [0, 0, 0, 0], spec: .7 })), { id: id + (s > 0 ? 1 : 0) }), mesh(tube([[-.25, -s * .02, 0], [-.7, -s * .20, 0], [-1.05, -s * .46, 0], [-1.45, -s * .44, 0], [-1.5, -s * .12, 0], [-1.1, -s * .06, 0], [-.8, -s * .16, 0]], .06, { n: 40 }), mat('sch', () => cel('#33302F', { pat: 'plain', spec: .5 })), { id: id + 2 })); g.position.z = s * .02; o.add(g); o.userData.b.push([g, s]); }
  const p = new THREE.CylinderGeometry(.075, .075, .10, 20); p.rotateX(Math.PI / 2); o.add(mesh(merge([p]), mat('scp', () => cel('#A9683A', { pat: 'plain', spec: .6 })), { id: id + 3 })); o.userData.open = k => o.userData.b.forEach(([g, s]) => g.rotation.z = -s * k); return o; }
export const saucepan = () => { const id = newId(8); return group(mesh(lathe([[0, 0], [.72, 0], [.80, .05], [.84, .5], [.86, .78]], { seg: 80, n: 30 }), mat('pan', () => cel('#5C6066', { pat: 'metal', spec: .6 })), { id }), mesh(lathe([[.86, .78], [.88, .80], [.86, .815], [.83, .79], [.80, .45], [.76, .06], [0, .05]], { seg: 80, n: 40 }), mat('pani', () => cel('#7C8188', { pat: 'plain', spec: .5 })), { id: id + 1 })); };

// ---------- charcoal grill ----------
export function grill(w = 3.6, d = 2.0, h = .85) {
  const im = mat('gr', () => cel('#2F2C30', { pat: 'iron', spec: .28 })), id = newId(8), g = group(), t = .07;
  g.add(put(mesh(slab(w, h, t, { b: .02 }), im, { id }), [0, 0, d / 2]), put(mesh(slab(w, h, t, { b: .02 }), im, { id: id + 1 }), [0, 0, -d / 2]), put(mesh(slab(t, h, d, { b: .02 }), im, { id: id + 2 }), [-w / 2, 0, 0]), put(mesh(slab(t, h, d, { b: .02 }), im, { id: id + 3 }), [w / 2, 0, 0]), put(mesh(slab(w, .06, d), im), [0, .06, 0]));
  for (const [x, z, a, b] of [[0, d / 2, w + .2, .16], [0, -d / 2, w + .2, .16], [-w / 2, 0, .16, d + .1], [w / 2, 0, .16, d + .1]]) g.add(put(mesh(slab(a, .07, b, { r: .03 }), im, { id: id + 4 }), [x, h - .02, z]));
  const hole = [], holeM = mat('hole', () => cel('#FF7A1E', { pat: 'none', extra: 'float q=fb(vec2(vLP.x*9.,vLP.y*9.-uTime*1.6)); base=mix(vec3(.12,.05,.04), vec3(1.,.42,.08), smoothstep(.75,.2,vUv.y+.35*q)); base=mix(base,vec3(1.,.82,.34),smoothstep(.42,.12,vUv.y+.3*q)); glow=.9*smoothstep(.8,.3,vUv.y);' }));
  for (let i = 0; i < 4; i++) { const c = new THREE.CircleGeometry(.13, 22); c.translate(-w / 2 + (i + .5) * w / 4, h * .45, d / 2 + t / 2 + .012); hole.push(merge([c])); } g.add(mesh(merge(hole), holeM, { shadow: false, id: id + 5 }));
  const bars = []; for (let i = 0; i < 15; i++) bars.push(tint(tube([[-w / 2 + (i + .5) * w / 15, 0, -d / 2 + .05], [-w / 2 + (i + .5) * w / 15, 0, d / 2 - .05]], .027, { seg: 8, n: 3 }), [1, 1, 1], i % 3)); for (const z of [-.55, .55]) bars.push(tint(tube([[-w / 2, -.04, z], [w / 2, -.04, z]], .03, { seg: 8, n: 3 }), [1, 1, 1], 4)); g.add(put(mesh(merge(bars), mat('bar', () => cel('#45414A', { pat: 'iron', spec: .7 }))), [0, h + .06, 0]));
  const r = rng(9), cs = []; for (let i = 0; i < 46; i++) { const q = chunk(.17 + r() * .11, 40 + i, .75); xf(q, { p: [(r() - .5) * (w - .5), h * .40 + r() * .16, (r() - .5) * (d - .45)], r: [r() * 3, r() * 3, r() * 3], s: [1.5, 1, 1] }); cs.push(tint(q, [1, 1, 1], i % 7)); } g.add(mesh(merge(cs), mat('coal', () => cel('#777', { pat: 'coal' })), { shadow: false }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(put(mesh(slab(.12, 1.2, .12, { b: .015 }), mat('gleg', () => cel('#8C9096', { pat: 'metal' }))), [x * (w / 2 - .25), -1.2, z * (d / 2 - .2)]));
  for (const x of [-1, 1]) g.add(mesh(tube([[x * w / 2, h * .62, -.35], [x * (w / 2 + .28), h * .62, -.35], [x * (w / 2 + .28), h * .62, .35], [x * w / 2, h * .62, .35]], .035, { n: 24 }), steel()));
  g.userData.top = h + .09; return g;
}
export const sink = () => { const m = mat('conc', () => cel('#8E9190', { pat: 'stone' })), g = group(); g.add(put(mesh(slab(6, 2.2, .5, { r: .05, b: .05 }), m), [0, -.9, -2.4]), put(mesh(slab(.5, 2.2, 5, { r: .05, b: .05 }), m), [2.3, -.9, 0]), put(mesh(slab(6, .1, 6), m), [0, -.75, 0])); return g; };
