// Naskah 30 detik (120 BPM, 60 ketuk). Video asli -> ombak -> siluet 4 putaran -> ombak -> foto asli.
//  0-2 asli | 2-4,5 depan | 4,5-7 bawah air | 7-9 Uka sampai | 9-11,5 Hariri dadah | 11,5-14 putaran 2 dari atas
//  14-16 istirahat, lap kacamata | 16-18,5 putaran 3 dari atas | 18,5-24,5 putaran 4 + tembok finis | 24,5-26 ngos-ngosan | 26-30 foto asli + skor
const FPS = 30, DUR = 30, LEBAR = 1080, TINGGI = 1920, POTONG = 4.5, JEPRET = 4.0, FINIS = 23, OMBAK2 = 26.0;
const WARNA = { krem: "#fff8e8", Uka: "#ffd640", Hariri: "#ff9470", tepi: "#142a66", biru: "#0c2442" };
const TEKS = [[0, 4.5, ["Yang satu masih", "benerin kacamata..."], 118, 400], [4.5, 7, ["...yang satu", "sudah berangkat."], 118, 400], [7.1, 9, ["Uka sampai", "duluan!"], 118, 460],
  [9, 11.5, ["Hariri sempat", "dadah dulu."], 112, 460], [11.5, 14, ["Putaran dua,", "Uka lagi."], 100, 428], [14, 16, ["Istirahat dulu,", "bersihin kacamata."], 104, 460], [16, 18.5, ["Putaran tiga,", "Hariri nyaris!"], 100, 428],
  [18.5, 20.1, ["Putaran", "terakhir!"], 118, 460], [20.1, 23, ["Hariri", "ngebut..."], 118, 460], [23, 24.5, ["Uka finis!"], 150, 460], [24.5, 26.4, ["Hariri finis juga.", "Ngos-ngosan."], 104, 460]];
const SKOR = [[7.5, 1], [13.5, 2], [18, 3], [FINIS, 4]], PUTARAN = [[7, 1], [11.5, 2], [16, 3], [18.5, 4]];
const back = t => { t = clamp(t) - 1; return t * t * (2.6 * t + 1.6) + 1; };

function teks(c, t) {
  c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round";
  for (let [a, z, baris, uk, cy] of TEKS) {
    if (t < a || t >= z) continue; let i = 0; c.font = `${uk}px Gembung`; uk = Math.min(uk, Math.floor(uk * 905 / Math.max(...baris.map(b => c.measureText(b).width))));
    baris.forEach((b, li) => {
      c.font = `${uk}px Gembung`; const W = b.split(" "), sp = c.measureText(" ").width + 2, L = W.map(w => c.measureText(w).width); let x = 540 - (L.reduce((p, q) => p + q, 0) + sp * (W.length - 1)) / 2; const y0 = cy + (li - (baris.length - 1) / 2) * uk * 1.14;
      W.forEach((w, k) => {
        const g = a ? (t - a) * 30 / 7 - i * .28 : 1, e = .55 + .45 * back(g), op = clamp(g * 2.5), y = y0 + (1 - clamp(g)) * 46 + Math.sin(t * 2.3 + i * .9) * 4;
        if (op > 0) { c.save(); c.globalAlpha = op; c.translate(x + L[k] / 2, y); c.rotate(Math.sin(t * 1.7 + i) * .011); c.scale(e, e); const by = uk * .34, d = Math.round(uk / 17);
          c.save(); c.shadowColor = "rgba(6,14,48,.6)"; c.shadowBlur = 26; c.shadowOffsetY = 12; c.fillStyle = WARNA.tepi; c.fillText(w, 0, by + d); c.restore();
          c.strokeStyle = c.fillStyle = WARNA.tepi; c.lineWidth = 7; for (let q = d; q >= 0; q--) { c.strokeText(w, 0, by + q); } c.fillStyle = WARNA[w.replace(/[.,:!?]/g, "")] || WARNA.krem; c.fillText(w, 0, by); c.restore(); }
        x += L[k] + sp; i++;
      });
    });
  }
}
function label(c, nama, x, y, g, keluar) {
  if (g <= 0 || keluar <= 0) return; c.save(); c.translate(x, y); const e = back(g) * keluar; c.scale(e, e); c.font = "50px Gembung"; const w = c.measureText(nama).width + 56; c.shadowColor = "rgba(6,14,48,.45)"; c.shadowBlur = 18; c.shadowOffsetY = 6;
  c.fillStyle = WARNA[nama]; c.beginPath(); c.roundRect(-w / 2, -96, w, 74, 30); c.fill(); c.shadowColor = "transparent"; c.beginPath(); c.moveTo(-17, -25); c.lineTo(0, 0); c.lineTo(17, -25); c.fill(); c.fillStyle = WARNA.biru; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText(nama, 0, -42); c.restore();
}

