// Ingredients. Colours live here; every cooked/raw/charred state is one shader parameter so it can change smoothly.
import { THREE, V, cel, mesh, merge, group, put, sdf, smin, xf, rng, lerp, clamp, newId, PAT } from './engine.js';
import { lathe, tube, surf, chunk, cut, tint } from './shapes.js';
const once = {}; const mat = (k, f) => once[k] || (once[k] = f());

// ---------- broth: uP = [foam, swirl speed, bubbles, radius] ----------
PAT.soup = `vec2 q=vLP.xz; float R=uP.w, r=length(q)/R; float an=-uTime*uP.y*(1.3-r)+r*2.2; vec2 k=mat2(cos(an),-sin(an),sin(an),cos(an))*q/R;
  base *= .93+.12*fb(k*2.3); base = mix(base, base*vec3(.80,.78,.76), smoothstep(.72,1.02,r+.08*n2(k*4.)));
  float arc = ln(fract(r*4.6+.9*n2(k*1.7))-.5,.035)*smoothstep(.52,.60,n2(k*2.7+4.)); base = mix(base, min(base*1.22+.05,vec3(1.)), arc*.75);
  float fm = smoothstep(.0,.04, r-(1.02-.12*uP.x)-.05*n2(k*13.)); base = mix(base, vec3(.95,.92,.82), fm*.75);
  vec2 bc=q*8.5+vec2(0.,1.), bi=floor(bc), bf=fract(bc)-.5; float h=h1(bi), ph=fract(uTime*(.7+h)+h*7.); vec2 bo=(vec2(h1(bi+3.),h1(bi+9.))-.5)*.45; float br=(.10+.26*h)*smoothstep(0.,.35,ph); float bd=length(bf-bo);
  float on=step(1.-uP.z*.55, h1(bi+17.))*step(ph,.93)*step(r,.97); base = mix(base, min(base*1.18+.08,vec3(1.)), on*smoothstep(br,br-.03,bd)*.6); base = mix(base, base*.62, on*ln(bd-br,.028)*.8); base = mix(base, vec3(1.,1.,.96), on*smoothstep(.075,.05,length(bf-bo+vec2(br*.4,-br*.4)*vec2(1.,1.))));
  spec = 0.; flat_ = .6;`;
export function soup(r = .87, c = '#C9A768', p = [1, .25, .3]) { const g = new THREE.CircleGeometry(r, 80); g.rotateX(-Math.PI / 2); return mesh(merge([g]), cel(c, { pat: 'soup', p: [...p, r] }), { shadow: false }); }

// ---------- alliums, garlic, herbs ----------
const shm = () => mat('sh', () => cel('#8E3A6E', { pat: 'shallot', spec: .35 }));
export const shallotRing = (r = .17, h = .045) => mesh(cut(r, h, { seg: 26, top: r * .97 }), shm());
export function shallotHalf(r = .34) { const g = new THREE.SphereGeometry(r, 34, 20, 0, Math.PI); g.scale(1.25, 1, 1); const c = new THREE.CircleGeometry(r, 36); c.scale(-1.25, 1, 1); tint(merge([c]), [1, 1, 1]); const face = merge([c]); tint(face, [1, 1, 0], 1); return mesh(merge([merge([g]), face]), shm()); }
export function garlic(r = .1, seed = 1) { return mesh(chunk(r, seed, .72, .72), mat('ga', () => cel('#F1E6C0', { pat: 'plain', spec: .45, sss: .3 }))); }
export function clove(r = .2) { return mesh(sdf((x, y, z) => { const t = clamp(x / r * .5 + .5), R = r * (.62 * Math.sin(Math.pow(t, .8) * 2.6 + .3)); return Math.hypot(y, z) - R * .95 + Math.max(0, Math.abs(x) - r) * 1.5; }, [-r * 1.3, -r, -r], [r * 1.3, r, r], r * .12), mat('ga', () => cel('#F1E6C0', { pat: 'plain', spec: .45, sss: .3 }))); }
const cutm = c => mat('cg' + c, () => cel(c, { pat: 'cutgreen', spec: .4 }));
export const stem = (r = .1, l = .3, c = '#8DB752', bend = .05) => mesh(cut(r, l, { seg: 20, top: r * .93 }), cutm(c));
export function chili(s = .07, seed = 3) { return mesh(chunk(s, seed, .6), mat('chl', () => cel('#D3301F', { pat: 'plain', spec: .8 }))); }

