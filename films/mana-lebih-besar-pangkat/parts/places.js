
// ---------------------------------------------------------------- powers in Lilita: parts may hold 'P{base}{exp}'
const isP = s => /^P\{.*\}\{.*\}$/.test(s);
function richP(g, id, parts, x, y, size, align = 'center') {
  g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const es = size * .56, meas = s => { if (isP(s)) { const [, b, e] = s.match(/^P\{(.*)\}\{(.*)\}$/); g.font = `${size}px Lilita`; const wb = g.measureText(b).width; g.font = `${es}px Lilita`; return wb + g.measureText(e).width + size * .04; } g.font = `${size}px Lilita`; return g.measureText(s).width; };
  const ws = parts.map(([s]) => meas(s)), tw = ws.reduce((a, b) => a + b, 0);
  const lx = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x; let cx = lx;
  const put = (s, px, py, sz, col) => { g.font = `${sz}px Lilita`; if (col && col !== C.ink) { g.lineJoin = 'round'; g.lineWidth = sz * .14; g.strokeStyle = C.ink; g.strokeText(s, px, py); } g.fillStyle = col || C.ink; g.fillText(s, px, py); };
  parts.forEach(([s, col], i) => {
    if (isP(s)) { const [, b, e] = s.match(/^P\{(.*)\}\{(.*)\}$/); put(b, cx, y, size, col); g.font = `${size}px Lilita`; put(e, cx + g.measureText(b).width + size * .04, y - size * .42, es, col); }
    else put(s, cx, y, size, col);
    cx += ws[i];
  });
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  noteText(g, id, parts.map(([s]) => isP(s) ? s.replace(/^P\{(.*)\}\{(.*)\}$/, (m, b, e) => b + [...e].map(c => SUP[c] || c).join('')) : s).join(''), lx, y - size * .95, lx + tw, y + size * .3);
  g.restore(); return tw;
}
function popRichP(g, id, parts, x, y, size, t, t0) { const k = popIn(t, t0, .22); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); richP(g, id, parts, 0, 0, size); g.restore(); }
const fmt = n => n.toLocaleString('id-ID');
const SYp = (Y, sy) => Y - 960 + sy;
const GREY = '#A79C8C';

// ---------------------------------------------------------------- hook (frame 1 = thumbnail)
function hookCard(g, t) {
  drawCard(g, PAT.hook, { c: P.hook, rot: -1.2, h: 0 });
  g.save(); g.translate(...P.hook); g.rotate(-1.2 * D2R);
  pill(g, 'h-pill', 'MANA LEBIH BESAR?', 0, -285, 44, RED);
  const k = 1 + .05 * Math.sin(Math.max(0, t) * 7) * Math.exp(-Math.max(0, t) * .6);
  g.save(); g.translate(0, -40); g.scale(k, k); richP(g, 'h-1', [['P{9}{8}', YEL], ['  atau  ', C.ink], ['P{8}{9}', COLB]], 0, 25, 150); g.restore();
  rich(g, 'h-2', [['tanpa kalkulator', C.ink]], 0, 120, 60);
  rich(g, 'h-3', [['mana yang ', C.ink], ['lebih besar?', RED]], 0, 228, 66);
  g.restore();
}

// ---------------------------------------------------------------- ice cream (the prize of the guessing game)
function iceCream(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 8; g.shadowOffsetY = 6;
  g.fillStyle = '#D9A35B'; g.beginPath(); g.moveTo(-42, 0); g.lineTo(42, 0); g.lineTo(0, 120); g.closePath(); g.fill(); g.shadowColor = 'transparent';
  g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
  g.strokeStyle = 'rgba(43,34,25,.35)'; g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 18 - 10, 4); g.lineTo(i * 18 + 22, 60); g.stroke(); }
  for (const [cx, cy, r, col] of [[-22, -18, 30, '#F4B8C8'], [22, -18, 30, '#FBF3DF'], [0, -52, 32, '#8C5A3C']]) { g.fillStyle = col; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); }
  g.fillStyle = RED; g.beginPath(); g.arc(0, -90, 11, 0, 7); g.fill(); g.lineWidth = 4; g.stroke();
  g.restore();
}
function pickCard(g, id, x, y, parts, t, t0, rot) {
  if (t < t0) return; const k = popIn(t, t0, .25); g.save(); g.translate(x, y); g.rotate(rot * D2R); g.scale(k, k);
  g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 10; g.shadowOffsetX = 5; g.shadowOffsetY = 8; g.fillStyle = '#FBF8F0'; g.fillRect(-130, -80, 260, 160); g.shadowColor = 'transparent';
  g.lineWidth = 5; g.strokeStyle = C.ink; g.strokeRect(-130, -80, 260, 160);
  richP(g, id, parts, 0, 40, 96); g.restore();
}