// cipratan: posisi tetes dihitung dari rumus jatuh bebas, bukan simulasi, jadi tiap bingkai bisa dirender sendiri
function cipratan(c, E, t, u = 1) {
  for (const e of E) {
    const d0 = t - e.t; if (d0 < 0 || d0 > 1.4) continue; const r = rng(e.s);
    for (let i = 0; i < e.n; i++) {
      const a = lerp(-.95, .95, r()) * (e.lebar ?? 1) + (e.miring || 0), v = e.kuat * (.35 + .75 * r()), sz = (1.4 + 4.2 * r() ** 2.4) * (e.besar || 1), td = r() * .07, d = d0 - td; if (d <= 0) { continue; }
      const vx = Math.sin(a) * v, vy = -Math.cos(a) * v, G = 1500 * (e.g || 1), x = e.x + vx * d, y = e.y + vy * d + .5 * G * d * d; if (y > e.y + 6 && vy + G * d > 0) continue;
      const k = Math.hypot(vx, vy + G * d), p = Math.min(k * .0042, 1.5) * ss(0, .12, d); c.save(); c.translate(x, y); c.rotate(Math.atan2(vy + G * d, vx)); c.globalAlpha = .92 * ss(0, .04, d); c.fillStyle = r() < .3 ? "#ffd9b8" : "#e4fffb"; c.scale(u, u); c.beginPath(); c.ellipse(0, 0, sz * (1 + p), sz * .8, 0, 0, TAU); c.fill(); c.restore();
    }
  }
}
function gelembung(c, x, y, r, a) { c.globalAlpha = a; c.strokeStyle = "rgba(225,255,252,.9)"; c.lineWidth = Math.max(1, r * .22); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.fillStyle = "rgba(200,255,250,.22)"; c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - r * .35, y - r * .38, r * .22, 0, TAU); c.fill(); c.globalAlpha = 1; }

let M, K, ctxA, ctxP, ctxB, ctxE, ctxK, ctxT, BGA, BGB, BGC, ASLI = {}, terakhir = "";
async function siap() {
  for (const [n, f] of [["Gembung", "BagelFatOne.ttf"], ["Angka", "BricolageGrotesque-800.ttf"], ["Kecil", "BricolageGrotesque-700.ttf"]]) { const q = new FontFace(n, `url(fonts/${f})`); await q.load(); document.fonts.add(q); }
  K = document.getElementById("gl"); M = mesin(K); ctxT = document.getElementById("hasil").getContext("2d"); ctxA = kanvas(1296, 2304); ctxP = kanvas(1296, 2304); ctxB = kanvas(1080, 1920); ctxE = kanvas(1080, 1920); BGA = latarDepan(); BGB = latarPanjang(); BGC = latarAtas();
}
const muat = async id => ASLI[id] ??= await new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = n; i.src = `/kerja/asli/${id}.jpg`; });
const asli = n => 388 + Math.min(11, Math.floor(n / 5));       // bingkai asli apa adanya, tanpa sisipan
const bersih = c => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); };

const pakai = (n, k) => { if (terakhir !== n) { M.isi("latar", k); terakhir = n; } };
const V = 540, KAYUH = t => (t - .02);                       // kecepatan renang (px/detik), satu kayuhan penuh tiap detik
const LA = 200, ukaA = t => ({ x: 158 + (t - 2) * 44, y: 676 - (t - 2) * 1.2 }), gulirB = t => (t - POTONG) * V;
const masukB = []; for (let k = 8; k < 15; k++) masukB.push({ t: k / 2 + .02, k });   // tangan masuk air tiap ketukan
function tarikan(t) { const d = t - JEPRET; return d < 0 ? ss(-.62, -.08, d) : Math.exp(-d * 13) * Math.cos(d * 38) * -.35 * ss(.0, .03, d) + (1 - ss(0, .035, d)); }

