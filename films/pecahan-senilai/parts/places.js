
// ---------------------------------------------------------------- chocolate
function piece(g, x, y, w, h, own) {
  g.save();
  if (own) { g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 6; g.shadowOffsetX = 3; g.shadowOffsetY = 5; g.fillStyle = CHOC; g.beginPath(); g.roundRect(x, y, w, h, 8); g.fill();
    g.shadowColor = 'transparent'; g.fillStyle = CHOC2; const i = Math.min(10, w * .14); g.beginPath(); g.roundRect(x + i, y + i, w - 2 * i, h - 2 * i, 5); g.fill();
    g.lineWidth = 4; g.strokeStyle = C.ink; g.beginPath(); g.roundRect(x, y, w, h, 8); g.stroke(); }
  else { g.fillStyle = 'rgba(123,74,45,.10)'; g.beginPath(); g.roundRect(x, y, w, h, 8); g.fill(); g.setLineDash([10, 8]); g.lineWidth = 3; g.strokeStyle = 'rgba(43,34,25,.45)'; g.stroke(); }
  g.restore();
}
// n pieces side by side, the first `own` of them filled; cut = {from, to, t0}: knives draw the new cuts, then the bar becomes `to` pieces
function chocBar(g, x, y, w, h, n, own, t, cut, skip) {
  let N = n, O = own, p = 1;
  if (cut && t < cut.t0 + .5) { N = cut.from; O = Math.round(own * cut.from / n); p = clamp((t - cut.t0) / .5, 0, 1); }
  const gap = 6, pw = (w - gap * (N - 1)) / N, x0 = x - w / 2, y0 = y - h / 2;
  for (let i = 0; i < N; i++) if (!(skip && skip(i))) piece(g, x0 + i * (pw + gap), y0, pw, h, i < O);
  if (cut && t > cut.t0 && t < cut.t0 + .5) {
    const step = w / cut.to; g.save(); g.strokeStyle = RED; g.lineWidth = 5; g.setLineDash([12, 8]);
    for (let j = 1; j < cut.to; j++) { if (j % (cut.to / cut.from) === 0) continue; const cx = x0 + j * step; g.beginPath(); g.moveTo(cx, y0 - 14); g.lineTo(cx, y0 - 14 + (h + 28) * p); g.stroke(); }
    g.restore();
  }
  return { x0, pw: (w - gap * (n - 1)) / n, gap };
}
function bubble(g, id, x, y, w, h, parts, size, tail) {
  g.save(); g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 8; g.shadowOffsetX = 4; g.shadowOffsetY = 6; g.fillStyle = '#FBF8F0';
  g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 28); g.moveTo(x + tail[0], y + h / 2 - 2); g.lineTo(x + tail[1], y + h / 2 + 46); g.lineTo(x + tail[0] + 50, y + h / 2 - 2); g.fill();
  g.shadowColor = 'transparent'; g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke(); g.restore();
  rich(g, id, parts, x, y + size * .36, size);
}

// ---------------------------------------------------------------- hook (frame 1 = thumbnail)
function hookCard(g, t) {
  drawCard(g, PAT.hook, { c: P.hook, rot: -1.2, h: 0 });
  g.save(); g.translate(...P.hook); g.rotate(-1.2 * D2R);
  pill(g, 'h-pill', 'PECAHAN SENILAI', 0, -285, 44, RED);
  const k = 1 + .05 * Math.sin(Math.max(0, t) * 7) * Math.exp(-Math.max(0, t) * .6);
  g.save(); g.translate(0, -50); g.scale(k, k); rich(g, 'h-1', [['F{1}{2}', COLB], ['  atau  ', C.ink], ['F{4}{8}', COLA]], 0, 45, 150); g.restore();
  rich(g, 'h-2', [['mana yang', C.ink]], 0, 145, 60);
  rich(g, 'h-3', [['lebih banyak?', RED]], 0, 245, 78);
  g.restore();
  chocBar(g, 330, 2180, 300, 90, 2, 1, t); chocBar(g, 330, 2290, 300, 90, 8, 4, t);
}