// ---------------------------------------------------------------- Budi and Ani's guessing game (and the callback)
function budiScene(g, t, cam) {
  const [cx, cy] = P.budi, ky = cy + 80, S = .7, m = S / .5, bx = cx - 300, ax = cx + 320, back = t > T.toBack, picks = t < T.toRace + 1;
  const bArm = picks && t > T.bPick, aArm = picks && t > T.aPick;
  drawLayer(g, cam, q => {
    drawPuppet(q, 'bud', stand('bud', bx, ky, back ? (t > T.balas ? { s: S, head: 'shout', hR: [bx + 70 * m, ky - 230 * m], bR: 1 } : { s: S, head: 'n', hR: [bx + 120 * m, ky - 40 * m] })
      : bArm ? { s: S, head: 'shout', hL: [bx - 60 * m, ky - 230 * m], hR: [bx + 60 * m, ky - 230 * m], bL: -1, bR: 1 } : { s: S, head: 'n' }));
    drawPuppet(q, 'ani', stand('ani', ax, ky, back ? (t > T.give + .6 ? { s: S, head: 'wow', hL: [ax - 120 * m, ky - 60 * m], hR: [ax + 110 * m, ky - 120 * m], bR: 1 } : { s: S, head: 'n' })
      : aArm ? { s: S, head: 'n', hL: [ax - 60 * m, ky - 230 * m], hR: [ax + 60 * m, ky - 230 * m], bL: -1, bR: 1 } : { s: S, head: 'n' }));
  });
  if (t < T.bPick) { nameTag(g, 'budi', 'Budi', bx, ky - 290, COLB); nameTag(g, 'ani', 'Ani', ax, ky - 290, COLA); }
  if (picks) { pickCard(g, 'b-c9', bx, cy - 420, [['P{9}{8}', YEL]], t, T.bPick, -3); pickCard(g, 'b-c8', ax, cy - 420, [['P{8}{9}', COLB]], t, T.aPick, 3); }
  // the ice cream: prize in the middle, later handed to Ani
  const vis = t < T.cta - .4 || t > T.out;
  if (t > T.ice && vis) { const k = popIn(t, T.ice, .3), u = EASE.io(clamp((t - T.give) / .8, 0, 1)), x = lerp(cx + 10, ax - 120 * m * .52, u), y = lerp(cy - 330, ky - 60 * m * .5 - 70, u) - Math.sin(Math.PI * u) * 80;
    iceCream(g, x, y, k * lerp(1, .8, u)); }
  if (back && t > T.balas && vis) pickCard(g, 'b-q', bx, cy - 470, [['?', RED]], t, T.balas, -4);
}

