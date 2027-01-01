// Cutting, built the way it happens: whole → slices → detail.
// 1. A thing is one swept surface S(u, s): u runs around it, s along its axis.
// 2. A slice is a stretch of that same surface between two knife planes, closed with its cut faces. Put back in place, the slices ARE the whole.
// 3. Detail (rings, fibres, seeds) is painted on the cut face (vC.b = 0) in the coordinates of the section, so it lines up from slice to slice.
// 4. The knife plane is z = const in the cutting frame; the thing lies along z; its cut face looks at the viewer.
import { THREE, V, cel, mesh, merge, group, put, inst, rng, lerp, clamp, ramp, newId, PAT, prep } from './engine.js';
import { surf, tube, tint, lathe } from './shapes.js';
import { mat, pal } from './set.js';
const TAU = Math.PI * 2;
export const s5 = u => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };          // smootherstep: position, speed and acceleration all start and end at rest
export const ease = (t, a, b) => s5((t - a) / (b - a));

// ---------- 1 · slice of a swept surface ----------
// O: { S(u,s)→[x,y,z], face(u,s)→[x,y] in unit section coordinates (rim = length 1), mid(s)→[x,y,z], uv(u,s)→skin coordinates (default [u, s]) }. a, b: number or u→s
export function irisan(O, a, b, { nu = 40, nv = 10, pid = 0, tone = 1, kind = 1, capA = true, capB = true, bulat = 0 } = {}) {
  if (bulat) return irisanBulat(O, a, b, { nu, pid, tone, kind, r: bulat });
  const A = typeof a === 'function' ? a : () => a, B = typeof b === 'function' ? b : () => b, e = 1e-3, pos = [], nor = [], uv = [], co = [], pi = [], idx = [];
  const face = O.face || (u => [Math.cos(u * TAU), Math.sin(u * TAU)]);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, s = lerp(A(u), B(u), j / nv), p = O.S(u, s), p0 = O.S((u - e + 1) % 1, s), p1 = O.S((u + e) % 1, s), q0 = O.S(u, Math.max(O.s0 ?? -1e9, s - e)), q1 = O.S(u, Math.min(O.s1 ?? 1e9, s + e));
    const n = V(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]).cross(V(q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2])); const m = O.mid ? O.mid(s) : null; if (n.lengthSq() < 1e-18) n.set(0, 0, 1); n.normalize(); if (m && n.x * (p[0] - m[0]) + n.y * (p[1] - m[1]) + n.z * (p[2] - m[2]) < 0) n.negate();
    pos.push(...p); nor.push(n.x, n.y, n.z); uv.push(...(O.uv ? O.uv(u, s) : [u, s])); co.push(tone, kind, 1); pi.push(pid); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i, c = q + nu + 1; idx.push(q, q + 1, c, c, q + 1, c + 1); }
  for (const [F, G, on] of [[A, B, capA], [B, A, capB]]) { if (!on) continue; const o = pos.length / 3, R = [], c = V(), c2 = V(), n = V(); for (let i = 0; i <= nu; i++) { const u = i / nu, p = V(...O.S(u % 1, F(u))); R.push(p); if (i) { c.add(p); c2.add(V(...O.S(u % 1, G(u)))); } } c.divideScalar(nu); c2.divideScalar(nu);
    if (O.capC) c.set(...O.capC(F(0))); for (let i = 0; i < nu; i++) n.add(V().crossVectors(R[i].clone().sub(c), R[i + 1].clone().sub(c))); n.normalize(); const balik = n.dot(V().subVectors(c, c2)) < 0; if (balik) n.negate();      // triangles must turn the same way as the normal, or the shader lights the face from behind
    pos.push(c.x, c.y, c.z); nor.push(n.x, n.y, n.z); uv.push(.5 + .5 * (O.faceC ? O.faceC[0] : 0), .5 + .5 * (O.faceC ? O.faceC[1] : 0)); co.push(tone, kind, 0); pi.push(pid + 1);
    for (let i = 0; i <= nu; i++) { const u = i / nu, f = face(u % 1, F(u)); pos.push(R[i].x, R[i].y, R[i].z); nor.push(n.x, n.y, n.z); uv.push(.5 + .5 * f[0], .5 + .5 * f[1]); co.push(tone, kind, 0); pi.push(pid + 1); if (i < nu) balik ? idx.push(o, o + 2 + i, o + 1 + i) : idx.push(o, o + 1 + i, o + 2 + i); } }
  const g = new THREE.BufferGeometry(), at = (k, v, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); at('position', pos, 3); at('normal', nor, 3); at('uv', uv, 2); at('aCol', co, 3); at('aPid', pi, 1); g.setIndex(idx); return g;
}
// the same slice with soft rims: the outline draws in toward the middle over the last r of its thickness, like a peeled clove
function irisanBulat(O, a, b, { nu, pid, tone, kind, r }) {
  const face = O.face || (u => [Math.cos(u * TAU), Math.sin(u * TAU)]), pos = [], uv = [], co = [], pi = [], idx = [], K = 5, rows = []; r = Math.min(r, (b - a) * .48);
  for (let i = 0; i <= K; i++) { const f = i / K * Math.PI / 2; rows.push([a + r - r * Math.cos(f), 1 - Math.sin(f)]); } for (let i = 0; i <= K; i++) { const f = i / K * Math.PI / 2; rows.push([b - r + r * Math.sin(f), 1 - Math.cos(f)]); }
  const ring = (s, inn) => { const m = O.mid ? O.mid(s) : [0, 0, s]; return [...Array(nu + 1)].map((_, i) => { const p = O.S((i / nu) % 1, s), d = Math.hypot(p[0] - m[0], p[1] - m[1]) || 1e-6, k = 1 - Math.min(.75, inn * r / d); return [m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k, s]; }); };
  rows.forEach(([s, inn], j) => ring(s, inn).forEach((p, i) => { pos.push(...p); uv.push(i / nu, s); co.push(tone, kind, 1); pi.push(pid); if (j < rows.length - 1 && i < nu) { const q = j * (nu + 1) + i, c = q + nu + 1; idx.push(q, q + 1, c, c, q + 1, c + 1); } }));
  for (const [s, inn, up] of [[a, 1, -1], [b, 1, 1]]) { const o = pos.length / 3, m = O.capC ? O.capC(s) : O.mid ? O.mid(s) : [0, 0, s]; pos.push(m[0], m[1], s + up * r * .22); uv.push(.5 + .5 * (O.faceC ? O.faceC[0] : 0), .5 + .5 * (O.faceC ? O.faceC[1] : 0)); co.push(tone, kind, 0); pi.push(pid + 1); ring(s, inn).forEach((p, i) => { const f = face((i / nu) % 1, s); pos.push(...p); uv.push(.5 + .5 * f[0], .5 + .5 * f[1]); co.push(tone, kind, 0); pi.push(pid + 1); if (i < nu) up > 0 ? idx.push(o, o + 1 + i, o + 2 + i) : idx.push(o, o + 2 + i, o + 1 + i); }); }
  const g = new THREE.BufferGeometry(), at = (k, v, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); at('position', pos, 3); at('uv', uv, 2); at('aCol', co, 3); at('aPid', pi, 1); g.setIndex(idx); g.computeVertexNormals();
  // the outline must run outward: flip everything if it came out inside-out
  { const n = g.attributes.normal, q = g.attributes.position, i = Math.floor(nu / 4) + (nu + 1) * K, m = O.mid ? O.mid(rows[K][0]) : [0, 0, 0]; if (n.getX(i) * (q.getX(i) - m[0]) + n.getY(i) * (q.getY(i) - m[1]) < 0) { const t = (K * 2 + 1) * nu * 6; for (let k = 0; k < t; k += 3) { const x = idx[k]; idx[k] = idx[k + 1]; idx[k + 1] = x; } g.setIndex(idx); g.computeVertexNormals(); } }
  return g;
}
// where a plane n·p = d crosses the surface, for every u (bisection along s). Slices on both sides use the same curve, so they match exactly
export function sayat(O, n, d, lo, hi) { const c = new Map(), f = (u, s) => { const p = O.S(u, s); return p[0] * n[0] + p[1] * n[1] + p[2] * n[2] - d; }; return u => { u = u % 1; const k = Math.round(u * 1e5); if (c.has(k)) return c.get(k); let a = lo, b = hi, fa = f(u, a); for (let i = 0; i < 26; i++) { const m = (a + b) / 2, fm = f(u, m); if ((fm < 0) === (fa < 0)) { a = m; fa = fm; } else b = m; } c.set(k, (a + b) / 2); return (a + b) / 2; }; }
// move a geometry so its own middle is the origin; returns where that middle was
export function pusat(g) { g.computeBoundingBox(); const c = g.boundingBox.getCenter(V()); g.translate(-c.x, -c.y, -c.z); return c; }

