// Procedural hands: finger skeleton → implicit surface → smooth mesh. One mesh per grip (cached).
// Local frame: wrist at origin, fingers toward +X, palm faces -Y, thumb on +Z. Mirror with scale.z = -1.
import { THREE, sdf, smin, rcone, cel, mesh, merge, group, prep, newId } from './engine.js';
const D = Math.PI / 180;
const LEN = [[.50, .31, .25], [.55, .35, .26], [.51, .32, .25], [.40, .24, .22]], RAD = [[.150, .132, .116, .096], [.154, .136, .119, .098], [.147, .130, .114, .094], [.127, .112, .099, .084]];
const MCP = [[1.00, .02, .345], [1.05, .04, .115], [1.0, .03, -.115], [.90, 0, -.325]];
// f: per finger [splay, mcp, pip, dip] in degrees (curl is toward the palm); th: thumb segment directions [yaw, pitch] ×3; roll of thumb pad
export const GRIP = {
  relaxed: { f: [[6, 18, 26, 16], [1, 24, 30, 18], [-4, 30, 34, 20], [-10, 34, 38, 22]], th: [[52, -28], [34, -26], [22, -22]] },
  claw: { f: [[5, 38, 52, 26], [1, 42, 54, 28], [-3, 46, 56, 28], [-8, 50, 56, 28]], th: [[44, -44], [20, -48], [4, -42]] },
  fist: { f: [[2, 66, 88, 48], [0, 70, 90, 50], [-2, 74, 92, 50], [-5, 78, 92, 50]], th: [[42, -50], [-2, -54], [-34, -30]] },
  pinch: { f: [[0, 46, 44, 18], [-3, 52, 46, 20], [-7, 56, 50, 24], [-12, 58, 54, 26]], th: [[36, -52], [16, -50], [6, -40]] },
  rim: { f: [[4, 30, 62, 34], [1, 32, 64, 36], [-3, 36, 66, 36], [-8, 40, 66, 36]], th: [[46, -20], [22, -20], [10, -26]] },
  flat: { f: [[5, 10, 14, 8], [1, 12, 15, 9], [-3, 14, 17, 10], [-8, 18, 20, 12]], th: [[46, -16], [30, -14], [20, -12]] },
};
function chain(g) {
  const F = g.f.map(([sp, a, b, c], i) => { let p = MCP[i].slice(), ang = 0; const P = [p], s = -sp * D * -1; for (const [k, d] of [[0, a], [1, b], [2, c]]) { ang += d * D; const L = LEN[i][k], cx = Math.cos(ang) * Math.cos(s), cy = -Math.sin(ang), cz = Math.cos(ang) * Math.sin(s); p = [p[0] + cx * L, p[1] + cy * L, p[2] + cz * L]; P.push(p); } return { P, ang, s }; });
  let p = [.24, -.10, .26]; const T = [p]; g.th.forEach(([yaw, pit], k) => { const L = [.46, .36, .29][k], y = yaw * D, q = pit * D; p = [p[0] + Math.cos(q) * Math.cos(y) * L, p[1] + Math.sin(q) * L, p[2] + Math.cos(q) * Math.sin(y) * L]; T.push(p); });
  return { F, T };
}
const cache = new Map();
function build(name, arm) {
  const key = name + arm; if (cache.has(key)) return cache.get(key);
  const { F, T } = chain(GRIP[name]), TR = [.185, .165, .150, .112];
  const f = (x, y, z) => {
    // forearm, slightly flattened wrist
    const yw = y * 1.12; let d = rcone(x, yw, z, [.05, 0, 0], [-1.1, .02, 0], .255, .30); d = smin(d, rcone(x, yw, z, [-1.1, .02, 0], [-arm, .06, 0], .30, .43), .3);
    for (let i = 0; i < 4; i++) d = smin(d, rcone(x, y, z, [.10, .0, (1.5 - i) * .115], MCP[i], .20, RAD[i][0] * 1.10), .16);
    d = smin(d, rcone(x, y, z, [.2, -.10, .18], [.62, -.12, .24], .20, .15), .2); d = smin(d, rcone(x, y, z, [.2, -.09, -.18], [.66, -.11, -.24], .18, .13), .2);
    let t = 9; for (let k = 0; k < 3; k++) t = smin(t, rcone(x, y, z, T[k], T[k + 1], TR[k], TR[k + 1]), .05); d = smin(d, t, .12);
    let e = 9; for (let i = 0; i < 4; i++) { let q = 9; const P = F[i].P, R = RAD[i]; for (let k = 0; k < 3; k++) q = smin(q, rcone(x, y, z, P[k], P[k + 1], R[k], R[k + 1]), .045); e = Math.min(e, q); }
    return smin(d, e, .07);
  };
  const lo = [-arm - .1, -1.35, -.95], hi = [2.35, .62, 1.15], skin = sdf(f, lo, hi, .034);
  // nails: shallow plates set into the last phalanx
  const nails = []; const plate = (A, B, up, r) => { const x = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(), u = new THREE.Vector3(...up); u.addScaledVector(x, -u.dot(x)).normalize(); const z = new THREE.Vector3().crossVectors(x, u);
    const g = new THREE.SphereGeometry(1, 18, 12); g.scale(r * 1.08, r * .42, r * .80); const c = new THREE.Vector3(...B).addScaledVector(x, -r * .12).addScaledVector(u, r * .70); g.applyMatrix4(new THREE.Matrix4().makeBasis(x, u, z).setPosition(c)); nails.push(g); };
  F.forEach((c, i) => { const P = c.P; plate(P[2], P[3], [Math.sin(c.ang), Math.cos(c.ang), 0], RAD[i][3] * 1.02); });
  { const a = T[2], b = T[3]; plate(a, b, [.15, .75, .65], .122); }
  // knuckle creases: fine arcs over the middle joints
  const cr = []; F.forEach((c, i) => { const p = c.P[1], a = (GRIP[name].f[i][1] + GRIP[name].f[i][2] * .5) * D; if (GRIP[name].f[i][2] > 75) return; for (const o of [-.035, .03]) { const g = new THREE.TorusGeometry(RAD[i][1] * 1.005, .006, 5, 14, 1.25); g.rotateZ(Math.PI / 2 - .62); g.rotateY(Math.PI / 2); g.rotateZ(-a); g.translate(p[0] + Math.cos(a) * o, p[1] - Math.sin(a) * o, p[2]); cr.push(g); } });
  const r = { skin, nails: merge(nails), cr: cr.length ? merge(cr) : null, F, T }; cache.set(key, r); return r;
}
const M = {}; const mats = () => M.skin || Object.assign(M, { skin: cel('#E3A270', { pat: 'skin', sss: .3 }), nail: cel('#F2BE98', { pat: 'none', spec: .5, sss: .4 }), cr: cel('#A8623C', { pat: 'none' }), sleeve: cel('#737448', { pat: 'plain' }) });
// side 'L' or 'R'
export function hand(grip = 'claw', { side = 'L', arm = 2.6, sleeve = 0 } = {}) {
  mats(); const b = build(grip, arm), id = newId(8), g = group(mesh(b.skin, M.skin, { id }), mesh(b.nails, M.nail, { id: id + 1 }));
  if (b.cr) g.add(mesh(b.cr, M.cr, { id, shadow: false }));
  if (sleeve) { const pts = []; for (let i = 0; i <= 26; i++) { const u = i / 26; pts.push(new THREE.Vector2(.40 + u * .10 + .028 * Math.sin(u * 19) * (1 - u * .4) + (i === 0 ? -.05 : 0), -u * 1.9)); } const s = new THREE.LatheGeometry(pts, 40); s.rotateZ(-Math.PI / 2); s.translate(-sleeve, .04, 0); s.computeVertexNormals(); g.add(mesh(s, M.sleeve)); }
  const o = group(g); if (side === 'R') g.scale.z = -1; o.userData.tips = b; return o;
}
// put a hand in the world: wrist position, where the fingers point, where the palm faces
export function place(h, wrist, finger, palm, s = .78) {
  const X = new THREE.Vector3(...finger).normalize(), Y = new THREE.Vector3(...palm).multiplyScalar(-1); Y.addScaledVector(X, -Y.dot(X)).normalize(); const Z = new THREE.Vector3().crossVectors(X, Y);
  h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); h.position.set(...wrist); h.scale.setScalar(s); return h;
}
