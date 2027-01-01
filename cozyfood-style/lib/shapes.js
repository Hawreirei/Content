// Geometry helpers shared by props and food. All return prepped BufferGeometry (aCol, aPid, uv).
import { THREE, V, prep, merge, xf, rng, lerp, clamp } from './engine.js';
export { prep };
export const spline = (pts, n) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], p[2] || 0)), false, 'centripetal'); return c.getPoints(n); };
// surface of revolution; pts [[r,y]…]; uv = (around, along)
export function lathe(pts, { seg = 72, n = 48, sharp = false } = {}) {
  const p = sharp ? pts.map(q => new THREE.Vector2(q[0], q[1])) : spline(pts, n).map(q => new THREE.Vector2(Math.max(0, q.x), q.y));
  return prep(new THREE.LatheGeometry(p, seg));
}
// tube with varying radius; uv = (around, along); flat: y-squash of the section
export function tube(pts, rad, { seg = 14, n = 28, raw = false, cap = true, flat = 1, up = [0, 1, 0] } = {}) {
  const P = raw ? pts.map(p => V(...p)) : spline(pts, n), N = P.length - 1, pos = [], nor = [], uv = [], idx = [];
  const R = u => { if (typeof rad === 'number') return rad; if (typeof rad === 'function') return rad(u); const x = u * (rad.length - 1), i = Math.min(rad.length - 2, Math.floor(x)); return lerp(rad[i], rad[i + 1], x - i); };
  let b = V(...up); const rings = [];
  for (let i = 0; i <= N; i++) { const t = P[Math.min(N, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(); b = b.clone().addScaledVector(t, -b.dot(t)); if (b.lengthSq() < 1e-6) b = Math.abs(t.x) < .9 ? V(1, 0, 0).addScaledVector(t, -t.x) : V(0, 0, 1).addScaledVector(t, -t.z); b.normalize(); rings.push([P[i], t, b, V().crossVectors(t, b)]); }
  rings.forEach(([p, t, b, s], i) => { const u = i / N, r = R(u), dr = (R(Math.min(1, u + .02)) - R(Math.max(0, u - .02))) / (.04 * Math.max(1e-3, P[0].distanceTo(P[N])));
    for (let k = 0; k <= seg; k++) { const a = k / seg * Math.PI * 2, c = Math.cos(a), d = Math.sin(a); const n = b.clone().multiplyScalar(c / flat).addScaledVector(s, d).normalize().addScaledVector(t, -dr * .8).normalize();
      pos.push(p.x + (b.x * c * flat + s.x * d) * r, p.y + (b.y * c * flat + s.y * d) * r, p.z + (b.z * c * flat + s.z * d) * r); nor.push(n.x, n.y, n.z); uv.push(k / seg, u); } });
  for (let i = 0; i < N; i++) for (let k = 0; k < seg; k++) { const a = i * (seg + 1) + k, c = a + seg + 1; idx.push(a, a + 1, c, c, a + 1, c + 1); }
  if (cap) for (const [i, sg] of [[0, -1], [N, 1]]) { const [p, t] = rings[i], o = pos.length / 3; pos.push(p.x, p.y, p.z); nor.push(t.x * sg, t.y * sg, t.z * sg); uv.push(.5, i ? 1 : 0);
    for (let k = 0; k <= seg; k++) { const q = (i * (seg + 1) + k) * 3; pos.push(pos[q], pos[q + 1], pos[q + 2]); nor.push(t.x * sg, t.y * sg, t.z * sg); uv.push(.5, i ? 1 : 0); if (k < seg) sg > 0 ? idx.push(o, o + 1 + k, o + 2 + k) : idx.push(o, o + 2 + k, o + 1 + k); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return prep(g);
}
// parametric surface f(u,v)→[x,y,z]; u,v in 0..1; uv written by q(u,v)
export function surf(f, nu, nv, q = (u, v) => [u, v]) {
  const pos = [], nor = [], uv = [], idx = [], e = 1e-3;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = f(u, v), a = f(Math.min(1, u + e), v), b = f(Math.max(0, u - e), v), c = f(u, Math.min(1, v + e)), d = f(u, Math.max(0, v - e));
    const n = V(a[0] - b[0], a[1] - b[1], a[2] - b[2]).cross(V(c[0] - d[0], c[1] - d[1], c[2] - d[2])); if (n.lengthSq() < 1e-16) n.set(0, 1, 0); n.normalize(); pos.push(...p); nor.push(n.x, n.y, n.z); uv.push(...q(u, v)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, c = a + nu + 1; idx.push(a, a + 1, c, c, a + 1, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return prep(g);
}
// bevelled box lying in XZ; uv in world units: x along the grain, y across (sides continue the top)
export function slab(w, h, d, { r = .06, b = .02, c = [1, 1, 1], pid = 0, grain = 1 } = {}) {
  const s = new THREE.Shape(), x = w / 2 - b, z = d / 2 - b; r = Math.min(r, x, z); s.moveTo(-x + r, -z); s.lineTo(x - r, -z); s.quadraticCurveTo(x, -z, x, -z + r); s.lineTo(x, z - r); s.quadraticCurveTo(x, z, x - r, z); s.lineTo(-x + r, z); s.quadraticCurveTo(-x, z, -x, z - r); s.lineTo(-x, -z + r); s.quadraticCurveTo(-x, -z, -x + r, -z);
  let g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, h - 2 * b), bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 6 }); g.rotateX(Math.PI / 2); g.translate(0, h - b, 0);
  const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / grain; uv[i * 2 + 1] = p.getZ(i) + p.getY(i) * .9; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return prep(g, c, pid);
}
export function extrude(pts, depth, bevel = .01, seg = 2) { // closed outline [[x,y]…] → plate centred on z=0
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(s, { depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: seg }); g.translate(0, 0, -depth / 2); return prep(g);
}
// cut cylinder: caps carry aCol.b = 0 so patterns can paint the cut face
export function cut(r, h, { seg = 20, top = r, bend = 0 } = {}) { const g = new THREE.CylinderGeometry(top, r, h, seg, 1), n = g.attributes.position.count, c = new Float32Array(n * 3).fill(1), N = g.attributes.normal; for (let i = 0; i < n; i++) if (Math.abs(N.getY(i)) > .9) c[i * 3 + 2] = 0; g.setAttribute('aCol', new THREE.BufferAttribute(c, 3)); return prep(g); }
// round: 0 faceted … 1 smooth
export function chunk(r, seed, squash = .7, round = .25) { const R = rng(seed), g0 = new THREE.IcosahedronGeometry(r, 1), k = new Map(), p = g0.attributes.position; for (let i = 0; i < p.count; i++) { const h = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(); if (!k.has(h)) k.set(h, .72 + R() * .5); const q = k.get(h); p.setXYZ(i, p.getX(i) * q, p.getY(i) * q * squash, p.getZ(i) * q); } g0.computeVertexNormals(); const N = g0.attributes.normal, A = new Map(), kk = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(4)).join(); for (let i = 0; i < p.count; i++) { const a = A.get(kk(i)) || [0, 0, 0]; a[0] += N.getX(i); a[1] += N.getY(i); a[2] += N.getZ(i); A.set(kk(i), a); } for (let i = 0; i < p.count; i++) { const a = A.get(kk(i)), l = Math.hypot(...a) || 1, v = V(lerp(N.getX(i), a[0] / l, round), lerp(N.getY(i), a[1] / l, round), lerp(N.getZ(i), a[2] / l, round)).normalize(); N.setXYZ(i, v.x, v.y, v.z); } return prep(g0); }
export const tint = (g, c, pid) => { prep(g); const n = g.attributes.position.count, a = g.attributes.aCol.array; for (let i = 0; i < n; i++) { a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; if (c[2] !== null) a[i * 3 + 2] = c[2]; } if (pid !== undefined) g.attributes.aPid.array.fill(pid); return g; };
export { merge, xf };
