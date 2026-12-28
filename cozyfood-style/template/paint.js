// Painted backdrops (Canvas 2D, gouache-like dabs from dark to light). No ink here: only props in front are inked.
import { canvasTex, rng, lerp, clamp } from './engine.js';
const mix = (a, b, u) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((x, i) => Math.round(lerp(x, B[i], clamp(u))).toString(16).padStart(2, '0')).join(''); };
const pal = (cols, u) => { const x = clamp(u) * (cols.length - 1), i = Math.min(cols.length - 2, Math.floor(x)); return mix(cols[i], cols[i + 1], x - i); };
function leaf(g, x, y, l, w, a, c) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .45, -w, l, 0); g.quadraticCurveTo(l * .45, w, 0, 0); g.fill(); g.restore(); }
function blob(g, x, y, rx, ry, c, r, wob = .18) { g.fillStyle = c; g.beginPath(); const n = 14, k = [...Array(n)].map(() => 1 + (r() - .5) * 2 * wob); for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, q = k[i % n]; const X = x + Math.cos(a) * rx * q, Y = y + Math.sin(a) * ry * q; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); g.fill(); }
// a leafy mass: light comes from the upper right
export function bush(g, r, x, y, w, h, cols, n, s, { up = false } = {}) {
  blob(g, x, y, w * .92, h * .9, cols[0], r, .12);
  const L = []; for (let i = 0; i < n; i++) { const a = r() * 6.283, q = Math.sqrt(r()); L.push([Math.cos(a) * q, Math.sin(a) * q, r()]); }
  L.sort((p, q) => (p[2] * .7 - p[1] * .35) - (q[2] * .7 - q[1] * .35));
  L.forEach(([u, v, k], i) => { const lit = .5 - v * .42 + u * .2 + (i / n - .5) * .5 + (k - .5) * .28;
    leaf(g, x + u * w, y + v * h, s * (.7 + r() * .7), s * (.22 + r() * .16), up ? -1.57 + u * 1.1 + (r() - .5) * .7 : r() * 6.283, pal(cols, lit)); });
}
function banana(g, r, x, y, s, n, cols) {
  g.fillStyle = '#6E7B3A'; g.beginPath(); g.moveTo(x - s * .05, y); g.lineTo(x - s * .03, y - s * .75); g.lineTo(x + s * .04, y - s * .75); g.lineTo(x + s * .06, y); g.fill();
  for (let i = 0; i < n; i++) { const u = i / (n - 1), a = -Math.PI * (.08 + .84 * u) + (r() - .5) * .2, L = s * (.75 + r() * .35), c0 = pal(cols, .25 + r() * .3), c1 = pal(cols, .7 + r() * .3);
    const dx = Math.cos(a), dy = Math.sin(a), droop = L * .42 * Math.abs(dx); const P = t => [x + dx * L * t, y - s * .72 + dy * L * t + droop * t * t];
    for (const side of [-1, 1]) { g.fillStyle = side < 0 ? c0 : c1; g.beginPath(); const N = 16; for (let k = 0; k <= N; k++) { const p = P(k / N); k ? g.lineTo(...p) : g.moveTo(...p); }
      for (let k = N; k >= 0; k--) { const t = k / N, p = P(t), q = P(t + .01), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, w = s * .13 * Math.pow(Math.sin(Math.PI * Math.min(1, t * .93 + .06)), .7) * (k % 3 === 1 ? .82 : 1); g.lineTo(p[0] - (q[1] - p[1]) / l * w * side, p[1] + (q[0] - p[0]) / l * w * side); } g.closePath(); g.fill(); }
    g.strokeStyle = '#C9D98A'; g.lineWidth = Math.max(1, s * .012); g.beginPath(); for (let k = 0; k <= 16; k++) { const p = P(k / 16); k ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); }
}
function rock(g, r, x, y, w, h) {
  blob(g, x, y, w, h, '#4E5A5C', r, .12); blob(g, x + w * .08, y - h * .14, w * .84, h * .76, '#7F8A86', r, .12); blob(g, x + w * .2, y - h * .34, w * .54, h * .42, '#A9B0A4', r, .15); blob(g, x + w * .28, y - h * .46, w * .28, h * .2, '#C9CCB8', r, .2);
  if (r() < .6) for (let i = 0; i < 26; i++) leaf(g, x + (r() - .6) * w * 1.3, y - h * .45 + r() * h * .3, w * .16, w * .05, r() * 6.3, pal(['#3E5F2C', '#6D8E36', '#9DB14C'], r()));
}
function hut(g, r, x, y, s) { // y = ground
  const P = (a, b) => [x + a * s, y - b * s], poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach((q, i) => { const k = P(...q); i ? g.lineTo(...k) : g.moveTo(...k); }); g.closePath(); g.fill(); };
  for (const a of [-.95, -.2, .5, 1.1]) { g.fillStyle = '#4B3A2A'; const p = P(a, .22); g.fillRect(p[0], p[1], s * .09, s * .24); }
  poly('#5D4A33', [-1.05, .26], [1.3, .26], [1.3, .16], [-1.05, .16]);
  // front wall and side wall in vertical boards
  for (let i = 0; i < 15; i++) { const a = -1 + i * .093, b = a + .088; poly(pal(['#C39A5A', '#E2BF7C', '#F0D596'], r()), [a, .26], [b, .26], [b, 1.12 + (i - 7) * 0], [a, 1.12]); }
  for (let i = 0; i < 9; i++) { const a = .4 + i * .093, b = a + .088; poly(pal(['#7C6340', '#99794A', '#A98856'], r()), [a, .26], [b, .26], [b, 1.12 + .0], [a, 1.12]); }
  poly('#3A2B20', [-.22, .26], [.16, .26], [.16, .94], [-.22, .94]); poly('#584030', [-.02, .26], [.16, .26], [.16, .94], [-.02, .94]);
  poly('#EDE3C4', [-.84, .54], [-.46, .54], [-.46, .92], [-.84, .92]); poly('#4C8696', [-.80, .58], [-.67, .58], [-.67, .88], [-.80, .88]); poly('#6FA9B2', [-.63, .58], [-.50, .58], [-.50, .88], [-.63, .88]);
  poly('rgba(60,38,28,.5)', [-1, 1.12], [1.24, 1.12], [1.24, .98], [-1, 1.0]);
  // thatch
  poly('#6B5138', [-1.28, 1.02], [-.62, 1.82], [.72, 1.86], [1.5, 1.02]);
  for (let row = 0; row < 7; row++) for (let i = 0; i < 46; i++) { const v = row / 7, a = lerp(-1.24, 1.44, i / 45) , top = lerp(1.02, 1.8, v), k = lerp(1, .50, v), cx = .08 + (a - .08) * k, u = r();
    g.strokeStyle = pal(['#8A6A45', '#B28E5C', '#D3B27A', '#E9CF98'], u * .7 + (a > .4 ? 0 : .3)); g.lineWidth = s * .035; g.beginPath(); g.moveTo(...P(cx, top + .17)); g.lineTo(...P(cx + (r() - .5) * .05 + (a - .1) * .05, top - .05)); g.stroke(); }
  g.strokeStyle = '#8F6E46'; g.lineWidth = s * .07; g.beginPath(); g.moveTo(...P(-.64, 1.84)); g.lineTo(...P(.74, 1.88)); g.stroke();
}
// far bank of the pond: forest, vegetable bed, hut, rocks. Bottom edge = waterline.
export const bankTex = () => canvasTex(2048, 1024, (g, w, h) => {
  const r = rng(11); let G = g.createLinearGradient(0, 0, 0, h * .7); G.addColorStop(0, '#CDEBE0'); G.addColorStop(.5, '#A6D6BC'); G.addColorStop(1, '#6FA867'); g.fillStyle = G; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5; i++) blob(g, w * (i + .3) / 4.6, h * .36, w * .2, h * (.18 + r() * .08), mix('#8CC4B2', '#6FAE98', r()), r, .1);
  for (let i = 0; i < 15; i++) bush(g, r, i / 14 * w, h * (.40 + r() * .06), w * .075, h * (.17 + r() * .13), ['#2C6258', '#3F7F5E', '#5E9C62', '#8DBB6C'], 170, 26);
  for (let i = 0; i < 12; i++) bush(g, r, i / 11 * w + (r() - .5) * 60, h * (.66 + r() * .05), w * .06, h * (.16 + r() * .07), ['#24564A', '#3B7A4C', '#6BA24E', '#B3CB62'], 210, 26);
  banana(g, r, w * .43, h * .84, h * .50, 8, ['#2C5C2E', '#4C8A38', '#86B44A', '#BFD66A']); banana(g, r, w * .17, h * .84, h * .56, 8, ['#2C5C2E', '#4C8A38', '#86B44A', '#BFD66A']); banana(g, r, w * .84, h * .84, h * .50, 7, ['#2C5C2E', '#4C8A38', '#86B44A', '#BFD66A']);
  // lawn
  G = g.createLinearGradient(0, h * .80, 0, h); G.addColorStop(0, '#A9C75C'); G.addColorStop(.6, '#7FA544'); G.addColorStop(1, '#4F7436'); g.fillStyle = G; g.fillRect(0, h * .81, w, h * .19);
  for (let i = 0; i < 1500; i++) { const y = h * (.82 + r() * .14); leaf(g, r() * w, y, 14 + r() * 14, 4, -1.57 + (r() - .5), pal(['#5C8638', '#8DB04A', '#C9D872'], r())); }
  hut(g, r, w * .655, h * .90, h * .245);
  // raised vegetable bed with brick edge
  for (const [x0, x1] of [[.17, .53], [.80, 1.02], [-.02, .13]]) {
    for (let k = 0; k < 2; k++) for (let i = 0; i < 40; i++) { const bw = (x1 - x0) * w / 40; g.fillStyle = pal(['#8C4A34', '#B9684A', '#D08A62'], r()); g.fillRect(x0 * w + i * bw + (k ? bw / 2 : 0), h * (.893 + k * .024), bw - 2, h * .022); }
    g.fillStyle = 'rgba(50,28,24,.45)'; g.fillRect(x0 * w, h * .921, (x1 - x0) * w, h * .02);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 12; i++) bush(g, r, lerp(x0, x1, (i + .5 + (row % 2) * .3) / 12.4) * w, h * (.808 + row * .033), w * .024, h * .044, ['#2B5B2C', '#468439', '#7EB149', '#BEDB74'], 34, 26, { up: true });
  }
  // shoreline
  g.fillStyle = '#3F5B34'; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 60; i++) g.lineTo(i / 60 * w, h * (.955 + (r() - .5) * .022)); g.lineTo(w, h); g.fill();
  for (let i = 0; i < 34; i++) { const s = 16 + r() * r() * 46; rock(g, r, i / 33 * w + (r() - .5) * 40, h * .985 - s * .35, s, s * .62); }
  for (let i = 0; i < 260; i++) leaf(g, r() * w, h * (.95 + r() * .03), 26 + r() * 24, 5, -1.57 + (r() - .5) * 1.1, pal(['#3B6430', '#6D963D', '#B4CB60'], r()));
  G = g.createLinearGradient(0, 0, w, 0); G.addColorStop(0, 'rgba(20,60,70,.28)'); G.addColorStop(.5, 'rgba(255,240,190,.10)'); G.addColorStop(1, 'rgba(255,232,170,.20)'); g.fillStyle = G; g.fillRect(0, 0, w, h);
});
function palm(g, r, x, y, s, c) { g.strokeStyle = c; g.lineWidth = s * .045; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * .06, y - s * .5, x + s * .02, y - s); g.stroke();
  for (let i = 0; i < 11; i++) { const a = -3.4 + i / 10 * 3.6, L = s * (.42 + r() * .12); for (let k = 0; k < 13; k++) { const t = k / 12, px = x + s * .02 + Math.cos(a) * L * t, py = y - s + Math.sin(a) * L * t + L * .55 * t * t; leaf(g, px, py, L * .28 * (1 - t * .6), L * .03, a + .9, c); leaf(g, px, py, L * .28 * (1 - t * .6), L * .03, a - .5 + t, c); } } }
