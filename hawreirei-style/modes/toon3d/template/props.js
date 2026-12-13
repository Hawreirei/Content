// Set dressing for Toon 3D dioramas: rooms are built from simple shapes (boxes, cylinders, balls)
// with painted canvas textures. Every prop's origin sits on the floor at its centre, facing +z.
// Seeds keep the random variation (book heights, plank tones) identical on every frame.
import { THREE, PAL, toon, box, cyl, ball, mesh, face, textTexture, mulberry32 } from './engine.js';

const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
function canvasTex(w, h, draw, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.repeat.set(...rep); tx.anisotropy = 8; return tx;
}
const basic = color => new THREE.MeshBasicMaterial({ color });   // light sources: unlit, always bright

// ---------- surfaces ----------
// one tile = 1 × 0.72 units: 4 bricks across, 8 courses
export function brickTex(rep, { base = '#7A4636', mortar = '#3A2C26', seed = 3 } = {}) {
  return canvasTex(512, 512, (g, w, h) => {
    const rnd = mulberry32(seed), rows = 8, cols = 4, bh = h / rows, bw = w / cols;
    g.fillStyle = mortar; g.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) for (let c = -1; c < cols + 1; c++) {
      const x = c * bw + (r % 2) * bw / 2, y = r * bh;
      g.fillStyle = shade(base, 0.72 + rnd() * 0.45); g.fillRect(x + 4, y + 4, bw - 8, bh - 8);
      g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(x + 4, y + bh - 13, bw - 8, 9);
      g.fillStyle = 'rgba(255,230,200,0.08)'; g.fillRect(x + 4, y + 4, bw - 8, 6);
      for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '30,15,10' : '255,220,190'},0.08)`; g.fillRect(x + 4 + rnd() * (bw - 12), y + 4 + rnd() * (bh - 12), 3 + rnd() * 8, 2 + rnd() * 4); }
    }
  }, rep);
}
// floor boards running toward the camera; one tile = 1 × 1 unit, 6 boards
export function plankTex(rep, { base = '#6E4B32', seed = 4 } = {}) {
  return canvasTex(512, 512, (g, w, h) => {
    const rnd = mulberry32(seed), n = 6, pw = w / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = shade(base, 0.78 + rnd() * 0.4); g.fillRect(i * pw, 0, pw, h);
      for (let k = 0; k < 14; k++) {
        g.strokeStyle = `rgba(30,18,10,${0.08 + rnd() * 0.1})`; g.lineWidth = 1 + rnd() * 2; g.beginPath();
        const x0 = i * pw + rnd() * pw; g.moveTo(x0, 0); g.bezierCurveTo(x0 + (rnd() - .5) * 18, h * .33, x0 + (rnd() - .5) * 18, h * .66, x0, h); g.stroke();
      }
      g.fillStyle = 'rgba(20,12,8,0.55)'; g.fillRect(i * pw, 0, 4, h);
      const j = rnd() * h; g.fillRect(i * pw, j, pw, 4);
    }
  }, rep);
}
// crate side: frame of boards + middle slats + nails
const crateTex = canvasTex(256, 256, (g, w, h) => {
  const rnd = mulberry32(11);
  g.fillStyle = '#C7A57C'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 3; i++) { g.fillStyle = shade('#C7A57C', 0.85 + rnd() * 0.25); g.fillRect(30, 30 + i * 66, w - 60, 62); }
  g.fillStyle = 'rgba(40,25,10,0.55)'; for (let i = 1; i < 3; i++) g.fillRect(30, 28 + i * 66, w - 60, 4);
  g.fillStyle = '#9A7550'; g.fillRect(0, 0, w, 28); g.fillRect(0, h - 28, w, 28); g.fillRect(0, 0, 28, h); g.fillRect(w - 28, 0, 28, h);
  g.strokeStyle = 'rgba(30,18,8,0.6)'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4); g.strokeRect(28, 28, w - 56, h - 56);
  g.fillStyle = '#3A2A1C'; for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
});

export function floor(w, d, tex) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toon('#FFFFFF', { map: tex, surf: 'grain' }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}
export function wall(w, h, { color = '#FFFFFF', map, surf = 'plaster' } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon(color, map ? { map, surf } : { surf }));
  m.position.y = h / 2; m.receiveShadow = true; return m;
}
// panelled lower wall: separate boards (each gets its own ink edge) + a top rail
export function wainscot(w, h = 0.9, { color = '#7A5236', seed = 6 } = {}) {
  const g = new THREE.Group(), rnd = mulberry32(seed), bw = 0.16;
  for (let x = -w / 2 + bw / 2; x < w / 2; x += bw) {
    const b = box(bw - 0.012, h, 0.03, shade(color, 0.86 + rnd() * 0.24), { surf: 'wood' }); b.position.set(x, h / 2, 0.015 + rnd() * 0.006); g.add(b);
  }
  const rail = box(w, 0.06, 0.07, shade(color, 0.8), { surf: 'wood' }); rail.position.set(0, h + 0.02, 0.035); g.add(rail);
  const base = box(w, 0.1, 0.05, shade(color, 0.7), { surf: 'wood' }); base.position.set(0, 0.05, 0.035); g.add(base);
  return g;
}

// ---------- furniture ----------
export function table(w = 2.4, d = 0.75, h = 0.78, color = '#7B5135') {
  const g = new THREE.Group();
  const top = box(w, 0.06, d, color, { surf: 'wood' }); top.position.y = h - 0.03; g.add(top);
  const apron = box(w - 0.12, 0.12, d - 0.1, shade(color, 0.8), { surf: 'wood' }); apron.position.y = h - 0.12; g.add(apron);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = box(0.07, h - 0.06, 0.07, shade(color, 0.85), { surf: 'wood' }); leg.position.set(sx * (w / 2 - 0.08), (h - 0.06) / 2, sz * (d / 2 - 0.08)); g.add(leg);
  }
  g.userData.top = h; return g;
}
const BOOK = ['#8C2F2A', '#2D5F8A', '#C9A14A', '#3E6B48', '#6B3F5E', '#D9CDB0', '#B5652F'];
export function books(n, { seed = 1, maxH = 0.24, lean = true } = {}) {
  const g = new THREE.Group(), rnd = mulberry32(seed); let x = 0;
  for (let i = 0; i < n; i++) {
    const t = 0.035 + rnd() * 0.03, hh = maxH * (0.65 + rnd() * 0.35), b = box(t, hh, 0.16, BOOK[(rnd() * BOOK.length) | 0], { surf: 'grain' });
    b.position.set(x + t / 2, hh / 2, 0); if (lean && i === n - 1) { b.rotation.z = -0.35; b.position.x += 0.04; }
    g.add(b); x += t + 0.004;
  }
  g.children.forEach(b => (b.position.x -= x / 2)); return g;
}
export function bookStack(n, seed = 2) {
  const g = new THREE.Group(), rnd = mulberry32(seed); let y = 0;
  for (let i = 0; i < n; i++) { const hh = 0.035 + rnd() * 0.02, b = box(0.22 - rnd() * 0.05, hh, 0.16 - rnd() * 0.03, BOOK[(rnd() * BOOK.length) | 0]); b.position.y = y + hh / 2; b.rotation.y = (rnd() - .5) * 0.4; g.add(b); y += hh; }
  return g;
}
// wall shelf unit: side boards, `levels` shelves, filled with books (and a gap or two)
export function shelf(w = 0.8, h = 1.3, levels = 3, seed = 5, color = '#6A4630') {
  const g = new THREE.Group(), rnd = mulberry32(seed), d = 0.22;
  for (const sx of [-1, 1]) { const s = box(0.04, h, d, color, { surf: 'wood' }); s.position.set(sx * (w / 2 - 0.02), h / 2, 0); g.add(s); }
  const back = box(w, h, 0.02, shade(color, 0.6), { surf: 'wood' }); back.position.set(0, h / 2, -d / 2); g.add(back);
  for (let i = 0; i <= levels; i++) {
    const y = i * (h - 0.04) / levels + 0.02, s = box(w, 0.035, d, color, { surf: 'wood' }); s.position.set(0, y, 0); g.add(s);
    if (i < levels) {
      const row = books(5 + ((rnd() * 4) | 0), { seed: seed * 10 + i, maxH: Math.min(0.26, (h - 0.04) / levels - 0.05) });
      row.position.set((rnd() - .5) * 0.2, y + 0.018, 0.01); g.add(row);
    }
  }
  return g;
}
// chalkboard in a wooden frame; faces: one per text state (toggle .visible), origin at the wall, centre height y
export function chalkboard(texts, { w = 1.2, h = 0.8, y = 1.95 } = {}) {
  const g = new THREE.Group(), fw = 0.06;
  const slab = box(w, h, 0.03, PAL.slate, { surf: '' }); slab.position.set(0, y, 0.015); g.add(slab);
  for (const [px, py, sw, sh] of [[0, h / 2, w + fw * 2, fw], [0, -h / 2, w + fw * 2, fw], [-w / 2, 0, fw, h], [w / 2, 0, fw, h]]) {
    const f = box(sw, sh, 0.05, PAL.wood, { surf: 'wood' }); f.position.set(px, y + py, 0.025); g.add(f);
  }
  const ledge = box(w * 0.9, 0.03, 0.08, PAL.wood, { surf: 'wood' }); ledge.position.set(0, y - h / 2 - 0.04, 0.05); g.add(ledge);
  const stub = box(0.06, 0.018, 0.018, PAL.chalk, { surf: '' }); stub.position.set(w * 0.3, y - h / 2 - 0.016, 0.06); g.add(stub);
  const faces = texts.map((segs, i) => {
    const f = face(textTexture(segs, { w: 768, h: Math.round(768 * h / w), bg: PAL.slate, border: null, chalk: true, size: 230, seed: 9 + i }), w, h);
    f.position.set(0, y, 0.032); f.visible = i === 0; g.add(f); return f;
  });
  g.userData.faces = faces; return g;
}
// chalk lettering straight on a wall (transparent texture)
export function chalkText(segs, { w = 0.6, h = 0.22, texW = 512, size, seed = 2 } = {}) {
  const tx = textTexture(segs, { w: texW, h: Math.round(texW * h / w), bg: null, border: null, chalk: true, size: size ?? Math.round(texW * h / w * 0.8), seed });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon('#FFFFFF', { map: tx, transparent: true, alphaTest: 0.05, depthWrite: false, surf: '' }));
  m.receiveShadow = true; return m;
}
// window: frame + bright panes (the day outside) + sill; origin at the wall, centre height y
export function windowFrame({ w = 0.8, h = 1.0, y = 1.75, sky = '#CFE3EC' } = {}) {
  const g = new THREE.Group();
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic(sky)); pane.position.set(0, y, 0.01); g.add(pane);
  const fw = 0.06;
  for (const [px, py, sw, sh] of [[0, h / 2, w + fw * 2, fw], [0, -h / 2, w + fw * 2, fw], [-w / 2, 0, fw, h], [w / 2, 0, fw, h], [0, 0, 0.035, h], [0, 0, w, 0.035]]) {
    const f = box(sw, sh, 0.06, '#E8DEC8', { surf: 'wood' }); f.position.set(px, y + py, 0.03); g.add(f);
  }
  const sill = box(w + 0.2, 0.04, 0.14, '#E8DEC8', { surf: 'wood' }); sill.position.set(0, y - h / 2 - 0.04, 0.07); g.add(sill);
  return g;
}
// hanging lamp: cord from y top to the shade at y; returns the group and a warm point light
export function lamp({ y = 2.55, top = 4, color = '#2F4A3A', light = ['#FFD9A0', 2.2, 4.5] } = {}) {
  const g = new THREE.Group();
  const cord = cyl(0.006, 0.006, top - y, '#1E1A17', { shadow: false, surf: '' }, 6); cord.position.y = y + (top - y) / 2; g.add(cord);
  const shadeM = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.24, 0.2, 28, 1, true), toon(color, { side: THREE.DoubleSide }));
  shadeM.position.y = y; shadeM.castShadow = true; g.add(shadeM);
  const cap = cyl(0.075, 0.075, 0.04, color, {}, 16); cap.position.y = y + 0.11; g.add(cap);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 10), basic('#FFEBC0')); bulb.position.y = y - 0.06; g.add(bulb);
  const pl = new THREE.PointLight(light[0], light[1], light[2], 1.6); pl.position.y = y - 0.12; g.add(pl);
  return g;
}
export function bulb({ y = 2.5, top = 3.4, light = ['#FFC27A', 2.6, 5] } = {}) {
  const g = new THREE.Group();
  const cord = cyl(0.006, 0.006, top - y, '#1E1A17', { shadow: false, surf: '' }, 6); cord.position.y = y + (top - y) / 2; g.add(cord);
  const sock = cyl(0.025, 0.025, 0.06, '#2A2522', {}, 10); sock.position.y = y + 0.03; g.add(sock);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 10), basic('#FFE3A8')); b.position.y = y - 0.04; g.add(b);
  const pl = new THREE.PointLight(light[0], light[1], light[2], 1.6); pl.position.y = y - 0.1; g.add(pl);
  return g;
}
export function plant({ seed = 3, h = 1.1 } = {}) {
  const g = new THREE.Group(), rnd = mulberry32(seed);
  const pot = cyl(0.17, 0.13, 0.32, '#A0573A', {}, 20); pot.position.y = 0.16; g.add(pot);
  const rim = cyl(0.185, 0.185, 0.05, '#8E4A30', {}, 20); rim.position.y = 0.31; g.add(rim);
  const soil = cyl(0.16, 0.16, 0.02, '#3A2A1E', {}, 16); soil.position.y = 0.32; g.add(soil);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + rnd(), up = 0.35 + rnd() * 0.8, len = h * (0.35 + rnd() * 0.3);
    const stem = new THREE.Group(); stem.position.y = 0.32; stem.rotation.set(Math.cos(a) * up, 0, Math.sin(a) * up); g.add(stem);
    const leaf = ball(0.09, rnd() < 0.5 ? '#4F8A4C' : '#3C6E40', {}, 14); leaf.scale.set(0.55, len / 0.18, 0.25); leaf.position.y = len / 2; stem.add(leaf);
  }
  return g;
}
export function mug(color = '#E8DEC8') {
  const g = new THREE.Group();
  const b = cyl(0.045, 0.04, 0.1, color, {}, 18); b.position.y = 0.05; g.add(b);
  const hnd = mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 14), color); hnd.position.set(0.05, 0.055, 0); g.add(hnd);
  return g;
}
export function crate(size = 0.2, tint = '#FFFFFF') {
  const m = mesh(new THREE.BoxGeometry(size, size, size), tint, { mat: toon(tint, { map: crateTex, surf: 'wood' }) });
  return m;
}
export function sack({ seed = 1, s = 1 } = {}) {
  const g = new THREE.Group(), rnd = mulberry32(seed);
  const b = ball(0.2, shade('#C9B48A', 0.9 + rnd() * 0.2), { surf: 'plaster' }, 20); b.scale.set(1.05 * s, 1.25 * s, 0.85 * s); b.position.y = 0.23 * s; g.add(b);
  const neck = cyl(0.05 * s, 0.08 * s, 0.12 * s, '#B49E74', { surf: 'plaster' }, 12); neck.position.y = 0.5 * s; g.add(neck);
  const tie = mesh(new THREE.TorusGeometry(0.055 * s, 0.012 * s, 6, 14), '#6A4A2A'); tie.rotation.x = Math.PI / 2; tie.position.y = 0.47 * s; g.add(tie);
  g.rotation.z = (rnd() - .5) * 0.15; return g;
}
export function barrel(h = 0.7) {
  const g = new THREE.Group();
  const b = mesh(new THREE.CylinderGeometry(0.24, 0.24, h, 24), '#8A5A34', { surf: 'wood' }); b.position.y = h / 2; g.add(b);
  const mid = mesh(new THREE.CylinderGeometry(0.265, 0.265, h * 0.5, 24), '#93613A', { surf: 'wood' }); mid.position.y = h / 2; g.add(mid);
  for (const y of [0.1, h - 0.1]) { const r = cyl(0.255, 0.255, 0.035, '#3E3530', {}, 24); r.position.y = y; g.add(r); }
  return g;
}
export function beam(w, color = '#4E3524') { return box(w, 0.16, 0.18, color, { surf: 'wood' }); }
