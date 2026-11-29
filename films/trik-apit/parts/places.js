
// ---------------------------------------------------------------- hook (frame 1 = thumbnail)
function hookCard(g, t) {
  drawCard(g, PAT.hook, { c: P.hook, rot: -1.2, h: 0 });
  g.save(); g.translate(...P.hook); g.rotate(-1.2 * D2R);
  pill(g, 'h-pill', 'TRIK 2 DETIK', 0, -285, 44, RED);
  const k = 1 + .05 * Math.sin(Math.max(0, t) * 7) * Math.exp(-Math.max(0, t) * .6);
  g.save(); g.translate(0, -60); g.scale(k, k); rich(g, 'h-1', [['47', YEL], [' × ', C.ink], ['53', COLB], [' = ', C.ink], ['?', RED]], 0, 15, 140); g.restore();
  rich(g, 'h-2', [['tanpa kalkulator', C.ink]], 0, 105, 60);
  rich(g, 'h-3', [['bisa dalam ', C.ink], ['2 detik?', RED]], 0, 215, 66);
  g.restore();
  if (t < T.toBudi + 1) stopwatch(g, 300, 2235, 125, t % 2.6, null);
}

// ---------------------------------------------------------------- Budi does it the long way, Ani has a better idea
const LONG = [['    47', 'l1'], ['× 53', 'l1'], ['   141', 'l2'], ['235', 'l3'], ['  ????', 'l4']];
function budiScene(g, t, cam) {
  const [cx, cy] = P.budi, ky = cy + 80, S = .7, m = S / .5, bx = cx - 300, ax = cx + 320, won = t > T.win, slow = t > T.slow && !won && t < T.toR1 + 1;
  drawLayer(g, cam, q => {
    drawPuppet(q, 'bud', stand('bud', bx, ky, won ? { s: S, head: 'wow', hL: [bx - 110 * m, ky - 120 * m], hR: [bx + 110 * m, ky - 120 * m], bL: -1, bR: 1 }
      : slow ? { s: S, head: 'shout', hL: [bx - 100 * m, ky - 70 * m], hR: [bx + 100 * m, ky - 70 * m], bL: -1, bR: 1 } : { s: S, head: 'worried', hR: [bx + 90 * m, ky + 150 * m], hL: [bx - 80 * m, ky + 170 * m] }));
    drawPuppet(q, 'ani', stand('ani', ax, ky, won ? { s: S, head: 'wow', hL: [ax - 110 * m, ky - 120 * m], hR: [ax + 110 * m, ky - 120 * m], bL: -1, bR: 1 }
      : t > T.ani && t < T.toR1 + 1 ? { s: S, head: 'n', hL: [ax - 95 * m, ky - 140 * m], bL: -1 } : { s: S, head: 'n' }));
  });
  if (t < T.ani) { nameTag(g, 'budi', 'Budi', bx, ky - 290, COLB); nameTag(g, 'ani', 'Ani', ax, ky - 290, COLA); }
  // the long multiplication on scrap paper
  const px = cx - 20, py = cy - 440;
  if (t > T.toBudi + .3 && !won) { const k = popIn(t, T.toBudi + .3, .25); g.save(); g.translate(px, py); g.rotate(2 * D2R); g.scale(k, k);
    g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 12; g.shadowOffsetX = 6; g.shadowOffsetY = 9; g.fillStyle = '#FBF8F0'; g.fillRect(-220, -200, 440, 400); g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(95,147,166,.45)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-210, -95 + i * 64); g.lineTo(210, -95 + i * 64); g.stroke(); }
    rich(g, 'b-head', [['cara biasa', '#7B6A57']], 0, -145, 44);
    g.strokeStyle = PEN; g.lineWidth = 3; if (t > T.l1) { g.beginPath(); g.moveTo(-90, 8); g.lineTo(110, 8); g.stroke(); } if (t > T.l3) { g.beginPath(); g.moveTo(-90, 136); g.lineTo(110, 136); g.stroke(); }
    LONG.forEach(([s, key], i) => { if (t < T[key]) return; const u = clamp((t - T[key]) / .4, 0, 1), y = -105 + i * 64 + 44 - (i > 1 ? 0 : 0);
      g.save(); g.beginPath(); g.rect(-200, y - 48, 400 * u, 60); g.clip(); g.font = 'italic 50px OldStdIt'; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.fillStyle = PEN; g.fillText(s.trim(), i === 3 ? 72 : 100, y); g.restore();
      noteText(g, 'b-l' + i, s.trim(), 100 - 30 * s.trim().length, y - 38, 100, y + 4); });
    g.restore(); }
  const secs = t > T.toBack ? clamp(t - T.win + 2, 0, 2) : clamp(t - T.toBudi - .3, 0, 9) * 3.6;
  const vis = t < T.cta - .4 || t > T.out;
  if (vis) stopwatch(g, cx + 380, cy - 560, 76, secs, won ? '2 dtk' : t > T.slow && t < T.toBack ? '30 dtk' : null);
  if (slow && t < T.ani) stampWord(g, cx + 20, cy - 60, -5, t, T.slow, 'KELAMAAN!', 60);
  if (t > T.ani && t < T.toR1 + 1) { const k = popIn(t, T.ani, .25); g.save(); g.translate(cx + 110, cy - 170); g.scale(k, k); bubble(g, 'b-ani', 0, 0, 600, 120, [['lihat angka ', C.ink], ['tengahnya!', RED]], 50, [150, 220]); g.restore(); }
  if (won && vis) mathSlip(g, 'b-win', '47 × 53 = 2491', cx - 20, cy - 430, -2, t, T.win, { size: 70, dy: 60, check: true, bg: '#E3F0DC' });
}

