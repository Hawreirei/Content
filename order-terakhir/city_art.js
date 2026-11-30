// Indonesian city at night, in the Horor Nusantara pixel grammar: wet asphalt, black-and-white curbs, ruko rows with
// rolling shutters, a 24-hour minimarket (fictional brand), sodium street lamps, overhead cables, a traffic light,
// a kampung gang (alley) with laundry lines and a pos ronda, and a roadside warung for the morning.
import * as THREE from 'three';
import { PX, ramp, hex, h2, fbm, mulberry, texOf, billboard, glow, radialTex } from './px.js';
import { mat, mesh, box } from './kit.js';
import { genteng } from './nus_art.js';

// —— surfaces ——
export function asphalt(w, h, seed = 3) {
  const P = new PX(w, h), R = ramp(['#0c0e12', '#15181d', '#1d2127', '#262a31', '#30353d'], .4);
  P.fill((x, y) => {
    let v = .42 + (fbm(x * .09, y * .09, seed) - .5) * .5 + (h2(x, y, seed) - .5) * .22;
    const cr = Math.abs(fbm(x * .035, y * .05, seed + 4, 3) - .5); if (cr < .012) v -= .3;    // cracks
    if (fbm(x * .02 + 9, y * .02, seed + 7) > .63) v -= .16;                                 // damp patches (darker, glossy)
    return R(v, x, y);
  });
  return P.done();
}
export function concrete(w, h, o = {}) {
  const P = new PX(w, h), s = o.seed ?? 5, R = ramp(o.cols ?? ['#24252a', '#33353b', '#44464d', '#575960', '#6c6e74'], .4), tile = o.tile ?? 0;
  P.fill((x, y) => {
    let v = .45 + (fbm(x * .08, y * .08, s) - .5) * .45 + (h2(x, y, s) - .5) * .15;
    if (tile && (x % tile === 0 || y % tile === 0)) v -= .25;
    if (fbm(x * .04, y * .04, s + 3) > .66) v -= .18;
    return R(v, x, y);
  });
  return P.done();
}
// curb face: painted black-and-white blocks (cat trotoar)
export function curbTex() {
  const P = new PX(96, 8), W_ = ramp(['#5a5c5e', '#9a9a94', '#c8c6bc'], .4), B_ = ramp(['#0a0a0c', '#18181c', '#26262a'], .4);
  P.fill((x, y) => { const blk = Math.floor(x / 24) % 2, v = .55 + (h2(x, y, 7) - .5) * .4 - (y === 7 ? .3 : 0) - (fbm(x * .2, y, 9) > .65 ? .35 : 0); return blk ? W_(v, x, y) : B_(v, x, y); });
  return P.done();
}
// plaster wall with stains, damp at the base and pasted flyers
export function wallTex(cols, seed = 2, o = {}) {
  const w = 96, h = 96, P = new PX(w, h), R = ramp(cols, .35), Rd = ramp(['#141210', '#24201c'], .3);
  P.fill((x, y) => {
    let v = .55 + (fbm(x * .07, y * .07, seed) - .5) * .45 + (h2(x, y, seed) - .5) * .12;
    v -= Math.max(0, (y - 70) / 26) * .35 * (.6 + fbm(x * .2, 0, seed + 2) * .8);          // rising damp
    if (fbm(x * .05, y * .3, seed + 5) > .68) v -= .15;                                     // rain streaks
    return R(v, x, y);
  });
  if (o.flyers) {   // little paper flyers, the kind about drain cleaning and loans
    const F = ramp(['#8a8670', '#b6b29a', '#d8d4bc'], .3), RD = [[150, 30, 24], [30, 50, 120], [20, 20, 20]];
    const rnd = mulberry(seed);
    for (let k = 0; k < o.flyers; k++) {
      const fx = 6 + rnd() * 76 | 0, fy = 40 + rnd() * 24 | 0, fw = 7 + rnd() * 4 | 0, fh = 9 + rnd() * 3 | 0, ink = RD[k % 3];
      for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) P.set(fx + i, fy + j, j > 1 && j < fh - 2 && i > 0 && i < fw - 1 && (j % 2 === 0) && h2(i, j, k) > .3 ? ink : F(.6 - j * .02, fx + i, fy + j));
    }
  }
  return P.done();
}
export function shutterTex(seed = 1, cols) {
  const P = new PX(48, 64), R = ramp(cols ?? ['#1a1c1e', '#2c3034', '#404549', '#575d62', '#6e757a'], .35);
  P.fill((x, y) => { let v = .5 + (y % 3 === 0 ? -.3 : y % 3 === 1 ? .15 : 0) + (fbm(x * .1, y * .05, seed) - .5) * .35; if (fbm(x * .06, y * .06, seed + 3) > .66) v -= .2; if (x < 2 || x > 45) v -= .3; return R(v, x, y); });
  // graffiti tag
  if (seed % 2) for (let i = 0; i < 26; i++) { const x = 10 + i, y = 30 + Math.round(Math.sin(i * .7) * 3); P.set(x, y, [40, 60, 150]); P.set(x, y + 1, [30, 45, 110]); }
  return P.done();
}
// crisp pixel text: draw small, threshold the alpha
export function pixelText(text, o = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), font = `${o.weight ?? 700} ${o.size ?? 10}px ${o.family ?? 'sans-serif'}`;
  g.font = font; const w = Math.ceil(g.measureText(text).width) + (o.pad ?? 4) * 2, h = Math.ceil((o.size ?? 10) * 1.4) + (o.pad ?? 4) * 2;
  c.width = o.w ?? w; c.height = o.h ?? h;
  if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, c.width, c.height); }
  if (o.border) { g.fillStyle = o.border; g.fillRect(0, 0, c.width, 1); g.fillRect(0, c.height - 1, c.width, 1); g.fillRect(0, 0, 1, c.height); g.fillRect(c.width - 1, 0, 1, c.height); }
  const t = document.createElement('canvas'); t.width = c.width; t.height = c.height; const tg = t.getContext('2d');
  tg.font = font; tg.textAlign = 'center'; tg.textBaseline = 'middle'; tg.fillStyle = o.col ?? '#fff'; tg.fillText(text, c.width / 2, c.height / 2 + (o.dy ?? 1));
  const d = tg.getImageData(0, 0, t.width, t.height); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; tg.putImageData(d, 0, 0);
  g.drawImage(t, 0, 0); return c;
}