// ---------------------------------------------------------------- Ani, Budi and two equal bars
function mejaScene(g, t, cam) {
  const [cx, cy] = P.meja, ky = cy + 150, S = .7, m = S / .5, bx = cx - 290, ax = cx + 320, back = t > T.toBack;
  const BX = cx + 70, BW = 620, BH = 160, BY = cy - 560, AY = cy - 330;
  const angry = t > T.protest && t < T.stack + .5 && !back, happy = back && t > T.happy;
  const budi = happy ? { s: S, head: 'wow', hL: [bx - 110 * m, ky - 120 * m], hR: [bx + 110 * m, ky - 120 * m], bL: -1, bR: 1 }
    : angry ? { s: S, head: 'shout', hL: [bx - 70 * m, ky - 60 * m], hR: [bx + 95 * m, ky - 130 * m], bR: 1 } : { s: S, head: t > T.same && !back ? 'wow' : 'n' };
  const ani = happy ? { s: S, head: 'wow', hL: [ax - 110 * m, ky - 120 * m], hR: [ax + 110 * m, ky - 120 * m], bL: -1, bR: 1 } : { s: S, head: angry ? 'worried' : 'n' };
  drawLayer(g, cam, q => { drawPuppet(q, 'bud', stand('bud', bx, ky, budi)); drawPuppet(q, 'ani', stand('ani', ax, ky, ani)); });
  nameTag(g, 'budi', 'Budi', bx, ky - 300, COLB); nameTag(g, 'ani', 'Ani', ax, ky - 300, COLA);
  if (t < T.toMeja + .4) return;
  // the two bars: whole at first, then cut
  const kb = popIn(t, T.toMeja + .4, .25); g.save(); g.translate(BX, (BY + AY) / 2); g.scale(kb, kb); g.translate(-BX, -(BY + AY) / 2);
  const ownA = 4, flying = t > T.stack;
  chocBar(g, BX, BY, BW, BH, t > T.budiGet ? 2 : 1, 1, t, t > T.budiGet ? { from: 1, to: 2, t0: T.budiGet } : null);
  const A = chocBar(g, BX, AY, BW, BH, t > T.aniGet ? 8 : 1, t > T.aniGet ? 4 : 1, t, t > T.aniGet ? { from: 1, to: 8, t0: T.aniGet } : null, flying ? i => i < ownA : null);
  if (flying) for (let i = 0; i < ownA; i++) { const u = EASE.io(clamp((t - T.stack - i * .15) / .7, 0, 1)), px = A.x0 + i * (A.pw + A.gap);
    piece(g, px, AY - BH / 2 - (AY - BY) * u - Math.sin(Math.PI * u) * 60, A.pw, BH, true); }
  g.restore();
  if (t > T.budiGet) popRich(g, 'm-fb', [['F{1}{2}', COLB]], cx - 330, BY + 27, 90, t, T.budiGet + .4);
  if (t > T.aniGet) popRich(g, 'm-fa', [['F{4}{8}', COLA]], cx - 330, AY + 27, 90, t, T.aniGet + .4);
  if (angry && t > T.protest) { const k = popIn(t, T.protest, .25); g.save(); g.translate(cx - 20, cy - 130); g.scale(k, k); bubble(g, 'm-adil', 0, 0, 380, 110, [['Nggak adil!', RED]], 56, [-150, -190]); g.restore(); }
  if (t > T.same && !back) stampWord(g, BX, AY, -4, t, T.same, 'SAMA BANYAK!', 62, GRN);
  if (happy) { const k = popIn(t, T.happy, .25); g.save(); g.translate(cx - 20, cy - 130); g.scale(k, k); bubble(g, 'm-ok', 0, 0, 360, 110, [['Sama banyak!', GRN]], 54, [-150, -190]); g.restore(); }
}

