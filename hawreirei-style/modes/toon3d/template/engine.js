// Hawreirei × Toon 3D Diorama — scene kit.
// Everything visible is a function of t (seconds): no clock, no rAF loop, no unseeded random.
// Works standalone (render.mjs calls window.renderAt) and in HyperFrames (hf-seek listener).
import * as THREE from './lib/three.module.js';

export { THREE };
export const W = 1080, H = 1920;
export const CAP_BOTTOM = 1480, WM_Y = 1530;          // house rules (STYLE.md §3)
export const SHIFT = 0.1;                              // lens shift: look point lands at 40 % of frame height

export const PAL = {
  paper: '#F1E9D6', haze: '#E7DCC4', ink: '#2B2219', red: '#C8463A', brass: '#D9B158',
  yellow: '#F2B632', amber: '#E39B2D', blue: '#2D5F8A', green: '#5E9A5A', cream: '#F5E9C4',
  wood: '#8A6A4A', skin: '#E9B98E', skinShade: '#D9A47A', hair: '#1C1A1A', jacket: '#1D1C21',
  gold: '#D8A93A', trousers: '#232022', songket: '#6E6E72',
};

// ---------- math ----------
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, u) => a + (b - a) * u;
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const ease = {
  inOut: u => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  out: u => 1 - Math.pow(1 - u, 4),            // power4.out: arrivals
  in: u => u * u * u,                          // power3.in: exits
};
// closed-form spring 0→1 (damping ratio z, natural freq w rad/s); position may overshoot, keep it off opacity
export function spring(t, z = 0.6, w = 14) {
  if (t <= 0) return 0;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
}
export function mulberry32(a) {
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
// keyframed numbers/arrays: keys = [{t, v, cut?}], eased in-out between keys; cut:true jumps.
export function track(keys, t, e = ease.inOut) {
  if (t <= keys[0].t) return keys[0].v;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t < b.t) {
      if (b.cut) return a.v;
      const u = e(ramp(t, a.t, b.t));
      return Array.isArray(a.v) ? a.v.map((x, k) => lerp(x, b.v[k], u)) : lerp(a.v, b.v, u);
    }
  }
  return keys[keys.length - 1].v;
}

// ---------- materials ----------
const gradTex = (() => {
  const d = new Uint8Array([70, 150, 215, 255]);           // 4 tone bands
  const tx = new THREE.DataTexture(d, d.length, 1, THREE.RedFormat);
  tx.minFilter = tx.magFilter = THREE.NearestFilter; tx.needsUpdate = true; return tx;
})();
const matCache = new Map();
export function toon(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!opts.map && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshToonMaterial({ color: new THREE.Color(color), gradientMap: gradTex, ...opts });
  if (!opts.map) matCache.set(key, m);
  return m;
}
const outlineCache = new Map();
function outlineMat(w, color) {
  const key = w + color;
  if (outlineCache.has(key)) return outlineCache.get(key);
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), side: THREE.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed += normal * ${w.toFixed(4)};`); };
  m.customProgramCacheKey = () => 'ol' + w;
  outlineCache.set(key, m); return m;
}
// inverted-hull outline; boxes get a scaled hull (split normals would crack)
export function outline(mesh, w = 0.012, color = PAL.ink) {
  const g = mesh.geometry; let hull;
  if (g.type === 'BoxGeometry') {
    const p = g.parameters, m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), side: THREE.BackSide });
    hull = new THREE.Mesh(g, m);
    hull.scale.set(1 + 2 * w / p.width, 1 + 2 * w / p.height, 1 + 2 * w / p.depth);
  } else hull = new THREE.Mesh(g, outlineMat(w, color));
  hull.castShadow = false; hull.receiveShadow = false; hull.userData.outline = true;
  mesh.add(hull); return mesh;
}
export function mesh(geo, color, { ol = 0.012, shadow = true, mat } = {}) {
  const m = new THREE.Mesh(geo, mat || toon(color));
  m.castShadow = shadow; m.receiveShadow = true;
  if (ol) outline(m, ol);
  return m;
}

// ---------- world ----------
export function makeWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PAL.haze);
  scene.fog = new THREE.Fog(PAL.haze, 14, 38);                       // distance haze
  const hemi = new THREE.HemisphereLight('#FFF3DC', '#8C7A62', 1.35); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#FFE6C2', 2.1);
  sun.position.set(5, 10, 7); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  scene.add(sun); scene.add(sun.target);
  const camera = new THREE.PerspectiveCamera(42, W / H, 0.05, 120);
  return { renderer, scene, camera, sun };
}
// camera from keys: pos, look, fov; the sun's shadow box follows the look point
export function setCamera(world, t, keys) {
  const pos = track(keys.map(k => ({ t: k.t, v: k.pos, cut: k.cut })), t);
  const look = track(keys.map(k => ({ t: k.t, v: k.look, cut: k.cut })), t);
  const fov = track(keys.map(k => ({ t: k.t, v: k.fov ?? 42, cut: k.cut })), t);
  const c = world.camera; c.position.set(...pos); c.fov = fov; c.lookAt(...look);
  c.setViewOffset(W, H, 0, H * SHIFT, W, H); c.updateProjectionMatrix();
  world.sun.target.position.set(look[0], 0, look[2]); world.sun.position.set(look[0] + 5, 10, look[2] + 7);
}

// grid-paper floor: the connecting world (cells of 0.32 units)
export const CELL = 0.32;
export function paperFloor(size = 80) {
  const px = 1024, cells = 16, c = document.createElement('canvas'); c.width = c.height = px;
  const g = c.getContext('2d'), rnd = mulberry32(7);
  g.fillStyle = PAL.paper; g.fillRect(0, 0, px, px);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(90,70,40,${rnd() * 0.05})`; g.fillRect(rnd() * px, rnd() * px, 2, 2); }
  const s = px / cells;
  for (let k = 0; k <= cells; k++) {
    const major = k % 4 === 0; g.strokeStyle = major ? 'rgba(70,110,140,.42)' : 'rgba(70,110,140,.2)'; g.lineWidth = major ? 3 : 2;
    g.beginPath(); g.moveTo(k * s, 0); g.lineTo(k * s, px); g.stroke(); g.beginPath(); g.moveTo(0, k * s); g.lineTo(px, k * s); g.stroke();
  }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.repeat.set(size / (cells * CELL), size / (cells * CELL)); tx.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), toon('#FFFFFF', { map: tx }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}