// —— Ruko: two-storey shophouse block, shutters down, a sign board, upper windows (a few lit) ——
const WALLS = [['#2a2a26', '#45443c', '#615f53', '#7c796a', '#96927f'], ['#24302c', '#384a42', '#4e665a', '#668070', '#7e9a86'], ['#30261e', '#4c3c2e', '#6a5440', '#866c52', '#a08666'], ['#2a2630', '#423c4a', '#5c5466', '#766e80', '#908898']];
const SIGNS = ['FOTOKOPI', 'BENGKEL', 'APOTEK', 'KONTER HP', 'PERCETAKAN', 'LAUNDRY', 'MIE AYAM', 'BAN', 'MATERIAL', 'JAHIT'];
const winLit = () => { const P = new PX(12, 14), E = new PX(12, 14), G = ramp(['#4a2a10', '#a8641e', '#e8a44a', '#ffd890'], .4), F = ramp(['#0c0c0e', '#1a1a1e'], .3);
  P.fill((x, y) => { if (x === 0 || x === 11 || y === 0 || y === 13 || x === 6) return F(.5, x, y); const c = G(.55 + (1 - y / 14) * .25 + (h2(x, y, 1) - .5) * .2, x, y); E.set(x, y, c); return c; });
  return { m: new THREE.MeshStandardMaterial({ map: texOf(P.done()), emissiveMap: texOf(E.done()), emissive: new THREE.Color('#ffffff'), emissiveIntensity: 1.6, roughness: .5 }) }; };