function adeganA(t) {
  const z = 1 + .055 * ss(1.9, 4.6, t), s = 1.875 * z, cam = [300 - 540 / s, 560 - 1050 / s, s], u = ukaA(t), tr = tarikan(t); cam[0] = clamp(cam[0], 0, 576 - 1080 / s); cam[1] = clamp(cam[1], 0, 1024 - 1920 / s);
  let hH, hU; const orang = c => { c.save(); c.beginPath(); c.rect(0, 0, 576, u.y); c.clip(); hU = perenang(c, "uka", u.x, u.y - 3, LA, KAYUH(t), { pitch: 5, angkat: 1 }); c.restore(); c.save(); c.beginPath(); c.rect(0, 0, 576, 716); c.clip(); hH = haririKacamata(c, t, { tarik: tr }); c.restore(); };
  bersih(ctxA); ctxA.scale(2.25, 2.25); orang(ctxA); bersih(ctxP); ctxP.scale(2.25, 2.25);
  ctxP.save(); ctxP.translate(0, 2 * u.y); ctxP.scale(1, -1); ctxP.beginPath(); ctxP.rect(0, 0, 576, u.y); ctxP.clip(); perenang(ctxP, "uka", u.x, u.y - 3, LA, KAYUH(t), { pitch: 5, angkat: 1 }); ctxP.restore();
  ctxP.save(); ctxP.translate(0, 2 * 714); ctxP.scale(1, -1); ctxP.beginPath(); ctxP.rect(0, 0, 576, 716); ctxP.clip(); haririKacamata(ctxP, t, { tarik: tr }); ctxP.restore();
  ctxP.save(); ctxP.globalCompositeOperation = "destination-out"; const g = ctxP.createLinearGradient(0, 716, 0, 960); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.85)"); ctxP.fillStyle = g; ctxP.fillRect(0, 716, 576, 320); ctxP.restore();
  bersih(ctxE); const e = ctxE; e.setTransform(s, 0, 0, s, -cam[0] * s, -cam[1] * s);
  const E = []; for (let k = 3; k < 10; k++) { const q = ukaA(k / 2 + .02); E.push({ t: k / 2 + .02, x: q.x + LA * .37, y: q.y, n: 26, kuat: 78, s: 900 + k, g: .22, besar: .30, miring: .25 }); } for (let k = 30; k < 95; k++) { const q = ukaA(k * .05); E.push({ t: k * .05, x: q.x - LA * .6 + (k * 7 % 12), y: q.y, n: 5, kuat: 52, s: 1900 + k, g: .22, besar: .26, miring: -.2 }); }
  E.push({ t: JEPRET, x: hH.tali[0] - 6, y: hH.tali[1], n: 22, kuat: 120, s: 77, g: .25, besar: .42, lebar: 1.5, miring: .3 }); for (const o of E) { o.kuat *= 1; } cipratan(e, E, t);
  if (t > JEPRET && t < JEPRET + .3) { const d = (t - JEPRET) / .3; e.strokeStyle = "#fff3d0"; e.lineCap = "round"; e.globalAlpha = 1 - d; for (let i = 0; i < 7; i++) { const a = -1.9 + i * .5, r0 = 13 + 22 * ss(0, 1, d), r1 = r0 + 11 * (1 - d); e.lineWidth = 2.6 * (1 - d * .6); e.beginPath(); e.moveTo(hH.lensa[0] - Math.cos(a) * r0 * -1, hH.lensa[1] + Math.sin(a) * r0); e.lineTo(hH.lensa[0] + Math.cos(a) * r1, hH.lensa[1] + Math.sin(a) * r1); e.stroke(); } e.globalAlpha = 1; }
  M.isi("tokoh", ctxA.canvas); M.isi("pantul", ctxP.canvas); pakai("A", BGA); M.isi("efek", ctxE.canvas);
  const kel = (x, y) => [(x - cam[0]) * s, (y - cam[1]) * s]; return { cam, renang: [u.x + 40, u.y, .55, 0], badan: [434, 715, .6 + .3 * Math.abs(tr), 0], label: [["Uka", ...kel(u.x + 20, u.y - 38)], ["Hariri", ...kel(404, 482)]] };
}
function adeganB(t) {
  const gl = gulirB(t), x = 610 + 26 * Math.sin((t - POTONG) * 1.3), y = 1028 + 4 * Math.sin(t * 3.1), S = 640, ph = KAYUH(t), sH = .70, hx = 430 - gl * sH, c = ctxB; bersih(c);
  c.save(); c.translate(hx, 1010 + 392 * sH); c.scale(1.0, 1.0); c.translate(-434, -950); haririKacamata(c, t + 3, { tarik: .25 + .25 * Math.sin(t * 5), kaki: true }); c.restore();
  c.save(); c.globalCompositeOperation = "source-atop"; c.fillStyle = "rgba(58,66,150,.42)"; c.fillRect(0, 0, 1080, 1920); c.restore();   // jauh = lebih pudar
  perenang(c, "uka", x, y, S, ph, { angkat: .7 });
  bersih(ctxE); const e = ctxE; e.save(); e.translate(-gl, 0);                                  // mulai sini koordinat dunia
  const X = q => 610 + 26 * Math.sin((q - POTONG) * 1.3) + gulirB(q), E = []; for (const { t: q, k } of masukB) E.push({ t: q, x: X(q) + S * .37, y: 1006, n: 46, kuat: 560, s: 300 + k, besar: 1.15, miring: .22 });
  for (let k = 84; k < 148; k++) { const q = k * .05; E.push({ t: q, x: X(q) - S * .70 - (k * 13 % 60), y: 1006, n: 7, kuat: 330, s: 5000 + k, besar: .95, miring: -.15 }); } for (const { t: q, k } of masukB) E.push({ t: q + .22, x: X(q + .22) + S * .02, y: 1004, n: 14, kuat: 300, s: 800 + k, besar: .8, miring: -.3 });
  cipratan(e, E, t);
  const r = rng(12); for (let i = 0; i < 330; i++) { // gelembung: dari tangan, mulut, kaki
    const q = 3.4 + i * .0112, j = i % 3, a = [r(), r(), r(), r()], d = t - q; if (d < 0 || d > 1.5) continue; const fase = ((q - .02) * 2) % 1, awal = j === 0 ? [X(q) + S * lerp(.40, .10, fase), 1030 + S * .30 * Math.sin(fase * 2.6)] : j === 1 ? [X(q) + S * .17, 1066] : [X(q) - S * (.66 + .1 * a[1]), 1050 + 50 * a[2]];
    const rr = (j === 1 ? 3 : 2) + 6 * a[0] ** 2.2, v = 70 + rr * 14, by = awal[1] + 26 * (1 - Math.exp(-d * 5)) * a[3] - v * d, bx = awal[0] - 60 * (1 - Math.exp(-d * 3)) * a[2] + Math.sin(d * 9 + i) * (2 + rr * .6); if (by < 1022) continue; gelembung(e, bx, by, rr * (1 + d * .15), .85 * ss(0, .06, d) * (1 - ss(1.1, 1.5, d)));
  }
  e.restore(); M.isi("tokoh", c.canvas); pakai("B", BGB); M.isi("efek", ctxE.canvas);
  return { cam: [0, 0, 1], renang: [x, y, 1, 0], badan: [(hx - 540) / sH + 540 + gl, 0, 0, 0], label: [] };
}

