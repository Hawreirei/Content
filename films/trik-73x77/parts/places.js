function kidSticker(g, key, x, fy, hgt, t, t0, ph) {
  const im = SPR['k_' + key]; if (!im) return; const s = hgt / im.height, u = t - t0;
  const pop = t0 > 0 && u >= 0 ? 1 + .09 * Math.exp(-u * 7) * Math.sin(Math.min(u, 3) * 18) : 1, sway = Math.sin(t * 1.9 + ph) * 1.6, bob = Math.abs(Math.sin(t * 2.6 + ph)) * 4;
  g.save(); g.translate(x, fy - bob); g.rotate(sway * D2R); g.scale(s * (2 - pop), s * pop); g.drawImage(im, -im.width / 2, -im.height); g.restore();
}

const SYp = (Y, sy) => Y - 960 + sy;

// ---------------------------------------------------------------- hook (frame 1 = thumbnail)
function hookCard(g, t) {
  drawCard(g, PAT.hook, { c: P.hook, rot: -1.2, h: 0 });
  g.save(); g.translate(...P.hook); g.rotate(-1.2 * D2R);
  pill(g, 'h-pill', 'TRIK 2 DETIK', 0, -285, 44, RED);
  const k = 1 + .05 * Math.sin(Math.max(0, t) * 7) * Math.exp(-Math.max(0, t) * .6);
  g.save(); g.translate(0, -60); g.scale(k, k); rich(g, 'h-1', [['73', YEL], [' × ', C.ink], ['77', COLB], [' = ', C.ink], ['?', RED]], 0, 15, 140); g.restore();
  rich(g, 'h-2', [['tanpa kalkulator', C.ink]], 0, 105, 60);
  rich(g, 'h-3', [['bisa dalam ', C.ink], ['2 detik?', RED]], 0, 215, 66);
  g.restore();
  if (t < T.toBudi + 1) stopwatch(g, 300, 2235, 125, t % 2.6, null);
}

// ---------------------------------------------------------------- Budi guesses, starts the long way; Ani sees the pattern
function budiScene(g, t, cam) {
  const [cx, cy] = P.budi, ky = cy + 80, bx = cx - 300, ax = cx + 320, won = t > T.win, fy = ky + 290, SH = 560, vis = t < T.cta - .4 || t > T.out;
  const bPose = won ? ['cheer', T.win] : t > T.susun && t < T.toR1 + 1 ? ['scratch', T.susun] : t > T.guess && t < T.toR1 + 1 ? ['idea', T.guess] : t > T.toBudi + .3 && t < T.toR1 + 1 ? ['think', T.toBudi + .3] : ['idle', 0];
  const aPose = won ? ['wave', T.win + .15] : t > T.ani && t < T.toR1 + 1 ? ['idea', T.ani] : ['idle', 0];
  drawLayer(g, cam, q => { kidSticker(q, 'budi_' + bPose[0], bx, fy, SH, t, bPose[1], 0); kidSticker(q, 'ani_' + aPose[0], ax, fy, SH, t, aPose[1], 1.3); });
  if (t < T.ani) { nameTag(g, 'budi', 'Budi', bx, ky - 305, COLB); nameTag(g, 'ani', 'Ani', ax, ky - 305, COLA); }
  const px = cx - 20, py = cy - 470;
  if (t > T.toBudi + .3 && vis) { const k = popIn(t, T.toBudi + .3, .25); g.save(); g.translate(px, py); g.rotate(2 * D2R); g.scale(k, k);
    g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 12; g.shadowOffsetX = 6; g.shadowOffsetY = 9; g.fillStyle = '#FBF8F0'; g.fillRect(-240, -200, 480, 400); g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(95,147,166,.45)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-230, -95 + i * 64); g.lineTo(230, -95 + i * 64); g.stroke(); }
    const line = (id, s, y, col, t0) => { if (t < t0) return; const u = clamp((t - t0) / .4, 0, 1); g.save(); g.beginPath(); g.rect(-230, y - 50, 460 * u, 64); g.clip(); g.font = 'italic 52px OldStdIt'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(s, 0, y); g.restore(); noteText(g, id, s, -13 * s.length, y - 40, 13 * s.length, y + 6); };
    rich(g, 'b-head', [['coretan Budi', '#7B6A57']], 0, -145, 44);
    line('b-l1', won ? '73 × 77 = 5621' : '73 × 77 = ?', -42, won ? GRN : PEN, T.toBudi + .5);
    if (!won) { line('b-l2', 'kira-kira 5000?', 22, RED, T.guess); line('b-l3', '511 + 5110 …', 86, PEN, T.susun + .2); }
    g.restore(); }
  if (won && vis) stampWord(g, cx + 150, cy - 340, -6, t, T.win, '2 DETIK!', 52, GRN);
}

