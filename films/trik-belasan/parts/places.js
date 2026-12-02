
// ---------------------------------------------------------------- hook (frame 1 = thumbnail)
function hookCard(g, t) {
  drawCard(g, PAT.hook, { c: P.hook, rot: -1.2, h: 0 });
  g.save(); g.translate(...P.hook); g.rotate(-1.2 * D2R);
  pill(g, 'h-pill', 'TRIK 2 DETIK', 0, -285, 44, RED);
  const k = 1 + .05 * Math.sin(Math.max(0, t) * 7) * Math.exp(-Math.max(0, t) * .6);
  g.save(); g.translate(0, -60); g.scale(k, k); rich(g, 'h-1', [['17', YEL], [' × ', C.ink], ['18', COLB], [' = ', C.ink], ['?', RED]], 0, 15, 140); g.restore();
  rich(g, 'h-2', [['tanpa kalkulator', C.ink]], 0, 105, 60);
  rich(g, 'h-3', [['bisa dalam ', C.ink], ['2 detik?', RED]], 0, 215, 66);
  g.restore();
  if (t < T.toBudi + 1) stopwatch(g, 300, 2235, 125, t % 2.6, null);
}

// ---------------------------------------------------------------- Budi only knows the table up to 10 × 10
const TAB = [['8 × 9 = 72', 0], ['9 × 9 = 81', .3], ['10 × 10 = 100', .6]];
function budiScene(g, t, cam) {
  const [cx, cy] = P.budi, ky = cy + 80, S = .7, m = S / .5, bx = cx - 300, ax = cx + 320, won = t > T.win, stuck = t > T.toBudi && !won && t < T.toR1 + 1;
  drawLayer(g, cam, q => {
    drawPuppet(q, 'bud', stand('bud', bx, ky, won ? { s: S, head: 'wow', hL: [bx - 110 * m, ky - 120 * m], hR: [bx + 110 * m, ky - 120 * m], bL: -1, bR: 1 }
      : stuck ? { s: S, head: 'worried', hR: [bx + 55 * m, ky - 175 * m], hL: [bx - 80 * m, ky + 170 * m] } : { s: S, head: 'n' }));
    drawPuppet(q, 'ani', stand('ani', ax, ky, won ? { s: S, head: 'wow', hL: [ax - 110 * m, ky - 120 * m], hR: [ax + 110 * m, ky - 120 * m], bL: -1, bR: 1 }
      : t > T.ani && t < T.toR1 + 1 ? { s: S, head: 'n', hL: [ax - 95 * m, ky - 140 * m], bL: -1 } : { s: S, head: 'n' }));
  });
  if (t < T.ani) { nameTag(g, 'budi', 'Budi', bx, ky - 290, COLB); nameTag(g, 'ani', 'Ani', ax, ky - 290, COLA); }
  const px = cx - 20, py = cy - 440, vis = t < T.cta - .4 || t > T.out;
  if (t > T.toBudi + .3 && !won) { const k = popIn(t, T.toBudi + .3, .25); g.save(); g.translate(px, py); g.rotate(2 * D2R); g.scale(k, k);
    g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 12; g.shadowOffsetX = 6; g.shadowOffsetY = 9; g.fillStyle = '#FBF8F0'; g.fillRect(-240, -200, 480, 400); g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(95,147,166,.45)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-230, -95 + i * 64); g.lineTo(230, -95 + i * 64); g.stroke(); }
    rich(g, 'b-head', [['tabel perkalian', '#7B6A57']], 0, -145, 44);
    const row = (s, i, col, t0) => { if (t < t0) return; const u = clamp((t - t0) / .4, 0, 1), y = -61 + i * 64;
      g.save(); g.beginPath(); g.rect(-220, y - 48, 440 * u, 62); g.clip(); g.font = 'italic 50px OldStdIt'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(s, 0, y); g.restore();
      noteText(g, 'b-r' + i, s, -13 * s.length, y - 38, 13 * s.length, y + 4); };
    TAB.forEach(([s, d], i) => row(s, i, PEN, T.tab + d));
    row('17 × 18 = ???', 3, RED, T.only);
    g.restore(); }
  const secs = t > T.toBack ? clamp(t - T.win + 2, 0, 2) : clamp(t - T.toBudi - .3, 0, 9) * 3.2;
  if (vis) stopwatch(g, cx + 400, cy - 560, 76, secs, won ? '2 dtk' : null);
  if (t > T.ani && t < T.toR1 + 1) { const k = popIn(t, T.ani, .25); g.save(); g.translate(cx + 110, cy - 170); g.scale(k, k); bubble(g, 'b-ani', 0, 0, 690, 120, [['angka belasan? ', C.ink], ['ada caranya!', GRN]], 46, [150, 220]); g.restore(); }
  if (won && vis) mathSlip(g, 'b-win', '17 × 18 = 306', cx - 20, cy - 430, -2, t, T.win, { size: 70, dy: 60, check: true, bg: '#E3F0DC' });
}

