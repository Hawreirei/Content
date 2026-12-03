
const SYp = (Y, sy) => Y - 960 + sy;
const GREY = '#A79C8C';

// ---------------------------------------------------------------- realistic 3D hands (hands/*.png, bottom-aligned at the wrist)
// poses: [[t, key], …] — the last key whose t has passed is shown; a switch pops with a small bounce and crossfade
function hand(g, poses, x, yb, s, t) {
  let i = 0; while (i + 1 < poses.length && t >= poses[i + 1][0]) i++;
  const [t0, key] = poses[i], prev = i > 0 ? poses[i - 1][1] : null, u = clamp((t - t0) / .16, 0, 1), k = 1 + .07 * Math.exp(-(t - t0) * 7) * Math.sin(clamp(t - t0, 0, 9) * 16) * (i > 0 ? 1 : 0);
  const draw = (kk, a) => { const im = SPR['h_' + kk]; if (!im) return; const w = im.width * s, h = im.height * s; g.save(); g.globalAlpha *= a; g.translate(x, yb); g.scale(-k, k);   // mirrored: each image becomes the other hand (thumbs outward)
    g.shadowColor = 'rgba(30,20,10,.25)'; g.shadowBlur = 14; g.shadowOffsetX = -6; g.shadowOffsetY = 8; g.drawImage(im, -w / 2, -h, w, h); g.restore(); };
  if (prev && u < 1) draw(prev, 1 - u); draw(key, prev ? u : 1);
}
function chip(g, id, text, x, y, col, t, t0) { if (t < t0) return; const k = popIn(t, t0, .22); g.save(); g.translate(x, y); g.scale(k, k); pill(g, id, text, 0, 0, 30, col); g.restore(); }
// one example: labels over the hands, chips under them, the two count rows and the sum
function example(g, id, t, [x, Y], o) {
  const sy = s => SYp(Y, s), XL = x - 220, XR = x + 220, YB = sy(965);
  mathSlip(g, id + '-h', o.q + ' = ?', x, sy(280), -1.5, t, o.head, { size: 64, dy: 60 });
  const lab = (side, n, up, tm) => { const lx = side ? XR : XL, col = side ? COLB : YEL;
    if (tm == null || t < tm) popRich(g, id + '-n' + side, [['' + n, col]], lx, sy(410), 84, t, o.head + .2);
    else popRich(g, id + '-m' + side, [['' + n, col], [' − 5 = ', C.ink], ['' + up, col]], lx, sy(410), 58, t, tm); };
  lab(0, o.a, o.a - 5, o.minusL); lab(1, o.b, o.b - 5, o.minusR);
  hand(g, o.posesL, XL, YB, 1.28, t); hand(g, o.posesR, XR, YB, 1.28, t);
  const ua = o.a - 5, ub = o.b - 5, da = 5 - ua, db = 5 - ub;
  if (t > o.up && t < o.dn) { chip(g, id + '-cl', ua + ' berdiri', XL, sy(1005), '#B8962E', t, o.up); chip(g, id + '-cr', ub + ' berdiri', XR, sy(1005), '#B8962E', t, o.up); }
  if (t > o.dn) { chip(g, id + '-dl', da + ' terlipat', XL, sy(1005), '#4F7FAE', t, o.dn); chip(g, id + '-dr', db + ' terlipat', XR, sy(1005), '#4F7FAE', t, o.dn); }
  if (t > o.rowU) popRich(g, id + '-ru', [['berdiri: ', '#B8962E'], [ua + ' + ' + ub + ' = ' + (ua + ub) + (t > o.tens ? ' → ' + (ua + ub) * 10 : ''), C.ink]], x, sy(1085), 52, t, o.rowU);
  if (t > o.rowD) popRich(g, id + '-rd', [['terlipat: ', '#4F7FAE'], [da + ' × ' + db + ' = ' + da * db, C.ink]], x, sy(1170), 52, t, o.rowD);
}

// ---------------------------------------------------------------- kid stickers (same language as the host): bottom-anchored, pop on a pose change, gentle idle sway
function kidSticker(g, key, x, fy, hgt, t, t0, ph) {
  const im = SPR['k_' + key]; if (!im) return; const s = hgt / im.height, u = t - t0;
  const pop = t0 > 0 && u >= 0 ? 1 + .09 * Math.exp(-u * 7) * Math.sin(Math.min(u, 3) * 18) : 1, sway = Math.sin(t * 1.9 + ph) * 1.6, bob = Math.abs(Math.sin(t * 2.6 + ph)) * 4;
  g.save(); g.translate(x, fy - bob); g.rotate(sway * D2R); g.scale(s * (2 - pop), s * pop); g.drawImage(im, -im.width / 2, -im.height); g.restore();
}