const winDark = () => { const P = new PX(12, 14), F = ramp(['#08090b', '#121418', '#1c2026', '#262c34'], .4); P.fill((x, y) => F(x === 0 || x === 11 || y === 0 || y === 13 || x === 6 ? .2 : .45 + (y < 5 ? .2 : 0) + (h2(x, y, 3) - .5) * .2, x, y)); return new THREE.MeshStandardMaterial({ map: texOf(P.done()), roughness: .25, metalness: .3 }); };
let _wl, _wd; const WL = () => _wl ?? (_wl = winLit().m), WD = () => _wd ?? (_wd = winDark());
const _mc = {}; const mOnce = (k, f) => _mc[k] ?? (_mc[k] = f());

export function ruko(o) {
  const g = new THREE.Group(), seed = Math.abs(Math.round(o.seed ?? 1)), R = mulberry(seed), w = o.w ?? 5, d = 9, h = 7;
  const wm = mOnce('w' + (seed % 4), () => mat(wallTex(WALLS[seed % 4], seed, { flyers: 3 }), { rough: .9 }));
  const body = box(w - .1, h, d, wm); body.position.z = -d / 2; g.add(body);
  const sh = mOnce('sh' + (seed % 3), () => new THREE.MeshStandardMaterial({ map: texOf(shutterTex(seed % 3)), roughness: .55, metalness: .35 }));
  const shut = new THREE.Mesh(new THREE.PlaneGeometry(w - .9, 3.1).translate(0, 1.55 + .15, .02), sh); shut.receiveShadow = true; g.add(shut);
  // canopy slab over the shopfront, sign board on it
  const slab = box(w, .18, 1.4, mOnce('slab', () => mat(concrete(48, 48, { seed: 9 }), { rough: .9 }))); slab.position.set(0, 3.5, .7); g.add(slab);
  const txt = SIGNS[(seed * 7) % SIGNS.length], sc = [['#1d3f8a', '#f2f0e4'], ['#a8261e', '#f8f0d0'], ['#e8c43a', '#141414'], ['#1f6a3a', '#f0f0e0']][seed % 4];
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(w - .6, .85).translate(0, 4.15, 1.42), new THREE.MeshStandardMaterial({ map: texOf(pixelText(txt, { size: 11, w: Math.round((w - .6) * 16), h: 14, bg: sc[0], col: sc[1], weight: 800 })), roughness: .6 }));
  g.add(sign);
  // upper floor windows
  for (let k = 0; k < 2; k++) { const lit = R() < (o.lit ?? .25); const q = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), lit ? WL() : WD()); q.position.set((k - .5) * w * .45, 5.4, .02); g.add(q); }
  // rooftop: a water tank or an antenna
  if (R() < .5) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 1.1, 10).translate(0, .55, 0), new THREE.MeshStandardMaterial({ color: '#2a4a6a', roughness: .6 })); t.position.set(w * .2, h, -2); g.add(t); }
  g.position.set(o.x, 0, o.z); g.rotation.y = o.ry ?? 0; return g;
}

