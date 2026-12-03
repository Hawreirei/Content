
// ---------------------------------------------------------------- the host walks with the camera (screen x ~95, same screen size at every zoom)
const hostAtPlace = k => { const [cx, cy, z] = k === 'home' ? [540, 2000, 1] : CAMP[k]; return [cx - 445 / z, cy + 330 / z, .72 * .85 / z]; };
const HOME = [870, 2330, 1];
const HOSTK = [[0, ...HOME], [T.toBudi, ...HOME], [T.toBudi + .9, ...hostAtPlace('budi')],
  [T.toR1, ...hostAtPlace('budi')], [T.toR1 + .9, ...hostAtPlace('r1')], [T.toR2, ...hostAtPlace('r1')], [T.toR2 + .9, ...hostAtPlace('r2')],
  [T.toR3, ...hostAtPlace('r2')], [T.toR3 + 1.1, ...hostAtPlace('trap')],
  [T.toBack, ...hostAtPlace('trap')], [T.toBack + 1.0, ...hostAtPlace('budi')], [T.toBonus, ...hostAtPlace('budi')], [T.toBonus + 1.0, ...hostAtPlace('bonus')],
  [T.cta - .5, ...hostAtPlace('bonus')], [T.cta + .4, ...hostAtPlace('cta')], [DUR, ...hostAtPlace('cta')]];
function hostAt(t) {
  let i = 1; while (i < HOSTK.length - 1 && t > HOSTK[i][0]) i++;
  const a = HOSTK[i - 1], b = HOSTK[i], u = EASE.io(clamp((t - a[0]) / (b[0] - a[0]), 0, 1)), k = lerp(a[3], b[3], u);
  return [lerp(a[1], b[1], u), lerp(a[2], b[2], u) - (u > 0 && u < 1 && (a[1] !== b[1] || a[2] !== b[2]) ? Math.sin(Math.PI * u) * 260 * k : 0), k];
}
function hostPoseName(t) {
  if (t < 2.4) return 'think';
  if (t < T.toBudi) return 'pointyou';
  if (t < T.aniUp) return 'confused';                     // 54 or 56?
  if (t < T.toR1) return 'idea';
  if (t < T.up) return 'present';                         // subtract 5, raise fingers
  if (t < T.res1) return 'pointer';
  if (t < T.toR2) return 'thumbs';
  if (t < T.glue) return 'present';                       // 6 × 6
  if (t < T.salah) return 'think';
  if (t < T.res2) return 'wrong';
  if (t < T.toR3) return 'pointer';
  if (t < T.res3) return 'present';
  if (t < T.toBack) return 'pointer';
  if (t < T.toBonus) return 'cheer';
  if (t < T.comment) return 'pointyou';
  if (t < T.out) return 'present';
  return 'wave';
}

// ---------------------------------------------------------------- frame
function renderFilm(t) {
  TXT = [];
  const g = MAIN, tq = twos(t), cam = camAt(t), v = viewOf(cam);
  g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'transparent'; g.globalAlpha = 1;
  g.fillStyle = tablePat; g.fillRect(0, 0, W, H);
  applyCam(g, cam);
  drawSheet(g, v);
  if (near(v, 'hook')) hookCard(g, tq);
  if (near(v, 'budi')) budiScene(g, tq, cam);
  if (near(v, 'r1')) handsScene(g, tq);
  if (near(v, 'r2')) trapScene(g, tq);
  if (near(v, 'trap')) nineScene(g, tq);
  if (near(v, 'bonus')) bonusCard(g, tq);
  if (near(v, 'cta')) ctaCard(g, tq);
  drawHost(g, t);
  g.setTransform(1, 0, 0, 1, 0, 0);
  vignette(g, .14);
  watermark(g, t);
  caption(t);
}