// ---------------------------------------------------------------- column numbers: place value made visible
const SYp = (Y, sy) => Y - 960 + sy;
function colNum(g, id, digits, xR, y, size, cols, o = {}) {   // digits right-aligned on fixed columns; o.ghost = indices drawn faint, o.dx/dy offset, o.a alpha
  const cw = size * .62, n = digits.length;
  g.save(); g.globalAlpha *= (o.a ?? 1); g.translate(o.dx || 0, o.dy || 0);
  for (let i = 0; i < n; i++) { const x = xR - (n - 1 - i) * cw; g.save(); if (o.ghost && o.ghost.includes(i)) g.globalAlpha *= .4; rich(g, id + i, [[digits[i], cols[i] || C.ink]], x, y, size); g.restore(); }
  g.restore();
}
function sumPanel(g, id, t, x, Y, o) {   // tens row (with ghost 0) + units row → result, all on the same columns
  const sy = s => SYp(Y, s), S = 84, cw = S * .62, xR = x + 100;
  if (t > o.r1) { const u = EASE.io(clamp((t - o.r1) / .5, 0, 1)); colNum(g, id + 'a', o.a + '0', xR, sy(o.y), S, [YEL, YEL, YEL].slice(0, o.a.length).concat([C.ink]), { ghost: [o.a.length], dx: (o.fromA - xR) * (1 - u), dy: (sy(520) - sy(o.y)) * (1 - u) }); }
  if (t > o.r2) { const u = EASE.io(clamp((t - o.r2) / .5, 0, 1)); colNum(g, id + 'b', o.b, xR, sy(o.y + 100), S, [COLB, COLB], { dx: (o.fromB - xR) * (1 - u), dy: (sy(520) - sy(o.y + 100)) * (1 - u) });
    if (u >= 1) { rich(g, id + '+', [['+', C.ink]], xR - 3 * cw - 10, sy(o.y + 100), S);
      g.save(); g.strokeStyle = C.ink; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(xR - 3.6 * cw, sy(o.y + 135)); g.lineTo(xR + .6 * cw, sy(o.y + 135)); g.stroke(); g.restore(); } }
  if (t > o.res) { const k = popIn(t, o.res, .3); g.save(); g.translate(xR, sy(o.y + 215)); g.scale(k, k); colNum(g, id + 'r', o.ans, 0, 0, S * 1.1, [GRN, GRN, GRN]); g.restore(); }
}

// ---------------------------------------------------------------- 13 × 14: Ani's easy one
function trickRow(g, t) {
  const [x, Y] = P.r1, sy = s => SYp(Y, s); if (t < T.head - .3) return;
  mathSlip(g, 'r1-h', '13 × 14 = ?', x, sy(300), -1.5, t, T.head, { size: 64, dy: 60 });
  flipTile(g, 'r1-A', '13 + 4', '17', x - 200, sy(520), t, T.add1, T.j17, C.ink, YEL);
  flipTile(g, 'r1-B', '3 × 4', '12', x + 210, sy(520), t, T.mul1, T.f12, C.ink, COLB);
  if (t > T.glue1) popRich(g, 'r1-tp', [['tempel', '#7B6A57']], x - 250, sy(725), 46, t, T.glue1);
  sumPanel(g, 'r1s', t, x, Y, { a: '17', b: '12', ans: '182', y: 730, r1: T.glue1, r2: T.glue1 + .25, res: T.res1, fromA: x - 210, fromB: x + 210 });
}

