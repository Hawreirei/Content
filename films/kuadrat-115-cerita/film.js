// HAWREIREI — 115² dalam 2 detik, versi cerita. Suara sama dengan films/kuadrat-115, gambar baru: sepuluh tempat, balok angka yang bergerak. Mesin dan latar: hawreirei-style/cerita.
const LINES = {
  v01: 'Seratus lima belas kuadrat. Bisa dalam dua detik?',
  v02: 'Tutup angka limanya, sisa sebelas.',
  v03: 'Kali dua belas, angka sesudahnya: seratus tiga puluh dua.',
  v04: 'Tempel dua puluh lima... tiga belas ribu dua ratus dua puluh lima!',
  v05: 'Tapi hati-hati, jangan sebelas kali sebelas. Salah! Harus kali dua belas.',
  v06: 'Angka besar juga bisa. Sembilan ratus sembilan puluh lima kuadrat: sembilan puluh sembilan kali seratus, sembilan ribu sembilan ratus.',
  v07: 'Tempel dua puluh lima... sembilan ratus sembilan puluh ribu dua puluh lima!',
  v08: 'Kenapa bisa? Geser satu pita, persegi ini jadi seratus sepuluh kali seratus dua puluh. Sisanya kotak kecil lima kali lima: dua puluh lima.',
  v09: 'Sekarang giliranmu. Seratus dua puluh lima kuadrat.',
  v10: 'Kirim ke temanmu, suruh jawab dalam dua detik!',
};
const SAY = {
  v01: [['115^{2}.', 0], ['Bisa dalam 2 detik?', 4]], v02: [['Tutup angka 5-nya,', 0], ['sisa 11.', 3]], v03: [['Kali 12, angka sesudahnya:', 0], ['132.', 5]], v04: [['Tempel 25…', 0], ['13.225!', 4]],
  v05: [['Tapi hati-hati, jangan 11 × 11.', 0], ['Salah!', 6], ['Harus kali 12.', 7]], v06: [['Angka besar juga bisa.', 0], ['995^{2}:', 4], ['99 × 100,', 10], ['9.900.', 15]], v07: [['Tempel 25…', 0], ['990.025!', 4]],
  v08: [['Kenapa bisa?', 0], ['Geser satu pita,', 2], ['persegi ini jadi 110 × 120.', 5], ['Sisanya kotak kecil 5 × 5:', 14], ['25.', 20]], v09: [['Sekarang giliranmu.', 0], ['125^{2}.', 2]], v10: [['Kirim ke temanmu,', 0], ['suruh jawab dalam 2 detik!', 3]],
};
const GAP = {};
const waktu = e => ({ tutup: at('v02') - .5, batu: at('v03') - .45, tempel: at('v04') - .5, jebak: at('v05') - .45, besar: at('v06') - .5, puncak: at('v07') - .5, bukti: at('v08') - .5, giliran: at('v09') - .5, kirim: at('v10') - .5, btn: e('v10') + .15, tap: e('v10') + .95 });
const adegan = () => [['soal', -9], ...['tutup', 'batu', 'tempel', 'jebak', 'besar', 'puncak', 'bukti', 'giliran', 'kirim'].map(k => [k, T[k]])];
const guncang = () => [[at('v04', 3) + .2, 12], [at('v05', 6), 11], [at('v06', 4), 8], [at('v06', 6), 8], [at('v06', 8), 10], [at('v07', 3) + .2, 14], [at('v09', 2), 6]];
const NIL = '#3E7CB1';