// ---- D: di bibir kolam, tokoh menghadap kamera ----
function adeganD(t) {
  const fase = t < 9 ? 1 : t < 11.5 ? 2 : t < 18 ? 3 : 4, a = [0, 7, 9, 14, 24.5][fase], d = t - a, dor = 1 + .035 * ss(0, 1, d / 2.5) - .03 * Math.exp(-d * 14);
  const s = [0, 2.75, 2.06, 2.06, 2.06][fase] * dor, cx = [0, 288, 288, 262, 276][fase], cam = [Math.max(0, cx - 540 / s), BIBIR - 1335 / s, s], c = ctxB, V4 = [cam[0], cam[1], 1080 / s, 1920 / s];
  bersih(c); c.setTransform(s, 0, 0, s, -cam[0] * s, -cam[1] * s);
  const O = fase === 1 ? [ukaMuncul(c, 288, d - .12, ss(1.0, 1.3, d), d > 1.15)] : fase === 2 ? [ukaMenunggu(c, 462, t, -1), hariri(c, 224, d - .08, "dadah")] : fase === 3 ? [ukaMenunggu(c, 104, t, 1, .96), hariri(c, 346, d + 1.2, "lap", d / 2)] : [ukaMenang(c, 128, d + .3), hariri(c, 386, d - .10, "ngos")];
  O.forEach(o => o.badan()); bibir(c, cam[0] - 5, cam[0] + V4[2] + 5, () => O.forEach(o => o.badan())); O.forEach(o => o.atas());
  bersih(ctxE); const e = ctxE; e.setTransform(s, 0, 0, s, -cam[0] * s, -cam[1] * s); const E = [];
  const mnc = [0, [288, 62, .62], [224, 104, .7], 0, [386, 104, .7]][fase]; if (mnc) for (const q of [-1, 1]) E.push({ t: a + .08, x: mnc[0] + q * mnc[1], y: 724, n: 46, kuat: 340, s: 41 + fase * 2 + q, g: .5, besar: mnc[2], lebar: .75, miring: q * .42 });
  if (fase === 2) for (let k = 0; k < 9; k++) E.push({ t: a + .55 + k * .2, x: 86 + (k % 2) * 16, y: 590, n: 3, kuat: 60, s: 60 + k, g: .4, besar: .5, lebar: 1.4 });
  cipratan(e, E, t);
  if (fase !== 3) { const r = rng(9 + fase), x0 = [0, 288, 224, 0, 386][fase]; e.fillStyle = "#dffcff"; for (let k = 0; k < 12; k++) { const q = a + .25 + r() * 2, x = x0 + (r() - .5) * 150, y0 = 610 + r() * 60, h = t - q; if (h < 0 || h > .5) continue; const y = y0 + 420 * h * h; if (y < 724) { e.globalAlpha = .85; e.beginPath(); e.ellipse(x, y, 1.5, 1.5 + h * 6, 0, 0, TAU); e.fill(); } } e.globalAlpha = 1; }   // tetes dari rambut dan baju
  if (fase === 3 && d > 1.05) for (const [x, y, q, k] of [[308, 662, 1.05, 1], [392, 652, 1.18, .75], [366, 690, 1.34, .55]]) { const h = d - q; if (h < 0) continue; const z = 17 * k * (h < .16 ? back(h / .16) : .72 + .28 * Math.cos(h * 9)); e.save(); e.translate(x, y); e.rotate(h * .9); e.fillStyle = "#fff6cf"; e.beginPath(); for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4, R = i % 2 ? z * .22 : z; e[i ? "lineTo" : "moveTo"](Math.cos(w) * R, Math.sin(w) * R); } e.fill(); e.restore(); }
  if (fase === 4) konfeti(e, t - a + .4, s, cam);
  M.isi("tokoh", c.canvas); bersih(ctxP); M.isi("pantul", ctxP.canvas); pakai("A", BGA); M.isi("efek", ctxE.canvas); return { adegan: 0, cam, badan: [288, BIBIR, 0, 0], kotak: V4 };
}
function konfeti(e, d, s, cam) {
  e.setTransform(1, 0, 0, 1, 0, 0); const r = rng(71); for (let i = 0; i < 120; i++) { const x0 = r() * 1080, v = 330 + r() * 330, y = -80 - r() * 900 + v * d + 260 * ss(0, .5, d), w = 9 + r() * 11, f = r() * TAU, p = r(), q = 5 + r() * 6; if (y > 1335 || y < -30) continue; e.save(); e.translate(x0 + Math.sin(d * 3 + f) * 34, y); e.rotate(f + d * (p - .5) * 8); e.scale(1, Math.cos(d * q + f)); e.fillStyle = ["#ffd640", "#ff9470", "#fff8e8", "#39e0d8"][i % 4]; e.fillRect(-w / 2, -w * .32, w, w * .64); e.restore(); }
}