// ---------------------------------------------------------------- 17 × 18: Budi glues side by side → 2556 ✗
function budiRow(g, t) {
  const [x, Y] = P.r2, sy = s => SYp(Y, s); if (t < T.r2head - .3) return;
  mathSlip(g, 'r2-h', '17 × 18 = ?', x, sy(300), -1.5, t, T.r2head, { size: 64, dy: 60 });
  flipTile(g, 'r2-A', '17 + 8', '25', x - 200, sy(520), t, T.add2, T.f25, C.ink, YEL);
  flipTile(g, 'r2-B', '7 × 8', '56', x + 210, sy(520), t, T.mul2, T.f56, C.ink, COLB);
  const fixing = t > T.pul;
  if (t > T.glue2) { const u = EASE.io(clamp((t - T.glue2) / .5, 0, 1)), S = 100, cw = S * .62, a = fixing ? .35 : 1;
    colNum(g, 'r2w', '2556', x + 1.5 * cw, sy(710), S, [YEL, YEL, COLB, COLB], { a });
    if (u < 1) { g.save(); g.globalAlpha = 1 - u; g.restore(); }
    if (fixing) { const v = clamp((t - T.pul) / .3, 0, 1); g.save(); g.strokeStyle = RED; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 2.4 * cw, sy(682)); g.lineTo(x - 2.4 * cw + 4.8 * cw * v, sy(682)); g.stroke(); g.restore(); } }
  if (t > T.check && !fixing) mathSlip(g, 'r2-c', '20 × 20 = 400', x, sy(880), 1.5, t, T.check, { size: 60, dy: 60, bg: '#FBF3DF' });
  if (t > T.salah && !fixing) stampWord(g, 845, sy(700), -8, t, T.salah, 'SALAH!', 62);
  if (fixing) popRich(g, 'r2-pul', [['puluhan!', RED]], x - 200, sy(418), 42, t, T.pul);
  sumPanel(g, 'r2s', t, x, Y, { a: '25', b: '56', ans: '306', y: 860, r1: T.r250, r2: T.r56, res: T.res2, fromA: x - 210, fromB: x + 210 });
}

// ---------------------------------------------------------------- why: 13 × 14 → 10 × 17 + 3 × 4
function whyCard(g, t) {
  const [x, y] = P.why; card(g, PAT.why, x, y, 1, t, T.toWhy + .4);
  onCard(g, x, y, 1, t, T.toWhy + .4, () => {
    pill(g, 'w-pill', 'KENAPA BISA?', 0, -430, 44);
    if (t < T.rect) return;
    const U = 34, X0 = -289, Y0 = -320, k = popIn(t, T.rect, .3);
    g.save(); g.scale(k, k);
    gridRect(g, X0, Y0, 13 * U, 10 * U, '#F6E7B0', U);
    // the 3 × 4 corner stays; it blinks at the end
    gridRect(g, X0 + 10 * U, Y0 + 10 * U, 3 * U, 4 * U, t > T.corner ? '#F6C9C0' : '#F6E7B0', U);
    if (t > T.corner) { const p = .5 + .5 * Math.sin((t - T.corner) * 8); g.save(); g.strokeStyle = RED; g.lineWidth = 6; g.globalAlpha = .4 + .6 * p; g.strokeRect(X0 + 10 * U, Y0 + 10 * U, 3 * U, 4 * U); g.restore(); }
    // the bottom 10 × 4 strip: lift, turn, stick on the right
    { const lift = EASE.io(clamp((t - T.cut) / .4, 0, 1)), r = EASE.io(clamp((t - T.rot) / .6, 0, 1)), mv = EASE.io(clamp((t - T.move) / .9, 0, 1));
      const c0 = [X0 + 5 * U, Y0 + 12 * U + 16 * lift], c1 = [X0 + 15 * U, Y0 + 5 * U], cx = lerp(c0[0], c1[0], mv), cy = lerp(c0[1], c1[1], mv) - Math.sin(Math.PI * mv) * 90;
      g.save(); g.translate(cx, cy); g.rotate(r * Math.PI / 2); if (lift > 0 && mv < 1) { g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 14; g.shadowOffsetY = 8; }
      gridRect(g, -5 * U, -2 * U, 10 * U, 4 * U, t > T.cut ? '#CFE3F5' : '#F6E7B0', U); g.restore(); }
    if (t > T.cut - .2 && t < T.move) { g.save(); g.strokeStyle = RED; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(X0 - 20, Y0 + 10 * U); g.lineTo(X0 + 13 * U + 20, Y0 + 10 * U); g.moveTo(X0 + 10 * U, Y0 + 10 * U); g.lineTo(X0 + 10 * U, Y0 + 14 * U + 20); g.stroke(); g.restore(); }
    if (t < T.cut) { const a = clamp((t - T.rect - .3) / .3, 0, 1); g.save(); g.globalAlpha = a;
      rich(g, 'w-13', [['13', C.ink]], X0 + 6.5 * U, Y0 - 20, 48); rich(g, 'w-14', [['14', C.ink]], X0 - 46, Y0 + 7 * U + 16, 48); g.restore(); }
    if (t > T.join) { const a = clamp((t - T.join) / .3, 0, 1); g.save(); g.globalAlpha = a; g.strokeStyle = RED; g.lineWidth = 6; g.setLineDash([16, 10]); g.strokeRect(X0 - 8, Y0 - 8, 17 * U + 16, 10 * U + 16); g.restore();
      rich(g, 'w-17', [['17', RED]], X0 + 8.5 * U, Y0 - 22, 50); rich(g, 'w-10', [['10', RED]], X0 - 48, Y0 + 5 * U + 16, 50); }
    if (t > T.corner + .2) popRich(g, 'w-c', [['3 × 4', RED]], X0 + 13 * U + 80, Y0 + 12 * U + 14, 44, t, T.corner + .2);
    g.restore();
    if (t > T.join + .4) popRich(g, 'w-f', [['10 × 17', '#B8962E'], [' + ', C.ink], ['3 × 4', RED]], 0, 270, 58, t, T.join + .4);
    if (t > T.wres) popRich(g, 'w-r', [['170 + 12 = ', C.ink], ['182', GRN]], 0, 370, 62, t, T.wres);
  });
}

