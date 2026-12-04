
// ---------------------------------------------------------------- the world
const SHEET = { x0: -140, y0: -1000, x1: 2400, y1: 5600 };
const YEL = '#F2B632', COLA = '#E2A93B', COLB = '#4F86B5', COLC = '#5E9A5A', RED = '#C8463A', PEN = '#2D5F8A', GRN = '#2D7A3E';
const P = { hook: [540, 1600], budi: [1700, 1600], r1: [540, 3150], why: [1700, 3150], r2: [540, 4650], trap: [1700, 4650], bonus: [540, 150], cta: [1700, 150] };
const PAT = {};
const CAMP = { budi: [1700, 1640, .85], r1: [540, 3150, 1.0], why: [1700, 3190, .85], r2: [540, 4650, 1.0], trap: [1700, 4650, 1.0], bonus: [540, 190, .85], cta: [1700, 190, .85] };
const CAM = [
  [0, 540, 2000, 1.0], [T.pull0, 540, 2000, 1.0], [T.toBudi + .9, ...CAMP.budi, 'io'], [T.toR1, ...CAMP.budi], [T.toR1 + .9, ...CAMP.r1, 'io'],
  [T.toR2, ...CAMP.r1], [T.toR2 + .9, ...CAMP.r2, 'io'], [T.toTrap, ...CAMP.r2], [T.toTrap + .8, ...CAMP.trap, 'io'], [T.toWhy, ...CAMP.trap], [T.toWhy + 1.0, ...CAMP.why, 'io'],
  [T.toBack, ...CAMP.why], [T.toBack + 1.0, ...CAMP.budi, 'io'], [T.toBonus, ...CAMP.budi], [T.toBonus + 1.0, ...CAMP.bonus, 'io'], [T.cta - .5, ...CAMP.bonus], [T.cta + .4, ...CAMP.cta, 'io'],
  [T.out, ...CAMP.cta], [T.end, 1130, 2300, .29, 'io'], [DUR, 1130, 2300, .285, 'lin'],
];
function camAt(t) {
  let i = 1; while (i < CAM.length - 1 && t > CAM[i][0]) i++;
  const a = CAM[i - 1], b = CAM[i], u = EASE[b[4] || 'io'](clamp((t - a[0]) / (b[0] - a[0]), 0, 1));
  const f = [lerp(a[1], b[1], u), lerp(a[2], b[2], u)], z = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u));
  let sx = 0, sy = 0, sr = 0;
  for (const [t0, am] of [[T.slow, 6], [T.res, 6], [T.r2res, 4], [T.wrong, 7], [T.join, 4], [T.win, 5]]) { const s = shake(t, t0, am); sx += s[0]; sy += s[1]; sr += s[2]; }
  return { z, f, sx, sy, sr };
}
function viewOf(cam) { const hw = W / 2 / cam.z, hh = H / 2 / cam.z; return { x0: cam.f[0] - hw, x1: cam.f[0] + hw, y0: cam.f[1] - hh, y1: cam.f[1] + hh }; }
function near(v, k, r = 900) { const [x, y] = P[k]; return x + r > v.x0 && x - r < v.x1 && y + r > v.y0 && y - r < v.y1; }
