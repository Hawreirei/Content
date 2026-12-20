// Mode "blok": blocky story-animation look (bright plastic world, block characters with 2D decal faces,
// labels floating over heads). Built on the Toon 3D engine (engine.js): same timeline, camera and render pipeline.
// The host Hawreirei as a block figure: black beskap with gold piping and buttons, songket sarong, square glasses, side-part hair.
import { THREE, PAL, toon, MOODS, mulberry32, lerp, ease, ramp, spring, track } from './engine.js';

// ---------- look ----------
MOODS.day = { bg: '#8FCDF4', fog: ['#BFE3F8', 22, 70], hemi: ['#EAF4FF', '#7E9C5A', 1.05], key: ['#FFF3DE', 2.5, [4, 8, 6]], fill: ['#B5CFFF', 0.55, [-5, 3, -2]],
  rim: ['#FFF6E0', 0.9], grade: { exposure: 1.1, contrast: 1.12, sat: 1.18, vib: 0.45, bloom: 0.3, shadow: [0.9, 0.96, 1.1], high: [1.05, 1.0, 0.94] } };
MOODS.room = { bg: '#F3E6CF', fog: ['#F3E6CF', 14, 40], hemi: ['#FFF7EA', '#8F7D66', 1.0], key: ['#FFF0D8', 2.3, [3, 7, 5]], fill: ['#BFD3F5', 0.6, [-5, 3, -1]],
  rim: ['#FFE8C8', 0.75], grade: { exposure: 1.08, contrast: 1.1, sat: 1.1, vib: 0.32, bloom: 0.3, shadow: [0.9, 0.95, 1.08], high: [1.06, 1.0, 0.93] } };
MOODS.shop = { bg: '#F6E1C2', fog: ['#F6E1C2', 14, 40], hemi: ['#FFF2DE', '#8F7258', 1.0], key: ['#FFE9C8', 2.4, [3, 7, 5]], fill: ['#C2D2F2', 0.55, [-5, 3, -1]],
  rim: ['#FFE6C2', 0.75], grade: { exposure: 1.08, contrast: 1.1, sat: 1.12, vib: 0.32, bloom: 0.3, shadow: [0.9, 0.95, 1.08], high: [1.06, 1.0, 0.93] } };

// clean plastic: no ink boil, thin soft outline, no film grain, light vignette
export function blokLook(world) {
  const u = world.comp.uniforms;
  u.ink.value.set('#26303C'); u.inkA.value = 0.42; u.boilOn.value = 0; u.lineW.value = 1.5; u.wob.value = 0;
  u.grain.value = 0; u.vig.value = 0.16; u.aoAmt.value = 0.35; u.aoR.value = 26;
}
export const plastic = (c, o = {}) => toon(c, { surf: '', sheen: 0.06, ...o });

// sky gradient (set as scene.background on outdoor shots)
export function skyTexture() {
  const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#4FA9EE'); gr.addColorStop(0.6, '#9ED5F7'); gr.addColorStop(1, '#D9F0FB');
  g.fillStyle = gr; g.fillRect(0, 0, 8, 256);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}

// ---------- geometry ----------
const geoCache = new Map();
// a box with rounded edges (bevelled "part"); keeps BoxGeometry face groups: +x, -x, +y, -y, +z, -z
export function roundedBoxGeo(w, h, d, r = 0.03, seg = 3) {
  const key = [w, h, d, r, seg].join();
  if (geoCache.has(key)) return geoCache.get(key);
  const g = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2), p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(THREE.MathUtils.clamp(v.x, -hx, hx), THREE.MathUtils.clamp(v.y, -hy, hy), THREE.MathUtils.clamp(v.z, -hz, hz));
    const n = v.clone().sub(c); if (n.lengthSq() > 1e-12) { n.normalize().multiplyScalar(r); v.copy(c).add(n); }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); geoCache.set(key, g); return g;
}
export function part(w, h, d, mat, { r = 0.025, shadow = true } = {}) {
  const m = new THREE.Mesh(roundedBoxGeo(w, h, d, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), typeof mat === 'string' ? plastic(mat) : mat);
  m.castShadow = shadow; m.receiveShadow = true; return m;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}