// ---- C: dari atas, putaran 2 dan 3 (bolak-balik) ----
const C1 = { mulai: 11.5, uka: [11.5, 13.5], hariri: [11.74, 14.34] }, C2 = { mulai: 16, uka: [16, 18], hariri: [16.12, 18.2] };
function atas(J, siapa, t) { // tangan 108 px dari bahu saat menyentuh dinding, kaki 225 px saat menolak
  const [a, z] = J[siapa], h = 2 * clamp((t - a) / (z - a)), n = h >= 1 ? 1 : 0, f = h - n, S = 262, D = 1015, putar = n ? ss(0, .16, f) : 1, dr = lerp(108, D - 108, f) + 117 * putar * (1 - f);
  return { x: siapa === "uka" ? 325 : 755, y: n ? 575 + dr : 1590 - dr, arah: n ? Math.PI * putar : 0, S, gerak: t > a && h < 2 ? 1 : 0, dir: n ? (putar > .5 ? 1 : -1) : -1 };
}
function adeganC(t) {
  const J = t < 15 ? C1 : C2, k = J === C2 ? ss(16.9, 17.8, t) : 0, z = lerp(1, 1.42, k) + .02 * ss(0, 2.5, t - J.mulai), cam = [540 - 540 / z, 1590 - lerp(1590, 1395, k) / z, z], c = ctxB, U = atas(J, "uka", t), H = atas(J, "hariri", t), T = k2 => k2.setTransform(z, 0, 0, z, -cam[0] * z, -cam[1] * z);
  bersih(c); T(c); dariAtas(c, "uka", U.x + Math.sin(t * 6) * 5, U.y, U.S, U.gerak ? t * 2 : .12, U.arah); dariAtas(c, "hariri", H.x + Math.sin(t * 7 + 2) * 6, H.y, H.S * 1.06, H.gerak ? t * 2.2 + .3 : .12, H.arah);
  bersih(ctxE); const e = ctxE; e.save(); T(e); e.beginPath(); e.rect(112, 577, 856, 1011); e.clip();
  for (const [s, sd] of [["uka", 1], ["hariri", 2]]) for (let q0 = 0; q0 < 54; q0++) { // busa kaki dari atas: mekar lalu hilang
    const q = J.mulai + .1 + q0 * .05, h = t - q; if (h < 0 || h > .5) continue; const P = atas(J, s, q); if (!P.gerak) continue; const r = rng(q0 * 7 + sd); for (let i = 0; i < 7; i++) { const x = P.x + (r() - .5) * 46, y = P.y - P.dir * P.S * (.72 + r() * .22), R = (3 + r() * 8) * (1 + h * 1.4) * (1 - ss(.2, .5, h)); e.globalAlpha = .75; e.fillStyle = "#eafffc"; e.beginPath(); e.arc(x + (x - P.x) * h * 1.6, y, R, 0, TAU); e.fill(); } }
  for (const s of ["uka", "hariri"]) for (const i of [0, 1]) { const q = lerp(...J[s], i ? 1 : .5), h = (t - q) / .55; if (h < 0 || h > 1) continue; const x = s === "uka" ? 325 : 755, y = i ? 1586 : 579; e.globalAlpha = (1 - h) * .9; e.strokeStyle = "#f2fffd"; for (const o of [0, .28]) { const g = clamp(h - o); e.lineWidth = 7 * (1 - g); e.beginPath(); e.arc(x, y, 12 + 120 * back(g) * .8, 0, TAU); e.stroke(); } } e.restore(); e.globalAlpha = 1;
  M.isi("tokoh", c.canvas); pakai("C", BGC); M.isi("efek", ctxE.canvas); return { adegan: 2, cam, renang: [U.x, U.y, U.gerak ? U.dir : 0, U.S], renang2: [H.x, H.y, H.gerak ? H.dir : 0, H.S] };
}