// ---------- choy sum ----------
const RIP = (u, v, s, a = .07) => a * (Math.sin(v * 11 + s) + .45 * Math.sin(v * 21 + s * 2.3)) * Math.pow(Math.abs(u), 2.4);
// leaf blade along +y from origin; droop bends toward +z
export function leafGeo({ L = 1.5, W = .55, droop = .5, cup = .12, seed = 1, hue = .5, wav = .075, pid = 0 } = {}) {
  const f = (U, v) => { const u = U * 2 - 1, w = W * Math.pow(Math.sin(Math.PI * Math.pow(clamp(v * .97 + .02), .72)), .62) * (1 + .05 * Math.sin(v * 19 + seed * 3) * Math.abs(u)), a = droop * v; const y = L * (a < 1e-3 ? v : Math.sin(a) / droop), z = L * (a < 1e-3 ? 0 : (1 - Math.cos(a)) / droop); const n = cup * u * u * W * 1.6 + RIP(u, v, seed + (u > 0 ? 1.3 : -1.3), wav);
    return [u * w, y - Math.sin(a) * n, z + Math.cos(a) * -n]; };
  return tint(surf(f, 26, 56, (U, v) => [U * 2 - 1, v]), [hue, 1, 1], pid);
}
const leafM = c => mat('lf' + c, () => cel(c, { pat: 'leaf', spec: .16, sss: .25 }));
const stalkM = c => mat('st' + c, () => cel(c, { pat: 'stalk', p: [-.05, .55, 0, 0], spec: .5, sss: .3 }));
function buds(at, seed, s = 1) { const r = rng(seed), L = []; for (let i = 0; i < 22; i++) { const q = new THREE.SphereGeometry(.036 * s * (.7 + r() * .6), 8, 7); q.scale(1, 1.35, 1); q.translate(at[0] + (r() - .5) * .22 * s, at[1] + (r() - .2) * .30 * s, at[2] + (r() - .5) * .2 * s); L.push(tint(merge([q]), [1, 1, 1], i % 5)); } return L; }
// upright bunch, cut base at origin, leaves up +y. spread fans the stalks, n stalks
export function choysum({ n = 7, H = 1.25, spread = .5, seed = 1, leafC = '#4C7F35', stalkC = '#A9C872', bud = true, W = .52, L = 1.25, base = .13, flat = 1 } = {}) {
  const r = rng(seed), S = [], F = [], B = [];
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r() * .5, k = i === 0 ? .1 : 1, out = spread * k * (.7 + r() * .5), h = H * (.82 + r() * .32), dx = Math.cos(a), dz = Math.sin(a) * flat; const w = base * (.75 + r() * .35) * (i === 0 ? .8 : 1), b = base * .85 * k;
    const p0 = [dx * b, 0, dz * b], p1 = [dx * (b * 1.5 + out * .06), h * .3, dz * (b * 1.5 + out * .06)], p2 = [dx * (b + out * .42), h * .7, dz * (b + out * .42)], p3 = [dx * (b + out), h, dz * (b + out)];
    S.push(tint(tube([p0, p1, p2, p3], [w * .95, w * 1.12, w * .62, w * .36, w * .28], { seg: 16, n: 24, flat: .8, up: [dx, 0, dz] }), [r(), 1, 1], i));
    const lf = leafGeo({ L: L * (.8 + r() * .4), W: W * (.8 + r() * .4), droop: .5 + r() * .7, seed: seed * 7 + i, hue: r(), pid: i }); const d = V(p3[0] - p2[0], p3[1] - p2[1], p3[2] - p2[2]).normalize(), zc = V(dx, 0, dz).addScaledVector(d, -(dx * d.x + dz * d.z)).normalize(), xc = V().crossVectors(d, zc);
    lf.applyMatrix4(new THREE.Matrix4().makeBasis(xc, d, zc).setPosition(p3[0] - d.x * .05, p3[1] - d.y * .05, p3[2] - d.z * .05)); F.push(lf); }
  const id = newId(24), g = group(mesh(merge(S), stalkM(stalkC), { id }), mesh(merge(F), leafM(leafC), { id: id + 8 }));
  if (bud) { const T = [tint(tube([[.04, H * .3, .06], [.12, H * .9, .16], [.16, H * 1.42, .22]], [.05, .038, .02], { seg: 10 }), [.5, 1, 1])]; for (const [y, x] of [[1.05, .02], [1.22, .22], [1.36, .10], [1.5, .17]]) B.push(...buds([x, H * y, .2], seed + y * 9)); g.add(mesh(merge(T), stalkM(stalkC), { id: id + 16 }), mesh(merge(B), mat('bud', () => cel('#88A83C', { pat: 'plain', spec: .3 })), { id: id + 17 }), mesh(tint(xf(leafGeo({ L: .62, W: .2, droop: .7, seed: seed + 2, hue: .9 }), { p: [.14, H * .92, .2], r: [.5, .8, -.5] }), [.9, 1, 1]), leafM('#6E9A3E'), { id: id + 18 })); }
  const c = cut(base * 1.35, .03, { seg: 24 }); g.add(mesh(c, cutm('#C9D99B'), { id: id + 19 })); return g;
}
export const leafMesh = o => mesh(leafGeo(o), leafM(o.c || '#4C7F35'));
export const stalkMesh = (pts, rad, c = '#A9C872', o = {}) => mesh(tube(pts, rad, { seg: 16, ...o }), stalkM(c));