// ---------- 2 · knife rhythm ----------
// lift: how far the blade rises (must clear the thing) · th: slice thickness · cut k happens at t0 + k/hz on plane z0 − k·th
export function irama({ t0 = 0, hz = 2.8, z0 = 0, th = .1, lift = .45 }) {
  const w = u => u + .035 * Math.sin(u * TAU);                                  // comes down a little faster than it goes up
  return { hz, th, tc: k => t0 + k / hz, zc: k => z0 - k * th,
    at(t) { const x = (t - t0) * hz, k = Math.floor(x), u = x - k, y = lift * Math.pow(Math.sin(Math.PI * w(u)), 2); return { k, u, y, z: z0 - th * (k + s5((u - .30) / .40)) }; } };
}
// one slice through its whole life. rest: place in the whole · end: place in the pile · tc: moment of the cut · blade: irama.at(t)
// free → rides up on the blade → peels off → lies on the pile. A single continuous curve
const _z = new THREE.Quaternion(), _zz = V(0, 0, 1);
export function hidup(t, tc, hz, rest, end, qEnd, y, o, { hold = .42, dur = .85, hop = .16, qRest, th = 0, ikut = 1 } = {}) {
  const a0 = tc + hold / hz, d = dur / hz, a = s5((t - a0) / d), on = t > tc ? 1 : 0, ride = on * ikut * (y - rest[0] * th) * (1 - a), k = 4 * a * (1 - a);
  o.p = [lerp(rest[0], end[0], a), lerp(rest[1], end[1], Math.pow(a, 1.35)) + ride + hop * k * .6, lerp(rest[2] + on * .012, end[2], Math.pow(a, .85)) + hop * k * .25]; o.q = (o.q || new THREE.Quaternion()); if (qRest) o.q.copy(qRest); else o.q.identity(); o.q.slerp(qEnd, a); if (th) o.q.premultiply(_z.setFromAxisAngle(_zz, -th * on * ikut * (1 - a))); return o;
}
// pile: pieces pushed apart like marbles until nothing overlaps, seen from above it is an even heap
export function tumpuk(n, { r = .1, spread = [.6, .4], seed = 1, layers = 1, floor = 0, loose = 0 } = {}) {
  const R = rng(seed), P = [...Array(n)].map((_, i) => { const a = R() * TAU, q = Math.sqrt(R()) * (i < n - loose ? 1 : 1.9); return V(Math.cos(a) * q * spread[0], floor + r + R() * r * 3 * layers, Math.sin(a) * q * spread[1]); }), d = V();
  for (let it = 0; it < 160; it++) { for (const p of P) { p.y -= r * .10; const e = Math.hypot(p.x / spread[0], p.z / spread[1]); if (e > 1 && it < 90) { p.x *= 1 - .02 * (e - 1); p.z *= 1 - .02 * (e - 1); } }
    for (let k = 0; k < 2; k++) { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { d.subVectors(P[i], P[j]); const l = d.length() || 1e-4; if (l < r * 2) { d.multiplyScalar((r * 2 - l) * .5 / l); P[i].add(d); P[j].sub(d); } } for (const p of P) if (p.y < floor + r) p.y = floor + r; } }
  return P; }