// ---------------------------------------------------------------- hook (frame 1 = thumbnail)
function hookCard(g, t) {
  drawCard(g, PAT.hook, { c: P.hook, rot: -1.2, h: 0 });
  g.save(); g.translate(...P.hook); g.rotate(-1.2 * D2R);
  pill(g, 'h-pill', 'TRIK JARI', 0, -285, 44, RED);
  const k = 1 + .05 * Math.sin(Math.max(0, t) * 7) * Math.exp(-Math.max(0, t) * .6);
  g.save(); g.translate(0, -60); g.scale(k, k); rich(g, 'h-1', [['7', YEL], [' × ', C.ink], ['8', COLB], [' = ', C.ink], ['?', RED]], 0, 15, 150); g.restore();
  rich(g, 'h-2', [['lupa perkalian?', C.ink]], 0, 105, 60);
  rich(g, 'h-3', [['jawabannya ada di ', C.ink], ['jarimu!', RED]], 0, 215, 64);
  g.restore();
}

// ---------------------------------------------------------------- Budi's homework, Ani lifts her hands
function budiScene(g, t, cam) {
  const [cx, cy] = P.budi, ky = cy + 80, S = .7, m = S / .5, bx = cx - 300, ax = cx + 320, won = t > T.win, unsure = t > T.toBudi && !won && t < T.toR1 + 1;
  const fy = ky + 290, SH = 560;
  const bPose = won ? ['cheer', T.win] : t > T.doubt && t < T.toR1 + 1 ? ['scratch', T.doubt] : t > T.toBudi + .3 && t < T.toR1 + 1 ? ['think', T.toBudi + .3] : ['idle', 0];
  const aPose = won ? ['wave', T.win + .15] : t > T.aniUp && t < T.toR1 + 1 ? ['wow', T.aniUp] : ['idle', 0];
  drawLayer(g, cam, q => { kidSticker(q, 'budi_' + bPose[0], bx, fy, SH, t, bPose[1], 0); kidSticker(q, 'ani_' + aPose[0], ax, fy, SH, t, aPose[1], 1.3); });
  if (t < T.aniUp) { nameTag(g, 'budi', 'Budi', bx, ky - 305, COLB); nameTag(g, 'ani', 'Ani', ax, ky - 305, COLA); }
  const px = cx - 20, py = cy - 470, vis = t < T.cta - .4 || t > T.out;
  if (t > T.toBudi + .3 && vis) { const k = popIn(t, T.toBudi + .3, .25); g.save(); g.translate(px, py); g.rotate(2 * D2R); g.scale(k, k);
    g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 12; g.shadowOffsetX = 6; g.shadowOffsetY = 9; g.fillStyle = '#FBF8F0'; g.fillRect(-240, -200, 480, 400); g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(95,147,166,.45)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-230, -95 + i * 64); g.lineTo(230, -95 + i * 64); g.stroke(); }
    rich(g, 'b-head', [['PR matematika', '#7B6A57']], 0, -145, 44);
    const line = (id, s, y, col) => { g.save(); g.font = 'italic 52px OldStdIt'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(s, 0, y); g.restore(); noteText(g, id, s, -13 * s.length, y - 40, 13 * s.length, y + 6); };
    line('b-l1', '6 × 7 = 42', -42, PEN);
    if (won) line('b-l2', '7 × 8 = 56 ✓'.replace(' ✓', ''), 22, GRN);
    else { line('b-l2', '7 × 8 = ', 22, PEN); if (t > T.doubt) { const blink = Math.floor((t - T.doubt) * 2.2) % 2; line('b-l3', blink ? '54?' : '56?', 90, RED); } }
    g.restore(); }
  if (won && vis) stampWord(g, cx + 150, cy - 340, -6, t, T.win, 'YAKIN!', 54, GRN);
}

// ---------------------------------------------------------------- 7 × 8
function handsScene(g, t) {
  const [x, Y] = P.r1, sy = s => SYp(Y, s); if (t < T.toR1 - .6) return;
  example(g, 'r1', t, P.r1, { q: '7 × 8', a: 7, b: 8, head: T.toR1 + .6, minusL: T.minusL, minusR: T.minusR,
    posesL: [[0, 'open_a'], [T.fist, 'fist_a'], [T.poseL, 'two_a']], posesR: [[0, 'open_b'], [T.fist + .08, 'fist_b'], [T.poseR, 'three_b']],
    up: T.up, dn: T.dn, rowU: T.sumUp, tens: T.fifty, rowD: T.prod });
  if (t > T.sum1) popRich(g, 'r1-s', [['50 + 6 = ', C.ink], [t > T.res1 ? '56' : '…', GRN]], x, sy(1262), 62, t, T.sum1);
  if (t > T.res1) stampWord(g, x + 260, sy(1255), -6, t, T.res1, '56!', 56, GRN);
  if (t > T.save) { const k = popIn(t, T.save, .3); g.save(); g.translate(x + 400, sy(300)); g.rotate(6 * D2R); g.scale(k * .8, k * .8);
    g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 10; g.shadowOffsetX = 5; g.shadowOffsetY = 8; g.fillStyle = '#FBF3DF'; g.beginPath(); g.roundRect(-78, -82, 156, 164, 18); g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); g.fillStyle = RED; g.beginPath(); g.moveTo(-26, -58); g.lineTo(26, -58); g.lineTo(26, 18); g.lineTo(0, -2); g.lineTo(-26, 18); g.closePath(); g.fill(); g.lineWidth = 4; g.stroke();
    g.font = '34px Lilita'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = C.ink; g.fillText('SIMPAN', 0, 62); noteText(g, 'r1-save', 'SIMPAN', -60, 34, 60, 70); g.restore(); }
}