// ---------- text on boards ----------
export async function fontsReady() {
  await Promise.all(['400 100px Lilita', '800 100px Montserrat'].map(f => document.fonts.load(f)));
}
// segs: [{text, color}] drawn centred, house rule: coloured digits get an ink edge
export function textTexture(segs, { w = 512, h = 256, bg = PAL.cream, size = 150, font = 'Lilita', border = PAL.ink } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (border) { g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); }
  g.font = `${font === 'Lilita' ? 400 : 800} ${size}px ${font}`; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.textAlign = 'left';
  let total = segs.reduce((s, x) => s + g.measureText(x.text).width, 0);
  if (total > w * 0.82) { size = Math.floor(size * w * 0.82 / total); g.font = `${font === 'Lilita' ? 400 : 800} ${size}px ${font}`; total = segs.reduce((s, x) => s + g.measureText(x.text).width, 0); }
  let x = (w - total) / 2;
  for (const s of segs) {
    if (s.color !== PAL.ink) { g.strokeStyle = PAL.ink; g.lineWidth = size * 0.12; g.strokeText(s.text, x, h / 2 + size * 0.06); }
    g.fillStyle = s.color; g.fillText(s.text, x, h / 2 + size * 0.06); x += g.measureText(s.text).width;
  }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
// signpost: wooden post + board facing +z; group origin at the post foot
export function signpost(segs, { bw = 0.9, bh = 0.45, post = 1.0, texW = 512, size } = {}) {
  const grp = new THREE.Group();
  const p = mesh(new THREE.CylinderGeometry(0.035, 0.045, post, 12), PAL.wood, { ol: 0.01 }); p.position.y = post / 2; grp.add(p);
  const board = mesh(new THREE.BoxGeometry(bw, bh, 0.06), PAL.wood, { ol: 0.012 }); board.position.y = post + bh / 2 - 0.05; grp.add(board);
  const tx = textTexture(segs, { w: texW, h: Math.round(texW * bh / bw), size: size ?? Math.round(texW * bh / bw * 0.62) });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.04, bh - 0.04), new THREE.MeshBasicMaterial({ map: tx }));
  face.position.set(0, post + bh / 2 - 0.05, 0.032); grp.add(face);
  grp.userData.board = board; return grp;
}
// pop a group in (spring scale from the foot) and optionally sink it out
export function pop(grp, t, tIn, tOut = Infinity) {
  let s = spring(t - tIn, 0.55, 13);
  if (t >= tOut) s *= 1 - ease.in(ramp(t, tOut, tOut + 0.25));
  grp.visible = s > 0.002; grp.scale.setScalar(Math.max(s, 0.0001));
}