// ---------------------------------------------------------------- why the numbers change: cut every piece in two
function cutScene(g, t) {
  const [x, Y] = P.cut; if (t < T.toCut) return;
  pill(g, 'c-pill', 'PECAHAN SENILAI', x, Y - 700, 44, '#2D5F8A');
  if (t > T.def1) popRich(g, 'c-d1', [['jumlahnya ', C.ink], ['sama', GRN], [',', C.ink]], x, Y - 600, 62, t, T.def1);
  if (t > T.def2) popRich(g, 'c-d2', [['cara memotongnya ', C.ink], ['beda', RED]], x, Y - 515, 62, t, T.def2);
  if (t < T.bar) return;
  const n = t > T.cut2 ? 8 : t > T.cut1 ? 4 : 2, cut = t > T.cut2 ? { from: 4, to: 8, t0: T.cut2 } : t > T.cut1 ? { from: 2, to: 4, t0: T.cut1 } : null;
  const kb = popIn(t, T.bar, .25); g.save(); g.translate(x, Y - 300); g.scale(kb, kb); chocBar(g, 0, 0, 720, 190, n, n / 2, t, cut); g.restore();
  // 1/2 → 2/4 → 4/8 with ×2 on the top and on the bottom
  const pulse = t > T.why && t < T.why + 2.4 ? 1 + .12 * Math.abs(Math.sin((t - T.why) * 5)) : 1;
  popRich(g, 'c-f1', [['F{1}{2}', COLB]], 230, Y - 15, 110, t, T.bar + .3);
  const arrow = (ax, id, t0) => { if (t < t0) return; const u = clamp((t - t0) / .3, 0, 1); g.save(); g.globalAlpha = u; g.strokeStyle = C.ink; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(ax - 50, Y - 48); g.lineTo(ax + 50, Y - 48); g.lineTo(ax + 34, Y - 60); g.moveTo(ax + 50, Y - 48); g.lineTo(ax + 34, Y - 36); g.stroke(); g.restore();
    g.save(); g.translate(ax, Y - 105); g.scale(pulse, pulse); rich(g, id + 't', [['×2', RED]], 0, 0, 50); g.restore();
    g.save(); g.translate(ax, Y + 35); g.scale(pulse, pulse); rich(g, id + 'b', [['×2', RED]], 0, 0, 50); g.restore(); };
  arrow(385, 'c-a1', T.f2); arrow(695, 'c-a2', T.f3);
  if (t > T.f2) popRich(g, 'c-f2', [['F{2}{4}', YEL]], 540, Y - 15, 110, t, T.f2);
  if (t > T.f3) popRich(g, 'c-f3', [['F{4}{8}', COLA]], 850, Y - 15, 110, t, T.f3);
  // the two counts that both double
  if (t > T.bar + .6) { const a1 = t > T.c2 ? '1 → 2 → 4' : t > T.c1 ? '1 → 2' : '1', a2 = t > T.c2 ? '2 → 4 → 8' : t > T.c1 ? '2 → 4' : '2';
    if (t > T.why) { const u = clamp((t - T.why) / .3, 0, 1); g.save(); g.globalAlpha = u; g.fillStyle = 'rgba(242,182,50,.25)'; g.strokeStyle = YEL; g.lineWidth = 5; g.beginPath(); g.roundRect(150, Y + 95, 780, 175, 18); g.fill(); g.stroke(); g.restore(); }
    popRich(g, 'c-n1', [['potongan Budi: ', C.ink], [a1, COLB]], x, Y + 160, 48, t, T.bar + .6);
    popRich(g, 'c-n2', [['seluruh potongan: ', C.ink], [a2, RED]], x, Y + 235, 48, t, T.bar + .8); }
}