// ---------------------------------------------------------------- one example: tiles → slide together → glued result
function gluePair(g, id, t, x, sy, o) {   // o: a, b (strings), tGlue, colA, colB, size, fromA, fromB
  if (t < o.tGlue) return; const u = EASE.io(clamp((t - o.tGlue) / .55, 0, 1)), S = o.size, k = popIn(t, o.tGlue + .5, .25);
  g.save(); g.font = `${S}px Lilita`; const wa = g.measureText(o.a).width, wb = g.measureText(o.b).width; g.restore();
  const xa = x - (wa + wb) / 2 + wa / 2, xb = x + (wa + wb) / 2 - wb / 2;
  const sc = u < 1 ? .6 + .4 * u : k;
  if (u >= 1) { g.save(); g.translate(x, sy); g.scale(sc, sc); rich(g, id + 'ab', [[o.a, o.colA], [o.b, o.colB]], 0, 0, S); g.restore(); return; }
  g.save(); g.translate(lerp(o.fromA[0], xa, u), lerp(o.fromA[1], sy, u)); g.scale(sc, sc); rich(g, id + 'a', [[o.a, o.colA]], 0, 0, S); g.restore();
  g.save(); g.translate(lerp(o.fromB[0], xb, u), lerp(o.fromB[1], sy, u)); g.scale(sc, sc); rich(g, id + 'b', [[o.b, o.colB]], 0, 0, S); g.restore();
}
function example(g, id, t, [x, Y], o) {
  const sy = s => SYp(Y, s);
  mathSlip(g, id + '-h', o.q + ' = ?', x, sy(280), -1.5, t, o.head, { size: 64, dy: 60 });
  if (o.syA != null && t > o.syA) popRich(g, id + '-sa', [['puluhan sama: ', C.ink], [o.syAtxt, YEL]], x, sy(420), 54, t, o.syA);
  if (o.syB != null && t > o.syB) popRich(g, id + '-sb', [['satuan: ', C.ink], [o.syBtxt, COLB]], x, sy(505), 54, t, o.syB);
  const glued = t > o.tGlue + .02;
  if (!glued || o.keepTiles) { flipTile(g, id + '-A', o.A[0], o.A[1], x - 210, sy(680), t, o.tA, o.fA, C.ink, YEL); flipTile(g, id + '-B', o.B[0], o.B[1], x + 210, sy(680), t, o.tB, o.fB, C.ink, COLB); }
  gluePair(g, id + '-g', t, x, sy(920), { a: o.A[1], b: o.gB || o.B[1], tGlue: o.tGlue, colA: o.wrong ? RED : YEL, colB: o.wrong ? RED : COLB, size: 150, fromA: [x - 210, sy(680)], fromB: [x + 210, sy(680)] });
}