// ---------- minced pork ----------
export function mince(r = .5, n = 34, seed = 1, h = .62, cell = .035) { const R = rng(seed), B = []; for (let i = 0; i < n; i++) { const a = R() * 6.283, q = Math.sqrt(R()) * r * .84, y = Math.sqrt(Math.max(0, 1 - q * q / r / r)) * r * h * (.35 + R() * .62); B.push([Math.cos(a) * q, y, Math.sin(a) * q, r * (.17 + R() * .11)]); }
  for (let i = 0; i < n * 2; i++) { const a = R() * 6.283, el = R(), q = r * .86 * Math.cos(el * 1.35), y = r * h * Math.sin(el * 1.35) * .98; B.push([Math.cos(a) * q, y, Math.sin(a) * q, r * (.085 + R() * .07)]); }
  const f = (x, y, z) => { let d = 9; for (const b of B) { const e = Math.hypot(x - b[0], y - b[1], z - b[2]) - b[3]; if (e < .2) d = smin(d, e, r * .055); else d = Math.min(d, e); } return Math.max(smin(d, (Math.hypot(x, y / h, z) - r * .80) * h, .06), -y - .02); };
  return mesh(sdf(f, [-r * 1.3, -.08, -r * 1.3], [r * 1.3, r * h * 1.7, r * 1.3], cell), cel('#E08A86', { pat: 'meat', p: [0, 0, 0, 0], spec: .25, sss: .4 })); }