// ---------------------------------------------------------------- 6 × 6: Budi glues 2016 ✗ → 20 + 16 = 36
function trapScene(g, t) {
  const [x, Y] = P.r2, sy = s => SYp(Y, s); if (t < T.toR2 - .6) return;
  example(g, 'r2', t, P.r2, { q: '6 × 6', a: 6, b: 6, head: T.toR2 + .5, minusL: T.pose2 - .3, minusR: T.pose2 - .3,
    posesL: [[0, 'fist_a'], [T.pose2, 'one_a']], posesR: [[0, 'fist_b'], [T.pose2 + .08, 'one_b']],
    up: T.up2, dn: T.dn2, rowU: T.up2, tens: T.up2 + .9, rowD: T.dn2 + .3 });
  const fixed = t > T.salah + .9;
  if (t > T.glue && !fixed) popRich(g, 'r2-g', [['20', '#B8962E'], ['16', '#4F7FAE'], [' ?', RED]], x - 60, sy(1262), 74, t, T.glue);
  if (t > T.salah && !fixed) stampWord(g, x + 240, sy(1255), -7, t, T.salah, 'SALAH!', 58);
  if (fixed) popRich(g, 'r2-f', [['20 + 16 = ', C.ink], [t > T.res2 ? '36' : '…', GRN]], x, sy(1262), 62, t, T.salah + .9);
}

// ---------------------------------------------------------------- 9 × 9
function nineScene(g, t) {
  const [x, Y] = P.trap, sy = s => SYp(Y, s); if (t < T.toR3 - .6) return;
  example(g, 'r3', t, P.trap, { q: '9 × 9', a: 9, b: 9, head: T.toR3 + .6, minusL: T.pose3 - .4, minusR: T.pose3 - .4,
    posesL: [[0, 'fist_a'], [T.pose3, 'four_a']], posesR: [[0, 'fist_b'], [T.pose3 + .08, 'four_b']],
    up: T.up3, dn: T.dn3, rowU: T.up3, tens: T.up3 + 1.0, rowD: T.dn3 + .3 });
  if (t > T.res3) popRich(g, 'r3-s', [['80 + 1 = ', C.ink], ['81', GRN]], x, sy(1262), 62, t, T.res3);
  if (t > T.res3) stampWord(g, x + 260, sy(1255), -6, t, T.res3 + .1, '81!', 56, GRN);
}

// ---------------------------------------------------------------- challenge
function bonusCard(g, t) {
  const [x, y] = P.bonus; card(g, PAT.bonus, x, y, -1.5, t, T.bonus - .2);
  onCard(g, x, y, -1.5, t, T.bonus - .2, () => {
    pill(g, 'b-pill', 'TANTANGAN', 0, -300, 44, RED);
    rich(g, 'b-1', [['7', YEL], [' × ', C.ink], ['6', COLB], [' = ', C.ink], ['?', RED]], 0, -158, 110);
    if (t > T.hint) popRich(g, 'b-2', [['pakai ', C.ink], ['jarimu!', RED]], 0, -44, 48, t, T.hint);
    hand(g, [[0, 'two2_a']], -120, 235, .62, t); hand(g, [[0, 'one2_b']], 120, 235, .62, t);
    if (t > T.hati && t < T.comment) popRich(g, 'b-4', [['hati-hati ', C.ink], ['simpanannya!', RED]], 0, 280, 40, t, T.hati);
    if (t > T.comment) { const k = 1 + .06 * Math.exp(-(t - T.comment) * 4) * Math.sin((t - T.comment) * 18);
      g.save(); g.translate(0, 335); g.scale(k, k); popRich(g, 'b-3', [['tulis ', C.ink], ['angkanya saja', RED], [' di komentar ↓', C.ink]], 0, 0, 46, t, T.comment); g.restore(); }
  });
}
function ctaCard(g, t) {
  const [x, y] = P.cta; card(g, PAT.cta, x, y, 1.2, t, T.cta);
  onCard(g, x, y, 1.2, t, T.cta, () => {
    pill(g, 'c-pill', 'FOLLOW', 0, -200, 44, '#2D5F8A');
    rich(g, 'c-1', [['Follow', RED]], 0, -70, 96);
    rich(g, 'c-2', [['untuk trik hitung cepat', C.ink]], 0, 40, 56);
    rich(g, 'c-3', [['lainnya!', C.ink]], 0, 130, 56);
  });
}
