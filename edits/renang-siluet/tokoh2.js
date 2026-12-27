// Tokoh tampak depan (di bibir kolam) dan tampak atas. Koordinat piksel rekaman asli; bibir kolam di y = 728.
const KULIT = "#1c2963", GARIS = "rgba(168,196,250,.92)", BIBIR = 728;
const cermin = P => [...P, ...P.slice(1, -1).reverse().map(([x, y]) => [-x, y])];      // setengah kanan -> bentuk utuh
function lensaDepan(c, siapa, x, y, k, rot = 0, tali = 0) { // sepasang lensa; k = skala, tali = panjang tali ke samping
  const w = LENSA[siapa]; c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.strokeStyle = w[0]; c.lineCap = "round"; c.lineWidth = .045;
  if (tali) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .27, 0); c.quadraticCurveTo(s * (.27 + tali * .6), -.012, s * (.27 + tali), .028); c.stroke(); }
  c.beginPath(); c.moveTo(-.05, -.02); c.quadraticCurveTo(0, -.045, .05, -.02); c.stroke();
  for (const s of [-1, 1]) { c.save(); c.translate(s * .158, 0); c.rotate(s * .10); c.fillStyle = w[0]; c.beginPath(); c.roundRect(-.132, -.094, .264, .188, .085); c.fill(); c.fillStyle = "#0d1436"; c.beginPath(); c.roundRect(-.092, -.058, .184, .116, .055); c.fill(); c.fillStyle = w[1]; c.globalAlpha = .9; c.beginPath(); c.ellipse(-.040, -.020, .032, .015, -.5, 0, TAU); c.fill(); c.restore(); }
  c.restore();
}
function raut(c, o) { // mata, alis, mulut: garis tipis saja
  c.strokeStyle = c.fillStyle = GARIS; c.lineCap = "round"; c.lineWidth = .022; const L = o.lirik || 0;
  if (!o.kacamata) for (const s of [-1, 1]) {
    const x = s * .145, y = -.035; c.beginPath();
    if (o.mata === "senyum") { c.arc(x, y + .035, .062, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    else if (o.mata === "malas") { c.moveTo(x - .062, y); c.lineTo(x + .062, y); c.stroke(); c.beginPath(); c.arc(x + L * .03, y + .004, .024, 0, Math.PI); c.fill(); }
    else { const b = o.kedip ?? 1; c.ellipse(x + L * .03, y, .026, .034 * b + .003, 0, 0, TAU); c.fill(); }
    c.lineWidth = .02; c.beginPath(); c.moveTo(x - .07, y - .098 + (o.alis || 0) * s * .02); c.quadraticCurveTo(x, y - .125, x + .07, y - .098 - (o.alis || 0) * s * .02); c.stroke(); c.lineWidth = .022;
  }
  c.beginPath(); c.moveTo(-.022, .115); c.quadraticCurveTo(0, .135, .022, .115); c.stroke(); const my = .245;
  if (o.mulut === "senyum") { c.beginPath(); c.arc(0, my - .075, .115, Math.PI * .2, Math.PI * .8); c.stroke(); }
  else if (o.mulut === "tawa") { c.beginPath(); c.moveTo(-.105, my - .025); c.quadraticCurveTo(0, my + .005, .105, my - .025); c.quadraticCurveTo(.075, my + .095, 0, my + .095); c.quadraticCurveTo(-.075, my + .095, -.105, my - .025); c.fill(); }
  else if (o.mulut === "ngos") { const b = o.buka ?? 1; c.beginPath(); c.ellipse(0, my + .02, .058 + .012 * b, .022 + .052 * b, 0, 0, TAU); c.fill(); }
  else { c.beginPath(); c.moveTo(-.055, my); c.quadraticCurveTo(0, my - .012, .055, my + .004); c.stroke(); }
}
function kepalaDepan(c, siapa, x, y, h, rot, o = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(h, h);
  if (siapa === "uka") {
    mulus(c, cermin([[0, -.60], [.21, -.565], [.365, -.43], [.44, -.20], [.45, .08], [.42, .33], [.33, .50], [.17, .60], [0, .62]])); c.fillStyle = GELAP; c.fill();
    mulus(c, cermin([[0, -.395], [.165, -.36], [.262, -.24], [.292, -.05], [.282, .14], [.215, .31], [.105, .405], [0, .43]])); c.fillStyle = KULIT; c.fill(); c.strokeStyle = TEPI; c.lineWidth = .014; c.stroke();
    raut(c, o); lensaDepan(c, "uka", 0, lerp(-.045, -.435, o.naik || 0), 1 + .06 * (o.naik || 0), 0, lerp(.155, .12, o.naik || 0));
  } else {
    c.fillStyle = KULIT; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * .37, .03, .055, .10, s * .12, 0, TAU); c.fill(); }
    mulus(c, cermin([[0, -.53], [.17, -.51], [.30, -.42], [.345, -.27], [.355, -.08], [.345, .10], [.312, .26], [.22, .41], [.09, .492], [0, .505]])); c.fill();
    c.fillStyle = GELAP; mulus(c, cermin([[0, -.565], [.18, -.545], [.315, -.45], [.365, -.30], [.362, -.06], [.326, -.09], [.312, -.22], [.25, -.315], [0, -.335]])); c.fill();
    c.globalAlpha = .75; mulus(c, cermin([[0, .375], [.075, .36], [.10, .42], [.06, .49], [0, .505]])); c.fill(); mulus(c, cermin([[0, .168], [.07, .175], [.115, .215], [.06, .205], [0, .20]])); c.fill(); c.globalAlpha = 1;
    raut(c, o); if (o.kacamata) lensaDepan(c, "hariri", 0, -.045, 1, 0, .10); else if (o.naik) lensaDepan(c, "hariri", 0, -.40, 1, 0, .09);
  }
  c.restore();
}
function telapak(c, W, rot, k, goy = 0) { // tangan terbuka melambai
  c.save(); c.translate(...W); c.rotate(rot); c.scale(k, k); const t = [TEPI, 1.1];
  for (const [x, y, a, L, r] of [[-9.5, -21, -.30 + goy * .10, 15, 3.5], [-3.4, -24, -.10 + goy * .06, 18, 3.7], [3.2, -24, .08 + goy * .03, 17.5, 3.6], [9, -21, .27, 14, 3.2]]) tungkai(c, [[x, y], [x + Math.sin(a) * L * .55, y - Math.cos(a) * L * .55], [x + Math.sin(a) * L, y - Math.cos(a) * L]], [[0, r + .5], [1, r], [2, r - .7]], KULIT, t);
  tungkai(c, [[8, -7], [16, -13], [20, -21]], [[0, 5.5], [1, 4.3], [2, 3.2]], KULIT, t);
  c.fillStyle = KULIT; c.beginPath(); c.roundRect(-13, -26, 25.5, 28, 9); c.fill(); c.strokeStyle = "rgba(112,150,226,.4)"; c.lineWidth = 1; c.beginPath(); c.arc(9, -6, 10, 3.0, 4.4); c.stroke(); c.restore();
}
function jemari(c, x, k = 1) { c.fillStyle = KULIT; c.strokeStyle = TEPI; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(x + (i - 2) * 9.6 * k, BIBIR - 7.5, 8.8 * k, 17 - Math.abs(i - 1.3) * 2, 4.4); c.fill(); c.stroke(); } }
function badanDepan(c, x, y, h, siapa) { // bahu sampai bawah bibir kolam
  const w = siapa === "uka" ? .92 : 1.10, a = siapa === "uka" ? .62 : .60; c.fillStyle = GELAP;
  mulus(c, [[x - .20 * h, y + .34 * h], [x - .30 * h, y + a * h], [x - w * .72 * h, y + (a + .10) * h], [x - w * h, y + (a + .34) * h], [x - w * 1.06 * h, y + (a + .80) * h], [x - w * .92 * h, y + 2.2 * h], [x + w * .92 * h, y + 2.2 * h], [x + w * 1.06 * h, y + (a + .80) * h], [x + w * h, y + (a + .34) * h], [x + w * .72 * h, y + (a + .10) * h], [x + .30 * h, y + a * h], [x + .20 * h, y + .34 * h]]); c.fill();
  if (siapa === "hariri") { c.strokeStyle = TEPI; c.lineWidth = 1.3; c.beginPath(); c.arc(x, y + .40 * h, .27 * h, .35, Math.PI - .35); c.stroke(); c.fillStyle = "rgba(214,226,255,.9)"; c.save(); c.translate(x + .33 * h, y + 1.0 * h); c.rotate(-.12); c.fillRect(-7, -4, 15, 2.6); c.fillRect(-9, 1, 11, 2.6); c.restore(); }
  else { c.strokeStyle = "rgba(112,150,226,.4)"; c.lineWidth = 1.2; mulus(c, [[x - .36 * h, y + .52 * h], [x - .12 * h, y + .74 * h], [x + .16 * h, y + .73 * h], [x + .37 * h, y + .50 * h]], false); c.stroke(); }
}
function bibir(c, x0, x1, bayang) { // bibir kolam basah + pantulan tokoh
  const g = c.createLinearGradient(0, BIBIR, 0, 1024); g.addColorStop(0, "#20255f"); g.addColorStop(.10, "#13174a"); g.addColorStop(1, "#070a24"); c.fillStyle = g; c.fillRect(x0, BIBIR, x1 - x0, 320);
  c.save(); c.beginPath(); c.rect(x0, BIBIR + 2, x1 - x0, 300); c.clip(); c.globalAlpha = .34; c.translate(0, 2 * BIBIR + 6); c.scale(1, -1); bayang(); c.restore();
  c.save(); c.globalCompositeOperation = "lighter"; for (const [x, w] of [[129, 26], [213, 60], [297, 40], [349, 32], [425, 56]]) for (let i = 0; i < 7; i++) { const l = w * (.25 + i * .16), q = c.createLinearGradient(0, BIBIR, 0, BIBIR + 170); q.addColorStop(0, "rgba(255,170,90,.030)"); q.addColorStop(.25, "rgba(255,165,88,.026)"); q.addColorStop(1, "rgba(255,150,80,0)"); c.fillStyle = q; c.beginPath(); c.roundRect(x - l / 2, BIBIR + 8 - i, l, 170, l / 3); c.fill(); } c.restore();
  c.strokeStyle = "rgba(4,6,26,.8)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x0, BIBIR + 34); c.lineTo(x1, BIBIR + 32); c.stroke(); for (const x of [70, 250, 392, 540]) { c.beginPath(); c.moveTo(x, BIBIR + 34); c.lineTo(x + (x - 288) * .35, 1024); c.stroke(); } c.strokeStyle = "rgba(120,160,235,.20)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, BIBIR + 36); c.lineTo(x1, BIBIR + 34); c.stroke();
}
// ---- pose. semua mengembalikan {badan(), atas()} supaya bibir kolam bisa digambar di antaranya ----
function ukaMuncul(c, x, t, naikK, senyum) { // muncul dari air, dua tangan di tepi
  const k = Math.exp(-t * 5.2) * Math.cos(t * 13), y = 640 + 120 * k * (t < 0 ? 0 : 1) + Math.sin(t * 2.4) * 1.5 + (t <= 0 ? 160 : 0), h = 96, r = Math.sin(t * 1.9) * .035;
  return { badan() { badanDepan(c, x, y, h, "uka"); kepalaDepan(c, "uka", x, y, h, r, { naik: naikK, mata: senyum ? "senyum" : "", mulut: senyum ? "tawa" : "", kacamata: naikK < .25 }); }, atas() { if (t > .22) { jemari(c, x - 84); jemari(c, x + 84); } }, y };
}
function ukaMenunggu(c, x, t, lirik = -1, k = 1) { // dagu di atas tangan, bosan
  const h = 92 * k, y = 668 + Math.sin(t * 1.6) * 1.2 + 3 * ss(.0, 1, Math.sin(t * 1.1)), ked = Math.abs(((t * .55) % 1) - .5) < .035 ? 0 : 1;
  return { badan() { badanDepan(c, x, y + 8, h, "uka"); }, atas() {
    const W = BIBIR - 6; tungkai(c, [[x - 100 * k, W + 6], [x - 44 * k, W + 1], [x + 16 * k, W - 6]], [[0, 17 * k], [1, 14 * k], [2, 10 * k]], GELAP, [TEPI, 1.2, .1]); tungkai(c, [[x + 104 * k, W + 8], [x + 46 * k, W + 3], [x - 18 * k, W - 4]], [[0, 17 * k], [1, 14 * k], [2, 10 * k]], GELAP, [TEPI, 1.2, .1]);
    kepalaDepan(c, "uka", x, y, h, -.06 * lirik + Math.sin(t * .9) * .02, { naik: 1, mata: ked ? "malas" : "senyum", mulut: "", lirik });
    for (let i = 0; i < 4; i++) { const ket = Math.max(0, Math.sin(t * 12 - i * .9)) * 3 * (Math.sin(t * 1.3) > 0 ? 1 : 0); c.fillStyle = KULIT; c.strokeStyle = TEPI; c.lineWidth = 1; c.beginPath(); c.roundRect(x - 66 * k + i * 9.2, W + 1 - ket, 8.4, 14, 4.2); c.fill(); c.stroke(); } } };
}
function hariri(c, x, t, pose, u = 0) { // pose: dadah | lap | ngos
  const h = 116, masuk = Math.exp(-Math.max(0, t) * 5) * Math.cos(Math.max(0, t) * 11), nf = pose === "ngos" ? Math.sin(t * 9.5) : Math.sin(t * 2.3), y = (pose === "lap" ? 566 : 562) + 150 * masuk + (t <= 0 ? 260 : 0) + nf * (pose === "ngos" ? 5 : 1.4), H = [x, y], S = s => [x + s * 104, y + 108 + nf * 1.5];
  const L = [[0, 27], [.6, 22], [1, 16], [1.4, 15], [2, 9.5]];
  return { y, badan() {
    badanDepan(c, x, y, h, "hariri");
    if (pose === "dadah") { const l = Math.sin(t * 11) * ss(.25, .5, t), E = [x - 158, y + 160], W = [x - 138 + l * 13, y + 52 - Math.abs(l) * 3]; tungkai(c, [S(-1), E, W], L, GELAP, [TEPI, 1.4, .3]); telapak(c, [W[0], W[1] - 4], -.10 + l * .30, 1.55, l); }
    kepalaDepan(c, "hariri", x, y, h, pose === "dadah" ? -.05 + Math.sin(t * 5.5) * .03 : pose === "lap" ? .05 : Math.sin(t * 4.7) * .02, pose === "dadah" ? { mata: "senyum", mulut: "tawa", naik: 1 } : pose === "lap" ? { mata: u > .5 ? "senyum" : "malas", mulut: u > .5 ? "senyum" : "", lirik: .3 } : { kacamata: 1, mulut: "ngos", buka: .5 + .5 * nf });
  }, atas() {
    if (pose === "dadah") { tungkai(c, [[x + 122, BIBIR - 6], [x + 60, BIBIR - 2], [x + 10, BIBIR - 5]], [[0, 22], [1, 15], [2, 10]], GELAP, [TEPI, 1.4, .1]); jemari(c, x - 2, 1.25); }
    if (pose === "ngos") { jemari(c, x - 108, 1.3); jemari(c, x + 108, 1.3); }
    if (pose === "lap") { const g = Math.sin(t * 17) * (1 - ss(.45, .55, u)), a = ss(.45, .62, u), P = [x - 6, lerp(BIBIR - 24, BIBIR - 52, a)];
      tungkai(c, [[x + 128, BIBIR - 4], [x + 92, BIBIR + 2], [P[0] + 40, P[1] + 13]], [[0, 23], [1, 17], [2, 10]], GELAP, [TEPI, 1.4, .1]); tungkai(c, [[x - 134, BIBIR - 4], [x - 100, BIBIR + 2], [P[0] - 42, P[1] + 14]], [[0, 23], [1, 17], [2, 10]], GELAP, [TEPI, 1.4, .1]);
      lensaDepan(c, "hariri", P[0], P[1], 128, Math.sin(t * 3) * .04 - .04, .10);
      for (const [s, dx, dy] of [[-1, 0, 0], [1, g * 9, Math.cos(t * 17) * 3 * (1 - a)]]) { c.save(); c.translate(P[0] + s * 38 + dx, P[1] + 10 + dy); c.scale(s, 1); c.fillStyle = KULIT; c.strokeStyle = TEPI; c.lineWidth = 1.2; for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(-15 + i * 1.4, 16 - i * 8.4, 27 - i * 1.6, 8.6, 4.3); c.fill(); c.stroke(); } c.beginPath(); c.roundRect(-13, -15, 9, 20, 4.5); c.fill(); c.stroke(); c.restore(); }
      if (a < .5) { c.fillStyle = "#e9ecff"; mulus(c, [[P[0] + 12 + g * 9, P[1] - 13], [P[0] + 34 + g * 9, P[1] - 17], [P[0] + 38 + g * 9, P[1] + 4], [P[0] + 30 + g * 9, P[1] + 26 + g * 3], [P[0] + 12 + g * 9, P[1] + 20]]); c.fill(); }
      }
  } };
}
function ukaMenang(c, x, t) { // tangan mengepal ke atas
  const y = 634 + 60 * Math.exp(-t * 5) * Math.cos(t * 12) - Math.abs(Math.sin(t * 6.283)) * 7, h = 94, l = Math.sin(t * 12.566) * .05;
  return { badan() { badanDepan(c, x, y, h, "uka"); const E = [x + 104, y + 24], W = [x + 84 + l * 60, y - 62 - Math.abs(l) * 60]; tungkai(c, [[x + 70, y + 92], E, W], [[0, 23], [1, 15], [2, 9]], GELAP, [TEPI, 1.3, .3]); c.save(); c.translate(...W); c.rotate(-.12 + l); c.fillStyle = KULIT; c.strokeStyle = TEPI; c.lineWidth = 1.3; c.beginPath(); c.roundRect(-14, -27, 28, 27, 9); c.fill(); c.stroke(); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-7 + i * 7, -26); c.lineTo(-7 + i * 7, -15); c.stroke(); } c.restore();
    kepalaDepan(c, "uka", x, y, h, l * .8, { naik: 1, mata: "senyum", mulut: "tawa" }); }, atas() { jemari(c, x - 80); } };
}