// ---------------------------------------------------------------- the race: every step multiply by your own number
const R9 = [9, 81, 729, 6561, 59049, 531441, 4782969, 43046721], R8 = [8, 64, 512, 4096, 32768, 262144, 2097152, 16777216, 134217728];
function raceScene(g, t) {
  const [x, Y] = P.r1, sy = s => SYp(Y, s); if (t < T.toRace - .6) return;
  const at9 = [T.s1, T.s2, T.ff, T.ff + .4, T.ff + .8, T.ff + 1.2, T.ff + 1.6, T.s8], at8 = [T.s1b, T.s2b, T.ff + .2, T.ff + .6, T.ff + 1.0, T.ff + 1.4, T.ff + 1.8, T.s8b, T.s9];
  const n9 = at9.filter(a => t > a).length, n8 = at8.filter(a => t > a).length;
  // track: two asphalt lanes, the 9-lane ends at step 8, the 8-lane at step 9
  const TX = s => 170 + s * 88, L9 = sy(300), L8 = sy(392);
  g.save(); g.fillStyle = '#5B5F63'; g.beginPath(); g.roundRect(110, sy(250), 900, 190, 18); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; g.setLineDash([22, 16]); g.beginPath(); g.moveTo(125, sy(346)); g.lineTo(995, sy(346)); g.stroke(); g.setLineDash([]);
  for (const [lx, ly] of [[TX(8), L9], [TX(9), L8]]) { for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#FBF3DF' : C.ink; g.fillRect(lx + 34 + j * 10, ly - 30 + i * 10, 10, 10); } }
  for (let s = 1; s <= 9; s++) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(TX(s) - 1, sy(258), 2, 174); }
  g.restore();
  const tok = (lx, ly, d, col, bob) => { g.save(); g.translate(lx, ly + bob); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 5; g.fillStyle = col; g.beginPath(); g.arc(0, 0, 32, 0, 7); g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
    g.font = '40px Lilita'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = C.ink; g.fillText(d, 0, 3); g.restore(); };
  const posOf = (arr, n) => { if (n === 0) return TX(0); const a = arr[n - 1], u = EASE.io(clamp((t - a) / .35, 0, 1)); return lerp(TX(n - 1), TX(n), u); };
  tok(posOf(at9, n9), L9, '9', YEL, n9 < 8 && t > T.s1 ? -Math.abs(Math.sin(t * 9)) * 6 : 0);
  tok(posOf(at8, n8), L8, '8', COLB, n8 < 9 && t > T.s1 ? -Math.abs(Math.sin(t * 9 + 1)) * 6 : 0);
  // scoreboard
  const XL = 350, XR = 750, XS = 556, RY = k => sy(560 + (k - 1) * 70), lead = t > T.lead ? 1 + .12 * Math.exp(-(t - T.lead) * 5) * Math.sin((t - T.lead) * 20) : 1;
  g.save(); g.translate(XL, sy(492)); g.scale(lead, lead); richP(g, 'r-h9', [['Budi ', YEL], ['P{9}{8}', YEL]], 0, 0, 50); g.restore();
  richP(g, 'r-h8', [['Ani ', COLB], ['P{8}{9}', COLB]], XR, sy(492), 50);
  g.save(); g.strokeStyle = 'rgba(43,34,25,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(170, sy(514)); g.lineTo(930, sy(514)); g.stroke(); g.restore();
  for (let k = 1; k <= 9; k++) {
    const shown9 = k <= n9, shown8 = k <= n8; if (!shown9 && !shown8 && !(k === 9 && t > T.dash)) continue;
    if (!(k === 9 && t > T.x8 && t < T.s9 + .2)) rich(g, 'r-s' + k, [['' + k, GREY]], XS, RY(k), 34);
    const both = k <= 8 && shown9 && shown8, w9 = both && R9[k - 1] > R8[k - 1];
    if (shown9) popRich(g, 'r-a' + k, [[fmt(R9[k - 1]), both ? (w9 ? YEL : GREY) : YEL]], XL, RY(k), 52, t, at9[k - 1]);
    if (k <= 8 && shown8) popRich(g, 'r-b' + k, [[fmt(R8[k - 1]), both ? (w9 ? GREY : COLB) : COLB]], XR, RY(k), 52, t, at8[k - 1]);
  }
  if (t > T.dash) popRich(g, 'r-a9', [['habis', GREY]], XL, RY(9), 44, t, T.dash);
  if (t > T.x8 && t < T.s9 + .2) popRich(g, 'r-x8', [['× 8', RED]], XS, RY(9), 40, t, T.x8);
  if (t > T.s9) { const k = popIn(t, T.s9, .3); g.save(); g.translate(XR, RY(9)); g.scale(k * 1.12, k * 1.12); rich(g, 'r-b9', [[fmt(R8[8]), GRN]], 0, 0, 52); g.restore(); }
  if (t > T.win) stampWord(g, 560, sy(1238), -4, t, T.win, 'ANI MENANG!', 60, GRN);
}