// —— Minimarket (fictional "SERBA 24"): glass front, white light pouring onto the apron ——
export function minimarket(o) {
  const g = new THREE.Group(), w = 10, d = 12, h = 4.6;
  g.add(Object.assign(box(w, h, d, mat(wallTex(['#4a4c50', '#6a6c70', '#8a8c8e', '#a8aaaa', '#c4c6c4'], 11), { rough: .85 })), {}).translateZ(-d / 2));
  // glass front with shelves inside (emissive)
  const P = new PX(120, 40), E = new PX(120, 40), SH = [[200, 60, 50], [240, 200, 60], [60, 140, 210], [230, 230, 220], [70, 170, 90]];
  P.fill((x, y) => {
    if (x % 30 === 0 || y === 0 || y === 39) return [40, 44, 50];                                                 // mullions
    if (x >= 46 && x < 74 && y > 6) { const c = [214, 228, 236]; E.set(x, y, c.map(v => v * .7 | 0)); return x === 60 ? [60, 66, 72] : c; }   // the doors
    const shelfRow = y % 9, item = h2(x >> 1, y / 9 | 0, 3);
    let c = [226, 236, 242]; if (y > 8 && shelfRow > 1 && shelfRow < 8 && item > .25) c = SH[(item * 50 | 0) % 5]; if (shelfRow === 8) c = [150, 156, 160];
    E.set(x, y, c.map(v => v * .85 | 0)); return c;
  });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w - .6, 3.1).translate(0, 1.55 + .15, .03), new THREE.MeshStandardMaterial({ map: texOf(P.done()), emissiveMap: texOf(E.done()), emissive: new THREE.Color('#ffffff'), emissiveIntensity: .7, roughness: .3 }));
  g.add(glass);
  // fascia with the sign: blue band, white/yellow letters
  const fas = new THREE.Mesh(new THREE.PlaneGeometry(w + .2, 1.1).translate(0, 3.95, .45), new THREE.MeshStandardMaterial({ map: texOf(pixelText('SERBA 24', { size: 13, w: 170, h: 18, bg: '#1d4fa8', col: '#ffe14a', weight: 900 })), emissiveMap: texOf(pixelText('SERBA 24', { size: 13, w: 170, h: 18, bg: '#0e2a5a', col: '#ffe14a', weight: 900 })), emissive: new THREE.Color('#ffffff'), emissiveIntensity: 1.1, roughness: .5 }));
  g.add(fas);
  const roofEdge = box(w + .6, .25, 1.0, mat(concrete(48, 48, { seed: 2, cols: ['#8a1a16', '#a8241e', '#c4342a', '#d8483a'] }))); roofEdge.position.set(0, 3.35, .5); g.add(roofEdge);
  // apron lights: white downlights under the canopy
  const lamp = glow('#dfeeff', .9, .8); lamp.position.set(-2.5, 3.2, .8); g.add(lamp); const lamp2 = glow('#dfeeff', .9, .8); lamp2.position.set(2.5, 3.2, .8); g.add(lamp2);
  // ice-cream freezer + a gallon rack by the door, a bench
  const fr = box(1.4, .9, .7, mat(concrete(24, 24, { seed: 3, cols: ['#8a8e94', '#b4b8bc', '#d8dcde', '#eef0f0'] }))); fr.position.set(-3.6, 0, .7); g.add(fr);
  const gal = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .45, 8).translate(0, .22, 0), new THREE.MeshStandardMaterial({ color: '#4a8ab8', roughness: .3, transparent: true, opacity: .8 }));
  for (let i = 0; i < 4; i++) { const c = gal.clone(); c.position.set(3.4 + (i % 2) * .36, (i >> 1) * .48, .55); g.add(c); }
  g.position.set(o.x, 0, o.z); g.rotation.y = o.ry ?? 0; return g;
}