// ---- perenang dari atas, maju ke arah -y sebelum diputar ----
const ATASK = [[0, .135, -.150, .118, -.290, .100, -.375], [.18, .130, -.165, .114, -.318, .104, -.408], [.36, .195, -.070, .140, -.150, .110, -.215], [.50, .190, .040, .110, .060, .070, .090], [.62, .170, .100, .130, .215, .110, .290], [.72, .215, .070, .200, .200, .190, .280], [.82, .275, -.010, .300, .110, .305, .180], [.91, .245, -.110, .285, -.110, .300, -.170]];
const JA = [1, 2, 3, 4, 5, 6].map(j => ATASK.map(r => [r[0], r[j]]));
function dariAtas(c, siapa, x, y, s, ph, arah) {
  const uka = siapa === "uka", w = ph * TAU, gul = Math.sin(w); c.save(); c.translate(x, y); c.rotate(arah + gul * .035); c.scale(s, s);
  for (const q of [-1, 1]) { const z = w * 3 + (q > 0 ? 0 : Math.PI), k = Math.sin(z) * .5 + .5, H = [q * .042, .30], K = [q * (.050 + .012 * k), .52 - k * .015], A = [q * (.040 + .010 * k), .735 - k * .03], F = [q * (.036 + .012 * k), .83 - k * .04]; tungkai(c, [H, K, A, F], uka ? [[0, .060], [1, .040], [2, .026], [3, .014]] : [[0, .056], [1, .036], [2, .021], [3, .013]], GELAP, [TEPI, .004, .3]); }
  for (const q of [-1, 1]) { const f = ((ph + (q > 0 ? 0 : .5)) % 1 + 1) % 1, v = JA.map(K => siklus(K, f)), bw = ss(.22, .34, f) * (1 - ss(.60, .72, f)), P = [[q * .10, -.005], [q * v[0], v[1]], [q * v[2], v[3]], [q * v[4], v[5]]]; tungkai(c, P, [[0, .046], [.5, .040], [1, .030], [2, .020], [2.4, .024], [3, .010]], bw > .5 ? "#123a72" : GELAP, bw > .5 ? null : [TEPI, .005]); }
  mulus(c, uka ? cermin([[0, -.07], [.075, -.055], [.125, -.005], [.110, .10], [.085, .21], [.105, .32], [.130, .41 + Math.sin(w * 3) * .008], [.06, .445], [0, .435]]) : cermin([[0, -.07], [.08, -.055], [.138, -.005], [.120, .10], [.082, .22], [.085, .32], [.05, .37], [0, .375]])); c.fillStyle = GELAP; c.fill(); c.strokeStyle = TEPI; c.lineWidth = .005; c.stroke();
  c.save(); c.translate(0, -.135); c.rotate(-gul * .10); if (uka) { mulus(c, cermin([[0, -.078], [.055, -.062], [.076, -.005], [.070, .05], [.085, .11], [.05, .15], [0, .155]])); c.fill(); } else { c.beginPath(); c.ellipse(0, 0, .060, .072, 0, 0, TAU); c.fill(); }
  c.strokeStyle = LENSA[siapa][0]; c.lineWidth = .017; c.lineCap = "round"; c.beginPath(); c.moveTo(-.068, -.022); c.quadraticCurveTo(0, .030, .068, -.022); c.stroke(); for (const q of [-1, 1]) { c.fillStyle = LENSA[siapa][0]; c.beginPath(); c.ellipse(q * .050, -.052, .026, .016, q * .7, 0, TAU); c.fill(); } c.restore(); c.restore();
}