// ---------------------------------------------------------------- the middle number: number line, square, subtract
const SYp = (Y, sy) => Y - 960 + sy;
function flipTile(g, id, a, b, x, y, t, tA, tF, colA, colB) {
  if (t < tA - .1) return; const f = clamp((t - tF + .12) / .24, 0, 1), txt = f > .5 ? b : a, w = lerp(tw(a), tw(b), EASE.io(f));
  tile(g, id, txt, x, y, { w, col: f > .5 ? colB : colA, flip: Math.max(.04, Math.abs(Math.cos(Math.PI * f))), k: popIn(t, tA, .22) });
}
function midRow(g, id, t, [x, Y], o) {
  if (t < o.head - .3) return;
  const sy = s => SYp(Y, s);
  mathSlip(g, id + '-h', o.q + ' = ?', x, sy(290), -1.5, t, o.head, { size: 64, dy: 60 });
  if (t < o.line) return;
  // number line: lo ← mid → hi
  const u = clamp((t - o.line) / .4, 0, 1), px = n => x + (n - o.mid) * o.ppu, ly = sy(520);
  g.save(); g.globalAlpha = u; g.strokeStyle = C.ink; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(px(o.lo) - 90, ly); g.lineTo(px(o.hi) + 90, ly); g.stroke();
  for (const n of [o.lo, o.mid, o.hi]) { g.beginPath(); g.moveTo(px(n), ly - 18); g.lineTo(px(n), ly + 18); g.stroke(); } g.restore();
  popRich(g, id + '-lo', [['' + o.lo, COLB]], px(o.lo), sy(615), 76, t, o.line);
  popRich(g, id + '-hi', [['' + o.hi, COLB]], px(o.hi), sy(615), 76, t, o.line + .2);
  if (t > o.mid_t) { const k = popIn(t, o.mid_t, .3); g.save(); g.translate(px(o.mid), ly); g.scale(k, k); g.fillStyle = 'rgba(200,70,58,.15)'; g.beginPath(); g.arc(0, 62, 82, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = RED; g.stroke(); g.restore();
    popRich(g, id + '-mid', [['' + o.mid, RED]], px(o.mid), sy(615), 84, t, o.mid_t); }
  else if (t > o.line + .4) { g.save(); g.globalAlpha = .45; rich(g, id + '-mid0', [['' + o.mid, C.ink]], px(o.mid), sy(615), 70); g.restore(); }
  if (t > o.arr) for (const [a, b, s] of [[o.mid, o.lo, 'l'], [o.mid, o.hi, 'r']]) { const v = clamp((t - o.arr - (s === 'r' ? .25 : 0)) / .35, 0, 1); if (v <= 0) continue;
    const x0 = px(a), x1 = lerp(px(a), px(b), v), ay = sy(450); g.save(); g.strokeStyle = GRN; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, ay); g.quadraticCurveTo((x0 + x1) / 2, ay - 40, x1, ay); g.stroke();
    if (v >= 1) { const dir = Math.sign(x1 - x0); g.beginPath(); g.moveTo(x1, ay); g.lineTo(x1 - dir * 18, ay - 14); g.moveTo(x1, ay); g.lineTo(x1 - dir * 20, ay + 8); g.stroke(); } g.restore();
    if (v >= 1) rich(g, id + '-d' + s, [['' + o.d, GRN]], (x0 + x1) / 2, ay - 38, 54); }
  if (o.syarat && t > o.syarat) popRich(g, id + '-sy', [['syarat: ', '#7B6A57'], ['jaraknya sama', GRN]], x, sy(715), 44, t, o.syarat);
  // square the middle, square the distance, subtract
  const ty = sy(850);
  flipTile(g, id + '-A', o.mid + '²', '' + o.mid * o.mid, x - 190, ty, t, o.tA, o.fA, C.ink, YEL);
  flipTile(g, id + '-B', o.d + '²', '' + o.d * o.d, x + 250, ty, t, o.tB, o.fB, C.ink, COLB);
  if (t > o.minus) popRich(g, id + '-m', [['−', C.ink]], x + 85, ty + 24, 100, t, o.minus);
  if (t > o.res) stampWord(g, x, sy(1050), -3, t, o.res, '= ' + o.ans, 70, GRN);
  if (o.save && t > o.save) { const k = popIn(t, o.save, .3); g.save(); g.translate(x + 290, sy(1040)); g.rotate(6 * D2R); g.scale(k * .8, k * .8);
    g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 10; g.shadowOffsetX = 5; g.shadowOffsetY = 8; g.fillStyle = '#FBF3DF'; g.beginPath(); g.roundRect(-78, -82, 156, 164, 18); g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); g.fillStyle = RED; g.beginPath(); g.moveTo(-26, -58); g.lineTo(26, -58); g.lineTo(26, 18); g.lineTo(0, -2); g.lineTo(-26, 18); g.closePath(); g.fill(); g.lineWidth = 4; g.stroke();
    g.font = '34px Lilita'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = C.ink; g.fillText('SIMPAN', 0, 62); noteText(g, id + '-save', 'SIMPAN', -60, 34, 60, 70); g.restore(); }
}

