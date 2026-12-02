
// ---------------------------------------------------------------- the host walks with the camera (screen x ~95, same screen size at every zoom)
const hostAtPlace = k => { const [cx, cy, z] = k === 'home' ? [540, 2000, 1] : CAMP[k]; return [cx - 445 / z, cy + 330 / z, .72 * .85 / z]; };
const HOME = [870, 2330, 1];
const HOSTK = [[0, ...HOME], [T.toBudi, ...HOME], [T.toBudi + .9, ...hostAtPlace('budi')],
  [T.toRace, ...hostAtPlace('budi')], [T.toRace + .9, ...hostAtPlace('r1')], [T.toWhy, ...hostAtPlace('r1')], [T.toWhy + 1.0, ...hostAtPlace('why')],
  [T.toTable, ...hostAtPlace('why')], [T.toTable + 1.0, ...hostAtPlace('r2')], [T.toRule, ...hostAtPlace('r2')], [T.toRule + .8, ...hostAtPlace('trap')],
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
  if (t < T.toRace) return 'present';                     // the guessing game
  if (t < T.lead) return 'pointer';                       // the race starts
  if (t < T.extra) return 'confused';                     // 9 leads all the way
  if (t < T.win) return 'idea';                           // one more step
  if (t < T.toWhy) return 'cheer';
  if (t < T.toTable) return 'pointer';
  if (t < T.t1b) return 'think';                          // is it always?
  if (t < T.t2b + .5) return 'wrong';                     // lose, tie
  if (t < T.toRule) return 'thumbs';
  if (t < T.pasti) return 'present';
  if (t < T.toBonus) return 'clap';                       // ice cream for Ani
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
  if (near(v, 'r1')) raceScene(g, tq);
  if (near(v, 'why')) whyCard(g, tq);
  if (near(v, 'r2')) tableScene(g, tq);
  if (near(v, 'trap')) ruleScene(g, tq);
  if (near(v, 'bonus')) bonusCard(g, tq);
  if (near(v, 'cta')) ctaCard(g, tq);
  drawHost(g, t);
  g.setTransform(1, 0, 0, 1, 0, 0);
  vignette(g, .14);
  watermark(g, t);
  caption(t);
}
