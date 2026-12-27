// Naskah contoh 7 detik (120 BPM): 0-2 video asli, ombak menyapu, 2-4,5 kamera depan, 4,5-7 setengah di bawah air.
const FPS = 30, DUR = 7, LEBAR = 1080, TINGGI = 1920, POTONG = 4.5, JEPRET = 4.0;
const WARNA = { krem: "#fff8e8", Uka: "#ffd640", Hariri: "#ff9470", tepi: "#142a66", biru: "#0c2442" };
const TEKS = [[0, 4.5, ["Yang satu masih", "benerin kacamata..."], 118, 400], [4.5, 9, ["...yang satu", "sudah berangkat."], 118, 400]];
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

let M, K, ctxA, ctxP, ctxB, ctxE, ctxK, ctxT, BGA, BGB, ASLI = {}, terakhir = "";
async function siap() {
  for (const [n, f] of [["Gembung", "BagelFatOne.ttf"]]) { const q = new FontFace(n, `url(fonts/${f})`); await q.load(); document.fonts.add(q); }
  K = document.getElementById("gl"); M = mesin(K); ctxT = document.getElementById("hasil").getContext("2d"); ctxA = kanvas(1296, 2304); ctxP = kanvas(1296, 2304); ctxB = kanvas(1080, 1920); ctxE = kanvas(1080, 1920); BGA = latarDepan(); BGB = latarPanjang();
}
const muat = async id => ASLI[id] ??= await new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = n; i.src = `/kerja/asli/${id}.jpg`; });
const asli = n => 388 + Math.min(11, Math.floor(n / 5));       // bingkai asli apa adanya, tanpa sisipan
const bersih = c => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); };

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
  M.isi("tokoh", ctxA.canvas); M.isi("pantul", ctxP.canvas); if (terakhir !== "A") { M.isi("latar", BGA); terakhir = "A"; } M.isi("efek", ctxE.canvas);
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
  e.restore(); M.isi("tokoh", c.canvas); if (terakhir !== "B") { M.isi("latar", BGB); terakhir = "B"; } M.isi("efek", ctxE.canvas);
  return { cam: [0, 0, 1], renang: [x, y, 1, 0], badan: [(hx - 540) / sH + 540 + gl, 0, 0, 0], label: [] };
}
async function bingkai(n) {
  const t = n / FPS, dua = t >= POTONG, ombak = lerp(2250, -620, clamp((t - 1.38) / .82) ** 1.0 * .55 + .45 * ss(1.38, 2.2, t)), real = ombak > -80;
  if (real) M.isi("asli", await muat(asli(n)));
  const u = dua ? adeganB(t) : adeganA(t); M.gambar({ T: t + 5, adegan: dua ? 1 : 0, gulir: dua ? gulirB(t) : 0, ombak: t < 2.3 ? Math.min(ombak, 2099) : -9999, ...u });
  ctxT.drawImage(K, 0, 0); if (ombak >= 2100) ctxT.drawImage(ASLI[asli(n)], 0, 0, 1080, 1920); teks(ctxT, t); u.label.forEach(([s, x, y], i) => label(ctxT, s, x, y, (t - 2.35 - i * .25) * 30 / 8, 1 - ss(4.3, 4.5, t)));
}