// ---------------------------------------------------------------- challenge
function bonusCard(g, t) {
  const [x, y] = P.bonus; card(g, PAT.bonus, x, y, -1.5, t, T.bonus - .2);
  onCard(g, x, y, -1.5, t, T.bonus - .2, () => {
    pill(g, 'b-pill', 'TANTANGAN', 0, -300, 44, RED);
    stopwatch(g, 330, -285, 54, ((t - T.bonus) % 2.6), null);
    rich(g, 'b-1', [['16', YEL], [' × ', C.ink], ['19', COLB], [' = ', C.ink], ['?', RED]], 0, -60, 140);
    if (t > T.hati) popRich(g, 'b-2', [['hati-hati ', C.ink], ['simpanannya!', RED]], 0, 100, 58, t, T.hati);
    if (t > T.comment) { const k = 1 + .06 * Math.exp(-(t - T.comment) * 4) * Math.sin((t - T.comment) * 18);
      g.save(); g.translate(0, 235); g.scale(k, k); popRich(g, 'b-3', [['tulis ', C.ink], ['angkanya saja', RED], [' di komentar ↓', C.ink]], 0, 0, 50, t, T.comment); g.restore(); }
  });
}
function flipTile(g, id, a, b, x, y, t, tA, tF, colA, colB) {
  if (t < tA - .1) return; const f = clamp((t - tF + .12) / .24, 0, 1), txt = f > .5 ? b : a, w = lerp(tw(a), tw(b), EASE.io(f));
  tile(g, id, txt, x, y, { w, col: f > .5 ? colB : colA, flip: Math.max(.04, Math.abs(Math.cos(Math.PI * f))), k: popIn(t, tA, .22) });
}
function gridRect(g, x, y, w, h, fill, u) {
  g.save(); g.fillStyle = fill; g.fillRect(x, y, w, h); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.strokeStyle = 'rgba(43,34,25,.10)'; g.lineWidth = 1; for (let i = u; i < w; i += u) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i, y + h); g.stroke(); } for (let i = u; i < h; i += u) { g.beginPath(); g.moveTo(x, y + i); g.lineTo(x + w, y + i); g.stroke(); }
  g.restore(); g.save(); g.lineWidth = 5; g.strokeStyle = C.ink; g.strokeRect(x, y, w, h); g.restore();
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
