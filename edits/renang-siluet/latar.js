// Latar diam: joglo, pohon, gubuk, tiang bambu. Digambar dalam koordinat rekaman asli (576 x 1024) supaya pas dengan video.
const W1 = "#2a2560", W2 = "#201d52", W3 = "#181845", LAMPU = "#ffb65c";
function kilau(c, x, y, r, a, w = "255,178,92") { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${w},${a})`); g.addColorStop(.35, `rgba(${w},${a * .35})`); g.addColorStop(1, `rgba(${w},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
function poli(c, P, w) { c.fillStyle = w; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); }
function jendela(c, x0, y0, x1, y1, sekat = 1) {
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "#ffd58a"); g.addColorStop(.6, "#ffab52"); g.addColorStop(1, "#e87a3c"); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  c.fillStyle = W2; for (let i = 1; i <= sekat; i++) c.fillRect(lerp(x0, x1, i / (sekat + 1)) - .9, y0, 1.8, y1 - y0); c.fillRect(x0, y0 + (y1 - y0) * .32, x1 - x0, 1.2);
}
function joglo(c) {
  // atap bawah lalu atap atas (tumpang)
  const g = c.createLinearGradient(0, 430, 0, 540); g.addColorStop(0, "#5a3a78"); g.addColorStop(.5, "#3d2d6c"); g.addColorStop(1, W1);
  c.fillStyle = W2; c.fillRect(150, 536, 336, 116);
  c.fillStyle = g; c.beginPath(); c.moveTo(294, 437); c.quadraticCurveTo(279, 460, 262, 473); c.quadraticCurveTo(196, 484, 131, 502); c.lineTo(131, 510); c.lineTo(462, 510); c.lineTo(462, 503); c.quadraticCurveTo(396, 485, 330, 473); c.quadraticCurveTo(310, 460, 294, 437); c.fill();
  poli(c, [[128, 513], [466, 513], [506, 538], [98, 538]], g);
  c.fillStyle = "#7a5390"; c.fillRect(130, 509.2, 333, 3.4); c.fillStyle = "#6a4888"; c.fillRect(98, 537, 408, 2.6);
  c.strokeStyle = "rgba(255,170,120,.35)"; c.lineWidth = 1.1; c.beginPath(); c.moveTo(131, 502); c.quadraticCurveTo(196, 484, 262, 473); c.quadraticCurveTo(279, 460, 294, 437); c.quadraticCurveTo(310, 460, 330, 473); c.quadraticCurveTo(396, 485, 462, 503); c.stroke();
  c.strokeStyle = "rgba(20,16,60,.35)"; c.lineWidth = .8; for (let i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(294 + i * 11.6, 514); c.lineTo(294 + i * 14, 537); c.stroke(); } for (const y of [480, 488, 496, 503]) { c.beginPath(); const l = (y - 473) / 30; c.moveTo(lerp(262, 134, l), y); c.lineTo(lerp(330, 459, l), y); c.stroke(); }
  poli(c, [[290.6, 440], [294, 427], [297.4, 440]], "#3a2b66"); c.beginPath(); c.arc(294, 431, 2.3, 0, TAU); c.fill();                    // mustaka
  for (const x of [131, 462]) { c.fillStyle = "#3d2d6c"; c.beginPath(); c.arc(x, 499, 4.6, 0, TAU); c.fill(); }
  // dalam rumah menyala
  jendela(c, 169, 543, 257, 578, 2); jendela(c, 270, 543, 324, 578, 1); jendela(c, 329, 543, 369, 611, 1); jendela(c, 385, 543, 466, 578, 2);
  c.fillStyle = W3; for (const x of [159, 262, 372, 474]) c.fillRect(x - 4.5, 540, 9, 110);
  poli(c, [[156, 579], [328, 579], [328, 640], [156, 640]], W2); poli(c, [[384, 579], [482, 579], [482, 640], [384, 640]], W2); c.fillStyle = "#4b3a80"; c.fillRect(156, 578, 172, 2.2); c.fillRect(384, 578, 98, 2.2);
  c.fillStyle = W3; for (const x of [186, 211, 235, 287, 311, 402, 425]) c.fillRect(x, 588, 2.6, 11);
  const s = c.createLinearGradient(0, 612, 0, 648); s.addColorStop(0, "#c77a55"); s.addColorStop(1, "#6d4a78"); poli(c, [[332, 612], [396, 612], [402, 648], [328, 648]], s); c.strokeStyle = "rgba(30,20,70,.4)"; for (const y of [620, 629, 638]) { c.beginPath(); c.moveTo(330, y); c.lineTo(399, y); c.stroke(); }
}
function daun(c, r, x, y, s, w) { c.fillStyle = w; c.save(); c.translate(x, y); c.rotate(r() * TAU); c.beginPath(); c.ellipse(0, 0, s * (1 + r() * .7), s * (.42 + r() * .25), 0, 0, TAU); c.fill(); c.restore(); }
function rimbun(c, seed, cx, cy, rx, ry, w, tepi) { // mahkota pohon dari ribuan daun
  const r = rng(seed); c.fillStyle = w; const T = []; for (let i = 0; i < 46; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .86; T.push([cx + Math.cos(a) * d * rx, cy + Math.sin(a) * d * ry, (.16 + r() * .15) * Math.min(rx, ry)]); }
  for (const [x, y, q] of T) { c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); }
  for (const [x, y, q] of T) for (let k = 0; k < 34; k++) { const a = r() * TAU, d = q * (.8 + r() * .42); daun(c, r, x + Math.cos(a) * d, y + Math.sin(a) * d, 1.7 + r() * 2, r() < .16 && Math.sin(a) < .1 ? tepi : w); }
}
function gubuk(c) {
  poli(c, [[-20, 520], [128, 518], [146, 540], [-20, 541]], "#352a68"); c.fillStyle = W3; c.fillRect(-20, 540, 170, 112);
  jendela(c, 112, 560, 146, 606, 1); poli(c, [[-20, 552], [34, 560], [34, 624], [-20, 618]], "#4a4590");           // kain jemuran
  c.strokeStyle = W3; c.lineWidth = 2.4; c.beginPath(); c.moveTo(4, 652); c.lineTo(6, 452); c.stroke(); c.fillStyle = "#ffe2a8"; c.beginPath(); c.arc(6, 449, 5, 0, TAU); c.fill();
  c.strokeStyle = "#5a5aa0"; c.lineWidth = 1.6; for (const x of [103, 113]) { c.beginPath(); c.moveTo(x, 662); c.lineTo(x, 622); c.quadraticCurveTo(x, 615, x + 6, 616); c.stroke(); } for (const y of [630, 640, 650]) { c.beginPath(); c.moveTo(103, y); c.lineTo(113, y); c.stroke(); }
}
function kanan(c) {
  const r = rng(5); c.lineCap = "round"; c.strokeStyle = W3; for (const [a, b, d, e, w] of [[497, 652, 497, 540, 2.4], [505, 545, 533, 640, 2], [540, 652, 527, 540, 3], [548, 652, 560, 560, 5], [560, 600, 584, 520, 3.4], [560, 575, 520, 500, 3.4]]) { c.lineWidth = w; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
  c.fillStyle = W3; c.fillRect(486, 548, 120, 104); c.globalAlpha = 1;
  rimbun(c, 11, 495, 455, 104, 98, "#1d1c50", "#4a3a80"); rimbun(c, 23, 545, 440, 78, 88, "#1a1a4b", "#443678");
}
function tepian(c, x0, x1) { // bibir kolam seberang + pot
  c.fillStyle = "#8d6a8f"; c.fillRect(x0, 647, x1 - x0, 5.4); c.fillStyle = "#ffc48c"; c.fillRect(x0, 647, x1 - x0, 1.2); c.fillStyle = W3; c.fillRect(x0, 640, x1 - x0, 7);
  const r = rng(77); for (let x = x0 + 170; x < Math.min(x1, x0 + 520); x += 17 + r() * 13) { if (x > 322 && x < 408) continue; const h = 5 + r() * 5; c.fillStyle = "#3a3470"; poli(c, [[x - 4, 647 - h], [x + 4, 647 - h], [x + 3, 647], [x - 3, 647]], "#4d4284"); for (let k = 0; k < 9; k++) daun(c, r, x + (r() - .5) * 11, 646 - h - r() * 8, 2.3, "#17173f"); }
}
function untaian(c, P) { // lampu gantung
  for (const [a, b, l] of P) { c.strokeStyle = "rgba(20,20,60,.8)"; c.lineWidth = .8; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + l * 2, ...b); c.stroke();
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 19); for (let i = 1; i < n; i++) { const t = i / n, x = (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * (a[0] + b[0]) / 2 + t * t * b[0], y = (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * ((a[1] + b[1]) / 2 + l * 2) + t * t * b[1]; kilau(c, x, y + 2.4, 11, .5); c.fillStyle = "#fff0c4"; c.beginPath(); c.arc(x, y + 2.4, 1.7, 0, TAU); c.fill(); } }
}
function kanvas(w, h) { const k = document.createElement("canvas"); k.width = w; k.height = h; return k.getContext("2d", { willReadFrequently: false }); }
function latarDepan() { // satu layar penuh, skala 2.25
  const c = kanvas(1296, 2304); c.scale(2.25, 2.25); gubuk(c); joglo(c); kanan(c); for (const [x, y, r, a] of [[213, 560, 70, .32], [297, 560, 55, .3], [349, 575, 60, .34], [425, 560, 70, .3], [129, 582, 40, .28], [6, 449, 46, .6], [365, 640, 60, .25]]) kilau(c, x, y, r, a);
  untaian(c, [[[6, 455], [131, 500], 13], [[462, 503], [600, 470], 14]]); tepian(c, -10, 590); return c.canvas;
}
function latarPanjang() { // panorama untuk kamera yang ikut berenang; garis air di bawah kanvas
  const c = kanvas(2600, 1000), k = 1.62; c.translate(0, 1000 - 652 * k); c.scale(k, k);
  const p = (dx, f) => { c.save(); c.translate(dx, 0); f(c); c.restore(); };
  c.fillStyle = "#2b2763"; c.fillRect(-20, 536, 1720, 120); const r = rng(3); for (let i = 0; i < 9; i++) rimbun(c, 40 + i, 60 + i * 190, 590 - (i % 3) * 14, 100 + (i % 2) * 40, 70 + (i * 37 % 40), "#2b2763", "#4d3d86");
  p(90, gubuk); p(330, joglo); p(330, kanan); p(980, gubuk); p(1130, joglo); c.fillStyle = W3; c.fillRect(-10, 630, 1700, 24);
  for (const d of [330, 1130]) for (const [x, y, q, a] of [[213, 560, 70, .32], [297, 560, 55, .3], [349, 575, 60, .34], [425, 560, 70, .3]]) kilau(c, x + d, y, q, a); for (const d of [90, 980]) kilau(c, d + 6, 449, 46, .6);
  untaian(c, [[[96, 455], [461, 500], 26], [[792, 503], [986, 455], 20], [[986, 455], [1261, 500], 22]]); p(0, x => tepian(x, -10, 1700)); return c.canvas;
}
function latarAtas() { // tepi kolam dari atas: tajuk pohon, pot, kursi
  const c = kanvas(1080, 1920); c.save(); c.shadowColor = "rgba(4,6,30,.6)"; c.shadowBlur = 40; c.shadowOffsetX = 18; c.shadowOffsetY = 28; c.restore();
  const T = (sd, x, y, r) => { c.fillStyle = "rgba(4,6,30,.35)"; c.beginPath(); c.arc(x + 22, y + 34, r * .98, 0, TAU); c.fill(); c.save(); c.translate(x, y); c.scale(2.2, 2.2); rimbun(c, sd, 0, 0, r / 2.2, r / 2.2, "#1b1a4e", "#4a3b86"); rimbun(c, sd + 1, -r * .08, -r * .10, r / 3.2, r / 3.2, "#262363", "#5c4a98"); c.restore(); };
  
  // di dek bawah: dua kursi santai, handuk, dua pasang sandal (kuning Uka, jingga Hariri)
  const kotak = (x, y, w, h, r, warna, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); c.shadowColor = "rgba(4,6,30,.55)"; c.shadowBlur = 16; c.shadowOffsetX = 9; c.shadowOffsetY = 13; c.fillStyle = warna; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, r); c.fill(); c.restore(); };
  for (const [x, a, h] of [[395, -.05, "#c9a02e"], [690, .06, "#c9694a"]]) { c.save(); c.translate(x, 1790); c.rotate(a); kotak(0, 0, 118, 244, 12, "#50448f"); c.fillStyle = "#3a3074"; for (let i = 0; i < 11; i++) c.fillRect(-50, -112 + i * 21, 100, 5); kotak(0, 34, 92, 150, 8, h); c.fillStyle = "rgba(255,240,225,.45)"; c.fillRect(-46, 78, 92, 7); c.fillRect(-46, 90, 92, 4); kotak(0, -84, 86, 44, 16, "#a9a0d8"); c.restore(); }
  for (const [x, y, a, h] of [[506, 1668, -.12, "#e0b53a"], [584, 1674, .10, "#e07a54"]]) for (const q of [-1, 1]) { c.save(); c.translate(x + q * 12, y); c.rotate(a + q * .10); kotak(0, 0, 17, 42, 8.5, h); c.strokeStyle = "#1b1a4e"; c.lineWidth = 3; c.beginPath(); c.moveTo(-7, 0); c.lineTo(0, -10); c.lineTo(7, 0); c.stroke(); c.restore(); }
  T(61, 1020, 520, 150); T(65, 30, 1660, 170); T(69, 1050, 1760, 190); return c.canvas;
}