// ---------------------------------------------------------------- why: the lead is only ×2,5, the extra step is ×8
function bar(g, x, y, w, h, col, u) {
  g.save(); g.fillStyle = col; g.beginPath(); g.roundRect(x, y - h / 2, Math.max(1, w), h, 10); g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
  g.strokeStyle = 'rgba(43,34,25,.35)'; g.lineWidth = 2; for (let i = u; i < w - 4; i += u) { g.beginPath(); g.moveTo(x + i, y - h / 2 + 6); g.lineTo(x + i, y + h / 2 - 6); g.stroke(); } g.restore();
}
function whyCard(g, t) {
  const [x, y] = P.why; card(g, PAT.why, x, y, 1, t, T.toWhy + .4);
  onCard(g, x, y, 1, t, T.toWhy + .4, () => {
    pill(g, 'w-pill', 'KENAPA BISA?', 0, -430, 44);
    const U = 95, X0 = -420;
    if (t > T.barA - .2) { popRich(g, 'w-la', [['keunggulan ', C.ink], ['9', YEL], [' selama 8 langkah', C.ink]], 0, -290, 46, t, T.barA - .2);
      const w = 2.5 * U * EASE.io(clamp((t - T.barA) / .9, 0, 1)); bar(g, X0, -200, w, 70, YEL, U);
      if (t > T.barA + .9) popRich(g, 'w-va', [['× 2,5', YEL]], X0 + 2.5 * U + 95, -182, 56, t, T.barA + .9); }
    if (t > T.barB - .2) { popRich(g, 'w-lb', [['langkah tambahan ', C.ink], ['8', COLB]], 0, -50, 46, t, T.barB - .2);
      const w = 8 * U * EASE.io(clamp((t - T.barB) / 1.1, 0, 1)); bar(g, X0, 40, w, 70, COLB, U);
      if (t > T.barB2) popRich(g, 'w-vb', [['× 8', COLB]], X0 + 8 * U + 75, 58, 56, t, T.barB2); }
    if (t > T.wres) popRichP(g, 'w-r', [['P{8}{9}', COLB], [' menang!', GRN]], 0, 250, 84, t, T.wres);
  });
}

// ---------------------------------------------------------------- is the bigger exponent always the winner? check small numbers
const BADGE = { KALAH: RED, SERI: '#7B6A57', MENANG: GRN };
function tableScene(g, t) {
  const [x, Y] = P.r2, sy = s => SYp(Y, s); if (t < T.q - .3) return;
  popRich(g, 't-q', [['pangkat besar ', C.ink], ['selalu menang?', RED]], x, sy(300), 58, t, T.q);
  if (t > T.t1L - .3) { rich(g, 't-hl', [['pangkat besar', '#7B6A57']], 290, sy(410), 36); rich(g, 't-hr', [['basis besar', '#7B6A57']], 660, sy(410), 36); }
  const row = (k, L, R, tL, tR, tb, badge, ys) => {
    if (t > tL) popRichP(g, 't-l' + k, L, 290, sy(ys), 58, t, tL);
    if (t > tL + .1 && t > tR - .4) popRich(g, 't-v' + k, [['vs', GREY]], 478, sy(ys), 36, t, Math.max(tL, tR - .4));
    if (t > tR) popRichP(g, 't-r' + k, R, 660, sy(ys), 58, t, tR);
    if (t > tb) { const k2 = popIn(t, tb, .3); g.save(); g.translate(895, sy(ys) - 18); g.rotate(-5 * D2R); g.scale(k2, k2); pill(g, 't-b' + k, badge, 0, 0, 32, BADGE[badge]); g.restore(); }
  };
  row(1, [['P{2}{3}', YEL], [' = 8', C.ink]], [['P{3}{2}', COLB], [' = 9', C.ink]], T.t1L, T.t1R, T.t1b, 'KALAH', 530);
  row(2, [['P{2}{4}', YEL], [t > T.t2v ? ' = 16' : '', C.ink]], [['P{4}{2}', COLB], [t > T.t2v ? ' = 16' : '', C.ink]], T.t2, T.t2 + 1.0, T.t2b, 'SERI', 670);
  row(3, [['P{3}{4}', YEL], [' = 81', C.ink]], [['P{4}{3}', COLB], [' = 64', C.ink]], T.t3L, T.t3R, T.t3b, 'MENANG', 810);
  row(4, [['P{4}{5}', YEL], [' = 1024', C.ink]], [['P{5}{4}', COLB], [' = 625', C.ink]], T.t4, T.t4 + .25, T.t4 + .5, 'MENANG', 950);
  if (t > T.t5) popRich(g, 't-5', [['… dan seterusnya: ', C.ink], ['MENANG', GRN]], x, sy(1080), 46, t, T.t5);
}