// ---------- river prawn ----------
// vC.r = kind (0 abdomen · .25 head · .5 tail fan · .75 limb), vC.g = segment; uP = [cook, char, 0, 0]
PAT.prawn = `float ck = smoothstep(-.12,.12, uP.x*1.3-.15 - fb(vLP*3.2)*.95 + .25*vC.r); float n=fb(vLP*7.), th=vUv.x, v=vUv.y; float side=abs(fract(th+.5)-.5)*2.; vec3 a,b;
  if (vC.r < .1) { a = mix(vec3(.35,.42,.38), vec3(.58,.60,.50), smoothstep(.35,.95,side)); a *= .85+.32*n; a = mix(a, vec3(.09,.16,.24), smoothstep(.60,.68,v+.06*n)*smoothstep(1.02,.97,v)); a = mix(a, vec3(.88,.46,.16), smoothstep(.09,.07,length(vec2((side-.60)*1.0,(v-.80)*.9))));
    b = mix(vec3(.95,.50,.22), vec3(1.,.80,.60), smoothstep(.45,1.,side)*.8); b *= .92+.16*n; b = mix(b, vec3(.76,.22,.10), smoothstep(.62,.70,v+.06*n)*smoothstep(1.02,.97,v)); b = mix(b, vec3(1.,.90,.78), .8*ln(v-.45-.05*n,.03)*step(side,.8)); }
  else if (vC.r < .4) { a = mix(vec3(.47,.45,.34), vec3(.62,.58,.42), smoothstep(.40,.9,side)); a *= .80+.42*n; a = mix(a, a*vec3(.55,.60,.62), .8*smoothstep(.60,.66,fb(vLP*vec3(4.,9.,9.)))); a = mix(a, vec3(.26,.28,.24), .6*ln(side-.52-.16*sin(v*3.),.012)); a = mix(a, vec3(.80,.55,.28), .5*smoothstep(.70,.76,n3(vLP*11.)));
    b = mix(vec3(.94,.48,.20), vec3(1.,.76,.52), smoothstep(.35,.95,side)*.75); b *= .86+.28*n; b = mix(b, vec3(.80,.27,.11), .75*smoothstep(.58,.64,fb(vLP*vec3(4.,9.,9.)))); b = mix(b, vec3(.70,.24,.10), .6*ln(side-.52-.16*sin(v*3.),.012)); }
  else if (vC.r < .6) { a = mix(vec3(.10,.24,.40), vec3(.14,.09,.20), smoothstep(.5,.95,v)); a *= .85+.3*n; a = mix(a, vec3(.80,.42,.18), smoothstep(.14,.06,v)*.7); a = mix(a, a*1.7, .6*ln(fract(vUv.x*4.)-.5,.05)); b = mix(vec3(.96,.52,.26), vec3(.72,.22,.12), smoothstep(.35,.95,v)); b *= .88+.24*n; b = mix(b, b*.72, .7*ln(fract(vUv.x*4.)-.5,.05)); }
  else { a = mix(vec3(.16,.30,.52), vec3(.10,.15,.30), smoothstep(.3,.9,fract(v*3.))); b = mix(vec3(.96,.55,.28), vec3(.84,.34,.16), smoothstep(.3,.9,fract(v*3.))); }
  base = mix(a,b,ck); float chr = smoothstep(.92-.22*uP.y,.96-.22*uP.y, fb(vLP*vec3(5.,3.,7.)+4.))*step(.01,uP.y); base = mix(base, vec3(.24,.11,.07), chr*.85); base = mix(base, base*vec3(.55,.38,.32), uP.y*.55*smoothstep(.80,.88,sin(vLP.x*13.+.6))*step(side,.75));`;