// ---- B2: putaran terakhir, kejar-kejaran sampai tembok ----
const SB = 640, UT = 22.6, LJR = .80, uB = t => t < 22.4 ? t : t < FINIS ? 22.4 + (t - 22.4) / 3 : UT + (t - FINIS), XU = u => 610 + V * (Math.min(u, UT) - 18), TB = XU(UT) + SB * .412;
const jarak = u => lerp(1950, 1010, ss(18.6, 22.2, u)), XH = u => Math.min(u <= UT ? XU(u) - jarak(u) : XU(UT) - jarak(UT) + 110 * (u - UT), TB - SB * 1.0 * .412);
const kamB = t => XU(uB(t)) - 610 - 250 * ss(19.4, 21.0, t) + 110 * ss(23.0, 24.0, t) + (t > FINIS ? 16 * Math.exp(-(t - FINIS) * 9) * Math.sin((t - FINIS) * 60) : 0), zoomB = t => 1 - .36 * ss(19.4, 21.0, t) + .10 * ss(22.95, 24.2, t);
function adeganB2(t) {
  const u = uB(t), uh = XH(u), dekat = t >= 21 && t < 22, z = dekat ? 1.34 + .10 * (t - 21) : zoomB(t), gl = dekat ? uh - 690 + 70 * (t - 21) + 5 * Math.sin(t * 41) : kamB(t), c = ctxB, lurus = (k, l) => { k.setTransform(z, 0, 0, z, 540 - 540 * z, 1010 - 1010 * z); if (l !== 1) { k.translate(540, 1010); k.scale(l, l); k.translate(-540, -1010); } }, sampai = ss(0, .9, t - FINIS);
  const ph = (Math.min(u, UT) - 18) * 1.5 + .12 + Math.max(0, u - UT) * .45;
  bersih(c); lurus(c, LJR); if (t > 19.4) perenang(c, "hariri", uh - gl, 1030 + 4 * Math.sin(t * 3.4 + 1), SB, ph, { angkat: .7 }); c.setTransform(1, 0, 0, 1, 0, 0); c.save(); c.globalCompositeOperation = "source-atop"; c.fillStyle = dekat ? "rgba(46,58,150,.08)" : "rgba(46,58,150,.30)"; c.fillRect(0, 0, 1080, 1920); c.restore();
  lurus(c, 1); perenang(c, "uka", XU(u) - gl, 1028 + 4 * Math.sin(t * 3.1), SB, Math.min(u, UT) - .5, { angkat: .7, pitch: 3 + 15 * sampai });
  bersih(ctxE); const e = ctxE;
  const fx = (l, X, tangan, sd, batas) => { lurus(e, l); e.translate(-gl, 0); const E = []; for (const [q, k] of tangan) if (q < batas) E.push({ t: q, x: X(uB(q)) + SB * .37, y: 1006, n: 42, kuat: 560, s: sd + k, besar: 1.15, miring: .22 }); for (let k = 0; k < 130; k++) { const q = 18 + k * .05; if (q < batas) E.push({ t: q, x: X(uB(q)) - SB * .70 - (k * 13 % 60), y: 1006, n: 7, kuat: 350, s: sd * 9 + k, besar: 1, miring: -.15 }); } cipratan(e, E, t);
    const r = rng(sd); for (let i = 0; i < 620; i++) { const q = 17.2 + i * .0112, j = i % 3, a = [r(), r(), r(), r()], d = t - q; if (d < 0 || d > 1.5 || q > batas + .1) continue; const x0 = X(uB(q)), by0 = j === 1 ? 1066 : j ? 1050 + 50 * a[2] : 1040 + SB * .28 * a[1], bx0 = j === 1 ? x0 + SB * .17 : j ? x0 - SB * (.66 + .1 * a[1]) : x0 + SB * lerp(.35, .05, a[1]), rr = (j === 1 ? 3 : 2) + 6 * a[0] ** 2.2, y = by0 + 26 * (1 - Math.exp(-d * 5)) * a[3] - (70 + rr * 14) * d; if (y < 1022) continue; gelembung(e, bx0 - 60 * (1 - Math.exp(-d * 3)) * a[2] + Math.sin(d * 9 + i) * 3, y, rr, .85 * ss(0, .06, d) * (1 - ss(1.1, 1.5, d))); } };
  const tU = []; for (let k = 36; k <= 44; k++) tU.push([k / 2 + .02, k]); const tHr = []; for (let k = 5; k < 22; k++) { const q = 18 + (k / 2 - .12) / 1.5; tHr.push([q > 22.4 ? 22.4 + (Math.min(q, UT) - 22.4) * 3 + Math.max(0, q - UT) / .3 : q, k]); }
  if (t > 19.2) fx(LJR, XH, tHr, 700, 99); fx(1, XU, tU, 300, FINIS); lurus(e, 1); e.translate(-gl, 0);
  cipratan(e, [{ t: FINIS, x: TB - 14, y: 1004, n: 110, kuat: 900, s: 5, besar: 1.6, miring: -.35, lebar: .8 }], t);
  if (t > FINIS && t < FINIS + .5) { const h = (t - FINIS) / .5; lurus(e, 1); e.translate(TB - gl, 1024); e.strokeStyle = "#fffbe0"; e.lineCap = "round"; e.globalAlpha = 1 - h; for (let i = 0; i < 9; i++) { const a = Math.PI * (.55 + i * .1125), r0 = 34 + 130 * ss(0, 1, h); e.lineWidth = 11 * (1 - h); e.beginPath(); e.moveTo(Math.cos(a) * r0, -Math.sin(a) * r0 * (i > 4 ? 1 : 1)); e.lineTo(Math.cos(a) * (r0 + 60 * (1 - h)), -Math.sin(a) * (r0 + 60 * (1 - h))); e.stroke(); } e.globalAlpha = 1; }
  M.isi("tokoh", c.canvas); pakai("B", BGB); M.isi("efek", ctxE.canvas); const gH = t > 19.4 ? 1 - .7 * ss(0, .6, t - FINIS) : 0;
  return { adegan: 1, cam: [0, 0, 1], gulir: gl, zb: z, tembok: TB, lat: [420, .16], renang: [XU(u) - gl, 1028, t < FINIS ? 1 : Math.exp(-(t - FINIS) * 4), 0], renang2: [540 + (uh - gl - 540) * LJR, 1026, gH, 0], badan: [-9999, 0, 0, 0] };
}

