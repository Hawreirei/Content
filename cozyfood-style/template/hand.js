// Procedural hands: finger skeleton → implicit surface → smooth mesh with creases, tendons and nails. One mesh per grip (cached).
// Local frame: wrist at origin, fingers toward +X, palm faces -Y, thumb on +Z. A left hand seen from its back has the thumb on +Z when X points right… mirror with side.
import { THREE, sdf, smin, rcone, cel, mesh, merge, group, prep, newId, clamp } from './engine.js';
const D = Math.PI / 180;
// phalanx lengths and joint radii, index → little finger
const LEN = [[.52, .33, .27], [.57, .37, .28], [.53, .34, .27], [.41, .26, .23]], RAD = [[.142, .126, .112, .090], [.146, .130, .115, .092], [.139, .124, .110, .088], [.120, .106, .095, .078]];
const MCP = [[1.00, .03, .33], [1.05, .06, .11], [1.0, .04, -.11], [.89, -.01, -.315]];
// f: per finger [splay, mcp, pip, dip] in degrees (curl is toward the palm); th: thumb segment directions [yaw, pitch] ×3
export const GRIP = {
  relaxed: { f: [[6, 14, 24, 14], [1, 20, 28, 16], [-4, 26, 32, 18], [-10, 30, 36, 20]], th: [[52, -28], [34, -26], [22, -22]] },
  claw: { f: [[5, 34, 50, 30], [1, 38, 52, 30], [-3, 42, 54, 30], [-8, 46, 54, 30]], th: [[44, -44], [20, -48], [4, -42]] },
  // around a handle that runs along Z through GRIPC.fist
  fist: { f: [[3, 58, 82, 44], [0, 64, 86, 48], [-2, 68, 88, 50], [-5, 72, 88, 50]], th: [[44, -40], [14, -50], [-14, -34]] },
  // knife: index finger laid along the spine of the blade
  knife: { f: [[16, 40, 52, 30], [2, 62, 84, 46], [-2, 68, 86, 48], [-6, 72, 88, 50]], th: [[50, -34], [28, -40], [14, -22]] },
  pinch: { f: [[0, 44, 42, 16], [-3, 48, 46, 20], [-7, 54, 52, 26], [-12, 58, 56, 30]], th: [[36, -52], [16, -50], [6, -40]] },
  rim: { f: [[4, 26, 58, 36], [1, 28, 62, 38], [-3, 32, 64, 38], [-8, 36, 64, 38]], th: [[46, -26], [24, -28], [12, -32]] },
  flat: { f: [[5, 8, 12, 8], [1, 10, 14, 9], [-3, 12, 16, 10], [-8, 16, 18, 12]], th: [[46, -16], [30, -14], [20, -12]] },
};
function chain(g) {
  const F = g.f.map(([sp, a, b, c], i) => { let p = MCP[i].slice(), ang = 0; const P = [p], s = sp * D; for (const [k, d] of [[0, a], [1, b], [2, c]]) { ang += d * D; const L = LEN[i][k], cx = Math.cos(ang) * Math.cos(s), cy = -Math.sin(ang), cz = Math.cos(ang) * Math.sin(s); p = [p[0] + cx * L, p[1] + cy * L, p[2] + cz * L]; P.push(p); } return { P, ang, s }; });
  let p = [.22, -.11, .24]; const T = [p]; g.th.forEach(([yaw, pit], k) => { const L = [.48, .38, .30][k], y = yaw * D, q = pit * D; p = [p[0] + Math.cos(q) * Math.cos(y) * L, p[1] + Math.sin(q) * L, p[2] + Math.cos(q) * Math.sin(y) * L]; T.push(p); });
  return { F, T };
}
const near = (x, y, z, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], h = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz)); return [Math.hypot(x - a[0] - dx * h, y - a[1] - dy * h, z - a[2] - dz * h), h]; };
const cache = new Map();
function build(name, arm) {
  const key = name + arm; if (cache.has(key)) return cache.get(key);
  const { F, T } = chain(GRIP[name]), TR = [.175, .150, .138, .104];
  const f = (x, y, z) => {
    // wrist: narrow and flat, forearm swelling toward the elbow
    let d = rcone(x, y * 1.30, z, [.06, 0, 0], [-.75, .02, 0], .225, .250); d = smin(d, rcone(x, y * 1.12, z, [-.75, .02, 0], [-arm, .06, 0], .250, .43), .35);
    for (let i = 0; i < 4; i++) d = smin(d, rcone(x, y * 1.12, z, [.10, .02, (1.5 - i) * .105], [MCP[i][0], MCP[i][1] * 1.12, MCP[i][2]], .165, RAD[i][0] * 1.08), .11);
    d = smin(d, rcone(x, y, z, [.2, -.11, .18], [.60, -.13, .25], .185, .135), .18); d = smin(d, rcone(x, y, z, [.2, -.10, -.18], [.66, -.12, -.24], .165, .12), .18);
    // tendons fan out over the back of the hand; knuckles stand up when the fingers bend
    for (let i = 0; i < 4; i++) { const m = MCP[i]; d = smin(d, rcone(x, y, z, [.22, .165, (1.5 - i) * .075], [m[0] - .06, m[1] + RAD[i][0] * .92, m[2]], .012, .026), .075); d = smin(d, Math.hypot(x - m[0] - .02, y - m[1] - RAD[i][0] * .34, z - m[2]) - RAD[i][0] * .86, .07); }
    let t = 9; for (let k = 0; k < 3; k++) t = smin(t, rcone(x, y, z, T[k], T[k + 1], TR[k], TR[k + 1]), .05); t = smin(t, Math.hypot(x - T[2][0], y - T[2][1], z - T[2][2]) - TR[2] * 1.03, .04); d = smin(d, t, .13);
    let e = 9; for (let i = 0; i < 4; i++) { let q = 9; const P = F[i].P, R = RAD[i]; for (let k = 0; k < 3; k++) q = smin(q, rcone(x, y, z, P[k], P[k + 1], R[k] * (k ? .97 : 1), R[k + 1] * .95), .03); for (const k of [1, 2]) q = smin(q, Math.hypot(x - P[k][0], y - P[k][1], z - P[k][2]) - R[k] * 1.06, .035); e = e < 9 ? smin(e, q, .012) : q; }
    return smin(d, e, .055);
  };
  const lo = [-arm - .1, -1.4, -.95], hi = [2.4, .62, 1.2], skin = sdf(f, lo, hi, .030);
  // crease coordinate: uv.x = joints passed along the nearest finger (−1 on the palm) · uv.y = 1 on the back of the finger, 0 on its pad
  const p = skin.attributes.position, nn = skin.attributes.normal, uv = skin.attributes.uv, dir = (P, k) => { const v = [0, 1, 2].map(i => P[k + 1][i] - P[k][i]), l = Math.hypot(...v); return [...v.map(q => q / l), l]; };
  const CH = [...F.map((c, j) => [c.P, RAD[j], 0]), [T, TR, 1]].map(([P, R, th]) => { const d = [0, 1, 2].map(k => dir(P, k)); return { P, R, th, d, m: [0, 1].map(k => { const v = [0, 1, 2].map(i => d[k][i] + d[k + 1][i]), l = Math.hypot(...v); return v.map(q => q / l); }) }; });
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let b = 1e9, s = -1, C = null, K = 0, H = 0; for (const c of CH) for (let k = 0; k < 3; k++) { const [d, h] = near(x, y, z, c.P[k], c.P[k + 1]), q = d / c.R[k]; if (q < b) { b = q; C = c; K = k; H = h; } }
    s = K + H; const j = H > .5 && K < 2 ? K + 1 : H <= .5 && K > 0 ? K : 0; if (j) { const J = C.P[j], m = C.m[j - 1], o = (x - J[0]) * m[0] + (y - J[1]) * m[1] + (z - J[2]) * m[2]; s = j + clamp(o / C.d[j][3], -.5, .5); }        // creases follow the plane that halves the joint, so they stay thin on the outside of a bend
    if (b > 1.35) s = -1; const a = Math.asin(clamp(-C.d[K][1], -1, 1)); uv.setXY(i, s, C.th ? nn.getY(i) * .6 + nn.getZ(i) * .7 : nn.getX(i) * Math.sin(a) + nn.getY(i) * Math.cos(a)); }
  // nails: shallow plates set into the last phalanx
  const nails = []; const plate = (A, B, up, r) => { const x = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(), u = new THREE.Vector3(...up); u.addScaledVector(x, -u.dot(x)).normalize(); const z = new THREE.Vector3().crossVectors(x, u);
    const g = new THREE.SphereGeometry(1, 22, 14); const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const X = q.getX(i), Z = q.getZ(i), k = 1 - .18 * Math.max(0, -X); q.setX(i, Math.sign(X) * Math.pow(Math.abs(X), .75)); q.setZ(i, Z * k); } g.scale(r * 1.10, r * .40, r * .84); const c = new THREE.Vector3(...B).addScaledVector(x, -r * .10).addScaledVector(u, r * .68); g.applyMatrix4(new THREE.Matrix4().makeBasis(x, u, z).setPosition(c)); nails.push(g); };
  F.forEach((c, i) => { const P = c.P; plate(P[2], P[3], [Math.sin(c.ang), Math.cos(c.ang), 0], RAD[i][3] * .98); }); plate(T[2], T[3], [.12, .70, .70], .112);
  const r = { skin, nails: merge(nails), F, T }; cache.set(key, r); return r;
}
// where things sit inside each grip, in local units: centre of a held handle (axis = local Z), or the pinch point between thumb and fingers
export const GRIPC = { fist: [1.13, -.30, 0], knife: [1.13, -.28, 0], pinch: [1.62, -.92, .18], rim: [1.55, -.55, .1], claw: [1.75, -.95, 0], relaxed: [1.6, -.5, 0], flat: [1.6, -.3, 0] };
const M = {}; const mats = () => M.skin || Object.assign(M, {
  skin: cel('#C98E62', { map: 'skin', tri: true, ms: .7, mk: [1, .35], sss: .55, spec: .16, rough: .52, extra: `float s=vUv.x, up=smoothstep(.15,.65,vUv.y);
    base = mix(base, base*vec3(1.02,.80,.72), .55*up*(smoothstep(.30,.0,abs(s-1.))+.7*smoothstep(.26,.0,abs(s-2.))+.5*smoothstep(.30,.0,abs(s+.0))*step(-.5,s)));                    // blood in the knuckles
    base = mix(base, base*vec3(1.05,.86,.80), .5*smoothstep(2.5,3.,s)); base = mix(base, base*vec3(1.08,1.02,.98), .5*smoothstep(-.2,-.8,vUv.y)*step(-.5,s));
    float w=.02*(n2(vLP.xz*14.)-.5); float cr=max(max(ln(s-.95+w,.006),ln(s-1.06-w,.006)),max(ln(s-1.95-w,.006),.7*ln(s-2.04+w,.005))); base = mix(base, base*vec3(.60,.46,.40), .60*cr*smoothstep(.62,.86,vUv.y));
    float pc=max(ln(s-1.+w,.006),ln(s-2.+w,.006)); base = mix(base, base*vec3(.66,.52,.46), .45*pc*smoothstep(-.55,-.8,vUv.y));` }),
  nail: cel('#D39A78', { pat: 'none', spec: .55, rough: .25, sss: .4 }), sleeve: cel('#6A6B46', { map: 'skin', tri: true, ms: 1.6, mk: [1, .8], spec: .03, rough: .9, extra: 'base *= .86+.24*fb(vLP*vec3(3.,1.,1.)); base *= .94+.06*sin(vLP.x*160.)*sin((vLP.y+vLP.z)*160.);' }) });