export function prawn({ claws = true, seed = 1, bend = .16, meat = false, len = 1 } = {}) {
  const r = rng(seed), g = group(), id = newId(40), B = [], cy = x => x < 0 ? -bend * x * x * .9 : -.05 * x * x, sl = x => x < 0 ? -bend * 1.8 * x : -.1 * x, m = cel('#fff', { pat: 'prawn', p: [0, 0, 0, 0], spec: .55, sss: .25 });
  // abdomen: six overlapping plates, each its own ink id
  for (let i = 5; i >= 0; i--) { const x0 = .06 - i * .225, R = .292 - i * .023 - i * i * .0012, Lx = .285; B.push(tint(surf((u, v) => { const th = u * 6.2832, x = x0 - v * Lx, fl = R * (.90 + .13 * Math.sin(Math.min(1, v * 1.02) * 1.75) - (v > .96 ? .06 : 0)), cs = Math.cos(th), sn = Math.sin(th); let ry = cs > 0 ? 1.04 : .86, rz = .90 + .05 * Math.max(0, -cs); const tip = cs < 0 ? .11 * Math.pow(Math.max(0, Math.sin(th * 2 + Math.PI)) * 0 + Math.exp(-Math.pow((Math.abs(sn) - .78) / .22, 2)), 1) : 0; return [x, cy(x) + cs * fl * ry - tip * fl * 2.2 * Math.sin(v * Math.PI), sn * fl * rz]; }, 44, 12), [0, i / 6, 1], i)); }
  // carapace with pointed, toothed rostrum
  const cr = v => { const s = v; return (.285 + .035 * Math.sin(Math.min(1, s * 1.5) * Math.PI)) * Math.pow(Math.max(0, 1 - Math.pow(s, 2.1)), .80) + .02 * (1 - s); };
  B.push(tint(surf((u, v) => { const th = u * 6.2832, x = -.03 + v * 1.10, R = cr(v), cs = Math.cos(th), sn = Math.sin(th); return [x, cy(x) + .035 * v + cs * R * (cs > 0 ? 1.12 + .10 * Math.pow(Math.max(0, cs), 8) : .98), sn * R * .90]; }, 56, 34), [.25, 0, 1], 8));
  const ros = [[.34, .335], [.50, .35], [.54, .395], [.60, .345], [.70, .345], [.74, .395], [.80, .345], [.90, .35], [.94, .395], [1.0, .36], [1.09, .375], [1.13, .415], [1.18, .395], [1.52, .53], [1.16, .335], [.95, .27], [.6, .22], [.34, .24]]; const rs = new THREE.ExtrudeGeometry(new THREE.Shape(ros.map(p => new THREE.Vector2(p[0], p[1]))), { depth: .03, bevelThickness: .012, bevelSize: .008, bevelSegments: 1 }); rs.scale(1, .86, 1); rs.translate(0, -.03, -.015); B.push(tint(merge([rs]), [.25, 0, 1], 9));
  // tail fan
  const tx = -1.30, ty = cy(tx); for (let k = -2; k <= 2; k++) { const f = surf((u, v) => { const a = (u - .5), w = .115 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(v * .93 + .05), .8)), .6) * 2; return [-v * (.46 - Math.abs(k) * .02), .02 * Math.cos(a * 3) - v * v * .05, a * w]; }, 14, 16); xf(f, { p: [tx + .05, ty - .01 - Math.abs(k) * .02, k * .045], r: [k * .16, -k * .40, .10 + sl(tx) * .7] }); B.push(tint(f, [.5, 0, 1], 10 + k + 2)); }
  // limbs
  const limb = (P, R, pid, o = {}) => B.push(tint(tube(P, R, { seg: 8, n: 16, ...o }), [.75, 0, 1], pid));
  for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) { const x = .18 + k * .13; limb([[x, -.18, s * .16], [x + .12, -.27, s * .36], [x + .20 + k * .05, -.20, s * (.50 + k * .03)], [x + .34 + k * .06, -.34, s * (.52 + k * .04)], [x + .44 + k * .06, -.37, s * (.46 + k * .04)]], [.030, .027, .022, .015, .006], 20 + k); }
    for (let k = 0; k < 5; k++) { const x = -.05 - k * .215; limb([[x, cy(x) - .20 + k * .015, s * .10], [x - .03, cy(x) - .32 + k * .02, s * .14], [x - .10, cy(x) - .40 + k * .03, s * .16]], [.05, .045, .01], 26 + k % 2, { flat: .45 }); }
    if (claws) { const j = r() * .12; limb([[.66, -.20, s * .14], [.86, -.30, s * .40], [1.05 + j, -.20, s * .60], [.72 + j, -.26, s * .80], [.36, -.36, s * .86]], [.045, .046, .05, .052, .048], 24, { n: 30 }); limb([[.38, -.36, s * .85], [.18, -.38, s * .90], [-.05, -.40, s * .86]], [.055, .036, .008], 25); limb([[.38, -.36, s * .86], [.20, -.36, s * .80], [-.02, -.38, s * .80]], [.05, .03, .008], 24); }
    limb([[.93, .10, s * .07], [1.12, .11, s * .12], [1.34, .02, s * .16]], [.034, .026, .006], 27, { flat: .5 }); }
  g.add(mesh(merge(B), m, { id }));
  const eye = []; for (const s of [-1, 1]) { const q = new THREE.SphereGeometry(.052, 18, 14); q.translate(.80, .160, s * .168); eye.push(tint(merge([q]), [1, 1, 1], s > 0 ? 1 : 0)); } g.add(mesh(merge(eye), mat('eye', () => cel('#17141A', { pat: 'none', spec: 1 })), { id: id + 32 }));
  const hl = []; for (const s of [-1, 1]) { const q = new THREE.SphereGeometry(.015, 8, 8); q.translate(.815, .190, s * .205); hl.push(merge([q])); } g.add(mesh(merge(hl), mat('ehl', () => cel('#FFFFFF', { pat: 'none', line: false, extra: 'glow=.6;' })), { shadow: false }));
  const ant = [], am = cel('#8A5A3C', { pat: 'none' }); for (const s of [-1, 1]) { const a = group(mesh(tube([[0, 0, 0], [.35, .28, s * .12], [.5, .85, s * .30], [.25, 1.5, s * .50], [-.2, 1.95, s * .66]], [.018, .013, .009, .006, .003], { seg: 6, n: 40 }), am, { id: id + 33 }), mesh(tube([[0, .02, 0], [.35, .20, s * .02], [.75, .30, s * .10]], [.012, .008, .003], { seg: 6, n: 16 }), am, { id: id + 33 })); a.position.set(1.0, .13, s * .06); g.add(a); ant.push([a, s]); }
  if (meat) { const mm = mesh(surf((u, v) => { const x = .02 - v * 1.02, w = .19 * Math.pow(Math.sin(Math.PI * clamp(v * .94 + .03)), .55), a = (u - .5) * Math.PI; return [x, cy(x) + (.255 - v * .10) + Math.cos(a) * (.092 + .008 * Math.sin(v * 40)), Math.sin(a) * w]; }, 20, 60), cel('#A9B3BA', { pat: 'none', spec: .5, sss: .5, fdecl: 'uniform float uGrow;', uniforms: { uGrow: { value: 0 } }, extra: `if (uGrow > .01 && vLP.x > mix(.15,-1.30,uGrow)) discard; float q=fb(vLP*vec3(9.,3.,9.)); base*=.88+.22*q; float e=abs(vUv.x-.5)*2.; base=mix(base,vec3(.42,.46,.52),.7*ln(abs(e-.12)-.0,.03)); base=mix(base,vec3(.93,.95,.95),.6*ln(fract(vUv.y*7.-e*.9)-.5,.05)*smoothstep(.95,.7,e)); base = mix(base, vec3(.98,.90,.82), uP.x);` }), { id: id + 34 }); g.add(mm); g.userData.meat = mm; }
  g.userData.set = (cook, char = 0) => { m.uniforms.uP.value.x = cook; m.uniforms.uP.value.y = char; am.uniforms.uColor.value.setRGB(lerp(.54, .80, cook), lerp(.35, .30, cook), lerp(.24, .16, cook)); if (g.userData.meat) g.userData.meat.material.uniforms.uP.value.x = cook; };
  g.userData.sway = (t, k = 1) => ant.forEach(([a, s], i) => a.rotation.set(.05 * k * Math.sin(t * 2.1 + i * 1.7 + seed), .06 * k * Math.sin(t * 1.6 + i + seed * 2), .05 * k * Math.sin(t * 2.6 + i * 2.2 + seed)));
  g.userData.ant = ant; return g;
}
// garlic-butter topping that sits on the opened back; grow(k) reveals it from tail to head
export function butter(seed = 1) { const o = (x, z) => .03 * Math.sin(x * 13 + seed) + .022 * Math.sin(x * 27 + seed * 2 + Math.sign(z)); const g = sdf((x, y, z) => { const u = (x + .50) / .60, w = .245 * Math.pow(Math.max(.02, 1 - u * u), .45) + o(x, z); const b = -.16 * x * x * .9 + .285 + .10 * (x < 0 ? x * .55 : 0); const yy = (y - b), h = .105 + .018 * Math.sin(x * 15 + z * 9 + seed) + .012 * Math.sin(x * 29 - z * 23); const q = Math.hypot(z / w, Math.max(0, Math.abs(u) - .5) / .5); const top = yy - h * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, q), 2.6)), .5); return Math.max(top * .62, -yy - .05, (q - 1) * .16); }, [-1.2, -.25, -.36], [.18, .50, .36], .019);
  const m = cel('#F3E3AE', { pat: 'cream', p: [0, 0, 0, 0], spec: .45, sss: .5, fdecl: 'uniform float uGrow;', uniforms: { uGrow: { value: 1 } }, extra: 'if (vLP.x < mix(.15,-1.30,uGrow)+.05*sin(vLP.z*30.)) discard;' }); const q = mesh(g, m); q.userData.cover = p => { if (p.userData.meat) p.userData.meat.material.uniforms.uGrow = m.uniforms.uGrow; }; q.userData.grow = k => { m.uniforms.uGrow.value = k; q.visible = k > .01; }; q.userData.brown = k => { m.uniforms.uP.value.x = k; }; return q; }