// ---- papan skor, layar akhir ----
function pil(c, x, y, w, h, warna, r = h / 2, bayang = true) { c.save(); if (bayang) { c.shadowColor = "rgba(6,14,48,.5)"; c.shadowBlur = 22; c.shadowOffsetY = 7; } c.fillStyle = warna; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, r); c.fill(); c.restore(); }
function papan(c, t) {
  if (t < 7 || t > 26.55) return; const inn = back((t - 7.05) * 30 / 10), out = 1 - ss(26.3, 26.5, t); if (out <= 0) return; let s = 0, ts = -9; for (const [q, v] of SKOR) if (t >= q) { s = v; ts = q; } const lap = PUTARAN.filter(p => t >= p[0]).pop()[1], k = (t - ts) * 30, y = 196 - (1 - inn) * 260, g = ss(0, 1, k / 7), sc = 1 + .15 * Math.exp(-k / 5) * Math.cos(k / 2.6);
  c.save(); c.globalAlpha = out; c.textAlign = "center"; c.textBaseline = "alphabetic";
  if (k < 22 && k >= 0) for (let i = 0; i < 14; i++) { const an = (i % 2 ? 1 : -1) * Math.PI * (i + .5) / 14, r = 70 + 250 * (1 - Math.exp(-k / 6)) * (.6 + .4 * ((i * 7) % 5) / 4); c.fillStyle = i % 3 ? "#fff8e8" : "#39e0d8"; c.beginPath(); c.arc(540 + Math.cos(an) * r * 1.5, 196 + Math.sin(an) * r * .55 + .35 * k * k * .5, (5 + (i * 5) % 7) * (1 - k / 22), 0, TAU); c.fill(); }
  pil(c, 540, y + 84, 296, 60, "rgba(12,30,72,.9)", 30, false); c.fillStyle = WARNA.krem; c.font = "36px Kecil"; c.fillText(`Putaran ${lap} dari 4`, 540, y + 96);
  c.translate(540, y); c.scale(sc, sc); pil(c, 0, 0, 640, 96, WARNA.Uka); c.save(); c.beginPath(); c.rect(0, -60, 330, 120); c.clip(); pil(c, 0, 0, 640, 96, WARNA.Hariri, 48, false); c.restore();
  c.fillStyle = WARNA.biru; c.font = "54px Gembung"; c.fillText("Uka", -208, 19); c.fillText("Hariri", 200, 19); pil(c, 0, 0, 180, 80, WARNA.biru, 26, false); c.beginPath(); c.roundRect(-90, -40, 180, 80, 26); c.clip(); c.font = "62px Angka"; c.fillStyle = WARNA.Uka; c.fillText(s, -44, 22 + 80 * (1 - g)); if (g < 1) c.fillText(s - 1, -44, 22 - 80 * g); c.fillStyle = WARNA.krem; c.fillText("–", 0, 18); c.fillStyle = WARNA.Hariri; c.fillText("0", 44, 22); c.restore();
}
function akhir(c, t) {
  if (t < 27) return; const k = (t - 27) * 30, e = back(k / 9); c.save(); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.save(); c.translate(540, 330); c.rotate(-.02 * (1 - e)); c.scale(.6 + .4 * e, .6 + .4 * e); c.globalAlpha = clamp(k / 3); pil(c, 0, 0, 900, 250, WARNA.krem, 54); c.fillStyle = WARNA.biru; c.font = "46px Kecil"; c.fillText("Skor akhir", 0, -62);
  for (const [n, v, x] of [["Uka", 4, -219], ["Hariri", 0, 219]]) { pil(c, x, 34, 420, 132, WARNA[n], 40, false); c.fillStyle = WARNA.biru; c.font = "72px Gembung"; c.fillText(n, x + (n === "Uka" ? -82 : -48), 58); c.font = "112px Angka"; c.fillText(v, x + 142, 74); } c.restore();
  for (const [b, s, uk, y, w] of [[28, "Kacamata: bersih.", 88, 536, WARNA.krem], [28.5, "Kamu tim siapa?", 112, 676, WARNA.Uka]]) { c.font = `${uk}px Gembung`; const W = s.split(" "), sp = c.measureText(" ").width + 2, L = W.map(q => c.measureText(q).width); let x = 540 - (L.reduce((p, q) => p + q, 0) + sp * (W.length - 1)) / 2;
    W.forEach((q, i) => { const g = (t - b) * 30 / 7 - i * .28; if (g > 0) { c.save(); c.globalAlpha = clamp(g * 2.5); c.translate(x + L[i] / 2, y + (1 - clamp(g)) * 40 + Math.sin(t * 2.3 + i) * 4); const z = .55 + .45 * back(g), d = Math.round(uk / 17); c.scale(z, z); c.lineJoin = "round"; c.save(); c.shadowColor = "rgba(6,14,48,.6)"; c.shadowBlur = 26; c.shadowOffsetY = 12; c.fillStyle = WARNA.tepi; c.fillText(q, 0, uk * .34 + d); c.restore(); c.strokeStyle = c.fillStyle = WARNA.tepi; c.lineWidth = 7; for (let o = d; o >= 0; o--) c.strokeText(q, 0, uk * .34 + o); c.fillStyle = w; c.fillText(q, 0, uk * .34); c.restore(); } x += L[i] + sp; }); } c.restore();
}