// ---------------------------------------------------------------- 73 × 77
function mainScene(g, t) {
  const [x, Y] = P.r1, sy = s => SYp(Y, s); if (t < T.toR1 - .6) return;
  example(g, 'r1', t, P.r1, { q: '73 × 77', head: T.head, syA: T.syA, syAtxt: '7 = 7', syB: T.syB, syBtxt: '3 + 7 = 10', A: ['7 × 8', '56'], B: ['3 × 7', '21'], tA: T.tA, fA: T.fA, tB: T.tB, fB: T.fB, tGlue: T.glue });
  if (t > T.res) popRich(g, 'r1-r', [['73 × 77 = ', C.ink], ['5621', GRN]], x, sy(1110), 56, t, T.res + .3);
  if (t > T.save) { const k = popIn(t, T.save, .3); g.save(); g.translate(x + 400, sy(300)); g.rotate(6 * D2R); g.scale(k * .8, k * .8);
    g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 10; g.shadowOffsetX = 5; g.shadowOffsetY = 8; g.fillStyle = '#FBF3DF'; g.beginPath(); g.roundRect(-78, -82, 156, 164, 18); g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); g.fillStyle = RED; g.beginPath(); g.moveTo(-26, -58); g.lineTo(26, -58); g.lineTo(26, 18); g.lineTo(0, -2); g.lineTo(-26, 18); g.closePath(); g.fill(); g.lineWidth = 4; g.stroke();
    g.font = '34px Lilita'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = C.ink; g.fillText('SIMPAN', 0, 62); noteText(g, 'r1-save', 'SIMPAN', -60, 34, 60, 70); g.restore(); }
}
// ---------------------------------------------------------------- 64 × 66
function secondScene(g, t) {
  const [x, Y] = P.r2, sy = s => SYp(Y, s); if (t < T.toR2 - .6) return;
  example(g, 'r2', t, P.r2, { q: '64 × 66', head: T.h2, syA: T.h2 + .5, syAtxt: '6 = 6', syB: T.h2 + .9, syBtxt: '4 + 6 = 10', A: ['6 × 7', '42'], B: ['4 × 6', '24'], tA: T.tA2, fA: T.fA2, tB: T.tB2, fB: T.fB2, tGlue: T.glue2 });
  if (t > T.glue2 + .5) stampWord(g, x, sy(1110), -4, t, T.glue2 + .5, '4224!', 60, GRN);
}
// ---------------------------------------------------------------- 91 × 99: "909" ✗ → 9009
function trapScene(g, t) {
  const [x, Y] = P.trap, sy = s => SYp(Y, s); if (t < T.toTrap - .6 || t > T.toWhy + 1.1) return;
  const fixed = t > T.zero;
  example(g, 'r3', t, P.trap, { q: '91 × 99', head: T.h3, A: ['9 × 10', '90'], B: ['1 × 9', '9'], gB: fixed ? '09' : '9', wrong: !fixed && t > T.salah, tA: T.tA3, fA: T.fA3, tB: T.tB3, fB: T.fB3, tGlue: T.glue3 });
  if (fixed) { const u = EASE.io(clamp((t - T.zero) / .5, 0, 1)); g.save(); g.globalAlpha = u; rich(g, 'r3-z', [['+ 0', GRN]], x + 230, sy(790), 64); g.restore(); }
  if (t > T.check && !fixed) mathSlip(g, 'r3-c', '90 × 100 = 9000', x, sy(1100), 1.5, t, T.check, { size: 58, dy: 60, bg: '#FBF3DF' });
  if (t > T.salah && !fixed) stampWord(g, x + 300, sy(930), -8, t, T.salah, 'SALAH!', 56);
  if (t > T.res3) popRich(g, 'r3-r', [['91 × 99 = ', C.ink], ['9009', GRN]], x, sy(1110), 56, t, T.res3);
}

