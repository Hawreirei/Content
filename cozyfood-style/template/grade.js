// Colour grading: one 33³ look-up table per look, computed here once and applied to the finished frame.
// Order: lift/gamma/gain → contrast curve → split toning → saturation compression by hue → soft toe/shoulder.
const cl = v => Math.max(0, Math.min(1, v)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, u) => a + (b - a) * u;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
// sat: overall · over: how hard strong colours are pulled in · hue: [centre°, width°, saturation ×, lightness ×, shift°]
export const LOOKS = {
  day:   { lift: [.000, .004, .006], gamma: [1.09, 1.08, 1.05], gain: [1.02, 1.0, .965], con: .28, sh: '#2A3238', hi: '#FFF1D6', split: .14, sat: 1.12, over: .34, hue: [[28, 34, .80, .98, 1], [95, 45, .86, .93, 4], [175, 40, .98, 1, -2], [5, 20, .92, 1, 2]] },
  close: { lift: [.002, .004, .006], gamma: [1.09, 1.07, 1.05], gain: [1.02, 1.0, .97], con: .28, sh: '#2B3036', hi: '#FFF2DA', split: .14, sat: 1.12, over: .34, hue: [[28, 34, .82, .99, 1], [95, 45, .88, .94, 4], [175, 40, .95, 1, -2]] },
  fire:  { lift: [.000, .002, .006], gamma: [1.0, 1.0, 1.0], gain: [1.02, .99, .97], con: .36, sh: '#1E2A33', hi: '#FFE7C2', split: .18, sat: 1.10, over: .30, hue: [[28, 30, .86, .98, 0], [95, 45, .86, .92, 4], [175, 40, .96, .98, -2]] },
  dusk:  { lift: [.010, .004, .012], gamma: [1.02, .99, .97], gain: [1.03, .97, .90], con: .30, sh: '#33283C', hi: '#FFD9A0', split: .30, sat: .96, over: .40, hue: [[28, 34, .84, 1, -2], [95, 45, .84, .88, -4]] },
};
function hsl([r, g, b]) { const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; let h = 0; if (d > 1e-6) h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d, l]; }
export function grade(c, L) {
  c = c.map((v, i) => Math.pow(cl(v * L.gain[i] + L.lift[i] * (1 - v)), 1 / L.gamma[i]));
  c = c.map(v => mix(v, v * v * (3 - 2 * v), L.con)); c = c.map(v => v < .10 ? v * mix(.80, 1, v / .10) : v);                  // S-curve and a firmer toe: real blacks under pots and grills
  const y = c[0] * .3 + c[1] * .59 + c[2] * .11, a = hex(L.sh), b = hex(L.hi), my = q => q[0] * .3 + q[1] * .59 + q[2] * .11, ka = L.split * (1 - ss(.05, .50, y)), kb = L.split * ss(.45, .95, y);
  c = c.map((v, i) => mix(mix(v, y * a[i] / my(a), ka), y * b[i] / my(b), kb));
  let [h, d, l] = hsl(c), k = L.sat, lm = 1, sf = 0; for (const [hc, w, s, li, dh] of L.hue) { const q = Math.abs((h - hc + 540) % 360 - 180), g = 1 - ss(0, w * 1.6, q); k *= mix(1, s, g); lm *= mix(1, li, g * Math.min(1, d * 2)); sf += dh * g; }
  const S = d / Math.max(1e-4, Math.max(...c)); k *= 1 - L.over * ss(.45, 1, S) * (1 - .55 * ss(.72, 1, Math.max(...c)));      // strong colours give way first; light sources keep theirs
  const Y = c[0] * .3 + c[1] * .59 + c[2] * .11; c = c.map(v => (Y + (v - Y) * k) * lm);
  if (Math.abs(sf) > .01) { const r = sf / 60, M = Math.max(...c), m = Math.min(...c); const i = c.indexOf(M), j = c.indexOf(m), o = 3 - i - j; if (i !== j && o >= 0 && o < 3) c[o] += r * (M - m) * ((i + 1) % 3 === o ? 1 : -1); }
  return c.map(cl);
}
export function makeLut(name, n) { const L = LOOKS[name], d = new Uint8Array(n * n * n * 4); let i = 0; for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) for (let r = 0; r < n; r++) { const c = grade([r / (n - 1), g / (n - 1), b / (n - 1)], L); d[i++] = Math.round(c[0] * 255); d[i++] = Math.round(c[1] * 255); d[i++] = Math.round(c[2] * 255); d[i++] = 255; } return d; }