// —— Street lamp: tapered pole, arm over the road, sodium head; returns the head position ——
const poleM = () => mOnce('pole', () => new THREE.MeshStandardMaterial({ color: '#3a3e40', roughness: .6, metalness: .4 }));
export function streetLamp(scene, x, z, o = {}) {
  const side = o.side ?? 1, hh = 7.2, arm = 2.4;
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.08, .13, hh, 8).translate(0, hh / 2, 0), poleM()); p.position.set(x, 0, z); p.castShadow = true; scene.add(p);
  const a = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, arm).translate(0, 0, side * arm / 2), poleM()); a.position.set(x, hh - .1, z); a.rotation.x = side * .12; scene.add(a);
  const hz = z + side * arm, head = new THREE.Mesh(new THREE.BoxGeometry(.32, .12, .6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb24a').multiplyScalar(o.on === false ? .05 : 2.4) }));
  head.position.set(x, hh - .05 + side * .1, hz); scene.add(head);
  const pos = new THREE.Vector3(x, hh - .15, hz);
  if (o.on !== false) { const g1 = glow('#ffa040', 2.6, 1.2), g2 = glow('#ff9030', 9, .22); g1.position.copy(pos); g2.position.copy(pos); scene.add(g1, g2); }
  return pos;
}

// —— Light cone on the ground: a soft warm pool under each lamp (cheaper than a light per lamp) ——
export function lightPool(scene, x, z, r, col, a = .5) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: radialTex('pool', [[0, 'rgba(255,255,255,1)'], [.4, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]), color: new THREE.Color(col).multiplyScalar(a), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, .02, z); m.renderOrder = 1; scene.add(m); return m;
}

// —— Wet-road reflection streaks: flat additive strips that always point from the light's foot to the camera ——
let _stex = null;
function streakTex() {
  if (_stex) return _stex;
  const c = document.createElement('canvas'); c.width = 32; c.height = 128; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.25, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  for (let x = 0; x < 32; x++) { const k = Math.exp(-Math.pow((x - 15.5) / 6, 2)); g.globalAlpha = k; g.fillStyle = gr; g.fillRect(x, 0, 1, 128); }
  // ripples: break the strip into a few horizontal bands (puddles in the asphalt)
  g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .55; for (let y = 6; y < 128; y += 9) g.fillRect(0, y, 32, 2 + (y % 3));
  _stex = new THREE.CanvasTexture(c); _stex.colorSpace = THREE.SRGBColorSpace; return _stex;
}
export function streaks() {
  const list = [], group = new THREE.Group();
  return {
    group,
    add(x, z, col, i = 1, len = 7, w = .7) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len).translate(0, len / 2, 0), new THREE.MeshBasicMaterial({ map: streakTex(), color: new THREE.Color(col).multiplyScalar(i), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }));
      m.rotation.order = 'YXZ'; m.renderOrder = 2; group.add(m); const s = { m, x, z, base: i, col }; list.push(s); return s;
    },
    update(cam) {   // local +y (the strip's length) points across the ground toward the camera; local +z is up
      const up = new THREE.Vector3(0, 1, 0);
      for (const s of list) {
        const dir = new THREE.Vector3(cam.position.x - s.x, 0, cam.position.z - s.z).normalize(), right = new THREE.Vector3().crossVectors(dir, up);
        s.m.position.set(s.x, .025, s.z); s.m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, dir, up));
      }
    },
    list,
  };
}

// —— Overhead cables, sagging from pole to pole ——
export function cables(scene, pts, o = {}) {
  const m = new THREE.LineBasicMaterial({ color: o.col ?? '#05060a', fog: true });
  for (let k = 0; k < (o.n ?? 3); k++) for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], arr = [];
    for (let s = 0; s <= 16; s++) { const u = s / 16; arr.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] - k * .25 + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * (.6 + k * .15), a[2] + (b[2] - a[2]) * u + k * .12)); }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(arr), m));
  }
}