// ---------- faces (2D decals that change on the word) ----------
// exprs: neutral, smile, flat, worried, surprise, squint, skeptic, sad; blink closes the eyes
const faceCache = new Map();
function faceTex(style, expr, blink) {
  const key = style + expr + blink; if (faceCache.has(key)) return faceCache.get(key);
  const tx = canvasTex(256, 232, (g, w, h) => {
    const ink = '#1C1714', glasses = style === 'host', cx = w / 2, ey = 112;
    g.lineCap = 'round'; g.lineJoin = 'round';
    const eye = sx => {
      const x = cx + sx * 50;
      if (blink || expr === 'squint') { g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 15, ey + 2); g.lineTo(x + 15, ey + 2); g.stroke(); return; }
      const big = expr === 'surprise' ? 1.3 : 1;
      if (glasses) { g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(x, ey, 16 * big, 19 * big, 0, 0, 7); g.fill();
        g.fillStyle = '#5A3A24'; g.beginPath(); g.ellipse(x + sx * -1, ey + 2, 11 * big, 13 * big, 0, 0, 7); g.fill(); }
      g.fillStyle = ink; g.beginPath(); g.ellipse(x + (glasses ? sx * -1 : 0), ey + (glasses ? 3 : 0), (glasses ? 6.5 : 10) * big, (glasses ? 8 : 15) * big, 0, 0, 7); g.fill();
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x + (glasses ? 3 : 4), ey - (glasses ? 4 : 6), glasses ? 3.5 : 4.5, 0, 7); g.fill();
    };
    eye(-1); eye(1);
    if (glasses) {   // square frames with round corners + bridge
      g.strokeStyle = '#2E2723'; g.lineWidth = 8;
      for (const sx of [-1, 1]) { const x = cx + sx * 50; g.beginPath(); g.roundRect(x - 33, ey - 28, 66, 54, 14); g.stroke(); }
      g.beginPath(); g.moveTo(cx - 17, ey - 6); g.quadraticCurveTo(cx, ey - 13, cx + 17, ey - 6); g.stroke();
    }
    // brows
    g.strokeStyle = ink; g.lineWidth = 10;
    const by = ey - (glasses ? 46 : 36);
    const brow = (sx, inner, outer) => { const x = cx + sx * 50; g.beginPath(); g.moveTo(x - sx * 20, by + inner); g.lineTo(x + sx * 20, by + outer); g.stroke(); };
    const B = { neutral: [0, 0], smile: [-2, -2], flat: [2, 2], worried: [-10, 6], surprise: [-10, -10], squint: [6, -2], skeptic: [0, 0], sad: [-8, 6] }[expr] || [0, 0];
    brow(-1, B[0], B[1]); brow(1, expr === 'skeptic' ? -14 : B[0], expr === 'skeptic' ? -14 : B[1]);
    // mouth
    const my = 178; g.strokeStyle = '#3A1E18'; g.lineWidth = 9; g.fillStyle = '#5E2A22';
    g.beginPath();
    if (expr === 'smile') { g.moveTo(cx - 36, my - 10); g.quadraticCurveTo(cx, my + 34, cx + 36, my - 10); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF'; g.fillRect(cx - 24, my - 9, 48, 9); }
    else if (expr === 'surprise') { g.ellipse(cx, my + 2, 14, 18, 0, 0, 7); g.fill(); g.stroke(); }
    else if (expr === 'flat' || expr === 'skeptic') { g.moveTo(cx - 24, my); g.lineTo(cx + 24, my); g.stroke(); }
    else if (expr === 'worried') { g.moveTo(cx - 26, my + 4); g.quadraticCurveTo(cx - 13, my - 8, cx, my + 2); g.quadraticCurveTo(cx + 13, my + 10, cx + 26, my - 2); g.stroke(); }
    else if (expr === 'sad') { g.moveTo(cx - 26, my + 8); g.quadraticCurveTo(cx, my - 14, cx + 26, my + 8); g.stroke(); }
    else if (expr === 'squint') { g.moveTo(cx - 18, my); g.quadraticCurveTo(cx, my + 8, cx + 18, my); g.stroke(); }
    else { g.moveTo(cx - 28, my - 6); g.quadraticCurveTo(cx, my + 16, cx + 28, my - 6); g.stroke(); }
  });
  faceCache.set(key, tx); return tx;
}

