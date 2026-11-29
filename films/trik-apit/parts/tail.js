
// ---------------------------------------------------------------- the host walks with the camera (screen x ~95, same screen size at every zoom)
const hostAtPlace = k => { const [cx, cy, z] = k === 'home' ? [540, 2000, 1] : CAMP[k]; return [cx - 445 / z, cy + 330 / z, .72 * .85 / z]; };
const HOME = [870, 2330, 1];
const HOSTK = [[0, ...HOME], [T.toBudi, ...HOME], [T.toBudi + .9, ...hostAtPlace('budi')],
  [T.toR1, ...hostAtPlace('budi')], [T.toR1 + .9, ...hostAtPlace('r1')], [T.toR2, ...hostAtPlace('r1')], [T.toR2 + .9, ...hostAtPlace('r2')],
  [T.toTrap, ...hostAtPlace('r2')], [T.toTrap + .8, ...hostAtPlace('trap')], [T.toWhy, ...hostAtPlace('trap')], [T.toWhy + 1.0, ...hostAtPlace('why')],
  [T.toBack, ...hostAtPlace('why')], [T.toBack + 1.0, ...hostAtPlace('budi')], [T.toBonus, ...hostAtPlace('budi')], [T.toBonus + 1.0, ...hostAtPlace('bonus')],
  [T.cta - .5, ...hostAtPlace('bonus')], [T.cta + .4, ...hostAtPlace('cta')], [DUR, ...hostAtPlace('cta')]];
function hostAt(t) {
  let i = 1; while (i < HOSTK.length - 1 && t > HOSTK[i][0]) i++;
  const a = HOSTK[i - 1], b = HOSTK[i], u = EASE.io(clamp((t - a[0]) / (b[0] - a[0]), 0, 1)), k = lerp(a[3], b[3], u);
  return [lerp(a[1], b[1], u), lerp(a[2], b[2], u) - (u > 0 && u < 1 && (a[1] !== b[1] || a[2] !== b[2]) ? Math.sin(Math.PI * u) * 260 * k : 0), k];
}
function hostPoseName(t) {
  if (t < 2.4) return 'think';
  if (t < T.pull0) return 'pointyou';
  if (t < T.slow) return 'confused';                      // the long way
  if (t < T.ani) return 'wrong';                          // "Lama sekali!"
  if (t < T.toR1) return 'idea';                          // Ani's hint
  if (t < T.tA) return 'pointer';                         // the middle number
  if (t < T.res) return 'present';
  if (t < T.toR2) return 'thumbs';
  if (t < T.toTrap) return 'clap';
  if (t < T.wrong) return 'think';                        // "Tapi hati-hati"
  if (t < T.toWhy) return 'wrong';
  if (t < T.rect) return 'think';                         // "Kenapa bisa?"
  if (t < T.toBack) return 'pointer';
  if (t < T.toBonus) return 'cheer';                      // Budi does it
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
  if (near(v, 'r1')) midRow(g, 'r1', tq, P.r1, { q: '47 × 53', lo: 47, mid: 50, hi: 53, d: 3, ppu: 110, ans: 2491, head: T.head, line: T.line, arr: T.arrows, mid_t: T.mid, syarat: T.syarat, tA: T.tA, tB: T.tB, fA: T.fA, fB: T.fB, minus: T.minus, res: T.res, save: T.save });
  if (near(v, 'r2')) midRow(g, 'r2', tq, P.r2, { q: '98 × 102', lo: 98, mid: 100, hi: 102, d: 2, ppu: 165, ans: 9996, head: T.r2head, line: T.r2line, arr: T.r2arr, mid_t: T.r2mid, tA: T.r2tiles, tB: T.r2tiles + .3, fA: T.r2tiles + .7, fB: T.r2tiles + 1.0, minus: T.r2tiles + 1.2, res: T.r2res });
  if (near(v, 'trap')) trapScene(g, tq);
  if (near(v, 'why')) whyCard(g, tq);
  if (near(v, 'bonus')) bonusCard(g, tq);
  if (near(v, 'cta')) ctaCard(g, tq);
  drawHost(g, t);
  g.setTransform(1, 0, 0, 1, 0, 0);
  vignette(g, .14);
  watermark(g, t);
  caption(t);
}