// —— Traffic light: pole on the corner, head facing the oncoming lane; set(state) lights red / yellow / green ——
export function trafficLight(scene, x, z, ry = 0) {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.09, .11, 4.6, 8).translate(0, 2.3, 0), new THREE.MeshStandardMaterial({ color: '#c8b23a', roughness: .5, metalness: .3 })); g.add(p);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(.07, .07, 2.4).translate(0, 0, 1.2), poleM()); arm.position.y = 4.5; g.add(arm);
  const hb = new THREE.Mesh(new THREE.BoxGeometry(.38, 1.15, .3), new THREE.MeshStandardMaterial({ color: '#141516', roughness: .6 })); hb.position.set(0, 4.0, 2.3); g.add(hb);
  const L = {}, cols = { red: '#ff2a1a', yellow: '#ffb020', green: '#30ff80' };
  ['red', 'yellow', 'green'].forEach((k, i) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(.12, 12), new THREE.MeshBasicMaterial({ color: '#202020' })); m.position.set(-.2, 4.35 - i * .35, 2.3); m.rotation.y = -Math.PI / 2; g.add(m);
    const gl = glow(cols[k], 1.4, 1.4); gl.position.set(-.3, 4.35 - i * .35, 2.3); g.add(gl); L[k] = { m, gl, col: cols[k] };
  });
  // pedestrian countdown box on the pole
  const cd = new THREE.Mesh(new THREE.PlaneGeometry(.34, .24), new THREE.MeshBasicMaterial({ color: '#100808' })); cd.position.set(-.12, 2.6, 0); cd.rotation.y = -Math.PI / 2; g.add(cd);
  g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  return { g, set(state) { for (const k in L) { const on = k === state; L[k].m.material.color.set(on ? new THREE.Color(L[k].col).multiplyScalar(2.2) : new THREE.Color('#1a1a1a')); L[k].gl.visible = on; } }, head: () => g.localToWorld(new THREE.Vector3(-.3, 4.0, 2.3)) };
}

// —— Gang: two plastered walls, a gutter, doors, potted plants, laundry lines, a pos ronda, a speed bump ——
export function clothes(seed) {   // a laundry line: shirts, a sarong, a towel, pegged and drooping
  const w = 96, h = 30, P = new PX(w, h), R = mulberry(seed);
  const pals = [['#5a1e1a', '#8a3026', '#b4483a'], ['#1a2e5a', '#2a4a8a', '#4a6ab4'], ['#4a4a3a', '#7a7a62', '#a8a88a'], ['#2a4a2a', '#3e6a3e', '#5a8e5a'], ['#6a5a1a', '#a08a2a', '#cfb44a']];
  for (let x = 0; x < w; x++) P.set(x, 1 + Math.round(Math.sin(x / w * Math.PI) * 3), [20, 20, 22]);
  let x = 3; while (x < w - 14) {
    const cw = 9 + R() * 8 | 0, ch = 12 + R() * 13 | 0, y0 = 2 + Math.round(Math.sin((x + cw / 2) / w * Math.PI) * 3), pr = ramp(pals[R() * 5 | 0], .3), shirt = R() < .5;
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { if (shirt && j > 4 && (i < 2 || i > cw - 3)) continue; P.set(x + i, y0 + j, pr(.6 - j / ch * .3 + (i === 0 ? -.2 : 0) + (h2(i, j, seed) - .5) * .15, x + i, y0 + j)); }
    x += cw + 2 + R() * 4 | 0;
  }
  P.outline(.35, [6, 6, 8]); return P.done();
}
export function plant(seed) {   // potted plant: a cut-open paint bucket with a leafy shrub
  const P = new PX(20, 26), G = ramp(['#0a1a10', '#163320', '#23502e', '#33703e'], .35), B = ramp(['#4a4e52', '#6e7276', '#9a9ea2'], .3), R = mulberry(seed);
  for (let y = 17; y < 26; y++) for (let x = 5; x < 15; x++) P.set(x, y, B(.6 - (x - 5) * .03 - (y === 17 ? -.3 : 0), x, y));
  for (let k = 0; k < 60; k++) { const a = R() * Math.PI, r = R() * 9, x = 10 + Math.cos(a) * r * (R() < .5 ? 1 : -1), y = 16 - Math.sin(a) * r * 1.1; P.set(x, y, G(.3 + R() * .6, x | 0, y | 0)); P.set(x + 1, y, G(.4, 0, 0)); }
  P.outline(.35, [4, 8, 4]); return P.done();
}
export function posRonda(scene, x, z, ry = 0) {   // small raised wooden hut, open front, kentongan hanging
  const g = new THREE.Group(), wood = mOnce('wood', () => mat(concrete(48, 48, { seed: 21, cols: ['#1e140c', '#3a2614', '#5a3c1e', '#76532c'], tile: 6 })));
  const floor = box(2.2, .12, 1.8, wood); floor.position.y = .5; g.add(floor);
  for (const [px, pz] of [[-1, -.8], [1, -.8], [-1, .8], [1, .8]]) { const p = box(.1, 2.3, .1, wood); p.position.set(px, 0, pz); g.add(p); }
  const back = box(2.2, 1.6, .06, wood); back.position.set(0, .6, -.85); g.add(back);
  const roof = mesh(new THREE.BoxGeometry(2.7, .1, 2.4), mOnce('genteng', () => mat(genteng(96, 96, { seed: 6 })))); roof.position.set(0, 2.35, 0); roof.rotation.x = .18; g.add(roof);
  const ken = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .7, 8).translate(0, -.35, 0), new THREE.MeshStandardMaterial({ color: '#7a5a2a', roughness: .8 })); ken.position.set(.95, 2.1, .85); g.add(ken);
  g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g;
}
export function wallBulb(scene, x, y, z) {   // a bare bulb on a wall bracket: warm, weak
  const b = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd890').multiplyScalar(2.5) })); b.position.set(x, y, z); scene.add(b);
  const g1 = glow('#ffc060', 1.2, 1.1); g1.position.set(x, y, z); scene.add(g1); return new THREE.Vector3(x, y, z);
}