// ---------------------------------------------------------------- the trap: forgetting to square the distance
function trapScene(g, t) {
  const [x, Y] = P.trap, sy = s => SYp(Y, s); if (t < T.toTrap || t > T.toWhy + 1.1) return;
  pill(g, 't-pill', 'HATI-HATI!', x, sy(290), 46, RED);
  popRich(g, 't-0', [['jaraknya harus ', C.ink], ['dikuadratkan', RED]], x, sy(395), 52, t, T.toTrap + .5);
  if (t > T.tp1) mathSlip(g, 't-1', '2500 − 3 = 2497', x, sy(530), -1.5, t, T.tp1, { size: 66, dy: 60, bg: '#FBE3DC' });
  if (t > T.wrong) stampWord(g, x, sy(675), -6, t, T.wrong, 'SALAH!', 68);
  if (t > T.tp2) mathSlip(g, 't-2', '3^{2} = 9', x, sy(850), 1.5, t, T.tp2, { size: 62, dy: 60, bg: '#E3F0DC' });
  if (t > T.tp3) mathSlip(g, 't-3', '2500 − 9 = 2491', x, sy(1020), -1, t, T.tp3, { size: 62, dy: 60, check: true, bg: '#E3F0DC' });
}

// ---------------------------------------------------------------- why: 53 × 47 → 50 × 50 minus a 3 × 3 corner
function gridRect(g, x, y, w, h, fill, u) {
  g.save(); g.fillStyle = fill; g.fillRect(x, y, w, h); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.strokeStyle = 'rgba(43,34,25,.10)'; g.lineWidth = 1; for (let i = u; i < w; i += u) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i, y + h); g.stroke(); } for (let i = u; i < h; i += u) { g.beginPath(); g.moveTo(x, y + i); g.lineTo(x + w, y + i); g.stroke(); }
  g.restore(); g.save(); g.lineWidth = 5; g.strokeStyle = C.ink; g.strokeRect(x, y, w, h); g.restore();
}
function whyCard(g, t) {
  const [x, y] = P.why; card(g, PAT.why, x, y, 1, t, T.toWhy + .4);
  onCard(g, x, y, 1, t, T.toWhy + .4, () => {
    pill(g, 'w-pill', 'KENAPA BISA?', 0, -430, 44);
    if (t < T.rect) return;
    const U = 9, X0 = -240, Y0 = -290, A = 50 * U, D = 3 * U, H = 47 * U;   // 450, 27, 423
    const k = popIn(t, T.rect, .3); g.save(); g.scale(k, k);
    const e = 18 * EASE.io(clamp((t - T.cut) / .5, 0, 1)) * (1 - EASE.io(clamp((t - T.join - .4) / .4, 0, 1)));
    const mv = EASE.io(clamp((t - T.move) / 1.3, 0, 1));
    gridRect(g, X0, Y0, A, H, '#F6E7B0', U);
    { const c0 = [X0 + A + e + D / 2, Y0 + H / 2], c1 = [X0 + H / 2, Y0 + H + e + D / 2], cx = lerp(c0[0], c1[0], mv), cy = lerp(c0[1], c1[1], mv) - Math.sin(Math.PI * mv) * 120;
      g.save(); g.translate(cx, cy); g.rotate(mv * Math.PI / 2); gridRect(g, -D / 2, -H / 2, D, H, t > T.cut ? '#CFE3F5' : '#F6E7B0', U); g.restore(); }
    if (t > T.corner) { const p = .5 + .5 * Math.sin((t - T.corner) * 8); g.save(); g.fillStyle = `rgba(200,70,58,${.2 + .35 * p})`; g.fillRect(X0 + H, Y0 + H, D, D); g.strokeStyle = RED; g.lineWidth = 5; g.setLineDash([8, 6]); g.strokeRect(X0 + H, Y0 + H, D, D); g.restore(); }
    if (t < T.move) { const a = clamp((t - T.rect - .3) / .3, 0, 1); g.save(); g.globalAlpha = a;
      rich(g, 'w-53', [['53', C.ink]], X0 + (A + D) / 2, Y0 - 20, 48); rich(g, 'w-47', [['47', C.ink]], X0 - 48, Y0 + H / 2 + 16, 48);
      if (t > T.cut) rich(g, 'w-3', [['3', COLB]], X0 + A + e + D / 2, Y0 - 20, 48); g.restore(); }
    if (t > T.join) { const a = clamp((t - T.join) / .3, 0, 1); g.save(); g.globalAlpha = a; g.strokeStyle = RED; g.lineWidth = 6; g.setLineDash([16, 10]); g.strokeRect(X0 - 8, Y0 - 8, A + 16, A + 16); g.restore();
      rich(g, 'w-50t', [['50', RED]], X0 + A / 2, Y0 - 22, 50); rich(g, 'w-50l', [['50', RED]], X0 - 50, Y0 + A / 2 + 16, 50); }
    if (t > T.corner + .3) popRich(g, 'w-c', [['3 × 3', RED]], X0 + A + 75, Y0 + A - 2, 40, t, T.corner + .3);
    g.restore();
    if (t > T.wres) popRich(g, 'w-r', [['50² − 3² = ', C.ink], ['2491', GRN]], 0, 300, 62, t, T.wres);
  });
}

// ---------------------------------------------------------------- challenge and CTA
function bonusCard(g, t) {
  const [x, y] = P.bonus; card(g, PAT.bonus, x, y, -1.5, t, T.bonus - .2);
  onCard(g, x, y, -1.5, t, T.bonus - .2, () => {
    pill(g, 'b-pill', 'TANTANGAN', 0, -300, 44, RED);
    rich(g, 'b-1', [['38', YEL], [' × ', C.ink], ['42', COLB], [' = ', C.ink], ['?', RED]], 0, -60, 140);
    stopwatch(g, -280, 95, 58, ((t - T.bonus) % 2.6), null);
    rich(g, 'b-2', [['maksimal ', C.ink], ['2 detik', RED]], 70, 105, 58);
    const k = t > T.comment ? 1 + .06 * Math.exp(-(t - T.comment) * 4) * Math.sin((t - T.comment) * 18) : 1;
    g.save(); g.translate(0, 235); g.scale(k, k); rich(g, 'b-3', [['tulis ', C.ink], ['angkanya saja', RED], [' di komentar ↓', C.ink]], 0, 0, 50); g.restore();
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