// ---- number blocks: [text, colour, size factor, baseline lift]. A row knows where each block sits, so blocks can hop, fall, or be covered one by one.
const wBlok = (g, s, h) => { g.font = `${h * .84}px Lilita`; return s === '×' || s === '=' || s === '.' ? g.measureText(s).width + h * .12 : Math.max(h * .84, g.measureText(s).width + h * .36); };
function blok(g, s, x, y, h, col = CREAM, rot = 0, k = 1) {
  if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); const w = wBlok(g, s, h), bare = '×=.'.includes(s); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  if (bare) { g.lineJoin = 'round'; g.strokeStyle = CREAM; g.lineWidth = h * .14; g.strokeText(s, 0, h * .3); g.fillStyle = C.ink; g.fillText(s, 0, h * .3); g.restore(); return; }
  g.fillStyle = 'rgba(20,10,10,.3)'; g.beginPath(); g.roundRect(-w / 2, -h / 2 + h * .09, w, h, h * .17); g.fill(); g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = h * .045; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h * .17); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.roundRect(-w / 2 + h * .07, -h / 2 + h * .06, w - h * .14, h * .13, h * .06); g.fill(); g.fillStyle = col === CREAM || col === YEL ? C.ink : CREAM; g.fillText(s, 0, h * .3); g.restore();
}
function tata(g, L, cx, h, gap = .07) { const ws = L.map(([s, , f = 1]) => wBlok(g, s, h * f)), tot = ws.reduce((a, b) => a + b, 0) + gap * h * (L.length - 1); let x = cx - tot / 2; return ws.map(w => { const c = x + w / 2; x += w + gap * h; return c; }); }
function baris(g, L, cx, y, h, t, fn, gap) {   // fn(i) → { k, dx, dy, r }
  const X = tata(g, L, cx, h, gap); L.forEach(([s, col, f = 1, up = 0], i) => { const q = fn ? fn(i) || {} : {}; blok(g, s, X[i] + (q.dx || 0), y - up * h + (q.dy || 0), h * f, col, (q.r || 0) + .025 * Math.sin(t * 2 + i * 1.7), q.k ?? 1); }); return X;
}
const jatuh = (t, t0, d = .38, from = 900) => { const u = clamp((t - t0 + d) / d, 0, 1); return { k: u > 0 ? 1 : 0, dy: -from * (1 - u * u) + (t > t0 ? -60 * Math.abs(Math.sin((t - t0) * 9)) * Math.exp(-(t - t0) * 6) : 0), r: (1 - u) * .7 }; };   // lands exactly at t0
const lompat = (t, t0, h = 70, d = .4) => -h * pulse(t, t0, d);
function saput(g, x, y, h, t, t0) {   // the blue cloth that covers a 5
  const u = clamp((t - t0 + .3) / .3, 0, 1); if (u <= 0) return; const e = u * u, q = t > t0 ? .12 * Math.exp(-(t - t0) * 7) * Math.sin((t - t0) * 30) : 0; g.save(); g.translate(x + 260 * (1 - e), y - 700 * (1 - e)); g.rotate(-.08 + (1 - e) * 1.2); g.scale(1 + q, 1 - q); kainBiru(g, h * 1.16); g.restore();
}
function kainBiru(g, h) { g.fillStyle = 'rgba(20,10,10,.28)'; g.beginPath(); g.roundRect(-h * .47, -h * .44, h * .94, h, h * .06); g.fill(); g.fillStyle = NIL; g.strokeStyle = C.ink; g.lineWidth = h * .04; g.beginPath(); g.moveTo(-h * .47, -h * .5); g.lineTo(h * .47, -h * .5); g.lineTo(h * .47, h * .44); for (let i = 0; i < 5; i++) g.quadraticCurveTo(h * (.47 - .188 * (i + .5)), h * .56, h * (.47 - .188 * (i + 1)), h * .44); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc((i % 3 - 1) * h * .28, (Math.floor(i / 3) - 1) * h * .28 - h * .03, h * .055, 0, 7); g.fill(); } }
function tempel25(g, x, y, h, t, a, b, sx, sy) {   // the cloth flies in, turns over and is a 25; lands at b
  if (t < a) return; const u = clamp((t - a) / (b - a), 0, 1), e = EASE.io(u), f = Math.cos(Math.PI * Math.min(1, u * 1.25)), q = t > b ? .14 * Math.exp(-(t - b) * 7) * Math.sin((t - b) * 28) : 0;
  g.save(); g.translate(lerp(sx, x, e), lerp(sy, y, e) - 260 * Math.sin(Math.PI * u)); g.rotate((1 - e) * 1.4); g.scale(Math.max(.04, Math.abs(f)) * (1 + .5 * Math.sin(Math.PI * u) + q), 1 + .5 * Math.sin(Math.PI * u) - q); if (f > 0) kainBiru(g, h * 1.1); else blok(g, '25', 0, 0, h, NIL); g.restore();
}
function stopwatch(g, x, y, r, t, t0, k = 1) {   // runs two seconds from t0
  if (k <= 0) return; const u = clamp((t - t0) / 2, 0, 1); g.save(); g.translate(x, y); g.rotate(.05 * Math.sin(t * 22) * (u > 0 && u < 1)); g.scale(k, k); g.strokeStyle = C.ink; g.lineWidth = r * .07; g.fillStyle = RED; g.beginPath(); g.roundRect(-r * .2, -r * 1.42, r * .4, r * .34, r * .08); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, r * 1.12, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#FFFDF6'; g.beginPath(); g.arc(0, 0, r * .88, 0, 7); g.fill(); g.stroke();
  g.fillStyle = YEL; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * .84, -Math.PI / 2, -Math.PI / 2 + u * 6.2832); g.fill(); g.lineWidth = r * .05; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(Math.cos(a) * r * .72, Math.sin(a) * r * .72); g.lineTo(Math.cos(a) * r * .82, Math.sin(a) * r * .82); g.stroke(); } g.fillStyle = C.ink; g.font = `${r * .95}px Lilita`; g.textAlign = 'center'; g.fillText('2', 0, r * .34); g.restore();
}
function taplak(g, c, base = '#F7F3E3') { g.fillStyle = base; g.fillRect(-900, -900, 2900, 3800); g.fillStyle = c; for (let i = -7; i < 16; i++) { g.fillRect(i * 140, -900, 70, 3800); g.fillRect(-900, i * 140, 2900, 70); } }