// ---------- clothes ----------
function songketTex() {
  return canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#6A6870'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#D8A93A'; g.lineWidth = 3;
    for (let x = 0; x < w; x += 32) for (let y = 24; y < h; y += 40) { g.beginPath(); g.moveTo(x + 16, y - 12); g.lineTo(x + 28, y); g.lineTo(x + 16, y + 12); g.lineTo(x + 4, y); g.closePath(); g.stroke(); }
    g.fillStyle = '#3A3940'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10);
    g.fillStyle = '#D8A93A'; g.fillRect(0, 10, w, 3); g.fillRect(0, h - 13, w, 3);
  });
}
function beskapFrontTex() {
  return canvasTex(256, 272, (g, w, h) => {
    g.fillStyle = '#1F1E24'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#D8A93A'; g.fillRect(0, 0, w, 7);                                 // shoulder piping
    g.fillStyle = '#2C2B33'; g.beginPath(); g.moveTo(92, 0); g.lineTo(128, 40); g.lineTo(164, 0); g.fill();   // standing collar opening
    g.strokeStyle = '#D8A93A'; g.lineWidth = 5; g.beginPath(); g.moveTo(92, 2); g.lineTo(128, 40); g.lineTo(164, 2); g.stroke();
    g.strokeStyle = '#3A3942'; g.lineWidth = 4; g.beginPath(); g.moveTo(112, 30); g.lineTo(104, h); g.stroke();  // front edge
    g.fillStyle = '#D8A93A';
    for (const y of [70, 118, 166, 214]) { g.beginPath(); g.arc(96, y, 8, 0, 7); g.fill(); }
    g.beginPath(); g.arc(178, 96, 13, 0, 7); g.fill();                              // brooch
    g.fillRect(168, 108, 4, 34); g.fillRect(184, 108, 4, 34);                       // two short chains
    g.strokeStyle = '#3A3942'; g.lineWidth = 3;                                     // cloth folds
    for (const [x0, y0, x1, y1] of [[30, 200, 60, 250], [226, 200, 200, 252], [140, 230, 150, 268]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  });
}
const shirtCache = new Map();
function shirtFront(base) {     // collar, placket, buttons, pocket and hem stitching on any plain shirt
  if (shirtCache.has(base)) return shirtCache.get(base);
  const tx = canvasTex(128, 136, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const sh = 'rgba(0,0,0,.16)', hi = 'rgba(255,255,255,.16)';
    for (let y = 0; y < h; y += 4) { g.fillStyle = y % 8 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.025)'; g.fillRect(0, y, w, 2); }   // weave
    g.fillStyle = sh; g.beginPath(); g.moveTo(42, 0); g.lineTo(64, 22); g.lineTo(86, 0); g.fill();                 // neck opening
    g.fillStyle = hi; g.beginPath(); g.moveTo(38, 0); g.lineTo(56, 20); g.lineTo(62, 14); g.lineTo(50, 0); g.fill();
    g.beginPath(); g.moveTo(90, 0); g.lineTo(72, 20); g.lineTo(66, 14); g.lineTo(78, 0); g.fill();                 // collar points
    g.fillStyle = sh; g.fillRect(62, 22, 4, h - 30);                                                               // placket
    g.fillStyle = 'rgba(255,255,255,.55)'; for (const y of [36, 62, 88, 114]) { g.beginPath(); g.arc(64, y, 3.2, 0, 7); g.fill(); }
    g.strokeStyle = sh; g.lineWidth = 2; g.strokeRect(84, 40, 24, 22); g.fillStyle = sh; g.fillRect(84, 40, 24, 4); // pocket
    g.setLineDash([4, 4]); g.beginPath(); g.moveTo(0, h - 6); g.lineTo(w, h - 6); g.stroke(); g.setLineDash([]);   // hem stitch
  });
  shirtCache.set(base, tx); return tx;
}
function shirtTex(base, o = {}) {
  return canvasTex(128, 136, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    if (o.stripe) { g.fillStyle = o.stripe; for (let y = 18; y < h; y += 34) g.fillRect(0, y, w, 12); }
    if (o.apron) { g.fillStyle = o.apron; g.fillRect(24, 20, 80, h); g.strokeStyle = o.apron; g.lineWidth = 6; g.beginPath(); g.moveTo(30, 20); g.lineTo(20, 0); g.moveTo(98, 20); g.lineTo(108, 0); g.stroke(); }
    if (o.logo) { g.fillStyle = o.logo; g.beginPath(); g.arc(64, 60, 20, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(46, 0); g.lineTo(64, 18); g.lineTo(82, 0); g.fill();   // collar
  });
}

// ---------- block figure ----------
// dims (height ≈ 1.86 with hair): legs 0.68, torso 0.66, head 0.42
const LEG_H = 0.68, TOR_H = 0.66, TOR_W = 0.62, TOR_D = 0.32, ARM_W = 0.29, HEAD_W = 0.46, HEAD_H = 0.42;
// o: { host, skin, shirt, shirtTex, pants, shoes, hair: 'host'|'short'|'long'|'kerudung'|'bald'|'spiky', hairColor, hat: 'chef'|'cap', capColor, sleeve, scale, faceStyle }
export function blockFigure(o = {}) {
  const host = !!o.host;
  const c = { skin: '#E2B596', shirt: '#3D7DD8', pants: '#2C3E66', shoes: '#26221F', hairColor: '#1C1A1A', hair: 'short', ...o };
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const skin = plastic(c.skin);
  // legs on hip pivots
  const legs = {};
  for (const [side, sx] of [['L', 1], ['R', -1]]) {
    const hip = new THREE.Group(); hip.position.set(sx * 0.155, LEG_H, 0); body.add(hip);
    const leg = part(0.3, LEG_H - 0.08, 0.31, host ? '#232022' : c.pants); leg.position.y = -(LEG_H - 0.08) / 2; hip.add(leg);
    const shoe = part(0.31, 0.1, 0.34, c.shoes); shoe.position.set(0, -LEG_H + 0.05, 0.015); hip.add(shoe);
    if (!host) { const sole = part(0.315, 0.03, 0.35, '#E9E4DA', { r: 0.008, shadow: false }); sole.position.set(0, -LEG_H + 0.014, 0.015); hip.add(sole); }
    if (host) { const sole = part(0.315, 0.025, 0.345, PAL.gold, { r: 0.008 }); sole.position.set(0, -LEG_H + 0.012, 0.015); hip.add(sole); }
    legs[side] = hip;
  }
  // torso
  const front = host ? plastic('#FFFFFF', { map: beskapFrontTex() }) : plastic('#FFFFFF', { map: c.shirtTex || shirtFront(c.shirt) });
  const sideM = plastic(host ? '#1F1E24' : c.shirt);
  const torso = new THREE.Mesh(roundedBoxGeo(TOR_W, TOR_H, TOR_D, 0.035), [sideM, sideM, sideM, sideM, front, sideM]);
  torso.castShadow = torso.receiveShadow = true; torso.position.y = LEG_H + TOR_H / 2; body.add(torso);
  if (host) {
    const sar = new THREE.Mesh(roundedBoxGeo(TOR_W + 0.04, 0.3, TOR_D + 0.05, 0.03), plastic('#FFFFFF', { map: songketTex() }));
    sar.castShadow = sar.receiveShadow = true; sar.position.y = LEG_H - 0.02; body.add(sar);
    const collar = part(0.24, 0.05, 0.2, '#1F1E24', { r: 0.015 }); collar.position.set(0, LEG_H + TOR_H + 0.02, 0); body.add(collar);
  }
  if (!host) {   // belt with a small buckle where shirt meets trousers
    const belt = part(TOR_W + 0.012, 0.055, TOR_D + 0.012, '#2A2420', { r: 0.01, shadow: false }); belt.position.y = LEG_H + 0.03; body.add(belt);
    const bk = part(0.07, 0.045, 0.02, '#D8B45A', { r: 0.006, shadow: false }); bk.position.set(0, LEG_H + 0.03, TOR_D / 2 + 0.008); body.add(bk);
  }
  // arms (no elbows: the block look) on shoulder pivots; hand group carries props
  const arms = {};
  for (const [side, sx] of [['L', 1], ['R', -1]]) {
    const S = new THREE.Group(); S.position.set(sx * (TOR_W / 2 + ARM_W / 2 + 0.005), LEG_H + TOR_H - 0.12, 0); body.add(S);
    const sleeveH = host || c.sleeve !== false ? 0.48 : 0.2;
    const sl = part(ARM_W, sleeveH, 0.3, host ? '#1F1E24' : c.shirt); sl.position.y = 0.12 - sleeveH / 2; S.add(sl);
    if (host) { const cuff = part(ARM_W + 0.01, 0.04, 0.31, PAL.gold, { r: 0.01 }); cuff.position.y = 0.12 - sleeveH - 0.01; S.add(cuff); }
    const armH = TOR_H - sleeveH;
    const hand = part(ARM_W - 0.01, armH, 0.29, skin); hand.position.y = 0.12 - sleeveH - armH / 2; S.add(hand);
    if (host) { // piping at the shoulder top
      const pip = part(ARM_W + 0.005, 0.02, 0.305, PAL.gold, { r: 0.006 }); pip.position.y = 0.12 - 0.01; S.add(pip);
    }
    const H = new THREE.Group(); H.position.y = 0.12 - TOR_H + 0.04; S.add(H);
    arms[side] = { S, hand: H, sx };
  }
  // head on the neck pivot
  const N = new THREE.Group(); N.position.y = LEG_H + TOR_H; body.add(N);
  const head = part(HEAD_W, HEAD_H, HEAD_W * 0.92, skin, { r: 0.11 }); head.position.y = HEAD_H / 2 + 0.03; N.add(head);
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTex(host ? 'host' : 'npc', 'neutral', false), transparent: true, depthWrite: false });
  const fm = new THREE.Mesh(new THREE.PlaneGeometry(HEAD_W * 0.84, HEAD_W * 0.84 * 232 / 256), faceMat);
  fm.position.set(0, HEAD_H / 2 + 0.02, HEAD_W * 0.46 + 0.003); fm.renderOrder = 2; N.add(fm);
  // hair / hats
  const hc = c.hairColor, top = HEAD_H + 0.03;
  const add = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); N.add(m); return m; };
  if (c.hair === 'host') {
    add(part(HEAD_W + 0.04, 0.11, HEAD_W * 0.92 + 0.04, hc, { r: 0.05 }), 0, top + 0.005, -0.005);
    add(part(HEAD_W * 0.62, 0.1, 0.13, hc, { r: 0.045 }), 0.07, top - 0.02, HEAD_W * 0.38, 0.35, 0, -0.16);   // side-part swoop
    add(part(HEAD_W * 0.42, 0.07, 0.1, hc, { r: 0.03 }), -0.13, top - 0.04, HEAD_W * 0.4, 0.3, 0, 0.12);
    for (const sx of [-1, 1]) add(part(0.05, 0.2, HEAD_W * 0.7, hc, { r: 0.02 }), sx * (HEAD_W / 2 + 0.012), top - 0.1, -0.06);
    add(part(HEAD_W + 0.03, 0.25, 0.06, hc, { r: 0.03 }), 0, top - 0.11, -HEAD_W * 0.46);
  } else if (c.hair === 'short' || c.hair === 'spiky') {
    add(part(HEAD_W + 0.035, 0.1, HEAD_W * 0.92 + 0.035, hc, { r: 0.045 }), 0, top, 0);
    add(part(HEAD_W + 0.02, 0.06, 0.1, hc, { r: 0.025 }), 0, top - 0.05, HEAD_W * 0.42);
    if (c.hair === 'spiky') for (const x of [-0.13, 0, 0.13]) add(part(0.1, 0.1, 0.1, hc, { r: 0.02 }), x, top + 0.07, 0.04, 0.4, 0, x * 2);
  } else if (c.hair === 'long') {
    add(part(HEAD_W + 0.04, 0.11, HEAD_W * 0.92 + 0.04, hc, { r: 0.05 }), 0, top, 0);
    add(part(HEAD_W + 0.06, 0.5, 0.12, hc, { r: 0.04 }), 0, top - 0.26, -HEAD_W * 0.42);
    for (const sx of [-1, 1]) add(part(0.07, 0.36, HEAD_W * 0.6, hc, { r: 0.03 }), sx * (HEAD_W / 2 + 0.02), top - 0.2, -0.06);
  } else if (c.hair === 'kerudung') {
    const k = c.hairColor;
    add(part(HEAD_W + 0.07, 0.1, HEAD_W + 0.06, k, { r: 0.05 }), 0, top + 0.01, -0.01);
    for (const sx of [-1, 1]) add(part(0.07, HEAD_H + 0.1, HEAD_W + 0.02, k, { r: 0.03 }), sx * (HEAD_W / 2 + 0.03), HEAD_H / 2 + 0.02, -0.02);
    add(part(HEAD_W + 0.12, HEAD_H + 0.12, 0.08, k, { r: 0.04 }), 0, HEAD_H / 2 + 0.02, -HEAD_W * 0.48);
    const drape = part(TOR_W * 0.82, 0.2, TOR_D + 0.1, k, { r: 0.05 }); drape.position.set(0, -0.02, 0.01); N.add(drape);
  }
  if (c.hat === 'chef') { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.26, 20), plastic('#FAFAF6')); h.position.y = top + 0.14; h.castShadow = true; N.add(h);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 12), plastic('#FAFAF6')); puff.position.y = top + 0.3; puff.scale.y = 0.6; N.add(puff); }
  if (c.hat === 'peci') add(part(HEAD_W * 0.98, 0.17, HEAD_W * 0.9, '#1C1A1A', { r: 0.03 }), 0, top + 0.05, 0);
  if (c.hat === 'cap') { add(part(HEAD_W + 0.04, 0.1, HEAD_W * 0.92 + 0.04, c.capColor || '#D94A3A', { r: 0.04 }), 0, top + 0.01, 0);
    add(part(HEAD_W * 0.8, 0.025, 0.18, c.capColor || '#D94A3A', { r: 0.01 }), 0, top - 0.02, HEAD_W * 0.5); }
  if (o.scale) root.scale.setScalar(o.scale);
  root.userData = { body, arms, legs, neck: N, faceMat, style: host ? 'host' : 'npc', head };
  return root;
}