// —— Warung kopi (morning): plank stall, tarp roof, jars, a bench ——
export function warung(scene, x, z, ry = 0) {
  const g = new THREE.Group(), wood = mOnce('wood', () => mat(concrete(48, 48, { seed: 21, cols: ['#1e140c', '#3a2614', '#5a3c1e', '#76532c'], tile: 6 })));
  const counter = box(3.2, 1.0, .8, wood); g.add(counter);
  const back = box(3.4, 2.4, .1, wood); back.position.z = -1.3; g.add(back);
  for (const [px, pz] of [[-1.7, .5], [1.7, .5], [-1.7, -1.3], [1.7, -1.3]]) { const p = box(.08, 2.6, .08, wood); p.position.set(px, 0, pz); g.add(p); }
  // tarp: blue-orange banner sheet
  const T = new PX(64, 32); const tr = ramp(['#1a3a6a', '#2a5a9a', '#3a74b8'], .35); T.fill((x, y) => tr(.5 + (y % 8 < 1 ? -.3 : 0) + (fbm(x * .1, y * .1, 4) - .5) * .4, x, y));
  const tarp = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), new THREE.MeshStandardMaterial({ map: texOf(T.done()), side: THREE.DoubleSide, roughness: .8 })); tarp.rotation.x = -Math.PI / 2 + .25; tarp.position.set(0, 2.55, -.3); tarp.castShadow = true; g.add(tarp);
  // jars on the counter, a hanging row of coffee sachets
  const jarM = new THREE.MeshStandardMaterial({ color: '#c8d8d0', roughness: .15, transparent: true, opacity: .7 });
  for (let i = 0; i < 5; i++) { const j = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .3, 8).translate(0, .15, 0), jarM); j.position.set(-1.2 + i * .45, 1.0, .1); g.add(j); }
  const S = new PX(64, 10); const sp = [[200, 40, 30], [40, 40, 40], [220, 180, 40], [60, 120, 60]]; S.fill((x, y) => (x % 4 === 3) ? null : y < 1 ? [30, 30, 30] : sp[(x >> 2) % 4]);
  const sachets = billboard(texOf(S.done()), 2.8, .45, { shadow: false }); sachets.position.set(0, 1.6, .38); g.add(sachets);
  const bench = box(2.6, .45, .35, wood); bench.position.set(0, 0, 1.4); g.add(bench);
  g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g;
}