// 1. classroom: the question stands there from the first frame
function soalScene(g, t) {
  const b = at('v01', 4) - .1, s = shot(t, [[-9, 540, 760, 1.1, -2, 0], [.1, 540, 800, 1, 0, 1], [at('v01', 1), 540, 740, 1.08, 2, .6], [b, 540, 800, 1, -2, .35], [at('v01', 7) + .2, 500, 800, 1.06, 2, .5]]); kelas(g, s, t);
  lay(g, s, 1, () => { kid(g, 'budi_' + (t > at('v01', 7) + .2 ? 'wow' : t > b ? 'scratch' : 'think'), 215, 1240, 560, t, t > b ? b : .1, 0); kid(g, 'ani_' + (t > b ? 'idea' : 'cheer'), 865, 1240, 560, t, b, 1.3, { jump: says(t, 'v01', 4) }); bangku(g); stopwatch(g, 540, 885, 125, t, at('v01', 6), popIn(t, b + .05, .25));
    baris(g, [['1', CREAM], ['1', CREAM], ['5', RED], ['2', YEL, .5, .32]], 540, 475, 240, t, i => ({ dy: lompat(t, at('v01', [0, 1, 2, 3][i]), 60), r: .1 * pulse(t, at('v01', i), .4) })); });
  if (t > b) popRich(g, 'a-1', [['dalam ', C.ink], ['2 DETIK?', RED]], 540, 262, 112, t, b);
}
// 2. on the cloth: cover the 5, eleven is left
function tutupScene(g, t) {
  const c = at('v02', 1), q = at('v02', 3) - .1, X = tata(g, [['1'], ['1'], ['5'], ['2', 0, .5]], 540, 270), s = shot(t, [[0, 540, 760, 1.25, 5, 0], [T.tutup + .1, 560, 740, 1.08, -4, .5], [q, 500, 760, 1.13, 4, .4]]), L = [['1', YEL], ['1', YEL], ['5', RED], ['2', CREAM, .5, .32]];
  lay(g, s, 1, () => { taplak(g, 'rgba(94,154,130,.42)'); baris(g, L, 540, 560, 270, t, i => i < 2 ? { dy: lompat(t, at('v02', 4) + i * .12, 80), k: 1 + .1 * pulse(t, at('v02', 4) + i * .12, .5) } : i === 3 ? { k: 1 - clamp((t - c - .1) / .2, 0, 1) } : {}); saput(g, X[2], 560, 270, t, c + .1);
    kid(g, 'ani_' + (t > c ? 'give' : 'idea'), 790, 1290, 430, t, c, 1.3, { jump: 8 }); kid(g, 'budi_' + (t > q ? 'wow' : 'think'), 290, 1290, 430, t, q, 0, { jump: 5 }); });
  if (t > q) popRich(g, 'b-1', [['Sisa ', C.ink], ['11', RED]], 540, 290, 140, t, at('v02', 4) - .05);
}
// 3. garden stepping stones: the number after 11 is one hop away
function batuScene(g, t) {
  const h = at('v03', 3), j = at('v03', 5) - .08, P = [190, 500, 810], u = EASE.io(clamp((t - h) / .55, 0, 1)), bx = lerp(P[0], P[1], u), by = 1135 - 110 * Math.sin(Math.PI * u), s = shot(t, [[0, 540, 900, 1.25, 5, 0], [T.batu + .1, 490, 940, 1.08, -3, .6], [h - .1, 560, 940, 1.1, 3, .5], [j, 540, 930, 1.02, 0, .4]]); taman(g, s, t, .15);
  lay(g, s, 1, () => { P.forEach((x, i) => { g.fillStyle = 'rgba(30,40,20,.3)'; g.beginPath(); g.ellipse(x, 1172, 140, 44, 0, 0, 7); g.fill(); g.fillStyle = i === 1 && u >= 1 ? '#F7D98A' : '#CFC6B4'; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.ellipse(x, 1150, 138, 46, 0, 0, 7); g.fill(); g.stroke(); blok(g, String(11 + i), x, 1255, 112, [YEL, RED, CREAM][i], 0, 1 + .15 * pulse(t, i ? h + .5 : T.batu + .5, .4) * (i < 2)); });
    kid(g, 'ani_' + (t > h + .5 ? 'cheer' : 'idea'), 850, 1140, 400, t, h + .5, 1.3); kid(g, 'budi_' + (u > 0 && u < 1 ? 'wow' : t > j ? 'cheer' : u >= 1 ? 'idea' : 'idle'), bx, by, 400, t, h + .55, 0, { jump: 3 });
    for (let i = 0; i < 7; i++) if (u > 0) { const q = i / 6; if (q < u) { g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(lerp(P[0], P[1], q), 1100 - 110 * Math.sin(Math.PI * q), 8, 0, 7); g.fill(); } } });
  baris(g, [['11', YEL], ['×', 0], ['12', RED], ['=', 0], ['132', GRN]], 540, 370, 165, t, i => ({ k: popIn(t, [T.batu + .35, at('v03', 0), at('v03', 1), j, j][i], .22), dy: i === 4 ? lompat(t, j + .1, 50) : 0 }), .1);
}
// 4. the cloth comes back as 25
function tempelScene(g, t) {
  const a = at('v04', 0), b = at('v04', 3) + .2, r = at('v04', 4) - .05, h = 200, L = [['1', GRN], ['3', GRN], ['2', GRN], ['25', NIL]], X = tata(g, L, 540, h), Z = [['1', GRN], ['3', GRN], ['.', 0], ['2', GRN], ['2', NIL], ['5', NIL]], s = shot(t, [[0, 540, 760, 1.25, -5, 0], [T.tempel + .1, 480, 720, 1.1, 3, .5], [a, 550, 740, 1.08, -3, .5], [r, 540, 800, 1, 0, .35], [r + 1.3, 540, 790, 1.03, 1.5, .8]]); latar(g, s, '#E9B44C'); hud(g, () => rays(g, 540, 620, t, '#FFF1B8', t > r ? .55 : .25));
  lay(g, s, 1, () => { kid(g, 'budi_' + (t > r ? 'cheer' : 'wow'), 240, FLOOR, 500, t, r, 0, { jump: t > r ? 20 : 4 }); kid(g, 'ani_' + (t > r ? 'cheer' : 'give'), 840, FLOOR, 500, t, r, 1.3, { jump: t > r ? 20 : 4 });
    if (t < r) { baris(g, L.slice(0, 3).concat([['25', NIL]]), 540, 580, h, t, i => i < 3 ? { k: popIn(t, T.tempel + .25 + i * .08, .2), dx: t > b ? -14 * Math.exp(-(t - b) * 6) * Math.cos((t - b) * 30) : 0 } : { k: 0 }); tempel25(g, X[3], 580, h, t, a, b, 1150, 1000); }
    else { baris(g, Z, 540, 560, 188, t, i => ({ dy: lompat(t, r + i * .07, 90), k: 1 + .12 * pulse(t, r + i * .07, .4) })); } });
  if (t > r) { popRich(g, 'd-1', [['115', C.ink], ['² ', RED], ['=', C.ink]], 540, 330, 130, t, r); flecks(g, t, r, [540, 560], [YEL, RED, COLB, CREAM], 50, 2); }
}
// 5. the trap under the lamp
function jebakScene(g, t) {
  const w = at('v05', 6), f = at('v05', 7) - .05, n = at('v05', 9), s = shot(t, [[0, 540, 800, 1.25, -4, 0], [T.jebak + .1, 540, 800, 1, 0, .6], [at('v05', 3) - .1, 540, 700, 1.1, 3, .4], [w, 540, 740, 1.16, -5, .15], [f, 540, 760, 1.02, 0, .4]]); sorot(g, s, t, t > n ? 1.2 : .9);
  lay(g, s, 1, () => { if (t < f) kid(g, 'budi_' + (t > w ? 'sad' : 'think'), 540, FLOOR, 520, t, t > w ? w : 0, 0); else { kid(g, 'budi_' + (t > n ? 'idea' : 'sad'), 370, FLOOR, 500, t, n, 0); kid(g, 'ani_idea', 730, FLOOR, 500, t, f, 1.3, { jump: 12 }); }
    const u = clamp((t - f) / .6, 0, 1), L = [['11', YEL], ['×', 0], ['11', RED]], X = tata(g, L, 540, 210, .1); baris(g, L, 540, 560, 210, t, i => i === 2 && u > 0 ? { k: u < 1 ? 1 : 0, dx: 700 * u, dy: 900 * u * u - 200 * u, r: 5 * u } : { k: popIn(t, at('v05', [3, 4, 5][i]) - .05, .2) }, .1); if (t > n - .4) { const q = jatuh(t, n, .35); blok(g, '12', X[2], 560 + q.dy, 210, GRN, q.r, q.k); } });
  if (t < f) stampel(g, 'e-1', 'SALAH!', 540, 575, 190, t, w, RED); if (t < at('v05', 3) - .1) popRich(g, 'e-2', [['Hati-', CREAM], ['HATI!', YEL]], 540, 420, 150, t, at('v05', 1)); if (t > n) { popRich(g, 'e-3', [['Kali ', CREAM], ['12!', YEL]], 540, 340, 130, t, n); flecks(g, t, n, [670, 560], [YEL, GRN, CREAM], 26, 1.4); }
}
// 6. night: a number bigger than the two of them
function besarScene(g, t) {
  const A = [at('v06', 4), at('v06', 6), at('v06', 8), at('v06', 9)], c = at('v06', 9) + .45, m = at('v06', 10) - .05, r = at('v06', 15) - .05, L = [['9', YEL], ['9', YEL], ['5', RED], ['2', CREAM, .5, .32]], X = tata(g, L, 540, 260), s = shot(t, [[0, 540, 800, 1.3, 4, 0], [T.besar + .1, 540, 900, 1.25, -2, .7], [A[0] - .25, 540, 780, 1, 0, .35], [c - .15, 570, 740, 1.09, 3, .35], [m, 540, 780, 1, -2, .4], [r, 540, 780, 1.03, 1.5, .5]]); warung(g, s, t, 1);
  lay(g, s, 1, () => { kid(g, 'budi_' + (t > r ? 'cheer' : t > A[0] ? 'wow' : 'think'), 290, FLOOR, 400, t, t > r ? r : A[0], 0, { jump: t > A[0] ? 12 : 4 }); kid(g, 'ani_' + (t > r ? 'cheer' : t > A[0] ? 'wow' : 'idea'), 790, FLOOR, 400, t, t > r ? r : A[0], 1.3, { jump: 8 });
    baris(g, L, 540, 410, 260, t, i => i === 3 ? { k: popIn(t, A[3], .2) * (1 - clamp((t - c) / .2, 0, 1)) } : jatuh(t, A[i])); saput(g, X[2], 410, 260, t, c);
    baris(g, [['99', YEL], ['×', 0], ['100', RED], ['=', 0], ['9.900', GRN]], 540, 690, 118, t, i => ({ k: popIn(t, [m, at('v06', 13), at('v06', 14), r, r][i], .22), dy: i === 4 ? lompat(t, r + .1, 50) : 0 }), .1); });
  if (t < A[0] - .3) popRich(g, 'f-1', [['Angka ', CREAM], ['BESAR?', YEL]], 540, 330, 130, t, at('v06', 0)); if (t > r) flecks(g, t, r, [780, 690], [YEL, GRN, CREAM], 24, 1.3);
}
// 7. the second peak: fireworks
function puncakScene(g, t) {
  const a = at('v07', 0), b = at('v07', 3) + .2, r = at('v07', 4) - .05, h = 190, L = [['9900', GRN], ['25', NIL]], X = tata(g, L, 540, h), Z = [['9', GRN], ['9', GRN], ['0', GRN], ['.', 0], ['0', GRN], ['2', NIL], ['5', NIL]], s = shot(t, [[0, 540, 760, 1.3, 5, 0], [T.puncak + .1, 500, 740, 1.08, -3, .5], [a, 550, 750, 1.06, 3, .5], [r, 540, 800, 1, 0, .35], [r + 1.4, 540, 790, 1.03, -1.5, .9]]); latar(g, s, '#4B3A86'); hud(g, () => rays(g, 540, 600, t, '#B9A4FF', t > r ? .4 : .18)); if (t > r) bintang(g, t, 26, 540, 560, 620);
  lay(g, s, 1, () => { host(g, t > r ? 'cheer' : 'neutral', 540, FLOOR, 560, t); kid(g, 'budi_' + (t > r ? 'cheer' : 'wow'), 210, FLOOR, 440, t, r, 0, { jump: t > r ? 24 : 4 }); kid(g, 'ani_' + (t > r ? 'cheer' : 'give'), 870, FLOOR, 440, t, r, 1.3, { jump: t > r ? 24 : 4 });
    if (t < r) { baris(g, L, 540, 540, h, t, i => i ? { k: 0 } : { k: popIn(t, T.puncak + .25, .25), dx: t > b ? -16 * Math.exp(-(t - b) * 6) * Math.cos((t - b) * 30) : 0 }); tempel25(g, X[1], 540, h, t, a, b, 1150, 1000); } else baris(g, Z, 540, 500, 152, t, i => ({ dy: lompat(t, r + i * .07, 90), k: 1 + .12 * pulse(t, r + i * .07, .4) })); });
  if (t > r) { popRich(g, 'g-1', [['995', CREAM], ['² ', YEL], ['=', CREAM]], 540, 320, 130, t, r); for (const [d, x, y] of [[0, 540, 500], [.45, 220, 380], [.8, 860, 420], [1.3, 540, 300]]) flecks(g, t, r + d, [x, y], [YEL, RED, COLB, CREAM], 34, 1.7); }
}
// 8. the proof, to scale: 115 × 115 becomes 110 × 120 and a 5 × 5
function buktiScene(g, t) {
  const U = 4.9, B = 110 * U, e = 5 * U, x0 = 540 - 57.5 * U, y0 = 400, mv = at('v08', 2) + .25, ne = at('v08', 5) - .1, w1 = at('v08', 8), w2 = at('v08', 11), ko = at('v08', 14) - .1, du = at('v08', 20) - .05, u = EASE.io(clamp((t - mv) / 1.35, 0, 1)), cx = x0 + B + e / 2, cy = y0 + B + e / 2, cyu = lerp(0, 1, EASE.io(clamp((t - ko - .15) / .5, 0, 1)));
  const s = shot(t, [[0, 540, 760, 1.2, -6, 0], [T.bukti + .1, 540, 760, 1, 0, .7], [at('v08', 2) - .35, 510, 790, 1.12, -3, .4], [mv + .7, 540, 770, 1.1, 2, .6], [ne, 540, 760, 1.03, 0, .5], [ko, cx - 90, cy - 60, 1.7, -3, .4], [du + .7, 540, 760, 1.03, 0, .5]]);
  lay(g, s, 1, () => { taplak(g, 'rgba(232,160,120,.35)', '#FBF1E2'); const k = popIn(t, T.bukti + .25, .3); g.save(); g.translate(540, y0 + B / 2); g.scale(k, k); g.translate(-540, -y0 - B / 2); g.strokeStyle = C.ink; g.lineWidth = 6; g.lineJoin = 'round';
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); }; g.fillStyle = 'rgba(20,10,10,.2)'; g.fillRect(x0 + 8, y0 + 12, B + e, B); R(x0, y0, B + e, B, '#7FB6D9'); g.save(); g.beginPath(); g.rect(x0, y0, B + e, B); g.clip(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(x0 + i * 10 * U, y0); g.lineTo(x0 + i * 10 * U, y0 + B); g.moveTo(x0, y0 + i * 10 * U); g.lineTo(x0 + B + e, y0 + i * 10 * U); g.stroke(); } g.restore();
    g.save(); g.translate(lerp(x0 + B / 2, x0 + B + e * 1.5, u), lerp(y0 + B + e / 2, y0 + B / 2, u) + 130 * Math.sin(Math.PI * u)); g.rotate(-Math.PI / 2 * u); g.scale(1, 1 + .5 * Math.sin(Math.PI * u) + .6 * pulse(t, at('v08', 2) - .2, .5)); R(-B / 2, -e / 2, B, e, YEL); g.restore();
    const z = 1 + 4.2 * cyu; g.save(); g.translate(lerp(cx, cx - 40, cyu), lerp(cy, cy + 75, cyu)); g.rotate(.08 * Math.sin(t * 5) * cyu); g.scale(z, z); g.lineWidth = 6 / z; R(-e / 2, -e / 2, e, e, RED); if (t > du) { const q = popIn(t, du, .2); g.scale(q / z, q / z); g.font = '82px Lilita'; g.textAlign = 'center'; g.fillStyle = CREAM; g.fillText('25', 0, 29); } g.restore(); g.restore();
    kid(g, 'budi_' + (t > du ? 'cheer' : t > mv ? 'wow' : 'scratch'), 170, 1300, 330, t, t > du ? du : mv, 0); kid(g, 'ani_' + (t > du ? 'cheer' : t > mv - .3 ? 'give' : 'idea'), 400, 1300, 330, t, t > du ? du : mv, 1.3, { jump: 8 });
    if (k >= 1) { const on = t > ne, lab = (id, txt, x, y, col, t0) => popRich(g, id, [[txt, col]], x, y, 78, t, t0); if (!on) { lab('h-1', '115', 540, y0 - 22, PEN, T.bukti + .6); lab('h-2', '115', x0 - 84, y0 + B / 2, PEN, T.bukti + .75); } else { lab('h-3', '110', x0 - 84, y0 + B / 2, RED, w1); lab('h-4', '120', 540 + e / 2, y0 - 22, RED, w2); } } });
  if (t < at('v08', 2) - .3) popRich(g, 'h-5', [['KENAPA ', RED], ['bisa?', C.ink]], 540, 265, 130, t, at('v08', 0) - .05); else if (t > w1 && t < ko) popRich(g, 'h-6', [['110 ', RED], ['× ', C.ink], ['120', RED]], 540, 265, 130, t, w1); else if (t > at('v08', 17) && t < du + .7) popRich(g, 'h-7', [['5 × 5', RED], [t > du ? ' = 25' : '', C.ink]], 650, 1275, 120, t, at('v08', 17)); else if (t > du + 1.2) popRich(g, 'h-8', [['13.200 ', PEN], ['+ ', C.ink], ['25', RED]], 540, 245, 116, t, du + 1.2);
}
// 9. late afternoon: your turn
function giliranScene(g, t) {
  const A = [2, 3, 5, 6].map(k => at('v09', k)), s = shot(t, [[0, 540, 760, 1.5, -5, 0], [T.giliran + .1, 540, 790, 1.12, 3, .7], [A[0] - .3, 540, 800, 1, 0, .35], [A[3] + .5, 540, 790, 1.04, -2, .8]]); taman(g, s, t, 1);
  lay(g, s, 1, () => { kid(g, 'budi_' + (t > A[3] ? 'scratch' : 'idle'), 210, FLOOR, 440, t, A[3], 0); kid(g, 'ani_' + (t > A[3] ? 'think' : 'idle'), 870, FLOOR, 440, t, A[3], 1.3); host(g, t > A[3] ? 'palms' : 'pointyou', 540, FLOOR, 640, t); baris(g, [['1', YEL], ['2', YEL], ['5', RED], ['2', CREAM, .5, .32]], 540, 400, 215, t, i => i === 3 ? { k: popIn(t, A[3], .2) } : jatuh(t, A[i])); });
  if (t < A[0] - .35) popRich(g, 'i-1', [['Giliran', CREAM], ['MU!', YEL]], 540, 330, 150, t, at('v09', 1) - .05);
}
// 10. the plane, the stopwatch, the button
function kirimScene(g, t) {
  const p = at('v10', 0) + .1, q = at('v10', 2) + .25, d = at('v10', 5), done = t > T.tap, u = EASE.io(clamp((t - p) / (q - p), 0, 1)), px = lerp(430, 790, u), py = 820 - 330 * Math.sin(Math.PI * u), s = shot(t, [[0, 540, 800, 1.3, 4, 0], [T.kirim + .1, 480, 800, 1.1, -3, .5], [p + .2, 580, 800, 1.1, 3, .7], [d - .2, 540, 800, 1, 0, .4]]); latar(g, s, '#6DB3C9'); hud(g, () => rays(g, 540, 900, t, '#FFFFFF', .25));
  lay(g, s, .7, () => { awan(g, 200 + (t * 30) % 300, 420, .9); awan(g, 800 - (t * 20) % 260, 620, .7); });
  lay(g, s, 1, () => { g.fillStyle = 'rgba(20,50,70,.2)'; g.beginPath(); g.ellipse(540, FLOOR + 6, 450, 40, 0, 0, 7); g.fill(); kid(g, 'ani_' + (done ? 'cheer' : t > p ? 'wave' : 'give'), 230, FLOOR, 480, t, done ? T.tap : p, 1.3, { jump: done ? 20 : 5 }); kid(g, 'budi_' + (done ? 'cheer' : t > d ? 'think' : t > q ? 'wow' : 'idle'), 850, FLOOR, 480, t, done ? T.tap : t > d ? d : q, 0, { jump: done ? 20 : 5 });
    if (t < d && t > T.kirim + .3) { const k = 1 - clamp((t - q - .2) / .2, 0, 1); for (let i = 1; i < 9 && u < 1; i++) { const v = u - i * .05; if (v > 0) { g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(lerp(430, 790, v), 820 - 330 * Math.sin(Math.PI * v), 9 - i * .7, 0, 7); g.fill(); } } g.save(); g.translate(px, py); g.rotate(-.7 * Math.cos(Math.PI * u)); g.scale(1.25 * k, 1.25 * k); g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = C.ink; g.fillStyle = '#FFFDF6'; g.beginPath(); g.moveTo(85, 0); g.lineTo(-75, -52); g.lineTo(-40, 4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#DCE6EA'; g.beginPath(); g.moveTo(85, 0); g.lineTo(-40, 4); g.lineTo(-58, 50); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    stopwatch(g, 540, 905, 135, t, d, popIn(t, d - .15, .25)); });
  baris(g, [['1', YEL], ['2', YEL], ['5', RED], ['2', CREAM, .5, .32]], 540, 350, 165, t, i => ({ k: popIn(t, T.kirim + .3 + i * .06, .2), dy: lompat(t, d + i * .08, 40) }));
  const f = popIn(t, T.btn, .25) * (1 + .04 * Math.sin((t - T.btn) * 6)); if (f > 0) { g.save(); g.translate(540, 560); g.scale(f * (1 - .1 * pulse(t, T.tap - .1, .3)), f); g.fillStyle = done ? GRN : '#2F7DE1'; g.beginPath(); g.roundRect(-270, -62, 540, 124, 34); g.fill(); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); rich(g, 'f-b', [[done ? 'Diikuti!' : '+ Follow', CREAM]], 0, 26, 78); g.restore(); if (done) flecks(g, t, T.tap, [540, 560], [YEL, RED, COLB, CREAM], 34, 1.6); }
}
const DRAW = { soal: soalScene, tutup: tutupScene, batu: batuScene, tempel: tempelScene, jebak: jebakScene, besar: besarScene, puncak: puncakScene, bukti: buktiScene, giliran: giliranScene, kirim: kirimScene };
const TRANS = { tutup: ['zoom', .45], batu: ['whipL', .4], tempel: ['drop', .5], jebak: ['iris', .6], besar: ['whip', .35], puncak: ['zoom', .45], bukti: ['tear', .5], giliran: ['iris', .6], kirim: ['whipL', .35] };
function kejadian(E, p) {
  for (const i of [0, 1, 2, 3]) p('v01', i, 'hop'); p('v01', 4, 'slapS'); for (let i = 0; i < 4; i++) E(at('v01', 6) + i * .5, 'hop'); E(at('v02', 1) + .1, 'slap'); p('v02', 4, 'note', { m: 72 }); E(at('v02', 4) + .12, 'note', { m: 76 }); p('v03', 0, 'pop'); p('v03', 1, 'pop'); p('v03', 3, 'hop'); E(at('v03', 3) + .55, 'slapS'); p('v03', 5, 'chime', { m: 0 });
  for (const [v, n] of [['v04', 6], ['v07', 7]]) { E(at(v, 0), 'swish', { d: .8 }); E(at(v, 3) + .2, 'stamp'); p(v, 4, 'chime', { m: 1 }); E(at(v, 4) + .2, 'spark'); for (let i = 0; i < n; i++) E(at(v, 4) + i * .07, 'note', { m: 67 + i * 2 }); } p('v05', 1, 'pop'); for (const i of [3, 4, 5]) p('v05', i, 'pop'); p('v05', 6, 'stamp'); E(at('v05', 6) + .1, 'wrong'); p('v05', 7, 'swish', { d: .4 }); p('v05', 9, 'slap'); E(at('v05', 9) + .1, 'chime', { m: 0 });
  p('v06', 0, 'pop'); for (const i of [4, 6, 8]) p('v06', i, 'stamp'); E(at('v06', 9) + .45, 'slap'); for (const i of [10, 13, 14]) p('v06', i, 'pop'); p('v06', 15, 'chime', { m: 0 }); for (const d of [.45, .8, 1.3]) E(at('v07', 4) + d, 'spark'); p('v08', 0, 'pop'); E(at('v08', 2) + .25, 'swish', { d: 1.3 }); E(at('v08', 2) + 1.6, 'slapS'); p('v08', 8, 'pop'); p('v08', 11, 'pop'); p('v08', 17, 'pop'); p('v08', 20, 'chime', { m: 0 }); E(at('v08', 20) + 1.15, 'pop');
  p('v09', 1, 'pop'); for (const i of [2, 3, 5]) p('v09', i, 'slap'); p('v10', 0, 'swish', { d: .9 }); for (let i = 0; i < 4; i++) E(at('v10', 5) + i * .5, 'hop'); E(T.btn, 'pop'); E(T.tap, 'coin'); E(T.tap + .05, 'chime', { m: 0 });
}
boot();