export function setFace(fig, expr, t = 0, seed = 1) {
  const u = fig.userData, rnd = mulberry32(seed);
  let blink = false;
  for (let bt = 0.6 + rnd() * 1.5; bt < t + 1; bt += 2.0 + rnd() * 2.2) if (Math.abs(t - bt) < 0.06) blink = true;
  const tx = faceTex(u.style, expr, blink && expr !== 'squint');
  if (u.faceMat.map !== tx) { u.faceMat.map = tx; u.faceMat.needsUpdate = true; }
}
// expression track: [{t, e}] → the last key at or before t
export const exprAt = (keys, t) => { let e = keys[0].e; for (const k of keys) if (t >= k.t) e = k.e; return e; };

// arm poses: [forward (−x is up/forward), out]; legs: forward; head [yaw, pitch]
export const BPOSES = {
  idle: { L: [0.02, 0.06], R: [0.02, 0.06], head: [0, 0] },
  hold: { L: [-1.3, -0.12], R: [-1.3, -0.12], head: [0, 0.18] },
  give: { L: [0.02, 0.06], R: [-1.45, -0.05], head: [0, 0.1] },
  takeL: { L: [-1.45, -0.05], R: [0.02, 0.06], head: [0, 0.1] },
  point: { L: [0.02, 0.06], R: [-1.55, 0.1], head: [0, 0] },
  wave: { L: [0.02, 0.06], R: [-2.9, 0.25], head: [0, -0.05] },
  shrug: { L: [-0.35, 0.65], R: [-0.35, 0.65], head: [0, -0.08] },
  cheer: { L: [-2.9, 0.3], R: [-2.9, 0.3], head: [0, -0.1] },
  hip: { L: [0.15, 0.45], R: [0.15, 0.45], head: [0, 0] },
  lens: { L: [0.02, 0.06], R: [-1.75, -0.32], head: [0, 0.1] },
  cut: { L: [-0.9, -0.1], R: [-1.15, -0.05], head: [0, 0.35] },
  calc: { L: [-0.55, -0.12], R: [-1.2, -0.2], head: [0, 0.3] },
  think: { L: [-0.75, -0.35], R: [-2.35, -0.6], head: [0, -0.05] },
};
const smoother = u => u * u * u * (u * (u * 6 - 15) + 10);
function pl(a, b, u) { const o = {}; for (const k of ['L', 'R', 'head']) o[k] = a[k].map((x, i) => lerp(x, b[k][i], u)); return o; }
// keys [{t, pose}]; walk [{t0,t1}]; look [{t, v:[yaw,pitch]}]; nod [{t0,t1}]
export function poseBlock(fig, t, keys, { walk = [], look, nod = [], life = 1, wave = false } = {}) {
  let p = BPOSES[keys[0].pose];
  // pose changes blend over ~0.5 s with an eased start and a soft landing (no snaps)
  for (let i = 1; i < keys.length; i++) if (t >= keys[i].t) p = pl(p, BPOSES[keys[i].pose], smoother(ramp(t, keys[i].t, keys[i].t + 0.5)));
  const { arms, legs, neck, body } = fig.userData;
  const seed = fig.userData.seed ?? (fig.userData.seed = (fig.id * 0.618) % 1 * 6.283);
  const wk = walk.find(w => t >= w.t0 - 0.1 && t < w.t1 + 0.1);
  const ph = wk ? (t - wk.t0) * 2 * Math.PI * 1.7 : 0, amp = wk ? smoother(ramp(t, wk.t0 - 0.1, wk.t0 + 0.25)) * (1 - smoother(ramp(t, wk.t1 - 0.25, wk.t1 + 0.1))) : 0;
  for (const side of ['L', 'R']) {
    const a = arms[side], sg = side === 'L' ? 1 : -1, [fx, out] = p[side];
    const drift = life * (0.03 * Math.sin(t * 1.1 + sg * 1.9 + seed) + 0.012 * Math.sin(t * 2.3 + seed * 2));
    a.S.rotation.set(fx + drift + amp * 0.5 * Math.sin(ph) * sg, 0, a.sx * out + (wave && side === 'R' ? 0.25 * Math.sin(t * 9) : 0));
    legs[side].rotation.x = amp * 0.55 * Math.sin(ph) * -sg;
  }
  let yaw = p.head[0], pitch = p.head[1];
  if (look) { const v = track(look, t); yaw += v[0]; pitch += v[1]; }
  const nd = nod.find(n => t >= n.t0 && t < n.t1); if (nd) pitch += 0.18 * Math.sin((t - nd.t0) * 14) * Math.sin(Math.PI * ramp(t, nd.t0, nd.t1));
  neck.rotation.set(pitch + life * (0.015 * Math.sin(t * 0.9 + seed) + 0.006 * Math.sin(t * 2.1 + seed)), yaw + life * 0.03 * Math.sin(t * 0.6 + seed), -0.6 * amp * 0.04 * Math.sin(ph));
  // walking: a smooth bob (two per stride) and a side-to-side sway; standing: breathing and a slow weight shift
  body.position.y = amp * 0.028 * (1 - Math.cos(2 * ph)) / 2 + life * 0.005 * Math.sin(t * 1.8 + seed);
  body.rotation.z = amp * 0.035 * Math.sin(ph) + (1 - amp) * life * 0.012 * Math.sin(t * 0.55 + seed);
  body.rotation.x = amp * 0.05;
}