const fotoAkhir = t => 302 + clamp(Math.floor((t - OMBAK2 - .25) * 5), 0, 2); let ctxF;
async function bingkai(n) {
  const t = n / FPS, awal = t < 2.3, tutup = t >= OMBAK2, jalan = a => lerp(2250, -620, clamp((t - a) / .82) * .55 + .45 * ss(a, a + .82, t)), ombak = awal ? jalan(1.38) : tutup ? jalan(OMBAK2 + .05) : -9999;
  let foto = null; if (awal && ombak > -80) foto = await muat(asli(n)); if (tutup) { ctxF ??= kanvas(1080, 1920); const q = ss(26.7, 29.6, t), s = lerp(2.06 * (1 + .035 * ss(0, 1, (t - 24.5) / 2.5)), 2.24, q), x0 = Math.max(0, lerp(276, 236, q) - 540 / s), y0 = BIBIR - lerp(1335, 1372, q) / s, z = s / 1.875, im = await muat(fotoAkhir(t)); ctxF.imageSmoothingQuality = "high"; ctxF.drawImage(im, -x0 * s, -y0 * s, 1080 * z, 1920 * z); foto = ctxF.canvas; }
  if (tutup && ombak < -590) ctxT.drawImage(foto, 0, 0); else if (awal && ombak >= 2100) ctxT.drawImage(foto, 0, 0, 1080, 1920);
  else { if (foto) M.isi("asli", foto); const u = t < POTONG ? adeganA(t) : t < 7 ? adeganB(t) : t < 11.5 ? adeganD(t) : t < 14 ? adeganC(t) : t < 16 ? adeganD(t) : t < 18.5 ? adeganC(t) : t < 24.5 ? adeganB2(t) : adeganD(t);
    M.gambar({ T: t + 5, adegan: t < POTONG ? 0 : 1, gulir: t >= POTONG && t < 7 ? gulirB(t) : 0, balik: tutup ? 1 : 0, ...u, ombak: ombak >= 2100 ? 9999 : ombak }); ctxT.drawImage(K, 0, 0); (u.label || []).forEach(([s, x, y], i) => label(ctxT, s, x, y, (t - 2.35 - i * .25) * 30 / 8, 1 - ss(4.3, 4.5, t))); }
  if (tutup) { ctxT.globalAlpha = .55 * Math.exp(-Math.max(0, t - 26.85) * 16) * (t >= 26.85 ? 1 : 0); ctxT.fillStyle = "#fff"; ctxT.fillRect(0, 0, 1080, 1920); ctxT.globalAlpha = 1; }
  papan(ctxT, t); teks(ctxT, t); akhir(ctxT, t);
}