// side 'L' or 'R'; sleeve: distance of the rolled cuff from the wrist
export function hand(grip = 'claw', { side = 'L', arm = 2.6, sleeve = 0 } = {}) {
  mats(); const b = build(grip, arm), id = newId(8), g = group(mesh(b.skin, M.skin, { id }), mesh(b.nails, M.nail, { id: id + 1 }));
  if (sleeve) { const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push(new THREE.Vector2(.42 + u * .16 + (u < .22 ? .055 * Math.sin(u / .22 * Math.PI) : .022 * Math.sin(u * 23)) + (i === 0 ? -.10 : 0), -u * 2.4)); } const s = new THREE.LatheGeometry(pts, 48); const q = s.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)), y = q.getY(i), k = 1 + .05 * Math.sin(a * 3 + y * 5) + .03 * Math.sin(a * 5 - y * 9); q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); } s.rotateZ(-Math.PI / 2); s.translate(-sleeve, .04, 0); s.computeVertexNormals(); g.add(mesh(s, M.sleeve)); }
  const o = group(g); if (side === 'R') g.scale.z = -1; o.userData.tips = b; o.userData.grip = grip; o.userData.side = side; return o;
}
// put a hand in the world: wrist position, where the fingers point, where the palm faces
export function place(h, wrist, finger, palm, s = .78) {
  const X = new THREE.Vector3(...finger).normalize(), Y = new THREE.Vector3(...palm).multiplyScalar(-1); Y.addScaledVector(X, -Y.dot(X)).normalize(); const Z = new THREE.Vector3().crossVectors(X, Y);
  h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); h.position.set(...wrist); h.scale.setScalar(s); return h;
}
// close a hand on something: the grip centre lands on `at`; fingers/palm orient it as in place()
export function hold(h, at, finger, palm, s = .78, off = [0, 0, 0]) { const c = GRIPC[h.userData.grip], q = new THREE.Vector3(c[0] + off[0], c[1] + off[1], (c[2] + off[2]) * (h.userData.side === 'R' ? -1 : 1)); place(h, [0, 0, 0], finger, palm, s); q.multiplyScalar(s).applyQuaternion(h.quaternion); h.position.set(at[0] - q.x, at[1] - q.y, at[2] - q.z); return h; }
// close a fist on a rod: `axis` = where the thumb side points, `from` = where the forearm comes from
export function gripRod(h, at, axis, from, s = .78) { const A = new THREE.Vector3(...axis).normalize(), X = new THREE.Vector3(...from).multiplyScalar(-1); X.addScaledVector(A, -X.dot(A)).normalize(); const Z = A.clone(); if (h.userData.side === 'R') Z.negate(); const Y = new THREE.Vector3().crossVectors(Z, X); return hold(h, at, [X.x, X.y, X.z], [-Y.x, -Y.y, -Y.z], s); }