// ---------- labels floating over heads (always face the camera, unlit, not in depth) ----------
// lines: [[{text, color}]] ; bg white rounded panel with an ink border
export function labelTex(lines, { w = 512, h = 256, size, bg = '#FFFFFF', border = '#1F2630' } = {}) {
  return canvasTex(w, h, (g) => {
    const pad = 10;
    g.fillStyle = border; g.beginPath(); g.roundRect(pad, pad, w - 2 * pad, h - 2 * pad, 40); g.fill();
    g.fillStyle = bg; g.beginPath(); g.roundRect(pad + 12, pad + 12, w - 2 * pad - 24, h - 2 * pad - 24, 30); g.fill();
    const n = lines.length; let sz = size ?? Math.round((h - 70) / n * 0.86);
    g.textBaseline = 'middle'; g.lineJoin = 'round';
    lines.forEach((segs, li) => {
      let s = sz; g.font = `400 ${s}px Lilita`;
      let tot = segs.reduce((a, x) => a + g.measureText(x.text).width, 0);
      if (tot > w * 0.84) { s = Math.floor(s * w * 0.84 / tot); g.font = `400 ${s}px Lilita`; tot = segs.reduce((a, x) => a + g.measureText(x.text).width, 0); }
      let x = (w - tot) / 2; const y = h / 2 + (li - (n - 1) / 2) * sz * 1.05 + s * 0.06;
      for (const sg of segs) {
        if (sg.color !== '#1F2630' && sg.color !== PAL.ink) { g.strokeStyle = '#1F2630'; g.lineWidth = s * 0.14; g.strokeText(sg.text, x, y); }
        g.fillStyle = sg.color; g.fillText(sg.text, x, y); x += g.measureText(sg.text).width;
      }
    });
  });
}
export function label(lines, { w = 0.5, h = 0.25, texW = 512, ...o } = {}) {
  const tx = labelTex(lines, { w: texW, h: Math.round(texW * h / w), ...o });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: false }));
  m.renderOrder = 5; const g = new THREE.Group(); g.add(m); g.userData.mesh = m; return g;
}
// face the camera and pop in (spring scale); tOut sinks it
export function showLabel(lb, cam, t, tIn, tOut = Infinity) {
  lb.quaternion.copy(cam.quaternion);
  let s = spring(t - tIn, 0.5, 14); if (t >= tOut) s *= 1 - ease.in(ramp(t, tOut, tOut + 0.2));
  lb.visible = s > 0.002; lb.scale.setScalar(Math.max(s, 1e-4));
}