// ---------- knife: heavy kitchen blade in XY, edge on y = 0, heel x = 0, tip +x; the face that looks at the viewer is +z ----------
PAT.bilah = `float x=vUv.x, y=vUv.y, e=vUv2_; vec3 dk=vec3(.37,.375,.39), md=vec3(.46,.47,.49), lt=vec3(.78,.79,.81); float d=x-.42*(y-.5); base=mix(dk,dk*.90,smoothstep(.2,.9,y)); base=mix(base,md,smoothstep(.0,.03,.10-x)*.5);
  float bd=smoothstep(uP.x,uP.x+.004,d)*smoothstep(uP.x+uP.y+.004,uP.x+uP.y,d); base=mix(base,lt,bd); float ed=smoothstep(.255,.245,e); base=mix(base,mix(vec3(.66,.67,.69),vec3(.95,.96,.97),bd),ed); base=mix(base,vec3(.97),smoothstep(.030,.018,e)); base=mix(base,vec3(.93,.94,.95),smoothstep(.945,.96,y)); base*=.97+.05*fb(vec2(vUv.x*3.,vUv.y*60.)); flat_=.92;`;
export function golok(L = 2.15, H = .64, band = .40) {
  const N = 90, edge = u => H * .62 * Math.pow(clamp((u - .30) / .70), 3.1), spine = u => H * (1 - .10 * u - .28 * Math.pow(clamp((u - .45) / .55), 2.4)) - .02 * H, lo = u => edge(u), hi = u => Math.max(edge(u), lerp(spine(u), edge(1), Math.pow(clamp((u - .86) / .14), 2.2)));
  const pos = [], nor = [], uv = [], co = [], idx = [], M = 14, th = .013; for (const s of [1, -1]) { const o = pos.length / 3; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const u = i / N, v = j / M, y = lerp(lo(u), hi(u), v), x = L * u - (1 - v) * 0; pos.push(x, y, s * th * Math.min(1, (y - lo(u)) / (H * .22))); nor.push(0, 0, s); uv.push(u, y / H); co.push((y - lo(u)) / H, 1, 1); } for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = o + i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
  { const o = pos.length / 3; for (let i = 0; i <= N; i++) for (const s of [1, -1]) { const u = i / N; pos.push(L * u, hi(u), s * th); nor.push(0, 1, 0); uv.push(u, 1); co.push(1, 1, 1); } for (let i = 0; i < N; i++) { const a = o + i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  const g = new THREE.BufferGeometry(), at = (k, v, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); at('position', pos, 3); at('normal', nor, 3); at('uv', uv, 2); at('aCol', co, 3); g.setIndex(idx); prep(g);
  const m = cel('#FFFFFF', { pat: 'bilah', p: [band, .17, 0, 0], spec: 0, rough: .3, fdecl: '#define vUv2_ vC.r' }), id = newId(8), hd = mat('gagang', () => cel('#6A3B28', { map: 'wood', ms: [.8, 2], mk: [.7, .4], spec: .35, rough: .4 }));
  const h = surf((u, v) => { const a = u * TAU, x = .03 - v * 1.15, w = .085 + .012 * Math.sin(v * 7), k = H * (.20 + .03 * Math.sin(v * 5 + 1)), c = Math.cos(a), s = Math.sin(a), e = .7; return [x, H * .70 - .10 * v * H + Math.sign(s) * Math.pow(Math.abs(s), e) * k, Math.sign(c) * Math.pow(Math.abs(c), e) * w * (v > .97 ? .6 : 1)]; }, 40, 30, (u, v) => [v, u]);
  const rv = inst(new THREE.CylinderGeometry(.036, .036, .19, 18).rotateX(Math.PI / 2), mat('paku', () => cel('#B9BCC0', { pat: 'none', spec: .9, rough: .25 })), 3, i => ({ p: [-.22 - i * .34, H * (.69 - .03 * i), 0] }), { id: id + 2 });
  const o = group(mesh(g, m, { id }), mesh(h, hd, { id: id + 1 }), rv); o.userData.grip = V(-.50, H * .66, 0); o.userData.L = L; o.userData.H = H; return o;
}

// ---------- 3 · ingredients: one definition each ----------
// flowering-cabbage stalk, straight part along z. unit section, scaled by r
const secB = u => { const a = u * TAU; return [Math.cos(a) * (1 + .05 * Math.cos(a * 3 + 1)), Math.sin(a) * (.93 + .05 * Math.cos(a * 2))]; };
export const batangM = () => mat('btg', () => cel('#FFFFFF', { pat: 'none', spec: .5, rough: .34, sss: .35, extra: `if (vC.b < .5) { float r=length(vUv*2.-1.); base=vec3(.72,.84,.50); base=mix(base,vec3(.47,.66,.30),.85*ln(r-.70,.05)); base=mix(base,vec3(.52,.70,.34),.7*ln(r-.42,.04)); base=mix(base,vec3(.82,.90,.62),smoothstep(.30,.18,r)); base=mix(base,vec3(.40,.60,.26),smoothstep(.90,.96,r)); }
  else { float s=fb(vec2(vUv.x*16.,vUv.y*.7)); base=mix(vec3(.56,.74,.33),vec3(.70,.84,.45),smoothstep(.35,.65,s)); base*=mix(.90,1.06,vC.r); base=mix(base,vec3(.42,.60,.25),.5*smoothstep(.62,.66,fb(vec2(vUv.x*22.+5.,vUv.y*.5)))); }` }));
export function batang(x, y, r, { back = 3.0, fan = 0, dip = 0 } = {}) { return { S: (u, s) => { const c = secB(u), b = Math.max(0, -s - .15), k = r * (1 - .10 * clamp(b / back)); return [x + fan * b * b * .22 + c[0] * k, y + dip * b * b * .1 + c[1] * k, s]; }, mid: s => { const b = Math.max(0, -s - .15); return [x + fan * b * b * .22, y + dip * b * b * .1, s]; } }; }
// short piece of the same stalk: section scale 1, lies z 0…1 → scaled by [r, r, th]
export const batangPotong = (n, f, o) => { const O = { S: (u, s) => { const c = secB(u); return [c[0], c[1], s - .5]; }, mid: s => [0, 0, s - .5] }; return inst(irisan(O, 0, 1, { nu: 26, nv: 2 }), batangM(), n, f, o); };

// shallot, halved: flat side on the board, rings around the middle of that flat side, axis along z. front face at s = 0
export const merahM = () => mat('mrh', () => cel('#FFFFFF', { pat: 'none', spec: .55, rough: .28, sss: .3, extra: `if (vC.b < .5) { vec2 q=vUv*2.-1.; float a=atan(q.y,q.x), r=length(q)*(1.+.012*sin(a*5.)); base=mix(vec3(.93,.88,.92),vec3(.97,.94,.90),smoothstep(.6,.1,r)); float k=fract(r*6.5), w=smoothstep(.10,.16,k)*smoothstep(.34,.28,k)*step(.16,r); base=mix(base,vec3(.70,.44,.66),w*.85); base=mix(base,vec3(.86,.72,.84),.45*smoothstep(.55,1.,r)); base=mix(base,vec3(.93,.92,.78),smoothstep(.17,.10,r)); base=mix(base,vec3(.47,.15,.38),smoothstep(.90,.935,r)); }
  else { float s=fb(vec2(vUv.x*26.,vUv.y*2.)); base=mix(vec3(.40,.13,.34),vec3(.58,.24,.48),smoothstep(.35,.65,s)); } base*=vIC;` }));
export function merah(R = .42, len = .95) { const rad = s => R * Math.pow(clamp(1 - Math.pow(clamp((-s + .12) / (len + .12)), 2.3)), .55), arc = u => u < .74 ? [u / .74 * Math.PI, 1] : [0, 0]; const S = (u, s) => { const r = rad(s); if (u < .74) { const a = u / .74 * Math.PI; return [Math.cos(a) * r, Math.sin(a) * r * .98 + .012, s]; } const k = (u - .74) / .26; return [lerp(-r, r, k), .0, s]; };
  return { S, s1: .0, mid: s => [0, rad(s) * .4, s], capC: s => [0, .012, s], face: (u, s) => { const r = rad(s), p = S(u, s); return [p[0] / r, p[1] / r]; }, rad }; }

// garlic clove along z, already split lengthwise into sectors; each sector is its own closed outline
export const putihM = () => mat('pth', () => cel('#FFFFFF', { pat: 'none', spec: .45, rough: .32, sss: .45, extra: `float n=fb(vLP*7.); base=mix(vec3(.93,.87,.64),vec3(.98,.94,.76),n); if(vC.b<.5){ vec2 q=vUv*2.-1.; float r=length(q); base=mix(base,vec3(.90,.88,.66),.8*smoothstep(.30,.12,r)); base=mix(base,vec3(.80,.74,.52),smoothstep(.90,.97,r)*.8); base=mix(base,vec3(.86,.82,.62),.5*ln(r-.62,.02)); } else base*=.97;` }));
export function putih(R = .30, len = .62, sec = null) { const rad = s => R * Math.pow(clamp(1 - Math.pow(clamp((-s + .10) / (len + .10)), 2.2)), .6), out = a => { const c = Math.cos(a), s = Math.sin(a); return [c * (1 + .10 * c), s * (s < 0 ? .72 : .92) + .0]; };
  const P = u => { if (!sec) return out(u * TAU); const [a, b] = sec; if (u < .56) return out(lerp(a, b, u / .56)); const e = u < .78 ? out(b) : out(a), k = u < .78 ? 1 - (u - .56) / .22 : (u - .78) / .22; return [e[0] * k, e[1] * k]; };
  let cx = 0, cy = 0; if (sec) { const m = out((sec[0] + sec[1]) / 2); cx = m[0] * .5; cy = m[1] * .5; } return { S: (u, s) => { const p = P(u), r = rad(s); return [p[0] * r, p[1] * r, s]; }, mid: s => [cx * rad(s), cy * rad(s), s], capC: s => [cx * rad(s), cy * rad(s), s], face: u => P(u), faceC: [cx, cy], rad }; }

// chilli, sliced: ring wall, pale rib, seeds
export const cabaiM = () => mat('cbi', () => cel('#FFFFFF', { pat: 'none', spec: .9, rough: .20, extra: `if(vC.b<.5){ vec2 q=vUv*2.-1.; float r=length(q), a=atan(q.y,q.x); base=vec3(.86,.24,.13); base=mix(base,vec3(.70,.13,.07),smoothstep(.70,.62,r)); base=mix(base,vec3(.90,.42,.20),smoothstep(.10,.04,abs(fract(a/6.2832*3.)-.5)*r)*step(r,.68)); vec2 p=vec2(fract(a/6.2832*7.+vC.r)-.5,(r-.42)*2.6); float s=length(p*vec2(1.,1.1)); base=mix(base,vec3(.97,.80,.46),smoothstep(.30,.24,s)); base=mix(base,vec3(.70,.08,.06),smoothstep(.93,.97,r)); } else base=mix(vec3(.80,.09,.07),vec3(.90,.14,.09),fb(vUv*vec2(9.,3.)));` }));
export const cabai = (n, f, o) => { const O = { S: (u, s) => { const a = u * TAU, k = 1 + .04 * Math.cos(a * 3); return [Math.cos(a) * k, Math.sin(a) * k * .94, s - .5]; }, mid: s => [0, 0, s - .5] }; return inst(irisan(O, 0, 1, { nu: 24, nv: 2 }), cabaiM(), n, f, o); };
