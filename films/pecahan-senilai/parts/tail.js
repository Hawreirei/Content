
// ---------------------------------------------------------------- the host walks with the camera (screen x ~95, same screen size at every zoom)
const hostAtPlace = k => { const [cx, cy, z] = k === 'home' ? [540, 2000, 1] : CAMP[k]; return [cx - 445 / z, cy + 330 / z, .72 * .85 / z]; };
const HOME = [870, 2330, 1];
const HOSTK = [[0, ...HOME], [T.toMeja, ...HOME], [T.toMeja + .9, ...hostAtPlace('meja')],
  [T.toCut, ...hostAtPlace('meja')], [T.toCut + 1.0, ...hostAtPlace('cut')], [T.toLine, ...hostAtPlace('cut')], [T.toLine + .9, ...hostAtPlace('line')],
  [T.toBack, ...hostAtPlace('line')], [T.toBack + 1.4, ...hostAtPlace('meja')], [T.toBonus, ...hostAtPlace('meja')], [T.toBonus + 1.0, ...hostAtPlace('bonus')],
  [T.cta - .5, ...hostAtPlace('bonus')], [T.cta + .4, ...hostAtPlace('cta')], [DUR, ...hostAtPlace('cta')]];
function hostAt(t) {
  let i = 1; while (i < HOSTK.length - 1 && t > HOSTK[i][0]) i++;
  const a = HOSTK[i - 1], b = HOSTK[i], u = EASE.io(clamp((t - a[0]) / (b[0] - a[0]), 0, 1)), k = lerp(a[3], b[3], u);
  return [lerp(a[1], b[1], u), lerp(a[2], b[2], u) - (u > 0 && u < 1 && (a[1] !== b[1] || a[2] !== b[2]) ? Math.sin(Math.PI * u) * 260 * k : 0), k];
}
function hostPoseName(t) {
  if (t < 2.0) return 'think';                            // "1/2 atau 4/8"
  if (t < T.pull0) return 'pointyou';                     // "Mana yang lebih banyak?"
  if (t < T.protest) return 'present';                    // the bars
  if (t < T.stack) return 'confused';                     // "Nggak adil!"
  if (t < T.same) return 'pointer';
  if (t < T.toCut) return 'cheer';                        // "Sama banyak!"
  if (t < T.bar) return 'idea';                           // the meaning
  if (t < T.why) return 'pointer';                        // cutting
  if (t < T.toLine) return 'present';                     // ×2 top and bottom
  if (t < T.name) return 'pointer';
  if (t < T.trap) return 'thumbs';
  if (t < T.choc) return 'think';                         // Budi's idea
  if (t < T.wrong) return 'pointer';                     // chocolate check
  if (t < T.toBack) return 'wrong';
  if (t < T.toBonus) return 'clap';                       // Budi smiles
  if (t < T.comment) return 'pointyou';                   // "Sekarang giliranmu"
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
  if (near(v, 'meja')) mejaScene(g, tq, cam);
  if (near(v, 'cut')) cutScene(g, tq);
  if (near(v, 'line')) lineScene(g, tq);
  if (near(v, 'bonus')) bonusCard(g, tq);
  if (near(v, 'cta')) ctaCard(g, tq);
  drawHost(g, t);
  g.setTransform(1, 0, 0, 1, 0, 0);
  vignette(g, .14);
  watermark(g, t);
  caption(t);
}