// ---------------------------------------------------------------- why: 73 × 77 → 70 × 80 + 3 × 7
function whyCard(g, t) {
  const [x, y] = P.why; card(g, PAT.why, x, y, 1, t, T.toWhy + .4);
  onCard(g, x, y, 1, t, T.toWhy + .4, () => {
    pill(g, 'w-pill', 'KENAPA BISA?', 0, -430, 44);
    if (t < T.rect) return;
    const U = 6.4, X0 = -290, Y0 = -330, k = popIn(t, T.rect, .3), GU = 10 * U;
    g.save(); g.scale(k, k);
    gridRect(g, X0, Y0, 70 * U, 70 * U, '#F6E7B0', GU);
    gridRect(g, X0 + 70 * U, Y0, 7 * U, 70 * U, '#CFE3F5', GU);
    gridRect(g, X0 + 70 * U, Y0 + 70 * U, 7 * U, 3 * U, t > T.corner ? '#F6C9C0' : '#F6E7B0', GU);
    if (t > T.corner) { const p = .5 + .5 * Math.sin((t - T.corner) * 8); g.save(); g.strokeStyle = RED; g.lineWidth = 5; g.globalAlpha = .4 + .6 * p; g.strokeRect(X0 + 70 * U, Y0 + 70 * U, 7 * U, 3 * U); g.restore(); }
    { const lift = EASE.io(clamp((t - T.cut) / .4, 0, 1)), mv = EASE.io(clamp((t - T.move) / 1.0, 0, 1));
      const c0 = [X0 + 35 * U, Y0 + 71.5 * U + 14 * lift], c1 = [X0 + 78.5 * U, Y0 + 35 * U], cxx = lerp(c0[0], c1[0], mv), cyy = lerp(c0[1], c1[1], mv) - Math.sin(Math.PI * mv) * 70;
      g.save(); g.translate(cxx, cyy); g.rotate(mv * Math.PI / 2); if (lift > 0 && mv < 1) { g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 12; g.shadowOffsetY = 8; }
      gridRect(g, -35 * U, -1.5 * U, 70 * U, 3 * U, t > T.cut ? '#BFE0C8' : '#F6E7B0', GU); g.restore(); }
    if (t < T.move) { const a = clamp((t - T.rect - .3) / .3, 0, 1); g.save(); g.globalAlpha = a;
      rich(g, 'w-77', [['77', C.ink]], X0 + 38.5 * U, Y0 - 20, 46); rich(g, 'w-73', [['73', C.ink]], X0 - 50, Y0 + 36.5 * U + 16, 46); g.restore(); }
    if (t > T.join) { const a = clamp((t - T.join) / .3, 0, 1); g.save(); g.globalAlpha = a; g.strokeStyle = RED; g.lineWidth = 6; g.setLineDash([16, 10]); g.strokeRect(X0 - 8, Y0 - 8, 80 * U + 16, 70 * U + 16); g.restore();
      rich(g, 'w-80', [['80', RED]], X0 + 40 * U, Y0 - 22, 50); rich(g, 'w-70', [['70', RED]], X0 - 52, Y0 + 35 * U + 16, 50); }
    if (t > T.corner + .2) popRich(g, 'w-c', [['3 × 7', RED]], X0 + 77 * U + 30, Y0 + 72 * U + 60, 38, t, T.corner + .2);
    g.restore();
    if (t > T.join + .3) popRich(g, 'w-f', [['70 × 80', '#B8962E'], [' + ', C.ink], ['3 × 7', RED]], 0, 260, 58, t, T.join + .3);
    if (t > T.wres) popRich(g, 'w-r', [['5600 + 21 = ', C.ink], ['5621', GRN]], 0, 360, 60, t, T.wres);
  });
}

// ---------------------------------------------------------------- challenge and CTA
function bonusCard(g, t) {
  const [x, y] = P.bonus; card(g, PAT.bonus, x, y, -1.5, t, T.bonus - .2);
  onCard(g, x, y, -1.5, t, T.bonus - .2, () => {
    pill(g, 'b-pill', 'TANTANGAN', 0, -300, 44, RED);
    stopwatch(g, 330, -285, 54, ((t - T.bonus) % 2.6), null);
    rich(g, 'b-1', [['61', YEL], [' × ', C.ink], ['69', COLB], [' = ', C.ink], ['?', RED]], 0, -60, 140);
    if (t > T.hati) popRich(g, 'b-2', [['hati-hati ', C.ink], ['jebakan nol!', RED]], 0, 100, 58, t, T.hati);
    if (t > T.comment) { const k = 1 + .06 * Math.exp(-(t - T.comment) * 4) * Math.sin((t - T.comment) * 18);
      g.save(); g.translate(0, 250); g.scale(k, k); popRich(g, 'b-3', [['tulis ', C.ink], ['angkanya saja', RED], [' di komentar ↓', C.ink]], 0, 0, 48, t, T.comment); g.restore(); }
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
function flipTile(g, id, a, b, x, y, t, tA, tF, colA, colB) {
  if (t < tA - .1) return; const f = clamp((t - tF + .12) / .24, 0, 1), txt = f > .5 ? b : a, w = lerp(tw(a), tw(b), EASE.io(f));
  tile(g, id, txt, x, y, { w, col: f > .5 ? colB : colA, flip: Math.max(.04, Math.abs(Math.cos(Math.PI * f))), k: popIn(t, tA, .22) });
}
function gridRect(g, x, y, w, h, fill, u) {
  g.save(); g.fillStyle = fill; g.fillRect(x, y, w, h); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.strokeStyle = 'rgba(43,34,25,.10)'; g.lineWidth = 1; for (let i = u; i < w; i += u) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i, y + h); g.stroke(); } for (let i = u; i < h; i += u) { g.beginPath(); g.moveTo(x, y + i); g.lineTo(x + w, y + i); g.stroke(); }
  g.restore(); g.save(); g.lineWidth = 5; g.strokeStyle = C.ink; g.strokeRect(x, y, w, h); g.restore();
}