// ---------------------------------------------------------------- conclusion
function ruleScene(g, t) {
  const [x, Y] = P.trap, sy = s => SYp(Y, s); if (t < T.toRule) return;
  pill(g, 'k-pill', 'KESIMPULAN', x, sy(290), 44);
  if (t > T.notAll) stampWord(g, x, sy(430), -3, t, T.notAll, 'TIDAK SELALU!', 66, RED);
  if (t > T.exc) popRichP(g, 'k-2', [['angka ', C.ink], ['2', RED], [' itu pengecualian', C.ink]], x, sy(570), 50, t, T.exc);
  if (t > T.cond) { const k = popIn(t, T.cond, .3); g.save(); g.translate(x, sy(820)); g.scale(k, k);
    g.shadowColor = 'rgba(30,20,10,.3)'; g.shadowBlur = 12; g.shadowOffsetX = 6; g.shadowOffsetY = 9; g.fillStyle = '#FBF3DF'; g.beginPath(); g.roundRect(-430, -170, 860, 340, 22); g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = 6; g.strokeStyle = GRN; g.stroke();
    rich(g, 'k-3', [['kalau kedua angka ', C.ink], ['3 atau lebih,', GRN]], 0, -85, 50);
    if (t > T.law) { rich(g, 'k-4', [['angka kecil pangkat angka besar', C.ink]], 0, 5, 48); richP(g, 'k-5', [['contoh: ', GREY], ['P{3}{4}', YEL], [' > ', C.ink], ['P{4}{3}', COLB]], 0, 100, 50); }
    g.restore(); }
  if (t > T.pasti) stampWord(g, x, sy(1080), -4, t, T.pasti, 'PASTI MENANG!', 62, GRN);
}

// ---------------------------------------------------------------- challenge and CTA
function bonusCard(g, t) {
  const [x, y] = P.bonus; card(g, PAT.bonus, x, y, -1.5, t, T.bonus - .2);
  onCard(g, x, y, -1.5, t, T.bonus - .2, () => {
    pill(g, 'b-pill', 'TANTANGAN', 0, -300, 44, RED);
    richP(g, 'b-1', [['P{100}{101}', YEL], ['  atau  ', C.ink], ['P{101}{100}', COLB]], 0, -70, 104);
    rich(g, 'b-0', [['mana yang lebih besar?', C.ink]], 0, 40, 50);
    if (t > T.aturan) popRich(g, 'b-2', [['pakai ', C.ink], ['aturan tadi!', GRN]], 0, 135, 54, t, T.aturan);
    if (t > T.comment) { const k = 1 + .06 * Math.exp(-(t - T.comment) * 4) * Math.sin((t - T.comment) * 18);
      g.save(); g.translate(0, 250); g.scale(k, k); popRich(g, 'b-3', [['tulis ', C.ink], ['100', YEL], [' atau ', C.ink], ['101', COLB], [' di komentar ↓', C.ink]], 0, 0, 48, t, T.comment); g.restore(); }
  });
}
function ctaCard(g, t) {
  const [x, y] = P.cta; card(g, PAT.cta, x, y, 1.2, t, T.cta);
  onCard(g, x, y, 1.2, t, T.cta, () => {
    pill(g, 'c-pill', 'FOLLOW', 0, -200, 44, '#2D5F8A');
    rich(g, 'c-1', [['Follow', RED]], 0, -70, 96);
    rich(g, 'c-2', [['untuk matematika seru', C.ink]], 0, 40, 56);
    rich(g, 'c-3', [['lainnya!', C.ink]], 0, 130, 56);
  });
}