// ---------------------------------------------------------------- the number line: one point, many names — and the trap
function lineScene(g, t) {
  const [x, Y] = P.line; if (t < T.toLine) return;
  const X0 = 140, X1 = 940, LY = Y - 120, px = f => X0 + (X1 - X0) * f, trap = t > T.trap;
  g.save(); g.strokeStyle = C.ink; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(X0 - 20, LY); g.lineTo(X1 + 20, LY); g.stroke();
  for (let k = 0; k <= 8; k++) { const big = k % 4 === 0; g.lineWidth = big ? 6 : 3; g.beginPath(); g.moveTo(px(k / 8), LY - (big ? 22 : 12)); g.lineTo(px(k / 8), LY + (big ? 22 : 12)); g.stroke(); }
  g.restore();
  rich(g, 'l-0', [['0', C.ink]], px(0), LY + 75, 52); rich(g, 'l-1', [['1', C.ink]], px(1), LY + 75, 52);
  const fade = trap ? 1 - clamp((t - T.trap) / .4, 0, 1) : 1;
  if (fade > 0) { g.save(); g.globalAlpha = fade;
    [['F{1}{2}', COLB, T.d1, -250, Y - 430], ['F{2}{4}', YEL, T.d2, 0, Y - 500], ['F{4}{8}', COLA, T.d3, 250, Y - 430]].forEach(([f, col, t0, dx, ly], i) => { if (t < t0) return;
      const u = EASE.io(clamp((t - t0 - .2) / .5, 0, 1)), sx = px(.5) + dx, sy = ly + 55, ex = px(.5), ey = LY - 28;
      g.save(); g.strokeStyle = col; g.lineWidth = 5; g.lineCap = 'round'; g.setLineDash([12, 9]); g.beginPath(); g.moveTo(sx, sy);
      const qx = lerp(sx, (sx + ex) / 2, u), qy = lerp(sy, (sy + ey) / 2 + 20, u), rx = lerp(sx, ex, u), ry = lerp(sy, ey, u); g.quadraticCurveTo(qx, qy, rx, ry); g.stroke(); g.restore();
      popRich(g, 'l-f' + i, [[f, col]], sx, ly, 100, t, t0); });
    if (t > T.name) popRich(g, 'l-name', [['satu bilangan, ', C.ink], ['banyak nama', GRN]], x, Y + 70, 54, t, T.name);
    g.restore(); }
  if (t > T.d1) { g.save(); g.fillStyle = trap ? GRN : RED; g.beginPath(); g.arc(px(.5), LY, 16, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke(); g.restore(); }
  if (!trap) return;
  const ruled = t > T.rule;
  if (t > T.trap + .4 && !ruled) pill(g, 'l-ide', 'IDE BUDI', x, Y - 700, 46, RED);
  if (ruled) popRich(g, 'l-rule', [['yang boleh: ', C.ink], ['dikali atau dibagi', GRN]], x, Y - 690, 56, t, T.rule);
  if (t > T.tslip) mathSlip(g, 'l-slip', 'F{1 + 1}{2 + 1} = F{2}{3}', x, Y - 560, -1.5, t, T.tslip, { size: 80, dy: 60, bg: '#FBE3DC' });
  rich(g, 'l-h', [['F{1}{2}', GRN]], px(.5) - 10, LY + 100, 80);
  if (t > T.tmove) { const u = EASE.io(clamp((t - T.tmove) / .8, 0, 1)), qx = lerp(px(.5), px(2 / 3), u);
    g.save(); g.strokeStyle = RED; g.lineWidth = 5; g.beginPath(); g.moveTo(px(.5), LY - 30); g.quadraticCurveTo((px(.5) + qx) / 2, LY - 110, qx, LY - 30); g.stroke(); g.restore();
    g.save(); g.fillStyle = RED; g.beginPath(); g.arc(qx, LY, 16, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke(); g.restore();
    if (u >= 1) popRich(g, 'l-t', [['F{2}{3}', RED]], px(2 / 3) + 25, LY + 100, 80, t, T.tmove + .8); }
  // chocolate check: the same bar as 2 pieces (1 kept) and as 3 pieces (2 kept)
  const BX = 620, BW = 540, BH = 84;
  if (t > T.choc) { const k = popIn(t, T.choc, .3); g.save(); g.translate(BX, Y - 390); g.scale(k, k); chocBar(g, 0, 0, BW, BH, 2, 1, t); g.restore();
    popRich(g, 'l-c1', [['F{1}{2}', GRN]], 255, Y - 364, 64, t, T.choc); }
  if (t > T.choc + .5) { const k = popIn(t, T.choc + .5, .3); g.save(); g.translate(BX, Y - 290); g.scale(k, k); chocBar(g, 0, 0, BW, BH, 3, 2, t); g.restore();
    popRich(g, 'l-c2', [['F{2}{3}', RED]], 255, Y - 264, 64, t, T.choc + .5); }
  if (t > T.more) { const u = clamp((t - T.more) / .4, 0, 1), hx = BX;
    g.save(); g.strokeStyle = RED; g.lineWidth = 5; g.setLineDash([12, 8]); g.beginPath(); g.moveTo(hx, Y - 450); g.lineTo(hx, Y - 450 + 220 * u); g.stroke(); g.restore();
    if (u >= 1) { g.save(); g.fillStyle = 'rgba(200,70,58,.30)'; const pw = (BW - 12) / 3; g.fillRect(hx, Y - 290 - BH / 2, BX - BW / 2 + 2 * pw + 6 - hx, BH); g.restore(); } }
  if (t > T.wrong) stampWord(g, 600, Y + 200, -5, t, T.wrong, 'SALAH!', 66);
  if (t > T.more + .4) popRich(g, 'l-more', [['lebih banyak!', RED]], 600, Y + 85, 54, t, T.more + .4);

}

// ---------------------------------------------------------------- challenge and CTA
function bonusCard(g, t) {
  const [x, y] = P.bonus; card(g, PAT.bonus, x, y, -1.5, t, T.bonus - .2);
  onCard(g, x, y, -1.5, t, T.bonus - .2, () => {
    pill(g, 'b-pill', 'TANTANGAN', 0, -290, 44, RED);
    rich(g, 'b-1', [['F{3}{4}', YEL], [' = ', C.ink], ['F{?}{12}', RED]], 0, -20, 150);
    const k = t > T.comment ? 1 + .06 * Math.exp(-(t - T.comment) * 4) * Math.sin((t - T.comment) * 18) : 1;
    g.save(); g.translate(0, 150); g.scale(k, k); rich(g, 'b-2', [['tulis ', C.ink], ['angkanya saja', RED]], 0, 0, 58); g.restore();
    rich(g, 'b-3', [['di komentar ↓', C.ink]], 0, 240, 54);
  });
}
function ctaCard(g, t) {
  const [x, y] = P.cta; card(g, PAT.cta, x, y, 1.2, t, T.cta);
  onCard(g, x, y, 1.2, t, T.cta, () => {
    pill(g, 'c-pill2', 'FOLLOW', 0, -200, 44, '#2D5F8A');
    rich(g, 'c-1', [['Follow', RED]], 0, -70, 96);
    rich(g, 'c-2', [['untuk matematika', C.ink]], 0, 40, 56);
    rich(g, 'c-3', [['sehari-hari lainnya!', C.ink]], 0, 130, 56);
  });
}