// ---------- the host (Hawreirei, from refs/ref_sticker.png) ----------
// black beskap jacket with gold buttons and brooch chain, grey songket sarong, black trousers, glasses, side-parted black hair.
function songketTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = PAL.songket; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#B9B9BD'; g.lineWidth = 3;
  for (let x = 0; x < 256; x += 32) for (let y = 16; y < 128; y += 32) { g.beginPath(); g.moveTo(x + 16, y - 12); g.lineTo(x + 28, y); g.lineTo(x + 16, y + 12); g.lineTo(x + 4, y); g.closePath(); g.stroke(); }
  g.fillStyle = '#3A3A3E'; g.fillRect(0, 0, 256, 10); g.fillRect(0, 118, 256, 10);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(3, 1); return tx;
}
export function makeHost() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const add = (parent, m, x, y, z) => { m.position.set(x, y, z); parent.add(m); return m; };
  for (const sx of [-1, 1]) {
    add(body, mesh(new THREE.BoxGeometry(0.15, 0.08, 0.25), PAL.ink), sx * 0.1, 0.04, 0.03);
    add(body, mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.46, 14), PAL.trousers), sx * 0.1, 0.3, 0);
  }
  add(body, mesh(new THREE.CylinderGeometry(0.245, 0.27, 0.3, 28, 1), '#FFFFFF', { mat: toon('#FFFFFF', { map: songketTexture() }) }), 0, 0.62, 0);
  add(body, mesh(new THREE.CylinderGeometry(0.235, 0.25, 0.5, 28), PAL.jacket), 0, 0.98, 0);
  const sh = add(body, mesh(new THREE.SphereGeometry(0.235, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), PAL.jacket), 0, 1.22, 0); sh.scale.set(1.12, 0.42, 0.9);
  add(body, mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.07, 18), PAL.jacket, { ol: 0.008 }), 0, 1.3, 0);
  for (const y of [1.14, 1.02, 0.9, 0.78]) add(body, mesh(new THREE.SphereGeometry(0.016, 10, 8), PAL.gold, { ol: 0, shadow: false }), -0.075, y, 0.24);
  // brooch with two short hanging chains (a U-shaped chain reads as a smile on the chest)
  const br = add(body, mesh(new THREE.SphereGeometry(0.03, 12, 8), PAL.gold, { ol: 0.005, shadow: false }), 0.1, 1.11, 0.238); br.scale.z = 0.5;
  for (const dx of [-0.018, 0.018]) {
    add(body, mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.07, 6), PAL.gold, { ol: 0, shadow: false }), 0.1 + dx, 1.06, 0.24);
    add(body, mesh(new THREE.SphereGeometry(0.009, 8, 6), PAL.gold, { ol: 0, shadow: false }), 0.1 + dx, 1.02, 0.24);
  }
  // arms: shoulder pivot → upper (0.3) → elbow pivot → fore (0.27) → hand
  const arms = {};
  for (const [side, sx] of [['L', 1], ['R', -1]]) {           // L = host's left = screen right
    const S = new THREE.Group(); S.position.set(sx * 0.29, 1.2, 0); body.add(S);
    add(S, mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.32, 14), PAL.jacket), 0, -0.15, 0);
    const E = new THREE.Group(); E.position.y = -0.3; S.add(E);
    add(E, mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.26, 14), PAL.jacket), 0, -0.13, 0);
    add(E, mesh(new THREE.SphereGeometry(0.065, 16, 12), PAL.skin, { ol: 0.009 }), 0, -0.3, 0.01);
    arms[side] = { S, E, sx };
  }
  // head
  const N = new THREE.Group(); N.position.y = 1.32; body.add(N);
  add(N, mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.08, 14), PAL.skinShade, { ol: 0 }), 0, 0.02, 0);
  const head = add(N, mesh(new THREE.SphereGeometry(0.3, 40, 28), PAL.skin, { ol: 0.012 }), 0, 0.32, 0); head.scale.set(1, 0.96, 0.94);
  for (const sx of [-1, 1]) add(N, mesh(new THREE.SphereGeometry(0.055, 14, 10), PAL.skin, { ol: 0.008 }), sx * 0.29, 0.31, -0.01);
  const hair = add(N, mesh(new THREE.SphereGeometry(0.318, 40, 20, 0, Math.PI * 2, 0, 1.22), PAL.hair, { ol: 0.01 }), 0, 0.34, -0.02); hair.rotation.x = -0.32; hair.scale.set(1.02, 1, 0.98);
  const fringe = add(N, mesh(new THREE.SphereGeometry(0.2, 24, 12, 0, Math.PI, 0, Math.PI / 2), PAL.hair, { ol: 0 }), 0.05, 0.5, 0.1); fringe.rotation.set(-0.9, 0, -0.25); fringe.scale.set(1.2, 0.55, 1);
  const eyes = [];
  for (const sx of [-1, 1]) {
    const e = add(N, mesh(new THREE.SphereGeometry(0.036, 14, 10), '#2A1C14', { ol: 0, shadow: false }), sx * 0.105, 0.33, 0.265); eyes.push(e);
    add(e, new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), new THREE.MeshBasicMaterial({ color: '#FFFFFF' })), 0.012, 0.012, 0.028);
    const rim = add(N, mesh(new THREE.TorusGeometry(0.078, 0.011, 8, 28), '#3B342F', { ol: 0, shadow: false }), sx * 0.11, 0.335, 0.285); rim.scale.y = 0.85;
    const brow = add(N, mesh(new THREE.BoxGeometry(0.08, 0.016, 0.02), PAL.hair, { ol: 0, shadow: false }), sx * 0.105, 0.44, 0.27); brow.rotation.z = sx * -0.08;
  }
  add(N, mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.06, 6), '#3B342F', { ol: 0, shadow: false }), 0, 0.345, 0.3).rotation.z = Math.PI / 2;
  add(N, mesh(new THREE.SphereGeometry(0.03, 12, 10), PAL.skinShade, { ol: 0, shadow: false }), 0, 0.27, 0.29);
  const mouth = add(N, mesh(new THREE.TorusGeometry(0.055, 0.011, 8, 18, Math.PI), '#7A3B2E', { ol: 0, shadow: false }), 0, 0.2, 0.27);
  mouth.rotation.z = Math.PI;
  root.userData = { body, arms, neck: N, eyes, mouth };
  return root;
}
// poses: shoulder [forward (x), out (z)], elbow bend, per side; head [yaw, pitch]
export const POSES = {
  idle: { L: [0.05, 0.12, 0.15], R: [0.05, 0.12, 0.15], head: [0, 0.04] },
  palms: { L: [-0.35, 0.95, 0.9], R: [-0.35, 0.95, 0.9], head: [0, -0.02] },
  pointL: { L: [-1.1, 0.75, 0.15], R: [0.05, 0.14, 0.2], head: [0.25, 0.02] },   // points to screen right
  pointR: { L: [0.05, 0.14, 0.2], R: [-1.1, 0.75, 0.15], head: [-0.25, 0.02] },  // points to screen left
  cheer: { L: [-0.2, 2.75, 0.25], R: [0.0, 0.4, 0.9], head: [0, -0.12] },
  wow: { L: [-0.15, 2.5, 0.6], R: [-0.15, 2.5, 0.6], head: [0, -0.15] },
};
function poseLerp(a, b, u) {
  const out = {}; for (const k of ['L', 'R', 'head']) out[k] = a[k].map((x, i) => lerp(x, b[k][i], u)); return out;
}
// keys: [{t, pose}] (0.35 s blends); blinks and a small idle bob are acting, not decoration
export function poseHost(host, t, keys, { blinkSeed = 3 } = {}) {
  let p = POSES[keys[0].pose];
  for (let i = 1; i < keys.length; i++) if (t >= keys[i].t) p = poseLerp(p, POSES[keys[i].pose], ease.out(ramp(t, keys[i].t, keys[i].t + 0.35)));
  const { arms, neck, eyes, body } = host.userData;
  for (const side of ['L', 'R']) {
    const a = arms[side], [fx, out, bend] = p[side];
    a.S.rotation.set(fx, 0, a.sx * out); a.E.rotation.set(-bend, 0, 0);
  }
  neck.rotation.set(p.head[1], p.head[0], 0);
  body.position.y = Math.sin(t * 2.2) * 0.006;
  const rnd = mulberry32(blinkSeed); let blink = 1;
  for (let bt = 0.9 + rnd() * 1.5; bt < t + 1; bt += 2.2 + rnd() * 2) { const d = Math.abs(t - bt); if (d < 0.07) blink = Math.min(blink, d / 0.07); }
  for (const e of eyes) e.scale.y = Math.max(0.12, blink);
}

// ---------- caption + watermark (DOM over the WebGL canvas) ----------
// caps: [{t0, t1, text}] — 2–5 words, ≤ 2 lines ('\n'), text exactly as spoken
export function setCaption(el, t, caps) {
  const c = caps.find(c => t >= c.t0 && t < c.t1);
  if (!c) { el.style.opacity = 0; return; }
  if (el.textContent !== c.text) el.textContent = c.text;
  el.style.opacity = Math.min(ramp(t, c.t0, c.t0 + 0.08), 1 - ramp(t, c.t1 - 0.06, c.t1));
}