// sunset field for the harvest shot
export const fieldTex = () => canvasTex(1536, 1100, (g, w, h) => {
  const r = rng(5); let G = g.createLinearGradient(0, 0, 0, h * .55); G.addColorStop(0, '#B9634A'); G.addColorStop(.35, '#E88B45'); G.addColorStop(.75, '#FFBE58'); G.addColorStop(1, '#FFE08A'); g.fillStyle = G; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { g.globalAlpha = .28; blob(g, r() * w, h * (.05 + r() * .3), 60 + r() * 200, 8 + r() * 16, r() < .5 ? '#8E4B50' : '#FFD08A', r, .3); } g.globalAlpha = 1;
  const sx = w * .74, sy = h * .43; for (let k = 9; k > 0; k--) { g.globalAlpha = .10; g.fillStyle = '#FFF0A8'; g.beginPath(); g.arc(sx, sy, k * 26, 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = '#FFFBE0'; g.beginPath(); g.arc(sx, sy, 34, 0, 7); g.fill();
  for (let k = 0; k < 3; k++) { g.fillStyle = ['#A8664E', '#86524A', '#5E4440'][k]; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 40; i++) g.lineTo(i / 40 * w, h * (.44 + k * .035) - Math.sin(i * .31 + k * 2) * 26 - Math.sin(i * .13 + k) * 30); g.lineTo(w, h); g.fill(); }
  for (let i = 0; i < 9; i++) bush(g, r, (i + r() * .6) / 8.4 * w, h * .51, w * .06, h * (.05 + r() * .06), ['#2B2C22', '#3F4427', '#6B6A30', '#B08A3C'], 120, 22);
  palm(g, r, w * .10, h * .55, h * .36, '#2E2C22'); palm(g, r, w * .92, h * .55, h * .40, '#2B2920'); palm(g, r, w * .82, h * .55, h * .27, '#3B3426');
  G = g.createLinearGradient(0, h * .54, 0, h); G.addColorStop(0, '#8E9A3E'); G.addColorStop(1, '#2F4A25'); g.fillStyle = G; g.fillRect(0, h * .54, w, h);
  for (let row = 0; row < 9; row++) { const y = h * (.55 + row * row * .0052 + row * .012), s = 9 + row * 5; for (let i = 0; i < 46 - row * 2; i++) bush(g, r, (i + r() * .5) / (45 - row * 2) * w, y, s * 1.5, s, ['#26401F', '#436A2B', '#7D9A3A', '#E0C25A'], 14, s, { up: true }); }
});
